// Técnicas do Rock Lee no Quinto Portão (Frente 4, 2026-12-08; pedido do usuário via Frente 1: "efeitos de teleporte igual ao anime,
// golpes com muito impacto e velocidade de movimento").
// - `surge` (golpe): no tique `quadro` do golpe o Lee some (folha `fxSaida`) e reaparece colado à frente (`lado: "frente"`) ou às costas
//   (`lado: "costas"`) do inimigo mais perto até `alcance` px, com a folha `fxChegada` e imagens residuais coloridas no caminho.
//   Sem alvo: anda `semAlvo` px à frente (0 = fica). Folhas que ainda não existem caem nas `reserva*`.
// - `shunshinModo(L)`: campo `shunshin` do modo (forma/secreto) troca o Shunshin comum (distância, custo, recarga, folhas, cores do rastro).
// - Exaustão (`exaustao` do secreto Juventude Sem Limites): `exaurir(L, ex)` e `exausto(L)`.
import { QPS, PROF } from '../core/constantes.js';
import { tocarFx, temFx } from './efeitos.js';

const inimigoVivo = (L, a) => a && a !== L && a.status && a.vivo && !a.removido && a.equipe !== L.equipe;
const SURGE = { quadro: 0, lado: 'frente', distancia: 30, alcance: 220, semAlvo: 0, profundidade: 40,
  fxSaida: 'fx:lee_teleporte_saida', reservaSaida: 'fx:poeira', fxChegada: 'fx:lee_teleporte_chegada', reservaChegada: 'fx:lee_poeira_carga',
  cores: ['#ff5a3a', '#3fdc5a'] };

const cor = (c) => (typeof c === 'number' ? c : parseInt(String(c).replace('#', ''), 16));

// Folha no chão (âncora base); sem a folha nem a reserva, nada.
export function fxNoChao(L, chave, reserva, x, y, escala) {
  const k = temFx(L.scene, chave) ? chave : reserva && temFx(L.scene, reserva) ? reserva : null;
  return k ? tocarFx(L.scene, k, x, y + 2, { ancora: 'base', depth: PROF.LUTADORES + y + 0.5, flipX: L.olhar < 0, escala }) : null;
}

// Inimigo mais perto à frente (ou dos dois lados com `qualquerLado`) até `alcance` px e `prof` px de profundidade.
function alvoSurge(L, s) {
  let melhor = null, dm = s.alcance;
  for (const a of L.alvosCache || []) {
    if (!inimigoVivo(L, a) || ['ko'].includes(a.estado) || Math.abs(a.y - L.y) > s.profundidade) continue;
    const dx = (a.x - L.x) * L.olhar;
    if (dx < -10 && !s.qualquerLado) continue;
    const d = Math.abs(a.x - L.x);
    if (d < dm) { dm = d; melhor = a; }
  }
  return melhor;
}

// Chamado em atualizarGolpe a cada tique; dispara uma vez no `quadro`.
export function atualizarSurge(L, g) {
  if (!g.surge || L.surgeFeito || L.quadros < (g.surge.quadro ?? 0)) return;
  L.surgeFeito = true;
  const s = { ...SURGE, ...(g.surge === true ? {} : g.surge) };
  const alvo = alvoSurge(L, s), [lo, hi] = L.limitesX(), ch = L.scene.chao;
  const x0 = L.x, y0 = L.y;
  let x1 = x0, y1 = y0, olhar = L.olhar;
  if (alvo) {
    const lado = s.lado === 'costas' ? Math.sign(alvo.x - L.x) || L.olhar : -(Math.sign(alvo.x - L.x) || L.olhar);   // costas: do outro lado do alvo
    x1 = Phaser.Math.Clamp(alvo.x + lado * s.distancia, lo, hi);
    y1 = ch ? Phaser.Math.Clamp(alvo.y, ch.yMin, ch.yMax) : alvo.y;
    olhar = Math.sign(alvo.x - x1) || L.olhar;
  } else if (s.semAlvo) x1 = Phaser.Math.Clamp(x0 + L.olhar * s.semAlvo, lo, hi);
  if (s.prende && alvo) prenderNaCadeia(alvo, s.prende);
  if (x1 === x0 && y1 === y0) return;
  fxNoChao(L, s.fxSaida, s.reservaSaida, x0, y0);
  rastroCores(L, x0, x1, y0, y1, s.cores);
  L.x = x1; L.y = y1; L.olhar = olhar;
  fxNoChao(L, s.fxChegada, s.reservaChegada, x1, y1);
  L.surgiuEm = { x: x1, y: y1, alvo };
  // `ultimoAcerto` (Explosão dos Portões): alvo que a explosão do grito não pegou leva direto o acerto final (o soco), não o parcial
  const na = g.acertos ?? 1;
  if (s.ultimoAcerto && alvo && na > 1 && !L.acertou?.has(alvo)) {
    L.acertou.add(alvo);
    (L.multiAcerto ??= new Map()).set(alvo, { n: na - 1, q: -Infinity });
  }
}

