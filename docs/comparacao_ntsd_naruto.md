# Naruto clássico — comparação com o NTSD (Young Naruto) — 2026-12-02

Fonte (só referência, nada copiado): `C:\Program Files (x86)\NTSD Community` — `sprite/sys/narutoY_*.bmp`, `chars/narutoY.dat`
(estados quadro a quadro) e `MOVELIST.txt`. Imagem lado a lado: `assets/characters/naruto/_referencia/comparacao_ntsd.png`.

## Estilo e proporção
- NTSD: boneco de ~49 px numa tela de 794×550 (≈9% da altura), mais "chibi" (cabeça grande) e SEMPRE baixo: joelhos dobrados,
  tronco inclinado para a frente, braços soltos — no parado, no andar e na defesa.
- Nosso: ~86 px numa tela de 640×360 (≈24%), proporção mais alta. Parado = guarda com os punhos no rosto (escolha do usuário);
  a base baixa do NTSD virou o nosso `parado_ferido`. O nosso `andar` é ereto e o do NTSD é agachado e enérgico — se quiser
  o "jeitão" NTSD, refazer o andar agachado (1–3 gerações).
- Golpes equivalentes e legíveis: soco, finalizador, voadora, investida, defesa, dano, queda. Cores e roupa batem.

## O que o NTSD tem e o nosso NÃO tem
| # | Movimento (NTSD) | Comando no NTSD | Para o nosso jogo | Arte | Código |
|---|---|---|---|---|---|
| 1 | **Carregar chakra** (`charge`) | Defesa, Pulo, Ataque | Concentra chakra enquanto segura; recupera chakra rápido; fica vulnerável; cancela ao levar golpe | 1 anim (2 gerações) | aura/partículas em código + mecânica |
| 2 | **Recuperação no ar** (`rowing`, "Quick Recovery") | Pulo durante a queda | Cambalhota e cai de pé, sem ficar deitado | 1 anim (1–2) | mecânica |
| 3 | **Defesa quebrada** (`broken_defend`) | — | Cambaleia quando a guarda quebra (golpe que quebra defesa ou guarda cansada) | 1 anim (1) | barra de guarda |
| 4 | **Agarrar / ser agarrado** (`catching`, `picked_caught`, `throw_lying_man`) | andar contra inimigo atordoado | Segura, dá joelhadas (Ataque) ou arremessa (direção+Ataque) | 3 anims + 1 por inimigo | mecânica |
| 5 | **Pulo longo correndo** (`dash`), **aterrissar** (`crouch`), **frear** (`stop_running`) | Pulo correndo | Pulo mais longo e baixo saindo da corrida; agacha ao pousar; derrapa ao parar | 2–3 anims | física |
| 6 | **Dano e queda pelas costas** (injured/falling de trás, deitado de bruços) | — | Reação diferente se o golpe vem por trás | 2–3 anims | escolher pela direção |
| 7 | **Itens/armas** (pegar leve/pesado, atacar e arremessar arma) | Ataque perto do item | Liga com os objetos da Frente 2 (caixote, pedra, kunai, selo explosivo) | 3–4 anims | mecânica |
| 8 | **Kawarimi** (`replacement`) com pose própria | Pulo ao ser atingido | Já existe em código (tronco + fumaça); pose própria é opcional | 0–1 | — |
| 9 | Golpes extras do Young Naruto: Shuriken Fūma (D→F→A), Clone por baixo da terra (D→↓→A), Naruto Rendan (A+P), Kamikaze (pulo duplo), Invocação do sapo (D→↑→P), Kyuubi Chakra (Pulo enquanto carrega) | — | Escolher 1–2 para virar `sequencia_cima`/`sequencia_baixo` (estrutura já existe, desligada) | 1–2 anims cada | parte já existe (projétil/clones) |
| 10 | Estados: **cansado** sem chakra (`tired`), **queimando** (`fire`), dreno de chakra | — | Feedback visual; o desgaste por código já cobre parte | 0–2 | código |
| — | Sexy no Jutsu | — | Fora do escopo (conteúdo) | — | — |

