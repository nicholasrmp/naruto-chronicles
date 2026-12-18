/**
 * main.js - Ponto de entrada do Beat'em Up 2.5D estilo MUGEN
 * Integra todos os módulos: GameLoop, Entity, Camera, InputManager, EnemyAI, NetworkAdapter
 */

import { GameLoop } from './core/GameLoop.js';
import { Entity } from './core/Entity.js';
import { Camera } from './core/Camera.js';
import { InputManager } from './core/InputManager.js';
import { EnemyAI } from './ai/EnemyAI.js';
import { NetworkAdapter } from './network/NetworkAdapter.js';

/**
 * Classe principal do jogo
 */
class NarutoBeatEmUp {
    constructor() {
        // Canvas e contexto
        this.canvas = document.getElementById('gameCanvas');
        this.canvas.width = 1280;
        this.canvas.height = 720;

        // Módulos principais
        this.gameLoop = new GameLoop(this.canvas, { targetFPS: 60 });
        this.inputManager = new InputManager({ maxPlayers: 4 });
        this.camera = new Camera(this, { width: 1280, height: 720 });
        this.network = new NetworkAdapter({ serverUrl: 'ws://localhost:8080' });

        // Entidades
        this.players = [];
        this.enemies = [];
        this.entities = [];

        // Estado do jogo
        this.currentWave = 0;
        this.waveActive = false;
        this.debug = false;

        // Configura ondas (travamento de câmera)
        this.camera.setupWaves([
            { x: 0, width: 800 },      // Onda 1: área inicial
            { x: 800, width: 1000 },   // Onda 2: meio do estágio
            { x: 1800, width: 1200 }   // Onda 3: chefe
        ]);

        // Bind do update/render
        this.gameLoop.onUpdate = (dt) => this.update(dt);
        this.gameLoop.onRender = (ctx, interpolation) => this.render(ctx, interpolation);

        // Inicializa jogadores
        this._initPlayers();

        // Inicializa inimigos de teste
        this._initTestEnemies();

        console.log('Naruto Beat\'em Up inicializado');
        console.log('Controles Jogador 1: WASD + F(ataque) G(pulo) H(especial) T(bloqueio)');
        console.log('Pressione F1 para ativar debug');
    }

