// Teste do Lote 19 (moveset do Orochimaru conforme o design 4.19) — docs/SPEC_orochimaru_moveset.md §5.
// Uso: await fetch('/tools/testes/orochimaru_moveset.js').then(r=>r.text()).then(eval); await testarOrochimaru()
// Devolve { total, passaram, falhas, tudo, erros } (como as outras baterias). Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots (nome, cooldown, custo, disparo por tecla), Erupção de Serpentes (frente e trás caem e sobem, serpentes só visuais), Sen'eijashu (2 serpentes que
// voltam e somem; o acerto vale só na ida), Combo Kusanagi (5 acertos, só o último derruba), Extensão do Pescoço (alcance), Fūton: Daitoppa (vendaval da boca, derruba todos no cone; era a Prisão de Serpentes:
// chefe vira lentidão), Deslocamento Serpentino (avanço, invencível, derruba), Serpente Gigante (aviso, faixa, dono livre, fora das listas de alvo, golpes inimigos a
// atravessam, troca/limpeza/interrupção/morte), Sen'ei Tajashu (leque, 1 acerto por alvo), Regeneração (I+O, cura, limpa status, defesa, 1x por fase, sem chakra) e o
// secreto Edo Tensei (Hokages livres por 60 s: andam, batem, raízes e onda, molhado/amarrado, figuras fora das listas de alvo, duração, limpeza e morte).
window.testarOrochimaru = async function (id = 'orochimaru', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'orochimaru_moveset');   // o Orochimaru só tem a tira "parado": espera o Boot inteiro (usa as animações do Naruto como sinal)
  const restaurarSave = NCT.guardarSave();
  try {
  const g = NC.game; let t = performance.now(), Q = 0;
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); Q++; } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  if (!g.cache.json.exists('char:orochimaru')) g.cache.json.add('char:orochimaru', { id: 'orochimaru', herda: 'genin', nome: 'Orochimaru', nomeCurto: 'Orochimaru', cor: '#6a7a5a' });   // fallback: ficha da Frente 1 ausente
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  const { Projetil } = await import('/src/combat/Projetil.js');
  const { bus, EV } = await import('/src/core/EventBus.js');
  let s, L, k, C;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).map((l) => l.trim().replace('http://localhost:8090', '')).join(' | ')); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  const tecla = (n, q = 2) => { k[n]._justDown = true; k[n].isDown = true; passo(q); k[n].isDown = false; passo(1); };
  const aperta = (n) => { k[n]._justDown = true; k[n].isDown = true; passo(1); };
  const antes = g.scene.getScene('Stage')?.jogadores?.[0];   // espera a cena NOVA (sem isso pegava o lutador da bateria anterior)
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.jogadores[0] !== antes && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; C = s.controles[0]; k = C.k;
  let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
  soltar(); s.ias.length = 0; passo(50);
  const extras = [];
  const faxina = () => { extras.forEach((e) => e.destruir()); extras.length = 0; s.inimigos = s.inimigos.filter((e) => !e.removido); };
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido && !extras.includes(e)).sort((a, b) => a.x - b.x);
  const protegerOutros = (e0) => { for (const o of s.inimigos) if (o !== e0 && !extras.includes(o)) { o.invencivel = 99999; o.status.limpar(); o.status.imune.clear(); o.status.imuneControle = 0; } };
  const afastar = (e0) => { for (const o of s.inimigos) if (o !== e0 && !extras.includes(o)) { o.x = L.x + 3000; } };   // os outros inimigos longe: o "mais próximo" é sempre o do teste
  const prep = (dist = 40, xL = 70) => {
    soltar(); passo(80); faxina();
    L.modos.encerrarTudo(true); L.modos.recargas.clear(); L.modos.usados.clear();
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; L.sopro = null; L.soproDy = 0; L.passivaOn = false;
    L.imagens = []; L.prisao = null;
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
    L.x = cam + xL; L.y = Math.min(Math.max(e.y, s.chao.yMin + 30), s.chao.yMax - 30); e.x = L.x + dist; e.y = L.y; L.olhar = 1; e.olhar = dist < 0 ? 1 : -1;
    afastar(e);
    passo(3); return e;
  };
  const novoInimigo = (base, x, y) => {
    const e = new Lutador(s, Dados.personagem(s, base.id), { x, y, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; s.inimigos.push(e); extras.push(e); passo(1); return e;
  };
  const contar = (e) => { const o = e.receberGolpe.bind(e); e.hits = 0; e.log = []; e.zMax = 0; e.receberGolpe = (a, gg) => { const z0 = e.z, est = e.estado; const r = o(a, gg); if (r && r !== 'kawarimi' && a.equipe === L.equipe) { e.hits++; e.log.push({ ev: String(gg.evento), z: z0, est, derruba: !!gg.derruba, dano: gg.dano, q: L.quadros, Q, st: (gg.status || []).map((x) => x.tipo).join(), lanca: gg.lanca, empurrao: gg.empurrao }); } return r; }; return () => { e.receberGolpe = o; }; };
  const ate = (fn, max = 400) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
  const caiu = (e) => ['caido', 'levantando'].includes(e.estado);
  const calma = () => { L.golpe = null; L.sopro = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.rajada = null; L.imagens = []; L.prisao = null; if (L.estado !== 'parado') L.mudar('parado'); L.z = 0; L.vz = 0; L.vxGolpe = 0; };
  const serpentes = () => L.projeteis.filter((p) => p instanceof Projetil && p.forma === 'serpente' && p.vivo);
  const gigante = () => L.projeteis.find((p) => p.serpenteGigante && p.vivo);
  const cobrasChao = () => L.projeteis.filter((p) => p.cobras && p.vivo);
  const lutaDe = (e, fn) => { const f = contar(e); try { return fn(); } finally { f(); } };
  const listasDeAlvo = (e) => [s.inimigos, s.jogadores, L.alvosCache, e.alvosCache, s.objetos?.objetos || [], s.objetos?.alvos || [], s.perigos?.alvos || []];
  const foraDasListas = (ent, e) => !listasDeAlvo(e).some((l) => l.includes(ent) || (ent.obj && l.includes(ent.obj)) || (ent.gr && l.includes(ent.gr)) || (ent.spr && l.includes(ent.spr)))
    && !(ent instanceof Lutador) && typeof ent.receberGolpe !== 'function' && ent.vida == null && ent.equipe == null;
  // Golpe corpo a corpo e projétil inimigos por cima de (x, y), onde o Orochimaru NÃO está: nada pode ser acertado além dele; devolve o que aconteceu
  const passaPor = (ent, x, y) => {
    let acertou = false; const o = ent.receberGolpe; ent.receberGolpe = () => { acertou = true; return true; };
    const sw = novoInimigo(alvos()[0], x - 20, y); sw.olhar = 1; sw.status.limpar();
    const melee = (largura) => ({ nome: 'melee_inimigo', anim: 'ataque1', inicio: 2, ativo: 8, recuperacao: 6, dano: 5, empurrao: 0, pausa: 0, caixa: { x: 0, largura, profundidade: 40, alturaMax: 90 } });
    const gS = { nome: 'shuriken_inimiga', dano: 5, empurrao: 0, pausa: 1, evento: 'po' + Q, projetil: { forma: 'shuriken', velocidade: 300, alcance: 400, altura: 30, profundidade: 14, alturaMax: 50 } };
    const px = new Projetil(sw, gS, { x: x - 50, y, z: 30, vx: 300, vy: 0 }); sw.projeteis.push(px);
    const v0 = L.vida; sw.usarGolpe('ataque1', melee(40)); let xMax = px.x;
    for (let i = 0; i < 22; i++) { passo(1); if (px.vivo) { xMax = Math.max(xMax, px.x); if (px.x > x + 12) px.destruir(); } }   // o projétil já passou por cima: tira antes de atingir o Orochimaru (o dano de corpo a corpo é medido à parte)
    const dKin = v0 - L.vida;
    px.destruir(); sw.projeteis = [];
    // controle: o mesmo golpe, agora sobre a posição do Orochimaru, acerta
    sw.golpe = null; if (sw.estado !== 'parado') sw.mudar('parado'); sw.x = L.x - 20; sw.y = L.y; sw.olhar = 1; sw.invencivel = 0;
    const v1 = L.vida; sw.usarGolpe('ataque1', melee(60)); passo(14); const dCtrl = v1 - L.vida;
    delete ent.receberGolpe; if (o) ent.receberGolpe = o;
    sw.destruir(); extras.splice(extras.indexOf(sw), 1); s.inimigos = s.inimigos.filter((q) => !q.removido);
    return { acertou, dKin, dCtrl, xMax, xAlvo: x };
  };

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.19 (nome, cooldown em s, custo de chakra) por slot
  const NORMAL = {
    especial: ['Erupção de Serpentes', 5, 60], jutsu: ["Sen'eijashu", 4, 25], sequencia: ['Combo Kusanagi', 3, 8],
    sequencia_cima: ['Extensão do Pescoço', 3, 20], sequencia_baixo: ['Fūton: Daitoppa', 6, 25], sequencia_pulo: ['Deslocamento Serpentino', 3, 25],
    sequencia_cima_pulo: ['Invocação: Serpente Gigante', 7, 40], sequencia_baixo_pulo: ["Sen'ei Tajashu", 7, 45],
  };
  const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); soltar(); };
  const comandoEdo = () => { abrir(); tecla('esquerda'); tecla('cima'); tecla('jutsu'); };
  const comandoRegen = () => { abrir(); };   // I+O sozinho: dispara quando a janela do comando estoura (~20 quadros); quem chama espera

  // ---------- O1: os 8 slots ----------
  tentar('O1 slots', () => {
    const a = L.defBase.atributos;
    reg('O1 atributos: vida 1100, ataque 110, defesa 30, velocidade 100, chakra 140, regenChakra 5', a.vida === 1100 && a.ataque === 110 && a.defesa === 30 && a.velocidade === 100 && a.chakra === 140 && a.regenChakra === 5, JSON.stringify(a));
    for (const [slot, [nome, cd, custo]] of Object.entries(NORMAL)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`O1 ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`O1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`O1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      calma();
    }
    prep(40);
    const sem0 = Object.keys(NORMAL).filter((sl) => !L.def.golpes[sl].provisorio && !L.resolverAnim(L.def.golpes[sl].anim || sl));   // provisório OU com arte própria (como o S1 do Sasuke)
    reg('O1 todos os golpes têm arte própria ou estão marcados "provisorio"; o Edo Tensei (sem tira) segue provisório', sem0.length === 0 && L.def.secretos.edo_tensei.provisorio === true, sem0.join());
    const comArte = Object.keys(NORMAL).filter((sl) => !!L.resolverAnim(L.def.golpes[sl].anim) && L.def.golpes[sl].provisorio);
    reg('O1 golpe com tira própria não carrega mais "provisorio" (os 8 slots já têm tira)', comArte.length === 0, comArte.join());
    const durOk = Object.keys(NORMAL).filter((sl) => { const gd = L.def.golpes[sl], an = L.def.animacoes?.[gd.anim]; return !an || Math.abs(gd.inicio + gd.ativo + gd.recuperacao - an.quadros.length / an.fps * 60) > 1; });
    reg('O1 duração (inicio + ativo + recuperacao) = quadros da tira / fps × 60 (± 1) nos 8 golpes', durOk.length === 0, durOk.join());
    reg('O1 só uma amplificação (Regeneração) e dois secretos (Edo Tensei e Kuchiyose: Manda); sem transformação nem passiva', !L.def.transformacoes && Object.keys(L.def.amplificacoes || {}).join() === 'regeneracao' && Object.keys(L.def.secretos || {}).join() === 'edo_tensei,manda' && !L.defBase.passiva, `${Object.keys(L.def.transformacoes || {})} ${Object.keys(L.def.amplificacoes || {})} ${Object.keys(L.def.secretos || {})}`);
    reg('O1 a ficha herda genin (ataque1..3 do modelo continuam)', !!L.def.golpes.ataque1 && !!L.def.golpes.ataque3, Object.keys(L.def.golpes).join());
  });

  // ---------- O2: Erupção de Serpentes ----------
  tentar('O2 erupcao', () => {
    const e = prep(50); const f = contar(e); const t2 = novoInimigo(e, L.x - 50, L.y); const f2 = contar(t2); const longe = novoInimigo(e, L.x + 200, L.y); const f3 = contar(longe);
    const meio = novoInimigo(e, L.x + 110, L.y); const f5 = contar(meio); const meioT = novoInimigo(e, L.x - 110, L.y); const f6 = contar(meioT);   // controle: fora do alcance visual (~70 px + corpo)
    TECLAS.especial(); let zE = 0, zT = 0, vistasArte = 0;
    for (let i = 0; i < 100; i++) { passo(1); zE = Math.max(zE, e.z); zT = Math.max(zT, t2.z); vistasArte = Math.max(vistasArte, cobrasChao().length); }
    const qHit = e.log[0]?.q;
    reg('O2 Erupção: o alvo à frente (+50) e o alvo atrás (−50) levam 1 acerto (dano 50, derruba) e sobem do chão (z > 20)', e.hits === 1 && t2.hits === 1 && e.log[0].derruba && t2.log[0].derruba && e.log[0].dano === 50 && zE > 20 && zT > 20, `frente ${e.hits}/z ${zE.toFixed(0)} · trás ${t2.hits}/z ${zT.toFixed(0)}`);
    reg('O2 Erupção: os dois caem e voltam a ficar de pé (z = 0, nem caídos nem levantando) e os alvos a ±110 e a 200 px (fora do alcance visual de ~70 px) não são pegos', !caiu(e) && !caiu(t2) && e.z === 0 && t2.z === 0 && longe.hits === 0 && meio.hits === 0 && meioT.hits === 0, `${e.estado}/${t2.estado} · longe ${longe.hits} · ±110 ${meio.hits}/${meioT.hits}`);
    reg('O2 Erupção: o acerto cai quando as serpentes da tira aparecem (quadros 15–30 do golpe)', qHit >= 14 && qHit <= 30, `quadro ${qHit}`);
    reg('O2 Erupção: com a tira própria o desenho em código sai (nenhuma entidade de serpentes do chão)', vistasArte === 0 && cobrasChao().length === 0, `vistas ${vistasArte}`);
    f(); f2(); f3(); f5(); f6(); faxina();
    // substituto: sem a tira (anim inexistente) o desenho em código volta (1 entidade, 6 cobras, fora das listas de alvo, some sozinha)
    const es = prep(50); L.chakra = L.chakraMax; L.modos.recargas.clear(); L.usarGolpe('especial', { ...L.def.golpes.especial, anim: 'sem_arte_teste' });
    let ent = null, vistas = 0, nCobras = 0;
    for (let i = 0; i < 100; i++) { passo(1); const c = cobrasChao(); if (c.length) { ent = ent || c[0]; vistas = Math.max(vistas, c.length); nCobras = c[0].cobras.length; } }
    reg('O2 Erupção sem tira: surge 1 entidade de serpentes do chão (6 cobras), fora de todas as listas de alvo, que some sozinha (~30 quadros) e não fica em L.projeteis', !!ent && vistas === 1 && nCobras === 6 && foraDasListas(ent, es) && !ent.vivo && !ent.gr && cobrasChao().length === 0, `vistas ${vistas} · cobras ${nCobras} · viva ${ent?.vivo}`);
    calma(); faxina();
    const gd = L.def.golpes.especial;
    reg('O2 Erupção: JSON caixa x −70 / largura 140 / profundidade 40 / alturaMax 90, lança 300, serpentes quantidade 6 (invisivel com tira)', gd.caixa.x === -70 && gd.caixa.largura === 140 && gd.caixa.profundidade === 40 && gd.serpentes.invisivel === true && gd.caixa.alturaMax === 90 && gd.lanca === 300 && gd.derruba === true && gd.serpentes.quantidade === 6, JSON.stringify([gd.caixa, gd.serpentes]));
    // dono interrompido de verdade antes do tique `inicio`: sem serpentes e sem acerto
    const e2 = prep(50); const f4 = contar(e2); TECLAS.especial(); const antes = L.quadros;
    L.receberGolpe(e2, { nome: 'soco_inimigo', dano: 10, empurrao: 4, evento: 'o2i' }); passo(40);
    reg('O2 Erupção: se o Orochimaru é interrompido (receberGolpe real) antes do `inicio`, não há serpentes nem acerto (e o chakra já foi gasto)', antes < 15 && cobrasChao().length === 0 && f4 && e2.hits === 0 && L.chakra < L.chakraMax - 50, `quadro ${antes} · cobras ${cobrasChao().length} · acertos ${e2.hits}`);
    f4(); faxina();
  });

  // ---------- O3: Sen'eijashu ----------
  tentar('O3 seneijashu', () => {
    const e = prep(150); const f = contar(e); const vistos = new Set(); let nmax = 0, rec = null, xs = [], B = null, fB = null;
    TECLAS.jutsu(); let qSumiu = null, q0 = 0;
    for (let i = 0; i < 100; i++) {
      passo(1); q0++;
      for (const p of serpentes()) vistos.add(p); nmax = Math.max(nmax, serpentes().length);
      const r = serpentes().find((p) => p.recolhendo);
      if (r && !rec) { rec = r; B = novoInimigo(e, r.x, r.y); fB = contar(B); }   // alguém entra na rota da serpente que está voltando
      if (rec && rec.vivo) xs.push(rec.x);
      if (qSumiu === null && vistos.size && serpentes().length === 0) qSumiu = q0;
    }
    reg('O3 Sen\'eijashu: saem 2 projéteis de forma "serpente" ao mesmo tempo (eventoProprio, recolhe)', vistos.size === 2 && nmax === 2 && [...vistos].every((p) => p.p.recolhe === true && p.golpe.projetil.eventoProprio === true), `${vistos.size} · simultâneos ${nmax}`);
    reg('O3 Sen\'eijashu: o alvo a ~150 px leva dano 24 (1 ou 2 serpentes), sem cair', e.hits >= 1 && e.hits <= 2 && e.log.every((x) => x.dano === 24 && !x.derruba) && !caiu(e), `${e.hits} · ${JSON.stringify(e.log.map((x) => x.dano))}`);
    reg('O3 Sen\'eijashu: a serpente volta ao dono (x só diminui, ≥ 80 px de volta), vira entidade na volta e some', !!rec && xs.length >= 3 && xs.every((v, i) => i === 0 || v <= xs[i - 1] + 0.01) && xs[0] - xs[xs.length - 1] >= 80 && rec.entidade === true && !rec.vivo, `${xs.length} quadros · ${xs[0]?.toFixed(0)} → ${xs[xs.length - 1]?.toFixed(0)}`);
    reg('O3 Sen\'eijashu: nenhuma serpente resta em L.projeteis ~1 s depois do disparo (somem em < 1 s)', L.projeteis.length === 0 && qSumiu !== null && qSumiu <= 60, `restam ${L.projeteis.length} · sumiram em ${qSumiu} quadros`);
    reg('O3 Sen\'eijashu: o acerto vale só na ida: o inimigo que entra na rota da serpente que volta NÃO é atingido', !!B && B.hits === 0 && B.vida === B.vidaMax, `${B?.hits}`);
    f(); fB?.(); faxina();
    // sem alvo: chegam ao alcance (~200) e voltam
    const lg = prep(500); let dmax = 0; TECLAS.jutsu(); let sumiu = null;
    for (let i = 0; i < 100; i++) { passo(1); for (const p of serpentes()) dmax = Math.max(dmax, p.x - L.x); if (sumiu === null && i > 10 && serpentes().length === 0) sumiu = i; }
    reg('O3 Sen\'eijashu: sem alvo as serpentes vão até o alcance (160 px a partir da saída de 16 px: 170–185 do corpo, a ponta da tira em ~176) e depois somem (voltando)', dmax >= 170 && dmax <= 185 && serpentes().length === 0 && L.projeteis.length === 0, `alcance ${dmax.toFixed(0)} · sumiram em ${sumiu}`);
    const alvoLonge = prep(215); const fl = contar(alvoLonge); TECLAS.jutsu(); passo(80);
    reg('O3 Sen\'eijashu: alvo além do alcance (215 px; o limite é ~196) não é atingido', alvoLonge.hits === 0, `${alvoLonge.hits}`); fl();
    const e0 = prep(150); const f0 = contar(e0); let qHit0 = null, invis = true; TECLAS.jutsu();
    for (let i = 0; i < 80; i++) { passo(1); if (qHit0 === null && e0.hits) qHit0 = L.quadros; for (const p of serpentes()) { invis = invis && p.semDesenho === true && p.obj.visible === false; } }
    reg('O3 Sen\'eijashu: o acerto cai com as serpentes da tira (quadros 13–43 do golpe) e, com a tira, o projétil é invisível (só colisão)', qHit0 !== null && qHit0 >= 13 && qHit0 <= 43 && invis, `quadro ${qHit0} · invisíveis ${invis}`); f0();
    prep(500); L.chakra = L.chakraMax; L.modos.recargas.clear(); L.usarGolpe('jutsu', { ...L.def.golpes.jutsu, anim: 'sem_arte_teste' }); passo(14);
    const sp = serpentes()[0];
    reg('O3 Sen\'eijashu sem tira: o projétil volta a ser visível, com a folha fx:orochimaru_serpente (ou o desenho em código se a folha faltar)', !!sp && sp.semDesenho === false && sp.obj.visible === true && (sp.graf ? !s.textures.exists('fx:orochimaru_serpente') : sp.obj.texture?.key === 'fx:orochimaru_serpente'), `${sp?.graf} · ${sp?.obj?.texture?.key}`); calma();
    const j = L.def.golpes.jutsu.projetil;
    reg('O3 Sen\'eijashu: JSON forma serpente, recolhe, invisivel, quantidade 2, espalhamento 10, alcance 160, velocidade 430, eventoProprio; dano 24, empurrão 4', j.forma === 'serpente' && j.recolhe === true && j.invisivel === true && j.quantidade === 2 && j.espalhamento === 10 && j.alcance === 160 && j.velocidade === 430 && j.eventoProprio === true && L.def.golpes.jutsu.dano === 24 && L.def.golpes.jutsu.empurrao === 4 && !L.def.golpes.jutsu.derruba, JSON.stringify(j));
  });

  // ---------- O4: Combo Kusanagi ----------
  tentar('O4 kusanagi', () => {
    const e = prep(40); const f = contar(e); let zMax = 0;
    TECLAS.sequencia(); for (let i = 0; i < 150; i++) { passo(1); zMax = Math.max(zMax, e.z); }
    const n = e.log, evs = n.map((x) => x.ev.split(':').pop()).join(',');
    reg('O4 Kusanagi: 5 acertos no mesmo alvo (n1..n5), só o 5º derruba, e o alvo termina de pé', n.length === 5 && evs === 'n1,n2,n3,n4,n5' && n[4].derruba && n.slice(0, 4).every((x) => !x.derruba) && zMax > 20 && !caiu(e), `${n.length} · ${evs} · derruba ${n.map((x) => x.derruba)} · z ${zMax.toFixed(0)}`);
    reg('O4 Kusanagi: dano 14/14/16/16/40 com intervalo ~4 quadros, os 5 acertos dentro da janela da lâmina cheia (quadros 30–48 do golpe)', n.map((x) => x.dano).join() === '14,14,16,16,40' && n.slice(1).every((x, i) => Math.abs(x.q - n[i].q - 4) <= 2) && n.every((x) => x.q >= 29 && x.q <= 49), `${n.map((x) => `${x.dano}@${x.q?.toFixed(0)}`)}`);
    f();
    const lg4 = prep(165); const fl4 = contar(lg4); TECLAS.sequencia(); passo(100);
    reg('O4 Kusanagi: o alvo a 165 px (além da lâmina de ~108 px + avanço de 30 + corpo) não é atingido', lg4.hits === 0, `${lg4.hits}`); fl4();
    const gc = L.def.golpes.sequencia;
    reg('O4 Kusanagi: JSON acertos 5, intervalo 4, empurrão parcial 0, avanço 30, investida desliza 0, caixa largura 100, fxAcerto corte', gc.acertos === 5 && gc.intervaloAcerto === 4 && gc.empurraoParcial === 0 && gc.avanco === 30 && gc.investida?.desliza === 0 && gc.caixa.largura === 100 && gc.fxAcerto === 'fx:orochimaru_corte_espada', JSON.stringify([gc.acertos, gc.intervaloAcerto, gc.avanco, gc.caixa]));
  });

  // ---------- O5: Extensão do Pescoço ----------
  tentar('O5 pescoco', () => {
    const e = prep(160); const f = contar(e); const x0 = L.x; let zMax = 0, n = 0, vistos = new Set();
    TECLAS.sequencia_cima(); for (let i = 0; i < 120; i++) { passo(1); zMax = Math.max(zMax, e.z); for (const p of serpentes()) vistos.add(p); }
    reg('O5 Pescoço: o alvo a ~160 px leva 1 acerto (dano 45, derruba, lança 380), sobe do chão e volta a ficar de pé', e.hits === 1 && e.log[0].dano === 45 && e.log[0].derruba && e.log[0].lanca === 380 && zMax > 20 && e.z === 0 && !caiu(e), `${e.hits} · z ${zMax.toFixed(0)} · ${e.estado}`);
    reg('O5 Pescoço: sai 1 cabeça de serpente que volta e some, e o corpo do Orochimaru fica parado (≤ 2 px)', vistos.size === 1 && L.projeteis.length === 0 && Math.abs(L.x - x0) <= 2, `${vistos.size} · restam ${L.projeteis.length} · Δx ${(L.x - x0).toFixed(1)}`);
    f();
    const lg = prep(230); const fl = contar(lg); TECLAS.sequencia_cima(); passo(100);
    reg('O5 Pescoço: o alvo a ~230 px não é atingido (alcance 155 + saída 14 + corpo ≈ 189)', lg.hits === 0, `${lg.hits}`); fl();
    const lg5 = prep(198); const fl5 = contar(lg5); TECLAS.sequencia_cima(); passo(100);
    reg('O5 Pescoço: o alvo a 198 px (logo além da ponta da tira, ~190) não é atingido', lg5.hits === 0, `${lg5.hits}`); fl5();
    const t5 = prep(160); const ft5 = contar(t5); TECLAS.sequencia_cima(); passo(100);
    reg('O5 Pescoço: a mordida cai quando o pescoço chega (quadros 12–24 do golpe; alcance cheio da tira a partir do 21)', t5.hits === 1 && t5.log[0].q >= 12 && t5.log[0].q <= 24, `quadro ${t5.log[0]?.q}`); ft5();
    const j = L.def.golpes.sequencia_cima.projetil;
    reg('O5 Pescoço: JSON forma serpente, recolhe, invisivel, alcance 155, velocidade 950, raio 8', j.forma === 'serpente' && j.recolhe === true && j.invisivel === true && j.alcance === 155 && j.velocidade === 950 && j.raio === 8 && !j.quantidade, JSON.stringify(j));
  });

  // ---------- O6: Fūton: Daitoppa (rodada 2, no lugar da Prisão de Serpentes) ----------
  tentar('O6 daitoppa', () => {
    const fxs = () => s.children.list.filter((o) => o.texture?.key === 'fx:orochimaru_daitoppa' && o.active);
    const e = prep(100); const f = contar(e); let fx = null, qFx = null;
    TECLAS.sequencia_baixo(); for (let i = 0; i < 50; i++) { passo(1); const v = fxs()[0]; if (v && !fx) { fx = { x: v.x - L.x, y: L.y - v.y, ox: v.originX, oy: v.originY, flip: v.flipX }; qFx = L.quadros; } }
    reg('O6 Daitoppa: o alvo a ~100 px leva dano 18 e cai (empurrado)', e.hits === 1 && e.log[0].dano === 18 && e.log[0].derruba, `${e.hits} · ${JSON.stringify(e.log[0])}`);
    reg('O6 Daitoppa: o acerto e o vento saem no 1º quadro de sopro (quadro 15 do golpe), tira orochimaru:daitoppa', e.log[0]?.q >= 15 && e.log[0]?.q <= 20 && qFx >= 14 && qFx <= 16, `acerto ${e.log[0]?.q} · fx ${qFx}`);
    reg('O6 Daitoppa: o vento nasce na boca (x +30, 76 px acima dos pés), origem (0,02; 0,5)', !!fx && fx.x === 30 && Math.abs(fx.y - 76) <= 1 && Math.abs(fx.ox - 0.02) < 0.001 && fx.oy === 0.5 && !fx.flip, JSON.stringify(fx));
    f(); calma(); faxina();
    // olhando para a esquerda: origem espelhada e flipX
    const el = prep(-100); L.olhar = -1; const fel = contar(el); let fx2 = null;
    TECLAS.sequencia_baixo(); for (let i = 0; i < 50; i++) { passo(1); const v = fxs()[0]; if (v && !fx2) fx2 = { x: v.x - L.x, ox: v.originX, flip: v.flipX }; }
    reg('O6 Daitoppa espelhado: vento à esquerda (x −30, origem 0,98, flipX) e acerta o alvo à esquerda', !!fx2 && fx2.x === -30 && Math.abs(fx2.ox - 0.98) < 0.001 && fx2.flip && el.hits === 1, JSON.stringify(fx2)); fel(); L.olhar = 1; calma(); faxina();
    // pega todos no cone: dois alvos (a 60 e a 160 px, em profundidades diferentes) no mesmo sopro
    const a1 = prep(60); const fa1 = contar(a1);
    const c2 = s.inimigos.find((x) => x !== a1 && x.vivo);
    let ok2 = false;
    if (c2) { c2.x = L.x + 160; c2.y = L.y + 25; c2.z = 0; c2.invencivel = 0; const fc2 = contar(c2); TECLAS.sequencia_baixo(); passo(50); ok2 = a1.hits === 1 && c2.hits === 1; reg('O6 Daitoppa: pega todos no cone (alvos a 60 e 160 px, profundidade ±25)', ok2, `${a1.hits} · ${c2.hits}`); fc2(); }
    else { TECLAS.sequencia_baixo(); passo(50); reg('O6 Daitoppa: pega todos no cone (só 1 inimigo no cenário)', a1.hits === 1, `${a1.hits}`); }
    fa1(); calma(); faxina();
    const lg = prep(200); const fl = contar(lg); TECLAS.sequencia_baixo(); passo(50);
    reg('O6 Daitoppa: o alvo a 200 px (além do vento, ~175 px) não é pego', lg.hits === 0, `${lg.hits}`); fl();
    const j = L.def.golpes.sequencia_baixo;
    reg('O6 Daitoppa: JSON nome, caixa x 20 / largura 155 / profundidade 34 / alturaMax 100, dano 18, derruba, empurrão 60, sem status nem serpentes', j.nome === 'Fūton: Daitoppa' && j.anim === 'daitoppa' && j.caixa.x === 20 && j.caixa.largura === 155 && j.caixa.profundidade === 34 && j.caixa.alturaMax === 100 && j.dano === 18 && j.derruba && j.empurrao === 60 && !j.status && !j.serpentes, JSON.stringify(j.caixa));
  });

  // ---------- O7: Deslocamento Serpentino ----------
  tentar('O7 deslocamento', () => {
    const e = prep(330); const f = contar(e); const x0 = L.x, v0 = L.vida;
    TECLAS.sequencia_pulo();
    const r1 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'o7a' }); passo(3); const r2 = L.receberGolpe(e, { nome: 'teste', dano: 40, evento: 'o7b' });
    reg('O7 Deslocamento: nos primeiros quadros não leva dano (invencível até o quadro 10)', r1 === false && r2 === false && L.vida === v0, `${r1}/${r2} · vida ${v0 - L.vida}`);
    passo(60);
    reg('O7 Deslocamento: o Orochimaru avança ≥ 100 px (~140) rente ao chão sem alvo, sem virar, e termina em pé no chão', L.x - x0 >= 100 && L.x - x0 <= 150 && L.olhar === 1 && L.z === 0 && L.estado === 'parado', `${(L.x - x0).toFixed(0)} px · ${L.estado}`);
    f();
    const a = prep(100); const fa = contar(a); const xa = L.x; let zMax = 0;
    TECLAS.sequencia_pulo(); for (let i = 0; i < 110; i++) { passo(1); zMax = Math.max(zMax, a.z); }
    reg('O7 Deslocamento: o alvo a ~100 px leva o corte (dano 55, derruba), cai e volta a ficar de pé; a investida para no 1º alvo (avança menos de 140)', a.hits === 1 && a.log[0].dano === 55 && a.log[0].derruba && zMax > 20 && !caiu(a) && L.x - xa < 135, `${a.hits} · z ${zMax.toFixed(0)} · avançou ${(L.x - xa).toFixed(0)}`);
    fa();
    const r3 = prep(330); const v1 = L.vida; TECLAS.sequencia_pulo(); passo(40); const rr = L.receberGolpe(r3, { nome: 'teste', dano: 40, evento: 'o7c' });
    reg('O7 Deslocamento: depois do golpe volta a ser vulnerável', rr === true && L.vida < v1, `${rr}`);
    const j = L.def.golpes.sequencia_pulo;
    reg('O7 Deslocamento: JSON avanço 140, invencivelAte 10, investida desliza 0, dano 55, derruba, empurrão 60', j.avanco === 140 && j.invencivelAte === 10 && j.investida?.desliza === 0 && j.dano === 55 && j.derruba === true && j.empurrao === 60, JSON.stringify([j.avanco, j.invencivelAte, j.empurrao]));
  });

  // ---------- O8: Serpente Gigante ----------
  tentar('O8 gigante', () => {
    const a = prep(80); L.y = a.y = s.chao.yMin + 8; passo(2); const fa = contar(a); const b = novoInimigo(a, L.x + 200, L.y); const fb = contar(b); const d = novoInimigo(a, L.x + 300, L.y); contar(d);   // d: além da faixa de 240 (bote visual ~230)
    const c = novoInimigo(a, L.x + 150, L.y + 80); const fc = contar(c);   // a faixa tem 115 px: com L.y no topo, +80 ainda cabe
    TECLAS.sequencia_cima_pulo(); let hitAntes = 0, aviso = false, livre = null, zA = 0, zB = 0, ent = null, nSeq = 0, sg0 = null;
    const seq = [L.golpe?.nome];
    for (let i = 0; i < 170; i++) {
      passo(1); const sg = gigante(); if (sg) { ent = ent || sg; nSeq = Math.max(nSeq, L.projeteis.filter((p) => p.serpenteGigante && p.vivo).length); }
      if (sg && sg.q < sg.c.telegrafo) { hitAntes += a.hits + b.hits + c.hits + d.hits; aviso = true; }
      zA = Math.max(zA, a.z); zB = Math.max(zB, b.z);
      if (L.golpe && L.golpe.nome !== seq[seq.length - 1]) seq.push(L.golpe.nome);
      if (!livre && sg && sg.q >= sg.c.telegrafo && L.estado === 'parado') { const xi = L.x; k.direita.isDown = true; passo(6); soltar(); livre = { dx: L.x - xi, vivaDepois: sg.vivo, estado: L.estado }; }
    }
    reg('O8 Gigante: durante o telégrafo (24 quadros de aviso) ninguém leva dano', aviso && hitAntes === 0, `aviso ${aviso} · acertos antes ${hitAntes}`);
    reg('O8 Gigante: os 2 alvos na faixa (a ~80 e a ~200 px) levam 1 acerto (dano 70, derruba, lança 260) e sobem do chão', a.hits === 1 && b.hits === 1 && a.log[0].dano === 70 && b.log[0].derruba && a.log[0].lanca === 260 && zA > 20 && zB > 20 && a.log[0].ev.endsWith(':sg') && !caiu(a), `a ${a.hits}/z ${zA.toFixed(0)} · b ${b.hits}/z ${zB.toFixed(0)} · ${a.log[0]?.ev}`);
    reg('O8 Gigante: o alvo fora da faixa (profundidade +80) não é pego', c.hits === 0, `${c.hits}`);
    reg('O8 Gigante: o alvo além do bote (x +300, faixa 240) não é pego', d.hits === 0, `${d.hits}`);
    reg('O8 Gigante: o Orochimaru volta a `parado` (golpe só dura 40 quadros) e anda (≥ 3 px) enquanto a serpente ainda ataca', !!livre && livre.dx >= 3 && livre.vivaDepois === true && seq.join() === 'sequencia_cima_pulo', `${JSON.stringify(livre)} · ${seq}`);
    reg('O8 Gigante: ela some sozinha em ~40 quadros (L.projeteis vazia, sprite destruído) e só existiu 1 de cada vez', !!ent && !ent.vivo && ent.spr === null && ent.gr === null && L.projeteis.length === 0 && nSeq === 1, `${ent?.vivo} · restam ${L.projeteis.length} · ${nSeq}`);
    fa(); fb(); fc(); faxina();
    // não é alvo, e golpes (corpo a corpo e projétil) inimigos a atravessam
    const e2 = prep(400); TECLAS.sequencia_cima_pulo(); ate(() => gigante() && gigante().q >= 2, 40); const sg = gigante();
    const lista = foraDasListas(sg, e2); const pos = { x: sg.hx, y: sg.y };
    const r = passaPor(sg, pos.x, pos.y);
    reg('O8 Gigante: não está em nenhuma lista de alvos (nem inimigos, nem jogadores, nem objetos) e não tem receberGolpe/vida/equipe', !!sg && lista && sg.vivo !== undefined, `lista ${lista}`);
    reg('O8 Gigante: golpe corpo a corpo e projétil inimigos por cima dela atravessam: nada a acerta, a Orochimaru fora da caixa não leva dano, e o controle (caixa sobre a Orochimaru) acerta', r.acertou === false && r.dKin === 0 && r.dCtrl > 0 && r.xMax > r.xAlvo + 8, `acertou ${r.acertou} · Kin ${r.dKin} · controle ${r.dCtrl} · projétil até ${r.xMax.toFixed(0)} (alvo ${r.xAlvo.toFixed(0)})`);
    calma(); faxina();
    // novo uso troca a serpente
    prep(400); TECLAS.sequencia_cima_pulo(); ate(() => !!gigante(), 40); passo(4); const velha = gigante();
    L.modos.recargas.clear(); L.chakra = L.chakraMax; L.golpe = null; L.mudar('parado'); TECLAS.sequencia_cima_pulo(); ate(() => gigante() && gigante() !== velha, 40);
    reg('O8 Gigante: um novo uso troca a anterior (a velha some, só 1 existe)', !!velha && !velha.vivo && !!gigante() && gigante() !== velha && L.projeteis.filter((p) => p.serpenteGigante && p.vivo).length === 1, `velha viva ${velha?.vivo} · agora ${L.projeteis.filter((p) => p.serpenteGigante && p.vivo).length}`);
    // limparCombate remove
    const nova = gigante(); L.limparCombate('destruir');
    reg('O8 Gigante: limparCombate a remove (sem sprite) e ela não ataca depois', !!nova && !nova.vivo && nova.spr === null && L.projeteis.length === 0, `${nova?.vivo}`);
    calma();
    // interrompido de verdade ANTES do inicio (quadro 16): a serpente nem aparece; DEPOIS do inicio ela segue sozinha e acerta
    const i1 = prep(80); const fi1 = contar(i1); TECLAS.sequencia_cima_pulo(); const q1 = L.quadros;
    const ri = L.receberGolpe(i1, { nome: 'soco_inimigo', dano: 10, empurrao: 4, evento: 'o8i1' }); passo(100);
    reg('O8 Gigante: interrompido (receberGolpe real) antes do `inicio` não há serpente (chakra já gasto), e o alvo não é pego', ri === true && q1 < 24 && !gigante() && i1.hits === 0 && L.chakra < L.chakraMax - 30, `quadro ${q1} · ${ri} · acertos ${i1.hits}`);
    fi1(); faxina();
    const i2 = prep(80); const fi2 = contar(i2); TECLAS.sequencia_cima_pulo(); ate(() => !!gigante(), 40); passo(4);
    const r2 = L.receberGolpe(i2, { nome: 'soco_inimigo', dano: 10, empurrao: 4, evento: 'o8i2' }); const viva = !!gigante(); passo(80);
    reg('O8 Gigante: interrompido DEPOIS do `inicio`, a serpente já invocada segue sozinha e ainda acerta o alvo na faixa', r2 === true && viva && i2.log.some((x) => x.ev.endsWith(':sg')), `${r2} · viva ${viva} · ${JSON.stringify(i2.log.map((x) => x.ev.split(':').pop()))}`);
    fi2(); faxina();
    const j = L.def.golpes.sequencia_cima_pulo;
    reg('O8 Gigante: JSON serpenteGigante telegrafo 24, largura 240, profundidade 40, quadros 40, dano 70, derruba, lança 260; sem caixa; recuperação 20', j.serpenteGigante.telegrafo === 24 && j.serpenteGigante.largura === 240 && j.serpenteGigante.profundidade === 40 && j.serpenteGigante.quadros === 40 && j.serpenteGigante.dano === 70 && j.serpenteGigante.derruba === true && j.serpenteGigante.lanca === 260 && !j.caixa && j.recuperacao === 20, JSON.stringify(j.serpenteGigante));
  });

  // ---------- O9: Sen'ei Tajashu (explosão de serpentes dos dois lados, como na tira) ----------
  tentar('O9 tajashu', () => {
    const e = prep(60); const f = contar(e); const sy = L.y + 10 <= s.chao.yMax - 5 ? 1 : -1;
    const b = novoInimigo(e, L.x - 60, L.y + 10 * sy); const fb = contar(b); const c = novoInimigo(e, L.x + 60, L.y - 10 * sy); const fc = contar(c);   // atrás e à frente (leque em profundidade)
    const longe = novoInimigo(e, L.x + 150, L.y); const fl = contar(longe); const longeT = novoInimigo(e, L.x - 150, L.y); const flt = contar(longeT);   // fora da explosão (~90 px + corpo)
    const ar = novoInimigo(e, L.x + 40, L.y); const far = contar(ar); ar.z = 130;   // no ar, acima da caixa (alturaMax 90)
    TECLAS.sequencia_baixo_pulo(); let zs = [0, 0, 0], vistasArte = 0, nProj = 0;
    for (let i = 0; i < 130; i++) { passo(1); ar.z = 130; ar.vz = 0; nProj = Math.max(nProj, serpentes().length); vistasArte = Math.max(vistasArte, cobrasChao().length); zs = [Math.max(zs[0], e.z), Math.max(zs[1], b.z), Math.max(zs[2], c.z)]; }
    ar.z = 0;
    reg('O9 Tajashu: explosão em volta: o alvo à frente (+60), o de trás (−60) e o em leque (profundidade ±10) caem e sobem do chão (dano 50, derruba, lança)', [e, b, c].every((a) => a.hits >= 1 && a.log[0].dano === 50 && a.log[0].derruba) && zs.every((z) => z > 20) && ![e, b, c].some(caiu), `${e.hits}/${b.hits}/${c.hits} · z ${zs.map((z) => z.toFixed(0))}`);
    reg('O9 Tajashu: cada alvo leva o dano UMA vez só (evento único)', e.hits === 1 && b.hits === 1 && c.hits === 1, `${e.hits}/${b.hits}/${c.hits}`);
    reg('O9 Tajashu: controle: alvos a ±150 px (fora de ~90 + corpo) e o alvo no ar (z 130) não são atingidos', longe.hits === 0 && longeT.hits === 0 && ar.hits === 0, `${longe.hits}/${longeT.hits}/${ar.hits}`);
    reg('O9 Tajashu: o acerto cai nos quadros da explosão da tira (13–26 do golpe), sem projétil (nenhuma serpente voando) e sem desenho em código com a tira', e.log[0].q >= 13 && e.log[0].q <= 27 && nProj === 0 && vistasArte === 0, `quadro ${e.log[0]?.q} · projéteis ${nProj} · entidades ${vistasArte}`);
    f(); fb(); fc(); fl(); flt(); far(); faxina();
    const es = prep(60); L.chakra = L.chakraMax; L.modos.recargas.clear(); L.usarGolpe('sequencia_baixo_pulo', { ...L.def.golpes.sequencia_baixo_pulo, anim: 'sem_arte_teste' });
    let ent = null, nC = 0; for (let i = 0; i < 40; i++) { passo(1); const cs = cobrasChao(); if (cs.length) { ent = ent || cs[0]; nC = cs[0].cobras.length; } }
    reg('O9 Tajashu sem tira: as serpentes em código (6) voltam como substituto, fora das listas de alvo', !!ent && nC === 6 && foraDasListas(ent, es), `${nC}`);
    calma(); faxina();
    const j = L.def.golpes.sequencia_baixo_pulo;
    reg('O9 Tajashu: JSON caixa x −90 / largura 180 / profundidade 40 / alturaMax 90, dano 50, derruba, lança 300, sem projétil, serpentes invisivel', j.caixa.x === -90 && j.caixa.largura === 180 && j.caixa.profundidade === 40 && j.caixa.alturaMax === 90 && j.dano === 50 && j.derruba === true && j.lanca === 300 && !j.projetil && j.serpentes?.invisivel === true && j.fxAcerto === 'fx:orochimaru_mordida', JSON.stringify([j.caixa, j.projetil]));
  });

  // ---------- O10: Regeneração ----------
  tentar('O10 regeneracao', () => {
    const dicas = [], vidas = []; const od = (d) => dicas.push(d.texto), ov = (d) => { if (d.equipe === 'jogador') vidas.push(d.vida); };
    bus.on(EV.DICA, od); bus.on(EV.VIDA, ov);
    try {
      const m = L.def.amplificacoes.regeneracao;
      reg('O10 JSON: passos [] · comando I+O · custo 30 · duração 20 · umaVezPorFase · aoLigar cura 0,15 + limpaStatus · buffs defesa 1,2', m.passos.length === 0 && m.comando === '{defesa}+{chakra}' && m.custoChakra === 30 && m.duracao === 20 && m.umaVezPorFase === true && m.aoLigar.cura === 0.15 && m.aoLigar.limpaStatus === true && m.buffs.defesa === 1.2, JSON.stringify(m));
      // sem chakra não liga (e dá a dica)
      prep(300); L.chakra = 20; L.vidaMax = 1000; L.vida = 500; dicas.length = 0; comandoRegen(); passo(34);
      reg('O10 Regeneração: sem chakra (20 < 30) não liga, não cura e dá a dica "Sem chakra!"', !L.modos.amp && L.vida === 500 && dicas.includes('Sem chakra!') && !L.modos.usados.has('regeneracao'), `${L.modos.amp?.id} · vida ${L.vida} · ${dicas}`);
      calma();
      // liga: I+O sozinho, com 30
      prep(300); L.chakraMax = 140; L.chakra = 100; L.vidaMax = 1000; L.vida = 500;
      L.status.aplicar('veneno', { duracao: 30 }); L.status.aplicar('lentidao', { duracao: 30 });
      const comStatus = L.status.ativos.size, defAntes = L.def.atributos.defesa; vidas.length = 0; dicas.length = 0;
      const Q0 = Q; comandoRegen(); ate(() => !!L.modos.amp, 60); const Qact = Q;
      reg('O10 Regeneração: I+O sozinho liga a amplificação (depois da janela do comando) e gasta 30 de chakra', !!L.modos.amp && L.modos.amp.id === 'regeneracao' && Math.abs(100 - L.chakra - 30) <= 2.5 && comStatus === 2, `${L.modos.amp?.id} · chakra ${L.chakra.toFixed(1)} · status antes ${comStatus} · ${Qact - Q0} quadros`);
      reg('O10 Regeneração: cura 15% da vida máxima (500 → 650) e emite o evento de vida que o HUD escuta', Math.abs(L.vida - 650) <= 1 && vidas.some((v) => Math.abs(v - 650) <= 1), `vida ${L.vida} · eventos ${JSON.stringify(vidas)}`);
      reg('O10 Regeneração: o veneno e a lentidão somem', L.status.ativos.size === 0 && !L.status.tem('veneno') && !L.status.tem('lentidao'), `${[...L.status.ativos.keys()]}`);
      reg('O10 Regeneração: defesa × 1,2 (30 → 36) enquanto dura', Math.abs(L.def.atributos.defesa - defAntes * 1.2) < 0.01 && Math.abs(L.def.atributos.defesa - 36) < 0.01, `${defAntes} → ${L.def.atributos.defesa}`);
      const pele = L.projeteis.find((p) => p.peleVelha); const objPele = pele?.obj;
      reg('O10 Regeneração: a pele velha (silhueta cinza, só visual) aparece fora das listas de alvo e some em fade', !!pele && foraDasListas(pele, alvos()[0]) && objPele.active, `${!!pele}`);
      // segunda vez na mesma fase não liga (ainda ativa)
      L.chakra = 100; const c1 = L.chakra, v1 = L.vida; dicas.length = 0; comandoRegen(); passo(34);
      reg('O10 Regeneração: a segunda vez na mesma fase não liga ("Só uma vez por fase"), nem gasta nem cura', L.chakra >= c1 - 0.5 && L.vida <= v1 + 0.5 && dicas.includes('Só uma vez por fase') && L.modos.amp?.q > 1000, `chakra ${c1} → ${L.chakra.toFixed(1)} · vida ${v1} → ${L.vida} · ${dicas}`);
      // a pele some
      passo(60); reg('O10 Regeneração: a pele velha some sozinha (sprite destruído)', !objPele.active && !L.projeteis.some((p) => p.peleVelha), `ativo ${objPele.active}`);
      // duração: 20 s a partir da ativação; do comando até o fim ~20 s
      const q = L.modos.amp.q; const n = ate(() => !L.modos.amp, 1300); const Qfim = Q;
      reg('O10 Regeneração: a amplificação dura 20 s (1200 quadros ± 6, medido da ativação) e 20–21 s medido do comando (I+O) até o fim', Math.abs(Qfim - Qact - 1200) <= 6 && (Qfim - Q0) >= 1200 && (Qfim - Q0) <= 1260, `da ativação ${Qfim - Qact} · do comando ${Qfim - Q0} (${((Qfim - Q0) / 60).toFixed(2)} s)`);
      reg('O10 Regeneração: depois que acabou a defesa volta a 30', Math.abs(L.def.atributos.defesa - 30) < 0.01, `${L.def.atributos.defesa}`);
      // e continua bloqueada na mesma fase mesmo depois de acabar
      L.chakra = 100; dicas.length = 0; comandoRegen(); passo(34);
      reg('O10 Regeneração: depois de acabar, ainda não liga de novo na mesma fase', !L.modos.amp && dicas.includes('Só uma vez por fase'), `${L.modos.amp?.id} · ${dicas}`);
      // a "fase" recomeça (usados limpo): liga e a cura não passa do máximo
      calma(); passo(10); L.modos.usados.clear(); L.vidaMax = 1000; L.vida = 950; L.chakra = 100; vidas.length = 0; comandoRegen(); ate(() => !!L.modos.amp, 60);
      reg('O10 Regeneração: a cura não passa da vida máxima (950 → 1000)', L.vida === 1000 && !!L.modos.amp && vidas.includes(1000), `vida ${L.vida}`);
      // veneno aplicado depois do comando (não é limpo por ela)
      L.modos.encerrarTudo(true);
    } finally { bus.off(EV.DICA, od); bus.off(EV.VIDA, ov); soltar(); }
    L.vidaMax = 999999; L.vida = 999999;
  });

  // ---------- O10b: a Regeneração já usada atravessa a troca de parte ----------
  tentar('O10b troca', () => {
    const dicas = []; const od = (d) => dicas.push(d.texto); bus.on(EV.DICA, od);
    try {
      prep(300); L.chakra = 100; L.vidaMax = 1000; L.vida = 500; comandoRegen(); ate(() => !!L.modos.amp, 60);
      const ligou = !!L.modos.amp; const exp = L.modos.exportar();
      L.limparCombate('troca'); L.modos.importar(exp);
      const semAmp = !L.modos.amp; L.chakra = 100; dicas.length = 0; L.vida = 500; comandoRegen(); passo(34);
      reg('O10b Regeneração: depois de exportar(), limparCombate("troca") e importar(), a 2ª tentativa recusa com "Só uma vez por fase" (sem ligar, curar nem gastar)', ligou && exp.usados.includes('regeneracao') && semAmp && !L.modos.amp && dicas.includes('Só uma vez por fase') && L.vida <= 501 && L.chakra >= 99, `${ligou} · ${JSON.stringify(exp.usados)} · amp ${L.modos.amp?.id} · ${dicas} · vida ${L.vida}`);
    } finally { bus.off(EV.DICA, od); soltar(); L.vidaMax = 999999; L.vida = 999999; }
  });

  // ---------- O11: Edo Tensei ----------
  tentar('O11 edo', () => {
    const rec = []; const ouvir = (d) => { if (d.golpe === 'edo_tensei') rec.push(d); }; bus.on('lutador:recarga', ouvir);
    try {
      const sd = L.def.secretos.edo_tensei;
      reg('O11 JSON: passos tras, cima, jutsu · custo 60 · cooldown 120 · tipo invocacao · duração 60 · modo livre (Hokages autônomos, sem linha do tempo)',
        sd.passos.join() === 'tras,cima,jutsu' && sd.custoChakra === 60 && sd.cooldown === 120 && sd.tipo === 'invocacao' && sd.duracao === 60 && !!sd.invocacao.livre && !sd.invocacao.linhaTempo,
        JSON.stringify([sd.passos, sd.custoChakra, sd.cooldown, sd.duracao]));
      // sem chakra não liga
      prep(-200, 300); L.chakra = 50; comandoEdo(); passo(3);
      reg('O11 Secreto: sem chakra (50 < 60) não liga', L.modos.secs.length === 0 && !(L.modos.recargas.get('edo_tensei') > 0), `${L.modos.secs.length}`);
      calma(); passo(60);
      const e = prep(-200, 300); const f = contar(e); L.chakra = 100; const c0 = L.chakra; rec.length = 0;
      const Q0 = Q; comandoEdo(); const st = L.modos.secs[0]; const ent = st?.ent; const Qact = Q;
      reg('O11 Secreto: comando I+O → trás → cima → L liga (invocação autônoma) e gasta 60', !!st && st.id === 'edo_tensei' && st.tipo === 'invocacao' && !!ent && Math.abs(c0 - L.chakra - 60) <= 2.5 && L.modos.secs.length === 1, `${st?.id} · gasto ${(c0 - L.chakra).toFixed(1)}`);
      reg('O11 Secreto: cooldown 120 s (recarga e evento)', Math.abs(L.modos.recargas.get('edo_tensei') - 7200) <= 12 && rec.some((x) => x.tempoMax === 120), `${L.modos.recargas.get('edo_tensei')} · ${JSON.stringify(rec[0])}`);
      const edo = ent?.edo;
      reg('O11 Secreto: nascem as figuras (2 caixões atrás do Orochimaru, Hashirama e Tobirama, com arte e modo livre), sem o corpo do sapo, fora de todas as listas de alvo', !!edo && edo.arte && !!edo.livre && edo.fig.length === 2 && edo.fig.map((q) => q.id).join() === 'hashirama,tobirama' && ent.corpo === null && edo.fig.every((q) => q.x < L.x) && foraDasListas(ent, e) && foraDasListas(edo, e) && edo.fig.every((q) => foraDasListas(q, e) && foraDasListas({ obj: q.corpo, spr: q.caixao }, e)), `${edo?.fig.map((q) => `${q.id}@${(q.x - L.x).toFixed(0)}`)}`);
      // os Hokages saem dos caixões e andam até o inimigo (a 200 px atrás do Orochimaru), sem o dono se mexer
      passo(200);
      const perto = edo.fig.map((q) => Math.abs(q.x - e.x));
      reg('O11 Secreto: os Hokages surgem e andam sozinhos até o inimigo (< 70 px dele em 3,4 s)', edo.fig.every((q) => q.corpo?.visible) && perto.every((d) => d < 70), `${perto.map((d) => d.toFixed(0))}`);
      // 60 s: o alvo leva golpes de perto, raízes (amarrado) e onda (molhado, derruba); cada um em evento próprio; nada acerta o dono
      let molhado = false, amarrado = false, ranhurasAviso = 0;
      for (let i = 0; i < 3800 && L.modos.secs.length; i++) {
        passo(1); if (e.status.tem('molhado')) molhado = true; if (e.status.tem('amarrado')) amarrado = true;
        if (edo.efeitos?.some((o) => o.tipo === 'aviso')) ranhurasAviso++;
        if (e.vida < 50000) e.vida = 99999;
        const vw = s.cameras.main.worldView; if (e.x < vw.x + 20 || e.x > vw.right - 20) { e.x = Math.min(Math.max(L.x - 200, vw.x + 40), vw.right - 40); }   // a onda lança o alvo para fora da tela; os Hokages só caçam quem está na tela
      }
      const Qfim = Q, evs = e.log, nR = evs.filter((x) => x.dano === 30).length, nO = evs.filter((x) => x.dano === 32).length, nG = evs.filter((x) => x.dano === 12).length;
      reg('O11 Secreto: em 60 s o alvo leva golpes de perto (12), raízes (30, ≥ 4) e ondas (32, ≥ 4), cada acerto em evento próprio', nG >= 5 && nR >= 4 && nO >= 4 && new Set(evs.map((x) => x.ev)).size === evs.length, `perto ${nG} · raízes ${nR} · ondas ${nO} · total ${evs.length}`);
      reg('O11 Secreto: o alvo fica `molhado` (Tobirama) e `amarrado` (Hashirama); a onda derruba', molhado && amarrado && evs.filter((x) => x.dano === 32).every((x) => x.st === 'molhado' && x.derruba) && evs.filter((x) => x.dano === 30).every((x) => x.st === 'amarrado'), `molhado ${molhado} · amarrado ${amarrado}`);
      reg('O11 Secreto: há aviso no chão antes de cada jutsu', ranhurasAviso >= 8 * 25, `${ranhurasAviso} quadros com aviso`);
      reg('O11 Secreto: tudo some em 60 s (± 0,3) do comando até o fim, e a invocação/figuras são destruídas', (Qfim - Q0) >= 3582 && (Qfim - Q0) <= 3618 && !ent.vivo && ent.edo === null && edo.gr === null && edo.fig.every((q) => !q.corpo && !q.caixao) && edo.pend.length === 0 && L.modos.secs.length === 0 && L.projeteis.length === 0, `${((Qfim - Q0) / 60).toFixed(2)} s · ent ${ent.vivo}`);
      f();
      // dentro do cooldown não liga de novo
      L.chakra = L.chakraMax; comandoEdo(); passo(3);
      reg('O11 Secreto: dentro do cooldown de 120 s não liga de novo', L.modos.secs.length === 0 && L.modos.recargas.get('edo_tensei') > 0, `${L.modos.secs.length} · recarga ${L.modos.recargas.get('edo_tensei')}`);
      // limparCombate('destruir') no meio: apaga figuras e ataques pendentes
      const a = prep(-200, 300); const fa = contar(a); L.chakra = L.chakraMax; L.modos.recargas.clear();
      comandoEdo(); const ent2 = L.modos.secs[0]?.ent; passo(134); const edo2 = ent2?.edo; const tinha = edo2?.gr?.active === true && edo2.efeitos.some((o) => o.tipo === 'aviso');
      L.limparCombate('destruir'); const hitsA = a.log.length; passo(700);
      reg('O11 limparCombate no meio apaga figuras, caixões e ataques pendentes: sem aviso depois e o alvo nunca é atingido', !!tinha && !ent2.vivo && ent2.edo === null && edo2.gr === null && L.modos.secs.length === 0 && hitsA === a.log.length, `tinha figuras+aviso ${tinha} · acertos ${a.log.length}`);
      fa(); faxina();
    } finally { bus.off('lutador:recarga', ouvir); soltar(); }
  });

  // ---------- O12: morte real do Orochimaru (por último: ele fica KO; o fim da fase é isolado como nas outras baterias) ----------
  tentar('O12 morte', () => {
    const encOrig = s.encerrar; s.encerrar = () => {};   // isola: o KO do único jogador encerraria a fase e trocaria de cena
    try {
      // a) no aviso da Serpente Gigante
      const b = prep(80); const fb = contar(b); L.chakra = L.chakraMax; L.modos.recargas.clear(); TECLAS.sequencia_cima_pulo(); ate(() => !!gigante(), 40); passo(6);
      const sg = gigante(); const tinha = !!sg && !!sg.spr;
      L.vida = 1; const r = L.receberGolpe(b, { nome: 'letal', dano: 999999, derruba: true, evento: 'o12a' }); passo(120);
      reg('O12 morte real (golpe letal) com a Serpente Gigante em curso: o Orochimaru vira KO, a serpente some (sem sprite) e o alvo não é atingido', tinha && r === true && L.estado === 'ko' && !sg.vivo && sg.spr === null && sg.gr === null && L.projeteis.length === 0 && b.hits === 0, `${r} · ${L.estado} · serpente viva ${sg?.vivo} · acertos ${JSON.stringify(b.log.map((x) => [x.dano, x.ev, x.Q]))} · Q ${Q}`);
      fb(); faxina();
      // b) no meio do Edo Tensei
      const c = prep(-200, 300); const fc = contar(c); L.chakra = L.chakraMax; L.modos.recargas.clear(); comandoEdo(); passo(134);   // com o aviso do 1º ataque no ar (começa no quadro ~70), antes de ele cair (~90)
      const ent = L.modos.secs[0]?.ent, edo = ent?.edo; const viva = !!ent?.vivo && edo?.gr?.active === true;
      const n2 = c.log.filter((x) => [12, 30, 32].includes(x.dano)).length; L.vida = 1; const r2 = L.receberGolpe(c, { nome: 'letal', dano: 999999, derruba: true, evento: 'o12b' }); passo(700);
      reg('O12 morte real no meio do Edo Tensei: KO, figuras e caixões somem, nenhum ataque pendente cai no alvo', viva && r2 === true && L.estado === 'ko' && !ent.vivo && ent.edo === null && edo.gr === null && L.modos.secs.length === 0 && c.log.filter((x) => [12, 30, 32].includes(x.dano)).length === n2, `${r2} · ${L.estado} · figuras vivas ${ent?.vivo} · acertos ${JSON.stringify(c.log.map((x) => x.dano))}`);
      fc();
    } finally { if (encOrig) s.encerrar = encOrig; else delete s.encerrar; }
  });

  // ---------- fim ----------
  faxina();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'orochimaru_moveset pronto';
