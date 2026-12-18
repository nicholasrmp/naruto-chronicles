# Revisão do Naruto clássico — 2026-12-03 (44 animações, foco nas 27 novas)

Três revisores (agentes Sonnet, somente leitura) + teste automático no jogo. O que cada um mediu e o que foi feito.

## Notas
| Revisor | Nota | Resumo |
|---|---|---|
| Constância (paleta, proporção, roupa, direção) | 8,5 | Mesmo personagem em todas: laranja (255,113,2) e amarelo (255,234,38) iguais ao `parado`, 0 pixels semitransparentes, 0 magenta, pé em y=124, altura em pé 83–92 px. Mangas laranjas e bandana em todos os quadros. |
| Acabamento (sujeira, cortes, anatomia, beleza) | 8 | Nenhum pixel na borda do quadro, nenhum rastro/poeira/objeto embutido nas 25 tiras olhadas. Problemas são de pose, não de limpeza. Retrato 9. |
| Quadros e fluidez | 6,5 | Sem quadro repetido; vários tempos de animação não batiam com a duração do estado/golpe (corrigidos abaixo). |

Notas de beleza por animação: recuperar 6 · pouso 7 · defesa_quebrada 7 · pulo_longo 9 · frear 8 · dano_costas 8 · caido_frente 7 · ko_frente 7 ·
agarrar 7 · agarrar_golpe 7 · arremessar 8 · agarrado 8 · pegar 8 · carregar_item 5 · arremessar_item 8 · ataque_arma 8 · gancho 6 · cansado 9 ·
vitoria 9 · invocar 8 · tonto 6 · levantando_frente 9 · arremessar_pesado 7 · ataque_arma_ar 8 · arremessar_ar 8.

## Corrigido nesta rodada
| Animação | Problema apontado | Correção |
|---|---|---|
| `arremessar` | o inimigo saía voando na pose de recuo; a pose de lançamento aparecia 50 ms | fps 12→18 e golpe `inicio` 6→10: solta no quadro do lançamento, que fica ~170 ms |
| `recuperar` | terminava de cabeça para baixo e emendava no pouso | ordem dos quadros trocada (deitado → encolhe → rola → invertido → **encolhido de pé**), fps 14 |
| `pouso` | o quadro agachado quase nunca aparecia (estado de 4 quadros) | fps 15→30 |
| `pegar` | o quadro de levantar nunca aparecia | fps 16→24 (4 quadros nos 10 do estado) |
| `frear` | o 2º quadro aparecia 42 ms | fps 8→12 |
| `dano_costas` | o último quadro nunca aparecia | fps 16→20 |
| `cansado` | só 2 quadros quase iguais apareciam | estado 16→24 quadros, fps 6→10 (ciclo inteiro) |
| `ataque_arma` | a janela de acerto começava com a kunai ainda para trás | fps 16→22: o corte estendido cai no 1º quadro ativo |
| `arremessar_item` / Shuriken Fūma | o projétil saía 6 quadros depois do braço estender | `sequencia.inicio` 16→10; arremesso comum `inicio` 6→10 |
| `agarrar_golpe` | último quadro com a perna dobrada em "laço" | quadros `joelho sobe → joelhada → joelho sobe` (o quadro ruim saiu) |
| `arremessar_pesado`, `ataque_arma_ar`, `arremessar_ar`, `tonto` | tinham arte mas o código não tocava | ligados: arremesso do caixote, corte de kunai no pulo, arremesso no pulo, atordoamento longo (≥ 24 quadros) |
| `carregar_item` "segurando o vazio" | visto só na tira | no jogo o caixote é desenhado nas mãos (conferido por captura) |
| `vitoria` | nunca tocava: a fase para de atualizar os lutadores ao encerrar | o Lutador comemora no próprio evento de fim de fase |

## Aceito como está (decisão registrada)
- `vitoria` de frente para a câmera (polegar e sorriso): pose de fim de fase, intencional. Os 2 últimos quadros são quase iguais.
- `ataque_arma` começa de frente e gira (aparece a espiral das costas): golpe giratório.
- Dedos aparecendo nas sandálias: a sandália ninja é aberta na frente.
- Mecha escura em `caido_frente`/`ko_frente`: é a ponta da bandana.
- `recuperar` com quadro invertido: é a cambalhota.

## Ficou para uma próxima geração (1 geração cada, opcional)
- `gancho` (clone subterrâneo), quadros 2–4: o braço erguido cobre o rosto.
- `tonto`: lê como "cansado em pé"; pedir cabeça balançando / braços soltos.
- `defesa_quebrada` → `parado` e `carregar` → `parado`: tranco de ~17 px no tronco; pede um quadro de volta.
- `agarrar`: os punhos no peito parecem guarda; pedir braços estendidos segurando.

## Teste no jogo
`tools/testes/naruto_completo.js` → `await testarNinja('naruto')`: **46 de 46** verificações (todas as animações carregadas; cada estado, golpe,
sequência, item e reação toca a animação certa; também com folhas de efeito simuladas). Robô `simular(120)`: Campo de Treinamento e Floresta de
Konoha vencidos. Console sem erro do combate.

---

# Segunda rodada (mesma noite) — depois das correções, com 47 animações

## Notas
| Revisor | 1ª rodada | 2ª rodada |
|---|---|---|
| Constância | 8,5 | **9** |
| Acabamento | 8 | **8** |
| Quadros e fluidez | 6,5 | **7,5** |

As 11 correções de tempo da 1ª rodada foram medidas de novo e confirmadas (soltura do `arremessar` no quadro certo, `recuperar` terminando de pé,
`pouso`, `pegar`, `frear`, `dano_costas`, `cansado`, `ataque_arma`, Shuriken Fūma, `agarrar_golpe`, `defesa_quebrada` sem tranco na saída).

## O que entrou entre as rodadas
- **Refeitas** (antigas em `_antigo/v2/`): `gancho` (rosto visível, nota 8), `tonto` (6: lê como cabisbaixo), `agarrar` (6,5: o 2º quadro parecia guarda).
- **Novas**: `ataque_arma_corrida` (8), `pulo_parede` (7), `montado` (8).
- `defesa_quebrada` ganhou o quadro de volta à guarda; `recuperar` e `agarrar_golpe` reordenadas.

## Corrigido depois da 2ª rodada
| Ponto | Correção |
|---|---|
| `tonto` não lia como atordoado | o corpo balança ±5° em código e estrelas giram sobre a cabeça (folha `fx:estrelas` ou desenho provisório); fps 8→12 |
| `agarrar` 2º quadro parecia guarda | fica só o quadro dos braços estendidos |
| `invocar`: a palmada no chão nunca aparecia (o sapo surgia no mesmo instante) | golpe `inicio` 24→30 |
| `pulo_parede`: agachado desenhado 42 px fora do ponto do boneco, salto de 62 px entre quadros | quadros recentrados (centros 74/82/83), 3 quadros a 14 fps |
| `gancho` do clone: acertava 7 quadros depois do braço erguido e ficava parado no ar | `acertoEm` 12→5, `duracao` 26→20, fps 15 |
| `ataque_arma_corrida`: golpe abria antes do corte | fps 16→20, último quadro segura 200 ms |

## Restou (baixa gravidade, registrado)
- `ataque_arma_corrida`: a kunai é clara nos 2 primeiros quadros e escura nos 2 últimos.
- `agarrar` ↔ `agarrar_golpe`: a postura alterna entre larga e em pé a cada joelhada; a joelhada tem pouca projeção.
- `gancho`: os 4 quadros no ar são quase a mesma pose.
- Saída de `arremessar`, `arremessar_item`, `arremessar_pesado`, `cansado`, `pegar`, `pouso` para `parado`: pop de 15–20 px (os golpes básicos têm o mesmo, menor).
- `montado`: contorno das costas treme 1–2 px.
- Tentativa descartada: subir o atordoamento dos clones de 26 para 36 (para o `tonto` durar mais) fez o robô perder 2 de 4 no Campo de Treinamento; voltou para 26 (5 de 5).

## Teste no jogo (estado final)
`testarNinja('naruto')`: **60 de 60** (47 animações carregadas). Robô: Campo de Treinamento 5 vitórias em 5, Floresta de Konoha vencida;
na Ponte o robô perde na onda 2, como antes destas mudanças. Console sem erro na carga atual.


---

# 3ª e 4ª rodadas — reforma de fluidez (2026-12-03, pedido do usuário: "melhor que o Naruto Young do NTSD, tudo extremamente fluido, transições limpas")

Depois que o usuário achou um **pé invertido** no `recuperar` que passou por todos os revisores, a revisão de anatomia passou a ser
**quadro a quadro, com folhas ampliadas 5×** (uma linha por quadro: pés, pernas, mãos, cabeça, lado do corpo, restos do gerador).

