/**
 * InputManager.js - Gerenciador de entrada para teclado e gamepad
 *
 * Suporta múltiplos jogadores, mapeamento de teclas configurável,
 * e detecção de combos de golpes especiais.
 */

import * as PIXI from 'pixi.js';

export class InputManager {
  constructor(app) {
    this.app = app;

    // Estado das teclas (true = pressionada)
    this.keys = new Map();

    // Estado dos botões do gamepad
    this.gamepads = new Map();

    // Mapeamento de ações por jogador
    this.keyBindings = {
      1: {
        up: ['KeyW', 'ArrowUp'],
        down: ['KeyS', 'ArrowDown'],
        left: ['KeyA', 'ArrowLeft'],
        right: ['KeyD', 'ArrowRight'],
        attack: ['KeyJ', 'KeyZ'],
        jump: ['KeyK', 'KeyX'],
        special: ['KeyL', 'KeyC'],
        guard: ['KeyI', 'KeyV']
      },
      2: {
        up: ['Numpad8'],
        down: ['Numpad5'],
        left: ['Numpad4'],
        right: ['Numpad6'],
        attack: ['Numpad1'],
        jump: ['Numpad2'],
        special: ['Numpad3'],
        guard: ['Numpad0']
      }
    };

    // Buffer de inputs para detecção de combos
    this.inputBuffer = [];
    this.bufferWindow = 500; // ms para reconhecer combo

    // Eventos registrados
    this.eventListeners = new Map();

    // Registrar listeners do DOM
    window.addEventListener('keydown', this.onKeyDown.bind(this));
    window.addEventListener('keyup', this.onKeyUp.bind(this));
    window.addEventListener('gamepadconnected', this.onGamepadConnected.bind(this));
    window.addEventListener('gamepaddisconnected', this.onGamepadDisconnected.bind(this));

    console.log('[InputManager] Inicializado');
  }

  /**
   * Atualizar estado dos inputs (chamada a cada frame)
   */
  update() {
    // Atualizar gamepads
    this.updateGamepads();

    // Limpar buffer antigo de combos
    const now = performance.now();
    this.inputBuffer = this.inputBuffer.filter(
      input => now - input.time < this.bufferWindow
    );
  }

  /**
   * Verificar se uma ação está ativa para um jogador
   */
  isActionActive(player, action) {
    const bindings = this.keyBindings[player];
    if (!bindings || !bindings[action]) return false;

    // Verificar teclado
    for (const key of bindings[action]) {
      if (this.keys.get(key)) return true;
    }

    // Verificar gamepad
    const gamepad = this.gamepads.get(player);
    if (gamepad) {
      const gpMapping = this.getGamepadMapping(action);
      if (gpMapping !== null && gamepad.buttons[gpMapping]?.pressed) {
        return true;
      }
    }

    return false;
  }

  /**
   * Verificar se uma ação foi pressionada neste frame
   */
  isActionPressed(player, action) {
    const bindings = this.keyBindings[player];
    if (!bindings || !bindings[action]) return false;

    for (const key of bindings[action]) {
      const state = this.keys.get(key);
      if (state && state.justPressed) return true;
    }

    return false;
  }

  /**
   * Adicionar input ao buffer para detecção de combos
   */
  recordInput(player, action) {
    this.inputBuffer.push({
      player,
      action,
      time: performance.now()
    });
  }

  /**
   * Verificar sequência de combo no buffer
   * @param {Array} sequence - Array de ações em ordem ['down', 'right', 'attack']
   * @param {number} player - Número do jogador
   */
  checkCombo(sequence, player) {
    const playerInputs = this.inputBuffer
      .filter(i => i.player === player)
      .sort((a, b) => b.time - a.time);

    if (playerInputs.length < sequence.length) return false;

    // Verificar se as últimas N ações correspondem à sequência
    for (let i = 0; i < sequence.length; i++) {
      if (playerInputs[i].action !== sequence[sequence.length - 1 - i]) {
        return false;
      }
    }

    return true;
  }

  /**
   * Handler de tecla pressionada
   */
  onKeyDown(event) {
    const existing = this.keys.get(event.code);
    this.keys.set(event.code, {
      pressed: true,
      justPressed: !existing || !existing.pressed
    });

    // Detectar qual jogador e ação
    for (const [player, bindings] of Object.entries(this.keyBindings)) {
      for (const [action, keys] of Object.entries(bindings)) {
        if (keys.includes(event.code)) {
          this.recordInput(parseInt(player), action);

          // Disparar evento
          const eventName = `player${player}_${action}`;
          if (this.eventListeners.has(eventName)) {
            this.eventListeners.get(eventName).forEach(cb => cb('press'));
          }
        }
      }
    }
  }

  /**
   * Handler de tecla solta
   */
  onKeyUp(event) {
    this.keys.set(event.code, {
      pressed: false,
      justPressed: false
    });
  }

  /**
   * Atualizar estado dos gamepads conectados
   */
  updateGamepads() {
    const gamepads = navigator.getGamepads();
    for (let i = 0; i < gamepads.length; i++) {
      if (gamepads[i]) {
        this.gamepads.set(i + 1, gamepads[i]);
      }
    }
  }

  /**
   * Mapeamento de ações para índices de botões do gamepad
   */
  getGamepadMapping(action) {
    const mapping = {
      attack: 0,    // A / X
      jump: 1,      // B / O
      special: 2,   // X / □
      guard: 3,     // Y / △
      up: 12,       // D-pad up
      down: 13,     // D-pad down
      left: 14,     // D-pad left
      right: 15     // D-pad right
    };
    return mapping[action] ?? null;
  }

  /**
   * Handler de gamepad conectado
   */
  onGamepadConnected(event) {
    console.log(`[InputManager] Gamepad conectado: ${event.gamepad.id}`);
    this.gamepads.set(event.gamepad.index + 1, event.gamepad);
  }

  /**
   * Handler de gamepad desconectado
   */
  onGamepadDisconnected(event) {
    console.log(`[InputManager] Gamepad desconectado: ${event.gamepad.id}`);
    this.gamepads.delete(event.gamepad.index + 1);
  }

  /**
   * Registrar listener para evento de input
   */
  on(eventName, callback) {
    if (!this.eventListeners.has(eventName)) {
      this.eventListeners.set(eventName, []);
    }
    this.eventListeners.get(eventName).push(callback);
  }

  /**
   * Remover listener
   */
  off(eventName, callback) {
    if (this.eventListeners.has(eventName)) {
      const listeners = this.eventListeners.get(eventName);
      const index = listeners.indexOf(callback);
      if (index !== -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * Destruir gerenciador de input
   */
  destroy() {
    window.removeEventListener('keydown', this.onKeyDown.bind(this));
    window.removeEventListener('keyup', this.onKeyUp.bind(this));
    window.removeEventListener('gamepadconnected', this.onGamepadConnected.bind(this));
    window.removeEventListener('gamepaddisconnected', this.onGamepadDisconnected.bind(this));

    this.keys.clear();
    this.gamepads.clear();
    this.inputBuffer = [];
    this.eventListeners.clear();

    console.log('[InputManager] Destruído');
  }
}