// FRENTE 4 — Tsunade (2026-12-15, nota tsunade_para_frente4.md da Frente 1).
//
// `katsuyu: { x 70, duracao 360, intervalo 120, alcance 130, faixa 22, dano 18, veneno 2, cura 0.03, raioCura 130, fx "fx:tsunade_katsuyu" }`
//   (L, Kuchiyose: Katsuyu): no tique `inicio` a lesma pequena nasce `x` px à frente (quadros 0–2 da folha = fumaça) e fica parada no quadro 3.
//   A cada `intervalo` quadros vira para o inimigo mais perto, empina e cospe (quadros 4–7): no quadro 6 o ácido acerta quem estiver na
//   linha (até `alcance` px, |dy| ≤ `faixa`), envenena e deixa `fx:tsunade_acido` no chão; a cada cuspe cura `cura` da vida máx. da Tsunade e
//   dos aliados a até `raioCura`. Some em fumaça depois de `duracao` quadros (ou se a dona cair). Uma por vez.
//
// `tsutenkyaku: { pe 40, dano 90, atordoamento 60, alturaMax 14, fendas 3, passoFenda 150, escalaFenda 2, escalaOkasho 1.6,
//   gigante true, atrasoGigante 10, acidos 6, danoAcido 60, veneno 3, lancaAcido 200 }` (secreto Tsūtenkyaku): no tique `inicio` (o calcanhar
//   desce) a tela treme, `fx:tsunade_okasho` grande no pé e `fendas` rachaduras correm para os DOIS lados; acerta todo inimigo na tela que
//   está no chão (z ≤ alturaMax: quem está no ar escapa) e o deixa atordoado. Depois a Katsuyu GIGANTE surge atrás dela
//   (`fx:tsunade_katsuyu_gigante`) e, no pico do jorro (quadro 3 da folha), o ácido cai por toda a frente (`acidos` respingos) e acerta de novo
//   quem ficou no chão: dano, veneno, derruba e lança.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';
import { aliadosDe } from './Tecnicas.js';

export const temTecnicaTsunade = (g) => !!(g.katsuyu || g.tsutenkyaku || g.rajada);

export function tecnicaTsunade(L, g) {
  if (g.katsuyu) {
    for (const p of L.projeteis) if (p.katsuyuPequena && p.vivo) p.sumir();
    L.projeteis.push(new Katsuyu(L, g));
  }
  if (g.tsutenkyaku) L.projeteis.push(new Tsutenkyaku(L, g));
  if (g.rajada) L.projeteis.push(new Rajada(L, g));
}

const golpeDe = (g, tag, extra) => ({ nome: g.nome, tipoDano: 'jutsu', ganhoChakra: 0, pausa: 4, naoCopiavel: true, fxAcerto: false, ...extra, evento: `${g.evento}:${tag}` });
const FX_ACIDO = 'fx:tsunade_acido', FX_OKASHO = 'fx:tsunade_okasho', FX_FENDA = 'fx:tsunade_fenda';
const naTela = (s, a, folga = 20) => { const c = s.cameras.main; return a.x >= c.scrollX - folga && a.x <= c.scrollX + c.width + folga; };

function curar(L, a, fracao) {
  if (!a || !a.vivo || a.removido || a.vida <= 0 || !a.vidaMax) return;
  a.vida = Math.min(a.vidaMax, a.vida + Math.round(a.vidaMax * fracao));
  a.atualizarDesgaste?.(); a.emitirVida?.();
}

// ---------- Katsuyu pequena ----------
const KAT = { x: 70, duracao: 360, intervalo: 120, alcance: 130, faixa: 22, dano: 18, veneno: 2, cura: 0.03, raioCura: 130, fx: 'fx:tsunade_katsuyu', qQuadro: 6 };

