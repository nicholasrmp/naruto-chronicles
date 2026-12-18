// ============================================================================
// NARUTO CLÁSSICO CHRONICLES — FASE 4: Exame Chunin — Floresta da Morte
// Phaser 3 Scene — Armadilhas Ambientais, Trio do Som e Orochimaru Disfarçado
// ============================================================================

class Fase4 extends Phaser.Scene {

    constructor() {
        super({ key: 'Fase4' });
    }

    // -----------------------------------------------------------------------
    // STATE
    // -----------------------------------------------------------------------
    init(data) {
        this.wave = 0; // 0=abertura, 1=chuva, 2=grama, 3=trioSom, 4=orochimaru
        this.waveActive = false;
        this.waveCleared = false;
        this.storyComplete = false;

        this.party = (data && data.party) || [
            { name: 'Naruto',   hp: 1000, atk: 85,  def: 38, spd: 62, x: 200, y: 360 },
            { name: 'Sasuke',   hp: 900,  atk: 95,  def: 32, spd: 72, x: 200, y: 400 },
            { name: 'Sakura',   hp: 750,  atk: 58,  def: 42, spd: 52, x: 200, y: 440 },
            { name: 'Rock Lee', hp: 950,  atk: 88,  def: 36, spd: 78, x: 200, y: 480 }
        ];

        this.cameraLockX = 0;
        this.fogAlpha = 0;
        this.fogTarget = 0.1;

        // Armadilhas
        this.traps = [];
        this.trapCooldown = 0;
    }

    // -----------------------------------------------------------------------
    // PRELOAD
    // -----------------------------------------------------------------------
    preload() {
        if (!this.textures.exists('bg_floresta_morte')) {
            this.createPlaceholderTexture('bg_floresta_morte', 2560, 720, 0x1a3a1a);
        }
        if (!this.textures.exists('bg_floresta_profunda')) {
            this.createPlaceholderTexture('bg_floresta_profunda', 2560, 720, 0x0d260d);
        }

        const chars = ['naruto', 'sasuke', 'sakura', 'rock_lee',
                        'ninja_chuva', 'ninja_grama', 'dosu', 'zaku', 'kin',
                        'orochimaru_disfarcado', 'cobra_gigante', 'espinho',
                        'buraco', 'teia', 'barra_hp', 'barra_hp_bg',
                        'nevoa_particula', 'dialogo_bg', 'kunai', 'senbon'];
        for (const c of chars) {
            if (!this.textures.exists(c)) {
                const cor = this.getCorPersonagem(c);
                this.createPlaceholderTexture(c, 64, 96, cor);
            }
        }
    }

