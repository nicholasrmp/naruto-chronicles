# Prompts do ChatGPT — efeitos visuais (chakra e jutsus) — Frente 1

Fluxo: você gera **uma imagem por efeito** no ChatGPT (cada efeito é uma folha separada), manda a imagem no chat da Frente 1 e
ela é importada com `tools/fx/importar_efeito.py` (tira o fundo, separa os quadros, reduz para o tamanho do jogo e registra em
`data/fx/assets.json`). Enquanto a folha não existe, o jogo usa o efeito provisório desenhado em código.

## Situação (2026-12-03): as 25 folhas chegaram e estão no jogo
Originais em `efeitos personagens/` (não apagar). Importadas com `tools/fx/importar_lote_personagens.sh` para `assets/fx/<chave>.png`
(prévias em `assets/fx/_previas/<chave>.gif`). O que veio diferente do pedido e como foi tratado:
- `carga_kyuubi` veio com **12 quadros** (6 × 2) em vez de 6: usados os 12.
- `fumaca` veio 4 + 3 por linha; `chakra_pes` veio 2 colunas × 3 linhas: o importador aceita (`--linhas 4,3`, `--grade 2x3`).
- `poeira`, `terra` e `explosao` vieram com **linhas de grade** desenhadas: o importador apaga sozinho.
- `terra`, `rachadura` e `onda_choque` vieram com poeira **rosa**: trocada por bege (`--semRosa`).
- `riscos` veio como um corte colorido (amarelo/vermelho/azul), não como riscos de velocidade: entrou como **`corte`** (acerto de golpe com kunai);
  a recuperação no ar e o Shunshin continuam com os riscos desenhados em código. Se quiser a folha de riscos, o prompt 12 continua valendo.
- `kunai` e `shuriken` entraram um pouco maiores que o planejado (40×14 com 6 cores, e 20×20) para dar leitura.
- Revisão das tiras por agente (nota 7,5): sem fundo sobrando, sem quadro misturado, laços emendando. Ajustado depois dela: margem de 1 px em
  todos os quadros (nada encosta na borda), `carga_kyuubi` reduzida para 144×150 e desenhada ATRÁS do ninja, `chakra_pes` 88×24, `bloqueio` 56×56,
  `fumaca_grande` a 10 fps. Ficou como veio: o monte da `terra` vai de borda a borda da célula no original.
- Folha de contato: `assets/fx/_previas/contato_efeitos_personagens.png`.
- **Automação (2026-12-03):** a Frente 1 passou a gerar direto no ChatGPT pelo navegador do app (conta do usuário logada ali): cola o
  bloco base + o prompt, espera a imagem, baixa e importa. Assim saíram `26. riscos.png` (riscos de velocidade de verdade: brancos e
  azul-claros, horizontais → `fx:riscos`, usada na recuperação no ar e no Shunshin) e `27. terra_v2.png` (um monte só por quadro, com margem,
  poeira bege, sem grade → substituiu a `fx:terra`). O usuário liberou o download dessas imagens sem perguntar a cada arquivo.

**Conferência final (2026-12-03, 5ª rodada):** um script listou todas as chaves `fx:` usadas em `src/` e nos JSON de personagens e fases (32) e comparou
com as folhas de `data/fx/assets.json` (43, contando as de cenário da Frente 2): **nenhum efeito usado está sem folha**. Para o Naruto não há prompt pendente:
os 25 abaixo foram todos gerados e importados (mais `riscos` e `terra` v2). Os efeitos dos próximos ninjas (Sasuke, Sakura, Iruka) têm os prompts prontos
na seção **"Próximos ninjas"**, no fim deste arquivo: 8 folhas, uma por efeito, que não dependem das referências dos personagens.

## Como pedir (vale para todos)
1. Abra uma conversa nova no ChatGPT e cole primeiro o **BLOCO BASE** abaixo. Depois cole **um prompt de efeito por vez**.
2. Peça a imagem no formato **paisagem (1536×1024)**, salvo quando o prompt disser quadrado.
3. Confira antes de mandar: número de quadros certo, quadros do mesmo tamanho e sem encostar um no outro, fundo magenta liso,
   nenhum personagem, nenhum texto, nenhum número, nenhuma linha de grade. Se errar, peça na mesma conversa:
   *"Same effect, but exactly N frames, evenly spaced, nothing touching, plain magenta background."*
4. Salve como PNG e mande aqui dizendo o nome do efeito (a "chave" da tabela).

### BLOCO BASE (cole uma vez no começo da conversa)
```
You are making 2D game VFX sprite sheets for a retro pixel-art beat 'em up based on a 2000s ninja anime. Rules for EVERY image in this conversation:
- Pixel art, 16-bit arcade fighting game style (like SNK / Capcom effects): hard pixel edges, limited palette, bold shapes, NO soft glow, NO blur, NO gradients, NO anti-aliasing, NO transparency.
- The image is an animation sprite sheet: the frames are laid out left to right (and top to bottom when there are two rows), in reading order, each frame inside an equal invisible cell, clearly separated by empty background, nothing overlapping or touching between frames, every frame the same scale and centered the same way.
- Background: one solid flat pure magenta color (#FF00FF) everywhere, with no shading, no floor, no shadow.
- Only the effect itself: NO character, NO hands, NO text, NO numbers, NO labels, NO grid lines, NO borders.
- Never use magenta, pink or purple inside the effect.
```

## Tabela de efeitos
| # | Chave | Quadros | Tamanho no jogo (px por quadro) | Âncora | Onde aparece |
|---|---|---|---|---|---|
| 1 | `carga_anel` | 4 | 96×96 | centro | Carregar chakra: anel que se fecha no corpo |
| 2 | `carga_kyuubi` | 6 | 160×176 | base | Chakra da Kyuubi: labaredas vermelhas em volta do corpo |
| 3 | `rasengan` | 6 (laço) | 48×48 | centro | Esfera do Rasengan na mão |
| 4 | `rasengan_impacto` | 6 | 112×112 | centro | Rasengan acertando |
| 5 | `fumaca` | 7 | 80×80 | centro | Kawarimi, clones surgindo e sumindo |
| 6 | `tronco` | 1 | 32×48 | base | Tronco do Kawarimi |
| 7 | `impacto` | 5 | 48×48 | centro | Faísca de golpe comum |
| 8 | `impacto_forte` | 6 | 80×80 | centro | Finalizadores, investida, voadora |
| 9 | `bloqueio` | 4 | 48×48 | centro | Golpe defendido |
| 10 | `guarda_quebrada` | 5 | 72×72 | centro | Defesa quebrada |
| 11 | `poeira` | 6 | 64×32 | base | Pouso, freada, queda no chão |
| 12 | `riscos` | 4 | 80×80 | centro | Recuperação no ar e Shunshin |
| 13 | `fuuma` | 4 (laço) | 64×64 | centro | Shuriken Fūma voando |
| 14 | `terra` | 6 | 80×64 | base | Clone Subterrâneo saindo do chão |
| 15 | `onda_choque` | 6 | 128×48 | base | Calcanhar final do Combo Uzumaki |
| 16 | `shuriken` | 4 (laço) | 16×16 | centro | Shuriken arremessada |
| 17 | `kunai` | 1 | 24×10 | centro | Kunai arremessada |
| 18 | `bola_fogo` | 6 (laço) | 64×48 | centro | Bola de Fogo do Sasuke voando |
| 19 | `explosao` | 8 | 112×112 | centro | Fim da Bola de Fogo, Selo Explosivo |
| 20 | `queimando` | 4 (laço) | 48×64 | base | Chamas sobre quem pegou fogo |
| 21 | `chakra_pes` | 6 (laço) | 64×32 | base | Chakra girando nos pés durante a carga |
| 22 | `clone_estouro` | 5 | 64×64 | centro | Clone se desfazendo (fim do tempo ou depois de bater) |
| 23 | `fumaca_grande` | 8 | 192×160 | base | Invocação do sapo: nuvem grande em que o sapo aparece e some |
| 24 | `estrelas` | 6 (laço) | 48×32 | centro | Estrelas girando sobre a cabeça de quem está atordoado |
| 25 | `rachadura` | 5 | 160×48 | base | Chão rachando quando o sapo cai |

## Prompts (um por imagem)

### 1. `carga_anel` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row. A ring of chakra energy closing in on its center: a thin circle made of many small sharp spikes pointing outward and inward, pale ice-blue and white with a few teal pixels. Frame 1: large ring filling the cell, dim teal-blue. Frame 2: medium ring, bright white and light cyan. Frame 3: small tight ring, bright white. Frame 4: just a few tiny white sparks at the center. The middle of every ring is empty (magenta shows through). Seen straight on, perfectly round.
```

### 2. `carga_kyuubi` — 6 quadros, 3 colunas × 2 linhas
```
Sprite sheet, 6 frames in a 3-by-2 grid. Fierce demon-fox chakra flames: tall thick tongues of fire in deep red, red-orange and a little orange-yellow at the cores, curling and swirling like tails. The flames rise from the bottom edge of each cell and surround an empty space in the middle (leave the center column mostly empty, a character will stand there). Frames 1-2: flames burst up to full height. Frames 3-4: flames at full height, swirling. Frames 5-6: flames rise away from the ground, break apart and fade into small embers near the top.
```

### 3. `rasengan` — 6 quadros, 1 linha (laço)
```
Sprite sheet, 6 frames in one horizontal row, seamless loop. A small spinning sphere of compressed wind chakra: bright white core, light cyan and medium blue body, thin white curved streaks spiraling around it like a tiny hurricane seen from the side, a faint ring of short cyan sparks at the rim. Each frame shows the spiral rotated a little further so it spins when played. The sphere stays the same size and exactly centered in every frame.
```

### 4. `rasengan_impacto` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid. A spiraling blue chakra sphere bursting on impact. Frame 1: bright white-blue ball with a spiral. Frame 2: the ball flattens into a wide spiral shockwave. Frames 3-4: large spinning spiral of white and cyan streaks, with blue shards flying outward. Frames 5-6: the spiral breaks into thin fading arcs and a few small blue sparks. Centered, circular.
```

### 5. `fumaca` — 7 quadros, 4 em cima e 3 embaixo
```
Sprite sheet, 7 frames in two rows (4 on top, 3 below). A ninja "poof" smoke puff, like a substitution or summoning cloud: chunky white and light gray cartoon smoke with darker blue-gray shading and a dark outline. Frame 1: small tight burst. Frames 2-3: big round billowing cloud. Frames 4-5: the cloud splits into separate puffs drifting outward. Frames 6-7: a few small wisps fading away. Centered.
```

### 6. `tronco` — 1 quadro (quadrado 1024×1024)
```
A single sprite, not a sheet: a short upright wooden log (a tree trunk section about waist high) with bark, a pale cut top showing rings and one small branch stub, standing vertically. Brown bark with darker outline, pixel art. Centered, on the plain magenta background.
```

### 7. `impacto` — 5 quadros, 1 linha
```
Sprite sheet, 5 frames in one horizontal row. A punch hit spark: Frame 1: small bright white star. Frame 2: big spiky white-and-yellow starburst with a thin orange outline. Frame 3: the burst opens into a ring of short yellow streaks. Frame 4: thinner broken streaks. Frame 5: three or four tiny yellow dots. Centered.
```

### 8. `impacto_forte` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid. A heavy finishing-blow impact: Frame 1: bright white flash star. Frame 2: huge jagged white and yellow starburst with orange edges. Frame 3: starburst plus an expanding white shock ring. Frame 4: wide thin ring with orange and yellow debris streaks flying outward. Frames 5-6: the ring breaks apart and only a few sparks remain. Centered.
```

### 9. `bloqueio` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row. A blocked-attack guard spark: a flat vertical shield-like flash in white and light blue. Frame 1: small white diamond. Frame 2: wide vertical curved arc of white and cyan with short sparks. Frame 3: thinner arc splitting in two. Frame 4: a few tiny cyan sparks. Centered.
```

### 10. `guarda_quebrada` — 5 quadros, 1 linha
```
Sprite sheet, 5 frames in one horizontal row. A guard break effect: a round translucent-looking blue energy shield shattering like glass (drawn with solid pixels, light blue and white shards with dark blue edges). Frame 1: cracked round shield. Frame 2: the shield bursts into large angular shards. Frames 3-4: shards fly outward getting smaller. Frame 5: a few tiny glints. Centered.
```

### 11. `poeira` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid. A low ground dust cloud kicked up by a landing, seen from the side, flat along the bottom of each cell: beige and light brown dust with darker brown shading. Frame 1: small low puff at the center of the bottom edge. Frames 2-3: the dust spreads left and right in two low rolling clouds. Frames 4-5: the clouds thin out and rise a little. Frame 6: a few specks. Wide and short, hugging the ground.
```

### 12. `riscos` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row. Ninja high-speed blur streaks: a bundle of thin sharp diagonal speed lines slanting from lower-left to upper-right, in orange, yellow and white with one dark blue line. Frame 1: many long dense lines. Frame 2: fewer lines. Frame 3: short broken lines. Frame 4: three tiny dashes. Centered.
```

### 13. `fuuma` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, seamless loop. A giant four-bladed windmill shuriken (Fuma shuriken) spinning: dark steel gray curved blades with light gray edges and a black ring hub in the center. Each frame shows the same shuriken rotated about 22 degrees further, with thin white motion arcs at the blade tips. Seen straight on, same size and exactly centered in every frame.
```

### 14. `terra` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid. The ground bursting open from below, seen from the side, along the bottom edge of each cell: brown earth and gray rocks. Frame 1: a small crack and a bump. Frame 2: the ground breaks, chunks of dirt lifting. Frames 3-4: a fountain of rocks and dirt clods shooting upward. Frame 5: the chunks falling back. Frame 6: a low pile of rubble and dust. Leave the center column open above the hole.
```

### 15. `onda_choque` — 6 quadros, 2 colunas × 3 linhas
```
Sprite sheet, 6 frames in a 2-by-3 grid (2 columns, 3 rows), each frame very wide and short. A ground shockwave from a heel drop, seen from the side, flat along the bottom of each cell: Frame 1: bright white impact flash at the center. Frame 2: a low white and pale yellow ring spreading left and right with cracked ground. Frames 3-4: two waves of dust and small rocks racing outward to the left and right. Frames 5-6: thin fading dust lines far apart.
```

### 16. `shuriken` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, seamless loop. A small four-point ninja throwing star spinning: steel gray with a white highlight and a dark hole in the center. Each frame rotated about 22 degrees further. Very simple and bold so it reads when tiny. Same size, exactly centered.
```

### 17. `kunai` — 1 quadro (quadrado 1024×1024)
```
A single sprite, not a sheet: a ninja kunai throwing knife flying horizontally with the blade tip pointing to the RIGHT: dark gray leaf-shaped blade with a light edge, handle wrapped in off-white cloth, small ring at the back end. Side view, perfectly horizontal, centered on the plain magenta background.
```

### 18. `bola_fogo` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop. A big fireball flying to the RIGHT: round blazing head on the right side with a bright yellow-white core, orange body and red outer flames, and a trailing tail of flames streaming to the left. Each frame the flames flicker and the tail changes shape. The head stays the same size and in the same position in every frame.
```

### 19. `explosao` — 8 quadros, 4 × 2
```
Sprite sheet, 8 frames in a 4-by-2 grid. A fiery explosion: Frame 1: small white-yellow flash. Frame 2: bright yellow and orange fireball. Frames 3-4: large round explosion with orange and red flames and a yellow core. Frame 5: the fireball tears open, dark red flames and dark gray smoke at the edges. Frames 6-7: mostly dark gray smoke with a few orange embers. Frame 8: thin wisps of smoke. Centered.
```

