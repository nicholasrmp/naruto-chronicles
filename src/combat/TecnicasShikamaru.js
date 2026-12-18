// FRENTE PERSONAGENS (Frente 4) — técnicas de sombra do Shikamaru Nara (2026-12-13, DESIGN_v0.2 §4.10; arte da Frente 1, nota shikamaru_arte_para_frente4.md).
// Entidades na lista `projeteis` do dono (atualizar/vivo/destruir), disparadas no tique `inicio` do golpe como as outras técnicas instantâneas.
// Status próprio `sombra` (Status.js): preso como o amarrado, imunidade curta. Buffs da Concentração lidos aqui: `alcanceSombra`, `duracaoSombra`.
// Campos de golpe:
// - `kagemane: { alcance 240, velocidade 9, duracao 5, max 1, ramos false, dano 6, y 0 }`: a sombra corre pelo chão (fx:shikamaru_sombra_linha, origem 0,1
//   nos pés) até o inimigo mais perto à frente (`max` alvos; com `ramos` uma linha por alvo, até 5, saindo uma após a outra). Quem é tocado fica `sombra`
//   por `duracao` s, com a poça (fx:shikamaru_sombra_poca) nos pés e a linha esticada até o Shikamaru. Se o Shikamaru cair/levar dano forte, solta.
// - `armadilhaSombra: { dx 70, duracao 15, prende 3, max 3, rx 26, ry 10, dano 10, altura 60, voo 18 }`: a blusa-paraquedas paira sobre a poça; o 1º inimigo que pisa fica preso `prende` s.
// - `kubiShibari: { alcance 260, dano 9, tiques [18, 22, 26, 30], danoFinal 40, bonusPreso 1.3, lanca 260 }`: mãos de sombra sobem nos pés do
//   inimigo mais perto (prefere quem está preso) e apertam o pescoço: dano contínuo e queda; +30% se o alvo estava preso.
// - `troncoExplosivo: { atraso 60, rx 52, ry 22, dano 45, alcance 220, atras 34 }`: deixa um tronco no lugar (fumaça), reaparece atrás do inimigo
//   mais perto à frente (sem inimigo: 90 px atrás) e o tronco explode `atraso` quadros depois.
// - `xequeMate: { dx 130, rx 170, ry 60, puxa [64, 250], explode 300, fim 370, dano 14, danoFinal 130, lanca 420 }` (secreto): a rede de sombra
//   (fx:shikamaru_xeque_mate v2, 12 quadros controlados aqui) toma o chão; quem está na área fica preso e é arrastado ao centro, onde as mãos
//   de sombra enfiam os papéis-bomba; explode no q10.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

export const temTecnicaShikamaru = (g) => !!(g.kagemane || g.armadilhaSombra || g.kubiShibari || g.troncoExplosivo || g.xequeMate);

export function tecnicaShikamaru(L, g) {
  if (g.kagemane) L.projeteis.push(new Kagemane(L, g));
  if (g.armadilhaSombra) {
    const vivas = L.projeteis.filter((p) => p.armadilhaSombra && p.vivo);
    const max = g.armadilhaSombra.max ?? 3;
    while (vivas.length >= max) vivas.shift().destruir();   // máximo de 3: a mais velha some
    L.projeteis.push(new Armadilha(L, g));
  }
  if (g.kubiShibari) L.projeteis.push(new KubiShibari(L, g));
  if (g.troncoExplosivo) L.projeteis.push(new Tronco(L, g));
  if (g.xequeMate) L.projeteis.push(new XequeMate(L, g));
}

// ---------- utilidades ----------
let serie = 0;
const buff = (L, k) => L.def?.buffs?.[k] ?? 1;
const LINHA = 'fx:shikamaru_sombra_linha', POCA = 'fx:shikamaru_sombra_poca', LARG_LINHA = 190;
const QUEDA = ['dano', 'caido', 'lancado', 'voando', 'ko', 'arremessado', 'agarrado', 'preso'];

/** Prende `a` na sombra por `seg` s (status `sombra`). Devolve true se prendeu. */
function prender(L, a, seg, semControle = false) {
  return !!a.status?.aplicar('sombra', { duracao: seg * buff(L, 'duracaoSombra'), semControle }, L.indice);
}
const soltar = (a) => { if (a?.status?.tem('sombra')) a.status.remover('sombra'); };

