// Secretos supremos do Kakashi (Kamui Raikiri, Daibakufu) e do Gaara (Sabaku Taisō, Shukaku de areia) — 2026-12-12.
// Uso: await fetch('/tools/testes/secretos_supremos.js').then(r=>r.text()).then(eval); await testarSupremos()
// Devolve { total, passaram, falhas, tudo }. Deixa window.SS = { s, L, bonecos, preparar, passo, x0, y } para fotos.
window.testarSupremos = async function (fase = 'campo_treinamento', so = null) {   // so: 'kakashi' para parar nele (fotos)
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  const tudo = [];
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  let s, L, x0, y, bonecos = [], log = [];
  const abrir = async (id) => {
    await NCT.esperarCarga(id, 'secretos_supremos');
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    const antes = g.scene.getScene('Stage')?.jogadores?.[0];
    g.scene.start('Stage', { faseId: fase, personagens: [id] });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.jogadores[0] !== antes && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(10);
    s = g.scene.getScene('Stage'); s.terminarOnda = () => {};
    L = s.jogadores[0]; y = Math.round((s.chao.yMin + s.chao.yMax) / 2); x0 = s.cameras.main.scrollX + 200;
    bonecos = [];
  };
  const limpar = () => { s.ias.length = 0; for (const e of s.inimigos) if (!bonecos.includes(e)) e.destruir(); s.inimigos = s.inimigos.filter((e) => bonecos.includes(e)); };
  // preparar([[dx, dy], ...], op): L parado em x0 olhando para a direita, bonecos sem IA nas posições (dx a partir de L)
  const preparar = (pos, op = {}) => {
    limpar(); bonecos.forEach((b) => b.destruir()); s.inimigos = []; bonecos = []; log = [];
    L.projeteis.forEach((p) => p.destruir?.()); L.projeteis.length = 0;   // entidade de um secreto anterior (foto interrompida) não pode pegar os bonecos novos
    L.x = x0; L.y = y; L.olhar = 1; L.golpe = null; L.z = 0; L.vz = 0; L.vida = L.vidaMax; L.chakra = L.chakraMax; L.invencivel = 0;
    L.modos.recargas.clear(); L.modos.encerrarAmp?.(); if (L.estado !== 'parado') L.mudar('parado');
    for (const [dx, dy] of pos) {
      const E = new Lutador(s, Dados.personagem(s, op.id || 'ninja_renegado'), { x: x0 + dx, y: y + dy, equipe: 'inimigo', olhar: -1 });
      E.kawarimiRecarga = 99999; E.vida = E.vidaMax = op.vida ?? 9999; if (op.chefe) E.chefe = true;
      const rec = E.receberGolpe.bind(E);
      E.receberGolpe = (a, gg) => { const r = rec(a, gg); if (r && r !== 'kawarimi') log.push({ b: bonecos.indexOf(E), ev: String(gg.evento).split(':').pop(), dano: gg.dano }); return r; };
      s.inimigos.push(E); bonecos.push(E);
    }
    passo(1);
  };
  const rodar = (q, cada) => { for (let i = 0; i < q; i++) { passo(1); limpar(); cada?.(i + 1); } };
  const de = (b) => log.filter((h) => h.b === b);
  try {
    // ---------- Kakashi ----------
    await abrir('kakashi');
    const ks = L.def.secretos || {};
    reg('K0 comandos: Kamui Raikiri = frente, frente, jutsu (requer Mangekyō); Daibakufu = baixo, frente, jutsu', JSON.stringify(ks.kamui_raikiri?.passos) === '["frente","frente","jutsu"]' && ks.kamui_raikiri?.requer?.[0] === 'mangekyo' && JSON.stringify(ks.daibakufu?.passos) === '["baixo","frente","jutsu"]', '');
    const pass = L.modos.comandos().map((c) => c.passos.join(','));
    reg('K0 nenhum comando repetido no Kakashi', new Set(pass).size === pass.length, pass.join(' | '));
    preparar([[150, 0]]);
    reg('K1 sem Mangekyō o Kamui Raikiri não sai', L.modos.podeAtivar('kamui_raikiri').ok === false, L.modos.podeAtivar('kamui_raikiri').motivo);
    preparar([[150, 0]]);
    L.modos.ativar('kamui_raikiri', { teste: true });
    let zMax = 0; rodar(120, () => { zMax = Math.max(zMax, bonecos[0].z || 0); });
    reg('K2 um alvo só: leva os 4 cortes (kr1..kr4)', JSON.stringify(de(0).map((h) => h.ev)) === '["kr1","kr2","kr3","kr4"]', JSON.stringify(de(0).map((h) => h.ev)));
    reg('K3 o último é o maior e lança', de(0)[3]?.dano === 60 && zMax > 20, `dano ${de(0)[3]?.dano} z ${Math.round(zMax)}`);
    reg('K4 o Kakashi volta à guarda', L.estado === 'parado', L.estado);
    preparar([[90, -20], [200, 20], [300, 0], [500, 0]]);
    L.modos.ativar('kamui_raikiri', { teste: true }); rodar(120);
    reg('K5 três alvos a ≤ 320 px: cada um leva ao menos 1 corte; o de 500 px nada', de(0).length >= 1 && de(1).length >= 1 && de(2).length >= 1 && de(3).length === 0, [0, 1, 2, 3].map((b) => de(b).length).join('/'));
    preparar([[150, 0]], { chefe: true, vida: 60 });
    L.modos.ativar('kamui_raikiri', { teste: true }); rodar(120);
    reg('K6 chefe com pouca vida não morre (fica com ≥ 1)', bonecos[0].vivo && bonecos[0].vida >= 1, `vida ${bonecos[0].vida}`);

    preparar([[120, -25], [300, 25], [-80, 0]]);
    const vidaK = L.vida, xs = bonecos.map((b) => b.x);
    L.modos.ativar('daibakufu', { teste: true }); rodar(150);
    reg('K7 Daibakufu: os 2 da frente levam 3 acertos (cb1..cb3)', de(0).length === 3 && de(1).length === 3, `${de(0).length}/${de(1).length}`);
    reg('K8 o de trás e o próprio Kakashi não levam nada', de(2).length === 0 && L.vida === vidaK, `trás ${de(2).length} vida ${vidaK}->${L.vida}`);
    reg('K9 arrasta para a frente (≥ 120 px) e molha', bonecos[0].x - xs[0] >= 120 && bonecos[0].status.tem('molhado'), `arrastou ${Math.round(bonecos[0].x - xs[0])}`);
    reg('K10 a onda some sozinha (nenhuma entidade sobra)', !L.projeteis.some((p) => p.vivo && p.supremo), L.projeteis.filter((p) => p.vivo).length);

    // ---------- Gaara ----------
    if (so === 'kakashi') throw 'parar';
    await abrir('gaara');
    const gs = L.def.secretos || {};
    reg('G0 comandos: Sabaku Taisō = frente, baixo, jutsu; Shukaku = trás, baixo, jutsu', JSON.stringify(gs.sabaku_taiso?.passos) === '["frente","baixo","jutsu"]' && JSON.stringify(gs.shukaku?.passos) === '["tras","baixo","jutsu"]', '');
    preparar([[110, -20], [-150, 20], [900, 0]]);
    L.chakra = L.chakraMax;
    reg('G1 o Sabaku Taisō sai pelo caminho normal (custo e recarga)', L.modos.ativar('sabaku_taiso') && L.chakra === L.chakraMax - 50, `chakra ${L.chakra}`);
    let preso = null; rodar(150, (q) => { if (q === 60) preso = bonecos.slice(0, 2).map((b) => b.status.tem('amarrado')); });
    reg('G2 os dois na tela ficam presos na areia', preso?.[0] && preso?.[1], JSON.stringify(preso));
    reg('G3 depois a onda: 2 acertos cada (ta1 prende, ta2 esmaga 70)', JSON.stringify(de(0).map((h) => h.ev)) === '["ta1","ta2"]' && de(1).length === 2 && de(0)[1].dano === 70, JSON.stringify(de(0)));
    reg('G4 fora da tela (900 px) nada', de(2).length === 0, de(2).length);
    preparar([[120, 0], [60, 70]]);
    const xb = bonecos[0].x;
    L.modos.ativar('shukaku', { teste: true }); rodar(150);
    reg('G5 Shukaku: o da faixa leva 5 acertos (sh1..sh5)', de(0).length === 5, JSON.stringify(de(0).map((h) => h.ev)));
    reg('G6 é empurrado até perto da borda (≥ 200 px)', bonecos[0].x - xb >= 200, `andou ${Math.round(bonecos[0].x - xb)}`);
    reg('G7 fora da faixa (dy 70) nada', de(1).length === 0, de(1).length);
    reg('G8 nada sobra no fim (entidades)', !L.projeteis.some((p) => p.vivo && p.supremo), L.projeteis.filter((p) => p.vivo).length);
  } catch (e) { if (e !== 'parar') reg('EXCEÇÃO', false, e.message + ' ' + (e.stack || '').split('\n')[1]); }
  window.SS = { s, L, bonecos: () => bonecos, preparar, passo, rodar, get x0() { return x0; }, get y() { return y; } };
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo };
};
