// Secretos supremos do Kakashi e do Gaara (Frente 4, 2026-12-12; desenho da Frente 1 em secretos_kakashi_gaara_desenho.md).
// Cada um é uma entidade em `L.projeteis` criada no tique `inicio` do golpe do secreto (Lutador.tecnicaInstantanea):
// - `kamuiRaikiri` (Kakashi A): portais do Kamui abrem ao lado dos alvos e a lâmina do Raikiri sai deles, um alvo por vez.
// - `cachoeira` (Kakashi B, Suiton: Daibakufu): coluna d'água sobe atrás dele e uma onda varre a tela até a borda, arrastando.
// - `marAreia` (Gaara A, Sabaku Taisō): areia cobre o chão visível, prende quem está no chão e desaba numa onda que lança.
// - `shukakuSopro` (Gaara B, Shukaku de areia): metade de cima do Shukaku surge atrás dele e sopra uma bala gigante de vento e areia.
// Sem as folhas `fx:` (a Frente 1 faz no ChatGPT), tudo tem desenho provisório em código. Chefe nunca morre de um golpe destes (fica com 1).
import { PROF, QPS } from '../core/constantes.js';
import { subEvento } from './Acertos.js';
import { tremer, tocarFx, temFx } from './efeitos.js';

export const temTecnicaSp = (g) => !!(g.kamuiRaikiri || g.cachoeira || g.marAreia || g.shukakuSopro);

export function tecnicaSupremo(L, g) {
  const C = g.kamuiRaikiri ? KamuiRaikiri : g.cachoeira ? Cachoeira : g.marAreia ? MarAreia : ShukakuSopro;
  L.projeteis.push(new C(L, g));
}

export const inimigoVivo = (L, a) => a && a !== L && a.vivo && !a.removido && a.vida > 0 && a.equipe !== L.equipe && a.equipe !== 'cenario' && !!a.receberGolpe;
const tela = (s) => { const c = s.cameras.main; return [c.scrollX + 6, c.scrollX + c.width - 6]; };
const chao = (s, L) => s.chao || { yMin: L.y - 40, yMax: L.y + 40 };

// Golpe com o limite do chefe: o dano que o mataria vira dano até sobrar 1 de vida.
export function golpear(L, a, g, origem = L) {
  if (a.chefe && a.calcularDano && a.vida - a.calcularDano(L, g) < 1) {
    if (a.vida <= 1) return false;
    g = { ...g }; let lo = 0, hi = g.dano;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; g.dano = m; if (a.vida - a.calcularDano(L, g) >= 1) lo = m; else hi = m; }
    g.dano = lo;
  }
  const r = a.receberGolpe(origem, g);
  if (!r || r === 'kawarimi') return false;
  L.contarAcerto?.(g, a); a.aplicarPausa?.(g.pausa ?? 4);
  return true;
}

// Apaga projéteis do outro time que passam no teste (entidades, barreiras e invocações ficam).
function apagarProjeteis(L, teste) {
  const s = L.scene;
  for (const a of [...(s.inimigos || []), ...(s.jogadores || [])]) {
    if (!a || a.equipe === L.equipe) continue;
    for (const p of a.projeteis || []) if (p.vivo && p.p && !p.entidade && !p.barreira && !p.invocacaoSapo && teste(p)) p.destruir();
  }
}