class Katsuyu extends Base {
  constructor(L, g) {
    super(L, g, KAT, 'katsuyu');
    this.katsuyuPequena = true;
    const c = this.c, ch = this.scene.chao;
    this.x = L.x + this.olhar * c.x; this.y = L.y;
    const [x0, x1] = L.limitesX?.() || [-Infinity, Infinity];
    this.x = Math.max(x0 + 20, Math.min(x1 - 20, this.x));
    if (ch) this.y = Math.max(ch.yMin, Math.min(ch.yMax, this.y));
    this.spr = this.fx(c.fx, this.x, this.y, { laco: true, ancora: 'base', depth: PROF.LUTADORES + this.y });
    if (this.spr) { this.spr.anims.stop(); this.spr.setFrame(0); }
    this.proxCuspe = 18 + 30;   // o 1º cuspe logo depois de aparecer
    this.cuspe = -1;            // quadros desde o início do cuspe atual (-1 = parada)
  }
  quadro(i) { if (this.spr?.active) this.spr.setFrame(i); }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, k = dt * QPS;
    this.q += k;
    if (!this.donoVivo() || this.q >= c.duracao) { this.sumir(); return; }
    if (this.q < 3 * c.qQuadro) { this.quadro(Math.floor(this.q / c.qQuadro)); return; }   // 0–2: fumaça
    if (this.cuspe < 0) {
      this.quadro(3);
      if (this.q >= this.proxCuspe) { this.cuspe = 0; this.mirar(); }
      return;
    }
    const antes = this.cuspe; this.cuspe += k;
    const f = 4 + Math.floor(this.cuspe / c.qQuadro);
    if (antes < 2 * c.qQuadro && this.cuspe >= 2 * c.qQuadro) this.cuspir();   // quadro 6 = jato
    if (f > 7) { this.cuspe = -1; this.proxCuspe = this.q + c.intervalo; this.quadro(3); } else this.quadro(f);
  }
  mirar() {
    const L = this.dono;
    const alvos = (L.alvosCache || this.scene.inimigos || []).filter((a) => inimigoVivo(L, a));
    if (!alvos.length) return;
    const a = alvos.reduce((m, b) => (Math.abs(b.x - this.x) < Math.abs(m.x - this.x) ? b : m));
    if (Math.abs(a.x - this.x) > 4) this.olhar = a.x > this.x ? 1 : -1;
    this.spr?.setFlipX(this.olhar < 0);
  }
  cuspir() {
    const L = this.dono, c = this.c;
    let ponto = null;
    for (const a of L.alvosCache || this.scene.inimigos || []) {
      if (!inimigoVivo(L, a)) continue;
      const dx = (a.x - this.x) * this.olhar;
      if (dx < 0 || dx > c.alcance || Math.abs(a.y - this.y) > c.faixa) continue;
      if (golpear(L, a, golpeDe(this.g, 'k' + Math.round(this.q), { dano: c.dano, atordoamento: 20, empurrao: 10, status: [{ tipo: 'veneno', duracao: 4, stacks: c.veneno }] }), this.origem(this.x, this.y))) {
        if (!ponto || Math.abs(a.x - this.x) < Math.abs(ponto[0] - this.x)) ponto = [a.x, a.y];
      }
    }
    const [px, py] = ponto || [this.x + this.olhar * c.alcance * 0.8, this.y];
    tocarFx(this.scene, FX_ACIDO, px, py + 2, { ancora: 'base', flipX: this.olhar < 0, depth: PROF.LUTADORES + py + 1 });
    for (const a of [L, ...aliadosDe(L)]) if (a === L || Math.hypot(a.x - this.x, (a.y - this.y) * 2) <= c.raioCura) curar(L, a, c.cura);
  }
  sumir() {
    if (!this.vivo) return;
    if (this.spr?.active) tocarFx(this.scene, 'fx:fumaca', this.x, this.y - 24, { depth: PROF.EFEITOS });
    this.destruir();
  }
}

