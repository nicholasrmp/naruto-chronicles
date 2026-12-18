// ============================================================================
// NARUTO CLÁSSICO CHRONICLES — FASE 8: Em Busca de Tsunade
// Phaser 3 Scene — Vila Tanzaku, Rasengan, Itachi+Kisame, Sannin
// ============================================================================

class Fase8 extends Phaser.Scene {

    constructor() {
        super({ key: 'Fase8' });
    }

    // -----------------------------------------------------------------------
    // STATE
    // -----------------------------------------------------------------------
    init(data) {
        this.wave = 0; // 0=abertura, 1=mercenarios, 2=cobrasOrochimaru, 3=itachiKisame, 4=kabutoOrochimaru
        this.waveActive = false;
        this.waveCleared = false;
        this.storyComplete = false;

        this.party = (data && data.party) || [
            { name: 'Naruto',   hp: 1400, atk: 120, def: 48, spd: 72, x: 200, y: 360, mode: 'rasengan' },
            { name: 'Jiraiya',  hp: 1900, atk: 145, def: 60, spd: 70, x: 200, y: 400, mode: 'sannin' },
            { name: 'Tsunade',  hp: 1700, atk: 135, def: 55, spd: 65, x: 200, y: 440, mode: 'cura' },
            { name: 'Shizune',  hp: 950,  atk: 75,  def: 40, spd: 58, x: 200, y: 480 }
        ];

        this.cameraLockX = 0;
        this.rasenganCharge = 0;
        this.rasenganMaxCharge = 100;
        this.tsunadeHealed = false;
        this.scenarioPhase = 0; // 0=tanzaku, 1=hotel, 2=planicie
    }

    // -----------------------------------------------------------------------
    // PRELOAD
    // -----------------------------------------------------------------------
    preload() {
        if (!this.textures.exists('bg_tanzaku')) {
            this.createPlaceholderTexture('bg_tanzaku', 2560, 720, 0x8b6914);
        }
        if (!this.textures.exists('bg_hotel_ruinas')) {
            this.createPlaceholderTexture('bg_hotel_ruinas', 2560, 720, 0x4a4a4a);
        }
        if (!this.textures.exists('bg_planicie_sannin')) {
            this.createPlaceholderTexture('bg_planicie_sannin', 2560, 720, 0x556b2f);
        }

        const chars = ['naruto_rasengan', 'jiraiya_sannin', 'tsunade_cura', 'shizune',
                        'mercenario', 'cobra_orochimaru', 'itachi', 'kisame',
                        'kabuto', 'orochimaru_fase8',
                        'barra_hp', 'barra_hp_bg', 'dialogo_bg',
                        'sombra', 'kunai', 'rasengan_fx', 'cura_fx'];
        for (const c of chars) {
            if (!this.textures.exists(c)) {
                const cor = this.getCorPersonagem(c);
                this.createPlaceholderTexture(c, 64, 96, cor);
            }
        }
    }

