// FRENTE PERSONAGENS — efeitos de combate que respeitam as Opções do jogador (Save.opcoes, Frente 3).
//   tremorTela false  -> nenhum tremor de câmera
//   reduzirMovimento  -> tremor pela metade e pausa de impacto mais curta (máx. 3 quadros)
//   volumeEfeitos     -> volume dos sons de golpe/jutsu
// Outras frentes podem importar: import { tremer } from '../combat/efeitos.js';
import { Save } from '../meta/Save.js';
import { PROF } from '../core/constantes.js';
import { somDoFx } from '../core/Sons.js';

const op = () => Save.opcoes || {};

/** Tremor de câmera respeitando tremorTela e reduzirMovimento. */
export function tremer(scene, duracao, intensidade) {
  const o = op();
  if (o.tremorTela === false || !intensidade) return;
  scene.cameras.main.shake(duracao, o.reduzirMovimento ? intensidade / 2 : intensidade);
}

/** Pausa de impacto (quadros) ajustada: com reduzirMovimento fica curta. */
export function pausaAjustada(n) {
  return op().reduzirMovimento ? Math.min(n, 3) : n;
}

/** Toca um efeito sonoro de combate (se existir) no volume das Opções. */
export function somEfeito(scene, chave, volume = 1, extra = {}) {
  if (!chave || !scene.cache.audio.exists(chave)) return;
  try { scene.sound.play(chave, { ...extra, volume: volume * (op().volumeEfeitos ?? 0.8) }); } catch (e) { /* áudio ainda bloqueado */ }
}

// ---------- Folhas de efeito (assets/fx, registradas em data/fx/assets.json por tools/fx/importar_efeito.py) ----------
// Cada efeito é uma folha "fx:<chave>" com { quadros, fps, laco, ancora } no pacote. Se a folha não existe, quem chama
// usa o desenho provisório em código: tocarFx devolve null.
export function infoFx(scene, chave) { return scene.cache.json.get('pacote:fx')?.folhas?.[chave] || {}; }
export function temFx(scene, chave) { return scene.textures.exists(chave); }

/** Cria (uma vez) a animação da folha e devolve a chave, ou null se a folha não existe. */
export function animFx(scene, chave, op = {}) {
  if (!scene.textures.exists(chave)) return null;
  if (!scene.anims.exists(chave)) {
    const info = infoFx(scene, chave);
    scene.anims.create({ key: chave, frames: scene.anims.generateFrameNumbers(chave), frameRate: op.fps ?? info.fps ?? 12, repeat: (op.laco ?? info.laco) ? -1 : 0 });
  }
  return chave;
}

/** Toca a folha `chave` no sprite com o laço DESTA chamada (2026-12-08, bug do Gaara: a anim global é criada uma vez só, com o laço de quem chamou
 *  primeiro; a mesma folha usada como projétil em laço e como efeito de uma vez ficava presa em laço). op: { laco, fps, startFrame }. */
export function tocarFolha(spr, chave, op = {}) {
  const info = infoFx(spr.scene, chave), laco = op.laco ?? info.laco;
  const cfg = { key: chave, repeat: laco ? -1 : 0 };
  if (op.fps) cfg.frameRate = op.fps;
  if (op.startFrame != null) cfg.startFrame = op.startFrame;
  return spr.play(cfg);
}

// Cor dos efeitos de golpe (2026-12-15, Chakra da Kyūbi do Naruto: "os efeitos devem ser vermelhos"). `scene.corFx` é posto pelo
// Lutador enquanto roda o golpe dele com uma amplificação de `corFx` (ver Lutador.comCorFx); `op.cor` força. cor = { matiz (graus,
// gira a cor da folha), cinza (true: tira a cor da folha antes; com brilho clareia), tint (multiplica: branco → cor) }.
export function aplicarCorFx(spr, cor) {
  if (!spr || !cor) return spr;
  if (cor.cinza && spr.preFX) {   // tira a cor da folha (azul, amarelo...) e pinta tudo na cor do tint (o setTint some debaixo do preFX)
    const m = spr.preFX.addColorMatrix(), k = cor.brilho ?? 1, t = cor.tint ?? 0xffffff;
    const lin = (c) => { const f = c / 255 * k; return [0.3 * f, 0.59 * f, 0.11 * f, 0, 0]; };   // luminância × cor
    m.set([...lin((t >> 16) & 255), ...lin((t >> 8) & 255), ...lin(t & 255), 0, 0, 0, 1, 0]);
    return spr;
  }
  if (cor.matiz && spr.preFX) spr.preFX.addColorMatrix().hue(cor.matiz);
  if (cor.tint != null) spr.setTint(cor.tint);
  return spr;
}