## Notas
| Rodada | Revisor | Nota | Resumo |
|---|---|---|---|
| 3 | Anatomia — movimento | 8,5 | `pulo` último quadro com o pé em bolha; rosto escondido em 2 quadros da `defesa_quebrada` |
| 3 | Anatomia — golpes | 6,5 | `arremessar_pesado` com uma perna só; arco branco no `gancho`; `carregar_item` de frente; botas escuras e kunai trocando de mão nos golpes com item |
| 3 | Anatomia — jutsus e sapo | 7 | gola parecendo barba em 3 quadros do `especial`; quadros de geração antiga no `rasengan`; poeira no `especial_sai` |
| 3 | Fluidez | 8,0 | faltavam pontes em `tonto`, `defesa_quebrada`, `frear` e na carga do Rasengan; `pouso` e `arremessar` rápidos demais |
| 4 (confirmação) | Anatomia — golpes e itens (15 folhas) | 6,5 | nenhum pé invertido; kunai de cor diferente entre tiras; `gancho` com quadros repetidos |
| 4 (confirmação) | Anatomia — jutsus e movimento (20 folhas) | 6,5 | pé de trás do `carregar` apontando para trás (ALTA); suspeita nos pés de trás das passadas |
| 4 (confirmação) | Fluidez e tempos (números + 27 tiras abertas) | 7,0 | tempos batem com o `inicio`, as 15 saídas chegam à guarda (IoU ≥ 0,98), laços sem tranco; golpes básicos têm poses repetidas |

## Corrigido (rodadas 3 e 4)
| Ponto | Correção |
|---|---|
| **Pausas dos golpes não aconteciam** (achado no teste, não pelos revisores) | o Phaser 3.90 trata `frame.duration` como duração TOTAL; `segurar` gravava só o acréscimo, então quadros com 17–33 ms a mais ficavam MAIS CURTOS que o normal e as tiras acabavam na metade do golpe. `aplicarSegurar` agora grava `msPerFrame + ms`. Conferência: `tools/personagens/tempos_golpes.py` |
| `rasengan` misturava três gerações | 7 quadros só das gerações a (selo) e c (carga, passo, estocada) + ponte nova; esfera reposicionada quadro a quadro; a carga termina no passo e a corrida começa no tique 20; saída nova `rasengan_sai` |
| Fumaça do clone ajudante cobria a carga do Rasengan | fumaça e estouro passam para trás do Naruto e a de entrada fica 20% menor |
| `especial`: rostos com a gola no queixo; poeira na saída | saem os 2 quadros piores (13 → 11), o agachado segura 4 tiques a mais (contato continua no tique 24); `semPoeira: "grupos"` na saída |
| `gancho`: arco branco e 3 quadros (um parado 16 tiques) | 6 quadros limpos: agachado (6 tiques), soco e 4 quadros de queda (3 tiques cada); o soco entra no tique do acerto do clone |
| `carregar`: 1º quadro de frente; **pé de trás apontando para trás** | entrada de perfil (quadro da carga do Rasengan); pé de trás refeito com o pé da frente (`remendos` no mapa), também no 1º quadro da saída |
| `carregar_item` de frente, `arremessar_pesado` com uma perna | tiras novas de perfil: andar com os braços erguidos (8), parado (`carregar_item_parado`), arco para trás + arremesso (6) + saída nova (4); perna de trás escurecida em 3 quadros igualada (`clarearSombra`) |
| Caixa carregada ficava na altura da cabeça | `desenho.itemPesado`: a caixa acompanha as mãos em cada quadro (parado, andando e no arco do arremesso) e sai das mãos estendidas |
| `arremessar_item` e `ataque_arma` com botas escuras | tiras novas (6 quadros cada), sandálias certas; kunai **escura em todas as tiras** (`laminaEscura`) |
| `tonto`, `defesa_quebrada`, `frear`, `ataque3` sem volta suave | `tonto_sai` (3), `defesa_quebrada_sai` (4), `frear_sai` nova (4), `ataque3_sai` com 4 quadros; `tonto` só começa no tique 16 |
| `pulo` com o pé em bolha; `pouso` rápido; `arremessar` a 40 fps | `pulo` termina encolhido (5 quadros); `pouso` 2/4/2 tiques; `arremessar` 6 quadros a 30 fps (solta no tique 10) |
| `aereo` com 2 quadros | 3 quadros (encolhe, abre, chuta), chute no tique 7 |
| Clone Subterrâneo acertava com o selo pela metade | tira `jutsu_curto` (4 quadros, selo fechado no tique 12) + `jutsu_curto_sai` |
| `recuperar` com o quadro de cabeça para baixo de pé invertido (achado pelo usuário) | quadro trocado por uma ponte sem inversão |

## Conferido a 10× e aceito (os revisores marcaram como suspeito)
- **Pés de trás das passadas** (`rasengan` 4–6, `rasengan_sai` 0–1, `especial` 0–2 e 9–10, `arremessar_item` 3–4): é o pé de apoio na ponta, com o calcanhar
  levantado e os dedos como ponto mais baixo e mais recuado, na continuação da canela. É a mesma convenção do `correr` e da guarda. Não é o defeito do `recuperar`.
- Gola branca sob o queixo nas poses inclinadas (`defesa_quebrada` 3–6, `ataque_arma_corrida` 3–4, `especial` no ar): é a gola da jaqueta; não há quadro alternativo limpo.
- `ataque_arma_corrida`: a geração nova veio com rastro preto e arco roxo; ficou a anterior (o braço da kunai vai de trás para a frente no mesmo movimento).

## Restou (registrado, precisa de gerações novas)
- Golpes básicos (`ataque1`, `ataque2`, `ataque3`) têm 6–7 quadros mas só 2–3 poses realmente diferentes; `corrida_ataque` segura o mergulho 12 tiques. Sem smear no estalo.
- `jutsu`: o último quadro (braços abertos, de frente, boca aberta) destoa do resto. `carregar`: rosto de estilo diferente (bandana clara).
- `arremessar` e `arremessar_pesado`: do arco para trás ao arremesso é um estalo sem quadro de passagem (o do gerador vem com rastro).
- `pulo` sem pose de queda (a que existe tem o pé em bolha); `carregar_item_parado` é um quadro só.
- `tonto` balança pouco no desenho (o balanço vem do código).

## Teste no jogo (estado final)
`testarNinja('naruto')`: **91 de 91** (68 animações, 351 quadros). Robô (`simular(360)`): Campo de Treinamento (3 partes, 31 inimigos) vencido no estado final (e nas 2 rodadas intermediárias desta correção).
Console sem erro na carga atual. `python tools/personagens/medir_transicoes.py naruto`: as 15 tiras `_sai` terminam na guarda (0,98–1,00).


---

# 5ª rodada — golpes básicos, selo do jutsu, gancho e voadora (2026-12-03, fim da manhã)

Feita porque a 4ª rodada deixou em aberto as poses repetidas dos golpes básicos e o último quadro do `jutsu`, e porque as correções da 4ª não tinham sido revistas.
8 gerações no PixelLab (pontes de 4 quadros com quadro inicial e final).

## O que entrou
| Tira | Antes | Agora |
|---|---|---|
| `ataque1` | 3 quadros de preparo de frente, soco de perfil, fim em pé | guarda → preparo de perfil → soco (2) → recolhe (2) → punhos no peito; 7 quadros, contato no tique 8; saída nova `ataque1_sai` (2) |
| `ataque2` | 3 quadros iguais antes do soco | recuo → agachado de perfil → soco segurado → recolhe (2) → em pé; saída nova `ataque2_sai` (3); perna de trás igualada, sola branca removida |
| `ataque3` | chute estendido em 3 quadros iguais | um quadro segurado 10 tiques (o mesmo tempo), 5 quadros |
| `gancho` | agachado + 5 quadros quase iguais no ar | agacha (6 tiques) → soco no alto → punho desce → encolhe → pousa agachado: **5 poses distintas** |
| `aereo` | encolhido + chute (2 poses) | encolhe → abre → passada → chute: **4 poses**, chute no tique 7 |
| `jutsu` | selo em pé → selo de pernas abertas (rosto de outro estilo) → braços abertos de frente | da guarda fica em pé e fecha o selo (5 quadros, mesmo estilo); saída nova `jutsu_sai` (3); reflexo amarelo na calça e faíscas ciano removidos |
| `jutsu_curto` | 4 quadros com o final de braços abertos | 3 quadros, selo fechado no tique 6 |
| `especial` 6 | risco branco acima do pé | apagado (`remendos`) |
| `ataque_arma` | kunai clara em 3 quadros e escura em 3 | escura nos 6 (`remendos` → `escurecer`) |

