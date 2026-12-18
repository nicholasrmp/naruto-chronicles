# Estado — Frente INTERFACE

Registro do andamento desta frente (o mais recente em cima). Formato: data, o que foi feito, o que foi conferido, o que falta.

## 2026-12-13 — online, etapa 4 (parte local): joga entre computadores da mesma rede
- `src/meta/Rede.js`: ligação direta (WebRTC) com servidor de salas; `tools/salas_local.py` no servidor de desenvolvimento; `servidor/` (Cloudflare) escrito e não publicado.
- Atraso pela demora medida, carimbo de versão (`src/meta/Versao.js`), telas mostram o endereço da rede local.
- Testado com 2 abas neste PC (uma pelo endereço da rede local). Não testado: dois computadores, internet.

## 2026-12-13 — online, etapas 2 e 3: duas abas jogam a mesma partida
- `src/meta/Sala.js` deixou de ser simulada: sala de verdade entre janelas do mesmo navegador (`src/meta/Rede.js`); saíram os jogadores de teste.
- `src/core/Lockstep.js` (núcleo, novo): troca de botões, ficha da partida, conferência de estado, relógio para janela escondida. Uma linha em `Lutador.js` e duas em `Modos.js` (skin e formas vêm da ficha). `tools/servidor_dev.py` passou a aceitar a porta da variável `PORT`.
- Telas: avisos "PAUSOU", "ESPERANDO", "O ANFITRIÃO SAIU"; "procurando a sala" e "sala não encontrada".
- Testado com 2 abas (detalhes em `docs/PLANO_ONLINE.md`, seção 7). Não testado: pessoas jogando em duas janelas, controle físico, outro computador.

## 2026-12-12 — online, etapa 1: a luta se repete igual
- `src/core/Sincronia.js` (núcleo, novo) + `main.js`: passo fixo, sorteio com semente e tweens no passo, só com `registry.semente`. A sala manda a semente; a HUD não gasta o sorteio da luta.
- `tools/testes/repetir.js`: 10 fases, 13 lutas de chefe com formas e secretos, uma troca de parte: idênticas. Sem o modo, divergem no 8º passo. Jogo solo conferido (não muda), sem erros no console.
- Falta: skin e formas liberadas na ficha da partida, pausa, rede. Não testado: outro navegador ou computador, controle físico.

## 2026-12-12 — online, etapa 0: teste de repetição
- `tools/testes/repetir.js` roda a mesma luta duas vezes e acha a primeira diferença. Com tweens no passo da luta, 10 fases iguais (só no teste; o jogo não foi mudado). Detalhes e limites em `docs/PLANO_ONLINE.md`, seção 7.

## 2026-12-12 — telas do multiplayer (prévia sem rede)
- Menu: `MULTIPLAYER` (prévia) no lugar de `VERSUS — em breve`. Criar sala, entrar com código (digitado) e apelido.
- Sala de espera: só o próprio cursor na grade; 4 vagas com ninja e "pronto"; o anfitrião escolhe a missão e começa. Ninja repetido permitido.
- Depois da fase (e ao sair pela pausa) volta à sala. Em sala a pausa não tem RECOMEÇAR.
- Testado no navegador com os jogadores de teste (criar, ficar pronto, começar, derrota, voltar, sair, digitar o código), sem erros no console. Não testado: controle físico. Os jogadores de teste ficam parados na fase.

## 2026-12-12 — online pelo navegador: HUD só do próprio jogador
- Decisão do usuário: o multiplayer será online. Com `registry.jogadorLocal` a HUD mostra só o painel dele (grande), sem combo/dicas dos outros.
- Testado no navegador com 4 jogadores simulados e jogadorLocal = 2: um painel só (3P), sem erros no console. A rede, as salas e as telas de sala ainda não existem.

## 2026-12-12 — seleção de ninja no co-op: linha de situação encurtada
- A linha com "quem está escolhendo" passava por baixo dos cartões; virou "PRONTOS n/total" + "START ou NUM 1: entrar".
- Conferido no navegador com 4 jogadores (simulados), sem erros no console.

