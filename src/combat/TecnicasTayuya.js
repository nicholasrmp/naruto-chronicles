// FRENTE 4 — Tayuya (Quarteto do Som), 2026-12-15 (docs/quarteto_som_kimimaro_golpes.md §4). Tudo PROVISÓRIO em código até chegarem
// as folhas da Frente 1 (fx:tayu_notas, fx:tayu_correntes, fx:tayu_vermes e a arte dos Doki). A Melodia (L) é um projétil `onda` comum.
//
// `doki: { quantidade 3, distancia 62, espaco 40, sobe 16, duracao 300, cada 46, prepara 10, alcance 62, faixa 24, anda 70, dano 24,
//   danoUltimo 40, derrubaCada 3, lanca 150, golpes 0, desce 16, escala 1 }`: os Doki saem do chão à frente da Tayuya, andam até o inimigo
//   mais perto e batem (a cada `cada` quadros; a pancada número `derrubaCada` derruba). Só batem enquanto ela não está levando golpe
//   (são controlados pela música). `golpes > 0`: cada Doki dá só esse número de pancadas e afunda (BJ, Doki pisão).
//
// `vermes: { quantidade 3, distancia 70, espaco 44, sobe 16, abre 30, alcance 300, faixa 40, prende 120, cada 10, danoTick 6, chakraTick 4,
//   danoFinal 70, lancaFinal 220, desce 16, danca false, golpesDanca 3, intervaloDanca 12, danoDanca 30 }` (secretos): os Doki saem do chão,
//   abrem a boca e soltam os vermes espirituais, que voam até cada inimigo no alcance e o prendem (`amarrado`), comendo vida e chakra
//   (metade do chakra vai para a Tayuya). No fim, dano alto que derruba. `danca: true` (Dança dos Doki, secreto 2): os Doki nascem em volta
//   do inimigo mais perto e batem nele em sequência antes de soltar os vermes.
//
// `correntes: { alcance 260, faixa 30, sobe 8, prende 150, dano 20 }` (FJ): correntes de som brotam do chão em volta do inimigo mais perto
//   à frente e o prendem (`amarrado`).
//
// `ilusao: { alcance 240, faixa 60, cada 15, danoTick 6, duracao 150, danoFinal 60, lancaFinal 180 }` (U2, Ilusão Harmônica; o golpe usa
//   `escurece`): notas giram em volta de cada inimigo no alcance, que fica tonto (`distracao`) e se desfaz em pedaços (dano contínuo); no
//   fim um acorde derruba.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer, fxSegurado, temFx } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

export const temTecnicaTayuya = (g) => !!(g.doki || g.vermes || g.correntes || g.ilusao);

export function tecnicaTayuya(L, g) {
  if (g.doki) L.projeteis.push(new Doki(L, g));
  if (g.vermes) L.projeteis.push(new Vermes(L, g));
  if (g.correntes) L.projeteis.push(new Correntes(L, g));
  if (g.ilusao) L.projeteis.push(new Ilusao(L, g));
}

const PELE = 0x7d6a86, PELE_ESC = 0x4e4157, PELE_CLARA = 0xa593ad, CABELO = 0xe8e4ea, OLHO = 0xffd23a, TANGA = 0x3a2a22, CHIFRE = 0xd9cfb8;
const VERME = 0xd8e6ff, VERME_ESC = 0x7f8fc8, NOTA = 0xff8fc8, CORRENTE = 0xb8a0e8;

const perto = (L, a, b) => Math.hypot(a.x - L.x, (a.y - L.y) * 2) - Math.hypot(b.x - L.x, (b.y - L.y) * 2);
const naFrente = (L, alc, faixa, o = L.olhar || 1) => (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && (a.x - L.x) * o > -10 && Math.abs(a.x - L.x) <= alc && Math.abs(a.y - L.y) <= faixa).sort((a, b) => perto(L, a, b));

/** Dano contínuo sem golpe (não trava o alvo): respeita o limite de 1 de vida do chefe. Tira chakra e dá metade ao dono. */
function comer(L, a, dano, chakra = 0) {
  if (!inimigoVivo(L, a)) return;
  let d = Math.max(0, Math.round(dano * (L.def?.buffs?.danoJutsu ?? 1)));
  if (a.chefe) d = Math.min(d, Math.max(0, a.vida - 1));
  if (d > 0) a.status?.danoContinuo ? a.status.danoContinuo(d) : (a.vida = Math.max(0, a.vida - d));
  const perdeu = Math.min(a.chakra ?? 0, chakra);
  if (perdeu > 0) { a.chakra -= perdeu; a.emitirChakra?.(); L.ganharChakra?.(perdeu / 2); }
}

