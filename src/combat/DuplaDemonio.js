// Irmãos Demônio (Gōzu e Meizu): jutsus individuais e em dupla (Frente 4, 2026-12-12; pedido da Frente 1, nota gozu_meizu_jutsus_dupla_para_frente4.md).
// Base no anime (ep. 6–7): emboscada numa poça, corrente com lâminas que enrola e "retalha", garras envenenadas.
// Sem animação de corpo nova: parado, andar, pulo, ataque1, ataque2. Folhas (Frente 1): fx:poca (laço, base), fx:poca_surgir (base), fx:corrente_lascas,
// fx:corrente_redemoinho (laço), fx:garra_cruzada; reaproveitadas fx:agua_dissolver e fx:poeira. Sem a folha, tocarFx devolve null (a poça vira uma elipse em código).
//
// · Individual — `poca: { afunda (24), desliza (48), alcance (280) }` num golpe (J1 Emboscada da Poça): afunda (corpo some de baixo para cima, invencível, sem caixa),
//   uma poça escura desliza visível até os pés do alvo e o golpe acaba; o salto da poça é o golpe de `encadeia` (ataque2 descendente).
// · Dupla — `ia.cerebro: "irmaos"` nos dois: um coordenador por par (`scene.__irmaos`) escolhe a cada 7–11 s um golpe em dupla (D1 Corrente Retalhadora,
//   D2 Varredura da Corrente, D3 Dança dos Irmãos Demônio) se os dois estão vivos e livres e o alvo está perto, e conduz os dois corpos por quadros.
//   Custo: metade do chakra de cada irmão (vida e chakra não são compartilhados nesta dupla). Cancela sem resto se um irmão é interrompido ou o alvo some.
import { bus, EV } from '../core/EventBus.js';
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer } from './efeitos.js';
import { novoEvento } from './Acertos.js';
import { PROF_NEVOA } from './TecnicasNevoa.js';

const LIVRES = ['parado', 'andar', 'correr'];
const livre = (L) => L.vivo && !L.removido && LIVRES.includes(L.estado) && !L.golpe && L.noChao && !(L.congelado > 0) && !L.status.preso;
const vivoAlvo = (a) => a && a.vivo && !a.removido;
const INTERVALO = [7, 11];   // s entre golpes em dupla
const CORRIDA = 270;         // px/s dos irmãos nos golpes em dupla

// ---------- J1 · Emboscada da Poça ----------
// Chamado a cada quadro do golpe com `poca`. O corpo some de baixo para cima em `afunda` quadros; depois a poça (com o dono escondido dentro) desliza até o alvo
// travado em `desliza` quadros. O golpe dura `afunda + desliza` (inicio) e encadeia o salto.
export function atualizarPoca(L, g, dt) {
  const c = { afunda: 24, desliza: 48, alcance: 280, ...g.poca }, s = L.scene, q = L.quadros;
  if (L.pocaFeita === g.evento) return;   // a poça já se abriu: o resto do golpe é só a espera do encadeado
  if (!L.pocaEst || L.pocaEst.evento !== g.evento) {
    const a = maisPerto(L, c.alcance);
    L.pocaEst = { evento: g.evento, alvo: a, x0: L.x, y0: L.y, spr: null };
    tocarFx(s, 'fx:agua_dissolver', L.x, L.y, { ancora: 'base', depth: PROF.LUTADORES + L.y + 1 });
  }
  const e = L.pocaEst;
  L.invencivel = Math.max(L.invencivel, 2);
  if (q < c.afunda) { L.afundar = q / c.afunda; return; }
  L.afundar = 1;
  if (!e.spr) e.spr = criarPoca(s, L.x, L.y);
  const k = Math.min(1, (q - c.afunda) / c.desliza), a = vivoAlvo(e.alvo) ? e.alvo : null;
  const lado = Math.sign(L.x - (a?.x ?? L.x)) || -L.olhar;   // pára colada aos pés do alvo, do lado de onde veio (o salto fica legível)
  const tx = a ? a.x + lado * 22 : e.x0 + L.olhar * c.alcance * 0.6, ty = a ? a.y : e.y0;
  if (k < 1) {   // persegue os pés do alvo (o jogador pode fugir: a poça anda no máximo à velocidade do deslize)
    const vmax = c.alcance / (c.desliza / QPS) * dt, dx = tx - L.x, dy = ty - L.y, d = Math.hypot(dx, dy) || 1, p = Math.min(1, vmax / d);
    L.x += dx * p; L.y += dy * p;
    const [lo, hi] = L.limitesX(); L.x = Phaser.Math.Clamp(L.x, lo, hi);
  }
  if (a) L.olhar = Math.sign(a.x - L.x) || L.olhar;
  moverPoca(e.spr, L.x, L.y);
  if (q >= c.afunda + c.desliza - 1) { L.pocaFeita = g.evento; fimPoca(L, true); }
}

// Fim da poça: o dono reaparece (o salto é o golpe encadeado) e a poça some num instante. `salta`: com o respingo da saída.
export function fimPoca(L, salta = false) {
  const e = L.pocaEst;
  if (!e) return;
  if (salta) tocarFx(L.scene, 'fx:poca_surgir', L.x, L.y, { ancora: 'base', depth: PROF.LUTADORES + L.y + 1 });
  apagarPoca(L.scene, e.spr, salta ? 10 : 0);
  L.pocaEst = null; L.afundar = 0; L.corpo?.setCrop?.(); L.sombra?.setAlpha(0.35);
}

