// Roteiro das gravações do Chōji (artefato "Golpes do Chōji"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_choji.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Slots de data/golpes/choji.json (Frente 4, 2026-12-13); amplificações pilula_verde/pilula_amarela e transformação borboleta.
// Atenção: o depois(i) do capturar_golpes só recebe i PAR (passo 2): gatilhos sempre em número par.
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const G = { esmagamento: 'especial', nikudan: 'jutsu', combo_akimichi: 'sequencia', punho_gigante: 'sequencia_cima', salto: 'sequencia_baixo',
    hari: 'sequencia_pulo', braco: 'sequencia_cima_pulo', baika: 'sequencia_baixo_pulo' };
  const g = (sl) => () => { L.chakra = L.chakraMax; L.usarGolpe(sl); };
  const semForma = () => { if (L.forma) L.destransformar(true); L.exaustao = null; };
  // Borboleta já pronta antes de gravar (verde → amarela → borboleta, com os requisitos de vida).
  const borb = () => { semForma(); L.modos.usados?.clear?.(); L.modos.recargas?.clear?.();
    L.chakra = L.chakraMax; L.modos.ativar('pilula_verde', {}); C.P(70);
    L.vida = L.vidaMax * 0.5; L.chakra = L.chakraMax; L.modos.ativar('pilula_amarela', {}); C.P(70);
    L.vida = L.vidaMax * 0.25; L.chakra = L.chakraMax; L.modos.ativar('borboleta', {}); C.P(115); L.chakra = L.chakraMax; C.esconderTextos(); };
  const setas = (d) => { for (const k of ['direita', 'esquerda', 'cima', 'baixo']) K.k[k].isDown = !!d[k]; };
  const tudo = {
    // forma normal
    combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 120, (i) => { if (i < 40) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[46, Y]] }, 60], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[46, Y]] }, 60],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[46, Y]] }, 80],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[130, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[46, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    esmagamento: [g('especial'), { alvos: [[50, Y], [-50, Y + 10]] }, 110],
    nikudan: [g('jutsu'), { x: 100, alvos: [[160, Y], [250, Y + 18]] }, 230, (i) => {
      if (i < 24) return; if (i < 110) setas({ direita: true }); else if (i < 150) setas({ esquerda: true, baixo: true }); else setas({ esquerda: true }); }],
    combo_akimichi: [g('sequencia'), { alvos: [[46, Y]] }, 120],
    punho_gigante: [g('sequencia_cima'), { alvos: [[90, Y]] }, 110],
    salto: [g('sequencia_baixo'), { alvos: [[40, Y], [62, Y + 12]] }, 120],
    hari: [g('sequencia_pulo'), { x: 100, alvos: [[150, Y], [230, Y + 10]] }, 200, (i) => { if (i >= 24) setas(i < 100 ? { direita: true } : { esquerda: true }); }],
    braco: [g('sequencia_cima_pulo'), { alvos: [[80, Y - 12], [120, Y + 12]] }, 110],
    baika: [g('sequencia_baixo_pulo'), { alvos: [[80, Y]] }, 240],
    pilula_verde: [() => { L.chakra = L.chakraMax; L.modos.ativar('pilula_verde', {}); }, { alvos: [[60, Y]] }, 150, (i) => { if (i === 80) L.usarGolpe('ataque3'); }],
    pilula_amarela: [() => { L.vida = L.vidaMax * 0.5; L.chakra = L.chakraMax; L.modos.ativar('pilula_amarela', {}); }, { alvos: [[60, Y]] }, 150, (i) => { if (i === 80) L.usarGolpe('ataque3'); },
      () => { semForma(); L.modos.ativar('pilula_verde', {}); C.P(70); }],
    // forma Borboleta (cada gravação começa já transformado, menos a entrada)
    borboleta_entrada: [() => { L.vida = L.vidaMax * 0.25; L.chakra = L.chakraMax; L.modos.ativar('borboleta', {}); }, { alvos: [[300, Y]] }, 150, null,
      () => { semForma(); L.modos.ativar('pilula_verde', {}); C.P(70); L.vida = L.vidaMax * 0.5; L.chakra = L.chakraMax; L.modos.ativar('pilula_amarela', {}); C.P(70); }],
    borboleta_combo: [() => L.atacar(), { alvos: [[46, Y], [80, Y + 12]] }, 120, (i) => { if (i < 40) L.atacar(); }, borb],
    borboleta_corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[140, Y]] }, 90, (i) => { K.k.direita.isDown = i < 24; K.correndo = i < 24; if (i === 22) L.atacar(); }, borb],
    borboleta_aereo: [() => L.pular(), { alvos: [[46, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }, borb],
    borboleta_explosao: [g('especial'), { alvos: [[50, Y], [-50, Y + 10]] }, 120, null, borb],
    borboleta_punho: [g('jutsu'), { alvos: [[100, Y]] }, 120, null, borb],
    borboleta_cinco_socos: [g('sequencia'), { alvos: [[46, Y]] }, 130, null, borb],
    borboleta_ascendente: [g('sequencia_cima'), { alvos: [[46, Y]] }, 120, null, borb],
    borboleta_esmagamento: [g('sequencia_baixo'), { alvos: [[60, Y], [100, Y + 14]] }, 120, null, borb],
    borboleta_investida: [g('sequencia_pulo'), { x: 40, alvos: [[140, Y]] }, 110, null, borb],
    borboleta_bracos: [g('sequencia_cima_pulo'), { alvos: [[80, Y - 12], [120, Y + 12]] }, 120, null, borb],
    borboleta_chodan: [g('sequencia_baixo_pulo'), { alvos: [[70, Y]] }, 150, null, borb],
    borboleta_movimento: [() => {}, { x: 60, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 50 || (i >= 60 && i < 120); K.correndo = i >= 60 && i < 120; if (i === 150) L.pular(); }, borb],
    borboleta_carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }, borb],
    borboleta_dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 130, alvos: [[60, Y]] }, 220, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }, borb],
    borboleta_exaustao: [() => { L.formaQ = 1; }, { alvos: [] }, 400, null, borb],
    // comuns
    movimento: [() => {}, { x: 10, alvos: [] }, 220, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 160) L.pular(); }],
    carregar_defesa: [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }],
    dano_caido: [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 130, alvos: [[60, Y]] }, 220, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }],
    vitoria: [() => L.mudar('vitoria'), { alvos: [] }, 110],
    ko: [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 130, alvos: [[60, Y]] }, 110],
  };
  return { G, tudo, chaves: Object.keys(tudo), async rodar(chaves) {
    const out = [];
    for (const k of chaves) {
      const [acao, prep, passos, dep, pre] = tudo[k];
      L.modos.recargas?.clear?.();
      semForma();
      try { L.modos.encerrarTudo(true); } catch (e) { /* sem modos ativos */ }
      L.exaustao = null;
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
