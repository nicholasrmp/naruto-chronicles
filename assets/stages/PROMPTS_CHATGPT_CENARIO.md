# Prompts do ChatGPT — efeitos e objetos de CENÁRIO (Frente 2)

Decisão do usuário (2026-12-02): objetos e efeitos de cenário são gerados **no ChatGPT** pelo usuário, para economizar gerações do PixelLab.
Fluxo: você gera **uma imagem por item** (cada efeito/objeto é uma imagem separada) e manda aqui dizendo a **chave**. Eu:
- recorto o fundo, separo os quadros, reduzo para o tamanho do jogo e aplico a paleta da fase (`assets/stages/<fase>/kit/paleta.json`);
- efeitos: entram pelo mesmo importador da Frente 1 (`tools/fx/importar_efeito.py` → `data/fx/assets.json`, chave `fx:cen_<nome>`);
- objetos: viram PNG em `assets/stages/<fase>/kit/` (ou `assets/stages/_comum/` quando servem para várias fases) e são ligados no mapa.
Enquanto a imagem não chega, o jogo continua com o provisório desenhado em código — nada quebra.

## Como pedir (vale para todos)
1. Abra **uma conversa nova** no ChatGPT, cole o **BLOCO BASE** do tipo (efeito ou objeto) e depois **um prompt por vez**.
2. Formato **paisagem (1536×1024)**, salvo quando o prompt disser quadrado.
3. Antes de mandar, confira: número de quadros certo, quadros do mesmo tamanho e sem encostar, fundo magenta liso, sem texto/número/grade,
   sem personagem. Se errar, peça na mesma conversa: *"Same image, but exactly N frames, evenly spaced, nothing touching, plain magenta background."*
4. Salve como PNG e mande aqui com a chave (ex.: "cen_respingo").

### BLOCO BASE — EFEITOS (cole uma vez no começo da conversa de efeitos)
```
You are making 2D environment VFX sprite sheets for a retro pixel-art beat 'em up (side view) based on a 2000s ninja anime. The stage is a long stone bridge over a grey-green sea on an overcast day: muted, slightly desaturated colors, soft light from the top-left. Rules for EVERY image in this conversation:
- Pixel art, 16-bit arcade style (like Streets of Rage / SNK backgrounds): hard pixel edges, limited palette, bold readable shapes, NO soft glow, NO blur, NO gradients, NO anti-aliasing, NO transparency.
- The image is an animation sprite sheet: frames laid out left to right (and top to bottom when there are two rows), in reading order, each frame inside an equal invisible cell, clearly separated by empty background, nothing overlapping or touching between frames, every frame the same scale; effects that touch the ground sit on the same invisible ground line in every frame.
- Background: one solid flat pure magenta color (#FF00FF) everywhere, with no shading, no floor, no shadow.
- Only the effect itself: NO character, NO text, NO numbers, NO labels, NO grid lines, NO borders.
- Never use magenta, pink or purple inside the effect. Outlines, when needed, are very dark brown (#281b17) or dark teal (#32494e), never pure black.
```

### BLOCO BASE — OBJETOS (cole uma vez no começo da conversa de objetos)
```
You are making 2D environment props for a retro pixel-art beat 'em up (side view) based on a 2000s ninja anime. The stage is a long stone bridge over a grey-green sea on an overcast day. Rules for EVERY image in this conversation:
- Pixel art, 16-bit arcade background style: hard pixel edges, limited palette, NO blur, NO gradients, NO anti-aliasing.
- Straight side view (elevation), like a 2D fighting game background: NO 3/4 view, NO top-down perspective, the object stands on a flat invisible ground line.
- Muted, slightly desaturated colors; soft overcast light from the top-left; outline in very dark brown (#281b17), never pure black.
- Weathered wood in these tones: #a17e55 #7f5e49 #654a41 #402e28; grey stone #a7b2a9 #758d91 #5c777e #32494e; rope #8f846d.
- Background: one solid flat pure magenta color (#FF00FF), no floor, no cast shadow. NO text, NO numbers, NO labels, NO characters.
- When asked for several pieces in one image, place them in a row, evenly spaced, not touching, all at the same scale.
```

