/**
 * SpriteBatcher.js - Sistema de renderização otimizada com batching
 *
 * Agrupa sprites com a mesma textura para reduzir draw calls.
 * Essencial para performance com muitos personagens e efeitos na tela.
 */

import * as PIXI from 'pixi.js';

export class SpriteBatcher {
    constructor(app) {
        this.app = app;

        // Cache de sprites batched por textura
        this.batches = new Map();

        // Container para sprites batched
        this.container = new PIXI.Container();
        this.container.sortableChildren = true;
        app.stage.addChild(this.container);

        // Estatísticas
        this.stats = {
            totalSprites: 0,
            batchCount: 0,
            drawCalls: 0
        };
    }

        * Adicionar sprite ao batch apropriado
     */
    addSprite(sprite, layer = 0) {
        const textureKey = sprite.texture.baseTexture.uid;

        if (!this.batches.has(textureKey)) {
            this.batches.set(textureKey, {
                sprites: [],
                container: new PIXI.ParticleContainer(10000, {
                    vertices: true,
                    position: true,
                    rotation: true,
                    tint: true,
                    scale: true
                })
            });

            this.batches.get(textureKey).container.zIndex = layer;
            this.container.addChild(this.batches.get(textureKey).container);
        }

        const batch = this.batches.get(textureKey);
        batch.sprites.push(sprite);
        batch.container.addChild(sprite);

        this.stats.totalSprites++;
    }

    /**
     * Remover sprite do batch
     */
    removeSprite(sprite) {
        const textureKey = sprite.texture.baseTexture.uid;
        const batch = this.batches.get(textureKey);

        if (batch) {
            const index = batch.sprites.indexOf(sprite);
            if (index !== -1) {
                batch.sprites.splice(index, 1);
                batch.container.removeChild(sprite);
                this.stats.totalSprites--;
            }

            // Remover batch vazio
            if (batch.sprites.length === 0) {
                this.container.removeChild(batch.container);
                this.batches.delete(textureKey);
            }
        }
    }

    /**
     * Atualizar todos os sprites no batch
     */
    update(deltaTime) {
        this.stats.drawCalls = this.batches.size;

        for (const [key, batch] of this.batches) {
            for (const sprite of batch.sprites) {
                if (sprite.update) {
                    sprite.update(deltaTime);
                }
            }
        }
    }

    /**
     * Criar sprite sheet animada otimizada
     */
    createAnimatedSprite(baseTexture, frameWidth, frameHeight, frameCount, fps = 24) {
        const textures = [];
        const columns = Math.floor(baseTexture.width / frameWidth);

        for (let i = 0; i < frameCount; i++) {
            const x = (i % columns) * frameWidth;
            const y = Math.floor(i / columns) * frameHeight;

            const rect = new PIXI.Rectangle(x, y, frameWidth, frameHeight);
            textures.push(new PIXI.Texture(baseTexture, rect));
        }

        const sprite = new PIXI.AnimatedSprite(textures);
        sprite.animationSpeed = fps / 60; // PixiJS usa 60fps como base
        sprite.loop = true;

        return sprite;
    }

    /**
     * Limpar todos os batches
     */
    clear() {
        for (const [key, batch] of this.batches) {
            this.container.removeChild(batch.container);
            batch.container.destroy({ children: true });
        }

        this.batches.clear();
        this.stats.totalSprites = 0;
        this.stats.batchCount = 0;
        this.stats.drawCalls = 0;
    }

        * Obter estatísticas de renderização
     */
    getStats() {
        return { ...this.stats };
    }
}