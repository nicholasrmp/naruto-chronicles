// Teste do Lote 1 (Tecla O e parser I+O) — docs/SPEC_comandos_formas.md §4. Cobre T1.1 a T1.8.
// Uso no console (jogo aberto em qualquer cena):
//   await fetch('/tools/testes/comandos.js').then(r=>r.text()).then(eval); await testarComandos('naruto')
// Devolve { total, passaram, falhas: [teste...], tudo: [{ teste, ok, obtido }], erros: [...] }.
// Avança o jogo com game.step (não depende de requestAnimationFrame) e aperta as teclas do P1 por dentro.
window.testarComandos = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'comandos');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { bus, EV } = await import('/src/core/EventBus.js');
  const { BOTOES_CONTROLE, SEQUENCIAS, JANELA_COMANDO, JANELA_ACORDE } = await import('/src/combat/ControleJogador.js');
  const { CONTROLES } = await import('/src/core/constantes.js');
  let s, L, C, k;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  const tecla = (n, q = 2) => { k[n]._justDown = true; k[n].isDown = true; passo(q); k[n].isDown = false; passo(1); };
  // aperta uma tecla por 1 quadro e SEGURA (isDown fica ligado até soltar()) — usado para I segurado
  const aperta = (n) => { k[n]._justDown = true; k[n].isDown = true; passo(1); };
  const solta = (n) => { k[n].isDown = false; };
  const iniciar = () => {
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens: [id] }); passo(5);
    s = g.scene.getScene('Stage');
    L = s.jogadores[0]; C = s.controles[0]; k = C.k;
    let m = 0; while (!s.inimigos.some((e) => e.vivo) && m < 900) { k.direita.isDown = true; passo(1); m++; }
    soltar(); passo(50);
  };
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
  const prep = (dist = 120) => {
    soltar(); passo(80);
    if (L.forma) L.destransformar();
    C.cmd = null; C.buffer.length = 0; C.qChakra = -999;
    L.projeteis.filter((p) => p.lutar).forEach((p) => p.destruir());
    L.vida = L.vidaMax; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 0; L.fogo = 0; L.guarda = L.guardaMax ?? 100;
    L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0];
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; if (e.estado !== 'parado') e.mudar('parado');
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 200), cam + 520); L.x = e.x - dist; L.y = e.y; L.z = 0; L.olhar = 1; e.olhar = -1;
    passo(3);
    return e;
  };
  const eventos = [], dicas = [];
  const aoCmd = (d) => eventos.push(d), aoDica = (d) => dicas.push(d.texto);
  bus.on(EV.COMANDO, aoCmd); bus.on(EV.DICA, aoDica);
  const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); };   // I segurado + O no quadro seguinte
  const acorde = () => { k.defesa.isDown = true; k.chakra._justDown = true; k.chakra.isDown = true; passo(1); k.chakra.isDown = false; };

  const Save = NC.Save;
  const aquece = () => { g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key)); g.scene.start('Stage', { faseId: fase, personagens: [id] }); };
  aquece();
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  iniciar();
  const forma = L.def.transformacoes?.k1;
  const tinha = Save.dados.liberados.includes(forma?.desbloqueio);
  if (forma?.desbloqueio && !tinha) Save.dados.liberados.push(forma.desbloqueio);

  // ---------- T1.1 ----------
  tentar('T1.1', () => {
    prep(); L.chakra = 10; tecla('chakra', 1); passo(2);
    const liga = L.estado === 'carregar'; const c1 = L.chakra; passo(30);
    reg('T1.1 O liga a carga e o chakra sobe', liga && L.estado === 'carregar' && L.chakra > c1, `${L.estado} · chakra ${Math.round(c1)}→${Math.round(L.chakra)}`);
    tecla('chakra', 1); passo(2); reg('T1.1 O de novo desliga', L.estado !== 'carregar', L.estado);
    tecla('chakra', 1); passo(10); const l2 = L.estado === 'carregar'; tecla('ataque', 1); passo(2);
    reg('T1.1 Ataque desliga', l2 && L.estado !== 'carregar', `ligou ${l2} · depois ${L.estado}`);
    passo(40); L.mudar('parado'); passo(2);
    tecla('chakra', 1); passo(10); const l3 = L.estado === 'carregar'; tecla('defesa', 1); passo(2);
    reg('T1.1 Defesa desliga', l3 && L.estado !== 'carregar', `ligou ${l3} · depois ${L.estado}`);
    prep(); L.chakra = 10; tecla('defesa'); tecla('pulo'); tecla('ataque'); passo(20);
    reg('T1.1 I→K→J não carrega mais', L.estado !== 'carregar' && L.chakra - 10 < 5, `${L.estado} · chakra ${L.chakra.toFixed(1)} (a carga daria +15; regeneração passiva é ~2/s)`);
    prep(); tecla('defesa', 1); tecla('pulo', 1); passo(2);
    reg('T1.1 Pulo logo depois de Defesa pula', L.estado === 'pulo' && L.z > 0, `${L.estado} z=${L.z.toFixed(1)}`);
    prep(); L.chakra = L.chakraMax - 3; tecla('chakra', 1); passo(120);
    reg('T1.1 para sozinha com chakra cheio', L.estado === 'parado' && L.chakra >= L.chakraMax, `${L.estado} · ${Math.round(L.chakra)}`);
  });

  // ---------- T1.2 ----------
  tentar('T1.2', () => {
    const esperados = [
      ['frente+J', 'sequencia', () => { tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); }],
      ['frente+K', 'sequencia_pulo', () => { tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); }],
      ['baixo+J', 'sequencia_baixo', () => { tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); }],
      ['baixo+K', 'sequencia_baixo_pulo', () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); }],
      ['cima+J', 'sequencia_cima', () => { tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); }],
      ['cima+K', 'sequencia_cima_pulo', () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); }],
      ['L', 'jutsu', () => { tecla('jutsu', 1); }],
      ['U', 'especial', () => { tecla('especial', 1); }],
    ];
    for (const depois of [false, true]) for (const [nome, golpe, fn] of esperados) {
      prep(120);
      if (depois) { abrir(); tecla('direita', 1); solta('defesa'); passo(2); if (C.cmd) reg('T1.2 modo cancelado antes do slot', false, 'cmd ainda aberto'); L.chakra = L.chakraMax; }
      fn();
      reg(`T1.2 slot ${nome}${depois ? ' depois de modo comando cancelado' : ''} → ${golpe}`, L.golpe?.nome === golpe, `${L.estado}/${L.golpe?.nome}`);
    }
  });

  // ---------- T1.3 ----------
  tentar('T1.3', () => {
    prep(200); L.vida = Math.floor(L.vidaMax * 0.25); dicas.length = 0;
    abrir(); tecla('baixo', 1); const antes = L.forma?.id;
    // o segundo baixo: forma tem que ligar NO quadro dele (um passo de 1 quadro)
    k.baixo._justDown = true; k.baixo.isDown = true; passo(1); k.baixo.isDown = false;
    reg('T1.3 I+O, baixo, baixo com vida ≤ 30% liga o k1 no quadro do 2º baixo', !antes && L.forma?.id === 'k1' && !C.cmd, `antes ${antes} · forma ${L.forma?.id} · cmd ${!!C.cmd}`);
    soltar(); prep(200); dicas.length = 0;
    abrir(); tecla('baixo', 1); tecla('baixo', 1); passo(2);
    reg('T1.3 com vida alta não liga nada e mostra dica', !L.forma && dicas.includes('Vida alta demais') && !C.cmd, `forma ${L.forma?.id} · dicas ${dicas.join('|')}`);
    soltar();
  });

  // ---------- T1.4 ----------
  tentar('T1.4', () => {
    prep(200); L.vida = Math.floor(L.vidaMax * 0.2); eventos.length = 0;
    abrir(); tecla('baixo', 1); passo(JANELA_COMANDO + 3);
    const ult = eventos[eventos.length - 1];
    reg('T1.4 I+O, baixo + janela estourada: nada dispara', !L.forma && !C.cmd && ult && ult.aberto === false, `forma ${L.forma?.id} · cmd ${!!C.cmd} · último evento ${JSON.stringify(ult)}`);
    soltar(); prep(200); L.vida = Math.floor(L.vidaMax * 0.2);
    abrir(); const abertoAntes = !!C.cmd; k.direita._justDown = true; k.direita.isDown = true; passo(1); k.direita.isDown = false;
    reg('T1.4 I+O, frente cancela no quadro', abertoAntes && !C.cmd && !L.forma, `aberto antes ${abertoAntes} · cmd depois ${!!C.cmd} · forma ${L.forma?.id}`);
    soltar(); prep(200); abrir(); passo(JANELA_COMANDO + 3);
    reg('T1.4 I+O sozinho (sem comando vazio) estoura e fecha', !C.cmd && !L.forma, `cmd ${!!C.cmd}`);
    soltar();
  });

  // ---------- T1.5 ----------
  tentar('T1.5', () => {
    prep(200); eventos.length = 0; const x0 = L.x; abrir();
    k.esquerda._justDown = true; k.esquerda.isDown = true; passo(1); k.esquerda.isDown = false; passo(2);
    const ev = eventos.find((e) => e.aberto && e.passos.length);
    reg('T1.5 olhando à direita, esquerda registra "tras"; não vira nem anda', ev?.passos[0] === 'tras' && L.olhar === 1 && Math.abs(L.x - x0) < 0.5, `passo ${ev?.passos} · olhar ${L.olhar} · dx ${(L.x - x0).toFixed(2)}`);
    soltar(); prep(200); eventos.length = 0; L.olhar = -1; abrir();
    k.esquerda._justDown = true; k.esquerda.isDown = true; passo(1); k.esquerda.isDown = false;
    const ev2 = eventos.find((e) => e.aberto && e.passos.length);
    reg('T1.5 olhando à esquerda, esquerda registra "frente"', ev2?.passos[0] === 'frente', `passo ${ev2?.passos}`);
    soltar();
  });

  // ---------- T1.6 ----------
  tentar('T1.6', () => {
    prep(200); abrir(); const abriu = !!C.cmd;
    k.ataque._justDown = true; passo(2);
    reg('T1.6 Ataque com o modo aberto fecha o modo e sai ataque1', abriu && !C.cmd && L.golpe?.nome === 'ataque1', `abriu ${abriu} · cmd ${!!C.cmd} · golpe ${L.golpe?.nome} · ${L.estado}`);
    soltar();
  });

  // ---------- T1.7 ----------
  tentar('T1.7', () => {
    prep(200); L.chakra = 10;
    k.chakra._justDown = true; passo(1); const ligou = L.estado === 'carregar'; passo(1);
    k.defesa._justDown = true; k.defesa.isDown = true; passo(1);
    reg('T1.7 O 2 quadros antes de I abre o modo e a carga não fica ligada', ligou && !!C.cmd && L.estado !== 'carregar', `ligou ${ligou} · cmd ${!!C.cmd} · estado ${L.estado}`);
    soltar(); passo(JANELA_COMANDO + 3); const c = L.chakra; passo(30);
    reg('T1.7 e o chakra não sobe depois', L.chakra - c < 5, `chakra ${c.toFixed(1)}→${L.chakra.toFixed(1)}`);
    // I segurado e depois O (ordem inversa) também abre
    prep(200); abrir(); reg('T1.7 I segurado + O abre o modo', !!C.cmd && L.estado !== 'carregar', `cmd ${!!C.cmd} · ${L.estado}`); soltar();
  });

  // ---------- T1.8 ----------
  tentar('T1.8', () => {
    reg('T1.8 BOTOES_CONTROLE.chakra = [7] e defesa = [4,5,6]', JSON.stringify(BOTOES_CONTROLE.chakra) === '[7]' && JSON.stringify(BOTOES_CONTROLE.defesa) === '[4,5,6]', JSON.stringify([BOTOES_CONTROLE.chakra, BOTOES_CONTROLE.defesa]));
    reg('T1.8 teclado: P1 = O, P2 = NUMPAD_FOUR', CONTROLES.p1.chakra === 'O' && CONTROLES.p2.chakra === 'NUMPAD_FOUR', `${CONTROLES.p1.chakra}/${CONTROLES.p2.chakra}`);
    const orig = navigator.getGamepads;
    const pad = (botao) => ({ connected: true, axes: [0, 0], buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === botao, value: i === botao ? 1 : 0 })) });
    try {
      navigator.getGamepads = () => [pad(7)]; const a = C.lerControle();
      reg('T1.8 botão 7 = chakra (e não defesa)', a.chakra === true && a.defesa === false, JSON.stringify({ chakra: a.chakra, defesa: a.defesa }));
      const defs = [4, 5, 6].map((b) => { navigator.getGamepads = () => [pad(b)]; const e = C.lerControle(); return e.defesa && !e.chakra; });
      reg('T1.8 botões 4/5/6 = defesa', defs.every(Boolean), JSON.stringify(defs));
    } finally { navigator.getGamepads = orig; }
    reg('T1.8 sequência I→K→J (carregar) removida (Lote 9)', !SEQUENCIAS.some((q) => q.acao), '');
  });

  bus.off(EV.COMANDO, aoCmd); bus.off(EV.DICA, aoDica);
  if (forma?.desbloqueio && !tinha) Save.dados.liberados = Save.dados.liberados.filter((x) => x !== forma.desbloqueio);
  if (L?.forma) L.destransformar();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
