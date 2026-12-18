# Planta — Campo de Treinamento (`campo_treinamento`) · 3 partes · método da Ponte

Rascunho em blocos: `PLANTA_greybox.png` e `PLANTA_parte1..3.png` (`tools/cenarios/greybox_campo.py`, sem arte). Regras: `assets/stages/REGRAS.md`.
Versão antiga (1 mapa de 1400 px): `_antigo/campo_treinamento_1parte.json`.

## Missão
- **3 partes, 6.400 px** (10 telas). É a 1ª missão: curta, ensina a lutar, a pegar/arremessar item e a quebrar objetos.
- **10 ondas** (uma a cada ~550 px) + **Líder dos Renegados** no fim da parte 3 (por enquanto `ninja_renegado` com 3× vida; arte própria fica com a Frente 1).
- Tempo par 480 s (8 min); recompensa como antes. Teste do robô (já com as 3 partes, fundo provisório): vitória em 381 s, 31 inimigos, sem erros.
- Todas as partes: parede de fundo com base em **y=198**, calçada 198–232 (itens soltos com base 231 e sombra), chão andável **232–347**, chão desenhado antes dos itens.

## Como é no anime (REFERENCIAS.md §1)
Clareira de grama com **três postes de madeira** em fila, **pedra memorial** preta e baixa, floresta densa de árvores altas em volta, riacho perto,
manhã clara com sol baixo. Konoha tem o **Monumento Hokage** (rostos na montanha) e telhados vermelhos/laranja.

## Partes
| # | nome | largura | ondas | parede de fundo (base 198) | itens na calçada (base 231) | longe (0,25) | chão |
|---|---|---|---|---|---|---|---|
| 1 | Trilha de Konoha | 2000 | 3 (bonecos → bonecos com kunai → renegados) | cerca de madeira baixa + arbustos | placa do campo, lanterna de pedra, árvores, alvo com kunai, toco, boneco de palha | **telhados de Konoha + Monumento Hokage** | terra batida |
| 2 | Campo de Treinamento 3 | 2400 | 4 | paredão da floresta (troncos + arbustos) | tocos, tronco caído, alvos com kunai, **os 3 postes** (x≈1100, marco), **pedra memorial** (x≈1560) | copas e céu | grama pisada |
| 3 | Beira do Riacho | 2000 | 3 (a última com o Líder) | mata no começo → **margem de pedras** com o riacho correndo atrás | pedras, toco, pedra grande | riacho, outra margem e **cachoeira pequena** | grama |

## Cenário que joga
- Parte 1: kunai e shuriken no chão perto da 2ª onda (Iruka ensina a pegar e arremessar).
- Parte 2: pedra para arremessar; caixote **secreto** perto do fim (100 Ryō).
- Parte 3: pedra grande (item pesado) antes do Líder.
- Quebráveis comuns (caixote, barril, jarro) em todas as partes.

## Arte (via ChatGPT — ver `assets/stages/PROMPTS_CHATGPT_CENARIO.md`, seção Campo de Treinamento)
1. **Âncora de estilo** (a clareira com a borda da floresta) → o usuário escolhe uma; dela saem o céu/longe, o paredão da floresta e as cores do chão.
2. Objetos com a âncora anexada como referência de estilo; 3. efeitos (riacho, cachoeira, pássaros).
