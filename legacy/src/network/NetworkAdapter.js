/**
 * NetworkAdapter.js - Adaptador de rede com Client Prediction e Rollback
 * Beat'em Up 2.5D estilo MUGEN para navegador
 *
 * Estratégia de sincronização:
 * - Client-side prediction: cada cliente simula localmente sem esperar servidor
 * - Server reconciliation: servidor valida estado e envia correções
 * - Rollback: quando há divergência, volta ao último estado confirmado e resimula
 */

export class NetworkAdapter {
  constructor(options = {}) {
    // Configurações
    this.serverUrl = options.serverUrl || 'ws://localhost:8080';
    this.playerId = options.playerId || null;
    this.roomId = options.roomId || null;

    // Estado da conexão
    this.socket = null;
    this.connected = false;
    this.latency = 0;
    this.lastPingTime = 0;

    // Buffers para rollback
    this.stateHistory = new Map(); // frame -> snapshot do estado
    this.inputHistory = new Map(); // frame -> inputs de todos os jogadores
    this.maxHistorySize = options.maxHistorySize || 180; // 3 segundos a 60fps
    this.lastConfirmedFrame = 0;

    // Predição
    this.pendingInputs = []; // Inputs enviados mas não confirmados
    this.localFrame = 0;

    // Callbacks
    this.onConnect = null;
    this.onDisconnect = null;
    this.onPlayerJoined = null;
    this.onPlayerLeft = null;
    this.onGameStateUpdate = null;
    this.onRollback = null;

    // Bind dos handlers
    this._onSocketOpen = this._onSocketOpen.bind(this);
    this._onSocketClose = this._onSocketClose.bind(this);
    this._onSocketMessage = this._onSocketMessage.bind(this);
    this._onSocketError = this._onSocketError.bind(this);
  }

  /**
   * Conecta ao servidor
   */
  connect() {
    if (this.socket) {
      this.socket.close();
    }

    try {
      this.socket = new WebSocket(this.serverUrl);

      this.socket.onopen = this._onSocketOpen;
      this.socket.onclose = this._onSocketClose;
      this.socket.onmessage = this._onSocketMessage;
      this.socket.onerror = this._onSocketError;
    } catch (error) {
      console.error('Erro ao conectar:', error);
    }
  }

