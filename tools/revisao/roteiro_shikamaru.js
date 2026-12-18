// Roteiro das gravações do Shikamaru (artefato "Golpes do Shikamaru"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_shikamaru.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Slots de data/golpes/shikamaru.json (Frente 4, 2026-12-13); amplificação 'concentracao' e secreto 'xeque_mate'.
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const G = { contra: 'especial', kagemane: 'jutsu', combo_tatico: 'sequencia', kunais: 'sequencia_cima', armadilha: 'sequencia_baixo',
    tronco: 'sequencia_pulo', ramificacao: 'sequencia_cima_pulo', kubi: 'sequencia_baixo_pulo' };
  const g = (nome) => () => { L.chakra = L.chakraMax; L.usarGolpe(G[nome] || nome); };
  const conc = () => { L.chakra = L.chakraMax; L.modos.ativar('concentracao', {}); };
  const tudo = {
    combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 120, (i) => { if (i < 40) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[46, Y]] }, 60], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[46, Y]] }, 60],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[46, Y]] }, 70],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[130, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[46, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    contra: [g('contra'), { alvos: [[34, Y]] }, 140, (i) => { const b = bon(); if (i === 34 && b && L.golpe?.nome === 'especial') L.receberGolpe(b, { nome: 'tc', dano: 8, atordoamento: 10, empurrao: 3 }); }],
    kagemane: [g('kagemane'), { alvos: [[150, Y]] }, 200],
    combo_tatico: [g('combo_tatico'), { alvos: [[46, Y]] }, 110],
    kunais: [g('kunais'), { alvos: [[150, Y - 14], [190, Y + 12]] }, 150],
    armadilha: [g('armadilha'), { alvos: [[170, 290]] }, 260, (i) => { const b = bon(); if (b && i >= 100 && b.estado === 'parado' && !b.status?.tem?.('sombra') && b.x > L.x + 66) { b.olhar = -1; b.x -= 2; } }],
    tronco: [g('tronco'), { alvos: [[110, Y]] }, 170],
    ramificacao: [g('ramificacao'), { alvos: [[95, Y - 16], [150, Y + 16], [200, Y - 4]] }, 200],
    kubi: [g('kubi'), { alvos: [[120, Y]] }, 150],
    kagemane_kubi: [g('kagemane'), { alvos: [[130, Y]] }, 230, (i) => { if (i === 60) { L.modos.recargas?.clear?.(); L.chakra = L.chakraMax; L.usarGolpe('sequencia_baixo_pulo'); } }],
    concentracao: [conc, { alvos: [[300, Y]] }, 170, (i) => { if (i === 70) { L.chakra = L.chakraMax; L.usarGolpe('jutsu'); } }],
    xeque_mate: [conc, { x: 60, alvos: [[120, Y - 10], [175, Y + 14], [215, Y - 4]] }, 470, (i) => { if (i === 46) { L.modos.recargas?.clear?.(); L.chakra = L.chakraMax; L.modos.ativar('xeque_mate', {}); } }],
    movimento: [() => {}, { x: 10, alvos: [] }, 220, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 160) L.pular(); }],
    carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }],
    dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 130, alvos: [[60, Y]] }, 220, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }],
    vitoria: [() => L.mudar('vitoria'), { alvos: [] }, 110],
    ko: [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 130, alvos: [[60, Y]] }, 110],
  };
  return { G, tudo, chaves: Object.keys(tudo), async rodar(chaves) {
    const out = [];
    for (const k of chaves) {
      const [acao, prep, passos, dep] = tudo[k];
      L.modos.recargas?.clear?.();
      try { L.modos.encerrarTudo(false); } catch (e) { /* sem modos ativos */ }
      C.prep({ y: 290, ...prep, x: (prep.x ?? 200) + 130 }); C.P(60);
      const log = [], vs = C.s.inimigos.filter((e) => e.vivo), v0 = vs.map((e) => e.vida);
      const r = await C.gravar(`${id}_${k}`, acao, { passos, depois: (i) => { const x = `${L.golpe?.nome || L.estado}/${L.animAtual}`; if (log[log.length - 1] !== x) log.push(x); dep && dep(i); } });
      for (const t of Object.values(K.k)) t.isDown = false; K.correndo = false;
      out.push(`${k}: ${r.res} | ${log.slice(0, 7).join(' ')} | ${vs.map((e, i) => v0[i] - e.vida).join(',')}`);
    }
    return out;
  } };
})();
