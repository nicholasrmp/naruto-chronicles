# Revisão dos inimigos e chefes das 5 primeiras fases — 1ª passada (2026-12-03)

Régua: `docs/rubrica_personagens.md` (dois juízes cegos por pacote, vale a nota mais baixa; meta 9 em cada requisito e nenhuma animação abaixo de 8).
**Nenhum personagem atingiu a meta nesta passada.** As notas abaixo são a média do pacote do juiz mais severo em cada requisito.

| Personagem | Constância | Quadros e fluidez | Anatomia e acabamento | Beleza | Profissionalismo | Pior animação |
|---|---|---|---|---|---|---|
| `ninja_renegado` (2 pacotes) | 7,75 | 7,4 | 7,0 | 7,2 | 7,3 | `ataque1` antiga (anatomia 5) — trocada depois, sem nova nota |
| `ninja_nevoa` | 6,4 | 7,4 | 6,5 | 7,2 | 6,9 | `defesa`, `dano`, `caido` (6) |
| `boneco_treino` | 7,6 | 7,8 | 7,4 | 8,1 | 7,6 | `dano` (6) — refeito depois, sem nova nota |
| `mizuki` | 7,3 | 7,6 | 7,2 | 7,3 | 7,2 | `ataque1`, `jutsu`, `caido` (6) |
| `irmao_demonio` (Gozu) | 8,0 | 8,0 | 7,9 | 7,7 | 7,7 | `ataque2` (6), `levantando` (6) |
| `irmao_demonio_meizu` | 7,5 | 7,6 | 7,6 | 7,5 | 7,5 | `caido`, `levantando`, `pouso` (5,5–6) |
| `zabuza` | 7,5 | 7,3 | 7,5 | 7,6 | 7,3 | `andar`, `ataque3`, `defesa`, `pulo` (6) no juiz A; o juiz B deu 8,0–8,4 |
| `haku` | 6,95 | 7,4 | 6,8 | 7,05 | 6,9 | `caido` (5,5), `ataque1` e `jutsu` (6) |

Notas dos dois juízes (C/F/A/B/P): renegado movimento 7,8/7,4/7,6/8,0/7,4 e 7,8/7,8/7,0/7,8/7,4; renegado golpes 7,75/8,0/7,0/7,17/7,33 e
8,2/7,7/7,5/7,7/7,3; névoa 6,4/7,4/6,5/7,2/6,9 e 7,45/7,7/7,2/7,5/7,45; boneco 7,6/8,0/7,6/8,1/7,8 e 7,6/7,8/7,4/8,2/7,6;
Mizuki 7,6/7,6/7,2/7,6/7,3 e 7,3/7,8/7,3/7,3/7,2; Gozu 8,0/8,0/7,9/7,7/7,7 e 8,1/8,1/7,9/7,9/7,8; Meizu 7,6/7,6/7,6/7,5/7,5 e
7,5/8,1/7,8/8,0/7,9; Zabuza 7,5/7,3/7,5/7,6/7,3 e 8,4/8,3/8,0/8,2/7,9; Haku 6,95/7,4/6,8/7,05/6,9 e 7,6/7,8/7,5/7,7/7,6.

## Corrigido DEPOIS das notas (sem geração; não foi reavaliado)
- Restos do gerador: vermelho de impacto filtrado em renegado, névoa, Gozu, Meizu e Zabuza (`semCor` no `_quadro` do mapa); quadros com poeira
  trocados no Mizuki (`ataque1`, `jutsu`, `caido`) e no Gozu (`levantando`); bola preta apagada no `ataque3` do Zabuza.
- `ninja_renegado`: `ataque1` nova (1 geração, corpo ereto, com quadro de recolhimento; a antiga está em `_antigo/2026-12-03_primeira_passada/`),
  `andar` com a linha do pé por quadro, `pouso` agachado, `pulo` sem os quadros repetidos.
- `boneco_treino`: todas as tiras refeitas por rotação rígida do desenho parado (`tools/personagens/montar_boneco.py`); as feitas com os
  quadros do gerador (poste entortando) estão em `_antigo/2026-12-03_quadros_do_gerador/`.

## O que falta para a nota 9 (pede geração nova; defeitos que os dois juízes repetiram)
1. **Golpe de braço estendido vira o tronco de costas** (mesma lição do Naruto): `ataque1` do névoa e do Haku, `jutsu` do Haku e do Mizuki,
   `ataque2` do Gozu (manopla solta acima da cabeça e dois chifres) e do Zabuza. Refazer com quadro final próprio (pose de contato desenhada antes).
