// Roteiro das gravações do Jiraiya (artefato "Golpes do Jiraiya"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_jiraiya.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Slots de data/golpes/jiraiya.json (Frente 4, 2026-12-14): forma 'sabio' (I+O ↑ ↑ L) e secretos 'gamayu_endan' / 'gamarinsho' / 'odama_gigante' (os dois últimos só no Sábio; 2ª rodada).
// Atenção: o depois(i) do capturar_golpes só recebe i PAR (passo 2): gatilhos sempre em número par.
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const g = (sl) => () => { L.chakra = L.chakraMax; L.usarGolpe(sl); };
  const semForma = () => { if (L.forma) L.destransformar(true); L.exaustao = null; };
  // Modo Sábio já pronto antes de gravar.
  const sab = () => { semForma(); L.modos.usados?.clear?.(); L.modos.recargas?.clear?.();
    L.chakra = L.chakraMax; L.modos.ativar('sabio', {}); C.P(150); L.chakra = L.chakraMax; C.esconderTextos(); };
  const tudo = {
    // forma normal
    combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 120, (i) => { if (i < 40) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[46, Y]] }, 60], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[46, Y]] }, 60],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[50, Y]] }, 80],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[140, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[46, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    hari_jizo: [g('especial'), { alvos: [[44, Y], [-44, Y + 10]] }, 110],
    katon_endan: [g('jutsu'), { alvos: [[170, Y]] }, 110],
    combo_sannin: [g('sequencia'), { alvos: [[46, Y]] }, 130],
    ranjishigami: [g('sequencia_cima'), { alvos: [[80, Y]] }, 130],
    yomi_numa: [g('sequencia_baixo'), { alvos: [[85, Y], [110, Y + 14]] }, 160],
    oleo: [g('sequencia_pulo'), { alvos: [[150, Y]] }, 110],
    oleo_fogo: [g('sequencia_pulo'), { alvos: [[150, Y]] }, 190, (i) => { if (i === 80) { L.chakra = L.chakraMax; L.usarGolpe('jutsu'); } }],
    gamaken: [g('sequencia_cima_pulo'), { alvos: [[260, Y], [330, Y + 12]] }, 650],
    rasengan: [g('sequencia_baixo_pulo'), { alvos: [[60, Y]] }, 120],
    gamayu_endan: [() => { L.chakra = L.chakraMax; L.modos.ativar('gamayu_endan', {}); }, { x: 40, alvos: [[470, Y], [560, Y + 14]] }, 600],
    // Modo Sábio (cada gravação começa já transformado, menos a entrada)
    sabio_entrada: [() => { L.chakra = L.chakraMax; L.modos.ativar('sabio', {}); }, { alvos: [[300, Y]] }, 130],
    sabio_combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 120, (i) => { if (i < 40) L.atacar(); }, sab],
    sabio_corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[150, Y]] }, 90, (i) => { K.k.direita.isDown = i < 24; K.correndo = i < 24; if (i === 22) L.atacar(); }, sab],
    sabio_aereo: [() => L.pular(), { alvos: [[46, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }, sab],
    kawazu_kumite: [g('especial'), { alvos: [[80, Y]] }, 80, null, sab],
    senpo_endan: [g('jutsu'), { alvos: [[180, Y]] }, 110, null, sab],
    combo_sabio: [g('sequencia'), { alvos: [[50, Y]] }, 140, null, sab],
    kebari_senbon: [g('sequencia_cima'), { alvos: [[120, Y], [170, Y + 12]] }, 110, null, sab],
    gamakumite: [g('sequencia_baixo'), { alvos: [[60, Y]] }, 120, null, sab],
    investida_sabio: [g('sequencia_pulo'), { x: 40, alvos: [[150, Y]] }, 110, null, sab],
    goemon: [g('sequencia_cima_pulo'), { alvos: [[110, Y], [170, Y + 14]] }, 160, null, sab],
    odama: [g('sequencia_baixo_pulo'), { alvos: [[60, Y]] }, 130, null, sab],
    gamarinsho: [() => { L.chakra = L.chakraMax; L.modos.ativar('gamarinsho', {}); }, { alvos: [[90, Y], [140, Y + 14]] }, 300, null, sab],
    odama_gigante: [() => { L.chakra = L.chakraMax; L.modos.ativar('odama_gigante', {}); }, { x: 250, alvos: [[100, Y], [170, Y + 14], [-90, Y + 6]] }, 200, null, sab],
    sabio_movimento: [() => {}, { x: 60, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 50 || (i >= 60 && i < 120); K.correndo = i >= 60 && i < 120; if (i === 150) L.pular(); }, sab],
    // comuns
    movimento: [() => {}, { x: 10, alvos: [] }, 220, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 160) L.pular(); }],
    carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }],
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