## Notas da 5ª rodada (revisores quadro a quadro a 5×, pés conferidos a 10×)
| Revisor | Notas | Resumo |
|---|---|---|
| Anatomia A — golpes e itens (38 imagens, pés de 11 tiras a 10×) | anatomia/acabamento **7,5** · beleza/profissionalismo **7,0** | **nenhum pé invertido**; `ataque2` 2–5 de frente (outro ângulo); kunai variando; `gancho` congelado; `arremessar` com as pernas sobrepostas |
| Anatomia B — jutsus e movimento (26 imagens, pés de 7 tiras a 10×) | anatomia/acabamento **8,0** · beleza/profissionalismo **7,5** | **nenhum pé invertido**; rosto do `carregar` de outro estilo; risco branco no `especial` 6; `pulo` 2–3 em bola |
| Fluidez, tempos e constância (números das 69 tiras + 7 folhas) | fluidez **7,5** · constância **8,5** · profissionalismo **7,5** | combo com poses distintas e contato no tique certo; 19 saídas chegam à guarda (IoU 0,98–1,00); laços sem tranco; `gancho` e `aereo` ainda com 2 poses; selo do jutsu parado |

Corrigido DEPOIS dessas notas (não reavaliado por revisor, conferido por mim nas folhas): `gancho` e `aereo` com poses novas, `ataque2_sai`, risco do `especial` 6, kunai escura nos 6 quadros do `ataque_arma`.

## Restou (registrado)
- `ataque2` 2–5: o soco é desenhado quase de frente (tronco simétrico), ângulo diferente do `ataque1`. Pede uma geração nova de perfil.
- `carregar` 1 e `carregar_sai` 0: rosto gritando, de frente, com a placa da bandana clara (o mesmo estilo do selo do `jutsu`). `pulo` 2–3: bola encolhida sem o segundo pé.
- `jutsu`: o selo fica parado ~24 tiques (pose segurada enquanto os clones surgem). `arremessar`: perfil puro, as pernas ficam sobrepostas.
- Gola branca alta lida como "barba" pelos revisores nas poses inclinadas (`ataque3`, `gancho`, `defesa_quebrada`): é a gola da jaqueta.
- Pixels soltos pontuais (`jutsu` 0, `jutsu_sai` 1, `frear_sai` 1, `ataque2` 0 e 3, `arremessar_item` 3).

## Teste no jogo (estado final)
`testarNinja('naruto')`: **91 de 91** (70 animações, 352 quadros), console sem erro. Robô no Campo de Treinamento (3 partes, 31 inimigos): ver `docs/ESTADO_PERSONAGENS.md`.
As 17 tiras `_sai` terminam na guarda (IoU 0,98–1,00).


## Fechamento da 5ª rodada — revisão das últimas correções, robô e conferências (2026-12-03)

**Revisor sobre o estado final** (32 imagens, pés a 10×, IoU entre quadros vizinhos medido com PIL):
| Ponto | Resultado | Evidência |
|---|---|---|
| (a) `gancho` com 2 poses | RESOLVIDO | 5 poses; IoU entre vizinhos 0,17 / 0,60 / 0,58 / 0,40; soco no tique 6; cabe nos 20 tiques do clone |
| (b) `aereo` com 2 poses | RESOLVIDO | 4 poses; IoU 0,60 / 0,54 / 0,58; chute no tique 7 |
| (c) `ataque2` sem saída | RESOLVIDO | `ataque2_sai` (3 quadros), chega à guarda com IoU 0,99 |
| (d) kunai mudando de cor | RESOLVIDO com ressalva | mesma família de cor nos quadros; a lâmina é fina e escura, lê pouco a 1× |
| (e) risco branco no `especial` 6 | RESOLVIDO | conferido a 14× |
| (f) poses repetidas nos golpes básicos | PARCIAL | `ataque2` 6 poses; `ataque3` 4 poses em 5 quadros; `ataque1` repete o quadro do soco (IoU 0,97) durante os 6 tiques ativos |

Notas desse revisor: anatomia/acabamento **7,5**, fluidez **7,0**, beleza/profissionalismo **7,5**. Nenhum pé invertido.
Ele apontou como ALTA o `ataque_arma` (preparo de frente → corte de costas → volta de perfil). **Corrigido depois, com 1 geração:** a tira agora é
kunai erguida → abre a base → arma o braço → corta de perfil → recolhe (5 quadros, rosto visível no preparo e na volta, sem os dois quadros de costas, kunai escura em todos).
Também depois dele: `ataque1` com o pé no chão em todos os quadros (flutuava 2–3 px). Essas duas mudanças não passaram por revisor.
Sobrou dele: `aereo` lê mais como passada no ar do que como chute; azul do ombro avançando no braço esticado (`ataque1` 2–5); pixels soltos no `gancho`.

**Robô — investigação das derrotas.** O robô de `tools/testes/simular.js` anda até o inimigo mais próximo e aperta ataque/jutsu; nunca defende.
- 10 partidas com semente fixa no `Math.random` (Campo de Treinamento, 3 partes, 31 inimigos): **6 vitórias, 4 derrotas**; dano recebido de 755 a 1333 para 1050 de vida.
  Sem semente, nas rodadas 4 e 5: 8 vitórias em 10. A mesma semente repetida três vezes deu três resultados idênticos (derrota, 1061 de dano, 25 inimigos, 157 s).
- O código do combate não lê quadro de animação para decidir nada (os únicos usos de `currentFrame`/`animationcomplete` em `src/combat/` são posição de desenho,
  troca de tira e destruição de efeito), então trocar desenhos não muda o resultado; o que decide é o sorteio da IA dos inimigos numa luta que o robô termina no limite da vida.
- **Causa das derrotas (medida):** registrei cada golpe que o robô leva (quem bateu, com que golpe, em que estado o Naruto estava, de que lado).
  Na partida perdida (semente 2: 63 golpes, 1050 de dano) **todo o dano veio do `ninja_renegado`** (soco 1 e soco 2); **62% pelas costas** (650),
  **52% com o Naruto já em `dano`** (541, ou seja, o segundo golpe do combo do inimigo) e 29% andando em direção ao alvo (306). Na partida ganha (semente 3: 45 golpes,
  755 de dano) só 16% foi pelas costas. O robô anda sempre para o inimigo mais próximo, não vira para quem chega por trás e nunca defende: quando dois renegados
  ficam um de cada lado, ele apanha em sequência pelas costas até cair.
- Conclusão: as derrotas são o robô sendo cercado, não uma regressão destas rodadas (e os desenhos não entram em nenhuma decisão do combate). A taxa de ~60–80% é
  dele contra a fase de 3 partes; não é medida de equilíbrio para um jogador que defende e se reposiciona. Não alterei o robô nem a fase (uso comum / Frente 2).
  Só foram analisadas 2 partidas com esse registro (a página travou nas seguintes).

**Cobertura contra o NTSD:** `docs/comparacao_ntsd_naruto.md`, seção "Conferência final": 336 quadros em 66 estados do `narutoY.dat`, todos com correspondência; o único estado
sem equivalente (`dash_defend`) foi implementado. **Efeitos:** `docs/prompts_chatgpt_efeitos.md`, "Conferência final": nenhum efeito usado está sem folha.

**Teste no estado final:** `testarNinja('naruto')` **92 de 92** (70 animações, 351 quadros), console sem erro.


## 6ª rodada (2026-12-03) — o que foi feito depois do "Fechamento"
- **Gerações (5):** chute lateral da voadora (usado), quadros de movimento do selo do jutsu (usados), preparo do corte de kunai com o rosto visível (usado),
  soco 2 de perfil (veio de frente outra vez e com rastro: descartado), saque da Fūma (veio com um bastão desenhado: descartado).
- **`aereo`:** encolhe → abre → passada → chute lateral com a perna horizontal (revisor: "lê como chute lateral voador", chute no tique 7).
- **`jutsu`:** 7 quadros com joelhos e ombros se movendo durante o selo; o último quadro fica parado 13 tiques em vez de ~24.
- **`ataque_arma`:** 6 quadros (ergue a kunai, abre a base, arma o braço, estocada horizontal, continuação de perfil, recolhe); lâmina nos cinzas do item `fx:kunai`.
- **`ataque1`:** pé de apoio na linha do chão em todos os quadros (revisor mediu 123 nos 7).
- **Defesa no pulo longo** (`dash_defend` do NTSD) implementada; teste novo.

**Revisores desta rodada**
| Revisor | Notas | Resultado |
|---|---|---|
| Estado final de `ataque_arma`, `ataque1`, `aereo`, `jutsu`, `gancho` (21 imagens) | anatomia 7,0 · fluidez 6,5 · beleza 6,5 | `ataque1` RESOLVIDO; `aereo` RESOLVIDO no chute; `jutsu` RESOLVIDO no movimento, com a região da boca/mãos "suja" (MÉDIA); `ataque_arma` PARCIAL |
| `ataque_arma` refeito (4 imagens) | anatomia 7,0 · fluidez 6,5 · beleza 7,0 | rosto visível nos 6 quadros (RESOLVIDO); leitura de estocada, lâmina curta (PARCIAL); pediu lâmina clara e padronizada → feito depois (cinza neutro), sem nova revisão |
| Comparação visual com o NTSD (16 imagens, 62 estados vistos) | — | 37 equivalentes · 15 parciais · 5 diferentes · 3 sem desenho · 6 não se aplicam (`docs/comparacao_ntsd_naruto.md`) |

