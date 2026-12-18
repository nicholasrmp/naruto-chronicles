# Matriz de conformidade v0.2 — design x implementação

Data: 2026-12-04 | Frente 4 (combate) | Tarefa P0 (diagnóstico somente leitura).
Fontes de requisito: `docs/DESIGN_v0.2.md` §3 (controles e combate), §4 (catálogo 4.1–4.25) e §6 (IA e sistemas).
Fontes de código: `src/combat/*.js`, `src/core/constantes.js` (CONTROLES), `src/core/Dados.js`, `data/characters/*.json`, `data/golpes/*.json`, `data/roster.json`, `data/inimigos.json`; `src/stages/*.js` só para limpeza e pausa.

## Como ler
- **Estados:** `implementado` = existe no código (leitura; não houve execução); `parcial` = existe só em parte; `ausente` = não existe; `divergente` = existe, mas faz outra coisa do que o design pede; `não verificável` = depende de execução ou de regra que não existe para testar.
- **Valores numéricos** (dano, custo): quando o golpe existe e só o número difere, conta como `parcial`. Custos efetivos foram calculados com a mesma mesclagem de `src/core/Dados.js` (modelo `genin` ← personagem ← `data/golpes`); um golpe sem custo próprio herda o do modelo.
- **Cooldown:** nenhum golpe declara cooldown. Só existem recargas fixas de Kawarimi e Shunshin (`src/combat/Lutador.js:40, 68`).
- **Slots de personagem:** U = `especial`; L = `jutsu`; Frente/Cima/Baixo J = `sequencia`, `sequencia_cima`, `sequencia_baixo`; Frente/Cima/Baixo K = `sequencia_pulo`, `sequencia_cima_pulo`, `sequencia_baixo_pulo` (mapeamento em `src/combat/ControleJogador.js:23-31`).
- Personagens do catálogo sem `data/characters/<id>.json` aparecem com uma linha `ausente`.

## Seção 3 — Controles e combate

| Requisito | Estado | Evidência (arquivo:linha) | Nota curta |
|---|---|---|---|
| J: ataque (botão) | implementado | src/core/constantes.js:14; src/combat/ControleJogador.js:198-215; src/combat/Lutador.js:464-493 | Combo ataque1→2→3 pela chave `proximo` (data/characters/_modelos/genin.json:31,45; Lutador.js:1247). |
| K: pulo | implementado | src/core/constantes.js:14; src/combat/ControleJogador.js:176-197; src/combat/Lutador.js:414-425 | Pulo com altura z própria; pulo na parede em Lutador.js:428-450. |
| I: defesa | implementado | src/core/constantes.js:14; src/combat/ControleJogador.js:174; src/combat/Lutador.js:518-528, 832-841 | Defesa reduz o dano a 15% (Lutador.js:841) e gasta a guarda (Lutador.js:835-837). |
| U: especial (tecla) | implementado | src/core/constantes.js:14; src/combat/ControleJogador.js:217; src/combat/Lutador.js:516 | Ataque+Pulo juntos também viram especial (ControleJogador.js:208-212). O conteúdo de cada U está na Seção 4. |
| O: recuperação de chakra (tecla) | ausente | src/core/constantes.js:11-20 (sem O em p1 nem p2); busca por O em src/combat e src/core sem resultado | Não existe tecla O. |
| L: jutsu (slot 1 de 7) | implementado | src/core/constantes.js:14; src/combat/ControleJogador.js:216; src/combat/Lutador.js:515 | Chama o golpe `jutsu` de cada personagem. |
| Slot 2: I+Frente+J | implementado | src/combat/ControleJogador.js:25, 87-111, 201-206 | Mecanismo pronto (chave `sequencia`). Só 4 personagens têm a chave (Naruto, Sasuke, Sakura, Iruka; ver Seção 4). |
| Slot 3: I+Cima+J | implementado | src/combat/ControleJogador.js:29, 87-111 | Mecanismo pronto (chave `sequencia_cima`). Só o Naruto tem a chave. |
| Slot 4: I+Baixo+J | implementado | src/combat/ControleJogador.js:27, 87-111 | Mecanismo pronto (chave `sequencia_baixo`). Só o Naruto tem a chave. |
| Slot 5: I+Frente+K | implementado | src/combat/ControleJogador.js:26, 184-187 | Mecanismo pronto (chave `sequencia_pulo`). Só o Naruto tem a chave. Pulo que fecha a sequência não pula (ControleJogador.js:185-187). |
| Slot 6: I+Cima+K | implementado | src/combat/ControleJogador.js:30, 184-187 | Mecanismo pronto (chave `sequencia_cima_pulo`). Só o Naruto tem a chave. |
| Slot 7: I+Baixo+K | implementado | src/combat/ControleJogador.js:28, 184-187 | Mecanismo pronto (chave `sequencia_baixo_pulo`). Só o Naruto tem a chave. |
| I+O: amplificação, forma e secreto | ausente | src/core/constantes.js:11-20; src/combat/ControleJogador.js:23-31 | Nenhum comando I+O no código. |
| Sequências I+O de 4 passos (secretos) | ausente | src/combat/ControleJogador.js:23-31 | Todas as sequências têm 3 passos (ex.: defesa, frente, ataque); o design pede I+O→baixo→baixo→L (4 entradas). |
| Parser: janela configurável | parcial | src/combat/ControleJogador.js:13-14 | Janela fixa de 25 quadros e buffer de 12. Não há configuração por personagem. |
| Parser: prioridade para sequência mais longa | parcial | src/combat/ControleJogador.js:23-31, 90 | A prioridade é a ordem da lista (for sobre SEQUENCIAS), não o tamanho. Como todas têm 3 passos, a regra não se manifesta. |
| Carga de chakra (no design: O) | divergente | src/combat/ControleJogador.js:24, 158-164; src/combat/Lutador.js:322-331, 1088-1094 | A carga é a sequência I→K→J (defesa, pulo, ataque). Pulo durante a carga chama kyuubi() (ControleJogador.js:160; Lutador.js:334-349). |
| Movimento horizontal e profundidade | implementado | src/combat/Lutador.js:278-306, 288 | Profundidade y com fator 0,6 da velocidade; limites de chão em limitesX(). |
| Salto com altura separada (z) | implementado | src/combat/Lutador.js:35, 414-425, 1029-1031 | Gravidade 1400 px/s² no eixo z. |
| Hitbox e hurtbox | implementado | src/combat/Lutador.js:36, 1352-1361 | Hitbox = caixa do golpe (x, profundidade, alturaMax) na janela ativa; hurtbox = 24 px. Sem hitbox por quadro (ver S17). |
| Knockback | implementado | src/combat/Lutador.js:849, 876 | Empurrão = golpe.empurrao (padrão 8). |
| Lançamento (agarrar e arremessar) | implementado | src/combat/Lutador.js:637-662, 685-710 | Só o jogador agarra por padrão (Lutador.js:637); inimigo precisa de ia.agarra, que nenhum JSON define. |
| Queda | implementado | src/combat/Lutador.js:879-883, 1076-1085 | Estado 'caido' (40 quadros, Lutador.js:1081); impulso vertical de 260 (Lutador.js:880). |
| Recuperação (levantar e recuperar no ar) | implementado | src/combat/Lutador.js:402-412, 1083; src/combat/ControleJogador.js:179 | Pulo durante a queda recupera no ar (uma vez por queda); levantar com invulnerabilidade (Lutador.js:1083). |
| Invulnerabilidade breve | implementado | src/combat/Lutador.js:828, 375, 407, 616, 930, 1083 | Janelas em código (shunshin 10, recuperar 32, kawarimi 40, levantar 45 quadros), não em dados. |
| Defesa perfeita | parcial | src/combat/Lutador.js:897-904 | Só existe o Kawarimi (troca de lugar, custo 15) se a Defesa foi apertada até 6 quadros antes. Sem contra-ataque nem defesa perfeita. |
| Quebra de guarda | implementado | src/combat/Lutador.js:835-839, 878, 884-886, 995 | Guarda gasta pelo dano bruto; quebrada vai a 'defesa_quebrada' (34 quadros); regenera 30/s fora da defesa. |
| Superarmadura | parcial | src/combat/Lutador.js:857-861 | Só a armadura da forma (golpe fraco não interrompe). Não há superarmadura por tempo ou por golpe (Iruka U, Mizuki U, Tigre). |
| Cancelamentos | parcial | src/combat/Lutador.js:415, 453-458; src/combat/ControleJogador.js:210 | Cancelamentos pontuais (Pulo corta a estocada do Rasengan; cancelarPulo). Sem tabela de cancelamento por golpe (S19). |
| Combos aéreos | parcial | src/combat/Lutador.js:476-485, 497-503 | Até dois ataques no ar (aereo ou aereo_soco, depois giro_ar uma vez por pulo). Sem cadeia de combo aéreo. |
| Chefes resistem a stun | ausente | src/combat/Lutador.js:827-892 (atordoado em :889 sem checar chefe) | Chefe é atordoado como qualquer inimigo. |
| Chefes resistem a agarre | implementado | src/combat/Lutador.js:644; src/stages/StageScene.js:403 | Chefe não é agarrado (a.chefe, a.def.chefe ou ia.imuneAgarrar). |
| Chefes resistem a instakill | não verificável | busca por instakill em src/ e data/ sem resultado | Não há mecanismo de instakill para resistir. A proteção só importa quando existirem os secretos (Kamui, Totsuka, Yasaka). |
| Hitstop sem congelar co-op | implementado | src/combat/Lutador.js:259-264, 976-981, 1240-1242; src/stages/StageScene.js:283-299 | Pausa é por lutador (congelado); a cena não para. Eventos.js:83 congela só o chefe guardado pelo roteiro. |
| Recuperar chakra (regeneração e ganho) | parcial | src/combat/Lutador.js:1022-1026 (regenChakra), 1236 (ganho por acerto, padrão 2) | Regeneração e ganho por acerto existem; sem tecla O e sem recuperação por derrota (ex.: Shino). |
| Faixas de duração (P: básico 0,2–0,4 s; jutsu 0,4–3 s; forma 30–60 s) | parcial | data/characters/_modelos/genin.json:19-47; data/golpes/naruto.json:347 | Básico e jutsu cabem na faixa (Naruto ataque1 = 8+6+6 = 20 quadros ≈ 0,33 s). A forma Kyūbi dura 15 s (naruto.json:347), abaixo de 30–60 s. |

