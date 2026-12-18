# Jogáveis — comparação com o NTSD: Kakashi, Sasuke, Gaara, Rock Lee — 2026-12-07

Fonte (só referência, nada copiado para o jogo): `C:\Program Files (x86)\NTSD Community` — `MOVELIST.txt`, `chars/*.dat` (estados quadro a quadro,
NTSD a 30 quadros/s) e `sprite/sys/*.bmp|png`. Itachi fica de fora (outra sessão). Nosso lado: `data/golpes/<id>.json`, `data/characters/<id>.json`,
`assets/characters/<id>/*.png`. Folha de conferência por personagem (NTSD ampliado 3x | nosso 2x, **material interno, não entra no jogo**):
`assets/characters/<id>/_referencia/ntsd_poses_ref.png`.

Como achar um quadro do NTSD: cada folha tem 10 colunas × 7 linhas de 80×80 px; `pic N` → coluna `N % 10`, linha `N // 10` (contando a partir do
primeiro pic daquela folha: kakashi.bmp 0–69, kakashi_2.bmp 70–139, kakashi_3.bmp 140–199; sasukeY_0 0–69, sasukeY_3 70–139; gaara 0–69, gaara_2 70–139;
rock_lee.png 0–69, rock_lee2.bmp 70–139 e 210–289). Fundo preto = transparente.

Legenda das tabelas: **OK** = existe e cumpre o papel; **parcial** = existe diferente; **falta** = não existe.
Comandos NTSD: A = Ataque, J = Pulo, D = Defesa. Comandos nossos: `sequencia` = Defesa+Frente + Ataque, `_cima`/`_baixo` = Defesa+Cima/Baixo,
`_pulo` = a mesma com Pulo (já ligados nos JSON de golpes).

Observação geral de estilo: o NTSD é de bonecos de 49 px com quadros de impacto cheios de efeito pintado no próprio quadro (arcos, rastros, redemoinhos).
Os nossos são de 92 px e o efeito vem separado (`assets/fx`). O que vale copiar é a **pose** (silhueta e linha de ação), não o efeito.

---

## 1. Kakashi (NTSD `kakashi` × nosso `data/golpes/kakashi.json`, quadro 192×136)

| Golpe NTSD (comando) | Equivalente nosso | O que falta / difere |
|---|---|---|
| Combo básico: kunai em 2 cortes + chute/soco (A, A, A) | `ataque1` Corte de kunai, `ataque2` Corte de volta, `ataque3` chute giratório | **parcial**: o nosso `ataque1` é uma estocada reta de 3 quadros úteis; no NTSD o corte é um arco largo com o corpo baixo em avanço |
| Correndo + A (corte longo) | `corrida_ataque` | OK |
| Raikiri (D, ↓, J) | `sequencia_baixo_pulo` Raikiri (+ `raikiri_correr`, `raikiri_carga`) | OK; a estocada do NTSD é mais comprida (pic 85–90, braço e linha de raio na mesma reta) |
| **Raikiri duplo** (J após o Raikiri) | — | **falta**: pós-golpe com as duas mãos carregadas (pic 120–123); precisa de janela de comando |
| Clone de relâmpago (D ao ser atingido) | `sequencia_pulo` Raiton Kage Bunshin (comando ativo) + Kawarimi | **parcial**: no NTSD é reação ao levar golpe (contra-ataque); o nosso é golpe ativo |
| Cães ninja (D, ↑, J) | `sequencia_cima_pulo` Ninken | OK (pose de agachar com a mão no chão bate com pic 110–114) |
| Katon: Grande Bola de Fogo (D, →, J) | `jutsu` Katon: Gōkakyū | OK |
| Suiton: Dragão de Água (D, →, A) | `sequencia` Suiton: Suiryūdan | OK |
| Fūton: Redemoinho cortante (A, J) | — | **falta** (pic 135: giro com anel de vento; 12 quadros no NTSD) |
| Doton: técnica subterrânea (D, ↓, A, vale deitado) | `sequencia_baixo` Shinjū Zanshu | **parcial**: o nosso é emboscada pela terra; o NTSD pode ser usado **caído** (levantar atacando) |
| Kamui (D, ↑, A, J; depois A para usar) | `secretos.kamui` (precisa Mangekyō) | OK, mais elaborado que o NTSD |
| Sharingan / cópia de golpes | passiva Ninja Copiador (`I+L`), amplificações `sharingan`/`mangekyo` | **melhor que o NTSD** (o NTSD só tem a pose `sharingan` p50–52) |
| Raiden / Raijū Tsuiga | `sequencia_cima` Raiden, `especial` Raijū Tsuiga | extras nossos (não vêm do movelist) |
| Recuperação no ar, defesa quebrada, agarrar | — | ver `docs/comparacao_ntsd_naruto.md` (valem para todos) |