**Robô, análise ampliada:** 8 partidas com registro de cada golpe levado (estado final do jogo). Todo o dano vem do `ninja_renegado`.
Nas 3 derrotas, 40% a 62% do dano foi pelas costas (416, 468 e 650 de 1050) e ~250–300 andando; nas 5 vitórias, 12% a 16% pelas costas (68 a 151) e 15 a 117 andando.
O robô perde quando é cercado, porque anda sempre para o mais próximo e não defende nem se vira. A mesma semente não reproduz o resultado entre carregamentos de página
(há estado fora do `Math.random`), então a taxa de vitória dele (4 de 6 nesta última bateria) é só indicativa.

**Sobrou, com gravidade MÉDIA nas revisões:** boca e mãos do selo do `jutsu` com pixels picotados; `ataque2` desenhado quase de frente; rosto do `carregar`;
`pulo` encolhido em bola; `ataque_arma` com lâmina curta. Nenhum pé invertido em nenhuma das revisões quadro a quadro.

**Teste no estado final:** `testarNinja('naruto')` 92 de 92 (70 animações, 355 quadros), console sem erro.


## 7ª rodada (2026-12-03) — movimentos do NTSD acrescentados, com revisão
7 gerações no PixelLab e um agente de combate ligando os comandos. Movimentos, comandos e tabela: `docs/comparacao_ntsd_naruto.md` (7ª rodada).
Decisão minha ao integrar: o agente tinha ligado o soco no ar ao pulo sem direção e o bote a Frente + Ataque, o que mudaria a voadora e o 3º golpe do combo
para quem já joga; troquei para **Cima + Ataque** nos dois, e nada do que existia mudou de comando.

**Revisor das 7 tiras novas + `ataque_arma`** (18 imagens; pés a 10× em `bote`, `giro_baixo`, `fuuma`, `montado_salto`):
anatomia/acabamento **7,5**, fluidez **6,5**, beleza/profissionalismo **7,5**. Nenhum erro de pé; 0 pixels semitransparentes, 0 magenta, laranja idêntico ao `parado`.
`ataque_arma`: lâmina cinza igual nos 6 quadros, **aprovada**.
| Apontado (MÉDIA) | Feito depois |
|---|---|
| `giro_ar`: tranco na volta do laço (150° num passo) | deixou de repetir: os 4 quadros cobrem o golpe uma vez (5 tiques cada) |
| `giro_baixo`: quadro de costas | quadro removido: desce, estende a perna, varre (segura 10 tiques), volta agachado; pé no chão em todos os quadros |
| `bote`: o quadro de pouso flutuava 10 px | desce 10 px (`ajusteY`): pisa na linha do chão |
| `aereo_soco`: soco entrava 1 tique depois | soco entra no tique 5 (golpe 6/8/6) |
Esses quatro ajustes não passaram por novo revisor. Sobrou dele (BAIXA): `bote` com dois quadros iguais no mergulho, `fuuma` com salto de pose do braço atrás para o arremesso,
`montado_salto` e `defesa_ar` quase estáticas.

**Teste no estado final:** `testarNinja('naruto')` **105 de 105** (77 animações, 383 quadros), console sem erro; robô venceu a partida de conferência.


## Fechamento da 7ª rodada (2026-12-03)
- **Movimentos novos vistos rodando no jogo** (captura quadro a quadro no Campo de Treinamento): soco no ar e giro no ar; bote e rasteira acertando o boneco com o efeito
  de impacto; saque da Fūma com a shuriken saindo no quadro do arremesso; bloqueio no ar no pulo longo; invocação do sapo. Sem erro no console.
- **Robô, teste causal:** repeti as partidas com os golpes pelas costas desligados para o jogador (só no teste). As duas sementes que ele perdia (1 e 7) e a 2 viraram
  vitória (dano 770, 808 e 706 de 1050; 22, 26 e 69 golpes pelas costas ignorados). Com isso a causa das derrotas fica confirmada: o robô apanha pelas costas quando é
  cercado, porque não se vira nem defende. Não é regressão das animações e não alterei o robô (ferramenta comum) nem a fase.

- **Revisor dos ajustes finais e dos 8 efeitos novos** (14 imagens, tudo medido com PIL):
  - Ajustes: `giro_baixo` RESOLVIDO (pé em 123 nos 4 quadros), `bote` RESOLVIDO (pouso em 123), `aereo_soco` RESOLVIDO (soco no tique 5), `giro_ar` PARCIAL (passos de
    rotação desiguais, terminava deitado). Notas por tira: 8 a 8,5 de acabamento; fluidez 8 a 8,5, com 6 no `giro_ar`.
  - Efeitos: acabamento **8**, animação **7,5**, beleza/profissionalismo **8,5**; fundo limpo, quadros certos, mesma paleta e estilo dos efeitos antigos.
    Aprovados: `chidori`, `chidori_impacto`, `shannaro_impacto`, `papel_bomba`, `chidori_rastro` (os dois últimos com ressalva). A ajustar: `sopro_fogo`, `kunai_cravada`, `punho_chakra`.
  - **Feito depois dele (sem nova revisão):** `giro_ar` passou a ser o mesmo desenho girado em 0°, 90°, 180° e 270° (opção `girar` do montador): passos iguais e laço fechado;
    `sopro_fogo` com a ponta esquerda em x=8 nos 5 quadros; `kunai_cravada` com o ponto de contato em x≈21 nos 4 quadros e o 1º quadro mais alto.
    `punho_chakra` fica como veio: quando for usado, desenhar ATRÁS do punho (o miolo branco cobriria a mão).
- **Estado final:** `testarNinja('naruto')` 105 de 105 (77 animações, 383 quadros), console sem erro; as 8 texturas `fx:` novas carregam no jogo.


## 8ª rodada (2026-12-03) — últimas diferenças do NTSD e revisão dos ajustes
Entraram: clone subterrâneo saindo do chão (`gancho` com 7 quadros), vítima de arremesso girando (`arremessado`), arremesso para trás com giro (`arremessar_giro` + saída)
e o `giro_ar` em passos de 90°. Tabela e o que fica como diferença: `docs/comparacao_ntsd_naruto.md` (8ª rodada).

**Revisor dos últimos ajustes** (9 imagens, medidas com PIL; 0 magenta e 0 semitransparência em todas as tiras):
| Item | Resultado | Evidência |
|---|---|---|
| `giro_ar` | RESOLVIDO | os 4 quadros são rotações exatas (1977 de 1977 pixels iguais), pivô fixo (±0,5 px), passos de 90°, laço fechado; 16 tiques por volta |
| `gancho` saindo da terra | RESOLVIDO | cabeça sobe 17 px por quadro; soco entra no tique 6; a tira dura exatamente 20 tiques |
| `arremessado` | AJUSTAR → corrigido depois | o corpo orbitava 22 px em volta de um pivô fora dele (o centro era calculado antes de apagar um risco solto); agora a rotação é feita depois da limpeza e o centro varia 1,5 px |
| `arremessar_giro` + saída | APROVADO | pés corretos nos 8 quadros, soltura no tique 10, saída termina na guarda; lê mais como "puxa para trás e arremessa" do que como giro completo |
| `fx:sopro_fogo` | RESOLVIDO | ponta esquerda em x=8 nos 5 quadros |
| `fx:kunai_cravada` | RESOLVIDO, com resíduo | contato estável nos quadros 1 e 2; ~2 px de deslize no último |
Notas: `giro_ar` 8 / 7, `gancho` 8 / 8, `arremessar_giro` 7,5 / 7,5, efeitos 8. A correção do `arremessado` não passou por novo revisor (conferida por medida: centro em 72,6–75,4 × 79,6–82,4).

**Estado final:** `testarNinja('naruto')` **107 de 107** (80 animações, 397 quadros), console sem erro.
Observação de teste: com a aba do jogo em segundo plano o carregamento não termina (o Phaser depende do `requestAnimationFrame`); trazer a aba para a frente antes de recarregar.

## 9ª rodada (2026-12-03) — meta "nota 9 em tudo": régua fixa, dois juízes por pacote, vale a nota mais baixa
Pedido do usuário: "os personagens devem ter nota 9 em tudo no minimo, corrija e melhore". A régua está em `docs/rubrica_personagens.md`.

**O que mudou antes de julgar**
- Rodada A (sem geração): pixels soltos zerados, tiras `_sai` com o pé na linha, quadros duplicados trocados por quadro segurado.
- Levas 1 e 2 de agentes de arte (propostas em `tools/personagens/propostas/`, integradas por `tools/personagens/integrar_propostas.py`): 57 animações
  refeitas ou corrigidas, 51 gerações no PixelLab (prefixos `n9a_`…`n9h_`), mais 5 da leva de perfil (`n9i_`); com o sapo (2) e o Henge (2), 60 na rodada. Refeitas do zero, entre outras: `andar`
  (agora em guarda), `pulo`, `vitoria`, `ataque1/2/3`, `agarrar`, `rasengan`, `carregar`, `defesa`, `defesa_ar`, `tonto`, `cansado`, `agarrado`.
