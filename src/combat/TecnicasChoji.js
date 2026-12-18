// FRENTE PERSONAGENS (Frente 4) — técnicas do Chōji Akimichi (2026-12-13, DESIGN_v0.2 §4.11; arte da Frente 1, nota choji_arte_para_frente4.md).
// Entidades na lista `projeteis` do dono (atualizar/vivo/destruir), disparadas no tique `inicio` do golpe como as outras técnicas instantâneas.
// Campos de golpe:
// - `nikudan: { velocidade 230, duracao 180, dano 30, intervalo 20, rx 30, prof 24, lanca 300, espinhos false }` (L / FK): rola como bola
//   por até `duracao` quadros; Frente/Trás viram a bola, Cima/Baixo mudam a profundidade (o Lutador repassa a direção para `L.nikudan`),
//   Pulo (K) para. Bate em quem toca (cada alvo de novo só depois de `intervalo` q); na parede, quica e volta. `espinhos`: faísca de corte (o dano maior vem do JSON).
// - `baika: { escala 2, cresce 12, encolhe 10, fumaca "fx:fumaca_grande" }` (BK): o corpo do Chōji cresce durante o golpe (nearest, pés no chão)
//   e volta ao tamanho no fim; os golpes (2 socos e o pisão) vêm de `animTroca` + `temposAcerto` do próprio golpe.
// - `bracoGigante: { chave, de, x, y, ox 0, oy 0.57, escala 1, fps 14 }` (CJ / CK / Borboleta L e CK): folha da expansão parcial presa no ponto
//   (x à frente, y acima dos pés) desde o quadro `de` do golpe; toca uma vez e some.
// Forma: `asas: { chave, ox, oy, x, y }` na transformação (Borboleta): folha em laço atrás do corpo enquanto a forma durar (asasChoji).
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

export const temTecnicaChoji = (g) => !!(g.nikudan || g.baika || g.bracoGigante);

export function tecnicaChoji(L, g) {
  if (g.nikudan) L.projeteis.push(new Nikudan(L, g));
  if (g.baika) L.projeteis.push(new Baika(L, g));
  if (g.bracoGigante) L.projeteis.push(new BracoGigante(L, g));
}

let serie = 0;

// ---------- Nikudan Sensha (L) / Nikudan Hari Sensha (FK) ----------
const NK = { velocidade: 230, duracao: 180, dano: 30, intervalo: 20, rx: 30, prof: 24, lanca: 300, espinhos: false, empurrao: 40 };
class Nikudan extends Base {
  constructor(L, g) {
    super(L, g, NK, 'nikudan');
    this.n = ++serie; this.dx = 0; this.dy = 0; this.parar = false; this.ult = new Map(); this.acertos = 0; this.poeiraQ = 0;
    L.nikudan = this;
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, q = dt * QPS; this.q += q;
    if (!this.donoVivo() || !this.noGolpe()) { this.fim(false); return; }
    if (this.parar || this.q >= c.duracao) { this.fim(true); return; }
    // direção: Frente/Trás viram a bola (o flipX inverte o giro da tira), Cima/Baixo mudam a profundidade
    if (this.dx && Math.sign(this.dx) !== L.olhar) L.olhar = Math.sign(this.dx);
    this.olhar = L.olhar;
    const [lo, hi] = L.limitesX?.() ?? [-1e9, 1e9], ch = this.scene.chao;
    L.x += L.olhar * c.velocidade * dt;
    if (L.x <= lo + 1 || L.x >= hi - 1) { L.x = Math.max(lo + 1, Math.min(hi - 1, L.x)); L.olhar = -L.olhar; this.scene.cameras?.main?.shake?.(80, 0.004); }   // quica na parede
    L.y += this.dy * c.velocidade * 0.55 * dt;
    if (ch) L.y = Math.max(ch.yMin, Math.min(ch.yMax, L.y));
    if ((this.poeiraQ -= q) <= 0) { this.poeiraQ = 8; tocarFx(this.scene, 'fx:poeira', L.x - L.olhar * 22, L.y + 1, { ancora: 'base', depth: PROF.LUTADORES + L.y - 1, flipX: L.olhar < 0 }); }
    for (const a of (L.alvosCache || [])) {
      if (!inimigoVivo(L, a) || a.estado === 'ko' || Math.abs(a.x - L.x) > c.rx || Math.abs(a.y - L.y) > c.prof || (a.z || 0) > 60) continue;
      const u = this.ult.get(a); if (u != null && this.q - u < c.intervalo) continue;
      this.ult.set(a, this.q); this.acertos++;
      golpear(L, a, this.golpe(`niku${this.n}_${this.acertos}`, { tipoDano: 'fisico', dano: c.dano, derruba: true, lanca: c.lanca, empurrao: c.empurrao,
        pausa: 4, tremor: 0.006, fxAcerto: c.espinhos ? 'corte' : undefined }), this.origem(L.x, L.y));
    }
  }
  fim(recupera) {
    const L = this.dono;
    if (L.nikudan === this) L.nikudan = null;
    if (recupera && this.noGolpe()) {   // vai para a recuperação: desinfla
      const g = L.golpe; L.quadros = Math.max(L.quadros, g.inicio + g.ativo);
      if (L.temSprite) L.tocar(this.c.animFim || 'pouso', true);
      L.fumaca?.(L.x, L.y - 24);
    }
    this.destruir();
  }
}

