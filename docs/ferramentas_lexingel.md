# Ferramentas do lexingel (pixel-cutscene, gizpix, gizvfx) — o que servem para nós (2026-12-03)

Os três repositórios estão clonados em `tools/`. Só consulta e uso local; não fazem parte do jogo.

## gizpix (`tools/gizpix`) — limpeza e controle de qualidade de sprites, offline
Tudo local (sem rede, sem IA), lê e grava PNG/GIF/JSON. Interface: `python tools/gizpix/gizpix.py ui` (só localhost).
- **Já usamos:** `check/pixel_lint.py` e `check/palette_diff.py` (revisões do Naruto). Skill escrita em `tools/skills_externas/gizpix/SKILL.md`
  (o usuário copia para `.claude/skills/`; esta sessão não grava lá).
- **Úteis agora, no refazer do elenco no estilo do Naruto:**
  - `clean/ground_snap.py` — pés na mesma linha em todos os quadros (o `edit_image` devolve os pés variando 1–3 px; hoje alinho por script).
  - `clean/despeckle.py`, `clean/speck_fix.py`, `clean/fill_pinholes.py` — pixels soltos e furos (achados pelos revisores em Shino, Gaara, Lee).
  - `clean/repair_outline.py` — contorno contínuo e escuro (o estilo do Naruto pede contorno grosso).
  - `clean/palette_lock.py` + `color/apply_palette.py` — prender os quadros de um personagem à mesma paleta (constância entre chamadas do PixelLab).
  - `check/palette_diff.py` — comparar a paleta de um ninja novo com a do Naruto (saturação/contorno).
  - `sheets/align_frames.py`, `sheets/make_sheet.py`, `sheets/preview_gif.py`, `sheets/contact_sheet.py` — montar tiras, GIFs e folhas de revisão.
  - `layers/pix_layer.py` / `layers/paperdoll.py` — recortar a roupa como camada sobre uma base (pesquisa em `RESEARCH_PAPERDOLL.md`: funciona bem só
    sobre base "pelada"; consistência entre execuções do gerador é fraca). Ideia para skins (Sasuke de preto, Kakashi ANBU): gerar a roupa uma vez e
    reaproveitar nos quadros. Ainda não testado aqui.
  - `parallax/` e `village/` — da Frente 2 (cenários), se quiserem.

## pixel-cutscene (`tools/pixel-cutscene`) — cenas curtas em pixel art exportadas como vídeo
App web (Vite + TypeScript): escrever a cena, escolher elenco (pastas de sprites ou PixelLab), linha do tempo com efeitos (pixelfx), sons e música
CC0, exportar MP4/WebM/GIF quadro a quadro. Chaves de API ficam só no navegador. Rodar: `npm ci && npm run dev` dentro da pasta.
- **Para nós:** só no **modo história** (decisão do CLAUDE.md: fica para depois). Também serve para trailers/vídeos de divulgação do fangame com os
  sprites prontos. Nada a fazer agora.

## gizvfx (`tools/gizvfx`) — efeitos em código a partir de receitas JSON
Instalado como skill (`.claude/skills/gizvfx`). Útil para efeitos provisórios enquanto as folhas do ChatGPT não chegam (ex.: braço de chakra,
bolhas do manto). As folhas finais seguem vindo do ChatGPT (prompts em `docs/prompts_chatgpt_efeitos.md`).
