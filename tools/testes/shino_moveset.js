// Frente 4 — bateria do Shino (2026-12-13): `await fetch('/tools/testes/shino_moveset.js').then(r=>r.text()).then(eval); await testarShino()`
// Abra antes com ?fase=campo_treinamento&personagem=shino. Cria alvos parados e confere: combo do J no quadro de contato, duração de cada tira,
// Enxame que persegue e drena chakra, Explosão dos dois lados, Coluna sob o alvo (lança), Armadilha 10 s (lentidão + dreno), Mushi Bunshin
// (isca que leva 1 golpe e vira enxame), Nuvem que anda, Mushi Dama (8 acertos, o último lança), Infestação Total (escurece, 8 s de enxames) e a passiva.
window.testarShino = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) await new Promise((r) => setTimeout(r, 100));
  const s = g.scene.getScene('Stage');
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  if (L.def.id !== 'shino') return { erro: 'abra com ?fase=campo_treinamento&personagem=shino' };
  passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx, dy = 0) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 220; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 30), B = novo('ninja_renegado', 400);
  const log = (e) => { const o = e.receberGolpe.bind(e); e.log = []; e.receberGolpe = (a, gg) => { const r = o(a, gg); if (r && r !== 'kawarimi') e.log.push({ q: Math.round(L.quadros), fr: L.corpo.anims.currentFrame?.index - 1, an: L.corpo.anims.currentAnim?.key, dano: Math.round(gg.dano ?? 0), nome: gg.nome }); return r; }; };
  log(A); log(B);
  const prep = (dx = 30, dy = 0) => {
    L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0;
    L.modos.recargas.clear(); L.projeteis.forEach((p) => p.destruir?.()); L.projeteis = [];
    L.x = cam.scrollX + 220;
    for (const [e, x] of [[A, dx], [B, 400]]) { e.x = L.x + x; e.y = L.y + (e === A ? dy : 0); e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.chakra = e.chakraMax; e.vida = e.vidaMax; e.status.limpar(); e.log.length = 0; e.golpe = null; e.mudar('parado'); }
    passo(1); A.log.length = 0; B.log.length = 0;
  };
  const rodar = (sl, n = 120) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  const dur = (an) => { const a = L.def.animacoes[an]; return a.quadros.length / a.fps * 60 + Object.values(a.segurar || {}).reduce((t, v) => t + v, 0) * 0.06; };
  // S1: combo do J e golpes de corpo: acerto no quadro de contato e duração = tira
  for (const [sl, an, fr, dx] of [['ataque1', 'ataque1', [2], 30], ['ataque2', 'ataque2', [3], 30], ['ataque3', 'ataque3', [2], 40], ['sequencia', 'combo_aburame', [1, 4, 7, 10], 34]]) {
    prep(dx); rodar(sl);
    const fs = A.log.map((x) => x.fr);
    reg(`S1 ${sl} (${L.def.golpes[sl].nome}): ${fr.length} acerto(s) nos quadros [${fr}] da tira ${an}`, JSON.stringify(fs) === JSON.stringify(fr), JSON.stringify(A.log.map((x) => [x.q, x.fr, x.dano])));
    passo(40);
  }
  reg('S1 Combo Aburame: o 4º acerto derruba', A.estado === 'caido' || A.estado === 'levantando' || A.z > 0, A.estado);
  const ruins = Object.entries(L.def.golpes).filter(([k, gd]) => gd.anim && L.def.animacoes[gd.anim] && !/^ataque4$/.test(k) && Math.abs(gd.inicio + gd.ativo + gd.recuperacao - dur(gd.anim)) > 1.5)
    .map(([k, gd]) => `${k} ${gd.inicio + gd.ativo + gd.recuperacao} vs ${dur(gd.anim).toFixed(1)}`);
  const gi = L.def.secretos.infestacao_total.golpes.infestacao; if (Math.abs(gi.inicio + gi.ativo + gi.recuperacao - dur('infestacao')) > 1.5) ruins.push('infestacao');
  reg('S1 todo golpe: inicio+ativo+recuperacao = duração da tira (± 1,5)', !ruins.length, ruins.join(' · ') || 'ok');
  // S2: Enxame persegue o alvo a 260 px, gruda, tira vida sem travar e drena chakra
  prep(260, 20); A.chakra = 100; const v0 = A.vida; rodar('jutsu'); let grudou = false;
  for (let i = 0; i < 260; i++) { passo(1); if (L.projeteis.some((p) => p.preso && p.alvo === A)) grudou = true; }
  reg('S2 Enxame Kikaichū: alcança o alvo a 260 px (20 px de profundidade), gruda, tira vida e drena chakra', grudou && A.log.length === 1 && A.vida < v0 - 20 && A.chakra <= 75, `grudou ${grudou} · acertos ${A.log.length} · vida −${v0 - A.vida} · chakra ${A.chakra}`);
  passo(60);
  // S3: Explosão acerta dos dois lados
  prep(-40); const C = novo('ninja_renegado', 40); log(C); rodar('especial'); passo(20);
  reg('S3 Explosão de Insetos: 3 acertos em quem está atrás e na frente, o último derruba', A.log.length === 3 && C.log.length === 3 && A.estado !== 'parado', `${A.log.length} · ${C.log.length} · ${A.estado}`);
  C.vivo = false; C.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(C), 1); passo(80);
  // S4: Coluna sob o alvo a 180 px, lança
  prep(180); L.usarGolpe('sequencia_cima'); let zc = 0; for (let i = 0; i < 100; i++) { passo(1); zc = Math.max(zc, A.z); }
  reg('S4 Coluna de Insetos: sobe sob o alvo a 180 px e lança (z > 40)', A.log.length === 1 && zc > 40, `${A.log.length} · z ${Math.round(zc)}`); passo(80);
  // S5: Armadilha: 10 s, lentidão e dreno enquanto o alvo está em cima
  prep(60); A.chakra = 100; const v5 = A.vida; rodar('sequencia_baixo'); let lento = false, q5 = 0;
  for (let i = 0; i < 700; i++) { passo(1); q5++; if (A.status.tem('lentidao')) lento = true; if (!L.projeteis.some((p) => p.armadilhaShino && p.vivo)) break; }
  reg('S5 Armadilha: dura ~10 s, deixa lento, tira vida e chakra de quem pisa', lento && q5 >= 580 && q5 <= 640 && A.vida < v5 - 40 && A.chakra < 60, `lento ${lento} · ${q5} q · vida −${v5 - A.vida} · chakra ${A.chakra}`);
  // S6: Mushi Bunshin: inimigo com IA mira o clone, bate nele, o clone some e vira enxame em quem bateu; o Shino não leva nada
  prep(400); const vL = L.vida; const D = novo('ninja_renegado', 170); log(D);
  const { IAInimigo } = await import('/src/combat/IAInimigo.js'); const ia = new IAInimigo(s, D); s.ias.push(ia);
  rodar('sequencia_pulo'); L.x = cam.scrollX + 40; L.y = s.chao.yMin + 2;   // o Shino se afasta: a isca fica mais perto do inimigo
  const isca = L.projeteis.find((p) => p.isca); let mirou = false, estourou = false, enx = false;
  for (let i = 0; i < 600; i++) {
    passo(1); L.x = cam.scrollX + 40;
    if (ia.alvoAtual === isca) mirou = true;
    if (isca && !isca.vivo) estourou = true;
    if (L.projeteis.some((p) => p.preso && p.alvo === D)) { enx = true; break; }
  }
  reg('S6 Mushi Bunshin: a IA mira o clone, ele leva o golpe no lugar do Shino, some e vira enxame que gruda em quem bateu', isca && mirou && estourou && enx && L.vida === vL, `isca ${!!isca} · IA mirou ${mirou} · estourou ${estourou} · enxame em quem bateu ${enx} · vida do Shino ${L.vida}/${vL}`);
  s.ias.splice(s.ias.indexOf(ia), 1);
  D.vivo = false; D.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(D), 1); passo(60);
  // S7: Nuvem anda e acerta o alvo a 150 px mais de uma vez
  prep(150); rodar('sequencia_cima_pulo'); const x0 = L.projeteis.find((p) => p.c?.velocidade === 70)?.x; let x1 = x0;
  for (let i = 0; i < 300; i++) { passo(1); const n = L.projeteis.find((p) => p.c?.velocidade === 70 && p.vivo); if (n) x1 = n.x; }
  reg('S7 Nuvem de Insetos: anda pela tela (> 150 px) e acerta o alvo várias vezes', x1 - x0 > 150 && A.log.length >= 3, `andou ${Math.round(x1 - x0)} px · acertos ${A.log.length}`);
  passo(60);
  // S8: Mushi Dama: 8 acertos, o último lança
  prep(120); rodar('sequencia_baixo_pulo'); let zd = 0; for (let i = 0; i < 160; i++) { passo(1); zd = Math.max(zd, A.z); }
  reg('S8 Mushi Dama: voa até o alvo a 120 px, 8 acertos, o último lança', A.log.length === 8 && zd > 35 && A.log.at(-1)?.dano >= 40, `${A.log.length} acertos · z ${Math.round(zd)} · último ${A.log.at(-1)?.dano}`);
  passo(80);
  // S9: Infestação Total: escurece, tornado, enxames automáticos por 8 s nos dois alvos (um de cada lado), Shino livre antes do fim
  prep(70); B.x = L.x - 250; A.chakra = B.chakra = 100;
  const okI = L.modos.ativar('infestacao_total', { teste: true }); let veu = false, livre = -1, qI = 0;
  for (let i = 0; i < 560; i++) {
    passo(1); qI++;
    if (s.children.list.some((x) => x.type === 'Rectangle' && x.fillColor === 0x0b0d08 && x.visible && x.alpha > 0.1) || s.children.list.some((x) => x.fillColor === 0x0b0d08)) veu = true;
    if (livre < 0 && L.estado !== 'golpe' && i > 5) livre = i;
  }
  const grA = A.chakra, grB = B.chakra;
  reg('S9 Infestação Total: escurece a tela, Shino livre em < 2 s, enxames drenam os dois alvos (um de cada lado)', okI !== false && veu && livre > 0 && livre < 120 && grA < 80 && grB < 80 && A.log.length >= 2 && B.log.length >= 1,
    `véu ${veu} · livre no quadro ${livre} · chakra ${grA}/${grB} · acertos ${A.log.length}+${B.log.length}`);
  passo(60);
  // S10: passiva: inimigo infestado que cai derrotado dá +3 de chakra
  prep(260); rodar('jutsu'); for (let i = 0; i < 80; i++) passo(1);
  L.chakra = 50; A.vida = 3; for (let i = 0; i < 40; i++) passo(1);
  reg('S10 Passiva: inimigo infestado derrotado devolve chakra (+3, além do dreno)', A.vida <= 0 && L.chakra >= 53, `vida ${A.vida} · chakra ${L.chakra.toFixed(1)}`);
  const falhas = out.filter((x) => !x.ok);
  return { passaram: out.length - falhas.length, total: out.length, falhas, out };
};
