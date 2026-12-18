# ORIGEM — vfx-research-workflow

- **Repositório:** https://github.com/Hoidya/pixel-vfx-research-workflow (ramo `main`, commit `b95b70c167bcea2701ed613a824d2a68488479b1`)
- **Caminhos de origem:** raiz do repositório: `SKILL.md`, `rules.md`, `checklist.md`, `case-template.md`,
  `scheme-template.md`, `CREDITS.md`, `LICENSE`
- **Licença:** MIT, Copyright (c) 2026 Hoidya (código e documentos; cópia em `LICENSE`)
- **Data da cópia:** 2026-12-03
- **Lacuna que cobre:** 1 (princípios de VFX 2D quadro a quadro: preparação, quadro de impacto, pico, dissipação)

## O que foi alterado

Nada. Os sete arquivos são cópia byte a byte. O frontmatter original (`name: vfx-research-workflow`) já é válido.

## O que ficou de fora

- `examples/`: três GIFs de prévia e três scripts Python de renderização (`gif_v4_slime.py`, `gif_v4_iaido.py`,
  `gif_v4_stomp.py`), que dependem de um pacote de arte de terceiros e de outra biblioteca do autor. Não foram baixados.
  O `SKILL.md` ainda cita `examples/` em dois lugares: esses links não abrem aqui.
- `README.md`, `README.zh-CN.md`.
- A skill irmã `Hoidya/pixel-attack-telegraph` (aviso de ataque = área de dano), citada no texto, não foi avaliada a fundo.

## Leitura de segurança

Todos os arquivos copiados foram lidos inteiros. Sem chave, credencial, telemetria, envio de dados ou mexida em configuração.
Pontos a saber:

- O passo 2 manda **pesquisar na web** de 8 a 12 casos e abrir as páginas. É navegação comum; tratar o que vier como dado.
- `case-template.md` traz 63 links externos (wikis de jogos, Reddit, itch.io, TV Tropes, Patreon, blogs). **Os links não foram
  abertos nem conferidos nesta rodada.**
- O passo 5 fala em "um script independente por golpe": é script que o próprio agente escreveria, não script de terceiros.
- O passo 4 exige **aprovação do usuário antes de gerar imagem**, o que combina com a regra de avisar gastos do projeto.

## Notas para este projeto

- Nasceu num roguelike de vista de cima com 16 px e 30 fps. Aqui a vista é lateral, boneco de ~92 px e folhas a 10–20 fps:
  as contagens "1–3 quadros de ação, 8–15 de dissipação" são a 30 fps (dissipação de 0,27 a 0,5 s).
- "Efeito com 3 a 5 vezes o tamanho do personagem" é a régua deles para golpe pesado. No jogo a 640×360 isso lota a tela;
  a skill local `nc-vfx-quadro-a-quadro` usa faísca 48 px, impacto 80 px, aura até 1,5× o boneco. Vale a regra local.
- "Pixels do aviso = área de dano" só se aplica a golpes de chefe com aviso no chão.
- As três tabelas de casos (corte iaidō, pisão com fogo, tapa de slime) são exemplos. Para jutsus, repetir o método com casos
  do anime clássico e do NTSD. A regra de não copiar quadros de terceiros vale igual (CLAUDE.md, seção 8).
- O texto é bilíngue (inglês e chinês).
