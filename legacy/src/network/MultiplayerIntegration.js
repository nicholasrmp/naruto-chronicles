/**
 * MultiplayerIntegration.js - Integração do multiplayer com o game.js (Phaser 3)
 *
 * Conecta o MultiplayerClient à BattleScene existente, gerenciando:
 * - Sprites de jogadores remotos na cena Phaser
 * - Sincronização de estado local → servidor
 * - Interpolação visual de jogadores remotos
 * - Ações remotas (ataque, jutsu, dano)
 *
 * Uso na BattleScene.create():
 *   this.mpIntegration = new MultiplayerIntegration(this);
 *   await this.mpIntegration.init('minha-sala');
 *
 * Uso na BattleScene.update(time, delta):
 *   this.mpIntegration.update(delta);
 */

import { MultiplayerClient } from './MultiplayerClient.js';

export class MultiplayerIntegration {
  /**
   * @param {Phaser.Scene} scene - Referência à BattleScene do Phaser
   * @param {object} config - Configurações opcionais
   */
  constructor(scene, config = {}) {
    this.scene = scene;
    this.config = {
      serverUrl: config.serverUrl || 'ws://localhost:8080',
      roomId: config.roomId || 'default',
      characterSpritePrefix: config.characterSpritePrefix || 'char_',
      ...config
    };

    this.client = new MultiplayerClient({
      serverUrl: this.config.serverUrl,
      sendRate: 20
    });

    // Mapa de sprites Phaser para jogadores remotos
    this.remoteSprites = new Map(); // playerId -> Phaser.GameObjects.Container

    // Referência ao jogador local (definida via setLocalPlayer)
    this.localPlayer = null;
    this.localPlayerIndex = 0;

    // Estado de conexão
    this.initialized = false;

    // Configurar callbacks do cliente
    this._setupCallbacks();
  }

  /**
   * Inicializar conexão e entrar na sala
   */
  async init(roomId) {
    if (this.initialized) return;

    const roomIdToUse = roomId || this.config.roomId;

    try {
      const welcomeData = await this.client.connect(roomIdToUse);
      this.initialized = true;
      console.log(`[MPIntegration] Conectado à sala '${roomIdToUse}' como ${welcomeData.playerId}`);

      // Se já temos jogador local definido, começar a enviar estado
      if (this.localPlayer) {
        console.log('[MPIntegration] Jogador local já definido, sincronizando...');
      }

      return welcomeData;
    } catch (err) {
      console.error('[MPIntegration] Falha ao conectar:', err);
      throw err;
    }
  }

  /**
   * Definir qual entidade Phaser é o jogador local
   * Chamar após criar os jogadores na BattleScene.create()
   */
  setLocalPlayer(playerEntity, playerIndex = 0) {
    this.localPlayer = playerEntity;
    this.localPlayerIndex = playerIndex;
    console.log(`[MPIntegration] Jogador local definido: índice ${playerIndex}`);
  }

