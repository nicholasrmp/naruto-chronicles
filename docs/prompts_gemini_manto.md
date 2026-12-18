# Prompts do Gemini — Naruto com o MANTO DA RAPOSA (uma cauda) — Frente 1

**Por que (2026-12-04):** o usuário fez no Gemini uma guarda de 4 quadros e aprovou: "o naruto com manto da raposa uma cauda deveria
ser assim, eu gostei" (`efeitos personagens/manto/00. gemini_guarda_usuario.webp`; no tamanho do jogo:
`00b. gemini_guarda_no_tamanho_do_jogo.png`). Esse é o design. As folhas abaixo seguem ele.
(Substitui `docs/prompts_chatgpt_manto.md`, que usava o design antigo de orelhas pontudas e cauda lisa.)

## Fluxo
1. Conversa NOVA no Gemini. Anexar `efeitos personagens/manto/00. gemini_guarda_usuario.webp` e colar o **BLOCO BASE**.
2. Uma folha por mensagem, na ordem, sempre na mesma conversa (o boneco não muda).
3. Salvar cada imagem como `efeitos personagens/manto/<nn>. <chave>.png` e me mandar. Eu importo com
   `tools/personagens/importar_folha_personagem.py` (tira o magenta, separa os quadros, mesma escala pela guarda, trava a paleta).
4. Se vier com chão, sombra, divisórias ou número errado de quadros, pedir a correção (fim do arquivo) antes de mandar.

## BLOCO BASE (cole uma vez, com a imagem anexada)
```
The attached image is my approved pixel-art sprite of Naruto (12 years old) in the ONE-TAILED FOX CHAKRA CLOAK, for a 2D
side-scrolling beat 'em up. Keep this design EXACTLY in every sheet: his normal colors (orange jumpsuit with fully orange sleeves,
dark blue shoulders and collar, blue sandals, blond spiky hair, forehead protector, whisker marks), red fox eyes, fierce face with
fangs, a thin glowing RED outline around the whole body, two FLAME-SHAPED orange-red fox ears on his head and ONE big FLAME-SHAPED
orange-red fox tail. Same pixel-art style, same pixel size, same proportions, same character size as the attached image.

I will ask for one sprite sheet per message. Rules for EVERY sheet:
- Side view, the character faces RIGHT in every frame.
- Frames in ONE horizontal row, left to right, evenly spaced, with empty space around every frame; nothing touches another frame or
  the image border.
- Solid flat pure MAGENTA background (#FF00FF) everywhere. NO floor, NO ground shadow, NO dividing lines, NO panels, NO frame borders.
  Never use magenta, pink or purple on the character.
- All feet (or hands and feet when on all fours) stand on the SAME invisible ground line, except jumps.
- The tail is a living flame of chakra: it must clearly MOVE in every frame (big smooth arcs, curling and uncurling, flame tip
  flickering), never in the same position twice in a row; keep its size, colors and style. The ears flicker a little too.
  (2026-12-04: o usuário achou a cauda "muito estática" com a regra antiga de só balançar um pouco.)
- No loose red droplets or particles around him, no sparks, no speed lines, no energy blasts, no rasengan sphere, no text, no numbers.
  The game draws the effects separately.
- Every frame must be a clearly different pose (except the idle breathing).
- Wide landscape image.
Reply only with the image.
```

## As folhas (uma por mensagem). Comece cada mensagem com "Sprite sheet N: <nome>."

1. **parado** (refazer a sua no fundo magenta) — *"Sprite sheet 1: idle stance, 4 frames, looping. Exactly the crouched all-fours guard
   of the attached image. Slow breathing: chest and head rise 1-2 pixels in frames 2-3; the tail sways slowly keeping its shape; hands
   and feet never move."*
2. **andar** — *"Sprite sheet 2: walk, 8 frames, looping. Fox trot on all fours, low: diagonal pairs move together (front hand with
   the opposite back foot), both back legs visible and separated, never crossing. Head steady, tail swaying with the steps."*
3. **correr** — *"Sprite sheet 3: run, 6 frames, looping. Fast fox gallop on all fours: frame 2 stretched in the air (hands reaching
   forward, legs pushed back), frame 4 gathered (feet land behind the hands), body low and long, the tail streaming behind."*
4. **ataque1** — *"Sprite sheet 4: claw strike 1, 4 frames. Frame 1 the guard. Frame 2 the near arm pulled back beside the shoulder
   (not behind the head), open claw. Frame 3 that arm fully extended forward at chest height, fingers spread like claws, leaning on the
   other hand. Frame 4 back towards the guard."*
