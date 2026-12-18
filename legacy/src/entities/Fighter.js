/**
 * Fighter.js - Entidade base para personagens jogáveis e inimigos
 *
 * Gerencia estados de animação, física 2.5D (eixo Z para profundidade),
 * hitboxes, hurtboxes e máquina de estados de combate.
 */

import * as PIXI from 'pixi.js';

// Estados possíveis do lutador
export const FIGHTER_STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  RUN: 'run',
  JUMP: 'jump',
  ATTACK: 'attack',
  SPECIAL: 'special',
  HIT: 'hit',
  KNOCKDOWN: 'knockdown',
  GETUP: 'getup',
  GUARD: 'guard',
  WIN: 'win',
  LOSE: 'lose'
};

export class Fighter {
  constructor(config = {}) {
    // Identificação
    this.id = config.id || null;
    this.name = config.name || 'Fighter';
    this.isLocal = config.isLocal !== undefined ? config.isLocal : true;

    // Posição 2.5D (x, y = plano do chão; z = altura para pulos)
    this.x = config.x || 0;
    this.y = config.y || 0;
    this.z = config.z || 0;

    // Velocidade
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;

    // Direção que o personagem está olhando (1 = direita, -1 = esquerda)
    this.facing = config.facing || 1;

    // Estado atual
    this.currentState = FIGHTER_STATE.IDLE;
    this.previousState = null;

    // Atributos de combate
    this.stats = {
      hp: config.hp || 1000,
      maxHp: config.maxHp || 1000,
      chakra: config.chakra || 100,
      maxChakra: config.maxChakra || 100,
      attack: config.attack || 50,
      defense: config.defense || 30,
      speed: config.speed || 200,
      jumpForce: config.jumpForce || 400,
      gravity: config.gravity || 980
    };

    // Spritesheet e animação
    this.spritesheet = config.spritesheet || null;
    this.sprite = null;
    this.animations = {};
    this.currentAnimation = null;

    // Hitbox e Hurtbox (retângulos relativos à posição)
    this.hitbox = null;   // Área de ataque ativa durante golpes
    this.hurtbox = config.hurtbox || { x: -20, y: -80, w: 40, h: 80 };

    // Controle de estado
    this.stateTimer = 0;
    this.canAct = true;
    this.isGrounded = true;
    this.isInvincible = false;

    // Referência ao motor (definida pelo Engine.addEntity)
    this.engine = null;

    // Criar sprite se spritesheet fornecida
    if (this.spritesheet) {
      this.createSprite();
    }
  }

  /**
   * Criar sprite animado a partir da spritesheet
   */
  createSprite() {
    if (!this.spritesheet || !this.spritesheet.frames) return;

    // Usar frames de idle como padrão inicial
    const idleFrames = this.spritesheet.frames.slice(0, 4);
    this.sprite = new PIXI.AnimatedSprite(idleFrames);
    this.sprite.animationSpeed = 0.2;
    this.sprite.anchor.set(0.5, 1.0); // Âncora nos pés
    this.sprite.play();

    // Definir posições iniciais
    this.updateSpriteTransform();
  }

  /**
   * Registrar animação para um estado
   * @param {string} state - Estado do FIGHTER_STATE
   * @param {number} startFrame - Frame inicial na spritesheet
   * @param {number} endFrame - Frame final na spritesheet
   * @param {boolean} loop - Se a animação deve repetir
   * @param {number} fps - Quadros por segundo
   */
  registerAnimation(state, startFrame, endFrame, loop = true, fps = 24) {
    if (!this.spritesheet) return;

    const frames = this.spritesheet.frames.slice(startFrame, endFrame + 1);
    this.animations[state] = {
      frames,
      loop,
      fps
    };
  }

  /**
   * Mudar para uma animação específica
   */
  playAnimation(state) {
    const anim = this.animations[state];
    if (!anim || !this.sprite) return;

    this.sprite.textures = anim.frames;
    this.sprite.loop = anim.loop;
    this.sprite.animationSpeed = anim.fps / 60;
    this.sprite.gotoAndPlay(0);
    this.currentAnimation = state;
  }

  /**
   * Atualização principal (chamada pelo Engine a cada frame)
   */
  update(deltaTime) {
    // Aplicar gravidade se não estiver no chão
    if (!this.isGrounded) {
      this.vz -= this.stats.gravity * deltaTime;
      this.z += this.vz * deltaTime;

      // Checar colisão com o chão
      if (this.z <= 0) {
        this.z = 0;
        this.vz = 0;
        this.isGrounded = true;
        this.onLand();
      }
    }

    // Aplicar velocidade horizontal
    this.x += this.vx * deltaTime;
    this.y += this.vy * deltaTime;

    // Atualizar timer de estado
    this.stateTimer += deltaTime;

    // Atualizar sprite visual
    this.updateSpriteTransform();

    // Atualizar hitbox baseado no estado
    this.updateHitbox();
  }

