// ============================================================================
// NARUTO CLÁSSICO CHRONICLES — FASE 7: Perseguição e Despertar Shukaku
// Phaser 3 Scene — Galhos Gigantes, Gamabunta, Gaara Shukaku Completo
// ============================================================================

class Fase7 extends Phaser.Scene {

    constructor() {
        super({ key: 'Fase7' });
    }

    // -----------------------------------------------------------------------
    // STATE
    // -----------------------------------------------------------------------
    init(data) {
        this.wave = 0; // 0=abertura, 1=marionetes, 2=clonesAreia, 3=kankuroTemari, 4=gaaraShukaku
        this.waveActive = false;
        this.waveCleared = false;
        this.storyComplete = false;

        this.party = (data && data.party) || [
            { name: 'Naruto',   hp: 1300, atk: 110, def: 45, spd: 70, x: 200, y: 300, mode: 'gamabunta' },
            { name: 'Sasuke',   hp: 1100, atk: 125, def: 40, spd: 82, x: 200, y: 340 },
            { name: 'Sakura',   hp: 900,  atk: 80,  def: 35, spd: 55, x: 200, y: 380 },
            { name: 'Shino',    hp: 950,  atk: 85,  def: 50, spd: 50, x: 200, y: 420 }
        ];

        this.cameraLockX = 0;
        this.gamabuntaSummoned = false;
        this.branchLevel = 0;
    }

    // -----------------------------------------------------------------------
    // PRELOAD
    // -----------------------------------------------------------------------
    preload() {
        if (!this.textures.exists('bg_floresta_gigante')) {
            this.createPlaceholderTexture('bg_floresta_gigante', 2560, 720, 0x2d5a27);
        }
        if (!this.textures.exists('bg_galhos')) {
            this.createPlaceholderTexture('bg_galhos', 2560, 720, 0x3b2f2f);
        }
        if (!this.textures.exists('bg_deserto')) {
            this.createPlaceholderTexture('bg_deserto', 2560, 720, 0xdeb887);
        }

        const chars = ['naruto_gamabunta', 'sasuke', 'sakura', 'shino',
                        'marionete', 'clone_areia', 'kankuro', 'temari',
                        'gaara_shukaku_full', 'gamabunta',
                        'barra_hp', 'barra_hp_bg', 'dialogo_bg',
                        'sombra', 'areia', 'kunai', 'vento'];
        for (const c of chars) {
            if (!this.textures.exists(c)) {
                const cor = this.getCorPersonagem(c);
                this.createPlaceholderTexture(c, 64, 96, cor);
            }
        }
    }

