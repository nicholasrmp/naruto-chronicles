# Skills e ferramentas externas

Atualizado em 2026-12-03 (segunda rodada: as quatro últimas linhas da tabela e a seção "Rodada de 2026-12-03"). Nada daqui foi executado: só leitura e cópia de arquivos de texto.

## Tabela

| Skill / ferramenta | Origem | Licença | O que faz | Quando usar no nosso processo | Arquivos instalados | Scripts (não executados) |
|---|---|---|---|---|---|---|
| **gizvfx** (ferramenta + skill) | https://github.com/lexingel/gizvfx | AGPL-3.0-or-later (código), CC BY 4.0 (docs) | Efeitos de jutsu/impacto em código a partir de receitas JSON (47 efeitos; camadas glow, anel, partículas, raio...), em pixel (GIF + folha + JSON) ou "pintado" liso em 8 estilos, com alfa real. Sem IA de imagem. | Etapa de VFX: faíscas de golpe, fumaça de Kage Bunshin/Kawarimi, Rasengan/Chidori como base; `check`/`fix` garantem loop fechado e one-shot terminando vazio. | `tools/gizvfx/` (clone git, em dia), `.claude/skills/gizvfx/SKILL.md` (igual ao `skill_template.md` do repo, com o caminho preenchido) | `tools/gizvfx/gizvfx.py` e `gizvfx/*.py` (o repo todo é Python) |
| **gizpix** (ferramenta; o repo NÃO traz SKILL.md) | https://github.com/lexingel/gizpix | AGPL-3.0-or-later, docs CC BY 4.0 | Kit local/offline para pixel art: `pixel_lint`, `pix_mixel`, `palette_diff`, `qa --anim` (medem); `speck_fix`, `fill_pinholes`, `ground_snap`, `colormatch`, `palette_lock` (consertam); `align_frames`, `make_sheet`, `contact_sheet`; `pix_layer`/`paperdoll` (camada de roupa); `pix_parallax` (confere emendas e velocidades de parallax, exporta para Phaser/Godot); `pixdraw`/`pix_village` (prédios e vila por código). Não gera arte. | Revisão do que sai do PixelLab (cores soltas, quadros com pés fora da linha do chão, deriva de paleta entre animações, emendas) e dos fundos em camadas da Frente 2. Instruções para agente em `tools/gizpix/HANDOUT.md`. | `tools/gizpix/` (clone git, em dia) + `.claude/skills/gizpix/SKILL.md` (escrita por nós, o upstream não tem; instalada em 2026-12-03) | `tools/gizpix/gizpix.py`, `pixart/`, `check/`, `clean/`, `sheets/`, `parallax/`, `pixdraw/`... (Python) |
| **pixel-cutscene** (ferramenta; sem SKILL.md) | https://github.com/lexingel/pixel-cutscene | Sem arquivo LICENSE no repo (só o pixelfx embutido, MIT, em `vendor/pixelfx/LICENSE`); trate como "todos os direitos reservados" até o autor definir | App web (Vite/TypeScript): linha do tempo de cenas, elenco com suas pastas de sprites ou geradas no PixelLab, efeitos, sons e música; exporta MP4/WebM/GIF quadro a quadro. Chaves de API opcionais ficam só no navegador. | Futuro modo história / cutscenes. Hoje só consulta. | `tools/pixel-cutscene/` (clone git, em dia) | `package.json` (scripts dev/build/test/e2e), `tools/`, `test/` (JS/TS; `npm ci` NÃO foi rodado) |
| **combat-design** | https://github.com/omer-metin/skills-for-antigravity (`skills/combat-design`) | Apache-2.0 | Hitbox/hurtbox, dados de quadros (início/ativo/recuperação), buffer de input, hitstop, tremor de tela, i-frames, janelas de cancelamento, arquétipos de inimigo, telegrafia de golpe, hierarquia de feedback de dano. | Frente 1: afinar `inicio/ativo/recuperacao`, hitstop, buffer de combos estilo NTSD, telégrafo e punição de inimigos/chefes. Exemplos em TS/pseudocódigo; adaptar para Phaser. | `.claude/skills/combat-design/SKILL.md`, `references/patterns.md`, `references/sharp_edges.md`, `references/validations.md`, `LICENSE` | nenhum |
| **pixel-art-sprites** | https://github.com/omer-metin/skills-for-antigravity (`skills/pixel-art-sprites`) | Apache-2.0 | Estrutura de sprite, contagem de quadros por ação, ciclo de caminhada, paleta, exportação de folhas, animação de ataque; armadilhas (detalhe demais, pillow shading, escala de pixel inconsistente, "obsessão por quadros"); validações para Phaser (`pixelArt`, escala inteira, frameWidth/Height). | Revisão de animações do PixelLab e da montagem das tiras (`montar_folhas.py`); checklist de QA de folhas. Sobrepõe um pouco a skill `pixel-art` e `create-game-assets`, mas traz a parte de animação/folha que elas não têm. | `.claude/skills/pixel-art-sprites/SKILL.md`, `references/*.md` (3), `LICENSE` | nenhum |
| **game-animation-principles** (no upstream chama-se `game-development`; renomeada para não colidir com nome genérico) | https://github.com/dylantarre/animation-principles (`skills/01-by-domain/game-development`) | MIT | Os 12 princípios de animação aplicados a jogos: antecipação, follow-through, arcos, timing de hitstop (2-5 quadros), tabela de início/ativo/recuperação por tipo de golpe, exagero de poses. | Pedir/criticar animações de golpe e pulo no PixelLab (antecipação, impacto, recuperação), e revisar fluidez. Trechos de Unity/Unreal são ilustrativos; ignorar. | `.claude/skills/game-animation-principles/SKILL.md` (só o campo `name` foi alterado), `LICENSE` | nenhum |
| **phaser-animations** (no upstream: `animations`) | https://github.com/phaserjs/phaser (`skills/animations`), repositório oficial do Phaser | MIT | `AnimationManager` e `AnimationState`: criar animação de tira/atlas, `play`/`chain`/`stop`, eventos (`animationupdate`, `animationcomplete-<chave>`), duração por quadro, `timeScale`, mistura entre animações. Instalada em 2026-12-03. | Frente 1: ligar as tiras do PixelLab ao jogo, disparar a caixa de golpe no quadro certo (`animationupdate`), segurar quadro de impacto com `duration` por quadro, encadear `ataque → parado`. As skills Phaser que já tínhamos não cobriam animação. | `.claude/skills/phaser-animations/SKILL.md` (alterados só `name` e a frase "in Phaser 4" da `description`), `LICENSE` | nenhum (a skill é só texto) |
| **phaser-particles** (no upstream: `particles`) | https://github.com/phaserjs/phaser (`skills/particles`) | MIT | `ParticleEmitter` (API do 3.60 em diante): formatos de valor, fluxo × explosão, zonas de emissão e de morte, poço de gravidade, seguir objeto, limites, `reserve`, eventos. Instalada em 2026-12-03. | Faíscas de golpe, poeira, fumaça de Kage Bunshin e clima das fases feitos com partículas do motor (hoje há 5 usos de `add.particles` no `src/`), como complemento às folhas de efeito. | `.claude/skills/phaser-particles/SKILL.md` (mesma alteração de frontmatter), `references/REFERENCE.md`, `LICENSE` | nenhum |
| **phaser-tweens** (no upstream: `tweens`) | https://github.com/phaserjs/phaser (`skills/tweens`) | MIT | `TweenManager`: `add`, `chain`, `addCounter`, `stagger`, yoyo/repeat/loop, callbacks, lista de eases, controle (`seek`, `killTweensOf`, `timeScale`), armadilhas. Instalada em 2026-12-03. | O jogo usa `tweens.add` em 94 lugares (HUD, menus, efeitos, cenário): referência para encadear, limpar tweens de objeto destruído e escolher ease em squash/stretch e recuo. | `.claude/skills/phaser-tweens/SKILL.md` (mesma alteração de frontmatter), `LICENSE` | nenhum |
| **game-dev-combat-skill-polish** | https://github.com/MengTo/Skills (`agent-skills/game-combat/game-dev-combat-skill-polish`) | MIT | Método para dar nota (0 a 10) a golpes e magias com dois juízes cegos e subir os mais fracos: filmar num relógio parado avançado passo a passo, tira de quadros e close, rubrica de legibilidade (lê como o golpe? o efeito cai quando o golpe chega? corpo, efeito, reação) e rubrica de arte, lista do que derruba nota. Instalada em 2026-12-03. | Etapa "teste no navegador → revisão por agentes" dos jutsus: padroniza a revisão (captura determinística, juízes que não viram o código, ficar com a nota mais baixa, conferir a crítica antes de mexer). Equivalentes locais dos scripts: `tools/testes/simular.js` (`game.step`) e `tools/gizpix/sheets/contact_sheet.py`. | `.claude/skills/game-dev-combat-skill-polish/SKILL.md` (sem alteração), `references/rubric-readability.md`, `references/rubric-art.md`, `templates/judge-prompt.md`, `LICENSE` | Não baixados: `scripts/film.mjs`, `strips.py`, `close.py`, `judge-set.py`, `perf.mjs`, `probe.mjs`, `beforeafter.py`, `merge.py`, `scenarios.example.mjs` |

