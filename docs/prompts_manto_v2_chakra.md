# Manto da Raposa — rodada 2: ataques com chakra da Kyuubi (ChatGPT) — Frente 1

**Por que (2026-12-04):** o usuário viu o Manto no jogo e pediu: andar com quadros repetidos/faltando, "os ataques estão pobres",
"o especial do U está pobre", na corrida com Rasengan "o Naruto fica menor". "Os golpes precisam ter mais esse efeito de chakra da Kyuubi,
mais bonitos, igual ao naruto1.gif. Quando o Rasengan acertar precisa ter um efeito mais bonito igual ao naruto3.gif."
Referências: `assets/characters/naruto/_referencia/k1/usuario/naruto1.gif` (caudas de chakra saindo das costas, brilhos brancos, garra
gigante de chakra, cortes vermelhos, rastro de chama na investida) e `naruto3.gif` (explosão de chakra rosa-vermelha, Rasengan vermelho,
esfera enorme de chakra explodindo no acerto).

Mesma conversa do ChatGPT do Manto (já tem a referência e as regras). Mudança: nos ATAQUES o chakra é desenhado junto com o boneco.

## Mensagem 1 — regra nova (mandar junto com a folha 20)
```
New rule for the ATTACK sheets from now on (not for walk/idle): draw the Kyuubi chakra effects as part of the sprite, like a classic
2D fighting game: bright red chakra (pure reds #FF2A1A and #E00010 with dark red #7A0008 edges and a few orange-yellow #FFB020 hot cores)
with small white sparkles; extra flame-shaped chakra tails and tendrils flaring from his back during the attack; red claw-shaped slash
arcs on every strike; a giant red chakra claw hand for the big hits. The effects can reach far in front of him (up to twice his body
length). Keep: solid magenta background, no floor, no shadow, one row, the SAME character size as before, facing right, and LEAVE A
LARGE EMPTY GAP between frames so the effects of one frame never touch the next frame.
```

## Folhas (uma por mensagem; terminar cada uma com: "Same character size, same style, same magenta background, large gaps between frames.")
20. **andar** (SEM efeitos) — *"Sprite sheet 20 (walk redo, NO effects): walk, 8 frames, looping, one COMPLETE smooth cycle with NO repeated
    poses. Fox trot on all fours, low. Frame 1: right front hand and left back foot reaching forward. Frame 5: the opposite pair reaching
    forward. Frames 2-4 and 6-8 are the in-betweens, each frame a small step from the previous one, so playing 1-2-3-4-5-6-7-8-1 is smooth.
    Head steady, the tail a living flame swaying with the steps."*
21. **ataque1** — *"Sprite sheet 21: claw strike 1 with Kyuubi chakra, 5 frames. Frame 1 the guard. Frame 2 the near arm pulled back,
    red chakra gathering around the claw, the tails flaring up. Frame 3 contact: the arm thrust forward and a big red claw-shaped slash arc
    (three parallel curved claw marks) in front of the hand, sparkles. Frame 4 the slash arc fading into red sparks. Frame 5 back to the guard."*
22. **ataque2** — *"Sprite sheet 22: claw strike 2 with Kyuubi chakra, 5 frames. Frame 1 the guard. Frame 2 the far arm raised high,
    chakra flaring. Frame 3 a downward diagonal slash with a large red crescent claw arc. Frame 4 the arc fading into sparks. Frame 5 the guard."*
23. **ataque3** — *"Sprite sheet 23: combo finisher, double claw pounce with Kyuubi chakra, 6 frames. Frame 1 the guard. Frame 2 crouched
    low, several red chakra tails flaring behind him. Frame 3 leaping forward with a red flame trail behind. Frame 4 contact in the air: both
    hands forward and a big red X-shaped double claw slash. Frame 5 the X slash bursting into red sparks. Frame 6 landing on all fours."*
24. **corrida_ataque** — *"Sprite sheet 24: running pounce with Kyuubi chakra, 5 frames. Frame 1 take-off, body stretched. Frames 2-3
    flying horizontally head-first wrapped in a long red-orange chakra flame trail streaming behind him (like a comet), claws forward.
    Frame 4 impact, a red claw slash burst in front. Frame 5 on all fours."*
25. **aereo** — *"Sprite sheet 25: diving claw from the air with Kyuubi chakra, 4 frames. Frame 1 tucked in the air, red chakra
    gathering. Frame 2 diving diagonally down with a red flame trail. Frame 3 impact: a big red claw slash burst at ground level in front
    of him. Frame 4 crouched on all fours, sparks fading."*
26. **furia_raposa** (especial, tecla U) — *"Sprite sheet 26: FOX FURY special with Kyuubi chakra, 9 frames. Frames 1-2 near arm slash with
    a big red claw arc; frames 3-4 far arm slash with another red arc; frames 5-6 near arm low slash with a red arc; frame 7 chakra explodes
    from his back, many red tails flaring; frame 8 he thrusts his arm forward and a GIANT red chakra claw hand shoots far forward (twice his
    body length), fingers spread; frame 9 the giant claw closing and fading into sparks."*
27. **explosao_chakra** (tecla L) — *"Sprite sheet 27: Kyuubi chakra burst, 6 frames. Frame 1 the guard. Frame 2 curled up, red chakra
    gathering. Frames 3-4 a huge eruption of red and pink chakra flames bursting up and around his whole body, many flame tails rising,
    sparkles. Frame 5 the flames dissipating upward. Frame 6 back to the guard with a few sparks."*
28. **garra_chakra** — *"Sprite sheet 28: chakra arm grab, 6 frames. Frame 1 the guard. Frame 2 the near arm pulled back, chakra
    gathering. Frame 3 a giant red chakra arm stretches far forward from his hand (twice his body length) with an open claw. Frame 4 the
    giant claw closes, grabbing. Frame 5 the chakra arm pulling back toward him. Frame 6 the guard."*