2. **Queda e levantar** (`caido`, `ko`, `levantando`): pernas e braços embolados no ar, arma sumindo (manopla do Meizu, shuriken do Mizuki), salto de
   pose entre o voo e o deitado. Pede uma ponte (quadro inicial = último do voo, final = deitado) por personagem.
3. **Quadros repetidos no contato**: quase todos os golpes seguram dois quadros iguais. Trocar por poses distintas (ponte de 4 quadros).
4. **Guarda**: arma pouco legível no renegado e no névoa (kunai escura sobre roupa escura), pé de trás aberto para trás no névoa, máscara do Haku
   perdendo a onda vermelha nas animações (só a base foi pintada à mão), bandana do Zabuza sem placa.
5. **`andar`**: pernas se cruzando num bloco em 1 ou 2 quadros em quase todos; tronco parado.
6. **`pouso`/`pulo`**: pouso que não agacha (Gozu, Meizu), Zabuza encolhido de frente no pulo.
Estimativa para uma 2ª passada nesses seis pontos: 6 a 9 gerações por personagem (cerca de 55 no total), sem garantia de 9: no Naruto, 60 gerações de
retoque levaram os pacotes de ~7,5 para 7,4–8,7.

## Gasto no PixelLab nesta passada
95 gerações (estimativa aprovada: ~115): 16 conversões (8 folhas, 3 tentativas de estilo do renegado, 3 perfis isolados descartados, 2 retratos),
8 guardas e 71 animações.

# 2ª passada (2026-12-03, noite) — meta baixada pelo usuário para **8** em cada requisito

18 animações regeradas (quedas, levantar, golpes que viravam de costas, defesas, andar e pulo do Zabuza), quadros repetidos fundidos
(`enxugar_mapa.py`), pé da defesa do névoa redesenhado, restos vermelhos filtrados. Nota mantida = a do juiz mais severo em cada requisito
(média do pacote, C/F/A/B/P):

| Personagem | Constância | Fluidez | Anatomia | Beleza | Profissionalismo | Abaixo de 8 |
|---|---|---|---|---|---|---|
| `ninja_renegado` | 8,0 | 7,9 | 7,5 | 7,9 | 7,8 | `defesa`, `dano`, `ataque1`, `levantando` q3-4, `pulo` |
| `ninja_nevoa` | 8,0 | 7,6 | 7,5 | 7,6 | 7,4 | `ataque1` (bainha longa), `ataque2` (chute baixo), `dano`, `levantando` |
| `boneco_treino` | 7,6 | 8,0 | 7,6 | 8,3 | 8,0 | rotação entortava pino e base → refeito depois (3ª rodada) |
| `mizuki` | 7,5 | 7,9 | 7,2 | 7,6 | 7,6 | refeito depois (Fūma de 4 pontas, pedido do usuário) → 3ª rodada |
| Gozu | 7,9 | 7,55 | 7,9 | 7,9 | 7,7 | `ataque2` (ficha dizia "ascendente"; corrigida depois para "descendente") |
| Meizu | 8,3 | 7,8 | 8,0 | 8,1 | 7,9 | `dano` (2 quadros iguais), `pouso` (não agacha), `caido` q2-4 |
| `zabuza` | 7,6 | 7,65 | 7,65 | 7,8 | 7,6 | `ataque1`/`ataque2` (tronco de costas), `pouso` em pé |
| `haku` | 7,3 | 7,5 | 6,8 | 7,3 | 7,1 | `ataque1`/`jutsu` de costas, `andar` (pernas emboladas), `levantando` |

Ganho médio sobre a 1ª passada: +0,4 a +0,8 por requisito. Defeito que resiste aos prompts: o gerador vira o tronco de costas quando o braço estica
(Zabuza, Haku, névoa); dizer "same body angle as the starting pose, never shows his back" ajudou no Mizuki e no renegado, não nos outros.
Mizuki (pedido do usuário): **a shuriken Fūma é de 4 pontas, em X como uma estrela**; guarda pintada à mão com duas lâminas atrás do ombro e
todas as animações regeradas a partir dela (10 gerações); o projétil `fx:fuuma` já era de 4 lâminas.
Boneco: tiras refeitas sem rotação por pixel (`montar_boneco.py`: cisalhamento até 20°, giro exato de 90°, Scale2x×3 nos ângulos intermediários).
Gasto desta passada: 18 + 10 (Mizuki) + 1 (levantar do Mizuki) = 29 gerações; total do trabalho dos inimigos: 124.