// ---------- Baika no Jutsu (BK) ----------
const BK = { escala: 2, cresce: 12, encolhe: 10, fumaca: 'fx:fumaca_grande' };
class Baika extends Base {
  constructor(L, g) {
    super(L, g, BK, 'baika');
    this.base = L.def.desenho?.escala ?? 1;
    this.fumaca(L);
  }
  fumaca(L) { if (!tocarFx(this.scene, this.c.fumaca, L.x, L.y + 2, { ancora: 'base', depth: PROF.EFEITOS })) L.fumaca?.(L.x, L.y - 40); }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, g = L.golpe; this.q += dt * QPS;
    if (!this.donoVivo() || !this.noGolpe()) { this.fim(); return; }
    const total = g.inicio + g.ativo + g.recuperacao, falta = total - L.quadros;
    let f = Math.min(1, this.q / c.cresce);
    if (falta <= c.encolhe) { if (!this.saiu) { this.saiu = true; this.fumaca(L); } f = Math.max(0, falta / c.encolhe); }
    if (L.corpo?.active) L.corpo.setScale(this.base * (1 + (c.escala - 1) * f));
  }
  fim() { const L = this.dono; if (L.corpo?.active) L.corpo.setScale(this.base); this.destruir(); }
  destruir() { const L = this.dono; if (L.corpo?.active) L.corpo.setScale(this.base); super.destruir(); }
}

// ---------- braço/punho gigante preso na mão ----------
const BG = { chave: 'fx:choji_punho_gigante', de: 0, x: 60, y: 54, ox: 0, oy: 0.57, escala: 1, fps: 14 };
class BracoGigante extends Base {
  constructor(L, g) { super(L, g, BG, 'bracoGigante'); this.spr = null; }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c; this.q += dt * QPS;
    if (!this.donoVivo() || !this.noGolpe()) { this.destruir(); return; }
    if (L.quadros < c.de) return;
    if (!this.spr) {
      if (!this.scene.textures.exists(c.chave)) { this.destruir(); return; }
      this.spr = this.scene.add.sprite(0, 0, c.chave, 0); this.sprs.push(this.spr); this.q0 = this.q;
    }
    const n = this.spr.texture.frameTotal - 1, qd = Math.floor((this.q - this.q0) / (QPS / c.fps));
    if (qd >= n) { this.destruir(); return; }
    const o = L.olhar || 1;
    this.spr.setFrame(qd).setOrigin(o > 0 ? c.ox : 1 - c.ox, c.oy).setFlipX(o < 0).setScale(c.escala)
      .setPosition(Math.round(L.x + o * c.x), Math.round(L.y - L.z - c.y)).setDepth(PROF.LUTADORES + L.y + 1);
  }
}

