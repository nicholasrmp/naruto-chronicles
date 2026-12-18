# Manto da Raposa — método híbrido (2026-12-05) — Frente 1

**Por que:** o usuário achou o Manto v4 bonito, mas com animações que "pecam": o ChatGPT desenha cada quadro do zero (alucina e
deforma), o PixelLab anima constante e fluido. O piloto (ataque1) foi aprovado para o lote: **poses-chave no ChatGPT sem efeito →
PixelLab `animate_image` entre as poses (texto só de movimento) → efeitos em folhas separadas do ChatGPT** (desenhados pelo jogo no
contato ou colados na tira, conforme o golpe). Receita da skill oficial: `.claude/skills/pixellab-pip/references/key-pose-animation.md`.

Conversa do ChatGPT: https://chatgpt.com/c/6b137698-38c4-83ea-98b8-7c2d1f9d7a3c (já tem a guarda aprovada anexada e as folhas v4).

## Regras das folhas de POSES (KP)
Começar com "Key pose sheet KNN (NAME), NO EFFECTS:". Terminar com:
"No chakra effects at all: no slash arcs, no sparks, no glow blobs, no aura, no speed lines; keep only his thin red outline, the two
flame-shaped fox ears and the single curled tail. Same character size as the attached image, solid magenta background, one row, large
gaps between frames, nothing touching."
Cada pose diz onde a mão/garra termina e como o tronco se inclina. A guarda é sempre igual à imagem anexada.

## Regras das folhas de EFEITO (FX)
Começar com "Effect sheet FNN (NAME), NO character:". Cores: vermelhos #FF2A1A/#E00010, bordas #7A0008, núcleos quentes #FFB020 e
brancos, faíscas brancas pequenas. Terminar com: "Every frame in the same cell size, large gaps between frames, solid flat magenta
background, no character, no ground."

## Poses (KP)
- **K20 andar** (2): "Frame 1: fox trot contact, the near front hand reaching far forward and the far back foot reaching forward, the
  other hand and foot pushing back. Frame 2: the opposite pair: the far front hand reaching forward and the near back foot forward."
- **K22 ataque2** (3): "Frame 1 the guard. Frame 2 the far arm raised high above his head, claw open, torso leaning back. Frame 3 the
  same arm swept down diagonally in front of him, the claw ending low near the ground in front, torso leaning forward."
- **K23 ataque3** (5): "Frame 1 the guard. Frame 2 crouched very low, both hands pulled to the chest. Frame 3 leaping forward in the
  air, body diagonal, both clawed hands reaching forward, legs pushing behind. Frame 4 still in the air, both arms crossed in front of
  his chest after an X slash, claws open. Frame 5 landed on all fours."
- **K24 corrida_ataque** (4): "Frame 1 take-off, body stretched low and forward, back legs pushing. Frame 2 flying horizontally
  head-first, both clawed hands reaching forward, legs stretched behind. Frame 3 impact, both hands slamming forward at ground level,
  body low. Frame 4 on all fours like the guard."
- **K25 aereo** (4): "Frame 1 tucked in the air, knees to chest, claws ready. Frame 2 diving diagonally down, both clawed hands
  leading, legs behind. Frame 3 impact, crouched, both hands on the ground in front of him. Frame 4 the guard."
- **K26 furia_raposa** (6): "Frame 1 the guard. Frame 2 the near arm finished a high slash, extended forward and upward, claw open.
  Frame 3 the far arm finished a middle slash, extended forward at chest height. Frame 4 the near arm finished a low slash, extended
  forward near the ground, body low. Frame 5 half standing, chest out, head up, both arms spread back. Frame 6 the near arm thrust
  straight forward at full length, palm open, fingers spread, deep lunge."
- **K27 explosao_chakra** (3): "Frame 1 the guard. Frame 2 curled up low, arms crossed on the chest, head down. Frame 3 burst: chest
  out, head up, both arms spread wide back and up, still in side view facing right."
- **K28 garra_chakra** (4): "Frame 1 the guard. Frame 2 the near arm pulled back beside the shoulder, open claw. Frame 3 the near arm
  thrust straight forward at full length, palm open, fingers spread, leaning forward. Frame 4 the same arm still forward but the hand
  closed into a fist, leaning back as if pulling."
- **K29 rugido** (3): "Frame 1 the guard. Frame 2 head down low, shoulders hunched. Frame 3 half standing, chest out, head forward,
  mouth wide open with fangs, both arms spread down and back with open claws."
- **K32 garra_chao** (3): "Frame 1 the guard. Frame 2 on his knees, the near fist raised high above his head. Frame 3 the near fist
  slammed onto the ground in front of him, body bent forward over it."
- **K34 varredura_cauda** (4): "Frame 1 the guard. Frame 2 crouched very low, leaning forward on both hands. Frame 3 the same low
  crouch, his single tail swung low and far in FRONT of him, curling around in front of his hands at ankle height. Frame 4 the same low
  crouch, the tail swung low and far BEHIND him, stretched straight back at ankle height."
