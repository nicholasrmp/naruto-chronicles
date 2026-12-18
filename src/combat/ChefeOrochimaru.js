// FRENTE PERSONAGENS (Frente 4) — Orochimaru CHEFE da Floresta da Morte (Lote 20, docs/SPEC_orochimaru_chefe.md).
// Reusa os golpes do jogável (Lote 19) com o bloco `comoChefe` de data/golpes/orochimaru.json. Aqui ficam: a mescla do `comoChefe`, o cérebro (disfarce de Shiore até 70%,
// revelação, golpes revelados com aviso no chão, contador de ataques maiores), a serpente gigante ao fundo (a partir de 30%), a fuga aos 10% e o desenho dos avisos.
// Ganchos finos: Lutador.js (mescla, piso de vida, `aviso`, `naAlvo`, afundar), IAInimigo.js (`ia.cerebro`), Modos.js (`ativar(id, { silencioso })`).
import { bus, EV } from '../core/EventBus.js';
import { PROF, QPS, LARGURA } from '../core/constantes.js';
import { novoEvento } from './Acertos.js';
import { tremer, tocarFx } from './efeitos.js';
import { criarSerpentes } from './TecnicasOrochimaru.js';
import { maioresDeGolpe } from './TecnicasFloresta.js';

// ---------- mescla do `comoChefe` ----------
function mesclar(base, extra) {
  if (Array.isArray(extra) || typeof extra !== 'object' || extra === null) return extra;
  const saida = { ...(typeof base === 'object' && base && !Array.isArray(base) ? base : {}) };
  for (const [k, v] of Object.entries(extra)) saida[k] = k in saida ? mesclar(saida[k], v) : v;
  return saida;
}
// Devolve a definição do chefe (cópia; nunca escreve no cache de Dados). Sem `comoChefe` devolve a mesma.
export function mesclarComoChefe(def) {
  if (!def?.comoChefe) return def;
  const { atributos, ia, golpes, resistencias, transformacoes } = def.comoChefe;
  let d = { ...def };
  if (atributos) d.atributos = mesclar(d.atributos, atributos);
  if (ia) d.ia = mesclar(d.ia || {}, ia);
  if (golpes) d.golpes = mesclar(d.golpes || {}, golpes);
  if (resistencias) d.resistencias = mesclar(d.resistencias || {}, resistencias);
  if (transformacoes) d.transformacoes = mesclar(d.transformacoes || {}, transformacoes);
  return d;
}

const inimigoVivo = (L, a) => a && a !== L && a.status && a.vivo && !a.removido && a.equipe !== L.equipe && typeof a.receberGolpe === 'function';
const noChao = (scene, y) => { const ch = scene.chao; return ch ? Math.min(ch.yMax, Math.max(ch.yMin, y)) : y; };
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- avisos no chão (`aviso: { quadros, cor? }` e `naAlvo: true` do golpe) ----------
// Posição do alvo gravada no início do golpe (`naAlvo`): a área nasce centrada ali (círculo de raio caixa.largura / 2).
export function fixarNaAlvo(L, g) {
  let alvo = L.alvoMira && inimigoVivo(L, L.alvoMira) ? L.alvoMira : null;
  if (!alvo) { let dm = Infinity; for (const a of L.alvosCache || []) if (inimigoVivo(L, a)) { const d = Math.hypot(a.x - L.x, (a.y - L.y) * 2.2); if (d < dm) { dm = d; alvo = a; } } }
  g.alvoFixo = alvo ? { x: alvo.x, y: alvo.y } : { x: L.x + L.olhar * 60, y: L.y };
}
// Dentro do círculo gravado (e na altura da caixa)? Usado por Lutador.atinge.
export function atingeNaAlvo(L, alvo, g) {
  const f = g.alvoFixo; if (!f) return false;
  const r = (g.caixa?.largura ?? 80) / 2;
  return Math.hypot(alvo.x - f.x, alvo.y - f.y) <= r && Math.abs((alvo.zAcerto ?? alvo.z) - L.z) <= (g.caixa?.alturaMax ?? 40);
}
// As serpentes visuais do golpe `naAlvo` nascem sobre o círculo, não sobre o dono.
export function serpentesNaAlvo(L, g) {
  const f = g.alvoFixo; if (!f) return g;
  const larg = g.caixa?.largura ?? 80;
  return { ...g, caixa: { ...g.caixa, x: (f.x - L.x) * L.olhar - larg / 2 }, serpentes: { ...g.serpentes, centro: f } };
}