function criarPoca(s, x, y) {
  const spr = tocarFx(s, 'fx:poca', x, y, { ancora: 'base', laco: true, depth: PROF.CHAO + 5 });
  if (spr) return spr;
  const gr = s.add.graphics().setDepth(PROF.CHAO + 5);   // provisória: elipse escura com brilho
  gr.fillStyle(0x0d1a22, 0.75).fillEllipse(0, 0, 46, 12).fillStyle(0x6f9fb8, 0.35).fillEllipse(-6, -2, 18, 4);
  gr.setPosition(x, y);
  return gr;
}
const moverPoca = (spr, x, y) => spr?.active && spr.setPosition(Math.round(x), Math.round(y));
function apagarPoca(s, spr, quadros) {
  if (!spr?.active) return;
  if (!quadros) { spr.destroy(); return; }
  // some em `quadros` quadros de jogo (por update da cena, não por tween: anda igual com game.step nos testes)
  const passo = spr.alpha / quadros;
  const f = () => { if (!spr.active) { s.events.off('update', f); return; } spr.alpha -= passo; if (spr.alpha <= 0.01) { s.events.off('update', f); spr.destroy(); } };
  s.events.on('update', f);
}

function maisPerto(L, alcance) {
  let m = null, dm = alcance;
  for (const a of L.alvosCache || []) {
    if (!vivoAlvo(a) || a === L || !a.status || a.equipe === L.equipe) continue;
    const d = Math.hypot(a.x - L.x, (a.y - L.y) * 2);
    if (d < dm) { dm = d; m = a; }
  }
  return m;
}

// O par da corrente (def.corrente.par) está vivo, de pé e a até `dist` px? (condição "semIrmao" da IA = não está)
export function irmaoPerto(L, dist = 220) {
  const par = L.def.corrente?.par;
  return !!par && (L.scene.inimigos || []).some((o) => o !== L && o.def?.id === par && o.vivo && !o.removido
    && !['caido', 'ko'].includes(o.estado) && Math.hypot(o.x - L.x, (o.y - L.y) * 2) <= dist);
}

// ---------- coordenador da dupla ----------
function coordDe(scene, L) {
  // a StageScene é reaproveitada ao repetir a missão: coordenadores da partida anterior são largados (mesma regra de Equipes.coordDe)
  if (scene.__irmaos && scene.__irmaosRef !== scene.jogadores) { for (const c of scene.__irmaos.values()) { try { c.cancelar(); } catch (e) { /* corpos já destruídos */ } } scene.__irmaos = null; }
  scene.__irmaosRef = scene.jogadores;
  const id = [L.def.id, L.def.corrente?.par].sort().join('+');
  const mapa = (scene.__irmaos ??= new Map());
  if (!mapa.has(id)) mapa.set(id, new CoordIrmaos(scene));
  return mapa.get(id);
}

class CoordIrmaos {
  constructor(scene) {
    this.scene = scene; this.membros = new Set(); this.ativo = null;
    this.prox = Phaser.Math.FloatBetween(...INTERVALO) * 0.6;   // o 1º golpe em dupla vem um pouco antes
    this.recargas = { d1: 0, d2: 0, d3: 0 };
  }
  registrar(cb) { this.membros.add(cb); }
  lider() { return [...this.membros].find((m) => !m.L.removido && m.L.vivo) ?? null; }
  // o par de verdade da corrente (Gōzu + Meizu): dois Gōzu numa onda não fazem golpe em dupla (a corrente só liga um ao seu `corrente.par`)
  par() {
    const v = [...this.membros].filter((m) => !m.L.removido && m.L.vivo).map((m) => m.L);
    for (const A of v) { const B = v.find((o) => o !== A && o.def.id === A.def.corrente?.par); if (B) return [A, B]; }
    return null;
  }

  tick(dt, alvo) {
    for (const k in this.recargas) this.recargas[k] = Math.max(0, this.recargas[k] - dt);
    if (this.ativo) { this.ativo.passo(dt); if (this.ativo.fim) this.ativo = null; return; }
    this.prox -= dt;
    const par = this.par();
    if (this.prox > 0 || !par || !vivoAlvo(alvo) || !par.every(livre) || alvo.status?.preso) return;
    const escolha = this.escolher(par, alvo);
    this.prox = Phaser.Math.FloatBetween(...INTERVALO);
    if (!escolha) return;
    const [id, Cls, custo, rec] = escolha;
    for (const L of par) L.chakra -= custo / 2;
    this.recargas[id] = rec;
    this.ativo = new Cls(this, par, alvo);
    if (par[0].equipe !== 'jogador') bus.emit(EV.DICA, { texto: `${this.ativo.nome}!`, segundos: 1.2 });
  }

  // Qual golpe em dupla: D3 (com a vida da dupla < 60 %) > D1 (alvo entre eles ou a até ~120 px dos dois) > D2. Chakra: metade do custo em cada irmão.
  escolher(par, alvo) {
    const vida = par.reduce((s, L) => s + L.vida, 0) / par.reduce((s, L) => s + L.vidaMax, 0);
    const chak = (c) => par.every((L) => L.chakra >= c / 2);
    const perto = par.every((L) => Math.abs(L.x - alvo.x) <= 160) && par.every((L) => Math.abs(L.y - alvo.y) <= 70);
    const entre = (par[0].x - alvo.x) * (par[1].x - alvo.x) < 0;
    if (!this.recargas.d3 && vida < 0.6 && chak(60) && perto) return ['d3', DancaIrmaos, 60, 20];
    if (!this.recargas.d1 && chak(30) && (entre || par.every((L) => Math.abs(L.x - alvo.x) <= 120))) return ['d1', CorrenteRetalhadora, 30, 10];
    if (!this.recargas.d2 && chak(25) && par.every((L) => Math.abs(L.x - alvo.x) <= 260)) return ['d2', VarreduraCorrente, 25, 12];
    return null;
  }

