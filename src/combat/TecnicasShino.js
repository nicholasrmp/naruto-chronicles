// FRENTE PERSONAGENS (Frente 4) — técnicas do Shino Aburame (2026-12-13, docs/neji_shino_kankuro_jogaveis.md §2).
// O corpo do Shino quase não mexe: quem luta são os insetos kikaichū, entidades na lista `projeteis` do dono (interface atualizar/vivo/destruir).
// Cada entidade usa a folha da Frente 1 quando existe (fx:enxame, fx:coluna_insetos, ...) e, sem ela, desenha os insetos em código (pontinhos
// escuros num Graphics). Campos de golpe (um por técnica; disparam no tique `inicio`, como as outras técnicas instantâneas):
// - `enxameShino: { velocidade 170, alcanceBusca 380, voo 150, prende 150, intervalo 20, dano 8, danoTique 4, drenaTique 5, mao [38, 59] }`
//   Enxame Kikaichū (L): voa até o inimigo mais próximo, gruda nele `prende` quadros e a cada `intervalo` tira vida (sem travar o alvo) e chakra.
// - `explosaoInsetos: { rx 72, ry 26, alturaMax 120, tempos [0, 6, 12], dano 16, danoFinal 30, empurrao 60, drena 4 }` (U): nuvem em volta do corpo.
// - `colunaInsetos: { alcance 240, atraso 10, rx 28, ry 14, dano 50, lanca 380, drena 10 }` (CJ): sobe do chão sob o inimigo à frente.
// - `armadilhaInsetos: { dx 60, duracao 600, rx 54, ry 18, intervalo 30, danoTique 4, drena 3, lentidao 0.5 }` (BJ): mancha no chão 10 s.
// - `mushiBunshin: { dx 46, duracao 480 }` (FK): clone escuro que atrai os inimigos (isca), aguenta 1 golpe e vira enxame em quem bateu.
// - `nuvemInsetos: { velocidade 70, duracao 300, rx 42, ry 18, alturaMax 110, intervalo 24, dano 7, drena 4 }` (CK): nuvem que anda.
// - `mushiDama: { velocidade 160, alcance 220, rx 30, acertos 8, intervalo 8, dano 7, danoFinal 40, lanca 300 }` (BK): esfera que envolve o alvo.
// - `infestacao: { duracao 480, intervalo 45, alcance 420, tornado 100, rx 90, dano 30, retorno 2 }` (secreto): tornado + 8 s de enxames automáticos.
// Passiva (DESIGN §4.13): inimigo infestado (tocado por inseto há menos de 4 s) que cai derrotado devolve +3 de chakra ao Shino.
import { PROF, QPS, FONTE } from '../core/constantes.js';
import { tocarFx } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

export const temTecnicaShino = (g) => !!(g.enxameShino || g.explosaoInsetos || g.colunaInsetos || g.armadilhaInsetos || g.mushiBunshin
  || g.nuvemInsetos || g.mushiDama || g.infestacao);

export function tecnicaShino(L, g) {
  if (g.enxameShino) { const c = { ...EX, ...g.enxameShino }; const m = mao(L, c.mao); L.projeteis.push(new Enxame(L, g, c, m)); }
  if (g.explosaoInsetos) L.projeteis.push(new Explosao(L, g));
  if (g.colunaInsetos) L.projeteis.push(new Coluna(L, g));
  if (g.armadilhaInsetos) {
    L.projeteis.filter((p) => p.armadilhaShino && p.vivo).forEach((p) => p.sumir());   // uma por vez: a velha some
    L.projeteis.push(new Armadilha(L, g));
  }
  if (g.mushiBunshin) {
    L.projeteis.filter((p) => p.isca && p.vivo).forEach((p) => p.estourar(null));
    L.projeteis.push(new Bunshin(L, g));
  }
  if (g.nuvemInsetos) L.projeteis.push(new Nuvem(L, g));
  if (g.mushiDama) L.projeteis.push(new MushiDama(L, g));
  if (g.infestacao) L.projeteis.push(new Infestacao(L, g));
}