export function limparAviso(L) { if (L.avisoGr) { L.avisoGr.destroy(); L.avisoGr = null; } if (L.avisoFx) { L.avisoFx.destroy(); L.avisoFx = null; } }

// Chamado todo quadro do golpe com `aviso`: desenha a área que vai acertar (vermelho pulsando) nos primeiros `aviso.quadros` e apaga depois.
export function desenharAviso(L, g) {
  const a = g.aviso;
  if (L.quadros >= a.quadros) { limparAviso(L); return; }
  if (a.fx && avisoEmFolha(L, g, a)) return;
  const gr = L.avisoGr || (L.avisoGr = L.scene.add.graphics().setDepth(PROF.CHAO + 40));
  gr.clear();
  const cor = a.cor ?? 0xc4281a, pulso = 0.2 + 0.18 * Math.abs(Math.sin(L.quadros * 0.45));
  gr.fillStyle(cor, pulso).lineStyle(1, 0xff6a4a, 0.85);
  if (g.naAlvo) {
    const f = g.alvoFixo; if (!f) return;
    const r = (g.caixa?.largura ?? 80) / 2;
    gr.fillCircle(Math.round(f.x), Math.round(f.y), r).strokeCircle(Math.round(f.x), Math.round(f.y), r);
    return;
  }
  let x0, x1, h;
  if (a.caixa) {   // `aviso.caixa`: faixa própria do sinal (golpe cuja caixa de dano anda, como o bote: avisa o trecho todo)
    x0 = L.x + L.olhar * a.caixa.x; x1 = L.x + L.olhar * (a.caixa.x + a.caixa.largura); h = a.caixa.profundidade ?? 20;
  } else if (g.projetil) {   // faixa à frente: alcance do projétil × profundidade do leque
    const p = g.projetil, n = Math.max(1, p.quantidade ?? 1), esp = p.espalhamento ?? 0;
    x0 = L.x; x1 = L.x + L.olhar * (p.alcance ?? 240);
    h = (n > 1 ? Math.sin(esp / 2 * Math.PI / 180) * (p.alcance ?? 240) * 0.5 : 0) + (p.profundidade ?? 14);
  } else {
    const c = g.caixa || { x: 0, largura: 60 };
    x0 = L.x + L.olhar * c.x; x1 = L.x + L.olhar * (c.x + c.largura); h = c.profundidade ?? 20;
  }
  const lo = Math.round(Math.min(x0, x1)), w = Math.round(Math.abs(x1 - x0)), y0 = Math.round(L.y - h);
  gr.fillRect(lo, y0, w, Math.round(h * 2)).strokeRect(lo, y0, w, Math.round(h * 2));
}

// `aviso.fx` (2026-12-08, Ryūsa do Gaara: areia movediça): no lugar da faixa de cor, a folha em laço no chão, centrada na área do aviso
// (`aviso.x`: centro à frente do dono; padrão: meio da caixa), com `aviso.escala` (padrão: largura da caixa / largura do quadro). Sem a folha: a faixa de cor.
function avisoEmFolha(L, g, a) {
  const s = L.scene;
  if (!L.avisoFx) {
    if (!s.textures.exists(a.fx)) return false;
    const c = a.caixa || g.caixa || { x: 0, largura: 60 }, cx = a.x ?? (c.x + c.largura / 2);
    const fw = s.textures.get(a.fx).get(0)?.width || c.largura, esc = a.escala ?? c.largura / fw;
    const p = g.naAlvo && g.alvoFixo ? [g.alvoFixo.x, g.alvoFixo.y] : [L.x + L.olhar * cx, L.y];
    L.avisoFx = tocarFx(s, a.fx, p[0], p[1] + (a.y ?? 0), { laco: true, depth: PROF.CHAO + 40, escala: esc, flipX: L.olhar < 0 });
    if (!L.avisoFx) return false;
    if (a.alpha != null) L.avisoFx.setAlpha(a.alpha);
    if (a.escalaY != null) L.avisoFx.setScale(esc, a.escalaY);   // `aviso.escalaY`: achata/estica só na altura (padrão: a mesma escala)
  }
  return true;
}

