/**
 * EnemyAI.js - Inteligência artificial de inimigos com Finite State Machine
 * Beat'em Up 2.5D estilo MUGEN para navegador
 */

export class EnemyAI {
  constructor(entity, options = {}) {
    this.entity = entity;
    this.game = options.game || null;

    // Configurações da IA
    this.detectionRange = options.detectionRange || 300;
    this.attackRange = options.attackRange || 60;
    this.reactionTime = options.reactionTime || 0.3;
    this.aggressiveness = options.aggressiveness || 0.7; // 0-1

    // FSM: estados possíveis
    this.states = {
      idle: new IdleState(this),
      patrol: new PatrolState(this),
      chase: new ChaseState(this),
      attack: new AttackState(this),
      retreat: new RetreatState(this),
      stunned: new StunnedState(this),
      dead: new DeadState(this)
    };

    // Estado atual da FSM
    this.currentState = this.states.idle;
    this.previousState = null;
    this.stateTimer = 0;

    // Memória da IA
    this.target = null;
    this.lastKnownTargetPos = null;
    this.alertLevel = 0; // 0-100
    this.reactionTimer = 0;

    // Padrão de patrulha
    this.patrolPoints = options.patrolPoints || [];
    this.currentPatrolIndex = 0;

    // Cooldowns
    this.attackCooldown = 0;
    this.specialCooldown = 0;
  }

  /**
   * Atualiza a IA (chamar todo frame)
   */
  update(dt) {
    if (this.entity.isDead) {
      this._changeState('dead');
      return;
    }

    if (this.entity.isStunned) {
      this._changeState('stunned');
      return;
    }

    // Atualiza timers
    this.stateTimer += dt;
    this.reactionTimer -= dt;
    this.attackCooldown -= dt;
    this.specialCooldown -= dt;

    // Atualiza percepção
    this._updatePerception();

    // Avalia transições de estado
    const nextState = this.currentState.evaluate(dt);
    if (nextState && nextState !== this.currentState.name) {
      this._changeState(nextState);
    }

    // Executa comportamento do estado atual
    this.currentState.execute(dt);
  }

  /**
   * Muda para um novo estado
   */
  _changeState(stateName) {
    if (!this.states[stateName]) {
      console.warn(`Estado desconhecido: ${stateName}`);
      return;
    }

    if (this.currentState === this.states[stateName]) return;

    // Sai do estado atual
    if (this.currentState.exit) {
      this.currentState.exit();
    }

    this.previousState = this.currentState;
    this.currentState = this.states[stateName];
    this.stateTimer = 0;

    // Entra no novo estado
    if (this.currentState.enter) {
      this.currentState.enter();
    }
  }

  /**
   * Atualiza percepção do ambiente
   */
  _updatePerception() {
    if (!this.game) return;

    // Encontra alvo mais próximo (jogador vivo)
    let closestTarget = null;
    let closestDist = Infinity;

    for (const player of this.game.players) {
      if (player.isDead) continue;

      const dist = this._distanceTo(player);
      if (dist < closestDist && dist < this.detectionRange) {
        closestDist = dist;
        closestTarget = player;
      }
    }

    this.target = closestTarget;

    if (this.target) {
      this.lastKnownTargetPos = { x: this.target.x, y: this.target.y };
      this.alertLevel = Math.min(100, this.alertLevel + 2);
    } else {
      this.alertLevel = Math.max(0, this.alertLevel - 1);
    }
  }

  /**
   * Calcula distância até uma entidade
   */
  _distanceTo(entity) {
    const dx = entity.x - this.entity.x;
    const dy = entity.y - this.entity.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Verifica se o alvo está na frente da entidade
   */
  _isTargetInFront() {
    if (!this.target) return false;

    const dx = this.target.x - this.entity.x;
    return this.entity.facingRight ? dx > 0 : dx < 0;
  }

  /**
   * Define pontos de patrulha
   */
  setPatrolPoints(points) {
    this.patrolPoints = points;
    this.currentPatrolIndex = 0;
  }

  /**
   * Notifica a IA sobre dano recebido
   */
  onDamage(amount, source) {
    this.alertLevel = 100;
    this.target = source;
    this.lastKnownTargetPos = source ? { x: source.x, y: source.y } : null;

    // Chance de entrar em retreat se HP baixo
    if (this.entity.hp < this.entity.maxHp * 0.3) {
      this._changeState('retreat');
    }
  }
}

/**
 * Estado base para FSM
 */
class AIState {
  constructor(ai) {
    this.ai = ai;
    this.name = 'base';
  }

