# SPEC — Moveset do Dosu Kinuta conforme DESIGN 4.23 (Lote 16, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.23 e o padrão dos Lotes 12–15 (Sasuke, Sakura, Iruka). Dados em `data/golpes/dosu.json`
(acrescentar `"dosu"` em `data/golpes/index.json`); código novo de técnica em `src/combat/TecnicasDosu.js` (como `TecnicasIruka.js`),
só ganchos finos em `Lutador.js` / `Projetil.js` / `Status.js`.
Design: curto/médio alcance, **quebra guarda**, vibração. **Sem amplificação nem forma**; tem **1 secreto** e **1 passiva**.
Sem arte: tudo `"provisorio": true` com o nome final de anim (§5).

**Ficha:** o Dosu ainda não tem `data/characters/dosu.json` nem entrada em `data/roster.json` (são da Frente 1; pedido feito em 2026-12-05).
Se ainda não existirem quando o teste rodar, o teste injeta a ficha mínima no cache **antes** de criar o lutador
(`scene.cache.json.add('char:dosu', { id: 'dosu', herda: 'genin', nome: 'Dosu Kinuta', nomeCurto: 'Dosu', cor: '#7a6a55' })`) — não criar os arquivos da Frente 1.
Atributos (em `data/golpes/dosu.json`): `vida 1000, ataque 100, defesa 28, velocidade 95, chakra 110, regenChakra 4`.

**Custos:** design 10/5/8/8/10/12/15/22 convertido para a escala em jogo (Naruto/Sasuke/Iruka): U 60, L 25, FJ 8, CJ 20, BJ 25, FK 25, CK 35, BK 45.
**Cooldowns:** os de todos por slot (5/4/3/3/6/3/7/7 s). **Reusar:** `acertos`/`parcial`, `investida {desliza 0}`, `empurraoParcial`, `lanca`/`noAr`,
`projetil` (`atravessa`, `rajada` do Lote 15), `quebraDefesa`, `superarmadura`, `status`, `secretos` tipo `"golpe"` com `encadeia`, `fxGolpe`.

## 1. Campos novos (pequenos, registrar em CONTRATOS §1.2)

- **`danoGuarda`** (golpe ou projétil, padrão 1): multiplica o quanto um golpe **defendido** gasta da guarda (`this.guarda -= g.dano * (g.danoGuarda ?? 1)`
  em `receberGolpe`). É o "quebra guarda" do Dosu sem virar `quebraDefesa` em tudo.
- **`empurraRadial: true`** (golpe): o empurrão sai na direção **do atacante para o alvo** (pelo `x`; alvo exatamente em cima → lado do `olhar`),
  e não pelo lado para onde o atacante olha. Para ondas em volta do corpo.
- **`caixa.emVolta: true`**: a caixa cobre os dois lados do corpo (`x` de −largura/2 a +largura/2 em relação ao centro, ignorando o `olhar`).
  Se a caixa atual já aceita `x` negativo com o mesmo efeito, usar isso e não criar o campo (dizer no relatório).
- **`projetil.rajada.cresce` / `projetil.rajada.perde`** (estende a rajada do Lote 15): o disparo *i* (0, 1, 2…) sai com `raio`, `profundidade`,
  `alturaMax` e escala visual × `(1 + cresce·i)` e dano × `(1 − perde·i)` (mínimo 0,1).
- **Status `surdez`** em `STATUS` (Status.js): `{ duracao: 2, valor: 0.75, reaplicar: 'renovar', imune: 0 }` — **velocidade de ataque** do alvo × `valor`
  (os quadros `inicio/ativo/recuperacao` do golpe dele ficam mais longos, pelo mesmo caminho do buff `velAtaque`; vale também para a IA).
  Não é `controle`; chefe pega igual. Visual provisório: ondinhas sobre a cabeça (tinta/Graphics).
- **`passiva.statusFinalizador`** (ver §3).

## 2. Golpes

