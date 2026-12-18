# Golpes "em pé" pelo ChatGPT — troca dos mergulhos deitados (Frente 1, 2026-12-06)

O usuário recusou o golpe correndo em mergulho deitado ("Essa animação não pode ter em mais nenhum, ela é horrível").
Regra: nenhum personagem tem `corrida_ataque`, `bote` ou investida com o corpo horizontal. Exceções de propósito: corrida de quatro do
Manto da Raposa (k1) e o voo do Selo 2 do Sasuke (s2).

## Como foi feito
- Conversa nova no ChatGPT com a guarda do jogo ampliada 6× em magenta (canvas → `input[type=file]`).
- Um golpe por mensagem, sempre com: "He stays STANDING UPRIGHT in every frame: never lying down, never diving, never horizontal …
  Side view facing RIGHT, same size in every frame, ONE horizontal row of evenly spaced cells, solid flat pure magenta background (#FF00FF),
  no text, no grid, no shadows, no effects, no speed lines. Landscape image 1536x1024. Reply only with the image."
- Importação: `python -X utf8 importar_ataques_gpt.py "<folha>" 6 <saida>` dentro de `efeitos personagens/<id>_em_pe/` (brutos 224×176, pé 168).
- Instalação direta: `python -X utf8 instalar_tira.py <id> <anim> anim <saida> <quadros> <fps> 192 '<segurar>'`
  (tira antiga → `assets/characters/<id>/_antigo/<anim>_antes_em_pe_2026-12-06.png`; o mapa guarda a entrada velha em `_antigo_em_pe`).
- `segurar` = ms A MAIS sobre o tempo do fps (Desgaste.js), não o total.

## Naruto (conversa "Create Naruto Attack Sprite")
- `corrida_ataque` → `98. folha_naruto_corrida_ataque_em_pe_gpt.png`: "RUNNING PUNCH": corre, planta o pé, soco reto, volta à guarda.
  6 quadros, 20 fps, segurar {2:50, 3:33, 4:33, 5:34} (golpe `corrida` 6/11/10).
- `bote` → `99. folha_naruto_bote_em_pe_gpt.png`: "RISING UPPERCUT": agacha, sobe, gancho com o braço reto para cima na ponta dos pés, pousa.
  Quadros 1-5, 20 fps, segurar {0:17, 2:83, 3:50, 4:50} (golpe `bote` 7/8/12).
- `corrida_ataque_sai` (saída do mergulho, quadro 0 deitado) foi retirada do JSON; a tira foi para `_antigo/corrida_ataque_sai_deitado_2026-12-06.png`.

## Sasuke (conversa "Create Sprite Sheet")
- `corrida_ataque` → `100. folha_sasuke_corrida_ataque_em_pe_gpt.png`: "RUNNING ELBOW STRIKE": corre, planta o pé, cotovelada na altura do peito.
  6 quadros, 30 fps, segurar {2:34, 3:34, 4:100, 5:101} (golpe `corrida` do modelo genin 4/8/16).
- `bote` → `101. folha_sasuke_bote_em_pe_gpt.png`: "RISING VERTICAL KICK": agacha, chute reto para o alto, sola para o céu, pousa.

## Iruka, Rock Lee, Gaara e Itachi (2026-12-07, uma conversa por personagem, guarda do jogo anexada)
Montados pelos `montar_<id>.py` (entradas `corrida_gpt`, `bote_gpt`, `giro_gpt`, `chute_gpt`; régua = quadro 5, a guarda; o quadro 0 do bote
é o agachamento e não serve de régua). Tiras: `corrida_ataque` 6 q 13 fps, `bote` 5 q (1-5) 13 fps, `giro_baixo` 6 q 12 fps, `chute_forte` 6 q 12 fps.
- Rock Lee (106-109): joelhada/chute frontal correndo com uma mão nas costas; gancho subindo; rasteira baixa; chute alto.
- Gaara (110-113): só gestos (a areia vem como `fx:`): palma para a frente; mão erguida ao céu; varrida baixa com a mão; empurrão com as duas palmas.
- Itachi (114-117): corte de kunai correndo; chute vertical; rasteira; chute lateral.
- Iruka: folhas feitas pelo agente de montagem na mesma receita.

## Efeitos dos novos (2026-12-07, conversa "Create Sand Wave Sprite Sheet", folhas `fx118`–`fx128`)
Receita: "Draw ONLY the <efeito> … 8 frames in ONE horizontal row: 1)… 8)… Each frame in its own evenly spaced cell, same scale in all
frames, ground line at the same height in every cell. Solid flat pure magenta background (#FF00FF), no text, no grid lines, no characters.
Landscape image 1536x1024. Reply only with the image." Nas seguintes: "Same style and layout. Next effect: …".
Importação: `python -X utf8 tools/fx/importar_efeito.py "<folha>" <chave> --quadros 8 --tamanho LxA --ancora base` (use `base`; `celula` encolhe tudo,
exceto se a folha for recortada antes na faixa do efeito, como o chicote).

| chave | tamanho | uso |
|---|---|---|
| areia_onda | 96x48 | Gaara: rajada, investida, ryūsa bakuryū |
| areia_mao | 104x48 | Gaara: braço de areia, punho |
| areia_pilar | 48x80 | Gaara: pilar |
| areia_caixao | 64x80 | Gaara: sabaku kyū (0-4) e sabaku sōsō (estouro 5-7) |
| areia_cupula | 112x64 | Gaara: defesa absoluta |
| areia_chicote | 96x40 (celula, faixa recortada) | Gaara: ataque1/2 |
| amaterasu | 64x80 | Itachi: chamas pretas, borda vermelha |
| corvos | 72x56 (centro, laço) | Itachi: genjutsu dos corvos |
| corvos_explosao | 88x96 | Itachi: karasu bunshin, contra dos corvos |
| selo_contencao | 72x96 | Iruka: contenção |
| barreira | 48x96 | Iruka: barreira (roxo do fundo trocado por azul no PNG) |
Ligação nos golpes: pedida à Frente 4 em 2026-12-07.

## Guarda única (2026-12-07, uma conversa nova por personagem, guarda atual anexada 6× em fundo magenta)
Molde: "This is my pixel art game character (the attached sprite, scaled up): <nome>. Keep EXACTLY the same character, same pixel art style, same colors
(<roupa>), same proportions and same size. Make a new IDLE FIGHTING STANCE sprite sheet for him/her, unique and NOT a boxing guard: <pose>. 4 frames in ONE
horizontal row as a breathing idle loop: 1) stance, 2) body 1 pixel lower, 3) body 2 pixels lower, 4) body 1 pixel lower. The feet do not move between frames.
Side view facing RIGHT. Solid flat pure magenta background (#FF00FF), no text, no grid, no shadows, no effects. Landscape image 1536x1024. Reply only with the image."
Poses usadas: Lee — palma da frente erguida, mão de trás nas costas; Iruka — de pé, calmo, kunai invertida na mão da frente e selo de uma mão (dois dedos) no peito;
Sakura — baixa, pés afastados, kunai à frente na cintura, punho de trás no quadril; Sasuke — bem baixa, mão da frente aberta à frente baixa, punho de trás no quadril.
Importar: `python -X utf8 _importar_e_ver.py <pasta> "<folha>" 4 guarda_gpt 0` (régua 0 = o próprio quadro 0 dá a altura).

## Rock Lee r2: chute médio e Senpū (2026-12-08, Frente 1, conversa nova, guarda do jogo anexada 6× em fundo magenta)
Motivo: o usuário marcou que o 3º e o 4º golpe do combo eram o mesmo giro e que o Senpū (jutsu L) "precisa ser um golpe único".
- **295 ataque3** (`folha_295_rock_lee_ataque3_r2_gpt.png`): "…a STRAIGHT SIDE KICK to the stomach (NOT a spinning kick, NO turning around). 6 frames:
  stance, knee chamber with one hand behind his back, thrust at stomach height, full extension, knee back, stance. Supporting foot planted…"
- **296 senpu** (`folha_296_rock_lee_senpu_r2_gpt.png`): "…KONOHA SENPU: a JUMPING SPINNING HIGH KICK. 8 frames: stance, crouch, leap upright,
  high roundhouse at head height in the air, mid-spin back turned, second LOWER kick, land in a crouch, stance. Torso VERTICAL in the air…"
  (resto igual ao molde: em pé, sem mergulho, vista lateral à direita, magenta, sem efeitos, 1536x1024).
Importar: `importar_ataques_gpt.py <folha> 6 ataque3_r2_gpt 0` e `… 8 senpu_r2_gpt 0`. O importador assenta todo quadro no chão: os quadros
do ar do Senpū (2–5) foram erguidos depois pela altura do pé na folha (26/31/31/39 px).

## Rock Lee: transformação dos Portões (2026-12-08, Frente 1, conversa nova, guarda do jogo anexada 6× em fundo magenta)
Pedido do usuário: "animação de transformação do rocklee". Segue a correção da referência 80 (marcada "ruim"): pele e rosto VERMELHOS,
cabelo EM PÉ, faixas dos pulsos soltas, sem aura grande (no NTSD só estouros amarelo-laranja no chão).
- **297 p5_transformar** (`folha_297_rock_lee_p5_transformar_gpt.png`): "…TRANSFORMATION sprite sheet: Rock Lee OPENS THE INNER GATES (Hachimon). 6 frames:
  1) normal idle stance like the attached sprite; 2) knees bent, arms crossed in an X in front of the chest, head lowered; 3) same pose, tense, veins,
  skin turning reddish, hair starting to lift, wrist bandages coming loose; 4) throws both arms down and out and SHOUTS: skin bright RED, hair STANDS
  STRAIGHT UP, white eyes, bandages flowing; 5) settles back into his fighting stance; 6) transformed idle stance = same pose as frame 1 with red skin,
  hair up, white eyes, loose bandage strips. Clothes do not change color: only the skin turns red. NO aura, NO effects…"
  Cuidado: limpar o campo de texto antes de colar (um rascunho velho do chute foi junto na 1ª tentativa; a imagem errada está em
  `efeitos personagens/rock_lee/_antigo_brutos/297_errada_chute_rascunho.png`).
