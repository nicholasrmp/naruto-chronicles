// Roteiro das gravações do Neji (artefato "Golpes do Neji"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_neji.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Os golpes únicos usam os nomes de data/golpes/neji.json (ncRoteiro.G troca o nome se a Frente 4 usar outro).
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const G = { palmas4: 'jutsu', kaiten: 'especial', palmas16: 'sequencia', palma_ascendente: 'sequencia_cima', ruptura: 'sequencia_baixo',
    investida_trigramas: 'sequencia_pulo', kusho: 'sequencia_cima_pulo', palmas64: 'sequencia_baixo_pulo' };
  const g = (nome) => () => L.usarGolpe(G[nome] || nome);
  const tudo = {
    combo: [() => L.atacar(), { alvos: [[44, Y], [90, Y]] }, 110, (i) => { if (i < 46) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[44, Y]] }, 50], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[44, Y]] }, 56],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[44, Y]] }, 60], ataque4: [() => L.usarGolpe('ataque4'), { alvos: [[44, Y]] }, 70],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 140, alvos: [[130, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[34, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    kusho: [g('kusho'), { alvos: [[90, Y], [140, Y]] }, 80],
    kaiten: [() => { Object.defineProperty(L, 'botaoEspecial', { get: () => true, set() {}, configurable: true }); g('kaiten')(); }, { x: 320, alvos: [[50, Y], [-50, Y]] }, 230, (i) => { if (i === 150) delete L.botaoEspecial; }],
    palmas4: [g('palmas4'), { alvos: [[44, Y]] }, 80],
    palma_ascendente: [g('palma_ascendente'), { alvos: [[40, Y]] }, 110],
    ruptura: [g('ruptura'), { alvos: [[60, Y]] }, 100],
    investida_trigramas: [g('investida_trigramas'), { x: 160, alvos: [[90, Y]] }, 100],
    palmas16: [g('palmas16'), { alvos: [[44, Y]] }, 110],
    palmas64: [g('palmas64'), { alvos: [[44, Y], [-44, Y]] }, 300],
    byakugan: [() => L.modos.ativar('byakugan'), { alvos: [] }, 130],
    secreto: [() => L.modos.ativar('palmas128', { teste: true }), { x: 300, modos: ['byakugan'], alvos: [[60, Y], [130, Y - 20], [-90, Y + 10]] }, 420],
    kaiten_supremo: [() => L.modos.ativar('kaiten_supremo', { teste: true }), { x: 320, alvos: [[150, Y], [-120, Y - 15], [240, Y + 10]] }, 330],
    movimento: [() => {}, { x: 140, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 150) L.pular(); }],
    carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }],
    dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 260, alvos: [] }, 190, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }],
    vitoria: [() => L.mudar('vitoria'), { alvos: [] }, 80],
    ko: [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 260, alvos: [] }, 110],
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
