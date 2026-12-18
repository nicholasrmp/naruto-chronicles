// FRENTE PERSONAGENS (Frente 4) — Kankurō e as marionetes (2026-12-13, docs/neji_shino_kankuro_jogaveis.md §2–3, DESIGN §4.18).
// Arte da Frente 1: data/characters/karasu.json e kuroari.json (224×160, âncora no chão x=112 y=156; `desmembrar` 320×160 com origemX 0.35),
// carregados pelo data/inimigos.json como o Manda. Nota da arte: side-session-notes/kankuro_arte_para_frente4.md.
//
// O KARASU é uma entidade presa ao dono (`L.marionete`, na lista `projeteis`), criada sozinha quando o def tem `marionete: {...}`:
// - segue o Kankurō a `dx` (60) px à frente, com inércia, flutuando (z 10 ± 3 por código, sombra no chão), virando com o olhar dele;
// - golpe do Kankurō com `karasu: "<tira>"` (ou lista de tiras em sequência, ou { anim, avanco, de, ate }) faz o Karasu tocar a tira no
//   mesmo quadro em que o golpe começa. O golpe continua sendo do Kankurō: tempos, dano e evento no data/golpes/kankuro.json, e a caixa com
//   `deMarionete: true` é medida a partir do x/y do Karasu (Lutador.atinge);
// - `avanco` (px) desloca o Karasu entre os quadros `de` e `ate` do golpe (Investida); depois ele volta pela inércia;
// - Kankurō em dano/caído/KO: o Karasu desaba (`caido`) e fica no chão; quando o Kankurō volta a agir ele se recompõe (`recompor`);
// - fios de chakra (linhas azuis que balançam) dos dedos do Kankurō (`fios.kankuro[anim][quadro]`) à pegada do Karasu (`fios.karasu`).
// Sem vida, sem IA e sem caixa de dano: golpe nele não conta. Sem a arte: desenho provisório em código.
//
// Campos de golpe (disparam no tique `inicio`, como as outras técnicas instantâneas):
// - `agulhasKarasu: { tempos [0, 8], velocidade 320, alcance 300, dano 22, ry 16, veneno 4 s, maxVeneno 2 }` (L): leques de senbon da boca do Karasu.
// - `nuvemVeneno: { dx 64, duracao 240, rx 72, ry 24, intervalo 30, veneno 2 s, 1 stack a cada 2 tiques, maxVeneno 3 }` (BJ): nuvem roxa no chão à frente do Karasu, 4 s.
// - `kuroari: { alcance 230, prende 180, dano 30 }` (CK): o Kuroari surge no inimigo à frente, abre, fecha no q6 e prende 3 s (amarrado).
// - `kikiIppatsu: { alcance 320, dano 200, area { rx 95, ry 30, dano 70 }, veneno 5 s, stacks 2, maxVeneno 3 }` (secreto Kurohigi: Kiki Ippatsu):
//   o Kuroari prende, o Karasu vai até ele e se desmembra, as lâminas atravessam o barril (fx:kiki_ippatsu), explosão de veneno, Kuroari some.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, fxSegurado, tremer } from './efeitos.js';
import { Dados } from '../core/Dados.js';
import { aplicarSegurar } from './Desgaste.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

export const temTecnicaKankuro = (g) => !!(g.agulhasKarasu || g.nuvemVeneno || g.kuroari || g.kikiIppatsu);

export function tecnicaKankuro(L, g) {
  if (g.agulhasKarasu) L.projeteis.push(new Agulhas(L, g));
  if (g.nuvemVeneno) L.projeteis.push(new NuvemVeneno(L, g));
  if (g.kuroari) L.projeteis.push(new Kuroari(L, g, { ...KU, ...g.kuroari }));
  if (g.kikiIppatsu) L.projeteis.push(new KikiIppatsu(L, g));
}

/** Cria o Karasu quando o def pede (`marionete`) e ele ainda não existe (ou foi limpo com as entidades). Chamado a cada tique pelo Lutador. */
export function garantirMarionete(L) {
  if (!L.def?.marionete || L.removido || !L.scene?.add) return;
  if (L.marionete?.vivo) return;
  L.marionete = new Marionete(L);
  L.projeteis.push(L.marionete);
}

