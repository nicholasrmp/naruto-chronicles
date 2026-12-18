# SPEC — Comandos, amplificações, formas, secretos, status e ownership (P1, Frente 4)

Data: 2026-12-04 | Autor: arquiteto do P1 | Estado: **proposta, aguarda aprovação do diretor para implementar**.
Fontes: `docs/DESIGN_v0.2.md` §1, §3, §4.1, §4.2, §4.9, §4.12, §4.16, §4.17, §6, §8; `docs/MATRIZ_v0.2.md`; `docs/CONTRATOS.md` §1, §1.1, §3, §7;
código lido em 2026-12-04 (`src/combat/*.js`, `src/core/constantes.js`, `Dados.js`, `EventBus.js`, `src/stages/StageScene.js`, `data/golpes/naruto.json`).

Regras desta spec:
- **Patch mínimo.** O `Lutador.js` (1677 linhas) não é reescrito: a lógica nova fica em 4 módulos novos e o Lutador ganha ganchos de poucas linhas.
- **Todo número é configurável** (valores do design são P, não validados). Padrões ficam em constantes no topo do módulo novo e podem ser trocados por campo no JSON.
- **Nenhum sistema novo usa `scene.time` nem `setTimeout`.** Tudo é contado em quadros de 60 Hz dentro do `atualizar` do dono (é o que torna a limpeza e o `game.step` dos testes confiáveis).
- Fora do escopo: Kakashi (nada específico), fogo ambiental (não existe; ver D4.9), IA de chefe usando formas, conteúdo dos 25 movesets. Só o Naruto vira dado completo; Sasuke é esboço.

Módulos novos (todos em `src/combat/`, Frente 4):

| Arquivo | Responsabilidade |
|---|---|
| `Modos.js` | classe `ModosLutador`: catálogo de amplificações/formas/secretos do personagem, requisitos, custo, cooldown, duração, uma vez por fase, buffs efetivos, eventos `lutador:forma` |
| `Status.js` | classe `StatusLutador`: os 10 status, stacks, tick, imunidade pós-efeito, conversão para chefe, eventos `lutador:status` |
| `Acertos.js` | `novoEvento()`, `subEvento(g, sufixo)`, `jaRecebeu(alvo, g)`, `marcarRecebido(alvo, g)`; tabela `RESIST_CHEFE` e `resistencia(alvo, chave)` |
| `Dupla.js` | `GrupoVida` (vida/chakra compartilhados) e `Parceiro` (segundo corpo que segue o líder) |

---

## 0. Respostas do diretor (2026-12-04) — valem por cima do texto abaixo
- **D1.4:** o "Pulo na carga" (Kyūbi 80% chakra por 6% de vida) **sai**; sem `aoAtivar` na amplificação.
- **D6.5:** clones do Kage Bunshin conforme o design: 8 s (`duracao: 480`), `maxVivos: 2`, sem `reforco`, somem com um golpe.
- **Lote 10 / custos:** **manter os custos de chakra atuais**; só acrescentar `cooldown` por golpe com os valores do design.
- **D4.7:** Bola de Fogo passa a deixar `queimadura` (dano contínuo baixo, só em lutadores).

## 1. Decisões

### D1 — Tecla O e carga de chakra
- **D1.1** `CONTROLES.p1.chakra = 'O'`, `CONTROLES.p2.chakra = 'NUMPAD_FOUR'`. Controle: `BOTOES_CONTROLE.chakra = [7]` (RT) e `defesa` passa a `[4, 5, 6]`. *Por quê:* 0–3 estão ocupados, 9 é a pausa; RT era só um dos quatro botões de defesa, e LB+RT dá o acorde I+O com as duas mãos.
- **D1.2** O **liga/desliga** a carga (mesmo comportamento NTSD que o usuário pediu em 2026-12-02): O liga; O de novo, Ataque ou Defesa desligam; para sozinha com chakra cheio, golpe recebido ou KO. *Por quê:* preserva a decisão anterior; só troca o gatilho. Constante `CARGA.modo: 'alternar'` (o valor `'segurar'` fica previsto, não implementado).
- **D1.3** A sequência I→K→J **sai**: a entrada de `SEQUENCIAS` com `acao: 'carregar'` fica `ativa: false` por um ciclo (reversão fácil) e a supressão do pulo `depoisDaDefesa()` é removida. *Por quê:* o design dá uma tecla só para a carga; manter as duas deixa o Pulo "morto" por 25 quadros depois de toda Defesa e confunde a lista de golpes.
- **D1.4** "Pulo na carga" (`Lutador.kyuubi()`, `carga.kyuubi`) **deixa de ser gatilho**. O chakra da Kyūbi vira a amplificação I+O do design e a forma k1 vira I+O→baixo→baixo. O método `kyuubi()` fica sem chamador e é apagado no Lote 9. **Confirmar com o diretor** (remove uma mecânica NTSD que ele pediu: ganhar 80% de chakra pagando 6% de vida). Se ele quiser manter, vira um campo `aoAtivar: { chakra: 0.8, vida: 0.06 }` da amplificação, sem código novo de comando.
- **D1.5** O não cria medidor para ninguém. A "energia" do Lee é o chakra (mesma barra, mesmo evento `lutador:chakra`).
- **D1.6** O é bloqueável: `L.modos.bloqueia('chakra')` (secreto que diz "O indisponível") ou status `bloqueio_chakra` → dica "Chakra bloqueado!" e nada acontece.

### D2 — Parser de comandos I+O
- **D2.1 Acorde.** I+O = O apertado com I segurado, **ou** I apertado até `JANELA_ACORDE` (3 quadros) depois de O. No segundo caso a carga recém-ligada é desfeita (`L.carregar(false)`), igual ao que já se faz com Ataque+Pulo = especial.
- **D2.2 Modo comando.** O acorde abre `this.cmd = { passos: [], q, olhar }` no `ControleJogador`. Enquanto aberto: direções e L viram passos; o lutador não anda nem vira (`L.mover(0, 0)`); a Defesa continua valendo se I estiver segurado; o `buffer` das sequências de slot é zerado ao abrir e ao fechar.
- **D2.3 Frente/trás** são relativos a `cmd.olhar`, travado na abertura. *Por quê:* apertar "trás" não pode virar o boneco e inverter o resto do comando (Shikamaru frente→trás, Kin trás→cima).
- **D2.4 Resolução (sequência mais longa primeiro).** A cada passo novo: `cands` = comandos do personagem cujo `passos` começa pelo que foi digitado.
  1. `cands` vazio → cancela, nada dispara.
  2. existe comando exato e ele é o único candidato → **dispara já**.
  3. existe exato mas há candidato mais longo → **espera**. Se chegar outro passo, volta ao item 1. Se passarem `JANELA_COMANDO` quadros (padrão 20; `def.comandos.janela` troca por personagem) sem passo novo → dispara o exato.
  4. não há exato → espera; no estouro da janela cancela.
- **D2.5 Nunca há fallback para prefixo.** O que dispara é só o comando igual ao que foi digitado **inteiro**. Se o comando resolvido falha em requisito, custo ou cooldown, mostra a dica do motivo e **nada mais dispara** (nem a amplificação base, nem a forma intermediária). É isso que garante "secreto não dispara forma intermediária" e "custo insuficiente não ativa".
- **D2.6 Os candidatos são estruturais** (todos os comandos do JSON, liberados ou não, com requisito cumprido ou não). *Por quê:* o tempo de resposta do I+O não pode mudar conforme a vida do jogador.
- **D2.7 Custo do atraso.** Só a amplificação base (`passos: []`) e comandos que são prefixo de outro esperam a janela (≈0,33 s). Formas e secretos que fecham a árvore saem no quadro do último passo. L é sempre passo final.
- **D2.8 Cancelamento.** Ataque, Pulo ou Especial apertados com o modo aberto fecham o modo e são processados normalmente no mesmo quadro (como o buffer foi zerado, não viram slot). Levar golpe (estado ocupado) fecha o modo.
- **D2.9 Convivência com os 7 slots.** Os slots I+direção+J/K, L e U não mudam. Não há ambiguidade porque nenhum slot usa O e, com o modo aberto, as direções não entram no `buffer`. L sozinho continua `jutsu`; L dentro do modo comando é passo.
- **D2.10 Quem abre.** Só no chão, fora de estado ocupado (vale em `parado, andar, correr, frear, defesa, carregar`), não montado. Personagem sem nenhum comando: o acorde não faz nada.
- **D2.11 A execução não fica no controle.** O parser só chama `L.modos.ativar(id)`. IA, roteiro e teste chamam o mesmo método.

