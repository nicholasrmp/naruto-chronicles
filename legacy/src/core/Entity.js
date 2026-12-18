/**
 * Entity.js - Sistema de entidades com posição, hitbox, estado e animação
 * Beat'em Up 2.5D estilo MUGEN para navegador
 */

export class Entity {
  constructor(config = {}) {
    // Identificação
    this.id = config.id || Math.random().toString(36).substr(2, 9);
    this.name = config.name || 'Entity';
    this.type = config.type || 'neutral'; // player, enemy, npc, object

    // Posição 2.5D (x, y = plano do chão; z = altura para pulos)
    this.x = config.x || 0;
    this.y = config.y || 0;
    this.z = config.z || 0;

    // Velocidade
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;

    // Hitbox (retângulo no plano do chão para colisão)
    this.hitbox = {
      x: config.hitboxX || -20,
      y: config.hitboxY || -10,
      width: config.hitboxWidth || 40,
      height: config.hitboxHeight || 20
    };

    // Hurtbox (área vulnerável a ataques)
    this.hurtbox = {
      x: config.hurtboxX || -15,
      y: config.hurtboxY || -60,
      width: config.hurtboxWidth || 30,
      height: config.hurtboxHeight || 60
    };

    // Estado atual (para FSM)
    this.state = config.initialState || 'idle';
    this.previousState = null;
    this.stateTimer = 0;

    // Animação
    this.sprite = config.sprite || null;
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.facingRight = config.facingRight !== undefined ? config.facingRight : true;
    this.animations = config.animations || {};

    // Atributos de combate
    this.hp = config.hp || 100;
    this.maxHp = config.maxHp || 100;
    this.attack = config.attack || 10;
    this.defense = config.defense || 5;
    this.speed = config.speed || 100;

    // Flags de estado
    this.isGrounded = true;
    this.isAttacking = false;
    this.isBlocking = false;
    this.isStunned = false;
    this.isDead = false;

    // Referência ao jogo
    this.game = config.game || null;
  }

  /**
   * Atualiza a entidade
   */
  update(dt) {
    if (this.isDead) return;

    // Atualiza timer do estado
    this.stateTimer += dt;

    // Aplica gravidade se não estiver no chão
    if (!this.isGrounded) {
      this.vz -= 980 * dt; // Gravidade
      this.z += this.vz * dt;

      // Colisão com o chão
      if (this.z <= 0) {
        this.z = 0;
        this.vz = 0;
        this.isGrounded = true;
        this.onLand();
      }
    }

    // Aplica velocidade horizontal
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Atualiza animação
    this._updateAnimation(dt);
  }

  /**
   * Renderiza a entidade
   */
  render(ctx, camera, interpolation) {
    if (this.isDead && !this.animations.dead) return;

    const screenPos = camera.worldToScreen(this.x, this.y, this.z);

    ctx.save();

    // Espelha sprite se estiver virado para a esquerda
    if (!this.facingRight) {
      ctx.translate(screenPos.x, screenPos.y);
      ctx.scale(-1, 1);
      ctx.translate(-screenPos.x, -screenPos.y);
    }

    // Desenha sprite ou placeholder
    if (this.sprite && this.animations[this.state]) {
      const anim = this.animations[this.state];
      const frame = anim.frames[this.frameIndex % anim.frames.length];

      ctx.drawImage(
        this.sprite,
        frame.x, frame.y, frame.width, frame.height,
        screenPos.x - frame.width / 2,
        screenPos.y - frame.height,
        frame.width,
        frame.height
      );
    } else {
      // Placeholder visual
      this._renderPlaceholder(ctx, screenPos.x, screenPos.y);
    }

    // Debug: desenha hitbox e hurtbox
    if (this.game && this.game.debug) {
      this._renderDebugBoxes(ctx, screenPos.x, screenPos.y);
    }

    ctx.restore();
  }

  /**
   * Muda para um novo estado
   */
  changeState(newState) {
    if (this.state === newState) return;

    this.previousState = this.state;
    this.state = newState;
    this.stateTimer = 0;
    this.frameIndex = 0;
    this.frameTimer = 0;

    this.onStateChange(newState, this.previousState);
  }

  /**
   * Callback quando muda de estado (override em subclasses)
   */
  onStateChange(newState, oldState) {
    // Implementar em subclasses
  }

  /**
   * Callback quando aterrissa (override em subclasses)
   */
  onLand() {
    // Implementar em subclasses
  }