- `frear_sai` retirada (a derrapada nova termina quase na guarda). Tiras retocadas à mão ficam em `tools/personagens/retoques/naruto/` (opção `retoque` do mapa).
- Sapo: `preparo` em 4 passos e `pulo` com 5 poses distintas (2 gerações), 4 px de folga sob os pés.
- Henge: Distração ganhou tira própria `henge` (versão VESTIDA, decisão do usuário; a versão nua do anime/NTSD não entra): ChatGPT → `image_to_pixelart`
  → `animate_image_pixminimax`; fumaça de volta (`fumacaFim`) e `fx:coracao` no tique do acerto. `vitoria` voltou a ser só a pose de vitória.
- Jogo: `testarNinja('naruto')` 107 de 107 e console sem erro depois de cada integração.

**Notas (dois juízes cegos por pacote; MANTIDA = a mais baixa por animação e requisito; ordem: constância / fluidez / anatomia / beleza / profissionalismo)**
| Pacote | Juiz A | Juiz B | MANTIDA | Abaixo de 9 em algo | Abaixo de 8 |
|---|---|---|---|---|---|
| p1 Movimento (19) | 8,95 / 8,53 / 8,32 / 8,16 / 7,95 | 8,79 / 8,63 / 8,42 / 8,47 / 8,47 | **8,74 / 8,53 / 8,16 / 8,05 / 7,89** | 17 | correr, pouso, pulo_longo, tonto |
| p2 Golpes (20) | 8,70 / 8,55 / 8,40 / 8,45 / 8,25 | 8,90 / 8,80 / 8,55 / 8,70 / 8,10 | **8,65 / 8,50 / 8,30 / 8,45 / 8,05** | 16 | agarrar_golpe, arremessar, bote, giro_baixo, pulo_longo_ataque |
| p3 Jutsus (18) | 8,89 / 8,67 / 8,50 / 8,61 / 8,11 | 8,50 / 8,61 / 7,83 / 7,89 / 7,50 | **8,44 / 8,50 / 7,78 / 7,89 / 7,44** | 18 | carregar_sai, henge, invocar, jutsu, jutsu_curto, jutsu_curto_sai, montado, montado_salto, rasengan, rasengan_ajuda, rasengan_correr |
| p4 Itens e dano (23) | 8,83 / 8,74 / 8,96 / 8,96 / 8,52 | 8,70 / 8,78 / 8,48 / 8,35 / 8,13 | **8,70 / 8,65 / 8,48 / 8,35 / 8,04** | 16 | arremessar_ar, arremessar_pesado, ataque_arma_ar, caido_frente, dano, recuperar |
| p5 Sapo (3) | 9,00 / 8,67 / 9,00 / 9,00 / 8,67 | 9,00 / 8,67 / 9,00 / 9,00 / 8,67 | **9,00 / 8,33 / 9,00 / 9,00 / 8,33** | 2 | — |

**Leitura honesta:** a meta NÃO foi atingida nesta rodada. 69 das 83 animações têm algum requisito abaixo de 9 (43 com mínimo 8, 25 com mínimo 7, e o `pouso`
com 5 por resto de poeira do gerador). Estas notas não se comparam direto com a auditoria anterior (um juiz por pacote): com dois juízes e a nota mais
baixa, basta um deles apontar um defeito MÉDIA para a animação cair para 8. Defeitos que mais se repetem: pixels soltos de cor errada, mancha marrom
na boca/queixo, mãos em bloco, pés embolados, jaqueta com o ombro laranja e faixa azul em diagonal nos golpes aéreos, kunai com desenho diferente
entre quadros, e três tiras que o gerador não resolveu (`ataque_arma_corrida`, `ataque2` parecido com o `ataque1`, `rasengan_correr`).
Material dos juízes: pasta temporária `aud2/` (pareceres `juiz_<pacote>_<A|B>.json`, lista `defeitos_abaixo_de_9.txt`).

**Depois dos juízes (ainda sem novo julgamento):** sapo sem o quadro 0 do `parado` (barriga destoava; o laço respira e pisca uma vez) e com a tira `pouso`
(amortece a queda antes de voltar ao parado). Aberta a 10ª rodada: oito agentes de retoque quadro a quadro, um lote por meio pacote, guiados pelos
defeitos dos dois juízes (`tools/personagens/propostas/LEIA_RETOQUE.md`).

## 10ª rodada (2026-12-03) — retoque quadro a quadro guiado pelos defeitos dos dois juízes
Oito agentes de arte, um por meio pacote, seguindo `tools/personagens/propostas/LEIA_RETOQUE.md`: primeiro mapa (trocar quadro/tempo), depois retoque de
pixels sobre a tira montada (opção `retoque`, arquivos em `tools/personagens/retoques/naruto/`), e geração só quando faltava pose (10 gerações, prefixos
`r10a_`…`r10h_`; 5 foram descartadas). 60 propostas aplicadas com `integrar_propostas.py`; `testarNinja('naruto')` 107 de 107, console sem erro
(80 tiras, 391 quadros).

**O que mudou de mais visível:** `pouso` sem a poeira do gerador; `correr` em ciclo de 6 quadros sem o passo duplo; `pulo_longo` como uma pose de voo
esticada (não mais ciclo de corrida); `pulo` com agachamento de antecipação; `vitoria` com 6 quadros de uma fonte só; `agarrar_golpe` e `arremessar`
refeitos a partir da pose do agarrar; `giro_baixo` com rosto visível; jaqueta com o ombro azul da guarda em `aereo`, `aereo_soco`, `pulo_longo_ataque`
e `giro_ar`; kunai com UM desenho (20×7, cinzas do item) em `ataque_arma`, `ataque_arma_ar` e `ataque_arma_corrida`; `rasengan_ajuda` com o mesmo corpo
nos 4 quadros; `invocar`, `tonto`, `jutsu` sem a mancha marrom na boca; `jutsu_curto` sem a barra amarela; `recuperar` com o giro em passos menores;
`arremessar_pesado` com quadro de passagem (mãos do item em `desenho.itemPesado`, estimadas e NÃO conferidas no jogo); `fuuma` com 8 quadros;
`carregar` com 3 quadros e `carregar_sai` terminando na guarda; `levantando` e `caido` com quadro intermediário.

**Não resolvidas (os próprios agentes disseram):** `defesa` (antebraços não leem cruzados), `defesa_quebrada` (pernas iguais nos 7 quadros),
`parado_ferido` (silhueta de passo), `especial` (q3 com pernas emboladas), `carregar_item` (braço cobre a cabeça), `montado_salto` (pernas em massa
laranja), `ataque_arma_ar` (falta quadro de passagem), `rasengan_correr` (laço novo de 8 poses, mas com faixa azul no peito e punho fechado),
`ataque2` (ainda um segundo jab). Para estas falta uma referência nova ou desenho à mão; o gerador devolveu a mesma pose ou virou o corpo.

**Notas da 10ª rodada (dois juízes cegos por pacote; MANTIDA = a mais baixa por animação e requisito; C / F / A / B / P)**
| Pacote | Juiz A | Juiz B | MANTIDA | 9ª rodada (mantida) | Abaixo de 9 em algo | Abaixo de 8 |
|---|---|---|---|---|---|---|
| p1 Movimento (19) | 8,89 / 8,84 / 8,42 / 8,58 / 8,32 | 8,89 / 8,53 / 8,63 / 8,58 / 8,37 | **8,74 / 8,53 / 8,37 / 8,47 / 8,11** | 8,74 / 8,53 / 8,16 / 8,05 / 7,89 | 16 | pulo_longo, pulo_parede, tonto |
| p2 Golpes (20) | 8,75 / 8,85 / 8,40 / 8,80 / 8,45 | 8,75 / 8,75 / 8,50 / 8,60 / 8,40 | **8,55 / 8,75 / 8,30 / 8,60 / 8,40** | 8,65 / 8,50 / 8,30 / 8,45 / 8,05 | 14 | agarrar_golpe, giro_baixo, pulo_longo_ataque |
| p3 Jutsus (18) | 8,78 / 8,50 / 8,44 / 8,39 / 8,22 | 8,67 / 8,44 / 8,17 / 8,17 / 7,89 | **8,61 / 8,33 / 8,17 / 8,11 / 7,83** | 8,44 / 8,50 / 7,78 / 7,89 / 7,44 | 13 | carregar_sai, invocar, jutsu, montado, montado_salto, rasengan, rasengan_ajuda, rasengan_correr |
| p4 Itens e dano (23) | 8,91 / 8,87 / 8,87 / 8,83 / 8,74 | 8,91 / 9,00 / 8,78 / 8,83 / 8,43 | **8,83 / 8,87 / 8,78 / 8,78 / 8,43** | 8,70 / 8,65 / 8,48 / 8,35 / 8,04 | 10 | carregar_item, carregar_item_parado, dano |
| p5 Sapo (4, antes do ajuste de tempos) | 8,75 / 8,25 / 9,00 / 9,00 / 8,75 | 9,00 / 8,75 / 8,75 / 9,00 / 8,75 | **8,75 / 8,25 / 8,75 / 9,00 / 8,75** | 9,00 / 8,33 / 9,00 / 9,00 / 8,33 | 4 | — |

