// ============================================================================
// NARUTO CLÁSSICO CHRONICLES — FASE 5: Arena do Exame Chunin
// Phaser 3 Scene — Duelos, Neji Hyuga e Gaara (Shukaku Parcial)
// ============================================================================

class Fase5 extends Phaser.Scene {

    constructor() {
        super({ key: 'Fase5' });
    }

    // -----------------------------------------------------------------------
    // STATE
    // -----------------------------------------------------------------------
    init(data) {
        this.wave = 0; // 0=abertura, 1=somInfiltrados, 2=neji, 3=gaara
        this.waveActive = false;
        this.waveCleared = false;
        this.storyComplete = false;

        this.party = (data && data.party) || [
            { name: 'Naruto',   hp: 1100, atk: 95,  def: 40, spd: 65, x: 200, y: 360 },
            { name: 'Sasuke',   hp: 1000, atk: 110, def: 35, spd: 78, x: 200, y: 400, mode: 'chidori' },
            { name: 'Shikamaru',hp: 850,  atk: 70,  def: 45, spd: 55, x: 200, y: 440 },
            { name: 'Rock Lee', hp: 1050, atk: 100, def: 38, spd: 85, x: 200, y: 480, mode: 'portoes' }
        ];

        this.cameraLockX = 0;
        this.fogAlpha = 0;
        this.fogTarget = 0;

        // Estado dos portões de Rock Lee
        this.leeGatesOpen = false;
        this.leeGatesTimer = 0;
    }

    // -----------------------------------------------------------------------
    // PRELOAD
    // -----------------------------------------------------------------------
    preload() {
        if (!this.textures.exists('bg_arena')) {
            this.createPlaceholderTexture('bg_arena', 2560, 720, 0x8b7355);
        }
        if (!this.textures.exists('bg_torre')) {
            this.createPlaceholderTexture('bg_torre', 2560, 720, 0x696969);
        }

        const chars = ['naruto', 'sasuke_chidori', 'shikamaru', 'rock_lee_portoes',
                        'ninja_som', 'neji', 'gaara', 'gaara_shukaku',
                        'barra_hp', 'barra_hp_bg', 'dialogo_bg',
                        'sombra', 'areia', 'chidori_fx', 'kunai'];
        for (const c of chars) {
            if (!this.textures.exists(c)) {
                const cor = this.getCorPersonagem(c);
                this.createPlaceholderTexture(c, 64, 96, cor);
            }
        }
    }

