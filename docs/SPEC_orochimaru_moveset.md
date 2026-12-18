# SPEC — Moveset do Orochimaru conforme DESIGN 4.19 (Lote 19, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.19 e o padrão dos Lotes 14–18. Dados em `data/golpes/orochimaru.json` (acrescentar `"orochimaru"` em
`data/golpes/index.json`); código novo em `src/combat/TecnicasOrochimaru.js`, só ganchos finos em `Lutador.js` / `Projetil.js` / `Modos.js` / `Invocacao.js`.
Design: Sannin, médio alcance, **serpentes**, Kusanagi, regeneração. **1 amplificação** (Regeneração), **sem forma, sem passiva**, **1 secreto** (Edo Tensei).
Sem a forma Yamata no Orochi nesta versão. Sem arte: tudo `"provisorio": true` com o nome final de anim (§6).
O Orochimaru **chefe** da Floresta (2500 de vida, disfarce de Shiore, serpente ao fundo) fica para o lote da IA (§5); este lote é o jogável.

**Ficha:** `data/characters/orochimaru.json` pedida à Frente 1 (2026-12-05); a entrada no roster já existe. Se a ficha não existir quando o teste rodar,
o teste injeta no cache `{ id: 'orochimaru', herda: 'genin', nome: 'Orochimaru', nomeCurto: 'Orochimaru', cor: '#6a7a5a' }`; não criar os arquivos.
Atributos (em `data/golpes/orochimaru.json`): `vida 1100, ataque 110, defesa 30, velocidade 100, chakra 140, regenChakra 5`.

**Custos** (o design não dá números; escala dos outros): U 60, L 25, FJ 8, CJ 20, BJ 25, FK 25, CK 40, BK 45. Regeneração 30. Secreto 45, cooldown 90.
**Cooldowns:** 5/4/3/3/6/3/7/7 s. **Reusar** antes de criar: `projetil` (forma `fio` = linha do dono à ponta, `atravessa`, `quantidade`/`espalhamento`, `eventoProprio`),
`acertos`/`parcial`, `investida`, `invencivelAte`, `lanca`/`noAr`, `caixa.x` negativo (em volta), status `amarrado`/`molhado`, `selo`/`petalas` como modelo de visual
sobre a caixa, amplificação com `passos: []` (Sakura) e `umaVezPorFase` (`Modos.js`), secreto `tipo: "invocacao"` com `linhaTempo` (`Invocacao.js`).

## 1. Campos novos (pequenos; o coordenador registra em CONTRATOS)

- **`projetil.forma: "serpente"`**: cobra desenhada em código (corpo ondulando do dono até a cabeça, como o `fio`, cabeça maior); com `recolhe: true` o projétil,
  ao chegar no alcance ou acertar o 1º alvo (sem `atravessa`), volta encolhendo até o dono e some (visual; o acerto vale só na ida). Para L, CJ e BK.
- **`serpentes: { quadros (30), quantidade (4), altura (50) }`** (golpe, só visual): serpentes saindo do chão sobre a área da caixa do golpe no tique `inicio`
  e voltando para baixo, em código (folha futura `fx:serpentes_chao`). Para U e BJ. Some se o dono morrer.
- **`serpenteGigante: { telegrafo (24), largura (320), profundidade (40), quadros (40), dano, derruba, lanca?, sprite ("serpente_gigante") }`** (golpe, sem caixa própria):
  no tique `inicio` surge atrás do dono uma serpente gigante (usa as texturas `serpente_gigante:*` da fauna, escala ~1,6, se carregadas; senão Graphics);
  `telegrafo` quadros de aviso (faixa no chão à frente, `largura` × `profundidade`), depois avança pela faixa: todo inimigo na faixa leva 1 acerto (sub-evento `:sg`)
  com `dano/derruba/lanca`; ao fim de `quadros` ela some em fumaça. **Sem colisão, não é alvo**, não entra em listas de alvo; o dono fica livre depois da
  recuperação do golpe. Uma por dono (novo uso troca). Some na morte do dono e em `limparCombate`.
- **Amplificação `aoLigar: { cura (fração da vida máx.), limpaStatus (true) }`** (campo de modo, em `Modos`): ao ligar, cura `cura × vidaMax` (sem passar do máximo;
  emite o evento de vida que o HUD já escuta) e `status.limpar(NEGATIVOS)` do dono. Visual provisório: pele velha caindo (silhueta cinza que fica e some em fade, em código).