  enter() {}
  exit() {}
  evaluate(dt) { return null; }
  execute(dt) {}
}

/**
 * Estado Idle: parado, observando
 */
class IdleState extends AIState {
  constructor(ai) {
    super(ai);
    this.name = 'idle';
    this.idleTime = 0;
    this.maxIdleTime = 2 + Math.random() * 2;
  }

  enter() {
    this.idleTime = 0;
    this.maxIdleTime = 2 + Math.random() * 2;
    this.ai.entity.vx = 0;
    this.ai.entity.vy = 0;
    this.ai.entity.changeState('idle');
  }

  evaluate(dt) {
    this.idleTime += dt;

    // Se detectou alvo, vai para chase
    if (this.ai.target) {
      return 'chase';
    }

    // Se ficou parado muito tempo, vai patrulhar
    if (this.idleTime >= this.maxIdleTime && this.ai.patrolPoints.length > 0) {
      return 'patrol';
    }

    return null;
  }

  execute(dt) {
    // Olha ao redor aleatoriamente
    if (Math.random() < 0.02) {
      this.ai.entity.facingRight = Math.random() > 0.5;
    }
  }
}

/**
 * Estado Patrol: anda entre pontos pré-definidos
 */
class PatrolState extends AIState {
  constructor(ai) {
    super(ai);
    this.name = 'patrol';
    this.waitTime = 0;
    this.isWaiting = false;
  }

  enter() {
    this.isWaiting = false;
    this.waitTime = 0;
  }

  evaluate(dt) {
    // Se detectou alvo, vai para chase
    if (this.ai.target) {
      return 'chase';
    }

    return null;
  }

  execute(dt) {
    if (this.ai.patrolPoints.length === 0) {
      this.ai._changeState('idle');
      return;
    }

    if (this.isWaiting) {
      this.waitTime += dt;
      if (this.waitTime >= 1.5) {
        this.isWaiting = false;
        this.ai.currentPatrolIndex = (this.ai.currentPatrolIndex + 1) % this.ai.patrolPoints.length;
      }
      return;
    }

    const targetPoint = this.ai.patrolPoints[this.ai.currentPatrolIndex];
    const dx = targetPoint.x - this.ai.entity.x;
    const dy = targetPoint.y - this.ai.entity.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 10) {
      // Chegou ao ponto, espera um pouco
      this.isWaiting = true;
      this.ai.entity.vx = 0;
      this.ai.entity.vy = 0;
      this.ai.entity.changeState('idle');
    } else {
      // Move em direção ao ponto
      this.ai.entity.move(dx, dy);
    }
  }
}

/**
 * Estado Chase: persegue o alvo
 */
class ChaseState extends AIState {
  constructor(ai) {
    super(ai);
    this.name = 'chase';
  }

  enter() {
    this.ai.entity.changeState('run');
  }

  evaluate(dt) {
    // Perdeu o alvo
    if (!this.ai.target && this.ai.alertLevel <= 0) {
      return 'patrol';
    }

    // Alvo muito perto, ataca
    if (this.ai.target) {
      const dist = this.ai._distanceTo(this.ai.target);
      if (dist <= this.ai.attackRange && this.ai._isTargetInFront()) {
        if (this.ai.attackCooldown <= 0) {
          return 'attack';
        }
      }
    }

    // HP baixo, recua
    if (this.ai.entity.hp < this.ai.entity.maxHp * 0.2) {
      return 'retreat';
    }

    return null;
  }