/** Ogro Doki desenhado em código (provisório): corpo largo cinza-lilás, cabelo branco, chifre, olhos amarelos. `h` = quanto já saiu do chão (0..1). */
function desenharDoki(g, x, y, o, h, k = 1, braco = 0, boca = 0, tipo = 0) {
  if (h <= 0.02) return;
  const H = 108 * k, top = y - H * h, sx = (v) => x + o * v * k;
  const corte = (yy) => Math.max(top, Math.min(y, yy));
  const ret = (x0, y0, w, hh, cor) => { const a = corte(y - (H - y0 * k)), b = corte(y - (H - (y0 + hh) * k)); if (b - a > 0.5) g.fillStyle(cor, 1).fillRect(Math.min(sx(x0), sx(x0 + w)), a, Math.abs(w * k), b - a); };
  // pernas, tanga, tronco, braços (y0 contado do alto do corpo, 0..108)
  ret(-20, 78, 14, 30, PELE_ESC); ret(6, 78, 14, 30, PELE_ESC);
  ret(-24, 66, 48, 16, TANGA);
  ret(-28, 26, 56, 42, PELE); ret(-28, 26, 6, 42, PELE_CLARA);
  ret(-12, 40, 24, 3, PELE_ESC); ret(-10, 50, 20, 3, PELE_ESC);   // músculos
  // cabeça
  ret(-16, 4, 32, 26, PELE); ret(-18, 0, 36, 10, CABELO); ret(-22, 6, 8, 22, CABELO);
  if (tipo % 3 === 0) ret(-4, -8, 6, 10, CHIFRE); else if (tipo % 3 === 1) { ret(-14, -6, 5, 8, CHIFRE); ret(9, -6, 5, 8, CHIFRE); } else ret(-18, 0, 36, 6, 0x2b2b34);   // venda
  if (tipo % 3 !== 2) { ret(2, 12, 5, 3, OLHO); ret(10, 12, 5, 3, OLHO); }
  // boca (abre para os vermes)
  const bo = Math.round(boca * 9);
  ret(2, 22, 13, 2 + bo, 0x1a0c12);
  if (bo < 3) { ret(3, 22, 2, 2, 0xffffff); ret(11, 22, 2, 2, 0xffffff); }
  // braço da frente: braco 0 = baixo, 1 = erguido, -1 = pancada à frente
  if (braco > 0.3) { ret(24, 2, 12, 34, PELE); ret(22, -6, 16, 12, PELE_CLARA); }
  else if (braco < -0.3) { ret(24, 34, 40, 12, PELE); ret(60, 30, 14, 18, PELE_CLARA); }
  else { ret(26, 28, 12, 36, PELE); ret(26, 60, 14, 12, PELE_CLARA); }
  ret(-38, 28, 12, 36, PELE_ESC);   // braço de trás
}

/** Doki pela folha fx:tayu_doki (q0-2 sai do chão, q3 parado, q4 ergue a clava, q5-6 pancada, q7 volta). Cria o sprite na 1ª vez. */
function dokiFolha(base, d, h, fase, escala = 1) {
  const s = base.scene;
  // rodada 6: 3 Doki diferentes, folhas fx:tayu_doki1..3 (mesmo formato); o Doki d.i usa a folha d.i+1 (sem ela, a fx:tayu_doki)
  const prop = 'fx:tayu_doki' + ((d.i % 3) + 1), folha = temFx(s, prop) ? prop : 'fx:tayu_doki';
  if (!temFx(s, folha)) return false;
  if (!d.spr) { d.spr = s.add.sprite(d.x, d.y, folha, 0).setOrigin(0.5, 1); base.sprs.push(d.spr); }
  let q;
  if (h < 1) q = Math.max(0, Math.min(2, Math.floor(h * 3)));
  else q = fase;
  d.spr.setFrame(q).setPosition(Math.round(d.x), Math.round(d.y + 2)).setScale(escala).setFlipX(d.o < 0).setDepth(PROF.LUTADORES + d.y + 1).setVisible(h > 0.02);
  return true;
}
// fase da folha a partir do relógio da pancada: <0 parado; 0..prepara ergue; depois 5, 6 e 7
const faseDoki = (ataque, prepara) => ataque < 0 ? 3 : ataque < prepara ? 4 : ataque < prepara + 4 ? 5 : ataque < prepara + 8 ? 6 : 7;

