/**
 * server.js - Servidor WebSocket para Naruto Clássico Chronicles Multiplayer
 *
 * Arquitetura Host-Client:
 * - O primeiro jogador que conecta torna-se o HOST (estado autoritativo)
 * - O servidor atua como relay e validador básico
 * - Sincroniza: posição (x,y), estado, HP, Chakra, ações
 *
 * Como rodar:
 *   npm install ws
 *   node server.js
 */

const WebSocket = require('ws');
const crypto = require('crypto');

const PORT = process.env.PORT || 8080;
const TICK_RATE = 20; // Hz - snapshots por segundo enviados aos clientes

// Estado global das salas
const rooms = new Map();

class Room {
    constructor(id) {
        this.id = id;
        this.hostId = null;
        this.players = new Map(); // playerId -> { ws, state, lastUpdate }
        this.state = {
            entities: [],
            timestamp: 0,
            frame: 0
        };
        this.tickInterval = null;
    }

    addPlayer(playerId, ws) {
        const isFirst = this.players.size === 0;

        this.players.set(playerId, {
            ws,
            state: {
                id: playerId,
                x: 300,
                y: 500,
                z: 0,
                vx: 0,
                vy: 0,
                state: 'idle',
                facing: 1,
                hp: 1000,
                maxHp: 1000,
                chakra: 100,
                maxChakra: 100,
                characterId: null,
                isHost: isFirst
            },
            lastUpdate: Date.now()
        });

        if (isFirst) {
            this.hostId = playerId;
            console.log(`[Room ${this.id}] Player ${playerId} é o HOST`);
        }

        // Notificar todos sobre novo jogador
        this.broadcast({
            type: 'PLAYER_JOINED',
            playerId,
            isHost: isFirst,
            playerCount: this.players.size
        }, playerId);

        // Enviar estado atual ao novo jogador
        ws.send(JSON.stringify({
            type: 'WELCOME',
            playerId,
            roomId: this.id,
            isHost: isFirst,
            hostId: this.hostId,
            players: Array.from(this.players.entries()).map(([id, p]) => ({
                id,
                ...p.state
            }))
        }));

        console.log(`[Room ${this.id}] Player ${playerId} conectado (${this.players.size} total)`);
    }

    removePlayer(playerId) {
        this.players.delete(playerId);

        // Se o host saiu, promover próximo jogador
        if (this.hostId === playerId && this.players.size > 0) {
            const [newHostId] = this.players.keys();
            this.hostId = newHostId;
            this.players.get(newHostId).state.isHost = true;

            this.broadcast({
                type: 'HOST_MIGRATED',
                newHostId
            });

            console.log(`[Room ${this.id}] Host migrado para ${newHostId}`);
        }

        this.broadcast({
            type: 'PLAYER_LEFT',
            playerId,
            playerCount: this.players.size
        });

        console.log(`[Room ${this.id}] Player ${playerId} desconectado (${this.players.size} restantes)`);

        // Limpar sala vazia
        if (this.players.size === 0) {
            this.destroy();
            rooms.delete(this.id);
            console.log(`[Room ${this.id}] Sala destruída (vazia)`);
        }
    }

    handleStateUpdate(playerId, data) {
        const player = this.players.get(playerId);
        if (!player) return;

        // Apenas o host pode enviar estado autoritativo completo
        // Outros jogadores enviam apenas input/posição local
        if (playerId === this.hostId) {
            // Estado autoritativo do host
            this.state.entities = data.entities || [];
            this.state.timestamp = Date.now();
            this.state.frame = data.frame || (this.state.frame + 1);
        } else {
            // Atualizar estado individual do jogador não-host
            const entityData = data.entities?.find(e => e.id === playerId) || data;
            Object.assign(player.state, {
                x: entityData.x ?? player.state.x,
                y: entityData.y ?? player.state.y,
                z: entityData.z ?? player.state.z,
                state: entityData.state ?? player.state.state,
                facing: entityData.facing ?? player.state.facing,
                hp: entityData.hp ?? player.state.hp,
                chakra: entityData.chakra ?? player.state.chakra
            });
            player.lastUpdate = Date.now();
        }
    }