// ---------- utilidades ----------
const COR_INSETO = 0x1a1c15, COR_BRILHO = 0x6f7a5a;
const mao = (L, m = [38, 59]) => ({ x: L.x + (L.olhar || 1) * m[0], y: L.y, h: (L.z || 0) + m[1] });
const dist2 = (a, x, y) => Math.hypot(a.x - x, (a.y - y) * 2);
let serie = 0;   // tags únicas de sub-evento entre entidades do mesmo golpe

/** Pontinhos de inseto em volta de (cx, cy) numa elipse rx × ry (provisório em código, sem folha). */
function insetos(gr, cx, cy, rx, ry, n, t, semente = 0, alpha = 1) {
  for (let i = 0; i < n; i++) {
    const ang = semente * 1.7 + i * 2.399 + t * (0.04 + (i % 7) * 0.012) * (i % 2 ? 1 : -1);
    const r = 0.25 + (((i * 37 + semente * 11) % 100) / 100) * 0.75;
    const px = cx + Math.cos(ang) * rx * r, py = cy + Math.sin(ang * 1.31) * ry * r;
    gr.fillStyle(i % 6 ? COR_INSETO : COR_BRILHO, alpha).fillRect(Math.round(px), Math.round(py), i % 3 ? 1 : 2, 1);
  }
}

/** Tira vida e chakra sem golpe (não trava o alvo, como o veneno) e toca a marca de dreno. Respeita o limite de 1 de vida do chefe. */
function drenar(L, a, dano, chakra, scene) {
  if (!inimigoVivo(L, a)) return;
  let d = Math.max(0, Math.round(dano * (L.def?.buffs?.danoJutsu ?? 1)));
  if (a.chefe) d = Math.min(d, Math.max(0, a.vida - 1));
  if (d > 0) a.status?.danoContinuo ? a.status.danoContinuo(d) : (a.vida = Math.max(0, a.vida - d));
  const perdeu = Math.min(a.chakra ?? 0, chakra);
  if (perdeu > 0) { a.chakra -= perdeu; a.emitirChakra?.(); L.ganharChakra?.(perdeu / 2); }
  tocarFx(scene, 'fx:drena_chakra', a.x, a.y - (a.z || 0) - 46, { depth: PROF.EFEITOS + 1 });
  marcar(L, a);
}

// Texto que sobe e some pelo relógio do jogo (tween de tempo real congela quando o jogo anda por game.step, como nas gravações).
class TextoSobe {
  constructor(scene, x, y, txt, estilo, espera = 0, dura = 40) {
    this.t = scene.add.text(x, y, txt, { ...FONTE, ...estilo }).setOrigin(0.5).setDepth(PROF.EFEITOS + 6);
    this.y0 = y; this.q = 0; this.espera = espera; this.dura = dura; this.vivo = true; this.entidade = true;
  }
  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS; const f = Math.max(0, (this.q - this.espera) / this.dura);
    this.t.setY(this.y0 - 16 * f).setAlpha(1 - f);
    if (f >= 1) this.destruir();
  }
  destruir() { this.vivo = false; this.t?.destroy(); this.t = null; }
}

// ---------- passiva: infestado derrotado dá +3 de chakra ----------
function marcar(L, a) {
  (L.shinoMarcados ??= new Map()).set(a, (L.relogio ?? 0) + 4000);
  if (!L.projeteis.some((p) => p.passivaShino && p.vivo)) L.projeteis.push(new Passiva(L));
}
class Passiva {
  constructor(L) { this.dono = L; this.vivo = true; this.entidade = true; this.passivaShino = true; }
  atualizar() {
    const L = this.dono, m = L.shinoMarcados;
    if (!m?.size) { this.vivo = false; return; }
    for (const [a, ate] of m) {
      if (a.vida <= 0 || !a.vivo) {
        m.delete(a);
        if ((L.relogio ?? 0) <= ate && L.vivo) {
          L.ganharChakra?.(3);
          L.projeteis.push(new TextoSobe(L.scene, a.x, a.y - 70, '+3 chakra', { fontSize: '9px', color: '#9fe0ff' }, 0, 40));
        }
      } else if ((L.relogio ?? 0) > ate) m.delete(a);
    }
  }
  destruir() { this.vivo = false; }
}