export class Base {
  constructor(L, g, padrao, chave) {
    this.dono = L; this.scene = L.scene; this.g = g; this.c = { ...padrao, ...g[chave] };
    this.vivo = true; this.entidade = true; this.supremo = chave; this.q = 0; this.olhar = L.olhar || 1; this.ev = L.golpe?.evento;
    this.gr = this.scene.add.graphics(); this.sprs = [];
    // técnica nascida de um secreto segura o véu escuro do secreto enquanto estiver viva (regra: todo secreto escurece o cenário; 2026-12-15)
    this.mantemEscuro = L.golpe?.secretoId ?? null;
  }
  donoVivo() { const d = this.dono; return d.vivo && !d.removido && d.vida > 0; }
  noGolpe() { const d = this.dono; return d.estado === 'golpe' && d.golpe?.evento === this.ev; }
  golpe(tag, extra) {
    return { nome: this.g.nome, tipoDano: 'jutsu', ganhoChakra: 0, pausa: 4, naoCopiavel: true, elemento: this.g.elemento, ...extra, evento: subEvento(this.g, tag).evento };
  }
  origem(x, y) { const L = this.dono; return { x, y, z: 0, olhar: this.olhar, def: L.def, equipe: L.equipe, indice: L.indice, id: L.id, dono: L }; }
  fx(chave, x, y, op = {}) { const s = tocarFx(this.scene, chave, x, y, { flipX: this.olhar < 0, ...op }); if (s && op.laco) this.sprs.push(s); return s; }
  destruir() { this.vivo = false; this.gr?.destroy(); this.gr = null; this.sprs.forEach((s) => s?.active && s.destroy()); this.sprs = []; }
}

// ---------- Kakashi A: Kamui Raikiri ----------
// `kamuiRaikiri: { alcance 320, golpes 4, intervalo 12, abre 5, dano 35, atordoamento 30, danoFinal 60, lancaFinal 320, distPortal 46,
//   fxPortal "fx:kamui_portal", fxLamina "fx:raikiri_lamina" }`. Escolhe os inimigos a ≤ alcance (mais perto primeiro) e reparte os `golpes`
// entre eles em rodízio (um alvo só leva todos). Golpe i: o portal abre ao lado do alvo no quadro i·intervalo e a lâmina sai `abre` quadros
// depois. O último é o maior (derruba e lança). Projéteis perto do alvo somem. Acaba se o Kakashi sair do golpe (interrompido).
const KR = { alcance: 320, golpes: 4, intervalo: 12, abre: 5, pico: 7, dano: 35, atordoamento: 30, danoFinal: 60, lancaFinal: 320, distPortal: 46, fxPortal: 'fx:kamui_portal', fxLamina: 'fx:raikiri_lamina' };