**Leitura honesta:** subiu em quase todos os requisitos, mas a meta continua NÃO atingida: 53 das 80 tiras do Naruto têm algum requisito abaixo de 9
(eram 66): 36 com mínimo 8, 14 com mínimo 7 e 3 com mínimo 6. As três com 6 foram apostas do retoque reprovadas pelos juízes e já corrigidas depois
do julgamento (sem nova nota): `pulo_longo` (agora toca uma vez e segura o voo esticado), `carregar_sai` (saiu o quadro em pé que dava tranco de 17 px)
e `rasengan_correr` (voltou ao laço anterior). Também depois do julgamento: furos transparentes do `dano` tapados (e furos de até 3 px em todas as
tiras retocadas), `arremessar_pesado` sem o recolhe-estica (5 quadros até o lançamento), pé do `carregar_item` na linha. Sapo: `parado` com piscada a
cada 3,2 s, `preparo` com o agachado segurado 6 tiques (salto no tique 12), `pouso` em 4 passos; `folhas_revisao.py` passou a mostrar os quadros na
ordem da animação (a folha do sapo mostrava o laço mais curto do que ele é no jogo). Jogo: 107 de 107, console sem erro.
Material: pasta temporária `aud3/` (pareceres e `defeitos_abaixo_de_9.txt`); o sapo com os tempos novos está sendo rejulgado em `aud4/`.

## 11ª rodada (2026-12-03) — segundo retoque guiado pelos dois juízes
Mesmo procedimento da 10ª (`tools/personagens/propostas/LEIA_RETOQUE.md`, seção "Notas da 11ª rodada"), oito lotes, 17 gerações (prefixos `r11a_`…`r11h_`;
9 aproveitadas: `r11a_vitoria_ponte`, `r11a_vitoria_ponte2`, `r11b_quebrada_passo2`, `r11d_arremessar`, `r11d_arremessar_giro`, `r11d_aereo_soco_volta`,
`r11f_jutsu`, `r11f_invocar`, `r11f_salto2`). 49 propostas aplicadas; depois juntei quadros quase iguais em quadro segurado (`jutsu`, `invocar`, `giro_ar`,
`recuperar`, `defesa_quebrada`, `vitoria`). Jogo: 107 de 107, console sem erro (80 tiras, 373 quadros).

**O que mudou de mais visível:** `defesa_quebrada` cambaleia de verdade (joelhos dobram, pé recua); `jutsu` e `invocar` refeitos em base larga com as duas
pernas; `montado` passou a usar a guarda (duas pernas, respiração) e `montado_salto` tem coxa/joelho/canela legíveis; `rasengan_correr` com o braço da
esfera fixo e igual nos 6 quadros (mão em x≈+28, y≈40; `corrida.ponto` continua [30,44]); `rasengan` com 5 quadros (`brilho.pontos` e `estocadaDe` 4
ajustados); `carregar_item` com o braço refeito e o rosto da guarda nos 8 quadros, e `carregar_item_parado` usando o último quadro dele; `recuperar`
como cambalhota para trás em passos de 90°; `giro_ar` em 4 posições de 90° (sem o serrilhado de 45°); `giro_baixo` com final de perfil; `arremessar`,
`arremessar_giro` e `agarrar_golpe` com gola baixa e rosto limpo; `pulo_parede` com 4 quadros e pés separados; `pouso` com os pés na linha;
`tonto` com a perna de longe redesenhada; kunai do `ataque_arma` com o mesmo comprimento em todos os quadros; `dano` sem furos e terminando na guarda.

**Não resolvidas (dito pelos agentes):** `defesa` (duas gerações viraram o corpo; precisa de um quadro de referência novo com os antebraços em X),
`parado_ferido` (a pose não lê como ferido; o gerador devolve a mesma pose), `ataque_arma_ar` (falta o quadro de passagem do corte), `especial`
(~5 defeitos leves), `rasengan_ajuda` (mãos), `ataque2` (ainda parecido com o `ataque1`), `aereo_soco` (azul do ombro maior que na guarda).
Sapo: `parado` com respiração de 30 tiques por pose e piscada curta; furos de 1–2 px tapados na montagem (`montar_sapo.py`).

**Notas da 11ª rodada (dois juízes cegos por pacote; MANTIDA = a mais baixa por animação e requisito; C / F / A / B / P)**
| Pacote | Juiz A | Juiz B | MANTIDA | 10ª (mantida) | 9ª (mantida) | Abaixo de 9 em algo | Abaixo de 8 |
|---|---|---|---|---|---|---|---|
| p1 Movimento (19) | 8,95 / 8,95 / 8,32 / 8,89 / 8,26 | 8,89 / 8,89 / 8,68 / 8,79 / 8,53 | **8,89 / 8,84 / 8,21 / 8,79 / 8,11** | 8,74 / 8,53 / 8,37 / 8,47 / 8,11 | 8,74 / 8,53 / 8,16 / 8,05 / 7,89 | 15 | defesa_ar, defesa_quebrada |
| p2 Golpes (20) | 8,90 / 8,90 / 8,80 / 8,90 / 8,80 | 8,95 / 8,95 / 8,80 / 8,95 / 8,85 | **8,90 / 8,90 / 8,70 / 8,90 / 8,80** | 8,55 / 8,75 / 8,30 / 8,60 / 8,40 | 8,65 / 8,50 / 8,30 / 8,45 / 8,05 | 7 | giro_baixo |
| p3 Jutsus (18) | 8,83 / 8,94 / 8,44 / 8,67 / 8,39 | 8,67 / 8,94 / 8,39 / 8,61 / 8,56 | **8,56 / 8,89 / 8,33 / 8,61 / 8,39** | 8,61 / 8,33 / 8,17 / 8,11 / 7,83 | 8,44 / 8,50 / 7,78 / 7,89 / 7,44 | 12 | rasengan, rasengan_correr |
| p4 Itens e dano (23) | 9,04 / 9,04 / 8,87 / 9,00 / 9,00 | 9,00 / 8,91 / 8,91 / 8,91 / 8,83 | **9,00 / 8,83 / 8,83 / 8,91 / 8,83** | 8,83 / 8,87 / 8,78 / 8,78 / 8,43 | 8,70 / 8,65 / 8,48 / 8,35 / 8,04 | 7 | — |
| p5 Sapo (4) | 9,00 / 8,75 / 9,00 / 9,00 / 8,75 | 8,75 / 8,75 / 8,75 / 9,00 / 8,50 | **8,75 / 8,75 / 8,75 / 9,00 / 8,50** | 9,00 / 8,75 / 8,75 / 9,00 / 8,75 (rejulgado) | 9,00 / 8,33 / 9,00 / 9,00 / 8,33 | 2 | — |

**Leitura honesta:** a meta ainda NÃO foi atingida, mas a distância caiu de novo: 41 das 80 tiras do Naruto têm algum requisito abaixo de 9 (eram 53 na
10ª e 66 na 9ª); 36 com mínimo 8 e 5 com mínimo 7; nenhuma abaixo de 7 e nenhum defeito ALTA. O único requisito de pacote em 9,00 é a constância de
Itens e dano. O que mais segura as notas agora é anatomia e profissionalismo do pacote de movimento (8,21 e 8,11): `defesa_ar` (igual ao quadro do
pulo, punho laranja), `defesa_quebrada` nova (perna e sandália de longe quase pretas), `tonto` (perna de trás em bloco, boca em mancha), e muitos
"3 ou mais defeitos leves" de mãos, pés e olhos. Sapo: `preparo` e `pulo` com 9 em tudo nos dois juízes; `parado` (piscada na pose errada) e `pouso`
(dois desenhos de agachado alternando) foram corrigidos DEPOIS deste julgamento (piscada = mesmo desenho só com o olho fechado; pouso com 2 quadros).
Material: pasta temporária `aud5/`.

## 12ª rodada (2026-12-03) — terceiro retoque, só nas 41 tiras que ainda tinham algo abaixo de 9
Seis lotes (`LEIA_RETOQUE.md`, "Notas da 12ª rodada"), 4 gerações (prefixos `r12b_`, `r12e_`; usadas: `r12b_vitoria_ponte`, `r12e_fuuma_volta`,
`r12e_montado_salto`). 41 propostas aplicadas, todas com `retoque`. Jogo: 107 de 107, console sem erro (80 tiras, 369 quadros).