  conduz(cb) { return !!this.ativo?.par.includes(cb.L); }
  cancelar() { this.ativo?.encerrar(); this.ativo = null; }
}

export class CerebroIrmaos {
  constructor(ia) {
    this.ia = ia; this.L = ia.L; this.scene = ia.scene;
    this.coord = coordDe(ia.scene, ia.L);
    this.coord.registrar(this);
  }
  contarProprios() { return 0; }
  atualizar(dt, alvo) {
    const c = this.coord;
    if (c.lider() === this) c.tick(dt, alvo);
    if (this.L.removido) return true;
    if (c.conduz(this)) { this.ia.intencao = { dx: 0, dy: 0 }; return true; }
    return false;
  }
}

// ---------- roteiros em dupla ----------
// Os dois corpos ficam num golpe "roteiro" (sem caixa) enquanto o coordenador move x/y e troca a animação; os acertos saem daqui (receberGolpe direto).
class Roteiro {
  // `op.mult`: multiplica o dano dos acertos (dupla do jogador); `op.extra`: campos a mais no golpe de pose do LÍDER (secretoId e nevoaTela do secreto)
  constructor(coord, par, alvo, op = {}) {
    this.coord = coord; this.scene = coord.scene; this.par = par; this.alvo = alvo; this.q = 0; this.fase = null; this.fq = 0; this.fim = false; this.extras = [];
    this.mult = op.mult ?? 1; this.extra = op.extra ?? null;
    this.lado = Math.sign(alvo.x - (par[0].x + par[1].x) / 2) || 1;   // para onde o alvo está em relação à dupla
  }
  // Põe o irmão num golpe de roteiro com a animação pedida (sem dano, sem caixa). `invencivel`: quadros.
  pose(L, anim, op = {}) {
    if (L.estado === 'golpe' && L.golpe?.roteiro && L.golpe.anim === anim && !op.reinicia) return;
    L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    L.usarGolpe('roteiro_dupla', { ...(L === this.par[0] ? this.extra : null), nome: 'roteiro_dupla', roteiro: true, anim, inicio: 9999, ativo: 0, recuperacao: 0, dano: 0, caixa: null, alturaGolpe: op.alturaGolpe, ocultoEntre: op.oculto ? [0, 99999] : undefined });
  }
  interrompido() {
    return this.par.some((L) => !L.vivo || L.removido || (L.estado !== 'golpe' && this.q > 0) || (L.estado === 'golpe' && !L.golpe?.roteiro)) || !vivoAlvo(this.alvo);
  }
  irPara(L, x, y, dt, vel = CORRIDA) {
    const dx = x - L.x, dy = y - L.y, d = Math.hypot(dx, dy), p = d < 1 ? 1 : Math.min(1, vel * dt / d);
    L.x += dx * p; L.y += dy * p;
    const [lo, hi] = L.limitesX(); L.x = Phaser.Math.Clamp(L.x, lo, hi);
    const ch = this.scene.chao; if (ch) L.y = Phaser.Math.Clamp(L.y, ch.yMin, ch.yMax);
    if (Math.abs(dx) > 2) L.olhar = Math.sign(dx);
    return d < 4;
  }
  // Acerto da corrente / das garras no alvo: evento novo por acerto, atacante = o irmão `L`.
  acertar(L, a, campos) {
    if (!vivoAlvo(a)) return false;
    const g = { nome: 'corrente_dupla', evento: novoEvento(), dano: 10, empurrao: 4, pausa: 4, tipoDano: 'fisico', ...campos };
    g.dano = Math.round(g.dano * this.mult);
    const r = a.receberGolpe(L, g);
    if (r && r !== 'kawarimi') { a.aplicarPausa?.(g.pausa); for (const p of this.par) p.aplicarPausa?.(Math.min(4, g.pausa)); }
    return r;
  }
  passo(dt) {
    if (this.interrompido()) { this.encerrar(); return; }
    this.q++; this.fq++;
    this.rodar(dt);
  }
  trocar(f) { this.fase = f; this.fq = 0; }
  encerrar() {
    if (this.fim) return;
    this.fim = true;
    for (const o of this.extras) apagarPoca(this.scene, o, 6);
    for (const L of this.par) {
      L.afundar = 0; L.corpo?.setCrop?.(); L.sombra?.setAlpha(0.35);
      if (L.estado === 'golpe' && L.golpe?.roteiro) { L.golpe = null; L.z = 0; L.mudar('parado'); }
    }
  }
}