### D3 — Modelo de dados
- **D3.1 Três dicionários na raiz de `data/golpes/<id>.json`:** `amplificacoes`, `transformacoes` (as **formas**; o nome antigo fica) e `secretos`. *Por quê não renomear para `formas`:* `data/characters/naruto.json` (Frente 1) mescla `prefixo`, `cauda` e `cor` por `transformacoes.k1`; `?forma=k1`, o teste `naruto_completo.js` e `Desbloqueios.js` usam essa chave. Renomear quebraria três frentes sem ganho.
- **D3.2 Amplificação mantém os golpes; forma troca e restaura.** Amplificação não tem `golpes`. Forma usa o `golpes` que já existe (`null` tira, `{ "base": … }` copia), aplicado por `golpesDaForma` (`Lutador.js:17-27`), sem mudança.
- **D3.3 Selo 1 do Sasuke é amplificação** (mesmo moveset por decisão D do design); selo 2 é forma. A "cadeia" é só o comando crescer (`[]` → `["baixo"]` → `["baixo","baixo"]`) mais `requer` quando o design exige o degrau anterior (Lee, Kiba).
- **D3.4 No máximo uma amplificação temporária, uma forma e um secreto de estado ativos.** Ativar amplificação encerra a amplificação temporária anterior. Ativar forma encerra a amplificação temporária ("uma cauda substitui amplificação") e a forma anterior. Amplificação com `permanente: true` (pesos do Lee) fica por baixo e volta a valer quando a de cima acaba.
- **D3.5 Buffs não se multiplicam entre si** ("bônus não acumulam"): valem os `buffs` de **uma** fonte, nesta ordem: secreto de estado → forma → amplificação temporária → amplificação permanente. *Por quê:* regra única que cobre Lee, Chōji e Naruto sem tabela de exceções.
- **D3.6 Buffs são multiplicadores, 1 = neutro:** `danoFisico, danoJutsu, movimento, velAtaque, resistencia, alcance, salto, custo, regenChakra, cooldown`. `resistencia: 1.25` divide o dano recebido por 1,25. O `atributos` antigo das formas (`ataque` ×, `velocidade` ×, `defesa` +) continua lido para dado não migrado.
- **D3.7 `marcas`:** lista de rótulos que o modo empresta enquanto ativo (`"sharingan"`). Requisitos e código de golpe consultam `L.modos.ativo('sharingan')`, que aceita id **ou** marca. *Por quê:* "Sharingan ativo nos selos" sem manter duas amplificações ligadas.
- **D3.8 Requisitos (todos opcionais, planos):** `vidaMaxima` (fração), `desbloqueio` (id no Save), `requer` (ids/marcas ativos; item `"a|b"` = qualquer um), `proibe` (ids/marcas que não podem estar ativos), `requerUsado` (ids já ativados nesta fase), `umaVezPorFase`, `custoChakra`, `cooldown` (s, conta a partir da ativação).
- **D3.9 Secretos têm `tipo`:** `"golpe"` (toca um golpe ou cadeia de golpes; secreto direto de 3–6 s), `"estado"` (dura `duracao`, com `buffs`, `golpes` próprios por cima da forma, `bloqueia`, e um `final`) ou `"invocacao"` (entidade autônoma com `linhaTempo`; o dono fica livre). Campos comuns: `encerraForma`, `bloqueia: ["chakra", "jutsu"]`, `aoTerminar`.
- **D3.10 Cooldown por golpe:** campo `cooldown` (segundos) em qualquer golpe. A recarga é guardada pela **chave do slot** (`especial`, `sequencia_cima`…), então o golpe da forma e o normal do mesmo slot dividem a recarga. Golpes sem o campo não mudam. O buff `cooldown` multiplica.
- **D3.11 Custo:** continua `custoChakra` no golpe; o custo cobrado é `round(custoChakra × buffs.custo)`.
- **D3.12 Campo de texto para a interface:** todo modo tem `passos` (máquina) e `comando` (texto, mesma convenção do `comando` dos golpes, com o marcador novo `{chakra}`). `"secreto": true` esconde nome e comando na lista (convenção da Frente 3).
- **D3.13 "Fase" = a missão inteira, com todas as partes.** `umaVezPorFase`, recargas e amplificações `permanente` atravessam a troca de parte; formas, amplificações temporárias, secretos e status **não** (D7).

### D4 — Status de combate
- **D4.1** Campo de golpe `"status"`: lista (ou um objeto só) de `{ "tipo", "duracao"?, "stacks"?, "valor"?, "chance"?, "mesmoDefendido"? }`. O que faltar vem da tabela `STATUS` de `Status.js`. Aplica quando o golpe acerta e **não** foi defendido (salvo `mesmoDefendido`).
- **D4.2** Todo `Lutador` tem `this.status` (`StatusLutador`). Alvo sem esse campo (caixote, perigo, objeto de cenário, clone) ignora status: é assim que queimadura **nunca** chega ao cenário.
- **D4.3 Tabela padrão** (duração em s; tudo configurável):

| tipo | efeito | reaplicar | duração | tick | imunidade depois | em chefe (padrão) |
|---|---|---|---|---|---|---|
| `veneno` | perde `valor` (1% da vida máx.) por stack a cada tick | +1 stack (máx. 5) e renova | 5 | 1 s | 0 | máx. 2 stacks |
| `paralisia` | estado `preso` (não age) | ignorado enquanto ativo | 2 | — | 5 | vira `lentidao` |
| `lentidao` | movimento × `valor` (0,6) | renova (fica a maior duração) | 8 | — | 0 | duração × 0,5 |
| `congelamento` | estado `preso`, visual de gelo | ignorado enquanto ativo | 3 | — | 6 | vira `lentidao` |
| `sono` | estado `preso`; **o primeiro golpe acorda** e leva × `valor` (1,5) | ignorado enquanto ativo | 3 | — | 8 | vira `lentidao` |
| `molhado` | golpe com `elemento: "raio"` causa × `valor` (1,25) | renova | 5 | — | 0 | igual |
| `queimadura` | perde `valor` (fixo, do golpe) a cada tick; pisca e `fx:queimando` | renova, não empilha | 3 | 0,5 s | 0 | igual |
| `bloqueio_chakra` | não usa golpe com custo, O nem I+O | ignorado enquanto ativo | 3 | — | 6 | vira `stagger` |
| `desorientacao` | jogador: esquerda/direita invertidas; IA: 50% das decisões invertidas | ignorado enquanto ativo | 3 | — | 6 | vira `stagger` |
| `distracao` | fica `tonto` e leva × `valor` (1,15) | ignorado enquanto ativo | 2 | — | 6 | só o dano extra, metade do tempo |

- **D4.4 Estado novo `preso`** (em `ESTADOS_OCUPADO`; animação `preso`, fallback `tonto` → `dano`). Preso leva dano normal. Golpe que derruba, ou vida 0, tira do `preso` (cai) e encerra o status. Golpe que não derruba mantém `paralisia`/`congelamento` e acorda do `sono`.
- **D4.5 Antitrava (stun infinito):** além da imunidade por tipo, ao sair de **qualquer** `preso` o alvo fica `IMUNIDADE_CONTROLE` (3 s) imune a todos os status de controle (`paralisia, congelamento, sono, distracao`). Aplicação recusada por imunidade não renova nada.
- **D4.6 Morte por dano contínuo:** se a vida chega a 0 num tick, o lutador vai a `caido` e segue o caminho normal de `morrer()` (emite `lutador:ko`). O tick não chama `scene.aoAcertar` (sem faísca nem número a cada meio segundo); só emite `lutador:vida`.
- **D4.7** `"efeito": "fogo"` (legado, Bola de Fogo do Sasuke) vira apelido de `status: [{ "tipo": "queimadura" }]`. `Lutador.fogo` continua existindo, agora alimentado pelo status (o pisca e a folha já prontos não mudam). **Muda o balanceamento da Bola de Fogo** (passa a ter dano contínuo); o `valor` padrão é baixo (4 por tick).
- **D4.8** Fonte do status é guardada (`origem` = índice/equipe do dono) só para estatística; status não dá combo nem chakra.
- **D4.9 Sem fogo ambiental.** Nenhum status cria entidade no chão, nenhum objeto de cenário guarda status, nada se propaga de alvo para alvo.
- **D4.10** Kai (Sakura) e Regeneração (Orochimaru) usarão `status.limpar(filtro)`; a API existe, o golpe não é deste P1.

