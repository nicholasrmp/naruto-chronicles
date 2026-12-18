# SPEC — Lote 22: IA da Floresta da Morte (fauna, ninjas comuns e elite) — Frente 4, 2026-12-05

Escopo: dar comportamento próprio aos inimigos que a Frente 2 já pôs em `floresta_da_morte` (e que hoje só fazem o combo genérico).
Fora deste lote (Lote 23): Equipe do Som como chefe (barras independentes, ataques coletivos), trio da Chuva (Oboro/Kagari/Mubi).
Referência: docs/DESIGN_v0.2.md §5.1 (Floresta) e §6 (arquétipos de IA). Pedidos da Frente 1 anotados em ESTADO_COMBATE ("Fauna da Floresta", "Ninjas comuns").

**Pode editar:** `src/combat/` (menos `Itens.js`), `data/golpes/` (arquivos novos `<id>.json` + `index.json`), `tools/testes/`.
**Não editar:** `data/characters`, `data/stages`, `src/stages`, `src/ui`, `src/meta`, `src/core` (se for inevitável, mudança mínima e descrita no relatório).
Dados de combate vão em `data/golpes/<id>.json` (mesclados por cima da ficha por `Dados.personagem`, inclusive o bloco `ia`).

## 0. Princípios
- **Tudo legível:** ataque forte ou de área tem sinal antes (tremor/pisca do corpo e, para área, o campo `aviso` do Lote 20 no chão). Nenhum dano antes do fim do sinal.
- **Sem stun infinito:** controle (amarrado/lentidão) sempre com recarga ≥ 6 s por inimigo e no máximo **1 controle ativo no jogador vindo da fauna** de cada vez
  (se o alvo já está amarrado, nenhum outro aplica amarrado; vira dano normal).
- Arte: a fauna só tem `ataque1`. Golpe novo usa `anim` própria se existir e cai em `ataque1` (o `resolverAnim` já faz). Lista de arte desejada no §5.
- Valores são provisórios (P); marcar `"provisorio": true` nos golpes novos.

## 1. Gancho genérico na IA — repertório por dados
Campo novo **`ia.repertorio: [ { golpe, dist: [min, max], alinhado?, chance, recarga, condicao? } ]`**:
- Em `decidir`, **antes** da lógica padrão, percorre o repertório: um item vale se `L.podeUsar(golpe)` (chakra/recarga do golpe), a recarga própria do item
  (s, relógio da IA) passou, `|dx|` está em `dist`, `|dy| ≤ (alinhado ?? 14)`, e é a vez do inimigo (`podeComecarAtaque`) — mais `condicao` opcional:
  `"alvoPreso"` (alvo com `amarrado`/`paralisia`/`lentidao`), `"alvoNoAr"`, `"vidaBaixa"` (≤ 40% da própria vida), `"semArmadilha"` (nenhuma armadilha minha viva).
  Sorteia `chance`; se sair, `L.usarGolpe(golpe)` (ou o atalho do slot), `marcarAtaque(alvo, golpe, deLonge)` (deLonge se `dist[0] ≥ 80`) e retorna.
- **`ia.puneControle: true`**: se o alvo está preso (`amarrado`/`paralisia`), este inimigo ignora o limite de `maxAtacantes` e vai morder (aproveita a abertura).
- **`ia.recuaApos: n`** (quadros): depois de usar um item do repertório, anda para trás `n` quadros (para o armadilheiro atrair o jogador).
- `ia.comboMax` (padrão 2): tamanho máximo do combo de perto (elite usa 3).
- Sem `repertorio`, nada muda (todas as baterias atuais passam).

