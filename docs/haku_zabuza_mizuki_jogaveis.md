# Haku, Zabuza e Mizuki jogáveis — golpes únicos e fila de arte (Frente 1, 2026-12-07)

Pedido do usuário (/goal): "Faça o iruka e o restante dos personagens jogáveis. Lembre que o estilo de combo de cada um deve ser
diferente e único". Os três estão no roster (desafios `haku_rank_s`, `zabuza_demonio`, `mizuki_traidor`), mas só têm os 3–5 golpes de
inimigo dentro de `data/characters/<id>.json` e nenhum `data/golpes/<id>.json`.

Base: `docs/DESIGN_v0.2.md` §4.5 (Mizuki), §4.7 (Zabuza), §4.8 (Haku). Abaixo, só o que **muda** para nenhum golpe repetir outro ninja
(conferido contra os 11 jogáveis prontos: Naruto, Sasuke, Sakura, Iruka, Kakashi, Lee, Dosu, Zaku, Kin, Gaara, Itachi).

## 1. Estilo de cada um (o que o jogador sente)
| Ninja | Estilo | Combo do J |
|---|---|---|
| **Zabuza** | lento, pesado e de alcance enorme; cada golpe da Kubikiribōchō empurra; névoa e água | **3 golpes** largos e lentos (Espada Decapitadora → Corte ascendente → Golpe do carrasco, que derruba). É o único combo de 3 golpes "de espada pesada". |
| **Haku** | o mais rápido do jogo; gelo, espelhos, agulhas em linha reta e pontos vitais (paralisa) | **4 golpes** curtos: Estocada de senbon → Palma → Chute alto → **Giro na Neve** (giro de calcanhar deslizando no gelo, deixa um rastro de gelo; anim `giro_neve`). |
| **Mizuki** | brigão sujo e traiçoeiro: soco, joelho, a Fūma gigante usada como porrete e como bumerangue, armadilhas | **3 golpes**: Soco sujo → Chute no estômago → **Pancada de Fūma** (golpeia com a Fūma fechada, derruba; anim `pancada_fuma`). |

## 2. Ajustes de unicidade sobre o DESIGN
**Haku** (a Kin já tem "Dança das Agulhas", "Chuva de Senbons" diagonal, senbons em leque e "Deslocamento Silencioso"):
- FJ: **Rastro de Gelo** no lugar de "Dança das Agulhas": 6 golpes deslizando sobre uma faixa de gelo (palma, joelho, 2 estocadas, giro, palma final pelas costas). Anim `rastro_gelo`.
- CJ: **Hyōton: Tsubame Fubuki** (andorinhas de gelo) no lugar da chuva diagonal: 5 andorinhas de gelo saem da mão erguida, sobem e caem em arco sobre os alvos. Anim `andorinhas_gelo`, fx `fx:andorinha_gelo`.
- L: senbons **em linha reta** (5 agulhas seguidas, perfuram), não em leque. Anim: a `jutsu` que já existe.
- BJ: **Chão Congelado** (a placa de gelo prende quem pisa; até 2). Anim `chao_congelado`, fx `fx:gelo_chao`.
- FK: **Salto pelo Espelho**: um espelho de gelo surge à frente, ele entra e sai de outro espelho atrás do alvo (agulhas no trajeto). Anim `salto_espelho`, fx `fx:espelho_gelo`.
- CK: Sensatsu Suishō (agulhas de água em volta do alvo, convergem). Anim `sensatsu`, fx `fx:agulha_agua`.
- BK: Lanças de Gelo em fila saindo do chão (lançam). Anim `lancas_gelo`, fx `fx:lanca_gelo`.
- U: Pontos Vitais (rajada de estocadas de senbon, paralisa 2 s). Anim `pontos_vitais`.
- Secreto `I+O → cima → baixo → L`: **Makyō Hyōshō** (espelhos em volta). Anim `makyo` (selo de uma mão) + `fx:espelho_gelo`.