### D5 — Resistências de chefe
- **D5.1** Campo `"resistencias"` na raiz do personagem (em `data/golpes/<id>.json`; chefes ainda no arquivo de arte usam o mesmo campo lá). Para quem é chefe (`L.chefe`) vale primeiro a tabela `RESIST_CHEFE` de `Acertos.js`; o JSON sobrescreve chave a chave. Não-chefe também pode declarar (elites).
- **D5.2 Valores aceitos por chave:** `"imune"` · `"<outro status>"` (converte) · `"stagger"` (interrompe o golpe em andamento com um `dano` curto de 12 quadros, sem efeito) · `"dano"` (só o dano do golpe) · objeto `{ "fator": n, "maxStacks": n, "semControle": true }`.
- **D5.3 Padrão do chefe:** `paralisia, congelamento, sono → "lentidao"`; `bloqueio_chakra, desorientacao → "stagger"`; `distracao → { fator: 0.5, semControle: true }`; `veneno → { maxStacks: 2 }`; `lentidao → { fator: 0.5 }` (duração); `agarre → "imune"` (já é assim, `Lutador.js:644`); `instakill → "dano"`; `atordoamento → { max: 30, limite: 3, janela: 180, firmeza: 120 }`.
- **D5.4 Atordoamento em chefe:** cada golpe atordoa no máximo `max` quadros; no `limite`-ésimo atordoamento dentro de `janela` quadros o chefe ganha **firmeza** por `firmeza` quadros (golpe que não derruba só tira vida, mesmo caminho da `armadura` da forma em `Lutador.js:857`). *Por quê:* fecha "chefes não travam por stun" sem tirar o stagger do jogador.
- **D5.5 Instakill:** campo de golpe `"executa": { "vidaMaxima": 0.25 }` (derrota comum com vida ≤ 25%). Alvo com `instakill: "dano"` recebe só o dano do golpe. Nenhum golpe atual usa; fica pronto para Totsuka/Kamui.
- **D5.6 Alternativa de golpe contra chefe (S20):** campo de golpe `"contraChefe": { … }` mesclado por cima do golpe quando o alvo é chefe ("chefe recebe versão frontal", "chefe recebe dois golpes"). Resolvido no acerto, por alvo.

### D6 — Ownership, limites e "um dano por evento"
- **D6.1 Toda entidade criada por um lutador mora em `dono.projeteis`** (já é assim para projétil, clone, ajudante e sapo) e cumpre a interface `{ vivo, atualizar(dt, alvos), destruir(), aoFimFase?() }`. Campo novo `entidade: true` marca o que deve sumir com o dono (clone, invocação, marionete); projétil comum não tem e termina o voo.
- **D6.2 Evento de golpe.** `usarGolpe` grava `this.golpe.evento = novoEvento()` (contador global). Projétil, clone, explosão e invocação recebem o objeto do golpe e herdam o `evento`. `receberGolpe` recusa (`return false`) golpe cujo `evento` aquele **corpo de vida** já recebeu; o corpo de vida é `alvo.grupoVida || alvo`. Memória: mapa `evento → relogio`, podado depois de 180 quadros.
- **D6.3 Vários acertos são sempre declarados por sub-evento** (`subEvento(g, sufixo)` devolve cópia com `evento: "<id>:<sufixo>"`). Para o que existe hoje não mudar: `acertos: N` usa `:n<k>`; clones de `modo: "cerco"` usam `:c<i>`; `explode` usa `:x`; projétil com `acertosPorAlvo > 1` usa `:p<k>`; cada golpe de clone em `modo: "lutar"` e cada salto do sapo criam evento **novo**. Golpe sem `evento` (perigos da Frente 2, atacantes de teste) passa sem filtro, como hoje.
- **D6.4 Efeito:** dois donos ou duas partes com o **mesmo** evento (parceiro da dupla repetindo a caixa do líder, corrente + corpo) acertam um alvo uma vez só; uma área que pega os dois membros de uma dupla desconta a vida compartilhada uma vez só.
- **D6.5 Kage Bunshin (design 4.1):** dados `duracao: 480`, `maxVivos: 2`, `reforco` removido, `atingivel: true`. Código: clone `lutar` com `atingivel` ganha `receberGolpe()` (estoura e devolve `true`) e `equipe`; a `StageScene` passa esses clones como alvos extras dos inimigos. A IA continua mirando só jogadores (o clone some se estiver no caminho do golpe). O limite conta só clones `lutar` (cerco, subterrâneo e ajudante não contam, como pede o design).
- **D6.6 Invocações:** continuam em `projeteis`; `maxVivos` por golpe (padrão 1): invocar de novo destrói a anterior. Somem com dono morto/removido, `fase:fim` e fim de cena (D7).
- **D6.7 Marionete / companheiro sem vida própria** (Karasu): entidade em `projeteis` com `entidade: true`, não atingível; usa o `evento` do golpe do dono. Só o contrato; a classe é do moveset do Kankurō.
- **D6.8 Dupla com vida compartilhada** (Gōzu/Meizu, Kiba/Akamaru): `GrupoVida { vida, vidaMax, chakra, chakraMax, membros }`. O `Lutador` criado com `op.grupoVida` troca `vida`, `vidaMax`, `chakra`, `chakraMax` por acessores que leem o grupo (`Object.defineProperty` no construtor): o resto do Lutador não muda. Grupo com vida 0 derruba todos os membros. Para o HUD a dupla é **um lutador só**: um `fase:chefe`/`jogador:entrou` com o id do grupo, e `lutador:vida`/`lutador:ko` saem com esse id, uma vez por mudança.
- **D6.9 Parceiro jogável:** segundo `Lutador` (equipe `jogador`, mesmo `indice`, sem `ControleJogador`), guiado por `Parceiro` (segue o líder com `offset`). Fica em `scene.parceiros`, **fora** de `scene.jogadores` (não entra na câmera, no HUD nem na conta de derrota). É atingível: entra nos alvos extras dos inimigos. Colisão ofensiva só nos golpes que o moveset declarar (fora do P1).

### D7 — Limpeza
- **D7.1 Um ponto só:** `Lutador.limparCombate(motivo)`, com `motivo` ∈ `'morte' | 'fim' | 'troca' | 'destruir'`. Faz, nesta ordem: fecha secreto de estado; encerra forma e amplificações (restaura `def = defBase`, some brilho/cauda/aura); limpa todos os status; destrói entidades (`projeteis` com `entidade`); zera carga, `reforcoJanela`, `corridaAtiva`; emite `lutador:forma` (tempo 0) e `lutador:status` (lista vazia) se havia algo. Com `'troca'` e `'destruir'` não toca FX nem emite dica.
- **D7.2 Quem chama:** `morrer()` → `'morte'`; `aoFim` (`fase:fim`) → `'fim'`; `destruir()` → `'destruir'`; `StageScene` no `shutdown` → `'troca'` para jogadores, parceiros e inimigos.
- **D7.3 Timeout** é o caminho normal: `ModosLutador.atualizar` encerra o modo vencido; golpe da forma que já começou termina (o `this.golpe` é cópia).
- **D7.4 Troca de parte** (`StageScene.proximaParte`): `herdado.jogadores[i].combate = L.modos.exportar()` → `{ usados: [ids], recargas: { chave: quadros }, permanentes: [ids] }`; no `create`, `L.modos.importar(h.combate)`. Formas, amplificações temporárias e status não passam.
- **D7.5 `cachePersonagens` (`Dados.js`) é compartilhado:** nenhum módulo novo escreve em `defBase`. A `def` derivada é sempre objeto novo.

### D8 — Eventos para a Frente 3 (só contrato)
Adotados os nomes propostos pela Frente 3 em `CONTRATOS.md` §7, com campos extras compatíveis:

| Constante | Evento | Dados | Quando |
|---|---|---|---|
| `EV.FORMA` | `lutador:forma` | `{ indice, id, nome, tempo, tempoMax, tipo: 'forma'\|'amplificacao'\|'secreto' }` (`tempo` em s; `tempoMax: 0` = sem fim; `tempo: 0` apaga aquele `tipo`) | ao ativar, ao encerrar e quando o segundo inteiro muda |
| `EV.STATUS` | `lutador:status` | `{ indice, equipe, id, status: [{ tipo, tempo, tempoMax, stacks? }] }` (lista completa; vazia = limpou) | a cada mudança de lista ou de stacks (não a cada tick) |
| `EV.RECARGA` | `lutador:recarga` | `{ indice, golpe (chave do slot ou id do modo), tempo, tempoMax }` | quando a recarga começa (o HUD conta sozinho); só jogadores |
| `EV.COMANDO` | `lutador:comando` | `{ indice, aberto, passos: [...] }` | abrir, cada passo, fechar (opcional para o HUD: mostrar as setas digitadas) |

- `tipo` de status ganha dois valores além da lista da Frente 3: `desorientacao` e `distracao`.
- `fase:chefe` não muda. Chefes separados (Equipe do Som) = um evento por chefe; chefes com vidas separadas numa barra = mesmo `grupo`/`nomeGrupo` (já pronto no HUD); **dupla de vida compartilhada = um evento só**, com o id do grupo (se emitisse um por membro o HUD somaria a vida duas vezes).
- **Lista de golpes (`src/ui/golpes.js`):** lê `def.amplificacoes`, `def.transformacoes`, `def.secretos`; de cada entrada usa `nome`, `comando`, `custoChakra`, `cooldown`, `duracao`, `secreto`; os golpes da forma estão em `transformacoes.<id>.golpes` (mesmas chaves de slot). Marcador novo `{chakra}` (tecla de `CONTROLES.p1.chakra`, botão de `BOTOES_CONTROLE.chakra`). A linha "Carregar chakra" passa a ser `{chakra}`; hoje ela é montada de `SEQUENCIAS.find(acao === 'carregar' && ativa)` (`golpes.js:96`), que deixa de existir, e o bloco `def.carga.kyuubi` (`golpes.js:99`) some com D1.4.

---

## 2. Esquema JSON