// ---------- Roteiro de quadros do corpo (rodada 3) ----------
// `roteiro: [[quadro, tiques], ...]`: a técnica nasce no tique 1 do golpe e comanda a tira do corpo quadro a quadro (segura a carga, laço
// dos socos, pausa no impacto), porque o fps fixo da tira não dá esses tempos. O z vem do `alturaGolpe` do golpe (mesmo relógio).
const ROT = (passos) => { let t = 0; return passos.map(([f, d]) => { const r = { f, t0: t, t1: t + d }; t += d; return r; }); };
function corpoNoRoteiro(ent) {
  const L = ent.dono, sp = L.corpo?.anims;
  if (!sp || !ent.rot.length || !ent.noGolpe()) return;
  if (!ent.anim) ent.anim = sp.currentAnim;
  if (!ent.anim || sp.currentAnim !== ent.anim) return;
  const e = ent.rot.find((r) => ent.q < r.t1) || ent.rot[ent.rot.length - 1];
  const fr = ent.anim.frames[Math.min(e.f, ent.anim.frames.length - 1)];
  if (!sp.isPaused || sp.currentFrame !== fr) sp.pause(fr);
}
const quandoQuadro = (rot, f, n = 1) => { let k = 0; for (const r of rot) if (r.f === f && ++k === n) return r.t0; return Infinity; };

// clarão branco pelo relógio da técnica (tween não serve: a pausa de impacto/câmera lenta o segura e a tela ficava branca)
function clarao(ent, q = 10, a = 0.85) {
  const s = ent.scene;
  const r = s.add.rectangle(0, 0, s.scale.width, s.scale.height, 0xffffff, a).setOrigin(0).setScrollFactor(0).setDepth(PROF.FRENTE + 50);
  ent.claroes.push({ r, q0: ent.q, q, a }); ent.sprs.push(r);
}
function passoClarao(ent) {
  for (const f of ent.claroes) if (f.r.active) { const k = (ent.q - f.q0) / f.q; if (k >= 1) f.r.destroy(); else f.r.setAlpha(f.a * (1 - k) * (1 - k)); }
  ent.claroes = ent.claroes.filter((f) => f.r.active);
}
// parede de rochas que brota do ponto para os dois lados (`aneis` = quantas paredes seguidas por lado, cada uma `atraso` tiques depois)
function ondaRochas(ent, px, py, lados, escala, aneis, atraso, tag) {
  for (let k = 0; k < aneis; k++) for (const lado of lados) ent.depois(ent.q + k * atraso, `${tag}${k}${lado}`, () => {
    const spr = tocarFx(ent.scene, 'fx:tsunade_onda_rochas', px + lado * k * 300 * escala * 0.9, py + 3, { ancora: 'base', escala, flipX: lado < 0, depth: PROF.LUTADORES + py + 4 });
    spr?.setOrigin(lado > 0 ? 0 : 1, 1);
  });
}
const naTelaTodos = (L, s, zMax = Infinity) => (L.alvosCache || s.inimigos || []).filter((a) => inimigoVivo(L, a) && naTela(s, a) && (a.z ?? 0) <= zMax);

class Agendado extends Base {
  constructor(L, g, pad, chave) { super(L, g, pad, chave); this.feitos = new Set(); this.agenda = []; this.claroes = []; this.rot = ROT(this.c.roteiro || []); }
  depois(q, id, fn) { if (this.feitos.has(id)) return; if (this.q >= q) { this.feitos.add(id); fn(); } else if (!this.agenda.some((a) => a.id === id)) this.agenda.push({ q, id, fn }); }
  rodarAgenda() {
    passoClarao(this); for (const a of this.agenda.slice()) if (this.q >= a.q && !this.feitos.has(a.id)) { this.feitos.add(a.id); this.agenda.splice(this.agenda.indexOf(a), 1); a.fn(); } }
}