## 2. Fauna
| id | vida | Comportamento novo |
|---|---|---|
| `sanguessuga` | 40 | **Gruda e drena:** `ataque1` "Sugar" aplica `drenaVida: 1.0` (campo novo: o atacante cura o dano causado, até a vida máx.) e `drenaChakra: 6`; `ia.maxAtacantes: 3` (vem em bando), `reacao 600`. Morre com facilidade: sem defesa. |
| `aranha_gigante` | 120 | **Teia:** golpe `jutsu` "Teia" — projétil lento (`forma: "teia"`, vel 260, alcance 200, raio 10; visual em código: bolota branca com fios; `sprite` se `fx:teia` existir) que aplica `amarrado` 1,2 s (respeita §0) ; recarga 7 s. `repertorio`: teia a 90–200 px; `puneControle`; prefere ficar a ~150 px (`distanciaTiro: 150`) até a teia acertar. |
| `tigre_selvagem` | 180 | **Investida:** golpe `especial` "Bote" — agacha (`inicio` 24, corpo pisca + `aviso` faixa de 160 px à frente, profundidade ±16), dispara 160 px (`avanco`, `investida: { recuperacaoErro: 40 }`), dano 34, `derruba`. Errou = fica 40 quadros parado (janela de punição). `repertorio`: bote a 90–220 px, alinhado 12, chance 0,6, recarga 5 s. |
| `centopeia_gigante` | 140 | **Veneno:** `ataque1` aplica `veneno` (1 stack); `ataque2` "Enrolar" = 3 acertos (`acertos: 3`, `intervaloAcerto: 8`) de 9, o último derruba. Anda em zigue-zague na profundidade ao se aproximar (`ia.zigue: true`, campo novo: alterna `dy` a cada decisão). |
| `serpente_gigante` | 220 | **Bote longo:** `especial` "Bote" — `inicio` 18 com pisca, avanço 70 px, caixa larga 70, dano 30 + `veneno` 1 stack; `repertorio` a 50–130 px, recarga 4 s. **Constrição:** `jutsu` "Constrição" — de perto, agarra: `amarrado` 1,5 s + 3 acertos de 8 (sub-eventos), recarga 9 s, só se `condicao` não houver outro controle (§0). |
| `serpente_colossal` | 500 | **Elite de área, sem fugir do lugar:** `antiInterrupcao: 0.7` (passiva já existente). `especial` "Varredura de cauda": `aviso` 40 quadros, faixa em volta (−130..+130, profundidade ±18), dano 40, `derruba`, `alturaMax 28` (pular desvia). `jutsu` "Pancada": `naAlvo` + `aviso` 45, círculo raio 50, dano 55, `derruba`, tremor. `repertorio`: varredura se o alvo a < 130 px (recarga 6 s), pancada a 60–260 px (recarga 7 s). Mordida normal no resto. Conta como **ataque maior** no contador do Lote 20 (no máximo 2 ao mesmo tempo na fase). |

## 3. Ninjas comuns e elite
| id | vida | Comportamento novo |
|---|---|---|
| `chuva_combatente` | 100 | Sem golpe novo; `ia.comboMax: 2`, `chanceDefesa 0.15`. Usa o arremesso de kunai já existente. |
| `chuva_atirador` | 100 | Atirador: `ia.distanciaTiro: 170` (mecanismo existente). |
| `chuva_artilheiro` | 80 | Atirador (`distanciaTiro: 190`) + `especial` "Chuva de senbon": `naAlvo` + `aviso` 40, círculo raio 45, 3 acertos de 8; `repertorio` a 120–300 px, recarga 8 s. |
| `chuva_ilusionista` | 90 | **Dois clones inofensivos:** `especial` "Clones de ilusão" cria 2 cópias (reusar `Clones.js` ou as `imagens` da Kin, o que der menos código) que **andam e fingem atacar** (tocam `ataque1`), **sem colisão nem dano**, somem em fumaça com **1 acerto** ou após 8 s, e somem quando o ilusionista é derrotado. Máx. 2 vivas; recarga 12 s; `repertorio` a 60–240 px. Os clones não entram em `scene.inimigos` para contar a onda nem para alvo de IA aliada; o jogador pode acertá-los (para desfazer). |
| `grama_armadilheiro` | 85 | **Etiquetas:** `especial` "Etiqueta explosiva" = `armadilha` (Lote 14) plantada à frente 40 px, `gatilho` 26, `explode { raio 40, dano 26 }`, máx 2, dura 12 s; `repertorio` com `condicao: "semArmadilha"` ou ≤ 1 viva, a 80–220 px, recarga 7 s; `recuaApos: 40` (atrai o jogador para a armadilha). Armadilha de inimigo **não acerta inimigos** e é visível (piscando). |
| `grama_elite` | 280 | **Elite:** `chanceKawarimi: 0.3` (Substituição, mecanismo existente), `chanceDefesa 0.25`, `reacao 340`, `comboMax: 3`, `antiInterrupcao: 0.3`; `especial` "Investida de kunai" (avanço 110, 2 acertos, o 2º derruba) a 60–160 px, recarga 5 s; shuriken gigante já existente de longe. |

