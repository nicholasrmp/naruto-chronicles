# SPEC — Moveset do Zaku Abumi conforme DESIGN 4.24 (Lote 17, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.24 e o padrão dos Lotes 15–16 (Iruka, Dosu). Dados em `data/golpes/zaku.json` (acrescentar `"zaku"` em
`data/golpes/index.json`); código novo em `src/combat/TecnicasZaku.js`, ganchos finos em `Lutador.js` / `Projetil.js`.
`src/combat/Itens.js` é **só leitura** (não é da Frente 4): usar a API pública dele (`ItemChao`, `ItemArremessado`, `scene.itens`).
Design: médio/longo alcance, **pressão de ar**, mobilidade. **Sem amplificação nem forma, sem passiva**; tem **1 secreto**.
Sem arte: tudo `"provisorio": true` com o nome final de anim (§6).

**Ficha:** `data/characters/zaku.json` + roster pedidos à Frente 1 (2026-12-05). Se não existirem quando o teste rodar, o teste injeta a ficha mínima
no cache como na bateria do Dosu (`{ id: 'zaku', herda: 'genin', nome: 'Zaku Abumi', nomeCurto: 'Zaku', cor: '#8a7a5a' }`); não criar os arquivos.
Atributos (em `data/golpes/zaku.json`): `vida 920, ataque 98, defesa 22, velocidade 100, chakra 120, regenChakra 4`.

**Custos:** design 10/5/8/8/8/10/15/25 → escala em jogo: U 60, L 25, FJ 8, CJ 20, BJ 20, FK 25, CK 35, BK 50. Secreto 45, cooldown 90.
**Cooldowns:** 5/4/3/3/6/3/7/7 s. **Reusar** tudo que já existe: `acertos`/`parcial`, `investida`, `salto` + `projetil.vz`, `projetil.rajada` (Lote 15),
`explode`, `atravessa`, `lanca`/`noAr`, `superarmadura`, `caixa.x` negativo (onda dos dois lados, Lote 16), `anel` (Lote 16), secreto `tipo "golpe"` + `encadeia`.
Quebráveis de cenário (`src/stages/ObjetosCenario.js`) já fingem ser alvo: golpe/projétil que os alcança já os quebra — **não** mexer lá.

## 1. Mecânica nova: `sopro` (corrente de ar que mexe em objetos)

Campo `sopro` em golpe **ou** em projétil:
`sopro: { largura (120), profundidade (30), x (0), forca (420), duracao (1 = só no tique inicio; >1 = quadros contínuos), desvia (false), arrasta (0) }`
- Zona: retângulo à frente do dono (`x` a `x+largura` no sentido do `olhar`; `x` negativo = pega atrás também), `±profundidade` em y. No projétil,
  a zona é o próprio corpo do projétil (raio/profundidade dele) e vale enquanto ele voa.
- **Itens no chão (`scene.itens`, sem dono)** dentro da zona, pela massa:
  - `leve` (kunai, shuriken, pedra) → **lançado** como projétil do dono do sopro na direção da corrente (`ItemArremessado` ou `Projetil` com a forma do item),
    dano = `item.dano ?? 30`, some ao acertar (gasta o item, como o arremesso normal).
  - `pesado` (caixote, tronco, pedra grande) → se `forca ≥ 400`, vira arremesso em arco do dono (dano `item.dano ?? 70`, derruba, como o arremesso NTSD);
    abaixo disso só **desliza** `forca × 0,15` px na direção da corrente e continua no chão.
  - `arma` → tratada como `leve`.
  Item **na mão** de alguém não é afetado.
- `desvia: true`: projéteis **inimigos** "comuns" que entram na zona (sem `explode`, sem `atravessa`, não invocação) trocam de dono para o Zaku e
  invertem a direção (como devolvidos), com o mesmo dano.
- `arrasta: N` (px/s): inimigos na zona são empurrados continuamente na direção da corrente (sem estado de dano; chefe × 0,4).
- Nada disso cria entidade no chão nem toca vegetação (regra do projeto: sem mapa inflamável/físico complexo).