class KamuiRaikiri extends Base {
  constructor(L, g) {
    super(L, g, KR, 'kamuiRaikiri');
    this.portais = []; this.feitos = 0; this.raios = [];
    this.alvos = this.escolher();
  }
  escolher() {
    const L = this.dono, c = this.c;
    return (L.alvosCache || this.scene.inimigos || []).filter((a) => inimigoVivo(L, a) && Math.hypot(a.x - L.x, (a.y - L.y) * 2) <= c.alcance)
      .sort((a, b) => Math.hypot(a.x - L.x, (a.y - L.y) * 2) - Math.hypot(b.x - L.x, (b.y - L.y) * 2));
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c;
    this.q += dt * QPS;
    if (!this.donoVivo() || (!this.noGolpe() && this.feitos < c.golpes)) { this.destruir(); return; }
    while (this.feitos < c.golpes && this.q >= this.feitos * c.intervalo) this.abrir(this.feitos++);
    for (const p of this.portais) {
      p.q += dt * QPS;
      if (!p.saiu && p.q >= c.abre) { p.saiu = true; this.lamina(p); }
      if (!p.bateu && p.q >= c.abre + (p.spLamina ? c.pico : 0)) { p.bateu = true; this.cortar(p); }
    }
    this.desenhar(dt);
    this.portais = this.portais.filter((p) => p.q < c.abre + c.pico + 14);
    if (this.feitos >= c.golpes && !this.portais.length && !this.raios.length) this.destruir();
  }
  abrir(i) {
    const L = this.dono, c = this.c;
    let vivos = this.alvos.filter((a) => inimigoVivo(L, a));
    if (!vivos.length) { this.alvos = this.escolher(); vivos = this.alvos; }
    const a = vivos[i % Math.max(1, vivos.length)] || null;
    const lado = i % 2 ? -1 : 1;   // alterna: um portal de cada lado do alvo
    const x = a ? a.x + lado * c.distPortal : L.x + this.olhar * (60 + i * 30), y = a ? a.y : L.y;
    const p = { i, a, x, y, lado, q: 0, ultimo: i === c.golpes - 1 };
    p.spr = this.fx(c.fxPortal, x, y - 44, { depth: PROF.LUTADORES + y + 2, flipX: false });
    this.portais.push(p);
  }
  // A lâmina (`fxLamina`, alinhada pela ponta de trás: origem (0, 0.5)) sai do centro do portal na direção do alvo; o corte vale no pico (`pico` quadros depois).
  lamina(p) {
    const a = p.a;
    if (!a || !inimigoVivo(this.dono, a)) return;
    const dir = -p.lado, y = p.y - 44;
    p.spLamina = this.fx(this.c.fxLamina, p.x, y, { depth: PROF.EFEITOS, flipX: dir < 0 });
    p.spLamina?.setOrigin(dir < 0 ? 1 : 0, 0.5);
    if (!p.spLamina) this.raios.push({ x0: p.x, x1: a.x + dir * 6, y: a.y - (a.z ?? 0) - 44, q: 0 });
  }
  cortar(p) {
    const L = this.dono, c = this.c, a = p.a;
    if (!a || !inimigoVivo(L, a)) return;
    apagarProjeteis(L, (pr) => Math.abs(pr.x - a.x) < 70 && Math.abs(pr.y - a.y) < 40);
    const g = p.ultimo
      ? this.golpe('kr' + (p.i + 1), { dano: c.danoFinal, derruba: true, lanca: c.lancaFinal, empurrao: 30, quebraDefesa: true, pausa: 10, tremor: 0.016 })
      : this.golpe('kr' + (p.i + 1), { dano: c.dano, atordoamento: c.atordoamento, empurrao: 6, quebraDefesa: true, pausa: 5 });
    if (golpear(L, a, g, this.origem(p.x, a.y)) && p.ultimo) tremer(this.scene, 160, 0.014);
  }
  desenhar(dt) {
    const gr = this.gr.clear().setDepth(PROF.EFEITOS);
    for (const p of this.portais) {   // espiral roxa em código (só sem a folha)
      if (p.spr) continue;
      const k = Math.min(1, p.q / 4) * Math.min(1, Math.max(0, (this.c.abre + 14 - p.q) / 6)), r = 22 * k;
      gr.fillStyle(0x1a0830, 0.85 * k).fillEllipse(p.x, p.y - 44, r * 1.2, r * 2);
      for (let j = 0; j < 3; j++) gr.lineStyle(2, j ? 0x8a4ce0 : 0xd6b8ff, 0.9 * k).strokeEllipse(p.x, p.y - 44, r * (1.2 - j * 0.3), r * (2 - j * 0.5));
    }
    for (const r of this.raios) {     // lâmina de raio em código: zigue-zague branco-azulado
      r.q += dt * QPS;
      const n = 7, k = 1 - r.q / 8;
      gr.lineStyle(4, 0x7ab8ff, 0.6 * k).beginPath().moveTo(r.x0, r.y);
      for (let j = 1; j <= n; j++) gr.lineTo(r.x0 + (r.x1 - r.x0) * j / n, r.y + (j < n ? Phaser.Math.Between(-6, 6) : 0));
      gr.strokePath();
      gr.lineStyle(2, 0xffffff, k).lineBetween(r.x0, r.y, r.x1, r.y);
    }
    this.raios = this.raios.filter((r) => r.q < 8);
  }
}

// ---------- Kakashi B: Suiton: Daibakufu ----------
// `cachoeira: { subida 16, velocidade 380, arrasto 260, arrastoChefe 80, acertos 3, intervalo 8, dano 20, molhado 5,
//   fxSubida "fx:daibakufu_subida", fxOnda "fx:daibakufu_onda", fxEspuma "fx:daibakufu_espuma" }`. A coluna sobe atrás do dono; no quadro `subida`
// a frente da onda parte dele e corre até a borda da tela (a parte visível quando o golpe começou). Quem a frente alcança (qualquer profundidade)
// é arrastado até `arrasto` px e leva `acertos` de `dano` (o último derruba), molhado. Apaga projéteis e o fogo de quem pega. O dono não é atingido.
const CA = { subida: 16, velocidade: 380, arrasto: 260, arrastoChefe: 80, acertos: 3, intervalo: 8, dano: 20, molhado: 5, alturaMax: 140, coluna: 100, costas: 10, fxSubida: 'fx:daibakufu_subida', fxOnda: 'fx:daibakufu_onda', fxEspuma: 'fx:daibakufu_espuma' };