// Base com origem que repassa o chakra drenado pelo golpe (`drenaChakra`) ao Shino.
class BaseShino extends Base {
  constructor(L, g, padrao, chave) { super(L, g, padrao, chave); this.n = ++serie; this.gr.setDepth(PROF.EFEITOS); }
  origem(x, y) { const L = this.dono; return { ...super.origem(x, y), ganharChakra: (v) => L.ganharChakra?.(v), contarAcerto: undefined }; }
  bater(a, tag, extra, x = this.x, y = this.y) {
    const ok = golpear(this.dono, a, this.golpe(`sh${this.n}${tag}`, { fxAcerto: false, ...extra }), this.origem(x, y));
    if (ok) marcar(this.dono, a);
    return ok;
  }
  alvos(f) { const L = this.dono; return (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && (!f || f(a))); }
  folha(chave, x, y, op = {}) { const s = tocarFx(this.scene, chave, x, y, { flipX: this.olhar < 0, laco: true, ...op }); if (s) this.sprs.push(s); return s; }
}

// ---------- Enxame Kikaichū (L; também o do clone e o do secreto) ----------
const EX = { velocidade: 170, alcanceBusca: 380, voo: 150, prende: 150, intervalo: 20, dano: 8, danoTique: 4, drenaTique: 5, mao: [38, 59], escala: 1, altura: 46 };
export class Enxame extends BaseShino {
  constructor(L, g, c, pos, alvo = null) {
    super(L, g, {}, '__enxame');
    this.c = { ...EX, ...c }; this.x = pos.x; this.y = pos.y; this.h = pos.h ?? 50; this.z = 0;
    this.alvo = alvo; this.preso = false; this.qPreso = 0; this.ticks = 0; this.vx = this.olhar; this.fade = 1;
    this.spr = this.folha('fx:enxame', this.x, this.y - this.h, { escala: this.c.escala });
  }
  buscar() {
    const L = this.dono, c = this.c;
    const cand = this.alvos((a) => a.estado !== 'ko' && dist2(a, this.x, this.y) <= c.alcanceBusca);
    return cand.sort((a, b) => dist2(a, this.x, this.y) - dist2(b, this.x, this.y) + ((a.x - L.x) * this.olhar < 0 ? 200 : 0) - ((b.x - L.x) * this.olhar < 0 ? 200 : 0))[0] || null;
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, q = dt * QPS; this.q += q;
    if (!this.dono.vivo) { this.sumir(); }
    if (this.saindo) { this.fade -= q / 18; if (this.fade <= 0) { this.destruir(); return; } this.desenhar(); return; }
    if (!this.preso) {
      if (!inimigoVivo(this.dono, this.alvo)) this.alvo = this.buscar();
      const a = this.alvo;
      const tx = a ? a.x : this.x + this.olhar * 200, ty = a ? a.y : this.y, th = a ? (a.z || 0) + c.altura : this.h;
      const dx = tx - this.x, dy = ty - this.y, dh = th - this.h, d = Math.hypot(dx, dy * 1.5, dh) || 1, v = c.velocidade * dt;
      const k = Math.min(1, v / d);
      this.x += dx * k; this.y += dy * k; this.h += dh * k; if (Math.abs(dx) > 1) this.vx = Math.sign(dx);
      if (a && Math.abs(a.x - this.x) < 14 && Math.abs(a.y - this.y) < 10) {
        this.preso = true; this.bater(a, 'p', { dano: c.dano, atordoamento: 10, empurrao: 0, pausa: 2 });
      } else if (this.q >= c.voo) this.sumir();
    } else {
      const a = this.alvo;
      if (!inimigoVivo(this.dono, a) || a.estado === 'ko') { this.sumir(); return; }
      this.x = a.x; this.y = a.y; this.h = (a.z || 0) + c.altura;
      this.qPreso += q;
      while (this.qPreso >= (this.ticks + 1) * c.intervalo) { this.ticks++; drenar(this.dono, a, c.danoTique, c.drenaTique, this.scene); }
      if (this.qPreso >= c.prende) { if (c.retorno) this.dono.ganharChakra?.(c.retorno); this.sumir(); }
    }
    this.desenhar();
  }
  sumir() { this.saindo = true; }
  desenhar() {
    const sy = this.y - this.h, a = this.fade;
    if (this.spr?.active) { this.spr.setPosition(Math.round(this.x), Math.round(sy)).setFlipX(this.vx < 0).setAlpha(a).setDepth(PROF.EFEITOS); return; }
    this.gr.clear(); insetos(this.gr, this.x, sy, this.preso ? 14 : 11, this.preso ? 20 : 7, this.preso ? 34 : 26, this.q, this.n, a);
  }
}