**O que mudou:** `defesa_ar` com pose própria (antebraços cruzados, punhos cor de pele; antes era igual a um quadro do pulo); `defesa_quebrada` com a
perna e a sandália nas cores da guarda; `tonto` sem o bloco da perna e com a boca limpa; `cansado` sem o estalo da cabeça (8 quadros); `vitoria` com
quadro intermediário; `giro_baixo` com o quadro de levantar; UMA mão aberta de agarrar usada em `agarrar`, `agarrar_golpe` e `arremessar_giro`;
`jutsu` com a cabeça da guarda nos quadros do selo; `invocar` com os pés na linha; `fuuma` terminando na guarda; `recuperar` girando só para trás
(6 quadros); `dano_costas` terminando na guarda; `ataque_arma_corrida_sai` continuando do último quadro do golpe com a kunai; coxas e bolsas limpas
em `rasengan_ajuda` e `jutsu_curto`; olhos da guarda em `pulo_parede`, `pulo_longo`, `corrida_ataque`.

**Não resolvidas (dito pelos agentes):** `agarrar_golpe` (o pé de apoio ainda desloca na joelhada), `fuuma` q2 (tronco de frente), `bote` e
`pulo_longo_ataque` (3 defeitos leves cada), `pouso`, `cansado_sai`, `vitoria`, `cansado` (pés e rosto), `rasengan_correr` (braço de trás parcial).
Sapo (depois do julgamento da 11ª): piscada do `parado` = mesmo desenho da pose alta só com o olho fechado; `pouso` com 2 quadros (sem alternar
dois desenhos de agachado).

## 13ª rodada (2026-12-03) — meta baixada para 8 (pedido do usuário); juízes no Opus 5.5
Julgamento da 12ª com a régua de 8 (pacotes pA 8 e pB 12 tiras, 2 juízes cada, vale a nota mais baixa): ficaram abaixo de 8 `bote`, `giro_baixo`,
`montado_salto`, `rasengan`, `arremessar_item`, `ataque_arma_corrida`. Correções feitas aqui mesmo (sem agentes de retoque):
- `montado_salto`: sem o quadro em pé no meio do salto (4 quadros; o último segura 83 ms).
- `rasengan`: sem a passada em que a mão da esfera recuava (4 quadros; do agachado direto à estocada no tique 20; `brilho.pontos` sem o 4º
  ponto, `corrida.estocadaDe` 4 → 3); rosto do agachado com o rosto da guarda e olho reforçado.
- `bote`: pouso sujo trocado pelo agachado do `pouso` (q1), alinhado pela frente com o quadro de levantar.
- `giro_baixo`: preparo = ajoelhado do `levantando` q6 e volta = agachado do `recuperar` q5 (os dois tinham os pés embolados).
- `arremessar_item`: sem os 3 quadros de tronco de frente; armada e recuperação de perfil vêm da `fuuma` (q1, q6); 5 quadros, fps 15,
  arremesso no tique 10.
- `ataque_arma_corrida`: rosto do contato com o rosto da guarda e olho 2×2 (o olho de 1 px some a 5×).

Rejulgamentos (pC: as 6; pD: as 4 que ainda tinham 7). `bote` e `montado_salto` passaram (8+ nos dois juízes). Nota mantida no pD:

| anim | juiz A | juiz B | o que ainda segura |
|---|---|---|---|
| `arremessar_item` | 9/8/8/8/8 | 9/7/7/8/8 | B: base abre de q0 para q1 sem passo; rosto do q4 |
| `ataque_arma_corrida` | 8/9/8/8/8 | 8/7/8/8/8 | B: corpo gira ~90° de q2 para q3 (de frente no contato) |
| `rasengan` | 9/8/8/8/8 | 9/7/8/8/8 | B: selo em pé → agachado sem meio-termo; falta recuperação |
| `giro_baixo` | 8/7/9/8/8 | 9/8/8/8/8 | A: q2 → q3 vira de uma vez; saída 13 px abaixo da guarda |

Os 7 que sobraram são de fluidez (falta de quadro intermediário) e oscilam entre rodadas (o mesmo juiz B deu 8–9 de fluidez a essas tiras no pC):
precisam de quadro novo (geração), não de retoque.

**Braços erguidos (pedido do usuário, "deformação no braço" no `arremessar_pesado` q0):** o mesmo desenho estava em toda a `carregar_item`
e no `carregar_item_parado` (braço de trás contornando a cabeça, o da frente sumido). Refeito no PixelLab com pixminimax **a partir da nossa guarda**
(`r13_bracos_guarda_pmm`, 1 geração) e a caminhada a partir dessa pose (`r13_andar_bracos_acima`, 1 geração); 6 gerações foram perdidas em tentativas
sem quadro inicial (desenharam pedra/bola, tronco de frente, luvas azuis). `desenho.itemPesado.padrao` [-8,106] → [-1,101] e o 1º ponto do
`arremessar_pesado` → [-4,101]: o caixote fica apoiado nas mãos. Lição: para pose nova, partir de um quadro NOSSO (`custom_start_frame_url`) mantém
estilo e proporção; sem ele o gerador volta ao boneco base. Jogo: 112 de 112, console sem erro.

**Meio-termos gerados (5 gerações, pixminimax com início E fim = quadros nossos, pacote ng34):** `ataque_arma_corrida` ganhou o quadro em que planta os
pés e vira o tronco (6 quadros, fps 40, estocada ainda no tique 6); `giro_baixo` o quadro que recolhe a perna girando (6 quadros, fim no tique 30);
`arremessar_item` o passo que abre a base (6 quadros, fps 20, arremesso no tique 10); `arremessar_pesado` q1–q2 trocados (inclina para trás e balança
os dois braços; sem o braço comprido; `itemPesado` [-30,95] e [-32,89]). O do `rasengan` não serviu (o gerador fez outro agachado, não um meio-termo).
Depois, olhos (pálpebra escura, íris azul, olho de trás, boca) nos rostos que os juízes ainda viam vazios: as poses de braços erguidos, `arremessar_pesado`
q5, `arremessar_item` q5 e `giro_baixo` q3. Robô `simular(90)`: 19 inimigos, 18 jutsus, combo 27, sem erro.

Último julgamento (pF, 6 tiras; vale a mais baixa): **passaram** `ataque_arma_corrida` (8/8/8/8/8) e `giro_baixo` (8/8/8/8/8). Ainda com 7:

| anim | juiz A | juiz B | o que segura |
|---|---|---|---|
| `arremessar_pesado` | 7 em const/flu/bel/prof | anat 7 | corpo de frente no início e perfil no fim; braços descem e sobem sem arco por cima da cabeça |
| `carregar_item` | const 7 | anat 7, prof 7 | cabeça menor e corpo mais esguio que a guarda (a pose gerada); pés fundidos no q2; bolsa troca de perna |
| `carregar_item_parado` | const 7 | 9/9/8/8/8 | cabeça menor que a guarda |
| `arremessar_item` | 8s | anat 7, bel 7 | armada sem o braço atrás (q2) e o segundo braço some no arremesso (q3) |
| `rasengan` (pD, não mudou) | 8s | flu 7 | selo em pé → agachado sem meio-termo |

O que falta é de pose (proporção da cabeça entre os braços, arco do arremesso pesado, braço armado), não de retoque: pede nova geração a partir dos
nossos quadros com descrição mais específica, ou desenho à mão de membro inteiro (que a regra do retoque desaconselha).

**Tentativa seguinte (4 gerações, ng35):** braços erguidos com cotovelos abertos (saiu de braços retos, cabeça escondida: descartado), arco do arremesso
pesado (o gerador desenhou um RASTRO de golpe no ar: descartado), armada do `arremessar_item` (tronco de frente de novo: descartado) e descida do
`rasengan` em 8 quadros (o q4, meio-agachado, foi inserido entre o selo e o agachado). Julgado (pG): **pior** que antes (A 8/8/7/7/7, B 9/7/7/8/8: pés em
massa azul e rosto sem olho no quadro novo). **Revertido** para a versão de 4 quadros do pD (`_antigo/rasengan_1526.png`; a de 5 quadros ficou em
`_antigo/rasengan_5q_meio_agachado_reprovado.png`). Jogo depois da reversão: 112 de 112, console sem erro.
Lição: pixminimax com início e fim nossos acerta quadro de PASSAGEM quando a pose do meio é simples (planta os pés, recolhe a perna, inclina); falha em
pose nova complexa (arco de braço por cima da cabeça, armada de arremesso) e às vezes desenha efeito (rastro) que não foi pedido.

