# Planta — A Grande Ponte (`ponte_naruto`) · piloto do novo método · 5 partes

Rascunho em blocos: `PLANTA_greybox.png` (gerado por `tools/cenarios/greybox_ponte.py`, sem arte). Regras: `assets/stages/REGRAS.md`.
Versão antiga (1 mapa de 2150 px): `_antigo/ponte_naruto_1parte.json`.

## Missão
- **5 partes, 11.900 px no total** (≈ 18,6 telas ≈ 130 alturas de lutador; cada parte tem 2–4,4 telas). Versão curta anterior: `_antigo/ponte_naruto_5partes_curtas.json`.
- Cada parte é um mapa próprio. Vencida a última onda da parte, o jogador anda até a borda direita → corte (fade) → próxima parte, com a mesma vida, chakra e estatísticas.
- **20 ondas** (uma a cada ~550 px); Irmãos Demônio como meio-chefe no fim da parte 2; chefe (Haku) na parte 5. Tempo par 780 s (13 min); recompensa 900 Ryō (+900 na 1ª vez).
- Teste com o robô quase imortal: 525 s, 87 inimigos, sem erros. Jogador real: ~12–14 min.
- Todas as partes: parede de fundo com base em y=214, calçada 214–232, chão andável **232–347**, rolagem 1 para tudo que encosta no chão; plano longe (mar/costa) a 0,25.

## Como a ponte é no anime (conferido em imagens — ver assets/stages/REFERENCIAS.md §5)
Tabuleiro **largo, liso, bege-claro quase branco**; **mureta baixa, lisa e fina** (sem balaústres/pilares decorados); depois dela **mar aberto e névoa branca**;
portal de madeira com **telhado vermelho** na entrada; vila com casas de telhado vermelho e **farol branco**; obra = madeira empilhada, caixas, postes de madeira.
(A 1ª âncora — parapeito de pedra com balaústres — foi descartada por não parecer a ponte.)

## Partes (visão geral: `PLANTA_greybox.png`; cada parte em 1:1: `PLANTA_parte1..5.png`)
| # | nome | largura | ondas | cenas, na ordem | chão | clima |
|---|---|---|---|---|---|---|
| 1 | Vila dos Pescadores | 2600 | 4 | casas de telhado vermelho · redes · barcos · banca de peixe · cais · **armazém do Gatō** · casa · **farol ao longe** · termina no **portal da ponte** | terra batida | névoa leve |
| 2 | Canteiro de Obras | 2800 | 5 (+ Irmãos Demônio) | mureta baixa contínua; barraca de obra · madeira empilhada · poste de madeira · caixas · andaime — repetidos com variação | tabuleiro claro | névoa leve |
| 3 | Névoa Densa | 2800 | 5 | mureta; **pórticos de madeira com roldana** (as cargas que caem) · madeira · poste · abrigo dos operários com fogueira · caixas | tabuleiro claro | **névoa forte** |
| 4 | Trecho Inacabado | 2400 | 4 | a mureta para; trechos por fazer com fôrmas de madeira e ferros · andaimes no mar · pilares sem tabuleiro ao fundo · vãos na laje | tabuleiro claro | névoa forte |
| 5 | A Ponta | 1300 | 1 + Haku | o tabuleiro acaba; só mar e névoa; andaimes no mar | tabuleiro → borda | névoa |

## Kit de módulos (base em y=214)
| módulo | partes | tamanho aprox. |
|---|---|---|
| **mureta baixa** (âncora de estilo, com um pedaço de tabuleiro e mar atrás) | 2–5 | 96×34 (`loop`) |
| casa de pescador (telhado vermelho) A/B, barco, redes, banca de peixe, cais, armazém do Gatō | 1 | 200×190 / 150×20 / 60×100 / 150×85 / 260×20 / 270×175 |
| portal da ponte (madeira + telhado vermelho) | 1 | 210×185 |
| farol (plano longe) | 1 | 20×60 |
| barraca de obra, madeira empilhada, caixas, poste de madeira com corda | 2, 3 | 140×85 / 110×40 / 75×60 / 30×145 |
| andaime de madeira | 2, 3 | 130×150 |
| pórtico de madeira com roldana (+ carga) | 3 | 160×150 |
| abrigo dos operários + fogueira | 3 | 160×65 |
| mureta por fazer + fôrmas; andaime no mar; pilares sem tabuleiro (longe) | 4, 5 | 160×22 / 100×120 / 300×65 |
| fim do tabuleiro (borda partida) | 5 | 160×85 |
| chão: terra (1) e tabuleiro claro com trincas/poças (2–5) | — | faixas de 40 px |
| longe: mar azul-esverdeado com horizonte e névoa; costa/vila distante (1) | — | 640×100 |

## Gerações (estimativa)
| etapa | gerações |
|---|---|
| âncora: 4 variantes do parapeito (pixen) → **paro e mostro para escolha** | 4 |
| módulos com `create_image_pro` + âncora (~19 × 10) | ~190 |
| chãos e plano longe (pixen + redução à paleta) | ~8 |
| **total** | **~200** (≈2% do saldo) |
