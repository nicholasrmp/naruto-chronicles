// Teste do Lote 13 (Sasuke Selo 2 e secreto Eclipse da Maldição) — docs/SPEC_sasuke_selo2.md §4.
// Uso: await fetch('/tools/testes/sasuke_selo2.js').then(r=>r.text()).then(eval); await testarSasukeSelo2()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots do Selo 2 (nome, cooldown, custo, tecla) e o moveset normal fora dele; Esmagamento (noPouso), Chama (atravessa 3),
// Combo (5 acertos), Chuva de kunais, Prisão (comum e chefe), Investida Alada, Ascensão, Chidori Negro (descarga) e o Eclipse
// (requisito, comando, voo, O bloqueado, J/K/L/I, final por U e por tempo, interrupção).
window.testarSasukeSelo2 = async function (id = 'sasuke', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'sasuke_selo2');   // o Sasuke ainda não tem tiras: espera o Boot inteiro (usa as animações do Naruto como sinal)
  const restaurarSave = NCT.guardarSave();
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); window.__obsFx?.(); } };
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
  // Observador das folhas "fx:..." (Lote efeitos do Sasuke): a cada quadro anota quais folhas estão VISÍVEIS em cena; `vistosFx` acumula o teste todo.
  const vistosFx = new Set(), fxEmCena = (chave) => s.children.list.filter((o) => o.active && o.texture?.key && (chave ? o.texture.key === chave : o.texture.key.startsWith('fx:')));
  window.__obsFx = () => { for (const o of s?.children?.list || []) if (o.active && o.visible && o.texture?.key?.startsWith('fx:')) vistosFx.add(o.texture.key); };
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
  // prep: deixa o Sasuke no Selo 2 (forma de teste: sem anim de entrada, sem expirar) com 1 alvo à frente; selo2 = false deixa o Sasuke normal
  const prep = (dist = 40, selo2 = true) => {
    soltar(); passo(80); faxina();
    L.modos.encerrarTudo(true); L.modos.recargas.clear(); L.modos.usados.clear();
    L.def = L.defBase; L.recalcularDef(); L.marcas?.clear(); L.corFlama = null;
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
    C.cmd = null; C.buffer.length = 0; C.qChakra = -999;
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 0; L.contraRecarga = 0; L.golpe = null; L.vxGolpe = 0; L.z = 0; L.vz = 0;
    L.status.limpar(); if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0];
    delete e.receberGolpe; e.chefe = false; e.status.limpar(); e.status.imune.clear(); e.status.imuneControle = 0; e.firmezaAte = 0; e.stunHist = []; e.cadeiaIni = null; e.cadeiaFim = 0; e.marcas?.clear();
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
    protegerOutros(e);
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 230), cam + 400); L.x = e.x - dist; L.y = e.y; L.olhar = 1; e.olhar = -1;
    if (selo2) L.modos.ativar('selo2', { teste: true });
    passo(3); return e;
  };
  const novoInimigo = (base, x, y) => {
    const e = new Lutador(s, Dados.personagem(s, base.id), { x, y, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; s.inimigos.push(e); extras.push(e); passo(1); return e;
  };
  // conta os acertos de L no alvo (guarda evento, estado/z do alvo, z do dono, derruba/lança/atordoamento/dano do golpe visto pelo alvo)
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const r = o(a, gg); if (r && r !== 'kawarimi' && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, lz: L.z, est, derruba: !!gg.derruba, par: e.status.tem('paralisia'), parQ: e.status.get('paralisia')?.qMax, lanca: gg.lanca, at: gg.atordoamento, dano: gg.dano, q: L.quadros }); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);
  const fim = (e) => e.vidaMax - e.vida;
  const evs = (e) => e.log.map((x) => x.ev.split(':').pop()).join(',');
  const limpaGolpe = () => { L.golpe = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; if (L.estado !== 'parado') L.mudar('parado'); L.z = 0; L.vz = 0; L.vxGolpe = 0; };

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  const SELO2 = {
    especial: ['Esmagamento das Asas', 5, 80], jutsu: ['Grande Chama Amaldiçoada', 4, 30], sequencia: ['Combo da Maldição', 3, 10],
    sequencia_cima: ['Chuva de Kunais Explosivas', 3, 20], sequencia_baixo: ['Prisão das Asas', 6, 20], sequencia_pulo: ['Investida Alada', 3, 20],
    sequencia_cima_pulo: ['Ascensão Amaldiçoada', 7, 40], sequencia_baixo_pulo: ['Chidori Negro', 7, 25],
  };
  const NORMAL = {
    especial: 'Shishi Rendan', jutsu: 'Katon Gōkakyū', sequencia: 'Hōsenka', sequencia_cima: 'Shuriken no salto',
    sequencia_baixo: 'Fios de aço', sequencia_pulo: 'Investida Relâmpago', sequencia_cima_pulo: 'Katon Ryūka', sequencia_baixo_pulo: 'Chidori',
  };

  // ---------- T1: os 8 slots do Selo 2 e o moveset normal fora dele ----------
  tentar('T1 slots', () => {
    for (const [slot, [nome, cd, custo]] of Object.entries(SELO2)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`T1 ${slot}: nome/cooldown/custo no JSON do Selo 2`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo && (gd.provisorio === true || !!L.scene.anims.exists(`sasuke:s2_${gd.anim || slot}`)), `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra} · prov ${gd?.provisorio}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`T1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`T1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      limpaGolpe();
    }
    prep(40); L.destransformar(); passo(2);
    const trocados = Object.entries(NORMAL).filter(([sl, n]) => L.def.golpes[sl]?.nome !== n);
    reg('T1 fora do Selo 2 continuam os 8 golpes normais', trocados.length === 0 && !L.forma, JSON.stringify(trocados));
    const c = L.modos.comandos().find((x) => x.id === 'eclipse');
    reg('T1 o secreto eclipse tem o comando I+O, cima, cima, L (passos cima>cima>jutsu)', c?.passos.join('>') === 'cima>cima>jutsu', JSON.stringify(c));
  });

  // ---------- T2: Esmagamento das Asas ----------
  tentar('T2 esmagamento', () => {
    const e = prep(60); e.x = L.x + 60; const o = novoInimigo(e, L.x - 60, L.y); o.olhar = 1; o.invencivel = 0;
    const f1 = contar(e), f2 = contar(o); let zMax = 0, zNoAr = true; TECLAS.especial();
    for (let i = 0; i < 100; i++) { passo(1); zMax = Math.max(zMax, L.z); }
    reg('T2 Esmagamento: o Sasuke sobe (salto curto) e volta ao chão', zMax > 20 && zMax < 90 && L.z === 0, `z máx ${zMax.toFixed(0)} · z ${L.z}`);
    reg('T2 Esmagamento: acerta dos dois lados (1 acerto em cada), só ao pousar (z do dono = 0), e derruba', e.hits === 1 && o.hits === 1 && e.log[0].lz === 0 && o.log[0].lz === 0 && e.log[0].derruba && o.log[0].derruba,
      `frente ${e.hits} (lz ${e.log[0]?.lz}) · trás ${o.hits} (lz ${o.log[0]?.lz})`);
    reg('T2 Esmagamento: dano ~150 (× ataque) e quebra defesa', Math.abs(e.log[0].dano - 150) < 1 && L.def.golpes.especial.quebraDefesa === true && fim(e) > 150, `dano ${e.log[0]?.dano} · tirou ${fim(e)}`);
    f1(); f2();
    // alvo longe do dono (fora das caixas -80..+80) não leva
    const l = prep(60); l.x = L.x + 150; const fl = contar(l); TECLAS.especial(); passo(100);
    reg('T2 Esmagamento: alvo a 150 px (fora da caixa) não leva nada', l.hits === 0, `${l.hits}`); fl();
    // em pé o golpe nunca acerta antes de subir: logo no tique `inicio` (dono ainda no chão com z 0,01) ninguém é atingido
    const m = prep(40); const fm = contar(m); TECLAS.especial(); passo(8);
    reg('T2 Esmagamento: no começo (subindo, z > 0) a caixa não vale', m.hits === 0 && L.z > 0, `${m.hits} · z ${L.z.toFixed(1)}`); passo(80); fm();
    faxina();
  });

  // ---------- T3: Grande Chama Amaldiçoada ----------
  tentar('T3 chama', () => {
    const e = prep(70); const b = novoInimigo(e, e.x + 50, e.y), c = novoInimigo(e, e.x + 100, e.y); b.invencivel = 0; c.invencivel = 0;
    const fs = [contar(e), contar(b), contar(c)]; TECLAS.jutsu(); let maxProj = 0, forma = '', raio = 0;
    for (let i = 0; i < 90; i++) { passo(1); if (L.projeteis.length > maxProj) { maxProj = L.projeteis.length; forma = L.projeteis[0].forma; raio = L.projeteis[0].raio; } }
    reg('T3 Chama: 1 bola grande (raio 22) violeta que atravessa', maxProj === 1 && forma === 'bola' && raio === 22 && L.def.golpes.jutsu.projetil.atravessa === true && L.def.golpes.jutsu.projetil.cor === '#8a3cff', `${maxProj} · ${forma} · raio ${raio}`);
    reg('T3 Chama: atravessa 3 inimigos em fila, cada um com 1 acerto', e.hits === 1 && b.hits === 1 && c.hits === 1, `${e.hits}/${b.hits}/${c.hits}`);
    reg('T3 Chama: queimadura (valor 6 por 3 s) nos 3 e dano ~110', [e, b, c].every((x) => x.status.tem('queimadura') && x.status.get('queimadura').qMax === 180 && x.status.get('queimadura').valor === 6) && e.log[0].dano === 110, `${[e, b, c].map((x) => x.status.tem('queimadura'))} · dano ${e.log[0]?.dano}`);
    fs.forEach((f) => f()); faxina();
  });

  // ---------- T4: Combo da Maldição ----------
  tentar('T4 combo', () => {
    const e = prep(40); const f = contar(e); const x0 = L.x; TECLAS.sequencia(); passo(70);
    reg('T4 Combo: 5 acertos no mesmo alvo (n1..n5), só o último derruba', e.hits === 5 && evs(e) === 'n1,n2,n3,n4,n5' && e.log[4].derruba && e.log.slice(0, 4).every((x) => !x.derruba), `${e.hits} · ${evs(e)} · derruba ${e.log.map((x) => x.derruba)}`);
    reg('T4 Combo: dano 20/22/22/22/50', e.log.map((x) => x.dano).join('/') === '20/22/22/22/50', e.log.map((x) => x.dano).join('/'));
    reg('T4 Combo: intervalo ~7 quadros entre acertos e avança até o alvo (≤ 50 px)', e.log.every((x, i) => i === 0 || Math.abs((x.q - e.log[i - 1].q) - 7) <= 2) && L.x - x0 <= 52, `${e.log.map((x) => x.q.toFixed(0))} · avançou ${(L.x - x0).toFixed(0)}`);
    f();
    // golpe de asa (2º e 4º) tem caixa mais larga: alvo a ~70 px só entra nas fases 2 e 4
    const cs = L.def.golpes.sequencia.caixas.map((c) => c.caixa.largura);
    reg('T4 Combo: caixas dos golpes de asa (2º e 4º) +30 px mais largas', cs.length === 5 && cs[1] - cs[0] === 30 && cs[3] - cs[2] === 30, cs.join());
    // contra um alvo no ar o último acerto esmaga (esmaga no JSON; efeito conferido na Ascensão)
    reg('T4 Combo: o último acerto esmaga alvo no ar (esmaga 520)', L.def.golpes.sequencia.esmaga === 520 && L.def.golpes.sequencia.derruba === true, '');
  });

  // ---------- T5: Chuva de Kunais Explosivas ----------
  tentar('T5 chuva', () => {
    const e = prep(70); const f = contar(e); let zMax = 0, maxProj = 0, zProj = [], vzNeg = true;
    TECLAS.sequencia_cima();
    for (let i = 0; i < 80; i++) {
      passo(1); zMax = Math.max(zMax, L.z);
      if (L.projeteis.length > maxProj) maxProj = L.projeteis.length;
      for (const p of L.projeteis) { if (p.vz != null) zProj.push(p.z); if (!(p.vz < 0)) vzNeg = false; }
    }
    reg('T5 Chuva: o Sasuke sai do chão (salto para trás e alto)', zMax > 60, `z máx ${zMax.toFixed(0)}`);
    reg('T5 Chuva: 8 kunais, todas com vz negativo, soltas do alto', maxProj === 8 && vzNeg && Math.max(...zProj) > 60, `${maxProj} · z máx do projétil ${Math.max(...zProj).toFixed(0)}`);
    const exp = e.log.filter((x) => /:p\d:x$/.test(x.ev));
    reg('T5 Chuva: as explosões acertam o alvo no chão (um evento por kunai, sufixo :p<k>:x)', e.hits >= 1 && exp.length >= 1 && exp.every((x) => x.lz > 20), `${e.hits} acertos · ${e.log.map((x) => x.ev.split(':').slice(-2).join(':'))}`);
    reg('T5 Chuva: a explosão dá 30 de dano e derruba', exp.length >= 1 && exp[0].dano === 30 && exp[0].derruba, `${exp[0]?.dano}`);
    passo(190);
    reg('T5 Chuva: nenhuma kunai fica viva depois de 3 s', L.projeteis.length === 0, `${L.projeteis.length}`);
    reg('T5 Chuva: o dono aterrissa', L.z === 0, `z ${L.z}`);
    f();
    const v = prep(70); v.x = L.x + 900; TECLAS.sequencia_cima(); passo(200);
    reg('T5 Chuva: sem alvo nada fica vivo (somem no chão)', L.projeteis.length === 0, `${L.projeteis.length}`);
  });

  // ---------- T6: Prisão das Asas ----------
  tentar('T6 prisao', () => {
    const e = prep(35); const f = contar(e); TECLAS.sequencia_baixo(); passo(70);
    reg('T6 Prisão: alvo comum leva 3 acertos (n1,n2,n3) e é lançado', e.hits === 3 && evs(e) === 'n1,n2,n3' && e.log[2].derruba && e.log[2].lanca === 360 && !e.log[0].derruba && !e.log[1].derruba, `${e.hits} · ${evs(e)} · lança ${e.log.map((x) => x.lanca)}`);
    reg('T6 Prisão: dano 30/40/60 e o 1º prende (atordoamento 40, sem empurrão: o alvo não sai do lugar)', e.log.map((x) => x.dano).join('/') === '30/40/60' && e.log[0].at === 40 && Math.abs(e.log[1].q - e.log[0].q - 8) <= 2, `${e.log.map((x) => x.dano)} · at ${e.log[0]?.at}`);
    f(); passo(120);
    const c = prep(35); c.chefe = true; const fc = contar(c); let zc = 0; TECLAS.sequencia_baixo();
    for (let i = 0; i < 80; i++) { passo(1); zc = Math.max(zc, c.z); }
    reg('T6 Prisão contra chefe: só 2 acertos (n1,n2), sem lançamento', c.hits === 2 && evs(c) === 'n1,n2' && zc < 4 && !c.log[1].derruba, `${c.hits} · ${evs(c)} · z máx ${zc.toFixed(1)} · derruba ${c.log.map((x) => x.derruba)}`);
    reg('T6 Prisão: caixa do alcance da mão desenhada (85, desde 2026-12-11)', L.def.golpes.sequencia_baixo.caixa.largura === 85, '');
    c.chefe = false; fc();
    const l = prep(35); l.x = L.x + 130; const fl = contar(l); TECLAS.sequencia_baixo(); passo(60);
    reg('T6 Prisão: alvo a 130 px (fora da caixa) não leva', l.hits === 0, `${l.hits}`); fl();
  });

  // ---------- T7: Investida Alada ----------
  tentar('T7 investida', () => {
    const e = prep(40); e.x = L.x + 50; const b = novoInimigo(e, L.x + 110, L.y), c = novoInimigo(e, L.x + 170, L.y); b.invencivel = 0; c.invencivel = 0;
    const fs = [contar(e), contar(b), contar(c)]; const x0 = L.x; TECLAS.sequencia_pulo(); passo(70);
    reg('T7 Investida Alada: 3 inimigos em linha, cada um com 1 acerto, todos derrubados', e.hits === 1 && b.hits === 1 && c.hits === 1 && [e, b, c].every((x) => x.log[0].derruba), `${e.hits}/${b.hits}/${c.hits}`);
    reg('T7 Investida Alada: sem `investida` (atravessa o grupo) e dano 70', !L.def.golpes.sequencia_pulo.investida && e.log[0].dano === 70, `${e.log[0]?.dano}`);
    reg('T7 Investida Alada: avança ~240 px (voa atravessando)', Math.abs(L.x - x0 - 240) <= 20, `${(L.x - x0).toFixed(0)} px`);
    fs.forEach((f) => f()); faxina();
    const b2 = prep(5); b2.invencivel = 99999; b2.x = L.x + 900; const cam = s.cameras.main.scrollX; L.x = cam + 60; const xb = L.x;
    TECLAS.sequencia_pulo(); const n = 3 + ate(() => L.estado !== 'golpe', 200); const d = L.x - xb;
    reg('T7 Investida Alada: errando avança os 240 px e acaba logo (sem recuperação extra)', d >= 225 && d <= 255 && n <= 36, `${d.toFixed(0)} px · ${n} quadros`);
  });

  // ---------- T8: Ascensão Amaldiçoada ----------
  tentar('T8 ascensao', () => {
    const e = prep(40); const f = contar(e); let zL = 0, zE = 0; TECLAS.sequencia_cima_pulo();
    for (let i = 0; i < 100; i++) { passo(1); zL = Math.max(zL, L.z); zE = Math.max(zE, e.z); }
    reg('T8 Ascensão: 2 acertos (n1,n2); o 1º lança, o 2º pega o alvo no ar', e.hits === 2 && evs(e) === 'n1,n2' && e.log[0].lanca === 360 && e.log[0].derruba && e.log[1].z > 6, `${e.hits} · ${evs(e)} · z do alvo ${e.log.map((x) => x.z.toFixed(0))}`);
    reg('T8 Ascensão: dano 60 e 90; o dono sobe alto (mais que a do Shishi) e o alvo sobe', e.log[0].dano === 60 && e.log[1].dano === 90 && zL > 45 && zE > 20, `${e.log.map((x) => x.dano)} · dono ${zL.toFixed(0)} · alvo ${zE.toFixed(0)}`);
    reg('T8 Ascensão: o mergulho esmaga (alvo vai ao chão derrubado) e termina no chão', e.log[1].derruba && L.z === 0 && e.z === 0 && (caiu(e) || e.estado === 'parado') && L.estado !== 'golpe', `${e.estado} · L ${L.estado} z ${L.z}`);
    f();
  });

  // ---------- T9: Chidori Negro ----------
  tentar('T9 chidori', () => {
    const gc = L.def.golpes.sequencia_baixo_pulo, nm = prep(75), gn = L.defBase.golpes.sequencia_baixo_pulo;
    const gs = L.def.golpes.sequencia_baixo_pulo;
    reg('T9 Chidori Negro: carga própria (preparo s2_chidori_carga), corrida legível (200) e mais longa que a do normal, elemento raio, descarga no JSON (2026-12-12)', gs.preparo?.anim === 'chidori_carga' && gs.corrida.velocidade === 200 && gs.corrida.maxQuadros > gn.corrida.maxQuadros && gs.elemento === 'raio' && gs.descarga?.raio === 70 && gs.descarga.dano === 35 && gn.nome === 'Chidori', `vel ${gs.corrida.velocidade} · maxQ ${gs.corrida.maxQuadros}/${gn.corrida.maxQuadros}`);
    const dyP = nm.y + 27 <= (s.chao?.yMax ?? 999) ? 27 : -27;   // 27 px: fora da caixa da corrida (16) e dentro do raio da descarga (×2,2); lado com espaço no chão
    const p = novoInimigo(nm, nm.x + 10, nm.y + dyP), longe = novoInimigo(nm, nm.x + 160, nm.y); p.invencivel = 0; longe.invencivel = 0;
    const y0T9 = `L ${L.x.toFixed(0)},${L.y.toFixed(0)} nm ${nm.x.toFixed(0)},${nm.y.toFixed(0)} p ${p.x.toFixed(0)},${p.y.toFixed(0)}`;
    const fs = [contar(nm), contar(p), contar(longe)]; TECLAS.sequencia_baixo_pulo(); passo(160);
    reg('T9 Chidori Negro: o alvo principal leva 2 acertos (70 no último)', nm.hits === 2 && nm.log[1].dano === 70 && nm.log[0].dano === 35, `${nm.hits} · ${nm.log.map((x) => x.dano)}`);
    reg('T9 Chidori Negro: a descarga acerta o 2º inimigo perto (evento :d, 35 de dano, paralisia 1 s)', p.hits === 1 && /:d$/.test(p.log[0]?.ev) && p.log[0].dano === 35 && p.log[0].par && p.log[0].parQ === 60, `${p.hits} · ${p.log[0]?.ev} · paralisia ${p.log[0]?.par} ${p.log[0]?.parQ} · L ${L.x.toFixed(0)},${L.y.toFixed(0)} nm ${nm.x.toFixed(0)},${nm.y.toFixed(0)} p ${p.x.toFixed(0)},${p.y.toFixed(0)} y0 ${y0T9}`);
    reg('T9 Chidori Negro: o 3º inimigo longe (160 px) não leva', longe.hits === 0 && fim(longe) === 0, `${longe.hits}`);
    fs.forEach((f) => f()); faxina();
  });

  // ---------- T10: Eclipse da Maldição ----------
  tentar('T10 eclipse', () => {
    // requisito: só no Selo 2
    prep(60, false); L.chakra = L.chakraMax;
    const r0 = L.modos.podeAtivar('eclipse');
    reg('T10 Eclipse: sem o Selo 2 não liga ("Falta: Selo Amaldiçoado 2")', !r0.ok && /Selo Amaldiçoado 2/.test(r0.motivo || ''), JSON.stringify(r0));
    L.modos.ativar('eclipse');
    reg('T10 Eclipse: ativar sem o Selo 2 não faz nada (sem estado, sem gasto, sem voo)', !L.modos.estado() && L.chakra === L.chakraMax && L.z === 0, `${L.modos.estado()?.id}`);
    prep(60); L.chakra = L.chakraMax;
    reg('T10 Eclipse: no Selo 2 pode ligar', L.modos.podeAtivar('eclipse').ok, JSON.stringify(L.modos.podeAtivar('eclipse')));

    // comando I+O, cima, cima, L
    const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); };
    prep(60); abrir(); tecla('cima'); tecla('cima'); tecla('jutsu'); soltar(); passo(3);
    reg('T10 Eclipse: o comando I+O, cima, cima, L liga o estado', L.modos.estado()?.id === 'eclipse' && L.forma?.id === 'selo2', `${L.modos.estado()?.id} · forma ${L.forma?.id}`);
    soltar(); L.modos.encerrarTudo(true); passo(60);

    // liga de verdade: custo 50, recarga 90 s, duração 10 s, voo
    const e = prep(60); L.chakra = L.chakraMax; const c0 = L.chakra; L.modos.ativar('eclipse');
    const est = L.modos.estado();
    reg('T10 Eclipse: custo 50 de chakra, recarga 90 s, duração 10 s, requer selo2, encerra a forma', !!est && Math.abs(c0 - L.chakra - 50) <= 1.5 && L.modos.recargas.get('eclipse') === 5400 && Math.abs(est.q - 600) < 3 && est.modo.encerraForma === true && est.modo.requer[0] === 'selo2', `${c0 - L.chakra} · recarga ${L.modos.recargas.get('eclipse')} · q ${est?.q}`);
    passo(40);
    reg('T10 Eclipse: o Sasuke sobe e fica na altura do voo (z = 70)', L.voando && Math.abs(L.z - 70) < 0.5 && L.vz === 0, `z ${L.z.toFixed(2)} · vz ${L.vz}`);
    let zOk = true, zMin = 999; for (let i = 0; i < 220; i++) { passo(1); zOk = zOk && Math.abs(L.z - 70) < 0.5; zMin = Math.min(zMin, L.z); }
    reg('T10 Eclipse: z fixo em 70 (sem gravidade) durante vários segundos', zOk, `z mín ${zMin.toFixed(2)}`);
    // O bloqueado
    L.chakra = 10; L.modos.recargas.clear(); L.carregar(true); const r1 = L.modos.podeAtivar('sharingan');
    reg('T10 Eclipse: O (carregar chakra) e os comandos de chakra ficam bloqueados', L.modos.bloqueia('chakra') && L.estado !== 'carregar' && !r1.ok && r1.motivo === 'Chakra bloqueado!', `${L.estado} · ${JSON.stringify(r1)}`);
    L.chakra = L.chakraMax;
    // anda livre, velocidade × 1,2, em x e profundidade
    const x0 = L.x, y0 = L.y; k.direita.isDown = true; k.baixo.isDown = true; passo(30); soltar(); passo(2);
    const vel = L.def.atributos.velocidade * 1.2, esperado = vel * 0.5;
    reg('T10 Eclipse: anda livre em x e profundidade com velocidade × 1,2', Math.abs((L.x - x0) - esperado) < esperado * 0.15 && L.y > y0 + 3 && Math.abs(L.z - 70) < 0.5, `dx ${(L.x - x0).toFixed(0)} (esperado ~${esperado.toFixed(0)}) · dy ${(L.y - y0).toFixed(0)} · z ${L.z.toFixed(1)}`);
    // não pode ser agarrado
    L.mudar('dano'); L.atordoado = 60; e.x = L.x - 20; e.y = L.y; e.olhar = 1; e.alvosCache = [L]; e.recargaAgarre = 0; Object.defineProperty(e, 'podeAgarrar', { get: () => true, configurable: true });
    const agarrou = e.tentarAgarrar(); if (agarrou) e.soltarAgarrado();
    const z70 = L.z; L.z = 0; const controle = e.tentarAgarrar(); if (controle) e.soltarAgarrado(); L.z = z70;   // controle: no chão o mesmo alvo seria agarrado
    reg('T10 Eclipse: no ar não pode ser agarrado (no chão, o mesmo alvo seria)', !agarrou && controle, `ar ${agarrou} · chão ${controle}`);
    delete e.podeAgarrar; L.mudar('parado'); passo(2);

    // golpe que derruba: só dano curto, continua voando
    L.invencivel = 0; const v0 = L.vida; const r2 = L.receberGolpe(e, { nome: 't', dano: 10, derruba: true, lanca: 300, empurrao: 8 });
    reg('T10 Eclipse: golpe que derrubaria deixa em "dano" curto e ele segue voando (sem cair)', r2 && L.estado === 'dano' && L.z >= 69.5 && L.vida < v0 && L.atordoado <= 12, `${L.estado} · z ${L.z.toFixed(1)} · atordoado ${L.atordoado}`);
    passo(25);
    reg('T10 Eclipse: depois do dano volta a voar parado', L.estado === 'parado' && Math.abs(L.z - 70) < 0.5, `${L.estado} · z ${L.z.toFixed(1)}`);

    // I: asas fecham, bloqueia de qualquer direção; quebra de guarda vale (nomesAnim: as animações pedidas ao corpo; o Sasuke ainda não tem tiras)
    const nomesAnim = [], tocar0 = L.tocar.bind(L); L.tocar = (n, ...r) => { nomesAnim.push(n); return tocar0(n, ...r); };
    const dano = (comDefesa, lado, extra = {}) => {
      L.invencivel = 0; L.kawarimiRecarga = 999; L.guarda = L.guardaMax; if (L.estado !== 'parado') L.mudar('parado'); passo(2);
      if (comDefesa) { k.defesa._justDown = true; k.defesa.isDown = true; passo(14); }
      const v = L.vida; e.x = L.x + lado * 24; e.y = L.y; e.invencivel = 0; e.z = 0;
      L.receberGolpe({ x: e.x, y: e.y, z: 0, olhar: -lado, def: e.def, equipe: 'inimigo', mudar: undefined }, { nome: 'soco', dano: 60, empurrao: 4, ...extra });
      const r = { perdeu: v - L.vida, estado: L.estado, def: L.estado === 'defesa' || L.ultimaDefesa };
      k.defesa.isDown = false; passo(20); return r;
    };
    const animAsas = (() => { k.defesa._justDown = true; k.defesa.isDown = true; passo(4); const ok = L.estado === 'defesa' && nomesAnim.includes('voo_asas') && Math.abs(L.z - 70) < 0.5; k.defesa.isDown = false; passo(4); return [ok, `${L.estado} · anims pedidas: ${[...new Set(nomesAnim)]}`]; })();
    const semD = dano(false, -1), comFrente = dano(true, 1), comCostas = dano(true, -1), quebra = dano(true, -1, { quebraDefesa: true });
    reg('T10 Eclipse: I (asas) segura em voo e a defesa fica na tira voo_asas (estado defesa, z 70)', animAsas[0], animAsas[1]);
    reg('T10 Eclipse: as asas bloqueiam de frente E pelas costas (dano ≤ 15 %), sem elas leva tudo', semD.perdeu > 20 && comFrente.perdeu <= semD.perdeu * 0.2 && comCostas.perdeu <= semD.perdeu * 0.2, `sem ${semD.perdeu} · frente ${comFrente.perdeu} · costas ${comCostas.perdeu}`);
    reg('T10 Eclipse: golpe que quebra a guarda passa inteiro (quebra de guarda vale normal)', quebra.perdeu > semD.perdeu * 0.8, `${quebra.perdeu}`);
    passo(20); soltar();

    // J: lâminas
    const al = prep(60, false); L.modos.ativar('selo2', { teste: true }); L.chakra = L.chakraMax; L.modos.ativar('eclipse'); passo(30);
    al.x = L.x + 80; al.y = L.y; al.invencivel = 0; const fa = contar(al); let maxP = 0, vzs = [], atr = true;
    tecla('ataque', 1);
    for (let i = 0; i < 80; i++) { passo(1); if (L.projeteis.length > maxP) maxP = L.projeteis.length; for (const p of L.projeteis) { vzs.push(p.vz); atr = atr && p.p.atravessa === true; } }
    reg('T10 Eclipse J: Lâminas de vento — 2 projéteis em diagonal para baixo (vz < 0, atravessam)', L.def.golpes.ataque1.nome === 'Lâminas de vento' && maxP === 2 && vzs.every((v) => v < 0) && atr, `${L.def.golpes.ataque1.nome} · ${maxP} · vz ${[...new Set(vzs)]}`);
    reg('T10 Eclipse J: cada lâmina acerta o alvo no chão com ~25 (2 acertos, eventos próprios)', al.hits === 2 && al.log.every((x) => x.dano === 25), `${al.hits} · ${al.log.map((x) => x.dano)}`);
    reg('T10 Eclipse J: golpe curto (~16 quadros) e o Sasuke continua no ar', L.estado !== 'golpe' && Math.abs(L.z - 70) < 0.5 && L.def.golpes.ataque1.inicio + L.def.golpes.ataque1.ativo + L.def.golpes.ataque1.recuperacao === 16, `${L.estado} z ${L.z.toFixed(1)}`);
    fa();

    // K: dash
    soltar(); passo(3); let xa = L.x; L.invencivel = 0; tecla('pulo', 1);
    const golpeDash = L.golpe?.nome, inv0 = L.invencivel; passo(30);
    reg('T10 Eclipse K: o Pulo vira o dash (avanço ~110 px para a frente, sem dano, invencível no começo, sem sair do voo)', golpeDash === 'voo_dash' && inv0 > 0 && Math.abs((L.x - xa) - 110) <= 8 && Math.abs(L.z - 70) < 0.5 && L.estado !== 'golpe', `${golpeDash} · dx ${(L.x - xa).toFixed(0)} · inv ${inv0.toFixed(1)} · z ${L.z.toFixed(1)}`);
    xa = L.x; k.esquerda.isDown = true; tecla('pulo', 1); k.esquerda.isDown = false; passo(30); soltar(); passo(2);
    reg('T10 Eclipse K: segurando Trás o dash vai para trás (~110 px)', Math.abs((xa - L.x) - 110) <= 10, `dx ${(L.x - xa).toFixed(0)}`);

    // L: fogo diagonal que explode
    L.olhar = 1; soltar(); passo(20);
    const fg = novoInimigo(al, L.x + 70, L.y); fg.invencivel = 0; const ff = contar(fg); let maxF = 0, vzF = [];
    tecla('jutsu', 1);
    for (let i = 0; i < 100; i++) { passo(1); if (L.projeteis.length > maxF) maxF = L.projeteis.length; for (const p of L.projeteis) vzF.push(p.vz); }
    const ex = fg.log.filter((x) => /:x$/.test(x.ev));
    reg('T10 Eclipse L: Grande Chama Amaldiçoada do alto em diagonal até o chão, explode em área (60) e queima', L.def.golpes.jutsu.nome === 'Grande Chama Amaldiçoada' && maxF === 1 && vzF.every((v) => v < 0) && ex.length === 1 && ex[0].dano === 60 && fg.status.tem('queimadura'), `${L.def.golpes.jutsu.nome} · ${maxF} · ${fg.log.map((x) => x.ev.split(':').pop() + '=' + x.dano)} · queima ${fg.status.tem('queimadura')}`);
    ff(); faxina();
    reg('T10 Eclipse J/K/L/I: as tiras pedidas têm os nomes da spec (voo_laminas, voo_dash, voo_fogo, voo_asas)', ['voo_laminas', 'voo_dash', 'voo_fogo', 'voo_asas'].every((n) => nomesAnim.includes(n)), `${[...new Set(nomesAnim)]}`);
    delete L.tocar;
    soltar(); L.modos.encerrarTudo(true); passo(80);
  });

  // ---------- T11: finais do Eclipse (U e tempo) e interrupção ----------
  tentar('T11 final', () => {
    const preparar = () => {
      const e = prep(150); const o = novoInimigo(e, e.x + 50, e.y), longe = novoInimigo(e, e.x + 260, e.y); o.invencivel = 0; longe.invencivel = 0;
      L.chakra = L.chakraMax; L.modos.ativar('eclipse'); passo(30); return [e, o, longe];
    };
    // U
    let [e, o, longe] = preparar(); const xe = e.x, fs = [contar(e), contar(o), contar(longe)]; let zMin = 999;
    tecla('especial', 1); const nomeGolpe = L.golpe?.nome, anim = L.golpe?.anim;
    reg('T11 U dispara o chidori_eclipse: o estado acaba na hora e o Selo 2 segura até o golpe acabar', nomeGolpe === 'secreto:chidori_eclipse' && !L.modos.estado() && L.forma?.id === 'selo2' && !L.voando, `${nomeGolpe} · estado ${L.modos.estado()?.id} · forma ${L.forma?.id}`);
    const tiraEclipse = new Set();
    for (let i = 0; i < 160 && L.estado === 'golpe'; i++) { passo(1); zMin = Math.min(zMin, L.z); if (L.estado === 'golpe') tiraEclipse.add(L.corpo?.anims?.currentAnim?.key); }
    reg('T11 a tira com asas (s2_chidori_eclipse) toca o golpe inteiro, sem cair no Chidori comum', tiraEclipse.size === 1 && [...tiraEclipse][0]?.endsWith('s2_chidori_eclipse'), [...tiraEclipse].join(','));
    passo(5);
    reg('T11 chidori_eclipse: mergulha no inimigo mais próximo (aterrissa em cima dele) e acerta em área grande', e.hits === 1 && o.hits === 1 && Math.abs(L.x - xe) < 40 && e.log[0].lz === 0, `e ${e.hits} · vizinho ${o.hits} · L.x ${L.x.toFixed(0)} · e.x0 ${xe.toFixed(0)} · lz ${e.log[0]?.lz}`);
    reg('T11 chidori_eclipse: quem está a 260 px do ponto de queda (fora do raio ~90) não leva', longe.hits === 0, `${longe.hits}`);
    reg('T11 chidori_eclipse: dano ~220 e derruba (sem paralisia: quem cai não fica preso, decisão do Lote 13)', e.log[0]?.dano === 220 && e.log[0].derruba && caiu(e) && !L.defBase.secretos.eclipse.golpes.chidori_eclipse.status, `${e.log[0]?.dano} · ${e.estado}`);
    reg('T11 depois o Sasuke volta ao chão, parado, com o moveset normal (Selo 2 fechado)', L.z === 0 && L.estado === 'parado' && !L.forma && L.def.golpes.especial.nome === 'Shishi Rendan' && !L.voando, `z ${L.z} · ${L.estado} · ${L.def.golpes.especial.nome}`);
    reg('T11 a recarga de 90 s do Eclipse corre', L.modos.recargas.get('eclipse') > 5000, `${L.modos.recargas.get('eclipse')}`);
    fs.forEach((f) => f()); faxina();

    // sem alvo: mergulha para a frente
    const e2 = prep(60); e2.x = L.x + 900; L.chakra = L.chakraMax; L.modos.ativar('eclipse'); passo(30); const xs = L.x; tecla('especial', 1);
    ate(() => L.estado !== 'golpe', 160); passo(5);
    reg('T11 sem inimigo por perto o mergulho vai para a frente e volta ao chão sem travar', L.x > xs + 60 && L.z === 0 && L.estado === 'parado', `dx ${(L.x - xs).toFixed(0)} · z ${L.z} · ${L.estado}`);

    // sem apertar U: o final sai sozinho aos 10 s
    [e, o, longe] = preparar(); const ft = contar(e); let saiu = false, n = 0;
    for (; n < 700 && !saiu; n++) { passo(1); saiu = L.golpe?.nome === 'secreto:chidori_eclipse'; }
    ate(() => L.estado !== 'golpe', 160); passo(5);
    reg('T11 sem U, ao fim dos 10 s o final sai sozinho (≈ 600 quadros depois de ligar)', saiu && n >= 540 && n <= 600 && e.hits === 1 && L.z === 0 && !L.forma && !L.modos.estado(), `saiu ${saiu} em ${n + 30} quadros · hits ${e.hits} · z ${L.z} · forma ${L.forma?.id}`);
    ft(); faxina();

    // morrer voando: cai na hora, vira KO ao tocar o chão e o estado/forma acabam (não fica no ar até o fim dos 10 s)
    prep(150); L.chakra = L.chakraMax; L.modos.ativar('eclipse'); passo(30);
    const encerrar = s.encerrar; s.encerrar = () => {};   // o KO do único jogador agenda o fim da fase: segura até o teste acabar
    const z0 = L.z; L.vida = 0; L.mudar('caido'); let qKo = 0;
    for (; qKo < 120 && L.estado !== 'ko'; qKo++) passo(1);
    passo(3);
    reg('T11 morrer voando: cai, vira KO em < 2 s e o Eclipse e o Selo 2 acabam', z0 > 30 && L.estado === 'ko' && L.z === 0 && !L.modos.estado() && !L.voando && qKo < 120, `z0 ${z0} · ${L.estado} em ${qKo} quadros · z ${L.z} · estado ${L.modos.estado()?.id}`);
    L.vida = L.vidaMax; L.mudar('parado'); passo(90); s.encerrar = encerrar; faxina();

    // fim do tempo no meio de um golpe (lâmina): interrompe e dispara o final
    [e, o, longe] = preparar(); let sai2 = false;
    for (let i = 0; i < 700 && !sai2; i++) { if (i % 20 === 0 && L.estado !== 'golpe') tecla('ataque', 1); passo(1); sai2 = L.golpe?.nome === 'secreto:chidori_eclipse'; }
    ate(() => L.estado !== 'golpe', 160); passo(5);
    reg('T11 o final por tempo também sai no meio de um golpe e o Sasuke acaba no chão', sai2 && L.z === 0 && !L.voando, `${sai2} · z ${L.z}`);
    faxina();

    // interrupção (encerrar o estado à força): o voo termina e ele desce normalmente
    prep(60); L.chakra = L.chakraMax; L.modos.ativar('eclipse'); passo(40); L.modos.encerrarTudo(); let zm = L.z; passo(2);
    const caindo = L.z < zm && L.estado === 'pulo'; passo(70);
    reg('T11 interrupção: o voo termina e ele desce até o chão (estado pulo → pouso → parado)', caindo && L.z === 0 && ['parado', 'pouso'].includes(L.estado) && !L.voando, `caindo ${caindo} · z ${L.z} · ${L.estado}`);
    prep(60); L.chakra = L.chakraMax; L.modos.ativar('eclipse'); passo(40); L.limparCombate('morte'); passo(5);
    reg('T11 morrer em voo encerra o estado e o voo', !L.modos.estado() && !L.voando, `${L.modos.estado()?.id}`);
    L.vida = L.vidaMax = 999999; L.mudar('parado'); L.z = 0;
  });

  // ---------- T12: as 6 folhas do Selo 2 apareceram nos blocos acima, e nada sobra ----------
  tentar('T12 folhas', () => {
    const esperadas = ['fx:chama_maldita', 'fx:kunai_explosiva', 'fx:lamina_vento', 'fx:eclipse_impacto', 'fx:chidori_negro', 'fx:descarga'];
    const faltam = esperadas.filter((c) => !vistosFx.has(c));
    reg('T12 Folhas do Selo 2 (chama_maldita, kunai_explosiva, lamina_vento, eclipse_impacto, chidori_negro, descarga) apareceram em cena', faltam.length === 0, `faltam ${faltam} · vistas ${[...vistosFx]}`);
    prep(60); L.projeteis.forEach((p) => p.destruir()); L.limparCombate('troca'); passo(150);
    const sobra = fxEmCena().filter((o) => o.anims?.isPlaying && o.anims.currentAnim?.repeat === -1 && /chidori_negro|chama_maldita|selo_aura/.test(o.texture.key));
    reg('T12 depois de limparCombate("troca") nenhuma folha em laço do Selo 2 sobra', sobra.length === 0 && !L.brilhoFx && !L.fxAura, sobra.map((o) => o.texture.key).join(','));
  });

  // ---------- fim ----------
  prep(40, false); faxina();
  delete window.__obsFx;
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'sasuke_selo2 pronto';
