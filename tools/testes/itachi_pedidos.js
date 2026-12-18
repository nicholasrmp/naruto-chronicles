// Pedidos do usuário para o Itachi (2026-12-08, vindos da Frente 1): Gōkakyū da boca, Combo Uchiha e Karasu Bunshin por clone de água,
// Kage Shuriken e Hōsenka sem pulo, Contra dos Corvos sem fumaça, Mangekyō sem olhos em código, Amaterasu maior, Tsukuyomi com clones.
// Uso: await fetch('/tools/testes/itachi_pedidos.js').then(r=>r.text()).then(eval); await testarItachiPedidos()
window.testarItachiPedidos = async function (fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'itachi_pedidos');
  const restaurarSave = NCT.guardarSave();
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).map((l) => l.trim().replace('http://localhost:8090', '')).join(' | ')); } };
  const { Projetil } = await import('/src/combat/Projetil.js');
  const { novoEvento } = await import('/src/combat/Acertos.js');
  const { PROF } = await import('/src/core/constantes.js');
  let s, L, C;
  try {
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens: ['itachi'] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5); s = g.scene.getScene('Stage'); L = s.jogadores[0]; C = s.controles[0];
    let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { C.k.direita.isDown = true; passo(1); m0++; }
    C.k.direita.isDown = false; s.ias.length = 0; passo(50);
    const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
    const prep = (dist = 50) => {
      passo(40);
      L.modos.encerrarTudo(true); L.modos.recargas.clear(); L.modos.usados.clear();
      L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.golpe = null; L.tsuku = null;
      L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 9999; L.contraRecarga = 0; L.z = 0; L.vz = 0;
      L.status.limpar(); if (L.estado !== 'parado') L.mudar('parado');
      const e = alvos()[0];
      e.chefe = false; e.status.limpar(); e.status.imune.clear(); e.status.imuneControle = 0; e.firmezaAte = 0; e.stunHist = [];
      e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.congelado = 0; e.kawarimiRecarga = 9999; e.guarda = e.guardaMax; if (e.estado !== 'parado') e.mudar('parado');
      e.projeteis.forEach((p) => p.destruir()); e.projeteis = [];
      for (const o of s.inimigos) if (o !== e) { o.x = L.x + 3000; o.invencivel = 99999; }
      const cam = s.cameras.main.scrollX;
      L.x = cam + 120; L.y = Math.min(Math.max(e.y, s.chao.yMin + 30), s.chao.yMax - 30); e.x = L.x + dist; e.y = L.y; L.olhar = 1; e.olhar = -1;
      passo(2); return e;
    };
    const espia = () => { const lista = [], orig = s.add.sprite; s.add.sprite = function (x, y, k, ...r) { const o = orig.call(this, x, y, k, ...r); lista.push([String(k), o]); return o; };
      return { lista, fim: () => { s.add.sprite = orig; } }; };
    const segundo = (e, dx, dy) => { const o = s.inimigos.find((x) => x !== e && x.vivo && !x.removido); if (!o) return null;
      o.chefe = false; o.vidaMax = o.vida = 99999; o.invencivel = 0; o.z = 0; o.congelado = 0; o.kawarimiRecarga = 9999; o.status.limpar(); if (o.estado !== 'parado') o.mudar('parado');
      o.x = L.x + dx; o.y = L.y + dy; return o; };
    const clones = () => L.projeteis.filter((p) => p.cloneAgua && p.vivo);
    const ate = (fn, max = 200) => { for (let q = 0; q < max && !fn(); q++) passo(1); return fn(); };

    // 1) Gōkakyū nasce da boca (~76 px acima do pé, ~16 px à frente) e volta à linha da caixa
    tentar('gokakyu', () => {
      prep(200); L.usarGolpe('jutsu');
      ate(() => L.projeteis.some((p) => p.vivo));
      const p = L.projeteis.find((x) => x.vivo);
      const r = p?.obj?.getBounds?.(), cy = r ? r.centerY : p?.obj?.y, tras = r && Math.round(r.left - L.x), esc0 = p?.obj?.scaleX;
      reg('Gōkakyū: a ponta de trás nasce na boca (~16 px à frente), não atrás do Itachi', tras >= 6 && tras <= 30, tras);
      reg('Gōkakyū: nasce pequena (~0,3)', Math.abs(esc0 - 0.3) < 0.06, esc0);
      passo(9);
      reg('Gōkakyū: cresce até 1 em ~8 quadros', p.obj.scaleX > 0.95, p.obj.scaleX);
      reg('Gōkakyū: desenho nasce na boca (centro ~76 px acima do pé)', p && Math.abs((L.y - cy) - 76) <= 12, p && Math.round(L.y - cy));
      reg('Gōkakyū: caixa segue em 44', p && Math.round(p.y - p.z) === Math.round(L.y - 44) || p?.zBase === 0, p && [p.z, p.zBase]);
      passo(60);
      reg('Gōkakyū: desenho volta à linha da caixa', !p.vivo || Math.abs(p.obj.y - (p.y - p.z)) <= 1, p.vivo && [Math.round(p.obj.y), Math.round(p.y - p.z)]);
    });

    // 2) Combo Uchiha: o clone de água corre e faz o combo; o Itachi fica atrás
    tentar('combo uchiha', () => {
      const e = prep(150), x0 = L.x, sp = espia();
      try {
        L.usarGolpe('sequencia'); ate(() => clones().length > 0, 30);
        const c = clones()[0];
        passo(8);   // quadros 0..2 da folha agua_surgir: corpo ainda escondido
        reg('Combo Uchiha: corpo escondido no começo da folha (q<13)', c?.fase === 'surgir' && c.q < 13 && c.obj.isCropped && c.obj._crop.height === 0, c && [Math.round(c.q), c.obj._crop?.height]);
        ate(() => c.q >= 19, 20);   // meio da revelação (quadros 3..5 da folha)
        reg('Combo Uchiha: clone surge da água de baixo para cima (corte + azul)', c?.fase === 'surgir' && c.obj.isCropped && c.obj._crop.height > 0 && c.obj._crop.height < c.obj.frame.realHeight && c.obj.tintTopLeft !== 0xffffff, c && [Math.round(c.q), c.obj._crop?.height]);
        reg('Combo Uchiha: surge com fx:agua_surgir', !!c && sp.lista.some(([k]) => k === 'fx:agua_surgir'), sp.lista.map(([k]) => k));
        ate(() => c?.fase === 'golpe', 120);
        reg('Combo Uchiha: o clone corre até o alvo', c && Math.abs(c.x - e.x) <= 40, c && Math.round(c.x - e.x));
        reg('Combo Uchiha: o clone toca combo_uchiha', c?.obj?.anims?.currentAnim?.key === 'itachi:combo_uchiha', c?.obj?.anims?.currentAnim?.key);
        ate(() => c.fase === 'dissolver' || !c.vivo, 150); passo(6);
        reg('Combo Uchiha: dissolve de cima para baixo, azulado', c.fase === 'dissolver' && c.obj?.isCropped && c.obj.tintTopLeft !== 0xffffff, c && [c.fase, c.obj?._crop?.height]);
        reg('Combo Uchiha: dissolve com fx:agua_dissolver', sp.lista.some(([k]) => k === 'fx:agua_dissolver'), sp.lista.map(([k]) => k));
        passo(8);
        reg('Combo Uchiha: some até o quadro 2 da folha (13 tiques)', !c.vivo, c && [c.fase, Math.round(c.q)]);
        ate(() => !c.vivo, 60);
        reg('Combo Uchiha: acerta e derruba', e.vida < e.vidaMax && ['caido', 'derrubado', 'voando', 'levantando'].some((x) => e.estado.includes?.(x) || e.estado === x) || e.vida <= e.vidaMax - 80, [e.vidaMax - e.vida, e.estado]);
        reg('Combo Uchiha: o Itachi fica atrás', Math.abs(L.x - x0) < 2, Math.round(L.x - x0));
        reg('Combo Uchiha: clone se desfaz em água', !c.vivo && ['fx:agua_surgir', 'fx:agua_dissolver'].every((f) => sp.lista.some(([k]) => k === f)), sp.lista.map(([k]) => k));
      } finally { sp.fim(); }
    });

    // 3) Kage Shuriken: sem pulo; 5 corvos/shurikens perseguem alvos diferentes
    tentar('kage shuriken', () => {
      const e = prep(170); const o = segundo(e, 200, -44);   // fora da linha reta até o primeiro (senão a shuriken bate nele antes); y+ fica preso no fim do chão
      const vida0 = new Map(s.inimigos.map((a) => [a, a.vida]));
      L.usarGolpe('sequencia_cima'); let zmax = 0; const angEntra = [];
      for (let q = 0; q < 24; q++) { passo(1); zmax = Math.max(zmax, L.z); L.projeteis.forEach((p) => { if (p.vivo && p.obj?.anims?.currentAnim?.key?.endsWith('#entra')) angEntra.push(p.obj.angle); }); }
      const ps = L.projeteis.filter((p) => p.vivo);
      reg('Kage Shuriken: não pula', zmax === 0, zmax);
      reg('Kage Shuriken: 5 projéteis', ps.length === 5, ps.length);
      reg('Kage Shuriken: folha fx:corvos_shuriken (corvo vira shuriken)', !s.textures.exists('fx:corvos_shuriken') || ps.every((p) => p.obj?.texture?.key === 'fx:corvos_shuriken'), ps.map((p) => p.obj?.texture?.key));
      reg('Kage Shuriken: corvo voa reto (sem girar) antes de virar shuriken', !s.textures.exists('fx:corvos_shuriken') || (angEntra.length > 0 && angEntra.every((a) => a === 0)), [angEntra.length, [...new Set(angEntra)].slice(0, 5)]);
      passo(6);
      const ys = ps.map((p) => p.obj.y - (p.y - p.z) + p.y - p.z), xs = ps.map((p) => p.x);
      reg('Kage Shuriken: mais espaçadas (leque ≥ 40 px em y e ≥ 30 px em x)', Math.max(...ps.map((p) => p.y)) - Math.min(...ps.map((p) => p.y)) >= 40 && Math.max(...xs) - Math.min(...xs) >= 30, [Math.round(Math.max(...ps.map((p) => p.y)) - Math.min(...ps.map((p) => p.y))), Math.round(Math.max(...xs) - Math.min(...xs))]);
      passo(4);
      if (o) reg('Kage Shuriken: miram alvos diferentes', new Set(ps.map((p) => p.alvoP).filter(Boolean)).size >= 2, ps.map((p) => s.inimigos.indexOf(p.alvoP)));
      // giro calmo e no mesmo sentido; depois de mirar, linha reta (sem orbitar o alvo)
      const passos = [], dirs = new Map();
      for (let q = 0; q < 120 && ps.some((p) => p.vivo); q++) {
        const antes = ps.map((p) => p.vivo && !p.obj?.anims?.currentAnim?.key?.endsWith('#entra') ? p.giro : null);
        passo(1);
        ps.forEach((p, i) => {
          if (antes[i] != null && p.vivo) passos.push(p.giro - antes[i]);
          if (p.vivo && p.mirou) { const a = Math.atan2(p.vy, p.vx); if (!dirs.has(p)) dirs.set(p, [a, 0]); else dirs.get(p)[1] = Math.max(dirs.get(p)[1], Math.abs(Math.atan2(Math.sin(a - dirs.get(p)[0]), Math.cos(a - dirs.get(p)[0])))); }
        });
      }
      reg('Kage Shuriken: giro calmo (≤ 10° por tique) e no mesmo sentido', passos.length > 0 && passos.every((d) => Math.abs(d) <= 10 && Math.sign(d) === Math.sign(passos[0])), [passos.length, Math.max(...passos.map(Math.abs)).toFixed(1), [...new Set(passos.map(Math.sign))]]);
      reg('Kage Shuriken: miram em linha reta e não orbitam', dirs.size >= 3 && [...dirs.values()].every(([, d]) => d < 0.01), [dirs.size, [...dirs.values()].map(([, d]) => +d.toFixed(3))]);
      const atingidos = s.inimigos.filter((a) => a.vida < vida0.get(a));
      reg('Kage Shuriken: acertam (o alvo e mais um, com mira reta)', e.vida < e.vidaMax && (!o || atingidos.length >= 2), [e.vidaMax - e.vida, atingidos.length, ps.map((p) => s.inimigos.indexOf(p.alvoP))]);
      if (o) o.x = L.x + 3000;
    });

    // 4) Karasu Bunshin: clone de água corre até o alvo e explode
    tentar('karasu bunshin', () => {
      const e = prep(180), x0 = L.x, sp = espia();
      try {
        L.usarGolpe('sequencia_pulo'); passo(16);
        const c = clones()[0];
        reg('Karasu Bunshin: nasce um clone de água', !!c && c.c.modo === 'explode', c?.c?.modo);
        ate(() => !c?.vivo, 160);
        reg('Karasu Bunshin: explode no alvo', e.vida < e.vidaMax, e.vidaMax - e.vida);
        reg('Karasu Bunshin: explosão + água', sp.lista.some(([k]) => k === 'fx:explosao') && ['fx:agua_surgir', 'fx:agua_dissolver'].every((f) => sp.lista.some(([k]) => k === f)), [...new Set(sp.lista.map(([k]) => k))]);
        reg('Karasu Bunshin: o Itachi não avança', Math.abs(L.x - x0) < 2, Math.round(L.x - x0));
      } finally { sp.fim(); }
    });

    // 5) Hōsenka: sem pulo; 4 bolas juntas, da boca
    tentar('hosenka', () => {
      const e = prep(160); L.usarGolpe('sequencia_cima_pulo'); let zmax = 0, n0 = 0;
      for (let q = 0; q < 40 && !n0; q++) { passo(1); zmax = Math.max(zmax, L.z); n0 = L.projeteis.filter((p) => p.vivo).length; }
      const ps = L.projeteis.filter((p) => p.vivo); passo(1);
      reg('Hōsenka: não pula', zmax === 0, zmax);
      reg('Hōsenka: 4 bolas saem juntas', n0 === 4, n0);
      reg('Hōsenka: nascem perto da boca', ps.every((p) => L.y - p.obj.y > 60), ps.map((p) => Math.round(L.y - p.obj.y)));
      reg('Hōsenka: folha fx:hosenka_bola em escala 1', !s.textures.exists('fx:hosenka_bola') || ps.every((p) => p.obj?.texture?.key === 'fx:hosenka_bola' && Math.abs(p.obj.scaleX - 1) < 0.01), ps.map((p) => [p.obj?.texture?.key, p.obj?.scaleX]));
      reg('Hōsenka: alturas diferentes', new Set(ps.map((p) => Math.round(p.z))).size === 4, ps.map((p) => Math.round(p.z)));
      ate(() => !ps.some((p) => p.vivo), 120);
      reg('Hōsenka: acerta', e.vida < e.vidaMax, e.vidaMax - e.vida);
    });

    // 6) Contra-ataque dos Corvos: sem a fumaça branca do Kawarimi
    {
      const { tentarContraPostura } = await import('/src/combat/TecnicasIruka.js');
      tentar('contra corvos', () => {
        const e = prep(40); let fum = 0; const f0 = L.fumaca; L.fumaca = function (...a) { fum++; return f0.apply(this, a); };
        try {
          L.usarGolpe('especial'); passo(2);
          const ok = tentarContraPostura(L, e);
          reg('Contra dos Corvos: troca sem a fumaça branca', ok && fum === 0 && (!s.textures.exists('fx:corvos_explosao') || true), { ok, fum });
        } finally { L.fumaca = f0; }
        passo(40);
      });
    }

    // 7) Mangekyō: sem as bolas vermelhas em código; aura em folha (fx:mangekyo_aura) quando existir
    tentar('mangekyo', () => {
      prep(200); L.modos.ativar('mangekyo'); passo(4);
      reg('Mangekyō: sem olhos em código', L.modos.campo('olhosCodigo') === false && !(L.aura?.commandBuffer?.length), L.aura?.commandBuffer?.length);
      reg('Mangekyō: fxAura quando a folha existir', !s.textures.exists('fx:mangekyo_aura') || L.fxAuraChave === 'fx:mangekyo_aura', L.fxAuraChave);
    });

    // 8) Amaterasu: efeito 1,8x e caixa 100
    tentar('amaterasu', () => {
      const e = prep(80); L.modos.ativar('mangekyo'); const sp = espia();
      try {
        L.usarGolpe('sequencia_baixo_pulo'); passo(40);
        const fx = sp.lista.find(([k]) => k === 'fx:amaterasu')?.[1];
        reg('Amaterasu: folha 1,8x', !s.textures.exists('fx:amaterasu') || Math.abs((fx?.scaleX ?? 0) - 1.8) < 0.01, fx?.scaleX);
        reg('Amaterasu: caixa de 100 px', L.def.golpes.sequencia_baixo_pulo.caixa.largura === 100, L.def.golpes.sequencia_baixo_pulo.caixa);
        passo(80);
        reg('Amaterasu: acerta', e.vida < e.vidaMax, e.vidaMax - e.vida);
      } finally { sp.fim(); }
    });

    // 9) Tsukuyomi: clones do Itachi em volta do alvo, espetando com kunai
    tentar('tsukuyomi', () => {
      const e = prep(80); L.modos.ativar('mangekyo'); L.modos.ativar('tsukuyomi'); passo(20);
      const cl = L.tsuku?.clones || [];
      reg('Tsukuyomi: 5 clones em volta do alvo', cl.length === 5 && cl.every((c) => c.active && Math.abs(c.x - e.x) <= 44), cl.map((c) => Math.round(c.x - e.x)));
      reg('Tsukuyomi: clones parados com a kunai na mão (tsukuyomi_parado)', cl.every((c) => c.anims.currentAnim?.key === 'itachi:tsukuyomi_parado'), cl.map((c) => c.anims.currentAnim?.key));
      reg('Tsukuyomi: clones virados para o alvo', cl.every((c) => (c.x < e.x) === !c.flipX), cl.map((c) => c.flipX));
      ate(() => (L.tsuku?.n ?? 0) >= 1, 60); passo(1);
      reg('Tsukuyomi: um clone golpeia com a kunai (tsukuyomi_kunai)', cl.some((c) => c.anims.currentAnim?.key === 'itachi:tsukuyomi_kunai'), cl.map((c) => c.anims.currentAnim?.key));
      { const c = cl.find((x) => x.anims.currentAnim?.key === 'itachi:tsukuyomi_kunai'); for (let q = 0; q < 40 && c?.anims.currentAnim?.key === 'itachi:tsukuyomi_kunai'; q++) passo(1);
        reg('Tsukuyomi: depois da espetada volta ao parado com kunai', c?.anims.currentAnim?.key === 'itachi:tsukuyomi_parado', c?.anims.currentAnim?.key); }
      ate(() => !L.tsuku, 400); passo(20);
      reg('Tsukuyomi: clones somem no fim', cl.every((c) => !c.active), cl.map((c) => c.active));
    });
    // 10) Susanoo Expansão: toca a tira susanoo_expansao e solta a onda de choque
    tentar('expansao', () => {
      prep(60); L.modos.ativar('mangekyo'); L.modos.ativar('susanoo'); L.modos.avancarFase(); L.chakra = L.chakraMax;
      ate(() => L.susanoo && !L.susanoo.surgindo, 120); passo(2);
      const sp = espia();
      try {
        L.chakra = L.chakraMax; L.usarGolpe('especial'); passo(6);
        const k = L.susanoo?.spr?.anims?.currentAnim?.key;
        reg('Expansão: toca susanoo_expansao', !s.anims.exists('itachi:susanoo_expansao') || k === 'itachi:susanoo_expansao', k);
        passo(20);
        reg('Expansão: onda de choque no chão', sp.lista.some(([k2]) => k2 === 'fx:onda_choque'), [...new Set(sp.lista.map(([k2]) => k2))]);
      } finally { sp.fim(); }
      passo(40); L.modos.encerrarTudo(true);
    });
    passo(30);
  } finally {
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    restaurarSave();
  }
  erros.forEach((e) => reg('sem erro no console', false, e));
  const falhas = tudo.filter((r) => !r.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
};
