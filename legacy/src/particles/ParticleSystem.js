/**
 * ParticleSystem.js - Sistema de partículas para jutsus e efeitos
 *
 * Suporta efeitos de fogo, água, raio, vento, fumaça e outros.
 * Ideal para Rasengan, Katon, Suiton, etc.
 */

import * as PIXI from 'pixi.js';

export class ParticleSystem {
    constructor(app) {
        this.app = app;

        // Container para partículas
        this.container = new PIXI.Container();
        this.container.sortableChildren = true;
        app.stage.addChild(this.container);

        // Emissores ativos
        this.emitters = new Map();
        this.emitterIdCounter = 0;
    }

    /**
     * Criar emissor de partículas
     */
    createEmitter(config = {}) {
        const emitter = {
            id: this.emitterIdCounter++,
            x: config.x || 0,
            y: config.y || 0,
            particles: [],
            maxParticles: config.maxParticles || 100,
            emissionRate: config.emissionRate || 10, // partículas por segundo
            lifetime: config.lifetime || 1.0, // segundos
            particleConfig: config.particleConfig || {},
            duration: config.duration || Infinity, // duração do emissor
            timer: 0,
            elapsed: 0,
            active: true
        };

        this.emitters.set(emitter.id, emitter);
        return emitter.id;
    }

    /**
     * Atualizar sistema de partículas
     */
    update(deltaTime) {
        for (const [id, emitter] of this.emitters) {
            if (!emitter.active) continue;

            emitter.elapsed += deltaTime;

            // Verificar se o emissor expirou
            if (emitter.duration !== Infinity && emitter.elapsed >= emitter.duration) {
                emitter.active = false;
                continue;
            }

            // Emitir novas partículas
            emitter.timer += deltaTime * emitter.emissionRate;
            while (emitter.timer >= 1 && emitter.particles.length < emitter.maxParticles) {
                this.spawnParticle(emitter);
                emitter.timer -= 1;
            }

            // Atualizar partículas existentes
            for (let i = emitter.particles.length - 1; i >= 0; i--) {
                const particle = emitter.particles[i];
                this.updateParticle(particle, deltaTime);

                // Remover partículas mortas
                if (particle.age >= particle.lifetime) {
                    this.container.removeChild(particle.sprite);
                    particle.sprite.destroy();
                    emitter.particles.splice(i, 1);
                }
            }
        }
    }

    /**
     * Criar uma partícula individual
     */
    spawnParticle(emitter) {
        const config = emitter.particleConfig;

        // Criar sprite da partícula
        const sprite = new PIXI.Sprite(config.texture || PIXI.Texture.WHITE);

        // Posição inicial
        sprite.x = emitter.x + (config.xOffset || 0);
        sprite.y = emitter.y + (config.yOffset || 0);

        // Velocidade
        const angle = config.angle !== undefined ? config.angle : Math.random() * Math.PI * 2;
        const speed = config.speed || (50 + Math.random() * 100);

        const particle = {
            sprite: sprite,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            ax: config.accelerationX || 0,
            ay: config.accelerationY || 0,
            age: 0,
            lifetime: config.lifetime || emitter.lifetime,
            startScale: config.startScale || 1.0,
            endScale: config.endScale || 0.0,
            startAlpha: config.startAlpha || 1.0,
            endAlpha: config.endAlpha || 0.0,
            startRotation: config.startRotation || 0,
            rotationSpeed: config.rotationSpeed || 0,
            color: config.color || 0xFFFFFF,
            blendMode: config.blendMode || PIXI.BLEND_MODES.NORMAL
        };

        // Aplicar propriedades iniciais
        sprite.scale.set(particle.startScale);
        sprite.alpha = particle.startAlpha;
        sprite.rotation = particle.startRotation;
        sprite.tint = particle.color;
        sprite.blendMode = particle.blendMode;
        sprite.anchor.set(0.
        this.container.addChild(sprite);
        emitter.particles.push(particle);
    }

    /**
     * Atualizar partícula individual
     */
    updateParticle(particle, deltaTime) {
        particle.age += deltaTime;
        const t = particle.age / particle.lifetime; // progresso 0-1

        // Atualizar posição
        particle.vx += particle.ax * deltaTime;
        particle.vy += particle.ay * deltaTime;
        particle.sprite.x += particle.vx * deltaTime;
        particle.sprite.y += particle.vy * deltaTime;

        // Interpolar escala
        particle.sprite.scale.set(
            particle.startScale + (particle.endScale - particle.startScale) * t
        );

        // Interpolar alpha
        particle.sprite.alpha = particle.startAlpha + (particle.endAlpha - particle.startAlpha) * t;

        // Rotação
        particle.sprite.rotation += particle.rotationSpeed * deltaTime;
    }

    /**
     * Parar emissor
     */
    stopEmitter(id) {
        const emitter = this.emitters.get(id);
        if (emitter) {
            emitter.active = false;
        }
    }

    /**
     * Remover emissor e todas as suas partículas
     */
    removeEmitter(id) {
        const emitter = this.emitters.get(id);
        if (emitter) {
            for (const particle of emitter.particles) {
                this.container.removeChild(particle.sprite);
                particle.sprite.destroy();
            }
            this.emitters.delete(id);
        }
    }

        * Criar efeito de explosão
     */
    createExplosion(x, y, options = {}) {
        const config = {
            x: x,
            y: y,
            maxParticles: options.maxParticles || 50,
            emissionRate: options.emissionRate || 1000,
            lifetime: options.lifetime || 0.5,
            duration: 0.1, // emitir por 0.1 segundos
            particleConfig speed: options.speed || 200,
                lifetime: options.particleLifetime || 1.0,
                startScale: options.startScale || 1.5,
                endScale: 0,
                startAlpha: 1.0,
                endAlpha: 0,
                color: options.color || 0xFFAA00,
                blendMode: PIXI.BLEND_MODES.ADD,
                texture: options.texture
            }
        };

        return this.createEmitter(config);
    }

