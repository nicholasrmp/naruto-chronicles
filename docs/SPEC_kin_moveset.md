# SPEC — Moveset da Kin Tsuchi conforme DESIGN 4.25 (Lote 18, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.25 e o padrão dos Lotes 14–17 (Sakura, Iruka, Dosu, Zaku). Dados em `data/golpes/kin.json` (acrescentar `"kin"` em
`data/golpes/index.json`); código novo em `src/combat/TecnicasKin.js`, só ganchos finos em `Lutador.js` / `Projetil.js` / `Modos.js`.
Design: médio/longo alcance, **senbons, fios e sinos**, controle de área e ilusão. **Sem amplificação nem forma, sem passiva**; tem **1 secreto**.
Sem arte: tudo `"provisorio": true` com o nome final de anim (§6).

**Ficha:** `data/characters/kin.json` + roster pedidos à Frente 1 (2026-12-05). Se não existirem quando o teste rodar, o teste injeta a ficha mínima
no cache como nas baterias do Dosu/Zaku (`{ id: 'kin', herda: 'genin', nome: 'Kin Tsuchi', nomeCurto: 'Kin', cor: '#5a4a6a' }`); não criar os arquivos.
Atributos (em `data/golpes/kin.json`): `vida 850, ataque 92, defesa 18, velocidade 112, chakra 120, regenChakra 4`.

**Custos:** design 8/4/6/8/8/8/12/20 → escala em jogo: U 50, L 20, FJ 6, CJ 20, BJ 20, FK 20, CK 30, BK 45. Secreto 40, cooldown 90.
**Cooldowns:** 5/4/3/3/6/3/7/7 s. **Reusar** tudo que já existe: `projetil` (`quantidade`/`espalhamento`/`eventoProprio`, `vz`, `rajada`), `acertos`/`parcial`,
`lanca`/`noAr`, `salto`, `invencivelAte`, `avancoDir`/`avancoExato`, `encadeia` (Lote 17), `armadilha` (Lote 14), `anel` (Lote 16), status `desorientacao`,
secreto `tipo: "estado"` (Lote 12/13). Forma de projétil para senbon: se não houver, `forma: "senbon"` (agulha fina em código, raio 3) — ou `kunai` com escala menor; dizer no relatório.

## 1. Campos novos (pequenos; o coordenador registra em CONTRATOS)

- **`imagens: { quantidade (2), quadros (40), distancia (40), alfa (0.45), segue (false) }`** (golpe): no tique `inicio`, cópias translúcidas do sprite da dona
  (mesma anim/quadro do momento, `alfa`, tinta lilás leve) surgem em volta dela (espalhadas em x/y a `distancia`), **sem colisão, sem vida, não são alvo**,
  não entram em `scene.inimigos`/listas de alvo, e somem em fade depois de `quadros`. `segue: true` = acompanham a dona (offset fixo). Só visual.
  Some se a dona morrer e em `limparCombate`.
- **`armadilha.acerto: { dano, derruba, status?, atordoamento? }`** (estende a armadilha do Lote 14): armadilha **de fio** — quando um lutador inimigo entra no
  `gatilho`, em vez de `explode` só **ele** (o 1º que disparou) leva o acerto (sub-evento `:f`), e a armadilha some. Sem `acerto` continua explodindo como hoje.
  `armadilha.forma: "fio"` = visual em código (dois pinos e uma linha fina rente ao chão). `max` vale por dona.
- **`sinos: { pontos [60,120,180], duracao (5 s), intervalo (60 quadros), raio (45), dano (6), atordoamento (16) }`** (golpe): no tique `inicio` crava um sino
  no chão em cada `pontos[i]` px à frente (mesmo y da dona) — `Projetil` parado `entidade: true` em `L.projeteis`, como a armadilha. A cada `intervalo` quadros
  cada sino solta um **pulso** (anel do Lote 16, raio `raio`): lutador inimigo no chão (z ≤ 30) no raio leva `dano` e vai a `dano` com `atordoamento` quadros
  (interrompe golpe/carga); chefe só leva o dano. Cada pulso de cada sino é sub-evento próprio (`:s<i>:<k>`). Novo uso remove os sinos anteriores (um conjunto por dona).
  Somem no fim da `duracao`, na morte da dona e em `limparCombate`.
