// Roteiro das gravações do Shino (artefato "Golpes do Shino"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_shino.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Os golpes únicos usam os nomes de data/golpes/shino.json (ncRoteiro.G troca o nome se a Frente 4 usar outro).
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const G = { enxame: 'jutsu', explosao: 'especial', combo_aburame: 'sequencia', coluna: 'sequencia_cima', armadilha: 'sequencia_baixo',
    mushi_bunshin: 'sequencia_pulo', nuvem: 'sequencia_cima_pulo', mushi_dama: 'sequencia_baixo_pulo' };
  const g = (nome) => () => L.usarGolpe(G[nome] || nome);
  const clone = () => (L.projeteis || []).find((p) => p.vivo && p.isca);
  const tudo = {
    combo: [() => L.atacar(), { alvos: [[44, Y], [90, Y]] }, 110, (i) => { if (i < 46) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[44, Y]] }, 50], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[44, Y]] }, 56],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[50, Y]] }, 80],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 140, alvos: [[130, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[34, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    enxame: [g('enxame'), { alvos: [[130, Y]] }, 220],
    explosao: [g('explosao'), { alvos: [[50, Y], [-50, Y]] }, 110],
    combo_aburame: [g('combo_aburame'), { alvos: [[44, Y]] }, 110],
    coluna: [g('coluna'), { alvos: [[150, Y]] }, 120],
    armadilha: [g('armadilha'), { alvos: [[60, Y]] }, 260],
    mushi_bunshin: [g('mushi_bunshin'), { alvos: [[130, Y]] }, 200, (i) => { if (i === 80) clone()?.receberGolpe(bon()); }],
    nuvem: [g('nuvem'), { alvos: [[150, Y]] }, 240],
    mushi_dama: [g('mushi_dama'), { alvos: [[130, Y]] }, 140],
    secreto: [() => L.modos.ativar('infestacao_total', { teste: true }), { x: 260, alvos: [[90, Y], [160, Y - 20], [-80, Y + 10]] }, 420],
    movimento: [() => {}, { x: 140, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 150) L.pular(); }],
    carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }],
    dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 260, alvos: [[60, Y]] }, 190, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }],
    vitoria: [() => L.mudar('vitoria'), { alvos: [] }, 80],
    ko: [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 260, alvos: [[60, Y]] }, 110],
  };
  return { G, tudo, chaves: Object.keys(tudo), async rodar(chaves) {
    const out = [];
    for (const k of chaves) {
      const [acao, prep, passos, dep] = tudo[k];
      C.prep({ x: 200, y: 290, ...prep }); C.P(60);
      const log = [], vs = C.s.inimigos.filter((e) => e.vivo), v0 = vs.map((e) => e.vida);
      const r = await C.gravar(`${id}_${k}`, acao, { passos, depois: (i) => { const x = `${L.golpe?.nome || L.estado}/${L.animAtual}`; if (log[log.length - 1] !== x) log.push(x); dep && dep(i); } });
      for (const t of Object.values(K.k)) t.isDown = false; K.correndo = false;
      out.push(`${k}: ${r.res} | ${log.slice(0, 7).join(' ')} | ${vs.map((e, i) => v0[i] - e.vida).join(',')}`);
    }
    return out;
  } };
})();