## 2026-12-12 — HUD enxuta no co-op (escolha do usuário: "topo enxuto")
- Com 2 a 4 jogadores: só rosto pequeno, marca 1P–4P, vida e chakra. Sem nome, sem "MAX" e sem faixas com texto: forma/secreto viram um risco de tempo sob o chakra; status continuam como ícones pequenos. Barra de chefe subiu para y=66.
- Com 1 jogador nada muda (a faixa do secreto continua com o nome).
- **Conferido no navegador** (eventos emitidos à mão): 4 jogadores com secretos, status, vida baixa, onda, chefe e fala; 1 jogador; console sem erros. Não testado com controles físicos.

## 2026-12-12 — faixa de forma/secreto com nome longo
- HUD: a faixa embaixo do painel alarga para o nome (até 300 px com 1 jogador); no co-op, que é estreito, quebra em 2 linhas. Não corta mais o nome.
- **Conferido no navegador** (evento emitido à mão, nome de 31 letras): 1 jogador em uma linha, 4 jogadores em duas, console sem erros. O cartão de abertura da missão ainda cobre a faixa nos primeiros segundos.

## 2026-12-12 — novo jogável em dupla (pedido da Frente 1)
- Desafio `irmaos_demonio_dupla` ("Correntes Gêmeas": Estrada para as Ondas sem levar dano) em `data/desafios.json`; libera `irmaos_nevoa`. A dica em `data/roster.json` passou a usar o nome certo da fase.
- Seleção: descrição longa agora é cortada em 2 linhas (passava por cima das barras de atributo).
- **Conferido no navegador:** cartão trancado e liberado com nome único e retrato da dupla, HUD com um painel e uma barra de vida, desafio na lista, console sem erros. Ganhar o desafio jogando não foi testado.

## 2026-12-12 — fotos de frente na seleção de ninja
- `tools/ui/recortar_retratos.py` recorta o busto das imagens que já existem no projeto (folhas de referência de `efeitos personagens/`, `vista_frente.png`), sem gerar arte nova.
- 8 ninjas com foto de frente nova; 3 sem arte de frente (slots 7 a 9) usam recorte de lado do `parado.png`: trocar quando houver imagem de frente.
- Retratos antigos em `assets/characters/<id>/_antigo/retrato_perfil.png`. Campo `"retrato"` acrescentado a 4 fichas em `data/characters/` (pasta da Frente 1).
- Conferido no navegador: seleção com tudo liberado e HUD com 4 jogadores, console sem erros.

## 2026-12-11 — co-op local até 4 jogadores (lado da interface)
- Seleção com um cursor por jogador (START / NUM 1 para entrar), sem ninja repetido; `src/ui/jogadores.js` (registro `'jogadores'`); menus ouvem todos os controles.
- HUD compacto de 2 a 4 painéis, barras de chefe e selo de onda abaixo deles; pausa, resultado (bustos) e desafios com todos. Selo "ONDA" vazio antes da 1ª onda corrigido.
- **Conferido no navegador:** 4 jogadores simulados (entrada, trava de ninja repetido, fase, HUD com chefe/formas/status/caído, pausa, resultado), 1 jogador igual a antes, console sem erros. **Não testado com controles físicos.**
- **Fechado em seguida:** Frente 4 (cada jogador no próprio aparelho) e Frente 2 (caído volta com 30%, vida dos inimigos ×1/1,3/1,6/1,9). Conferido aqui: 4 jogadores na fase, D move só o 1P e a seta só o 2P, console limpo. **Falta testar com controles físicos.**

## 2026-12-05 — Lote 12 da Frente 4 (Sasuke)
- **Skins (roupas):** chip "R  ROUPA: …" na seleção de ninja (só aparece se a ficha tem `skins`); tecla R / Y troca; escolha no save (`Save.skinDe/definirSkin`, campo `skins`). Testado com dados de teste; falta a Frente 4 ler o save ao montar o Lutador e a ficha do Sasuke trazer o campo `skins`.
- **Chefe que foge:** `fase:chefeFugiu {id}` esvazia a barra do chefe e põe o carimbo "FUGIU!" (no lugar de "DERROTADO!"); numa dupla, o carimbo sai quando todos os membros saíram. Testado com evento simulado, console limpo.
- **HUD:** status `amarrado` com ícone "A" (cinza-aço); evento `lutador:contra` mostra "CONTRA!" abaixo da placa do jogador (só equipe jogador). Sharingan, Selo Amaldiçoado e Predição Absoluta chegam pelo `lutador:forma` de sempre, sem mudança.
- **Golpes do Naruto 4.1:** a lista já lê os nomes novos dos 8 slots (Cima K aparece "?????" porque o Sapo está `secreto: true` no JSON).
- **Conferido:** eventos simulados no navegador (ícones A e V2, "CONTRA!"), console sem erros.

