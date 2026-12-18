// Teste das skins (roupas) no combate — Lutador.arte, BootScene.carregarSkins, Desgaste.chaveAnim.
// Uso: await fetch('/tools/testes/skins.js').then(r=>r.text()).then(eval); await testarSkins()
// Usa uma skin FALSA ("fake") do Naruto injetada nas texturas/anims (só `parado` e `andar`), e a skin real do Sasuke se a ficha tiver o campo `skins`.
// Devolve { total, passaram, falhas, tudo, erros }. O save do usuário é restaurado no fim.
window.testarSkins = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'skins');
  const restaurarSave = NCT.guardarSave();
  const erros = [], tudo = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  try {
    const { Lutador } = await import('/src/combat/Lutador.js');
    const { Dados } = await import('/src/core/Dados.js');
    const nova = async (pers) => {
      g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
      g.scene.start('Stage', { faseId: fase, personagens: [pers] });
      for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 40)); }
      passo(5); return g.scene.getScene('Stage');
    };
    let s = await nova(id);
    // --- injeta a skin falsa: cópias das folhas parado e andar (anim ataque1 fica só na clássica)
    const def = Dados.personagem(s, id);
    for (const nome of ['parado', 'andar']) {
      const a = def.animacoes[nome], f = def.folhas[a.folha], tex = `${id}@fake:${a.folha}`;
      if (!s.textures.exists(tex)) s.textures.addSpriteSheet(tex, s.textures.get(`${id}:${a.folha}`).getSourceImage(), { frameWidth: f.larguraQuadro, frameHeight: f.alturaQuadro });
      if (!s.anims.exists(`${id}@fake:${nome}`)) s.anims.create({ key: `${id}@fake:${nome}`, frames: s.anims.generateFrameNumbers(tex, a.quadros ? { frames: a.quadros } : {}), frameRate: a.fps || 10, repeat: a.repetir ? -1 : 0 });
    }
    // 1) sem skin nada muda
    NC.Save.definirSkin(id, null);
    s = await nova(id); let L = s.jogadores[0];
    reg('sem skin: arte = id', L.arte === id, L.arte);
    reg('sem skin: textura clássica', L.corpo.texture.key.startsWith(`${id}:`), L.corpo.texture.key);
    L.tocar('andar'); reg('sem skin: anim clássica', L.corpo.anims.currentAnim?.key === `${id}:andar`, L.corpo.anims.currentAnim?.key);
    reg('sem skin: resolverAnim clássico', L.resolverAnim('ataque1') === `${id}:ataque1`, L.resolverAnim('ataque1'));
    // 2) com skin (pelo Save): jogador usa a skin
    NC.Save.definirSkin(id, 'fake');
    s = await nova(id); L = s.jogadores[0];
    reg('skin: arte = id@skin', L.arte === `${id}@fake`, L.arte);
    reg('skin: id continua o real', L.id === id && L.def.id === id, L.id);
    reg('skin: textura da skin', L.corpo.texture.key.startsWith(`${id}@fake:`), L.corpo.texture.key);
    L.tocar('andar'); reg('skin: anim andar da skin', L.corpo.anims.currentAnim?.key === `${id}@fake:andar`, L.corpo.anims.currentAnim?.key);
    L.tocar('parado'); reg('skin: anim parado da skin', L.corpo.anims.currentAnim?.key === `${id}@fake:parado`, L.corpo.anims.currentAnim?.key);
    // 3) anim ausente na skin cai na clássica
    L.tocar('ataque1'); reg('skin: ataque1 ausente cai na clássica', L.corpo.anims.currentAnim?.key === `${id}:ataque1`, L.corpo.anims.currentAnim?.key);
    reg('skin: resolverAnim ataque1 clássico', L.resolverAnim('ataque1') === `${id}:ataque1`, L.resolverAnim('ataque1'));
    reg('skin: resolverAnim andar da skin', L.resolverAnim('andar') === `${id}@fake:andar`, L.resolverAnim('andar'));
    // 4) desgaste (folha suja) respeita a skin onde ela existe
    L.desgaste = 1; L.tocar('andar');
    const kd = L.corpo.anims.currentAnim?.key || '';
    reg('skin: desgaste usa a folha suja da skin', kd === `${id}@fake:andar#d1`, kd);
    L.desgaste = 0; L.tocar('parado');
    // 5) opts.skin manda sobre o Save; inimigo do mesmo id fica clássico
    const E = new Lutador(s, Dados.personagem(s, id), { x: 200, y: L.y, equipe: 'inimigo', olhar: -1 });
    reg('inimigo do mesmo id: clássico', E.arte === id && E.corpo.texture.key.startsWith(`${id}:`), E.arte);
    E.tocar('andar'); reg('inimigo: anim clássica', E.corpo.anims.currentAnim?.key === `${id}:andar`, E.corpo.anims.currentAnim?.key);
    const P2 = new Lutador(s, Dados.personagem(s, id), { x: 220, y: L.y, equipe: 'jogador', indice: 1, skin: null });
    reg('opts.skin=null força clássica', P2.arte === id, P2.arte);
    const P3 = new Lutador(s, Dados.personagem(s, id), { x: 240, y: L.y, equipe: 'jogador', indice: 1, skin: 'inexistente' });
    reg('skin inexistente cai na clássica', P3.arte === id, P3.arte);
    [E, P2, P3].forEach((x) => x.destruir?.());
    // 6) passa um tempo jogando com a skin (sem exceção)
    s.jogadores[0].vida = s.jogadores[0].vidaMax = 999999;
    const k = s.controles[0].k; k.direita.isDown = true; passo(120); k.direita.isDown = false; passo(30);
    reg('skin: 150 quadros sem erro', erros.length === 0, erros.join(' | '));
    // 7) skin real do Sasuke (se a ficha tiver o campo): textura carregada e usada
    const dS = Dados.personagem(s, 'sasuke');
    if (dS.skins && Object.keys(dS.skins).length) {
      const sk = Object.keys(dS.skins)[0];
      reg(`sasuke@${sk}: anim parado criada`, g.anims.exists(`sasuke@${sk}:parado`), 'ok?');
      NC.Save.definirSkin('sasuke', sk);
      const s2 = await nova('sasuke'), S = s2.jogadores[0];
      reg('sasuke real: arte da skin', S.arte === `sasuke@${sk}` && S.corpo.texture.key.startsWith(`sasuke@${sk}:`), S.corpo.texture.key);
      const I = new Lutador(s2, Dados.personagem(s2, 'sasuke'), { x: 200, y: S.y, equipe: 'inimigo', olhar: -1 });
      reg('sasuke inimigo: clássico', I.arte === 'sasuke', I.arte);
      I.destruir?.();
    } else reg('sasuke: ficha sem `skins` (pendência da Frente 1)', true, 'pulado');
  } catch (e) { reg('EXCEÇÃO', false, e.stack || e.message); }
  finally {
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    restaurarSave();
  }
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo: tudo.map((x) => `${x.ok ? 'OK ' : 'FALHA '}${x.teste}: ${x.obtido}`), erros };
};
