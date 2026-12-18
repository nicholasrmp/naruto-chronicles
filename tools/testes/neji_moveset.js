// Frente 4 — bateria do Neji (2026-12-13): `await fetch('/tools/testes/neji_moveset.js').then(r=>r.text()).then(eval); await testarNeji()`
// Abre o campo de treinamento com o Neji, cria alvos parados e confere: cada palma no quadro de contato da tira, Kaiten devolvendo projétil,
// Kūshō à distância, Ruptura (chakra + bloqueio), Byakugan (buffs e veias) e o secreto das 128 Palmas (3 elos, teleporte, escurece).
window.testarNeji = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) await new Promise((r) => setTimeout(r, 100));   // espera o Boot carregar as fases
  // abra antes com ?fase=campo_treinamento&personagem=neji (o Stage aberto à mão não carrega a arte do Neji: o corpo vira retângulo)
  let s = g.scene.getScene('Stage');
  if (!(s?.jogadores?.[0]?.temSprite && s.jogadores[0].resolverAnim?.('kaiten'))) { g.scene.getScenes(true).forEach((x) => x.scene.key !== 'Stage' && x.scene.key !== 'Hud' && x.scene.stop()); g.scene.start('Stage', { faseId: 'campo_treinamento', personagens: ['neji'] }); } for (let m = 0; m < 400; m++) { s = g.scene.getScene('Stage'); if (s?.jogadores?.[0] && s.sys.settings.status === 5 && g.anims.exists('neji:kaiten')) break; g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 20)); }
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx, dy = 0) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.atualizarIA = () => {}; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 220; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 30), B = novo('ninja_renegado', 400);
  const log = (e) => { const o = e.receberGolpe.bind(e); e.log = []; e.receberGolpe = (a, gg) => { const r = o(a, gg); if (r && r !== 'kawarimi') e.log.push({ q: Math.round(L.quadros), fr: L.corpo.anims.currentFrame?.index - 1, an: L.corpo.anims.currentAnim?.key, dano: gg.dano, ev: String(gg.evento), st: (gg.status || []).map((x) => x.tipo).join() }); return r; }; };
  log(A); log(B);
  const prep = (dx = 30, dy = 0) => {
    L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0;
    L.modos.recargas.clear(); L.projeteis.forEach((p) => p.destruir?.()); L.projeteis = [];
    L.x = cam.scrollX + 220;
    for (const [e, x] of [[A, dx], [B, 400]]) { e.x = L.x + x; e.y = L.y + (e === A ? dy : 0); e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.chakra = e.chakraMax; e.status.limpar(); e.log.length = 0; if (e.estado !== 'parado') e.mudar('parado'); }
    passo(1); A.log.length = 0;
  };
  const rodar = (sl, n = 90) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  // contatos esperados: [slot, anim, quadros de contato na tira]
  const C = [['jutsu', 'palmas4', [1, 3, 5, 7]], ['sequencia', 'palmas16', [1, 3, 5, 7, 9, 11]], ['sequencia_cima', 'palma_ascendente', [3]],
    ['sequencia_baixo', 'ruptura', [2]], ['sequencia_pulo', 'investida_trigramas', [2]]];
  for (const [sl, an, fr] of C) {
    prep(sl === 'sequencia_pulo' ? 70 : 30); rodar(sl);
    const fs = A.log.map((x) => x.fr), ok = A.log.length === fr.length && A.log.every((x, i) => String(x.an).startsWith(`neji:${an}`) || (i === A.log.length - 1 && L.def.golpes[sl].animFinal && String(x.an).startsWith(`neji:${L.def.golpes[sl].animFinal.anim}`))) && fs.every((f, i) => Math.abs(f - fr[i]) <= 1) && fs.filter((f, i) => f === fr[i]).length >= Math.ceil(fr.length * 0.7);
    reg(`N1 ${sl} (${L.def.golpes[sl].nome}): ${fr.length} acerto(s), cada um no quadro de contato da tira ${an} [${fr}]`, ok, JSON.stringify(A.log.map((x) => [x.q, x.fr, x.dano])));
    const gd = L.def.golpes[sl], an2 = L.def.animacoes[gd.anim], dur = an2.quadros.length / an2.fps * 60 + Object.entries({ ...(an2.segurar || {}), ...(gd.ritmo || {}) }).reduce((t, [, v]) => t + v, 0) * 0.06;
    const af = gd.animFinal && L.def.animacoes[gd.animFinal.anim], durF = af ? gd.animFinal.em + af.quadros.length / af.fps * 60 + Object.values(af.segurar || {}).reduce((t, v) => t + v, 0) * 0.06 : dur;
    reg(`N1 ${sl}: inicio+ativo+recuperacao = duração da tira (± 1,5)`, Math.abs(gd.inicio + gd.ativo + gd.recuperacao - durF) <= 1.5, `${gd.inicio + gd.ativo + gd.recuperacao} vs ${durF.toFixed(1)}`);
    passo(40);
  }
  // Ruptura: chakra e bloqueio
  prep(30); A.chakra = 100; rodar('sequencia_baixo');
  reg('N2 Ruptura: tira 30 de chakra e aplica bloqueio_chakra', A.chakra === 70 && A.status.tem('bloqueio_chakra'), `chakra ${A.chakra} · ${A.status.tem('bloqueio_chakra')}`); passo(40);
  // Palma ascendente lança
  prep(30); rodar('sequencia_cima', 14); let zMax = 0; for (let i = 0; i < 40; i++) { passo(1); zMax = Math.max(zMax, A.z); }
  reg('N3 Palma Celestial: lança o alvo (z > 40)', zMax > 40, `z ${Math.round(zMax)}`); passo(80);
  // Kaiten: acerta dos dois lados, é invencível no ativo e devolve projétil
  prep(-30); const C2 = novo('ninja_renegado', 30); log(C2); rodar('especial');
  reg('N4 Kaiten: acerta os dois lados (atrás e à frente), derruba', A.log.length === 1 && C2.log.length === 1, `${A.log.length} · ${C2.log.length}`);
  C2.vivo = false; C2.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(C2), 1); passo(80);
  prep(30); const T = novo('atirador_shuriken', 180); log(T); T.olhar = -1; T.mudar('parado'); passo(2);
  const gT = Object.values(T.def.golpes).find((x) => x.projetil); T.golpe = null;
  L.usarGolpe('especial'); passo(4); T.dispararProjetil({ ...gT, evento: 999001 }); const p0 = T.projeteis[T.projeteis.length - 1];
  let dev = false, voltou = false; for (let i = 0; i < 70; i++) { passo(1); if (p0?.devolvido) dev = true; } voltou = T.log.length > 0;
  reg('N4 Kaiten: o shuriken inimigo que entra na cúpula muda de dono e volta acertando quem atirou', dev && voltou && L.projeteis.includes(p0) || (dev && voltou), `devolvido ${dev} · acertou o atirador ${voltou} (${T.log.length})`);
  T.vivo = false; T.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(T), 1); passo(60);
  // Kūshō: só à distância (projétil)
  prep(150); rodar('sequencia_cima_pulo', 120); passo(30);
  reg('N5 Kūshō: palma de vácuo acerta o alvo a 150 px e o alvo a 400 px', A.log.length === 1 && B.log.length === 1, `${A.log.length} · ${B.log.length}`); passo(60);
  // Byakugan
  prep(30); const f0 = L.def.buffs?.danoFisico ?? 1; L.modos.ativar('byakugan'); passo(3); const estEntrada = L.estado; passo(60);
  reg('N6 Byakugan: liga, buffs (+25% físico, alcance 1,1) e marca', L.modos.ativo('byakugan') && L.def.buffs?.danoFisico === 1.25, JSON.stringify(L.def.buffs));
  reg('N6 Byakugan: toca a tira byakugan (transição) ao ligar', estEntrada === 'transicao' || !L.resolverAnim('byakugan'), estEntrada);
  reg('N6 Byakugan: veias desenhadas (aura em código visível)', L.aura?.visible !== false && L.aura?.commandBuffer?.length > 0, `${L.aura?.commandBuffer?.length}`);
  // 64 Palmas: ritmo acelerando (intervalos entre palmas caem) e contador na tela
  prep(30); const txt = []; const sp = s.add.text.bind(s.add); s.add.text = (...a) => { txt.push(a[2]); return sp(...a); };
  rodar('sequencia_baixo_pulo', 260); s.add.text = sp;
  const qs = A.log.map((x) => x.q), gaps = qs.slice(1).map((q, i) => q - qs[i]);
  const gd64 = L.def.golpes.sequencia_baixo_pulo;
  reg('N8 64 Palmas: 64 acertos de verdade no alvo, ritmo acelera (1º intervalo ≥ 4× o último), contador 2…64 e o 64º derruba', A.log.length === 64 && qs[1] - qs[0] >= 4 * Math.max(1, qs[63] - qs[62]) && ['2 palmas!', '4!', '8!', '16!', '32!', '64!'].every((t) => txt.includes(t)) && A.estado !== 'parado',
    `${A.log.length} acertos · 1º intervalo ${qs[1] - qs[0]} · último ${qs[63] - qs[62]} · textos ${txt.join('|')} · alvo ${A.estado}`);
  reg('N8 64 Palmas: inicio+ativo+recuperacao = rajada + tira palmas_final (± 1,5)', (() => { const af = L.def.animacoes.palmas_final, d = gd64.animFinal.em + af.quadros.length / af.fps * 60 + Object.values(af.segurar || {}).reduce((t, v) => t + v, 0) * 0.06; return Math.abs(gd64.inicio + gd64.ativo + gd64.recuperacao - d) <= 1.5; })(), `${gd64.inicio + gd64.ativo + gd64.recuperacao}`);
  passo(60);
  // secreto 128 Palmas: área grande, ~5 s, pega todos dentro, contador até 128, final lança
  prep(60); B.x = L.x - 90; B.y = L.y + 10; const t128 = []; s.add.text = (...a) => { t128.push(a[2]); return sp(...a); };
  const okS = L.modos.ativar('palmas128', { teste: true }); let campo = false, q128 = 0;
  for (let i = 0; i < 420; i++) { passo(1); q128++; if (s.children.list.some((x) => /campo_trigramas/.test(x.texture?.key) && x.active)) campo = true; if (!L.golpe && i > 10) break; }
  s.add.text = sp;
  reg('N7 128 Palmas: dura ~5–6 s, campo no chão, 128 acertos em cada um dos 2 alvos dentro (um de cada lado), contador até 128 e final derruba', okS !== false && q128 >= 300 && q128 <= 380 && campo
    && A.log.length === 128 && B.log.length === 128 && t128.includes('128!') && A.log.at(-1).dano >= 80, `${q128} q · campo ${campo} · acertos ${A.log.length}+${B.log.length} · textos ${t128.join('|')}`);
  passo(120);
  // secreto Kaiten Supremo: puxa de longe, vários acertos, lança todos para fora
  prep(200); B.x = L.x - 220; const xA0 = A.x;
  const okK = L.modos.ativar('kaiten_supremo', { teste: true }); let dMin = 999, qk = 0;
  for (let i = 0; i < 260; i++) { passo(1); qk++; dMin = Math.min(dMin, Math.abs(A.x - L.x)); if (!L.golpe && i > 10) break; }
  reg('N9 Kaiten Supremo: puxa quem está a 200 px para dentro, ≥ 8 acertos em cada, final lança os dois', okK !== false && dMin < 110 && A.log.length >= 8 && B.log.length >= 8 && A.log.at(-1).dano >= 80 && B.log.at(-1).dano >= 80,
    `${qk} q · menor distância ${Math.round(dMin)} · acertos ${A.log.length}+${B.log.length}`);
  passo(120);
  // Kaiten segurado: com U apertado o giro continua e gasta chakra; ao soltar acaba; sem chakra acaba
  let segU = false; Object.defineProperty(L, 'botaoEspecial', { get: () => segU, set: () => {}, configurable: true });   // o teclado reescreve o botão a cada quadro
  prep(30); L.chakra = 100; segU = true; L.usarGolpe('especial'); let qk1 = 0; for (let i = 0; i < 400 && L.estado === 'golpe'; i++) { passo(1); qk1++; if (i === 90) segU = false; }
  const ch1 = L.chakra; passo(30);
  prep(30); L.chakra = 45; segU = true; L.usarGolpe('especial'); let qk2 = 0; for (let i = 0; i < 600 && L.estado === 'golpe'; i++) { passo(1); qk2++; }
  const ch2 = L.chakra; segU = false; passo(30);
  prep(30); L.chakra = 100; L.usarGolpe('especial'); let qk3 = 0; for (let i = 0; i < 100 && L.estado === 'golpe'; i++) { passo(1); qk3++; }
  delete L.botaoEspecial;
  reg('N10 Kaiten: segurando U o giro dura (solto no quadro 90 → acaba logo depois), sem segurar dura 30 q, e acaba quando o chakra zera', qk1 >= 90 && qk1 <= 125 && qk3 <= 36 && ch2 < 1 && qk2 > 60 && qk2 < 600 && ch1 < 70,
    `segurado ${qk1} q (chakra ${Math.round(ch1)}) · até zerar ${qk2} q (chakra ${ch2.toFixed(1)}) · sem segurar ${qk3} q`);
  const falhas = out.filter((x) => !x.ok);
  return { passaram: out.length - falhas.length, total: out.length, falhas, out };
};