## 2026-12-04 — plano v0.2, 2ª entrega (formato da Frente 4: tecla O, modos, status)
- **golpes.js:** `{chakra}` (O / RT, com reserva até o núcleo ter a tecla); 8 slots na ordem do design; linha "Recuperar chakra" no lugar da carga e da Kyūbi (saíram); coluna de recarga;
  `listaModos()` + janela com abas GOLPES / MODOS (amplificações, formas, secretos; segredo = "?????"); Controles → Defesa ganhou "Recuperar chakra" e "Amplificar, forma".
- **HUD:** faixas de forma/amplificação/secreto ativos com segundos e barra, e até 5 ícones de status (letra + cor + barra) abaixo da placa do jogador; contam sozinhos e param na pausa.
- **Pausa:** o painel COMANDOS mostra a tecla de chakra (O / RT).
- **Conferido:** golpes do Naruto (slots + "Recuperar chakra: O"), aba MODOS com dados de teste, faixas e ícones com eventos simulados, `simular(60)`, console sem erros.
- **Falta:** `cooldown` nos golpes e os modos do Naruto aparecem quando a Frente 4 fechar os lotes (a lista lê do JSON); `lutador:recarga` e `lutador:comando` não usados; status de inimigo no HUD (futuro).

## 2026-12-04 — plano v0.2, 1ª entrega da Frente 3
- **Feito:** (a) HUD com **várias barras de chefe** empilhadas (Equipe do Som = 3) e **barra única de dupla** (`grupo`/`nomeGrupo` no `fase:chefe`); a fala desce abaixo delas.
  (b) Seleção com as **25 vagas** do design: quem não tem ficha vira "EM BREVE" (`src/ui/elenco.js`, some sozinho quando entra no `roster.json`); 2 páginas.
  (c) `GDD.md` em v0.2 (aponta para DESIGN_v0.2 e PLANO_v0.2; tecla O e 7 slots); `CONTRATOS.md` (§7) e comentário do `EventBus.js` atualizados.
  (d) **Liberação dos novos ninjas** e recompensas da Floresta da Morte em `ECONOMIA.md`: **aprovada pelo usuário em 2026-12-04**; liga-se quando cada ficha existir.
- **Conferido:** seleção página 2 ("EM BREVE", aviso ao escolher); 3 barras + dupla (soma das vidas, DERROTADO! por barra); missão `floresta_konoha_noite` inteira pelo robô (Mizuki → barra → vitória); console sem erros.
- **Esperando a Frente 4:** tecla O, 7 slots e aba de amplificações/formas/secretos nos Controles e na lista de golpes (lendo do JSON); tempo de forma e ícones de status no HUD
  (proposta de eventos `lutador:forma` / `lutador:status` em CONTRATOS §7). Nada disso foi ligado para não adivinhar o formato.

## 2026-12-03 — movimentos do NTSD na lista de golpes
- `golpes.js`: lê o campo `"comando"` do golpe (`formatarComando`, `{ataque}` etc. → tecla/botão, direções → setas). Bote, Giro baixo,
  Soco no ar e Giro no ar aparecem para todo ninja do jogador (padrão do combate); Henge: Distração e Kuchiyose ("?????") vieram sozinhos.
- Controles: aba nova COMBOS E AR (Combo, Bote, Giro baixo, Investida, Voadora, Soco no ar, Giro no ar); BÁSICO ficou com movimento, pulo, jutsu e especial. 5 abas.
- Janela de golpes: espaçamento se ajusta (17 → 12 px) e pagina acima de 17 linhas (◀▶ / LB/RB); rodapé numa linha só.
- Conferido: Naruto com 17 linhas legíveis na luta, Sakura com 11, aba nova, console sem erros.

