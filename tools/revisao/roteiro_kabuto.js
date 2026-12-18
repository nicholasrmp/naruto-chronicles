// Roteiro das gravações do Kabuto (artefato "Golpes do Kabuto"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_kabuto.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Slots de data/golpes/kabuto.json (Frente 4, 2026-12-14); amplificação 'bisturi' (I+O).
// Atenção: o depois(i) do capturar_golpes só recebe i PAR (passo 2): gatilhos sempre em número par.
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const g = (sl) => () => { L.chakra = L.chakraMax; L.usarGolpe(sl); };
  const bist = () => { L.chakra = L.chakraMax; L.modos.ativar('bisturi', {}); C.P(70); L.chakra = L.chakraMax; C.esconderTextos(); };
  const tudo = {
    combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 110, (i) => { if (i < 40) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[46, Y]] }, 50], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[46, Y]] }, 50],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[50, Y]] }, 70],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[140, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[46, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    corte_cirurgico: [g('especial'), { alvos: [[46, Y]] }, 110],
    cortes_bisturi: [g('jutsu'), { alvos: [[46, Y]] }, 90],
    combo_cirurgico: [g('sequencia'), { alvos: [[46, Y]] }, 120],
    corte_ascendente: [g('sequencia_cima'), { alvos: [[50, Y]] }, 120],
    ruptura: [g('sequencia_baixo'), { alvos: [[50, Y]] }, 150],
    deslocamento: [g('sequencia_pulo'), { x: 60, alvos: [[70, Y]] }, 110],
    shosen: [() => { L.vida = L.vidaMax * 0.5; g('sequencia_cima_pulo')(); }, { alvos: [] }, 160],
    nehan: [g('sequencia_baixo_pulo'), { alvos: [[70, Y], [130, Y + 14]] }, 260],
    secreto: [() => { L.chakra = L.chakraMax; L.modos.ativar('ranshinsho', {}); }, { x: 120, alvos: [[110, Y]] }, 320],
    bisturi_ativar: [() => { L.chakra = L.chakraMax; L.modos.ativar('bisturi', {}); }, { alvos: [[300, Y]] }, 100],
    bisturi_combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 120, (i) => { if (i < 40) L.atacar(); }, bist],
    bisturi_movimento: [() => {}, { x: 60, alvos: [] }, 160, (i) => { K.k.direita.isDown = i < 40 || (i >= 50 && i < 100); K.correndo = i >= 50 && i < 100; if (i === 120) L.pular(); }, bist],
    movimento: [() => {}, { x: 10, alvos: [] }, 220, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 160) L.pular(); }],
    carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }],
    dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 130, alvos: [[60, Y]] }, 220, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }],
    vitoria: [() => L.mudar('vitoria'), { alvos: [] }, 120],
    ko: [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 130, alvos: [[60, Y]] }, 110],
  };
  return { tudo, chaves: Object.keys(tudo), async rodar(chaves) {
    const out = [];
    for (const k of chaves) {
      const [acao, prep, passos, dep, pre] = tudo[k];
      L.modos.recargas?.clear?.();
      try { L.modos.encerrarTudo(true); } catch (e) { /* sem modos ativos */ }
      C.prep({ y: 290, ...prep, x: (prep.x ?? 200) + 130 }); C.P(60);
      if (pre) { pre(); const x = (prep.x ?? 200) + 130; L.x = x; L.y = 290; L.olhar = 1; const vs = C.s.inimigos.filter((e) => e.vivo && !e.removido);
        vs.forEach((e, i) => { const a = prep.alvos?.[i]; if (a) { e.x = x + a[0]; e.y = a[1]; e.olhar = -1; e.golpe = null; if (e.estado !== 'parado') e.mudar('parado'); } }); C.P(10); }
      const log = [], vs = C.s.inimigos.filter((e) => e.vivo), v0 = vs.map((e) => e.vida);
      const r = await C.gravar(`${id}_${k}`, acao, { passos, depois: (i) => { const x = `${L.golpe?.nome || L.estado}/${L.animAtual}`; if (log[log.length - 1] !== x) log.push(x); dep && dep(i); } });
      for (const t of Object.values(K.k)) t.isDown = false; K.correndo = false;
      out.push(`${k}: ${r.res} | ${log.slice(0, 7).join(' ')} | ${vs.map((e, i) => v0[i] - e.vida).join(',')}`);
    }
    return out;
  } };
})();