29. **rugido** — *"Sprite sheet 29: fox roar with Kyuubi chakra, 6 frames. Frame 1 the guard. Frame 2 head down, gathering chakra.
    Frames 3-4 roaring, chest out, mouth open with fangs, a red chakra shockwave ring bursting around him and many chakra tails flaring.
    Frame 5 the shockwave fading. Frame 6 the guard."*

## Efeitos separados do Rasengan (sem personagem; o jogo põe na mão e no alvo)
30. **rasengan_kyuubi** (esfera, laço) — *"Effect sheet 30, NO character: a red Kyuubi Rasengan, a spinning sphere of chakra, 6 frames,
    looping. Deep red and crimson swirling core with a purple-red center, thin pink-red chakra streaks orbiting around it, a soft red halo.
    The sphere the same size in every frame, only the swirl rotates. Each frame in its own cell, centered, large gaps, magenta background."*
31. **rasengan_kyuubi_impacto** — *"Effect sheet 31, NO character: the impact explosion of the red Kyuubi Rasengan, 8 frames, one-shot.
    Frame 1 a small bright red sphere flash. Frames 2-4 it expands into a HUGE sphere of pink-red swirling chakra with orange-yellow flame
    edges and red flame tongues bursting outward (like a giant chakra explosion ball). Frames 5-6 the sphere starts to break apart into
    flames and pink wisps. Frames 7-8 fading wisps and a few sparks, almost empty. Each frame centered on the same point, the same cell
    size, large gaps, solid magenta background, no ground, no smoke clouds."*

## Golpes novos do Manto (moveset 4.1 da Frente 4; o usuário escolheu fazer depois da v4 — 2026-12-04)
Mesma conversa da v4 (com a guarda aprovada anexada e a regra: orelhas de chama, contorno vermelho fino, UMA cauda curva igual à
referência, nunca caudas extras). Terminar cada mensagem com: "Same character size as the attached image, same ears, same single tail,
solid magenta background, one row, large gaps between frames."
32. **garra_chao** (CJ Garra Subterrânea) — *"Sprite sheet 32 (GROUND CLAW PUNCH), 6 frames. Frame 1 the guard. Frame 2 he rises on his
    knees and raises the near fist high, red chakra gathering around it. Frame 3 he slams the fist into the ground: a red chakra burst and
    small red cracks of light spreading on the ground around the fist. Frames 4-5 the fist stays on the ground, red chakra streaming from
    it into the ground and running forward along the ground as a glowing red line. Frame 6 back to the guard."*
33. **garra_subterranea** (efeito, SEM personagem) — *"Effect sheet 33, NO character: a giant red Kyuubi chakra claw bursting up from
    the ground, 8 frames, one-shot. Frame 1 a small glowing red crack on the ground. Frame 2 red light and chakra bubbling out of the crack.
    Frame 3 the tips of five huge red chakra claws burst up. Frames 4-5 a giant red chakra hand rises tall from the ground, fingers spread
    upward like claws, red flame edges and white sparkles. Frame 6 the claws close upward like grabbing something. Frames 7-8 it dissolves
    downward into red sparks and wisps, the crack fading. Every frame with the ground line at the SAME height and the claw centered on the
    same point, same cell size, large gaps, solid magenta background, no other ground or rocks."*
34. **varredura_cauda** (BJ Varredura da Cauda) — *"Sprite sheet 34 (TAIL SWEEP), 6 frames. Frame 1 the guard. Frame 2 he crouches very
    low, leaning forward on his hands. Frame 3 his single tail swings low and far in FRONT of him at ankle height, leaving a wide red
    crescent chakra trail along the ground. Frame 4 the tail swings low BEHIND him, the red ground-level crescent now behind him, so the
    two crescents together make an almost full red ring around him at ankle height. Frame 5 the ring fading into red sparks. Frame 6 the
    guard. Still ONE tail; the sweep is shown by the red trail, not by extra tails."*
35. **investida** (FK Investida Bestial) — *"Sprite sheet 35 (BEAST CHARGE), 6 frames. Frame 1 crouched very low, ready to pounce, red
    chakra flaring. Frames 2-3 charging forward on all fours at high speed, body low and stretched, head forward, a long red flame trail
    behind him. Frame 4 HEADBUTT impact: his head forward and a big red explosive chakra burst right in front of his head, white sparkles.
    Frame 5 bouncing back a little, the burst fading. Frame 6 the guard."*
36. **investida_deslize** (FK errou) — *"Sprite sheet 36 (CHARGE MISS SLIDE), 5 frames. Frame 1 charging on all fours (like the charge).
    Frame 2 he loses balance and slides on his chest and hands, skidding forward, red sparks scraping under him. Frame 3 still sliding,
    legs up behind. Frame 4 stopped, lying on his belly, dazed. Frame 5 pushing himself back up to all fours."*
37. **ascensao** (CK Ascensão da Raposa) — *"Sprite sheet 37 (FOX ASCENT), 8 frames. Frame 1 the guard. Frame 2 crouched very low, red
    chakra gathering. Frame 3 rising UPPERCUT: he springs up, the near clawed hand swinging upward with a big red vertical claw arc.
    Frame 4 high in the air, body stretched upward, the arc fading. Frame 5 top of the jump, curled, red chakra flaring. Frame 6 diving
    straight down, both fists below him, red flame trail above him. Frame 7 SMASH on the ground: a wide red chakra explosion along the
    ground around his fists, white sparkles. Frame 8 crouched on all fours, the explosion fading into sparks. Draw the jump height in the
    frames (frames 4-6 clearly higher than the ground)."*
