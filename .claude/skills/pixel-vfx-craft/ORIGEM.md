# ORIGEM — pixel-vfx-craft

- **Repositório:** https://github.com/HoangLong256/spritefx (ramo `main`, commit `e5867cc05f6e1dc6207b8e1c3c65cef75e6ba51a`)
- **Caminhos de origem:** `references/craft.md` e a seção "Craft rules (short form)" de `SKILL.md`
- **Licença:** MIT, Copyright (c) 2026 Long Nguyen (cópia em `LICENSE`)
- **Data da cópia:** 2026-12-03
- **Lacuna que cobre:** 1 (princípios de VFX 2D quadro a quadro em pixel art)

## O que foi alterado

- `references/craft.md`: **sem alteração** (cópia byte a byte).
- `SKILL.md`: **não é o do repositório.** O original (13,9 KB) é o manual de uma ferramenta: manda criar um venv, instalar
  pacotes com `pip` e rodar `python -m fx ...`. Como a ferramenta não foi trazida, o `SKILL.md` daqui foi escrito nesta rodada:
  frontmatter novo (`name: pixel-vfx-craft`, `description` em pt-BR), uma nota de leitura, um índice das seções do `craft.md`
  e a seção "Craft rules (short form)" copiada do original sem mudar o texto. O nome foi trocado para não se passar pela
  skill `spritefx` completa.

## O que ficou de fora

- Todo o código (`fx/`, `pyproject.toml`), os exemplos (`examples/*.json`), `references/spec.md` (55 KB, campos da
  especificação JSON), `docs/ARCHITECTURE.md` e o `README.md`.
- `references/verify.md` (18 KB): descreve as auditorias do renderizador deles. Duas partes valem consulta na origem e não
  dependem de rodar nada: a tabela de **orçamento de duração por tipo** (hit 100–400 ms, slash 150–500, explosão 500–1500...) e
  a seção **"Blind read"** (pedir nota a três leitores sem contexto, misturando o efeito com referências, com um prompt fixo).

## Leitura de segurança

`SKILL.md` original, `craft.md` e `verify.md` lidos inteiros. Nenhum pedido de chave, envio de dados, telemetria, mexida em
configuração ou instrução fora do tema. O único comando de shell do original é a criação do venv e o `pip install` da
própria ferramenta, que não foram trazidos nem executados. `craft.md` não tem URL, script nem comentário HTML.

## Notas para este projeto

- Os nomes entre crases (`envelope`, `break_up`, `field`...) são da ferramenta original; valem como rótulo.
- A regra "sem alfa" bate com a skill local `nc-vfx-quadro-a-quadro` (0 pixels semitransparentes).
- **Divergência a decidir:** aqui um efeito de disparo único termina com o **último quadro vazio** (é o que o `check` do
  `tools/gizvfx` também cobra, segundo `docs/SKILLS_EXTERNAS.md`); a revisão rápida da `nc-vfx-quadro-a-quadro` pede
  "nenhum quadro vazio" na folha importada. Depende de como o jogo esconde o efeito no fim; vale a regra local até alguém decidir.
- Tamanhos da seção 11 são em pixels de arte para jogos de 16–64 px; os tamanhos do jogo (faísca 48, impacto 80, aura até
  1,5× o boneco) estão na skill local.
- Não foi testado em nenhuma folha do jogo: foi só leitura.
