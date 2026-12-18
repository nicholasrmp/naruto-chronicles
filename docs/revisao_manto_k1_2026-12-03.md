# Revisão do Manto da Raposa (k1, visual "casca2") — 2026-12-03

13 tiras em `assets/characters/naruto/_referencia/k1/k1_<anim>_casca2.png` (+ `k1_casca2_todos.gif` com tudo junto).
Geradas com skeleton-v3 a partir de `tools/personagens/vestir_base/naruto_k1_casca2_base.png` (36,1 gerações, aprovadas pelo usuário).
Dois revisores (agentes, somente leitura), régua `docs/rubrica_personagens.md`, meta 8.

## Notas (menor nota de cada requisito)
| Revisor | Requisito | Menor | Onde |
|---|---|---|---|
| Constância/acabamento | paleta, proporção, roupa | 7–9 | tudo bate com o parado; laranja do correr levemente diferente (corrigido) |
| | orelhas+cauda | 5 | rugido 2–4 (orelhas deitadas) |
| | limpeza | 5 | corrida_ataque 3, explosao 4, furia 0/1/5 |
| | anatomia | 6 | explosao, furia (mão borrada/duplicada) |
| Quadros/fluidez/beleza | quadros | 5 | rasengan (quadros 1–4 quase iguais) |
| | fluidez | 5 | andar (pernas paradas nos quadros 1–4), rasengan |
| | beleza | 6 | rasengan |
| | profissionalismo | 6 | andar, rasengan |

Tecnicamente limpo em todas: 160×128, 0 semitransparente, nada na borda, pés em y=123/124 nos quadros de chão.
Melhores: corrida_ataque, explosao_chakra, furia_raposa, rugido (~7–8).

## Corrigido por script (sem gerar)
- Fagulhas soltas: no máximo 3 bolhas (≥4 px) por quadro; as demais ilhas apagadas (antes até 13 piscando).
- Resto cinza na mão do rasengan 1 e 5 e mancha cinza da corrida_ataque 3 → vermelho do chakra (a placa da bandana foi protegida).
- Laranja (232,108,45) do correr → laranja do parado (238,107,37).
- Antes do retoque: `k1/_antigo/k1_<anim>_casca2_antes_retoque.png`. Script: scratchpad da sessão `scripts/retoque_casca2.py`.

## Precisa gerar de novo (3 gerações cada; aguardando o usuário)
1. **rasengan** inteiro: preparo real (corpo recua, mão forma a esfera) e contato nítido.
2. **andar**: ciclo de pernas contato/passagem/contato (hoje desliza).
3. **explosao_chakra**: quadro 4 com braço amarronzado e borrado.
4. **rugido**: orelhas em pé nos quadros 2–4 ("ears standing up").
5. **ataque1, ataque2, ataque3**: garras abertas em vez de punho (decidir se vale; punho é aceitável em jogo).
Também sugerido: cauda trocando de forma entre quadros (parado, andar, rasengan); um quadro a mais em corrida_ataque (decolagem) e aereo (impacto).
No jogo (sem arte): correr q5 ≈ q0 (tirar do laço); ataque1 q3→q4 e garra_chakra q2→q3 quase repetidos (encurtar).


## 2ª rodada (depois de refazer 7 tiras, 27,1 gerações)
Refeitas: rasengan (9 quadros, preparo novo), andar (trote), explosao_chakra (5), rugido (orelhas em pé), ataque1 (4), ataque2, ataque3 (garras).
Dois juízes CEGOS (tiras anônimas x01–x13, só a régua) + os dois revisores. Nota mantida = a menor dos dois juízes.