## 2026-12-03 — Controles em abas e lista de golpes por ninja (com segredos)
- `src/ui/golpes.js`: `listaGolpes(scene, id)` (do JSON + SEQUENCIAS; só o que o ninja tem), `comandosGerais()` (abas) e `mostrarGolpes()` (janela).
- Opções → Controles em 4 abas (Básico, Defesa, Agarrar e itens, Menus), ◀▶ / LB/RB / Q/E trocam de aba.
- Pausa: item GOLPES (lista do ninja em luta); painel COMANDOS sem a Kyuubi. Seleção: L / (X) = ver golpes (bloqueado não revela nada).
- Segredos (pedido do usuário): golpe com `secreto`/`transformacao` e a Kyuubi (`carga.kyuubi`) aparecem como "?????" no nome e no comando.
- Conferido: Naruto (11 golpes + Kyuubi "?????", pegou sozinho o "Kuchiyose: Sapo" novo), Sasuke, abas, Pausa → GOLPES pelo teclado.

## 2026-12-02 — seleção de ninja em páginas
- Até 10 ninjas: igual antes (5×2, cartas 62×92). De 11 em diante: 3 linhas (cartas 62×58), 15 por página.
- Trocar de página: Q/E ou PgUp/PgDn, LB/RB no controle (ações `paginaAnt`/`paginaProx` em controle.js), ou ◀▶ além da borda da grade
  (mantém a linha). Indicador "◀ n/N ▶" no canto e "Q/E página" no rodapé só quando há mais de uma página.
- Conferido com o elenco real (10: sem indicador, sem mudança) e com 22 simulados no cache do navegador (2 páginas, 3 linhas cabem acima da dica).

## 2026-12-02 — "Carregar chakra" (Frente 1) nas telas de comandos
- "Recuperar no ar" (Pulo caindo, todos os ninjas) entrou em Controles e na Pausa. Conferido no navegador.
- Atualizado (estilo NTSD): carregar liga com Defesa→Pulo→Ataque e segue sozinho; "parar" = Ataque ou Defesa; "Kyuubi *" = Pulo na carga
  (só o Naruto, nota na coluna da direita). Pausa ganhou a linha "Kyuubi". Conferido no navegador.
- Opções → Controles: comandos de `SEQUENCIAS` com nome próprio ("Carregar chakra … segurar" para `acao: 'carregar'`, "Golpe sequência" para golpes);
  colunas alargadas. Pausa: linha "Chakra" (I K J / RB ○ ✕). Conferido no navegador.

## 2026-12-02 — controle na luta (Frente 1) refletido na interface
- A Frente 1 ligou o gamepad na luta (`BOTOES_CONTROLE` em src/combat/ControleJogador.js: A ataque, B pulo, X jutsu, Y especial, LB/RB/LT/RT defesa).
- `controle.js`: `nomeBotao(i)` dá o nome do botão conforme o controle conectado (Xbox (A)/LB, PlayStation ✕/L1, Nintendo (B)/L).
- Opções → Controles: tabela da luta com colunas TECLADO e CONTROLE (a partir de `BOTOES_CONTROLE` e `SEQUENCIAS`); menus com o nome do botão certo.
- Pausa: o painel COMANDOS mostra teclado ou controle conforme o último dispositivo usado.
- Conferido com DualSense simulado (Controles e Pausa via START). Xbox/Nintendo só pelo código.

## 2026-12-02 — tela de Controles, papel rasgado e revisão completa
- **Opções → CONTROLES:** pergaminho com os comandos de luta (lidos de `CONTROLES.p1` e das `SEQUENCIAS` ativas do combate — só leitura de
  configuração, não de estado) e dos menus em teclado e controle; avisa que na luta, por enquanto, só o teclado funciona.
- **Papel rasgado** (`papel()` / `etiqueta()` em ui.js): bordas de cima e de baixo serrilhadas, fibras e só um fio nas laterais, no lugar das caixas
  com contorno preto. Usado em Opções, Menu, Resultado, Missões (detalhe), seleção (dica), Loja, Desafios, Pausa e no diálogo SIM/NÃO (pergaminho com rolos).
- **Revisão completa (interface-revisor): APROVADO COM RESSALVAS**, nada bloqueando. Corrigido depois:
  selo da onda não encosta mais na placa com margem; falas em negrito; combo mais baixo (não colide com fala/cartão); Pausa com papel rasgado,
  espiral pequena fora dos comandos, "COMANDOS · teclado" e dica "Opções → Controles"; faixa "DESAFIO CUMPRIDO!" em pincelada; rodapé com espaço
  depois do glifo e setas também no controle (✚ servia para os dois sentidos); ajuda das Opções mais escura; descrição de Opções no menu atualizada.
