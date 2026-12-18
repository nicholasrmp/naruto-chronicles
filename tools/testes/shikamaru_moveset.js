// Frente 4 — bateria do Shikamaru (2026-12-13): `await fetch('/tools/testes/shikamaru_moveset.js').then(r=>r.text()).then(eval); await testarShikamaru()`
// Abra antes com ?fase=campo_treinamento&personagem=shikamaru. Confere: acertos nos quadros de contato das tiras; duração = tiras; Kagemane prende
// 5 s com a sombra; Ramificação prende até 5; armadilha prende quem pisa (máx. 3); Kubi Shibari (+30% em quem está preso); tronco explosivo
// (reaparece nas costas e o tronco explode 1 s depois); U contra-ataca atrás do atacante; Concentração (+40% alcance, −20% custo); Xeque-Mate.
window.testarShikamaru = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 30)); }
  const s = g.scene.getScene('Stage');
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  if (L.def.id !== 'shikamaru') return { erro: 'abra com ?fase=campo_treinamento&personagem=shikamaru' };
  g.loop.sleep(); passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx, dy = 0) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 200; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 40);
  const extras = [];
  const log = (e) => { const o = e.receberGolpe.bind(e); e.log = []; e.receberGolpe = (a, gg) => { const r = o(a, gg); if (r && r !== 'kawarimi') e.log.push({ q: Math.round(L.quadros), fr: L.posTira(), dano: Math.round(gg.dano ?? 0) }); return r; }; };
  log(A);
  const limpa = (e, dx, dy = 0) => { e.x = L.x + dx; e.y = L.y + dy; e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.vida = e.vidaMax; e.status.limpar(); e.status.imuneControle = 0; e.status.imune?.clear?.(); e.golpe = null; e.mudar('parado'); e.olhar = -1; e.log.length = 0; };
  const prep = (dx = 40) => {
    const est = L.modos.estado?.(); if (est) L.modos.encerrarSec(est, 'fim');
    L.modos.encerrarAmp?.(); L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0; L.status.limpar();
    L.modos.recargas.clear(); L.x = cam.scrollX + 200; L.y = (s.chao.yMin + s.chao.yMax) / 2;
    L.projeteis.filter((p) => p.entidade).forEach((p) => p.destruir?.());
    for (const e of [...s.inimigos]) if (e !== A && !extras.includes(e)) { e.vivo = false; e.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(e), 1); }   // ondas da fase que nasceram no meio do teste
    limpa(A, dx); extras.forEach((e) => limpa(e, 600));
    passo(30); A.log.length = 0;
  };
  const rodar = (sl, n = 500) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  const dur = (an) => { const a = L.def.animacoes[an]; return a.quadros.length / a.fps * 60 + Object.values(a.segurar || {}).reduce((t, v) => t + v, 0) * 0.06; };
  const preso = (e) => e.status.tem('sombra');
  // S1: contato nos quadros das tiras
  const esp = [['ataque1', [0, 1]], ['ataque2', [0]], ['ataque3', [1, 2]], ['corrida', [2]], ['sequencia', [1, 3, 5, 6, 7]]];
  for (const [sl, fr] of esp) {
    prep(40); rodar(sl);
    const got = A.log.map((x) => x.fr);
    reg(`S1 ${sl} (${L.def.golpes[sl].nome}): acerta nos quadros de contato [${fr}] da tira ${L.def.golpes[sl].anim}`, got.length && got.every((f) => fr.includes(f)) && (sl !== 'sequencia' || got.length === 5), JSON.stringify(A.log.map((x) => [x.q, x.fr, x.dano])));
  }
  // S2: duração dos golpes = tiras (os de pose segurada ficam de fora)
  const fora = ['especial', 'jutsu', 'sequencia_cima_pulo', 'sequencia_baixo_pulo', 'sequencia_pulo'];
  const ruins = Object.entries(L.def.golpes).filter(([k, gd]) => !fora.includes(k) && L.def.animacoes[gd.anim]).map(([k, gd]) => { const d = gd.inicio + gd.ativo + gd.recuperacao, t = dur(gd.anim); return Math.abs(d - t) > 2 ? `${k} ${d} vs ${t.toFixed(1)}` : null; }).filter(Boolean);
  reg('S2 inicio+ativo+recuperacao = duração da tira (± 2)', !ruins.length, ruins.join(' · ') || 'ok');
  // S3: Kagemane (L) prende 5 s, com linha e poça
  prep(150); L.usarGolpe('jutsu'); let kq = null; for (let i = 0; i < 80; i++) { passo(1); if (kq == null && preso(A)) kq = Math.round(L.quadros); }
  const kg = L.projeteis.find((p) => p.alvosK); const lin = kg?.presos?.[0]?.linha, poca = kg?.presos?.[0]?.poca;
  const linOk = lin?.visible && lin.texture?.key === 'fx:shikamaru_sombra_linha' && Math.abs(lin.x - L.x) < 3, pocaOk = poca?.texture?.key === 'fx:shikamaru_sombra_poca';
  const qSt = A.status.get('sombra')?.qMax; passo(200); const ainda = preso(A); passo(140); const solto = !preso(A);
  reg('S3 Kagemane: a sombra corre 150 px, prende ~5 s (linha até o Shikamaru e poça nos pés); o Shikamaru fica livre', kq != null && linOk && pocaOk && Math.abs(qSt - 300) < 4 && ainda && solto && L.estado !== 'golpe', `prende no q${kq} · linha ${linOk} · poça ${pocaOk} · ${qSt} q · ainda ${ainda} · solto ${solto}`);
  // S4: longe demais não prende
  prep(300); rodar('jutsu'); passo(30);
  reg('S4 Kagemane: alvo a 300 px (alcance 240) não é preso', !preso(A), `${preso(A)}`);
  // S5: Ramificação prende até 5
  while (extras.length < 5) { const e = novo('ninja_renegado', 600); log(e); extras.push(e); }
  prep(120); const pos = [[90, -20], [140, 20], [180, -10], [210, 14], [240, 0]];
  [A, ...extras].slice(0, 6).forEach((e, i) => limpa(e, i < 5 ? pos[i][0] : 230, i < 5 ? pos[i][1] : 30));
  L.usarGolpe('sequencia_cima_pulo'); for (let i = 0; i < 90; i++) passo(1);
  const nPresos = [A, ...extras].filter(preso).length, kr = L.projeteis.find((p) => p.alvosK && p.vivo), ram = kr?.presos?.filter((k) => k.linha?.visible && k.linha.texture?.key === 'fx:shikamaru_sombra_linha').length;
  reg('S5 Ramificação: prende 5 inimigos (o 6º fica livre), uma linha de sombra até cada preso', nPresos === 5 && ram === 5, `presos ${nPresos} · ${ram}`);
  // S6: armadilha (BJ) prende quem pisa; máx. 3
  prep(600); rodar('sequencia_baixo'); const arm = L.projeteis.find((p) => p.armadilhaSombra && p.vivo);
  const blusa = arm.blusa?.texture?.key === 'fx:shikamaru_paraquedas' && (arm.y - arm.blusa.y) > 45; limpa(A, 300); A.x = arm.x + 4; A.y = arm.y; passo(10);
  const pisou = preso(A), d6 = A.log.length;
  for (let i = 0; i < 3; i++) { L.modos.recargas.clear(); L.x += 70; rodar('sequencia_baixo'); }
  const vivas = L.projeteis.filter((p) => p.armadilhaSombra && p.vivo).length;
  reg('S6 Armadilha de Sombra: blusa-paraquedas pairando ~60 px; quem pisa a sombra fica preso (3 s); no máximo 3', blusa && pisou && d6 === 1 && vivas === 3 && Math.abs((A.status.get('sombra')?.qMax ?? 0) - 180) < 4, `blusa ${blusa} · preso ${pisou} · ${d6} acerto · ${vivas} vivas · ${A.status.get('sombra')?.qMax} q`);
  // S7: Kubi Shibari, +30% em quem está preso
  prep(120); rodar('sequencia_baixo_pulo'); const livre = A.log.map((x) => x.dano), fxK = true;
  prep(120); rodar('jutsu'); passo(10); const estava = preso(A); A.log.length = 0; L.modos.recargas.clear(); rodar('sequencia_baixo_pulo'); const presoD = A.log.map((x) => x.dano);
  const sum = (l) => l.reduce((t, v) => t + v, 0);
  reg('S7 Kubi Shibari: 4 apertos (o último derruba); +30% se o alvo estava preso', livre.length === 4 && estava && presoD.length === 4 && Math.abs(sum(presoD) / sum(livre) - 1.3) < 0.05 && ['caido', 'lancado', 'voando'].includes(A.estado), `livre ${livre} · preso ${presoD} · ${A.estado}`);
  // S8: FK tronco explosivo
  prep(110); const x0 = L.x; L.usarGolpe('sequencia_pulo'); passo(4);
  const atras = (L.x - A.x) > 10 && L.olhar === -1, tronco = L.projeteis.find((p) => p.c?.atraso && p.vivo);
  for (let i = 0; i < 80 && L.estado === 'golpe'; i++) passo(1); const chute = A.log.length;
  limpa(A, 0); A.x = x0 + 10; A.log.length = 0; passo(70); const exp = A.log.length;
  reg('S8 Tronco Explosivo: reaparece nas costas do inimigo, chuta (q4 da tira) e o tronco explode no lugar 1 s depois', atras && !!tronco && chute === 1 && exp === 1, `atrás ${atras} · tronco ${!!tronco} · chute ${chute} · explosão ${exp}`);
  // S9: U contra-ataque
  prep(60); L.usarGolpe('especial'); passo(30); A.olhar = -1; A.usarGolpe('ataque1'); for (let i = 0; i < 40; i++) passo(1);
  const contra = L.golpe?.nome || L.estado, xC = L.x;
  for (let i = 0; i < 60 && L.estado === 'golpe'; i++) passo(1);
  reg('S9 U Contra-ataque Estratégico: golpe na postura vira tronco, reaparece atrás e chuta', contra === 'contraEstrategico' && A.log.length >= 1 && L.vida === L.vidaMax, `${contra} · Shikamaru x ${Math.round(xC - A.x)} do alvo · ${A.log.length} acerto · vida ${L.vida}/${L.vidaMax}`);
  // S10: Concentração e Xeque-Mate
  prep(130); const semReq = L.modos.ativar('xeque_mate', {}); const okC = L.modos.ativar('concentracao', {}); passo(40);
  const b = L.def.buffs, custo = L.custoEfetivo(L.def.golpes.jutsu);
  prep2: { L.golpe = null; L.mudar('parado'); limpa(A, 300); L.modos.recargas.clear(); }
  L.usarGolpe('jutsu'); passo(20); const k10 = L.projeteis.find((p) => p.alvosK && p.vivo); const d10 = { alc: k10?.alc, n: k10?.alvosK?.length, ax: Math.round(A.x - L.x), est: A.estado };
  const tl = []; for (let i = 0; i < 90; i++) { passo(1); if (i % 6 === 0) { const k = L.projeteis.find((p) => p.alvosK); tl.push((k ? k.fase[0] + Math.round(k.len) : '-') + (preso(A) ? 'S' : '') + A.estado.slice(0, 3)); } } const longe = preso(A); d10.tl = tl.join(' ');
  reg('S10 Concentração: +40% alcance (prende a 300 px), −20% custo, −15% recarga', okC && b.alcanceSombra === 1.4 && custo === 16 && b.cooldown === 0.85 && longe, `${okC} · ${JSON.stringify(b)} · custo ${custo} · preso a 300 ${longe} · ${JSON.stringify(d10)}`);
  L.golpe = null; L.mudar('parado'); passo(5); limpa(A, 110, -10); limpa(extras[0], 200, 16); L.chakra = L.chakraMax; L.modos.recargas.clear();
  const okX = L.modos.ativar('xeque_mate', {}); let presosX = 0, puxou = false, noCentro = null, etq = 0, qExp = null, estX = ''; const ax0 = A.x;
  for (let i = 0; i < 460 && L.estado === 'golpe'; i++) { passo(1); if (i === 120) presosX = [A, extras[0]].filter(preso).length; if (i === 250) puxou = Math.abs(A.x - ax0) > 10; const xm = L.projeteis.find((p) => p.c?.raioCentro && p.vivo); if (xm && i === 280) noCentro = Math.round(Math.hypot(A.x - xm.x, A.y - xm.y)); if (qExp == null && A.log.some((l) => l.dano >= 100)) qExp = i; if (qExp != null && i === qExp + 10) estX = A.estado; etq = Math.max(etq, s.children.list.filter((o) => o.texture?.key === 'fx:etiqueta_explosiva' && o.active).length); }
  passo(5);
  const rede = true, cai = ['caido', 'lancado', 'voando', 'levantando'].includes(estX), danoX = sum(A.log.map((x) => x.dano));
  reg('S11 Xeque-Mate: pede a Concentração; prende os da área, arrasta até as etiquetas e explode (o golpe mais forte)', semReq === false && okX && presosX === 2 && puxou && noCentro != null && noCentro <= 20 && etq === 0 && qExp >= 290 && cai && danoX >= 150, `sem Concentração ${semReq} · ${okX} · presos ${presosX} · arrastou ${puxou} · ao centro ${noCentro} px · etiquetas no chão ${etq} · explode q${qExp} · ${estX} · dano ${danoX}`);
  prep(160); L.usarGolpe('sequencia_cima'); passo(26); const kn = L.projeteis.filter((p) => p.obj?.texture?.key === 'fx:kunai_explosiva_voo'); const rot = kn.map((p) => p.obj.rotation); passo(6); const rot2 = kn.map((p) => p.obj.rotation);
  reg('S12 Kunais Explosivas: 3 kunais retas (fx:kunai_explosiva_voo), sem girar', kn.length === 3 && rot.every((r, i) => r === rot2[i]), `${kn.length} kunais · rotação ${rot.map((r) => r.toFixed(2))} → ${rot2.map((r) => r.toFixed(2))}`);
  for (let i = 0; i < 60 && L.estado === 'golpe'; i++) passo(1);
  g.loop.wake();
  extras.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(e), 1); });
  return { passaram: out.filter((r) => r.ok).length, total: out.length, falhas: out.filter((r) => !r.ok), todos: out };
};