### Quadros do NTSD para referência de pose (`assets/characters/kakashi/_referencia/ntsd_poses_ref.png`, na ordem da folha)
1. **kakashi.bmp pic 24** — corte de kunai com corpo baixo e perna de trás esticada, tronco rente ao chão, arco de ~180°. Silhueta triangular forte. Serve para refazer o quadro de impacto de `ataque1` (hoje 3 quadros quase iguais de estocada).
2. **kakashi.bmp pic 37** — chute alto girando, tronco inclinado para trás, perna na diagonal. Linha de ação em diagonal limpa; o nosso `ataque3` é um chute de costas mais horizontal. Serve para `ataque3` (quadro de impacto) ou `chute_forte`.
3. **kakashi_2.bmp pic 85** (86, 87) — estocada do Raikiri com braço, ombro e raio na mesma reta, quadril baixo. Serve para `raikiri` (quadros 4–5, hoje de pose "dura").
4. **kakashi_2.bmp pic 122** — as duas mãos abertas à altura da cintura, joelhos semiflexionados: pose de carga do Raikiri duplo. Serve para uma **anim nova** (`raikiri_duplo`) e também para melhorar `raikiri_carga`.
5. **kakashi_2.bmp pic 112** (110–114) — agachado de cócoras com a mão no chão (selo de invocação), cabeça baixa. Serve para o quadro final de `ninken` (o nosso é parecido; o ganho é a cabeça baixa e as costas arredondadas).
6. **kakashi_2.bmp pic 135** — rotação de corpo em pé com o braço estendido atrás (corte de vento). Serve para uma anim nova (`fuuton`) se o golpe entrar.
Evitar: pic 161–164 (Raikiri mergulhando de lado, corpo horizontal) — mergulho deitado é proibido no projeto.

### Sugestões priorizadas — Kakashi
1. **Refazer `ataque1`/`ataque2`/`ataque3` com poses de impacto de verdade** (refs 1 e 2): 6 gerações no ChatGPT (3 poses de impacto + 3 de preparo, em pé). Código: nenhum (só trocar a tira e rever tempos com `personagens-animador`).
2. **Raikiri duplo** (ref 4 + pic 120–123): 1 anim nova, ~3 gerações (carga, soco esquerdo, soco direito). Código Frente 4: janela de ~20 quadros após o Raikiri em que `Pulo` dispara o segundo golpe, com dano menor e custo de chakra pequeno.
3. **Clone de relâmpago como contra** (Defesa ao ser atingido): sem arte nova (reaproveita `raiton_bunshin`). Código Frente 4: no Kawarimi, se o Kakashi tiver o clone, o substituto explode/descarrega em volta (comando de reação, como o Contra do Sharingan do Sasuke).
4. **Fūton: Redemoinho cortante** (A, J): ref 6, 3–4 gerações em pé; Código: projétil em arco/giro com empurrão. Prioridade média.
5. **Doton deitado** (Shinjū Zanshu usável caído): 0 gerações; Código: permitir o comando no estado `caido`/`levantando`. Prioridade baixa.

