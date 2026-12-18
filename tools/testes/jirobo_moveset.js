// Frente 4 (2026-12-15): testes do Jirōbō (docs/quarteto_som_kimimaro_golpes.md §1).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval); await fetch('/tools/testes/jirobo_moveset.js').then(r=>r.text()).then(eval); await testarJirobo()
window.testarJirobo = async () => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, r = o(at, g); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), golpe: g.nome, derruba: !!g.derruba }); return r; }; };
  await prepFotos('jirobo');
  const A = alvo(); registrar(A);
  const outros = S.inimigos.filter((a) => a.vivo && a !== A);
  const longe = () => outros.forEach((a, i) => { a.vida = a.vidaMax = 99999; a.x = L.x + 900 + i * 40; a.mudar?.('parado'); });
  longe();
  const cheio = () => { L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); };
  const limpaA = () => { A.status?.limpar?.(); A.status.imune.clear(); A.status.imuneControle = 0; A.chakra = A.chakraMax ?? 100; };

  // T1: combo J de 3 (o último derruba)
  prep(); poe(A, 42); A.log = [];
  L.usarGolpe('ataque1'); for (let i = 0; i < 120; i++) { passo(1); if (L.estado === 'golpe' && L.golpe?.proximo && L.quadros > L.golpe.inicio) L.usarGolpe(L.golpe.proximo); if (A.log.length && A.log.at(-1).derruba) break; }
  reg('T1 combo J: palmada, ombrada, joelhada que derruba', A.log.length === 3 && A.log[2].derruba, A.log.map((x) => x.golpe + ':' + x.dano).join(' · '));
  // T2: corrida, Rakan Ken, Investida, Pisão, Lança de Terra
  for (const [nome, dx, ticks] of [['corrida', 50, 50], ['sequencia', 70, 60], ['sequencia_pulo', 140, 70], ['sequencia_baixo', 150, 70], ['sequencia_cima', 200, 90]]) {
    prep(); cheio(); limpaA(); poe(A, dx); A.log = []; L.usarGolpe(nome); for (let i = 0; i < ticks; i++) passo(1);
    reg(`T2 ${nome} a ${dx} px: acerta e derruba`, A.log.length >= 1 && A.log.some((x) => x.derruba), A.log.map((x) => x.dano).join(','));
  }
  // T3: Domo prende ~2 s, rouba chakra, desaba com dano
  prep(); cheio(); limpaA(); poe(A, 120); A.log = []; A.chakra = 100; const c0 = L.chakra = 40; L.usarGolpe('especial'); let preso = 0;
  for (let i = 0; i < 230; i++) { passo(1); if (A.status.tem('amarrado')) preso++; }   // rodada 2: cúpula maior, ~2,5 s
  reg('T3 Domo: prende ~2,5 s, rouba chakra e desaba com dano', preso >= 100 && A.chakra < 100 && A.log.length >= 1, `preso ${preso} q · chakra alvo ${Math.round(A.chakra)} · Jirōbō ${Math.round(c0)}→${Math.round(L.chakra)} · dano ${A.log.map((x) => x.dano)}`);
  // T4: Absorção: 4 acertos, cura o Jirōbō, rouba chakra, só o último derruba
  prep(); cheio(); limpaA(); poe(A, 30); A.log = []; A.chakra = 100; L.vida = L.vidaMax * 0.5; const v4 = L.vida; L.usarGolpe('jutsu'); for (let i = 0; i < 90; i++) passo(1);
  reg('T4 Absorção: 4 acertos, cura e drena, só o último derruba', A.log.length === 4 && A.log[3].derruba && !A.log[0].derruba && L.vida > v4 && A.chakra < 100, `${A.log.map((x) => x.dano + (x.derruba ? 'D' : ''))} · vida +${Math.round(L.vida - v4)} · chakra alvo ${Math.round(A.chakra)}`);
  // T5: secreto Muralha que Engole
  prep(); cheio(); limpaA(); poe(A, 160); A.log = []; L.vida = L.vidaMax * 0.6; const v5 = L.vida; L.modos.usados?.clear?.(); const ok5 = L.modos.ativar('muralha'); let esc = false;
  for (let i = 0; i < 110; i++) { passo(1); if (S.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.alpha > 0.3)) esc = true; }
  reg('T5 Muralha que Engole: escurece, esmaga, cura', ok5 && esc && A.log.length >= 1 && A.log[0].dano >= 60 && L.vida > v5, `ok ${ok5} · escurece ${esc} · dano ${A.log.map((x) => x.dano)} · vida +${Math.round(L.vida - v5)}`);
  // T6: Selo 2: entra pela tira transformar e usa selo2_*; combo de 5
  prep(); cheio(); poe(A, 500); passo(30); L.vida = L.vidaMax * 0.25; L.modos.usados?.clear?.(); const okS = L.modos.ativar('selo2'); let tE = ''; for (let i = 0; i < 70; i++) { passo(1); if (i === 20) tE = L.nomeTira(); }
  prep(); limpaA(); poe(A, 42); A.log = []; const tiras = [];
  L.usarGolpe('ataque1'); for (let i = 0; i < 200; i++) { passo(1); if (L.estado === 'golpe' && !tiras.includes(L.nomeTira())) tiras.push(L.nomeTira()); if (L.estado === 'golpe' && L.golpe?.proximo && L.quadros > L.golpe.inicio) L.usarGolpe(L.golpe.proximo); if (A.log.length && A.log.at(-1).derruba) break; }
  reg('T6 Selo 2: entra pela tira transformar; combo J de 5 com selo2_c1..c5', okS && L.forma?.id === 'selo2' && tE === 'transformar' && tiras.length === 5 && A.log.at(-1)?.derruba, `entrada ${tE} · ${tiras.join(',')} · acertos ${A.log.length}`);
  // T7: Rakan Ken nível 2 quebra a guarda
  prep(); cheio(); limpaA(); poe(A, 60); A.log = []; A.olhar = -1; A.mudar('defesa'); A.segurandoDefesa = true; L.usarGolpe('especial'); let t7 = ''; for (let i = 0; i < 80; i++) { passo(1); if (i === 10) t7 = L.nomeTira(); }
  A.segurandoDefesa = false;
  reg('T7 Rakan Ken nível 2 (selo2_rakan) acerta e derruba', t7 === 'selo2_rakan' && A.log.length >= 1 && A.log[0].derruba, `tira ${t7} · ${A.log.map((x) => x.dano)}`);
  // T8: secreto 2 Prisão do Golem (só no Selo 2)
  prep(); cheio(); limpaA(); poe(A, 150); A.log = []; L.modos.usados?.clear?.(); const okG = L.modos.ativar('golem'); let t8 = ''; for (let i = 0; i < 170; i++) { passo(1); if (i === 10) t8 = L.nomeTira(); }
  reg('T8 Pedra do Tamanho do Mapa (rodada 2): ergue a rocha e esmaga o alvo, derrubando', okG && t8 === 'selo2_secreto' && A.log.length >= 1 && A.log.at(-1).derruba, `ok ${okG} · tira ${t8} · ${A.log.map((x) => x.dano)}`);
  const okM = L.modos.ativar('muralha'); reg('T9 No Selo 2 a Muralha não sai', okM === false, String(okM));
  L.destransformar?.(); passo(40);
  return { resumo: `${res.filter((r) => r.ok).length}/${res.length}`, falhas: res.filter((r) => !r.ok), todos: res };
};

