# Plano v0.2 — design do ChatGPT + economia de limite (2026-12-04)

Fonte de design: [DESIGN_v0.2.md](DESIGN_v0.2.md), cópia do documento que o usuário montou no ChatGPT.
Nele, **D** é decisão do usuário, **P** é proposta (valores e mecânicas ajustáveis) e **V** é algo a conferir no código.
Este plano diz o que entra, quem faz e com qual modelo. Em caso de dúvida, vale o pedido atual do usuário.

---

## Parte A — Regras de gasto (valem para TODAS as frentes, a partir de agora)

O limite semanal acabou em dois dias. Pela leitura das sessões, o grosso do gasto veio de **processo**, não do modelo:
- 13 rodadas de juízes no Naruto, com 8 a 10 juízes de imagem em paralelo;
- sessões com contexto gigante, relidas a cada mensagem;
- relatórios a cada agente que terminava.

As regras abaixo cortam esse gasto sem baixar a régua (nota 8 em cada requisito).

### A1. Qual modelo para cada ação

| Modelo | Esforço | Use para | Não use para |
|---|---|---|---|
| **Haiku 5.5** | baixo/médio | inventário de arquivos e matriz design × código; rodar `simular.js`, testes e scripts de medição (gizpix, `checar_objetos.py`) e relatar números; conferir console; montar folhas de contato e GIFs por script; checar JSON contra o contrato; atualizar `ESTADO_*.md` e o changelog; organizar e renomear arquivos | julgar arte, decidir design, escrever código de combate |
| **Sonnet 5.5** | médio (alto para revisão) | implementar a partir de spec escrita (golpes, IA, eventos de fase, telas); integrar arte (recorte, âncora, JSON de animação); gerar imagens no ChatGPT ou PixelLab seguindo receita aprovada; montar o JSON da fase a partir da planta; revisor quadro a quadro (zoom 4× nos quadros novos); testador-jogo; pesquisador-naruto; escrever prompts | arquitetura nova, desempate de juízes |
| **Opus 5.5** | médio (alto para spec) | sessão principal das Frentes 1 e 4 (coordenar, decidir, integrar, falar com o usuário); escrever a **spec** de cada moveset, sistema e planta de fase; **juiz final** cego, 1 por entrega; bug que o Sonnet não resolveu em 2 tentativas | inventário, rodar testes, gerar imagens em lote |
| **Fable 5.2** | alto | só 3 casos: (1) arquitetura do sistema de comandos, amplificações, formas e secretos (uma vez, P1); (2) arquitetura do mapa vivo, com facções e eventos (uma vez, P2); (3) bug crítico em que o Opus falhou 2 vezes. Avise no chat antes de chamar | qualquer outra coisa |

Sessões principais:
- **Frente 1** (arte de personagens): Opus.
- **Frente 4** (combate, nova): Opus.
- **Frente 2** (cenários): Sonnet. Chame o agente `juiz-final` (Opus) na entrega de cada fase.
- **Frente 3** (interface): Sonnet.
- **Sessão de inimigos:** Sonnet.

Agentes novos em `.claude/agents/`:
- `auxiliar-medicoes` (Haiku): roda testes, robô, medições e console.
- `auxiliar-inventario` (Haiku): mapa de arquivos, matriz e documentos de estado.
- `juiz-final` (Opus): veredito cego final.
- `arquiteto-sistemas` (Fable): só os 3 casos acima.

Os agentes antigos (`*-revisor`, `*-pixellab`, `testador-jogo` etc.) continuam em Sonnet.

### A2. Processo que corta gasto sem baixar qualidade
1. **Medir antes de olhar.** Toda tira, objeto ou fase nova passa primeiro pelos scripts: gizpix, linha do pé, transparência, tamanho e console. Os scripts rodam sem LLM ou com o `auxiliar-medicoes`. Só vai para revisor o que passar.
2. **O usuário valida antes da rodada cara.** Mostre a página de validação ou o GIF ao usuário primeiro, que sai de graça e é o melhor juiz. Juízes só entram no que ele aprovou.
3. **Juízes:**
   - Rodada intermediária: 1 revisor Sonnet.
   - Rodada final: 2 juízes cegos Sonnet (esforço alto), e vale a nota mais baixa.
   - Desempate: `juiz-final` Opus, só se os dois divergirem em 2 pontos ou mais.
   - **Nunca mais de 2 juízes ao mesmo tempo no mesmo pacote.**
4. **No máximo 2 rodadas de retoque por pacote.** Se não chegou a 8 depois de 2 rodadas, pare e leve ao usuário com a comparação. Ele decide se aceita, muda a abordagem ou gasta mais.
5. **Imagens para revisor:** só as tiras ou quadros que mudaram, numa folha de contato. Zoom 4× apenas nos quadros novos (a regra da anatomia quadro a quadro continua).
6. **Teste completo do jogo uma vez por lote**, não a cada ajuste. No meio do lote, rode só o teste do personagem ou da fase mexida.
7. **Um relatório por marco.** Nada de mensagem a cada agente que termina. Se precisar esperar algo, espere a notificação; não fique consultando.
8. **Contexto curto.** Ao fechar um marco, registre o estado no `ESTADO_*.md` da frente e compacte a conversa (`/compact`). Se o contexto já estiver enorme, peça ao usuário para abrir uma sessão nova da frente a partir do `ESTADO`. Um contexto gigante encarece toda mensagem.
9. **Briefs curtos para subagentes:** apontar caminhos de arquivo, não colar conteúdo. O retorno pedido é de até 15 linhas, com números.
10. **PixelLab:** a regra de avisar antes de lotes grandes (mais de ~30 gerações) continua. Pacote acima de ~60 gerações precisa do OK do usuário no chat.