## Seção 6 — Sistemas

| Sistema | Estado | Evidência (arquivo:linha) | Nota curta |
|---|---|---|---|
| S1 Arquétipos de IA (melee, artilheiro, assassino, tanque, defensor, invocador, armadilheiro, suporte, animal, elite, chefe) | parcial | src/combat/IAInimigo.js:18, 107-143; data/characters/*.json (ia.tipo, distanciaTiro) | Só 'parado', 'agressivo' e o atirador (distanciaTiro). Sem campo de arquétipo nem os demais arquétipos. |
| S2 Estados de IA (patrulha, detectar, aproximar, preparar, atacar, recuperar, defender, stagger, fugir, derrotado) | parcial | src/combat/IAInimigo.js:90-94, 145-161, 164-168, 170-186, 148; src/combat/Lutador.js:1586-1596 | Sem máquina de estados nomeada. Há aproximar, atacar, recuar e defender por código. Sem patrulha, detecção, fuga nem stagger. 'derrotado' = KO (Lutador.js:1586). O 'fugir' em src/stages/Eventos.js:262 é de figurante, não de IA. |
| S3 Coordenador de ataques simultâneos | implementado | src/combat/IAInimigo.js:11-12, 34-38, 50-66, 70-73 | Máximo de atacantes por alvo (maxAtacantes, padrão 2), intervalo mínimo entre começos de ataque e golpe não repetido por tipo. Os demais rodeiam na distância de espera (IAInimigo.js:26, 171). |
| S4 Veneno | ausente | busca por veneno em src/combat, src/stages, src/core sem resultado | Sem efeito de veneno. |
| S5 Paralisia | ausente | busca por paralis* sem resultado | Sem paralisia (pedida pelo Chidori do Sasuke e pelos Pontos Vitais do Haku). |
| S6 Lentidão | ausente | busca por lentid* sem resultado | Sem lentidão (pedida pelo makibishi do Mizuki BJ e pelo Ninken do Kakashi CK, chefe lento). |
| S7 Congelamento | ausente | src/combat/Lutador.js:126, 262 usa 'congelado' só para pausa de impacto | Sem status de congelamento. 'congelado' no código é hitstop. |
| S8 Sono | ausente | busca por sono sem resultado | Sem efeito de sono (Nehan Shōja, Kabuto BK). |
| S9 Molhado | ausente | busca por molhad* sem resultado | Sem molhado (Suiryūdan, Zabuza CK, Kakashi FJ). |
| S10 Queimadura | parcial | src/combat/Lutador.js:152, 855, 988-992, 1621-1624 | Golpe com efeito 'fogo' deixa 30 quadros de 'queimando': só pisca e efeito visual, sem dano por tempo. |
| S11 Bloqueio de chakra | ausente | src/combat/Lutador.js:850-853 (drenaChakra); busca por drenaChakra em data/ sem resultado | Há drena de chakra (quem leva perde, o atacante ganha metade), mas nenhum golpe usa a flag. Não é bloqueio. |
| S12 Imunidade configurável por status | ausente | src/combat/Lutador.js:644 (só agarre: chefe ou ia.imuneAgarrar) | Sem campo de imunidade por status. |
| S13 Dano único por evento (clones e duplas) | parcial | src/combat/Lutador.js:1218-1225; src/combat/Clones.js:41, 121, 128; src/combat/Projetil.js:45-46, 88-89, 114 | Cada golpe, clone e projétil acerta cada alvo uma vez. Não há duplas, então não há regra para dano dividido. |
| S14 Ownership e limpeza de invocações e clones ao trocar de fase | parcial | src/combat/Lutador.js:171-186 (fase:fim e listener removido no shutdown); src/combat/Lutador.js:1598-1608 (destruir limpa projeteis); src/combat/Invocacao.js:162-166, 262-265; src/stages/StageScene.js:514-520, 301-302 | Há limpeza de invocações em fase:fim e de projéteis em destruir(). Ao trocar de fase, sprites e clones dependem do Phaser (não há varredura explícita). Não verificado em execução. |
| S15 Dupla com ownership (Gōzu/Meizu, Kiba/Akamaru) | ausente | src/stages/StageScene.js:440 (grupos separados); src/ui/HudScene.js:284 (barra conjunta só para HUD de chefe) | Não há dupla jogável, HP compartilhado nem corrente. |
| S16 Dados de golpe separados do personagem (data/golpes/<id>.json) | implementado | src/core/Dados.js:4-5, 33-46; data/golpes/index.json:3-12 | Mescla modelo ← personagem ← golpes. Existem 8 arquivos (naruto, sasuke, sakura, iruka, rock_lee, gaara, itachi, kakashi). |
| S17 Campos de golpe: animação, hitbox, dano, custo, deslocamento, efeitos, interrupção | parcial | src/combat/Lutador.js:570-596 (usarGolpe), 1190-1257 (atualizarGolpe), 1352-1361 (caixa), 1207 (avanco), 855 (efeito), 835 (quebraDefesa) | Hitbox é uma caixa por golpe (não por quadro). Efeito só 'fogo'. Interrupção = derruba/quebraDefesa/atordoamento. |
| S18 Cooldown por golpe | ausente | busca por cooldown em data/ e src/ sem resultado; src/combat/Lutador.js:570-596 não checa | Só há recarga de Kawarimi (Lutador.js:40) e Shunshin (Lutador.js:68). |
| S19 Campos de cancelamento e colisão de objeto no golpe | ausente | busca por cancel* e colis* em data/golpes e data/characters sem resultado | Sem campos declarados. |
| S20 Fallback de golpe para chefe | ausente | data/golpes/*.json e data/characters/*.json sem campo de fallback | Chefe usa o mesmo golpe; não há alternativa declarada (ex.: Omote Renge). |

## Seção 4 — Catálogo de personagens (4.1–4.25)

Colunas: slot | o que o design pede | o que existe hoje (chave do golpe: nome) | estado | evidência. Linhas de amplificação, forma, secreto, passiva e custos só aparecem quando o design as define.

### 4.1 Naruto Uzumaki (clássico)

**JSON? arte? roster?** JSON: sim (data/characters/naruto.json + data/golpes/naruto.json). Arte: sim (tiras completas em assets/characters/naruto/, inclui k1_*). Roster: sim (inicial).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Rendan: 4 clones lançam; chute final em área; versão de chefe | especial 'Combo Uzumaki Naruto': clones em cerco x4 (dano 22 cada) e dano 110 no final; sem chute descendente nem versão de chefe; custo 80 herdado do modelo | parcial | data/golpes/naruto.json:32-56; data/characters/_modelos/genin.json:115 |
| L (jutsu) | 2 clones autônomos 8 s; máx. 2; somem com 1 golpe | jutsu 'Jutsu Clone das Sombras': 2 clones por 600 quadros (10 s), maxVivos 6 e reforço +2; custo 30 herdado | parcial | data/golpes/naruto.json:5-31 (duracao:16, maxVivos:28); src/combat/Clones.js:18 (clone não leva golpe) |
| Frente J (I+F+J) | Fūma: projétil horizontal perfurante; quebra frágeis | sequencia 'Shuriken Fūma': projétil fuuma que atravessa (dano 60); sem quebra de frágeis | parcial | data/golpes/naruto.json:57-81 (atravessa:76) |
| Cima J (I+C+J) | Clone subterrâneo sob o alvo, uppercut | sequencia_cima = 'Henge: Distração' (dano 5, atordoamento 80, fumaça). O Clone Subterrâneo está no Baixo J | divergente | data/golpes/naruto.json:144-160; Clone Subterrâneo em :118-143 (embaixo:133) |
| Baixo J (I+B+J) | Oiroke: distração 2 s, +15% dano recebido, sem dano | sequencia_baixo = 'Clone Subterrâneo' (dano 70). Oiroke não existe | divergente | data/golpes/naruto.json:118-143 |
| Frente K (I+F+K) | Arremesso de clone pelo braço; chute voador; fumaça | sequencia_pulo = 'Rasengan' (carga, ajudante, corrida). Arremesso de clone não existe | divergente | data/golpes/naruto.json:82-117 |
| Cima K (I+C+K) | Sapo médio: salto e aterrissagem em área, controlável | sequencia_cima_pulo = 'Kuchiyose: Sapo' (invocação controlável, distância 70, salto 140); custo 70 (design 18). Flag 'secreto': true faz a UI esconder o nome | parcial | data/golpes/naruto.json:161-186 (secreto:185; custo:168); src/ui/golpes.js:30; src/combat/Invocacao.js:1-12 |
| Baixo K (I+B+K) | Rasengan: clone ajuda a carga; multihit; knockback | sequencia_baixo_pulo = 'Jutsu Clone das Sombras' (cópia do L, custo 30). O Rasengan está no Frente K, com carga interrompível (Lutador.js:1105-1121) | divergente | data/golpes/naruto.json:187-219 |
| Amplificação (I+O) | Kyūbi: 30 s, 15 chakra, +20% dano físico e de jutsu | Não há I+O. Pulo na carga chama kyuubi(): paga 6% da vida e ganha 80% do chakra; sem duração nem buff de dano | divergente | src/combat/ControleJogador.js:158-161; src/combat/Lutador.js:334-349; data/golpes/naruto.json:339-341 |
| Forma (uma cauda) | I+O→baixo→baixo; HP ≤30%; 60 s; moveset próprio | transformacoes.k1 'Manto da Raposa': gatilho Pulo na carga com HP ≤30%; duração 15 s; ataque x1,4; velocidade x1,2. Golpes trocados: U Fúria da Raposa, L Explosão de Chakra, FJ Garra de Chakra, CJ Rugido, BJ Braço de Chakra, FK Rasengan da Raposa, BK removido (null); CK do sapo permanece | divergente | data/golpes/naruto.json:342-455 (vidaMaxima:346, duracao:347, null:453); src/combat/Lutador.js:354-363 |
| Secreto Gamabunta | I+O→baixo→cima→L: sapo no fundo, 10 s | ausente (sem comando de 4 passos) | ausente | src/combat/ControleJogador.js:23-31 |
| Secreto Fúria da Kyūbi | I+O→cima→baixo→L: garras, Rasengan final | ausente | ausente | data/golpes/naruto.json (sem entrada de secreto de forma) |
| Custos e cooldowns | U/L/FJ/CJ/BJ/FK/CK/BK = 12/10/8/8/6/10/18/25; cooldowns 5/4/3/3/6/3/7/7 s | custos efetivos por chave: especial 80; jutsu 30; sequencia 20; sequencia_baixo 25; sequencia_cima 20; sequencia_pulo 25; sequencia_cima_pulo 70; sequencia_baixo_pulo 30. Cooldown não existe | parcial | data/golpes/naruto.json:64,89,125,152,168,194; data/characters/_modelos/genin.json:97,115 |

### 4.2 Sasuke Uchiha

**JSON? arte? roster?** JSON: sim (data/characters/sasuke.json + data/golpes/sasuke.json). Arte: não (só _antigo, _referencia e pixellab.json em assets/characters/sasuke/). Roster: sim (inicial).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Shishi Rendan: lança, combo aéreo, chute descendente | especial 'Rendan do Leão': golpe genérico do modelo (dano 180, custo 80), sem combo aéreo | parcial | data/golpes/sasuke.json:23; data/characters/_modelos/genin.json:108-125 |
| L (jutsu) | Katon Gōkakyū: bola de fogo | jutsu 'Estilo Fogo: Jutsu Bola de Fogo': projétil bola com efeito fogo (dano 90, custo 30 herdado) | implementado | data/golpes/sasuke.json:5-22 (projetil:10; efeito:21) |
| Frente J (I+F+J) | Hōsenka: 5 bolas, algumas com shuriken | sequencia 'Shuriken': 3 shurikens (dano 22, custo 10); sem bolas de fogo | parcial | data/golpes/sasuke.json:24-43 |
| Cima J (I+C+J) | Lançamento de shurikens em salto diagonal | ausente (sem chave sequencia_cima) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Baixo J (I+B+J) | Fios de aço que prendem; sinergia com Ryūka | ausente (sem chave sequencia_baixo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Frente K (I+F+K) | Investida Relâmpago: 2 socos e chute giratório | ausente (sem chave sequencia_pulo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Cima K (I+C+K) | Katon Ryūka: linha de fogo pelos fios | ausente (sem chave sequencia_cima_pulo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Baixo K (I+B+K) | Chidori: carga, avanço, paralisia | ausente (sem chave sequencia_baixo_pulo; paralisia ausente, S5) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Amplificação (I+O) | Sharingan 20 s; selo 1 (HP ≤60%) e selo 2 (HP ≤30%) por I+O | ausente (sem I+O) | ausente | src/core/constantes.js:11-20 |
| Forma (selo 2) | HP ≤30%; 40 chakra; 60 s; moveset próprio de 8 golpes | ausente (sem entrada transformacoes para sasuke) | ausente | data/golpes/sasuke.json (sem transformacoes) |
| Secreto | I+O→frente→cima→L Predição Absoluta: inimigos 50% mais lentos, 10 s | ausente | ausente | data/golpes/sasuke.json (sem secreto) |

### 4.3 Sakura clássica

**JSON? arte? roster?** JSON: sim (data/characters/sakura.json + data/golpes/sakura.json). Arte: não (só referência e pixellab.json). Roster: sim (inicial).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | SHANNARŌ!: soco (Inner Sakura só visual) | especial 'Kunai com Selo Explosivo': projétil kunai com explode (raio 56, dano 110); custo 65. O soco não existe aqui | divergente | data/golpes/sakura.json:6-23; src/combat/Projetil.js:126-131 |
| L (jutsu) | 3 kunais em leque | jutsu 'Shannarō!': golpe corpo a corpo genérico (dano 90, custo 22), sem kunais | divergente | data/golpes/sakura.json:5; data/characters/_modelos/genin.json:90 |
| Frente J (I+F+J) | Combo da Determinação: soco, cotovelo, chute | sequencia 'Shuriken': 3 shurikens (dano 20, custo 10); sem combo | divergente | data/golpes/sakura.json:24-43 |
| Cima J (I+C+J) | Chute ascendente | ausente (sem chave sequencia_cima) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Baixo J (I+B+J) | Armadilha explosiva: fio ou tag, máximo 3 | ausente (sem chave sequencia_baixo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Frente K (I+F+K) | Investida de precisão: esquiva e palma | ausente (sem chave sequencia_pulo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Cima K (I+C+K) | Ilusão de pétalas: desorienta | ausente (sem chave sequencia_cima_pulo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Baixo K (I+B+K) | Kai: remove efeitos próprios e aliados | ausente (sem chave sequencia_baixo_pulo; efeitos de status ausentes, S4-S9) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Amplificação (I+O) | Controle Perfeito 30 s: -30% custo, +40% recuperação | ausente (sem I+O) | ausente | src/core/constantes.js:11-20 |

### 4.4 Iruka

**JSON? arte? roster?** JSON: sim (data/characters/iruka.json + data/golpes/iruka.json). Arte: não (só referência e pixellab.json). Roster: sim (inicial).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Determinação do Professor: kunai, chute, superarmadura | especial 'Chuva de Kunai': 10 kunais (dano 60); custo 80 herdado; sem superarmadura | divergente | data/golpes/iruka.json:23-39; data/characters/_modelos/genin.json:115 |
| L (jutsu) | Substituição: contra, tronco, reaparece atrás | jutsu 'Leque de Shuriken': 5 shurikens (dano 32, custo 30). A substituição só existe como Kawarimi geral da Defesa | divergente | data/golpes/iruka.json:5-22; src/combat/Lutador.js:897-934 |
| Frente J (I+F+J) | Combo Chūnin: soco, joelho, 2 cortes, chute | sequencia 'Kunai': 1 kunai (dano 35, custo 8); sem combo | divergente | data/golpes/iruka.json:40-52 |
| Cima J (I+C+J) | Chuva de 6 shurikens | ausente (sem chave sequencia_cima) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Baixo J (I+B+J) | 3 kunais explosivas sequenciais | ausente (sem chave sequencia_baixo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Frente K (I+F+K) | Investida com kunai e chute | ausente (sem chave sequencia_pulo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Cima K (I+C+K) | Contenção: selo imobiliza, chefe lento | ausente (sem chave sequencia_cima_pulo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Baixo K (I+B+K) | Barreira estacionária 5 s: reduz dano, bloqueia projéteis | ausente (sem chave sequencia_baixo_pulo) | ausente | data/characters/_modelos/genin.json (sem a chave) |
| Passiva (Instinto de Professor) | Aliado ≤30% HP: +25% resist., +15% vel., +30% defesa | ausente | ausente | data/golpes/iruka.json (sem passiva) |

### 4.5 Mizuki

**JSON? arte? roster?** JSON: sim (data/characters/mizuki.json, herda inimigo_comum). Arte: tiras parciais em assets/characters/mizuki/ (parado, andar, ataque1-2, jutsu, defesa, dano, caido, ko, levantando, pouso, pulo; sem especial, corrida, aereo; sem retrato). Roster: sim (desafio mizuki_traidor).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Corte Brutal: giro de shuriken gigante | ausente (inimigo_comum e mizuki.json não têm especial) | ausente | data/characters/mizuki.json:20-45; data/characters/_modelos/inimigo_comum.json:25-54 |
| L (jutsu) | Fūma lenta, perfurante | jutsu 'Shuriken Moinho de Vento': projétil fuuma que atravessa (dano 70, custo 30, velocidade 300) | parcial | data/characters/mizuki.json:21-45 |
| Frente J (I+F+J) | Combo impiedoso: soco, cotovelo, joelho, chute, corte | ausente (sem chave sequencia; só ataque1 e ataque2 de inimigo_comum) | ausente | data/characters/mizuki.json:46-54 |
| Cima J (I+C+J) | Shuriken giratória que lança | ausente | ausente | data/characters/mizuki.json (sem a chave) |
| Baixo J (I+B+J) | Makibishi: lentidão 8 s | ausente (sem chave; lentidão ausente, S6) | ausente | data/characters/mizuki.json (sem a chave) |
| Frente K (I+F+K) | Investida selvagem: ombro e corte | ausente | ausente | data/characters/mizuki.json (sem a chave) |
| Cima K (I+C+K) | Dupla Fūma: horizontal e diagonal | ausente | ausente | data/characters/mizuki.json (sem a chave) |
| Baixo K (I+B+K) | Emboscada mortal: troca de lugar atrás e corte | ausente | ausente | data/characters/mizuki.json (sem a chave) |
| Forma (Forma Bestial, I+O→baixo→baixo) | HP ≤30%; 40 chakra; 60 s; uma vez por fase; filler e frasco | ausente (sem I+O e sem transformacoes) | ausente | data/characters/mizuki.json (sem transformacoes) |
| Forma (Tigre) | +60% físico, passiva predatória 10/20/30% por faixa de HP | ausente | ausente | data/characters/mizuki.json (sem transformacoes) |

### 4.6 Kakashi Shippuden

**JSON? arte? roster?** JSON: sim (data/characters/kakashi.json + data/golpes/kakashi.json). Arte: não (só _antigo, _referencia, pixellab.json). Roster: sim (ryō 1200).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Raijū Tsuiga: lobo elétrico que busca o alvo | especial 'Corte Relâmpago': genérico, dano 240 e custo 80 herdado | divergente | data/golpes/kakashi.json:6; data/characters/_modelos/genin.json:108-125 |
| L (jutsu) | Gōkakyū (bola de fogo) | jutsu 'Mil Anos de Dor': corpo a corpo genérico (dano 90, custo 30) | divergente | data/golpes/kakashi.json:5 |
| Frente J (I+F+J) | Suiryūdan: dragão de água, molhado 5 s | ausente (sem chave sequencia; molhado ausente) | ausente | data/golpes/kakashi.json (sem a chave) |
| Cima J (I+C+J) | Raiden: clone e cabo elétrico varrem | ausente | ausente | data/golpes/kakashi.json (sem a chave) |
| Baixo J (I+B+J) | Shinjū Zanshu: enterra 4 s | ausente | ausente | data/golpes/kakashi.json (sem a chave) |
| Frente K (I+F+K) | Raiton Kage Bunshin: clone explode | ausente | ausente | data/golpes/kakashi.json (sem a chave) |
| Cima K (I+C+K) | Ninken: até 4 alvos 5 s; chefe lento | ausente | ausente | data/golpes/kakashi.json (sem a chave) |
| Baixo K (I+B+K) | Raikiri: carga, dash, descarga | ausente | ausente | data/golpes/kakashi.json (sem a chave) |
| Amplificação (Sharingan e Mangekyō) | I+O Sharingan 10 chakra (+1/s, máx. 45 s); I+O→baixo Mangekyō 20 (+2/s, máx. 30 s) | ausente (sem I+O) | ausente | src/core/constantes.js:11-20 |
| Secreto Kamui | I+O→trás→frente→L; requer Mangekyō; puxa e absorve | ausente | ausente | data/golpes/kakashi.json (sem secreto) |
| Passiva (copiar ninjutsu) | Copia ninjutsu com defesa perfeita; I+L usa o último | ausente | ausente | data/golpes/kakashi.json (sem passiva) |

### 4.7 Zabuza Momochi

**JSON? arte? roster?** JSON: sim (data/characters/zabuza.json). Arte: tiras em assets/characters/zabuza/ (parado, andar, ataque1-3, jutsu, defesa, dano, caido, ko, levantando, pouso, pulo; sem especial, corrida) e retrato. Roster: sim (desafio zabuza_demonio).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Guilhotina Demoníaca: giro de 360 graus | especial 'Ocultação na Névoa': genérico (dano 180, custo 80) | divergente | data/characters/zabuza.json:38 |
| L (jutsu) | Mizubunshin: clone de 3 cortes que surge atrás na névoa | jutsu "Estilo Água: Dragão d'Água": corpo a corpo genérico (dano 90, custo 30), sem clone | divergente | data/characters/zabuza.json:35 |
| Frente J (I+F+J) | Combo espadachim: 5 golpes direcionais | ausente (sem chave sequencia). O combo normal ataque1-3 existe, mas não é esta sequência | ausente | data/characters/zabuza.json:23-53 |
| Cima J (I+C+J) | Corte ascendente e queda | ausente (sem chave sequencia_cima) | ausente | data/characters/zabuza.json (sem a chave) |
| Baixo J (I+B+J) | Suirō: prisão 5 s, imóvel; J finaliza | ausente | ausente | data/characters/zabuza.json (sem a chave) |
| Frente K (I+F+K) | Investida Demônio: espada arrasta e corta | ausente | ausente | data/characters/zabuza.json (sem a chave) |
| Cima K (I+C+K) | Suiryūdan: deixa molhado | ausente (molhado ausente, S9) | ausente | data/characters/zabuza.json (sem a chave) |
| Baixo K (I+B+K) | Daibakufu: corrente ampla | ausente | ausente | data/characters/zabuza.json (sem a chave) |
| Amplificação (I+O Kirigakure) | 30 s; 20 chakra; detecção -60%; dano nas costas +35% | ausente (sem I+O) | ausente | src/core/constantes.js:11-20 |
| Secreto Assassinato Silencioso | I+O→baixo→cima→L; requer névoa; 10 s | ausente | ausente | data/characters/zabuza.json (sem secreto) |

### 4.8 Haku

**JSON? arte? roster?** JSON: sim (data/characters/haku.json). Arte: tiras em assets/characters/haku/ (parado, andar, ataque1-3, jutsu, defesa, dano, caido, ko, levantando; sem pulo, pouso, especial) e retrato. Roster: sim (desafio haku_rank_s).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Pontos Vitais: rush de senbon, ignora parte da defesa, paralisia 2 s | especial 'Espelhos Demoníacos de Gelo': genérico (dano 180, custo 80). Paralisia ausente | divergente | data/characters/haku.json:42-44 |
| L (jutsu) | 5 senbons em leque | jutsu 'Agulhas Senbon': 3 projéteis (dano 30, custo 20) | parcial | data/characters/haku.json:22-41 (quantidade:3) |
| Frente J (I+F+J) | Dança das Agulhas: 6 golpes, final atrás | ausente (sem chave sequencia) | ausente | data/characters/haku.json (sem a chave) |
| Cima J (I+C+J) | Chuva diagonal ajustável | ausente | ausente | data/characters/haku.json (sem a chave) |
| Baixo J (I+B+J) | Armadilha congelante 10 s; prende 3 s; máx. 2 | ausente (congelamento ausente, S7) | ausente | data/characters/haku.json (sem a chave) |
| Frente K (I+F+K) | Deslocamento pelo espelho: teleporte com senbons | ausente | ausente | data/characters/haku.json (sem a chave) |
| Cima K (I+C+K) | Sensatsu Suishō: agulhas de água convergem | ausente | ausente | data/characters/haku.json (sem a chave) |
| Baixo K (I+B+K) | Lanças de gelo: espinhos sequenciais, lançamento | ausente | ausente | data/characters/haku.json (sem a chave) |
| Secreto Makyō Hyōshō | I+O→cima→baixo→L: 12 espelhos, 15 s | ausente | ausente | data/characters/haku.json (sem secreto) |
| Passiva (senbons acumulados) | Até 5 stacks; no 5º, paralisia 2 s e consome | ausente | ausente | data/characters/haku.json (sem passiva) |

### 4.9 Gōzu e Meizu (dupla)

**JSON? arte? roster?** JSON: sim, mas só como dois inimigos (data/characters/irmao_demonio.json e irmao_demonio_meizu.json, listados em data/inimigos.json). Arte: tiras em assets/characters/irmao_demonio*/ (sem especiais). Roster: não (só 'gozu_meizu' em src/ui/elenco.js:8).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| Dupla (mecânica) | Dupla sempre presente; líder controlado; HP e chakra compartilhados | ausente: dois inimigos separados, com ataque1 e ataque2 cada (irmao_demonio.json:18, 26) | ausente | data/characters/irmao_demonio.json:18-26; src/stages/StageScene.js:440 |
| U (especial) | Guilhotina: cercam e puxam pela corrente | ausente | ausente | data/characters/irmao_demonio.json (sem especial) |
| L (jutsu) | Corrente Demoníaca: puxa o alvo, parceiro corta | ausente | ausente | data/characters/irmao_demonio.json (sem jutsu) |
| Frente J (I+F+J) | Combo de 6 golpes alternados e arremesso | ausente | ausente | data/characters/irmao_demonio.json (sem a chave) |
| Cima J (I+C+J) | Corrente ascendente (Meizu aéreo) | ausente | ausente | data/characters/irmao_demonio.json (sem a chave) |
| Baixo J (I+B+J) | Prisão de correntes 4 s; J aperta | ausente | ausente | data/characters/irmao_demonio.json (sem a chave) |
| Frente K (I+F+K) | Investida dupla: corrente esticada varre | ausente | ausente | data/characters/irmao_demonio.json (sem a chave) |
| Cima K (I+C+K) | Turbilhão: Meizu circula Gōzu | ausente | ausente | data/characters/irmao_demonio.json (sem a chave) |
| Baixo K (I+B+K) | Emboscada da poça: 5 s; crítico e veneno | ausente | ausente | data/characters/irmao_demonio.json (sem a chave) |
| Passiva (veneno) | Veneno 1–5 stacks; 1% do HP máximo por segundo | ausente (veneno ausente, S4) | ausente | data/characters/irmao_demonio.json (sem passiva) |

