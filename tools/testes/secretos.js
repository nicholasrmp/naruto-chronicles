// Teste do Lote 4 (secretos) — docs/SPEC_comandos_formas.md §4. Cobre T4.1 a T4.6 (+ custo/requisito falho, fim por tempo, bloqueia, final).
// Uso: await fetch('/tools/testes/secretos.js').then(r=>r.text()).then(eval); await testarSecretos('naruto')
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step.
window.testarSecretos = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'secretos');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { bus, EV } = await import('/src/core/EventBus.js');
  const { JANELA_COMANDO } = await import('/src/combat/ControleJogador.js');
  const { ModosLutador } = await import('/src/combat/Modos.js');
  const { InvocacaoAutonoma } = await import('/src/combat/Invocacao.js');
  let s, L, C, k;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  const aperta = (n) => { k[n]._justDown = true; k[n].isDown = true; passo(1); };
  const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); soltar(); };
  const tecla = (n, q = 2) => { k[n]._justDown = true; k[n].isDown = true; passo(q); k[n].isDown = false; passo(1); };
  const comando = (...passos) => { abrir(); for (const p of passos) tecla(p); };   // I+O e os passos (o último dispara)
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; C = s.controles[0]; k = C.k;
  let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
  soltar(); passo(50);
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
  const limparSecs = () => { for (const e of [...L.modos.secs]) L.modos.encerrarSec(e, 'troca'); };
  const prep = (dist = 40) => {
    soltar(); passo(80);
    limparSecs(); if (L.forma) L.destransformar();
    L.modos.encerrarAmp(); L.modos.perm.length = 0; L.modos.usados.clear(); L.modos.recargas.clear();
    L.defBase = L.def = L.defBase; L.recalcularDef();
    C.cmd = null; C.buffer.length = 0; C.qChakra = -999;
    L.vida = L.vidaMax = Math.max(L.vidaMax, 1050); L.chakra = L.chakraMax; L.invencivel = 0; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
    const e = alvos()[0];
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; if (e.estado !== 'parado') e.mudar('parado');
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 200), cam + 520); L.x = e.x - dist; L.y = e.y; L.z = 0; L.olhar = 1; e.olhar = -1;
    passo(3); return e;
  };
  const ev = [], rec = [], dicas = [];
  const aoF = (d) => ev.push(d), aoR = (d) => rec.push(d), aoD = (d) => dicas.push(d.texto);
  bus.on(EV.FORMA, aoF); bus.on(EV.RECARGA, aoR); bus.on(EV.DICA, aoD);
  const Save = NC.Save, k1 = L.def.transformacoes?.k1;
  const tinha = Save.dados.liberados.includes(k1?.desbloqueio);
  if (k1?.desbloqueio && !tinha) Save.dados.liberados.push(k1.desbloqueio);
  const vidaPct = (p) => { L.vida = Math.floor(L.vidaMax * p); };
  const nenhumModo = () => !L.forma && !L.modos.amp && L.modos.secs.length === 0 && !L.modos.ativo('kyubi');

  tentar('T4.1', () => {
    prep(); vidaPct(1); L.chakra = L.chakraMax; ev.length = 0; rec.length = 0; const c0 = L.chakra;
    comando('baixo', 'cima', 'jutsu');
    const ent = L.projeteis.find((p) => p instanceof InvocacaoAutonoma);
    reg('T4.1 Gamabunta ativo no quadro do L (sem esperar janela)', L.modos.ativo('gamabunta') && !!ent, `ativo ${L.modos.ativo('gamabunta')} ent ${!!ent}`);
    reg('T4.1 chakra caiu exatamente 50 (menos regeneração de 3 quadros)', c0 - L.chakra >= 49.5 && c0 - L.chakra <= 50.01, `${c0}→${L.chakra.toFixed(2)}`);
    passo(JANELA_COMANDO + 5);
    reg('T4.1 kyubi e forma NÃO ligaram (durante e depois da janela)', !L.modos.ativo('kyubi') && !L.forma && !L.modos.amp, `kyubi ${L.modos.ativo('kyubi')} forma ${L.forma?.id}`);
    reg('T4.1 o L do comando não soltou o jutsu normal', L.golpe?.nome !== 'jutsu' && !L.projeteis.some((p) => p.lutar), `${L.golpe?.nome}`);
    reg('T4.1 EV.FORMA tipo secreto (tempoMax 10) e EV.RECARGA 90 s', ev.some((x) => x.tipo === 'secreto' && x.id === 'gamabunta' && x.tempo > 0 && x.tempoMax === 10) && rec.length === 1 && rec[0].golpe === 'gamabunta' && rec[0].tempoMax === 90, JSON.stringify([ev[0], rec[0]]));
  });
  tentar('T4.2', () => {
    prep(); vidaPct(0.2); L.chakra = L.chakraMax;
    comando('baixo', 'cima', 'jutsu'); passo(JANELA_COMANDO + 5);
    reg('T4.2 vida ≤30%: Gamabunta liga e o k1 NÃO', L.modos.ativo('gamabunta') && !L.forma && !L.modos.ativo('k1'), `forma ${L.forma?.id}`);
    prep(); vidaPct(0.2); L.chakra = 30; dicas.length = 0;
    comando('baixo', 'cima', 'jutsu'); passo(JANELA_COMANDO + 5);
    reg('T4.2 sem chakra (30): nada liga (nem o k1 com vida baixa), chakra intacto, dica', nenhumModo() && dicas.includes('Sem chakra!') && L.chakra >= 29.9 && !L.projeteis.length, `${dicas.join('|')} chakra ${L.chakra.toFixed(1)}`);
    prep(); vidaPct(0.2); L.modos.ativar('k1'); passo(56); L.chakra = L.chakraMax; dicas.length = 0; const c0 = L.chakra;
    comando('baixo', 'cima', 'jutsu'); passo(JANELA_COMANDO + 5);
    reg('T4.2 com o k1 ativo: proibe — falha sem gastar nada', !L.modos.ativo('gamabunta') && L.forma?.id === 'k1' && dicas.includes('Não dá nesta forma') && c0 - L.chakra < 2, `${dicas.join('|')} ${c0}→${L.chakra.toFixed(1)}`);
  });
  tentar('T4.3', () => {
    const e = prep(); vidaPct(1); L.vida = L.vidaMax = 999999; ev.length = 0;
    const cam0 = s.cameras.main;
    const acertos = []; const orig = e.receberGolpe.bind(e); let ent = null;
    e.receberGolpe = (a, gg) => { const r = orig(a, gg); if (r && a !== L) acertos.push({ nome: gg.nome, t: ent ? Math.round(ent.t) : -1 }); return r; };
    comando('baixo', 'cima', 'jutsu'); ent = L.projeteis.find((p) => p instanceof InvocacaoAutonoma);
    const x0 = L.x; k.direita.isDown = true; passo(25); k.direita.isDown = false; passo(8);
    const andou = L.x - x0;
    k.ataque._justDown = true; k.ataque.isDown = true; passo(2); k.ataque.isDown = false; const atacou = L.estado === 'golpe';
    reg('T4.3 dono livre: anda e ataca durante o Gamabunta', andou > 20 && atacou && L.estado !== 'montado', `andou ${andou.toFixed(1)} golpe ${atacou} estado ${L.estado}`);
    let max = 0;
    for (let i = 0; i < 640 && (ent?.vivo || i < 5); i++) {
      const cx = cam0.scrollX + 330; e.x = cx; e.y = (s.chao.yMin + s.chao.yMax) / 2; e.vida = e.vidaMax = 99999; L.vida = L.vidaMax = 999999;
      if (L.estado === 'dano' || L.estado === 'caido') { /* dono pode ser atingido pelos inimigos de verdade: ok */ }
      passo(1); max = i;
    }
    const alvoT = { Corte: [120, 360], 'Jato de água': [240], 'Salto final': [480] };
    const ok = (nome, t) => acertos.some((a) => a.nome === nome && Math.abs(a.t - t) <= 10);
    reg('T4.3 Corte aos 2 s e aos 6 s', ok('Corte', 120) && ok('Corte', 360), JSON.stringify(acertos));
    reg('T4.3 Jato de água aos 4 s', ok('Jato de água', 240), JSON.stringify(acertos));
    reg('T4.3 Salto final aos 8 s', ok('Salto final', 480), JSON.stringify(acertos));
    reg('T4.3 só os 4 golpes (um acerto cada)', acertos.filter((a) => a.nome !== 'Kunai').length >= 4 && acertos.filter((a) => ['Corte', 'Jato de água', 'Salto final'].includes(a.nome)).length === 4, `${acertos.length}`);
    reg('T4.3 some aos 10 s: entidade morta, secreto encerrado, EV.FORMA tempo 0', !ent.vivo && !L.modos.ativo('gamabunta') && !L.projeteis.some((p) => p instanceof InvocacaoAutonoma)
      && ev.some((x) => x.tipo === 'secreto' && x.tempo === 0), `vivo ${ent.vivo}`);
    L.modos.usados.clear(); dicas.length = 0; L.chakra = L.chakraMax;
    reg('T4.3 cooldown de 90 s: reativar falha ("Recarregando")', !L.modos.ativar('gamabunta') && dicas.includes('Recarregando'), dicas.join('|'));
    e.receberGolpe = orig;
  });
  tentar('T4.4a', () => {
    prep(); vidaPct(1); L.chakra = L.chakraMax; dicas.length = 0; rec.length = 0;
    comando('cima', 'baixo', 'jutsu'); passo(JANELA_COMANDO + 5);
    reg('T4.4 Fúria fora do k1: falha ("Falta: Manto da Raposa"), sem gastar, sem golpe', nenhumModo() && dicas.includes('Falta: Manto da Raposa') && L.chakra >= L.chakraMax - 0.1 && L.estado !== 'golpe' && !rec.length, `${dicas.join('|')} chakra ${L.chakra.toFixed(1)} estado ${L.estado}`);
  });
  tentar('T4.4b', () => {
    const e = prep(36); vidaPct(0.2); L.modos.ativar('k1'); passo(60); L.invencivel = 0; L.chakra = L.chakraMax; rec.length = 0; ev.length = 0;
    const hp0 = e.vida, c0 = L.chakra, vistos = []; let hits = 0;
    const orig = e.receberGolpe.bind(e); e.receberGolpe = (a, gg) => { const r = orig(a, gg); if (r && a === L) hits++; return r; };
    comando('cima', 'baixo', 'jutsu');
    reg('T4.4 no k1: a cadeia começa (golpe furia_1) e cobra 40', L.golpe?.nome === 'secreto:furia_1' && c0 - L.chakra >= 39.5 && c0 - L.chakra <= 40.5, `${L.golpe?.nome} ${c0}→${L.chakra.toFixed(1)}`);
    let minChakra = L.chakra;
    for (let i = 0; i < 260; i++) {
      e.x = L.x + 36; e.y = L.y; e.vida = Math.max(e.vida, 50000); L.vida = Math.max(L.vida, 10);
      const n = L.golpe?.nome; if (n && vistos[vistos.length - 1] !== n) vistos.push(n);
      minChakra = Math.min(minChakra, L.chakra); passo(1);
    }
    reg('T4.4 toca furia_1 → 2 → 3 sem apertar nada', vistos.join(',') === 'secreto:furia_1,secreto:furia_2,secreto:furia_3', vistos.join(','));
    reg('T4.4 a cadeia não cobra de novo (chakra nunca abaixo de c0-40)', minChakra >= c0 - 40.6, `min ${minChakra.toFixed(1)}`);
    reg('T4.4 a forma encerrou no fim e o secreto saiu', !L.forma && L.modos.secs.length === 0 && L.def === L.defBase, `forma ${L.forma?.id}`);
    reg('T4.4 acertou o boneco (garras, braço, rasengan)', hits >= 3, `hits ${hits} dano ${hp0 - e.vida}`);
    reg('T4.4 EV.RECARGA da Fúria 90 s', rec.some((x) => x.golpe === 'furia_kyubi' && x.tempoMax === 90), JSON.stringify(rec));
    e.receberGolpe = orig;
  });
  tentar('T4.4c', () => {
    const e = prep(36); vidaPct(0.2); L.modos.ativar('k1'); passo(60); L.invencivel = 0; L.chakra = L.chakraMax;
    comando('cima', 'baixo', 'jutsu'); passo(12);
    const emCadeia = L.modos.ativo('furia_kyubi') && L.forma?.id === 'k1';
    L.receberGolpe({ x: L.x + 30, y: L.y, z: 0, olhar: -1, def: e.def, equipe: 'inimigo', indice: 0, id: 'teste' }, { nome: 'teste', dano: 5, derruba: true });
    passo(4);
    reg('T4.4 derrubado no meio: a forma encerra do mesmo jeito', emCadeia && !L.forma && L.modos.secs.length === 0, `emCadeia ${emCadeia} forma ${L.forma?.id} secs ${L.modos.secs.length}`);
  });
  tentar('T4.4d', () => {
    prep(); vidaPct(0.2); L.modos.ativar('k1'); passo(60); L.chakra = 10; dicas.length = 0;
    comando('cima', 'baixo', 'jutsu'); passo(JANELA_COMANDO + 3);
    reg('T4.4 sem chakra no k1: Fúria não dispara nada (forma segue, sem golpe, chakra intacto)', L.forma?.id === 'k1' && L.estado !== 'golpe' && dicas.includes('Sem chakra!') && L.chakra < 15 && !L.modos.ativo('furia_kyubi'), `${dicas.join('|')} chakra ${L.chakra.toFixed(1)}`);
  });
  tentar('T4.5', () => {
    const e = prep(40); vidaPct(0.2);
    const cat = { ...L.defBase, secretos: {
      eclipse: { nome: 'Eclipse', passos: ['cima', 'cima', 'jutsu'], tipo: 'estado', duracao: 3, encerraForma: true, bloqueia: ['chakra', 'jutsu'],
        buffs: { danoFisico: 2 }, golpes: { ataque1: { base: 'ataque1', nome: 'Garra negra' }, saida: { base: 'ataque1', nome: 'Saída', inicio: 6, ativo: 4, recuperacao: 12, dano: 80, derruba: true } },
        final: { golpe: 'saida', noBotao: 'especial' } },
    } };
    const orig = L.defBase; L.defBase = cat; L.def = cat; L.modos = new ModosLutador(L);
    const nome0 = L.def.golpes.ataque1.nome; L.chakra = 60;
    L.modos.ativar('k1', { teste: true }); ev.length = 0;
    L.modos.ativar('eclipse');
    reg('T4.5 estado ativo: buffs do secreto por cima da forma e golpe local', L.modos.ativo('eclipse') && L.def.buffs.danoFisico === 2 && L.def.golpes.ataque1.nome === 'Garra negra' && L.forma?.id === 'k1', `${L.def.buffs.danoFisico} ${L.def.golpes.ataque1.nome}`);
    reg('T4.5 bloqueia chakra e jutsu', L.modos.bloqueia('chakra') && L.modos.bloqueia('jutsu') && !L.modos.bloqueia('especial'), '');
    soltar(); passo(2); k.chakra._justDown = true; k.chakra.isDown = true; passo(3); k.chakra.isDown = false; passo(2);
    reg('T4.5 O não carrega durante o estado', L.estado !== 'carregar', L.estado);
    const c0 = L.chakra; dicas.length = 0; L.jutsu(); passo(2);
    reg('T4.5 L (jutsu) indisponível, sem custo, com dica', L.estado !== 'golpe' && L.chakra >= c0 && dicas.includes('Jutsu bloqueado!'), `${L.estado} ${dicas.join('|')}`);
    reg('T4.5 podeUsar especial vale (final no botão)', L.podeUsar('especial'), '');
    L.chakra = 60; L.especial(); passo(1);
    reg('T4.5 U dispara o final e encerra o estado (a forma segura até o golpe acabar)', L.golpe?.nome === 'secreto:saida' && !L.modos.ativo('eclipse') && L.forma?.id === 'k1', `${L.golpe?.nome} forma ${L.forma?.id}`);
    for (let i = 0; i < 240 && L.estado === 'golpe' && L.golpe?.nome === 'secreto:saida'; i++) passo(1); passo(1);
    reg('T4.5 golpe final acabou: forma limpa', !L.forma && L.def === L.defBase, `forma ${L.forma?.id} estado ${L.estado} golpe ${L.golpe?.nome}`);
    reg('T4.5 EV.FORMA secreto com tempo 0 ao encerrar', ev.some((x) => x.tipo === 'secreto' && x.id === 'eclipse' && x.tempo === 0), JSON.stringify(ev.filter((x) => x.tipo === 'secreto')));
    passo(60); L.golpe = null; if (L.estado !== 'parado') L.mudar('parado'); passo(2);
    L.chakra = 60; k.chakra._justDown = true; k.chakra.isDown = true; passo(3); k.chakra.isDown = false;
    reg('T4.5 depois do estado O volta a carregar', L.estado === 'carregar', L.estado); soltar(); passo(2); if (L.estado === 'carregar') L.carregar(false);
    // timeout
    L.golpe = null; L.mudar('parado'); L.modos.ativar('k1', { teste: true }); L.modos.ativar('eclipse'); ev.length = 0; passo(3 * 60 - 20);
    const antes = L.modos.ativo('eclipse'); passo(30);
    reg('T4.5 fim por tempo (3 s): final toca sozinho e o estado acaba', antes && !L.modos.ativo('eclipse') && L.golpe?.nome === 'secreto:saida', `antes ${antes} golpe ${L.golpe?.nome}`);
    for (let i = 0; i < 240 && L.estado === 'golpe' && L.golpe?.nome === 'secreto:saida'; i++) passo(1); passo(1);
    reg('T4.5 fim por tempo: forma limpa quando o golpe final acaba', !L.forma && L.def === L.defBase, `forma ${L.forma?.id}`);
    reg('T4.5 EV.FORMA: contou segundos e apagou', ev.some((x) => x.tipo === 'secreto' && x.tempo > 0) && ev.some((x) => x.tipo === 'secreto' && x.tempo === 0), JSON.stringify(ev.filter((x) => x.tipo === 'secreto').map((x) => x.tempo)));
    reg('T4.5 catálogo original intacto', orig.secretos.eclipse === undefined && L.defBase.golpes.ataque1.nome === nome0, '');
    L.defBase = orig; L.def = orig; L.modos = new ModosLutador(L); L.golpe = null; L.mudar('parado');
  });
  tentar('T4.6', () => {
    prep(); L.chakra = L.chakraMax; const c0 = L.chakra;
    abrir(); tecla('jutsu'); passo(3);
    reg('T4.6 L com o modo aberto nunca solta o jutsu normal', L.estado !== 'golpe' && L.golpe == null && L.chakra >= c0 - 0.1 && !L.projeteis.length, `${L.estado} chakra ${L.chakra.toFixed(1)}`);
    reg('T4.6 e o modo comando fechou (nenhum comando começa por L)', C.cmd == null, JSON.stringify(C.cmd));
  });

  bus.off(EV.FORMA, aoF); bus.off(EV.RECARGA, aoR); bus.off(EV.DICA, aoD);
  if (k1?.desbloqueio && !tinha) Save.dados.liberados = Save.dados.liberados.filter((x) => x !== k1.desbloqueio);
  limparSecs(); if (L?.forma) L.destransformar();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'secretos pronto';