---

## Parte B — O que muda no jogo (análise do DESIGN_v0.2)

### B1. Já bate com o que temos
- Os 6 slots direcionais (D+Frente/Cima/Baixo + Ataque/Pulo) já existem em `SEQUENCIAS`.
- L = jutsu e U = especial já existem.
- Manto da Raposa (forma k1): transformação com golpes próprios e cauda à parte.
- Itens no chão (leve, pesado, arma) e quebráveis nas fases.
- Projéteis, clones e a invocação do sapo.

### B2. Novo ou diferente (vira trabalho)
1. **Tecla O = recuperar chakra.** Mudança no núcleo (`CONTROLES`). Substitui a carga D→Pulo→A, que pode continuar como atalho.
2. **I+O e sequências com I+O** ligam amplificações (mantêm os golpes), formas (trocam os golpes) e secretos. O parser tem de esperar a sequência mais longa antes de disparar a intermediária.
3. **Status:** veneno, paralisia, lentidão, congelamento, sono, molhado, queimadura (só em lutador) e bloqueio de chakra, cada um com imunidade. Chefes resistem a atordoamento, agarrão e morte instantânea.
4. **Elenco de 25 vagas e 35 conjuntos de golpes** (seção 4 do design).
   - Hoje no `roster`: Naruto, Sasuke, Sakura, Iruka, Kakashi, Lee, Gaara, Haku, Zabuza, Mizuki e Itachi.
   - Já têm arte, mas sem JSON: Hinata, Neji, Kiba, Shino, Chōji, Shikamaru, Kankurō, Orochimaru e Jiraiya.
   - Faltam do zero: Kabuto, Dosu, Zaku, Kin, e Gōzu e Meizu como dupla jogável.
   - Fora do elenco ou adiados: Ino, Tenten, Temari, Guy e Anko.
5. **Campanha:** fases 1 a 5 como estão. Depois vêm a **Floresta da Morte (Parte I)** e o **Exame Chūnin Parte II**, com exatamente 4 trechos:
   - arena da torre;
   - arena de Konoha;
   - invasão do Som;
   - floresta final contra o Gaara.

   Tanzaku e Vale do Fim saem do índice e ficam como futuro.
6. **Mapa vivo:** objetos interativos (tronco, pedra, caixa, colmeia, arbusto, galho, fio com selo explosivo, mochila, ninho), facções rivais que brigam entre si, fauna de ambiente e eventos com gatilho, limite e limpeza. **Sem fogo no cenário**: fogo de jutsu só fere lutadores.
7. **IA por tipo:** melee, atirador, flanqueador, tanque, defensor, invocador, armadilheiro, suporte, animal, elite e chefe. Um coordenador limita quantos atacam ao mesmo tempo.
8. **Chefes novos:**
   - Orochimaru: disfarce de Shiore até 70% da vida, cobra gigante a 30%, e foge no fim.
   - Equipe do Som (Dosu, Zaku e Kin): 3 barras de vida e ataques combinados.
   - Trio da Chuva (Oboro, Kagari e Mubi).
   - Gaara humano, parcial e Shukaku.

### B3. Decisões tomadas por este plano
- **O tamanho dos personagens não muda**: quadro de 128 px com boneco de ~92 px, decidido pelo usuário em 2026-12-02. O quadro de 96×96 do design é ignorado, porque o próprio design manda não substituir arte aprovada.
- Valores de vida, dano, custo e recarga do design são **ponto de partida configurável** no JSON, não regra fechada.
- O pipeline de "Codex/GPT" da seção 2 do design vira a tabela A1, com modelos Claude. A régua de arte continua a nossa: nota 8 em cada requisito. A pontuação 30/25/20/15/10 do design (aprova com 85/100) vale para **entregas de código** julgadas pelo `juiz-final`.
- **Prioridade**, seguindo o roadmap do design:
  - P0: diagnóstico;
  - P1: comandos e estados;
  - P2: protótipo do mapa vivo;
  - P3: Equipe do Som;
  - P4: Floresta da Morte e Orochimaru;
  - P5: Exame Parte II.

  Não começar a fase seguinte sem fechar a anterior.

### B4. Decidido pelo usuário em 2026-12-04
- **Kakashi passa para a versão Shippuden.**
  - **Frente 1:** refaz a arte. A clássica vai para `_antigo/`, e a skin ANBU continua.
  - **Frente 4:** usa o moveset Shippuden da seção 4.6 do design.
  - **Prioridade:** entra depois da Equipe do Som e do Orochimaru.
  - **Gerações:** a Frente 1 avisa a estimativa ao usuário antes de gerar.