---

## 2. Sasuke (NTSD `sasukeY` Young + `sasuke_cs2` × nosso `data/golpes/sasuke.json`, quadro 160×128)

Usei o **Young Sasuke** (camisa azul, bermuda cinza) como base visual, porque é o que combina com o nosso genin; o `sasuke` adulto e o `sasuke_cs2` entram só nos golpes.

| Golpe NTSD (comando) | Equivalente nosso | O que falta / difere |
|---|---|---|
| Combo básico (A, A, A, A: soco, soco, chute, chute alto) | `ataque1..ataque4` (Jab, rasteira giratória, chute giratório, chute ascendente) | OK; o nosso `ataque3` tem a perna mais baixa que o pic 15/16 do NTSD (ver abaixo) |
| Fênix imortal (D, ↑, A) | `sequencia` Hōsenka | OK |
| Grande Bola de Fogo (D, ↓, A) | `jutsu` Katon Gōkakyū | OK |
| Lion Barrage (A, J) | `especial` Shishi Rendan | OK |
| Hidden Leaf Senpū (D, →, J) | — | **falta** (pic 70–78: acrobacia de ponta-cabeça; evitar copiar, risco de "deitado") |
| Shuriken duplo (D, →, A) | `sequencia_cima` Shuriken no salto, `sequencia_baixo` Fios de aço | parcial: não há arremesso reto de dois shuriken no chão |
| Sharingan (D, ↑, J) | amplificação `sharingan` | OK |
| Sunshin / Body Flicker (D, ↓, A; nível CS) | `sequencia_pulo` Investida Relâmpago | parcial: o NTSD some em fumaça vertical (pic 50–51) e reaparece atrás do inimigo |
| **Chidori comum** (D, ↓, J) | `sequencia_baixo_pulo` Chidori (+ `chidori_correr`, `chidori_carga`) | OK |
| **Chidori Sharp Spear** (D, →, J; estrela ao acertar a ponta) | — | **falta** (estocada longa do raio; a "estrela" é um bônus por acertar a ponta) |
| **Chidori Current Storm** (D, ↑, J) | — | **falta**: raios soltos em volta do corpo/explosão no chão (pic 53–55, 132–133) |
| Chidori correndo / Chidori com espada (Blade) | `chidori_correr` | parcial: sem variante com espada |
| Transformação CS2 (segurar J no Chidori com 1/3 de vida) | transformação `selo2` (D+Chakra, ↓, ↓) | OK, e a arte do nosso Selo 2 é própria (asas de mão) |
| CS2: voar (duplo pulo / correr+J) | `secretos.eclipse` (voo com lâminas, fogo e dash) | OK, mais elaborado |
| CS2: Chidori Negro (D, ↓, J) | Chidori em `transformacoes.selo2` | OK |
| CS2: Dragão de Fogo (D, →, J) | `selo2` `jutsu` Grande Chama Amaldiçoada | OK |
| **CS2: Dark Kirin** (D, ↑, A), Ground Reach, Blade Flash, Sharp Spear Negra | — | **falta** (só o Chidori Negro, Esmagamento das Asas e Prisão existem) |
| Contra do Sharingan | `contraSharingan` | OK (Young Sasuke não tem; vem do `sasukeO`/Mangekyō) |
| Invocar cobra (A, J) | — | **falta** (fora de escopo: invocação grande) |
| Mangekyō: Amaterasu, Susanoo, Corvos | — | fora de escopo por enquanto |

