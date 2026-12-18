// NÚCLEO — modo sincronizado da luta, para o multiplayer online (docs/PLANO_ONLINE.md e docs/CONTRATOS.md).
// Liga só quando o registry tem 'semente' (número). Sem ela (1P e co-op local) o jogo não muda em nada.
// Com ela, a fase se repete igual em qualquer computador, dados os mesmos botões:
//   1. passo fixo de 60 Hz (o monitor e os engasgos mudam só quantos passos cabem em cada quadro);
//   2. sorteio com semente dentro do passo (Math.random e Phaser.Math.Between);
//   3. tweens da fase no passo da luta, e não no relógio do computador (Date.now).
// Os enfeites (clima, figurantes, efeitos de cenário, partículas, tremor) continuam com o sorteio do aparelho,
// porque dependem das Opções de cada um. Cada passo termina com scene.events 'passo' (número do passo).

export const PASSO = 1000 / 60;
const RELOGIO_INICIAL = 10000;   // scene.time.now no começo de cada parte, igual em todos
const PASSOS_POR_QUADRO = 5;     // máximo de passos atrasados recuperados num quadro (o resto é descartado)
const FOLGA = 1;                 // ms: um quadro de 16,6 não pode ficar "devendo" um passo

const sorteioLocal = Math.random;   // guardado antes de qualquer troca

// mulberry32: pequeno, rápido e igual em todo navegador
function gerador(estado) {
  return () => {
    estado = (estado + 0x6D2B79F5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// uma sequência própria por (partida, parte, passo): um sorteio a mais num passo não desloca os seguintes
const misturar = (semente, parte, passo) => (Math.imul(semente | 0, 0x9E3779B1) ^ Math.imul((parte + 1) | 0, 0x85EBCA6B) ^ Math.imul((passo + 1) | 0, 0xC2B2AE35)) | 0;

function sortearCom(sorteio, fn) {
  const antes = Math.random;
  Math.random = sorteio;
  try { return fn(); } finally { Math.random = antes; }
}

/** Para quem escuta a luta de fora dela (HUD): devolve `fn` usando o sorteio do aparelho. Sem isso, o que cada tela
 *  faz ao ouvir um evento (criar um texto já gasta sorteio no Phaser) mudaria o que acontece na luta. */
export const foraDaLuta = (fn) => function (...args) { return sortearCom(sorteioLocal, () => fn.apply(this, args)); };

// faz obj[metodo] usar o sorteio do aparelho (enfeite que não pode gastar o sorteio da luta)
function isolar(obj, metodo) {
  const original = obj?.[metodo];
  if (typeof original === 'function') obj[metodo] = foraDaLuta(original);
}

function preparar(cena) {
  const semente = cena.registry.get('semente');
  if (!Number.isFinite(semente)) return;

  const sys = cena.sys;
  let passo = 0, acumulado = 0, pronta = false;
  // partida em rede (core/Lockstep.js): os botões de todos entram por ela, e o passo só anda quando chegaram
  const rede = () => { const p = cena.registry.get('partida'); return p && !p.fechada ? p : null; };

  cena.create = function (dados) {
    cena.time.now = RELOGIO_INICIAL;
    sortearCom(gerador(misturar(semente, cena.parteIdx || 0, 0)), () => Object.getPrototypeOf(cena).create.call(cena, dados));
    [cena.clima, cena.figurantes, cena.efeitos].forEach((o) => isolar(o, 'atualizar'));
    isolar(cena.cameras.main.shakeEffect, 'update');
    cena.children.list.filter((o) => o.type === 'ParticleEmitter').forEach((o) => isolar(o, 'preUpdate'));
    passo = 0; acumulado = 0; pronta = true;
    rede()?.iniciarRodada(cena);
  };

  cena.tweens.getDelta = () => PASSO;

  const avancar = Object.getPrototypeOf(sys).step;
  sys.step = (tempo, delta) => {
    // enquanto a fase carrega não há luta: esses quadros não contam, senão quem carrega mais devagar começaria noutro passo
    if (!pronta) { avancar.call(sys, tempo, delta); return; }
    acumulado = Math.min(acumulado + delta, PASSO * PASSOS_POR_QUADRO);
    while (acumulado >= PASSO - FOLGA) {
      const partida = rede();
      if (partida && !partida.passo(passo + 1)) break;   // falta o botão de alguém: a luta espera
      acumulado -= PASSO;
      passo++;
      sortearCom(gerador(misturar(semente, cena.parteIdx || 0, passo)), () => avancar.call(sys, RELOGIO_INICIAL + passo * PASSO, PASSO));
      partida?.depois(passo);
      cena.events.emit('passo', passo);
      // pausa, troca de parte ou fim pedidos neste passo: nenhum passo a mais antes de a troca acontecer
      if (cena.game.scene._queue.length) break;
    }
  };
}

function desfazer(cena) {
  cena.registry.get('partida')?.encerrarRodada();
  delete cena.sys.step;
  delete cena.create;
  if (cena.tweens) delete cena.tweens.getDelta;
}

/** Chamado uma vez pelo main.js. */
export function instalarSincronia(game, chaveCena = 'Stage') {
  const ligar = () => {
    const cena = game.scene.getScene(chaveCena);
    cena.events.on('start', () => preparar(cena));
    cena.events.on('shutdown', () => desfazer(cena));
  };
  if (game.scene.getScene(chaveCena)) ligar(); else game.events.once('ready', ligar);
}