### 2.1 Campos de um modo (amplificação, forma ou secreto)

```jsonc
{
  "nome": "texto",
  "passos": ["baixo", "baixo"],            // depois do I+O. Valores: frente, tras, cima, baixo, jutsu (só no fim). [] = só I+O
  "comando": "{defesa}+{chakra}, {baixo}, {baixo}",   // texto para a lista de golpes
  "secreto": false,                         // true: a interface mostra "?????"
  "custoChakra": 0, "cooldown": 0,          // cooldown em segundos, conta da ativação
  "duracao": 30,                            // segundos; "permanente": true = até o fim da fase
  "vidaMaxima": 0.3, "desbloqueio": "id_no_save",
  "requer": ["k1"], "proibe": ["k1"], "requerUsado": ["pesos"], "umaVezPorFase": false,
  "buffs": { "danoFisico": 1.2, "danoJutsu": 1.2, "movimento": 1.15, "velAtaque": 1, "resistencia": 1.15,
             "alcance": 1, "salto": 1, "custo": 1, "regenChakra": 1, "cooldown": 1 },
  "marcas": ["sharingan"],
  "armadura": 40, "regen": 4, "chakraCheio": false, "invencivelEntrada": 30,   // já existem nas formas; valem para os três
  "aoTerminar": { "status": [{ "tipo": "lentidao", "duracao": 5 }] },          // exaustão (Chōji, Lee): status em si mesmo
  // só forma:
  "golpes": { "jutsu": { }, "sequencia_baixo_pulo": null },
  // só secreto:
  "tipo": "golpe" | "estado" | "invocacao",
  "encerraForma": true,                     // ao terminar (ou ao acertar o final) a forma ativa acaba
  "bloqueia": ["chakra", "jutsu"],          // tipo "estado": O e/ou L indisponíveis enquanto dura
  "golpe": "furia_1",                       // tipo "golpe": chave em "golpes" abaixo (ou em def.golpes)
  "golpes": { "furia_1": { "encadeia": "furia_2" }, "furia_2": { } },   // locais do secreto; "encadeia" emenda sem apertar nada
  "final": { "golpe": "chave", "noBotao": "especial" },                 // tipo "estado": golpe de saída no botão ou no timeout
  "invocacao": { "tipo": "autonoma", "sprite": "gamabunta", "linhaTempo": [ { "de": 2, "golpe": { } } ] }   // tipo "invocacao"
}
```

Campos novos de **golpe** (todos opcionais): `cooldown` (s) · `status` (D4.1) · `tipoDano: "fisico"|"jutsu"` (padrão: `jutsu` se `custoChakra > 0`, senão `fisico`) · `elemento: "fogo"|"raio"|"agua"|"vento"|"terra"` · `executa` (D5.5) · `contraChefe` (D5.6) · `encadeia` (próximo golpe automático). Em `clones`: `atingivel`. Na raiz do personagem: `resistencias` (D5), `comandos: { "janela": 20 }`, `dupla: { "parceiro": "<id>", "offset": [-26, 8], "idGrupo": "gozu_meizu", "nomeGrupo": "Gōzu e Meizu" }`.

### 2.2 Naruto — `data/golpes/naruto.json` (o que muda; `…` = campos atuais mantidos)

Custos e cooldowns são os do design 4.1 (U/L/FJ/CJ/BJ/FK/CK/BK = 12/10/8/8/6/10/18/25 e 5/4/3/3/6/3/7/7 s). A troca de slot do design (Clone Subterrâneo em Cima J, Oiroke em Baixo J, Rasengan em Baixo K, Arremesso de clone em Frente K) está aqui como alvo do **Lote 10**; os lotes 1–9 funcionam com os slots atuais.

```jsonc
{
  "id": "naruto",
  "atributos": { … },
  "comandos": { "janela": 20 },
  "golpes": {
    "especial":             { …, "custoChakra": 12, "cooldown": 5, "contraChefe": { "clones": { "modo": "cerco", "quantidade": 2 } } },
    "jutsu":                { …, "custoChakra": 10, "cooldown": 4,
                              "clones": { …, "duracao": 480, "maxVivos": 2, "reforco": null, "atingivel": true } },
    "sequencia":            { …, "custoChakra": 8,  "cooldown": 3 },                          // Frente J: Fūma
    "sequencia_cima":       { "nome": "Clone Subterrâneo", …, "custoChakra": 8, "cooldown": 3 },   // vem de sequencia_baixo
    "sequencia_baixo":      { "nome": "Oiroke", "anim": "henge", "fumaca": true, "inicio": 12, "ativo": 6, "recuperacao": 18,
                              "dano": 0, "custoChakra": 6, "cooldown": 6, "ganhoChakra": 0, "empurrao": 0, "pausa": 0,
                              "caixa": { "x": -10, "largura": 130, "profundidade": 30, "alturaMax": 90 },
                              "status": [{ "tipo": "distracao", "duracao": 2, "valor": 1.15 }],
                              "fumacaFim": 26, "fxNoInicio": { "chave": "fx:coracao", "x": 16, "y": 92 } },   // era o Henge em sequencia_cima
    "sequencia_pulo":       null,                                                              // Frente K: Arremesso de clone (golpe novo, fora do P1)
    "sequencia_cima_pulo":  { …, "custoChakra": 18, "cooldown": 7, "secreto": false },      // Cima K: sapo médio
    "sequencia_baixo_pulo": { "nome": "Rasengan", …, "custoChakra": 25, "cooldown": 7 }        // vem de sequencia_pulo; a cópia do Clone das Sombras sai
  },
  "carga": { },                                                                                // "kyuubi" sai (D1.4)
  "amplificacoes": {
    "kyubi": {
      "nome": "Chakra da Kyūbi",
      "passos": [], "comando": "{defesa}+{chakra}",
      "custoChakra": 15, "cooldown": 45, "duracao": 30,
      "buffs": { "danoFisico": 1.2, "danoJutsu": 1.2, "movimento": 1.15, "resistencia": 1.15 },
      "cor": "#ff3a1a"
    }
  },
  "transformacoes": {
    "k1": {
      "nome": "Manto da Raposa",
      "passos": ["baixo", "baixo"], "comando": "{defesa}+{chakra}, {baixo}, {baixo}", "secreto": true,
      "desbloqueio": "naruto_kyuubi",
      "vidaMaxima": 0.3, "duracao": 60,
      "buffs": { "danoFisico": 1.4, "movimento": 1.3, "velAtaque": 1.2, "resistencia": 1.25, "alcance": 1.35 },
      "armadura": 40, "regen": 4,
      "golpes": { …os atuais…,                                   // no Lote 10 as chaves seguem a troca de slot do normal
                  "especial": { …, "cooldown": 5 }, "jutsu": { …, "cooldown": 4 } }
    }
  },
  "secretos": {
    "gamabunta": {
      "nome": "Kuchiyose: Gamabunta",
      "passos": ["baixo", "cima", "jutsu"], "comando": "{defesa}+{chakra}, {baixo}, {cima}, {jutsu}", "secreto": true,
      "tipo": "invocacao", "custoChakra": 50, "cooldown": 90, "duracao": 10, "proibe": ["k1"],
      "invocacao": {
        "tipo": "autonoma", "sprite": "gamabunta", "plano": "fundo",
        "linhaTempo": [
          { "de": 0, "fx": "fx:fumaca_grande" },
          { "de": 2, "golpe": { "nome": "Corte", "dano": 60, "derruba": true, "area": { "largura": 320, "profundidade": 40 } } },
          { "de": 4, "golpe": { "nome": "Jato de água", "dano": 40, "empurrao": 30, "elemento": "agua",
                                "status": [{ "tipo": "molhado" }], "area": { "largura": 400, "profundidade": 60 } } },
          { "de": 6, "golpe": { "nome": "Corte", "dano": 60, "derruba": true, "area": { "largura": 320, "profundidade": 40 } } },
          { "de": 8, "golpe": { "nome": "Salto final", "dano": 130, "derruba": true, "quebraDefesa": true, "lanca": 320,
                                "area": { "largura": 640, "profundidade": 80 } } }
        ]
      }
    },
    "furia_kyubi": {
      "nome": "Fúria da Kyūbi",
      "passos": ["cima", "baixo", "jutsu"], "comando": "{defesa}+{chakra}, {cima}, {baixo}, {jutsu}", "secreto": true,
      "tipo": "golpe", "requer": ["k1"], "encerraForma": true,
      "custoChakra": 40, "cooldown": 90,                         // o design não dá estes dois: provisórios, a validar
      "golpe": "furia_1",
      "golpes": {
        "furia_1": { "nome": "Garras", "anim": "furia_raposa", "inicio": 6, "ativo": 28, "recuperacao": 2, "dano": 26, "acertos": 4,
                     "intervaloAcerto": 9, "avanco": 70, "caixa": { "x": 0, "largura": 52, "profundidade": 20, "alturaMax": 70 }, "encadeia": "furia_2" },
        "furia_2": { "nome": "Braços gigantes", "anim": "braco_chakra", "inicio": 10, "ativo": 8, "recuperacao": 4, "dano": 65, "puxar": 34,
                     "atordoamento": 44, "caixa": { "x": 24, "largura": 150, "profundidade": 24, "alturaMax": 70 },
                     "contraChefe": { "puxar": null }, "encadeia": "furia_3" },
        "furia_3": { "base": "sequencia_baixo_pulo", "nome": "Rasengan final", "ajudante": null, "carga": null, "corrida": null,
                     "dano": 120, "derruba": true, "quebraDefesa": true }
      }
    }
  }
}
```

