# ORIGEM — animated-sprites

- **Repositório:** https://github.com/elithrar/dotfiles (ramo `main`, commit `75eba19bea15e4406619bd73850c7942e96bd50c`)
- **Caminho de origem:** `.agents/skills/animated-sprites/` (`SKILL.md` e `references/art-direction-and-generation.md`,
  `references/motion-review.md`, `references/repair-and-delivery.md`)
- **Licença:** MIT, Copyright (c) 2014 Matt Silverlock. É a licença da raiz do repositório (cópia em `LICENSE`); a pasta da
  skill não tem arquivo de licença próprio.
- **Data da cópia:** 2026-12-03
- **Lacuna que cobre:** 2 (revisão de folha e de animação de sprite sem depender de script de terceiros). Ajuda de lado na 3:
  `art-direction-and-generation.md` diz o que travar e o que planejar antes de pedir uma folha, mas não traz prompt pronto.

## O que foi alterado

Nada. Os quatro arquivos `.md` são cópia byte a byte. O frontmatter original (`name: animated-sprites`) já é válido.

## O que ficou de fora

- `agents/openai.yaml` (metadados de exibição para o Codex, 265 bytes).
- O resto do repositório, que é a configuração pessoal do autor (dotfiles) e não foi lido.

## Leitura de segurança

Os quatro arquivos foram lidos inteiros. Só texto: sem script, comando de shell, URL, chave, telemetria ou mexida em
configuração. Não há nada a executar.

## O que não foi possível verificar

- Se o texto é do próprio dono do repositório ou cópia de outra fonte. A pasta está num repositório de dotfiles e tem o
  formato de skill do Codex; não achei outro repositório de origem.
- Nenhuma animação do jogo foi revisada com ela: foi só leitura.

## Notas para este projeto

- Foi escrita para mascotes do Codex/ChatGPT e folhas de sprite em geral. Ignorar o que fala de "pet", "pointer-facing poses",
  "product adapter", envio e leitura de volta do arquivo publicado.
- O que serve direto: as **duas portas de aceite** (estrutural × perceptiva), a separação **medido / visto / não testado** no
  relatório, a **cobertura de transições** (todo par vizinho, último → primeiro de cada laço, entrada e volta ao parado,
  quadro refeito ao lado de quadro preservado), as **perguntas de aceite perceptivo** e a regra de consertar o menor escopo
  e proteger o que já foi aprovado.
- "Revisar no tempo real, sem desacelerar a prévia" aqui quer dizer `tools/testes/simular.js` (`game.step`) e captura no
  navegador na escala 640×360.
- Ela não traz nem pede script. As medições que cita (dimensões, linha de base, células vazias, cores) já têm ferramenta
  local: `tools/gizpix` (`qa --anim`, `ground_snap`, `align_frames`, `contact_sheet`, segundo `docs/SKILLS_EXTERNAS.md`) e
  `tools/personagens/analisar_fluidez.py`, citado na skill local `nc-qa-folha-sprite`.
- Divisão com a `nc-qa-folha-sprite`: a local diz **o que medir e os números do projeto** (linha do chão em 124/128, IoU de
  silhueta, quadros de 60 Hz, `inicio` do golpe); esta acrescenta **o método da parte que não é número** (o que conta como
  prova, quais transições olhar, como registrar o que ficou sem testar, como consertar sem estragar o que foi aprovado).
- Onde as duas divergirem, vale a local, que foi escrita a partir das revisões reais do jogo.