## 4. Limpeza e regras gerais
- Teia, chuva de senbon, armadilhas, clones e avisos pertencem ao dono: somem quando ele morre, em `limparCombate` e na troca de parte, sem dano.
- Nenhum golpe novo acerta aliados do dono. Um acerto por evento (sub-eventos `:k` nos multi-acertos).
- `drenaVida` não cura acima da vida máx. nem cura morto.

## 5. Arte desejada (pedir à Frente 1/2 depois; tudo tem fallback)
`aranha_gigante:teia`, `tigre_selvagem:bote` (agachar+salto), `centopeia_gigante:enrolar`, `serpente_gigante:bote`/`constricao`,
`serpente_colossal:varredura`/`pancada`, `chuva_ilusionista:clones` (selo de mão), `grama_armadilheiro:plantar`, fx `fx:teia`.

## 6. Aceite — `tools/testes/ia_floresta.js` → `testarIAFloresta()`
Cada inimigo criado como a fase cria (`new Lutador(..., { equipe: 'inimigo' })` + `new IAInimigo`) com o jogador (Naruto) parado, rodando a IA por tempo de jogo (`game.step`):
- Sanguessuga: acerto cura o dano causado (até a vida máx.) e tira chakra; 3 sanguessugas atacam juntas.
- Aranha: usa teia de 90–200 px; teia acertada → `amarrado` 1,2 s; com o alvo preso, outra aranha **não** reaplica amarrado; recarga 7 s respeitada; puneControle encosta.
- Tigre: bote só de 90–220 px alinhado; sem dano antes do fim do `inicio`; aviso existe e some; errar deixa 40 quadros vulnerável.
- Centopeia: veneno aplicado; Enrolar dá 3 acertos com eventos distintos e derruba no último.
- Serpente gigante: bote com veneno; constrição amarra e dá 3 acertos; não aplica se o alvo já estiver preso.
- Colossal: varredura não acerta jogador no ar (z alto) e acerta no chão; pancada cai no lugar marcado (sair do círculo escapa); nenhum dano antes do aviso; anti-interrupção atua; nunca > 2 ataques maiores.
- Artilheiro: chuva de senbon com aviso e 3 acertos. Ilusionista: 2 clones, sem dano/colisão, somem com 1 acerto, em 8 s e na morte do dono; onda termina com os clones vivos.
- Armadilheiro: planta no máx. 2; recua depois; armadilha não acerta inimigos; explode no jogador.
- Elite: Kawarimi acontece com ~30% (amostragem), combo até 3, investida 2 acertos.
- Sem `repertorio` (ex.: `ninja_nevoa`), comportamento idêntico ao de antes (ia_grupo passa).
- `limparCombate('troca')` com teia, armadilhas, clones e avisos vivos apaga tudo sem erro.
- Regressão: comandos, limpeza, status, chefes, orochimaru_chefe, ia_grupo, duplas, eventos; `simular` em `floresta_da_morte` sem erro; console limpo.
- Não registrar em CONTRATOS/ESTADO (o coordenador faz); listar no relatório os campos novos (`ia.repertorio`, `puneControle`, `recuaApos`, `comboMax`, `zigue`, `drenaVida`, `forma "teia"`).
