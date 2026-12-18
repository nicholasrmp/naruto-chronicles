// FRENTE INTERFACE — entrada das telas (teclado + controle) e transição de tinta entre cenas.
// Cada tela cria UM controle (criarControle) e empilha "manipuladores" { cima, baixo, esquerda, direita, confirmar, voltar, extra, pausa }.
// Só o manipulador do topo recebe as ações (um diálogo empilha o dele e desempilha ao fechar).
// Controle: Gamepad API do navegador direto (não precisa de config no main.js). A=confirmar, B=voltar, X=extra, Start=pausa, direcional/analógico.

import { Save } from '../meta/Save.js';

let ultimoDispositivo = 'teclado';
let familiaControle = 'xbox'; // 'xbox' | 'playstation' | 'nintendo' (pelo id do controle)
const reduzido = () => !!Save.opcoes?.reduzirMovimento;
const ouvintes = new Set();

export const dispositivo = () => ultimoDispositivo;
export function aoMudarDispositivo(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); }
function marcar(d) {
  if (d === ultimoDispositivo) return;
  ultimoDispositivo = d;
  ouvintes.forEach((f) => f(d));
}

const TECLAS = {
  cima: ['UP', 'W'], baixo: ['DOWN', 'S'], esquerda: ['LEFT', 'A'], direita: ['RIGHT', 'D'],
  confirmar: ['ENTER', 'J', 'SPACE', 'NUMPAD_ONE'], voltar: ['ESC', 'K', 'BACKSPACE', 'NUMPAD_TWO'], extra: ['L', 'TAB'],
  paginaAnt: ['Q', 'PAGE_UP'], paginaProx: ['E', 'PAGE_DOWN'], skin: ['R'],
};
const REPETE = new Set(['cima', 'baixo', 'esquerda', 'direita']);
const BOTOES = { 0: 'confirmar', 1: 'voltar', 2: 'extra', 3: 'skin', 4: 'paginaAnt', 5: 'paginaProx', 8: 'voltar', 9: 'pausa' };
const DPAD = { 12: 'cima', 13: 'baixo', 14: 'esquerda', 15: 'direita' };

// Teclas do teclado do 2º jogador (o resto do teclado é do 1º).
export const TECLAS_P2 = new Set(['UP', 'DOWN', 'LEFT', 'RIGHT', 'NUMPAD_ONE', 'NUMPAD_TWO']);

export function controlesConectados() {
  return navigator.getGamepads ? [...navigator.getGamepads()].filter((p) => p && p.connected) : [];
}

let ultimoPadUsado = null;   // gamepad.index do último controle que mexeu nos menus
export const ultimoPad = () => ultimoPadUsado;

export function primeiroControle() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) if (p && p.connected) return p;
  return null;
}

export function criarControle(scene) {
  const pilha = [];
  // `origem` diz de onde veio a ação: { teclado: 'NOME_DA_TECLA' } ou { pad: gamepad.index }.
  const disparar = (acao, ev, origem) => {
    if (scene.__transitando) return;
    const h = pilha[pilha.length - 1];
    if (!h) return;
    const fn = h[acao] || (acao === 'pausa' ? h.confirmar : null);
    if (fn) { ev?.preventDefault?.(); fn(origem); }
  };

  const kb = scene.input.keyboard;
  const ligados = [];
  for (const [acao, teclas] of Object.entries(TECLAS)) {
    for (const t of teclas) {
      const fn = (ev) => { if (ev.repeat && !REPETE.has(acao)) return; marcar('teclado'); disparar(acao, ev, { teclado: t }); };
      kb.on(`keydown-${t}`, fn);
      ligados.push([`keydown-${t}`, fn]);
    }
  }
  // Evita que TAB/ESPAÇO rolem a página.
  kb.addCapture(['TAB', 'SPACE']);

  const estados = new Map();   // um estado por controle (todos valem nos menus)
  const lerPad = (pad, t) => {
    const id = (pad.id || '').toLowerCase();
    const agora = pad.buttons.map((b) => b.pressed || b.value > 0.5);
    const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
    let dir = null;
    if (Math.abs(ax) > 0.55 || Math.abs(ay) > 0.55) dir = Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'direita' : 'esquerda') : (ay > 0 ? 'baixo' : 'cima');
    for (const [i, a] of Object.entries(DPAD)) if (agora[i]) dir = a;
    let est = estados.get(pad.index);
    if (!est) { estados.set(pad.index, { botoes: agora, dir, prox: t + 400 }); return; } // o que já vinha apertado não conta
    const usar = () => {
      ultimoPadUsado = pad.index;
      familiaControle = /054c|playstation|dualshock|dualsense|wireless controller/.test(id) ? 'playstation'
        : /057e|nintendo|pro controller|joy-con/.test(id) ? 'nintendo' : 'xbox';
      marcar('controle');
    };
    const origem = { pad: pad.index };
    for (const [i, a] of Object.entries(BOTOES)) {
      if (agora[i] && !est.botoes[i]) { usar(); disparar(a, null, origem); }
    }
    if (dir && dir !== est.dir) { usar(); disparar(dir, null, origem); est.prox = t + 380; }
    else if (dir && t >= est.prox) { disparar(dir, null, origem); est.prox = t + 110; }
    est.dir = dir;
    est.botoes = agora;
  };
  const aoAtualizar = (t) => { for (const pad of controlesConectados()) lerPad(pad, t); };
  scene.events.on('update', aoAtualizar);
  scene.events.once('shutdown', () => {
    ligados.forEach(([e, f]) => kb.off(e, f));
    scene.events.off('update', aoAtualizar);
    pilha.length = 0;
  });

  return {
    empilhar(h) { pilha.push(h); return h; },
    desempilhar(h) { const i = pilha.lastIndexOf(h); if (i >= 0) pilha.splice(i, 1); },
    get topo() { return pilha[pilha.length - 1]; },
  };
}

