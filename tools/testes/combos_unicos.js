// Teste dos combos únicos (Frente 4, 2026-12-07; pedido da Frente 1, docs/matriz_combos_jogaveis.md R1–R4).
// Uso (página do jogo carregada, numa fase): await fetch('/tools/testes/combos_unicos.js').then(r=>r.text()).then(eval); await testarCombosUnicos()
// U1: nenhum dos 14 jogáveis repete a cadeia J (nome, início e dano de cada golpe) de outro.
// U2–U4: Dosu (pesado, dano de guarda, o 3º atordoa curto sem derrubar), Zaku (o 3º afasta ~60 px sem derrubar),
// Kin (rápida e fraca, tira acelerada por `velAnim`, o 3º desorienta 1 s sem derrubar).
// U5: Katon do Itachi diferente do Sasuke/Kakashi (lento, maior, atravessa). U6: CJ do Itachi ≠ do Iruka (Kage Shuriken). U7: nome do FK do Lee.
window.testarCombosUnicos = async function () {
  const g = NC.game, res = [], reg = (nome, ok, det = '') => res.push({ nome, ok: !!ok, det: String(det) });
  const passo = (n = 1) => { for (let i = 0; i < n; i++) g.step(g.loop.time + 16.67, 16.67); };
  const { Dados } = await import('/src/core/Dados.js');
  const sc0 = g.scene.getScene('Stage') || g.scene.getScenes(true)[0];
  const ids = Dados.roster(sc0).map((r) => r.id ?? r);
  const defs = Object.fromEntries(ids.map((id) => [id, Dados.personagem(sc0, id)]));
  const assin = (G) => { const c = []; for (let n = 'ataque1'; n && G?.[n] && c.length < 6; n = G[n].proximo) c.push(`${G[n].nome}/${G[n].inicio}/${G[n].dano}`); return c.join(' > '); };
  const vistos = {};
  for (const id of ids) { const a = assin(defs[id]?.golpes); (vistos[a] ??= []).push(id); }
  const rep = Object.values(vistos).filter((l) => l.length > 1);
  reg('U1 cadeias J diferentes nos 14 jogáveis', ids.length >= 14 && rep.length === 0, rep.map((l) => l.join('=')).join('; ') || `${ids.length} ok`);

  const G = (id) => defs[id].golpes;
  const katon = ['sasuke', 'kakashi', 'itachi'].map((id) => G(id).jutsu.projetil);
  reg('U5 Katon do Itachi: mais lento, maior e atravessa', katon[2].velocidade < katon[0].velocidade && katon[2].raio > katon[0].raio && katon[2].atravessa === true && !katon[0].atravessa,
    katon.map((p) => `${p.velocidade}/${p.raio}/${!!p.atravessa}`).join(' · '));
  const cjI = G('itachi').sequencia_cima, cjR = G('iruka').sequencia_cima;
  reg('U6 CJ do Itachi ≠ Iruka (Kage Shuriken 2026-12-08: 5 corvos/shurikens que perseguem alvos diferentes, um quebra defesa)', cjI.nome !== cjR.nome && cjI.projetil.quantidade === 5 && cjI.projetil.persegue?.alvosDiferentes && cjI.projetil.variantes.some((v) => v.quebraDefesa), cjI.nome);
  reg('U7 FK do Lee renomeado', G('rock_lee').sequencia_pulo.nome !== G('sasuke').sequencia_pulo.nome, G('rock_lee').sequencia_pulo.nome);

  // Cena: cada um dos três do Som contra um inimigo parado
  const ESPERA = {
    dosu: (L, e, r) => [['U2 Dosu: cadeia pesada (início ≥ 9) com dano de guarda', G('dosu').ataque1.inicio >= 9 && G('dosu').ataque3.danoGuarda > 1, ''],
      ['U2 Dosu: Onda do Amplificador atordoa curto sem derrubar', r.acertou && !r.caiu && r.atordoado > 0 && r.atordoado <= 12, JSON.stringify(r)]],
    zaku: (L, e, r) => [['U3 Zaku: Rajada de Palma afasta ≥ 40 px sem derrubar', r.acertou && !r.caiu && r.dx >= 40, JSON.stringify(r)]],
    kin: (L, e, r) => [['U4 Kin: tira acelerada (velAnim) e golpes rápidos', r.escala > 1 && G('kin').ataque1.inicio <= 4, `timeScale ${r.escala}`],
      ['U4 Kin: Senbon do Sino desorienta sem derrubar', r.acertou && !r.caiu && r.desorientado, JSON.stringify(r)]],
  };
  try {
    for (const id of Object.keys(ESPERA)) {
      for (let tent = 0; tent < 3 && g.scene.getScene('Stage')?.jogadores?.[0]?.id !== id; tent++) {
        g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key)); passo(2);
        g.scene.start('Stage', { faseId: 'campo_treinamento', personagens: [id] });
        for (let m = 0; m < 120; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0]?.id === id && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
      }
      passo(5);
      const s = g.scene.getScene('Stage'), L = s.jogadores[0], k = s.controles[0].k;
      let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
      k.direita.isDown = false; s.ias.length = 0; passo(50);
      L.vida = L.vidaMax = 999999; L.invencivel = 0; L.golpe = null; L.z = 0; L.olhar = 1; L.status.limpar(); L.modos.recargas.clear();
      if (L.estado !== 'parado') L.mudar('parado');
      const vivos = s.inimigos.filter((e) => e.vivo && !e.removido), e = vivos[0];
      for (const o of vivos) if (o !== e) o.x = L.x + 3000;
      e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.golpe = null; e.status.limpar(); e.status.imune?.clear(); e.status.imuneControle = 0; e.guarda = e.guardaMax;
      if (e.estado !== 'parado') e.mudar('parado');
      L.x = Math.max(L.limitesX()[0] + 20, Math.min(L.x, L.limitesX()[1] - 260)); e.x = L.x + 40; e.y = L.y; e.olhar = -1;
      const x0 = e.x, v0 = e.vida;
      L.usarGolpe('ataque3');
      const r = { acertou: false, caiu: false, atordoado: 0, dx: 0, desorientado: false, escala: 1 };
      for (let i = 0; i < 70; i++) {
        passo(1);
        if (L.estado === 'golpe') r.escala = Math.max(r.escala, L.corpo?.anims?.timeScale ?? 1);
        if (e.vida < v0) r.acertou = true;
        if (['caido', 'levantando'].includes(e.estado)) r.caiu = true;
        r.atordoado = Math.max(r.atordoado, Math.round(e.atordoado ?? 0));
        r.dx = Math.max(r.dx, Math.round(e.x - x0));
        if (e.status.tem('desorientacao')) r.desorientado = true;
      }
      if (id === 'kin') {   // velAnim só vale nos golpes que o têm
        L.mudar('parado'); L.golpe = null; L.usarGolpe('ataque1'); passo(2); r.escala = L.corpo?.anims?.timeScale ?? 1;
      }
      for (const [n, ok, det] of ESPERA[id](L, e, r)) reg(n, ok, det);
    }
  } catch (err) { reg('erro', false, err.stack); }
  const falhas = res.filter((x) => !x.ok);
  console.log(`[combos_unicos] ${res.length - falhas.length}/${res.length}`, falhas);
  return { total: res.length, falhas, res };
};