class BaseSh extends Base {
  constructor(L, g, padrao, chave) { super(L, g, padrao, chave); this.n = ++serie; this.gr.setDepth(PROF.LUTADORES - 1); }
  bater(a, tag, extra, x = this.x, y = this.y) {
    return golpear(this.dono, a, this.golpe(`nara${this.n}${tag}`, { fxAcerto: false, ...extra }), this.origem(x, y));
  }
  alvos(f) { const L = this.dono; return (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && a.estado !== 'ko' && (!f || f(a))); }
  sprite(chave, x, y, quadro = 0) {
    const s = this.scene;
    if (!s.textures.exists(chave)) return null;
    const sp = s.add.sprite(x, y, chave, quadro); this.sprs.push(sp); return sp;
  }
}

/** Linha de sombra de (x0,y0) até (x1,y1) no chão: folha esticada e girada (sem a folha, faixa escura em código). `len` corta o comprimento. */
function desenharLinha(ent, sp, x0, y0, x1, y1, len = null, quadro = 5) {
  const dx = x1 - x0, dy = (y1 - y0), tot = Math.hypot(dx, dy) || 1, l = Math.min(len ?? tot, tot);
  const dir = dx < 0 ? -1 : 1, fi = Math.atan2(dy, Math.abs(dx) || 0.001);
  if (sp?.active) {
    sp.setFrame(quadro).setOrigin(0, 1).setPosition(Math.round(x0), Math.round(y0) + 2).setDepth(PROF.LUTADORES - 1).setVisible(true);
    const w = Math.min(l, LARG_LINHA);
    sp.setCrop(0, 0, Math.max(1, w), 16).setScale(dir * Math.max(1, l / LARG_LINHA), 1).setRotation(dir * fi);
    return;
  }
  const g = ent.gr; if (!g) return;
  const ex = x0 + (dx / tot) * l, ey = y0 + (dy / tot) * l;
  g.lineStyle(5, 0x14121c, 0.85).lineBetween(x0, y0, ex, ey);
  g.lineStyle(1, 0x3a3456, 0.9).lineBetween(x0, y0 - 2, ex, ey - 2);
}

