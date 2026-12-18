# Economia — Ryō, ranks e preços (Frente 3)

Atualizado em 2026-12-02. Regras vêm do GDD §4; números das recompensas vêm de `data/stages/*.json`.

## Fórmula
`Ryō da missão = round(recompensa.ryo × multiplicador do rank) + (bonusPrimeiraVez, só na 1ª vitória)`.
Multiplicadores: S ×2, A ×1,5, B ×1,2, C ×1. Rank (4 pontos): dano recebido 0 = 2 pts, < 30% da vida = 1 pt; tempo ≤ tempoPar = 1 pt; combo ≥ 10 = 1 pt. S=4, A=3, B=2, C<2.

## Ryō por missão (reais)
| Fase | base | 1ª vez | C | B | A | S | 1ª vez em B |
|---|---|---|---|---|---|---|---|
| campo_treinamento | 120 | +200 | 120 | 144 | 180 | 240 | 344 |
| floresta_konoha_noite | 200 | +300 | 200 | 240 | 300 | 400 | 540 |
| estrada_ondas | 260 | +300 | 260 | 312 | 390 | 520 | 612 |
| lago_nevoa | 320 | +400 | 320 | 384 | 480 | 640 | 784 |
| ponte_naruto | 400 | +500 | 400 | 480 | 600 | 800 | 980 |

Primeira passada nas 5 fases em rank B: 3.260 Ryō (acumulado: 344, 884, 1.496, 2.280, 3.260). Repetição em B das fases 3–5: média 312/missão (A: 390, S: 520).

## Simulação
Script de conta (descartável): jogador faz as 5 fases em ordem (1ª vez) e depois repete em ciclo as fases 3, 4, 5, comprando assim que tem Ryō. Perfis (ciclo de ranks): médio B,A,B,B,A; bom A,S,A,A,S; fraco C,B,C,B,C. Não inclui Ryō de desafios (só acelera).

Missão (nº jogada) em que cada ninja é comprado:
| Preços (Kakashi/Zabuza) | médio | bom | fraco |
|---|---|---|---|
| 2.500 / 4.000 (GDD antigo) | 5 / 13 | 4 / 10 | 5 / 15 |
| 1.500 / 3.500 | 3 / 9 | 3 / 8 | 4 / 11 |
| 1.000 / 2.400 | 3 / 5 | 2 / 5 | 3 / 7 |
| **1.200 / 2.800 (adotado)** | **3 / 7** | **3 / 6** | **3 / 8** |

Com os adotados, o médio compra Kakashi na 3ª missão e Zabuza 4 missões depois (meta: 3–5); o bom, 3 depois; o fraco, 5. Os desafios de Ryō (ver abaixo) encurtam isso em 1–2 missões.

## Preços finais
| Ninja | Como | Preço |
|---|---|---|
| Kakashi | Loja | 1.200 Ryō (era 2.500) |
| Zabuza | Loja | 2.800 Ryō (era 4.000) |
| Rock Lee / Haku / Gaara / Itachi | desafio | — |

## Desafios de Ryō (único pagamento cada)
intocavel 600 (vencer sem dano), aula_do_iruka 300, recruta_konoha 300 (3 missões), veterano_missoes 600 (5 missões), relampago_treino 250 (secreto, campo em ≤ 60 s), combo_20 300 (secreto), punhos_de_aco 350 (rank A sem jutsu), mestre_dos_ranks 1.200 (rank A em todas). Soma: 3.900 Ryō extras. Gaara passou de 300 para 150 inimigos (cada fase tem ~8–12 inimigos; 300 pediam ~30 missões).

## Ajustes sugeridos às outras frentes (não aplicados)
- Frente 2: as recompensas atuais já fecham a conta; se entrarem as fases 6–10 (Floresta da Morte etc.), usar base ≈ 450–700 e bônus de 1ª vez ≈ 500–800, senão a Loja fica barata demais.
- GDD §5 ainda diz 2.500/4.000 e 300 inimigos: atualizar para 1.200/2.800 e 150.
- Quando novos ninjas entrarem na Loja, preço sugerido ≈ 3.000–5.000 (depois da 5ª missão a renda sobe para ~390/missão em A).

## Liberação do elenco de 25 e recompensas da Floresta da Morte (2026-12-04, **APROVADA pelo usuário em 2026-12-04**)
Hoje liberados por Ryō/desafio: Kakashi, Lee, Gaara, Haku, Zabuza, Mizuki, Itachi (e os preços do GDD §5 para os genins quando ganharem ficha).
Os ninjas novos entram assim (preços iniciais, ajustáveis no `roster.json` da Frente 1):
| Ninja | Como liberar (proposta) |
|---|---|
| Dosu, Zaku, Kin | **Loja** depois de vencer a Floresta da Morte pela 1ª vez: 1.400 / 1.400 / 1.200 Ryō. Rank S na Floresta libera os três de graça. |
| Orochimaru | Desafio: **rank S na Floresta da Morte** (já proposto no GDD). |
| Gōzu e Meizu (uma vaga) | Desafio: Estrada das Ondas **sem levar dano** (já proposto no GDD). |
| Kabuto | **Loja** 2.200 Ryō depois da Arena da Torre (Exame Parte II). |
| Jiraiya | Desafio: **rank S na Invasão de Konoha** (a proposta antiga usava Tanzaku, que saiu do índice). |
| Neji, Shino, Kiba, Hinata, Shikamaru, Chōji, Kankurō | Loja pelos preços do GDD §5 (900 a 2.000), assim que cada um ganhar ficha. |
Recompensas da Floresta da Morte: Ryō por missão = 500 × rank + 600 na 1ª vez (já no JSON da fase). Extras propostos: desafio **"Sobrevivente"** (vencer a Floresta sem cair: +500 Ryō)
e **"Equipe do Som no chão"** (derrotar Dosu, Zaku e Kin com combo de 10+: +300 Ryō). Estimativa: o 1º ninja novo fica ao alcance em 2 a 3 missões depois da Floresta, como a meta do §Ritmo.
Ainda não está ligado: cada entrada vai para `data/roster.json` (`desbloqueio`, Frente 1) quando a ficha do ninja existir; os desafios "Sobrevivente" e "Equipe do Som no chão" entram em `data/desafios.json` (Frente 3) quando a Floresta da Morte for jogável.