## Sugestão de ordem
1. Carregar chakra (pedido do usuário) — recomendação de comando: **Defesa + Pulo + Ataque** (igual ao NTSD, a mesma estrutura de
   sequência), carregando enquanto o Ataque fica segurado; aura em código (azul; laranja-avermelhada com vida baixa = "chakra da Kyuubi").
2. Recuperação no ar e defesa quebrada (mexem muito no "sentir" da luta, pouca arte).
3. Pulo longo/aterrissar/frear e dano por trás (polimento de movimento).
4. Agarrar e itens (precisam de arte nos inimigos e de combinar com a Frente 2).
5. Golpes extras para as sequências desligadas.

## Carregar chakra — NTSD × nosso, quadro a quadro (2026-12-02)
Fonte: `chars/narutoY.dat` quadros 290–294 e 370–372, `chars/charge.dat` (ações 4 e 55), `sprite/sys/charge.png`. O NTSD roda a 30 quadros/s.
Imagem: `assets/characters/naruto/_referencia/carregar_ntsd_vs_nosso.png`.

| | NTSD | Nosso (hoje) | Bate? |
|---|---|---|---|
| Comando | Defesa → Pulo → Ataque, parado ou andando | igual | sim |
| Entrada | 1 desenho de preparo (133 ms) | não tem: entra direto | não |
| Pose do laço | 1 desenho só: de perfil, base larga e baixa, **selo de mão** (dois dedos erguidos na frente do peito), dentes cerrados | 8 desenhos: punhos no quadril, corpo virado para a câmera, tremendo | **não** |
| Movimento | vem do efeito: o corpo fica imóvel | corpo treme; aura contínua | não |
| Efeito | **anel azul-claro de farpas que se fecha no corpo** (3 desenhos, 67 ms cada), um pulso a cada 267 ms, com som | brilho oval fixo + chamas subindo dos pés | não |
| Como para | **liga/desliga**: continua sozinho até apertar Ataque ou Defesa de novo | só enquanto segura o Ataque | não |
| Kyuubi | apertar **Pulo durante a carga**: chamas vermelhas grandes, gasta 400 de 500 de chakra | aura laranja automática com vida ≤ 30% | diferente |
| Vulnerável / parado | sim | sim (+25% de dano) | sim |
| Velocidade da carga | no executável (estado 17), não aparece no .dat | 45/s | não dá para comparar |

### Depois da troca (mesma noite): agora bate
- Pose: selo de mão de perfil, base larga e baixa, 1 desenho segurado + 1 de entrada (133 ms). Anel azul em 3 passos de 67 ms,
  um pulso a cada 267 ms. Liga/desliga com Ataque ou Defesa. Captura: `assets/characters/naruto/_referencia/carregar_chakra_v2_no_jogo.jpg`.
- **Correção da tabela acima:** o Kyuubi Chakra do NTSD não gasta chakra. Pelos dados (`mp: -400` no quadro 370, objeto
  `kbsealdmg` com `injury: 30` no 371 e a nota "kyuubi chakra regen speed increased"), ele **dá** 400 de 500 de chakra e **tira**
  30 de 500 de vida. No nosso: +80% do chakra máximo por 6% da vida máxima.
- Diferenças que ficaram: nosso selo é com as duas mãos juntas (no NTSD, dois dedos erguidos); sem som (o jogo ainda não tem
  áudio de combate); a carga para sozinha com o chakra cheio (no NTSD ele fica na pose até apertar); a velocidade (45/s) é nossa.

## Situação em 2026-12-03 — o que da tabela acima já está no jogo
Todas as linhas abaixo têm arte própria do Naruto (48 animações) e passam em `tools/testes/naruto_completo.js` (75 verificações).

