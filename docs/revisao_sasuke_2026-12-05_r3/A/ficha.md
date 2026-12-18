# Ficha do pacote (sasuke)

Tiques de 60 Hz. "segura" = fica nesse quadro até a animação/estado acabar. Quadro de contato = o que está na tela no tique do acerto.

- **parado** (8 quadros, 8 fps, laço): guarda de luta, respirando (laço). Entrada de cada quadro (tique): [0.0, 7.5, 15.0, 22.5, 30.0, 37.5, 45.0, 52.5]; duração: [7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5].
- **andar** (7 quadros, 9 fps, laço): andar em guarda (laço). Entrada de cada quadro (tique): [0.0, 6.7, 13.4, 20.1, 26.8, 33.5, 40.2]; duração: [6.7, 6.7, 6.7, 6.7, 6.7, 6.7, 6.7].
- **correr** (6 quadros, 10.5 fps, laço): corrida ninja: ciclo de 6 quadros (empurrão, voo, apoio, duas vezes), braços para trás. Entrada de cada quadro (tique): [0.0, 5.7, 11.4, 17.1, 22.8, 28.5]; duração: [5.7, 5.7, 5.7, 5.7, 5.7, 5.7].
- **pulo** (3 quadros, 12 fps): agacha (antecipação), sobe e encolhe; termina encolhido porque o pouso é outra tira; a altura vem do jogo. Entrada de cada quadro (tique): [0.0, 5.0, 10.0]; duração: [5.0, 5.0, 10.0].
- **pouso** (3 quadros, 30 fps): aterrissa agachado e levanta para a guarda (4 a 8 tiques). Entrada de cada quadro (tique): [0.0, 2.0, 6.0]; duração: [2.0, 4.0, 2.0].
- **ataque1** (6 quadros, 30 fps): soco 1 do combo: guarda, preparo, soco reto de perfil, recolhe. Entrada de cada quadro (tique): [0.0, 2.0, 4.0, 10.0, 13.0, 16.0]; duração: [2.0, 2.0, 6.0, 3.0, 3.0, 4.0]. Golpe `ataque1`: inicio 5, ativo 4, recuperacao 10 (total 19); quadro no acerto: 2.
- **ataque2** (5 quadros, 30 fps): segundo soco direto do combo (jab, jab, chute): recuo curto, soco, recolhe (golpe 8/8/4). Entrada de cada quadro (tique): [0.0, 4.0, 12.0, 16.0, 18.0]; duração: [4.0, 8.0, 4.0, 2.0, 2.0]. Golpe `ataque2`: inicio 5, ativo 4, recuperacao 10 (total 19); quadro no acerto: 1.
- **ataque3** (5 quadros, 30 fps): chute alto do combo: joelho, arma, chute estendido segurado, recolhe. Entrada de cada quadro (tique): [0.0, 2.0, 7.0, 17.0, 19.0]; duração: [2.0, 5.0, 10.0, 2.0, 3.0]. Golpe `ataque3`: inicio 8, ativo 5, recuperacao 18 (total 31); quadro no acerto: 2.
- **corrida_ataque** (2 quadros, 30 fps): soco em mergulho na corrida: UMA pose de voo segurada (dois quadros quase iguais de propósito); o corpo vai na horizontal, então gola, zíper e cinto aparecem em diagonal. Entrada de cada quadro (tique): [0.0, 6.0]; duração: [6.0, 16.0]. Golpe `corrida`: inicio 4, ativo 8, recuperacao 16 (total 28); quadro no acerto: 0.
- **aereo** (3 quadros, 30 fps): voadora: encolhe, abre, passada, chute lateral segurado no ar. Entrada de cada quadro (tique): [0.0, 2.0, 4.0]; duração: [2.0, 2.0, 6.0]. Golpe `aereo`: inicio 4, ativo 10, recuperacao 6 (total 20); quadro no acerto: 2.
- **defesa** (3 quadros, 30 fps): guarda fechada com os antebraços cruzados diante do rosto (pose segurada; o rosto meio coberto é de propósito). Entrada de cada quadro (tique): [0.0, 2.0, 4.0]; duração: [2.0, 2.0, 2.0].
- **dano** (3 quadros, 14 fps): toma um golpe: tranco para trás, recua e volta à guarda. Entrada de cada quadro (tique): [0.0, 4.3, 8.6]; duração: [4.3, 4.3, 4.3].
- **caido** (6 quadros, 10 fps): cai de costas depois de um golpe forte: voa para trás, quica e fica deitado. Entrada de cada quadro (tique): [0.0, 6.0, 12.0, 18.0, 24.0, 30.0]; duração: [6.0, 6.0, 6.0, 6.0, 6.0, 6.0].
- **levantando** (7 quadros, 20 fps): levanta do chão (de costas): senta, agacha e volta à guarda. Entrada de cada quadro (tique): [0.0, 3.0, 6.0, 9.0, 12.0, 15.0, 18.0]; duração: [3.0, 3.0, 3.0, 3.0, 3.0, 3.0, 3.0].
- **carregar** (2 quadros, 60 fps): carregar chakra: da guarda abre a base e fecha o selo (pose larga segurada; a aura é efeito do jogo). Entrada de cada quadro (tique): [0.0, 5.0]; duração: [5.0, 4.0].
- **vitoria** (8 quadros, 8 fps): pose de vitória do Sasuke: de lado, uma mão na cintura, a outra relaxada, queixo erguido, olhar confiante. Entrada de cada quadro (tique): [0.0, 7.5, 15.0, 22.5, 30.0, 37.5, 45.0, 52.5]; duração: [7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5].
