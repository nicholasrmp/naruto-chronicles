// ============================================================================
// NARUTO CLÁSSICO CHRONICLES — FASE 6: Esmagamento de Konoha
// Phaser 3 Scene — Invasão, Telhados, Orochimaru e Edo Tensei
// ============================================================================

class Fase6 extends Phaser.Scene {

    constructor() {
        super({ key: 'Fase6' });
    }

    // -----------------------------------------------------------------------
    // STATE
    // -----------------------------------------------------------------------
    init(data) {
        this.wave = 0; // 0=abertura, 1=ninjasAreiaSom, 2=cobras, 3=orochimaru
        this.waveActive = false;
        this.waveCleared = false;
        this.storyComplete = false;

        this.party = (data && data.party) || [
            { name: 'Kakashi',   hp: 1400, atk: 130, def: 55, spd: 82, x: 200, y: 360 },
            { name: 'Might Guy', hp: 1500, atk: 145, def: 50, spd: 90, x: 200, y: 400 },
            { name: 'Shikamaru', hp: 900,  atk: 75,  def: 48, spd: 58, x: 200, y: 440 },
            { name: 'Hiruzen',   hp: 1800, atk: 120, def: 65, spd: 60, x: 200, y: 480, mode: 'hokage' }
        ];

        this.cameraLockX = 0;
        this.rooftopLevel = 0; // 0=ground, 1=rooftop
        this.barrierAlpha = 0;
    }

    // -----------------------------------------------------------------------
    // PRELOAD
    // -----------------------------------------------------------------------
    preload() {
        if (!this.textures.exists('bg_konoha_muralha')) {
            this.createPlaceholderTexture('bg_konoha_muralha', 2560, 720, 0x5c4033);
        }
        if (!this.textures.exists('bg_telhados')) {
            this.createPlaceholderTexture('bg_telhados', 2560, 720, 0x8b0000);
        }
        if (!this.textures.exists('bg_barreira')) {
            this.createPlaceholderTexture('bg_barreira', 2560, 720, 0x4b0082);
        }

        const chars = ['kakashi', 'might_guy', 'shikamaru', 'hiruzen_hokage',
                        'ninja_areia', 'ninja_som', 'cobra_gigante',
                        'orochimaru', 'hashirama_edo', 'tobirama_edo',
                        'barra_hp', 'barra_hp_bg', 'dialogo_bg',
                        'sombra', 'kunai', 'barreira_roxa'];
        for (const c of chars) {
            if (!this.textures.exists(c)) {
                const cor = this.getCorPersonagem(c);
                this.createPlaceholderTexture(c, 64, 96, cor);
            }
        }
    }

    getCorPersonagem(nome) {
        const cores = {
            kakashi: 0x2f4f4f, might_guy: 0x006400, shikamaru: 0x1a1a2e,
            hiruzen_hokage: 0x8b0000, ninja_areia: 0xdeb887, ninja_som: 0x556b2f,
            cobra_gigante: 0x2e8b57, orochimaru: 0xf5f5dc, hashirama_edo: 0x4a4a4a,
            tobirama_edo: 0x4682b4, barra_hp: 0x22cc22, barra_hp_bg: 0x333333,
            dialogo_bg: 0x1a1a2e, sombra: 0x000000, kunai: 0x888888,
            barreira_roxa: 0x9400d3
        };
        return cores[nome] || 0xffffff;
    }

    createPlaceholderTexture(key, w, h, color) {
        const g = this.add.graphics();
        g.fillStyle(color, 1);
        g.fillRoundedRect(0, 0, w, h, 4);
        g.generateTexture(key, w, h);
        g.destroy();
    }

    // -----------------------------------------------------------------------
    // CREATE
    // -----------------------------------------------------------------------
    create() {
        this.worldWidth = 2560;
        this.worldHeight = 720;
        this.groundY = 520;
        this.groundTop = 380;
        this.rooftopY = 280;

        this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setSize(1280, 720);

        // Backgrounds com parallax
        this.bgMuralha = this.add.tileSprite(0, 0, 1280, 720, 'bg_konoha_muralha')
            .setOrigin(0, 0).setScrollFactor(0).setDepth(-10);
        this.bgTelhados = this.add.image(this.worldWidth * 0.5, 360, 'bg_telhados')
            .setDepth(-9).setAlpha(0);
        this.bgBarreira = this.add.rectangle(640, 360, 1280, 720, 0x4b0082, 0)
            .setDepth(-8);

        // Grupos
        this.allies = this.physics.group();
        this.enemyGroup = this.physics.group();
        this.projectiles = this.physics.group();

        // Criar personagens
        this.partySprites = [];
        this.party.forEach((p) => {
            let texKey = p.name.toLowerCase().replace(/[^a-z]/g, '_');
            if (p.mode === 'hokage') texKey = 'hiruzen_hokage';
            const sprite = this.createCharacter(p, true, texKey);
            this.partySprites.push(sprite);
            this.allies.add(sprite);
        });

        // Câmera
        this.cameras.main.startFollow(this.partySprites[0], true, 0.08, 0.08);

        // Input
        this.keys = this.input.keyboard.addKeys({
            up: 'W', down: 'S', left: 'A', right: 'D',
            attack: 'J', jutsu: 'K', defend: 'L', confirm: 'SPACE'
        });

        // HUD
        this.createHUD();

        // Diálogo
        this.dialogueActive = false;
        this.dialogueQueue = [];
        this.dialogueIndex = 0;

        // Iniciar
        this.time.delayedCall(500, () => this.startAbertura());
    }