### Quadros do NTSD para referência de pose (`.../sasuke/_referencia/ntsd_poses_ref.png`)
1. **sasukeY_0.bmp pic 15** — chute frontal alto em que o corpo inclina para trás com o arco azul acompanhando a perna. Linha diagonal forte. Serve para `ataque3`.
2. **sasukeY_0.bmp pic 16** — chute alto com perna totalmente estendida e ponta do pé destacada. Serve para `ataque4` (o nosso é mais curto).
3. **sasukeY_0.bmp pic 53** — Chidori carregando: agachado, mão de trás embaixo com o brilho, relâmpagos em volta. Serve para `chidori_carga` (posição "cavalo baixo").
4. **sasukeY_0.bmp pic 56** — estocada do Chidori: tronco baixo e inclinado, braço estendido na altura do peito, perna de trás esticada. Serve para `chidori` (quadros de impacto).
5. **sasukeY_3.bmp pic 133** — agachado de lado com relâmpagos saindo do chão: "Current Storm". Anim nova.
6. **sasukeY_3.bmp pic 115** (116) — guarda baixa com os dois braços cruzados na frente, tronco recuado: leitura de "defendeu/contra". Serve para `contra_sharingan` (o nosso tem o braço para cima).
Evitar: pic 70–102 de sasukeY_3 (Lion Barrage e Senpū, corpo de cabeça para baixo ou horizontal).

### Sugestões priorizadas — Sasuke
1. **Chidori Current Storm** (D, ↑, J) usando ref 5: 2–3 gerações no ChatGPT (agachar, soltar, recuperar). Código Frente 4: golpe de área em volta do corpo com choque (estado `paralisia` curto).
2. **Chidori Sharp Spear** (D, →, J): reaproveita a pose de `chidori` (ref 4), 0–1 geração extra. Código: estocada com alcance maior; bônus se acertar a ponta (`caixaPonta` com dano extra, sem arte nova).
3. **Refazer os quadros de impacto de `ataque3`/`ataque4`** com refs 1 e 2: 2–3 gerações. Código: nenhum.
4. **CS2: Dark Kirin** (D, ↑, A): golpe de tela inteira só no Selo 2 (relâmpago caindo). Arte: só efeito (`assets/fx`) + pose de braço levantado já existente nas asas (0 gerações de corpo); Código: raio com marcação no chão (como a `chuva_kunais`).
5. **Sunshin real** (D, ↓, A): hoje a Investida Relâmpago só avança. Código: teleporte para trás do inimigo mais próximo com fumaça (`fx` de Kawarimi). Arte: 0.

---

## 3. Gaara (NTSD `gaara` × nosso `data/golpes/gaara.json`, quadro 160×128)

| Golpe NTSD (comando) | Equivalente nosso | O que falta / difere |
|---|---|---|
| Combo básico (A, A, A: socos com rajada de areia) | `ataque1` Chicote de areia, `ataque2`, `ataque3` Punho de areia | **parcial, e é o ponto fraco**: nas tiras, `ataque1`, `ataque2`, `ataque3` e `braco_areia` partem da mesma pose parada de braço estendido; no NTSD cada soco tem silhueta própria (pic 12, 27, 54, 92) |
| Sand Blast (A, J) e (D, →, A, segura A = várias) | `jutsu` Rajada de Areia, `sequencia` Braço de Areia | parcial: não há versão com A segurado disparando mais |
| **Desert Suspension** (J, J: paira sobre areia) | — | **falta** (voo curto/duplo pulo; pics 78 e 300–304 do .dat) |
| Sand Spikes (D, ↓, J **ou D ao ser atingido**) | `especial` Defesa Absoluta + `sequencia_baixo_pulo` Ryūsa Bakuryū | parcial: não existe a **areia automática** (escudo/espinhos que reagem ao golpe sem apertar nada) |
| Sand Storm Wave (D, ↓, A) | `sequencia_baixo` Sabaku Kyū (ou Pilar de Areia) | parcial: o NTSD é uma onda que varre o chão na frente |
| Shukaku's Spear (D, →, J; ultimate) | — | **falta** (lança de areia grande; 7 quadros de preparo pic 90–93 + efeito) |
| Prison Sand Burial / Sabaku Kyū (D, ↑, A; A de novo prende 2) | `sequencia_baixo` Sabaku Kyū | parcial: só 1 alvo |
| Sand Funeral (D, ↑, J) | `sequencia_cima_pulo` Sabaku Sōsō | OK (pose de braço erguido bate com pic 70–77) |
| Investida/bote de areia | `sequencia_pulo` Investida de Areia, `bote` | OK, mas a tira de `investida_areia` é uma pose parada (corpo não se move) |
| Carregar | `carregar` | parcial: o NTSD mostra areia escorrendo da cabaça (pic 23–26), o nosso é parado |

