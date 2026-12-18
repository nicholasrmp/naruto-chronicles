// FRENTE INTERFACE — kit visual "Pergaminho e Tinta" (direção A, escolhida em 2026-12-02).
// Papel, pinceladas pretas, laranja de Konoha, selos vermelhos, formas inclinadas. Fonte pixel própria (assets/ui/fontes).
// Arte fixa em assets/ui/ (gerada por assets/ui/gerar_arte_ui.py) e declarada em data/ui/assets.json.
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { aoMudarDispositivo, nomeAcao } from './controle.js';

export const COR = {
  papel: 0xe9d6aa, papel2: 0xcdb482, creme: 0xf6ecd2, tinta: 0x1c1618, tinta2: 0x3c3030,
  laranja: 0xff9a1f, laranjaEsc: 0xd6600a, verm: 0xc42824, azul: 0x2a4aa0, azulClaro: 0x5aa0ff,
  branco: 0xffffff, apagado: 0x9a8a6a, dourado: 0xffd65a, verde: 0x3f9a3a, vida: 0xe0402c,
  // compatibilidade com o código antigo (strings)
  texto: '#ffffff', fundo: 0x0c0c16, painel: 0x1a1a2e,
};

// Opção de acessibilidade "Reduzir movimento": sem deslizes, giros e balanços (só esmaecer).
export const movimentoReduzido = () => !!Save.opcoes?.reduzirMovimento;

export const hexNum = (h) => (typeof h === 'number' ? h : Phaser.Display.Color.HexStringToColor(h || '#888888').color);
export const formatarRyo = (n) => Math.round(n).toLocaleString('pt-BR');
export const formatarTempo = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// ---------- Texto (fonte bitmap) ----------
// fonte: 'pixel' (comum) | 'borda' (com contorno preto, para cima da luta) | 'negrito' (títulos; escala 1/2/3)
// Negrito em cor ESCURA usa sozinho a variante sem contorno ('pixel_forte'), senão o contorno preto engole a letra.
const escura = (c) => { const { r, g, b } = Phaser.Display.Color.IntegerToRGB(hexNum(c)); return 0.3 * r + 0.59 * g + 0.11 * b < 130; };
export function texto(scene, x, y, str, { fonte = 'pixel', cor = COR.tinta, escala = 1, origem = [0, 0], largMax = 0, alinhar = 0 } = {}) {
  const chave = fonte === 'borda' ? 'pixel_borda' : fonte === 'negrito' ? (escura(cor) ? 'pixel_forte' : 'pixel_negrito') : 'pixel';
  const t = scene.add.bitmapText(Math.round(x), Math.round(y), chave, String(str ?? ''), 11 * 1)
    .setScale(escala).setOrigin(origem[0], origem[1]).setTint(hexNum(cor));
  if (largMax) t.setMaxWidth(largMax / escala);
  if (alinhar) t.setCenterAlign?.();
  if (alinhar === 2) t.setRightAlign?.();
  return t;
}

// ---------- Fundo ----------
export function fundo(scene, { folha = true, escurecer = 0, musica = 'ui:musica_menu' } = {}) {
  if (musica) tocarMusica(scene, musica);
  if (scene.textures.exists('ui:papel')) scene.add.image(0, 0, 'ui:papel').setOrigin(0);
  else scene.add.rectangle(0, 0, LARGURA, ALTURA, COR.papel).setOrigin(0);
  if (folha && scene.textures.exists('ui:folha')) {
    scene.add.image(LARGURA - 110, ALTURA - 120, 'ui:folha').setScale(2).setTint(COR.papel2).setAlpha(0.55);
  }
  if (escurecer) scene.add.rectangle(0, 0, LARGURA, ALTURA, 0x000000, escurecer).setOrigin(0);
}