---

## A Grande Ponte — lista (fechada após a revisão de composição e de objetos de 2026-12-02)

Prioridade: **1** = faz falta já (hoje é provisório feio ou o revisor reprovou) · **2** = dá vida ao mapa · **3** = capricho.

### Efeitos (animados)
| # | Chave | Quadros | Tamanho no jogo | Âncora | Onde aparece |
|---|---|---|---|---|---|
| E1 | `cen_respingo` | 6 | 56×56 | base | Queda no vão/fim da ponte (partes 4–5); inimigo pulando do mar (entrada "água") |
| E2 | `cen_onda_mureta` | 8 | 96×48 | base | Onda estourando atrás da mureta, de tempos em tempos (partes 2–5) |
| E3 | `cen_fogueira` | 8 (laço) | 44×52 | base | Fogueira do abrigo (parte 3, x 1530) — lenha + chamas |
| E4 | `cen_fumaca_sobe` | 8 (laço) | 32×80 | base | Fumaça da fogueira; chaminés/fogões da vila (parte 1) |
| E5 | `cen_lascas` | 6 | 72×56 | base | Caixote, barril e carga quebrando |
| E6 | `cen_cacos` | 6 | 56×40 | base | Jarro de barro quebrando |
| E7 | `cen_brilho` | 6 (laço) | 28×28 | centro | Item no chão piscando; "Segredo encontrado!" |
| E8 | `cen_agua_vao` | 4 (laço) | 96×48 | — | Mar visto de cima pelo buraco do tabuleiro (parte 4) |
| E9 | `cen_espuma_base` | 6 (laço) | 48×16 | base | Espuma batendo na base dos pilares e andaimes no mar (partes 4–5) |
| E10 | `cen_lanterna` | 4 (laço) | 12×16 | centro | Chama de lanterna tremendo (barraca, abrigo, casas da vila) |
| E11 | `cen_pano` | 6 (laço) | 24×36 | base* | Pano/fita pendurado balançando ao vento (postes, fôrmas da parte 4, varal da vila) |
| — | `poeira` (Frente 1) | — | — | — | Carga caindo / inimigo pulando do andaime: **reaproveita** o `fx:poeira` do combate |
| — | `fumaca` (Frente 1) | — | — | — | Ninjas da Névoa surgindo: **reaproveita** o `fx:fumaca` |

#### E1. `cen_respingo` — 6 quadros, 1 linha
```
Sprite sheet, 6 frames in one horizontal row. A water splash seen from the side, as when something heavy falls into the sea: Frame 1: small ring of white foam at the bottom. Frame 2: a column of grey-green water and white foam shoots up with droplets. Frame 3: tallest point, crown of water drops spreading outward. Frame 4: water falling back down, drops separating. Frame 5: low foam with a few drops. Frame 6: just a thin foam line. Colors: white #eae9db, light sea #b1d7dd #9ab1b6, sea green #3b757d #2b6068, outline dark teal #32494e.
```

#### E2. `cen_onda_mureta` — 8 quadros, 2 linhas de 4
```
Sprite sheet, 8 frames in a 4-by-2 grid. A sea wave crashing against a low stone wall, seen from the side; ONLY the water spray is drawn (the wall itself is NOT drawn — the bottom edge of each cell is where the wall top would be). Frame 1: a small foam bump at the bottom. Frames 2-3: white spray bursts upward and slightly to the right, wide fan shape. Frame 4: peak, tall spray with many droplets. Frames 5-6: spray falls and breaks into droplets. Frames 7-8: a few drops and a thin foam line, then almost nothing. Wide and low shape, about twice as wide as tall. Colors: white #eae9db #deded1, pale sea #b1d7dd #becfd2, sea green #57909c #3b757d, outline dark teal #32494e.
```

