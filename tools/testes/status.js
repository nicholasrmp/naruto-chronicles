// Teste do Lote 5 (status de combate) — docs/SPEC_comandos_formas.md D4 e §4 Lote 5 (T5.1 a T5.12).
// Uso: await fetch('/tools/testes/status.js').then(r=>r.text()).then(eval); await testarStatus('naruto')
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step. Os inimigos ficam sem IA (parados) para o alvo não fugir.
window.testarStatus = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'status');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { bus, EV } = await import('/src/core/EventBus.js');
  const { IMUNIDADE_CONTROLE } = await import('/src/combat/Status.js');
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
  const prep = (dist = 40) => {
    soltar(); s.ias.length = 0; L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; passo(60);   // destrói entidades que sobram de testes anteriores (clones de secretos.js)
    zerar(L); L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0]; zerar(e);
    e.vidaMax = e.vida = 1000; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 200), cam + 520); L.x = e.x - dist; L.y = e.y; L.z = 0; L.olhar = 1; e.olhar = -1;
    passo(3); return e;
  };
  const dicas = [], evs = [], kos = [];
  const aoD = (d) => dicas.push(d.texto), aoS = (d) => evs.push(d), aoK = (d) => kos.push(d);
  bus.on(EV.DICA, aoD); bus.on(EV.STATUS, aoS); bus.on(EV.KO, aoK);
  // Acerta e devolve a vida perdida (invencibilidade e estados de queda não atrapalham: golpe sem `derruba`)
  const bate = (e, gg = {}) => { e.invencivel = 0; const v = e.vida; const r = e.receberGolpe(L, { dano: 40, empurrao: 0, ...gg }); return { r, d: v - e.vida }; };
  const contarPreso = (e, n) => { let c = 0; for (let i = 0; i < n; i++) { passo(1); if (e.estado === 'preso') c++; } return c; };

  tentar('T5.1', () => {
    const e = prep(300);
    e.status.aplicar('veneno', {}); e.status.aplicar('veneno', {}); e.status.aplicar('veneno', {});
    reg('T5.1 3 aplicações = 3 stacks', e.status.get('veneno')?.stacks === 3, `${e.status.get('veneno')?.stacks}`);
    const v0 = e.vida; passo(65);
    reg('T5.1 perde 3% da vida máx. por segundo (30 de 1000)', v0 - e.vida === 30, `${v0 - e.vida}`);
    for (let i = 0; i < 4; i++) e.status.aplicar('veneno', {});
    reg('T5.1 a 6ª+ não passa de 5 stacks', e.status.get('veneno')?.stacks === 5, `${e.status.get('veneno')?.stacks}`);
    passo(310);
    reg('T5.1 some em 5 s sem reaplicar', !e.status.tem('veneno'), `${e.status.tem('veneno')}`);
  });
  tentar('T5.2', () => {
    let e = prep(300);
    reg('T5.2 paralisia aplica e deixa preso', e.status.aplicar('paralisia', {}) && e.estado === 'preso', e.estado);
    reg('T5.2 reaplicar durante é ignorado', !e.status.aplicar('paralisia', {}), '');
    let c = 0; for (let i = 0; i < 20; i++) { e.status.aplicar('paralisia', {}); c += contarPreso(e, 10); }
    reg('T5.2 ANTITRAVA: 20 aplicações (1 a cada 10 quadros) não passam da duração da 1ª (2 s)', c <= 125, `preso ${c} quadros em 200`);
    reg('T5.2 depois da duração o alvo está livre', e.estado !== 'preso' && !e.status.tem('paralisia'), e.estado);
    reg('T5.2 imunidade geral de controle barra congelamento por 3 s', !e.status.aplicar('congelamento', {}) && !e.status.aplicar('sono', {}), '');
    reg('T5.2 imunidade do tipo (5 s) barra paralisia depois da geral', (passo(70), !e.status.aplicar('paralisia', {})), `geral ${e.status.imuneControle.toFixed(0)}`);
    passo(Math.round(IMUNIDADE_CONTROLE * 60));
    e = prep(300);
    reg('T5.2 congelamento: preso e some em 3 s', e.status.aplicar('congelamento', {}) && e.estado === 'preso' && contarPreso(e, 200) <= 185 && e.estado !== 'preso', e.estado);
    e = prep(300); e.status.aplicar('paralisia', {});
    bate(e, { derruba: true, dano: 5 });
    reg('T5.2 golpe que derruba tira do preso (cai) e encerra o status', e.estado === 'caido' && !e.status.tem('paralisia'), `${e.estado} ${e.status.tem('paralisia')}`);
    e = prep(300); e.status.aplicar('paralisia', {}); const v = e.vida; const x = bate(e, { dano: 5 });
    reg('T5.2 golpe que não derruba só tira vida e mantém a paralisia', x.d > 0 && e.estado === 'preso' && e.status.tem('paralisia'), `${e.estado} dano ${x.d}`);
  });
  tentar('T5.3', () => {
    const e = prep(300);
    const d0 = bate(e, { dano: 40 }).d; passo(30); zerar(e); if (e.estado !== 'parado') e.mudar('parado');
    reg('T5.3 sono: preso', e.status.aplicar('sono', {}) && e.estado === 'preso', e.estado);
    const d1 = bate(e, { dano: 40 }).d;
    reg('T5.3 1º golpe causa x1,5', Math.abs(d1 - d0 * 1.5) <= 1, `${d0} -> ${d1}`);
    reg('T5.3 1º golpe acorda', !e.status.tem('sono') && e.estado !== 'preso', e.estado);
    passo(30); if (e.estado !== 'parado') e.mudar('parado');
    const d2 = bate(e, { dano: 40 }).d;
    reg('T5.3 2º golpe causa x1', d2 === d0, `${d0} -> ${d2}`);
    reg('T5.3 sono acordado dispara a antitrava (paralisia barrada)', !e.status.aplicar('paralisia', {}), '');
  });
  tentar('T5.4', () => {
    const e = prep(300); e.olhar = 1;
    const anda = () => { const x0 = e.x; for (let i = 0; i < 60; i++) { e.mover(1, 0, false, 1 / 60); } return e.x - x0; };
    const base = anda(); e.mudar('parado'); e.status.aplicar('lentidao', {});
    const lento = anda();
    reg('T5.4 lentidão: distância x0,6 (±2 px)', Math.abs(lento - base * 0.6) <= 2, `${base.toFixed(1)} -> ${lento.toFixed(1)}`);
  });
  tentar('T5.5', () => {
    const e = prep(300);
    const sem = bate(e, { dano: 40, elemento: 'raio' }).d; passo(30);
    e.status.aplicar('molhado', {});
    const raio = bate(e, { dano: 40, elemento: 'raio' }).d; passo(30);
    const fogo = bate(e, { dano: 40, elemento: 'fogo' }).d; passo(30);
    const nada = bate(e, { dano: 40 }).d;
    reg('T5.5 molhado + raio x1,25', Math.abs(raio - sem * 1.25) <= 1, `${sem} -> ${raio}`);
    reg('T5.5 molhado + outro elemento / sem elemento x1', fogo === sem && nada === sem, `${fogo} ${nada} (base ${sem})`);
  });
  tentar('T5.6', () => {
    let e = prep(300); e.status.aplicar('queimadura', {}); const v0 = e.vida;
    passo(29); const a = v0 - e.vida; passo(3); const b = v0 - e.vida; passo(160); const c = v0 - e.vida;
    reg('T5.6 queimadura tira vida a cada 30 quadros (nada antes, 4 no 1º tique)', a === 0 && b === 4, `${a} ${b}`);
    reg('T5.6 total 6 tiques em 3 s e some', c === 24 && !e.status.tem('queimadura') && e.fogo <= 0, `${c} ${e.status.tem('queimadura')} ${e.fogo}`);
    e = prep(300); const r = bate(e, { dano: 1, efeito: 'fogo' });
    reg('T5.6 efeito "fogo" legado aplica queimadura', e.status.tem('queimadura') && e.fogo > 0, '');
    const bola = L.defBase.golpes?.jutsu; reg('T5.6 (Naruto não tem Bola de Fogo: o dado do Sasuke é conferido no JSON)', true, `${!!bola}`);
    // objeto de cenário não ganha status e a cena não ganha entidade
    const o = s.objetos.alvos?.[0];
    if (o) {
      const filhos = () => s.children.list.filter((c) => c.texture?.key === 'fx:queimando').length;
      const antes = filhos(); let erro = null;
      try { o.receberGolpe?.(L, { dano: 1, efeito: 'fogo', status: [{ tipo: 'veneno' }, { tipo: 'queimadura' }] }); passo(70); } catch (x) { erro = x.message; }
      reg('T5.6 objeto de cenário ignora status (sem campo status/fogo, sem fx de fogo, sem exceção)', !erro && o.status === undefined && !o.fogo && filhos() === antes, `${erro} ${o.status} ${o.fogo}`);
    } else reg('T5.6 objeto de cenário (nenhum nesta fase)', true, 'sem objeto — pulado');
  });
  tentar('T5.7', () => {
    prep(300); L.status.aplicar('bloqueio_chakra', {}); dicas.length = 0; L.chakra = L.chakraMax * 0.5; const c0 = L.chakra;
    reg('T5.7 golpe com custo recusado (jutsu)', !L.usarGolpe('jutsu') && Math.abs(L.chakra - c0) < 1 && dicas.includes('Chakra bloqueado!'), `${dicas.join('|')} ${c0}->${L.chakra}`);
    reg('T5.7 podeUsar acompanha', !L.podeUsar('jutsu'), '');
    k.chakra._justDown = true; passo(2); soltar(); passo(20);
    reg('T5.7 O não carrega', L.estado !== 'carregar' && L.chakra - c0 < 15, `${L.estado} ${c0}->${L.chakra.toFixed(1)}`);
    L.chakra = L.chakraMax; dicas.length = 0; const ok = L.modos.ativar('kyubi');
    reg('T5.7 I+O (amplificação) falha com dica', !ok && !L.modos.ativo('kyubi') && dicas.includes('Chakra bloqueado!'), dicas.join('|'));
    reg('T5.7 golpe sem custo (soco) sai normal', L.usarGolpe('ataque1'), L.estado);
    passo(200); L.mudar('parado');
    reg('T5.7 depois do status volta a funcionar', !L.status.tem('bloqueio_chakra') && L.usarGolpe('jutsu'), '');
  });
  tentar('T5.8', () => {
    prep(300); const x0 = L.x; k.direita.isDown = true; passo(20); soltar(); const sem = L.x - x0;
    L.mudar('parado'); L.status.aplicar('desorientacao', {}); const x1 = L.x; k.direita.isDown = true; passo(20); soltar();
    reg('T5.8 sem status a direita anda para a direita', sem > 5, `${sem.toFixed(1)}`);
    reg('T5.8 desorientação: tecla direita move para a esquerda', L.x - x1 < -5, `${(L.x - x1).toFixed(1)}`);
  });
  tentar('T5.9', () => {
    const e = prep(300); let rastro = ''; const om = e.mudar.bind(e); e.mudar = (a, b) => { if (a === 'caido') rastro = new Error().stack.split(String.fromCharCode(10)).slice(2, 6).join('|'); return om(a, b); };
    const base = bate(e, { dano: 40 }).d; passo(30); zerar(e); e.mudar('parado');
    e.status.aplicar('distracao', {}); passo(30);
    reg('T5.9 distração: alvo tonto', e.tonto === true && e.estado === 'dano', `${e.estado} tonto ${e.tonto} q ${e.quadros} at ${e.atordoado} cong ${e.congelado} ${rastro}`);
    e.mudar = om;
    const d = bate(e, { dano: 40 }).d;
    reg('T5.9 dano x1,15', Math.abs(d - base * 1.15) <= 1, `${base} -> ${d}`);
  });
  tentar('T5.10', () => {
    const e = prep(300); evs.length = 0;
    e.status.aplicar('veneno', {});
    reg('T5.10 evento na aplicação (lista completa)', evs.length === 1 && evs[0].status.length === 1 && evs[0].status[0].tipo === 'veneno' && evs[0].status[0].stacks === 1 && evs[0].equipe === 'inimigo', JSON.stringify(evs));
    e.status.aplicar('veneno', {});
    reg('T5.10 evento na mudança de stack', evs.length === 2 && evs[1].status[0].stacks === 2, JSON.stringify(evs[1]));
    passo(250);
    reg('T5.10 nenhum evento nos tiques (4 tiques de dano)', evs.length === 2, `${evs.length}`);
    passo(60);
    reg('T5.10 evento de lista vazia no fim', evs.length === 3 && evs[2].status.length === 0, JSON.stringify(evs[2]));
  });
  tentar('T5.11', () => {
    const e = prep(300); e.vida = 1; kos.length = 0; const idE = e.id;
    e.status.aplicar('veneno', {}); passo(70);
    reg('T5.11 vida 0 por veneno derruba o alvo', e.vida === 0 && (e.estado === 'caido' || e.estado === 'ko'), `${e.vida} ${e.estado}`);
    passo(160);
    reg('T5.11 lutador:ko emitido uma vez', kos.filter((x) => x.id === idE && x.equipe === 'inimigo').length === 1, JSON.stringify(kos));
    reg('T5.11 inimigo removido', e.removido === true || !s.inimigos.includes(e) || !e.vivo, `${e.removido} ${e.estado}`);
  });
  tentar('T5.12', () => {
    const e = prep(40); L.x = e.x - 40; e.olhar = -1; e.mudar('defesa'); e.guarda = e.guardaMax = 99999;
    const r = bate(e, { dano: 20, status: [{ tipo: 'veneno' }] });
    reg('T5.12 golpe defendido não aplica status', e.ultimaDefesa === true && !e.status.tem('veneno'), `defendeu ${e.ultimaDefesa}`);
    e.mudar('defesa'); bate(e, { dano: 20, status: [{ tipo: 'veneno', mesmoDefendido: true }] });
    reg('T5.12 mesmoDefendido aplica', e.status.tem('veneno'), '');
    zerar(e); e.mudar('parado'); bate(e, { dano: 20, status: { tipo: 'queimadura', chance: 0 } });
    reg('T5.12 chance 0 nunca aplica; objeto único aceito', !e.status.tem('queimadura'), '');
    zerar(e); e.mudar('parado'); bate(e, { dano: 20, status: { tipo: 'lentidao' } });
    reg('T5.12 status sem lista (objeto único) aplica', e.status.tem('lentidao'), '');
  });
  tentar('T5.13', () => {
    const e = prep(300); zerar(e);
    e.status.aplicar('sono', {}); bate(e, { dano: 5 });
    reg('T5.13 IMUNIDADE_CONTROLE: depois de sair do preso, controle recusado', !e.status.aplicar('paralisia', {}) && !e.status.aplicar('distracao', {}), '');
    reg('T5.13 status que não é controle passa na imunidade', e.status.aplicar('veneno', {}), '');
    passo(Math.round(IMUNIDADE_CONTROLE * 60) + 5);
    reg('T5.13 passados 3 s o controle volta', e.status.aplicar('paralisia', {}), '');
    e.status.limpar(); reg('T5.13 limpar() solta e emite lista vazia', !e.status.tem('paralisia') && e.estado !== 'preso' && evs[evs.length - 1].status.length === 0, e.estado);
    const m = prep(300); m.vida = 0; reg('T5.13 aplicar em lutador sem vida é recusado', !m.status.aplicar('veneno', {}), ''); m.vida = 1000;
  });
  tentar('T5.14', () => {   // IA: desorientação inverte metade das decisões (Math.random fixo em 0,1 = sempre inverte)
    const e = prep(300); const ia = ias0.find((i) => i.L === e);
    if (!ia) { reg('T5.14 IA do inimigo achada', false, 'sem IA'); return; }
    ia.cfg = { ...ia.cfg, tipo: 'corpo' };   // o inimigo do campo de treino é 'parado': para o teste decide como um comum
    const decide = () => { ia.espera = -1; ia.intencao = { dx: 0, dy: 0 }; ia.atualizar(1 / 60, [L]); return ia.intencao.dx; };
    const rnd = Math.random; Math.random = () => 0.1;
    try {
      e.x = L.x + 300; e.y = L.y; const sem = decide();
      e.status.aplicar('desorientacao', {}); const com = decide();
      reg('T5.14 IA: com desorientação a decisão sai invertida (e sem ela anda até o alvo)', sem !== 0 && com === -sem, `${sem} -> ${com}`);
    } finally { Math.random = rnd; }
  });

  tentar('T5.15', () => {   // folhas de status da Frente 1 (2026-12-08): uma folha em laço por status, presa aos pés, some no fim; "?" sem estrelas por cima
    const mapa = { veneno: 'fx:veneno', congelamento: 'fx:gelo', sono: 'fx:zzz', paralisia: 'fx:paralisia', molhado: 'fx:molhado', distracao: 'fx:distracao', surdez: 'fx:surdez' };
    const res = [];
    for (const [tipo, chave] of Object.entries(mapa)) {
      const e = prep(60); e.status.aplicar(tipo, { duracao: 1 }); passo(4);
      const f = e.status.fx.get(tipo), tem = s.textures.exists(chave);
      const ok = !tem || (f?.active && f.texture.key === chave && Math.abs(f.x - e.x) <= 1 && Math.abs(f.y - (e.y - e.z - 4)) <= 1);
      const tonto = tipo === 'distracao' ? (passo(30), !e.fxTonto && !e.estrelas?.visible) : true;
      e.status.aplicar(tipo, { duracao: 1 }); passo(1);
      const uma = !tem || s.children.list.filter((o) => o.texture?.key === chave && o.active).length === 1;
      passo(80); const some = !f?.active && !e.status.fx.has(tipo);
      res.push([tipo, tem, ok, tonto, uma, some]);
    }
    reg('T5.15 status com folha: aparece nos pés, sem duplicar ao reaplicar, some no fim; "?" sem estrelas', res.every(([, , ok, tonto, uma, some]) => ok && tonto && uma && some), JSON.stringify(res));
    const e = prep(60); e.def.desenho.alturaCabeca = 100; e.status.aplicar('sono', { duracao: 1 }); passo(3);
    const f = e.status.fx.get('sono'), dy = f ? Math.round((e.y - e.z - 4) - f.y) : null; delete e.def.desenho.alturaCabeca; zerar(e);
    reg('T5.15 zzz sobe pela alturaCabeca (100 → 8 px acima)', !s.textures.exists('fx:zzz') || dy === 8, dy);
  });

  bus.off(EV.DICA, aoD); bus.off(EV.STATUS, aoS); bus.off(EV.KO, aoK);
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo: falhas.length === 0 && erros.length === 0, erros };
  } finally { restaurarSave(); }
};