let serie = 0;
const QUEDA = ['dano', 'caido', 'ko', 'agarrado', 'arremessado', 'voando', 'lancado', 'atordoado'];
const quadroAtual = (spr) => Math.max(0, (spr?.anims?.currentFrame?.index ?? 1) - 1);
const nomeAnim = (spr) => (spr?.anims?.currentAnim?.key || '').split(':')[1]?.split('#')[0] || '';
const ponto = (tab, anim, i, padrao) => { const v = tab?.[anim]; if (!v) return padrao; return Array.isArray(v[0]) ? v[Math.min(i, v.length - 1)] : v; };
/** Quadros (60 Hz) até o início do quadro `i` da animação, com os quadros segurados. */
const ateQuadro = (scene, chave, i, padrao) => {
  const an = scene.anims.get(chave); if (!an) return padrao;
  return Math.round(an.frames.slice(0, i).reduce((t, f) => t + (f.duration || an.msPerFrame), 0) * QPS / 1000);
};

// ---------- Karasu ----------
const MAR = { dx: 60, inercia: 0.16, z: 10, oscila: 3, cor: 0x8fdcff, fios: {}, bocas: {} };

class Marionete {
  constructor(L) {
    this.dono = L; this.scene = L.scene; this.vivo = true; this.entidade = true; this.marioneteKankuro = true;
    this.c = { ...MAR, ...L.def.marionete };
    this.olhar = L.olhar || 1; this.x = L.x + this.olhar * this.c.dx; this.y = L.y; this.t = 0; this.zf = this.c.z;
    this.ev = null; this.caido = false; this.comando = null; this.golpeAnim = null;
    const s = this.scene;
    this.arte = s.anims.exists('karasu:flutuar');
    this.origens = {};
    if (this.arte) {
      try {
        const d = Dados.personagem(s, 'karasu'); aplicarSegurar(s, d);
        for (const [k, f] of Object.entries(d.folhas || {})) this.origens[k] = [f.origemX ?? d.desenho?.origemX ?? 0.5, f.origemY ?? d.desenho?.origemY ?? 0.975];
      } catch (e) { /* sem JSON: origem padrão */ }
      this.spr = s.add.sprite(this.x, this.y, s.anims.get('karasu:flutuar').frames[0].textureKey);
      this.tocar('flutuar', true);
    } else {
      this.spr = null;
    }
    this.gr = s.add.graphics();      // sombra e corpo provisório
    this.fios = s.add.graphics();
  }

  /** Toca uma tira do Karasu (ou lista em sequência). Laço só em flutuar/andar; `fica`: para no último quadro (caído), sem voltar a flutuar. */
  tocar(nome, laco = false, fica = false) {
    if (!this.arte) return;
    const lista = (Array.isArray(nome) ? nome : [nome]).filter((n) => this.scene.anims.exists(`karasu:${n}`));
    if (!lista.length) return;
    this.spr.play({ key: `karasu:${lista[0]}`, repeat: laco ? -1 : 0 });
    this.spr.chain();   // limpa a fila anterior
    const fila = lista.slice(1).map((n) => `karasu:${n}`);
    if (!laco && !fica) fila.push({ key: 'karasu:flutuar', repeat: -1 });
    if (fila.length) this.spr.chain(fila);
  }

  base() { const d = this.dono; return { x: d.x + (d.olhar || 1) * this.c.dx, y: d.y }; }