// ---------- Secreto: Tsūtenkyaku (rodada 3) ----------
// Tira `secreto` de 37 quadros: invocação (0–6, palma no quadro 3 → `fx:tsunade_katsuyu_invocacao` vira a gigante parada), carga ~1 s (7–13:
// tremor leve e fendas pequenas sob os pés), impulso (14–15), super salto que sai pelo topo da tela (16–21; só a marca no chão cresce),
// queda em machado (22–29) e impacto no quadro 30: `fx:tsunade_impacto_colossal`, paredes de rocha (`fx:tsunade_onda_rochas`) para os dois
// lados, cratera e fendas, clarão, tremor forte; derruba todo mundo no chão na tela. Ajoelhada (31–36) enquanto a gigante cospe o ácido.
const TSU = { pe: 40, dano: 120, alturaMax: 14, fendas: 3, passoFenda: 150, atrasoFenda: 4, escalaFenda: 2.4, escalaColossal: 1.2, escalaOnda: 1,
  aneis: 1, escalaCratera: 2, tremor: 0.045, lancaImpacto: 140, distGigante: 140, qInvocacao: 6, gigante: true, atrasoGigante: 8, qGigante: 7.5,
  acidos: 6, passoAcido: 70, atrasoAcido: 3, escalaAcido: 1.7, danoAcido: 60, veneno: 3, lancaAcido: 200, fimDepois: 80,
  roteiro: [[0, 5], [1, 5], [2, 5], [3, 10], [4, 10], [5, 10], [6, 10], [7, 11], [8, 11], [9, 11], [10, 11], [11, 11], [12, 11], [13, 11],
    [14, 7], [15, 7], [16, 4], [17, 4], [18, 4], [19, 12], [20, 12], [21, 12], [22, 3], [23, 3], [24, 3], [25, 3], [26, 3], [27, 3], [28, 3], [29, 3],
    [30, 14], [31, 12], [32, 12], [33, 12], [34, 12], [35, 12], [36, 12]] };

