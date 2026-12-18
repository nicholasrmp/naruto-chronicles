// FRENTE PERSONAGENS — desgaste visual por dano (sem gastar gerações de arte).
// Conforme a vida cai, o lutador troca para cópias "sujas" das próprias folhas, criadas aqui por código
// (uma vez por personagem e nível, guardadas no gerenciador de texturas):
//   nível 0 = limpo | nível 1 = sujo (poeira e terra) | nível 2 = machucado (mais sujeira, rasgos e sangue)
// Também diz quando trocar o "parado" pelo "parado_ferido" (idle de vida baixa), se o personagem tiver essa animação.
//
// Config opcional no JSON do personagem:  "desgaste": { "niveis": [0.6, 0.3], "ferido": 0.3, "ativo": true }
//   niveis: fração da vida em que entra o nível 1 e o nível 2 | ferido: fração da vida para o idle de ferido.

export const DESGASTE_PADRAO = { niveis: [0.6, 0.3], ferido: 0.3, ativo: true };

export function configDesgaste(def) {
  return { ...DESGASTE_PADRAO, ...(def.desgaste || {}) };
}

/** Nível de desgaste (0, 1, 2) para a vida atual. */
export function nivelPorVida(def, vida, vidaMax) {
  const c = configDesgaste(def);
  if (!c.ativo || !vidaMax) return 0;
  const f = vida / vidaMax;
  if (f <= c.niveis[1]) return 2;
  if (f <= c.niveis[0]) return 1;
  return 0;
}

/** Nome da animação de idle conforme a vida: "parado_ferido" quando existe e a vida está baixa. */
export function animIdle(scene, def, vida, vidaMax) {
  const c = configDesgaste(def);
  if (vidaMax && vida / vidaMax <= c.ferido && def.animacoes?.parado_ferido && scene.anims.exists(`${def.id}:parado_ferido`)) {
    return 'parado_ferido';
  }
  return 'parado';
}

/** Chave da animação para o nível de desgaste (cria texturas e animações sujas na primeira vez). */
export function chaveAnim(scene, def, nomeAnim, nivel, arte = def.id) {
  // skin (arte = "<id>@<skin>"): usa a anim da skin se existir, senão a clássica
  const pref = arte !== def.id && scene.anims.exists(`${arte}:${nomeAnim}`) ? arte : def.id;
  const base = `${pref}:${nomeAnim}`;
  // outra arte que não é skin (o lobo do Kiba, 'kiba_santoro'): sem folhas sujas, o tamanho de quadro é outro
  if (!nivel || (pref !== def.id && !pref.includes('@'))) return base;
  preparar(scene, def, nivel, pref);
  const chave = `${base}#d${nivel}`;
  return scene.anims.exists(chave) ? chave : base;
}

/**
 * "segurar" nas animações do JSON: { "<índice>": ms a mais } — mantém um desenho na tela por mais tempo
 * (em vez de repetir quadros iguais na tira). O BootScene cria as animações; aqui só acrescentamos a duração.
 */
export function aplicarSegurar(scene, def, sufixo = '', pref = def.id) {
  for (const [nome, a] of Object.entries(def.animacoes || {})) {
    if (!a.segurar) continue;
    const anim = scene.anims.get(`${pref}:${nome}${sufixo}`);
    if (!anim || anim._segurado) continue;
    // No Phaser 3.60+ frame.duration é a duração TOTAL do quadro (não um acréscimo): soma-se o tempo normal do quadro ao "ms a mais".
    for (const [i, ms] of Object.entries(a.segurar)) if (anim.frames[+i]) anim.frames[+i].duration = anim.msPerFrame + ms;
    anim._segurado = true;
  }
}

// ---------- geração das folhas sujas ----------

const prontos = new Set(); // "<id>#d<nivel>" já gerados nesta sessão

export function preparar(scene, def, nivel, pref = def.id) {
  const marca = `${pref}#d${nivel}`;
  if (prontos.has(marca)) return;
  prontos.add(marca);
  const feitas = new Set();
  for (const [nome, a] of Object.entries(def.animacoes || {})) {
    const texBase = `${pref}:${a.folha}`;
    const texSuja = `${texBase}#d${nivel}`;
    const f = def.folhas?.[a.folha];
    if (!f || !scene.textures.exists(texBase)) continue;
    if (!feitas.has(a.folha) && !scene.textures.exists(texSuja)) {
      criarFolhaSuja(scene, texBase, texSuja, f.larguraQuadro, f.alturaQuadro, nivel, hashTexto(def.id));
    }
    feitas.add(a.folha);
    const chave = `${pref}:${nome}#d${nivel}`;
    if (scene.anims.exists(chave)) continue;
    const total = scene.textures.get(texSuja).frameTotal - 1; // sem o __BASE
    const quadros = (a.quadros || [...Array(total).keys()]).map((q) => ({ key: texSuja, frame: q }));
    scene.anims.create({ key: chave, frames: quadros, frameRate: a.fps || 10, repeat: a.repetir ? -1 : 0 });
  }
  aplicarSegurar(scene, def, `#d${nivel}`, pref);
}