    /**
     * Inicializa jogadores locais
     */
    _initPlayers() {
        const playerConfigs = [
            { name: 'Naruto', color: '#ff9900', x: 200, y: 400 },
            { name: 'Sasuke', color: '#3333ff', x: 250, y: 420 },
            { name: 'Sakura', color: '#ff66cc', x: 200, y: 440 },
            { name: 'Kakashi', color: '#999999', x: 250, y: 380 }
        ];

        for (let i = 0; i < 4; i++) {
            const config = playerConfigs[i];
            const player = new Entity({
                id: `player_${i}`,
                name: config.name,
                type: 'player',
                x: config.x,
                y: config.y,
                hp: 100,
                attack: 15,
                speed: 200,
                game: this
            });

            // Animações placeholder (substituir por sprites reais)
            player.animations = {
                idle: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 1, loop: true },
                walk: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 8, loop: true },
                run: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 12, loop: true },
                jump: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 8, loop: false },
                attack: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 12, loop: false },
                special: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 10, loop: false },
                hit: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 8, loop: false },
                dead: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 1, loop: false }
            };

            this.players.push(player);
            this.entities.push(player);
        }

        // Câmera segue jogador 1 por padrão
        this.camera.setTarget(this.players[0]);
    }

    /**
     * Inicializa inimigos de teste
     */
    _initTestEnemies() {
        const enemyPositions = [
            { x: 600, y: 400 }, { x: 700, y: 380 }, { x: 650, y: 450 },
            { x: 1200, y: 400 }, { x: 1300, y: 420 },
            { x: 2200, y: 400 } // Chefe
        ];

        enemyPositions.forEach((pos, index) => {
            const isBoss = index === enemyPositions.length - 1;
            const enemy = new Entity({
                id: `enemy_${index}`,
                name: isBoss ? 'Zabuza' : `Ninja_${index}`,
                type: 'enemy',
                x: pos.x,
                y: pos.y,
                hp: isBoss ? 500 : 80,
                attack: isBoss ? 25 : 10,
                defense: isBoss ? 10 : 3,
                speed: isBoss ? 120 : 150,
                game: this
            });

            // Animações placeholder
            enemy.animations = {
                idle: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 1, loop: true },
                walk: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 8, loop: true },
                run: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 12, loop: true },
                attack: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 12, loop: false },
                special: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 10, loop: false },
                hit: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 8, loop: false },
                dead: { frames: [{ x: 0, y: 0, width: 64, height: 64 }], fps: 1, loop: false }
            };

            // Adiciona IA ao inimigo
            enemy.ai = new EnemyAI(enemy, {
                game: this,
                detectionRange: 400,
                attackRange: 70,
                aggressiveness: isBoss ? 0.9 : 0.6,
                patrolPoints: [
                    { x: pos.x - 100, y: pos.y },
                    { x: pos.x + 100, y: pos.y }
                ]
            });

            this.enemies.push(enemy);
            this.entities.push(enemy);
        });
    }

    /**
     * Atualização principal do jogo
     */
    update(dt) {
        // Atualiza input
        this.inputManager.update();

        // Toggle debug com F1
        if (this.inputManager.players.get(0).keys['F1']) {
            this.debug = !this.debug;
            this.inputManager.players.get(0).keys['F1'] = false;
        }

        // Atualiza jogadores
        this.players.forEach((player, index) => {
            if (player.isDead) return;

            const input = this.inputManager.getPlayerInput(index);
            if (!input) return;

            // Movimento
            let dx = 0, dy = 0;
            if (input.left) dx -= 1;
            if (input.right) dx += 1;
            if (input.up) dy -= 1;
            if (input.down) dy += 1;

            // Normaliza diagonal
            if (dx !== 0 || dy !== 0) {
                player.move(dx, dy);
            } else {
                player.vx = 0;
                player.vy = 0;
                if (player.state === 'walk') player.changeState('idle');
            }

            // Ações
            if (input.jump && player.isGrounded) {
                player.jump(450);
            }

            if (input.attack && !player.isAttacking && player.state !== 'hit') {
                player.changeState('attack');
                player.isAttacking = true;
                setTimeout(() => { player.isAttacking = false; }, 300);
            }

            if (input.special && !player.isAttacking && player.state !== 'hit') {
                player.changeState('special');
                player.isAttacking = true;
                setTimeout(() => { player.isAttacking = false; }, 500);
            }

            if (input.block) {
                player.isBlocking = true;
                player.changeState('block');
            } else {
                player.isBlocking = false;
            }

            player.update(dt);
        });

        // Atualiza inimigos com IA
        this.enemies.forEach(enemy => {
            if (enemy.isDead) return;

            if (enemy.ai) {
                enemy.ai.update(dt);
            }
            enemy.update(dt);
        });

        // Verifica colisões de ataque
        this._checkAttackCollisions();

        // Atualiza câmera
        this.camera.update(dt);

        // Verifica progressão de onda
        this._checkWaveProgression();

        // Envia estado para rede (se conectado)
        if (this.network.connected) {
            this.network.localFrame++;
            this.network.saveStateSnapshot(this.network.localFrame, {
                entities: this.entities,
                camera: this.camera,
                currentWave: this.currentWave
            });

            const input = this.inputManager.getPlayerInput(0);
            this.network.sendInput(this.network.localFrame, input);
        }
    }

    /**
     * Verifica colisões entre ataques e alvos
     */
    _checkAttackCollisions() {
        // Ataques dos jogadores contra inimigos
        this.players.forEach(player => {
            if (player.state !== 'attack' && player.state !== 'special') return;
            if (player.frameIndex !== 2) return; // Frame de impacto

            this.enemies.forEach(enemy => {
                if (enemy.isDead) return;
                if (player.checkCollision(enemy)) {
                    const damage = player.state === 'special' ? player.attack * 2 : player.attack;
                    enemy.takeDamage(damage, player);
                    this.camera.shake(5, 0.1);
                }
            });
        });

        // Ataques dos inimigos contra jogadores
        this.enemies.forEach(enemy => {
            if (enemy.state !== 'attack' && enemy.state !== 'special') return;
            if (enemy.frameIndex !== 2) return;

            this.players.forEach(player => {
                if (player.isDead) return;
                if (enemy.checkCollision(player)) {
                    const damage = enemy.state === 'special' ? enemy.attack * 1.5 : enemy.attack;
                    player.takeDamage(damage, enemy);
                    this.camera.shake(3, 0.08);
                }
            });
        });
    }

    /**
     * Verifica se deve avançar para próxima onda
     */
    _checkWaveProgression() {
        if (!this.waveActive) return;

        // Verifica se todos os inimigos da onda atual estão mortos
        const waveBoundary = this.camera.waveBoundaries[this.currentWave];
        const enemiesInWave = this.enemies.filter(e =>
            e.x >= waveBoundary.x && e.x <= waveBoundary.x + waveBoundary.width
        );

        const allDead = enemiesInWave.every(e => e.isDead);

        if (allDead && enemiesInWave.length > 0) {
            this.camera.nextWave();
            this.currentWave++;
            console.log(`Onda ${this.currentWave} iniciada!`);
        }
    }

    /**
     * Renderização principal
     */
    render(ctx, interpolation) {
        // Fundo simples (substituir por parallax real)
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Chão
        ctx.fillStyle = '#2d3436';
        ctx.fillRect(0, this.canvas.height - 150, this.canvas.width, 150);

        // Linha do horizonte
        ctx.strokeStyle = '#636e72';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.canvas.height - 150);
        ctx.lineTo(this.canvas.width, this.canvas.height - 150);
        ctx.stroke();

        // Ordena entidades por Y para profundidade 2.5D
        const sortedEntities = [...this.entities].sort((a, b) => a.y - b.y);

        // Renderiza entidades
        sortedEntities.forEach(entity => {
            if (this.camera.isVisible(entity.x, entity.y)) {
                entity.render(ctx, this.camera, interpolation);
            }
        });

        // Debug da câmera
        if (this.debug) {
            this.camera.renderDebug(ctx);
        }

        // HUD
        this._renderHUD(ctx);
    }

    /**
     * Renderiza interface do usuário
     */
    _renderHUD(ctx) {
        // Barras de vida dos jogadores
        this.players.forEach((player, index) => {
            const x = 20 + index * 200;
            const y = 20;

            // Nome
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 14px Arial';
            ctx.fillText(player.name, x, y);

            // Barra de vida fundo
            ctx.fillStyle = '#333';
            ctx.fillRect(x, y + 5, 150, 15);

            // Barra de vida
            const hpPercent = player.hp / player.maxHp;
            ctx.fillStyle = hpPercent > 0.3 ? '#27ae60' : '#e74c3c';
            ctx.fillRect(x, y + 5, 150 * hpPercent, 15);

            // Borda
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y + 5, 150, 15);
        });

        // Info da onda
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 18px Arial';
        ctx.fillText(`Onda: ${this.currentWave + 1}/${this.camera.waveBoundaries.length}`, this.canvas.width - 150, 30);

        // Stats de rede
        if (this.network.connected) {
            const stats = this.network.getStats();
            ctx.fillStyle = '#00ff00';
            ctx.font = '12px monospace';
            ctx.fillText(`Ping: ${stats.latency}ms`, this.canvas.width - 150, 50);
        }

        // Debug info
        if (this.debug) {
            ctx.fillStyle = '#00ff00';
            ctx.font = '12px monospace';
            ctx.fillText(`Entidades: ${this.entities.length}`, 20, this.canvas.height - 20);
            ctx.fillText(`Câmera: (${Math.round(this.camera.x)}, ${Math.round(this.camera.y)})`, 20, this.canvas.height - 40);
        }
    }

    /**
     * Inicia o jogo
     */
    start() {
        this.gameLoop.start();
        this.waveActive = true;
        console.log('Jogo iniciado!');
    }

    /**
     * Para o jogo
     */
    stop() {
        this.gameLoop.stop();
        this.network.disconnect();
    }
}

// Inicializa quando DOM estiver pronto
window.addEventListener('DOMContentLoaded', () => {
    const game = new NarutoBeatEmUp();
    game.start();

    // Expõe globalmente para debug
    window.game = game;
});