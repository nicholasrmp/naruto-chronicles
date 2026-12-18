// Bateria: Gōzu e Meizu jogáveis (`irmaos_nevoa`, Frente 4, 2026-12-12).
//   await fetch('/tools/testes/irmaos_nevoa.js').then(r=>r.text()).then(eval); await testarIrmaosNevoa()
// Também deixa prontos para fotos: window.IN = { S, L, B, passo, base, poe, alvo, prep, medir, tela }.
window.testarIrmaosNevoa = async () => {
  const NCT = window.NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('irmaos_nevoa', 'irmaos_nevoa');
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: 'campo_treinamento', personagens: ['irmaos_nevoa'] });
  for (let m = 0; m < 80; m++) { const s0 = g.scene.getScene('Stage'); if (s0.sys.isActive() && s0.jogadores?.[0]?.def?.id === 'irmaos_nevoa' && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5);
  const S = g.scene.getScene('Stage'), L = S.jogadores[0], C = S.controles[0], B = S.parceiros?.[0]?.L;
  let m0 = 0; while (!S.inimigos.some((e) => e.vivo) && m0 < 600) { C.k.direita.isDown = true; passo(1); m0++; }
  C.k.direita.isDown = false; S.ias.length = 0; passo(20);
  const DD = await import('/src/combat/DuplaDemonio.js');
  const alvo = () => S.inimigos.find((e) => e.vivo);
  const prep = () => {
    L.rotDupla?.encerrar(); L.rotDupla = null; L.modos.secs.slice().forEach((e) => L.modos.encerrarSec?.(e, 'fim'));
    for (const X of [L, B]) { X.golpe = null; X.z = 0; X.vz = 0; if (X.estado !== 'parado') X.mudar('parado'); X.invencivel = 0; X.afundar = 0; }
    L.vida = L.vidaMax; L.chakra = L.chakraMax; L.modos.recargas.clear(); S.ias.length = 0;
  };
  const base = () => { prep(); L.x = 330; L.y = 285; L.olhar = 1; B.x = L.x - 44; B.y = L.y + 14; B.olhar = 1; S.inimigos.forEach((e) => { if (e.vivo) poe(e, 2000); }); passo(20); };
  const poe = (a, dx, dy = 0) => { if (a.estado !== 'parado') a.mudar('parado'); a.x = L.x + dx; a.y = L.y + dy; a.z = 0; a.vz = 0; a.vida = a.vidaMax = 99999; a.invencivel = 0; a.status?.limpar?.(); };
  // roda um golpe (ou o secreto) e devolve as fases do roteiro, a duração e os acertos no alvo
  const medir = (cmd, dx, dy = 0, n = 260, sec = false) => {
    base(); const a = alvo(); poe(a, dx, dy);
    const danos = [], orig = a.receberGolpe.bind(a);
    a.receberGolpe = (at, gg, ...r) => { const res = orig(at, gg, ...r); danos.push({ dano: gg.dano, por: at === L ? 'G' : at === B ? 'M' : '?', res, so: !!gg.soStatus, status: gg.status }); return res; };
    const ch0 = L.chakra, ok = sec ? L.modos.ativar('retalhamento') : L.usarGolpe(cmd), gasto = ch0 - L.chakra;
    const fases = []; let dur = 0, inv = true, escuro = false, nevoa = false;
    for (let i = 0; i < n; i++) {
      passo(1); const r = L.rotDupla;
      if (r) { dur = i + 1; if (fases[fases.length - 1] !== r.fase) fases.push(r.fase); if (!(L.invencivel > 0 && B.invencivel > 0)) inv = false; escuro ||= !!L.escuroCena?.alpha; nevoa ||= !!L.nevoa; }
    }
    a.receberGolpe = orig;
    return { ok, gasto, fases, dur, danos, inv, escuro, nevoa, a, fim: { L: L.estado, B: B.estado, rot: L.rotDupla, escuroDepois: !!L.escuroCena } };
  };
  window.IN = { S, L, B, C, DD, passo, base, poe, alvo, prep, medir };

  const R = []; const ok = (n, c, info = '') => R.push({ n, ok: !!c, info: typeof info === 'string' ? info : JSON.stringify(info) });
  try {
    // dados
    ok('ficha: irmaos_nevoa com Meizu parceiro', L.def.id === 'irmaos_nevoa' && B?.def.id === 'irmao_demonio_meizu', [L.def.id, B?.def.id]);
    ok('vida e chakra divididos (GrupoVida)', L.grupoVida && L.grupoVida === B.grupoVida && L.vidaMax === 1100, [L.vidaMax, L.chakraMax]);
    for (const k of ['ataque1', 'ataque2', 'ataque3', 'corrida', 'aereo', 'jutsu', 'jutsu_salto', 'especial', 'sequencia', 'sequencia_baixo', 'sequencia_cima']) ok(`golpe ${k}`, !!L.def.golpes[k]);
    ok('secreto retalhamento (baixo, cima, jutsu)', L.def.secretos?.retalhamento?.passos?.join() === 'baixo,cima,jutsu');
    // combo: o Meizu entra no ataque2 e no ataque3
    for (const k of ['ataque2', 'ataque3']) {
      base(); const a = alvo(); poe(a, 40); const v0 = a.vida; let porM = 0; const orig = a.receberGolpe.bind(a);
      a.receberGolpe = (at, gg, ...r) => { if (at === B) porM++; return orig(at, gg, ...r); };
      L.usarGolpe(k); passo(40); a.receberGolpe = orig;
      ok(`${k}: Gōzu e Meizu acertam`, porM >= 1 && v0 - a.vida > (L.def.golpes[k].dano), { porM, dano: v0 - a.vida });
    }
    // especial: veneno
    { base(); const a = alvo(); poe(a, 40); L.usarGolpe('especial'); passo(30); ok('especial: Garras Envenenadas envenenam', !!a.status?.get?.('veneno') || a.status?.tem?.('veneno'), a.status?.lista?.map?.((s) => s.tipo)); }
    // jutsu: poça e salto
    { base(); const a = alvo(); poe(a, 170); const v0 = a.vida; L.usarGolpe('jutsu'); let sumiu = false; for (let i = 0; i < 110; i++) { passo(1); if (L.afundar >= 1) sumiu = true; }
      ok('jutsu: afunda, poça vai até o alvo e o salto acerta', sumiu && v0 - a.vida >= 50, { sumiu, dano: v0 - a.vida, dx: Math.round(L.x - a.x) }); }
    // em dupla
    const d1 = medir('sequencia', 120);
    ok('D1 Corrente Retalhadora: prende e 3 puxões', d1.ok && d1.fases.join() === 'corre,puxa' && d1.danos.filter((d) => !d.so).length === 3 && d1.danos.some((d) => d.por === 'M'), { f: d1.fases, n: d1.danos.length });
    ok('D1: custo 30, dano × 2,2', d1.gasto === 30 && d1.danos.filter((d) => !d.so).every((d) => d.dano === Math.round(12 * 2.2)), d1.danos.map((d) => d.dano));
    const d2 = medir('sequencia_baixo', 140, -10);
    ok('D2 Varredura: abre, corre e derruba', d2.ok && d2.fases.join() === 'abre,corre' && d2.danos.length === 1 && d2.danos[0].dano === Math.round(28 * 2.2), d2.danos.map((d) => d.dano));
    const d3 = medir('sequencia_cima', 100);
    ok('D3 Dança: fases completas, 6 + fecho com veneno ×2', d3.ok && d3.fases.join() === 'afunda,pocas,salto,orbita,fecho' && d3.danos.filter((d) => !d.so).length === 7
      && d3.danos.at(-1).status?.length === 2, { f: d3.fases, n: d3.danos.length });
    ok('depois do golpe em dupla os dois voltam livres', !d3.fim.rot && d3.fim.L === 'parado' && ['parado', 'andar', 'correr'].includes(d3.fim.B), d3.fim);
    // recusas: sem alvo, Meizu caído
    { base(); const ch = L.chakra; const r = L.usarGolpe('sequencia'); ok('sem alvo por perto: não sai e não cobra', !r && L.chakra === ch && !L.rotDupla); }
    { base(); poe(alvo(), 100); B.mudar('caido'); const ch = L.chakra; const r = L.usarGolpe('sequencia'); ok('Meizu caído: golpe em dupla não sai', !r && L.chakra === ch); passo(120); }
    // interrupção: o Gōzu apanha no meio do D1 -> o roteiro acaba e o Meizu fica livre
    { base(); const a = alvo(); poe(a, 120); L.usarGolpe('sequencia'); passo(10); L.receberGolpe(a, { nome: 't', evento: Math.random(), dano: 5, empurrao: 2, pausa: 0 }); passo(3);
      ok('Gōzu interrompido: roteiro cancela', !L.rotDupla && B.estado !== 'golpe', [L.estado, B.estado]); passo(60); }
    // secreto
    const sx = medir(null, 120, 0, 260, true);
    ok('secreto: liga e cobra 60', sx.ok && sx.gasto === 60, sx.gasto);
    ok('secreto: fases afunda > poças > 3 travessias > tornado > fecho', sx.fases.join() === 'afunda,pocas,cruza,troca,cruza,troca,cruza,tornado,fecho', sx.fases);
    ok('secreto: ~3,4 s', sx.dur >= 190 && sx.dur <= 230, sx.dur);
    ok('secreto: os dois invencíveis o tempo todo', sx.inv);
    ok('secreto: névoa e escuro enquanto dura, somem depois', sx.escuro && sx.nevoa && (passo(40), !L.escuroCena), { e: sx.escuro, n: sx.nevoa });
    ok('secreto: preso, tornado e fecho com veneno ×2', sx.danos.length >= 6 && sx.danos.at(-1).dano >= 120 && sx.danos.at(-1).status?.length === 2, sx.danos.map((d) => d.dano));
    { base(); const es = S.inimigos.filter((e) => e.vivo); [[110, -30], [220, 30], [-80, 40]].forEach(([dx, dy], i) => es[i] && poe(es[i], dx, dy)); const v0 = es.map((e) => e.vida);
      L.modos.ativar('retalhamento'); passo(240);
      ok('secreto: pega vários inimigos na tela', es.filter((e, i) => e.vida < v0[i] - 100).length >= Math.min(3, es.length), es.map((e, i) => v0[i] - e.vida)); }
    ok('secreto: Meizu e presos voltam para baixo da névoa', !B.acimaNevoa && S.inimigos.every((e) => !e.acimaNevoa));
  } catch (e) { R.push({ n: 'EXCEÇÃO', ok: false, info: e.stack.slice(0, 400) }); }
  const falhas = R.filter((r) => !r.ok);
  return { total: R.length, passaram: R.length - falhas.length, falhas };
};