### Notas de uso das skills de 2026-12-03

- **Skills oficiais do Phaser:** o texto foi escrito para o Phaser 4 e o jogo usa o 3.90. Os métodos e opções citados nas três
  foram procurados por nome em `vendor/phaser.min.js` e existem lá (`staggerPlay`, `addMix`, `stopOnFrame`, `createFromAseprite`,
  `createGravityWell`, `addEmitZone`, `maxAliveParticles`, `colorEase`, `tweens.chain`, `addCounter`, `completeAfterLoop`,
  `setLagSmooth`...). Foi checagem de presença do nome, não teste de comportamento. Só do Phaser 4: os mixins `Lighting` e
  `RenderNodes` do emissor de partículas. Os links "Related skills" (`../sprites-and-images`, `../loading-assets`,
  `../animations`) e os caminhos `src/...` apontam para o repositório do Phaser, não para este projeto. As outras 25 skills
  oficiais (câmeras, timers, filtros, migração 3→4...) não foram instaladas.
- **game-dev-combat-skill-polish:** nasceu num jogo 3D em Three.js. Vale o método e a rubrica de legibilidade. A
  `rubric-art.md` descreve capturas do Diablo IV: para jutsu em pixel art 640×360 a régua tem de ser descrita de novo
  (anime clássico / NTSD) antes de julgar. Ignorar: modelos 3D e image-to-3D (Higgsfield, Meshy), mapa de ambiente, orçamento
  de triângulos e os passos de git/worktree/publicação (o projeto não é repositório git; a skill `workflow-ship-change`
  citada não existe aqui). Cada rodada abre dois subagentes: combinar com o usuário antes de rodadas longas.
