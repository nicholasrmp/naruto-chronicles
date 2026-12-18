// Teste do Lote 9 (limpeza e troca de parte) — docs/SPEC_comandos_formas.md D7 e §4 Lote 9 (T9.1 a T9.5).
// Uso: await fetch('/tools/testes/limpeza.js').then(r=>r.text()).then(eval); await testarLimpeza('naruto')
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step. Sem `?liberar=tudo`.
window.testarLimpeza = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'limpeza');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { bus, EV } = await import('/src/core/EventBus.js');
  let s, L;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = async (nome, fn) => { try { await fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  const evF = [], evS = [];
  const aoF = (d) => evF.push(d), aoS = (d) => evS.push(d);
  bus.on(EV.FORMA, aoF); bus.on(EV.STATUS, aoS);
  const timers = () => s.time._active.length + s.time._pendingInsertion.length;
  const ouvintes = () => bus.eventNames().reduce((n, e) => n + bus.listenerCount(e), 0);

  // Começa a fase do zero (os inimigos ficam sem IA e o jogador não morre sozinho)
  const nova = async (parte) => {
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens: [id], ...(parte != null ? { parte } : {}) });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 40)); }
    passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0];
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0;
    const k = s.controles[0].k; let m0 = 0;
    while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }   // anda até a 1ª onda aparecer
    k.direita.isDown = false; passo(30); s.ias.length = 0;
    L.vida = L.vidaMax = 999999; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    evF.length = 0; evS.length = 0;
  };
  // Liga tudo: forma k1 + amplificação + secreto (Gamabunta) + veneno + clones
  const ligar = () => {
    L.chakra = L.chakraMax; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    L.modos.recargas.delete('jutsu'); L.usarGolpe('jutsu'); passo(50);   // clones do Clone das Sombras (modo lutar)
    L.modos.ativar('k1', { teste: true });
    const amp = L.modos.ativar('kyubi');
    L.modos.ativar('gamabunta', { teste: true });
    L.status.aplicar('veneno', {});
    return amp;
  };
  const entidades = () => L.projeteis.filter((p) => p.entidade && p.vivo !== false);
  const ativo = () => !!L.forma || !!L.modos.amp || L.modos.perm.length > 0 || L.modos.secs.length > 0 || L.status.lista().length > 0 || entidades().length > 0;
  const vazio = () => !L.forma && !L.modos.amp && !L.modos.perm.length && !L.modos.secs.length && L.def === L.defBase && !L.status.lista().length
    && !L.status.tem('veneno') && !L.projeteis.some((p) => p.entidade) && !L.formaBrilho && !L.fxManto && !(L.caudaSpr?.visible);
  const avisos = () => {
    const f = (tp) => evF.some((x) => x.tipo === tp && x.tempo === 0);
    return { forma: f('forma'), amplificacao: f('amplificacao'), secreto: f('secreto'), status: evS.some((x) => x.status.length === 0) };
  };
  const checa = (rotulo, extra = {}) => {
    const a = avisos();
    reg(`${rotulo}: forma, amp, secreto, status e entidades limpos (def === defBase)`, vazio(), `forma ${L.forma?.id} amp ${L.modos.amp?.id} secs ${L.modos.secs.length} status ${L.status.lista().length} ent ${L.projeteis.filter((p) => p.entidade).length} def===base ${L.def === L.defBase}`);
    reg(`${rotulo}: emitiu lutador:forma tempo 0 (forma, amplificação, secreto) e lutador:status vazio`, a.forma && a.amplificacao && a.secreto && a.status, JSON.stringify(a));
    for (const [k, v] of Object.entries(extra)) reg(`${rotulo}: ${k}`, v, '');
  };

  // ---- T9.2 morte ----
  await tentar('T9.2', async () => {
    await nova(); const t0 = timers(); const amp = ligar();
    reg('T9.2 preparo: amplificação, forma, secreto, veneno e clones ativos', amp && L.forma?.id === 'k1' && L.modos.amp && L.modos.secs.length && L.status.tem('veneno') && L.projeteis.filter((p) => p.entidade && p.lutar).length >= 1, `amp ${!!amp} forma ${L.forma?.id} secs ${L.modos.secs.length} ent ${L.projeteis.filter((p) => p.entidade).length}`);
    evF.length = 0; evS.length = 0;
    L.vida = 0; L.morrer();
    checa('T9.2 morte', { 'KO no mesmo quadro': L.estado === 'ko' });
    reg('T9.2 morte: nenhum timer novo além do atraso de derrota da cena', timers() <= t0 + 1, `${t0} -> ${timers()}`);
    await nova(); ligar(); const e = s.inimigos.find((x) => x.vivo);
    e.status.aplicar('veneno', {}); passo(2);
    const antes = e.status.fx.size; e.vida = 0; e.morrer();
    reg('T9.2 inimigo envenenado morto não deixa status nem sprite de status', !e.status.lista().length && e.status.fx.size === 0, `fx antes ${antes} depois ${e.status.fx.size}`);
  });

  // ---- T9.4 fase:fim ----
  await tentar('T9.4', async () => {
    await nova(); const t0 = timers(); ligar();
    const sapo = L.modos.secs.find((x) => x.tipo === 'invocacao')?.ent;
    evF.length = 0; evS.length = 0;
    L.aoFim({ vitoria: false });
    checa('T9.4 fase:fim', { 'Gamabunta destruído': !!sapo && sapo.vivo === false });
    reg('T9.4 fase:fim: sem timer novo', timers() <= t0, `${t0} -> ${timers()}`);
    passo(5);
    // ir ao Resultado e voltar à mesma fase: usados zerado
    L.modos.usados.add('kyubi');
    await nova();
    reg('T9.4 nova partida da mesma fase: usados zerado, sem recarga', L.modos.usados.size === 0 && L.modos.recargas.size === 0, `${[...L.modos.usados]}`);
  });

  // ---- troca (shutdown) e destruir ----
  await tentar('T9.3a', async () => {
    await nova(); const t0 = timers(); ligar(); evF.length = 0; evS.length = 0;
    L.limparCombate('troca');
    reg('T9.3 troca: tudo limpo e SEM lutador:forma/lutador:status (D7.1)', vazio() && evF.length === 0 && evS.length === 0, JSON.stringify({ forma: evF.length, status: evS.length }));
    reg('T9.3 troca: sem timer novo', timers() <= t0, `${t0} -> ${timers()}`);
  });
  await tentar('T9.3b', async () => {
    await nova(); const t0 = timers(); ligar(); evF.length = 0; evS.length = 0;
    L.destruir();
    reg('T9.3 destruir: tudo limpo', vazio() && L.removido, `forma ${L.forma?.id} secs ${L.modos.secs.length} ent ${L.projeteis.length}`);
    reg('T9.3 destruir: SEM lutador:forma/lutador:status (D7.1)', evF.length === 0 && evS.length === 0, JSON.stringify({ forma: evF.length, status: evS.length }));
    reg('T9.3 destruir: sem timer novo', timers() <= t0, `${t0} -> ${timers()}`);
  });

  // ---- T9.3 troca de parte: exportar/importar (com amplificação permanente sintética) ----
  await tentar('T9.3c', async () => {
    await nova();
    L.defBase = { ...L.defBase, amplificacoes: { ...L.defBase.amplificacoes, perm_t: { nome: 'Permanente de teste', permanente: true, custoChakra: 0, buffs: { movimento: 1.1 } } } };
    L.def = L.defBase; L.modos.lista = null;
    reg('T9.3 permanente ativa', L.modos.ativar('perm_t') && L.modos.perm.length === 1 && L.def.buffs.movimento === 1.1, '');
    ligar();
    const exp = L.modos.exportar();
    reg('T9.3 exportar: só usados, recargas e permanentes', Object.keys(exp).sort().join() === 'permanentes,recargas,usados' && exp.usados.includes('kyubi') && exp.recargas.kyubi > 0 && exp.permanentes.join() === 'perm_t', JSON.stringify(exp));
    L.limparCombate('troca');
    reg('T9.3 troca limpa a permanente', !L.modos.perm.length && L.def === L.defBase, '');
    const c0 = L.chakra; L.modos.importar(exp);
    reg('T9.3 importar: usados e recargas voltam, permanente reaplicada sem cobrar chakra', L.modos.usados.has('kyubi') && L.modos.recargas.get('kyubi') > 0 && L.modos.perm.length === 1 && L.def.buffs.movimento === 1.1 && L.chakra === c0, `${[...L.modos.usados]}`);
    L.modos.usados.add('teste_uma_vez');
    reg('T9.3 forma/amplificação temporária/status não voltam', !L.forma && !L.modos.amp && !L.status.lista().length, '');
  });

  // ---- T9.3 troca de parte de verdade (StageScene.proximaParte) ----
  await tentar('T9.3d', async () => {
    await nova(); const L0 = L; const ent0 = [];
    ligar(); L.modos.usados.add('furia_teste');
    const rec = L.modos.recargas.get('kyubi');
    s.proximaParte();
    for (let i = 0; i < 400 && !(s.parteIdx === 1 && s.jogadores?.[0] && s.jogadores[0] !== L0); i++) passo(1);
    const N = s.jogadores?.[0];
    reg('T9.3 proximaParte: a parte nova começou', s.parteIdx === 1 && N && N !== L0, `parteIdx ${s.parteIdx}`);
    if (!N) return;
    L = N;
    reg('T9.3 parte nova: nasce sem forma, amplificação, secreto, status nem entidades', vazio(), `forma ${L.forma?.id} amp ${L.modos.amp?.id} secs ${L.modos.secs.length} ent ${L.projeteis.length}`);
    reg('T9.3 parte nova: `usados` e recargas preservados (kyubi segue recusado)', L.modos.usados.has('kyubi') && L.modos.usados.has('furia_teste') && L.modos.recargas.get('kyubi') > 0 && !L.modos.podeAtivar('kyubi').ok, `usados ${[...L.modos.usados]} rec ${rec} -> ${L.modos.recargas.get('kyubi')}`);
    reg('T9.3 parte antiga: entidades destruídas', L0.projeteis.every((p) => !p.entidade) && !L0.forma && !L0.modos.amp, `${L0.projeteis.length}`);
  });

  // ---- T9.5 vazamento: 3 trocas de fase com tudo ativo ----
  await tentar('T9.5', async () => {
    const med = [];
    for (let k = 0; k < 3; k++) {
      await nova(); ligar(); passo(20);
      med.push({ ouvintes: ouvintes(), fim: bus.listenerCount(EV.FIM), objetos: s.children.list.filter((o) => o.texture?.key !== 'amb:folha').length, timers: timers(), ent: L.projeteis.length });
    }
    reg('T9.5 ouvintes do bus não crescem em 3 trocas', med[2].ouvintes <= med[0].ouvintes && med[1].ouvintes <= med[0].ouvintes, JSON.stringify(med.map((m) => m.ouvintes)));
    reg('T9.5 fase:fim: um ouvinte por jogador', med.every((m) => m.fim === med[0].fim), JSON.stringify(med.map((m) => m.fim)));
    reg('T9.5 objetos da cena não crescem (tolerância 6 de variação das ondas)', med[2].objetos <= med[0].objetos + 6, JSON.stringify(med.map((m) => m.objetos)));
    reg('T9.5 timers e entidades não crescem', med[2].timers <= med[0].timers + 1 && med[2].ent <= med[0].ent + 1, JSON.stringify(med.map((m) => [m.timers, m.ent])));
  });

  // ---- T9.1 timeout: tudo expira sozinho ----
  await tentar('T9.1', async () => {
    await nova(); ligar();
    L.modos.secs.forEach((e) => { e.q = 5; });
    if (L.modos.amp) L.modos.amp.q = 5;
    L.formaQ = 5;
    for (const [, a] of L.status.ativos) a.q = 5;
    evF.length = 0; evS.length = 0; passo(30);
    reg('T9.1 timeout: nada ativo e def === defBase', !L.forma && !L.modos.amp && !L.modos.secs.length && L.def === L.defBase && !L.status.lista().length, `forma ${L.forma?.id} amp ${L.modos.amp?.id} secs ${L.modos.secs.length}`);
    const a = avisos();
    reg('T9.1 timeout: eventos de apagar emitidos', a.forma && a.amplificacao && a.secreto && a.status, JSON.stringify(a));
    reg('T9.1 timeout: sem brilho, aura de forma nem cauda', !L.formaBrilho && !L.fxManto && !(L.caudaSpr?.visible), '');
  });

  // código morto removido
  await tentar('morto', async () => {
    reg('Lutador sem kyuubi()/tentarTransformar()/reforcarClones()/reforcoJanela', typeof L.kyuubi === 'undefined' && typeof L.tentarTransformar === 'undefined' && typeof L.reforcarClones === 'undefined' && !('reforcoJanela' in L), '');
  });

  bus.off(EV.FORMA, aoF); bus.off(EV.STATUS, aoS);
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo: falhas.length === 0 && erros.length === 0, erros };
  } finally { restaurarSave(); }
};
