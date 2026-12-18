/**
 * NetworkManager.js - Gerenciador de rede para multiplayer online
 *
 * Implementa sincronização de estado, interpolação de entidades remotas
 * e previsão de movimento local (client-side prediction).
 * Usa WebSocket como transporte padrão.
 */

export class NetworkManager {
  constructor(config = {}) {
    this.config = {
      serverUrl: config.serverUrl || 'ws://localhost:8080',
      sendRate: config.sendRate || 20, // estados por segundo
      interpolationDelay: config.interpolationDelay || 100, // ms de buffer para interpolação
      maxSnapshots: config.maxSnapshots || 30 // snapshots mantidos para interpolação
    };

    // Estado da conexão
    this.socket = null;
    this.connected = false;
    this.localPlayerId = null;

    // Buffer de snapshots recebidos do servidor
    this.snapshotBuffer = [];

    // Entidades remotas com estado interpolado
    this.remoteEntities = new Map();

    // Timer de envio de estado
    this.sendTimer = 0;
    this.sendInterval = 1 / this.config.sendRate;

    // Callbacks
    this.onConnect = null;
    this.onDisconnect = null;
    this.onRemoteEntityUpdate = null;
    this.onMessage = null;

    console.log('[NetworkManager] Inicializado');
  }

  /**
   * Conectar ao servidor
   */
  connect() {
    return new Promise((resolve, reject) => {
      try {
        this.socket = new WebSocket(this.config.serverUrl);

        this.socket.onopen = () => {
          this.connected = true;
          console.log('[NetworkManager] Conectado ao servidor');
          if (this.onConnect) this.onConnect();
          resolve();
        };

        this.socket.onclose = () => {
          this.connected = false;
          console.log('[NetworkManager] Desconectado');
          if (this.onDisconnect) this.onDisconnect();
        };

        this.socket.onerror = (error) => {
          console.error('[NetworkManager] Erro:', error);
          reject(error);
        };

        this.socket.onmessage = (event) => {
          this.handleMessage(event.data);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Processar mensagem recebida do servidor
   */
  handleMessage(rawData) {
    let data;
    try {
      data = JSON.parse(rawData);
    } catch (e) {
      console.error('[NetworkManager] Mensagem inválida:', rawData);
      return;
    }

    switch (data.type) {
      case 'welcome':
        this.localPlayerId = data.playerId;
        console.log(`[NetworkManager] ID do jogador local: ${this.localPlayerId}`);
        break;

      case 'snapshot':
        this.addSnapshot(data);
        break;

      case 'entityCreate':
        this.createRemoteEntity(data.entity);
        break;

      case 'entityDestroy':
        this.destroyRemoteEntity(data.entityId);
        break;

      default:
        if (this.onMessage) this.onMessage(data);
        break;
    }
  }

  /**
   * Adicionar snapshot ao buffer para interpolação
   */
  addSnapshot(snapshot) {
    snapshot.receiveTime = performance.now();
    this.snapshotBuffer.push(snapshot);

    // Manter apenas os últimos N snapshots
    while (this.snapshotBuffer.length > this.config.maxSnapshots) {
      this.snapshotBuffer.shift();
    }
  }

  /**
   * Criar entidade remota
   */
  createRemoteEntity(entityData) {
    this.remoteEntities.set(entityData.id, {
      id: entityData.id,
      x: entityData.x,
      y: entityData.y,
      z: entityData.z || 0,
      state: entityData.state || 'idle',
      facing: entityData.facing || 1,
      prevX: entityData.x,
      prevY: entityData.y,
      lastUpdate: performance.now()
    });

    if (this.onRemoteEntityUpdate) {
      this.onRemoteEntityUpdate('create', entityData.id, entityData);
    }
  }

  /**
   * Destruir entidade remota
   */
  destroyRemoteEntity(entityId) {
    this.remoteEntities.delete(entityId);
    if (this.onRemoteEntityUpdate) {
      this.onRemoteEntityUpdate('destroy', entityId, null);
    }
  }

  /**
   * Atualizar entidades remotas com interpolação
   * Chamada a cada frame pelo Engine
   */
  update(deltaTime) {
    if (!this.connected || this.snapshotBuffer.length < 2) return;

    // Tempo alvo para renderização (com delay de interpolação)
    const renderTime = performance.now() - this.config.interpolationDelay;

    // Encontrar os dois snapshots que cercam o renderTime
    let olderSnapshot = null;
    let newerSnapshot = null;

    for (let i = 0; i < this.snapshotBuffer.length - 1; i++) {
      if (this.snapshotBuffer[i].receiveTime <= renderTime &&
          this.snapshotBuffer[i + 1].receiveTime >= renderTime) {
        olderSnapshot = this.snapshotBuffer[i];
        newerSnapshot = this.snapshotBuffer[i + 1];
        break;
      }
    }

    // Se não encontrou par, usar o mais recente disponível
    if (!olderSnapshot || !newerSnapshot) {
      if (this.snapshotBuffer.length >= 1) {
        newerSnapshot = this.snapshotBuffer[this.snapshotBuffer.length - 1];
        olderSnapshot = newerSnapshot;
      } else {
        return;
      }
    }

    // Calcular fator de interpolação (0 a 1)
    const timeDiff = newerSnapshot.receiveTime - olderSnapshot.receiveTime;
    const t = timeDiff > 0 ? (renderTime - olderSnapshot.receiveTime) / timeDiff : 1;
    const clampedT = Math.max(0, Math.min(1, t));

    // Interpolar posição de cada entidade remota
    if (newerSnapshot.entities) {
      for (const entityState of newerSnapshot.entities) {
        // Pular o jogador local (ele usa previsão local)
        if (entityState.id === this.localPlayerId) continue;

        const remote = this.remoteEntities.get(entityState.id);
        if (!remote) {
          this.createRemoteEntity(entityState);
          continue;
        }

        // Encontrar estado anterior da mesma entidade
        const olderState = olderSnapshot.entities?.find(e => e.id === entityState.id);

        if (olderState) {
          // Interpolação linear entre os dois estados
          remote.prevX = remote.x;
          remote.prevY = remote.y;
          remote.x = olderState.x + (entityState.x - olderState.x) * clampedT;
          remote.y = olderState.y + (entityState.y - olderState.y) * clampedT;
          remote.z = (olderState.z || 0) + ((entityState.z || 0) - (olderState.z || 0)) * clampedT;
          remote.state = entityState.state;
          remote.facing = entityState.facing;
        } else {
          // Entidade nova no snapshot mais recente, sem estado anterior
          remote.x = entityState.x;
          remote.y = entityState.y;
          remote.z = entityState.z || 0;
          remote.state = entityState.state;
          remote.facing = entityState.facing;
        }

        remote.lastUpdate = performance.now();

        if (this.onRemoteEntityUpdate) {
          this.onRemoteEntityUpdate('update', entityState.id, remote);
        }
      }
    }
  }

  /**
   * Enviar estado local para o servidor
   * Chamada pelo Engine a cada tick de rede
   */
  sendState(entities) {
    if (!this.connected) return;

    this.sendTimer += 1 / 60; // aproximado
    if (this.sendTimer < this.sendInterval) return;
    this.sendTimer = 0;

    // Coletar estado das entidades locais relevantes
    const localStates = [];
    for (const [id, entity] of entities) {
      if (entity.isLocal !== false) {
        localStates.push({
          id: id,
          x: entity.x || 0,
          y: entity.y || 0,
          z: entity.z || 0,
          state: entity.currentState || 'idle',
          facing: entity.facing || 1
        });
      }
    }

    this.send({
      type: 'state',
      timestamp: performance.now(),
      entities: localStates
    });
  }

  /**
   * Enviar dados brutos via WebSocket
   */
  send(data) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(data));
    }
  }

  /**
   * Obter entidade remota interpolada
   */
  getRemoteEntity(id) {
    return this.remoteEntities.get(id);
  }

  /**
   * Obter todas as entidades remotas
   */
  getAllRemoteEntities() {
    return Array.from(this.remoteEntities.values());
  }

  /**
   * Desconectar do servidor
   */
  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.connected = false;
    this.snapshotBuffer = [];
    this.remoteEntities.clear();
    console.log('[NetworkManager] Desconectado');
  }
}