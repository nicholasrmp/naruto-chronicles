// Roteiro das gravações do Zaku e do Dosu (artefato "Golpes do Zaku e do Dosu"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_zaku_dosu.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;   // Y: boneco um pouco atrás, para não cobrir o braço do lutador
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const g = (nome) => () => L.usarGolpe(nome);
  const comuns = {
    movimento: [() => {}, { x: 140, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 150) L.pular(); }],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 140, alvos: [[130, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[34, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    bote: [g('bote'), { alvos: [[50, Y]] }, 60], giro_baixo: [g('giro_baixo'), { alvos: [[45, Y]] }, 60], chute_forte: [g('chute_forte'), { alvos: [[50, Y]] }, 60],
    direcionais: [g('bote'), { alvos: [[50, Y]] }, 150, (i) => { if (i === 50) L.usarGolpe('giro_baixo'); if (i === 100) L.usarGolpe('chute_forte'); }],
    carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }],
    dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 260, alvos: [] }, 190, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }],
    vitoria: [() => L.mudar('vitoria'), { alvos: [] }, 80],
    ko: [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 260, alvos: [] }, 110],
  };
  const doId = id === 'zaku' ? {
    combo: [() => L.atacar(), { alvos: [[44, Y], [90, Y]] }, 90, (i) => { if (i < 36) L.atacar(); }],
    ataque1: [g('ataque1'), { alvos: [[44, Y]] }, 50], ataque2: [g('ataque2'), { alvos: [[44, Y]] }, 56], ataque3: [g('ataque3'), { alvos: [[44, Y], [84, Y]] }, 60],
    explosao: [g('especial'), { x: 320, alvos: [[60, Y], [-60, Y]] }, 90], zankuha: [g('jutsu'), { alvos: [[70, Y], [120, Y]] }, 70],
    combo_pressao: [g('sequencia'), { alvos: [[50, Y], [95, Y]] }, 110], propulsao: [g('sequencia_cima'), { alvos: [[34, Y]] }, 110],
    rasteira: [g('sequencia_baixo'), { alvos: [[70, Y], [120, Y]] }, 80], impulso: [g('sequencia_pulo'), { alvos: [[230, Y]] }, 80],
    bombardeio: [g('sequencia_cima_pulo'), { alvos: [[80, Y], [130, Y]] }, 110], zankukyokuha: [g('sequencia_baixo_pulo'), { alvos: [[70, Y], [120, Y]] }, 100],
    secreto: [() => L.modos.ativar('pressao_absoluta', { teste: true }), { alvos: [[90, Y], [150, Y]] }, 280],
  } : {
    combo: [() => L.atacar(), { alvos: [[44, Y]] }, 110, (i) => { if (i < 46) L.atacar(); }],
    ataque1: [g('ataque1'), { alvos: [[44, Y]] }, 56], ataque2: [g('ataque2'), { alvos: [[44, Y]] }, 60], ataque3: [g('ataque3'), { alvos: [[44, Y]] }, 64],
    ressonancia: [g('especial'), { x: 320, alvos: [[60, Y], [-60, Y]] }, 90], kyomeisen: [g('jutsu'), { alvos: [[80, Y], [130, Y]] }, 70],
    combo_ressonancia: [g('sequencia'), { alvos: [[50, Y]] }, 110], impacto: [g('sequencia_cima'), { alvos: [[34, Y]] }, 100],
    vibracao: [g('sequencia_baixo'), { alvos: [[80, Y], [130, Y]] }, 90], investida: [g('sequencia_pulo'), { alvos: [[130, Y]] }, 90],
    onda: [g('sequencia_cima_pulo'), { alvos: [[80, Y], [130, Y]] }, 100], ruptura: [g('sequencia_baixo_pulo'), { x: 260, alvos: [[60, Y], [-35, Y]] }, 100],
    secreto: [() => L.modos.ativar('ressonancia_maxima', { teste: true }), { x: 320, alvos: [[70, Y], [-70, Y]] }, 280],
  };
  const tudo = { ...doId, ...comuns };
  return { tudo, chaves: Object.keys(tudo), async rodar(chaves) {
    const out = [];
    for (const k of chaves) {
      const [acao, prep, passos, dep] = tudo[k];
      C.prep({ x: 200, y: 290, ...prep }); C.P(60);
      const log = [], vs = C.s.inimigos.filter((e) => e.vivo), v0 = vs.map((e) => e.vida);
      const r = await C.gravar(`${id}_${k}`, acao, { passos, depois: (i) => { const x = `${L.golpe?.nome || L.estado}/${L.animAtual}`; if (log[log.length - 1] !== x) log.push(x); dep && dep(i); } });
      for (const t of Object.values(K.k)) t.isDown = false; K.correndo = false;
      out.push(`${r.res} | ${log.slice(0, 7).join(' ')} | ${vs.map((e, i) => v0[i] - e.vida).join(',')}`);
    }
    return out;
  } };
})();