// D1 · Corrente Retalhadora: os dois passam um de cada lado do alvo (y−24 / y+24) até o outro lado; a corrente cruza a cintura dele e prende (~0,8 s);
// cada um puxa para um lado: 3 acertos de 12 com fx:corrente_lascas, o último derruba. Kawarimi: o tronco leva as lascas (receberGolpe devolve 'kawarimi').
class CorrenteRetalhadora extends Roteiro {
  get nome() { return 'Corrente Retalhadora'; }
  constructor(...a) { super(...a); this.trocar('corre'); this.preso = false; }
  rodar(dt) {
    const [A, B] = this.par, a = this.alvo;
    if (this.fase === 'corre') {   // A passa pelo alvo por cima (y−24) até o outro lado; B fica do lado de cá, por baixo (y+24): a corrente entre eles cruza a cintura do alvo
      this.pose(A, 'correr'); this.pose(B, 'correr');
      const okA = this.irPara(A, a.x + this.lado * 52, a.y - 24, dt), okB = this.irPara(B, a.x - this.lado * 52, a.y + 24, dt);
      if ((okA && okB) || this.fq > 70) {
        A.olhar = -this.lado; B.olhar = this.lado;   // um de frente para o outro, o alvo no meio
        const cruzou = (a.x - A.x) * (a.x - B.x) < 0 && a.y > Math.min(A.y, B.y) && a.y < Math.max(A.y, B.y) && (a.z ?? 0) < 30;
        const r = cruzou ? this.acertar(A, a, { soStatus: true, status: [{ tipo: 'amarrado', duracao: 0.9 }] }) : false;
        if (!r || r === 'kawarimi') { this.encerrar(); return; }   // escapou (pulo, distância) ou Kawarimi: o tronco fica com a corrente
        this.trocar('puxa');
      }
      return;
    }
    if (this.fase === 'puxa') {
      if (!['caido', 'ko'].includes(a.estado) && this.fq < 40) { a.x = this.px ??= a.x; a.y = this.py ??= a.y; }   // presa entre os dois
      for (const [i, q] of [12, 26, 40].entries()) {
        if (this.fq !== q) continue;
        this.pose(A, 'ataque1', { reinicia: true }); this.pose(B, 'ataque1', { reinicia: true });
        A.x += this.lado * 3; B.x -= this.lado * 3;   // cada um puxa para o seu lado
        const ult = i === 2;
        this.acertar(i % 2 ? B : A, a, { dano: 12, derruba: ult, empurrao: ult ? 30 : 0, pausa: ult ? 10 : 5, tremor: ult ? 0.015 : 0.005, fxAcerto: 'fx:corrente_lascas' });
      }
      if (this.fq > 56) this.encerrar();
    }
  }
}

// D2 · Varredura da Corrente: os dois se abrem até as bordas da faixa de chão (yMin+10 / yMax−10) atrás da linha do alvo, alinham o x e correm juntos ~220 px
// com a corrente esticada: todo lutador do outro time entre eles leva 1 acerto (28, derruba) com fx:corrente_lascas; fx:poeira nos pés na largada.
class VarreduraCorrente extends Roteiro {
  get nome() { return 'Varredura da Corrente'; }
  constructor(...a) { super(...a); this.trocar('abre'); this.pegos = new Set(); }
  rodar(dt) {
    const [A, B] = this.par, a = this.alvo, ch = this.scene.chao ?? { yMin: a.y - 50, yMax: a.y + 50 };
    if (this.fase === 'abre') {
      this.pose(A, 'correr'); this.pose(B, 'correr');
      if (this.fq === 1) this.x0 = Phaser.Math.Clamp(a.x - this.lado * 90, ...A.limitesX());
      // abertos até as bordas da faixa de chão, no máximo 66 px entre eles (a corrente do Corrente.js só liga até 70 px de profundidade)
      const meio = Phaser.Math.Clamp(a.y, ch.yMin + 43, ch.yMax - 43), y0 = Math.max(ch.yMin + 10, meio - 33), y1 = Math.min(ch.yMax - 10, meio + 33);
      const okA = this.irPara(A, this.x0, y0, dt, 340), okB = this.irPara(B, this.x0, y1, dt, 340);
      if ((okA && okB) || this.fq > 60) {
        A.x = B.x = this.x0; A.olhar = B.olhar = this.lado;
        for (const L of this.par) tocarFx(this.scene, 'fx:poeira', L.x - this.lado * 10, L.y, { ancora: 'base', flipX: this.lado < 0, depth: PROF.LUTADORES + L.y + 1 });
        this.trocar('corre');
      }
      return;
    }
    if (this.fase === 'corre') {
      const passo = 300 * dt * this.lado, xAnt = A.x;
      for (const L of this.par) { L.x = Phaser.Math.Clamp(L.x + passo, ...L.limitesX()); L.olhar = this.lado; }
      const y0 = Math.min(A.y, B.y), y1 = Math.max(A.y, B.y), x0 = Math.min(xAnt, A.x) - 10, x1 = Math.max(xAnt, A.x) + 10;
      for (const o of A.alvosCache || []) {
        if (!vivoAlvo(o) || !o.status || o.equipe === A.equipe || this.pegos.has(o)) continue;
        if (o.x >= x0 && o.x <= x1 && o.y > y0 + 4 && o.y < y1 - 4 && (o.z ?? 0) < 40) {
          this.pegos.add(o);
          this.acertar(A, o, { dano: 28, derruba: true, empurrao: 24, pausa: 8, tremor: 0.012, fxAcerto: 'fx:corrente_lascas' });
        }
      }
      if (this.fq >= 44) this.encerrar();
    }
  }
}

