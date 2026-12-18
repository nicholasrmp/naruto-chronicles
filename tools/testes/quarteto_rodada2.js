// Frente 4 (2026-12-15): testes da rodada 2 do Quarteto do Som + Kimimaro (docs/revisao_jutsus/quarteto_ajustes_rodada2.md).
// Uso (depois de carregar o personagem e o fotos_golpes.js):
//   await fetch('/tools/testes/quarteto_rodada2.js').then(r=>r.text()).then(eval); await testarRodada2('jirobo')
// Selo nível 1 (todos os 5) + os golpes refeitos de cada um.
window.testarRodada2 = async (id) => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, r = o(at, g); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), golpe: g.nome, derruba: !!g.derruba }); return r; }; };
  await prepFotos(id);
  const A = alvo(); registrar(A);
  const outros = S.inimigos.filter((a) => a.vivo && a !== A);
  outros.forEach((a, i) => { a.vida = a.vidaMax = 99999; a.x = L.x + 900 + i * 40; a.mudar?.('parado'); registrar(a); });
  const cheio = () => { L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); L.modos.usados?.clear?.(); };
  const limpaA = () => { A.status?.limpar?.(); A.status.imune.clear(); A.status.imuneControle = 0; A.vida = A.vidaMax; };
  const D = (l) => l.map((x) => x.dano + (x.derruba ? 'D' : '')).join(',');
  const fim = (n = 600) => { for (let i = 0; i < n && L.golpe; i++) passo(1); passo(10); };
  const combo = (max = 400) => {   // nomes de anim pedidos pelo golpe (o Selo 1 ainda usa as tiras normais no lugar: FALLBACK_ANIM)
    const nomes = []; L.usarGolpe('ataque1');
    for (let i = 0; i < max; i++) {
      passo(1);
      if (L.estado === 'golpe' && L.golpe?.anim && !nomes.includes(L.golpe.anim)) nomes.push(L.golpe.anim);
      if (L.estado === 'golpe' && L.golpe?.proximo) L.filaAtaque = true;
      if (A.log.length && A.log.at(-1).derruba) break;
    }
    return nomes;
  };
  const tiras = new Set(); const olhaTiras = (n) => { for (let i = 0; i < n; i++) { passo(1); tiras.add(L.nomeTira?.() || L.animAtual); } };

  // ---- Selo nível 1 ----
  prep(); cheio(); poe(A, 500); passo(30); L.vida = L.vidaMax * 0.5;
  const ok1 = L.modos.ativar('selo1'); let tE = ''; for (let i = 0; i < 70; i++) { passo(1); if (i === 10) tE = L.animAtual || L.nomeTira(); }
  const forma1 = L.forma?.id;
  const nCombo = Object.keys(L.forma?.golpes || {}).filter((k) => /^ataque\d$/.test(k)).length;
  prep(); limpaA(); poe(A, 42); A.log = []; const c1 = combo(600);
  reg(`S1 Selo 1: liga com ↓ (vida 50%), entrada selo1_transformar e combo J de ${nCombo} com selo1_c1..`, ok1 && forma1 === 'selo1' && c1.length === nCombo && c1.every((a, i) => a === `selo1_c${i + 1}`) && A.log.at(-1)?.derruba,
    `ok ${ok1} · forma ${forma1} · entrada ${tE} · ${c1.join(',')} · ${D(A.log)}`);
  L.vida = L.vidaMax * 0.25; cheio(); const ok2 = L.modos.ativar('selo2'); passo(90);
  reg('S2 do Selo 1 vai direto ao Selo 2 (↓↓)', ok2 && L.forma?.id === 'selo2', `ok ${ok2} · forma ${L.forma?.id}`);
  L.destransformar?.(); passo(60);
  L.vida = L.vidaMax * 0.9; cheio(); const ok3 = L.modos.ativar('selo1');
  reg('S3 com 90% de vida o Selo 1 não liga', ok3 === false, String(ok3));
  // fim do Selo 1 pela duração: toca selo1_fim e volta ao normal
  L.vida = L.vidaMax * 0.5; cheio(); L.modos.ativar('selo1'); passo(60);
  const dur = Math.round((L.forma?.duracao ?? 45) * 60); let viuFim = false;
  for (let i = 0; i < dur + 80; i++) { passo(1); if (L.estado === 'transicao' && !L.forma) viuFim = true; if (!L.forma && L.estado !== 'transicao' && i > dur) break; }
  reg('S4 o Selo 1 acaba sozinho (45 s) e volta ao normal', !L.forma, `forma ${L.forma?.id ?? 'nenhuma'} · transição de saída ${viuFim}`);
  L.vida = L.vidaMax;

  // ---- golpes refeitos ----
  const qtd = (p) => L.projeteis.filter((x) => x.vivo && p(x)).length;
  if (id === 'kimimaro') {
    prep(); cheio(); limpaA(); poe(A, 150); A.log = []; const B = outros[0]; B.x = L.x - 420; B.y = L.y + 30; B.log = []; B.status?.limpar?.();
    L.modos.ativar('sawarabi'); fim(400);
    reg('K1 Sawarabi: ossos sob cada inimigo (a 150 à frente e a 420 atrás, outra faixa)', A.log.length >= 1 && B.log.length >= 1, `A ${D(A.log)} · B ${D(B.log)}`);
  }
  if (id === 'jirobo') {
    prep(); cheio(); limpaA(); poe(A, 60); A.log = []; const B = outros[0]; B.x = L.x + 110; B.y = L.y + 20; B.log = []; B.status?.limpar?.(); B.status.imune.clear(); B.status.imuneControle = 0;
    L.usarGolpe('especial'); let presos = 0; for (let i = 0; i < 40; i++) { passo(1); presos = Math.max(presos, [A, B].filter((a) => a.status?.tem?.('amarrado')).length); } passo(200);
    reg('J1 Domo: cúpula grande prende os dois (60 e 110 px) e drena', presos === 2 && A.log.length >= 1 && B.log.length >= 1, `presos ${presos} · A ${D(A.log)} · B ${D(B.log)}`);
    B.x = L.x + 900;
    prep(); cheio(); limpaA(); poe(A, 180); A.log = []; L.usarGolpe('sequencia_cima'); let bloco = 0; for (let i = 0; i < 75; i++) { passo(1); bloco = Math.max(bloco, qtd((p) => p.constructor.name === 'LancaTerra')); } fim(200);
    reg('J2 Lança de Terra: a laje sai das mãos (tique 57) e voa no alvo a 180 px', bloco === 1 && A.log.length >= 1 && A.log[0].derruba, `bloco ${bloco} · ${D(A.log)}`);
    prep(); cheio(); limpaA(); poe(A, 200); A.log = []; B.x = L.x - 250; B.y = L.y - 10; B.log = []; L.vida = L.vidaMax * 0.25; cheio(); L.modos.ativar('selo2'); passo(90); cheio();
    const okG = L.modos.ativar('golem'); fim(300); passo(40);   // rodada 6: a rocha ainda está no ar quando a tira acaba
    reg('J3 Selo 2 secreto: pedra do tamanho do mapa esmaga todos na tela (frente e atrás)', okG && A.log.some((x) => x.derruba) && B.log.length >= 1, `ok ${okG} · A ${D(A.log)} · B ${D(B.log)}`);
    L.destransformar?.(); passo(60); L.vida = L.vidaMax;
  }
  if (id === 'kidomaru') {
    prep(); cheio(); limpaA(); poe(A, 160); A.log = []; L.modos.ativar('aranha'); let vivaAte = 0;
    for (let i = 0; i < 700; i++) { passo(1); if (qtd((p) => p.constructor.name === 'Aranha')) vivaAte = i; if (i === 300) { A.status?.limpar?.(); A.status.imune.clear(); A.status.imuneControle = 0; } }
    reg('D1 Aranha Gigante fica ~10 s atacando (2ª teia e mais filhotes)', vivaAte >= 560 && A.log.length >= 12, `viva até ${vivaAte} q · ${A.log.length} acertos`);
    prep(); cheio(); limpaA(); poe(A, 300); A.log = []; const B = outros[0]; B.x = L.x + 560; B.y = L.y + 40; B.log = []; B.status?.limpar?.();
    L.vida = L.vidaMax * 0.25; cheio(); L.modos.ativar('selo2'); passo(90); cheio(); A.log = []; B.log = [];
    const okF = L.modos.ativar('flecha_guiada'); let antes = 0; for (let i = 0; i < 118; i++) { passo(1); antes += A.log.length; } fim(300);
    reg('D2 Flecha carregada: 2 s sem disparar, depois atravessa a tela (300 e 560 px, faixas diferentes)', okF && antes === 0 && A.log.length >= 1 && B.log.length >= 1, `ok ${okF} · antes ${antes} · A ${D(A.log)} · B ${D(B.log)}`);
    B.x = L.x + 900;
    prep(); limpaA(); poe(A, 200); A.log = []; let fl = 0; for (const k of ['ataque2', 'ataque3', 'ataque5', 'ataque6']) { L.usarGolpe(k); for (let i = 0; i < 40; i++) { passo(1); fl = Math.max(fl, qtd((p) => p.constructor.name === 'Flecha')); } fim(80); }
    reg('D3 Selo 2: c2, c3, c5 e c6 disparam flechas a 200 px', fl >= 1 && A.log.length >= 3, `flechas ${fl} · ${D(A.log)}`);
    L.destransformar?.(); passo(60); L.vida = L.vidaMax;
    reg('D4 teia sai da boca e kunai das mãos', L.def.golpes.especial.projetil.saida === 'boca' && L.def.golpes.jutsu.projetil.saida === 'mao', `${L.def.golpes.especial.projetil.saida} / ${L.def.golpes.jutsu.projetil.saida}`);
  }
  if (id === 'sakon') {
    prep(); cheio(); limpaA(); poe(A, 110); A.log = []; L.usarGolpe('jutsu'); fim(200);
    reg('S5 Leque de kunais acerta a 110 px', A.log.length >= 2, D(A.log));
    prep(); cheio(); limpaA(); poe(A, 40); A.log = []; L.usarGolpe('sequencia'); fim(200);
    reg('S6 Giro dos quatro braços: vários acertos e derruba', A.log.length >= 3 && A.log.at(-1).derruba, D(A.log));
    prep(); cheio(); limpaA(); poe(A, 40); A.log = []; L.usarGolpe('sequencia_cima'); fim(200);
    reg('S7 Gancho duplo lança', A.log.some((x) => x.derruba), D(A.log));
    prep(); cheio(); limpaA(); poe(A, 400); L.vida = L.vidaMax * 0.25; cheio(); L.modos.ativar('selo2'); passo(160);
    const ukon = L.projeteis.find((p) => p.vivo && p.ukonDupla);
    limpaA(); poe(A, 42); passo(20); A.log = []; combo(400);   // sem prep(): ele apaga os projéteis (e o Ukon junto)
    const doUkon = A.log.length;
    reg('S8 Selo 2: o Ukon se separa e golpeia junto (mais acertos no combo)', !!ukon && doUkon >= 8, `ukon ${!!ukon} · ${doUkon} acertos · ${D(A.log)}`);
    for (let i = 0; i < 120 && !['parado', 'andar'].includes(L.estado); i++) passo(1);
    cheio(); limpaA(); poe(A, 80); passo(20); A.log = []; const B = outros[0]; B.x = L.x + 122; B.y = L.y + 40; B.log = []; B.status?.limpar?.();
    const okP = L.modos.ativar('parasita'); fim(400);
    reg('S9 Rashōmon Triplo: os portões esmagam na subida os dois (80 px no meio e 122 px na faixa da frente)', okP && A.log.length >= 1 && A.log.at(-1).dano >= 150 && B.log.length >= 1, `ok ${okP} · A ${A.log.length} acertos, último ${A.log.at(-1)?.dano} · B ${D(B.log)}`);
    B.x = L.x + 900; L.destransformar?.(); passo(60);
    reg('S10 o Ukon some quando a forma acaba', !L.projeteis.some((p) => p.vivo && p.ukonDupla), '');
    L.vida = L.vidaMax;
  }
  if (id === 'tayuya') {
    prep(); cheio(); limpaA(); poe(A, 150); A.log = []; L.usarGolpe('sequencia'); let dx = 99, preso = false;
    for (let i = 0; i < 40; i++) { passo(1); const f = S.children.list.find((o) => o.active && o.texture?.key === 'fx:tayu_correntes'); if (f) dx = Math.min(dx, Math.abs(f.x - A.x)); preso ||= !!A.status?.tem?.('amarrado'); }
    reg('T1 Correntes de Som: folha em cima do alvo (mesmo x) e prende', preso && dx <= 2, `preso ${preso} · distância da folha ${dx}`);
  }
  const err = res.filter((r) => !r.ok);
  return { resumo: `${res.length - err.length}/${res.length}`, falhas: err, todos: res };
};
