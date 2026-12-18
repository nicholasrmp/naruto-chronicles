// FRENTE PERSONAGENS (Frente 4) — técnicas do Kabuto Yakushi (2026-12-14, DESIGN_v0.2 §4.20; arte da Frente 1, nota kabuto_arte_para_frente4.md).
// Campos:
// - golpe `shosen: { cura 0.12, raio 130, fx "fx:kabuto_cura_chao" }` (CK): no tique `inicio` cura o dono e os aliados vivos a até `raio` px
//   (fração da vida máx. de cada um) e toca o círculo de cura no chão sob cada curado.
// - amplificação `bisturiMao: { chave "fx:kabuto_bisturi", origemX 0.37, desdeQuadro 5 }` (I+O): brilho em laço envolvendo a mão (`def.maos`) enquanto o modo durar; na tira `jutsu` (ativação) só a partir do quadro `desdeQuadro`;
//   `fxAcertoBasicos: "kabuto_corte"`: os básicos (ataque1-3, corrida, aéreo) acertam com o corte do bisturi (Lutador.receberGolpe).
//   Buffs novos lidos em Lutador.calcularDano: `danoBasico` (básicos), `danoCorte` (golpe com `corte: true`), `penetracao` (fração da defesa ignorada).
// - passiva `regenRecente: { fracao 0.4, teto 0.12, espera 4, porSeg 0.03 }`: guarda `fracao` do dano levado (até `teto` da vida máx.) e, depois de
//   `espera` s sem levar dano, devolve essa reserva aos poucos (`porSeg` da vida máx. por segundo). Levar dano interrompe; KO zera.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, temFx } from './efeitos.js';
import { aliadosDe } from './Tecnicas.js';

export const BASICOS = new Set(['ataque1', 'ataque2', 'ataque3', 'corrida_ataque', 'aereo']);
export const temTecnicaKabuto = (g) => !!g.shosen;

export function tecnicaKabuto(L, g) {
  if (g.shosen) shosen(L, g.shosen);
}

function shosen(L, cfg) {
  const c = { cura: 0.12, raio: 130, fx: 'fx:kabuto_cura_chao', ...cfg };
  const todos = [L, ...aliadosDe(L), ...(L.equipe === 'inimigo' ? L.scene.inimigos || [] : [])];
  const feitos = new Set();
  for (const a of todos) {
    if (!a || feitos.has(a) || a.equipe !== L.equipe || !a.vivo || a.removido || a.vida <= 0 || !a.vidaMax) continue;
    if (a !== L && Math.hypot(a.x - L.x, (a.y - L.y) * 2) > c.raio) continue;
    feitos.add(a);
    a.vida = Math.min(a.vidaMax, a.vida + Math.round(a.vidaMax * c.cura));
    a.atualizarDesgaste?.(); a.emitirVida?.();
    tocarFx(L.scene, c.fx, a.x, a.y + 2, { ancora: 'base', depth: PROF.LUTADORES + a.y - 0.6 });
  }
}

// Bisturi de Chakra nas DUAS mãos (chamado por Lutador.desenharAura a cada quadro): um sprite em `def.maos`, outro em `def.maos2`
// (a outra mão; sem ponto nesse quadro, o 2º some). `L.bisturiSpr` / `L.bisturiSpr2`.
export function bisturiMao(L, yTela) {
  const b = L.modos?.campo?.('bisturiMao');
  const cedo = b?.desdeQuadro != null && /(^|_)jutsu$/.test(L.nomeTira?.() || '') && L.posTira?.() < b.desdeQuadro;   // ativação: só depois que as mãos se juntam
  const ver = b && !cedo && L.estado !== 'ko' && L.corpo?.visible !== false && temFx(L.scene, b.chave);
  const ox = b?.origemX ?? 0.1;
  const lado = (campo, tab, padrao) => {
    const p = ver ? (L.pontoTiraAtual?.(tab) || padrao) : null;
    if (!p) { if (L[campo]) { L[campo].destroy(); L[campo] = null; } return; }
    if (!L[campo]) L[campo] = tocarFx(L.scene, b.chave, L.x, yTela, { laco: true, som: false });
    L[campo]?.setFlipX(L.olhar < 0).setOrigin(L.olhar < 0 ? 1 - ox : ox, 0.5)
      .setPosition(Math.round(L.x + L.olhar * p[0]), Math.round(yTela - p[1])).setDepth(PROF.LUTADORES + L.y + 0.6);
  };
  lado('bisturiSpr', 'maos', b?.padrao || [14, 62]);
  lado('bisturiSpr2', 'maos2', null);
}

// Passiva: recupera parte do dano recente depois de alguns segundos sem levar golpe (chamado por Lutador.atualizar).
export function atualizarRegenKabuto(L, dt) {
  const c = { fracao: 0.4, teto: 0.12, espera: 4, porSeg: 0.03, ...L.defBase.passiva.regenRecente };
  if (L.vida <= 0) { L.regenRes = 0; L.regenUlt = 0; return; }
  if (L.regenUlt == null) L.regenUlt = L.vida;
  if (L.vida < L.regenUlt) {
    L.regenRes = Math.min(L.vidaMax * c.teto, (L.regenRes || 0) + (L.regenUlt - L.vida) * c.fracao);
    L.regenQuieto = 0;
  } else L.regenQuieto = (L.regenQuieto || 0) + dt * QPS;
  if (L.regenRes > 0 && L.regenQuieto >= c.espera * QPS) {
    L.regenAcum = (L.regenAcum || 0) + Math.min(L.regenRes, L.vidaMax * c.porSeg * dt);
    const n = Math.floor(L.regenAcum);
    if (n >= 1) {
      L.regenAcum -= n; L.regenRes = Math.max(0, L.regenRes - n);
      L.vida = Math.min(L.vidaMax, L.vida + n); L.atualizarDesgaste?.(); L.emitirVida?.();
    }
  }
  L.regenUlt = L.vida;
}