- **Secreto `tipo: "invocacao"` — Edo Tensei:** reusar a `linhaTempo` do `Invocacao.js`. Se ela só sabe mirar o centro da tela, campo novo por evento
  **`mira: "inimigo"`** (a área do golpe nasce no inimigo vivo mais próximo do dono; sem inimigo, à frente do dono) e visuais novos **`"raizes"`** (raízes de madeira
  subindo do chão na área) e **`"agua"`** (onda/dragão d'água varrendo a área de lado a lado), em código. Figuras: dois caixões que sobem do chão atrás do dono e
  duas silhuetas (Hashirama, Tobirama) em código/tinta (sem arte), com o nome curto em cima; somem no fim. Sem colisão, não são alvo.

## 2. Golpes

| Slot | Golpe | Mecânica | cd | custo |
|---|---|---|---|---|
| U | **Erupção de Serpentes** | Serpentes brotam do chão em volta: `caixa { x: -80, largura: 160, profundidade 40, alturaMax 90 }`, dano ~50, `derruba`, `lanca` ~300, `serpentes { quantidade: 6 }`. Pega frente e trás. | 5 | 60 |
| L | **Sen'eijashu** | Duas serpentes saem das mangas: `projetil { forma: "serpente", recolhe, quantidade: 2, espalhamento ~10, alcance ~200, velocidade ~520, eventoProprio }`, dano ~24 cada, empurrão 4, sem derrubar. | 4 | 25 |
| FJ | **Combo Kusanagi** | Espada da boca: `acertos: 5`, `intervaloAcerto` ~7, `empurraoParcial: 0`, `investida { desliza: 0 }`, `avanco` ~30, caixa longa (largura ~70). Dano ~14/14/16/16 e o último ~40 com `derruba`. | 3 | 8 |
| CJ | **Extensão do Pescoço** | O pescoço estica e morde: `projetil { forma: "serpente", recolhe, alcance ~180, velocidade ~560, raio 8 }` (cabeça), dano ~45, `derruba`, `lanca` ~380. Corpo parado. | 3 | 20 |
| BJ | **Prisão de Serpentes** | Serpentes saem do chão à frente e prendem: `caixa { x: 40, largura: 120, profundidade 30, alturaMax 40 }` (só no chão), dano ~20, `status: [{ tipo: "amarrado" }]` (chefe → lentidão pela tabela), `serpentes { quantidade: 4 }`. | 6 | 25 |
| FK | **Deslocamento Serpentino** | Desliza rente ao chão ~140 px (`investida { desliza: 0 }`, `invencivelAte` ~10) e corta com a Kusanagi no 1º alvo: dano ~55, `derruba`, empurrão ~60. | 3 | 25 |
| CK | **Invocação: Serpente Gigante** | `serpenteGigante { telegrafo: 24, largura: 240, profundidade: 40, quadros: 40, dano: ~70, derruba, lanca: ~260 }`. Recuperação curta (~20) depois do selo: o Orochimaru fica livre enquanto ela ataca. | 7 | 40 |
| BK | **Sen'ei Tajashu** | Onda de serpentes das mangas: `projetil { forma: "serpente", recolhe, quantidade: 5, espalhamento ~16, alcance ~260, velocidade ~480, atravessa }` (**sem** `eventoProprio`: cada alvo leva 1 acerto só), dano ~50, `derruba`. | 7 | 45 |

- Básicos (ataque1..3, corrida, aéreo) do modelo `genin`.

## 3. Amplificação — Regeneração (troca de pele)

```
"amplificacoes": { "regeneracao": { "nome": "Regeneração", "passos": [], "comando": "{defesa}+{chakra}",
  "custoChakra": 30, "duracao": 20, "umaVezPorFase": true,
  "aoLigar": { "cura": 0.15, "limpaStatus": true }, "buffs": { "defesa": 1.2 } } }
```
`I+O` sozinho liga (como o Controle Perfeito da Sakura). Cura 15% da vida máxima, limpa os status negativos, +20% de defesa por 20 s; só uma vez por fase
(`usados` já atravessa a troca de parte pelo `exportar/importar`).

## 4. Secreto — Edo Tensei

```
"secretos": { "edo_tensei": { "nome": "Edo Tensei", "passos": ["tras", "cima", "jutsu"],
  "comando": "{defesa}+{chakra}, {tras}, {cima}, {jutsu}", "secreto": true, "tipo": "invocacao",
  "custoChakra": 45, "cooldown": 90, "invocacao": { "duracao": 10, "linhaTempo": [ ... ] } } }
```
10 s autônomos (o Orochimaru fica livre). Linha do tempo (segundos; telegrafo ~20 quadros em cada):
- 1,5 / 4,5 / 7,5 — **Hashirama, raízes** (`mira: "inimigo"`, `visual: "raizes"`): área 120 × 40, dano ~40, `derruba`, `lanca` ~220; a 1ª **só** `status amarrado`, sem derrubar nem lançar (decisão do Lote 19: o amarrado não pega em quem acabou de cair).
- 3,0 / 6,0 / 9,0 — **Tobirama, água** (`visual: "agua"`): faixa larga (área 360 × 50 centrada no inimigo mais próximo), dano ~45, `derruba`, `status molhado`.
- 10,0 — caixões fecham e somem.
Cada ataque é sub-evento próprio (um alvo pode levar os 6).

## 5. Aceite (teste novo `tools/testes/orochimaru_moveset.js` → `testarOrochimaru()`, estilo das baterias da Kin/Zaku)

- Os 8 slots disparam por tecla o golpe com o nome do design; custos e cooldowns conforme a tabela.
- Erupção de Serpentes: alvo atrás e à frente caem e sobem (z > 0).
- Sen'eijashu: 2 projéteis `serpente`; alvo a ~150 px leva dano; os projéteis voltam e somem (nenhum resta em `L.projeteis` depois de ~1 s).
- Combo Kusanagi: 5 acertos no mesmo alvo; só o último derruba.
- Extensão do Pescoço: alvo a ~160 px leva dano, cai e sobe; alvo a ~230 px não.
- Prisão de Serpentes: alvo no chão a ~100 px fica `amarrado`; alvo no ar não é pego; chefe fica com lentidão.
- Deslocamento Serpentino: o dono avança ≥ 100 px; nos primeiros quadros não leva dano; alvo cai.
- Serpente Gigante: nenhum dano antes do fim do telégrafo; 2 alvos na faixa (um a ~80, outro a ~280 px) caem; alvo fora da faixa (profundidade +80) não;
  o Orochimaru volta a `parado` e anda enquanto a serpente ainda ataca; ela não está em nenhuma lista de alvos e some; `limparCombate` a remove.
- Sen'ei Tajashu: 3 alvos em leque caem; cada alvo leva o dano uma vez só (sem somar os 5 projéteis).
- Regeneração: `I+O` com 30 liga; vida sobe 15% da máxima (sem passar do máximo); veneno/lentidão somem; defesa × 1,2 por 20 s; segunda vez na mesma fase não liga
  ("Só uma vez por fase"); sem chakra não liga.
- Edo Tensei: comando `I+O → trás → cima → L` com 45 liga; sem chakra não liga; cooldown 90; o Orochimaru anda durante; alvo parado a ~200 px leva ≥ 4 dos 6 ataques
  e fica `molhado` e `amarrado` em algum momento; tudo some em 10 s (± 0,3); `limparCombate('destruir')` no meio apaga figuras e ataques pendentes.
- Todas as baterias anteriores (18) continuam passando; `simular` com o Orochimaru em 2 fases sem erro; console limpo.
- Não registrar em CONTRATOS/ESTADO (o coordenador faz).

## 6. Fora do escopo
Orochimaru chefe (IA, disfarce de Shiore até 70%, serpente gigante ao fundo aos 30%, retirada), segundo secreto, Yamata no Orochi.

## 7. Arte pedida à Frente 1
Corpo: `erupcao_serpentes` (U), `seneijashu` (L, braços estendidos), `combo_kusanagi` (FJ), `extensao_pescoco` (CJ), `prisao_serpentes` (BJ, mão no chão),
`deslocamento_serpentino` (FK), `invocacao_serpente` (CK, selo com sangue), `seneitajashu` (BK), `regeneracao` (troca de pele), `edo_tensei` (selo).
Efeitos: `fx:serpente` (cobra em laço / cabeça), `fx:serpentes_chao`, `fx:pele_velha`, `fx:caixao_edo`, `fx:raizes`, `fx:agua_onda`; figuras de Hashirama e Tobirama (só visual).

## 8. Arte entregue pela Frente 2 (2026-12-05) — base do ajuste à arte
- Tiras do corpo prontas: `combo_kusanagi` (16q, célula 320×160, espada só da boca), `extensao_pescoco` (12q, 384×160; cabeça a ~190 px à frente; pico nos quadros 4–7), `seneijashu` (12q, 384×160; serpentes ~200 px à frente, quadros 3–9) — nessas três o personagem fica no CENTRO da célula.
- `erupcao_serpentes` (8q, serpentes em volta ~70 px já desenhadas), `prisao_serpentes` (8q, à frente), `seneitajashu` (12q, explosão de serpentes dos DOIS lados, ~90 px em volta), `deslocamento_serpentino` (8q, 224×160), `invocacao_serpente` (8q). Básicos do revelado, `disfarce_*`, `disfarce_revelar`, `fuga` também prontos.
- Ajuste pendente (Frente 4): caixas/tempos seguindo o alcance visual; desligar serpentes em código onde a tira já mostra; Tajashu vira explosão em volta (caixa x −90, largura 180) no jogável e no chefe (aviso em volta); tirar `provisorio`.
- Atualização (2026-12-05): `combo_kusanagi` 22 quadros a 20 fps (lâmina cresce 4–9, cheia 10–15, levantar a espada a partir do 16); `extensao_pescoco` 17 quadros a 14 fps (ida 2–5, alcance cheio 5–10, volta 10–13). Casar `inicio/ativo` com essas janelas no ajuste.

### Ajuste à arte (Frente 4, 2026-12-05) — durações e caixas finais
`inicio + ativo + recuperacao` = quadros da tira ÷ fps × 60 (testado em O1). Janelas em quadros de 60 Hz; tira = quadro 0-based × 60/fps.

| Slot | Golpe | Tira | inicio/ativo/recup. | Acerto / caixa final | Desenho em código |
|---|---|---|---|---|---|
| U | Erupção | 8q @12 = 40 | 15/14/11 | caixa x −70, larg. 140 (serpentes da tira nos q. 3–5 = 15–30) | `serpentes.invisivel` |
| L | Sen'eijashu | 12q @14 = 51 | 13/4/34 | projétil alcance 160 + saída 16 (ponta ~176 como a tira), vel. 430 (chega no q. 9 = 39) | `projetil.invisivel` |
| FJ | Combo Kusanagi | 22q @20 = 66 | 30/18/18 | 5 acertos a cada 4 quadros (30–46), lâmina cheia q. 10–15 (30–48); caixa larg. 100 (lâmina até ~108) | — |
| CJ | Extensão do Pescoço | 17q @14 = 73 | 9/4/60 | projétil vel. 950, alcance 155 + saída 14 (alcance ~189; tira 168), chega no q. 5 (21) | `projetil.invisivel` |
| BJ | Prisão | 8q @12 = 40 | 15/12/13 | caixa x 30, larg. 90 (serpentes da tira até ~75) | `serpentes.invisivel` |
| FK | Deslocamento | 8q @14 = 34 | 8/14/12 | caixa x 6, larg. 70, avanço 140 (corte nos q. 2–4) | — |
| CK | Serpente Gigante | 8q @10 = 48 | 24/4/20 | faixa de aviso e caixa como antes | folha `fx:orochimaru_gigante_morder` começa 20 q. antes do fim do telégrafo (bote = quadro 4) |
| BK | Sen'ei Tajashu | 12q @14 = 51 | 13/13/25 | **caixa x −90, larg. 180, prof. 40, alturaMax 90** (sem projétil; explosão nos q. 3–5 = 13–26) | `serpentes.invisivel` (reserva) |

Chefe: `animAtraso` = `inicio` do chefe − `inicio` do jogável (U 21, BJ 25, BK 17): o 1º quadro fica parado no aviso e a tira cai no acerto. Cérebro revelado: Tajashu só até 105 px.
Campos novos: `projetil.invisivel`, `serpentes.invisivel`, `animAtraso`, `fxAcerto`, `projetil.sprite` na forma `serpente` (ver relatório).
- Serpente invocada (CK): `largura` 320 → **240** (2026-12-05, pedido do usuário) para a faixa de dano bater com o bote da tira `fx:orochimaru_gigante_morder` (~230 px).