| Anim | id cego | Constância | Fluidez | Anatomia | Beleza | Profissionalismo |
|---|---|---|---|---|---|---|
| aereo | x01 | 7 | 7 | 7 | 6 | 6 |
| corrida_ataque | x02 | 7 | 7 | 6 | 6 | 6 |
| correr | x03 | 7 | 7 | 8 | 7 | 7 |
| furia_raposa | x04 | 7 | 6 | 5 | 5 | 5 |
| rugido | x05 | 7 | 8 | 7 | 7 | 7 |
| ataque3 | x06 | 7 | 7 | 5 | 6 | 5 |
| rasengan | x07 | 7 | 6 | 5 | 6 | 5 |
| explosao_chakra | x08 | 7 | 6 | 7 | 6 | 6 |
| ataque1 | x09 | 7 | 8 | 7 | 7 | 7 |
| ataque2 | x10 | 7 | 7 | 5 | 6 | 5 |
| parado | x11 | 8 | 6 | 7 | 7 | 6 |
| andar | x12 | 7 | 7 | 7 | 7 | 7 |
| garra_chakra | x13 | 7 | 7 | 5 | 6 | 5 |

Revisores: constância/acabamento "aprovado com ajustes" (menor 6, fúria anatomia); quadros/fluidez "reprovado" (menor 6: parado e explosão em quadros, parado e fúria em fluidez).
Subiram em relação à 1ª rodada: rasengan (5→6/7), andar (fluidez 5→7), rugido (orelhas 5→7–8). Ninguém chegou a 8 em tudo.

Os quatro concordam em três causas:
1. **A cauda muda de forma inteira a cada quadro** (sobreposição 0,01–0,35): o skeleton-v3 redesenha a cauda livremente. Pior na guarda.
2. **Braços/mãos de golpe translúcidos e marrons ("fantasmas")**: fúria (4 de 8 quadros), ataque3, rasengan q4–q5, ataque2 q0/q4, garra.
3. **Mão ou cauda cortada reta na borda da tela de 128 px** em que o PixelLab gera (aereo, fúria, ataque3, explosão, garra).
Também: orelhas da guarda (largas, deitadas) diferentes das dos golpes (finas, em pé); explosão lê como soco, não como estouro.

Feito sem gerar: tempo da Explosão de Chakra (inicio 16→24, recuperacao 16→8): o acerto cai no quadro do braço à frente.
Caminho proposto para chegar a 8: gerar numa tela mais larga (192×128) para nada ser cortado; prender a cauda com um esqueleto próprio
(estimate_custom_skeleton com juntas da cauda) para ela ondular em vez de trocar de forma; refazer fúria, ataque2, ataque3, rasengan, garra,
explosão (pose de estouro) e a guarda com orelhas iguais às dos golpes.


## 3ª e 4ª rodadas (tela 192, cauda desenhada pelo jogo, limpeza por script) — 2026-12-03
- 3ª rodada: 8 tiras regeradas em tela 192×128 (24,1 ger.): parado, fúria, ataque2, ataque3, rasengan, garra, explosão (pose de estouro), aéreo.
- Cauda: tirada de todas as tiras (`tools/personagens/aplicar_cauda_k1.py`) e desenhada pelo jogo (`k1_cauda.png`, `cauda_k1.py desenhar`,
  `Lutador.desenharCauda`), presa no quadril por âncoras. Resolveu "a cauda troca de forma" (todos os avaliadores).
- Limpeza por script: fagulhas soltas, laranja igualado ao da guarda, efeito embutido fora do corpo (`limpar_efeito_k1.py`), fiapos.
- Tempos (JSON): Fúria 6/28/2 com 4 acertos a cada 9 tiques (caem nos 4 quadros de braço estendido, ~75 ms por quadro);
  Explosão 14/12/14 com quadro agachado antes de voltar à guarda; Rugido volta pelo quadro agachado; Rasengan sem o quadro borrado (q4); guarda sem o quadro repetido.
- Notas da 4ª rodada (menor dos dois juízes cegos; constância / fluidez / anatomia / beleza / profissionalismo), ANTES dos ajustes de tempo acima:

| Anim | Const. | Fluidez | Anat. | Beleza | Prof. |
|---|---|---|---|---|---|
| aereo | 7 | 7 | 5 | 6 | 5 |
| andar | 7 | 7 | 7 | 7 | 7 |
| ataque1 | 8 | 8 | 7 | 7 | 7 |
| ataque2 | 7 | 6 | 6 | 6 | 6 |
| ataque3 | 7 | 8 | 6 | 7 | 7 |
| correr | 7 | 8 | 6 | 7 | 6 |
| corrida_ataque | 7 | 8 | 6 | 7 | 6 |
| explosao_chakra | 7 | 6 | 7 | 7 | 6 |
| furia_raposa | 8 | 7 | 7 | 7 | 6 |
| garra_chakra | 8 | 8 | 7 | 7 | 7 |
| parado | 8 | 8 | 8 | 7 | 7 |
| rasengan | 7 | 7 | 6 | 7 | 6 |
| rugido | 8 | 8 | 7 | 8 | 7 |

Evolução da menor nota de anatomia/profissionalismo: 1ª/2ª rodada 5 → 4ª rodada 5–8 (guarda e rugido perto de 8 em tudo).
O que ainda segura o 8 (os dois juízes concordam): quadros de passagem gerados como borrão (braço/rosto viram mancha marrom:
ataque2 q1/q3–q5, rasengan q4 (já fora do laço), garra q3/q5, fúria q3/q7, corrida q4, aéreo q2–q3), uma perna sumindo nos saltos
(ataque3 q3–q4, corrida q3–q4, correr), restos de efeito no aéreo q5–q6, e o tranco de saída da explosão (corrigido no JSON).
Isso é limite do gerador (skeleton-v3 desenha os quadros de passagem borrados); sobe com nova geração desses quadros ou retoque à mão.


## 5ª rodada (6 golpes refeitos só com poses-chave, 21,1 ger.) — 2026-12-04
Refeitos com poses-chave nítidas seguradas (sem quadros de passagem, que o gerador borra): aéreo, ataque2, rasengan, corrida_ataque, ataque3, correr.
Tempos por pose em `segurar` (fps 60) para o contato cair no tique do acerto. Notas (menor dos dois juízes cegos; const./fluidez/anat./beleza/prof.):

| Anim | Const. | Fluidez | Anat. | Beleza | Prof. |
|---|---|---|---|---|---|
| ataque1 | 8 | 8 | 8 | 8 | 8 |
| parado | 9 | 8 | 8 | 8 | 8 |
| andar | 8 | 8 | 7 | 8 | 7 |
| aereo | 8 | 8 | 7 | 7 | 7 |
| ataque3 | 8 | 8 | 7 | 7 | 7 |
| corrida_ataque | 8 | 8 | 7 | 7 | 7 |
| garra_chakra | 8 | 8 | 7 | 7 | 7 |
| rugido | 8 | 8 | 7 | 7 | 7 |
| furia_raposa | 8 | 7 | 7 | 7 | 7 |
| correr | 8 | 7 | 7 | 7 | 7 |
| ataque2 | 7 | 7 | 7 | 7 | 7 |
| explosao_chakra | 7 | 7 | 7 | 7 | 7 |
| rasengan | 7 | 6 | 6 | 7 | 6 |

Evolução da menor nota do conjunto: 1ª rodada 5 → 2ª 5 → 4ª 5 → 5ª 6 (só o rasengan; todos os outros ≥ 7, dois com 8 em tudo).
Depois da 5ª rodada, sem gerar: raiz da cauda afunilada (sem degrau nos saltos), pixels soltos, recuperação da garra 2 (8 tiques),
correr a 11 qps, rasengan sai pelo recuo até a guarda (a "saída seca" que deu 6), pico do rugido ~300 ms, compressão da explosão ~150 ms,
pegada da garra ~180 ms. Teste 124/124. Restam (todos MÉDIA, retoque à mão de 1–2 quadros por animação): rostos borrados (rugido, explosão,
garra q5), mãos sem dedos, pernas de trás emboladas (andar q6–q7, bote q3), disco cinza no peito (ataque2 q3), rajada da fúria repetindo o mesmo braço.
GIF de tudo: `assets/characters/naruto/_referencia/k1/k1_manto_final_todos.gif`.