## 2. Golpes

| Slot | Golpe | Mecânica | cd | custo |
|---|---|---|---|---|
| U | **Explosão de Pressão** | Braços abertos para lados opostos: onda nos **dois lados** (`caixa.x: -100, largura: 200`, profundidade ~30, alturaMax 90), dano ~50, `derruba`, empurrão ~80 (radial), `sopro { x: -110, largura: 220, forca: 420 }`. | 5 | 60 |
| L | **Zankūha** | Uma palma: projétil de ar (`forma: "onda"` do Lote 16), alcance ~260, velocidade ~420, `atravessa: true` (pega todos os alinhados), dano ~35, empurrão ~40, `sopro { forca: 300 }` no projétil (leves no caminho são lançados; pesados só deslizam). | 4 | 25 |
| FJ | **Combo de Pressão** | 2 socos, joelho e 2 rajadas: `acertos: 5`, `intervaloAcerto` ~7, `empurraoParcial: 0`, `investida { desliza: 0 }`, `avanco` ~24. Dano ~14/14/18 corpo a corpo; os **2 últimos são rajadas** de alcance ~90 (caixa maior nos `parcial` 4º/5º, ou disparo curto) com dano ~18/34, o último `derruba` + empurrão ~70. | 3 | 8 |
| CJ | **Propulsão Ascendente** | Rajada no chão que lança o Zaku para cima (`salto { vz: 560, vx: 0, vxFrente: 30 }`) e acerta quem está perto na saída (`caixa.x: -40, largura: 80`, alturaMax 80): dano ~45, `derruba`, `lanca` ~360. Ele fica no ar e pode emendar o aéreo. | 3 | 20 |
| BJ | **Rajada Rasteira** | Rajada rente ao chão à frente: caixa `0..180`, profundidade ~24, `alturaMax` ~24 (pega só quem está no chão), dano ~40, `derruba`, `sopro { largura: 200, forca: 450 }` (**desloca objetos**: pesados viram arremesso). | 6 | 20 |
| FK | **Impulso de Ar** | Dash rápido ~150 px (`investida { desliza: 0 }`, `invencivel` ~8 quadros no começo, sem dano no corpo) e, ao fim do dash, rajada curta à frente (`encadeia` para `impulso_rajada`: projétil `onda` alcance ~120, dano ~40, empurrão ~50). | 3 | 25 |
| CK | **Bombardeio Aéreo** | Salto (`salto { vz: 480, vx: 0, vxFrente: 40 }`) e, no alto, **3 rajadas em diagonal para baixo** (`projetil.rajada { quantidade: 3, intervalo: 8 }`, `vz` negativo), cada uma explode no chão (`explode { raio: 40, dano: 30, empurrao: 16 }`), dano direto ~20. **Ajustável:** campo novo `rajada.ajustavel: true` — em cada disparo, segurar **frente** abre a diagonal (vx × 1,4, alcance maior), **trás** fecha (vx × 0,5, mais vertical), nada = padrão. | 7 | 35 |
| BK | **Zankūkyokuha** | Duas palmas: onda grande (`forma: "onda"`, raio ~18, profundidade ~40, escala visual 2), alcance ~320, velocidade ~380, `atravessa: true`, dano ~70, `derruba`, empurrão ~90, `sopro { forca: 520 }` no projétil (**lança leves e pesados**; quebráveis no caminho já quebram pelo acerto). | 7 | 50 |

- `I+O` sozinho não liga nada. Básicos (ataque1..3, corrida, aéreo) do modelo `genin`.

## 3. Secreto — Pressão Absoluta