  /**
   * Configurar callbacks do MultiplayerClient
   */
  _setupCallbacks() {
    this.client.onPlayerJoined = (data) => {
      console.log(`[MPIntegration] Jogador remoto entrou: ${data.playerId}`);
      // O sprite será criado no próximo snapshot
    };

    this.client.onPlayerLeft = (playerId) => {
      console.log(`[MPIntegration] Jogador remoto saiu: ${playerId}`);
      this._removeRemoteSprite(playerId);
    };

    this.client.onRemoteAction = (playerId, action) => {
      this._handleRemoteAction(playerId, action);
    };

    this.client.onHostMigrated = (newHostId) => {
      console.log(`[MPIntegration] Host migrado para: ${newHostId}`);
      // Exibir notificação na tela
      if (this.scene && this.scene.add) {
        const notice = this.scene.add.text(640, 100, 'HOST MIGRADO', {
          fontSize: '20px',
          fontFamily: 'Courier New',
          color: '#ffeb3b',
          stroke: '#000000',
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(200);

        this.scene.tweens.add({
          targets: notice,
          alpha: 0,
          duration: 2000,
          onComplete: () => notice.destroy()
        });
      }
    };

    this.client.onDisconnect = () => {
      console.log('[MPIntegration] Desconectado do servidor');
      // Limpar todos os sprites remotos
      for (const [id] of this.remoteSprites) {
        this._removeRemoteSprite(id);
      }
      this.initialized = false;

      // Notificar na cena
      if (this.scene && this.scene.add) {
        const notice = this.scene.add.text(640, 360, 'DESCONECTADO DO SERVIDOR', {
          fontSize: '24px',
          fontFamily: 'Courier New',
          color: '#ff4444',
          stroke: '#000000',
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(300);

        this.scene.time.delayedCall(3000, () => {
          if (notice && notice.destroy) notice.destroy();
        });
      }
    };
  }

  /**
   * Atualização a cada frame - chamar em BattleScene.update()
   * @param {number} delta - Delta time em ms
   */
  update(delta) {
    if (!this.initialized || !this.client.connected) return;

    // 1. Atualizar interpolação dos jogadores remotos
    this.client.update(delta);

    // 2. Enviar estado do jogador local
    if (this.localPlayer) {
      this.client.sendLocalState({
        x: this.localPlayer.x,
        y: this.localPlayer.y,
        z: this.localPlayer.z || 0,
        currentState: this.localPlayer.estado || this.localPlayer.currentState || 'idle',
        facingRight: this.localPlayer.facingRight !== undefined ? this.localPlayer.facingRight : true,
        hp: this.localPlayer.hp,
        chakra: this.localPlayer.chakra
      });
    }

    // 3. Atualizar sprites remotos na cena Phaser
    this._updateRemoteSprites();

    // 4. Ping periódico (a cada 2 segundos)
    if (!this._lastPingTime || performance.now() - this._lastPingTime > 2000) {
      this.client.ping();
      this._lastPingTime = performance.now();
    }
  }

  /**
   * Criar/atualizar sprites Phaser para jogadores remotos
   */
  _updateRemoteSprites() {
    const remotePlayers = this.client.getAllRemotePlayers();

    for (const remote of remotePlayers) {
      let spriteContainer = this.remoteSprites.get(remote.id);

      if (!spriteContainer) {
        // Criar novo sprite para jogador remoto
        spriteContainer = this._createRemoteSprite(remote);
        if (spriteContainer) {
          this.remoteSprites.set(remote.id, spriteContainer);
        }
      } else {
        // Atualizar posição interpolada
        spriteContainer.x = remote.x;
        spriteContainer.y = remote.y - (remote.z || 0);

        // Espelhar baseado na direção
        const scaleX = remote.facing >= 0 ? 1 : -1;
        if (spriteContainer.sprite) {
          spriteContainer.sprite.scaleX = scaleX;
        }

        // Atualizar animação baseada no estado
        this._updateRemoteAnimation(spriteContainer, remote.state);

        // Atualizar barra de vida/chakra se existir
        this._updateRemoteHUD(spriteContainer, remote);

        // Ordenação por Y (profundidade 2.5D)
        spriteContainer.depth = Math.floor(remote.y);
      }
    }

    // Remover sprites de jogadores que saíram
    for (const [id, container] of this.remoteSprites) {
      if (!this.client.getRemotePlayer(id)) {
        this._removeRemoteSprite(id);
      }
    }
  }

  /**
   * Criar sprite Phaser para um jogador remoto
   */
  _createRemoteSprite(remoteData) {
    if (!this.scene || !this.scene.add) return null;

    const container = this.scene.add.container(remoteData.x, remoteData.y);
    container.depth = Math.floor(remoteData.y);

    // Tentar usar sprite do personagem, senão usar retângulo colorido
    const charId = remoteData.characterId;
    let sprite = null;

    // Verificar se existe texture para o personagem
    const textureKey = charId ? `${this.config.characterSpritePrefix}${charId}` : null;
    if (textureKey && this.scene.textures.exists(textureKey)) {
      sprite = this.scene.add.sprite(0, 0, textureKey);
      sprite.anchor?.set(0.5, 1.0);
    } else {
      // Fallback: retângulo colorido representando o jogador
      const color = this._getPlayerColor(remoteData.id);
      sprite = this.scene.add.rectangle(0, -40, 40, 80, color);
      sprite.setStrokeStyle(2, 0xffffff);
    }

    container.add(sprite);
    container.sprite = sprite;

    // Nome do jogador
    const nameLabel = this.scene.add.text(0, -95, `P-${remoteData.id.slice(0, 4)}`, {
      fontSize: '12px',
      fontFamily: 'Courier New',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);
    container.add(nameLabel);

    // Barra de vida simples
    const hpBg = this.scene.add.rectangle(0, -85, 40, 4, 0x333333).setOrigin(0.5);
    const hpBar = this.scene.add.rectangle(0, -85, 40, 4, 0x00ff00).setOrigin(0.5);
    container.add(hpBg);
    container.add(hpBar);
    container.hpBar = hpBar;

    // Barra de chakra
    const ckBg = this.scene.add.rectangle(0, -79, 40, 3, 0x333333).setOrigin(0.5);
    const ckBar = this.scene.add.rectangle(0, -79, 40, 3, 0x0088ff).setOrigin(0.5);
    container.add(ckBg);
    container.add(ckBar);
    container.ckBar = ckBar;

    // Estado atual da animação
    container.currentAnimState = 'idle';

    return container;
  }

  /**
   * Atualizar animação do sprite remoto baseado no estado
   */
  _updateRemoteAnimation(container, newState) {
    if (!container || !container.sprite || !container.sprite.anims) return;
    if (container.currentAnimState === newState) return;

    container.currentAnimState = newState;

    // Mapear estados para animações Phaser
    const animMap = {
      'idle': 'idle',
      'walk': 'walk',
      'run': 'run',
      'jump': 'jump',
      'attack': 'attack',
      'special': 'special',
      'hit': 'hit',
      'knockdown': 'knockdown',
      'DEAD': 'ko'
    };

    const animKey = animMap[newState] || 'idle';

    if (container.sprite.anims.exists(animKey)) {
      container.sprite.play(animKey, true);
    }
  }

  /**
   * Atualizar HUD (barras de vida/chakra) do jogador remoto
   */
  _updateRemoteHUD(container, remoteData) {
    if (!container) return;

    // Barra de vida
    if (container.hpBar) {
      const hpPct = Math.max(0, Math.min(1, (remoteData.hp || 0) / (remoteData.maxHp || 1000)));
      container.hpBar.width = 40 * hpPct;

      // Cor muda quando HP baixo
      if (hpPct < 0.3) {
        container.hpBar.fillColor = 0xff0000;
      } else {
        container.hpBar.fillColor = 0x00ff00;
      }
    }

    // Barra de chakra
    if (container.ckBar) {
      const ckPct = Math.max(0, Math.min(1, (remoteData.chakra || 0) / (remoteData.maxChakra || 100)));
      container.ckBar.width = 40 * ckPct;
    }
  }

  /**
   * Remover sprite de jogador remoto
   */
  _removeRemoteSprite(playerId) {
    const container = this.remoteSprites.get(playerId);
    if (container) {
      container.destroy();
      this.remoteSprites.delete(playerId);
    }
  }

  /**
   * Gerar cor única para jogador baseado no ID
   */
  _getPlayerColor(playerId) {
    const colors = [0xff9800, 0x3f51b5, 0xe91e63, 0x00aa00, 0x9c27b0, 0xff5722];
    let hash = 0;
    for (let i = 0; i < playerId.length; i++) {
      hash = ((hash << 5) - hash + playerId.charCodeAt(i)) | 0;
    }
    return colors[Math.abs(hash) % colors.length];
  }

  /**
   * Processar ação recebida de jogador remoto
   */
  _handleRemoteAction(playerId, action) {
    const container = this.remoteSprites.get(playerId);
    if (!container) return;

    switch (action.type) {
      case 'attack':
        // Efeito visual de ataque remoto
        this._showRemoteAttackEffect(container, action);
        break;

      case 'jutsu':
        // Efeito visual de jutsu remoto
        this._showRemoteJutsuEffect(container, action);
        break;

      case 'damage':
        // Flash branco no sprite remoto ao receber dano
        if (container.sprite && container.sprite.setTint) {
          container.sprite.setTint(0xffffff);
          this.scene.time.delayedCall(100, () => {
            if (container.sprite && container.sprite.clearTint) {
              container.sprite.clearTint();
            }
          });
        }
        break;

      case 'input':
        // Lag compensation: input recebido para previsão
        // Pode ser usado para prever movimento antes do snapshot
        break;

      default:
        break;
    }
  }

  /**
   * Mostrar efeito visual de ataque remoto
   */
  _showRemoteAttackEffect(container, action) {
    if (!this.scene || !container) return;

    const facing = container.sprite?.scaleX >= 0 ? 1 : -1;
    const effectX = container.x + facing * 40;
    const effectY = container.y - 40;

    // Flash de ataque simples
    const flash = this.scene.add.circle(effectX, effectY, 20, 0xffff00, 0.7);
    flash.setDepth(container.depth + 1);

    this.scene.tweens.add({
      targets: flash,
      scale: 2,
      alpha: 0,
      duration: 200,
      onComplete: () => flash.destroy()
    });
  }

  /**
   * Mostrar efeito visual de jutsu remoto
   */
  _showRemoteJutsuEffect(container, action) {
    if (!this.scene || !container) return;

    const effectY = container.y - 50;

    // Círculo de chakra expanding
    const circle = this.scene.add.circle(container.x, effectY, 10, 0x0088ff, 0.8);
    circle.setDepth(container.depth + 1);

    this.scene.tweens.add({
      targets: circle,
      radius: 60,
      alpha: 0,
      duration: 400,
      ease: 'Power2',
      onComplete: () => circle.destroy()
    });

    // Texto do nome do jutsu (se disponível)
    if (action.jutsuName) {
      const label = this.scene.add.text(container.x, effectY - 30, action.jutsuName, {
        fontSize: '14px',
        fontFamily: 'Courier New',
        color: '#00ccff',
        stroke: '#000000',
        strokeThickness: 2
      }).setOrigin(0.5).setDepth(container.depth + 2);

      this.scene.tweens.add({
        targets: label,
        y: effectY - 60,
        alpha: 0,
        duration: 800,
        onComplete: () => label.destroy()
      });
    }
  }

  /**
   * Enviar ação local (ataque/jutsu) para outros jogadores
   */
  sendAttack(attackType) {
    this.client.sendAction('attack', { attackType });
  }

  sendJutsu(jutsuName, jutsuData = {}) {
    this.client.sendAction('jutsu', { jutsuName, ...jutsuData });
  }

  sendDamage(damageAmount) {
    this.client.sendAction('damage', { amount: damageAmount });
  }

  /**
   * Obter estatísticas da conexão
   */
  getStats() {
    return this.client.getStats();
  }

  /**
   * Verificar se está conectado
   */
  isConnected() {
    return this.initialized && this.client.connected;
  }

  /**
   * Verificar se é o host
   */
  isHost() {
    return this.client.isHost;
  }

  /**
   * Desconectar e limpar recursos
   */
  destroy() {
    // Remover todos os sprites remotos
    for (const [id] of this.remoteSprites) {
      this._removeRemoteSprite(id);
    }
    this.remoteSprites.clear();

    // Desconectar cliente
    this.client.disconnect();

    this.initialized = false;
    this.localPlayer = null;
    console.log('[MPIntegration] Destruído');
  }
}

/**
 * EXEMPLO DE INTEGRAÇÃO NA BattleScene:
 *
 * ```javascript
 * // No topo do game.js, adicionar import:
 * // import { MultiplayerIntegration } from './src/network/MultiplayerIntegration.js';
 *
 * // Em BattleScene.create(), após criar os jogadores:
 * class BattleScene extends Phaser.Scene {
 *   async create() {
 *     // ... código existente de criação de jogadores ...
 *
 *     // Inicializar multiplayer (opcional - só se quiser jogar online)
 *     if (window.MULTIPLAYER_ENABLED) {
 *       this.mpIntegration = new MultiplayerIntegration(this);
 *       try {
 *         await this.mpIntegration.init('sala-1');
 *         // Definir o primeiro jogador como local
 *         if (this.players.length > 0) {
 *           this.mpIntegration.setLocalPlayer(this.players[0], 0);
 *         }
 *       } catch (err) {
 *         console.warn('Multiplayer não disponível, jogando offline');
 *       }
 *     }
 *   }
 *
 *   update(time, delta) {
 *     // ... código existente de update ...
 *
 *     // Atualizar multiplayer
 *     if (this.mpIntegration && this.mpIntegration.isConnected()) {
 *       this.mpIntegration.update(delta);
 *     }
 *   }
 *
 *   // Ao atacar, notificar outros jogadores:
 *   onPlayerAttack(player, attackType) {
 *     // ... lógica de ataque existente ...
 *     if (this.mpIntegration) {
 *       this.mpIntegration.sendAttack(attackType);
 *     }
 *   }
 *
 *   // Ao usar jutsu:
 *   onPlayerJutsu(player, jutsuName) {
 *     // ... lógica de jutsu existente ...
 *     if (this.mpIntegration) {
 *       this.mpIntegration.sendJutsu(jutsuName);
 *     }
 *   }
 * }
 * ```
 */