#### E3. `cen_fogueira` — 8 quadros, 2 linhas de 4 (laço)
```
Sprite sheet, 8 frames in a 4-by-2 grid, a seamless looping animation. A small campfire seen from the side: a few crossed dark logs on a ring of grey stones at the bottom (the same logs and stones in every frame, they do not move), with flickering flames on top: orange-yellow core, orange and red edges, flame tips change shape every frame, a couple of tiny embers rising. Flames about as tall as the logs are wide. Colors: logs #402e28 #654a41, stones #a7b2a9 #758d91, flames #ffe9a0 #ffb040 #e86a2a #b5482c, outline #281b17.
```

#### E4. `cen_fumaca_sobe` — 8 quadros, 1 linha (laço)
```
Sprite sheet, 8 frames in one horizontal row, a seamless looping animation. A thin column of grey smoke rising from a small source at the bottom center of each cell, swaying gently left and right, puffs drifting up and getting lighter and more broken toward the top. Tall and narrow shape (about 2.5 times taller than wide). Colors: smoke #deded1 #becfd2 #a2ada5 #829797, no outline.
```

#### E5. `cen_lascas` — 6 quadros, 1 linha
```
Sprite sheet, 6 frames in one horizontal row. A wooden crate bursting apart, seen from the side (only the flying pieces, no intact crate): Frame 1: a burst of planks and splinters starting at the bottom center. Frames 2-3: planks, nails and splinters fly up and outward in an arc, spinning. Frame 4: pieces at the top of their arc. Frames 5-6: pieces fall to the ground line and lie scattered, with a little dust. Colors: wood #a17e55 #7f5e49 #654a41 #402e28, dust #c9c2ad, outline #281b17.
```

#### E6. `cen_cacos` — 6 quadros, 1 linha
```
Sprite sheet, 6 frames in one horizontal row. A clay jar shattering, seen from the side (only the flying shards): Frame 1: burst of terracotta shards from the bottom center. Frames 2-4: curved shards fly up and out, spinning, with a puff of dust. Frames 5-6: shards land and lie scattered on the ground line. Colors: clay #cc6440 #b5482c #8a3422 #5e2418, dust #c9c2ad, outline #281b17.
```

#### E7. `cen_brilho` — 6 quadros, 1 linha, quadrado (laço)
```
Square image. Sprite sheet, 6 frames in one horizontal row, a seamless looping animation. A small four-pointed sparkle star that grows, shines and shrinks: Frame 1: a single tiny white dot. Frame 2: small 4-point star. Frame 3: bigger star with thin long rays. Frame 4: biggest, with 2 extra tiny sparkles nearby. Frame 5: medium. Frame 6: small. Colors: white #ffffff, pale yellow #fff2a0, light gold #e8c060.
```

#### E8. `cen_agua_vao` — 4 quadros, 2 linhas de 2 (laço)
```
Sprite sheet, 4 frames in a 2-by-2 grid, a seamless looping animation. A rectangular patch of dark grey-green sea water seen from above at a shallow angle, filling each cell completely edge to edge (no magenta inside the cells, only between them): small white wave crests and foam lines drifting slowly to the left; the top of the patch is darker (shadow under the bridge deck). Rectangle about twice as wide as tall. Colors: #285962 #2b6068 #3b757d #57909c, foam #b1d7dd #eae9db.
```

**Prioridade dos efeitos:** 1 → E3 fogueira, E1 respingo, E5 lascas · 2 → E2 onda na mureta, E4 fumaça, E7 brilho, E8 água do vão, E9 espuma · 3 → E6 cacos, E10 lanterna, E11 pano.
(*E11: a âncora fica no topo do pano, onde ele é amarrado.)

#### E9. `cen_espuma_base` — 6 quadros, 1 linha (laço)
```
Sprite sheet, 6 frames in one horizontal row, a seamless looping animation. White sea foam lapping around the base of a post standing in the water, seen from the side: a low, wide band of foam and small splashes at the water line, rising and falling a little each frame, with a few droplets; the post itself is NOT drawn (leave an empty gap in the middle of the foam where it would be). Very wide and low (3 times wider than tall). Colors: #eae9db #deded1 #b1d7dd #9ab1b6, sea edge #3b757d.
```