    // -----------------------------------------------------------------------
    // PERSONAGEM FACTORY
    // -----------------------------------------------------------------------
    createCharacter(data, isAlly, textureKey) {
        const key = textureKey || data.name.toLowerCase().replace(/[^a-z]/g, '_');
        const sprite = this.physics.add.sprite(data.x, data.y, key);
        sprite.setCollideWorldBounds(true);
        sprite.setDepth(100);
        sprite.setScale(1.2);

        sprite.charData = {
            name: data.name,
            hp: data.hp, maxHp: data.hp,
            atk: data.atk || 50, def: data.def || 20, spd: data.spd || 40,
            isAlly: isAlly,
            attackCooldown: 0, stunTimer: 0, dead: false,
            mode: data.mode || null
        };

        sprite.hpBarBg = this.add.rectangle(data.x, data.y - 60, 50, 6, 0x333333)
            .setDepth(200).setOrigin(0.5);
        sprite.hpBar = this.add.rectangle(data.x - 25, data.y - 60, 50, 6, isAlly ? 0x22cc22 : 0xcc2222)
            .setDepth(201).setOrigin(0, 0.5);
        sprite.nameLabel = this.add.text(data.x, data.y - 72, data.name, {
            fontSize: '11px', fontFamily: 'monospace', color: isAlly ? '#ffffff' : '#ff8888',
            stroke: '#000000', strokeThickness: 2
        }).setDepth(202).setOrigin(0.5);

        return sprite;
    }

    // -----------------------------------------------------------------------
    // HUD
    // -----------------------------------------------------------------------
    createHUD() {
        this.hudContainer = this.add.container(0, 0).setScrollFactor(0).setDepth(1000);

        this.hudParty = [];
        this.party.forEach((p, i) => {
            const y = 20 + i * 50;
            const bg = this.add.rectangle(16, y, 220, 42, 0x1a1a2e, 0.85)
                .setOrigin(0, 0).setStrokeStyle(1, 0xff8c00);
            const nome = this.add.text(26, y + 4, p.name + (p.mode ? ` (${p.mode})` : ''), {
                fontSize: '13px', fontFamily: 'monospace', color: '#ffcc00', fontStyle: 'bold italic'
            });
            const hpTexto = this.add.text(26, y + 22, '', {
                fontSize: '11px', fontFamily: 'monospace', color: '#ffffff'
            });
            const barraFundo = this.add.rectangle(130, y + 28, 100, 8, 0x333333).setOrigin(0, 0.5);
            const barraHp = this.add.rectangle(130, y + 28, 100, 8, 0x22cc22).setOrigin(0, 0.5);

            this.hudContainer.add([bg, nome, hpTexto, barraFundo, barraHp]);
            this.hudParty.push({ hpTexto, barraHp, maxHp: p.hp });
        });

        this.waveText = this.add.text(1260, 20, '', {
            fontSize: '16px', fontFamily: 'monospace', color: '#ff8c00',
            fontStyle: 'bold', stroke: '#000000', strokeThickness: 3
        }).setOrigin(1, 0).setDepth(1001);
        this.hudContainer.add(this.waveText);

        // Caixa de diálogo
        this.dialogueBox = this.add.container(0, 0).setScrollFactor(0).setDepth(1100).setVisible(false);
        const dFundo = this.add.rectangle(640, 650, 1100, 120, 0x0a0a1e, 0.92)
            .setStrokeStyle(2, 0xff8c00);
        this.dialogueName = this.add.text(60, 600, '', {
            fontSize: '15px', fontFamily: 'monospace', color: '#ffcc00', fontStyle: 'bold'
        });
        this.dialogueText = this.add.text(60, 625, '', {
            fontSize: '14px', fontFamily: 'monospace', color: '#ffffff',
            wordWrap: { width: 1060 }, lineSpacing: 4
        });
        this.dialogueHint = this.add.text(1100, 695, '[ESPAÇO]', {
            fontSize: '11px', fontFamily: 'monospace', color: '#888888'
        }).setOrigin(1, 0);
        this.dialogueBox.add([dFundo, this.dialogueName, this.dialogueText, this.dialogueHint]);
    }