// ---------- Explosão de Insetos (U) ----------
const EXP = { rx: 72, ry: 26, alturaMax: 120, tempos: [0, 6, 12], dano: 16, danoFinal: 30, empurrao: 60, drena: 4, duracao: 30 };
class Explosao extends BaseShino {
  constructor(L, g) {
    super(L, g, EXP, 'explosaoInsetos'); this.x = L.x; this.y = L.y; this.feitos = 0;
    this.spr = tocarFx(this.scene, 'fx:explosao_insetos', L.x, L.y - 50, { flipX: this.olhar < 0, depth: PROF.EFEITOS });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono; this.q += dt * QPS; this.x = L.x; this.y = L.y;
    while (this.feitos < c.tempos.length && this.q >= c.tempos[this.feitos]) {
      const i = this.feitos++, ult = i === c.tempos.length - 1;
      for (const a of this.alvos((a) => Math.abs(a.x - L.x) <= c.rx && Math.abs(a.y - L.y) <= c.ry && (a.z || 0) <= c.alturaMax)) {
        this.bater(a, 'e' + i, ult ? { dano: c.danoFinal, derruba: true, empurrao: c.empurrao, empurraRadial: true, lanca: 220, drenaChakra: c.drena, pausa: 5 }
          : { dano: c.dano, atordoamento: 16, empurrao: 8, drenaChakra: c.drena }, L.x, L.y);
      }
    }
    if (!this.spr) { this.gr.clear(); const t = Math.min(1, this.q / 10), f = 1 - Math.max(0, (this.q - 20) / 10); insetos(this.gr, L.x, L.y - 48, c.rx * t, 46 * t, 140, this.q, this.n, f); }
    if (this.q >= c.duracao) this.destruir();
  }
}