- **Achado do caminho:** `node --check` não acusa erro de sintaxe nestes módulos (uma quebra de linha dentro de string passou). Verificar importando:
  script `checar.mjs` (importa cada módulo e ignora só erros de ambiente como "Phaser is not defined").
- **Fica em aberto:** luta sem gamepad (decisão de produto, Frente 1 — `ControleJogador` só lê teclado); 2 jogadores no HUD; derrota e apagar progresso
  não refeitos nesta revisão; números de dano/nomes flutuantes pequenos (Frente 1/2).

## 2026-12-02 — Resultado mostra segredos e quedas (Frente 2)
- "Inimigos 31 (4 na queda)" quando `estatisticas.quedas` > 0; linha "Segredos n/total" (total = objetos `secreto` do JSON da fase, topo + partes),
  com ★ dourada quando acha todos. Espaçamento das linhas se ajusta (até 7 linhas) e a faixa do TOTAL desceu 4 px (encostava na 4ª linha de Ryō).
- Conferido com a ponte_naruto (1 segredo) com e sem segredo/quedas; save do navegador restaurado depois do teste.

## 2026-12-02 — servidor de desenvolvimento sem cache (aprovado pelo usuário)
- `tools/servidor_dev.py`: como o `http.server`, mas com `Cache-Control: no-store` e tipo certo para .js/.mjs/.json/.mp3.
  `.claude/launch.json` (`jogo` 8090 e `jogo-cenarios` 8093) e CLAUDE.md §2 apontam para ele.
- Os dois `http.server` antigos na 8090 foram encerrados e o novo subiu na 8090. Conferido: arquivo alterado chega novo sem forçar recarga.
  O da 8093 (Frente 2) não foi derrubado: pega o novo no próximo reinício.
- As Frentes 1 e 2 confirmaram que combate e fases já respeitam tremorTela / reduzirMovimento / volumes.

## 2026-12-02 — música dos menus e pedido das Opções às outras frentes
- Tema do menu gerado no PixelLab (`create_music`, 10 gerações; o usuário escolheu a versão 1) + `make_music_loop` (4 gerações):
  `assets/ui/musica/tema_menu.mp3`, intro de 38,2 s e laço 38,243–116,918 s (marcadores do Phaser). Origem em `assets/ui/musica/ORIGEM.md`.
- `ui.js`: `tocarMusica` / `pararMusica` / `atualizarVolumeMusica`. `fundo()` toca o tema (título, menus, resultado; continua sem recomeçar entre telas);
  o Hud para a música ao começar a luta; Opções → Música muda o volume na hora; espera o navegador liberar o áudio.
- Conferido: toca no título, segue no menu sem reiniciar, volume muda nas Opções, para na fase, salto do loop funciona. Console sem erros novos.
- Pedido enviado às Frentes 1 e 2 (aprovado pelo usuário): respeitar `tremorTela`, `reduzirMovimento`, `volumeEfeitos`/`volumeMusica` no combate e nas fases.

## 2026-12-02 — retrato do HUD: janela inclinada no lugar do círculo
- O medalhão redondo (selo + anel escalados em 0,72/0,68, com textura de carimbo e máscara circular) ficava serrilhado e sujo; o usuário reprovou.
- Agora: janela em paralelogramo desenhada com linhas retas (contorno preto, faixa laranja, fundo em dois tons), rosto recortado no mesmo formato,
  etiqueta "1P" reta no canto. Dano = brilho branco rápido na janela; vida < 25% = janela pulsa em vermelho. Nome e barras foram para x+70.
- Conferido no Campo de Treinamento (dano e vida baixa), console sem erros novos.

## 2026-12-02 — HUD e pausa nas fases em partes (Frente 2)
- Cartão de abertura reconhece "Nome — Parte (n/N)": mostra o nome da missão (do JSON do topo) e embaixo "Parte · n/N"; reaparece a cada parte.
- Pausa → RECOMEÇAR volta ao começo da missão inteira (passa só faseId/personagens; ignora parte/herdado).
- Conferido na ponte_naruto (5 partes). Avisado à Frente 2: o título do evento vem com o nome da parte no lugar do nome da missão.