---

## Parte C — Quem faz o quê

### Frente 4 — Combate e movesets (NOVA, sessão Opus)
Dona do **código de combate** (`src/combat/`, exceto `Itens.js`, que é compartilhado com a Frente 2) e dos **dados de golpe**: golpes, sequências, transformações e atributos dos JSON de personagem.
1. **Divisão com a Frente 1.** Primeiro passo: combinar com a Frente 1 a separação dos dados de golpe da parte de arte (folhas e animações), para os dois não escreverem no mesmo arquivo. Sugestão: `data/golpes/<id>.json`, juntado por `Dados.personagem`. Registrar em `CONTRATOS.md`.
2. **P0 (Haiku):** matriz design × código da seção 3 e de todos os personagens, em `docs/MATRIZ_v0.2.md`. Classificar cada item como implementado, parcial, ausente ou divergente, citando arquivo e linha.
3. **P1 (Fable faz a spec uma vez, Sonnet implementa, Opus julga):**
   - tecla O (núcleo) e sequências I+O;
   - amplificação, forma e secreto, com a sequência mais longa primeiro;
   - status com imunidade;
   - resistências de chefe;
   - limites de clones, invocações e duplas (ninguém leva dano duas vezes pelo mesmo golpe);
   - limpeza ao trocar de fase.
4. **Movesets em ordem:**
   - Naruto (ajustar ao design);
   - Sasuke, Sakura e Iruka;
   - Dosu, Zaku e Kin (chefes da Floresta e jogáveis);
   - Orochimaru (chefe);
   - os demais conforme a arte chegar.

   Para cada personagem: spec (Opus), implementação (Sonnet), teste (Haiku) e juiz (Opus).
5. **IA por tipo** e o coordenador de encontros (P2 e P3), junto com a Frente 2 no mapa vivo.

### Frente 1 — Personagens: sprites, animações e VFX (Opus)
Passa a cuidar **só de arte**: folhas, animações, retratos e efeitos, e o JSON de folhas e animações. O código de combate vai para a Frente 4.
1. **Fechar o Manto da Raposa** (parado: precisa do usuário logado no ChatGPT ou do OK para usar o Gemini).
2. Pela prioridade:
   - **Dosu, Zaku e Kin**;
   - **Orochimaru** (Shiore, normal e cobra gigante ao fundo);
   - **Trio da Chuva**;
   - ninjas da Chuva, da Grama e do Som (comuns);
   - fauna da Floresta da Morte: cobra, centopeia, sanguessuga, tigre, aranha e cobra colossal.
3. VFX novos: ondas sonoras, pressão de ar, sinos e fios, fumaça de substituição, selo explosivo e veneno.
4. Depois: animações completas dos genins que já têm a guarda aprovada, na ordem em que a Frente 4 pedir.
5. A sessão de inimigos termina os retoques que já estão em andamento e fecha. Os inimigos da Floresta entram pela Frente 1, que reabre a sessão se precisar.

### Frente 2 — Cenários e fases (Sonnet; `juiz-final` Opus na entrega)
1. **`data/stages/index.json`:** Tanzaku e Vale do Fim saem (os JSON vão para uma pasta de futuro). Entram os 4 trechos do Exame Parte II, só com dados.
2. **Floresta da Morte, Parte I:** planta com os 6 trechos da seção 5.1 do design. Arte pelo fluxo já aprovado: uma imagem-âncora no ChatGPT, depois PixelLab, depois objetos no ChatGPT.
3. **Protótipo mínimo do mapa vivo (P2):** 2 patrulhas rivais, cobra, colmeia, arbusto, tronco, caixa, pedra e armadilha. Combinar com a Frente 4 a IA de facção e o dano dos objetos. Sem fogo no cenário. Só expandir depois de testado.
4. Depois disso, o Exame Parte II, trecho a trecho.

### Frente 3 — Interface, HUD e progressão (Sonnet)
1. **Tela de Controles e lista de golpes:**
   - tecla O;
   - 7 slots na ordem do design (U / L / Frente J / Cima J / Baixo J / Frente K / Cima K / Baixo K);
   - aba de amplificações, formas e secretos (com sequências I+O).
   - Ler tudo do JSON, como já faz com o campo `comando`.
2. **HUD:**
   - tempo da forma ou amplificação ativa;
   - ícones de status (veneno, paralisia etc.);
   - várias barras de chefe ao mesmo tempo (Equipe do Som);
   - barra única da dupla Gōzu e Meizu.
3. **Roster e loja:**
   - elenco de 25 com "em breve" para quem ainda não tem arte;
   - formas de liberar os novos;
   - recompensas da Floresta da Morte (o design deixa pendente, então propor ao usuário).
4. Atualizar o `GDD.md` para v0.2, apontando para o `DESIGN_v0.2.md`.

### Sessão principal (coordenação)
Só repassa ao usuário quando alguma frente **espera resposta dele**. Progresso parcial fica no chat de cada frente.