### 4.10 Shikamaru

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/shikamaru/). Roster: planejado (data/roster.json, planejados.loja).

Ausente (sem JSON de personagem; nada implementado).

### 4.11 Chōji

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/choji/). Roster: planejado (data/roster.json, planejados.loja e transformacoes_secretas).

Ausente (sem JSON de personagem; nada implementado).

### 4.12 Kiba e Akamaru

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/kiba/). Roster: planejado (data/roster.json, planejados.loja).

Ausente (sem JSON de personagem; nada implementado).

### 4.13 Shino

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/shino/). Roster: planejado (data/roster.json, planejados.loja).

Ausente (sem JSON de personagem; nada implementado).

### 4.14 Hinata

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/hinata/). Roster: planejado (data/roster.json, planejados.loja).

Ausente (sem JSON de personagem; nada implementado).

### 4.15 Neji

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/neji/). Roster: planejado (data/roster.json, planejados.loja).

Ausente (sem JSON de personagem; nada implementado).

### 4.16 Rock Lee

**JSON? arte? roster?** JSON: sim (data/characters/rock_lee.json + data/golpes/rock_lee.json). Arte: não (só _antigo, _referencia, pixellab.json). Roster: sim (ryō 1500).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Konoha Daisenpū | especial 'Lótus Primária': genérico (dano 180, custo 50) | divergente | data/golpes/rock_lee.json:6-7; data/characters/_modelos/genin.json:108 |
| L (jutsu) | Konoha Senpū: 2 chutes | jutsu 'Furacão da Folha': genérico (dano 90, custo 15) | divergente | data/golpes/rock_lee.json:5 |
| Frente J (I+F+J) | Combo Juventude | ausente (sem chave sequencia) | ausente | data/golpes/rock_lee.json (sem a chave) |
| Cima J (I+C+J) | Konoha Shōfū | ausente | ausente | data/golpes/rock_lee.json (sem a chave) |
| Baixo J (I+B+J) | Rasteira 360 | ausente | ausente | data/golpes/rock_lee.json (sem a chave) |
| Frente K (I+F+K) | Investida Relâmpago com chute | ausente | ausente | data/golpes/rock_lee.json (sem a chave) |
| Cima K (I+C+K) | Kage Buyō: lança e combo aéreo | ausente | ausente | data/golpes/rock_lee.json (sem a chave) |
| Baixo K (I+B+K) | Omote Renge: bandagens, giro, slam | ausente | ausente | data/golpes/rock_lee.json (sem a chave) |
| Amplificação (remoção de pesos e Portões) | I+O remove pesos (+30% mov.); I+O→cima Primeiro Portão 30 s; I+O→cima→cima Quinto Portão | ausente (sem I+O e sem transformacoes) | ausente | data/golpes/rock_lee.json (sem transformacoes) |
| Secreto Juventude Sem Limites | I+O→baixo→frente→L: forma 10 s, +50% movimento | ausente | ausente | data/golpes/rock_lee.json (sem secreto) |