    // -----------------------------------------------------------------------
    // DIÁLOGO
    // -----------------------------------------------------------------------
    showDialogue(lines, callback) {
        this.dialogueQueue = lines;
        this.dialogueIndex = 0;
        this.dialogueCallback = callback || null;
        this.dialogueActive = true;
        this.dialogueBox.setVisible(true);
        this.advanceDialogue();
    }

    advanceDialogue() {
        if (this.dialogueIndex >= this.dialogueQueue.length) {
            this.dialogueActive = false;
            this.dialogueBox.setVisible(false);
            if (this.dialogueCallback) this.dialogueCallback();
            return;
        }
        const line = this.dialogueQueue[this.dialogueIndex];
        this.dialogueName.setText(line.speaker || '');
        this.dialogueText.setText(line.text || '');
    }

    // -----------------------------------------------------------------------
    // ABERTURA
    // -----------------------------------------------------------------------
    startAbertura() {
        this.wave = 0;
        this.waveText.setText('FASE 6: ESMAGAMENTO DE KONOHA');
        this.partySprites.forEach(s => s.body.setVelocity(0));

        this.showDialogue([
            { speaker: 'Hiruzen', text: 'Konoha está sob ataque! A barreira foi erguida pelos inimigos!' },
            { speaker: 'Kakashi', text: 'Ninjas da Areia e do Som infiltraram-se na vila. É uma invasão coordenada.' },
            { speaker: 'Might Guy', text: 'A JUVENTUDE DE KONOHA NÃO SERÁ DERROTADA! VAMOS DEFENDER NOSSO LAR!' },
            { speaker: 'Shikamaru', text: 'Que problemático... mas não temos escolha. Precisamos proteger os civis.' },
            { speaker: 'Hiruzen', text: 'A Vontade do Fogo queima em cada um de nós. Enquanto essa chama existir, Konoha jamais cairá!' },
            { speaker: 'Kakashi', text: 'Sensei, vamos dividir as frentes. Guy e eu cuidamos dos telhados. Shikamaru, coordene a defesa no solo.' }
        ], () => {
            this.wave = 1;
            this.startWave1();
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 1 — Ninjas da Areia e do Som (8 inimigos)
    // -----------------------------------------------------------------------
    startWave1() {
        this.waveActive = true;
        this.waveCleared = false;
        this.waveText.setText('ONDA 1: Ninjas da Areia/Som (0/8)');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 800, 'Power2');

        this.showDialogue([
            { speaker: '???', text: 'DESTRUAM KONOHA! MATEM TODOS OS NINJAS DA FOLHA!' },
            { speaker: 'Kakashi', text: 'Eles estão por toda parte. Vamos eliminar esses invasores!' },
            { speaker: 'Might Guy', text: 'DINÂMICA ENTRY! Preparem-se para sentir o poder da juventude!' }
        ], () => {
            this.wave1Enemies = [];
            // 4 ninjas da areia
            for (let i = 0; i < 4; i++) {
                const e = this.spawnEnemy('ninja_areia', this.cameraLockX + 700 + i * 65, 380 + (i % 2) * 35, {
                    name: 'Ninja da Areia',
                    hp: 500, atk: 60, def: 25, spd: 42,
                    texture: 'ninja_areia'
                });
                this.wave1Enemies.push(e);
            }
            // 4 ninjas do som
            for (let i = 0; i < 4; i++) {
                const e = this.spawnEnemy('ninja_som', this.cameraLockX + 900 + i * 65, 400 + (i % 2) * 35, {
                    name: 'Ninja do Som',
                    hp: 480, atk: 58, def: 22, spd: 45,
                    texture: 'ninja_som'
                });
                this.wave1Enemies.push(e);
            }
            this.wave1Total = 8;
            this.wave1Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 2 — Cobras Gigantes de Orochimaru
    // -----------------------------------------------------------------------
    startCobras() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 2;
        this.waveText.setText('ONDA 2: Cobras Gigantes (0/3)');

        // Transição para telhados
        this.rooftopLevel = 1;
        this.tweens.add({ targets: this.bgTelhados, alpha: 1, duration: 1500, ease: 'Sine.easeInOut' });
        this.cameras.main.shake(400, 0.015);

        this.showDialogue([
            { speaker: 'Kakashi', text: 'Cobras gigantes! São invocações do Orochimaru!' },
            { speaker: 'Might Guy', text: 'Essas cobras são enormes! Mas tamanho não é documento!' },
            { speaker: 'Hiruzen', text: 'Orochimaru... ele realmente voltou. Seus métodos são os mesmos de sempre.' },
            { speaker: 'Shikamaru', text: 'Precisamos derrubar essas cobras antes que destruam a vila inteira!' }
        ], () => {
            this.wave2Enemies = [];
            for (let i = 0; i < 3; i++) {
                const e = this.spawnEnemy('cobra_gigante', this.cameraLockX + 750 + i * 120, 350 + i * 30, {
                    name: 'Cobra Gigante',
                    hp: 1800, atk: 95, def: 40, spd: 35,
                    texture: 'cobra_gigante', isSubBoss: true
                });
                e.setScale(1.8);
                this.wave2Enemies.push(e);
            }
            this.wave2Total = 3;
            this.wave2Defeated = 0;

            // AI especial das cobras
            this.time.addEvent({
                delay: 4000, loop: true,
                callback: () => this.cobraUseAbility(),
                callbackScope: this
            });
        });
    }

    cobraUseAbility() {
        if (this.dialogueActive) return;
        this.enemyGroup.getChildren().forEach(enemy => {
            if (!enemy.active || enemy.charData.dead || enemy.texture.key !== 'cobra_gigante') return;
            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 40) {
                // Cuspida de veneno (projéteis)
                this.showDamageText(enemy.x, enemy.y - 80, 'Veneno!', '#2e8b57');
                for (let i = 0; i < 3; i++) {
                    const proj = this.physics.add.sprite(enemy.x, enemy.y, 'kunai');
                    proj.setDepth(150).setTint(0x2e8b57);
                    proj.charData = { damage: 65 };
                    const angle = Phaser.Math.FloatBetween(-0.4, 0.4) + Math.PI;
                    proj.body.setVelocity(Math.cos(angle) * 350, Math.sin(angle) * 350);
                    this.projectiles.add(proj);
                    this.time.delayedCall(2500, () => { if (proj.active) proj.destroy(); });
                }
            } else if (roll <= 70) {
                // Constrição (dano em área)
                this.showDamageText(enemy.x, enemy.y - 80, 'Constrição!', '#006400');
                this.partySprites.forEach(ally => {
                    if (!ally.charData.dead && Phaser.Math.Distance.Between(enemy.x, enemy.y, ally.x, ally.y) < 180) {
                        this.performAttack(enemy, ally, enemy.charData.atk * 0.7);
                        ally.charData.stunTimer = 1.0;
                    }
                });
                this.cameras.main.shake(150, 0.008);
            }
        });
    }

    // -----------------------------------------------------------------------
    // BOSS FINAL — Orochimaru + Edo Tensei
    // -----------------------------------------------------------------------
    startOrochimaru() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 3;
        this.waveText.setText('BOSS: Orochimaru — Sannin Renegado');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1200, 'Power2');
        this.cameras.main.shake(800, 0.025);

        // Barreira roxa
        this.tweens.add({ targets: this.bgBarreira, alpha: 0.4, duration: 2000, ease: 'Sine.easeInOut' });

        this.showDialogue([
            { speaker: 'Orochimaru', text: 'Sensei... quanto tempo. Você envelheceu tanto...' },
            { speaker: 'Hiruzen', text: 'Orochimaru! Por que você faz isso contra sua própria vila?!' },
            { speaker: 'Orochimaru', text: 'Vila? Konoha é apenas um meio para meus objetivos. A imortalidade é o verdadeiro caminho.' },
            { speaker: 'Hiruzen', text: 'Você perdeu o caminho. A verdadeira força vem dos laços, não da eternidade!' },
            { speaker: 'Orochimaru', text: 'Laços são fraquezas. Vou mostrar a você o poder que transcende a morte. Kuchiyose: Edo Tensei!' },
            { speaker: 'Kakashi', text: 'Edo Tensei?! Não pode ser... ele reviveu os Hokages anteriores!' },
            { speaker: 'Might Guy', text: 'O Primeiro e o Segundo Hokage... como lutamos contra lendas?!' },
            { speaker: 'Hiruzen', text: 'Meus predecessores... perdoem-me. Eu falhei em guiar meu aluno. Mas agora corrigirei esse erro!' }
        ], () => {
            // Orochimaru
            this.orochimaru = this.spawnEnemy('orochimaru', this.cameraLockX + 800, 380, {
                name: 'Orochimaru',
                hp: 5000, atk: 150, def: 65, spd: 78,
                texture: 'orochimaru', isBoss: true
            });
            this.orochimaru.setScale(1.6);

            // Hashirama Edo Tensei
            this.hashirama = this.spawnEnemy('hashirama_edo', this.cameraLockX + 650, 420, {
                name: 'Hashirama (Edo)',
                hp: 3500, atk: 130, def: 70, spd: 55,
                texture: 'hashirama_edo', isSubBoss: true
            });
            this.hashirama.setScale(1.5);

            // Tobirama Edo Tensei
            this.tobirama = this.spawnEnemy('tobirama_edo', this.cameraLockX + 950, 420, {
                name: 'Tobirama (Edo)',
                hp: 3200, atk: 125, def: 60, spd: 65,
                texture: 'tobirama_edo', isSubBoss: true
            });
            this.tobirama.setScale(1.5);

            this.bossPhase = 1; // 1=edo tensei ativos, 2=só orochimaru (<40% HP)

            this.time.addEvent({
                delay: 3000, loop: true,
                callback: () => this.orochimaruUseAbility(),
                callbackScope: this
            });
        });
    }

    orochimaruUseAbility() {
        if (!this.orochimaru || this.orochimaru.charData.dead || this.dialogueActive) return;

        const hpPercent = this.orochimaru.charData.hp / this.orochimaru.charData.maxHp;

        // Fase 2: Edo Tensei enfraquecem quando Orochimaru está baixo
        if (hpPercent < 0.4 && this.bossPhase === 1) {
            this.bossPhase = 2;
            this.showDamageText(this.orochimaru.x, this.orochimaru.y - 100, 'EDO TENSEI ENFRAQUECE!', '#9400d3');
            if (this.hashirama && !this.hashirama.charData.dead) {
                this.hashirama.charData.atk = Math.floor(this.hashirama.charData.atk * 0.5);
                this.hashirama.charData.spd = Math.floor(this.hashirama.charData.spd * 0.5);
            }
            if (this.tobirama && !this.tobirama.charData.dead) {
                this.tobirama.charData.atk = Math.floor(this.tobirama.charData.atk * 0.5);
                this.tobirama.charData.spd = Math.floor(this.tobirama.charData.spd * 0.5);
            }
            this.showDialogue([
                { speaker: 'Hiruzen', text: 'O controle dele está enfraquecendo! Agora é a nossa chance!' },
                { speaker: 'Orochimaru', text: 'Impossível... minha técnica... não pode falhar!' }
            ]);
            return;
        }

        const roll = Phaser.Math.Between(1, 100);

        if (roll <= 25) {
            // Kusanagi no Yaiba — espada extensível
            const target = this.getNearestAlly(this.orochimaru);
            if (target) {
                this.showDamageText(this.orochimaru.x, this.orochimaru.y - 80, 'Kusanagi!', '#f5f5dc');
                this.performAttack(this.orochimaru, target, this.orochimaru.charData.atk * 1.2);
                this.cameras.main.shake(100, 0.005);
            }
        } else if (roll <= 45) {
            // Sen'ei Tajashu — serpentes emergem
            this.showDamageText(this.orochimaru.x, this.orochimaru.y - 80, 'Sen\'ei Tajashu!', '#2e8b57');
            this.partySprites.forEach(ally => {
                if (!ally.charData.dead && Phaser.Math.Distance.Between(this.orochimaru.x, this.orochimaru.y, ally.x, ally.y) < 280) {
                    this.performAttack(this.orochimaru, ally, this.orochimaru.charData.atk * 0.5);
                }
            });
            this.cameras.main.shake(200, 0.01);
        } else if (roll <= 60) {
            // Regeneração
            if (hpPercent < 0.7) {
                const heal = Math.floor(this.orochimaru.charData.maxHp * 0.08);
                this.orochimaru.charData.hp = Math.min(this.orochimaru.charData.maxHp, this.orochimaru.charData.hp + heal);
                this.showDamageText(this.orochimaru.x, this.orochimaru.y - 80, `+${heal} HP`, '#22cc22');
            }
        } else {
            const target = this.getNearestAlly(this.orochimaru);
            if (target) this.performAttack(this.orochimaru, target, this.orochimaru.charData.atk);
        }
    }

    // -----------------------------------------------------------------------
    // SPAWN DE INIMIGO
    // -----------------------------------------------------------------------
    spawnEnemy(id, x, y, config) {
        const sprite = this.physics.add.sprite(x, y, config.texture);
        sprite.setCollideWorldBounds(true);
        sprite.setDepth(100);
        sprite.setScale(config.isBoss ? 1.6 : (config.isSubBoss ? 1.4 : 1.1));
        sprite.setFlipX(true);

        sprite.charData = {
            name: config.name, hp: config.hp, maxHp: config.hp,
            atk: config.atk, def: config.def, spd: config.spd,
            isAlly: false, isBoss: config.isBoss || false, isSubBoss: config.isSubBoss || false,
            attackCooldown: 0, stunTimer: 0, dead: false,
            aggroRange: 350, attackRange: 70
        };

        sprite.hpBarBg = this.add.rectangle(x, y - 60, 50, 6, 0x333333).setDepth(200).setOrigin(0.5);
        sprite.hpBar = this.add.rectangle(x - 25, y - 60, 50, 6, 0xcc2222).setDepth(201).setOrigin(0, 0.5);
        sprite.nameLabel = this.add.text(x, y - 72, config.name, {
            fontSize: config.isBoss ? '14px' : '11px', fontFamily: 'monospace',
            color: config.isBoss ? '#ff4444' : '#ff8888',
            fontStyle: config.isBoss ? 'bold' : 'normal',
            stroke: '#000000', strokeThickness: 2
        }).setDepth(202).setOrigin(0.5);

        this.enemyGroup.add(sprite);
        sprite.aiState = 'idle';
        sprite.aiTimer = 0;
        return sprite;
    }

    // -----------------------------------------------------------------------
    // COMBATE
    // -----------------------------------------------------------------------
    performAttack(attacker, target, bonusDmg) {
        if (!attacker || !target || attacker.charData.dead || target.charData.dead) return;

        const baseDmg = attacker.charData.atk - (target.charData.def * 0.4);
        const variance = Phaser.Math.FloatBetween(0.85, 1.15);
        const damage = Math.max(1, Math.floor((baseDmg + (bonusDmg || 0)) * variance));

        target.charData.hp = Math.max(0, target.charData.hp - damage);
        this.showDamageText(target.x, target.y - 80, `-${damage}`, target.charData.isAlly ? '#ff4444' : '#ffcc00');

        if (target.charData.hp <= 0) {
            this.killCharacter(target);
        }
    }

    killCharacter(sprite) {
        if (sprite.charData.dead) return;
        sprite.charData.dead = true;
        sprite.setAlpha(0.3);
        sprite.body.setVelocity(0, 0);

        if (sprite.charData.isAlly) {
            this.showDamageText(sprite.x, sprite.y - 100, 'Nocauteado!', '#ff0000');
            const allDead = this.partySprites.every(s => s.charData.dead);
            if (allDead) this.triggerDefeat();
        } else {
            if (sprite.hpBarBg) sprite.hpBarBg.destroy();
            if (sprite.hpBar) sprite.hpBar.destroy();
            if (sprite.nameLabel) sprite.nameLabel.destroy();
            this.checkWaveProgress(sprite);
        }
    }

    checkWaveProgress(deadEnemy) {
        if (this.wave === 1 && this.wave1Enemies) {
            this.wave1Defeated++;
            this.waveText.setText(`ONDA 1: Ninjas da Areia/Som (${this.wave1Defeated}/${this.wave1Total})`);
            if (this.wave1Defeated >= this.wave1Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startCobras());
            }
        } else if (this.wave === 2 && this.wave2Enemies) {
            this.wave2Defeated++;
            this.waveText.setText(`ONDA 2: Cobras Gigantes (${this.wave2Defeated}/${this.wave2Total})`);
            if (this.wave2Defeated >= this.wave2Total) {
                this.waveActive = false;
                this.time.delayedCall(1500, () => this.startOrochimaru());
            }
        } else if (this.wave === 3) {
            // Verificar se todos os bosses morreram
            const orochiDead = !this.orochimaru || this.orochimaru.charData.dead;
            const hashiDead = !this.hashirama || this.hashirama.charData.dead;
            const tobiDead = !this.tobirama || this.tobirama.charData.dead;
            if (orochiDead && hashiDead && tobiDead) {
                this.waveActive = false;
                this.time.delayedCall(2000, () => this.triggerVictory());
            }
        }
    }