  atualizar(dt) {
    const d = this.dono, q = dt * QPS;
    if (!this.vivo) return;
    if (d.removido) { this.destruir(); return; }
    // pausa de impacto do Kankurō: o Karasu congela junto (senão a tira dele adianta a cada acerto e o quadro de contato desencontra)
    if (d.congelado > 0 && !this.caido) { if (this.spr?.anims.isPlaying) { this.spr.anims.pause(); this.pausado = true; } return; }
    if (this.pausado) { this.pausado = false; this.spr?.anims.resume(); }
    this.t += q;
    // queda: o Kankurō apanhou
    const cai = !d.vivo || QUEDA.includes(d.estado);
    if (cai && !this.caido) { this.caido = true; this.ev = null; this.comando = null; this.tocarQueda(); }
    else if (!cai && this.caido && d.estado !== 'levantando') { this.caido = false; this.tocar('recompor'); }
    // vitória: o Karasu comemora junto (laço)
    if (d.estado === 'vitoria' && !this.caido && this.arte && this.scene.anims.exists('karasu:vitoria') && nomeAnim(this.spr) !== 'vitoria') this.spr.play({ key: 'karasu:vitoria', repeat: -1 });
    else if (d.estado !== 'vitoria' && this.spr && nomeAnim(this.spr) === 'vitoria') this.tocar('flutuar', true);
    // golpe novo do Kankurō: a tira do Karasu começa junto
    const g = d.golpe;
    if (!this.caido && d.estado === 'golpe' && g && g.evento !== this.ev) {
      this.ev = g.evento; this.golpeAnim = g.karasu ?? null;
      const k = g.karasu;
      if (k) this.tocar(typeof k === 'object' && !Array.isArray(k) ? k.anim : k);
      // a tira começa no meio do tique (depois do preUpdate dos sprites): adianta o que o golpe já andou + 1 tique, para o quadro de contato cair no acerto
      if (k && this.spr?.anims.isPlaying) this.spr.anims.update(0, ((d.quadros || 0) + 1) * 1000 / 60);
    }
    // posição
    let { x: tx, y: ty } = this.base();
    if (this.comando) { tx = this.comando.x; ty = this.comando.y ?? ty; }
    else if (!this.caido) this.olhar = d.olhar || 1;
    const k = this.golpeAnim;
    if (!this.comando && !this.caido && d.estado === 'golpe' && d.golpe?.evento === this.ev && k && typeof k === 'object' && k.avanco) {
      const qq = d.quadros, de = k.de ?? 0, ate = k.ate ?? (d.golpe.inicio + d.golpe.ativo);
      const f = Math.max(0, Math.min(1, (qq - de) / Math.max(1, ate - de)));
      tx += this.olhar * k.avanco * f;
      this.x = tx;   // a investida é exata (sem inércia)
    } else if (this.caido) {
      // fica onde caiu
    } else {
      const a = Math.min(1, (this.comando?.inercia ?? this.c.inercia) * q);
      this.x += (tx - this.x) * a; this.y += (ty - this.y) * a;
    }
    if (this.comando?.olhar) this.olhar = this.comando.olhar;
    const ch = this.scene.chao; if (ch) this.y = Math.max(ch.yMin, Math.min(ch.yMax, this.y));
    // flutuar
    const alvoZ = this.caido ? 0 : this.c.z + Math.sin(this.t * 0.07) * this.c.oscila + (d.z > 0 ? d.z * 0.85 : 0);   // no ar o Karasu sobe com o Kankurō (corte aéreo)
    this.zf += (alvoZ - this.zf) * Math.min(1, 0.25 * q);
    this.desenhar();
  }

  tocarQueda() { this.tocar('caido', false, true); }

