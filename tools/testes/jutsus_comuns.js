// Jutsus de verdade dos ninjas comuns da Floresta (2026-12-12, lista aprovada pelo usuário via Frente 1).
// Uso: await fetch('/tools/testes/jutsus_comuns.js').then(r=>r.text()).then(eval); await testarJutsusComuns()
// Devolve { total, passaram, falhas, tudo, med }. Deixa window.JC = { s, L, inim, usar, passo } para fotos.
// Cada inimigo é criado como a fase cria (new Lutador, equipe 'inimigo'), sem IA; o alvo é o Naruto parado. Golpes reais (usarGolpe/receberGolpe).
window.testarJutsusComuns = async function (fase = 'floresta_da_morte') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'jutsus_comuns');
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  const antes = g.scene.getScene('Stage')?.jogadores?.[0];
  g.scene.start('Stage', { faseId: fase, personagens: ['naruto'] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.jogadores[0] !== antes && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(10);
  const s = g.scene.getScene('Stage'); s.terminarOnda = () => {};
  const L = s.jogadores[0], y = Math.round((s.chao.yMin + s.chao.yMax) / 2), x0 = s.cameras.main.scrollX + 140;
  const ids = ['chuva_artilheiro', 'grama_armadilheiro', 'grama_elite', 'kunoichi_renegada', 'atirador_shuriken'];
  const inim = {};
  for (const id of ids) { const E = new Lutador(s, Dados.personagem(s, id), { x: x0 - 3000, y, equipe: 'inimigo', olhar: 1 }); E.kawarimiRecarga = 99999; s.inimigos.push(E); inim[id] = E; }
  const meus = new Set(Object.values(inim));
  const limpar = () => { s.ias.length = 0; for (const e of s.inimigos) if (!meus.has(e)) e.destruir(); s.inimigos = s.inimigos.filter((e) => meus.has(e)); };
  const log = []; const rec = L.receberGolpe.bind(L);
  L.receberGolpe = (a, gg) => { const r = rec(a, gg); if (r && r !== 'kawarimi') log.push({ id: (a.dono || a).id, nome: gg.nome, ev: String(gg.evento) }); return r; };
  const prepL = (x, dy) => { L.x = x; L.y = y + dy; L.vida = L.vidaMax = 99999; L.invencivel = 0; L.kawarimiRecarga = 99999; L.golpe = null; L.z = 0; L.vz = 0; L.status?.limpar?.(); if (L.estado !== 'parado') L.mudar('parado'); };
  // usar(id, golpe, dist, dy, quadros, aoQuadro): põe o inimigo em x0 olhando para a direita e o Naruto a `dist` px; devolve o disparo e os acertos
  const usar = (id, golpe, dist, dy = 0, quadros = 100, aoQuadro = null) => {
    limpar(); for (const E of meus) E.x = x0 - 3000;
    const E = inim[id]; E.x = x0; E.y = y; E.olhar = 1; E.golpe = null; E.z = 0;
    E.modos?.recargas?.clear?.();
    E.chakra = E.chakraMax; if (E.estado !== 'parado') E.mudar('parado');
    prepL(x0 + dist, dy); log.length = 0;
    const ok = E.usarGolpe(golpe); let saida = null, maxProj = 0, nAnt = 0; const disparos = [];
    for (let i = 0; i < quadros; i++) {
      passo(1); limpar(); aoQuadro?.(i + 1, E);
      if (E.projeteis.length > nAnt) { const p = E.projeteis[E.projeteis.length - 1]; disparos.push({ q: i + 1, vy: Math.round(p.vy) }); } nAnt = E.projeteis.length;
      maxProj = Math.max(maxProj, E.projeteis.length);
      if (!saida && E.projeteis[0]) { const p = E.projeteis[0]; saida = { q: i + 1, x: Math.round((p.x - E.x) * E.olhar), z: Math.round(p.z), tira: E.posTira?.() }; }
    }
    return { ok, saida, maxProj, disparos, hits: log.map((h) => h.ev), vida: L.vidaMax - L.vida };
  };
  const tudo = [], med = {};
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const def = (id) => Dados.personagem(s, id).golpes;
  try {
    // 1. Guarda-chuva giratório (substituiu a Bala d'água, 2026-12-12)
    let volta = null;
    let r = med.agua = usar('chuva_artilheiro', 'jutsu', 160, 0, 120, (q, E) => { const p = E.projeteis[0]; if (p?.voltando && !volta) volta = q; });
    reg('1.1 Guarda-chuva giratório: nome, fx:guarda_chuva_giro e especial mantido', def('chuva_artilheiro').jutsu.nome === 'Guarda-chuva giratório' && def('chuva_artilheiro').jutsu.projetil.sprite === 'fx:guarda_chuva_giro' && def('chuva_artilheiro').especial.nome === 'Chuva de senbon', '');
    reg('1.2 sai da mão (tira lancar_frente quadro 3, x 67 / z 76)', r.saida && r.saida.tira === 3 && r.saida.x === 67 && r.saida.z === 76, JSON.stringify(r.saida));
    reg('1.3 a 160 px pega 2 na ida e 2 na volta, dano ~20', r.hits.length === 4 && r.vida >= 16 && r.vida <= 26, `${JSON.stringify(r.hits)} dano ${r.vida}`);
    reg('1.3b dá meia-volta e some na mão (nenhum projétil no fim)', volta != null && r.maxProj === 1, `volta no quadro ${volta}`);
    // 2. Lanças de terra
    r = med.terra = usar('grama_armadilheiro', 'jutsu', 150, 0, 70, (q, E) => { if (q === 10) med.terraAviso = !!E.avisoGr; });
    reg('2.1 Lanças de terra: nome, fx:lancas_terra e especial mantido', def('grama_armadilheiro').jutsu.nome === 'Lanças de terra' && def('grama_armadilheiro').jutsu.fxGolpe[0].chave === 'fx:lancas_terra' && def('grama_armadilheiro').especial.nome === 'Etiqueta explosiva', '');
    reg('2.2 sem projétil, com aviso no chão sob o alvo', !r.saida && med.terraAviso, `aviso ${med.terraAviso}`);
    reg('2.3 acerta o alvo a 150 px (no lugar gravado)', r.hits.length === 1, JSON.stringify(r.hits));
    const rFoge = usar('grama_armadilheiro', 'jutsu', 150, 0, 70, (q) => { if (q === 12) L.x += 80; });
    reg('2.4 quem sai do círculo durante o aviso escapa', rFoge.hits.length === 0, JSON.stringify(rFoge.hits));
    // 2.6 Lanças de terra: mão no chão (quadro 4 da tira) do aviso até as lanças subirem
    const quadTira = [];
    usar('grama_armadilheiro', 'jutsu', 160, 0, 44, (q, E) => { if ([10, 20, 30, 35, 42].includes(q)) quadTira.push(q + ':' + E.corpo.anims.currentFrame?.index); });
    const qi = Object.fromEntries(quadTira.map((t) => t.split(':').map(Number)));
    reg('2.6 Lanças de terra: mão no chão do aviso ao acerto (tira no quadro 4 em q20/30/35, levanta depois)', qi[20] === 5 && qi[30] === 5 && qi[35] === 5 && qi[42] > 5, quadTira.join(' '));
    // 3. Lâmina de vento
    r = med.vento = usar('grama_elite', 'jutsu', 200);
    reg('3.1 Rodopio do guarda-chuva e Investida do guarda-chuva (fx:guarda_chuva_giro nos dois)', def('grama_elite').jutsu.nome === 'Rodopio do guarda-chuva' && def('grama_elite').especial.nome === 'Investida do guarda-chuva' && def('grama_elite').jutsu.fxGolpe[0].chave === 'fx:guarda_chuva_giro' && def('grama_elite').especial.fxGolpe[0].chave === 'fx:guarda_chuva_giro', '');
    reg('3.2 a lâmina sai do punho (tira guarda_chuva, x 58 / z 73)', r.saida && r.saida.x === 58 && r.saida.z === 73, JSON.stringify(r.saida));
    reg('3.3 acerta a 200 px', r.hits.length === 1, JSON.stringify(r.hits));
    reg('3.4 atravessa (campo atravessa)', def('grama_elite').jutsu.projetil.atravessa === true, '');
    // 4. Flores de fogo
    r = med.fogo = usar('kunoichi_renegada', 'jutsu', 150);
    reg('4.1 Flores de fogo: rajada de 3 bolas fx:hosenka', def('kunoichi_renegada').jutsu.projetil.rajada?.quantidade === 3 && def('kunoichi_renegada').jutsu.projetil.sprite === 'fx:hosenka', '');
    reg('4.2 sai da boca (quadro 2, x 45 / z 72)', r.saida && r.saida.tira === 2 && r.saida.x === 45 && r.saida.z === 72, JSON.stringify(r.saida));
    reg('4.3 saem em sequência (6+ quadros entre elas) e em direções diferentes', r.disparos.length === 3 && r.disparos[1].q - r.disparos[0].q >= 6 && r.disparos[2].q - r.disparos[1].q >= 6 && new Set(r.disparos.map((d) => Math.sign(d.vy))).size === 3, JSON.stringify(r.disparos));
    reg('4.3b a 150 px na linha só a do meio acerta', r.hits.length === 1, JSON.stringify(r.hits));
    const r250 = med.fogo250 = usar('kunoichi_renegada', 'jutsu', 250);
    const rLadoF = usar('kunoichi_renegada', 'jutsu', 150, 28);
    reg('4.4 a 150 px, 28 px fora da linha, uma bola de lado acerta', rLadoF.hits.length === 1, JSON.stringify(rLadoF.hits));
    reg('4.5 o Corte em disparada saiu (sem avanço nem caixa)', !def('kunoichi_renegada').jutsu.avanco && !def('kunoichi_renegada').jutsu.caixa, '');
    // 5. Shuriken das Sombras
    r = med.sombra = usar('atirador_shuriken', 'especial', 220);
    reg('5.1 Shuriken das Sombras no especial; Leque segue no jutsu', def('atirador_shuriken').especial.nome === 'Shuriken das Sombras' && def('atirador_shuriken').jutsu.nome === 'Leque de shuriken', '');
    reg('5.2 sai da mão (quadro 3, x 48)', r.saida && r.saida.tira === 3 && r.saida.x === 48, JSON.stringify(r.saida));
    reg('5.3 vira 5 no meio do caminho', r.maxProj === 5, `máx ${r.maxProj} projéteis`);
    reg('5.4 acerta a 220 px uma vez só (as 5 dividem o disparo)', r.hits.length === 1, JSON.stringify(r.hits));
    const rLado = med.sombraLado = usar('atirador_shuriken', 'especial', 260, 28);
    reg('5.5 o leque das 5 pega quem está 28 px fora da linha a 260 px', rLado.hits.length === 1, JSON.stringify(rLado.hits));
    const rPerto = med.sombraPerto = usar('atirador_shuriken', 'especial', 80);
    reg('5.6 antes da divisão acerta como uma shuriken comum', rPerto.hits.length === 1 && rPerto.maxProj === 1, JSON.stringify(rPerto));
    r = med.leque = usar('atirador_shuriken', 'jutsu', 200);
    reg('5.7 Leque aberto: sai da mão e a 200 px na linha só 1 das 3 acerta', r.saida?.x === 48 && r.hits.length === 1, JSON.stringify(r.hits));
    const rL30 = usar('atirador_shuriken', 'jutsu', 200, 30);
    reg('5.7b a 200 px, 30 px fora da linha, a shuriken de lado acerta', rL30.hits.length === 1, JSON.stringify(rL30.hits));
    // 5.8 Leque atravessa: dois bonecos na mesma linha (200 e 260 px) levam a do meio cada
    const B2 = new Lutador(s, Dados.personagem(s, 'naruto'), { x: x0 + 260, y, equipe: 'jogador', olhar: -1 });
    const log2 = []; const rec2 = B2.receberGolpe.bind(B2);
    B2.receberGolpe = (a, gg) => { const q = rec2(a, gg); if (q && q !== 'kawarimi') log2.push(String(gg.evento)); return q; };
    B2.vida = B2.vidaMax = 99999; B2.kawarimiRecarga = 99999; s.jogadores.push(B2);   // entra na lista de alvos dos inimigos
    r = med.lequeDois = usar('atirador_shuriken', 'jutsu', 200, 0, 60, () => { B2.x = x0 + 260; B2.y = y; });
    reg('5.8 Leque atravessa: a do meio pega o boneco a 200 px e o de 260 px', r.hits.length === 1 && log2.length === 1, `200: ${r.hits.length} · 260: ${log2.length}`);
    s.jogadores.splice(s.jogadores.indexOf(B2), 1); B2.destruir();
    // 1.4 Chuva de senbon: área maior, pega todos dentro do círculo (um boneco 55 px atrás do alvo e 15 px abaixo)
    const B3 = new Lutador(s, Dados.personagem(s, 'naruto'), { x: x0 + 215, y: y + 15, equipe: 'jogador', olhar: -1 });
    const log3 = []; const rec3 = B3.receberGolpe.bind(B3);
    B3.receberGolpe = (a, gg) => { const q = rec3(a, gg); if (q && q !== 'kawarimi') log3.push(String(gg.evento)); return q; };
    B3.vida = B3.vidaMax = 99999; B3.kawarimiRecarga = 99999; s.jogadores.push(B3);
    r = med.chuva = usar('chuva_artilheiro', 'especial', 160, 0, 100, () => { B3.x = x0 + 215; B3.y = y + 15; });
    reg('1.4 Chuva de senbon: o alvo e o boneco 55 px atrás levam os 3 acertos', r.hits.length === 3 && log3.length === 3, `alvo ${r.hits.length} · atrás ${log3.length}`);
    s.jogadores.splice(s.jogadores.indexOf(B3), 1); B3.destruir();
    let chuvaFx = null; usar('chuva_artilheiro', 'especial', 160, 0, 50, (q) => { if (q === 49) chuvaFx = s.children.list.find((o) => o.texture?.key === 'fx:chuva_senbon' && o.active)?.frame?.name ?? null; });
    reg('1.5 Chuva de senbon desenhada com fx:chuva_senbon (no 2º acerto, quadro 2–3 da folha)', chuvaFx === 2 || chuvaFx === 3, `quadro ${chuvaFx}`);
    let etq = null; usar('grama_armadilheiro', 'especial', 200, 0, 40, (q, E) => { if (q === 30) { const pr = E.projeteis.find((p) => p.armadilha && p.vivo); etq = pr?.obj?.texture?.key ?? null; } });
    reg('2.5 Etiqueta explosiva plantada com a folha fx:etiqueta_explosiva', etq === 'fx:etiqueta_explosiva', String(etq));
    for (const E of Object.values(inim)) E.projeteis.forEach((p) => p.destruir?.());
    // 3.5 Investida do guarda-chuva: escudo de frente. A kunoichi (no lado do alvo, olhando para o elite) solta as Flores de fogo; com o escudo, nenhuma acerta o elite
    const tiroNoElite = (comEscudo) => {
      limpar(); for (const E of Object.values(inim)) E.x = x0 - 3000;
      const El = inim.grama_elite, K = inim.kunoichi_renegada; L.x = x0 + 3000;
      El.status?.limpar?.(null, true); El.x = x0; El.y = y; El.olhar = 1; El.golpe = null; El.vida = El.vidaMax = 99999; El.invencivel = 0; El.modos?.recargas?.clear?.(); El.chakra = El.chakraMax; if (El.estado !== 'parado') El.mudar('parado');
      K.x = x0 + 220; K.y = y; K.olhar = -1; K.golpe = null; K.modos?.recargas?.clear?.(); K.chakra = K.chakraMax; if (K.estado !== 'parado') K.mudar('parado');
      // só para o teste: o elite passa para o lado do jogador (os tiros dos inimigos só procuram jogadores)
      const eqE = El.equipe, inimAntes = s.inimigos; El.equipe = 'jogador'; s.inimigos = [K]; s.jogadores.push(El);   // só a kunoichi fica de inimiga (os outros, presos na borda, atacavam o elite)
      const antes = El.vida; K.usarGolpe('jutsu'); let vistos = 0;
      for (let q = 0; q < 50; q++) { if (q === 4 && comEscudo) El.usarGolpe('especial'); passo(1); limpar(); vistos = Math.max(vistos, K.projeteis.length); if (El.x > x0 + 60) El.x = x0 + 60; }
      El.status?.limpar?.(null, true); El.equipe = eqE; s.jogadores = s.jogadores.filter((e) => e !== El); s.inimigos = inimAntes; const dano = antes - El.vida; El.vida = El.vidaMax; return { dano, vistos };
    };
    const semE = med.semEscudo = tiroNoElite(false), comE = med.comEscudo = tiroNoElite(true);
    reg('3.5 Investida do guarda-chuva bloqueia projéteis de frente (sem escudo leva, com escudo não)', semE.dano > 0 && comE.dano === 0, `sem ${JSON.stringify(semE)} · com ${JSON.stringify(comE)}`);
  } catch (e) { reg('EXCEÇÃO', false, e.message + ' ' + (e.stack || '').split('\n')[1]); }
  window.JC = { s, L, inim, usar, passo, x0, y };
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, med };
};
