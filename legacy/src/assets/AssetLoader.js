/**
 * AssetLoader.js - Gerenciador de assets com preload e cache
 *
 * Carrega spritesheets, texturas, sons e dados JSON.
 * Suporta manifestos para carregamento em lote e progresso.
 */

import * as PIXI from 'pixi.js';

export class AssetLoader {
  constructor() {
    // Cache de assets carregados
    this.cache = {
      textures: new Map(),
      spritesheets: new Map(),
      audio: new Map(),
      data: new Map()
    };

    // Fila de carregamento
    this.queue = [];
    this.loading = false;
    this.progress = 0;

    // Callbacks de progresso
    this.onProgress = null;
    this.onComplete = null;
    this.onError = null;
  }

  /**
   * Carregar manifesto de assets
   * @param {Object} manifest - Lista de assets para carregar
   */
  async loadManifest(manifest) {
    const totalAssets = manifest.length;
    let loadedCount = 0;

    for (const asset of manifest) {
      try {
        await this.loadAsset(asset);
        loadedCount++;
        this.progress = loadedCount / totalAssets;

        if (this.onProgress) {
          this.onProgress(this.progress, loadedCount, totalAssets);
        }
      } catch (error) {
        console.error(`[AssetLoader] Erro ao carregar ${asset.src}:`, error);
        if (this.onError) {
          this.onError(error, asset);
        }
      }
    }

    if (this.onComplete) {
      this.onComplete();
    }

    console.log(`[AssetLoader] ${loadedCount}/${totalAssets} assets carregados`);
  }

  /**
   * Carregar asset individual
   */
  async loadAsset(asset) {
    switch (asset.type) {
      case 'texture':
        return this.loadTexture(asset.src, asset.key);
      case 'spritesheet':
        return this.loadSpritesheet(asset.src, asset.key, asset.frameWidth, asset.frameHeight);
      case 'audio':
        return this.loadAudio(asset.src, asset.key);
      case 'json':
        return this.loadJSON(asset.src, asset.key);
      default:
        throw new Error(`Tipo de asset desconhecido: ${asset.type}`);
    }
  }

  /**
   * Carregar textura simples
   */
  async loadTexture(src, key) {
    if (this.cache.textures.has(key)) {
      return this.cache.textures.get(key);
    }

    const texture = await PIXI.Assets.load(src);
    this.cache.textures.set(key, texture);
    return texture;
  }

  /**
   * Carregar spritesheet e extrair frames
   */
  async loadSpritesheet(src, key, frameWidth, frameHeight) {
    if (this.cache.spritesheets.has(key)) {
      return this.cache.spritesheets.get(key);
    }

    const baseTexture = await PIXI.Assets.load(src);
    const frames = [];

    const columns = Math.floor(baseTexture.width / frameWidth);
    const rows = Math.floor(baseTexture.height / frameHeight);
    const totalFrames = columns * rows;

    for (let i = 0; i < totalFrames; i++) {
      const x = (i % columns) * frameWidth;
      const y = Math.floor(i / columns) * frameHeight;
      const rect = new PIXI.Rectangle(x, y, frameWidth, frameHeight);
      frames.push(new PIXI.Texture(baseTexture, rect));
    }

    const spritesheet = {
      baseTexture,
      frames,
      frameWidth,
      frameHeight,
      columns,
      rows,
      totalFrames
    };

    this.cache.spritesheets.set(key, spritesheet);
    return spritesheet;
  }

  /**
   * Carregar áudio (placeholder - implementar com Web Audio API)
   */
  async loadAudio(src, key) {
    if (this.cache.audio.has(key)) {
      return this.cache.audio.get(key);
    }

    // Implementação simplificada - usar Howler.js ou Web Audio API em produção
    const audio = { src, loaded: true };
    this.cache.audio.set(key, audio);
    return audio;
  }

  /**
   * Carregar dados JSON
   */
  async loadJSON(src, key) {
    if (this.cache.data.has(key)) {
      return this.cache.data.get(key);
    }

    const response = await fetch(src);
    const data = await response.json();
    this.cache.data.set(key, data);
    return data;
  }

  /**
   * Obter textura do cache
   */
  getTexture(key) {
    return this.cache.textures.get(key);
  }

  /**
   * Obter spritesheet do cache
   */
  getSpritesheet(key) {
    return this.cache.spritesheets.get(key);
  }

  /**
   * Obter dados JSON do cache
   */
  getData(key) {
    return this.cache.data.get(key);
  }

  /**
   * Criar AnimatedSprite a partir de spritesheet
   */
  createAnimatedSprite(spritesheetKey, startFrame, endFrame, fps = 24) {
    const spritesheet = this.getSpritesheet(spritesheetKey);
    if (!spritesheet) {
      console.error(`[AssetLoader] Spritesheet não encontrada: ${spritesheetKey}`);
      return null;
    }

    const frames = spritesheet.frames.slice(startFrame, endFrame + 1);
    const sprite = new PIXI.AnimatedSprite(frames);
    sprite.animationSpeed = fps / 60;
    sprite.loop = true;

    return sprite;
  }

  /**
   * Limpar cache
   */
  clearCache() {
    this.cache.textures.clear();
    this.cache.spritesheets.clear();
    this.cache.audio.clear();
    this.cache.data.clear();
    console.log('[AssetLoader] Cache limpo');
  }
}