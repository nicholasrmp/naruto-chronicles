// Frente 4 — bateria do Kankurō (2026-12-13): `await fetch('/tools/testes/kankuro_moveset.js').then(r=>r.text()).then(eval); await testarKankuro()`
// Abra antes com ?fase=campo_treinamento&personagem=kankuro. Confere: o Karasu nasce e segue 60 px à frente; a caixa sai do Karasu
// (acerta alvo fora do alcance do corpo do Kankurō); combo de 4 golpes do Karasu no quadro de contato; tira do Karasu = duração do golpe;
// Agulhas com veneno; Nuvem 4 s; Investida desloca o Karasu; Lâminas lançam; Desmembramento 3 acertos; Kuroari prende 3 s;
// Karasu cai quando o Kankurō apanha e se recompõe; secreto Kiki Ippatsu (escurece, prende, explode, o Karasu volta).
window.testarKankuro = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 30)); }
  const s = g.scene.getScene('Stage');
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  if (L.def.id !== 'kankuro') return { erro: 'abra com ?fase=campo_treinamento&personagem=kankuro' };
  g.loop.sleep(); passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx, dy = 0) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 200; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 130), B = novo('ninja_renegado', 420);
  const K = () => L.marionete;
  const log = (e) => { const o = e.receberGolpe.bind(e); e.log = []; e.receberGolpe = (a, gg) => { const r = o(a, gg); if (r && r !== 'kawarimi') e.log.push({ q: Math.round(L.quadros), fr: K()?.spr?.anims.currentFrame?.index - 1, an: K()?.spr?.anims.currentAnim?.key, dano: Math.round(gg.dano ?? 0), nome: gg.nome }); return r; }; };
  log(A); log(B);
  const prep = (dx = 130, dy = 0) => {
    L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0;
    L.modos.recargas.clear(); L.projeteis.filter((p) => !p.marioneteKankuro).forEach((p) => p.destruir?.()); L.projeteis = L.projeteis.filter((p) => p.marioneteKankuro);
    L.x = cam.scrollX + 200;
    const k = K(); if (k) { k.x = L.x + 60; k.y = L.y; k.comando = null; k.caido = false; k.tocar('flutuar', true); }
    for (const [e, x] of [[A, dx], [B, 420]]) { e.x = L.x + x; e.y = L.y + (e === A ? dy : 0); e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.chakra = e.chakraMax; e.vida = e.vidaMax; e.status.limpar(); e.log.length = 0; e.golpe = null; e.mudar('parado'); }
    passo(1); A.log.length = 0; B.log.length = 0;
  };
  const rodar = (sl, n = 200) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  const durK = (an) => { const d = Dados.personagem(s, 'karasu'), a = d.animacoes[an]; return a.quadros.length / a.fps * 60 + Object.values(a.segurar || {}).reduce((t, v) => t + v, 0) * 0.06; };
  // K0: o Karasu nasce e segue 60 px à frente, com fios
  prep(); L.x += 100; passo(60); L.olhar = -1; passo(60);
  reg('K0 Karasu: nasce, segue o Kankurō a 60 px e vira junto', K()?.vivo && Math.abs(K().x - (L.x - 60)) < 3 && K().olhar === -1 && K().arte, `dx ${Math.round(K()?.x - L.x)} · olhar ${K()?.olhar}`);
  // K1: combo do J (4 golpes do Karasu) no quadro de contato; caixa do Karasu acerta alvo a 130 px (fora do corpo do Kankurō)
  const esperado = [['ataque1', 'ataque1', [2]], ['ataque2', 'ataque2', [4]], ['ataque3', 'ataque3', [1]], ['ataque4', 'ataque4', [2, 4]], ['sequencia', 'combo_laminas', [1, 3, 4, 5]]];
  for (const [sl, an, fr] of esperado) {
    prep(sl === 'ataque4' ? 70 : 120); rodar(sl);
    if (sl === 'ataque4') { const fs0 = A.log.length; prep(-30); rodar(sl); reg('K1 Giro: acerta também quem está atrás do Karasu (entre ele e o Kankurō)', A.log.length === 2, `${A.log.length}`); passo(30); prep(70); rodar(sl); }
    const fs = A.log.map((x) => x.fr);
    reg(`K1 ${sl} (${L.def.golpes[sl].nome}): acerto(s) nos quadros [${fr}] da tira karasu:${an}`, JSON.stringify(fs) === JSON.stringify(fr), JSON.stringify(A.log.map((x) => [x.q, x.fr, x.dano])));
    passo(40);
  }
  prep(200); rodar('ataque1');
  reg('K1 alvo a 200 px (longe do Karasu): o J não acerta', A.log.length === 0, `${A.log.length}`); passo(30);
  const ruins = Object.entries(L.def.golpes).filter(([, gd]) => gd.karasu).map(([k, gd]) => {
    const kk = gd.karasu, lista = Array.isArray(kk) ? kk : [typeof kk === 'object' ? kk.anim : kk];
    const t = lista.reduce((a, n) => a + durK(n), 0), d = gd.inicio + gd.ativo + gd.recuperacao;
    return Math.abs(d - t) > 2 ? `${k} ${d} vs ${t.toFixed(1)}` : null; }).filter(Boolean);
  reg('K1 golpe do Karasu: inicio+ativo+recuperacao = duração da(s) tira(s) do Karasu (± 2)', !ruins.length, ruins.join(' · ') || 'ok');
  // K1b: corrida e aéreo: quem bate é o Karasu; o Kankurō só controla
  prep(150); L.mudar('correr'); rodar('corrida'); const ac = A.log.length; passo(30);
  prep(150); const ct = s.controles[0].k; ct.pulo._justDown = true; let aa = 0, usou = false;   // pulo de verdade e J no alto
  for (let i = 0; i < 90; i++) { passo(1); if (!usou && L.z > 40) { ct.ataque._justDown = true; usou = true; } } aa = A.log.length; passo(30);
  reg('K1b Corrida (investida do Karasu) e Corte aéreo: acertam alvo a 150 px, fora do corpo do Kankurō', ac === 1 && aa === 1, `corrida ${ac} · aéreo ${aa}`);
  // K2: Agulhas da Boca: acertam a 220 px e envenenam
  prep(220); rodar('jutsu'); passo(60);
  reg('K2 Agulhas da Boca: 2 leques saem da boca, acertam a 220 px e envenenam', A.log.length === 2 && A.status.tem('veneno'), `${A.log.length} · veneno ${A.status.tem('veneno')}`);
  // K3: Nuvem Venenosa: 4 s, envenena quem fica nela
  prep(120); L.usarGolpe('sequencia_baixo'); let qn = 0, env = 0, viu = false;
  for (let i = 0; i < 450; i++) { passo(1); const tem = L.projeteis.some((p) => p.c?.duracao === 240 && p.vivo); if (tem) { viu = true; qn++; } else if (viu) break; env = Math.max(env, A.status.get?.('veneno')?.stacks ?? (A.status.tem('veneno') ? 1 : 0)); }
  reg('K3 Nuvem Venenosa: fica ~4 s e acumula veneno em quem está dentro', qn >= 240 && qn <= 300 && env >= 3, `${qn} q · veneno x${env}`);
  // K4: Investida: o Karasu avança ~170 px e acerta o alvo a 220 px
  prep(220); L.usarGolpe('sequencia_pulo'); let kx = 0; for (let i = 0; i < 40; i++) { passo(1); kx = Math.max(kx, K().x - L.x); }
  reg('K4 Investida da Marionete: o Karasu voa > 200 px à frente e acerta o alvo a 220 px (derruba)', kx > 200 && A.log.length === 1, `Karasu até +${Math.round(kx)} · acertos ${A.log.length}`);
  passo(60);
  reg('K4 depois da investida o Karasu volta para +60', Math.abs(K().x - L.x - 60) < 4, `${Math.round(K().x - L.x)}`);
  // K5: Lâminas Ascendentes lançam
  prep(110); L.usarGolpe('sequencia_cima'); let zl = 0; for (let i = 0; i < 60; i++) { passo(1); zl = Math.max(zl, A.z); }
  reg('K5 Lâminas Ascendentes: lança o alvo (z > 40)', A.log.length === 1 && zl > 40, `${A.log.length} · z ${Math.round(zl)}`); passo(80);
  // K6: Desmembramento: 3 acertos a 170 px
  prep(170); rodar('sequencia_baixo_pulo'); passo(10);
  reg('K6 Desmembramento: 2 acertos (q3 e q4) a 170 px, o último derruba', A.log.length === 2 && JSON.stringify(A.log.map((x) => x.fr)) === '[3,4]' && A.estado !== 'parado', `${A.log.length} · ${A.estado}`); passo(80);
  // K7: Kuroari prende 3 s
  prep(150); rodar('sequencia_cima_pulo'); let preso = 0;
  for (let i = 0; i < 300; i++) { passo(1); if (A.status.tem('amarrado')) preso++; }
  reg('K7 Captura Kuroari: prende o alvo a 150 px ~3 s (amarrado) e some', preso >= 160 && preso <= 200 && !L.projeteis.some((p) => p.preso !== undefined && p.vivo && p.fase), `amarrado ${preso} q`);
  // K8: Karasu cai quando o Kankurō apanha e se recompõe depois
  prep(400); const E = novo('ninja_renegado', 30); E.olhar = -1; E.usarGolpe('ataque1'); let caiu = false; for (let i = 0; i < 40; i++) { passo(1); if (K().caido) caiu = true; }
  E.vivo = false; E.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(E), 1);
  let voltou = false; for (let i = 0; i < 200; i++) { passo(1); if (caiu && !K().caido && L.estado === 'parado') { voltou = true; } }
  reg('K8 Kankurō apanha: o Karasu desaba e depois se recompõe', caiu && voltou, `caiu ${caiu} · voltou ${voltou} · ${K()?.spr?.anims.currentAnim?.key}`);
  // K9: secreto Kiki Ippatsu
  prep(150); B.x = L.x + 190; B.y = L.y + 8; const vA = A.vida, vB = B.vida;
  L.modos.ativar('kiki_ippatsu', { teste: true }); let escuro = false, prendeu = false, foi = 0, qfim = 0, sumiu = false, tira = false, frs = [];
  const ent = () => L.projeteis.find((p) => p.ku); const oA = A.log;
  for (let i = 0; i < 320; i++) { passo(1); if (L.escuroCena?.alpha > 0.3) escuro = true; if (A.status.tem('amarrado')) prendeu = true; foi = Math.max(foi, K().x - L.x); if (!qfim && L.estado !== 'golpe' && i > 30) qfim = i; if (K().comando?.alpha === 0) sumiu = true; const e = ent(); if (e?.ku?.spr?.anims.currentAnim?.key === 'kuroari:kiki_ippatsu') tira = true; }
  reg('K9 Kiki Ippatsu: o Karasu real some e a tira kuroari:kiki_ippatsu toca', sumiu && tira, `sumiu ${sumiu} · tira ${tira}`);
  reg('K9 Kiki Ippatsu: 4 acertos no preso (a Kuroari fecha, 2 lâminas pequenas, o grande)', A.log.length === 4 && A.log.at(-1).dano >= 150, JSON.stringify(A.log.map((x) => [x.q, x.dano])));
  reg('K9 Kiki Ippatsu: escurece, o Kuroari prende, o Karasu avança, a explosão tira muito do preso e acerta quem está perto, tudo envenenado',
    escuro && prendeu && vA - A.vida >= 150 && vB - B.vida >= 40 && A.status.tem('veneno') && B.status.tem('veneno'),
    `escuro ${escuro} · preso ${prendeu} · Karasu até +${Math.round(foi)} · A −${vA - A.vida} · B −${vB - B.vida} · fim q${qfim}`);
  reg('K9 depois do secreto: o Karasu volta para +60 e o Kuroari some', Math.abs(K().x - L.x - 60) < 5 && !L.projeteis.some((p) => p.fase && p.vivo && p !== K()), `${Math.round(K().x - L.x)}`);
  // K10: vitória do Karasu junto
  prep(400); L.mudar('vitoria'); passo(10);
  reg('K10 Vitória: o Karasu toca karasu:vitoria em laço', K().spr?.anims.currentAnim?.key === 'karasu:vitoria', K().spr?.anims.currentAnim?.key);
  L.mudar('parado'); passo(5);
  g.loop.wake();
  return { total: out.length, passaram: out.filter((o) => o.ok).length, falhas: out.filter((o) => !o.ok), tudo: out };
};
