// Frente 4 (2026-12-15): testes da Tayuya (docs/quarteto_som_kimimaro_golpes.md §4).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval); await fetch('/tools/testes/tayuya_moveset.js').then(r=>r.text()).then(eval); await testarTayuya()
window.testarTayuya = async () => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, r = o(at, g); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), golpe: g.nome, derruba: !!g.derruba }); return r; }; };
  await prepFotos('tayuya');
  const A = alvo(); registrar(A);
  const outros = S.inimigos.filter((a) => a.vivo && a !== A);
  outros.forEach((a, i) => { a.vida = a.vidaMax = 99999; a.x = L.x + 900 + i * 40; a.mudar?.('parado'); });
  const cheio = () => { L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); };
  const limpaA = () => { A.status?.limpar?.(); A.status.imune.clear(); A.status.imuneControle = 0; };
  const D = (l) => l.map((x) => x.dano + (x.derruba ? 'D' : '')).join(',');
  const combo = (max = 300) => {
    const tiras = []; L.usarGolpe('ataque1');
    for (let i = 0; i < max; i++) {
      passo(1);
      if (L.estado === 'golpe' && !tiras.includes(L.nomeTira())) tiras.push(L.nomeTira());
      if (L.estado === 'golpe' && L.golpe?.proximo) L.filaAtaque = true;
      if (A.log.length && A.log.at(-1).derruba) break;
    }
    return tiras;
  };
  const dokis = () => L.projeteis.filter((p) => p.supremo === 'doki' && p.vivo);

  // T1: combo J de 3
  prep(); limpaA(); poe(A, 42); A.log = []; const t1 = combo();
  reg('T1 combo J de 3: flauta, chute, flautada que derruba', t1.length === 3 && A.log.length === 3 && A.log.at(-1).derruba, `${t1.join(',')} · ${D(A.log)}`);
  // T2: golpes de comando simples
  for (const [nome, dx, ticks, teste] of [
    ['corrida', 50, 50, (l) => l.some((x) => x.derruba)],
    ['sequencia_pulo', 120, 60, (l) => l.some((x) => x.derruba)],
  ]) {
    prep(); cheio(); limpaA(); poe(A, dx); A.log = []; L.usarGolpe(nome); for (let i = 0; i < ticks; i++) passo(1);
    reg(`T2 ${nome} a ${dx} px`, teste(A.log), D(A.log));
  }
  // T3: Melodia deixa tonto
  prep(); cheio(); limpaA(); poe(A, 170); A.log = []; L.usarGolpe('jutsu'); let tonto = false; for (let i = 0; i < 70; i++) { passo(1); if (A.status.tem('distracao')) tonto = true; }
  reg('T3 Melodia Demoníaca: onda acerta e deixa tonto', A.log.length >= 1 && !A.log[0].derruba && tonto, `${D(A.log)} · tonto ${tonto}`);
  // T4: Correntes prendem
  prep(); cheio(); limpaA(); poe(A, 180); A.log = []; L.usarGolpe('sequencia'); let preso = 0; for (let i = 0; i < 90; i++) { passo(1); if (A.status.tem('amarrado')) preso++; }
  reg('T4 Correntes de Som prendem o alvo a 180 px', A.log.length >= 1 && preso > 40, `${D(A.log)} · preso ${preso} q`);
  limpaA(); for (let i = 0; i < 80; i++) passo(1);
  // T5: CJ sobe e lança
  prep(); cheio(); limpaA(); poe(A, 25); A.log = []; L.usarGolpe('sequencia_cima'); let zmax = 0; for (let i = 0; i < 60; i++) { passo(1); zmax = Math.max(zmax, L.z); }
  reg('T5 Flautada aérea (rodada 6): o mortal está na tira (sem salto no golpe) e lança', L.nomeTira?.() !== undefined && zmax < 5 && A.log.some((x) => x.derruba), `z ${Math.round(zmax)} · ${D(A.log)}`);
  // T6: 3 Doki surgem, batem (o 3º golpe derruba) e somem
  prep(); cheio(); limpaA(); poe(A, 110); A.log = []; L.usarGolpe('especial'); let nD = 0;
  for (let i = 0; i < 200; i++) { passo(1); const d = dokis()[0]; if (d) nD = Math.max(nD, d.ogros.length); if (A.estado === 'caido' && i % 20 === 0) A.status?.limpar?.(); }
  const ac6 = A.log.length;
  reg('T6 Invocação: 3 Doki saem do chão e batem', nD === 3 && ac6 >= 3 && A.log.some((x) => x.derruba), `Doki ${nD} · ${D(A.log)}`);
  for (let i = 0; i < 260; i++) passo(1);
  reg('T6b os Doki afundam depois de ~5 s', dokis().length === 0, String(dokis().length));
  // T7: Doki pisão
  prep(); cheio(); limpaA(); poe(A, 70); A.log = []; L.usarGolpe('sequencia_baixo'); let nP = 0; for (let i = 0; i < 90; i++) { passo(1); nP = Math.max(nP, dokis()[0]?.ogros.length || 0); }
  reg('T7 Doki pisão: um Doki, uma pancada que derruba, e some', nP === 1 && A.log.length === 1 && A.log[0].derruba && dokis().length === 0, `Doki ${nP} · ${D(A.log)} · vivos ${dokis().length}`);
  // T8: secreto Vermes (escurece, prende, come vida e chakra, final derruba)
  prep(); cheio(); limpaA(); poe(A, 140); A.log = []; A.chakra = A.chakraMax ?? 100; const ch0 = A.chakra, v0 = A.vida; L.modos.usados?.clear?.(); const ok8 = L.modos.ativar('vermes'); let esc = false, presoV = 0;
  for (let i = 0; i < 220; i++) { passo(1); if (S.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.alpha > 0.3)) esc = true; if (A.status.tem('amarrado')) presoV++; }
  reg('T8 Vermes Espirituais: escurece, prende, come vida/chakra e derruba', ok8 && esc && presoV > 60 && A.chakra < ch0 && A.log.at(-1)?.derruba && v0 - A.vida > 120, `ok ${ok8} · escurece ${esc} · preso ${presoV} q · chakra ${Math.round(ch0)}→${Math.round(A.chakra)} · vida −${Math.round(v0 - A.vida)} · ${D(A.log)}`);
  // T9: Selo 2, combo 5
  prep(); cheio(); poe(A, 500); passo(30); L.vida = L.vidaMax * 0.25; L.modos.usados?.clear?.(); const okS = L.modos.ativar('selo2'); let tE = ''; for (let i = 0; i < 90; i++) { passo(1); if (i === 20) tE = L.nomeTira(); }
  prep(); limpaA(); poe(A, 42); A.log = []; const t9 = combo(360);
  reg('T9 Selo 2: entra pela tira transformar; combo J de 5 com selo2_c1..c5', okS && L.forma?.id === 'selo2' && tE === 'transformar' && t9.length === 5 && A.log.at(-1)?.derruba, `entrada ${tE} · ${t9.join(',')} · ${D(A.log)}`);
  // T10: Ilusão Harmônica
  prep(); cheio(); limpaA(); poe(A, 120); A.log = []; const v10 = A.vida; L.usarGolpe('especial'); let t10 = '', tonto10 = 0, esc10 = false;
  for (let i = 0; i < 200; i++) { passo(1); if (i === 10) t10 = L.nomeTira(); if (A.status.tem('distracao')) tonto10++; if (S.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.alpha > 0.3)) esc10 = true; }
  reg('T10 Ilusão Harmônica: escurece, deixa tonto com dano contínuo e derruba', t10 === 'selo2_ilusao' && esc10 && tonto10 > 100 && A.log.at(-1)?.derruba && v10 - A.vida > 80, `tira ${t10} · escurece ${esc10} · tonto ${tonto10} q · vida −${Math.round(v10 - A.vida)} · ${D(A.log)}`);
  // T11: tiras do Selo 2 nos comandos
  const tiras11 = {};
  for (const n of ['jutsu', 'sequencia', 'sequencia_baixo', 'sequencia_pulo']) { prep(); cheio(); limpaA(); poe(A, 200); L.usarGolpe(n); passo(8); tiras11[n] = L.nomeTira(); for (let i = 0; i < 120; i++) passo(1); limpaA(); }
  reg('T11 comandos do Selo 2 usam tiras selo2_*', Object.values(tiras11).every((t) => /^selo2_/.test(t)), JSON.stringify(tiras11));
  // T12: Dança dos Doki
  prep(); cheio(); limpaA(); poe(A, 150); A.log = []; const v12 = A.vida; L.modos.usados?.clear?.(); const ok12 = L.modos.ativar('danca'); let t12 = '';
  for (let i = 0; i < 230; i++) { passo(1); if (i === 10) t12 = L.nomeTira(); }
  reg('T12 Dança dos Doki: 3 pancadas, vermes e final que derruba', ok12 && t12 === 'selo2_secreto' && A.log.length >= 4 && A.log.at(-1).derruba && v12 - A.vida > 200, `ok ${ok12} · tira ${t12} · ${D(A.log)} · vida −${Math.round(v12 - A.vida)}`);
  const okR = L.modos.ativar('vermes'); reg('T13 no Selo 2 os Vermes (secreto 1) não saem', okR === false, String(okR));
  L.destransformar?.(); passo(40);
  return { resumo: `${res.filter((r) => r.ok).length}/${res.length}`, falhas: res.filter((r) => !r.ok), todos: res };
};
