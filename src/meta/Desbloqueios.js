// FRENTE INTERFACE (meta) — ranks, recompensas e desafios secretos.
// Desafios ficam em data/desafios.json. Condições suportadas (todas precisam valer):
//   fase: "<id>" | "qualquer"     personagem: "<id>"     vitoria: true
//   semDano: true                 semJutsu: true          rankMinimo: "S"|"A"|"B"
//   tempoMaximo: <segundos>       maiorComboMinimo: <n>
//   totalInimigos: <n> (acumulado no save)     todasFasesRank: "S"
//   fasesConcluidas: <n> (acumulado)   danoMaximo: <n> (dano recebido <= n)
//   inimigosMinimo: <n> (inimigos derrotados NESTA missão)   todasFasesRank vale por fase (A ou S)
import { Save } from './Save.js';
import { Dados } from '../core/Dados.js';

const ORDEM = ['C', 'B', 'A', 'S'];

// Regra do rank (GDD §4): 4 pontos possíveis. S>=4, A=3, B=2, C<2.
export function calcularRankDetalhado(fase, est) {
  const par = fase.tempoPar || 180;
  const dano = est.danoRecebido === 0 ? 2 : est.danoRecebido < est.vidaMax * 0.3 ? 1 : 0;
  const tempo = est.tempo <= par ? 1 : 0;
  const combo = est.maiorCombo >= 10 ? 1 : 0;
  const pontos = dano + tempo + combo;
  return {
    rank: pontos >= 4 ? 'S' : pontos >= 3 ? 'A' : pontos >= 2 ? 'B' : 'C',
    pontos,
    itens: [
      { rotulo: 'Dano recebido', ok: dano > 0, pontos: dano, maximo: 2 },
      { rotulo: 'Tempo', ok: tempo > 0, pontos: tempo, maximo: 1 },
      { rotulo: 'Combo 10+', ok: combo > 0, pontos: combo, maximo: 1 },
    ],
  };
}

export function calcularRank(fase, est) { return calcularRankDetalhado(fase, est).rank; }

const MULT_RANK = { S: 2, A: 1.5, B: 1.2, C: 1 };

export function calcularRyoDetalhado(fase, rank, primeiraVez) {
  const base = fase.recompensa?.ryo ?? 100;
  const mult = MULT_RANK[rank] ?? 1;
  const porRank = Math.round(base * mult);
  const bonus = primeiraVez ? fase.recompensa?.bonusPrimeiraVez ?? 0 : 0;
  return { base, mult, porRank, bonus, total: porRank + bonus };
}

export function calcularRyo(fase, rank, primeiraVez) { return calcularRyoDetalhado(fase, rank, primeiraVez).total; }

// { atual, alvo } para desafios de contagem acumulada; null para os demais.
export function progressoDesafio(scene, desafio) {
  const c = desafio.condicao || {};
  const t = Save.dados.totais;
  if (c.totalInimigos) return { atual: Math.min(t.inimigos, c.totalInimigos), alvo: c.totalInimigos };
  if (c.fasesConcluidas) return { atual: Math.min(t.fasesConcluidas, c.fasesConcluidas), alvo: c.fasesConcluidas };
  if (c.todasFasesRank) {
    const ids = Dados.fasesIds(scene);
    const min = ORDEM.indexOf(c.todasFasesRank);
    const atual = ids.filter((id) => ORDEM.indexOf(Save.dados.fases[id]?.melhorRank ?? 'X') >= min).length;
    return { atual, alvo: ids.length };
  }
  return null;
}

// Na Loja, um ninja só pode ser comprado depois de vencida a missão de `desbloqueio.requisito.fase`.
export const disponivelNaLoja = (p) => p.desbloqueio?.tipo === 'ryo'
  && (!p.desbloqueio.requisito?.fase || Save.faseConcluida(p.desbloqueio.requisito.fase));

// Nome da missão que ainda falta vencer para ele aparecer à venda, ou null.
export function faseQueFalta(scene, p) {
  const id = p.desbloqueio?.requisito?.fase;
  if (!id || Save.faseConcluida(id)) return null;
  return Dados.fasesIds(scene).includes(id) ? Dados.fase(scene, id).nome : 'uma missão que ainda vem aí';
}

