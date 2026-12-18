# Prompts do ChatGPT — Naruto com o MANTO DA RAPOSA de uma cauda (animações) — Frente 1

**Por que (2026-12-04):** o usuário achou o manto feito no PixelLab "horrível: movimento, ataques e jutsus". Depois de 8 rodadas
(≈260 gerações) os juízes cegos deram 8 em 9 de 13 animações, mas o resultado continuou sem agradar. Decisão do usuário:
"vamos tentar fazer ele pelo ChatGPT para ver se melhora". A versão do PixelLab fica guardada (`assets/characters/naruto/k1_*.png`
e `_referencia/k1/`) até a nova ser aprovada.

## Fluxo
1. Conversa NOVA no ChatGPT (navegador do app). Anexar as **2 imagens de referência** e colar o **BLOCO BASE**.
2. Gerar primeiro o **PILOTO** (folha 1, guarda). Só seguir para as outras se o piloto ficar bom no jogo.
3. Uma folha por mensagem, na ordem abaixo, sempre na mesma conversa (para o boneco não mudar).
4. Cada imagem é gravada em `efeitos personagens/manto/<nn>. <chave>.png` (receptor `tools/fx/receptor_imagens.py`) e importada com
   `tools/personagens/importar_folha_personagem.py` (corta pelo fundo magenta, acha os quadros, põe todos na MESMA escala usando o
   quadro 1 — que é sempre a guarda — como régua, trava a paleta e grava `assets/characters/naruto/k1_<chave>.png`).

## Referências para anexar (as duas, no começo da conversa)
- `docs/referencias_manto/ref_estilo_naruto_pixel.png` — o Naruto do jogo (pixel art aprovado pelo usuário), ampliado 4×: é o
  **estilo** e a **proporção** que as folhas têm de seguir.
- `efeitos personagens/57. ref_naruto_kyuubi1.png` — o **design** do manto (gerado e aprovado antes).

## BLOCO BASE (cole uma vez, com as duas imagens anexadas)
```
I am making a 2D side-scrolling beat 'em up. Image 1 is the in-game pixel-art sprite of my character (Naruto, 12 years old), already
approved: copy its pixel-art style EXACTLY — same proportions (big head, short body), same dark 1-pixel outline, same flat colors with
1–2 shading tones, crisp hard pixels, no blur, no gradients, no anti-aliasing, no painterly shading.
Image 2 is the design of his transformation, the ONE-TAILED FOX CHAKRA CLOAK: Naruto keeps his normal colors (orange jumpsuit with
fully orange sleeves, blue details, blond spiky hair, forehead protector, whisker marks), red fox eyes, and a translucent RED CHAKRA
shell hugs his whole body as a thin glowing red outline with small bubbles, two pointed red chakra fox ears on top of his head and
ONE big red chakra fox tail. He fights like a fox: low, often on all fours, open clawed hands.

I will ask for one sprite sheet per message. Rules for EVERY sheet:
- Pixel art in the exact style of Image 1, the character the same size in every frame and in every sheet.
- Side view, the character faces RIGHT in every frame.
- Frames in ONE horizontal row, left to right, each in an invisible cell of the same size, evenly spaced, with empty space around
  every frame; nothing touches another frame or the image border.
- All feet (or hands and feet when on all fours) stand on the SAME invisible ground line in every frame, except jumps.
- Frame 1 of every sheet is ALWAYS the same all-fours fighting stance (the guard), unless I say otherwise.
- The tail keeps the same shape and size in every frame, it only sways a little; the ears stay the same.
- Solid flat pure magenta background (#FF00FF). Never use magenta, pink or purple on the character.
- No text, no numbers, no grid lines, no frame borders, no shadows on the ground, no effects (no sparks, no speed lines, no energy
  blasts, no rasengan sphere): the game draws the effects separately.
- Landscape image 1536x1024.
Reply only with the image.
```

## As folhas (uma por mensagem)
Comece cada mensagem com: **"Sprite sheet N: <nome>."**

1. **parado** (PILOTO) — *"Sprite sheet 1: idle stance, 6 frames, looping. On all fours like a fox, hips a bit higher than the
   shoulders, head up looking forward, open clawed hands on the ground, knees bent. Frames 1-6: slow breathing — the chest and head
   rise 1-2 pixels in frames 2-3 and come back down in frames 4-6; the tail sways slowly; feet and hands never move."*
2. **andar** — *"Sprite sheet 2: walk, 8 frames, looping. Fox trot on all fours: diagonal pairs move together (front-right hand with
   back-left foot), both back legs always visible and clearly separated, never crossing. Head steady, tail swaying with the steps."*