    getCorPersonagem(nome) {
        const cores = {
            naruto_gamabunta: 0xff8c00, sasuke: 0x1a1a6e, sakura: 0xff69b4,
            shino: 0x2f4f4f, marionete: 0x8b4513, clone_areia: 0xdeb887,
            kankuro: 0x556b2f, temari: 0xdaa520, gaara_shukaku_full: 0x8b4513,
            gamabunta: 0xcc3333, barra_hp: 0x22cc22, barra_hp_bg: 0x333333,
            dialogo_bg: 0x1a1a2e, sombra: 0x000000, areia: 0xdeb887,
            kunai: 0x888888, vento: 0xaaddff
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
        this.groundTop = 280; // galhos mais altos

        this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setSize(1280, 720);

        // Backgrounds
        this.bgFloresta = this.add.tileSprite(0, 0, 1280, 720, 'bg_floresta_gigante')
            .setOrigin(0, 0).setScrollFactor(0).setDepth(-10);
        this.bgGalhos = this.add.image(this.worldWidth * 0.5, 360, 'bg_galhos')
            .setDepth(-9).setAlpha(0.7);
        this.bgDeserto = this.add.image(this.worldWidth * 0.5, 360, 'bg_deserto')
            .setDepth(-8).setAlpha(0);

        // Grupos
        this.allies = this.physics.group();
        this.enemyGroup = this.physics.group();
        this.projectiles = this.physics.group();

        // Criar personagens
        this.partySprites = [];
        this.party.forEach((p) => {
            let texKey = p.name.toLowerCase().replace(/[^a-z]/g, '_');
            if (p.mode === 'gamabunta') texKey = 'naruto_gamabunta';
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
        this.waveText.setText('FASE 7: PERSEGUIÇÃO E DESPERTAR SHUKAKU');
        this.partySprites.forEach(s => s.body.setVelocity(0));

        this.showDialogue([
            { speaker: 'Naruto', text: 'Gaara fugiu para a floresta! Temos que alcançá-lo antes que o Shukaku desperte!' },
            { speaker: 'Sasuke', text: 'Ele está se transformando. Se o bijuu despertar completamente, será o fim.' },
            { speaker: 'Sakura', text: 'Naruto... você consegue chegar até ele?' },
            { speaker: 'Naruto', text: 'Eu vou parar ele! Nem que precise invocar o Gamabunta!' },
            { speaker: 'Shino', text: 'Meus insetos detectaram marionetes à frente. Kankuro está protegendo a retaguarda.' },
            { speaker: 'Sasuke', text: 'Vamos abrir caminho. Naruto, você vai na frente. Nós cobrimos.' }
        ], () => {
            this.wave = 1;
            this.startWave1();
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 1 — Marionetes de Kankuro (6 inimigos)
    // -----------------------------------------------------------------------
    startWave1() {
        this.waveActive = true;
        this.waveCleared = false;
        this.waveText.setText('ONDA 1: Marionetes de Kankuro (0/6)');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 800, 'Power2');

        this.showDialogue([
            { speaker: 'Kankuro', text: 'Vocês não vão passar. Minhas marionetes vão despedaçar vocês.' },
            { speaker: 'Shino', text: 'Marionetes... meus insetos podem interferir nos fios de chakra.' },
            { speaker: 'Naruto', text: 'Não temos tempo pra isso! Vamos acabar rápido!' }
        ], () => {
            this.wave1Enemies = [];
            for (let i = 0; i < 6; i++) {
                const e = this.spawnEnemy('marionete', this.cameraLockX + 700 + i * 70, 320 + (i % 3) * 40, {
                    name: 'Marionete',
                    hp: 550, atk: 65, def: 30, spd: 38,
                    texture: 'marionete'
                });
                this.wave1Enemies.push(e);
            }
            this.wave1Total = 6;
            this.wave1Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 2 — Clones de Areia (8 inimigos)
    // -----------------------------------------------------------------------
    startClonesAreia() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 2;
        this.waveText.setText('ONDA 2: Clones de Areia (0/8)');

        this.showDialogue([
            { speaker: 'Sasuke', text: 'Clones de areia! O Gaara já começou a transformação!' },
            { speaker: 'Sakura', text: 'Eles são muitos! Cuidado com os ataques surpresa!' },
            { speaker: 'Naruto', text: 'Gamabunta... eu vou precisar de você em breve!' }
        ], () => {
            this.wave2Enemies = [];
            for (let i = 0; i < 8; i++) {
                const e = this.spawnEnemy('clone_areia', this.cameraLockX + 650 + i * 60, 300 + (i % 4) * 35, {
                    name: 'Clone de Areia',
                    hp: 400, atk: 55, def: 20, spd: 45,
                    texture: 'clone_areia'
                });
                this.wave2Enemies.push(e);
            }
            this.wave2Total = 8;
            this.wave2Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // SUB-BOSS — Kankuro + Temari
    // -----------------------------------------------------------------------
    startKankuroTemari() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 3;
        this.waveText.setText('SUB-BOSS: Kankuro & Temari');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1000, 'Power2');

        this.showDialogue([
            { speaker: 'Kankuro', text: 'Vocês passaram das marionetes... impressionante. Mas agora é pessoal.' },
            { speaker: 'Temari', text: 'Irmão, deixe-me lidar com eles. Meu vento vai cortá-los em pedaços.' },
            { speaker: 'Shino', text: 'Kankuro é meu. Meus insetos já marcaram o chakra dele.' },
            { speaker: 'Sasuke', text: 'Temari é minha. Vou mostrar que o Sharingan supera qualquer vento.' },
            { speaker: 'Naruto', text: 'Vão na frente! Eu preciso chegar ao Gaara!' },
            { speaker: 'Sakura', text: 'Naruto, tenha cuidado! Nós cuidamos desses dois!' }
        ], () => {
            this.kankuro = this.spawnEnemy('kankuro', this.cameraLockX + 750, 350, {
                name: 'Kankuro',
                hp: 2500, atk: 100, def: 45, spd: 60,
                texture: 'kankuro', isSubBoss: true
            });

            this.temari = this.spawnEnemy('temari', this.cameraLockX + 900, 380, {
                name: 'Temari',
                hp: 2200, atk: 110, def: 38, spd: 70,
                texture: 'temari', isSubBoss: true
            });

            // AI especial dos irmãos da Areia
            this.time.addEvent({
                delay: 3500, loop: true,
                callback: () => this.irmaosAreiaUseAbility(),
                callbackScope: this
            });
        });
    }

    irmaosAreiaUseAbility() {
        if (this.dialogueActive) return;

        // Kankuro: Marionete Envenenada ou Armadilha
        if (this.kankuro && !this.kankuro.charData.dead) {
            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 40) {
                this.showDamageText(this.kankuro.x, this.kankuro.y - 80, 'Marionete Venenosa!', '#556b2f');
                const target = this.getNearestAlly(this.kankuro);
                if (target) {
                    this.performAttack(this.kankuro, target, this.kankuro.charData.atk * 0.8);
                    target.charData.stunTimer = 1.5;
                    this.showDamageText(target.x, target.y - 100, 'Envenenado!', '#2e8b57');
                }
            } else if (roll <= 65) {
                // Projéteis de marionete
                for (let i = 0; i < 4; i++) {
                    const proj = this.physics.add.sprite(this.kankuro.x, this.kankuro.y, 'kunai');
                    proj.setDepth(150);
                    proj.charData = { damage: 55 };
                    const angle = Phaser.Math.FloatBetween(-0.5, 0.5) + Math.PI;
                    proj.body.setVelocity(Math.cos(angle) * 380, Math.sin(angle) * 380);
                    this.projectiles.add(proj);
                    this.time.delayedCall(2500, () => { if (proj.active) proj.destroy(); });
                }
            }
        }

        // Temari: Ventania Cortante
        if (this.temari && !this.temari.charData.dead) {
            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 45) {
                this.showDamageText(this.temari.x, this.temari.y - 80, 'Kamaitachi!', '#daa520');
                this.partySprites.forEach(ally => {
                    if (!ally.charData.dead && Phaser.Math.Distance.Between(this.temari.x, this.temari.y, ally.x, ally.y) < 250) {
                        this.performAttack(this.temari, ally, this.temari.charData.atk * 0.6);
                    }
                });
                this.cameras.main.shake(150, 0.008);
            } else if (roll <= 70) {
                // Leque gigante — dano pesado single target
                const target = this.getNearestAlly(this.temari);
                if (target) {
                    this.showDamageText(this.temari.x, this.temari.y - 80, 'Leque Gigante!', '#ffd700');
                    this.performAttack(this.temari, target, this.temari.charData.atk * 1.3);
                    this.cameras.main.shake(100, 0.005);
                }
            }
        }
    }

    // -----------------------------------------------------------------------
    // BOSS FINAL — Gaara Shukaku Completo + Invocação Gamabunta
    // -----------------------------------------------------------------------
    startGaaraShukaku() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 4;
        this.waveText.setText('BOSS: Gaara — Shukaku Completo');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1200, 'Power2');
        this.cameras.main.shake(1000, 0.03);

        // Transição visual para deserto
        this.tweens.add({ targets: this.bgDeserto, alpha: 1, duration: 2000, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: this.bgGalhos, alpha: 0, duration: 2000, ease: 'Sine.easeInOut' });

        this.showDialogue([
            { speaker: 'Gaara', text: 'MÃE... MÃE QUER SANGUE... EU VOU DAR A ELA... TODO O SANGUE DO MUNDO!' },
            { speaker: 'Naruto', text: 'GAARA! ESCUTA! VOCÊ NÃO É UM MONSTRO! VOCÊ É HUMANO!' },
            { speaker: 'Gaara', text: 'Humano? Eu nunca fui humano. Eu sou a encarnação da destruição!' },
            { speaker: 'Naruto', text: 'Eu sei como é ser sozinho! Eu sei como é ser odiado! Mas encontrei amigos!' },
            { speaker: 'Gaara', text: 'AMIGOS?! AMIGOS SÃO FRAQUEZA! SOLIDÃO É FORÇA!' },
            { speaker: 'Naruto', text: 'NÃO! Laços são a verdadeira força! GAMABUNTA! EU INVOCO VOCÊ AGORA!' }
        ], () => {
            // Invocar Gamabunta (mecânica especial)
            this.summonGamabunta();

            // Gaara Shukaku completo
            this.gaaraShukaku = this.spawnEnemy('gaara_shukaku_full', this.cameraLockX + 800, 350, {
                name: 'Gaara (Shukaku)',
                hp: 6000, atk: 160, def: 70, spd: 45,
                texture: 'gaara_shukaku_full', isBoss: true
            });
            this.gaaraShukaku.setScale(2.5);

            this.bossPhase = 1; // 1=normal, 2=furioso (<40% HP)

            this.time.addEvent({
                delay: 2800, loop: true,
                callback: () => this.gaaraShukakuUseAbility(),
                callbackScope: this
            });
        });
    }

    summonGamabunta() {
        if (this.gamabuntaSummoned) return;
        this.gamabuntaSummoned = true;

        this.showDamageText(this.partySprites[0].x, this.partySprites[0].y - 120, 'KUCHIYOSE: GAMABUNTA!', '#cc3333');
        this.cameras.main.shake(600, 0.02);

        // Gamabunta como aliado temporário (buff no Naruto)
        const naruto = this.partySprites.find(s => s.charData.name === 'Naruto');
        if (naruto && !naruto.charData.dead) {
            naruto.charData.atk += 40;
            naruto.charData.def += 20;
            naruto.setScale(1.8);
            this.showDamageText(naruto.x, naruto.y - 100, 'Gamabunta! ATK+40 DEF+20', '#cc3333');

            // Efeito visual de invocação
            const circle = this.add.circle(naruto.x, naruto.y, 20, 0xcc3333, 0.7).setDepth(300);
            this.tweens.add({
                targets: circle, radius: 300, alpha: 0, duration: 1000, ease: 'Cubic.easeOut',
                onComplete: () => circle.destroy()
            });
        }

        this.showDialogue([
            { speaker: 'Gamabunta', text: 'Naruto... você me invocou novamente. Muito bem. Vamos esmagar esse tanuki.' },
            { speaker: 'Naruto', text: 'Gamabunta! Obrigado! Vamos juntos!' }
        ]);
    }

    gaaraShukakuUseAbility() {
        if (!this.gaaraShukaku || this.gaaraShukaku.charData.dead || this.dialogueActive) return;

        const hpPercent = this.gaaraShukaku.charData.hp / this.gaaraShukaku.charData.maxHp;

        // Fase 2: Furioso
        if (hpPercent < 0.4 && this.bossPhase === 1) {
            this.bossPhase = 2;
            this.showDamageText(this.gaaraShukaku.x, this.gaaraShukaku.y - 120, 'SHUKAKU ENFURECE!', '#8b4513');
            this.gaaraShukaku.charData.atk += 40;
            this.gaaraShukaku.setScale(3.0);
            this.cameras.main.shake(1000, 0.03);
            this.showDialogue([
                { speaker: 'Gaara/Shukaku', text: 'SANGUE! MAIS SANGUE! DESTRUAM TUDO!' },
                { speaker: 'Naruto', text: 'AGORA! É A NOSSA CHANCE! GAMABUNTA, ATAQUE TOTAL!' }
            ]);
            return;
        }

        const roll = Phaser.Math.Between(1, 100);

        if (roll <= 20) {
            // Sabaku Dai Kyū — Prisão de Areia Massiva
            this.showDamageText(this.gaaraShukaku.x, this.gaaraShukaku.y - 80, 'Sabaku Dai Kyū!', '#8b4513');
            this.partySprites.forEach(ally => {
                if (!ally.charData.dead && Phaser.Math.Distance.Between(this.gaaraShukaku.x, this.gaaraShukaku.y, ally.x, ally.y) < 350) {
                    this.performAttack(this.gaaraShukaku, ally, this.gaaraShukaku.charData.atk * 0.6);
                    ally.charData.stunTimer = 1.5;
                }
            });
            this.cameras.main.shake(300, 0.015);
        } else if (roll <= 40) {
            // Fuuton: Daisandan — Rajada de Vento Cortante
            this.showDamageText(this.gaaraShukaku.x, this.gaaraShukaku.y - 80, 'Fuuton: Daisandan!', '#aa8866');
            for (let i = 0; i < 6; i++) {
                const proj = this.physics.add.sprite(this.gaaraShukaku.x, this.gaaraShukaku.y, 'vento');
                proj.setDepth(150);
                proj.charData = { damage: 90 };
                const angle = Phaser.Math.FloatBetween(-0.6, 0.6) + Math.PI;
                proj.body.setVelocity(Math.cos(angle) * 450, Math.sin(angle) * 450);
                this.projectiles.add(proj);
                this.time.delayedCall(2500, () => { if (proj.active) proj.destroy(); });
            }
        } else if (roll <= 55) {
            // Tsunami de Areia
            this.showDamageText(this.gaaraShukaku.x, this.gaaraShukaku.y - 80, 'Tsunami de Areia!', '#deb887');
            this.partySprites.forEach(ally => {
                if (!ally.charData.dead) {
                    this.performAttack(this.gaaraShukaku, ally, this.gaaraShukaku.charData.atk * 0.45);
                }
            });
            this.cameras.main.shake(400, 0.02);
        } else if (roll <= 70 && this.bossPhase === 2) {
            // Bijūdama parcial (só fase 2)
            const target = this.getNearestAlly(this.gaaraShukaku);
            if (target) {
                this.showDamageText(this.gaaraShukaku.x, this.gaaraShukaku.y - 80, 'BIJŪDAMA!', '#ff4444');
                this.performAttack(this.gaaraShukaku, target, this.gaaraShukaku.charData.atk * 1.8);
                this.cameras.main.shake(500, 0.025);
            }
        } else {
            const target = this.getNearestAlly(this.gaaraShukaku);
            if (target) this.performAttack(this.gaaraShukaku, target, this.gaaraShukaku.charData.atk);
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
            this.waveText.setText(`ONDA 1: Marionetes (${this.wave1Defeated}/${this.wave1Total})`);
            if (this.wave1Defeated >= this.wave1Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startClonesAreia());
            }
        } else if (this.wave === 2 && this.wave2Enemies) {
            this.wave2Defeated++;
            this.waveText.setText(`ONDA 2: Clones de Areia (${this.wave2Defeated}/${this.wave2Total})`);
            if (this.wave2Defeated >= this.wave2Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startKankuroTemari());
            }
        } else if (this.wave === 3) {
            const kankuroDead = !this.kankuro || this.kankuro.charData.dead;
            const temariDead = !this.temari || this.temari.charData.dead;
            if (kankuroDead && temariDead) {
                this.waveActive = false;
                this.time.delayedCall(1500, () => this.startGaaraShukaku());
            }
        } else if (this.wave === 4) {
            if (deadEnemy === this.gaaraShukaku) {
                this.waveActive = false;
                this.time.delayedCall(2000, () => this.triggerVictory());
            }
        }
    }

    triggerDefeat() {
        this.waveActive = false;
        this.showDialogue([
            { speaker: 'Sistema', text: 'O Shukaku despertou completamente e destruiu tudo...' },
            { speaker: 'Sistema', text: 'Os laços de Naruto ainda podem alcançar Gaara. Tente novamente!' }
        ], () => {
            this.scene.restart();
        });
    }

    triggerVictory() {
        this.storyComplete = true;
        this.cameras.main.shake(500, 0.01);

        this.showDialogue([
            { speaker: 'Gaara', text: '...Por que... por que você continua lutando por mim...?' },
            { speaker: 'Naruto', text: 'Porque eu sei como é! Solidão, dor, ódio... eu senti tudo isso!' },
            { speaker: 'Naruto', text: 'Mas eu encontrei pessoas que me aceitaram! E você também pode encontrar!' },
            { speaker: 'Gaara', text: '...Laços... talvez... talvez eu tenha entendido errado esse tempo todo...' },
            { speaker: 'Gaara', text: 'Naruto... você mudou algo dentro de mim. Algo que eu pensei estar morto.' },
            { speaker: 'Sasuke', text: 'Acabou. Ele não vai mais atacar.' },
            { speaker: 'Sakura', text: 'Naruto... você conseguiu. Você realmente alcançou ele.' },
            { speaker: 'Shino', text: 'Os laços entre ninjas... são mais fortes que qualquer bijuu.' },
            { speaker: 'Sistema', text: 'FASE 7 CONCLUÍDA! O Shukaku foi contido e Gaara encontrou um amigo!' }
        ], () => {
            this.cameras.main.fadeOut(3000, 0, 0, 0);
            this.time.delayedCall(3200, () => {
                if (this.scene.manager.scenes.find(s => s.scene.key === 'Fase8')) {
                    this.scene.start('Fase8');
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