## 3ª rodada (Mizuki com Fūma de 4 pontas; boneco rígido) — 2026-12-03, noite
- **Mizuki** (todas as animações regeradas da guarda com a Fūma em X): 7,46 / 7,67 / 7,33 / 7,71 / 7,29 (juiz mais severo). Ainda abaixo de 8.
  Pesam: `ataque1` (a estrela aparece inteira e de frente no meio do soco; sem antecipação real), `jutsu` q3 (tronco de costas depois de soltar a Fūma),
  quadros repetidos no `pulo`, mãos e rostos sem volume em `defesa`/`dano`/`ko`. O pedido do usuário (4 pontas, em X, com argola na mão) está atendido
  em todas as tiras e no projétil.
- **Boneco**: a versão julgada (cisalhamento) teve 7,6 / 8,0 / 6,8 / 7,8 / 7,7 — o cisalhamento lia como dobra em degraus. Refeito DEPOIS, sem nova nota:
  giro Scale2x em todos os ângulos, pivô fixo (quadro 224×128), roxo filtrado e pino de cima redesenhado reto (`montar_boneco.py`, `endireitar_pino`).

## 4ª rodada — quadro de acerto montado à mão (2026-12-03, madrugada)
Os golpes de braço estendido passaram a ter o quadro de contato montado a partir da guarda (tronco da guarda + braço/arma colado de um quadro
gerado; `tools/personagens/compor_quadro.py`, receitas em `tools/personagens/receitas/`), mais um quadro intermediário (braço encurtado) para
armar e recolher: Mizuki `ataque1` e `jutsu` (lançamento sem a Fūma nas costas), Zabuza `ataque1` (corte horizontal) e `ataque2` (espada erguida),
Haku `ataque1` e `jutsu`, névoa `ataque1`. `pouso` do Zabuza e do Meizu trocado por quadro agachado. Gasto: **1 geração** (uma ponte do Mizuki;
os quadros do meio do gerador vieram com rastro azul e foram trocados por intermediários feitos à mão).

Notas (juiz mais severo, média do pacote C/F/A/B/P; tiras antigas em `_antigo/2026-12-03_antes_acerto_a_mao/`):

| Personagem | Juiz A | Juiz B | Mantida | Abaixo de 8 (o que pesou) |
|---|---|---|---|---|
| `zabuza` | 8,2 / 7,9 / 8,0 / 8,2 / 8,0 | 8,15 / 8,15 / 8,0 / 8,0 / 8,0 | 8,15 / 7,9 / 8,0 / 8,0 / 8,0 | `ataque3` (6–7), `ataque1`/`ataque2` q2 (cabelo solto atrás da cabeça, borda reta das costas), `pouso` (trocado depois), `pulo` q0=q2 |
| `irmao_demonio_meizu` | 8,7 / 8,6 / 8,4 / 8,5 / 8,6 | 8,3 / 8,4 / 8,2 / 8,0 / 8,1 | 8,3 / 8,4 / 8,2 / 8,0 / 8,1 | `ataque1` q0-1 de frente, `ataque2` q0-1 (manopla solta acima da cabeça), `levantando` q3, `pulo` q2-3 (capa inteira), `pouso` (trocado depois) |
| `boneco_treino` | 8,4 / 8,5 / 8,1 / 8,5 / 8,5 | 8,2 / 8,5 / 8,2 / 8,6 / 8,4 | 8,2 / 8,5 / 8,1 / 8,5 / 8,4 | `dano` e `levantando` (giro de ângulo pequeno quebrava anéis) → refeitos depois (ver abaixo) |
| `ninja_nevoa` | 7,95 / 7,86 / 7,36 / 7,64 / 7,5 | 7,8 / 8,0 / 7,7 / 7,8 / 7,7 | 7,8 / 7,86 / 7,36 / 7,64 / 7,5 | `dano` (ALTA: olha para a esquerda), `caido` q0 (risco vermelho), `ataque2`, `levantando` q3, `pulo` |
| `haku` | 7,9 / 7,6 / 7,4 / 7,8 / 7,4 | 7,6 / 7,4 / 7,4 / 7,6 / 7,4 | 7,6 / 7,4 / 7,4 / 7,6 / 7,4 | `jutsu` (ALTA: agulhas ficavam na mão de trás → corrigido depois), `andar`, `defesa`, `ataque2`/`ataque3`, `levantando` |
| `mizuki` | 7,2 / 7,8 / 7,1 / 7,0 / 7,2 | 7,4 / 7,9 / 7,6 / 7,6 / 7,3 | 7,2 / 7,8 / 7,1 / 7,0 / 7,2 | `ataque1` q0 (antecipação de frente → trocada pela guarda depois), `jutsu` q1-2 (faíscas e peito de frente), risco marrom no ombro em quase tudo, espiral da manga variando, `pulo` q1=q2, mãos da defesa e das quedas |

