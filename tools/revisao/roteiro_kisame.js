// Roteiro das gravações do Kisame (artefato "Golpes do Kisame"). Depende de capturar_golpes.js + ncCap.iniciar() já feitos.
// Uso: await fetch('/tools/revisao/roteiro_kisame.js').then(r=>r.text()).then(eval); await ncRoteiro.rodar(['combo','ataque1',...]);
// 'ko' deixa o lutador morto: gravar por último e recarregar a página.
// Slots de data/golpes/kisame.json (Frente 4, 2026-12-14): forma 'tubarao' e secreto 'suiro_same' (não sai na forma).
// Atenção: o depois(i) do capturar_golpes só recebe i PAR (passo 2): gatilhos sempre em número par.
window.ncRoteiro = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const g = (sl) => () => { L.chakra = L.chakraMax; L.usarGolpe(sl); };
  const semForma = () => { if (L.forma) L.destransformar(true); L.exaustao = null; };
  // Fusão já pronta antes de gravar (entrada de 60 q + respingo).
  const tub = () => { semForma(); L.modos.usados?.clear?.(); L.modos.recargas?.clear?.();
    L.chakra = L.chakraMax; L.modos.ativar('tubarao', {}); C.P(110); L.chakra = L.chakraMax; C.esconderTextos(); };
  const tudo = {
    // forma normal (Samehada)
    combo: [() => L.atacar(), { alvos: [[50, Y], [84, Y + 12]] }, 120, (i) => { if (i < 40) L.atacar(); }],
    ataque1: [() => L.usarGolpe('ataque1'), { alvos: [[50, Y]] }, 60], ataque2: [() => L.usarGolpe('ataque2'), { alvos: [[50, Y]] }, 60],
    ataque3: [() => L.usarGolpe('ataque3'), { alvos: [[54, Y]] }, 80],
    corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[150, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }],
    aereo: [() => L.pular(), { alvos: [[50, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }],
    samehada_devora: [g('especial'), { alvos: [[55, Y]] }, 110],
    suikodan: [g('jutsu'), { alvos: [[200, Y]] }, 120],
    bakusui_shoha: [g('sequencia'), { alvos: [[160, Y], [220, Y + 14]] }, 160],
    goshokuzame: [g('sequencia_cima'), { alvos: [[70, Y], [-70, Y + 10]] }, 120],
    mizu_bunshin: [g('sequencia_baixo'), { alvos: [[140, Y], [190, Y + 14]] }, 300],
    suiro_same_odori: [() => { L.chakra = L.chakraMax; L.modos.ativar('suiro_same', {}); }, { alvos: [[110, Y], [170, Y + 14]] }, 300],
    // Fusão com a Samehada (cada gravação começa já transformado, menos a entrada)
    fusao_entrada: [() => { L.chakra = L.chakraMax; L.modos.ativar('tubarao', {}); }, { alvos: [[300, Y]] }, 130],
    fusao_combo: [() => L.atacar(), { alvos: [[50, Y], [84, Y + 12]] }, 120, (i) => { if (i < 40) L.atacar(); }, tub],
    fusao_corrida: [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 60, alvos: [[150, Y]] }, 90, (i) => { K.k.direita.isDown = i < 24; K.correndo = i < 24; if (i === 22) L.atacar(); }, tub],
    fusao_aereo: [() => L.pular(), { alvos: [[50, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }, tub],
    mordida_dupla: [g('especial'), { alvos: [[70, Y]] }, 100, null, tub],
    tubarao_do_rugido: [g('jutsu'), { alvos: [[190, Y]] }, 120, null, tub],
    fusao_bakusui: [g('sequencia'), { alvos: [[160, Y]] }, 160, null, tub],
    fusao_goshokuzame: [g('sequencia_cima'), { x: 20, alvos: [[190, Y], [250, Y + 14]] }, 150, null, tub],
    investida_submersa: [g('sequencia_baixo'), { x: 40, alvos: [[160, Y]] }, 120, null, tub],
    fusao_dominio: [() => { L.chakra = L.chakraMax; L.modos.ativar('dominio_tubarao', {}); }, { x: 120, alvos: [[110, Y], [190, Y + 16], [-90, Y + 8]] }, 340, null, tub],
    fusao_movimento: [() => {}, { x: 60, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 50 || (i >= 60 && i < 120); K.correndo = i >= 60 && i < 120; if (i === 150) L.pular(); }, tub],
    fusao_fim: [() => { L.destransformar(); }, { alvos: [] }, 80, null, tub],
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