    getCorPersonagem(nome) {
        const cores = {
            naruto: 0xff8c00, sasuke_chidori: 0x1a1a6e, shikamaru: 0x2f4f4f,
            rock_lee_portoes: 0x006400, ninja_som: 0x556b2f, neji: 0xf5f5dc,
            gaara: 0xcd853f, gaara_shukaku: 0x8b4513, barra_hp: 0x22cc22,
            barra_hp_bg: 0x333333, dialogo_bg: 0x1a1a2e, sombra: 0x000000,
            areia: 0xdeb887, chidori_fx: 0x88ccff, kunai: 0x888888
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
        this.bgArena = this.add.tileSprite(0, 0, 1280, 720, 'bg_arena')
            .setOrigin(0, 0).setScrollFactor(0).setDepth(-10);
        this.bgTorre = this.add.image(this.worldWidth * 0.5, 360, 'bg_torre')
            .setDepth(-9).setAlpha(0);

        // Grupos
        this.allies = this.physics.group();
        this.enemyGroup = this.physics.group();
        this.projectiles = this.physics.group();

        // Criar personagens
        this.partySprites = [];
        this.party.forEach((p) => {
            let texKey = p.name.toLowerCase().replace(/[^a-z]/g, '_');
            if (p.mode === 'chidori') texKey = 'sasuke_chidori';
            if (p.mode === 'portoes') texKey = 'rock_lee_portoes';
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
        this.waveText.setText('FASE 5: ARENA DO EXAME CHUNIN');
        this.partySprites.forEach(s => s.body.setVelocity(0));

        this.showDialogue([
            { speaker: 'Naruto', text: 'Finalmente! A fase final do Exame Chunin!' },
            { speaker: 'Shikamaru', text: 'Que problemático... mas não temos escolha.' },
            { speaker: 'Rock Lee', text: 'Esta é a nossa chance de provar nosso valor! A juventude exige vitória!' },
            { speaker: 'Sasuke', text: 'Não importa quem apareça. Estou pronto.' },
            { speaker: 'Naruto', text: 'Vamos mostrar pra todo mundo o poder do Time 7... e do Lee também!' },
            { speaker: 'Shikamaru', text: 'Tem ninjas do Som infiltrados na arena. Cuidado com emboscadas.' }
        ], () => {
            this.wave = 1;
            this.startWave1();
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 1 — Ninjas do Som Infiltrados (6 inimigos)
    // -----------------------------------------------------------------------
    startWave1() {
        this.waveActive = true;
        this.waveCleared = false;
        this.waveText.setText('ONDA 1: Ninjas do Som Infiltrados (0/6)');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 800, 'Power2');

        this.showDialogue([
            { speaker: '???', text: 'A invasão começou! Matem os genins de Konoha!' },
            { speaker: 'Naruto', text: 'São ninjas do Som! Eles se infiltraram na arena!' },
            { speaker: 'Shikamaru', text: 'Como eu disse... emboscada. Vamos resolver isso rápido.' }
        ], () => {
            this.wave1Enemies = [];
            for (let i = 0; i < 6; i++) {
                const e = this.spawnEnemy('ninja_som', this.cameraLockX + 700 + i * 65, 380 + (i % 3) * 35, {
                    name: 'Ninja do Som',
                    hp: 450, atk: 55, def: 22, spd: 40,
                    texture: 'ninja_som'
                });
                this.wave1Enemies.push(e);
            }
            this.wave1Total = 6;
            this.wave1Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // SUB-BOSS — Neji Hyuga
    // -----------------------------------------------------------------------
    startNeji() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 2;
        this.waveText.setText('SUB-BOSS: Neji Hyuga — Gênio do Byakugan');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1000, 'Power2');

        this.showDialogue([
            { speaker: 'Neji', text: '...O destino já está decidido. Vocês não podem mudar o que são.' },
            { speaker: 'Naruto', text: 'Neji! O destino a gente muda com as próprias mãos!' },
            { speaker: 'Neji', text: 'Palavras vazias. O ramo principal sempre dominará o ramo secundário. Isso é absoluto.' },
            { speaker: 'Shikamaru', text: 'Ele é um gênio do taijutsu. O Byakugan vê tudo.' },
            { speaker: 'Rock Lee', text: 'Neji! Mostre-me o poder do clã Hyuga! Eu aceito o desafio!' },
            { speaker: 'Neji', text: 'Lee... você é esforçado, mas esforço não supera talento nato. Hakke Rokujūyon Shō!' }
        ], () => {
            this.neji = this.spawnEnemy('neji', this.cameraLockX + 800, 420, {
                name: 'Neji Hyuga',
                hp: 2800, atk: 105, def: 50, spd: 75,
                texture: 'neji', isSubBoss: true
            });

            this.time.addEvent({
                delay: 3500, loop: true,
                callback: () => this.nejiUseAbility(),
                callbackScope: this
            });
        });
    }

    nejiUseAbility() {
        if (!this.neji || this.neji.charData.dead || this.dialogueActive) return;

        const roll = Phaser.Math.Between(1, 100);

        if (roll <= 30) {
            // Hakke Rokujūyon Shō — 64 golpes (multi-hit em área)
            this.showDamageText(this.neji.x, this.neji.y - 80, 'Hakke Rokujūyon Shō!', '#f5f5dc');
            let hits = 0;
            const hitInterval = this.time.addEvent({
                delay: 100, repeat: 7,
                callback: () => {
                    hits++;
                    this.partySprites.forEach(ally => {
                        if (!ally.charData.dead && Phaser.Math.Distance.Between(this.neji.x, this.neji.y, ally.x, ally.y) < 200) {
                            this.performAttack(this.neji, ally, this.neji.charData.atk * 0.25);
                        }
                    });
                    this.cameras.main.shake(50, 0.003);
                },
                callbackScope: this
            });
        } else if (roll <= 55) {
            // Kaiten — defesa absoluta + contra-ataque
            this.showDamageText(this.neji.x, this.neji.y - 80, 'Kaiten!', '#ffffee');
            this.neji.charData.def += 20;
            this.tweens.add({
                targets: this.neji, angle: 720, duration: 600, ease: 'Cubic.easeOut',
                onComplete: () => { this.neji.angle = 0; this.neji.charData.def -= 20; }
            });
            // Dano em área durante o Kaiten
            this.partySprites.forEach(ally => {
                if (!ally.charData.dead && Phaser.Math.Distance.Between(this.neji.x, this.neji.y, ally.x, ally.y) < 150) {
                    this.performAttack(this.neji, ally, this.neji.charData.atk * 0.6);
                }
            });
        } else if (roll <= 75) {
            // Jūken — golpe preciso que reduz chakra/defesa
            const target = this.getNearestAlly(this.neji);
            if (target) {
                this.showDamageText(this.neji.x, this.neji.y - 80, 'Jūken!', '#eeddcc');
                this.performAttack(this.neji, target, this.neji.charData.atk * 1.2);
                target.charData.def = Math.max(5, target.charData.def - 8);
                this.showDamageText(target.x, target.y - 100, 'DEF -8!', '#ff8800');
            }
        } else {
            const target = this.getNearestAlly(this.neji);
            if (target) this.performAttack(this.neji, target, this.neji.charData.atk);
        }
    }

    // -----------------------------------------------------------------------
    // BOSS FINAL — Gaara (Shukaku Parcial)
    // -----------------------------------------------------------------------
    startGaara() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 3;
        this.waveText.setText('BOSS: Gaara da Areia — Shukaku Parcial');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1200, 'Power2');
        this.cameras.main.shake(600, 0.02);

        // Transição visual
        this.tweens.add({ targets: this.bgTorre, alpha: 1, duration: 2000, ease: 'Sine.easeInOut' });

        this.showDialogue([
            { speaker: 'Gaara', text: '...Eu existo apenas para matar. Essa é a minha razão de ser.' },
            { speaker: 'Naruto', text: 'Gaara! Você não precisa ser assim! Existem outras razões pra viver!' },
            { speaker: 'Gaara', text: 'Silêncio. Minha existência será validada pelo sangue de vocês.' },
            { speaker: 'Sasuke', text: 'Esse chakra... é como o de um monstro. Não é humano.' },
            { speaker: 'Shikamaru', text: 'Ele está se transformando... a areia está cobrindo ele!' },
            { speaker: 'Rock Lee', text: 'Mesmo que seja um monstro... a juventude não recua! VAMOS!' },
            { speaker: 'Gaara', text: 'MÃE... MÃE QUER SANGUE... EU VOU DAR A ELA...' }
        ], () => {
            this.gaara = this.spawnEnemy('gaara', this.cameraLockX + 800, 420, {
                name: 'Gaara',
                hp: 4000, atk: 140, def: 60, spd: 50,
                texture: 'gaara', isBoss: true
            });
            this.gaara.setScale(1.8);

            this.gaaraPhase = 1; // 1=normal, 2=shukaku parcial (<50% HP)

            this.time.addEvent({
                delay: 3000, loop: true,
                callback: () => this.gaaraUseAbility(),
                callbackScope: this
            });
        });
    }

    gaaraUseAbility() {
        if (!this.gaara || this.gaara.charData.dead || this.dialogueActive) return;

        const hpPercent = this.gaara.charData.hp / this.gaara.charData.maxHp;
        if (hpPercent < 0.5 && this.gaaraPhase === 1) {
            this.gaaraPhase = 2;
            this.showDamageText(this.gaara.x, this.gaara.y - 100, 'SHUKAKU DESPERTA!', '#8b4513');
            this.gaara.setTexture('gaara_shukaku');
            this.gaara.setScale(2.2);
            this.gaara.charData.atk += 30;
            this.cameras.main.shake(800, 0.025);
            this.showDialogue([
                { speaker: 'Gaara', text: 'MÃÃÃÃE!!! O SANGUE!!! ME DÊ SANGUE!!!' },
                { speaker: 'Naruto', text: 'GAARA!! AGUENTA FIRME! VOCÊ NÃO É UM MONSTRO!' }
            ]);
            return;
        }

        const roll = Phaser.Math.Between(1, 100);

        if (roll <= 25) {
            // Prisão de Areia (single target, imobiliza)
            const target = this.getNearestAlly(this.gaara);
            if (target) {
                this.showDamageText(this.gaara.x, this.gaara.y - 80, 'Sabaku Kyū!', '#deb887');
                this.performAttack(this.gaara, target, this.gaara.charData.atk * 0.8);
                target.charData.stunTimer = 2.0;
                this.showDamageText(target.x, target.y - 100, 'Preso na Areia!', '#cd853f');
            }
        } else if (roll <= 50) {
            // Chuva de Areia (área)
            this.showDamageText(this.gaara.x, this.gaara.y - 80, 'Sabaku Shigure!', '#cd853f');
            this.partySprites.forEach(ally => {
                if (!ally.charData.dead && Phaser.Math.Distance.Between(this.gaara.x, this.gaara.y, ally.x, ally.y) < 300) {
                    this.performAttack(this.gaara, ally, this.gaara.charData.atk * 0.5);
                }
            });
            this.cameras.main.shake(200, 0.008);
        } else if (roll <= 70 && this.gaaraPhase === 2) {
            // Fuuton: Daisandan — vento cortante (fase 2 só)
            this.showDamageText(this.gaara.x, this.gaara.y - 80, 'Fuuton: Daisandan!', '#aa8866');
            for (let i = 0; i < 4; i++) {
                const proj = this.physics.add.sprite(this.gaara.x, this.gaara.y, 'areia');
                proj.setDepth(150);
                proj.charData = { damage: 80 };
                const angle = Phaser.Math.FloatBetween(-0.5, 0.5) + Math.PI;
                proj.body.setVelocity(Math.cos(angle) * 400, Math.sin(angle) * 400);
                this.projectiles.add(proj);
                this.time.delayedCall(2500, () => { if (proj.active) proj.destroy(); });
            }
        } else {
            // Ataque normal pesado
            const target = this.getNearestAlly(this.gaara);
            if (target) this.performAttack(this.gaara, target, this.gaara.charData.atk * 1.3);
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
            this.waveText.setText(`ONDA 1: Ninjas do Som (${this.wave1Defeated}/${this.wave1Total})`);
            if (this.wave1Defeated >= this.wave1Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startNeji());
            }
        } else if (this.wave === 2) {
            if (deadEnemy === this.neji) {
                this.showDialogue([
                    { speaker: 'Neji', text: '...Impossível... meu destino... foi mudado...' },
                    { speaker: 'Naruto', text: 'O destino muda quando a gente decide mudar, Neji!' }
                ]);
                this.waveActive = false;
                this.time.delayedCall(2000, () => this.startGaara());
            }
        } else if (this.wave === 3) {
            if (deadEnemy === this.gaara) {
                this.waveActive = false;
                this.time.delayedCall(2000, () => this.triggerVictory());
            }
        }
    }

    triggerDefeat() {
        this.waveActive = false;
        this.showDialogue([
            { speaker: 'Sistema', text: 'O time foi derrotado na Arena do Exame Chunin...' },
            { speaker: 'Sistema', text: 'A vontade de fogo ainda queima. Tente novamente!' }
        ], () => {
            this.scene.restart();
        });
    }

    triggerVictory() {
        this.storyComplete = true;
        this.cameras.main.shake(500, 0.01);

        this.showDialogue([
            { speaker: 'Gaara', text: '...Por que... por que você luta tanto... Naruto...' },
            { speaker: 'Naruto', text: 'Porque eu tenho amigos! Porque alguém me reconheceu! E você também pode ter isso, Gaara!' },
            { speaker: 'Gaara', text: '...Amigos... talvez... talvez eu tenha entendido errado esse tempo todo...' },
            { speaker: 'Sasuke', text: 'Acabou. Ele não vai mais atacar.' },
            { speaker: 'Shikamaru', text: 'Que alívio... pensei que íamos morrer ali.' },
            { speaker: 'Rock Lee', text: 'QUE VITÓRIA MAGNÍFICA! A JUVENTUDE TRIUNFOU SOBRE A SOLIDÃO!' },
            { speaker: 'Naruto', text: 'Gaara... a partir de hoje, você não está mais sozinho.' },
            { speaker: 'Sistema', text: 'FASE 5 CONCLUÍDA! O Exame Chunin foi completado!' },
            { speaker: 'Sistema', text: 'NARUTO CLÁSSICO CHRONICLES — ARCO 1 COMPLETO!' }
        ], () => {
            this.cameras.main.fadeOut(3000, 0, 0, 0);
            this.time.delayedCall(3200, () => {
                // Voltar ao título ou cena final
                if (this.scene.manager.scenes.find(s => s.scene.key === 'Titulo')) {
                    this.scene.start('Titulo');
                } else {
                    this.scene.start('Fase2'); // fallback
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