  desenhar() {
    const s = this.scene, d = this.dono, dep = PROF.LUTADORES + this.y + 0.3;
    this.gr.clear().setDepth(PROF.LUTADORES + this.y - 0.5);
    if ((this.comando?.alpha ?? 1) > 0) this.gr.fillStyle(0x000000, 0.22).fillEllipse(this.x, this.y, Math.max(16, 46 - this.zf), 9);   // escondido (Kiki Ippatsu): sem sombra
    if (this.spr) {
      const nome = nomeAnim(this.spr), [ox, oy] = this.origens[nome] || [0.5, 0.975];
      this.spr.setPosition(Math.round(this.x), Math.round(this.y - this.zf)).setFlipX(this.olhar < 0)
        .setOrigin(this.olhar < 0 ? 1 - ox : ox, oy).setDepth(dep);
      this.spr.setAlpha(this.comando?.alpha ?? 1);
    } else {
      // provisório: tronco marrom com cabeça e dois braços
      const x = this.x, y = this.y - this.zf, o = this.olhar;
      this.gr.setDepth(dep);
      this.gr.fillStyle(0x5c4a3a, 1).fillRect(x - 14, y - 70, 28, 44).fillStyle(0x3a2e26, 1).fillRect(x - 10, y - 26, 8, 22).fillRect(x + 2, y - 26, 8, 22)
        .fillStyle(0x6b5a48, 1).fillCircle(x + o * 4, y - 82, 12).fillStyle(0xc8c0b0, 1).fillRect(x + o * 14, y - 60, o * 30, 4);
    }
    // fios de chakra (só quando controla)
    this.fios.clear();
    if (this.caido || !d.vivo || (this.comando && this.comando.semFios)) return;
    const fk = this.c.fios?.kankuro || {}, fm = this.c.fios?.karasu || {};
    const ka = d.temSprite ? nomeAnim(d.corpo) : '', ki = d.temSprite ? quadroAtual(d.corpo) : 0;
    const p0 = ponto(fk, ka, ki, fk.padrao || [22, 57]);
    const ma = this.spr ? nomeAnim(this.spr) : '', mi = this.spr ? quadroAtual(this.spr) : 0;
    const p1 = ponto(fm, ma, mi, fm.padrao || [6, 94]);
    const o = d.olhar || 1, om = this.olhar;
    const x0 = d.x + o * p0[0], y0 = d.y - (d.z || 0) - p0[1];
    const x1 = this.x + om * p1[0], y1 = this.y - this.zf - p1[1];
    this.fios.setDepth(PROF.LUTADORES + Math.max(d.y, this.y) + 0.6);
    // 3 fios: cabeça e as duas mãos (pegadas aproximadas a partir da cabeça)
    const alvos = [[x1, y1], [x1 + om * 14, y1 + 28], [x1 - om * 12, y1 + 30]];
    alvos.forEach(([xa, ya], i) => {
      const ys = y0 + (i - 1) * 3, sag = 5 + Math.sin(this.t * 0.09 + i * 1.7) * 3;
      this.fios.lineStyle(1, this.c.cor, i === 0 ? 0.85 : 0.6).beginPath().moveTo(x0, ys);
      for (let k = 1; k <= 10; k++) { const f = k / 10; this.fios.lineTo(x0 + (xa - x0) * f, ys + (ya - ys) * f + Math.sin(Math.PI * f) * sag); }
      this.fios.strokePath();
    });
    this.fios.fillStyle(0xdff6ff, 0.9).fillRect(Math.round(x0) - 1, Math.round(y0) - 1, 2, 2);
  }

  /** Boca do Karasu no mundo (bocas[anim][quadro]). */
  boca(anim, padrao = [24, 76]) {
    const i = this.spr && nomeAnim(this.spr) === anim ? quadroAtual(this.spr) : 0;
    const p = ponto(this.c.bocas, anim, i, padrao);
    return { x: this.x + this.olhar * p[0], y: this.y, h: this.zf + p[1] };
  }

  destruir() {
    this.vivo = false; this.spr?.destroy(); this.gr?.destroy(); this.fios?.destroy(); this.spr = this.gr = this.fios = null;
    if (this.dono.marionete === this) this.dono.marionete = null;
  }
}

// ---------- base das técnicas ----------
class BaseKk extends Base {
  constructor(L, g, padrao, chave) { super(L, g, padrao, chave); this.n = ++serie; this.gr.setDepth(PROF.EFEITOS); }
  get karasu() { return this.dono.marionete?.vivo ? this.dono.marionete : null; }
  bater(a, tag, extra, x = this.x, y = this.y) {
    return golpear(this.dono, a, this.golpe(`kk${this.n}${tag}`, { fxAcerto: false, ...extra }), this.origem(x, y));
  }
  alvos(f) { const L = this.dono; return (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && (!f || f(a))); }
  // veneno da tabela (Status.js): 1% da vida máx. por stack por segundo, chefe no máx. 2 stacks. `max`: teto de stacks deste golpe (o Kankurō reaplica muito; sem teto chegava a 5)
  envenenar(a, dur, stacks = 1, max = 3) { for (let i = 0; i < stacks; i++) a.status?.aplicar('veneno', { duracao: dur, maxStacks: max }, 'kankuro'); }
}