// Pincelada (imagem branca tingida). tam: 'g' | 'm' | 'p' | 'barra'. Estica para larg×alt.
export function pincel(scene, x, y, larg, alt, cor = COR.tinta, { tam, origem = [0, 0.5], inverter = false } = {}) {
  const t = tam || (alt >= 28 ? 'g' : alt >= 18 ? 'm' : alt >= 12 ? 'p' : 'barra');
  const img = scene.add.image(Math.round(x), Math.round(y), `ui:pincel_${t}`).setOrigin(origem[0], origem[1]).setTint(hexNum(cor));
  img.setDisplaySize(larg, alt);
  if (inverter) img.setFlipX(true);
  return img;
}

// Paralelogramo inclinado num Graphics (incl = deslocamento do topo para a direita).
export function paralelogramo(g, x, y, w, h, incl, cor, alfa = 1, contorno = null, larguraContorno = 2) {
  const pts = [{ x: x + incl, y }, { x: x + w + incl, y }, { x: x + w, y: y + h }, { x, y: y + h }];
  if (cor !== null && cor !== undefined) { g.fillStyle(cor, alfa); g.fillPoints(pts, true); }
  if (contorno !== null && contorno !== undefined) { g.lineStyle(larguraContorno, contorno, 1); g.strokePoints(pts, true); }
  return g;
}

// Papel rasgado inclinado: preenchimento creme, bordas de cima e de baixo serrilhadas (rasgo), fibras e só um fio
// escuro nas laterais — no lugar das caixas com contorno preto grosso. Desenha num Graphics existente.
export function papel(g, x, y, w, h, incl = 8, { cor = COR.creme, sombra = true, alfa = 1, semente = `${x},${y}` } = {}) {
  const rnd = new Phaser.Math.RandomDataGenerator([String(semente)]);
  if (sombra) paralelogramo(g, x + 3, y + 4, w, h, incl, 0x6a5232, 0.4 * alfa);
  paralelogramo(g, x, y, w, h, incl, cor, alfa);
  g.fillStyle(cor, alfa);
  // rasgo: dentes para fora em cima e embaixo
  for (let px = 0; px < w - 2; px += 4 + rnd.between(0, 3)) {
    const d = rnd.between(1, 3), lg = rnd.between(3, 6);
    const xt = x + incl + px, xb = x + px;
    g.fillTriangle(xt, y, xt + lg / 2, y - d, Math.min(xt + lg, x + incl + w), y);
    g.fillTriangle(xb, y + h, xb + lg / 2, y + h + rnd.between(1, 3), Math.min(xb + lg, x + w), y + h);
  }
  // fibras do papel
  const fibra = Phaser.Display.Color.IntegerToColor(cor).darken(8).color;
  g.fillStyle(fibra, alfa);
  for (let k = 0; k < Math.round((w * h) / 900); k++) {
    const fy = y + rnd.between(4, Math.max(5, h - 4));
    const fx = x + incl * (1 - (fy - y) / h) + rnd.between(4, Math.max(5, w - 16));
    g.fillRect(Math.round(fx), Math.round(fy), rnd.between(3, 10), 1);
  }
  // fio escuro só nas laterais
  g.lineStyle(1, 0x8a6a40, alfa);
  g.lineBetween(x + incl, y, x, y + h);
  g.lineBetween(x + incl + w, y, x + w, y + h);
  return g;
}

// Etiqueta de papel (painéis, diálogos): papel rasgado num Graphics novo.
export function etiqueta(scene, x, y, w, h, { incl = 8, cor = COR.creme, sombra = true, alfa = 1 } = {}) {
  return papel(scene.add.graphics(), x, y, w, h, incl, { cor, sombra, alfa });
}

// Faixa de título: pincelada preta no topo à esquerda + título laranja em negrito ×2.
export function faixaTitulo(scene, str, { y = 22, cor = COR.laranja } = {}) {
  const t = texto(scene, 16, y, str, { fonte: 'negrito', cor, escala: 2, origem: [0, 0.5] });
  const p = pincel(scene, -14, y, t.width + 70, 30, COR.tinta, { tam: 'g' });
  t.setDepth(1);
  if (movimentoReduzido()) return t;
  scene.tweens.add({ targets: p, scaleX: { from: 0.05, to: p.scaleX }, duration: 260, ease: 'Cubic.easeOut' });
  scene.tweens.add({ targets: t, x: { from: -t.width, to: 16 }, duration: 260, ease: 'Cubic.easeOut' });
  return t;
}