## 2026-12-02 — placa do jogador no HUD refeita
- Antes: retângulo creme com disco de 42 px (rosto minúsculo), barras finas e chapadas, nome vermelho pequeno, espaço vazio.
- Agora: placa de pincelada de tinta (sem caixa); medalhão de ~60 px com o rosto em close (retrato recortado por máscara redonda);
  selo vermelho "1P"; nome creme em negrito; vida com 12 px, moldura, brilho/sombra, marcas a cada 10% e dano fantasma creme;
  vida baixa (<25%) pisca e o medalhão pulsa; chakra em gomos (3–6, ≈ um por jutsu de 30) que acendem inteiros + "MAX" quando cheio.
- Conferido em fase escura (floresta) e clara (campo), com dano, vida baixa e chakra cheio. Na fase escura a pincelada some no fundo,
  mas moldura, nome e barras continuam legíveis.

## 2026-12-02 — miniaturas das fases e pedido de retratos
- Missões: a miniatura do cartão agora é montada das camadas da própria fase (`<fase>:camada<i>`, sem a camada "frente"):
  recorte de 376×224 da tela de jogo a partir de y=124, reduzido com suavização para 94×56. Ordem de preferência:
  `<id>:miniatura` (se a Frente 2 declarar) → camadas → desenho provisório com as cores da fase. Conferido: 5 fases com arte já mostram a miniatura real.
- Pedido enviado à Frente 1 (retratos em `assets/characters/<id>/retrato.png`, busto quadrado 96 ou 128 px, transparente, olhando para a direita,
  contorno de 1 px; prioridade: iniciais → loja → desafios). A interface já usa sozinha quando existir.
- Primeiro retrato entregue (Naruto, 128×128). `retrato()` agora: escala inteira quando cabe (nítido); quando precisa reduzir (HUD, grade, desafios),
  gera uma vez uma cópia suavizada `<id>:retrato@LxA`. A mancha da seleção acompanha o tamanho do retrato. Conferido na seleção e no HUD.

## 2026-12-02 — revisão com as skills game-ui-design / game-ui-frontend
- Skills baixadas para `.claude/skills/`: `game-ui-design`, `pixel-art` (omer-metin, Apache-2.0) e `game-ui-frontend` (openai/plugins, sem licença declarada: só uso local).
- **Achados e correções:**
  - Movimento sem opção de reduzir → nova opção **REDUZIR MOVIMENTO** (padrão = `prefers-reduced-motion` do sistema): transições viram esmaecer,
    sem espiral girando, folhas, selo balançando, setas pulsando, deslizes do HUD/pausa/resultado.
  - Sem margem segura para TV → nova opção **MARGEM DA TELA** (0–10%): empurra as peças do HUD para dentro em pixels inteiros
    (zoom fracionário foi testado e estragava a fonte pixel).
  - Nome dos botões só no padrão Xbox → detecta o controle pelo id: PlayStation ✕ ○ □, Nintendo (B)(A)(Y), Xbox (A)(B)(X). Glifos ✕ ○ □ △ na fonte.
  - Cartão de abertura grande no meio da cena jogável → faixa fina no terço de cima, no máximo 1,6 s; a fala desce se coincidir com ele.
  - Chakra cheio só pela cor → texto "MAX" ao lado da barra.
- **Já passava:** HUD fora do centro/chão (~10% da tela), contorno no texto do HUD, ordem aceitar|cancelar, NÃO pré-selecionado, confirmação dupla
  para apagar, caminho de volta em toda tela, rodapé com as teclas, ✔/× além da cor, tamanho de fonte (≈21 px de maiúscula em 1080p).
- **Conferido no navegador:** Opções novas, HUD com margem 6% nítido, rodapé com controle DualSense simulado, console sem erros novos.
- **Fica para depois:** opção de tamanho do texto, modo daltônico, barra de vida sem números (padrão do gênero).

## 2026-12-02 — interface nova "Pergaminho e Tinta" (direção A, escolhida pelo usuário)
- **Direção:** mockups das 2 propostas em `assets/ui/mockups/` (A = Pergaminho e Tinta, B = Chakra Explosivo; `comparativo.png`). Usuário escolheu A.
- **Fonte pixel própria** com todos os acentos do pt-BR (+ ō/ū de Ryō/chūnin, ▶ ★ ✔ ✚ ©): `assets/ui/fontes/gerar_fontes.py` gera 4 BMFonts:
  `pixel`, `pixel_borda` (contorno), `pixel_negrito` (títulos), `pixel_forte` (negrito sem contorno; `texto()` troca sozinho quando a cor é escura).
  O PixelLab `create_font` foi descartado: só gera ASCII (sem acentos e sem espaço).