// Fuga: o corpo afunda no chão (recorta de baixo para cima e desce). `L.afundar` 0..1.
export function afundarCorpo(L) {
  const u = Math.min(1, L.afundar || 0), c = L.corpo;
  if (!c?.active) return;
  if (L.temSprite && c.frame) {
    const h = c.frame.height, esc = c.scaleY;
    c.setCrop(0, 0, c.frame.width, Math.max(1, Math.round(h * (1 - u)))).setPosition(c.x, Math.round(c.y + h * u * esc));
  } else c.setAlpha(1 - u);
  L.sombra?.setAlpha(0.35 * (1 - u));
}

// ---------- contador de ataques maiores ----------
const MAIORES = { especial: 'dir', sequencia_baixo: 'dir', sequencia_baixo_pulo: 'taj', sequencia_cima_pulo: 'gig' };

// ---------- serpente gigante ao fundo (a partir de 30%) ----------
// Entidade do chefe em L.projeteis (`entidade`): sem colisão, fora de toda lista de alvo, desenhada atrás dos lutadores. Faz 3 ataques sinalizados (mordida,
// varredura, pancada) a cada 5–6 s, em ordem sorteada sem repetir o mesmo duas vezes seguidas. Cada acerto é sub-evento próprio (:sf<k>).
const ATAQUES_SF = {
  mordida: { aviso: 40, dano: 60, lanca: 230, empurrao: 20, tremor: 0.01 },
  varredura: { aviso: 45, dano: 45, lanca: 200, empurrao: 24, tremor: 0.008, alturaMax: 28 },
  pancada: { aviso: 50, dano: 70, lanca: 250, empurrao: 30, tremor: 0.014 },
};
// Folhas da serpente de fundo (8 quadros a 12 fps, viradas para a direita): `pico` = índice (de 0) do quadro do bote/clarão, que cai no fim do aviso (a tira começa `pico` × 5 quadros antes);
// `ox/oy` = origem (fração da célula) no ponto de contato com o chão. Sem a textura, o corpo em código.
const FX_SF = {
  mordida: { chave: 'fx:orochimaru_gigante_morder', pico: 4, ox: 0, oy: 1 },
  varredura: { chave: 'fx:orochimaru_gigante_varredura', pico: 2, ox: 0.15, oy: 0.716 },
  pancada: { chave: 'fx:orochimaru_gigante_pancada', pico: 3, ox: 0.5, oy: 0.73 },
};
const ACERTO_QUADROS = 18;   // depois do aviso, o golpe "dura" este tempo (conta como ataque maior)

class SerpenteFundo {
  constructor(L, cer) {
    this.L = L; this.cer = cer; this.scene = L.scene; this.vivo = true; this.entidade = true; this.serpenteFundo = true;
    this.sprs = []; this.q = 0; this.atk = null; this.espera = 3 * QPS; this.fila = []; this.ultimo = null; this.k = 0; this.sai = 0; this.alfa = 0;
    this.gr = this.scene.add.graphics().setDepth(PROF.LUTADORES - 80);      // corpo, atrás de todos os lutadores
    this.grAv = this.scene.add.graphics().setDepth(PROF.CHAO + 40);         // aviso no chão
    this.alvoCab = { x: L.x, y: L.y };
    this.desenhar();
  }

  get atacando() { return !!this.atk; }

