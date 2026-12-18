// Frente 4 (2026-12-15): testes do Sakon/Ukon (docs/quarteto_som_kimimaro_golpes.md §3).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval); await fetch('/tools/testes/sakon_moveset.js').then(r=>r.text()).then(eval); await testarSakon()
window.testarSakon = async () => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, r = o(at, g); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), golpe: g.nome, derruba: !!g.derruba }); return r; }; };
  await prepFotos('sakon');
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

  // T1: combo J de 4
  prep(); limpaA(); poe(A, 42); A.log = []; const t1 = combo();
  reg('T1 combo J de 4: socos do Sakon e do Ukon, chutes; o último derruba', t1.length === 4 && A.log.length === 4 && A.log.at(-1).derruba, `${t1.join(',')} · ${D(A.log)}`);
  // T2: golpes de comando
  for (const [nome, dx, ticks, teste] of [
    ['corrida', 50, 50, (l) => l.some((x) => x.derruba)],
    ['especial', 40, 60, (l) => l.length === 6 && l[5].derruba && !l[0].derruba],
    ['jutsu', 110, 90, (l) => l.length >= 2],   // rodada 6: Leque de kunais (3 + 3 do braço do Ukon)
    ['sequencia', 40, 80, (l) => l.length >= 3 && l.at(-1).derruba],   // rodada 6: Giro dos quatro braços
    ['sequencia_baixo', 45, 50, (l) => l.some((x) => x.derruba)],
    ['sequencia_pulo', 90, 80, (l) => l.length === 2 && l[1].derruba],
  ]) {
    prep(); cheio(); limpaA(); poe(A, dx); A.log = []; L.usarGolpe(nome); for (let i = 0; i < ticks; i++) passo(1);
    reg(`T2 ${nome} a ${dx} px`, teste(A.log), D(A.log));
  }
  // T2b/T3 (rodada 2): Ukon agarra por trás segura o alvo; Ukon funde no alvo (no lugar da Cabeçada)
  // rodada 6: o leque solta 3 kunais no t17 e mais 3 no t51; o gancho duplo lança para cima
  prep(); cheio(); limpaA(); poe(A, 600); const vistas = new Set(); L.usarGolpe('jutsu'); for (let i = 0; i < 70; i++) { passo(1); L.projeteis.filter((p) => p.vivo && p.p?.forma === 'kunai').forEach((p) => vistas.add(p)); }
  reg('T2b Leque de kunais: 3 + 3 kunais', vistas.size === 6, `${vistas.size} kunais`);
  prep(); cheio(); limpaA(); poe(A, 40); A.log = []; let zA = 0; L.usarGolpe('sequencia_cima'); for (let i = 0; i < 90; i++) { passo(1); zA = Math.max(zA, A.z ?? 0); }
  reg('T3 Gancho duplo lança para cima', A.log.some((x) => x.derruba) && zA > 20, `z ${Math.round(zA)} · ${D(A.log)}`);
  // T4: Rashōmon: escurece, esmaga quem está em cima, bloqueia kunai inimiga e barra a passagem
  prep(); L.x = S.cameras.main.scrollX + 200; passo(20);   // longe da borda (o Ukon agarra empurra o Sakon 90 px; a borda prende o boneco do outro lado)
  prep(); cheio(); limpaA(); poe(A, 74); A.log = []; L.modos.usados?.clear?.(); const ok4 = L.modos.ativar('rashomon'); let esc = false, portao = null;
  for (let i = 0; i < 60; i++) { passo(1); if (S.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.alpha > 0.3)) esc = true; portao ||= L.projeteis.find((p) => p.supremo === 'rashomon'); }
  const esmagou = D(A.log);
  // kunai de um inimigo do outro lado do portão
  let bloq = 'sem portão', passou = 'sem portão';
  if (portao?.vivo) {
    const B = outros[0] || A; poe(B, 260); B.olhar = -1; B.status?.limpar?.();
    const P0 = { forma: 'kunai', raio: 6, velocidade: 400, alcance: 400, altura: 50, saidaX: 10 };
    const vida0 = L.vida;
    const { Projetil } = await import('/src/combat/Projetil.js');
    try { B.projeteis.push(new Projetil(B, { nome: 'teste', dano: 50, evento: 'tk_ras', ganhoChakra: 0, projetil: P0 }, { x: B.x - 10, y: B.y, z: 50, vx: -400, vy: 0 })); } catch (e) { bloq = 'erro ' + e.message; }
    let some = false; for (let i = 0; i < 50; i++) { passo(1); if (!B.projeteis.some((p) => p.vivo && p.golpe?.evento === 'tk_ras')) some = true; }
    bloq = some && L.vida >= vida0 ? 'bloqueou' : `não (vida ${Math.round(vida0)}→${Math.round(L.vida)})`;
    poe(B, 120); for (let i = 0; i < 40; i++) { B.x -= 3; passo(1); }
    passou = (B.x - portao.x) > 0 ? 'barrado' : `passou (${Math.round(B.x - portao.x)})`;
    if (B !== A) B.x = L.x + 900;
  }
  reg('T4 Rashōmon: escurece, esmaga, bloqueia kunai e barra a passagem', ok4 && esc && /D/.test(esmagou) && bloq === 'bloqueou' && passou === 'barrado', `ok ${ok4} · escurece ${esc} · esmagou ${esmagou} · kunai ${bloq} · ${passou}`);
  for (let i = 0; i < 300 && L.projeteis.some((p) => p.supremo === 'rashomon'); i++) passo(1);
  // T5: Selo 2 pela tira transformar; combo de 6
  prep(); cheio(); poe(A, 500); passo(30); L.vida = L.vidaMax * 0.25; L.modos.usados?.clear?.(); const okS = L.modos.ativar('selo2'); let tE = '', tS = ''; for (let i = 0; i < 160; i++) { passo(1); if (i === 20) tE = L.nomeTira(); if (i === 100) tS = L.nomeTira(); }
  prep(); limpaA(); poe(A, 42); A.log = []; const t5 = combo(360);
  reg('T5 Selo 2: entra pela tira transformar e selo2_separacao; combo J de 6 com selo2_c1..c6', okS && L.forma?.id === 'selo2' && tE === 'transformar' && tS === 'selo2_separacao' && t5.length === 6 && A.log.at(-1)?.derruba, `entrada ${tE}/${tS} · ${t5.join(',')} · ${D(A.log)}`);
  // T6 (rodada 2): no Selo 2 o U é o Tarenken em Dupla (8 socos; o Ukon luta junto desde a transformação)
  prep(); cheio(); limpaA(); poe(A, 40); A.log = []; L.usarGolpe('especial'); for (let i = 0; i < 80; i++) passo(1);
  reg('T6 Selo 2: Tarenken em Dupla, 8 socos e derruba', A.log.length >= 8 && A.log.at(-1).derruba, D(A.log));
  for (let i = 0; i < 260; i++) passo(1);
  reg('T6b o Ukon some depois de 8 s', !L.projeteis.some((p) => p.lutar && p.vivo), String(L.projeteis.filter((p) => p.lutar && p.vivo).length));
  // T7: Parasita
  // rodada 6: o secreto do Selo 2 é o Rashōmon Duplo (id "parasita"): o portão sobe entre os dois e tomba sobre o alvo
  // 2026-12-16: Rashōmon Triplo sem tombo: os 3 portões esmagam na SUBIDA (um acerto só por alvo), ficam de barreira e afundam
  limpaA(); poe(A, 80, 0); A.log = []; L.modos.usados?.clear?.(); cheio(); const ok7 = L.modos.ativar('parasita'); let t7 = '', n7 = 0, ang7 = 0;
  for (let i = 0; i < 200; i++) { passo(1); if (i === 10) t7 = L.nomeTira(); const ps = L.projeteis.filter((p) => p.vivo && p.supremo === 'rashomon'); n7 = Math.max(n7, ps.length); ang7 = Math.max(ang7, ...ps.map((p) => Math.abs(p.ang || 0)), 0); }
  reg('T7 Rashōmon Triplo: 3 portões, esmagam na subida uma vez, não tombam e somem', ok7 && t7 === 'selo2_secreto' && n7 === 3 && ang7 === 0 && A.log.length === 1 && A.log[0].derruba && A.log[0].dano >= 100 && !L.projeteis.some((p) => p.vivo && p.supremo === 'rashomon'), `ok ${ok7} · tira ${t7} · portões ${n7} · ang ${ang7} · ${D(A.log)}`);
  const okR = L.modos.ativar('rashomon'); reg('T8 No Selo 2 o Rashōmon não sai', okR === false, String(okR));
  L.destransformar?.(); passo(40);
  return { resumo: `${res.filter((r) => r.ok).length}/${res.length}`, falhas: res.filter((r) => !r.ok), todos: res };
};
