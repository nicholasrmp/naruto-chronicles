# SPEC — Orochimaru CHEFE da Floresta da Morte (Lote 20, Frente 4) — 2026-12-05

Depende do Lote 19 ([SPEC_orochimaru_moveset.md](SPEC_orochimaru_moveset.md)): o chefe revelado **reusa os golpes** de `data/golpes/orochimaru.json`.
Fase `floresta_da_morte`, trecho 4 (clareira de raízes); hoje o P4 usa o Itachi como substituto (`_chefePlanejado: orochimaru`) — a Frente 2 troca quando avisarmos.
Código: `src/combat/ChefeOrochimaru.js` (novo) + ganchos finos em `IAInimigo.js`, `Lutador.js`, `Modos.js`. Dados: `data/golpes/orochimaru.json` (bloco `comoChefe`).
**Não editar** `src/stages`, `src/ui`, `data/characters`, `data/stages`, `Itens.js`.

## 0. Decisões do usuário (2026-12-05)
- **Disfarce (Shiore, 100% → 70%):** luta como **ninja da Grama** com força de chefe — kunai, shuriken, chutes, Substituição. **Nenhuma serpente** antes de revelar.
- **Revelado:** ataques em área **todos com aviso no chão antes de acertar**: Erupção de Serpentes, Sen'ei Tajashu, Prisão de Serpentes; e **a partir de 30%**
  a **serpente gigante ao fundo** (mordida, varredura, pancada/slam).
- **Fim:** **foge aos 10%** da vida (não morre); a fase conta como vencida.
- Design 5.1: vida 2500; **no máximo 2 ataques maiores ao mesmo tempo**; sem fogo.

## 1. Como o chefe nasce
- A fase cria `new Lutador(scene, def, { chefe: true, ... })` e `new IAInimigo(scene, L)` (StageScene:446–449). **Gancho no Lutador:** se `opts.chefe` e `def.comoChefe`
  existe, mesclar por cima (`atributos`, `ia`, `golpes`, `resistencias`) antes de calcular a vida. Sem `comoChefe` nada muda (o jogável continua 1100 de vida).
- **Gancho na IA:** `IAInimigo` com `def.ia.cerebro === "orochimaru"` cria `this.cerebro = new CerebroOrochimaru(this)`; `atualizar` chama `this.cerebro.atualizar(dt, alvo)`
  primeiro e, se ele devolver `true` (está conduzindo), pula o `decidir` genérico naquele quadro (o movimento de aproximação/rodeio genérico continua valendo quando o cérebro não conduz).
- `comoChefe` (em `data/golpes/orochimaru.json`):
  `{ atributos: { vida: 2500, defesa: 34, ataque: 115 }, ia: { cerebro: "orochimaru", reacao: 420, distancia: 46, chanceDefesa: 0.12, chanceKawarimi: 0.25, maxAtacantes: 1 },
     golpes: { ...versões de chefe com aviso (§3)... } }`.
- Ao nascer: liga a forma **`disfarce`** (`transformacoes.disfarce`, `prefixo: "disfarce_"`, sem tempo, sem custo, sem fx/labaredas, sem `chakraCheio`), que troca os golpes
  pelo kit da Grama (§2). `Modos` precisa aceitar ligar essa forma pela IA sem comando (ex.: `L.modos.ativar('disfarce', { teste: true })` ou opção nova `{ silencioso: true }`; dizer qual).

## 2. Fase 1 — disfarce de Shiore (100% → 70%)
Golpes da forma `disfarce` (anims `disfarce_*`, provisórias): `ataque1` estocada de kunai (dano ~22), `ataque2` chute (~26, `derruba`), `jutsu` arremesso de 2 kunais
(`projetil forma "kunai"`, dano ~20 cada), `especial` 2 shurikens em leque (~16 cada). Substituição pela `ia.chanceKawarimi` (0,25). IA genérica de perto/longe.
**Nenhum** golpe com `serpente`/`serpentes`/`serpenteGigante` pode sair nesta fase (assert do teste).