- **Pendência:** as quatro pastas ficaram sem `ORIGEM.md` (a origem está só nesta tabela). Ver "Observações de segurança".

## Rejeitadas ou não instaladas

- **omer-metin `animation-systems`**: esqueleto 3D, blend trees, IK, motion matching; não serve para sprites 2D.
- **omer-metin `vfx-realtime`**: Niagara/VFX Graph/shaders de GPU (partículas suaves, compute); o quadro "Forma-Tempo-Cor" é aproveitável, mas o resto é 3D. Não vale duplicar o que `gizvfx`/`pixelfx` já cobrem. Pode ser reconsiderada.
- **willibrandon `pixel-art-animator`** (MIT): depende do plugin/MCP Aseprite deles, que não usamos.
- **abagames `smoke-testing-web-games`** (MIT): traz `scripts/smoke-test.mjs` (Playwright, não rodado). Redundante com `playwright-testing` e `tools/testes/simular.js`, que já avança o jogo quadro a quadro.
- **openai/plugins `game-playtest` e `sprite-pipeline`, openai/skills `develop-web-game`**: o repo `openai/plugins` não tem licença única clara na raiz e as skills são feitas para o Codex; não copiei. O conceito (passo de tempo determinístico) já temos em `game.step`.
- **0x0funky `agent-sprite-forge`** (MIT): grande (muitos scripts Python) e centrado em geração com imagegen/Codex; nosso fluxo é PixelLab. Não instalado.
- **thedivergentai `godot-genre-fighting`**: específica de Godot; `combat-design` cobre o conteúdo de dados de quadros.
- **Donchitos `Claude-Code-Game-Studios`** (MIT): kit de estúdio inteiro com 49 agentes/74 skills; escopo grande demais e mexe em estrutura de projeto. Só consulta futura (ex.: `playtest-report`).
- Não encontrei skill pública pronta e confiável de "QA de spritesheet" ou "VFX 2D" além das ferramentas lexingel/pixelfx já presentes.

### Rodada de 2026-12-03 (avaliadas e não instaladas)

Lidas (SKILL.md inteiro, mais as referências citadas abaixo):