// ---------- Coluna de Insetos (CJ) ----------
const COL = { alcance: 240, atraso: 10, rx: 28, ry: 14, dano: 50, lanca: 380, drena: 10, duracao: 40, altura: 130 };
class Coluna extends BaseShino {
  constructor(L, g) {
    super(L, g, COL, 'colunaInsetos');
    const c = this.c, alvo = this.alvos((a) => (a.x - L.x) * this.olhar > -10 && Math.abs(a.x - L.x) <= c.alcance && Math.abs(a.y - L.y) <= 40)
      .sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0];
    this.x = alvo ? alvo.x : L.x + this.olhar * 110; this.y = alvo ? alvo.y : L.y; this.alvo = alvo; this.subiu = false;
    this.chao = this.scene.add.graphics().setDepth(PROF.LUTADORES - 1);
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c; this.q += dt * QPS;
    if (!this.subiu && this.alvo && inimigoVivo(this.dono, this.alvo) && this.q < c.atraso) { this.x += (this.alvo.x - this.x) * 0.2; this.y += (this.alvo.y - this.y) * 0.2; }
    this.chao.clear(); if (this.q < c.atraso + 20) insetos(this.chao, this.x, this.y, 10 + Math.min(this.q, c.atraso) * 2, 5 + Math.min(this.q, c.atraso) * 0.5, 50, this.q, this.n, 0.9);
    if (!this.subiu && this.q >= c.atraso) {
      this.subiu = true;
      this.spr = tocarFx(this.scene, 'fx:coluna_insetos', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 2 });
      for (const a of this.alvos((a) => Math.abs(a.x - this.x) <= c.rx && Math.abs(a.y - this.y) <= c.ry))
        this.bater(a, 'c', { dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 10, drenaChakra: c.drena, pausa: 5, tremor: 0.005 });
    }
    if (this.subiu && !this.spr) {   // provisório: coluna de pontinhos subindo e se desfazendo
      const t = this.q - c.atraso, h = Math.min(1, t / 8) * c.altura, f = 1 - Math.max(0, (t - 18) / 12);
      this.gr.clear(); for (let k = 0; k < 6; k++) insetos(this.gr, this.x, this.y - h * (k + 0.5) / 6, 12 + k * 2, h / 12, 30, this.q, this.n + k, f);
    }
    if (this.q >= c.atraso + c.duracao) this.destruir();
  }
  destruir() { super.destruir(); this.chao?.destroy(); this.chao = null; }
}

// ---------- Armadilha de insetos no chão (BJ) ----------
const ARM = { dx: 60, duracao: 600, rx: 54, ry: 18, intervalo: 30, danoTique: 4, drena: 3, lentidao: 0.5 };
class Armadilha extends BaseShino {
  constructor(L, g) {
    super(L, g, ARM, 'armadilhaInsetos'); this.armadilhaShino = true;
    this.x = L.x + this.olhar * this.c.dx; this.y = L.y; this.ticks = 0;
    this.gr.setDepth(PROF.LUTADORES - 1);
    this.spr = this.folha('fx:armadilha_insetos', this.x, this.y + 4, { ancora: 'base', depth: PROF.LUTADORES - 1 });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c; this.q += dt * QPS;
    if (this.saindo) { this.fade = (this.fade ?? 1) - dt * QPS / 20; if (this.fade <= 0) { this.destruir(); return; } }
    else if (this.q >= c.duracao || !this.dono.vivo) this.sumir();
    while (!this.saindo && this.q >= (this.ticks + 1) * c.intervalo) {
      this.ticks++;
      for (const a of this.alvos((a) => (a.z || 0) < 10 && ((a.x - this.x) / c.rx) ** 2 + ((a.y - this.y) / c.ry) ** 2 <= 1)) {
        a.status?.aplicar?.('lentidao', { duracao: (c.intervalo + 6) / QPS, valor: c.lentidao }, 'shino');
        drenar(this.dono, a, c.danoTique, c.drena, this.scene);
      }
    }
    const pisca = !this.saindo && c.duracao - this.q < 2 * QPS && Math.floor(this.q / 6) % 2 ? 0.35 : 1, al = pisca * (this.fade ?? 1);
    if (this.spr?.active) this.spr.setAlpha(al);
    else { this.gr.clear(); this.gr.fillStyle(0x2a2c1f, 0.35 * al).fillEllipse(this.x, this.y, c.rx * 2, c.ry * 2); insetos(this.gr, this.x, this.y, c.rx, c.ry, 90, this.q * 0.5, this.n, al); }
  }
  sumir() { this.saindo = true; }
}