    triggerDefeat() {
        this.waveActive = false;
        this.showDialogue([
            { speaker: 'Sistema', text: 'Konoha caiu nas mãos dos invasores...' },
            { speaker: 'Sistema', text: 'A Vontade do Fogo nunca se apaga. Tente novamente!' }
        ], () => {
            this.scene.restart();
        });
    }

    triggerVictory() {
        this.storyComplete = true;
        this.cameras.main.shake(500, 0.01);

        // Dissipar barreira
        this.tweens.add({ targets: this.bgBarreira, alpha: 0, duration: 2000 });

        this.showDialogue([
            { speaker: 'Orochimaru', text: 'Impossível... sensei... como você ainda tem essa força...' },
            { speaker: 'Hiruzen', text: 'Porque eu protejo aqueles que amo. Essa é a verdadeira força, Orochimaru.' },
            { speaker: 'Orochimaru', text: '...Ainda não acabou. Isso é apenas o começo. Nos veremos novamente, sensei.' },
            { speaker: 'Kakashi', text: 'Ele fugiu... mas a invasão foi contida.' },
            { speaker: 'Might Guy', text: 'KONOHA TRIUNFOU! A JUVENTUDE E A VONTADE DO FOGO PREVAIL!' },
            { speaker: 'Shikamaru', text: 'Finalmente acabou... que dia problemático.' },
            { speaker: 'Hiruzen', text: 'Enquanto houver ninjas que acreditam na Vontade do Fogo, Konoha estará segura.' },
            { speaker: 'Sistema', text: 'FASE 6 CONCLUÍDA! O Esmagamento de Konoha foi repelido!' }
        ], () => {
            this.cameras.main.fadeOut(3000, 0, 0, 0);
            this.time.delayedCall(3200, () => {
                if (this.scene.manager.scenes.find(s => s.scene.key === 'Fase7')) {
                    this.scene.start('Fase7');
                } else {
                    this.scene.start('Titulo');
                }
            });
        });
    }

