# Prompt do ChatGPT — Kakashi: Katon Gōkakyū (jutsu, tecla L) — Frente 1

**Por que (2026-12-06):** o usuário pediu "Refaça o Katon pelo gpt". A tira do PixelLab eram 12 quadros quase parados (selos em pé,
depois inclina e sopra), sem movimento de corpo.

**Tempo do golpe (Frente 4, `data/golpes/kakashi.json` → `jutsu`):** início 30 / ativo 6 / recuperação 15 = 51 tiques. A tira continua
com **12 quadros a 14 fps** (≈51 tiques). A bola de fogo sai no quadro **8** (índice 7) e o `fxTira` `sopro_fogo` aparece nos índices 7–11:
os quadros 8–12 da folha têm de ser o sopro (boca/máscara à frente, na mesma altura).

## Referências anexadas
- `docs/referencias_kakashi/ref_estilo_kakashi_pixel.png` — o Kakashi do jogo (guarda, ampliado 6×): estilo e proporção.
- `efeitos personagens/44. ref_kakashi.png` — design aprovado do Kakashi Shippuden.

## Prompt (uma mensagem, com as 2 imagens)
```
I am making a 2D side-scrolling beat 'em up. Image 1 is the in-game pixel-art sprite of my character (Kakashi Hatake, adult, Shippuden
outfit), already approved: copy its pixel-art style EXACTLY — same proportions, same dark 1-pixel outline, same flat colors with 1–2
shading tones, crisp hard pixels, no blur, no gradients, no anti-aliasing. Image 2 is his design: spiky silver hair, forehead protector
slanted over his left eye, dark navy mask over nose and mouth, green jōnin flak vest, navy long-sleeve shirt and pants, fingerless
gloves with metal plates, bandaged shins, ninja sandals.

Sprite sheet: FIRE STYLE GREAT FIREBALL jutsu, 12 frames, played once. The body must MOVE a lot (weight shifts, crouch, lean back,
lunge forward) — never stiff, never just an arm stretched out.
Frame 1: his fighting stance exactly like Image 1.
Frames 2-6: five fast hand seals in front of his chest (snake, ram, monkey, boar, horse), each a different clear hand shape, both hands
together; his body bobs and sinks a little lower each frame, knees bending, elbows out.
Frame 7: tiger seal held up in front of his masked mouth; deep inhale: chest puffed up, back arched, torso and head leaning far BACK,
weight on the back leg.
Frame 8: he lunges FORWARD to blow fire: wide stance, front knee deeply bent, back leg straight, torso leaning forward, head thrust
forward, one hand forming a ring with the fingers right in front of his masked mouth, the other arm pulled back for balance.
Frames 9-11: still blowing with the same mouth position and height as frame 8, the body straining: shoulders push further forward in
frame 9, he sinks a bit lower in frame 10, pushes hardest in frame 11.
Frame 12: end of the breath, he starts to straighten up, the hand at the mouth comes down.
Rules:
- Side view, the character faces RIGHT in every frame, the same size in every frame.
- Frames in ONE horizontal row, left to right, each in an invisible cell of the same size, evenly spaced, with empty space around every
  frame; nothing touches another frame or the image border.
- Both feet stand on the SAME invisible ground line in every frame.
- Solid flat pure magenta background (#FF00FF). Never use magenta, pink or purple on the character.
- No text, no numbers, no grid lines, no frame borders, no shadows, NO FIRE and no effects at all (the game draws the fireball
  separately).
- Landscape image 1536x1024.
Reply only with the image.
```

## Importação
Recorte pelo fundo magenta, mesma escala para todos os quadros (régua: quadro 1 = guarda do jogo), quadros brutos 256×224 com o pé na
linha 214 e centro x 128 em `efeitos personagens/kakashi_shippuden/anim/katon_gpt_<i>.png`, e `ajustes.json` → `katon` com
`"bruta": "katon_gpt"`, `"final": true`.

---
# 2026-12-06 (2ª rodada) — o usuário: "o katon ficou ótimo, o problema é o efeito da bola de fogo que está extremamente fraco"
e "remova essa animação do kakashi deitado quando ataca correndo ou quando ataca pressionando cima com J e substitua por outra mais bonita e em pé".

## Efeito: bola de fogo gigante (`fx:bola_fogo`, conversa nova, sem referência)
Bloco base de efeitos (docs/prompts_chatgpt_efeitos.md, numa linha) + "EFFECT: GIANT FIREBALL ... flying to the RIGHT, 6 frames, seamless loop ...".
## Efeito: sopro (`fx:sopro_fogo`), mesma conversa
"Same style. EFFECT: FIRE BREATH ... 5 frames, not looping ... the mouth point at the far LEFT of every cell ... grows into the giant fireball".

## Personagem (conversa do Katon, já com a referência do Kakashi): ataques em pé
- `corrida_ataque` (Investida correndo; genin 4/8/16 = 28 tiques): 6 quadros, corte de kunai em pé no embalo da corrida.
- `bote` (Cima + J depois do ataque2; 7/8/12 = 27 tiques): 6 quadros, corte de kunai subindo (lançador), em pé.

## Resultado (2026-12-06)
- **Explosão** (`fx:explosao_fogo`, 7 q, 160×160): "EFFECT: the FIRE EXPLOSION when the giant fireball hits an enemy, 7 frames, played once …
  centered at the same point in every cell …" → `efeitos personagens/84. fx_explosao_fogo.png`, importada com `tools/fx/importar_efeito.py --quadros 7 --tamanho 160x160 --fps 14 --cores 28 --fundoEstrito`.
- **Investida** → `85. folha_kakashi_corrida_ataque_gpt.png`; **bote** → `86. folha_kakashi_bote_gpt.png`. Frase que segurou o boneco em pé:
  "He stays STANDING UPRIGHT in every frame: never lying down, never diving, never horizontal, both feet always touching the ground".
  Importação: `efeitos personagens/kakashi_shippuden/importar_ataques_gpt.py "<folha>" 6 <saida>` (régua = último quadro/guarda, âncora no quadril).
- **Rasteira** (`giro_baixo`) → `87. folha_kakashi_giro_baixo_gpt.png` ("He is crouched, NOT lying down: his head always stays higher than his hips").
- **Chute forte** (`chute_forte`) → `88. folha_kakashi_chute_forte_gpt.png`. Mesma importação (importar_ataques_gpt.py), 12 fps.
