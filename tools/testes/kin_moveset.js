// Teste do Lote 18 (moveset da Kin Tsuchi conforme o design 4.25) — docs/SPEC_kin_moveset.md §4.
// Uso: await fetch('/tools/testes/kin_moveset.js').then(r=>r.text()).then(eval); await testarKin()
// Devolve { total, passaram, falhas, tudo, erros } (como as outras baterias). Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Lote 18b (2026-12-05): a arte da Kin chegou; K13 confere tempos (±3 da tira) e alcances (arte) dos 9 golpes com tira. O secreto segue sem arte (provisório).
// Cobre: os 8 slots (nome, cooldown, custo, disparo por tecla, I+O sem efeito), Ilusão dos Sinos (desorientação nos dois lados, imagens fora das listas de alvo),
// Senbons em Leque (3 projéteis, 3 profundidades), Dança das Agulhas (5 acertos, só o último derruba/lança), Chuva de Senbons (salto, diagonal, somem no chão),
// Armadilha de Fios (só o 1º cai, máx. 3, duração, limpeza), Deslocamento Silencioso (recuo, invencível, imagem, senbons do fim), Senbons Sonoros (sinos que pulsam,
// chefe só leva dano, duração, troca de conjunto), Prisão Sonora (2 rajadas, 4º alvo fora, interrompida) e o secreto Sinfonia da Ilusão (imagens que seguem e atiram, pulso final).
window.testarKin = async function (id = 'kin', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'kin_moveset');   // espera o Boot inteiro (usa as animações do Naruto como sinal; as tiras da Kin entram no mesmo Boot)
  const restaurarSave = NCT.guardarSave();
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  if (!g.cache.json.exists('char:kin')) g.cache.json.add('char:kin', { id: 'kin', herda: 'genin', nome: 'Kin Tsuchi', nomeCurto: 'Kin', cor: '#5a4a6a' });   // fallback: ficha da Frente 1 ausente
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
  const afastar = (e0) => { for (const o of s.inimigos) if (o !== e0 && !extras.includes(o)) { o.x = L.x + 3000; } };   // os outros inimigos longe: o "mais próximo" é sempre o do teste
  const limparKin = () => { (L.imagens || []).forEach((i) => i.destruir()); L.imagens = []; L.prisao?.gr?.destroy(); L.prisao = null; };
  const prep = (dist = 40, xL = 70) => {
    soltar(); passo(80); faxina();
    L.modos.encerrarTudo(true); L.modos.recargas.clear(); L.modos.usados.clear();
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; L.sopro = null; L.soproDy = 0; L.passivaOn = false; limparKin();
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
    L.x = cam + xL; L.y = Math.min(Math.max(e.y, s.chao.yMin + 30), s.chao.yMax - 30); e.x = L.x + dist; e.y = L.y; L.olhar = 1; e.olhar = -1;
    afastar(e);
    passo(3); return e;
  };
  const novoInimigo = (base, x, y) => {
    const e = new Lutador(s, Dados.personagem(s, base.id), { x, y, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; s.inimigos.push(e); extras.push(e); passo(1); return e;
  };
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.defs = []; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const dx0 = e.x - L.x; const r = o(a, gg); if (r && r !== 'kawarimi' && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, est, derruba: !!gg.derruba, dano: gg.dano, q: L.quadros, dx: dx0, st: (gg.status || []).map((x) => x.tipo).join() }); e.defs.push(!!e.ultimaDefesa); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);
  const fim = (e) => e.vidaMax - e.vida;
  const calma = () => { L.golpe = null; L.sopro = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; limparKin(); if (L.estado !== 'parado') L.mudar('parado'); L.z = 0; L.vz = 0; L.vxGolpe = 0; };
  const sinos = () => L.projeteis.filter((p) => p.sino && p.vivo);
  const fios = () => L.projeteis.filter((p) => p.armadilha && p.fio && p.vivo);
  const senbons = () => L.projeteis.filter((p) => p instanceof Projetil && p.forma === 'senbon' && p.vivo);
  const desorientado = (a) => !!a.status.get('desorientacao');

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.25 (nome, cooldown em s, custo de chakra) por slot
  const NORMAL = {
    especial: ['Ilusão dos Sinos', 5, 50], jutsu: ['Senbons em Leque', 4, 20], sequencia: ['Dança das Agulhas', 3, 6],
    sequencia_cima: ['Chuva de Senbons', 3, 20], sequencia_baixo: ['Armadilha de Fios', 6, 20], sequencia_pulo: ['Deslocamento Silencioso', 3, 20],
    sequencia_cima_pulo: ['Senbons Sonoros', 7, 30], sequencia_baixo_pulo: ['Prisão Sonora', 7, 45],
  };
  const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); soltar(); };
  const comandoSinfonia = () => { abrir(); tecla('esquerda'); tecla('cima'); tecla('jutsu'); };

  // ---------- K1: os 8 slots ----------
  tentar('K1 slots', () => {
    const a = L.defBase.atributos;
    reg('K1 atributos: vida 850, ataque 92, defesa 18, velocidade 112, chakra 120, regenChakra 4', a.vida === 850 && a.ataque === 92 && a.defesa === 18 && a.velocidade === 112 && a.chakra === 120 && a.regenChakra === 4, JSON.stringify(a));
    for (const [slot, [nome, cd, custo]] of Object.entries(NORMAL)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`K1 ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`K1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`K1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      calma();
    }
    prep(40);
    const sem0 = [...Object.keys(NORMAL), 'ds_senbons'].filter((sl) => !L.def.golpes[sl].provisorio && !L.resolverAnim(L.def.golpes[sl].anim || sl));   // provisório OU com arte própria
    reg('K1 todos os golpes novos têm arte (tira) ou estão marcados "provisorio"', sem0.length === 0, sem0.join());
    reg('K1 sem transformação, amplificação nem passiva; só um secreto (Sinfonia da Ilusão)', !L.def.transformacoes && Object.keys(L.def.amplificacoes || {}).length === 0 && !L.defBase.passiva && Object.keys(L.def.secretos || {}).join() === 'sinfonia_ilusao', `${Object.keys(L.def.transformacoes || {})} ${Object.keys(L.def.amplificacoes || {})} ${Object.keys(L.def.secretos || {})} ${JSON.stringify(L.defBase.passiva)}`);
    reg('K1 a ficha herda genin (ataque1..3 do modelo continuam)', !!L.def.golpes.ataque1 && !!L.def.golpes.ataque3, Object.keys(L.def.golpes).join());
    prep(60); abrir(); passo(30); soltar(); passo(3);
    reg('K1 I+O sozinho não liga nada (sem amplificação, forma nem secreto)', !L.modos.amp && !L.forma && L.modos.secs.length === 0 && !L.modos.estado(), `${L.modos.amp?.id} · ${L.forma?.id}`);
  });

  // ---------- K2: Ilusão dos Sinos ----------
  tentar('K2 ilusao', () => {
    const e = prep(40); const f = contar(e); const t2 = novoInimigo(e, L.x - 40, L.y); const f2 = contar(t2);
    TECLAS.especial(); ate(() => (L.imagens || []).length > 0, 40);
    const imgs = (L.imagens || []).slice(), objs = imgs.map((i) => i.obj), n = imgs.length;
    const listas = [s.inimigos, s.jogadores, L.alvosCache, e.alvosCache, s.objetos?.objetos || []];
    const nasListas = imgs.some((i) => listas.some((l) => l.includes(i) || l.includes(i.obj)));
    const lutadorOuAlvo = imgs.some((i) => i instanceof Lutador || typeof i.receberGolpe === 'function' || i.vida != null || i.equipe != null);
    passo(40);
    reg('K2 Ilusão: alvo à frente (+40) e alvo atrás (−40) levam o dano 20 e ficam com `desorientacao`', e.hits === 1 && t2.hits === 1 && e.log[0].dano === 20 && t2.log[0].dano === 20 && desorientado(e) && desorientado(t2), `frente ${e.hits}/${desorientado(e)} · trás ${t2.hits}/${desorientado(t2)}`);
    reg('K2 Ilusão: ninguém cai (sem derrubar)', !caiu(e) && !caiu(t2) && !e.log[0].derruba && !t2.log[0].derruba, `${e.estado}/${t2.estado}`);
    reg('K2 Ilusão: surgem 2 imagens (sprites visuais), longe de qualquer lista de alvos e sem vida/equipe/receberGolpe', n === 2 && objs.every((o) => o?.active) && !nasListas && !lutadorOuAlvo, `n ${n} · nas listas ${nasListas} · lutador ${lutadorOuAlvo}`);
    reg('K2 Ilusão: as imagens ficam a ~40 px da Kin (uma de cada lado) e translúcidas (alfa ≤ 0,45)', n === 2 && imgs.every((i) => Math.abs(Math.abs(i.x - L.x) - 40) <= 4) && imgs.some((i) => i.x < L.x) && imgs.some((i) => i.x > L.x) && objs.every((o) => o.alpha > 0 && o.alpha <= 0.45), `x ${imgs.map((i) => (i.x - L.x).toFixed(0))} · alfa ${objs.map((o) => o.alpha.toFixed(2))}`);
    passo(40);
    reg('K2 Ilusão: as imagens somem sozinhas depois de ~50 quadros (L.imagens vazia e sprites destruídos)', (L.imagens || []).length === 0 && objs.every((o) => !o.active), `restam ${(L.imagens || []).length}`);
    f(); f2(); faxina();
    const gd = L.def.golpes.especial;
    reg('K2 Ilusão: JSON caixa x −45 / largura 140 (anéis da tira: −43..94) / profundidade 40 / alturaMax 90, anel 2 ondas, imagens 2 × 50, status desorientacao 3 s', gd.caixa.x === -45 && gd.caixa.largura === 140 && gd.anel.invisivel === true && gd.caixa.profundidade === 40 && gd.caixa.alturaMax === 90 && gd.anel.ondas === 2 && gd.imagens.quantidade === 2 && gd.imagens.quadros === 50 && gd.status[0].tipo === 'desorientacao' && gd.status[0].duracao === 3 && !gd.derruba, JSON.stringify([gd.caixa, gd.anel, gd.imagens]));
    const lim = prep(40); const fl = contar(lim); lim.x = L.x + 120; TECLAS.especial(); passo(40);
    reg('K2 Ilusão: quem está além de ~95 px (fim dos anéis da tira) não é atingido', lim.hits === 0, `${lim.hits}`);
    fl();
  });

  // ---------- K3: Senbons em Leque ----------
  tentar('K3 leque', () => {
    const e = prep(150); const f = contar(e); const sy = L.y + 10 <= s.chao.yMax - 5 ? 1 : -1;
    const b = novoInimigo(e, L.x + 150, L.y + 10 * sy); const fb = contar(b); const c = novoInimigo(e, L.x + 150, L.y - 10 * sy); const fc = contar(c);
    TECLAS.jutsu(); const vistos = new Set(); const nmax = { n: 0 };
    for (let i = 0; i < 60; i++) { passo(1); for (const p of senbons()) vistos.add(p); nmax.n = Math.max(nmax.n, senbons().length); }
    reg('K3 Leque: saem 3 projéteis "senbon" (eventoProprio), de uma vez', vistos.size === 3 && nmax.n === 3, `${vistos.size} · simultâneos ${nmax.n}`);
    reg('K3 Leque: 3 alvos em profundidades diferentes (−10, 0, +10) levam dano 18 cada, empurrão curto e sem derrubar', e.hits >= 1 && b.hits >= 1 && c.hits >= 1 && [e, b, c].every((a) => a.log.every((x) => x.dano === 18 && !x.derruba)) && !caiu(e) && !caiu(b) && !caiu(c), `${e.hits}/${b.hits}/${c.hits}`);
    reg('K3 Leque: cada alvo leva só o senbon da faixa dele (3 acertos no total)', e.hits + b.hits + c.hits === 3, `${e.hits}+${b.hits}+${c.hits}`);
    f(); fb(); fc(); faxina();
    const lg = prep(230); const fl = contar(lg); TECLAS.jutsu(); passo(60);
    reg('K3 Leque: alvo além do alcance da arte (230 px; os senbons desenhados vão até ~176) não é atingido', lg.hits === 0, `${lg.hits}`);
    fl();
    const j = L.def.golpes.jutsu.projetil;
    reg('K3 Leque: JSON forma senbon, quantidade 3, espalhamento 14, velocidade 640, alcance 160 (+saída 18 = ~178 da arte), invisível, raio 3, eventoProprio; início 4', j.forma === 'senbon' && j.quantidade === 3 && j.espalhamento === 14 && j.velocidade === 640 && j.alcance === 160 && j.invisivel === true && j.raio === 3 && j.eventoProprio === true && L.def.golpes.jutsu.inicio === 4 && L.def.golpes.jutsu.empurrao === 2, JSON.stringify(j));
  });

  // ---------- K4: Dança das Agulhas ----------
  tentar('K4 danca', () => {
    const e = prep(40); const f = contar(e); let zMax = 0;
    TECLAS.sequencia();
    let caiuK4 = false;
    for (let i = 0; i < 115; i++) { passo(1); zMax = Math.max(zMax, e.z); if (caiu(e)) caiuK4 = true; }   // caiu em algum momento (pode já ter levantado)
    const n = e.log, evs = n.map((x) => x.ev.split(':').pop()).join(',');
    reg('K4 Dança: 5 acertos no mesmo alvo (n1..n5), só o 5º derruba', n.length === 5 && evs === 'n1,n2,n3,n4,n5' && n[4].derruba && n.slice(0, 4).every((x) => !x.derruba) && caiuK4, `${n.length} · ${evs} · derruba ${n.map((x) => x.derruba)}`);
    reg('K4 Dança: dano 12/12/14/14/34 e acertos nos quadros da arte (temposAcerto 3,8,15,33,42: intervalos 5,7,18,9)', n.map((x) => x.dano).join() === '12,12,14,14,34' && n.slice(1).every((x, i) => Math.abs(x.q - n[i].q - [5, 7, 18, 9][i]) <= 2), `${n.map((x) => `${x.dano}@${x.q?.toFixed(0)}`)}`);
    reg('K4 Dança: o último acerto lança o alvo para o alto (z > 20) e ele termina no chão', zMax > 20 && e.z === 0, `z máx ${zMax.toFixed(0)}`);
    f();
    const gc = L.def.golpes.sequencia;
    reg('K4 Dança: JSON acertos 5, temposAcerto 3,8,15,33,42, empurrão parcial 0, avanço 28, investida desliza 0, lança 340', gc.acertos === 5 && gc.temposAcerto?.join() === '3,8,15,33,42' && gc.empurraoParcial === 0 && gc.avanco === 28 && gc.investida?.desliza === 0 && gc.lanca === 340, JSON.stringify([gc.acertos, gc.temposAcerto, gc.avanco, gc.lanca]));
  });

  // ---------- K5: Chuva de Senbons ----------
  tentar('K5 chuva', () => {
    const mortes = []; const orig = Projetil.prototype.destruir;
    Projetil.prototype.destruir = function (...a) { if (this.vivo && this.dono === L && this.forma === 'senbon') mortes.push({ z: this.z, p: this }); return orig.apply(this, a); };
    try {
      const e = prep(100); const f = contar(e); let zL = 0, vzMin = 0; const vistos = new Set();
      TECLAS.sequencia_cima();
      for (let i = 0; i < 100; i++) { passo(1); zL = Math.max(zL, L.z); for (const p of senbons()) { vistos.add(p); vzMin = Math.min(vzMin, p.vz ?? 0); } }
      reg('K5 Chuva: a Kin sai do chão (z > 40) e saem 5 senbons com vz negativo (diagonal para baixo)', zL > 40 && vistos.size === 5 && vzMin < -200, `z máx ${zL.toFixed(0)} · ${vistos.size} · vz ${vzMin}`);
      reg('K5 Chuva: ≥ 3 senbons acertam o alvo no chão a ~100 px à frente (dano 16 cada, sem derrubar)', e.hits >= 3 && e.log.every((x) => x.dano === 16 && !x.derruba), `${e.hits} · ${JSON.stringify(e.log.map((x) => x.dano))}`);
      f();
      mortes.length = 0;
      const lg = prep(400); const fl = contar(lg); vistos.clear();
      TECLAS.sequencia_cima(); for (let i = 0; i < 100; i++) { passo(1); for (const p of senbons()) vistos.add(p); }
      reg('K5 Chuva: sem alvo, os 5 senbons somem ao tocar o chão (z ≤ 0) e nenhum sobra', vistos.size === 5 && mortes.length === 5 && mortes.every((m) => m.z <= 0.5) && senbons().length === 0, `${vistos.size} · mortes ${mortes.length} · z ${mortes.map((m) => m.z.toFixed(1))}`);
      fl();
      const j = L.def.golpes.sequencia_cima;
      reg('K5 Chuva: JSON salto vz 450 (no ar até o quadro 9 da tira) / vxFrente 30, projétil quantidade 5, espalhamento 10, vz −340, velocidade 600, alcance 190 (arte ~183), alturaMax 60, invisível, eventoProprio', j.salto.vz === 450 && j.salto.vxFrente === 30 && j.projetil.quantidade === 5 && j.projetil.espalhamento === 10 && j.projetil.vz === -340 && j.projetil.velocidade === 600 && j.projetil.alcance === 190 && j.projetil.alturaMax === 60 && j.projetil.invisivel === true && j.projetil.eventoProprio === true && !j.explode, JSON.stringify(j.projetil));
    } finally { Projetil.prototype.destruir = orig; }
  });

  // ---------- K6: Armadilha de Fios ----------
  tentar('K6 fios', () => {
    // dois inimigos passando um atrás do outro: só o 1º cai e o fio some
    const e = prep(300); const f = contar(e); const e2 = novoInimigo(e, L.x + 300, L.y); const f2 = contar(e2);
    TECLAS.sequencia_baixo(); passo(45);   // o fio só é armado no último quadro da tira (inicio 34)
    const fio = fios()[0];
    reg('K6 Fios: o golpe arma 1 fio no chão ~60 px à frente (onde a tira mostra a linha; mesmo y)', fios().length === 1 && Math.abs(fio.x - (L.x + 60)) <= 3 && Math.abs(fio.y - L.y) <= 2, `${fios().length} · dx ${fio ? (fio.x - L.x).toFixed(0) : '-'}`);
    e.x = fio.x + 4; e.y = fio.y; e2.x = fio.x + 10; e2.y = fio.y; passo(40);
    const caidos = [e, e2].filter(caiu).length, levaram = [e, e2].filter((a) => a.hits > 0).length;
    reg('K6 Fios: dois inimigos passando um atrás do outro → só o 1º cai (dano 40, derruba) e o fio some', caidos === 1 && levaram === 1 && [e, e2].find((a) => a.hits)?.log[0].dano === 40 && [e, e2].find((a) => a.hits)?.log[0].derruba && !fio.vivo && fios().length === 0, `caídos ${caidos} · levaram ${levaram} · fio vivo ${fio.vivo}`);
    f(); f2(); faxina();
    // máximo 3 fios por dona: o 4º remove o mais antigo
    const a0 = prep(900); const lista = [];
    for (let i = 0; i < 4; i++) { L.modos.recargas.clear(); L.chakra = L.chakraMax; L.x += 40; TECLAS.sequencia_baixo(); passo(44); lista.push(...fios().filter((p) => !lista.includes(p))); }
    reg('K6 Fios: com 4 fios armados ficam 3 (o mais antigo some)', lista.length === 4 && fios().length === 3 && !lista[0].vivo && lista.slice(1).every((p) => p.vivo), `armados ${lista.length} · vivos ${fios().length} · 1º vivo ${lista[0]?.vivo}`);
    // duração 12 s
    const t0 = lista[3].q; let q1 = null; let vivoAos11 = null;
    for (let i = 0; i < 760; i++) { passo(1); if (i === 640) vivoAos11 = fios().length; if (q1 === null && fios().length === 0) q1 = i; }
    reg('K6 Fios: o fio some no fim da duração (12 s): ainda existe aos ~10,7 s e não existe depois dos ~12 s', vivoAos11 > 0 && q1 !== null && q1 >= 600 && q1 <= 730, `vivos aos 640q ${vivoAos11} · sumiu em +${q1} (restavam ${t0.toFixed(0)} no início)`);
    // limparCombate remove
    prep(900); L.modos.recargas.clear(); L.chakra = L.chakraMax; L.x += 40; TECLAS.sequencia_baixo(); passo(44); L.modos.recargas.clear(); L.chakra = L.chakraMax; L.x += 40; TECLAS.sequencia_baixo(); passo(44);
    const antes = fios().length; L.limparCombate('destruir');
    reg('K6 Fios: limparCombate remove os fios armados', antes === 2 && fios().length === 0 && !L.projeteis.some((p) => p.armadilha), `antes ${antes} · depois ${fios().length}`);
    const j = L.def.golpes.sequencia_baixo.armadilha;
    reg('K6 Fios: JSON forma fio, gatilho 26, duração 12, max 3, frente 60, acerto dano 40 derruba', j.forma === 'fio' && j.gatilho === 26 && j.duracao === 12 && j.max === 3 && j.frente === 60 && j.acerto.dano === 40 && j.acerto.derruba === true, JSON.stringify(j));
    L.modos.recargas.clear();
  });

  // ---------- K7: Deslocamento Silencioso ----------
  tentar('K7 deslocamento', () => {
    const e = prep(40, 300); const f = contar(e); const x0 = L.x, v0 = L.vida; const ini = [];   // 40 + recuo 110 = ~150 px dos senbons (alcance da arte ~168)
    TECLAS.sequencia_pulo(); ate(() => (L.imagens || []).length > 0, 30);
    const img = (L.imagens || [])[0]; const imgX = img?.x, imgN = (L.imagens || []).length;
    const r1 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'k7a' });
    passo(4); const r2 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'k7b' });
    reg('K7 Deslocamento: nos primeiros quadros não leva dano (invencível ~14 quadros)', r1 === false && r2 === false && L.vida === v0, `${r1}/${r2} · vida ${v0 - L.vida}`);
    const seq = [L.golpe?.nome]; for (let i = 0; i < 90; i++) { passo(1); if (L.golpe && L.golpe.nome !== seq[seq.length - 1]) seq.push(L.golpe.nome); }
    reg('K7 Deslocamento: a Kin recua ≥ 90 px (~110) para trás, sem virar', x0 - L.x >= 90 && x0 - L.x <= 125 && L.olhar === 1, `${(x0 - L.x).toFixed(0)} px`);
    reg('K7 Deslocamento: deixa 1 imagem no ponto de saída (±8 px) que depois some em fade', imgN === 1 && Math.abs(imgX - x0) <= 8 && (L.imagens || []).length === 0 && !img.obj, `${imgN} · x ${imgX?.toFixed(0)} vs ${x0.toFixed(0)}`);
    reg('K7 Deslocamento: encadeia para ds_senbons (2 senbons à frente) e os 2 acertam o alvo a ~150 px (dano 20)', seq.join() === 'sequencia_pulo,ds_senbons' && e.hits === 2 && e.log.every((x) => x.dano === 20), `${seq} · ${e.hits} ${JSON.stringify(e.log.map((x) => x.dano))}`);
    const r3 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'k7c' });
    reg('K7 Deslocamento: depois do golpe volta a ser vulnerável', r3 === true && L.vida < v0, `${r3}`);
    f();
    const j = L.def.golpes.sequencia_pulo;
    reg('K7 Deslocamento: JSON avanço 110, avancoDir −1, avancoExato, invencivelAte 14, imagens 1 × 40, encadeia ds_senbons; ds_senbons 2 senbons alcance 150 (+saída 18, arte ~165) invisível dano 20', j.avanco === 110 && j.avancoDir === -1 && j.avancoExato === true && j.invencivelAte === 14 && j.imagens.quantidade === 1 && j.imagens.quadros === 40 && j.encadeia === 'ds_senbons' && L.def.golpes.ds_senbons.projetil.quantidade === 2 && L.def.golpes.ds_senbons.projetil.alcance === 150 && L.def.golpes.ds_senbons.projetil.invisivel === true && L.def.golpes.ds_senbons.dano === 20, 'ok');
  });

  // ---------- K8: Senbons Sonoros ----------
  tentar('K8 sinos', () => {
    const e = prep(120); const f = contar(e); const chefe = novoInimigo(e, L.x + 60, L.y + 0); chefe.chefe = true; chefe.vidaMax = chefe.vida = 99999;
    TECLAS.sequencia_cima_pulo(); ate(() => sinos().length > 0, 70); passo(1);   // sinos cravados no quadro 28 (a tira lança o sino e ele chega ao chão)
    const ss = sinos();
    reg('K8 Sinos: 3 sinos no chão, 60/120/180 px à frente, no mesmo y da Kin', ss.length === 3 && ss.every((p, i) => Math.abs(p.x - (L.x + 60 * (i + 1))) <= 3 && Math.abs(p.y - L.y) <= 2), `${ss.length} · dx ${ss.map((p) => (p.x - L.x).toFixed(0))}`);
    const pos0 = e.x; let pulso1 = null, quadro1 = null; const t0 = L.quadros; let nq = 0;
    const pulsosChefe = []; let vC = chefe.vida; const danoPulso = chefe.calcularDano(L, { dano: 6 });
    for (; nq < 232; nq++) {
      if (e.hits === 0) { if (e.estado !== 'golpe') e.usarGolpe('ataque1'); e.quadros = 0; }   // o alvo comum "faz um golpe" até o 1º pulso
      if (chefe.estado !== 'golpe') chefe.usarGolpe('ataque1'); chefe.quadros = 0;              // o chefe também "faz um golpe" o tempo todo
      passo(1);
      if (pulso1 === null && e.hits === 1) { pulso1 = { est: e.estado, golpe: e.golpe, q: nq }; }
      if (chefe.vida < vC) { pulsosChefe.push({ est: chefe.estado, golpe: chefe.golpe?.nome, d: vC - chefe.vida, q: nq }); vC = chefe.vida; }
    }
    reg('K8 Sinos: o alvo comum parado no sino do meio leva ≥ 3 pulsos em ~3,9 s (dano 6, sem derrubar), de 60 em 60 quadros', e.hits >= 3 && e.hits <= 4 && e.log.every((x) => x.dano === 6 && !x.derruba), `${e.hits} · ${JSON.stringify(e.log.map((x) => x.ev.split(':').slice(-2).join(':')))}`);
    reg('K8 Sinos: cada pulso é sub-evento próprio (:s<i>:<k>) do sino certo (s2) e o 1º pulso interrompe o golpe do alvo (vai a `dano`)', e.log.every((x, i) => x.ev.endsWith(`:s2:${i + 1}`)) && pulso1?.est === 'dano' && !pulso1.golpe, `${JSON.stringify(e.log.map((x) => x.ev.split(':').slice(-2).join(':')))} · ${pulso1?.est}/${pulso1?.golpe?.nome}`);
    reg('K8 Sinos: primeiro pulso ~60 quadros depois de cravados', pulso1 && pulso1.q >= 50 && pulso1.q <= 75, `${pulso1?.q}`);
    const dChefe = fim(chefe);
    reg('K8 Sinos: o chefe fazendo um golpe leva ≥ 3 pulsos (cada um = dano calculado ' + danoPulso + ') e em NENHUM pulso é interrompido (estado/golpe gravados em cada quadro de pulso)', pulsosChefe.length >= 3 && pulsosChefe.every((p) => p.est === 'golpe' && p.golpe === 'ataque1' && p.d === danoPulso) && dChefe >= 3 * danoPulso, `dano ${dChefe} · pulsos ${JSON.stringify(pulsosChefe)}`);
    reg('K8 Sinos: ainda armados antes de 5 s; somem em ~5 s (todos de uma vez)', sinos().length === 3, `${sinos().length} em ${nq} quadros`);
    const m = ate(() => sinos().length === 0, 150);
    reg('K8 Sinos: somem no fim da duração (5 s ≈ 300 quadros após cravados)', sinos().length === 0 && nq + m >= 285 && nq + m <= 320, `sumiram em ${nq + m} quadros`);
    f(); chefe.chefe = false; faxina();
    // novo uso troca o conjunto
    prep(300); TECLAS.sequencia_cima_pulo(); passo(40); const antigos = sinos();
    passo(20); L.modos.recargas.clear(); L.chakra = L.chakraMax; L.x += 20; TECLAS.sequencia_cima_pulo(); passo(40);
    reg('K8 Sinos: novo uso troca o conjunto (os 3 antigos somem, só 3 no total)', antigos.length === 3 && antigos.every((p) => !p.vivo) && sinos().length === 3 && sinos().every((p) => !antigos.includes(p)), `antigos vivos ${antigos.filter((p) => p.vivo).length} · agora ${sinos().length}`);
    // limparCombate remove
    L.limparCombate('destruir');
    reg('K8 Sinos: limparCombate remove os sinos (e nenhum pulso depois)', sinos().length === 0 && !L.projeteis.some((p) => p.sino), `${sinos().length}`);
    const j = L.def.golpes.sequencia_cima_pulo.sinos;
    reg('K8 Sinos: JSON pontos 60/120/180, duração 5, intervalo 60, raio 45, dano 6, atordoamento 16; sem caixa própria', j.pontos.join() === '60,120,180' && j.duracao === 5 && j.intervalo === 60 && j.raio === 45 && j.dano === 6 && j.atordoamento === 16 && !L.def.golpes.sequencia_cima_pulo.caixa, JSON.stringify(j));
    L.modos.recargas.clear();
  });

  // ---------- K9: Prisão Sonora ----------
  tentar('K9 prisao', () => {
    const a1 = prep(60); const f1 = contar(a1); const a2 = novoInimigo(a1, L.x + 85, L.y); const f2 = contar(a2); const a3 = novoInimigo(a1, L.x + 100, L.y); const f3 = contar(a3); const a4 = novoInimigo(a1, L.x + 200, L.y); const f4 = contar(a4);
    TECLAS.sequencia_baixo_pulo(); passo(80);
    const tres = [a1, a2, a3];
    reg('K9 Prisão: os 3 alvos à frente levam o 1º acerto (dano 25, sem derrubar) e ficam desorientados', tres.every((a) => a.log[0]?.dano === 25 && !a.log[0].derruba && a.log[0].st === 'desorientacao' && desorientado(a)), tres.map((a) => `${a.hits}/${a.log[0]?.dano}/${desorientado(a)}`).join(' '));
    reg('K9 Prisão: ~22 quadros depois levam o 2º acerto (dano 45, derruba) e caem', tres.every((a) => a.hits === 2 && a.log[1].dano === 45 && a.log[1].derruba && a.log[1].q - a.log[0].q >= 19 && a.log[1].q - a.log[0].q <= 25), tres.map((a) => `${a.hits}/${a.log[1]?.dano}/Δ${(a.log[1]?.q - a.log[0]?.q)?.toFixed?.(0)}`).join(' '));
    reg('K9 Prisão: cada acerto é sub-evento próprio (:g<i> e :g<i>b)', tres.every((a, i) => a.log[0].ev.endsWith(`:g${i + 1}`) && a.log[1].ev.endsWith(`:g${i + 1}b`)), tres.map((a) => a.log.map((x) => x.ev.split(':').pop()).join('/')).join(' '));
    reg('K9 Prisão: um 4º alvo mais longe (200 px, além dos anéis da tira) não é pego', a4.hits === 0, `${a4.hits}`);
    f1(); f2(); f3(); f4(); faxina();
    // interrompida logo depois do 1º: sem 2º
    const b1 = prep(60); const g1 = contar(b1); const b2 = novoInimigo(b1, L.x + 90, L.y); const g2 = contar(b2);
    TECLAS.sequencia_baixo_pulo(); ate(() => b1.hits >= 1 && b2.hits >= 1, 60); passo(2);
    const tinha = !!L.prisao; const rI = L.receberGolpe(b1, { nome: 'soco_inimigo', dano: 10, empurrao: 4, evento: 'k9i' }); passo(80);
    reg('K9 Prisão: se a Kin for interrompida logo depois do 1º acerto, não há 2º (e a prisão some)', tinha && rI === true && b1.hits === 1 && b2.hits === 1 && !L.prisao && !caiu(b1) && !caiu(b2), `tinha ${tinha} · ${b1.hits}/${b2.hits} · prisão ${!!L.prisao}`);
    g1(); g2(); faxina();
    // sem alvo: gasta o custo e não faz nada
    prep(400); const c0 = L.chakra; TECLAS.sequencia_baixo_pulo(); const gasto = c0 - L.chakra; passo(70);
    reg('K9 Prisão: sem alvo à frente o golpe sai sem efeito (e gasta o custo 45)', !L.prisao && Math.abs(gasto - 45) <= 2.5 && L.estado === 'parado', `gasto ${gasto.toFixed(1)}`);
    // alvo atrás não é pego
    const t = prep(60); const ft = contar(t); t.x = L.x - 80; TECLAS.sequencia_baixo_pulo(); passo(70);
    reg('K9 Prisão: alvo atrás da Kin não é pego', t.hits === 0, `${t.hits}`);
    ft();
    const j = L.def.golpes.sequencia_baixo_pulo;
    reg('K9 Prisão: JSON alcance 105 (anéis da tira até ~100), max 3, raio 40, segundaEm 22 (cabe no golpe de 34 quadros), segundo dano 45 derruba lança 260; 1º dano 25 + desorientacao 3 s', j.prisao.alcance === 105 && j.prisao.max === 3 && j.prisao.raio === 40 && j.prisao.segundaEm === 22 && j.prisao.segundo.dano === 45 && j.prisao.segundo.derruba === true && j.prisao.segundo.lanca === 260 && j.dano === 25 && j.status[0].tipo === 'desorientacao' && j.status[0].duracao === 3, JSON.stringify(j.prisao));
  });

  // ---------- K10: secreto Sinfonia da Ilusão ----------
  tentar('K10 secreto', () => {
    const rec = []; const ouvir = (d) => { if (d.golpe === 'sinfonia_ilusao') rec.push(d); }; bus.on('lutador:recarga', ouvir);
    try {
      const sd = L.def.secretos.sinfonia_ilusao;
      reg('K10 JSON: passos tras, cima, jutsu · custo 40 · cooldown 90 · tipo estado · duração 8 · 3 imagens (disparo 45, si_senbon / final si_pulso)', sd.passos.join() === 'tras,cima,jutsu' && sd.custoChakra === 40 && sd.cooldown === 90 && sd.tipo === 'estado' && sd.duracao === 8 && sd.imagens.quantidade === 3 && sd.imagens.disparo.intervalo === 45 && sd.imagens.disparo.golpe === 'si_senbon' && sd.imagens.final === 'si_pulso' && !!sd.golpes.si_senbon && !!sd.golpes.si_pulso, JSON.stringify([sd.passos, sd.custoChakra, sd.cooldown, sd.tipo]));
      // sem chakra não liga
      prep(60); L.chakra = 30; comandoSinfonia(); passo(3);
      reg('K10 Secreto: sem chakra (30 < 40) não liga', L.modos.secs.length === 0 && !L.modos.estado() && !(L.modos.recargas.get('sinfonia_ilusao') > 0), `${L.modos.secs.length}`);
      calma(); passo(80);
      // liga
      const e = prep(200); const f = contar(e); L.chakra = 100; const c0 = L.chakra; rec.length = 0;
      comandoSinfonia(); const qIni = { n: 0 };
      const st = L.modos.estado();
      reg('K10 Secreto: comando I+O → trás → cima → L liga (estado) e gasta 40', !!st && st.id === 'sinfonia_ilusao' && Math.abs(c0 - L.chakra - 40) <= 2.5 && L.modos.secs.length === 1, `${st?.id} · gasto ${(c0 - L.chakra).toFixed(1)}`);
      reg('K10 Secreto: cooldown 90 s (recarga e evento)', Math.abs(L.modos.recargas.get('sinfonia_ilusao') - 5400) <= 12 && rec.some((x) => x.tempoMax === 90), `${L.modos.recargas.get('sinfonia_ilusao')} · ${JSON.stringify(rec[0])}`);
      const imgs = (st?.imgs || []).slice(), objs = imgs.map((i) => i.obj);
      const listas = [s.inimigos, s.jogadores, L.alvosCache, e.alvosCache, s.objetos?.objetos || []];
      reg('K10 Secreto: 3 imagens em volta da Kin (~50 px), sem vida nem colisão (fora de todas as listas de alvo)', imgs.length === 3 && objs.every((o) => o?.active) && !imgs.some((i) => listas.some((l) => l.includes(i) || l.includes(i.obj)) || i instanceof Lutador || typeof i.receberGolpe === 'function') && imgs.every((i) => Math.abs(i.x - L.x) <= 52), `${imgs.length} · dx ${imgs.map((i) => (i.x - L.x).toFixed(0))}`);
      // projétil inimigo passa pelas imagens: tiro vindo da direita, na altura da imagem mais à frente
      const alto = imgs.slice().sort((a, b) => b.x - a.x)[0];
      const gS = { nome: 'shuriken_inimiga', dano: 5, empurrao: 0, pausa: 1, evento: 'k10s', projetil: { forma: 'shuriken', velocidade: 300, alcance: 400, altura: 30, profundidade: 14, alturaMax: 50 } };
      const px = new Projetil(e, gS, { x: alto.x + 60, y: alto.y, z: 30, vx: -300, vy: 0 }); e.projeteis.push(px);
      for (let i = 0; i < 40 && px.vivo; i++) passo(1);
      reg('K10 Secreto: o projétil inimigo atravessa a posição da imagem sem ser parado por ela (só morre depois, no corpo da Kin)', px.x < alto.x - 10, `parou em x ${px.x.toFixed(0)} · imagem ${alto.x.toFixed(0)} · Kin ${L.x.toFixed(0)}`);
      px.destruir(); e.projeteis = [];
      // golpe corpo a corpo inimigo sobre a posição de uma imagem: acerta a Kin ou ninguém, nunca a imagem
      const volta = () => { e.golpe = null; if (e.estado !== 'parado') e.mudar('parado'); e.x = L.x + 200; e.y = L.y; e.olhar = -1; };
      const melee = (largura) => ({ nome: 'melee_inimigo', anim: 'ataque1', inicio: 2, ativo: 8, recuperacao: 6, dano: 5, empurrao: 0, pausa: 0, caixa: { x: 0, largura, profundidade: 40, alturaMax: 90 } });
      let hitImg = false; const oImg = alto.receberGolpe; alto.receberGolpe = () => { hitImg = true; return true; };
      const vK0 = L.vida; e.x = alto.x + 20; e.y = alto.y; e.olhar = -1; e.usarGolpe('ataque1', melee(150)); passo(24); const vK1 = L.vida;
      volta(); passo(30); L.golpe = null; if (L.estado !== 'parado') L.mudar('parado'); passo(20);
      e.x = alto.x + 20; e.y = alto.y; e.olhar = -1; e.usarGolpe('ataque1', melee(30)); const vK2 = L.vida; passo(24); const vK3 = L.vida;
      volta(); passo(30);
      reg('K10 Secreto: golpe corpo a corpo inimigo sobre a imagem: o de caixa larga acerta a Kin (não a imagem); o de caixa curta, só sobre a imagem, não acerta ninguém', vK1 < vK0 && vK3 === vK2 && !hitImg && alto.vivo && alto.obj?.active && !e.alvosCache.includes(alto), `Kin ${vK0 - vK1} · curta ${vK2 - vK3} · imagem acertada ${hitImg}`);
      delete alto.receberGolpe; passo(10);
      // as imagens acompanham a Kin quando ela anda; a Kin anda e usa o L durante o estado
      const off0 = imgs.map((i) => [i.x - L.x, i.y - L.y]); const xi = L.x; k.direita.isDown = true; passo(40); soltar(); passo(2);
      const off1 = imgs.map((i) => [i.x - L.x, i.y - L.y]);
      reg('K10 Secreto: a Kin anda livre durante o estado (≥ 10 px) e as 3 imagens a acompanham (offset fixo ±3 px)', Math.abs(L.x - xi) >= 20 && off0.every((o, i) => Math.abs(o[0] - off1[i][0]) <= 3 && Math.abs(o[1] - off1[i][1]) <= 3), `andou ${(L.x - xi).toFixed(0)} · offsets ${JSON.stringify(off1)}`);
      L.olhar = 1; tecla('jutsu', 1); const usouL = L.golpe?.nome === 'jutsu'; passo(30);
      reg('K10 Secreto: a Kin usa o L (Senbons em Leque) durante o estado, sem encerrá-lo', usouL && L.modos.secs.length === 1, `golpe ${usouL}`);
      // 8 quadros antes do fim: um alvo novo junto à imagem mais à frente (e longe da própria Kin) para sentir o pulso final
      const faltam = L.modos.secs[0].q;
      for (let i = 0; i < faltam - 8; i++) passo(1);
      const alvoImg = (L.modos.secs[0]?.imgs || []).slice().sort((a, b) => b.x - a.x)[0];
      const tFinal = novoInimigo(e, alvoImg.x + 55, alvoImg.y); const fT = contar(tFinal);
      const dK = Math.abs(tFinal.x - L.x);
      const nSenb = e.log.filter((x) => x.dano === 10).length;
      ate(() => L.modos.secs.length === 0, 40); passo(30);
      const ult = tFinal.log[tFinal.log.length - 1];
      reg('K10 Secreto: o inimigo a ~200 px levou ≥ 8 senbons (dano 10) das imagens durante o estado', nSenb >= 8, `${nSenb} senbons de dano 10 (esperado ~30 se todos acertam)`);
      reg('K10 Secreto: no fim do tempo o pulso (dano 40, derruba, desorientação 2 s) pega o alvo perto de uma imagem e longe da Kin (' + dK.toFixed(0) + ' px)', dK > 82 && !!ult && ult.dano === 40 && ult.derruba && (caiu(tFinal) || tFinal.z > 0) && tFinal.hits >= 1, `${tFinal.hits} acertos · último ${ult?.dano}/${ult?.derruba} · ${tFinal.estado}`);
      reg('K10 Secreto: o estado acaba e as imagens somem (sem secreto ativo, sprites destruídos)', L.modos.secs.length === 0 && !L.modos.estado() && objs.every((o) => !o.active), `${L.modos.secs.length}`);
      fT(); f();
    } finally { bus.off('lutador:recarga', ouvir); soltar(); }
  });

  // ---------- K11: tempo total do secreto, cooldown e limpeza ----------
  tentar('K11 secreto2', () => {
    const e = prep(200); const f = contar(e); L.chakra = L.chakraMax; L.modos.recargas.clear();
    const alvoP = novoInimigo(e, L.x + 30, L.y); const fP = contar(alvoP); const tIni = t;   // alvo colado na Kin: o pulso final o derruba e marca o quadro dele
    comandoSinfonia(); const st0 = L.modos.secs[0];
    const ligou = !!st0; let n = ate(() => L.modos.secs.length === 0, 700); const qFim = Math.round((t - tIni) / 16.7);
    const pulsoFinal = alvoP.log.filter((x) => x.dano === 40 && x.derruba);
    const seg = qFim / 60;   // quadros do início do comando (I+O) até o pulso final
    reg('K11 Secreto: do comando (I+O) até o pulso final passam 7,8 a 8,3 s (468 a 498 quadros)', ligou && qFim >= 468 && qFim <= 498 && pulsoFinal.length === 1, `${qFim} quadros = ${seg.toFixed(2)} s · pulso final ${pulsoFinal.length}`);
    fP();
    const cd = L.modos.recargas.get('sinfonia_ilusao') > 0;
    calma(); L.chakra = L.chakraMax; comandoSinfonia(); passo(3);
    reg('K11 Secreto: dentro do cooldown de 90 s não liga de novo', cd && L.modos.secs.length === 0, `${L.modos.secs.length} · recarga ${L.modos.recargas.get('sinfonia_ilusao')}`);
    f();
    // limparCombate('destruir') no meio: apaga imagens e sinos, sem pulso
    const a = prep(200); const fa = contar(a); L.chakra = L.chakraMax; L.modos.recargas.clear(); L.x += 0;
    TECLAS.sequencia_cima_pulo(); passo(60); comandoSinfonia(); passo(10);
    const st = L.modos.estado(), objs = (st?.imgs || []).map((i) => i.obj), nSinos = sinos().length; const esq = (st?.imgs || []).slice().sort((p, q) => p.x - q.x)[0];
    const alvoPerto = novoInimigo(a, (esq?.x ?? L.x) - 55, esq?.y ?? L.y); const fp = contar(alvoPerto);
    L.limparCombate('destruir'); const hitsAntes = alvoPerto.hits; passo(80);
    reg('K11 limparCombate no meio apaga imagens e sinos, encerra o estado e não dá pulso', !!st && objs.length === 3 && objs.every((o) => !o.active) && nSinos === 3 && sinos().length === 0 && L.modos.secs.length === 0 && (st.imgs === null) && alvoPerto.hits === hitsAntes && alvoPerto.hits === 0 && !caiu(alvoPerto), `imagens ${objs.length} · vivas ${objs.filter((o) => o.active).length} · sinos ${nSinos}->${sinos().length} · acertos no alvo ${alvoPerto.hits}`);
    fa(); fp(); faxina();
  });

  // ---------- K12: morte real da Kin no meio do estado (por último: a Kin fica KO; o fim da fase é isolado como nas outras baterias) ----------
  tentar('K12 morte', () => {
    prep(40); faxina();
    const encOrig = s.encerrar; s.encerrar = () => {};   // isola: o KO do único jogador encerraria a fase e trocaria de cena
    try {
      const b = prep(200); const fb = contar(b); L.chakra = L.chakraMax; L.modos.recargas.clear(); comandoSinfonia(); passo(10);
      const st2 = L.modos.estado(), objs2 = (st2?.imgs || []).map((i) => i.obj); const esq2 = (st2?.imgs || []).slice().sort((p, q) => p.x - q.x)[0];
      const alvo2 = novoInimigo(b, (esq2?.x ?? L.x) - 55, esq2?.y ?? L.y); const f2 = contar(alvo2);
      L.vida = 1; const r = L.receberGolpe(b, { nome: 'letal', dano: 999999, derruba: true, evento: 'k12x' }); passo(150);
      reg('K12 morte real da Kin (golpe letal) no meio do estado: vira KO, as imagens somem e não há pulso', r === true && L.estado === 'ko' && objs2.length === 3 && objs2.every((o) => !o.active) && L.modos.secs.length === 0 && !alvo2.log.some((x) => x.dano === 40 || x.derruba), `${r} · ${L.estado} · imagens vivas ${objs2.filter((o) => o.active).length} · acertos ${JSON.stringify(alvo2.log.map((x) => x.dano))}`);
      fb(); f2();
    } finally { if (encOrig) s.encerrar = encOrig; else delete s.encerrar; }
  });

  // ---------- K13: tempos e alcances batem com a arte (ajuste à arte da Kin; tira = quadros ÷ fps × 60; alcance medido na tira, px à frente do centro da célula) ----------
  tentar('K13 arte', () => {
    const an = L.def.animacoes, G = L.def.golpes;
    const SL = { especial: 'ilusao_sinos', jutsu: 'senbons_leque', sequencia: 'danca_agulhas', sequencia_cima: 'chuva_senbons', sequencia_baixo: 'armadilha_fios', sequencia_pulo: 'deslocamento_silencioso', ds_senbons: 'ds_senbons', sequencia_cima_pulo: 'senbons_sonoros', sequencia_baixo_pulo: 'prisao_sonora' };
    const ruins = [], linhas = [];
    for (const [sl, anim] of Object.entries(SL)) {
      const gd = G[sl], a = an[anim], tira = a.quadros.length / a.fps * 60, dur = gd.inicio + gd.ativo + gd.recuperacao;
      linhas.push(`${anim} ${tira.toFixed(0)}/${dur}`);
      if (gd.anim !== anim || gd.provisorio || Math.abs(dur - tira) > 3) ruins.push(`${sl} ${dur} vs tira ${tira.toFixed(1)}`);
    }
    reg('K13 duração de cada golpe (inicio+ativo+recuperacao) ≈ tira (±3 quadros) e sem "provisorio"', ruins.length === 0, ruins.join(' | ') || linhas.join(' '));
    const alc = (p) => (p.saidaX ?? 0) + p.alcance, ok = (v, lo, hi) => v >= lo && v <= hi;
    reg('K13 alcance ≈ visual da tira: Ilusão −45..95 (anéis −43..94), Dança −70..105 (golpes de −73 a 106), Prisão 105 (anéis até ~100), fio 60 à frente (linha 30..91)',
      G.especial.caixa.x === -45 && G.especial.caixa.x + G.especial.caixa.largura === 95 && G.sequencia.caixa.x === -70 && ok(G.sequencia.caixa.x + G.sequencia.caixa.largura, 100, 110) && ok(G.sequencia_baixo_pulo.prisao.alcance, 100, 115) && ok(G.sequencia_baixo.armadilha.frente, 55, 65),
      JSON.stringify([G.especial.caixa, G.sequencia.caixa, G.sequencia_baixo_pulo.prisao.alcance, G.sequencia_baixo.armadilha.frente]));
    reg('K13 alcance dos projéteis ≈ visual: Leque ~178 (arte 176), Chuva 190 (arte 183), ds_senbons ~168 (arte 165); os 3 invisíveis (a tira já desenha)',
      ok(alc(G.jutsu.projetil), 170, 185) && ok(G.sequencia_cima.projetil.alcance, 180, 195) && ok(alc(G.ds_senbons.projetil), 160, 175) && [G.jutsu, G.sequencia_cima, G.ds_senbons].every((x) => x.projetil.invisivel === true),
      JSON.stringify([alc(G.jutsu.projetil), G.sequencia_cima.projetil.alcance, alc(G.ds_senbons.projetil)]));
    reg('K13 anel da Ilusão é `invisivel`; sinos cravados e fio da armadilha NÃO são invisíveis (ficam no chão depois da tira)', G.especial.anel.invisivel === true && !G.sequencia_cima_pulo.sinos.invisivel && !G.sequencia_baixo.armadilha.invisivel, 'ok');
    const t = G.sequencia.temposAcerto;
    reg('K13 Dança: 5 `temposAcerto` nos contatos da arte (quadros 0,2,4,9,12 da tira a 18 fps) dentro da janela ativa', t.length === 5 && t[0] === G.sequencia.inicio && t[4] <= G.sequencia.inicio + G.sequencia.ativo && t.every((v, i) => i === 0 || v > t[i - 1]), JSON.stringify(t));
    reg('K13 Prisão: a 2ª rajada cai dentro do golpe (inicio + segundaEm < duração da tira) e o fio/sinos são armados no quadro certo (fio no último quadro, sinos no pouso do sino)', G.sequencia_baixo_pulo.inicio + G.sequencia_baixo_pulo.prisao.segundaEm < 34 && G.sequencia_baixo.inicio >= 30 && ok(G.sequencia_cima_pulo.inicio, 24, 32), `${G.sequencia_baixo_pulo.inicio}+${G.sequencia_baixo_pulo.prisao.segundaEm} · fio ${G.sequencia_baixo.inicio} · sinos ${G.sequencia_cima_pulo.inicio}`);
    // medido de verdade: o Leque só sai (projétil) no quadro da mão estendida (quadro 1 da tira = ~4)
    prep(60); let qd = -1, q = 0; TECLAS.jutsu();
    for (let i = 0; i < 40 && qd < 0; i++) { passo(1); q++; if (senbons().length) qd = q; }
    reg('K13 Leque: os senbons saem por volta do quadro 1 da tira (~4 quadros após a tecla, margem do disparo)', qd >= 2 && qd <= 12, `quadro ${qd}`);
    calma(); faxina();
  });

  // ---------- fim ----------
  faxina();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'kin_moveset pronto';