// ---------- asas da forma Borboleta (e efeitos da entrada) ----------
// `forma.asas: { chave, ox 0.917, oy 0.635, x -4, y 56, de 75, cresce 10, encolhe 12 }`: atrás do corpo, presas nas costas.
// Na entrada (estado 'transicao' da forma) ficam escondidas até o quadro `de` e crescem em `cresce` quadros; no fim da forma encolhem
// em `encolhe` quadros (enquanto toca a `animSaida`). `forma.fxEntradaQuadros: [{ chave, quadro, escala? }]`: folhas tocadas nos pés
// nesses quadros da entrada (explosões de chakra azul da Borboleta).
export function asasChoji(L, yTela) {
  const f = L.forma, naForma = !!f?.asas;
  if (naForma) L.asasUlt = f.asas;
  const a = L.asasUlt, entrada = !!f && L.estado === 'transicao';
  if (entrada && f.fxEntradaQuadros) {
    L.fxEntFeitos ??= new Set();
    for (const [i, e] of f.fxEntradaQuadros.entries()) if (L.quadros >= e.quadro && !L.fxEntFeitos.has(i)) {
      L.fxEntFeitos.add(i); tocarFx(L.scene, e.chave, L.x, L.y + 2, { ancora: 'base', escala: e.escala ?? 1, depth: PROF.LUTADORES + L.y + 0.4 });
    }
  } else if (L.fxEntFeitos) L.fxEntFeitos = null;
  if (!naForma && !L.asasSpr) return;   // forma sem asas soltas (Borboleta: as asas vêm desenhadas nas tiras borboleta_*)
  const apaga = () => { L.asasSpr?.destroy(); L.asasSpr = null; L.asasFimIni = null; if (!naForma) L.asasUlt = null; };
  if (!a || L.estado === 'ko' || !L.scene.textures.exists(a.chave)) return apaga();
  let esc = 1;
  if (naForma) {
    L.asasFimIni = null;
    if (entrada) esc = L.quadros < (a.de ?? 0) ? 0 : Math.min(1, (L.quadros - (a.de ?? 0)) / (a.cresce ?? 10));
  } else {
    if (!L.asasSpr) return;
    L.asasFimIni ??= L.relogio;
    esc = 1 - (L.relogio - L.asasFimIni) / (a.encolhe ?? 12);
    if (esc <= 0) return apaga();
  }
  if (!L.asasSpr) L.asasSpr = tocarFx(L.scene, a.chave, L.x, yTela, { laco: true });
  const s = L.asasSpr; if (!s) return;
  const o = L.olhar || 1;
  s.setOrigin(o > 0 ? a.ox ?? 0.917 : 1 - (a.ox ?? 0.917), a.oy ?? 0.635).setFlipX(o < 0).setScale(Math.max(0.01, esc))
    .setPosition(Math.round(L.x + o * (a.x ?? -4)), Math.round(yTela - (a.y ?? 56))).setDepth(PROF.LUTADORES + L.y - 0.6)
    .setVisible(esc > 0 && L.corpo?.visible !== false);
}

// ---------- aura de chakra da Borboleta ----------
// `forma.auraChakra: { cor, clara }`: línguas de chakra azul tremulando em volta do corpo, ATRÁS dele (só a borda aparece; não esconde o boneco).
// Fora da entrada (a entrada tem as labaredas e as explosões), some no KO e quando a forma acaba.
const LINGUAS = [[-17, 0.62, 0], [-10, 0.92, 1.7], [-3, 1.04, 3.1], [4, 1, 4.4], [11, 0.9, 5.9], [18, 0.6, 7.3]];
export function auraChakraChoji(L, yTela) {
  const a = L.forma?.auraChakra;
  if (!a || L.estado === 'transicao' || L.estado === 'ko' || L.corpo?.visible === false) { L.auraChk?.clear(); if (!a) { L.auraChk?.destroy(); L.auraChk = null; } return; }
  const g = (L.auraChk ??= L.scene.add.graphics()).clear().setDepth(PROF.LUTADORES + L.y - 0.55);
  const cor = Phaser.Display.Color.HexStringToColor(a.cor || '#5ab4ff').color, clara = Phaser.Display.Color.HexStringToColor(a.clara || '#cfeaff').color;
  const alt = (L.def.desenho?.alturaCabeca ?? 90) + 8, cx = Math.round(L.x - (L.olhar || 1) * 2), pe = Math.round(yTela), t = L.relogio * 0.32;
  for (const [dx, esc, fase] of LINGUAS) {
    const h = alt * esc * (0.86 + 0.14 * Math.sin(t + fase));
    for (let k = 0; k < h; k += 2) {
      const f = k / h, x = cx + dx * (1 + 0.25 * Math.sin(f * Math.PI)) + Math.sin(f * 5 + t * 1.6 + fase) * 2.5;
      const larg = Math.max(2, Math.round(9 * Math.sin(Math.min(1, f * 3) * Math.PI / 2) * (1 - f) ** 0.7));
      g.fillStyle(cor, 0.42).fillRect(Math.round(x - larg / 2 - 2), pe - k, larg + 4, 2);
      if (larg > 4) g.fillStyle(clara, 0.5).fillRect(Math.round(x - larg / 2), pe - k, larg, 2);
    }
  }
}