// ---------- Kagemane / Ramificação ----------
// Uma fx:shikamaru_sombra_linha por alvo, saindo dos pés e girada até ele (ajuste do usuário em 2026-12-13: a folha de ramos esticada virava mancha).
// Com `ramos`, cada ramo sai `atrasoRamo` quadros depois do anterior.
const KG = { alcance: 240, velocidade: 9, duracao: 5, max: 1, ramos: false, dano: 6, prof: 40, atrasoRamo: 4 };
class Kagemane extends BaseSh {
  constructor(L, g) {
    super(L, g, KG, 'kagemane');
    const c = this.c, alc = c.alcance * buff(L, 'alcanceSombra');
    this.alc = alc; this.x = L.x; this.y = L.y; this.len = 0; this.fase = 'cresce';
    const cand = this.alvos((a) => (a.x - L.x) * this.olhar > -8 && Math.abs(a.x - L.x) <= alc && Math.abs(a.y - L.y) <= c.prof * (c.ramos ? 1.5 : 1))
      .sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x));
    this.alvosK = cand.slice(0, c.max).map((a, i) => ({ a, linha: this.sprite(LINHA, L.x, L.y, 0), poca: null, preso: false, atraso: c.ramos ? i * c.atrasoRamo : 0 }));
    this.presos = [];
    if (!this.alvosK.length) this.linha0 = this.sprite(LINHA, L.x, L.y, 0);
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, q = dt * QPS; this.q += q;
    if (this.gr) this.gr.clear();
    if (!this.donoVivo() || QUEDA.includes(L.estado) && this.fase !== 'cresce') { this.fim(); return; }
    if (this.fase === 'cresce') {
      if (!this.noGolpe() && this.q > 2) { this.fim(); return; }   // interrompido antes de chegar
      const v = c.velocidade * (this.alc / c.alcance);
      this.len += v * q;
      let chegou = 0;
      for (const k of this.alvosK) {
        if (k.preso) { chegou++; continue; }
        if (!inimigoVivo(L, k.a)) { chegou++; k.linha?.setVisible(false); continue; }
        const lk = this.len - k.atraso * v, quadro = Math.max(0, Math.min(5, Math.floor((this.q - k.atraso) / 4)));
        if (lk <= 0) { k.linha?.setVisible(false); continue; }
        if (lk >= Math.hypot(k.a.x - L.x, k.a.y - L.y) - 6) {
          k.preso = true; chegou++;
          this.bater(k.a, 'k' + this.alvosK.indexOf(k), { dano: c.dano, empurrao: 0, atordoamento: 6, pausa: 3 });
          if (prender(L, k.a, c.duracao)) {
            k.poca = tocarFx(this.scene, POCA, k.a.x, k.a.y + 1, { laco: true, ancora: 'base', depth: PROF.LUTADORES - 1 }); if (k.poca) this.sprs.push(k.poca);
            this.presos.push(k);
            desenharLinha(this, k.linha, L.x, L.y, k.a.x, k.a.y);
          } else k.linha?.setVisible(false);
        } else desenharLinha(this, k.linha, L.x, L.y, k.a.x, k.a.y, lk, quadro);
      }
      if (this.linha0) desenharLinha(this, this.linha0, L.x, L.y, L.x + this.olhar * this.alc, L.y, this.len, Math.min(5, Math.floor(this.q / 4)));
      const maxAtraso = this.alvosK.reduce((m, k) => Math.max(m, k.atraso), 0);
      if (chegou === this.alvosK.length && this.alvosK.length || this.len >= this.alc + maxAtraso * v) {
        for (const k of this.alvosK) if (!this.presos.includes(k)) k.linha?.setVisible(false);
        this.fase = this.presos.length ? 'segura' : 'some'; this.q2 = 0;
      }
    } else if (this.fase === 'segura') {
      this.presos = this.presos.filter((k) => {
        const ok = inimigoVivo(L, k.a) && k.a.status?.tem('sombra');
        if (!ok) { k.linha?.destroy(); k.poca?.destroy(); }
        return ok;
      });
      if (!this.presos.length) { this.fim(); return; }
      for (const k of this.presos) {
        desenharLinha(this, k.linha, L.x, L.y, k.a.x, k.a.y);
        k.poca?.setPosition(Math.round(k.a.x), Math.round(k.a.y + 1));
      }
    } else { this.q2 += q; if (this.q2 > 8) this.fim(); else desenharLinha(this, this.linha0, L.x, L.y, L.x + this.olhar * this.alc, L.y, this.len * (1 - this.q2 / 8)); }
  }
  fim() { for (const k of this.presos || []) soltar(k.a); this.presos = []; this.destruir(); }
}