// Selo vermelho com texto (hanko).
export function selo(scene, x, y, str, { cor = COR.verm, grande = false, corTexto = COR.creme, escalaTexto } = {}) {
  const c = scene.add.container(x, y);
  c.add(scene.add.image(0, 0, grande ? 'ui:selo_g' : 'ui:selo_p').setTint(cor));
  c.add(texto(scene, 0, 0, str, { fonte: 'negrito', cor: corTexto, escala: escalaTexto || (grande ? 3 : 1), origem: [0.5, 0.5] }));
  return c;
}

// Mostrador de Ryō (canto superior direito): faixa preta + moeda + valor. Retorna { definir(v, animar) }.
export function mostradorRyo(scene, { x = LARGURA - 8, y = 16, valor = Save.ryo } = {}) {
  const g = scene.add.graphics();
  paralelogramo(g, x - 118, y - 10, 114, 20, -8, COR.tinta);
  scene.add.image(x - 102, y, 'ui:moeda').setScale(1);
  const t = texto(scene, x - 14, y, '', { fonte: 'pixel', cor: COR.dourado, origem: [1, 0.5] });
  let atual = valor;
  const pintar = (v) => t.setText(`${formatarRyo(v)} Ryō`);
  pintar(valor);
  return {
    texto: t,
    definir(v, animar = true) {
      if (!animar) { atual = v; pintar(v); return; }
      const de = { v: atual };
      scene.tweens.add({ targets: de, v, duration: 500, ease: 'Cubic.easeOut', onUpdate: () => pintar(de.v) });
      atual = v;
    },
  };
}

// Rodapé com as teclas (muda sozinho entre teclado e controle). pares: [['confirmar','escolher'], ['voltar','voltar'], ...]
export function rodape(scene, pares) {
  const y = ALTURA - 11;
  const p = pincel(scene, LARGURA + 10, y, 300, 22, COR.tinta, { tam: 'm', origem: [1, 0.5], inverter: true });
  const t = texto(scene, LARGURA - 10, y, '', { cor: 0xf0dcb4, origem: [1, 0.5] });
  const montar = () => {
    if (typeof pares === 'string') t.setText(pares);
    else t.setText(pares.map(([a, r]) => `${nomeAcao(a)}  ${r}`).join('    '));
    p.setDisplaySize(Math.max(160, t.width + 60), 22);
  };
  montar();
  const solta = aoMudarDispositivo(montar);
  scene.events.once('shutdown', solta);
  return t;
}

// ---------- Retratos ----------
// Busto provisório (cabeça + ombros + bandana) na cor do ninja, até a Frente 1 entregar assets/characters/<id>/retrato.png.
export function texturaBusto(scene, id, cor, silhueta = false) {
  const chave = `ui:busto:${id}${silhueta ? ':s' : ''}`;
  if (scene.textures.exists(chave)) return chave;
  const S = 96;
  const tex = scene.textures.createCanvas(chave, S, S);
  const ctx = tex.getContext();
  const c = Phaser.Display.Color.IntegerToRGB(silhueta ? 0x2a2024 : hexNum(cor));
  const rgb = (k, m = 1) => `rgb(${Math.round(c.r * m)},${Math.round(c.g * m)},${Math.round(c.b * m)})`;
  const linha = (x, y, w, fill) => { ctx.fillStyle = fill; ctx.fillRect(Math.round(x), y, Math.round(w), 1); };
  const forma = (exp, fill1, fill2) => {
    for (let y = 58 - exp; y < S; y++) { const t = (y - 58) / 38; const meio = 28 + Math.max(0, t) * 18 + exp; linha(48 - meio, y, meio * 2, fill2); }
    const r = 21 + exp;
    for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); linha(48 - w, 38 + y, w * 2, fill1); }
  };
  forma(2, '#140e10', '#140e10');
  forma(0, rgb(1), rgb(1, 0.55));
  if (!silhueta) {
    ctx.fillStyle = '#34489a'; ctx.fillRect(27, 24, 42, 7);
    ctx.fillStyle = '#cfd4dc'; ctx.fillRect(40, 25, 16, 5);
    ctx.fillStyle = '#140e10'; ctx.fillRect(38, 40, 4, 4); ctx.fillRect(54, 40, 4, 4);
  } else {
    ctx.fillStyle = '#5a4a40'; ctx.fillRect(44, 26, 8, 3); ctx.fillRect(50, 29, 3, 6); ctx.fillRect(46, 35, 5, 3); ctx.fillRect(46, 41, 4, 4);
  }
  tex.refresh();
  return chave;
}

