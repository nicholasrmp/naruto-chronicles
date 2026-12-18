// Teste do Lote 16 (moveset do Dosu Kinuta conforme o design 4.23) — docs/SPEC_dosu_moveset.md §5.
// Uso: await fetch('/tools/testes/dosu_moveset.js').then(r=>r.text()).then(eval); await testarDosu()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots (nome, cooldown, custo, disparo por tecla, I+O sem efeito), danoGuarda, Ressonância Sonora (onda em volta, empurrão radial),
// Kyōmeisen (projétil de onda sem contato), Combo Ressonância (5 acertos, quebra defesa, explosão), Impacto Ascendente, Vibração Subterrânea
// (só no chão), Investida Sonora (quebra defesa), Onda de Frequência (rajada que cresce e perde força), Ruptura Auditiva (desorientação),
// a passiva Eco Residual (surdez: golpe do alvo mais lento) e o secreto Ressonância Máxima (carga, pulso, final).
window.testarDosu = async function (id = 'dosu', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'dosu_moveset');   // o Dosu não tem tiras: espera o Boot inteiro (usa as animações do Naruto como sinal)
  const restaurarSave = NCT.guardarSave();
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  if (!g.cache.json.exists('char:dosu')) g.cache.json.add('char:dosu', { id: 'dosu', herda: 'genin', nome: 'Dosu Kinuta', nomeCurto: 'Dosu', cor: '#7a6a55' });   // fallback: ficha da Frente 1 ainda ausente
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  const { bus } = await import('/src/core/EventBus.js');
  let s, L, k, C;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).map((l) => l.trim().replace('http://localhost:8090', '')).join(' | ')); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  const tecla = (n, q = 2) => { k[n]._justDown = true; k[n].isDown = true; passo(q); k[n].isDown = false; passo(1); };
  const aperta = (n) => { k[n]._justDown = true; k[n].isDown = true; passo(1); };
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; C = s.controles[0]; k = C.k;
  let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
  soltar(); s.ias.length = 0; passo(50);
  const extras = [];
  const faxina = () => { extras.forEach((e) => e.destruir()); extras.length = 0; s.inimigos = s.inimigos.filter((e) => !e.removido); };
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido && !extras.includes(e)).sort((a, b) => a.x - b.x);
  const protegerOutros = (e0) => { for (const o of s.inimigos) if (o !== e0 && !extras.includes(o)) { o.invencivel = 99999; o.status.limpar(); o.status.imune.clear(); o.status.imuneControle = 0; } };
  const prep = (dist = 40) => {
    soltar(); passo(80); faxina();
    L.modos.encerrarTudo(true); L.modos.recargas.clear(); L.modos.usados.clear();
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; L.passivaOn = false;
    L.def = L.defBase; L.recalcularDef(); L.marcas?.clear();
    C.cmd = null; C.buffer.length = 0; C.qChakra = -999;
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 9999; L.contraRecarga = 0; L.golpe = null; L.vxGolpe = 0; L.z = 0; L.vz = 0;
    L.status.limpar(); L.status.imune.clear(); L.status.imuneControle = 0; if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0];
    delete e.receberGolpe; e.chefe = false; e.status.limpar(); e.status.imune.clear(); e.status.imuneControle = 0; e.firmezaAte = 0; e.stunHist = []; e.cadeiaIni = null; e.cadeiaFim = 0; e.marcas?.clear();
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
    e.projeteis.forEach((p) => p.destruir()); e.projeteis = [];
    protegerOutros(e);
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 220), cam + 520); L.x = e.x - dist; L.y = e.y; L.olhar = 1; e.olhar = -1;
    passo(3); return e;
  };
  const novoInimigo = (base, x, y) => {
    const e = new Lutador(s, Dados.personagem(s, base.id), { x, y, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; s.inimigos.push(e); extras.push(e); passo(1); return e;
  };
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.defs = []; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const r = o(a, gg); if (r && r !== 'kawarimi' && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, est, derruba: !!gg.derruba, dano: gg.dano, q: L.quadros }); e.defs.push(!!e.ultimaDefesa); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);
  const fim = (e) => e.vidaMax - e.vida;
  const calma = () => { L.golpe = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; if (L.estado !== 'parado') L.mudar('parado'); L.z = 0; L.vz = 0; L.vxGolpe = 0; };
  const defender = (e, guarda = null) => { e.mudar('defesa'); e.olhar = -1; if (guarda) e.guarda = e.guardaMax = guarda; };
  const segura = (e, n) => { for (let i = 0; i < n; i++) { if (e.estado !== 'defesa' && !caiu(e) && e.estado !== 'defesa_quebrada') { const gd = e.guarda; e.mudar('defesa'); e.olhar = -1; e.guarda = gd; } passo(1); } };   // o inimigo sem IA larga a defesa sozinho: reafirma a cada quadro
  const sem = (e) => e.log.filter((x) => !x.ev.endsWith(':x'));   // sem a explosão do combo

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.23 (nome, cooldown em s, custo de chakra) por slot
  const NORMAL = {
    especial: ['Ressonância Sonora', 5, 60], jutsu: ['Kyōmeisen', 4, 25], sequencia: ['Combo Ressonância', 3, 8],
    sequencia_cima: ['Impacto Ascendente', 3, 20], sequencia_baixo: ['Vibração Subterrânea', 6, 25], sequencia_pulo: ['Investida Sonora', 3, 25],
    sequencia_cima_pulo: ['Onda de Frequência', 7, 35], sequencia_baixo_pulo: ['Ruptura Auditiva', 7, 45],
  };
  const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); soltar(); };

  // ---------- D1: os 8 slots ----------
  tentar('D1 slots', () => {
    const a = L.defBase.atributos;
    reg('D1 atributos: vida 1000, ataque 100, defesa 28, velocidade 95, chakra 110, regenChakra 4', a.vida === 1000 && a.ataque === 100 && a.defesa === 28 && a.velocidade === 95 && a.chakra === 110 && a.regenChakra === 4, JSON.stringify(a));
    for (const [slot, [nome, cd, custo]] of Object.entries(NORMAL)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`D1 ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`D1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`D1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      calma();
    }
    prep(40);
    const sem0 = Object.keys(NORMAL).filter((sl) => !L.def.golpes[sl].provisorio && !L.resolverAnim(L.def.golpes[sl].anim || sl));   // provisório OU com arte própria
    reg('D1 todos os golpes novos têm arte ou estão marcados "provisorio"', sem0.length === 0, sem0.join());
    reg('D1 sem transformação nem amplificação; só um secreto (Ressonância Máxima)', !L.def.transformacoes && Object.keys(L.def.amplificacoes || {}).length === 0 && Object.keys(L.def.secretos || {}).join() === 'ressonancia_maxima', `${Object.keys(L.def.transformacoes || {})} ${Object.keys(L.def.amplificacoes || {})} ${Object.keys(L.def.secretos || {})}`);
    reg('D1 a ficha herda genin (ataque1..3 do modelo continuam)', !!L.def.golpes.ataque1 && !!L.def.golpes.ataque3, Object.keys(L.def.golpes).join());
    reg('D1 não existe o campo novo caixa.emVolta (a caixa com x negativo já cobre os dois lados)', !JSON.stringify(L.def.golpes).includes('emVolta'), 'ok');
    prep(60); abrir(); passo(30); soltar(); passo(3);
    reg('D1 I+O sozinho não liga nada (sem amplificação, forma nem secreto)', !L.modos.amp && !L.forma && L.modos.secs.length === 0 && !L.modos.estado(), `${L.modos.amp?.id} · ${L.forma?.id}`);
  });

  // ---------- D2: danoGuarda ----------
  tentar('D2 danoGuarda', () => {
    const e = prep(100); defender(e, 100000); const g0 = e.guarda;
    TECLAS.jutsu(); segura(e, 40);
    reg('D2 Kyōmeisen: alvo defendendo perde 2,5x o dano em guarda (40 -> 100)', Math.abs((g0 - e.guarda) - 100) <= 0.5 && e.ultimaDefesa === true, `guarda ${g0}->${e.guarda} · defendeu ${e.ultimaDefesa}`);
    const e2 = prep(60); defender(e2, 100000); const g1 = e2.guarda;
    e2.receberGolpe(L, { nome: 'sem_campo', dano: 40, evento: 'd2b' });
    reg('D2 golpe sem `danoGuarda` continua gastando 1x (40)', Math.abs((g1 - e2.guarda) - 40) <= 0.5, `${g1 - e2.guarda}`);
    const e3 = prep(60); defender(e3, 100000); const g2 = e3.guarda;
    e3.receberGolpe(L, { nome: 'metade', dano: 40, danoGuarda: 0.5, evento: 'd2c' });
    reg('D2 `danoGuarda` 0,5 gasta metade (20)', Math.abs((g2 - e3.guarda) - 20) <= 0.5, `${g2 - e3.guarda}`);
    const e4 = prep(60); defender(e4, 50); e4.receberGolpe(L, { nome: 'kyo', dano: 40, danoGuarda: 2.5, evento: 'd2d' });
    reg('D2 com a guarda curta (50), um Kyōmeisen quebra a defesa (leva o golpe)', e4.estado !== 'defesa' && e4.ultimaDefesa === false, `${e4.estado} · defendeu ${e4.ultimaDefesa}`);
  });

  // ---------- D3: Ressonância Sonora ----------
  tentar('D3 ressonancia', () => {
    const e = prep(40); const f = contar(e); const t2 = novoInimigo(e, L.x - 40, L.y); const f2 = contar(t2);
    const dFrente0 = e.x - L.x, dTras0 = L.x - t2.x, x0 = L.x; TECLAS.especial();
    ate(() => e.hits > 0 && t2.hits > 0, 40); passo(1);
    reg('D3 Ressonância: atinge o alvo da frente e o de TRÁS (largura 220 em volta, sem olhar)', e.hits === 1 && t2.hits === 1, `frente ${e.hits} · trás ${t2.hits}`);
    reg('D3 Ressonância: os dois empurrados para LONGE do Dosu (distância aumenta)', e.x - L.x > dFrente0 + 20 && L.x - t2.x > dTras0 + 20, `frente ${dFrente0}->${(e.x - L.x).toFixed(0)} · trás ${dTras0}->${(L.x - t2.x).toFixed(0)}`);
    reg('D3 Ressonância: interrompe (estado dano), ninguém cai, dano ~45', e.estado === 'dano' && t2.estado === 'dano' && !e.log[0].derruba && !t2.log[0].derruba && e.log[0].dano === 45, `${e.estado}/${t2.estado} · dano ${e.log[0].dano}`);
    passo(60);
    reg('D3 Ressonância: o Dosu fica parado no lugar (sem avanço) e ninguém caiu depois', Math.abs(L.x - x0) < 1 && !caiu(e) && !caiu(t2) && fim(e) > 0 && fim(t2) > 0, `Δx ${(L.x - x0).toFixed(1)} · ${e.estado}/${t2.estado}`);
    f(); f2(); faxina();
    const longe = prep(40); longe.x = L.x + 135; const fl = contar(longe); TECLAS.especial(); passo(40);
    reg('D3 Ressonância: quem está além do anel (~110 px) não é atingido', longe.hits === 0, `${longe.hits}`);
    fl();
    const co = prep(0); const fc = contar(co); co.x = L.x; TECLAS.especial(); passo(40);
    reg('D3 Ressonância: alvo exatamente em cima do Dosu é empurrado para onde ele olha (radial)', co.hits === 1 && co.x > L.x + 20, `${co.hits} · x ${(co.x - L.x).toFixed(0)}`);
    fc();
  });

  // ---------- D4: Kyōmeisen ----------
  tentar('D4 kyomeisen', () => {
    const e = prep(100); const f = contar(e); const x0 = L.x; TECLAS.jutsu(); passo(50);
    const gd = L.def.golpes.jutsu.projetil;
    reg('D4 Kyōmeisen: alvo a ~100 px (sem contato) leva o dano (40), sem derrubar', e.hits === 1 && e.log[0].dano === 40 && !e.log[0].derruba && !caiu(e) && fim(e) > 0, `${e.hits} · dano ${fim(e)} · ${e.estado}`);
    reg('D4 Kyōmeisen: projétil "onda", atravessa, alcance 140 (~150 da arte), invisível, velocidade 600; corpo parado', gd.forma === 'onda' && gd.atravessa === true && gd.alcance === 140 && gd.velocidade === 600 && gd.invisivel === true && Math.abs(L.x - x0) < 1, `${JSON.stringify(gd)} · Δx ${(L.x - x0).toFixed(1)}`);
    reg('D4 Kyōmeisen: não derruba, então não aplica surdez', !e.status.tem('surdez'), `${e.status.lista().map((x) => x.tipo)}`);
    f();
    const a = prep(90); const fa = contar(a); const b = novoInimigo(a, L.x + 125, L.y); const fb = contar(b); const longe = novoInimigo(a, L.x + 230, L.y); const fL = contar(longe);
    TECLAS.jutsu(); passo(60);
    reg('D4 Kyōmeisen: dois alvos em linha levam os dois (atravessa); quem passa do alcance não', a.hits === 1 && b.hits === 1 && longe.hits === 0, `${a.hits}/${b.hits}/${longe.hits}`);
    fa(); fb(); fL(); faxina();
  });

  // ---------- D5: Combo Ressonância + passiva ----------
  tentar('D5 combo', () => {
    const e = prep(40); const f = contar(e); const x0 = L.x; const surdosDuranteCombo = []; TECLAS.sequencia();
    for (let i = 0; i < 90; i++) { passo(1); if (e.hits >= 4 && sem(e).length < 5) surdosDuranteCombo.push(e.status.tem('surdez')); }
    const n = sem(e), evs = n.map((x) => x.ev.split(':').pop()).join(',');
    reg('D5 Combo: 5 acertos no mesmo alvo (n1..n5), só o último derruba', n.length === 5 && evs === 'n1,n2,n3,n4,n5' && n[4].derruba && n.slice(0, 4).every((x) => !x.derruba) && caiu(e), `${n.length} · ${evs} · derruba ${n.map((x) => x.derruba)}`);
    reg('D5 Combo: dano 14/14/16/18/40, acertos em temposAcerto 5/15/31/40/45 (intervalos 10/16/9/5) e para no 1º alvo', n.map((x) => x.dano).join() === '14,14,16,18,40' && n.slice(1).every((x, i) => Math.abs(x.q - n[i].q - [10, 16, 9, 5][i]) <= 3) && L.x - x0 < 40, `${n.map((x) => `${x.dano}@${x.q?.toFixed(0)}`)} · avançou ${(L.x - x0).toFixed(0)}`);
    reg('D5 Combo: explosão pequena (dano 20, evento :x) no alvo do último acerto', e.log.some((x) => x.ev.endsWith(':x') && x.dano === 20), JSON.stringify(e.log.map((x) => x.ev.split(':').pop() + '/' + x.dano)));
    reg('D5 Passiva Eco Residual: depois do combo completo o alvo tem surdez (0,75 por 2 s)', e.status.tem('surdez') && e.status.get('surdez').valor === 0.75 && e.status.get('surdez').qMax === 120, `${e.status.lista().map((x) => x.tipo + ':' + x.tempoMax)}`);
    reg('D5 Passiva: os acertos parciais (que não derrubam) NÃO aplicam surdez', surdosDuranteCombo.length > 0 && surdosDuranteCombo.every((v) => v === false), JSON.stringify(surdosDuranteCombo.slice(0, 5)));
    reg('D5 Passiva: não liga nem desliga nada (sem passivaOn, sem buffs)', !L.passivaOn && L.def.buffs === undefined, `${L.passivaOn} · ${JSON.stringify(L.def.buffs)}`);
    f();
    // golpe do alvo mais lento
    const dur = (alvo, comSurdez) => {
      alvo.status.limpar(); if (alvo.estado !== 'parado') alvo.mudar('parado'); alvo.golpe = null; alvo.invencivel = 0;
      if (comSurdez) alvo.status.aplicar('surdez', { duracao: 2 });
      alvo.x = L.x + 400; alvo.usarGolpe('ataque1'); let q = 0; while (alvo.estado === 'golpe' && q < 300) { passo(1); q++; } alvo.status.limpar(); return q;
    };
    const a = prep(40); const n0 = dur(a, false), n1 = dur(a, true);
    reg('D5 Surdez: o golpe do alvo dura ~1/0,75 vezes mais quadros', n0 > 10 && n1 / n0 > 1.2 && n1 / n0 < 1.45, `${n0} -> ${n1} quadros (x${(n1 / n0).toFixed(2)})`);
    const a2 = prep(40); a2.status.aplicar('surdez', { duracao: 2 }); passo(130);
    reg('D5 Surdez: some em 2 s e não é controle (não prende)', !a2.status.tem('surdez') && a2.estado !== 'preso' && !a2.status.fx.has('surdez'), `${a2.status.tem('surdez')} · ${a2.estado} · folha ${a2.status.fx.has('surdez')}`);
    // chefe pega igual
    const c = prep(40); c.chefe = true; const fc = contar(c); TECLAS.sequencia(); passo(90);
    reg('D5 Surdez: chefe pega igual (sem conversão)', c.status.tem('surdez') && c.status.get('surdez').valor === 0.75, `${c.status.lista().map((x) => x.tipo)}`);
    c.chefe = false; fc();
    // com defesa: quebra a defesa só no último
    const d = prep(40); defender(d, 100000); const fd = contar(d); TECLAS.sequencia(); segura(d, 90);
    const nd = d.defs.slice(0, 5);
    reg('D5 Combo contra defesa: os 4 primeiros são defendidos, o último quebra a defesa e derruba', nd.join() === 'true,true,true,true,false' && sem(d)[4]?.derruba, `defendeu ${nd} · ${d.estado}`);
    reg('D5 Combo contra defesa: o último acerto derrubou, então aplica surdez', d.status.tem('surdez'), `${d.status.lista().map((x) => x.tipo)}`);
    fd();
    // passiva fica quieta mesmo com vida baixa
    const ev = []; const ouvir = (x) => { if (x.id === 'instinto') ev.push(x); }; bus.on('lutador:forma', ouvir);
    prep(40); L.vidaMax = 1000; L.vida = 100; passo(10); const q0 = L.passivaOn; L.vida = L.vidaMax = 999999; bus.off('lutador:forma', ouvir);
    reg('D5 Passiva: com vida baixa não liga como a do Iruka (sem evento "instinto", sem passivaOn)', !q0 && ev.length === 0, `${q0} · ${ev.length} evento(s)`);
  });

  // ---------- D6: Impacto Ascendente ----------
  tentar('D6 ascendente', () => {
    const e = prep(40); const f = contar(e); let zMax = 0; TECLAS.sequencia_cima();
    for (let i = 0; i < 100; i++) { passo(1); zMax = Math.max(zMax, e.z); }
    reg('D6 Impacto Ascendente: o alvo sobe (z > 0), cai (derruba, dano 55) e termina no chão', e.hits === 1 && e.log[0].derruba && e.log[0].dano === 55 && zMax > 30 && e.z === 0, `${e.hits} · z máx ${zMax.toFixed(0)} · ${e.estado} z ${e.z}`);
    reg('D6 Impacto Ascendente: alturaMax 110, lança 380 e noAr no JSON; derruba, então aplica surdez', L.def.golpes.sequencia_cima.caixa.alturaMax === 110 && L.def.golpes.sequencia_cima.lanca === 380 && L.def.golpes.sequencia_cima.noAr === true && e.status.tem('surdez'), JSON.stringify(L.def.golpes.sequencia_cima.caixa));
    f();
  });

  // ---------- D7: Vibração Subterrânea ----------
  tentar('D7 vibracao', () => {
    const e = prep(150); const f = contar(e); TECLAS.sequencia_baixo(); passo(80);
    const gd = L.def.golpes.sequencia_baixo.projetil;
    reg('D7 Vibração: alvo no chão a ~150 px cai (dano 45, derruba)', e.hits === 1 && e.log[0].derruba && e.log[0].dano === 45 && caiu(e), `${e.hits} · ${e.estado}`);
    reg('D7 Vibração: onda_solo, atravessa, alcance 160 (+saidaX 16 = ~176 da arte), invisível, velocidade 430, alturaMax 16', gd.forma === 'onda_solo' && gd.atravessa && gd.alcance === 160 && gd.velocidade === 430 && gd.alturaMax === 16 && gd.invisivel === true, JSON.stringify(gd));
    reg('D7 Vibração: derruba, então a passiva aplica surdez (projétil também conta)', e.status.tem('surdez'), `${e.status.lista().map((x) => x.tipo)}`);
    f();
    const a = prep(150); const fa = contar(a); TECLAS.sequencia_baixo();
    for (let i = 0; i < 80; i++) { a.z = 60; a.vz = 0; passo(1); }
    reg('D7 Vibração: alvo no meio de um pulo (z alto) não leva dano', a.hits === 0 && fim(a) === 0, `${a.hits} · dano ${fim(a)}`);
    a.z = 0; fa();
    const longe = prep(60); longe.x = L.x + 300; const fl = contar(longe); TECLAS.sequencia_baixo(); passo(80);
    reg('D7 Vibração: alvo além do alcance (300 px) não é atingido', longe.hits === 0, `${longe.hits}`);
    fl();
  });

  // ---------- D8: Investida Sonora ----------
  tentar('D8 investida', () => {
    const e = prep(110); defender(e, 100000); const f = contar(e); const x0 = L.x; TECLAS.sequencia_pulo(); segura(e, 80);
    const calc = e.calcularDano(L, { ...L.def.golpes.sequencia_pulo });
    reg('D8 Investida Sonora: alvo defendendo de frente leva o dano inteiro (quebra a defesa) e cai', e.hits === 1 && e.defs[0] === false && fim(e) >= calc * 0.9 && e.log[0].derruba && e.log[0].est === 'defesa', `${e.hits} · defendeu ${e.defs} · dano ${fim(e)} (base ${calc}) · ${e.estado}`);
    reg('D8 Investida Sonora: para no 1º alvo (não passa dele)', L.x < e.x && L.x - x0 < 125, `avançou ${(L.x - x0).toFixed(0)} · alvo ${(e.x - x0).toFixed(0)}`);
    f();
    const m = prep(60); m.invencivel = 99999; m.x = L.x + 900; const xm = L.x; TECLAS.sequencia_pulo(); passo(80);
    reg('D8 Investida Sonora: errando avança ~130 px', L.x - xm >= 120 && L.x - xm <= 140, `${(L.x - xm).toFixed(0)} px`);
  });

  // ---------- D9: Onda de Frequência ----------
  tentar('D9 frequencia', () => {
    const e = prep(60); const f = contar(e); const vistos = new Map(); let q = 0;
    TECLAS.sequencia_cima_pulo();
    for (let i = 0; i < 90; i++) { passo(1); q++; for (const p of L.projeteis) if (!vistos.has(p)) vistos.set(p, { q, raio: p.raio }); }
    const v = [...vistos.values()];
    reg('D9 Onda: 3 disparos em quadros diferentes (~9 de intervalo)', v.length === 3 && Math.abs(v[1].q - v[0].q - 9) <= 1 && Math.abs(v[2].q - v[1].q - 9) <= 1, `quadros ${v.map((x) => x.q)}`);
    reg('D9 Onda: cada onda cresce (o 3º é maior que o 1º; raio x1, x1,4, x1,8)', v.length === 3 && v[2].raio > v[0].raio && Math.abs(v[1].raio / v[0].raio - 1.4) < 0.05 && Math.abs(v[2].raio / v[0].raio - 1.8) < 0.05, `raios ${v.map((x) => x.raio.toFixed(1))}`);
    reg('D9 Onda: dano 40/28/16 (perde 30 % por onda), eventos :r1 :r2 :r3, sem derrubar', e.hits === 3 && e.log.map((x) => x.dano).join() === '40,28,16' && e.log.every((x, i) => x.ev.endsWith(':r' + (i + 1)) && !x.derruba), `${e.hits} · ${e.log.map((x) => x.dano + '/' + x.ev.split(':').pop())}`);
    reg('D9 Onda: forma "onda", atravessa, `danoGuarda` 1,5, alcance 150 e folha fx:dosu_projetil_som no JSON (2026-12-11)', (() => { const p = L.def.golpes.sequencia_cima_pulo; return p.projetil.forma === 'onda' && p.projetil.atravessa && p.danoGuarda === 1.5 && p.projetil.alcance === 150 && p.projetil.sprite === 'fx:dosu_projetil_som' && !p.projetil.invisivel; })(), 'ok');
    f();
    const i = prep(60); i.x = L.x + 900; TECLAS.sequencia_cima_pulo(); ate(() => L.projeteis.length >= 1, 40); L.golpe = null; L.mudar('parado'); passo(40);
    reg('D9 Onda: golpe interrompido cancela os disparos que faltam', !L.rajada && L.projeteis.length <= 1, `rajada ${!!L.rajada} · ${L.projeteis.length} proj`);
  });

  // ---------- D10: Ruptura Auditiva ----------
  tentar('D10 ruptura', () => {
    const e = prep(40); const f = contar(e); const t2 = novoInimigo(e, L.x - 30, L.y); const f2 = contar(t2); const dT0 = L.x - t2.x;
    TECLAS.sequencia_baixo_pulo(); passo(40);
    reg('D10 Ruptura: alvo comum fica desorientado (3 s), dano ~60, sem derrubar', e.hits === 1 && e.status.tem('desorientacao') && e.status.get('desorientacao').qMax === 180 && !caiu(e) && e.log[0].dano === 60, `${e.hits} · ${e.status.lista().map((x) => x.tipo + ':' + x.tempoMax)} · ${e.estado}`);
    reg('D10 Ruptura: também pega quem está atrás e empurra para longe (radial)', t2.hits === 1 && t2.status.tem('desorientacao') && L.x - t2.x > dT0 + 10, `${t2.hits} · dist ${dT0}->${(L.x - t2.x).toFixed(0)}`);
    f(); f2(); faxina();
    const c = prep(40); c.chefe = true; const fc = contar(c); TECLAS.sequencia_baixo_pulo(); passo(40);
    reg('D10 Ruptura contra chefe: NÃO fica desorientado (a tabela converte em stagger), leva o dano', c.hits === 1 && !c.status.tem('desorientacao') && fim(c) > 0, `${c.hits} · ${c.status.lista().map((x) => x.tipo)} · ${c.estado}`);
    c.chefe = false; fc();
  });

  // ---------- D11: secreto Ressonância Máxima ----------
  tentar('D11 secreto', () => {
    const rec = []; const ouvir = (d) => { if (d.golpe === 'ressonancia_maxima') rec.push(d); }; bus.on('lutador:recarga', ouvir);
    try {
      const sd = L.def.secretos.ressonancia_maxima;
      reg('D11 JSON: passos frente, baixo, jutsu · custo 45 · cooldown 90 · tipo golpe', sd.passos.join() === 'frente,baixo,jutsu' && sd.custoChakra === 45 && sd.cooldown === 90 && sd.tipo === 'golpe' && sd.golpe === 'rm_carga', JSON.stringify([sd.passos, sd.custoChakra, sd.cooldown, sd.tipo]));
      // sem chakra não liga
      prep(40); L.chakra = 30; abrir(); tecla('direita'); tecla('baixo'); tecla('jutsu'); passo(3);
      reg('D11 Secreto: sem chakra (30 < 45) não liga', !String(L.golpe?.nome).startsWith('secreto:') && L.modos.secs.length === 0 && !(L.modos.recargas.get('ressonancia_maxima') > 0), `${L.golpe?.nome} · ${L.modos.secs.length}`);
      calma(); passo(80);
      // liga
      const e = prep(60); defender(e, 100000); const f = contar(e); L.chakra = 100; const c0 = L.chakra; rec.length = 0;
      abrir(); tecla('direita'); tecla('baixo'); tecla('jutsu');
      reg('D11 Secreto: comando I+O -> frente -> baixo -> L liga e gasta 45', L.golpe?.nome === 'secreto:rm_carga' && Math.abs(c0 - L.chakra - 45) <= 2.5 && L.modos.secs.length === 1, `${L.golpe?.nome} · chakra ${(c0 - L.chakra).toFixed(1)}`);
      reg('D11 Secreto: cooldown 90 s (recarga e evento)', Math.abs(L.modos.recargas.get('ressonancia_maxima') - 5400) <= 12 && rec.some((x) => x.tempoMax === 90), `${L.modos.recargas.get('ressonancia_maxima')} · ${JSON.stringify(rec[0])}`);
      // durante a carga: soco não interrompe
      const seq = [L.golpe.nome]; let q = 0; const v0 = L.vida;
      passo(10); L.receberGolpe(e, { nome: 'soco', dano: 30, evento: 'd11a' });
      reg('D11 Secreto: durante a CARGA o soco tira vida mas não interrompe (superarmadura)', L.vida < v0 && L.estado === 'golpe' && L.golpe?.nome === 'secreto:rm_carga', `${L.estado}/${L.golpe?.nome}`);
      let feitoPulso = false, sofreu = false, desorientou = false, zMax = 0, quebrouNaEntrada = null;
      for (q = 0; q < 330; q++) {
        segura(e, 1);
        if (L.golpe && L.golpe.nome !== seq[seq.length - 1]) seq.push(L.golpe.nome);
        if (L.golpe?.nome === 'secreto:rm_pulso' && !feitoPulso && e.hits >= 3) {
          feitoPulso = true; const v1 = L.vida, r = L.receberGolpe(e, { nome: 'soco2', dano: 30, evento: 'd11b' }), r2 = L.receberGolpe(e, { nome: 'derruba', dano: 30, derruba: true, evento: 'd11c' });
          sofreu = r === true && r2 === true && L.vida < v1 && L.estado === 'golpe' && L.golpe?.nome === 'secreto:rm_pulso';
          desorientou = e.status.tem('desorientacao'); quebrouNaEntrada = e.defs[0];
        }
        zMax = Math.max(zMax, e.z);
        if (!L.golpe && q > 20 && L.modos.secs.length === 0) break;
      }
      const pulsos = e.log.filter((x) => /:n\d+$/.test(x.ev));
      reg('D11 Secreto: cadeia carga -> pulso -> final, ~3,6 a 4,25 s no total', seq.join() === 'secreto:rm_carga,secreto:rm_pulso,secreto:rm_final' && q >= 215 && q <= 255, `${seq.join('>')} · ${q} quadros`);
      reg('D11 Secreto: o Dosu não foi interrompido por soco durante o PULSO (nem por golpe que derruba)', feitoPulso && sofreu, `pulso ${feitoPulso} · ${sofreu}`);
      reg('D11 Secreto: alvo defendendo perde a defesa no 1º acerto e fica desorientado', quebrouNaEntrada === false && desorientou, `defendeu ${quebrouNaEntrada} · desorientado ${desorientou}`);
      reg('D11 Secreto: o pulso dá >= 8 acertos (até 10), sem derrubar (dano 14), todos quebrando defesa', pulsos.length >= 8 && pulsos.length <= 10 && pulsos.every((x) => !x.derruba && x.dano === 14) && e.defs.slice(0, pulsos.length).every((d) => d === false), `${pulsos.length} acertos · defendeu ${e.defs.slice(0, 3)}`);
      const ult = e.log[e.log.length - 1];
      reg('D11 Secreto: o final (dano 120 desde 2026-12-11, o golpe mais forte; derruba) lança o alvo e conta como finalizador (surdez)', !/:n\d+$/.test(ult.ev) && ult.dano === 120 && ult.derruba && zMax > 40 && e.status.tem('surdez'), `${ult.ev.split(':').pop()}/${ult.dano} · z máx ${zMax.toFixed(0)} · surdez ${e.status.tem('surdez')}`);
      reg('D11 Secreto: acaba limpo (sem secreto ativo, Dosu parado)', L.modos.secs.length === 0 && !L.golpe && L.estado === 'parado', `${L.modos.secs.length} · ${L.estado}`);
      f();
      // cooldown: de novo logo depois não liga
      calma(); L.chakra = L.chakraMax; abrir(); tecla('direita'); tecla('baixo'); tecla('jutsu'); passo(3);
      reg('D11 Secreto: dentro do cooldown de 90 s não liga de novo', !String(L.golpe?.nome).startsWith('secreto:') && L.modos.secs.length === 0, `${L.golpe?.nome}`);
    } finally { bus.off('lutador:recarga', ouvir); }
  });

  // ---------- D12: limpeza ----------
  tentar('D12 limpeza', () => {
    prep(40); TECLAS.especial(); passo(60);
    reg('D12 o anel (Graphics) não deixa o Dosu ocupado: o golpe acabou', !L.golpe && L.estado === 'parado', `${L.estado}`);
    const e = prep(40); e.status.aplicar('surdez', { duracao: 2 }); passo(3); const fs = e.status.fx.get('surdez'), tinha = !!fs?.active;
    e.status.limpar();
    reg('D12 surdez: a folha fx:surdez some quando o status é limpo', tinha && !fs.active && !e.status.fx.has('surdez'), `desenhou ${tinha} · sobra ${!!fs?.active}`);
  });

  // ---------- D13: tempos e alcances batem com a arte (Lote 16, ajuste à arte do Dosu) ----------
  tentar('D13 arte', () => {
    const SL = { especial: 'ressonancia', jutsu: 'kyomeisen', sequencia: 'combo_ressonancia', sequencia_cima: 'impacto_ascendente', sequencia_baixo: 'vibracao_subterranea', sequencia_pulo: 'investida_sonora', sequencia_cima_pulo: 'onda_frequencia', sequencia_baixo_pulo: 'ruptura_auditiva' };
    const ruins = [], linhas = [];
    for (const [sl, anim] of Object.entries(SL)) {
      const g1 = L.def.golpes[sl], a = L.def.animacoes[anim], tira = a.quadros.length / a.fps * 60, dur = g1.inicio + g1.ativo + g1.recuperacao;
      linhas.push(`${anim} ${tira.toFixed(0)}/${dur}`);
      if (g1.anim !== anim || Math.abs(dur - tira) > 3) ruins.push(`${sl} ${dur} vs tira ${tira.toFixed(1)}`);
    }
    reg('D13 duração de cada golpe (inicio+ativo+recuperacao) ≈ tira (±3 quadros)', ruins.length === 0, ruins.join(' | ') || linhas.join(' '));
    const G = L.def.golpes, ok = (v, lo, hi) => v >= lo && v <= hi;
    reg('D13 alcance da caixa ≈ visual: Ressonância 110, Combo ~65, Investida ~80, Ruptura ~110 à frente', G.especial.caixa.x + G.especial.caixa.largura === 110 && G.especial.anel.raio === 110 && ok(G.sequencia.caixa.x + G.sequencia.caixa.largura, 60, 75) && ok(G.sequencia_pulo.caixa.x + G.sequencia_pulo.caixa.largura, 75, 90) && G.sequencia_baixo_pulo.caixa.x + G.sequencia_baixo_pulo.caixa.largura === 110, JSON.stringify([G.especial.caixa, G.sequencia.caixa, G.sequencia_pulo.caixa, G.sequencia_baixo_pulo.caixa]));
    const alc = (p) => (p.saidaX ?? 0) + p.alcance;
    reg('D13 alcance dos projéteis ≈ visual: Kyōmeisen ~150, Vibração ~170, Onda ~170 (com a saída)', ok(alc(G.jutsu.projetil), 150, 170) && ok(alc(G.sequencia_baixo.projetil), 165, 180) && ok(G.sequencia_cima_pulo.projetil.alcance + 20, 150, 175) && [G.jutsu, G.sequencia_baixo].every((x) => x.projetil.invisivel), JSON.stringify([alc(G.jutsu.projetil), alc(G.sequencia_baixo.projetil), G.sequencia_cima_pulo.projetil.alcance]));
    reg('D13 anéis da Ressonância e da Ruptura são `invisivel` (a tira já desenha)', G.especial.anel.invisivel === true && G.sequencia_baixo_pulo.anel.invisivel === true, 'ok');
    const t = G.sequencia.temposAcerto;
    reg('D13 Combo: 5 `temposAcerto` dentro da janela ativa (inicio..inicio+ativo)', t.length === 5 && t[0] === G.sequencia.inicio && t[4] <= G.sequencia.inicio + G.sequencia.ativo && t.every((v, i) => i === 0 || v > t[i - 1]), JSON.stringify(t));
    // medido de verdade: o Kyōmeisen só sai (projétil) no quadro de contato da arte
    const e = prep(60); let qd = -1, q = 0; TECLAS.jutsu();
    for (let i = 0; i < 60 && qd < 0; i++) { passo(1); q++; if (L.projeteis.length) qd = q; }
    reg('D13 Kyōmeisen: a onda sai por volta do quadro 3 da tira (~11 quadros)', qd >= 8 && qd <= 15, `quadro ${qd}`);
    faxina();
  });

  // ---------- fim ----------
  prep(40); faxina();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'dosu_moveset pronto';
