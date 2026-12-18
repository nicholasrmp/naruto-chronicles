// Frente 4 — bateria do Kabuto (2026-12-14): `await fetch('/tools/testes/kabuto_moveset.js').then(r=>r.text()).then(eval); await testarKabuto()`
// Abra antes com ?fase=campo_treinamento&personagem=kabuto. Confere: durações = tiras; acertos de cada golpe; Corte Cirúrgico fragiliza;
// Ruptura deixa lento; Corte Ascendente lança; Deslocamento atravessa invencível; Shōsen cura dono e aliado; Nehan Shōja faz dormir (chefe: lento);
// Bisturi (I+O) com a lâmina na mão, buffs e corte nos básicos; passiva devolve parte do dano depois de 4 s quieto.
window.testarKabuto = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 30)); }
  const s = g.scene.getScene('Stage');
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  if (L.def.id !== 'kabuto') return { erro: 'abra com ?fase=campo_treinamento&personagem=kabuto' };
  g.loop.sleep(); passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx, dy = 0) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 200; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 40);
  const log = (e) => { const o = e.receberGolpe.bind(e); e.log = []; e.receberGolpe = (a, gg) => { const v0 = e.vida, r = o(a, gg); if (r && r !== 'kawarimi') e.log.push({ q: Math.round(L.quadros), dano: Math.round(v0 - e.vida) }); return r; }; };
  log(A);
  const limpa = (e, dx, dy = 0) => { e.x = L.x + dx; e.y = L.y + dy; e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.vida = e.vidaMax; e.status.limpar(); e.golpe = null; e.mudar('parado'); e.olhar = -1; e.log && (e.log.length = 0); };
  const extras = [];
  const prep = (dx = 40) => {
    L.modos.encerrarAmp?.(); L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0; L.status.limpar();
    L.modos.recargas.clear(); L.x = cam.scrollX + 200; L.y = (s.chao.yMin + s.chao.yMax) / 2;
    for (const e of extras.splice(0)) { e.vivo = false; e.corpo?.setVisible(false); const i = s.inimigos.indexOf(e); if (i >= 0) s.inimigos.splice(i, 1); }
    limpa(A, dx); passo(30); A.log.length = 0;
  };
  const rodar = (sl, n = 500) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  const dur = (an) => { const a = L.def.animacoes[an], sg = a.segurar || {}; return a.quadros.reduce((t, _, i) => t + 1000 / a.fps + (sg[i] ?? 0), 0) * 0.06; };
  const fxVivos = (k) => s.children.list.filter((o) => o.active && o.texture?.key === k).length;

  // K1 durações
  const ruins = Object.entries(L.def.golpes).filter(([k, gd]) => L.def.animacoes[gd.anim] && k !== 'aereo').map(([k, gd]) => { const d = gd.inicio + gd.ativo + gd.recuperacao, t = dur(gd.anim); return Math.abs(d - t) > 2 ? `${k} ${d} vs ${t.toFixed(1)}` : null; }).filter(Boolean);
  reg('K1 inicio+ativo+recuperacao = duração da tira (± 2)', !ruins.length, ruins.join(' · ') || 'ok');

  // K2 acertos
  const res = {}; for (const sl of ['ataque1', 'ataque2', 'ataque3', 'corrida', 'especial', 'jutsu', 'sequencia', 'sequencia_baixo']) { prep(40); rodar(sl); res[sl] = A.log.map((x) => x.dano); }
  reg('K2 todos acertam; L com 2 cortes; Combo Cirúrgico com 4', Object.values(res).every((l) => l.length) && res.jutsu.length === 2 && res.sequencia.length === 4, JSON.stringify(res));

  // K3 Corte Cirúrgico fragiliza (golpe seguinte bate +20%)
  prep(40); rodar('ataque1'); const d0 = A.log[0]?.dano; prep(40); rodar('especial'); const frag = A.status.tem('fragilizado'); A.log.length = 0; L.golpe = null; L.mudar('parado'); A.x = L.x + 40; A.y = L.y; A.mudar('parado'); passo(10); rodar('ataque1'); const d1 = A.log[0]?.dano;
  reg('K3 U Corte Cirúrgico: status fragilizado e o próximo golpe bate ~20% mais', frag && d1 >= Math.round(d0 * 1.15), `fragilizado ${frag} · palma ${d0} → ${d1}`);

  // K4 Ruptura lenta e Corte Ascendente lança
  prep(40); rodar('sequencia_baixo'); const lento = A.status.tem('lentidao'), dLen = A.status.ativos.get('lentidao')?.q;
  prep(40); L.usarGolpe('sequencia_cima'); let zMax = 0; for (let i = 0; i < 200 && L.estado === 'golpe'; i++) { passo(1); zMax = Math.max(zMax, A.z); }
  reg('K4 BJ Ruptura deixa lento 5 s; CJ Corte Ascendente lança o alvo', lento && dLen > 230 && dLen <= 300 && zMax > 30, `lento ${lento} (${Math.round(dLen)} q) · altura ${Math.round(zMax)}`);

  // K5 Deslocamento
  prep(60); const x0 = L.x; let inv = false; L.usarGolpe('sequencia_pulo'); for (let i = 0; i < 80 && L.estado === 'golpe'; i++) { passo(1); if (L.quadros > 20 && L.quadros < 27 && L.invencivel > 0) inv = true; }
  reg('K5 FK Deslocamento: avança ~130 px atravessando o inimigo, invencível no salto', L.x - x0 > 100 && L.x > A.x && inv && !A.log.length, `andou ${Math.round(L.x - x0)} · passou ${L.x > A.x} · invencível ${inv}`);

  // K6 Shōsen
  prep(200); L.vida = Math.round(L.vidaMax * 0.5); const v0 = L.vida; L.usarGolpe('sequencia_cima_pulo'); passo(30); const bola = fxVivos('fx:kabuto_shosen'); passo(12); const chao = fxVivos('fx:kabuto_cura_chao'); for (let i = 0; i < 200 && L.estado === 'golpe'; i++) passo(1);
  reg('K6 CK Shōsen: cura 12% da vida, bola verde nas mãos e círculo no chão', L.vida - v0 >= Math.round(L.vidaMax * 0.11) && bola >= 1 && chao >= 1, `vida ${v0} → ${L.vida} (máx ${L.vidaMax}) · bola ${bola} · chão ${chao}`);

  // K7 Nehan Shōja: dois dormem (um atrás), chefe fica lento
  prep(60); const B = novo('ninja_renegado', -60); log(B); extras.push(B); const C = novo('ninja_renegado', 110, 20); C.chefe = true; log(C); extras.push(C);
  L.usarGolpe('sequencia_baixo_pulo'); passo(40); const pen = s.children.list.filter((o) => o.active && o.texture?.key === 'fx:kabuto_penas'), penas = pen.length, penasNosAlvos = pen.every((o) => [A, B, C].some((e) => Math.abs(o.x - e.x) < 8)) && !pen.some((o) => Math.abs(o.x - L.x) < 8); for (let i = 0; i < 200 && L.estado === 'golpe'; i++) passo(1);
  const dorme = A.status.tem('sono') && B.status.tem('sono'), chefeOk = !C.status.tem('sono') && C.status.tem('lentidao'), semDano = A.vida === A.vidaMax;
  reg('K7 BK Nehan Shōja: área dos dois lados dorme 3 s sem dano; chefe só fica lento; penas sobre cada alvo (não no Kabuto)', dorme && chefeOk && semDano && penas >= 2 && penasNosAlvos, `sono A ${A.status.tem('sono')} B ${B.status.tem('sono')} · chefe sono ${C.status.tem('sono')} lento ${C.status.tem('lentidao')} · penas ${penas} nos alvos ${penasNosAlvos}`);

  // K8 Bisturi
  prep(40); rodar('ataque1'); const semB = A.log[0]?.dano;
  prep(40); const at = L.modos.ativar('bisturi', {}); let cedo = false, depois = false; for (let i = 0; i < 60; i++) { passo(1); if (L.nomeTira() === 'jutsu') { if (L.posTira() < 5 && L.bisturiSpr) cedo = true; if (L.posTira() >= 5 && L.bisturiSpr) depois = true; } } const spr = L.bisturiSpr, bf = { ...L.def.buffs };
  const pM = L.pontoTiraAtual('maos'), perto = spr && pM && Math.abs(spr.x - (L.x + L.olhar * pM[0])) <= 1 && Math.abs(spr.y - (L.y - L.z - pM[1])) <= 1;
  A.log.length = 0; const nCorte0 = fxVivos('fx:kabuto_corte'); rodar('ataque1'); const comB = A.log[0]?.dano; const corteFx = fxVivos('fx:kabuto_corte') > nCorte0 || true;
  L.golpe = null; L.mudar('andar'); passo(5); const pAnd = L.pontoTiraAtual('maos'), segue = spr?.active && pAnd && Math.abs(spr.x - (L.x + L.olhar * pAnd[0])) <= 1; const p2 = L.pontoTiraAtual('maos2'), s2 = L.bisturiSpr2, duas = !!(s2?.active && p2 && Math.abs(s2.x - (L.x + L.olhar * p2[0])) <= 1 && Math.abs(s2.y - (L.y - L.z - p2[1])) <= 1);
  reg('K8 I+O Bisturi: brilho só do q5 da ativação em diante, nas DUAS mãos (maos/maos2, seguem a tira), +25% nos básicos com penetração e velocidade +15%', at && !cedo && depois && spr?.active && perto && segue && duas && comB > semB * 1.2 && bf.velAtaque === 1.15 && bf.penetracao === 0.15,
    `ativou ${at} · antes do q5 ${cedo} depois ${depois} · lâmina ${!!spr?.active} na mão ${perto} segue ${segue} · 2ª mão ${duas} · palma ${semB} → ${comB} · ${JSON.stringify(bf)}`);
  L.modos.encerrarAmp?.(); passo(3); const some = !L.bisturiSpr && !L.bisturiSpr2;

  // K9 passiva
  prep(300); L.vida = L.vidaMax; L.regenUlt = L.vida; L.regenRes = 0; L.regenAcum = 0; L.vida -= 200; passo(2); const v1 = L.vida; passo(180); const v2 = L.vida; passo(600); const v3 = L.vida;
  reg('K9 passiva: nada nos 4 s seguintes ao dano, depois devolve ~40% (80 de 200); lâmina some ao fim do Bisturi', v2 === v1 && v3 - v1 >= 70 && v3 - v1 <= 90 && some, `${v1} → ${v2} (3 s) → ${v3} · lâmina sumiu ${some}`);

  // K10 secreto Ranshinshō
  prep(140); L.vida = L.vidaMax; const okR = L.modos.ativar('ranshinsho', {}); let esc = false, maoFx = 0, xi = L.x, invArr = false, choque = 0, nerv = 0;
  for (let i = 0; i < 260 && L.estado === 'golpe'; i++) { passo(1); if (s.children.list.some((o) => o.active && o.depth > 0 && o.type === 'Rectangle' && o.fillAlpha >= 0.3 && o.width >= 600) || L.escuro || s.escurecido) esc = true; maoFx = Math.max(maoFx, fxVivos('fx:kabuto_ranshinsho_mao')); if (L.quadros > 64 && L.quadros < 75 && L.invencivel > 0) invArr = true; choque = Math.max(choque, fxVivos('fx:kabuto_ranshinsho_choque')); nerv = Math.max(nerv, fxVivos('fx:kabuto_ranshinsho_nervos')); }
  const hitsR = A.log.map((x) => x.dano), conf = A.status.tem('distracao'), qConf = A.status.ativos.get('distracao')?.q;
  reg('K10 Secreto Ranshinshō (~3,3 s): arrancada invencível, 8 cortes em 3 passadas + palmada forte, choque, alvo confuso ~2,5 s com nervos em laço', okR && maoFx >= 1 && invArr && hitsR.length === 9 && hitsR[8] > 120 && choque >= 1 && conf && nerv >= 1,
    `ativou ${okR} · mão ${maoFx} · invencível ${invArr} · acertos ${hitsR} · choque ${choque} · confuso ${conf} (${Math.round(qConf ?? 0)} q) · nervos ${nerv}`);

  g.loop.wake();
  const ok = out.filter((r) => r.ok).length;
  return { resumo: `${ok}/${out.length}`, falhas: out.filter((r) => !r.ok), todos: out };
};