    handleAction(playerId, action) {
        // Relay de ações (ataque, jutsu) para todos os clientes
        this.broadcast({
            type: 'ACTION',
            playerId,
            action,
            timestamp: Date.now()
        }, playerId); // Não reenviar ao remetente
    }

    broadcast(message, excludeId = null) {
        const raw = JSON.stringify(message);
        for (const [id, player] of this.players) {
            if (id !== excludeId && player.ws.readyState === WebSocket.OPEN) {
                player.ws.send(raw);
            }
        }
    }

    startTick() {
        this.tickInterval = setInterval(() => {
            // Enviar snapshot do estado para todos os clientes não-host
            // O host já tem o estado autoritativo localmente
            const snapshot = {
                type: 'SNAPSHOT',
                frame: this.state.frame,
                timestamp: this.state.timestamp,
                entities: this.state.entities.length > 0
                    ? this.state.entities
                    : Array.from(this.players.values()).map(p => p.state)
            };

            const raw = JSON.stringify(snapshot);
            for (const [id, player] of this.players) {
                if (id !== this.hostId && player.ws.readyState === WebSocket.OPEN) {
                    player.ws.send(raw);
                }
            }
        }, 1000 / TICK_RATE);
    }

    destroy() {
        if (this.tickInterval) {
            clearInterval(this.tickInterval);
            this.tickInterval = null;
        }
    }
}

// Criar servidor WebSocket
const wss = new WebSocket.Server({ port: PORT });

console.log(`[Server] Naruto Clássico Chronicles Multiplayer Server`);
console.log(`[Server] Escutando em ws://localhost:${PORT}`);
console.log(`[Server] Tick rate: ${TICK_RATE}Hz`);

wss.on('connection', (ws, req) => {
    const playerId = crypto.randomUUID().slice(0, 8);
    let currentRoom = null;

    console.log(`[Server] Nova conexão: ${playerId} de ${req.socket.remoteAddress}`);

    ws.on('message', (raw) => {
        try {
            const data = JSON.parse(raw.toString());

            switch (data.type) {
                case 'JOIN': {
                    const roomId = data.roomId || 'default';

                    // Criar sala se não existir
                    if (!rooms.has(roomId)) {
                        const room = new Room(roomId);
                        rooms.set(roomId, room);
                        room.startTick();
                        console.log(`[Server] Sala '${roomId}' criada`);
                    }

                    currentRoom = rooms.get(roomId);
                    currentRoom.addPlayer(playerId, ws);
                    break;
                }

                case 'STATE_UPDATE': {
                    if (currentRoom) {
                        currentRoom.handleStateUpdate(playerId, data);
                    }
                    break;
                }

                case 'ACTION': {
                    if (currentRoom) {
                        currentRoom.handleAction(playerId, data.action);
                    }
                    break;
                }

                case 'INPUT': {
                    // Input direto para lag compensation
                    if (currentRoom) {
                        currentRoom.broadcast({
                            type: 'REMOTE_INPUT',
                            playerId,
                            frame: data.frame,
                            input: data.input
                        }, playerId);
                    }
                    break;
                }

                case 'PING': {
                    ws.send(JSON.stringify({
                        type: 'PONG',
                        timestamp: data.timestamp
                    }));
                    break;
                }

                default:
                    console.log(`[Server] Mensagem desconhecida de ${playerId}: ${data.type}`);
            }
        } catch (err) {
            console.error(`[Server] Erro ao processar mensagem de ${playerId}:`, err.message);
        }
    });

    ws.on('close', () => {
        if (currentRoom) {
            currentRoom.removePlayer(playerId);
        }
        console.log(`[Server] Conexão fechada: ${playerId}`);
    });

    ws.on('error', (err) => {
        console.error(`[Server] Erro no socket ${playerId}:`, err.message);
    });
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n[Server] Encerrando...');
    for (const room of rooms.values()) {
        room.destroy();
    }
    wss.close(() => {
        console.log('[Server] Servidor fechado.');
        process.exit(0);
    });
});

console.log(`[Server] Pronto para conexões.`);