  proximoTipo() {
    if (!this.fila.length) {
      this.fila = ['mordida', 'varredura', 'pancada'].sort(() => Math.random() - 0.5);
      if (this.fila[0] === this.ultimo) this.fila.push(this.fila.shift());   // nunca repete o mesmo duas vezes seguidas
    }
    return this.ultimo = this.fila.shift();
  }

  alvos() { return (this.L.alvosCache || []).filter((a) => inimigoVivo(this.L, a)); }

  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.L;
    if (L.removido) { this.destruir(); return; }
    if (!L.vivo && this.sai <= 0) this.sumir();   // chefe fora de combate: fade (limparCombate continua destruindo na hora)
    const q = dt * QPS; this.q += q;
    if (this.sai > 0) { this.sai -= q; this.alfa = Math.max(0, this.sai / 30); if (this.sai <= 0) { this.destruir(); return; } this.desenhar(); return; }
    this.alfa = Math.min(1, this.alfa + q / 30);
    if (this.atk) this.passoAtaque(q);
    else {
      this.espera -= q;
      if (this.espera <= 0 && this.cer.contarMaiores() < 2) {
        const al = this.alvos().sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0];
        if (al) this.iniciar(al);
      }
    }
    this.desenhar();
  }

  iniciar(alvo) {
    const tipo = this.proximoTipo(), d = ATAQUES_SF[tipo], ch = this.scene.chao;
    this.atk = { tipo, d, q: 0, x: alvo.x, y: alvo.y, fase: 'aviso', acertados: new Set() };   // posição travada no início do aviso
    if (tipo === 'varredura') { const cam = this.scene.cameras.main; this.atk.x0 = cam.scrollX; this.atk.x1 = cam.scrollX + LARGURA; }
    if (tipo === 'pancada') { this.atk.yMin = ch.yMin - 6; this.atk.yMax = ch.yMax + 6; }
    this.alvoCab = { x: alvo.x, y: alvo.y };
  }

  passoAtaque(q) {
    const a = this.atk; a.q += q;
    if (a.fase === 'aviso' && !a.arte && a.q >= a.d.aviso - FX_SF[a.tipo].pico * 5) this.criarArte(a);
    if (a.fase === 'aviso' && a.q >= a.d.aviso) { a.fase = 'golpe'; this.golpear(); tremer(this.scene, 160, a.d.tremor); }
    else if (a.fase === 'golpe' && a.q >= a.d.aviso + ACERTO_QUADROS) { this.atk = null; this.espera = rnd(5, 6) * QPS; this.grAv.clear(); }
  }

  // Tira do ataque (começa `pico` quadros antes do fim do aviso, para o bote/clarão coincidir com o acerto). Mordida: corpo vem da direita e a boca para no alvo; varredura: ladrilha a tela; pancada: centrada no x do alvo.
  criarArte(a) {
    a.arte = true;
    const f = FX_SF[a.tipo], s = this.scene, cam = s.cameras.main, depth = PROF.LUTADORES + a.y - 0.6;
    if (!s.textures.exists(f.chave)) return;
    const pos = a.tipo === 'mordida' ? [[a.x + 200, a.y, true]] : a.tipo === 'varredura' ? [0, 1, 2, 3].map((i) => [cam.scrollX - 20 + i * 180, a.y, false]) : [[a.x, a.y, false]];
    for (const [x, y, flip] of pos) {
      const spr = tocarFx(s, f.chave, x, y, { depth, flipX: flip, laco: false });
      if (spr) { spr.setOrigin(f.ox, f.oy); this.sprs.push(spr); }
    }
  }

  golpear() {
    const L = this.L, a = this.atk, d = a.d, evBase = novoEvento();
    for (const al of this.alvos()) {
      const z = al.zAcerto ?? al.z;
      let dentro = false;
      if (a.tipo === 'mordida') dentro = Math.hypot(al.x - a.x, al.y - a.y) <= 50 && z <= 60;
      else if (a.tipo === 'varredura') dentro = al.x >= a.x0 && al.x <= a.x1 && Math.abs(al.y - a.y) <= 18 && z <= d.alturaMax;
      else dentro = Math.abs(al.x - a.x) <= 110 && al.y >= a.yMin && al.y <= a.yMax && z <= 60;
      if (!dentro) continue;
      const g = { nome: `Serpente do fundo:${a.tipo}`, dano: d.dano, derruba: true, lanca: d.lanca, empurrao: d.empurrao, pausa: 6, tremor: d.tremor, ganhoChakra: 0, evento: `${evBase}:sf${++this.k}` };
      const atq = { x: a.x + (al.x >= a.x ? -8 : 8) * (a.tipo === 'varredura' ? 0 : 1), y: al.y, z: 0, olhar: al.x >= a.x ? 1 : -1, def: L.def, equipe: L.equipe, indice: L.indice, id: L.id, dono: L };
      const r = al.receberGolpe(atq, g);
      if (r && r !== 'kawarimi') al.aplicarPausa?.(6);
    }
  }

  desenhar() {
    const g = this.gr.clear(), ga = this.grAv.clear(), a = this.atk, al = this.alfa;
    const cam = this.scene.cameras.main, ch = this.scene.chao;
    // aviso no chão
    if (a && a.fase === 'aviso') {
      const pulso = 0.2 + 0.2 * Math.abs(Math.sin(a.q * (0.3 + 0.4 * a.q / a.d.aviso)));
      ga.fillStyle(0xc4281a, pulso).lineStyle(1, 0xff6a4a, 0.9);
      if (a.tipo === 'mordida') ga.fillCircle(Math.round(a.x), Math.round(a.y), 50).strokeCircle(Math.round(a.x), Math.round(a.y), 50);
      else if (a.tipo === 'varredura') ga.fillRect(Math.round(a.x0), Math.round(a.y - 18), LARGURA, 36).strokeRect(Math.round(a.x0), Math.round(a.y - 18), LARGURA, 36);
      else ga.fillRect(Math.round(a.x - 110), Math.round(a.yMin), 220, Math.round(a.yMax - a.yMin)).strokeRect(Math.round(a.x - 110), Math.round(a.yMin), 220, Math.round(a.yMax - a.yMin));
    }
    if (Object.values(FX_SF).every((f) => this.scene.textures.exists(f.chave))) return;   // as folhas desenham o corpo; o de baixo é só a reserva
    // corpo (código): serpente enorme ondulando no fundo; a cabeça vai até o alvo do ataque
    const base = ch ? ch.yMin - 28 : 150, x0 = Math.round(cam.scrollX + LARGURA + 60), n = 26, t = this.q * 0.05;
    const hx = a ? (a.fase === 'golpe' ? a.x : a.x - (a.x - (cam.scrollX + 320)) * 0.0) : cam.scrollX + 420;
    const hy = a ? (a.fase === 'golpe' ? a.y - 10 : base + 6) : base;
    for (let i = n; i >= 0; i--) {
      const f = i / n, x = Math.round(x0 + (hx - x0) * f * 1.0 + Math.sin(f * 9 + t) * 10), y = Math.round(base - 30 * Math.sin(f * Math.PI) + (hy - base) * f * f + Math.sin(f * 7 - t) * 6), r = Math.round(14 - f * 4);
      g.fillStyle(i % 2 ? 0x3f6a2c : 0x4d7a30, 0.9 * al).fillCircle(x, y, r);
      if (i % 4 === 0) g.fillStyle(0xd8dc8a, 0.7 * al).fillRect(x - 2, y - r + 2, 4, 2);
    }
    const ex = Math.round(hx), ey = Math.round(hy);
    g.fillStyle(0x2f4a22, al).fillEllipse(ex, ey, 40, 26).fillStyle(0xffd24a, al).fillRect(ex + 6, ey - 6, 6, 4).fillRect(ex - 12, ey - 6, 6, 4);
    g.lineStyle(2, 0xc4281a, al).lineBetween(ex, ey + 12, ex, ey + 20);
  }

  // Some em fade (chefe fugiu/morreu): nenhum ataque novo nem dano.
  sumir() { this.atk = null; this.grAv?.clear(); if (this.sai <= 0) this.sai = 30; }
  aoFimFase() { this.destruir(); }
  destruir() { this.vivo = false; this.gr?.destroy(); this.grAv?.destroy(); this.gr = this.grAv = null; this.atk = null; for (const s of this.sprs) s.destroy(); this.sprs = []; }
}