// D3 · Dança dos Irmãos Demônio (o golpe mais forte da dupla): afundam, duas poças aparecem uma de cada lado do alvo (±70 px), saltam juntos, a corrente enrola o alvo
// (fx:corrente_redemoinho) enquanto os dois orbitam duas vezes (6 acertos de 8, alvo preso) e fecham descendo com ataque2 dos dois lados:
// fx:garra_cruzada no alvo, dano 40 + veneno 2 stacks, derruba longe, tremor.
class DancaIrmaos extends Roteiro {
  get nome() { return 'Dança dos Irmãos Demônio'; }
  constructor(...a) { super(...a); this.trocar('afunda'); }
  rodar(dt) {
    const [A, B] = this.par, a = this.alvo, s = this.scene;
    if (this.fase === 'afunda' || this.fase === 'pocas') for (const L of this.par) L.invencivel = Math.max(L.invencivel, 2);   // dentro da água: intocáveis
    if (this.fase === 'afunda') {
      if (this.fq === 1) { for (const L of this.par) { this.pose(L, 'parado'); tocarFx(s, 'fx:agua_dissolver', L.x, L.y, { ancora: 'base', depth: PROF.LUTADORES + L.y + 1 }); } }
      for (const L of this.par) L.afundar = Math.min(1, this.fq / 24);
      if (this.fq >= 24) {
        this.cx = a.x; this.cy = a.y;
        this.extras = [-1, 1].map((sd) => criarPoca(s, Phaser.Math.Clamp(a.x + sd * 70, ...A.limitesX()), a.y));
        [A, B].forEach((L, i) => { L.x = this.extras[i].x; L.y = a.y; this.pose(L, 'parado', { oculto: true, reinicia: true }); });
        this.trocar('pocas');
      }
      return;
    }
    if (this.fase === 'pocas') {
      if (this.fq >= 26) {   // saltam das poças juntos
        for (const L of this.par) { L.afundar = 0; L.corpo?.setCrop?.(); L.sombra?.setAlpha(0.35); tocarFx(s, 'fx:poca_surgir', L.x, L.y, { ancora: 'base', depth: PROF.LUTADORES + L.y + 1 }); this.pose(L, 'pulo', { reinicia: true, alturaGolpe: [[0, 0], [8, 34], [16, 0]] }); }
        for (const o of this.extras) apagarPoca(s, o, 12);
        this.extras = [];
        this.trocar('salto');
      }
      return;
    }
    if (this.fase === 'salto') {
      if (this.fq >= 16) {
        this.redemoinho = tocarFx(s, 'fx:corrente_redemoinho', a.x, a.y - 44, { laco: true, depth: PROF.LUTADORES + a.y + 2 });
        if (this.redemoinho) this.extras.push(this.redemoinho);
        const r = this.acertar(A, a, { soStatus: true, status: [{ tipo: 'amarrado', duracao: 2 }] });
        if (!r || r === 'kawarimi') { this.encerrar(); return; }
        this.cx = a.x; this.cy = a.y;
        this.trocar('orbita');
      }
      return;
    }
    if (this.fase === 'orbita') {
      const T = 96, th = (this.fq / T) * Math.PI * 4;   // duas voltas
      [A, B].forEach((L, i) => {
        this.pose(L, 'correr');
        const t = th + i * Math.PI, nx = a.x + Math.cos(t) * 70, ny = a.y + Math.sin(t) * 20;
        L.olhar = Math.sign(-Math.sin(t)) || L.olhar;   // olha para onde está correndo
        L.x = nx; L.y = ny;
      });
      this.redemoinho?.active && this.redemoinho.setPosition(Math.round(a.x), Math.round(a.y - 44));
      if (this.fq % 16 === 8 && this.fq < T) this.acertar(this.fq % 32 === 8 ? A : B, a, { dano: 8, pausa: 3, empurrao: 0, fxAcerto: 'fx:corrente_lascas', status: [{ tipo: 'amarrado', duracao: 0.6 }] });
      if (!['caido', 'ko'].includes(a.estado)) { a.x = this.cx; a.y = this.cy; a.vxAr = 0; }   // a corrente segura o alvo no meio da roda (mesmo imune ao amarrado)
      if (this.fq >= T) {
        [A, B].forEach((L, i) => { L.x = Phaser.Math.Clamp(a.x + (i ? 1 : -1) * 34, ...L.limitesX()); L.y = a.y; L.olhar = Math.sign(a.x - L.x) || 1; this.pose(L, 'ataque2', { reinicia: true, alturaGolpe: [[0, 30], [10, 44], [18, 0]] }); });
        this.trocar('fecho');
      }
      return;
    }
    if (this.fase === 'fecho') {
      if (this.fq === 18) {
        apagarPoca(s, this.redemoinho, 4); this.redemoinho = null;
        tocarFx(s, 'fx:garra_cruzada', a.x, a.y - (a.z ?? 0) - 40, { depth: PROF.EFEITOS });
        this.acertar(A, a, { dano: 40, derruba: true, empurrao: 70, pausa: 14, tremor: 0.03, quebraDefesa: true, status: [{ tipo: 'veneno' }, { tipo: 'veneno' }] });
        tremer(s, 300, 0.03);
      }
      if (this.fq >= 34) this.encerrar();
    }
  }
}