### 4.17 Gaara

**JSON? arte? roster?** JSON: sim (data/characters/gaara.json + data/golpes/gaara.json). Arte: não (só _antigo, _referencia, pixellab.json; gaara_shukaku só referência). Roster: sim (ryō 3000).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Defesa Absoluta: areia protege e explode | especial 'Funeral de Areia': genérico (dano 180, custo 80). Esse nome é do secreto no design | divergente | data/golpes/gaara.json:9; data/characters/_modelos/genin.json:108 |
| L (jutsu) | Rajada de areia | jutsu 'Caixão de Areia': corpo a corpo com caixa própria (dano 90, custo 30), sem projétil | divergente | data/golpes/gaara.json:5-8 |
| Frente J (I+F+J) | Braço de areia: 3 golpes | ausente (sem chave sequencia) | ausente | data/golpes/gaara.json (sem a chave) |
| Cima J (I+C+J) | Pilar | ausente | ausente | data/golpes/gaara.json (sem a chave) |
| Baixo J (I+B+J) | Sabaku Kyū: até 3 alvos por 3 s | ausente | ausente | data/golpes/gaara.json (sem a chave) |
| Frente K (I+F+K) | Investida de areia | ausente | ausente | data/golpes/gaara.json (sem a chave) |
| Cima K (I+C+K) | Sabaku Sōsō: prioriza presos | ausente | ausente | data/golpes/gaara.json (sem a chave) |
| Baixo K (I+B+K) | Ryūsa Bakuryū: avalanche | ausente | ausente | data/golpes/gaara.json (sem a chave) |
| Amplificação (I+O Armadura) | 30 s; 15 chakra; +40% resist.; -10% movimento | ausente (sem I+O) | ausente | src/core/constantes.js:11-20 |
| Passiva (bloqueia 1 hit a cada 8 s) | Bloqueia um golpe normal a cada 8 s | ausente | ausente | data/golpes/gaara.json (sem passiva) |
| Forma (parcial, I+O→baixo→baixo) | HP ≤30%; 40 chakra; 60 s | ausente | ausente | data/golpes/gaara.json (sem transformacoes) |
| Secreto Shukaku total (I+O→cima→baixo→L) | Requer parcial; 50 chakra; 30 s | ausente | ausente | data/golpes/gaara.json (sem transformacoes) |
| Secreto Sabaku Taisō (I+O→frente→baixo→L) | Funeral de areia em área | ausente como secreto; o nome aparece no U | divergente | data/golpes/gaara.json:9 |