#### E10. `cen_lanterna` — 4 quadros, 1 linha, quadrado (laço)
```
Square image. Sprite sheet, 4 frames in one horizontal row, a seamless looping animation. A tiny candle flame inside a paper lantern window, only the flame and a small warm halo drawn as solid pixel shapes (no soft glow): the flame leans and changes height slightly each frame. Colors: #fff2a0 #ffd060 #ffb040 #e86a2a.
```

#### E11. `cen_pano` — 6 quadros, 1 linha (laço)
```
Sprite sheet, 6 frames in one horizontal row, a seamless looping animation. A strip of worn cloth tied at the top to an invisible pole, hanging down and waving gently in the wind to the right, the knot at the top stays in the same place in every frame. Tall and narrow (24 x 36 proportions). Faded off-white cloth with a pale teal stripe: #deded1 #becfd2 #a2ada5 #829797, outline #281b17.
```

### Objetos (hoje desenhados em código)
| # | Chave | Tamanho no jogo | Estados | Onde aparece |
|---|---|---|---|---|
| O1 | `obj_caixote` | 52×48 | inteiro + rachado | Quebrável (9 na Ponte) |
| O2 | `obj_barril` | 36×44 | inteiro + rachado | Quebrável (8 na Ponte) |
| O3 | `obj_jarro` | 26×30 | inteiro + rachado | Quebrável (4 na Ponte) |
| O4 | `obj_carga` | 48×34 | 1 | Carga pendurada no pórtico (parte 3) |
| O5 | `obj_itens` | 16–20 px | 3 peças | Ryō, ramen, pílula (caem dos quebráveis) |
| O6 | `obj_vao` | 90×51 e 110×50 | 2 tamanhos | Buraco quebrado no tabuleiro (parte 4) |
| O7 | `obj_casa_b` | ~190×≤200 | 1 | **Refazer** a casa de 2 andares da vila: porta pela metade (81 px; regra 105–110) |
| O8 | `obj_casa_c` | ~240×≤200 | 1 | **Nova** casa da vila: a casa A aparece 3 vezes na parte 1 |
| O9 | `obj_ferros` | ~135×34 | 1 | **Refazer** o feixe de vergalhões: hoje lê como toras vermelhas |

**Prioridade dos objetos:** 1 → O1–O3 quebráveis, O5 itens, O7 casa B · 2 → O4 carga, O6 vão, O9 ferros · 3 → O8 casa C.

#### O1–O3. Quebráveis — uma imagem com 6 peças em linha
```
One image, 6 props in a single row, evenly spaced, not touching, all at the same scale, standing on the same ground line: (1) a sturdy wooden shipping crate with plank sides and darker corner boards, (2) the same crate cracked and damaged, one plank broken; (3) a wooden barrel with two dark iron hoops, (4) the same barrel cracked with a split stave; (5) a round terracotta clay jar with a narrow neck, (6) the same jar cracked. Keep these proportions between them: crate 52 wide x 48 tall, barrel 36 x 44, jar 26 x 30 (the crate is the biggest, the jar the smallest).
```

#### O4. `obj_carga`
```
One prop: a heavy load hanging from a crane, side view: a wooden crate bound with two thick ropes crossing over it, the ropes meeting at an iron hook at the top center (the hook is at the very top of the object). Wider than tall (48 x 34 proportions, hook included).
```

#### O5. `obj_itens` — 3 peças em linha
```
One image, 3 small pickup items in a row, evenly spaced, same scale, bold and readable at very small size: (1) a small cloth money pouch tied at the top with a few gold coins beside it; (2) a steaming bowl of ramen noodles in a red-and-white bowl with chopsticks; (3) a small round brown soldier pill on a tiny white paper. These pickups must stand out: slightly brighter and more saturated than the rest of the scenery.
```

