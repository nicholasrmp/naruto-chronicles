# ORIGEM — vfx-generate

- **Repositório:** https://github.com/jammyfu/open-game-skills (ramo `main`, commit `cdd133e8fd71b45fb519c49cd3532b1bed3ec83c`)
- **Caminhos de origem:** `skills/assets/vfx-generate/SKILL.md` e `skills/references/vfx-image-prompts.md`
- **Licença:** MIT, Copyright (c) 2026 jammyfu / PaintingCoder (cópia em `LICENSE`)
- **Data da cópia:** 2026-12-03
- **Lacuna que cobre:** 3, só a parte de **efeitos** (prompt de placa ou tira de VFX para gerador de imagem, sem API)

## O que foi alterado

Dois links relativos, porque na origem o arquivo de prompts mora em outra pasta do pacote:

- `SKILL.md`, linha 70: `../../references/vfx-image-prompts.md` → `references/vfx-image-prompts.md`
- `references/vfx-image-prompts.md`, linha 3: `../assets/vfx-generate/SKILL.md` → `../SKILL.md`

O resto é cópia sem mudança. O frontmatter original (`name: vfx-generate`) já é válido.

## O que ficou de fora

- As outras skills do pacote que o texto cita pelo nome e **não existem aqui**: `juice-vfx`, `art-bible`, `sprite-atlas`,
  `a11y-controls`, `hazard-volume`, `vfx-prompt`, `asset-runtime`, `performance-budget`, e os termos `query_hits` e
  `juice_hook`. Ler essas menções como "o sistema de combate / de efeitos do jogo".
  Lidas e não trazidas: `juice-vfx` (regras de execução de efeito em motor, genéricas) e `2d/pixel-animation` (1,4 KB).
- `skills/CONTRACT.md`, testes (`tests/skills/cases/...`), plugin `open-game-assets` e o resto do pacote (dezenas de skills
  de outros temas, não lidas).

## Leitura de segurança

Os dois arquivos foram lidos inteiros. Só texto e modelos de prompt: sem script, comando de shell, URL, chave ou telemetria.
A skill diz para não adivinhar parâmetros de API e não afirmar que uma imagem foi gerada quando só o prompt foi escrito.

## Notas para este projeto

- É curta (8 KB no total). Vale pelo **catálogo de 26 tipos de efeito** com o que cada placa deve mostrar e pelos **20 prompts
  prontos**, um por tipo, com número de quadros, direção da força e lista do que não pode aparecer.
- Os prompts pedem estilo "painterly anime game VFX" e fundo chapado `#0b0d12` (quase preto). A skill local
  `nc-prompts-folha-sprite` pede outra coisa: pixel art 16 bits de bordas duras, **fundo magenta chapado** e nenhum
  magenta/rosa/roxo dentro do efeito, que é o que o `tools/fx/importar_efeito.py` espera. Usar daqui o **conteúdo** de cada
  efeito e encaixar no bloco base local.
- Os prompts daqui não descrevem quadro a quadro. A skill local manda escrever "Frame 1: … Frames 2-3: …"; manter isso.
- As contagens de quadros são curtas (1 a 4). Para efeitos maiores, tirar a contagem de `pixel-vfx-craft` (seção 11) ou de
  `nc-vfx-quadro-a-quadro`.
- A regra 6 vale aqui: o prompt não garante número de quadros, alfa real nem laço fechado. Medir a saída
  (`tools/gizvfx` `check`, `tools/gizpix`).
- Não cobre prompt de personagem nem de folha de animação de personagem.
- Nenhum prompt foi testado no ChatGPT nesta rodada.