    /**
     * Criar efeito de fogo (Katon)
     */
    createFire(x, y, options = {}) {
        const config = {
            x: x,
            y: y,
            maxParticles: options.maxParticles || 100,
            emissionRate: options.emissionRate || 30,
            lifetime: options.lifetime || 2.0,
            particleConfig: {
                angle: -Math.PI / 2 + (Math.random() - 0.5) * 0.5, // para cima com variação
                speed: options.speed || 80,
                accelerationY: options.accelerationY || -20,
                lifetime: options.particleLifetime || 1.5,
                startScale: options.startScale || 1.0,
                endScale: 0.5,
                startAlpha: 1.0,
                endAlpha: 0,
                color: options.color || 0xFF4400,
                blendMode: PIXI.BLEND_MODES.ADD,
                texture: options.texture
            }
        };

        return this.createEmitter(config);
    }

    /**
     * Criar efeito de água (Suiton)
     */
    createWater(x, y, options = {}) {
        const config = {
            x: x,
            y: y,
            maxParticles: options.maxParticles || 80,
            emissionRate: options.emissionRate || 40,
            lifetime: options.lifetime || 2.0,
            particleConfig: {
                angle: Math.random() * Math.PI * 2,
                speed: options.speed || 100,
                accelerationY: options.accelerationY || 50, // gravidade
                lifetime: options.particleLifetime || 1.0,
                startScale: options.startScale || 0.8,
                endScale: 0.3,
                startAlpha: 0.8,
                endAlpha: 0,
                color: options.color || 0x00AAFF,
                blendMode: PIXI.BLEND_MODES.NORMAL,
                texture: options.texture
            }
        };

        return this.createEmitter(config);
    }

    /**
     * Criar efeito de raio (Raiton)
     */
    createLightning(x, y, options = {}) {
        const config = {
            x: x,
            y: y,
            maxParticles: options.maxParticles || 30,
            emissionRate: options.emissionRate || 100,
            lifetime: options.lifetime || 0.3,
            particleConfig speed: options.speed || 50,
                lifetime: options.particleLifetime || 0.2,
                startScale: options.startScale || 2.0,
                endScale: 0,
                startAlpha: 1.0,
                endAlpha: 0,
                color: options.color || 0xFFFF00,
                blendMode: PIXI.BLEND_MODES.ADD,
                rotationSpeed: Math.PI * 10,
                texture: options.texture
            }
        };

        return this.createEmitter(config);
    }

        * Limpar todas as partículas
     */
    clear() {
        for (const [id] of this.emitters) {
            this.removeEmitter(id);
        }
    }

    /**
     * Destruir sistema de partículas
     */
    destroy() {
        this.clear();
        this.app.stage.removeChild(this.container);
        this.container.destroy();
    }
}