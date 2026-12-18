# Ficha do pacote (sasuke)

Tiques de 60 Hz. "segura" = fica nesse quadro até a animação/estado acabar. Quadro de contato = o que está na tela no tique do acerto.

- **parado** (8 quadros, 8 fps, laço): guarda de luta, respirando (laço). Entrada de cada quadro (tique): [0.0, 7.5, 15.0, 22.5, 30.0, 37.5, 45.0, 52.5]; duração: [7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5].
- **ataque1** (6 quadros, 30 fps): soco 1 do combo: guarda, preparo, soco reto de perfil, recolhe. Entrada de cada quadro (tique): [0.0, 2.0, 4.0, 10.0, 13.0, 16.0]; duração: [2.0, 2.0, 6.0, 3.0, 3.0, 4.0]. Golpe `ataque1`: inicio 4, ativo 3, recuperacao 8 (total 15); quadro no acerto: 2.
- **ataque2** (6 quadros, 24 fps): combo do J, 2º golpe: rasteira — agacha e estica a perna de perto rente ao chão à frente (contato nos quadros 2–3), volta à guarda. Entrada de cada quadro (tique): [0.0, 2.5, 5.0, 9.9, 12.4, 14.9]; duração: [2.5, 2.5, 4.9, 2.5, 2.5, 2.5]. Golpe `ataque2`: inicio 5, ativo 7, recuperacao 5 (total 17); quadro no acerto: 2.
- **ataque3** (5 quadros, 22 fps): combo do J, 3º golpe: chute alto com a perna de perto, tronco inclinado para trás (contato nos quadros 2–3), volta à guarda. Entrada de cada quadro (tique): [0.0, 2.7, 5.4, 11.7, 14.4]; duração: [2.7, 2.7, 6.3, 2.7, 2.7]. Golpe `ataque3`: inicio 5, ativo 9, recuperacao 3 (total 17); quadro no acerto: 1.
- **ataque4** (6 quadros, 18 fps): combo do J, 4º golpe (final, lança o inimigo para o ar): chute vertical — a perna de perto sobe até ficar reta para cima (contato nos quadros 2–3), volta à guarda. Entrada de cada quadro (tique): [0.0, 3.3, 6.6, 14.7, 18.0, 21.3]; duração: [3.3, 3.3, 8.1, 3.3, 3.3, 3.3]. Golpe `ataque4`: inicio 7, ativo 11, recuperacao 16 (total 34); quadro no acerto: 2.