- **`prisao: { alcance (220), max (3), raio (40), segundaEm (36), segundo: { dano, derruba, lanca? } }`** (golpe, sem caixa): no tique `inicio` escolhe até `max`
  inimigos vivos mais próximos **à frente** dentro de `alcance` (x) e ±40 de profundidade; em volta de cada um surge um anel de agulhas (visual em código, `raio`).
  Cada alvo leva logo o acerto do próprio golpe (dano/status do golpe, sub-evento `:g<i>`); `segundaEm` quadros depois, a segunda rajada (campos de `segundo`,
  sub-evento `:g<i>b`). Se a dona for interrompida antes, a segunda rajada é cancelada (como a `rajada`). Sem alvo: o golpe sai sem efeito (gasta o custo).
- **Secreto de estado com imagens que atiram** (estende `tipo: "estado"`):
  `imagens: { quantidade (3), distancia (50), alfa, disparo: { intervalo (45 quadros), golpe: "<golpe local>" }, final: "<golpe local>" }` — enquanto o estado dura,
  as imagens (as mesmas do campo acima, `segue: true`) ficam em volta da Kin; a cada `intervalo` cada imagem dispara o `golpe` local (projétil) **a partir da posição
  dela**, mirando o inimigo vivo mais próximo (dono do projétil = a Kin, evento próprio por disparo). Ao acabar o estado **por tempo**, cada imagem e a Kin
  soltam o golpe `final` (pulso em volta de cada uma) e as imagens somem. Interrompido por morte/`limparCombate`: some tudo sem pulso.
  A Kin fica livre (anda e usa os golpes normais) durante o estado.

## 2. Golpes

| Slot | Golpe | Mecânica | cd | custo |
|---|---|---|---|---|
| U | **Ilusão dos Sinos** | Balança o sino: onda em volta (`caixa.x: -90, largura: 180`, profundidade ~40, alturaMax 90), dano ~20, `status: [{ tipo: "desorientacao", duracao: 3 }]` (chefe → stagger pela tabela), sem derrubar, `anel` (2 ondas) + `imagens { quantidade: 2, quadros: 50 }`. | 5 | 50 |
| L | **Senbons em Leque** | 3 senbons em leque: `projetil { quantidade: 3, espalhamento ~14, velocidade ~460, alcance ~300, raio 3, eventoProprio }`, dano ~18 cada, empurrão 2, sem derrubar. Rápido (início ~8). | 4 | 20 |
| FJ | **Dança das Agulhas** | Cortes e chutes: `acertos: 5`, `intervaloAcerto` ~7, `empurraoParcial: 0`, `investida { desliza: 0 }`, `avanco` ~28. Dano ~12/12/14/14 e o último ~34 com `derruba` e `lanca` ~340 (lançamento). | 3 | 6 |
| CJ | **Chuva de Senbons** | Salto curto (`salto { vz: 420, vx: 0, vxFrente: 30 }`) e, no alto, leque de senbons em **diagonal para baixo** à frente: `projetil { quantidade: 5, espalhamento ~10, vz` negativo (~−260), velocidade ~380, `eventoProprio` }`, dano ~16 cada, sem explodir. Some ao tocar o chão. | 3 | 20 |
| BJ | **Armadilha de Fios** | Arma um fio no chão ~50 px à frente: `armadilha { forma: "fio", gatilho 26, duracao 12, max 3, frente 50, acerto { dano ~40, derruba } }`. Só o 1º que passa cai; máximo 3 fios (o 4º remove o mais antigo). | 6 | 20 |
| FK | **Deslocamento Silencioso** | Esquiva para **trás** ~110 px (`avancoDir: -1`, `avancoExato`, `invencivelAte` ~14), deixa `imagens { quantidade: 1, quadros: 40 }` no ponto de saída e, ao fim, `encadeia` para `ds_senbons` (2 senbons à frente, dano ~20 cada, alcance ~260). | 3 | 20 |
| CK | **Senbons Sonoros** | Arremessa 3 senbons com sino que cravam no chão: `sinos { pontos: [60,120,180], duracao: 5, intervalo: 60, raio: 45, dano: 6, atordoamento: 16 }`. Sem caixa própria. | 7 | 30 |
| BK | **Prisão Sonora** | Agulhas cercam até 3 alvos à frente: `prisao { alcance 220, max 3, raio 40, segundaEm 36, segundo { dano ~45, derruba, lanca ~260 } }`; 1º acerto dano ~25 + `desorientacao 3 s`. | 7 | 45 |

- `I+O` sozinho não liga nada. Básicos (ataque1..3, corrida, aéreo) do modelo `genin`.

## 3. Secreto — Sinfonia da Ilusão

```
"secretos": { "sinfonia_ilusao": { "nome": "Sinfonia da Ilusão", "passos": ["tras", "cima", "jutsu"],
  "comando": "{defesa}+{chakra}, {tras}, {cima}, {jutsu}", "secreto": true, "tipo": "estado", "duracao": 8,
  "custoChakra": 40, "cooldown": 90,
  "imagens": { "quantidade": 3, "distancia": 50, "alfa": 0.5, "disparo": { "intervalo": 45, "golpe": "si_senbon" }, "final": "si_pulso" },
  "golpes": { "si_senbon": { ...projétil 1 senbon, dano ~10, alcance ~300... }, "si_pulso": { ...caixa em volta (x -70, largura 140), dano ~40, desorientacao 2 s, derruba... } } } }
