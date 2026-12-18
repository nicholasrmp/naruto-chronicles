// Teste do Lote 7 (evento único, clones e entidades) — docs/SPEC_comandos_formas.md D6.1–D6.7 e §4 Lote 7 (T7.1, T7.2, T7.4, T7.5).
// Uso: await fetch('/tools/testes/eventos.js').then(r=>r.text()).then(eval); await testarEventos('naruto')
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step. Os inimigos ficam sem IA (parados).
// Golpes sintéticos entram por `usarGolpe(nome, over)` (nunca escrevem no cache de Dados).
window.testarEventos = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'eventos');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { novoEvento, subEvento } = await import('/src/combat/Acertos.js');
  const { Projetil, novoDisparo } = await import('/src/combat/Projetil.js');
  const { CloneSombra } = await import('/src/combat/Clones.js');
  let s, L, k;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { return fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; k = s.controles[0].k;
  let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
  soltar(); passo(50);
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
  const zerar = (c) => { c.status.limpar(); c.status.imune.clear(); c.status.imuneControle = 0; c.fogo = 0; c.eventosRecebidos?.clear(); c.chefe = false; };
  const lutar = () => L.projeteis.filter((p) => p.lutar && p.vivo);
  const prep = (dist = 40) => {
    soltar(); s.ias.length = 0;
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; passo(60);   // entidades que sobraram de outros testes
    zerar(L); L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.golpe = null; L.modos.recargas.clear(); if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0]; zerar(e);
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 200), cam + 520); L.x = e.x - dist; L.y = e.y; L.z = 0; L.olhar = 1; e.olhar = -1;
    passo(3); return e;
  };
  // Conta os acertos (receberGolpe verdadeiro) que o alvo recebe, com o evento de cada um
  const espiar = (e) => {
    const orig = e.receberGolpe.bind(e), reg2 = [];
    e.receberGolpe = (a, gg) => { const r = orig(a, gg); if (r) reg2.push({ nome: gg.nome, evento: String(gg.evento) }); return r; };
    reg2.parar = () => { e.receberGolpe = orig; };
    return reg2;
  };
  const bate = (e, gg = {}) => { e.invencivel = 0; const v = e.vida; const r = e.receberGolpe(L, { dano: 40, empurrao: 0, ...gg }); return { r, d: v - e.vida }; };
  const comGolpe = (nome, def) => { L.def = { ...L.def, golpes: { ...L.def.golpes, [nome]: def } }; };

  tentar('T7.1', () => {
    const e = prep(300);
    const ev = novoEvento();
    const a = bate(e, { evento: ev }), b = bate(e, { evento: ev });
    reg('T7.1 mesmo evento no mesmo alvo: o segundo devolve false e a vida cai uma vez', a.r && !b.r && a.d > 0 && b.d === 0, `1º ${a.d} · 2º ${b.r} ${b.d}`);
    const c = bate(e, { evento: subEvento({ evento: ev }, 'n2').evento }), d = bate(e, { evento: subEvento({ evento: ev }, 'n3').evento });
    reg('T7.1 sub-eventos diferentes: acertam de novo', c.r && d.r && c.d > 0 && d.d > 0, `${c.d} · ${d.d}`);
    const f = bate(e, {}), h = bate(e, {});
    reg('T7.1 golpe sem `evento` passa sem filtro (perigos da Frente 2)', f.r && h.r, '');
    const ev2 = novoEvento(); e.relogio = 1000; bate(e, { evento: ev2 }); e.relogio += 200; const i = bate(e, { evento: ev2 });
    reg('T7.1 a memória do evento acaba depois de 180 quadros', i.r, '');
    const u = prep(300), w = prep(300); // dois corpos: o mesmo evento acerta os dois
    const ev3 = novoEvento();
    reg('T7.1 o evento vale por corpo (outro alvo é atingido)', bate(u, { evento: ev3 }).r && bate(L, { evento: ev3 }).r, '');
  });

  tentar('T7.2a', () => {
    // Rendan: 5 acertos; fúria: 4; contraChefe troca para 2 só no chefe
    const rend = (n, chefe = false, extra = {}) => {
      const e = prep(30); e.chefe = chefe; const h = espiar(e);
      L.usarGolpe('rendan_t', { nome: 'rendan_t', anim: 'ataque1', inicio: 4, ativo: 80, recuperacao: 4, dano: 5, acertos: n, intervaloAcerto: 6, derruba: true, empurrao: 0, caixa: { x: 0, largura: 70, profundidade: 30, alturaMax: 90 }, ...extra });
      for (let i = 0; i < 120; i++) { passo(1); e.invencivel = 0; if (e.estado === 'caido') { e.mudar('parado'); e.vz = 0; e.z = 0; } }
      h.parar(); chefeOff(e); return h;
    };
    const chefeOff = (e) => { e.chefe = false; };
    const r5 = rend(5), r4 = rend(4);
    reg('T7.2 Rendan = 5 acertos', r5.length === 5 && new Set(r5.map((x) => x.evento)).size === 5, `${r5.length}`);
    reg('T7.2 Fúria da forma = 4 acertos', r4.length === 4, `${r4.length}`);
    const cc = rend(4, true, { contraChefe: { acertos: 2 } });
    reg('T7.2 contraChefe `acertos` vale só no chefe: 2 golpes (pendência do Lote 6)', cc.length === 2, `${cc.length}`);
    const cn = rend(4, false, { contraChefe: { acertos: 2 } });
    reg('T7.2 sem chefe o golpe segue com 4 acertos', cn.length === 4, `${cn.length}`);
  });

  tentar('T7.2b', () => {
    const e = prep(60); let h = espiar(e);
    L.usarGolpe('jutsu');   // Clone das Sombras (investida)
    passo(75); const inv = h.filter((x) => x.nome === 'jutsu').length; h.parar();
    reg('T7.2 Clone das Sombras na investida = 2 acertos (um por clone)', inv === 2, `${inv} · ${h.map((x) => x.evento)}`);
    // cerco: 4 clones do Combo Uzumaki = 4 sub-eventos + o golpe do dono
    const e2 = prep(60); h = espiar(e2);
    L.usarGolpe('especial'); passo(70); h.parar();
    const cerco = h.filter((x) => /:c\d$/.test(x.evento));
    reg('T7.2 Combo Uzumaki: cada clone do cerco acerta (4 sub-eventos :c<i>)', cerco.length === 4 && new Set(cerco.map((x) => x.evento)).size === 4, `${cerco.length} de ${h.length}: ${h.map((x) => x.evento)}`);
    // leque de 3 shurikens = 1 por alvo
    const e3 = prep(40); h = espiar(e3);
    L.usarGolpe('leque_t', { nome: 'leque_t', anim: 'ataque1', inicio: 2, ativo: 4, recuperacao: 4, dano: 5, empurrao: 0, projetil: { forma: 'shuriken', quantidade: 3, espalhamento: 4, velocidade: 300, alcance: 200, profundidade: 30, atravessa: true } });
    passo(60); h.parar();
    reg('T7.2 leque de 3 shurikens = 1 acerto por alvo', h.length === 1, `${h.length}`);
    // kunai explosiva: acerto + explosão
    const e4 = prep(40); h = espiar(e4);
    L.usarGolpe('kunai_t', { nome: 'kunai_t', anim: 'ataque1', inicio: 2, ativo: 4, recuperacao: 4, dano: 5, empurrao: 0, projetil: { forma: 'kunai', velocidade: 300, alcance: 200, profundidade: 30 }, explode: { raio: 60, dano: 10 } });
    passo(60); h.parar();
    reg('T7.2 kunai explosiva = acerto + explosão (2 acertos, a explosão é o sub-evento :x)', h.length === 2 && /:x$/.test(h[1]?.evento), `${h.length} · ${h.map((x) => x.evento)}`);
    // projétil com acertosPorAlvo 3 = 3 sub-eventos :p<k>
    const e5 = prep(40); h = espiar(e5);
    L.usarGolpe('multi_t', { nome: 'multi_t', anim: 'ataque1', inicio: 2, ativo: 4, recuperacao: 4, dano: 5, empurrao: 0, projetil: { forma: 'bola', velocidade: 100, alcance: 200, profundidade: 30, atravessa: true, acertosPorAlvo: 3 } });
    passo(80); h.parar();
    reg('T7.2 projétil com acertosPorAlvo 3 acerta 3 vezes (:p1 :p2 :p3)', h.length === 3 && new Set(h.map((x) => x.evento)).size === 3, `${h.length} · ${h.map((x) => x.evento)}`);
  });

  tentar('T7.2c', () => {
    // O mesmo evento vindo de duas partes (projétil + projétil / clone + clone) acerta o corpo uma vez só
    const e = prep(300); const h = espiar(e);
    const gol = { nome: 'dup_t', dano: 5, empurrao: 0, evento: novoEvento(), projetil: { forma: 'kunai', alcance: 300, profundidade: 30 } };
    const mk = () => new Projetil(L, gol, { x: e.x - 30, y: e.y, z: e.z + 20, vx: 300, vy: 0, disparo: novoDisparo() });
    L.projeteis.push(mk()); L.projeteis.push(mk()); passo(30);
    reg('T7.2 dois projéteis com o MESMO evento (disparos diferentes): 1 acerto no corpo', h.length === 1, `${h.length}`);
    h.length = 0;
    const gc = { nome: 'dupc_t', dano: 5, empurrao: 0, evento: novoEvento(), clones: { velocidade: 200, duracao: 40, alcance: 40 } };
    L.projeteis.push(new CloneSombra(L, gc, { x: e.x - 20, y: e.y, atraso: 0, i: 0 }), new CloneSombra(L, gc, { x: e.x - 24, y: e.y, atraso: 0, i: 0 }));
    passo(30);
    reg('T7.2 dois clones com o MESMO evento e índice: 1 acerto; com índices diferentes (:c0 :c1) seriam 2', h.length === 1, `${h.length}`);
    h.parar();
  });

  tentar('T7.4', () => {
    const e = prep(60);
    const conta = [];
    for (let n = 0; n < 3; n++) { L.golpe = null; L.mudar('parado'); L.modos.recargas.clear(); L.chakra = L.chakraMax; L.usarGolpe('jutsu'); for (let i = 0; i < 40; i++) { passo(1); conta.push(lutar().length); } }
    reg('T7.4 L três vezes: nunca mais de 2 clones `lutar` vivos', Math.max(...conta) === 2, `máx ${Math.max(...conta)}`);
    reg('T7.4 invocar de novo destrói os mais velhos (continuam 2)', lutar().length === 2, `${lutar().length}`);
    const ids = lutar();
    // cerco / subterrâneo / ajudante não contam e não derrubam o limite
    L.golpe = null; L.mudar('parado'); L.modos.recargas.clear(); L.usarGolpe('especial'); passo(45);
    L.golpe = null; L.mudar('parado'); L.modos.recargas.clear(); L.usarGolpe('sequencia'); passo(45);
    reg('T7.4 cerco e subterrâneo não contam no limite nem estouram os clones lutar', lutar().length === 2 && ids.every((c) => c.vivo), `${lutar().length}`);
    L.golpe = null; L.mudar('parado'); L.usarGolpe('rendan_t', { nome: 'rendan_t', anim: 'ataque1', inicio: 4, ativo: 20, recuperacao: 4, dano: 5, acertos: 5, intervaloAcerto: 4, caixa: { x: 0, largura: 70, profundidade: 30, alturaMax: 90 } }); passo(40);
    reg('T7.4 Rendan durante os clones não derruba o limite', lutar().length === 2, `${lutar().length}`);
    reg('T7.4 clones `lutar` do Kage Bunshin são atingíveis e da equipe do dono', lutar().every((c) => c.atingivel && c.equipe === L.equipe && c.entidade), '');
    // Um golpe de inimigo que alcança o clone o estoura (via StageScene: alvos extras)
    e.invencivel = 99999; e.mudar('parado'); e.atordoado = 0; passo(10);
    const c0 = lutar()[0]; e.x = c0.x + 18; e.y = c0.y; e.olhar = -1; L.x = e.x + 400;   // dono longe: só o clone está ao alcance
    e.golpe = null; e.mudar('parado'); const ok = e.usarGolpe('ataque1');
    let estourou = false; for (let i = 0; i < 40 && !estourou; i++) { e.invencivel = 99999; passo(1); estourou = lutar().length < 2 || !c0.vivo; }
    reg('T7.4 golpe de inimigo que alcança o clone o estoura (1 golpe)', ok && !c0.vivo, `usou ${ok} · clone vivo ${c0.vivo}`);
    // unidade: receberGolpe estoura e devolve true; clone morto devolve false
    const c1 = lutar()[0];
    if (c1) { const r = c1.receberGolpe({ x: c1.x + 10 }, { dano: 1 }); reg('T7.4 receberGolpe do clone devolve true e o clone some', r === true && !c1.vivo, `${r} ${c1.vivo}`); }
    // duração: 8 s
    e.invencivel = 0; prep(300); L.golpe = null; L.mudar('parado'); L.modos.recargas.clear(); L.chakra = L.chakraMax; L.usarGolpe('jutsu'); passo(40);
    const novos = lutar(); const q0 = novos.length;
    passo(420);    // 460 quadros desde o disparo: ainda vivos (480 contam do nascimento, ~27+0..5 quadros depois do disparo)
    const aos460 = lutar().length; passo(60);
    const aos520 = lutar().length;
    reg('T7.4 clones vivos ao fim de ~7,7 s e sumidos depois de ~8,7 s (duração 480 quadros = 8 s)', q0 === 2 && aos460 === 2 && aos520 === 0, `${q0} · ${aos460} · ${aos520}`);
    reg('T7.4 sem clone sobrando na lista de entidades', L.projeteis.filter((p) => p.lutar).length === 0, `${L.projeteis.length}`);
  });

  tentar('T7.5', () => {
    const e = prep(300);
    const golpe = L.def.golpes.sequencia_cima_pulo;
    e.invocarSapo(golpe); passo(2);
    const a = e.projeteis.find((p) => p.invocacaoSapo);
    e.invocarSapo(golpe); passo(2);
    const vivas = e.projeteis.filter((p) => p.invocacaoSapo && p.vivo);
    reg('T7.5 sapo: invocar de novo destrói o anterior (maxVivos 1)', a && !a.vivo && vivas.length === 1 && vivas[0] !== a, `anterior vivo ${a?.vivo} · vivas ${vivas.length}`);
    reg('T7.5 o sapo é entidade do dono (some com ele)', vivas[0]?.entidade === true, '');
    e.morrer?.(); passo(3);
    reg('T7.5 dono morto com sapo vivo: sapo destruído e `projeteis.length === 0` (sem sprite órfão)', e.projeteis.length === 0 && !vivas[0].corpo, `${e.projeteis.length}`);
  });

  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo: falhas.length === 0 && erros.length === 0, erros };
  } finally { restaurarSave(); }
};
'testarEventos() pronto';