### 20. `queimando` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, seamless loop. A small patch of flames burning upward from the bottom edge of each cell: three flickering tongues of fire, yellow core, orange and red edges, about as wide as a person's torso. Each frame the tongues lean and flicker differently. Anchored to the bottom center.
```

### 21. `chakra_pes` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop, each frame wide and short. A swirl of blue chakra spinning on the ground around someone's feet, seen from a low side angle: a flat oval ring of light blue and white energy with short wisps rising from it. Each frame the bright streaks move a little further around the oval so it appears to rotate. The oval stays the same size, flat along the bottom of each cell, with an empty middle.
```

### 22. `clone_estouro` — 5 quadros, 1 linha
```
Sprite sheet, 5 frames in one horizontal row. A shadow clone being destroyed: Frame 1: a white flash in a vague upright body shape. Frame 2: the shape bursts into a round white and light gray smoke cloud. Frames 3-4: the cloud breaks into small puffs flying outward. Frame 5: tiny wisps. Chunky cartoon smoke with a blue-gray outline. Centered.
```

### 23. `fumaca_grande` — 8 quadros, 4 × 2
```
Sprite sheet, 8 frames in two rows of 4. A HUGE ninja summoning smoke explosion rising from the ground, wide enough to hide a giant toad: chunky white and light gray cartoon smoke with blue-gray shading and a dark outline. Frame 1: a low flat burst spreading along the ground. Frames 2-3: a towering wide billowing cloud. Frames 4-5: the cloud at full size, rolling. Frames 6-7: it breaks into large separate puffs drifting up and outward. Frame 8: a few wisps. The bottom of the smoke sits on the same ground line in every frame, horizontally centered.
```

### 24. `estrelas` — 6 quadros, 1 linha (laço)
```
Sprite sheet, 6 frames in one horizontal row, a seamless loop. Dizzy stars: three small bright yellow five-pointed stars with an orange outline circling in a flat horizontal ellipse (as if orbiting above someone's head, seen slightly from above). Each frame rotates the three stars one sixth of a turn around the ellipse; the stars at the back are a little smaller. Nothing else. Centered.
```

### 25. `rachadura` — 5 quadros, 1 linha
```
Sprite sheet, 5 frames in one horizontal row. Ground cracking under a heavy impact, seen from the side at a low angle: Frame 1: a short dark jagged crack line. Frame 2: cracks spread wide left and right with small brown rock chips popping up. Frame 3: widest cracks, chunks of brown earth lifted, dust at the edges. Frames 4-5: the chips fall and the dust thins, cracks remain. Brown and dark brown earth tones with a dark outline. The bottom of the effect sits on the same ground line in every frame, horizontally centered.
```

## Depois de receber cada folha (Frente 1)
```
python tools/fx/importar_efeito.py <imagem.png> <chave> --quadros N --tamanho LxA --ancora centro|base [--fps 12] [--laco]
```
Confere a tira gerada em `assets/fx/<chave>.png`, a prévia em `assets/fx/_previas/<chave>.gif` e roda o jogo.


---

## Próximos ninjas — efeitos de chakra e jutsu de Sasuke, Sakura e Iruka (prompts prontos, 2026-12-03)

Mesmo procedimento: cole o **BLOCO BASE** uma vez e depois **um prompt por imagem**, paisagem 1536×1024, e salve em `efeitos personagens/` com o número e a chave
(ex.: `29. chidori.png`). Cada efeito é uma folha separada. O que já existe e será reaproveitado: `bola_fogo` e `explosao` (Katon do Sasuke e selo explosivo da Sakura),
`shuriken` e `kunai` (Iruka), `rachadura` e `onda_choque` (soco no chão da Sakura), `riscos` (Shishi Rendan), `fumaca`.

| # | Chave | Ninja | Para quê | Quadros |
|---|---|---|---|---|
| 29 | `chidori` | Sasuke | relâmpago na mão durante a carga e a investida (laço) | 6, 3 × 2 |
| 30 | `chidori_rastro` | Sasuke | chão rasgado e faíscas atrás dele na investida | 4, 1 linha |
| 31 | `chidori_impacto` | Sasuke | acerto do Chidori | 6, 3 × 2 |
| 32 | `sopro_fogo` | Sasuke | chama saindo da boca antes da bola de fogo | 5, 1 linha |
| 33 | `punho_chakra` | Sakura | chakra em volta do punho carregado do "Shannarō!" (laço) | 4, 1 linha |
| 34 | `shannaro_impacto` | Sakura | acerto do soco carregado, com pedras | 6, 3 × 2 |
| 35 | `papel_bomba` | Sakura | kunai com selo explosivo voando (laço, objeto apontando para a direita) | 4, 1 linha |
| 36 | `kunai_cravada` | Iruka | kunai da Chuva de Kunai batendo e cravando no chão | 4, 1 linha |

### 29. `chidori` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop. A crackling ball of lightning held in a hand (do NOT draw the hand): a small bright white core, surrounded by jagged electric-blue and pale cyan lightning bolts that jump outward in different directions in every frame, with a few tiny white sparks. The bolts change shape each frame like a flickering electric arc, the core stays in the same place and the same size. Sharp zigzag shapes, 3 or 4 colors only (white, pale cyan, electric blue, dark blue outline). Centered, roughly circular.
```

### 30. `chidori_rastro` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one row. A ground trail left by a ninja dashing with a lightning attack, seen from the side, pointing to the right: a low horizontal streak of torn earth with electric-blue and white lightning running along it. Frame 1: short bright streak with big zigzag bolts. Frame 2: longer streak, small chunks of dirt popping up. Frame 3: the bolts thin out, a few sparks remain. Frame 4: only two or three tiny sparks and dust specks. The effect sits on the bottom of each cell (ground level), wide and low.
```

### 31. `chidori_impacto` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid. A lightning attack hitting a target. Frame 1: a small blinding white star flash. Frame 2: a big white-and-cyan burst with thick jagged bolts shooting out in all directions. Frame 3: the burst at full size, electric-blue forked lightning around a white center. Frame 4: the center is gone, only a ring of broken zigzag bolts. Frames 5-6: a few thin bolts and scattered blue-white sparks fading out. Centered, circular, sharp angular shapes.
```

### 32. `sopro_fogo` — 5 quadros, 1 linha
```
Sprite sheet, 5 frames in one row. A jet of fire being breathed out to the right (do NOT draw the mouth or the character): Frame 1: a small bright yellow-white flame tip at the left edge of the cell. Frame 2: a short cone of orange fire opening to the right. Frame 3: a long wide cone of fire with a yellow-white core, orange body and dark red tips. Frame 4: the cone rolls into a round ball of fire at its right end. Frame 5: the left part thins out into small flame tongues, the ball at the right is fully formed. Chunky cartoon flames, 4 colors (yellow-white, orange, red, dark red outline). The fire always starts at the left side of the cell, vertically centered.
```

### 33. `punho_chakra` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one row, seamless loop. A flare of blue-green chakra energy wrapped around a clenched fist (do NOT draw the fist or any hand): a compact flame-like aura, brightest at the right side where the knuckles would be, with short tongues of energy streaming back to the left as if the fist is being pulled back and charged. Each frame the tongues change shape and length. Colors: white core, light aqua, teal blue, dark teal outline. Small and dense, centered.
```

### 34. `shannaro_impacto` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid. A super strong punch landing. Frame 1: a small white impact star with a teal-blue ring. Frame 2: a big spiky white-and-yellow burst with a thick teal shock ring around it. Frame 3: the burst at full size, with brown and gray rock chunks flying outward. Frame 4: the burst breaks into separate spikes, rocks farther out and tumbling. Frame 5: only a few thin impact lines and small rocks. Frame 6: tiny dust specks. Centered, circular, heavy and chunky.
```

### 35. `papel_bomba` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one row, seamless loop. One ninja kunai knife flying to the right, perfectly horizontal, the same size and position in every frame: dark steel blade pointing right, wrapped handle with a ring at the left end. A beige paper tag with red brush markings is tied to the ring and flutters behind it to the left; the corner of the paper is burning with a tiny orange-yellow fuse flame and one or two sparks. Only the paper and the flame move between frames (the paper waves up and down, the flame flickers). Side view, centered.
```

### 36. `kunai_cravada` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one row. A ninja kunai knife thrown from above hitting the ground, seen from the side. Frame 1: the kunai coming down diagonally (blade pointing down-right), with two short white speed lines behind it. Frame 2: the blade tip stabs into the ground, a small burst of beige dust and two tiny pebbles jump up. Frame 3: the kunai stuck in the ground at an angle, handle and ring up, the dust spreading low. Frame 4: the same stuck kunai, no dust. The ground contact point is at the bottom center of every cell; do NOT draw the ground itself.
```

**Situação (2026-12-03): as 8 folhas foram geradas e importadas.** A Frente 1 gerou no ChatGPT pelo navegador do app (conta do usuário), com o bloco base e os prompts
acima, uma imagem por efeito. Originais em `efeitos personagens/29. chidori.png` … `36. kunai_cravada.png`; tiras em `assets/fx/<chave>.png`, registradas em
`data/fx/assets.json` como `fx:<chave>`:

| Chave | Quadro | Quadros | fps | Laço | Âncora | Observação |
|---|---|---|---|---|---|---|
| `fx:chidori` | 56×56 | 6 | 18 | sim | centro | |
| `fx:chidori_rastro` | 96×32 | 4 | 16 | não | base | veio 2172×724 |
| `fx:chidori_impacto` | 96×96 | 6 | 18 | não | centro | o ChatGPT gerou duas opções; ficou a última |
| `fx:sopro_fogo` | 104×48 | 5 | 14 | não | célula | importada da faixa recortada do original, para o fogo nascer sempre no mesmo ponto à esquerda |
| `fx:punho_chakra` | 48×32 | 4 | 14 | sim | centro | |
| `fx:shannaro_impacto` | 104×104 | 6 | 18 | não | centro | |
| `fx:papel_bomba` | 56×24 | 4 | 12 | sim | centro | |
| `fx:kunai_cravada` | 40×48 | 4 | 12 | não | base | |

Revisão (agente, 2026-12-03): acabamento 8, animação 7,5, beleza 8,5. Ajustado depois dela: `sopro_fogo` com a ponta esquerda fixa em x=8 e `kunai_cravada` com o ponto de
contato fixo; `punho_chakra` deve ser desenhado atrás do punho. Ainda não são usadas por nenhum golpe: entram quando Sasuke, Sakura e Iruka tiverem arte e golpes. Na primeira tentativa o ChatGPT respondeu que esperava uma
imagem de referência e não gerou; bastou pedir de novo ("generate it now, no reference image needed"). Com a aba do navegador em segundo plano a tela não atualiza
quando a imagem fica pronta: recarregar a conversa.

Depois de receber: `python tools/fx/importar_efeito.py "efeitos personagens/<arquivo>.png" <chave> --quadros N [--grade CxL] [--laco]` (ver "Depois de receber cada folha").
A Frente 1 também pode gerar estas folhas sozinha pelo ChatGPT no navegador do app (ver CLAUDE.md §5), se o usuário preferir.

---

## Naruto — efeitos novos que hoje estão desenhados em código (prompts prontos, 2026-12-03)

Conferência de 2026-12-03 (13ª rodada): das 54 folhas de `data/fx/assets.json`, as do Naruto que **não** vieram do ChatGPT são só estas duas, desenhadas em
código como provisórias. Mesmo procedimento: BLOCO BASE uma vez, um prompt por imagem, salvar como `efeitos personagens/<nº>. <chave>.png`.
(As `cen_*` são da Frente 2.)

| # | Chave | Para quê | Quadros | Tamanho no jogo | Âncora |
|---|---|---|---|---|---|
| 37 | `rasengan_mao` | a esfera pequena na palma enquanto ele carrega e corre (hoje 16×16 reduzida em código) | 6, 1 linha (laço) | 16×16 | centro |
| 38 | `coracao` | coração que estala sobre a cabeça no "Henge: Distração" e se desfaz | 8, 1 linha | 24×40 | base |

### 37. `rasengan_mao` — 6 quadros, 1 linha (laço)
```
Sprite sheet, 6 frames in one horizontal row, seamless loop. A TINY spinning ball of wind chakra that fits in the palm of a hand (do NOT draw the hand): a round sphere drawn with very few, very large pixels, as if it will be shown at only 16 by 16 pixels. One white pixel-cluster at the core, a light cyan ring, a medium blue outer ring and a dark navy outline; two short white curved streaks wrap around it and move a quarter turn further in each frame so it spins. The sphere stays exactly the same size and exactly centered in every frame. Chunky, readable, no sparks flying away.
```

### 38. `coracao` — 8 quadros, 1 linha
```
Sprite sheet, 8 frames in one horizontal row. A cute cartoon love heart that pops above someone's head and floats away: Frame 1: a tiny heart, just a few pixels, pink with a dark wine-red outline. Frame 2: the heart pops to full size with a small white shine in the upper left. Frames 3-5: the full heart rises a little higher in each frame (it starts at the bottom of the cell and moves up). Frame 6: the heart starts to break into small pink pixels at its edges. Frame 7: only half of the heart left, crumbling into specks. Frame 8: a few scattered pink specks near the top. Colors: hot pink, light pink, white shine, dark wine-red outline. Never use magenta or purple. Centered horizontally.
```
Depois de receber: `python tools/fx/importar_efeito.py "efeitos personagens/37. rasengan_mao.png" rasengan_mao --quadros 6 --tamanho 16x16 --ancora centro --fps 18 --laco`
e `python tools/fx/importar_efeito.py "efeitos personagens/38. coracao.png" coracao --quadros 8 --tamanho 24x40 --ancora base --fps 12`.
Os dois têm folha provisória em código no jogo, então nada quebra enquanto as imagens não chegam.

### 40. `rasengan_formacao` — 6 quadros, 1 linha (laço) — redemoinho da formação do Rasengan (2026-12-03)
Hoje desenhado em código (`Lutador.desenharVortice`: arcos de elipse girando). Tamanho no jogo 48×32, âncora centro, fps 16, laço; o jogo o amplia com a carga.
```
Sprite sheet, 6 frames in one horizontal row, seamless loop. A swirling vortex of wind chakra seen from the SIDE, flattened like a spinning disc tilted toward the viewer (wider than tall, about 3 to 2): three or four curved bands of wind spiraling around an EMPTY center (a small glowing ball will be drawn there later, leave the middle empty), white leading edges, light cyan bodies, medium blue tails, plus 4 or 5 tiny white sparks being pulled inward. Each frame the bands are rotated a little further around the center so it spins clockwise when played. Same size and exactly centered in every frame. No ball, no hands, no glow halo.
```
Depois de receber: `python tools/fx/importar_efeito.py "efeitos personagens/40. rasengan_formacao.png" rasengan_formacao --quadros 6 --tamanho 48x32 --ancora centro --fps 16 --laco`.

## Naruto — Manto da Raposa (uma cauda): efeitos da transformação (prompts prontos, 2026-12-03)

A transformação já funciona no jogo (vida ≤ 30% + carga + Pulo, 15 s; ver CONTRATOS, `transformacoes`). Hoje as bolhas e o brilho são provisórios em código.
Estes efeitos ficam **por fora do corpo** (o manto em si vem nas tiras `k1_*` do PixelLab). Mesmo procedimento: BLOCO BASE uma vez, **um prompt por imagem**,
salvar como `efeitos personagens/<nº>. <chave>.png`. Cor do chakra da raposa: vermelho-sangue, vermelho-alaranjado e laranja no miolo, contorno vinho escuro
(nunca rosa, nunca magenta).

| # | Chave | Para quê | Quadros | Tamanho no jogo | Âncora |
|---|---|---|---|---|---|
| 58 | `manto_ativar` | a explosão de chakra vermelho no instante em que ele se transforma | 8, 4 × 2 | 176×176 | base |
| 59 | `manto_bolhas` | bolhas de chakra subindo do corpo enquanto dura a forma (substitui as bolhas de código) | 6, 3 × 2 (laço) | 112×128 | base |
| 60 | `garra_chakra` | rastro das garras nos golpes da forma (arranhão triplo) | 5, 1 linha | 96×64 | centro |
| 61 | `manto_impacto` | faísca de acerto da forma, mais selvagem que o `impacto_forte` | 6, 3 × 2 | 96×96 | centro |
| 62 | `manto_fim` | o manto se desfazendo em vapor e brasas quando acaba o tempo | 6, 3 × 2 | 128×144 | base |
| 63–65 | `braco_chakra`, `rugido_onda`, `explosao_raposa` | efeitos dos golpes próprios da forma (ver a seção abaixo) | | | |

### 58. `manto_ativar` — 8 quadros, 4 colunas × 2 linhas
```
Sprite sheet, 8 frames in a 4-by-2 grid. A violent eruption of demon-fox chakra bursting up from the ground around an EMPTY standing spot in the middle (a character will stand there, keep the lower center of each cell empty). Colors: blood red, red-orange, a little orange-yellow at the hottest cores, dark wine-red outlines; thick bubbling liquid-fire shapes, not thin flames. Frame 1: a small red ring of bubbles on the ground. Frame 2: the ring explodes upward into a wide column of red chakra. Frames 3-4: the column reaches the top of the cell, swirling, with big round bubbles and one curling fox-tail-shaped plume on the left side. Frame 5: the column collapses inward toward the body outline. Frames 6-7: only a tight bubbling red outline shape the size of a crouching person remains, with bubbles popping off. Frame 8: a few red bubbles and embers floating up. Same ground line in every frame.
```

### 59. `manto_bolhas` — 6 quadros, 3 colunas × 2 linhas (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop. Bubbles of thick red demon-fox chakra rising around an EMPTY person-sized space in the middle of each cell (leave the center column empty, a character stands there): 8 to 10 round bubbles of different sizes, each a red disc with an orange-yellow highlight pixel cluster and a dark wine-red outline, drifting up from the bottom of the cell along the left and right sides, shrinking and popping into tiny specks near the top. In each frame every bubble is a little higher than in the previous one, so it loops smoothly. Sparse, readable, no continuous flames, no glow.
```

