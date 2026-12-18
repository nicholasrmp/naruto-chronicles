---
name: gizpix
description: Gizpix (lexingel/gizpix, clonado em tools/gizpix) — ferramentas locais de pixel art para MEDIR e LIMPAR tiras de sprite geradas (pixel_lint, palette_diff, qa --anim, speck_fix, fill_pinholes, align_frames, ground_snap, contact_sheet). Use ao conferir uma tira nova de personagem antes de mandar aos juízes, ao caçar pixels soltos/furos/cor nova, ou ao alinhar quadros na linha do pé.
---

# Gizpix no Naruto Chronicles

Repositório: https://github.com/lexingel/gizpix (clonado em `tools/gizpix`; atualizar com `git -C tools/gizpix pull --ff-only`).
Guia completo para agentes: `tools/gizpix/HANDOUT.md` (ler as seções 2 "regras" e 3 "tarefa → ferramenta" antes de usar).
Não gera arte nem gasta gerações: só lê e grava PNG/JSON. Chamar sempre `python tools/gizpix/gizpix.py <ferramenta> ...`.

## Quando usar (Frente 1)
- **Antes dos juízes**: medir cada tira nova ou retocada.
  - `pixel_lint <tira>.png` → `odd_px` (pixels de cor solta; 4+ = sinal), contorno grosso, número de cores. Medir no tamanho nativo (1×).
    Referência: a guarda `parado.png` dá odd_px 35 e 126 cores (o "too many colours" é normal nas nossas tiras).
  - `palette_diff assets/characters/<id>/parado.png <tira>.png --tol 24` → % de cor NOVA em relação à guarda (gerador desviando a paleta).
    Em 2026-12-03: tiras refeitas a partir da guarda deram 0% de cor nova; `ataque_arma_corrida` 4,8% e `rasengan` 3,7% (quadros antigos).
  - `qa "<pasta>\*.png" --anim` (quadros soltos) → pisca, mudança de tamanho, quadro vazio ou cortado na borda.
- **Limpar** (sempre com `--out` numa pasta temporária; nunca por cima da tira do projeto): `speck_fix` (um arquivo por vez),
  `fill_pinholes` (furos de 1 px dentro do corpo), `ground_snap` (pés acima da linha; não usar em pulo).
- **Ver**: `contact_sheet saida.png a.png b.png --scale 3` e ABRIR a imagem; número não substitui olho (regra 2 do HANDOUT).

## Regras daqui
- As tiras do jogo têm quadros de 160×128 (rasengan 192) com o pé na linha 124: alinhar por quadro, não pela tira inteira.
- Cor nova só se existir no personagem (régua de retoque em `tools/personagens/propostas/LEIA_RETOQUE.md`); `palette_lock`/`clean_frames --ref parado.png`
  servem para puxar a cor de volta, mas conferir a 3× (cleaners podem apagar brilho de olho e detalhe).
- Licença do código: AGPL-3.0 (ferramenta de bancada; não vai para o jogo). Os sprites são nossos.
- Efeitos de jutsu em código ficam com a skill `gizvfx` (o gizpix moveu os efeitos para lá). `pixel-cutscene` fica para o modo história.
- Para instalar como skill do projeto: copiar esta pasta para `.claude/skills/gizpix/` (a sessão principal pode; as frentes compartilham a pasta).