Os golpes refeitos subiram: `ataque1` do Haku e da névoa e o `ataque1` do Zabuza já tiraram 8 de um dos juízes. O que segura a meta agora são
animações que não foram mexidas nesta rodada (quedas, `pulo`, `andar`, `dano` da névoa, `ataque3` do Zabuza) e peças do desenho base
(risco marrom do Mizuki, cabelo do Zabuza no contato).
Corrigido DEPOIS das notas, sem nova nota: `pouso` do Zabuza (guarda agachada, coxas encurtadas 7 px) e do Meizu (`levantando2` q6, um joelho
no chão); mão de trás do Haku vazia no lançamento; `ataque1` do Mizuki começa da guarda; boneco: `dano` virou tremor sem giro e o `levantando`
perdeu os ângulos de 10° e −3° (`montar_boneco.py`).

**Boneco reavaliado depois do conserto (juízes C e D):** C 9,0 / 8,4 / 8,5 / 8,4 / 8,4 e D 9,0 / 8,9 / 8,9 / 9,0 / 8,9, **nenhuma animação abaixo de 8 →
`boneco_treino` ATINGE A META 8** (mantida 9,0 / 8,4 / 8,5 / 8,4 / 8,4). Para 9: limpar o serrilhado do giro em `caido`/`levantando` e dar mola ao levantar.

## Situação final da sessão
Só o `boneco_treino` atingiu a meta 8 (4ª rodada). Os outros não têm nota mantida ≥ 8 em todos os requisitos. Mais perto: Meizu (7,8–8,3), Gozu (7,55–7,9, com a ficha do `ataque2` corrigida
depois da nota) e renegado (7,5–8,0). Mais longe: Haku (6,8–7,5). O defeito que nenhum prompt resolveu é o tronco virando de costas quando o braço
estica (Zabuza, Haku, Mizuki, névoa). Caminho que sobra para 8: quadro de contato desenhado/retocado à mão (ou `inpaint` a partir da guarda) e
ponte de 4 quadros guarda → contato → guarda, ~3 gerações por golpe (≈ 10 golpes ≈ 30 gerações), mais retoque manual de mãos e rostos.
Gasto total do trabalho dos inimigos: 124 gerações.

# 2026-12-04 — inimigos comuns (rodadas 6 a 12)
Média do pacote por juiz (C/F/A/B/P); "abaixo de 8" = animações que ainda seguram a meta.

| Personagem | Melhor rodada | Juiz A | Juiz B | Abaixo de 8 (último pacote) |
|---|---|---|---|---|
| `ninja_nevoa` | 8ª | 8,6 / 8,5 / 8,3 / 8,4 / 8,2 (nada abaixo de 8) | 8,4 / 8,2 / 8,1 / 8,2 / 8,1 (`ataque1` F 7) | 10ª: `andar`, `ataque2`, `levantando`, `pulo` (rosto/máscara do gerador) |
| `ninja_renegado` | 10ª | 8,5 / 8,2 / 8,1 / 8,2 / 8,0 | 7,95 / 7,9 / 7,8 / 7,95 / 7,8 | `ataque1` (antecipação fraca), `dano` (manchas no peito, pés colados), `defesa`, `pulo` |
| `capanga_gato` (novo) | 12ª | 8,5 / 8,4 / 7,9 / 8,1 / 8,0 | 8,05 / 8,2 / 7,6 / 8,2 / 8,0 | `ataque1` (lâmina cortada na borda → quadro alargado depois), `ataque2` de frente, `dano` |
| `bandido_porrete` (novo) | 12ª | 8,2 / 7,7 / 7,6 / 7,7 / 7,7 | 8,1 / 7,7 / 7,5 / 7,6 / 7,5 | `andar`, restos no `ataque1` e no `caido`, rosto deitado ilegível, `dano` fraco |

Os juízes variam até ±0,4 entre rodadas no mesmo material. O que sobra é quase todo defeito do gerador (rosto/máscara mudando, mãos com franja cinza,
pernas emboladas, ruído azulado na pele): pede animação regerada por golpe (≈1 geração cada) e mais 1–2 rodadas por personagem.