// ---------- U: Invocação dos 3 Doki / BJ: Doki pisão ----------
const DOKI = { quantidade: 3, distancia: 62, espaco: 40, sobe: 16, duracao: 300, cada: 46, prepara: 10, alcance: 62, faixa: 24, anda: 70, dano: 24, danoUltimo: 40, derrubaCada: 3, lanca: 150, golpes: 0, desce: 16, escala: 1 };

class Doki extends Base {
  constructor(L, g) {
    super(L, g, DOKI, 'doki');
    const c = this.c, o = this.olhar, ch = this.scene.chao;
    this.ogros = Array.from({ length: c.quantidade }, (_, i) => {
      const dy = c.quantidade > 1 ? (i - (c.quantidade - 1) / 2) * 16 : 0;
      const y = ch ? Phaser.Math.Clamp(L.y + dy, ch.yMin, ch.yMax) : L.y + dy;
      return { i, x: L.x + o * (c.distancia + i * c.espaco), y, o, t: -i * 6, bateu: 0, ataque: -1, q0: i * 4 };
    });
    for (const d of this.ogros) tocarFx(this.scene, 'fx:fumaca', d.x, d.y - 30, { depth: PROF.EFEITOS, escala: 1.1 });
    tremer(this.scene, 220, 0.008);
    this.fim = c.golpes > 0 ? Infinity : c.sobe + c.duracao;
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, q0 = this.q;
    this.q += dt * QPS;
    if (!this.donoVivo()) this.fim = Math.min(this.fim, this.q);
    const tocando = !['dano', 'caido', 'levantando', 'ko', 'agarrado'].includes(L.estado);
    let todosFeitos = c.golpes > 0;
    for (const d of this.ogros) {
      const qd = this.q - d.q0;
      if (qd < c.sobe || this.q >= this.fim) { if (c.golpes > 0 && d.bateu < c.golpes) todosFeitos = false; continue; }
      if (c.golpes > 0 && d.bateu >= c.golpes && d.ataque < 0) continue;
      if (c.golpes > 0) todosFeitos = d.bateu >= c.golpes && d.ataque < 0 && todosFeitos;
      // alvo: o inimigo vivo mais perto deste Doki
      const alvos = (L.alvosCache || []).filter((a) => inimigoVivo(L, a)).sort((a, b) => Math.hypot(a.x - d.x, (a.y - d.y) * 2) - Math.hypot(b.x - d.x, (b.y - d.y) * 2));
      const a = alvos[0];
      if (d.ataque >= 0) {   // pancada em andamento
        d.ataque += dt * QPS;
        if (!d.acertou && d.ataque >= c.prepara) { d.acertou = true; this.pancada(d); }
        if (d.ataque >= c.prepara + 12) { d.ataque = -1; d.t = 0; }
        continue;
      }
      d.t += dt * QPS;
      if (!a || !tocando) continue;
      const dx = a.x - d.x;
      if (Math.abs(dx) > 8) d.o = Math.sign(dx);
      const longe = Math.abs(dx) > c.alcance * 0.8, fora = Math.abs(a.y - d.y) > c.faixa * 0.6;
      if (c.golpes === 0 && (longe || fora) && Math.abs(dx) < 260) {
        if (longe) d.x += Math.sign(dx) * c.anda * dt;
        if (fora) d.y += Math.sign(a.y - d.y) * c.anda * 0.6 * dt;
      }
      if (d.t >= (c.golpes > 0 ? 0 : c.cada) && (c.golpes > 0 || (!longe && !fora))) { d.ataque = 0; d.acertou = false; }
    }
    if (c.golpes > 0 && todosFeitos && this.fim === Infinity) this.fim = this.q + 12;
    if (this.q >= this.fim + c.desce) {
      for (const d of this.ogros) tocarFx(this.scene, 'fx:fumaca', d.x, d.y - 30, { depth: PROF.EFEITOS, escala: 1 });
      return this.destruir();
    }
    if (q0 < 1) for (const d of this.ogros) tocarFx(this.scene, 'fx:poeira', d.x, d.y + 2, { ancora: 'base', escala: 1.4, depth: PROF.LUTADORES + d.y + 2 });
    this.desenhar();
  }
  pancada(d) {
    const c = this.c, L = this.dono, s = this.scene;
    d.bateu++; this.total = (this.total || 0) + 1;
    const ultimo = c.golpes > 0 || this.total % c.derrubaCada === 0;   // conta as pancadas dos três juntos
    const px = d.x + d.o * 44 * c.escala;
    tocarFx(s, c.golpes > 0 ? 'fx:rachadura' : 'fx:poeira', px, d.y + 2, { ancora: 'base', escala: c.golpes > 0 ? 1.1 : 1, depth: PROF.LUTADORES + d.y - 4 });
    if (ultimo) tremer(s, 200, 0.01);
    for (const a of (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && Math.abs(a.x - px) <= c.alcance * 0.75 && Math.abs(a.y - d.y) <= c.faixa)) {
      golpear(L, a, this.golpe('doki' + d.i + '_' + d.bateu, {
        tipoDano: 'fisico', dano: ultimo ? c.danoUltimo : c.dano, derruba: ultimo, lanca: ultimo ? c.lanca : 0, empurrao: ultimo ? 40 : 12,
        atordoamento: 26, pausa: ultimo ? 8 : 5, fxAcerto: temFx(this.scene, 'fx:tayu_impacto') ? 'tayu_impacto' : 'impacto', quebraDefesa: c.golpes > 0,
      }), { ...this.origem(d.x, d.y), olhar: d.o });
    }
  }
  desenhar() {
    const c = this.c, g = this.gr.clear();
    const d0 = this.ogros.reduce((m, d) => Math.max(m, d.y), -Infinity);
    g.setDepth(PROF.LUTADORES + d0 + 1);
    for (const d of [...this.ogros].sort((a, b) => a.y - b.y)) {
      const qd = this.q - d.q0;
      let h = Math.min(1, Math.max(0, qd / c.sobe));
      if (this.q > this.fim) h = Math.max(0, 1 - (this.q - this.fim) / c.desce);
      const br = d.ataque < 0 ? 0 : d.ataque < c.prepara ? 1 : -1;
      g.fillStyle(0x000000, 0.25).fillEllipse(d.x, d.y + 1, 60 * c.escala * h, 10);
      if (!dokiFolha(this, d, h, faseDoki(d.ataque, c.prepara), c.escala)) desenharDoki(g, Math.round(d.x), Math.round(d.y), d.o, h, c.escala, br, 0, d.i);
    }
  }
}