class Cachoeira extends Base {
  constructor(L, g) {
    super(L, g, CA, 'cachoeira');
    const [lo, hi] = tela(this.scene);
    // A onda sai da posição do dono (pedido do usuário): a borda de trás nasce `costas` px à frente dele e a frente, uma largura de onda adiante;
    // depois só corre para a frente. A coluna (`fxSubida`) sobe à frente das mãos dele (centro a `coluna` px).
    const larg = this.scene.textures.exists(this.c.fxOnda) ? this.scene.textures.getFrame(this.c.fxOnda, 0)?.width || 240 : 60;
    this.x0 = L.x + this.olhar * this.c.costas; this.borda = this.olhar > 0 ? hi : lo; this.frente = this.x0 + this.olhar * larg; this.pegos = new Map(); this.fim = null;
    if ((this.frente - this.borda) * this.olhar > 0) this.frente = this.borda;
    this.ch = chao(this.scene, L); this.yb = L.y + 2;   // base da coluna e da onda na linha dos pés de quem lança (revisão do usuário: estava no fundo da faixa)
    this.colSpr = this.fx(this.c.fxSubida, L.x + this.olhar * this.c.coluna, L.y + 2, { ancora: 'base', depth: PROF.LUTADORES + L.y - 1 });
  }
  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, dq = dt * QPS;
    this.q += dq;
    if (!this.donoVivo()) { this.destruir(); return; }
    if (this.q >= c.subida && this.fim == null) {
      if (!this.onda) { this.onda = this.fx(c.fxOnda, this.frente, this.yb, { ancora: 'base', laco: true, depth: PROF.LUTADORES + this.ch.yMax + 2 }); this.onda?.setOrigin(this.olhar > 0 ? 1 : 0, 1); }
      this.frente += this.olhar * c.velocidade * dt;
      if ((this.frente - this.borda) * this.olhar >= 0) {
        this.frente = this.borda; this.fim = this.q;
        if (!this.fx(c.fxEspuma, this.borda - this.olhar * 20, this.yb, { ancora: 'base', depth: PROF.EFEITOS })) this.espuma = 0;
        tremer(this.scene, 200, 0.012);
      }
      const a0 = Math.min(this.x0, this.frente), a1 = Math.max(this.x0, this.frente);
      apagarProjeteis(L, (p) => p.x >= a0 && p.x <= a1);
      for (const a of alvos || []) {
        if (!inimigoVivo(L, a) || this.pegos.has(a) || (a.z ?? 0) > c.alturaMax || a.x < a0 - 4 || a.x > a1 + 4) continue;
        this.pegos.set(a, { x0: a.x, q: 0, n: 0 });
      }
    }
    for (const [a, p] of this.pegos) {
      if (!inimigoVivo(L, a)) { this.pegos.delete(a); continue; }
      p.q += dq;
      const lim = p.x0 + this.olhar * (a.chefe ? c.arrastoChefe : c.arrasto), alvoX = this.frente - this.olhar * 14;
      const nx = this.olhar > 0 ? Math.min(alvoX, lim) : Math.max(alvoX, lim);
      if ((nx - a.x) * this.olhar > 0 && a.estado !== 'ko') a.x = nx;
      a.fogo = 0;   // a água apaga o fogo
      while (p.n < c.acertos && p.q >= p.n * c.intervalo) {
        p.n++;
        const ultimo = p.n === c.acertos;
        golpear(L, a, this.golpe('cb' + p.n, { dano: c.dano, derruba: ultimo, empurrao: ultimo ? 20 : 0, atordoamento: ultimo ? 0 : 20, status: [{ tipo: 'molhado', duracao: c.molhado }], pausa: 3 }), this.origem(this.frente, a.y));
      }
    }
    this.desenhar(dq);
    if (this.fim != null && this.q - this.fim > 14 && [...this.pegos.values()].every((p) => p.n >= c.acertos)) this.destruir();
  }
  desenhar(dq) {
    const gr = this.gr.clear(), y0 = this.ch.yMin - 30, y1 = this.ch.yMax + 6;
    if (!this.colSpr && this.q < this.c.subida + 10) {   // coluna em código
      const k = Math.min(1, this.q / this.c.subida), x = this.dono.x + this.olhar * (this.c.coluna - 60), h = 170 * k;
      gr.setDepth(PROF.LUTADORES + this.dono.y - 1).fillStyle(0x2f6fc0, 0.85).fillRect(x - 34, this.dono.y - h, 68, h).fillStyle(0xcfeaff, 0.8).fillRect(x - 12, this.dono.y - h, 24, h);
    }
    if (!this.onda && this.q >= this.c.subida) {         // onda em código: água da origem até a frente, crista branca
      const a = this.fim == null ? 1 : Math.max(0, 1 - (this.q - this.fim) / 14);
      const xa = Math.min(this.x0, this.frente), xb = Math.max(this.x0, this.frente);
      gr.setDepth(PROF.LUTADORES + this.ch.yMax + 2).fillStyle(0x2f6fc0, 0.55 * a).fillRect(xa, y0, xb - xa, y1 - y0);
      gr.fillStyle(0x6fb6e8, 0.9 * a).fillRect(this.frente - (this.olhar > 0 ? 40 : 0), y0 - 70, 40, y1 - y0 + 70);
      gr.fillStyle(0xffffff, 0.9 * a).fillEllipse(this.frente - this.olhar * 14, y0 - 70, 70, 22);
    }
    if (this.fim != null && this.onda?.active) this.onda.setAlpha(Math.max(0, 1 - (this.q - this.fim) / 14));
    this.onda?.active && this.onda.setPosition(Math.round(this.frente), this.yb);
    if (this.onda?.active) {   // enquanto a cauda da onda ainda passa por cima do dono, ela fica atrás dele (o Kakashi não some na água); depois, na frente de todos
      const cauda = this.frente - this.olhar * this.onda.displayWidth, sobreDono = (this.dono.x - cauda) * this.olhar > -10;
      this.onda.setDepth(sobreDono ? PROF.LUTADORES + this.dono.y - 0.5 : PROF.LUTADORES + this.ch.yMax + 2);
    }
  }
}