// `surge.prende` (elos do Juventude Sem Limites): o alvo que caiu no elo anterior é posto de pé, atordoado, para levar o próximo elo
// (sem isso ele ficava caído e os golpes passavam por cima). `prende` = quadros de atordoamento (true = 40). Chefe e KO não são presos.
function prenderNaCadeia(a, q) {
  if (a.chefe || !a.vivo || a.vida <= 0) return;
  if (['caido', 'levantando'].includes(a.estado) || a.estado === 'dano') {
    a.z = 0; a.vz = 0; a.lancado = null;
    a.mudar('dano');
    a.atordoado = Math.max(a.atordoado || 0, q === true ? 40 : q);
  }
}

// `escurece: { alpha (0.45), cor }` no golpe: o cenário escurece atrás dos lutadores enquanto durar a cadeia do mesmo secreto (ou o golpe).
export function escurecerCena(L, g) {
  if (!g.escurece || L.escuroCena?.active) return;
  const sc = L.scene, w = sc.scale.width, h = sc.scale.height, e = g.escurece === true ? {} : g.escurece;
  const r = sc.add.rectangle(0, 0, w, h, cor(e.cor ?? '#000000'), 1).setOrigin(0).setScrollFactor(0).setDepth(PROF.LUTADORES - 2).setAlpha(0);
  L.escuroCena = r;
  const id = g.secretoId, alvo = e.alpha ?? 0.45;
  const passo = () => {
    if (!r.active) { sc.events.off('update', passo); return; }
    const vivo = L.estado === 'golpe' && L.golpe && (id ? L.golpe.secretoId === id : L.golpe === g);
    r.setAlpha(vivo ? Math.min(alvo, r.alpha + 0.06) : r.alpha - 0.05);
    if (!vivo && r.alpha <= 0) { sc.events.off('update', passo); r.destroy(); if (L.escuroCena === r) L.escuroCena = null; }
  };
  sc.events.on('update', passo);
}

// Imagens residuais (silhuetas do quadro atual) com as cores alternadas no caminho de (x0,y0) a (x1,y1).
export function rastroCores(L, x0, x1, y0, y1, cores = SURGE.cores, n = 4) {
  const sc = L.scene, c = L.corpo;
  for (let i = 0; i < n; i++) {
    const k = i / n, x = Math.round(x0 + (x1 - x0) * k), y = Math.round(y0 + (y1 - y0) * k - L.z), tinta = cor(cores[i % cores.length]);
    const o = L.temSprite
      ? sc.add.sprite(x, y, c.texture.key, c.frame.name).setOrigin(c.originX, c.originY).setScale(c.scaleX, c.scaleY).setFlipX(c.flipX).setTintFill(tinta)
      : sc.add.rectangle(x, y, 22, 54, tinta).setOrigin(0.5, 1);
    o.setAlpha(0.55 - i * 0.1).setDepth(PROF.LUTADORES + Math.min(y0, y1) - 0.6);
    sc.tweens.add({ targets: o, alpha: 0, duration: 200 + i * 45, onComplete: () => o.destroy() });
  }
}

// Shunshin do modo: { distancia, custo, recarga, invencivel, fxSaida, fxChegada, reservaSaida, reservaChegada, cores } por cima do comum.
export function shunshinModo(L, base) {
  const m = L.modos?.campo?.('shunshin');
  return m ? { ...base, ...SURGE, ...m, modo: true } : base;
}

// ---------- Exaustão ----------
// `exaustao: { duracao (s, 5), anim ("p5_exausto"), movimento (0.5) }`: sem golpes nem Shunshin, anda devagar e sem correr, tira própria parado/andando.
export function exaurir(L, ex) {
  if (!ex) return;
  L.exaustao = { ...ex, ate: L.relogio + (ex.duracao ?? 5) * QPS };
}
export function exausto(L) {
  if (!L.exaustao) return null;
  if (L.relogio >= L.exaustao.ate || !L.vivo) { L.exaustao = null; return null; }
  return L.exaustao;
}
