// ============================================================================
// NARUTO CLÁSSICO CHRONICLES — FASE 2: Estrada para o País das Ondas
// Phaser 3 Scene — Sistema de Ondas com Sub-boss Duplo e Boss Final
// ============================================================================

class Fase2 extends Phaser.Scene {

    constructor() {
        super({ key: 'Fase2' });
    }

    // -----------------------------------------------------------------------
    // STATE
    // -----------------------------------------------------------------------
    init(data) {
        this.wave = 0;                  // 0=abertura, 1=onda1, 2=subboss, 3=onda2, 4=finalboss
        this.waveActive = false;
        this.waveCleared = false;
        this.defeated = false;          // derrota contra Zabuza é aceitável
        this.storyComplete = false;

        // Personagens jogáveis (Time 7 + Kakashi)
        this.party = (data && data.party) || [
            { name: 'Naruto',  hp: 800,  atk: 65,  def: 30, spd: 55, x: 200, y: 360 },
            { name: 'Sasuke',  hp: 700,  atk: 75,  def: 25, spd: 65, x: 200, y: 400 },
            { name: 'Sakura',  hp: 600,  atk: 45,  def: 35, spd: 45, x: 200, y: 440 },
            { name: 'Kakashi', hp: 1200, atk: 95,  def: 50, spd: 70, x: 200, y: 480 }
        ];

        // NPC escoltado
        this.tazuna = {
            name: 'Tazuna',
            hp: 500,
            maxHp: 500,
            x: 300,
            y: 420,
            alive: true
        };

        // Config de câmera
        this.cameraLockX = 0;
        this.scrollSpeed = 0;
        this.fogAlpha = 0;
        this.fogTarget = 0;
    }

    // -----------------------------------------------------------------------
    // PRELOAD (assets placeholder — usar texturas reais do projeto)
    // -----------------------------------------------------------------------
    preload() {
        // Backgrounds
        if (!this.textures.exists('bg_estrada')) {
            this.createPlaceholderTexture('bg_estrada', 2560, 720, 0x3a6b35);
        }
        if (!this.textures.exists('bg_floresta_nevoa')) {
            this.createPlaceholderTexture('bg_floresta_nevoa', 2560, 720, 0x2d4a2d);
        }

        // Sprites placeholder
        const chars = ['naruto', 'sasuke', 'sakura', 'kakashi', 'tazuna',
                        'ninja_nevoa', 'gozu', 'meizu', 'clone_agua', 'zabuza',
                        'bandido', 'barra_hp', 'barra_hp_bg', 'nevoa_particula',
                        'dialogo_bg', 'projetil_agua'];
        for (const c of chars) {
            if (!this.textures.exists(c)) {
                const cor = this.getCorPersonagem(c);
                this.createPlaceholderTexture(c, 64, 96, cor);
            }
        }
    }