### 4.18 Kankurō

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/kankuro/). Roster: planejado (data/roster.json, planejados.loja).

Ausente (sem JSON de personagem; nada implementado).

### 4.19 Orochimaru

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/orochimaru/). Roster: planejado (data/roster.json, planejados.secretos).

Ausente (sem JSON de personagem; nada implementado).

### 4.20 Kabuto

**JSON? arte? roster?** JSON: não. Arte: não (sem pasta). Roster: não (só o _chefePlanejado em data/stages/telhados_konoha.json:99).

Ausente (sem JSON de personagem; nada implementado).

### 4.21 Itachi Uchiha

**JSON? arte? roster?** JSON: sim (data/characters/itachi.json, descrição '???'; golpes em data/golpes/itachi.json). Arte: não (só _antigo, _referencia, pixellab.json). Roster: sim (secreto, desafio itachi_secreto).

| Slot | O design pede | O que existe hoje (chave: nome) | Estado | Evidência (arquivo:linha) |
|---|---|---|---|---|
| U (especial) | Contra-ataque de corvos: reaparece atrás | especial 'Tsukuyomi': genérico (dano 180, custo 80). O Tsukuyomi do design é secreto | divergente | data/golpes/itachi.json:6 |
| L (jutsu) | Gōkakyū (bola de fogo) | jutsu 'Estilo Fogo: Bola de Fogo': corpo a corpo (sem projétil); dano 90, custo 30 | parcial | data/golpes/itachi.json:5 |
| Frente J (I+F+J) | Combo Uchiha | ausente | ausente | data/golpes/itachi.json (sem a chave) |
| Cima J (I+C+J) | Chuva de shurikens | ausente | ausente | data/golpes/itachi.json (sem a chave) |
| Baixo J (I+B+J) | Genjutsu de corvos | ausente (genjutsu não existe no código) | ausente | data/golpes/itachi.json (sem a chave) |
| Frente K (I+F+K) | Karasu Bunshin: dash, clone explode em corvos | ausente | ausente | data/golpes/itachi.json (sem a chave) |
| Cima K (I+C+K) | Hōsenka | ausente | ausente | data/golpes/itachi.json (sem a chave) |
| Baixo K (I+B+K) | Amaterasu: Mangekyō obrigatório; DoT | ausente | ausente | data/golpes/itachi.json (sem a chave) |
| Amplificação (Sharingan e Mangekyō) | I+O Sharingan 40 s (10 chakra); I+O→baixo Mangekyō 25 s (20 chakra) | ausente (sem I+O) | ausente | src/core/constantes.js:11-20 |
| Secreto Tsukuyomi | I+O→cima→trás→L: ilusão, ataques múltiplos 4 s | ausente (o nome Tsukuyomi está no U) | ausente | data/golpes/itachi.json:6 |
| Secreto Susanoo | I+O→baixo→baixo→L: 50 chakra, 30 s, moveset próprio | ausente | ausente | data/golpes/itachi.json (sem transformacoes) |

