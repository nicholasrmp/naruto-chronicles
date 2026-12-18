// Frente 4 — bateria da Hinata (2026-12-13): `await fetch('/tools/testes/hinata_moveset.js').then(r=>r.text()).then(eval); await testarHinata()`
// Abra antes com ?fase=campo_treinamento&personagem=hinata. Confere: acertos no quadro de contato de cada tira (nota hinata_arte_para_frente4.md);
// duração dos golpes = duração das tiras; J3 deixa o ataque lento (sem folha de som); Tenketsu bloqueia o chakra 3 s (3,9 com Byakugan);
// Investida esquiva; Defesa Circular devolve a kunai; Rokujūyon acerta dos dois lados por ~3 s; Palma Ascendente lança; Byakugan liga os buffs.
window.testarHinata = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 30)); }
  const s = g.scene.getScene('Stage');
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  if (L.def.id !== 'hinata') return { erro: 'abra com ?fase=campo_treinamento&personagem=hinata' };
  g.loop.sleep(); passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx, dy = 0) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 220; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 40), B = novo('ninja_renegado', -40);
  const log = (e) => { const o = e.receberGolpe.bind(e); e.log = []; e.receberGolpe = (a, gg) => { const r = o(a, gg); if (r && r !== 'kawarimi') e.log.push({ q: Math.round(L.quadros), fr: L.posTira(), dano: Math.round(gg.dano ?? 0) }); return r; }; };
  log(A); log(B);
  const prep = (dxA = 40, dxB = 600) => {
    L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0; L.status.limpar();
    L.modos.recargas.clear(); L.x = cam.scrollX + 220;
    for (const [e, x] of [[A, dxA], [B, dxB]]) { e.x = L.x + x; e.y = L.y; e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.chakra = e.chakraMax; e.vida = e.vidaMax; e.status.limpar(); e.golpe = null; e.mudar('parado'); e.olhar = x > 0 ? -1 : 1; }
    passo(1); A.log.length = 0; B.log.length = 0;
  };
  const rodar = (sl, n = 400) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  const dur = (an) => { const a = L.def.animacoes[an]; return a.quadros.length / a.fps * 60 + Object.values(a.segurar || {}).reduce((t, v) => t + v, 0) * 0.06; };
  // H1: acertos nos quadros de contato da tira
  const esperado = [['ataque1', [2]], ['ataque2', [1]], ['ataque3', [2]], ['corrida', [2]], ['especial', [3]], ['jutsu', [0, 4]], ['sequencia', [1, 5, 9, 10, 14, 15]], ['sequencia_cima', [3]], ['sequencia_baixo', [1, 4, 6]], ['sequencia_pulo', [6]]];
  for (const [sl, fr] of esperado) {
    prep(sl === 'sequencia_pulo' ? 110 : sl === 'especial' ? 70 : 40);
    if (sl === 'corrida') L.mudar('correr');
    rodar(sl);
    const fs = A.log.map((x) => x.fr);
    reg(`H1 ${sl} (${L.def.golpes[sl].nome}): acerto(s) nos quadros [${fr}] da tira ${L.def.golpes[sl].anim}`, JSON.stringify(fs) === JSON.stringify(fr), JSON.stringify(A.log.map((x) => [x.q, x.fr, x.dano])));
    passo(40);
  }
  // H2: duração dos golpes = tiras (o Rokujūyon é mais longo de propósito: laço de 3 s)
  const ruins = Object.entries(L.def.golpes).filter(([k]) => k !== 'sequencia_baixo_pulo').map(([k, gd]) => { const d = gd.inicio + gd.ativo + gd.recuperacao, t = dur(gd.anim); return Math.abs(d - t) > 2 ? `${k} ${d} vs ${t.toFixed(1)}` : null; }).filter(Boolean);
  reg('H2 inicio+ativo+recuperacao = duração da tira (± 2)', !ruins.length, ruins.join(' · ') || 'ok');
  // H3: combo do J encadeia e o J3 deixa o ataque lento, sem a folha de som do Dosu
  prep(40); const ct = s.controles[0].k; const nomes = [];
  for (let i = 0; i < 120; i++) { if (i % 8 === 0) ct.ataque._justDown = true; passo(1); if (L.golpe && nomes[nomes.length - 1] !== L.golpe.anim) nomes.push(L.golpe.anim); }
  passo(30);
  reg('H3 J, J, J encadeia ataque1 → ataque2 → ataque3; o alvo fica com ataque lento (surdez 0,75) sem folha', nomes.slice(0, 3).join(',') === 'ataque1,ataque2,ataque3' && A.status.tem('surdez') && !A.status.fx.get('surdez') && A.velAtq() < 1, `${nomes} · surdez ${A.status.tem('surdez')} · vel ${A.velAtq?.()}`);
  // H4: Tenketsu: 3 s sem chakra; com Byakugan 30% mais
  prep(40); rodar('sequencia_baixo'); const q0 = A.status.ativos.get('bloqueio_chakra')?.qMax ?? 0; A.chakra = A.chakraMax;
  const usou = A.usarGolpe('jutsu'); A.golpe = null; A.mudar('parado');
  passo(40); L.modos.ativar('byakugan', { teste: true }); passo(2); prep(40); rodar('sequencia_baixo'); const q1 = A.status.ativos.get('bloqueio_chakra')?.qMax ?? 0;
  reg('H4 Tenketsu: bloqueio_chakra 3 s (golpe com chakra recusado); com Byakugan 3,9 s; pontos selados no peito', q0 === 180 && !usou && Math.abs(q1 - 234) <= 1, `q ${q0} · usou ${usou} · Byakugan q ${q1}`);
  // H5: Byakugan: buffs, veias e fim
  const b = L.def.buffs || {};
  reg('H5 Byakugan: +20% dano do Jūken, +15% velocidade de ataque, +30% janela de defesa', L.modos.ativo('byakugan') && b.danoFisico === 1.2 && b.velAtaque === 1.15 && b.janelaDefesa === 1.3, JSON.stringify(b));
  L.modos.encerrarAmp?.(); passo(2);
  // H6: Investida com esquiva: invencível no começo, avança, acerta
  prep(110); const x0 = L.x; L.usarGolpe('sequencia_pulo'); passo(6); const inv = L.invencivel > 0; for (let i = 0; i < 80 && L.estado === 'golpe'; i++) passo(1);
  reg('H6 Investida: invencível até o bote, avança e acerta', inv && L.x - x0 > 40 && A.log.length === 1, `inv ${inv} · avanço ${Math.round(L.x - x0)} · ${A.log.length}`);
  // H7: Defesa Circular: acerta dos dois lados e devolve a kunai
  prep(200, -40); B.olhar = 1; A.olhar = -1; A.chakra = A.chakraMax; A.usarGolpe('jutsu'); let p = null;
  for (let i = 0; i < 60 && !(p = A.projeteis.find((x) => x.vivo && Math.abs(x.x - L.x) < 120)); i++) passo(1);
  L.usarGolpe('sequencia_cima_pulo'); let devolvida = false; for (let i = 0; i < 40; i++) { passo(1); if (L.projeteis.some((x) => x.devolvido)) devolvida = true; }
  reg('H7 Defesa Circular: devolve a kunai e acerta quem está atrás', devolvida && B.log.length >= 1, `kunai ${!!p} · devolvida ${devolvida} · atrás ${B.log.length}`);
  passo(60);
  // H8: Rokujūyon: esfera ~3 s, acerta dos dois lados (16 palmas), a tira faz laço e termina
  prep(35, -35); const q8 = L.relogio; L.usarGolpe('sequencia_baixo_pulo'); let lacos = 0, ult = 0, fmax = 0;
  for (let i = 0; i < 260 && L.estado === 'golpe'; i++) { passo(1); const f = L.posTira(); if (f < ult && f >= 5) lacos++; ult = f; fmax = Math.max(fmax, f); }
  const d8 = Math.round(L.relogio - q8);
  reg('H8 Rokujūyon: 16 palmas na frente e atrás, ~3,2 s, laço nos quadros 5–10 e fim da tira', A.log.length === 16 && B.log.length === 16 && d8 >= 180 && d8 <= 205 && lacos >= 4 && fmax === L.def.animacoes.rokujuyon.quadros.length - 1, `frente ${A.log.length} · atrás ${B.log.length} · ${d8} q · laços ${lacos} · último quadro ${fmax}`);
  // H9: Palma Ascendente lança
  prep(40); L.usarGolpe('sequencia_cima'); let zmax = 0; for (let i = 0; i < 70; i++) { passo(1); zmax = Math.max(zmax, A.z); }
  reg('H9 Palma Ascendente: lança o alvo (z > 40)', zmax > 40, `z ${Math.round(zmax)}`);
  // H10: aéreo acerta alvo no chão
  prep(40); ct.pulo._justDown = true; let ua = false; for (let i = 0; i < 90; i++) { passo(1); if (!ua && L.z > 30) { ct.ataque._justDown = true; ua = true; } }
  reg('H10 Palma aérea: acerta alvo no chão', A.log.length >= 1, `${A.log.length}`);
  // H11: secreto Punhos dos Leões Gêmeos: avança ~110 px, 3 socos curtos + o grande (q15 da tira) que lança; dura ~2,8 s
  prep(140); const x11 = L.x, q11 = L.relogio; L.modos.ativar('leoes_gemeos', { teste: true }); let z11 = 0, fr11 = [];
  for (let i = 0; i < 260 && (L.estado === 'golpe' || i < 5); i++) { passo(1); z11 = Math.max(z11, A.z); }
  const d11 = Math.round(L.relogio - q11), dn = A.log.map((x) => x.dano);
  reg('H11 Leões Gêmeos: avança, 4 acertos (o último nos q15, ≥ 150 de dano, lança), ~2,8 s', A.log.length === 4 && A.log[3].fr === 15 && A.log[0].fr === 11 && dn[3] >= 150 && z11 > 30 && L.x - x11 > 60 && d11 >= 155 && d11 <= 185,
    `${JSON.stringify(A.log.map((x) => [x.q, x.fr, x.dano]))} · z ${Math.round(z11)} · avanço ${Math.round(L.x - x11)} · ${d11} q`);
  g.loop.wake();
  return { passaram: out.filter((r) => r.ok).length, total: out.length, falhas: out.filter((r) => !r.ok), todos: out };
};