- **Arte da interface** (código, sem créditos do PixelLab): `assets/ui/gerar_arte_ui.py` → papel, logotipo, pinceladas, selos, mancha de tinta, espiral da Folha,
  cortina de transição, kunai, moeda, pergaminho. **Sons** sintetizados: `assets/ui/sons/gerar_sons.py` (mover, confirmar, voltar, erro, carimbo, moeda, vai).
- **Código:** `src/ui/ui.js` (kit visual: texto, pincel, paralelogramo, etiqueta, selo, mostrador de Ryō, rodapé, retrato/busto provisório, menus, diálogo SIM/NÃO,
  aviso, tremer), `src/ui/controle.js` (teclado + gamepad pela Gamepad API, pilha de manipuladores, rodapé troca J/K ↔ (A)/(B), cortina de tinta entre telas).
- **Telas refeitas:** Título (logo carimbado, folhas caindo), Menu (lista em escada + pergaminho de progresso + próximo objetivo), Seleção de ninja (retrato grande,
  grade de cartões inclinados, bloqueados em silhueta com dica e progresso do desafio; bloqueado de loja → J abre a loja), Missões (cartões com miniatura,
  selo do melhor rank, rolagem horizontal p/ 10 fases, painel com chefe/recompensa/tempo par/recordes), Loja (etiquetas + vitrine + compra com confirmação e carimbo),
  Desafios (tiras com selo ✔, dica, barra de progresso, recompensa), **Opções (nova)** (música, efeitos, tremor da tela, tela cheia, apagar progresso com 2 confirmações),
  Pausa (pergaminho + comandos; continuar / recomeçar / sair com confirmação; START do controle também pausa), Resultado animado (estatísticas com ✔/×,
  rank carimbado, Ryō somando com bônus/coletado/desafios, desafios cumpridos, novo recorde; confirmar pula a animação; próxima missão / repetir / missões).
- **HUD:** placa de pergaminho com retrato no disco laranja, vida com dano fantasma, chakra com marcas de 30, selo da onda, combo (cor muda em 10/20),
  VAI ▶ em pincelada, barra de chefe no alto à direita, "DERROTADO!", falas no alto, cartão de abertura da missão, "MISSÃO CUMPRIDA/FRACASSADA".
  Tudo fora da faixa do chão (revisor apontou que barra de chefe/falas embaixo cobriam os lutadores).
- **Núcleo (pequeno, registrado em CONTRATOS §4/§6/§7):** BootScene lê `"fontes"` no pacote de assets; main.js registra `OptionsScene`.
- `estatisticas.ryoColetado` (Frente 2) entra no Ryō da vitória. Tremores da interface respeitam `Save.opcoes.tremorTela`.
- **Conferido:** todas as telas no navegador (1280×720 e 800×600), navegação por teclado ida e volta, controle simulado (direcional, analógico, A, B, START
  pausando/retomando, recomeçar), compra na loja, missão jogada pelo robô até o Resultado (vitória) e derrota forçada, eventos de chefe/fala/combo, console sem erros.
- **Revisão (interface-revisor):** APROVADO COM RESSALVAS. Corrigidos: HUD cobrindo o chão, "DERROTADO" ilegível, rótulo "MISSÃO", selo da onda pequeno,
  setas das Opções, "???" sem contraste.
- **Falta / ressalvas abertas:** diálogo de confirmação e tabelas (Opções/Resultado/Desafios) ainda com bordas bem retas; texto do botão do diálogo varia
  (COMPRAR/SIM); retratos reais (Frente 1) e miniaturas das fases (Frente 2); música (volumeMusica ainda sem uso); 2 jogadores no HUD não testado;
  combate/fase ainda chamam `cameras.main.shake` sem olhar `tremorTela` (avisado às outras frentes).