5. **ataque2** — *"Sprite sheet 5: claw strike 2, 4 frames. Frame 1 the guard. Frame 2 the FAR arm raised high. Frame 3 slash forward
   and down with that arm. Frame 4 back to the guard."*
6. **ataque3** — *"Sprite sheet 6: double claw pounce, combo finisher, 5 frames. Frame 1 the guard. Frame 2 crouch very low, hands
   pulled to the chest. Frame 3 leap forward, body diagonal, legs pushing behind. Frame 4 in the air, BOTH hands forward with open claws,
   one high one low. Frame 5 land on all fours."*
7. **corrida_ataque** — *"Sprite sheet 7: running pounce, 5 frames. Frame 1 the guard. Frame 2 take-off, body stretched. Frame 3
   flying horizontally, both clawed hands forward, legs stretched behind. Frame 4 hands touch the ground. Frame 5 on all fours."*
8. **pulo** — *"Sprite sheet 8: jump, 4 frames. Frame 1 crouch to jump. Frame 2 rising, body stretched up, claws up. Frame 3 top of the
   jump, knees tucked. Frame 4 falling, hands and feet reaching down to land."*
9. **aereo** — *"Sprite sheet 9: diving claw from the air, 4 frames. Frame 1 tucked in the air, claws ready. Frame 2 diving diagonally
   down, both clawed hands leading. Frame 3 impact, hands at ground level in front. Frame 4 crouched on all fours."*
10. **explosao_chakra** — *"Sprite sheet 10: chakra burst, 6 frames. Frame 1 the guard. Frame 2 curled up low, arms crossed on the
    chest. Frames 3-4 burst: chest out, head up, arms spread wide back and up, still in side view facing right. Frame 5 half crouched,
    arms coming down. Frame 6 back to the guard."*
11. **furia_raposa** — *"Sprite sheet 11: fox fury, flurry of 4 claw slashes, 8 frames. Alternate arms: frames 1-2 near arm (pull
    back, high slash), 3-4 far arm (pull back, middle slash), 5-6 near arm (low slash), 7-8 far arm (rising slash). Arms pulled back
    beside the shoulder, face always visible, half crouched."*
12. **garra_chakra** — *"Sprite sheet 12: grabbing claw, 6 frames. Frame 1 the guard. Frame 2 near arm pulled back. Frame 3 arm
    thrust far forward, open hand. Frame 4 the hand closes, grabbing. Frame 5 pulling back hard, leaning back, fist at the chest.
    Frame 6 back to the guard. Draw only his own arm."*
13. **rasengan** — *"Sprite sheet 13: Rasengan, 8 frames. Frame 1 the guard. Frame 2 rising to a low crouch, hands leaving the
    ground. Frames 3-4 crouched, right hand open palm-up beside the hip, left hand above it shaping something (draw NO sphere).
    Frame 5 lunge forward, big step. Frame 6 right arm fully extended forward, palm open, pushing. Frame 7 coming back, body lowering.
    Frame 8 back on all fours."*
14. **rugido** — *"Sprite sheet 14: fox roar, 6 frames. Frame 1 the guard. Frame 2 head down, gathering breath. Frames 3-4
    half standing, chest out, head forward, mouth wide open with fangs, arms spread down and back with open claws. Frame 5 coming down.
    Frame 6 back to the guard."*
15. **defesa** — *"Sprite sheet 15: block, 3 frames. Frame 1 the guard. Frames 2-3 crouched low, both forearms crossed in front
    of the face, tail curled around the body."*
16. **dano** — *"Sprite sheet 16: getting hit, 3 frames. Frame 1 the guard. Frame 2 head and chest thrown back, eyes shut, teeth
    clenched. Frame 3 recovering towards the guard."*
17. **caido + levantando** — *"Sprite sheet 17: knocked down and getting up, 6 frames. Frames 1-2 thrown back through the air. Frame 3
    lying on his back on the ground. Frame 4 rolling to hands and knees. Frame 5 pushing up. Frame 6 the guard."*
18. **vitoria** — *"Sprite sheet 18: victory, 4 frames. Standing up, fists clenched, grinning with fangs, tail waving proudly."*

## Se a folha vier errada (na mesma conversa)
- *"Same sheet, but solid pure magenta background (#FF00FF), no floor, no shadow, no dividing lines."*
- *"Same sheet, but exactly N frames in one row, evenly spaced, nothing touching."*
- *"Keep everything, but the tail must keep the same flame shape as in the attached image in every frame."*
- *"Keep everything, but frame K: <correção>."*