// Retrato de um ninja, com a base (pés) em (x, y) e altura ~tam. Usa <id>:retrato se a Frente 1 já entregou.
export function retrato(scene, id, x, y, tam, { silhueta = false } = {}) {
  let img;
  if (scene.textures.exists(`${id}:retrato`)) {
    const src = scene.textures.get(`${id}:retrato`).getSourceImage();
    const f = tam / Math.max(src.width, src.height);
    if (f >= 1) {
      img = scene.add.image(x, y, `${id}:retrato`).setOrigin(0.5, 1).setScale(Math.floor(f)); // escala inteira: nítido
    } else {
      // reduzir pixel art pulando pixels fica áspero: gera (uma vez) uma cópia reduzida com suavização
      const w = Math.max(1, Math.round(src.width * f)), h = Math.max(1, Math.round(src.height * f));
      const chave = `${id}:retrato@${w}x${h}`;
      if (!scene.textures.exists(chave)) {
        const t = scene.textures.createCanvas(chave, w, h);
        const ctx = t.getContext();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(src, 0, 0, w, h);
        t.refresh();
      }
      img = scene.add.image(x, y, chave).setOrigin(0.5, 1);
    }
    if (silhueta) img.setTintFill(0x2a2024);
  } else {
    let cor = '#888888';
    try { cor = Dados.personagem(scene, id).cor || cor; } catch (e) { /* sem JSON: cinza */ }
    img = scene.add.image(x, y, texturaBusto(scene, id, cor, silhueta)).setOrigin(0.5, 1);
    img.setScale(tam / 96);
  }
  return img;
}

