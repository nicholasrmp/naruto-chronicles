// Pedidos do artefato do Rock Lee (Frente 1, 2026-12-08): "o Lee NÃO usa chakra → nenhum efeito azul nele".
// Rastros próprios (mapa `rastros`), rastro atrás do corpo, Chute voador que acerta, Daisenpū sem anel azul nem faísca, folhas em laço,
// riscos de velocidade, Omote Renge carregando o alvo (`carrega`) com faixas e cratera, poeira na carga (`fxCarga`) e bloqueio sem arco azul.
// As folhas fx:lee_* ainda não existem: o teste cria cópias provisórias (de folhas que já existem) e as apaga no fim.
// Uso: await fetch('/tools/testes/lee_pedidos.js').then(r=>r.text()).then(eval); await testarLeePedidos()
window.testarLeePedidos = async function (fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('rock_lee', 'lee_pedidos');
  const restaurarSave = NCT.guardarSave();
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  let s = null; const falsas = [];
  try {
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens: ['rock_lee'] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5);
    s = g.scene.getScene('Stage'); const L = s.jogadores[0], C = s.controles[0];
    let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { C.k.direita.isDown = true; passo(1); m0++; }
    C.k.direita.isDown = false; s.ias.length = 0; passo(30);
    const prep = () => {
      L.projeteis?.forEach((p) => p.destruir?.());
      if (L.estado !== 'parado') L.mudar('parado'); L.golpe = null; L.z = 0; L.vz = 0; passo(12);
      L.vida = L.vidaMax = 99999; L.invencivel = 0; L.chakra = L.chakraMax; L.modos?.recargas?.clear(); s.ias.length = 0; L.olhar = 1;
      const [lo, hi] = L.limitesX(); L.x = Math.min(hi - 200, Math.max(lo + 60, L.x));
    };
    const vivos = () => s.inimigos.filter((e) => e.vivo);
    const poe = (a, dx, dy = 0) => {
      a.carregadoPor = null; if (a.estado !== 'parado') a.mudar('parado');
      a.x = L.x + dx; a.y = L.y + dy; a.z = 0; a.vz = 0; a.vida = a.vidaMax = 99999; a.invencivel = 0;
    };
    const longe = () => vivos().forEach((a, i) => poe(a, 400 + i * 40));
    // espião: toda folha fx: criada (chave e o sprite)
    const criados = [], orig = s.add.sprite;
    s.add.sprite = function (x, y, k, ...r) { const o = orig.call(this, x, y, k, ...r); if (String(k).startsWith('fx:')) criados.push([k, o]); return o; };
    const desde = (n) => criados.slice(n);
    const chaves = (n) => [...new Set(desde(n).map(([k]) => k))];
    const azuis = ['fx:rastro_soco', 'fx:rastro_chute', 'fx:rastro_giro', 'fx:rastro_subida', 'fx:chakra_pes', 'fx:bloqueio'];

    tentar('sem as folhas do Lee: nada azul', () => {
      for (const nome of ['ataque1', 'ataque2', 'ataque3', 'ataque4', 'jutsu', 'especial', 'sequencia_cima', 'bote']) {
        prep(); longe(); const n = criados.length; L.usarGolpe(nome); passo(70);
        reg(`${nome}: sem folha própria não cai no rastro azul`, !chaves(n).some((k) => azuis.includes(k)), chaves(n));
      }
      prep(); const n = criados.length; L.chakra = 0; L.carregar(true); passo(30);
      reg('Carregar: nunca o redemoinho azul (sem a folha do Lee, nada)', L.fxPesChave !== 'fx:chakra_pes' && !chaves(n).includes('fx:chakra_pes') && (s.textures.exists('fx:lee_poeira_carga') || !L.fxPes), [L.fxPesChave, chaves(n)]);
      L.mudar('parado'); passo(5);
    });

    // folhas provisórias com o mesmo formato das que vão chegar
    const fazer = (nova, de) => {
      if (s.textures.exists(nova) || !s.textures.exists(de)) return;
      const f0 = s.textures.getFrame(de, 0);
      s.textures.addSpriteSheet(nova, s.textures.get(de).getSourceImage(), { frameWidth: f0.width, frameHeight: f0.height });
      falsas.push(nova);
    };
    [['fx:lee_rastro_soco', 'fx:rastro_soco'], ['fx:lee_rastro_chute', 'fx:rastro_chute'], ['fx:lee_rastro_giro', 'fx:rastro_giro'], ['fx:lee_rastro_subida', 'fx:rastro_subida'],
      ['fx:lee_folhas_redemoinho', 'fx:folhas_konoha'], ['fx:lee_tornado', 'fx:folhas_konoha'], ['fx:lee_velocidade', 'fx:rastro_soco'], ['fx:lee_poeira_carga', 'fx:folhas_konoha'],
      ['fx:lee_faixas', 'fx:folhas_konoha'], ['fx:lee_impacto_chao', 'fx:folhas_konoha']].forEach(([n, d]) => fazer(n, d));
    const temFolhas = falsas.length > 0 || s.textures.exists('fx:lee_rastro_soco');

    tentar('rastros próprios', () => {
      const esperado = { ataque1: 'fx:lee_rastro_soco', ataque2: 'fx:lee_rastro_chute', ataque3: 'fx:lee_rastro_chute', ataque4: 'fx:lee_rastro_giro',
        jutsu: 'fx:lee_rastro_giro', sequencia_cima: 'fx:lee_rastro_subida', bote: 'fx:lee_rastro_soco', corrida: 'fx:lee_rastro_soco', aereo: 'fx:lee_rastro_chute' };
      for (const [nome, ch] of Object.entries(esperado)) {
        prep(); longe(); const n = criados.length;
        if (nome === 'aereo') { L.pular(); passo(4); L.atacar(0); } else L.usarGolpe(nome);
        let atras = null;
        for (let q = 0; q < 40; q++) { passo(1); const r = desde(n).find(([k]) => k === ch); if (r && atras == null && r[1].active) atras = r[1].depth < L.corpo.depth; }
        reg(`${nome}: rastro ${ch}`, chaves(n).includes(ch), chaves(n));
        if (nome === 'ataque2') reg('Chute baixo: rastro ATRÁS do corpo (não cobre o pé)', atras === true, atras);
        passo(60);
      }
      // laço do giro: no Senpū (golpe longo) a folha passa por todos os quadros e volta ao 0
      prep(); longe(); const n0 = criados.length; L.usarGolpe('jutsu'); passo(17);   // tira nova (2026-12-08): o giro nasce no chute alto, tique 15
      const gi = desde(n0).filter(([k]) => k === 'fx:lee_rastro_giro').map(([, o]) => o);
      const ult = s.textures.get('fx:lee_rastro_giro').frameTotal - 2, seq = [];
      for (let q = 0; q < 40; q++) { passo(1); const f = gi[0]?.active && gi[0].frame.name; if (f !== seq[seq.length - 1]) seq.push(f); }
      reg('Senpū: rastro giro em laço por TODOS os quadros (chega ao último e volta ao 0)', seq.includes(ult) && seq.indexOf(0, seq.indexOf(ult)) > 0, seq);
      passo(80);
      reg('Senpū: o giro some com o golpe', gi.length && gi.every((o) => !o.active), gi.map((o) => o.active));
      reg('Nomes: J4 "Furacão da Folha", J3 "Chute lateral"; o único "Konoha Senpū" é o jutsu',
        L.def.golpes.ataque4.nome === 'Furacão da Folha' && L.def.golpes.ataque3.nome === 'Chute lateral'
        && Object.values(L.def.golpes).filter((x) => x.nome === 'Konoha Senpū').length === 1, [L.def.golpes.ataque4.nome, L.def.golpes.ataque3.nome]);
    });

    tentar('Chute voador acerta', () => {
      const a = vivos()[0]; let ok = 0; const det = [];
      for (const d of [30, 50, 70, 90]) for (const k of [2, 8, 14, 20]) {
        prep(); longe(); poe(a, d); passo(1); poe(a, d);
        const v = a.vida; L.pular(); C.k.direita.isDown = true; let hit = false;
        for (let q = 0; q < 45; q++) { if (q === k) L.atacar(0); passo(1); if (a.vida < v) hit = true; }
        C.k.direita.isDown = false; ok += hit; det.push(`${d}/${k}:${hit ? 1 : 0}`); passo(40);
      }
      reg('Chute voador: acerta o genin em pé em ≥ 13 de 16 (distância × momento do ataque; antes 9)', ok >= 13, det.join(' '));
    });

    tentar('Daisenpū', () => {
      prep(); longe(); const a = vivos()[0]; poe(a, 30); const n = criados.length, v = a.vida;
      L.usarGolpe('especial'); passo(20);
      const tor = desde(n).filter(([k]) => k === 'fx:lee_tornado').map(([, o]) => o);
      reg('Daisenpū: tornado atrás E na frente do corpo', tor.length === 2 && tor.some((o) => o.depth < L.corpo.depth) && tor.some((o) => o.depth > L.corpo.depth),
        tor.map((o) => [Math.round(o.depth - L.corpo.depth), o.alpha]));
      reg('Daisenpū: tornado em laço', tor.every((o) => o.anims?.repeat === -1), tor.map((o) => o.anims?.repeat));
      passo(60);
      reg('Daisenpū: acerta', a.vida < v, v - a.vida);
      reg('Daisenpū: sem anel azul nem faísca de impacto', !chaves(n).some((k) => /rastro_giro|^fx:impacto/.test(k)), chaves(n));
      passo(40);
      reg('Daisenpū: o tornado some no fim', tor.every((o) => !o.active), tor.map((o) => o.active));
    });

    tentar('Senpū: folhas em redemoinho presas ao corpo', () => {
      prep(); longe(); const n = criados.length; L.usarGolpe('jutsu'); passo(14);
      const f = desde(n).find(([k]) => k === 'fx:lee_folhas_redemoinho')?.[1];
      const x0 = L.x; L.x += 20; passo(2);
      reg('Senpū: fx:lee_folhas_redemoinho em laço seguindo o Lee', f?.anims?.repeat === -1 && Math.abs(f.x - Math.round(L.x)) <= 1, [f?.anims?.repeat, f && Math.round(f.x - L.x)]);
      L.x = x0; passo(80);
      reg('Senpū: some no fim', !f?.active, f?.active);
    });

    tentar('Shōfū', () => {
      const gs = L.def.golpes.sequencia_cima;
      reg('Shōfū: mais pausa e tremor no contato', gs.pausa >= 10 && gs.tremor >= 0.018, [gs.pausa, gs.tremor]);
      prep(); longe(); const n = criados.length; L.usarGolpe('sequencia_cima'); passo(30);
      reg('Shōfū: rastro de subida + folhas', chaves(n).includes('fx:lee_rastro_subida') && chaves(n).includes('fx:folhas_konoha'), chaves(n));
      passo(40);
    });

    tentar('riscos de velocidade', () => {
      for (const nome of ['bote', 'corrida', 'sequencia_pulo']) {
        prep(); longe(); const n = criados.length; L.usarGolpe(nome); passo(6);
        const o = desde(n).find(([k]) => k === 'fx:lee_velocidade')?.[1];
        const atras = o && o.depth < L.corpo.depth && (o.x - L.x) * L.olhar < 0;
        L.x += 0; passo(4);
        reg(`${nome}: fx:lee_velocidade atrás do corpo, acompanhando o avanço`, atras && Math.abs(o.x - Math.round(L.x - 40)) <= 2, o && [Math.round(o.x - L.x), Math.round(o.depth - L.corpo.depth)]);
        passo(60);
        reg(`${nome}: os riscos somem no fim`, !o?.active, o?.active);
      }
    });

    tentar('Omote Renge carregado', () => {
      prep(); longe(); const a = vivos()[0]; poe(a, 26); const n = criados.length;
      L.usarGolpe('sequencia_baixo_pulo');
      let zMax = 0, carregou = 0, junto = 0, hits = [], v = a.vida, pousoAlvo = null, faixa = null, faixaNoAlvo = 0;
      for (let q = 0; q < 75; q++) {
        passo(1);
        zMax = Math.max(zMax, L.z);
        if (a.carregadoPor === L) { carregou++; if (Math.abs(a.x - (L.x + 16)) <= 1 && Math.abs(a.z - (L.z + 6)) <= 1.5) junto++; }
        if (a.vida < v) { hits.push([Math.round(L.quadros), Math.round(L.z), Math.round(a.z)]); v = a.vida; }
        faixa ??= desde(n).find(([k]) => k === 'fx:lee_faixas')?.[1];
        if (faixa?.active && Math.abs(faixa.x - Math.round(a.x)) <= 2) faixaNoAlvo++;
        if (pousoAlvo == null && hits.length === 3) pousoAlvo = q;
      }
      reg('Omote Renge: o Lee sobe ≥ 96 px (2× a altura antiga do alvo)', zMax >= 96, Math.round(zMax));
      reg('Omote Renge: 3 acertos (chute, no ar, pouso)', hits.length === 3, hits);
      reg('Omote Renge: último acerto no pouso do Lee', hits[2] && hits[2][1] <= 8, hits[2]);
      reg('Omote Renge: o alvo vai colado ao Lee na subida e na queda (~30 tiques; fora as pausas de impacto)', carregou >= 30 && junto >= carregou - 10, [carregou, junto]);
      reg('Omote Renge: alvo envolto em fx:lee_faixas enquanto sobe e cai', faixaNoAlvo >= 25, faixaNoAlvo);
      reg('Omote Renge: cratera fx:lee_impacto_chao no pouso', chaves(n).includes('fx:lee_impacto_chao'), chaves(n));
      const ult = criados.slice(n).filter(([k]) => /^fx:impacto/.test(k)).length;
      reg('Omote Renge: só 2 faíscas (chute e acerto no ar); no pouso a cratera no lugar', ult === 2, ult);
      reg('Omote Renge: o alvo termina no chão, solto', a.z === 0 && !a.carregadoPor, [Math.round(a.z), !!a.carregadoPor]);
      passo(60);
      reg('Omote Renge: faixas somem', !faixa?.active, faixa?.active);
      // chefe: não é carregado
      prep(); longe(); poe(a, 26); a.chefe = true;
      try { L.usarGolpe('sequencia_baixo_pulo'); let c2 = 0; for (let q = 0; q < 75; q++) { passo(1); if (a.carregadoPor) c2++; } reg('Omote Renge: chefe não é carregado', c2 === 0, c2); }
      finally { a.chefe = false; }
      passo(60);
    });

    tentar('carga e bloqueio', () => {
      prep(); const n = criados.length; L.chakra = 0; L.carregar(true); passo(30);
      reg('Carregar: fx:lee_poeira_carga no chão, atrás do corpo', L.fxPesChave === 'fx:lee_poeira_carga' && L.fxPes?.active && L.fxPes.depth < L.corpo.depth && !chaves(n).includes('fx:chakra_pes'),
        [L.fxPesChave, chaves(n)]);
      L.mudar('parado'); passo(5);
      prep(); const a = vivos()[0]; poe(a, 30); a.olhar = -1; L.mudar('defesa'); const n2 = criados.length;
      L.receberGolpe(a, { nome: 'teste', dano: 10, caixa: { x: 0, largura: 40 }, evento: 'teste_bloq' }); passo(3);
      reg('Defesa do Lee: sem o arco azul fx:bloqueio', !chaves(n2).includes('fx:bloqueio'), chaves(n2));
      L.mudar('parado'); passo(5);
    });

    s.add.sprite = orig;
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    const falhas = tudo.filter((x) => !x.ok);
    return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros, folhasProvisorias: falsas.length, temFolhas };
  } finally {
    if (s) {   // some com todo sprite das folhas provisórias ANTES de apagar a textura (senão o próximo quadro quebra o render)
      s.children.list.filter((o) => falsas.includes(o.texture?.key)).forEach((o) => o.destroy());
      for (const k of falsas) { s.anims.remove(k); s.textures.remove(k); }
    }
    restaurarSave();
  }
};
