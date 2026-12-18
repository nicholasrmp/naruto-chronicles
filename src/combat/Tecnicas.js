// FRENTE PERSONAGENS (Frente 4) — técnicas da Sakura (Lote 14, docs/SPEC_sakura_moveset.md): armadilha, Kai, pétalas, esquiva e aura.
// Funções pequenas chamadas por Lutador.js; os campos de golpe estão em docs/CONTRATOS.md §1.2 (Lote 14).
import { PROF, QPS } from '../core/constantes.js';
import { Projetil } from './Projetil.js';
import { NEGATIVOS } from './Status.js';
import { novoEvento, resistirAtordoamento, temFirmeza } from './Acertos.js';
import { tocarFx, temFx, animFx, tocarFolha, fxSegurado } from './efeitos.js';
import { acertarFio, desenharFio } from './TecnicasKin.js';

const ARMADILHA = { raio: 6, gatilho: 22, duracao: 12, max: 3, frente: 40 };

// `armadilha: { raio, gatilho, duracao, max, frente, explode }`: tag explosiva parada no chão (Projetil sem velocidade).
// Explode quando um inimigo entra no raio `gatilho`; some em fumaça (sem explodir) ao fim de `duracao` s ou quando passa de `max` por dona.
export class Armadilha extends Projetil {
  constructor(dono, golpe, cfg) {
    super(dono, golpe, cfg);
    const a = { ...ARMADILHA, ...golpe.armadilha };
    this.armadilha = true;
    this.entidade = true;                      // limparCombate (morte, fim da fase, troca) a destrói sem explodir
    this.gatilho = a.gatilho;
    this.acerto = a.acerto ?? null;            // Kin (Lote 18): armadilha de fio, o 1º que dispara leva este acerto em vez da explosão
    this.fio = a.forma === 'fio';
    this.q = Math.round(a.duracao * QPS);
    // `faixa: { largura (250), profundidade (24) }` (Chão Congelado da Haku, 2026-12-12): em vez de um ponto, o chão de x até x + largura à frente;
    // cada inimigo que pisar leva o `acerto` uma vez e a faixa continua até a duração acabar
    if (a.faixa) { this.faixa = { largura: 250, profundidade: 24, ...a.faixa }; this.ladoFaixa = dono.olhar || 1; this.atingidos = new Set(); }
  }

  // tag de papel com ponto vermelho (provisório, em código); com `armadilha.sprite` (2026-12-07, Makibishi do Mizuki) a folha cai no chão
  // (âncora na base), toca uma vez, fica no último quadro e pisca nos 2 últimos segundos.
  criarDesenho() {
    const k = this.golpe.armadilha?.sprite, s = this.scene;
    if (!k || !temFx(s, k)) { this.obj = s.add.graphics(); return; }
    this.folha = true;
    const ox = this.golpe.armadilha?.faixa?.origemX ?? 0;   // faixa: a folha nasce na dona e se espalha para a frente (`origemX`: onde fica a ponta fixa no quadro; chao_congelado 0.09)
    const fx0 = this.golpe.armadilha?.faixa ? (this.dono.olhar < 0 ? 1 - ox : ox) : 0.5;
    this.obj = s.add.sprite(Math.round(this.x), Math.round(this.y), k).setOrigin(fx0, 1).setFlipX(this.dono.olhar < 0);
    const laco = !!this.golpe.armadilha?.laco;   // `armadilha.laco` (2026-12-12, etiqueta explosiva chiando): a folha repete enquanto a armadilha existe
    if (animFx(s, k, { laco })) tocarFolha(this.obj, k, { laco });
  }