### Quadros do NTSD para referência de pose (`.../gaara/_referencia/ntsd_poses_ref.png`)
1. **gaara.bmp pic 12** — soco direto com a cabaça balançando atrás, joelhos dobrados; peso na frente. Serve para `ataque3` (impacto).
2. **gaara.bmp pic 27** — braço estendido com areia girando em volta do tronco; **foco no centro** e o resto do corpo parado. Serve para `rajada_areia`.
3. **gaara.bmp pic 54** — chute/corte com o corpo em giro e o manto aberto, arco de areia grande: Serve para `investida_areia` e `bote` (hoje parados).
4. **gaara_2.bmp pic 76** (70–77) — corpo ereto de pé e um braço erguido à diagonal, cabeça levantada: seqüência de "comando" para Sabaku Sōsō/Funeral. Já bate com a nossa; use só o timing (8 quadros de levantar).
5. **gaara_2.bmp pic 92** — braço totalmente estendido na horizontal com o cone de areia na frente do punho, tronco paralelo ao chão do golpe. Serve para `braco_areia` (impacto).
6. **gaara.bmp pic 23** (24–26) — parado com fio de areia saindo da boca da cabaça, ombros relaxados. Serve para `carregar` e `parado` (vida de personagem).

### Sugestões priorizadas — Gaara
1. **Diferenciar `ataque1/2/3` e `braco_areia`** (refs 1, 3 e 5): 6–8 gerações no ChatGPT (cada golpe com silhueta própria; o efeito de areia fica no `fx`). Código: nenhum.
2. **Areia automática** (Sand Spikes reativo): 0–1 geração (pose de recuo curto). Código Frente 4: passiva `escudoAreia` que anula/redireciona 1 golpe a cada N segundos (com `quebraDefesa` do inimigo furando) + efeito de espinhos. É a identidade do personagem.
3. **Desert Suspension** (duplo pulo na areia): 2 gerações (pose de pairar sobre a nuvem de areia, em pé). Código: segundo pulo com planeio limitado e custo de chakra.
4. **`investida_areia` com movimento de verdade** (ref 3): 3 gerações. Código: nenhum.
5. **Shukaku's Spear** como secreto: arte ~4 gerações; Código: golpe de alcance enorme em linha, só com chakra cheio.

---

## 4. Rock Lee (NTSD `rock_lee` × nosso `data/golpes/rock_lee.json`, quadro 160×128)

Diferença grande de estilo: o Lee do NTSD é o Lee de colete cinza (chūnin) e o nosso é o macacão verde clássico, com proporções mais "chibi". Ok mantê-lo.

| Golpe NTSD (comando) | Equivalente nosso | O que falta / difere |
|---|---|---|
| **Pulo duplo** (J, J) | — | **falta** (não achei no `src/combat` nenhuma lógica de pulo duplo) |
| **Leaf Counter** (A, J; contra ao ser atingido na posição) | — | **falta** (pic 280–288: guarda de mão aberta, pernas afastadas, e contra-chute) |
| Spin Combo (A…, J, J, J, rápido) | `ataque4` Konoha Senpū (combo) | parcial: o NTSD é um encadeamento longo de pulos e chutes |
| Dash Spin Combo (correr, A, J) | `corrida_ataque` | parcial |
| Jump Combo (J, A, J) | `bote` | parcial |
| Leaf Whirlwind (D, →, A / J ao ser atingido) | `sequencia` Combo da Juventude / `senpu` | parcial (falta a versão reativa) |
| **Drunken Fist** (D, ↑, J) | — | **falta** (modo com ataques fora de tempo; 20+ quadros no .dat, `drunken_mod`) |
| Gate 1: Front Lotus (D, ↓, A) | `sequencia_baixo` Rasteira 360 | parcial |
| Gate 2: **Primary Lotus** (D, →, J) | `sequencia_baixo_pulo` Omote Renge | OK |
| Gate 3: Reverse Lotus (D, ↑, A) | `sequencia_cima_pulo` Kage Buyō | parcial (golpe aéreo parecido) |
| Ground Slam (D ↓ J) | — | **falta** |
| Shunshin Jump (A, D) | `sequencia_pulo` Investida Relâmpago | parcial |
| Konoha Senpū / Daisenpū | `senpu`, `especial` Daisenpū | OK |

