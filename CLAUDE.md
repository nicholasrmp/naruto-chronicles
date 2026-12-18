# CLAUDE.md — Naruto Chronicles (beat 'em up 2.5D, web)

> Responda sempre em **português do Brasil (pt-BR)**.
> **Ignore o `CLAUDE.md` da pasta `Downloads`** (e o `Naruto Chronicles.md` da Área de Trabalho): são de OUTRO projeto
> (RPG de Naruto no RPG Maker MZ). Nada de RPG Maker, charset, SV battler ou mapas isométricos vale aqui.

## 1. O que é

- **Beat 'em up 2.5D** de Naruto (andar em x e em profundidade, pular, combos, jutsus), inspirado em
  **Naruto: The Setting Dawn (NTSD)**, mod de fã do Little Fighter 2. Referências de sensação: Streets of Rage 4, TMNT Shredder's Revenge.
- **Motor:** Phaser 3.90 no navegador (`vendor/phaser.min.js`, sem etapa de build; módulos ES em `src/`). Alvo: PC (Windows);
  empacotar depois com Electron/NW.js.
- **Arte:** pixel art gerada no **PixelLab** (MCP `pixellab` já conectado nesta máquina; plano Tier 3).
- **Sem modo história por enquanto.** O jogo começa com **Missões (fases soltas)**, Loja Ninja e Desafios Secretos.
- **Elenco inicial:** Naruto, Sasuke, Sakura (clássicos) e Iruka. Os outros se liberam com **Ryō** (moeda do jogo, ganha nas missões)
  ou com **desafios secretos**. Design completo: [docs/GDD.md](docs/GDD.md).
- Fangame **gratuito e sem fins lucrativos** (seção 9).

## 2. Rodar e testar

- Servidor: `python tools/servidor_dev.py` na raiz (ou `.claude/launch.json`, configuração `jogo`) → http://localhost:8090.
  Ele manda `Cache-Control: no-store`: o navegador sempre pega a versão nova dos módulos (o `http.server` puro deixava JS velho em cache).
- Atalhos de teste pela URL: `?fase=<id>&personagem=<id>` abre direto na fase; `?liberar=tudo` libera o elenco; `?forma=k1` começa já transformado (Manto da Raposa do Naruto, sem tempo para acabar).
- Depuração: `window.NC` = `{ game, Save }`.
- **Teste automático:** com o painel do navegador oculto o `requestAnimationFrame` quase para. Use
  `tools/testes/simular.js` (avança o jogo quadro a quadro com `game.step` e um robô que joga):
  `await fetch('/tools/testes/simular.js').then(r=>r.text()).then(eval); simular(90)` → cenas, onda e estatísticas.
- Com o `servidor_dev.py` basta recarregar a página. (Se ainda aparecer erro de export antigo, foi cache de antes da troca: recarregue uma vez com Ctrl+Shift+R.)
- Sem erros no console é condição para dar uma tarefa por terminada.

## 3. Estrutura e dono de cada pasta (3 frentes de trabalho)

O projeto é tocado em **três chats paralelos**. Cada frente só edita as pastas dela. O **núcleo** é de todos:
mudança no núcleo ou num contrato é pequena, avisada no chat e registrada em [docs/CONTRATOS.md](docs/CONTRATOS.md).

| Pasta / arquivo | Dono |
|---|---|
| `src/core/` (constantes, EventBus, Dados, BootScene), `src/main.js`, `index.html`, `docs/CONTRATOS.md` | **Núcleo** (todas, com cuidado) |
| `src/combat/`, `data/characters/`, `data/roster.json`, `data/inimigos.json`, `data/fx/`, `assets/characters/`, `assets/fx/` | **Frente 1 — Personagens, sprites e animações** |
| `src/stages/`, `data/stages/`, `assets/stages/` | **Frente 2 — Cenários e mapas (fases)** |
| `src/ui/`, `src/meta/` (save, loja, desbloqueios), `data/ui/`, `data/desafios.json`, `assets/ui/` | **Frente 3 — Interface, menus, HUD e progressão** |
| `assets/audio/` | quem precisar (combinar nomes) |
| `legacy/` | código antigo (Phaser monolítico + motor próprio). Só consulta; não editar nem carregar. |
| `referencias/` | imagens de referência antigas (o `naruto_classico_sul_256.png` está corrompido) |
| `tools/` | repositórios de ferramentas clonados (pixellab-pip, pixelfx, gizpix, gizvfx, pixel-cutscene, spritecast, phaserjs-oakwoods) e `tools/testes/` |