### 60. `garra_chakra` — 5 quadros, 1 linha
```
Sprite sheet, 5 frames in one horizontal row. A claw-swipe slash made of red fox chakra, three parallel curved slash marks like a beast's claws, moving from upper-left to lower-right. Frame 1: three thin short red lines start at the upper left. Frame 2: three long thick curved slashes across the cell, bright orange-yellow centers, red edges, dark wine outline. Frame 3: the slashes at full length, widest, with small red droplets flying off the ends. Frame 4: the slashes thin out and break into dashes. Frame 5: a few red specks fading. Same scale and position in every frame. Only the slash, no hand, no claws drawn.
```

### 61. `manto_impacto` — 6 quadros, 3 colunas × 2 linhas
```
Sprite sheet, 6 frames in a 3-by-2 grid. A savage hit spark of red fox chakra for a fighting game. Frame 1: a small bright orange-yellow star burst. Frame 2: a big jagged red star burst with sharp uneven spikes and an orange-yellow core, dark wine outline. Frame 3: the burst at full size, plus three short claw-mark streaks crossing it. Frame 4: the spikes break apart into red chunks and round bubbles flying outward. Frame 5: smaller chunks and bubbles farther out, the center empty. Frame 6: a few red specks at the edges. Centered the same in every frame.
```

### 62. `manto_fim` — 6 quadros, 3 colunas × 2 linhas
```
Sprite sheet, 6 frames in a 3-by-2 grid. A red chakra cloak dissolving off a person-sized empty space (keep the center column of each cell empty): the red bubbling outline peels away as dark red steam and small embers rising upward. Frame 1: a thin bubbling red outline shape of a crouching person with steam starting on top. Frames 2-3: the outline breaks into wisps of dark red and gray-red steam rising, with orange embers. Frames 4-5: only rising steam puffs and embers in the upper half. Frame 6: a couple of faint gray-red steam puffs and one ember at the top. Same ground line in every frame.
```
Depois de receber cada folha:
`python tools/fx/importar_efeito.py "efeitos personagens/58. manto_ativar.png" manto_ativar --quadros 8 --tamanho 176x176 --ancora base --fps 14` ·
`python tools/fx/importar_efeito.py "efeitos personagens/59. manto_bolhas.png" manto_bolhas --quadros 6 --tamanho 112x128 --ancora base --fps 10 --laco` ·
`python tools/fx/importar_efeito.py "efeitos personagens/60. garra_chakra.png" garra_chakra --quadros 5 --tamanho 96x64 --ancora centro --fps 20` ·
`python tools/fx/importar_efeito.py "efeitos personagens/61. manto_impacto.png" manto_impacto --quadros 6 --tamanho 96x96 --ancora centro --fps 20` ·
`python tools/fx/importar_efeito.py "efeitos personagens/62. manto_fim.png" manto_fim --quadros 6 --tamanho 128x144 --ancora base --fps 12`.
### Golpes próprios da forma (2026-12-03, depois do moveset baseado no `kyubi.dat` do NTSD)

| # | Chave | Para quê | Quadros | Tamanho no jogo | Âncora |
|---|---|---|---|---|---|
| 63 | `braco_chakra` | o braço vermelho que estica na Garra de Chakra (D→A) e no Braço de Chakra (D↓A); hoje desenhado em código | 6, 1 linha | 192×40 | centro (o jogo prende a ponta esquerda no ombro) |
| 64 | `rugido_onda` | ondas do Rugido da Raposa (D↑A) saindo da boca para os dois lados | 6, 3 × 2 | 192×112 | base |
| 65 | `explosao_raposa` | a Explosão de Chakra (L): domo de chakra vermelho estourando em volta do corpo | 8, 4 × 2 | 176×160 | base |

### 63. `braco_chakra` — 6 quadros, 1 linha
```
Sprite sheet, 6 frames in one horizontal row, each frame a long thin horizontal cell (about 5 times wider than tall). A long arm made of thick bubbling red demon-fox chakra shooting out to the RIGHT from the left edge of the cell and ending in a big three-clawed hand. Colors: blood red body, red-orange inner stripe, small orange-yellow highlights, dark wine-red outline, a few red bubbles along its length. Frame 1: a short stub at the left edge. Frame 2: the arm reaches one third of the cell. Frame 3: two thirds, the claw opening. Frame 4: full length, claw wide open at the right edge. Frame 5: full length, claw closing (grabbing). Frame 6: the arm pulling back to half length with the claw closed. The arm always starts at the same point on the left edge, at mid height. No body, no character, only the chakra arm.
```

### 64. `rugido_onda` — 6 quadros, 3 colunas × 2 linhas
```
Sprite sheet, 6 frames in a 3-by-2 grid. A beast's roar shockwave of red fox chakra seen from the side: curved arcs and rings bursting outward to BOTH the left and the right from an empty point at the upper middle of the cell (a character's head will be there), plus a low ring of dust and red chakra spreading on the ground. Frame 1: two small bright arcs near the center. Frame 2: three arcs on each side, red with orange-yellow edges. Frames 3-4: the arcs wide and far, the ground ring spreading to the cell edges, small rocks and grass bits flying. Frame 5: thin broken arcs near the edges. Frame 6: a few red specks and dust at the edges. Same ground line in every frame. Colors: red, red-orange, orange-yellow, dark wine outline, brown dust.
```

### 65. `explosao_raposa` — 8 quadros, 4 colunas × 2 linhas
```
Sprite sheet, 8 frames in a 4-by-2 grid. A violent dome-shaped explosion of thick red demon-fox chakra erupting around an EMPTY standing spot in the lower middle of each cell (a crouching character will be there). Frame 1: red chakra bubbles gathering tightly around the spot. Frame 2: a bright orange-yellow flash ring at ground level. Frames 3-4: a big round red dome of bubbling chakra bursting outward, with jagged spikes and flying bubbles, orange-yellow at its inner edge. Frame 5: the dome at its biggest, starting to tear apart into chunks. Frames 6-7: chunks, bubbles and red steam flying outward and upward. Frame 8: a few embers and steam puffs near the top and the edges. Same ground line in every frame. Never pink or magenta inside the effect.
```
Depois de receber: `importar_efeito.py` com `--quadros 6 --tamanho 192x40 --ancora centro --fps 18` (63), `--quadros 6 --tamanho 192x112 --ancora base --fps 16` (64)
e `--quadros 8 --tamanho 176x160 --ancora base --fps 16` (65). Ligação: 63 no lugar de `Lutador.desenharBracoChakra`, 64 no `fxNoInicio` do Rugido (hoje
`fx:onda_choque`), 65 no `fxNoInicio` da Explosão (hoje `fx:carga_kyuubi`).

Ligação dos efeitos 58–62 no código (Frente 1, já feita: usa a folha assim que ela existir): `manto_ativar` em `Lutador.transformar`, `manto_bolhas` no lugar de `desenharBolhasManto`, `manto_fim` em `destransformar`,
`garra_chakra`/`manto_impacto` nos golpes `k1_*` quando existirem. Até lá o jogo segue com o provisório.

## Sasuke — efeitos que faltam (Lote 12 e Selo 2; prompts de 2026-12-05)

**Situação (2026-12-05, noite): as 11 folhas (66–76) foram geradas no GEMINI (pedido do usuário) e estão no jogo.** Originais em `efeitos personagens/fx66. hosenka.png` … `fx76. eclipse_impacto.png`
(prefixo `fx` porque os números 70–76 já eram de referências). O Gemini desenha linhas de grade e põe as células em 3×3: as folhas em grade foram cortadas
célula a célula antes do importador; o verde que sobrou na fumaça (descarga) e na franja foi trocado por cinza-lilás. Prévias: `assets/fx/_previas/contato_sasuke_base.png`
e `contato_sasuke_selo2.png`. Ligar no combate (Frente 4): fio, ryuka, selo_aura, chama_maldita, kunai_explosiva, lamina_vento, chidori_negro, descarga, eclipse_impacto.
Automação do Gemini: a página bloqueia o formulário para o receptor; a imagem sai pelo resultado do `javascript_tool` (canvas → dataURL), que o app grava em arquivo.

Mesmo procedimento: conversa nova, cole o **BLOCO BASE** uma vez e depois **um prompt por imagem** (paisagem 1536×1024, salvo onde diz quadrado).
Salve em `efeitos personagens/` como `<número>. <chave>.png` e mande aqui. Cada efeito é uma folha separada.
Já existem e são reaproveitados: `chidori`, `chidori_rastro`, `chidori_impacto`, `bola_fogo`, `sopro_fogo`, `shuriken`, `kunai`, `explosao`, `riscos`.
Exceção à regra do BLOCO BASE: nos efeitos do **Selo Amaldiçoado** (70–76) o roxo/violeta É a cor do efeito. Nesses, peça o fundo **verde puro #00FF00**
no lugar do magenta (já está escrito em cada prompt).

| # | Chave | Para quê | Quadros | Tamanho no jogo |
|---|---|---|---|---|
| 66 | `hosenka` | bola de fogo pequena do Hōsenka (5 em leque), voando para a direita (laço) | 4, 1 linha | 28×20 |
| 67 | `fio` | fio de aço esticado do Sasuke até o alvo (também serve para a Kin) | 4, 1 linha | 160×12 |
| 68 | `ryuka` | linha de fogo correndo rente ao chão, para a direita | 6, 3 × 2 | 240×40 |
| 69 | `sharingan_contra` | risco vermelho do contra-ataque do Sharingan | 4, 1 linha | 72×72 |
| 70 | `selo_aura` | chamas violetas do Selo 1 em volta do corpo (laço) | 6, 3 × 2 | 96×120 |
| 71 | `chama_maldita` | Grande Chama Amaldiçoada: bola de fogo violeta grande voando (laço) | 6, 3 × 2 | 96×72 |
| 72 | `kunai_explosiva` | kunai com selo caindo e explodindo no chão | 6, 3 × 2 | 64×64 |
| 73 | `lamina_vento` | lâmina de vento em diagonal para baixo (voo do Eclipse) | 4, 1 linha | 72×48 |
| 74 | `chidori_negro` | Chidori negro na mão (laço) | 6, 3 × 2 | 56×56 |
| 75 | `descarga` | descarga em área do Chidori Negro | 6, 3 × 2 | 160×96 |
| 76 | `eclipse_impacto` | impacto do mergulho final do Eclipse da Maldição | 8, 4 × 2 | 224×144 |

### 66. `hosenka` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, seamless loop. A small fireball flying to the RIGHT, seen from the side: a round bright yellow-white core at the front (right), orange flames around it and a short tapering red-orange flame tail trailing to the LEFT. Each frame the flame tongues flicker to a different shape; same size and position in every frame. Dark red outline. Small object, filling about half of each cell.
```

### 67. `fio` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames stacked as 4 thin horizontal cells in one column (each cell about 12 times wider than tall). A single taut steel ninja wire stretched horizontally across the whole cell, seen from the side: a 2-pixel-thick light silver-gray line with a tiny white glint. Frame 1: the wire straight. Frame 2: the glint moved a little to the right. Frame 3: the wire vibrating, a very slight wave. Frame 4: straight again with the glint near the right end. Nothing else.
```

### 68. `ryuka` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid, each cell very wide and short (about 6 times wider than tall). A line of fire racing along the ground to the RIGHT, seen from the side, low and flat: tall flame tongues at its leading right end, a long burning streak of low flames behind. Frame 1: a short burst of flame at the left edge. Frame 2: the fire line reaches one third of the cell. Frame 3: two thirds, with tall flames at the front. Frame 4: the whole cell, flames tallest. Frame 5: the flames lower and breaking into pieces. Frame 6: a few small embers and thin smoke wisps. Colors: yellow-white core, orange, red, dark red outline, a little gray smoke.
```

### 69. `sharingan_contra` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row. A fast counter-attack slash flash: a sharp crescent cut swept diagonally from lower-left to upper-right, bright white inside with a crimson red edge and three small black comma (tomoe) shapes spinning around it. Frame 1: a thin bright line. Frame 2: the full crescent, brightest. Frame 3: the crescent thinner, tomoe spreading out. Frame 4: fading red fragments.
```

### 70. `selo_aura` — 6 quadros, 3 × 2 (laço) — FUNDO VERDE
```
IMPORTANT for this image only: use a solid flat pure GREEN background (#00FF00) instead of magenta, and never use green in the effect. Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop, each cell taller than wide. A dark violet cursed-seal chakra aura of flickering flames rising around an EMPTY standing human silhouette area in the middle of each cell (a character will stand there): flame tongues on both sides and above the head, thicker near the feet. Colors: deep purple-black outer flames, violet, a few light lilac highlights, black outline. Each frame the flames lick upward in a different shape; same size and position in every frame. The middle of the cell stays empty.
```

### 71. `chama_maldita` — 6 quadros, 3 × 2 (laço) — FUNDO VERDE
```
IMPORTANT for this image only: use a solid flat pure GREEN background (#00FF00) instead of magenta, and never use green in the effect. Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop. A big cursed fireball flying to the RIGHT, seen from the side: a round core of pale lilac-white at the front, wrapped in thick violet and dark purple flames, with a long ragged dark-purple flame tail to the LEFT and a few black wisps. Each frame the flames swirl to a different shape; same size and position. Black outline.
```

### 72. `kunai_explosiva` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid. Frame 1: a kunai with a paper explosive tag tied to its ring, falling diagonally down to the right, at the top of the cell. Frame 2: the kunai stuck in the ground at the bottom middle, the tag glowing orange. Frame 3: a bright yellow-white flash at the bottom middle. Frames 4-5: a round explosion of orange and red fire with dark gray smoke and flying dirt, its bottom sitting on the ground line. Frame 6: a fading cloud of dark gray smoke with a few embers. Dark red outline on the fire.
```

### 73. `lamina_vento` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row. A sharp crescent wind blade flying diagonally DOWN and to the RIGHT (about 35 degrees below horizontal): a curved white and pale-gray blade with light cyan edges and two thin speed lines behind it. Frame 1: thin and small at the upper left. Frames 2-3: the full blade moving down-right. Frame 4: the blade breaking into thin streaks. No ground.
```

