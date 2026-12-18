# Kimimaro — ajustes da rodada 5 (2026-12-16)

Marcas do usuário (só Kimimaro; Jirobō, Kidōmaru, Sakon e Tayuya continuam pendentes):

| Gravação | Marca | O que foi feito |
|---|---|---|
| Estocada de osso (`corrida`) | "o osso está muito feio, não está igual ao anime" | Animação nova sem osso (PixMiniMax, investida com a palma); osso desenhado por código saindo da palma, no estilo aprovado (ver abaixo). Tira `corrida_ataque` 12 q. |
| Yanagi no Mai (`sequencia`) | idem | Giro de 360° novo; leque de 14 ossos longos saindo do corpo durante o giro (atrás do corpo) + osso do cotovelo no golpe final. Tira `yanagi` 15 q (quadro com rastro branco descartado). |
| Investida do osso (`sequencia_pulo`) | idem | Joelhada voadora + soco novos; osso do joelho e osso do punho por código; clarão vermelho apagado. Tira `investida` 11 q. |
| Combo de 6 golpes (`selo1_combo`) | "tirar essa sujeira borrada do personagem" | Marca do Selo 1 refeita: linhas finas espaçadas (passo 7), sem placas brancas, só num raio de 26 px em volta do selo (peito/pescoço). Valeu também para parado, andar e transformar (marca antiga apagada e redesenhada; na transformação a marca cresce de q3 a q10). |
| Combo de 7 golpes (`selo_combo`) | "tirar a sujeira" + "mais quadros, está muito foto, sem fluidez" | Brilho/labaredas e desgaste de vida baixa já tirados pela Frente 4 (`aura:false`, `semDesgaste`). c1, c2, c3, c4, c5 e c7 regerados com 16 quadros cada (antes 6–8, com saltos), a 22 fps; rastros brancos apagados à mão. c6 (rodada 4, 12 q) mantido. |

## Estilo de osso aprovado pelo usuário
O usuário apontou o leque do `selo1_c6` como modelo ("os ossos devem ser mais nesse designer"): ossos **retos e longos**, cor creme de osso
(luz 253,252,220 · corpo 239,234,192 · sombra 198,185,131), **um nó** no meio do fuste, **faixa dourada** perto da ponta e **ponta preta**.
Função: `reto()` / `com_ossos()` no rascunho `osso_anime.py` (gerador da rodada: `r5_v2.py`).

## Arquivos
- Quadros novos em `assets/characters/kimimaro/_referencia/quadros/`: `r5est*`, `r5yan*`, `r5inv*` (C = com osso final), `s1n5*` (Selo 1), `s2r5*` / `s2r5L*` (Selo 2, L = limpo).
- Backup das tiras antigas, do mapa e do JSON: `assets/characters/kimimaro/_antigo/rodada5_2026-12-16/`.
- Gerações PixelLab nesta rodada: 9 (3 ossos + 6 Selo 2).
