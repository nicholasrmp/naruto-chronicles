// Teste do Lote 3 (cooldown por slot, custo, velAtaque, alcance) — docs/SPEC_comandos_formas.md §4. Cobre T3.1 a T3.5 (+ custo e buff cooldown).
// Uso: await fetch('/tools/testes/recargas.js').then(r=>r.text()).then(eval); await testarRecargas('naruto')
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step.
window.testarRecargas = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'recargas');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { bus, EV } = await import('/src/core/EventBus.js');
  let s, L, k;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; k = s.controles[0].k;
  let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
  soltar(); passo(50);
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
  const buff = (b) => { L.def = { ...L.defBase, buffs: b }; };               // injeta buffs sem mexer no cache (defBase intacto)
  const limpa = () => { if (L.forma) L.destransformar(); L.modos.recargas.clear(); L.def = L.defBase; L.recalcularDef(); };
  const prep = (dist = 40) => {
    soltar(); passo(80); limpa();
    L.modos.encerrarAmp(); L.modos.perm.length = 0; L.modos.usados.clear();
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0];
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; if (e.estado !== 'parado') e.mudar('parado');
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 200), cam + 520); L.x = e.x - dist; L.y = e.y; L.z = 0; L.olhar = 1; e.olhar = -1;
    passo(3); return e;
  };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const dicas = [], rec = [];
  const aoD = (d) => dicas.push(d.texto), aoR = (d) => rec.push(d);
  bus.on(EV.DICA, aoD); bus.on(EV.RECARGA, aoR);
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.receberGolpe = (a, gg) => { const r = o(a, gg); if (r && a === L) e.hits++; return r; }; return () => { e.receberGolpe = o; }; };

  tentar('T3.1', () => {
    const e = prep(300); dicas.length = 0; rec.length = 0;
    const cd = L.def.golpes.sequencia.cooldown;
    reg('T3.1 JSON: sequencia tem cooldown 3', cd === 3, `${cd}`);
    const ok1 = L.usarGolpe('sequencia'); const c0 = L.chakra;
    reg('T3.1 1º uso sai e emite EV.RECARGA', ok1 && rec.length === 1 && rec[0].golpe === 'sequencia' && rec[0].tempoMax === 3 && rec[0].indice === L.indice, JSON.stringify(rec));
    const n1 = ate(() => L.estado !== 'golpe'); passo(170 - n1); const c1 = L.chakra;
    dicas.length = 0; const ok2 = L.usarGolpe('sequencia');
    reg('T3.1 antes de 180 quadros recusa com "Recarregando"', !ok2 && dicas.includes('Recarregando'), `${ok2} ${dicas}`);
    reg('T3.1 recusa sem estado cansado e sem gastar chakra', L.estado !== 'cansado' && L.chakra >= c1 - 0.01, `${L.estado} ${c1}→${L.chakra}`);
    reg('T3.1 podeUsar acompanha a recarga', L.podeUsar('sequencia') === false, '');
    passo(15);
    reg('T3.1 depois de 180 quadros sai de novo', L.usarGolpe('sequencia'), `${L.modos.recargas.get('sequencia')}`);
  });
  tentar('T3.2', () => {
    prep(300); L.usarGolpe('sequencia'); ate(() => L.estado !== 'golpe');
    L.modos.ativar('k1', { teste: true }); passo(2); dicas.length = 0;
    reg('T3.2 forma tem sequencia própria', L.forma?.id === 'k1' && L.def.golpes.sequencia.nome !== L.defBase.golpes.sequencia.nome, `${L.def.golpes.sequencia.nome}`);
    reg('T3.2 sequencia da forma recusa (recarga do slot)', !L.usarGolpe('sequencia') && dicas.includes('Recarregando'), dicas.join('|'));
    reg('T3.2 outro slot da forma sai', L.usarGolpe('sequencia_baixo'), '');
  });
  tentar('T3.3', () => {
    const dur = () => { const e = prep(300); L.usarGolpe('ataque1'); return { n: ate(() => L.estado !== 'golpe'), ts: L.temSprite ? L.corpo.anims.timeScale : 1 }; };
    const a = dur(); prep(300); buff({ velAtaque: 1.2 }); L.usarGolpe('ataque1'); passo(2);
    const ts = L.temSprite ? L.corpo.anims.timeScale : 1.2; const n = 2 + ate(() => L.estado !== 'golpe'); limpa();
    const g1 = L.def.golpes.ataque1, tot = g1.inicio + g1.ativo + g1.recuperacao;
    reg('T3.3 sem buff dura ≈ inicio+ativo+recuperacao', Math.abs(a.n - tot) <= 2, `${a.n} vs ${tot}`);
    reg('T3.3 velAtaque 1,2: duração ≈ /1,2 (±2)', Math.abs(n - tot / 1.2) <= 2, `${n} vs ${(tot / 1.2).toFixed(1)}`);
    reg('T3.3 tira acelera junto (timeScale 1,2) e volta a 1', Math.abs(ts - 1.2) < 0.01 && (!L.temSprite || (passo(3), L.corpo.anims.timeScale === 1)), `${ts}`);
    const av = () => { prep(300); const x0 = L.x; L.usarGolpe('bote'); ate(() => L.estado !== 'golpe'); return L.x - x0; };
    const d0 = av(); buff({ velAtaque: 1.2 }); const d1 = av(); limpa();
    reg('T3.3 avanço total do bote igual com e sem buff (±2 px)', d0 > 30 && Math.abs(d1 - d0) <= 2, `${d0.toFixed(1)} vs ${d1.toFixed(1)}`);
  });
  tentar('T3.4', () => {
    const c = L.def.golpes.ataque1.caixa, fora = Math.round(c.x + c.largura * 1.2 + 11);   // 11 = LARGURA_CORPO/2 - 1: dentro de ×1,2, fora do alcance normal
    const acerta = (dist, b) => { const e = prep(dist); if (b) buff(b); const v0 = e.vida; L.usarGolpe('ataque1'); passo(25); const r = v0 - e.vida > 0; limpa(); return r; };
    reg('T3.4 sem buff não acerta a largura × 1,2', !acerta(fora, null), `fora ${fora}`);
    reg('T3.4 alcance 1,35 acerta o mesmo boneco', acerta(fora, { alcance: 1.35 }), `fora ${fora}`);
    reg('T3.4 cache do JSON intocado', L.defBase.golpes.ataque1.caixa.largura === c.largura, `${L.defBase.golpes.ataque1.caixa.largura}`);
  });
  tentar('T3.5', () => {
    const rodar = (b, golpe, forma, dist = 40) => {
      const e = prep(dist); if (forma) { L.modos.ativar(forma, { teste: true }); passo(2); }
      if (b) L.def = { ...L.def, buffs: b }; L.chakra = L.chakraMax; const fim = contar(e);
      L.usarGolpe(golpe); ate(() => L.estado !== 'golpe', 600); passo(10); const n = e.hits; fim(); limpa(); return n;
    };
    // Lote 10: a Fúria das Garras (3 acertos) passou do slot U para FJ ('sequencia') e o Rasengan (3 acertos) de FK para BK ('sequencia_baixo_pulo')
    const f0 = rodar(null, 'sequencia', 'k1', 50), f1 = rodar({ velAtaque: 1.2 }, 'sequencia', 'k1', 50);
    reg('T3.5 Fúria: mesmo número de acertos com e sem velAtaque (3)', f0 === 3 && f0 === f1, `${f0} vs ${f1}`);
    const r0 = rodar(null, 'sequencia_baixo_pulo'), r1 = rodar({ velAtaque: 1.2 }, 'sequencia_baixo_pulo');
    reg('T3.5 Rasengan: mesmo número de acertos com e sem velAtaque (3)', r0 === 3 && r0 === r1, `${r0} vs ${r1}`);
  });
  tentar('T3.6', () => {
    prep(300); buff({ custo: 1.5, cooldown: 0.5 }); L.chakra = 100; rec.length = 0;
    L.usarGolpe('sequencia');
    reg('T3.6 custo × buff (20 → 30)', Math.abs(100 - L.chakra - 30) < 0.5, `${100 - L.chakra}`);
    reg('T3.6 cooldown × buff (3 s → 1,5 s)', rec[0]?.tempoMax === 1.5 && Math.abs(L.modos.recargas.get('sequencia') - 90) <= 1, JSON.stringify(rec[0]));
    limpa();
  });
  tentar('T3.7', () => {
    const exp = L.modos.exportar(); prep(300); L.usarGolpe('sequencia'); const e2 = L.modos.exportar();
    reg('T3.7 recarga de golpe atravessa a troca de parte (exportar)', e2.recargas.sequencia > 0, JSON.stringify(e2.recargas));
    limpa();
  });

  bus.off(EV.DICA, aoD); bus.off(EV.RECARGA, aoR);
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'recargas pronto';
