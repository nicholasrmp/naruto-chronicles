// ============================================================================
// NARUTO CLÁSSICO CHRONICLES — FASE 3: A Grande Ponte Naruto
// Phaser 3 Scene — Boss Duplo Haku + Zabuza com Mecânica de Espelhos de Gelo
// ============================================================================

class Fase3 extends Phaser.Scene {

    constructor() {
        super({ key: 'Fase3' });
    }

    // -----------------------------------------------------------------------
    // STATE
    // -----------------------------------------------------------------------
    init(data) {
        this.wave = 0;                  // 0=abertura, 1=mercenarios, 2=clones, 3=bossDuplo
        this.waveActive = false;
        this.waveCleared = false;
        this.storyComplete = false;

        // Personagens jogáveis (Time 7 + Kakashi)
        this.party = (data && data.party) || [
            { name: 'Naruto',  hp: 950,  atk: 80,  def: 35, spd: 60, x: 200, y: 360, mode: 'kyuubi' },
            { name: 'Sasuke',  hp: 850,  atk: 90,  def: 30, spd: 70, x: 200, y: 400, mode: 'sharingan' },
            { name: 'Sakura',  hp: 700,  atk: 55,  def: 40, spd: 50, x: 200, y: 440 },
            { name: 'Kakashi', hp: 1400, atk: 110, def: 55, spd: 75, x: 200, y: 480 }
        ];

        // Config de câmera e ambiente
        this.cameraLockX = 0;
        this.fogAlpha = 0;
        this.fogTarget = 0.3;

        // Espelhos de gelo do Haku
        this.mirrors = [];
        this.mirrorPositions = [
            { x: 0, y: 350 }, { x: 0, y: 450 }, { x: 0, y: 380 },
            { x: 0, y: 420 }, { x: 0, y: 360 }, { x: 0, y: 460 }
        ];
        this.hakuMirrorIndex = 0;
    }

    // -----------------------------------------------------------------------
    // PRELOAD
    // -----------------------------------------------------------------------
    preload() {
        if (!this.textures.exists('bg_ponte')) {
            this.createPlaceholderTexture('bg_ponte', 2560, 720, 0x4a5568);
        }
        if (!this.textures.exists('bg_ponte_nevoa')) {
            this.createPlaceholderTexture('bg_ponte_nevoa', 2560, 720, 0x2d3748);
        }

        const chars = ['naruto_kyuubi', 'sasuke_sharingan', 'sakura', 'kakashi',
                        'mercenario_gato', 'clone_gelo', 'clone_agua', 'haku', 'zabuza',
                        'espelho_gelo', 'barra_hp', 'barra_hp_bg', 'nevoa_particula',
                        'dialogo_bg', 'projetil_gelo', 'agulha'];
        for (const c of chars) {
            if (!this.textures.exists(c)) {
                const cor = this.getCorPersonagem(c);
                this.createPlaceholderTexture(c, 64, 96, cor);
            }
        }
    }

