// FRENTE PERSONAGENS (Frente 4) — técnicas do Dosu Kinuta (Lote 16, docs/SPEC_dosu_moveset.md): anel sonoro (visual provisório), explosão no alvo do
// último acerto do combo e a passiva Eco Residual (`passiva.statusFinalizador`). Funções pequenas chamadas por Lutador.js / Projetil.js;
// os campos novos estão em docs/CONTRATOS.md §1.2 (Lote 16).
import { PROF, QPS } from '../core/constantes.js';
import { subEvento } from './Acertos.js';
import { tocarFx } from './efeitos.js';

// ---------- Anel que expande (Ressonância Sonora, Ruptura Auditiva, Pulso, Estouro; no tique `inicio`) ----------
// `anel: { raio (80), quadros (22), ondas (1), chao (false) }`: círculo achatado em volta do dono que cresce e some. `ondas` > 1 repete a cada
// quadros/ondas (Pulso). `chao: true`: só uma elipse no chão (carga do secreto: nada de aura alta). Folha `fx:onda_som` quando existir.
export function desenharAnel(L, g) {
  if (g.anel.invisivel && g.anim && L.resolverAnim?.(g.anim)) return;   // `anel.invisivel`: a tira do golpe já desenha o anel; fica só a colisão
  const a = g.anel, s = L.scene, ondas = a.ondas ?? 1, dur = Math.round((a.quadros ?? 22) / QPS * 1000), raio = a.raio ?? 80;
  if (!a.chao && ondas === 1 && tocarFx(s, 'fx:onda_som', L.x, L.y, { ancora: 'base' })) return;
  const gr = s.add.graphics().setDepth(PROF.EFEITOS);
  s.tweens.addCounter({
    from: 0, to: 1, duration: dur,
    onUpdate: (t) => {
      if (!L.vivo || L.removido || !L.scene) { gr.clear(); return; }   // dono morreu/saiu no meio (Pulso): some na hora
      const v = t.getValue(), x = Math.round(L.x), y = Math.round(L.y - (a.chao ? 0 : 20));
      gr.clear();
      for (let k = 0; k < ondas; k++) {
        const f = v * ondas - k;                      // cada onda dura 1/ondas do total
        if (f < 0 || f > 1) continue;
        const r = raio * f, al = 1 - f;
        if (r < 2) continue;
        gr.lineStyle(2, 0xcfd8ff, al).strokeEllipse(x, y, r * 2, a.chao ? r * 0.7 : r * 1.1);
        gr.lineStyle(1, 0x7a6a55, al * 0.8).strokeEllipse(x, y, r * 1.7, a.chao ? r * 0.6 : r * 0.94);
      }
    },
    onComplete: () => gr.destroy(),
  });
}

// ---------- Explosão no alvo (último acerto do Combo Ressonância) ----------
// Golpe CORPO A CORPO com `explode: { raio, dano, empurrao }` (sem `projetil`): no último acerto, todo inimigo no raio em volta do alvo leva um acerto
// extra (sub-evento :x). O alvo principal, que já está no ar, leva só o dano (`noAr`, como o 2º golpe do Shishi Rendan): não é derrubado de novo.
export function explosaoNoAlvo(L, g, principal) {
  const e = g.explode, raio = e.raio ?? 40;
  const ge = { nome: `${g.nome}:explosao`, dano: e.dano ?? 20, tipoDano: g.tipoDano, derruba: true, noAr: true, empurrao: e.empurrao ?? 14, pausa: e.pausa ?? 4,
    atordoamento: 20, evento: g.evento != null ? subEvento(g, 'x').evento : undefined };
  const s = L.scene, cx = Math.round(principal.x), cy = Math.round(principal.y - (principal.z || 0) - 30);
  // `explode.fx` (folha no alvo, ex.: fx:dosu_impacto_som) e `explode.invisivel` (sem a bola provisória em código), 2026-12-11
  if (!(e.fx && tocarFx(s, e.fx, cx, cy, { depth: PROF.EFEITOS, flipX: L.olhar < 0 })) && !e.invisivel) {
    const c = s.add.circle(cx, cy, raio * 0.4, 0xcfd8ff, 0.8).setDepth(PROF.EFEITOS);
    s.tweens.add({ targets: c, scale: 2, alpha: 0, duration: 220, onComplete: () => c.destroy() });
  }
  for (const a of L.alvosCache || []) {
    if (a === L || !a.vivo || a.removido || a.equipe === L.equipe) continue;
    if (a !== principal && Math.hypot(a.x - principal.x, (a.y - principal.y) * 2.2) > raio) continue;
    const r = a.receberGolpe(L, ge);
    if (r && r !== 'kawarimi') a.aplicarPausa?.(ge.pausa);
  }
}

// ---------- Passiva: Eco Residual ----------
// `passiva.statusFinalizador: { tipo, duracao }`: acerto do dono que DERRUBA (último acerto de combo, projétil que derruba, estouro do secreto) aplica o
// status ao alvo (Lutador com `status`; chefe pela tabela de resistência). Golpe defendido, que não derruba ou que o alvo trocou por Kawarimi não conta.
export function finalizador(dono, alvo, g) {
  const f = dono.defBase?.passiva?.statusFinalizador;
  if (!f || !g?.derruba || !alvo?.status || alvo.ultimaDefesa || alvo.removido) return;
  alvo.status.aplicar(f.tipo, { duracao: f.duracao }, dono.indice ?? dono.equipe ?? null);
}

// ---------- Tempo entre acertos de `acertos` ----------
// `temposAcerto: [q0, q1, ...]` (quadros do golpe em que cada acerto cai, para a arte com contatos irregulares); sem ele vale `intervaloAcerto` (6).
// Devolve o intervalo entre o acerto n-1 e o n (n >= 1).
export function gapAcerto(g, n) {
  const t = g.temposAcerto;
  if (Array.isArray(t) && n >= 1 && t[n] != null && t[n - 1] != null) return t[n] - t[n - 1];
  return g.intervaloAcerto ?? 6;
}