// ---------- Menus ----------
// Lista vertical em escada (cada item um pouco à esquerda do anterior). Item selecionado: pincelada preta + texto laranja + kunai.
// itens: [{ texto, desabilitado?, nota?, valor? }]
export function menuVertical(scene, ctrl, itens, {
  x = 60, y = 110, passo = 26, largura = 230, escada = 6, escala = 1,
  aoEscolher, aoVoltar, aoMudar, extra = {},
} = {}) {
  let i = Math.max(0, itens.findIndex((it) => !it.desabilitado));
  let objs = [];
  const kunai = scene.add.image(0, 0, 'ui:kunai').setOrigin(1, 0.5).setScale(2).setDepth(2);
  const montar = () => {
    objs.forEach((o) => { o.p.destroy(); o.t.destroy(); o.tp.destroy(); o.n?.destroy(); });
    objs = itens.map((it, k) => {
      const xx = x - k * escada, yy = y + k * passo;
      const p = pincel(scene, xx - 18, yy, largura, 24, COR.tinta, { tam: 'm' }).setVisible(false);
      const t = texto(scene, xx, yy, it.texto, { fonte: 'negrito', cor: COR.laranja, escala, origem: [0, 0.5] }).setDepth(1);
      const tp = texto(scene, xx, yy, it.texto, { fonte: 'pixel', escala, origem: [0, 0.5] }).setDepth(1);
      const n = it.nota ? texto(scene, xx + t.width + 8, yy + 1, it.nota, { cor: COR.apagado, origem: [0, 0.5] }).setDepth(1) : null;
      return { p, t, tp, n, xx, yy, larg: largura };
    });
    pintar(false);
  };
  const pintar = (animar = true) => {
    objs.forEach((o, k) => {
      const sel = k === i, des = itens[k].desabilitado;
      o.t.setTint(COR.laranja).setVisible(sel);
      o.tp.setTint(des ? COR.apagado : COR.tinta).setVisible(!sel);
      o.p.setVisible(sel);
      if (sel && animar && !movimentoReduzido()) {
        o.p.setDisplaySize(o.larg, 24);
        const alvo = o.p.scaleX;
        scene.tweens.add({ targets: o.p, scaleX: { from: alvo * 0.2, to: alvo }, duration: 140, ease: 'Cubic.easeOut' });
        scene.tweens.add({ targets: o.t, x: { from: o.xx + 6, to: o.xx }, duration: 140 });
      }
      if (sel) { kunai.setPosition(o.xx - 6, o.yy); }
    });
  };
  const mover = (d) => {
    if (!itens.length) return;
    i = (i + d + itens.length) % itens.length;
    som(scene, 'ui:mover');
    pintar();
    aoMudar?.(itens[i], i);
  };
  const h = ctrl.empilhar({
    cima: () => mover(-1), baixo: () => mover(1),
    confirmar: () => {
      const it = itens[i];
      if (!it || it.desabilitado) { som(scene, 'ui:erro'); tremer(scene, 80, 0.003); return; }
      som(scene, 'ui:confirmar');
      aoEscolher?.(it, i);
    },
    voltar: () => { if (aoVoltar) { som(scene, 'ui:voltar'); aoVoltar(); } },
    ...extra,
  });
  montar();
  aoMudar?.(itens[i], i);
  return {
    get indice() { return i; },
    get item() { return itens[i]; },
    manipulador: h,
    trocarItens(novos) { itens = novos; i = Math.min(i, itens.length - 1); montar(); },
    destruir() { objs.forEach((o) => { o.p.destroy(); o.t.destroy(); o.tp.destroy(); o.n?.destroy(); }); kunai.destroy(); ctrl.desempilhar(h); },
  };
}

// Barra horizontal de opções (ex.: fim do resultado). Selecionada: pincelada preta + texto laranja.
export function menuHorizontal(scene, ctrl, itens, { xDir = LARGURA - 12, y = ALTURA - 13, espaco = 24, aoEscolher, aoVoltar } = {}) {
  let i = 0;
  const c = scene.add.container(0, 0).setDepth(30);
  const ts = itens.map((it) => texto(scene, 0, y, it.texto, { fonte: 'negrito', origem: [0, 0.5] }));
  let x = xDir - ts.reduce((s, t) => s + t.width, 0) - espaco * (ts.length - 1);
  const fundoBarra = pincel(scene, LARGURA + 10, y, xDir - x + 50, 24, COR.creme, { tam: 'm', origem: [1, 0.5], inverter: true });
  c.add(fundoBarra);
  const pinc = ts.map((t) => { t.x = x; x += t.width + espaco; const p = pincel(scene, t.x - 8, y, t.width + 18, 22, COR.tinta, { tam: 'm' }); c.add([p, t]); return p; });
  const pintar = () => ts.forEach((t, k) => { pinc[k].setVisible(k === i); t.setTint(k === i ? COR.laranja : COR.tinta); });
  pintar();
  c.y = 30;
  scene.tweens.add({ targets: c, y: 0, duration: 200, ease: 'Back.easeOut' });
  const mover = (d) => { i = (i + d + itens.length) % itens.length; som(scene, 'ui:mover'); pintar(); };
  const h = ctrl.empilhar({
    esquerda: () => mover(-1), direita: () => mover(1), cima: () => {}, baixo: () => {},
    confirmar: () => { som(scene, 'ui:confirmar'); aoEscolher?.(itens[i], i); },
    voltar: () => aoVoltar?.(),
  });
  return { container: c, manipulador: h };
}

