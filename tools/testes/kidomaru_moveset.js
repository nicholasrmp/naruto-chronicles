// Frente 4 (2026-12-15): testes do Kidōmaru (docs/quarteto_som_kimimaro_golpes.md §2).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval); await fetch('/tools/testes/kidomaru_moveset.js').then(r=>r.text()).then(eval); await testarKidomaru()
window.testarKidomaru = async () => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, r = o(at, g); (A.bruto ||= []).push(`${g.evento}:${r}:${A.estado}`); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), golpe: g.nome, derruba: !!g.derruba }); return r; }; };
  await prepFotos('kidomaru');
  const A = alvo(); registrar(A);
  const outros = S.inimigos.filter((a) => a.vivo && a !== A);
  outros.forEach((a, i) => { a.vida = a.vidaMax = 99999; a.x = L.x + 900 + i * 40; a.mudar?.('parado'); });
  const cheio = () => { L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); };
  const limpaA = () => { A.status?.limpar?.(); A.status.imune.clear(); A.status.imuneControle = 0; };
  const combo = (n, max = 260) => {
    const tiras = []; L.usarGolpe('ataque1');
    for (let i = 0; i < max; i++) {
      passo(1);
      if (L.estado === 'golpe' && !tiras.includes(L.nomeTira())) tiras.push(L.nomeTira());
      if (L.estado === 'golpe' && L.golpe?.proximo) L.filaAtaque = true;   // como o jogador apertando J: encadeia no fim do ativo
      if (A.log.length && A.log.at(-1).derruba) break;
    }
    return tiras;
  };

  // T1: combo J de 4 (2+2+2 socos e chute que derruba)
  prep(); limpaA(); poe(A, 42); A.log = []; const t1 = combo(4);
  reg('T1 combo J de 4: 6 socos e chute que derruba', t1.length === 4 && A.log.length === 7 && A.log.at(-1).derruba, `${t1.join(',')} · ${A.log.map((x) => x.dano + (x.derruba ? 'D' : '')).join(',')}`);
  // T2: corrida, Kunai de Ouro (3), Chuva de Ouro (6), Agarrão
  for (const [nome, dx, ticks, teste] of [
    ['corrida', 50, 50, (l) => l.some((x) => x.derruba)],
    ['jutsu', 160, 70, (l) => l.length >= 1],
    ['sequencia', 180, 70, (l) => l.length >= 1],
    ['sequencia_pulo', 100, 70, (l) => l.length === 3 && l[2].derruba],
  ]) {
    prep(); cheio(); limpaA(); poe(A, dx); A.log = []; L.usarGolpe(nome); for (let i = 0; i < ticks; i++) passo(1);
    reg(`T2 ${nome} a ${dx} px`, teste(A.log), A.log.map((x) => x.dano + (x.derruba ? 'D' : '')).join(','));
  }
  // T2b: a Chuva de Ouro solta 6 kunai e a Kunai de Ouro 3
  prep(); cheio(); poe(A, 600); const n0 = L.projeteis.length; L.usarGolpe('sequencia'); let nk = 0; for (let i = 0; i < 60; i++) { passo(1); nk = Math.max(nk, L.projeteis.filter((p) => p.forma === 'kunai').length); }
  prep(); cheio(); L.usarGolpe('jutsu'); let nk3 = 0; for (let i = 0; i < 60; i++) { passo(1); nk3 = Math.max(nk3, L.projeteis.filter((p) => p.forma === 'kunai').length); }
  reg('T2b leques: Chuva 6 kunai, Kunai de Ouro 3', nk === 6 && nk3 === 3, `chuva ${nk} · kunai ${nk3} (${n0})`);
  // T3: U teia prende
  prep(); cheio(); limpaA(); poe(A, 160); A.log = []; L.usarGolpe('especial'); let preso3 = 0; for (let i = 0; i < 160; i++) { passo(1); if (A.status.tem('amarrado')) preso3++; }
  reg('T3 Kumo Shibari: a teia prende ~2 s', preso3 >= 90 && A.log.length >= 1, `preso ${preso3} q`);
  // T4: CJ salto + teia para baixo
  prep(); cheio(); limpaA(); poe(A, 70); A.log = []; L.usarGolpe('sequencia_cima'); let zMax = 0, preso4 = 0; for (let i = 0; i < 120; i++) { passo(1); zMax = Math.max(zMax, L.z); if (A.status.tem('amarrado')) preso4++; }
  reg('T4 Salto da Aranha: pula e a teia de cima prende', zMax > 40 && preso4 > 30, `z máx ${Math.round(zMax)} · preso ${preso4} q · ${A.log.map((x) => x.dano)}`);
  // T5: BJ Armadura de Ouro: liga a amplificação, cobra chakra, segura golpe fraco sem tontear
  prep(); cheio(); poe(A, 600); const ch5 = L.chakra; L.usarGolpe('sequencia_baixo'); for (let i = 0; i < 70; i++) passo(1);
  const amp = L.modos.amp?.id, arm = L.modos.campo('armadura'), ch5b = L.chakra;
  const v5 = L.vida; L.receberGolpe(A, { nome: 'teste', dano: 20, evento: 'tk5', ganhoChakra: 0, empurrao: 4 }); const est5 = L.estado; const perdeu5 = v5 - L.vida;
  reg('T5 Armadura de Ouro: 8 s de armadura e menos dano', amp === 'armadura_ouro' && arm === 45 && ch5b < ch5 && est5 !== 'dano' && perdeu5 < 20, `amp ${amp} · armadura ${arm} · chakra ${Math.round(ch5)}→${Math.round(ch5b)} · estado ${est5} · perdeu ${Math.round(perdeu5)}`);
  L.modos.encerrarAmp(); passo(5);
  // T6: secreto Aranha Gigante
  prep(); cheio(); limpaA(); poe(A, 150); A.log = []; A.bruto = []; L.modos.usados?.clear?.(); const ok6 = L.modos.ativar('aranha'); let esc = false, preso6 = 0, spr = false;
  for (let i = 0; i < 220; i++) { passo(1); if (S.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.alpha > 0.3)) esc = true; if (A.status.tem('amarrado')) preso6++; if (S.children.list.some((o) => o.active && o.texture?.key === 'aranha_gigante:parado' || o.texture?.key === 'aranha_gigante:teia')) spr = true; }
  reg('T6 Aranha Gigante: escurece, aranha cai, teia prende, filhotes, último derruba', ok6 && esc && spr && preso6 > 60 && A.log.length >= 5 && A.log.at(-1).derruba, `ok ${ok6} · escurece ${esc} · aranha ${spr} · preso ${preso6} · bruto ${A.bruto.slice(-12).join(' ')} · ${A.log.map((x) => x.dano + (x.derruba ? 'D' : '')).join(',')}`);
  // T7: Selo 2 pela tira transformar; combo de 6
  prep(); cheio(); poe(A, 500); passo(30); L.vida = L.vidaMax * 0.25; L.modos.usados?.clear?.(); const okS = L.modos.ativar('selo2'); let tE = ''; for (let i = 0; i < 90; i++) { passo(1); if (i === 20) tE = L.nomeTira(); }
  prep(); limpaA(); poe(A, 42); A.log = []; A.bruto = []; const t7 = combo(6, 320);
  reg('T7 Selo 2: entra pela tira transformar; combo J de 6 com selo2_c1..c6', okS && L.forma?.id === 'selo2' && tE === 'transformar' && t7.length === 6 && A.log.at(-1)?.derruba, `entrada ${tE} · ${t7.join(',')} · acertos ${A.log.length} · ${A.bruto.slice(-10).join(' ')}`);
  // T8: arco Suzaku atravessa dois na linha
  const B = outros[0]; if (B) registrar(B);
  prep(); cheio(); limpaA(); poe(A, 160); if (B) { poe(B, 300); B.log = []; } A.log = []; L.usarGolpe('especial'); let t8 = ''; for (let i = 0; i < 110; i++) { passo(1); if (i === 30) t8 = L.nomeTira(); }
  reg('T8 Arco Suzaku: flecha atravessa os dois na linha', t8 === 'selo2_arco' && A.log.length >= 1 && (!B || B.log.length >= 1), `tira ${t8} · A ${A.log.map((x) => x.dano)} · B ${B?.log.map((x) => x.dano)}`);
  if (B) B.x = L.x + 900;
  // T9: secreto 2 Flecha Guiada: 2 retas + 1 guiada que explode (alvo fora da linha)
  prep(); cheio(); limpaA(); poe(A, 220, 40); A.log = []; L.modos.usados?.clear?.(); const ok9 = L.modos.ativar('flecha_guiada'); let t9 = ''; for (let i = 0; i < 150; i++) { passo(1); if (i === 10) t9 = L.nomeTira(); }
  reg('T9 Flecha Guiada: a última curva até o alvo fora da linha e explode', ok9 && t9 === 'selo2_secreto' && A.log.length >= 1 && A.log.at(-1).derruba, `ok ${ok9} · tira ${t9} · ${A.log.map((x) => x.dano + (x.derruba ? 'D' : '')).join(',')}`);
  const okA = L.modos.ativar('aranha'); reg('T10 No Selo 2 a Aranha não sai', okA === false, String(okA));
  L.destransformar?.(); passo(40);
  return { resumo: `${res.filter((r) => r.ok).length}/${res.length}`, falhas: res.filter((r) => !r.ok), todos: res };
};