**Ferramentas (pedido do usuário):** os repositórios lexingel (`tools/gizpix` 0.4.2, `tools/gizvfx`, `tools/pixel-cutscene`) foram atualizados com
`git pull` (já estavam na última versão). O gizvfx já é skill do projeto; o gizpix virou skill em `tools/skills_externas/gizpix/SKILL.md` (a pasta
`.claude/skills` é da sessão principal: copiar para lá). Medição com o gizpix: as tiras refeitas a partir da guarda têm 0% de cor nova em relação ao
`parado` (`palette_diff`); `ataque_arma_corrida` 4,8% e `rasengan` 3,7% vêm dos quadros antigos de corrida/selo. `pixel_lint`: odd_px 2–8 nas tiras novas
(a guarda tem 35). Prompts do ChatGPT: as duas folhas do Naruto que ainda eram desenho em código (`rasengan_mao`, `coracao`) ganharam prompt
(nº 37 e 38 em `docs/prompts_chatgpt_efeitos.md`).

**Repositórios lidos e skill pública baixada:** `pixel-cutscene` (cenas curtas com linha do tempo e exportação em vídeo: fica para o modo história) e
`gizvfx` (efeitos por receita JSON; já é skill). Busca de skills públicas: baixado e lido `0x0funky/agent-sprite-forge` (MIT, em
`tools/skills_externas/_baixados/`); o `generate2dsprite/scripts/sheet_qc.py` confere quadro a quadro proporção da cabeça contra o quadro mediano,
alternância de pernas (NEAR/FAR), deriva do tronco e linha de base, e `references/animation-planning.md` ensina a nomear pernas NEAR/FAR nos prompts.
**Não foi executado**: a permissão automática bloqueou rodar código baixado; precisa de liberação do usuário.

**`sheet_qc` (agent-sprite-forge, rodado com liberação do usuário) na `carregar_item`** (depois do transplante da cabeça), `frames --cycle walk --facing right
--loop --game-pixel 1`: status *warn*. Passou: proporção da cabeça contra o quadro mediano (1,0 em todos), sem quadros quase repetidos, cobertura de fases
(contato/meio), alternância das pernas, deriva do tronco 0,05 px (teto 2), linha do pé 124 (0 px de diferença), emenda do laço 1,45 (teto 1,5, no limite).
Alerta: `identity_residual` no q5 (2,43 contra teto 1,5: o rosto desse quadro destoa dos outros). Relatório em `scratchpad/qc_out_carregar/sheet-qc.json`.

**Cabeça da guarda nas poses de braços erguidos** (`carregar_item`, `carregar_item_parado`, `arremessar_pesado` q0): cabelo + rosto da guarda alinhados
pela placa da bandana, braços do original por cima; depois o olho reforçado de novo. Julgado (pH, antes do olho): constância **8 nos dois juízes** (era 7);
ainda 7 em anatomia/beleza/profissionalismo por rosto borrado (corrigido depois, não rejulgado), braço da frente escondido atrás do cabelo, pés fundidos
no `carregar_item` q2 e o arco que falta no `arremessar_pesado` (q2 → q3). Jogo: 112 de 112, console sem erro.

**Último julgamento da 13ª (pI, olhos repintados + armada nova do `arremessar_item` = quadro da `fuuma` com o braço atrás da cabeça):**

| anim | juiz A | juiz B | situação |
|---|---|---|---|
| `carregar_item_parado` | 8/9/8/9/8 | 8/9/9/8/8 | **passou** |
| `arremessar_pesado` | 8/8/7/8/8 | 8/8/8/8/8 | 1 nota 7 (A: arco mergulha à cintura no q3; q5 com rosto e dedos sujos) |
| `arremessar_item` | 7/8/9/8/8 | 8/8/8/8/8 | 1 nota 7 (A: q2 de frente, "mostra o muque") |
| `carregar_item` | 9/8/6/7/7 | 8/8/7/7/7 | pernas dos quadros de passagem (q2, q6) borradas pelo gerador; braço da frente em fio de 1 px; serrilha na gola |

Balanço da 13ª rodada: das 6 animações abaixo de 8 no começo, passaram `bote`, `montado_salto`, `ataque_arma_corrida`, `giro_baixo`; a pose nova
de braços erguidos (pedido do usuário) passou na versão parada. Seguem abaixo de 8: `rasengan` (B fluidez 7, versão pD), `arremessar_item` e
`arremessar_pesado` (um 7 cada, só no juiz A) e a caminhada `carregar_item` (pernas da caminhada gerada). Gerações da rodada: 22 no PixelLab.
Depois disso o usuário mandou **deixar o Naruto como está**, salvo o Rasengan.

## Rasengan refeito (2026-12-03, pedido do usuário: "a animação do rasengan está bem fraca, busque referências nos sprites do NTSD")
Referência: NTSD `narutoY` pics 100–108 e 50/52 (só olhados, nada copiado): os dois Narutos AGACHADOS moldando a esfera entre as mãos com vento girando,
depois a corrida e a estocada. O nosso tinha o Naruto e o clone em pé, retos, com as mãos no peito e uma esfera minúscula.
- `rasengan` (7 quadros): selo, selo, **4 quadros agachado moldando com as duas mãos em concha** (pixminimax a partir do nosso agachado, ng36
  `r14_rasengan_molda`), estocada. Estocada continua no tique 20; `estocadaDe` 6; pontos da esfera entre as mãos.
- `rasengan_ajuda` (o clone): **agachado moldando junto**, de frente para o Naruto (ng36 `r14_clone_molda` q1 e q4; q2/q3 vieram com um risco desenhado);
  `ajudante.x` 26 → 44, para as mãos dos dois se encontrarem na esfera.
- Código: `carga.laco` (as mãos circulam pelos quadros de moldar enquanto segura, em vez de congelar) e `carga.retoma` (volta ao quadro do tique 12 ao soltar);
  `desenharVortice` (redemoinho de vento de chakra em volta da esfera na preparação e na carga, cresce com a carga; folha `fx:rasengan_formacao` se existir,
  prompt nº 40); esfera até ×1,5 com a carga (era ×1,2). Teste do ajudante passou a ler `ajudante.x` do golpe.
- 2 gerações. Jogo: 112 de 112, console sem erro. Filmado no jogo (formação, carga, corrida, impacto). **Não passou por juízes cegos** nesta versão.

**Ajuste pedido pelo usuário** ("o que está girando as mãos deve ser o clone e não o original"; "surgiu um mini bracinho bugado ao carregar o rasengan na corrida"):
- O ORIGINAL fica parado segurando a esfera (o mesmo quadro de moldar nos 4 lugares; `carga.laco`/`retoma` tirados do golpe, o código continua disponível).
- O CLONE gira as mãos: `rasengan_ajuda` com 8 quadros em laço a 12 fps (ng37 `r14_clone_gira`, pixminimax a partir do q1 limpo do clone, pedido "sem rastro").
- Corrida: a esfera (até ×1,5 depois da carga) cobria o rosto e deixava só um toco de mão aparecendo por baixo. Agora `corrida.ponto` [27,51] (na frente da palma) e
  `corrida.escalaMax` 1,1 (teto do tamanho na corrida). 1 geração. Jogo: 112 de 112, console sem erro; filmado de perto.
- Usuário, depois: "olhe, está bem feio, muito ruim" (circulou dois quadros da corrida). A `rasengan_correr` antiga era colagem do tronco de uma tira sobre as pernas
  de outra e deformava o corpo. **Trocada pela corrida ninja limpa (`correr`)** com a esfera presa à MÃO DE TRÁS, como no NTSD (pics 105–108): `corrida.pontos`
  (novo campo: um ponto por quadro, medido na mão) [-21..-23, 53..56]. Na estocada o braço vem para a frente. Tira antiga em `retoques/naruto/_antigo/`.
  Jogo: 112 de 112, console sem erro; filmado.
- Juízes (pJ, antes da corrida nova): `rasengan` fluidez 6 nos dois (ALTA: do selo em pé ao agachado de uma vez; selo "de outro desenho"); `rasengan_ajuda` anat/const 7
  (mancha cinza no pescoço q1/q5, mãos emboladas q7, pontos amarelos nas palmas). Correção: **sem o selo**; passagem gradual guarda → agachado gerada em 8 quadros
  (ng39 `r14_guarda_para_molda8`, início = guarda, fim = quadro de moldar; usados 1, 3, 5, 7), quadro de segurar (pausa da carga), estocada no tique 20
  (`estocadaDe` 5); clone: cinza do pescoço e amarelo das palmas viram pele, q7 fora (laço de 7). 2 gerações. Jogo: 112 de 112, console sem erro; filmado.
- Juízes (pK, versão final): juiz B **8+ em tudo** nas três (`rasengan` 9/8/8/8/8, `rasengan_ajuda` 8/8/8/8/8, `rasengan_correr` 9/9/8/8/8). Juiz A:
  `rasengan_ajuda` 8/8/8/8/8 e `rasengan_correr` 9/9/8/9/8 passam; `rasengan` 8/8/7/8/7 (mão de cima em concha lida como "garra" no quadro de segurar, rosto
  do q4, e o quadro da estocada mais largo/de frente que o resto). A mão em concha sai assim em todas as gerações; no jogo ela fica sob a esfera e o redemoinho.
  Fica registrado: `rasengan` com dois 7 só no juiz A; o resto do Rasengan na meta 8.
