// Roteiro das gravações do Quarteto do Som + Kimimaro (artefato "Golpes do Quarteto do Som e do Kimimaro"), 2026-12-15.
// Serve para os 5 (kimimaro, jirobo, kidomaru, sakon, tayuya): os slots são os mesmos; só os secretos e alguns tempos mudam.
// Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_som.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','especial',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Gravar as do Selo 2 num lote separado das da forma normal (a anterior pode deixar a forma no 1º quadro, como no Kisame).
// O depois(i) do capturar_golpes só recebe i PAR: gatilhos sempre em número par.
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const SEC = { kimimaro: ['sawarabi', 'hana'], jirobo: ['muralha', 'golem'], kidomaru: ['aranha', 'flecha_guiada'],
    sakon: ['rashomon', 'parasita'], tayuya: ['vermes', 'danca'] }[id] || [];
  // tempos (passos de 16,7 ms gravados) maiores que o padrão para golpes longos
  const LONGO = { jirobo: { especial: 210, jutsu: 160 }, tayuya: { especial: 260, jutsu: 200, sequencia: 170, sequencia_baixo: 170 },
    kidomaru: { especial: 170, sequencia_baixo: 150 }, sakon: {}, kimimaro: { sequencia: 130 } }[id] || {};
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const g = (sl) => () => { L.chakra = L.chakraMax; L.usarGolpe(sl); };
  const semForma = () => { if (L.forma) L.destransformar(true); L.exaustao = null; };
  const entradaSelo = () => (L.def.transformacoes?.selo2?.quadrosEntrada ?? 72) + (L.def.transformacoes?.selo2?.quadrosEntrada2 ?? 0);   // Sakon r6: + separação do Ukon
  // Selo 2 já ativo antes de gravar
  const selo = () => { semForma(); L.modos.usados?.clear?.(); L.modos.recargas?.clear?.();
    L.vida = L.vidaMax * 0.2; L.chakra = L.chakraMax; L.modos.ativar('selo2', {}); C.P(entradaSelo() + 20); L.chakra = L.chakraMax; C.esconderTextos(); };
  const selo1 = () => { semForma(); L.modos.usados?.clear?.(); L.modos.recargas?.clear?.(); L.vida = L.vidaMax * 0.5; L.chakra = L.chakraMax; L.modos.ativar('selo1', {});
    C.P((L.def.transformacoes?.selo1?.quadrosEntrada ?? 48) + 20); L.chakra = L.chakraMax; C.esconderTextos(); };
  const perto = { alvos: [[60, Y], [140, Y + 10]] }, longe = { alvos: [[170, Y], [230, Y + 12]] };
  const golpe = (sl, prep = perto, pre = null) => [g(sl), prep, LONGO[sl] ?? 120, null, pre];
  const tudo = {
    // forma normal
    combo: [() => L.atacar(), { alvos: [[50, Y], [84, Y + 12]] }, 160, (i) => { if (i < 80) L.atacar(); }],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[150, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[50, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    especial: golpe('especial', id === 'tayuya' || id === 'jirobo' || id === 'kidomaru' ? { alvos: [[120, Y], [190, Y + 12]] } : perto),
    jutsu: golpe('jutsu', id === 'jirobo' ? { alvos: [[40, Y]] } : longe),
    sequencia: golpe('sequencia', id === 'tayuya' ? longe : perto),
    sequencia_cima: golpe('sequencia_cima', { alvos: [[50, Y]] }),
    sequencia_baixo: golpe('sequencia_baixo'),
    sequencia_pulo: golpe('sequencia_pulo', { alvos: [[120, Y]] }),
    secreto: [() => { L.chakra = L.chakraMax; L.modos.ativar(SEC[0], {}); }, { x: 150, alvos: [[110, Y], [180, Y + 14], [-100, Y + 6]] }, 340],
    // Selo Amaldiçoado nível 2 (cada gravação começa já transformada, menos a entrada)
    selo_entrada: [() => { L.vida = L.vidaMax * 0.2; L.chakra = L.chakraMax; L.modos.ativar('selo2', {}); }, { alvos: [[300, Y]] }, 120 + (L.def.transformacoes?.selo2?.quadrosEntrada2 ?? 0)],
    selo_combo: [() => L.atacar(), { alvos: [[50, Y], [84, Y + 12]] }, 270, (i) => { if (i < 170) L.atacar(); }, selo],
    selo_corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[150, Y]] }, 90, (i) => { K.k.direita.isDown = i < 24; K.correndo = i < 24; if (i === 22) L.atacar(); }, selo],
    selo_especial: [g('especial'), perto, 140, null, selo],
    selo_secreto: [() => { L.chakra = L.chakraMax; L.modos.ativar(SEC[1], {}); }, { x: 150, alvos: [[110, Y], [180, Y + 14], [-100, Y + 6]] }, 340, null, selo],
    selo_fim: [() => { L.destransformar(); }, { alvos: [] }, 90, null, selo],
    // Selo Amaldiçoado nível 1 (Kimimaro, rodada 2: 2026-12-15)
    selo1_entrada: [() => { L.vida = L.vidaMax * 0.5; L.chakra = L.chakraMax; L.modos.ativar('selo1', {}); }, { alvos: [[300, Y]] }, 90],
    selo1_combo: [() => L.atacar(), { alvos: [[50, Y], [84, Y + 12]] }, 220, (i) => { if (i < 130) L.atacar(); }, selo1],
    selo1_fim: [() => { L.destransformar(); }, { alvos: [] }, 70, null, selo1],
    // comuns
    movimento: [() => {}, { x: 10, alvos: [] }, 220, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 160) L.pular(); }],
    dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 130, alvos: [[60, Y]] }, 220, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }],
    vitoria: [() => L.mudar('vitoria'), { alvos: [] }, 110],
    ko: [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 130, alvos: [[60, Y]] }, 110],
  };
  return { tudo, chaves: Object.keys(tudo), async rodar(chaves) {
    const out = [];
    for (const k of chaves) {
      const [acao, prep, passos, dep, pre] = tudo[k];
      L.modos.recargas?.clear?.(); L.modos.usados?.clear?.();
      semForma();
      try { L.modos.encerrarTudo(true); } catch (e) { /* sem modos ativos */ }
      C.prep({ y: 290, ...prep, x: (prep.x ?? 200) + 130 }); C.P(60);
      if (pre) { pre(); const x = (prep.x ?? 200) + 130; L.x = x; L.y = 290; L.olhar = 1; const vs = C.s.inimigos.filter((e) => e.vivo && !e.removido);
        vs.forEach((e, i) => { const a = prep.alvos?.[i]; if (a) { e.x = x + a[0]; e.y = a[1]; e.olhar = -1; e.golpe = null; if (e.estado !== 'parado') e.mudar('parado'); } }); C.P(10); }
      const log = [], vs = C.s.inimigos.filter((e) => e.vivo), v0 = vs.map((e) => e.vida);
      const r = await C.gravar(`${id}_${k}`, acao, { passos, depois: (i) => { const x = `${L.golpe?.nome || L.estado}/${L.animAtual}`; if (log[log.length - 1] !== x) log.push(x); dep && dep(i); } });
      for (const t of Object.values(K.k)) t.isDown = false; K.correndo = false;
      out.push(`${k}: ${r.res} | ${log.slice(0, 7).join(' ')} | ${vs.map((e, i) => v0[i] - e.vida).join(',')}`);
    }
    semForma();
    return out;
  } };
})();
