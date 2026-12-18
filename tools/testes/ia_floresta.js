// Teste do Lote 22 (IA da Floresta da Morte: fauna, ninjas comuns e elite) — docs/SPEC_ia_floresta.md §6.
// Uso: await fetch('/tools/testes/ia_floresta.js').then(r=>r.text()).then(eval); await testarIAFloresta()
// (dura ~1 min: rode em segundo plano — `window.__rR = null; testarIAFloresta().then(r => window.__rR = r)` — e leia window.__rR depois).
// Devolve { total, passaram, falhas, tudo, erros }. `testarIAFloresta(fase, ['C3'])` roda só os casos citados. Avança com game.step (não depende da aba visível). Cria cada inimigo como a fase cria
// (new Lutador(..., { equipe: 'inimigo' }) + new IAInimigo) com o Naruto parado; dano e interrupção sempre por receberGolpe real.
const fetchSync = (u) => { const x = new XMLHttpRequest(); x.open('GET', u, false); x.send(); return x.responseText; };   // eval do ia_grupo.js dentro da bateria
window.testarIAFloresta = async function (fase = 'floresta_da_morte', casos = null) {   // casos: ['C3', ...] roda só esses
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'ia_floresta');
  const restaurarSave = NCT.guardarSave();
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const g = NC.game; let t = performance.now(), Q = 0;
  const amostras = [];
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); Q++; for (const f of amostras) f(); } };
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => (casos && !casos.includes(nome) ? Promise.resolve() : Promise.resolve().then(fn)).catch((e) => reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).map((l) => l.trim().replace('http://localhost:8090', '')).join(' | ')));
  let terminarOriginal = null, s, L, ia, lista = [];
  try {
    const { Dados } = await import('/src/core/Dados.js');
    const { Lutador } = await import('/src/combat/Lutador.js');
    const { IAInimigo } = await import('/src/combat/IAInimigo.js');
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    const jogAntes = g.scene.getScene('Stage')?.jogadores?.[0];   // espera o jogador NOVO (rodar depois de outra bateria deixava o da cena anterior)
    g.scene.start('Stage', { faseId: fase, personagens: ['naruto'] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.jogadores[0] !== jogAntes && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; const k = s.controles[0].k;
    let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
    for (const a of Object.values(k)) a.isDown = false;
    terminarOriginal = s.terminarOnda; s.terminarOnda = () => {};   // a fase de teste não pode fechar sozinha
    s.ias.length = 0; for (const e of s.inimigos) e.destruir(); s.inimigos = []; passo(30); s.ondaAtiva = true;
    const graficos = () => s.children.list.filter((o) => o.type === 'Graphics' && o.active).length;
    const base = { gfx: graficos() };
    const log = [];   // golpes que chegaram no jogador (receberGolpe real)
    const recOrig = L.receberGolpe.bind(L);
    L.receberGolpe = (a, gg) => {
      const v0 = L.vida, c0 = L.chakra, dono = a.dono || a, vA0 = dono.vida, r = recOrig(a, gg);
      if (r && r !== 'kawarimi') log.push({ nome: gg.nome, dano: v0 - L.vida, Q, qa: a.quadros, ev: String(gg.evento), derruba: !!gg.derruba, r, vA0, vA1: dono.vida, ch0: c0, ch1: L.chakra, estado: L.estado });
      return r;
    };
    const X0c = () => s.cameras.main.scrollX + 320;   // centro da tela (640 px)
    const posJogador = () => { const cam = s.cameras.main.scrollX; L.x = cam + 220; L.y = Math.round((s.chao.yMin + s.chao.yMax) / 2); L.olhar = 1; };
    const prep = () => {
      posJogador(); L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 99999; L.golpe = null; L.z = 0; L.vz = 0;
      L.status.limpar(); L.status.imune.clear(); L.status.imuneControle = 0; if (L.estado !== 'parado') L.mudar('parado'); L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
      log.length = 0;
    };
    const limpar = () => { for (const e of lista) if (!e.removido) e.destruir(); lista = []; s.inimigos = s.inimigos.filter((e) => !e.removido); s.ias = []; amostras.length = 0; };
    // cria o inimigo como a fase cria; `dx` = deslocamento em x a partir do jogador; comIA = entra em s.ias
    const novo = (id, dx, comIA = true, dy = 0) => {
      const def = Dados.personagem(s, id);
      const E = new Lutador(s, def, { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: dx > 0 ? -1 : 1 });
      E.kawarimiRecarga = 99999;
      s.inimigos.push(E); const i = new IAInimigo(s, E); i.offY = 0; i.espera = 100; if (comIA) s.ias.push(i); lista.push(E);
      passo(2); return Object.assign(E, { _ia: i });
    };
    const ate = (fn, max = 600) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
    const dist = (E) => Math.abs(E.x - L.x), dY = (E) => Math.abs(E.y - L.y);
    const noGolpe = (E, nome) => E.estado === 'golpe' && E.golpe?.nome === nome;
    // anota o começo (transição para golpe `nome`) com a distância; devolve a lista viva
    const espiarInicios = (E, nome) => {
      const r = []; let antes = false;
      amostras.push(() => { const em = noGolpe(E, nome); if (em && !antes) r.push({ Q, dx: dist(E), dy: dY(E), x: E.x }); antes = em; });
      return r;
    };
    // `golpe.nome` em campo é o SLOT (ataque1, ataque2, jutsu, especial): o nome de exibição é sobrescrito em usarGolpe
    const eventos = (nome) => log.filter((l) => l.nome === nome);

    // ---------- 1. sanguessuga ----------
    await tentar('C1', () => {
      limpar(); prep();
      const E = novo('sanguessuga', 60); E.vida = 20;
      ate(() => eventos('ataque1').length >= 1, 900);
      const h = eventos('ataque1')[0];
      reg('C1 Sugar cura o atacante pelo dano causado (20 -> 20 + dano)', !!h && h.dano > 0 && h.vA1 - h.vA0 === Math.min(E.vidaMax - h.vA0, h.dano), h && `dano ${h.dano} vida ${h.vA0}->${h.vA1}`);
      reg('C1 Sugar tira ~6 de chakra do alvo', !!h && h.ch0 - h.ch1 >= 5, h && `${h.ch0}->${h.ch1}`);
      limpar(); prep();
      const F = novo('sanguessuga', 60); F.vida = F.vidaMax; log.length = 0;
      ate(() => eventos('ataque1').length >= 1, 900);
      reg('C1 a cura não passa da vida máxima', F.vida === F.vidaMax && F.vida <= F.vidaMax, `${F.vida}/${F.vidaMax}`);
      // morto não cura: golpe com drenaVida de um atacante sem vida
      const M = novo('sanguessuga', 400, false); M.vida = 0;
      const v0 = M.vida; L.receberGolpe(M, { nome: 'dreno_morto', dano: 5, drenaVida: 1, derruba: false, empurrao: 0, atordoamento: 0 });
      reg('C1 morto não cura (vida segue 0)', M.vida === v0 && v0 === 0, M.vida);
      limpar(); prep();
      const tres = [novo('sanguessuga', 70), novo('sanguessuga', -70), novo('sanguessuga', 90, true, 6)];
      let maxSim = 0; amostras.push(() => { const c = s.__iaCoord?.relogio ?? 0; maxSim = Math.max(maxSim, tres.filter((e) => e._ia.atacandoAte > c).length); });   // 'atacando' = a vez da coordenação (golpe + janela)
      passo(60 * 25);
      reg('C1 as sanguessugas atacam em bando (>= 2 ao mesmo tempo na vez da coordenação)', maxSim >= 2 && tres.every((e) => e._ia.cfg.maxAtacantes === 3 && e._ia.cfg.reacao === 600), `maxSim ${maxSim}`);
      // prova do bando: três sanguessugas coladas decidem no mesmo instante e as 3 golpeiam juntas; com o limite padrão (2) só 2 (ninja_nevoa)
      const bando = (id) => {
        limpar(); prep();
        const es = [-26, 26, -30].map((dx, k) => novo(id, dx, true, [-6, 0, 6][k]));
        for (const e of es) { e._ia.espera = 1e9; e._ia.cfg.chanceDefesa = 0; e._ia.cfg.chanceJutsu = 0; e._ia.alvoAtual = L; }
        for (const e of es) { e._ia.coord.ultimoAtaque.clear(); e._ia.decidir(L); }
        let mx = 0; for (let i = 0; i < 24; i++) { passo(1); mx = Math.max(mx, es.filter((e) => e.estado === 'golpe').length); }   // o combo do 2º/3º pode atrasar até ~16 quadros
        return mx;
      };
      const b3 = bando('sanguessuga'), b2 = bando('ninja_nevoa');
      reg('C1 as 3 sanguessugas golpeiam juntas (3 em golpe ao mesmo tempo); com o limite padrão (ninja_nevoa) só 2', b3 === 3 && b2 === 2, `sanguessuga ${b3} ninja_nevoa ${b2}`);
      // determinístico: com 2 atacando, a 3ª ainda pode começar (maxAtacantes 3); um inimigo comum (limite 2) não
      limpar(); prep(); const tres2 = [novo('sanguessuga', 70, false), novo('sanguessuga', -70, false), novo('sanguessuga', 90, false)];
      const [i1, i2, i3] = tres2.map((e) => e._ia), c = i1.coord; s.ias.push(i1, i2, i3);
      i1.alvoAtual = i2.alvoAtual = i3.alvoAtual = L; i1.atacandoAte = i2.atacandoAte = c.relogio + 500; c.ultimoAtaque.clear();
      const com3 = i3.podeComecarAtaque(L); i3.cfg.maxAtacantes = 2; const com2 = i3.podeComecarAtaque(L); i3.cfg.maxAtacantes = 3;
      reg('C1 com 2 atacando a 3ª sanguessuga pode atacar (limite 3); com limite 2 não', com3 === true && com2 === false, `${com3} ${com2}`);
    });

    // ---------- 2. aranha ----------
    await tentar('C2', () => {
      limpar(); prep();
      const E = novo('aranha_gigante', 170); const ini = espiarInicios(E, 'jutsu');
      ate(() => ini.length >= 1, 60 * 15);
      reg('C2 usa a teia de 90 a 200 px, alinhada', ini.length >= 1 && ini[0].dx >= 85 && ini[0].dx <= 205 && ini[0].dy <= 15, JSON.stringify(ini[0]));
      let proj = null; ate(() => (proj = E.projeteis.find((p) => p.forma === 'teia' && p.vivo)), 60);
      reg('C2 a teia é um projétil `teia` desenhado em código e é entidade do dono', !!proj && proj.entidade === true && !!proj.obj?.active, proj && `${proj.forma} entidade ${proj.entidade}`);
      ate(() => L.status.tem('amarrado'), 120);
      const am = L.status.ativos.get('amarrado');
      reg('C2 teia acertada: amarrado por 1,2 s', !!am && Math.abs(am.qMax / 60 - 1.2) < 0.05, am && am.qMax / 60);
      reg('C2 já amarrado: o status não reaplica', L.status.aplicar('amarrado', { duracao: 1.2 }) === false);
      // com o alvo preso, outra aranha não usa a teia
      limpar(); prep(); L.status.aplicar('amarrado', { duracao: 4 });
      const A1 = novo('aranha_gigante', 170), A2 = novo('aranha_gigante', -170); const i1 = espiarInicios(A1, 'jutsu'), i2 = espiarInicios(A2, 'jutsu');
      let menor = 999; amostras.push(() => { menor = Math.min(menor, dist(A1), dist(A2)); });
      passo(60 * 3);
      reg('C2 alvo preso: nenhuma aranha atira outra teia (vira dano normal)', i1.length === 0 && i2.length === 0, `${i1.length}/${i2.length}`);
      reg('C2 puneControle: com o alvo preso a aranha encosta (<= 50 px)', menor <= 50, `menor ${Math.round(menor)}`);
      // recarga de 7 s
      limpar(); prep();
      const R = novo('aranha_gigante', 150, false);
      const ok1 = R.usarGolpe('jutsu'); passo(2);
      passo(60 * 6); const aos6 = R.podeUsar('jutsu'); passo(60 * 1 + 10);
      const aos7 = R.podeUsar('jutsu');
      reg('C2 recarga de 7 s respeitada (bloqueada aos 6 s, livre aos ~7,2 s)', ok1 && aos6 === false && aos7 === true, `${ok1} ${aos6} ${aos7}`);
    });

    // ---------- 3. tigre ----------
    await tentar('C3', () => {
      limpar(); prep();
      const E = novo('tigre_selvagem', 300); const ini = espiarInicios(E, 'especial');
      let avisoVisto = false, avisoSome = false, avisoQ = -1;
      amostras.push(() => { if (noGolpe(E, 'especial')) { if (E.quadros > 4 && E.quadros < 22 && E.avisoGr) avisoVisto = true; if (E.quadros >= 26 && !E.avisoGr) avisoSome = true; } });
      ate(() => ini.length >= 1 && E.estado !== 'golpe', 60 * 25);
      reg('C3 bote só de 90 a 220 px, alinhado (<= 12)', ini.length >= 1 && ini.every((i) => i.dx >= 85 && i.dx <= 225 && i.dy <= 13), JSON.stringify(ini));
      reg('C3 o aviso existe durante o `inicio` e some depois', avisoVisto && avisoSome, `visto ${avisoVisto} some ${avisoSome}`);
      const bote = eventos('especial');
      reg('C3 sem dano antes do fim do `inicio` (24 quadros) e derruba', bote.length >= 1 ? bote.every((b) => b.qa >= 24) && bote[0].derruba && bote[0].dano > 0 : ini.length >= 1, `${bote.length} acertos qa ${bote.map((b) => Math.round(b.qa))}`);
      // não usa o bote de perto
      limpar(); prep(); passo(2);
      const P = novo('tigre_selvagem', 60); const iniP = espiarInicios(P, 'especial'); passo(60 * 5);
      reg('C3 de perto (< 90 px) não usa o bote', iniP.length === 0 || iniP.every((i) => i.dx >= 85), `${iniP.length} bote(s) ${iniP.map((i) => Math.round(i.dx))}`);
      // errou = 40 quadros vulneráveis (golpe dura mais que o acerto)
      // para o acerto: o jogador à frente (a 120 px); para o erro: o jogador fora do alcance do avanço (atrás)
      const acerta = (() => { limpar(); prep(); const T = novo('tigre_selvagem', 120, false); T.usarGolpe('especial'); let n = 0; while (T.estado === 'golpe' && n < 300) { passo(1); n++; } return { n, ok: eventos('especial').length > 0 }; })();
      const erro = (() => { limpar(); prep(); const T = novo('tigre_selvagem', 120, false); T.usarGolpe('especial'); passo(2); L.x -= 300; let n = 2; while (T.estado === 'golpe' && n < 300) { passo(1); n++; } return { n, ok: eventos('especial').length === 0 }; })();
      reg('C3 errar deixa o tigre ~40 quadros parado (golpe errado dura >= 68 e >= acerto + 15)', acerta.ok && erro.ok && erro.n >= 68 && erro.n - acerta.n >= 15, `acerto ${acerta.n} (${acerta.ok}) erro ${erro.n} (${erro.ok})`);
    });

    // ---------- 4. centopeia ----------
    await tentar('C4', () => {
      limpar(); prep();
      const E = novo('centopeia_gigante', 70);
      ate(() => L.status.tem('veneno'), 60 * 12);
      reg('C4 a mordida aplica veneno (1 stack)', L.status.tem('veneno') && L.status.ativos.get('veneno').stacks === 1, L.status.ativos.get('veneno')?.stacks);
      limpar(); prep();
      const F = novo('centopeia_gigante', 30, false); F.usarGolpe('ataque2'); passo(90);
      const en = eventos('ataque2');
      reg('C4 Enrolar: 3 acertos com eventos distintos, só o último derruba', en.length === 3 && new Set(en.map((e) => e.ev)).size === 3 && en.map((e) => e.derruba).join() === 'false,false,true', `${en.length} ${en.map((e) => e.derruba)} ${new Set(en.map((e) => e.ev)).size}`);
      limpar(); prep();
      const Z = novo('centopeia_gigante', 300); const ys = [];
      amostras.push(() => { if (dist(Z) > 115) ys.push(Z.y - L.y); });
      ate(() => dist(Z) < 60, 60 * 10);
      const faixa = ys.length ? Math.max(...ys) - Math.min(...ys) : 0; let trocas = 0; for (let i = 2; i < ys.length; i++) if (Math.sign(ys[i] - ys[i - 1]) !== Math.sign(ys[i - 1] - ys[i - 2]) && Math.abs(ys[i] - ys[i - 1]) > 0.01) trocas++;
      reg('C4 zigue-zague na profundidade ao se aproximar (faixa >= 10 px, >= 2 viradas)', faixa >= 10 && trocas >= 2, `faixa ${faixa.toFixed(1)} viradas ${trocas}`);
    });

    // ---------- 5. serpente gigante ----------
    await tentar('C5', () => {
      limpar(); prep();
      const E = novo('serpente_gigante', 150); const ini = espiarInicios(E, 'especial');
      ate(() => eventos('especial').length >= 1, 60 * 25);
      const b = eventos('especial')[0];
      reg('C5 bote de 50 a 130 px com veneno', !!b && ini[0].dx >= 45 && ini[0].dx <= 135 && L.status.tem('veneno') && b.dano > 0, b && `dist ${Math.round(ini[0].dx)} veneno ${L.status.tem('veneno')}`);
      limpar(); prep();
      const C = novo('serpente_gigante', 30, false); let amq = 0; amostras.push(() => { amq = Math.max(amq, L.status.ativos.get('amarrado')?.qMax ?? 0); }); C.usarGolpe('jutsu'); passo(110);
      const c3 = eventos('jutsu');
      reg('C5 Constrição: 3 acertos distintos e amarrado 1,5 s', c3.length === 3 && new Set(c3.map((e) => e.ev)).size === 3 && Math.abs(amq / 60 - 1.5) < 0.05, `${c3.length} amarrado ${amq / 60}`);
      limpar(); prep(); L.status.aplicar('amarrado', { duracao: 5 });
      const S = novo('serpente_gigante', 40); const iniC = espiarInicios(S, 'jutsu'); passo(60 * 3);
      reg('C5 alvo já preso: não usa a constrição', iniC.length === 0, iniC.length);
    });

    // ---------- 6. serpente colossal ----------
    await tentar('C6', () => {
      const varrer = (z) => {
        limpar(); prep(); const E = novo('serpente_colossal', 90, false); E.modos.recargas.clear(); let avisoOk = false;
        E.usarGolpe('especial'); let n = 0;
        while (E.estado === 'golpe' && n < 200) { if (z) { L.z = z; L.vz = 0; } passo(1); n++; if (E.quadros > 5 && E.quadros < 38 && E.avisoGr) avisoOk = true; }
        return { acertos: eventos('especial'), avisoOk };
      };
      const ar = varrer(70), chao = varrer(0);
      reg('C6 varredura não acerta o jogador no ar (z alto)', ar.acertos.length === 0 && ar.avisoOk, `${ar.acertos.length} aviso ${ar.avisoOk}`);
      reg('C6 varredura acerta no chão, só depois do aviso (>= 40 quadros), e derruba', chao.acertos.length === 1 && chao.acertos[0].qa >= 40 && chao.acertos[0].derruba, chao.acertos.map((a) => Math.round(a.qa)));
      const pancada = (foge) => {
        limpar(); prep(); const E = novo('serpente_colossal', 150, false); E.modos.recargas.clear();
        E.usarGolpe('jutsu'); passo(2); const fixo = { ...E.golpe.alvoFixo };
        if (foge) L.x += 90;
        let n = 0, avisoOk = false;
        while (E.estado === 'golpe' && n < 200) { passo(1); n++; if (E.quadros > 5 && E.quadros < 43 && E.avisoGr) avisoOk = true; }
        return { acertos: eventos('jutsu'), avisoOk, fixo };
      };
      const fica = pancada(false), foge = pancada(true);
      reg('C6 pancada cai no lugar marcado: parado leva (após o aviso, >= 45), sair do círculo escapa', fica.acertos.length === 1 && fica.acertos[0].qa >= 45 && fica.avisoOk && foge.acertos.length === 0, `fica ${fica.acertos.length} qa ${fica.acertos[0]?.qa} aviso ${fica.avisoOk} foge ${foge.acertos.length}`);
      // anti-interrupção 0.7 (passiva): ~30% dos golpes que não derrubam ainda interrompem
      limpar(); prep(); const A = novo('serpente_colossal', 120, false); passo(3);
      let intr = 0; const N = 400;
      for (let i = 0; i < N; i++) { A.mudar('parado'); A.invencivel = 0; A.vida = A.vidaMax; A.golpe = null; A.estado = 'parado'; A.receberGolpe(L, { nome: 'teste_interrupcao', dano: 1, derruba: false, empurrao: 0, atordoamento: 10, pausa: 0 }); if (A.estado === 'dano') intr++; }
      reg('C6 anti-interrupção 0,7 atua (passiva ligada; 15% a 45% interrompem de 400)', A.passivaOn === true && intr / N > 0.15 && intr / N < 0.45, `passivaOn ${A.passivaOn} interrompeu ${intr}/${N}`);
      // nunca mais de 2 ataques maiores
      limpar(); prep();
      const tres = [novo('serpente_colossal', 100), novo('serpente_colossal', -100, true, 8), novo('serpente_colossal', 160, true, -8)];
      for (const e of tres) e._ia.cfg.maxAtacantes = 3;
      let maxM = 0, comeco = 0; const contar = () => tres.filter((e) => e.vivo && e.estado === 'golpe' && e.golpe?.maior).length;
      let antes = 0; amostras.push(() => { const c = contar(); maxM = Math.max(maxM, c); if (c > antes) comeco++; antes = c; });
      passo(60 * 40);
      reg('C6 nunca mais de 2 ataques maiores ao mesmo tempo (amostrado a cada quadro)', maxM <= 2 && comeco >= 2, `max ${maxM} começos ${comeco}`);
      // determinístico: com 2 em curso a terceira não usa o repertório; depois usa
      limpar(); prep();
      const [a1, a2, a3] = [novo('serpente_colossal', 100, false), novo('serpente_colossal', 130, false, 8), novo('serpente_colossal', 110, true, -8)];
      a3._ia.cfg.repertorio = a3._ia.cfg.repertorio.map((i) => ({ ...i, chance: 1 }));
      a1.usarGolpe('especial'); a2.usarGolpe('jutsu'); passo(3);
      const alvoL = s.jogadores[0];
      const bloq = a3._ia.usarRepertorio(alvoL, alvoL.x - a3.x, alvoL.y - a3.y, true);
      ate(() => a1.estado !== 'golpe' || a2.estado !== 'golpe', 200);
      const livre = a3._ia.usarRepertorio(alvoL, alvoL.x - a3.x, alvoL.y - a3.y, true);
      reg('C6 contador: com 2 maiores em curso o terceiro não começa; liberado depois', bloq === false && livre === true, `${bloq} ${livre}`);
    });

    // ---------- 7. artilheiro ----------
    await tentar('C7', () => {
      limpar(); prep();
      const E = novo('chuva_artilheiro', 150, false); E.modos.recargas.clear(); E.usarGolpe('especial');
      let avisoOk = false, avisoSome = false; amostras.push(() => { if (E.estado === 'golpe') { if (E.quadros > 4 && E.quadros < 38 && E.avisoGr) avisoOk = true; if (E.quadros >= 42 && !E.avisoGr) avisoSome = true; } });
      ate(() => E.estado !== 'golpe', 200);
      const ch = eventos('especial');
      reg('C7 chuva de senbon: aviso existe e some; 3 acertos distintos só depois do aviso', avisoOk && avisoSome && ch.length === 3 && new Set(ch.map((c) => c.ev)).size === 3 && ch.every((c) => c.qa >= 39), `aviso ${avisoOk}/${avisoSome} ${ch.length} acertos qa ${ch.map((c) => Math.round(c.qa))}`);
      limpar(); prep();
      const F = novo('chuva_artilheiro', 150, false); F.usarGolpe('especial'); passo(1);
      L.x += 100; ate(() => F.estado !== 'golpe', 200);
      reg('C7 sair do círculo marcado escapa da chuva', eventos('especial').length === 0, eventos('especial').length);
      reg('C7 atirador: chuva_atirador 170 e chuva_artilheiro 190 de distância de tiro; combatente combo 2', novo('chuva_atirador', 200, false)._ia.cfg.distanciaTiro === 170 && E._ia.cfg.distanciaTiro === 190 && novo('chuva_combatente', 200, false)._ia.cfg.comboMax === 2);
    });

    // ---------- 8. ilusionista ----------
    await tentar('C8', () => {
      limpar(); prep();
      const E = novo('chuva_ilusionista', 120, false); E.modos.recargas.clear(); E.usarGolpe('especial');
      ate(() => E.clonesIl?.length === 2, 120);
      const cl = [...(E.clonesIl || [])];
      reg('C8 cria 2 clones, fora de scene.inimigos, no registro da cena', cl.length === 2 && s.clonesIl.size === 2 && s.inimigos.filter((e) => e.vivo).length === 1 && !s.inimigos.some((e) => cl.includes(e)), `${cl.length} registro ${s.clonesIl?.size}`);
      passo(60 * 4);
      reg('C8 clones andam e fingem atacar sem dano algum (nenhum acerto no jogador)', log.length === 0 && cl.every((c) => c.vivo), `${log.length} acertos`);
      // um acerto do jogador desfaz um clone (e só ele)
      const alvoC = E.clonesIl[0]; L.x = alvoC.x - 30; L.y = alvoC.y; L.olhar = 1; passo(1); L.usarGolpe('ataque1'); passo(30);
      reg('C8 o jogador acerta um clone: ele some com 1 golpe (sem combo nem chakra)', !alvoC.vivo && E.clonesIl.length <= 1 && L.combo === 0, `vivo ${alvoC.vivo} restam ${E.clonesIl.length} combo ${L.combo}`);
      // 8 s
      limpar(); prep();
      const F = novo('chuva_ilusionista', 120, false); F.usarGolpe('especial'); ate(() => F.clonesIl?.length === 2, 120); const n0 = Q;
      ate(() => !F.clonesIl.length, 60 * 10);
      const seg = (Q - n0) / 60;
      reg('C8 os clones somem em ~8 s', F.clonesIl.length === 0 && seg > 7 && seg < 9, seg);
      // máximo 2 vivos mesmo repetindo
      F.modos.recargas.clear(); F.mudar('parado'); F.usarGolpe('especial'); passo(40); F.modos.recargas.clear(); F.mudar('parado'); F.usarGolpe('especial'); passo(40);
      reg('C8 no máximo 2 clones vivos', F.clonesIl.length <= 2 && s.clonesIl.size <= 2, `${F.clonesIl.length}/${s.clonesIl.size}`);
      // a morte do dono
      limpar(); prep();
      const G = novo('chuva_ilusionista', 120, false); G.usarGolpe('especial'); ate(() => G.clonesIl?.length === 2, 120);
      G.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0 }); passo(5);   // a vida zerada já desfaz os clones
      reg('C8 os clones somem quando o ilusionista é derrotado', G.vida <= 0 && (G.clonesIl?.length ?? 0) === 0 && s.clonesIl.size === 0, `${G.clonesIl?.length} ${s.clonesIl.size}`);
      // a onda termina com clones vivos: nenhum clone entra na lista que a fase usa para contar a onda
      limpar(); prep();
      const H = novo('chuva_ilusionista', 120, false); H.usarGolpe('especial'); ate(() => H.clonesIl?.length === 2, 120);
      H.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0 }); ate(() => H.estado === 'ko', 200);
      const vivos = s.inimigos.filter((e) => e.vivo).length;
      reg('C8 a onda não espera os clones (inimigos vivos = 0)', vivos === 0, vivos);
    });

    // ---------- 9. armadilheiro ----------
    await tentar('C9', () => {
      limpar(); prep();
      // jogador no CENTRO da tela: o armadilheiro (faixa 80-220 px) fica longe das bordas nos dois lados. Perto da borda a IA NÃO recua (não sai da tela: `saindo` em IAInimigo),
      // o que dava `recua` = 0 em ~1 de cada 5 execuções (obtido [15,0,0]) quando ele rodeava no lado esquerdo, a ~25 px da margem. O sentido do teste não muda.
      L.x = X0c(); L.olhar = 1;
      const E = novo('grama_armadilheiro', 160); const ini = espiarInicios(E, 'especial');
      const vivas = () => E.projeteis.filter((p) => p.armadilha && p.vivo);
      let maxV = 0; amostras.push(() => { maxV = Math.max(maxV, vivas().length); });
      const rec = []; let nota = null;
      amostras.push(() => { if (ini.length && ini.length > rec.length) { nota = { d0: dist(E), max: dist(E), Q0: Q }; rec.push(nota); } if (nota && Q - nota.Q0 < 110) nota.max = Math.max(nota.max, dist(E)); });
      passo(60 * 35);
      reg('C9 a IA planta etiqueta(s) e nunca deixa mais de 2 vivas', ini.length >= 1 && maxV >= 1 && maxV <= 2, `plantou ${ini.length} máx vivas ${maxV}`);
      reg('C9 recua depois de plantar (>= 8 px a mais em metade das vezes)', rec.length >= 1 && rec.filter((r) => r.max - r.d0 >= 8).length >= Math.ceil(rec.length / 2), JSON.stringify(rec.map((r) => Math.round(r.max - r.d0))));
      // armadilha não acerta inimigos e é visível
      limpar(); prep();
      const T = novo('grama_armadilheiro', 160, false); T.modos.recargas.clear(); T.usarGolpe('especial'); ate(() => T.projeteis.some((p) => p.armadilha), 60);
      const trap = T.projeteis.find((p) => p.armadilha);
      const F = novo('sanguessuga', 0, false); F.x = trap.x; F.y = trap.y; const vF = F.vida;
      passo(40);
      reg('C9 a armadilha é visível e não acerta inimigos (sanguessuga em cima fica intacta)', !!trap.obj?.active && trap.vivo && F.vida === vF && F.vivo, `vivo ${trap.vivo} vida ${F.vida}/${vF}`);
      // explode no jogador
      L.x = trap.x; L.y = trap.y; ate(() => eventos('especial').length > 0, 40);
      const ex = eventos('especial')[0];
      reg('C9 explode no jogador (dano de área)', !!ex && ex.dano > 0 && !trap.vivo, ex && `dano ${ex.dano}`);
      // a armadilha some quando o armadilheiro morre
      limpar(); prep();
      const K = novo('grama_armadilheiro', 160, false); K.usarGolpe('especial'); ate(() => K.projeteis.some((p) => p.armadilha), 60);
      const trK = K.projeteis.find((p) => p.armadilha);
      K.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0 }); ate(() => K.estado === 'ko', 300); passo(2);
      reg('C9 a armadilha some quando o armadilheiro morre', !!trK && !trK.vivo && !K.projeteis.some((p) => p.vivo), trK && `vivo ${trK.vivo}`);
      // máximo 2 por dono, direto
      limpar(); prep();
      const U = novo('grama_armadilheiro', 160, false); let pico = 0;
      for (let i = 0; i < 3; i++) { U.modos.recargas.clear(); U.mudar('parado'); U.usarGolpe('especial'); ate(() => U.estado !== 'golpe', 80); pico = Math.max(pico, U.projeteis.filter((p) => p.armadilha && p.vivo).length); }
      reg('C9 a 3ª etiqueta faz a mais antiga sumir (máx 2)', pico === 2, pico);
    });

    // ---------- 10. elite ----------
    await tentar('C10', () => {
      limpar(); prep();
      const E = novo('grama_elite', 200, false); E.kawarimiRecarga = 0;
      let kaw = 0; const N = 300;
      for (let i = 0; i < N; i++) { E.kawarimiRecarga = 0; E.chakra = E.chakraMax; E.mudar('parado'); E.invencivel = 0; E.vida = E.vidaMax; E.x = L.x + 200; const r = E.receberGolpe(L, { nome: 'teste_kawarimi', dano: 1, derruba: false, empurrao: 0, atordoamento: 0, pausa: 0 }); if (r === 'kawarimi') kaw++; passo(1); }
      reg('C10 Kawarimi acontece com ~30% (18% a 42% de 300)', kaw / N > 0.18 && kaw / N < 0.42, `${kaw}/${N}`);
      reg('C10 chanceDefesa 0,25, reação 340, antiInterrupcao 0,3', E._ia.cfg.chanceDefesa === 0.25 && E._ia.cfg.reacao === 340 && E.passivaOn === true && E.defBase.passiva.antiInterrupcao === 0.3, JSON.stringify(E._ia.cfg).slice(0, 120));
      // combo até 3: conta os atacar() de cada decisão de perto
      const contagem = (id) => {
        limpar(); prep(); const C = novo(id, 28, false); const i = C._ia; i.espera = 1e9; C.kawarimiRecarga = 99999;
        i.cfg.chanceDefesa = 0; i.cfg.chanceJutsu = 0; i.cfg.repertorio = undefined;
        const h = {}; let n = 0; const orig = C.atacar.bind(C); C.atacar = (...a) => { n++; return orig(...a); };
        for (let r = 0; r < 60; r++) { n = 0; C.golpe = null; if (C.estado !== 'parado') C.mudar('parado'); L.x = C.x - 28; L.y = C.y; i.coord.ultimoAtaque.clear(); i.atacandoAte = 0; i.decidir(L); passo(75); h[n] = (h[n] || 0) + 1; }
        return h;
      };
      const h3 = contagem('grama_elite'), h2 = contagem('chuva_combatente');
      reg('C10 combo de perto vai até 3 golpes (elite) e nunca passa disso', h3[3] > 0 && !h3[4] && Object.keys(h3).every((k) => +k <= 3), JSON.stringify(h3));
      reg('C10 combatente (comboMax 2) nunca passa de 2', h2[2] > 0 && !h2[3] && Object.keys(h2).every((k) => +k <= 2), JSON.stringify(h2));
      limpar(); prep();
      const I = novo('grama_elite', 110, false); I.usarGolpe('especial'); ate(() => I.estado !== 'golpe', 200);
      const inv = eventos('especial');
      reg('C10 investida de kunai: 2 acertos distintos, o 2º derruba', inv.length === 2 && new Set(inv.map((x) => x.ev)).size === 2 && inv.map((x) => x.derruba).join() === 'false,true', `${inv.length} ${inv.map((x) => x.derruba)}`);
      limpar(); prep();
      const J = novo('grama_elite', 120); const iniJ = espiarInicios(J, 'especial'); ate(() => iniJ.length > 0, 60 * 12);
      reg('C10 a IA usa a investida a 60-160 px', iniJ.length > 0 && iniJ[0].dx >= 55 && iniJ[0].dx <= 165, iniJ[0] && Math.round(iniJ[0].dx));
    });

    // ---------- 11. sem repertório e limpeza ----------
    await tentar('C11', () => {
      limpar(); prep();
      const N = novo('ninja_renegado', 100);
      reg('C11 sem `repertorio` (ninja_renegado; o ninja_nevoa ganhou repertório em 2026-12-12): a IA segue o caminho antigo', N._ia.cfg.repertorio === undefined && N._ia.cfg.recuaApos === undefined && N._ia.cfg.zigue === undefined, JSON.stringify(Object.keys(N._ia.cfg)));
      // comportamento sem repertório: o testeGrupo de ia_grupo.js (coordenação) com ninjas sem repertório
      (0, eval)(fetchSync('/tools/testes/ia_grupo.js'));
      limpar(); prep();
      const gr = JSON.parse(window.testeGrupo(['ninja_nevoa', 'ninja_nevoa', 'ninja_nevoa'], 20));
      reg('C11 ia_grupo dentro da bateria: ataques > 0, no máximo 2 simultâneos, nenhum golpe igual no mesmo instante nem do mesmo lugar', gr.ataques > 3 && gr.maxSimultaneos <= 2 && gr.mesmoGolpeMesmoInstante === 0 && gr.mesmaPosicaoMesmoInstante === 0, JSON.stringify(gr).slice(0, 200));
      // relógio da coordenação 30 s à frente: IAs novas atacam normalmente (a partir da 2ª onda ninguém atacava)
      limpar(); prep(); s.__iaCoord = { ultimoAtaque: new Map(), golpePorTipo: new Map(), relogio: 30000 };
      const novos = [novo('ninja_nevoa', 70), novo('ninja_nevoa', -70, true, 8), novo('ninja_nevoa', 90, true, -8)]; let inicios = 0; const antesG = new Map();
      amostras.push(() => { for (const e of novos) { const em = e.estado === 'golpe'; if (em && !antesG.get(e)) inicios++; antesG.set(e, em); } });
      passo(60 * 15);
      reg('C11 coordenação 30000 ms à frente: 3 inimigos novos atacam normalmente (>= 5 ataques em 15 s)', inicios >= 5, `${inicios} ataques`);
      // limparCombate('troca') com teia, armadilhas, clones e avisos vivos
      limpar(); prep();
      const A = novo('aranha_gigante', 150, false); const T = novo('grama_armadilheiro', 200, false); const I = novo('chuva_ilusionista', 120, false); const C = novo('serpente_colossal', 100, false); const R = novo('chuva_artilheiro', 160, false);
      for (let i = 0; i < 2; i++) { T.modos.recargas.clear(); T.mudar('parado'); T.usarGolpe('especial'); ate(() => T.estado !== 'golpe', 80); }
      I.usarGolpe('especial'); ate(() => I.clonesIl?.length === 2, 120);
      C.usarGolpe('jutsu'); R.usarGolpe('especial'); passo(10);
      A.usarGolpe('jutsu'); ate(() => A.projeteis.some((p) => p.forma === 'teia'), 60);
      const antes = { teia: A.projeteis.length, traps: T.projeteis.filter((p) => p.armadilha).length, clones: I.clonesIl.length, avisoC: !!C.avisoGr, avisoR: !!R.avisoGr };
      let erro = null; let depois = null; try { for (const e of lista) e.limparCombate('troca'); depois = { teia: A.projeteis.filter((p) => p.vivo).length, traps: T.projeteis.filter((p) => p.vivo).length, clones: I.clonesIl.length + (s.clonesIl?.size || 0), avisoC: !!C.avisoGr, avisoR: !!R.avisoGr }; passo(3); } catch (e) { erro = e.message; }
      reg('C11 limparCombate("troca") com teia, armadilhas, clones e avisos vivos apaga tudo sem erro', !erro && !!depois && antes.teia === 1 && antes.traps === 2 && antes.clones === 2 && antes.avisoC && antes.avisoR
        && depois.teia === 0 && depois.traps === 0 && depois.clones === 0 && !depois.avisoC && !depois.avisoR, `${erro || ''} antes ${JSON.stringify(antes)} depois ${JSON.stringify(depois)}`);
      limpar(); prep(); passo(30);
      reg('C11 nada sobra na cena (Graphics ativos = base)', graficos() <= base.gfx + 1 && !(s.clonesIl?.size), `${graficos()} vs ${base.gfx}`);
      // a teia some quando o dono morre
      limpar(); prep();
      const D = novo('aranha_gigante', 150, false); D.usarGolpe('jutsu'); ate(() => D.projeteis.some((p) => p.forma === 'teia'), 60);
      D.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0 }); passo(2);
      reg('C11 a teia some quando a aranha morre', !D.projeteis.some((p) => p.vivo), D.projeteis.length);
    });
    // ---------- 12. contador ÚNICO de ataques maiores: colossal + Orochimaru na mesma cena ----------
    await tentar('C12', () => {
      if (!g.cache.json.exists('char:orochimaru')) g.cache.json.add('char:orochimaru', { id: 'orochimaru', herda: 'genin', nome: 'Orochimaru', nomeCurto: 'Orochimaru', cor: '#6a7a5a' });
      const chefe = (dx) => { const def = Dados.personagem(s, 'orochimaru'); const B = new Lutador(s, def, { x: L.x + dx, y: L.y, equipe: 'inimigo', chefe: true, olhar: -1 }); B.kawarimiRecarga = 99999; B.chakra = B.chakraMax; s.inimigos.push(B); const i = new IAInimigo(s, B); i.offY = 0; s.ias.push(i); lista.push(B); passo(2); return Object.assign(B, { _ia: i }); };
      limpar(); prep();
      const B = chefe(170); s.ias = s.ias.filter((x) => x !== B._ia);   // o chefe só faz o que o teste mandar
      const A = novo('serpente_colossal', 100, false), C = novo('serpente_colossal', 130, true, 8); s.ias.push(B._ia);
      C._ia.cfg.repertorio = C._ia.cfg.repertorio.map((i) => ({ ...i, chance: 1 }));
      B.usarGolpe('especial'); A.usarGolpe('especial'); passo(3);
      const alvoL = s.jogadores[0];
      const proprio = B._ia.cerebro.contarProprios(), total = B._ia.cerebro.contarMaiores();
      const bloq = C._ia.usarRepertorio(alvoL, alvoL.x - C.x, alvoL.y - C.y, true);
      reg('C12 chefe em ataque maior + colossal em ataque maior = 2; um 2º colossal não começa o seu', proprio === 1 && total === 2 && bloq === false, `proprio ${proprio} total ${total} bloq ${bloq}`);
      // amostragem: chefe (cérebro) + 2 colossais com IA por 40 s
      limpar(); prep();
      const B2 = chefe(200), K1 = novo('serpente_colossal', 100, true, 8), K2 = novo('serpente_colossal', -100, true, -8);
      for (const e of [K1, K2]) e._ia.cfg.maxAtacantes = 3;
      let maxT = 0, vistos = 0; amostras.push(() => { const n = [K1, K2].filter((e) => e.vivo && e.estado === 'golpe' && e.golpe?.maior).length + B2._ia.cerebro.contarProprios(); maxT = Math.max(maxT, n); if (n >= 1) vistos++; });
      passo(60 * 40);
      reg('C12 nunca mais de 2 ataques maiores somando fauna e chefe (amostrado a cada quadro, 40 s)', maxT <= 2 && vistos > 30, `máx ${maxT} quadros com maior ${vistos}`);
    });
    limpar();
  } catch (e) {
    reg('EXECUÇÃO', false, e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' | '));
  } finally {
    try { amostras.length = 0; if (s && terminarOriginal) s.terminarOnda = terminarOriginal; } catch (e) { /* ok */ }
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    try { restaurarSave(); } catch (e) { /* ok */ }
  }
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
};
'testarIAFloresta() pronto';