### 74. `chidori_negro` — 6 quadros, 3 × 2 (laço) — FUNDO VERDE
```
IMPORTANT for this image only: use a solid flat pure GREEN background (#00FF00) instead of magenta, and never use green in the effect. Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop. A crackling ball of BLACK lightning held in a hand (do NOT draw the hand): a small bright lilac-white core surrounded by jagged black and dark violet electric bolts that spit out in all directions, a few short sparks. Each frame the bolts point in different directions; same size and position in every frame.
```

### 75. `descarga` — 6 quadros, 3 × 2 — FUNDO VERDE
```
IMPORTANT for this image only: use a solid flat pure GREEN background (#00FF00) instead of magenta, and never use green in the effect. Sprite sheet, 6 frames in a 3-by-2 grid, each cell wider than tall. An area lightning discharge on the ground, seen from the side: from one bright point in the middle, jagged black and violet lightning bolts burst outward along the ground to BOTH sides and a little upward, with a flat glowing ring on the ground. Frame 1: a bright lilac-white flash point. Frames 2-3: bolts reaching the left and right edges of the cell. Frame 4: the bolts branching and flickering. Frames 5-6: fading sparks and thin smoke.
```

### 76. `eclipse_impacto` — 8 quadros, 4 × 2 — FUNDO VERDE
```
IMPORTANT for this image only: use a solid flat pure GREEN background (#00FF00) instead of magenta, and never use green in the effect. Sprite sheet, 8 frames in a 4-by-2 grid, each cell wider than tall. A huge dive impact on the ground, seen from the side: Frame 1: a black and violet lightning streak coming down from the top into the middle of the ground. Frame 2: a blinding lilac-white flash at the impact point. Frames 3-4: a wide dome-shaped shockwave of black lightning and violet chakra bursting outward, rocks and dirt flying, a cracked crater on the ground. Frames 5-6: the dome at its widest, bolts reaching the cell edges. Frames 7-8: dark purple smoke, falling rocks, fading sparks; the crater stays. The bottom of the effect sits on a flat ground line.
```
Depois de receber: `tools/fx/importar_efeito.py` com o número de quadros, a grade e o tamanho da tabela acima (âncora `base` para 68, 70, 72, 75 e 76; `centro`
nos outros). O importador já detecta a cor do fundo sozinho (a mais comum da imagem), então o fundo verde funciona sem opção extra.

## Kakashi Shippuden — efeitos do Lote 21 (prompts de 2026-12-06, Frente 1)

Mesmo procedimento: conversa nova, cole o **BLOCO BASE** uma vez e depois **um prompt por imagem** (paisagem 1536×1024).
Salve em `efeitos personagens/` como `fx<número>. <chave>.png` (prefixo `fx` porque 77–80 já são referências) e mande aqui.
Exceção: o **Kamui** (82) é roxo-escuro e preto — nele o fundo é **verde puro #00FF00** (já escrito no prompt). Os de raio e água ficam no magenta do BLOCO BASE.
Já existem e são reaproveitados: `chidori` / `chidori_rastro` / `chidori_impacto` (rastro e acerto do Raikiri), `bola_fogo` (Gōkakyū), `fumaca` (clone), `explosao`, `terra`.
Olhos Sharingan / Mangekyō: só no rosto do sprite (Frente 1), sem folha de efeito.

| # | Chave | Para quê | Quadros | Tamanho no jogo |
|---|---|---|---|---|
| 77 | `lobo_raio` | Raijū Tsuiga: lobo de raio correndo para a direita (projétil que persegue; laço) | 6, 3 × 2 | 80×44 |
| 78 | `dragao_agua` | Suiryūdan: dragão d'água avançando para a direita (projétil; laço) | 6, 3 × 2 | 128×80 |
| 79 | `cabo_raio` | Raiden: cabo elétrico esticado entre o Kakashi e o clone (laço) | 4, 1 coluna | 112×16 |
| 80 | `ninken` | Ninken: cão ninja saindo do chão e mordendo (1 cão por alvo) | 6, 3 × 2 | 56×48 |
| 81 | `raikiri` | Raikiri na mão (laço; mais branco e maior que o Chidori) | 6, 3 × 2 | 64×64 |
| 82 | `kamui` | Kamui: vórtice que puxa e some com o alvo | 8, 4 × 2 | 180×180 |