// ---------- L: Agulhas da Boca ----------
const AG = { tempos: [0, 8], quadros: [3, 5], velocidade: 320, alcance: 300, dano: 22, ry: 16, rx: 22, veneno: 4, maxVeneno: 2, boca: [17, 83] };
class Agulhas extends BaseKk {
  constructor(L, g) { super(L, g, AG, 'agulhasKarasu'); this.leques = []; this.disparados = 0; }
  atualizar(dt) {
    if (!this.vivo) return;
    const q = dt * QPS; this.q += q;
    const c = this.c;
    const K = this.karasu, naTira = K?.spr && nomeAnim(K.spr) === 'agulhas';
    while (this.disparados < c.tempos.length && (naTira ? quadroAtual(K.spr) >= c.quadros[this.disparados] : this.q >= c.tempos[this.disparados])) { this.disparar(); this.disparados++; }
    this.gr.clear();
    for (const l of this.leques) {
      if (!l.vivo) continue;
      l.x += l.dir * c.velocidade * dt; l.per += c.velocidade * dt;
      if (l.spr) l.spr.setPosition(Math.round(l.x), Math.round(l.y - l.h)).setDepth(PROF.LUTADORES + l.y + 1);
      else for (let i = -2; i <= 2; i++) this.gr.lineStyle(1, i ? 0xd8d8e0 : 0xb070e0, 1).lineBetween(l.x, l.y - l.h + i * 3, l.x - l.dir * 12, l.y - l.h + i * 3 - i);
      for (const a of this.alvos((a) => !l.acertou.has(a) && Math.abs(a.x - l.x) <= c.rx && Math.abs(a.y - l.y) <= c.ry && (a.z || 0) < 90)) {
        l.acertou.add(a);
        if (this.bater(a, `l${l.i}`, { dano: c.dano, empurrao: 10, atordoamento: 16, fxAcerto: 'corte' }, l.x, l.y)) this.envenenar(a, c.veneno, 1, c.maxVeneno);
      }
      if (l.per >= c.alcance) { l.vivo = false; l.spr?.destroy(); }
    }
    if (this.disparados >= c.tempos.length && this.leques.every((l) => !l.vivo)) this.destruir();
  }
  disparar() {
    const K = this.karasu, d = this.dono, dir = K?.olhar ?? (d.olhar || 1);
    const b = K ? K.boca('agulhas', this.c.boca) : { x: d.x + dir * 70, y: d.y, h: 80 };
    // a folha (56 px, âncora centro) começa na boca: o centro fica meia folha à frente, para nenhuma agulha nascer atrás da cara do Karasu
    const l = { i: this.disparados, x: b.x + dir * 26, y: b.y, h: b.h, dir, per: 0, vivo: true, acertou: new Set() };
    l.spr = tocarFx(this.scene, 'fx:agulha_veneno', l.x, l.y - l.h, { flipX: dir < 0, laco: true, depth: PROF.LUTADORES + l.y + 1 });
    if (l.spr) this.sprs.push(l.spr);
    this.leques.push(l);
  }
}

// ---------- BJ: Nuvem Venenosa ----------
const NV = { dx: 64, duracao: 240, rx: 72, ry: 24, intervalo: 30, veneno: 2, maxVeneno: 3, cadaVeneno: 2, dano: 4 };
class NuvemVeneno extends BaseKk {
  constructor(L, g) {
    super(L, g, NV, 'nuvemVeneno');
    const K = this.karasu, o = K?.olhar ?? this.olhar;
    this.x = (K ? K.x : L.x + o * 60) + o * this.c.dx; this.y = K ? K.y : L.y; this.prox = 0;
    this.spr = fxSegurado(this.scene, 'fx:nuvem_veneno', this.x, this.y + 4, { segura: [2, 3], soltar: () => this.q >= this.c.duracao || !this.vivo, flipX: o < 0, depth: PROF.LUTADORES + this.y + 2, fecha: true });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS; const c = this.c;
    this.gr.clear();
    if (!this.spr) {   // provisório: bolhas roxas
      const f = Math.min(1, this.q / 12) * (this.q > c.duracao - 20 ? Math.max(0, (c.duracao - this.q) / 20) : 1);
      for (let i = 0; i < 9; i++) this.gr.fillStyle(i % 2 ? 0x7a3fa0 : 0x9d5cc4, 0.35 * f).fillCircle(this.x + Math.cos(i * 2.1 + this.q * 0.03) * c.rx * 0.7, this.y - 22 + Math.sin(i * 1.3 + this.q * 0.04) * 14, 16 + (i % 3) * 5);
      this.gr.setDepth(PROF.LUTADORES + this.y + 2);
    }
    if (this.q >= this.prox && this.q < c.duracao) {
      this.prox += c.intervalo; this.tiques = (this.tiques || 0) + 1;
      for (const a of this.alvos((a) => Math.abs(a.x - this.x) <= c.rx && Math.abs(a.y - this.y) <= c.ry && (a.z || 0) < 70)) {
        if ((this.tiques - 1) % (c.cadaVeneno || 1) === 0) this.envenenar(a, c.veneno, 1, c.maxVeneno);   // 1 stack a cada 2 tiques (1 s), até 3
        if (c.dano) { let dd = c.dano; if (a.chefe) dd = Math.min(dd, Math.max(0, a.vida - 1)); if (dd > 0) a.status?.danoContinuo?.(dd); }
      }
    }
    if (this.q >= c.duracao + 30) this.destruir();
  }
  destruir() { super.destruir(); if (this.spr?.active && this.q < this.c.duracao) this.spr.destroy(); }
}

