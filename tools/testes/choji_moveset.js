// Frente 4 — bateria do Chōji (2026-12-13): `await fetch('/tools/testes/choji_moveset.js').then(r=>r.text()).then(eval); await testarChoji()`
// Abra antes com ?fase=campo_treinamento&personagem=choji. Confere: durações = tiras; combo de 5 acertos; Nikudan guiado (vira, muda de
// profundidade, para com Pulo, acerta de novo depois do intervalo); Hari mais forte; Baika cresce ×2 e volta; braço gigante preso à mão;
// pílulas em sequência (verde → amarela ≤60% → Borboleta ≤30%), uma vez por fase; Borboleta com asas, golpes próprios e exaustão no fim.
window.testarChoji = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 30)); }
  const s = g.scene.getScene('Stage');
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  if (L.def.id !== 'choji') return { erro: 'abra com ?fase=campo_treinamento&personagem=choji' };
  g.loop.sleep(); passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx, dy = 0) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 200; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 40);
  const log = (e) => { const o = e.receberGolpe.bind(e); e.log = []; e.receberGolpe = (a, gg) => { const r = o(a, gg); if (r && r !== 'kawarimi') e.log.push({ q: Math.round(L.quadros), fr: L.posTira(), dano: Math.round(gg.dano ?? 0) }); return r; }; };
  log(A);
  const limpa = (e, dx, dy = 0) => { e.x = L.x + dx; e.y = L.y + dy; e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.vida = e.vidaMax; e.status.limpar(); e.golpe = null; e.mudar('parado'); e.olhar = -1; e.log.length = 0; };
  const prep = (dx = 40) => {
    if (L.forma) L.destransformar(true);
    L.modos.encerrarAmp?.(); L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0; L.status.limpar(); L.exaustao = null;
    L.modos.recargas.clear(); L.x = cam.scrollX + 200; L.y = (s.chao.yMin + s.chao.yMax) / 2;
    L.projeteis.filter((p) => p.entidade).forEach((p) => p.destruir?.());
    for (const e of [...s.inimigos]) if (e !== A) { e.vivo = false; e.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(e), 1); }
    limpa(A, dx); passo(30); A.log.length = 0;
  };
  const rodar = (sl, n = 500) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  const dur = (an) => { const a = L.def.animacoes[an]; return a.quadros.length / a.fps * 60 + Object.values(a.segurar || {}).reduce((t, v) => t + v, 0) * 0.06; };
  const sum = (l) => l.reduce((t, v) => t + v, 0);
  // C1: durações
  const fora = ['jutsu', 'sequencia_pulo', 'sequencia_baixo_pulo'];
  const ruins = Object.entries(L.def.golpes).filter(([k, gd]) => !fora.includes(k) && L.def.animacoes[gd.anim]).map(([k, gd]) => { const d = gd.inicio + gd.ativo + gd.recuperacao, t = dur(gd.anim); return Math.abs(d - t) > 2 ? `${k} ${d} vs ${t.toFixed(1)}` : null; }).filter(Boolean);
  const fb = L.modos.buscar?.('borboleta')?.modo || L.def.transformacoes?.borboleta;
  if (fb) for (const [an, q] of [[fb.animEntrada, fb.quadrosEntrada], [fb.animSaida, fb.quadrosSaida]]) if (L.def.animacoes[an] && Math.abs(dur(an) - q) > 2) ruins.push(`${an} ${q} vs ${dur(an).toFixed(1)}`);   // tiras de entrada/fim da Borboleta trocadas pela Frente 1
  reg('C1 inicio+ativo+recuperacao = duração da tira (± 2); entrada/fim da Borboleta = tiras', !ruins.length, ruins.join(' · ') || 'ok');
  // C2: básicos e combo
  const res = {}; for (const sl of ['ataque1', 'ataque2', 'ataque3', 'corrida', 'especial', 'sequencia', 'sequencia_cima', 'sequencia_baixo', 'sequencia_cima_pulo']) { prep(sl === 'sequencia_cima' || sl === 'sequencia_cima_pulo' ? 90 : 40); rodar(sl); res[sl] = A.log.map((x) => x.dano); }
  reg('C2 todos acertam; Combo Akimichi com 5 acertos', Object.values(res).every((l) => l.length) && res.sequencia.length === 5, JSON.stringify(res));
  // C3: Punho Gigante e Braço que Varre com o braço desenhado na tira (sem folha solta)
  prep(90); L.usarGolpe('sequencia_cima'); passo(20); const anC = L.corpo.anims.currentAnim?.key || '', solto = L.projeteis.some((p) => p.supremo === 'bracoGigante'); for (let i = 0; i < 80 && L.estado === 'golpe'; i++) passo(1);
  prep(90); L.usarGolpe('sequencia_cima_pulo'); passo(20); const anV = L.corpo.anims.currentAnim?.key || '', solto2 = L.projeteis.some((p) => p.supremo === 'bracoGigante'); for (let i = 0; i < 80 && L.estado === 'golpe'; i++) passo(1);
  reg('C3 CJ/CK: tiras bubun_punho e bubun_varrer (braço junto do corpo), sem folha de braço solta; ambos acertam', /bubun_punho/.test(anC) && /bubun_varrer/.test(anV) && !solto && !solto2 && res.sequencia_cima.length === 1 && res.sequencia_cima_pulo.length === 1, `${anC} · ${anV} · folha solta ${solto}/${solto2}`);
  // C4: Nikudan guiado
  prep(300); L.usarGolpe('jutsu'); passo(24); const nk = L.nikudan; const anim = L.corpo.anims.currentAnim?.key || '';
  const om = L.mover, forca = {}; L.mover = (dx, dy, c, dt) => om.call(L, forca.dx ?? dx, forca.dy ?? dy, c, dt);   // simula as setas (o controle manda 0 a cada quadro)
  const x0 = L.x; passo(30); const andou = L.x - x0; forca.dx = -1; passo(30); forca.dx = undefined; const virou = L.olhar === -1 && L.x < x0 + andou;
  const y0 = L.y; forca.dy = 1; passo(20); forca.dy = undefined; const desceu = L.y - y0; L.mover = om;
  limpa(A, -30); A.y = L.y; passo(40); const ac = A.log.length;
  L.pular(); passo(2); const parou = !L.nikudan; for (let i = 0; i < 40 && L.estado === 'golpe'; i++) passo(1);
  reg('C4 L Nikudan: rola (tira nikudan_rolar), vira com Trás, muda de profundidade, atropela e Pulo para', !!nk && /nikudan_rolar/.test(anim) && andou > 80 && virou && desceu > 5 && ac >= 1 && parou && L.estado !== 'golpe', `rolar ${anim} · andou ${Math.round(andou)} · virou ${virou} · desceu ${Math.round(desceu)} · acertos ${ac} · parou ${parou} · ${L.estado}`);
  // C5: Nikudan dura 3 s e reacerta só depois do intervalo; Hari bate mais
  prep(60); L.usarGolpe('jutsu'); let qFim = 0; for (let i = 0; i < 260 && L.estado === 'golpe'; i++) { passo(1); A.x = L.x + L.olhar * 6; A.y = L.y; A.z = 0; A.vz = 0; A.mudar?.('parado'); A.invencivel = 0; qFim = i; } const nN = A.log.length, dN = A.log[0]?.dano;
  prep(60); L.usarGolpe('sequencia_pulo'); passo(26); const anH = L.corpo.anims.currentAnim?.key || ''; for (let i = 0; i < 40; i++) { passo(1); A.x = L.x + L.olhar * 6; A.y = L.y; A.z = 0; A.invencivel = 0; } const dH = A.log[0]?.dano; for (let i = 0; i < 200 && L.estado === 'golpe'; i++) passo(1);
  reg('C5 Nikudan ~3 s (acertos espaçados); FK Hari com espinhos (tira própria) bate mais', qFim >= 190 && qFim <= 215 && nN >= 6 && nN <= 10 && /hari/.test(anH) && dH > dN, `dura ${qFim} q · ${nN} acertos · dano ${dN} / Hari ${dH} · ${anH}`);
  // C6: Baika
  prep(80); const e0 = L.corpo.scaleX; L.usarGolpe('sequencia_baixo_pulo'); passo(30); const eG = L.corpo.scaleX; for (let i = 0; i < 200 && L.estado === 'golpe'; i++) passo(1); passo(2); const eF = L.corpo.scaleX;
  const bkD = A.log.map((x) => x.dano);
  reg('C6 BK Baika: cresce ×2, 2 golpes e o pisão (3 acertos), volta ao tamanho', Math.abs(eG / e0 - 2) < 0.05 && Math.abs(eF - e0) < 0.001 && bkD.length === 3, `escala ${e0} → ${eG.toFixed(2)} → ${eF} · ${bkD}`);
  // C7: pílulas
  prep(300); const amSemVerde = L.modos.ativar('pilula_amarela', {}); const v = L.modos.ativar('pilula_verde', {}); passo(70); const bV = { ...L.def.buffs };
  const auraV = s.children.list.some((o) => o.active && o.texture?.key === 'fx:choji_pilula_verde');
  const v2 = (L.modos.encerrarAmp?.(), L.modos.recargas.clear(), L.modos.ativar('pilula_verde', {}));
  L.vida = L.vidaMax * 0.7; const amAlta = L.modos.ativar('pilula_amarela', {}); L.vida = L.vidaMax * 0.55; const am = L.modos.ativar('pilula_amarela', {}); passo(70); const bA = { ...L.def.buffs };
  reg('C7 Pílulas: amarela pede a verde e vida ≤ 60%; verde +20%/+10% com aura no chão; amarela +40%/+20%/+10%; uma vez por fase', amSemVerde === false && v && auraV && v2 === false && amAlta === false && am && bV.danoFisico === 1.2 && bV.resistencia === 1.1 && bA.danoFisico === 1.4 && bA.movimento === 1.1,
    `amarela sem verde ${amSemVerde} · verde ${v} aura ${auraV} · 2ª verde ${v2} · amarela 70% ${amAlta} · amarela ${am} · ${JSON.stringify(bV)} / ${JSON.stringify(bA)}`);
  // C8: Borboleta
  L.vida = L.vidaMax * 0.5; const bAlta = L.modos.ativar('borboleta', {}); L.vida = L.vidaMax * 0.25; const bo = L.modos.ativar('borboleta', {});
  const ex = () => s.children.list.filter((o) => o.active && o.texture?.key === 'fx:choji_borboleta_explosao_chao').length;
  const anEnt = (passo(20), L.corpo.anims.currentAnim?.key || ''); passo(20); const asasEsc = !L.asasSpr, ex1 = ex(); passo(40); const asasCresce = !L.asasSpr, ex2 = ex(); passo(35);
  const labaredasFim = !(L.kyuubiFx > 0);
  const asas = !L.asasSpr, anP = L.corpo.anims.currentAnim?.key || '';
  const verm = () => s.children.list.filter((o) => o.active && /choji_pilula/.test(o.texture?.key || '')).length, auraR = verm();
  const bB = { ...L.def.buffs }; const gB = L.def.golpes;
  // C9 (rodada "mais rápido, forte e com chakra"): aura azul atrás do corpo, golpes da forma casando com as tiras aceleradas, cancelamento livre na recuperação
  const aura = L.auraChk, auraOk = !!aura?.visible && aura.depth < L.corpo.depth && aura.commandBuffer?.length > 0;
  const durB = (an) => { const x = L.def.animacoes['borboleta_' + an], sg = x.segurar || {}; return x.quadros.reduce((t, _, i) => t + 1000 / x.fps + (sg[i] ?? 0), 0) * 0.06; };
  const tempos = Object.entries(gB).filter(([k]) => k !== 'aereo').map(([k, g]) => [k, g.inicio + g.ativo + g.recuperacao - durB(g.anim)]).filter(([, d]) => d < -1 || d > 5).map(([k, d]) => `${k} ${d.toFixed(1)}`);
  L.golpe = null; L.mudar('parado'); L.chakra = L.chakraMax; L.modos.recargas.clear(); L.usarGolpe('ataque1'); let cRec = false;
  for (let i = 0; i < 30 && L.estado === 'golpe'; i++) { passo(1); if (L.cancelavel) { cRec = true; break; } }
  const cSeq = cRec && L.usarGolpe('sequencia') && L.golpe?.nome === 'sequencia'; for (let i = 0; i < 80 && L.estado === 'golpe'; i++) passo(1);
  reg('C9 Borboleta forte e ágil: aura azul atrás do corpo, golpes = tiras aceleradas, recuperação cancelável em sequência, golpes pesados com rastro/impacto azul', auraOk && !tempos.length && cRec && cSeq && gB.ataque1.rastro === 'soco' && gB.sequencia_baixo_pulo.pausa >= 14 && bB.corrida === 1.1,
    `aura ${auraOk} · tempos fora ${tempos.join(', ') || 'ok'} · cancelável ${cRec} → sequência ${cSeq} · pausa Chōdan ${gB.sequencia_baixo_pulo.pausa}`);
  L.golpe = null; L.mudar('parado'); limpa(A, 50); L.chakra = L.chakraMax; rodar('sequencia_baixo_pulo'); const chodan = A.log.map((x) => x.dano);
  L.formaQ = 1e9; L.formaRestante = 0; if (L.forma) { L.destransformar(); } passo(5);
  const exa = !!L.exaustao, anE = L.corpo.anims.currentAnim?.key || '', asasSaindo = true; passo(15); const semAsas = !L.asasSpr; passo(70); const anDepois = L.corpo.anims.currentAnim?.key || '';
  const tentou = L.usarGolpe('ataque1'); passo(320); const fimExa = L.corpo.anims.currentAnim?.key || '';
  reg('C8 Borboleta: pede vida ≤ 30%; entrada borboleta_transformar (explosões azuis q39/q69, sem aura depois; asas só nas tiras, nenhuma folha solta), fim borboleta_fim, buffs +80%/+15%/+45%, Chōdan; no fim 5 s de exaustão (sem golpes)', bAlta === false && bo && asas && /borboleta_/.test(anP) && bB.danoFisico === 1.8 && bB.movimento === 1.45 && gB.sequencia_baixo_pulo.nome === 'Chōdan Bakugeki' && chodan.length === 1 && chodan[0] >= 144 && /borboleta_transformar/.test(anEnt) && asasEsc && ex1 === 1 && asasCresce && ex2 >= 1 && labaredasFim && auraR === 0 && exa && /borboleta_fim/.test(anE) && asasSaindo && semAsas && !/borboleta_/.test(anDepois) && !tentou,
    `vida 50% ${bAlta} · ${bo} · asas ${asas} · ${anP} · ${JSON.stringify(bB)} · Chōdan ${chodan} · entrada ${anEnt} · asas escondidas ${asasEsc} · explosões ${ex1}/${ex2} · crescendo ${asasCresce} · labaredas acabam ${labaredasFim} · aura no chão ${auraR} · exausto ${exa} ${anE} → ${anDepois} · asas encolhendo ${asasSaindo} → somem ${semAsas} · golpe na exaustão ${tentou} · depois ${fimExa}`);
  g.loop.wake();
  return { passaram: out.filter((r) => r.ok).length, total: out.length, falhas: out.filter((r) => !r.ok), todos: out };
};