// Diálogo de confirmação (pergaminho no centro, SIM / NÃO). NÃO começa selecionado.
export function confirmar(scene, ctrl, pergunta, { aoSim, aoNao, textoSim = 'SIM', textoNao = 'NÃO', detalhe = '' } = {}) {
  const camada = scene.add.container(0, 0).setDepth(5000);
  camada.add(scene.add.rectangle(0, 0, LARGURA, ALTURA, 0x000000, 0.55).setOrigin(0));
  const g = scene.add.graphics();
  papel(g, 146, 106, 340, 130, 10, { semente: 'dialogo' });
  // rolos de madeira inclinados (acompanham o papel) com pontas vermelhas
  paralelogramo(g, 150, 100, 344, 7, 2, COR.tinta);
  paralelogramo(g, 140, 236, 344, 7, 2, COR.tinta);
  g.fillStyle(COR.verm); g.fillRect(145, 99, 8, 9); g.fillRect(491, 99, 8, 9); g.fillRect(135, 235, 8, 9); g.fillRect(481, 235, 8, 9);
  // pincelada vermelha atrás da pergunta
  camada.add(g);
  camada.add(pincel(scene, 320, 134, 320, 26, COR.verm, { tam: 'g', origem: [0.5, 0.5] }).setAlpha(0.18));
  camada.add(texto(scene, 320, 134, pergunta, { fonte: 'negrito', cor: COR.verm, origem: [0.5, 0.5], largMax: 300 }));
  if (detalhe) camada.add(texto(scene, 320, 160, detalhe, { cor: COR.tinta, origem: [0.5, 0.5], largMax: 300 }));
  let sel = 1;
  const op = [textoSim, textoNao].map((s, k) => {
    const x = 255 + k * 130, y = 205;
    const p = pincel(scene, x, y, 110, 22, COR.tinta, { tam: 'm', origem: [0.5, 0.5] });
    const t = texto(scene, x, y, s, { fonte: 'negrito', origem: [0.5, 0.5] });
    camada.add([p, t]);
    return { p, t };
  });
  const pintar = () => op.forEach((o, k) => { o.p.setVisible(k === sel); o.t.setTint(k === sel ? COR.laranja : COR.tinta); });
  pintar();
  camada.setAlpha(0);
  scene.tweens.add({ targets: camada, alpha: 1, duration: 120 });
  const fechar = (fn) => { ctrl.desempilhar(h); camada.destroy(); fn?.(); };
  const h = ctrl.empilhar({
    esquerda: () => { sel = 0; som(scene, 'ui:mover'); pintar(); },
    direita: () => { sel = 1; som(scene, 'ui:mover'); pintar(); },
    cima: () => {}, baixo: () => {},
    confirmar: () => { som(scene, sel === 0 ? 'ui:confirmar' : 'ui:voltar'); fechar(sel === 0 ? aoSim : aoNao); },
    voltar: () => { som(scene, 'ui:voltar'); fechar(aoNao); },
  });
  return { fechar: () => fechar() };
}

// Aviso que some sozinho (meio da tela, faixa de tinta).
export function aviso(scene, str, { y = ALTURA - 44, cor = COR.creme, segundos = 1.8 } = {}) {
  const c = scene.add.container(0, 0).setDepth(4000);
  const t = texto(scene, LARGURA / 2, y, str, { fonte: 'borda', cor, origem: [0.5, 0.5] });
  const p = pincel(scene, LARGURA / 2, y, t.width + 60, 22, COR.tinta, { tam: 'm', origem: [0.5, 0.5] });
  c.add([p, t]);
  scene.tweens.add({ targets: c, alpha: 0, delay: segundos * 1000, duration: 250, onComplete: () => c.destroy() });
  return c;
}

