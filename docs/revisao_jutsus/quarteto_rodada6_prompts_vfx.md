# Quarteto do Som, rodada 6: prompts de efeito para o ChatGPT (2026-12-16)

Regra do usuário (16/12): **todo VFX vem do ChatGPT**, nunca desenhado por código.
As folhas de terra do Jirōbō que eu tinha pintado por código nesta rodada (já no jogo) são provisórias: serão trocadas por estas,
com a mesma chave e o mesmo tamanho de quadro, sem mexer no código de quem chama.

Fluxo: conversa nova no ChatGPT → cole o **BLOCO BASE** de `docs/prompts_chatgpt_efeitos.md` → um prompt por mensagem → `ncEnviarImagem({nome, pasta:'personagens'})`
→ `python tools/fx/importar_efeito.py "efeitos personagens/<nome>.png" <chave> --quadros N --tamanho LxA [--ancora base] [--laco]`.

## Jirōbō (terra)
| chave | quadros | tamanho | âncora | prompt |
|---|---|---|---|---|
| jiro_bloco | 8 laço | 124×124 | centro | Sprite sheet, 8 frames in 2 rows of 4. A big rectangular slab of brown earth and rock torn out of the ground, tumbling through the air as a thrown projectile: it rotates a little each frame (a full slow turn across the 8 frames), small pebbles and dust falling off its edges. Faceted rock with dark cracks, ochre and brown, light top-left. Same size every frame. Centered. |
| jiro_laje_quebra | 7 | 220×120 | base | Sprite sheet, 7 frames in one row. A rock slab smashing on the ground: frame 1 slab hits the ground, frames 2-3 it cracks into big chunks with a burst of dust, frames 4-5 chunks fall apart and bounce, frames 6-7 dust settles leaving small rubble. Brown and ochre rock, beige dust. The bottom sits on the same ground line in every frame. Centered. |
| jiro_pedra_gigante | 1 | 560×300 | base | One single image (not a sheet), landscape. A gigantic round boulder of earth and rock torn from the ground, with clods of dirt and roots hanging from its underside, faceted rocky surface with deep cracks, brown/ochre, light from the top-left. Nothing else. |
| jiro_tremor | 7 | 256×128 | base | Sprite sheet, 7 frames in one row. Ground shockwave from a stomp: frame 1 a small crack, frames 2-3 the crack spreads sideways with rock spikes popping up and dust, frames 4-5 widest, spikes break, frames 6-7 dust fades. Low and wide, sitting on the same ground line every frame. |
| jiro_cupula | 7 | 340×210 | base | Sprite sheet, 7 frames in one row. A dome prison of earth rising from the ground (Doton Kekkai Dorō Dōmu): frames 1-3 thick earth walls rise in a ring and curve inward, frames 4-5 a complete rocky dome with a small round opening on top, cracks and strata, frame 6 the dome glows faintly at the seams (chakra being drained, pale green), frame 7 the dome crumbles into pieces. Brown/ochre rock. Bottom on the same ground line. |
| jiro_drenar | 6 laço | 96×40 | centro | Sprite sheet, 6 frames in one row. A thin ribbon of pale green chakra flowing to the right in wavy pulses, small sparks along it, looping smoothly. |
| jiro_muralha | 8 | 420×250 | base | Sprite sheet, 8 frames in 2 rows of 4. A huge wall of rock bursting out of the ground and falling forward: frames 1-2 the ground splits and jagged rock rises, frames 3-4 a towering irregular rock wall with a broken jagged crest, frames 5-6 it tilts forward, frames 7-8 it crumbles into big chunks and dust. Brown/ochre, light top-left. Bottom on the same ground line. |
| jiro_impacto | 6 | 104×104 | centro | Sprite sheet, 6 frames in one row. Heavy punch impact: frame 1 a small bright flash, frame 2 the biggest burst of white-yellow flash with rock shards flying out, frames 3-4 shards and a ring of brown dust, frames 5-6 dust puffs fading. |
| jiro_rakan | 6 | 176×128 | centro | Sprite sheet, 6 frames in one row. Palm-strike shock: a crescent shockwave of pressed air and dust bursting forward to the right from a palm, frames 1-2 forming, frame 3 biggest with 2 crescents, frames 4-6 breaking into dust. Pale beige and white. |