### 4.22 Jiraiya

**JSON? arte? roster?** JSON: não. Arte: só referência (assets/characters/jiraiya/ e jiraiya_sabio/). Roster: planejado (data/roster.json, transformacoes_secretas).

Ausente (sem JSON de personagem; nada implementado).

### 4.23 Dosu Kinuta

**JSON? arte? roster?** JSON: não. Arte: não (sem pasta). Roster: não (só o _chefePlanejado em data/stages/arena_torre.json:90).

Ausente (sem JSON de personagem; nada implementado).

### 4.24 Zaku Abumi

**JSON? arte? roster?** JSON: não. Arte: não (sem pasta). Roster: não.

Ausente (sem JSON de personagem; nada implementado).

### 4.25 Kin Tsuchi

**JSON? arte? roster?** JSON: não. Arte: não (sem pasta). Roster: não.

Ausente (sem JSON de personagem; nada implementado).

## Resumo

### Contagem por estado (linhas de tabela)

| Seção | implementado | parcial | ausente | divergente | não verificável | total |
|---|---|---|---|---|---|---|
| Seção 3 (controles e combate) | 22 | 8 | 4 | 1 | 1 | 36 |
| Seção 6 (sistemas) | 2 | 6 | 12 | 0 | 0 | 20 |
| Seção 4 (12 personagens com JSON) | 1 | 10 | 93 | 23 | 0 | 127 |
| **Total** | **25** | **24** | **109** | **24** | **1** | **183** |