class Tsutenkyaku extends Agendado {
  constructor(L, g) {
    super(L, g, TSU, 'tsutenkyaku');
    this.gx = L.x - this.olhar * this.c.distGigante; this.gy = L.y;
    this.tPalma = quandoQuadro(this.rot, 3); this.tImpacto = quandoQuadro(this.rot, 30);
    this.tCarga = [quandoQuadro(this.rot, 7), quandoQuadro(this.rot, 14)]; this.tSalto = [quandoQuadro(this.rot, 16), this.tImpacto];
    if (!isFinite(this.tImpacto)) this.tImpacto = 0;
  }
  invocar() {
    if (!this.c.gigante) return;
    this.inv = this.fx('fx:tsunade_katsuyu_invocacao', this.gx, this.gy - 6, { laco: true, ancora: 'base', depth: PROF.LUTADORES + this.gy - 40 });
    if (this.inv) { this.inv.anims.stop(); this.inv.setFrame(0); }
    this.qInv = this.q;
  }
  gigante() {
    if (this.gig) return;
    this.gig = this.fx('fx:tsunade_katsuyu_gigante', this.gx, this.gy - 6, { laco: true, ancora: 'base', depth: PROF.LUTADORES + this.gy - 40 });
    if (this.gig) { this.gig.anims.stop(); this.gig.setFrame(0); }
    if (this.inv?.active) this.inv.destroy(); this.inv = null;
  }
  fenda(px, py, lado, k, escala) {
    const c = this.c, x = px + lado * k * c.passoFenda * (escala / 2);
    const spr = tocarFx(this.scene, FX_FENDA, x, py + 3, { ancora: 'base', escala, flipX: lado < 0, depth: PROF.LUTADORES + py - 1 });
    spr?.setOrigin(lado > 0 ? 0 : 1, 1);
  }
  impacto() {
    const L = this.dono, c = this.c, s = this.scene, px = L.x + this.olhar * c.pe, py = L.y;
    this.gr?.clear();
    clarao(this, 10); tremer(s, 700, c.tremor);
    tocarFx(s, 'fx:cratera', px, py + 3, { ancora: 'base', escala: c.escalaCratera, depth: PROF.LUTADORES + py - 2 });
    tocarFx(s, 'fx:tsunade_impacto_colossal', px, py + 4, { ancora: 'base', escala: c.escalaColossal, depth: PROF.LUTADORES + py + 6 });
    ondaRochas(this, px, py, [1, -1], c.escalaOnda, c.aneis, 6, 'onda');
    for (let k = 0; k < c.fendas; k++) this.depois(this.q + k * c.atrasoFenda, 'f' + k, () => { this.fenda(px, py, 1, k, c.escalaFenda); this.fenda(px, py, -1, k, c.escalaFenda); });
    for (const a of naTelaTodos(L, s, c.alturaMax))
      golpear(L, a, golpeDe(this.g, 'impacto', { dano: c.dano, derruba: true, lanca: c.lancaImpacto, empurrao: 40, pausa: 10 }));
  }
  marca() {   // a marca da queda cresce no chão enquanto ela está fora da tela
    const L = this.dono, [t0, t1] = this.tSalto, k = Math.max(0, Math.min(1, (this.q - t0) / Math.max(1, t1 - t0)));
    if (!this.gr) return;
    this.gr.clear().setDepth(PROF.LUTADORES + L.y - 3);
    this.gr.fillStyle(0x000000, 0.2 + 0.35 * k).fillEllipse(L.x + this.olhar * this.c.pe * k, L.y + 1, 14 + 60 * k, 4 + 14 * k);
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, s = this.scene, I = this.tImpacto;
    this.q += dt * QPS;
    corpoNoRoteiro(this);
    this.rodarAgenda();
    this.depois(this.tPalma, 'palma', () => this.invocar());
    if (this.inv?.active) { const f = Math.floor((this.q - this.qInv) / c.qInvocacao); if (f < 8) this.inv.setFrame(f); else this.gigante(); }
    if (this.q >= this.tCarga[0] && this.q < this.tCarga[1]) {   // carga: tremor leve e fendas pequenas sob os pés
      const n = Math.floor((this.q - this.tCarga[0]) / 22);
      this.depois(this.tCarga[0] + n * 22, 'carga' + n, () => {
        tremer(s, 200, 0.005 + 0.002 * n);
        this.fenda(L.x - this.olhar * 4, L.y, n % 2 ? -1 : 1, 0, 0.7 + 0.15 * n);
      });
    }
    if (this.q >= this.tSalto[0] && this.q < I) this.marca();
    this.depois(I, 'impacto', () => this.impacto());
    if (!c.gigante) { if (this.q > I + 60) this.destruir(); return; }
    const g0 = I + c.atrasoGigante;
    this.depois(g0, 'gig', () => this.gigante());
    if (this.gig?.active && this.q >= g0) this.gig.setFrame(Math.min(5, 1 + Math.floor((this.q - g0) / c.qGigante)));
    const pico = g0 + 2 * c.qGigante;   // quadro 3 da folha = jorro
    for (let i = 0; i < c.acidos; i++) {
      this.depois(pico + i * c.atrasoAcido, 'a' + i, () => {
        const ch = s.chao, y = ch ? ch.yMin + ((i * 37) % 100) / 100 * (ch.yMax - ch.yMin) : L.y;
        const x = this.gx + this.olhar * (190 + i * c.passoAcido);
        tocarFx(s, FX_ACIDO, x, y + 2, { ancora: 'base', escala: c.escalaAcido, flipX: this.olhar < 0, depth: PROF.LUTADORES + y + 1 });
      });
    }
    this.depois(pico + 2, 'acido', () => {   // quem não estava caído (ou chegou depois) leva o ácido
      tremer(s, 260, 0.01);
      for (const a of naTelaTodos(L, s, c.alturaMax))
        golpear(L, a, golpeDe(this.g, 'acido', { dano: c.danoAcido, derruba: true, lanca: c.lancaAcido, empurrao: 30, pausa: 8,
          status: [{ tipo: 'veneno', duracao: 5, stacks: c.veneno }] }));
    });
    if (this.q >= g0 + c.fimDepois) {
      if (this.gig?.active) tocarFx(s, 'fx:fumaca_grande', this.gx, this.gy - 70, { escala: 1.6, depth: PROF.LUTADORES + this.gy - 39 });
      this.destruir();
    }
  }
}

