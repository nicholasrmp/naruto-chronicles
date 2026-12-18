// Teste do Lote 12 (moveset do Sasuke conforme o design 4.2) — docs/SPEC_sasuke_moveset.md §6.
// Uso: await fetch('/tools/testes/sasuke_moveset.js').then(r=>r.text()).then(eval); await testarSasuke()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step (não depende da aba visível). Inimigos sem IA (ficam parados).
// Cobre: os 8 slots (nome, cooldown, custo, disparo por tecla), Shishi Rendan (comum e chefe), Hōsenka, Shuriken no salto (trás e Frente),
// Fios de aço (comum e chefe), Katon Ryūka + fios, Investida Relâmpago, Chidori (carga, paralisia, molhado, chefe), Sharingan (contra por
// defesa precisa, Kawarimi para projétil, sem Sharingan), Selo 1, Selo 2 (estrutura), Predição Absoluta e os comandos I+O de cada um.
window.testarSasuke = async function (id = 'sasuke', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'sasuke_moveset');   // o Sasuke ainda não tem tiras: espera o Boot inteiro (usa as animações do Naruto como sinal)
  const restaurarSave = NCT.guardarSave();
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); window.__obsFx?.(); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  const { bus } = await import('/src/core/EventBus.js');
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
  const prep = (dist = 40) => {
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

  const TECLAS = {
    especial: () => tecla('especial', 1), jutsu: () => tecla('jutsu', 1),
    sequencia: () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); },
    sequencia_pulo: () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); },
    sequencia_cima: () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); },
    sequencia_cima_pulo: () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); },
    sequencia_baixo: () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); },
    sequencia_baixo_pulo: () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); },
  };
  // Design 4.2 (nome, cooldown em s, custo de chakra) por slot
  const NORMAL = {
    especial: ['Shishi Rendan', 5, 80], jutsu: ['Katon Gōkakyū', 4, 30], sequencia: ['Hōsenka', 3, 10],
    sequencia_cima: ['Shuriken no salto', 3, 20], sequencia_baixo: ['Fios de aço', 6, 20], sequencia_pulo: ['Investida Relâmpago', 3, 20],
    sequencia_cima_pulo: ['Katon Ryūka', 7, 40], sequencia_baixo_pulo: ['Chidori', 7, 25],
  };

  // ---------- S1: os 8 slots: nome do design, cooldown, custo, disparo por tecla ----------
  tentar('S1 slots', () => {
    for (const [slot, [nome, cd, custo]] of Object.entries(NORMAL)) {
      prep(70); L.chakra = L.chakraMax;
      const gd = L.def.golpes[slot];
      reg(`S1 ${slot}: nome/cooldown/custo no JSON`, gd?.nome === nome && gd.cooldown === cd && (gd.custoChakra || 0) === custo, `${gd?.nome} · cd ${gd?.cooldown} · custo ${gd?.custoChakra}`);
      const c0 = L.chakra; TECLAS[slot]();
      reg(`S1 ${slot} dispara por tecla (${nome})`, L.golpe?.nome === slot && L.def.golpes[L.golpe.nome].nome === nome, `${L.estado}/${L.golpe?.nome}`);
      const gasto = c0 - L.chakra, rec = L.modos.recargas.get(slot);
      reg(`S1 ${slot}: gasta ${custo} de chakra e recarrega ${cd} s`, Math.abs(gasto - custo) <= 1.5 && Math.abs(rec - cd * 60 + 3) <= 6, `gasto ${gasto.toFixed(1)} · recarga ${rec}`);
      L.golpe = null; L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
      if (L.estado !== 'parado') L.mudar('parado');
      L.z = 0; L.vz = 0; L.vxGolpe = 0;
    }
    prep(40);
    const todos = [...Object.keys(NORMAL), 'contraSharingan'];
    const sem = todos.filter((sl) => !L.def.golpes[sl].provisorio && !L.resolverAnim(L.def.golpes[sl].anim || sl));   // provisório OU com arte própria
    reg('S1 todos os golpes novos têm arte ou estão marcados "provisorio"', sem.length === 0, sem.join());
    const antigos = L.def.golpes.sequencia.nome !== 'Shuriken' && L.def.golpes.especial.nome !== 'Rendan do Leão';
    reg('S1 o "Shuriken" antigo e o "Rendan do Leão" genérico saíram', antigos, `${L.def.golpes.sequencia.nome} · ${L.def.golpes.especial.nome}`);
    reg('S1 Katon Gōkakyū mantém projétil de fogo e queimadura', L.def.golpes.jutsu.projetil?.forma === 'bola' && L.def.golpes.jutsu.efeito === 'fogo', '');
  });

  // ---------- S2: Shishi Rendan completo (rodada 2, 2026-12-12: tira de 21 quadros, ~92 quadros de jogo) ----------
  tentar('S2 shishi', () => {
    const e = prep(40); const f = contar(e); let zL = 0, zE = 0; const x0 = L.x; TECLAS.especial();
    for (let i = 0; i < 100; i++) { passo(1); zL = Math.max(zL, L.z); zE = Math.max(zE, e.z); }
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('S2 Shishi Rendan: 5 acertos (n1..n5), do 2º ao 4º com o alvo no ar', e.hits === 5 && evs === 'n1,n2,n3,n4,n5' && e.log.slice(1, 4).every((x) => x.z > 40), `${e.hits} · ${evs} · z ${e.log.map((x) => x.z.toFixed(0)).join('/')}`);
    reg('S2 Shishi Rendan: o dono voa (alturaGolpe), carrega o alvo e os dois acabam no chão; derrubam só o 1º e o calcanhar', zL > 55 && zE > 55 && L.z === 0 && e.z === 0 && e.log[0].derruba && e.log[4].derruba && !e.log.slice(1, 4).some((x) => x.derruba), `dono z ${zL.toFixed(0)} · alvo z ${zE.toFixed(0)} · ${e.estado} · derruba ${e.log.map((x) => x.derruba).join(',')}`);
    reg('S2 Shishi Rendan: Kage Buyō — termina do outro lado do alvo, virado para ele', (L.x - e.x) * Math.sign(e.x - x0) > 0 && L.olhar === Math.sign(e.x - L.x), `x ${L.x.toFixed(0)} · alvo ${e.x.toFixed(0)} · olhar ${L.olhar}`);
    const d = fim(e);
    reg('S2 Shishi Rendan: dano total ≈ 180 (30×4 + 60, × ataque), sem passar muito', d > 140 && d < 230, `dano ${d} · por acerto ${e.log.map((x) => x.dano).join('/')}`);
    const T = [10, 24, 37, 50, 70];
    reg('S2 Shishi Rendan: acertos nos quadros 10/24/37/50/70 do golpe (±3), casando com a tira', e.log.length === 5 && e.log.every((x, i) => Math.abs(x.q - T[i]) <= 3), e.log.map((x) => x.q.toFixed(0)).join(','));
    f();
    const c = prep(40); c.chefe = true; const fc = contar(c); let zc = 0; TECLAS.especial();
    for (let i = 0; i < 100; i++) { passo(1); zc = Math.max(zc, c.z); }
    reg('S2 Shishi Rendan contra chefe: 5 acertos, o chefe NÃO é lançado nem carregado (fica no chão)', c.hits === 5 && zc < 4 && c.log.every((x) => x.z < 4), `${c.hits} acertos · z máx do chefe ${zc.toFixed(1)} · ${c.log.map((x) => x.z.toFixed(0)).join('/')}`);
    c.chefe = false; fc();
  });

  // ---------- S3: Katon ----------
  tentar('S3 katon', () => {
    const e = prep(70); const f = contar(e); TECLAS.jutsu(); passo(70);
    reg('S3 Katon Gōkakyū: acerta e aplica queimadura', e.hits === 1 && e.status.tem('queimadura'), `${e.hits} acerto(s) · queimadura ${e.status.tem('queimadura')}`); f();
  });

  // ---------- S4: Hōsenka ----------
  tentar('S4 hosenka', () => {
    const e = prep(70); const f = contar(e); TECLAS.sequencia();
    let max = 0, formas = '';
    for (let i = 0; i < 40; i++) { passo(1); if (L.projeteis.length > max) { max = L.projeteis.length; formas = L.projeteis.map((p) => p.forma).join(','); } }
    passo(30);
    reg('S4 Hōsenka: 5 projéteis, a 2ª e a 4ª são shuriken', max === 5 && formas === 'bola,shuriken,bola,shuriken,bola', `${max} · ${formas}`);
    { const vs = L.def.golpes.sequencia.projetil.variantes || []; reg('S4 Hōsenka: as shurikens têm cor e folha próprias (não herdam a bola de fogo)', vs.length === 2 && vs.every((v) => v.sprite === 'fx:shuriken' && v.cor && v.cor !== L.def.golpes.sequencia.projetil.cor), JSON.stringify(vs.map((v) => [v.sprite, v.cor]))); }
    const evs = new Set(e.log.map((x) => x.ev));
    reg('S4 Hōsenka: o mesmo alvo leva mais de um projétil (sub-eventos :p<k> distintos)', e.hits >= 2 && evs.size === e.hits && [...evs].every((v) => /:p\d$/.test(v)), `${e.hits} acertos · ${[...evs].map((v) => v.split(':').pop()).join(',')}`);
    reg('S4 Hōsenka: as bolas aplicam queimadura (1,5 s)', e.status.tem('queimadura') && e.status.get('queimadura').qMax === 90, JSON.stringify(e.status.get('queimadura') && { qMax: e.status.get('queimadura').qMax }));
    const dano = e.log.map((x) => x.dano).join(',');
    reg('S4 Hōsenka: bola 14 de dano e shuriken 18', e.log.some((x) => x.dano === 14) && e.log.some((x) => x.dano === 18), dano);
    f();
  });

  // ---------- S5: Shuriken no salto ----------
  tentar('S5 salto', () => {
    for (const frente of [false, true]) {
      const e = prep(125); const f = contar(e); const x0 = L.x; let zMax = 0, xApice = x0, zProj = [];
      if (frente) k.direita.isDown = true;
      TECLAS.sequencia_cima(); soltar();
      for (let i = 0; i < 70; i++) {
        passo(1);
        if (L.z > zMax) { zMax = L.z; xApice = L.x; }
        for (const p of L.projeteis) if (p.vz != null) zProj.push(p.z);
      }
      const rotulo = frente ? 'segurando Frente' : 'padrão';
      reg(`S5 Shuriken no salto (${rotulo}): o Sasuke sai do chão ${frente ? 'para a frente' : 'para trás'}`, zMax > 30 && (frente ? xApice - x0 > 15 : x0 - xApice > 15), `z máx ${zMax.toFixed(0)} · dx no ápice ${(xApice - x0).toFixed(0)}`);
      reg(`S5 Shuriken no salto (${rotulo}): os projéteis descem e o alvo no chão leva acerto`, zProj.length > 5 && Math.max(...zProj) > 50 && Math.min(...zProj) < Math.max(...zProj) - 25 && e.hits >= 1 && L.projeteis.length === 0, `z do projétil ${Math.max(...zProj).toFixed(0)}→${Math.min(...zProj).toFixed(0)} · acertos ${e.hits} · projéteis vivos ${L.projeteis.length}`);
      reg(`S5 Shuriken no salto (${rotulo}): o dono aterrissa no chão`, L.z === 0, `z ${L.z}`);
      f();
    }
    const e = prep(125); e.x = L.x + 900; const x0 = L.x; TECLAS.sequencia_cima(); passo(80);
    reg('S5 Shuriken no salto: sem alvo, os projéteis somem no chão (nada fica vivo)', L.projeteis.length === 0, `${L.projeteis.length}`);
  });

  // ---------- S6: Fios de aço ----------
  tentar('S6 fios', () => {
    const e = prep(100); const f = contar(e); TECLAS.sequencia_baixo(); passo(45);
    const m = e.marcas?.get('fios');
    reg('S6 Fios de aço: alvo comum fica amarrado (preso) e com a marca "fios" por ~4 s', e.hits === 1 && e.status.tem('amarrado') && e.estado === 'preso' && m - e.relogio > 150 && m - e.relogio <= 240, `${e.hits} · amarrado ${e.status.tem('amarrado')} · ${e.estado} · marca resta ${(m - e.relogio).toFixed(0)}`);
    reg('S6 Fios: a marca não é status (não aparece na lista de status)', !e.status.lista().some((x) => x.tipo === 'fios'), JSON.stringify(e.status.lista().map((x) => x.tipo)));
    passo(220);
    reg('S6 Fios: a marca vence em ~4 s e o amarrado em ~2,5 s', !e.temMarca('fios') && !e.status.tem('amarrado'), `marca ${e.temMarca('fios')} · amarrado ${e.status.tem('amarrado')}`); f();
    const c = prep(100); c.chefe = true; const fc = contar(c); TECLAS.sequencia_baixo(); passo(45);
    reg('S6 Fios contra chefe: não fica preso (lentidão pela tabela) mas fica marcado', c.hits === 1 && !c.status.tem('amarrado') && c.estado !== 'preso' && c.status.tem('lentidao') && c.temMarca('fios'), `${c.hits} · ${c.estado} · status ${c.status.lista().map((x) => x.tipo)} · marca ${c.temMarca('fios')}`);
    c.chefe = false; fc();
  });

  // ---------- S7: Katon Ryūka + fios ----------
  tentar('S7 ryuka', () => {
    const e = prep(70); const longe = novoInimigo(e, L.x - 160, L.y), solto = novoInimigo(e, L.x - 220, L.y);
    longe.invencivel = 0; solto.invencivel = 0; const f1 = contar(e), f2 = contar(longe), f3 = contar(solto);
    longe.darMarca({ id: 'fios', duracao: 4 });
    TECLAS.sequencia_cima_pulo(); passo(60);
    reg('S7 Ryūka: a linha de fogo acerta o alvo à frente (atravessa) e queima', e.hits === 1 && e.status.tem('queimadura'), `${e.hits} · queimadura ${e.status.tem('queimadura')}`);
    reg('S7 Ryūka: alvo marcado ATRÁS (fora da linha) leva o acerto pelo fio (evento :fio), queima e perde a marca', longe.hits === 1 && /:fio$/.test(longe.log[0]?.ev) && longe.status.tem('queimadura') && !longe.temMarca('fios'), `${longe.hits} · ${longe.log[0]?.ev} · marca ${longe.temMarca('fios')} · dano ${longe.log[0]?.dano}`);
    reg('S7 Ryūka: alvo SEM marca fora da linha não leva nada', solto.hits === 0 && fim(solto) === 0, `${solto.hits} acertos`);
    f1(); f2(); f3(); faxina();
    const e2 = prep(70), o2 = novoInimigo(e2, L.x + 150, L.y + 3); o2.invencivel = 0; const g2 = contar(o2); o2.darMarca({ id: 'fios', duracao: 4 });
    TECLAS.sequencia_cima_pulo(); passo(60);
    reg('S7 Ryūka: a marca de um alvo atingido pela própria linha também some (1 linha + 1 fio = no máx. 2 acertos)', o2.hits >= 1 && o2.hits <= 2 && !o2.temMarca('fios'), `${o2.hits} acertos · ${o2.log.map((x) => x.ev.split(':').pop())}`);
    g2(); faxina();
    const mt = prep(70); mt.status.limpar(); const dFio = L.def.golpes.sequencia_cima_pulo.percorreFios.dano;
    reg('S7 Ryūka: o golpe de fio causa ~45 de dano de fogo', dFio === 45 && L.def.golpes.sequencia_cima_pulo.projetil.atravessa === true && L.def.golpes.sequencia_cima_pulo.projetil.forma === 'chama', `${dFio}`);
  });

  // ---------- S8: Investida Relâmpago ----------
  tentar('S8 investida', () => {
    const e = prep(60); const f = contar(e); const x0 = L.x; TECLAS.sequencia_pulo(); passo(70);
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('S8 Investida Relâmpago: 3 acertos (n1,n2,n3), só o último derruba', e.hits === 3 && evs === 'n1,n2,n3' && e.log[2].derruba && !e.log[0].derruba && !e.log[1].derruba, `${e.hits} · ${evs} · derruba ${e.log.map((x) => x.derruba).join(',')}`);
    reg('S8 Investida: para no 1º alvo (não avança os 120 px)', L.x - x0 < 60, `avançou ${(L.x - x0).toFixed(0)} px`);
    reg('S8 Investida: dano ~25/25/40', e.log[0]?.dano === 25 && e.log[1]?.dano === 25 && e.log[2]?.dano === 40, e.log.map((x) => x.dano).join('/'));
    f();
    const b = prep(5); b.invencivel = 99999; b.x = L.x + 900; const cam = s.cameras.main.scrollX; L.x = cam + 60; const xb = L.x;
    TECLAS.sequencia_pulo(); const n = 3 + ate(() => L.estado !== 'golpe', 200); const d = L.x - xb;
    reg('S8 Investida: errando avança ~120 px e só termina (sem deslizar nem recuperação longa)', d >= 110 && d <= 130 && n <= 62, `${d.toFixed(0)} px · ${n} quadros`);
  });

  // ---------- S9: Chidori ----------
  tentar('S9 chidori', () => {
    const e = prep(75); const f = contar(e); TECLAS.sequencia_baixo_pulo();
    let par1 = null, par2 = null, brilho = false;
    for (let i = 0; i < 200 && par2 === null; i++) {
      passo(1); brilho = brilho || !!(L.faiscas?.visible || L.brilhoFx?.visible);
      if (e.hits === 1 && par1 === null) par1 = e.status.tem('paralisia');
      if (e.hits === 2) par2 = e.status.tem('paralisia') && e.estado === 'preso';
    }
    const evs = e.log.map((x) => x.ev.split(':').pop()).join(',');
    reg('S9 Chidori: 2 acertos (n1,n2); a paralisia só vem no último; o alvo fica preso', e.hits === 2 && evs === 'n1,n2' && par1 === false && par2 === true, `${e.hits} · ${evs} · paralisia no 1º ${par1} · no 2º ${par2}`);
    reg('S9 Chidori: brilho azul na mão (folha fx:chidori ou desenho em código)', brilho, `${brilho}`);
    const dSem = fim(e) / 1; f();
    const c = prep(75); const fc = contar(c);
    k.defesa._justDown = true; k.defesa.isDown = true; passo(1); k.baixo._justDown = true; k.baixo.isDown = true; passo(1); k.defesa.isDown = false; k.baixo.isDown = false;
    k.pulo._justDown = true; k.pulo.isDown = true; passo(2);
    let carregou = false; for (let i = 0; i < 100; i++) { passo(1); carregou = carregou || L.cargaAtiva; } k.pulo.isDown = false;
    passo(200);
    const dCarga = fim(c);
    reg('S9 Chidori: segurar o botão carrega e o dano total sobe (≥ +30 %)', carregou && dCarga > dSem * 1.3, `carregou ${carregou} · sem carga ${dSem} · com carga ${dCarga}`);
    fc();
    const m = prep(75); const gc = L.def.golpes.sequencia_baixo_pulo; const dN = m.calcularDano(L, gc); m.status.aplicar('molhado', {}); const dM = m.calcularDano(L, gc);
    reg('S9 Chidori: alvo molhado leva ×1,25 (elemento raio)', gc.elemento === 'raio' && Math.abs(dM / dN - 1.25) < 0.05, `${dN} → ${dM}`);
    const b = prep(75); b.chefe = true; const fb = contar(b); TECLAS.sequencia_baixo_pulo(); passo(120);
    reg('S9 Chidori contra chefe: paralisia vira lentidão (não fica preso)', b.hits === 2 && !b.status.tem('paralisia') && b.status.tem('lentidao') && b.estado !== 'preso', `${b.hits} · ${b.status.lista().map((x) => x.tipo)} · ${b.estado}`);
    b.chefe = false; fb();
  });

  // ---------- S10: Sharingan e contra ----------
  const atacar = (e, comDefesa) => {    // o inimigo ataca o Sasuke de perto; com defesa, aperta Defesa 3 quadros antes do acerto (inicio 10)
    e.x = L.x + 30; e.y = L.y; e.olhar = -1; e.invencivel = 0; e.golpe = null; if (e.estado !== 'parado') e.mudar('parado');
    e.usarGolpe('ataque1');
    ate(() => e.quadros >= 7, 30);
    if (comDefesa) { k.defesa._justDown = true; k.defesa.isDown = true; }
    ate(() => e.estado !== 'golpe' || e.quadros >= 14, 30);
    if (comDefesa) k.defesa.isDown = false;
  };
  tentar('S10 sharingan', () => {
    const e = prep(30); const fE = contar(e); L.modos.ativar('sharingan'); L.chakra = 60; const c0 = L.chakra, v0 = L.vida;
    let contra = false, eventos = 0; const aoC = () => eventos++; bus.on('lutador:contra', aoC);
    const antes = fim(e);
    e.x = L.x + 30; e.olhar = -1; e.usarGolpe('ataque1');
    for (let i = 0; i < 40; i++) {
      passo(1);
      if (i === 5) { k.defesa._justDown = true; k.defesa.isDown = true; }
      if (i === 9) k.defesa.isDown = false;
      contra = contra || L.golpe?.nome === 'contraSharingan';
    }
    bus.off('lutador:contra', aoC);
    reg('S10 Sharingan: defesa precisa contra soco = não leva dano e sai o contraSharingan', contra && L.vida === v0, `contra ${contra} · vida ${L.vida - v0} · eventos ${eventos}`);
    reg('S10 Sharingan: o atacante foi atordoado e levou o contra (~40 × ataque)', fim(e) > 30 && fim(e) < 60 && eventos === 1, `dano no atacante ${fim(e) - antes} · eventos ${eventos}`);
    reg('S10 Sharingan: o contra não gasta chakra nem usa a recarga do Kawarimi', L.chakra >= c0 - 0.5 && !(L.kawarimiRecarga > 0), `chakra ${c0.toFixed(1)}→${L.chakra.toFixed(1)} · kawarimiRecarga ${L.kawarimiRecarga}`);
    fE();

    // contra no ato: confere o atordoamento e a recarga logo depois
    const e2 = prep(30); L.modos.ativar('sharingan'); atacar(e2, true);
    reg('S10 Sharingan: logo após o contra o atacante está em `dano` e a recarga do contra corre', (e2.estado === 'dano' || e2.estado === 'parado') && L.contraRecarga > 0 && L.contraRecarga <= 40, `${e2.estado} · recarga ${L.contraRecarga.toFixed(0)}`);

    // sem defesa precisa: leva o golpe normalmente
    const e3 = prep(30); L.modos.ativar('sharingan'); L.vida = L.vidaMax = 5000; const v3 = L.vida; atacar(e3, false);
    reg('S10 Sharingan sem defesa precisa: leva o golpe (sem contra)', L.vida < v3 && L.golpe?.nome !== 'contraSharingan', `vida ${v3}→${L.vida}`);

    // projétil cai no Kawarimi (gasta chakra)
    const e4 = prep(90); L.modos.ativar('sharingan'); L.chakra = 60; const c4 = L.chakra; let contra4 = false;
    e4.usarGolpe('teste', { nome: 'Bola', inicio: 3, ativo: 2, recuperacao: 8, dano: 20, derruba: false, projetil: { forma: 'bola', velocidade: 300, alcance: 250, raio: 10, altura: 20, saidaX: 14 } });
    for (let i = 0; i < 60; i++) { L.defesaApertada = L.relogio; passo(1); contra4 = contra4 || L.golpe?.nome === 'contraSharingan'; }
    reg('S10 Sharingan: projétil NÃO vira contra — cai no Kawarimi (gasta 15 de chakra)', !contra4 && c4 - L.chakra >= 10 && L.kawarimiRecarga > 0, `contra ${contra4} · chakra ${c4.toFixed(1)}→${L.chakra.toFixed(1)} · recarga ${L.kawarimiRecarga.toFixed(0)}`);

    // sem Sharingan: Kawarimi como hoje
    const e5 = prep(30); L.chakra = 60; const c5 = L.chakra; let contra5 = false;
    e5.x = L.x + 30; e5.olhar = -1; e5.usarGolpe('ataque1');
    for (let i = 0; i < 30; i++) { if (i === 5) { k.defesa._justDown = true; k.defesa.isDown = true; } passo(1); contra5 = contra5 || L.golpe?.nome === 'contraSharingan'; }
    k.defesa.isDown = false;
    reg('S10 Sem Sharingan: a defesa precisa continua sendo Kawarimi (sem contra)', !contra5 && c5 - L.chakra >= 10 && L.kawarimiRecarga > 0, `contra ${contra5} · chakra ${c5.toFixed(1)}→${L.chakra.toFixed(1)}`);

    // chefe atacando
    const c6 = prep(30); c6.chefe = true; L.modos.ativar('sharingan'); atacar(c6, true);
    reg('S10 Sharingan contra chefe: funciona igual (atordoamento limitado pela tabela)', L.golpe?.nome === 'contraSharingan' || L.contraRecarga > 0, `recarga ${L.contraRecarga.toFixed(0)} · ${c6.estado}`);
    c6.chefe = false;

    // dura 20 s e custa 10 de chakra, recarga 45 s
    const e7 = prep(60); L.chakra = 50; const c7 = L.chakra; L.modos.ativar('sharingan'); const a = L.modos.amp;
    reg('S10 Sharingan: duração 20 s, custo 10 de chakra, recarga 45 s, marca "sharingan"', a?.qMax === 1200 && Math.abs(c7 - L.chakra - 10) <= 1.5 && L.modos.recargas.get('sharingan') === 2700 && L.modos.ativo('sharingan'), `${a?.qMax} · chakra −${(c7 - L.chakra).toFixed(1)} · recarga ${L.modos.recargas.get('sharingan')}`);
    passo(30);
  });

  // ---------- S11: Selo 1 e Selo 2 ----------
  tentar('S11 selos', () => {
    prep(60); L.vida = L.vidaMax; L.chakra = L.chakraMax;
    const r1 = L.modos.podeAtivar('selo1');
    reg('S11 Selo 1: com vida alta não liga ("Vida alta demais")', !r1.ok && r1.motivo === 'Vida alta demais', JSON.stringify(r1));
    L.vida = Math.round(L.vidaMax * 0.6); const c0 = L.chakra;
    reg('S11 Selo 1: liga com vida ≤ 60 %', L.modos.ativar('selo1') && L.modos.amp?.id === 'selo1', JSON.stringify(L.modos.podeAtivar('selo1')));
    const b = L.def.buffs;
    reg('S11 Selo 1: buffs danoFisico 1,2 / danoJutsu 1,25 / movimento 1,15 / velAtaque 1,15 / resistência 1,1', b.danoFisico === 1.2 && b.danoJutsu === 1.25 && b.movimento === 1.15 && b.velAtaque === 1.15 && b.resistencia === 1.1, JSON.stringify(b));
    reg('S11 Selo 1: custo 20, duração 45 s, recarga 45 s, marcas sharingan+selo, mesmo moveset', Math.abs(c0 - L.chakra - 20) <= 1.5 && L.modos.amp.qMax === 2700 && L.modos.ativo('sharingan') && L.modos.ativo('selo') && L.def.golpes.especial.nome === 'Shishi Rendan', `chakra −${(c0 - L.chakra).toFixed(1)} · qMax ${L.modos.amp.qMax}`);
    passo(40);   // desenha a aura violeta e os olhos sem erro
    reg('S11 Selo 1: aura/olhos desenhados sem erro', true, '');
    const e = prep(30); L.vida = Math.round(L.vidaMax * 0.5); L.modos.ativar('selo1'); passo(50); L.chakra = 60; atacar(e, true);   // 50: a entrada selo1_transformar segura 46 tiques (2026-12-16)
    reg('S11 Selo 1: o contra do Sharingan vale (marca herdada)', L.golpe?.nome === 'contraSharingan' || L.contraRecarga > 0, `recarga ${L.contraRecarga.toFixed(0)}`);

    const e2 = prep(60); L.vida = Math.round(L.vidaMax * 0.5);
    reg('S11 Selo 2: com vida > 30 % não liga', !L.modos.podeAtivar('selo2').ok && L.modos.podeAtivar('selo2').motivo === 'Vida alta demais', JSON.stringify(L.modos.podeAtivar('selo2')));
    L.vida = Math.round(L.vidaMax * 0.25); L.modos.ativar('selo1'); const c2 = L.chakra; passo(2);
    reg('S11 Selo 2: liga com vida ≤ 30 % (e encerra o Selo 1), custo 40', L.modos.ativar('selo2') && L.forma?.id === 'selo2' && !L.modos.amp && Math.abs(c2 - L.chakra - 40) <= 1.5 && L.modos.ativo('selo') && L.modos.ativo('sharingan'), `${L.forma?.id} · amp ${L.modos.amp?.id}`);
    reg('S11 Selo 2: buffs da forma e golpes próprios do Selo 2 (Lote 13, ver sasuke_selo2.js)', L.def.buffs.salto === 1.8 && L.def.buffs.danoJutsu === 1.45 && L.def.golpes.especial.nome === 'Esmagamento das Asas' && L.defBase.golpes.especial.nome === 'Shishi Rendan', JSON.stringify(L.def.buffs));
    passo(40);
    reg('S11 Selo 2: forma desenhada sem erro e acaba em 60 s', Math.round(L.formaQ) > 3400 && Math.round(L.formaQ) <= 3600, `${L.formaQ.toFixed(0)}`);
    L.destransformar();
  });

  // ---------- S12: Katon Gōkakyū Supremo (rodada 4: o secreto `predicao` virou a Super Bola de Fogo) ----------
  tentar('S12 gokakyu supremo', () => {
    const e = prep(60); const longe = novoInimigo(e, L.x + 230, e.y); passo(2);
    L.chakra = 100; const c0 = L.chakra, v0 = e.vida, vl = longe.vida;
    const ok = L.modos.ativar('predicao');
    reg('S12 Supremo: sai como golpe (custo 50) com a tira katon', ok && Math.abs(c0 - L.chakra - 50) <= 1.5 && L.golpe?.nome === 'secreto:gokakyu_supremo' && L.golpe.anim === 'katon', `${ok} ${L.golpe?.nome}`);
    passo(25);
    reg('S12 Supremo: segura o quadro 2 da tira (inspiração) com o relógio parado em 10', L.quadros === 10 && L.corpo.frame.name == 2, `q${L.quadros} f${L.corpo.frame.name}`);
    const hits = []; let exp = 0, spr = 0;
    for (let t = 0; t < 160; t++) { const d0 = v0 - e.vida; passo(1); if (v0 - e.vida - d0 >= 30) hits.push(t); exp = Math.max(exp, s.children.list.filter((o) => o.active && o.texture?.key === 'fx:gokakyu_supremo_explosao').length); spr = Math.max(spr, s.children.list.filter((o) => o.active && o.texture?.key === 'fx:gokakyu_supremo').length); }
    reg('S12 Supremo: a bola gigante (fx:gokakyu_supremo) atravessa e acerta o alvo perto várias vezes, com intervalo (≥ 10 quadros)', spr >= 1 && hits.length >= 2 && hits.every((t, k) => k === 0 || t - hits[k - 1] >= 9) && e.status.tem('queimadura'), `${hits} spr ${spr}`);
    reg('S12 Supremo: no fim do alcance explode (fx:gokakyu_supremo_explosao) e o inimigo lá leva a explosão (dano 150, derrubado, queimadura forte)', exp >= 1 && vl - longe.vida >= 150 && longe.status.get('queimadura')?.valor === 10, `exp ${exp} · ${vl - longe.vida} · ${longe.status.get('queimadura')?.valor}`);
    // proibida no Selo 2; permitida no Selo 1
    prep(60); L.vida = Math.round(L.vidaMax * 0.25); L.chakra = L.chakraMax; L.modos.ativar('selo2'); const r = L.modos.podeAtivar('predicao');
    reg('S12 Supremo: bloqueado com o Selo 2 ativo', !r.ok && r.motivo === 'Não dá nesta forma', JSON.stringify(r));
    L.destransformar(); prep(60); L.vida = Math.round(L.vidaMax * 0.5); L.chakra = L.chakraMax; L.modos.ativar('selo1'); passo(50); L.chakra = L.chakraMax;   // espera a entrada (46 tiques)
    reg('S12 Supremo: com o Selo 1 ativo funciona', L.modos.podeAtivar('predicao').ok, JSON.stringify(L.modos.podeAtivar('predicao')));
    faxina();
  });

  // ---------- S13: comandos I+O (parser) ----------
  tentar('S13 comandos', () => {
    prep(60);
    const lista = Object.fromEntries(L.modos.comandos().map((c) => [c.id, c.passos.join('>')]));
    reg('S13 comandos estruturais: sharingan [], selo1 [baixo], selo2 [baixo,baixo], predicao [frente,cima,jutsu]', lista.sharingan === '' && lista.selo1 === 'baixo' && lista.selo2 === 'baixo>baixo' && lista.predicao === 'frente>cima>jutsu', JSON.stringify(lista));
    const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); };
    prep(60); abrir(); passo(30); soltar(); passo(3);
    reg('S13 I+O espera a janela e liga o Sharingan', L.modos.amp?.id === 'sharingan', `${L.modos.amp?.id}`);
    prep(60); L.vida = Math.round(L.vidaMax * 0.5); abrir(); tecla('baixo'); passo(30); soltar(); passo(3);
    reg('S13 I+O, baixo liga o Selo 1 depois da janela', L.modos.amp?.id === 'selo1', `${L.modos.amp?.id}`);
    prep(60); L.vida = Math.round(L.vidaMax * 0.2); abrir(); tecla('baixo'); tecla('baixo'); soltar(); passo(3);
    reg('S13 I+O, baixo, baixo liga o Selo 2 no ato', L.forma?.id === 'selo2', `${L.forma?.id}`);
    L.destransformar();
    prep(60); abrir(); tecla('direita'); tecla('cima'); tecla('jutsu'); soltar(); passo(3);
    reg('S13 I+O, frente, cima, L solta o Gōkakyū Supremo', L.golpe?.nome === 'secreto:gokakyu_supremo', `${L.golpe?.nome}`);
  });

  // ---------- S12: folhas de efeito (fx:fio, fx:ryuka, fx:chidori, fx:selo_aura) ----------
  tentar('S12 folhas', () => {
    const rodar = (fn, q) => { vistosFx.clear(); fn(); passo(q); return new Set(vistosFx); };
    prep(100); let v = rodar(TECLAS.sequencia_baixo, 30);
    reg('S12 Fios de aço: a folha fx:fio aparece (sprite, não o Graphics)', v.has('fx:fio'), [...v].join(','));
    passo(120); reg('S12 Fios: nenhuma folha sobra depois do golpe', fxEmCena('fx:fio').length === 0 && L.projeteis.length === 0, `${fxEmCena('fx:fio').length}`);
    prep(100); v = rodar(TECLAS.sequencia_cima_pulo, 40);
    reg('S12 Katon Ryūka: a folha fx:ryuka aparece', v.has('fx:ryuka'), [...v].join(','));
    passo(120); reg('S12 Ryūka: nenhuma folha sobra depois do golpe', fxEmCena('fx:ryuka').length === 0 && L.projeteis.length === 0, `${fxEmCena('fx:ryuka').length}`);
    prep(75); vistosFx.clear(); TECLAS.sequencia_baixo_pulo(); let naMao = 0; for (let i = 0; i < 60; i++) { passo(1); if (L.brilhoFx?.active && L.brilhoFx.texture.key === 'fx:chidori') naMao++; }
    reg('S12 Chidori normal: a folha fx:chidori fica na mão durante o golpe (e não o negro)', naMao > 5 && vistosFx.has('fx:chidori') && !vistosFx.has('fx:chidori_negro'), `${naMao} quadros · ${[...vistosFx]}`);
    passo(160); reg('S12 Chidori: a folha da mão some depois do golpe', !L.brilhoFx && fxEmCena('fx:chidori').length === 0, `${!!L.brilhoFx} · ${fxEmCena('fx:chidori').length}`);
    // Selo 1: aura em folha atrás do corpo, discreta
    prep(100); L.vida = Math.round(L.vidaMax * 0.5); vistosFx.clear(); L.modos.ativar('selo1'); passo(6);
    const au = L.fxAura;
    reg('S12 Selo 1: a folha fx:selo_aura roda em laço atrás do corpo (alpha < 1, escala < 1)', !!au?.active && au.texture.key === 'fx:selo_aura' && au.alpha < 1 && au.scaleX < 1 && au.depth < L.corpo.depth && au.anims.isPlaying, `${au?.texture?.key} α${au?.alpha} ×${au?.scaleX} depth ${au?.depth}/${L.corpo.depth}`);
    passo(60); reg('S12 Selo 1: continua uma só folha (sem vazar uma por quadro)', fxEmCena('fx:selo_aura').length === 1, `${fxEmCena('fx:selo_aura').length}`);
    L.limparCombate('troca');
    reg('S12 Selo 1: limparCombate("troca") destrói a aura', !L.fxAura && fxEmCena('fx:selo_aura').length === 0, `${fxEmCena('fx:selo_aura').length}`);
    L.vida = Math.round(L.vidaMax * 0.5); L.modos.ativar('selo1'); passo(6); L.modos.encerrarTudo(true); passo(3);
    reg('S12 Selo 1: ao acabar o modo a aura sai no quadro seguinte', !L.fxAura && fxEmCena('fx:selo_aura').length === 0, `${fxEmCena('fx:selo_aura').length}`);
    L.vida = L.vidaMax;
  });

  // ---------- fim ----------
  prep(40); faxina();
  delete window.__obsFx;
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'sasuke_moveset pronto';