// ---------- cérebro ----------
const LIVRE = ['parado', 'andar', 'correr'];
const TEXTO_REVELA = 'Kukuku... você é interessante.';
const TEXTO_FUGA = 'Nos veremos de novo, Sasuke-kun...';

export class CerebroOrochimaru {
  constructor(ia) {
    this.ia = ia; this.L = ia.L; this.scene = ia.scene;
    const L = this.L;
    this.fase = 'disfarce';        // disfarce -> revelando -> revelado
    this.fuga = null; this.sf = null; this.n30 = false; this.t30 = 0;
    this.tDecide = rnd(0.4, 0.9); this.respiro = 0; this.tDisf = rnd(1, 2);
    L.pisoVida = Math.round(L.vidaMax * 0.1);                       // a vida não passa de 10% enquanto ele não fugiu
    L.modos.ativar('disfarce', { silencioso: true });              // forma "disfarce": kit da Grama (sem requisito, custo, recarga nem efeitos)
  }

  // Quantos ataques maiores estão ativos ao mesmo tempo (do aviso ao fim): U/BJ, BK (golpe ou serpentes em voo), CK (golpe ou gigante) e cada ataque da SerpenteFundo.
  contarMaiores() { return this.contarProprios() + maioresDeGolpe(this.L.scene, this.L); }   // + ataques maiores da fauna (Lote 22): no máximo 2 ao mesmo tempo na fase
  contarProprios() {
    const L = this.L, nome = L.estado === 'golpe' ? L.golpe?.nome : null, tipos = new Set();
    if (nome && MAIORES[nome]) tipos.add(MAIORES[nome] === 'dir' ? nome : MAIORES[nome]);
    if (L.projeteis.some((p) => p.serpenteGigante && p.vivo)) tipos.add('gig');
    if (L.projeteis.some((p) => p.vivo && p.golpe?.nome === 'sequencia_baixo_pulo' && !p.recolhendo)) tipos.add('taj');
    return tipos.size + (this.sf?.vivo && this.sf.atacando ? 1 : 0) ;
  }
  livre() { const L = this.L; return LIVRE.includes(L.estado) && !L.golpe && L.noChao && L.congelado <= 0 && !L.status.preso; }