  /**
   * Recebe dano
   */
  takeDamage(amount, source) {
    if (this.isDead || this.isBlocking) return;

    const actualDamage = Math.max(1, amount - this.defense);
    this.hp -= actualDamage;

    if (this.hp <= 0) {
      this.hp = 0;
      this.die(source);
    } else {
      this.changeState('hit');
      this.onHit(actualDamage, source);
    }
  }

  /**
   * Morre
   */
  die(killer) {
    this.isDead = true;
    this.changeState('dead');
    this.onDeath(killer);
  }

  /**
   * Callback quando recebe dano (override em subclasses)
   */
  onHit(damage, source) {}

  /**
   * Callback quando morre (override em subclasses)
   */
  onDeath(killer) {}

  /**
   * Pula
   */
  jump(force = 400) {
    if (!this.isGrounded) return;

    this.vz = force;
    this.isGrounded = false;
    this.changeState('jump');
  }

  /**
   * Move na direção especificada
   */
  move(dx, dy) {
    if (this.isStunned || this.isDead) return;

    const length = Math.sqrt(dx * dx + dy * dy);
    if (length > 0) {
      this.vx = (dx / length) * this.speed;
      this.vy = (dy / length) * this.speed;

      // Atualiza direção
      if (dx > 0) this.facingRight = true;
      else if (dx < 0) this.facingRight = false;

      if (this.state === 'idle') {
        this.changeState('walk');
      }
    } else {
      this.vx = 0;
      this.vy = 0;

      if (this.state === 'walk') {
        this.changeState('idle');
      }
    }
  }

  /**
   * Verifica colisão entre hitboxes
   */
  checkCollision(other) {
    const myBox = this.getWorldHitbox();
    const otherBox = other.getWorldHurtbox();

    return (
      myBox.x < otherBox.x + otherBox.width &&
      myBox.x + myBox.width > otherBox.x &&
      myBox.y < otherBox.y + otherBox.height &&
      myBox.y + myBox.height > otherBox.y
    );
  }

  /**
   * Retorna hitbox em coordenadas do mundo
   */
  getWorldHitbox() {
    return {
      x: this.x + this.hitbox.x,
      y: this.y + this.hitbox.y,
      width: this.hitbox.width,
      height: this.hitbox.height
    };
  }

  /**
   * Retorna hurtbox em coordenadas do mundo
   */
  getWorldHurtbox() {
    return {
      x: this.x + this.hurtbox.x,
      y: this.y + this.hurtbox.y,
      width: this.hurtbox.width,
      height: this.hurtbox.height
    };
  }

  /**
   * Atualiza frames da animação
   */
  _updateAnimation(dt) {
    const anim = this.animations[this.state];
    if (!anim) return;

    this.frameTimer += dt;
    const frameDuration = 1 / (anim.fps || 12);

    if (this.frameTimer >= frameDuration) {
      this.frameTimer -= frameDuration;
      this.frameIndex++;

      if (this.frameIndex >= anim.frames.length) {
        if (anim.loop) {
          this.frameIndex = 0;
        } else {
          this.frameIndex = anim.frames.length - 1;
          this.onAnimationEnd(this.state);
        }
      }
    }
  }

  /**
   * Callback quando animação termina (override em subclasses)
   */
  onAnimationEnd(stateName) {}

  /**
   * Renderiza placeholder visual
   */
  _renderPlaceholder(ctx, x, y) {
    const color = this.type === 'player' ? '#3498db' :
                  this.type === 'enemy' ? '#e74c3c' : '#95a5a6';

    ctx.fillStyle = color;
    ctx.fillRect(x - 15, y - 60, 30, 60);

    // Indicador de direção
    ctx.fillStyle = '#fff';
    ctx.fillRect(
      this.facingRight ? x + 5 : x - 10,
      y - 50,
      5, 5
    );
  }

  /**
   * Renderiza caixas de debug
   */
  _renderDebugBoxes(ctx, x, y) {
    // Hitbox (verde)
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      x + this.hitbox.x,
      y + this.hitbox.y,
      this.hitbox.width,
      this.hitbox.height
    );

    // Hurtbox (vermelho)
    ctx.strokeStyle = '#ff0000';
    ctx.strokeRect(
      x + this.hurtbox.x,
      y + this.hurtbox.y,
      this.hurtbox.width,
      this.hurtbox.height
    );
  }
}