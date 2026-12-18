// Roteiro genérico para gravar um INIMIGO jogando com ele (?personagem=<id>). Depende de capturar_golpes.js + ncCap.iniciar().
// Grava: movimento, combo, cada golpe declarado em def.golpes, dano_caido e ko (ko por último: o lutador morre; recarregue depois).
// Uso: await fetch('/tools/revisao/roteiro_inimigos.js').then(r=>r.text()).then(eval); await ncRoteiroIni.rodar();
window.ncRoteiroIni = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const anims = new Set(Object.keys(L.def.animacoes || {}));
  const dur = (g) => { const d = (g.inicio || 0) + (g.ativo || 0) + (g.recuperacao || 0); return Math.max(60, Math.min(170, d + (g.projetil || g.tipo === 'projetil' ? 70 : 34))); };
  const perto = (g) => { const c = g?.caixa || {}; return Math.round(Math.max(24, Math.min(90, (c.x ?? 20) + (c.largura ?? 40) * 0.5))); };
  const longe = (g) => !!(g.projetil || g.tipo === 'projetil' || g.alcance > 90 || (!g.caixa && /jutsu|especial/.test(g._nome)));   // golpe com caixa = corpo a corpo
  const tudo = {
    movimento: [() => {}, { x: 140, alvos: [] }, anims.has('pulo') ? 200 : 140, (i) => {
      K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = anims.has('correr') && i >= 70 && i < 130; if (i === 150 && anims.has('pulo')) L.pular(); }],
    combo: [() => L.atacar(), { alvos: [[perto(L.def.golpes?.ataque1), Y]] }, 110, (i) => { if (i < 46) L.atacar(); }],
  };
  for (const [nome, g] of Object.entries(L.def.golpes || {})) {
    g._nome = nome;
    tudo[nome] = [() => L.usarGolpe(nome), { alvos: longe(g) ? [[90, Y], [150, Y]] : [[perto(g), Y], [perto(g) + 47, Y]] }, dur(g)];
  }
  tudo.dano_caido = [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 260, alvos: [[120, Y]] }, 190,
    (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }];
  tudo.ko = [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 260, alvos: [[120, Y]] }, 110];
  return { tudo, chaves: Object.keys(tudo), async rodar(chaves = Object.keys(tudo)) {
    const out = [];
    for (const k of chaves) {
      const [acao, prep, passos, dep] = tudo[k];
      C.prep({ x: 200, y: 290, ...prep }); C.P(60);
      const log = [], vs = C.s.inimigos.filter((e) => e.vivo && e.x < 2000), v0 = vs.map((e) => e.vida);
      let r;
      try {
        r = await C.gravar(`${id}_${k}`, acao, { passos, depois: (i) => { const x = `${L.golpe?.nome || L.estado}/${L.animAtual}`; if (log[log.length - 1] !== x) log.push(x); dep && dep(i); } });
      } catch (e) { out.push(`${k} ERRO ${e.message}`); continue; }
      for (const t of Object.values(K.k)) t.isDown = false; K.correndo = false;
      out.push(`${k} ${r.acao} q${r.quadros} ${r.res} | ${log.slice(0, 6).join(' ')} | dano ${vs.map((e, i) => v0[i] - e.vida).join(',')}`);
    }
    return out;
  } };
})();
