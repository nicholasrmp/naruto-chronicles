/**
 * InputManager.js - Gerenciamento de input para 4 jogadores locais
 * Beat'em Up 2.5D estilo MUGEN para navegador
 */

export class InputManager {
  constructor(options = {}) {
    // Configurações
    this.maxPlayers = options.maxPlayers || 4;
    this.deadzone = options.deadzone || 0.2;

    // Estado dos inputs por jogador
    this.players = new Map();
    for (let i = 0; i < this.maxPlayers; i++) {
      this.players.set(i, {
        // Teclado
        keys: {},
        // Gamepad
        gamepadIndex: null,
        axes: [0, 0, 0, 0],
        buttons: {},
        // Input virtual (para rollback/replay)
        virtual: null
      });
    }

    // Mapeamento padrão de teclas por jogador
    this.keyMaps = [
      // Jogador 1
      { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', attack: 'KeyF', jump: 'KeyG', special: 'KeyH', block: 'KeyT' },
      // Jogador 2
      { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', attack: 'Numpad1', jump: 'Numpad2', special: 'Numpad3', block: 'Numpad0' },
      // Jogador 3
      { up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', attack: 'KeyU', jump: 'KeyO', special: 'KeyP', block: 'KeyY' },
      // Jogador 4
      { up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', attack: 'Numpad7', jump: 'Numpad9', special: 'NumpadAdd', block: 'NumpadEnter' }
    ];

    // Mapeamento de botões do gamepad
    this.gamepadMap = {
      attack: 0,   // A/X
      jump: 1,     // B/O
      special: 2,  // X/Square
      block: 3,    // Y/Triangle
      start: 9     // Start
    };

    // Buffer de inputs para combos e rollback
    this.inputBuffer = [];
    this.bufferSize = options.bufferSize || 120; // 2 segundos a 60fps

    // Bind dos eventos
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onGamepadConnected = this._onGamepadConnected.bind(this);
    this._onGamepadDisconnected = this._onGamepadDisconnected.bind(this);

    // Registra listeners
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('gamepadconnected', this._onGamepadConnected);
    window.addEventListener('gamepaddisconnected', this._onGamepadDisconnected);
  }

  /**
   * Atualiza o estado dos inputs (chamar todo frame)
   */
  update() {
    // Atualiza gamepads
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];

    for (let i = 0; i < this.maxPlayers; i++) {
      const player = this.players.get(i);

      // Se tem gamepad associado, atualiza
      if (player.gamepadIndex !== null && gamepads[player.gamepadIndex]) {
        const gp = gamepads[player.gamepadIndex];
        player.axes = [...gp.axes];

        for (let b = 0; b < gp.buttons.length; b++) {
          player.buttons[b] = gp.buttons[b].pressed;
        }
      }
    }

    // Salva snapshot no buffer para rollback
    this._saveToBuffer();
  }

  /**
   * Obtém o estado do input de um jogador
   */
  getPlayerInput(playerIndex) {
    if (playerIndex >= this.maxPlayers) return null;

    const player = this.players.get(playerIndex);

    // Se há input virtual (rollback/replay), usa ele
    if (player.virtual) {
      return player.virtual;
    }

    // Combina teclado + gamepad
    const input = {
      up: this._isPressed(playerIndex, 'up'),
      down: this._isPressed(playerIndex, 'down'),
      left: this._isPressed(playerIndex, 'left'),
      right: this._isPressed(playerIndex, 'right'),
      attack: this._isPressed(playerIndex, 'attack'),
      jump: this._isPressed(playerIndex, 'jump'),
      special: this._isPressed(playerIndex, 'special'),
      block: this._isPressed(playerIndex, 'block'),
      // Eixos analógicos (para movimento suave)
      axisX: this._getAxis(playerIndex, 0),
      axisY: this._getAxis(playerIndex, 1)
    };

    return input;
  }

  /**
   * Obtém input de um frame específico do buffer (para rollback)
   */
  getBufferedInput(frameIndex, playerIndex) {
    const index = frameIndex % this.bufferSize;
    const snapshot = this.inputBuffer[index];

    if (!snapshot || !snapshot[playerIndex]) return null;

    return snapshot[playerIndex];
  }

  /**
   * Define input virtual para um jogador (usado em rollback/replay)
   */
  setVirtualInput(playerIndex, input) {
    const player = this.players.get(playerIndex);
    if (player) {
      player.virtual = input;
    }
  }

  /**
   * Limpa input virtual
   */
  clearVirtualInput(playerIndex) {
    const player = this.players.get(playerIndex);
    if (player) {
      player.virtual = null;
    }
  }

  /**
   * Verifica se uma ação está pressionada
   */
  _isPressed(playerIndex, action) {
    const player = this.players.get(playerIndex);
    const keyMap = this.keyMaps[playerIndex];

    // Verifica teclado
    if (keyMap[action] && player.keys[keyMap[action]]) {
      return true;
    }

    // Verifica gamepad
    if (player.gamepadIndex !== null) {
      const buttonIndex = this.gamepadMap[action];
      if (buttonIndex !== undefined && player.buttons[buttonIndex]) {
        return true;
      }

      // Eixos para direcionais
      if (action === 'left' && player.axes[0] < -this.deadzone) return true;
      if (action === 'right' && player.axes[0] > this.deadzone) return true;
      if (action === 'up' && player.axes[1] < -this.deadzone) return true;
      if (action === 'down' && player.axes[1] > this.deadzone) return true;
    }

    return false;
  }

  /**
   * Obtém valor de um eixo analógico
   */
  _getAxis(playerIndex, axisIndex) {
    const player = this.players.get(playerIndex);

    if (player.gamepadIndex !== null && player.axes[axisIndex] !== undefined) {
      const value = player.axes[axisIndex];
      // Aplica deadzone
      if (Math.abs(value) < this.deadzone) return 0;
      return value;
    }

    // Fallback para teclado (digital -> analógico)
    const keyMap = this.keyMaps[playerIndex];
    if (axisIndex === 0) { // X
      if (player.keys[keyMap.left]) return -1;
      if (player.keys[keyMap.right]) return 1;
    } else if (axisIndex === 1) { // Y
      if (player.keys[keyMap.up]) return -1;
      if (player.keys[keyMap.down]) return 1;
    }

    return 0;
  }

  /**
   * Salva snapshot atual no buffer circular
   */
  _saveToBuffer() {
    const snapshot = [];

    for (let i = 0; i < this.maxPlayers; i++) {
      snapshot[i] = this.getPlayerInput(i);
    }

    const index = Date.now() % this.bufferSize;
    this.inputBuffer[index] = snapshot;
  }

  /**
   * Handler de tecla pressionada
   */
  _onKeyDown(event) {
    for (let i = 0; i < this.maxPlayers; i++) {
      const player = this.players.get(i);
      player.keys[event.code] = true;
    }
  }

  /**
   * Handler de tecla solta
   */
  _onKeyUp(event) {
    for (let i = 0; i < this.maxPlayers; i++) {
      const player = this.players.get(i);
      player.keys[event.code] = false;
    }
  }

  /**
   * Handler de gamepad conectado
   */
  _onGamepadConnected(event) {
    console.log(`Gamepad conectado: ${event.gamepad.id} (index ${event.gamepad.index})`);

    // Associa ao primeiro jogador sem gamepad
    for (let i = 0; i < this.maxPlayers; i++) {
      const player = this.players.get(i);
      if (player.gamepadIndex === null) {
        player.gamepadIndex = event.gamepad.index;
        console.log(`Associado ao Jogador ${i + 1}`);
        break;
      }
    }
  }

  /**
   * Handler de gamepad desconectado
   */
  _onGamepadDisconnected(event) {
    console.log(`Gamepad desconectado: ${event.gamepad.id}`);

    for (let i = 0; i < this.maxPlayers; i++) {
      const player = this.players.get(i);
      if (player.gamepadIndex === event.gamepad.index) {
        player.gamepadIndex = null;
        player.axes = [0, 0, 0, 0];
        player.buttons = {};
        console.log(`Jogador ${i + 1} sem gamepad`);
        break;
      }
    }
  }

  /**
   * Remove listeners (cleanup)
   */
  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('gamepadconnected', this._onGamepadConnected);
    window.removeEventListener('gamepaddisconnected', this._onGamepadDisconnected);
  }
}