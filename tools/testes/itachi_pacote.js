// Teste do pacote do Itachi (Frente 4, 2026-12-07; pedido da Frente 1, design 4.21): corvo→shuriken (trecho + reserva), Genjutsu (corte de tela,
// espiral, sem anel de agulhas), Sharingan/Mangekyō (comando, corte de tela, Amaterasu exige Mangekyō), Tsukuyomi (prende 4 s, vários acertos,
// imagem do mundo, final atordoa, sem alvo vai à recuperação) e Susanoo (requer Mangekyō, buffs, golpes trocados, camada, Yata segura de frente
// e reflete, Selamento executa comum e não chefe, uma vez por fase, some no fim).
// Uso: await fetch('/tools/testes/itachi_pacote.js').then(r=>r.text()).then(eval); await testarItachiPacote()
window.testarItachiPacote = async function (fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'itachi_pacote');
  const restaurarSave = NCT.guardarSave();
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).map((l) => l.trim().replace('http://localhost:8090', '')).join(' | ')); } };
  const { Projetil } = await import('/src/combat/Projetil.js');
  const { novoEvento } = await import('/src/combat/Acertos.js');
  const { PROF } = await import('/src/core/constantes.js');
  let s, L, C;
  try {
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens: ['itachi'] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; C = s.controles[0];
    let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { C.k.direita.isDown = true; passo(1); m0++; }
    C.k.direita.isDown = false; s.ias.length = 0; passo(50);
    const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
    const prep = (dist = 50) => {
      passo(40);
      L.modos.encerrarTudo(true); L.modos.recargas.clear(); L.modos.usados.clear();
      L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.golpe = null; L.tsuku = null;
      L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 9999; L.contraRecarga = 0; L.z = 0; L.vz = 0;
      L.status.limpar(); if (L.estado !== 'parado') L.mudar('parado');
      const e = alvos()[0];
      e.chefe = false; e.status.limpar(); e.status.imune.clear(); e.status.imuneControle = 0; e.firmezaAte = 0; e.stunHist = [];
      e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.congelado = 0; e.kawarimiRecarga = 9999; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
      e.projeteis.forEach((p) => p.destruir()); e.projeteis = [];
      for (const o of s.inimigos) if (o !== e) { o.x = L.x + 3000; o.invencivel = 99999; }
      const cam = s.cameras.main.scrollX;
      L.x = cam + 120; L.y = Math.min(Math.max(e.y, s.chao.yMin + 30), s.chao.yMax - 30); e.x = L.x + dist; e.y = L.y; L.olhar = 1; e.olhar = -1;
      passo(2); return e;
    };
    const espia = () => { const lista = [], orig = s.add.sprite, oi = s.add.image, orr = s.add.rectangle;
      s.add.sprite = function (x, y, k, ...r) { lista.push(String(k)); return orig.call(this, x, y, k, ...r); };
      s.add.image = function (x, y, k, ...r) { lista.push('img:' + k); return oi.call(this, x, y, k, ...r); };
      s.add.rectangle = function (...a) { const o = orr.apply(this, a); lista.push('rect'); return o; };
      return { lista, fim: () => { s.add.sprite = orig; s.add.image = oi; s.add.rectangle = orr; } }; };
    const cortes = () => s.children.list.filter((o) => o.type === 'Rectangle' && o.depth === PROF.FRENTE + 500 && o.active);

    // 1) corvo → shuriken
    tentar('corvo→shuriken', () => {
      prep(90);
      const ok = L.usarGolpe('ataque3'); passo(8);
      const p = L.projeteis.find((x) => x.vivo);
      const chave = p?.obj?.texture?.key;
      const temCorvo = s.textures.exists('fx:corvos_shuriken');
      reg('ataque3 dispara o projétil', ok && !!p, { ok, proj: !!p });
      reg(`folha do projétil = ${temCorvo ? 'fx:corvos_shuriken' : 'fx:shuriken (reserva)'}`, chave === (temCorvo ? 'fx:corvos_shuriken' : 'fx:shuriken'), chave);
      if (temCorvo) { reg('entrada → laço encadeados', String(p.obj.anims.currentAnim?.key).includes('#'), p.obj.anims.currentAnim?.key); passo(30); }
      L.def.golpes.ataque3.nome === 'Shuriken dos Corvos' ? reg('nome novo', true) : reg('nome novo', false, L.def.golpes.ataque3.nome);
    });

    // 2) Genjutsu
    tentar('genjutsu', () => {
      const e = prep(80);
      const sp = espia();
      const ok = L.usarGolpe('sequencia_baixo'); passo(24);
      const nCortes = cortes().length; sp.fim();
      reg('genjutsu prende o alvo (paralisia)', ok && e.status.tem('paralisia'), { ok, st: e.status.tem('paralisia') });
      reg('corte de tela vermelho aparece', nCortes === 1, nCortes);
      reg('sem anel de agulhas da Kin', !sp.lista.includes('fx:anel_agulhas'), sp.lista.filter((k) => k.startsWith('fx:')));
      reg('espiral pedida (se a folha existe)', !s.textures.exists('fx:genjutsu_espiral') || sp.lista.includes('fx:genjutsu_espiral'), sp.lista.filter((k) => k.startsWith('fx:')));
      passo(40);
      reg('corte de tela some (~0,5 s)', cortes().length === 0, cortes().length);
      // sem alvo: sem corte
      const e2 = prep(400); e2.x = L.x + 600;
      L.usarGolpe('sequencia_baixo'); passo(24);
      reg('genjutsu sem alvo: sem corte de tela', cortes().length === 0, cortes().length);
      passo(40);
    });

    // 3) Sharingan / Mangekyō / Amaterasu
    tentar('mangekyo', () => {
      const eA = prep(60);
      const semMk = L.usarGolpe('sequencia_baixo_pulo');
      reg('Amaterasu sem Mangekyō: recusada', !semMk, semMk);
      reg('Sharingan liga (passos [])', L.modos.ativar('sharingan') && L.modos.ativo('sharingan'), L.modos.amp?.id);
      reg('Sharingan buffs 1,2/1,15/1,4', L.def.buffs.danoFisico === 1.2 && L.def.buffs.danoJutsu === 1.15 && L.def.buffs.janelaDefesa === 1.4, L.def.buffs);
      const c0 = cortes().length;
      reg('Mangekyō liga por cima do Sharingan', L.modos.ativar('mangekyo') && L.modos.amp?.id === 'mangekyo', L.modos.amp?.id);
      reg('Mangekyō: corte de tela', cortes().length === c0 + 1, cortes().length);
      reg('Mangekyō buffs 1,3/1,3/1,6', L.def.buffs.danoFisico === 1.3 && L.def.buffs.danoJutsu === 1.3 && L.def.buffs.janelaDefesa === 1.6, L.def.buffs);
      reg('Mangekyō 25 s', Math.round(L.modos.amp.q / 60) === 25, L.modos.amp.q);
      const comMk = L.usarGolpe('sequencia_baixo_pulo');
      reg('Amaterasu com Mangekyō: sai', comMk, comMk);
      passo(120);
      reg('Amaterasu: fogo preso = fx:amaterasu_queima', eA.status.tem('queimadura') && eA.fxFogo?.texture?.key === (s.textures.exists('fx:amaterasu_queima') ? 'fx:amaterasu_queima' : 'fx:queimando'), { q: eA.status.tem('queimadura'), k: eA.fxFogo?.texture?.key });
      const cmd = L.modos.comandos().map((x) => `${x.id}:${x.passos.join('-')}`);
      reg('comandos: mangekyo baixo, susanoo baixo-baixo-jutsu, tsukuyomi cima-tras-jutsu', ['mangekyo:baixo', 'susanoo:baixo-baixo-jutsu', 'tsukuyomi:cima-tras-jutsu'].every((x) => cmd.includes(x)), cmd);
    });

    // 4) Tsukuyomi
    tentar('tsukuyomi', () => {
      const e = prep(70);
      reg('Tsukuyomi sem Mangekyō: recusado', !L.modos.ativar('tsukuyomi'), L.modos.podeAtivar('tsukuyomi'));
      L.modos.ativar('mangekyo');
      const sp = espia();
      const ch0 = L.chakra;
      const ok = L.modos.ativar('tsukuyomi'); passo(20);
      reg('Tsukuyomi liga e prende o alvo', ok && L.tsuku?.alvo === e, { ok, tsuku: !!L.tsuku });
      reg('custa 60 de chakra', ch0 - L.chakra >= 59, ch0 - L.chakra);
      const img = L.tsuku?.img;
      reg('mundo do Tsukuyomi na tela (imagem ou reserva), atrás dos lutadores', !!img && img.scrollFactorX === 0 && img.depth < PROF.LUTADORES, img && { d: img.depth, sf: img.scrollFactorX });
      reg('usa fx:tsukuyomi_mundo se existir', !s.textures.exists('fx:tsukuyomi_mundo') || sp.lista.includes('img:fx:tsukuyomi_mundo'), sp.lista);
      sp.fim();
      const x0 = e.x; L.x += 0;
      passo(120);
      reg('alvo segue preso no lugar', Math.abs(e.x - x0) < 1 && e.congelado > 0, { dx: e.x - x0, cong: e.congelado });
      reg('dono invencível durante', L.invencivel > 0, L.invencivel);
      passo(130);
      const dano = e.vidaMax - e.vida;
      reg('vários acertos + final (dano > 150)', dano > 150, dano);
      reg('fim: alvo solto e atordoado', !L.tsuku && e.congelado === 0 && (e.estado === 'dano' || e.atordoado > 0), { tsuku: !!L.tsuku, cong: e.congelado, est: e.estado, at: e.atordoado });
      passo(20);
      reg('imagem some', !img?.active, img?.active);
      passo(60);
      reg('Itachi volta ao normal', L.estado !== 'golpe', L.estado);
      // sem alvo
      const e2 = prep(70); e2.x = L.x + 900;
      L.modos.ativar('mangekyo'); L.modos.ativar('tsukuyomi'); passo(20);
      reg('sem alvo: sem prisão', !L.tsuku, !!L.tsuku);
      passo(40);
      reg('sem alvo: golpe acaba rápido', L.estado !== 'golpe', L.estado);
    });

    // 5) Susanoo
    tentar('susanoo', () => {
      const e = prep(60);
      reg('Susanoo sem Mangekyō: recusado', !L.modos.ativar('susanoo'), L.modos.podeAtivar('susanoo'));
      L.modos.ativar('mangekyo');
      const ok = L.modos.ativar('susanoo'); passo(3);
      reg('Susanoo liga (estado)', ok && L.modos.estado()?.id === 'susanoo', L.modos.estado()?.id);
      const est = L.modos.estado();
      reg('abre na fase esqueleto', est?.modo.fase === 'esqueleto', est?.modo.fase);
      let b = L.def.buffs;
      reg('esqueleto: buffs 1,4/1,2/1,35/1,5', b.danoFisico === 1.4 && b.danoJutsu === 1.2 && b.resistencia === 1.35 && b.alcance === 1.5, b);
      reg('esqueleto: golpes próprios, sem Magatama nem Selamento', /Garra/.test(L.def.golpes.jutsu.nome) && !/Selamento/.test(L.def.golpes.sequencia_baixo_pulo?.nome || '') && !/Magatama/.test(L.def.golpes.sequencia_cima_pulo?.nome || ''), [L.def.golpes.jutsu.nome, L.def.golpes.sequencia_baixo_pulo?.nome, L.def.golpes.sequencia_cima_pulo?.nome]);
      const cam = L.susanoo;
      reg('camada do Susanoo criada atrás do Itachi', !!cam && ((cam.spr || cam.gr).depth < PROF.LUTADORES + L.y), cam && (cam.spr || cam.gr).depth);
      const animCam = (c = cam) => c?.spr?.anims?.currentAnim?.key;
      const esperarSurgir = (k, c = cam) => { for (let q = 0; q < 300 && animCam(c) === k; q++) passo(1); passo(5); };
      L.x += 30; passo(2);
      if (cam.spr) { reg('esqueleto abre com susanoo_esq_surgir', animCam() === 'itachi:susanoo_esq_surgir', animCam()); esperarSurgir('itachi:susanoo_esq_surgir'); reg('depois: susanoo_esq_parado', animCam() === 'itachi:susanoo_esq_parado', animCam()); }
      // garra do esqueleto
      L.invencivel = 0; e.x = L.x + 60; e.y = L.y; e.vida = e.vidaMax; L.olhar = 1;
      L.usarGolpe('jutsu'); passo(4);
      if (cam.spr) reg('Garra toca susanoo_esq_garra', animCam() === 'itachi:susanoo_esq_garra', animCam());
      passo(40);
      reg('Garra do esqueleto acerta a 60 px', e.vida < e.vidaMax, e.vidaMax - e.vida);
      passo(40);
      // esqueleto não tem Yata
      { const e1 = alvos()[0]; e1.x = L.x + 40; e1.y = L.y; L.olhar = 1; L.invencivel = 0; L.mudar('defesa');
        const ch0 = L.chakra, v0 = L.vida;
        L.receberGolpe(e1, { nome: 't', dano: 80, quebraDefesa: true, derruba: true, evento: novoEvento() });
        reg('esqueleto sem Yata: quebra-defesa passa', L.vida < v0 || L.estado !== 'defesa', { dv: v0 - L.vida, est: L.estado, dch: ch0 - L.chakra }); }
      passo(120); if (L.estado !== 'parado') L.mudar('parado');
      // esqueleto gasta chakra (3/s + 1/s do Mangekyō) e não tem tempo fixo
      { const c0 = L.chakra; passo(60); reg('esqueleto drena chakra (~3/s) e não tem tempo fixo', c0 - L.chakra > 2.5 && c0 - L.chakra < 4.6 && L.modos.estado().q === Infinity, c0 - L.chakra); }
      reg('esqueleto não sobe sozinho', L.modos.estado()?.modo.fase === 'esqueleto', L.modos.estado()?.modo.fase);
      // carregar chakra até encher: vira o completo
      L.chakra = L.chakraMax - 5; const carregou = L.carregar(true); passo(15);
      reg('encher o chakra carregando vira o completo', carregou && L.modos.estado()?.modo.fase === 'completo' && L.estado !== 'carregar', { carregou, fase: L.modos.estado()?.modo.fase, est: L.estado });
      b = L.def.buffs;
      reg('completo: buffs 1,8/1,5/1,7/2/0,7/0,85', b.danoFisico === 1.8 && b.danoJutsu === 1.5 && b.resistencia === 1.7 && b.alcance === 2 && b.movimento === 0.7 && b.velAtaque === 0.85, b);
      reg('completo: golpes trocados (L = Totsuka, BK = Selamento)', /Totsuka horizontal/.test(L.def.golpes.jutsu.nome) && /Selamento/.test(L.def.golpes.sequencia_baixo_pulo.nome), [L.def.golpes.jutsu.nome, L.def.golpes.sequencia_baixo_pulo.nome]);
      reg('completo: a mesma camada continua', L.susanoo === cam, L.susanoo === cam);
      if (cam.spr) { reg('esqueleto vira completo com susanoo_esq_completar', animCam() === 'itachi:susanoo_esq_completar', animCam()); esperarSurgir('itachi:susanoo_esq_completar'); reg('depois do surgir: susanoo_parado', animCam() === 'itachi:susanoo_parado', animCam()); }
      reg('camada segue o Itachi', !cam.spr || Math.abs(cam.spr.x - L.x) < 1, cam.spr?.x);
      // Totsuka horizontal com alcance x2
      L.invencivel = 0; e.x = L.x + 100; e.vida = e.vidaMax;
      L.usarGolpe('jutsu'); passo(10);
      if (cam.spr) reg('Totsuka toca susanoo_corte', cam.spr.anims.currentAnim?.key === 'itachi:susanoo_corte', cam.spr.anims.currentAnim?.key);
      passo(30);
      reg('Totsuka alcança 100 px (alcance x2)', e.vida < e.vidaMax, e.vidaMax - e.vida);
      passo(60);
      // Yata: golpe quebra-defesa de frente não passa
      const e1 = alvos()[0]; e1.x = L.x + 40; e1.y = L.y; L.olhar = 1; L.mudar('defesa');
      const ch0 = L.chakra, v0 = L.vida;
      const r = L.receberGolpe(e1, { nome: 't', dano: 80, quebraDefesa: true, derruba: true, evento: novoEvento() });
      reg('Yata segura quebra-defesa de frente sem dano', r && L.vida === v0 && L.estado === 'defesa', { r, dv: v0 - L.vida, est: L.estado });
      reg('Yata gasta chakra', L.chakra < ch0, ch0 - L.chakra);
      // reflexo: projétil inimigo chegando nos primeiros quadros da defesa
      L.mudar('parado'); passo(2); C.k.defesa.isDown = true; L.mudar('defesa');
      const gp = { nome: 'proj', dano: 20, evento: novoEvento(), projetil: { forma: 'shuriken', velocidade: 300, alcance: 300, raio: 8, altura: 30, profundidade: 16 } };
      const p = new Projetil(e1, gp, { x: L.x + 60, y: L.y, z: 30, vx: -300, vy: 0, disparo: { acertos: new Map() } });
      e1.projeteis.push(p);
      passo(3);
      reg('Yata reflete o projétil no começo da defesa', p.dono === L && L.projeteis.includes(p), { dono: p.dono?.id });
      if (cam.spr) { passo(20); reg('defesa: susanoo_escudo para no último quadro', cam.spr.anims.currentAnim?.key === 'itachi:susanoo_escudo' && !cam.spr.anims.isPlaying, { k: cam.spr.anims.currentAnim?.key, toca: cam.spr.anims.isPlaying }); }
      C.k.defesa.isDown = false; L.mudar('parado'); passo(30);
      // Yasaka Magatama: 3 folhas fx:magatama saem do escudo, perseguem inimigos diferentes descendo até o peito e explodem em fx:magatama_impacto
      { L.chakra = L.chakraMax; L.modos.recargas.clear(); L.olhar = 1; L.invencivel = 0;
        const vivos = alvos().slice(0, 2);
        vivos.forEach((a, i) => { a.x = L.x + 320 + i * 40; a.y = L.y + (i ? 24 : -10); a.vida = a.vidaMax; a.invencivel = 0; a.congelado = 0; if (a.estado !== 'parado') a.mudar('parado'); });
        s.ias.length = 0;
        const criados = [], orig = s.add.sprite;
        s.add.sprite = function (x, y, k, ...r) { if (String(k).startsWith('fx:')) criados.push(k); return orig.call(this, x, y, k, ...r); };
        try {
          L.usarGolpe('sequencia_cima_pulo');
          const magsVivas = () => L.projeteis.filter((p) => p.vivo && p.folha === 'fx:magatama');
          let qm = 0; for (; qm < 60 && !magsVivas().length; qm++) passo(1);
          const mags = magsVivas(); passo(1);
          reg('Magatama: saem perto do quadro 30 do golpe', qm >= 22 && qm <= 32, qm);
          reg('Magatama: 3 folhas fx:magatama visíveis no quadro 30', mags.length === 3 && mags.every((m) => m.folha === 'fx:magatama' && !m.semDesenho && m.obj?.visible), mags.map((m) => [m.folha, m.semDesenho]));
          reg('Magatama: nascem no escudo (~175 px, alturas 185/155/125)', mags.length === 3 && mags.every((m) => Math.abs(m.x0 - (L.x + 175)) < 2), mags.map((m) => [Math.round(m.x0 - L.x), Math.round(m.z)]));
          const z0 = mags.map((m) => m.z);
          passo(12);
          reg('Magatama: descem rumo ao peito do alvo', mags.every((m, i) => !m.vivo || m.z < z0[i]), mags.map((m, i) => [Math.round(z0[i]), Math.round(m.z)]));
          if (vivos.length > 1) reg('Magatama: miram inimigos diferentes', new Set(mags.map((m) => m.alvoP).filter(Boolean)).size >= 2, mags.map((m) => m.alvoP?.id));
          reg('Magatama: rastro de 3 fantasmas', mags.some((m) => m.fant?.length === 3), mags.map((m) => m.fant?.length));
          for (let q = 0; q < 90 && mags.some((m) => m.vivo); q++) passo(1);
          reg('Magatama: acertam os inimigos', vivos.every((a) => a.vida < a.vidaMax), vivos.map((a) => a.vidaMax - a.vida));
          reg('Magatama: fx:magatama_impacto no ponto', criados.includes('fx:magatama_impacto'), [...new Set(criados)]);
          reg('Magatama: fantasmas somem com o projétil', mags.every((m) => !m.fant), null);
        } finally { s.add.sprite = orig; }
        passo(30); L.mudar('parado'); }
      // Selamento: comum com pouca vida é selado; chefe não
      const e3 = alvos()[0]; e3.x = L.x + 40; e3.y = L.y; e3.invencivel = 0; e3.vidaMax = 1000; e3.vida = 300; e3.chefe = false; e3.congelado = 0; if (e3.estado !== 'parado') e3.mudar('parado');
      L.modos.recargas.clear(); L.olhar = 1; L.chakra = L.chakraMax;
      { const c0 = L.chakra; passo(30); reg('completo drena mais (~8/s)', c0 - L.chakra > 3.8 && c0 - L.chakra < 5.2, c0 - L.chakra); }
      L.chakra = L.chakraMax; e3.x = L.x + 40; e3.y = L.y;
      L.usarGolpe('sequencia_baixo_pulo'); passo(40);
      reg('Selamento sela comum com 30% de vida', e3.vida <= 0, e3.vida);
      passo(150);
      const e4 = prep(40); L.modos.ativar('mangekyo'); L.modos.usados.delete('susanoo'); L.modos.ativar('susanoo'); L.modos.avancarFase(); L.chakra = L.chakraMax; passo(3);
      e4.vidaMax = 1000; e4.vida = 300; e4.chefe = true;
      const instk = e4.def.resistencias; e4.def = { ...e4.def, resistencias: { ...(instk || {}), instakill: 'dano' } };
      L.usarGolpe('sequencia_baixo_pulo'); passo(40);
      reg('Selamento no chefe: só dano', e4.vida > 0 && e4.vida < 300, e4.vida);
      e4.chefe = false;
      // pouco chakra: o completo volta a esqueleto; zerado: some
      for (let q = 0; q < 120 && L.estado !== 'parado'; q++) passo(1);
      L.chakra = 20; passo(2);
      reg('chakra abaixo de 25: completo volta a esqueleto', L.modos.estado()?.modo.fase === 'esqueleto' && !/Totsuka/.test(L.def.golpes.jutsu.nome), L.modos.estado()?.modo.fase);
      const c2 = L.susanoo;
      if (c2?.spr) { reg('volta tocando susanoo_completo_voltar', c2.spr.anims.currentAnim?.key === 'itachi:susanoo_completo_voltar', c2.spr.anims.currentAnim?.key); esperarSurgir('itachi:susanoo_completo_voltar', c2); reg('depois: susanoo_esq_parado', c2.spr.anims.currentAnim?.key === 'itachi:susanoo_esq_parado', c2.spr.anims.currentAnim?.key); }
      L.chakra = 0.5; passo(30);
      reg('chakra zerado: o Susanoo acaba', !L.modos.estado(), L.modos.estado()?.id);
      if (c2?.spr) reg('esqueleto some com susanoo_esq_sumir', c2.spr.anims.currentAnim?.key === 'itachi:susanoo_esq_sumir', c2.spr.anims.currentAnim?.key);
      passo(60);
      reg('camada some', !L.susanoo, !!L.susanoo);
      L.modos.recargas.clear(); L.chakra = L.chakraMax; if (!L.modos.ativo('mangekyo')) L.modos.ativar('mangekyo');   // I+O com ele ligado desligaria (dreno)
      reg('uma vez por fase', !L.modos.ativar('susanoo') && L.modos.podeAtivar('susanoo').motivo === 'Só uma vez por fase', L.modos.podeAtivar('susanoo'));
    });
    passo(30);
  } finally {
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    restaurarSave();
  }
  erros.forEach((e) => reg('sem erro no console', false, e));
  const falhas = tudo.filter((r) => !r.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
};
