# Plano das fases (parte clássica) — definido com o usuário em 2026-12-14

18 fases até o fim do Naruto clássico, **sem os arcos que só existem no anime** (eles podem virar missões bônus depois).
Mapas (arte em camadas, `data/stages/<id>.json`, `src/stages/`): **Frente 5 — Mapas das fases** (desde 2026-12-14; antes era a Frente 2).

## Saga 1 — Genin e País das Ondas
| # | Fase | id | Chefe | Arte |
|---|---|---|---|---|
| 1 | Campo de Treinamento (aquecimento: bonecos e renegados) | `campo_treinamento` | — | estilo novo (NTSD) |
| 2 | Floresta de Konoha | `floresta_konoha_noite` | Mizuki | estilo novo (NTSD) |
| 3 | Estrada para as Ondas | `estrada_ondas` | Irmãos Demônio (Gōzu e Meizu) | estilo novo (NTSD) |
| 4 | Lago da Névoa | `lago_nevoa` | Zabuza | estilo novo (NTSD) |
| 5 | A Grande Ponte | `ponte_naruto` | Haku e Zabuza | antiga |

## Saga 2 — Exame Chūnin e invasão
| # | Fase | id | Chefe | Arte |
|---|---|---|---|---|
| 6 | Floresta da Morte | `floresta_da_morte` | Orochimaru | antiga |
| 7 | Arena da Torre (eliminatórias) | `arena_torre` | Dosu (provisório) | **arte nova (Frente 5, 14/12) — aguarda o usuário na página das fases** |
| 8 | Arena do Exame (final) | `arena_chunin` | Gaara | **arte nova (Frente 5, 14/12) — aguarda o usuário na página das fases** |
| 9 | Invasão de Konoha | `telhados_konoha` | Equipe do Som e Kabuto | arte nova (14/12), aprovada pelos 2 juízes na rodada 2; aguardando o usuário |
| 10 | Floresta da Perseguição | `floresta_gaara` | Gaara e Shukaku | arte nova (17/12), aprovada pelos 2 juízes na rodada 2 (consertos finais aplicados); aguardando o usuário |

## Saga 3 — Busca pela Tsunade
| # | Fase | id (proposto) | Chefe | Arte |
|---|---|---|---|---|
| 11 | Margem do rio de Konoha | `margem_rio` | Kisame | nova |
| 12 | Cidade-pousada | `cidade_pousada` | Itachi | nova |
| 13 | Cidade do castelo de Tanzaku | `tanzaku` | Kabuto | nova (há um rascunho em `data/stages/_futuro/tanzaku.json`) |
| 14 | Planície das invocações | `planicie_invocacoes` | Orochimaru | nova |

## Saga 4 — Resgate do Sasuke
| # | Fase | id (proposto) | Chefe | Arte |
|---|---|---|---|---|
| 15 | Mata da Barreira | `mata_barreira` | Jirōbō e Kidōmaru | nova |
| 16 | Desfiladeiro | `desfiladeiro` | Sakon e Tayuya | nova |
| 17 | Campo de Ossos | `campo_ossos` | Kimimaro | nova |
| 18 | Vale do Fim | `vale_do_fim` | Sasuke | nova (há um rascunho em `data/stages/_futuro/vale_do_fim.json`) |

### Regra das fases 15 a 18 (pedido do usuário)
Todo chefe, ao chegar a **30% da vida**, se transforma e **volta com a vida cheia**. Uma vez por luta.
- Código do gatilho: Frente 4 (combate). Arte da forma transformada: Frente 1 (personagens). A Frente 5 só faz a fase.
- Efeito no ritmo: cada um desses chefes vale 170% de uma barra de vida (pesar isso no tempo par e nas ondas).

## Dependências de personagem (2026-12-14)
Ainda **não existem sprites** de: Kisame (fase 11), Jirōbō e Kidōmaru (15), Sakon e Tayuya (16), Kimimaro (17).
Até a Frente 1 fazer esses personagens, a fase fica jogável com um chefe substituto marcado em `_chefePlanejado`.