  // Devolve true se está conduzindo (a IA genérica não decide neste quadro).
  atualizar(dt, alvo) {
    const L = this.L;
    if (this.fim || L.removido) return true;
    if (!this.fuga && L.vivo && L.vida <= L.pisoVida + 0.5) this.iniciarFuga();
    if (this.fuga) { this.passoFuga(dt); return true; }
    if (this.fase === 'disfarce') {
      if (L.vida <= 0.7 * L.vidaMax) { this.iniciarRevelacao(); return true; }
      return this.passoDisfarce(dt, alvo);
    }
    if (this.fase === 'revelando') { this.passoRevelacao(); return true; }
    // revelado
    if (!this.n30 && L.vida <= 0.3 * L.vidaMax) { this.n30 = true; this.t30 = 2 * QPS; bus.emit(EV.CENARIO, { nome: 'orochimaru30' }); }
    if (this.n30 && !this.sf && this.t30 > 0 && (this.t30 -= dt * QPS) <= 0) { this.sf = new SerpenteFundo(L, this); L.projeteis.push(this.sf); }
    return this.passoRevelado(dt, alvo);
  }

  // ----- fase 1: disfarce de Shiore (a IA genérica anda, ataca de perto e arremessa kunai; aqui só o leque de shurikens) -----
  passoDisfarce(dt, alvo) {
    const L = this.L, ia = this.ia;
    this.tDisf -= dt;
    if (this.tDisf > 0 || !alvo || !this.livre()) return false;
    this.tDisf = rnd(0.5, 1.2);
    const dx = alvo.x - L.x, ax = Math.abs(dx);
    if (ax > 90 && ax < 260 && Math.abs(alvo.y - L.y) < 12 && ia.podeComecarAtaque(alvo) && L.podeUsar('especial') && Math.random() < 0.45) {
      L.olhar = Math.sign(dx) || L.olhar; ia.intencao = { dx: 0, dy: 0 };
      if (L.usarGolpe('especial')) { ia.marcarAtaque(alvo, 'especial', true); return true; }
    }
    return false;
  }

