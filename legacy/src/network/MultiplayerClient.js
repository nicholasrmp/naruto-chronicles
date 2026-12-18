/**
 * MultiplayerClient.js - Cliente WebSocket para Naruto Clássico Chronicles
 *
 * Integra com o game.js existente e gerencia:
 * - Conexão com servidor WebSocket
 * - Envio de estado local (posição, HP, chakra, ações)
 * - Recebimento e interpolação de jogadores remotos
 * - Lag compensation básico via timestamp
 *
 * Uso no game.js:
 *   const mp = new MultiplayerClient({ serverUrl: 'ws://localhost:8080' });
 *   await mp.connect('minha-sala');
 *   // No update loop: mp.sendLocalState(playerEntity);
 */

export class MultiplayerClient {
    constructor(config = {}) {
        this.serverUrl = config.serverUrl || 'ws://localhost:8080';
        this.sendRate = config.sendRate || 20; // estados/segundo

        // Estado da conexão
        this.socket = null;
        this.connected = false;
        this.playerId = null;
        this.roomId = null;
        this.isHost = false;

        // Jogadores remotos com interpolação
        this.remotePlayers = new Map(); // playerId -> RemotePlayerState

        // Buffer de snapshots para interpolação
        this.snapshotBuffer = [];
        this.maxSnapshots = 30;
        this.interpolationDelay = 100; // ms

        // Timer de envio
        this.lastSendTime = 0;
        this.sendInterval = 1000 / this.sendRate;

        // Callbacks
        this.onConnect = null;
        this.onDisconnect = null;
        this.onPlayerJoined = null;
        this.onPlayerLeft = null;
        this.onRemoteAction = null;
        this.onHostMigrated = null;

        // Latência
        this.latency = 0;
        this._pingTimestamp = 0;
    }

    /**
     * Conectar ao servidor e entrar numa sala
     */
    async connect(roomId = 'default') {
        return new Promise((resolve, reject) => {
            try {
                this.socket = new WebSocket(this.serverUrl);

                this.socket.onopen = () => {
                    console.log('[Multiplayer] Conectado ao servidor');
                    this.connected = true;

                    // Enviar JOIN
                    this.send({ type: 'JOIN', roomId });
                };

                this.socket.onclose = (event) => {
                    console.log(`[Multiplayer] Desconectado: ${event.code}`);
                    this.connected = false;
                    this.remotePlayers.clear();
                    this.snapshotBuffer = [];
                    if (this.onDisconnect) this.onDisconnect(event);
                };

                this.socket.onerror = (err) => {
                    console.error('[Multiplayer] Erro:', err);
                    reject(err);
                };

                this.socket.onmessage = (event) => {
                    this._handleMessage(event.data);
                };

                // Resolver quando receber WELCOME
                const originalHandler = this.socket.onmessage;
                this.socket.onmessage = (event) => {
                    originalHandler.call(this.socket, event);
                    try {
                        const data = JSON.parse(event.data);
                        if (data.type === 'WELCOME') {
                            resolve(data);
                        }
                    } catch (e) { /* ignore parse errors during handshake */ }
                };

            } catch (err) {
                reject(err);
            }
        });
    }

    /**
     * Processar mensagens do servidor
     */
    _handleMessage(raw) {
        let data;
        try {
            data = JSON.parse(raw);
        } catch (e) {
            console.error('[Multiplayer] Mensagem inválida:', raw);
            return;
        }

        switch (data.type) {
            case 'WELCOME':
                this.playerId = data.playerId;
                this.roomId = data.roomId;
                this.isHost = data.isHost;
                console.log(`[Multiplayer] ID: ${this.playerId}, Host: ${this.isHost}`);

                // Criar entidades para jogadores já presentes
                if (data.players) {
                    for (const p of data.players) {
                        if (p.id !== this.playerId) {
                            this._createRemotePlayer(p);
                        }
                    }
                }

                if (this.onConnect) this.onConnect(data);
                break;

            case 'PLAYER_JOINED':
                if (data.playerId !== this.playerId) {
                    console.log(`[Multiplayer] Jogador entrou: ${data.playerId}`);
                    if (this.onPlayerJoined) this.onPlayerJoined(data);
                }
                break;

            case 'PLAYER_LEFT':
                console.log(`[Multiplayer] Jogador saiu: ${data.playerId}`);
                this.remotePlayers.delete(data.playerId);
                if (this.onPlayerLeft) this.onPlayerLeft(data.playerId);
                break;

            case 'HOST_MIGRATED':
                console.log(`[Multiplayer] Host migrado para: ${data.newHostId}`);
                this.isHost = (data.newHostId === this.playerId);
                if (this.onHostMigrated) this.onHostMigrated(data.newHostId);
                break;

            case 'SNAPSHOT':
                this._addSnapshot(data);
                break;

            case 'ACTION':
                if (this.onRemoteAction) {
                    this.onRemoteAction(data.playerId, data.action);
                }
                break;

            case 'REMOTE_INPUT':
                // Para lag compensation: aplicar input remoto imediatamente
                if (this.onRemoteAction) {
                    this.onRemoteAction(data.playerId, {
                        type: 'input',
                        frame: data.frame,
                        input: data.input
                    });
                }
                break;

            case 'PONG':
                this.latency = Date.now() - data.timestamp;
                break;

            default:
                console.log('[Multiplayer] Mensagem desconhecida:', data.type);
        }
    }