    getCorPersonagem(nome) {
        const cores = {
            naruto_rasengan: 0xff8c00, jiraiya_sannin: 0xcc3333, tsunade_cura: 0xdaa520,
            shizune: 0x2f4f4f, mercenario: 0x696969, cobra_orochimaru: 0x2e8b57,
            itachi: 0x1a1a2e, kisame: 0x4682b4, kabuto: 0x708090, orochimaru_fase8: 0xf5f5dc,
            barra_hp: 0x22cc22, barra_hp_bg: 0x333333, dialogo_bg: 0x1a1a2e,
            sombra: 0x000000, kunai: 0x888888, rasengan_fx: 0x4488ff, cura_fx: 0x44ff44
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

        this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setSize(1280, 720);

        // Backgrounds
        this.bgTanzaku = this.add.tileSprite(0, 0, 1280, 720, 'bg_tanzaku')
            .setOrigin(0, 0).setScrollFactor(0).setDepth(-10);
        this.bgHotel = this.add.image(this.worldWidth * 0.5, 360, 'bg_hotel_ruinas')
            .setDepth(-9).setAlpha(0);
        this.bgPlanicie = this.add.image(this.worldWidth * 0.5, 360, 'bg_planicie_sannin')
            .setDepth(-8).setAlpha(0);

        // Grupos
        this.allies = this.physics.group();
        this.enemyGroup = this.physics.group();
        this.projectiles = this.physics.group();

        // Criar personagens
        this.partySprites = [];
        this.party.forEach((p) => {
            let texKey = p.name.toLowerCase().replace(/[^a-z]/g, '_');
            if (p.mode === 'rasengan') texKey = 'naruto_rasengan';
            if (p.mode === 'sannin') texKey = 'jiraiya_sannin';
            if (p.mode === 'cura') texKey = 'tsunade_cura';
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

        // Barra de carga do Rasengan
        this.createRasenganBar();

        // Diálogo
        this.dialogueActive = false;
        this.dialogueQueue = [];
        this.dialogueIndex = 0;

        // Iniciar
        this.time.delayedCall(500, () => this.startAbertura());
    }

    // -----------------------------------------------------------------------
    // RASENGAN CHARGE BAR
    // -----------------------------------------------------------------------
    createRasenganBar() {
        this.rasenganContainer = this.add.container(640, 680).setScrollFactor(0).setDepth(1050);
        const bg = this.add.rectangle(0, 0, 300, 16, 0x1a1a2e, 0.9).setStrokeStyle(1, 0x4488ff);
        this.rasenganFill = this.add.rectangle(-148, 0, 2, 12, 0x4488ff).setOrigin(0, 0.5);
        this.rasenganLabel = this.add.text(-148, -18, 'RASENGAN: Carregando...', {
            fontSize: '11px', fontFamily: 'monospace', color: '#4488ff', fontStyle: 'bold'
        });
        this.rasenganContainer.add([bg, this.rasenganFill, this.rasenganLabel]);
        this.rasenganContainer.setVisible(false);
    }

    updateRasenganBar() {
        if (this.wave < 1) return;
        this.rasenganContainer.setVisible(true);
        const pct = Math.min(1, this.rasenganCharge / this.rasenganMaxCharge);
        this.rasenganFill.width = 296 * pct;
        if (pct >= 1) {
            this.rasenganLabel.setText('RASENGAN: PRONTO! [K]');
            this.rasenganLabel.setColor('#ffcc00');
            this.rasenganFill.fillColor = 0xffcc00;
        } else {
            this.rasenganLabel.setText(`RASENGAN: ${Math.floor(pct * 100)}%`);
            this.rasenganLabel.setColor('#4488ff');
            this.rasenganFill.fillColor = 0x4488ff;
        }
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
        this.waveText.setText('FASE 8: EM BUSCA DE TSUNADE');
        this.partySprites.forEach(s => s.body.setVelocity(0));

        this.showDialogue([
            { speaker: 'Jiraiya', text: 'Tsunade está nesta vila. Precisamos convencê-la a voltar e se tornar a Quinta Hokage.' },
            { speaker: 'Naruto', text: 'Ela vai aceitar! Eu sei que vai! Konoha precisa dela!' },
            { speaker: 'Shizune', text: 'Lady Tsunade tem suas razões para evitar a vila... mas acredito que vocês podem alcançá-la.' },
            { speaker: 'Jiraiya', text: 'Mas cuidado. Orochimaru também procura ela. E ele não vem sozinho.' },
            { speaker: 'Naruto', text: 'Estou treinando o Rasengan! Quando estiver pronto, ninguém vai nos parar!' },
            { speaker: 'Jiraiya', text: 'Vamos começar limpando os mercenários que Orochimaru contratou para vigiar a área.' }
        ], () => {
            this.wave = 1;
            this.rasenganCharge = 0;
            this.startWave1();
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 1 — Mercenários (8 inimigos)
    // -----------------------------------------------------------------------
    startWave1() {
        this.waveActive = true;
        this.waveCleared = false;
        this.waveText.setText('ONDA 1: Mercenários de Orochimaru (0/8)');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 800, 'Power2');

        this.showDialogue([
            { speaker: '???', text: 'Orochimaru-sama ordenou: ninguém entra nem sai de Tanzaku!' },
            { speaker: 'Jiraiya', text: 'Mercenários baratos. Vamos abrir caminho.' },
            { speaker: 'Naruto', text: 'Deixa comigo! Cada luta me aproxima do Rasengan perfeito!' }
        ], () => {
            this.wave1Enemies = [];
            for (let i = 0; i < 8; i++) {
                const e = this.spawnEnemy('mercenario', this.cameraLockX + 700 + i * 65, 380 + (i % 3) * 35, {
                    name: 'Mercenário',
                    hp: 520, atk: 58, def: 24, spd: 42,
                    texture: 'mercenario'
                });
                this.wave1Enemies.push(e);
            }
            this.wave1Total = 8;
            this.wave1Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 2 — Cobras de Orochimaru (5 inimigos)
    // -----------------------------------------------------------------------
    startCobrasOrochimaru() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 2;
        this.waveText.setText('ONDA 2: Cobras de Orochimaru (0/5)');

        // Rasengan carrega com cada onda
        this.rasenganCharge = Math.min(this.rasenganMaxCharge, this.rasenganCharge + 30);

        this.showDialogue([
            { speaker: 'Shizune', text: 'Cobras gigantes! São invocações do Orochimaru!' },
            { speaker: 'Jiraiya', text: 'Ele já sabe que estamos aqui. Naruto, continue carregando o Rasengan!' },
            { speaker: 'Naruto', text: 'Estou sentindo o chakra se concentrar! Mais um pouco!' }
        ], () => {
            this.wave2Enemies = [];
            for (let i = 0; i < 5; i++) {
                const e = this.spawnEnemy('cobra_orochimaru', this.cameraLockX + 750 + i * 100, 360 + (i % 2) * 40, {
                    name: 'Cobra de Orochimaru',
                    hp: 1400, atk: 85, def: 35, spd: 38,
                    texture: 'cobra_orochimaru', isSubBoss: true
                });
                e.setScale(1.6);
                this.wave2Enemies.push(e);
            }
            this.wave2Total = 5;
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
            if (!enemy.active || enemy.charData.dead || enemy.texture.key !== 'cobra_orochimaru') return;
            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 40) {
                this.showDamageText(enemy.x, enemy.y - 80, 'Veneno!', '#2e8b57');
                for (let i = 0; i < 3; i++) {
                    const proj = this.physics.add.sprite(enemy.x, enemy.y, 'kunai');
                    proj.setDepth(150).setTint(0x2e8b57);
                    proj.charData = { damage: 60 };
                    const angle = Phaser.Math.FloatBetween(-0.4, 0.4) + Math.PI;
                    proj.body.setVelocity(Math.cos(angle) * 350, Math.sin(angle) * 350);
                    this.projectiles.add(proj);
                    this.time.delayedCall(2500, () => { if (proj.active) proj.destroy(); });
                }
            } else if (roll <= 70) {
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
    // SUB-BOSS — Itachi + Kisame (Hotel Ruínas)
    // -----------------------------------------------------------------------
    startItachiKisame() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 3;
        this.waveText.setText('SUB-BOSS: Itachi & Kisame — Akatsuki');

        // Transição para hotel
        this.scenarioPhase = 1;
        this.tweens.add({ targets: this.bgHotel, alpha: 1, duration: 1500, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: this.bgTanzaku, alpha: 0, duration: 1500, ease: 'Sine.easeInOut' });
        this.cameras.main.shake(400, 0.015);

        // Rasengan carrega mais
        this.rasenganCharge = Math.min(this.rasenganMaxCharge, this.rasenganCharge + 35);

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1000, 'Power2');

        this.showDialogue([
            { speaker: 'Itachi', text: '...Naruto Uzumaki. A Kyuubi dentro de você é nosso objetivo.' },
            { speaker: 'Kisame', text: 'Itachi-san, posso ficar com o Jiraiya? Faz tempo que quero testar a Samehada contra um Sannin.' },
            { speaker: 'Jiraiya', text: 'Akatsuki! O que vocês querem aqui?!' },
            { speaker: 'Itachi', text: 'Não temos interesse em lutar agora. Mas se insistirem... não hesitaremos.' },
            { speaker: 'Naruto', text: 'Vocês não vão levar a Kyuubi! Eu vou proteger Konoha!' },
            { speaker: 'Itachi', text: 'Tsukuyomi.' },
            { speaker: 'Shizune', text: 'Genjutsu! Cuidado, não olhem nos olhos dele!' }
        ], () => {
            this.itachi = this.spawnEnemy('itachi', this.cameraLockX + 750, 370, {
                name: 'Itachi Uchiha',
                hp: 3500, atk: 140, def: 55, spd: 85,
                texture: 'itachi', isSubBoss: true
            });

            this.kisame = this.spawnEnemy('kisame', this.cameraLockX + 900, 400, {
                name: 'Kisame Hoshigaki',
                hp: 3800, atk: 135, def: 60, spd: 65,
                texture: 'kisame', isSubBoss: true
            });
            this.kisame.setScale(1.5);

            // AI especial da Akatsuki
            this.time.addEvent({
                delay: 3200, loop: true,
                callback: () => this.akatsukiUseAbility(),
                callbackScope: this
            });
        });
    }

    akatsukiUseAbility() {
        if (this.dialogueActive) return;

        // Itachi: Tsukuyomi, Amaterasu ou Shurikenjutsu
        if (this.itachi && !this.itachi.charData.dead) {
            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 25) {
                // Tsukuyomi — genjutsu que paralisa
                this.showDamageText(this.itachi.x, this.itachi.y - 80, 'Tsukuyomi!', '#ff0000');
                const target = this.getNearestAlly(this.itachi);
                if (target) {
                    target.charData.stunTimer = 2.5;
                    this.showDamageText(target.x, target.y - 100, 'Preso no Genjutsu!', '#ff0000');
                    this.cameras.main.flash(300, 255, 0, 0);
                }
            } else if (roll <= 45) {
                // Amaterasu — chamas negras
                this.showDamageText(this.itachi.x, this.itachi.y - 80, 'Amaterasu!', '#1a1a2e');
                this.partySprites.forEach(ally => {
                    if (!ally.charData.dead && Phaser.Math.Distance.Between(this.itachi.x, this.itachi.y, ally.x, ally.y) < 200) {
                        this.performAttack(this.itachi, ally, this.itachi.charData.atk * 0.8);
                    }
                });
                this.cameras.main.shake(200, 0.01);
            } else if (roll <= 65) {
                // Shurikenjutsu rápido
                for (let i = 0; i < 5; i++) {
                    const proj = this.physics.add.sprite(this.itachi.x, this.itachi.y, 'kunai');
                    proj.setDepth(150);
                    proj.charData = { damage: 50 };
                    const angle = Phaser.Math.FloatBetween(-0.3, 0.3) + Math.PI;
                    proj.body.setVelocity(Math.cos(angle) * 500, Math.sin(angle) * 500);
                    this.projectiles.add(proj);
                    this.time.delayedCall(2000, () => { if (proj.active) proj.destroy(); });
                }
            }
        }

        // Kisame: Suiton ou Samehada
        if (this.kisame && !this.kisame.charData.dead) {
            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 35) {
                // Suiton: Suikōdan
                this.showDamageText(this.kisame.x, this.kisame.y - 80, 'Suikōdan!', '#4682b4');
                const target = this.getNearestAlly(this.kisame);
                if (target) {
                    this.performAttack(this.kisame, target, this.kisame.charData.atk * 1.2);
                    this.cameras.main.shake(150, 0.008);
                }
            } else if (roll <= 60) {
                // Samehada — absorve chakra (reduz ataque)
                const target = this.getNearestAlly(this.kisame);
                if (target) {
                    this.showDamageText(this.kisame.x, this.kisame.y - 80, 'Samehada!', '#4682b4');
                    this.performAttack(this.kisame, target, this.kisame.charData.atk * 0.6);
                    target.charData.atk = Math.max(30, target.charData.atk - 10);
                    this.showDamageText(target.x, target.y - 100, 'ATK -10!', '#4682b4');
                }
            }
        }
    }

    // -----------------------------------------------------------------------
    // BOSS FINAL — Kabuto + Orochimaru (Planície Sannin)
    // -----------------------------------------------------------------------
    startKabutoOrochimaru() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 4;
        this.waveText.setText('BOSS: Kabuto & Orochimaru — Planície Sannin');

        // Transição para planície
        this.scenarioPhase = 2;
        this.tweens.add({ targets: this.bgPlanicie, alpha: 1, duration: 2000, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: this.bgHotel, alpha: 0, duration: 2000, ease: 'Sine.easeInOut' });
        this.cameras.main.shake(600, 0.02);

        // Rasengan completo
        this.rasenganCharge = this.rasenganMaxCharge;

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1200, 'Power2');

        // Cura da Tsunade (mecânica especial)
        this.healTsunade();

        this.showDialogue([
            { speaker: 'Orochimaru', text: 'Tsunade... cure meus braços e eu trarei seu irmão e seu amor de volta à vida.' },
            { speaker: 'Tsunade', text: '...Dan... Nawaki...' },
            { speaker: 'Naruto', text: 'TSUNADE-BAAACHAN! NÃO CAIA NESSA MENTIRA! ELES NÃO VÃO VOLTAR!' },
            { speaker: 'Kabuto', text: 'Orochimaru-sama oferece uma troca justa. A vida deles pelo uso das mãos dele.' },
            { speaker: 'Jiraiya', text: 'Orochimaru mente! Você sabe disso, Tsunade!' },
            { speaker: 'Tsunade', text: '...Eu decidi. Não vou curar você, Orochimaru. Vou destruir você!' },
            { speaker: 'Orochimaru', text: 'Que decepcionante. Kabuto, elimine-os.' },
            { speaker: 'Naruto', text: 'RASENGAN! ESTÁ PRONTO! VAMOS ACABAR COM ISSO!' }
        ], () => {
            // Kabuto
            this.kabuto = this.spawnEnemy('kabuto', this.cameraLockX + 700, 390, {
                name: 'Kabuto Yakushi',
                hp: 3000, atk: 120, def: 50, spd: 75,
                texture: 'kabuto', isSubBoss: true
            });

            // Orochimaru (braços selados, mais fraco que Fase 6)
            this.orochimaru = this.spawnEnemy('orochimaru_fase8', this.cameraLockX + 900, 380, {
                name: 'Orochimaru',
                hp: 4500, atk: 110, def: 55, spd: 70,
                texture: 'orochimaru_fase8', isBoss: true
            });
            this.orochimaru.setScale(1.6);

            this.bossPhase = 1;

            this.time.addEvent({
                delay: 3000, loop: true,
                callback: () => this.finalBossUseAbility(),
                callbackScope: this
            });
        });
    }

    healTsunade() {
        if (this.tsunadeHealed) return;
        this.tsunadeHealed = true;

        const tsunade = this.partySprites.find(s => s.charData.name === 'Tsunade');
        if (tsunade && !tsunade.charData.dead) {
            tsunade.charData.hp = tsunade.charData.maxHp;
            tsunade.charData.atk += 30;
            tsunade.charData.def += 15;
            this.showDamageText(tsunade.x, tsunade.y - 100, 'TSUNADE DESPERTA! HP FULL!', '#daa520');

            // Efeito visual de cura
            const circle = this.add.circle(tsunade.x, tsunade.y, 20, 0x44ff44, 0.7).setDepth(300);
            this.tweens.add({
                targets: circle, radius: 250, alpha: 0, duration: 800, ease: 'Cubic.easeOut',
                onComplete: () => circle.destroy()
            });
        }

        // Cura parcial do grupo
        this.partySprites.forEach(ally => {
            if (!ally.charData.dead && ally.charData.name !== 'Tsunade') {
                const heal = Math.floor(ally.charData.maxHp * 0.4);
                ally.charData.hp = Math.min(ally.charData.maxHp, ally.charData.hp + heal);
                this.showDamageText(ally.x, ally.y - 80, `+${heal}`, '#44ff44');
            }
        });
    }

    finalBossUseAbility() {
        if (this.dialogueActive) return;

        // Kabuto: Bisturi de Chakra, Cura ou Veneno
        if (this.kabuto && !this.kabuto.charData.dead) {
            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 30) {
                // Bisturi de Chakra
                const target = this.getNearestAlly(this.kabuto);
                if (target) {
                    this.showDamageText(this.kabuto.x, this.kabuto.y - 80, 'Bisturi de Chakra!', '#708090');
                    this.performAttack(this.kabuto, target, this.kabuto.charData.atk * 1.1);
                }
            } else if (roll <= 50) {
                // Auto-cura
                const heal = Math.floor(this.kabuto.charData.maxHp * 0.1);
                this.kabuto.charData.hp = Math.min(this.kabuto.charData.maxHp, this.kabuto.charData.hp + heal);
                this.showDamageText(this.kabuto.x, this.kabuto.y - 80, `+${heal}`, '#44ff44');
            } else if (roll <= 70) {
                // Névoa venenosa
                this.showDamageText(this.kabuto.x, this.kabuto.y - 80, 'Névoa Venenosa!', '#2e8b57');
                this.partySprites.forEach(ally => {
                    if (!ally.charData.dead && Phaser.Math.Distance.Between(this.kabuto.x, this.kabuto.y, ally.x, ally.y) < 200) {
                        this.performAttack(this.kabuto, ally, this.kabuto.charData.atk * 0.4);
                    }
                });
            }
        }

        // Orochimaru (braços selados: sem ninjutsu pesado, usa cobras e Kusanagi)
        if (this.orochimaru && !this.orochimaru.charData.dead) {
            const hpPercent = this.orochimaru.charData.hp / this.orochimaru.charData.maxHp;

            if (hpPercent < 0.3 && this.bossPhase === 1) {
                this.bossPhase = 2;
                this.showDamageText(this.orochimaru.x, this.orochimaru.y - 100, 'OROSHIMARU DESESPERADO!', '#f5f5dc');
                this.orochimaru.charData.atk += 25;
                this.showDialogue([
                    { speaker: 'Orochimaru', text: 'Meus braços... mesmo assim... não perderei para vocês!' },
                    { speaker: 'Tsunade', text: 'É o fim, Orochimaru! Aceite sua derrota!' }
                ]);
                return;
            }

            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 30) {
                // Sen'ei Tajashu (cobras)
                this.showDamageText(this.orochimaru.x, this.orochimaru.y - 80, 'Sen\'ei Tajashu!', '#2e8b57');
                this.partySprites.forEach(ally => {
                    if (!ally.charData.dead && Phaser.Math.Distance.Between(this.orochimaru.x, this.orochimaru.y, ally.x, ally.y) < 250) {
                        this.performAttack(this.orochimaru, ally, this.orochimaru.charData.atk * 0.5);
                    }
                });
                this.cameras.main.shake(150, 0.008);
            } else if (roll <= 55) {
                // Kusanagi (mesmo com braços selados, usa a boca)
                const target = this.getNearestAlly(this.orochimaru);
                if (target) {
                    this.showDamageText(this.orochimaru.x, this.orochimaru.y - 80, 'Kusanagi!', '#f5f5dc');
                    this.performAttack(this.orochimaru, target, this.orochimaru.charData.atk * 1.0);
                }
            } else {
                const target = this.getNearestAlly(this.orochimaru);
                if (target) this.performAttack(this.orochimaru, target, this.orochimaru.charData.atk);
            }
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
            this.waveText.setText(`ONDA 1: Mercenários (${this.wave1Defeated}/${this.wave1Total})`);
            // Rasengan carrega com cada inimigo derrotado
            this.rasenganCharge = Math.min(this.rasenganMaxCharge, this.rasenganCharge + 5);
            if (this.wave1Defeated >= this.wave1Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startCobrasOrochimaru());
            }
        } else if (this.wave === 2 && this.wave2Enemies) {
            this.wave2Defeated++;
            this.waveText.setText(`ONDA 2: Cobras (${this.wave2Defeated}/${this.wave2Total})`);
            this.rasenganCharge = Math.min(this.rasenganMaxCharge, this.rasenganCharge + 8);
            if (this.wave2Defeated >= this.wave2Total) {
                this.waveActive = false;
                this.time.delayedCall(1500, () => this.startItachiKisame());
            }
        } else if (this.wave === 3) {
            const itachiDead = !this.itachi || this.itachi.charData.dead;
            const kisameDead = !this.kisame || this.kisame.charData.dead;
            if (itachiDead && kisameDead) {
                this.waveActive = false;
                this.showDialogue([
                    { speaker: 'Itachi', text: '...Não vale a pena continuar. Kisame, vamos.' },
                    { speaker: 'Kisame', text: 'Entendido. Mas ainda vamos pegar a Kyuubi um dia.' },
                    { speaker: 'Jiraiya', text: 'Eles recuaram... mas a Akatsuki voltará.' }
                ], () => {
                    this.time.delayedCall(2000, () => this.startKabutoOrochimaru());
                });
            }
        } else if (this.wave === 4) {
            const kabutoDead = !this.kabuto || this.kabuto.charData.dead;
            const orochiDead = !this.orochimaru || this.orochimaru.charData.dead;
            if (kabutoDead && orochiDead) {
                this.waveActive = false;
                this.time.delayedCall(2000, () => this.triggerVictory());
            }
        }
    }

    triggerDefeat() {
        this.waveActive = false;
        this.showDialogue([
            { speaker: 'Sistema', text: 'Orochimaru escapou e Tsunade não retornou a Konoha...' },
            { speaker: 'Sistema', text: 'A Vontade do Fogo persiste. Tente novamente!' }
        ], () => {
            this.scene.restart();
        });
    }

    triggerVictory() {
        this.storyComplete = true;
        this.cameras.main.shake(500, 0.01);

        this.showDialogue([
            { speaker: 'Orochimaru', text: 'Impossível... Tsunade... você escolheu Konoha sobre seus entes queridos...' },
            { speaker: 'Tsunade', text: 'Dan e Nawaki... eles teriam querido que eu protegesse a vila. Não que eu a abandonasse.' },
            { speaker: 'Orochimaru', text: '...Nos veremos novamente, Tsunade. Isso não acabou.' },
            { speaker: 'Kabuto', text: 'Orochimaru-sama, precisamos recuar.' },
            { speaker: 'Naruto', text: 'CONSEGUIMOS! Tsunade-baachan vai ser a Quinta Hokage!' },
            { speaker: 'Jiraiya', text: 'Bem feito, Naruto. Você provou que a Vontade do Fogo vive na nova geração.' },
            { speaker: 'Tsunade', text: 'Naruto... você me lembrou do Nawaki. Muito bem. Eu aceito ser a Quinta Hokage.' },
            { speaker: 'Shizune', text: 'Lady Tsunade! Estou tão feliz!' },
            { speaker: 'Naruto', text: 'E o meu Rasengan funcionou! Jiraiya-sensei, eu consegui!' },
            { speaker: 'Jiraiya', text: 'Você superou minhas expectativas, garoto. Minato estaria orgulhoso.' },
            { speaker: 'Sistema', text: 'FASE 8 CONCLUÍDA! Tsunade retorna a Konoha como a Quinta Hokage!' },
            { speaker: 'Sistema', text: 'NARUTO CLÁSSICO CHRONICLES — ARCO 2 COMPLETO!' }
        ], () => {
            this.cameras.main.fadeOut(3000, 0, 0, 0);
            this.time.delayedCall(3200, () => {
                if (this.scene.manager.scenes.find(s => s.scene.key === 'Titulo')) {
                    this.scene.start('Titulo');
                } else {
                    this.scene.start('Fase2');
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
        this.updateRasenganBar();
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

        // Rasengan especial: só disponível quando carga completa e Naruto é o atacante
        const naruto = this.partySprites.find(s => s.charData.name === 'Naruto' && !s.charData.dead);
        if (naruto && this.rasenganCharge >= this.rasenganMaxCharge && atacante === naruto) {
            this.useRasengan(naruto);
            return;
        }

        // Jutsu normal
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

    useRasengan(naruto) {
        naruto.charData.attackCooldown = 2.0;
        this.time.delayedCall(2000, () => { naruto.charData.attackCooldown = 0; });

        // Resetar carga
        this.rasenganCharge = 0;

        this.showDamageText(naruto.x, naruto.y - 100, 'RASENGAN!!!', '#4488ff');
        this.cameras.main.shake(400, 0.02);

        // Efeito visual do Rasengan
        const rasengan = this.add.circle(naruto.x, naruto.y, 15, 0x4488ff, 0.9).setDepth(350);
        this.tweens.add({
            targets: rasengan, radius: 180, alpha: 0, duration: 600, ease: 'Cubic.easeOut',
            onComplete: () => rasengan.destroy()
        });

        // Dano massivo em área
        this.enemyGroup.getChildren().forEach(enemy => {
            if (!enemy.active || enemy.charData.dead) return;
            if (Phaser.Math.Distance.Between(naruto.x, naruto.y, enemy.x, enemy.y) < 300) {
                this.performAttack(naruto, enemy, naruto.charData.atk * 2.0);
            }
        });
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