Importar: `NC_PAL_EXTRA="#5c1118,#8e1c28,#b82a36,#d8404a,#ee5a5a,#f58a7c" python -X utf8 importar_ataques_gpt.py <folha> 6 p5_transformar_gpt 0`
(sem a rampa extra a pele vermelha vira manchas de laranja, porque a paleta é travada na do Lee normal). q0 trocado pela guarda do jogo
(`guarda_gpt_0`); `p5_parado` = q5 respirando (tronco desce 0/1/2/1 px, pés parados).


## Rock Lee: golpes do Quinto Portão (2026-12-08, Frente 1, conversa "Create attack spritesheet", guarda TRANSFORMADA anexada 6× em magenta)
Pedido do usuário: "os golpes transformados devem ser diferentes dos golpes normais … iguais ao do anime, bem rápido e forte". Pesquisa: o NTSD quase
não tem registro dos sprites; no Clash of Ninja 4 o Lee abre o Portão do Descanso/Vida e a Ura Renge é o super (chute para o alto, socos no ar, puxa
pela faixa, soco+chute juntos). Um golpe por mensagem: "Very good. Same character, same style, same size and colors, same layout, wide empty magenta
gaps between frames. Next special: "<NOME>", … like the anime. N frames: 1) his fighting stance like the attached sprite; … He stays STANDING UPRIGHT
in every frame (torso vertical even in the air) … no effects, no speed lines, no aura. Landscape image 1536x1024. Reply only with the image."
| folha | anim (slot) | golpe |
|---|---|---|
| 298–301 | p5_ataque1..4 (J) | soco duplo · joelhada+chute frontal · chute alto · joelhada saltando (lança) |
| 302 | p5_shofu (CJ) | Chute Ascendente Extremo |
| 303 | p5_omote_renge (BK) | Ura Renge (faixa juntou q4/q5: recortada à mão em `rock_lee/_antigo_brutos/303_ura_renge_reespacada.png`) |
| 304 | p5_combo_juventude (FJ) | Combo Velocidade Absoluta: soco, cotovelada, joelhada, chute frontal |
| 305 | p5_daisenpu (U) | Explosão dos Portões: agacha, GRITA de braços abertos, arranca, soco |
| 306 | p5_senpu (L) | Redemoinho Extremo: três chutes giratórios |
| 307 | p5_rasteira_360 (BJ) | Impacto no Solo: salta de perna erguida e crava o calcanhar |
| 308 | p5_investida_relampago (FK) | Deslocamento Instantâneo: arranca, corre, freia, soco |
| 309 | p5_kage_buyo (CK) | Combo Aéreo: joelhada, chute lateral, machado |
| 310 | p5_secreto_ativar | Juventude Sem Limites: agacha tremendo, grito, grito forte, joinha |
| 311 | p5_secreto_final | Golpe final do secreto: direto, direto, chute alto, recolhe, soco máximo (tira repete quadros p/ 6 acertos) |
| 312 | p5_exausto | Exaustão: Lee NORMAL (pele normal, cabelo liso), mãos nos joelhos, ofegante; régua 70 px no quadro 0, sem NC_PAL_EXTRA |
| 313 | p5_correr | Corrida transformada, 6 quadros; quadros no ar (2 e 5) erguidos 6 px; régua 88 no quadro 0 |
| 314 | p5_andar | Andar transformado na guarda, 6 quadros; régua 89 no passo |
| 315–317 | fx:lee_teleporte_saida / lee_teleporte_chegada / lee_impacto_p5 | Efeitos (conversa VFX): poeira de sumiço 112x48 base; anel de ar de chegada 112x64 base; estouro de impacto 96x96 centro |
| 318 | fx lee_corte_juventude | Faixa de corte do secreto (estilo jogo de luta): rosto do Lee transformado gritando + riscos laranja, 3 quadros 320x104 em laço, centro |
| 319 | p5_bote | Gancho subindo correndo, 5 quadros; régua 92 na guarda (q4), q2 erguido 12 px |
| 320 | p5_corrida_ataque | Chute voador correndo de tronco em pé, 6 quadros; régua 92 na guarda (q5), q2-4 erguidos 14/20/14 |
| 321 | p5_aereo | Chute aéreo, 4 quadros, sem guarda na folha: régua 83 no q0 encolhido (escala pela área da pele vermelha) |
| 322 | p5_pulo + p5_defesa | 6 quadros numa folha (pulo q0-2, defesa q3-5); régua 90 na defesa (q3) |
| 323 | p5_dano | Leva o golpe, 5 quadros: cabeça para trás, cambaleia, recupera, endireita, guarda; régua 92 na guarda (q4) |
| 324 | p5_caido (+ p5_ko) | Lançado de costas, 7 quadros: guarda (régua 92, fora da tira), lançado (+5), voa (+14), bate as costas, quica, deitado ×2 (cabeça à esquerda) |
| 325 | p5_levantando | 7 quadros: deitado, cotovelos, senta, joelho, agachado, quase em pé, guarda (régua 92 no q6) |
| 326 | p5_carregar + p5_pouso | 6 quadros: carga de punhos cerrados (q0-1, sem aura), pouso de braços abertos, agachado, subindo (q2-4), guarda (régua 92 no q5) |
| 327 | p5_vitoria | Pose "nice guy", 6 quadros: guarda (régua 92 no q0), relaxa, braço vem, joinha, piscada, pose final |
Cuidado (323-327): o ChatGPT desenhou o cabelo castanho/cinza e as sandálias marrons; troquei a rampa (#7e4f3e/#504c4c → #1f1d33, #633723/#422517 → #121427,
#1f1604 → #0b0a1c) para bater com p5_parado. Originais em `efeitos personagens/rock_lee/_antigo_brutos/cabelo_castanho/`. As tiras 319-322 (bote, corrida_ataque, aéreo, pulo, defesa) tinham cabelo cinza e levaram a mesma troca (originais em `_antigo_brutos/cabelo_cinza/`).
Importar (dentro de `efeitos personagens/rock_lee`): `NC_PAL_EXTRA="#5c1118,#8e1c28,#b82a36,#d8404a,#ee5a5a,#f58a7c" NC_ALTURA_REGUA=92
python -X utf8 importar_ataques_gpt.py <folha> <N> p5_<anim>_gpt 0` (a guarda transformada tem 92 px por causa do cabelo em pé; sem a régua o corpo
encolhe). Quadros do ar erguidos depois pela altura do pé na folha; tiras com quadro acima de 128 px usam `altura` 144/176. Tempos no `montar_rock_lee.py`
(LISTA, comentário de cada linha) e mandados à Frente 4, que monta `transformacoes.portoes.golpes`.