  // ----- revelação aos 70% -----
  iniciarRevelacao() {
    const L = this.L;
    this.fase = 'revelando'; this.revIniciada = false; this.revQ = 0;
    L.invencivel = Math.max(L.invencivel, 40);
    this.ia.intencao = { dx: 0, dy: 0 };
  }

  passoRevelacao() {
    const L = this.L;
    L.invencivel = Math.max(L.invencivel, 30);
    if (!this.revIniciada) {
      if (!L.noChao || ['caido', 'levantando', 'recuperar', 'agarrado', 'ko'].includes(L.estado)) return;   // espera ficar de pé (já protegido)
      this.revIniciada = true;
      L.golpe = null; L.status.limpar(); limparAviso(L);
      for (const p of L.projeteis) if (p.entidade && p.vivo) p.destruir();
      L.transicaoDur = 68;   // disfarce_revelar: 16 quadros a ~14 fps (~68 a 60 Hz)
      const anim = this.scene.anims.exists(`${L.id}:disfarce_revelar`) ? 'revelar' : (this.scene.anims.exists(`${L.id}:disfarce_dano`) ? 'dano' : 'parado');
      L.mudar('transicao', anim);
      bus.emit(EV.DICA, { texto: TEXTO_REVELA, segundos: 2.5 });
      return;
    }
    if (L.estado !== 'transicao') {   // fim dos ~70 quadros: revela de vez
      if (L.forma) L.destransformar();
      this.fase = 'revelado';
      L.invencivel = Math.max(L.invencivel, 6);
      L.modos.recargas.set('sequencia_cima_pulo', 8 * QPS);   // a 1ª serpente gigante só depois de uns segundos
      this.respiro = 0.6;
    }
  }

  // ----- fases 2 e 3: revelado -----
  passoRevelado(dt, alvo) {
    const L = this.L, ia = this.ia;
    if (!alvo) { ia.intencao = { dx: 0, dy: 0 }; return true; }
    if (!this.livre()) { ia.intencao = { dx: 0, dy: 0 }; return true; }
    const dx = alvo.x - L.x, dy = alvo.y - L.y, ax = Math.abs(dx), ay = Math.abs(dy);
    L.olhar = Math.sign(dx) || L.olhar;
    if (this.respiro > 0) this.respiro -= dt;
    this.tDecide -= dt;
    if (this.tDecide <= 0 && this.respiro <= 0) {
      this.tDecide = (ia.cfg.reacao / 1000) * ia.ritmo * rnd(0.7, 1.3);
      if (this.decidir(alvo, ax, ay)) return true;
    }
    // movimento: alinha a profundidade e se aproxima até o alcance médio
    ia.intencao = { dx: ax > 150 ? Math.sign(dx) : 0, dy: ay > 8 ? Math.sign(dy) : 0 };
    return true;
  }