// ---------- Armadilha de sombra (BJ) ----------
// Como no anime (final do Exame Chūnin): a blusa amarrada numa kunai voa da mão e fica pairando como paraquedas (fx:shikamaru_paraquedas,
// q0–q2 abre uma vez, laço q3–q7); a sombra dela no chão (fx:shikamaru_sombra_poca) é a armadilha. Ao prender ou ao acabar, a blusa cai e some.
const AR = { dx: 70, duracao: 15, prende: 3, max: 3, rx: 26, ry: 10, dano: 10, altura: 60, voo: 18 };
const PARA = 'fx:shikamaru_paraquedas';
class Armadilha extends BaseSh {
  constructor(L, g) {
    super(L, g, AR, 'armadilhaSombra');
    this.armadilhaSombra = true;
    const [lo, hi] = L.limitesX?.() ?? [-1e9, 1e9];
    this.x = Math.max(lo, Math.min(hi, L.x + this.olhar * this.c.dx)); this.y = L.y;
    this.x0 = L.x + this.olhar * 18; this.z0 = 50;   // sai da mão do arremesso
    this.blusa = this.sprite(PARA, this.x0, this.y - this.z0, 0);
    if (this.blusa) this.blusa.setOrigin(0.5, 0.5).setFlipX(this.olhar < 0).setDepth(PROF.LUTADORES + this.y + 2);
    this.spr = null; this.vida = this.c.duracao * QPS; this.preso = null; this.caindo = null;
  }
  poe() {   // a sombra aparece quando a blusa chega
    if (this.spr || !this.vivo) return;
    this.spr = tocarFx(this.scene, POCA, this.x, this.y + 1, { laco: true, ancora: 'base', depth: PROF.LUTADORES - 1 });
    if (this.spr) this.sprs.push(this.spr);
  }
  blusaPos() {
    const c = this.c, q = this.q, b = this.blusa; if (!b?.active) return;
    if (this.caindo != null) {   // cai e some
      const t = Math.min(1, (q - this.caindo) / 24);
      b.setPosition(Math.round(b.x), Math.round(this.y - c.altura * (1 - t) - 4)).setAlpha(1 - t);
      return;
    }
    let x, z;
    if (q < c.voo) { const t = q / c.voo; x = this.x0 + (this.x - this.x0) * t; z = this.z0 + (c.altura + 8 - this.z0) * t + Math.sin(t * Math.PI) * 18; }
    else { x = this.x + Math.sin((q - c.voo) / 22) * 3; z = c.altura + Math.sin((q - c.voo) / 15) * 3; }
    const f = q < 22 ? Math.min(2, Math.floor(q / 7.5)) : 3 + Math.floor((q - 22) / 7.5) % 5;
    b.setFrame(f).setPosition(Math.round(x), Math.round(this.y - z));
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, q = dt * QPS; this.q += q;
    if (this.q >= c.voo) this.poe();
    this.blusaPos();
    if (this.caindo != null && this.q - this.caindo > 24) { this.blusa?.destroy(); this.blusa = null; }
    if (this.preso) {   // segura quem pisou e some quando a sombra solta
      if (!inimigoVivo(this.dono, this.preso) || !this.preso.status?.tem('sombra')) { this.destruir(); return; }
      this.spr?.setPosition(Math.round(this.preso.x), Math.round(this.preso.y + 1));
      return;
    }
    if (this.q >= this.vida) { this.destruir(); return; }
    if (this.q >= c.voo) {
      const a = this.alvos((a) => Math.abs(a.x - this.x) <= c.rx && Math.abs(a.y - this.y) <= c.ry && (a.z || 0) < 8)[0];
      if (a) {
        this.bater(a, 'a', { dano: c.dano, empurrao: 0, atordoamento: 6, pausa: 3 });
        if (prender(this.dono, a, c.prende)) { this.preso = a; this.caindo = this.q; } else this.destruir();
      }
    }
    if (!this.spr && this.q >= c.voo && this.gr) { this.gr.clear(); this.gr.fillStyle(0x14121c, 0.7).fillEllipse(this.x, this.y + 1, c.rx * 2, c.ry); }
    else this.spr?.setAlpha(this.q > this.vida - 60 ? 0.4 + 0.6 * Math.abs(Math.sin(this.q / 5)) : 1);
    if (this.q > this.vida - 24 && this.caindo == null) this.caindo = this.q;
  }
}

// ---------- Kage Kubi Shibari (BK) ----------
const KB = { alcance: 260, dano: 9, tiques: [18, 22, 26, 30], danoFinal: 40, bonusPreso: 1.3, lanca: 260, prof: 40 };
class KubiShibari extends BaseSh {
  constructor(L, g) {
    super(L, g, KB, 'kubiShibari');
    const c = this.c, alc = c.alcance * buff(L, 'alcanceSombra');
    const cand = this.alvos((a) => Math.abs(a.x - L.x) <= alc && Math.abs(a.y - L.y) <= c.prof);
    const dist = (a) => Math.abs(a.x - L.x) - (a.status?.tem('sombra') ? 1000 : 0) + ((a.x - L.x) * this.olhar < 0 ? 300 : 0);
    this.alvo = cand.sort((a, b) => dist(a) - dist(b))[0] || null;
    this.estavaPreso = !!this.alvo?.status?.tem('sombra');
    this.feitos = 0; this.x = this.alvo?.x ?? L.x + this.olhar * 90; this.y = this.alvo?.y ?? L.y;
    if (this.alvo) { prender(L, this.alvo, 0.9, this.estavaPreso); this.linha = this.sprite(LINHA, L.x, L.y, 5); }
    this.spr = tocarFx(this.scene, 'fx:shikamaru_kubi_shibari', this.x, this.y + 1, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1 });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, a = this.alvo; this.q += dt * QPS;
    if (this.gr) this.gr.clear();
    if (a && inimigoVivo(L, a)) {
      if (this.q < c.tiques[c.tiques.length - 1] + 2) { this.x = a.x; this.y = a.y; this.spr?.setPosition(Math.round(a.x), Math.round(a.y + 1)); }
      desenharLinha(this, this.linha, L.x, L.y, this.x, this.y);
      const m = this.estavaPreso ? c.bonusPreso : 1;
      while (this.feitos < c.tiques.length && this.q >= c.tiques[this.feitos]) {
        const i = this.feitos++, ult = i === c.tiques.length - 1;
        this.bater(a, 'b' + i, ult ? { dano: Math.round(c.danoFinal * m), derruba: true, lanca: c.lanca, empurrao: 20, pausa: 6, tremor: 0.008 }
          : { dano: Math.round(c.dano * m), atordoamento: 14, empurrao: 0, pausa: 3 }, a.x, a.y);
        if (ult) soltar(a);
      }
    } else if (!this.spr && this.q > 40) { this.destruir(); return; }
    if (this.q >= 44) { if (a) soltar(a); this.destruir(); }
  }
}

