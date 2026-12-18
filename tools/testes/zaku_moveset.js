// Teste do Lote 17 (moveset do Zaku Abumi conforme o design 4.24) — docs/SPEC_zaku_moveset.md §4.
// Uso: await fetch('/tools/testes/zaku_moveset.js').then(r=>r.text()).then(eval); await testarZaku()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots (nome, cooldown, custo, disparo por tecla, I+O sem efeito), Explosão de Pressão (dois lados, item leve lançado para trás),
// Zankūha (3 alvos, item leve vira projétil, pesado só desliza), Combo de Pressão (5 acertos, rajadas a ~80 px), Propulsão Ascendente (sobe e acerta na saída),
// Rajada Rasteira (só no chão, caixote vira arremesso), Impulso de Ar (dash invencível + rajada), Bombardeio Aéreo (3 disparos, 3 explosões, frente/trás),
// Zankūkyokuha (derruba, lança leve e pesado, quebra objeto de cenário) e o secreto Pressão Absoluta (corrente que desvia, arrasta, ajusta em y, final).
window.testarZaku = async function (id = 'zaku', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'zaku_moveset');   // o Zaku não tem tiras: espera o Boot inteiro (usa as animações do Naruto como sinal)
  const restaurarSave = NCT.guardarSave();
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  if (!g.cache.json.exists('char:zaku')) g.cache.json.add('char:zaku', { id: 'zaku', herda: 'genin', nome: 'Zaku Abumi', nomeCurto: 'Zaku', cor: '#8a7a5a' });   // fallback: ficha da Frente 1 ainda ausente
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  const { Projetil } = await import('/src/combat/Projetil.js');
  const { ItemChao, ItemArremessado } = await import('/src/combat/Itens.js');
  const { ObjetosCenario } = await import('/src/stages/ObjetosCenario.js');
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
  const extras = [], cenarios = [];
  const limparItens = () => { for (const i of (s.itens || []).slice()) i.destruir?.(); if (s.itens) s.itens.length = 0; };
  const limparCenario = () => { for (const o of cenarios) { o.vivo = false; o.spr?.destroy(); o.sombra?.destroy?.(); s.objetos.objetos = s.objetos.objetos.filter((x) => x !== o); } cenarios.length = 0; };
  const faxina = () => { extras.forEach((e) => e.destruir()); extras.length = 0; s.inimigos = s.inimigos.filter((e) => !e.removido); limparItens(); limparCenario(); };
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido && !extras.includes(e)).sort((a, b) => a.x - b.x);
  const protegerOutros = (e0) => { for (const o of s.inimigos) if (o !== e0 && !extras.includes(o)) { o.invencivel = 99999; o.status.limpar(); o.status.imune.clear(); o.status.imuneControle = 0; } };
  const prep = (dist = 40) => {
    soltar(); passo(80); faxina();
    L.modos.encerrarTudo(true); L.modos.recargas.clear(); L.modos.usados.clear();
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; L.sopro?.gr?.destroy(); L.sopro = null; L.soproDy = 0; L.passivaOn = false;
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
    L.x = cam + 70; L.y = Math.min(Math.max(e.y, s.chao.yMin + 10), s.chao.yMax - 10); e.x = L.x + dist; e.y = L.y; L.olhar = 1; e.olhar = -1;   // o Zaku perto da borda esquerda da câmera: sobra tela à frente
    passo(3); return e;
  };
  const novoInimigo = (base, x, y) => {
    const e = new Lutador(s, Dados.personagem(s, base.id), { x, y, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; s.inimigos.push(e); extras.push(e); passo(1); return e;
  };
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.defs = []; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const dx0 = e.x - L.x; const r = o(a, gg); if (r && r !== 'kawarimi' && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, est, derruba: !!gg.derruba, dano: gg.dano, q: L.quadros, dx: dx0 }); e.defs.push(!!e.ultimaDefesa); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);
  const fim = (e) => e.vidaMax - e.vida;
  const calma = () => { L.golpe = null; L.sopro = null; L.soproDy = 0; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; if (L.estado !== 'parado') L.mudar('parado'); L.z = 0; L.vz = 0; L.vxGolpe = 0; };
  const item = (cfg) => ItemChao.criar(s, { y: L.y, ...cfg });
  const sopros = () => L.projeteis.filter((p) => String(p.golpe?.nome || '').startsWith('Sopro:'));

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.24 (nome, cooldown em s, custo de chakra) por slot
  const NORMAL = {
    especial: ['Explosão de Pressão', 5, 60], jutsu: ['Zankūha', 4, 25], sequencia: ['Combo de Pressão', 3, 8],
    sequencia_cima: ['Propulsão Ascendente', 3, 20], sequencia_baixo: ['Rajada Rasteira', 6, 20], sequencia_pulo: ['Impulso de Ar', 3, 25],
    sequencia_cima_pulo: ['Bombardeio Aéreo', 7, 35], sequencia_baixo_pulo: ['Zankūkyokuha', 7, 50],
  };
  const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); soltar(); };

  // ---------- Z1: os 8 slots ----------
  tentar('Z1 slots', () => {
    const a = L.defBase.atributos;
    reg('Z1 atributos: vida 920, ataque 98, defesa 22, velocidade 100, chakra 120, regenChakra 4', a.vida === 920 && a.ataque === 98 && a.defesa === 22 && a.velocidade === 100 && a.chakra === 120 && a.regenChakra === 4, JSON.stringify(a));
    for (const [slot, [nome, cd, custo]] of Object.entries(NORMAL)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`Z1 ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`Z1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`Z1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      calma();
    }
    prep(40);
    const temArte = (gd) => !!L.resolverAnim(gd.anim);
    const sem0 = [...Object.keys(NORMAL), 'impulso_rajada'].filter((sl) => !L.def.golpes[sl].provisorio && !temArte(L.def.golpes[sl]));   // provisório OU com arte própria
    reg('Z1 todos os golpes novos têm arte ou estão marcados "provisorio"', sem0.length === 0, sem0.join());
    const comTira = [...Object.keys(NORMAL), 'impulso_rajada'].filter((sl) => temArte(L.def.golpes[sl]) && L.def.golpes[sl].provisorio);
    reg('Z1 golpe com tira não fica marcado "provisorio" (só o secreto sem arte)', comTira.length === 0, comTira.join());
    const sec = L.def.secretos?.pressao_absoluta;
    reg('Z1 o secreto (sem tira) segue provisório', sec?.provisorio === true && Object.values(sec.golpes).every((gg) => gg.provisorio === true), JSON.stringify(sec?.provisorio));
    reg('Z1 sem transformação, amplificação nem passiva; só um secreto (Pressão Absoluta)', !L.def.transformacoes && Object.keys(L.def.amplificacoes || {}).length === 0 && !L.defBase.passiva && Object.keys(L.def.secretos || {}).join() === 'pressao_absoluta', `${Object.keys(L.def.transformacoes || {})} ${Object.keys(L.def.amplificacoes || {})} ${Object.keys(L.def.secretos || {})} ${JSON.stringify(L.defBase.passiva)}`);
    reg('Z1 a ficha herda genin (ataque1..3 do modelo continuam)', !!L.def.golpes.ataque1 && !!L.def.golpes.ataque3, Object.keys(L.def.golpes).join());
    prep(60); abrir(); passo(30); soltar(); passo(3);
    reg('Z1 I+O sozinho não liga nada (sem amplificação, forma nem secreto)', !L.modos.amp && !L.forma && L.modos.secs.length === 0 && !L.modos.estado(), `${L.modos.amp?.id} · ${L.forma?.id}`);
  });

  // ---------- Z12: tempos e alcances batem com a arte (medidos na tira: quadros ÷ fps × 60; extensão das rajadas desenhadas) ----------
  tentar('Z12 arte', () => {
    const ficha = g.cache.json.get('char:zaku'), an = ficha.animacoes;
    const SLOTS = { especial: 'explosao_pressao', jutsu: 'zankuha', sequencia: 'combo_pressao', sequencia_cima: 'propulsao_ascendente', sequencia_baixo: 'rajada_rasteira', sequencia_pulo: 'impulso_ar', impulso_rajada: 'impulso_rajada', sequencia_cima_pulo: 'bombardeio_aereo', sequencia_baixo_pulo: 'zankukyokuha' };
    for (const [slot, anim] of Object.entries(SLOTS)) {
      const gd = L.def.golpes[slot], a = an[anim], dur = a.quadros.length / a.fps * 60, tot = gd.inicio + gd.ativo + gd.recuperacao;
      reg(`Z12 ${slot}: inicio+ativo+recuperacao (${tot}) ≈ tira ${anim} (${dur.toFixed(1)} quadros, ±3)`, gd.anim === anim && Math.abs(tot - dur) <= 3, `${tot} × ${dur.toFixed(1)}`);
    }
    // alcance visual (px à frente do centro do boneco) medido nas tiras: onde a rajada desenhada termina
    const VISUAL = { jutsu: [160, (gd) => gd.projetil.saidaX + gd.projetil.alcance], sequencia_baixo_pulo: [164, (gd) => gd.projetil.saidaX + gd.projetil.alcance], impulso_rajada: [173, (gd) => gd.projetil.saidaX + gd.projetil.alcance],
      sequencia_baixo: [160, (gd) => gd.caixa.x + gd.caixa.largura], especial: [110, (gd) => gd.caixa.x + gd.caixa.largura], sequencia: [103, (gd) => gd.caixas[1].caixa.x + gd.caixas[1].caixa.largura] };
    for (const [slot, [vis, f]] of Object.entries(VISUAL)) { const v = f(L.def.golpes[slot]); reg(`Z12 ${slot}: alcance ${v} ≈ rajada desenhada (${vis}, ±20)`, Math.abs(v - vis) <= 20, `${v} × ${vis}`); }
    const gc = L.def.golpes.sequencia;
    reg('Z12 combo: temposAcerto de 5 acertos nos quadros da arte (soco, soco, joelho, 2 rajadas)', gc.temposAcerto?.length === gc.acertos && gc.temposAcerto.join() === '4,14,24,36,44' && gc.inicio === gc.temposAcerto[0] && gc.inicio + gc.ativo >= gc.temposAcerto[4], JSON.stringify(gc.temposAcerto));
    const inv = ['jutsu', 'impulso_rajada', 'sequencia_baixo_pulo'].filter((sl) => L.def.golpes[sl].projetil.invisivel !== true);
    reg('Z12 projéteis com a rajada desenhada na tira são "invisivel" (só colisão); o bombardeio voa na folha fx:zaku_bala_ar (2026-12-11)', inv.length === 0 && L.def.golpes.sequencia_cima_pulo.projetil.sprite === 'fx:zaku_bala_ar' && L.def.golpes.especial.anel.invisivel === true, inv.join());
  });

  // ---------- Z2: Explosão de Pressão ----------
  tentar('Z2 explosao', () => {
    const e = prep(40); const f = contar(e); const t2 = novoInimigo(e, L.x - 40, L.y); const f2 = contar(t2);
    const it = item({ tipo: 'leve', id: 'kunai', x: L.x - 70, dano: 45 });
    TECLAS.especial(); ate(() => sopros().length > 0, 40); const p = sopros()[0]; const vx0 = p?.vx; const dtSopro = { x: p?.x, golpe: p?.golpe?.nome };
    passo(40);
    reg('Z2 Explosão: alvo à frente (+40) e alvo atrás (−40) são atingidos e caem (dano ~50, derruba)', e.hits === 1 && t2.hits === 1 && e.log[0].derruba && t2.log[0].derruba && e.log[0].dano === 50 && caiu(e) && caiu(t2), `frente ${e.hits}/${e.estado} · trás ${t2.hits}/${t2.estado}`);
    reg('Z2 Explosão: os dois são empurrados para longe do Zaku (radial)', e.x - L.x > 60 && L.x - t2.x > 60, `frente ${(e.x - L.x).toFixed(0)} · trás ${(L.x - t2.x).toFixed(0)}`);
    reg('Z2 Explosão: o item leve ATRÁS é lançado para trás (vira projétil do Zaku, some do chão, vx < 0)', !!p && vx0 < 0 && p.dono === L && !(s.itens || []).includes(it) && it.removido === true, `proj ${JSON.stringify(dtSopro)} vx ${vx0} · no chão ${(s.itens || []).includes(it)}`);
    f(); f2(); faxina();
    const lim = prep(40); const fl = contar(lim); lim.x = L.x + 130; TECLAS.especial(); passo(40);
    reg('Z2 Explosão: quem está além de ~100 px não é atingido', lim.hits === 0, `${lim.hits}`);
    fl();
    const sopr = L.def.golpes.especial.sopro, cx = L.def.golpes.especial.caixa;
    reg('Z2 Explosão: JSON sopro x −110 / largura 220 / forca 420; caixa x −100 / largura 200, profundidade 30, alturaMax 90', sopr.x === -110 && sopr.largura === 220 && sopr.forca === 420 && cx.x === -100 && cx.largura === 200 && cx.profundidade === 30 && cx.alturaMax === 90, JSON.stringify([sopr, cx]));
  });

  // ---------- Z3: Zankūha ----------
  tentar('Z3 zankuha', () => {
    const e = prep(50); const f = contar(e); const b = novoInimigo(e, L.x + 95, L.y); const fb = contar(b); const c = novoInimigo(e, L.x + 135, L.y); const fc = contar(c); const longe = novoInimigo(e, L.x + 240, L.y); const fL = contar(longe);
    TECLAS.jutsu(); passo(60);
    reg('Z3 Zankūha: 3 alvos alinhados levam dano (35, sem derrubar); quem passa do alcance não', e.hits === 1 && b.hits === 1 && c.hits === 1 && longe.hits === 0 && e.log[0].dano === 35 && !e.log[0].derruba, `${e.hits}/${b.hits}/${c.hits}/${longe.hits}`);
    const gd = L.def.golpes.jutsu.projetil;
    reg('Z3 Zankūha: forma "onda", atravessa, alcance 140 (+ saída 20 = lâmina de ~160 px), velocidade 600, sopro forca 300 no projétil', gd.forma === 'onda' && gd.atravessa === true && gd.alcance === 140 && gd.velocidade === 600 && gd.sopro?.forca === 300, JSON.stringify(gd));
    f(); fb(); fc(); fL(); faxina();
    // item leve no caminho vira projétil do Zaku; o 4º alvo (além do alcance da onda) leva o dano do item
    const a1 = prep(50); a1.x = L.x + 900; a1.invencivel = 99999; const a4 = novoInimigo(a1, L.x + 240, L.y); const fa4 = contar(a4);
    const kunai = item({ tipo: 'leve', id: 'kunai', x: L.x + 90, dano: 45 });
    TECLAS.jutsu(); passo(70);
    reg('Z3 Zankūha: kunai no caminho vira projétil e o alvo além dele (além do alcance da onda) leva o dano do item (45)', a4.hits === 1 && a4.log[0].dano === 45 && kunai.removido === true && !(s.itens || []).includes(kunai), `a4 ${a4.hits} ${JSON.stringify(a4.log.map((x) => x.dano))} · item removido ${kunai.removido}`);
    fa4(); faxina();
    // pesado só desliza
    const p1 = prep(60); const fp = contar(p1); const caixote = item({ tipo: 'pesado', id: 'caixote', x: L.x + 90 }); const x0 = caixote.x;
    TECLAS.jutsu(); passo(50);
    reg('Z3 Zankūha: caixote (pesado) no caminho só desliza (continua em scene.itens, x mudou ~45 px)', (s.itens || []).includes(caixote) && !caixote.removido && Math.abs(caixote.x - x0 - 45) <= 3 && !L.projeteis.some((p) => p instanceof ItemArremessado), `x ${x0} -> ${caixote.x} · no chão ${(s.itens || []).includes(caixote)}`);
    fp();
    // item na mão não é afetado
    const q1 = prep(60); const mao = item({ tipo: 'leve', id: 'kunai', x: L.x + 90, dano: 45 }); mao.dono = q1;
    TECLAS.jutsu(); passo(40);
    reg('Z3 Zankūha: item na mão de alguém não é afetado', !mao.removido && (s.itens || []).includes(mao) && sopros().length === 0, `${mao.removido}`);
    mao.dono = null;
  });

  // ---------- Z4: Combo de Pressão ----------
  tentar('Z4 combo', () => {
    const e = prep(40); const f = contar(e); let movido = false, ultAlt = 0;
    TECLAS.sequencia();
    for (let i = 0; i < 90; i++) { passo(1); if (e.hits === 3 && !movido) { movido = true; e.x = L.x + 82; } }
    const n = e.log, evs = n.map((x) => x.ev.split(':').pop()).join(',');
    reg('Z4 Combo: 5 acertos no mesmo alvo (n1..n5), só o 5º derruba', n.length === 5 && evs === 'n1,n2,n3,n4,n5' && n[4].derruba && n.slice(0, 4).every((x) => !x.derruba) && caiu(e), `${n.length} · ${evs} · derruba ${n.map((x) => x.derruba)}`);
    reg('Z4 Combo: dano 14/14/18/18/34 e acertos nos quadros da arte (temposAcerto 4,14,24,36,44, ±3)', n.map((x) => x.dano).join() === '14,14,18,18,34' && n.length === 5 && n.every((x, i) => Math.abs(x.q - [4, 14, 24, 36, 44][i]) <= 3), `${n.map((x) => `${x.dano}@${x.q?.toFixed(0)}`)}`);
    reg('Z4 Combo: o 4º e o 5º (rajadas, alcance ~90) acertam o alvo a ~80 px; medido na hora do acerto', n.length === 5 && n.slice(3).every((x) => Math.abs(x.dx - 82) <= 8) && movido, `dx no acerto ${n.map((x) => x.dx.toFixed(0))}`);
    f();
    const lg = prep(82); const fl = contar(lg); TECLAS.sequencia(); let primeiro = null;
    for (let i = 0; i < 80; i++) { passo(1); if (lg.hits > 0 && primeiro === null) primeiro = L.quadros; }
    reg('Z4 Combo: alvo a 82 px só é atingido depois dos socos e do joelho (caixa larga nos acertos 4/5), nunca antes do quadro ~30', lg.hits >= 1 && primeiro >= 28, `hits ${lg.hits} · 1º em ${primeiro?.toFixed?.(0)}`);
    fl();
    const gc = L.def.golpes.sequencia;
    reg('Z4 Combo: acertos 5, intervalo 7, empurrão parcial 0, avanço 24, investida desliza 0', gc.acertos === 5 && gc.intervaloAcerto === 7 && gc.empurraoParcial === 0 && gc.avanco === 24 && gc.investida?.desliza === 0, JSON.stringify([gc.acertos, gc.intervaloAcerto, gc.avanco]));
  });

  // ---------- Z5: Propulsão Ascendente ----------
  tentar('Z5 propulsao', () => {
    const e = prep(40); const f = contar(e); let zL = 0, zE = 0, noAr = false, aereo = null; TECLAS.sequencia_cima();
    for (let i = 0; i < 100; i++) {
      passo(1); zL = Math.max(zL, L.z); zE = Math.max(zE, e.z);
      if (!noAr && L.estado === 'pulo' && L.z > 25) { noAr = true; tecla('ataque'); aereo = L.golpe?.nome; }
    }
    reg('Z5 Propulsão: o Zaku sai do chão (z > 60)', zL > 60, `z máx ${zL.toFixed(0)}`);
    reg('Z5 Propulsão: o alvo perto sobe (z > 30), cai (derruba, dano 45) e termina no chão', e.hits === 1 && e.log[0].derruba && e.log[0].dano === 45 && zE > 30 && e.z === 0, `${e.hits} · z máx ${zE.toFixed(0)} · ${e.estado}`);
    reg('Z5 Propulsão: o Zaku fica no ar (estado pulo) e pode emendar o golpe aéreo', noAr && aereo === 'aereo', `noAr ${noAr} · golpe ${aereo}`);
    f();
    const lg = prep(40); lg.x = L.x + 130; const fl = contar(lg); TECLAS.sequencia_cima(); passo(60);
    reg('Z5 Propulsão: alvo a 130 px (fora da caixa −40..+40) não é atingido', lg.hits === 0, `${lg.hits}`);
    fl();
  });

  // ---------- Z6: Rajada Rasteira ----------
  tentar('Z6 rasteira', () => {
    const e = prep(120); const f = contar(e); TECLAS.sequencia_baixo(); passo(60);
    reg('Z6 Rasteira: alvo no chão a 120 px cai (dano 40, derruba)', e.hits === 1 && e.log[0].derruba && e.log[0].dano === 40 && caiu(e), `${e.hits} · ${e.estado}`);
    f();
    const a = prep(120); const fa = contar(a); TECLAS.sequencia_baixo();
    for (let i = 0; i < 60; i++) { a.z = 60; a.vz = 0; passo(1); }
    reg('Z6 Rasteira: alvo no ar (z 60) não leva (alturaMax 24)', a.hits === 0 && fim(a) === 0, `${a.hits} · dano ${fim(a)}`);
    a.z = 0; fa();
    // caixote (pesado) na zona vira arremesso e acerta um alvo atrás dele (fora da caixa de 155)
    const c = prep(60); c.x = L.x + 900; const alvo = novoInimigo(c, L.x + 215, L.y); const fAlvo = contar(alvo);
    const cx = item({ tipo: 'pesado', id: 'caixote', x: L.x + 120, dano: 55 });
    TECLAS.sequencia_baixo(); let vistoArr = false;
    for (let i = 0; i < 70; i++) { passo(1); if (L.projeteis.some((p) => p instanceof ItemArremessado)) vistoArr = true; }
    reg('Z6 Rasteira: caixote (pesado) na zona vira arremesso em arco e acerta o alvo atrás dele (dano do item 55, derruba)', vistoArr && cx.removido === true && alvo.hits === 1 && alvo.log[0].dano === 55 && alvo.log[0].derruba, `arremesso ${vistoArr} · removido ${cx.removido} · ${alvo.hits} ${JSON.stringify(alvo.log.map((x) => x.dano))}`);
    fAlvo();
    reg('Z6 Rasteira: JSON caixa 0..155 (rajada da tira), profundidade 24, alturaMax 24; sopro largura 160 forca 450', (() => { const gr = L.def.golpes.sequencia_baixo; return gr.caixa.largura === 155 && gr.caixa.alturaMax === 24 && gr.sopro.largura === 160 && gr.sopro.forca === 450; })(), 'ok');
  });

  // ---------- Z7: Impulso de Ar ----------
  tentar('Z7 impulso', () => {
    const e = prep(60); e.x = L.x + 900; e.invencivel = 99999; const x0 = L.x; const v0 = L.vida;
    TECLAS.sequencia_pulo(); const c1 = L.chakra;
    const r1 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'z7a' });
    passo(4); const r2 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'z7b' });
    reg('Z7 Impulso: nos primeiros quadros não leva dano (invencível até o fim do dash, quadro 24)', r1 === false && r2 === false && L.vida === v0, `${r1}/${r2} · vida ${v0 - L.vida}`);
    passo(60);
    reg('Z7 Impulso: avança ≥ 120 px (~150)', L.x - x0 >= 120 && L.x - x0 <= 165, `${(L.x - x0).toFixed(0)} px`);
    const r3 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'z7c' });
    reg('Z7 Impulso: depois do dash volta a ser vulnerável', r3 === true && L.vida < v0, `${r3}`);
    reg('Z7 Impulso: custo 25 pago uma vez (a rajada encadeada não cobra: o chakra só sobe depois do disparo)', L.chakra >= c1 - 0.5, `${c1.toFixed(1)} -> ${L.chakra.toFixed(1)}`);
    // rajada final acerta alvo a ~100 px do ponto de chegada
    const a = prep(60); a.x = L.x + 250; a.invencivel = 0; const fa = contar(a); const seq = []; const xi = L.x;
    TECLAS.sequencia_pulo();
    for (let i = 0; i < 70; i++) { passo(1); if (L.golpe && L.golpe.nome !== seq[seq.length - 1]) seq.push(L.golpe.nome); }
    reg('Z7 Impulso: sem alvo no caminho, a rajada final (impulso_rajada) acerta o alvo a ~100 px do ponto de chegada (dano 40, sem derrubar)', seq.join() === 'sequencia_pulo,impulso_rajada' && a.hits === 1 && a.log[0].dano === 40 && !a.log[0].derruba && L.x - xi >= 120, `${seq} · ${a.hits} ${JSON.stringify(a.log.map((x) => x.dano))} · avançou ${(L.x - xi).toFixed(0)}`);
    fa();
    const b = prep(60); b.x = L.x + 120; const fb = contar(b); TECLAS.sequencia_pulo(); passo(60);
    reg('Z7 Impulso: o dash não causa dano no corpo (alvo no caminho do dash leva só a rajada, 1 acerto)', b.hits <= 1 && b.log.every((x) => x.dano === 40), `${b.hits} ${JSON.stringify(b.log.map((x) => x.dano))}`);
    fb();
  });

  // ---------- Z8: Bombardeio Aéreo ----------
  tentar('Z8 bombardeio', () => {
    const exp = []; const orig = Projetil.prototype.explodir;
    Projetil.prototype.explodir = function (...a) { if (this.dono === L) exp.push({ x: this.x, z: this.z, q: L.quadros, p: this }); return orig.apply(this, a); };
    try {
      const rodar = (modo) => {
        const e = prep(60); e.x = L.x + 900; e.invencivel = 99999; exp.length = 0; const vistos = new Map(); let q = 0;
        TECLAS.sequencia_cima_pulo();
        if (modo === 'frente') k.direita.isDown = true; else if (modo === 'tras') k.esquerda.isDown = true;
        for (let i = 0; i < 100; i++) { passo(1); q++; for (const p of L.projeteis) if (p instanceof Projetil && !vistos.has(p)) vistos.set(p, { q, vx: p.vx, vz: p.vz }); }
        soltar(); const r = { exp: exp.slice(), vistos: [...vistos.values()], zMax: 0 }; return r;
      };
      const n0 = rodar(null);
      reg('Z8 Bombardeio: 3 disparos em quadros diferentes (~8 de intervalo), com vz negativo (diagonal para baixo)', n0.vistos.length === 3 && Math.abs(n0.vistos[1].q - n0.vistos[0].q - 8) <= 1 && Math.abs(n0.vistos[2].q - n0.vistos[1].q - 8) <= 1 && n0.vistos.every((v) => v.vz < 0), `quadros ${n0.vistos.map((v) => v.q)} · vz ${n0.vistos.map((v) => v.vz)}`);
      reg('Z8 Bombardeio: 3 explosões, cada uma no chão (z ≤ 0)', n0.exp.length === 3 && n0.exp.every((x) => x.z <= 0.5), `${n0.exp.length} · z ${n0.exp.map((x) => x.z.toFixed(1))}`);
      const fr = rodar('frente'), tr = rodar('tras');
      const d0 = n0.exp[0].x, dF = fr.exp[0].x, dT = tr.exp[0].x;
      reg('Z8 Bombardeio ajustável: com FRENTE o 1º impacto cai mais longe que sem nada; com TRÁS, mais perto', fr.exp.length === 3 && tr.exp.length === 3 && dF > d0 + 20 && dT < d0 - 20, `trás ${dT.toFixed(0)} < nada ${d0.toFixed(0)} < frente ${dF.toFixed(0)}`);
      reg('Z8 Bombardeio ajustável: frente vx ×1,4 e trás vx ×0,5 (e mais vertical)', Math.abs(fr.vistos[0].vx / n0.vistos[0].vx - 1.4) < 0.05 && Math.abs(tr.vistos[0].vx / n0.vistos[0].vx - 0.5) < 0.05 && Math.abs(tr.vistos[0].vz) > Math.abs(n0.vistos[0].vz), `vx ${tr.vistos[0].vx}/${n0.vistos[0].vx}/${fr.vistos[0].vx} · vz ${tr.vistos[0].vz}/${n0.vistos[0].vz}`);
      // alvo no ponto do 1º impacto: dano direto ~20 e a explosão (30, derruba)
      const e = prep(60); e.x = d0 + 0; const fe = contar(e); TECLAS.sequencia_cima_pulo(); passo(90);
      const evs = e.log.map((x) => x.ev.split(':').slice(-2).join(':'));
      reg('Z8 Bombardeio: alvo no ponto de impacto leva o dano direto (20) e a explosão no chão (30, derruba, evento :x)', e.log.some((x) => x.dano === 20 && !x.derruba) && e.log.some((x) => x.dano === 30 && x.derruba && x.ev.endsWith(':x')), `${e.hits} ${JSON.stringify(e.log.map((x) => x.dano + '/' + x.ev.split(':').slice(-2).join(':')))}`);
      fe();
      const j = L.def.golpes.sequencia_cima_pulo;
      reg('Z8 Bombardeio: JSON salto vz 480 / vxFrente 40, rajada 3 × 8 ajustável, explode raio 40 dano 30 empurrão 16', j.salto.vz === 480 && j.salto.vxFrente === 40 && j.projetil.rajada.quantidade === 3 && j.projetil.rajada.intervalo === 8 && j.projetil.rajada.ajustavel === true && j.explode.raio === 40 && j.explode.dano === 30 && j.explode.empurrao === 16, 'ok');
    } finally { Projetil.prototype.explodir = orig; soltar(); }
  });

  // ---------- Z9: Zankūkyokuha ----------
  tentar('Z9 kyokuha', () => {
    const e = prep(80); const f = contar(e); const b = novoInimigo(e, L.x + 130, L.y); const fb = contar(b);
    TECLAS.sequencia_baixo_pulo(); passo(80);
    reg('Z9 Zankūkyokuha: derruba 2 alvos alinhados (dano 70)', e.hits === 1 && b.hits === 1 && e.log[0].derruba && b.log[0].derruba && e.log[0].dano === 70 && caiu(e) && caiu(b), `${e.hits}/${b.hits} · ${e.estado}/${b.estado}`);
    f(); fb(); faxina();
    // lança um leve e um pesado (alvos em faixas diferentes de profundidade: o kunai vai na do Zaku, o caixote na do 2º alvo)
    const sinal = L.y + 30 <= s.chao.yMax ? 1 : -1;
    const a = prep(400); a.x = L.x + 300; a.y = L.y; const fa = contar(a); const bb = novoInimigo(a, L.x + 220, L.y + 30 * sinal); const fbb = contar(bb);
    const kunai = item({ tipo: 'leve', id: 'kunai', x: L.x + 70, dano: 45 }); const cx = item({ tipo: 'pesado', id: 'caixote', x: L.x + 130, y: L.y + 30 * sinal, dano: 55 });
    TECLAS.sequencia_baixo_pulo(); let arr = false, leve = false;
    for (let i = 0; i < 90; i++) { passo(1); if (L.projeteis.some((p) => p instanceof ItemArremessado)) arr = true; if (sopros().some((p) => p instanceof Projetil)) leve = true; }
    reg('Z9 Zankūkyokuha: lança o leve (projétil, dano 45 no alvo da faixa dele) e o pesado (arremesso, dano 55 no alvo da faixa dele)', leve && arr && kunai.removido && cx.removido && a.log.some((x) => x.dano === 45) && bb.log.some((x) => x.dano === 55 && x.derruba), `leve ${leve} · arremesso ${arr} · a ${JSON.stringify(a.log.map((x) => x.dano))} · b ${JSON.stringify(bb.log.map((x) => x.dano))}`);
    fa(); fbb(); faxina();
    // quebrável de cenário no caminho
    const z = prep(400); z.x = L.x + 900;
    let quebrou = 'não testado';
    try {
      const cen = new ObjetosCenario(s, { chao: s.chao, objetos: [{ tipo: 'jarro', x: L.x + 120, y: L.y, conteudo: 'nada' }] }); const ob = cen.objetos[0];
      s.objetos.objetos.push(ob); cenarios.push(ob);
      TECLAS.sequencia_baixo_pulo(); passo(80);
      quebrou = ob.vivo === false;
    } catch (err) { quebrou = 'não testado: ' + err.message; }
    reg('Z9 Zankūkyokuha: um quebrável de cenário (jarro, vida 1) no caminho da onda quebra', quebrou === true, String(quebrou));
    faxina();
    const j = L.def.golpes.sequencia_baixo_pulo.projetil;
    reg('Z9 Zankūkyokuha: JSON raio 18, profundidade 40, alcance 140 (leque de ~160 px da tira), velocidade 380, atravessa, sopro forca 520', j.raio === 18 && j.profundidade === 40 && j.alcance === 140 && j.velocidade === 380 && j.atravessa === true && j.sopro.forca === 520, JSON.stringify(j));
  });

  // ---------- Z10: secreto Pressão Absoluta ----------
  tentar('Z10 secreto', () => {
    const rec = []; const ouvir = (d) => { if (d.golpe === 'pressao_absoluta') rec.push(d); }; bus.on('lutador:recarga', ouvir);
    try {
      const sd = L.def.secretos.pressao_absoluta;
      reg('Z10 JSON: passos frente, frente, jutsu · custo 45 · cooldown 90 · tipo golpe', sd.passos.join() === 'frente,frente,jutsu' && sd.custoChakra === 45 && sd.cooldown === 90 && sd.tipo === 'golpe' && sd.golpe === 'pa_corrente', JSON.stringify([sd.passos, sd.custoChakra, sd.cooldown, sd.tipo]));
      // sem chakra não liga
      prep(60); L.chakra = 30; abrir(); tecla('direita'); tecla('direita'); tecla('jutsu'); passo(3);
      reg('Z10 Secreto: sem chakra (30 < 45) não liga', !String(L.golpe?.nome).startsWith('secreto:') && L.modos.secs.length === 0 && !(L.modos.recargas.get('pressao_absoluta') > 0), `${L.golpe?.nome} · ${L.modos.secs.length}`);
      calma(); passo(80);
      // liga
      const e = prep(40); const f = contar(e); L.chakra = 100; const c0 = L.chakra; rec.length = 0; const d0 = e.x - L.x;
      abrir(); tecla('direita'); tecla('direita'); tecla('jutsu');
      reg('Z10 Secreto: comando I+O → frente → frente → L liga e gasta 45', L.golpe?.nome === 'secreto:pa_corrente' && Math.abs(c0 - L.chakra - 45) <= 2.5 && L.modos.secs.length === 1, `${L.golpe?.nome} · chakra ${(c0 - L.chakra).toFixed(1)}`);
      reg('Z10 Secreto: cooldown 90 s (recarga e evento)', Math.abs(L.modos.recargas.get('pressao_absoluta') - 5400) <= 12 && rec.some((x) => x.tempoMax === 90), `${L.modos.recargas.get('pressao_absoluta')} · ${JSON.stringify(rec[0])}`);
      // shuriken inimiga que entra na corrente vira do Zaku (e outro projétil inimigo com `explode` NÃO é desviado)
      passo(14);
      const gS = { nome: 'shuriken_inimiga', dano: 77, empurrao: 4, pausa: 2, evento: 'z10s', projetil: { forma: 'shuriken', velocidade: 300, alcance: 400, altura: 30, profundidade: 14, alturaMax: 50 } };
      const px = new Projetil(e, gS, { x: e.x - 18, y: e.y, z: 30, vx: -300, vy: 0 }); e.projeteis.push(px);
      const gE = { nome: 'bomba_inimiga', dano: 10, explode: { raio: 30, dano: 5 }, evento: 'z10e', projetil: { forma: 'bola', velocidade: 300, alcance: 400, altura: 30, profundidade: 14, alturaMax: 50 } };
      const pe = new Projetil(e, gE, { x: e.x - 18, y: e.y + 4, z: 30, vx: -300, vy: 0 }); e.projeteis.push(pe);
      const v0 = L.vida; passo(3);
      reg('Z10 Secreto: shuriken inimiga que entra na corrente vira do Zaku (dono, direção invertida) e acerta o inimigo', px.dono === L && px.vx > 0 && !e.projeteis.includes(px) && L.vida === v0, `dono ${px.dono === L} · vx ${px.vx}`);
      reg('Z10 Secreto: projétil inimigo com `explode` NÃO é desviado (segue contra o Zaku)', pe.dono === e && pe.vx < 0, `dono ${pe.dono === L} · vx ${pe.vx}`);
      pe.destruir();
      // durante a corrente: soco não interrompe (nem golpe que derruba); alvo arrastado; acertos; final
      const seq = [L.golpe.nome]; let q = 17; let feito = false, sofreu = false, zMax = 0, dMax = 0;
      for (; q < 330; q++) {
        passo(1);
        if (L.golpe && L.golpe.nome !== seq[seq.length - 1]) seq.push(L.golpe.nome);
        if (L.golpe?.nome === 'secreto:pa_corrente' && !feito && e.hits >= 4) {
          feito = true; const v1 = L.vida, r = L.receberGolpe(e, { nome: 'soco2', dano: 30, evento: 'z10b' }), r2 = L.receberGolpe(e, { nome: 'derruba', dano: 30, derruba: true, evento: 'z10c' });
          sofreu = r === true && r2 === true && L.vida < v1 && L.estado === 'golpe' && L.golpe?.nome === 'secreto:pa_corrente';
        }
        if (L.golpe?.nome === 'secreto:pa_corrente') dMax = Math.max(dMax, e.x - L.x);
        zMax = Math.max(zMax, e.z);
        if (!L.golpe && q > 20 && L.modos.secs.length === 0) break;
      }
      const corr = e.log.filter((x) => /:n\d+$/.test(x.ev));
      reg('Z10 Secreto: cadeia corrente → final, ~3,6 a 4,3 s no total', seq.join() === 'secreto:pa_corrente,secreto:pa_final' && q >= 216 && q <= 258, `${seq.join('>')} · ${q} quadros`);
      reg('Z10 Secreto: a shuriken devolvida acertou o inimigo (dano 77) e o Zaku não levou a dela', e.log.some((x) => x.dano === 77), `${JSON.stringify(e.log.filter((x) => x.dano === 77).map((x) => x.ev))}`);
      reg('Z10 Secreto: o Zaku não foi interrompido por soco/golpe que derruba durante a corrente (superarmadura)', feito && sofreu, `corrente ${feito} · ${sofreu}`);
      reg('Z10 Secreto: o inimigo na corrente é arrastado (distância cresce) e leva ≥ 6 acertos leves (dano 8, sem derrubar)', dMax > d0 + 80 && corr.length >= 6 && corr.length <= 10 && corr.every((x) => !x.derruba && x.dano === 8), `distância ${d0.toFixed(0)} -> ${dMax.toFixed(0)} · ${corr.length} acertos`);
      const ult = e.log[e.log.length - 1];
      reg('Z10 Secreto: o final (dano 120 desde 2026-12-11, o golpe mais forte; derruba) lança o alvo para o alto', !/:n\d+$/.test(ult.ev) && ult.dano === 120 && ult.derruba && zMax > 20, `lanca 360 · ${ult.ev.split(':').pop()}/${ult.dano} · z máx ${zMax.toFixed(0)}`);
      reg('Z10 Secreto: acaba limpo (sem secreto, sem corrente ativa, Zaku parado)', L.modos.secs.length === 0 && !L.golpe && L.estado === 'parado' && !L.sopro && !L.soproDy, `${L.modos.secs.length} · ${L.estado} · sopro ${!!L.sopro}`);
      f();
      // cooldown: de novo logo depois não liga
      calma(); L.chakra = L.chakraMax; abrir(); tecla('direita'); tecla('direita'); tecla('jutsu'); passo(3);
      reg('Z10 Secreto: dentro do cooldown de 90 s não liga de novo', !String(L.golpe?.nome).startsWith('secreto:') && L.modos.secs.length === 0, `${L.golpe?.nome}`);
      // corrente ajustável: segurar BAIXO (ou CIMA, perto da borda) move a zona em y
      const sinal = L.y + 60 <= s.chao.yMax ? 1 : -1;
      const a = prep(60); a.y = L.y + 60 * sinal; const fa = contar(a); L.chakra = 100;
      abrir(); tecla('direita'); tecla('direita'); tecla('jutsu'); passo(40);
      const antes = a.hits, dy0 = L.soproDy;
      k[sinal > 0 ? 'baixo' : 'cima'].isDown = true; passo(70); soltar();
      reg('Z10 Secreto: segurar BAIXO (ou CIMA perto da borda) desloca a zona (alvo fora da faixa original, +60 px em y, passa a ser atingido)', antes === 0 && dy0 === 0 && Math.abs(L.soproDy) >= 49 && a.hits >= 1 && a.log.every((x) => x.dano === 8), `antes ${antes} · dy ${L.soproDy} · depois ${a.hits}`);
      fa();
      // chefe é arrastado ×0,4
      const cmum = prep(40); const ccefe = novoInimigo(cmum, L.x + 40, L.y + 8); ccefe.chefe = true; ccefe.invencivel = 99999; cmum.invencivel = 99999; const xm = cmum.x, xc = ccefe.x; L.chakra = 100;
      abrir(); tecla('direita'); tecla('direita'); tecla('jutsu'); passo(50);
      const dm = cmum.x - xm, dc = ccefe.x - xc;
      reg('Z10 Secreto: o chefe é arrastado ~0,4× (menos que o inimigo comum)', dm > 20 && dc > 2 && dc / dm > 0.25 && dc / dm < 0.6, `comum ${dm.toFixed(0)} · chefe ${dc.toFixed(0)}`);
      ccefe.chefe = false; calma(); passo(5);
    } finally { bus.off('lutador:recarga', ouvir); soltar(); }
  });

  // ---------- Z11: limpeza ----------
  tentar('Z11 limpeza', () => {
    prep(40); TECLAS.especial(); passo(60);
    reg('Z11 o anel/sopro não deixa o Zaku ocupado: o golpe acabou', !L.golpe && L.estado === 'parado' && !L.sopro, `${L.estado}`);
    const e = prep(60); L.chakra = 100; abrir(); tecla('direita'); tecla('direita'); tecla('jutsu'); passo(30);
    const tinha = !!L.sopro; L.golpe = null; L.mudar('parado'); passo(3);
    reg('Z11 corrente interrompida (golpe cancelado) some sozinha, sem sobra de sopro', tinha && !L.sopro && !L.soproDy, `tinha ${tinha} · sobra ${!!L.sopro}`);
    L.modos.encerrarTudo(true);
    prep(60); L.chakra = 100; L.modos.recargas.clear(); abrir(); tecla('direita'); tecla('direita'); tecla('jutsu'); passo(30);
    const gr2 = L.sopro?.spr || L.sopro?.gr; L.limparCombate('destruir');
    reg('Z11 limparCombate no meio da corrente apaga o sopro e o desenho (morte/queda na água/troca de parte)', !!gr2 && !L.sopro && !gr2.active, `tinha ${!!gr2} · sopro ${!!L.sopro} · gr ativo ${gr2?.active}`);
    L.golpe = null; L.mudar('parado'); L.modos.encerrarTudo(true);
  });

  // ---------- fim ----------
  prep(40); faxina();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'zaku_moveset pronto';