    // -----------------------------------------------------------------------
    // DAMAGE TEXT
    // -----------------------------------------------------------------------
    showDamageText(x, y, text, color) {
        const txt = this.add.text(x, y, text, {
            fontSize: '18px', fontFamily: 'monospace', color: color || '#ffffff',
            fontStyle: 'bold', stroke: '#000000', strokeThickness: 3
        }).setDepth(500).setOrigin(0.5);

        this.tweens.add({
            targets: txt, y: y - 50, alpha: 0, duration: 900, ease: 'Cubic.easeOut',
            onComplete: () => txt.destroy()
        });
    }

    // -----------------------------------------------------------------------
    // UPDATE
    // -----------------------------------------------------------------------
    update(time, delta) {
        const dt = delta / 1000;

        if (this.dialogueActive) {
            if (Phaser.Input.Keyboard.JustDown(this.keys.confirm)) {
                this.dialogueIndex++;
                this.advanceDialogue();
            }
            return;
        }
        if (this.storyComplete) return;

        // Movimento
        const lider = this.partySprites[0];
        if (lider && !lider.charData.dead) {
            const speed = lider.charData.spd * 4;
            let vx = 0, vy = 0;
            if (this.keys.left.isDown) vx = -speed;
            if (this.keys.right.isDown) vx = speed;
            if (this.keys.up.isDown) vy = -speed * 0.6;
            if (this.keys.down.isDown) vy = speed * 0.6;
            lider.body.setVelocity(vx, vy);

            for (let i = 1; i < this.partySprites.length; i++) {
                const seguidor = this.partySprites[i];
                if (seguidor.charData.dead) continue;
                const target = this.partySprites[i - 1];
                const dist = Phaser.Math.Distance.Between(seguidor.x, seguidor.y, target.x, target.y);
                if (dist > 60) {
                    const angle = Phaser.Math.Angle.Between(seguidor.x, seguidor.y, target.x, target.y);
                    seguidor.body.setVelocity(Math.cos(angle) * speed * 0.9, Math.sin(angle) * speed * 0.9);
                } else {
                    seguidor.body.setVelocity(0, 0);
                }
            }
        }

        // Ataques
        if (Phaser.Input.Keyboard.JustDown(this.keys.attack)) this.playerAttack();
        if (Phaser.Input.Keyboard.JustDown(this.keys.jutsu)) this.playerJutsu();

        // AI inimigos
        this.enemyGroup.getChildren().forEach(enemy => {
            if (!enemy.active || enemy.charData.dead) return;
            this.updateEnemyAI(enemy, dt);
        });

        // Projéteis
        this.projectiles.getChildren().forEach(proj => {
            if (!proj.active) return;
            this.partySprites.forEach(ally => {
                if (ally.charData.dead) return;
                if (Phaser.Math.Distance.Between(proj.x, proj.y, ally.x, ally.y) < 40) {
                    ally.charData.hp = Math.max(0, ally.charData.hp - (proj.charData.damage || 50));
                    this.showDamageText(ally.x, ally.y - 80, `-${proj.charData.damage || 50}`, '#ff4444');
                    if (ally.charData.hp <= 0) this.killCharacter(ally);
                    proj.destroy();
                }
            });
        });

        this.updateHUD();
        this.updateCharVisuals();
    }