// ---------- Mushi Bunshin (FK): clone que atrai golpes e vira enxame ----------
const BUN = { dx: 46, duracao: 480, enxame: { prende: 180, dano: 14 } };
class Bunshin extends BaseShino {
  constructor(L, g) {
    super(L, g, BUN, 'mushiBunshin');
    const s = this.scene, k = L.corpo;
    this.isca = true; this.atingivel = true; this.equipe = L.equipe; this.estado = 'parado'; this.noChao = true;
    this.x = L.x + this.olhar * this.c.dx; this.y = L.y + 6; this.z = 0;
    if (L.temSprite) {
      this.obj = s.add.sprite(this.x, this.y, k.texture.key, k.frame.name).setOrigin(k.originX, k.originY).setScale(k.scaleX, k.scaleY).setFlipX(k.flipX);
      const ch = L.resolverAnim?.('parado'); if (ch && s.anims.exists(ch)) this.obj.play({ key: ch, repeat: -1 });
      this.obj.setTint(0x6d7262);
    } else this.obj = s.add.rectangle(this.x, this.y, k.width, k.height, 0x55594b).setOrigin(0.5, 1);
    this.obj.setDepth(PROF.LUTADORES + this.y).setAlpha(0);   // aparece em 10 quadros pelo relógio do jogo (tween de tempo real some no game.step)
    insetos(this.gr, this.x, this.y - 40, 20, 40, 60, 0, this.n);
  }
  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS; const L = this.dono;
    if (!L.vivo) { this.estourar(null); return; }
    this.obj?.setAlpha(Math.min(0.95, this.q / 10));
    this.gr.clear(); if (this.q < 14) insetos(this.gr, this.x, this.y - 40, 22, 42, 70, this.q, this.n, 1 - this.q / 14);
    const perto = this.alvos((a) => Math.abs(a.x - this.x) < 160)[0];
    if (perto && this.obj.setFlipX) this.obj.setFlipX(perto.x < this.x !== !!L.def?.desenho?.olhaEsquerda);
    if (this.q >= this.c.duracao) this.estourar(null);
  }
  /** Leva 1 golpe: o golpe é consumido (sem dano no Shino) e o clone vira enxame em quem bateu. */
  receberGolpe(atacante) {
    if (!this.vivo) return false;
    this.estourar(atacante?.dono ?? atacante);
    return true;
  }
  estourar(quem) {
    if (!this.vivo) return;
    const L = this.dono;
    tocarFx(this.scene, 'fx:bunshin_insetos', this.x, this.y, { ancora: 'base', flipX: this.obj?.flipX, depth: PROF.LUTADORES + this.y + 1 });
    if (L.vivo) {
      const alvo = inimigoVivo(L, quem) ? quem : null;
      L.projeteis.push(new Enxame(L, this.g, { ...EX, ...this.c.enxame, escala: 1.2 }, { x: this.x, y: this.y, h: 46 }, alvo));
    }
    this.destruir();
  }
  destruir() { super.destruir(); this.obj?.destroy(); this.obj = null; this.isca = false; }
}

