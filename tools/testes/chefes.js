// Teste do Lote 6 (resistências de chefe) — docs/SPEC_comandos_formas.md D5 e §4 Lote 6 (T6.1 a T6.6).
// Uso: await fetch('/tools/testes/chefes.js').then(r=>r.text()).then(eval); await testarChefes('naruto')
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step. Os inimigos ficam sem IA (parados). O "chefe" é um inimigo comum
// com `chefe = true` só na instância (nunca no cache de Dados); `resistencias` do JSON é simulado trocando `def` da instância por uma cópia.
window.testarChefes = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'chefes');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { bus, EV } = await import('/src/core/EventBus.js');
  const { RESIST_CHEFE } = await import('/src/combat/Acertos.js');
  let s, L, k;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  let ias0 = [];
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; k = s.controles[0].k;
  let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
  soltar(); ias0 = [...s.ias]; passo(50);
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
  const zerar = (c) => { c.status.limpar(); c.status.imune.clear(); c.status.imuneControle = 0; c.fogo = 0; };
  let prep = (dist = 40) => {
    soltar(); s.ias.length = 0; passo(60);
    zerar(L); L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0]; zerar(e);
    e.vidaMax = e.vida = 1000; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 200), cam + 520); L.x = e.x - dist; L.y = e.y; L.z = 0; L.olhar = 1; e.olhar = -1;
    passo(3); return e;
  };
  const prep0 = prep, defsOrig = new Map();
  prep = (dist) => { for (const o of s.inimigos) { if (!defsOrig.has(o)) defsOrig.set(o, o.def); o.def = defsOrig.get(o); o.chefe = false; o.firmezaAte = 0; o.stunHist = []; o.cadeiaIni = null; o.cadeiaFim = 0; } L.projeteis.filter((p) => p.lutar).forEach((p) => p.destruir()); return prep0(dist); };
  const dicas = [], evs = [], kos = [];
  const aoD = (d) => dicas.push(d.texto), aoS = (d) => evs.push(d), aoK = (d) => kos.push(d);
  bus.on(EV.DICA, aoD); bus.on(EV.STATUS, aoS); bus.on(EV.KO, aoK);
  // Acerta e devolve a vida perdida (invencibilidade e estados de queda não atrapalham: golpe sem `derruba`)
  const bate = (e, gg = {}) => { e.invencivel = 0; const v = e.vida; const r = e.receberGolpe(L, { dano: 40, empurrao: 0, ...gg }); return { r, d: v - e.vida }; };
  const contarPreso = (e, n) => { let c = 0; for (let i = 0; i < n; i++) { passo(1); if (e.estado === 'preso') c++; } return c; };

  const chefe = (e, extra = null) => { e.chefe = true; if (extra) e.def = { ...e.def, resistencias: extra }; return e; };
  const dpresos = (e, n) => { let c = 0; for (let i = 0; i < n; i++) { passo(1); if (e.estado === 'preso') c++; } return c; };

  tentar('T6.1', () => {
    const e = chefe(prep(300)); e.vidaMax = e.vida = 999999;
    let maxSeg = 0, seg = 0, firmeInicio = null, iniciou = false, h = 0;
    for (let i = 0; i < 600; i++) {
      if (i % 20 === 0) { e.invencivel = 0; const eraFirme = (e.firmezaAte || 0) > e.relogio; e.receberGolpe(L, { dano: 1, empurrao: 0, atordoamento: 80 }); h++; if (!eraFirme && (e.firmezaAte || 0) > e.relogio && firmeInicio == null) { firmeInicio = i; passo(1); iniciou = e.usarGolpe('ataque1'); i++; } }
      passo(1);
      if (e.estado === 'dano') { seg++; maxSeg = Math.max(maxSeg, seg); } else seg = 0;
    }
    reg('T6.1 chefe nunca passa de 30 quadros seguidos em dano (golpe de atordoamento 80 a cada 20 quadros)', maxSeg <= 30, `maior sequência ${maxSeg}`);
    reg('T6.1 a partir do 3º atordoamento entra em firmeza e consegue iniciar um golpe', firmeInicio === 40 && iniciou, `firmeza no quadro ${firmeInicio} · usarGolpe ${iniciou}`);
    // comum (sem chefe) continua travando: o stun inteiro vale
    const c = prep(300); let seg2 = 0, max2 = 0;
    for (let i = 0; i < 200; i++) { if (i % 20 === 0) { c.invencivel = 0; c.receberGolpe(L, { dano: 1, empurrao: 0, atordoamento: 80 }); } passo(1); if (c.estado === 'dano') { seg2++; max2 = Math.max(max2, seg2); } else seg2 = 0; }
    reg('T6.1 inimigo comum não tem firmeza (o stagger do jogador fica intacto)', max2 > 100, `maior sequência ${max2}`);
    // firmeza: golpe que não derruba só tira vida, sem interromper o golpe em andamento
    const f = chefe(prep(300)); f.firmezaAte = f.relogio + 200; f.mudar('golpe'); const v = f.vida;
    f.invencivel = 0; f.receberGolpe(L, { dano: 40, empurrao: 8, atordoamento: 80 });
    reg('T6.1 em firmeza o golpe só tira vida (não interrompe)', f.estado === 'golpe' && f.vida < v, `${f.estado} · ${v - f.vida} de dano`);
    f.invencivel = 0; f.receberGolpe(L, { dano: 40, empurrao: 8, derruba: true });
    reg('T6.1 em firmeza, golpe que derruba ainda derruba', f.estado === 'caido', f.estado);
  });

  tentar('T6.2', () => {
    for (const tipo of ['paralisia', 'congelamento', 'sono']) {
      const e = chefe(prep(300));
      const ok = e.status.aplicar(tipo, {}), preso = dpresos(e, 120);
      reg(`T6.2 ${tipo} em chefe vira lentidão (nunca preso)`, ok && !e.status.tem(tipo) && e.status.tem('lentidao') && preso === 0 && e.estado !== 'preso', `lentidao ${e.status.tem('lentidao')} · preso ${preso} · ${RESIST_CHEFE[tipo]}`);
    }
    const e = chefe(prep(300)); e.status.aplicar('paralisia', {});
    reg('T6.2 lentidão de chefe dura metade (4 s)', Math.abs((e.status.get('lentidao')?.qMax ?? 0) - 240) <= 1, `${e.status.get('lentidao')?.qMax} quadros`);
    for (const tipo of ['bloqueio_chakra', 'desorientacao']) {
      const b = chefe(prep(300)); b.mudar('golpe'); b.golpe = { nome: 'x', inicio: 5, ativo: 5, recuperacao: 5 };
      const ok = b.status.aplicar(tipo, {});
      const est = b.estado, at = b.atordoado; let q = 0; while (b.estado === 'dano' && q < 60) { passo(1); q++; }
      reg(`T6.2 ${tipo} em chefe vira stagger de 12 quadros (sem status)`, !ok && !b.status.tem(tipo) && est === 'dano' && at === 12 && q >= 10 && q <= 14 && !b.golpe, `aplicou ${ok} · ${est} atordoado ${at} · durou ${q}`);
      b.status.aplicar(tipo, {}); passo(2);
      reg(`T6.2 ${tipo}: repetir logo em seguida não trava o chefe em loop (imunidade do tipo)`, b.estado !== 'dano', b.estado);
    }
    const d = chefe(prep(300));
    reg('T6.2 distração em chefe: sem tontear, só o dano extra por metade do tempo', d.status.aplicar('distracao', {}) && d.estado !== 'dano' && Math.abs(d.status.get('distracao').qMax - 60) <= 1, `${d.estado} · ${d.status.get('distracao')?.qMax} quadros`);
    const b2 = bate(d, { dano: 40 }); d.status.limpar();
    const ref = bate(chefe(prep(300)), { dano: 40 }).d;
    reg('T6.2 distração em chefe mantém o dano ×1,15', b2.d > ref && b2.d === Math.round(ref * 1.15), `${b2.d} vs ${ref}`);
    const c = prep(300); c.status.aplicar('distracao', {});
    reg('T6.2 comum com distração continua tonto', c.estado === 'dano' && c.status.get('distracao').qMax === 120, `${c.estado}`);
    const p = chefe(prep(300)); p.status.aplicar('paralisia', {}); p.status.aplicar('distracao', {});
    reg('T6.2 distração de chefe não gasta nem sofre a imunidade geral de controle', p.status.tem('distracao') && p.status.imuneControle === 0, `${p.status.imuneControle}`);
  });

  tentar('T6.3', () => {
    const e = chefe(prep(300));
    for (let i = 0; i < 6; i++) e.status.aplicar('veneno', {});
    reg('T6.3 veneno em chefe para em 2 stacks', e.status.get('veneno')?.stacks === 2, `${e.status.get('veneno')?.stacks}`);
    const c = prep(300); for (let i = 0; i < 6; i++) c.status.aplicar('veneno', {});
    reg('T6.3 comum continua em 5 stacks', c.status.get('veneno')?.stacks === 5, `${c.status.get('veneno')?.stacks}`);
  });

  tentar('T6.4', () => {
    const c = prep(300); c.vidaMax = 1000; c.vida = 200;
    c.invencivel = 0; c.receberGolpe(L, { dano: 5, empurrao: 0, executa: { vidaMaxima: 0.25 } });
    reg('T6.4 comum com 20% de vida é derrotado pelo golpe com executa', c.vida === 0, `vida ${c.vida}`);
    const c2 = prep(300); c2.vidaMax = 1000; c2.vida = 300; c2.invencivel = 0; c2.receberGolpe(L, { dano: 5, empurrao: 0, executa: { vidaMaxima: 0.25 } });
    reg('T6.4 comum com 30% de vida só leva o dano', c2.vida > 250 && c2.vida < 300, `vida ${c2.vida}`);
    const e = chefe(prep(300)); e.vidaMax = 1000; e.vida = 200; e.invencivel = 0; const r = e.receberGolpe(L, { dano: 5, empurrao: 0, executa: { vidaMaxima: 0.25 } });
    reg('T6.4 chefe com 20% de vida leva só o dano do golpe', r && e.vida > 150 && e.vida < 200, `vida ${e.vida}`);
    const j = chefe(prep(300), { instakill: null }); j.vidaMax = 1000; j.vida = 200; j.invencivel = 0;
    j.receberGolpe(L, { dano: 5, empurrao: 0, executa: { vidaMaxima: 0.25 } });
    reg('T6.4 `instakill` do JSON sobrescreve o padrão (null = executável)', j.vida === 0, `vida ${j.vida}`);
  });

  tentar('T6.5', () => {
    const c = prep(300);
    const g = { dano: 40, empurrao: 0, atordoamento: 18, contraChefe: { dano: 10, atordoamento: 4 } }, cp = JSON.stringify(g);
    const vc = c.vida; c.invencivel = 0; c.receberGolpe(L, g);
    const dc = vc - c.vida, ac = c.atordoado;
    const e = chefe(prep(300)), ve = e.vida; e.invencivel = 0; e.receberGolpe(L, g);
    const de = ve - e.vida;
    reg('T6.5 o mesmo golpe causa dano cheio no comum e o `contraChefe` no chefe', dc > de * 2 && de > 0 && de <= 12, `comum ${dc} · chefe ${de}`);
    reg('T6.5 o golpe do atacante não é alterado (mescla por alvo)', JSON.stringify(g) === cp, '');
    reg('T6.5 atordoamento do `contraChefe` vale só no chefe', e.atordoado === 4 && ac === 18, `chefe ${e.atordoado} · comum ${ac}`);
  });

  tentar('T6.6', () => {
    const e = chefe(prep(300), { sono: 'imune' });
    reg('T6.6 `resistencias.sono: "imune"` sobrescreve o padrão (chefe imune ao sono, sem lentidão)', !e.status.aplicar('sono', {}) && !e.status.tem('sono') && !e.status.tem('lentidao'), `${[...e.status.ativos.keys()]}`);
    reg('T6.6 outras chaves seguem o padrão do chefe (paralisia ainda vira lentidão)', e.status.aplicar('paralisia', {}) && e.status.tem('lentidao'), '');
    const c = prep(300); c.def = { ...c.def, resistencias: { paralisia: 'imune', veneno: { maxStacks: 1 } } };
    reg('T6.6 não-chefe também pode declarar (elite imune a paralisia)', !c.status.aplicar('paralisia', {}) && c.estado !== 'preso', c.estado);
    c.status.aplicar('veneno', {}); c.status.aplicar('veneno', {});
    reg('T6.6 elite com maxStacks 1', c.status.get('veneno')?.stacks === 1, `${c.status.get('veneno')?.stacks}`);
    const a = prep(300); a.def = { ...a.def, resistencias: { atordoamento: { max: 10, limite: 99, janela: 60, firmeza: 10 } } };
    bate(a, { dano: 1, atordoamento: 80 });
    reg('T6.6 `atordoamento` do JSON (max 10) limita o stun do não-chefe', a.atordoado === 10, `${a.atordoado}`);
    // JSON de jogável pode declarar: o cache de Dados não foi tocado
    reg('T6.6 o cache de Dados não ganhou `resistencias` por causa do teste', !NC.game.cache.json.get('golpes:naruto')?.resistencias, '');
  });

  tentar('T6.7', () => {
    L.vida = L.vidaMax;
    const e = chefe(prep(60));
    L.golpe = null; L.mudar('parado'); L.olhar = 1; e.x = L.x + 20; e.olhar = -1; e.mudar('dano'); e.atordoado = 60; passo(2);
    L.tentarAgarrar(); passo(2);
    reg('T6.7 chefe atordoado não pode ser agarrado', !L.agarrado && !e.agarrador, `agarrado ${!!L.agarrado}`);
  });

  bus.off(EV.DICA, aoD); bus.off(EV.STATUS, aoS); bus.off(EV.KO, aoK);
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo: falhas.length === 0 && erros.length === 0, erros };
  } finally { restaurarSave(); }
};
'testarChefes() pronto';