    // -----------------------------------------------------------------------
    // PLAYER ACTIONS
    // -----------------------------------------------------------------------
    playerAttack() {
        const atacante = this.getActiveAttacker();
        if (!atacante || atacante.charData.attackCooldown > 0) return;
        atacante.charData.attackCooldown = 0.4;
        this.time.delayedCall(400, () => { atacante.charData.attackCooldown = 0; });

        const alvo = this.getNearestEnemy(atacante);
        if (alvo && Phaser.Math.Distance.Between(atacante.x, atacante.y, alvo.x, alvo.y) < 120) {
            this.performAttack(atacante, alvo, 0);
            this.tweens.add({
                targets: atacante,
                x: atacante.x + (alvo.x > atacante.x ? 20 : -20),
                duration: 80, yoyo: true, ease: 'Sine.easeOut'
            });
        }
    }

    playerJutsu() {
        const atacante = this.getActiveAttacker();
        if (!atacante || atacante.charData.attackCooldown > 0) return;
        atacante.charData.attackCooldown = 1.0;
        this.time.delayedCall(1000, () => { atacante.charData.attackCooldown = 0; });

        this.enemyGroup.getChildren().forEach(enemy => {
            if (!enemy.active || enemy.charData.dead) return;
            if (Phaser.Math.Distance.Between(atacante.x, atacante.y, enemy.x, enemy.y) < 250) {
                this.performAttack(atacante, enemy, atacante.charData.atk * 0.5);
            }
        });

        const circle = this.add.circle(atacante.x, atacante.y, 10, 0xff8c00, 0.6).setDepth(300);
        this.tweens.add({
            targets: circle, radius: 200, alpha: 0, scaleX: 8, scaleY: 8,
            duration: 500, ease: 'Cubic.easeOut', onComplete: () => circle.destroy()
        });
        this.cameras.main.shake(150, 0.005);
    }