## 3. Fase 2 — revelado (70% → 10%)
- **Revelação ao cruzar 70%** (pelo dano recebido): fica **invencível** ~70 quadros, toca `disfarce_revelar` (fallback `dano`/`parado`), desliga a forma, dica/fala
  `"Kukuku... você é interessante."` (`EV.DICA { texto, segundos: 2.5 }`), e então passa ao cérebro revelado. Golpe em curso é cancelado na revelação.
- **Cérebro revelado** (decide a cada `reacao`; respeita recargas próprias por golpe, em segundos, e a vez de ataque da IA):
  | Situação | Escolha (pesos) | Recarga |
  |---|---|---|
  | jogador colado (< 60 px) | FJ Combo Kusanagi 40 · U Erupção (versão chefe) 30 · FK Deslocamento 30 | U 7 s |
  | médio (60–220 px, alinhado ±20) | L Sen'eijashu 35 · CJ Pescoço 30 · BK Tajashu (chefe) 20 · BJ Prisão (chefe) 15 | BK 8 s, BJ 9 s |
  | longe (> 220) | anda até médio; BJ Prisão (chefe) 30% se fora de recarga | |
  | a cada ~14 s | CK Serpente Gigante (invocação) se nenhum outro ataque maior estiver ativo | CK 14 s |
  O Edo Tensei e a Regeneração **não** são usados pelo chefe.
- **Versões de chefe com aviso** (em `comoChefe.golpes`, por cima dos do Lote 19). Campo novo **`aviso: { quadros, cor? }`** (golpe): durante os primeiros `quadros`
  do `inicio` desenha no chão o contorno/preenchimento translúcido da área que vai acertar (vermelho, pulsando), e **não há dano antes do fim do aviso**:
  - `erupcao_serpentes` (U): `inicio` +36, `aviso { quadros: 36 }` sobre a caixa em volta (−80..+80).
  - `seneitajashu` (BK): `aviso { quadros: 30 }` como faixa à frente (largura = alcance do projétil, profundidade do leque) antes do disparo.
  - `prisao_serpentes` (BJ): campo novo **`naAlvo: true`** — no tique de início do aviso grava a posição do jogador-alvo e a caixa nasce **centrada ali** (círculo
    raio ~40, desenhado como círculo); `aviso { quadros: 40 }`; quem sai do círculo antes escapa; quem fica leva `amarrado` (chefe nunca é alvo disto).
  - `invocacao_serpente` (CK) já tem `telegrafo` (Lote 19) = conta como aviso.
- **Ataque maior** = U/BK/BJ/CK do chefe e cada ataque da serpente de fundo. Contador `ataquesMaiores` (ativos ao mesmo tempo, do aviso ao fim): nunca > 2;
  o cérebro e a serpente de fundo esperam se já houver 2.

## 4. Fase 3 — serpente gigante ao fundo (30% → 10%)
- Ao cruzar 30%: `bus.emit(EV.CENARIO, { nome: 'orochimaru30' })` (a fase faz a serpente cruzar o fundo, só visual) e, ~2 s depois, nasce a **SerpenteFundo**
  (entidade do chefe em `L.projeteis`, `entidade: true`, sem colisão, fora de toda lista de alvo; arte `serpente_colossal:*` se carregada, senão Graphics) que fica
  "atrás" do chão (profundidade de desenho menor que os lutadores) e a cada **5–6 s** faz um de 3 ataques **sinalizados**, sem repetir o mesmo duas vezes seguidas:
  - **Mordida:** círculo raio ~50 no jogador (posição travada no início do aviso), aviso 40 quadros, dano ~60, `derruba`.
  - **Varredura:** faixa horizontal da tela inteira (câmera) numa profundidade ±18 em volta do y do jogador, aviso 45 quadros, dano ~45, `derruba`, `alturaMax 28`
    (**pular desvia**).
  - **Pancada (slam):** retângulo 220 × (profundidade inteira do chão) centrado no x do jogador, aviso 50 quadros, dano ~70, `derruba`, `lanca` ~250, tremor.
  Cada acerto é sub-evento próprio (`:sf<k>`); a serpente nunca acerta o Orochimaru nem aliados dele.