## 2026-12-02 — progressão: save v2, economia, desafios
- Save v2 com migração (`migrar`), cópia do save corrompido, opções (`Save.opcoes/definirOpcao`), `totais.partidas`. API nova em Desbloqueios (rank/Ryō detalhados, progresso de desafio, próximo objetivo).
- Economia modelada em docs/ECONOMIA.md: Kakashi 1.200, Zabuza 2.800; Gaara 150 inimigos; +6 desafios de Ryō; condições novas `danoMaximo`, `inimigosMinimo`.

## 2026-12-02 — ponto de partida
- Base do jogo em Phaser 3 criada (ver CLAUDE.md e docs/CONTRATOS.md). Tudo roda com placeholders (retângulos e cenário procedural).
- Testado com tools/testes/simular.js: Campo de Treinamento vencido (rank B), Floresta e Ponte jogáveis até o chefe.

## Desbloqueios por história e minijogos (2026-12-14, pedido do usuário)

- **Loja:** ninja só é vendido depois de vencida a missão do `requisito` (Kakashi: Campo; Zabuza: Lago; Haku: Ponte; Rock Lee:
  Floresta da Morte; Neji/Hinata/Kiba/Shino/Shikamaru/Chōji: Arena da Torre; Kankurō: Arena do Exame; Kabuto: Invasão;
  Gaara: Floresta da Perseguição; Kisame: `margem_rio`, fase que ainda não existe). Antes aparece trancado, com o aviso.
  A lista agora rola (antes só 6 apareciam). Zabuza 2800 e Haku 2400 Ryō (preços novos, a ajustar).
- **Secretos (sem dica):** Dosu (Torre sem dano), Zaku (combo 20 na Floresta da Morte), Kin (Floresta sem jutsu), Mizuki, Itachi.
- `haku_rank_s` e `zabuza_demonio` passaram a pagar 800 Ryō. Quem já tinha um ninja no save continua com ele.
- **Minijogos** (`data/ui/minijogos.json`, `src/ui/MinijogoScene.js`, `portaisMinijogo.js`): Tiro ao Alvo (Campo 1), Teste do
  Guizo (Campo 3), Subida na Árvore (Floresta da Morte 2), Equilíbrio na Água (Ponte 3, escondido: libera o Jiraiya).
  Pagam Ryō na primeira vitória e menos nas repetições. Desenhos próprios em código; arte do PixelLab ainda não feita.
- **Testado:** `tools/testes/jogo_teste.html` com o save travado, um robô jogando cada minijogo e teclas J/Esc reais; sem erros no
  console. **Não testado:** por uma pessoa jogando (a dificuldade pode precisar de ajuste) nem com controle físico.
- **Página inicial restaurada (14/12, a pedido do usuário):** `index.html` voltou ao original; o protótipo que o tinha substituído em 13/12 16:17 está em `index_prototipo_beat_and_up.html`.

## Contas com e-mail e senha (2026-12-18, pedido do usuário)

- Worker único `naruto-chronicles` (site + salas + contas, D1 para usuários/sessões/progressos). Senha com PBKDF2-SHA256, sal por conta e
  pimenta (segredo), limite por IP e trava por conta, cookie HttpOnly/SameSite=Strict. Decisões do usuário: jogar sem conta e criar depois
  levando o progresso; sem e-mail de confirmação nem recuperação de senha na 1ª versão; conflito: lado vazio cede, com progresso nos dois
  o jogador escolhe; D1 para guardar.
- Telas: item CONTA no menu principal (só com servidor de contas), `ContaScene` (entrar, criar, salvar agora, baixar cópia, sair, apagar,
  e a escolha do conflito) e formulário HTML por cima do jogo (`campoHtml.js`). A fonte pixel não tem `@`: o e-mail aparece com "arroba".
- **Testado no PC (wrangler dev, banco local):** 32 verificações da API (`tools/testes/contas_api.mjs`), criar conta e envio do progresso pela
  tela, entrar em "outro aparelho" com save vazio (traz o da conta), conflito com as duas escolhas, senha errada, apagar conta, recarregar logado, e o jogo no
  `servidor_dev.py` (sem CONTA no menu, sem erro).
- **Não testado:** Cloudflare de verdade (custo de CPU do PBKDF2 no plano gratuito, D1 remoto, cookie com HTTPS), dois computadores, controle
  físico nas telas de conta, celular.
- **Pendente:** publicar (espera o OK do usuário; comandos em `servidor/LEIAME.md`); depois apagar o Worker antigo `nc-salas`.