  dispara(a) {
    if (!a.vivo || a.removido || !a.status || a === this.dono || a.equipe === this.dono.equipe) return false;
    if ((a.z ?? 0) > 30) return false;
    if (a.invencivel > 0 || ['caido', 'levantando', 'ko'].includes(a.estado)) return false;   // caído em cima da tag não a gasta à toa
    if (this.faixa) { const d = (a.x - this.x) * this.ladoFaixa; return d >= -10 && d <= this.faixa.largura + 10 && Math.abs(a.y - this.y) <= this.faixa.profundidade; }
    return Math.hypot(a.x - this.x, (a.y - this.y) * 2.2) <= this.gatilho;
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    this.q -= dt * QPS;
    if (this.q <= 0) { this.remover(); return; }
    if (this.faixa && this.acerto) {   // faixa: todo inimigo que pisar leva o acerto uma vez; ela fica
      for (const a of alvos) if (!this.atingidos.has(a) && this.dispara(a) && acertarFio(this, a)) this.atingidos.add(a);
    } else if (this.acerto) {   // fio: só o 1º que levar o acerto o gasta; quem não levar (kawarimi/invencível por dentro) não trava os outros
      for (const a of alvos) if (this.dispara(a) && acertarFio(this, a)) { this.destruir(); return; }
    } else {
      const alvo = alvos.find((a) => this.dispara(a));
      if (alvo) { this.explodir(alvos, alvo); this.destruir(); return; }
    }
    this.desenhar();
  }

  remover() {
    if (!this.faixa) this.dono.fumaca(this.x, this.y - 6, { escala: 0.5 });
    this.destruir();
  }

  desenhar() {
    if (this.fio) { desenharFio(this); return; }
    if (this.folha) {
      this.obj.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y - 0.5);
      this.obj.setAlpha(this.q < 2 * QPS && Math.floor(this.q / 5) % 2 ? 0.35 : 1);
      return;
    }
    const g = this.obj.clear().setDepth(PROF.LUTADORES + this.y - 0.5);
    const x = Math.round(this.x), y = Math.round(this.y);
    if (this.faixa) {   // sem a folha: faixa de gelo provisória em código
      const w = this.faixa.largura, x0 = this.ladoFaixa > 0 ? x : x - w, a = this.q < 2 * QPS && Math.floor(this.q / 5) % 2 ? 0.25 : 0.55;
      g.fillStyle(0xbfe8ff, a).fillEllipse(x0 + w / 2, y, w, this.faixa.profundidade);
      g.lineStyle(1, 0xffffff, a).strokeEllipse(x0 + w / 2, y, w, this.faixa.profundidade);
      return;
    }
    g.fillStyle(0x000000, 0.25).fillEllipse(x, y + 1, 14, 5);
    g.fillStyle(0xf2ecd8, 1).fillRect(x - 4, y - 8, 8, 9);
    g.lineStyle(1, 0x3b2a1a, 1).strokeRect(x - 4, y - 8, 8, 9);
    g.fillStyle(0x2a2a2a, 1).fillRect(x - 2, y - 7, 4, 1).fillRect(x - 2, y - 1, 4, 1);
    const ritmo = this.q < 2 * QPS ? 5 : 12;   // pisca mais rápido nos 2 últimos segundos
    g.fillStyle(Math.floor(this.q / ritmo) % 2 ? 0x7a1010 : 0xff2a1a, 1).fillRect(x - 1, y - 5, 3, 3);
  }
}

export function armarArmadilha(L, g) {
  const a = { ...ARMADILHA, ...g.armadilha };
  const n = Math.max(1, a.quantidade ?? 1), vivas = L.projeteis.filter((p) => p.armadilha && p.vivo);
  for (let i = 0; i < vivas.length + n - a.max; i++) vivas[i].remover();   // a mais antiga some em fumaça, sem explodir
  const [lo, hi] = L.limitesX(), ch = L.scene.chao;
  // `quantidade` + `espalha: { x, y }` (Makibishi, 2026-12-12): várias de uma vez, a cada `x` px à frente, alternando `y` px para o fundo/frente
  for (let i = 0; i < n; i++) {
    const golpe = { ...g, evento: novoEvento(), explode: a.explode, projetil: { forma: 'tag', velocidade: 0, alcance: 0, raio: a.raio } };
    const x = Math.min(hi, Math.max(lo, L.x + L.olhar * (a.frente + i * (a.espalha?.x ?? 0))));
    let y = L.y + [0, -1, 1][i % 3] * (a.espalha?.y ?? 0);
    if (ch) y = Math.min(ch.yMax, Math.max(ch.yMin, y));
    L.projeteis.push(new Armadilha(L, golpe, { x, y, z: L.z, vx: 0, vy: 0 }));
  }
}