### Quadros do NTSD para referência de pose (`.../rock_lee/_referencia/ntsd_poses_ref.png`)
1. **rock_lee.png pic 16** — Lee em base muito aberta, tronco baixo, braço em arco largo: finalizador de soco. Serve para `ataque1`/`ataque2`.
2. **rock_lee.png pic 39** — chute giratório com a perna em diagonal ascendente e o corpo curvo. Serve para `ataque3`.
3. **rock_lee2.bmp pic 93** (92–94) — avanço rente ao chão, palma na frente, outro braço atrás: base para `investida_relampago` (a nossa tem o corpo muito ereto).
4. **rock_lee2.bmp pic 114** — Portão aberto: agachado com a pose "de explosão", vapor no chão. Serve para uma `carregar`/`portao_aberto` mais expressiva que a nossa (parada, de punhos baixos).
5. **rock_lee2.bmp pic 283** (280–286) — guarda de mão aberta e pernas largas, olhar frontal: **Leaf Counter**. Anim nova (`contra_folha`).
6. **rock_lee2.bmp pic 121** (120–122) — giro rasteiro com o corpo baixo e rastro marrom no chão. Serve para `rasteira_360` (a nossa é um quadro só de agachado).
Evitar: pic 72–81 (giro horizontal e de cabeça para baixo, Senpū) por regra de "sem mergulho deitado".

### Sugestões priorizadas — Rock Lee
1. **Leaf Counter** (A, J ou comando de defesa): ref 5, 3–4 gerações (guarda, bloqueio, contra-chute) em pé. Código Frente 4: janela de contra como o `contraSharingan` do Sasuke (já existe a mecânica: invencibilidade + golpe).
2. **Pulo duplo**: 1–2 gerações (pose de segundo impulso em pé/com giro). Código Frente 4: contador de pulos no estado `no ar`, para qualquer personagem (liga ao Gaara "Desert Suspension" e ao Sasuke CS2).
3. **Portão aberto** como amplificação (modo `amplificacoes` com buffs de velocidade/dano e custo de vida): ref 4, 2–3 gerações (pose + aura). Código: usar o mesmo molde de `amplificacoes`.
4. **Refazer `rasteira_360` e `investida_relampago`** (refs 3 e 6): 4–5 gerações. Código: nenhum.
5. **Drunken Fist**: 6+ gerações (muitas poses oscilantes), só depois do resto.

---

## Resumo de custo e ordem sugerida entre os quatro
1. **Gaara**: diferenciar os ataques (maior ganho visual por geração) + areia automática (identidade).
2. **Kakashi**: refazer `ataque1–3` e Raikiri duplo.
3. **Lee**: pulo duplo (mecânica geral) e Leaf Counter.
4. **Sasuke**: Chidori Current Storm e Sharp Spear; Dark Kirin depois.

O que não consegui conferir: a velocidade/dano reais do NTSD (estão no executável); o comportamento de contra do Lee e do Kakashi em jogo (só li os quadros e o movelist); se existe lógica de pulo duplo em outro lugar além de `src/combat` (procurei `duplo`, `doubleJump`, `puloDuplo`).