#### O6. `obj_vao` — 2 buracos em linha
```
One image, 2 holes broken through a pale grey stone bridge deck, seen from the side-above angle used by the floor of a 2D beat 'em up (the floor recedes slightly: the far edge is higher in the image than the near edge). Each hole: jagged broken concrete edges with cracks around, a few bent rusty iron rods sticking out over the opening, the inside of the hole left as flat magenta (it will show animated water). Hole 1 about 90 x 51 proportions, hole 2 about 110 x 50. Deck colors: #deded1 #ddddcf #a7b2a9 #95a3a2, cracks #829797, rods #7f5e49 #402e28.
```

#### O7. `obj_casa_b` — casa de pescador de 2 andares (refazer)
```
One building, straight front view (elevation), no 3/4 view: a two-storey fishermen's house from a misty seaside village. Ground floor is TALL: a wide open entrance with a cloth noren curtain, the doorway about half of the whole building height; dark weathered grey-brown wooden walls, ropes and two barrels at the base. Upper floor is short, with a small wooden balcony railing and fishing nets hanging from it. Faded red-orange clay tile roof (#b5482c #cc6440 #8a3422) with patches of moss, low eaves. Flat straight base. Proportions: about 190 wide x 200 tall. Muted, desaturated colors; only the roof is clearly red.
```

#### O8. `obj_casa_c` — casa nova da vila (variante)
```
One building, straight front view (elevation), no 3/4 view: a single-storey wide fishermen's workshop from a misty seaside village, different from a plain house: a wide sliding wooden door (about 110 px tall at the final 240 x 200 scale), a small window with bamboo blinds, drying fish hanging on a rope along the front, a stack of crates and a coiled rope at one corner, a short chimney on the roof. Faded red-orange clay tile roof (#b5482c #cc6440 #8a3422) with moss, weathered grey-brown wooden walls. Flat straight base. Proportions: about 240 wide x 190 tall.
```

#### O9. `obj_ferros` — feixe de vergalhões (refazer)
```
One prop, side view: a bundle of long thin rusty steel reinforcement bars (rebar) lying on two short wooden blocks, tied with wire in two places; the bar ends stick out unevenly and some are slightly bent; clearly thin metal rods, NOT logs. Rust colors #7f5e49 #8a3422 #654a41 with grey steel highlights #a7b2a9 #758d91. Long and low: 135 x 34 proportions.
```


---

## Campo de Treinamento — lista (planta em `assets/stages/campo_treinamento/PLANTA.md`)

**Ordem:** primeiro a **âncora** (gere 2 ou 3 versões e me mande; eu escolho com você). Depois, numa conversa nova, cole o BLOCO BASE do Campo,
**anexe a âncora escolhida** e diga *"Use the attached image as the style reference for everything in this conversation"*; aí gere objetos e efeitos.

### BLOCO BASE — CAMPO (cole uma vez no começo da conversa de objetos/efeitos do Campo)
```
You are making 2D environment art for a retro pixel-art beat 'em up (side view) based on a 2000s ninja anime. This stage is a forest training field outside a ninja village on a clear early morning: fresh greens, warm low sunlight from the top-left, soft shadows. Rules for EVERY image in this conversation:
- Pixel art, 16-bit arcade background style: hard pixel edges, limited palette, NO blur, NO gradients, NO anti-aliasing.
- Straight side view (elevation), like a 2D fighting game background: NO 3/4 view, NO top-down perspective; objects stand on a flat invisible ground line.
- Outline in very dark green-brown (#1f2a1c) or dark brown (#2e1f16), never pure black. Colors: grass #7fb85a #5e9a44 #3f7a3a, deep forest #1f4a2c, wood #a8794a #7a5636 #4e3524, stone #8a8a94 #5a5a66 #3a3a44, morning light #f2e2b0.
- Background: one solid flat pure magenta color (#FF00FF), no floor, no cast shadow. NO text, NO letters, NO numbers, NO characters.
- For animation sheets: frames left to right in equal invisible cells, nothing touching; never use magenta, pink or purple inside the art.
```

