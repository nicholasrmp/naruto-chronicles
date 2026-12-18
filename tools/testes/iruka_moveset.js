// Teste do Lote 15 (moveset do Iruka conforme o design 4.4) — docs/SPEC_iruka_moveset.md §3.
// Uso: await fetch('/tools/testes/iruka_moveset.js').then(r=>r.text()).then(eval); await testarIruka()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots (nome, cooldown, custo, disparo por tecla, I+O sem efeito), Fūma Shuriken Dupla (2 disparos da mão; superarmadura conferida ligando-a no golpe), Substituição (soco, projétil,
// chefe, sem acerto), Combo Chūnin (5 acertos), Chuva de Shurikens (salto, 6 projéteis), Kunais em sequência (rajada, 3 explosões), Investida com Kunai,
// Contenção (amarrado; chefe lentidão), Barreira (redução, bloqueio, atravessa/explode, duração, substituição, limpeza) e a passiva Instinto de Professor.
window.testarIruka = async function (id = 'iruka', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'iruka_moveset');   // o Iruka não tem tiras: espera o Boot inteiro (usa as animações do Naruto como sinal)
  const restaurarSave = NCT.guardarSave();
  const random0 = Math.random;
  const forcar = (v) => { Math.random = () => (/naoInterrompe/.test(new Error().stack) ? v : random0()); };   // só o sorteio da passiva é forçado (o resto do jogo usa Math.random)
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  const { Projetil } = await import('/src/combat/Projetil.js');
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
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 0; L.contraRecarga = 0; L.golpe = null; L.vxGolpe = 0; L.z = 0; L.vz = 0;
    L.status.limpar(); if (L.estado !== 'parado') L.mudar('parado');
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
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const r = o(a, gg); if (r && r !== 'kawarimi' && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, est, derruba: !!gg.derruba, dano: gg.dano, q: L.quadros }); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);
  const fim = (e) => e.vidaMax - e.vida;
  const barreiras = () => L.projeteis.filter((p) => p.barreira && p.vivo);
  const calma = () => { L.golpe = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; if (L.estado !== 'parado') L.mudar('parado'); L.z = 0; L.vz = 0; L.vxGolpe = 0; };

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.4 (nome, cooldown em s, custo de chakra) por slot
  const NORMAL = {
    especial: ['Fūma Shuriken Dupla', 5, 80], jutsu: ['Substituição', 4, 30], sequencia: ['Combo Chūnin', 3, 8],
    sequencia_cima: ['Chuva de Shurikens', 3, 20], sequencia_baixo: ['Kunais Explosivas em Sequência', 6, 25], sequencia_pulo: ['Investida com Kunai', 3, 20],
    sequencia_cima_pulo: ['Contenção', 7, 30], sequencia_baixo_pulo: ['Barreira', 7, 40],
  };

  // ---------- I1: os 8 slots ----------
  tentar('I1 slots', () => {
    for (const [slot, [nome, cd, custo]] of Object.entries(NORMAL)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`I1 ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`I1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`I1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      calma();
    }
    prep(40);
    const sem = [...Object.keys(NORMAL), 'contraSubstituicao'].filter((sl) => sl !== 'especial' && !L.def.golpes[sl].provisorio);   // a Fūma Dupla já tem arte (rodada 2)
    reg('I1 todos os golpes novos estão marcados "provisorio" (sem arte)', sem.length === 0, sem.join());
    const nomes = Object.values(L.def.golpes).map((x) => x.nome);
    reg('I1 saíram "Chuva de Kunai", "Leque de Shuriken" e "Kunai"', !nomes.some((n) => ['Chuva de Kunai', 'Leque de Shuriken', 'Kunai'].includes(n)), nomes.join());
    reg('I1 sem transformação, secreto nem amplificação', !L.def.transformacoes && !L.def.secretos && Object.keys(L.def.amplificacoes || {}).length === 0, `${Object.keys(L.def.transformacoes || {})} ${Object.keys(L.def.secretos || {})} ${Object.keys(L.def.amplificacoes || {})}`);
    reg('I1 sem comandos I+O na lista', L.modos.comandos().length === 0, JSON.stringify(L.modos.comandos().map((c) => c.id)));
    const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); };
    prep(60); abrir(); passo(30); soltar(); passo(3);
    reg('I1 I+O não liga nada (sem amplificação, forma nem secreto)', !L.modos.amp && !L.forma && L.modos.secs.length === 0 && !L.modos.estado(), `${L.modos.amp?.id} · ${L.forma?.id}`);
    prep(60); abrir(); tecla('baixo'); passo(30); soltar(); passo(3);
    reg('I1 I+O, baixo também não faz nada', !L.modos.amp && !L.forma && L.modos.secs.length === 0, `${L.modos.amp?.id}`);
  });

  // ---------- I2: Fūma Shuriken Dupla (rodada 2, 2026-12-12) ----------
  tentar('I2 fuma', () => {
    const e = prep(120); const f = contar(e); TECLAS.especial();
    const saidas = []; let n0 = 0;
    for (let t = 0; t < 90; t++) { passo(1); const ps = L.projeteis.filter((p) => p.vivo && p.forma === 'fuuma'); if (ps.length > n0) saidas.push({ q: Math.round(L.quadros), pos: L.posTira(), dx: Math.round((ps.at(-1).x - L.x) * L.olhar) }); n0 = ps.length; }
    passo(30);
    reg('I2 Fūma: 2 shurikens "fuuma" saem nas posições 3 e 8 da tira (braço esticado), ~37 quadros entre elas', saidas.length === 2 && saidas[0].pos === 3 && saidas[1].pos === 8 && Math.abs(saidas[1].q - saidas[0].q - 37) <= 2, JSON.stringify(saidas));
    reg('I2 Fūma: saem da mão (x da tabela maos, não o saidaX fixo)', saidas.every((x) => Math.abs(x.dx - Math.round(28 * (L.def.desenho?.escala ?? 1))) <= 1), saidas.map((x) => x.dx).join());
    reg('I2 Fūma: as 2 acertam (45 e 55), só a 2ª derruba', e.hits === 2 && e.log[0]?.dano === 45 && e.log[1]?.dano === 55 && !e.log[0].derruba && e.log[1].derruba, `${e.hits} · ${e.log.map((x) => `${x.dano}/${x.derruba}`)}`);
    f();
    // superarmadura: a Fūma não tem; a mecânica é conferida ligando-a neste golpe só durante o teste
    const ge = L.def.golpes.especial; ge.superarmadura = true;
    const a = prep(40); const fa = contar(a); L.kawarimiRecarga = 9999; TECLAS.especial(); ate(() => L.quadros >= 5, 20);
    const v0 = L.vida, r1 = L.receberGolpe(a, { nome: 'soco', dano: 60, evento: 'i2a' });
    reg('I2 Superarmadura: um soco inimigo tira vida mas não interrompe o golpe', r1 === true && L.vida < v0 && L.estado === 'golpe' && L.golpe?.nome === 'especial', `ret ${r1} · vida ${L.vida - v0} · ${L.estado}/${L.golpe?.nome}`);
    const v1 = L.vida, r2 = L.receberGolpe(a, { nome: 'derruba', dano: 80, derruba: true, evento: 'i2b' });
    reg('I2 Superarmadura: um golpe que derruba também não o derruba', r2 === true && L.vida < v1 && L.estado === 'golpe' && L.z === 0, `ret ${r2} · vida ${L.vida - v1} · ${L.estado} z ${L.z}`);
    passo(60);
    passo(40);
    reg('I2 Superarmadura: o golpe continua e acerta o alvo (2 acertos)', a.hits === 2, `${a.hits} acerto(s)`);
    fa();
    passo(60); const v2 = L.vida, r3 = L.receberGolpe(a, { nome: 'derruba', dano: 80, derruba: true, evento: 'i2c' });
    reg('I2 Superarmadura: depois do golpe volta a cair normalmente', r3 === true && L.vida < v2 && caiu(L), `${L.estado}`);
    // KO interrompe
    prep(40); TECLAS.especial(); ate(() => L.quadros >= 5, 20); L.vida = 1;
    L.receberGolpe(e, { nome: 'fatal', dano: 500, evento: 'i2d' });
    reg('I2 Superarmadura: o golpe que mata interrompe (cai e vai a KO)', L.vida === 0 && L.estado !== 'golpe', `${L.estado} vida ${L.vida}`);
    L.vida = L.vidaMax = 999999;
    delete ge.superarmadura;
  });

  // ---------- I3: Substituição ----------
  tentar('I3 substituicao', () => {
    const e = prep(40); L.kawarimiRecarga = 0; const f = contar(e); const c0 = L.chakra; TECLAS.jutsu(); passo(3);
    reg('I3 Substituição: a postura fica ativa (golpe com contraPostura, sem caixa)', L.estado === 'golpe' && L.golpe?.contraPostura?.janela === 30 && !L.golpe.caixa, `${L.estado} · ${JSON.stringify(L.golpe?.contraPostura)}`);
    const v0 = L.vida, kr = L.kawarimiRecarga, xAtq = e.x;
    const r = L.receberGolpe(e, { nome: 'soco', dano: 80, derruba: true, evento: 'i3a' });
    reg('I3 Substituição: soco na janela não causa dano (retorna kawarimi)', r === 'kawarimi' && L.vida === v0, `ret ${r} · vida ${L.vida - v0}`);
    reg('I3 Substituição: reaparece atrás do atacante (34 px), virado para ele, e executa o contra', Math.abs(L.x - (xAtq + 34)) <= 2 && L.olhar === -1 && L.golpe?.nome === 'contraSubstituicao', `x ${L.x.toFixed(0)} (esperado ${xAtq + 34}) · olhar ${L.olhar} · ${L.golpe?.nome}`);
    passo(40);
    reg('I3 Substituição: o atacante leva o contra (~60, derruba) e cai', e.hits === 1 && e.log[0].derruba && e.log[0].dano === 60 && caiu(e) && fim(e) > 0, `${e.hits} · dano ${fim(e)} · ${e.estado}`);
    reg('I3 Substituição: gasta só os 30 de chakra, não usa a recarga do Kawarimi e mantém a do golpe', Math.abs(c0 - L.chakra - 30) <= 2.5 && L.kawarimiRecarga === kr && L.modos.recargas.get('jutsu') > 0, `chakra ${(c0 - L.chakra).toFixed(1)} · kawarimiRecarga ${L.kawarimiRecarga}`);
    f();
    // projétil: reaparece atrás do DONO
    const p = prep(40); p.x = L.x + 120; const fp = contar(p); L.kawarimiRecarga = 0; TECLAS.jutsu(); passo(2);
    p.projeteis.push(new Projetil(p, { nome: 'shuriken_teste', dano: 40, evento: 'i3b', projetil: { forma: 'shuriken', velocidade: 300, alcance: 400 } }, { x: p.x - 20, y: p.y, z: 20, vx: -300, vy: 0 }));
    const v1 = L.vida; ate(() => L.golpe?.nome === 'contraSubstituicao' || L.estado !== 'golpe', 80);
    reg('I3 Substituição: projétil na janela não causa dano e o Iruka reaparece atrás do dono', L.vida === v1 && L.golpe?.nome === 'contraSubstituicao' && Math.abs(L.x - (p.x + 34)) <= 2 && L.olhar === -1, `vida ${L.vida - v1} · ${L.golpe?.nome} · x ${L.x.toFixed(0)} (dono ${p.x.toFixed(0)}) · olhar ${L.olhar}`);
    passo(40);
    reg('I3 Substituição (projétil): o dono do projétil leva o contra e cai', p.hits === 1 && caiu(p), `${p.hits} · ${p.estado}`);
    fp();
    // chefe
    const c = prep(40); c.chefe = true; const fc = contar(c); L.kawarimiRecarga = 0; TECLAS.jutsu(); passo(3);
    const v2 = L.vida, rc = L.receberGolpe(c, { nome: 'soco', dano: 80, evento: 'i3c' }); passo(40);
    reg('I3 Substituição contra chefe: funciona igual (sem dano, contra acerta)', rc === 'kawarimi' && L.vida === v2 && c.hits === 1 && fim(c) > 0, `ret ${rc} · ${c.hits} · dano ${fim(c)}`);
    c.chefe = false; fc();
    // sem acerto
    const n = prep(40); L.kawarimiRecarga = 9999; const fn = contar(n); const x1 = L.x, ch1 = L.chakra; TECLAS.jutsu(); passo(20);
    const naPostura = L.estado === 'golpe' && !!L.golpe?.contraPostura && L.quadros < 30;
    passo(14);
    const v3 = L.vida, rn = L.receberGolpe(n, { nome: 'soco', dano: 50, evento: 'i3d' });
    reg('I3 Substituição: passada a janela (30 quadros) o soco acerta normalmente', naPostura && rn === true && L.vida < v3, `postura ${naPostura} · ret ${rn} · vida ${L.vida - v3} · ${L.estado}`);
    prep(40); L.kawarimiRecarga = 9999; TECLAS.jutsu(); passo(60);
    reg('I3 Substituição: sem acerto a postura acaba sem efeito (parado, mesmo lugar, nada atingido)', L.estado === 'parado' && !L.golpe && n.hits === 0 && Math.abs(L.x - (n.x - 40)) <= 2, `${L.estado} · x ${L.x.toFixed(1)} · acertos ${n.hits}`);
    reg('I3 Substituição: não faz dano em quem está na frente (sem caixa)', fim(n) === 0, `${fim(n)}`);
    fn();
  });

  // ---------- I4: Combo Chūnin ----------
  tentar('I4 combo', () => {
    const e = prep(40); const f = contar(e); const x0 = L.x; TECLAS.sequencia(); passo(90);
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('I4 Combo Chūnin: 5 acertos no mesmo alvo (n1..n5), só o último derruba', e.hits === 5 && evs === 'n1,n2,n3,n4,n5' && e.log[4].derruba && e.log.slice(0, 4).every((x) => !x.derruba), `${e.hits} · ${evs} · derruba ${e.log.map((x) => x.derruba)}`);
    reg('I4 Combo Chūnin: dano 16/16/18/18/34, intervalo ~7 e para no 1º alvo', e.log.map((x) => x.dano).join() === '16,16,18,18,34' && e.log.slice(1).every((x, i) => Math.abs(x.q - e.log[i].q - 7) <= 2) && L.x - x0 < 40, `${e.log.map((x) => `${x.dano}@${x.q?.toFixed(0)}`)} · avançou ${(L.x - x0).toFixed(0)}`);
    reg('I4 Combo Chūnin: o alvo termina caído', caiu(e), e.estado);
    f();
  });

  // ---------- I5: Chuva de Shurikens ----------
  tentar('I5 chuva', () => {
    const e = prep(100); const f = contar(e); let maxZ = 0, n = 0, formas = '', zDisparo = 0, evs;
    TECLAS.sequencia_cima();
    for (let i = 0; i < 90; i++) { passo(1); maxZ = Math.max(maxZ, L.z); if (L.projeteis.length > n) { n = L.projeteis.length; formas = [...new Set(L.projeteis.map((p) => p.forma))].join(); zDisparo = L.z; } }
    evs = new Set(e.log.map((x) => x.ev));
    reg('I5 Chuva: o Iruka sai do chão (salto alto) e solta os shurikens lá em cima', maxZ > 70 && zDisparo > 60, `z máx ${maxZ.toFixed(0)} · z no disparo ${zDisparo.toFixed(0)}`);
    reg('I5 Chuva: 6 projéteis "shuriken" com vz negativo (descem em leque)', n === 6 && formas === 'shuriken' && L.def.golpes.sequencia_cima.projetil.vz < 0 && L.def.golpes.sequencia_cima.projetil.quantidade === 6, `${n} proj · ${formas}`);
    reg('I5 Chuva: o alvo no chão à frente leva ≥ 1 (dano 16, sem derrubar), cada um com evento próprio', e.hits >= 1 && e.log.every((x) => x.dano === 16 && !x.derruba) && evs.size === e.hits && [...evs].every((v) => /:p\d$/.test(v)), `${e.hits} acerto(s) · ${[...evs].map((v) => v.split(':').pop())}`);
    reg('I5 Chuva: o Iruka volta ao chão', L.z === 0 && L.estado !== 'golpe', `z ${L.z} · ${L.estado}`);
    f();
    const longe = prep(60); longe.x = L.x + 900; const fl = contar(longe); TECLAS.sequencia_cima(); passo(90);
    reg('I5 Chuva: alvo longe demais não é atingido (os shurikens somem ao chegar ao chão)', longe.hits === 0 && L.projeteis.length === 0, `${longe.hits} · ${L.projeteis.length}`);
    fl();
  });

  // ---------- I6: Kunais Explosivas em Sequência ----------
  tentar('I6 kunais', () => {
    const exp = []; const orig = Projetil.prototype.explodir;
    Projetil.prototype.explodir = function (...a) { if (this.dono === L && this.golpe.explode) exp.push({ ev: String(this.golpe.evento), x: this.x }); return orig.apply(this, a); };
    try {
      const e = prep(60); const f = contar(e); const vistos = new Map(); let q = 0;
      TECLAS.sequencia_baixo();
      for (let i = 0; i < 80; i++) { passo(1); q++; for (const p of L.projeteis) if (!vistos.has(p)) vistos.set(p, q); }
      const qs = [...vistos.values()];
      reg('I6 Kunais: 3 disparos em quadros diferentes, ~8 de intervalo', qs.length === 3 && Math.abs(qs[1] - qs[0] - 8) <= 1 && Math.abs(qs[2] - qs[1] - 8) <= 1, `quadros ${qs}`);
      reg('I6 Kunais: 3 explosões (uma por kunai, ao acertar ou no fim do alcance), cada uma com evento próprio', exp.length === 3 && new Set(exp.map((x) => x.ev)).size === 3 && exp.every((x) => /:r\d$/.test(x.ev)), JSON.stringify(exp.map((x) => x.ev.split(':').slice(1).join(':'))));
      const gd = L.def.golpes.sequencia_baixo, calcX = e.calcularDano(L, { ...gd, dano: 45 });
      reg('I6 Kunais: o alvo leva dano direto (15) e da explosão (45, derruba)', e.hits >= 2 && e.log.some((x) => x.ev.endsWith(':x') && x.derruba) && e.log.some((x) => x.dano === 15) && fim(e) >= calcX, `${e.hits} · ${e.log.map((x) => x.ev.split(':').slice(1).join(':') + '/' + x.dano)} · dano ${fim(e)} (explosão ${calcX})`);
      reg('I6 Kunais: a explosão tem raio 45 e empurrão 12 no JSON', gd.explode.raio === 45 && gd.explode.empurrao === 12 && gd.projetil.rajada.quantidade === 3 && gd.projetil.rajada.intervalo === 8, JSON.stringify(gd.explode));
      f();
      // interromper cancela o resto da rajada
      const i = prep(60); i.x = L.x + 900; TECLAS.sequencia_baixo(); ate(() => L.projeteis.length >= 1, 40); L.golpe = null; L.mudar('parado'); passo(40);
      reg('I6 Kunais: golpe interrompido cancela os disparos que faltam', !L.rajada && L.projeteis.length <= 1, `rajada ${!!L.rajada} · ${L.projeteis.length} proj`);
    } finally { Projetil.prototype.explodir = orig; }
  });

  // ---------- I7: Investida com Kunai ----------
  tentar('I7 investida', () => {
    const e = prep(60); const f = contar(e); const x0 = L.x; TECLAS.sequencia_pulo(); passo(70);
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('I7 Investida: 2 acertos (n1,n2), só o último derruba, dano 35/45', e.hits === 2 && evs === 'n1,n2' && e.log[1].derruba && !e.log[0].derruba && e.log[0].dano === 35 && e.log[1].dano === 45 && caiu(e), `${e.hits} · ${evs} · ${e.log.map((x) => x.dano)} · ${e.estado}`);
    reg('I7 Investida: para no alvo (não atravessa nem passa dele)', L.x < e.x && L.x - x0 < 60, `avançou ${(L.x - x0).toFixed(0)} · alvo em ${e.x.toFixed(0)}`);
    f();
    const m = prep(60); m.invencivel = 99999; m.x = L.x + 900; const xm = L.x; TECLAS.sequencia_pulo(); passo(80);
    reg('I7 Investida: errando avança ~140 px', L.x - xm >= 130 && L.x - xm <= 150, `${(L.x - xm).toFixed(0)} px`);
    // juiz (Lote 15): alvo no fim do avanço (~150 px) também leva os 2 acertos e cai (`avancoAte` 32 < ativo 44)
    const fl = prep(170); const ffl = contar(fl); TECLAS.sequencia_pulo(); passo(80);
    reg('I7 Investida: alvo no fim do alcance (150 px de distância) leva os 2 acertos e cai', fl.hits === 2 && caiu(fl), `${fl.hits} · ${fl.estado}`);
    ffl();
  });

  // ---------- I11: ajustes do juiz (Lote 15) ----------
  tentar('I11 juiz', () => {
    // superarmadura: veneno pega, paralisia não
    const a = prep(40); L.kawarimiRecarga = 9999; L.def.golpes.especial.superarmadura = true; TECLAS.especial(); ate(() => L.quadros >= 5, 20);
    L.receberGolpe(a, { nome: 'vp', dano: 10, evento: 'i11a', status: [{ tipo: 'veneno', duracao: 2 }, { tipo: 'paralisia', duracao: 1 }] });
    reg('I11 Superarmadura: veneno do golpe recebido pega, paralisia não (golpe continua)', L.status.tem('veneno') && !L.status.tem('paralisia') && L.estado === 'golpe', `veneno ${L.status.tem('veneno')} · paralisia ${L.status.tem('paralisia')} · ${L.estado}`);
    passo(60); L.status.limpar(); delete L.def.golpes.especial.superarmadura;
    // explosão na postura: reaparece atrás do dono, não no centro da explosão
    const p = prep(40); p.x = L.x + 150; L.kawarimiRecarga = 0; TECLAS.jutsu(); passo(2);
    const kx = new Projetil(p, { nome: 'kx', dano: 10, evento: 'i11b', explode: { raio: 60, dano: 30 }, projetil: { forma: 'kunai', velocidade: 300, alcance: 400 } }, { x: L.x + 10, y: L.y, z: 20, vx: -300, vy: 0 });
    kx.explodir([L], null); passo(1);
    const atras = Math.min(L.limitesX()[1], p.x + 34);   // atrás do dono, limitado à borda da arena
    reg('I11 Substituição contra explosão: reaparece atrás do dono do projétil (não no centro da explosão)', L.golpe?.nome === 'contraSubstituicao' && Math.abs(L.x - atras) <= 2 && L.x > p.x - 10, `${L.golpe?.nome} · x ${L.x.toFixed(0)} (esperado ${atras.toFixed(0)}, dono ${p.x.toFixed(0)})`);
    kx.destruir(); passo(60);
    // atacante sem corpo (perigo de cenário): contra no lugar
    prep(40); L.kawarimiRecarga = 0; TECLAS.jutsu(); passo(2); const xs = L.x;
    const rs = L.receberGolpe({ x: L.x + 300, y: L.y, z: 0, olhar: -1, equipe: 'cenario' }, { nome: 'perigo', dano: 20, evento: 'i11c' });
    reg('I11 Substituição contra perigo de cenário: troca por tronco e contra-ataca no lugar', rs === 'kawarimi' && Math.abs(L.x - xs) <= 1 && L.golpe?.nome === 'contraSubstituicao', `ret ${rs} · dx ${(L.x - xs).toFixed(0)} · ${L.golpe?.nome}`);
    passo(60);
    // execução dentro da barreira passa inteira
    const b = prep(40); TECLAS.sequencia_baixo_pulo(); passo(30);
    const temBarreira = L.projeteis.some((x) => x.barreira); L.vidaMax = 1000; L.vida = 200; const vida0 = L.vida;
    const encerrar = s.encerrar; s.encerrar = () => {};   // o KO do único jogador agenda o fim da fase: segura até o teste acabar
    L.receberGolpe(b, { nome: 'exec', dano: 10, evento: 'i11d', executa: { vidaMaxima: 0.25 } });
    reg('I11 Barreira: golpe de execução não é reduzido (mata mesmo dentro do raio)', temBarreira && L.vida === 0, `barreira ${temBarreira} · vida ${vida0}→${L.vida}`);
    L.vida = L.vidaMax = 999999; L.mudar('parado'); passo(100); s.encerrar = encerrar;   // revive antes do próximo quadro; a derrota agendada (1,2 s) cai no stub
  });

  // ---------- I8: Contenção ----------
  tentar('I8 contencao', () => {
    const e = prep(40); const f = contar(e); TECLAS.sequencia_cima_pulo(); passo(30);
    reg('I8 Contenção: o alvo comum fica amarrado (2,5 s), preso e sem dano', e.hits === 1 && e.status.tem('amarrado') && e.status.get('amarrado').qMax === 150 && e.estado === 'preso' && fim(e) === 0, `${e.hits} · ${e.status.lista().map((x) => x.tipo)} · ${e.estado} · dano ${fim(e)}`);
    f();
    const longe = prep(40); const fe = contar(longe); const far = novoInimigo(longe, L.x + 150, L.y); const ff = contar(far); TECLAS.sequencia_cima_pulo(); passo(30);
    reg('I8 Contenção: pega até ~90 px à frente; quem está além não é afetado', longe.hits === 1 && far.hits === 0 && !far.status.tem('amarrado'), `${longe.hits}/${far.hits}`);
    fe(); ff(); faxina();
    const c = prep(40); c.chefe = true; const fc = contar(c); TECLAS.sequencia_cima_pulo(); passo(30);
    reg('I8 Contenção contra chefe: vira lentidão (tabela), sem amarrar e sem dano', c.hits === 1 && c.status.tem('lentidao') && !c.status.tem('amarrado') && c.estado !== 'preso' && fim(c) === 0, `${c.hits} · ${c.status.lista().map((x) => x.tipo)} · ${c.estado} · dano ${fim(c)}`);
    c.chefe = false; fc();
  });

  // ---------- I9: Barreira ----------
  tentar('I9 barreira', () => {
    const dummy = prep(60); dummy.x = L.x + 600; L.kawarimiRecarga = 9999;
    const alvoBase = (a, gg) => a.calcularDano(dummy, gg);
    const dentro = new Lutador(s, Dados.personagem(s, 'naruto'), { x: L.x - 30, y: L.y, equipe: 'jogador', indice: 3 });
    const fora = new Lutador(s, Dados.personagem(s, 'naruto'), { x: L.x - 160, y: L.y, equipe: 'jogador', indice: 4 });
    s.parceiros.push({ L: dentro, atualizar() {} }, { L: fora, atualizar() {} });
    try {
      for (const a of [dentro, fora]) { a.vidaMax = a.vida = 99999; a.kawarimiRecarga = 9999; }
      TECLAS.sequencia_baixo_pulo(); passo(30);
      const B = barreiras()[0], q0 = B?.q;
      reg('I9 Barreira: ergue uma barreira estacionária no lugar do Iruka (5 s, raio 70)', barreiras().length === 1 && B.zona === 70 && Math.abs(B.x - L.x) <= 1 && B.vx === 0 && s.barreiras.has(B) && q0 >= 255 && q0 <= 300, `${barreiras().length} · raio ${B?.zona} · q ${q0?.toFixed(0)}`);
      const gg = { nome: 'golpe_teste', dano: 100 };
      const base = alvoBase(dentro, gg), dI = (() => { const v = dentro.vida; dentro.receberGolpe(dummy, { ...gg, evento: 'i9a' }); return v - dentro.vida; })();
      const dF = (() => { const v = fora.vida; fora.receberGolpe(dummy, { ...gg, evento: 'i9b' }); return v - fora.vida; })();
      const dL = (() => { const v = L.vida; L.receberGolpe(dummy, { ...gg, evento: 'i9c' }); return v - L.vida; })();
      const baseL = L.calcularDano(dummy, gg);
      reg('I9 Barreira: aliado dentro do raio leva ~60 % do dano; fora leva 100 %', Math.abs(dI - Math.round(base * 0.6)) <= 1 && dF === base, `dentro ${dI} (base ${base} → ${Math.round(base * 0.6)}) · fora ${dF}`);
      reg('I9 Barreira: o próprio Iruka dentro também leva ~60 %', Math.abs(dL - Math.round(baseL * 0.6)) <= 1 && dL < baseL, `${dL} (base ${baseL})`);
      const inimigoNaBarreira = (() => { const v = dummy.vida; dummy.x = L.x + 10; dummy.receberGolpe(L, { ...gg, dano: 100, evento: 'i9d' }); const d = v - dummy.vida; dummy.x = L.x + 600; return d; })();
      reg('I9 Barreira: não protege inimigos (dano cheio)', inimigoNaBarreira === dummy.calcularDano(L, { ...gg, dano: 100 }), `${inimigoNaBarreira}`);
      // projéteis inimigos
      const hostil = (vx0, extra = {}) => new Projetil(dummy, { nome: 'tiro', dano: 40, projetil: { forma: 'shuriken', velocidade: 300, alcance: 500, ...extra.p }, ...extra.g }, { x: L.x + 220, y: L.y, z: 20, vx: vx0, vy: 0 });
      dummy.x = L.x + 220; dummy.olhar = -1;
      const comum = hostil(-300); dummy.projeteis.push(comum); const vL = L.vida;
      let xBloq = null; for (let i = 0; i < 80 && comum.vivo; i++) { passo(1); } if (!comum.vivo) xBloq = comum.x;
      reg('I9 Barreira: shuriken inimiga some ao entrar no raio (sem acertar ninguém)', !comum.vivo && xBloq !== null && xBloq - L.x <= 75 && xBloq - L.x >= 50 && L.vida === vL, `parou em +${(xBloq - L.x).toFixed(0)} · vida ${L.vida - vL}`);
      const atrav = hostil(-300, { p: { atravessa: true } }); dummy.projeteis.push(atrav); const vA = L.vida;
      passo(60);
      reg('I9 Barreira: projétil com `atravessa` passa pela barreira e acerta', L.vida < vA, `vida ${L.vida - vA}`);
      calmaDe(L);
      const expl = hostil(-300, { g: { explode: { raio: 30, dano: 40, empurrao: 8 } } }); dummy.projeteis.push(expl); const vE = L.vida;
      passo(60);
      reg('I9 Barreira: projétil com `explode` passa pela barreira (bloqueia só alguns)', L.vida < vE, `vida ${L.vida - vE}`);
      L.status.limpar(); if (L.estado !== 'parado') L.mudar('parado'); L.invencivel = 0; passo(60);
      const propria = new Projetil(L, { nome: 'meu', dano: 10, projetil: { forma: 'shuriken', velocidade: 40, alcance: 500 } }, { x: L.x + 10, y: L.y, z: 20, vx: 40, vy: 0 }); L.projeteis.push(propria);
      passo(10);
      reg('I9 Barreira: o projétil do próprio time não é bloqueado', propria.vivo, `${propria.vivo}`);
      propria.destruir();
      dummy.projeteis.forEach((p) => p.destruir()); dummy.projeteis = [];
      // duração: 5 s
      const aindaVivo = () => barreiras().length === 1;
      passo(Math.round(B.q) - 20); const viva = aindaVivo(); passo(30); const morta = barreiras().length === 0 && !s.barreiras.has(B) && B.obj === null;
      reg('I9 Barreira: dura 5 s (viva perto do fim, some no fim, sem restos)', viva && morta, `viva ${viva} · morta ${morta}`);
      // substituição
      L.modos.recargas.clear(); L.chakra = L.chakraMax; L.x = L.x - 40; TECLAS.sequencia_baixo_pulo(); passo(30);
      const B1 = barreiras()[0]; L.modos.recargas.clear(); L.chakra = L.chakraMax; L.mudar('parado'); L.x += 100; TECLAS.sequencia_baixo_pulo(); passo(30);
      reg('I9 Barreira: a 2ª substitui a 1ª (só 1 viva, a antiga destruída, a nova no novo lugar)', barreiras().length === 1 && !B1.vivo && barreiras()[0] !== B1 && Math.abs(barreiras()[0].x - B1.x - 100) <= 3 && s.barreiras.size === 1, `${barreiras().length} · antiga viva ${B1.vivo} · Δx ${(barreiras()[0].x - B1.x).toFixed(0)} · set ${s.barreiras.size}`);
      // limparCombate
      const B2 = barreiras()[0]; L.limparCombate('fim');
      reg('I9 Barreira: nada sobra depois de limparCombate', !B2.vivo && B2.obj === null && barreiras().length === 0 && s.barreiras.size === 0 && !L.projeteis.some((p) => p.barreira), `${s.barreiras.size} · ${L.projeteis.length}`);
      // morte do dono
      L.modos.recargas.clear(); L.chakra = L.chakraMax; TECLAS.sequencia_baixo_pulo(); passo(30);
      const B3 = barreiras()[0]; const estAntes = L.estado; L.estado = 'ko'; passo(3);
      reg('I9 Barreira: some quando o dono morre', !!B3 && !B3.vivo && s.barreiras.size === 0, `vivo ${B3?.vivo} · set ${s.barreiras.size}`);
      L.estado = estAntes;
    } finally {
      s.parceiros.splice(s.parceiros.findIndex((p) => p.L === dentro), 1); s.parceiros.splice(s.parceiros.findIndex((p) => p.L === fora), 1);
      dentro.destruir(); fora.destruir();
    }
    function calmaDe(l) { l.status.limpar(); if (l.estado !== 'parado') l.mudar('parado'); l.invencivel = 0; }
  });

  // ---------- I10: Instinto de Professor ----------
  tentar('I10 passiva', () => {
    const eventos = []; const ouvir = (d) => { if (d.id === 'instinto') eventos.push({ ...d }); };
    bus.on('lutador:forma', ouvir);
    try {
      prep(60); eventos.length = 0; const atr0 = L.defBase.atributos;
      reg('I10 Passiva: o JSON declara o Instinto de Professor', L.defBase.passiva?.nome === 'Instinto de Professor' && L.defBase.passiva.vidaAliado === 0.3 && L.defBase.passiva.defesa === 1.3 && L.defBase.passiva.antiInterrupcao === 0.2, JSON.stringify(L.defBase.passiva));
      L.vida = L.vidaMax = 1000; L.vida = 400; passo(3);
      reg('I10 Passiva: solo com vida acima de 30 % fica desligada', !L.passivaOn && L.def.buffs === undefined && eventos.length === 0, `${L.passivaOn} · ${JSON.stringify(L.def.buffs)} · ${eventos.length}`);
      L.vida = 300; passo(3);
      reg('I10 Passiva: solo com vida ≤ 30 % liga (buffs aplicados, evento de HUD com tempo 1)', L.passivaOn && L.def.buffs.resistencia === 1.25 && L.def.buffs.movimento === 1.15 && eventos.length === 1 && eventos[0].tempo === 1 && eventos[0].tempoMax === 0 && eventos[0].tipo === 'amplificacao', `${L.passivaOn} · ${JSON.stringify(L.def.buffs)} · ${JSON.stringify(eventos)}`);
      reg('I10 Passiva: defesa ×1,3 e velocidade ×1,15 no atributo', Math.abs(L.def.atributos.defesa - atr0.defesa * 1.3) < 0.01 && Math.abs(L.def.atributos.velocidade - atr0.velocidade * 1.15) < 0.01, `defesa ${L.def.atributos.defesa} (base ${atr0.defesa}) · vel ${L.def.atributos.velocidade} (base ${atr0.velocidade})`);
      const gg = { nome: 'teste', dano: 100 }, atac = alvos()[0]; L.kawarimiRecarga = 9999; L.invencivel = 0;
      const calcOn = L.calcularDano(atac, gg); L.passivaOn = false; L.recalcularDef(); const calcOff = L.calcularDano(atac, gg); L.passivaOn = true; L.recalcularDef();
      reg('I10 Passiva: o dano recebido cai (resistência 1,25 e defesa 1,3)', calcOn < calcOff * 0.8, `${calcOn} contra ${calcOff}`);
      L.vida = 600; passo(3);
      reg('I10 Passiva: acima de 30 % de novo desliga (evento com tempo 0, buffs saem)', !L.passivaOn && L.def.buffs === undefined && eventos.length === 2 && eventos[1].tempo === 0, `${L.passivaOn} · ${JSON.stringify(L.def.buffs)} · ${JSON.stringify(eventos.map((x) => x.tempo))}`);
      // coop: pela vida do aliado
      const ali = new Lutador(s, Dados.personagem(s, 'naruto'), { x: L.x + 60, y: L.y, equipe: 'jogador', indice: 3 });
      s.parceiros.push({ L: ali, atualizar() {} });
      try {
        ali.vidaMax = 1000; ali.vida = 250; L.vida = 900; eventos.length = 0; passo(3);
        reg('I10 Passiva: em dupla liga pela vida do aliado (≤ 30 %), mesmo com o Iruka cheio', L.passivaOn && eventos.length === 1 && eventos[0].tempo === 1, `${L.passivaOn} · ${eventos.length}`);
        ali.vida = 800; L.vida = 100; passo(3);
        reg('I10 Passiva: em dupla vale a vida do aliado (aliado bem, Iruka baixo → desliga)', !L.passivaOn && eventos[eventos.length - 1].tempo === 0, `${L.passivaOn}`);
        ali.vida = 0; ali.estado = 'ko'; passo(3);
        reg('I10 Passiva: aliado morto não conta (volta a valer a própria vida)', L.passivaOn, `${L.passivaOn}`);
        ali.estado = 'parado'; ali.vida = 800; L.vida = 900; passo(3);
      } finally {
        s.parceiros.splice(s.parceiros.findIndex((p) => p.L === ali), 1); ali.destruir();
      }
      // antiInterrupcao
      prep(40); L.vidaMax = 1000; L.vida = 250; L.kawarimiRecarga = 9999; passo(3);
      const a = alvos()[0]; TECLAS.sequencia(); ate(() => L.quadros >= 3, 20);
      forcar(0);
      const v0 = L.vida, r = L.receberGolpe(a, { nome: 'soco', dano: 20, evento: 'i10a' });
      reg('I10 Passiva: com o sorteio forçado a favor, o soco tira vida e NÃO interrompe o golpe', r === true && L.vida < v0 && L.estado === 'golpe' && L.golpe?.nome === 'sequencia', `ret ${r} · vida ${L.vida - v0} · ${L.estado}/${L.golpe?.nome}`);
      const v1 = L.vida; L.receberGolpe(a, { nome: 'derruba', dano: 20, derruba: true, evento: 'i10b' });
      reg('I10 Passiva: golpe que derruba não é protegido (cai)', L.vida < v1 && caiu(L), `${L.estado}`);
      Math.random = random0; prep(40); L.vidaMax = 1000; L.vida = 250; L.kawarimiRecarga = 9999; passo(3);
      TECLAS.sequencia(); ate(() => L.quadros >= 3, 20); forcar(0.99);
      L.receberGolpe(a, { nome: 'soco', dano: 20, evento: 'i10c' });
      reg('I10 Passiva: com o sorteio contra, o soco interrompe (estado dano)', L.estado === 'dano', `${L.estado}`);
      Math.random = random0; prep(40); L.vidaMax = 1000; L.vida = 900; L.kawarimiRecarga = 9999; passo(3);
      TECLAS.sequencia(); ate(() => L.quadros >= 3, 20); forcar(0);
      L.receberGolpe(a, { nome: 'soco', dano: 20, evento: 'i10d' });
      reg('I10 Passiva: desligada (vida alta), o soco interrompe mesmo com sorteio a favor', L.estado === 'dano', `${L.estado}`);
      Math.random = random0;
      // limparCombate
      prep(40); L.vidaMax = 1000; L.vida = 200; passo(3); eventos.length = 0; const ligou = L.passivaOn;
      L.limparCombate('fim');
      reg('I10 Passiva: limparCombate desliga e avisa o HUD (tempo 0)', ligou && !L.passivaOn && L.def.buffs === undefined && eventos.length === 1 && eventos[0].tempo === 0, `${ligou} · ${L.passivaOn} · ${JSON.stringify(eventos)}`);
    } finally { Math.random = random0; bus.off('lutador:forma', ouvir); }
  });

  // ---------- fim ----------
  prep(40); faxina();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { Math.random = random0; restaurarSave(); }
};
'iruka_moveset pronto';
