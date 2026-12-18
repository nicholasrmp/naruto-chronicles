# Naruto Chronicles — Documento de design (v0.2, 2026-12-04)

> **v0.2:** o design completo (controles, 25 personagens, 35 conjuntos de golpes, campanha, mapa vivo, IA) está em [DESIGN_v0.2.md](DESIGN_v0.2.md),
> e o que muda em cada frente, em [PLANO_v0.2.md](PLANO_v0.2.md). Este GDD é o **resumo**; em caso de conflito vale o DESIGN_v0.2
> (D = decisão do usuário, P = proposta ajustável) e, acima dele, o pedido atual do usuário. Seções marcadas **(v0.2)** foram atualizadas.

## 1. Pilares
1. **Bater é gostoso**: golpes com impacto (faísca, tremor, pausa curta no acerto), combos de 3 golpes, investida correndo, golpe aéreo.
2. **Cada ninja é diferente**: atributos, jutsu e especial próprios; Sakura gasta menos chakra, Lee quase não tem chakra, Gaara é lento e duro.
3. **Sempre há algo para liberar**: Ryō a cada missão, ranks S/A/B/C, desafios secretos que liberam ninjas.
4. **Curto e repetível**: cada missão dura 2 a 4 minutos.

## 2. Controles (teclado, P1) (v0.2)
| Ação | Tecla | Observação |
|---|---|---|
| Mover | WASD | W/S andam em profundidade |
| Correr | tocar ← ou → duas vezes | como no LF2/NTSD |
| Ataque | J | 3 toques = combo; correndo = investida; no ar = chute voador |
| Pulo | K | |
| Jutsu | L | gasta chakra (≈30) |
| Defesa | I (segurar) | bloqueia 85% do dano pela frente; jutsus quebram a defesa |
| Especial | U | gasta muito chakra (≈80) |
| Recuperar chakra | O (segurar) | **novo (v0.2)**: substitui a carga Defesa→Pulo→Ataque, que continua como atalho |
| Pausa | Esc | |

**Sete slots de golpe por ninja (v0.2), nesta ordem:** U (especial) · L (jutsu) · Defesa+Frente+J · Defesa+Cima+J · Defesa+Baixo+J ·
Defesa+Frente+K · Defesa+Cima+K · Defesa+Baixo+K. **I+O** e sequências com I+O ligam amplificações (mantêm os golpes), formas (trocam os golpes) e secretos;
a sequência mais longa vale antes da intermediária. Detalhes no DESIGN_v0.2 §3. Golpes secretos aparecem como "?????" na lista de golpes.

Já feito (Frente 1): sequências estilo NTSD (Defesa + direção + Ataque/Pulo), Kawarimi (defesa no instante do golpe = some e reaparece atrás),
controle (gamepad), P2 local.

## 3. Modos
- **Missões (agora):** fases soltas, em ordem; cada fase abre a seguinte. Ondas de inimigos, a câmera trava até limpar, a última onda é o chefe.
- **Loja Ninja (agora):** compra ninjas com Ryō.
- **Desafios Secretos (agora):** condições escondidas que liberam ninjas ou dão Ryō.
- **Versus (depois):** 1×1 ou 2×2 local, escolha de arena (as fases servem de arena).
- **Sobrevivência (depois):** ondas infinitas, recorde salvo.
- **Modo História (bem depois):** cenas com `tools/pixel-cutscene`.

## 4. Economia
- Ryō por missão = recompensa da fase × rank (S ×2, A ×1,5, B ×1,2, C ×1) + bônus de primeira vez.
- Rank: pontos por pouco dano recebido, tempo abaixo do "tempo par" da fase e combo de 10+.
- Meta de ritmo: liberar 1 ninja comprado a cada 3–5 missões bem jogadas.