// ---------- CK: Kuroari (captura 3 s) e base do secreto ----------
const KU = { alcance: 230, prende: 180, dano: 30, contato: 6, rx: 46, ry: 18, semAlvo: 110 };
class Kuroari extends BaseKk {
  constructor(L, g, c, op = {}) {
    super(L, g, {}, '__nada'); this.c = c; this.op = op;
    const s = this.scene, o = this.olhar;
    const alvo = op.alvo ?? this.escolher();
    this.alvo = alvo; this.x = alvo ? alvo.x : L.x + o * c.semAlvo; this.y = alvo ? alvo.y + 1 : L.y;
    this.preso = null; this.fase = 'abre'; this.fim = null;
    this.arte = s.anims.exists('kuroari:prender');
    this.contatoQ = ateQuadro(s, 'kuroari:prender', c.contato, 30);
    if (this.arte) {
      this.origens = {};
      try {
        const dk = Dados.personagem(s, 'kuroari'); aplicarSegurar(s, dk); this.contatoQ = ateQuadro(s, 'kuroari:prender', c.contato, 30);
        for (const [k, f] of Object.entries(dk.folhas || {})) this.origens[k] = [f.origemX ?? 0.5, f.origemY ?? 0.975];
      } catch (e) { /* padrão */ }
      this.spr = s.add.sprite(this.x, this.y, s.anims.get('kuroari:prender').frames[0].textureKey).setOrigin(0.5, 0.975).setFlipX(o < 0);
      this.spr.play('kuroari:prender');
    }
    tocarFx(s, 'fx:fumaca', this.x, this.y - 50, { depth: PROF.EFEITOS, escala: 1.4 });
  }
  escolher() {
    const L = this.dono, o = this.olhar, c = this.c;
    const lista = this.alvos((a) => (a.x - L.x) * o > -20 && Math.abs(a.x - L.x) <= c.alcance && Math.abs(a.y - L.y) <= 60)
      .sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x));
    return lista[0] || null;
  }
  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS; const c = this.c;
    if (this.fase === 'abre' && this.q >= this.contatoQ) {
      this.fase = 'fecha';
      const a = this.alvo && inimigoVivo(this.dono, this.alvo) && Math.abs(this.alvo.x - this.x) <= c.rx + 30 && Math.abs(this.alvo.y - this.y) <= c.ry + 10 ? this.alvo
        : this.alvos((a) => Math.abs(a.x - this.x) <= c.rx && Math.abs(a.y - this.y) <= c.ry && (a.z || 0) < 60)[0];
      if (a && this.bater(a, 'prende', { dano: c.dano, atordoamento: 40, empurrao: 0, status: a.chefe ? undefined : { tipo: 'amarrado', duracao: c.prende / QPS, semControle: true } }, this.x, this.y)) {
        this.preso = a; a.x = this.x; a.y = this.y - 1;
        if (this.spr && !this.op.segura && this.scene.anims.exists('kuroari:preso')) this.spr.once('animationcomplete', () => this.spr?.active && this.spr.play('kuroari:preso'));
      }
      this.fim = this.q + (this.preso ? c.prende : 30);
    }
    const a = this.preso;
    if (a && this.fase === 'fecha') {
      if (!a.vivo || a.removido || (!a.chefe && !a.status?.tem('amarrado') && !this.op.segura)) { if (!this.op.segura) this.fim = Math.min(this.fim, this.q); }
      else if (!a.chefe) { a.x = this.x; a.y = this.y - 1; }
    }
    if (this.spr) this.spr.setDepth(PROF.LUTADORES + this.y + (a ? 2 : 0));   // o barril fechado cobre quem está dentro
    else {
      this.gr.clear().setDepth(PROF.LUTADORES + this.y + 2);
      const ab = this.fase === 'abre' ? Math.sin(Math.min(1, this.q / this.contatoQ) * Math.PI) * 16 : 0;
      this.gr.fillStyle(0x3e3a36, 1).fillRect(this.x - 24 - ab, this.y - 110, 48 + ab * 2, 104).fillStyle(0x8a1d1d, 1).fillRect(this.x - 4, this.y - 104, 8, 8);
    }
    if (!this.op.segura && this.fim != null && this.q >= this.fim) this.sumir();
  }
  /** Troca a tira da Kuroari usando a origem da folha (kiki_ippatsu tem origem nos pés dela, fora do centro). */
  tocarTira(nome) {
    if (!this.spr || !this.scene.anims.exists(`kuroari:${nome}`)) return false;
    const [ox, oy] = this.origens?.[nome] || [0.5, 0.975];
    this.spr.setOrigin(this.olhar < 0 ? 1 - ox : ox, oy).play(`kuroari:${nome}`);
    return true;
  }
  soltar() { const a = this.preso; this.preso = null; if (a?.status?.tem('amarrado')) a.status.remover('amarrado'); }
  sumir() { if (!this.vivo) return; this.soltar(); tocarFx(this.scene, 'fx:fumaca', this.x, this.y - 50, { depth: PROF.EFEITOS, escala: 1.4 }); this.destruir(); }
  destruir() { super.destruir(); this.spr?.destroy(); this.spr = null; }
}