### A. Âncora de estilo — 1 imagem, paisagem (1536×1024). Gere 2–3 vezes.
```
Pixel art side-view background for a 2D beat 'em up (16-bit arcade style, like Streets of Rage stage backgrounds), seen perfectly from the side with no perspective. A forest training field outside a ninja village on a clear early morning. Layout from top to bottom: a light blue sky with a few soft clouds (top 25%); distant rounded forest canopy and hills in hazy blue-green (next 15%); then the EDGE OF A DENSE FOREST as a wall: tall straight tree trunks in dark brown with deep green bushes and ferns between them, its bottom forming one straight horizontal line across the whole image at about 58% of the height; below that line, a flat, empty field of trodden green grass with a few bare dirt patches, seen from the side (horizontal bands, no objects, no paths going into the distance), filling the bottom 42%. Warm low sunlight from the top-left, soft shadows. Colors: grass #7fb85a #5e9a44, foliage #3f7a3a #1f4a2c, trunks #6a4a32 #4e3524, sky #78b4e8 #d6ecfa, light #f2e2b0. Hard pixel edges, limited palette, no blur, no text, no characters, no UI.
```

### Objetos (depois da âncora escolhida)
| # | Chave | Tamanho no jogo | Parte | Observação |
|---|---|---|---|---|
| C1 | `campo_cerca` | ~180×40 | 1 | módulo de cerca baixa que repete (parede da parte 1) |
| C2 | `campo_konoha_longe` | 640×110 | 1 | telhados de Konoha + Monumento Hokage ao longe (faixa que repete) |
| C3 | `campo_arvore` | ~110×230 | 1 | árvore alta isolada (tronco + copa) |
| C4 | `campo_placa_lanterna` | 2 peças | 1 | placa de madeira sem texto + lanterna de pedra (tōrō) |
| C5 | `campo_alvos` | 3 peças | 1–2 | alvo redondo num poste com kunais cravadas, toco, boneco de palha |
| C6 | `campo_postes3` | ~200×110 | 2 | os três postes de madeira do teste dos guizos (marco) |
| C7 | `campo_pedra_memorial` | ~60×70 | 2 | pedra memorial preta e baixa |
| C8 | `campo_troncos` | 2 peças | 2 | tronco caído + toco alto quebrado |
| C9 | `campo_margem` | ~180×36 | 3 | módulo de margem de pedras que repete (parede da parte 3) |
| C10 | `campo_riacho_longe` | 640×90 | 3 | outra margem do riacho com mata, faixa que repete (a água corre por efeito) |
| C11 | `campo_pedras` | 3 peças | 3 | grupo de pedras, pedra grande, pontezinha de madeira |