function criarFolhaSuja(scene, texBase, texSuja, fw, fh, nivel, semente) {
  const img = scene.textures.get(texBase).getSourceImage();
  const cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const dados = ctx.getImageData(0, 0, cv.width, cv.height);
  sujarPixels(dados.data, cv.width, cv.height, fw, fh, nivel, semente);
  ctx.putImageData(dados, 0, 0);
  const nq = Math.floor(cv.width / fw) * Math.floor(cv.height / fh);
  const porLinha = Math.floor(cv.width / fw);
  const tex = scene.textures.addCanvas(texSuja, cv);
  for (let q = 0; q < nq; q++) tex.add(q, 0, (q % porLinha) * fw, Math.floor(q / porLinha) * fh, fw, fh);
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

/** Parte pura (sem Phaser/DOM): suja os pixels RGBA de uma folha. Usada também por tools/personagens/previa_desgaste.py. */
export function sujarPixels(px, largura, alturaImg, fw, fh, nivel, semente) {
  const cv = { width: largura, height: alturaImg };
  const nq = Math.floor(cv.width / fw) * Math.floor(cv.height / fh);
  const porLinha = Math.floor(cv.width / fw);

  for (let q = 0; q < nq; q++) {
    const ox = (q % porLinha) * fw, oy = Math.floor(q / porLinha) * fh;
    // âncora do quadro: topo da cabeça (primeira linha com pixel) e centro horizontal do quadro
    let topo = -1;
    for (let y = 0; y < fh && topo < 0; y++) {
      for (let x = 0; x < fw; x++) if (px[((oy + y) * cv.width + ox + x) * 4 + 3] > 0) { topo = y; break; }
    }
    if (topo < 0) continue;
    let base = topo;
    for (let y = fh - 1; y > topo; y--) {
      let tem = false;
      for (let x = 0; x < fw; x++) if (px[((oy + y) * cv.width + ox + x) * 4 + 3] > 0) { tem = true; break; }
      if (tem) { base = y; break; }
    }
    const altura = Math.max(1, base - topo);

    for (let y = topo; y <= base; y++) {
      for (let x = 0; x < fw; x++) {
        const i = ((oy + y) * cv.width + ox + x) * 4;
        if (px[i + 3] === 0) continue;
        const r = px[i], g = px[i + 1], b = px[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum < 45) continue; // contorno fica intacto
        const lx = x - fw / 2, ly = y - topo;      // coordenadas presas ao corpo
        const h = ly / altura;                       // 0 = cabeça, 1 = pés
        const cabeca = h < 0.22;                     // cabelo e rosto: sem poeira nem rasgo (fica com cara de defeito)
        // poeira/terra: manchas médias, mais fortes nas pernas
        const nSujo = ruido(lx / 5, ly / 5, semente);
        const limiar = (nivel >= 2 ? 0.54 : 0.60) - 0.16 * Math.max(0, h - 0.55) / 0.45;
        let R = r, G = g, B = b;
        if (!cabeca && nSujo > limiar) {
          const k = Math.min(0.5, (nivel >= 2 ? 0.38 : 0.32) + (nSujo - limiar) * 0.8);
          R = mix(R, 74, k); G = mix(G, 58, k); B = mix(B, 42, k);
        }
        // leve desbotado geral no nível 2 (roupa gasta)
        if (nivel >= 2 && !cabeca) { const cinza = (R + G + B) / 3; R = mix(R, cinza, 0.10); G = mix(G, cinza, 0.10); B = mix(B, cinza, 0.10); }
        if (nivel >= 2) {
          // rasgos: traços finos escuros
          const nRasgo = ruido(lx / 2.2, ly / 1.3, semente + 31);
          if (!cabeca && nRasgo > 0.87) { R = mix(R, 38, 0.8); G = mix(G, 26, 0.8); B = mix(B, 26, 0.8); }
          // sangue: gotas pequenas, mais no tronco; pouco no rosto
          const nSangue = ruido(lx / 2.6, ly / 2.6, semente + 77);
          const lim = cabeca ? 0.9 : h < 0.6 ? 0.81 : 0.87;
          if (nSangue > lim) {
            const k = nSangue > lim + 0.05 ? 0.9 : 0.6;
            R = mix(R, 128, k); G = mix(G, 12, k); B = mix(B, 18, k);
          }
        }
        px[i] = R; px[i + 1] = G; px[i + 2] = B;
      }
    }
  }
}

const mix = (a, b, k) => Math.round(a + (b - a) * k);

export function hashTexto(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// ruído de valor suave (0..1), determinístico
function hash2(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function ruido(x, y, s) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0, s), b = hash2(x0 + 1, y0, s), c = hash2(x0, y0 + 1, s), d = hash2(x0 + 1, y0 + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
