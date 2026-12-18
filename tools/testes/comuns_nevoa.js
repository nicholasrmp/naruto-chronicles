// Golpes do ninja comum da Névoa (2026-12-12, pedido da Frente 1). Os outros 3 comuns da Névoa (caçador, kunoichi, arpoador)
// foram cancelados pelo usuário no mesmo dia; os testes deles estão no histórico da Frente 4 (os golpes, em data/golpes/_antigo/).
// Uso: await fetch('/tools/testes/comuns_nevoa.js').then(r=>r.text()).then(eval); await testarComunsNevoa()
// Devolve { total, passaram, falhas, tudo, med }. Deixa window.CN = { s, L, inim, usar, passo, x0, y } para fotos.
// Mesmo esquema do jutsus_comuns.js: inimigos criados como a fase cria (sem IA), alvo = Naruto parado, golpes reais.
window.testarComunsNevoa = async function (fase = 'lago_nevoa') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'comuns_nevoa');
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  const antes = g.scene.getScene('Stage')?.jogadores?.[0];
  g.scene.start('Stage', { faseId: fase, personagens: ['naruto'] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.jogadores[0] !== antes && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(10);
  const s = g.scene.getScene('Stage'); s.terminarOnda = () => {};
  const L = s.jogadores[0], y = Math.round((s.chao.yMin + s.chao.yMax) / 2), x0 = s.cameras.main.scrollX + 140;
  const ids = ['ninja_nevoa'];
  const inim = {};
  for (const id of ids) { const E = new Lutador(s, Dados.personagem(s, id), { x: x0 - 3000, y, equipe: 'inimigo', olhar: 1 }); E.kawarimiRecarga = 99999; s.inimigos.push(E); inim[id] = E; }
  const meus = new Set(Object.values(inim));
  const limpar = () => { s.ias.length = 0; for (const e of s.inimigos) if (!meus.has(e)) e.destruir(); s.inimigos = s.inimigos.filter((e) => meus.has(e)); };
  const log = []; const rec = L.receberGolpe.bind(L);
  L.receberGolpe = (a, gg) => { const r = rec(a, gg); if (r && r !== 'kawarimi') log.push({ id: (a.dono || a).id, nome: gg.nome, ev: String(gg.evento) }); return r; };
  const prepL = (x, dy) => { L.x = x; L.y = y + dy; L.vida = L.vidaMax = 99999; L.invencivel = 0; L.kawarimiRecarga = 99999; L.golpe = null; L.z = 0; L.vz = 0; L.olhar = -1; L.status?.limpar?.(null, true); if (L.estado !== 'parado') L.mudar('parado'); };
  // usar(id, golpe, dist, dy, quadros, aoQuadro): inimigo em x0 olhando para a direita, Naruto a `dist` px (olhando para ele)
  const usar = (id, golpe, dist, dy = 0, quadros = 100, aoQuadro = null) => {
    limpar(); for (const E of meus) { E.x = x0 - 3000; E.projeteis.forEach((p) => p.destruir?.()); E.projeteis.length = 0; }
    const E = inim[id]; E.x = x0; E.y = y; E.olhar = 1; E.golpe = null; E.z = 0; E.vz = 0; E.invencivel = 0;
    E.modos?.recargas?.clear?.(); E.status?.limpar?.(null, true);
    E.chakra = E.chakraMax; if (E.estado !== 'parado') E.mudar('parado');
    prepL(x0 + dist, dy); log.length = 0;
    const ok = E.usarGolpe(golpe); let maxProj = 0, fimGolpe = null;
    for (let i = 0; i < quadros; i++) {
      passo(1); limpar(); aoQuadro?.(i + 1, E);
      maxProj = Math.max(maxProj, E.projeteis.length);
      if (fimGolpe == null && E.estado !== 'golpe') fimGolpe = i + 1;
    }
    return { ok, maxProj, fimGolpe, hits: log.map((h) => h.ev), vida: L.vidaMax - L.vida, dx: Math.round(L.x - E.x), proj: E.projeteis.length };
  };
  const tudo = [], med = {};
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const def = (id) => Dados.personagem(s, id);
  try {
    // 0. dados
    const nomes = [def('ninja_nevoa').golpes.jutsu.nome, def('ninja_nevoa').golpes.especial.nome];
    reg('0.1 nomes dos 2 golpes', JSON.stringify(nomes) === JSON.stringify(["Onda d'água", 'Sumir na névoa']), JSON.stringify(nomes));
    const lista = s.cache.json.get('inimigos')?.inimigos || [];
    reg('0.2 só o ninja da Névoa na lista (os 3 cancelados saíram)', lista.includes('ninja_nevoa') && !['cacador_nevoa', 'kunoichi_nevoa', 'arpoador_nevoa'].some((i) => lista.includes(i)), '');
    reg('0.3 tiras próprias caem na tira certa enquanto não existem', ['sopro_agua', 'sumir_nevoa'].every((a) => inim.ninja_nevoa.resolverAnim(a)), '');
    reg('0.4 IA: o ninja usa o Sumir na névoa', def('ninja_nevoa').ia.repertorio[0].golpe === 'especial', '');

    // 1. Onda d'água (ninja_nevoa jutsu)
    let r = med.onda = usar('ninja_nevoa', 'jutsu', 70, 0, 50);
    reg('1.1 Onda d\'água acerta a 70 px e empurra (≥ 100 px no fim)', r.hits.length === 1 && r.dx >= 100, `${JSON.stringify(r.hits)} dx ${r.dx}`);
    reg('1.2 molha o alvo', L.status.tem('molhado'), '');
    r = usar('ninja_nevoa', 'jutsu', 150, 0, 50);
    reg('1.3 cone curto: a 150 px não pega', r.hits.length === 0, JSON.stringify(r.hits));

    // 2. Sumir na névoa (ninja_nevoa especial)
    let oculto = null, xDepois = null;
    r = med.sumir = usar('ninja_nevoa', 'especial', 160, 0, 60, (q, E) => { if (q === 16) oculto = !E.corpo.visible || E.corpo.alpha < 0.1; if (q === 26) xDepois = Math.round(E.x - L.x); });
    reg('2.1 some no meio do golpe (corpo oculto no quadro 16)', oculto === true, String(oculto));
    reg('2.2 reaparece às costas do alvo (lado de trás, ≤ 60 px depois do empurrão) e corta 1 vez', xDepois != null && xDepois > 0 && xDepois <= 60 && r.hits.length === 1, `x-alvo ${xDepois} ${JSON.stringify(r.hits)}`);

  } catch (e) { reg('EXCEÇÃO', false, e.message + ' ' + (e.stack || '').split('\n')[1]); }
  window.CN = { s, L, inim, usar, passo, x0, y };
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, med };
};