| Slot | Golpe | Mecânica | cd | custo |
|---|---|---|---|---|
| U | **Ressonância Sonora** | Onda circular em volta do Dosu: `caixa.emVolta` (largura ~150, profundidade ~40, alturaMax 90), `empurraRadial`, dano ~45, `empurrao` ~60, **interrompe** (stagger normal; **não** derruba), `danoGuarda: 2`. Pega quem está atrás também. Visual provisório: anel que expande (Graphics). | 5 | 60 |
| L | **Kyōmeisen** | Soco do braço direito cuja onda alcança sem contato: projétil curto **invisível/onda** (`forma: "onda"`, alcance ~120, velocidade alta ~600, `atravessa: true`, raio 10), dano ~40, `danoGuarda: 2.5`, sem derrubar. Corpo parado no lugar (sem avanço). | 4 | 25 |
| FJ | **Combo Ressonância** | Soco esquerdo, joelho, cotovelo, amplificador, explosão: `acertos: 5`, `intervaloAcerto` ~7, `empurraoParcial: 0`, `investida { desliza: 0 }`, `avanco` ~30. Dano ~14/14/16/18 e o último ~40 com `derruba`, `quebraDefesa: true` e um `explode` pequeno (raio ~40, dano ~20, empurrão 14) no alvo. | 3 | 8 |
| CJ | **Impacto Ascendente** | Launcher: gancho de baixo para cima, dano ~55, `derruba`, `lanca` ~380, `noAr`, caixa alta (alturaMax ~110). Igual ao Chute Ascendente da Sakura no esqueleto. | 3 | 20 |
| BJ | **Vibração Subterrânea** | Soco no chão; onda rasteira segue à frente pelo solo (`projetil` `forma: "onda_solo"`, alcance ~220, velocidade ~380, `atravessa: true`, `alturaMax` ~16 → **só pega quem está no chão**), dano ~45, `derruba`. Alvo no ar (pulo) não é atingido. | 6 | 25 |
| FK | **Investida Sonora** | Avanço ~130 px com o braço à frente: `investida { desliza: 0 }`, para no 1º alvo, dano ~60, `quebraDefesa: true` (atravessa a defesa convencional), `derruba`. | 3 | 25 |
| CK | **Onda de Frequência** | 3 ondas seguidas à frente que crescem e perdem força: `projetil.rajada { quantidade: 3, intervalo: 10, cresce: 0.4, perde: 0.3 }`, `forma: "onda"`, alcance ~240, velocidade ~320, `atravessa: true`, dano base ~40 (→ 40/28/16), `danoGuarda: 1.5`. | 7 | 35 |
| BK | **Ruptura Auditiva** | Explosão sonora de curto alcance: `caixa.emVolta` (largura ~110, profundidade ~32), dano ~60, `empurraRadial`, `empurrao` ~30, **`status: [{ tipo: "desorientacao", duracao: 3 }]`** (a tabela já converte em stagger no chefe). | 7 | 45 |

- `I+O` sozinho não liga nada (sem amplificação/forma).
- Os golpes básicos (ataque1..3, corrida, aéreo) ficam os do modelo `genin`.

## 3. Passiva — Eco Residual

`passiva: { nome: "Eco Residual", statusFinalizador: { tipo: "surdez", duracao: 2 } }`.
- **Finalizador** = acerto de golpe do Dosu que **derruba** (inclui o último acerto de combos com `parcial`, o `explode` do FJ não conta à parte).
  Ao acertar um finalizador num `Lutador` com `status`, aplica `surdez` (velocidade de ataque × 0,75 por 2 s).
- Hoje o `passiva` do Iruka (`TecnicasIruka.js`) trata `vidaAliado/buffs/defesa/antiInterrupcao`; esta passiva não liga nem desliga: só o gancho
  no acerto. Não mexer no comportamento da passiva do Iruka.

## 4. Secreto — Ressonância Máxima

