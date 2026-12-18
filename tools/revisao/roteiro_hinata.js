// Roteiro das gravações da Hinata (artefato "Golpes da Hinata"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_hinata.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Nomes de slot de data/golpes/hinata.json (Frente 4).
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const G = { palma_area: 'especial', palma_dupla: 'jutsu', palmas6: 'sequencia', palma_ascendente: 'sequencia_cima', tenketsu: 'sequencia_baixo',
    investida: 'sequencia_pulo', defesa_circular: 'sequencia_cima_pulo', rokujuyon: 'sequencia_baixo_pulo' };
  const g = (nome) => () => L.usarGolpe(G[nome] || nome);
  const tudo = {
    combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 130, (i) => { if (i < 60) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[46, Y]] }, 60], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[46, Y]] }, 60],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[46, Y]] }, 70],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 140, alvos: [[130, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[46, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    palma_area: [g('palma_area'), { alvos: [[50, Y], [96, Y + 10]] }, 110],
    palma_dupla: [g('palma_dupla'), { alvos: [[46, Y]] }, 100],
    palmas6: [g('palmas6'), { alvos: [[46, Y]] }, 140],
    palma_ascendente: [g('palma_ascendente'), { alvos: [[46, Y]] }, 130],
    tenketsu: [g('tenketsu'), { alvos: [[46, Y]] }, 200],
    investida: [g('investida'), { alvos: [[150, Y]] }, 110],
    defesa_circular: [g('defesa_circular'), { x: 330, alvos: [[40, Y], [-40, Y]] }, 130],
    rokujuyon: [g('rokujuyon'), { x: 330, alvos: [[42, Y], [-42, Y]] }, 230],
    byakugan: [() => { L.chakra = L.chakraMax; L.modos.ativar('byakugan'); }, { alvos: [[46, Y]] }, 160, (i) => { if (i === 75) L.atacar(); if (i === 95) L.atacar(); }],
    secreto: [() => { L.chakra = L.chakraMax; L.modos.ativar('leoes_gemeos', {}); }, { x: 290, alvos: [[150, Y], [185, Y + 10]] }, 210],
    movimento: [() => {}, { x: 140, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 150) L.pular(); }],
    carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }],
    dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 260, alvos: [[60, Y]] }, 220, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }],
    vitoria: [() => L.mudar('vitoria'), { alvos: [] }, 100],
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