```
(Conferir o nome do passo "trás" usado pelos `passos` existentes — `tras` ou `atras` — em `ControleJogador`/`Modos` e usar o mesmo.)
8 s de estado: 3 imagens sem colisão nem vida em volta da Kin disparam senbons automáticos no inimigo mais próximo (~10 disparos cada);
a Kin anda e luta livre; no fim, pulso em volta da Kin e de cada imagem.

## 4. Aceite (teste novo `tools/testes/kin_moveset.js` → `testarKin()`, estilo das baterias do Dosu/Zaku)

- Os 8 slots disparam por tecla o golpe com o nome do design; custos e cooldowns conforme a tabela; `I+O` não liga nada.
- Ilusão dos Sinos: alvo atrás e alvo à frente ficam `desorientacao`; ninguém cai; surgem 2 imagens que **não** estão em nenhuma lista de alvos e somem depois.
- Senbons em Leque: 3 projéteis; 3 alvos em profundidades diferentes (leque) levam dano.
- Dança das Agulhas: 5 acertos no mesmo alvo; só o último derruba e o alvo sobe (z > 0).
- Chuva de Senbons: a Kin sai do chão; ≥ 3 senbons acertam um alvo no chão à frente (~100 px); os projéteis somem ao tocar o chão.
- Armadilha de Fios: 2 inimigos passando um atrás do outro → só o 1º cai e o fio some; com 4 fios armados ficam 3; fio some no fim da duração; `limparCombate` remove.
- Deslocamento Silencioso: a Kin recua ≥ 90 px; nos primeiros quadros não leva dano; deixa 1 imagem; os senbons do fim acertam alvo à frente.
- Senbons Sonoros: 3 sinos no chão; alvo comum parado num sino leva ≥ 3 pulsos em ~3,5 s e é interrompido (sai do golpe que fazia); chefe leva o dano e não é interrompido;
  sinos somem em ~5 s; novo uso troca o conjunto.
- Prisão Sonora: 3 alvos à frente levam o 1º acerto e ficam desorientados; ~36 quadros depois levam o 2º e caem; um 4º alvo mais longe não é pego;
  se a Kin for interrompida logo depois do 1º, não há 2º.
- Secreto: comando `I+O → trás → cima → L` com 40 liga; sem chakra não liga; cooldown 90; 3 imagens seguem a Kin, sem colisão (golpe inimigo e projétil passam por elas);
  inimigo a ~200 px leva ≥ 8 senbons em 8 s; a Kin consegue andar e usar o L durante; no fim do tempo o pulso derruba um alvo perto de uma imagem; total 7,8–8,3 s;
  `limparCombate('destruir')` no meio apaga imagens e sinos sem pulso.
- Todas as baterias anteriores (17) continuam passando; `simular` com a Kin em 2 fases sem erro; console limpo.
- Não registrar em CONTRATOS/ESTADO (o coordenador faz).

## 5. Fora do escopo
IA da Kin como chefe (flanquear, armar armadilhas) e os ataques coletivos da Equipe do Som (lote da IA).

## 6. Arte pedida à Frente 1
Corpo: `ilusao_sinos` (U), `senbons_leque` (L), `danca_agulhas` (FJ), `chuva_senbons` (CJ, no ar), `armadilha_fios` (BJ, agachada), `deslocamento_silencioso` +
`ds_senbons` (FK), `senbons_sonoros` (CK), `prisao_sonora` (BK), `si_invocar` e `si_pulso` (secreto).
Efeitos: `fx:senbon` (agulha), `fx:sino` (sino cravado, laço de balanço), `fx:fio` (fio no chão), `fx:anel_agulhas` (agulhas em círculo), `fx:pulso_sino` (onda curta).