Resolução dos comandos do Naruto (confere D2.4): `I+O` espera 20 quadros e liga a Kyūbi; `I+O, baixo` espera; `I+O, baixo, baixo` liga o k1 no quadro (único candidato); `I+O, baixo, cima` espera; `…, L` dispara Gamabunta; `I+O, cima, baixo, L` dispara a Fúria. Com o k1 ativo, `I+O, baixo, cima, L` falha por `proibe` e mostra a dica; com vida acima de 30%, `I+O, baixo, baixo` falha e **não** liga a Kyūbi.

A área do `linhaTempo` é relativa à câmera (centro da tela, faixa do chão); o corpo do sapo é só desenho no plano de fundo, sem colisão, e o dono fica livre.

### 2.3 Sasuke — esboço da cadeia (só a estrutura; golpes do selo 2 são conteúdo)

```jsonc
{
  "amplificacoes": {
    "sharingan": { "nome": "Sharingan", "passos": [], "comando": "{defesa}+{chakra}", "duracao": 20, "marcas": ["sharingan"] },
    "selo1": { "nome": "Selo Amaldiçoado 1", "passos": ["baixo"], "comando": "{defesa}+{chakra}, {baixo}",
               "vidaMaxima": 0.6, "custoChakra": 20, "duracao": 45, "marcas": ["sharingan", "selo"],
               "buffs": { "danoFisico": 1.2, "danoJutsu": 1.25, "movimento": 1.15, "velAtaque": 1.15, "resistencia": 1.1 } }
  },
  "transformacoes": {
    "selo2": { "nome": "Selo Amaldiçoado 2", "passos": ["baixo", "baixo"], "comando": "{defesa}+{chakra}, {baixo}, {baixo}",
               "vidaMaxima": 0.3, "custoChakra": 40, "duracao": 60, "marcas": ["sharingan", "selo"],
               "buffs": { "danoFisico": 1.3, "danoJutsu": 1.45, "movimento": 1.4, "velAtaque": 1.25, "resistencia": 1.15, "salto": 1.8 },
               "golpes": { "especial": { }, "jutsu": { } } }
  },
  "secretos": {
    "predicao": { "nome": "Predição Absoluta", "passos": ["frente", "cima", "jutsu"], "tipo": "estado", "duracao": 10,
                  "proibe": ["selo2"], "buffs": { "velAtaque": 1.3 }, "statusInimigos": [{ "tipo": "lentidao", "valor": 0.5, "duracao": 10 }] },
    "eclipse":  { "nome": "Eclipse da Maldição", "passos": ["cima", "cima", "jutsu"], "tipo": "estado", "duracao": 10,
                  "requer": ["selo2"], "bloqueia": ["chakra"], "encerraForma": true,
                  "golpes": { "ataque1": { }, "jutsu": { } }, "final": { "golpe": "chidori_eclipse", "noBotao": "especial" } }
  }
}
```

`I+O` → Sharingan depois da janela; `I+O, baixo` → selo 1 depois da janela (há `baixo, baixo` mais longo); `I+O, baixo, baixo` → selo 2 no quadro. Selo 1 ativo + `predicao` funciona (não é `selo2`). Entrar no selo 2 encerra o selo 1 (D3.4) e a marca `sharingan` continua vindo do selo 2. Mesmo desenho para **Lee** (`pesos`: `passos: []`, `permanente`, `umaVezPorFase`; `primeiro`: `["cima"]`; `quinto`: forma `["cima","cima"]` com `requer: ["primeiro"]`, `requerUsado: ["pesos"]`, `vidaMaxima: 0.3`) e **Chōji** (verde amplificação `[]`, amarela amplificação `["baixo"]` com `requerUsado: ["verde"]`, vermelha forma `["baixo","baixo"]` com `requerUsado: ["amarela"]`, todas `umaVezPorFase`, e `aoTerminar.status` para a exaustão).

---

## 3. Pontos de mudança por arquivo

### `src/core/constantes.js` (núcleo; avisar no chat e registrar em CONTRATOS)
- `CONTROLES` (linhas 11-20): acrescentar `chakra: 'O'` em p1 e `chakra: 'NUMPAD_FOUR'` em p2.

### `src/core/EventBus.js` (núcleo)
- `EV` (linhas 7-18): acrescentar `FORMA`, `STATUS`, `RECARGA`, `COMANDO` (D8).

### `src/combat/ControleJogador.js`
- Constantes (13-18): `JANELA_ACORDE = 3`, `JANELA_COMANDO = 20` (exportadas); `'chakra'` em `ACOES`; `BOTOES_CONTROLE.chakra = [7]`, `defesa: [4, 5, 6]`.
- `SEQUENCIAS` (24): a entrada `carregar` fica `ativa: false`.
- `constructor`: `this.cmd = null; this.qChakra = -999`.
- Método novo `atualizarComando(jd, s, dt)`: implementa D2 (abrir, registrar passo, resolver, estourar janela, cancelar). Devolve `true` enquanto o modo consome o quadro. Usa `L.modos.comandos()` (lista `{ id, passos }` montada uma vez) e `L.modos.ativar(id)`.
- `atualizar` (113-219):
  - logo depois de montar `s`/`jd` e antes do registro de direções no `buffer`: `if (this.atualizarComando(jd, s, dt)) return;` (com `L.defender(s.defesa)` e `L.mover(0, 0, false, dt)` lá dentro);
  - `dx = -dx` quando `L.status.tem('desorientacao')`;
  - bloco `carregar` (159-164): sai `jd.pulo → L.kyuubi()`; entra `jd.chakra || jd.ataque || jd.defesa → L.carregar(false)`;
  - novo, depois do bloco `agarrar`: `if (jd.chakra && !s.defesa) { this.qChakra = this.quadro; L.carregar(true); }`;
  - linha 196: sai a condição `!this.depoisDaDefesa()` e o método `depoisDaDefesa` (79-83).

### `src/combat/Modos.js` (novo)
`class ModosLutador { constructor(L) }` com: `comandos()`, `podeAtivar(id) → { ok, motivo }`, `ativar(id, op = { teste })`, `encerrar(idOuClasse, motivo)`, `encerrarTudo(silencioso)`, `atualizar(dt)`, `ativo(idOuMarca)`, `buffs()`, `bloqueia(acao)`, `exportar()`, `importar(o)`.
- Ordem de checagem em `podeAtivar` (a primeira que falha dá a dica): existe → `desbloqueio` → status `bloqueio_chakra`/secreto que bloqueia → `proibe` → `requer` → `requerUsado` → `vidaMaxima` → `umaVezPorFase` já usado → cooldown → chakra. Dicas: "Ainda não liberado", "Chakra bloqueado!", "Não dá nesta forma", "Falta: <nome>", "Vida alta demais", "Só uma vez por fase", "Recarregando", "Sem chakra!".
- `ativar`: cobra chakra, marca `usados`, inicia cooldown (`EV.RECARGA`), aplica D3.4, chama `L.transformar(id, t)` para forma (efeitos visuais que já existem) ou guarda a amplificação/secreto, chama `L.recalcularDef()`, emite `EV.FORMA`.
- Secreto `tipo: "golpe"`: `L.usarGolpe('secreto:' + id, golpeResolvido)`; `encadeia` é tratado no fim do golpe (ver Lutador); `encerraForma` roda quando a cadeia termina ou é interrompida.
- Secreto `tipo: "estado"`: entra como camada de `golpes`/`buffs` por cima da forma, com `duracao`; `final.noBotao` é consultado pelo Lutador em `especial()`.
- Secreto `tipo: "invocacao"`: cria `InvocacaoAutonoma` (classe nova em `Invocacao.js`) em `L.projeteis`.

