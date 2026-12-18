// Teste do Lote 2 (amplificações e formas) — docs/SPEC_comandos_formas.md §4. Cobre T2.1 a T2.7.
// Uso: await fetch('/tools/testes/modos.js').then(r=>r.text()).then(eval); await testarModos('naruto')
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step.
window.testarModos = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'modos');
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
  let s, L, C, k;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  const aperta = (n) => { k[n]._justDown = true; k[n].isDown = true; passo(1); };
  const abrir = () => { aperta('defesa'); k.chakra._justDown = true; passo(1); soltar(); };
  const tecla = (n, q = 2) => { k[n]._justDown = true; k[n].isDown = true; passo(q); k[n].isDown = false; passo(1); };
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; C = s.controles[0]; k = C.k;
  let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
  soltar(); passo(50);
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
  const prep = (dist = 40) => {
    soltar(); passo(80);
    if (L.forma) L.destransformar();
    L.modos.encerrarAmp(); L.modos.perm.length = 0; L.modos.usados.clear(); L.modos.recargas.clear();
    L.defBase = L.def = L.defBase; L.recalcularDef();
    C.cmd = null; C.buffer.length = 0; C.qChakra = -999;
    L.vida = L.vidaMax; L.chakra = L.chakraMax; L.invencivel = 0; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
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
  const danoAtaque1 = () => { const e = prep(40); const v0 = e.vida; tecla('ataque', 1); passo(30); return v0 - e.vida; };

  tentar('T2.1', () => {
    const d0 = danoAtaque1();   // sem amplificação
    prep(40); const chaves0 = Object.keys(L.def.golpes).join(','), nome0 = L.def.golpes.jutsu.nome; ev.length = 0; const c0 = L.chakra;
    abrir(); passo(JANELA_COMANDO + 3);
    const mesmoDef = Object.keys(L.def.golpes).join(',') === chaves0 && L.def.golpes.jutsu.nome === nome0;
    reg('T2.1 I+O + janela liga a amplificação kyubi', L.modos.ativo('kyubi') && !L.forma, `ativo ${L.modos.ativo('kyubi')} forma ${L.forma?.id}`);
    reg('T2.1 amplificação não troca moveset', mesmoDef, '');
    const e = alvos()[0]; e.vida = e.vidaMax = 99999; e.x = L.x + 40; e.olhar = -1; passo(2); const v0 = e.vida;
    tecla('ataque', 1); passo(30); const d1 = v0 - e.vida;
    reg('T2.1 dano de ataque1 ×1,2 (±1)', Math.abs(d1 - d0 * 1.2) <= 1.01 && d0 > 0, `sem ${d0} · com ${d1}`);
    const f = ev.find((x) => x.tipo === 'amplificacao' && x.tempo > 0);
    reg('T2.1 EV.FORMA amplificacao tempoMax 30', f && f.tempoMax === 30 && f.id === 'kyubi', JSON.stringify(f));
    reg('T2.1 chakra cobrado (15, menos regeneração)', c0 - L.chakra > 8 && c0 - L.chakra <= 15.5, `${c0}→${L.chakra.toFixed(1)}`);
  });
  tentar('T2.2', () => {
    prep(); L.vida = Math.floor(L.vidaMax * 0.2); const nomeNormal = L.def.golpes.jutsu.nome; ev.length = 0;
    L.modos.ativar('kyubi'); const base = L.defBase;
    L.modos.ativar('k1');
    reg('T2.2 k1 troca o moveset', L.forma?.id === 'k1' && L.def.golpes.jutsu.nome !== nomeNormal, `${L.def.golpes.jutsu.nome}`);
    reg('T2.2 kyubi substituída', !L.modos.ativo('kyubi') && ev.some((x) => x.tipo === 'amplificacao' && x.tempo === 0), '');
    reg('T2.3 buffs não acumulam: danoFisico 1,4', L.def.buffs.danoFisico === 1.4, `${L.def.buffs.danoFisico}`);
    ev.length = 0; L.formaQ = 2; passo(4);
    reg('T2.2 fim: golpes e def voltam', !L.forma && L.def === L.defBase && L.defBase === base && L.def.golpes.jutsu.nome === nomeNormal, `${L.def.golpes.jutsu.nome}`);
    reg('T2.2 EV.FORMA tempo 0', ev.some((x) => x.tipo === 'forma' && x.tempo === 0), JSON.stringify(ev));
  });
  tentar('T2.4', () => {
    prep(); L.chakra = 5; dicas.length = 0; abrir(); passo(JANELA_COMANDO + 3);
    reg('T2.4 sem chakra não ativa', !L.modos.ativo('kyubi') && Math.floor(L.chakra) <= 6 && dicas.includes('Sem chakra!'), `ativo ${L.modos.ativo('kyubi')} chakra ${L.chakra.toFixed(1)} dicas ${dicas.join('|')}`);
  });
  tentar('T2.5', () => {
    prep(); rec.length = 0; L.modos.ativar('kyubi'); L.modos.encerrarAmp(); L.chakra = L.chakraMax; dicas.length = 0;
    const de = L.modos.ativar('kyubi');
    reg('T2.5 reativar antes de 45 s falha', !de && !L.modos.ativo('kyubi') && dicas.includes('Recarregando'), `${de} ${dicas.join('|')}`);
    reg('T2.5 EV.RECARGA uma vez', rec.length === 1 && rec[0].golpe === 'kyubi' && rec[0].tempoMax === 45, JSON.stringify(rec));
    passo(45 * 60 + 5); L.chakra = L.chakraMax;
    reg('T2.5 depois dos 45 s ativa de novo', L.modos.ativar('kyubi') && L.modos.ativo('kyubi'), '');
  });
  tentar('T2.6', () => {
    const q = L.formaTeste; prep(); L.formaTeste = true;
    L.modos.ativar('k1', { teste: true }); L.vida = L.vidaMax; passo(30);
    reg('T2.6 ativar teste: transforma sem requisitos, sem expirar', L.forma?.id === 'k1' && L.formaQ > 99000, `${L.forma?.id} ${L.formaQ}`);
    const f = [...ev].reverse().find((x) => x.tipo === 'forma');
    reg('T2.6 evento sem fim: tempo>0 e tempoMax 0', f && f.tempo > 0 && f.tempoMax === 0, JSON.stringify(f));
    if (L.def.transformacoes.k1.cauda) reg('T2.6 cauda existe', !!L.forma.cauda, '');
    L.formaTeste = q;
  });
  tentar('T2.7', () => {
    prep();
    const cat = { ...L.defBase, amplificacoes: {
      pesos: { nome: 'Pesos', passos: [], permanente: true, umaVezPorFase: true, buffs: { movimento: 1.1 } },
      primeiro: { nome: 'Primeiro', passos: ['cima'], requerUsado: ['pesos'], duracao: 20, buffs: { danoFisico: 1.1 } },
      quinto: { nome: 'Quinto', passos: ['cima', 'cima'], requer: ['primeiro'], requerUsado: ['pesos'], duracao: 20, buffs: { danoFisico: 1.5 } },
    } };
    const orig = L.defBase; L.defBase = cat; L.def = cat; L.modos = new ModosLutador(L); dicas.length = 0;
    reg('T2.7 3º degrau falha sem o 2º', !L.modos.ativar('quinto'), dicas.join('|'));
    reg('T2.7 pesos liga', L.modos.ativar('pesos') && L.modos.ativo('pesos'), '');
    reg('T2.7 pesos 2ª vez falha (umaVezPorFase)', !L.modos.ativar('pesos'), '');
    reg('T2.7 3º falha sem o 2º ativo', !L.modos.ativar('quinto'), dicas.join('|'));
    reg('T2.7 2º liga (requerUsado pesos)', L.modos.ativar('primeiro'), '');
    reg('T2.7 3º liga com o 2º ativo; buff da fonte de cima', L.modos.ativar('quinto') && L.def.buffs.danoFisico === 1.5, `${L.def.buffs.danoFisico}`);
    L.modos.encerrarAmp(); L.modos.perm.length = 0; L.defBase = orig; L.def = orig; L.modos = new ModosLutador(L);
  });

  bus.off(EV.FORMA, aoF); bus.off(EV.RECARGA, aoR); bus.off(EV.DICA, aoD);
  if (k1?.desbloqueio && !tinha) Save.dados.liberados = Save.dados.liberados.filter((x) => x !== k1.desbloqueio);
  if (L?.forma) L.destransformar();
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok).map((x) => `${x.teste}: ${x.obtido}`);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
  } finally { restaurarSave(); }
};
'modos pronto';
