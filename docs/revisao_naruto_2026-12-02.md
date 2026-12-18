# Revisão do Naruto clássico — 2026-12-02 (3 agentes Sonnet)

Veredito dos três: **APROVADO COM AJUSTES** (cores/consistência, movimento/poses, golpes no jogo).

## O que está bom
- Paleta idêntica à referência aprovada nas 18 tiras (laranja #ff7102, cabelo #ffea26, azul-marinho #0a276d…); mangas 100% laranjas;
  faixa da cintura, bolsa da coxa, atadura e sandálias presentes e do lado certo. Zero semitransparência e zero magenta.
- Altura consistente (em pé 83–88 px); pés na linha do chão em todos os quadros no chão.
- Mão/perna que golpeia não troca no meio do golpe; golpes se distinguem bem a 1×.
- Emendas perfeitas: caído→levantando→KO; dano→parado; loops de parado, parado_ferido e correr sem salto.
- Todos os fluxos funcionam: combo, investida, voadora, clones do jutsu, cerco do especial, Rasengan, defesa (30→3 de dano),
  dano, queda, levantar, KO, idle de ferido e versões sujas (limites 60%/30% batendo). Console sem erros.

## Problemas (A = conserto sem gerar arte; B = precisa gerar de novo)
| # | Tipo | Onde | Problema | Conserto proposto |
|---|---|---|---|---|
| 1 | A | ataque1, ataque2, ataque3, aereo, especial, Rasengan | O dano sai 1–2 quadros ANTES do membro esticar; a pausa de impacto congela a pose de preparação | Atrasar `inicio`: ataque1 8/6/6, ataque2 7/8/5, ataque3 8/10/10, aereo 7/16, especial 26, Rasengan 16/10/11, clones do especial `acertoEm` 10 |
| 2 | A | caido, quadro 0 | Linha vermelha solta acima da cabeça | Apagar os pixels |
| 3 | A | especial, quadros 2–4 | Perna erguida encosta no teto (y=0), ponta cortada | Folha só do especial com 160 px de altura (pés em 155, mesma proporção de origem) |
| 4 | A | jutsu | Animação (48 quadros de jogo) mais longa que o golpe (40): último desenho nunca aparece | fps 12 |
| 5 | A | jutsu | Com 1 alvo, o 2º clone nunca acerta (o 1º já derrubou) | Clones atordoam em vez de derrubar (2 acertos) |
| 6 | A | especial (clones) | O clone some antes do último desenho (recuperação) | `duracao` 26 |
| 7 | A | defesa, aereo, ataque2, levantando | Quadros repetidos (defesa 2 iguais, aereo 1–2 iguais, ataque2 0–1 e 2–4, levantando 2–3) | Cortar os repetidos e ajustar fps |
| 8 | A | parado | Ponta da sandália de trás laranja em vez de azul | Pintar 1–2 pixels |
| 9 | B | levantando → parado | Último quadro é um agachado largo; salto de pose para a guarda | Gerar 1–2 quadros de transição |
| 10 | B | jutsu | 8 quadros quase iguais (selo parado), sem preparação nem liberação | Refazer com 2 tempos (formar o selo → explosão/abrir braços) |
| 11 | B | Rasengan | Passa de agachado direto para a palma esticada | Gerar quadro intermediário (ou aceitar: o avanço do jogo disfarça) |
| 12 | B | andar | Corpo muda de largura (34→46 px) e vira de frente nos quadros 2 e 6; pode parecer patinar | Refazer o andar (skeleton `walk` ou outro PixMiniMax) |
| 13 | B | ataque1/ataque2 | Começam de frente/de costas e viram de lado (aceitável, mas brusco) | Opcional: refazer de lado desde o começo |
| 14 | — | especial, quadros 4–5 | Rastros brancos de chute desenhados junto | Manter (leem como efeito do golpe) |

## Fases (robô passivo, só ataca/jutsu, sem defender) — `index.json` tem 10 fases
Vitória: campo_treinamento, floresta_konoha_noite, estrada_ondas. Derrota/sem fim: lago_nevoa, ponte_naruto (não terminou em 120 s),
floresta_da_morte, arena_chunin, telhados_konoha, vale_do_fim, tanzaku (derrota já na 1ª onda, 57 s — avisar a Frente 2).
Derrotas do robô indicam dificuldade para jogador passivo, não erro.

## Correções aplicadas (2026-12-02, mesma noite)
- **Rasengan refeito** (`rasengan_c`): concentra e crava com o MESMO braço (direito), sempre de perfil, com quadro intermediário do avanço.
- **Jutsu refeito** (`jutsu_selo_c`, aura ciano removida): forma o selo → segura → abre os braços (os clones saem nesse quadro).
- **Levantar refeito** com início = pose deitada da queda e fim = guarda (`levantando→parado` IoU 0,99).
- **Andar trocado** pelo skeleton `walk`: perfil constante, passada regular.
- **Sem quadros repetidos** em nenhuma tira: os "segurados" agora usam o campo `segurar` (tempo extra) em vez de quadros iguais.
- **Tempo dos golpes**: o dano sai no desenho do membro esticado em todos (ataque1/2 q8 #3, ataque3 q9 #3, investida q10 #2,
  voadora q7 #2, especial q26 #6, Rasengan q18 #3). Combo flui ataque1→2→3→guarda sem salto de tronco.
- **Socos sem escorregar**: o passo à frente do desenho virou uma oscilação leve (−16 → +6 → −4 px) que termina na posição da guarda;
  testado também com `avanco` no jogo, mas ele empurrava o Naruto para dentro do grupo (robô perdia a Floresta) e foi descartado.
- Caído sem a linha vermelha (limpeza de pixels soltos < 50 px); especial em folha de 160 px de altura (perna sem corte);
  defesa com 1 desenho; clones do jutsu atordoam (2 acertos); clones do especial com duração 28.
- Robô na Floresta de Konoha: 3 vitórias em 3 (antes das correções: 2 vitórias com mais dano). Console sem erros novos.
- Ferramenta nova: `tools/personagens/analisar_fluidez.py <id>` (quadros repetidos, emendas dos loops e transições por tronco).