| # | Movimento (NTSD) | No nosso jogo | Comando | Animações |
|---|---|---|---|---|
| 1 | Carregar chakra + Kyuubi Chakra | feito | Defesa → Pulo → Ataque; Pulo durante a carga = Kyuubi | `carregar` |
| 2 | Recuperação no ar | feito | Pulo durante a queda | `recuperar`, `pouso` |
| 3 | Defesa quebrada | feito (barra de guarda) | — | `defesa_quebrada` |
| 4 | Agarrar, joelhada, arremessar, ser agarrado | feito | andar contra inimigo em dano/tonto/guarda quebrada; Ataque; Pulo | `agarrar`, `agarrar_golpe`, `arremessar`, `agarrado`, `tonto` |
| 5 | Pulo longo, aterrissar, frear | feito | Pulo correndo; soltar a direção | `pulo_longo`, `pouso`, `frear` |
| 6 | Dano e queda pelas costas | feito | — | `dano_costas`, `caido_frente`, `levantando_frente`, `ko_frente` |
| 7 | Itens e armas | feito no combate; falta a Frente 2 colocar itens nas fases (`scene.itens`) | Ataque perto do item | `pegar`, `carregar_item`, `arremessar_item`, `arremessar_pesado`, `arremessar_ar`, `ataque_arma`, `ataque_arma_ar` |
| 8 | Kawarimi | feito (Defesa no instante ou Pulo logo após o golpe) | — | usa tronco + fumaça |
| 9 | Shuriken Fūma | feito | Defesa → Frente → Ataque | `arremessar_item` |
| 9 | Clone por baixo da terra | feito | Defesa → Baixo → Ataque | `gancho` (clone) |
| 9 | Naruto Rendan (Combo Uzumaki) | feito | Ataque + Pulo juntos (ou botão do especial) | `especial` |
| 9 | Rasengan | feito | Defesa → Frente → Pulo | `rasengan` |
| 10 | Cansado, queimando | feito (queimando = cor + folha `fx:queimando`) | — | `cansado` |
| — | Pose de vitória | feito | fim da fase | `vitoria` |

**Fechado na rodada final (2026-12-03, noite) — conferido contra os 225 desenhos das folhas `narutoY_0/2/3.bmp` e `frog2.bmp`:**
| Movimento (NTSD) | No nosso jogo | Animação |
|---|---|---|
| Golpe de arma correndo (`run_weapon_atck`, desenhos 70–73) | Ataque correndo com kunai na mão | `ataque_arma_corrida` |
| Golpe de arma no pulo (`jump_weapon_atck`, `dash_weapon_atck`) | Ataque no ar com kunai na mão | `ataque_arma_ar` |
| Pulo na árvore (`tree_jump`) | Pulo de novo no ar encostado na borda da arena: impulso para o outro lado, 1 por pulo | `pulo_parede` |
| Invocação do sapo (`frog`, `frog2`, `frog_jump`, `flying`, `hiting`) | Defesa → Cima → Pulo, 70 de chakra: selo, fumaça, sapo com o Naruto montado, salto e esmagada em área. Golpe secreto na lista da interface | `invocar`, `montado` + sapo com arte própria |
| Dreno de chakra (`mpdrain`, `injured_mp`) | campo de golpe `drenaChakra`; o NTSD reusa o desenho de dano (desenho 30), nós também | `dano` |
| Choque Rasengan × Chidori (`chidoriclash`) | o NTSD reusa o desenho do Rasengan (desenho 52); a mecânica do choque depende do Sasuke | `rasengan` |
| Kyuubi (`kyubii`, desenho 130) | Pulo durante a carga | `carregar` + labaredas |
| Queimando (`fire`, desenhos 18–19) | cor piscando + folha `fx:queimando` | efeito |
| Atordoado | atordoamento longo; estrelas pela folha `fx:estrelas` | `tonto` (refeita) |