Cada frente registra o andamento no próprio arquivo, **não** aqui (evita conflito entre chats):
`docs/ESTADO_PERSONAGENS.md`, `docs/ESTADO_CENARIOS.md`, `docs/ESTADO_INTERFACE.md`.

## 4. Como o código conversa (resumo; detalhes em docs/CONTRATOS.md)

- **Dados guiam tudo.** Personagem = `data/characters/<id>.json` (pode `herda` de `_modelos/genin.json` ou `inimigo_comum.json`);
  fase = `data/stages/<id>.json` listada em `data/stages/index.json`. O `BootScene` carrega imagens declaradas nesses JSON:
  **para acrescentar conteúdo não é preciso mexer no núcleo.**
- **Interface nunca lê o combate direto:** o HUD escuta o `EventBus` (`src/core/EventBus.js`, lista `EV`).
- Coordenadas 2.5D: `x` horizontal, `y` profundidade no chão (faixa `chao.yMin..yMax` da fase), `z` altura do pulo.
- Tempos de golpe em **quadros de 60 Hz** (`inicio`, `ativo`, `recuperacao`).
- Resolução interna **640×360**, `pixelArt: true`, ampliada para a janela.

## 5. Padrões de arte

- **Personagens (decidido pelo usuário em 2026-12-02, após o teste na tela 640×360):** boneco com **~92 px de altura**
  (adulto ~100 px), gerado no PixelLab num quadro de **128×128** (o boneco não pode ocupar o quadro inteiro: precisa de folga
  para chutes), **olhando para a direita** (o jogo espelha). 123 e 154 px foram recusados (lotam a tela).
- **Origem da arte de personagem: imagem de referência (Gemini ou ChatGPT) → PixelLab.** A frente escreve o prompt (ver
  `docs/prompts_gemini_personagens.md`), a imagem é gerada no Gemini ou no ChatGPT, e só então ela vira pixel art e animação no PixelLab,
  usando a imagem como referência. **Nunca criar personagem do zero por texto no PixelLab** (sai fora do anime). Vale para inimigos e chefes.
  *(2026-12-03, decisão do usuário: "personagem novo pode nascer no GPT também, agora que automatizado".)*
- **Automação dos geradores (2026-12-03, vale para as três frentes):** o ChatGPT do usuário está logado no navegador embutido do app; a frente
  pode gerar a imagem sozinha (cola o prompt, espera o `<img>` de 1536×1024) e gravá-la no projeto **sem a janela "salvar como"**: deixe rodando
  `python tools/fx/receptor_imagens.py` (127.0.0.1:8097) e, na aba do gerador, use `tools/fx/enviar_ao_receptor.js` → `ncEnviarImagem({ nome, pasta })`
  (`pasta`: `personagens`, `cenarios` ou `interface` → `efeitos personagens/`, `efeitos cenarios/`, `efeitos interface/`). O download dessas imagens
  está liberado pelo usuário sem perguntar a cada arquivo. O Gemini também abre logado ali, mas só usar se o usuário pedir.
- Uma tira PNG por animação:
  `assets/characters/<id>/<animacao>.png` + retrato `assets/characters/<id>/retrato.png`.
- Nomes das animações (os estados do código): `parado, andar, correr, pulo, ataque1, ataque2, ataque3, corrida_ataque, aereo,
  jutsu, especial, defesa, dano, caido, levantando, ko` (+ `vitoria` opcional).