// Secreto · Retalhamento dos Irmãos Demônio (dupla do jogador, `irmaos_nevoa`; nota gozu_meizu_jogavel_para_frente4.md). ~3,4 s, os dois invencíveis, acertos imbloqueáveis:
// afundam (névoa + escuro pelo golpe do líder) -> as poças correm para a borda da tela atrás do líder -> saem com a corrente esticada em profundidade e cruzam a tela 3 vezes
// em faixas alternadas (em cima / embaixo / em cima; a corrente do Corrente.js liga até 70 px de fundo, por isso cada faixa tem 64 px). Quem a corrente toca leva um corte e é
// puxado para o centro da tela -> fx:corrente_tornado na cintura do grupo preso enquanto os dois orbitam -> fecho: os dois descem com ataque2 dos dois lados,
// fx:retalho_demonio no centro, tremor, dano alto, derruba e veneno ×2. Corridas em pé (tira `correr`), nada de mergulho deitado.
const RET = { afunda: 20, pocas: 20, cruza: 28, troca: 5, tornado: 40, fecho: 32, faixa: 64, defasagem: 44 };   // defasagem: px em x entre os dois nas travessias (corrente na diagonal; pedido do usuário, 2026-12-12: juntos parecia um carregando o outro)
const ACIMA = PROF_NEVOA + 1;   // o secreto cobre a tela de névoa (golpe do líder): os irmãos, os presos, as poças e o tornado ficam por cima dela
class RetalhamentoIrmaos extends Roteiro {
  get nome() { return 'Retalhamento dos Irmãos Demônio'; }
  constructor(...a) { super(...a); this.trocar('afunda'); this.presos = new Map(); this.volta = 0; }
  interrompido() {   // o secreto não para se o alvo cair: só se um irmão sai do roteiro
    return this.par.some((L) => !L.vivo || L.removido || (this.q > 0 && (L.estado !== 'golpe' || !L.golpe?.roteiro)));
  }
  faixas() {
    const ch = this.scene.chao ?? { yMin: this.alvo.y - 60, yMax: this.alvo.y + 60 }, f = Math.min(RET.faixa, ch.yMax - ch.yMin - 16);
    return [[ch.yMin + 8, ch.yMin + 8 + f], [ch.yMax - 8 - f, ch.yMax - 8]];
  }
  bordas() {
    const cam = this.scene.cameras.main, [lo, hi] = this.par[0].limitesX();
    return [Math.max(lo, cam.scrollX + 34), Math.min(hi, cam.scrollX + cam.width - 34)];
  }
  centro() {
    const [x0, x1] = this.bordas(), ch = this.scene.chao ?? { yMin: this.alvo.y, yMax: this.alvo.y };
    return [(x0 + x1) / 2, (ch.yMin + ch.yMax) / 2];
  }
  // presos: puxados para o centro (cada um com um lugar na roda, para não empilhar)
  puxar(dt) {
    const [cx, cy] = this.centro();
    for (const [o, off] of this.presos) {
      if (!vivoAlvo(o) || ['caido', 'ko', 'levantando'].includes(o.estado)) continue;
      const tx = cx + off[0], ty = cy + off[1], dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy) || 1, p = Math.min(1, 300 * dt / d);
      o.x += dx * p; o.y += dy * p; o.vxAr = 0;
    }
  }
  prender(A, o) {
    const n = this.presos.size, ang = n * 2.4;
    this.presos.set(o, [Math.round(Math.cos(ang) * Math.min(40, 10 + n * 8)), Math.round(Math.sin(ang) * Math.min(14, 4 + n * 3))]);
    this.acertar(A, o, { dano: 12, empurrao: 0, pausa: 3, tremor: 0.004, quebraDefesa: true, fxAcerto: 'fx:corrente_lascas', status: [{ tipo: 'amarrado', duracao: 4 }] });
  }
  encerrar() {
    if (this.fim) return;
    for (const o of [this.par[1], ...this.presos.keys(), ...(this.vistos ?? [])]) if (o) o.acimaNevoa = false;
    super.encerrar();
  }
  rodar(dt) {
    const [A, B] = this.par, s = this.scene;
    for (const L of this.par) L.invencivel = Math.max(L.invencivel, 3);
    B.acimaNevoa = !!A.acimaNevoa;   // a névoa é do líder (ele já fica por cima): o Meizu e quem a corrente pegou também
    for (const o of [...this.presos.keys(), ...(this.vistos ?? [])]) o.acimaNevoa = !!A.acimaNevoa;
    this.puxar(dt);
    if (this.fase === 'afunda') {
      if (this.fq === 1) for (const L of this.par) { this.pose(L, 'parado', { reinicia: true }); tocarFx(s, 'fx:agua_dissolver', L.x, L.y, { ancora: 'base', depth: ACIMA + PROF.LUTADORES + L.y + 1 }); }
      for (const L of this.par) L.afundar = Math.min(1, this.fq / RET.afunda);
      if (this.fq >= RET.afunda) {
        const [x0, x1] = this.bordas();
        this.dir = A.olhar >= 0 ? 1 : -1;   // sai da borda de trás do líder e corre para a frente dele
        this.sx = this.dir > 0 ? x0 : x1;
        this.extras = this.par.map((L) => criarPoca(s, L.x, L.y)?.setDepth(ACIMA + PROF.CHAO + 5));
        this.de = this.par.map((L) => [L.x, L.y]);
        for (const L of this.par) this.pose(L, 'parado', { oculto: true, reinicia: true });
        this.trocar('pocas');
      }
      return;
    }
    if (this.fase === 'pocas') {
      const k = Math.min(1, this.fq / RET.pocas), fx = this.faixas()[0];
      this.par.forEach((L, i) => { const tx = Phaser.Math.Clamp(this.sx + (i ? this.dir * RET.defasagem : 0), ...this.bordas().sort((p, q) => p - q)); L.x = this.de[i][0] + (tx - this.de[i][0]) * k; L.y = this.de[i][1] + (fx[i] - this.de[i][1]) * k; moverPoca(this.extras[i], L.x, L.y); });
      if (this.fq >= RET.pocas) {
        for (const L of this.par) { L.afundar = 0; L.corpo?.setCrop?.(); L.sombra?.setAlpha(0.35); L.olhar = this.dir; tocarFx(s, 'fx:poca_surgir', L.x, L.y, { ancora: 'base', depth: ACIMA + PROF.LUTADORES + L.y + 1 }); this.pose(L, 'correr', { reinicia: true }); }
        for (const o of this.extras) apagarPoca(s, o, 10);
        this.extras = [];
        this.trocar('cruza');
      }
      return;
    }
    if (this.fase === 'cruza') {
      const [x0, x1] = this.bordas(), ex = this.dir > 0 ? x1 : x0, fx = this.faixas()[this.volta % 2];
      // cada travessia: o que está na frente (no sentido da corrida) chega na borda, o outro chega `defasagem` px atrás; a corrente fica na diagonal
      if (this.fq === 1) {
        this.p0 = this.par.map((L) => L.x);
        const frente = this.p0[0] * this.dir >= this.p0[1] * this.dir ? 0 : 1;
        this.p1 = this.par.map((L, i) => i === frente ? ex : ex - this.dir * RET.defasagem);
      }
      const xAnt = this.par.map((L) => L.x), k = Math.min(1, this.fq / RET.cruza);
      for (const [i, L] of this.par.entries()) { L.x = this.p0[i] + (this.p1[i] - this.p0[i]) * k; L.y = fx[i]; L.olhar = this.dir; this.pose(L, 'correr'); }
      const ya = fx[0], yb = fx[1], xa = Math.min(...xAnt, A.x, B.x) - 12, xb = Math.max(...xAnt, A.x, B.x) + 12;
      for (const o of A.alvosCache || []) {
        if (!vivoAlvo(o) || !o.status || o.equipe === A.equipe || this.presos.has(o)) continue;
        if (o.x >= xa && o.x <= xb && o.y >= ya - 6 && o.y <= yb + 6 && (o.z ?? 0) < 60) this.prender(A, o);
      }
      if (this.fq >= RET.cruza) {
        this.volta++;
        if (this.volta >= 3) { this.trocar('tornado'); return; }
        this.dir = -this.dir; this.sx = ex; this.trocar('troca');
      }
      return;
    }
    if (this.fase === 'troca') {   // muda de faixa na borda, já virado para a volta
      const fx = this.faixas()[this.volta % 2];
      this.par.forEach((L, i) => { L.olhar = this.dir; L.y += (fx[i] - L.y) * Math.min(1, this.fq / RET.troca); });
      if (this.fq >= RET.troca) this.trocar('cruza');
      return;
    }
    if (this.fase === 'tornado') {
      const [cx, cy] = this.centro(), th = (this.fq / RET.tornado) * Math.PI * 2;
      if (this.fq === 1) { this.tornado = tocarFx(s, 'fx:corrente_tornado', cx, cy - 44, { laco: true, depth: ACIMA + PROF.LUTADORES + cy + 30 }); if (this.tornado) this.extras.push(this.tornado); }
      this.par.forEach((L, i) => { const t = th + i * Math.PI; L.x = cx + Math.cos(t) * 130; L.y = cy + Math.sin(t) * 30; L.olhar = Math.sign(-Math.sin(t)) || L.olhar; this.pose(L, 'correr'); });
      if (this.fq % 10 === 5) for (const o of this.presos.keys()) this.acertar(this.fq % 20 === 5 ? A : B, o, { dano: 8, empurrao: 0, pausa: 2, quebraDefesa: true, fxAcerto: 'fx:corrente_lascas', status: [{ tipo: 'amarrado', duracao: 1 }] });
      if (this.fq >= RET.tornado) {
        [A, B].forEach((L, i) => { L.x = cx + (i ? 1 : -1) * 60; L.y = cy; L.olhar = i ? -1 : 1; this.pose(L, 'ataque2', { reinicia: true, alturaGolpe: [[0, 30], [10, 50], [18, 0]] }); });
        this.trocar('fecho');
      }
      return;
    }
    if (this.fase === 'fecho') {
      const [cx, cy] = this.centro();
      if (this.fq === 18) {
        apagarPoca(s, this.tornado, 4); this.tornado = null;
        tocarFx(s, 'fx:retalho_demonio', cx, cy - 64, { depth: PROF.EFEITOS });
        tremer(s, 420, 0.035);
        const alvos = new Set(this.presos.keys());
        for (const o of A.alvosCache || []) if (vivoAlvo(o) && o.status && o.equipe !== A.equipe && Math.abs(o.x - cx) <= 150 && Math.abs(o.y - cy) <= 50) alvos.add(o);
        for (const o of alvos) this.acertar(Math.sign(o.x - cx) < 0 ? A : B, o, { dano: 80, derruba: true, empurrao: 60, pausa: 16, tremor: 0.03, quebraDefesa: true, status: [{ tipo: 'veneno' }, { tipo: 'veneno' }] });
        this.vistos = [...this.presos.keys()]; this.presos.clear();   // continuam por cima da névoa até o fim (voando com o fecho)
      }
      if (this.fq >= RET.fecho) this.encerrar();
    }
  }
}