**Fechado depois (madrugada de 2026-12-03), pela lista de golpes do NTSD (`MOVELIST.txt`, "3-Young Naruto"):**
| Golpe no NTSD | Comando | No nosso jogo |
|---|---|---|
| Kyuubi Chakra | Pulo durante a carga | igual |
| Windmill Shuriken Transform | Defesa → Frente → Ataque | Shuriken Fūma |
| Underground Clone Attack | Defesa → Baixo → Ataque | Clone Subterrâneo |
| Shadow Clone Technique — "Pulo de novo invoca mais, perde vida" | Defesa → Baixo → Pulo | Clone das Sombras; **Pulo de novo = mais uma leva** (4% da vida, até 2 levas) — é o `mass` do NTSD |
| Rasengan (com um clone ajudando) | Defesa → Frente → Pulo | Rasengan **com clone ajudante** (`rasengan_ajuda`) |
| Frog Summon — "Ataque pula, Pulo vira, Defesa desce" | Defesa → Cima → Pulo | Kuchiyose: **sapo controlável** (até 4 saltos ou 8 s). Diferença: custa 70 de chakra em vez de exigir a barra cheia |
| Naruto Rendan (dá para usar correndo) | Ataque + Pulo | Combo Uzumaki, **também correndo** |
| Sexy no Jutsu | Defesa → Cima → Ataque | **substituído** por "Henge: Distração" no mesmo comando: nuvem de fumaça, pose de provocação e os inimigos à frente ficam tontos (atordoados ~1,3 s, dá para agarrar). É o efeito do golpe no NTSD (atordoar), sem a transformação em mulher nua — o personagem tem 12 anos e eu não gero esse desenho. Aprovado pelo usuário em 2026-12-03 |

**Efeitos visuais:** as 25 folhas do ChatGPT estão importadas e no jogo (ver `docs/prompts_chatgpt_efeitos.md`, "Situação").

**A arte do sapo existe desde 2026-12-03** (referência gerada no ChatGPT → PixelLab; `data/characters/sapo.json`, animações `parado`, `preparo`, `pulo`; sentado tem 121 px e o Naruto pisa no topo da cabeça em cada quadro).

**O que ainda NÃO existe:**
- **O desenho do Sexy no Jutsu** (`sexy`, desenhos 155–165): não será feito; o comando existe com o substituto descrito acima.
- A IA dos inimigos não agarra, não pega item, não usa Shunshin nem pulo na parede.

## Situação depois da reforma de fluidez (2026-12-03, manhã)
- **Quadros:** nosso Naruto tem **70 animações e 352 quadros** (5ª rodada) (eram 47 e 202 na comparação anterior); o Young Naruto do NTSD tem 225 desenhos nas três folhas.
- **Transições:** 19 tiras de saída (`_sai`) levam o fim do golpe até a guarda e `ferido_entra` leva à guarda de pouca vida; o NTSD corta direto para o `standing`.
- **Tempos:** as pausas por quadro (`segurar`) passaram a valer de verdade (correção no motor); o desenho de contato entra no tique do acerto em todos os golpes.
- **Golpes básicos (5ª rodada):** `ataque1` 7 quadros, `ataque2` 6, `ataque3` 5, com preparo, contato e volta em poses distintas e saída própria. **Onde ainda perdemos:** não há smear no estalo; o soco 2 é desenhado quase de frente. Detalhes em `docs/revisao_naruto_2026-12-03.md`.

## Conferência final contra o arquivo do NTSD (2026-12-03, 5ª rodada)
Fonte: `chars/narutoY.dat` (decifrado), **336 quadros em 66 estados**. Cada estado foi ligado às nossas animações e um script conferiu
que cada animação citada existe em `data/characters/naruto.json` e tem a tira PNG em `assets/characters/naruto/` (0 faltando).

