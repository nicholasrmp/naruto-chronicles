// Teste do Lote 14 (moveset da Sakura conforme o design 4.3) — docs/SPEC_sakura_moveset.md §3.
// Uso: await fetch('/tools/testes/sakura_moveset.js').then(r=>r.text()).then(eval); await testarSakura()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots (nome, cooldown, custo, disparo por tecla), SHANNARŌ! (comum, defendendo e chefe), Kunais em leque, Combo da Determinação,
// Kawarimi pelas costas, Chuva de Kunais Explosivas, Armadilha Explosiva (gatilho, máximo 3, duração, limpeza), Investida de Precisão (invencível 12 quadros),
// Ilusão de Pétalas (comum e chefe), Kai (status de dona e aliado, corte de carga) e Controle Perfeito (custo ×0,7, regeneração ×1,4, 30 s, I+O).
window.testarSakura = async function (id = 'sakura', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'sakura_moveset');   // a Sakura não tem tiras: espera o Boot inteiro (usa as animações do Naruto como sinal)
  const restaurarSave = NCT.guardarSave();
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  let s, L, k, C;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } };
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
    L.def = L.defBase; L.recalcularDef(); L.marcas?.clear();
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
    C.cmd = null; C.buffer.length = 0; C.qChakra = -999;
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 0; L.contraRecarga = 0; L.golpe = null; L.vxGolpe = 0; L.z = 0; L.vz = 0;
    L.status.limpar(); if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0];
    delete e.receberGolpe; e.chefe = false; e.status.limpar(); e.status.imune.clear(); e.status.imuneControle = 0; e.firmezaAte = 0; e.stunHist = []; e.cadeiaIni = null; e.cadeiaFim = 0; e.marcas?.clear();
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
    protegerOutros(e);
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 220), cam + 520); L.x = e.x - dist; L.y = e.y; L.olhar = 1; e.olhar = -1;
    passo(3); return e;
  };
  const novoInimigo = (base, x, y) => {
    const e = new Lutador(s, Dados.personagem(s, base.id), { x, y, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; s.inimigos.push(e); extras.push(e); passo(1); return e;
  };
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const r = o(a, gg); if (r && r !== 'kawarimi' && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, est, derruba: !!gg.derruba, dano: gg.dano, q: L.quadros }); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);
  const fim = (e) => e.vidaMax - e.vida;
  const armadilhas = () => L.projeteis.filter((p) => p.armadilha && p.vivo);

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.3 (nome, cooldown em s, custo de chakra) por slot
  const NORMAL = {
    especial: ['SHANNARŌ!', 5, 65], jutsu: ['Kunais em leque', 4, 22], sequencia: ['Combo da Determinação', 3, 10],
    sequencia_cima: ['Kawarimi: Ataque pelas Costas', 4, 20], sequencia_baixo: ['Armadilha Explosiva', 6, 20], sequencia_pulo: ['Investida de Precisão', 3, 20],
    sequencia_cima_pulo: ['Ilusão de Pétalas', 7, 30], sequencia_baixo_pulo: ['Chuva de Kunais Explosivas', 6, 25],
  };

  // ---------- K1: os 8 slots ----------
  tentar('K1 slots', () => {
    for (const [slot, [nome, cd, custo]] of Object.entries(NORMAL)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`K1 ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`K1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`K1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      L.golpe = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
      if (L.estado !== 'parado') L.mudar('parado');
      L.z = 0; L.vz = 0; L.vxGolpe = 0;
    }
    prep(40);
    const sem = Object.keys(NORMAL).filter((sl) => !['sequencia_cima', 'sequencia_baixo_pulo'].includes(sl) && !L.def.golpes[sl].provisorio);   // Kawarimi e Chuva já têm arte (rodada 2)
    reg('K1 todos os golpes novos estão marcados "provisorio" (sem arte)', sem.length === 0, sem.join());
    reg('K1 saíram o "Kunai com Selo Explosivo" e o "Shuriken"', L.def.golpes.especial.nome !== 'Kunai com Selo Explosivo' && L.def.golpes.sequencia.nome !== 'Shuriken', `${L.def.golpes.especial.nome} · ${L.def.golpes.sequencia.nome}`);
    reg('K1 sem transformação nem secreto', !L.def.transformacoes && !L.def.secretos && Object.keys(L.def.amplificacoes || {}).join() === 'controle', `${Object.keys(L.def.transformacoes || {})} ${Object.keys(L.def.secretos || {})} ${Object.keys(L.def.amplificacoes || {})}`);
  });

  // ---------- K2: SHANNARŌ! ----------
  tentar('K2 shannaro', () => {
    const e = prep(40); const f = contar(e); const x0 = e.x; TECLAS.especial(); passo(60);
    const gd = L.def.golpes.especial, calc = e.calcularDano(L, gd);
    reg('K2 SHANNARŌ!: acerta uma vez, derruba e leva o dano do golpe (~170 × ataque)', e.hits === 1 && e.log[0].derruba && caiu(e) && fim(e) === calc && calc >= 100, `${e.hits} acerto(s) · dano ${fim(e)} (calculado ${calc}) · ${e.estado}`);
    reg('K2 SHANNARŌ!: empurra muito mais que o soco (≥ 50 px)', e.x - x0 >= 50, `empurrou ${(e.x - x0).toFixed(0)} px (soco comum: ${L.def.golpes.ataque1.empurrao})`);
    reg('K2 SHANNARŌ!: preparo visível (início 18), pausa 12, tremor forte e Inner Sakura só visual', gd.inicio === 18 && gd.pausa === 12 && gd.tremor >= 0.02 && gd.fxGolpe?.[0]?.chave === 'fx:inner_sakura' && gd.fxGolpe[0].atras === true && gd.fxGolpe[0].quadro === 4, JSON.stringify(gd.fxGolpe));
    f();
    const d = prep(30); d.olhar = -1; d.mudar('defesa'); d.guarda = 500; const fd = contar(d); TECLAS.especial(); passo(40);
    reg('K2 SHANNARŌ!: contra alvo defendendo quebra a defesa (dano cheio, não 15 %) e derruba', d.hits === 1 && fim(d) >= 100 && caiu(d), `${d.hits} · dano ${fim(d)} · ${d.estado}`);
    fd();
    const c = prep(30); c.chefe = true; const fc = contar(c); TECLAS.especial(); passo(40);
    reg('K2 SHANNARŌ! contra chefe: mesmo golpe, acerta e tira vida', c.hits === 1 && fim(c) > 100, `${c.hits} · dano ${fim(c)}`);
    c.chefe = false; fc();
  });

  // ---------- K3: Kunais em leque ----------
  tentar('K3 kunais', () => {
    const ym = (s.chao.yMin + s.chao.yMax) / 2;
    const c = prep(60); c.x = L.x + 290; c.y = L.y = ym;
    const a = novoInimigo(c, c.x, ym - 19), b = novoInimigo(c, c.x, ym + 19);
    const fs = [contar(c), contar(a), contar(b)];
    TECLAS.jutsu(); passo(90);
    reg('K3 Kunais: 3 inimigos em leque levam 1 kunai cada', c.hits === 1 && a.hits === 1 && b.hits === 1, `${a.hits}/${c.hits}/${b.hits}`);
    reg('K3 Kunais: dano 30 cada, sem derrubar', [c, a, b].every((x) => x.log[0].dano === 30 && !x.log[0].derruba && !caiu(x)), [c, a, b].map((x) => `${x.log[0].dano}/${x.log[0].derruba}/${x.estado}`).join(' '));
    fs.forEach((f) => f()); faxina();
    const e = prep(40); const f = contar(e); TECLAS.jutsu();
    let max = 0, formas = ''; for (let i = 0; i < 25; i++) { passo(1); if (L.projeteis.length > max) { max = L.projeteis.length; formas = [...new Set(L.projeteis.map((p) => p.forma))].join(); } }
    passo(40);
    const evs = new Set(e.log.map((x) => x.ev));
    reg('K3 Kunais: 3 projéteis "kunai"; o mesmo alvo perto leva mais de 1 (eventos próprios :p<k>)', max === 3 && formas === 'kunai' && e.hits >= 2 && evs.size === e.hits && [...evs].every((v) => /:p\d$/.test(v)), `${max} proj · ${formas} · ${e.hits} acertos · ${[...evs].map((v) => v.split(':').pop())}`);
    const gp = L.def.golpes.jutsu.projetil;
    reg('K3 Kunais: espalhamento 16, alcance 280', gp.quantidade === 3 && gp.espalhamento === 16 && gp.alcance === 280 && gp.eventoProprio === true, JSON.stringify([gp.quantidade, gp.espalhamento, gp.alcance]));
    f();
  });

  // ---------- K4: Combo da Determinação ----------
  tentar('K4 combo', () => {
    const e = prep(40); const f = contar(e); const x0 = L.x; TECLAS.sequencia(); passo(70);
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('K4 Combo: 3 acertos no mesmo alvo (n1,n2,n3), só o último derruba', e.hits === 3 && evs === 'n1,n2,n3' && e.log[2].derruba && !e.log[0].derruba && !e.log[1].derruba, `${e.hits} · ${evs} · derruba ${e.log.map((x) => x.derruba)}`);
    reg('K4 Combo: dano 22/22/38 e para no 1º alvo', e.log[0]?.dano === 22 && e.log[1]?.dano === 22 && e.log[2]?.dano === 38 && L.x - x0 < 30, `${e.log.map((x) => x.dano)} · avançou ${(L.x - x0).toFixed(0)}`);
    f();
    const b = prep(5); b.invencivel = 99999; b.x = L.x + 900; const xb = L.x; TECLAS.sequencia(); const n = 3 + ate(() => L.estado !== 'golpe', 200); const d = L.x - xb;
    reg('K4 Combo: errando avança ~30 px e termina sem recuperação longa', d >= 25 && d <= 35 && n <= 50, `${d.toFixed(0)} px · ${n} quadros`);
  });

  // ---------- K5: Kawarimi: Ataque pelas Costas (rodada 2, 2026-12-12) ----------
  tentar('K5 kawarimi', () => {
    const e = prep(90); const f = contar(e); const x0 = L.x; TECLAS.sequencia_cima();
    const tiras = new Set(); for (let i = 0; i < 50; i++) { passo(1); tiras.add(L.nomeTira()); if (e.hits) break; }
    reg('K5 Kawarimi: toca kawarimi_some (preparo) e depois kawarimi_golpe', tiras.has('kawarimi_some') && tiras.has('kawarimi_golpe'), [...tiras].join());
    reg('K5 Kawarimi: reaparece atrás do inimigo, virada para ele', (L.x - e.x) * Math.sign(e.x - x0) > 10 && L.olhar === Math.sign(e.x - L.x), `x ${L.x.toFixed(0)} · alvo ${e.x.toFixed(0)} · olhar ${L.olhar}`);
    reg('K5 Kawarimi: a estocada acerta (55) e derruba, no quadro de braço esticado', e.hits === 1 && e.log[0].dano === 55 && e.log[0].derruba && L.posTira() >= 1 && L.posTira() <= 3, `${e.hits} · ${e.log[0]?.dano} · pos ${L.posTira()}`);
    f();
  });

  // ---------- K6: Armadilha Explosiva ----------
  tentar('K6 armadilha', () => {
    const e = prep(60); e.x = L.x + 900; const f = contar(e); const x0 = L.x; TECLAS.sequencia_baixo(); passo(20);
    const A = armadilhas()[0];
    reg('K6 Armadilha: fica parada no chão ~40 px à frente', armadilhas().length === 1 && A.z === 0 && A.vx === 0 && Math.abs(A.x - (x0 + 40)) <= 3, `${armadilhas().length} · x ${A?.x.toFixed(0)} (esperado ${x0 + 40})`);
    L.x = A.x; L.mudar('parado'); passo(10);
    reg('K6 Armadilha: a dona em cima dela não a dispara', A.vivo && e.hits === 0, `${A.vivo}`);
    e.x = A.x + 12; e.y = A.y; passo(3);
    const calc = e.calcularDano(L, { ...L.def.golpes.sequencia_baixo.armadilha.explode, custoChakra: 20 });
    reg('K6 Armadilha: inimigo que entra no raio explode e leva o dano (~90), derrubado', !A.vivo && e.hits === 1 && /:x$/.test(e.log[0].ev) && fim(e) > 50 && Math.abs(fim(e) - calc) <= 3 && caiu(e), `${e.hits} · ${e.log[0]?.ev} · dano ${fim(e)} (calc ${calc}) · ${e.estado}`);
    reg('K6 Armadilha: depois de explodir não sobra nada', armadilhas().length === 0 && A.obj === null, `${armadilhas().length}`);
    f();
    const e2 = prep(60); e2.x = L.x + 900; L.x = s.cameras.main.scrollX + 60; const f2 = contar(e2); const xs = [];
    for (let i = 0; i < 4; i++) { L.modos.recargas.clear(); L.chakra = L.chakraMax; L.x = L.x + 40; L.mudar('parado'); TECLAS.sequencia_baixo(); passo(24); xs.push(Math.round(L.x + 40)); }
    const vivas = armadilhas(), x = vivas.map((p) => Math.round(p.x));
    reg('K6 Armadilha: a 4ª remove a mais antiga (só 3 vivas), sem explodir', vivas.length === 3 && e2.hits === 0 && x.join() === xs.slice(1).join(), `${vivas.length} vivas · x ${x} (esperado ${xs.slice(1)}) · acertos ${e2.hits}`);
    passo(750);
    reg('K6 Armadilha: some sozinha depois de 12 s (sem explodir)', armadilhas().length === 0 && e2.hits === 0 && L.projeteis.length === 0, `${armadilhas().length} vivas`);
    f2();
    const e3 = prep(60); e3.x = L.x + 900; L.modos.recargas.clear(); TECLAS.sequencia_baixo(); passo(20); L.modos.recargas.clear(); L.x += 60; TECLAS.sequencia_baixo(); passo(20);
    const antes = armadilhas(); const n0 = antes.length; L.limparCombate('fim');
    reg('K6 Armadilha: nada sobra depois de limparCombate', n0 === 2 && L.projeteis.length === 0 && antes.every((p) => !p.vivo && p.obj === null), `${n0} antes · ${L.projeteis.length} depois`);
  });

  // ---------- K7: Investida de Precisão ----------
  tentar('K7 investida', () => {
    const e = prep(60); L.kawarimiRecarga = 9999; e.x = L.x + 900; TECLAS.sequencia_pulo();
    ate(() => L.quadros >= 5, 30); const v0 = L.vida, inv = L.invencivel;
    const r1 = L.receberGolpe(e, { nome: 'teste', dano: 500, derruba: true });
    reg('K7 Investida: golpe recebido nos primeiros quadros não tira vida', r1 === false && L.vida === v0 && inv > 0, `retorno ${r1} · vida ${L.vida - v0}`);
    ate(() => L.quadros >= 10.5, 30);
    const r2 = L.receberGolpe(e, { nome: 'teste', dano: 500, derruba: true, evento: 'k7a' });
    reg('K7 Investida: ainda invencível no quadro 11', r2 === false && L.vida === v0, `retorno ${r2}`);
    ate(() => L.quadros >= 13.5 || L.estado !== 'golpe', 30);
    const r3 = L.receberGolpe(e, { nome: 'teste', dano: 100, evento: 'k7b' });
    reg('K7 Investida: depois do quadro 12 volta a levar golpe', !!r3 && L.vida < v0, `retorno ${r3} · vida ${L.vida - v0}`);
    const b = prep(60); const fb = contar(b); const x0 = L.x; TECLAS.sequencia_pulo(); passo(40);
    reg('K7 Investida: desliza, acerta a palma (~50) e derruba', b.hits === 1 && b.log[0].derruba && b.log[0].dano === 50 && caiu(b) && L.x - x0 > 20 && L.x - x0 <= 80, `${b.hits} · derruba ${b.log[0]?.derruba} · dano ${b.log[0]?.dano} · avançou ${(L.x - x0).toFixed(0)}`);
    reg('K7 Investida: a palma empurra ~40 px', fim(b) > 0 && L.def.golpes.sequencia_pulo.empurrao === 40, `${L.def.golpes.sequencia_pulo.empurrao}`);
    fb();
    const m = prep(60); m.invencivel = 99999; m.x = L.x + 900; const xm = L.x; TECLAS.sequencia_pulo(); const n = 3 + ate(() => L.estado !== 'golpe', 200); const d = L.x - xm;
    reg('K7 Investida: errando desliza ~80 px e termina logo (sem recuperação extra)', d >= 70 && d <= 90 && n <= 32, `${d.toFixed(0)} px · ${n} quadros`);
  });

  // ---------- K8: Ilusão de Pétalas ----------
  let baseK8 = 0;
  const elip = () => s.children.list.filter((o) => o.type === 'Ellipse' && o.width <= 6).length;   // só as pétalas (4×2); as sombras dos lutadores são 34×9
  tentar('K8 ilusao', () => {
    const e = prep(60); baseK8 = elip(); const dentro = novoInimigo(e, L.x + 130, L.y), fora = novoInimigo(e, L.x + 200, L.y);
    const fs = [contar(e), contar(dentro), contar(fora)];
    const base = elip(), folha = () => s.children.list.some((o) => o.texture?.key === 'fx:petalas');
    TECLAS.sequencia_cima_pulo(); ate(() => L.quadros >= 48, 70); const pet = elip() - base, viuFolha = folha(); passo(60);
    reg('K8 Ilusão: alvos na área (−20..+140) ficam com desorientação por 6 s e presos nas pétalas 5 s (rodada 3), sem dano', e.hits === 1 && dentro.hits === 1 && e.status.tem('desorientacao') && dentro.status.tem('desorientacao') && fim(e) === 0 && fim(dentro) === 0 && e.status.get('desorientacao').qMax === 360 && e.status.tem('amarrado') && dentro.status.get('amarrado')?.qMax === 300, `${e.hits}/${dentro.hits} · desorientação ${e.status.tem('desorientacao')} · dano ${fim(e)} · qMax ${e.status.get('desorientacao')?.qMax}`);
    reg('K8 Ilusão: quem está fora da área (+200) não é afetado', fora.hits === 0 && !fora.status.tem('desorientacao'), `${fora.hits}`);
    reg('K8 Ilusão: pétalas na tela (folha fx:petalas ou ≥ 10 desenhadas em código)', viuFolha || pet >= 10, `folha ${viuFolha} · ${pet} pétalas em código`);   // 2026-12-07: com a folha fx:petalas o Tecnicas.js não desenha em código
    fs.forEach((f) => f()); faxina();
    const c = prep(60); c.chefe = true; const fc = contar(c); TECLAS.sequencia_cima_pulo(); passo(60);
    reg('K8 Ilusão contra chefe: não fica desorientado (resiste), sem dano', c.hits === 1 && !c.status.tem('desorientacao') && fim(c) === 0, `${c.hits} · ${c.status.lista().map((x) => x.tipo)} · dano ${fim(c)}`);
    c.chefe = false; fc();
  });

  // As pétalas usam tween do Phaser, que anda pelo relógio real (Date.now), não pelo game.step: anda ~1,4 s de verdade (passo + espera curta, senão o limite de atraso do tween pula o tempo).
  const r0 = performance.now(); while (elip() > baseK8 && performance.now() - r0 < 8000) { passo(1); await new Promise((r) => setTimeout(r, 20)); }
  reg('K8 Ilusão: as pétalas somem sozinhas e nada sobra', elip() <= baseK8, `${elip()} elipses (base ${baseK8}) · ${Math.round(performance.now() - r0)} ms`);

  // ---------- K9: Chuva de Kunais Explosivas (rodada 2, 2026-12-12; substitui o Kai) ----------
  tentar('K9 chuva', () => {
    const e = prep(90); const f = contar(e); TECLAS.sequencia_baixo_pulo();
    let zMax = 0; const saidas = []; let n0 = 0;
    for (let i = 0; i < 70; i++) { passo(1); zMax = Math.max(zMax, L.z); const ps = L.projeteis.filter((p) => p.vivo); if (ps.length > n0) saidas.push({ pos: L.posTira(), n: ps.length - n0, vz: ps.at(-1).vz }); n0 = ps.length; }
    reg('K9 Chuva: a Sakura sobe (alturaGolpe) e volta ao chão no fim', zMax > 45 && L.z === 0, `z máx ${zMax.toFixed(0)} · z ${L.z}`);
    reg('K9 Chuva: 2 arremessos de 2 kunais, nas posições 2 e 4 da tira, descendo (vz < 0)', saidas.length === 2 && saidas.every((x) => x.n === 2 && x.vz < 0) && saidas[0].pos === 2 && saidas[1].pos === 4, JSON.stringify(saidas));
    reg('K9 Chuva: acerta o inimigo a ~90 px (explosão no chão)', e.hits >= 1 && fim(e) > 0, `${e.hits} acerto(s) · dano ${fim(e)}`);
    f();
  });

  // ---------- K10: Controle Perfeito ----------
  tentar('K10 controle', () => {
    prep(60); L.chakra = 100; const c0 = L.chakra;
    const ok = L.modos.ativar('controle'), a = L.modos.amp;
    reg('K10 Controle Perfeito: liga (custo 10), dura 30 s, recarga 45 s, buffs custo 0,7 e regeneração 1,4', ok && a?.id === 'controle' && a.qMax === 1800 && Math.abs(c0 - L.chakra - 10) <= 1.5 && L.modos.recargas.get('controle') === 2700 && L.def.buffs.custo === 0.7 && L.def.buffs.regenChakra === 1.4, `${a?.qMax} · chakra −${(c0 - L.chakra).toFixed(1)} · ${JSON.stringify(L.def.buffs)}`);
    reg('K10 Controle Perfeito: custo dos golpes × 0,7 (22 → 15, 65 → 46)', L.custoEfetivo(L.def.golpes.jutsu) === 15 && L.custoEfetivo(L.def.golpes.especial) === 46, `${L.custoEfetivo(L.def.golpes.jutsu)} · ${L.custoEfetivo(L.def.golpes.especial)}`);
    L.chakra = 100; L.modos.recargas.delete('jutsu'); TECLAS.jutsu();
    reg('K10 Controle Perfeito: o jutsu usado pelo teclado gasta o custo reduzido', Math.abs(100 - L.chakra - 15) <= 1.5, `gastou ${(100 - L.chakra).toFixed(1)}`);
    L.golpe = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.mudar('parado'); passo(40);
    L.chakra = 50; const r0 = L.chakra; passo(60); const comAmp = L.chakra - r0;
    passo(60);   // desenha a aura sem erro
    reg('K10 Controle Perfeito: aura discreta desenhada em código sem erro', !!L.aura, '');
    L.modos.encerrarAmp(); L.chakra = 50; const r1 = L.chakra; passo(60); const sem = L.chakra - r1;
    reg('K10 Controle Perfeito: regenera ×1,4 (7/s contra 5/s)', Math.abs(comAmp - 7) <= 0.8 && Math.abs(sem - 5) <= 0.8 && Math.abs(comAmp / sem - 1.4) < 0.15, `com ${comAmp.toFixed(2)}/s · sem ${sem.toFixed(2)}/s`);
    prep(60); L.modos.ativar('controle'); passo(1700);
    reg('K10 Controle Perfeito: ainda ligado aos ~28 s', L.modos.ativo('controle') && L.def.buffs?.custo === 0.7, `${L.modos.amp?.q.toFixed(0)}`);
    passo(120);
    reg('K10 Controle Perfeito: acaba aos 30 s e o custo volta ao normal', !L.modos.ativo('controle') && L.def.buffs === undefined && L.custoEfetivo(L.def.golpes.jutsu) === 22, `${L.modos.ativo('controle')} · ${L.custoEfetivo(L.def.golpes.jutsu)}`);
  });

  // ---------- K11: comandos I+O ----------
  tentar('K11 comandos', () => {
    prep(60);
    const lista = Object.fromEntries(L.modos.comandos().map((c) => [c.id, c.passos.join('>')]));
    reg('K11 só existe o comando estrutural do Controle Perfeito (I+O, sem passos)', Object.keys(lista).join() === 'controle' && lista.controle === '', JSON.stringify(lista));
    const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); };
    prep(60); abrir(); passo(30); soltar(); passo(3);
    reg('K11 I+O espera a janela e liga o Controle Perfeito', L.modos.amp?.id === 'controle', `${L.modos.amp?.id}`);
    prep(60); abrir(); tecla('baixo'); passo(30); soltar(); passo(3);
    reg('K11 I+O, baixo não faz nada (sem selo, sem forma, sem secreto)', !L.modos.amp && !L.forma && L.modos.secs.length === 0 && !L.modos.estado(), `${L.modos.amp?.id} · ${L.forma?.id}`);
    prep(60); abrir(); tecla('direita'); tecla('cima'); tecla('jutsu'); soltar(); passo(3);
    reg('K11 I+O, frente, cima, L (secreto de outro ninja) não faz nada', !L.modos.amp && L.modos.secs.length === 0, `${L.modos.amp?.id}`);
  });

  // ---------- fim ----------
  prep(40); faxina();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'sakura_moveset pronto';