// ---------- dupla do jogador (`irmaos_nevoa`: o jogador é o Gōzu, o Meizu é o Parceiro de Dupla.js) ----------
// Golpe do líder com `duplaDemonio: 'd1' | 'd2' | 'd3' | 'retalhamento'` (+ `alcance` px, `mult` do dano): os dois fazem o roteiro da dupla inimiga com o alvo
// mais perto. Sem o Meizu de pé e livre (ou sem alvo ao alcance, fora o secreto) o golpe não sai e nada é cobrado. `parceiro: { ... }` num golpe do líder:
// o Meizu entra no mesmo tique com um golpe próprio (os campos do objeto), avançando até a frente do líder (combo J J J alternando os irmãos).
const ROTEIROS = { d1: CorrenteRetalhadora, d2: VarreduraCorrente, d3: DancaIrmaos, retalhamento: RetalhamentoIrmaos };
export function parceiroDe(L) { return (L.scene?.parceiros || []).find((p) => p.lider === L)?.L ?? null; }

export function prepararDuplaJogador(L, g) {
  const B = parceiroDe(L), sec = g.duplaDemonio === 'retalhamento';
  const dica = (t) => { if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto: t, segundos: 0.8, indice: L.indice }); return false; };
  if (!ROTEIROS[g.duplaDemonio]) return false;
  if (!B || !B.vivo || B.removido || (!sec && !livre(B))) return dica('O Meizu não está pronto!');
  if (sec && !livre(B)) { B.golpe = null; B.z = 0; B.vz = 0; B.mudar('parado'); }   // o secreto chama o irmão de onde estiver
  const al = g.alcance ?? 260;
  let alvo = null, dm = Infinity;
  for (const o of L.alvosCache || []) {
    if (!vivoAlvo(o) || !o.status || o.equipe === L.equipe || ['ko'].includes(o.estado)) continue;
    const dx = Math.abs(o.x - L.x), dy = Math.abs(o.y - L.y);
    if (!sec && (dx > al || dy > 80)) continue;
    const d = Math.hypot(dx, dy * 2); if (d < dm) { dm = d; alvo = o; }
  }
  if (!alvo && !sec) return dica('Sem alvo por perto');
  L.duplaPrep = { qual: g.duplaDemonio, B, alvo: alvo ?? L };
  return true;
}