    getActiveAttacker() {
        let best = null, bestDist = Infinity;
        this.partySprites.forEach(s => {
            if (s.charData.dead) return;
            const enemy = this.getNearestEnemy(s);
            if (enemy) {
                const dist = Phaser.Math.Distance.Between(s.x, s.y, enemy.x, enemy.y);
                if (dist < bestDist) { bestDist = dist; best = s; }
            }
        });
        return best || this.partySprites.find(s => !s.charData.dead);
    }

    getNearestEnemy(from) {
        let best = null, bestDist = Infinity;
        this.enemyGroup.getChildren().forEach(e => {
            if (!e.active || e.charData.dead) return;
            const dist = Phaser.Math.Distance.Between(from.x, from.y, e.x, e.y);
            if (dist < bestDist) { bestDist = dist; best = e; }
        });
        return best;
    }

    getNearestAlly(from) {
        let best = null, bestDist = Infinity;
        this.partySprites.forEach(a => {
            if (a.charData.dead) return;
            const dist = Phaser.Math.Distance.Between(from.x, from.y, a.x, a.y);
            if (dist < bestDist) { bestDist = dist; best = a; }
        });
        return best;
    }

    // -----------------------------------------------------------------------
    // ENEMY AI
    // -----------------------------------------------------------------------
    updateEnemyAI(enemy, dt) {
        enemy.charData.attackCooldown = Math.max(0, enemy.charData.attackCooldown - dt);
        enemy.charData.stunTimer = Math.max(0, enemy.charData.stunTimer - dt);
        if (enemy.charData.stunTimer > 0) return;

        const target = this.getNearestAlly(enemy);
        if (!target) return;
        const dist = Phaser.Math.Distance.Between(enemy.x, enemy.y, target.x, target.y);

        if (dist > enemy.charData.aggroRange) {
            const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, target.x, target.y);
            enemy.body.setVelocity(Math.cos(angle) * enemy.charData.spd * 2.5, Math.sin(angle) * enemy.charData.spd * 2.5);
        } else if (dist <= enemy.charData.attackRange && enemy.charData.attackCooldown <= 0) {
            this.performAttack(enemy, target, 0);
            enemy.charData.attackCooldown = enemy.charData.isBoss ? 1.5 : 1.2;
            this.tweens.add({
                targets: enemy, x: enemy.x + (target.x > enemy.x ? 15 : -15),
                duration: 80, yoyo: true, ease: 'Sine.easeOut'
            });
        } else {
            const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, target.x, target.y);
            enemy.body.setVelocity(Math.cos(angle) * enemy.charData.spd * 2, Math.sin(angle) * enemy.charData.spd * 2);
        }
    }

    // -----------------------------------------------------------------------
    // HUD UPDATE
    // -----------------------------------------------------------------------
    updateHUD() {
        this.partySprites.forEach((sprite, i) => {
            if (!this.hudParty[i]) return;
            const data = sprite.charData;
            const pct = Math.max(0, data.hp / data.maxHp);
            this.hudParty[i].hpTexto.setText(`HP: ${Math.max(0, data.hp)} / ${data.maxHp}`);
            this.hudParty[i].barraHp.width = 100 * pct;
            this.hudParty[i].barraHp.fillColor = pct > 0.3 ? 0x22cc22 : 0xcc2222;
        });
    }

    updateCharVisuals() {
        const allSprites = [...this.partySprites];
        this.enemyGroup.getChildren().forEach(e => { if (e.active) allSprites.push(e); });
        allSprites.forEach(sprite => {
            if (!sprite || !sprite.active) return;
            if (sprite.hpBarBg) sprite.hpBarBg.setPosition(sprite.x, sprite.y - 60);
            if (sprite.hpBar) {
                const pct = Math.max(0, sprite.charData.hp / sprite.charData.maxHp);
                sprite.hpBar.setPosition(sprite.x - 25, sprite.y - 60);
                sprite.hpBar.width = 50 * pct;
            }
            if (sprite.nameLabel) sprite.nameLabel.setPosition(sprite.x, sprite.y - 72);
        });
    }
}