## 6ª rodada (retoque à mão por script, 11 tiras) — REPROVADA e desfeita (2026-12-04)
Dois agentes retocaram pixel a pixel (sem gerar) rostos, mãos, pernas e manchas. Os dois juízes cegos acharam PIOR que a 5ª rodada:
pernas redesenhadas viraram "tábuas" retas com pé em bloco (aéreo q1, bote q2, ataque3 q1, correr q2: ALTA), mãos viraram "ícones de luva"
com contorno preto grosso, rostos novos ficaram com outro estilo ("máscara", cabeça de frente quadrada na explosão: constância 4–5).
Decisão: as 11 tiras voltaram à versão da 5ª rodada (o retoque reprovado ficou em `assets/characters/naruto/_antigo/k1_<anim>_retoque_mao_reprovado.png`).
Os ajustes de tempo (JSON) e a cauda nova continuam. Teste 124/124.
Lição: retoque por script desenha "por cima" num estilo diferente; para subir de 7 para 8 o caminho é um pixel artista de verdade retocando
(ou a ferramenta do PixelLab de inpaint/edição com referência, que gasta gerações), não remendo programático.
Estado mantido = 5ª rodada: ataque1 e guarda 8 em tudo; demais com menor nota 7; rasengan 6 (antes do ajuste de saída).


## 7ª rodada (transfer_outfit com a guarda como referência em 15 quadros + correr com 6 poses, 53 ger.) — 2026-12-04
transfer_outfit mantém a pose e redesenha no traço da guarda: consertou rostos e mãos (garra q4, explosão q4, rugido q3, ataque2 sem o disco cinza),
mas não mexe em pernas emboladas (é a pose). Notas (menor dos dois juízes cegos; const./fluidez/anat./beleza/prof.):

| Anim | Const. | Fluidez | Anat. | Beleza | Prof. |
|---|---|---|---|---|---|
| parado | 9 | 9 | 8 | 8 | 8 |
| ataque2 | 9 | 8 | 8 | 8 | 8 |
| ataque3 | 8 | 9 | 8 | 8 | 8 |
| aereo | 8 | 8 | 8 | 8 | 7 |
| rasengan | 8 | 8 | 8 | 7 | 7 |
| ataque1, correr, corrida_ataque, furia_raposa, rugido | 8 | 8 | 7 | 7 | 7 |
| explosao_chakra | 7 | 8 | 8 | 7 | 7 |
| garra_chakra | 7 | 8 | 7 | 7 | 7 |
| andar | 8 | 8 | 6 | 6 | 6 |

3 de 13 com 8 em tudo. Depois da rodada, sem gerar: cauda menor (40 px, os dois juízes acharam que dominava a silhueta) e o andar sem o quadro 7
(perna enrolada). Teste 124/124.
O que ainda segura o 8: pernas de trás emboladas (pose: andar q3, correr q2/q4, bote q2, aéreo q1), Rasengan de punho fechado (pede palma aberta),
explosão de frente (pede 3/4), fúria com o mesmo braço/punho, rostos e mãos de alguns quadros (ataque1 q0, garra q1/q4, rugido).


## Caminho grátis (2026-12-04, depois da pesquisa de ferramentas)
- Pesquisa de skills/ferramentas públicas: o mais útil já está no plano — `pixelart_workbench` do PixelLab (grátis para assinante: score, lint,
  repair, copy_region, map_colors). Também: só poses-chave seguradas (já adotado), e rig 2D por partes (PixelOver ou Aseprite+RotSprite, ~US$ 20,
  decisão do usuário) para parado/andar/dano/queda sem gerar.
- Teste do workbench na garra_chakra: score 48,6/100 (pior item: ~96 cores quase iguais); `repair` só tirou 27 pixels soltos (score igual).
- Paleta travada na da guarda em 12 tiras (`tools/personagens/travar_paleta_k1.py`; antes em `_antigo/k1_<anim>_antes_paleta.png`):
  77–85 cores → 65–71, todas da guarda. Sem estrago visível. Teste 124/124.
