// Frente 4 — bateria do Jiraiya (2026-12-14): `await fetch('/tools/testes/jiraiya_moveset.js').then(r=>r.text()).then(eval); await testarJiraiya()`
// Abra antes com ?fase=campo_treinamento&personagem=jiraiya. Confere: durações = tiras (normal e Sábio); acertos; Endan queima; óleo deixa
// "oleado" e o fogo seguinte explode (+60%); Yomi Numa deixa lento e envenenado com o pântano sob o alvo; Ranjishigami puxa e derruba;
// Hari Jizō invencível com agulhas; Rasengan na palma; Modo Sábio (buffs, tiras sabio_*, golpes próprios); Gamayu Endan e Gamarinshō.
window.testarJiraiya = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 30)); }
  const s = g.scene.getScene('Stage');
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  if (L.def.id !== 'jiraiya') return { erro: 'abra com ?fase=campo_treinamento&personagem=jiraiya' };
  g.loop.sleep(); passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx, dy = 0) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 160; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 40);
  const log = (e) => { const o = e.receberGolpe.bind(e); e.log = []; e.receberGolpe = (a, gg) => { const v0 = e.vida, r = o(a, gg); if (r && r !== 'kawarimi') e.log.push({ q: Math.round(L.quadros), dano: Math.round(v0 - e.vida) }); return r; }; };
  log(A);
  const limpa = (e, dx, dy = 0) => { e.x = L.x + dx; e.y = L.y + dy; e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.vida = e.vidaMax; e.status.limpar(); e.golpe = null; e.mudar('parado'); e.olhar = -1; e.log && (e.log.length = 0); };
  const extras = [];
  const prep = (dx = 40) => {
    L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0; L.status.limpar();
    L.modos.recargas.clear(); L.x = cam.scrollX + 160; L.y = (s.chao.yMin + s.chao.yMax) / 2;
    for (const e of extras.splice(0)) { e.vivo = false; e.corpo?.setVisible(false); const i = s.inimigos.indexOf(e); if (i >= 0) s.inimigos.splice(i, 1); }
    limpa(A, dx); passo(30); A.log.length = 0;
  };
  const rodar = (sl, n = 500) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  const dur = (an) => { const a = L.def.animacoes[an], sg = a.segurar || {}; return a.quadros.reduce((t, _, i) => t + 1000 / a.fps + (sg[i] ?? 0), 0) * 0.06; };
  const fxVivos = (k) => s.children.list.filter((o) => o.active && o.visible !== false && o.texture?.key === k).length;
  const anim = (gd, pref = '') => (L.def.animacoes[pref + gd.anim] ? pref + gd.anim : gd.anim);
  const conferir = (golpes, pref) => Object.entries(golpes).filter(([k, gd]) => gd.anim && L.def.animacoes[anim(gd, pref)] && !gd.animTroca).map(([k, gd]) => { const d = gd.inicio + gd.ativo + gd.recuperacao, t = dur(anim(gd, pref)); return Math.abs(d - t) > 2 ? `${pref}${k} ${d} vs ${t.toFixed(1)}` : null; }).filter(Boolean);
  const D = L.def;

  // J1 durações (normal e Sábio)
  const ruins = [...conferir(D.golpes, ''), ...conferir(D.transformacoes.sabio.golpes, 'sabio_'), ...conferir(D.secretos.gamarinsho.golpes, 'sabio_'), ...conferir(D.secretos.odama_gigante.golpes, 'sabio_')];
  reg('J1 inicio+ativo+recuperacao = duração da tira (± 2), normal e Sábio', !ruins.length, ruins.join(' · ') || 'ok');

  // J2 acertos dos golpes de perto
  const res = {}; for (const sl of ['ataque1', 'ataque2', 'ataque3', 'corrida', 'especial', 'sequencia', 'sequencia_cima', 'sequencia_baixo_pulo']) { prep(sl === 'sequencia_cima' ? 70 : 40); rodar(sl); res[sl] = A.log.map((x) => x.dano); }
  reg('J2 golpes de perto acertam; Combo Sannin 3, Hari Jizō 2, Ranjishigami 3', Object.values(res).every((l) => l.length) && res.sequencia.length === 3 && res.especial.length === 2 && res.sequencia_cima.length === 3, JSON.stringify(res));

  // J3 Endan: projétil da boca, queima
  prep(150); L.usarGolpe('jutsu'); let projY = null, endan = 0; for (let i = 0; i < 120 && L.estado === 'golpe'; i++) { passo(1); const p = L.projeteis?.[0]; if (p && projY == null) projY = Math.round(L.y - (p.z ?? 0)); endan = Math.max(endan, fxVivos('fx:jiraiya_endan')); } passo(40);
  reg('J3 L Katon Endan: bola de fogo sai da boca (~95 px acima dos pés), acerta e queima', A.log.length >= 1 && A.status.tem('queimadura') && endan >= 1, `acertos ${A.log.map((x) => x.dano)} · queimadura ${A.status.tem('queimadura')} · folha endan ${endan} · altura na saída ${projY != null ? Math.round(L.y - projY) : '-'}`);

  // J4 óleo + fogo
  prep(150); rodar('sequencia_pulo'); passo(60); const oleado = A.status.tem('oleado'), poca = fxVivos('fx:jiraiya_oleo_poca'); A.log.length = 0;
  rodar('jutsu'); passo(40); const dOleo = A.log[0]?.dano, semOleo = !A.status.tem('oleado'), expl = true;
  prep(150); rodar('jutsu'); passo(40); const dSeco = A.log[0]?.dano;
  reg('J4 FK Óleo: alvo "oleado" com poça; o fogo seguinte bate ~60% mais e consome o óleo', oleado && poca >= 1 && dOleo >= dSeco * 1.45 && semOleo, `oleado ${oleado} · poça ${poca} · Endan ${dSeco} → ${dOleo} · óleo consumido ${semOleo}`);

  // J5 Yomi Numa
  prep(80); L.usarGolpe('sequencia_baixo'); let pant = 0; for (let i = 0; i < 120 && L.estado === 'golpe'; i++) { passo(1); pant = Math.max(pant, fxVivos('fx:jiraiya_pantano')); }
  const len = A.status.tem('lentidao'), ven = A.status.tem('veneno'); passo(60); const pantDepois = fxVivos('fx:jiraiya_pantano');
  reg('J5 BJ Yomi Numa: pântano à frente e sob o alvo; lento e envenenado 4 s', len && ven && pant >= 2 && pantDepois >= 1, `lento ${len} · veneno ${ven} · pântanos ${pant} (1 s depois ${pantDepois})`);

  // J6 Ranjishigami puxa e derruba
  prep(90); const xA0 = A.x; L.usarGolpe('sequencia_cima'); let xMin = A.x; for (let i = 0; i < 120 && L.estado === 'golpe'; i++) { passo(1); if (L.quadros < 52) xMin = Math.min(xMin, A.x); }
  const caiu = ['caido', 'derrubado', 'no_ar', 'levantando'].includes(A.estado) || A.z > 0 || A.estado === 'caindo';
  reg('J6 CJ Ranjishigami: cabelo alcança ~90 px, 3 chicotadas (q6, q9, q12), puxa o alvo e a última derruba', xA0 - xMin >= 25 && A.log.length === 3 && caiu, `puxou ${Math.round(xA0 - xMin)} px · acertos ${A.log.map((x) => x.dano)} · estado ${A.estado}`);

  // J7 Hari Jizō: invencível e agulhas
  prep(40); L.usarGolpe('especial'); let inv = 0, agu = 0; for (let i = 0; i < 120 && L.estado === 'golpe'; i++) { passo(1); if (L.quadros > 5 && L.quadros < 58 && L.invencivel > 0) inv++; agu = Math.max(agu, fxVivos('fx:jiraiya_agulhas')); }
  prep(40); const B = novo('ninja_renegado', -40); log(B); extras.push(B); B.x = L.x - 40; B.y = L.y; passo(2); rodar('especial');
  reg('J7 U Hari Jizō: invencível durante a bola, explosão de agulhas, acerta também atrás', inv >= 35 && agu >= 1 && B.log.length >= 1, `quadros invencível ${inv} · agulhas ${agu} · atrás ${B.log.map((x) => x.dano)}`);

  // J8 Rasengan na palma e Gamaken
  prep(70); L.usarGolpe('sequencia_baixo_pulo'); let ras = 0, naPalma = false, carga = 0; for (let i = 0; i < 120 && L.estado === 'golpe'; i++) { passo(1); carga = Math.max(carga, fxVivos('fx:jiraiya_rasengan_carga')); const r = s.children.list.find((o) => o.active && o.texture?.key === 'fx:jiraiya_rasengan'); if (r) { ras++; const p = L.pontoTiraAtual('maos'); if (p && Math.abs(r.x - (L.x + L.olhar * p[0])) <= 2 && Math.abs(r.y - (L.y - L.z - p[1])) <= 2) naPalma = true; } }
  const lancou = A.log.length && A.log[0].dano > 50;
  reg('J8 BK Rasengan na palma (segue a mão) e acerta forte; carga na palma antes', ras > 10 && naPalma && carga >= 1 && lancou, `carga ${carga} · rasengan ${ras} quadros na palma ${naPalma} · dano ${A.log[0]?.dano ?? '-'}`);

  // J8b CK Gamaken lutador: surge na fumaça, anda até o inimigo, ataca (2 acertos por ataque, estocada derruba), ~10 s no campo e some
  prep(260); L.usarGolpe('sequencia_cima_pulo'); let gkE = null, anims = new Set(), fum0 = 0, qFim = null, xIni = null;
  for (let i = 0; i < 760; i++) { passo(1); const e = L.projeteis.find((p) => p.gamakenLutador); if (e && !gkE) { gkE = e; xIni = Math.round(e.x); } if (e?.spr?.visible) anims.add(e.spr.anims.currentAnim?.key); fum0 = Math.max(fum0, fxVivos('fx:jiraiya_gamaken_sapo')); if (gkE && !gkE.vivo && qFim == null) qFim = i; if (i % 90 === 0 && !['parado', 'andar'].includes(A.estado)) { A.mudar('parado'); A.z = 0; } if (i % 60 === 0) { A.x = Math.max(A.x, L.x + 200); A.y = L.y; } }
  reg('J8b CK Gamaken: sapo lutador surge na fumaça, anda, ataca várias vezes e some depois de ~10 s', gkE && anims.has('gamaken:andar') && anims.has('gamaken:ataque1') && A.log.length >= 4 && fum0 >= 1 && qFim != null && qFim >= 580 && qFim <= 640, `anims ${[...anims]} · acertos ${A.log.map((x) => x.dano)} · fumaça ${fum0} · sumiu no tique ${qFim} · surgiu em x ${xIni != null ? xIni - Math.round(L.x) : "-"}`);

  // J9 Modo Sábio
  prep(60); const v0 = L.def.buffs ? { ...L.def.buffs } : null; const okS = L.modos.ativar('sabio', {}); let fumE = 0; for (let i = 0; i < 100; i++) { passo(1); fumE = Math.max(fumE, fxVivos('fx:fumaca_grande')); }
  const tiraP = L.nomeTira(), bf = { ...L.def.buffs };
  reg('J9 Modo Sábio (I+O ↑ ↑ L): entrada com fumaça, tira sabio_parado, buffs', okS && fumE >= 1 && /^sabio_/.test(tiraP) && bf.danoFisico === 1.5 && bf.danoJutsu === 1.6 && bf.alcance === 1.25, `ativou ${okS} · fumaça ${fumE} · tira ${tiraP} · ${JSON.stringify(bf)}`);

  // J10 golpes do Sábio
  const resS = {}; const tiras = {};
  for (const sl of ['especial', 'sequencia', 'sequencia_baixo', 'sequencia_pulo', 'sequencia_cima_pulo', 'sequencia_baixo_pulo', 'jutsu', 'sequencia_cima']) {
    L.golpe = null; L.mudar('parado'); L.chakra = L.chakraMax; L.modos.recargas.clear(); L.olhar = 1; limpa(A, ['jutsu', 'sequencia_cima'].includes(sl) ? 130 : sl === 'sequencia_pulo' ? 120 : 45); passo(20); A.log.length = 0;
    L.usarGolpe(sl); tiras[sl] = new Set(); for (let i = 0; i < 300 && L.estado === 'golpe'; i++) { passo(1); tiras[sl].add(L.nomeTira()); } passo(40); resS[sl] = A.log.map((x) => x.dano);
  }
  const todasS = Object.values(tiras).every((t) => [...t].every((n) => /^sabio_/.test(n)));
  reg('J10 Sábio: todos os 8 golpes acertam e usam só tiras sabio_*; Kebari com várias agulhas', Object.values(resS).every((l) => l.length) && todasS && resS.sequencia_cima.length >= 3, `${JSON.stringify(resS)} · tiras sabio ${todasS}`);

  // J11 Gamarinshō (precisa do Sábio)
  prep(90); const C = novo('ninja_renegado', 160, 15); log(C); extras.push(C); C.x = L.x + 160; C.y = L.y + 15; passo(2);
  const okG = L.modos.ativar('gamarinsho', {}); let gm = 0, esc = false; for (let i = 0; i < 200 && L.estado === 'golpe'; i++) { passo(1); gm = Math.max(gm, fxVivos('fx:jiraiya_gamarinsho_grande')); if (s.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.fillAlpha >= 0.3)) esc = true; }
  const par = A.status.tem('paralisia') && C.status.tem('paralisia');
  for (let i = 0; i < 200 && L.estado === 'golpe'; i++) passo(1); L.modos.cairForma(true); passo(80); const fora = !/^sabio_/.test(L.nomeTira() || '');
  reg('J11 Secreto Gamarinshō (só no Sábio): tela escura, sapos cantores, paralisa a área', okG && gm >= 1 && par && esc, `ativou ${okG} · fx ${gm} · paralisia A ${A.status.tem('paralisia')} C ${C.status.tem('paralisia')} · escuro ${esc} · saiu do Sábio ${fora}`);

  // J12 Gamayu Endan
  prep(120); const D2 = novo('ninja_renegado', 260, -10); log(D2); extras.push(D2); D2.x = L.x + 260; D2.y = L.y - 10; L.vida = L.vidaMax;
  const fimS = L.modos.ativo?.('sabio'); const okY = L.modos.ativar('gamayu_endan', {}); let tor = 0, fogoJ = false, invT = false, invF = 0;
  const cx = cam.scrollX + cam.width / 2; A.x = cx + 120; A.y = L.y; D2.x = cx + 280; let bocaX = null;
  for (let i = 0; i < 640; i++) { passo(1); if (L.nomeTira() === 'invocar') invT = true; invF = Math.max(invF, fxVivos('fx:jiraiya_invocacao')); A.x = cx + 120; if (bocaX == null) { const t = s.children.list.find((o) => o.active && o.texture?.key === 'fx:jiraiya_gamayu_endan'); if (t) bocaX = Math.round(t.x - cx); } tor = Math.max(tor, fxVivos('fx:jiraiya_gamayu_endan')); if (L.nomeTira() === 'katon') fogoJ = true; }
  const hY = A.log.map((x) => x.dano), hD = D2.log.length;
  reg('J12 Secreto Gamayu Endan: Gamabunta cospe a torrente de fogo (~5 s), vários tiques + final forte, o Jiraiya invoca (selo no chão) e cospe junto', okY && invT && invF >= 1 && tor >= 1 && hY.length >= 7 && hY[hY.length - 1] > 50 && hD >= 7 && fogoJ, `ativou ${okY} (sábio antes ${fimS}) · invocar ${invT} selo ${invF} · torrente ${tor} · acertos A ${hY} · D ${hD} · Jiraiya katon ${fogoJ} · boca a ${bocaX} px do centro`);

  // J13 Ōdama gigante (2º secreto, só no Sábio): esfera enorme acima da mão, esmaga no chão, área dos dois lados
  prep(90); const E = novo('ninja_renegado', -70); log(E); extras.push(E); E.x = L.x - 70; E.y = L.y; passo(2);
  const okNs = L.modos.ativar('odama_gigante', {});
  L.modos.usados.delete('sabio'); L.modos.ativar('sabio', {}); for (let i = 0; i < 100; i++) passo(1); limpa(A, 90); E.x = L.x - 70; E.y = L.y; E.vida = E.vidaMax; E.log.length = 0; L.chakra = L.chakraMax; L.modos.recargas.clear();
  const okO = L.modos.ativar('odama_gigante', {}); let esf = 0, imp = 0, escO = false, tiraO = new Set();
  for (let i = 0; i < 220 && (i < 5 || L.estado === 'golpe'); i++) { passo(1); tiraO.add(L.nomeTira()); esf = Math.max(esf, fxVivos('fx:jiraiya_odama_gigante')); imp = Math.max(imp, fxVivos('fx:jiraiya_odama_gigante_impacto')); if (s.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.fillAlpha >= 0.3)) escO = true; }
  passo(30); const dO = A.log[0]?.dano ?? 0;
  reg('J13 Secreto Ōdama gigante (só no Sábio): esfera acima da mão, impacto grande dos dois lados, tela escura', !okNs && okO && tiraO.has('sabio_odama_gigante') && esf >= 1 && imp >= 1 && escO && dO > 150 && E.log.length >= 1, `fora do Sábio ${okNs} · ativou ${okO} · esfera ${esf} impacto ${imp} · escuro ${escO} · dano frente ${dO} atrás ${E.log.map((x) => x.dano)}`);
  L.modos.cairForma(true); passo(60);

  g.loop.wake();
  const ok = out.filter((r) => r.ok).length;
  return { resumo: `${ok}/${out.length}`, falhas: out.filter((r) => !r.ok), todos: out };
};