    /**
     * Adicionar snapshot ao buffer de interpolação
     */
    _addSnapshot(snapshot) {
        snapshot.receiveTime = performance.now();
        this.snapshotBuffer.push(snapshot);

        while (this.snapshotBuffer.length > this.maxSnapshots) {
            this.snapshotBuffer.shift();
        }
    }

    /**
     * Criar jogador remoto
     */
    _createRemotePlayer(data) {
        this.remotePlayers.set(data.id, {
            id: data.id,
            x: data.x || 0,
            y: data.y || 0,
            z: data.z || 0,
            state: data.state || 'idle',
            facing: data.facing || 1,
            hp: data.hp || 1000,
            maxHp: data.maxHp || 1000,
            chakra: data.chakra || 100,
            maxChakra: data.maxChakra || 100,
            characterId: data.characterId || null,
            // Interpolação
            prevX: data.x || 0,
            prevY: data.y || 0,
            targetX: data.x || 0,
            targetY: data.y || 0,
            lastUpdate: performance.now()
        });
    }

    /**
     * Atualizar interpolação dos jogadores remotos
     * Chamar a cada frame no game loop
     */
    update(deltaTime) {
        if (!this.connected || this.snapshotBuffer.length < 2) return;

        const renderTime = performance.now() - this.interpolationDelay;

        // Encontrar par de snapshots para interpolação
        let older = null;
        let newer = null;

        for (let i = 0; i < this.snapshotBuffer.length - 1; i++) {
            if (this.snapshotBuffer[i].receiveTime <= renderTime &&
                this.snapshotBuffer[i + 1].receiveTime >= renderTime) {
                older = this.snapshotBuffer[i];
                newer = this.snapshotBuffer[i + 1];
                break;
            }
        }

        if (!older || !newer) {
            if (this.snapshotBuffer.length >= 1) {
                newer = this.snapshotBuffer[this.snapshotBuffer.length - 1];
                older = newer;
            } else {
                return;
            }
        }

        // Fator de interpolação
        const timeDiff = newer.receiveTime - older.receiveTime;
        const t = timeDiff > 0 ? Math.max(0, Math.min(1, (renderTime - older.receiveTime) / timeDiff)) : 1;

        // Interpolar cada entidade
        if (newer.entities) {
            for (const entityState of newer.entities) {
                if (entityState.id === this.playerId) continue;

                let remote = this.remotePlayers.get(entityState.id);
                if (!remote) {
                    this._createRemotePlayer(entityState);
                    remote = this.remotePlayers.get(entityState.id);
                }

                const olderState = older.entities?.find(e => e.id === entityState.id);

                if (olderState) {
                    remote.prevX = remote.x;
                    remote.prevY = remote.y;
                    remote.x = olderState.x + (entityState.x - olderState.x) * t;
                    remote.y = olderState.y + (entityState.y - olderState.y) * t;
                    remote.z = (olderState.z || 0) + ((entityState.z || 0) - (olderState.z || 0)) * t;
                } else {
                    remote.x = entityState.x;
                    remote.y = entityState.y;
                    remote.z = entityState.z || 0;
                }

                remote.state = entityState.state;
                remote.facing = entityState.facing;
                remote.hp = entityState.hp ?? remote.hp;
                remote.chakra = entityState.chakra ?? remote.chakra;
                remote.lastUpdate = performance.now();
            }
        }
    }

    /**
     * Enviar estado local do jogador para o servidor
     * Chamar no game loop (throttled automaticamente)
     */
    sendLocalState(entity) {
        if (!this.connected) return;

        const now = performance.now();
        if (now - this.lastSendTime < this.sendInterval) return;
        this.lastSendTime = now;

        this.send({
            type: 'STATE_UPDATE',
            entities: [{
                id: this.playerId,
                x: entity.x || 0,
                y: entity.y || 0,
                z: entity.z || 0,
                state: entity.currentState || entity.state || 'idle',
                facing: entity.facing || entity.facingRight ? 1 : -1,
                hp: entity.hp || entity.stats?.hp || 1000,
                chakra: entity.chakra || entity.stats?.chakra || 100
            }]
        });
    }

    /**
     * Enviar ação (ataque, jutsu) para outros jogadores
     */
    sendAction(actionType, actionData = {}) {
        if (!this.connected) return;

        this.send({
            type: 'ACTION',
            action: {
                type: actionType,
                ...actionData,
                timestamp: Date.now()
            }
        });
    }

    /**
     * Enviar input para lag compensation
     */
    sendInput(frame, input) {
        if (!this.connected) return;

        this.send({
            type: 'INPUT',
            frame,
            input
        });
    }

    /**
     * Medir latência
     */
    ping() {
        if (!this.connected) return;
        this._pingTimestamp = Date.now();
        this.send({ type: 'PING', timestamp: this._pingTimestamp });
    }

    /**
     * Enviar dados brutos
     */
    send(data) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(data));
        }
    }

    /**
     * Obter jogador remoto interpolado
     */
    getRemotePlayer(id) {
        return this.remotePlayers.get(id);
    }

    /**
     * Obter todos os jogadores remotos
     */
    getAllRemotePlayers() {
        return Array.from(this.remotePlayers.values());
    }

    /**
     * Desconectar
     */
    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
        this.connected = false;
        this.remotePlayers.clear();
        this.snapshotBuffer = [];
        console.log('[Multiplayer] Desconectado');
    }

    /**
     * Estatísticas da conexão
     */
    getStats() {
        return {
            connected: this.connected,
            playerId: this.playerId,
            isHost: this.isHost,
            latency: this.latency,
            remotePlayers: this.remotePlayers.size,
            snapshots: this.snapshotBuffer.length
        };
    }
}