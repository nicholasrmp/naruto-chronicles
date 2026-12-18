# SPEC — Moveset da Sakura conforme DESIGN 4.3 (Lote 14, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.3, padrão dos Lotes 10/12 ([SPEC_naruto_moveset.md](SPEC_naruto_moveset.md), [SPEC_sasuke_moveset.md](SPEC_sasuke_moveset.md)).
Dados em `data/golpes/sakura.json` + o código mínimo em `src/combat/`. Slots: U `especial` · L `jutsu` · FJ `sequencia` · CJ `sequencia_cima` ·
BJ `sequencia_baixo` · FK `sequencia_pulo` · CK `sequencia_cima_pulo` · BK `sequencia_baixo_pulo`.
Design: **sem secreto, sem transformação, sem força monstruosa nem medicina avançada** (Sakura clássica). Só uma amplificação.

**Arte:** a Sakura não tem tira no jogo; tudo `"provisorio": true` com o nome final de anim (§4). **Custos:** os golpes que já existem
mantêm o custo atual (U 65, L 22, FJ 10 — decisão do usuário); os novos usam a escala do Naruto/Sasuke. **Cooldowns:** os do Naruto por slot
(5/4/3/3/6/3/7/7 s). Reusar campos existentes: `acertos`/`parcial`/`intervaloAcerto`, `lanca`, `projetil` (`quantidade`, `espalhamento`),
`explode`, `status`, `investida`, `fxGolpe`, `contraChefe`.

## 1. Golpes

| Slot | Golpe | Mecânica | cd | custo |
|---|---|---|---|---|
| U | **SHANNARŌ!** | Soco forte a curta distância: inicio ~18 (preparo visível), caixa curta (~50), `dano` ~170, `derruba`, `quebraDefesa`, `empurrao` grande (~60), `tremor` forte, `pausa` 12. **Inner Sakura só visual**: `fxGolpe` provisório (`fx:inner_sakura`, no tique 4, atrás dela; sem a folha, nada). Chefe: mesmo golpe (já resiste pela tabela). | 5 | 65 (atual) |
| L | **Kunais em leque** | 3 kunais (`projetil.forma: "kunai"`, `quantidade: 3`, `espalhamento` ~16, alcance ~280, dano ~30 cada; cada kunai é evento próprio — `eventoProprio: true`). | 4 | 22 (atual) |
| FJ | **Combo da Determinação** | Soco, cotovelo, chute: `acertos: 3`, `intervaloAcerto` ~8, `empurraoParcial: 0`, `avanco` ~30 (para no 1º alvo como o Combo da Maldição: `investida { desliza: 0 }`), o último `derruba`. Dano ~22/22/38. | 3 | 10 (atual) |
| CJ | **Chute Ascendente** | Anti-aéreo: caixa alta (`alturaMax` ~110), `lanca` ~380, acerta alvo no chão ou no ar (`noAr`). Dano ~55. | 3 | 20 |
| BJ | **Armadilha Explosiva** | Prende uma tag explosiva no chão ~40 px à frente. Campo novo `armadilha: { raio, gatilho, duracao, max, explode }`: objeto parado (Projetil com velocidade 0) que fica `duracao` s (~12) e explode quando um inimigo entra no raio de `gatilho` (~22) — `explode { raio ~55, dano ~90, empurrao 20, derruba }`. Máximo `max: 3` por dona: a 4ª remove a mais antiga (some em fumaça, sem explodir). Visual provisório: tag de papel com ponto vermelho piscando (Graphics). Some ao fim da fase/limparCombate. | 6 | 20 |
| FK | **Investida de Precisão** | Esquiva e palma: nos primeiros ~12 quadros desliza ~80 px à frente **invencível** (campo novo `invencivelAte: 12`, quadros do golpe), depois palma rápida: dano ~50, `empurrao` ~40, `derruba`. Errar não tem recuperação extra. | 3 | 20 |
| CK | **Ilusão de Pétalas** | Genjutsu em área à frente (caixa ~−20..+140, profundidade 40), sem dano (`dano: 0`): aplica `desorientacao` 3 s (já existe: inverte controles do jogador e metade das decisões da IA). Chefes resistem pela tabela (vira stagger). Visual provisório: pétalas rosa caindo na área (Graphics, ~40 quadros). | 7 | 30 |
| BK | **Kai** | Liberação: sem dano. (1) Remove os status **negativos** da Sakura e de todos os **aliados** (outros jogadores e parceiros vivos) num raio ~160 — campo novo `kai: { raio, interrompe }`; usa `status.limpar` (lista de negativos = todos os STATUS atuais). (2) **Interrompe concentração**: inimigos no raio que estão carregando (estado `carregar`, golpe com `carga` ativa ou `corrida` de golpe) são cortados — vão para `dano` curto (atordoamento 20). Chefe: só corta a carga, sem o atordoamento. Visual provisório: anel branco expandindo (Graphics). | 7 | 15 |

- Saem o `especial` "Kunai com Selo Explosivo" (a ideia da tag explosiva vai para a Armadilha) e o `sequencia` "Shuriken".

## 2. Controle Perfeito (amplificação `I+O`)

`amplificacoes.controle`: `nome: "Controle Perfeito"`, `passos: []`, `comando: "{defesa}+{chakra}"`, `duracao: 30`, `custoChakra: 10`, `cooldown: 45`,
`buffs: { custo: 0.7, regenChakra: 1.4 }` (−30 % de custo, +40 % de recuperação), `cor` rosa claro (aura provisória em código, discreta).

## 3. Aceite (teste novo `tools/testes/sakura_moveset.js` → `testarSakura()`, estilo `naruto_moveset.js`/`sasuke_moveset.js`, com NCT)
- Os 8 slots disparam por tecla o golpe com o nome do design; custo e cooldown conforme a tabela; sem secreto nem forma (`I+O, baixo` não faz nada).
- SHANNARŌ!: derruba, quebra defesa (alvo defendendo leva e fica com a guarda quebrada), empurra mais que o soco comum.
- Kunais: 3 projéteis; 3 inimigos em leque levam 1 cada; o mesmo alvo perto pode levar mais de 1 (eventos próprios).
- Combo: 3 acertos no mesmo alvo, só o último derruba.
- Chute Ascendente: lança alvo no chão; acerta alvo no ar (z > 40).
- Armadilha: fica no chão; inimigo que entra explode e leva dano; a 4ª remove a mais antiga (só 3 vivas); some depois de `duracao`; nada sobra após `limparCombate`.
- Investida: invencível nos primeiros 12 quadros (golpe recebido nesse tempo não tira vida); depois acerta e derruba.
- Ilusão: alvo comum com `desorientacao`, sem dano; chefe sem desorientação.
- Kai: a Sakura com `veneno` e `lentidao` fica limpa; aliado no raio também; aliado fora do raio não; inimigo em `carregar` no raio sai da carga.
- Controle Perfeito: custo de chakra dos golpes × 0,7 e regeneração × 1,4 durante 30 s; volta ao normal depois.
- Todas as baterias anteriores (13) continuam passando; `simular` com a Sakura em 2 fases sem erro; console limpo.
- Campos novos em CONTRATOS §1.2 (`armadilha`, `invencivelAte`, `kai`).

## 4. Arte pedida à Frente 1 (nomes usados pelo código)
`shannaro`, `kunais_leque`, `combo_determinacao`, `chute_ascendente`, `armadilha`, `investida_precisao`, `ilusao_petalas`, `kai`.
Efeitos: `fx:inner_sakura` (silhueta "Inner Sakura" atrás dela no soco — só visual), `fx:tag_explosiva`, `fx:petalas`, `fx:kai`.