### `src/combat/Lutador.js` (só ganchos)
- Imports e construtor (102-188): `this.defBase = def` (sempre preenchido); `this.modos = new ModosLutador(this)`; `this.status = new StatusLutador(this)`; `this.recargas = new Map()`; `this.eventosRecebidos = new Map()`; se `op.grupoVida`, instalar os acessores de `vida/vidaMax/chakra/chakraMax` **antes** das atribuições de vida (D6.8). `'preso'` em `ESTADOS_OCUPADO` (93); `preso: 'tonto'` em `FALLBACK_ANIM` (47).
- Novo `recalcularDef()`: `def = defBase` se nada ativo; senão objeto novo `{ ...defBase, atributos: { …, velocidade × movimento, pulo × salto, e o legado ataque ×/defesa + }, golpes: golpesDaForma(golpesDaForma(defBase.golpes, forma?.golpes), secreto?.golpes), buffs }`. Substitui o trecho 366-370 de `transformar`.
- `transformar` (365-384): fica só com os efeitos (brilho, fx, invencível, `chakraCheio`, dica); a parte de `def` vai para `recalcularDef`. `destransformar` (386-396): idem; a dica "O chakra da raposa se apagou" passa a usar `forma.dicaFim` com esse texto como padrão no JSON do k1.
- `tentarTransformar` (354-363) e `kyuubi` (334-349): sem chamador depois do Lote 1; apagar no Lote 9.
- `carregar` (322-331): recusar se `modos.bloqueia('chakra') || status.bloqueia('chakra')`.
- `podeUsar` (568) e `usarGolpe` (570-596): custo = `custoEfetivo(g)`; recusa por recarga (`this.recargas.get(nome) > 0` → dica "Recarregando", sem estado `cansado`); recusa por `status.bloqueia('golpe', g)`; ao aceitar: `recargas.set(nome, cooldown × QPS × buffs.cooldown)` + `EV.RECARGA`, `this.golpe.evento = novoEvento()`, e `caixa.largura × buffs.alcance` na cópia do golpe.
- `especial()` (516): se há secreto de estado com `final.noBotao === 'especial'`, dispara o final.
- `jutsu()` (515): recusa se `modos.bloqueia('jutsu')`.
- `calcularDano` (746-749): multiplicar por `atacante.def.buffs?.[danoFisico|danoJutsu]` (pelo `tipoDano`), dividir por `this.def.buffs?.resistencia`, multiplicar por `this.status.multDanoRecebido(g)` (distração, molhado + raio, bônus do sono).
- `receberGolpe` (827-892):
  - 828, depois dos retornos: `if (jaRecebeu(this, g)) return false;` e, no fim de cada caminho que devolve verdadeiro, `marcarRecebido(this, g)`;
  - antes do cálculo: `g = comContraChefe(g, this)`; `executa` (D5.5);
  - depois de 853: `this.status.aplicarDoGolpe(g, atacante)` (inclui o apelido `efeito: "fogo"`, linha 855);
  - 857: `armadura` vem de `this.armaduraAtual()` (forma, amplificação ou firmeza de chefe);
  - novo ramo, igual ao de `agarrado` (862-870): em `preso`, golpe que não derruba só tira vida (e acorda do sono);
  - 889: `this.atordoado = resistirAtordoamento(this, g.atordoamento ?? 18)`.
- `atualizar` (960-1098):
  - 966-970 (`?forma=`): `this.modos.ativar(id, { teste: true })` (ignora requisitos e custo, duração infinita; procura em amplificações e formas);
  - antes da pausa de impacto (976): `this.status.atualizar(dt)` e `this.modos.atualizar(dt)`, e o decremento de `recargas`; o bloco 1003-1014 perde o tempo/fim (ficam com `modos`) e mantém a regeneração;
  - 1017: `this.quadros += q × (estado === 'golpe' ? velGolpe : 1)`, com `velGolpe = buffs.velAtaque`; `corpo.anims.timeScale` igual enquanto o golpe roda (volta a 1 em `mudar`);
  - 1024: `regenChakra × buffs.regenChakra`;
  - `mover` (286): `vel × this.status.multMovimento()`;
  - estado novo no `switch`: `case 'preso'` (sai quando o status acaba).
- `atualizarGolpe` (1190-1257): 1207, `avanco` passa a ser proporcional ao tempo (`g.avanco / g.ativo × q × velGolpe`); 1222, cada acerto de `acertos` usa `subEvento(g, 'n' + k)`; 1251, no fim do golpe, `if (g.encadeia) return this.usarGolpe(...)` (sem cobrar custo/cooldown de novo).
- `invocarClones` (1287-1326): cerco passa `subEvento(g, 'c' + i)`; limite de `maxVivos` conta só `p.lutar`.
- `morrer` (1586), `aoFim` (172), `destruir` (1598): chamam `limparCombate(motivo)` (D7).
- Novo `limparCombate(motivo)` (D7.1).

### `src/combat/Status.js` (novo)
`class StatusLutador { constructor(L) }`: `aplicar(tipo, cfg, origem) → bool`, `aplicarDoGolpe(g, atacante)`, `tem(tipo)`, `lista()`, `limpar(filtro?)`, `atualizar(dt)`, `multMovimento()`, `multDanoRecebido(g)`, `bloqueia(acao, g?)`, `aoLevarGolpe(g)` (acorda do sono). Tabela `STATUS` (D4.3), `IMUNIDADE_CONTROLE`. `aplicar` consulta `resistencia(L, tipo)` primeiro (converte, reduz ou recusa). Visual provisório por tint/folha: `fx:queimando` (existe), `fx:veneno`, `fx:gelo`, `fx:zzz`, `fx:paralisia` (se a folha não existe, só tint; nada quebra).

### `src/combat/Acertos.js` (novo)
Funções de D6.2/D6.3 e de D5 (`RESIST_CHEFE`, `resistencia(alvo, chave)`, `resistirAtordoamento(alvo, q)`, `comContraChefe(g, alvo)`).

### `src/combat/Clones.js`
- `CloneSombra` (25-65): `this.entidade = true`; se `c.atingivel` e `lutar`: `this.equipe = dono.equipe` e método `receberGolpe()` → `estourar(); destruir(); return true`.
- `lutarQuadro` (≈193): o golpe do clone ganha `evento: novoEvento()`.

### `src/combat/Projetil.js`
- `aplicar` (111): com `acertosPorAlvo > 1`, usar `subEvento(this.golpe, 'p' + n)`. `explodir` (127-139): `g` com `subEvento(…, 'x')`.

### `src/combat/Invocacao.js`
- `InvocacaoSapo`: `this.entidade = true`; cada salto usa evento novo.
- Classe nova `InvocacaoAutonoma` (`linhaTempo`, sem colisão de corpo, dono livre, `aoFimFase`, `destruir`).

### `src/combat/Dupla.js` (novo)
`GrupoVida` e `Parceiro` (D6.8, D6.9). `Parceiro.atualizar(dt)` move o segundo corpo para `lider.x - lider.olhar × offset[0]`, `lider.y + offset[1]`.

### `src/combat/IAInimigo.js`
- `decidir`: com `L.status.tem('desorientacao')`, metade das decisões com `dx` invertido. Nada mais (o `preso` já barra por ser estado ocupado; a recarga já barra em `podeUsar`).

### `src/stages/StageScene.js` (Frente 2; mudança pequena, avisar)
- `create` (107-116): `if (h?.combate) L.modos.importar(h.combate)`; se `def.dupla`, criar `GrupoVida` + parceiro em `this.parceiros`.
- `create` (133): no `shutdown`, `limparCombate('troca')` em jogadores, parceiros e inimigos.
- `update` (289-293): atualizar `this.parceiros`; inimigos recebem `[...this.jogadores, ...this.parceiros, ...clonesAtingiveis]`.
- `proximaParte` (519): `herdado.jogadores[i].combate = j.modos.exportar()`.
- `iniciarOnda` (403-407): sem mudança no P1 (dupla inimiga de vida compartilhada fica para o moveset 4.9).

### `data/golpes/naruto.json`
Conforme 2.2, em dois tempos: lotes 2–4 e 7 mexem só em `amplificacoes`, `transformacoes.k1`, `secretos`, `carga`, `cooldown` e nos clones; o Lote 10 faz a troca de slots e de custos.

### `docs/CONTRATOS.md`
Registrar §1.1 (campos de 2.1), §3 (eventos de D8) e a troca de controles, no lote em que cada coisa entra.

### `tools/testes/`
- Novo `comandos_formas.js` → `await testarComandos('naruto')`, no molde de `naruto_completo.js` (mesmos ajudantes `passo`, `tecla`, `prep`, `reg`, `tentar`; devolve `{ total, falhas, tudo, erros }`). Um bloco por lote.
- `naruto_completo.js`: trocar o gatilho da carga (linhas 114-118) por O, tirar o teste "chakra da Kyuubi (Pulo na carga)" e trocar o gatilho da transformação (120-135) por `I+O, baixo, baixo`; a checagem `L.def.atributos.ataque > atq` vira `L.def.buffs.danoFisico > 1`.

---

## 4. Lotes (em sequência; um Sonnet por lote; cada lote termina com console limpo, `simular(90)` chegando ao fim da fase e `testarNinja('naruto')` sem falha nova)

Como apertar nos testes: `k.defesa.isDown = true; k.chakra._justDown = true; passo(1)` abre o modo; `tecla('baixo')` dá um passo; `passo(JANELA_COMANDO + 2)` estoura a janela.