- Some (fade) quando o chefe foge ou morre e em `limparCombate`.

## 5. Fuga aos 10%
- A vida do chefe **não passa de 10%** enquanto ele não fugiu (golpe que levaria abaixo para em `0,1 × vidaMax`). Ao chegar em 10%: cancela golpe/avisos,
  fica invencível e sem colisão, dica `"Nos veremos de novo, Sasuke-kun..."` (2,5 s), afunda no chão em ~60 quadros (fumaça/serpentes em código),
  `bus.emit(EV.CHEFE_FUGIU, { id: 'orochimaru' })` e sai de cena (sprite e sombra destruídos/escondidos, `L.vivo` pode continuar true — a fase usa `L.fugiu`;
  confirmar no StageScene:416 que a onda termina). Tudo do chefe (SerpenteFundo, serpente gigante, avisos) some sem dano.
- Executar/instakill não matam: param em 10% e disparam a fuga.

## 6. Aceite (teste novo `tools/testes/orochimaru_chefe.js` → `testarOrochimaruChefe()`)
Criar o chefe como a fase cria (`new Lutador(..., { chefe: true, equipe: 'inimigo' })` + `new IAInimigo`) numa fase de teste, com o jogador (Naruto) parado.
- Vida 2500; nasce com a forma `disfarce` ligada; o jogável (`?personagem=orochimaru`) continua com 1100 e sem disfarce.
- Fase 1: rodando a IA ~20 s com o jogador perto e longe, só saem golpes do kit da Grama (nenhum `serpente*`); arremessa kunai de longe.
- Revelação: dano que cruza 70% → invencível (golpe nesse intervalo não tira vida), forma desligada, dica emitida; depois disso aparecem golpes revelados.
- Avisos: Erupção, Tajashu e Prisão do chefe — nenhum dano no jogador antes do fim do `aviso`; o desenho do aviso existe durante o aviso e some depois.
  Prisão: jogador que sai do círculo durante o aviso não fica `amarrado`; jogador que fica, fica.
- 30%: `fase:cenario` com `orochimaru30` emitido uma vez; SerpenteFundo nasce; em ~20 s faz os 3 tipos de ataque, cada um com aviso sem dano antes;
  varredura não acerta jogador no ar (z alto); nunca há mais de 2 ataques maiores ativos (amostrar a cada quadro).
- 10%: golpe enorme deixa a vida em 10% (não morre); `fase:chefeFugiu { id: 'orochimaru' }` emitido uma vez; o chefe some de cena; SerpenteFundo/avisos somem;
  nenhum Graphics/entidade do chefe resta na cena depois de ~2 s.
- `limparCombate('troca')` no meio da fase 3 apaga tudo sem erro.
- Todas as baterias anteriores (19) passam; `simular` com Naruto em `floresta_da_morte` sem erro; console limpo.
- Não registrar em CONTRATOS/ESTADO (o coordenador faz).

## 7. Arte (Frente 1) — complementa a lista do Lote 19
Disfarce: `disfarce_parado/andar/ataque1/ataque2/jutsu/dano/caido/levantando/revelar`. Fuga: `fuga` (afundando no chão; fallback `caido`).
Serpente de fundo: usa `serpente_colossal` se servir; senão `fx:serpente_fundo_mordida/varredura/pancada`.

## Ganchos prontos da Frente 2 (2026-12-05)
- Fuga: `bus.emit(EV.CHEFE_FUGIU, { id: 'orochimaru' })` ('fase:chefeFugiu'); a StageScene marca `L.fugiu`, conta como derrotado; **o combate tira o lutador de cena**.
- Serpente aos 30%: `bus.emit(EV.CENARIO, { nome: 'orochimaru30' })` ('fase:cenario'); a fase liga o `serpenteFundo` (só visual) por `aoEvento`.
- Avisar a Frente 2 quando estiver pronto para trocar o P4 (Itachi → orochimaru). Frente 3: barra do chefe apaga no `fase:chefeFugiu`.