  decidir(alvo, ax, ay) {
    const L = this.L, ia = this.ia, maiores = this.contarMaiores();
    if (!ia.podeComecarAtaque(alvo)) return false;
    const pode = (slot) => L.podeUsar(slot) && (!(slot in MAIORES) || maiores < 2);
    // serpente gigante (invocação): a cada ~14 s, se nenhum outro ataque maior estiver ativo
    if (ay <= 30 && ax <= 300 && maiores === 0 && pode('sequencia_cima_pulo')) return this.usar('sequencia_cima_pulo', alvo);
    let tabela;
    if (ax < 60 && ay <= 20) tabela = [['sequencia', 40], ['especial', 30], ['sequencia_pulo', 30]];
    else if (ax <= 220) tabela = ay <= 20 ? [['jutsu', 35], ['sequencia_cima', 30], ['sequencia_baixo_pulo', 20], ['sequencia_baixo', 15]] : null;
    else tabela = pode('sequencia_baixo') && Math.random() < 0.3 ? [['sequencia_baixo', 1]] : null;
    if (!tabela) return false;
    const op = tabela.filter(([s]) => pode(s) && (s !== 'sequencia_baixo_pulo' || ax <= 105));   // Tajashu é explosão em volta (±90 px): só de perto
    if (!op.length) return false;
    let r = Math.random() * op.reduce((t, [, w]) => t + w, 0);
    for (const [slot, w] of op) { r -= w; if (r <= 0) return this.usar(slot, alvo); }
    return this.usar(op[0][0], alvo);
  }

  usar(slot, alvo) {
    const L = this.L, ia = this.ia;
    ia.intencao = { dx: 0, dy: 0 };
    L.olhar = Math.sign(alvo.x - L.x) || L.olhar;
    L.alvoMira = alvo;
    if (!L.usarGolpe(slot)) return false;
    ia.marcarAtaque(alvo, slot, slot === 'jutsu');
    this.respiro = rnd(0.5, 1.1);
    return true;
  }

  // ----- fuga aos 10% -----
  iniciarFuga() {
    const L = this.L;
    this.fuga = { q: 0, serp: false, anim: this.scene.anims.exists(`${L.id}:fuga`) };   // com a tira `fuga` (~60 quadros, último vazio) ela mesma afunda o corpo
    if (L.forma) L.destransformar(true);   // disfarce ligado: desliga em silêncio
    L.golpe = null; L.status.limpar(); limparAviso(L); L.alvoMira = null;
    L.invencivel = 99999; L.z = 0; L.vz = 0; L.congelado = 0;
    for (const p of L.projeteis) { if (p === this.sf) p.sumir(); else if (p.vivo) p.destruir(); }
    L.projeteis = L.projeteis.filter((p) => p.vivo);
    L.transicaoDur = 99999;
    L.mudar('transicao', this.scene.anims.exists(`${L.id}:fuga`) ? 'fuga' : 'caido');
    this.ia.intencao = { dx: 0, dy: 0 };
    bus.emit(EV.DICA, { texto: TEXTO_FUGA, segundos: 2.5 });
  }

  passoFuga(dt) {
    const L = this.L, f = this.fuga;
    f.q += dt * QPS;
    L.invencivel = 99999; L.golpe = null; this.ia.intencao = { dx: 0, dy: 0 };
    if (!f.serp) {   // fumaça e serpentes do chão (em código) cobrem a retirada
      f.serp = true;
      L.fumaca(L.x, L.y - 30, { escala: 1.3 });
      criarSerpentes(L, { caixa: { x: -24, largura: 48, profundidade: 10 }, serpentes: { quadros: 55, quantidade: 4, altura: 44 } });
    }
    L.afundar = f.anim ? 0 : Math.max(0, Math.min(1, (f.q - 8) / 52));
    if (f.q >= (f.anim ? 66 : 62)) this.sair();
  }

  sair() {
    const L = this.L;
    this.fim = true;
    bus.emit(EV.CHEFE_FUGIU, { id: L.id });   // a fase marca `fugiu` e soma a estatística
    if (!L.fugiu) L.fugiu = true;            // sem StageScene (fase de teste): marca aqui
    this.sf?.destruir(); this.sf = null;
    limparAviso(L);
    L.destruir();   // sprite, sombra e entidades somem (a fase usa `fugiu` para fechar a onda)
  }
}