- **aldegad `sprite-gen`** (Apache-2.0, https://github.com/aldegad/sprite-gen): o SKILL.md é o mapa de comandos de um motor
  Python próprio. Exige instalar o pacote, `codex` CLI, ffmpeg, RIFE (download de 830 MB) e logins/chaves de provedores com
  cobrança por chamada. Só o texto não serve para nada. `docs/sheet-slicing.md` tem boas regras de recorte de folha
  (atribuir componente à célula pelo centroide, pés na linha de base, falhar em célula vazia), mas descreve o script deles.
- **riccardogrin `creating-sprites`** (MIT): pede `OPENAI_API_KEY` (procura no `.env`), manda instalar dependências com `pip`
  sem perguntar e depende de três scripts. Os prompts são para um sprite solto de 32×32, não para folha nem efeito.
- **tdimino `sprite-forge`** (MIT, repo `claude-code-minoan`): centrada em scripts e provedores pagos (fal, Retro Diffusion);
  o SKILL.md traz instalação por `curl ... | bash` e chaves em `~/.config`. As referências `frame-alignment.md` (alinhar pela
  linha dos pés, não pela caixa) e `chroma-key-transparency.md` são boas, mas o `tools/gizpix` (`align_frames`, `ground_snap`,
  `qa --anim`) já faz isso aqui.
- **MengTo `game-dev-combat-animation`** (MIT): limites de cotovelo/punho em malha 3D com esqueleto; não se aplica a sprite.
- **MengTo `create-game-vfx`, `test-playable-web-games`, `design-action-combat`** (MIT): 1 a 2 KB cada, genéricas; repetem
  `game-feel`, `playwright-testing` e `combat-design`.
- **akillness `game-vfx`** (MIT, repo `jeo-skills`): especificação de VFX de partículas em tempo real com orçamentos pensados
  para Apple/SwiftUI e um script validador; raso para efeito em folha de sprite.
- **fagemx `gstack-game`: `asset-review` e `feel-pass`** (MIT): recusadas por segurança. Todo SKILL.md começa com um bloco
  bash "rode primeiro" que grava em `~/.gstack` (sessões e um log de uso com nome do repositório e da branch) e chama binários
  `gstack-telemetry-log`/`gstack-config`. `game-visual-qa` e `playtest` têm o mesmo bloco (conferido por busca, não lidas inteiras).
- **notque `game-dev`** (MIT, repo `vexjoy-agent`, é onde mora a `game-sprite-pipeline` das listagens): skill guarda-chuva com
  cerca de cem referências e arquivos fora da pasta; o modo sprite depende de Codex CLI ou chave do Gemini e de scripts. Para
  consulta ao escrever prompt de folha: `references/prompt-rules.md` (prompt em blocos, regra de "mesmo personagem em todas as
  células", fundo magenta repetido no começo e no fim) e `references/vfx-containment.md` (efeito preso à silhueta).

Julgadas só pela página do repositório, pela listagem de arquivos ou por diretório de skills (não lidas):

- **zeveck `anim8gen`** (MIT): exige `OPENAI_API_KEY`, a skill `imagegen2` e scripts.
- **MengTo `fire-smoke-`, `ice-frost-`, `lightning-energy-`, `water-crystal-skill-vfx`**: módulos Three.js de mais de 100 KB cada.
- **tomcoolpxl `writing-phaser-3-games`** (repo `sugar-splat`): sem licença no repositório.
- **onmax `phaser-best-practices`** e **opusgamelabs/PlayableIntelligence `game-creator`**: a API do GitHub não informa licença.
- **vargai `gpt-image-sprite-sheet`**: só existe no ClawHub, presa ao serviço pago varg, e a própria descrição diz que não serve para pixel art.
- **jamditis `animated-sprite-gen`**: aparece em diretórios de skills, mas não está mais na árvore do repositório.
- **TerminalSkills `phaser`** (Apache-2.0): não lida; preferi as oficiais do Phaser.
- **392fyc `animate-frames`**, **paulrobello `character-sprite`**: específicas dos projetos dos autores.

Lacunas que continuam sem skill pública boa: princípios de VFX 2D desenhado quadro a quadro (antecipação, pico, dissipação),
QA de folha de sprite que não seja script, prompt de folha de sprite para ChatGPT/Gemini sem API, e frame data de beat 'em up
além do `combat-design`.

## Observações de segurança

Rodada de 2026-12-03: os oito arquivos de texto instalados foram lidos inteiros e varridos por URLs, curl/wget, eval/exec,
chaves, tokens, menção a `settings.json`/`CLAUDE.md`/`.env`, comentários HTML e caracteres invisíveis: nada encontrado. Os
arquivos baixados para avaliação ficaram numa pasta temporária fora do projeto. As quatro pastas foram criadas por comandos
de shell (`mkdir`, `cp`, `sed` no frontmatter). Depois disso, a tentativa de gravar um `ORIGEM.md` em cada uma foi barrada
pelo aviso de que esta sessão só compartilha a pasta do projeto e não pode editar a `.claude/`. A partir daí nada mais foi
escrito em `.claude/`: as pastas ficaram como estavam e sem `ORIGEM.md`. Quem decide se elas ficam é o dono da pasta.

Rodada de 2026-12-02: Todo o texto das skills instaladas foi tratado como dado. Busquei por URLs, curl/wget, eval/exec, chaves, tokens, mexida em configurações e instruções fora do tema (grep em todos os arquivos copiados): nada encontrado. As referências (`patterns/sharp_edges/validations`) foram lidas por trechos e por varredura de padrões, não linha a linha (cerca de 100 KB no total).

## Terceira rodada — lacunas (2026-12-03)

Busca só nas três lacunas que a rodada anterior deixou abertas: (1) princípios de VFX 2D quadro a quadro, (2) QA de folha e de
animação de sprite sem script de terceiros, (3) prompt de folha de sprite / efeito / personagem para gerador de imagem por
conversa, sem API. Nada foi executado nem instalado: só leitura e cópia de arquivos de texto. As aprovadas ficaram em
`tools/skills_externas/<nome>/` (não em `.claude/`), cada uma com `ORIGEM.md` e `LICENSE`. Para ativar, o dono da pasta copia
para `.claude/skills/`.

Na mesma pasta já estavam três skills **locais** escritas pela Frente 1 (`nc-vfx-quadro-a-quadro`, `nc-qa-folha-sprite`,
`nc-prompts-folha-sprite`). As quatro abaixo são material público que aprofunda essas três; onde divergirem, vale a local.

### Instaláveis (em `tools/skills_externas/`)

| Skill | Lacuna | Origem | Licença | O que traz | Arquivos | Alterado |
|---|---|---|---|---|---|---|
| **vfx-research-workflow** | 1 | https://github.com/Hoidya/pixel-vfx-research-workflow (raiz) | MIT | Método em seis passos para refazer o efeito de um golpe em pixel art: oito regras gerais (forma grande reconhecível antes das partículas, tempo desigual com preparação longa, 1–3 quadros de ação e 8–15 de dissipação, quadro de impacto, hit-stop congelando a imagem mais exagerada, 3–5 degraus de cor, camadas, níveis leve/médio/pesado/clímax), ficha de caso, modelo de roteiro por tempo, checklist de quadros-chave e lista de falhas comuns. | `SKILL.md`, `rules.md`, `checklist.md`, `case-template.md`, `scheme-template.md`, `CREDITS.md`, `LICENSE`, `ORIGEM.md` | Nada. Ficaram de fora `examples/` (GIFs e 3 scripts Python) e os READMEs. |
| **pixel-vfx-craft** | 1 | https://github.com/HoangLong256/spritefx (`references/craft.md` + trecho do `SKILL.md`) | MIT | O melhor texto de ofício achado: fases e tempos por tipo de efeito, linguagem de formas, rampas de cor com hex medidos, brilho sem alfa, smear, movimento sub-pixel, dissipação por erosão, contorno, leitura a 1×, quadro do dano, **tabela de 18 tipos de efeito** (tamanho, desenhos, duração, rampa, camadas) e 12 antipadrões. | `SKILL.md`, `references/craft.md`, `LICENSE`, `ORIGEM.md` | `craft.md` sem alteração. O `SKILL.md` **foi escrito aqui** (o original é o manual de uma ferramenta Python com venv e `pip`): frontmatter novo, índice das seções e as oito "Craft rules" copiadas do original sem mudar o texto. Nome trocado para não se passar pela `spritefx`. |
| **animated-sprites** | 2 (e um pouco da 3) | https://github.com/elithrar/dotfiles (`.agents/skills/animated-sprites`) | MIT (licença da raiz do repositório) | Revisão de folha e de animação só com texto, sem script: duas portas de aceite (estrutural × perceptiva), relatório separando medido / visto / não testado, cobertura de transições (pares vizinhos, último → primeiro, entrada e volta ao parado, quadro refeito ao lado de preservado), perguntas de aceite, conserto pelo menor escopo protegendo o que foi aprovado, e o que travar (identidade, plano de quadros, escala única por família) antes de gerar. | `SKILL.md`, `references/art-direction-and-generation.md`, `references/motion-review.md`, `references/repair-and-delivery.md`, `LICENSE`, `ORIGEM.md` | Nada. Ficou de fora `agents/openai.yaml`. |
| **vfx-generate** | 3 (só efeitos) | https://github.com/jammyfu/open-game-skills (`skills/assets/vfx-generate` + `skills/references/vfx-image-prompts.md`) | MIT | Catálogo de 26 tipos de efeito (combate, movimento, estado/espaço) com o que cada placa mostra, contrato de saída (placa isolada, sem personagem, sem texto, direção e peso da força) e 20 prompts prontos, um por tipo. | `SKILL.md`, `references/vfx-image-prompts.md`, `LICENSE`, `ORIGEM.md` | Dois links relativos corrigidos (o arquivo de prompts mora em outra pasta na origem). |

Notas de uso:

- **Divergências com as skills locais**, registradas nos `ORIGEM.md`: `vfx-research-workflow` fala em efeito de 3 a 5 vezes o
  personagem (a local limita a aura a 1,5× o boneco); `pixel-vfx-craft` quer o último quadro vazio num efeito de disparo único
  (a revisão rápida local pede "nenhum quadro vazio"); `vfx-generate` pede fundo quase preto e estilo pintado (a local pede
  fundo magenta e pixel art de bordas duras, que é o que o importador espera).
- `vfx-research-workflow` manda pesquisar casos na web e esperar aprovação do usuário antes de gerar imagem. Os 63 links da
  tabela de casos não foram abertos.
- `vfx-generate` cita pelo nome outras skills do pacote dela (`juice-vfx`, `art-bible`, `sprite-atlas`...) que não existem aqui.
- Tempos de `pixel-vfx-craft` estão em ms e em ticks de 30 fps; os de `vfx-research-workflow` em quadros, com exemplos a 30 fps.

### Lacuna 3: personagem e folha de animação — nada instalável

Não achei skill pública só de texto, com licença, que ensine a escrever prompt de **personagem de referência** ou de **folha
de animação de personagem** para ChatGPT/Gemini por conversa. O que existe está preso a script, a API com chave ou a outra
língua. Para consulta ao escrever esses prompts (não copiados):

- **funkuki `pixel-redraw`** → `references/prompts.md` (MIT para documentos; https://github.com/funkuki/pixel-redraw): os
  modelos mais completos que vi para gerar à mão no ChatGPT/Gemini. Modelo de retrato em blocos numerados (estilo, proporções,
  rosto, personagem, grade de pixel, composição, negativos) e modelo de folha (regras duras de grade única, mesma escala,
  linhas × colunas exatas, pés na mesma linha, fundo chapado, "idêntico à imagem 1"), com o texto de cada linha de animação
  (giro, andar, correr). Recusada como skill: o `SKILL.md` e os comentários são em chinês tradicional, o fluxo depende de
  scripts Python (`make_scale_ref.py`) e as imagens de referência de estilo têm "todos os direitos reservados". Do `SKILL.md`
  li só o começo.
- **notque `game-dev`** → `references/prompt-rules.md` e `references/vfx-containment.md` (MIT), já citados na rodada anterior
  e agora lidos inteiros: ordem dos blocos (estilo primeiro, regras e negativos por último), bloco "o MESMO personagem em
  toda célula... a ÚNICA coisa que muda é a pose", modelos de ação (soco em 4 quadros, chute em 5), e a tabela de efeito
  preso à silhueta por estado. Continua recusada como skill pelo mesmo motivo de antes (guarda-chuva com scripts e Codex/Gemini por chave).

### Avaliadas e recusadas

Lacuna 1 (VFX):

- **Ddrubok `game-vfx`** (MIT): `SKILL.md` lido inteiro. É um fluxo de produção genérico "além de pixel art" (partículas,
  shaders, 3D, integração com evento); não tem tempos, fases nem forma de efeito. As cinco referências não foram lidas.
- **jammyfu `juice-vfx`** (MIT, mesmo pacote da `vfx-generate`): regras de execução de efeito em motor (ciclo de vida,
  limites, limpeza). Genérica e repetiria `game-feel` e `phaser-particles`.
- **jCzachor6 `iprop-asset-effects-skill`** (0BSD), **SeuPut0705 `dotspace`** (MIT), **faustobdls `pixelfx_docs`** (MIT),
  **Noamcelermajer `comfyui-text-to-sprite-mcp`** (MIT): julgadas pela descrição e pela lista de arquivos. São bibliotecas ou
  servidores de efeitos em código (formato próprio, Dart/Flutter, ComfyUI com GPU), no mesmo papel de `pixelfx`/`gizvfx`.
- **Hoidya `pixel-attack-telegraph`** (MIT): irmã da `vfx-research-workflow`, sobre aviso de ataque. Fora das três lacunas; baixada e não lida.

Lacuna 2 (QA):

- **therwn `limberpix` → `pixel-anim-check`** (MIT): `SKILL.md` de 58 KB lido inteiro. É o catálogo de defeitos de animação
  de sprite mais completo que achei (tamanho, peça solta, olho perdido, contorno aberto, pé fora do chão, salto, cintilação,
  cabeça congelada, tempo irregular, emenda de laço, deslize de pé...), mas tudo é definido como saída dos scripts deles
  (`pixel_anim_check.py`, `fix_sheet.py`, `repair_sheet.py`). Recusada pela regra de não depender de script de terceiros.
  Vale consulta: seção 2 (tabela defeito → causa → conserto) e seção 3 ("Look at it yourself").
- **AnastasiyaW `pixel-art-studio`** (MIT): `SKILL.md`, `04-animation.md` e `05-quality-rubric.md` lidos. A rubrica é a
  especificação de um `quality_check.py`; o resto repete `pixel-art` e `pixel-art-sprites`.
- **isabellagreco1997 `sprite-forge`** (MIT): lida inteira. Manual de uma biblioteca Python própria. O `docs/LESSONS.md`
  (17 críticas de artista → regra) é bom, mas curto e preso à ferramenta.
- **EricDev-4 `Ai_Pixel_Perfact`** (MIT): skill, agente `sprite-qa` e regras de paleta lidos. Em coreano, centrada em
  `sprite.py`, pede chave do PixelLab em arquivo ou variável.
- **openai/skills `hatch-pet`** (Apache-2.0): só o `references/qa-rubric.md` foi lido. Rubrica presa ao formato de mascote do
  Codex (atlas 1536×1872) e aos relatórios dos scripts dela.
- **calesthio/OpenMontage `character-animation-qa`**: 1,5 KB, rasa; o frontmatter diz MIT e a raiz do repositório é AGPL-3.0.
- **matejbrundaek1 `sprite-animation-kit`** (MIT): li só `references/animation-standard.md`. É para personagem desenhado por
  código com esqueleto próprio e repete `game-animation-principles`.
- Julgadas pela listagem: **roble3 `animation-quality-gate`** (Blender), **thedaviddias `sprite-generation`** (sprites de CSS
  para site), **amilich `isometric-asset-sheets`** (específica do projeto do autor), **GabrielKimm `sprite-sheet-slicer`**,
  **MehmetAliAtik `spritewright`**, **gididaf** e **Eshannaithani `sprite-forge`** (ferramentas com script; a última é de Unity).

Lacuna 3 (prompts):

- **EgiStr `web-asset-studio`** (MIT): lida inteira. Dirige o chatgpt.com na conta logada do usuário por MCP de navegador e
  depende de um servidor MCP próprio, que é quem monta os prompts (os textos não estão na skill). Recusada: automatiza a
  conta do usuário, injeta JavaScript na página para baixar imagens e exigiria instalar o servidor. Ideias aproveitáveis:
  várias variações na MESMA imagem para manter o personagem igual, e a lista de QA de grade.
- **2901were `gemini-creative-plugin`** (MIT): `gemini-prompts` e `gemini-sprite-series` lidas. Escritas para as ferramentas de
  um servidor MCP do Gemini com chave de API. Ideias aproveitáveis: bloco de identidade de cinco linhas repetido igual em toda
  chamada, sufixo de isolamento (um objeto, fundo chapado, sem sombra, sem legenda de paleta), e "a imagem-âncora manda mais
  que o texto na geometria". As outras sete skills do pacote não foram lidas.
- **layrkits `sprite-pipeline`** (`docs/reference/PROMPTING_IMAGE_MODELS.md`): a API do GitHub não informa licença. Não lida.
- **Uddoo `generate-pixel-animation-asset`**: sem arquivo LICENSE. Não lida.
- Julgadas pela listagem: **kyh `vibedgames` → `animated-spritesheets`** (presa ao CLI do autor), **dkyazzentwatwa
  `sprite-sheet-generator`** (script, sem licença informada), **MeowAI-HK `gpt-image-sticker-generator`** (API da OpenAI).

### Onde procurei e o que não verifiquei

- Busca de repositórios do GitHub (13 consultas, várias sem resultado) e busca na web (8 consultas), que trouxeram listagens de skills.sh, tessl.io,
  skillsmp, claudeskills.info e mcp.so. Não abri as páginas desses diretórios: fui direto aos repositórios.
- Coleções: `gamedev-skills/awesome-gamedev-agent-skills` (conferi a árvore: não tem skill de VFX, QA de sprite ou prompt além
  da `create-game-assets`, que já temos). `travisvn/awesome-claude-skills` apareceu nas buscas e não foi aberta.
- A busca de código do GitHub exige login; não deu para procurar por texto dentro de arquivos `SKILL.md`.
- Não verificado: os 63 links de `vfx-research-workflow/case-template.md`; a autoria original de `animated-sprites` (está num
  repositório de dotfiles); se algum prompt de `vfx-generate` rende bem no ChatGPT; se as quatro skills ativam e se comportam
  bem depois de copiadas para `.claude/skills/` (nenhuma foi carregada nem usada numa tarefa do jogo).

### Segurança desta rodada

Todo arquivo copiado foi lido inteiro antes da cópia. Depois da cópia, varredura por `curl`/`wget`, `eval`/`exec`, chave,
token, senha, `settings.json`, `CLAUDE.md`, `.env`, "ignore...", comentário HTML, base64 e telemetria: uma única ocorrência,
inofensiva (uma regra da `vfx-research-workflow` proibindo caminhos locais, e-mails e tokens em arquivos commitados).
Caracteres invisíveis: nenhum nos 17 arquivos. Nenhum script, binário ou imagem foi trazido. Os arquivos baixados para
avaliação ficaram na pasta temporária da sessão, fora do projeto. Nada foi escrito em `.claude/`.

## Quando as skills externas divergem das do projeto (decisão da Frente 1, 2026-12-03)
As três skills `nc-*` em `tools/skills_externas/` foram escritas a partir do processo real deste jogo; as quatro públicas da terceira rodada
aprofundam a teoria. **Neste projeto valem as regras `nc-*` nos três pontos em que divergem:**
- **Tamanho do efeito:** aura/efeito de corpo até ~1,5× o boneco (92 px) — a 3–5× o efeito esconde o personagem e bate no HUD em 640×360.
  Só invocação e explosão passam disso.
- **Último quadro vazio:** não usar. O jogo destrói o sprite do efeito quando a animação termina (`tocarFx`), então um quadro vazio só gasta tempo;
  o importador avisa célula vazia justamente para pegar recorte errado.
- **Fundo e estilo do prompt:** magenta `#FF00FF` chapado e pixel art de bordas duras, que é o que `tools/fx/importar_efeito.py` espera
  (fundo quase preto e estilo pintado deixam franja escura e semitransparência).
As sete pastas de `tools/skills_externas/` foram copiadas para `.claude/skills/` em 2026-12-03 (as quatro públicas a pedido direto do usuário) e estão ativas; `tools/skills_externas/` fica como cópia de origem.


## Conferência de 2026-12-03 (manhã) — os três repositórios pedidos pelo usuário
Conferidos de novo com `git ls-remote` contra o GitHub: os clones em `tools/` estão no commit atual de cada um.

| Repositório | Commit (local = remoto) | O que é | Uso no nosso processo |
|---|---|---|---|
| https://github.com/lexingel/pixel-cutscene | `7e29aeb` (2026-11-12) | Editor de cenas curtas em pixel art no navegador (linha do tempo, elenco por pastas de sprite ou PixelLab, exporta MP4/WebM/GIF) | Guardado para o modo história (CLAUDE.md §6). As pastas de sprite do Naruto (`assets/characters/naruto/`) já estão no formato que ele aceita como elenco |
| https://github.com/lexingel/gizpix | `48bf75f` (2026-11-19) | Kit local e offline para sprites: limpar quadros, alinhar pelos pés, medir qualidade (`qa --anim`, `pixel_lint`), recolorir, empacotar | Referência das regras de alinhamento e limpeza que o `tools/personagens/montar_folhas.py` aplica (pé na linha de base, grupos soltos, paleta). Não traz SKILL.md; a skill `nc-qa-folha-sprite` resume o que serve para a revisão |
| https://github.com/lexingel/gizvfx | `9ece9ab` (2026-11-16) | Efeitos desenhados por código a partir de receitas JSON (47 efeitos, pixel ou pintado) | Skill `gizvfx` instalada em `.claude/skills/`; reserva para efeitos que não vierem do ChatGPT (hoje as 25 folhas de efeito do Naruto vieram do ChatGPT, por decisão do usuário) |

**Skills dentro dos três repositórios (conferido em 2026-12-03 com `find` e `diff`):** nenhum deles traz um arquivo `SKILL.md`. Só o `gizvfx` distribui uma skill, como
modelo em `gizvfx/skill_template.md`, que o comando `gizvfx install-skill` grava em `.claude/skills/gizvfx/SKILL.md`: o `diff` entre o modelo e a skill instalada só mostra
as duas linhas preenchidas na instalação (a marca "installed by gizvfx install-skill" e o caminho da ferramenta). `gizpix` e `pixel-cutscene` não têm skill; o que serve
deles para o nosso processo está resumido nas skills próprias `nc-qa-folha-sprite`, `nc-vfx-quadro-a-quadro` e `nc-prompts-folha-sprite`. As demais skills baixadas de
repositórios públicos (tabela do começo deste arquivo) estão em `tools/skills_externas/` (7 pastas) e em `.claude/skills/` (36 skills no total).
