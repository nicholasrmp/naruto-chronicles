// Roteiro das gravações do Kiba com o Akamaru (artefato "Golpes do Kiba"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_kiba.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Nomes de slot de data/golpes/kiba.json (Frente 4, 2026-12-13); modos 'shikyaku' e 'jujin'.
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const G = { garra_dupla: 'especial', akamaru: 'jutsu', combo_presas: 'sequencia', garra_ascendente: 'sequencia_cima', marking: 'sequencia_baixo',
    tsuga: 'sequencia_pulo', aereo_duplo: 'sequencia_cima_pulo', gatsuga: 'sequencia_baixo_pulo' };
  const g = (nome) => () => { L.chakra = L.chakraMax; L.usarGolpe(G[nome] || nome); };
  const tudo = {
    combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 130, (i) => { if (i < 48) L.atacar(); }],
    ataque4: [() => L.usarGolpe('ataque4'), { alvos: [[46, Y]] }, 70],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[46, Y]] }, 60], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[46, Y]] }, 60],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[46, Y]] }, 70],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[130, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[46, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    garra_dupla: [g('garra_dupla'), { alvos: [[50, Y]] }, 100],
    akamaru: [g('akamaru'), { alvos: [[160, Y]] }, 150],
    combo_presas: [g('combo_presas'), { alvos: [[48, Y]] }, 130],
    garra_ascendente: [g('garra_ascendente'), { alvos: [[46, Y]] }, 120],
    marking: [g('marking'), { alvos: [[110, Y]] }, 170, (i) => { if (i === 120) L.atacar(); if (i === 135) L.atacar(); }],
    tsuga: [g('tsuga'), { x: 60, alvos: [[110, Y]] }, 170],
    aereo_duplo: [g('aereo_duplo'), { alvos: [[70, Y]] }, 140],
    gatsuga: [g('gatsuga'), { x: 40, alvos: [[110, Y], [150, Y + 12]] }, 210],
    shikyaku: [() => { L.chakra = L.chakraMax; L.modos.ativar('shikyaku', {}); }, { x: 60, alvos: [[230, Y]] }, 200, (i) => { K.k.direita.isDown = i >= 70 && i < 120; K.correndo = i >= 70 && i < 120; if (i === 125 || i === 140 || i === 155) L.atacar(); }],
    jujin: [() => { L.chakra = L.chakraMax; L.modos.ativar('shikyaku', {}); }, { alvos: [[60, Y], [96, Y + 10]] }, 230, (i) => { if (i === 20) { L.chakra = L.chakraMax; L.modos.ativar('jujin', {}); } if (i === 100 || i === 115 || i === 130) L.atacar(); if (i === 160) { L.chakra = L.chakraMax; L.usarGolpe('sequencia'); } }],
    santoro: [() => { L.chakra = L.chakraMax; L.modos.ativar('santoro', {}); }, { x: 120, alvos: [[110, Y], [150, Y + 10]] }, 270, (i) => { if (i === 0) L._fim = false; if (L.golpe?.nome === "ataque3") L._fim = true; if (i > 60 && !L._fim) L.atacar(); }],
    santoro_golpes: [() => { L.chakra = L.chakraMax; L.modos.ativar('santoro', {}); }, { x: 60, alvos: [[110, Y], [150, Y + 10]] }, 320, (i) => { if (i === 110) { L.chakra = L.chakraMax; L.usarGolpe('especial'); } if (i === 170) { L.chakra = L.chakraMax; L.usarGolpe('jutsu'); } K.k.esquerda.isDown = i >= 245 && i < 275; K.correndo = i >= 245 && i < 275; }],
    garoga: [() => { L.chakra = L.chakraMax; L.usarGolpe('sequencia_baixo'); }, { x: 60, alvos: [[130, Y], [175, Y + 10]] }, 360, (i) => { if (i === 90) { L.modos.recargas?.clear?.(); L.chakra = L.chakraMax; L.modos.ativar('garoga', {}); } }],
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