| Estado no NTSD | Quadros lá | Animações nossas | Quadros nossos | Observação |
|---|---|---|---|---|
| `standing` | 4 | `parado`, `parado_ferido`, `ferido_entra` | 19 |  |
| `walking` | 4 | `andar` | 8 |  |
| `running` | 3 | `correr` | 8 |  |
| `heavy_obj_walk` | 5 | `carregar_item`, `carregar_item_parado` | 9 |  |
| `tree_jump` | 3 | `pulo_parede` | 3 |  |
| `normal_weapon_atck` | 8 | `ataque_arma` | 6 |  |
| `jump_weapon_atck` | 1 | `ataque_arma_ar` | 3 |  |
| `run_weapon_atck` | 4 | `ataque_arma_corrida`, `ataque_arma_corrida_sai` | 9 |  |
| `dash_weapon_atck` | 2 | `ataque_arma_ar` | 3 | mesmo corte no pulo longo |
| `light_weapon_thw` | 10 | `arremessar_item` | 6 |  |
| `heavy_weapon_thw` | 2 | `arremessar_pesado`, `arremessar_pesado_sai` | 10 |  |
| `sky_lgt_wp_thw` | 3 | `arremessar_ar` | 2 |  |
| `kirby` | 1 | `agarrado` | 6 | 1 desenho de "sendo segurado" |
| `punch` | 8 | `ataque1`, `ataque1_sai`, `ataque2`, `ataque2_sai` | 18 |  |
| `super_punch` | 5 | `ataque3`, `ataque3_sai` | 9 |  |
| `dash_attack2` | 3 | `pulo_longo_ataque` | 6 | 2ª metade do mesmo golpe |
| `jump_attack` | 3 | `aereo` | 4 |  |
| `run_attack` | 1 | `corrida_ataque`, `corrida_ataque_sai` | 7 |  |
| `jump_attack_kick` | 3 | `aereo` | 4 |  |
| `dash_attack` | 3 | `pulo_longo_ataque` | 6 | Voadora dupla |
| `dash_defend` | 1 | `defesa` | 2 | **feito nesta conferência:** segurar Defesa no pulo longo mostra a guarda no ar e reduz o dano pela frente |
| `rowing` | 9 | `recuperar`, `pouso` | 7 | recuperação no ar |
| `defend` | 2 | `defesa` | 2 |  |
| `defend2` | 1 | `defesa` | 2 |  |
| `defendend` | 1 | `defesa` | 2 |  |
| `broken_defend` | 3 | `defesa_quebrada`, `defesa_quebrada_sai` | 12 |  |
| `picking_light` | 1 | `pegar`, `pegar_sai` | 8 |  |
| `picking_heavy` | 2 | `pegar` | 4 |  |
| `catching` | 12 | `agarrar`, `agarrar_golpe` | 16 |  |
| `picked_caught` | 15 | `agarrado` | 6 |  |
| `rasenganshuriken2` | 1 | `rasengan` | 7 | quadro interno de passagem (1 desenho do Rasengan) |
| `kyubii` | 1 | `carregar` | 2 | labaredas em folha de efeito |
| `falling` | 12 | `caido`, `caido_frente` | 15 |  |
| `mpdrain` | 2 | `dano` | 7 | campo drenaChakra |
| `fire` | 4 | — | — | efeito: cor piscando + folha fx:queimando |
| `tired` | 1 | `cansado`, `cansado_sai` | 10 |  |
| `jump` | 5 | `pulo` | 5 |  |
| `dash` | 4 | `pulo_longo` | 6 |  |
| `crouch` | 1 | `pouso` | 3 |  |
| `stop_running` | 1 | `frear`, `frear_sai` | 7 |  |
| `crouch2` | 1 | `pouso` | 3 |  |
| `injured` | 12 | `dano`, `dano_costas`, `tonto`, `tonto_sai` | 22 |  |
| `lying` | 2 | `ko`, `ko_frente`, `levantando`, `levantando_frente` | 18 |  |
| `throw_lying_man` | 3 | `arremessar`, `arremessar_sai` | 10 |  |
| `replacement` | 4 | — | — | Kawarimi: tronco + fumaça (folhas de efeito) |
| `rasengan` | 24 | `rasengan`, `rasengan_correr`, `rasengan_ajuda`, `rasengan_sai` | 23 |  |
| `chidoriclash` | 3 | `rasengan` | 7 | o NTSD reusa o desenho do Rasengan; o choque depende do Sasuke |
| `shuriken` | 11 | `arremessar_item` | 6 | Shuriken Fūma |
| `sexy` | 17 | `vitoria` | 3 | substituído por "Henge: Distração" (decisão registrada; desenho original não será feito) |
| `clone` | 15 | `jutsu`, `jutsu_sai` | 8 | Clone das Sombras |
| `mass` | 8 | `jutsu` | 5 | Pulo de novo = mais uma leva |
| `charge` | 11 | `carregar`, `carregar_sai` | 5 |  |
| `rendan2` | 8 | `especial` | 11 |  |
| `kick` | 3 | `especial` | 11 |  |
| `clone_spin` | 3 | `jutsu` | 7 | pose de selo (corrigido na comparação visual; antes apontava para `ataque3`) |
| `rendan` | 3 | `especial`, `especial_sai` | 15 | Combo Uzumaki |
| `frog2` | 13 | `montado` | 8 |  |
| `frog` | 19 | `invocar` | 8 | sapo com arte própria |
| `frog_jump` | 1 | `montado` | 8 |  |
| `flying` | 10 | `montado` | 8 |  |
| `hiting` | 1 | `montado` | 8 | esmagada em área |
| `clone_hell` | 1 | `jutsu_curto`, `jutsu_curto_sai`, `gancho` | 11 | Clone Subterrâneo |
| `injured_mp` | 2 | `dano` | 7 |  |
| `catching2` | 4 | `agarrar`, `agarrar_golpe` | 16 |  |
| `picked_caught2` | 1 | `agarrado` | 6 |  |
| `dummy` | 1 | — | — | quadro interno do motor, sem desenho próprio |