  execute(dt) {
    if (!this.ai.target) {
      // Vai para última posição conhecida
      if (this.ai.lastKnownTargetPos) {
        const dx = this.ai.lastKnownTargetPos.x - this.ai.entity.x;
        const dy = this.ai.lastKnownTargetPos.y - this.ai.entity.y;
        this.ai.entity.move(dx, dy);
      }
      return;
    }

    const dx = this.ai.target.x - this.ai.entity.x;
    const dy = this.ai.target.y - this.ai.entity.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Mantém distância mínima antes de atacar
    if (dist > this.ai.attackRange * 0.8) {
      this.ai.entity.move(dx, dy);
    } else {
      this.ai.entity.vx = 0;
      this.ai.entity.vy = 0;
      // Vira para o alvo
      this.ai.entity.facingRight = dx > 0;
    }
  }
}

/**
 * Estado Attack: executa ataque
 */
class AttackState extends AIState {
  constructor(ai) {
    super(ai);
    this.name = 'attack';
    this.attackExecuted = false;
  }

  enter() {
    this.attackExecuted = false;
    this.ai.entity.vx = 0;
    this.ai.entity.vy = 0;

    // Escolhe tipo de ataque baseado em agressividade e cooldowns
    const useSpecial = this.ai.specialCooldown <= 0 && Math.random() < this.ai.aggressiveness * 0.3;

    if (useSpecial) {
      this.ai.entity.changeState('special');
      this.ai.specialCooldown = 3 + Math.random() * 2;
    } else {
      this.ai.entity.changeState('attack');
      this.ai.attackCooldown = 0.8 + Math.random() * 0.5;
    }
  }

  evaluate(dt) {
    // Animação de ataque terminou
    if (this.ai.entity.state === 'idle' || this.ai.entity.state === 'walk') {
      this.attackExecuted = true;
    }

    if (this.attackExecuted) {
      // Decide próximo estado
      if (!this.ai.target) {
        return 'idle';
      }

      const dist = this.ai._distanceTo(this.ai.target);
      if (dist > this.ai.attackRange * 1.5) {
        return 'chase';
      }

      // Chance de recuar após ataque
      if (Math.random() < 0.3) {
        return 'retreat';
      }

      return 'chase';
    }

    return null;
  }

  execute(dt) {
    // Mantém posição durante ataque
    this.ai.entity.vx = 0;
    this.ai.entity.vy = 0;
  }
}

/**
 * Estado Retreat: recua do combate
 */
class RetreatState extends AIState {
  constructor(ai) {
    super(ai);
    this.name = 'retreat';
    this.retreatTime = 0;
    this.maxRetreatTime = 2;
  }

  enter() {
    this.retreatTime = 0;
    this.ai.entity.changeState('run');
  }

  evaluate(dt) {
    this.retreatTime += dt;

    // Terminou recuo
    if (this.retreatTime >= this.maxRetreatTime) {
      if (this.ai.entity.hp > this.ai.entity.maxHp * 0.4) {
        return 'chase';
      }
      return 'idle';
    }

    // Se perdeu o alvo, volta a patrulhar
    if (!this.ai.target && this.ai.alertLevel <= 0) {
      return 'patrol';
    }

    return null;
  }

  execute(dt) {
    if (!this.ai.target) {
      this.ai.entity.vx = 0;
      this.ai.entity.vy = 0;
      return;
    }

    // Move na direção oposta ao alvo
    const dx = this.ai.entity.x - this.ai.target.x;
    const dy = this.ai.entity.y - this.ai.target.y;
    this.ai.entity.move(dx, dy);
  }
}

/**
 * Estado Stunned: atordoado
 */
class StunnedState extends AIState {
  constructor(ai) {
    super(ai);
    this.name = 'stunned';
  }

  enter() {
    this.ai.entity.vx = 0;
    this.ai.entity.vy = 0;
    this.ai.entity.changeState('hit');
  }

  evaluate(dt) {
    if (!this.ai.entity.isStunned) {
      if (this.ai.target) {
        return 'chase';
      }
      return 'idle';
    }
    return null;
  }

  execute(dt) {
    // Não faz nada enquanto atordoado
  }
}

/**
 * Estado Dead: morto
 */
class DeadState extends AIState {
  constructor(ai) {
    super(ai);
    this.name = 'dead';
  }

  enter() {
    this.ai.entity.vx = 0;
    this.ai.entity.vy = 0;
    this.ai.entity.changeState('dead');
  }

  evaluate(dt) {
    return null; // Nunca sai deste estado
  }

  execute(dt) {
    // Não faz nada
  }
}