// ---------- Substituição com tronco explosivo (FK) ----------
const TR = { atraso: 60, rx: 52, ry: 22, dano: 45, alcance: 220, atras: 34, recua: 90 };
class Tronco extends BaseSh {
  constructor(L, g) {
    super(L, g, TR, 'troncoExplosivo');
    const c = this.c, s = this.scene;
    this.x = L.x; this.y = L.y;
    this.spr = tocarFx(s, 'fx:tronco', L.x, L.y + 1, { ancora: 'base', depth: PROF.LUTADORES + L.y });
    if (this.spr) { this.spr.anims?.stop?.(); this.sprs.push(this.spr); }
    L.fumaca?.(L.x, L.y - 22);
    const alvo = this.alvos((a) => (a.x - L.x) * this.olhar > -8 && Math.abs(a.x - L.x) <= c.alcance && Math.abs(a.y - L.y) <= 40)
      .sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0];
    const [lo, hi] = L.limitesX?.() ?? [-1e9, 1e9], ch = s.chao;
    if (alvo) {   // reaparece nas costas do inimigo, virado para ele
      L.x = Math.max(lo, Math.min(hi, alvo.x + this.olhar * c.atras)); L.y = ch ? Math.max(ch.yMin, Math.min(ch.yMax, alvo.y)) : alvo.y;
      L.olhar = -this.olhar;
    } else L.x = Math.max(lo, Math.min(hi, L.x - this.olhar * c.recua));
    L.fumaca?.(L.x, L.y - 22);
    L.invencivel = Math.max(L.invencivel || 0, 14);
    this.estourou = false;
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c; this.q += dt * QPS;
    if (!this.estourou && this.q >= c.atraso) {
      this.estourou = true;
      this.sprs.forEach((s) => s?.active && s.destroy()); this.sprs = [];
      tocarFx(this.scene, 'fx:explosao', this.x, this.y + 2, { ancora: 'base', depth: PROF.EFEITOS });
      this.scene.cameras?.main?.shake?.(120, 0.006);
      for (const a of this.alvos((a) => Math.abs(a.x - this.x) <= c.rx && Math.abs(a.y - this.y) <= c.ry && (a.z || 0) < 70))
        this.bater(a, 't', { dano: c.dano, derruba: true, empurrao: 50, empurraRadial: true, lanca: 240, pausa: 5 });
    }
    if (this.q >= c.atraso + 4) this.destruir();
  }
}

