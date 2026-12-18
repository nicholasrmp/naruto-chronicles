// Roteiro das gravações da Tsunade (artefato "Golpes da Tsunade"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_tsunade.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','okasho',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Slots de data/golpes/tsunade.json (Frente 4, 2026-12-15): forma 'byakugo', secretos 'tsutenkyaku' (fora da forma) e 'rajada_byakugo' (só na forma; rodada 2; secretos refeitos na rodada 3).
// Atenção: o depois(i) do capturar_golpes só recebe i PAR (passo 2): gatilhos sempre em número par.
// Gravar as de forma normal FORA do lote do Byakugō (a anterior pode deixar a forma no 1º quadro, como aconteceu no Kisame).
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const g = (sl) => () => { L.chakra = L.chakraMax; L.usarGolpe(sl); };
  const semForma = () => { if (L.forma) L.destransformar(true); L.exaustao = null; };
  // Byakugō já ativo antes de gravar (entrada de 60 q).
  const byak = () => { semForma(); L.modos.usados?.clear?.(); L.modos.recargas?.clear?.();
    L.chakra = L.chakraMax; L.modos.ativar('byakugo', {}); C.P(80); L.chakra = L.chakraMax; C.esconderTextos(); };
  const tudo = {
    // forma normal
    combo: [() => L.atacar(), { alvos: [[50, Y], [84, Y + 12]] }, 130, (i) => { if (i < 44) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[50, Y]] }, 60], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[50, Y]] }, 60],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[54, Y]] }, 90],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[150, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[50, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    okasho: [g('especial'), { alvos: [[70, Y], [150, Y + 10]] }, 110],
    katsuyu: [g('jutsu'), { alvos: [[150, Y], [190, Y + 14]] }, 420],
    investida: [g('sequencia'), { alvos: [[110, Y]] }, 90],
    chute_do_ceu: [g('sequencia_cima'), { alvos: [[45, Y]] }, 120],
    shosen: [() => { L.vida = L.vidaMax * 0.4; L.chakra = L.chakraMax; L.usarGolpe('sequencia_baixo'); }, { alvos: [] }, 90],
    tsutenkyaku: [() => { L.chakra = L.chakraMax; L.modos.ativar('tsutenkyaku', {}); }, { x: 330, alvos: [[90, Y], [170, Y + 14], [-110, Y + 6]] }, 350],
    // Byakugō (cada gravação começa já na forma, menos a entrada)
    byakugo_entrada: [() => { L.chakra = L.chakraMax; L.modos.ativar('byakugo', {}); }, { alvos: [[300, Y]] }, 110],
    byakugo_combo: [() => L.atacar(), { alvos: [[50, Y], [84, Y + 12]] }, 210, (i) => { if (i < 120) L.atacar(); }, byak],
    byakugo_corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[150, Y]] }, 90, (i) => { K.k.direita.isDown = i < 24; K.correndo = i < 24; if (i === 22) L.atacar(); }, byak],
    byakugo_aereo: [() => L.pular(), { alvos: [[50, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }, byak],
    byakugo_okasho: [g('especial'), { alvos: [[70, Y], [170, Y + 10]] }, 110, null, byak],
    byakugo_regenera: [() => L.receberGolpe(bon(), { nome: 'rg', dano: 400, atordoamento: 10, empurrao: 4 }), { alvos: [[60, Y]] }, 160, (i) => { if (i === 0) L.vida = L.vidaMax * 0.5; }, byak],
    byakugo_tsutenkyaku: [() => { L.chakra = L.chakraMax; L.modos.ativar('rajada_byakugo', {}); }, { x: 120, alvos: [[50, Y], [84, Y + 12], [118, Y - 6]] }, 300, null, byak],
    byakugo_movimento: [() => {}, { x: 60, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 50 || (i >= 60 && i < 120); K.correndo = i >= 60 && i < 120; if (i === 150) L.pular(); }, byak],
    byakugo_fim: [() => { L.destransformar(); }, { alvos: [] }, 90, null, byak],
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