**Zabuza** (o Kakashi já tem o Suiryūdan no FJ):
- CK: **Arremesso da Kubikiribōchō** no lugar do Suiryūdan: a espada gira no ar em linha, crava no fim e Zabuza a busca (ep. 7, ele a cravou na árvore). Enquanto a espada está fora, o J vira socos/chutes. Anim `arremesso_espada`, fx `fx:espada_girando`.
- L: Mizu Bunshin (clone de água surge atrás do alvo na névoa e dá 3 cortes). Anim `mizubunshin` (selo), fx `fx:clone_agua`.
- U: Guilhotina Demoníaca (giro de 360° com a espada). Anim `guilhotina`.
- FJ: Combo do Espadachim (corte, cabo, ascendente, giro, vertical). Anim `combo_espadachim`.
- CJ: Corte Ascendente e Queda (sobe com a espada e desce cortando em pé). Anim `corte_queda`.
- BJ: Suirō no Jutsu (prisão de água; a mão fica dentro da esfera, Zabuza não anda). Anim `suiro`, fx `fx:prisao_agua`.
- FK: Investida do Demônio (corre arrastando a espada, corte ao chegar — **em pé**, sem mergulho). Anim `investida_demonio`.
- BK: Suiton: Daibakufu (onda grande em leque à frente). Anim `daibakufu`, fx `fx:daibakufu`.
- I+O: Kirigakure (névoa 30 s) — reusa o selo do `mizubunshin`; névoa = `fx:nevoa` (camada no chão, não cega aliado).
- Secreto `I+O → baixo → cima → L`: Assassinato Silencioso (reusa `correr`, os 3 golpes e `guilhotina`).

**Mizuki** (o Naruto já tem "Fūma Shuriken" em linha reta):
- L: **Fūma Bumerangue**: a Fūma vai e **volta** (acerta duas vezes). Anim: a `jutsu` que já existe; fx `fx:fuuma`.
- CK: **Fūma Dupla** (as duas Fūma das costas: uma reta e uma em diagonal). Anim `fuma_dupla`.
- CJ: **Fūma em Arco**: lança para o alto e ela cai sobre o alvo. Anim `fuma_arco`.
- BK: **Henge Traiçoeiro** no lugar da "Emboscada Mortal" (substituição para trás já é do Itachi/Iruka): ele se transforma num aliado/inimigo comum
  (fumaça), os inimigos ignoram por ~2 s e o próximo golpe é uma facada de kunai com dano dobrado — como no anime, quando ele virou o Iruka. Anim `henge` + `fx:fumaca`.
- U: Corte Brutal (gira a Fūma aberta na mão em volta do corpo). Anim `corte_brutal`.
- FJ: Combo Impiedoso (soco, cotovelo, joelho, chute, corte de kunai). Anim `combo_impiedoso`.
- BJ: Makibishi (espalha estrepes no chão; lentidão 8 s). Anim `makibishi`, fx `fx:makibishi`.
- FK: Investida Selvagem (ombrada correndo + corte, **em pé**). Anim `investida_selvagem`.
- Forma Bestial (tigre, `I+O → baixo → baixo`): **segunda etapa**, depois do moveset normal (é um corpo novo inteiro).

## 3. Arte (Frente 1) — corpo pelo ChatGPT a partir da guarda de cada um, em pé, sem efeito colado no corpo
| Ninja | Tiras novas |
|---|---|
| Zabuza | `correr`, `aereo`, `carregar`, `vitoria`, `guilhotina`, `mizubunshin`, `combo_espadachim`, `corte_queda`, `suiro`, `investida_demonio`, `arremesso_espada`, `daibakufu` |
| Haku | `correr`, `pulo`, `pouso`, `aereo`, `carregar`, `vitoria`, `giro_neve`, `pontos_vitais`, `rastro_gelo`, `andorinhas_gelo`, `chao_congelado`, `salto_espelho`, `sensatsu`, `lancas_gelo`, `makyo` |
| Mizuki | `correr`, `aereo`, `carregar`, `vitoria`, `pancada_fuma`, `corte_brutal`, `combo_impiedoso`, `fuma_arco`, `makibishi`, `investida_selvagem`, `fuma_dupla`, `henge` |
Efeitos novos (folhas do ChatGPT): `fx:espelho_gelo`, `fx:andorinha_gelo`, `fx:gelo_chao`, `fx:lanca_gelo`, `fx:agulha_agua`, `fx:espada_girando`,
`fx:clone_agua`, `fx:prisao_agua`, `fx:daibakufu`, `fx:nevoa`, `fx:makibishi`. Já existem e servem: `fx:fuuma`, `fx:fumaca`, `fx:corte`, `fx:dragao_agua`.

## 4. Andamento
Ver `docs/ESTADO_PERSONAGENS.md` (seção 2026-12-07, Haku/Zabuza/Mizuki). **Arte completa:** todas as animações da tabela acima e os 11 efeitos
estão no jogo (2026-12-07). Forma Bestial do Mizuki (corpo novo) adiada pelo usuário em 2026-12-07.