// ---------- Nuvem móvel (CK) ----------
const NUV = { velocidade: 70, duracao: 300, rx: 52, ry: 18, alturaMax: 110, intervalo: 24, dano: 7, drena: 4, mao: [39, 52], segue: true };
class Nuvem extends BaseShino {
  constructor(L, g) {
    super(L, g, NUV, 'nuvemInsetos');
    const m = mao(L, this.c.mao); this.x = m.x + this.olhar * 14; this.y = L.y; this.h = 46; this.ultimo = new Map(); this.k = 0; this.fade = 0;
    this.spr = this.folha('fx:nuvem_insetos', this.x, this.y - this.h, {});
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, q = dt * QPS; this.q += q;
    this.x += this.olhar * c.velocidade * dt;
    if (c.segue) { const a = this.alvos((a) => (a.x - this.x) * this.olhar > -20 && Math.abs(a.x - this.x) < 140).sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0]; if (a) this.y += Math.sign(a.y - this.y) * Math.min(Math.abs(a.y - this.y), 30 * dt); }
    this.fade = this.q >= c.duracao - 20 ? Math.max(0, (c.duracao - this.q) / 20) : Math.min(1, this.q / 8);
    if (this.q < c.duracao - 10) {
      for (const a of this.alvos((a) => Math.abs(a.x - this.x) <= c.rx && Math.abs(a.y - this.y) <= c.ry && (a.z || 0) <= c.alturaMax)) {
        if (this.q - (this.ultimo.get(a) ?? -999) < c.intervalo) continue;
        this.ultimo.set(a, this.q);
        this.bater(a, 'n' + (this.k++), { dano: c.dano, atordoamento: 14, empurrao: 4, drenaChakra: c.drena, pausa: 2 });
      }
    }
    if (this.spr?.active) this.spr.setPosition(Math.round(this.x), Math.round(this.y - this.h)).setAlpha(this.fade);
    else { this.gr.clear(); insetos(this.gr, this.x, this.y - this.h, c.rx, 34, 120, this.q, this.n, this.fade); }
    if (this.q >= c.duracao) this.destruir();
  }
}

// ---------- Mushi Dama (BK): esfera que envolve o alvo ----------
const DAMA = { velocidade: 160, alcance: 220, rx: 30, ry: 14, acertos: 8, intervalo: 8, dano: 7, danoFinal: 40, lanca: 360, mao: [22, 54], raio: 16 };
class MushiDama extends BaseShino {
  constructor(L, g) {
    super(L, g, DAMA, 'mushiDama');
    const m = mao(L, this.c.mao); this.x = m.x; this.y = L.y; this.h = m.h; this.x0 = this.x; this.alvo = null; this.k = 0; this.qEnv = 0; this.escala = 0.7;
    this.spr = this.folha('fx:mushi_dama', this.x, this.y - this.h, { escala: this.escala });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, q = dt * QPS; this.q += q;
    if (this.fim != null) { this.fim -= q; this.escala += dt * 2; if (this.fim <= 0) { this.destruir(); return; } this.desenhar(Math.max(0, this.fim / 12)); return; }
    if (!this.alvo) {
      this.x += this.olhar * c.velocidade * dt; this.escala = Math.min(1, this.escala + dt * 1.5);
      const a = this.alvos((a) => Math.abs(a.x - this.x) <= c.raio + 8 && Math.abs(a.y - this.y) <= c.ry && (a.z || 0) < 90)[0];
      if (a) { this.alvo = a; this.qEnv = 0; }
      else if (Math.abs(this.x - this.x0) >= c.alcance) this.fim = 12;
    } else {
      const a = this.alvo;
      if (!inimigoVivo(this.dono, a)) { this.fim = 12; return; }
      this.x += (a.x - this.x) * 0.3; this.y += (a.y - this.y) * 0.3; this.h += ((a.z || 0) + 46 - this.h) * 0.3; this.escala = 1.15;
      this.qEnv += q;
      while (this.k < c.acertos && this.qEnv >= this.k * c.intervalo) {
        const i = this.k++, ult = this.k === c.acertos;
        for (const b of this.alvos((b) => Math.abs(b.x - this.x) <= c.rx && Math.abs(b.y - this.y) <= c.ry))
          this.bater(b, 'd' + i, ult ? { dano: c.danoFinal, derruba: true, lanca: c.lanca, empurrao: 30, drenaChakra: 8, pausa: 6, tremor: 0.005 }
            : { dano: c.dano, atordoamento: c.intervalo + 10, empurrao: 0, drenaChakra: 2, pausa: 1 });
      }
      if (this.k >= c.acertos) this.fim = 14;
    }
    this.desenhar(1);
  }
  desenhar(al) {
    const sy = this.y - this.h;
    if (this.spr?.active) { this.spr.setPosition(Math.round(this.x), Math.round(sy)).setScale(this.escala).setAlpha(al); return; }
    this.gr.clear(); const r = this.c.raio * this.escala;
    this.gr.fillStyle(0x202318, 0.55 * al).fillCircle(this.x, sy, r); insetos(this.gr, this.x, sy, r * 1.2, r * 1.2, 70, this.q * 2, this.n, al);
  }
}

