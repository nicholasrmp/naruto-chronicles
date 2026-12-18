// Teste dos efeitos fx83–100 ligados pela Frente 4 (2026-12-07): rastros automáticos (Rastros.js), folhas do Lee, corte/cratera do Zabuza,
// explosão e corrente de ar do Zaku, sinos e anel de agulhas da Kin.
// Uso: await fetch('/tools/testes/rastros.js').then(r=>r.text()).then(eval); await testarRastros()
// Para cada caso: abre a fase com o ninja, usa o golpe (chakra cheio, sem recarga) e anota as texturas `fx:*` criadas por scene.add.sprite.
window.testarRastros = async function (fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'rastros');
  const restaurarSave = NCT.guardarSave();
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const { tipoRastro } = await import('/src/combat/Rastros.js');
  // [ninja, golpe, efeitos esperados, quadros a avançar]
  const casos = [
    ['naruto', 'ataque1', ['fx:rastro_soco'], 30], ['naruto', 'ataque3', ['fx:rastro_chute'], 40], ['naruto', 'giro_baixo', ['fx:rastro_giro'], 60],
    ['sasuke', 'ataque4', ['fx:rastro_subida'], 50], ['sakura', 'ataque3', ['fx:rastro_chute'], 40],
    // Lee (2026-12-08): "não usa chakra → nada azul": tem o mapa `rastros` (fx:lee_rastro_*), então nunca cai no fx:rastro_* azul (ver lee_pedidos.js)
    ['rock_lee', 'ataque3', [], 40], ['rock_lee', 'ataque4', ['fx:folhas_konoha'], 50],
    ['rock_lee', 'jutsu', ['fx:folhas_konoha'], 70], ['rock_lee', 'especial', ['fx:folhas_konoha'], 70],
    ['zabuza', 'ataque1', ['fx:corte_espada_grande'], 40], ['zabuza', 'ataque3', ['fx:corte_espada_grande', 'fx:cratera'], 50],
    ['zabuza', 'especial', ['fx:corte_espada_grande', 'fx:cratera'], 80], ['zabuza', 'sequencia', ['fx:corte_espada_grande'], 100],
    ['zaku', 'especial', ['fx:zaku_explosao_chao'], 50], ['zaku', 'sequencia_baixo_pulo', [], 10],
    ['kin', 'ataque1', [], 30],
  ];
  try {
    for (const [id, nome, esperado, n] of casos) {
      try {
        g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
        g.scene.start('Stage', { faseId: fase, personagens: [id] });
        for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
        passo(5);
        const s = g.scene.getScene('Stage'), L = s.jogadores[0];
        s.ias.length = 0; passo(30);
        const criados = [], orig = s.add.sprite;
        s.add.sprite = function (x, y, chave, ...r) { if (String(chave).startsWith('fx:')) criados.push(chave); return orig.call(this, x, y, chave, ...r); };
        L.chakra = L.chakraMax ?? 999; L.modos.recargas.clear();
        const ok = L.usarGolpe(nome);
        passo(n);
        s.add.sprite = orig;
        const falta = esperado.filter((e) => !criados.includes(e));
        const rastroIndevido = !esperado.some((e) => e.startsWith('fx:rastro')) && criados.some((c) => c.startsWith('fx:rastro'));
        reg(`${id}.${nome} → ${esperado.join(' + ') || 'sem rastro'}`, ok && !falta.length && !rastroIndevido, { usou: ok, tipo: tipoRastro(L.def.golpes?.[nome]), criados: [...new Set(criados)] });
      } catch (e) { reg(`${id}.${nome}`, false, 'EXCEÇÃO: ' + e.message); }
    }
    // Classificação por nome (sem jogo)
    const cl = [['Soco direto', 'soco'], ['Chute alto', 'chute'], ['Rasteira giratória', 'giro'], ['Chute ascendente', 'subida'], ['Joelhada', 'chute'],
      ['Corte de kunai', null], ['Estocada de kunai', null], ['Palma de Ar', null], ['Gancho Sônico', null], ['Mordida', null], ['Chicote de areia', null]];
    for (const [nome, tipo] of cl) { const r = tipoRastro({ nome, caixa: { x: 0, largura: 40 } }); reg(`nome "${nome}" → ${tipo}`, r === tipo, r); }
    reg('jutsu sem `rastro` não ganha rastro', tipoRastro({ nome: 'Soco', caixa: {}, custoChakra: 20 }) === null, null);
    reg('`rastro: false` desliga', tipoRastro({ nome: 'Soco', caixa: {}, rastro: false }) === null, null);
  } finally {
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    restaurarSave();
  }
  erros.forEach((e) => reg('sem erro no console', false, e));
  const falhas = tudo.filter((r) => !r.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
};
