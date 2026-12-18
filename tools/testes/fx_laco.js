// Laço das folhas de efeito por chamada (2026-12-08, bug do Gaara relatado pela Frente 1): a mesma folha usada como projétil em laço
// (Rajada de Areia, fx:areia_onda) e como efeito de uma vez (fxGolpe da Investida/Ryūsa) não pode herdar o laço de quem criou a anim primeiro.
// Uso: await fetch('/tools/testes/fx_laco.js').then(r=>r.text()).then(eval); await testarFxLaco()
window.testarFxLaco = async function (fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'fx_laco');
  const restaurarSave = NCT.guardarSave();
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  const { tocarFx } = await import('/src/combat/efeitos.js');
  try {
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens: ['gaara'] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5);
    const s = g.scene.getScene('Stage'), L = s.jogadores[0], C = s.controles[0];
    let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { C.k.direita.isDown = true; passo(1); m0++; }
    C.k.direita.isDown = false; s.ias.length = 0; passo(30);
    const raj = L.def.golpes.jutsu.projetil.sprite;   // Gaara v2: fx:areia_rajada (antes a Rajada usava fx:areia_onda, a mesma folha da Ryūsa)
    const ondas = () => s.children.list.filter((o) => o.active && [raj, 'fx:areia_onda', 'fx:areia_surfe'].includes(o.texture?.key));
    const prep = () => {
      L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
      if (L.estado !== 'parado') L.mudar('parado'); L.golpe = null; passo(20);
      L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.z = 0; L.modos?.recargas?.clear();
    };
    const tem = s.textures.exists('fx:areia_onda') && s.textures.exists(raj);

    tentar('ordem Rajada → efeitos', () => {
      prep(); const usou = L.usarGolpe('jutsu');
      let pj = null; for (let q = 0; q < 90 && !pj; q++) { passo(1); pj = L.projeteis.find((p) => p.vivo && p.folha === raj); }
      reg('Rajada: o projétil (' + raj + ') toca em laço', !tem || pj?.obj?.anims?.repeat === -1, [pj?.obj?.anims?.repeat, usou, L.estado, L.golpe?.nome]);
      prep(); passo(120);
      for (const nome of ['sequencia_pulo', 'sequencia_baixo_pulo']) { prep(); L.usarGolpe(nome); passo(200); }
      prep(); passo(120);
      reg('Depois da Rajada, as ondas da Investida/Ryūsa somem (nenhuma fica presa no chão)', ondas().length === 0, ondas().map((o) => o.anims?.repeat));
    });

    tentar('ordem efeito → Rajada', () => {
      const f = tocarFx(s, raj, L.x, L.y, { ancora: 'base', laco: false });
      reg('Efeito de uma vez: repeat 0', !tem || f?.anims?.repeat === 0, f?.anims?.repeat);
      passo(120);
      reg('Efeito de uma vez some no fim', !tem || !f?.active, f?.active);
      prep(); L.usarGolpe('jutsu');
      let pj = null; for (let q = 0; q < 90 && !pj; q++) { passo(1); pj = L.projeteis.find((p) => p.vivo && p.folha === raj); }
      reg('Rajada depois do efeito: o projétil continua em laço', !tem || pj?.obj?.anims?.repeat === -1, pj?.obj?.anims?.repeat);
      const e = tocarFx(s, 'fx:areia_onda', L.x, L.y, { laco: true });
      reg('Efeito pedido em laço repete mesmo com a anim criada sem laço', !tem || e?.anims?.repeat === -1, e?.anims?.repeat);
      e?.destroy(); prep();
    });

    // Gaara v2 (2026-12-08): ganchos novos, testados com a folha fx:areia_onda no lugar das folhas que ainda vão chegar
    tentar('fxGolpe em laço some quando o golpe acaba', () => {
      prep(); const gb = L.def.golpes.bote, fxOrig = gb.fxGolpe;
      gb.fxGolpe = [{ chave: 'fx:areia_onda', quadro: 2, x: 10, laco: true, chao: true }];
      try {
        const antes = new Set(ondas()); L.usarGolpe('bote'); passo(6);
        const nova = ondas().find((o) => !antes.has(o));
        reg('fxGolpe laço: toca em laço enquanto o golpe dura', !tem || nova?.anims?.repeat === -1, nova?.anims?.repeat);
        passo(90);
        reg('fxGolpe laço: some depois do golpe', !tem || !nova?.active, [nova?.active, L.estado]);
      } finally { gb.fxGolpe = fxOrig; }
      prep();
    });
    tentar('fxVitoria', () => {
      prep(); const v0 = L.def.fxVitoria; L.def.fxVitoria = { chave: 'fx:areia_onda' };
      try {
        L.mudar('vitoria'); passo(10);
        reg('Vitória: folha em laço nos pés', !tem || (L.fxVitoria?.active && L.fxVitoria.anims.repeat === -1), [L.fxVitoria?.active, L.fxVitoria?.anims?.repeat]);
        const f = L.fxVitoria; L.mudar('parado'); passo(2);
        reg('Vitória: folha some ao sair da pose', !f?.active && !L.fxVitoria, f?.active);
      } finally { L.def.fxVitoria = v0; }
      L.def.fxVitoria = v0; prep();
      L.mudar('vitoria'); passo(5);
      reg('Vitória com folha que ainda não existe: sem erro', L.estado === 'vitoria', [L.estado, s.textures.exists(v0?.chave)]);
      prep();
    });
    tentar('aviso em folha', () => {
      const g2 = L.def.golpes.sequencia_baixo_pulo, a0 = g2.aviso.fx;
      prep(); g2.aviso.fx = 'fx:nao_existe'; L.usarGolpe('sequencia_baixo_pulo'); passo(4);
      reg('Aviso: sem a folha cai na cor', !L.avisoFx && !!L.avisoGr, [!!L.avisoFx, !!L.avisoGr]);
      passo(200); prep();
      g2.aviso.fx = 'fx:areia_onda';
      try {
        L.usarGolpe('sequencia_baixo_pulo'); passo(4);
        const af = L.avisoFx;
        reg('Aviso: com a folha toca ela em laço (sem cor)', !tem || (af?.active && af.anims.repeat === -1 && !L.avisoGr), [af?.active, af?.anims?.repeat, !!L.avisoGr]);
        passo(200);
        reg('Aviso: folha some no fim do aviso', !af?.active && !L.avisoFx, af?.active);
      } finally { g2.aviso.fx = a0; }
      prep();
    });

    // Gaara v2 (2026-12-08): o acerto cai no quadro de pico da folha
    const quadroNoAcerto = (golpe, chave, n = 1) => {
      prep(); passo(300);
      const vivos = s.inimigos.filter((e) => e.vivo).slice(0, 2);
      vivos.forEach((a, i) => { a.x = L.x + 90 + i * 40; a.y = L.y; a.vida = a.vidaMax = 99999; a.invencivel = 0; if (a.estado !== 'parado') a.mudar('parado'); });
      s.ias.length = 0; L.olhar = 1; L.usarGolpe(golpe);
      const a = vivos[0]; let v = a.vida, k = 0, q = null;
      for (let t = 0; t < 80 && q == null; t++) {
        passo(1);
        if (a.vida < v) { v = a.vida; if (++k === n) { const f = s.children.list.filter((o) => o.active && o.texture?.key === chave); q = f.map((o) => o.frame.name); } }
      }
      return q;
    };
    tentar('sincronia', () => {
      const so = quadroNoAcerto('sequencia_cima_pulo', 'fx:areia_funeral', 2);
      reg('Sōsō: a 2ª pancada cai na explosão do funeral (quadro 4±1)', !!so?.length && so.every((f) => f >= 3 && f <= 5), so);
      const ry = quadroNoAcerto('sequencia_baixo_pulo', 'fx:areia_onda', 1);
      reg('Ryūsa: 1º acerto com a onda alta (quadro 3–5)', !!ry?.length && ry.some((f) => f >= 3 && f <= 5), ry);
      const br = quadroNoAcerto('sequencia', 'fx:areia_mao', 1);
      reg('Braço: 1º acerto com a mão fechando (quadro 3–5)', !!br?.length && br.every((f) => f >= 3 && f <= 5), br);
      const pi = quadroNoAcerto('sequencia_cima', 'fx:areia_pilar', 1);
      reg('Pilar: acerto no pico do pilar (quadro 4–5)', !!pi?.length && pi.every((f) => f >= 4 && f <= 5), pi);
      { // Pilar (2026-12-08, usuário marcou "ajustar"): o alvo sobe reto (quedaReta, sem empurrão) e a coluna segura o pico [4,5] enquanto ele sobe
        prep(); passo(300);
        const a = s.inimigos.find((e) => e.vivo); a.x = L.x + 90; a.y = L.y; a.vida = a.vidaMax = 99999; a.invencivel = 0; if (a.estado !== 'parado') a.mudar('parado');
        s.ias.length = 0; L.olhar = 1; L.usarGolpe('sequencia_cima'); passo(6);
        reg('Pilar: aviso em folha (areia girando no chão)', !!L.avisoFx?.active && L.avisoFx.texture.key === 'fx:areia_aviso', L.avisoFx?.texture?.key);
        let v = a.vida, x0 = null, zMax = 0, q = 0;
        for (; q < 120 && x0 == null; q++) { passo(1); if (a.vida < v) x0 = a.x; }
        const pil = () => s.children.list.find((o) => o.active && o.texture?.key === 'fx:areia_pilar');
        const quadros = []; for (let k = 0; k < 10; k++) { passo(1); zMax = Math.max(zMax, a.z); quadros.push(pil()?.frame.name); }
        reg('Pilar: a coluna segura o pico [4,5] por ~10 tiques depois do acerto', quadros.every((f) => f === 4 || f === 5), quadros);
        for (let k = 0; k < 90 && (a.z > 0 || a.estado === 'caido' && !a.noChao); k++) { passo(1); zMax = Math.max(zMax, a.z); }
        reg('Pilar: o alvo sobe reto (> 80 px) e cai quase no mesmo lugar (< 12 px)', zMax > 80 && Math.abs(a.x - x0) < 12, [Math.round(zMax), Math.round(a.x - x0)]);
        prep();
      }
      prep();
    });

    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    const falhas = tudo.filter((x) => !x.ok);
    return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros, folha: tem };
  } finally { restaurarSave(); }
};
