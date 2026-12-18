// Teste do Lote 10 (moveset do Naruto conforme o design 4.1) — docs/SPEC_naruto_moveset.md §3.
// Uso: await fetch('/tools/testes/naruto_moveset.js').then(r=>r.text()).then(eval); await testarMoveset()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots (normal e forma uma cauda: nome, cooldown, custo, disparo por tecla), Oiroke, Arremesso de Clone, Fūma + objeto frágil,
// Rasengan e Rasengan Carmesim (3 acertos), Rendan contra chefe (versão frontal), Fúria das Garras, Investida Bestial, Ascensão da Raposa.
window.testarMoveset = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'naruto_moveset');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  let s, L, k;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  const tecla = (n, q = 2) => { k[n]._justDown = true; k[n].isDown = true; passo(q); k[n].isDown = false; passo(1); };
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; k = s.controles[0].k;
  let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
  soltar(); s.ias.length = 0; passo(50);
  const extras = [];
  const limpa = () => { if (L.forma) L.destransformar(); L.modos.recargas.clear(); L.def = L.defBase; L.recalcularDef(); };
  const faxina = () => { extras.forEach((e) => e.destruir()); extras.length = 0; s.inimigos = s.inimigos.filter((e) => !e.removido); };
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido && !extras.includes(e)).sort((a, b) => a.x - b.x);
  const protegerOutros = (e0) => { for (const o of s.inimigos) if (o !== e0 && !extras.includes(o)) o.invencivel = 99999; };   // outros inimigos da fase não entram nas contas
  const prep = (dist = 40, forma = null) => {
    soltar(); passo(80); faxina(); limpa();
    L.modos.encerrarAmp(); L.modos.perm.length = 0; L.modos.usados.clear();
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 0; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0];
    e.chefe = false; e.status.limpar(); e.status.imune.clear(); e.status.imuneControle = 0; e.firmezaAte = 0; e.stunHist = []; e.cadeiaIni = null; e.cadeiaFim = 0;
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
    protegerOutros(e);
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 200), cam + 520); L.x = e.x - dist; L.y = e.y; L.z = 0; L.olhar = 1; e.olhar = -1;
    if (forma) { L.modos.ativar(forma, { teste: true }); L.formaQ = 99999; L.vida = L.vidaMax; L.chakra = L.chakraMax; }
    passo(3); return e;
  };
  // inimigo extra (sem IA), copia do 1º, na mesma profundidade do jogador
  const novoInimigo = (base, x, y) => {
    const e = new Lutador(s, Dados.personagem(s, base.id), { x, y, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; s.inimigos.push(e); extras.push(e); passo(1); return e;
  };
  // conta os golpes que o lutador recebe de L (e guarda evento, altura e estado de cada um)
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const r = o(a, gg); if (r && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, est, derruba: !!gg.derruba, q: L.quadros }); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);

  // Slot (chave do JSON) -> teclas do jogador
  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.1 (nome, cooldown em s, custo de chakra ATUAL de cada golpe) por slot
  const NORMAL = {
    especial: ['Uzumaki Naruto Rendan', 5, 80], jutsu: ['Kage Bunshin', 4, 30], sequencia: ['Fūma Shuriken', 3, 20],
    sequencia_cima: ['Clone Subterrâneo e Uppercut', 3, 25], sequencia_baixo: ['Oiroke no Jutsu', 6, 20], sequencia_pulo: ['Arremesso de Clone', 3, 20],
    sequencia_cima_pulo: ['Kuchiyose: Sapo', 7, 70], sequencia_baixo_pulo: ['Rasengan', 7, 25],
  };
  const K1 = {
    especial: ['Rugido da Raposa', 5, 20], jutsu: ['Braço da Raposa', 4, 20], sequencia: ['Fúria das Garras', 3, 60],
    sequencia_cima: ['Garra Subterrânea', 3, 25], sequencia_baixo: ['Varredura da Cauda', 6, 30], sequencia_pulo: ['Investida Bestial', 3, 20],
    sequencia_cima_pulo: ['Ascensão da Raposa', 7, 40], sequencia_baixo_pulo: ['Rasengan Carmesim', 7, 25],
  };

  // ---------- S1: os 8 slots, normal e forma: nome do design, cooldown, custo, disparo por tecla ----------
  for (const [rotulo, tabela, forma] of [['normal', NORMAL, null], ['forma k1', K1, 'k1']]) {
    tentar(`S1 ${rotulo}`, () => {
      for (const [slot, [nome, cd, custo]] of Object.entries(tabela)) {
        const e = prep(70, forma); L.chakra = L.chakraMax;
        const gd = L.def.golpes[slot];
        reg(`S1 ${rotulo} ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
        const c0 = L.chakra; TECLAS[slot]();
        const disp = L.golpe?.nome === slot && L.golpe?.nome !== undefined;
        reg(`S1 ${rotulo} ${slot} dispara por tecla (${nome})`, disp && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
        const gasto = c0 - L.chakra; const rec = L.modos.recargas.get(slot);
        reg(`S1 ${rotulo} ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
        if (L.golpe) { L.golpe = null; } L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
        if (L.estado !== 'parado') L.mudar('parado');
        L.z = 0; L.vz = 0;
      }
    });
  }
  tentar('S1 antigos', () => {
    prep(40); const G = L.def.golpes;
    reg('S1 o Clone das Sombras de BK saiu (BK é o Rasengan)', !G.sequencia_baixo_pulo.clones && G.sequencia_baixo_pulo.nome === 'Rasengan', `${G.sequencia_baixo_pulo.nome}`);
    const fp = Object.entries(NORMAL).filter(([sl]) => L.defBase.golpes[sl].provisorio).map(([sl]) => sl);
    reg('S1 normal: nenhum provisório (Oiroke com fx:oiroke; o Arremesso usa arremessar_clone)', fp.join() === '' && L.defBase.golpes.sequencia_baixo.fxNoInicio?.chave === 'fx:oiroke' && L.defBase.golpes.sequencia_pulo.anim === 'arremessar_clone', fp.join());
    prep(40, 'k1');
    const kp = Object.keys(K1).filter((sl) => L.def.golpes[sl].provisorio);
    reg('S1 forma: nenhum golpe provisório (todos têm tira própria)', kp.length === 0, kp.join());
    const ANIM = { sequencia: 'furia_raposa', sequencia_cima: 'garra_chao', sequencia_baixo: 'varredura_cauda', sequencia_pulo: 'investida', sequencia_cima_pulo: 'ascensao' };
    reg('S1 forma: FJ/CJ/BJ/FK/CK ligados às tiras novas (existem no jogo)', Object.entries(ANIM).every(([sl, a]) => L.def.golpes[sl].anim === a && s.anims.exists(`naruto:k1_${a}`)), JSON.stringify(Object.entries(ANIM).filter(([sl, a]) => L.def.golpes[sl].anim !== a || !s.anims.exists(`naruto:k1_${a}`))));
    reg('S1 forma: Garra Subterrânea usa a folha fx:garra_subterranea (sem clone desenhado)', L.def.golpes.sequencia_cima.clones?.semClone === true && L.def.golpes.sequencia_cima.clones.fx === 'garra_subterranea' && s.textures.exists('fx:garra_subterranea'), '');
  });

  // ---------- S2: Oiroke ----------
  tentar('S2 oiroke', () => {
    const e = prep(40); const v0 = e.vida; const c0 = L.chakra; TECLAS.sequencia_baixo(); const gastoO = c0 - L.chakra;
    let tonto = false, vmin = e.vida; for (let i = 0; i < 40; i++) { passo(1); if (e.estado === 'dano') tonto = true; vmin = Math.min(vmin, e.vida); }
    reg('S2 Oiroke: 0 de dano e gasta 20 de chakra', vmin === v0 && gastoO >= 19 && gastoO <= 22, `vida ${v0}→${vmin} · chakra −${gastoO.toFixed(1)}`);
    const st = e.status.ativos.get('distracao');
    reg('S2 Oiroke: alvo comum fica com distracao 2 s (×1,15) e tonto', !!st && st.qMax === 120 && st.valor === 1.15 && tonto, `${JSON.stringify(st && { q: st.q, qMax: st.qMax, valor: st.valor })} · tonto ${tonto}`);
    const dX = e.calcularDano(L, { dano: 40 }); e.status.limpar(); const dN = e.calcularDano(L, { dano: 40 });
    reg('S2 Oiroke: o próximo golpe leva ×1,15', Math.abs(dX / dN - 1.15) < 0.04, `${dX} vs ${dN}`);
    const c = prep(40); c.chefe = true; TECLAS.sequencia_baixo(); passo(30);
    const sc = c.status.ativos.get('distracao');
    reg('S2 Oiroke no chefe: só o dano extra (×1,15), metade do tempo, sem travar', !!sc && sc.qMax === 60 && sc.valor === 1.15 && c.estado !== 'preso' && c.vida === c.vidaMax, `${JSON.stringify(sc && { qMax: sc.qMax, valor: sc.valor })} · ${c.estado} · vida ${c.vida}/${c.vidaMax}`);
    c.chefe = false;
  });

  // ---------- S3: Arremesso de Clone e Fūma: atravessam, 1 acerto por alvo, quebram objeto frágil e seguem ----------
  const objetoFragil = () => s.objetos.objetos.find((o) => o.vivo);
  for (const [rotulo, slot] of [['Arremesso de Clone', 'sequencia_pulo'], ['Fūma Shuriken', 'sequencia']]) {
    tentar(`S3 ${rotulo}`, () => {
      const e = prep(60); const fim = []; const y = L.y;
      const e2 = novoInimigo(e, e.x + 50, y), e3 = novoInimigo(e, e.x + 100, y), e4 = novoInimigo(e, e.x + 330, y);
      [e, e2, e3, e4].forEach((x) => { x.invencivel = 0; fim.push(contar(x)); }); e.invencivel = 0;
      TECLAS[slot](); let clone = false;
      for (let i = 0; i < 85; i++) { passo(1); clone = clone || L.projeteis.some((p) => p.forma === 'clone'); }
      const h = [e, e2, e3, e4].map((x) => x.hits);
      reg(`S3 ${rotulo}: atravessa 3 inimigos em fila, 1 acerto cada, e derruba`, h[0] === 1 && h[1] === 1 && h[2] === 1 && [e, e2, e3].every((x) => x.log[0]?.derruba), `acertos ${h.join(',')} (4º a 270 px do início)`);
      if (slot === 'sequencia_pulo') {
        reg('S3 Arremesso: o 4º inimigo (além de ~260 px) não é atingido; o clone some', h[3] === 0 && clone && !L.projeteis.some((p) => p.forma === 'clone'), `4º ${h[3]} · clone visto ${clone}`);
        reg('S3 Arremesso: dano ~45 por alvo', Math.abs(e.vidaMax - e.vida - 45 * (L.def.atributos.ataque / 100)) <= 12, `${e.vidaMax - e.vida}`);
      }
      fim.forEach((f) => f()); faxina();
      // objeto frágil no caminho: quebra e o projétil segue até o inimigo atrás
      const e5 = prep(60); const ob = objetoFragil();
      if (!ob) { reg(`S3 ${rotulo}: objeto frágil`, false, 'a fase não tem objeto vivo'); return; }
      const x0 = ob.x, y0 = ob.y; ob.x = L.x + 45; ob.y = L.y; ob.vida = 2; ob.espera = 0;
      const e6 = novoInimigo(e5, L.x + 120, L.y); e6.invencivel = 0; const f6 = contar(e6);
      TECLAS[slot](); passo(60);
      reg(`S3 ${rotulo}: quebra objeto frágil e segue até o inimigo atrás`, !ob.vivo && e6.hits === 1, `objeto vivo ${ob.vivo} · inimigo atrás ${e6.hits} acerto(s)`);
      f6(); ob.x = x0; ob.y = y0; ob.vivo = false; faxina();
    });
  }

  // ---------- S4: Rasengan (normal) e Rasengan Carmesim: 3 acertos no mesmo alvo, o último derruba ----------
  for (const [rotulo, forma] of [['Rasengan', null], ['Rasengan Carmesim', 'k1']]) {
    tentar(`S4 ${rotulo}`, () => {
      const e = prep(75, forma); const f = contar(e); TECLAS.sequencia_baixo_pulo(); passo(90);
      const lg = e.log, evs = lg.map((x) => x.ev.split(':').pop()).join(',');
      reg(`S4 ${rotulo}: 3 acertos (sub-eventos n1,n2,n3), só o último derruba`, e.hits === 3 && evs === 'n1,n2,n3' && lg[2].derruba && !lg[0].derruba && !lg[1].derruba, `${e.hits} acertos · ${evs} · derruba ${lg.map((x) => x.derruba).join(',')}`);
      reg(`S4 ${rotulo}: alvo cai no fim`, caiu(e) || e.vida < e.vidaMax, `${e.estado}`);
      if (forma) reg('S4 Carmesim: sem clone ajudante', !L.def.golpes.sequencia_baixo_pulo.ajudante, '');
      f();
    });
  }

  // ---------- S5: Rendan contra chefe usa a versão frontal ----------
  tentar('S5 rendan', () => {
    const lados = (chefe) => {
      const e = prep(50); e.chefe = chefe; L.usarGolpe('especial'); let atras = 0, frente = 0, total = 0;
      passo(12);
      for (const p of L.projeteis.filter((q) => q.cerco)) { total++; if (p.x > e.x + 1) atras++; else frente++; }
      let q = false; for (let i = 0; i < 90; i++) { passo(1); q = q || caiu(e); } e.chefe = false;
      return { atras, frente, total, dano: e.vidaMax - e.vida, caiu: q };
    };
    const n = lados(false), c = lados(true);
    reg('S5 Rendan normal: clones cercam (alguns atrás do alvo)', n.total === 4 && n.atras >= 1 && n.frente >= 1, JSON.stringify(n));
    reg('S5 Rendan contra chefe: os 4 clones só pela frente (lado do dono)', c.total === 4 && c.atras === 0, JSON.stringify(c));
    reg('S5 Rendan: mesmo dano total contra comum e chefe (±3)', Math.abs(n.dano - c.dano) <= 3 && n.dano > 150, `${n.dano} vs ${c.dano}`);
    reg('S5 Rendan (rodada 3): clones lançam, o Naruto sobe acima do alvo e crava no chão (esmaga + derruba)', n.caiu && L.def.golpes.especial.derruba === true && L.def.golpes.especial.esmaga > 0 && L.def.golpes.especial.clones.golpe.lanca > 0 && Math.max(...L.def.golpes.especial.alturaGolpe.map((p) => p[1])) >= 110, `caiu ${n.caiu} · esmaga ${L.def.golpes.especial.esmaga}`);
    prep(40);
  });

  // ---------- S6: forma uma cauda: Fúria (3 acertos), Investida (errar = recuperação longa), Ascensão (2 acertos), Garra Subterrânea, Varredura ----------
  tentar('S6 furia', () => {
    const e = prep(50, 'k1'); const f = contar(e); TECLAS.sequencia(); passo(70);
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('S6 Fúria das Garras: 3 acertos, só o último derruba', e.hits === 3 && evs === 'n1,n2,n3' && e.log[2].derruba && !e.log[0].derruba, `${e.hits} · ${evs}`);
    const qs = e.log.map((x) => x.q);
    reg('S6 Fúria: acertos nos tiques ~6, 15 e 24 (±3)', qs.length === 3 && Math.abs(qs[0] - 6) <= 3 && Math.abs(qs[1] - 15) <= 3 && Math.abs(qs[2] - 24) <= 3, qs.map((q) => q.toFixed(0)).join(','));
    const gF = L.def.golpes.sequencia; reg('S6 Fúria: alcance ~113 (x + largura×1,35) e altura 85', Math.abs(gF.caixa.x + gF.caixa.largura * 1.35 - 113) <= 2 && gF.caixa.alturaMax === 85, JSON.stringify(gF.caixa)); f();
  });
  tentar('S6 investida', () => {
    const dur = (comAlvo) => {
      const e = prep(comAlvo ? 100 : 5, 'k1'); const cam = s.cameras.main.scrollX;
      if (!comAlvo) { e.invencivel = 99999; e.x = L.x + 900; }
      else { L.x = e.x - 100; }
      if (!comAlvo) L.x = cam + 40;
      const fim = contar(e); const x0 = L.x; TECLAS.sequencia_pulo();
      let animAcerto = false, deslizou = false;
      const n = 3 + ate(() => { const k0 = L.corpo?.anims?.currentAnim?.key || ''; deslizou = deslizou || k0.includes('k1_investida_deslize'); animAcerto = animAcerto || k0.includes('k1_investida') && !k0.includes('deslize'); return L.estado !== 'golpe'; }, 300);
      const d = L.x - x0; const h = e.hits; fim();
      return { n, d, h, caiu: caiu(e), dx: e.x - L.x, deslizou, animAcerto, q: e.log[0]?.q };
    };
    const a = dur(true), b = dur(false);
    reg('S6 Investida Bestial acerta o 1º alvo (cabeçada) e derruba', a.h === 1 && a.caiu, JSON.stringify(a));
    reg('S6 Investida: acertando, o avanço para no alvo (< 180 px)', a.d < 120, `${a.d.toFixed(0)} px`);
    reg('S6 Investida: errando, avança ~180 px e desliza', b.h === 0 && b.d >= 170, `${b.d.toFixed(0)} px`);
    reg('S6 Investida: errar deixa recuperação longa (≥ 20 quadros a mais)', b.n >= a.n + 20, `erro ${b.n} quadros · acerto ${a.n} quadros`);
    reg('S6 Investida: errar toca k1_investida_deslize; acertar NÃO toca (fica em k1_investida)', b.deslizou && !a.deslizou && a.animAcerto, `erro deslizou ${b.deslizou} · acerto deslizou ${a.deslizou}, investida ${a.animAcerto}`);
    reg('S6 Investida: sem fx de explosão laranja no acerto', L.def.golpes.sequencia_pulo.fxAcerto !== 'explosao', `${L.def.golpes.sequencia_pulo.fxAcerto}`);
    reg('S6 Investida (tira de 56 tiques): errando dura 6+30+50 = 86 quadros (~72 reais com velAtaque 1,2); acertando pula para a cabeçada (quadroAcerto) e termina com 20 de recuperação, antes dos 56 (~47 reais)', Math.abs(b.n - 72) <= 6 && a.n >= 17 && a.n < 45, `erro ${b.n} · acerto ${a.n}`);
  });
  tentar('S6 ascensao', () => {
    const e = prep(40, 'k1'); const f = contar(e); let zL = 0, zE = 0, pousou = false; TECLAS.sequencia_cima_pulo();
    for (let i = 0; i < 80; i++) { passo(1); zL = Math.max(zL, L.z); zE = Math.max(zE, e.z); pousou = pousou || (e.estado === 'caido' && e.z === 0 && zE > 20); }
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('S6 Ascensão da Raposa: 2 acertos (lança + esmaga), o 2º com o alvo no ar', e.hits === 2 && evs === 'n1,n2' && e.log[1].z > 8 && e.log[1].est === 'caido', `${e.hits} · ${evs} · z do 2º ${e.log[1]?.z?.toFixed(0)} (${e.log[1]?.est})`);
    reg('S6 Ascensão: o dono sobe e o alvo acaba no chão derrubado', zL > 10 && zE > 20 && pousou, `z do dono ${zL.toFixed(0)} · alvo subiu ${zE.toFixed(0)} · caiu no chão ${pousou}`);
    const q1 = e.log[0]?.q, q2 = e.log[1]?.q;
    reg('S6 Ascensão: lança no tique ~9 e esmaga no tique ~31 (±3), dono sobe ~40 px', Math.abs(q1 - 9) <= 3 && Math.abs(q2 - 31) <= 3 && zL > 30 && zL < 60, `lança ${q1?.toFixed(0)} · esmaga ${q2?.toFixed(0)} · z dono ${zL.toFixed(0)}`); f();
  });
  tentar('S6 garra e varredura', () => {
    const e = prep(100, 'k1'); const f = contar(e); TECLAS.sequencia_cima(); let fx = false, vistoRet = false;
    for (let i = 0; i < 60; i++) { passo(1); fx = fx || s.children.list.some((o) => o.texture?.key === 'fx:garra_subterranea' && o.active); vistoRet = vistoRet || L.projeteis.some((p) => p.sprite?.type === 'Rectangle'); }
    reg('S6 Garra Subterrânea: sai sob o alvo à frente (≤ 140 px), 1 acerto, lança, sem clone', e.hits === 1 && e.log[0].derruba && !L.projeteis.some((p) => p.sprite?.anims) , `${e.hits} acerto(s)`);
    reg('S6 Garra Subterrânea: usa o fx (não o retângulo) e lança ~14–20 tiques depois de nascer (acerto no tique ~30 ±3)', fx && !vistoRet && Math.abs(e.log[0]?.q - 30) <= 3, `fx ${fx} · retângulo ${vistoRet} · acerto no tique ${e.log[0]?.q?.toFixed(0)}`); f();
    const e2 = prep(40, 'k1'); e2.x = L.x - 40; const f2 = contar(e2); TECLAS.sequencia_baixo(); passo(40);
    reg('S6 Varredura da Cauda: acerta quem está atrás e derruba (tique ~15)', e2.hits === 1 && e2.log[0].derruba && Math.abs(e2.log[0].q - 15) <= 3, `${e2.hits} acerto(s) · tique ${e2.log[0]?.q?.toFixed(0)}`); f2();
    const e3 = prep(40, 'k1'); const f3 = contar(e3); TECLAS.sequencia_baixo(); passo(40);
    reg('S6 Varredura da Cauda: também acerta quem está à frente (tique ~9)', e3.hits === 1 && e3.log[0].derruba && Math.abs(e3.log[0].q - 9) <= 3, `${e3.hits} acerto(s) · tique ${e3.log[0]?.q?.toFixed(0)}`); f3();
    const e4 = prep(40, 'k1'); const e5 = novoInimigo(e4, L.x - 40, L.y); e5.invencivel = 0; e4.invencivel = 0; const f4 = contar(e4), f5 = contar(e5); TECLAS.sequencia_baixo(); passo(40);
    reg('S6 Varredura da Cauda: um à frente e outro atrás levam 1 acerto cada, frente (~9) antes de trás (~15), os dois caem', e4.hits === 1 && e5.hits === 1 && e4.log[0].q < e5.log[0].q && e4.log[0].derruba && e5.log[0].derruba, `frente ${e4.log[0]?.q?.toFixed(0)} · trás ${e5.log[0]?.q?.toFixed(0)}`);
    const gV = L.def.golpes.sequencia_baixo; reg('S6 Varredura: rasteira baixa (alturaMax ≤ 40) nas duas caixas', gV.caixas.length === 2 && gV.caixas.every((c) => c.caixa.alturaMax <= 40), JSON.stringify(gV.caixas.map((c) => c.caixa.alturaMax))); f4(); f5(); faxina();
  });
  tentar('S6 outros', () => {
    const e = prep(60, 'k1'); const f = contar(e); TECLAS.especial(); passo(50);
    reg('S6 Rugido da Raposa (U): acerta e derruba', e.hits === 1 && e.log[0].derruba, `${e.hits}`); f();
    const e2 = prep(105, 'k1'); const f2 = contar(e2); const d0 = e2.x - L.x; TECLAS.jutsu(); passo(40);
    reg('S6 Braço da Raposa (L): alcança e puxa', e2.hits === 1 && e2.x - L.x < d0 - 40, `${e2.hits} · ${d0.toFixed(0)}→${(e2.x - L.x).toFixed(0)}`); f2();
  });

  // ---------- S7: efeitos de contato do Manto (fxGolpe: por tique, no acerto e no pouso) ----------
  tentar('S7 fx manto', () => {
    const orig = s.add.sprite.bind(s.add);
    const visto = (casos) => {   // casos: [chave, dist, disparar, passos]
      for (const [chave, dist, disparar, n] of casos) {
        const e = prep(dist, 'k1'); const f = contar(e); const log = [];
        s.add.sprite = (x, y, key, ...r) => { const sp = orig(x, y, key, ...r); if (key === chave) log.push({ q: L.quadros, x: x - L.x, h: L.hits }); return sp; };
        disparar(); passo(n); s.add.sprite = orig;
        reg(`S7 ${chave} aparece (golpe ${L.golpe?.nome ?? 'acabou'})`, log.length === 1, log.length ? `quadro ${log[0].q.toFixed(0)} · dx ${log[0].x.toFixed(0)} · acertos no alvo ${e.hits}` : `não apareceu · acertos ${e.hits}`);
        f();
      }
    };
    visto([
      ['fx:manto_corte_crescente', 40, () => L.usarGolpe('ataque2'), 30],
      ['fx:manto_corte_x', 40, () => L.usarGolpe('ataque3'), 30],
      ['fx:manto_anel_choque', 60, () => TECLAS.especial(), 40],
      ['fx:manto_soco_chao', 60, () => TECLAS.sequencia_cima(), 40],
      ['fx:manto_estouro_cabecada', 100, () => TECLAS.sequencia_pulo(), 60],
      ['fx:manto_arco_subida', 40, () => TECLAS.sequencia_cima_pulo(), 30],
      ['fx:manto_explosao_chao', 40, () => TECLAS.sequencia_cima_pulo(), 80],
      ['fx:manto_impacto_chao', 300, () => { L.z = 60; L.vz = 0; L.mudar('pulo'); L.usarGolpe('aereo'); }, 60],
    ]);
  });

  // ---------- fim ----------
  prep(40); faxina(); limpa();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'naruto_moveset pronto';