// ---------- Secretos: Vermes Espirituais / Dança dos Doki ----------
const VERMES = { quantidade: 3, distancia: 70, espaco: 44, sobe: 16, abre: 30, alcance: 300, faixa: 40, prende: 120, cada: 10, danoTick: 6, chakraTick: 4, danoFinal: 70, lancaFinal: 220, desce: 16,
  danca: false, golpesDanca: 3, intervaloDanca: 12, danoDanca: 30, prepara: 8, esperaDanca: 0 };   // `esperaDanca` (rodada 6): espera depois de surgir, até a Tayuya erguer a flauta

class Vermes extends Base {
  constructor(L, g) {
    super(L, g, VERMES, 'vermes');
    const c = this.c, o = this.olhar, ch = this.scene.chao;
    const clamp = (y) => ch ? Phaser.Math.Clamp(y, ch.yMin, ch.yMax) : y;
    this.alvo0 = c.danca ? naFrente(L, c.alcance, c.faixa)[0] || (L.alvosCache || []).filter((a) => inimigoVivo(L, a)).sort((a, b) => perto(L, a, b))[0] : null;
    if (this.alvo0 && Math.hypot(this.alvo0.x - L.x, this.alvo0.y - L.y) > c.alcance * 1.3) this.alvo0 = null;
    const a0 = this.alvo0;
    this.ogros = Array.from({ length: c.quantidade }, (_, i) => {
      if (a0) {   // em volta do alvo: um de cada lado e um atrás
        const lado = [-1, 1, -1][i % 3], dx = [52, 52, 84][i % 3], dy = [-10, 8, 16][i % 3];
        return { i, x: a0.x + lado * dx, y: clamp(a0.y + dy), o: -lado };
      }
      const dy = (i - (c.quantidade - 1) / 2) * 18;
      return { i, x: L.x + o * (c.distancia + i * c.espaco * 0.6), y: clamp(L.y + dy), o };
    });
    for (const d of this.ogros) tocarFx(this.scene, 'fx:fumaca_grande', d.x, d.y - 40, { depth: PROF.EFEITOS, escala: 0.8 });
    tremer(this.scene, 300, 0.012);
    this.presos = [];   // { a, q, fio: [[x,y]...] }
    this.fase = 'sobe'; this.feitosDanca = 0; this.fimQ = Infinity;
    this.inicioVermes = c.danca && a0 ? c.sobe + c.esperaDanca + c.golpesDanca * c.intervaloDanca + 14 : c.abre;
    if (c.danca && a0) a0.status?.aplicar?.('amarrado', { duracao: (this.inicioVermes + c.prende + 20) / QPS }, L.indice ?? L.equipe);
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, s = this.scene, q0 = this.q;
    this.q += dt * QPS;
    if (!this.donoVivo() && this.fimQ === Infinity) this.fimQ = this.q;
    // dança: pancadas em sequência no alvo
    if (c.danca && this.alvo0) {
      while (this.feitosDanca < c.golpesDanca && this.q >= c.sobe + c.esperaDanca + this.feitosDanca * c.intervaloDanca + c.prepara) {
        const d = this.ogros[this.feitosDanca % this.ogros.length]; d.bate = this.q;
        const a = this.alvo0;
        if (inimigoVivo(L, a)) {
          tremer(s, 140, 0.008);
          golpear(L, a, this.golpe('danca' + this.feitosDanca, { tipoDano: 'fisico', dano: c.danoDanca, derruba: false, empurrao: 0, atordoamento: 40, pausa: 6, fxAcerto: temFx(this.scene, 'fx:tayu_impacto') ? 'tayu_impacto' : 'impacto', quebraDefesa: true }), { ...this.origem(d.x, d.y), olhar: d.o });
        }
        this.feitosDanca++;
      }
    }
    // a boca abre e os vermes saem
    if (q0 < this.inicioVermes && this.q >= this.inicioVermes) {
      const alvos = c.danca && this.alvo0 ? [this.alvo0, ...naFrente(L, c.alcance, c.faixa).filter((a) => a !== this.alvo0)] : (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && Math.hypot(a.x - this.ogros[0].x, (a.y - this.ogros[0].y) * 2) <= c.alcance);
      for (const [k, a] of alvos.filter((a) => inimigoVivo(L, a)).entries()) {
        const d = this.ogros[k % this.ogros.length];
        this.presos.push({ a, d, q: 0, ticks: 0 });
        a.status?.aplicar?.('amarrado', { duracao: (c.prende + 24) / QPS }, L.indice ?? L.equipe);
      }
      this.fimQ = this.inicioVermes + c.prende;
    }
    for (const p of this.presos) {
      p.q += dt * QPS;
      if (p.q >= 12 && inimigoVivo(L, p.a)) while (p.ticks * c.cada <= p.q - 12 && this.q < this.fimQ) { p.ticks++; comer(L, p.a, c.danoTick, c.chakraTick); }
    }
    if (q0 < this.fimQ && this.q >= this.fimQ && this.presos.length) {
      tremer(s, 320, 0.016);
      for (const p of this.presos.filter((p) => inimigoVivo(L, p.a))) {
        p.a.status?.remover?.('amarrado');
        tocarFx(s, 'fx:impacto', p.a.x, p.a.y - 40, { depth: PROF.EFEITOS, escala: 1.3 });
        golpear(L, p.a, this.golpe('vermes_fim', { dano: c.danoFinal, derruba: true, lanca: c.lancaFinal, empurrao: 40, quebraDefesa: true, pausa: 10 }), { ...this.origem(p.d.x, p.d.y), olhar: Math.sign(p.a.x - p.d.x) || 1 });
      }
    }
    const fimTotal = (this.fimQ === Infinity ? this.inicioVermes + 20 : this.fimQ) + 10;
    if (this.q >= fimTotal + c.desce) {
      for (const d of this.ogros) tocarFx(s, 'fx:fumaca', d.x, d.y - 30, { depth: PROF.EFEITOS });
      return this.destruir();
    }
    this.desenhar(fimTotal);
  }
  desenhar(fimTotal) {
    const c = this.c, g = this.gr.clear();
    g.setDepth(PROF.LUTADORES + Math.max(...this.ogros.map((d) => d.y)) + 1);
    const boca = Math.max(0, Math.min(1, (this.q - this.inicioVermes + 8) / 8)) * (this.q < this.fimQ + 4 ? 1 : 0);
    for (const d of [...this.ogros].sort((a, b) => a.y - b.y)) {
      let h = Math.min(1, Math.max(0, this.q / c.sobe));
      if (this.q > fimTotal) h = Math.max(0, 1 - (this.q - fimTotal) / c.desce);
      const br = d.bate != null && this.q - d.bate < 8 ? -1 : d.bate != null && this.q - d.bate < 14 ? 1 : 0;
      g.fillStyle(0x000000, 0.25).fillEllipse(d.x, d.y + 1, 60 * h, 10);
      const fase = d.bate == null ? 3 : faseDoki(this.q - d.bate + c.prepara, c.prepara);
      if (!dokiFolha(this, d, h, fase)) desenharDoki(g, Math.round(d.x), Math.round(d.y), d.o, h, 1, br, boca, d.i);
    }
    // vermes: fios ondulantes brancos da boca até o alvo, com cabeças
    if (!(this.q >= this.inicioVermes && this.q < this.fimQ + 4)) for (const p of this.presos) p.spr?.setVisible(false);
    if (this.q >= this.inicioVermes && this.q < this.fimQ + 4) {
      for (const p of this.presos) {
        if (!p.a.vivo) { p.spr?.setVisible(false); continue; }
        const bx = p.d.x + p.d.o * 14, by = p.d.y - 92, ax = p.a.x, ay = p.a.y - (p.a.z || 0) - 40;
        const k = Math.min(1, p.q / 12);
        if (temFx(this.scene, 'fx:tayu_vermes')) {   // folha 112×72 (cabeças à direita): do rosto do Doki até o alvo, crescendo
          if (!p.spr) { p.spr = tocarFx(this.scene, 'fx:tayu_vermes', bx, by, { laco: true, som: false, depth: PROF.EFEITOS - 2 }); if (p.spr) this.sprs.push(p.spr); }
          if (p.spr) {
            const ex = bx + (ax - bx) * k, ey = by + (ay - by) * k, dist = Math.hypot(ex - bx, ey - by);
            p.spr.setPosition((bx + ex) / 2, (by + ey) / 2).setRotation(Math.atan2(ey - by, ex - bx)).setScale(Math.max(0.15, dist / 100), 0.8).setFlipX(false).setVisible(true);
          }
          continue;
        }
        for (let w = 0; w < 3; w++) {
          const fase = this.q * 0.35 + w * 2.1, pts = [];
          for (let i = 0; i <= 14; i++) {
            const t = (i / 14) * k, x = bx + (ax - bx) * t, y = by + (ay - by) * t + Math.sin(fase + t * 12) * (6 + w * 2) * Math.sin(Math.PI * t);
            pts.push([x, y]);
          }
          g.lineStyle(4, VERME_ESC, 0.9); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const [x, y] of pts) g.lineTo(x, y); g.strokePath();
          g.lineStyle(2, VERME, 1); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const [x, y] of pts) g.lineTo(x, y); g.strokePath();
          const [hx, hy] = pts[pts.length - 1];
          g.fillStyle(VERME, 1).fillCircle(hx, hy, 3.5); g.fillStyle(0x30285a, 1).fillRect(hx - 1, hy - 1, 2, 2);
        }
        if (p.q >= 12) {   // vermes se enrolando no alvo
          for (let w = 0; w < 5; w++) {
            const ang = this.q * 0.2 + w * 1.26, rx = Math.cos(ang) * 14, ry = Math.sin(ang * 1.3) * 26;
            g.fillStyle(VERME, 0.95).fillCircle(ax + rx, ay + ry, 2.5);
          }
        }
      }
    }
  }
}

