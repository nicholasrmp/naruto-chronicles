# Plano — Fase B: cenário vivo (estilo Castle Crashers) — FEITO no Campo de Treinamento (2026-12-03)

O que Castle Crashers faz nos mapas e vale para nós (referência de sensação, sem copiar arte):
bichos no fundo que reagem ao jogador; inimigos que **entram pelo cenário** (pulam de trás de arbustos, caem das árvores, saem da água);
coisas para bater em todo canto que soltam ouro/comida; **segredos** escondidos; **primeiro plano** (folhagens passando na frente da câmera);
pequenos acontecimentos roteirizados (o chefe chega quebrando algo, câmera treme); figurantes no fundo.

Exemplo de aplicação: o **Campo de Treinamento**. Depois vira receita para as outras fases.

## A. Vida de fundo (sem combate)
| # | O que acontece | Onde | Arte nova (ChatGPT) |
|---|---|---|---|
| A1 | Pássaros **pousados** na cerca/galhos que **levantam voo** quando o jogador chega perto | partes 1–3 | pássaro pousado (2 quadros) — o voo já existe |
| A2 | Coelho/esquilo que sai do arbusto e **foge correndo** quando o jogador se aproxima | partes 1–2 | coelho correndo (4–6 quadros) |
| A3 | Sapo que pula no riacho e **peixe saltando** de vez em quando (com respingo) | parte 3 | sapo (4), peixe saltando (6) |
| A4 | **Rajada de vento**: folhas atravessando a tela, a grama/arbustos balançando | todas | folhas soltas (reaproveita o clima) |
| A5 | **Primeiro plano**: moitas e galhos passando na frente da câmera (parallax 1,3, escurecidos) | todas | 3 peças de folhagem de frente |
| A6 | Figurante: **Kakashi lendo** sentado num galho (aparece e some com fumaça) / aldeões na trilha | partes 1–2 | Kakashi sentado lendo (4) — personagem via ChatGPT |

## B. Interação (o jogador mexe no cenário)
| # | O que acontece | Onde | Arte nova |
|---|---|---|---|
| B1 | **Bater na árvore**: ela sacode, caem folhas e às vezes **cai um item** (ou um ninja escondido despenca da copa!) | partes 1–3 | — (código + fx de folhas) |
| B2 | **Alvo de treino**: acertar com kunai/shuriken arremessado → "Na mosca!" + Ryō; 3 alvos acertados = bônus | partes 1–2 | alvo com a kunai cravada (estado) |
| B3 | **Teste dos guizos**: 2 **guizos escondidos** (num poste e numa moita); achar os dois = segredo + 300 Ryō | parte 2 | guizo (item brilhando) |
| B4 | **Arbustos quebráveis** que soltam folhas e às vezes Ryō/ramen; **boneco de palha** que se desfaz em palha | todas | arbusto inteiro/cortado, fx de palha |
| B5 | **Tronco que rola**: chutar o tronco caído faz ele rolar e derrubar inimigos no caminho | parte 2 | — (o tronco já existe) |

## C. Inimigos entrando pelo cenário
| # | O que acontece | Onde |
|---|---|---|
| C1 | Ninjas **pulando de trás da cerca/arbustos** (folhas voando) — nova entrada `"arbusto"` | partes 1–2 |
| C2 | Ninjas **caindo das copas** das árvores (entrada `"cima"` presa a uma árvore, com folhas) | partes 2–3 |
| C3 | Renegados **saindo do riacho** (entrada `"agua"` já existe) | parte 3 |
| C4 | **Chegada do Líder**: desce pela cachoeira com respingo grande, câmera treme e trava (momento de chefe) | parte 3 |

## Custo
- Arte: ~10 imagens no ChatGPT (grátis, automático pelo navegador).
- Código: módulo novo `src/stages/Vida.js` (bichos que reagem, primeiro plano, eventos) + extensões em ObjetosCenario/Perigos/StageScene; campos novos registrados em docs/CONTRATOS.md.
- Ordem sugerida: A1, A4, A5, B1, B4, C1, C2 (dão mais vida com menos arte) → B2, B3, A2, A3, C4 → A6, B5.
