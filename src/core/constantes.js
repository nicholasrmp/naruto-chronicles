// NÚCLEO — valores compartilhados por todas as frentes.

// Resolução interna (pixel art). O Phaser amplia para a janela mantendo a proporção 16:9.
export const LARGURA = 640;
export const ALTURA = 360;

// Lógica em "quadros de 60 Hz": durações de golpes nos JSON são contadas assim.
export const QPS = 60;

// Controles padrão (LF2/NTSD adaptado). Correr = tocar a direção duas vezes.
export const CONTROLES = {
  p1: {
    cima: 'W', baixo: 'S', esquerda: 'A', direita: 'D',
    ataque: 'J', pulo: 'K', jutsu: 'L', defesa: 'I', especial: 'U', chakra: 'O',
  },
  p2: {
    cima: 'UP', baixo: 'DOWN', esquerda: 'LEFT', direita: 'RIGHT',
    ataque: 'NUMPAD_ONE', pulo: 'NUMPAD_TWO', jutsu: 'NUMPAD_THREE', defesa: 'NUMPAD_FIVE', especial: 'NUMPAD_SIX', chakra: 'NUMPAD_FOUR',
  },
};

// Camadas de desenho (profundidade). Lutadores usam PROF.LUTADORES + y do chão.
export const PROF = {
  FUNDO: -1000,
  CHAO: -500,
  LUTADORES: 0,
  EFEITOS: 2000,
  FRENTE: 3000,
};

// Fonte padrão enquanto a frente de interface não define a fonte pixel do jogo.
export const FONTE = { fontFamily: 'monospace', color: '#ffffff' };