```
"secretos": { "ressonancia_maxima": { "nome": "Ressonância Máxima", "passos": ["frente", "baixo", "jutsu"],
  "comando": "{defesa}+{chakra}, {frente}, {baixo}, {jutsu}", "secreto": true, "tipo": "golpe",
  "custoChakra": 45, "cooldown": 90, "golpe": "rm_carga", "golpes": { ... } } }
```
Cadeia de ~4 s no total (`encadeia`):
1. `rm_carga` (~40 quadros): Dosu ergue o braço e carrega; `superarmadura`, sem caixa. Efeito de carga **só no chão** (regra do projeto: 4 quadros de corpo, nada de aura alta/anel).
2. `rm_pulso` (~150 quadros ≈ 2,5 s): ondas contínuas em volta — `caixa.emVolta` (largura ~240, profundidade ~50), `acertos: 10`, `intervaloAcerto: 15`,
   dano ~14 por acerto, `quebraDefesa: true`, `empurraoParcial: 0`, `superarmadura`, `status desorientacao 3 s` (aplicado no 1º acerto; `reaplicar: ignorar` cuida do resto). Sem derrubar nos parciais.
3. `rm_final` (~20 quadros): estouro final, `caixa.emVolta` (largura ~240), dano ~90, `derruba`, `lanca` ~420, `empurraRadial`, `empurrao` ~70 (arremesso). Conta como finalizador (surdez).

## 5. Aceite (teste novo `tools/testes/dosu_moveset.js` → `testarDosu()`, estilo dos anteriores, com NCT)

- Os 8 slots disparam por tecla o golpe com o nome do design; custos e cooldowns conforme a tabela; `I+O` não liga nada.
- `danoGuarda`: alvo defendendo leva o Kyōmeisen e perde 2,5× o dano em guarda (e um golpe sem o campo continua gastando 1×).
- Ressonância Sonora: alvo **atrás** do Dosu é atingido e empurrado para longe dele (x aumenta a distância); alvo da frente também; ninguém cai.
- Kyōmeisen: alvo a ~100 px (sem contato) leva dano; dois alvos em linha levam os dois.
- Combo Ressonância: 5 acertos no mesmo alvo; só o último derruba; alvo defendendo tem a defesa quebrada no último.
- Impacto Ascendente: alvo sobe (z > 0) e cai.
- Vibração Subterrânea: alvo no chão a ~180 px cai; alvo no meio de um pulo (z alto) não leva dano.
- Investida Sonora: alvo defendendo de frente leva o dano inteiro (quebra) e cai.
- Onda de Frequência: 3 disparos em quadros diferentes (~10 de intervalo), o 3º maior que o 1º, dano 40/28/16 (±arredondamento).
- Ruptura Auditiva: alvo comum `desorientacao`; chefe não fica desorientado (vira stagger).
- Passiva: depois do FJ completo o alvo tem `surdez`; o golpe dele dura ~1/0,75× mais quadros; golpe que não derruba não aplica.
- Secreto: comando `I+O → frente → baixo → L` com 45 de chakra liga; cadeia carga → pulso → final em ~4 s; alvo defendendo perde a defesa,
  fica desorientado, leva ≥ 8 acertos e é lançado no fim; o Dosu não é interrompido por soco durante a carga/pulso; sem chakra não liga; cooldown 90.
- Todas as baterias anteriores (15) continuam passando; `simular` com o Dosu em 2 fases sem erro; console limpo.
- Campos novos em CONTRATOS §1.2 (`danoGuarda`, `empurraRadial`, `caixa.emVolta`, `rajada.cresce/perde`, status `surdez`, `passiva.statusFinalizador`).

## 6. Arte pedida à Frente 1
Corpo: `ressonancia` (U), `kyomeisen` (L), `combo_ressonancia` (FJ), `impacto_ascendente` (CJ), `vibracao_subterranea` (BJ), `investida_sonora` (FK),
`onda_frequencia` (CK), `ruptura_auditiva` (BK), `rm_carga`, `rm_pulso`, `rm_final` (secreto).
Efeitos: `fx:onda_som` (anel que expande), `fx:onda_solo` (rachadura/ondulação rasteira), `fx:kyomeisen` (onda curta do soco), `fx:surdez` (ondinhas na cabeça).
Ficha `data/characters/dosu.json` + entrada no roster (desbloqueio a decidir pela Frente 3).

## 7. Fora do escopo
IA do Dosu como chefe da Floresta e os ataques coletivos da Equipe do Som (5.1) — ficam para o lote da IA por arquétipo com a Frente 2.