// ---------- Gaara A: Sabaku Taisō ----------
// `marAreia: { aviso 30, preso 90, presoChefe 36, danoPrender 10, dano 70, lanca 360, passo 110, fxMar "fx:areia_mar", fxTsunami "fx:areia_tsunami" }`.
// A areia cobre o chão da parte visível da fase (`aviso` quadros); quem está no chão (z ≤ 6) é pego: `danoPrender` + amarrado `preso` quadros
// (chefe `presoChefe`). Depois a onda sobe e desaba em toda a faixa: `dano`, derruba e lança — pega também quem estava no ar.
const MA = { aviso: 30, preso: 90, presoChefe: 36, danoPrender: 10, dano: 70, lanca: 360, passo: 160, picoTsunami: 20, fxMar: 'fx:areia_mar', fxTsunami: 'fx:areia_tsunami' };

class MarAreia extends Base {
  constructor(L, g) {
    super(L, g, MA, 'marAreia');
    [this.xa, this.xb] = tela(this.scene);
    this.ch = chao(this.scene, L); this.presos = []; this.etapa = 0;
    if (temFx(this.scene, this.c.fxMar)) {
      const w = this.scene.textures.getFrame(this.c.fxMar, 0)?.width || 128;
      const hf = this.scene.textures.getFrame(this.c.fxMar, 0)?.height || 64;   // faixa de 320×64: ladrilha em x (passo w-20) e em linhas até cobrir o chão visível
      let lin = 0;
      for (let yb = this.ch.yMax + 10; yb > this.ch.yMin + 8; yb -= Math.round(hf * 0.42), lin++)
        for (let x = this.xa + w / 2 - 8 - (lin % 2) * w / 2; x < this.xb + w / 2; x += w - 20) this.fx(this.c.fxMar, x, yb, { ancora: 'base', laco: true, depth: PROF.CHAO + 45 + lin * 0.01, flipX: lin % 2 === 1 })?.setAlpha(0);
    }
  }
  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, dq = dt * QPS;
    this.q += dq;
    if (!this.donoVivo()) { this.destruir(); return; }
    const golpeQ = c.aviso + c.preso;
    for (const s of this.sprs) s.active && s.setAlpha(Math.min(1, this.q / 12) * (this.q > golpeQ ? Math.max(0, 1 - (this.q - golpeQ) / 20) : 1));
    if (this.etapa === 0 && this.q >= c.aviso) {
      this.etapa = 1;
      for (const a of alvos || []) {
        if (!inimigoVivo(L, a) || (a.z ?? 0) > 6 || a.x < this.xa - 10 || a.x > this.xb + 10) continue;
        const g = this.golpe('ta1', { dano: c.danoPrender, empurrao: 0, pausa: 3, status: [{ tipo: 'amarrado', duracao: (a.chefe ? c.presoChefe : c.preso) / QPS }] });
        if (golpear(L, a, g, this.origem(a.x - this.olhar, a.y))) this.presos.push(a);
      }
      tremer(this.scene, 140, 0.006);
    }
    if (this.etapa === 1 && !this.ondaSaiu && this.q >= golpeQ - (temFx(this.scene, c.fxTsunami) ? c.picoTsunami : 0)) {   // a folha sobe antes: o q4 (desaba) cai no acerto
      this.ondaSaiu = true;
      let n = 0;
      for (let x = this.xa + c.passo / 2; x < this.xb; x += c.passo) if (this.fx(c.fxTsunami, x, this.ch.yMax + 6, { ancora: 'base', depth: PROF.LUTADORES + this.ch.yMax + 2, flipX: n++ % 2 === 1 })) this.temOnda = true;
    }
    if (this.etapa === 1 && this.q >= golpeQ) {
      this.etapa = 2;
      for (const a of alvos || []) {
        if (!inimigoVivo(L, a) || a.x < this.xa - 20 || a.x > this.xb + 20) continue;
        golpear(L, a, this.golpe('ta2', { dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 10, quebraDefesa: true, pausa: 10 }), this.origem(a.x - this.olhar, a.y));
      }
      tremer(this.scene, 260, 0.02);
    }
    this.desenhar();
    if (this.q >= golpeQ + 24) this.destruir();
  }
  desenhar() {
    const gr = this.gr.clear(), c = this.c, golpeQ = c.aviso + c.preso, ya = this.ch.yMin - 6, yb = this.ch.yMax + 8;
    const a = Math.min(1, this.q / 12) * (this.q > golpeQ ? Math.max(0, 1 - (this.q - golpeQ) / 20) : 1);
    gr.setDepth(PROF.CHAO + 44).fillStyle(0xc8a060, (this.sprs.length ? 0.6 : 0.82) * a).fillRect(this.xa - 6, ya, this.xb - this.xa + 12, yb - ya);   // fundo de areia (sob a folha, tapa a grama entre as ondas)
    if (!this.sprs.length) {   // ondas do mar de areia em código
      for (let y = ya + 6; y < yb; y += 9) for (let x = this.xa + ((y * 7) % 23); x < this.xb; x += 46) gr.fillStyle(0xf0d8a0, 0.85 * a).fillEllipse(x + Math.sin((this.q + y) * 0.15) * 4, y, 18, 3);
    }
    if (this.etapa === 1) for (const a of this.presos) if (a.vivo) gr.fillStyle(0xb08848, 0.95).fillEllipse(a.x, a.y, 40, 14);
    if (this.etapa === 2 && !this.temOnda) {   // onda em código: muralha que sobe e desaba
      const t = this.q - golpeQ, h = t < 8 ? 120 * t / 8 : Math.max(0, 120 * (1 - (t - 8) / 12));
      gr.setDepth(PROF.LUTADORES + this.ch.yMax + 2).fillStyle(0xb8904c, 0.9).fillRect(this.xa, yb - h, this.xb - this.xa, h).fillStyle(0xe8c890, 0.9).fillRect(this.xa, yb - h, this.xb - this.xa, 6);
    }
  }
}

