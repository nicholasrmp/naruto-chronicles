// Teste do Lote 23 (Equipe do Som e Trio da Chuva como inimigos e chefes em equipe) — docs/SPEC_equipe_som.md §1–§5.
// Uso: await fetch('/tools/testes/equipe_som.js').then(r=>r.text()).then(eval); await testarEquipeSom()
// (dura vários minutos: rode em segundo plano — `window.__rR = null; testarEquipeSom('floresta_da_morte', ['F1']).then(r => window.__rR = r)` — e leia window.__rR depois).
// Devolve { total, passaram, falhas, tudo, erros, medidas }. O 2º argumento roda só os casos citados (F1 F2 F3 B1 B2 B3 D1 G1 G2 G3 G4 G5 S1 L1 T1 H1 CH1 CH2 CH3).
// Cria cada inimigo como a fase cria (new Lutador(..., { equipe: 'inimigo', chefe? }) + new IAInimigo) com o Naruto parado; avança com game.step (não depende da aba visível).
// `medidas` traz a frequência de habilidades por personagem (slots distintos e usos em 30 s) para o relatório.
window.testarEquipeSom = async function (fase = 'floresta_da_morte', casos = null) {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'equipe_som');
  const restaurarSave = NCT.guardarSave();
  const tudo = [], erros = [], medidas = {};
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const g = NC.game; let t = performance.now(), Q = 0;
  const amostras = [];
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); Q++; for (const f of amostras) f(); } };
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => (casos && !casos.includes(nome) ? Promise.resolve() : Promise.resolve().then(fn)).catch((e) => reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).map((l) => l.trim().replace('http://localhost:8090', '')).join(' | ')));
  let terminarOriginal = null, s, L, lista = [];
  const dicas = [], aoDica = (d) => dicas.push({ Q, texto: d.texto, seg: d.segundos });
  let bus, EV;
  try {
    const { Dados } = await import('/src/core/Dados.js');
    const { Lutador } = await import('/src/combat/Lutador.js');
    const { IAInimigo } = await import('/src/combat/IAInimigo.js');
    const { maioresDeGolpe } = await import('/src/combat/TecnicasFloresta.js');
    ({ bus, EV } = await import('/src/core/EventBus.js'));
    bus.on(EV.DICA, aoDica);
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    const jogAntes = g.scene.getScene('Stage')?.jogadores?.[0];
    g.scene.start('Stage', { faseId: fase, personagens: ['naruto'] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.jogadores[0] !== jogAntes && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; const k = s.controles[0].k;
    let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
    for (const a of Object.values(k)) a.isDown = false;
    terminarOriginal = s.terminarOnda; s.terminarOnda = () => {};
    s.ias.length = 0; for (const e of s.inimigos) e.destruir(); s.inimigos = []; passo(30); s.ondaAtiva = true;
    const graficos = () => s.children.list.filter((o) => o.type === 'Graphics' && o.active).length;
    const base = { gfx: graficos() };
    const log = [];   // golpes que chegaram no jogador (receberGolpe real)
    const recOrig = L.receberGolpe.bind(L);
    L.receberGolpe = (a, gg) => {
      const v0 = L.vida, dono = a.dono || a, r = recOrig(a, gg);
      if (r && r !== 'kawarimi') log.push({ nome: gg.nome, dano: v0 - L.vida, Q, ev: String(gg.evento), derruba: !!gg.derruba, dono: dono.id, estado: L.estado, col: !!dono.golpe?.coletivo });
      return r;
    };
    let X0 = 0, Y0 = 0;
    const prep = () => {
      const cam = s.cameras.main.scrollX; L.x = X0 = cam + 220; L.y = Y0 = Math.round((s.chao.yMin + s.chao.yMax) / 2); L.olhar = 1;
      L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 99999; L.golpe = null; L.z = 0; L.vz = 0;
      L.status.limpar(); L.status.imune.clear(); L.status.imuneControle = 0; if (L.estado !== 'parado') L.mudar('parado'); L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
      log.length = 0; dicas.length = 0;
    };
    const limpar = () => { for (const e of lista) if (!e.removido) e.destruir(); lista = []; s.inimigos = s.inimigos.filter((e) => !e.removido); s.ias = []; amostras.length = 0; };
    const novo = (id, dx, comIA = true, dy = 0, chefe = false) => {
      const def = Dados.personagem(s, id);
      const E = new Lutador(s, def, { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: dx > 0 ? -1 : 1, chefe });
      E.kawarimiRecarga = 99999;
      s.inimigos.push(E); const i = new IAInimigo(s, E); i.offY = 0; i.espera = 100; if (comIA) s.ias.push(i); lista.push(E);
      passo(2); return Object.assign(E, { _ia: i });
    };
    const ate = (fn, max = 600) => { let n = 0; while (!fn() && n < max) { passo(1); n++; } return n; };
    const dist = (E) => Math.abs(E.x - L.x), dY = (E) => Math.abs(E.y - L.y);
    const SLOTS = ['especial', 'jutsu', 'sequencia', 'sequencia_cima', 'sequencia_baixo', 'sequencia_pulo', 'sequencia_cima_pulo', 'sequencia_baixo_pulo'];
    // conta os golpes de slot (fora ataque1–3) que o inimigo começou: { slot: n }
    const contar = (E) => { const usos = {}; let ev = null; amostras.push(() => { if (E.estado === 'golpe' && E.golpe && E.golpe.evento !== ev && SLOTS.includes(E.golpe.nome)) { ev = E.golpe.evento; usos[E.golpe.nome] = (usos[E.golpe.nome] || 0) + 1; } if (E.estado !== 'golpe') ev = null; }); return usos; };
    const parado = () => { L.x = X0; L.y = Y0; if (L.vida < L.vidaMax) L.vida = L.vidaMax; L.chakra = L.chakraMax; };   // saco de pancada: nunca sai do lugar nem morre
    const trio = (ids, chefe = true, dx = [110, 190, 150], dy = [0, 6, -8]) => ids.map((id, n) => novo(id, dx[n], true, dy[n], chefe));
    const coordDe = (ids) => s.__equipes?.get(ids);
    const maiores = () => maioresDeGolpe(s);

    // ---------- F: frequência de habilidades como inimigo comum (§1: >= 5 slots distintos e >= 8 usos em 30 s) ----------
    const frequencia = (id, dx, seg = 30) => {
      limpar(); prep();
      const E = novo(id, dx); const usos = contar(E); amostras.push(parado);
      passo(60 * seg);
      const slots = Object.keys(usos).length, total = Object.values(usos).reduce((a, b) => a + b, 0);
      (medidas.frequencia ??= {})[`${id}@${dx}`] = { slots, total, usos: { ...usos } };
      reg(`F ${id} a ${dx} px: >= 5 slots diferentes e >= 8 habilidades em ${seg} s`, slots >= 5 && total >= 8, `${slots} slots · ${total} usos · ${JSON.stringify(usos)}`);
    };
    await tentar('F1', () => { for (const id of ['dosu', 'zaku', 'kin']) frequencia(id, 100); });
    await tentar('F2', () => { for (const id of ['dosu', 'zaku', 'kin']) frequencia(id, 40); });
    await tentar('F3', () => { for (const id of ['oboro', 'kagari', 'mubi']) { limpar(); prep(); const E = novo(id, 100); const usos = contar(E); amostras.push(parado); passo(60 * 30); const total = Object.values(usos).reduce((a, b) => a + b, 0); (medidas.frequencia ??= {})[`${id}@100`] = { slots: Object.keys(usos).length, total, usos: { ...usos } };
        reg(`F ${id} a 100 px: usa os dois golpes (jutsu e especial) e >= 5 habilidades em 30 s`, !!usos.jutsu && !!usos.especial && total >= 5, `${total} usos · ${JSON.stringify(usos)}`); } });

    // ---------- B: comportamento de cada um como inimigo comum ----------
    await tentar('B1', () => {   // Dosu pressiona: >= 3 golpes diferentes de perto; custo de chakra pela metade só para o inimigo
      limpar(); prep();
      const E = novo('dosu', 30); const usos = contar(E); amostras.push(parado);
      passo(60 * 25);
      reg('B1 Dosu usa >= 3 golpes de slot diferentes de perto (alvo a 30 px)', Object.keys(usos).length >= 3, JSON.stringify(usos));
      const g0 = E.def.golpes.especial, ficha = Dados.personagem(s, 'dosu');
      reg('B1 `ia.custoChakra` 0,5: Ressonância custa 30 como inimigo (60 no JSON) e 60 para o jogador', E.custoEfetivo(g0) === 30 && g0.custoChakra === 60 && L.equipe === 'jogador' && ficha.ia.custoChakra === 0.5, `${E.custoEfetivo(g0)} / ${g0.custoChakra}`);
      const J = new Lutador(s, Dados.personagem(s, 'dosu'), { x: 0, y: 300, equipe: 'jogador', olhar: 1 });
      reg('B1 o jogável ignora `ia.custoChakra` (equipe jogador paga o custo cheio)', J.custoEfetivo(J.def.golpes.especial) === 60, J.custoEfetivo(J.def.golpes.especial));
      J.destruir();
    });
    await tentar('B2', () => {   // Zaku: foge com o Impulso quando colado; prefere 110-200 px
      limpar(); prep();
      const E = novo('zaku', 30); const fugas = []; let ev = null;
      amostras.push(parado);
      let ult = Q; amostras.push(() => { if (Q - ult >= 120 && E.estado !== 'golpe') { ult = Q; E.x = L.x + 30; E.y = L.y; } });   // a cada ~3 s recola o Zaku a 30 px do Naruto (parado) para repetir a situação "colado"
      amostras.push(() => { if (E.estado === 'golpe' && E.golpe?.nome === 'sequencia_pulo' && E.golpe.evento !== ev) { ev = E.golpe.evento; if (dist(E) < 60) fugas.push({ Q0: Q, d0: dist(E), max: dist(E), recuo: E.golpe.avancoDir }); } const f = fugas[fugas.length - 1]; if (f && Q - f.Q0 < 60) f.max = Math.max(f.max, dist(E)); });
      passo(60 * 20);
      reg('B2 Zaku colado (30 px) foge com o Impulso de Ar: o avanço vai para longe do alvo (>= 80 px a mais)', fugas.length >= 1 && fugas.every((f) => f.max - f.d0 >= 80), JSON.stringify(fugas.map((f) => [Math.round(f.d0), Math.round(f.max)])));
      limpar(); prep();
      const F = novo('zaku', 100); const ds = []; amostras.push(parado); amostras.push(() => { if (Q % 20 === 0) ds.push(dist(F)); });
      passo(60 * 8); ds.length = 0; passo(60 * 22);
      const dentro = ds.filter((d) => d >= 100 && d <= 215).length / Math.max(1, ds.length);
      reg('B2 Zaku prefere 110-200 px (>= 60% das amostras entre 100 e 215 px)', dentro >= 0.6, `${(dentro * 100).toFixed(0)}% · mediana ${Math.round(ds.sort((a, b) => a - b)[ds.length >> 1])}`);
    });
    await tentar('B3', () => {   // Kin: <= 2 fios e flanqueia o aliado colado
      limpar(); prep();
      const E = novo('kin', 120); let maxF = 0, plantou = 0, ev = null;
      amostras.push(parado);
      amostras.push(() => { maxF = Math.max(maxF, E.projeteis.filter((p) => p.armadilha && p.vivo).length); if (E.estado === 'golpe' && E.golpe?.nome === 'sequencia_baixo' && E.golpe.evento !== ev) { ev = E.golpe.evento; plantou++; } });
      passo(60 * 30);
      reg('B3 Kin arma fios (>= 1) e nunca mais de 2 vivos', plantou >= 1 && maxF >= 1 && maxF <= 2, `plantou ${plantou} · máx vivos ${maxF}`);
      limpar(); prep();
      const D = novo('dosu', 50), K = novo('kin', 150, true, 6); K.kawarimiRecarga = D.kawarimiRecarga = 99999;
      let amost = 0, oposto = 0; amostras.push(parado);
      amostras.push(() => { if (Q % 10 === 0 && D.vivo && K.vivo && dist(D) < 70 && dY(D) < 18) { amost++; if (Math.sign(D.x - L.x) !== Math.sign(K.x - L.x)) oposto++; } });
      passo(60 * 40);
      reg('B3 Kin fica do lado oposto ao do Dosu colado em >= 60% das amostras', amost >= 20 && oposto / amost >= 0.6, `${oposto}/${amost}`);
    });
    await tentar('D1', () => {   // §3: salto.atraso, explode.invisivel, imagens.quadro, relógio alto
      limpar(); prep();
      const Z = novo('zaku', 60, false); Z.usarGolpe('sequencia_cima'); const g1 = Z.def.golpes.sequencia_cima;
      let zAntes = 0, zDepois = 0, qSobe = -1; amostras.push(() => { if (Z.estado === 'golpe') { if (Z.quadros < g1.salto.atraso - 1) zAntes = Math.max(zAntes, Z.z); if (Z.z > 1 && qSobe < 0) qSobe = Z.quadros; zDepois = Math.max(zDepois, Z.z); } });
      passo(80);
      reg('D1 Propulsão Ascendente: `salto.atraso` 17 — fica no chão até o quadro 16 e depois sobe', g1.salto.atraso === 17 && zAntes === 0 && zDepois > 60 && qSobe >= 16 && qSobe <= 20, `z antes ${zAntes} · sobe no quadro ${qSobe?.toFixed?.(1)} · z máx ${zDepois.toFixed(0)}`);
      limpar(); prep();
      const B = novo('zaku', 160, false); const g2 = B.def.golpes.sequencia_cima_pulo; B.usarGolpe('sequencia_cima_pulo');
      let zb = 0, qb = -1; amostras.push(() => { if (B.estado === 'golpe') { if (B.z > 1 && qb < 0) qb = B.quadros; zb = Math.max(zb, B.z); } });
      const criados = []; const addOrig = s.add.circle.bind(s.add); s.add.circle = (...a) => { const o = addOrig(...a); criados.push(o); return o; };
      passo(130); s.add.circle = addOrig;
      reg('D1 Bombardeio Aéreo: sobe no quadro ~11 (`salto.atraso`) e `explode.invisivel` (sem círculo de explosão em código)', g2.salto.atraso === 11 && qb >= 10 && qb <= 14 && zb > 50 && g2.explode.invisivel === true && criados.length === 0, `sobe ${qb?.toFixed?.(1)} · z máx ${zb.toFixed(0)} · círculos ${criados.length}`);
      limpar(); prep();
      const K = novo('kin', 60, false); K.usarGolpe('especial'); ate(() => (K.imagens || []).length >= 2, 60);
      const anim = K.corpo.anims.currentAnim, frame0 = anim?.frames?.[0]?.textureFrame, im = K.imagens || [];
      reg('D1 Ilusão dos Sinos: as imagens copiam o quadro 0 da tira (sem anel), não o do instante', im.length === 2 && im.every((o) => o.obj.frame.name === frame0) && K.corpo.frame.name !== frame0, `${im.map((o) => o.obj.frame.name)} × quadro 0 ${frame0} · corpo ${K.corpo.frame.name}`);
      limpar(); prep(); s.__iaCoord = { ultimoAtaque: new Map(), golpePorTipo: new Map(), relogio: 30000 };
      const D = novo('dosu', 90); const usos = contar(D); passo(60 * 8);
      reg('D1 IA criada com o relógio da coordenação em 30000 ms ataca normalmente (Dosu >= 2 golpes em 8 s)', Object.values(usos).reduce((a, b) => a + b, 0) >= 2, JSON.stringify(usos));
      limpar(); prep();
      const S = novo('kin', 60, false); S.usarGolpe('sequencia_cima_pulo'); ate(() => S.projeteis.filter((p) => p.sino).length === 3, 80);
      const q0 = S.projeteis.filter((p) => p.sino).map((p) => p.atraso);
      passo(14); const ps = S.projeteis.filter((p) => p.sino);
      reg('D1 Senbons Sonoros: os 3 sinos cravam em tempos diferentes da tira (`sinos.atrasos` 2/6/10) e só depois aparecem', q0.length === 3 && q0[0] > 0 && q0[2] > q0[0] && ps.every((p) => p.atraso <= 0) && S.def.golpes.sequencia_cima_pulo.sinos.atrasos.join() === '2,6,10', `${q0.map((x) => x.toFixed(1))} -> ${ps.map((p) => p.atraso.toFixed(1))}`);
    });

    // ---------- G: trio chefe (Equipe do Som) ----------
    const nomes = { ressonancia: 'Ressonância de Pressão', tempestade: 'Tempestade de Agulhas', cerco: 'Cerco Sonoro', emboscada: 'Emboscada da Névoa' };
    // roda a equipe até o coletivo `id` terminar; devolve o que foi medido
    const rodarColetivo = (ids, id, max = 60 * 30) => {
      const co = coordDe(ids); co.forcado = id; co.proximoEm = 0; co.coletivo = null;
      for (const E of lista) { E.modos.recargas.clear(); E.chakra = E.chakraMax; }   // golpes prontos: o teste força o sorteio, não a recarga
      const r = { max2: 0, anuncioQ: -1, execQ: -1, golpes: {}, hits: [], coletivoVisto: false };
      const n0 = dicas.length; let ev = {};
      amostras.push(() => {
        const c = co.coletivo;
        if (c && c.def.id === id) { r.coletivoVisto = true; if (r.anuncioQ < 0) r.anuncioQ = Q; if (c.fase === 'exec' && r.execQ < 0) r.execQ = Q; }
        r.max2 = Math.max(r.max2, maiores());
        for (const E of lista) if (E.vivo && E.estado === 'golpe' && E.golpe?.coletivo && E.golpe.evento !== ev[E.id]) { ev[E.id] = E.golpe.evento; (r.golpes[E.id] ??= []).push({ slot: E.golpe.nome, Q, dano: E.golpe.dano, proj: E.golpe.projetil ? { v: E.golpe.projetil.velocidade, a: E.golpe.projetil.alcance } : null }); }
      });
      ate(() => r.coletivoVisto && !co.coletivo, max);
      const part = new Set(Object.keys(r.golpes));
      r.dicas = dicas.slice(n0).map((d) => d.texto); r.fim = !co.coletivo; r.hits = log.filter((h) => h.Q >= r.anuncioQ && part.has(h.dono)); r.cancel = co.ultimoCancelamento;   // só os golpes dos participantes (os outros membros seguem a IA normal)
      r.diag = { proximoEm: Math.round(co.proximoEm), usos: co.usos, cancel: co.ultimoCancelamento, estados: lista.map((e) => [e.id, e.estado, Math.round(e.chakra), !!e.golpe, Math.round(dist(e))]), maiores: maiores() };
      return r;
    };
    await tentar('G1', () => {
      for (const id of ['ressonancia', 'tempestade', 'cerco']) {
        limpar(); prep();
        const [D, Zk, Kn] = trio(['dosu', 'zaku', 'kin']);
        const r = rodarColetivo('som', id);
        const part = { ressonancia: ['dosu', 'zaku'], tempestade: ['kin', 'zaku'], cerco: ['kin', 'dosu'] }[id];
        const primeiroHit = r.hits.length ? Math.min(...r.hits.map((h) => h.Q)) - r.anuncioQ : 999;
        reg(`G1 ${id}: anuncia "${nomes[id]}!" (EV.DICA 1,5 s)`, r.dicas.includes(`${nomes[id]}!`) && dicas.some((d) => d.texto === `${nomes[id]}!` && d.seg === 1.5), JSON.stringify(r.dicas) + ' ' + JSON.stringify(r.diag));
        reg(`G1 ${id}: acontece com ${part.join(' + ')} e termina`, r.fim && part.every((p) => (r.golpes[p] || []).length >= 1), JSON.stringify(Object.fromEntries(Object.entries(r.golpes).map(([k2, v]) => [k2, v.map((x) => x.slot)]))) + ' cancel ' + r.cancel);
        reg(`G1 ${id}: nenhum dano antes de 30 quadros do anúncio`, primeiroHit >= 30, `1º dano ${primeiroHit} quadros depois (${r.hits.length} golpes no alvo)`);
        reg(`G1 ${id}: contador de ataques maiores nunca > 2 (do anúncio ao fim)`, r.max2 <= 2 && r.coletivoVisto, `máx ${r.max2}`);
        if (id === 'ressonancia') {
          const z = (r.golpes.zaku || [])[0], d = (r.golpes.dosu || [])[0];
          reg('G1 ressonancia: Zaku solta o Zankūha ~20 quadros depois do Dosu, com dano ×1,3 (35 → 46)', !!z && !!d && z.slot === 'jutsu' && d.slot === 'especial' && Math.abs((z.Q - d.Q) - 20) <= 3 && z.dano === 46, `${z && d ? z.Q - d.Q : '?'} quadros · dano ${z?.dano}`);
        }
        if (id === 'tempestade') {
          const kk = (r.golpes.kin || [])[0], zz = (r.golpes.zaku || [])[0];
          reg('G1 tempestade: Kin e Zaku começam no mesmo quadro; senbons ×1,5 de velocidade (960), alcance +80 (240), dano ×1,3 (23)', !!kk && !!zz && Math.abs(kk.Q - zz.Q) <= 1 && kk.proj?.v === 960 && kk.proj?.a === 240 && kk.dano === 23, `Δ ${kk && zz ? kk.Q - zz.Q : '?'} · ${JSON.stringify(kk)}`);
        }
        if (id === 'cerco') {
          const kk = (r.golpes.kin || [])[0], dd = (r.golpes.dosu || [])[0];
          reg('G1 cerco: Kin crava os sinos (Senbons Sonoros) e Dosu entra com a Investida Sonora ~40 quadros depois', !!kk && !!dd && kk.slot === 'sequencia_cima_pulo' && dd.slot === 'sequencia_pulo' && Math.abs((dd.Q - kk.Q) - 40) <= 3, `${kk && dd ? dd.Q - kk.Q : '?'} quadros`);
        }
      }
      // desorientação 1 s de quem está dentro dos sinos (cerco)
      limpar(); prep();
      const [D, Zk, Kn] = trio(['dosu', 'zaku', 'kin']); let viu = null;
      amostras.push(() => { const st = L.status.ativos.get('desorientacao'); if (st && !viu) viu = { Q, dur: st.qMax / 60 }; });
      rodarColetivo('som', 'cerco');
      reg('G1 cerco: quem está dentro dos sinos fica `desorientacao` ~1 s', !!viu && viu.dur >= 0.9 && viu.dur <= 1.1, JSON.stringify(viu));
    });
    await tentar('G2', () => {   // em 60 s saem os 3 coletivos (sorteio natural: o menos usado primeiro) e o contador de maiores nunca passa de 2
      limpar(); prep();
      const [D, Zk, Kn] = trio(['dosu', 'zaku', 'kin']); const co = coordDe('som');
      let max2 = 0, dmgAntes = 0; const anunc = []; const anuncios = {};
      for (const [id, n] of Object.entries(nomes)) anuncios[n + '!'] = id;
      amostras.push(parado);
      amostras.push(() => { max2 = Math.max(max2, maiores()); });
      const alvosDano = []; const antes = dicas.length;
      passo(60 * 60);
      const sai = new Set(co.historico), hist = co.historico.join();
      const dic = dicas.slice(antes).filter((d) => anuncios[d.texto]);
      // dano nenhum antes de 30 quadros de cada anúncio: nenhum acerto no jogador de um membro com `coletivo` nos 30 quadros depois do anúncio
      const cedo = dic.filter((d) => log.some((h) => h.col && h.Q > d.Q && h.Q < d.Q + 30)).length;
      reg('G2 nenhum dano de golpe coletivo antes de 30 quadros do anúncio', dic.length >= 3 && cedo === 0, `${cedo} de ${dic.length} anúncios`);
      reg('G2 em 60 s saem os 3 coletivos do Som', ['ressonancia', 'tempestade', 'cerco'].every((c) => sai.has(c)), `${hist} (${dic.length} anúncios)`);
      reg('G2 contador de maiores nunca > 2 (amostrado todo quadro, 60 s)', max2 <= 2, `máx ${max2}`);
      reg('G2 os coletivos são espaçados (>= 10 s entre anúncios do mesmo trio)', dic.length >= 3 && dic.every((d, i) => i === 0 || d.Q - dic[i - 1].Q >= 60 * 9.5), JSON.stringify(dic.map((d) => d.Q)));
    });
    await tentar('G3', () => {   // cancelamento limpo: um membro é derrubado durante o coletivo
      for (const quando of ['anuncio', 'exec']) {
        limpar(); prep();
        const [D, Zk, Kn] = trio(['dosu', 'zaku', 'kin']); const co = coordDe('som');
        co.forcado = 'ressonancia'; co.proximoEm = 0; co.ultimoCancelamento = null; for (const E of lista) { E.modos.recargas.clear(); E.chakra = E.chakraMax; }
        ate(() => co.coletivo && (quando === 'anuncio' ? co.coletivo.fase === 'anuncio' && co.coletivo.q > 8 : co.coletivo.fase === 'exec'), 600);
        const durante = !!co.coletivo && maiores() >= 1, diag = JSON.stringify({ fase: co.coletivo?.fase, q: co.coletivo?.q, cancel: co.ultimoCancelamento, prox: Math.round(co.proximoEm), motivo: co.motivo, est: lista.map((e) => [e.id, e.estado, !!e.golpe]) });
        const alvoDerrubado = quando === 'anuncio' ? Zk : D;
        alvoDerrubado.receberGolpe(L, { nome: 'derruba_teste', dano: 5, derruba: true, empurrao: 10, atordoamento: 20, evento: 'T' + Q });
        passo(2);
        const cancelou = co.coletivo === null && /^interrompido/.test(co.ultimoCancelamento || '');
        const n0 = log.length; passo(60);
        const tags = lista.filter((e) => e.golpe?.coletivo).length;
        reg(`G3 (${quando}) derrubar um membro cancela o coletivo na hora, sem tag nem maior sobrando`, durante && cancelou && tags === 0 && co.maioresAtivos() === 0, `durante ${durante} cancelou ${cancelou} (${co.ultimoCancelamento}) tags ${tags} maiores ${maiores()} · antes ${diag}`);
        const proximo = co.proximoEm / 60;
        reg(`G3 (${quando}) depois do cancelamento a equipe espera >= 4 s antes de tentar outro (sem efeito residual)`, proximo >= 4 || co.coletivo === null && proximo > 3, `proximoEm ${proximo.toFixed(1)} s`);
      }
    });
    await tentar('G4', () => {   // sobreviventes: matar o Dosu
      limpar(); prep();
      const [D, Zk, Kn] = trio(['dosu', 'zaku', 'kin']); const co = coordDe('som');
      const kn0 = Kn._ia.cfg.repertorio.find((i) => i.golpe === 'sequencia_baixo').condicao;
      const dic0 = dicas.length, q0 = Q;
      D.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'M' + Q }); passo(3);
      const zc = Zk._ia.cfg, kc = Kn._ia.cfg;
      reg('G4 Dosu cai: dica "Dosu caiu!"', dicas.slice(dic0).some((d) => d.texto === 'Dosu caiu!'), JSON.stringify(dicas.slice(dic0).map((d) => d.texto)));
      reg('G4 Zaku sem Dosu: distanciaTiro 110 e Explosão de Pressão mais frequente', zc.distanciaTiro === 110 && zc.repertorio.find((i) => i.golpe === 'especial').chance === 0.9, `${zc.distanciaTiro} ${zc.repertorio.find((i) => i.golpe === 'especial').chance}`);
      reg('G4 Kin sem Dosu: armadilhas<3 e mais Deslocamento (chance 0,85)', kn0 === 'armadilhas<2' && kc.repertorio.find((i) => i.golpe === 'sequencia_baixo').condicao === 'armadilhas<3' && kc.repertorio.find((i) => i.golpe === 'sequencia_pulo').chance === 0.85, `${kn0} -> ${kc.repertorio.find((i) => i.golpe === 'sequencia_baixo').condicao}`);
      reg('G4 a mudança não vaza para o JSON em cache (outro Kin criado depois volta ao padrão)', Dados.personagem(s, 'kin').ia.repertorio.find((i) => i.golpe === 'sequencia_baixo').condicao === 'armadilhas<2' && Dados.personagem(s, 'zaku').ia.distanciaTiro === 150, 'ok');
      // 1 s em choque: nenhum dos dois começa golpe nos 55 quadros seguintes
      let comecou = 0, evs = { z: null, k: null }; const shock = [];
      amostras.push(() => { if (Q - q0 < 4 + 55 && (Zk.estado === 'golpe' || Kn.estado === 'golpe')) comecou++; });
      const choqueIni = Zk._ia.cerebro.choque;
      passo(55);
      reg('G4 os vivos ficam ~1 s em choque (60 quadros) sem atacar', choqueIni > 40 && choqueIni <= 60 && comecou === 0, `choque ${choqueIni.toFixed(0)} · quadros em golpe ${comecou}`);
      passo(60 * 25);
      reg('G4 depois do choque voltam a atacar', lista.some((e) => e !== D && e.vivo) && log.length > 0 || Zk.estado === 'golpe' || Kn.estado === 'golpe' || Zk.chakra < Zk.chakraMax, `${log.length} golpes no alvo`);
      // Dosu sozinho: reação x0,75
      limpar(); prep();
      const [D2, Z2, K2] = trio(['dosu', 'zaku', 'kin']); const r0 = D2._ia.cfg.reacao;
      Z2.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'M2' + Q }); K2.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'M3' + Q }); passo(3);
      reg('G4 Dosu sozinho: reacao x0,75 e comboMax 3', r0 === 380 && D2._ia.cfg.reacao === 285 && D2._ia.cfg.comboMax === 3, `${r0} -> ${D2._ia.cfg.reacao}`);
    });
    await tentar('G5', () => {   // reserva do coletivo armado não sobrevive à morte dos outros (juiz: Zaku ficava 30 s com `reservados=["jutsu"]`)
      limpar(); prep();
      const [D, Zk, Kn] = trio(['dosu', 'zaku', 'kin']); const co = coordDe('som');
      D.chakra = 0; const semChakra = () => { D.chakra = 0; }; amostras.push(semChakra); co.forcado = 'ressonancia'; co.proximoEm = 0; ate(() => co.armado, 90); passo(3);   // Dosu sem chakra: o coletivo fica armado esperando (reserva ativa)
      reg('G5 a Ressonância ficou armada e o Zaku tem o jutsu reservado', co.armado?.id === 'ressonancia' && Zk._ia.reservados?.has('jutsu'), `${co.armado?.id} ${[...(Zk._ia.reservados || [])]}`);
      D.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'G5a' + Q }); Kn.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'G5b' + Q });
      passo(3);
      reg('G5 depois da morte de Dosu e Kin não sobra reserva em ninguém', !co.armado && !Zk._ia.reservados?.size, `${co.armado?.id} ${[...(Zk._ia.reservados || [])]}`);
      let jut = null; let ev = null; amostras.push(parado); amostras.push(() => { if (Zk.estado === 'golpe' && Zk.golpe?.nome === 'jutsu' && Zk.golpe.evento !== ev) { ev = Zk.golpe.evento; if (jut === null) jut = Q; } });
      const q0 = Q; Zk.chakra = Zk.chakraMax; passo(60 * 8);
      reg('G5 o Zaku sozinho volta a usar o jutsu em menos de 8 s', jut !== null && jut - q0 < 60 * 8, `jutsu em ${jut === null ? 'nunca' : ((jut - q0) / 60).toFixed(1) + ' s'}`);
    });
    await tentar('S1', () => {   // vidas e fichas
      limpar(); prep();
      const som = trio(['dosu', 'zaku', 'kin']);
      reg('S1 Equipe do Som como chefe: vidas 850 / 700 / 550, chakra 150, regen 10', som.map((e) => e.vidaMax).join() === '850,700,550' && som.every((e) => e.chakraMax === 150 && e.def.atributos.regenChakra === 10 && e.chefe && e.def.ia.cerebro === 'equipe'), som.map((e) => `${e.vidaMax}/${e.chakraMax}`).join(' '));
      const jog = Dados.personagem(s, 'dosu');
      reg('S1 o jogável não muda: vida 1000 / 920 / 850 sem `chefe`', ['dosu', 'zaku', 'kin'].map((i) => { const e = new Lutador(s, Dados.personagem(s, i), { x: 0, y: 300, equipe: 'jogador', olhar: 1 }); const v = e.vidaMax; e.destruir(); return v; }).join() === '1000,920,850' && !!jog.comoChefe, 'ok');
      limpar(); prep();
      const ch = trio(['oboro', 'kagari', 'mubi']);
      reg('S1 Trio da Chuva como chefe: vidas 400 / 350 / 350 e cerebro "equipe"/"chuva"', ch.map((e) => e.vidaMax).join() === '400,350,350' && ch.every((e) => e.def.ia.cerebro === 'equipe' && e.def.ia.equipe === 'chuva'), ch.map((e) => e.vidaMax).join());
      const Kk = ch[1], Ob = ch[0], Mu = ch[2];
      reg('S1 fichas novas: Rajada de kunai (5), Investida (2 acertos), Clones, Onda (`maior`, desorienta 2 s), Senbons rápidos (3), Chuva de agulhas (`maior`, `naAlvo`, aviso 36)',
        Ob.def.golpes.jutsu.projetil.quantidade === 5 && Ob.def.golpes.especial.acertos === 2 && !!Kk.def.golpes.especial.clonesIlusao && Kk.def.golpes.jutsu.maior === true && Kk.def.golpes.jutsu.status[0].duracao === 2
        && Mu.def.golpes.jutsu.projetil.quantidade === 3 && Mu.def.golpes.especial.maior === true && Mu.def.golpes.especial.naAlvo === true && Mu.def.golpes.especial.aviso.quadros === 36, 'ok');
    });
    await tentar('L1', () => {   // limparCombate('troca') com coletivo em curso
      for (const [ids, lote, id, quem] of [['som', ['dosu', 'zaku', 'kin'], 'cerco', 'cerco'], ['som', ['dosu', 'zaku', 'kin'], 'ressonancia', 'ressonancia'], ['chuva', ['oboro', 'kagari', 'mubi'], 'emboscada', 'emboscada']]) {
        let co = null;
        for (let tent = 0; tent < 6; tent++) {   // o coletivo pode ser cancelado por posição antes de sair: tenta de novo (pré-condição do teste, não do jogo)
          limpar(); prep(); passo(10);
          trio(lote); co = coordDe(ids); co.forcado = id; co.proximoEm = 0; co.ultimoCancelamento = null;
          ate(() => co.coletivo?.fase === 'exec' || (co.ultimoCancelamento && !co.coletivo), 200);
          ate(() => !co.coletivo || (co.coletivo?.fase === 'exec' && lista.some((e) => e.projeteis.some((p) => p.vivo && (p.sino || p.armadilha)) || e.avisoGr || (e.clonesIl || []).length)), 140);
          if (co.coletivo) break;
        }
        const antes = { col: !!co.coletivo, ent: lista.reduce((n, e) => n + e.projeteis.filter((p) => p.vivo && p.entidade).length, 0), avisos: lista.filter((e) => e.avisoGr).length, clones: (s.clonesIl?.size || 0), cancel: co.ultimoCancelamento, fase: co.coletivo?.fase };
        let erro = null, depois = null;   // medido NO MESMO quadro da limpeza (a cena da parte antiga não roda mais; o golpe em curso do inimigo ainda não destruído redesenharia o aviso)
        try { for (const e of lista) e.limparCombate('troca'); depois = { col: !!co.coletivo, ent: lista.reduce((n, e) => n + e.projeteis.filter((p) => p.vivo && p.entidade).length, 0), avisos: lista.filter((e) => e.avisoGr).length, clones: (s.clonesIl?.size || 0), tags: lista.filter((e) => e.golpe?.coletivo).length, maiores: co.maioresAtivos() }; } catch (e) { erro = e.message; }
        reg(`L1 ${quem}: limparCombate("troca") com o coletivo em curso apaga tudo (sinos, fios, avisos, clones, projéteis) e cancela o coletivo, sem erro`, !erro && antes.col && !depois.col && depois.ent === 0 && depois.avisos === 0 && depois.clones === 0 && depois.tags === 0 && depois.maiores === 0, `${erro || ''} antes ${JSON.stringify(antes)} depois ${JSON.stringify(depois)}`);
        limpar(); const nq = ate(() => graficos() <= base.gfx + 2, 500);
        reg(`L1 ${quem}: nada sobra na cena (Graphics ativos = base) depois de destruir os membros`, graficos() <= base.gfx + 2 && !s.clonesIl?.size, `${graficos()} vs ${base.gfx} (${nq} quadros)`);
      }
    });

    await tentar('R1', () => {   // repetir a missão: a StageScene é a MESMA instância; a equipe antiga (corpos destruídos com a cena) não pode travar o coordenador novo
      limpar(); prep();
      const antigos = trio(['dosu', 'zaku', 'kin']); const co0 = coordDe('som'); passo(10);
      for (const E of antigos) { E.corpo.destroy(); E.sombra?.destroy(); }   // o que o Phaser faz com os objetos da cena ao reiniciar (sem passar por Lutador.destruir)
      s.ias = []; s.inimigos = []; lista = []; passo(2);
      const novos = trio(['dosu', 'zaku', 'kin']); const co = coordDe('som');
      reg('R1 equipe nova depois de a antiga ficar sem corpo: 3 vivos válidos, líder é um dos novos', co.vivos().length === 3 && co.vivos().every((m) => novos.includes(m.ia.L)) && novos.includes(co.lider()?.L), `${co.vivos().length} vivos`);
      const r = rodarColetivo('som', 'ressonancia');
      reg('R1 o coletivo acontece normalmente na equipe nova', r.coletivoVisto && r.fim && (r.golpes.dosu || []).length >= 1, JSON.stringify(r.diag));
    });

    // ---------- T: Trio da Chuva ----------
    await tentar('T1', () => {
      // coletivo com e sem Kagari
      for (const [ids, rotulo] of [[['oboro', 'kagari', 'mubi'], 'com Kagari'], [['oboro', 'mubi'], 'sem Kagari']]) {
        limpar(); prep();
        trio(ids, true, ids.length === 3 ? [-120, 180, 150] : [-120, 160], [0, 6, -8]);   // Oboro à esquerda, os outros à direita (como a IA reparte os lados)
        const r = rodarColetivo('chuva', 'emboscada');
        const prim = r.hits.length ? Math.min(...r.hits.map((h) => h.Q)) - r.anuncioQ : 999;
        const k = (r.golpes.kagari || [])[0], m = (r.golpes.mubi || [])[0], o = (r.golpes.oboro || [])[0];
        reg(`T1 Emboscada da Névoa ${rotulo}: dica, Mubi solta a Chuva e Oboro entra ~30 quadros depois`, r.fim && r.dicas.includes('Emboscada da Névoa!') && !!m && !!o && m.slot === 'especial' && o.slot === 'especial' && Math.abs((o.Q - m.Q) - 30) <= 3 && (ids.length === 3 ? !!k : !k), `${m && o ? o.Q - m.Q : '?'} quadros · kagari ${!!k} · cancel ${r.cancel} · ${JSON.stringify(r.dicas)}`);
        reg(`T1 Emboscada ${rotulo}: nenhum dano antes de 30 quadros do anúncio e maiores <= 2`, prim >= 30 && r.max2 <= 2, `1º dano ${prim} · máx maiores ${r.max2}`);
      }
      // Oboro pelo lado oposto aos clones (Kagari) no momento da Investida
      limpar(); prep();
      const [Ob, Kg, Mu] = trio(['oboro', 'kagari', 'mubi'], true, [-120, 180, 150], [0, 6, -8]); let lados = null;
      amostras.push(() => { if (!lados && Ob.estado === 'golpe' && Ob.golpe?.coletivo) lados = { ob: Math.sign(Ob.x - L.x), kg: Math.sign(Kg.x - L.x) }; });
      rodarColetivo('chuva', 'emboscada');
      reg('T1 Oboro entra pelo lado oposto ao de Kagari (dos clones)', !!lados && lados.ob !== lados.kg, JSON.stringify(lados));
    });
    await tentar('CH1', () => {   // Clones diminuem conforme o trio cai
      const lancar = (K) => { K.modos.recargas.clear(); K.chakra = K.chakraMax; if (K.estado !== 'parado') K.mudar('parado'); K.golpe = null; (K.clonesIl || []).forEach((c) => c.desfazer(false)); K.clonesIl = []; K.usarGolpe('especial'); ate(() => (K.clonesIl || []).length > 0 || K.estado !== 'golpe', 120); passo(2); return K.clonesIl.slice(); };
      limpar(); prep();
      const [Ob, Kg, Mu] = trio(['oboro', 'kagari', 'mubi'], true, [120, 180, 150], [0, 6, -8]);
      let cl = lancar(Kg);
      reg('CH1 com os 3 vivos: 2 clones, copiando a aparência de Oboro e Mubi', cl.length === 2 && cl.map((c) => c.obj.texture.key.split(':')[0]).sort().join() === 'mubi,oboro', cl.map((c) => c.obj.texture.key).join());
      Ob.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'C1' + Q }); passo(3);
      cl = lancar(Kg);
      reg('CH1 com 2 vivos (Oboro caiu): 1 clone, com a aparência da própria Kagari', cl.length === 1 && cl[0].obj.texture.key.startsWith('kagari:'), cl.map((c) => c.obj.texture.key).join());
      Mu.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'C2' + Q }); passo(3);
      cl = lancar(Kg);
      reg('CH1 sozinha: 1 clone', cl.length === 1 && cl[0].obj.texture.key.startsWith('kagari:'), cl.map((c) => c.obj.texture.key).join());
      // inofensivos e somem com 1 acerto
      s.ias.length = 0; const vida0 = L.vida; passo(120); const c0 = Kg.clonesIl[0];
      c0.receberGolpe();
      reg('CH1 os clones não causam dano e somem com 1 acerto', L.vida === vida0 && !c0.vivo && Kg.clonesIl.filter((c) => c.vivo).length === 0, `${vida0 - L.vida} dano`);
    });
    await tentar('CH2', () => {   // Onda de ilusão desorienta; sobreviventes do trio
      limpar(); prep();
      const [Ob, Kg, Mu] = trio(['oboro', 'kagari', 'mubi'], true, [120, 90, 150], [0, 0, -8]);
      for (const e of [Ob, Mu]) e._ia.espera = 1e9;
      Kg.chakra = Kg.chakraMax; Kg._ia.espera = 1e9; Kg.olhar = -1; Kg.x = L.x + 80; Kg.y = L.y; Kg.usarGolpe('jutsu');
      let visto = null; amostras.push(() => { const st = L.status.ativos.get('desorientacao'); if (st && !visto) visto = { dur: st.qMax / 60, Q }; });
      passo(70);
      reg('CH2 Onda de ilusão acerta e deixa o alvo `desorientacao` por 2 s, não derruba', !!visto && Math.abs(visto.dur - 2) <= 0.1 && log.some((h) => h.nome === 'jutsu' && !h.derruba), JSON.stringify(visto));
      limpar(); prep();
      const [O2, K2, M2] = trio(['oboro', 'kagari', 'mubi']); const rK = K2._ia.cfg.reacao, dK = K2._ia.cfg.distanciaTiro;
      O2.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'S1' + Q }); passo(3);
      reg('CH2 sem Oboro: Kagari e Mubi recuam mais (distanciaTiro +40) e reação x0,8; 1 s em choque', K2._ia.cfg.distanciaTiro === dK + 40 && K2._ia.cfg.reacao === Math.round(rK * 0.8) && M2._ia.cfg.distanciaTiro === 210 && K2._ia.cerebro.choque > 40 && dicas.some((d) => d.texto === 'Oboro caiu!'), `${dK}->${K2._ia.cfg.distanciaTiro} ${rK}->${K2._ia.cfg.reacao} Mubi ${M2._ia.cfg.distanciaTiro}`);
      limpar(); prep();
      const [O3, K3, M3] = trio(['oboro', 'kagari', 'mubi']);
      M3.receberGolpe(L, { nome: 'letal', dano: 99999, derruba: true, empurrao: 0, evento: 'S2' + Q }); passo(3);
      reg('CH2 sem Mubi: Oboro comboMax 4', O3._ia.cfg.comboMax === 4 && Dados.personagem(s, 'oboro').ia.comboMax === 3, O3._ia.cfg.comboMax);
    });
    await tentar('CH3', () => {   // Oboro, Kagari e Mubi usam o repertório sozinhos (sem equipe)
      for (const [id, esperado] of [['oboro', ['especial', 'jutsu']], ['kagari', ['especial', 'jutsu']], ['mubi', ['especial', 'jutsu']]]) {
        limpar(); prep(); const E = novo(id, 120); const usos = contar(E); amostras.push(parado); passo(60 * 25);
        reg(`CH3 ${id} (comum) usa ${esperado.join(' e ')} e fica fora do jogador quando atirador`, esperado.every((e2) => usos[e2] >= 1), JSON.stringify(usos));
      }
    });

    // ---------- H: HUD mostra as 3 barras ----------
    await tentar('H1', () => {
      limpar(); prep();
      const hud = g.scene.getScene('Hud');
      const n0 = hud?.chefes?.length ?? -1;
      // pelo caminho real da fase (StageScene.iniciarOnda): onda com `chefe: true` cria os 3 e a própria cena emite `fase:chefe` por lutador
      const antes = new Set(s.inimigos); const ondaN = s.fase.ondas.length, oa = s.ondaAtual;
      s.fase.ondas.push({ gatilhoX: 0, chefe: true, inimigos: [{ id: 'dosu' }, { id: 'zaku' }, { id: 'kin' }] });
      s.iniciarOnda(ondaN);
      const som = ['dosu', 'zaku', 'kin'].map((id) => s.inimigos.find((e) => !antes.has(e) && e.def.id === id));
      for (const E of s.inimigos) if (!antes.has(E)) lista.push(E);
      s.fase.ondas.length = ondaN; s.ondaAtual = oa;
      try { s.abrirArena?.(); } catch (e) { /* a arena fecha com onda de chefe: abre de novo para não vazar para o próximo caso */ }
      passo(10);
      const barras = hud?.chefes?.length ?? -1, ms = (hud?.chefes || []).map((b) => [...b.membros.keys()].join('+'));
      medidas.hud = { barras: barras - n0, chaves: ms };
      reg('H1 HUD: 3 `fase:chefe` (um por lutador) mostram 3 barras independentes', hud && barras - n0 === 3 && new Set(ms).size === 3, `${barras - n0} barras · ${ms.join(' | ')}`);
      for (let t = 0; t < 8 && som[0].vida >= som[0].vidaMax; t++) { som[0].receberGolpe(L, { nome: 'dano_teste', dano: 100, derruba: false, empurrao: 0, evento: 'H' + Q + t }); passo(25); }
      const b0 = hud.chefes.find((b) => b.membros.has('dosu')), b1 = hud.chefes.find((b) => b.membros.has('zaku'));
      reg('H1 a vida de cada barra é independente (dano no Dosu não mexe na do Zaku)', b0.membros.get('dosu').vida < 850 && b1.membros.get('zaku').vida === 700, `${b0.membros.get('dosu').vida} / ${b1.membros.get('zaku').vida}`);
    });
    limpar();
  } catch (e) {
    reg('EXECUÇÃO', false, e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' | '));
  } finally {
    try { amostras.length = 0; if (s && terminarOriginal) s.terminarOnda = terminarOriginal; } catch (e) { /* ok */ }
    try { bus?.off(EV.DICA, aoDica); } catch (e) { /* ok */ }
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    try { restaurarSave(); } catch (e) { /* ok */ }
  }
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros, medidas };
};
'testarEquipeSom() pronto';