  /**
   * Desconecta do servidor
   */
  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.connected = false;
  }

  /**
   * Envia input do jogador para o servidor
   */
  sendInput(frame, input) {
    if (!this.connected) return;

    const message = {
      type: 'INPUT',
      frame: frame,
      playerId: this.playerId,
      input: input,
      timestamp: Date.now()
    };

    this.socket.send(JSON.stringify(message));

    // Guarda no buffer de pendentes para reconciliação
    this.pendingInputs.push({ frame, input });

    // Limpa inputs muito antigos
    while (this.pendingInputs.length > 0 &&
           this.pendingInputs[0].frame < this.lastConfirmedFrame) {
      this.pendingInputs.shift();
    }
  }

  /**
   * Salva snapshot do estado atual para possível rollback
   */
  saveStateSnapshot(frame, gameState) {
    // Serializa estado (posição, hp, animação de todas as entidades)
    const snapshot = this._serializeState(gameState);

    this.stateHistory.set(frame, snapshot);

    // Remove snapshots antigos
    if (this.stateHistory.size > this.maxHistorySize) {
      const oldestFrame = Math.min(...this.stateHistory.keys());
      this.stateHistory.delete(oldestFrame);
    }
  }

  /**
   * Salva inputs de um frame para replay durante rollback
   */
  saveInputSnapshot(frame, allInputs) {
    this.inputHistory.set(frame, allInputs);

    // Remove inputs antigos
    if (this.inputHistory.size > this.maxHistorySize) {
      const oldestFrame = Math.min(...this.inputHistory.keys());
      this.inputHistory.delete(oldestFrame);
    }
  }

  /**
   * Executa rollback até um frame específico e resimula
   * @param {number} targetFrame - Frame alvo para voltar
   * @param {object} confirmedState - Estado confirmado pelo servidor
   * @param {Function} simulateFn - Função que simula um frame (recebe frame, inputs)
   * @returns {object} Novo estado após resimulação
   */
  performRollback(targetFrame, confirmedState, simulateFn) {
    if (!this.stateHistory.has(targetFrame)) {
      console.warn(`Estado do frame ${targetFrame} não encontrado no histórico`);
      return confirmedState;
    }

    // Notifica callback de rollback
    if (this.onRollback) {
      this.onRollback(targetFrame, this.localFrame - targetFrame);
    }

    // Restaura estado confirmado
    let currentState = this._deserializeState(confirmedState);

    // Resimula desde o frame alvo até o frame atual
    for (let frame = targetFrame + 1; frame <= this.localFrame; frame++) {
      const inputs = this.inputHistory.get(frame);
      if (inputs) {
        currentState = simulateFn(frame, inputs, currentState);
      }
    }

    // Atualiza último frame confirmado
    this.lastConfirmedFrame = targetFrame;

    // Limpa inputs pendentes já processados
    this.pendingInputs = this.pendingInputs.filter(p => p.frame > targetFrame);

    return currentState;
  }

  /**
   * Processa atualização de estado do servidor
   */
  _handleServerState(data) {
    const { frame, state, playerStates } = data;

    // Verifica se precisa de rollback
    const localSnapshot = this.stateHistory.get(frame);

    if (localSnapshot) {
      // Compara estado local com o do servidor
      const divergence = this._compareStates(localSnapshot, state);

      if (divergence > 0.01) { // Tolerância de 1%
        // Estados divergem, precisa rollback
        console.log(`Divergência detectada no frame ${frame}: ${(divergence * 100).toFixed(2)}%`);

        if (this.onGameStateUpdate) {
          this.onGameStateUpdate({
            type: 'ROLLBACK_NEEDED',
            frame: frame,
            serverState: state
          });
        }
      }
    }

    this.lastConfirmedFrame = frame;
  }

  /**
   * Serializa estado do jogo para envio/armazenamento
   */
  _serializeState(gameState) {
    const serialized = {
      entities: [],
      camera: { x: gameState.camera?.x || 0, y: gameState.camera?.y || 0 },
      wave: gameState.currentWave || 0
    };

    // Serializa cada entidade
    for (const entity of gameState.entities || []) {
      serialized.entities.push({
        id: entity.id,
        x: entity.x,
        y: entity.y,
        z: entity.z,
        vx: entity.vx,
        vy: entity.vy,
        vz: entity.vz,
        hp: entity.hp,
        state: entity.state,
        frameIndex: entity.frameIndex,
        facingRight: entity.facingRight
      });
    }

    return serialized;
  }

  /**
   * Desserializa estado recebido
   */
  _deserializeState(serialized) {
    // Retorna estrutura básica; o jogo deve reconstruir objetos completos
    return {
      entities: serialized.entities,
      camera: serialized.camera,
      currentWave: serialized.wave
    };
  }

  /**
   * Compara dois estados e retorna grau de divergência (0-1)
   */
  _compareStates(stateA, stateB) {
    if (!stateA.entities || !stateB.entities) return 1;
    if (stateA.entities.length !== stateB.entities.length) return 1;

    let totalDiff = 0;
    let count = 0;

    for (let i = 0; i < stateA.entities.length; i++) {
      const a = stateA.entities[i];
      const b = stateB.entities.find(e => e.id === a.id);

      if (!b) {
        totalDiff += 1;
        count++;
        continue;
      }

      // Diferença de posição
      const posDiff = Math.sqrt(
        Math.pow(a.x - b.x, 2) +
        Math.pow(a.y - b.y, 2)
      );

      // Normaliza (assume mundo de ~5000px)
      totalDiff += Math.min(posDiff / 100, 1);
      count++;
    }

    return count > 0 ? totalDiff / count : 0;
  }

  /**
   * Handler de conexão aberta
   */
  _onSocketOpen() {
    console.log('Conectado ao servidor');
    this.connected = true;

    // Envia mensagem de join
    const joinMsg = {
      type: 'JOIN',
      playerId: this.playerId,
      roomId: this.roomId
    };
    this.socket.send(JSON.stringify(joinMsg));

    if (this.onConnect) {
      this.onConnect();
    }
  }

  /**
   * Handler de conexão fechada
   */
  _onSocketClose(event) {
    console.log('Desconectado:', event.code, event.reason);
    this.connected = false;

    if (this.onDisconnect) {
      this.onDisconnect(event);
    }
  }

  /**
   * Handler de mensagens recebidas
   */
  _onSocketMessage(event) {
    try {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case 'WELCOME':
          this.playerId = data.playerId;
          console.log(`ID atribuído: ${this.playerId}`);
          break;

        case 'PLAYER_JOINED':
          if (this.onPlayerJoined) {
            this.onPlayerJoined(data.player);
          }
          break;

        case 'PLAYER_LEFT':
          if (this.onPlayerLeft) {
            this.onPlayerLeft(data.playerId);
          }
          break;

        case 'GAME_STATE':
          this._handleServerState(data);
          break;

        case 'PING':
          // Responde pong para medição de latência
          this.socket.send(JSON.stringify({
            type: 'PONG',
            timestamp: data.timestamp
          }));
          break;

        case 'PONG':
          // Calcula latência
          this.latency = Date.now() - data.timestamp;
          break;

        default:
          console.log('Mensagem desconhecida:', data.type);
      }
    } catch (error) {
      console.error('Erro ao processar mensagem:', error);
    }
  }

  /**
   * Handler de erros
   */
  _onSocketError(error) {
    console.error('Erro no socket:', error);
  }

  /**
   * Envia ping para medir latência
   */
  sendPing() {
    if (!this.connected) return;

    this.lastPingTime = Date.now();
    this.socket.send(JSON.stringify({
      type: 'PING',
      timestamp: this.lastPingTime
    }));
  }

  /**
   * Obtém estatísticas da conexão
   */
  getStats() {
    return {
      connected: this.connected,
      latency: this.latency,
      lastConfirmedFrame: this.lastConfirmedFrame,
      localFrame: this.localFrame,
      pendingInputs: this.pendingInputs.length,
      stateHistorySize: this.stateHistory.size
    };
  }

  /**
   * Cleanup
   */
  destroy() {
    this.disconnect();
    this.stateHistory.clear();
    this.inputHistory.clear();
    this.pendingInputs = [];
  }
}

/**
 * Exemplo de uso com integração ao GameLoop:
 *
 * ```javascript
 * const network = new NetworkAdapter({ serverUrl: 'ws://localhost:8080' });
 *
 * // No game loop:
 * function update(dt) {
 *   network.localFrame++;
 *
 *   // Salva estado para possível rollback
 *   network.saveStateSnapshot(network.localFrame, getCurrentGameState());
 *
 *   // Coleta e envia inputs
 *   const input = inputManager.getPlayerInput(0);
 *   network.sendInput(network.localFrame, input);
 *
 *   // Simula localmente (client prediction)
 *   simulateFrame(network.localFrame, input);
 * }
 *
 * // Quando receber estado do servidor:
 * network.onGameStateUpdate = (update) => {
 *   if (update.type === 'ROLLBACK_NEEDED') {
 *     const newState = network.performRollback(
 *       update.frame,
 *       update.serverState,
 *       simulateFrame
 *     );
 *     applyGameState(newState);
 *   }
 * };
 * ```
 */