// ---------- Secreto do Byakugō: Rajada do Byakugō (rodada 3) ----------
// Tira `byakugo_secreto` de 42 quadros: poder (0–5, `fx:tsunade_byakugo_poder` e tremor), rajada de 10 socos avançando ~120 px (6–14 em laço;
// braço estendido em 6, 7, 9–14 = um soco), socão (15–21, acerto no 18: Ōkashō grande, empurra longe e deixa tonto), salto (22–27) e
// martelo duplo no quadro 32: impacto colossal + paredes de rocha para os dois lados (2 anéis), cratera, clarão e tremor máximo; acerta
// TODO inimigo na tela (até quem está no ar), derruba e lança. Ajoelhada até o 41; as 2 Katsuyu pequenas curam no fim.
const RAJ = { distPreso: 38, alcance: 84, faixa: 24, danoSoco: 14, avancoTotal: 120, socos: [6, 7, 9, 10, 11, 12, 13, 14], danoSocao: 110, empurraoSocao: 130,
  tontoSocao: 100, escalaSocao: 2.2, danoMartelo: 160, lancaMartelo: 260, escalaColossal: 1.4, escalaOnda: 1, aneis: 2, escalaCratera: 2.2,
  cura: 0.1, fimDepois: 110,
  roteiro: [[0, 8], [1, 8], [2, 10], [3, 10], [4, 10], [5, 10],
    [6, 4], [7, 4], [8, 4], [9, 4], [10, 4], [11, 4], [12, 4], [13, 4], [14, 4], [6, 4], [7, 4],
    [15, 5], [16, 5], [17, 5], [18, 12], [19, 5], [20, 5], [21, 5],
    [22, 4], [23, 4], [24, 4], [25, 4], [26, 4], [27, 4], [28, 5], [29, 5], [30, 5], [31, 6],
    [32, 14], [33, 8], [34, 8], [35, 8], [36, 8], [37, 8], [38, 8], [39, 8], [40, 8], [41, 8]] };