// ---------- Secreto: Infestação Total ----------
const INF = { duracao: 480, intervalo: 45, alcance: 420, tornado: 100, rx: 90, ry: 30, dano: 30, retorno: 2, enxame: { prende: 120, dano: 10, danoTique: 5, drenaTique: 6, velocidade: 210, alcanceBusca: 460 } };
class Infestacao extends BaseShino {
  constructor(L, g) {
    super(L, g, INF, 'infestacao'); this.saidas = 0; this.k = 0;
    this.secretoId = L.golpe?.secretoId ?? null; this.mantemEscuro = this.secretoId;   // o véu do secreto fica enquanto o tornado estiver na tela
    this.spr = this.folha('fx:infestacao', L.x, L.y + 4, { ancora: 'base', depth: PROF.LUTADORES + L.y + 3 });
    for (const a of this.alvos((a) => Math.abs(a.x - L.x) <= this.c.rx && Math.abs(a.y - L.y) <= this.c.ry))
      this.bater(a, 'i', { dano: this.c.dano, derruba: true, empurrao: 50, empurraRadial: true, lanca: 260, drenaChakra: 12, pausa: 6 }, L.x, L.y);
    L.projeteis.push(new TextoSobe(this.scene, L.x, L.y - 118, 'Infestação Total!', { fontSize: '11px', color: '#d8e6a8', stroke: '#000', strokeThickness: 3 }, 42, 36));
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono; this.q += dt * QPS;
    if (!L.vivo) { this.destruir(); return; }
    // tornado em volta do Shino nos primeiros `tornado` quadros, depois some num fade
    const ft = this.q < c.tornado ? 1 : Math.max(0, 1 - (this.q - c.tornado) / 20);
    if (ft <= 0 && this.mantemEscuro) this.mantemEscuro = null;
    if (this.spr?.active) { this.spr.setPosition(Math.round(L.x), Math.round(L.y + 4)).setAlpha(ft); if (ft <= 0) this.spr.destroy(); }
    else if (ft > 0) {   // provisório: anéis de insetos que abrem para cima (funil)
      this.gr.clear();
      for (let k = 0; k < 9; k++) {
        const y = L.y - 6 - k * 15, rx = 18 + k * 8, os = Math.sin(this.q * 0.15 + k * 0.8) * (4 + k);
        this.gr.fillStyle(0x23261b, 0.28 * ft).fillEllipse(L.x + os, y, rx * 2, 12);
        insetos(this.gr, L.x + os, y, rx, 7, 60, this.q * 2, this.n + k, ft);
      }
    }
    else this.gr.clear();
    // enxames automáticos: um a cada `intervalo`, no inimigo vivo mais perto que ainda não está infestado por um deles
    while (this.q >= 20 + this.saidas * c.intervalo && this.q < c.duracao) {
      this.saidas++;
      const ocupados = new Set(L.projeteis.filter((p) => p instanceof Enxame && p.vivo && p.preso).map((p) => p.alvo));
      const cand = this.alvos((a) => a.estado !== 'ko' && Math.abs(a.x - L.x) <= c.alcance).sort((a, b) => (ocupados.has(a) - ocupados.has(b)) || dist2(a, L.x, L.y) - dist2(b, L.x, L.y));
      if (cand[0]) { const lado = (this.k++ % 2 ? -1 : 1); L.projeteis.push(new Enxame(L, this.g, { ...EX, ...c.enxame, retorno: c.retorno }, { x: L.x + lado * 14, y: L.y, h: 60 + (this.k % 3) * 12 }, cand[0])); }
    }
    if (this.q >= c.duracao) this.destruir();
  }
}