// ---------- Secreto: Kurohigi: Kiki Ippatsu (como no anime, 2026-12-13 tarde) ----------
// Kuroari prende → o Karasu para ≈85 px atrás dela e some → a tira kuroari:kiki_ippatsu (que já traz o Karasu explodindo em lâminas
// que cravam na Kuroari) → acertos pequenos nos q3 e q4, o grande com veneno no q5 (fx:kiki_ippatsu + tremor) → o Karasu real reaparece
// atrás dela e volta ao Kankurō; a Kuroari some na fumaça.
const KI = { alcance: 320, dano: 200, lanca: 300, veneno: 5, stacks: 2, maxVeneno: 3, area: { rx: 95, ry: 30, dano: 70 }, pequeno: 24, atras: 85, chega: 16, depois: 14, quadros: [3, 4, 5] };
class KikiIppatsu extends BaseKk {
  constructor(L, g) {
    super(L, g, KI, 'kikiIppatsu');
    this.mantemEscuro = L.golpe?.secretoId ?? null;   // o véu fica enquanto a cena durar
    this.ku = new Kuroari(L, g, { ...KU, alcance: this.c.alcance, prende: 600, dano: 10 }, { segura: true });
    L.projeteis.push(this.ku);
    this.fase = 'prende'; this.feitos = 0;
  }
  get xAtras() { return this.ku.x - this.olhar * this.c.atras; }
  atualizar(dt) {
    if (!this.vivo) return;
    const q = dt * QPS; this.q += q;
    const c = this.c, K = this.karasu, ku = this.ku, d = this.dono;
    if (!d.vivo || d.removido || !ku.vivo) { this.encerrar(); return; }
    // Kankurō: selo e depois os dedos nos fios
    if (this.noGolpe() && d.temSprite && nomeAnim(d.corpo) === 'especial' && !d.corpo.anims.isPlaying && this.scene.anims.exists(`${d.arte}:controlar`)) d.corpo.play({ key: `${d.arte}:controlar`, repeat: -1 });
    // 1) a Kuroari fechou: o Karasu vai para trás dela
    if (this.fase === 'prende' && ku.fase === 'fecha') {
      this.fase = 'vai'; this.tVai = this.q;
      if (K) K.comando = { x: this.xAtras, y: ku.y, olhar: this.olhar, inercia: 0.2 };
    }
    // 2) a tira prender terminou: some o Karasu real e entra a tira do Kiki Ippatsu (o Karasu está nela)
    const prenderAcabou = !ku.spr || nomeAnim(ku.spr) !== 'prender' || !ku.spr.anims.isPlaying;
    if (this.fase === 'vai' && prenderAcabou && this.q >= this.tVai + c.chega) {
      this.fase = 'kiki'; this.tKiki = this.q;
      if (K) { K.x = this.xAtras; K.y = ku.y; K.comando = { x: K.x, y: K.y, olhar: this.olhar, alpha: 0, semFios: true }; }
      this.temTira = ku.tocarTira('kiki_ippatsu');
      if (this.temTira) { ku.spr.anims.update(0, 1000 / 60); ku.spr.setDepth(PROF.LUTADORES + ku.y + 2); }
      this.tempos = c.quadros.map((n) => ateQuadro(this.scene, 'kuroari:kiki_ippatsu', n, [30, 40, 55][c.quadros.indexOf(n)]));
      this.duracaoTira = this.temTira ? ateQuadro(this.scene, 'kuroari:kiki_ippatsu', 8, 120) : 90;
    }
    if (this.fase === 'kiki') {
      const t = this.q - this.tKiki, fr = this.temTira ? quadroAtual(ku.spr) : -1;
      while (this.feitos < c.quadros.length && (this.temTira ? fr >= c.quadros[this.feitos] : t >= this.tempos[this.feitos])) { this.acerto(this.feitos === c.quadros.length - 1); this.feitos++; }
      if (t >= this.duracaoTira || (this.temTira && !ku.spr.anims.isPlaying && this.feitos >= c.quadros.length)) {
        this.fase = 'volta'; this.tVolta = this.q;
        if (K) K.comando = { x: this.xAtras, y: ku.y, olhar: this.olhar, alpha: 1 };   // 3) o Karasu real reaparece onde a tira o deixou
      }
    }
    if (this.fase === 'volta' && this.q >= this.tVolta + c.depois) this.encerrar();
    if (this.q > 420) this.encerrar();
  }
  presoOuChefe() {
    const ku = this.ku;
    return ku.preso || (ku.alvo && inimigoVivo(this.dono, ku.alvo) && Math.abs(ku.alvo.x - ku.x) <= 160 ? ku.alvo : null);   // chefe (não fica preso): ataque direto
  }
  acerto(grande) {
    const c = this.c, ku = this.ku, s = this.scene, preso = this.presoOuChefe();
    if (!grande) {   // lâminas cravando: acerto pequeno, o preso continua dentro
      if (preso && inimigoVivo(this.dono, preso)) this.bater(preso, `p${this.feitos}`, { dano: c.pequeno, atordoamento: 30, empurrao: 0, pausa: 5, fxAcerto: 'corte' }, ku.x, ku.y);
      tremer(s, 90, 0.006);
      return;
    }
    if (!tocarFx(s, 'fx:kiki_ippatsu', ku.x, ku.y - 60, { depth: PROF.EFEITOS + 2, flipX: this.olhar < 0 })) {
      this.gr.clear(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; this.gr.lineStyle(3, 0xd8d8e0, 1).lineBetween(ku.x, ku.y - 60, ku.x + Math.cos(an) * 70, ku.y - 60 + Math.sin(an) * 70); }
    }
    tremer(s, 260, 0.016);
    const ja = new Set();
    ku.soltar();
    if (preso && inimigoVivo(this.dono, preso)) {
      ja.add(preso);
      if (this.bater(preso, 'kiki', { dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 40, pausa: 10, tremor: 0.02, fxAcerto: 'corte' }, ku.x, ku.y)) this.envenenar(preso, c.veneno, c.stacks, c.maxVeneno);
    }
    for (const a of this.alvos((a) => !ja.has(a) && Math.abs(a.x - ku.x) <= c.area.rx && Math.abs(a.y - ku.y) <= c.area.ry)) {
      if (this.bater(a, `ar${a.id ?? ''}`, { dano: c.area.dano, derruba: true, empurraRadial: true, empurrao: 70, lanca: 200 }, ku.x, ku.y)) this.envenenar(a, c.veneno, 1, c.maxVeneno);
    }
  }
  encerrar() {
    if (!this.vivo) return;
    const K = this.karasu; if (K) K.comando = null;
    if (this.ku?.vivo) this.ku.sumir();
    this.mantemEscuro = null;
    this.destruir();
  }
}