Personagens do catálogo sem JSON: 13 (4.10–4.15, 4.18–4.20, 4.22–4.25), cada um `ausente`. Com JSON: 12 entradas (4.1–4.9, 4.16, 4.17, 4.21).

### As 10 divergências mais importantes (design pede X; código faz Y)

1. **Recuperação de chakra.** Design pede a tecla O para todos. Código não tem O; a carga é a sequência I→K→J (`src/core/constantes.js:11-20`; `src/combat/ControleJogador.js:24`).
2. **Amplificação, forma e secreto.** Design pede I+O. Código não tem I+O; formas entram pelo Pulo na carga com HP ≤30% (`src/combat/ControleJogador.js:158-161`; `src/combat/Lutador.js:354-363`).
3. **Kyūbi do Naruto.** Design: I+O→baixo→baixo, 60 s, moveset próprio. Código: Pulo na carga, 15 s (`data/golpes/naruto.json:347`), com golpes trocados (`data/golpes/naruto.json:342-455`).
4. **Naruto: Cima J e Baixo J trocados.** Clone Subterrâneo (design CJ) está em I+Baixo+J; Henge (design BJ, Oiroke) em I+Cima+J (`data/golpes/naruto.json:118`, `:144`).
5. **Naruto: Frente K e Baixo K.** Design: arremesso de clone e Rasengan. Código: Rasengan em Frente K e Clone das Sombras duplicado em Baixo K (`data/golpes/naruto.json:82`, `:187`).
6. **Clone das Sombras.** Design: 8 s, máximo 2 persistentes, somem com um golpe. Código: 10 s, maxVivos 6 e reforço; clones não levam golpe (`data/golpes/naruto.json:16`, `:28`; `src/combat/Clones.js:18`).
7. **Status de combate.** Design pede veneno, paralisia, lentidão, congelamento, sono, molhado e bloqueio de chakra. Código só tem queimadura visual (`src/combat/Lutador.js:855`, `:988-992`).
8. **Cooldown por golpe.** Design pede cooldown em cada golpe (ex.: Naruto 5/4/3 s). Não há campo nem checagem; só recargas de Kawarimi e Shunshin (`src/combat/Lutador.js:40`, `:68`).
9. **Especiais e jutsus genéricos.** Oito personagens (Sasuke, Sakura, Lee, Gaara, Itachi, Kakashi, Zabuza, Haku) usam o golpe do modelo genin (dano 180/90, custo 80/30; `data/characters/_modelos/genin.json:90-125`) com outro nome. Design pede mecânicas próprias.
10. **Duplas.** Design pede Gōzu/Meizu como dupla com HP e chakra compartilhados, e Kiba/Akamaru. Código tem Gōzu e Meizu como dois inimigos separados e não tem Kiba/Akamaru (`data/characters/irmao_demonio.json`; `src/stages/StageScene.js:440`).

### Limites desta matriz
- Leitura de código apenas; nenhum teste foi executado. Itens `implementado` estão no código, sem prova de jogo.
- Limpeza de sprites e clones ao trocar de fase (S14) depende do Phaser e não foi verificada em execução.
- Valores do design são `P` (propostas) segundo `docs/DESIGN_v0.2.md` §0; a comparação é de existência e de número, não de balanceamento.
- Arte: só a existência de tiras em `assets/characters/<id>/` foi conferida, não a qualidade.