// ---------- Xeque-Mate (secreto) ----------
// Folha v2 (12 quadros): q0–q3 teia, q4 brotos, q5 mãos sobem, q6/q7 laço com as mãos segurando os papéis-bomba (arrastam os presos ao centro),
// q8 curvam, q9 enfiam os papéis no centro, explode no q10, q11 fragmentos. Tempos mais lentos a pedido do usuário (2026-12-13, ~6,5 s).
const XQ = { dx: 130, rx: 170, ry: 60, puxa: [64, 250], explode: 300, fim: 370, dano: 14, intervalo: 40, danoFinal: 130, lanca: 420, raioCentro: 60 };
class XequeMate extends BaseSh {
  constructor(L, g) {
    super(L, g, XQ, 'xequeMate');
    const c = this.c, s = this.scene, [lo, hi] = L.limitesX?.() ?? [-1e9, 1e9], ch = s.chao;
    this.x = Math.max(lo + 60, Math.min(hi - 60, L.x + this.olhar * c.dx)); this.y = ch ? (ch.yMin + ch.yMax) / 2 : L.y;
    this.rede = this.sprite('fx:shikamaru_xeque_mate', this.x, this.y + 4, 0);
    if (this.rede) this.rede.setOrigin(0.5, 1).setDepth(PROF.LUTADORES - 1).setFlipX(this.olhar < 0);
    this.presos = []; this.tiques = 0; this.estourou = false;
  }
  quadro() {
    const c = this.c, q = this.q;
    if (q < 40) return Math.floor(q / 10);
    if (q < 52) return 4;
    if (q < 64) return 5;
    if (q < c.puxa[1]) return 6 + (Math.floor((q - 64) / 12) % 2);
    if (q < c.puxa[1] + 25) return 8;
    if (q < c.explode) return 9;
    return q < c.explode + 30 ? 10 : 11;
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, q0 = this.q; this.q += dt * QPS; const q = this.q;
    if (this.gr) this.gr.clear();
    this.rede?.setFrame(this.quadro());
    if (!this.rede && this.gr) { const t = Math.min(1, q / 40); this.gr.fillStyle(0x100e18, 0.75).fillEllipse(this.x, this.y, c.rx * 2 * t, c.ry * 2 * t); }
    if (q >= 20 && q0 < 20 || (q >= 20 && q < c.puxa[1] && Math.floor(q / 30) !== Math.floor(q0 / 30))) {   // a teia pega quem entra na área
      for (const a of this.alvos((a) => Math.abs(a.x - this.x) <= c.rx && Math.abs(a.y - this.y) <= c.ry + 10 && !this.presos.some((p) => p.a === a))) {
        prender(L, a, 9, true);
        const i = this.presos.length, ang = i * 2.4;   // cada um num lugarzinho em volta do centro (não empilham)
        this.presos.push({ a, x0: a.x, y0: a.y, ex: this.x + Math.cos(ang) * (i ? 16 : 0), ey: this.y + Math.sin(ang) * (i ? 8 : 0), q0: Math.max(q, c.puxa[0]) });
      }
    }
    for (const p of this.presos) {
      if (!inimigoVivo(L, p.a)) continue;
      if (q >= p.q0 && q < c.puxa[1]) {   // as mãos de sombra arrastam o alvo até o centro da teia
        const f = Math.min(1, (q - p.q0) / Math.max(30, c.puxa[1] - 40 - p.q0)), e = f * f * (3 - 2 * f);
        p.a.x = p.x0 + (p.ex - p.x0) * e; p.a.y = p.y0 + (p.ey - p.y0) * e;
      }
    }
    while (q >= 40 + (this.tiques + 1) * c.intervalo && 40 + (this.tiques + 1) * c.intervalo < c.explode) {
      this.tiques++;
      for (const p of this.presos) if (inimigoVivo(L, p.a)) this.bater(p.a, 'x' + this.tiques, { dano: c.dano, atordoamento: 20, empurrao: 0, pausa: 2 }, p.a.x, p.a.y);
    }
    if (!this.estourou && q >= c.explode) {
      this.estourou = true;
      [[-34, 6], [0, -8], [34, 6]].forEach(([ox, oy], i) => tocarFx(this.scene, 'fx:explosao', this.x + ox, this.y + oy + 2, { ancora: 'base', depth: PROF.EFEITOS + i, escala: 1.5 }));
      this.scene.cameras?.main?.shake?.(260, 0.014);
      for (const p of this.presos) { if (!inimigoVivo(L, p.a)) continue; soltar(p.a); this.bater(p.a, 'fim', { dano: c.danoFinal, derruba: true, lanca: c.lanca, empurrao: 70, empurraRadial: true, pausa: 8, tremor: 0.014 }, this.x, this.y); }
      for (const a of this.alvos((a) => Math.abs(a.x - this.x) <= c.raioCentro && Math.abs(a.y - this.y) <= 26 && !this.presos.some((p) => p.a === a)))
        this.bater(a, 'fim', { dano: Math.round(c.danoFinal * 0.6), derruba: true, lanca: 300, empurrao: 50, empurraRadial: true, pausa: 6 }, this.x, this.y);
    }
    if (q >= c.fim) { this.presos.forEach((p) => soltar(p.a)); this.destruir(); }
  }
}
