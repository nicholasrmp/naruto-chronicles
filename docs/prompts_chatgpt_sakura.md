# Prompts do ChatGPT — Sakura (Frente 1, 2026-12-06)

## Golpes em pé (conversa com a guarda do jogo ampliada 6× + `efeitos personagens/42. ref_sakura.png`)
Primeira mensagem: estilo igual à Imagem 1 (sprite do jogo), design da Imagem 2 (vestido vermelho sem manga com barra branca, short verde-escuro,
sandálias azuis, bandana azul, cabelo rosa longo). Depois, um golpe por mensagem, sempre com:
"She stays STANDING UPRIGHT in every frame: never lying down, never diving … Frame 6: her fighting stance exactly like Image 1 … side view facing
RIGHT, same size in every frame, ONE horizontal row of evenly spaced cells … solid flat pure magenta background (#FF00FF), no text, no grid,
no shadows, no effects, no speed lines. Landscape image 1536x1024. Reply only with the image."
- `corrida_ataque` → `89. folha_sakura_corrida_ataque_gpt.png` (corrida, planta o pé, soco, volta à guarda)
- `bote` → `90. folha_sakura_bote_gpt.png` (gancho para cima, braço no alto no q3)
- `giro_baixo` → `91. folha_sakura_giro_baixo_gpt.png` (rasteira agachada, cabeça sempre acima do quadril)
- `chute_forte` → `92. folha_sakura_chute_forte_gpt.png` ("POWERFUL SIDE KICK, 6 frames": guarda, recolhe o joelho, chute lateral, estende mais, recolhe, guarda)
Importação: `python -X utf8 "efeitos personagens/sakura/importar_ataques_gpt.py" "<folha>" 6 <saida>`.
**Não enviar o formulário do receptor nem trocar de página enquanto uma imagem está gerando** (a geração falha).

## Efeitos (conversa nova, sem referência; bloco base de `docs/prompts_chatgpt_efeitos.md` numa linha + o efeito)
- `fx:inner_sakura` → `93. fx_inner_sakura.png`: "the 'INNER SELF' spirit … a big ghostly silhouette of an ANGRY girl … ONLY flat white with a thick
  black outline … huge angry white eyes … one huge fist punching forward to the RIGHT … 6 frames, played once: appears, grows, punches with anger
  lines, breaks into white pieces, almost gone". Cortes manuais (as faixas quase se encostam) → `importar_efeito.py --quadros 6 --tamanho 128x96`.
- `fx:petalas` → `94. fx_petalas.png`: exceção de cor "very PALE blossom pink (#FFD0E0) and white"; "GENJUTSU PETAL ILLUSION … 8 frames … petals fall
  and pile on the ground line". Células de 192 px fixas, `--ancora celula`, depois aparado embaixo até a linha do chão (âncora base).
- `fx:kai` → `95. fx_kai.png`: "GENJUTSU RELEASE (KAI) SHOCKWAVE … flat white and pale sky-blue ring … very flat horizontal ELLIPSE … 6 frames".
  Quadros recentralizados em células iguais, `--ancora celula --tamanho 320x120`, aparado e com 14 px vazios embaixo (o anel fica centrado no pé).

## Revisão 1 (mesma conversa dos golpes)
- `dano` → `96. folha_sakura_dano_gpt.png`: "GETTING HIT (taking a punch in the face), 5 frames … head snaps BACK … Body always in SIDE VIEW facing RIGHT
  (never facing the camera), never a hand on the hip". Usa os quadros 1-4 a 16 fps.
- `vitoria` → `97. folha_sakura_vitoria_gpt.png`: "VICTORY POSE, 6 frames … brushes her long hair back … pumps her front fist up high … wink". 8 fps, segura o último.
  Importação com régua no quadro 0 (a guarda): `importar_ataques_gpt.py "<folha>" N <saida> 0`.