- Ainda não medido pelos juízes. Os defeitos que restam (pernas de trás emboladas, rasengan de punho, explosão de frente, fúria repetida) são de POSE:
  pedem a 8ª rodada (≈100 gerações, aguardando o sim do usuário) ou o rig 2D.


## 8ª rodada enxuta (poses novas em 5 animações + transfer nos contatos, 51 ger.) — 2026-12-04
Trocadas no jogo: andar, correr, corrida_ataque, rasengan (palma aberta), fúria; aéreo e explosão mantidas (as novas não ficaram melhores).
Notas (menor dos dois juízes cegos):

| Anim | Const. | Fluidez | Anat. | Beleza | Prof. | ≥8 em tudo |
|---|---|---|---|---|---|---|
| parado | 9 | 8 | 9 | 8 | 8 | sim |
| andar | 8 | 8 | 9 | 8 | 8 | sim |
| correr | 8 | 8 | 8 | 8 | 8 | sim |
| ataque2 | 8 | 9 | 9 | 8 | 8 | sim |
| corrida_ataque | 8 | 8 | 8 | 8 | 8 | sim |
| aereo | 9 | 8 | 8 | 8 | 8 | sim |
| explosao_chakra | 8 | 8 | 8 | 8 | 8 | sim |
| rugido | 8 | 9 | 8 | 8 | 8 | sim |

Ajustes sem gerar nas 5 restantes (ataque3 sem o quadro "de outra leva", ataque1 segurando o contato, fúria com recuperação e recuperação 6,
garra com a bandana azul de volta, rasengan sem o quadro mole) e reavaliação só delas (menor dos dois juízes):
ataque1 8/8/7/7/7 · ataque3 8/7/8/8/7 · garra_chakra 8/8/7/7/7 · furia_raposa 7/7/7/7/7 · rasengan 7/6/8/7/6.
Resultado: 8 de 13 com 8 em tudo. O que falta é de POSE: (1) Rasengan entra e sai em pé sem transição da guarda de quatro (ALTA);
(2) mão do preparo "atrás da cabeça" vira caroço (fúria, garra 1, garra de chakra); (3) bote da garra 3 sem quadro de impulso.
Braço de trás marrom: parcialmente clareado por script; é também a sombra do lado de lá, então não foi forçado.
Proposta de rodada final: 2 quadros de transição quatro↔pé para o Rasengan, preparo com o braço puxado para trás (sem passar atrás da cabeça)
para fúria/garra 1/garra de chakra, impulso da garra 3 (~15 ger.), mais transfer nesses quadros (~30 ger.): ≈45 gerações.


## Rodada final (8 quadros novos acrescentados, 45,7 ger.) — 2026-12-04
Novos: 3 transições quatro→pé no rasengan (descida = mesma sequência ao contrário), 2 preparos alternados na fúria, preparo novo no ataque1
e na garra_chakra, impulso no ataque3 — todos com transfer_outfit. Juízes cegos só nos 5 (menor dos dois):
ataque1 8/8/8/8/8 (passou) · garra_chakra 8/8/7/8/8 · ataque3 8/8/7/8/8 · furia_raposa 8/7/7/7/7 · rasengan 7/7/8/7/7.
Depois da avaliação, sem gerar: contorno vermelho do manto nos 3 quadros de transição do rasengan (era marrom-escuro e "piscava") e a fúria
termina na pose exata da guarda (quadro copiado de k1_parado) como recuperação (recuperação 8). Teste 124/124, console limpo. Ainda não rejulgado.

**Placar do manto: 9 de 13 com 8 em tudo** (parado, andar, correr, ataque1, ataque2, corrida_ataque, aereo, explosao_chakra, rugido).
Com 7: garra_chakra e ataque3 (anatomia: rosto engolido no q2 da garra; mãos em bolota e pernas curtas no salto da garra 3),
fúria (braço de apoio listrado de marrom, mão borrada nas armações), rasengan (saída repete a preparação ao contrário).
Gasto do manto nesta etapa: 36 + 27 + 24 + 21 + 53 + 51 + 46 ≈ 258 gerações (+ ~13 das bases).