- **K35 investida** (4): "Frame 1 crouched very low, ready to pounce. Frame 2 galloping on all fours, stretched: hands reaching far
  forward, legs pushed back. Frame 3 galloping on all fours, gathered: feet landing behind the hands. Frame 4 headbutt: head thrust
  forward, body stretched low, arms back."
- **K36 investida_deslize** (3): "Frame 1 sliding forward on his chest and hands, legs raised behind him. Frame 2 lying flat on his
  belly, dazed. Frame 3 pushing himself back up onto all fours."
- **K37 ascensao** (6): "Frame 1 the guard. Frame 2 crouched very low, coiled. Frame 3 springing straight up, the near clawed arm
  thrust high above his head, body stretched upward, feet off the ground. Frame 4 top of the jump, curled in a ball. Frame 5 diving
  straight down head first, both fists below him. Frame 6 fists on the ground, crouched very low after the smash."

## Efeitos (FX)
- **F22 corte_crescente** (6): "a large red crescent claw slash sweeping diagonally from upper left to lower right (three parallel
  curved claw marks): frame 1 a thin line appears, 2 growing, 3 full with white-hot cores and sparkles, 4 breaking into sparks, 5
  scattered sparks, 6 last sparks."
- **F23 corte_x** (6): "a big red X-shaped double claw slash: frame 1 two thin crossing lines, 2 growing, 3 full X with white-hot
  center flash and sparkles, 4 bursting into red sparks, 5 scattered sparks, 6 last sparks."
- **F24 rastro_cometa** (4, laço): "a horizontal red-orange chakra flame trail like a comet tail, streaming to the LEFT from a point
  on the right edge (the right side is where a body would be), flickering flames, looping."
- **F25 impacto_chao** (6): "a red claw impact burst on the ground: frame 1 a flash at ground level, 2-3 red flame spikes and claw
  marks bursting up and outward along the ground, 4 fading spikes, 5-6 sparks settling. The ground line at the same height in every frame."
- **F26 garra_gigante** (6): "a giant red chakra claw hand shooting to the RIGHT from a point on the LEFT edge (where a hand would be):
  frame 1 a short red stream, 2 a long chakra arm forming, 3 a giant hand with fingers spread like claws at full reach, 4 the giant hand
  closing, 5 breaking into flames, 6 sparks. The left end at the same point in every frame."
- **F27 erupcao** (6): "a red and pink chakra eruption bursting up around an empty center (a body will stand there): frame 1 small
  flames at the ground, 2 flames rising around the center, 3-4 a huge flame eruption towering up on both sides and behind with sparkles,
  5 dissipating upward, 6 wisps. The ground line and center at the same place in every frame; the middle stays open."
- **F28 braco_chakra** (6): "a giant red chakra arm stretching to the RIGHT from a point on the LEFT edge (where a hand would be):
  frame 1 a short red stream, 2 the arm stretching, 3 full length with an open clawed hand, 4 the clawed hand closed into a fist,
  5 the arm pulling back to the left, 6 a short fading stream. The left end at the same point in every frame."
- **F29 anel_choque** (6): "a red chakra shockwave ring expanding from an empty center: frame 1 a small bright ring, 2-3 expanding,
  4 big ring with sparkles and flame tongues, 5 fading thin ring, 6 last wisps. Centered on the same point."
- **F32 soco_chao** (6): "a fist-slam impact on the ground: frame 1 a white-red flash at ground level, 2 a red chakra burst with small
  cracks of light spreading on the ground, 3 a glowing red line running to the RIGHT along the ground, 4-5 the line and cracks fading,
  6 sparks. The ground line at the same height and the impact at the same point in every frame."
- **F34 anel_rasteiro** (6): "a red crescent sweep at ankle height seen from the side: frame 1 a red streak in front, 2 a wide red
  crescent in front, 3 the crescent continuing behind making an almost full flat ring around an empty center, 4 the full flat ring with
  sparkles, 5 fading, 6 sparks. Low and flat, the ground line at the same height in every frame."
- **F35 estouro_cabecada** (6): "a red explosive chakra burst for a headbutt impact: frame 1 a white-red flash, 2-3 a star-shaped red
  burst with flame spikes and sparkles, 4 breaking apart, 5-6 sparks. Centered on the same point."
- **F37a arco_subida** (6): "a tall vertical red claw arc slashing upward: frame 1 a thin line at the bottom, 2 growing upward, 3 full
  tall crescent with white-hot core, 4 breaking into sparks, 5-6 sparks."
- **F37b explosao_chao** (6): "a wide red chakra explosion along the ground from a smash: frame 1 a flash at the ground, 2-3 a wide burst
  of red flames and claw-shaped spikes spreading left and right along the ground, 4 fading, 5-6 sparks. Ground line fixed."

## Uso no jogo (Frente 1 decide por golpe)
- Efeitos de contato (F22, F23, F25, F35, F37a, F37b, F32, F29): `fxNoInicio` da Frente 4 no tique do acerto.
- Efeitos presos ao corpo (F24 rastro, F26 garra gigante, F28 braço, F27 erupção, F34 anel): colados na tira pela Frente 1, alinhados à mão
  ou ao centro do corpo, quadro a quadro.