class Rajada extends Agendado {
  constructor(L, g) {
    super(L, g, RAJ, 'rajada');
    const c = this.c, r = this.rot;
    this.socosQ = r.filter((e, i) => i >= 6 && i < 17 && c.socos.includes(e.f)).map((e) => e.t0);
    this.tRajada = [quandoQuadro(r, 6), quandoQuadro(r, 15)];
    this.tSocao = quandoQuadro(r, 18); this.tMartelo = quandoQuadro(r, 32); this.tFim = r[r.length - 1].t1;
    this.xIni = L.x; this.presos = new Set();   // quem levou soco vai sendo empurrado à frente dela
  }
  alvos(x0, x1, faixa) {
    const L = this.dono;
    return (L.alvosCache || this.scene.inimigos || []).filter((a) => {
      if (!inimigoVivo(L, a) || (a.z ?? 0) > 70) return false;
      const dx = (a.x - L.x) * this.olhar; return dx >= x0 && dx <= x1 && Math.abs(a.y - L.y) <= faixa;
    });
  }
  poder() {
    const L = this.dono;
    tocarFx(this.scene, 'fx:tsunade_byakugo_poder', L.x, L.y + 2, { ancora: 'base', depth: PROF.LUTADORES + L.y + 3 });
    tremer(this.scene, 900, 0.008);
  }
  soco(k) {
    const L = this.dono, c = this.c;
    for (const a of this.alvos(-6, c.alcance, c.faixa)) {
      if (golpear(L, a, golpeDe(this.g, 's' + k, { dano: c.danoSoco, atordoamento: 30, empurrao: 3, pausa: 2 }))) {
        this.presos.add(a);
        tocarFx(this.scene, FX_OKASHO, a.x - this.olhar * 6, a.y + 1, { ancora: 'base', escala: 0.6, depth: PROF.LUTADORES + a.y + 2 });
      }
    }
  }
  socao() {
    const L = this.dono, c = this.c, s = this.scene;
    tremer(s, 360, 0.02);
    tocarFx(s, FX_OKASHO, L.x + this.olhar * 50, L.y + 2, { ancora: 'base', escala: c.escalaSocao, depth: PROF.LUTADORES + L.y + 2 });
    for (const a of this.alvos(-12, 170, 32))   // empurra longe e deixa tonto (sem derrubar): o martelo pega todo mundo depois
      golpear(L, a, golpeDe(this.g, 'socao', { dano: c.danoSocao, atordoamento: c.tontoSocao, empurrao: c.empurraoSocao, pausa: 12 }));
  }
  martelo() {
    const L = this.dono, c = this.c, s = this.scene, px = L.x + this.olhar * 30, py = L.y;
    clarao(this, 12, 0.9); tremer(s, 900, 0.06);
    tocarFx(s, 'fx:cratera', px, py + 3, { ancora: 'base', escala: c.escalaCratera, depth: PROF.LUTADORES + py - 2 });
    tocarFx(s, 'fx:tsunade_impacto_colossal', px, py + 4, { ancora: 'base', escala: c.escalaColossal, depth: PROF.LUTADORES + py + 6 });
    ondaRochas(this, px, py, [1, -1], c.escalaOnda, c.aneis, 6, 'onda');
    for (const lado of [1, -1]) for (let k = 0; k < 3; k++) {
      const spr = tocarFx(s, FX_FENDA, px + lado * k * 150, py + 3, { ancora: 'base', escala: 2.2, flipX: lado < 0, depth: PROF.LUTADORES + py - 1 });
      spr?.setOrigin(lado > 0 ? 0 : 1, 1);
    }
    for (const a of naTelaTodos(L, s))   // a tela toda, até quem ainda está no ar
      golpear(L, a, golpeDe(this.g, 'martelo', { dano: c.danoMartelo, derruba: true, lanca: c.lancaMartelo, empurrao: 50, pausa: 12, noAr: true, esmaga: true }));
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, k = dt * QPS;
    this.q += k;
    if (!this.donoVivo()) { this.destruir(); return; }
    corpoNoRoteiro(this);
    this.rodarAgenda();
    this.depois(0, 'poder', () => this.poder());
    const [r0, r1] = this.tRajada;
    if (this.q > r0 && this.q < r1 && this.noGolpe()) {   // avança socando
      const [x0, x1] = L.limitesX?.() || [-Infinity, Infinity];
      L.x = Math.max(x0, Math.min(x1, L.x + this.olhar * c.avancoTotal / (r1 - r0) * k));
    }
    if (this.q < this.tSocao + 2) for (const a of this.presos) if (inimigoVivo(L, a) && (a.x - L.x) * this.olhar < c.distPreso) a.x = L.x + this.olhar * c.distPreso;
    this.socosQ.forEach((q, i) => this.depois(q, 's' + i, () => this.soco(i)));
    this.depois(this.tSocao, 'socao', () => this.socao());
    this.depois(this.tMartelo, 'martelo', () => this.martelo());
    const tk = this.tMartelo + 40;
    this.depois(tk, 'kat', () => {
      for (const lado of [-1, 1]) tocarFx(this.scene, 'fx:tsunade_katsuyu', L.x + lado * 52, L.y + 1, { ancora: 'base', flipX: lado > 0, depth: PROF.LUTADORES + L.y + 1 });
      tocarFx(this.scene, 'fx:tsunade_cura', L.x, L.y - 40, { depth: PROF.EFEITOS });
    });
    this.depois(tk + 36, 'cura', () => { for (const a of [L, ...aliadosDe(L)]) if (a === L || Math.hypot(a.x - L.x, (a.y - L.y) * 2) <= 140) curar(L, a, c.cura); });
    if (this.q >= this.tMartelo + c.fimDepois) this.destruir();
  }
}