// ---------- FJ: Correntes de Som ----------
// Rodada 2 (2026-12-15, pedido do usuário: "em cima do inimigo"): a folha fica presa pela base nos pés do alvo e cobre o corpo inteiro
// (`escalaFolha`, altura ~ corpo), acompanha o alvo desde o primeiro quadro e, sem alvo à frente, procura também atrás.
const CORR = { alcance: 300, faixa: 40, sobe: 8, prende: 150, dano: 20, escalaFolha: 1.15 };

class Correntes extends Base {
  constructor(L, g) {
    super(L, g, CORR, 'correntes');
    const c = this.c;
    this.a = naFrente(L, c.alcance, c.faixa)[0]
      || (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && Math.abs(a.x - L.x) <= c.alcance * 0.6 && Math.abs(a.y - L.y) <= c.faixa)
        .sort((p, q) => Math.abs(p.x - L.x) - Math.abs(q.x - L.x))[0] || null;
    this.x = this.a ? this.a.x : L.x + this.olhar * 120; this.y = this.a ? this.a.y : L.y;
    this.prendeu = false;
    // folha fx:tayu_correntes (q0-2 sobem, q3/q4 presas, q5 arrebenta): presa pela base nos pés do alvo, por cima do corpo dele
    if (temFx(this.scene, 'fx:tayu_correntes')) {
      const a = this.a;
      this.folha = fxSegurado(this.scene, 'fx:tayu_correntes', this.x, this.y + 4, { ancora: 'base', escala: c.escalaFolha, segura: [3, 4], fps: 16, fecha: false,
        depth: PROF.LUTADORES + this.y + 3, pos: () => [this.x, this.y + 4 - (this.a?.z ?? 0)],
        soltar: () => !this.vivo || (this.prendeu && !(a && inimigoVivo(this.dono, a) && a.status?.tem?.('amarrado'))) || (!a && this.q > c.sobe + 10) });
    }
    tocarFx(this.scene, 'fx:rachadura', this.x, this.y + 2, { ancora: 'base', escala: 0.8, depth: PROF.LUTADORES + this.y - 6 });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono;
    this.q += dt * QPS;
    if (this.a && !this.prendeu && this.q >= c.sobe) {
      this.prendeu = true;
      if (inimigoVivo(L, this.a)) {
        golpear(L, this.a, this.golpe('correntes', { dano: c.dano, derruba: false, empurrao: 0, atordoamento: 20, pausa: 6, quebraDefesa: true,
          status: { tipo: 'amarrado', duracao: c.prende / QPS } }), this.origem(L.x, L.y));
      }
    }
    if (this.a && inimigoVivo(L, this.a) && (!this.prendeu || this.a.status?.tem?.('amarrado'))) { this.x = this.a.x; this.y = this.a.y; }
    this.folha?.setDepth?.(PROF.LUTADORES + this.y + 3);
    const fim = this.a ? (this.prendeu && !(this.a.status?.tem?.('amarrado') && inimigoVivo(L, this.a)) ? this.q : c.sobe + c.prende) : c.sobe + 20;
    if (this.q >= fim + 6 || this.q > c.sobe + c.prende + 30) return this.destruir();
    this.desenhar();
  }
  desenhar() {
    const c = this.c, g = this.gr.clear().setDepth(PROF.LUTADORES + this.y + 2);
    const k = Math.min(1, this.q / c.sobe), x = this.x, y = this.y, alto = 70 * k;
    if (this.folha) {   // com a folha, só as notas girando (folha fx:tayu_notas, uma vez criada)
      if (!this.notas && temFx(this.scene, 'fx:tayu_notas')) { this.notas = tocarFx(this.scene, 'fx:tayu_notas', x, y - 86, { laco: true, som: false, escala: 0.8 }); if (this.notas) this.sprs.push(this.notas); }
      if (this.notas) { this.notas.setPosition(x, y - 86 + Math.sin(this.q * 0.15) * 3).setDepth(PROF.LUTADORES + y + 3); return; }
    }
    // 4 correntes de som saem do chão em volta e se cruzam no corpo
    const pontas = [[-26, 4], [24, 6], [-16, -6], [18, -8]];
    for (const [i, [dx, dy]] of pontas.entries()) {
      const x0 = x + dx, y0 = y + dy, x1 = x - dx * 0.2, y1 = y - alto * (0.45 + i * 0.12);
      const n = 9;
      for (let j = 0; j < n; j++) {
        const t = j / n, cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
        g.lineStyle(2, CORRENTE, 0.95).strokeEllipse(cx, cy, j % 2 ? 5 : 3, j % 2 ? 3 : 6);
      }
    }
    // notas pulsando
    for (let i = 0; i < 3; i++) {
      const ang = this.q * 0.12 + i * 2.1, nx = x + Math.cos(ang) * 22, ny = y - 40 + Math.sin(ang) * 10;
      nota(g, nx, ny, NOTA, 0.9 * k);
    }
  }
}

