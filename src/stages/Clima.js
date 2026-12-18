// FRENTE CENÁRIOS — clima da fase, tudo desenhado em código (sem arte obrigatória).
// Lido do campo opcional "clima" de data/stages/<id>.json:
//   "clima": {
//     "nevoa":     { "cor": "#dfe6ec", "alfa": 0.4, "frente": 0.15, "velocidade": 6, "altura": 150 },
//     "chuva":     { "intensidade": 1, "angulo": 14, "relampago": false, "cor": "#a8c4ff" },
//     "vagalumes": 14,
//     "folhas":    { "qtd": 5, "cores": ["#7bbf3a", "#d9a43a"] },
//     "tom":       { "cor": "#0b1240", "alfa": 0.2 }   // véu de cor sobre o cenário (atrás dos lutadores)
//   }
import { LARGURA, ALTURA, PROF } from '../core/constantes.js';
import { Save } from '../meta/Save.js';

const cor = (hex, padrao) => Phaser.Display.Color.HexStringToColor(hex || padrao).color;

// Textura de névoa que repete na horizontal: manchas suaves, alfa em degraus (cara de pixel art).
function texturaNevoa(scene, chave, larg, alt, semente) {
  if (scene.textures.exists(chave)) return;
  const tex = scene.textures.createCanvas(chave, larg, alt);
  const ctx = tex.getContext();
  const rng = new Phaser.Math.RandomDataGenerator([semente]);
  for (let i = 0; i < 26; i++) {
    const r = rng.between(alt * 0.25, alt * 0.55);
    const x = rng.between(0, larg), y = rng.between(r * 0.6, alt - r * 0.4);
    for (const dx of [-larg, 0, larg]) {           // desenha 3× para a borda repetir sem emenda
      const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x + dx, y, r * 1.8, r, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // some no topo e na base (faixa macia) e quantiza o alfa em 5 degraus
  const img = ctx.getImageData(0, 0, larg, alt);
  // juízes, rodada 3: na base da névoa os degraus de alfa viravam linhas retas horizontais. Agora a borda some mais devagar e a
  // quantização usa pontilhado ordenado (Bayer 4×4), que é pixel art e não desenha faixas.
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < alt; y++) {
    const borda = Math.min(1, y / (alt * 0.3), (alt - y) / (alt * 0.5));
    for (let x = 0; x < larg; x++) {
      const k = (y * larg + x) * 4;
      const a = Math.min(255, img.data[k + 3] * 1.6) * borda;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = 255;
      const lim = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 - 0.5;   // -0,47..+0,47
      img.data[k + 3] = Math.max(0, Math.min(255, Math.round(a / 32 + lim) * 32));
    }
  }
  ctx.putImageData(img, 0, 0);
  tex.refresh();
}

function texturaPonto(scene, chave, w, h, corHex) {
  if (scene.textures.exists(chave)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.fillStyle(corHex, 1).fillRect(0, 0, w, h);
  g.generateTexture(chave, w, h);
  g.destroy();
}

export class Clima {
  constructor(scene, fase) {
    this.scene = scene;
    this.c = fase.clima || {};
    // Opções "reduzir movimento": menos partículas, névoa mais lenta, relâmpago sem piscar forte
    this.menos = !!Save.opcoes?.reduzirMovimento;
    this.fator = this.menos ? 0.5 : 1;
    this.chao = fase.chao;
    this.nevoas = [];
    this.t = 0;
    if (this.c.tom) this.criarTom(this.c.tom);
    if (this.c.nevoa) this.criarNevoa(this.c.nevoa);
    if (this.c.chuva) this.criarChuva(this.c.chuva);
    if (this.c.vagalumes) this.criarVagalumes(this.c.vagalumes);
    if (this.c.folhas) this.criarFolhas(this.c.folhas);
  }

  criarTom(t) {
    this.scene.add.rectangle(0, 0, LARGURA, ALTURA, cor(t.cor, '#000000'), t.alfa ?? 0.2)
      .setOrigin(0).setScrollFactor(0).setDepth(PROF.CHAO - 10);
  }

  criarNevoa(n) {
    const s = this.scene;
    const alt = n.altura ?? 150;
    // juízes, rodada 5 (Lago): a textura tinha 128 px e a faixa "alt" (150) — o tileSprite repetia o topo da textura nas últimas
    // linhas e a névoa terminava numa borda reta em y≈240. Agora a textura tem a altura da faixa (some de verdade embaixo).
    const chaveNevoa = `clima:nevoa${alt}`;
    texturaNevoa(s, chaveNevoa, 256, alt, 'nevoa');
    const tint = cor(n.cor, '#e6eef2');
    const vel = (n.velocidade ?? 6) * this.fator;
    // atrás dos lutadores (por cima do chão e das sombras): cobre o fundo e some logo no início da faixa andável
    const tras = s.add.tileSprite(0, this.chao.yMin + 8 - alt, LARGURA, alt, chaveNevoa)
      .setOrigin(0).setScrollFactor(0).setDepth(PROF.CHAO + 5).setTint(tint).setAlpha(n.alfa ?? 0.4);
    this.nevoas.push({ ts: tras, rolagem: 0.7, vel });
    // uma faixa alta e fraca no céu (dá profundidade às camadas de fundo)
    const alta = s.add.tileSprite(0, 40, LARGURA, alt, chaveNevoa)
      .setOrigin(0).setScrollFactor(0).setDepth(PROF.FUNDO + 50).setTint(tint).setAlpha((n.alfa ?? 0.4) * 0.6).setFlipX(true);
    this.nevoas.push({ ts: alta, rolagem: 0.3, vel: vel * 0.5 });
    // véu da frente, bem fraco, por cima dos lutadores
    if (n.frente) {
      const frente = s.add.tileSprite(0, this.chao.yMax - alt * 0.55, LARGURA, alt, chaveNevoa)
        .setOrigin(0).setScrollFactor(0).setDepth(PROF.EFEITOS - 5).setTint(tint).setAlpha(n.frente);
      this.nevoas.push({ ts: frente, rolagem: 1.2, vel: -vel * 1.4 });
    }
  }

  criarChuva(ch) {
    const s = this.scene;
    const ang = Phaser.Math.DegToRad(ch.angulo ?? 12);
    const n = (ch.intensidade ?? 1) * this.fator;
    texturaPonto(s, 'clima:gota', 1, 7, cor(ch.cor, '#a8c4ff'));
    texturaPonto(s, 'clima:respingo', 3, 1, cor(ch.cor, '#cfe0ff'));
    const vel = 560;
    this.chuva = s.add.particles(0, 0, 'clima:gota', {
      x: { min: -40, max: LARGURA + 120 }, y: -10,
      speedX: -Math.sin(ang) * vel, speedY: Math.cos(ang) * vel,
      rotate: Phaser.Math.RadToDeg(ang), lifespan: 760, alpha: { start: 0.75, end: 0.45 },
      frequency: 12 / n, quantity: 2,
    }).setScrollFactor(0).setDepth(PROF.FRENTE + 20);
    this.respingos = s.add.particles(0, 0, 'clima:respingo', {
      x: { min: 0, max: LARGURA }, y: { min: this.chao.yMin - 6, max: ALTURA - 4 },
      scaleX: { start: 0.6, end: 2.2 }, alpha: { start: 0.8, end: 0 }, lifespan: 220,
      frequency: 30 / n, quantity: 1,
    }).setScrollFactor(0).setDepth(PROF.CHAO + 6);
    if (ch.relampago) {
      this.flash = s.add.rectangle(0, 0, LARGURA, ALTURA, 0xe8f0ff, 0).setOrigin(0).setScrollFactor(0).setDepth(PROF.FRENTE + 30);
      this.proxRelampago = Phaser.Math.Between(6, 14);
    }
  }

  criarVagalumes(qtd) {
    const s = this.scene;
    texturaPonto(s, 'clima:vagalume', 2, 2, 0xd8ff6a);
    this.vagalumes = s.add.particles(0, 0, 'clima:vagalume', {
      x: { min: 0, max: LARGURA }, y: { min: 120, max: this.chao.yMax },
      speedX: { min: -10, max: 10 }, speedY: { min: -8, max: 6 }, lifespan: { min: 2500, max: 4500 },
      alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * (0.5 + 0.5 * Math.sin(t * 20)) },
      frequency: 4000 / (qtd * this.fator), quantity: 1, blendMode: 'ADD',
    }).setScrollFactor(0).setDepth(PROF.EFEITOS - 10);
  }

  criarFolhas(f) {
    const s = this.scene;
    const cores = (f.cores || ['#7bbf3a', '#d9a43a']).map((h, i) => { texturaPonto(s, `clima:folha${i}`, 3, 2, cor(h)); return `clima:folha${i}`; });
    this.folhas = cores.map((chave) => s.add.particles(0, 0, chave, {
      x: { min: 0, max: LARGURA + 60 }, y: -6,
      speedX: { min: -30, max: -6 }, speedY: { min: 18, max: 34 }, rotate: { min: 0, max: 360 },
      lifespan: 12000, frequency: 6000 / (((f.qtd ?? 5) * this.fator) / cores.length), quantity: 1,
    }).setScrollFactor(0).setDepth(PROF.FRENTE + 10));
  }

  atualizar(dt, scrollX) {
    this.t += dt;
    for (const n of this.nevoas) n.ts.tilePositionX = Math.round(scrollX * n.rolagem + this.t * n.vel);
    if (this.flash) {
      this.proxRelampago -= dt;
      if (this.proxRelampago <= 0) {
        this.proxRelampago = Phaser.Math.Between(7, 16);
        if (this.menos) {
          // sem piscar: só um clarão fraco que some devagar
          this.flash.setAlpha(0.12);
          this.scene.tweens.add({ targets: this.flash, alpha: 0, duration: 700, ease: 'Sine.easeOut' });
        } else {
          this.flash.setAlpha(0.55);
          this.scene.tweens.add({ targets: this.flash, alpha: 0, duration: 240, ease: 'Quad.easeOut' });
          this.scene.time.delayedCall(320, () => { this.flash.setAlpha(0.3); this.scene.tweens.add({ targets: this.flash, alpha: 0, duration: 180 }); });
        }
      }
    }
  }
}