- **PixelLab:** vista lateral (`view="side"`), referência frontal limpa em fundo magenta `#FF00FF`, máximo 256×256 na referência
  do `create_character`; animar com templates (`fight-stance-idle-8-frames`, `walking-*`, `running-6-frames`, `lead-jab`,
  `cross-punch`, `roundhouse-kick`, `flying-kick`, `taking-punch`, `falling-back-death`, `getting-up`, `jumping-1`...) e, para
  jutsus, animação por texto. Consultar `search_help(tool=...)` (grátis) antes de ferramenta nova. Saldo: `get_balance`.
  Agrupar tudo no projeto/pasta "Naruto Chronicles" do PixelLab (`add_to_project`).
- **Naruto clássico:** jaqueta laranja com **mangas TOTALMENTE laranjas**; azul só na bandana, faixa da cintura, bolsa da coxa
  e sandálias. **Sakura clássica:** vestido vermelho sem manga com barra branca, short verde, sem botas. Sasuke clássico: camisa azul
  de gola alta com o leque Uchiha nas costas, bermuda branca. Iruka: colete verde de chūnin, cicatriz no nariz, rabo de cavalo.
- **Cenários:** camadas PNG para parallax (fundo distante, meio, chão, frente), alturas até 360 px, o chão pintado precisa
  bater com a faixa andável `chao.yMin..yMax` da fase.
- **Interface:** sem caixas retas "de RPG antigo"; formas inclinadas, laranja/preto/azul de Konoha. Fonte pixel própria (PixelLab `create_font`).
- Toda arte nova passa pelo revisor da frente antes de entrar no jogo.

## 6. Agentes e skills

- **Agentes (Sonnet)** em `.claude/agents/`, prefixados pela frente: `personagens-*`, `cenarios-*`, `interface-*`, e os gerais
  `testador-jogo` e `pesquisador-naruto`. Use-os para trabalho em paralelo e revisão.
- **Skills do projeto** em `.claude/skills/`: `pixellab-pip` (rotas do PixelLab), `pixelfx` e `gizvfx` (efeitos de jutsu em código),
  `phaser-gamedev`, `phaser-core`, `phaser-arcade-physics`, `playwright-testing`, `game-feel`, `game-ui-ux`, `game-ui-design`, `game-ui-frontend`, `pixel-art`, `input-systems`,
  `level-design`, `camera-systems`, `save-systems`, `audio-design`, `game-ai`, `create-game-assets`, `performance-optimization`,
  `game-docs`, `prototype-fast`.
- `tools/spritecast` exige chave da OpenAI: não usar sem o usuário pedir. `tools/pixel-cutscene` fica para o modo história.

## 7. Regras

- Ler o JSON / código antes de editar; manter os formatos de docs/CONTRATOS.md.
- Não apagar arte gerada: versões antigas vão para `_antigo/` dentro da pasta do personagem/fase.
- Gastos no PixelLab: avisar a estimativa antes de lotes grandes (mais de ~30 gerações).
- Nunca gravar a chave do PixelLab em arquivo do projeto.

## 8. Referência: NTSD

NTSD (Little Fighter 2): controles Ataque / Pulo / Defesa + sequências (ex.: Defesa→Frente+Ataque), barra de chakra (MP),
"Stage Mode" com ondas, modo Versus de até 8 lutadores. ModDB: https://www.moddb.com/mods/ntsd-naruto-the-setting-dawn ·
Community Edition: https://www.moddb.com/mods/naruto-the-setting-dawn-community-edition . Há um instalador `ntsdCE_setup` em
`Downloads` (não extraído); usar só como referência de jogabilidade, nunca copiar sprites.

## 9. Direitos autorais

Naruto © Masashi Kishimoto / Shueisha / Pierrot / Bandai Namco. Projeto de fã gratuito: não vender, não monetizar,
retirar do ar se os detentores pedirem. Se um dia houver intenção comercial, trocar por personagens e universo originais.