// ---------- Kai ----------
export function aliadosDe(L) {
  const s = L.scene, todos = [L, ...(s.jogadores || []), ...(s.parceiros || []).map((p) => p.L)];
  return [...new Set(todos)].filter((a) => a?.status && a.equipe === L.equipe);
}

const emCarga = (a) => a.estado === 'carregar' || !!a.cargaAtiva || !!a.corridaAtiva;

// Corta a concentração: chefe só perde a carga; os demais ainda ficam atordoados (`atordoamento`, 20 quadros).
function cortarCarga(a, k) {
  a.golpe = null;
  if (a.chefe || temFirmeza(a) || a.modos?.campo?.('armadura')) { a.mudar('parado'); return; }   // firmeza/armadura: só perde a carga
  a.mudar('dano');
  a.atordoado = resistirAtordoamento(a, k.atordoamento);
}

// `kai: { raio (160), interrompe (true), atordoamento (20) }`: tira os status negativos da dona e dos aliados no raio e corta a carga dos inimigos.
export function aplicarKai(L, g) {
  const k = { raio: 160, interrompe: true, atordoamento: 20, ...g.kai };
  const perto = (a) => a.vivo && !a.removido && Math.hypot(a.x - L.x, (a.y - L.y) * 2.2) <= k.raio;
  for (const a of aliadosDe(L)) if (a === L || perto(a)) a.status.limpar(NEGATIVOS);
  if (k.interrompe) {
    for (const a of L.alvosCache) {
      if (a.status && a.equipe !== L.equipe && perto(a) && emCarga(a)) cortarCarga(a, k);
    }
  }
  anelKai(L, k.raio);
}

// Anel branco expandindo no chão (provisório em código; folha `fx:kai` quando existir).
function anelKai(L, raio) {
  const s = L.scene, x = Math.round(L.x), y = Math.round(L.y - 6);
  if (tocarFx(s, 'fx:kai', x, L.y, { ancora: 'base' })) return;
  const g = s.add.graphics().setDepth(PROF.EFEITOS);
  s.tweens.addCounter({
    from: 0, to: 1, duration: 320,
    onUpdate: (t) => {
      const v = t.getValue(), r = 8 + (raio - 8) * v;
      g.clear().lineStyle(3, 0xffffff, 1 - v).strokeEllipse(x, y, r * 2, r * 0.9);
      g.lineStyle(1, 0xbfe8ff, 1 - v).strokeEllipse(x, y, r * 1.7, r * 0.77);
    },
    onComplete: () => g.destroy(),
  });
}

// ---------- Ilusão de Pétalas ----------
// `petalas: { quadros (40), quantidade (16) }`: pétalas rosa caindo sobre a área do golpe (provisório em código; folha `fx:petalas`).
export function soltarPetalas(L, g) {
  const s = L.scene, c = g.caixa || { x: -20, largura: 160 }, p = g.petalas;
  const xa = L.x + L.olhar * c.x, xb = xa + L.olhar * c.largura, x0 = Math.min(xa, xb), larg = Math.abs(xb - xa);
  const dur = Math.round((p.quadros ?? 40) / QPS * 1000);
  // `petalas.laco` (2026-12-12, "muito rápido, o efeito também"): a folha repete por `quadros` e some num fade
  if (p.laco && s.textures.exists('fx:petalas')) {
    const t0 = s.time.now, larguraFolha = 160;
    fxSegurado(s, 'fx:petalas', x0 + larg / 2, L.y, { ancora: 'base', segura: 'tudo', fecha: false, soltar: () => s.time.now - t0 >= dur, escala: Math.max(1, larg / larguraFolha) });
    return;
  }
  if (tocarFx(s, 'fx:petalas', x0 + larg / 2, L.y, { ancora: 'base' })) return;
  for (let i = 0; i < (p.quantidade ?? 16); i++) {
    const x = x0 + larg * ((i * 0.618) % 1), topo = L.y - 80 - (i % 4) * 8;
    const pet = s.add.ellipse(Math.round(x), Math.round(topo), 4, 2, i % 2 ? 0xff9ec8 : 0xffd0e4).setDepth(PROF.EFEITOS);
    s.tweens.add({ targets: pet, y: L.y - (i % 3) * 5, x: x + (i % 2 ? 9 : -9), angle: 200, alpha: 0.2,
      duration: dur + (i % 5) * 30, delay: i * 10, ease: 'Sine.easeIn', onComplete: () => pet.destroy() });
  }
}