#### C1. `campo_cerca`
```
One prop: a low rustic wooden fence segment seen from the side: three thick vertical posts with two horizontal rails, a few leafy green bushes growing at the bottom between the posts. The left and right ends must line up so the segment can repeat side by side seamlessly (the rails continue at the same height on both edges). Wide and low: 180 x 40 proportions.
```
#### C2. `campo_konoha_longe`
```
A wide distant background strip, side view, hazy and slightly desaturated by distance: the rooftops of a traditional Japanese-style ninja village (orange-red and teal tiled roofs, white walls, a few water towers) in front of a large rocky cliff with four giant carved faces of village leaders. The strip must tile left-right seamlessly (the left and right edges match). Very wide and low: 640 x 110 proportions. Soft blue morning haze, light from the top-left.
```
#### C3. `campo_arvore`
```
One prop: a single tall forest tree seen from the side: straight dark brown trunk with visible bark texture and a few roots spreading on the ground, a big rounded crown of layered green leaves at the top. Tall and narrow: 110 x 230 proportions.
```
#### C4. `campo_placa_lanterna` — 2 peças em linha
```
One image, 2 props in a row, evenly spaced, not touching, same scale, standing on the same ground line: (1) a simple wooden signboard on two short posts, the board left BLANK (no writing at all), weathered wood; (2) a traditional Japanese stone lantern (toro), grey stone, about the same height as the signboard. Proportions: signboard 60 x 70, lantern 30 x 60.
```
#### C5. `campo_alvos` — 3 peças em linha
```
One image, 3 props in a row, evenly spaced, not touching, same scale, standing on the same ground line: (1) a round wooden training target (light wood with red and white rings) nailed to a thick wooden post, with 3 small black kunai knives stuck in it; (2) a short wide tree stump with visible rings on top and a few roots; (3) a straw training dummy tied to a wooden post (straw body, rope bindings, no face). Proportions: target post 34 x 110, stump 46 x 26, dummy 36 x 80.
```
#### C6. `campo_postes3`
```
One prop: three thick upright wooden posts standing in a row with equal spacing, like the posts used for a ninja team's bell test, weathered wood with rope marks around the middle of each; the middle post can have a loose rope tied around it. Proportions: 200 x 110 (each post about 20 wide).
```
#### C7. `campo_pedra_memorial`
```
One prop: a low black memorial stone with a smooth polished front and rough sides, standing in a small patch of grass and a few small flowers at its base. NO readable text (only faint engraved lines). Proportions: 60 x 70.
```
#### C8. `campo_troncos` — 2 peças em linha
```
One image, 2 props in a row, evenly spaced, not touching, same scale, on the same ground line: (1) a fallen tree log lying on its side with moss and a broken branch, (2) a tall tree stump with a jagged broken top. Proportions: log 130 x 28, stump 40 x 44.
```
#### C9. `campo_margem`
```
One prop: a low riverbank wall of stacked round river stones with grass and small plants on top, seen from the side. The left and right ends must line up so the segment can repeat side by side seamlessly. Wide and low: 180 x 36 proportions.
```
#### C10. `campo_riacho_longe`
```
A wide background strip, side view: the far bank of a small forest stream — a strip of grey-blue water at the bottom (calm, no waves), a rocky bank above it with ferns, and dense green forest behind. The strip must tile left-right seamlessly. Proportions: 640 x 90.
```
#### C11. `campo_pedras` — 3 peças em linha
```
One image, 3 props in a row, evenly spaced, not touching, same scale, on the same ground line: (1) a small cluster of three rounded river stones with moss, (2) one large mossy boulder, (3) a small rustic wooden footbridge (short, arched, with simple rails) seen from the side. Proportions: cluster 70 x 30, boulder 110 x 80, footbridge 160 x 40.
```

### Efeitos
| # | Chave | Quadros | Tamanho no jogo | Âncora | Onde |
|---|---|---|---|---|---|
| CE1 | `cen_riacho` | 4 (laço) | 128×20 | — | água do riacho correndo (parte 3, faixa que repete) |
| CE2 | `cen_cachoeira` | 6 (laço) | 32×64 | base | cachoeira pequena ao fundo (parte 3) |
| CE3 | `cen_passaros` | 4 (laço) | 24×16 | centro | pássaros cruzando o céu (todas as partes) |

#### CE1. `cen_riacho` — 4 quadros, 2 linhas de 2 (laço)
```
Sprite sheet, 4 frames in a 2-by-2 grid, a seamless looping animation. A long horizontal strip of shallow clear stream water seen from the side, filling each cell edge to edge (no magenta inside the cells, only between them): blue-grey water with small white ripples and light glints flowing to the right; the strip must also tile left-right seamlessly. Very wide and low (6 times wider than tall). Colors: #5f8fb0 #7fb0cc #a8d0e0 #e8f4f8, dark edge #3a5a70.
```
#### CE2. `cen_cachoeira` — 6 quadros, 1 linha (laço)
```
Sprite sheet, 6 frames in one horizontal row, a seamless looping animation. A small narrow waterfall falling straight down, seen from the side: white and light-blue streaks of falling water, a small white foam splash at the bottom. Tall and narrow (2 times taller than wide). Colors: #e8f4f8 #a8d0e0 #7fb0cc #5f8fb0.
```
#### CE3. `cen_passaros` — 4 quadros, 1 linha (laço)
```
Sprite sheet, 4 frames in one horizontal row, a seamless looping animation. One small dark bird flying to the right seen from the side, wings flapping (wings up, middle, down, middle). Tiny and simple, readable at 24 x 16 pixels. Colors: #2e2a26 #5a4e44, beak #d9a040.
```