### Lote 1 — Tecla O e parser
Arquivos: `constantes.js`, `EventBus.js` (só `COMANDO`), `ControleJogador.js`, `Modos.js` (só `comandos()` e um `ativar` mínimo que, para `transformacoes`, chama o `transformar` atual com as checagens de vida/desbloqueio), `naruto.json` (`passos`/`comando` no k1), `Lutador.js` (construtor, `carregar`), testes.
Aceite e testes:
- T1.1 O liga a carga, O/Ataque/Defesa desligam, chakra sobe; I→K→J não carrega mais; Pulo logo depois de Defesa pula.
- T1.2 os 7 slots continuam saindo com o golpe certo (reaproveitar as verificações de `naruto_completo.js`), também logo depois de um modo comando cancelado.
- T1.3 `I+O, baixo, baixo` com vida ≤ 30% liga o k1 **no quadro do segundo baixo**; com vida alta não liga nada e mostra dica.
- T1.4 `I+O, baixo` + janela estourada: nada dispara. `I+O, frente`: cancela no quadro (nenhum comando do Naruto começa por `frente`).
- T1.5 frente/trás: abrir olhando para a direita e apertar esquerda registra `tras` e o lutador não vira nem anda.
- T1.6 Ataque com o modo aberto fecha o modo e sai `ataque1` (não um slot).
- T1.7 O apertado 2 quadros antes de I abre o modo e a carga não fica ligada.
- T1.8 controle: botão 7 = chakra; 4/5/6 = defesa.

### Lote 2 — Amplificações e formas (`Modos.js` completo, buffs, eventos de forma)
Arquivos: `Modos.js`, `Lutador.js` (`recalcularDef`, `transformar`/`destransformar`, `calcularDano`, `mover`, `?forma=`), `EventBus.js` (`FORMA`), `naruto.json` (`amplificacoes.kyubi`, k1 com `buffs`, `carga.kyuubi` fora).
- T2.1 **amplificação não troca moveset:** `I+O` + janela → `modos.ativo('kyubi')`, `L.def.golpes` com as mesmas chaves e nomes, dano de `ataque1` no boneco ×1,2 (±1), `EV.FORMA` com `tipo: 'amplificacao'`, `tempoMax: 30`.
- T2.2 **forma troca e restaura:** k1 ligado → `L.def.golpes.jutsu.nome` é o da forma; `modos.ativo('kyubi')` falso (substituída); forçar o fim (`duracao` curta) → golpes e `def === defBase` de volta, `EV.FORMA` com `tempo: 0`.
- T2.3 buffs não acumulam: Kyūbi ativa + k1 → `def.buffs.danoFisico === 1.4` (não 1,68).
- T2.4 **custo insuficiente não ativa:** chakra 5, `I+O` → nada ativo, chakra 5, dica "Sem chakra!".
- T2.5 cooldown da amplificação: reativar antes de 45 s falha; `EV.RECARGA` emitido uma vez.
- T2.6 `?forma=k1` continua transformando sem requisitos, com cauda (`L.caudaSpr` visível quando a folha existe) e sem expirar.
- T2.7 `umaVezPorFase` e `requer`/`requerUsado` com um catálogo de teste. Injetar sempre numa **cópia** (`L.defBase = { ...L.defBase, amplificacoes: {…} }; L.modos = new ModosLutador(L)`), nunca no objeto do cache (D7.5). Cadeia de 3 degraus no molde do Lee: o 3º falha sem o 2º ativo e passa com ele; a segunda ativação de um `umaVezPorFase` falha.

### Lote 3 — Cooldown e custo por golpe, velocidade de ataque e alcance
Arquivos: `Lutador.js` (`podeUsar`, `usarGolpe`, linha 1017, `atualizarGolpe` 1207), `EventBus.js` (`RECARGA`), `naruto.json` (só `cooldown`; custos ficam para o Lote 10).
- T3.1 golpe com `cooldown: 3` não sai de novo antes de 180 quadros e sai depois; dica "Recarregando"; sem estado `cansado`.
- T3.2 a recarga é do slot: usar `sequencia` normal, entrar no k1, `sequencia` da forma recusa.
- T3.3 `velAtaque: 1.2`: `ataque1` termina em ≈ 20/1,2 quadros; o `avanco` total de um golpe com avanço é o mesmo com e sem buff (±2 px).
- T3.4 `alcance: 1.35`: boneco a `largura × 1,2` da caixa é atingido só com o buff.
- T3.5 regressão: Rasengan (carga segurada, corrida, estocada) e Fúria (4 acertos) com `velAtaque: 1.2` continuam com o mesmo número de acertos.

### Lote 4 — Secretos
Arquivos: `Modos.js`, `Invocacao.js` (`InvocacaoAutonoma`), `Lutador.js` (`encadeia`, `especial`, `jutsu`), `naruto.json` (`secretos`).
- T4.1 **secreto não dispara forma intermediária:** vida 100%, chakra cheio, `I+O, baixo, cima, L` → Gamabunta ativo; `modos.ativo('kyubi')` e `L.forma` falsos durante e depois; chakra caiu exatamente 50.
- T4.2 com vida ≤ 30%, `I+O, baixo, cima, L` → Gamabunta, e o k1 **não** liga.
- T4.3 Gamabunta: dono livre (anda e ataca durante os 10 s); os 4 golpes da linha do tempo acertam o boneco nos segundos 2/4/6/8 (±10 quadros); some aos 10 s; cooldown de 90 s.
- T4.4 Fúria: fora do k1 falha ("Falta: Manto da Raposa") e não gasta chakra; no k1 toca a cadeia `furia_1 → 2 → 3` sem apertar nada e **encerra a forma** no fim; se o Naruto é derrubado no meio, a forma encerra do mesmo jeito.
- T4.5 secreto de estado (catálogo de teste): `bloqueia: ["chakra"]` → O não carrega durante; `final.noBotao: "especial"` → U dispara o final e encerra; timeout também.
- T4.6 L com o modo aberto nunca solta o `jutsu` normal.

### Lote 5 — Status
Arquivos: `Status.js`, `Lutador.js` (ganchos de status, estado `preso`), `ControleJogador.js` (desorientação), `IAInimigo.js`, `EventBus.js` (`STATUS`).
Um teste por linha da tabela D4.3, aplicando com `alvo.status.aplicar(tipo, {})` e com um golpe de teste que traz `status`:
- T5.1 veneno: 3 aplicações = 3 stacks; perde 3% da vida máx. por segundo; a 6ª não passa de 5; some em 5 s sem reaplicar.
- T5.2 paralisia/congelamento: `estado === 'preso'` por 2 s/3 s; reaplicar durante é ignorado; reaplicar nos 5 s/6 s seguintes é recusado; **20 aplicações seguidas (uma a cada 10 quadros) não deixam o alvo `preso` além da `duracao` da primeira** (antitrava), e a imunidade geral barra os outros status de controle por 3 s.
- T5.3 sono: primeiro golpe acorda e causa ×1,5; o segundo causa ×1.
- T5.4 lentidão: distância andada em 60 quadros × 0,6 (±2 px).
- T5.5 molhado: golpe com `elemento: "raio"` ×1,25; golpe sem elemento ×1.
- T5.6 queimadura: tira vida a cada 30 quadros por 3 s; `efeito: "fogo"` legado aplica; **um alvo de `s.objetos.alvos` atingido pelo mesmo golpe não ganha status** e nenhuma entidade nova aparece na cena (contar `s.children.length` antes/depois, descontando o projétil).
- T5.7 bloqueio de chakra: `usarGolpe('jutsu')` falso, O não carrega, `I+O` falha; soco normal sai.
- T5.8 desorientação: tecla direita move para a esquerda.
- T5.9 distração: alvo `tonto` e dano ×1,15.
- T5.10 `EV.STATUS` sai na aplicação, na mudança de stack e no fim (lista vazia); não sai a cada tick.
- T5.11 morte por veneno: vida 1 → `lutador:ko` emitido uma vez, inimigo removido.
- T5.12 golpe defendido não aplica status.

### Lote 6 — Resistências de chefe
Arquivos: `Acertos.js`, `Status.js`, `Lutador.js` (linhas 857 e 889, `executa`, `contraChefe`).
- T6.1 **chefes não travam por stun:** boneco com `chefe = true` levando um golpe de `atordoamento: 80` a cada 20 quadros por 10 s: nunca passa mais de 30 quadros seguidos em `dano`; a partir do 3º entra em firmeza e consegue iniciar um golpe (`e.usarGolpe('ataque1')` verdadeiro dentro da janela).
- T6.2 paralisia/congelamento/sono em chefe viram lentidão (nunca `preso`); bloqueio e desorientação viram stagger de 12 quadros.
- T6.3 veneno em chefe para em 2 stacks.
- T6.4 `executa`: comum com 20% de vida morre; chefe com 20% leva só o dano.
- T6.5 `contraChefe`: o campo trocado vale só contra o chefe quando o mesmo golpe pega um comum e um chefe.
- T6.6 `resistencias` no JSON sobrescreve o padrão (`"sono": "imune"`).