// Barra de atributo inclinada (0..1). Retorna o Graphics.
export function barraPincel(scene, x, y, larg, frac, cor) {
  const g = scene.add.graphics();
  paralelogramo(g, x, y - 4, larg, 8, 3, 0xc8b48a);
  paralelogramo(g, x, y - 4, Math.max(3, larg * Phaser.Math.Clamp(frac, 0, 1)), 8, 3, hexNum(cor));
  paralelogramo(g, x, y - 4, larg, 8, 3, null, 1, COR.tinta, 1);
  return g;
}

// Tremor de câmera que respeita a opção "Tremor da tela" (Save.opcoes.tremorTela).
export function tremer(scene, duracao, intensidade) {
  if (Save.opcoes?.tremorTela === false) return;
  scene.cameras.main.shake(duracao, intensidade);
}

// ---------- Música (título, menus e resultado) ----------
// Uma faixa só, global (game.sound sobrevive à troca de cena), volume = Save.opcoes.volumeMusica.
// Loop sem emenda: toca a introdução uma vez e depois repete o trecho [loopInicio, loopFim] (pontos do make_music_loop do PixelLab).
// A fase (Frente 2) tem a música dela: o Hud chama pararMusica() quando a luta começa.
// Tema do menu: PixelLab create_music + make_music_loop (song 79265014-…), intro de 38,2 s e laço de 38,243 s a 116,918 s.
const LOOPS = { 'ui:musica_menu': { loopInicio: 38.243, loopFim: 116.918 } };
let musicaAtual = null;

export function definirLoopMusica(chave, loopInicio, loopFim) { LOOPS[chave] = { loopInicio, loopFim }; }

export function tocarMusica(scene, chave) {
  if (!scene.cache.audio.exists(chave)) return;
  const sm = scene.sound;
  if (musicaAtual && musicaAtual.key === chave && !musicaAtual.pendingRemove) { atualizarVolumeMusica(); return; }
  pararMusica();
  const vol = Save.opcoes?.volumeMusica ?? 0.7;
  const m = sm.add(chave, { volume: vol });
  musicaAtual = m;
  const lp = LOOPS[chave];
  const comecar = () => {
    if (musicaAtual !== m) return;
    if (lp && lp.loopFim > lp.loopInicio) {
      m.addMarker({ name: 'intro', start: 0, duration: lp.loopFim, config: { volume: Save.opcoes?.volumeMusica ?? 0.7 } });
      m.addMarker({ name: 'laco', start: lp.loopInicio, duration: lp.loopFim - lp.loopInicio, config: { loop: true, volume: Save.opcoes?.volumeMusica ?? 0.7 } });
      m.once('complete', () => { if (musicaAtual === m) m.play('laco'); });
      m.play('intro');
    } else m.play({ loop: true, volume: Save.opcoes?.volumeMusica ?? 0.7 });
  };
  // o navegador só libera áudio depois do primeiro toque/tecla
  if (sm.locked) sm.once('unlocked', comecar); else comecar();
}

export function pararMusica() {
  if (!musicaAtual) return;
  try { musicaAtual.stop(); musicaAtual.destroy(); } catch (e) { /* já destruída */ }
  musicaAtual = null;
}

export function atualizarVolumeMusica() {
  if (musicaAtual) musicaAtual.setVolume(Save.opcoes?.volumeMusica ?? 0.7);
}

// ---------- Som de interface (toca só se o áudio existir em data/ui/assets.json) ----------
export function som(scene, chave, { volume = 1, detune = 0 } = {}) {
  if (!scene.cache.audio.exists(chave)) return;
  try { scene.sound.play(chave, { volume: volume * (Save.opcoes?.volumeEfeitos ?? 0.8), detune }); } catch (e) { /* sem áudio liberado ainda */ }
}

// ---------- Compatibilidade com o código provisório ----------
export function titulo(scene, str, y = 22) { return faixaTitulo(scene, str, { y }); }
export function textoRyo(scene) { return mostradorRyo(scene); }
