/**
 * Camera.js - Câmera 2.5D com travamento por ondas e suavização
 * Beat'em Up 2.5D estilo MUGEN para navegador
 */

export class Camera {
  constructor(game, options = {}) {
    this.game = game;

    // Dimensões da viewport
    this.width = options.width || 1280;
    this.height = options.height || 720;

    // Posição atual da câmera (canto superior esquerdo da viewport no mundo)
    this.x = 0;
    this.y = 0;

    // Alvo da câmera (entidade ou ponto fixo)
    this.target = null;
    this.targetX = 0;
    this.targetY = 0;

    // Suavização de movimento (lerp)
    this.smoothing = options.smoothing || 0.1;

    // Limites do mundo
    this.worldBounds = {
      left: options.worldLeft || 0,
      right: options.worldRight || 5000,
      top: options.worldTop || 0,
      bottom: options.worldBottom || 1000
    };

    // Sistema de ondas (wave locking)
    this.waveMode = false;
    this.currentWave = 0;
    this.waveBoundaries = []; // Array de {x, width} definindo cada onda

    // Shake de câmera (para impactos)
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.shakeTimer = 0;

    // Offset para centralizar o alvo
    this.offsetX = options.offsetX || this.width / 2;
    this.offsetY = options.offsetY || this.height / 2 + 100; // Mais baixo para mostrar chão
  }

  /**
   * Define o alvo da câmera
   */
  setTarget(entity) {
    this.target = entity;
  }

  /**
   * Define limites do mundo
   */
  setWorldBounds(left, right, top, bottom) {
    this.worldBounds = { left, right, top, bottom };
  }

  /**
   * Configura sistema de ondas
   */
  setupWaves(boundaries) {
    this.waveBoundaries = boundaries;
    this.waveMode = true;
    this.currentWave = 0;
  }

  /**
   * Avança para a próxima onda
   */
  nextWave() {
    if (this.currentWave < this.waveBoundaries.length - 1) {
      this.currentWave++;
    }
  }

  /**
   * Atualiza a câmera
   */
  update(dt) {
    // Atualiza shake
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      if (this.shakeTimer <= 0) {
        this.shakeIntensity = 0;
      }
    }

    // Determina posição alvo
    let targetX, targetY;

    if (this.target && !this.target.isDead) {
      targetX = this.target.x;
      targetY = this.target.y;
    } else {
      targetX = this.targetX;
      targetY = this.targetY;
    }

    // Aplica travamento por ondas se ativo
    if (this.waveMode && this.waveBoundaries.length > 0) {
      const wave = this.waveBoundaries[this.currentWave];

      // Limita a câmera aos limites da onda atual
      const waveLeft = wave.x - this.offsetX;
      const waveRight = wave.x + wave.width - this.offsetX;

      targetX = Math.max(waveLeft, Math.min(targetX, waveRight));
    }

    // Suavização com lerp
    this.x += (targetX - this.offsetX - this.x) * this.smoothing;
    this.y += (targetY - this.offsetY - this.y) * this.smoothing;

    // Clamp nos limites do mundo
    this.x = Math.max(
      this.worldBounds.left,
      Math.min(this.x, this.worldBounds.right - this.width)
    );
    this.y = Math.max(
      this.worldBounds.top,
      Math.min(this.y, this.worldBounds.bottom - this.height)
    );
  }

  /**
   * Converte coordenadas do mundo para tela
   */
  worldToScreen(worldX, worldY, worldZ = 0) {
    let screenX = worldX - this.x;
    let screenY = worldY - this.y;

    // Aplica perspectiva 2.5D (objetos mais altos aparecem mais acima)
    screenY -= worldZ * 0.8;

    // Aplica shake
    if (this.shakeIntensity > 0) {
      const shakeX = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      const shakeY = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      screenX += shakeX;
      screenY += shakeY;
    }

    return { x: screenX, y: screenY };
  }

  /**
   * Converte coordenadas da tela para mundo
   */
  screenToWorld(screenX, screenY) {
    return {
      x: screenX + this.x,
      y: screenY + this.y
    };
  }

  /**
   * Verifica se um ponto está visível na tela
   */
  isVisible(worldX, worldY, margin = 100) {
    const screen = this.worldToScreen(worldX, worldY);
    return (
      screen.x >= -margin &&
      screen.x <= this.width + margin &&
      screen.y >= -margin &&
      screen.y <= this.height + margin
    );
  }

  /**
   * Adiciona efeito de shake
   */
  shake(intensity, duration) {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
    this.shakeTimer = duration;
  }

  /**
   * Renderiza elementos de debug da câmera
   */
  renderDebug(ctx) {
    // Desenha limites da onda atual
    if (this.waveMode && this.waveBoundaries[this.currentWave]) {
      const wave = this.waveBoundaries[this.currentWave];
      const left = this.worldToScreen(wave.x, 0);
      const right = this.worldToScreen(wave.x + wave.width, 0);

      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(left.x, 0);
      ctx.lineTo(left.x, this.height);
      ctx.moveTo(right.x, 0);
      ctx.lineTo(right.x, this.height);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}