// Teste do Lote 21 (moveset do Kakashi Shippuden conforme o design 4.6) — docs/SPEC_kakashi_moveset.md §6.
// Uso: await fetch('/tools/testes/kakashi_moveset.js').then(r=>r.text()).then(eval); await testarKakashi()
// Devolve { total, passaram, falhas, tudo, erros } (como as outras baterias). Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots (nome, cooldown, custo, disparo por tecla, golpes antigos fora), Raijū Tsuiga (lobo que curva + controle negativo sem `persegue`), Gōkakyū (queimadura, cópia
// do Sasuke), Suiryūdan (2 alvos molhados, depois raio ×1,25), Raiden (3 acertos, cabo, alvo além), Shinjū Zanshu (enterrado 4 s, imune 6 s, chefe sobe), Raiton Kage Bunshin
// (recuo, invencível, explosão `:ce`, clone fora das listas), Ninken (4 alvos amarrados, 5º fora, chefe lentidão), Raikiri (carga, defesa quebrada, paralisia), Sharingan e Mangekyō
// (comando I+O, dreno com regeneração zerada, 45/30 s, desliga com I+O, buffs, janela de defesa), Cópia (defesa precisa + I+L, vetos) e Kamui (puxa, 6 acertos, engole comum,
// chefe só dano, absorve projétil e objeto, desliga o Mangekyō, limparCombate e morte).
window.testarKakashi = async function (id = 'kakashi', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'kakashi_moveset');   // o Kakashi não tem tiras: espera o Boot inteiro (usa as animações do Naruto como sinal)
  const restaurarSave = NCT.guardarSave();
  try {
  const g = NC.game; let t = performance.now();
  let fr = 0;   // quadros simulados (para medir intervalos entre eventos)
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; fr++; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  const { Projetil } = await import('/src/combat/Projetil.js');
  const { novoEvento } = await import('/src/combat/Acertos.js');
  const { iniciarKamui, iniciarNinken, criarCloneExplosivo, desenharCabo } = await import('/src/combat/TecnicasKakashi.js');
  const { bus, EV } = await import('/src/core/EventBus.js');
  const { PROF } = await import('/src/core/constantes.js');
  const { golpeCopiavel } = await import('/src/combat/TecnicasKakashi.js');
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
  const afastar = (e0) => { for (const o of s.inimigos) if (o !== e0 && !extras.includes(o)) { o.x = L.x + 3000; } };   // os outros inimigos longe: o "mais próximo" é sempre o do teste
  let kaw = false;   // Kawarimi do Kakashi desligado por padrão (recarga enorme); os testes de defesa precisa ligam
  const regenOrig = L.defBase.atributos.regenChakra;
  const prep = (dist = 40, xL = 70) => {
    soltar(); passo(80); faxina();
    L.modos.encerrarTudo(true); L.modos.recargas.clear(); L.modos.usados.clear();
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; L.copia = null;
    L.defBase.atributos.regenChakra = regenOrig; L.def = L.defBase; L.recalcularDef(); L.marcas?.clear(); L.enterradoOn = false;
    C.cmd = null; C.buffer.length = 0; C.qChakra = -999;
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = kaw ? 0 : 9999; L.contraRecarga = 0; L.golpe = null; L.vxGolpe = 0; L.z = 0; L.vz = 0;
    L.status.limpar(); L.status.imune.clear(); L.status.imuneControle = 0; if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0];
    delete e.receberGolpe; e.chefe = false; e.engolido = false; e.status.limpar(); e.status.imune.clear(); e.status.imuneControle = 0; e.firmezaAte = 0; e.stunHist = []; e.cadeiaIni = null; e.cadeiaFim = 0; e.marcas?.clear();
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
    e.projeteis.forEach((p) => p.destruir()); e.projeteis = [];
    protegerOutros(e);
    const cam = s.cameras.main.scrollX;
    L.x = cam + xL; L.y = Math.min(Math.max(e.y, s.chao.yMin + 30), s.chao.yMax - 30); e.x = L.x + dist; e.y = L.y; L.olhar = 1; e.olhar = -1;
    afastar(e);
    passo(3); return e;
  };
  const novoInimigo = (base, x, y) => {
    const e = new Lutador(s, Dados.personagem(s, base.id), { x, y, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; s.inimigos.push(e); extras.push(e); passo(1); return e;
  };
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.defs = []; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const r = o(a, gg); if (r && r !== 'kawarimi' && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, est, derruba: !!gg.derruba, dano: gg.dano, q: L.quadros, f: fr, st: (gg.status || []).map((x) => x.tipo).join(), def: !!e.ultimaDefesa }); e.defs.push(!!e.ultimaDefesa); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);
  const fim = (e) => e.vidaMax - e.vida;
  const calma = () => { L.golpe = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; if (L.estado !== 'parado') L.mudar('parado'); L.z = 0; L.vz = 0; L.vxGolpe = 0; };
  const ent = (cls) => L.projeteis.filter((p) => p[cls] && p.vivo);
  const dicas = []; const ouvirDica = (d) => dicas.push(d.texto); bus.on(EV.DICA, ouvirDica);
  const kos = []; const ouvirKo = (d) => kos.push(d.id); bus.on(EV.KO, ouvirKo);
  const noChao = (y) => Math.min(Math.max(y, s.chao.yMin), s.chao.yMax);
  const levantado = (e) => e.estado === 'parado' && e.invencivel <= 0 && e.z === 0;

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.6 (nome, cooldown em s, custo de chakra) por slot
  const NORMAL = {
    especial: ['Raijū Tsuiga', 5, 50], jutsu: ['Katon: Gōkakyū', 4, 25], sequencia: ['Suiton: Suiryūdan', 6, 35],
    sequencia_cima: ['Raiden', 4, 25], sequencia_baixo: ['Shinjū Zanshu', 6, 30], sequencia_pulo: ['Raiton Kage Bunshin', 3, 25],
    sequencia_cima_pulo: ['Ninken', 7, 40], sequencia_baixo_pulo: ['Raikiri', 7, 45],
  };
  const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); soltar(); };
  const ligarSharingan = () => { abrir(); passo(26); soltar(); passo(2); };            // I+O sem passos: dispara o exato depois da janela de 20 quadros
  const ligarMangekyo = () => { abrir(); tecla('baixo'); passo(2); };                  // I+O, baixo
  const comandoKamui = () => { abrir(); tecla('esquerda'); tecla('direita'); tecla('jutsu'); };
  const raio = (p) => p.golpe.elemento === 'raio';

  // ---------- KK1: os 8 slots ----------
  tentar('KK1 slots', () => {
    const a = L.defBase.atributos;
    reg('KK1 atributos: vida 1200, ataque 118, defesa 30, velocidade 110, chakra 130, regenChakra 5', a.vida === 1200 && a.ataque === 118 && a.defesa === 30 && a.velocidade === 110 && a.chakra === 130 && a.regenChakra === 5, JSON.stringify(a));
    for (const [slot, [nome, cd, custo]] of Object.entries(NORMAL)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`KK1 ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`KK1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`KK1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      calma();
    }
    prep(40);
    const nomes = Object.values(L.def.golpes).map((x) => x.nome);
    reg('KK1 os golpes antigos ("Mil Anos de Dor", "Corte Relâmpago") sumiram', !nomes.includes('Mil Anos de Dor') && !nomes.includes('Corte Relâmpago') && L.def.golpes.especial.dano !== 240, nomes.join());
    const temArte = (anim) => !!anim && L.scene.anims.exists(L.ak(anim));   // tira própria de verdade (sem o substituto FALLBACK_ANIM)
    const sem0 = Object.keys(NORMAL).filter((sl) => !L.def.golpes[sl].provisorio && !temArte(L.def.golpes[sl].anim || sl));   // arte OU provisório
    reg('KK1 todos os golpes novos têm arte própria ou estão marcados "provisorio"', sem0.length === 0, sem0.join());
    const comProv = Object.keys(NORMAL).filter((sl) => L.def.golpes[sl].provisorio && temArte(L.def.golpes[sl].anim || sl));
    reg('KK1 golpe com tira própria não leva mais "provisorio"', comProv.length === 0, comProv.join());
    // tempos × tira: duração (quadros ÷ fps × 60 + segurar) e o quadro em que o golpe sai visualmente
    const tira = (anim) => { const a = L.defBase.animacoes?.[anim]; if (!a) return null; const ini = []; let t = 0; a.quadros.forEach((_, i) => { ini.push(t); t += 60 / a.fps + ((a.segurar?.[i] || 0) * 0.06); }); return { total: t, ini }; };
    const SAIDA = { especial: [4, 4], jutsu: [7, 7], sequencia: [8, 8], sequencia_cima: [1, 1], sequencia_baixo: [4, 5], sequencia_pulo: [0, 3], sequencia_cima_pulo: [1, 1] };   // [primeiro, último] quadro da tira em que o golpe sai (a garra do Shinjū conta inicio + clones.acertoEm)
    for (const [sl, [qa, qb]] of Object.entries(SAIDA)) {
      const gd = L.def.golpes[sl], tr = tira(gd.anim || sl); if (!tr) { reg(`KK1 ${sl}: tira ${gd.anim} existe no JSON do personagem`, false, gd.anim); continue; }
      const dur = gd.inicio + gd.ativo + gd.recuperacao, sai = gd.inicio + (gd.clones?.acertoEm || 0);
      reg(`KK1 ${sl}: inicio + ativo + recuperacao (${dur}) ≈ duração da tira (${tr.total.toFixed(1)}), ±3`, Math.abs(dur - tr.total) <= 3, `${dur} vs ${tr.total.toFixed(1)}`);
      reg(`KK1 ${sl}: o golpe sai (quadro ${sai}) entre os quadros ${qa} e ${qb} da tira (${tr.ini[qa].toFixed(1)}..${(tr.ini[qb + 1] ?? tr.total).toFixed(1)}), ±3`, sai >= tr.ini[qa] - 3 && sai <= (tr.ini[qb + 1] ?? tr.total) + 3, `${sai}`);
    }
    const trR = tira('raiden'), gR = L.def.golpes.sequencia_cima;
    reg('KK1 Raiden: a corrida (inicio → inicio + ativo) começa depois do agachar (quadro 1 da tira) e termina antes do fim da tira (a tira nova de 8 quadros ajusta isto)', gR.inicio >= trR.ini[1] - 3 && gR.inicio + gR.ativo <= trR.total + 1, `${gR.inicio}..${gR.inicio + gR.ativo} · tira ${trR.ini[1].toFixed(1)}..${trR.total.toFixed(1)}`);
    const kk = L.def.secretos.kamui.golpes.kamui, trK = tira('kamui');
    reg('KK1 Kamui: tem tira própria (sem "provisorio"), o vórtice abre com a mão no olho (quadro 2) e a tira cabe no golpe (120; igual vale, 2026-12-07)', temArte('kamui') && !kk.provisorio && !L.def.secretos.kamui.provisorio && Math.abs(kk.inicio - trK.ini[2]) <= 3 && trK.total <= kk.inicio + kk.ativo + kk.recuperacao + 1, `${kk.inicio} vs ${trK.ini[2].toFixed(1)} · tira ${trK.total.toFixed(1)}`);
    const gB = L.def.golpes.sequencia_baixo_pulo, trB = tira('raikiri');
    reg('KK1 Raikiri: ativo + recuperacao (' + (gB.ativo + gB.recuperacao) + ') ≈ o que a tira dá à estocada (quadro 5 segurado: ' + (trB.total - trB.ini[5]).toFixed(1) + '), ±3, com os 2 acertos dentro do ativo', Math.abs(gB.ativo + gB.recuperacao - (trB.total - trB.ini[5])) <= 3 && gB.acertos === 2 && gB.ativo > gB.intervaloAcerto, `${gB.ativo}+${gB.recuperacao} vs ${(trB.total - trB.ini[5]).toFixed(1)}`);
    reg('KK1 Raikiri: a carga toca a tira própria `raikiri_carga` (campo `carga.anim`) e volta ao quadro 4 da `raikiri`', gB.carga.anim === 'raikiri_carga' && gB.carga.retoma === 4 && temArte('raikiri_carga') && L.defBase.animacoes.raikiri_carga.repetir === true, JSON.stringify(gB.carga));
    reg('KK1 Raikiri: tem tira própria (sem "provisorio"); a estocada começa no `inicio` (quadro 5 da tira) e a mão da corrida (ponto) está à frente do corpo', temArte('raikiri') && temArte('raikiri_correr') && !gB.provisorio && Math.abs(gB.inicio - trB.ini[5]) <= 3 && gB.corrida.ponto[0] >= 40, `${gB.inicio} vs ${trB.ini[5].toFixed(1)} · ponto ${gB.corrida.ponto}`);
    reg('KK1 a ficha herda genin (ataque1..3 do modelo continuam) e há 2 amplificações, 1 secreto e a passiva Ninja Copiador', !!L.def.golpes.ataque1 && !!L.def.golpes.ataque3 && Object.keys(L.def.amplificacoes).join() === 'sharingan,mangekyo' && Object.keys(L.def.secretos).join() === 'kamui' && L.defBase.passiva?.nome === 'Ninja Copiador' && L.defBase.passiva.copia.acrescimoCusto === 0.2, `${Object.keys(L.def.golpes)}`);
    const todos = [L.def.golpes.especial, L.def.golpes.sequencia_cima, L.def.golpes.sequencia_pulo, L.def.golpes.sequencia_baixo_pulo];
    reg('KK1 todo golpe de raio leva `elemento: "raio"` (Raijū, Raiden, Raiton Kage Bunshin, Raikiri)', todos.every((x) => x.elemento === 'raio'), todos.map((x) => x.elemento));
  });

  // ---------- KK2: Raijū Tsuiga ----------
  tentar('KK2 raiju', () => {
    const gd = L.def.golpes.especial, pj = gd.projetil;
    reg('KK2 Raijū: JSON lobo, velocidade 300, alcance 420, raio 12, persegue 240°/s (busca 320, atraso 6), raio, dano 55, derruba, paralisia 1 s', pj.forma === 'lobo' && pj.velocidade === 300 && pj.alcance === 420 && pj.raio === 12 && pj.persegue.giro === 240 && pj.persegue.alcanceBusca === 320 && pj.persegue.atraso === 6 && gd.elemento === 'raio' && gd.dano === 55 && gd.derruba === true && gd.status[0].tipo === 'paralisia' && gd.status[0].duracao === 1, JSON.stringify(pj));
    // controle negativo: o MESMO projétil sem `persegue` erra o alvo deslocado em profundidade
    const e = prep(200); const sy = e.y + 40 <= s.chao.yMax ? 1 : -1; e.y = noChao(L.y + 40 * sy); const dy = e.y - L.y;
    const f = contar(e);
    const sem = JSON.parse(JSON.stringify(gd)); delete sem.projetil.persegue; sem.nome = 'especial_sem_persegue';
    const pc = new Projetil(L, { ...sem, evento: novoEvento() }, { x: L.x + 18, y: L.y, z: 30, vx: 300, vy: 0 }); L.projeteis.push(pc);
    passo(120);
    reg('KK2 Raijū (controle negativo): sem `persegue` o projétil passa reto e ERRA o alvo deslocado ' + dy.toFixed(0) + ' px em profundidade', Math.abs(dy) >= 30 && e.hits === 0 && !pc.vivo, `dy ${dy.toFixed(0)} · acertos ${e.hits}`);
    let vyMax = 0, formaOk = false, caiuVisto = false;
    TECLAS.especial();
    for (let i = 0; i < 120; i++) { passo(1); caiuVisto = caiuVisto || caiu(e); const p = L.projeteis.find((x) => x.forma === 'lobo' && x.vivo); if (p) { vyMax = Math.max(vyMax, Math.abs(p.vy)); formaOk = formaOk || (p.graf === true && !!p.obj) || (!p.graf && p.obj?.texture?.key === 'fx:lobo_raio'); } }
    reg('KK2 Raijū: o lobo CURVA (velocidade em profundidade > 40 px/s) e acerta o mesmo alvo deslocado em profundidade (dano 55, derruba, evento do golpe)', e.hits === 1 && vyMax > 40 && e.log[0].dano === 55 && e.log[0].derruba && caiuVisto, `acertos ${e.hits} · vy máx ${vyMax.toFixed(0)} · caiu ${caiuVisto}`);
    reg('KK2 Raijū: o lobo é desenhado (forma "lobo": folha fx:lobo_raio, ou Graphics em código se faltar; detalhes em KK16)', formaOk, `${formaOk}`);
    reg('KK2 Raijū: o acerto carrega a paralisia 1 s no golpe, mas quem cai não fica preso (só pega em quem não cai)', e.log[0].st === 'paralisia' && !e.status.tem('paralisia'), `${e.log[0].st} · ${e.status.lista().map((x) => x.tipo)}`);
    f();
    const lg = prep(560); const fl = contar(lg); TECLAS.especial(); passo(120);
    reg('KK2 Raijū: alvo além do alcance (560 px, alcance 420) não é atingido', lg.hits === 0, `${lg.hits}`);
    fl();
    const b = prep(200); b.y = noChao(L.y + 40 * sy); b.chefe = true; const fb = contar(b); TECLAS.especial(); passo(120);
    reg('KK2 Raijū contra chefe: a paralisia vira lentidão (e o lobo curvou até ele)', b.hits === 1 && b.status.tem('lentidao') && !b.status.tem('paralisia'), `${b.hits} · ${b.status.lista().map((x) => x.tipo)}`);
    b.chefe = false; fb();
    // sem alvo vivo o projétil segue reto (não vira para trás nem para o lado)
    const v = prep(700); TECLAS.especial(); let vyV = 0; for (let i = 0; i < 40; i++) { passo(1); const p = L.projeteis.find((x) => x.forma === 'lobo'); if (p) vyV = Math.max(vyV, Math.abs(p.vy)); }
    reg('KK2 Raijū: sem inimigo ao alcance de busca o lobo segue reto (vy = 0)', vyV === 0, `${vyV}`);
  });

  // ---------- KK3: Katon Gōkakyū ----------
  tentar('KK3 gokakyu', () => {
    const e = prep(110); const f = contar(e); const viz = novoInimigo(e, e.x + 40, e.y); const fv = contar(viz); let fxExp = 0; TECLAS.jutsu(); for (let i = 0; i < 90; i++) { passo(1); fxExp = Math.max(fxExp, s.children.list.filter((o) => o.active && o.texture?.key === 'fx:explosao_fogo').length); }
    reg('KK3 Gōkakyū: a bola de fogo acerta (dano 45) e o alvo fica com queimadura', e.hits >= 1 && e.log[0].dano === 45 && e.status.tem('queimadura'), `${e.hits} · ${e.status.lista().map((x) => x.tipo)}`);
    reg('KK3 Gōkakyū gigante: a bola explode (área raio 64, centro 40 px à frente da bola): o vizinho 40 px atrás do alvo leva o sub-evento x (dano 20, derruba); o alvo atingido em cheio leva só a bola (já caído); toca UMA fx:explosao_fogo no lugar da fx:explosao', e.hits === 1 && viz.hits === 1 && viz.log[0].ev.endsWith(':x') && viz.log[0].dano === 20 && viz.log[0].derruba && fxExp === 1, `alvo ${e.hits} · vizinho ${viz.log.map((x) => x.ev.split(':').pop() + '/' + x.dano)} · fx ${fxExp}`); fv();
    f(); faxina();
    const sas = Dados.personagem(s, 'sasuke').golpes.jutsu, kak = L.def.golpes.jutsu;
    reg('KK3 Gōkakyū: é a cópia do jutsu do Sasuke (mesmo projétil, queimadura e efeito), só com bola gigante (raio 40, altura 50), explosão e dano 45 · custo 25 · recarga 4', JSON.stringify({ ...kak.projetil, saidaX: undefined, visual: undefined, raio: undefined, altura: undefined }) === JSON.stringify({ ...sas.projetil, visual: undefined, raio: undefined, altura: undefined }) && kak.projetil.saidaX === 40 && kak.projetil.raio === 40 && kak.projetil.altura === 50 && kak.explode?.fx === 'fx:explosao_fogo' && JSON.stringify(kak.status) === JSON.stringify(sas.status) && kak.efeito === sas.efeito && kak.dano === 45 && kak.custoChakra === 25 && kak.cooldown === 4, JSON.stringify(kak.projetil));
  });

  // ---------- KK4: Suiton Suiryūdan (+ molhado × raio) ----------
  tentar('KK4 suiryudan', () => {
    const a = prep(110); const fa = contar(a); const b = novoInimigo(a, L.x + 190, L.y); const fb = contar(b); const c = novoInimigo(a, L.x + 480, L.y); const fc = contar(c);
    let formaOk = false; TECLAS.sequencia(); for (let i = 0; i < 90; i++) { passo(1); formaOk = formaOk || L.projeteis.some((p) => p.forma === 'dragao_agua' && p.obj && (p.graf || p.obj.texture?.key === 'fx:dragao_agua')); }
    reg('KK4 Suiryūdan: 2 alvos alinhados (110 e 190 px) caem, cada um com 1 acerto (dano 50, atravessa) e ficam `molhado`; o 3º além do alcance (480) não', a.hits === 1 && b.hits === 1 && c.hits === 0 && caiu(a) && caiu(b) && a.status.tem('molhado') && b.status.tem('molhado') && a.log[0].dano === 50, `${a.hits}/${b.hits}/${c.hits} · ${a.estado}/${b.estado} · molhado ${a.status.tem('molhado')}/${b.status.tem('molhado')}`);
    reg('KK4 Suiryūdan: o dragão d\'água é desenhado (folha fx:dragao_agua, ou código se faltar; detalhes em KK16)', formaOk, `${formaOk}`);
    fc(); c.x = L.x + 3000;
    // molhado × raio: o Raijū num alvo molhado leva 1,25× o de um alvo seco (dois disparos reais, um por alvo)
    a.x = L.x + 3000; b.x = L.x + 3000;
    const molhado = a.status.tem('molhado'); const seco = novoInimigo(a, L.x + 3000, L.y); const fs = contar(seco);
    // a (molhado, levantado) fica à frente; b fica longe
    ate(() => levantado(a) && a.status.tem('molhado'), 300);
    const molhadoPronto = levantado(a) && a.status.tem('molhado');
    a.x = L.x + 150; a.y = L.y; a.olhar = -1; fa(); const fa2 = contar(a); a.vida = a.vidaMax;
    L.modos.recargas.clear(); L.chakra = L.chakraMax; calma(); TECLAS.especial(); passo(60);
    const dMolhado = fim(a);
    a.x = L.x + 3000; seco.x = L.x + 150; seco.y = L.y; seco.olhar = -1;
    L.modos.recargas.clear(); L.chakra = L.chakraMax; calma(); TECLAS.especial(); passo(60);
    const dSeco = fim(seco);
    reg('KK4 molhado × raio: o Raijū num alvo molhado (levantado) leva 1,25× o de um alvo seco (' + dMolhado + ' vs ' + dSeco + ')', molhado && molhadoPronto && a.hits === 1 && seco.hits === 1 && dSeco > 0 && Math.abs(dMolhado / dSeco - 1.25) <= 0.04, `${dMolhado}/${dSeco} = ${(dMolhado / dSeco).toFixed(3)} · levantado ${molhadoPronto}`);
    fa2(); fs(); fb(); faxina();
    const j = L.def.golpes.sequencia.projetil;
    reg('KK4 Suiryūdan: JSON dragao_agua, velocidade 360, alcance 320, raio 22, profundidade 30, atravessa; derruba; molhado 5 s; recarga 6 · custo 35', j.forma === 'dragao_agua' && j.velocidade === 360 && j.alcance === 320 && j.raio === 22 && j.profundidade === 30 && j.atravessa === true && L.def.golpes.sequencia.derruba === true && L.def.golpes.sequencia.status[0].tipo === 'molhado' && L.def.golpes.sequencia.status[0].duracao === 5, JSON.stringify(j));
  });

  // ---------- KK5: Raiden (cruzamento: o dono corre 140 px, o clone corre 140 ao contrário, o cabo liga as mãos e acerta quem cruza) ----------
  tentar('KK5 raiden', () => {
    const dyF = (e0) => (e0.y + 60 <= s.chao.yMax ? 60 : -60);
    const e = prep(70); const f = contar(e);                                   // entre os dois (no meio do trajeto)
    const atras = novoInimigo(e, L.x - 50, L.y); const fat = contar(atras);   // atrás do Kakashi (fora da faixa)
    const fora = novoInimigo(e, L.x + 70, e.y + dyF(e)); const ffo = contar(fora);   // na faixa em x mas com y distante
    const D = L.def.golpes.sequencia_cima.avanco, [, hiI] = L.limitesX(), Dv = Math.max(60, Math.min(D, Math.round(hiI - L.x)));   // distância efetiva (espaço livre à frente)
    const alem = novoInimigo(e, L.x + Dv + 90, L.y); const fal = contar(alem);   // além da faixa final
    const x0 = L.x; TECLAS.sequencia_cima();
    let caiuV = false, cz = null, aj = false, cabo = false, xCloneIni = null, xCloneFim = null, xKFim = x0, cruzou = 0, antes = null, tirou = false, caboLimpo = false;
    for (let i = 0; i < 70; i++) {
      passo(1); caiuV = caiuV || caiu(e); cz = ent('cruzamento')[0] || cz; const c1 = ent('cruzamento')[0];
      if (c1) { aj = true; if (xCloneIni === null) xCloneIni = c1.x; xCloneFim = c1.x; xKFim = L.x; const sg = Math.sign((L.x - c1.x) * L.olhar); if (antes !== null && sg !== antes && sg !== 0) cruzou++; if (sg !== 0) antes = sg; }
      cabo = cabo || (!!L.caboSpr?.active && L.caboSpr.visible) || (!!L.caboGr && L.caboGr.commandBuffer.length > 0);
    }
    passo(20); caboLimpo = !L.caboSpr && !(L.caboMais || []).length && (!L.caboGr || L.caboGr.commandBuffer.length === 0);
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('KK5 Raiden: o inimigo entre os dois (70 px) leva EXATAMENTE 1 acerto (sub-evento c1), dano 54 (3 × 18), derruba, e cai', e.hits === 1 && evs === 'c1' && e.log[0].dano === 54 && e.log[0].derruba && caiuV, `${e.hits} · ${evs} · ${e.log[0]?.dano} · caiu ${caiuV}`);
    reg('KK5 Raiden (controles negativos): quem está atrás do Kakashi (−50 px), na faixa mas com y distante (60 px) ou além do trajeto (D + 90 px) leva 0 acertos', atras.hits === 0 && fora.hits === 0 && alem.hits === 0, `${atras.hits}/${fora.hits}/${alem.hits}`);
    reg('KK5 Raiden: o Kakashi anda ~D px para a frente e o clone ~D px no sentido OPOSTO (nasce a D px à frente, D = avanço limitado ao espaço livre: ' + Dv + '); eles se cruzam uma vez', aj && Math.abs(xKFim - x0 - Dv) <= 6 && Math.abs(xCloneIni - (x0 + Dv)) <= 8 && Math.abs((xCloneIni - xCloneFim) - Dv) <= 8 && cruzou === 1, `K ${(xKFim - x0).toFixed(0)} · clone nasce em +${(xCloneIni - x0).toFixed(0)} e anda ${(xCloneIni - xCloneFim).toFixed(0)} · cruzamentos ${cruzou}`);
    reg('KK5 Raiden: o cabo (fx:cabo_raio) existe durante a corrida e some no fim; o clone e a entidade somem (fumaça), nada sobra', cabo && caboLimpo && ent('cruzamento').length === 0 && !!cz && !cz.vivo && cz.sprite === null, `cabo ${cabo} · limpo ${caboLimpo}`);
    f(); fat(); ffo(); fal(); faxina();
    const gd = L.def.golpes.sequencia_cima;
    reg('KK5 Raiden: JSON avanço 300 exato (ativo 35), cruzamento (profundidade 24, margem 28), cabo, sem caixa/ajudante; raio; derruba; dano 18 × 3; recarga 4 · custo 25', gd.avanco === 300 && gd.ativo === 35 && gd.avancoExato === true && gd.cruzamento.profundidade === 24 && !!gd.cabo && !gd.caixa && !gd.ajudante && gd.elemento === 'raio' && gd.derruba === true && gd.dano === 18 && gd.acertos === 3 && gd.cooldown === 4 && gd.custoChakra === 25, JSON.stringify(gd.cruzamento));
    // dois inimigos entre os dois: cada um leva 1 só; o 2º está na faixa de passagem do clone
    const a = prep(30); const fa = contar(a); const b = novoInimigo(a, L.x + 110, L.y); const fb = contar(b); TECLAS.sequencia_cima(); passo(60);
    reg('KK5 Raiden: dois inimigos na faixa (30 e 110 px) levam 1 acerto cada, nunca 2', a.hits === 1 && b.hits === 1, `${a.hits}/${b.hits}`);
    fa(); fb(); faxina();
    // perto da borda direita (80 px livres): o clone nasce dentro da tela e o Kakashi corre a mesma distância encurtada
    const eb = prep(40); const fbb = contar(eb); const [, hiB] = L.limitesX(); L.x = hiB - 80; eb.x = L.x + 40; const xb0 = L.x;
    TECLAS.sequencia_cima(); let cIni = null, cFim = null, kFim = xb0;
    for (let i = 0; i < 70; i++) { passo(1); const c = ent('cruzamento')[0]; if (c) { if (cIni === null) cIni = c.x; cFim = c.x; kFim = L.x; } }
    reg('KK5 Raiden perto da borda (80 px livres): o clone nasce a ≤ 82 px (dentro da tela), o Kakashi e o clone percorrem a mesma distância (±8) e o inimigo no meio leva 1 acerto', cIni !== null && cIni - xb0 >= 58 && cIni - xb0 <= 82 && Math.abs((kFim - xb0) - (cIni - cFim)) <= 8 && eb.hits === 1, `nasce +${cIni === null ? '-' : (cIni - xb0).toFixed(0)} · K ${(kFim - xb0).toFixed(0)} · clone ${cIni === null ? '-' : (cIni - cFim).toFixed(0)} · acertos ${eb.hits}`);
    fbb(); faxina();
  });

  // ---------- KK6: Shinjū Zanshu ----------
  tentar('KK6 shinju', () => {
    const e = prep(120); const f = contar(e);
    TECLAS.sequencia_baixo(); let golpeEra = null, preso = false;
    e.usarGolpe('ataque1'); e.quadros = 0;   // o alvo está no meio de um golpe quando a garra o pega
    const n0 = ate(() => { if (e.estado === 'golpe') e.quadros = 0; return e.hits >= 1; }, 60);
    golpeEra = e.golpe; preso = e.estado === 'preso';
    reg('KK6 Shinjū: o alvo comum à frente (120 px) leva dano 35, fica `enterrado`, em estado `preso`, e o golpe que fazia é cancelado', e.hits === 1 && e.log[0].dano === 35 && e.status.tem('enterrado') && preso && golpeEra === null && e.log[0].est === 'golpe', `${e.hits} · ${e.estado} · golpe ${golpeEra?.nome} · ${e.log[0]?.est}`);
    const x0 = e.x, hp0 = fim(e); e.atacar(); e.mover(1, 0, false, 0.016); passo(20);
    reg('KK6 Shinjū: enterrado ele não age (atacar/andar não fazem nada) e não é arrastado', e.estado === 'preso' && e.golpe === null && e.x === x0, `${e.estado} · x ${e.x - x0}`);
    const crop = e.temSprite ? e.corpo.isCropped : e.corpo.alpha < 1;
    reg('KK6 Shinjū: o corpo afunda até a cintura (recorte/alfa) e há um monte de terra no pé', crop && !!e.terraGr && e.enterradoOn, `recorte ${crop} · terra ${!!e.terraGr}`);
    const n1 = ate(() => !e.status.tem('enterrado'), 400) + 20;
    reg('KK6 Shinjū: dura 4 s (240 quadros) — medido desde o acerto até o status acabar', n1 >= 236 && n1 <= 246, `${n1} quadros`);
    passo(3);
    const sai = e.temSprite ? !e.corpo.isCropped : e.corpo.alpha === 1;
    reg('KK6 Shinjū: ao acabar o corpo volta ao normal (sem recorte, terra some) e o alvo sai do `preso`', sai && !e.terraGr && !e.enterradoOn && e.estado !== 'preso', `${sai} · ${e.estado}`);
    reg('KK6 Shinjū: imune por 6 s depois (imunidade `enterrado` ≥ 5,8 s no fim do status)', (e.status.imune.get('enterrado') || 0) >= 5.8 * 60, `${e.status.imune.get('enterrado')}`);
    // novo golpe logo depois: leva o dano mas NÃO fica enterrado; passados os 6 s, enterra de novo
    L.modos.recargas.clear(); L.chakra = L.chakraMax; calma(); e.golpe = null; e.invencivel = 0; if (e.estado !== 'parado') e.mudar('parado'); e.x = L.x + 120; e.y = L.y;
    TECLAS.sequencia_baixo(); passo(40);
    reg('KK6 Shinjū: dentro dos 6 s de imunidade o 2º golpe acerta mas o alvo NÃO fica enterrado', e.hits === 2 && !e.status.tem('enterrado'), `${e.hits} · ${e.status.tem('enterrado')}`);
    passo(380);
    L.modos.recargas.clear(); L.chakra = L.chakraMax; calma(); e.golpe = null; e.invencivel = 0; if (e.estado !== 'parado') e.mudar('parado'); e.x = L.x + 120; e.y = L.y;
    TECLAS.sequencia_baixo(); passo(40);
    reg('KK6 Shinjū: passados os 6 s ele enterra de novo', e.hits === 3 && e.status.tem('enterrado'), `${e.hits} · ${e.status.tem('enterrado')}`);
    f();
    // chefe: não fica enterrado, é lançado (z > 0) e cai
    const b = prep(120); b.chefe = true; const fb = contar(b); TECLAS.sequencia_baixo(); let zMax = 0, enterrou = false;
    for (let i = 0; i < 90; i++) { passo(1); zMax = Math.max(zMax, b.z); enterrou = enterrou || b.status.tem('enterrado'); }
    reg('KK6 Shinjū contra chefe: não fica enterrado, sobe (z máx > 20), cai de volta (z 0) e leva o dano 35', b.hits === 1 && !enterrou && zMax > 20 && zMax < 80 && b.z === 0 && b.log[0].dano === 35 && fim(b) > 0, `${b.hits} · enterrou ${enterrou} · z máx ${zMax.toFixed(0)} · ${b.estado}`);
    b.chefe = false; fb();
    // alvo além da busca (200 px): não é atingido; sem alvo a garra sai à frente (~60 px)
    const lg = prep(230); const fl = contar(lg); TECLAS.sequencia_baixo(); let garra = null;
    for (let i = 0; i < 20; i++) { passo(1); garra = garra || L.projeteis.find((p) => p.cerco && p.vivo); }
    passo(40);
    reg('KK6 Shinjū: alvo além de 200 px não é atingido; sem alvo a garra sai à frente (~60 px)', lg.hits === 0 && !!garra && Math.abs(garra.x - (L.x + 60)) <= 6, `${lg.hits} · garra dx ${garra ? (garra.x - L.x).toFixed(0) : '-'}`);
    fl();
    const gd = L.def.golpes.sequencia_baixo;
    reg('KK6 Shinjū: JSON clones cerco/embaixo/semClone, alcanceBusca 200, status enterrado 4 s, contraChefe { status [], derruba, lanca 380 }', gd.clones.modo === 'cerco' && gd.clones.embaixo && gd.clones.semClone && gd.clones.alcanceBusca === 200 && gd.status[0].tipo === 'enterrado' && gd.status[0].duracao === 4 && gd.contraChefe.derruba === true && gd.contraChefe.lanca === 380 && gd.contraChefe.status.length === 0, JSON.stringify(gd.contraChefe));
  });

  // ---------- KK7: Raiton Kage Bunshin ----------
  tentar('KK7 bunshin', () => {
    const e = prep(30, 300); const f = contar(e); const longe = novoInimigo(e, L.x + 95, L.y); const fl = contar(longe);   // `e` perto do ponto de saída, `longe` fora do raio 60
    const molhado = novoInimigo(e, L.x - 30, L.y); const fm = contar(molhado); molhado.status.aplicar('molhado', {});
    const x0 = L.x, v0 = L.vida;
    TECLAS.sequencia_pulo();
    const r1 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'kk7a' }); passo(3); const r2 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'kk7b' });
    reg('KK7 Bunshin: nos primeiros quadros o Kakashi não leva dano (invencível ~10 quadros)', r1 === false && r2 === false && L.vida === v0, `${r1}/${r2} · dano ${v0 - L.vida}`);
    ate(() => ent('cloneExplosivo').length > 0, 30); const frC = fr; const clone = ent('cloneExplosivo')[0]; const q0Clone = clone?.q ?? 0;
    const cx = clone?.x, listas = [s.inimigos, s.jogadores, L.alvosCache, e.alvosCache, s.objetos?.objetos || [], extras];
    const naLista = !!clone && listas.some((l) => l.includes(clone) || l.includes(clone.obj));
    reg('KK7 Bunshin: o clone nasce no ponto de partida (±6 px), é entidade sem `receberGolpe`/vida/equipe e fora de toda lista de alvo', !!clone && Math.abs(cx - x0) <= 6 && clone.entidade === true && typeof clone.receberGolpe !== 'function' && clone.vida == null && clone.equipe == null && !naLista && clone.obj?.active, `x ${cx?.toFixed(0)} vs ${x0.toFixed(0)} · lista ${naLista}`);
    // golpe corpo a corpo inimigo exatamente sobre o clone (o Kakashi está ~100 px adiante): não acerta o clone nem o Kakashi, e o clone segue vivo
    const mel = { nome: 'melee_inimigo', anim: 'ataque1', inicio: 2, ativo: 8, recuperacao: 6, dano: 5, empurrao: 0, pausa: 0, caixa: { x: 0, largura: 34, profundidade: 40, alturaMax: 90 } };
    const alg = novoInimigo(e, cx + 24, clone.y); alg.olhar = -1; const vK = L.vida; alg.usarGolpe('ataque1', mel); passo(10);
    reg('KK7 Bunshin: golpe corpo a corpo inimigo sobre o clone não o atinge (clone sem colisão, segue vivo; o Kakashi, longe, não leva dano)', clone.vivo && L.vida === vK, `clone ${clone.vivo} · dano no Kakashi ${vK - L.vida}`);
    alg.destruir(); extras.splice(extras.indexOf(alg), 1); s.inimigos = s.inimigos.filter((q) => q !== alg);
    ate(() => e.hits >= 1, 80);
    const nExp = e.hits ? e.log[0].f - (frC - q0Clone) : -1;   // quadros entre o nascimento do clone (frC menos o `q` dele quando foi visto: o clone nasce em `inicio` 2, antes do 1º quadro observado) e a explosão
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    passo(30);
    reg('KK7 Bunshin: o Kakashi recuou ≥ 90 px (~110) sem virar', x0 - L.x >= 90 && x0 - L.x <= 125 && L.olhar === 1, `${(x0 - L.x).toFixed(0)} px`);
    reg('KK7 Bunshin: o clone explode 24 quadros (±2) depois de nascer: o alvo no ponto de saída leva dano 50, derruba (sub-evento :ce)', e.hits === 1 && evs === 'ce' && e.log[0].dano === 50 && e.log[0].derruba && caiu(e) && !clone.vivo && nExp >= 22 && nExp <= 26, `${e.hits} · ${evs} · ${e.estado} · após ${nExp} quadros`);
    reg('KK7 Bunshin (controle negativo): o alvo a 95 px do clone, fora do raio 60, não leva a explosão', longe.hits === 0, `${longe.hits}`);
    reg('KK7 Bunshin: explosão de raio: o alvo molhado leva 1,25× (' + fim(molhado) + ' vs ' + fim(e) + ')', molhado.hits === 1 && fim(e) > 0 && Math.abs(fim(molhado) / fim(e) - 1.25) <= 0.05, `${fim(molhado)}/${fim(e)}`);
    f(); fl(); fm(); faxina();
    // limparCombate antes do tempo: o clone some sem explodir
    const g2 = prep(30, 300); const f2 = contar(g2); TECLAS.sequencia_pulo(); ate(() => ent('cloneExplosivo').length > 0, 30); passo(8);
    const antes = ent('cloneExplosivo').length; L.limparCombate('destruir'); passo(40);
    reg('KK7 Bunshin: limparCombate antes da explosão apaga o clone e NÃO há explosão', antes === 1 && ent('cloneExplosivo').length === 0 && g2.hits === 0, `${antes} · acertos ${g2.hits}`);
    f2();
    const gd = L.def.golpes.sequencia_pulo;
    reg('KK7 Bunshin: JSON avanço 110, avancoDir −1, avancoExato, invencivelAte 10, cloneExplosivo atraso 24 / raio 60 / dano 50 / empurrão 30 / paralisia 1 s, elemento raio', gd.avanco === 110 && gd.avancoDir === -1 && gd.avancoExato === true && gd.invencivelAte === 10 && gd.cloneExplosivo.atraso === 24 && gd.cloneExplosivo.explode.raio === 60 && gd.cloneExplosivo.explode.dano === 50 && gd.cloneExplosivo.explode.empurrao === 30 && gd.cloneExplosivo.explode.status[0].tipo === 'paralisia' && gd.elemento === 'raio', JSON.stringify(gd.cloneExplosivo));
  });

  // ---------- KK8: Ninken ----------
  tentar('KK8 ninken', () => {
    const a = prep(60); const fa = contar(a); const b = novoInimigo(a, L.x + 110, L.y); const fb = contar(b); const c = novoInimigo(a, L.x + 160, L.y); const fc = contar(c);
    const d = novoInimigo(a, L.x + 220, L.y); const fd = contar(d); const quinto = novoInimigo(a, L.x + 290, L.y); const f5 = contar(quinto); const atras = novoInimigo(a, L.x - 60, L.y); const f6 = contar(atras);
    TECLAS.sequencia_cima_pulo(); passo(25);
    const caes = ent('ninken'), quatro = [a, b, c, d];
    reg('KK8 Ninken: os 4 alvos à frente (60–220 px) levam o acerto (dano 15, sem derrubar) e ficam `amarrado` (preso)', quatro.every((x) => x.hits === 1 && x.log[0].dano === 15 && !x.log[0].derruba && x.status.tem('amarrado') && x.estado === 'preso'), quatro.map((x) => `${x.hits}/${x.status.tem('amarrado')}/${x.estado}`).join(' '));
    reg('KK8 Ninken (controles negativos): o 5º mais longe (290 px) e o que está atrás não são pegos', quinto.hits === 0 && atras.hits === 0 && !quinto.status.tem('amarrado') && !atras.status.tem('amarrado'), `${quinto.hits}/${atras.hits}`);
    reg('KK8 Ninken: cada acerto é sub-evento próprio (:g1..:g4)', quatro.every((x, i) => x.log[0].ev.endsWith(`:g${i + 1}`)), quatro.map((x) => x.log[0].ev.split(':').pop()).join());
    const listas = [s.inimigos, s.jogadores, L.alvosCache, a.alvosCache, extras];
    reg('KK8 Ninken: 4 cães (entidades) em volta dos alvos, sem `receberGolpe`, fora de toda lista de alvo', caes.length === 4 && caes.every((p) => typeof p.receberGolpe !== 'function' && !listas.some((l) => l.includes(p))), `${caes.length}`);
    const n5 = ate(() => !a.status.tem('amarrado'), 400) + 25; passo(8);   // os cães soltam (q5, 6 quadros) quando a prisão acaba
    
    reg('KK8 Ninken: o status dura ~5 s (300 quadros) e os cães somem', n5 >= 290 && n5 <= 320 && ent('ninken').length === 0, `${n5} · cães ${ent('ninken').length}`);
    fa(); fb(); fc(); fd(); f5(); f6(); faxina();
    // chefe: lentidão (não preso); sem alvo à frente sai sem efeito e gasta o custo
    const h = prep(100); h.chefe = true; const fh = contar(h); TECLAS.sequencia_cima_pulo(); passo(25);
    reg('KK8 Ninken contra chefe: fica com lentidão (não amarrado, não preso)', h.hits === 1 && h.status.tem('lentidao') && !h.status.tem('amarrado') && h.estado !== 'preso', `${h.hits} · ${h.status.lista().map((x) => x.tipo)} · ${h.estado}`);
    h.chefe = false; fh();
    prep(400); const c0 = L.chakra; TECLAS.sequencia_cima_pulo(); const gasto = c0 - L.chakra; passo(40);
    reg('KK8 Ninken: sem alvo à frente sai sem efeito (e gasta o custo 40, sem cães)', Math.abs(gasto - 40) <= 2.5 && ent('ninken').length === 0, `gasto ${gasto.toFixed(1)}`);
    const j = L.def.golpes.sequencia_cima_pulo;
    reg('KK8 Ninken: JSON prisao { alcance 260, max 4, visual ninken } sem `segundo`; amarrado 5 s; dano 15', j.prisao.alcance === 260 && j.prisao.max === 4 && j.prisao.visual === 'ninken' && !j.prisao.segundo && j.status[0].tipo === 'amarrado' && j.status[0].duracao === 5 && j.dano === 15, JSON.stringify(j.prisao));
  });

  // ---------- KK9: Raikiri ----------
  tentar('KK9 raikiri', () => {
    const gd = L.def.golpes.sequencia_baixo_pulo;
    const e = prep(80); const f = contar(e); TECLAS.sequencia_baixo_pulo(); let brilho = false, par1 = null;
    for (let i = 0; i < 160 && e.hits < 2; i++) { passo(1); brilho = brilho || !!L.faiscas?.visible || !!L.brilhoFx?.visible; if (e.hits === 1 && par1 === null) par1 = e.status.tem('paralisia'); }
    passo(40);
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('KK9 Raikiri: corre e estoca — 2 acertos (n1,n2) de dano 60, o 1º paralisa (1,5 s) e o último derruba', e.hits === 2 && evs === 'n1,n2' && e.log.every((x) => x.dano === 60) && par1 === true && e.log[1].derruba && !e.log[0].derruba && caiu(e), `${e.hits} · ${evs} · paralisia ${par1} · ${e.estado}`);
    reg('KK9 Raikiri: brilho azul-branco na mão (folha fx:raikiri, ou em código se faltar; detalhes em KK16)', brilho, `${brilho}`);
    const dSem = fim(e); f();
    // com carga: segura o Pulo > 90 quadros e o dano total sobe (×1,6 no limite)
    const c = prep(80); const fc = contar(c);
    k.defesa._justDown = true; k.defesa.isDown = true; passo(1); k.baixo._justDown = true; k.baixo.isDown = true; passo(1); k.defesa.isDown = false; k.baixo.isDown = false;
    k.pulo._justDown = true; k.pulo.isDown = true; passo(2);
    let carregou = false, animCarga = false; for (let i = 0; i < 100; i++) { passo(1); carregou = carregou || L.cargaAtiva; animCarga = animCarga || (L.cargaAtiva && L.animAtual === 'raikiri_carga'); } k.pulo.isDown = false; passo(2); const animVolta = L.animAtual;
    passo(200);
    const dCarga = fim(c);
    reg('KK9 Raikiri: segurar o botão carrega e o dano total sobe (×1,6: cada acerto 96 contra 60)', carregou && c.log.length === 2 && c.log.every((x) => x.dano === 96) && dCarga > dSem * 1.45 && dCarga < dSem * 1.75, `carregou ${carregou} · sem carga ${dSem} · com carga ${dCarga} · ${c.log.map((x) => x.dano)}`);
    reg('KK9 Raikiri: segurando a carga toca `raikiri_carga` e, ao soltar, volta para a tira `raikiri`', animCarga && animVolta !== 'raikiri_carga', `${animCarga} · depois ${animVolta}`);
    fc();
    // quebra a defesa: o alvo defendendo leva o dano inteiro (o mesmo golpe sem `quebraDefesa` é defendido)
    const d = prep(80); const gSem = { ...gd, quebraDefesa: false, evento: novoEvento(), nome: 'x' }; const gCom = { ...gd, evento: novoEvento(), nome: 'sequencia_baixo_pulo' };
    d.olhar = -1; d.defender(true); const r0 = d.receberGolpe(L, gSem); const def0 = d.ultimaDefesa; const v0 = fim(d);
    d.vida = d.vidaMax; d.invencivel = 0; d.golpe = null; d.mudar('parado'); passo(2); d.olhar = -1; d.defender(true); const est0 = d.estado;
    const r1 = d.receberGolpe(L, gCom); const def1 = d.ultimaDefesa; const v1 = fim(d);
    reg('KK9 Raikiri: com `quebraDefesa` o alvo defendendo leva o dano inteiro (' + v1 + ') e fica sem defesa; sem ela o mesmo golpe é defendido (' + v0 + ')', est0 === 'defesa' && def0 === true && def1 === false && v1 > v0 * 3 && v0 > 0, `defendeu sem/com: ${def0}/${def1} · dano ${v0}/${v1}`);
    // molhado × raio e chefe
    const m = prep(80); const dN = m.calcularDano(L, gd); m.status.aplicar('molhado', {}); const dM = m.calcularDano(L, gd);
    reg('KK9 Raikiri: alvo molhado leva ×1,25 (elemento raio)', gd.elemento === 'raio' && Math.abs(dM / dN - 1.25) < 0.05, `${dN} → ${dM}`);
    const b = prep(80); b.chefe = true; const fb = contar(b); TECLAS.sequencia_baixo_pulo(); passo(140);
    reg('KK9 Raikiri contra chefe: paralisia vira lentidão (não fica preso)', b.hits === 2 && b.status.tem('lentidao') && !b.status.tem('paralisia'), `${b.hits} · ${b.status.lista().map((x) => x.tipo)} · ${b.estado}`);
    b.chefe = false; fb();
    reg('KK9 Raikiri: JSON acertos 2, intervalo 7, quebraDefesa, derruba, raio, paralisia 1,5 s, carga ×1,6, corrida raikiri_correr, brilho chidori; dano 60 · custo 45 · recarga 7', gd.acertos === 2 && gd.intervaloAcerto === 7 && gd.quebraDefesa === true && gd.derruba === true && gd.elemento === 'raio' && gd.status[0].tipo === 'paralisia' && gd.status[0].duracao === 1.5 && gd.carga.danoMax === 1.6 && gd.corrida.anim === 'raikiri_correr' && gd.brilho.tipo === 'chidori' && gd.dano === 60 && gd.custoChakra === 45 && gd.cooldown === 7, JSON.stringify(gd.carga));
  });

  // ---------- KK10: Sharingan ----------
  tentar('KK10 sharingan', () => {
    const am = L.def.amplificacoes.sharingan;
    reg('KK10 JSON Sharingan: passos [] · custo 10 · dreno 1 · 45 s · recarga 10 · marcas sharingan · danoJutsu 1,15 / danoFisico 1,2 / movimento 1,1 / janelaDefesa 1,5', am.passos.length === 0 && am.custoChakra === 10 && am.drenoChakra === 1 && am.duracao === 45 && am.cooldown === 10 && am.marcas.join() === 'sharingan' && am.buffs.danoJutsu === 1.15 && am.buffs.danoFisico === 1.2 && am.buffs.movimento === 1.1 && am.buffs.janelaDefesa === 1.5 && am.fx === null && am.labaredas === false, JSON.stringify(am.buffs));
    const rec = []; const ouvir = (d) => { if (d.golpe === 'sharingan') rec.push(d); }; bus.on('lutador:recarga', ouvir);
    try {
      // liga com I+O (10 de chakra); o dreno é medido com a regeneração zerada
      prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = 100; const c0 = L.chakra;
      ligarSharingan();
      reg('KK10 Sharingan: `I+O` liga (amplificação ativa, marca sharingan), gasta 10 e recarrega 10 s', L.modos.amp?.id === 'sharingan' && L.modos.ativo('sharingan') && Math.abs(c0 - L.chakra - 10) <= 1.5 && Math.abs(L.modos.recargas.get('sharingan') - 600) <= 40 && rec.some((x) => x.tempoMax === 10), `${L.modos.amp?.id} · gasto ${(c0 - L.chakra).toFixed(1)} · recarga ${L.modos.recargas.get('sharingan')}`);
      const cA = L.chakra; passo(120); const cB = L.chakra;
      reg('KK10 Sharingan: o chakra cai ~1 por segundo (regeneração zerada): 120 quadros = ' + (cA - cB).toFixed(2), Math.abs((cA - cB) - 2.0) <= 0.15, `${(cA - cB).toFixed(3)}`);
      const sem = prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = 100; passo(120);
      reg('KK10 Sharingan (controle negativo): sem Sharingan o chakra não muda com a regeneração zerada', L.chakra === 100 && !L.modos.amp, `${L.chakra}`);
      // I+O de novo desliga
      prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = 100; L.modos.recargas.clear(); ligarSharingan(); const cL = L.chakra; ligarSharingan(); passo(3);
      reg('KK10 Sharingan: `I+O` de novo com ele ligado DESLIGA (sem custo)', !L.modos.amp && !L.modos.ativo('sharingan') && cL - L.chakra >= 0 && cL - L.chakra <= 0.7, `${L.modos.amp?.id} · gasto depois de ligado ${(cL - L.chakra).toFixed(2)} (só o dreno das ~30 quadros do comando; nada dos 10 de custo)`);
      // zerar o chakra desliga
      prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = 100; ligarSharingan(); L.chakra = 2.5; const nz = ate(() => !L.modos.amp, 400);
      reg('KK10 Sharingan: ao zerar o chakra desliga sozinho (~2,5 s com dreno 1/s) e o chakra fica em 0', !L.modos.amp && L.chakra === 0 && nz >= 130 && nz <= 175, `${nz} quadros · chakra ${L.chakra}`);
      // 45 s
      prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = L.chakraMax; const t0 = { n: 0 }; abrir(); passo(21);
      const nLiga = ate(() => !!L.modos.amp, 10); const nTot = ate(() => !L.modos.amp, 3000);
      reg('KK10 Sharingan: desliga sozinho em 45 s (2700 quadros) — medido da ativação até o fim; o chakra gasto ≈ 10 + 45', !L.modos.amp && nTot >= 2690 && nTot <= 2715 && Math.abs((L.chakraMax - L.chakra) - 55) <= 1.5, `${nTot} quadros · gasto ${(L.chakraMax - L.chakra).toFixed(1)}`);
      // buffs medidos
      const e1 = prep(100); const f1 = contar(e1); TECLAS.especial(); passo(60); const dSem = fim(e1); f1();
      const e2 = prep(100); L.modos.ativar('sharingan'); const f2 = contar(e2); passo(2); TECLAS.especial(); passo(60); const dCom = fim(e2); f2();
      reg('KK10 Sharingan: dano de jutsu ×1,15 medido (Raijū num alvo: ' + dSem + ' → ' + dCom + ')', dSem > 0 && Math.abs(dCom / dSem - 1.15) <= 0.03, `${(dCom / dSem).toFixed(3)}`);
      const p1 = prep(24); const fp1 = contar(p1); tecla('ataque', 1); passo(40); const dFS = fim(p1); fp1();
      const p2 = prep(24); L.modos.ativar('sharingan'); const fp2 = contar(p2); passo(2); tecla('ataque', 1); passo(40); const dFC = fim(p2); fp2();
      reg('KK10 Sharingan: dano físico ×1,2 medido (soco: ' + dFS + ' → ' + dFC + ')', dFS > 0 && Math.abs(dFC / dFS - 1.2) <= 0.06, `${(dFC / dFS).toFixed(3)}`);
      reg('KK10 Sharingan: velocidade ×1,1 e janelaDefesa 1,5 no `def` derivado', Math.abs(L.def.atributos.velocidade - 110 * 1.1) < 0.01 && L.def.buffs.janelaDefesa === 1.5 && L.def.buffs.danoJutsu === 1.15, `${L.def.atributos.velocidade} · ${JSON.stringify(L.def.buffs)}`);
      // janela de defesa precisa: um golpe 8 quadros depois do Defesa falha sem Sharingan e vira defesa precisa com ele
      kaw = true;
      const golpeNaFrente = (nq) => { const e = prep(60); e.vidaMax = e.vida = 99999; L.kawarimiRecarga = 0; L.chakra = 100; return e; };
      const defesaPrecisa = (nq, comModo) => {
        const e = golpeNaFrente(); if (comModo) L.modos.ativar(comModo);
        passo(2); L.kawarimiRecarga = 0; L.chakra = 100; L.defender(true); passo(nq);
        const v0 = L.vida, r = L.receberGolpe(e, { nome: 'soco_teste', dano: 40, evento: novoEvento() });
        return { r, dano: v0 - L.vida };
      };
      const sem8 = defesaPrecisa(8, null), sh8 = defesaPrecisa(8, 'sharingan');
      reg('KK10 Sharingan: a janela de defesa precisa cresce — golpe 8 quadros depois do Defesa: sem Sharingan leva o dano (' + sem8.dano + '), com ele vira Kawarimi sem dano', sem8.r === true && sem8.dano > 0 && sh8.r === 'kawarimi' && sh8.dano === 0, `${JSON.stringify(sem8)} · ${JSON.stringify(sh8)}`);
      const sh10 = defesaPrecisa(10, 'sharingan'), mk10 = defesaPrecisa(10, 'mangekyo');
      reg('KK10 Mangekyō: janela ×1,75 — golpe 10 quadros depois: com Sharingan (9) falha, com Mangekyō (10,5) vira Kawarimi', sh10.r === true && sh10.dano > 0 && mk10.r === 'kawarimi', `${JSON.stringify(sh10)} · ${JSON.stringify(mk10)}`);
      kaw = false;
    } finally { bus.off('lutador:recarga', ouvir); soltar(); L.defBase.atributos.regenChakra = regenOrig; L.recalcularDef(); }
  });

  // ---------- KK11: Mangekyō ----------
  tentar('KK11 mangekyo', () => {
    const am = L.def.amplificacoes.mangekyo;
    reg('KK11 JSON Mangekyō: passos [baixo] · custo 20 · dreno 2 · 30 s · recarga 20 · marcas sharingan+mangekyo · proibe sharingan · danoJutsu 1,25 / danoFisico 1,3 / movimento 1,15 / janelaDefesa 1,75', am.passos.join() === 'baixo' && am.custoChakra === 20 && am.drenoChakra === 2 && am.duracao === 30 && am.cooldown === 20 && am.marcas.join() === 'sharingan,mangekyo' && am.proibe.join() === 'sharingan' && am.buffs.danoJutsu === 1.25 && am.buffs.danoFisico === 1.3 && am.buffs.movimento === 1.15 && am.buffs.janelaDefesa === 1.75, JSON.stringify(am.buffs));
    try {
      prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = 100; const c0 = L.chakra;
      ligarMangekyo();
      reg('KK11 Mangekyō: `I+O → baixo` liga sozinho, gasta 20, recarrega 20 s, e traz as marcas sharingan e mangekyo', L.modos.amp?.id === 'mangekyo' && L.modos.ativo('sharingan') && L.modos.ativo('mangekyo') && Math.abs(c0 - L.chakra - 20) <= 1.5 && Math.abs(L.modos.recargas.get('mangekyo') - 1200) <= 40, `${L.modos.amp?.id} · gasto ${(c0 - L.chakra).toFixed(1)}`);
      const cA = L.chakra; passo(120); const cB = L.chakra;
      reg('KK11 Mangekyō: o chakra cai ~2 por segundo (regeneração zerada): 120 quadros = ' + (cA - cB).toFixed(2), Math.abs((cA - cB) - 4.0) <= 0.2, `${(cA - cB).toFixed(3)}`);
      reg('KK11 Mangekyō: buffs ×1,25 (jutsu) / ×1,3 (físico) / velocidade ×1,15 / janela 1,75 no `def` derivado', L.def.buffs.danoJutsu === 1.25 && L.def.buffs.danoFisico === 1.3 && L.def.buffs.janelaDefesa === 1.75 && Math.abs(L.def.atributos.velocidade - 110 * 1.15) < 0.01, JSON.stringify(L.def.buffs));
      // troca com o Sharingan ligado: o Mangekyō substitui o Sharingan, sem cobrar o Sharingan de novo
      prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = 100; L.modos.recargas.clear(); ligarSharingan();
      const cS = L.chakra, recS = L.modos.recargas.get('sharingan'); ligarMangekyo(); const cM = L.chakra;
      reg('KK11 Mangekyō: com o Sharingan ligado `I+O → baixo` TROCA um pelo outro e cobra só os 20 do Mangekyō (nada do Sharingan)', L.modos.amp?.id === 'mangekyo' && L.modos.amp?.id !== 'sharingan' && !L.modos.perm.some((m) => m.id === 'sharingan') && Math.abs(cS - cM - 20) <= 1.5 && L.modos.recargas.get('sharingan') <= recS, `${L.modos.amp?.id} · gasto ${(cS - cM).toFixed(1)} · recarga sharingan ${recS}→${L.modos.recargas.get('sharingan')}`);
      reg('KK11 Mangekyō: só há uma amplificação temporária (o Sharingan saiu)', L.modos.amp.id === 'mangekyo' && L.modos.perm.length === 0, `${L.modos.amp?.id}`);
      // I+O baixo de novo desliga
      ligarMangekyo(); passo(3);
      reg('KK11 Mangekyō: `I+O → baixo` de novo DESLIGA', !L.modos.amp, `${L.modos.amp?.id}`);
      // 30 s
      prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = L.chakraMax; ligarMangekyo();
      const nTot = ate(() => !L.modos.amp, 2000);
      reg('KK11 Mangekyō: desliga sozinho em 30 s (1800 quadros) — da ativação ao fim; chakra gasto ≈ 20 + 60', !L.modos.amp && nTot >= 1790 && nTot <= 1815 && Math.abs((L.chakraMax - L.chakra) - 80) <= 2, `${nTot} · gasto ${(L.chakraMax - L.chakra).toFixed(1)}`);
      // zerar o chakra
      prep(300); L.defBase.atributos.regenChakra = 0; L.recalcularDef(); L.chakra = 100; ligarMangekyo(); L.chakra = 3; const nz = ate(() => !L.modos.amp, 400);
      reg('KK11 Mangekyō: ao zerar o chakra desliga (~1,5 s com dreno 2/s)', !L.modos.amp && L.chakra === 0 && nz >= 70 && nz <= 100, `${nz} quadros`);
      // sem chakra suficiente não liga
      prep(300); L.chakra = 15; ligarMangekyo(); passo(3);
      reg('KK11 Mangekyō: com 15 de chakra (< 20) não liga', !L.modos.amp, `${L.modos.amp?.id}`);
    } finally { soltar(); L.defBase.atributos.regenChakra = regenOrig; L.recalcularDef(); }
  });

  // ---------- KK12: Cópia ----------
  tentar('KK12 copia', () => {
    kaw = true;
    try {
      // golpe de fogo inimigo de verdade (projétil) lançado por um inimigo contra o Kakashi
      const cfg = { nome: 'Bola de Fogo Inimiga', dano: 40, custoChakra: 30, inicio: 6, ativo: 4, recuperacao: 10, derruba: false, status: [{ tipo: 'queimadura', valor: 4, duracao: 2 }],
        projetil: { forma: 'bola', velocidade: 300, alcance: 400, raio: 14, altura: 30, profundidade: 20, alturaMax: 60 } };
      const atirar = (comSharingan, press) => {
        const e = prep(170); L.kawarimiRecarga = 0; L.chakra = L.chakraMax; L.copia = null;
        e.def = { ...e.def, golpes: { ...e.def.golpes, bola_copia: JSON.parse(JSON.stringify(cfg)) } }; e.chakra = 100;
        if (comSharingan) { L.modos.ativar('sharingan'); passo(2); }
        e.olhar = -1; e.usarGolpe('bola_copia');
        let fr = 0; while (fr < 90) { passo(1); fr++; const p = e.projeteis.find((q) => q.vivo); if (p && p.x - L.x <= press) break; }
        L.defender(true); L.kawarimiRecarga = 0; L.chakra = L.chakraMax;
        ate(() => !e.projeteis.some((q) => q.vivo) || L.copia, 40); passo(3);
        return e;
      };
      dicas.length = 0;
      const e1 = atirar(true, 34);
      reg('KK12 Cópia: com Sharingan, a defesa precisa (Kawarimi) contra a bola de fogo de um inimigo guarda o golpe em `L.copia`, com o nome dele', !!L.copia && L.copia.nome === 'Bola de Fogo Inimiga' && L.copia.golpe.custoChakra === 30 && !!L.copia.golpe.projetil, `${L.copia?.nome} · ${JSON.stringify(L.copia?.golpe?.projetil)}`);
      reg('KK12 Cópia: a dica "Copiado: <nome>" sai (EV.DICA)', dicas.includes('Copiado: Bola de Fogo Inimiga'), dicas.join(' | '));
      const orig = L.copia.golpe; cfg.dano = 999; cfg.projetil.velocidade = 1;
      reg('KK12 Cópia: é cópia PROFUNDA (mudar o golpe do inimigo depois não muda a cópia)', orig.dano === 40 && orig.projetil.velocidade === 300 && orig.evento === undefined, `${orig.dano}/${orig.projetil.velocidade}`);
      cfg.dano = 40; cfg.projetil.velocidade = 300;
      // I+L: dispara o golpe copiado pelo Kakashi, custo ×1,2, uma vez
      const alvoCopia = novoInimigo(e1, L.x + 140, L.y); const fa = contar(alvoCopia); L.olhar = 1; L.invencivel = 0; if (L.estado !== 'parado') L.mudar('parado'); L.golpe = null; L.kawarimiRecarga = 9999;
      L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; e1.x = L.x + 3000; passo(20);
      const c0 = L.chakra, evOrig = null;
      k.defesa.isDown = true; k.jutsu._justDown = true; k.jutsu.isDown = true; passo(2); k.jutsu.isDown = false; k.defesa.isDown = false;
      const golpeNome = L.golpe?.nome; const gasto = c0 - L.chakra; const gCop = L.golpe && { i: L.golpe.inicio, t: L.golpe.inicio + L.golpe.ativo + L.golpe.recuperacao, anim: L.golpe.anim, prov: L.golpe.provisorio };
      ate(() => L.projeteis.some((p) => p instanceof Projetil), 30); const dono = L.projeteis.find((p) => p instanceof Projetil)?.dono === L && L.projeteis.find((p) => p instanceof Projetil).golpe.evento !== undefined;
      passo(70);
      reg('KK12 Cópia: `I+L` dispara o golpe copiado como golpe do Kakashi (projétil dele), cobra 36 = 30 × 1,2 e limpa a cópia', golpeNome === 'copia' && dono && Math.abs(gasto - 36) <= 1.5 && L.copia === null, `${golpeNome} · dono ${dono} · gasto ${gasto.toFixed(1)} · copia ${L.copia}`);
      reg('KK12 Cópia: com a tira própria `copia` o golpe sai no selo (inicio ≥ 10, o original tinha 6), dura ≥ 34 quadros e não é "provisorio"', !!gCop && gCop.anim === 'copia' && gCop.i >= 10 && gCop.t >= 34 && !gCop.prov, JSON.stringify(gCop));
      reg('KK12 Cópia: a bola copiada acerta o inimigo (dano 40, evento próprio) e deixa a queimadura', alvoCopia.hits === 1 && alvoCopia.log[0].dano === 40 && alvoCopia.status.tem('queimadura'), `${alvoCopia.hits} · ${alvoCopia.status.lista().map((x) => x.tipo)}`);
      fa();
      // segunda vez: nada (sem cópia), sem gasto
      dicas.length = 0; L.modos.recargas.clear(); calma(); const c1 = L.chakra;
      k.defesa.isDown = true; k.jutsu._justDown = true; k.jutsu.isDown = true; passo(2); k.jutsu.isDown = false; k.defesa.isDown = false; passo(5);
      reg('KK12 Cópia: `I+L` de novo não faz nada (sem golpe, sem gasto, dica "Sem cópia")', !L.golpe && Math.abs(c1 - L.chakra) < 0.5 && dicas.includes('Sem cópia'), `${L.golpe?.nome} · ${(c1 - L.chakra).toFixed(1)} · ${dicas}`);
      faxina();
      // sem chakra suficiente: a cópia fica guardada
      atirar(true, 34); L.copia = L.copia || null; const guardada = !!L.copia; L.chakra = 10; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado'); L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; dicas.length = 0;
      k.defesa.isDown = true; k.jutsu._justDown = true; k.jutsu.isDown = true; passo(2); k.jutsu.isDown = false; k.defesa.isDown = false; passo(3);
      reg('KK12 Cópia: `I+L` sem chakra (10 < 36) não dispara, avisa "Sem chakra!" e a cópia continua guardada', guardada && !L.golpe && !!L.copia && dicas.includes('Sem chakra!'), `${guardada} · ${!!L.copia} · ${dicas}`);
      faxina();
      // controle negativo: sem Sharingan a mesma defesa precisa é um Kawarimi comum, SEM cópia
      dicas.length = 0; atirar(false, 34);
      reg('KK12 Cópia (controle negativo): sem Sharingan a defesa precisa faz o Kawarimi (dica) mas NÃO copia', dicas.includes('Kawarimi!') && L.copia === null, `${dicas} · ${L.copia}`);
      faxina();

      // vetos: cada um com o MESMO harness (defesa precisa com Sharingan, Kawarimi acontece) e golpe diferente
      const copiar = (atq, golpe) => {
        prep(100); L.kawarimiRecarga = 0; L.chakra = L.chakraMax; L.copia = null; L.modos.ativar('sharingan'); passo(2); L.defender(true); passo(2); L.kawarimiRecarga = 0; L.chakra = L.chakraMax;
        const r = L.receberGolpe(atq, { ...golpe, evento: novoEvento() });
        return { r, copia: L.copia };
      };
      const atqBase = { x: L.x + 40, y: L.y, z: 0, olhar: -1, equipe: 'inimigo', id: 'x', def: { atributos: { ataque: 100 }, golpes: {} } };
      const nj = { nome: 'jutsu_teste', dano: 30, custoChakra: 20, caixa: { x: 0, largura: 60 } };
      const pos = copiar(atqBase, nj);
      reg('KK12 Cópia (controle positivo do harness): golpe corpo a corpo com custo de chakra > 0 É copiado', pos.r === 'kawarimi' && pos.copia?.nome === 'jutsu_teste', `${pos.r} · ${pos.copia?.nome}`);
      const vetos = {
        'golpe físico puro (ataque1)': { nome: 'ataque1', dano: 30, caixa: { x: 0, largura: 40 } },
        'naoCopiavel': { nome: 'j2', dano: 30, custoChakra: 20, naoCopiavel: true },
        'kekkeiGenkai': { nome: 'j3', dano: 30, custoChakra: 20, kekkeiGenkai: true },
        'invocação': { nome: 'j4', dano: 30, custoChakra: 20, invocacao: { x: 1 } },
        'clones com modo': { nome: 'j5', dano: 30, custoChakra: 20, clones: { modo: 'lutar' } },
        'serpente gigante': { nome: 'j6', dano: 30, custoChakra: 20, serpenteGigante: { telegrafo: 1 } },
        'golpe de secreto': { nome: 'secreto:j7', dano: 30, custoChakra: 20, secretoId: 'x' },
        'arremesso': { nome: 'j8', dano: 30, custoChakra: 20, tipo: 'arremesso' },
      };
      for (const [nome, gv] of Object.entries(vetos)) { const r = copiar(atqBase, gv); reg(`KK12 Cópia: não copia ${nome} (o Kawarimi acontece mesmo assim)`, r.r === 'kawarimi' && r.copia === null, `${r.r} · ${r.copia?.nome}`); }
      const comForma = { ...atqBase, dono: { forma: { golpes: { jutsu_forma: {} } }, modos: { estado: () => null } } };
      const rf = copiar(comForma, { nome: 'jutsu_forma', dano: 30, custoChakra: 20 });
      reg('KK12 Cópia: não copia golpe de transformação (forma) do atacante', rf.r === 'kawarimi' && rf.copia === null, `${rf.r} · ${rf.copia?.nome}`);
      const comSecreto = { ...atqBase, dono: { modos: { estado: () => ({ modo: { golpes: { jutsu_sec: {} } } }) } } };
      const rs = copiar(comSecreto, { nome: 'jutsu_sec', dano: 30, custoChakra: 20 });
      reg('KK12 Cópia: não copia golpe de secreto de estado do atacante', rs.r === 'kawarimi' && rs.copia === null, `${rs.r} · ${rs.copia?.nome}`);
      // explosão: chega sem projetil/explode; a cópia vem do golpe de mesmo nome na ficha do atacante
      const atqExpl = { ...atqBase, def: { atributos: { ataque: 100 }, golpes: { bomba: { nome: 'Bomba Inimiga', dano: 50, explode: { raio: 40, dano: 50 }, projetil: { forma: 'bola', velocidade: 100, alcance: 100 } } } } };
      const rx = copiar(atqExpl, { nome: 'bomba', dano: 50, derruba: true });
      reg('KK12 Cópia: a explosão (sem projetil no golpe recebido) copia o golpe completo da ficha do atacante (com o nome dela)', rx.r === 'kawarimi' && rx.copia?.nome === 'Bomba Inimiga' && !!rx.copia.golpe.explode, `${rx.r} · ${rx.copia?.nome}`);
      // golpeCopiavel direto: cópia vazia para atacante sem ficha
      reg('KK12 Cópia: `golpeCopiavel` devolve null para golpe sem ninjutsu', golpeCopiavel(atqBase, { nome: 'soco', dano: 5 }) === null && !!golpeCopiavel(atqBase, { nome: 'p', dano: 5, projetil: { forma: 'kunai' } }), 'ok');
      // a Cópia substitui a anterior
      prep(100); L.kawarimiRecarga = 0; L.modos.ativar('sharingan'); passo(2); L.defender(true); passo(2); L.chakra = L.chakraMax; L.kawarimiRecarga = 0; L.receberGolpe(atqBase, { ...nj, nome: 'primeiro', evento: novoEvento() });
      L.golpe = null; L.mudar('parado'); L.invencivel = 0; L.kawarimiRecarga = 0; passo(2); L.defender(false); passo(1); L.defender(true); passo(2); L.chakra = L.chakraMax; L.kawarimiRecarga = 0; L.receberGolpe(atqBase, { ...nj, nome: 'segundo', evento: novoEvento() });
      reg('KK12 Cópia: uma nova cópia substitui a anterior', L.copia?.nome === 'segundo', `${L.copia?.nome}`);
    } finally { kaw = false; soltar(); }
  });

  // ---------- KK13: Kamui ----------
  tentar('KK13 kamui', () => {
    const sd = L.def.secretos.kamui, gk = sd.golpes.kamui;
    reg('KK13 JSON Kamui: passos tras, frente, jutsu · tipo golpe · requer mangekyo · encerra mangekyo · custo 40 · recarga 90 · golpe `kamui` com superarmadura e kamui { 300, 90, 100, 140, 6, 22 } · 120 quadros', sd.passos.join() === 'tras,frente,jutsu' && sd.tipo === 'golpe' && sd.requer.join() === 'mangekyo' && sd.encerra.join() === 'mangekyo' && sd.custoChakra === 40 && sd.cooldown === 90 && sd.golpe === 'kamui' && gk.superarmadura === true && gk.kamui.alcance === 300 && gk.kamui.raio === 90 && gk.kamui.quadros === 100 && gk.kamui.puxa === 140 && gk.kamui.acertos === 6 && gk.kamui.dano === 22 && gk.inicio + gk.ativo + gk.recuperacao === 120, JSON.stringify(gk.kamui));
    const lista = s.objetos?.objetos || [];
    try {
      // sem Mangekyō não liga
      dicas.length = 0; prep(150); L.chakra = L.chakraMax; const c0 = L.chakra; comandoKamui(); passo(5);
      reg('KK13 Kamui: sem o Mangekyō ligado não liga (nada gasto, sem golpe) e avisa "Falta: ..."', !L.golpe && L.modos.secs.length === 0 && Math.abs(c0 - L.chakra) < 0.5 && dicas.some((d) => d.startsWith('Falta:')), `${L.golpe?.nome} · ${(c0 - L.chakra).toFixed(1)} · ${dicas}`);
      calma(); soltar(); passo(30);
      // com o Mangekyō mas só 35 de chakra: não liga
      prep(150); L.chakra = L.chakraMax; L.modos.ativar('mangekyo'); passo(2); L.chakra = 35; comandoKamui(); passo(5);
      reg('KK13 Kamui: com o Mangekyō mas só 35 de chakra (< 40) não liga', !L.golpe && L.modos.secs.length === 0 && !!L.modos.amp, `${L.golpe?.nome}`);
      calma(); soltar(); passo(30);
      // cena completa: A é o alvo (centro), B perto de A (puxado), C longe do vórtice (controle), D comum com pouca vida (engolido), CH chefe com vida baixa
      const A = prep(120); const fA = contar(A);
      const B = novoInimigo(A, A.x + 60, A.y); const fB = contar(B);
      const C = novoInimigo(A, A.x + 220, A.y); const fC = contar(C); const xC0 = C.x, yC0 = C.y;
      const D = novoInimigo(A, A.x + 25, A.y + 6); D.vidaMax = 100; D.vida = 5; const fD = contar(D);
      const CH = novoInimigo(A, A.x + 40, A.y + 12); CH.chefe = true; CH.vidaMax = 5000; CH.vida = 60; const fCH = contar(CH);
      L.chakra = L.chakraMax; L.modos.ativar('mangekyo'); passo(2); L.modos.recargas.clear(); L.chakra = L.chakraMax;
      // projétil inimigo (com `atravessa`) que vai entrar no raio; e um que passa fora do raio (controle)
      const gP = { nome: 'shuriken_inimiga', dano: 5, empurrao: 0, pausa: 1, projetil: { forma: 'kunai', velocidade: 200, alcance: 600, altura: 30, profundidade: 14, alturaMax: 50, atravessa: true } };
      const atirador = novoInimigo(A, A.x + 400, A.y);
      const pDentro = new Projetil(atirador, { ...gP, evento: novoEvento() }, { x: A.x + 150, y: A.y, z: 30, vx: -200, vy: 0 }); atirador.projeteis.push(pDentro);
      const dyF = A.y + 46 <= s.chao.yMax ? 46 : -46;   // 46 × 2,2 = 101 > raio 90: passa fora do vórtice
      const pFora = new Projetil(atirador, { ...gP, evento: novoEvento() }, { x: A.x + 150, y: A.y + dyF, z: 30, vx: -200, vy: 0 }); atirador.projeteis.push(pFora);
      // objeto frágil de cenário (real, da fase, ou um falso com a mesma forma) dentro do raio, e outro fora
      const real = lista.find((o) => o.vivo && o.sist && o.dados && !o.dados.secreto);
      const fabricar = (x) => ({ equipe: 'cenario', sist: {}, dados: {}, vivo: true, x, y: A.y, z: 0, chamadas: 0, atualizar() {}, receberGolpe() { this.chamadas++; this.vivo = false; return false; } });
      const objDentro = real || fabricar(A.x + 20), objFora = fabricar(A.x + 330);
      if (real) { real.x = A.x + 20; real.y = A.y; real.espera = 0; real.vida = 2; } else lista.push(objDentro);
      lista.push(objFora);
      const xA0 = A.x, dB0 = Math.hypot(B.x - A.x, (B.y - A.y) * 2.2);
      const rec = []; const ouvirRec = (d) => { if (d.golpe === 'kamui') rec.push(d); }; bus.on('lutador:recarga', ouvirRec);
      dicas.length = 0; kos.length = 0;
      const cK0 = L.chakra, frCmd = fr;
      comandoKamui(); const gastoK = cK0 - L.chakra;
      bus.off('lutador:recarga', ouvirRec);
      const secreto = L.modos.secs[0], golpeIni = L.golpe;
      reg('KK13 Kamui: com o Mangekyō e 40 de chakra, `I+O → trás → frente → L` liga (golpe `secreto:kamui`), gasta 40 e recarrega 90 s', golpeIni?.nome === 'secreto:kamui' && secreto?.id === 'kamui' && Math.abs(gastoK - 40) <= 2 && Math.abs(L.modos.recargas.get('kamui') - 5400) <= 20 && rec.some((x) => x.tempoMax === 90), `${golpeIni?.nome} · gasto ${gastoK.toFixed(1)}`);
      const frAfter = fr, q0 = L.quadros; let ghosts = 0, frEnd = null;
      const passoV = (n) => { for (let i = 0; i < n; i++) { passo(1); const vv = ent('kamui')[0]; if (vv) ghosts = Math.max(ghosts, vv.fantasmas.length); if (frEnd === null && !L.golpe) frEnd = fr; } };
      ate(() => ent('kamui').length > 0, 40); const frV = fr; const vort = ent('kamui')[0];
      const listas = [s.inimigos, s.jogadores, L.alvosCache, A.alvosCache, extras, lista];
      reg('KK13 Kamui: o vórtice é uma entidade sem colisão (sem `receberGolpe`), fora de toda lista de alvo, centrado no inimigo mais próximo à frente (±4 px)', !!vort && typeof vort.receberGolpe !== 'function' && !listas.some((l) => l.includes(vort)) && Math.abs(vort.x - xA0) <= 4 && Math.abs(vort.y - A.y) <= 4, `${!!vort} · centro ${vort?.x?.toFixed(0)}/${xA0.toFixed(0)}`);
      // golpe corpo a corpo inimigo sobre o vórtice (o Kakashi está a 120 px): não o atinge
      const mel = { nome: 'melee_inimigo', anim: 'ataque1', inicio: 2, ativo: 8, recuperacao: 6, dano: 5, empurrao: 0, pausa: 0, caixa: { x: 0, largura: 30, profundidade: 40, alturaMax: 90 } };
      const longeV = novoInimigo(A, vort.x + 30, vort.y + 30); longeV.olhar = -1; longeV.vidaMax = longeV.vida = 99999; longeV.usarGolpe('ataque1', mel); passoV(10);
      reg('KK13 Kamui: golpe corpo a corpo inimigo sobre o vórtice não o atinge (sem colisão, segue vivo)', vort.vivo, `${vort.vivo}`);
      longeV.destruir(); extras.splice(extras.indexOf(longeV), 1); s.inimigos = s.inimigos.filter((q) => q !== longeV);
      // superarmadura: um golpe que derrubaria leva dano mas não interrompe
      const vK = L.vida; const rK = L.receberGolpe(atirador, { nome: 'forte', dano: 30, derruba: true, empurrao: 20, evento: novoEvento() });
      reg('KK13 Kamui: superarmadura — um golpe que derrubaria leva dano mas não interrompe nem derruba o Kakashi', rK === true && L.vida < vK && L.estado === 'golpe' && L.golpe?.nome === 'secreto:kamui', `${rK} · ${L.estado}/${L.golpe?.nome}`);
      let pDentroX = null; passoV(1);
      for (let i = 0; i < 25; i++) { if (!pDentro.vivo && pDentroX === null) pDentroX = pDentro.x; passoV(1); }
      passoV(90); passoV(35);
      const duracaoGolpe = frEnd === null ? -1 : frEnd - frAfter + q0, totalComando = frEnd === null ? -1 : frEnd - frCmd;
      const dB1 = Math.hypot(B.x - A.x, (B.y - A.y) * 2.2);
      const evsA = A.log.map((x) => x.ev.split(':').pop()).join(',');
      const f1 = A.log[0].f - frV, f6 = A.log[A.log.length - 1].f - frV;
      reg('KK13 Kamui: puxa o alvo dentro do raio (B de ' + dB0.toFixed(0) + ' px passou a ' + dB1.toFixed(0) + ' px do centro) e NÃO mexe no que está fora (C, a 220 px)', dB1 < dB0 - 30 && dB1 < 25 && C.x === xC0 && C.y === yC0 && A.x === xA0, `${dB0.toFixed(0)} → ${dB1.toFixed(0)} · C ${C.x.toFixed(0)}/${xC0.toFixed(0)}`);
      reg('KK13 Kamui: 6 acertos (k1..k6, dano 22, sem derrubar) no alvo do centro, ≥ 5 no puxado; quem está fora (C) não leva nenhum', A.hits === 6 && evsA === 'k1,k2,k3,k4,k5,k6' && A.log.every((x) => x.dano === 22 && !x.derruba) && B.hits >= 5 && C.hits === 0, `A ${A.hits}/${evsA} · B ${B.hits} · C ${C.hits}`);
      reg('KK13 Kamui: os acertos são espalhados — o 1º em ~8 quadros e o último em ~91 depois do vórtice nascer', f1 >= 6 && f1 <= 10 && f6 >= 86 && f6 <= 96 && A.log.slice(1).every((x, i) => x.f - A.log[i].f >= 12), `1º ${f1} · último ${f6} · intervalos ${A.log.slice(1).map((x, i) => x.f - A.log[i].f)}`);
      reg('KK13 Kamui: comum com pouca vida (5) é engolido — vira KO (1 derrotado), SEM corpo no chão (invisível, `engolido`) e o fantasma girou para dentro do vórtice', D.estado === 'ko' && D.engolido === true && D.corpo.visible === false && kos.length === 1 && ghosts >= 1, `${D.estado} · visível ${D.corpo.visible} · KOs ${kos.length} · fantasmas ${ghosts}`);
      reg('KK13 Kamui: chefe só leva dano — perde vida e continua vivo (nunca engolido) mesmo com vida baixa (60), sem morrer pelo vórtice', CH.vivo && CH.vida > 0 && CH.vida < 60 && !CH.engolido && CH.corpo.visible && CH.hits >= 1 && CH.estado !== 'ko', `vida ${CH.vida}/60 · ${CH.estado} · acertos ${CH.hits}`);
      reg('KK13 Kamui: absorve projétil inimigo que entra no raio (inclusive com `atravessa`: some perto da borda, x ≥ centro + 60) — e não o que passa fora do raio (controle: segue e atravessa)', !pDentro.vivo && pDentroX !== null && pDentroX >= xA0 + 60 && pFora.percorrido > 300 && Math.abs(pFora.y - (A.y + dyF)) < 6, `dentro morreu em x ${pDentroX?.toFixed(0)} (centro ${xA0.toFixed(0)}) · fora x ${pFora.x.toFixed(0)} percorreu ${pFora.percorrido.toFixed(0)}`);
      reg('KK13 Kamui: quebra o objeto frágil de cenário dentro do raio e deixa o de fora (controle)', !objDentro.vivo && objFora.vivo && (real ? true : objDentro.chamadas >= 1) && objFora.chamadas === 0, `dentro vivo ${objDentro.vivo} · fora vivo ${objFora.vivo} · real ${!!real}`);
      reg('KK13 Kamui: o golpe dura ~120 quadros (inicio 12 + ativo 100 + recuperação 8); do comando I+O até o fim passam ' + totalComando + ' quadros', duracaoGolpe >= 116 && duracaoGolpe <= 126 && totalComando >= 125 && totalComando <= 140, `golpe ${duracaoGolpe.toFixed(1)} · comando até o fim ${totalComando}`);
      reg('KK13 Kamui: ao acabar o golpe o Mangekyō desliga (`encerra`) e o secreto some; nenhum vórtice ou fantasma sobra', !L.modos.amp && !L.modos.ativo('mangekyo') && L.modos.secs.length === 0 && ent('kamui').length === 0 && !vort.vivo && vort.fantasmas.length === 0, `${L.modos.amp?.id} · secs ${L.modos.secs.length}`);
      fA(); fB(); fC(); fD(); fCH(); faxina();
      // sem alvo: o centro fica 0,6 × alcance à frente; o inimigo a 350 px fica fora
      const sa = prep(350); const fsa = contar(sa); L.modos.ativar('mangekyo'); passo(2); L.modos.recargas.clear(); L.chakra = L.chakraMax; comandoKamui();
      ate(() => ent('kamui').length > 0, 40); const vs = ent('kamui')[0]; const xs0 = sa.x; passo(100);
      reg('KK13 Kamui: sem inimigo ao alcance (≤ 300) o centro fica 180 px (0,6 × 300) à frente; o inimigo a 350 px fica de fora (nada o puxa nem o fere)', !!vs && Math.abs(vs.x - (L.x + 180)) <= 4 && sa.hits === 0 && sa.x === xs0, `centro dx ${vs ? (vs.x - L.x).toFixed(0) : '-'} · acertos ${sa.hits}`);
      fsa();
      // limparCombate no meio apaga o vórtice (e o fantasma) e desliga o Mangekyō; nada mais acerta
      const m = prep(120); const fm = contar(m); L.modos.ativar('mangekyo'); passo(2); L.modos.recargas.clear(); L.chakra = L.chakraMax; comandoKamui(); passo(40);
      const vm = ent('kamui')[0]; const hitsAntes = m.hits; const xm = m.x;
      L.limparCombate('destruir'); passo(60);
      reg('KK13 limparCombate no meio apaga o vórtice, encerra o secreto e o Mangekyō, e nada mais acerta nem puxa', !!vm && hitsAntes >= 1 && !vm.vivo && ent('kamui').length === 0 && !L.modos.amp && L.modos.secs.length === 0 && m.hits === hitsAntes, `${!!vm} · ${vm?.vivo} · acertos ${hitsAntes}→${m.hits}`);
      fm(); faxina();
    } finally { soltar(); for (let i = lista.length - 1; i >= 0; i--) if (lista[i].chamadas !== undefined) lista.splice(i, 1); }
  });

  // ---------- KK15: correções do juiz (chefe, persegue, absorção, Sharingan do Sasuke, I+L sem cópia, limpeza e morte com vórtice e cães) ----------
  tentar('KK15 correções', () => {
    const sdK = L.def.secretos.kamui.golpes.kamui;
    const gNinken = L.def.golpes.sequencia_cima_pulo;
    // (1) chefe: o acerto do Kamui que o mataria vira dano até `vida - 1` (perde vida, nunca morre)
    {
      const A = prep(120); const fA = contar(A); A.chefe = true; A.vidaMax = 5000; A.vida = 30;
      L.chakra = L.chakraMax; L.modos.ativar('mangekyo'); passo(2); L.modos.recargas.clear(); L.chakra = L.chakraMax; comandoKamui();
      ate(() => ent('kamui').length > 0, 40); passo(110);
      reg('KK15 Kamui: chefe com 30 de vida (acertos de 22) NÃO é poupado de graça nem morre — o acerto letal é reduzido e ele fica com 1 de vida', A.vivo && A.vida === 1 && A.estado !== 'ko' && !A.engolido && A.hits >= 1, `vida ${A.vida} · acertos ${A.hits} · ${A.estado}`);
      fA(); faxina();
    }
    // controle negativo: comum com a mesma vida (30) MORRE e é engolido
    {
      const A = prep(120); const fA = contar(A); A.vidaMax = 5000; A.vida = 30;
      L.chakra = L.chakraMax; L.modos.ativar('mangekyo'); passo(2); L.modos.recargas.clear(); L.chakra = L.chakraMax; comandoKamui();
      ate(() => ent('kamui').length > 0, 40); passo(110);
      reg('KK15 Kamui (controle): comum com a mesma vida (30) morre e é engolido', A.estado === 'ko' && A.engolido === true, `vida ${A.vida} · ${A.estado}`);
      fA(); faxina();
    }
    // (2) persegue ignora alvo invencível e alvo caído (controle: o mesmo alvo vulnerável é perseguido)
    const lobo = (modo) => {
      const B = prep(300); const fB = contar(B); const A = novoInimigo(B, L.x + 190, L.y + 50);   /* o lobo nasce a 60 px (saidaX): o alvo lateral fica mais longe para ele curvar */ const fA = contar(A); A.olhar = -1;
      B.y = L.y; protegerOutros(B);
      if (modo === 'invencivel') A.invencivel = 99999;
      if (modo === 'caido') { A.invencivel = 0; A.mudar('caido'); }   // já caído quando o lobo sai (o laço abaixo o mantém caído)
      L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.especial();
      for (let i = 0; i < 160; i++) {   // o lobo sai em `inicio` 17
        passo(1);
        if (modo === 'caido') { A.invencivel = 0; if (A.estado !== 'caido') A.mudar('caido'); }   // o alvo caído se levanta sozinho (`levantando`): volta ao chão a cada quadro
        if (modo === 'invencivel') A.invencivel = 99999;
      }
      const r = { A: A.hits, B: B.hits, Ay: A.y - L.y }; fA(); fB(); faxina(); return r;
    };
    const lv = lobo('vulneravel'), li = lobo('invencivel'), lc = lobo('caido');
    reg('KK15 persegue (controle): com o alvo lateral vulnerável o lobo curva para ele e o acerta, sem chegar ao alvo reto', lv.A === 1, JSON.stringify(lv));
    reg('KK15 persegue: ignora o alvo invencível (ele não leva nada) e segue para o alvo seguinte', li.A === 0 && li.B === 1, JSON.stringify(li));
    reg('KK15 persegue: ignora o alvo caído (nada nele) e segue para o alvo seguinte', lc.A === 0 && lc.B === 1, JSON.stringify(lc));
    // (3) Kamui absorve projétil de inimigo que já está em KO
    {
      const A = prep(120); const fA = contar(A);
      const gP = { nome: 'shuriken_inimiga', dano: 5, empurrao: 0, pausa: 1, projetil: { forma: 'kunai', velocidade: 50, alcance: 900, altura: 30, profundidade: 14, alturaMax: 50, atravessa: true } };
      const at = novoInimigo(A, A.x + 400, A.y);
      const pr = new Projetil(at, { ...gP, evento: novoEvento() }, { x: A.x + 200, y: A.y, z: 30, vx: -50, vy: 0 }); at.projeteis.push(pr);
      at.invencivel = 0; at.vida = 1; at.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, evento: novoEvento() }); ate(() => at.estado === 'ko', 90);
      const ko = at.estado === 'ko', antes = pr.vivo;
      L.chakra = L.chakraMax; L.modos.ativar('mangekyo'); passo(2); L.modos.recargas.clear(); L.chakra = L.chakraMax; comandoKamui();
      passo(110);
      reg('KK15 Kamui: absorve o projétil de um inimigo que já está em KO (a bala foi disparada em vida)', ko && antes && !pr.vivo && pr.x < A.x + 120, `ko ${ko} (${at.estado}/${at.vida}/${at.vivo}) · vivo antes ${antes} · vivo depois ${pr.vivo} · x ${pr.x.toFixed(0)}`);
      fA(); faxina();
    }
    // (4d) repetir o comando do Sharingan do Sasuke NÃO desliga (sem drenoChakra): o Kakashi desliga (controle em KK10)
    {
      const A = prep(300); const S = novoInimigo(A, L.x + 600, L.y); S.def = Dados.personagem(s, 'sasuke'); S.chakra = S.chakraMax;
      const S2 = new Lutador(s, Dados.personagem(s, 'sasuke'), { x: L.x + 700, y: L.y, equipe: 'inimigo', olhar: -1 }); S2.vidaMax = S2.vida = 99999; s.inimigos.push(S2); extras.push(S2);
      S2.chakra = S2.chakraMax; S2.modos.recargas.clear(); S2.modos.usados.clear();
      const r1 = S2.modos.ativar('sharingan'); passo(2); const id1 = S2.modos.amp?.id; S2.modos.recargas.clear();
      const r2 = S2.modos.ativar('sharingan'); passo(2);
      reg('KK15 Sasuke: repetir o comando do Sharingan não o desliga (sem drenoChakra); só o do Kakashi alterna', r1 === true && id1 === 'sharingan' && S2.modos.amp?.id === 'sharingan' && !S2.def.amplificacoes?.sharingan?.drenoChakra, `${r1}/${id1} → ${r2}/${S2.modos.amp?.id}`);
      faxina();
    }
    // (4c) I+L sem cópia: avisa "Sem cópia", não gasta, não abre comando, não estraga a Defesa/Kawarimi nem o I+O
    kaw = true;
    try {
      const e = prep(100); dicas.length = 0; L.copia = null; L.kawarimiRecarga = 0; L.chakra = L.chakraMax; const c0 = L.chakra;
      aperta('defesa'); tecla('jutsu'); passo(2);
      const semGolpe = !L.golpe && Math.abs(c0 - L.chakra) < 0.5 && dicas.includes('Sem cópia') && !L.modos.amp && !L.modos.secs.length && !C.cmd;
      soltar(); passo(4);
      aperta('defesa'); passo(2);
      const r = L.receberGolpe(e, { nome: 'soco', dano: 5, evento: novoEvento() });
      reg('KK15 I+L sem cópia: avisa "Sem cópia", nada gasto, nenhum comando/modo aberto, e a Defesa seguinte ainda faz Kawarimi', semGolpe && r === 'kawarimi', `${semGolpe} · ${r} · ${dicas.join('|')}`);
      soltar(); passo(10);
      const p2 = prep(100); L.chakra = L.chakraMax; L.modos.recargas.clear();
      aperta('defesa'); tecla('jutsu'); passo(2); soltar(); passo(3);
      ligarSharingan();
      reg('KK15 I+L sem cópia não estraga o I+O: logo depois o `I+O` liga o Sharingan normalmente (e o I+O de novo ainda desliga)', L.modos.amp?.id === 'sharingan', `${L.modos.amp?.id}`);
    } finally { kaw = false; soltar(); }
    // (4b) limparCombate('troca') com vórtice, cães e clone explosivo vivos: nada fica na cena
    const cena = () => ({ ents: L.projeteis.filter((p) => p.entidade).length, proj: L.projeteis.length });
    {
      const a = prep(100); L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_cima_pulo(); ate(() => ent('ninken').length > 0, 60);
      const caes = ent('ninken')[0]; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
      iniciarKamui(L, sdK); const vort = L.projeteis.find((p) => p.kamui); passo(10);
      criarCloneExplosivo(L, { cloneExplosivo: { atraso: 400 }, nome: 'x', evento: novoEvento() }); const cl = L.projeteis.find((p) => p.cloneExplosivo);
      const antes = cena(); const filhos = s.children.list.length;
      L.limparCombate('troca'); passo(5);
      reg('KK15 limparCombate(\'troca\') com vórtice + cães + clone vivos: tudo some e a lista de entidades fica vazia', !!caes && !!vort && antes.ents >= 3 && !caes.vivo && !vort.vivo && !cl.vivo && L.projeteis.length === 0 && vort.fantasmas.length === 0, `antes ${JSON.stringify(antes)} · depois ${JSON.stringify(cena())}`);
      reg('KK15 limparCombate(\'troca\'): nenhum desenho do vórtice/cães sobra na cena (objetos gráficos destruídos)', vort.obj === null && caes.obj === null && cl.obj === null, `${vort.obj} ${caes.obj} ${cl.obj}`);
      faxina();
    }
  });

  // ---------- KK16: folhas de efeito e olhos (docs/SPEC_kakashi_fx.md): lobo, dragão, cabo, Ninken, Raikiri, Kamui e olhos; cada uma com fallback em código ----------
  tentar('KK16 folhas', () => {
    const CHAVES = ['fx:lobo_raio', 'fx:dragao_agua', 'fx:cabo_raio', 'fx:ninken', 'fx:raikiri', 'fx:kamui', 'fx:olho_sharingan', 'fx:olho_mangekyo'];
    const faltam = CHAVES.filter((c) => !s.textures.exists(c));
    reg('KK16 as 8 folhas (lobo, dragão, cabo, ninken, raikiri, kamui, olho sharingan e mangekyo) estão carregadas', faltam.length === 0, faltam.join() || 'todas');
    const SpriteC = Phaser.GameObjects.Sprite;
    const nFx = (chave) => s.children.list.filter((o) => o.active && o.texture?.key === chave).length;
    // simula a folha ausente (BootScene não carregou): textures.exists devolve false só para as chaves dadas; restaura sempre
    const semFolha = (chaves, fn) => { const tm = s.textures, o = tm.exists; tm.exists = function (k) { return chaves.includes(k) ? false : o.call(this, k); }; try { return fn(); } finally { tm.exists = o; } };
    const ehGraf = (o) => !!o && o instanceof Phaser.GameObjects.Graphics;
    const quadro = (o) => Number(o.frame.name);

    // ----- lobo e dragão -----
    {
      prep(700); TECLAS.especial(); let lobo = null; for (let i = 0; i < 40 && !lobo; i++) { passo(1); lobo = L.projeteis.find((p) => p.forma === 'lobo' && p.vivo); }
      reg('KK16 lobo: o projétil cria sprite com a textura fx:lobo_raio (não Graphics), em laço, e a caixa de acerto segue a de hoje (raio 12)', !!lobo && !lobo.graf && lobo.obj instanceof SpriteC && lobo.obj.texture.key === 'fx:lobo_raio' && lobo.obj.anims.isPlaying && lobo.raio === 12 && !lobo.obj.flipX && Math.abs(lobo.obj.x - lobo.x) <= 1 && Math.abs(lobo.obj.y - (lobo.y - lobo.z)) <= 1, `${lobo?.obj?.texture?.key} · graf ${lobo?.graf}`);
      calma(); passo(5); prep(700); let dr = null; TECLAS.sequencia(); for (let i = 0; i < 60 && !dr; i++) { passo(1); dr = L.projeteis.find((p) => p.forma === 'dragao_agua' && p.vivo); }
      reg('KK16 dragão: o projétil cria sprite com a textura fx:dragao_agua (não Graphics), raio 22, sem `persegue` só espelha pela direção (sem rotação)', !!dr && !dr.graf && dr.obj instanceof SpriteC && dr.obj.texture.key === 'fx:dragao_agua' && dr.p.persegue === undefined && dr.obj.rotation === 0 && !dr.obj.flipX && dr.raio === 22, `${dr?.obj?.texture?.key} · rot ${dr?.obj?.rotation}`);
      calma(); passo(5);
      // direção: lobo perseguindo para a esquerda (e, de controle, para a direita): o vetor da imagem (flipX + rotação) bate com a velocidade
      for (const lado of [-1, 1]) {
        const e = prep(200); const sy = e.y + 40 <= s.chao.yMax ? 1 : -1; e.x = L.x + 200 * lado; e.y = noChao(L.y + 40 * sy); L.olhar = lado;
        const f = contar(e);
        const p = new Projetil(L, { ...L.def.golpes.especial, evento: novoEvento() }, { x: L.x + lado * 18, y: L.y, z: 30, vx: 300 * lado, vy: 0 }); L.projeteis.push(p);
        let melhor = 1, curvou = false, flipOk = true, n = 0;
        for (let i = 0; i < 120 && p.vivo; i++) {
          passo(1); if (!p.vivo) break; n++;
          const v = Math.hypot(p.vx, p.vy), fx = p.obj.flipX ? -1 : 1, dir = [fx * Math.cos(p.obj.rotation), fx * Math.sin(p.obj.rotation)];
          melhor = Math.min(melhor, (dir[0] * p.vx + dir[1] * p.vy) / v); curvou = curvou || Math.abs(p.vy) > 40; flipOk = flipOk && p.obj.flipX === (p.vx < 0);
        }
        reg(`KK16 lobo perseguindo para ${lado < 0 ? 'a esquerda' : 'a direita'}: flipX = ${lado < 0} e a imagem aponta para a velocidade (cosseno mínimo ${melhor.toFixed(3)} ≥ 0,98), curva em profundidade e acerta`, n > 5 && curvou && flipOk && melhor >= 0.98 && e.hits === 1, `${n} quadros · curvou ${curvou} · flip ${flipOk} · cos ${melhor.toFixed(3)} · acertos ${e.hits}`);
        f(); calma(); faxina();
      }
      // fallback: sem a textura o projétil cai no Graphics em código
      prep(700); let lg = null; semFolha(['fx:lobo_raio'], () => { TECLAS.especial(); for (let i = 0; i < 40 && !lg; i++) { passo(1); lg = L.projeteis.find((p) => p.forma === 'lobo' && p.vivo); } });
      reg('KK16 lobo sem a folha: cai no Graphics em código (graf, sem sprite)', !!lg && lg.graf === true && ehGraf(lg.obj), `${lg?.graf}`);
      calma(); passo(5); prep(700); let dg = null; semFolha(['fx:dragao_agua'], () => { TECLAS.sequencia(); for (let i = 0; i < 60 && !dg; i++) { passo(1); dg = L.projeteis.find((p) => p.forma === 'dragao_agua' && p.vivo); } });
      reg('KK16 dragão sem a folha: cai no Graphics em código (graf, sem sprite)', !!dg && dg.graf === true && ehGraf(dg.obj), `${dg?.graf}`);
      calma(); passo(5);
    }

    // ----- cabo do Raiden (cruzamento: do mão do dono até a mão do clone) -----
    {
      const dadosCabo = () => { const cz = ent('cruzamento')[0]; if (!cz) return null; const p = cz.pontasCabo(); return { cz, p, d: Math.hypot(p.x1 - p.x0, p.y1 - p.y0) }; };
      const e = prep(60); const f = contar(e); TECLAS.sequencia_cima();
      let visto = 0, okLarg = 0, maxDif = 0, orig = true, semGr = true, prof = true, maxSprites = 0, ultimoCortado = true;
      for (let i = 0; i < 40; i++) {
        passo(1); const dc = dadosCabo();
        if (dc && L.caboSpr) {
          visto++; const sps = [L.caboSpr, ...(L.caboMais || [])], corte = sps.reduce((t, sp) => t + (sp._crop?.width ?? 0), 0), fw = L.caboSpr.frame.width; maxSprites = Math.max(maxSprites, sps.length);
          const dif = Math.abs(corte - dc.d); maxDif = Math.max(maxDif, dif); if (dif <= 4 && sps.length === Math.ceil(dc.d / fw) && sps.every((sp, j) => sp.scaleX === 1 && sp.scaleY === 1 && sp.isCropped && sp._crop.width <= fw && (j === sps.length - 1 || sp._crop.width === fw))) okLarg++;
          orig = orig && L.caboSpr.originX === 0 && L.caboSpr.originY === 0.5 && L.caboSpr.displayHeight === L.caboSpr.frame.height && L.caboSpr.texture.key === 'fx:cabo_raio' && L.caboSpr.anims.isPlaying && Math.abs(L.caboSpr.x - dc.p.x0) <= 1 && Math.abs(L.caboSpr.y - dc.p.y0) <= 1;
          semGr = semGr && !L.caboGr; prof = prof && L.caboSpr.depth === PROF.LUTADORES + L.y + 1;
        }
      }
      reg('KK16 Raiden: o sprite fx:cabo_raio liga a mão do dono à do clone (origem 0/0,5 na mão, em laço, sem Graphics); o CORTE (setCrop, escala 1) soma a distância entre as mãos (±4 px) e passa de 1 sprite quando a distância > 112', visto >= 10 && okLarg === visto && orig && semGr && prof && maxSprites >= 2, `${visto} quadros · certos ${okLarg} · dif máx ${maxDif.toFixed(2)} · máx sprites ${maxSprites} · origem ${orig}`);
      passo(40);
      reg('KK16 Raiden: ao fim do golpe os sprites do cabo e o clone somem (nada com fx:cabo_raio na cena)', !L.caboSpr && !(L.caboMais || []).length && nFx('fx:cabo_raio') === 0 && ent('cruzamento').length === 0, `${nFx('fx:cabo_raio')} · ${ent('cruzamento').length}`);
      f(); calma(); passo(5); faxina();
      // sem `cabo.pontos`: mão fixa atrás do quadril (x − 20, 50 acima do chão); com `cabo.pontos` fictício: segue o quadro da tira (±1 px), null/anim fora da lista = ponto fixo
      { const e2 = prep(60); const gd = L.def.golpes.sequencia_cima; const pontosReais = gd.cabo.pontos; delete gd.cabo.pontos; L.chakra = L.chakraMax; TECLAS.sequencia_cima(); passo(3); const cz = ent('cruzamento')[0]; const p0 = cz.pontasCabo(); if (pontosReais) gd.cabo.pontos = pontosReais;
        reg('KK16 Raiden sem `cabo.pontos`: a ponta do cabo no dono fica no ponto fixo atrás do quadril (x − 20, 50 acima do chão)', Math.abs(p0.x0 - (L.x - 20)) <= 1.5 && Math.abs(p0.y0 - (L.y - L.z - 50)) <= 1.5, `${p0.x0 - L.x}/${p0.y0 - L.y}`);
        gd.cabo.pontos = { raiden: [[100, 70], [101, 71], [102, 72], null, [104, 74]] };
        try { let ok = 0, n = 0, nulo = 0; for (let i = 0; i < 30; i++) { passo(1); const c = ent('cruzamento')[0]; if (!c || L.estado !== 'golpe') break; const nome = L.corpo.anims.currentAnim?.key.split(':')[1], q = Number(L.corpo.frame.name), pt = gd.cabo.pontos.raiden[q]; const p = c.pontasCabo(); n++;
            if (pt) { if (Math.abs(p.x0 - (L.x + L.olhar * (pt[0] - 96))) <= 1.01 && Math.abs(p.y0 - (L.y - L.z - (132 - pt[1]))) <= 1.01) ok++; } else { nulo++; if (Math.abs(p.x0 - (L.x - 20)) <= 1.5) ok++; } }
          reg('KK16 Raiden com `cabo.pontos` (números de teste): a ponta do cabo no dono segue o quadro da tira (±1 px) e quadro null cai no ponto fixo', n >= 10 && ok === n, `${ok}/${n} · nulos ${nulo}`);
        } finally { if (pontosReais) gd.cabo.pontos = pontosReais; else delete gd.cabo.pontos; }
        calma(); passo(5); faxina(); }
      // para a esquerda: o raio não fica de cabeça para baixo (flipY quando a ponta fica à esquerda) e o ângulo aponta para a mão do clone
      prep(60); L.olhar = -1; L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_cima(); let esq = false, ang = true, falhaA = '';
      for (let i = 0; i < 30; i++) { passo(1); const dc = dadosCabo(); if (dc && L.caboSpr && dc.d >= 2) { const { x0, y0, x1, y1 } = dc.p; esq = true;   /* d < 2: as mãos se cruzam no mesmo pixel, sem direção */ const okA = L.caboSpr.flipY === (x1 < x0) && Math.abs(Math.cos(L.caboSpr.rotation) - (x1 - x0) / Math.hypot(x1 - x0, y1 - y0)) < 0.01; if (!okA && !falhaA) falhaA = `q${L.corpo.frame.name} ${x0},${y0}→${x1},${y1} flipY ${L.caboSpr.flipY} rot ${L.caboSpr.rotation.toFixed(2)}`; ang = ang && okA; } }
      reg('KK16 Raiden para a esquerda: a imagem aponta para a mão do clone (cosseno da rotação) e usa flipY quando a ponta fica à esquerda', esq && ang, `${esq} · ${ang} ${falhaA}`);
      calma(); passo(5);
      // sem a folha: a linha em código (Graphics) continua
      prep(60); let gr = false, sp = false; semFolha(['fx:cabo_raio'], () => { L.chakra = L.chakraMax; TECLAS.sequencia_cima(); for (let i = 0; i < 30; i++) { passo(1); gr = gr || (!!L.caboGr && L.caboGr.commandBuffer.length > 0); sp = sp || !!L.caboSpr; } });
      reg('KK16 Raiden sem a folha: o cabo volta a ser a linha em código (Graphics, sem sprite)', gr && !sp, `gráfico ${gr} · sprite ${sp}`);
      calma(); passo(5);
      // limparCombate('troca') no meio da corrida: cabo, clone e entidade somem
      prep(60); L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_cima(); ate(() => !!L.caboSpr, 40); passo(8); const tinha = !!L.caboSpr, czm = ent('cruzamento')[0], temClone = !!czm?.sprite;
      L.limparCombate('troca'); calma(); passo(5);
      reg('KK16 limparCombate(\'troca\') no meio do Raiden: cabo, clone e entidade somem', tinha && temClone && !L.caboSpr && !(L.caboMais || []).length && nFx('fx:cabo_raio') === 0 && ent('cruzamento').length === 0 && czm.sprite === null, `${tinha} · ${temClone} · ${nFx('fx:cabo_raio')}`);
      calma(); passo(5); faxina();
    }

    // ----- Ninken -----
    {
      const a = prep(60); const fa = contar(a); const b = novoInimigo(a, L.x + 120, L.y); const fb = contar(b);
      TECLAS.sequencia_cima_pulo(); passo(8);
      const caes = ent('ninken');
      reg('KK16 Ninken: 1 sprite fx:ninken por alvo preso (2 alvos → 2 sprites), com o pé (âncora base) no pé do alvo e profundidade de lutador pelo y do alvo', caes.length === 2 && caes.every((c) => c.obj instanceof SpriteC && c.obj.texture.key === 'fx:ninken' && c.obj.originY === 1 && Math.abs(c.obj.y - c.alvo.y) <= 1 && Math.abs(c.obj.depth - (PROF.LUTADORES + c.alvo.y)) <= 1) && nFx('fx:ninken') === 2, `${caes.length} · ${nFx('fx:ninken')}`);
      reg('KK16 Ninken: o cão fica do lado do Kakashi, virado para o alvo (flipX só se o Kakashi olha para a esquerda)', caes.every((c) => c.obj.x < c.alvo.x && c.obj.flipX === false), caes.map((c) => `${(c.obj.x - c.alvo.x).toFixed(0)}/${c.obj.flipX}`).join());
      const vistos = new Set(); const q4 = [];
      for (let i = 0; i < 200; i++) { passo(1); for (const c of caes) vistos.add(quadro(c.obj)); if (i > 40) q4.push(caes.every((c) => c.vivo && quadro(c.obj) === 4)); }
      reg('KK16 Ninken: toca q0–q4 e SEGURA o q4 durante toda a prisão (a 240 quadros do golpe ainda q4, amarrado e preso)', [0, 1, 2, 3, 4].every((q) => vistos.has(q)) && !vistos.has(5) && q4.every(Boolean) && a.status.tem('amarrado') && b.status.tem('amarrado'), `quadros vistos ${[...vistos]} · q4 segurado ${q4.filter(Boolean).length}/${q4.length}`);
      const vistos5 = new Set(); let n = 0; while (a.status.tem('amarrado') && n < 200) { passo(1); n++; for (const c of caes) if (c.vivo) vistos5.add(quadro(c.obj)); }
      for (let i = 0; i < 30; i++) { passo(1); for (const c of caes) if (c.vivo) vistos5.add(quadro(c.obj)); }
      reg('KK16 Ninken: ao soltar toca o q5 e destrói; 1 s depois não sobra nada (sprites, entidades)', vistos5.has(5) && caes.every((c) => !c.vivo && c.obj === null) && ent('ninken').length === 0 && nFx('fx:ninken') === 0, `q5 ${vistos5.has(5)} · vivos ${caes.filter((c) => c.vivo).length} · ${nFx('fx:ninken')}`);
      fa(); fb(); faxina();
      // chefe só fica lento (sem prisão): o cão toca, solta e some sozinho
      const h = prep(100); h.chefe = true; const fh = contar(h); TECLAS.sequencia_cima_pulo(); passo(70);
      reg('KK16 Ninken contra chefe (sem prisão): o cão solta ao fim do q4 e some em ~1 s', h.hits === 1 && !h.status.tem('amarrado') && nFx('fx:ninken') === 0 && ent('ninken').length === 0, `${h.hits} · ${nFx('fx:ninken')}`);
      h.chefe = false; fh();
      // sem a folha: o desenho em código
      const g = prep(60); const fg = contar(g); L.chakra = L.chakraMax; L.modos.recargas.clear(); let cg = null; semFolha(['fx:ninken'], () => { TECLAS.sequencia_cima_pulo(); passo(8); cg = ent('ninken')[0]; });
      reg('KK16 Ninken sem a folha: cai no desenho em código (Graphics, nenhum sprite fx:ninken)', !!cg && ehGraf(cg.obj) && cg.folha === false && nFx('fx:ninken') === 0, `${!!cg} · folha ${cg?.folha}`);
      fg(); calma(); passo(5); faxina();
      // limparCombate('troca') no meio
      const t = prep(60); L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_cima_pulo(); passo(20); const tinha = nFx('fx:ninken');
      L.limparCombate('troca'); passo(5);
      reg('KK16 limparCombate(\'troca\') no meio do Ninken: nenhum sprite sobra', tinha >= 1 && nFx('fx:ninken') === 0 && ent('ninken').length === 0, `${tinha} → ${nFx('fx:ninken')}`);
      calma(); passo(5); faxina();
    }

    // ----- Raikiri -----
    {
      const gd = L.def.golpes.sequencia_baixo_pulo, hand = () => (L.corridaAtiva ? gd.corrida.ponto : [gd.brilho.x, gd.brilho.y]);
      const e = prep(80); const f = contar(e); TECLAS.sequencia_baixo_pulo(); const anims = {}; let maosOk = true, fx = 0;
      for (let i = 0; i < 160 && e.hits < 2; i++) {
        passo(1);
        if (L.brilhoFx?.visible) { anims[L.animAtual] = (anims[L.animAtual] || 0) + 1; fx++; const lp = gd.brilho.pontos?.[L.animAtual], q = lp ? lp[Number(L.corpo.frame?.name)] : null, esc = L.def.desenho?.escala ?? 1, pt = (!L.corridaAtiva && q) ? [(q[0] - 96) * esc, (132 - q[1]) * esc] : hand(); maosOk = maosOk && L.brilhoFx.texture.key === 'fx:raikiri' && Math.abs(L.brilhoFx.x - (L.x + L.olhar * pt[0])) <= 1.5 && Math.abs(L.brilhoFx.y - (L.y - L.z - pt[1])) <= 1.5 && L.brilhoFx.originX === 0.5 && L.brilhoFx.originY === 0.5 && !L.faiscas?.visible; }
      }
      reg('KK16 Raikiri: o sprite fx:raikiri fica na mão (brilho.pontos por quadro / ponto da corrida) nas anims raikiri_correr e raikiri, sem o brilho em código', maosOk && fx > 0 && anims.raikiri_correr > 0 && anims.raikiri > 0, JSON.stringify(anims));
      passo(40);
      reg('KK16 Raikiri: depois do golpe o sprite some (nada com fx:raikiri na cena)', !L.brilhoFx && nFx('fx:raikiri') === 0, `${!!L.brilhoFx} · ${nFx('fx:raikiri')}`);
      f(); calma(); passo(5);
      // carga (segura o Pulo): raikiri_carga também leva a folha; ao soltar volta
      const c = prep(80); const fc = contar(c);
      k.defesa._justDown = true; k.defesa.isDown = true; passo(1); k.baixo._justDown = true; k.baixo.isDown = true; passo(1); k.defesa.isDown = false; k.baixo.isDown = false;
      k.pulo._justDown = true; k.pulo.isDown = true; passo(2); let carga = false, cargaTex = false;
      for (let i = 0; i < 60; i++) { passo(1); if (L.animAtual === 'raikiri_carga' && L.brilhoFx?.visible) { carga = true; cargaTex = L.brilhoFx.texture.key === 'fx:raikiri'; } }
      k.pulo.isDown = false; passo(300); soltar();
      reg('KK16 Raikiri: na anim raikiri_carga (segurando o Pulo) o sprite fx:raikiri também está na mão; depois do golpe some', carga && cargaTex && !L.brilhoFx && nFx('fx:raikiri') === 0, `${carga} · ${cargaTex} · ${nFx('fx:raikiri')}`);
      fc(); calma(); passo(5); faxina();
      // espelhado (Kakashi olhando para a esquerda)
      const m = prep(80); L.olhar = -1; m.x = L.x - 80; m.olhar = 1; let espelhado = false; L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_baixo_pulo();
      for (let i = 0; i < 60; i++) { passo(1); if (L.brilhoFx?.visible) { const pt = hand(); espelhado = L.brilhoFx.flipX === true && Math.abs(L.brilhoFx.x - (L.x - pt[0])) <= 1.5; if (espelhado) break; } }
      reg('KK16 Raikiri para a esquerda: o sprite espelha (flipX) e a mão fica à esquerda do corpo', espelhado, `${espelhado}`);
      calma(); passo(40); faxina();
      // sem a folha: brilho em código (Graphics `faiscas`)
      prep(80); L.chakra = L.chakraMax; L.modos.recargas.clear(); semFolha(['fx:raikiri'], () => TECLAS.sequencia_baixo_pulo()); let cod = false, spr = false;
      for (let i = 0; i < 80; i++) { semFolha(['fx:raikiri'], () => passo(1)); cod = cod || !!L.faiscas?.visible; spr = spr || !!L.brilhoFx; }
      reg('KK16 Raikiri sem a folha: o brilho em código (faíscas) volta e não há sprite', cod && !spr, `${cod} · ${spr}`);
      calma(); passo(40); faxina();
      // limparCombate('troca') no meio da corrida
      prep(80); L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_baixo_pulo(); ate(() => !!L.brilhoFx, 60); const tinha = !!L.brilhoFx;
      L.limparCombate('troca'); calma(); passo(3);
      reg('KK16 limparCombate(\'troca\') no meio do Raikiri: nenhum sprite fx:raikiri sobra', tinha && nFx('fx:raikiri') === 0, `${tinha} · ${nFx('fx:raikiri')}`);
      calma(); passo(5); faxina();
    }

    // ----- Kamui: distorção em espiral do cenário (PostFXPipeline na câmera, WebGL); reserva: folha sem achatar; depois o desenho em código -----
    {
      const cam = s.cameras.main, NOMEP = 'KamuiSwirl', pipes = () => [].concat(cam.getPostPipeline(NOMEP) || []).filter(Boolean);
      const webgl = s.game.renderer.type === Phaser.WEBGL;
      reg('KK16 Kamui: o renderer é WebGL (os casos de distorção abaixo valem só com WebGL)', webgl, `${s.game.renderer.type}`);
      const semWebGL = (fn) => { const r = s.game.renderer, o = r.type; r.type = Phaser.CANVAS; try { return fn(); } finally { r.type = o; } };
      const ligar = () => { L.chakra = L.chakraMax; L.modos.recargas.clear(); L.modos.ativar('mangekyo'); passo(2); L.modos.recargas.clear(); L.chakra = L.chakraMax; comandoKamui(); };
      const A = prep(120); const fA = contar(A);
      const D = novoInimigo(A, A.x + 25, A.y + 6); D.vidaMax = 100; D.vida = 5; const fD = contar(D);
      const CH = novoInimigo(A, A.x + 40, A.y + 12); CH.chefe = true; CH.vidaMax = 5000; CH.vida = 60; const fCH = contar(CH);
      pipes().forEach(() => cam.removePostPipeline(NOMEP)); const antes = pipes().length;
      ligar();
      ate(() => ent('kamui').length > 0, 40); const vort = ent('kamui')[0];
      const amostras = []; let ativoVisto = false, centroOk = true, semSprite = true, umSo = true, rotA = [], escA = [], chefeEngolido = false;
      for (let i = 0; i < 135; i++) {
        passo(1); const ps = pipes(); umSo = umSo && ps.length <= 1; const p = ps[0];
        if (vort.vivo && p) {
          ativoVisto = ativoVisto || vort.fx?.ativo === true; amostras.push({ q: vort.q, raio: p.raio, forca: p.forca });
          const v = cam.worldView; centroOk = centroOk && Math.abs(p.px - ((vort.x - v.x) * cam.zoom + cam.x)) <= 1 && Math.abs(p.py - ((vort.y - 45 - v.y) * cam.zoom + cam.y)) <= 1;
          semSprite = semSprite && vort.obj === null && nFx('fx:kamui') === 0;
        }
        const fa = vort.fantasmas?.[0]; if (fa?.spr) { rotA.push(fa.spr.rotation); escA.push(fa.spr.scaleX); }
        chefeEngolido = chefeEngolido || vort.fantasmas.some((f) => f.a === CH);
      }
      const em = (q0, q1) => amostras.filter((x) => x.q >= q0 && x.q < q1), max = (xs, k) => Math.max(...xs.map((x) => x[k]), 0);
      const aber = em(2, 6), meio = em(40, 70), fecho = em(Math.max(0, vort.fimFx - 6), vort.fimFx);
      reg('KK16 Kamui (WebGL): durante o golpe há 1 pipeline KamuiSwirl na câmera, o vórtice não tem sprite nem Graphics (nenhum fx:kamui), e o centro da distorção está no PEITO do alvo (y − 45) em coordenadas de tela', antes === 0 && amostras.length > 60 && umSo && semSprite && centroOk && ativoVisto && vort.folha === false, `${amostras.length} amostras · centro ${centroOk} · 1 pipeline ${umSo} · antes ${antes} · semSprite ${semSprite} (obj ${vort.obj}, fx ${nFx('fx:kamui')}) · ativo ${vort.fx?.ativo} · folha ${vort.folha}`);
      reg('KK16 Kamui (WebGL): uniforms abrem → giram → fecham: raio sobe de 0 (q2–6 < 70), fica em 70 e força 6 no meio (q40–70), e cai a quase 0 no fim', aber.length > 0 && max(aber, 'raio') < 70 && max(aber, 'raio') > 0 && meio.length > 10 && meio.every((x) => Math.abs(x.raio - 70) < 0.5 && Math.abs(x.forca - 6) < 0.05) && fecho.length > 0 && max(fecho, 'raio') < 40, `abertura ${max(aber, 'raio').toFixed(1)} · meio ${meio[0]?.raio}/${meio[0]?.forca} · fecho ${max(fecho, 'raio').toFixed(1)}`);
      const dRot = rotA.slice(1).map((r, i) => (r - rotA[i] + 2 * Math.PI) % (2 * Math.PI));   // `rotation` do Phaser é normalizada (−π..π): mede o avanço por quadro
      const gir = rotA.length > 10 && dRot.every((d) => d > 0.05 && d < Math.PI) && dRot.reduce((t, d) => t + d, 0) > 4 * Math.PI, enc = escA.length > 10 && escA.every((e, i) => i === 0 || e <= escA[i - 1]) && escA[escA.length - 1] < escA[0] * 0.3;
      reg('KK16 Kamui: o comum engolido (vida 5) vira cópia que GIRA (rotation sempre avançando, mais de 2 voltas) e ENCOLHE (scale → 0) por ~30 quadros antes de sumir; ele conta como derrotado (KO, engolido, sem corpo)', gir && enc && rotA.length >= 25 && rotA.length <= 36 && D.estado === 'ko' && D.engolido === true && D.corpo.visible === false, `quadros ${rotA.length} · gira ${gir} · encolhe ${enc}`);
      reg('KK16 Kamui: o chefe (vida 60) nunca é engolido (nenhuma cópia dele) e segue vivo', !chefeEngolido && CH.vivo && !CH.engolido, `${chefeEngolido} · ${CH.vida}`);
      reg('KK16 Kamui: ao fim do golpe o pipeline sai da câmera e nada sobra', pipes().length === 0 && !vort.vivo && vort.fx === null && ent('kamui').length === 0 && vort.fantasmas.length === 0, `${pipes().length}`);
      fA(); fD(); fCH(); faxina();
      // limparCombate('troca') no meio do golpe
      const B = prep(120); ligar(); ate(() => ent('kamui').length > 0, 40); passo(30); const tinha = pipes().length;
      L.limparCombate('troca'); calma(); passo(3);
      reg('KK16 limparCombate(\'troca\') no meio do Kamui: o pipeline sai da câmera', tinha === 1 && pipes().length === 0 && ent('kamui').length === 0, `${tinha} → ${pipes().length}`);
      faxina();
      // dois vórtices: só o último fica na câmera, e um só pipeline
      prep(120); ligar(); ate(() => ent('kamui').length > 0, 40); passo(5);
      const v1 = ent('kamui')[0]; iniciarKamui(L, L.def.secretos.kamui.golpes.kamui); passo(3);
      reg('KK16 Kamui: 2 donos/vórtices ao mesmo tempo → 1 pipeline só (o último vale) e ao destruir todos a câmera fica limpa', pipes().length === 1, `${pipes().length}`);
      L.limparCombate('troca'); calma(); passo(3);
      reg('KK16 Kamui: depois de limpar tudo a câmera não guarda pipeline', pipes().length === 0, `${pipes().length}`);
      faxina();
      // reserva sem WebGL: folha fx:kamui sem achatar, centro no peito; sem a folha também: desenho em código
      prep(120); ligar(); { let vf = null; semWebGL(() => { ate(() => ent('kamui').length > 0, 40); vf = ent('kamui')[0]; passo(20); });
        reg('KK16 Kamui sem WebGL: cai na folha fx:kamui SEM achatamento (escala igual nos dois eixos) e centro no peito; nenhum pipeline', !!vf && vf.folha === true && vf.fx === null && vf.obj.texture.key === 'fx:kamui' && Math.abs(vf.obj.scaleX - vf.obj.scaleY) < 1e-6 && Math.abs(vf.obj.y - (vf.y - 45)) <= 1 && pipes().length === 0, `${vf?.folha} · ${vf?.obj?.scaleX}/${vf?.obj?.scaleY}`);
        L.limparCombate('troca'); calma(); passo(3); reg('KK16 Kamui (reserva em folha): nada sobra depois de limpar', nFx('fx:kamui') === 0, `${nFx('fx:kamui')}`); faxina(); }
      prep(120); ligar(); { let vg = null; semWebGL(() => semFolha(['fx:kamui'], () => { ate(() => ent('kamui').length > 0, 40); vg = ent('kamui')[0]; passo(20); }));
        reg('KK16 Kamui sem WebGL e sem a folha: desenho em código (Graphics)', !!vg && vg.folha === false && vg.fx === null && ehGraf(vg.obj) && nFx('fx:kamui') === 0, `${vg?.folha}`);
        L.limparCombate('troca'); calma(); passo(3); faxina(); }
    }

    // ----- Olhos (Sharingan / Mangekyō em folha, posição por quadro de def.olhos.pos) -----
    {
      const O = L.def.olhos, esp = (olhar) => {   // posição esperada pela fórmula do SPEC, a partir da tira e do quadro em que o corpo está
        const anim = L.corpo.anims.currentAnim.key.split(':')[1].split('#')[0], p = O.pos[anim]?.[Number(L.corpo.frame.name)];
        return p ? [L.x + olhar * (p[0] - 96), L.y - L.z - (132 - p[1])] : null;
      };
      reg('KK16 olhos: o JSON do Kakashi traz def.olhos com as duas folhas e posições para as tiras principais', !!O && O.sharingan === 'fx:olho_sharingan' && O.mangekyo === 'fx:olho_mangekyo' && !!O.pos.parado && !!O.pos.caido && O.pos.caido.every((q) => q === null), JSON.stringify(Object.keys(O?.pos || {})).slice(0, 80));
      prep(300); L.modos.ativar('sharingan'); passo(3);
      let ok = 0, tot = 0, maxDif = 0, vis = true;
      for (let i = 0; i < 40; i++) { passo(1); const p = esp(L.olhar); tot++; if (p && L.olhoFx?.visible) { const d = Math.max(Math.abs(L.olhoFx.x - p[0]), Math.abs(L.olhoFx.y - p[1])); maxDif = Math.max(maxDif, d); if (d <= 1) ok++; vis = vis && L.olhoFx.texture.key === 'fx:olho_sharingan' && !L.olhoFx.flipX && L.olhoFx.depth > L.corpo.depth; } }
      reg('KK16 olhos: com o Sharingan ligado em `parado` o sprite fx:olho_sharingan existe na posição da fórmula (±1 px) em todos os quadros, logo acima do corpo, e não há olhos em código', ok === tot && tot === 40 && vis && nFx('fx:olho_sharingan') === 1, `${ok}/${tot} · dif máx ${maxDif.toFixed(2)}`);
      // Kakashi para a esquerda: espelha
      L.olhar = -1; passo(2); { const p = esp(-1); reg('KK16 olhos: olhando para a esquerda o olho espelha (flipX) e a posição segue a fórmula (±1 px)', !!p && L.olhoFx.flipX === true && Math.abs(L.olhoFx.x - p[0]) <= 1 && Math.abs(L.olhoFx.y - p[1]) <= 1, `${p} vs ${L.olhoFx.x},${L.olhoFx.y}`); }
      L.olhar = 1; passo(2);
      // Mangekyō: troca a folha (só 1 sprite)
      L.modos.ativar('mangekyo'); passo(3); { const p = esp(1); reg('KK16 olhos: com o Mangekyō (marca `mangekyo`) a folha vira fx:olho_mangekyo, na posição da fórmula, e só há 1 sprite de olho', L.modos.ativo('mangekyo') && L.olhoFx?.texture.key === 'fx:olho_mangekyo' && !!p && Math.abs(L.olhoFx.x - p[0]) <= 1 && nFx('fx:olho_mangekyo') === 1 && nFx('fx:olho_sharingan') === 0, `${L.olhoFx?.texture.key} · ${nFx('fx:olho_mangekyo')}/${nFx('fx:olho_sharingan')}`); }
      L.modos.encerrarTudo(true); passo(3);
      reg('KK16 olhos: sem a marca nenhum olho é desenhado (invisível/destruído)', !L.olhoFx?.visible && nFx('fx:olho_sharingan') + nFx('fx:olho_mangekyo') === 0, `${nFx('fx:olho_sharingan')}/${nFx('fx:olho_mangekyo')}`);
      // quadro nulo: caído esconde o rosto
      L.modos.recargas.clear(); L.modos.ativar('sharingan'); passo(3); const visAntes = !!L.olhoFx?.visible; L.mudar('caido'); passo(3);
      const pc = L.corpo.anims.currentAnim?.key.split(':')[1];
      reg('KK16 olhos: em `caido` (quadros null) o sprite do olho fica invisível; em `parado` estava visível', visAntes && pc === 'caido' && !L.olhoFx?.visible, `${visAntes} · ${pc} · ${L.olhoFx?.visible}`);
      L.mudar('parado'); passo(3); L.modos.encerrarTudo(true); passo(2);
      // sem a folha: o desenho em código (olhos vermelhos na aura) continua
      L.modos.recargas.clear(); L.modos.ativar('sharingan'); semFolha(['fx:olho_sharingan'], () => passo(4));
      reg('KK16 olhos sem a folha: cai nos olhos vermelhos em código (Graphics da aura com desenho, sem sprite de olho)', !L.olhoFx && !!L.aura && L.aura.commandBuffer.length > 0, `${!!L.olhoFx} · ${L.aura?.commandBuffer.length}`);
      L.modos.encerrarTudo(true); passo(3);
      // limparCombate('troca') com o olho ligado
      L.modos.recargas.clear(); L.modos.ativar('sharingan'); passo(3); const tinha = !!L.olhoFx;
      L.limparCombate('troca'); passo(3);
      reg('KK16 limparCombate(\'troca\') com o Sharingan ligado: o sprite do olho some', tinha && !L.olhoFx && nFx('fx:olho_sharingan') === 0, `${tinha} · ${nFx('fx:olho_sharingan')}`);
      calma(); passo(5);
    }
  });

  // ---------- KK17: VFX do Katon, puf e selo do Ninken, brilho.pontos (mecanismo genérico) ----------
  tentar('KK17 vfx', () => {
    const nFx = (chave) => s.children.list.filter((o) => o.active && o.texture?.key === chave).length;
    const semFolha = (chaves, fn) => { const tm = s.textures, o = tm.exists; tm.exists = function (k) { return chaves.includes(k) ? false : o.call(this, k); }; try { return fn(); } finally { s.textures.exists = o; } };
    // ----- Katon: sopro de fogo nos quadros 7..11 da tira (= 8 a 12), boca em x+36 / 70 acima do chão; a bola nasce na boca; a caixa não muda -----
    {
      const gd = L.def.golpes.jutsu, ft = gd.fxTira?.[0], vx = gd.projetil.visual?.x ?? 0, vy = gd.projetil.visual?.y ?? 0;
      reg('KK17 Katon: JSON fxTira (sopro_fogo, quadros 7..11, x 46, y 58), projétil `visual` (x 56, y 8) e a caixa de sempre (x 20, largura 90, profundidade 18)', ft?.chave === 'fx:sopro_fogo' && ft.de === 7 && ft.ate === 11 && ft.x === 46 && ft.y === 58 && gd.projetil.visual.y === 8 && gd.projetil.visual.x === 56 && gd.caixa.x === 20 && gd.caixa.largura === 90 && gd.caixa.profundidade === 18, JSON.stringify(ft));
      const e = prep(170); const f = contar(e); L.olhar = 1; let spr = null, qEntrou = null, pos = null, p = null, visual = null, ok2 = null, esc0 = null, esc1 = null, esc05 = null; const larg = s.textures.getFrame('fx:sopro_fogo', 0).width;
      TECLAS.jutsu();
      for (let i = 0; i < 80; i++) {
        passo(1);
        if (!spr) { spr = s.children.list.find((o) => o.active && o.texture?.key === 'fx:sopro_fogo'); if (spr) { qEntrou = Number(L.corpo.frame.name); pos = [spr.x, spr.y, L.x, L.y - L.z]; } }
        const pj = L.projeteis.find((q) => q.forma === 'bola' && q.vivo);
        const cres = (q) => (1 - q.obj.scaleX) * q.obj.width / 2;   // `visual.crescer` puxa o desenho para trás (traseira presa); o teste do deslocamento desconta isso
        if (pj && !visual) { p = pj; visual = [pj.obj.x - pj.x + cres(pj), pj.obj.y - (pj.y - pj.z), pj.z, pj.raio, pj.profundidade, pj.alturaMax]; esc0 = [pj.obj.scaleX, pj.percorrido, pj.obj.x - pj.obj.displayWidth / 2]; }
        if (pj && esc0 && pj.percorrido >= 72 && !esc1) esc1 = [pj.obj.scaleX, pj.raio];
        if (pj && esc0 && pj.percorrido > 0 && pj.percorrido < 30 && !esc05) esc05 = pj.obj.scaleX;
        if (pj && visual && pj.percorrido >= 20 && !ok2) ok2 = [pj.obj.x - pj.x + cres(pj), pj.obj.y - (pj.y - pj.z), pj.percorrido];
      }
      reg('KK17 Katon: o sopro (fx:sopro_fogo) toca UMA vez, quando a tira entra em um dos quadros 7..11, na boca (x + fxTira.x com a célula alinhada à esquerda, fxTira.y acima do chão), espelhado só se olhar para a esquerda', !!spr && qEntrou >= 7 && qEntrou <= 11 && Math.abs(pos[0] - (pos[2] + ft.x + (0.5 - (ft.origemX ?? 0.5)) * larg)) <= 2 && Math.abs(pos[1] - (pos[3] - ft.y)) <= 2 && spr.flipX === false && nFx('fx:sopro_fogo') <= 1, `quadro ${qEntrou} · ${pos?.map((v) => v.toFixed(0))}`);
      reg('KK17 Katon: a bola CRESCE (visual.crescer de 0.25 em 70 px): nasce em 0.25, cresce no caminho e chega a 1; a caixa (raio 40) não muda', !!esc0 && esc0[0] >= 0.25 && esc0[0] <= 0.25 + 0.75 * (1 - (1 - Math.min(1, esc0[1] / 70)) ** 2) + 0.01 && esc0[0] < 0.6 && esc05 >= esc0[0] && esc05 < 1 && esc1 && esc1[0] === 1 && esc1[1] === 40, `escala ${esc0?.[0]?.toFixed(2)} → ${esc05?.toFixed(2)} → ${esc1?.[0]} · raio ${esc1?.[1]}`);
      reg('KK17 Katon: a bola de fogo nasce DESENHADA na boca (projetil.visual x/y em relação à caixa) e volta ao trajeto real linearmente ao longo de 60 px (a 20+ px já está no caminho de volta); a caixa de acerto (z 50, raio 40, profundidade 18) acerta o alvo', !!p && Math.abs(visual[0] - vx) <= 1.5 && Math.abs(visual[1] + vy) <= 1.5 && visual[2] === 50 && visual[3] === 40 && visual[4] === 18 && ok2 && Math.abs(ok2[1] + vy * (1 - ok2[2] / 60)) <= 1.5 && Math.abs(ok2[0] - vx * (1 - ok2[2] / 60)) <= 1.5 && e.hits >= 1, `visual ${visual?.map((v) => v.toFixed(1))} · depois ${ok2?.map((v) => v.toFixed(1))} · acertos ${e.hits}`);
      f(); calma(); passo(20); faxina();
      // para a esquerda: espelha
      const g2 = prep(110); L.olhar = -1; g2.x = L.x - 110; g2.olhar = 1; L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.jutsu(); let sp2 = null; for (let i = 0; i < 60 && !sp2; i++) { passo(1); sp2 = s.children.list.find((o) => o.active && o.texture?.key === 'fx:sopro_fogo'); }
      reg('KK17 Katon para a esquerda: o sopro espelha (flipX) e fica à esquerda do corpo', !!sp2 && sp2.flipX === true && sp2.x < L.x - 36, `${sp2?.flipX} · ${sp2 ? (sp2.x - L.x).toFixed(0) : '-'}`);
      calma(); passo(20); faxina();
      // sem a folha do sopro: nada (sem erro), a bola continua
      const h = prep(110); const fh = contar(h); L.chakra = L.chakraMax; L.modos.recargas.clear(); let vi = 0; semFolha(['fx:sopro_fogo'], () => { TECLAS.jutsu(); for (let i = 0; i < 80; i++) { passo(1); vi += nFx('fx:sopro_fogo'); } });
      reg('KK17 Katon sem a folha do sopro: nenhum sprite de sopro, sem erro, e a bola acerta do mesmo jeito', vi === 0 && h.hits === 1, `${vi} · ${h.hits}`);
      fh(); calma(); passo(20); faxina();
    }
    // ----- Ninken: puf em cada cão; selo (ou fumaça) no chão sob a mão (x + 36) logo no começo -----
    {
      const gd = L.def.golpes.sequencia_cima_pulo, fg = gd.fxGolpe?.[0];
      reg('KK17 Ninken: JSON fxGolpe { fx:selo_kuchiyose, reserva fx:fumaca, quadro 1, x 24, y 0, chao, atras }', fg?.chave === 'fx:selo_kuchiyose' && fg.reserva === 'fx:fumaca' && fg.quadro === 1 && fg.x === 24 && fg.y === 0 && fg.chao === true && fg.atras === true, JSON.stringify(fg));
      const a = prep(60); const fa = contar(a); const b = novoInimigo(a, L.x + 120, L.y); const fb = contar(b);
      L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_cima_pulo();
      const temSelo = s.textures.exists('fx:selo_kuchiyose'), chaveSelo = temSelo ? 'fx:selo_kuchiyose' : 'fx:fumaca';
      const selo = s.children.list.filter((o) => o.active && o.texture?.key === chaveSelo && Math.abs(o.x - (L.x + 24)) <= 2 && Math.abs(o.y - L.y) <= 2);
      reg(`KK17 Ninken: nos primeiros quadros do golpe há ${temSelo ? 'o selo (fx:selo_kuchiyose)' : 'a fumaça de reserva (fx:fumaca)'} no chão sob a mão, 24 px à frente, atrás do corpo (depth abaixo do lutador), com o pé na linha do chão`, selo.length === 1 && selo[0].depth < PROF.LUTADORES + L.y && (!temSelo || selo[0].originY === 1), `${selo.length} · ${chaveSelo}`);
      passo(8);
      const caes = ent('ninken');
      const pufs = caes.map((c) => s.children.list.filter((o) => o.active && o.texture?.key === 'fx:fumaca_grande' && o.originY === 1 && Math.abs(o.x - (c.alvo.x - 14)) <= 2 && Math.abs(o.y - c.alvo.y) <= 2).length);
      reg('KK17 Ninken: cada cão (2) surge com um puf (fx:fumaca_grande, base no pé do alvo) no ponto dele', caes.length === 2 && pufs.every((n) => n === 1), `${caes.length} · ${pufs}`);
      fa(); fb(); calma(); L.limparCombate('troca'); passo(30); faxina();
      // sem fx:fumaca e sem selo: sem erro e os cães aparecem
      const c0 = prep(60); const f0 = contar(c0); L.chakra = L.chakraMax; L.modos.recargas.clear(); let n = 0; semFolha(['fx:fumaca_grande'], () => { TECLAS.sequencia_cima_pulo(); passo(8); n = ent('ninken').length; });
      const pufPeq = s.children.list.filter((o) => o.active && o.texture?.key === 'fx:fumaca' && Math.abs(o.x - (c0.x - 14)) <= 2 && Math.abs(o.y - (c0.y - 20)) <= 2).length;   // reserva: a fumaça pequena
      f0(); calma(); L.limparCombate('troca'); passo(30); faxina();
      const d0 = prep(60); const fd0 = contar(d0); L.chakra = L.chakraMax; L.modos.recargas.clear(); let n2 = 0; semFolha(['fx:fumaca', 'fx:fumaca_grande', 'fx:selo_kuchiyose'], () => { TECLAS.sequencia_cima_pulo(); passo(8); n2 = ent('ninken').length; });
      reg('KK17 Ninken sem fx:fumaca_grande: o puf usa a fumaça pequena (fx:fumaca) de reserva', n === 1 && pufPeq === 1, `${n} · ${pufPeq}`);
      n = n2; c0.hits = d0.hits; fd0();
      reg('KK17 Ninken sem as folhas de fumaça e selo: sem erro e o cão aparece mesmo assim', n === 1 && c0.hits === 1, `${n} · ${c0.hits}`);
      f0(); calma(); L.limparCombate('troca'); passo(30); faxina();
    }
    // ----- brilho.pontos (mecanismo genérico; números de TESTE, os reais vêm da Frente 1) -----
    {
      const gd = L.def.golpes.sequencia_baixo_pulo, b = gd.brilho;
      b.pontos = { raikiri: [[130, 60], [131, 61], null, null, [121, 71], [122, 72]] };   // `raikiri_correr` sem lista: ponto fixo
      try {
        const e = prep(80); const f = contar(e); L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_baixo_pulo();
        let ok = 0, tot = 0, nulos = 0, nulosOk = 0, fixos = 0, fixosOk = 0, maxDif = 0;
        for (let i = 0; i < 160 && e.hits < 2; i++) {
          passo(1); if (L.estado !== 'golpe') continue;
          const nome = L.corpo.anims.currentAnim?.key.split(':')[1], q = Number(L.corpo.frame.name), yT = L.y - L.z;
          if (nome === 'raikiri') { const p = b.pontos.raikiri[q]; if (p) { tot++; const dx = Math.abs((L.brilhoFx?.x ?? 1e9) - (L.x + L.olhar * (p[0] - 96))), dy = Math.abs((L.brilhoFx?.y ?? 1e9) - (yT - (132 - p[1]))); maxDif = Math.max(maxDif, dx, dy); if (L.brilhoFx?.visible && dx <= 1 && dy <= 1) ok++; } else { nulos++; if (!L.brilhoFx?.visible && !L.faiscas?.visible) nulosOk++; } }
          else if (nome === 'raikiri_correr' && L.brilhoFx?.visible) { fixos++; const pt = gd.corrida.ponto; if (Math.abs(L.brilhoFx.x - (L.x + L.olhar * pt[0])) <= 1.5 && Math.abs(L.brilhoFx.y - (yT - pt[1])) <= 1.5) fixosOk++; }
        }
        reg('KK17 brilho.pontos: o brilho (fx:raikiri) segue o quadro da tira `raikiri` (±1 px, conversão dos olhos)', tot >= 3 && ok === tot, `${ok}/${tot} · dif máx ${maxDif.toFixed(2)}`);
        reg('KK17 brilho.pontos: quadro null = brilho invisível; anim sem lista (`raikiri_correr`) = o ponto fixo de hoje (corrida.ponto)', nulos >= 1 && nulosOk === nulos && fixos >= 3 && fixosOk === fixos, `nulos ${nulosOk}/${nulos} · fixos ${fixosOk}/${fixos}`);
        f(); calma(); passo(30); faxina();
        // sem folha fx:raikiri: os pontos também valem para o desenho em código (faíscas)
        const e2 = prep(80); L.chakra = L.chakraMax; L.modos.recargas.clear(); let okc = 0, totc = 0;
        semFolha(['fx:raikiri'], () => { TECLAS.sequencia_baixo_pulo(); for (let i = 0; i < 100; i++) { passo(1); if (L.estado !== 'golpe') continue; const nome = L.corpo.anims.currentAnim?.key.split(':')[1], q = Number(L.corpo.frame.name); if (nome === 'raikiri' && b.pontos.raikiri[q] === null) { totc++; if (!L.faiscas?.visible) okc++; } } });
        reg('KK17 brilho.pontos sem a folha: quadro null também esconde o brilho em código', totc >= 1 && okc === totc, `${okc}/${totc}`);
        calma(); passo(30); faxina();
      } finally { delete b.pontos; }
      // Sasuke (Chidori) não tem a lista: segue o ponto fixo — coberto por testarSasuke; aqui só garante que a lista saiu do JSON do Kakashi
      reg('KK17 brilho.pontos: o JSON do Kakashi não guarda os números de teste', !L.def.golpes.sequencia_baixo_pulo.brilho.pontos, '');
    }
  });

  // ---------- KK14: morte real do Kakashi com clone explosivo, cães e vórtice pendentes (por último: o Kakashi fica KO; o fim da fase é isolado) ----------
  tentar('KK14 morte', () => {
    prep(40); faxina();
    const encOrig = s.encerrar; s.encerrar = () => {};   // isola: o KO do único jogador encerraria a fase e trocaria de cena
    try {
      // clone explosivo pendente + cães + objetos: morte real = sem explosão
      const b = prep(30, 300); const fb = contar(b); L.chakra = L.chakraMax; L.modos.recargas.clear();
      TECLAS.sequencia_pulo(); ate(() => ent('cloneExplosivo').length > 0, 30); passo(6);
      const clone = ent('cloneExplosivo')[0];
      iniciarNinken(L, { ...L.def.golpes.sequencia_cima_pulo, evento: novoEvento() }); iniciarKamui(L, L.def.secretos.kamui.golpes.kamui); passo(4);
      const caes = ent('ninken')[0], vort = ent('kamui')[0]; const hits0 = b.hits;
      L.vida = 1; const r = L.receberGolpe(b, { nome: 'letal', dano: 999999, derruba: true, evento: novoEvento() }); passo(120);
      reg('KK14 morte real do Kakashi (golpe letal) com clone explosivo, cães e vórtice pendentes: vira KO, os três somem, o pipeline do Kamui sai da câmera, a lista de entidades fica vazia, nenhum desenho sobra e NÃO há explosão', r === true && L.estado === 'ko' && !!clone && !!caes && !!vort && !clone.vivo && !caes.vivo && !vort.vivo && L.projeteis.length === 0 && vort.obj === null && caes.obj === null && clone.obj === null && b.hits === hits0 && [].concat(s.cameras.main.getPostPipeline('KamuiSwirl') || []).length === 0, `${r} · ${L.estado} · clone ${clone?.vivo} cães ${caes?.vivo} vórtice ${vort?.vivo} · proj ${L.projeteis.length} · acertos ${hits0}→${b.hits}`);
      fb();
    } finally { if (encOrig) s.encerrar = encOrig; else delete s.encerrar; }
  });

  // ---------- fim ----------
  bus.off(EV.DICA, ouvirDica); bus.off(EV.KO, ouvirKo);
  faxina();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'kakashi_moveset pronto';