    getCorPersonagem(nome) {
        const cores = {
            naruto: 0xff8c00, sasuke: 0x1a1a6e, sakura: 0xff69b4, rock_lee: 0x228b22,
            ninja_chuva: 0x4a5568, ninja_grama: 0x556b2f, dosu: 0x8b7355,
            zaku: 0x6b8e23, kin: 0xcd853f, orochimaru_disfarcado: 0x9370db,
            cobra_gigante: 0x4a0e4e, espinho: 0x8b4513, buraco: 0x2f1a0e,
            teia: 0xcccccc, barra_hp: 0x22cc22, barra_hp_bg: 0x333333,
            nevoa_particula: 0x445544, dialogo_bg: 0x1a1a2e, kunai: 0x888888, senbon: 0xaaccff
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
        this.worldWidth = 3200;
        this.worldHeight = 720;
        this.groundY = 520;
        this.groundTop = 380;

        this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setSize(1280, 720);

        // Backgrounds
        this.bgFloresta = this.add.tileSprite(0, 0, 1280, 720, 'bg_floresta_morte')
            .setOrigin(0, 0).setScrollFactor(0).setDepth(-10);
        this.bgProfunda = this.add.image(this.worldWidth * 0.5, 360, 'bg_floresta_profunda')
            .setDepth(-9).setAlpha(0);

        // Névoa leve (floresta sombria)
        this.fogOverlay = this.add.rectangle(640, 360, 1280, 720, 0x223322, 0)
            .setScrollFactor(0).setDepth(900);
        this.fogParticles = [];
        for (let i = 0; i < 25; i++) {
            const p = this.add.circle(
                Phaser.Math.Between(0, this.worldWidth),
                Phaser.Math.Between(200, 600),
                Phaser.Math.Between(30, 90),
                0x445544, 0
            ).setDepth(800).setScrollFactor(0.7);
            this.fogParticles.push(p);
        }

        // Grupos
        this.allies = this.physics.group();
        this.enemyGroup = this.physics.group();
        this.projectiles = this.physics.group();
        this.trapGroup = this.add.group();

        // Criar personagens
        this.partySprites = [];
        this.party.forEach((p) => {
            const texKey = p.name.toLowerCase().replace(/[^a-z]/g, '_');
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
            attackCooldown: 0, stunTimer: 0, dead: false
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
            const nome = this.add.text(26, y + 4, p.name, {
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

        // Aviso de armadilha
        this.trapWarning = this.add.text(640, 100, '', {
            fontSize: '20px', fontFamily: 'monospace', color: '#ff4444',
            fontStyle: 'bold', stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5).setDepth(1002).setAlpha(0);
        this.hudContainer.add(this.trapWarning);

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
        this.waveText.setText('FASE 4: FLORESTA DA MORTE — ZONA 44');
        this.partySprites.forEach(s => s.body.setVelocity(0));

        this.showDialogue([
            { speaker: 'Naruto', text: 'Essa floresta é assustadora... tem algo nos observando.' },
            { speaker: 'Sasuke', text: 'É a Zona 44. A Floresta da Morte. Cobras gigantes, insetos venenosos...' },
            { speaker: 'Sakura', text: 'E outros times de ninjas tentando pegar nosso pergaminho.' },
            { speaker: 'Rock Lee', text: 'Não temam! A juventude nos protegerá! Estou pronto para qualquer desafio!' },
            { speaker: 'Sasuke', text: 'Lee, não grite. Vamos atrair atenção desnecessária.' },
            { speaker: 'Naruto', text: 'Vamos ficar juntos e cuidar uns dos outros. Se alguém aparecer, a gente resolve!' },
            { speaker: 'Sakura', text: 'Tenho um mau pressentimento... essa floresta não é só sobre o exame.' }
        ], () => {
            this.wave = 1;
            this.startWave1();
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 1 — Ninjas da Chuva (5 inimigos)
    // -----------------------------------------------------------------------
    startWave1() {
        this.waveActive = true;
        this.waveCleared = false;
        this.waveText.setText('ONDA 1: Ninjas da Chuva (0/5)');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 800, 'Power2');

        // Gerar armadilhas na área
        this.spawnTraps(this.cameraLockX + 500, this.cameraLockX + 900);

        this.showDialogue([
            { speaker: '???', text: 'Olha só... genins de Konoha perdidos na floresta.' },
            { speaker: '???', text: 'Entreguem o pergaminho e talvez deixemos vocês vivos.' },
            { speaker: 'Naruto', text: 'Nem pensar! Se querem lutar, vamos lutar!' }
        ], () => {
            this.wave1Enemies = [];
            for (let i = 0; i < 5; i++) {
                const e = this.spawnEnemy('ninja_chuva', this.cameraLockX + 700 + i * 65, 380 + (i % 3) * 35, {
                    name: 'Ninja da Chuva',
                    hp: 420, atk: 52, def: 20, spd: 38,
                    texture: 'ninja_chuva'
                });
                this.wave1Enemies.push(e);
            }
            this.wave1Total = 5;
            this.wave1Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 2 — Ninjas da Grama (6 inimigos)
    // -----------------------------------------------------------------------
    startWave2() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 2;
        this.waveText.setText('ONDA 2: Ninjas da Grama (0/6)');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();

        this.spawnTraps(this.cameraLockX + 400, this.cameraLockX + 850);

        this.showDialogue([
            { speaker: 'Sakura', text: 'Mais ninjas! Esses são da Vila da Grama!' },
            { speaker: 'Rock Lee', text: 'Deixem comigo! Taijutsu da Juventude!' },
            { speaker: 'Sasuke', text: 'Cuidado com as armadilhas no chão. Essa floresta é traiçoeira.' }
        ], () => {
            this.wave2Enemies = [];
            for (let i = 0; i < 6; i++) {
                const e = this.spawnEnemy('ninja_grama', this.cameraLockX + 650 + i * 60, 370 + (i % 3) * 40, {
                    name: 'Ninja da Grama',
                    hp: 380, atk: 48, def: 22, spd: 42,
                    texture: 'ninja_grama'
                });
                this.wave2Enemies.push(e);
            }
            this.wave2Total = 6;
            this.wave2Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 3 — Trio do Som (Dosu, Zaku, Kin)
    // -----------------------------------------------------------------------
    startTrioSom() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 3;
        this.waveText.setText('SUB-BOSS: Trio do Som');
        this.fogTarget = 0.2;

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1000, 'Power2');
        this.cameras.main.shake(300, 0.008);

        this.showDialogue([
            { speaker: '???', text: 'Hehehe... encontramos vocês.' },
            { speaker: 'Dosu', text: 'Somos o Time do Som. E temos ordens diretas... para testar o Uchiha.' },
            { speaker: 'Zaku', text: 'Orochimaru-sama quer ver o poder do Sharingan de perto.' },
            { speaker: 'Kin', text: 'Não resistam. Isso será rápido.' },
            { speaker: 'Sasuke', text: 'Orochimaru?! O que ele quer comigo?!' },
            { speaker: 'Naruto', text: 'Não importa o que ele quer! Não vamos deixar ninguém tocar no Sasuke!' },
            { speaker: 'Rock Lee', text: 'Se querem uma luta, terão uma! Pela juventude!' }
        ], () => {
            this.dosu = this.spawnEnemy('dosu', this.cameraLockX + 700, 380, {
                name: 'Dosu',
                hp: 1200, atk: 75, def: 35, spd: 50,
                texture: 'dosu', isSubBoss: true
            });
            this.zaku = this.spawnEnemy('zaku', this.cameraLockX + 800, 420, {
                name: 'Zaku',
                hp: 1100, atk: 80, def: 30, spd: 55,
                texture: 'zaku', isSubBoss: true
            });
            this.kin = this.spawnEnemy('kin', this.cameraLockX + 850, 460, {
                name: 'Kin',
                hp: 900, atk: 65, def: 28, spd: 60,
                texture: 'kin', isSubBoss: true
            });

            this.trioMembers = [this.dosu, this.zaku, this.kin];
            this.trioAlive = 3;

            // Timers de habilidade
            this.time.addEvent({
                delay: 4000, loop: true,
                callback: () => this.trioUseAbility(),
                callbackScope: this
            });
        });
    }

    trioUseAbility() {
        if (this.dialogueActive) return;

        // Dosu: onda sonora (área)
        if (this.dosu && !this.dosu.charData.dead) {
            const roll = Phaser.Math.Between(1, 100);
            if (roll <= 40) {
                this.showDamageText(this.dosu.x, this.dosu.y - 80, 'Onda Sonora!', '#aa8855');
                this.partySprites.forEach(ally => {
                    if (!ally.charData.dead && Phaser.Math.Distance.Between(this.dosu.x, this.dosu.y, ally.x, ally.y) < 250) {
                        this.performAttack(this.dosu, ally, this.dosu.charData.atk * 0.7);
                        // Chance de atordoamento
                        if (Phaser.Math.Between(1, 100) <= 30) {
                            ally.charData.stunTimer = 1.5;
                            this.showDamageText(ally.x, ally.y - 100, 'Atordoado!', '#ffff00');
                        }
                    }
                });
                this.cameras.main.shake(200, 0.006);
            }
        }

        // Zaku: lâminas de ar (projéteis)
        if (this.zaku && !this.zaku.charData.dead && Phaser.Math.Between(1, 100) <= 50) {
            this.showDamageText(this.zaku.x, this.zaku.y - 80, 'Lâminas de Ar!', '#88cc44');
            for (let i = 0; i < 3; i++) {
                const target = this.partySprites[Phaser.Math.Between(0, this.partySprites.length - 1)];
                if (target && !target.charData.dead) {
                    const proj = this.physics.add.sprite(this.zaku.x, this.zaku.y, 'kunai');
                    proj.setDepth(150);
                    proj.charData = { damage: 55 };
                    const angle = Phaser.Math.Angle.Between(this.zaku.x, this.zaku.y, target.x, target.y);
                    proj.body.setVelocity(Math.cos(angle) * 350, Math.sin(angle) * 350);
                    this.projectiles.add(proj);
                    this.time.delayedCall(2000, () => { if (proj.active) proj.destroy(); });
                }
            }
        }

        // Kin: agulhas ilusórias (single target + debuff)
        if (this.kin && !this.kin.charData.dead && Phaser.Math.Between(1, 100) <= 45) {
            const target = this.getNearestAlly(this.kin);
            if (target) {
                this.showDamageText(this.kin.x, this.kin.y - 80, 'Agulhas Ilusórias!', '#ddaa44');
                this.performAttack(this.kin, target, this.kin.charData.atk * 0.8);
                // Reduzir defesa temporariamente
                target.charData.def = Math.max(5, target.charData.def - 5);
                this.showDamageText(target.x, target.y - 100, 'DEF -5!', '#ff8800');
            }
        }
    }

    // -----------------------------------------------------------------------
    // BOSS FINAL — Orochimaru Disfarçado
    // -----------------------------------------------------------------------
    startOrochimaru() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 4;
        this.waveText.setText('BOSS: ??? — Presença Sinistra');
        this.fogTarget = 0.4;

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1200, 'Power2');
        this.cameras.main.shake(500, 0.015);

        // Transição visual
        this.tweens.add({ targets: this.bgProfunda, alpha: 1, duration: 2000, ease: 'Sine.easeInOut' });

        this.showDialogue([
            { speaker: '???', text: '...Impressionante. Vocês derrotaram meus subordinados.' },
            { speaker: 'Sasuke', text: 'Quem é você?! Essa presença de chakra... é monstruosa!' },
            { speaker: '???', text: 'Sasuke-kun... seus olhos são magníficos. O Sharingan... eu preciso dele.' },
            { speaker: 'Naruto', text: 'SASUKE, CUIDADO! Esse cara é perigoso demais!' },
            { speaker: '???', text: 'Não se preocupe, Naruto-kun. Eu só quero... dar um presente ao Sasuke.' },
            { speaker: 'Sakura', text: 'Esse chakra... é como uma serpente. Me dá arrepios!' },
            { speaker: 'Rock Lee', text: 'Não sei quem é, mas não vou deixar chegar perto do Sasuke!' },
            { speaker: '???', text: 'Que espírito admirável. Mas insuficiente.' }
        ], () => {
            this.orochimaru = this.spawnEnemy('orochimaru_disfarcado', this.cameraLockX + 800, 420, {
                name: '???',
                hp: 3500, atk: 130, def: 55, spd: 70,
                texture: 'orochimaru_disfarcado', isBoss: true
            });

            this.time.addEvent({
                delay: 3500, loop: true,
                callback: () => this.orochimaruUseAbility(),
                callbackScope: this
            });
        });
    }

    orochimaruUseAbility() {
        if (!this.orochimaru || this.orochimaru.charData.dead || this.dialogueActive) return;

        const hpPercent = this.orochimaru.charData.hp / this.orochimaru.charData.maxHp;
        const roll = Phaser.Math.Between(1, 100);

        if (roll <= 25) {
            // Invocar cobra gigante
            this.showDamageText(this.orochimaru.x, this.orochimaru.y - 80, 'Kuchiyose!', '#9944aa');
            const cobra = this.spawnEnemy('cobra_gigante', this.orochimaru.x + 100, this.orochimaru.y + 30, {
                name: 'Cobra Gigante',
                hp: 600, atk: 60, def: 25, spd: 35,
                texture: 'cobra_gigante'
            });
            cobra.setScale(1.8);
            this.cameras.main.shake(300, 0.01);
        } else if (roll <= 50) {
            // Língua de cobra (agarra e causa dano)
            const target = this.getNearestAlly(this.orochimaru);
            if (target) {
                this.showDamageText(this.orochimaru.x, this.orochimaru.y - 80, 'Língua de Cobra!', '#aa44aa');
                this.performAttack(this.orochimaru, target, this.orochimaru.charData.atk * 1.2);
                target.charData.stunTimer = 1.0;
            }
        } else if (roll <= 70) {
            // Selo Amaldiçoado (só em Sasuke, abaixo de 50% HP do boss)
            if (hpPercent < 0.5) {
                const sasuke = this.partySprites.find(s => s.charData.name === 'Sasuke' && !s.charData.dead);
                if (sasuke) {
                    this.showDamageText(this.orochimaru.x, this.orochimaru.y - 80, 'Selo Amaldiçoado!', '#660066');
                    this.performAttack(this.orochimaru, sasuke, this.orochimaru.charData.atk * 0.5);
                    this.showDamageText(sasuke.x, sasuke.y - 100, 'MARCA!', '#990099');
                    this.cameras.main.shake(400, 0.012);
                }
            } else {
                const target = this.getNearestAlly(this.orochimaru);
                if (target) this.performAttack(this.orochimaru, target, this.orochimaru.charData.atk * 1.3);
            }
        } else {
            // Ataque normal forte
            const target = this.getNearestAlly(this.orochimaru);
            if (target) this.performAttack(this.orochimaru, target, this.orochimaru.charData.atk * 1.4);
        }
    }

    // -----------------------------------------------------------------------
    // ARMADILHAS AMBIENTAIS
    // -----------------------------------------------------------------------
    spawnTraps(startX, endX) {
        const trapCount = Phaser.Math.Between(3, 6);
        for (let i = 0; i < trapCount; i++) {
            const tx = Phaser.Math.Between(startX, endX);
            const ty = Phaser.Math.Between(this.groundTop + 20, this.groundY - 20);
            const type = Phaser.Math.Between(0, 2); // 0=espinho, 1=buraco, 2=teia

            let trap;
            if (type === 0) {
                trap = this.add.rectangle(tx, ty, 40, 20, 0x8b4513, 0.5)
                    .setStrokeStyle(1, 0xaa5522).setDepth(50);
                trap.trapType = 'espinho';
                trap.trapDamage = 80;
            } else if (type === 1) {
                trap = this.add.circle(tx, ty, 25, 0x2f1a0e, 0.6)
                    .setStrokeStyle(1, 0x4a2a1a).setDepth(50);
                trap.trapType = 'buraco';
                trap.trapDamage = 50;
            } else {
                trap = this.add.circle(tx, ty, 30, 0xcccccc, 0.3)
                    .setStrokeStyle(1, 0xeeeeee).setDepth(50);
                trap.trapType = 'teia';
                trap.trapDamage = 0;
            }

            trap.triggered = false;
            this.trapGroup.add(trap);
            this.traps.push(trap);
        }
    }

    checkTraps() {
        this.partySprites.forEach(ally => {
            if (ally.charData.dead) return;
            this.traps.forEach(trap => {
                if (trap.triggered) return;
                const dist = Phaser.Math.Distance.Between(ally.x, ally.y, trap.x, trap.y);
                if (dist < 35) {
                    trap.triggered = true;
                    trap.setAlpha(0.9);

                    if (trap.trapType === 'espinho') {
                        ally.charData.hp = Math.max(0, ally.charData.hp - trap.trapDamage);
                        this.showDamageText(ally.x, ally.y - 80, `-${trap.trapDamage} Espinhos!`, '#aa5522');
                        if (ally.charData.hp <= 0) this.killCharacter(ally);
                    } else if (trap.trapType === 'buraco') {
                        ally.charData.hp = Math.max(0, ally.charData.hp - trap.trapDamage);
                        ally.charData.stunTimer = 1.0;
                        this.showDamageText(ally.x, ally.y - 80, 'Buraco!', '#4a2a1a');
                        if (ally.charData.hp <= 0) this.killCharacter(ally);
                    } else if (trap.trapType === 'teia') {
                        ally.charData.stunTimer = 2.0;
                        ally.charData.spd = Math.max(10, ally.charData.spd * 0.5);
                        this.showDamageText(ally.x, ally.y - 80, 'Preso na Teia!', '#cccccc');
                    }

                    // Aviso visual
                    this.trapWarning.setText('⚠ ARMADILHA! ⚠');
                    this.trapWarning.setAlpha(1);
                    this.tweens.add({
                        targets: this.trapWarning, alpha: 0, duration: 1500, ease: 'Cubic.easeOut'
                    });
                }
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
            this.waveText.setText(`ONDA 1: Ninjas da Chuva (${this.wave1Defeated}/${this.wave1Total})`);
            if (this.wave1Defeated >= this.wave1Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startWave2());
            }
        } else if (this.wave === 2 && this.wave2Enemies) {
            this.wave2Defeated++;
            this.waveText.setText(`ONDA 2: Ninjas da Grama (${this.wave2Defeated}/${this.wave2Total})`);
            if (this.wave2Defeated >= this.wave2Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startTrioSom());
            }
        } else if (this.wave === 3 && this.trioMembers) {
            const alive = this.trioMembers.filter(m => m && !m.charData.dead).length;
            this.trioAlive = alive;
            if (alive === 0) {
                this.waveActive = false;
                this.time.delayedCall(1500, () => this.startOrochimaru());
            }
        } else if (this.wave === 4) {
            if (deadEnemy === this.orochimaru) {
                this.waveActive = false;
                this.time.delayedCall(2000, () => this.triggerVictory());
            }
        }
    }

    triggerDefeat() {
        this.waveActive = false;
        this.showDialogue([
            { speaker: 'Sistema', text: 'O time foi derrotado na Floresta da Morte...' },
            { speaker: 'Sistema', text: 'A vontade de fogo ainda queima. Tente novamente!' }
        ], () => {
            this.scene.restart();
        });
    }

    triggerVictory() {
        this.storyComplete = true;
        this.fogTarget = 0;
        this.cameras.main.shake(500, 0.01);

        this.showDialogue([
            { speaker: '???', text: '...Magnífico. Sasuke-kun, você tem um potencial extraordinário.' },
            { speaker: '???', text: 'Nos encontraremos de novo. E quando isso acontecer... eu terei o que quero.' },
            { speaker: 'Sasuke', text: 'Quem... quem era aquele?!' },
            { speaker: 'Naruto', text: 'Não sei, mas ele era forte demais. Estamos vivos por sorte.' },
            { speaker: 'Sakura', text: 'Ele marcou o Sasuke... aquela marca no pescoço...' },
            { speaker: 'Rock Lee', text: 'Independente do que aconteceu, cumprimos nosso objetivo! A juventude venceu!' },
            { speaker: 'Sasuke', text: '...Preciso ficar mais forte. Muito mais forte.' },
            { speaker: 'Sistema', text: 'FASE 4 CONCLUÍDA! A Floresta da Morte foi sobrevivida!' }
        ], () => {
            this.cameras.main.fadeOut(2000, 0, 0, 0);
            this.time.delayedCall(2200, () => {
                this.scene.start('Fase5', {
                    party: this.party.map((p, i) => ({
                        ...p,
                        hp: this.partySprites[i] ? this.partySprites[i].charData.hp : p.hp
                    })),
                    fase4Complete: true
                });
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

        // Armadilhas
        this.checkTraps();

        this.updateHUD();
        this.updateFog(dt);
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
    // FOG
    // -----------------------------------------------------------------------
    updateFog(dt) {
        this.fogAlpha = Phaser.Math.Linear(this.fogAlpha, this.fogTarget, dt * 2);
        this.fogOverlay.setAlpha(this.fogAlpha);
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