// Chamado por usarGolpe logo depois de o golpe começar: cria o roteiro e já põe os dois na pose (o golpe de partida é trocado no mesmo quadro).
export function iniciarDuplaJogador(L) {
  const p = L.duplaPrep; L.duplaPrep = null;
  if (!p) return null;
  const g = L.golpe, extra = { secretoId: g?.secretoId, nevoaTela: g?.nevoaTela, naoCopiavel: true };
  for (const k in extra) if (extra[k] === undefined) delete extra[k];
  const rot = new ROTEIROS[p.qual]({ scene: L.scene }, [L, p.B], p.alvo, { mult: g?.mult ?? 1, extra });
  for (const C of rot.par) rot.pose(C, 'parado', { reinicia: true });
  if (L.equipe === 'jogador' && !g?.secretoId) bus.emit(EV.DICA, { texto: `${rot.nome}!`, segundos: 1.2, indice: L.indice });
  L.rotDupla = rot;
  return rot;
}

// A cada quadro do líder (Lutador.atualizar).
export function atualizarDuplaJogador(L, dt) {
  const r = L.rotDupla;
  if (!r) return;
  r.passo(dt);
  if (r.fim) L.rotDupla = null;
}

export function golpeDoParceiro(L, cfg) {
  const B = parceiroDe(L);
  if (!B || !livre(B)) return false;
  B.olhar = L.olhar;
  const frente = L.x + L.olhar * (cfg.frente ?? 14), av = Phaser.Math.Clamp((frente - B.x) * L.olhar, 0, cfg.avancoMax ?? 90);
  const g = { nome: 'Meizu', anim: 'ataque1', inicio: 3, ativo: 8, recuperacao: 12, dano: 20, empurrao: 6, pausa: 4, caixa: { x: 8, largura: 56, alturaMax: 60 }, ...cfg, avanco: av, avancoAte: 6 };
  if (Math.abs(B.y - L.y) > 4) B.y += Math.sign(L.y + (cfg.fundo ?? 6) - B.y) * Math.min(8, Math.abs(L.y + (cfg.fundo ?? 6) - B.y));   // encosta na linha do líder
  return B.usarGolpe('parceiro_golpe', g);
}

// Testes / roteiros: força um golpe em dupla agora ('d1' | 'd2' | 'd3'), sem custo nem recarga. Devolve o roteiro (ou null sem o par vivo).
export function forcarDupla(L, qual, alvo) {
  const c = coordDe(L.scene, L), B = (L.scene.inimigos || []).find((o) => o !== L && o.def?.id === L.def.corrente?.par && o.vivo && !o.removido);
  const par = c.par() ?? (B ? [L, B] : null);   // sem IA (fotos): o par sai da cena
  if (!par || !vivoAlvo(alvo)) return null;
  c.cancelar();
  c.ativo = new ROTEIROS[qual](c, par, alvo);
  return c.ativo;
}
