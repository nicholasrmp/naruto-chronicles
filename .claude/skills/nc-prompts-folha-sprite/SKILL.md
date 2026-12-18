---
name: nc-prompts-folha-sprite
description: Como escrever prompts para gerar personagens de referência (Gemini) e folhas de sprite de efeitos (ChatGPT) por conversa, sem API, e o que conferir antes de importar. Use quando o pedido for "me dê o prompt", criar personagem/inimigo/invocação novo, pedir efeitos ou folhas ao usuário, ou quando uma imagem gerada veio com grade, fundo errado, número de quadros errado ou fora do modelo.
---

# Prompts para folha de sprite e referência de personagem (processo do Naruto Chronicles)

Fluxo do projeto: a frente escreve o prompt → o USUÁRIO gera (Gemini para personagem, ChatGPT para efeito) e manda a imagem →
só então ela vira pixel art/animação (PixelLab) ou tira de efeito (`tools/fx/importar_efeito.py`).
**Nunca criar personagem por texto direto no PixelLab** (sai fora do modelo do anime).

## 1. Personagem de referência (Gemini)
Estrutura que funcionou: *tipo de folha → estilo → vistas → descrição física de cima para baixo → o que NÃO fazer → fundo*.
- "Character turnaround sheet … FOUR full-body views of the SAME character in one horizontal row: front, right profile, back, left profile",
  mesma escala, pés na mesma linha, nada sobreposto, pose de prontidão simples.
- Estilo: nome da obra + época ("original 2002 anime, cel-shaded, clean dark outlines, flat colors").
- Dizer a cor de CADA peça e negar o erro provável em maiúsculas ("orange EVERYWHERE … NO blue panel on the shoulders").
- Fundo: "solid flat pure magenta #FF00FF, no floor, no shadow, no text, no labels" (ciano se o personagem tem rosa/roxo).
- Errou um detalhe: corrigir na mesma conversa ("keep everything, change only X").

## 2. Folha de efeito (ChatGPT)
Cole **um bloco base** no começo da conversa e depois um efeito por mensagem. O bloco base diz: pixel art 16 bits de jogo de luta,
bordas duras, sem brilho suave/blur/gradiente; quadros da esquerda para a direita (e de cima para baixo), cada um numa célula
invisível igual, separados por fundo vazio, sem se tocar; fundo magenta chapado; só o efeito (sem personagem, texto, número, grade, moldura);
nunca magenta/rosa/roxo dentro do efeito.
Cada prompt de efeito: *"Sprite sheet, N frames in R rows of C."* + o que é + **o que acontece em cada quadro** ("Frame 1: … Frames 2-3: …") +
cores + onde encosta ("the bottom sits on the same ground line in every frame") + "Centered".
Peça paisagem 1536×1024; objeto único pode ser quadrado.

## 3. O que o gerador erra de verdade (visto em 25 folhas) e como lidar
| Erro | O que fazer |
|---|---|
| mais quadros que o pedido (12 em vez de 6) | usar todos se a sequência for boa (`--grade 6x2`) ou escolher com `--usar` |
| linhas de quantidades diferentes (4 + 3) | `--linhas 4,3` |
| colunas × linhas trocadas (2×3 em vez de 3×2) | olhar a folha antes de importar e passar a grade real |
| linhas de grade desenhadas | o importador apaga as roxo-escuras; conferir a prévia |
| rosa na poeira, apesar do "never use pink" | `--semRosa` (vira bege) |
| conteúdo indo de borda a borda da célula | pedir "leave empty margin around every frame" ou aceitar o corte reto |
| efeito diferente do pedido (riscos de velocidade viraram um corte) | reaproveitar com outro nome se for bom; repetir o pedido só se fizer falta |
| objeto pequeno pintado com muito detalhe | importar com poucas cores (`--cores 6`) e um pouco maior |

## 4. Antes de importar
Olhar a folha inteira (número e ordem dos quadros, grade real, fundo liso, nada encostando), decidir tamanho final contra o boneco,
âncora (`base`/`centro`), fps e se é laço; importar para uma pasta de teste (`--saida`) e ver a tira ampliada antes de gravar no jogo.
Os originais do usuário nunca são apagados.