// Posição da missão do `requisito` na história (sem requisito: antes de tudo; missão que ainda não existe: por último).
export function ordemNaHistoria(scene, p) {
  const id = p.desbloqueio?.requisito?.fase;
  if (!id) return -1;
  const k = Dados.fasesIds(scene).indexOf(id);
  return k < 0 ? 999 : k;
}

// Ninjas que passam a ser vendidos quando a missão `faseId` é vencida.
export const novosNaLoja = (scene, faseId) => Dados.roster(scene)
  .filter((p) => p.desbloqueio?.tipo === 'ryo' && p.desbloqueio.requisito?.fase === faseId && !Save.estaLiberado(p));

// Texto curto com o próximo passo na Loja (o ninja à venda mais barato, ou a missão que abre novos), ou null.
export function proximoObjetivo(scene) {
  const faltam = Dados.roster(scene).filter((p) => p.desbloqueio?.tipo === 'ryo' && !Save.estaLiberado(p));
  const loja = faltam.filter(disponivelNaLoja).sort((a, b) => a.desbloqueio.preco - b.desbloqueio.preco)[0];
  if (!loja) {
    const prox = faltam.sort((a, b) => ordemNaHistoria(scene, a) - ordemNaHistoria(scene, b))[0];
    return prox ? `Vença ${faseQueFalta(scene, prox)} para abrir novos ninjas na Loja` : null;
  }
  const falta = loja.desbloqueio.preco - Save.ryo;
  let nome = loja.id;
  try { nome = Dados.personagem(scene, loja.id).nome || nome; } catch (e) { /* mantém o id */ }
  return falta > 0 ? `Faltam ${falta.toLocaleString('pt-BR')} Ryō para liberar ${nome}` : `${nome} está disponível na Loja!`;
}

function cumpre(c, ctx, scene) {
  const { faseId, personagem, est, rank } = ctx;
  if (c.fase && c.fase !== 'qualquer' && c.fase !== faseId) return false;
  if (c.personagem && c.personagem !== personagem) return false;
  if (c.vitoria && !est.vitoria) return false;
  if (c.semDano && est.danoRecebido > 0) return false;
  if (c.semJutsu && est.jutsusUsados > 0) return false;
  if (c.rankMinimo && ORDEM.indexOf(rank) < ORDEM.indexOf(c.rankMinimo)) return false;
  if (c.tempoMaximo && est.tempo > c.tempoMaximo) return false;
  if (c.danoMaximo !== undefined && est.danoRecebido > c.danoMaximo) return false;
  if (c.inimigosMinimo && est.inimigos < c.inimigosMinimo) return false;
  if (c.maiorComboMinimo && est.maiorCombo < c.maiorComboMinimo) return false;
  if (c.totalInimigos && Save.dados.totais.inimigos < c.totalInimigos) return false;
  if (c.fasesConcluidas && Save.dados.totais.fasesConcluidas < c.fasesConcluidas) return false;
  if (c.todasFasesRank) {
    const ok = Dados.fasesIds(scene).every((id) => ORDEM.indexOf(Save.dados.fases[id]?.melhorRank ?? 'X') >= ORDEM.indexOf(c.todasFasesRank));
    if (!ok) return false;
  }
  return true;
}

// Retorna a lista de desafios cumpridos AGORA (e libera o personagem de cada um).
export function avaliarDesafios(scene, ctx) {
  const feitos = [];
  for (const d of Dados.desafios(scene)) {
    if (Save.desafioFeito(d.id)) continue;
    if (!cumpre(d.condicao, ctx, scene)) continue;
    Save.marcarDesafio(d.id);
    if (d.recompensa?.personagem) Save.liberar(d.recompensa.personagem);
    if (d.recompensa?.ryo) Save.ganharRyo(d.recompensa.ryo);
    if (d.recompensa?.transformacao) Save.liberar(d.recompensa.transformacao);   // Frente 1: forma secreta (Lutador.formaLiberada)
    feitos.push(d);
  }
  return feitos;
}
