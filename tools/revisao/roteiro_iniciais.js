// Roteiro das gravações dos 4 iniciais (Naruto, Sasuke, Sakura, Iruka) para os artefatos "Golpes do <nome>".
// Depende de capturar_golpes.js + ncCap.iniciar() já feitos, com ?personagem=<id>.
// Uso: await fetch('/tools/revisao/roteiro_iniciais.js').then(r=>r.text()).then(eval); ncIni.chaves; await ncIni.rodar([...]);
// 'ko' deixa o lutador morto: gravar por último.
window.ncIni = (() => {
  const C = window.ncCap, L = C.L, id = L.def.id, K = C.s.controles[0], Y = 282;
  const G = L.def.golpes || {};
  const bon = () => C.s.inimigos.filter((e) => e.vivo)[0];
  const g = (nome) => () => L.usarGolpe(nome);
  const tempo = (n, f = G) => { const d = f[n] || {}; return (d.inicio || 0) + (d.ativo || 0) + (d.recuperacao || 0); };
  const perto = { naruto: 44, sasuke: 40, sakura: 40, iruka: 42 }[id] || 44;
  const forma = (fid) => () => { L.modos.ativar(fid, { teste: true }); C.P(40); };
  const ligarAmp = (aid) => { const vm = L.def.amplificacoes?.[aid]?.vidaMaxima; L.vida = vm ? Math.floor(L.vidaMax * vm * 0.9) : L.vidaMax; L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); const ok = L.modos.ativar(aid) || L.modos.ativar(aid, { teste: true }); return ok; };   // 2026-12-16: com vidaMaxima (Selo 1) a vida fica abaixo do limite para a entrada tocar (o `teste` pulava a animação)
  const amp = (aid) => [() => ligarAmp(aid), { alvos: [[perto, Y], [perto + 46, Y]] }, 250, (i) => { if (i >= 70 && i < 200) L.atacar(); }];   // 2026-12-15: combo de 5 com a Kyūbi   // 2026-12-12: vida cheia + teste (com 15% de vida o Desgaste.js pintava sujeira e sangue); sem `teste` primeiro, senão Modos.js pula o efeito `aoLigar`
  const e = {};
  // golpe de alcance curto (caixa até ~44 px à frente): alvo colado, senão a gravação mostra o golpe no vazio
  const curto = (d) => d && d.caixa && !d.projetil && !d.deslizeInicial && (d.caixa.x || 0) + (d.caixa.largura || 0) <= 46;
  // combo e golpes do combo
  e.combo = [() => L.atacar(), { alvos: [[perto, Y], [perto + 46, Y]] }, 100, (i) => { if (i < 44) L.atacar(); }];
  for (const a of ['ataque1', 'ataque2', 'ataque3', 'ataque4']) if (G[a]) e[a] = [g(a), { alvos: [[perto, Y]] }, Math.max(50, tempo(a) + 34)];
  // técnicas
  for (const t of ['jutsu', 'especial', 'sequencia', 'sequencia_cima', 'sequencia_baixo', 'sequencia_pulo', 'sequencia_cima_pulo', 'sequencia_baixo_pulo']) {
    if (!G[t]) continue;
    const longe = /pulo/.test(t) && t !== 'sequencia_cima_pulo';
    e[t] = [g(t), { x: t === 'especial' || G[t].salto?.vx < 0 ? 300 : 200, alvos: t === 'especial' ? [[60, Y], [-60, Y]] : curto(G[t]) ? [[perto, Y], [perto + 50, Y]] : longe ? [[110, Y], [170, Y]] : [[64, Y], [114, Y]] }, Math.max(90, tempo(t) + 60)];
  }
  // postura de contra (ex.: Substituição do Iruka): só mostra algo se ele levar um golpe dentro da janela
  for (const t of Object.keys(e)) if (G[t]?.contraPostura) { e[t][1] = { alvos: [[perto, Y]] }; e[t][3] = (i) => { if (i === 12) L.receberGolpe(bon(), { nome: 'tc', dano: 1, empurrao: 4 }); }; }
  if (G.contraSharingan) e.contraSharingan = [g('contraSharingan'), { alvos: [[perto, Y]] }, 70];
  if (G.contraSubstituicao) e.contraSubstituicao = [g('contraSubstituicao'), { alvos: [[perto, Y]] }, 80];
  // movimento e golpes de situação
  e.movimento = [() => {}, { x: 140, alvos: [] }, 200, (i) => { K.k.direita.isDown = i < 60 || (i >= 70 && i < 130); K.correndo = i >= 70 && i < 130; if (i === 150) L.pular(); }];
  e.corrida = [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 140, alvos: [[130, Y]] }, 90, (i) => { K.k.direita.isDown = i < 26; K.correndo = i < 26; if (i === 24) L.atacar(); }];
  e.aereo = [() => L.pular(), { alvos: [[34, Y]] }, 90, (i) => { if (i === 14) L.atacar(); }];
  if (G.bote) e.bote = [g('bote'), { alvos: [[50, Y]] }, 64];
  if (G.giro_baixo) e.giro_baixo = [g('giro_baixo'), { alvos: [[45, Y]] }, 64];
  if (G.aereo_soco) e.aereo_soco = [() => L.pular(), { alvos: [[34, Y]] }, 90, (i) => { if (i === 14) L.usarGolpe('aereo_soco'); }];
  if (G.giro_ar) e.giro_ar = [() => L.pular(), { alvos: [[34, Y]] }, 90, (i) => { if (i === 10) L.atacar(); if (i === 26) L.usarGolpe('giro_ar'); }];
  if (G.aereo_longo) e.aereo_longo = [() => { K.k.direita.isDown = true; K.correndo = true; }, { x: 140, alvos: [[150, Y]] }, 100, (i) => { K.k.direita.isDown = i < 30; K.correndo = i < 30; if (i === 16) L.pular(); if (i === 26) L.usarGolpe('aereo_longo'); }];
  if (G.agarrar_golpe) e.agarrar_golpe = [g('agarrar_golpe'), { alvos: [[26, Y]] }, 60];
  e.carregar_defesa = [() => { L.chakra = 0; }, { alvos: [] }, 150, (i) => { if (i < 70) { L.chakra = Math.min(L.chakra, 60); L.carregar(true); } else if (i === 70) L.carregar(false); K.k.defesa.isDown = i >= 80 && i < 130; }];
  e.dano_caido = [() => L.receberGolpe(bon(), { nome: 't1', dano: 1, atordoamento: 18, empurrao: 6 }), { x: 260, alvos: [] }, 190, (i) => { if (i === 50) L.receberGolpe(bon(), { nome: 't2', dano: 1, empurrao: 6, derruba: true }); }];
  e.vitoria = [() => L.mudar('vitoria'), { alvos: [] }, 80];
  // amplificações, formas e secretos
  const D = window.NC?.Dados || null;
  const amps = Object.keys(L.def.amplificacoes || {}), forms = L.def.transformacoes || {};
  for (const a of amps) e['amp_' + a] = amp(a);
  // 2026-12-16: saída da amplificação (Selo 1 do Sasuke: marcas recolhendo), encerrada como se o tempo acabasse
  for (const a of amps) if (L.def.amplificacoes[a].animSaida) e['amp_' + a + '_fim'] = [() => { L.modos.encerrarAmp(true); }, { alvos: [] }, 80, null, () => { ligarAmp(a); C.P((L.def.amplificacoes[a].quadrosEntrada ?? 46) + 30); }];
  for (const [fid, f] of Object.entries(forms)) {
    e[fid + '_transformar'] = [() => { L.vida = Math.floor(L.vidaMax * Math.min(0.2, forms[fid].vidaMaxima ?? 1)); L.chakra = L.chakraMax; const ok = L.modos.ativar(fid); L.vida = L.vidaMax; return ok; }, { alvos: [[70, Y]] }, 130];   // `teste` dispensa a vida baixa (com vida baixa o Desgaste.js suja o boneco)
    e[fid + '_combo'] = [() => L.atacar(), { alvos: [[perto, Y], [perto + 46, Y]], forma: fid }, 230, (i) => { if (i < 170) L.atacar(); }];   // 2026-12-15: combo de 7 no Manto
    for (const t of Object.keys(f.golpes || {})) {
      if (/^ataque\d$/.test(t) || t === 'corrida' || t === 'aereo') continue;
      const longe = /pulo/.test(t) && t !== 'sequencia_cima_pulo';
      e[fid + '_' + t] = [g(t), { x: t === 'especial' || f.golpes[t].salto?.vx < 0 ? 300 : 200, forma: fid, alvos: t === 'especial' ? [[60, Y], [-60, Y]] : curto(f.golpes[t]) ? [[perto, Y], [perto + 50, Y]] : longe ? [[110, Y], [170, Y]] : [[64, Y], [114, Y]] }, Math.max(90, tempo(t, f.golpes) + 60)];
    }
  }
  const S = L.def.secretos || {};
  for (const [sid, m] of Object.entries(S)) {
    const req = (m.requer || [])[0];
    let dep = null, passos = 240;
    if (m.tipo === 'invocacao') passos = 320;
    if (m.tipo === 'estado') dep = (i) => { if (i >= 40 && i < 80) L.atacar(); if (i === 110) L.usarGolpe('jutsu'); if (i === 180 && m.final) L.modos.usarFinal(m.final.noBotao); };
    if (m.tipo === 'estado') passos = m.final ? 300 : 240;
    e['secreto_' + sid] = [() => L.modos.ativar(sid, { teste: true }), { x: 200, forma: req, alvos: [[80, Y], [140, Y]] }, passos, dep];
  }
  e.ko = [() => { L.vida = 1; L.receberGolpe(bon(), { nome: 'kk', dano: 50, derruba: true }); }, { x: 260, alvos: [] }, 110];
  return { tudo: e, chaves: Object.keys(e), async rodar(chaves) {
    const out = [];
    for (const k of chaves) {
      const [acao, prep, passos, dep, antes] = e[k];
      const { forma: fid, ...p } = prep;
      if (L.forma) L.destransformar(true);
      C.prep({ x: 200, y: 290, ...p }); C.P(30);
      if (fid) { forma(fid)(); L.x = p.x || 200; L.y = 290; L.olhar = 1; C.P(20); }
      if (antes) { antes(); L.x = p.x || 200; L.y = 290; L.olhar = 1; }
      const log = [], vs = C.s.inimigos.filter((x) => x.vivo), v0 = vs.map((x) => x.vida);
      const r = await C.gravar(`${id}_${k}`, acao, { passos, depois: (i) => { const x = `${L.golpe?.nome || L.estado}/${L.animAtual}`; if (log[log.length - 1] !== x) log.push(x); dep && dep(i); } });
      for (const t of Object.values(K.k)) t.isDown = false; K.correndo = false;
      out.push(`${k}: ${r.quadros}q | ${log.slice(0, 7).join(' ')} | ${vs.map((x, i) => Math.round(v0[i] - x.vida)).join(',')}`);
    }
    if (L.forma) L.destransformar(true);
    return out;
  } };
})();