**Resultado:** dos 66 estados, 63 têm animação nossa, 2 são efeito em folha própria (`fire`, `replacement`) e 1 é quadro interno do motor (`dummy`).
Diferença registrada: `sexy` (substituído por "Henge: Distração"; o desenho original não será feito). A conferência achou um estado sem equivalente, `dash_defend`, que foi implementado na hora (`Lutador.guardaNoAr`, teste novo em `naruto_completo.js`).
Todas as 70 animações nossas estão ligadas a pelo menos um estado do NTSD; as 19 tiras `_sai`, `ferido_entra`, `parado_ferido`, `jutsu_curto`, `rasengan_correr` e `carregar_item_parado` são acréscimos nossos dentro desses estados.

## Comparação VISUAL com as folhas do NTSD (2026-12-03, 6ª rodada) — o que a conferência por nome não mostrava
Um revisor recortou os desenhos de cada um dos 66 estados (`narutoY_0/2/3`, `frog2`) e pôs ao lado das nossas tiras (62 estados vistos em imagem).
**Resultado: 37 equivalentes, 15 parciais, 5 diferentes, 3 sem desenho nosso, 6 não se aplicam.** A tabela por nome acima continua valendo como
"toda mecânica tem animação"; o que segue é onde o MOVIMENTO desenhado é outro. Os desenhos do NTSD são só referência; nada foi copiado.

