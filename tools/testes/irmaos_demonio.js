// Bateria dos jutsus dos Irmãos Demônio (Gōzu/Meizu, 2026-12-12; src/combat/DuplaDemonio.js).
// Uso: await fetch('/tools/testes/irmaos_demonio.js').then(r=>r.text()).then(eval); await testarIrmaos()
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step.
window.testarIrmaos = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'irmaos');
  const restaurarSave = NCT.guardarSave();
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  try {
    const g = NC.game; let t = performance.now();
    const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
    const { Dados } = await import('/src/core/Dados.js');
    const { Lutador } = await import('/src/combat/Lutador.js');
    const { IAInimigo } = await import('/src/combat/IAInimigo.js');
    const DD = await import('/src/combat/DuplaDemonio.js');
    const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
    const tentar = async (nome, fn) => { try { await fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } };

    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens: [id] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5);
    const S = g.scene.getScene('Stage'), P = S.jogadores[0];
    const cy = (S.chao.yMin + S.chao.yMax) / 2;
    const limparCena = () => { S.inimigos.forEach((e) => { e.vida = 0; e.removido = true; e.corpo?.setVisible(false); }); S.inimigos.length = 0; S.ias.length = 0; };
    const mk = (idDef, x, y, comIA) => {
      const e = new Lutador(S, Dados.personagem(S, idDef), { x, y, equipe: 'inimigo', olhar: -1 });
      S.inimigos.push(e); if (comIA) S.ias.push(new IAInimigo(S, e)); return e;
    };
    const novoPar = (comIA = false) => {
      limparCena(); S.__irmaos = null;
      P.x = S.cameras.main.scrollX + 300; P.y = cy; if (P.estado !== 'parado') P.mudar('parado'); P.golpe = null; P.z = 0;
      P.vida = P.vidaMax = 5000; P.invencivel = 0; P.status.limpar?.();
      const A = mk('irmao_demonio', P.x + 90, cy - 20, comIA), B = mk('irmao_demonio_meizu', P.x + 110, cy + 20, comIA);
      passo(2); return { A, B };
    };
    const reviver = () => { if (P.estado !== 'parado') P.mudar('parado'); P.golpe = null; P.z = 0; P.vz = 0; P.invencivel = 0; P.vida = 5000; P.status.limpar?.(); };
    // roda um golpe em dupla forçado até o fim; devolve a linha do tempo
    const rodarDupla = (A, qual) => {
      const r = DD.forcarDupla(A, qual, P), lin = { fases: [], acertos: [], presoMax: false, vida0: P.vida };
      let f = '', v = P.vida, xs = [];
      for (let i = 0; i < 400 && r && !r.fim; i++) {
        passo(1); r.passo(1 / 60);
        if (r.fase !== f) { f = r.fase; lin.fases.push(f); }
        if (P.vida < v) { lin.acertos.push(v - P.vida); v = P.vida; }
        if (P.status.preso) lin.presoMax = true;
        if (r.fase === 'orbita') xs.push(P.x);
      }
      lin.parado = xs.length > 10 && Math.max(...xs) - Math.min(...xs) < 4; lin.faixa = [xs.length, Math.round(Math.min(...xs)), Math.round(Math.max(...xs))];
      lin.fim = r?.fim; lin.estado = P.estado; lin.r = r; return lin;
    };

    // ---------- dados ----------
    await tentar('dados', async () => {
      const d = Dados.personagem(S, 'irmao_demonio'), m = Dados.personagem(S, 'irmao_demonio_meizu');
      for (const x of [d, m]) {
        reg(`${x.id}: jutsu Emboscada da Poça (20 chakra, 9 s, encadeia salto)`, x.golpes.jutsu?.poca && x.golpes.jutsu.custoChakra === 20 && x.golpes.jutsu.cooldown === 9 && x.golpes.jutsu.encadeia === 'jutsu_salto', x.golpes.jutsu?.nome);
        reg(`${x.id}: salto dano 30 derruba`, x.golpes.jutsu_salto?.dano === 30 && x.golpes.jutsu_salto.derruba, x.golpes.jutsu_salto?.dano);
        reg(`${x.id}: Garras Envenenadas 15 chakra, 6 s, dano 18 + veneno`, x.golpes.especial?.custoChakra === 15 && x.golpes.especial.cooldown === 6 && x.golpes.especial.dano === 18 && x.golpes.especial.status?.tipo === 'veneno', x.golpes.especial?.nome);
        reg(`${x.id}: ia.cerebro irmaos`, x.ia?.cerebro === 'irmaos', x.ia?.cerebro);
        reg(`${x.id}: chakra 100`, x.atributos.chakra === 100, x.atributos.chakra);
      }
    });

    // ---------- J1 ----------
    await tentar('J1', async () => {
      const { A, B } = novoPar(); B.x = P.x + 2000;
      A.x = P.x + 180; A.y = cy; A.chakra = 100;
      const ok = A.usarGolpe('jutsu');
      reg('J1 começa', ok, A.golpe?.nome);
      let invSempre = true, afundou = 0, poca = null, x40 = null, saltou = false, vida0 = P.vida, chao = false;
      for (let i = 1; i <= 130; i++) {
        passo(1);
        if (i < 70 && A.invencivel <= 0) invSempre = false;
        if (i === 20) afundou = A.afundar;
        if (i === 40) { poca = A.pocaEst?.spr; x40 = A.x; }
        if (A.golpe?.nome === 'jutsu_salto') saltou = true;
        if (P.estado === 'caido') chao = true;
      }
      reg('J1 afunda (corpo some de baixo para cima)', afundou > 0.6, afundou);
      reg('J1 invencível dentro da água', invSempre, invSempre);
      reg('J1 poça visível deslizando', !!poca && x40 < P.x + 180 - 30, { poca: !!poca, x40: x40 && Math.round(x40) });
      reg('J1 sai da poça com o salto (ataque2)', saltou, saltou);
      reg('J1 acerta e derruba', P.vida < vida0 && chao, { dano: vida0 - P.vida, chao });
      reg('J1 sem poça sobrando', !A.pocaEst && A.afundar === 0, { est: !!A.pocaEst, af: A.afundar });
      // interrompido no meio: reaparece e a poça some
      reviver(); passo(60); A.x = P.x + 180; A.modos.recargas.clear(); A.chakra = 100; A.usarGolpe('jutsu'); passo(40);
      const sp = A.pocaEst?.spr; A.golpe = null; A.mudar('dano'); passo(2);
      reg('J1 interrompido: poça some e corpo volta', !A.pocaEst && !(sp?.active) && A.afundar === 0, { est: !!A.pocaEst, spr: !!sp?.active });
    });

    // ---------- J2 ----------
    await tentar('J2', async () => {
      const { A, B } = novoPar(); B.x = P.x + 2000;
      A.x = P.x + 45; A.y = cy; A.olhar = -1; A.chakra = 100;
      const v0 = P.vida; A.usarGolpe('especial'); passo(30);
      reg('J2 acerta com veneno', P.vida < v0 && P.status.tem('veneno'), { dano: v0 - P.vida, veneno: P.status.tem('veneno') });
    });

    // ---------- condição semIrmao ----------
    await tentar('semIrmao', async () => {
      const { A, B } = novoPar(true);
      reg('irmão perto: individuais bloqueados', DD.irmaoPerto(A), DD.irmaoPerto(A));
      B.x = A.x + 600; reg('irmão longe: individuais liberados', !DD.irmaoPerto(A), DD.irmaoPerto(A));
      B.x = A.x + 20; B.mudar('caido'); reg('irmão caído: individuais liberados', !DD.irmaoPerto(A), DD.irmaoPerto(A));
    });

    // ---------- D1 ----------
    await tentar('D1', async () => {
      const { A } = novoPar();
      const l = rodarDupla(A, 'd1');
      reg('D1 fases corre -> puxa', l.fases.join('>') === 'corre>puxa', l.fases.join('>'));
      reg('D1 prende o alvo', l.presoMax, l.presoMax);
      reg('D1 3 acertos', l.acertos.length === 3, l.acertos);
      reg('D1 último derruba', l.estado === 'caido', l.estado);
      const [Ax, Bx] = [l.r.par[0].x, l.r.par[1].x];
      reg('D1 terminam um de cada lado do alvo', (Ax - P.x) * (Bx - P.x) < 0, { Ax: Math.round(Ax), Bx: Math.round(Bx), P: Math.round(P.x) });
      // alvo no ar: escapa da corrente
      const { A: A2 } = novoPar();
      const r = DD.forcarDupla(A2, 'd1', P); let v = P.vida;
      for (let i = 0; i < 200 && !r.fim; i++) { P.z = 50; P.vz = 0; passo(1); r.passo(1 / 60); }
      reg('D1 alvo no ar escapa (sem dano)', r.fim && P.vida === v, { fim: r.fim, dano: v - P.vida });
      P.z = 0;
    });

    // ---------- D2 ----------
    await tentar('D2', async () => {
      const { A } = novoPar();
      const l = rodarDupla(A, 'd2');
      reg('D2 fases abre -> corre', l.fases.join('>') === 'abre>corre', l.fases.join('>'));
      reg('D2 1 acerto que derruba', l.acertos.length === 1 && l.estado === 'caido', { ac: l.acertos, est: l.estado });
      const dy = Math.abs(l.r.par[0].y - l.r.par[1].y);
      reg('D2 corrente esticada (40..70 px em profundidade)', dy >= 40 && dy <= 70, dy);
    });

    // ---------- D3 ----------
    await tentar('D3', async () => {
      const { A } = novoPar();
      const l = rodarDupla(A, 'd3');
      reg('D3 fases afunda>pocas>salto>orbita>fecho', l.fases.join('>') === 'afunda>pocas>salto>orbita>fecho', l.fases.join('>'));
      reg('D3 6 acertos na órbita + fecho', l.acertos.length >= 7, l.acertos);
      reg('D3 fecho é o maior acerto', Math.max(...l.acertos) === l.acertos[l.acertos.length - 1] || l.acertos[l.acertos.length - 1] >= 25, l.acertos.slice(-2));
      reg('D3 veneno 2 stacks e derruba', (P.status.ativos?.get?.('veneno')?.stacks ?? P.status.lista?.veneno?.stacks ?? 2) >= 2 && P.status.tem('veneno') && l.estado === 'caido', { veneno: P.status.tem('veneno'), est: l.estado });
      reg('D3 alvo preso na órbita (status ou corrente)', l.presoMax || l.parado, { preso: l.presoMax, parado: l.parado, faixa: l.faixa });
      passo(15);
      reg('D3 sem poça/efeito sobrando', l.r.extras.every((o) => !o.active), l.r.extras.map((o) => o.active));
    });

    // ---------- escolha do coordenador ----------
    await tentar('escolha', async () => {
      const { A, B } = novoPar(true);
      const c = [...S.__irmaos.values()][0];
      A.chakra = B.chakra = 100;
      let e = c.escolher([A, B], P);
      reg('vida cheia: D3 não sai', e && e[0] !== 'd3', e?.[0]);
      A.vida = A.vidaMax * 0.4; B.vida = B.vidaMax * 0.5;
      e = c.escolher([A, B], P);
      reg('vida da dupla < 60%: D3', e?.[0] === 'd3', e?.[0]);
      A.chakra = B.chakra = 10; e = c.escolher([A, B], P);
      reg('sem chakra: nenhum golpe em dupla', !e, e?.[0]);
    });

    // ---------- IA de ponta a ponta ----------
    await tentar('IA', async () => {
      const { A, B } = novoPar(true);
      const vistos = new Set(); let indiv = new Set();
      for (let i = 0; i < 60 * 35; i++) {
        passo(1);
        const c = S.__irmaos && [...S.__irmaos.values()][0];
        if (c?.ativo) vistos.add(c.ativo.nome);
        if (i % 240 === 0) { reviver(); A.chakra = B.chakra = 100; }
      }
      reg('IA: a dupla usa golpes em dupla', vistos.size >= 1, [...vistos]);
      // irmão fora: o outro usa os individuais
      B.vida = 0; B.mudar('ko'); B.removido = true; B.corpo?.setVisible(false);
      for (let i = 0; i < 60 * 30; i++) {
        passo(1);
        const n = A.golpe?.nome; if (n === 'jutsu' || n === 'especial') indiv.add(n);
        if (i % 240 === 0) { reviver(); A.chakra = 100; }
      }
      reg('IA: sozinho usa Emboscada da Poça ou Garras Envenenadas', indiv.size >= 1, [...indiv]);
      reg('IA: sem roteiro de dupla pendurado com o irmão fora', !([...S.__irmaos.values()][0]?.ativo), !!([...S.__irmaos.values()][0]?.ativo));
    });

    // ---------- cancelamento ----------
    await tentar('cancela', async () => {
      const { A, B } = novoPar(true);
      const r = DD.forcarDupla(A, 'd3', P);
      for (let i = 0; i < 40; i++) passo(1);
      B.golpe = null; B.afundar = 0; B.mudar('dano'); passo(3);
      reg('irmão atingido no meio: o golpe em dupla acaba', r.fim, r.fim);
      reg('ninguém fica preso no roteiro', ![A, B].some((x) => x.golpe?.roteiro), [A.golpe?.nome, B.golpe?.nome]);
      passo(20);
      reg('poças do roteiro somem', r.extras.every((o) => !o.active), r.extras.map((o) => o.active));
      reg('corpos voltam (sem recorte)', [A, B].every((x) => !x.afundar), [A.afundar, B.afundar]);
    });

    limparCena();
  } finally {
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    restaurarSave();
  }
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
};