### Lote 7 — Evento único, clones e entidades
Arquivos: `Acertos.js`, `Lutador.js`, `Clones.js`, `Projetil.js`, `Invocacao.js`, `StageScene.js` (alvos extras), `naruto.json` (clones do L).
- T7.1 dois golpes de teste com o **mesmo** `evento` no mesmo alvo: o segundo devolve `false` e a vida cai uma vez; com sub-eventos diferentes, duas.
- T7.2 regressão de contagem: Rendan = 5 acertos, Fúria da forma = 4, Clone das Sombras na investida = 2, leque de 3 shurikens = 1 por alvo, kunai explosiva = acerto + explosão como hoje (comparar com o valor medido antes do lote).
- T7.3 **objetos não causam hit infinito:** item pesado arremessado contra 2 bonecos alinhados: cada um perde vida uma vez; item parado em cima do boneco por 120 quadros: zero acertos a mais.
- T7.4 Kage Bunshin: L duas vezes → nunca mais de 2 clones `lutar` vivos; somem em 8 s; um golpe de inimigo que alcança o clone o estoura (1 golpe); Rendan durante os clones não derruba o limite nem conta nele.
- T7.5 sapo: `maxVivos` 1; dono morto com sapo vivo → sapo destruído e nenhum sprite órfão (`projeteis.length === 0`).

### Lote 8 — Duplas e vida compartilhada
Arquivos: `Dupla.js`, `Lutador.js` (acessores), `StageScene.js` (parceiro do jogador).
- T8.1 **duplas recebem um dano por evento:** dois lutadores no mesmo `GrupoVida`, lado a lado, atingidos por uma área (um `evento`): a vida do grupo cai **uma** vez; `lutador:vida` sai uma vez com o id do grupo.
- T8.2 dois golpes de eventos diferentes, um em cada membro: caem os dois.
- T8.3 grupo a zero: os dois membros vão a `ko`; `lutador:ko` uma vez.
- T8.4 chakra compartilhado: gasto por um aparece no outro.
- T8.5 parceiro do jogador (personagem de teste com `dupla`): segue com o offset, não entra em `s.jogadores`, a câmera e a derrota olham só o líder, e o parceiro é atingível.
- T8.6 personagem sem `dupla`: nenhum acessor instalado (`Object.getOwnPropertyDescriptor(L, 'vida').get === undefined`).

### Lote 9 — Limpeza e troca de parte
Arquivos: `Lutador.js` (`limparCombate`, apagar `kyuubi`/`tentarTransformar`), `StageScene.js` (`shutdown`, `proximaParte`, `create`), `Modos.js` (`exportar`/`importar`).
- T9.1 **timeout:** amplificação, forma e cada status expiram sozinhos; depois: `def === defBase`, `status.lista()` vazia, sem brilho/cauda/aura, eventos de apagar emitidos.
- T9.2 **morte:** jogador com k1 + veneno + 2 clones + sapo morre → tudo limpo no mesmo quadro do KO; inimigo envenenado morto não deixa sprite de status.
- T9.3 **transição:** `s.proximaParte()` com forma, amplificação e veneno ativos → na parte nova o jogador nasce sem nada ativo, `usados` e recargas preservados (forma `umaVezPorFase` continua recusada), amplificação `permanente` reaplicada sem cobrar.
- T9.4 `fase:fim` com Gamabunta ativo: entidade destruída, sem erro no console; ir a Resultados e voltar à mesma fase: `usados` zerado.
- T9.5 vazamento: rodar a fase de treino 3 vezes seguidas (`scene.start`) com tudo ativo e conferir que `bus.listenerCount('fase:fim')` e o número de objetos da cena no início não crescem.

### Lote 10 — Dados do Naruto conforme 4.1 (só JSON e testes)
Arquivos: `data/golpes/naruto.json`, `tools/testes/naruto_completo.js`, aviso à Frente 3 (lista de golpes) e à Frente 1 (chaves `transformacoes.k1.golpes` e âncoras seguem as tiras, não o slot).
- T10.1 cada slot executa o golpe do design (U Rendan, L Kage Bunshin, FJ Fūma, CJ Clone Subterrâneo, BJ Oiroke com distração, CK sapo, BK Rasengan); FK vazio até o Arremesso de clone existir (o comando não faz nada e não trava).
- T10.2 custos e cooldowns iguais à tabela do design.
- T10.3 `testarNinja('naruto')` e `testarComandos('naruto')` sem falhas; `simular(90)` vence a fase de treino.
Este lote muda balanceamento (custos caem de 20–80 para 6–25 com chakra máximo 130): só entra com aprovação do diretor.

### Cobertura do §8 do design

| Teste mínimo do design | Onde |
|---|---|
| cada slot executa comando correto | T1.2, T10.1 |
| amplificação não troca moveset | T2.1 |
| transformação troca e restaura | T2.2 |
| secreto não dispara forma intermediária | T1.3, T4.1, T4.2 |
| custo insuficiente não ativa | T2.4, T4.4 |
| timeout / morte / transição limpam efeitos | T9.1, T9.2, T9.3 |
| chefes não travam por stun | T5.2, T6.1 |
| duplas recebem um dano por evento | T8.1 |
| objetos não causam hit infinito | T7.3 |
| ausência de vegetação inflamável | T5.6 (status não chega a objeto de cenário) |
| regressão nas fases existentes | `simular(90)` + `testarNinja` em todo lote; `bot_fase.js` nas fases listadas em `data/stages/index.json` no fim dos lotes 5, 7 e 9 |
| eventos rivais não bloqueiam progresso; cada chefe vencível por personagem diferente | fora do P1 (P2 e P4) |

---

## 5. Riscos e regressões a vigiar

1. **`velAtaque` pelo relógio do golpe (Lote 3).** Acelera todos os tiques do golpe de uma vez, mas `avanco` hoje é somado por chamada, não por tempo (`Lutador.js:1207`): sem a correção o golpe anda menos. A corrida do Rasengan e a carga segurada têm contadores próprios: conferir T3.5. Se der problema, `velAtaque` pode ficar em 1 nos dados sem bloquear os outros lotes.
2. **Filtro de evento derrubando acertos legítimos (Lote 7).** Todo lugar que hoje acerta mais de uma vez com o mesmo objeto de golpe precisa de sub-evento. Medir T7.2 **antes** de ligar o filtro e comparar depois.
3. **`def` compartilhada.** `Dados.personagem` devolve o mesmo objeto para todas as instâncias; qualquer escrita em `defBase` vaza para clones, para o P2 e para a próxima fase. Os testes que injetam catálogo devem copiar.
4. **Acessores de vida na dupla.** `this.vida = this.vidaMax` no construtor roda antes ou depois de instalar o acessor: a ordem importa (D6.8). Dois membros emitindo `lutador:vida` dobram a barra do HUD.
5. **Remoção de `depoisDaDefesa`.** Volta o pulo imediato depois de soltar/segurar a Defesa. É o esperado, mas muda a sensação: confirmar no jogo.
6. **RT deixa de ser defesa no controle.** Quem defendia com RT perde o botão; a tela de controles da Frente 3 lê `BOTOES_CONTROLE` e atualiza sozinha, a lista manual de `OptionsScene`/`PauseScene` não.
7. **Frente 3 quebra sem aviso** em `golpes.js:96-104` (linha da carga e bloco `carga.kyuubi`) e não conhece `{chakra}`, `desorientacao`, `distracao`. Avisar no Lote 1, antes de mesclar.
8. **Frente 1:** as tiras e âncoras `k1_*` são por nome de animação, não por slot; a troca de slots do Lote 10 não pode renomear `anim`. `prefixo`, `cauda` e `cor` continuam em `data/characters/naruto.json`.
9. **Bola de Fogo do Sasuke e de inimigos** passa a queimar por tempo (D4.7). Se o diretor não quiser, o apelido `efeito: "fogo"` volta a ser só visual trocando `valor` para 0.
10. **Atraso de 20 quadros na amplificação base.** Se parecer lento, baixar `JANELA_COMANDO` por personagem; abaixo de ~12 os comandos de 3 passos ficam difíceis no teclado.
11. **Clone atingível** entra na lista de alvos dos inimigos: `tentarAgarrar`, `puxar` e `aplicarPausa` assumem `Lutador`. O clone não tem `estado` nem `aplicarPausa`; conferir que nenhum caminho da IA o agarra ou lê `alvo.def`.
12. **`shutdown` da cena:** o Phaser destrói a lista de exibição no mesmo evento; `limparCombate('troca')` só mexe em lógica e eventos, nunca em sprites.
13. **IA e recarga:** inimigo com `cooldown` no golpe recebe `false` de `usarGolpe`; a IA já consulta `podeUsar('jutsu')`, mas `marcarAtaque` pode ocupar a vez sem golpe. Conferir em `ia_grupo.js`.
14. **Decisões que mudam o que o usuário já pediu** e precisam do "sim" dele antes do lote: D1.4 (fim do Pulo na carga), D6.5 (fim do reforço de clones e clones de 8 s), Lote 10 (custos).
15. **Pendências do design que esta spec não resolve:** custo e cooldown da Fúria da Kyūbi, custo do Sharingan do Sasuke, dreno do Mangekyō do Itachi, requisitos de comandos sobrepostos entre formas (design §10).