function nota(g, x, y, cor, alfa = 1) {
  g.fillStyle(cor, alfa).fillEllipse(x, y, 7, 5);
  g.fillRect(x + 2.5, y - 11, 1.5, 11);
  g.fillRect(x + 2.5, y - 11, 5, 2);
}

// ---------- U2: Ilusão Harmônica ----------
const ILU = { alcance: 240, faixa: 60, cada: 15, danoTick: 6, duracao: 150, danoFinal: 60, lancaFinal: 180 };

class Ilusao extends Base {
  constructor(L, g) {
    super(L, g, ILU, 'ilusao');
    const c = this.c;
    this.alvos = (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && Math.abs(a.x - L.x) <= c.alcance && Math.abs(a.y - L.y) <= c.faixa).map((a) => ({ a, ticks: 0 }));
    for (const p of this.alvos) {
      p.a.status?.aplicar?.('distracao', { duracao: (c.duracao + 10) / QPS }, L.indice ?? L.equipe);
      tocarFx(this.scene, 'fx:impacto', p.a.x, p.a.y - 50, { depth: PROF.EFEITOS, escala: 0.7 });
    }
    this.pedacos = [];
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, s = this.scene, q0 = this.q;
    this.q += dt * QPS;
    for (const p of this.alvos) {
      if (!inimigoVivo(L, p.a)) continue;
      while (p.ticks * c.cada <= this.q && this.q < c.duracao) {
        p.ticks++; comer(L, p.a, c.danoTick, 0);
        for (let i = 0; i < 3; i++) this.pedacos.push({ x: p.a.x + (Math.random() - 0.5) * 26, y: p.a.y - (p.a.z || 0) - 10 - Math.random() * 60, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30, q: 0, prof: p.a.y });
      }
    }
    if (q0 < c.duracao && this.q >= c.duracao) {
      tremer(s, 260, 0.014);
      for (const p of this.alvos.filter((p) => inimigoVivo(L, p.a))) {
        p.a.status?.remover?.('distracao');
        tocarFx(s, 'fx:impacto', p.a.x, p.a.y - 40, { depth: PROF.EFEITOS, escala: 1.2 });
        golpear(L, p.a, this.golpe('ilusao_fim', { dano: c.danoFinal, derruba: true, lanca: c.lancaFinal, empurrao: 30, quebraDefesa: true, pausa: 8 }), this.origem(L.x, L.y));
      }
    }
    for (const b of this.pedacos) { b.q += dt * QPS; b.x += b.vx * dt; b.y += b.vy * dt; }
    this.pedacos = this.pedacos.filter((b) => b.q < 24);
    if (this.q >= c.duracao + 20 && !this.pedacos.length) return this.destruir();
    this.desenhar();
  }
  desenhar() {
    const c = this.c, g = this.gr.clear().setDepth(PROF.EFEITOS - 1);
    if (this.q < c.duracao) {
      for (const p of this.alvos) {
        if (!p.a.vivo) continue;
        const x = p.a.x, y = p.a.y - (p.a.z || 0) - 44;
        for (let i = 0; i < 6; i++) {
          const ang = this.q * 0.1 + i * (Math.PI / 3), r = 30 + Math.sin(this.q * 0.07 + i) * 6;
          nota(g, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.55, i % 2 ? NOTA : 0xffe0f0, 0.95);
        }
        g.lineStyle(1, NOTA, 0.5).strokeEllipse(x, y, 70 + Math.sin(this.q * 0.2) * 6, 40);
      }
    }
    for (const b of this.pedacos) g.fillStyle(b.q % 4 < 2 ? 0x2a1a24 : 0xffb8dc, 1 - b.q / 24).fillRect(Math.round(b.x), Math.round(b.y), 3, 3);
  }
}