```
"secretos": { "pressao_absoluta": { "nome": "Pressão Absoluta", "passos": ["frente", "frente", "jutsu"],
  "comando": "{defesa}+{chakra}, {frente}, {frente}, {jutsu}", "secreto": true, "tipo": "golpe",
  "custoChakra": 45, "cooldown": 90, "golpe": "pa_corrente", "golpes": { ... } } }
```
1. `pa_corrente` (~200 quadros ≈ 3,3 s): Zaku firme com as duas palmas à frente; `superarmadura`. Corrente contínua à frente:
   `sopro { largura: 260, profundidade: 40, forca: 520, duracao: 200, desvia: true, arrasta: 160 }` + acertos leves contínuos (`acertos: 10`,
   `intervaloAcerto: 20`, dano ~8, `empurraoParcial: 0`, sem derrubar, caixa igual à zona). **Corrente ajustável:** campo novo `sopro.ajustavel: true` —
   segurar cima/baixo move o centro da zona em y (±50 px do Zaku, 120 px/s), para varrer outra faixa de profundidade.
2. `pa_final` (~24 quadros): explosão final na zona da corrente (caixa `0..260`, profundidade 50), dano ~90, `derruba`, `lanca` ~300, empurrão ~90.
Total ≈ 4 s.

## 4. Aceite (teste novo `tools/testes/zaku_moveset.js` → `testarZaku()`, estilo das baterias do Iruka/Dosu)

- Os 8 slots disparam por tecla o golpe com o nome do design; custos e cooldowns conforme a tabela; `I+O` não liga nada.
- Explosão de Pressão: alvo atrás e alvo à frente caem; item leve atrás é lançado (para trás).
- Zankūha: 3 alvos alinhados levam dano; item leve no caminho vira projétil e um 4º alvo além dele leva o dano do item; pesado no caminho só desliza (continua em `scene.itens`, x mudou).
- Combo de Pressão: 5 acertos no mesmo alvo, o 5º derruba; o 4º/5º acertam a ~80 px.
- Propulsão Ascendente: o Zaku sai do chão (z > 60) e o alvo perto sobe e cai.
- Rajada Rasteira: alvo no chão cai, alvo no ar não leva; caixote (pesado) na zona vira arremesso e acerta um alvo atrás dele.
- Impulso de Ar: o Zaku avança ≥ 120 px; nos primeiros quadros não leva dano; a rajada final acerta alvo a ~100 px do ponto de chegada.
- Bombardeio: 3 disparos em quadros diferentes; 3 explosões; com **frente** seguro o 1º impacto cai mais longe que sem nada, com **trás** mais perto.
- Zankūkyokuha: derruba 2 alvos alinhados; lança um leve e um pesado; um quebrável de cenário no caminho quebra (se não houver quebrável na fase de teste, criar um pela API de `ObjetosCenario` sem editar o arquivo; se não der, registrar como não testado).
- Secreto: comando `I+O → frente → frente → L` com 45 liga; sem chakra não liga; cooldown 90; shuriken inimiga que entra na corrente vira do Zaku e acerta o inimigo; inimigo na corrente é arrastado (distância cresce) e leva ≥ 6 acertos; segurar **baixo** desloca a zona (alvo fora da faixa original passa a ser atingido); soco não interrompe; final derruba e lança; total 3,6–4,3 s.
- Todas as baterias anteriores (16) continuam passando; `simular` com o Zaku em 2 fases sem erro; console limpo.
- Não registrar em CONTRATOS/ESTADO (o coordenador faz).

## 5. Fora do escopo
IA do Zaku como chefe e os ataques coletivos da Equipe do Som (lote da IA). Física de objetos além do `sopro` (ricochete, empilhar, quebrar vegetação).

## 6. Arte pedida à Frente 1
Corpo: `explosao_pressao` (U, braços abertos), `zankuha` (L, uma palma), `combo_pressao` (FJ), `propulsao_ascendente` (CJ), `rajada_rasteira` (BJ),
`impulso_ar` + `impulso_rajada` (FK), `bombardeio_aereo` (CK, no ar mirando para baixo), `zankukyokuha` (BK, duas palmas), `pa_corrente`, `pa_final` (secreto).
Efeitos: `fx:ar_onda` (onda de ar translúcida), `fx:ar_corrente` (faixa de vento contínua, laço), `fx:ar_impacto` (explosão de ar no chão).