| Estado no NTSD | Lá | Aqui | Veredito |
|---|---|---|---|
| `punch` | 2 golpes: soco reto e um bote de corpo inteiro para a frente (derruba) | 2 socos (`ataque1`, `ataque2`) | PARCIAL: falta o bote |
| `super_punch` | giro de corpo com rastro e deslize baixo | chute alto reto (`ataque3`) | PARCIAL: outro golpe |
| `jump_attack` | soco no ar | chute lateral voador (`aereo`) | DIFERENTE |
| `jump_attack_kick` | corpo em bola girando | — | SEM DESENHO |
| `dash_attack`, `dash_attack2` | giro de corpo no pulo longo | mergulho horizontal (`pulo_longo_ataque`) | DIFERENTE |
| `rendan` | corpo em bola rolando com brilho | chute de calcanhar com salto (`especial`) | PARCIAL |
| `throw_lying_man` | giro de arremesso | empurrão com os dois braços (`arremessar`) | PARCIAL |
| `shuriken` | 6 quadros sacando e armando a Fūma das costas, depois o arremesso | só o arremesso (`arremessar_item`) | PARCIAL: falta o saque |
| `clone` | selo + clone saindo da terra com poeira + pulo de braço erguido | selo (`jutsu`); o clone subterrâneo usa `gancho` + folha `fx:terra` | PARCIAL |
| `frog`, `frog2`, `frog_jump`, `flying`, `hiting` | selos, salto em bola, Naruto MONTADO no sapo | selos + mão no chão (`invocar`); Naruto em pé na cabeça do sapo (`montado`) | PARCIAL |
| `catching`, `picked_caught` | segura com o braço esticado; a vítima gira e cai | agarra + joelhadas; a vítima fica em pé e a queda usa `caido` | PARCIAL |
| `dash_defend` | pose agachada no ar, braços abertos | a guarda de chão no ar | PARCIAL |
| `tree_jump` | (desenhos reaproveitados da Fūma) | impulso na parede (`pulo_parede`) | DIFERENTE |
| `clone_spin` | pose de selo | (estava ligado ao `ataque3` na tabela por nome; o certo é `jutsu`) | erro de mapa, arte existe |
| `kyubii` | vulto saindo de um monte de terra | pose de carga + labaredas | SEM DESENHO equivalente |
| `dash_weapon_atck` (pic 91), `rasenganshuriken2` (pic 36) | Naruto de outra roupa com shuriken de vento: restos de outra versão do personagem | — | SEM DESENHO (fora do Naruto clássico) |

**O que é decisão de projeto, não falta:** nossos golpes foram desenhados como artes marciais do anime (socos, chutes, voadora), não como os giros em bola do
Little Fighter 2. Trocar ou acrescentar esses movimentos muda a coreografia do personagem: fica para o usuário decidir quais ele quer
(candidatos: soco no ar, bote do 2º soco, giro do 3º golpe, saque da Fūma, Naruto montado no sapo).
**Tentado nesta rodada:** o saque da Fūma (1 geração): veio com um bastão desenhado na mão e o corpo de costas; descartado.

## 7ª rodada (2026-12-03) — movimentos do NTSD acrescentados depois da comparação visual
A meta do usuário é "todas as animações que faltam com relação às do NTSD", então os movimentos que a comparação visual mostrou faltar entraram como
**acréscimos**: nenhum golpe que já existia mudou de comando nem de desenho.

| Estado no NTSD | Movimento acrescentado | Comando | Animação (quadros) |
|---|---|---|---|
| `jump_attack` (soco no ar) | **Soco no ar** | no pulo normal, Cima + Ataque (sem Cima continua a voadora) | `aereo_soco` (3) |
| `jump_attack_kick`, `dash_attack`/`dash_attack2`, `rendan` (corpo girando) | **Giro no ar** | Ataque de novo durante o soco no ar, a voadora ou a voadora dupla; 1 por pulo | `giro_ar` (4, laço) |
| `punch`, 2ª parte (bote de corpo inteiro) | **Bote** | soco, soco, Cima + Ataque | `bote` (4) |
| `super_punch` (giro com deslize baixo) | **Giro baixo** (rasteira) | soco, soco, Baixo + Ataque | `giro_baixo` (5) |
| `shuriken` (saque da Fūma) | saque antes do arremesso da Shuriken Fūma | Defesa → Frente → Ataque (o mesmo) | `fuuma` (7) |
| `frog2`/`frog_jump`/`flying` (Naruto montado) | Naruto agachado, segurando-se no sapo, durante o preparo e o salto | — | `montado_salto` (4) |
| `dash_defend` (guarda no ar) | pose própria de bloqueio no ar | Defesa no pulo longo | `defesa_ar` (2) |