## 5. Elenco (aprovado pelo usuário em 2026-12-03) (v0.2)
**v0.2: 25 vagas e 35 conjuntos de golpes** (10 formas com moveset próprio), catálogo no DESIGN_v0.2 §4. A seleção mostra as 25 vagas; quem ainda
não tem ficha aparece como "EM BREVE" (`src/ui/elenco.js`). Ino, Tenten, Temari, Guy e Anko ficam fora ou adiados. Como liberar os novos: proposta em
[ECONOMIA.md](ECONOMIA.md) (aguarda o usuário). A lista abaixo é a da v0.1 e vale onde não conflita com o DESIGN_v0.2.
**Iniciais:** Naruto, Sasuke, Sakura, Iruka.
**Loja (Ryō):** Kakashi 1.200 · Rock Lee 1.500 · Neji 1.800 · Shino 1.100 · Kiba (com Akamaru) 1.000 · Hinata 900 · Shikamaru 1.100 · Chōji 1.000 ·
Kankurō 2.000 · Gaara 3.000.
**Secretos (desafio):** Zabuza (Lago da Névoa sem levar dano) · Haku (rank S em A Grande Ponte) · Mizuki (rank S no Campo de Treinamento) ·
Irmãos da Névoa, Gōzu e Meizu num personagem só (proposto: Estrada das Ondas sem levar dano) · Orochimaru (proposto: rank S na Floresta da Morte) ·
Itachi (rank S em todas as missões) · Jiraiya (proposto: rank S em Tanzaku) · e outros vilões de fases, quando a fase deles existir.
**Transformações secretas** (aprovadas em 2026-12-03): Naruto (Manto da Raposa de uma cauda, de quatro; pronta no código), Sasuke (selo amaldiçoado
nível 1 e nível 2), Chōji (pílulas: asas de borboleta), Gaara (Shukaku parcial), Itachi (Mangekyō Sharingan), Jiraiya (Modo Sábio), Zabuza (demônio
sem espada, fim da ponte), Rock Lee (Oito Portões). Sugeridas, aguardando o usuário: Kiba (Shikyaku), Mizuki (forma de tigre).
**Skins:** Sasuke de roupa preta (exame chūnin), Shikamaru com colete de chūnin, Kakashi ANBU.
**Estilo:** todo personagem, skin, transformação e inimigo segue o estilo de arte do Naruto do jogo (proporção, cabeça, contorno, saturação);
crianças do tamanho do Naruto, adultos maiores.
Em `data/roster.json`, "personagens" tem só quem já tem ficha (`data/characters/<id>.json`); o resto está em "planejados" até ganhar ficha e arte.
Preços e condições "propostas" podem mudar; os demais desafios estão em `data/desafios.json`.

## 6. Missões
| # | id | Nome | Chefe | Estado |
|---|---|---|---|---|
| 1 | `campo_treinamento` | Campo de Treinamento | — (bonecos e renegados) | dados prontos, sem arte |
| 2 | `floresta_konoha_noite` | Floresta de Konoha | Mizuki | dados prontos, sem arte |
| 3 | `estrada_ondas` | Estrada para as Ondas | Irmãos Demônio | dados prontos, sem arte |
| 4 | `lago_nevoa` | Lago da Névoa | Zabuza | dados prontos, sem arte |
| 5 | `ponte_naruto` | A Grande Ponte | Haku | dados prontos, sem arte |
| 6 | `floresta_da_morte` | Floresta da Morte (Parte I, 6 trechos) | Orochimaru; Equipe do Som; trio da Chuva | só dados (versão de 1 parte); planta em `assets/stages/floresta_da_morte/PLANTA.md` |
| 7 | `arena_torre` | Arena da Torre (Exame Parte II, trecho 1) | Dosu (provisório) | só dados |
| 8 | `arena_chunin` | Arena do Exame Chūnin (trecho 2) | Gaara | só dados |
| 9 | `telhados_konoha` | Invasão de Konoha (trecho 3) | Ninjas do Som / Kabuto | só dados |
| 10 | `floresta_gaara` | Floresta da Perseguição (trecho 4) | Gaara (humano, parcial, Shukaku) | só dados |
| fora do índice | `tanzaku`, `vale_do_fim` | futuro (`data/stages/_futuro/`) | Kabuto; Sasuke (selo 2) | guardadas |
| extra | `academia` | Pátio da Academia | — | secreta, liberada por desafio |

## 7. Inimigos comuns
Boneco de treino, Ninja renegado, Ninja da Névoa; depois: Ninja do Som, Ninja da Chuva, lobos, cobras, marionetes.

## 8. O que falta decidir (v0.2)
- Como liberar Dosu, Zaku, Kin, Kabuto, Orochimaru, Jiraiya e Gōzu/Meizu, e as recompensas da Floresta da Morte (proposta em ECONOMIA.md).
- Kakashi: o design diz "Shippuden", a arte aprovada é a clássica (PLANO_v0.2 B4).
- Valores de vida, dano, custo e recarga do DESIGN_v0.2 são ponto de partida configurável.
- Tamanho final dos sprites (proposta 128×128, ver CLAUDE.md §5) — decidido no 1º teste da Frente 1.
- Música (gerada no PixelLab `create_music` ou trilha livre de direitos).
- Multijogador local (2 jogadores no mesmo teclado/controle) entra quando o combate estiver estável.
