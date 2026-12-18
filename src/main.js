// Ponto de entrada. Arquivo do NÚCLEO: mudanças aqui são combinadas entre as frentes.
import { LARGURA, ALTURA } from './core/constantes.js';
import { BootScene } from './core/BootScene.js';
import { StageScene } from './stages/StageScene.js';
import { TitleScene } from './ui/TitleScene.js';
import { MainMenuScene } from './ui/MainMenuScene.js';
import { CharacterSelectScene } from './ui/CharacterSelectScene.js';
import { StageSelectScene } from './ui/StageSelectScene.js';
import { ShopScene } from './ui/ShopScene.js';
import { ChallengesScene } from './ui/ChallengesScene.js';
import { HudScene } from './ui/HudScene.js';
import { PauseScene } from './ui/PauseScene.js';
import { ResultsScene } from './ui/ResultsScene.js';
import { OptionsScene } from './ui/OptionsScene.js';
import { MultiplayerScene } from './ui/MultiplayerScene.js';
import { SalaScene } from './ui/SalaScene.js';
import { MinijogoScene } from './ui/MinijogoScene.js';
import { ContaScene } from './ui/ContaScene.js';
import { Conta } from './meta/Conta.js';
import { instalarMinijogos } from './ui/portaisMinijogo.js';
import { Save } from './meta/Save.js';
import { instalarSincronia } from './core/Sincronia.js';
import { instalarRelogioOculto } from './core/Lockstep.js';
import { Sala } from './meta/Sala.js';
import { carimbo } from './meta/Versao.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'jogo',
  width: LARGURA,
  height: ALTURA,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#07070c',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [
    BootScene, TitleScene, MainMenuScene, CharacterSelectScene, StageSelectScene,
    ShopScene, ChallengesScene, StageScene, HudScene, PauseScene, ResultsScene, OptionsScene,
    MultiplayerScene, SalaScene, MinijogoScene, ContaScene,
  ],
});

instalarSincronia(game);   // passo fixo e sorteio com semente; só age nas partidas em rede (registry 'semente')
// em sala, a janela escondida continua andando (e também até avisar que o anfitrião saiu)
Sala.aoMudar(instalarRelogioOculto(game, () => !!Sala.atual || !!game.registry.get('partida')?.acabou));

// carimbo de versão do multiplayer: tirado ao abrir, para valer o que esta tela de fato carregou
addEventListener('load', () => carimbo().catch(() => { /* a sala tenta de novo */ }));

instalarMinijogos(game);   // objetos que abrem os minijogos dentro das missões

// conta com e-mail e senha: só liga se o servidor de contas responder (site online); sem ele o jogo segue com o save local
Conta.iniciar().catch((e) => console.warn('[conta]', e));

// Acesso para depuração e testes automáticos (console / Playwright).
window.NC = { game, Save };