// ---------- Gaara B: Shukaku de areia (Fūton: Mugen Sajin Daitoppa) ----------
// `shukakuSopro: { atras 46, disparo 34, velocidade 300, raio 56, faixa 40, acertos 5, intervalo 8, dano 16, fim 70,
//   fxSurgir "fx:shukaku_surgir", fxSopro "fx:shukaku_sopro", fxBala "fx:areia_bala_vento", fxEstouro "fx:areia_estouro" }`.
// O Shukaku surge `atras` px atrás do dono e sopra; no quadro `disparo` a bala parte da frente do dono e cruza a tela até a borda. Quem está na
// faixa (|dy| ≤ faixa) e a bala alcança é empurrado à frente dela e leva `acertos` de `dano` (o último derruba). Na borda estoura em areia.
const SH = { atras: 46, disparo: 46, velocidade: 300, raio: 56, faixa: 40, acertos: 5, intervalo: 8, dano: 16, fim: 76, alturaBala: 50, alturaBoca: 90, descida: 60, boca: 73,
  fxShukaku: 'fx:shukaku_areia', fxBala: 'fx:areia_bala_vento', fxEstouro: 'fx:areia_estouro' };

class ShukakuSopro extends Base {
  constructor(L, g) {
    super(L, g, SH, 'shukakuSopro');
    const [lo, hi] = tela(this.scene);
    this.borda = this.olhar > 0 ? hi : lo; this.sx = L.x - this.olhar * this.c.atras; this.sy = L.y;
    const meia = (this.scene.textures.exists(this.c.fxShukaku) ? this.scene.textures.getFrame(this.c.fxShukaku, 0)?.width : 120) / 2;   // encostado na borda: empurra o Shukaku para dentro da tela (não nasce cortado)
    this.sx = Phaser.Math.Clamp(this.sx, lo - 6 + meia, hi + 6 - meia); this.pegos = new Map();
    // Folha única de 8 quadros a 8 fps: q0–3 surge, q4–5 enche, q6–7 sopra (laço enquanto a bala sai), depois q3→q0 afunda. Quadros pelo código.
    if (this.scene.textures.exists(this.c.fxShukaku)) {
      this.surgiu = this.scene.add.sprite(Math.round(this.sx), Math.round(this.sy + 2), this.c.fxShukaku, 0).setOrigin(0.5, 1).setFlipX(this.olhar < 0).setDepth(PROF.LUTADORES + this.sy - 1);
      this.sprs.push(this.surgiu);
    }
  }
  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, dq = dt * QPS;
    this.q += dq;
    if (!this.donoVivo()) { this.destruir(); return; }
    if (this.surgiu?.active) {
      const qf = this.q * 8 / QPS, qFim = c.fim * 8 / QPS;   // quadro da folha
      const f = this.q < c.fim ? (qf < 6 ? Math.floor(qf) : 6 + (Math.floor(qf) % 2)) : Math.max(0, 3 - Math.floor(qf - qFim));
      this.surgiu.setFrame(f);
      if (this.q >= c.fim && qf - qFim >= 4) this.surgiu.setAlpha(Math.max(0, 1 - (qf - qFim - 4) / 2));
    }
    if (this.q >= c.disparo && this.bx == null) { this.bx = this.sx + this.olhar * c.boca; this.by = L.y; this.bx0 = this.bx; this.bala = this.fx(c.fxBala, this.bx, this.by - c.alturaBoca, { laco: true, depth: PROF.EFEITOS }); tremer(this.scene, 120, 0.01); }
    if (this.bx != null && this.estourou == null) {
      this.bx += this.olhar * c.velocidade * dt;
      if ((this.bx - this.borda) * this.olhar >= 0) {
        this.bx = this.borda; this.estourou = this.q; this.bala?.destroy?.();
        if (!this.fx(c.fxEstouro, this.borda - this.olhar * 10, this.by + 2, { ancora: 'base', depth: PROF.EFEITOS })) this.poeira = true;
        tremer(this.scene, 200, 0.014);
      }
      this.bala?.active && this.bala.setPosition(Math.round(this.bx), Math.round(this.by - this.alturaAgora()));
      apagarProjeteis(L, (p) => Math.abs(p.x - this.bx) <= c.raio && Math.abs(p.y - this.by) <= c.faixa + 10);
      for (const a of alvos || []) {
        if (!inimigoVivo(L, a) || this.pegos.has(a) || Math.abs(a.y - this.by) > c.faixa || Math.abs(a.x - this.bx) > c.raio) continue;
        this.pegos.set(a, { q: 0, n: 0 });
      }
    }
    for (const [a, p] of this.pegos) {
      if (!inimigoVivo(L, a)) { this.pegos.delete(a); continue; }
      p.q += dq;
      if (this.estourou == null && a.estado !== 'ko') { const nx = this.bx + this.olhar * c.raio * 0.5; if ((nx - a.x) * this.olhar > 0) a.x = a.chefe ? a.x + (nx - a.x) * 0.3 : nx; }
      while (p.n < c.acertos && p.q >= p.n * c.intervalo) {
        p.n++;
        const ultimo = p.n === c.acertos;
        golpear(L, a, this.golpe('sh' + p.n, { dano: c.dano, derruba: ultimo, lanca: ultimo ? 240 : undefined, empurrao: ultimo ? 30 : 0, atordoamento: ultimo ? 0 : 20, quebraDefesa: true, pausa: 3 }), this.origem(this.bx - this.olhar * 10, a.y));
      }
    }
    this.desenhar();
    if (this.q >= c.fim + (this.surgiu ? 46 : 14) && this.estourou != null && [...this.pegos.values()].every((p) => p.n >= c.acertos)) this.destruir();
  }
  // Altura da bala: sai da boca (`alturaBoca`) e desce até `alturaBala` (peito do alvo) nos primeiros `descida` px de voo.
  alturaAgora() { const c = this.c, k = Math.min(1, Math.abs(this.bx - this.bx0) / c.descida); return c.alturaBoca + (c.alturaBala - c.alturaBoca) * k; }
  desenhar() {
    const gr = this.gr.clear(), c = this.c;
    if (!this.surgiu) {   // Shukaku em código: tronco e cabeça de areia que sobem e afundam
      const sobe = Math.min(1, this.q / 10), desce = this.q > c.fim ? Math.max(0, 1 - (this.q - c.fim) / 12) : 1, h = 150 * sobe * desce, inch = this.q > 20 && this.q < c.disparo ? 1.15 : 1;
      gr.setDepth(PROF.LUTADORES + this.sy - 1).fillStyle(0xb8904c, 0.95).fillEllipse(this.sx, this.sy - h * 0.4, 96 * inch, h * 0.8);
      gr.fillStyle(0xa07838, 1).fillCircle(this.sx + this.olhar * 18, this.sy - h * 0.85, 26 * sobe * desce);
      gr.fillStyle(0x203060, 1).fillCircle(this.sx + this.olhar * 26, this.sy - h * 0.88, 4 * sobe * desce);
    }
    if (this.bx != null && !this.bala && this.estourou == null) {   // bala em código
      const y = this.by - this.alturaAgora();
      gr.setDepth(PROF.EFEITOS).fillStyle(0xd8b070, 0.85).fillCircle(this.bx, y, 34).fillStyle(0xf0dcb0, 0.8).fillCircle(this.bx + this.olhar * 8, y - 4, 20);
      for (let j = 0; j < 4; j++) gr.lineStyle(2, 0xffffff, 0.7).lineBetween(this.bx - this.olhar * (40 + j * 14), y - 20 + j * 13, this.bx - this.olhar * (90 + j * 14), y - 20 + j * 13);
    }
    if (this.poeira && this.estourou != null) { const t = this.q - this.estourou, a = Math.max(0, 1 - t / 16); gr.setDepth(PROF.EFEITOS).fillStyle(0xd8b070, 0.8 * a).fillCircle(this.bx, this.by - 30, 30 + t * 3); }
  }
}
