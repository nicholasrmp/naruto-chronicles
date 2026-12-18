// FRENTE INTERFACE — põe na fase o objeto que abre cada minijogo (data/ui/minijogos.json). Não mexe no código das fases:
// escuta a cena Stage. Chegue perto, fora de onda, e aperte ATAQUE.
// Em sala de multiplayer não aparece: um jogador sozinho pararia a luta dos outros.
import { CONTROLES, PROF } from '../core/constantes.js';
import { Save } from '../meta/Save.js';
import { COR, texto } from './ui.js';

const PERTO_X = 34, PERTO_Y = 22;
const PAUSA_APOS_MS = 600;   // ao voltar do minijogo, o mesmo aperto não abre de novo

// desenhos próprios, com a base no chão em (0, 0)
const DESENHOS = {
  equilibrio(g) {   // um sapinho meio escondido
    g.fillStyle(0x2f6d34, 1).fillEllipse(0, -5, 16, 10);
    g.fillStyle(0x4f9a4a, 1).fillEllipse(0, -7, 13, 8);
    g.fillStyle(0xf4ecd8, 1).fillCircle(-4, -11, 3).fillCircle(4, -11, 3);
    g.fillStyle(0x141018, 1).fillCircle(-4, -11, 1).fillCircle(4, -11, 1);
  },
  alvos(g) {
    g.fillStyle(0x6b4a2a, 1).fillRect(-2, -26, 5, 26);
    [[10, 0xf4ecd8], [7, 0xc23b2a], [4, 0xf4ecd8], [2, 0xc23b2a]].forEach(([r, c]) => g.fillStyle(c, 1).fillCircle(0, -30, r));
  },
  guizos(g) {
    g.fillStyle(0x6b4a2a, 1).fillRect(-10, -34, 4, 34).fillRect(-10, -34, 18, 3);
    g.lineStyle(1, 0xc23b2a, 1).lineBetween(6, -31, 6, -24);
    g.fillStyle(0xe8b93a, 1).fillCircle(6, -20, 5);
    g.fillStyle(0x7a5a12, 1).fillRect(3, -19, 7, 1);
  },
  arvore(g) {
    g.fillStyle(0x6b4a2a, 1).fillRect(-2, -18, 4, 18);
    g.fillStyle(0x8a6334, 1).fillRect(-13, -34, 26, 18);
    g.fillStyle(0xf4ecd8, 1).fillTriangle(-6, -23, 0, -31, 6, -23).fillRect(-2, -24, 4, 6);
  },
};

function montar(cena, lista) {
  if (cena.registry.get('semente') !== undefined) return;
  const parte = (cena.parteIdx || 0) + 1;
  const portais = lista.filter((m) => m.fase === cena.faseId && m.parte === parte && DESENHOS[m.id]).map((def) => {
    const x = Math.round(def.x * cena.fase.largura);
    const y = Math.round(cena.chao.yMin + def.y * (cena.chao.yMax - cena.chao.yMin));
    const g = cena.add.graphics().setPosition(x, y).setDepth(PROF.LUTADORES + y);
    DESENHOS[def.id](g);
    const nome = def.escondido && !Save.desafioFeito(`mini:${def.id}`) ? '?' : def.nome.toUpperCase();
    const aviso = texto(cena, x, y - 108, `ATAQUE: ${nome}`, { fonte: 'negrito', cor: COR.creme, origem: [0.5, 0.5] });
    const fundo = cena.add.rectangle(x, y - 108, aviso.width + 12, 16, COR.tinta, 0.85).setDepth(PROF.EFEITOS + 1);
    aviso.setDepth(PROF.EFEITOS + 2);
    aviso.setVisible(false); fundo.setVisible(false);
    return { def, x, y, g, aviso, fundo };
  });
  if (!portais.length) return;

  let perto = null, quemPerto = null, liberadoEm = 0, botaoAntes = true;
  const abrir = () => {
    if (!perto || cena.ondaAtiva || cena.encerrada || performance.now() < liberadoEm || cena.scene.isPaused()) return;
    cena.scene.launch('Minijogo', { def: perto.def, arte: quemPerto.arte });
    cena.scene.bringToTop('Minijogo');
    cena.scene.pause();
  };
  const ataques = [CONTROLES.p1.ataque, CONTROLES.p2?.ataque].filter(Boolean).map((t) => Phaser.Input.Keyboard.KeyCodes[t]);
  const tecla = (ev) => { if (!ev.repeat && ataques.includes(ev.keyCode)) abrir(); };
  const olhar = () => {
    perto = null;
    for (const p of portais) {
      const quem = !cena.ondaAtiva && cena.jogadores.find((L) => L.vivo && Math.abs(L.x - p.x) < PERTO_X && Math.abs(L.y - p.y) < PERTO_Y);
      p.aviso.setVisible(!!quem); p.fundo.setVisible(!!quem);
      if (quem) { perto = p; quemPerto = quem; }
    }
    const botao = !!navigator.getGamepads && [...navigator.getGamepads()].some((pad) => pad?.connected && pad.buttons[0]?.pressed);
    if (botao && !botaoAntes) abrir();
    botaoAntes = botao;
  };
  const voltou = () => { liberadoEm = performance.now() + PAUSA_APOS_MS; botaoAntes = true; };
  cena.input.keyboard.on('keydown', tecla);
  cena.events.on('update', olhar);
  cena.events.on('resume', voltou);
  cena.events.once('shutdown', () => {
    cena.input.keyboard.off('keydown', tecla);
    cena.events.off('update', olhar);
    cena.events.off('resume', voltou);
  });
}

/** Chamado uma vez pelo main.js. */
export function instalarMinijogos(game) {
  let lista = [];
  fetch('data/ui/minijogos.json', { cache: 'no-store' })
    .then((r) => r.json())
    .then((d) => { lista = d.minijogos || []; })
    .catch((e) => console.warn('[minijogos] não carregou a lista', e));
  const ligar = () => {
    const cena = game.scene.getScene('Stage');
    cena.events.on('create', () => montar(cena, lista));
  };
  if (game.scene.getScene('Stage')) ligar(); else game.events.once('ready', ligar);
}