/** Toca um efeito na posição (x, y). op: { depth, flipX, escala, ancora:'centro'|'base', laco, fps }. Some sozinho se não for laço. */
export function tocarFx(scene, chave, x, y, op = {}) {
  if (!animFx(scene, chave, op)) return null;
  const info = infoFx(scene, chave);
  const base = (op.ancora ?? info.ancora) === 'base';
  const spr = scene.add.sprite(Math.round(x), Math.round(y), chave).setOrigin(0.5, base ? 1 : 0.5)
    .setDepth(op.depth ?? PROF.EFEITOS).setFlipX(!!op.flipX).setScale(op.escala ?? 1);
  tocarFolha(spr, chave, op);
  aplicarCorFx(spr, op.cor ?? scene.corFx);
  if (op.som !== false) somDoFx(scene, chave, x);
  if (!(op.laco ?? info.laco)) spr.once('animationcomplete', () => spr.destroy());
  return spr;
}

/** Efeito que SEGURA quadros: toca 0..ate, repete de..ate enquanto `soltar()` for falso e então toca ate+1..fim e some
 *  (com `fecha: false` some num fade em vez de tocar o resto). op: { segura: [de, ate], soltar: () => bool, pos?: () => [x, y],
 *  depth, flipX, escala, origemX, alpha, ancora, fecha }. Devolve o sprite (ou null sem a folha). Sem `soltar`, solta no fim da 1ª passada. */
export function fxSegurado(scene, chave, x, y, op = {}) {
  if (!scene.textures.exists(chave)) return null;
  if (op.som !== false) somDoFx(scene, chave, x);
  const info = infoFx(scene, chave), fps = op.fps ?? info.fps ?? 12;
  const n = Math.max(1, scene.textures.get(chave).frameTotal - 1);
  const [de, ate] = op.segura === 'tudo' ? [0, n - 1] : op.segura ?? [n - 1, n - 1];   // 'tudo': laço em todos os quadros
  const base = (op.ancora ?? info.ancora) === 'base', flip = !!op.flipX, ox = op.origemX ?? 0.5;
  const spr = scene.add.sprite(Math.round(x), Math.round(y), chave, 0).setOrigin(flip ? 1 - ox : ox, base ? 1 : 0.5)
    .setDepth(op.depth ?? PROF.EFEITOS).setFlipX(flip).setScale(op.escala ?? 1).setAlpha(op.alpha ?? 1).setAngle(op.angulo ?? 0);   // `angulo` (graus): faixas do Omote Renge deitadas com o alvo
  aplicarCorFx(spr, op.cor ?? scene.corFx);
  let t = 0, fase = 'entra', tSolta = 0;
  const passo = (_, dt) => {
    if (!spr.active) return;
    t += dt; const q = Math.floor(t * fps / 1000);
    if (op.pos) { const [nx, ny] = op.pos(); spr.setPosition(Math.round(nx), Math.round(ny)); }
    if (op.ang) spr.setAngle(op.ang());   // `ang()`: ângulo que muda a cada quadro (vento que segue o braço, naMao)
    if (op.escalaFn) spr.setScale(op.escalaFn());   // `escalaFn()`: escala que muda a cada quadro (Ōdama do Jiraiya crescendo entre as mãos)
    if (fase !== 'sai' && op.soltar?.()) { fase = 'sai'; tSolta = t; }
    if (fase === 'entra') { if (q <= ate) spr.setFrame(q); else fase = 'segura'; }
    if (fase === 'segura') spr.setFrame(de + ((q - ate - 1) % (ate - de + 1) + (ate - de + 1)) % (ate - de + 1));
    if (fase === 'sai') {
      const k = Math.floor((t - tSolta) * fps / 1000);
      if (op.fecha === false) { spr.setAlpha((op.alpha ?? 1) * Math.max(0, 1 - k / 4)); if (k >= 4) spr.destroy(); return; }
      if (ate + 1 + k >= n) spr.destroy(); else spr.setFrame(ate + 1 + k);
    }
    if (!op.soltar && fase === 'segura') fase = 'sai', tSolta = t;
  };
  scene.events.on('update', passo);
  spr.once('destroy', () => scene.events?.off('update', passo));
  return spr;
}