// Nome da tecla/botão de cada ação, conforme o último dispositivo usado (rodapés e dicas).
// Botão de baixo = confirmar e da direita = voltar em todos (mapeamento "standard" do navegador);
// muda só o NOME impresso: Xbox (A)(B)(X), PlayStation ✕ ○ □, Nintendo (B)(A)(Y).
const NOMES_CONTROLE = {
  xbox: { confirmar: '(A)', voltar: '(B)', extra: '(X)', skin: '(Y)', pausa: 'START' },
  playstation: { confirmar: '✕', voltar: '○', extra: '□', skin: '△', pausa: 'OPTIONS' },
  nintendo: { confirmar: '(B)', voltar: '(A)', extra: '(Y)', skin: '(X)', pausa: '+' },
};
// Nome de um botão (índice do mapeamento "standard") no controle conectado.
const NOMES_BOTOES = {
  xbox: ['(A)', '(B)', '(X)', '(Y)', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'START'],
  playstation: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'SHARE', 'OPTIONS'],
  nintendo: ['(B)', '(A)', '(Y)', '(X)', 'L', 'R', 'ZL', 'ZR', '−', '+'],
};
export const familiaAtual = () => familiaControle;
export function nomeBotao(indice) { return NOMES_BOTOES[familiaControle][indice] ?? `B${indice}`; }

export function nomeAcao(acao) {
  if (ultimoDispositivo === 'controle') {
    const n = NOMES_CONTROLE[familiaControle][acao];
    if (n) return n;
    if (acao === 'pagina') return `${nomeBotao(4)}/${nomeBotao(5)}`;
  }
  return ({ confirmar: 'J', voltar: 'K', extra: 'L', skin: 'R', pausa: 'ESC', mover: '◀▶', vertical: '▲▼', pagina: 'Q/E' })[acao] || acao;
}

// ---------- Transições (cortina de tinta) ----------
const PROF_CORTINA = 100000;

// Cobre a tela com a cortina e troca de cena. `parar`: outras cenas a encerrar junto (ex.: ['Hud', 'Stage']).
export function irPara(scene, chave, dados, { parar = [], duracao = 230 } = {}) {
  if (scene.__transitando) return;
  scene.__transitando = true;
  const trocar = () => { parar.forEach((k) => scene.scene.stop(k)); scene.scene.start(chave, dados); };
  if (reduzido()) {
    const r = scene.add.rectangle(0, 0, 640, 360, 0x120e10, 0).setOrigin(0).setDepth(PROF_CORTINA).setScrollFactor(0);
    scene.tweens.add({ targets: r, fillAlpha: 1, duration: 140, onComplete: trocar });
    return;
  }
  if (!scene.textures.exists('ui:cortina')) return trocar();
  const c = scene.add.image(-830, 0, 'ui:cortina').setOrigin(0).setDepth(PROF_CORTINA).setScrollFactor(0);
  scene.tweens.add({ targets: c, x: -110, duration: duracao, ease: 'Cubic.easeIn', onComplete: trocar });
}

// Chamar no create() de toda tela: a cortina sai de cima e libera a entrada.
export function entrada(scene, { duracao = 260 } = {}) {
  scene.__transitando = false;
  if (reduzido()) {
    const r = scene.add.rectangle(0, 0, 640, 360, 0x120e10, 1).setOrigin(0).setDepth(PROF_CORTINA).setScrollFactor(0);
    scene.tweens.add({ targets: r, fillAlpha: 0, duration: 160, onComplete: () => r.destroy() });
    return;
  }
  if (!scene.textures.exists('ui:cortina')) return;
  const c = scene.add.image(-110, 0, 'ui:cortina').setOrigin(0).setDepth(PROF_CORTINA).setScrollFactor(0);
  scene.tweens.add({ targets: c, x: 700, duration: duracao, ease: 'Cubic.easeOut', onComplete: () => c.destroy() });
}