    getCorPersonagem(nome) {
        const cores = {
            naruto: 0xff8c00, sasuke: 0x1a1a6e, sakura: 0xff69b4, kakashi: 0x808080,
            tazuna: 0x8b6914, ninja_nevoa: 0x4a6670, gozu: 0x5c3a1e, meizu: 0x3a5c1e,
            clone_agua: 0x4488cc, zabuza: 0x2a2a2a, bandido: 0x6b4226,
            barra_hp: 0x22cc22, barra_hp_bg: 0x333333, nevoa_particula: 0xcccccc,
            dialogo_bg: 0x1a1a2e, projetil_agua: 0x3399ff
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
        // --- Mundo ---
        this.worldWidth = 2560;
        this.worldHeight = 720;
        this.groundY = 520;
        this.groundTop = 380;

        this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setSize(1280, 720);

        // --- Background ---
        this.bgEstrada = this.add.tileSprite(0, 0, 1280, 720, 'bg_estrada')
            .setOrigin(0, 0).setScrollFactor(0).setDepth(-10);

        this.bgFloresta = this.add.image(this.worldWidth * 0.6, 360, 'bg_floresta_nevoa')
            .setDepth(-9).setAlpha(0);

        // --- Camada de névoa ---
        this.fogOverlay = this.add.rectangle(640, 360, 1280, 720, 0xaaaaaa, 0)
            .setScrollFactor(0).setDepth(900);

        // --- Partículas de névoa ---
        this.fogParticles = [];
        for (let i = 0; i < 30; i++) {
            const p = this.add.circle(
                Phaser.Math.Between(0, this.worldWidth),
                Phaser.Math.Between(200, 600),
                Phaser.Math.Between(40, 120),
                0xffffff, 0
            ).setDepth(800).setScrollFactor(0.7);
            this.fogParticles.push(p);
        }

        // --- Grupo de aliados ---
        this.allies = this.physics.group();
        this.enemyGroup = this.physics.group();
        this.projectiles = this.physics.group();

        // --- Criar personagens ---
        this.partySprites = [];
        this.party.forEach((p, i) => {
            const sprite = this.createCharacter(p, true);
            this.partySprites.push(sprite);
            this.allies.add(sprite);
        });

        // --- Tazuna ---
        this.tazunaSprite = this.createCharacter({
            name: 'Tazuna', x: this.tazuna.x, y: this.tazuna.y,
            hp: this.tazuna.hp, atk: 0, def: 10, spd: 20
        }, false, 'tazuna');
        this.tazunaSprite.setTint(0xccbb88);

        // --- Câmera ---
        this.cameras.main.startFollow(this.partySprites[0], true, 0.08, 0.08);

        // --- Input ---
        this.keys = this.input.keyboard.addKeys({
            up: 'W', down: 'S', left: 'A', right: 'D',
            attack: 'J', jutsu: 'K', defend: 'L', confirm: 'SPACE'
        });

        // --- HUD ---
        this.createHUD();

        // --- Diálogo ---
        this.dialogueActive = false;
        this.dialogueQueue = [];
        this.dialogueIndex = 0;

        // --- Iniciar sequência ---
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
            hp: data.hp,
            maxHp: data.hp,
            atk: data.atk || 50,
            def: data.def || 20,
            spd: data.spd || 40,
            isAlly: isAlly,
            attackCooldown: 0,
            stunTimer: 0,
            dead: false
        };

        // Barra de HP
        sprite.hpBarBg = this.add.rectangle(data.x, data.y - 60, 50, 6, 0x333333)
            .setDepth(200).setOrigin(0.5);
        sprite.hpBar = this.add.rectangle(data.x - 25, data.y - 60, 50, 6, isAlly ? 0x22cc22 : 0xcc2222)
            .setDepth(201).setOrigin(0, 0.5);

        // Nome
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

        // Painel de HP do grupo
        this.hudParty = [];
        this.party.forEach((p, i) => {
            const y = 20 + i * 50;
            const bg = this.add.rectangle(16, y, 220, 42, 0x1a1a2e, 0.85)
                .setOrigin(0, 0).setStrokeStyle(1, 0xff8c00);
            const nome = this.add.text(26, y + 4, p.name, {
                fontSize: '13px', fontFamily: 'monospace', color: '#ffcc00',
                fontStyle: 'bold italic'
            });
            const hpTexto = this.add.text(26, y + 22, '', {
                fontSize: '11px', fontFamily: 'monospace', color: '#ffffff'
            });
            const barraFundo = this.add.rectangle(130, y + 28, 100, 8, 0x333333).setOrigin(0, 0.5);
            const barraHp = this.add.rectangle(130, y + 28, 100, 8, 0x22cc22).setOrigin(0, 0.5);

            this.hudContainer.add([bg, nome, hpTexto, barraFundo, barraHp]);
            this.hudParty.push({ hpTexto, barraHp, maxHp: p.hp });
        });

        // Tazuna HP
        const tzY = 230;
        const tzBg = this.add.rectangle(16, tzY, 220, 42, 0x1a1a2e, 0.85)
            .setOrigin(0, 0).setStrokeStyle(1, 0x888844);
        const tzNome = this.add.text(26, tzY + 4, 'Tazuna (Escolta)', {
            fontSize: '12px', fontFamily: 'monospace', color: '#ccaa44'
        });
        this.tzHpTexto = this.add.text(26, tzY + 22, '', {
            fontSize: '11px', fontFamily: 'monospace', color: '#ffffff'
        });
        this.tzBarraFundo = this.add.rectangle(130, tzY + 28, 100, 8, 0x333333).setOrigin(0, 0.5);
        this.tzBarraHp = this.add.rectangle(130, tzY + 28, 100, 8, 0xccaa22).setOrigin(0, 0.5);
        this.hudContainer.add([tzBg, tzNome, this.tzHpTexto, this.tzBarraFundo, this.tzBarraHp]);

        // Indicador de onda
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
    // ABERTURA — Kakashi explica a missão
    // -----------------------------------------------------------------------
    startAbertura() {
        this.wave = 0;
        this.waveText.setText('ABERTURA');

        // Parar movimento
        this.partySprites.forEach(s => s.body.setVelocity(0));

        this.showDialogue([
            { speaker: 'Tazuna', text: 'Eu sou Tazuna, um mestre carpinteiro do País das Ondas. Preciso que me escoltem até lá em segurança.' },
            { speaker: 'Kakashi', text: 'Entendido. O País das Ondas fica sob o controle do Gatō... uma missão Rank B no mínimo.' },
            { speaker: 'Naruto', text: 'Rank B?! Isso significa que vamos enfrentar ninjas de verdade, não bandidos comuns!' },
            { speaker: 'Sasuke', text: 'Hmpf. Finalmente algo que vale a pena.' },
            { speaker: 'Sakura', text: 'Kakashi-sensei, qual é o plano?' },
            { speaker: 'Kakashi', text: 'Fiquem em formação ao redor do Tazuna. Naruto, você na frente. Sasuke, flanco direito. Sakura, proteja o cliente.' },
            { speaker: 'Kakashi', text: 'Vamos pela estrada principal. Se algo acontecer... não hesitem.' },
            { speaker: 'Naruto', text: 'Pode deixar! Eu vou proteger o velhote com a minha vida!' },
            { speaker: 'Tazuna', text: '...quem você está chamando de velhote, seu moleque?!' }
        ], () => {
            this.wave = 1;
            this.startWave1();
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 1 — 5 Ninjas da Névoa (Bandidos de Gatō)
    // -----------------------------------------------------------------------
    startWave1() {
        this.waveActive = true;
        this.waveCleared = false;
        this.waveText.setText('ONDA 1: Bandidos de Gatō (0/5)');

        // Travar câmera
        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 800, 'Power2');

        this.showDialogue([
            { speaker: 'Kakashi', text: '...Parem. Tem alguém nos observando.' },
            { speaker: 'Sasuke', text: 'Eu senti também. São pelo menos cinco.' }
        ], () => {
            const positions = [
                { x: this.cameraLockX + 800, y: 400 },
                { x: this.cameraLockX + 850, y: 440 },
                { x: this.cameraLockX + 900, y: 380 },
                { x: this.cameraLockX + 870, y: 480 },
                { x: this.cameraLockX + 920, y: 420 }
            ];
            this.wave1Enemies = [];
            positions.forEach(pos => {
                const e = this.spawnEnemy('ninja_nevoa', pos.x, pos.y, {
                    name: 'Ninja da Névoa',
                    hp: 350, atk: 45, def: 15, spd: 35,
                    texture: 'ninja_nevoa'
                });
                this.wave1Enemies.push(e);
            });
            this.wave1Total = 5;
            this.wave1Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // SUB-BOSS DUPLO — Gozu e Meizu (Irmãos Demônio)
    // -----------------------------------------------------------------------
    startWave2() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 2;
        this.waveText.setText('SUB-BOSS: Gozu e Meizu');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 600, 'Power2');

        this.showDialogue([
            { speaker: '???', text: 'Hehehe... então os Irmãos Demônio da Névoa falharam...' },
            { speaker: '???', text: 'Não importa. Agora somos nós. Gozu!' },
            { speaker: '???', text: 'Pronto, Meizu! Vamos acabar com eles!' },
            { speaker: 'Kakashi', text: 'Irmãos Demônio da Névoa... Gozu e Meizu. Chunins renegados de Kirigakure. Cuidado!' }
        ], () => {
            const gozu = this.spawnEnemy('gozu', this.cameraLockX + 750, 380, {
                name: 'Gozu',
                hp: 900, atk: 65, def: 35, spd: 40,
                texture: 'gozu',
                isSubBoss: true
            });
            const meizu = this.spawnEnemy('meizu', this.cameraLockX + 850, 440, {
                name: 'Meizu',
                hp: 900, atk: 65, def: 35, spd: 40,
                texture: 'meizu',
                isSubBoss: true
            });

            this.subBosses = [gozu, meizu];
            this.subBossesAlive = 2;
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 2 — 4 Bandidos + 3 Clones de Água
    // -----------------------------------------------------------------------
    startWave3() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 3;
        this.waveText.setText('ONDA 2: Bandidos e Clones de Água');

        // Transição de cenário — floresta com névoa
        this.tweens.add({
            targets: this.bgFloresta,
            alpha: 1,
            duration: 2000,
            ease: 'Sine.easeInOut'
        });
        this.fogTarget = 0.15;

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();

        this.showDialogue([
            { speaker: 'Kakashi', text: 'O ar está ficando mais denso... essa névoa não é natural.' },
            { speaker: 'Sakura', text: 'Não consigo enxergar direito! O que está acontecendo?!' },
            { speaker: 'Kakashi', text: 'Kirigakure no Jutsu. Tem alguém poderoso por perto. Formação defensiva!' }
        ], () => {
            const enemies = [];
            // 4 bandidos
            for (let i = 0; i < 4; i++) {
                const e = this.spawnEnemy('bandido', this.cameraLockX + 700 + i * 60, 380 + i * 30, {
                    name: 'Capanga de Gatō',
                    hp: 300, atk: 40, def: 12, spd: 30,
                    texture: 'bandido'
                });
                enemies.push(e);
            }
            // 3 clones de água
            for (let i = 0; i < 3; i++) {
                const e = this.spawnEnemy('clone_agua', this.cameraLockX + 900 + i * 50, 400 + i * 25, {
                    name: 'Clone de Água',
                    hp: 200, atk: 55, def: 5, spd: 50,
                    texture: 'clone_agua',
                    isClone: true
                });
                e.setAlpha(0.7);
                enemies.push(e);
            }
            this.wave3Enemies = enemies;
            this.wave3Total = 7;
            this.wave3Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // BOSS FINAL — Zabuza Momochi
    // -----------------------------------------------------------------------
    startFinalBoss() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 4;
        this.waveText.setText('BOSS: Zabuza Momochi — Demônio da Névoa');
        this.fogTarget = 0.4;

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1000, 'Power2');

        // Efeito dramático
        this.cameras.main.shake(300, 0.01);

        this.showDialogue([
            { speaker: '???', text: '...Impressionante. Vocês derrotaram os meus subordinados.' },
            { speaker: '???', text: 'Mas a jornada termina aqui.' },
            { speaker: 'Kakashi', text: 'Essa presença de chakra... não pode ser...' },
            { speaker: 'Kakashi', text: 'Zabuza Momochi! O Demônio da Névoa Oculta!' },
            { speaker: 'Zabuza', text: 'Kakashi Hatake, o Ninja Copiador... faz tempo. Entregue o velho e ninguém se machuca.' },
            { speaker: 'Naruto', text: 'Nem pensar! A gente não vai deixar você tocar no Tazuna!' },
            { speaker: 'Zabuza', text: 'Hmph. Então morram junto com ele.' },
            { speaker: 'Zabuza', text: 'KIRIGAKURE NO JUTSU!' },
            { speaker: 'Kakashi', text: 'Todos, fiquem em formação! Ele é um Jōnin de Kirigakure... em outro nível!' }
        ], () => {
            // Névoa densa
            this.fogTarget = 0.5;

            this.zabuza = this.spawnEnemy('zabuza', this.cameraLockX + 800, 420, {
                name: 'Zabuza Momochi',
                hp: 1800, atk: 100, def: 45, spd: 55,
                texture: 'zabuza',
                isBoss: true
            });

            // Zabuza AI timers
            this.zabuzaAbilityTimer = 0;
            this.zabuzaPhase = 1; // fase 1: normal; fase 2: < 50% HP

            this.time.addEvent({
                delay: 4000,
                loop: true,
                callback: () => this.zabuzaUseAbility(),
                callbackScope: this
            });
        });
    }

    // -----------------------------------------------------------------------
    // SPAWN DE INIMIGO
    // -----------------------------------------------------------------------
    spawnEnemy(id, x, y, config) {
        const sprite = this.physics.add.sprite(x, y, config.texture);
        sprite.setCollideWorldBounds(true);
        sprite.setDepth(100);
        sprite.setScale(config.isBoss ? 1.6 : (config.isSubBoss ? 1.4 : 1.1));
        sprite.setFlipX(true); // inimigos olham para a esquerda

        sprite.charData = {
            name: config.name,
            hp: config.hp,
            maxHp: config.hp,
            atk: config.atk,
            def: config.def,
            spd: config.spd,
            isAlly: false,
            isBoss: config.isBoss || false,
            isSubBoss: config.isSubBoss || false,
            isClone: config.isClone || false,
            attackCooldown: 0,
            stunTimer: 0,
            dead: false,
            aggroRange: 300,
            attackRange: 70
        };

        sprite.hpBarBg = this.add.rectangle(x, y - 60, 50, 6, 0x333333)
            .setDepth(200).setOrigin(0.5);
        sprite.hpBar = this.add.rectangle(x - 25, y - 60, 50, 6, 0xcc2222)
            .setDepth(201).setOrigin(0, 0.5);
        sprite.nameLabel = this.add.text(x, y - 72, config.name, {
            fontSize: config.isBoss ? '14px' : '11px',
            fontFamily: 'monospace',
            color: config.isBoss ? '#ff4444' : '#ff8888',
            fontStyle: config.isBoss ? 'bold' : 'normal',
            stroke: '#000000', strokeThickness: 2
        }).setDepth(202).setOrigin(0.5);

        this.enemyGroup.add(sprite);

        // AI básica
        sprite.aiState = 'idle';
        sprite.aiTimer = 0;

        return sprite;
    }

    // -----------------------------------------------------------------------
    // ZABUZA ABILITIES
    // -----------------------------------------------------------------------
    zabuzaUseAbility() {
        if (!this.zabuza || this.zabuza.charData.dead) return;
        if (this.dialogueActive) return;

        const hpPercent = this.zabuza.charData.hp / this.zabuza.charData.maxHp;
        if (hpPercent < 0.5) this.zabuzaPhase = 2;

        const roll = Phaser.Math.Between(1, 100);

        if (roll <= 35) {
            // Kirigakure — aumenta névoa, fica invisível por 2s
            this.tweens.add({
                targets: this.zabuza,
                alpha: 0.15,
                duration: 500,
                yoyo: true,
                hold: 1500
            });
            this.fogTarget = this.zabuzaPhase === 2 ? 0.65 : 0.5;
            this.time.delayedCall(2000, () => {
                this.fogTarget = this.zabuzaPhase === 2 ? 0.5 : 0.35;
            });
            this.showDamageText(this.zabuza.x, this.zabuza.y - 80, 'Kirigakure!', '#aaccff');
        }
        else if (roll <= 70) {
            // Suiryūdan — projétil de água que atinge todos
            this.fireWaterDragon();
        }
        else {
            // Ataque normal forte
            const target = this.getNearestAlly(this.zabuza);
            if (target) {
                this.performAttack(this.zabuza, target, this.zabuza.charData.atk * 1.5);
            }
        }
    }

    fireWaterDragon() {
        const startX = this.zabuza.x - 40;
        const startY = this.zabuza.y - 20;

        this.showDamageText(startX, startY - 40, 'Suiryūdan!', '#3399ff');

        // Criar múltiplos projéteis em leque
        for (let i = 0; i < 3; i++) {
            const proj = this.physics.add.sprite(startX, startY, 'projetil_agua');
            proj.setScale(0.8);
            proj.setDepth(150);
            proj.charData = { damage: 80, owner: 'enemy', lifetime: 2000 };

            const angle = -0.3 + (i * 0.3);
            proj.body.setVelocity(
                Math.cos(Math.PI + angle) * 350,
                Math.sin(Math.PI + angle) * 150
            );

            this.projectiles.add(proj);

            this.time.delayedCall(2000, () => {
                if (proj.active) proj.destroy();
            });
        }

        this.cameras.main.shake(200, 0.008);
    }

    // -----------------------------------------------------------------------
    // COMBATE
    // -----------------------------------------------------------------------
    getNearestAlly(fromSprite) {
        let nearest = null;
        let minDist = Infinity;
        this.partySprites.forEach(s => {
            if (s.charData.dead) return;
            const dist = Phaser.Math.Distance.Between(fromSprite.x, fromSprite.y, s.x, s.y);
            if (dist < minDist) {
                minDist = dist;
                nearest = s;
            }
        });
        return nearest;
    }

    getNearestEnemy(fromSprite) {
        let nearest = null;
        let minDist = Infinity;
        this.enemyGroup.getChildren().forEach(e => {
            if (!e.active || e.charData.dead) return;
            const dist = Phaser.Math.Distance.Between(fromSprite.x, fromSprite.y, e.x, e.y);
            if (dist < minDist) {
                minDist = dist;
                nearest = e;
            }
        });
        return nearest;
    }

    performAttack(attacker, target, bonusDmg) {
        if (!target || !target.active) return;

        const baseDmg = attacker.charData.atk - target.charData.def * 0.5;
        const variance = Phaser.Math.FloatBetween(0.85, 1.15);
        const damage = Math.max(1, Math.round((baseDmg + (bonusDmg || 0)) * variance));

        target.charData.hp = Math.max(0, target.charData.hp - damage);

        this.showDamageText(target.x, target.y - 80, `-${damage}`,
            target.charData.isAlly ? '#ff4444' : '#ffff00');

        // Flash vermelho
        target.setTint(0xff4444);
        this.time.delayedCall(120, () => {
            if (target.active) target.clearTint();
        });

        // Knockback
        const angle = Phaser.Math.Angle.Between(attacker.x, attacker.y, target.x, target.y);
        target.body.setVelocity(
            Math.cos(angle) * 200,
            Math.sin(angle) * 80
        );

        // Verificar morte
        if (target.charData.hp <= 0) {
            this.killCharacter(target);
        }

        // Clones morrem em 1 hit
        if (target.charData.isClone && target.charData.hp <= 0) {
            target.setAlpha(0);
            this.time.delayedCall(300, () => { if (target.active) target.destroy(); });
        }
    }

    killCharacter(sprite) {
        sprite.charData.dead = true;
        sprite.charData.hp = 0;
        sprite.setTint(0x444444);
        sprite.setAlpha(0.5);
        sprite.body.setVelocity(0);
        sprite.body.enable = false;

        if (sprite.charData.isAlly) {
            // Verificar game over
            const allDead = this.partySprites.every(s => s.charData.dead);
            if (allDead) {
                this.handleDefeat();
            }
        } else {
            // Inimigo morreu
            this.onEnemyDefeated(sprite);
        }
    }

    onEnemyDefeated(sprite) {
        // Onda 1
        if (this.wave === 1) {
            this.wave1Defeated++;
            this.waveText.setText(`ONDA 1: Bandidos de Gatō (${this.wave1Defeated}/5)`);
            if (this.wave1Defeated >= this.wave1Total) {
                this.clearWave1();
            }
        }
        // Sub-boss
        else if (this.wave === 2 && sprite.charData.isSubBoss) {
            this.subBossesAlive--;
            if (this.subBossesAlive <= 0) {
                this.clearWave2();
            }
        }
        // Onda 2
        else if (this.wave === 3) {
            this.wave3Defeated++;
            this.waveText.setText(`ONDA 2: Bandidos e Clones (${this.wave3Defeated}/7)`);
            if (this.wave3Defeated >= this.wave3Total) {
                this.clearWave3();
            }
        }
        // Boss
        else if (this.wave === 4 && sprite === this.zabuza) {
            this.handleZabuzaDefeat();
        }
    }

    // -----------------------------------------------------------------------
    // LIMPAR ONDAS
    // -----------------------------------------------------------------------
    clearWave1() {
        this.waveActive = false;
        this.cameras.main.startFollow(this.partySprites[0], true, 0.08, 0.08);

        this.showDialogue([
            { speaker: 'Kakashi', text: 'Bom trabalho. Mas esses eram apenas bandidos comuns...' },
            { speaker: 'Kakashi', text: 'Algo me diz que o pior está por vir. Continuem atentos.' }
        ], () => {
            this.time.delayedCall(1500, () => this.startWave2());
        });
    }

    clearWave2() {
        this.waveActive = false;
        this.cameras.main.startFollow(this.partySprites[0], true, 0.08, 0.08);

        this.showDialogue([
            { speaker: 'Naruto', text: 'Conseguimos! Os Irmãos Demônio caíram!' },
            { speaker: 'Kakashi', text: 'Não baixem a guarda. Quem contratou esses dois... ainda está por aí.' },
            { speaker: 'Sasuke', text: 'A névoa está ficando mais densa.' },
            { speaker: 'Kakashi', text: '...Sim. Vamos continuar, mas com extrema cautela.' }
        ], () => {
            this.time.delayedCall(2000, () => this.startWave3());
        });
    }

    clearWave3() {
        this.waveActive = false;
        this.fogTarget = 0.3;
        this.cameras.main.startFollow(this.partySprites[0], true, 0.08, 0.08);

        this.showDialogue([
            { speaker: 'Sakura', text: 'Os clones desapareceram... mas a névoa não diminui.' },
            { speaker: 'Kakashi', text: '...' },
            { speaker: 'Kakashi', text: 'Todos, se preparem. O verdadeiro inimigo está aqui.' }
        ], () => {
            this.time.delayedCall(2000, () => this.startFinalBoss());
        });
    }

    // -----------------------------------------------------------------------
    // ZABUZA DERROTADO (vitória ou derrota aceitável)
    // -----------------------------------------------------------------------
    handleZabuzaDefeat() {
        this.waveActive = false;
        this.fogTarget = 0.1;

        this.showDialogue([
            { speaker: 'Zabuza', text: 'Im...possível... como um grupo de genins...' },
            { speaker: 'Naruto', text: 'A gente não desiste! Esse é o nosso jeito ninja!' },
            { speaker: 'Kakashi', text: 'Acabou, Zabuza. Entregue-se.' },
            { speaker: 'Zabuza', text: 'Heh... não acabou... ainda não...' }
        ], () => {
            this.completeFase2();
        });
    }

    handleDefeat() {
        // Derrota contra Zabuza é aceitável — a história continua
        if (this.wave === 4) {
            this.showDialogue([
                { speaker: 'Zabuza', text: 'Como esperado... vocês não são páreo para mim.' },
                { speaker: '???', text: '...Pare, Zabuza.' },
                { speaker: '???', text: 'Já chega por hoje. Temos outros assuntos.' },
                { speaker: 'Zabuza', text: '...Haku. Tsk. Tudo bem. Mas nos veremos de novo, Kakashi.' },
                { speaker: 'Kakashi', text: '(Essa presença de chakra que apareceu... quem era aquele garoto?)' }
            ], () => {
                // Reviver o grupo com HP parcial
                this.partySprites.forEach(s => {
                    s.charData.dead = false;
                    s.charData.hp = Math.round(s.charData.maxHp * 0.3);
                    s.clearTint();
                    s.setAlpha(1);
                    s.body.enable = true;
                });
                this.completeFase2();
            });
        } else {
            // Derrota em onda anterior — game over real
            this.showDialogue([
                { speaker: '', text: 'O grupo foi derrotado... A missão de escolta falhou.' },
                { speaker: '', text: '[Pressione ESPAÇO para tentar novamente]' }
            ], () => {
                // Aguardar restart
                this.input.keyboard.once('keydown-SPACE', () => {
                    this.scene.restart();
                });
            });
        }
    }

    // -----------------------------------------------------------------------
    // COMPLETAR FASE 2 → TRANSIÇÃO PARA FASE 3
    // -----------------------------------------------------------------------
    completeFase2() {
        this.storyComplete = true;
        this.fogTarget = 0;

        this.showDialogue([
            { speaker: 'Kakashi', text: 'Todos estão bem? Vamos continuar. O País das Ondas não fica longe.' },
            { speaker: 'Tazuna', text: 'Obrigado, ninjas de Konoha. Vocês são mais fortes do que parecem.' },
            { speaker: 'Naruto', text: 'É claro! E isso é só o começo, acredita!' },
            { speaker: 'Sasuke', text: '...Aquele Zabuza. Ele vai voltar.' },
            { speaker: 'Kakashi', text: 'Sim. E quando voltar, precisamos estar prontos. Vamos.' },
            { speaker: '', text: '— FASE 2 COMPLETA —' },
            { speaker: '', text: 'O Time 7 segue em direção ao País das Ondas...' },
            { speaker: '', text: '[Pressione ESPAÇO para continuar]' }
        ], () => {
            this.input.keyboard.once('keydown-SPACE', () => {
                // Transição para Fase 3
                this.cameras.main.fadeOut(1500, 0, 0, 0);
                this.time.delayedCall(1800, () => {
                    this.scene.start('Fase3', {
                        party: this.party.map((p, i) => ({
                            ...p,
                            hp: this.partySprites[i] ? this.partySprites[i].charData.hp : p.hp
                        })),
                        tazunaHp: this.tazuna.hp,
                        fase2Complete: true
                    });
                });
            });
        });
    }

    // -----------------------------------------------------------------------
    // DAMAGE TEXT POPUP
    // -----------------------------------------------------------------------
    showDamageText(x, y, text, color) {
        const txt = this.add.text(x, y, text, {
            fontSize: '18px',
            fontFamily: 'monospace',
            color: color || '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        }).setDepth(500).setOrigin(0.5);

        this.tweens.add({
            targets: txt,
            y: y - 50,
            alpha: 0,
            duration: 900,
            ease: 'Cubic.easeOut',
            onComplete: () => txt.destroy()
        });
    }

    // -----------------------------------------------------------------------
    // UPDATE
    // -----------------------------------------------------------------------
    update(time, delta) {
        const dt = delta / 1000;

        // --- Diálogo bloqueia input ---
        if (this.dialogueActive) {
            if (Phaser.Input.Keyboard.JustDown(this.keys.confirm)) {
                this.dialogueIndex++;
                this.advanceDialogue();
            }
            return;
        }

        if (this.storyComplete) return;

        // --- Movimento do jogador (Naruto como líder) ---
        const lider = this.partySprites[0];
        if (lider && !lider.charData.dead) {
            const speed = lider.charData.spd * 4;
            let vx = 0, vy = 0;
            if (this.keys.left.isDown) vx = -speed;
            if (this.keys.right.isDown) vx = speed;
            if (this.keys.up.isDown) vy = -speed * 0.6;
            if (this.keys.down.isDown) vy = speed * 0.6;

            lider.body.setVelocity(vx, vy);

            // Seguidores seguem o líder
            for (let i = 1; i < this.partySprites.length; i++) {
                const seguidor = this.partySprites[i];
                if (seguidor.charData.dead) continue;
                const target = this.partySprites[i - 1];
                const dist = Phaser.Math.Distance.Between(seguidor.x, seguidor.y, target.x, target.y);
                if (dist > 60) {
                    const angle = Phaser.Math.Angle.Between(seguidor.x, seguidor.y, target.x, target.y);
                    seguidor.body.setVelocity(
                        Math.cos(angle) * speed * 0.9,
                        Math.sin(angle) * speed * 0.9
                    );
                } else {
                    seguidor.body.setVelocity(0, 0);
                }
            }

            // Tazuna segue o último
            const lastAlly = this.partySprites[this.partySprites.length - 1];
            const tDist = Phaser.Math.Distance.Between(this.tazunaSprite.x, this.tazunaSprite.y, lastAlly.x, lastAlly.y);
            if (tDist > 80) {
                const tAngle = Phaser.Math.Angle.Between(this.tazunaSprite.x, this.tazunaSprite.y, lastAlly.x, lastAlly.y);
                this.tazunaSprite.body.setVelocity(
                    Math.cos(tAngle) * speed * 0.6,
                    Math.sin(tAngle) * speed * 0.6
                );
            } else {
                this.tazunaSprite.body.setVelocity(0, 0);
            }
        }

        // --- Ataque do jogador ---
        if (Phaser.Input.Keyboard.JustDown(this.keys.attack)) {
            this.playerAttack();
        }
        if (Phaser.Input.Keyboard.JustDown(this.keys.jutsu)) {
            this.playerJutsu();
        }

        // --- AI dos inimigos ---
        this.enemyGroup.getChildren().forEach(enemy => {
            if (!enemy.active || enemy.charData.dead) return;
            this.updateEnemyAI(enemy, dt);
        });

        // --- Projéteis ---
        this.projectiles.getChildren().forEach(proj => {
            if (!proj.active) return;
            // Colisão com aliados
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

        // --- Atualizar HUD ---
        this.updateHUD();

        // --- Névoa ---
        this.updateFog(dt);

        // --- Atualizar barras de HP e labels ---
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

            // Animação de ataque
            this.tweens.add({
                targets: atacante,
                x: atacante.x + (alvo.x > atacante.x ? 20 : -20),
                duration: 80,
                yoyo: true,
                ease: 'Sine.easeOut'
            });
        }
    }

    playerJutsu() {
        const atacante = this.getActiveAttacker();
        if (!atacante || atacante.charData.attackCooldown > 0) return;

        atacante.charData.attackCooldown = 1.0;
        this.time.delayedCall(1000, () => { atacante.charData.attackCooldown = 0; });

        // Jutsu atinge todos os inimigos próximos
        this.enemyGroup.getChildren().forEach(enemy => {
            if (!enemy.active || enemy.charData.dead) return;
            const dist = Phaser.Math.Distance.Between(atacante.x, atacante.y, enemy.x, enemy.y);
            if (dist < 250) {
                this.performAttack(atacante, enemy, atacante.charData.atk * 0.5);
            }
        });

        // Efeito visual
        const circle = this.add.circle(atacante.x, atacante.y, 10, 0xff8c00, 0.6)
            .setDepth(300);
        this.tweens.add({
            targets: circle,
            radius: 200,
            alpha: 0,
            scaleX: 8,
            scaleY: 8,
            duration: 500,
            ease: 'Cubic.easeOut',
            onComplete: () => circle.destroy()
        });

        this.cameras.main.shake(150, 0.005);
    }

    getActiveAttacker() {
        // Retornar o aliado mais próximo de um inimigo
        let best = null;
        let bestDist = Infinity;
        this.partySprites.forEach(s => {
            if (s.charData.dead) return;
            const enemy = this.getNearestEnemy(s);
            if (enemy) {
                const dist = Phaser.Math.Distance.Between(s.x, s.y, enemy.x, enemy.y);
                if (dist < bestDist) {
                    bestDist = dist;
                    best = s;
                }
            }
        });
        return best || this.partySprites.find(s => !s.charData.dead);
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
            // Perseguir
            const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, target.x, target.y);
            enemy.body.setVelocity(
                Math.cos(angle) * enemy.charData.spd * 2.5,
                Math.sin(angle) * enemy.charData.spd * 2.5
            );
        }
        else if (dist <= enemy.charData.attackRange && enemy.charData.attackCooldown <= 0) {
            // Atacar
            this.performAttack(enemy, target, 0);
            enemy.charData.attackCooldown = enemy.charData.isBoss ? 1.5 : 1.2;

            // Animação
            this.tweens.add({
                targets: enemy,
                x: enemy.x + (target.x > enemy.x ? 15 : -15),
                duration: 80,
                yoyo: true,
                ease: 'Sine.easeOut'
            });
        }
        else {
            // Se aproximar
            const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, target.x, target.y);
            enemy.body.setVelocity(
                Math.cos(angle) * enemy.charData.spd * 2,
                Math.sin(angle) * enemy.charData.spd * 2
            );
        }
    }

    // -----------------------------------------------------------------------
    // FOG SYSTEM
    // -----------------------------------------------------------------------
    updateFog(dt) {
        // Interpolar alfa da névoa
        this.fogAlpha = Phaser.Math.Linear(this.fogAlpha, this.fogTarget, dt * 2);
        this.fogOverlay.setAlpha(this.fogAlpha);

        // Mover partículas de névoa
        this.fogParticles.forEach(p => {
            p.alpha = this.fogAlpha * Phaser.Math.FloatBetween(0.3, 0.7);
            p.x += Phaser.Math.FloatBetween(-0.5, 0.5);
            p.y += Phaser.Math.FloatBetween(-0.2, 0.2);

            if (p.x < 0) p.x = 1280;
            if (p.x > 1280) p.x = 0;
            if (p.y < 150) p.y = 600;
            if (p.y > 650) p.y = 200;
        });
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

        // Tazuna
        const tzPct = Math.max(0, this.tazuna.hp / this.tazuna.maxHp);
        this.tzHpTexto.setText(`HP: ${Math.max(0, this.tazuna.hp)} / ${this.tazuna.maxHp}`);
        this.tzBarraHp.width = 100 * tzPct;
    }

    updateCharVisuals() {
        const allSprites = [...this.partySprites, this.tazunaSprite];
        this.enemyGroup.getChildren().forEach(e => { if (e.active) allSprites.push(e); });

        allSprites.forEach(sprite => {
            if (!sprite || !sprite.active) return;
            if (sprite.hpBarBg) {
                sprite.hpBarBg.setPosition(sprite.x, sprite.y - 60);
            }
            if (sprite.hpBar) {
                const pct = Math.max(0, sprite.charData.hp / sprite.charData.maxHp);
                sprite.hpBar.setPosition(sprite.x - 25, sprite.y - 60);
                sprite.hpBar.width = 50 * pct;
            }
            if (sprite.nameLabel) {
                sprite.nameLabel.setPosition(sprite.x, sprite.y - 72);
            }
        });
    }
}