**Continuam diferentes por decisão registrada:** `sexy` (substituído); `tree_jump` (lá reaproveita desenhos da Fūma; aqui é o impulso na parede);
`throw_lying_man` (lá é um giro; aqui um empurrão com os dois braços); `catching`/`picked_caught` (lá a vítima gira e cai; aqui usa as tiras de queda);
`clone` (lá o clone sai da terra num desenho do próprio Naruto; aqui é o `gancho` + a folha `fx:terra`); `kyubii` e os dois estados de outra versão do personagem
(`dash_weapon_atck` pic 91, `rasenganshuriken2`), que não fazem parte do Naruto clássico. O 3º golpe do combo (`ataque3`, chute alto) e a voadora continuam como eram:
os equivalentes do NTSD entraram ao lado deles.
**Contagem depois dos acréscimos (minha, sobre a tabela do revisor):** dos 23 estados que ele marcou como parcial, diferente ou sem desenho, 14 ficaram cobertos pelos
movimentos acima (`punch`, `super_punch`, `jump_attack`, `jump_attack_kick`, `dash_attack`, `dash_attack2`, `rendan`, `shuriken`, `frog`, `frog2`, `frog_jump`, `flying`,
`hiting`, `dash_defend`), 1 era erro de mapa (`clone_spin`) e 8 ficam como diferença registrada. Essa recontagem não foi refeita por revisor.

## 8ª rodada (2026-12-03) — as diferenças que ainda dava para fechar
| Estado no NTSD | O que entrou | Como |
|---|---|---|
| `clone` / `clone_hell` (clone saindo da terra) | o clone do Clone Subterrâneo agora **sobe do chão** em dois quadros antes do gancho | tira `gancho` com 7 quadros (os dois primeiros afundados, opção `ajusteY`), sob a folha `fx:terra`; soco no tique 6, como antes |
| `picked_caught` (vítima gira e cai) | a vítima do arremesso **voa girando** e, ao tocar o chão, cai na tira de queda | animação `arremessado` (fallback `caido`), tocada por `Lutador.lancar` |
| `throw_lying_man` (arremesso com giro) | **arremesso para trás**: Trás + Ataque (ou Pulo) agarrando vira o corpo e solta girando | animação `arremessar_giro` (fallback `arremessar`) + `arremessar_giro_sai`; o arremesso para a frente continua igual |

**Ficam como diferença, com o motivo:**
- `sexy`: substituído por "Henge: Distração" (decisão do usuário); o desenho original não será feito.
- `tree_jump`: o NTSD reaproveita dois desenhos da Fūma; aqui há o impulso na parede com tira própria (`pulo_parede`).
- `catching`: lá o agarrão mostra o braço esticado com uma bola na mão; aqui é agarrão + joelhadas (`agarrar`, `agarrar_golpe`).
- `kyubii` (pic 130): lá é um vulto saindo de um monte de terra; aqui a Kyuubi é a pose de carga com as labaredas (`fx:carga_kyuubi`).
- `dash_weapon_atck` (pic 91) e `rasenganshuriken2` (pic 36): desenhos de OUTRA versão do personagem (roupa vermelha e preta, shuriken de vento) que sobraram no arquivo
  do Young Naruto; não fazem parte do Naruto clássico.
**Recontagem (minha, não refeita por revisor):** dos 23 estados que o revisor marcou como parcial, diferente ou sem desenho, 17 estão cobertos por movimento próprio,
1 era erro de mapa (`clone_spin`) e 5 ficam como diferença registrada acima (com `sexy`, 6 estados fora do alcance por decisão).