/** Toca só os quadros de..ate de uma folha (uma vez) e some. op: { depth, flipX, escala, ancora, fps }. */
export function fxTrecho(scene, chave, x, y, de, ate, op = {}) {
  if (!scene.textures.exists(chave)) return null;
  const info = infoFx(scene, chave), fps = op.fps ?? info.fps ?? 12, base = (op.ancora ?? info.ancora) === 'base';
  const spr = scene.add.sprite(Math.round(x), Math.round(y), chave, de).setOrigin(0.5, base ? 1 : 0.5)
    .setDepth(op.depth ?? PROF.EFEITOS).setFlipX(!!op.flipX).setScale(op.escala ?? 1);
  let t = 0;
  const passo = (_, dt) => { if (!spr.active) return; t += dt; const q = de + Math.floor(t * fps / 1000); if (q > ate) spr.destroy(); else spr.setFrame(q); };
  scene.events.on('update', passo);
  spr.once('destroy', () => scene.events?.off('update', passo));
  return spr;
}

/** Corvos (fx:corvo_voo) saindo de (x, y) em leque para o lado `dir` e sumindo. Sem a folha não faz nada. */
export function soltarCorvos(scene, x, y, n = 4, dir = 1, op = {}) {
  if (!animFx(scene, 'fx:corvo_voo', { laco: true })) return;
  for (let i = 0; i < n; i++) {
    const ang = (-0.9 + (1.6 * i) / Math.max(1, n - 1)) * (op.abertura ?? 1), d = (op.distancia ?? 90) * (0.8 + 0.4 * ((i * 37) % 10) / 10);
    const c = scene.add.sprite(Math.round(x), Math.round(y), 'fx:corvo_voo').setDepth(op.depth ?? PROF.EFEITOS).setFlipX(dir < 0);
    tocarFolha(c, 'fx:corvo_voo', { laco: true, startFrame: i % 6 });
    scene.tweens.add({ targets: c, x: x + dir * Math.cos(ang) * d, y: y + Math.sin(ang) * d * 0.6 - 20, alpha: 0, duration: 420 + i * 40, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
}

/** Corte de tela (Itachi, 2026-12-07): a tela tinge de vermelho e o olho (`chave`, folha em laço) aparece grande no centro, fixo na câmera,
 *  e some num fade. op: { cor = 0xb0101a, alpha = 0.55, duracao = 300 (ms visível antes do fade), fade = 180, escala = 2 }.
 *  Sem a folha do olho: só o tom vermelho. Devolve { tom, olho }. */
export function corteDeTela(scene, chave, op = {}) {
  const w = scene.scale.width, h = scene.scale.height, d = PROF.FRENTE + 500;
  const tom = scene.add.rectangle(0, 0, w, h, op.cor ?? 0xb0101a, 1).setOrigin(0).setScrollFactor(0).setDepth(d).setAlpha(op.alpha ?? 0.55);
  let olho = null;
  if (chave && animFx(scene, chave, { laco: true })) {
    olho = tocarFolha(scene.add.sprite(w / 2, h / 2, chave).setScrollFactor(0).setDepth(d + 1).setScale(op.escala ?? 2), chave, { laco: true });
  }
  desvanecer(scene, [tom, olho], { atraso: op.duracao ?? 300, duracao: op.fade ?? 180 });
  return { tom, olho };
}

/** Alpha de `objs` até `para` (padrão 0) em `duracao` ms depois de `atraso` ms, pelo `update` da cena (anda com game.step, ao contrário dos tweens,
 *  que usam o relógio real). `para: 0` destrói no fim (salvo `manter`). `de`: alpha inicial. */
export function desvanecer(scene, objs, op = {}) {
  const lista = objs.filter(Boolean), para = op.para ?? 0, dur = Math.max(1, op.duracao ?? 200), atraso = op.atraso ?? 0;
  const de = lista.map((o) => op.de ?? o.alpha);
  if (op.de != null) lista.forEach((o) => o.setAlpha(op.de));
  let t = 0;
  const passo = (_, dt) => {
    t += dt;
    const k = Math.min(1, Math.max(0, (t - atraso) / dur));
    lista.forEach((o, i) => o.active && o.setAlpha(de[i] + (para - de[i]) * k));
    if (k < 1) return;
    scene.events.off('update', passo);
    if (para === 0 && !op.manter) lista.forEach((o) => o.active && o.destroy());
    op.aoFim?.();
  };
  scene.events.on('update', passo);
  lista[0]?.once?.('destroy', () => scene.events?.off('update', passo));
}