3. **correr** — *"Sprite sheet 3: run, 6 frames, looping. Fast fox gallop on all fours: frame 2 stretched in the air (front hands
   reaching forward, back legs pushed back, both legs visible), frame 4 gathered (back feet land behind the hands, with space between
   them), the body low and long, the tail streaming behind."*
4. **ataque1** — *"Sprite sheet 4: claw strike 1, 4 frames. Frame 1 guard. Frame 2 anticipation: the near arm pulled back beside the
   shoulder (NOT behind the head), open claw, face visible. Frame 3 contact: that arm fully extended forward at chest height, fingers
   spread like claws, body leaning forward on the other hand. Frame 4: recovery back towards the guard."*
5. **ataque2** — *"Sprite sheet 5: claw strike 2, 4 frames. Same as sheet 4 but with the FAR arm, a horizontal slash from high to low.
   Frame 1 guard, frame 2 far arm raised back, frame 3 slash forward and down, frame 4 back to the guard."*
6. **ataque3** — *"Sprite sheet 6: double claw pounce (combo finisher), 5 frames. Frame 1 guard. Frame 2 crouch low, both hands pulled
   to the chest. Frame 3 jump forward, body diagonal, both legs pushing behind. Frame 4 contact in the air: BOTH hands forward with open
   claws, one high one low. Frame 5 land on all fours."*
7. **corrida_ataque** — *"Sprite sheet 7: running pounce, 5 frames. Frame 1 guard. Frame 2 take-off, body stretched, back legs pushing.
   Frame 3 flying horizontally, both clawed hands forward, both legs stretched behind and separated. Frame 4 front hands touch the
   ground. Frame 5 on all fours again."*
8. **aereo** — *"Sprite sheet 8: diving claw from the air, 4 frames. Frame 1 tucked in the air (knees to chest, claws ready). Frame 2 diving
   diagonally down, both clawed hands leading, legs stretched behind. Frame 3 impact: hands at ground level in front, knees bent.
   Frame 4 crouched on all fours."*
9. **explosao_chakra** — *"Sprite sheet 9: chakra burst (jutsu), 6 frames. Frame 1 guard. Frame 2 curled up low, arms crossed over the
   chest, face visible, gathering power. Frames 3-4 the burst: chest thrown out, head up, arms spread wide back and up, in a 3/4 SIDE
   view still facing right (never facing the camera). Frame 5 half crouched, arms coming down. Frame 6 back to the guard."*
10. **furia_raposa** — *"Sprite sheet 10: fox fury, a flurry of 4 claw slashes, 8 frames. Alternate the arms: frames 1-2 near arm
    (pull back, high slash), frames 3-4 far arm (pull back, middle slash), frames 5-6 near arm (pull back, low slash), frames 7-8 far arm
    (pull back, rising slash). Every pulled-back arm stays beside the shoulder, NOT behind the head; face always visible; on all fours
    or half-crouched."*
11. **garra_chakra** — *"Sprite sheet 11: grabbing claw, 6 frames. Frame 1 guard. Frame 2 near arm pulled back. Frame 3 arm thrust far
    forward, open hand. Frame 4 the hand closes as if grabbing something. Frame 5 pulling back hard, the body leaning back, fist near the
    chest. Frame 6 back to the guard. (The giant chakra arm is drawn by the game; draw only his own arm.)"*
12. **rasengan** — *"Sprite sheet 12: Rasengan without a clone, 8 frames. Frame 1 guard on all fours. Frame 2 rising from all fours to a
    low crouch, hands leaving the ground. Frame 3 crouched, right hand open palm-up beside the hip, the left hand above it as if shaping
    something (draw NO sphere, the game draws it). Frame 4 same pose, more concentrated. Frame 5 lunge forward, big step. Frame 6 contact:
    the right arm fully extended forward with the palm open pushing. Frame 7 recovery, arm coming back, body lowering. Frame 8 back on all
    fours (same as frame 1). Always side view facing right."*
13. **rugido** — *"Sprite sheet 13: fox roar, 6 frames. Frame 1 guard. Frame 2 crouch, head down, gathering breath. Frames 3-4 roar:
    rising to a half-standing pose, chest out, head forward, mouth wide open with fangs, arms spread down and back with open claws,
    both ears standing up. Frame 5 coming down. Frame 6 back to the guard."*

## Se a folha vier errada (pedir na mesma conversa)
- *"Same sheet, but exactly N frames in one row, evenly spaced, nothing touching, plain magenta background."*
- *"Keep everything, but make the character the same size and style as Image 1 (pixel art, dark 1-pixel outline, flat colors)."*
- *"Keep everything, but frame K: <correção>."*