    getCorPersonagem(nome) {
        const cores = {
            naruto_kyuubi: 0xff4500, sasuke_sharingan: 0x8b0000, sakura: 0xff69b4, kakashi: 0x808080,
            mercenario_gato: 0x6b4226, clone_gelo: 0xaaddff, clone_agua: 0x4488cc,
            haku: 0xe0f0ff, zabuza: 0x2a2a2a, espelho_gelo: 0xcceeff,
            barra_hp: 0x22cc22, barra_hp_bg: 0x333333, nevoa_particula: 0xcccccc,
            dialogo_bg: 0x1a1a2e, projetil_gelo: 0x88ccff, agulha: 0xaaccff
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
        this.bgPonte = this.add.tileSprite(0, 0, 1280, 720, 'bg_ponte')
            .setOrigin(0, 0).setScrollFactor(0).setDepth(-10);
        this.bgPonteNevoa = this.add.image(this.worldWidth * 0.5, 360, 'bg_ponte_nevoa')
            .setDepth(-9).setAlpha(0);

        // Névoa
        this.fogOverlay = this.add.rectangle(640, 360, 1280, 720, 0xaaaaaa, 0)
            .setScrollFactor(0).setDepth(900);
        this.fogParticles = [];
        for (let i = 0; i < 40; i++) {
            const p = this.add.circle(
                Phaser.Math.Between(0, this.worldWidth),
                Phaser.Math.Between(200, 600),
                Phaser.Math.Between(40, 120),
                0xffffff, 0
            ).setDepth(800).setScrollFactor(0.7);
            this.fogParticles.push(p);
        }

        // Grupos
        this.allies = this.physics.group();
        this.enemyGroup = this.physics.group();
        this.projectiles = this.physics.group();
        this.mirrorGroup = this.add.group();

        // Criar personagens
        this.partySprites = [];
        this.party.forEach((p) => {
            const texKey = p.mode === 'kyuubi' ? 'naruto_kyuubi' :
                           p.mode === 'sharingan' ? 'sasuke_sharingan' : p.name.toLowerCase();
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
        this.waveText.setText('FASE 3: A GRANDE PONTE NARUTO');
        this.partySprites.forEach(s => s.body.setVelocity(0));

        this.showDialogue([
            { speaker: 'Tazuna', text: 'Estamos na Grande Ponte... quase terminada. Mas os homens de Gatō estão por toda parte.' },
            { speaker: 'Kakashi', text: 'A névoa está mais densa que antes. Zabuza pode estar se recuperando.' },
            { speaker: 'Naruto', text: 'Deixa ele vir! Agora eu tenho o chakra da Kyuubi!' },
            { speaker: 'Sasuke', text: 'E eu despertei o Sharingan. Não seremos pegos de surpresa.' },
            { speaker: 'Sakura', text: 'Vou proteger o Tazuna-san. Podem ir!' },
            { speaker: 'Kakashi', text: 'Muito bem. Vamos limpar a ponte e garantir que o Tazuna termine seu trabalho.' }
        ], () => {
            this.wave = 1;
            this.startWave1();
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 1 — Mercenários de Gatō (6 inimigos)
    // -----------------------------------------------------------------------
    startWave1() {
        this.waveActive = true;
        this.waveCleared = false;
        this.waveText.setText('ONDA 1: Mercenários de Gatō (0/6)');

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 800, 'Power2');

        this.showDialogue([
            { speaker: '???', text: 'Ei! Tem gente na ponte! O chefe mandou eliminar qualquer intruso!' },
            { speaker: 'Naruto', text: 'São os capangas do Gatō! Vamos acabar com eles!' }
        ], () => {
            this.wave1Enemies = [];
            for (let i = 0; i < 6; i++) {
                const e = this.spawnEnemy('mercenario_gato', this.cameraLockX + 700 + i * 70, 380 + (i % 3) * 40, {
                    name: 'Mercenário de Gatō',
                    hp: 400, atk: 50, def: 18, spd: 35,
                    texture: 'mercenario_gato'
                });
                this.wave1Enemies.push(e);
            }
            this.wave1Total = 6;
            this.wave1Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // ONDA 2 — Clones de Gelo e Água (8 inimigos)
    // -----------------------------------------------------------------------
    startWave2() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 2;
        this.waveText.setText('ONDA 2: Clones de Gelo e Água (0/8)');
        this.fogTarget = 0.35;

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();

        this.showDialogue([
            { speaker: 'Kakashi', text: 'Essa névoa... e essa temperatura caindo. Não é natural.' },
            { speaker: 'Sasuke', text: 'Meu Sharingan detecta múltiplas fontes de chakra. São clones!' },
            { speaker: '???', text: '...vocês são fortes. Mas não podem vencer contra o meu jutsu.' }
        ], () => {
            this.wave2Enemies = [];
            // 4 clones de gelo
            for (let i = 0; i < 4; i++) {
                const e = this.spawnEnemy('clone_gelo', this.cameraLockX + 650 + i * 80, 370 + i * 30, {
                    name: 'Clone de Gelo',
                    hp: 250, atk: 60, def: 8, spd: 55,
                    texture: 'clone_gelo', isClone: true
                });
                e.setAlpha(0.75);
                this.wave2Enemies.push(e);
            }
            // 4 clones de água
            for (let i = 0; i < 4; i++) {
                const e = this.spawnEnemy('clone_agua', this.cameraLockX + 800 + i * 60, 400 + i * 25, {
                    name: 'Clone de Água',
                    hp: 200, atk: 55, def: 5, spd: 50,
                    texture: 'clone_agua', isClone: true
                });
                e.setAlpha(0.7);
                this.wave2Enemies.push(e);
            }
            this.wave2Total = 8;
            this.wave2Defeated = 0;
        });
    }

    // -----------------------------------------------------------------------
    // BOSS DUPLO — Haku + Zabuza
    // -----------------------------------------------------------------------
    startBossDuplo() {
        this.waveActive = true;
        this.waveCleared = false;
        this.wave = 3;
        this.waveText.setText('BOSS DUPLO: Haku e Zabuza Momochi');
        this.fogTarget = 0.5;

        this.cameraLockX = this.partySprites[0].x;
        this.cameras.main.stopFollow();
        this.cameras.main.pan(this.cameraLockX + 400, 360, 1000, 'Power2');
        this.cameras.main.shake(400, 0.012);

        // Transição visual
        this.tweens.add({ targets: this.bgPonteNevoa, alpha: 1, duration: 2000, ease: 'Sine.easeInOut' });

        this.showDialogue([
            { speaker: 'Haku', text: '...Eu não queria lutar contra vocês de novo. Mas Zabuza-sama precisa de mim.' },
            { speaker: 'Naruto', text: 'Haku! Você não precisa fazer isso! Você não é uma ferramenta!' },
            { speaker: 'Haku', text: '...Quando uma pessoa tem alguém importante para proteger, ela se torna verdadeiramente forte.' },
            { speaker: 'Zabuza', text: 'Chega de conversa fiada. Haku, use os espelhos. Eu cuido do Kakashi.' },
            { speaker: 'Kakashi', text: 'Zabuza está recuperado... e Haku também. Essa será a batalha mais difícil.' },
            { speaker: 'Sasuke', text: 'Sharingan! Vou acompanhar os movimentos dele!' },
            { speaker: 'Zabuza', text: 'Ninja Copiador... desta vez eu vou te destruir. KIRIGAKURE NO JUTSU!' }
        ], () => {
            this.fogTarget = 0.55;

            // Criar espelhos de gelo
            this.createMirrors();

            // Haku
            this.haku = this.spawnEnemy('haku', this.cameraLockX + 750, 400, {
                name: 'Haku',
                hp: 2200, atk: 85, def: 35, spd: 80,
                texture: 'haku', isBoss: true
            });

            // Zabuza
            this.zabuza = this.spawnEnemy('zabuza', this.cameraLockX + 900, 430, {
                name: 'Zabuza Momochi',
                hp: 2500, atk: 120, def: 50, spd: 60,
                texture: 'zabuza', isBoss: true
            });

            this.bossesAlive = 2;

            // Timers de habilidade
            this.hakuAbilityTimer = 0;
            this.zabuzaAbilityTimer = 0;

            this.time.addEvent({
                delay: 3500, loop: true,
                callback: () => this.hakuUseAbility(),
                callbackScope: this
            });
            this.time.addEvent({
                delay: 4500, loop: true,
                callback: () => this.zabuzaUseAbility(),
                callbackScope: this
            });
        });
    }

    // -----------------------------------------------------------------------
    // ESPELHOS DE GELO — Mecânica principal do Haku
    // -----------------------------------------------------------------------
    createMirrors() {
        const centerX = this.cameraLockX + 780;
        this.mirrorPositions.forEach((pos, i) => {
            pos.x = centerX + Phaser.Math.Between(-200, 200);
            const mirror = this.add.rectangle(pos.x, pos.y, 40, 80, 0xcceeff, 0.6)
                .setStrokeStyle(2, 0x88bbff).setDepth(90);
            this.mirrorGroup.add(mirror);
            this.mirrors.push({ sprite: mirror, x: pos.x, y: pos.y, active: true });
        });
    }

    hakuTeleportToMirror() {
        if (!this.haku || this.haku.charData.dead) return;
        const activeMirrors = this.mirrors.filter(m => m.active);
        if (activeMirrors.length === 0) return;

        // Escolher espelho diferente do atual
        let newIndex = this.hakuMirrorIndex;
        while (newIndex === this.hakuMirrorIndex && activeMirrors.length > 1) {
            newIndex = Phaser.Math.Between(0, activeMirrors.length - 1);
        }
        this.hakuMirrorIndex = newIndex;

        const target = activeMirrors[newIndex];

        // Efeito de desaparecimento
        this.tweens.add({
            targets: this.haku, alpha: 0, duration: 150,
            onComplete: () => {
                this.haku.setPosition(target.x, target.y);
                this.tweens.add({ targets: this.haku, alpha: 1, duration: 150 });
                this.showDamageText(target.x, target.y - 80, 'Espelho!', '#aaddff');
            }
        });
    }

    // -----------------------------------------------------------------------
    // HAKU ABILITIES
    // -----------------------------------------------------------------------
    hakuUseAbility() {
        if (!this.haku || this.haku.charData.dead || this.dialogueActive) return;

        const roll = Phaser.Math.Between(1, 100);

        if (roll <= 30) {
            // Teletransporte entre espelhos + ataque rápido
            this.hakuTeleportToMirror();
            this.time.delayedCall(300, () => {
                const target = this.getNearestAlly(this.haku);
                if (target) {
                    this.performAttack(this.haku, target, this.haku.charData.atk * 1.2);
                    this.fireSenbon(target);
                }
            });
        } else if (roll <= 60) {
            // Sensatsu Suishō — mil agulhas mortais (área)
            this.showDamageText(this.haku.x, this.haku.y - 80, 'Sensatsu Suishō!', '#88ccff');
            this.partySprites.forEach(ally => {
                if (!ally.charData.dead && Phaser.Math.Distance.Between(this.haku.x, this.haku.y, ally.x, ally.y) < 300) {
                    this.performAttack(this.haku, ally, this.haku.charData.atk * 0.6);
                }
            });
            this.cameras.main.shake(200, 0.008);
        } else if (roll <= 80) {
            // Makyō Hyōshō — reforço dos espelhos
            this.showDamageText(this.haku.x, this.haku.y - 80, 'Makyō Hyōshō!', '#cceeff');
            this.haku.charData.spd = Math.min(120, this.haku.charData.spd + 10);
            this.haku.charData.def += 5;
            // Brilho nos espelhos
            this.mirrors.forEach(m => {
                if (m.active) {
                    this.tweens.add({ targets: m.sprite, alpha: 1, duration: 200, yoyo: true, repeat: 2 });
                }
            });
        } else {
            // Ataque normal
            const target = this.getNearestAlly(this.haku);
            if (target) this.performAttack(this.haku, target, this.haku.charData.atk);
        }
    }

    fireSenbon(target) {
        const proj = this.physics.add.sprite(this.haku.x, this.haku.y, 'agulha');
        proj.setDepth(150);
        proj.charData = { damage: 40 };
        const angle = Phaser.Math.Angle.Between(this.haku.x, this.haku.y, target.x, target.y);
        proj.body.setVelocity(Math.cos(angle) * 400, Math.sin(angle) * 400);
        this.projectiles.add(proj);
        this.time.delayedCall(2000, () => { if (proj.active) proj.destroy(); });
    }

    // -----------------------------------------------------------------------
    // ZABUZA ABILITIES
    // -----------------------------------------------------------------------
    zabuzaUseAbility() {
        if (!this.zabuza || this.zabuza.charData.dead || this.dialogueActive) return;

        const hpPercent = this.zabuza.charData.hp / this.zabuza.charData.maxHp;
        const roll = Phaser.Math.Between(1, 100);

        if (roll <= 30) {
            // Kirigakure
            this.tweens.add({ targets: this.zabuza, alpha: 0.15, duration: 500, yoyo: true, hold: 1500 });
            this.fogTarget = hpPercent < 0.5 ? 0.7 : 0.55;
            this.showDamageText(this.zabuza.x, this.zabuza.y - 80, 'Kirigakure!', '#aaccff');
            this.time.delayedCall(2000, () => { this.fogTarget = 0.45; });
        } else if (roll <= 60) {
            // Suiryūdan
            this.fireWaterDragon();
        } else if (roll <= 80) {
            // Kubikiribōchō — ataque pesado em área
            this.showDamageText(this.zabuza.x, this.zabuza.y - 80, 'Kubikiribōchō!', '#ff4444');
            this.partySprites.forEach(ally => {
                if (!ally.charData.dead && Phaser.Math.Distance.Between(this.zabuza.x, this.zabuza.y, ally.x, ally.y) < 180) {
                    this.performAttack(this.zabuza, ally, this.zabuza.charData.atk * 1.3);
                }
            });
            this.cameras.main.shake(300, 0.015);
        } else {
            const target = this.getNearestAlly(this.zabuza);
            if (target) this.performAttack(this.zabuza, target, this.zabuza.charData.atk * 1.5);
        }
    }

    fireWaterDragon() {
        this.showDamageText(this.zabuza.x, this.zabuza.y - 80, 'Suiryūdan!', '#3399ff');
        for (let i = 0; i < 3; i++) {
            const proj = this.physics.add.sprite(this.zabuza.x - 40, this.zabuza.y - 20 + i * 30, 'projetil_gelo');
            proj.setDepth(150);
            proj.charData = { damage: 70 };
            proj.body.setVelocity(-350, Phaser.Math.Between(-50, 50));
            this.projectiles.add(proj);
            this.time.delayedCall(2500, () => { if (proj.active) proj.destroy(); });
        }
    }

    // -----------------------------------------------------------------------
    // SPAWN DE INIMIGO
    // -----------------------------------------------------------------------
    spawnEnemy(id, x, y, config) {
        const sprite = this.physics.add.sprite(x, y, config.texture);
        sprite.setCollideWorldBounds(true);
        sprite.setDepth(100);
        sprite.setScale(config.isBoss ? 1.6 : 1.1);
        sprite.setFlipX(true);

        sprite.charData = {
            name: config.name, hp: config.hp, maxHp: config.hp,
            atk: config.atk, def: config.def, spd: config.spd,
            isAlly: false, isBoss: config.isBoss || false, isClone: config.isClone || false,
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
            // Verificar derrota total
            const allDead = this.partySprites.every(s => s.charData.dead);
            if (allDead) this.triggerDefeat();
        } else {
            // Inimigo derrotado
            if (sprite.hpBarBg) sprite.hpBarBg.destroy();
            if (sprite.hpBar) sprite.hpBar.destroy();
            if (sprite.nameLabel) sprite.nameLabel.destroy();

            // Verificar progressão de onda
            this.checkWaveProgress(sprite);
        }
    }

    checkWaveProgress(deadEnemy) {
        if (this.wave === 1 && this.wave1Enemies) {
            this.wave1Defeated++;
            this.waveText.setText(`ONDA 1: Mercenários de Gatō (${this.wave1Defeated}/${this.wave1Total})`);
            if (this.wave1Defeated >= this.wave1Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startWave2());
            }
        } else if (this.wave === 2 && this.wave2Enemies) {
            this.wave2Defeated++;
            this.waveText.setText(`ONDA 2: Clones (${this.wave2Defeated}/${this.wave2Total})`);
            if (this.wave2Defeated >= this.wave2Total) {
                this.waveActive = false;
                this.time.delayedCall(1000, () => this.startBossDuplo());
            }
        } else if (this.wave === 3) {
            if (deadEnemy === this.haku) {
                this.showDialogue([
                    { speaker: 'Haku', text: '...Zabuza-sama... eu não fui útil o suficiente...' },
                    { speaker: 'Naruto', text: 'Haku!! NÃO!!' }
                ]);
                // Destruir espelhos quando Haku cai
                this.mirrors.forEach(m => {
                    if (m.sprite) {
                        this.tweens.add({ targets: m.sprite, alpha: 0, scale: 0, duration: 500, onComplete: () => m.sprite.destroy() });
                    }
                });
            }
            if (deadEnemy === this.zabuza) {
                this.showDialogue([
                    { speaker: 'Zabuza', text: '...Haku... você era mais que uma ferramenta...' },
                    { speaker: 'Zabuza', text: 'Kakashi... leve-me até ele...' },
                    { speaker: 'Kakashi', text: '...Descanse em paz, Zabuza.' }
                ]);
            }

            const hakuDead = !this.haku || this.haku.charData.dead;
            const zabuzaDead = !this.zabuza || this.zabuza.charData.dead;
            if (hakuDead && zabuzaDead) {
                this.bossesAlive = 0;
                this.waveActive = false;
                this.time.delayedCall(3000, () => this.triggerVictory());
            }
        }
    }

    triggerDefeat() {
        this.waveActive = false;
        this.showDialogue([
            { speaker: 'Sistema', text: 'O Time 7 foi derrotado... A ponte caiu nas mãos de Gatō.' },
            { speaker: 'Sistema', text: 'Mas a vontade de fogo nunca se apaga. Tente novamente!' }
        ], () => {
            this.scene.restart();
        });
    }

    triggerVictory() {
        this.storyComplete = true;
        this.fogTarget = 0;
        this.cameras.main.shake(500, 0.01);

        this.showDialogue([
            { speaker: 'Naruto', text: 'Acabou... Haku, Zabuza... vocês eram ninjas de verdade.' },
            { speaker: 'Kakashi', text: 'Eles escolheram seu próprio caminho no final. Isso é o que importa.' },
            { speaker: 'Tazuna', text: 'Vou terminar esta ponte. E vou dar o nome dela de "Grande Ponte Naruto"!' },
            { speaker: 'Naruto', text: 'EHHH?! Meu nome?! Isso é incrível, velhote!' },
            { speaker: 'Sakura', text: 'O País das Ondas vai ter esperança de novo...' },
            { speaker: 'Sasuke', text: '...Hmpf. Pelo menos a missão foi cumprida.' },
            { speaker: 'Kakashi', text: 'Muito bem, Time 7. Vamos voltar para Konoha. Temos um relatório para entregar.' },
            { speaker: 'Sistema', text: 'FASE 3 CONCLUÍDA! A Grande Ponte Naruto foi libertada!' }
        ], () => {
            this.cameras.main.fadeOut(2000, 0, 0, 0);
            this.time.delayedCall(2200, () => {
                this.scene.start('Fase4', {
                    party: this.party.map((p, i) => ({
                        ...p,
                        hp: this.partySprites[i] ? this.partySprites[i].charData.hp : p.hp
                    })),
                    fase3Complete: true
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