// Teste do Lote 20 (Orochimaru CHEFE da Floresta da Morte) — docs/SPEC_orochimaru_chefe.md §6.
// Uso: await fetch('/tools/testes/orochimaru_chefe.js').then(r=>r.text()).then(eval); await testarOrochimaruChefe()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step (não depende da aba visível). Cria o chefe como a fase cria
// (new Lutador(..., { chefe: true, equipe: 'inimigo' }) + new IAInimigo) com o Naruto parado; dano e interrupção sempre por receberGolpe real.
// Cobre: vida 2500 e forma disfarce (e o jogável intacto), fase 1 sem serpente, revelação aos 70% (invencível, forma desligada, dica), avisos de Erupção/Tajashu/Prisão
// (jogador DENTRO da área: sem dano antes do fim do aviso; desenho existe e some; Prisão no círculo gravado), 30% (evento, SerpenteFundo, 3 ataques com aviso,
// varredura desviada no ar, no máximo 2 ataques maiores amostrados a cada quadro), 10% (piso, execução, fuga, evento único, nada sobra) e limparCombate no meio da fase 3.
window.testarOrochimaruChefe = async function (fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'orochimaru_chefe');
  const restaurarSave = NCT.guardarSave();
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const g = NC.game; let t = performance.now(), Q = 0;
  const amostras = [];
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); Q++; for (const f of amostras) f(); } };
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => Promise.resolve().then(fn).catch((e) => reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).map((l) => l.trim().replace('http://localhost:8090', '')).join(' | ')));
  let terminouOnda = 0, terminarOriginal = null, s, L, B, ia;
  try {
    if (!g.cache.json.exists('char:orochimaru')) g.cache.json.add('char:orochimaru', { id: 'orochimaru', herda: 'genin', nome: 'Orochimaru', nomeCurto: 'Orochimaru', cor: '#6a7a5a' });
    const { Dados } = await import('/src/core/Dados.js');
    const { Lutador } = await import('/src/combat/Lutador.js');
    const { IAInimigo } = await import('/src/combat/IAInimigo.js');
    const { bus, EV } = await import('/src/core/EventBus.js');
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    const jogAntes = g.scene.getScene('Stage')?.jogadores?.[0];   // espera o jogador NOVO (rodar depois de outra bateria deixava o da cena anterior)
    g.scene.start('Stage', { faseId: fase, personagens: ['naruto'] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.jogadores[0] !== jogAntes && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; const k = s.controles[0].k;
    let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
    for (const a of Object.values(k)) a.isDown = false;
    terminarOriginal = s.terminarOnda; s.terminarOnda = () => { terminouOnda++; };   // a fase de teste não pode fechar sozinha
    s.ias.length = 0; for (const e of s.inimigos) e.destruir(); s.inimigos = []; passo(30); s.ondaAtiva = true;
    const graficos = () => s.children.list.filter((o) => o.type === 'Graphics' && o.active).length;
    const sprites = () => s.children.list.filter((o) => o.active && /^orochimaru/.test(o.texture?.key || '')).length;
    const base = { gfx: graficos(), spr: sprites() };
    const bosses = [];
    const limparChefes = () => { for (const b of bosses) { if (!b.removido) b.destruir(); } bosses.length = 0; s.inimigos = s.inimigos.filter((e) => !e.removido); s.ias = []; };
    const posJogador = () => { const cam = s.cameras.main.scrollX; L.x = cam + 220; L.y = Math.round((s.chao.yMin + s.chao.yMax) / 2); L.olhar = 1; };
    const prepJogador = () => {
      posJogador(); L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 99999; L.golpe = null; L.z = 0; L.vz = 0;
      L.status.limpar(); L.status.imune.clear(); L.status.imuneControle = 0; if (L.estado !== 'parado') L.mudar('parado'); L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
    };
    const novoChefe = (dist = 150, comIA = true) => {
      limparChefes(); prepJogador(); passo(2);
      const def = Dados.personagem(s, 'orochimaru');
      B = new Lutador(s, def, { x: L.x + dist, y: L.y, equipe: 'inimigo', chefe: true, olhar: -1 });
      B.kawarimiRecarga = 99999; B.chakra = B.chakraMax;
      s.inimigos.push(B); ia = new IAInimigo(s, B); ia.offY = 0; if (comIA) s.ias.push(ia); bosses.push(B);
      passo(2); return B;
    };
    // dano real do jogador no chefe até a vida ficar logo abaixo de `frac` (cruza o limite); devolve o resultado de receberGolpe
    const baixarPara = (frac, extra = {}) => {
      const f = (L.def.atributos.ataque / 100) * (100 / (100 + B.def.atributos.defesa));
      const dano = Math.max(1, Math.ceil((B.vida - frac * B.vidaMax + 3) / f));
      return B.receberGolpe(L, { nome: 'teste_dano', dano, derruba: false, empurrao: 0, pausa: 0, atordoamento: 0, ...extra });
    };
    const ate = (fn, max = 600) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
    const usados = []; // slots que o chefe usou (para a fase 1 e a revelada)
    const espiar = (b) => { const o = b.usarGolpe.bind(b); b.usarGolpe = (nome, over) => { const r = o(nome, over); if (r) usados.push({ slot: nome, Q, fase: b.forma ? 'disfarce' : 'revelado' }); return r; }; };
    const revelar = () => {   // caminho real: dano até < 70% e espera a revelação acabar
      baixarPara(0.69); const n = ate(() => B.forma == null && !B.ocupado && B.estado === 'parado', 400); return n;
    };
    const dicas = []; const aoDica = (e) => dicas.push(e); bus.on(EV.DICA, aoDica);
    const cenarios = []; const aoCen = (e) => cenarios.push(e); bus.on(EV.CENARIO, aoCen);
    const fugas = []; const aoFuga = (e) => fugas.push(e); bus.on(EV.CHEFE_FUGIU, aoFuga);
    const kos = []; const aoKo = (e) => kos.push(e); bus.on(EV.KO, aoKo);
    const golpesDoJogador = []; const recOrig = L.receberGolpe.bind(L);
    L.receberGolpe = (a, gg) => { const v0 = L.vida, r = recOrig(a, gg); if (r && r !== 'kawarimi') golpesDoJogador.push({ nome: gg.nome, dano: v0 - L.vida, Q, quadrosChefe: B?.quadros, ev: String(gg.evento), st: (gg.status || []).map((x) => x.tipo).join() }); return r; };
    const maiores = () => {   // observado de fora: ataques maiores ativos do chefe e da serpente de fundo
      // só fatos observáveis: golpe com aviso em curso (U/BJ sem projétil, BK com), projéteis de serpente que atravessam, gigante vivo/invocação em curso, ataque da serpente de fundo
      const gg = B.estado === 'golpe' ? B.golpe : null, n = new Set();
      if (gg?.aviso) n.add(gg.nome === 'sequencia_baixo_pulo' ? 'taj' : 'area');   // Tajashu agora é explosão em volta (caixa), sem projétil
      if (gg?.serpenteGigante || B.projeteis.some((p) => p.serpenteGigante && p.vivo)) n.add('gig');
      const sf = B.projeteis.find((p) => p.serpenteFundo && p.vivo);
      return n.size + (sf?.atk ? 1 : 0);
    };
    const nomeSlot = (slot) => B.def.golpes[slot]?.nome;
    const temSerpente = (gd) => !!gd && (!!gd.serpentes || !!gd.serpenteGigante || gd.projetil?.forma === 'serpente');

    // ---------- C1: nascimento ----------
    await tentar('C1', () => {
      novoChefe(150, false);
      reg('C1 vida 2500 (vidaMax e vida) e ataque/defesa de chefe', B.vidaMax === 2500 && B.vida === 2500 && B.def.atributos.defesa === 34 + 0 && B.def.atributos.ataque === 115, `${B.vida}/${B.vidaMax} def ${B.def.atributos.defesa} atq ${B.def.atributos.ataque}`);
      reg('C1 nasce com a forma disfarce ligada (golpes do kit da Grama, sem tempo, sem custo)', B.forma?.id === 'disfarce' && B.forma.prefixo === 'disfarce_' && nomeSlot('especial') === 'Leque de shurikens' && nomeSlot('ataque1') === 'Estocada de kunai', `${B.forma?.id} ${nomeSlot('especial')}/${nomeSlot('ataque1')}`);
      reg('C1 nenhum golpe da forma disfarce tem serpente (nem os slots de serpentes sobram)', Object.values(B.def.golpes).every((gd) => !temSerpente(gd)) && !B.def.golpes.sequencia_baixo && !B.def.golpes.sequencia_cima_pulo, Object.keys(B.def.golpes).join());
      reg('C1 IA com cérebro orochimaru, chanceKawarimi 0,25 e maxAtacantes 1', ia.cerebro?.constructor?.name === 'CerebroOrochimaru' && B.def.ia.chanceKawarimi === 0.25 && B.def.ia.maxAtacantes === 1 && ia.cfg.reacao === 420, JSON.stringify(B.def.ia));
      reg('C1 sem efeitos da forma (sem brilho, sem tremor de dica): chakra intacto e invencível 0', B.formaBrilho == null && !(B.kyuubiFx > 0) && B.invencivel <= 0, `brilho ${!!B.formaBrilho} kyu ${B.kyuubiFx} inv ${B.invencivel}`);
      reg('C1 piso de vida em 10% (250) até fugir', B.pisoVida === 250, B.pisoVida);
      const gk = B.def.comoChefe.golpes;
      const avisosOk = gk.especial.aviso.quadros === 36 && gk.especial.inicio >= 36 && gk.sequencia_baixo_pulo.aviso.quadros === 30 && gk.sequencia_baixo_pulo.inicio >= 30 && gk.sequencia_baixo.aviso.quadros === 40 && gk.sequencia_baixo.inicio >= 40 && gk.sequencia_baixo.naAlvo === true;
      reg('C1 JSON: avisos 36/30/40 com `inicio` >= aviso (Prisão naAlvo)', avisosOk, JSON.stringify([gk.especial.aviso, gk.sequencia_baixo_pulo.aviso, gk.sequencia_baixo.aviso]));
      limparChefes();
      // o jogável continua idêntico
      const J = new Lutador(s, Dados.personagem(s, 'orochimaru'), { x: L.x + 300, y: L.y, equipe: 'inimigo', olhar: -1 }); bosses.push(J);
      reg('C1 jogável (sem opts.chefe): 1100 de vida, sem forma, sem transformações, sem cérebro e sem piso', J.vidaMax === 1100 && !J.forma && !J.def.transformacoes && !J.def.ia?.cerebro && J.pisoVida == null && J.def.golpes.especial.nome === 'Erupção de Serpentes' && !J.def.golpes.especial.aviso, `${J.vidaMax} ${J.forma?.id} ${JSON.stringify(J.def.ia)}`);
      limparChefes();
    });

    // ---------- C2: fase 1 (disfarce) ----------
    await tentar('C2', () => {
      novoChefe(70); usados.length = 0; espiar(B);
      let serp = 0, serpGolpe = 0, kunai = 0, shur = 0, minVida = B.vida;
      amostras.push(() => {
        for (const p of B.projeteis) { if (p.cobras || p.serpenteGigante || p.serpenteFundo || p.forma === 'serpente') serp++; if (p.forma === 'kunai') kunai++; if (p.forma === 'shuriken') shur++; }
        if (B.golpe && temSerpente(B.golpe)) serpGolpe++;
      });
      for (let i = 0; i < 1200; i++) {
        if (i % 120 === 0) { L.vida = L.vidaMax; if (i >= 600) { B.x = L.x + 200; B.y = L.y; B.estado === 'parado' || B.mudar('parado'); B.golpe = null; } }
        passo(1);
      }
      amostras.length = 0;
      const slots = [...new Set(usados.map((u) => u.slot))];
      reg('C2 20 s de IA com o jogador perto e longe: nenhuma serpente (golpe, projétil ou entidade) antes de revelar', serp === 0 && serpGolpe === 0 && ia.cerebro.fase === 'disfarce' && !!B.forma, `serp ${serp} golpe ${serpGolpe} fase ${ia.cerebro.fase}`);
      reg('C2 só saem golpes do kit da Grama (ataque1/2, jutsu kunai, especial shuriken) e arremessa kunai de longe', slots.length >= 2 && slots.every((x) => ['ataque1', 'ataque2', 'ataque3', 'jutsu', 'especial'].includes(x)) && kunai > 0, `slots ${slots} kunai ${kunai} shuriken ${shur} usos ${usados.length}`);
      reg('C2 sem dano no chefe (jogador parado): continua 100% e o disfarce segue ligado', B.vida === B.vidaMax && B.forma?.id === 'disfarce', B.vida);
      L.vida = L.vidaMax; limparChefes();
    });

    // ---------- C3: revelação aos 70% ----------
    await tentar('C3', () => {
      novoChefe(150); dicas.length = 0; usados.length = 0; espiar(B);
      B.kawarimiRecarga = 99999;
      const r = baixarPara(0.69);
      const pc = B.vida / B.vidaMax;
      reg('C3 dano real que cruza 70% (a vida cai para ~69%, não morre)', r === true && pc < 0.7 && pc > 0.6, `${(pc * 100).toFixed(1)}%`);
      passo(2); usados.length = 0;   // só vale a partir do início da revelação (a IA da coordenação pode atacar no disfarce, antes dos 70%)
      const v1 = B.vida; const hit = B.receberGolpe(L, { nome: 'durante_revelacao', dano: 400, derruba: true, empurrao: 4, evento: 'rev1' }); passo(30);
      const v2 = B.vida; const hit2 = B.receberGolpe(L, { nome: 'durante_revelacao2', dano: 400, derruba: true, empurrao: 4, evento: 'rev2' });
      reg('C3 invencível durante a revelação (golpe real aos quadros 2 e 32 não tira vida)', hit === false && hit2 === false && B.vida === v1 && v2 === v1 && B.invencivel > 0, `hit ${hit}/${hit2} vida ${v1}->${B.vida} inv ${B.invencivel.toFixed(0)}`);
      reg('C3 durante a revelação: forma ainda ligada, parado em transicao (nenhum golpe sai)', !!B.forma && B.estado === 'transicao' && usados.length === 0, `${B.estado} usos ${usados.length}`);
      const n = ate(() => !B.forma && B.estado !== 'transicao', 200);
      const dica = dicas.find((d) => /Kukuku/.test(d.texto || ''));
      reg('C3 acaba em ~70 quadros: forma desligada, fase revelado, dica "Kukuku..." (2,5 s) emitida uma vez', !B.forma && ia.cerebro.fase === 'revelado' && !!dica && dica.segundos === 2.5 && dicas.filter((d) => /Kukuku/.test(d.texto || '')).length === 1 && n >= 20 && n <= 100, `quadros ${n} forma ${B.forma?.id} fase ${ia.cerebro.fase} dica ${dica?.texto}`);
      reg('C3 revelado: os golpes passam a ser os de serpente (Erupção/Combo Kusanagi do jogável)', nomeSlot('especial') === 'Erupção de Serpentes' && temSerpente(B.def.golpes.especial) && !!B.def.golpes.sequencia_cima_pulo, `${nomeSlot('especial')}`);
      // depois: aparecem golpes revelados (IA ligada, jogador perto e médio); Edo Tensei/Regeneração nunca
      usados.length = 0; const ids = [];
      for (let i = 0; i < 1500; i++) { if (i % 150 === 0) { L.vida = L.vidaMax; B.vida = Math.max(B.vida, 0.5 * B.vidaMax); L.x = Math.max(L.x, s.cameras.main.scrollX + 120); } passo(1); }
      const slots = [...new Set(usados.filter((u) => u.fase === 'revelado').map((u) => u.slot))];
      const SERP = ['especial', 'jutsu', 'sequencia', 'sequencia_cima', 'sequencia_baixo', 'sequencia_pulo', 'sequencia_cima_pulo', 'sequencia_baixo_pulo'];
      reg('C3 25 s revelado: usa >= 4 golpes diferentes do moveset (só dos 8 slots), sem Edo Tensei nem Regeneração', slots.length >= 4 && slots.every((x) => SERP.includes(x)) && B.modos.secs.length === 0 && !B.modos.amp && B.modos.perm.length === 0, `slots ${slots} usos ${usados.length}`);
      L.vida = L.vidaMax; limparChefes();
    });

    // ---------- C4: avisos no chão ----------
    // chefe revelado (caminho real), IA desligada: o teste dirige o golpe e posiciona o jogador DENTRO da área
    const chefeRevelado = () => { novoChefe(200, false); B.kawarimiRecarga = 99999; B.invencivel = 0; baixarPara(0.69); ia.cerebro.t30 = 0; for (let i = 0; i < 400 && ia.cerebro.fase !== 'revelado'; i++) { ia.cerebro.atualizar(1 / 60, L); passo(1); } passo(3); B.olhar = -1; B.chakra = B.chakraMax; B.invencivel = 0; return B; };
    const rodarAviso = (slot, setup, durMax = 160) => {
      chefeRevelado(); prepJogador(); B.x = L.x + 150; B.y = L.y; B.olhar = -1; golpesDoJogador.length = 0;
      setup?.(); passo(1);
      B.alvoMira = L; const ok = B.usarGolpe(slot);
      const aviso = B.def.golpes[slot].aviso.quadros, linha = { ok, aviso, desenhoDuranteAviso: 0, desenhoNoMeio: false, antesDoFim: 0, depoisDesenho: 0, quadroHit: null, vida0: L.vida };
      for (let i = 0; i < durMax; i++) {
        const q0 = B.quadros; setup?.durante?.(i);
        passo(1);
        const noAviso = B.estado === 'golpe' && B.golpe?.aviso && B.quadros < aviso;
        if (noAviso && B.avisoGr && s.children.list.includes(B.avisoGr)) { linha.desenhoDuranteAviso++; if (B.quadros >= aviso / 2 && B.quadros < aviso - 2) linha.desenhoNoMeio = true; }
        if (L.vida < linha.vida0 && linha.quadroHit == null) { linha.quadroHit = B.quadros; if (B.quadros < aviso) linha.antesDoFim++; }
        if (B.quadros >= aviso + 2 && B.avisoGr) linha.depoisDesenho++;
      }
      linha.danoTotal = linha.vida0 - L.vida; linha.hits = golpesDoJogador.length; linha.amarrado = L.status.tem('amarrado') || golpesDoJogador.some((h) => /amarrado/.test(h.st));
      return linha;
    };
    await tentar('C4-erupcao', () => {
      const r = rodarAviso('especial', () => { L.x = B.x - 40; L.y = B.y; });
      const gfx = graficos();
      reg('C4 Erupção: com o jogador dentro, o aviso (36 quadros) é desenhado no chão e a vida só cai depois dele', r.ok && r.desenhoDuranteAviso >= 25 && r.desenhoNoMeio && r.antesDoFim === 0 && r.quadroHit != null && r.quadroHit >= 36 && r.danoTotal > 0, JSON.stringify(r));
      reg('C4 Erupção: o desenho do aviso some depois e não vaza Graphics (nem após o fim)', r.depoisDesenho === 0 && !B.avisoGr && gfx <= base.gfx + 1 + 3, `depois ${r.depoisDesenho} gfx ${gfx}/${base.gfx}`);
    });
    await tentar('C4-tajashu', () => {
      const r = rodarAviso('sequencia_baixo_pulo', () => { L.x = B.x - 60; L.y = B.y; });
      reg("C4 Sen'ei Tajashu: faixa de aviso (30 quadros) desenhada; nenhum dano antes do fim do aviso e o jogador na faixa leva o golpe", r.ok && r.desenhoDuranteAviso >= 20 && r.desenhoNoMeio && r.antesDoFim === 0 && r.quadroHit != null && r.quadroHit >= 30 && r.danoTotal > 0, JSON.stringify(r));
      reg('C4 Tajashu: aviso some depois do disparo', r.depoisDesenho === 0 && !B.avisoGr, `depois ${r.depoisDesenho}`);
      const rc = rodarAviso('sequencia_baixo_pulo', () => { L.x = B.x - 130; L.y = B.y; });
      reg('C4 Tajashu: controle: o jogador a 130 px (fora da explosão em volta de ~90 px) não leva dano', rc.ok && rc.danoTotal === 0, JSON.stringify(rc));
      const gj = B.def.golpes.sequencia_baixo_pulo;
      reg('C4 Tajashu/Erupção/Prisão do chefe: a tira começa no fim do aviso (animAtraso = inicio − inicio do jogável)', gj.animAtraso === gj.inicio - 13 && B.def.golpes.especial.animAtraso === B.def.golpes.especial.inicio - 15 && B.def.golpes.sequencia_baixo.animAtraso === B.def.golpes.sequencia_baixo.inicio - 15, JSON.stringify([gj.animAtraso, gj.inicio]));
    });
    await tentar('C4-prisao', () => {
      // a) fica no círculo: leva o golpe e fica amarrado (chefe: o jogador não resiste)
      const ra = rodarAviso('sequencia_baixo', () => { L.x = B.x - 100; L.y = B.y; });
      const fixo = { x: 0, y: 0 };
      reg('C4 Prisão: jogador que fica no círculo durante o aviso (40 quadros) leva dano só depois do aviso e fica amarrado', ra.ok && ra.desenhoDuranteAviso >= 28 && ra.antesDoFim === 0 && ra.quadroHit >= 40 && ra.danoTotal > 0 && ra.amarrado, JSON.stringify(ra));
      // b) sai do círculo durante o aviso: escapa (sem dano, sem amarrado); o círculo continua onde estava
      let xc = null, yc = null, xAntes = null, xc2 = null;
      const rb = rodarAviso('sequencia_baixo', Object.assign(() => { L.x = B.x - 100; L.y = B.y; xAntes = L.x; }, { durante: (i) => { if (i === 5) { xc = B.golpe?.alvoFixo?.x; yc = B.golpe?.alvoFixo?.y; } if (i === 20) { L.x += 130; } if (i === 40) { xc2 = B.golpe?.alvoFixo?.x; } } }), 150);
      reg('C4 Prisão: o círculo nasce centrado no jogador no início do aviso e não o segue; quem sai antes escapa (sem dano, sem amarrado)', xc != null && Math.abs(xc - xAntes) < 1.5 && xc2 != null && Math.abs(xc2 - xc) < 0.5 && rb.danoTotal === 0 && !rb.amarrado && !L.status.tem('amarrado') && rb.desenhoDuranteAviso >= 28, `centro ${xc?.toFixed(1)}/${xAntes} ${JSON.stringify(rb)}`);
      reg('C4 Prisão: aviso some e a prisão do chefe nunca o prende (chefe não é alvo)', rb.depoisDesenho === 0 && !B.status.tem('amarrado'), `depois ${rb.depoisDesenho}`);
    });
    await tentar('C4-interrupcao', () => {
      chefeRevelado(); prepJogador(); B.x = L.x + 150; B.y = L.y; B.olhar = -1; L.x = B.x - 40; L.y = B.y; golpesDoJogador.length = 0; passo(1);
      B.usarGolpe('especial'); passo(12);
      const antes = !!B.avisoGr;
      const r = B.receberGolpe(L, { nome: 'interrompe', dano: 20, derruba: true, empurrao: 6, evento: 'int' + Q });
      passo(60);
      reg('C4 interrupção: golpe real que derruba o chefe no aviso apaga o desenho e não há dano nenhum no jogador', antes && r === true && !B.avisoGr && golpesDoJogador.length === 0 && B.golpe == null, `antes ${antes} r ${r} hits ${golpesDoJogador.length} gfx ${graficos()}`);
      limparChefes(); passo(2);
      reg('C4 depois de destruir o chefe nenhum Graphics sobra do aviso', graficos() <= base.gfx + 3, `gfx ${graficos()}/${base.gfx}`);
    });

    // ---------- C5: 30% — SerpenteFundo ----------
    let chefe30 = null;
    await tentar('C5', () => {
      chefeRevelado(); s.ias.push(ia); prepJogador(); B.x = L.x + 150; B.y = L.y; B.olhar = -1; golpesDoJogador.length = 0; cenarios.length = 0; usados.length = 0; espiar(B);
      B.vida = Math.min(B.vida, 0.5 * B.vidaMax);
      baixarPara(0.29);
      passo(2);
      reg("C5 cruzar 30%: `fase:cenario` { nome: 'orochimaru30' } emitido uma vez", cenarios.filter((c) => c.nome === 'orochimaru30').length === 1, JSON.stringify(cenarios));
      let sf = null, qSpawn = null; const q0 = Q;
      const tipos = new Set(), hits = [], atqs = [], viol = [], marc = { max: 0, n: 0 };
      let ultimoAtk = null; const antes = golpesDoJogador.length;
      amostras.push(() => {
        const m = maiores(); marc.n++; if (m > marc.max) marc.max = m; if (m > 2) viol.push({ Q, m });
        sf = sf || B.projeteis.find((p) => p.serpenteFundo); if (sf && qSpawn == null) qSpawn = Q - q0;
        if (sf?.atk && sf.atk !== ultimoAtk) { ultimoAtk = sf.atk; if (m - 1 >= 2) viol.push({ Q, m, quem: 'sf começou com 2 do chefe' }); atqs.push({ tipo: sf.atk.tipo, Q0: Q, aviso: sf.atk.d.aviso }); tipos.add(sf.atk.tipo); }
      });
      const nHits0 = golpesDoJogador.length; let pinou = false, zHit = null, tiposVistos = 0;
      for (let i = 0; i < 2600 && (tipos.size < 3 || sf?.atk || i < 300); i++) {
        L.vida = Math.max(L.vida, L.vidaMax - 5000); if (B.vida < 0.15 * B.vidaMax) B.vida = 0.2 * B.vidaMax;
        if (L.estado === 'parado' && i % 90 === 0) { L.x = Math.max(L.x, s.cameras.main.scrollX + 150); }
        // varredura: pino o jogador no ar do aviso até o golpe (z 45 > alturaMax 28)
        if (sf?.atk?.tipo === 'varredura' && sf.atk.q < sf.atk.d.aviso + 4 && !pinou) { L.z = 45; L.vz = 0; if (sf.atk.q >= sf.atk.d.aviso + 3) { pinou = true; zHit = golpesDoJogador.filter((h) => /varredura/.test(h.nome) && h.Q >= Q - 10).length; } }
        passo(1);
      }
      amostras.length = 0;
      L.z = 0; L.vz = 0;
      const sfh = golpesDoJogador.slice(antes).filter((h) => /Serpente do fundo/.test(h.nome));
      // cada acerto da serpente de fundo vem depois do aviso do seu ataque
      const cedo = sfh.filter((h) => { const a = [...atqs].reverse().find((x) => x.Q0 <= h.Q); return !a || h.Q + 1 - a.Q0 < a.aviso; });   // Q do acerto é lido dentro do passo (antes do ++); Q0, depois
      reg('C5 a SerpenteFundo nasce ~2 s depois (entre 100 e 140 quadros) como entidade de L.projeteis, sem colisão, fora das listas de alvo', !!sf && qSpawn >= 100 && qSpawn <= 140 && sf.entidade && typeof sf.receberGolpe !== 'function' && sf.vida == null && sf.equipe == null && !s.inimigos.includes(sf) && !s.jogadores.includes(sf) && !L.alvosCache.includes(sf), `spawn ${qSpawn} entidade ${sf?.entidade}`);
      reg('C5 faz os 3 tipos de ataque (mordida, varredura, pancada), cada um com seu aviso, em até ~35 s', tipos.size === 3, [...tipos].join() + ' ' + JSON.stringify(atqs.map((a) => a.tipo)));
      reg('C5 nenhum acerto da serpente de fundo antes do fim do aviso do seu ataque (e houve acertos)', sfh.length >= 1 && cedo.length === 0, `acertos ${sfh.map((h) => h.nome.split(':')[1] + '@' + h.Q).join()} cedo ${cedo.length}`);
      reg('C5 intervalo entre ataques da serpente entre ~4,5 e ~9 s (5–6 s mais a espera por limite)', atqs.length >= 3 && atqs.slice(1).every((a, i) => { const d = (a.Q0 - atqs[i].Q0) / 60; return d >= 4.5 && d <= 9; }) && atqs.slice(1).every((a, i) => a.tipo !== atqs[i].tipo), JSON.stringify(atqs.map((a) => [a.tipo, a.Q0])));
      reg('C5 varredura não acerta o jogador no ar (z 45 > 28) e nenhum evento sf repetido', pinou && zHit === 0 && new Set(sfh.map((h) => h.ev)).size === sfh.length, `pinou ${pinou} zHit ${zHit}`);
      reg('C5 nunca há mais de 2 ataques maiores ativos (amostrado a cada quadro, serpente + chefe)', marc.n > 1000 && viol.length === 0 && marc.max >= 1, `quadros ${marc.n} máx ${marc.max} violações ${JSON.stringify(viol.slice(0, 3))}`);
      reg('C5 a serpente de fundo desenha atrás dos lutadores (depth < 0) e o aviso no chão fica acima do chão', sf && sf.gr && sf.gr.depth < 0 && sf.grAv.depth > -500, `${sf?.gr?.depth} ${sf?.grAv?.depth}`);
      chefe30 = { B, sf };
    });

    // ---------- C6: limparCombate no meio da fase 3 ----------
    await tentar('C6', () => {
      const sf = B.projeteis.find((p) => p.serpenteFundo && p.vivo);
      reg('C6 pré-condição: serpente de fundo viva no meio da fase 3', !!sf && B.vivo, `${!!sf}`);
      // limite de 2 ataques maiores: serpente gigante (já saindo da recuperação) + Erupção = 2; a serpente de fundo precisa esperar os dois acabarem
      {
        s.ias = s.ias.filter((x) => x !== ia); ate(() => !sf?.atk, 400); B.golpe = null; if (B.estado !== 'parado') B.mudar('parado'); B.z = 0; B.vz = 0; B.invencivel = 0; B.modos.recargas.clear();
        B.x = L.x + 150; B.y = L.y; B.olhar = -1; B.alvoMira = L; L.x = B.x - 100; L.y = B.y; passo(2);
        let viol2 = 0, vistoDois = 0, sfIniciouComDois = 0, ultimo = null; amostras.push(() => { const m = maiores(); if (m > 2) viol2++; if (m === 2) vistoDois++; if (sf?.atk && sf.atk !== ultimo) { ultimo = sf.atk; if (m - 1 >= 2) sfIniciouComDois++; } });
        sf.espera = 99999; B.usarGolpe('sequencia_cima_pulo'); let u = false;
        for (let i = 0; i < 400; i++) {
          passo(1);
          if (!u && B.estado !== 'golpe' && B.projeteis.some((p) => p.serpenteGigante && p.vivo)) { u = B.usarGolpe('especial'); if (u) sf.espera = 0; }   // agora a serpente quer atacar já
        }
        amostras.length = 0;
        reg('C6 limite: gigante em curso + Erupção = 2 ataques maiores; a serpente de fundo espera (nunca 3) e só ataca quando cabe', u === true && vistoDois > 5 && viol2 === 0 && sfIniciouComDois === 0, `especial ${u} quadros com 2: ${vistoDois} violações ${viol2} sf com 2: ${sfIniciouComDois}`);
        s.ias.push(ia);
      }
      // força um aviso da serpente e um aviso do chefe ao mesmo tempo
      if (sf && !sf.atk) { sf.espera = 0; }
      for (let i = 0; i < 120 && !sf?.atk; i++) passo(1);
      const gfxAntes = graficos();
      B.limparCombate('troca');
      reg('C6 limparCombate("troca"): serpente apagada (Graphics destruídos), nenhuma entidade em L.projeteis, aviso apagado', !!sf && !sf.vivo && !sf.gr && !sf.grAv && !B.projeteis.some((p) => p.entidade) && !B.avisoGr && graficos() < gfxAntes, `sf viva ${sf?.vivo} gfx ${gfxAntes}->${graficos()}`);
      const n0 = erros.length; passo(300);
      reg('C6 a luta segue sem erro depois da limpeza e a serpente não renasce', erros.length === n0 && !B.projeteis.some((p) => p.serpenteFundo), `erros ${erros.length - n0}`);
      limparChefes(); passo(3);
      reg('C6 destruir o chefe deixa a cena sem Graphics/sprites do chefe', graficos() <= base.gfx + 3 && sprites() <= base.spr, `gfx ${graficos()}/${base.gfx} spr ${sprites()}/${base.spr}`);
    });

    // ---------- C7: piso e fuga aos 10% ----------
    await tentar('C7', () => {
      chefeRevelado(); s.ias.push(ia); prepJogador(); B.x = L.x + 150; B.y = L.y; fugas.length = 0; kos.length = 0; dicas.length = 0; terminouOnda = 0; cenarios.length = 0; const est0 = s.estatisticas.inimigos;
      B.vida = Math.min(B.vida, 0.4 * B.vidaMax);
      baixarPara(0.28); passo(130);   // fase 3 com a serpente viva
      const sf = B.projeteis.find((p) => p.serpenteFundo && p.vivo);
      // um aviso do chefe em curso quando o golpe enorme chega
      B.golpe = null; if (B.estado !== 'parado') B.mudar('parado'); B.invencivel = 0; B.olhar = -1; B.modos.recargas.clear(); B.z = 0; B.vz = 0; L.x = B.x - 40; L.y = B.y; golpesDoJogador.length = 0;
      B.usarGolpe('especial'); passo(10);
      const r = B.receberGolpe(L, { nome: 'golpe_enorme', dano: 999999, derruba: true, lanca: 300, empurrao: 20, evento: 'enorme' + Q });
      reg('C7 golpe enorme: a vida para em 10% (250) e o chefe não morre (sem lutador:ko)', r === true && B.vida === 250 && B.vivo && kos.length === 0, `r ${r} vida ${B.vida} vivo ${B.vivo} kos ${kos.length}`);
      passo(3);
      reg('C7 a fuga começa: invencível, dica "Nos veremos de novo, Sasuke-kun..." (2,5 s), aviso e golpe cancelados', B.invencivel > 1000 && dicas.some((d) => /Sasuke-kun/.test(d.texto || '') && d.segundos === 2.5) && !B.avisoGr && B.golpe == null && B.receberGolpe(L, { nome: 'x', dano: 50, derruba: true, evento: 'fx' + Q }) === false, `inv ${B.invencivel} golpe ${B.golpe?.nome}`);
      passo(40);
      reg('C7 afunda no chão (tira `fuga` ou sprite recortado/descendo) e nenhum dano chega ao jogador depois do golpe enorme', ((B.afundar ?? 0) > 0 || (B.animAtual === 'fuga' && B.estado === 'transicao')) && golpesDoJogador.length === 0, `afundar ${B.afundar} anim ${B.animAtual} hits ${golpesDoJogador.length}`);
      const gfxMeio = graficos();
      passo(60);
      reg('C7 fase:chefeFugiu { id: "orochimaru" } emitido exatamente uma vez e a fase conta o chefe como vencido', fugas.length === 1 && fugas[0].id === 'orochimaru' && B.fugiu === true, JSON.stringify(fugas));
      reg('C7 o chefe sai de cena (removido da fase) e a onda termina (terminarOnda chamado)', B.removido === true && !s.inimigos.includes(B) && terminouOnda > 0 && kos.length === 0, `removido ${B.removido} terminou ${terminouOnda}`);
      reg('C7 a fase soma +1 em estatisticas.inimigos (o evento vem antes de marcar fugiu)', s.estatisticas.inimigos === est0 + 1, `${est0} -> ${s.estatisticas.inimigos}`);
      passo(120);
      reg('C7 ~2 s depois: nenhuma serpente de fundo, aviso, Graphics ou sprite do chefe na cena e nada de dano', !!sf && !sf.vivo && !B.avisoGr && graficos() <= base.gfx + 3 && sprites() <= base.spr && !B.projeteis.length && golpesDoJogador.length === 0 && fugas.length === 1, `gfx ${graficos()}/${base.gfx} spr ${sprites()}/${base.spr} hits ${golpesDoJogador.length} fugas ${fugas.length}`);
      L.vida = L.vidaMax;
    });
    await tentar('C7b', () => {
      // execução e instakill também param em 10% e disparam a fuga (sem matar). A tabela padrão do chefe já resiste (`instakill: dano`); o teste a desliga
      // para provar o piso no caso em que a execução valeria (dano = vida inteira).
      chefeRevelado(); s.ias.push(ia); prepJogador(); B.x = L.x + 150; B.y = L.y; fugas.length = 0; kos.length = 0; B.vida = 0.2 * B.vidaMax; B.invencivel = 0;
      B.def = { ...B.def, resistencias: { ...(B.def.resistencias || {}), instakill: 'normal' } };
      const r = B.receberGolpe(L, { nome: 'executar', dano: 10, executa: { vidaMaxima: 0.5 }, derruba: true, evento: 'exe' + Q });
      passo(5);
      reg('C7b execução (executa: vidaMaxima 0,5) não mata o chefe: para em 10% e inicia a fuga', r === true && B.vida === 250 && B.vivo && !!ia.cerebro.fuga && kos.length === 0, `vida ${B.vida} fuga ${!!ia.cerebro.fuga}`);
      passo(90);
      reg('C7b e a fuga termina com um único fase:chefeFugiu', fugas.length === 1 && B.removido, `fugas ${fugas.length}`);
    });
    // veneno / dano contínuo também respeita o piso (clamp no ciclo do lutador)
    await tentar('C7c', () => {
      chefeRevelado(); s.ias.push(ia); fugas.length = 0; B.vida = 100;   // alguém (perigo/veneno) derrubou a vida direto
      passo(2);
      reg('C7c vida abaixo do piso (perigo/veneno) volta a 10% e dispara a fuga, sem morrer', B.vida >= 249.5 && B.vivo && !!ia.cerebro.fuga, `vida ${B.vida}`);
      passo(100);
      limparChefes();
    });

    // ---------- fim ----------
    limparChefes(); passo(5);
    reg('FIM nenhum Graphics nem sprite do chefe vazou no total', graficos() <= base.gfx + 3 && sprites() <= base.spr, `gfx ${graficos()}/${base.gfx} spr ${sprites()}/${base.spr}`);
    L.receberGolpe = recOrig;
    bus.off(EV.DICA, aoDica); bus.off(EV.CENARIO, aoCen); bus.off(EV.CHEFE_FUGIU, aoFuga); bus.off(EV.KO, aoKo);
    reg('FIM sem erros no console durante a bateria', erros.length === 0, erros.slice(0, 3).join(' | '));
  } catch (e) {
    reg('BATERIA', false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).join(' | '));
  } finally {
    if (s && terminarOriginal) s.terminarOnda = terminarOriginal;
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    restaurarSave();
  }
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
};
'testarOrochimaruChefe carregado';
