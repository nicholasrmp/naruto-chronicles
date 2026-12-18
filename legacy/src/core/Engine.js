/**
 * Engine.js - Motor principal do jogo Beat'em Up 2.5D Naruto MUGEN
 *
 * Responsável por inicializar o PixiJS, gerenciar o game loop,
 * coordenar sistemas de renderização e atualizações de estado.
 */

import * as PIXI from 'pixi.js';
import { Camera } from './Camera.js';
import { InputManager } from '../input/InputManager.js';
import { AssetLoader } from '../assets/AssetLoader.js';
import { ParticleSystem } from '../particles/ParticleSystem.js';
import { SpriteBatcher } from '../rendering/SpriteBatcher.js';
import { NetworkManager } from '../network/NetworkManager.js';

export class Engine {
    constructor(config = {}) {
        // Configurações padrão
        this.config = {
            width: config.width || 1280,
            height: config.height || 720,
            backgroundColor: config.backgroundColor || 0x000000,
            antialias: config.antialias || true,
            resolution: config.resolution || window.devicePixelRatio || 1,
            autoDensity: config.autoDensity !== false,
            targetFPS: config.targetFPS || 60,
            multiplayer: config.multiplayer || false
        };

        // Inicializar aplicação PixiJS
        this.app = new PIXI.Application({
            width: this.config.width,
            height: this.config.height,
            backgroundColor: this.config.backgroundColor,
            antialias: this.config.antialias,
            resolution: this.config.resolution,
            autoDensity: this.config.autoDensity,
            powerPreference: 'high-performance'
        });

        // Adicionar canvas ao DOM
        document.body.appendChild(this.app.view);

        // Gerenciador de estado do jogo
        this.gameState = {
            running: false,
            paused: false,
            deltaTime: 0,
            time: 0,
            frameCount: 0
        };

        // Inicializar subsistemas
        this.camera = new Camera(this.app);
        this.input = new InputManager(this.app);
        this.assetLoader = new AssetLoader();
        this.particles = new ParticleSystem(this.app);
        this.spriteBatcher = new SpriteBatcher(this.app);

        // Gerenciador de rede (opcional)
        this.network = null;
        if (this.config.multiplayer) {
            this.network = new NetworkManager();
        }

        // Containers do mundo
        this.world = new PIXI.Container();
        this.world.sortableChildren = true;
        this.app.stage.addChild(this.world);

        // Entidades ativas
        this.entities = new Map();
        this.entityIdCounter = 0;

        // Sistema de cenas
        this.currentScene = null;

        console.log('[Engine] Motor inicializado com sucesso');
    }

    /**
     * Carregar assets do jogo
     */
    async loadAssets(manifest) {
        console.log('[Engine] Carregando assets...');
        await this.assetLoader.loadManifest(manifest);
        console.log('[Engine] Assets carregados');
    }

    /**
     * Adicionar entidade ao mundo
     */
    addEntity(entity) {
        const id = this.entityIdCounter++;
        entity.id = id;
        entity.engine = this;
        this.entities.set(id, entity);

        if (entity.sprite) {
            this.world.addChild(entity.sprite);
        }

        return id;
    }

    /**
     * Remover entidade do mundo
     */
    removeEntity(id) {
        const entity = this.entities.get(id);
        if (entity) {
            if (entity.sprite && entity.sprite.parent) {
                entity.sprite.parent.removeChild(entity.sprite);
            }
            entity.destroy();
            this.entities.delete(id);
        }
    }

    /**
     * Trocar cena ativa
     */
    setScene(scene) {
        if (this.currentScene) {
            this.currentScene.unload();
        }

        this.currentScene = scene;
        scene.engine = this;
        scene.load();
    }

    /**
     * Iniciar game loop
     */
    start() {
        this.gameState.running = true;
        this.app.ticker.add(this.update.bind(this));
        console.log('[Engine] Game loop iniciado');
    }

    /**
     * Atualização principal (chamada a cada frame)
     */
    update(delta) {
        if (this.gameState.paused) return;

        this.gameState.deltaTime = delta / this.config.targetFPS;
        this.gameState.time += this.gameState.deltaTime;
        this.gameState.frameCount++;

        // Processar input
        this.input.update();

        // Atualizar cena atual
        if (this.currentScene) {
            this.currentScene.update(this.gameState.deltaTime);
        }

        // Atualizar entidades
        for (const [id, entity] of this.entities) {
            if (entity.update) {
                entity.update(this.gameState.deltaTime);
            }
        }

        // Atualizar sistema de partículas
        this.particles.update(this.gameState.deltaTime);

        // Atualizar câmera
        this.camera.update(this.gameState.deltaTime);

        // Sincronizar estado de rede
        if (this.network && this.network.connected) {
            this.network.sendState(this.entities);
        }
    }

    /**
     * Pausar o jogo
     */
    pause() {
        this.gameState.paused = true;
        console.log('[Engine] Jogo pausado');
    }

    /**
     * Retomar o jogo
     */
    resume() {
        this.gameState.paused = false;
        console.log('[Engine] Jogo retomado');
    }

    /**
     * Destruir o motor
     */
    destroy() {
        this.app.ticker.remove(this.update.bind(this));
        this.gameState.running = false;

        // Limpar entidades
        for (const [id] of this.entities) {
            this.removeEntity(id);
        }

        // Destruir subsistemas
        this.particles.destroy();
        this.input.destroy();

        if (this.network) {
            this.network.disconnect();
        }

        // Destruir aplicação PixiJS
        this.app.destroy(true, { children: true, texture: true, baseTexture: true });

        console.log('[Engine] Motor destruído');
    }
}