## Kidōmaru (ouro / arco)
| chave | quadros | tamanho | âncora | prompt |
|---|---|---|---|---|
| kido_impacto | 5 | 88×88 | centro | Sprite sheet, 5 frames in one row. Hit spark of golden sticky metal: frame 1 small, frame 2 a big star-shaped flash of gold with gold shards, frames 3-5 the shards fly out and fade. Gold, amber, white highlights. |
| kido_flecha_gigante | 4 laço | 300×80 | centro | Sprite sheet, 4 frames in 2 rows of 2. A giant golden arrow flying to the right, tip on the right: long shaft of solid gold (Kumo Nenkin), sharp three-sided head, a spiral of wind and golden sparks wrapping around it, motion streaks behind. Looping. |
| kido_carga | 6 laço | 112×112 | centro | Sprite sheet, 6 frames in 2 rows of 3. Chakra gathering at a bow before a shot: golden sparks spiral inward to a bright gold orb in the center, a thin rotating ring, looping smoothly. |
| kido_cuspe_ouro | 5 | 56×32 | centro | Sprite sheet, 5 frames in one row. A small stream of liquid gold spit out to the right, frames 1-2 a jet, frame 3 widest, frames 4-5 droplets. Gold and amber. |
| kido_disparo | 5 | 120×96 | centro | Sprite sheet, 5 frames in one row. Bow release burst to the right: frame 1 flash, frame 2 biggest burst with golden arcs and speed lines, frames 3-5 lines fly off and fade. Gold and white. |

## Tayuya (Doki: 3 diferentes, como no anime)
Base comum dos 3 (escrever em cada pedido): *huge muscular ogre summoned from the ground, eyes and ears covered and mouth sewn shut
(three wise monkeys), purple rope belt tied in an inverted bow at the waist, grey-lilac skin, 8 frames in 2 rows of 4:
frames 1-3 rising out of the ground inside a cloud of dust, frame 4 standing, frame 5 raising its weapon, frames 6-7 smashing down,
frame 8 back to standing. Side view facing right. The bottom sits on the same ground line in every frame.*
Fundo ciano #00FFFF (eles têm roxo na corda).
| chave | tamanho | o que muda |
|---|---|---|
| tayu_doki1 | 150×150 | the tallest one: long wild white hair covering its whole head and face, dark green suit, carries a huge spiked iron club (kanabō) |
| tayu_doki2 | 150×150 | bald scarred head, shirtless, a blindfold over its eyes, mouth stitched, bare muscular torso, fights with huge fists (two big punches) |
| tayu_doki3 | 150×150 | hunched, upper body wrapped in bandages, brown pants, head tilted at an odd angle with long needles stuck in it, carries a long blade |

| chave | quadros | tamanho | âncora | prompt |
|---|---|---|---|---|
| tayu_correntes | 6 | 80×112 | base | Sprite sheet, 6 frames in one row. Ghostly sound chains binding a target from above: frames 1-2 dark ethereal chains with rings of sound waves fall from the top, frames 3-4 they coil around an empty space the size of a person (no person drawn), frames 5-6 they tighten and glow, sound rings pulse. Dark grey chains, pale lilac-white sound rings. |
| tayu_impacto | 5 | 80×80 | centro | Sprite sheet, 5 frames in one row. Hit spark of cursed sound: frame 1 small, frame 2 biggest burst of concentric pale sound rings with dark jagged notes, frames 3-5 rings expand and fade. Pale white, dark grey. |

## Sakon
| chave | quadros | tamanho | âncora | prompt |
|---|---|---|---|---|
| sakon_rashomon | 7 | 220×280 | base | Sprite sheet, 7 frames in one row. The Rashōmon summoning gate seen IN PROFILE (side view, facing right): a gigantic thick fortress gate of dark wood and iron, much taller than a man, with a huge oni demon face on its front seen from the side (horn, big nose, open fanged mouth pointing right). Frames 1-3 it erupts from the ground in a burst of smoke, frame 4 fully standing, frames 5-6 cracks spread over it, frame 7 it breaks apart. Bottom on the same ground line. |
| sakon_acerto | 5 | 88×88 | centro | Sprite sheet, 5 frames in one row. Hit spark of a heavy demon punch: frame 1 small, frame 2 biggest burst, red-orange flash with black jagged shock lines, frames 3-5 red sparks and dark smoke fade. |