// ---------- Investida de Precisão ----------
// `invencivelAte: n` (quadros do golpe) e `deslizeInicial: { de?, ate, distancia, parar }`: o dono desliza `distancia` px à frente até o quadro `ate`,
// parando a `parar` px de um inimigo à frente (para a palma alcançar). Sem inimigo, anda tudo; errar não tem recuperação extra.
export function esquivarGolpe(L, g, dt) {
  if (g.invencivelAte != null && L.quadros < g.invencivelAte) L.invencivel = Math.max(L.invencivel, 1);
  const d = g.deslizeInicial;
  if (!d || L.quadros >= (d.ate ?? g.invencivelAte ?? 12) || L.quadros < (d.de ?? 0)) return;   // `de` (Investida do Quinto Portão): o deslize só começa nesse quadro
  // distância até o inimigo mais perto à frente: o passo não passa da parada (com deslize rápido, 50 px por tique, ele pulava por cima do alvo)
  const gap = L.alvosCache.reduce((m, a) => {
    const dx = (a.x - L.x) * L.olhar;
    return a.status && a.vivo && a.equipe !== L.equipe && dx > -6 && Math.abs(a.y - L.y) <= 18 ? Math.min(m, dx) : m;
  }, Infinity);
  const parar = d.parar ?? 26;
  if (gap <= parar) return;
  const [lo, hi] = L.limitesX(), passo = Math.min(gap - parar, d.distancia / ((d.ate ?? 12) - (d.de ?? 0)) * dt * QPS * (L.def.buffs?.velAtaque ?? 1));
  L.x = Math.min(hi, Math.max(lo, L.x + L.olhar * passo));
}

// ---------- Controle Perfeito ----------
// Aura discreta (provisória, em código): poucas faíscas rosa subindo em volta do corpo.
export function auraControle(g, L, cx, pe) {
  const alt = L.def.desenho?.alturaCabeca ?? 92;
  // rodada 3 (2026-12-12: "deixar a aura rosa visível"): halo rosa pulsando em volta do corpo + 12 fagulhas subindo (eram 5 pontos de 2 px)
  const pulso = 0.5 + 0.5 * Math.sin(L.relogio * 0.12);
  g.fillStyle(0xff8fbf, 0.10 + 0.06 * pulso).fillEllipse(cx, pe - alt * 0.5, 46 + 6 * pulso, alt + 14);
  g.lineStyle(1, 0xffb6d5, 0.35 + 0.25 * pulso).strokeEllipse(cx, pe - alt * 0.5, 50 + 6 * pulso, alt + 18);
  for (let i = 0; i < 12; i++) {
    const ciclo = 40 + i * 7, t = ((L.relogio + i * 13) % ciclo) / ciclo;
    const x = cx + Math.round(Math.sin(i * 2.4 + L.relogio * 0.05) * 18), y = pe - 6 - Math.round(t * alt * 1.1);
    g.fillStyle(i % 3 ? 0xff8fbf : 0xffe0ee, 0.9 * (1 - t)).fillRect(x, y, 3, 3);
  }
}