### 77. `lobo_raio` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop, each cell wider than tall. A wolf made entirely of LIGHTNING running fast to the RIGHT, seen from the side: the body is a bright white-blue electric shape with a clear wolf silhouette (pointed ears, open jaws with fangs, four legs in a gallop, long tail), built from jagged crackling bolts, a pale white core and light cyan and electric blue edges, with a few short sparks trailing to the LEFT. Each frame shows the next pose of a gallop cycle (legs stretched, then gathered) and the bolts flicker; same size and position in every frame. Thin dark blue outline. No ground, no rider.
```

### 77b. `lobo_raio` v2 — galope de verdade (2026-12-06, retorno do usuário "o lobo de raio precisa ter animação tambem")
A v1 deixava as pernas quase paradas (esticadas em todo quadro). Esta pede uma pose de galope diferente por quadro.
```
Sprite sheet on a solid flat pure MAGENTA background (#FF00FF), 6 frames in a 3-by-2 grid, read left to right, top row then bottom row, seamless loop, each cell wider than tall. The SAME wolf made of LIGHTNING galloping to the RIGHT, seen exactly from the side, like the classic photo study of a galloping animal. The body is a solid, readable wolf shape (pointed ears, open jaws with fangs, thick legs, long tail) made of bright white-blue electricity: pale white core, light cyan and electric blue edges, thin dark blue outline, only a few short sparks trailing to the LEFT. The legs MUST be in a clearly different position in every frame:
Frame 1: full stretch in the air - front legs reaching far forward, hind legs stretched far back, body long and low, no paw touching the ground.
Frame 2: front paws landing under the chin, hind legs still back, head slightly down.
Frame 3: front legs pushing back under the chest, hind legs swinging forward, back starting to arch.
Frame 4: gathered in the air - all four legs tucked under the belly and crossing, back arched up high, body short and round.
Frame 5: hind paws landing under the belly, front legs lifting and starting to reach forward.
Frame 6: hind legs pushing back hard, front legs reaching forward, body stretching out again (leads back into frame 1).
The body rises in frame 4 and is lowest in frame 2. Same size and same horizontal position of the wolf in every cell. No ground, no shadow, no grid lines, no numbers, no text.
```

### 78. `dragao_agua` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop, each cell wider than tall. A Chinese-style dragon made of WATER charging to the RIGHT, seen from the side: a big dragon head at the right with open jaws, horns and whiskers made of water, and a thick wavy serpent body curling back to the LEFT edge of the cell, ending in spray. Colors: deep blue, medium blue, light cyan highlights, white foam and splashes, dark navy outline. Each frame the body waves and the foam and droplets move; same size and position in every frame. No ground.
```

### 79. `cabo_raio` — 4 quadros, 1 coluna (laço)
```
Sprite sheet, 4 frames stacked as 4 thin horizontal cells in one column (each cell about 7 times wider than tall). A single electric lightning cable stretched horizontally across the whole cell, seen from the side: a jagged crackling bolt with a bright white core and light cyan and electric blue edges, small sparks jumping off it. Each frame the zigzag of the bolt is different and the sparks are in other places; it always touches both the left and right edges of the cell at mid-height. Nothing else.
```

### 80. `ninken` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid, each cell a little wider than tall. A ninja tracking dog bursting out of the ground and biting, seen from the side, facing RIGHT: a medium-size dog with brown and gray fur, a dark blue Konoha forehead protector on its head and a small dark blue vest. Frame 1: the ground cracking with a little dirt at the bottom middle. Frame 2: the dog's head and front paws bursting up through the ground, dirt flying. Frame 3: the dog lunging up and right with its jaws wide open. Frame 4: the jaws closed in a bite at the right side of the cell, a small white bite flash. Frame 5: the dog holding the bite, pulling down. Frame 6: the dog sinking back into the ground with a puff of dust. The ground line is flat at the bottom of every cell; the dog never goes outside the cell. Dark brown outline.
```

### 81. `raikiri` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop. A crackling ball of lightning held in a hand (do NOT draw the hand): a big blinding white core with a pale blue glow around it, many long jagged white and light-blue electric bolts shooting out in all directions, a few bolts much longer than the others, small sparks around. It must look stronger and whiter than a normal blue lightning ball. Each frame the bolts point in different directions and change length; the core keeps the same size and position in every frame. Thin electric blue outline.
```

### 82. `kamui` — 8 quadros, 4 × 2 — FUNDO VERDE
```
IMPORTANT for this image only: use a solid flat pure GREEN background (#00FF00) instead of magenta, and never use green in the effect. Sprite sheet, 8 frames in a 4-by-2 grid, square cells. A space-time distortion vortex seen from the front, centered in the cell: a spiral of dark purple, deep violet and black swirling arms turning clockwise into a black center, with thin lilac light streaks along the arms and small shards of the background being sucked in. Frame 1: a tiny dark point with a thin ring. Frames 2-3: the spiral growing. Frames 4-6: the full spiral at its biggest (filling about 80 percent of the cell), each frame turned a little more clockwise. Frame 7: the spiral collapsing toward the center. Frame 8: a tiny black point with a few lilac sparks. Black outline.
```
Depois de receber: `tools/fx/importar_efeito.py` com o número de quadros, a grade e o tamanho da tabela acima (âncora `base` para 80; `centro` nos outros).

**Gerados e importados em 2026-12-06** (Frente 1, automação no ChatGPT; originais `efeitos personagens/fx77–fx82. <chave>.png`; juiz 2 rodadas, APROVADO,
laudo em [revisao_fx_kakashi_2026-12-06.md](revisao_fx_kakashi_2026-12-06.md)). Tamanhos finais, que diferem da tabela: `lobo_raio` 80×44 com 5 quadros (o 6º repetia o 1º),
`dragao_agua` 176×110 (o de 128 ficava menor que o Kakashi), `kamui` 144×144 (o de 180 passava de 1,5× o boneco). `ninken` q4 = mordida 2 px mais baixa.
Olhos: `fx:olho_sharingan` / `fx:olho_mangekyo` (7×5, desenhados à mão) e posição por quadro em `data/characters/kakashi.json` → `olhos.pos`,
no olho COBERTO pela bandana (correção do usuário), gerada por `efeitos personagens/kakashi_shippuden/olhos/achar_olho.py`. Versões da rodada 1 em `assets/fx/_antigo/kakashi_r1/`.
Ligação no combate (trocar os provisórios em código) pedida à Frente 4.

## Pacote "efeitos profissionais" (2026-12-07, Frente 1) — prompts 83–100
Pedido do usuário: "todos os personagens com efeitos bonitos e profissionais" (o "tchum"). Inventário de 2026-12-07: 91 dos 148 golpes especiais
não têm efeito; Rock Lee, Dosu, Zaku e Kin não têm nenhum; fio, makibishi, sopro_fogo, hosenka, rasengan_mao e rasengan_kyuubi estão fracos
ou com pixel grosso. Ordem: **A** (rastros gerais, que melhoram os golpes físicos de todos) → **B** (Som e Lee) → **C** (refazer os fracos) → **D** (Zabuza).
Fluxo de sempre: conversa nova, BLOCO BASE + o **COMPLEMENTO PRO** abaixo, depois um prompt por imagem; importar com `tools/fx/importar_efeito.py`.
Ligar no golpe (data/golpes, src/combat) é com a Frente 4; `onda_som` já entra sozinha (TecnicasDosu chama `tocarFx`).

### COMPLEMENTO PRO (cole logo depois do BLOCO BASE)
```
Quality bar: these effects must look like polished modern pixel-art fighting games (Streets of Rage 4 hit effects, Skullgirls / Guilty Gear sparks, but in crisp pixel art). For EVERY effect:
- 3-tone layering: a white-hot core, a saturated main color, a dark outer edge; plus a few small secondary particles (sparks, droplets, debris) that fly off and fade.
- Strong timing: 1 quick anticipation frame, the BIGGEST and brightest frame early (frame 2 or 3), then a longer breakup where the shape tears into pieces and thins out. Never fade by transparency: break the shape apart.
- Bold readable silhouette at small size, clean 1-pixel dark outline only where it helps, no noisy single pixels, no muddy colors.
```

| # | Chave | Para quê | Quadros | Tamanho no jogo | Lote |
|---|---|---|---|---|---|
| 83 | `rastro_soco` | arco curto (smear) dos socos e combos | 4, 1 linha | 64×48 | A |
| 84 | `rastro_chute` | meia-lua larga dos chutes e voadoras | 4, 1 linha | 96×64 | A |
| 85 | `rastro_giro` | anel de vento dos chutes giratórios (Konoha Senpū/Daisenpū, giro baixo), laço | 6, 3 × 2 | 128×48 | A |
| 86 | `rastro_subida` | arco vertical dos golpes para cima (Konoha Shōfū, uppercut, corte ascendente) | 4, 1 linha | 56×96 | A |
| 87 | `cratera` | impacto pesado no chão (Omote Renge, quedas, Guilhotina) | 6, 3 × 2 | 144×64 | A |
| 88 | `folhas_konoha` | folhas verdes levantadas pelo giro do Lee | 6, 3 × 2 | 112×64 | B |
| 89 | `onda_som` | anel sonoro do Dosu (já ligado no código) | 6, 3 × 2 | 160×96 | B |
| 90 | `ar_corrente` | tubo de ar comprimido do Zaku, horizontal (laço) | 4, 1 coluna | 192×48 | B |
| 91 | `explosao_ar` | estouro de ar com poeira (Zankūkyokuha, Explosão de Pressão) | 6, 3 × 2 | 112×96 | B |
| 92 | `sinos` | sinos da Kin balançando e soltando ondas (laço) | 6, 3 × 2 | 64×64 | B |
| 93 | `anel_agulhas` | anel de senbons girando em volta do alvo (laço) | 4, 1 linha | 96×48 | B |
| 94 | `fio` v2 | fio de aço com brilho (Sasuke e Kin) | 4, 1 coluna | 160×12 | C |
| 95 | `makibishi` v2 | estrepes espalhados no chão | 4, 1 linha | 72×24 | C |
| 96 | `sopro_fogo` v2 | jato de fogo saindo da boca | 5, 1 linha | 252×112 | C |
| 97 | `hosenka` v2 | bolinha de fogo do Hōsenka (laço) | 4, 1 linha | 28×20 | C |
| 98 | `rasengan_mao` v2 | Rasengan na mão (laço), pixel fino | 6, 3 × 2 | 48×48 | C |
| 99 | `rasengan_kyuubi` v2 | Rasengan vermelho da Kyuubi (laço), pixel fino | 6, 3 × 2 | 64×64 | C |
| 100 | `corte_espada_grande` | corte largo da Kubikiribōchō (Guilhotina, combo do Zabuza) | 5, 1 linha | 144×96 | D |

### 83. `rastro_soco` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row. A short horizontal punch smear arc pointing to the RIGHT, like the motion trail of a fast fist: a thick crescent swoosh, white-hot at the leading right tip, pale cyan in the middle, thin deep blue at the tail. Frame 1: a thin short streak appearing. Frame 2: the full thick crescent, biggest and brightest, 3 small white speed lines next to it. Frame 3: the crescent thinner and split into 2 slices. Frame 4: only small broken slivers near the right tip. No fist, no hand.
```

### 84. `rastro_chute` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row. A wide half-moon kick smear sweeping from bottom-left up to the RIGHT, like the motion trail of a powerful roundhouse kick: a thick curved blade of air, white-hot along its outer edge, pale cyan body, deep blue inner edge, with a few tiny white sparks flying off the tip. Frame 1: thin arc starting low. Frame 2: the full wide half-moon, biggest and brightest. Frame 3: the arc thinner, torn into 3 pieces. Frame 4: a few small slivers and sparks only. No leg, no foot.
```

### 85. `rastro_giro` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, seamless loop, each cell about 2.5 times wider than tall. A flat horizontal ring of whirlwind seen slightly from above, like the wind around a spinning kick: an ellipse of 3 to 4 curved white and pale-cyan wind blades chasing each other clockwise, white-hot on the front blade, deep blue on the back ones, small dust specks flung outward. Each frame the blades rotate one step; the ring keeps the same size and center in every frame. No person.
```

### 86. `rastro_subida` — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row, each cell taller than wide. A vertical rising smear arc, like the trail of a fast uppercut or rising kick, curving from the bottom up to the top-right: thick crescent, white-hot at the top tip, pale cyan body, deep blue tail at the bottom, small white speed sparks shooting upward. Frame 1: short streak at the bottom. Frame 2: full tall crescent, biggest and brightest. Frame 3: thinner, split into 2 pieces. Frame 4: small slivers near the top. No person.
```

### 87. `cratera` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid, each cell about 2.2 times wider than tall, everything sitting on the BOTTOM edge of the cell (ground level). A heavy impact on the ground seen from the side: Frame 1: a bright white flash flat on the ground. Frame 2: the biggest frame: a wide shockwave dome of dust, rock chunks flying up and outward, cracks spreading on the ground, white-yellow center. Frame 3: dust cloud wider and lower, chunks at their highest. Frame 4: chunks falling, dust rolling outward. Frame 5: low dust breaking into tufts, a dark crack mark on the ground. Frame 6: a few small dust puffs and pebbles. Colors: warm beige dust, gray-brown rocks, white-yellow flash, dark brown outline.
```

### 88. `folhas_konoha` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid, each cell about 1.8 times wider than tall, the swirl rising from the BOTTOM edge of the cell. A gust of wind lifting a swirl of small green tree leaves from the ground, like leaves kicked up by a spinning kick: Frame 1: a few leaves lifting from the ground with a small dust puff. Frame 2: a swirling spiral of 12 to 15 leaves, the biggest frame, white wind streaks. Frame 3: leaves spread wider and higher. Frame 4: leaves scattering outward. Frame 5: fewer leaves tumbling down. Frame 6: 3 or 4 leaves falling. Leaves: two greens with a light yellow-green highlight and a dark green outline; wind streaks white and pale cyan.
```

### 89. `onda_som` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid, each cell about 1.7 times wider than tall, centered near the BOTTOM of the cell. A ring of sound waves bursting outward from one point, seen from the side and slightly above (flattened ellipses): 2 to 3 concentric wobbly rings, distorted like vibrating air, with small sharp zigzag marks between them. Frame 1: a small bright ring. Frame 2: biggest and brightest: rings expanding with zigzag shock marks. Frames 3 to 5: rings bigger and thinner, breaking into dashed arcs. Frame 6: only a few faint dashed arc fragments at the edges. Colors: white core, pale lavender-blue, steel blue, dark navy outline. No purple, no pink, no magenta.
```

### 90. `ar_corrente` — 4 quadros, 1 coluna (laço)
```
Sprite sheet, 4 frames stacked in ONE column, each cell about 4 times wider than tall, seamless loop. A continuous horizontal blast of compressed air flowing to the RIGHT, seen from the side: a tube of 5 to 7 long white and pale-cyan wind streaks of different lengths, with spiral swirls and small dust specks carried along, slightly wider at the right end. Each frame the streaks and swirls move right by one step, so it loops. Same size and position in every frame. Colors: white, pale cyan, light gray-blue, a little beige dust.
```

### 91. `explosao_ar` — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid, each cell slightly wider than tall. A violent burst of compressed air exploding outward from a point, seen from the side: Frame 1: a small white sphere of compressed air. Frame 2: the biggest frame: a white shock sphere with a sharp ring around it and radial wind streaks, beige dust thrown out. Frame 3: the ring expands, dust cloud grows. Frame 4: the ring breaks into curved wind fragments, dust rolling. Frame 5: dust tufts and a few wind slivers. Frame 6: small dust puffs only. Colors: white, pale cyan, light blue-gray, warm beige dust, dark gray outline.
```

### 92. `sinos` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells, seamless loop. Two small golden ninja bells hanging from a thin taut steel wire that crosses the top of the cell, ringing: the bells swing left and right, and small white-and-pale-yellow curved sound marks (little arcs) pop out around them on the frames where they swing hardest. Same wire position in every frame. Colors: gold, light yellow highlight, brown-orange shadow, dark brown outline, silver wire.
```

### 93. `anel_agulhas` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, each cell twice as wide as tall, seamless loop. A flat horizontal ring of 12 thin silver senbon needles seen slightly from above (ellipse), all pointing inward to the center, slowly rotating around an empty center: needles on the front half brighter and slightly bigger, on the back half darker. A tiny white glint on 2 needles. Each frame the ring rotates by one step. Same size and center in every frame. Colors: white, light silver, steel gray, dark gray outline.
```

### 94. `fio` v2 — 4 quadros, 1 coluna
```
Sprite sheet, 4 frames stacked in one column, each cell about 12 times wider than tall. A single taut ninja steel wire stretched across the whole cell: a crisp 2-pixel line, light silver with a darker gray underside, and a bright white glint with a small 4-point star sparkle traveling along it. Frame 1: glint at the left. Frame 2: glint at one third, the wire slightly vibrating. Frame 3: glint at two thirds. Frame 4: glint at the right end, wire straight. Nothing else.
```

### 95. `makibishi` v2 — 4 quadros, 1 linha
```
Sprite sheet, 4 frames in one horizontal row, each cell 3 times wider than tall, everything on the BOTTOM edge of the cell. Caltrops (makibishi: small dark iron spiked stars with 4 points) scattered on the ground, seen from the side: Frame 1: 3 caltrops bouncing just above the ground with a tiny dust puff. Frame 2: 6 caltrops landing spread out, small dust puffs. Frame 3: 7 caltrops resting on the ground, a white glint on 2 spikes. Frame 4: same as 3 with the glint on 2 different spikes. Colors: dark steel gray, light gray highlight, black outline, a little beige dust.
```

### 96. `sopro_fogo` v2 — 5 quadros, 1 linha
```
Sprite sheet, 5 frames in one horizontal row, each cell about 2.2 times wider than tall. A jet of fire blown out to the RIGHT from a point at the left edge (the mouth, not drawn): Frame 1: a small bright yellow-white puff at the left. Frame 2: a cone of flame shooting right, half the cell. Frame 3: the biggest frame: a long roaring cone of fire filling the cell, white-yellow core, orange body, red curling flame tongues, small embers flying. Frame 4: the cone breaking into separate flame balls. Frame 5: small flames and gray smoke wisps. Dark red outline.
```

### 97. `hosenka` v2 — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, seamless loop, small cells. A small fireball flying to the RIGHT: round white-yellow core at the front, a ring of orange flame, a short tapering red flame tail trailing left, 2 tiny embers behind. Crisp fine pixels (it must stay readable at only 28x20 pixels). The flame tongues of the tail change shape each frame; the core stays the same size and place.
```

### 98. `rasengan_mao` v2 — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells, seamless loop. A spinning sphere of blue chakra (a swirling energy ball held in the palm, palm not drawn): a white-hot core, light blue and cyan spiral bands swirling around it, a thin deep blue outer rim with small wind streaks whipping around the edge. Crisp fine pixel detail (it must read well at 48x48 pixels), NOT big blocky pixels. Each frame the spiral rotates one step; size and center identical in every frame.
```

### 99. `rasengan_kyuubi` v2 — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells, seamless loop. A spinning sphere of red-orange fox chakra: white-yellow core, orange and red spiral bands swirling around it, dark crimson outer rim, small flame-like chakra wisps whipping around the edge. Crisp fine pixel detail (it must read well at 64x64 pixels), NOT big blocky pixels. Each frame the spiral rotates one step; size and center identical in every frame.
```

### 100. `corte_espada_grande` — 5 quadros, 1 linha
```
Sprite sheet, 5 frames in one horizontal row, each cell 1.5 times wider than tall. A huge sword slash arc from top-left sweeping down to bottom-right, like the trail of a giant cleaver sword: a thick crescent blade of light, white-hot leading edge, pale silver-blue body, steel blue tail, with small water droplets and white sparks flying off. Frame 1: thin line appearing at the top. Frame 2: biggest and brightest full crescent. Frame 3: thinner, a second faint echo arc behind it. Frame 4: torn into 3 slices with droplets. Frame 5: a few slivers and droplets. No sword, no person.
```

**Resultado (2026-12-07):** as 18 foram geradas e importadas. O "pale silver-blue" do 100 e o "silver" do 93 saíram lilás: na próxima vez escrever "cool steel blue-gray, NO lavender". O 98 (Rasengan da mão) não serve a 16 px; a folha antiga continua. Recortar o 96 pelos vãos (os quadros têm larguras muito diferentes).


## Pacote do Itachi (2026-12-07, Frente 1) — prompts 101–107
Mesma conversa dos 83–100 (as regras e o COMPLEMENTO PRO valem para todas). Cada prompt foi enviado com o início "Next image, same rules for the whole conversation (landscape 1536x1024):".

### 101. `corvos_shuriken`
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells. A black crow flying to the RIGHT that TRANSFORMS into a spinning steel shuriken: Frame 1: a black crow with one red eye, wings up. Frame 2: wings down, the crow starts to dissolve at the tail into black feathers. Frame 3: the biggest frame: a burst of black feathers in a ring with a dark red flash, the 4-pointed shuriken shape appearing in the center. Frame 4: a steel shuriken spinning, a few black feathers trailing left. Frame 5: the shuriken rotated 45 degrees, fewer feathers. Frame 6: the shuriken rotated again, one last feather. The shuriken stays in the same center in frames 4 to 6. Colors: black and dark blue-gray feathers, dark red eye and flash, light steel gray shuriken with a white glint, black outline.
```

### 102. `sharingan_giro`
```
Sprite sheet, 4 frames in one horizontal row, square cells, seamless loop. A single big glowing SHARINGAN eye seen from the front (just the eye shape, no face): almond-shaped eye with white sclera, a bright red iris with a black pupil and three black comma-shaped tomoe around it. Each frame the three tomoe rotate clockwise by 30 degrees; the eye outline and iris stay exactly the same size and position. Thin dark red glow pixels around the eye outline. Colors: red, dark red, black, white, light gray.
```

### 103. `mangekyo_itachi`
```
Sprite sheet, 4 frames in one horizontal row, square cells, seamless loop. A single big glowing MANGEKYO SHARINGAN eye of Itachi seen from the front (just the eye shape, no face): almond-shaped eye with white sclera, a bright red iris with a black pinwheel pattern of three curved blades joined around a black center circle. Each frame the pinwheel rotates clockwise by 40 degrees; the eye outline and iris stay exactly the same size and position. Thin dark red glow pixels around the eye, a single thin red tear line under the eye. Colors: red, dark red, black, white, light gray.
```

### 104. `genjutsu_espiral`
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells a little taller than wide, seamless loop. A genjutsu illusion trapping a person (the person NOT drawn: an empty person-sized space in the middle): a vertical swirling cage of thin red and black spiral ribbons with small black tomoe shapes and black crow feathers circling around that empty space, like a hypnotic vortex seen from the side. Each frame the ribbons, tomoe and feathers rotate one step around; same size and center in every frame. Colors: black, dark red, bright red, white highlights, dark gray feathers.
```

### 105. `tsukuyomi_mundo`
```
Exception for this image only: NO magenta background and NOT a sprite sheet. A single full 16:9 pixel-art game BACKGROUND (fills the whole image edge to edge): the TSUKUYOMI illusion world of Naruto, seen from the side like a beat 'em up stage: a blood-red sky, a huge pitch-black full moon with a thin white rim high in the sky, drifting clouds drawn as flat black shapes with white edges, a flat barren ground drawn in inverted negative colors (white ground with black cracks and black outlines), a few thin black dead trees on the horizon. Only black, white, red and dark red. Eerie and still, with empty open space in the lower middle for fighters.
```

### 106. `amaterasu`
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells a little taller than wide, everything sitting on the BOTTOM edge of the cell. AMATERASU black flames (Itachi's jutsu) igniting on the ground, seen from the side: Frame 1: a tiny black ember with a crimson spark. Frame 2: small pitch-black tongues of flame. Frame 3: tall black flames rising. Frame 4: the biggest frame: a roaring column of PITCH-BLACK flames, as tall as a person, with thin crimson-red outer edges and a few dark red embers flying up. Frames 5 and 6: still tall, the flame tongues change shape. Frame 7: flames shrinking, splitting into separate tongues. Frame 8: a few low black flames and smoke wisps. The flames must be truly BLACK (#000000 and very dark gray-blue), not gray, with crimson and bright red only on the edges and sparks.
```

### 107. `amaterasu_queima`
```
Sprite sheet, 4 frames in one horizontal row, cells a little taller than wide, seamless loop, everything on the BOTTOM edge of the cell. Medium AMATERASU black flames burning steadily on a spot (to stick to a burning enemy's body, enemy not drawn): pitch-black flame tongues about half a person tall, thin crimson-red edges, 2 to 3 small dark red embers rising. Each frame the flame tongues flicker and change shape; same overall size and base in every frame. Truly BLACK flames, not gray.
```

Referência do Susanoo (conversa das referências, `docs/prompts_formas.md` nº 77 v3): `efeitos personagens/77. ref_trans_itachi_susanoo v3.png` (Itachi dentro do Susanoo + o Susanoo sozinho, perfil para a direita).


## Pacote do Itachi v2 (2026-12-08, Frente 1): corvos legíveis, aura do Mangekyō, bola do Hōsenka (prompts 108–114)
Motivo: o usuário marcou no artefato "Jutsus do Itachi" que mal dá para perceber que são corvos (folhas escuras e borradas). Regra nova para corvo:
POUCOS e GRANDES, silhueta de perfil com bico, asa aberta com penas separadas e cauda em leque, contorno de luz azul-acinzentada fria e brilho
branco nas penas, olho vermelho. Conversa nova: BLOCO BASE + COMPLEMENTO PRO, e cada prompt começa com
"Next image, same rules for the whole conversation (landscape 1536x1024):".

### 108. `corvo_voo` v2 — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, wide cells, seamless loop. ONE big black CROW seen exactly from the side, flying to the RIGHT, a full wing-flap cycle: wings high, wings level, wings low, wings level, wings high again. The crow must be instantly readable as a crow: sharp pointed black beak, round head with a small glowing red eye, wide wings with clearly separated long finger feathers at the tips, fan-shaped tail. Feathers are black with a cool steel blue-gray rim light on the top edges and a few white highlight pixels on the wings, NO lavender. Same size and same body position in every frame, only the wings move.
```

### 109. `corvos` v2 — 8 quadros, 4 × 2
```
Sprite sheet, 8 frames in a 4-by-2 grid, wide cells. A small FLOCK of only 4 big black CROWS bursting out from the center and flying away to the RIGHT and up, side view: Frame 1: a puff of black feathers in the center. Frame 2: the biggest frame: 4 crows spread out with wings wide open, a ring of loose feathers. Frames 3 to 6: the 4 crows fly further right and apart, flapping, each one a clear crow silhouette (pointed beak, red eye, separated wing-tip feathers, fan tail). Frames 7 and 8: only 2 crows left near the right edge, then a few falling feathers. Black feathers with a cool steel blue-gray rim light and white highlight pixels, small red eyes, NO lavender, NO purple.
```

### 110. `corvos_explosao` v2 — 8 quadros, 4 × 2 (base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells taller than wide, everything rising from the BOTTOM edge of the cell. A person-sized column of black feathers EXPLODES into a flock of black CROWS (the body of a ninja turning into crows; the ninja is not drawn): Frame 1: a tall dark column of black feathers the height of a person. Frame 2: the column cracks into crow shapes. Frame 3: the biggest frame: 6 big crows bursting outward and upward with wings wide open, feathers flying. Frames 4 to 6: the crows fly up and to both sides, each one a clear side-view crow (pointed beak, red eye, separated wing-tip feathers, fan tail). Frames 7 and 8: 2 crows leaving at the top corners and a few feathers falling. Black with cool steel blue-gray rim light and white highlight pixels, red eyes, NO lavender.
```

### 111. `corvos_redemoinho` v2 — 8 quadros, 4 × 2 (base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells taller than wide, everything standing on the BOTTOM edge of the cell. A person-tall WHIRLWIND of 5 big black CROWS circling around an empty center (a ninja vanishing or appearing; the ninja is not drawn): Frame 1: a few feathers swirling at ground level. Frames 2 to 6: 5 crows fly in a tilted circle around the empty center, climbing from the feet to head height, each frame the crows move further along the circle; crows in front are bigger, crows behind are smaller and darker. Each crow is a clear side-view crow silhouette (pointed beak, red eye, separated wing-tip feathers, fan tail). Frames 7 and 8: the crows fly off upward and out, leaving loose feathers. Black with cool steel blue-gray rim light and white highlight pixels, NO lavender.
```

### 112. `corvos_shuriken` v2 — 6 quadros, 3 × 2
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells. ONE big black CROW flying to the RIGHT that TRANSFORMS into a spinning shuriken: Frame 1: a clear side-view black crow, wings up, pointed beak, red eye, separated wing-tip feathers, fan tail. Frame 2: wings down, the tail starts breaking into black feathers. Frame 3: the biggest frame: a burst ring of black feathers with a dark red flash, a 4-pointed shuriken appearing in the center. Frame 4: a dark steel 4-pointed shuriken spinning, 3 black feathers trailing left. Frame 5: the shuriken rotated 45 degrees, 2 feathers. Frame 6: rotated again, one feather. The shuriken is big (half the cell) and stays in the same center in frames 4 to 6. Black feathers with cool steel blue-gray rim light, red eye and flash, steel gray shuriken with a white glint, NO lavender.
```

### 113. `mangekyo_aura` — 6 quadros, 3 × 2 (laço, base)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide, everything standing on the BOTTOM edge of the cell, seamless loop. A SUBTLE dark-red chakra AURA around a standing person (the person is NOT drawn: the inside of the aura is empty background): thin flickering crimson and dark red flame wisps that follow the outline of a standing body, only 2 to 4 pixels thick, a little taller at the head and shoulders, open at the feet. Plus 3 SMALL black crows flying in a slow circle around the body at chest height: each frame the crows move one step along the circle (one crow in front, two behind, the ones behind smaller). Each crow is a tiny but clear side-view crow (beak, red eye, spread wings). The aura flickers a little each frame but keeps the same size and base. Colors: crimson, dark red, black, cool blue-gray rim on the crows. NOT a big fire: calm and thin.
```

### 114. `hosenka_bola` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, square cells, seamless loop. A small round FIREBALL flying to the RIGHT with a black steel SHURIKEN clearly visible in its center: a 4-pointed dark steel shuriken with a white glint, spinning 22 degrees each frame, wrapped in a ball of orange and yellow flame with a white-hot core, a short flame tail to the left. The fireball keeps the same size and the same center in every frame; only the flames flicker and the shuriken turns. Colors: white, yellow, orange, red-orange, dark red outline, steel gray and black for the shuriken.
```

## Clone de água do Itachi (2026-12-08, Frente 1): surgir e se desfazer (prompts 115–116)
Motivo: o usuário pediu no artefato "animação do clone surgindo da água e depois dele se dissolvendo em água novamente" (Combo Uchiha; vale para o Karasu Bunshin).
A folha só desenha a água em forma de gente (sem rosto nem roupa); o código revela o sprite do clone por cima. Mesma conversa do pacote v2.

### 115. `agua_surgir` — 8 quadros, 4 × 2 (base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells taller than wide, everything standing on the BOTTOM edge of the cell. A WATER CLONE FORMING: water rising from a puddle and shaping into the outline of a standing person (no face, no clothes: only clear blue water). Frame 1: a small round puddle of bright blue water on the ground with ripples. Frame 2: the puddle bulges up into a short mound. Frame 3: a column of water rises to knee height. Frame 4: the column rises to chest height and starts to take a human shape with shoulders. Frame 5: the biggest frame: a full person-tall water silhouette of a standing ninja (head, shoulders, arms at the sides, legs), water streaming down its surface, a splash ring at its feet. Frame 6: the water skin bursts open from the top: splashes and droplets fly outward from the head and shoulders. Frame 7: only thin water streams running down and droplets falling, a puddle at the feet. Frame 8: a few last droplets and a thin puddle. Anime-style water: bright cyan and medium blue with white highlights and a dark navy outline, 16-bit pixel art, crisp hard pixels, no anti-aliasing, no soft gradients, no semi-transparency. Same scale in all frames; the silhouette in frame 5 fills about 85% of the cell height. Solid flat magenta #FF00FF background, no grid lines, no text, no numbers, nothing touching the cell edges.
```

### 116. `agua_dissolver` — 8 quadros, 4 × 2 (base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells taller than wide, everything standing on the BOTTOM edge of the cell. A WATER CLONE MELTING back into water (no face, no clothes: only clear blue water). Frame 1: a full person-tall water silhouette of a standing ninja (head, shoulders, arms at the sides, legs), water streaming down its surface. Frame 2: the head and shoulders droop and drip. Frame 3: the silhouette sags down to chest height and loses its human shape, splashes at the sides. Frame 4: the biggest frame: the water collapses into a wide splash crown with droplets flying outward. Frame 5: a low mound of water spreading out. Frame 6: a wide puddle with ripples and a few falling droplets. Frame 7: the puddle shrinks, ripples. Frame 8: a thin small puddle almost gone. Same water style, same scale and same rules as the previous image (frame 1 silhouette fills about 85% of the cell height).
```

## Efeitos de status (2026-12-08, Frente 1): prompts 117–123
Motivo: `src/combat/Status.js` já chama `fx:veneno`, `fx:gelo`, `fx:zzz` e `fx:paralisia` (e cita `fx:molhado`, `fx:distracao` e `fx:surdez`), mas não havia folha;
o jogo só tingia o corpo. Todas em laço, presas aos pés do alvo (âncora base, `L.x, L.y - L.z - 4`). Depois de importar, `tools/fx/status_celula.py`
põe o desenho na altura certa de uma célula do tamanho do corpo (≈96 px até o alto da cabeça). O que fica sobre o corpo é **vazado no meio**
(sem semitransparência, o personagem precisa continuar visível). Uma conversa nova com o BLOCO BASE e um prompt por vez, sem abas em paralelo.

### 117. `veneno` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide, seamless loop. POISON status effect: small round toxic BUBBLES and thin wisps of sickly vapor rising in a narrow column (as if from the body of a poisoned person, the person is NOT drawn): 5 to 7 bubbles of different sizes, each frame every bubble moves up a little, the top ones pop into tiny rings and new small ones appear at the bottom, so frame 6 flows back into frame 1. Colors: acid green, dark olive green, a little yellow-green highlight, dark green outline, white glint pixel on the big bubbles. NO purple. Same column width and height in every frame.
```

### 118. `gelo` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, cells taller than wide, everything standing on the BOTTOM edge of the cell, seamless loop. FROZEN status effect: jagged ICE CRYSTALS growing from the ground and around the OUTLINE of a standing person who is trapped in ice (the person is NOT drawn, and the inside of the shape is EMPTY background): a thick cluster of sharp ice shards around the feet and shins, thinner crystal spikes climbing up both sides of the body to the shoulders, a few small shards near the head, frost sparkles. The middle of the shape stays empty so the frozen person can be seen. The crystals do NOT move between frames: only the white glints and sparkles change place each frame. Colors: white, pale cyan, light blue, medium blue, dark navy outline. Opaque crystals, no transparency.
```

### 119. `zzz` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells, seamless loop. SLEEP status effect: three cartoon "Z" letters floating up and to the right, as in anime when someone falls asleep: a small Z at the bottom left, a medium Z in the middle, a big Z at the top right; each frame all of them float a little up and to the right and the top one fades into a smaller one leaving, so frame 6 flows back into frame 1. Thick bold pixel Z shapes, white with light blue shading and a dark navy outline. Only the Z letters, nothing else.
```

### 120. `paralisia` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, cells taller than wide, seamless loop. PARALYSIS status effect: crackling yellow ELECTRIC SPARKS jumping around the outline of a standing person (the person is NOT drawn; the middle of the shape stays EMPTY background): 5 or 6 short zig-zag lightning bolts and small spark stars spread from the feet to the head, each frame the bolts appear in DIFFERENT places around the outline. Colors: white core, bright yellow, golden orange, dark brown outline. Thin bolts, 1 to 2 pixels wide.
```

### 121. `molhado` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide, everything standing on the BOTTOM edge of the cell, seamless loop. SOAKED / WET status effect: water DRIPPING from a standing person who is drenched (the person is NOT drawn; the middle stays EMPTY background): a few big water droplets falling along both sides of the body from shoulder height to the ground, each frame every drop falls a step lower, and a small flat puddle at the bottom with a ripple ring that grows and resets. Colors: white highlight, light cyan, medium blue, dark navy outline. Only water, nothing else.
```

### 122. `distracao` — 6 quadros, 3 × 2 (laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells, seamless loop. CONFUSED status effect, as in anime: one big bold "?" question mark that bobs up and down and tilts a little left and right, with two small sweat drops beside it. The question mark keeps the same size and stays near the center of the cell; frame 6 flows back into frame 1. Colors: bright yellow with orange shading and a dark brown outline; sweat drops light blue with a navy outline.
```

### 123. `surdez` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, cells wider than tall, seamless loop. DEAFENED status effect: curved SOUND-WAVE arcs on BOTH sides of an empty center (where a person's head would be; nothing is drawn in the center): on the left side three arcs like "(((" and on the right side three arcs like ")))", each frame the arcs move outward one step and the outer one fades into a smaller dash, so frame 4 flows back into frame 1. Colors: pale silver-white, light steel blue, gray-blue outline. Thin arcs, 2 pixels wide.
```

## Gaara v2: tudo com areia (2026-12-08, Frente 1): prompts 124–140
Motivo: na revisão do artefato "Golpes do Gaara" o usuário pediu que **todo** golpe seja feito com areia (chicote e punho "feios, não combinam", "a areia está
atacando no chão", bote/chute forte/giro baixo/aéreo sem areia, cúpula que não cobre o corpo, pilar/braço/casulos/ondas pequenos, Funeral igual ao Caixão).
Pesquisa em `docs/pesquisa_gaara_golpes.md`. Areia igual às folhas fx118–fx128: bege-areia quente com sombra marrom e contorno marrom-escuro.
Conversa nova com o BLOCO BASE e mais a frase de estilo abaixo; um prompt por vez. Salvar como `efeitos personagens/<nº>. <chave>.png`.

Frase de estilo (colar junto do BLOCO BASE):
```
All effects in this conversation are SAND from the gourd of a calm desert ninja: dense packed sand with a grainy texture, warm sand beige (#D9B36A), light highlights (#F2D69A), brown shadows (#A8803F), a dark brown outline (#4A3018), and small loose sand grains and pebbles flying around the shapes. Big, bold, readable shapes; thick ropes and masses of sand, never thin lines.
```

### 124. `areia_chicote` v2 — 6 quadros, 3 × 2 (ataque1)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall. A SAND WHIP lashing forward at chest height (it floats in the air, it does NOT touch the bottom of the cell). Every frame starts at the LEFT edge of the cell, at the vertical middle. Frame 1: a short thick twisted stream of sand pokes out from the left edge. Frame 2: the stream grows to half the cell width, curling like a rope. Frame 3: the biggest frame: a thick rope of sand (as thick as a forearm) fully extended in a flat S-curve across almost the whole cell width, its tip snapping into a sharp burst of sand spikes and flying grains. Frame 4: the rope still long but starting to break into chunks. Frame 5: the rope pulls back toward the left and crumbles into falling grains. Frame 6: only a few grains in the air.
```

### 125. `areia_chicote2` — 6 quadros, 3 × 2 (ataque2)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells wider than tall. An OVERHEAD SAND LASH: a thick rope of sand coming from the TOP-LEFT corner, arching up and over and slamming diagonally DOWN to the right, ending at the vertical middle of the cell (it does NOT reach the bottom). Frame 1: a thick stream of sand rises at the top left. Frame 2: it arches up and over toward the right like a raised whip. Frame 3: the biggest frame: a wide crescent-shaped lash of sand sweeping from the top left down to the middle right, with a sharp spiky tip and a trail of flying grains along the arc. Frame 4: the crescent breaks into chunks. Frame 5: falling grains along the arc. Frame 6: a few last grains.
```

### 126. `areia_punho` — 6 quadros, 3 × 2 (ataque3)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall. A GIANT SAND FIST punching straight to the right at chest height, floating in the air (nothing touches the bottom of the cell). Every frame starts at the LEFT edge, at the vertical middle. Frame 1: a swirl of sand gathers at the left edge. Frame 2: a thick forearm of sand grows to the right with a closed fist forming at its end. Frame 3: the biggest frame: a huge clenched sand fist (its height about half the cell height) thrust far to the right on a thick sand arm, with streaks of sand trailing behind it. Frame 4: impact: the fist bursts into a star-shaped explosion of sand chunks at the right side. Frame 5: a cloud of sand chunks and grains spreading and falling. Frame 6: a few grains.
```

### 127. `areia_garra` — 6 quadros, 3 × 2 (bote)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide. A RISING SAND CLAW: a giant five-fingered hand made of sand that swipes UPWARD in front of the caster, from waist height up to above head height, leaving a curved trail of sand. Frame 1: a swirl of sand at the lower left at waist height (not on the ground). Frame 2: an open sand hand with sharp claw fingers forms, pointing to the right. Frame 3: the biggest frame: the huge claw swipes up and to the right in a big rising arc, a thick crescent trail of sand below it. Frame 4: the claw at the top right, fingers closing, grains flying up. Frame 5: the claw crumbles into falling chunks. Frame 6: a few grains falling.
```

### 128. `areia_estouro` — 6 quadros, 3 × 2 (chute forte)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall. A SAND BLAST pushed from an open palm straight to the right at chest height, floating in the air (nothing touches the bottom). Every frame starts at the LEFT edge, at the vertical middle. Frame 1: a small dense ball of spinning sand at the left edge. Frame 2: it bursts into a short cone of sand opening to the right. Frame 3: the biggest frame: a wide cone of sand spikes, chunks and pellets shot to the right, reaching almost the whole cell width, the cone as tall as half the cell. Frame 4: the cone breaks into separate flying pellets and chunks. Frame 5: dust and grains drifting and falling. Frame 6: a few grains.
```

### 129. `areia_rasteira` — 6 quadros, 3 × 2 (giro baixo, base)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall, everything on the BOTTOM edge of the cell. A LOW SAND SWEEP: a thick curved blade of sand sliding fast along the ground from left to right at shin height, like a low wave that trips the enemy. Frame 1: sand spurts up at the left of the bottom edge. Frame 2: a low crescent of sand forms and slides to the right. Frame 3: the biggest frame: a long low curved blade of sand (its height about a third of the cell) sweeping across most of the cell width, sand spraying up from its front. Frame 4: the blade reaches the right side and breaks into spray. Frame 5: dust and grains settling on the ground. Frame 6: a thin line of settling grains.
```

### 130. `areia_lanca` — 6 quadros, 3 × 2 (aéreo)
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells. A SAND SPEAR thrust DIAGONALLY DOWN and forward, from the TOP-LEFT corner toward the bottom right, floating in the air. Frame 1: a swirl of sand at the top left. Frame 2: a thick twisted spike of sand grows diagonally down to the right. Frame 3: the biggest frame: a long drill-like spear of twisted sand with a sharp point, going from the top left to near the bottom right, grains flying off its sides. Frame 4: the point bursts into a small explosion of sand chunks at the bottom right. Frame 5: the spear crumbles into falling chunks. Frame 6: a few grains.
```

### 131. `areia_rajada` — 6 quadros, 3 × 2 (Rajada de Areia, laço, base)
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells, everything on the BOTTOM edge of the cell, seamless loop. A BIG ROLLING WAVE OF SAND traveling to the right: a tall curling wave of sand (its height about 85% of the cell), the crest curling forward to the right with spikes of sand spray, a churning base of sand and a trail of dust behind it on the left. Each frame the curl rolls and the spray changes a little, so frame 6 flows back into frame 1. The wave keeps the same size and the same position in every frame.
```

### 132. `areia_onda` v2 — 8 quadros, 4 × 2 (Ryūsa Bakuryū, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells taller than wide, everything on the BOTTOM edge of the cell. A SAND TSUNAMI rising and crashing to the right. Frame 1: the ground bulges, sand spurts. Frame 2: a mound of sand rises to a third of the cell height. Frame 3: a wall of sand rises to two thirds of the cell height. Frame 4: a towering wave of sand filling almost the whole cell height, its crest starting to curl to the right. Frame 5: the biggest frame: the huge crest curls over to the right with massive spray and chunks of sand. Frame 6: the wave crashes down to the right in a big splash of sand. Frame 7: a wide low pile of churning sand with grains raining down. Frame 8: a low pile of sand and a few grains.
```

### 133. `areia_cupula` v2 — 8 quadros, 4 × 2 (Defesa Absoluta, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, square cells, everything on the BOTTOM edge of the cell. The ABSOLUTE SAND DEFENSE: a complete closed SPHERE of sand that wraps a standing person (the person is NOT drawn). Frame 1: a ring of sand bursts up from the ground. Frame 2: thick walls of sand spiral up on the left and right to chest height, the middle still open. Frame 3: the walls rise above head height and curve inward at the top. Frame 4: the walls close: a full round sphere of sand, slightly taller than wide, resting on the ground, filling about 90% of the cell height. Frame 5: the same closed sphere with its sand bands slowly swirling. Frame 6: the same closed sphere, bands swirled a little more (frames 5 and 6 can loop). Frame 7: the sphere crumbles from the top, chunks falling. Frame 8: a low pile of sand with grains settling.
```

### 134. `areia_mao` v2 — 8 quadros, 4 × 2 (Braço de Areia, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells taller than wide, everything rising from the BOTTOM edge of the cell. A GIANT SAND ARM erupting from the ground: a thick arm of sand bursting up from the ground and reaching high, ending in a huge open hand with claw-like fingers at the top of the cell, which then closes into a crushing fist. Frame 1: sand cracks and spurts up from the ground. Frame 2: a thick arm of sand shoots up to half the cell height. Frame 3: the arm reaches the top, an open sand hand with five claw fingers spreading wide. Frame 4: the biggest frame: the huge open hand at the top, the arm a thick column of sand down to the ground, grains flying. Frame 5: the hand closes into a fist. Frame 6: the closed fist squeezes, sand spraying out between the fingers. Frame 7: the arm crumbles from the top in falling chunks. Frame 8: a low pile of sand.
```

### 135. `areia_pilar` v2 — 8 quadros, 4 × 2 (Pilar de Areia, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells much taller than wide, everything rising from the BOTTOM edge of the cell. A MASSIVE PILLAR OF SAND erupting from the ground: a thick column with a wide base and a rough jagged top, twisted bands of sand spiraling up its sides. Frame 1: the ground cracks, a small mound of sand. Frame 2: the column bursts up to a quarter of the cell height. Frame 3: up to two thirds. Frame 4: the biggest frame: the full pillar filling the whole cell height, as wide as a third of the cell at its base, sand spraying off its top. Frame 5: the full pillar with the top spray falling. Frame 6: the pillar starts to crumble from the top, chunks falling. Frame 7: a short stump with falling chunks. Frame 8: a low pile of sand.
```

### 136. `areia_caixao` v2 — 8 quadros, 4 × 2 (Sabaku Kyū, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells taller than wide, everything on the BOTTOM edge of the cell. The DESERT COFFIN: sand rising from the ground and wrapping a standing person into a tall closed COCOON (the person is NOT drawn). Frame 1: a ring of sand bursts up from the ground. Frame 2: thick bands of sand spiral up to the knees. Frame 3: the bands spiral up to the chest. Frame 4: the bands reach above the head and close: a tall smooth oval cocoon of sand standing on the ground, filling about 90% of the cell height, as wide as a person's shoulders plus some extra. Frames 5 to 8: the same closed cocoon, its spiral bands slowly turning a little each frame (these four frames loop while the enemy is trapped). Same size in frames 4 to 8.
```

### 137. `areia_funeral` — 8 quadros, 4 × 2 (Sabaku Sōsō, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells taller than wide, everything on the BOTTOM edge of the cell. The DESERT FUNERAL: a tall closed cocoon of sand is CRUSHED and EXPLODES. Frame 1: a tall smooth oval cocoon of sand standing on the ground, filling about 80% of the cell height. Frame 2: the cocoon squeezes tighter, its spiral bands pulled hard like a wrung cloth. Frame 3: deep cracks with a dark red-orange glow inside split the cocoon. Frame 4: the cocoon is compressed smaller, the glowing cracks brighter. Frame 5: the biggest frame: the cocoon EXPLODES into a huge star-shaped burst of sand spikes and chunks flying outward and upward, with a white-yellow flash at the center. Frame 6: a big cloud of sand chunks falling. Frame 7: a heavy rain of sand pouring down onto a pile. Frame 8: a low pile of sand with a few grains. No blood, no body.
```

### 138. `areia_aviso` — 4 quadros, 1 linha (aviso do Ryūsa, laço, base)
```
Sprite sheet, 4 frames in one horizontal row, cells much wider than tall, everything on the BOTTOM edge of the cell, seamless loop. QUICKSAND WARNING on the ground, seen from the side and slightly above: a wide flat oval of churning sand with spiral ripples, small cracks at its edge and sand grains bouncing up from it. Each frame the spiral turns a little and the bouncing grains change place, so frame 4 flows back into frame 1. The oval keeps the same size and position in all frames; it is flat (its height about a quarter of its width).
```

### 139. `areia_surfe` — 6 quadros, 3 × 2 (Investida de Areia, laço, base)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall, everything on the BOTTOM edge of the cell, seamless loop. A SURGING MASS OF SAND rushing to the right, like a low thick wave with a broad flat top that a person could ride standing on it: its front curls forward to the right with spray, a long trail of dust and flying grains behind it on the left. Its height about half the cell. Each frame the front curl and the spray change a little, so frame 6 flows back into frame 1. Same size and position in all frames.
```

### 140. `areia_redemoinho` — 6 quadros, 3 × 2 (vitória, laço, base)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide, everything standing on the BOTTOM edge of the cell, seamless loop. A calm SAND SWIRL around a standing person (the person is NOT drawn; the middle of the shape stays EMPTY background): two thin ribbons of sand spiraling slowly around an empty person-shaped space from the feet up to above the head, a small ring of sand at the feet, a few floating grains. Each frame the ribbons turn a little around the empty center, so frame 6 flows back into frame 1. Same size in all frames.
```

## Rock Lee v2: vento e folhas (2026-12-08, Frente 1): prompts 199–208
Motivo: na revisão do artefato "Golpes do Rock Lee" o usuário marcou rastros azuis ("o Lee não usa chakra: o rastro podia ser vento branco/verde"),
folhas que quase não aparecem, bote/investidas sem rastro, Daisenpū com faíscas e anéis azuis, Omote Renge sem faixas nem impacto e carga com anel azul.
Pesquisa em `docs/pesquisa_lee_golpes.md` (no NTSD os rastros do Lee são laranja/marrom e branco, meia-lua de vento, riscos de velocidade, casulo de faixas).
Conversa nova com o BLOCO BASE e mais a frase de estilo abaixo; um prompt por vez. Salvar como `efeitos personagens/<nº>. <chave>.png`.
Importar com `python tools/fx/vento_lee.py [chave]`.

Frase de estilo (colar junto do BLOCO BASE):
```
All effects in this conversation are WIND and LEAVES made by a taijutsu ninja who cannot use chakra: gusts of white wind (#F4F8F0) with pale green shading (#BFE3B0) and a medium green outline (#4E8A3E), small Konoha tree leaves in bright green (#6CBF3C) with dark green (#2F6B26) shading, and a few small orange-brown accents (#C9772E) allowed. NEVER blue, NEVER cyan, NEVER a glowing energy aura. Bold, readable, chunky shapes.
```

### 199. `lee_rastro_soco` — 6 quadros, 3 × 2 (jab, bote, Combo da Juventude)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall. A WIND PUNCH STREAK: a short horizontal gust of air thrust straight to the right, floating in the air. Every frame starts at the LEFT edge of the cell, at the vertical middle. Frame 1: two short white wind lines appear at the left. Frame 2: they stretch to the right into a pointed cone of white wind with pale green edges. Frame 3: the biggest frame: a long pointed cone of wind lines reaching most of the cell width, a small burst of air rings at the tip and two tiny leaves flying. Frame 4: the cone thins and breaks into separate lines. Frame 5: short broken wind lines drifting. Frame 6: two tiny wisps.
```

### 200. `lee_rastro_chute` — 6 quadros, 3 × 2 (chute baixo, chute médio, aéreo)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells wider than tall. A KICK ARC: a thin crescent of wind drawn by a fast kicking foot, sweeping from the lower left up to the right, centered in the cell, the middle of the crescent stays EMPTY (only the thin arc itself is drawn). Frame 1: a short thin white curved line at the lower left. Frame 2: the arc grows into a quarter-circle crescent, white with a pale green edge and an orange-brown inner line. Frame 3: the biggest frame: a full thin half-moon crescent of wind across the cell, sharp pointed ends, a few tiny leaves flying from its tip. Frame 4: the crescent starts fading from its tail into broken segments. Frame 5: short broken wind segments. Frame 6: two tiny wisps.
```

### 201. `lee_rastro_giro` — 6 quadros, 3 × 2 (fim do combo, Senpū, laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall, seamless loop. A SPINNING WIND RING seen from the side: a flat horizontal ellipse of white wind bands (like a hula hoop of air seen at a low angle), the middle EMPTY, with 5 green Konoha leaves riding along the ring. Each frame the wind bands and the leaves move a little around the ellipse, so frame 6 flows back into frame 1. The ellipse keeps the same size and the same center in all frames.
```

### 202. `lee_rastro_subida` — 6 quadros, 3 × 2 (Konoha Shōfū)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide. A RISING KICK ARC: a big crescent of wind sweeping from the bottom of the cell straight UP to the top, like the path of a foot kicking upward, centered in the cell, the inside of the crescent EMPTY. Frame 1: a short white curve at the bottom. Frame 2: the crescent climbs to half the cell height, white with pale green edges and an orange-brown inner line. Frame 3: the biggest frame: a tall crescent of wind from bottom to top with a sharp tip at the top, a spray of green leaves shooting upward from the tip. Frame 4: the crescent breaks into segments, leaves still rising. Frame 5: wind wisps and falling leaves. Frame 6: two leaves and a wisp.
```

### 203. `lee_folhas_redemoinho` — 6 quadros, 3 × 2 (Konoha Senpū, laço, base)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide, everything standing on the BOTTOM edge of the cell, seamless loop. A WHIRLWIND OF LEAVES around a spinning person (the person is NOT drawn; the middle stays EMPTY background): two thick white wind ribbons spiraling around an empty person-shaped space from the feet up to the head, about 14 green Konoha leaves swirling with them, a low ring of wind and dust at the feet. Each frame the ribbons and leaves turn a little around the empty center, so frame 6 flows back into frame 1. Same size in all frames.
```

### 204. `lee_tornado` — 8 quadros, 4 × 2 (Konoha Daisenpū, laço, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells about as tall as wide, everything standing on the BOTTOM edge of the cell, seamless loop. A big OPEN TORNADO OF WIND: three wide bands of white wind with pale green shading forming a funnel that is narrow at the ground and wide at the top, the bands are separated by big EMPTY gaps so that a person spinning in the middle would stay fully visible, about 20 green Konoha leaves caught in the bands, dust swirling at the base. Each frame the bands and leaves rotate a little, so frame 8 flows back into frame 1. Same size and same center in all frames.
```

### 205. `lee_velocidade` — 4 quadros, 1 linha (bote, Investida, Investida da Folha, laço)
```
Sprite sheet, 4 frames in one row, cells wider than tall, seamless loop. SPEED LINES behind a dashing runner: 6 to 8 horizontal streaks of different lengths (white, pale green and one or two orange-brown), stacked from the top to the bottom of the cell like the trail behind a fast body, the streaks are thicker on the RIGHT side and taper to sharp points on the LEFT, a few small leaves blown to the left. Each frame the streaks shift and change length a little, so frame 4 flows back into frame 1. Same size in all frames.
```

### 206. `lee_poeira_carga` — 4 quadros, 1 linha (carregar e defender, laço, base)
```
Sprite sheet, 4 frames in one row, cells much wider than tall, everything on the BOTTOM edge of the cell, seamless loop. LOW GROUND DUST AND STEAM around the feet of someone gathering strength (no person drawn; the middle of the bottom edge stays EMPTY where the feet would be): small puffs of beige-gray dust pushed out to the left and right along the ground, thin pale steam wisps rising only a little, a few pebbles hopping. Nothing tall: the effect stays low, about a quarter of the cell height. Each frame the puffs roll outward a little, so frame 4 flows back into frame 1.
```

### 207. `lee_faixas` — 6 quadros, 3 × 2 (Omote Renge, laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide, seamless loop. A SPINNING BANDAGE COCOON: long off-white cloth bandages (#EDE6D3 with gray shading #A9A08C and a dark gray outline) wrapped in a tight spiral around an empty person-shaped space (the person is NOT drawn; the gaps between the bandage turns are EMPTY background), loose bandage ends fluttering out at the top and bottom, a few white wind lines. Each frame the spiral turns a little, so frame 6 flows back into frame 1. Same size and center in all frames.
```

### 208. `lee_impacto_chao` — 8 quadros, 4 × 2 (queda do Omote Renge, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells much wider than tall, everything on the BOTTOM edge of the cell. A HUGE GROUND CRASH from someone slammed head-first into the ground: Frame 1: a bright white flash star at the bottom center. Frame 2: a wide crater cracks open in the ground with a ring shockwave of white wind spreading left and right. Frame 3: the biggest frame: a tall burst of brown dirt, gray rocks and dust shooting up and out from the crater, cracks running along the ground. Frame 4: rocks flying high, a big dust cloud. Frame 5: the dust cloud spreads wider and lower, rocks falling. Frame 6: dust rolling out to the sides. Frame 7: thin dust and a few pebbles. Frame 8: only a cracked crater shape with a few pebbles.
```

### 209. `lee_portoes_ativar` — 8 quadros, 4 × 2 (abrir os Portões, base) — 2026-12-08
Conversa nova só com o BLOCO BASE (sem a frase de vento/folhas: aqui a energia é amarelo-laranja, como no NTSD).
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells wider than tall, everything standing on the BOTTOM edge of the cell. A taijutsu ninja OPENS HIS INNER GATES and raw power ERUPTS FROM THE GROUND around his feet (the person is NOT drawn; the middle of the bottom edge stays EMPTY where his feet and legs would be). Colors: bright yellow (#FFE14A), orange (#FF9A1F), deep orange-red (#D9481C) with a dark red-brown outline (#6A1E0E), white-hot cores (#FFFBEA), a few small light green sparks (#9BE36A); NEVER blue. Frame 1: a bright white-yellow flash line on the ground at the center and small cracks. Frame 2: sharp jagged spikes of yellow-orange energy shoot up from the ground on the left and right of the empty center, rocks and dust kicked out. Frame 3: the biggest frame: a crown of tall sharp yellow-orange energy spikes erupting from the ground in a ring around the empty center, about two thirds of the cell height, with flying pebbles and sparks. Frame 4: the spikes break into flame-like tongues and sparks, pale steam starts rising. Frame 5: lower tongues of orange energy and white steam wisps. Frame 6: small flickers of energy on the ground and steam drifting up. Frame 7: thin steam and a few sparks. Frame 8: only a few embers and a faint wisp of steam on the ground.
```
Importar: `python tools/fx/vento_lee.py lee_portoes_ativar`.


## Rodada 2 dos iniciais (2026-12-12): Sasuke
Use o BLOCO BASE antes. Duas folhas novas.

### `predicao_olhos`: abertura do secreto Predição Absoluta (corte de tela, 4 quadros, laço)
```
Sprite sheet, 4 frames in one row, landscape 1536x1024. A dramatic anime "cut-in" close-up of a 12-year-old ninja boy's EYES ONLY (Sasuke style): a wide horizontal strip showing both eyes, sharp angular eyebrows, a few spiky dark blue-black bangs falling over the top, pale skin, intense glare. Both eyes have the red Sharingan: bright red iris, black pupil, thin black ring, and exactly THREE black comma-shaped tomoe around the pupil. Across the 4 frames ONLY the tomoe rotate clockwise (30 degrees per frame) so the animation loops; the face, eyes, bangs and framing stay identical. No nose, no mouth, no headband plate, no crows, no feathers, no swirls, no Mangekyo pattern. Each frame is a wide 5:2 strip, the same size, separated by magenta.
```
Entra no jogo: `fx:predicao_olhos`, ~160×64 por quadro (o corte de tela amplia 2×), `ancora: centro`, laço.

### `predicao_onda`: estouro de chakra da Predição (6 quadros)
```
Sprite sheet, 6 frames in one row, landscape 1536x1024. A burst of RED chakra seen from the side, centered in each cell: frame 1 a small bright red-and-white flash; frames 2-3 a thin red ring expanding outward with three black comma-shaped tomoe spinning on the ring and sharp red chakra spikes; frame 4 the biggest, widest ring with tomoe and red sparks; frames 5-6 the ring breaks into red sparks and fades into small dark red wisps. Red, crimson, white and black only. No crows, no feathers, no character.
```
Entra no jogo: `fx:predicao_onda`, ~144×144 por quadro, `ancora: centro`, 14 fps, uma vez, à frente do Sasuke na ativação.

### `ryuka_sopro`: jorro do Katon Ryūka, da boca até o chão (5 quadros)
```
Sprite sheet, 5 frames in one row, landscape 1536x1024. A stream of orange-yellow fire breathed DIAGONALLY DOWNWARD to the right, from the top-left corner of each cell to the bottom-right corner, where it splashes on an invisible ground line (flat fiery splash, flames spreading sideways along the bottom). Frame 1: a small fire puff at the top-left (the mouth). Frame 2: the stream reaches halfway down. Frame 3: the full stream hits the ground with a big splash. Frame 4: full stream, the splash bigger and wider. Frame 5: the stream thins and breaks into embers, the splash shrinks. White-yellow core, orange body, red edges. Same scale in every frame, the start point always at the same top-left spot.
```
Entra no jogo: `fx:ryuka_sopro`, ~120×72 por quadro, a ponta de cima na boca do quadro do disparo (`bocas.ryuka` q3 [31,51]) e a ponta de baixo no chão, onde a `fx:ryuka` começa a correr. Tocar por `fxTira` na tira `ryuka`.

## Rodada 4 dos iniciais (2026-12-12): Sasuke, secreto vira Super Bola de Fogo
O usuário pediu que o secreto do Sasuke "poderia ser uma super bola de fogo". Use o BLOCO BASE antes. Duas folhas novas.

### `gokakyu_supremo`: a bola de fogo gigante voando (6 quadros, 3 × 2, laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, square cells, landscape 1536x1024, seamless loop. A GIANT FIREBALL flying to the RIGHT, seen from the side: a huge round sphere of roaring fire that fills most of the cell, a white-hot pale yellow core (#FFF6C8) a little right of center, bright yellow (#FFD23A) and orange (#FF8A1E) body, deep red (#D2321A) outer flames with a dark red-brown outline (#5A1408), a short thick flame tail streaming to the LEFT, big swirling flame tongues curling over its surface, a few embers flying back to the left. Each frame the flame tongues swirl and flicker a little, so frame 6 flows back into frame 1; the sphere keeps the same size and the same center in all frames. No smoke cloud, no character, no blue, no purple.
```
Entra no jogo: `fx:gokakyu_supremo`, ~200×176 por quadro, `ancora: centro`, laço a 12 fps; é o visual do projétil do secreto.

### `gokakyu_supremo_explosao`: explosão colossal de fogo no chão (8 quadros, 4 × 2)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells wider than tall, landscape 1536x1024, everything standing on the BOTTOM edge of the cell. A COLOSSAL FIRE EXPLOSION when a giant fireball hits the ground. Colors: white-hot core (#FFF6C8), yellow (#FFD23A), orange (#FF8A1E), deep red (#D2321A), dark red-brown outline (#5A1408), dark gray smoke (#3A3434) only at the end. Frame 1: a blinding white-yellow flash star on the ground at the center. Frame 2: a wide dome of fire bursts up from the ground, a ring shockwave of flame spreading left and right along the ground. Frame 3: the dome grows into a tall mushroom of fire half the cell height, flames shooting out sideways. Frame 4: the BIGGEST frame: a towering pillar and dome of roaring fire filling almost the whole cell, white-hot center, flame tongues and embers flying out. Frame 5: the fire column starts to break into big flame tongues, dark smoke at the top. Frame 6: lower flames spreading along the ground, thick dark smoke rising. Frame 7: small flames on the ground and drifting smoke and embers. Frame 8: a few embers and thin smoke wisps on scorched ground. Same scale in every frame, the center of the bottom edge always at the same spot.
```
Entra no jogo: `fx:gokakyu_supremo_explosao`, ~288×224 por quadro, `ancora: base`, 12 fps, uma vez, onde a bola explode.

## Kakashi (2026-12-13, Frente 1): prompts 275–282
Motivo: na página "Golpes do Kakashi" o usuário pediu efeitos próprios no lugar dos azuis padrão (rastros, carga), raio no clone e na explosão
do Raiton Kage Bunshin e uma imagem na tela ao ligar o Sharingan e o Mangekyō, como a do Sasuke. Conversa nova com o BLOCO BASE; um prompt por vez.
Rastros e carga: prata e branco (cabelo do Kakashi) com contorno cinza-chumbo e faíscas elétricas branco-amarelas, nunca azul.
Clone e explosão: raio com a mesma paleta do `fx:raikiri` (branco, ciano claro #A5E6FD, azul #469DFA, contorno #2754F7).

Frase de estilo dos rastros e da carga (colar junto do BLOCO BASE):
```
For the next effects: SILVER WIND SLASHES of a lightning ninja: crisp white (#FAFBFC) and silver-gray (#B9C2C9) streaks with a dark slate outline (#3B4452), plus a few tiny jagged electric sparks in white and pale yellow (#FFF3A8). NEVER blue, NEVER cyan, NEVER a glowing chakra aura. Bold, readable, chunky shapes.
```

### 275. `kakashi_rastro_soco` — 6 quadros, 3 × 2 (Investida)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall. A FAST THRUST STREAK: a short horizontal slash of air thrust straight to the right, floating in the air. Every frame starts at the LEFT edge of the cell, at the vertical middle. Frame 1: two short white lines appear at the left. Frame 2: they stretch into a pointed silver cone. Frame 3: the biggest frame: a long pointed cone of white and silver streaks reaching most of the cell width, a small burst at the tip with three tiny jagged electric sparks. Frame 4: the cone thins and breaks into separate lines. Frame 5: short broken lines drifting. Frame 6: two tiny wisps and one spark.
```

### 276. `kakashi_rastro_chute` — 6 quadros, 3 × 2 (chute voador)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells wider than tall. A KICK ARC: a thin crescent drawn by a fast kicking foot, sweeping from the lower left up to the right, centered in the cell, the middle of the crescent stays EMPTY (only the thin arc itself is drawn). Frame 1: a short thin white curved line at the lower left. Frame 2: the arc grows into a quarter-circle crescent, white with a silver-gray edge. Frame 3: the biggest frame: a full thin half-moon crescent across the cell, sharp pointed ends, three tiny jagged electric sparks flying from its tip. Frame 4: the crescent fades from its tail into broken segments. Frame 5: short broken segments. Frame 6: two tiny wisps.
```

### 277. `kakashi_rastro_giro` — 6 quadros, 3 × 2 (chute giratório, laço)
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells much wider than tall, seamless loop. A SPINNING SLASH RING seen from the side: a flat horizontal ellipse of white and silver streak bands (like a hoop of air seen at a low angle), the middle EMPTY, with 4 small jagged electric sparks riding along the ring. Each frame the bands and the sparks move a little around the ellipse, so frame 6 flows back into frame 1. The ellipse keeps the same size and the same center in all frames.
```

### 278. `kakashi_carga` — 4 quadros, 1 linha (carregar chakra, laço, base)
```
Sprite sheet, 4 frames in one row, cells much wider than tall, everything on the BOTTOM edge of the cell, seamless loop. LOW GROUND CRACKLE around the feet of someone gathering power (no person drawn; the middle of the bottom edge stays EMPTY where the feet would be): small puffs of pale gray dust pushed out to the left and right along the ground, short jagged white and pale-yellow electric sparks hopping along the ground, a few pebbles. Nothing tall: the effect stays low, about a quarter of the cell height. Each frame the sparks jump to new spots and the puffs roll outward a little, so frame 4 flows back into frame 1.
```

### 279. `kakashi_clone_raio` — 6 quadros, 3 × 2 (clone do Raiton Kage Bunshin, laço)
Sem a frase dos rastros. Paleta do Raikiri.
```
Sprite sheet, 6 frames in a 3-by-2 grid, cells taller than wide, seamless loop. LIGHTNING CRACKLING AROUND A STANDING PERSON (the person is NOT drawn; the middle stays EMPTY background in a person-shaped space from the bottom edge up to near the top): thin jagged lightning bolts in white (#FEFEFD) with light cyan (#A5E6FD) and bright blue (#469DFA) and a deep blue outline (#2754F7) running over and around the empty body shape, short sparks jumping out to the sides, two small arcs on the ground at the feet. Each frame the bolts jump to different places around the same empty shape, so frame 6 flows back into frame 1. Same size and center in all frames. No glow cloud, no aura fill, only the bolts and sparks.
```

### 280. `kakashi_raio_explosao` — 8 quadros, 4 × 2 (explosão do clone, base)
```
Sprite sheet, 8 frames in a 4-by-2 grid, cells about as wide as tall, everything standing on the BOTTOM edge of the cell. A LIGHTNING EXPLOSION on the ground. Colors: white (#FEFEFD), light cyan (#A5E6FD), bright blue (#469DFA), deep blue outline (#2754F7), dark gray smoke (#3A3E48) only at the end. Frame 1: a blinding white star flash at the bottom center. Frame 2: a dome of crackling lightning bursts up from the ground, thin bolts shooting out to the sides along the ground. Frame 3: the dome grows taller, a dozen jagged bolts radiating out in all directions. Frame 4: the BIGGEST frame: a huge ball of crackling lightning filling most of the cell, white center, long jagged bolts reaching the cell edges, sparks flying. Frame 5: the ball breaks into separate bolts and sparks, a little gray smoke at the top. Frame 6: scattered bolts on the ground and rising gray smoke. Frame 7: small sparks on the ground and thin smoke. Frame 8: two tiny sparks and a scorched mark. Same scale in every frame, the center of the bottom edge always at the same spot.
```

### 281. `kakashi_sharingan_olhos` — 4 quadros, 1 linha (corte de tela do Sharingan, laço)
Sem a frase dos rastros.
```
Sprite sheet, 4 frames in one row, landscape 1536x1024. A dramatic anime "cut-in" close-up of an ADULT ninja's EYES ONLY: a wide horizontal strip showing both eyes, messy spiky SILVER-WHITE hair falling over the top, a dark navy forehead protector headband with a steel plate pushed up and tilted at the top edge, pale skin, a dark navy cloth MASK covering everything below the eyes (the top edge of the mask crosses the bottom of the strip). On the LEFT side of the image his eye is normal: half-closed, calm, dark gray iris. On the RIGHT side of the image his eye is the red Sharingan: bright red iris, black pupil, thin black ring, exactly THREE black comma-shaped tomoe, and a thin vertical SCAR running straight down through that eye from the eyebrow to the cheek. Across the 4 frames ONLY the tomoe rotate clockwise (30 degrees per frame) so the animation loops; the face, eyes, hair and framing stay identical. No nose, no mouth, no crows, no swirls. Each frame is a wide 5:2 strip, the same size, separated by magenta.
```

### 282. `kakashi_mangekyo_olhos` — 4 quadros, 1 linha (corte de tela do Mangekyō, laço)
```
Sprite sheet, 4 frames in one row, landscape 1536x1024. The SAME dramatic anime "cut-in" close-up as before: an adult ninja's EYES ONLY, messy spiky silver-white hair, dark navy headband pushed up and tilted, pale skin, dark navy cloth mask below the eyes. LEFT side of the image: normal half-closed dark gray eye. RIGHT side of the image: the MANGEKYO SHARINGAN with the vertical scar through it: bright red iris with a black pattern of THREE curved scythe-like blades joined around a small black pupil, like a pinwheel shuriken, a thin black ring around the iris, a thin red tear-line of blood running down from the lower lid. Across the 4 frames ONLY the black pinwheel pattern rotates clockwise (30 degrees per frame) so the animation loops; everything else stays identical. No nose, no mouth, no crows. Each frame is a wide 5:2 strip, the same size, separated by magenta.
```
Entram no jogo: `fx:kakashi_sharingan_olhos` / `fx:kakashi_mangekyo_olhos`, ~180×72 por quadro, `ancora: centro`, laço (corte de tela como o `predicao_olhos`).

## Selo 2 do Sasuke — efeitos do combo J×7 (2026-12-15, ChatGPT no Chrome, fundo VERDE #00FF00)
Prompts completos em `efeitos personagens/90..95. s2_*.png` (base: o BLOCO BASE com fundo verde e tema "CURSED SEAL chakra: deep purple-black, dark violet, violet, pale lilac-white highlights, black outline, small black flame wisps").
Todos saíram certos na 1ª tentativa. Importados: `s2_garra_corte` (3x2, 144x104, celula), `s2_palma_impacto` (3x2, 128x96, celula), `s2_giro_garras` (3x2, 176x120, celula),
`s2_impacto_maldito` (5x1, 80x80, centro), `s2_garra_subida` (3x2, 104x144, celula), `s2_esmagamento` (4x2, 224x112, base). Ligação no combo: Frente 4.