  /**
   * Atualizar posição e escala do sprite
   */
  updateSpriteTransform() {
    if (!this.sprite) return;

    // Posição X/Y no plano, Z desloca Y visualmente (perspectiva 2.5D)
    this.sprite.x = this.x;
    this.sprite.y = this.y - this.z;

    // Espelhar sprite baseado na direção
    this.sprite.scale.x = this.facing;

    // Ordenação por Y para efeito de profundidade
    this.sprite.zIndex = Math.floor(this.y);
  }

  /**
   * Atualizar hitbox ativa baseada no estado e frame de animação
   */
  updateHitbox() {
    // Hitbox só existe durante estados de ataque
    if (this.currentState === FIGHTER_STATE.ATTACK ||
        this.currentState === FIGHTER_STATE.SPECIAL) {
      // Exemplo: hitbox ativa entre frames 3-5 de um ataque de 8 frames
      const anim = this.animations[this.currentState];
      if (anim && this.sprite) {
        const frame = this.sprite.currentFrame;
        const totalFrames = anim.frames.length;
        const activeStart = Math.floor(totalFrames * 0.3);
        const activeEnd = Math.floor(totalFrames * 0.6);

        if (frame >= activeStart && frame <= activeEnd) {
          // Hitbox ativa na frente do personagem
          this.hitbox = {
            x: this.x + this.facing * 30,
            y: this.y - this.z - 40,
            w: 50,
            h: 40
          };
        } else {
          this.hitbox = null;
        }
      }
    } else {
      this.hitbox = null;
    }
  }

  /**
   * Mudar estado do lutador
   */
  setState(newState) {
    if (this.currentState === newState) return;

    this.previousState = this.currentState;
    this.currentState = newState;
    this.stateTimer = 0;

    // Tocar animação correspondente
    this.playAnimation(newState);

    // Callbacks de transição de estado
    this.onStateChange(newState, this.previousState);
  }

  /**
   * Executar pulo
   */
  jump() {
    if (!this.isGrounded || !this.canAct) return;

    this.vz = this.stats.jumpForce;
    this.isGrounded = false;
    this.setState(FIGHTER_STATE.JUMP);
  }

  /**
   * Executar ataque básico
   */
  attack() {
    if (!this.canAct) return;

    this.vx = 0;
    this.vy = 0;
    this.setState(FIGHTER_STATE.ATTACK);
    this.canAct = false;

    // Liberar ação após duração do ataque
    setTimeout(() => {
      this.canAct = true;
      if (this.currentState === FIGHTER_STATE.ATTACK) {
        this.setState(FIGHTER_STATE.IDLE);
      }
    }, 400);
  }

  /**
   * Receber dano
   */
  takeDamage(amount, knockbackX = 0, knockbackY = 0) {
    if (this.isInvincible) return;

    this.stats.hp = Math.max(0, this.stats.hp - amount);

    // Aplicar knockback
    this.vx = knockbackX;
    this.vy = knockbackY;

    if (this.stats.hp <= 0) {
      this.setState(FIGHTER_STATE.KNOCKDOWN);
    } else {
      this.setState(FIGHTER_STATE.HIT);
      this.canAct = false;

      // Recuperar controle após stun
      setTimeout(() => {
        this.canAct = true;
        if (this.currentState === FIGHTER_STATE.HIT) {
          this.setState(FIGHTER_STATE.IDLE);
        }
      }, 300);
    }

    // Efeito visual de dano (flash branco)
    if (this.sprite) {
      this.sprite.tint = 0xFFFFFF;
      setTimeout(() => {
        if (this.sprite) this.sprite.tint = 0xFFFFFF;
      }, 100);
    }
  }

  /**
   * Callback quando pousa no chão
   */
  onLand() {
    if (this.currentState === FIGHTER_STATE.JUMP) {
      this.setState(FIGHTER_STATE.IDLE);
    }
  }

  /**
   * Callback de mudança de estado (sobrescrever em subclasses)
   */
  onStateChange(newState, oldState) {
    // Implementar lógica específica em subclasses
  }

  /**
   * Obter hurtbox em coordenadas do mundo
   */
  getHurtbox() {
    return {
      x: this.x + this.hurtbox.x,
      y: this.y - this.z + this.hurtbox.y,
      w: this.hurtbox.w,
      h: this.hurtbox.h
    };
  }

  /**
   * Destruir entidade
   */
  destroy() {
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
    }
  }
}