// Roteiro das gravações do Zabuza jogável (artefato "Golpes do Zabuza"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_zabuza.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Nomes de slot de data/golpes/zabuza.json (Frente 4).
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const G = { guilhotina: 'especial', mizubunshin: 'jutsu', combo_espadachim: 'sequencia', corte_queda: 'sequencia_cima', suiro: 'sequencia_baixo',
    investida: 'sequencia_pulo', arremesso: 'sequencia_cima_pulo', daibakufu: 'sequencia_baixo_pulo' };
  const g = (nome) => () => L.usarGolpe(G[nome] || nome);
  const tudo = {
    combo: [() => L.atacar(), { alvos: [[62, Y], [96, Y + 12]] }, 150, (i) => { if (i < 70) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[62, Y]] }, 70], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[50, Y]] }, 70],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[60, Y]] }, 90],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 140, alvos: [[150, Y]] }, 100, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[26, Y]] }, 90, (i) => { if (i === 6) L.atacar(); }],   // caixa do aéreo é a genérica (32 px)
    guilhotina: [g('guilhotina'), { x: 300, alvos: [[60, Y], [-50, Y + 8]] }, 110],
    mizubunshin: [g('mizubunshin'), { alvos: [[140, Y]] }, 150],
    combo_espadachim: [g('combo_espadachim'), { alvos: [[60, Y]] }, 130],
    corte_queda: [g('corte_queda'), { alvos: [[52, Y]] }, 120],
    suiro: [g('suiro'), { alvos: [[60, Y]] }, 200],
    investida: [g('investida'), { alvos: [[150, Y]] }, 100],
    arremesso: [g('arremesso'), { alvos: [[110, Y]] }, 120],
    daibakufu: [g('daibakufu'), { alvos: [[120, Y], [190, Y + 10]] }, 150],
    kirigakure: [() => { L.chakra = L.chakraMax; L.modos.ativar('kirigakure'); }, { alvos: [[62, Y]] }, 150, (i) => { if (i === 70) L.atacar(); if (i === 90) L.atacar(); }],
    secreto: [() => { L.chakra = L.chakraMax; L.modos.ativar('kirigakure'); }, { x: 200, alvos: [[180, Y], [230, Y + 10]] }, 200, (i) => { if (i === 20) { L.chakra = L.chakraMax; L.modos.ativar('assassinato_silencioso'); } }],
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
      L.modos.recargas?.clear?.();
      C.prep({ y: 290, ...prep, x: (prep.x ?? 200) + 130 }); C.P(60);
      const log = [], vs = C.s.inimigos.filter((e) => e.vivo), v0 = vs.map((e) => e.vida);
      const r = await C.gravar(`${id}_${k}`, acao, { passos, depois: (i) => { const x = `${L.golpe?.nome || L.estado}/${L.animAtual}`; if (log[log.length - 1] !== x) log.push(x); dep && dep(i); } });
      for (const t of Object.values(K.k)) t.isDown = false; K.correndo = false;
      out.push(`${k}: ${r.res} | ${log.slice(0, 7).join(' ')} | ${vs.map((e, i) => v0[i] - e.vida).join(',')}`);
    }
    return out;
  } };
})();
