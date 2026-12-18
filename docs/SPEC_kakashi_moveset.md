# SPEC — Moveset do Kakashi (Shippuden) conforme DESIGN 4.6 (Lote 21, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.6 e o padrão dos Lotes 12–19. Dados em `data/golpes/kakashi.json` (já existe com 2 golpes antigos: **substituir**);
código novo em `src/combat/TecnicasKakashi.js`, só ganchos finos em `Lutador.js` / `Projetil.js` / `Modos.js` / `ControleJogador.js` / `Status.js`.
Kakashi já está no roster (1200 Ryō) e tem `data/characters/kakashi.json` (herda genin). Decisão do usuário: **Kakashi é o do Shippuden**.
Sem arte: tudo `"provisorio": true` com o nome final de anim (§7).
Atributos (em `data/golpes/kakashi.json`): `vida 1200, ataque 118, defesa 30, velocidade 110, chakra 130, regenChakra 5`.

**Custos** (o design não dá números): U 50, L 25, FJ 35, CJ 25, BJ 30, FK 25, CK 40, BK 45. **Cooldowns:** U 5, L 4, FJ 6, CJ 4, BJ 6, FK 3, CK 7, BK 7 s.
**Reusar antes de criar:** Gōkakyū do Sasuke (`data/golpes/sasuke.json` → `jutsu`), o Chidori do Sasuke como esqueleto do Raikiri (`sequencia_baixo_pulo`: `carga`,
`corrida`, `brilho`, `elemento: "raio"`), `elemento` + status `molhado` (já multiplica dano de raio × 1,25 em `Status.js`), `ajudante` (`Clones.js`), `clones.embaixo`
(Clone Subterrâneo do Naruto), `contraChefe`, `prisao` (Lote 18: até N alvos), `imagens`, `explode`, `invencivelAte`, `avancoDir`/`avancoExato`, amplificação com `passos`,
`marcas: ["sharingan"]`, secreto com `requer`. **Todo golpe de raio leva `"elemento": "raio"`.**

## 1. Campos novos (pequenos; o coordenador registra em CONTRATOS)

- **`projetil.persegue: { giro (graus/s, 240), alcanceBusca (320), atraso (6 quadros) }`**: depois de `atraso`, o projétil vira em direção ao inimigo vivo mais próximo
  (em x/y; no máximo `giro`°/s); sem alvo segue reto. Para o Raijū Tsuiga. Forma nova **`"lobo"`** (lobo de raio em código, azul-branco, faíscas).
- **Forma de projétil `"dragao_agua"`** (dragão d'água em código: corpo ondulante azul com cabeça; raio grande ~22; deixa respingos).
- **`cabo: { ate (quadros) }`** (visual): linha elétrica tremendo entre a mão do dono e o `ajudante` enquanto o golpe dura até `ate`. Para o Raiden.
- **`cloneExplosivo: { atraso (quadros), explode: { raio, dano, empurrao, status? } }`**: no tique `inicio` deixa uma cópia do sprite do dono no ponto de partida
  (sem colisão, fora das listas de alvo — reusar o que a Kin fez com `imagens`), que pisca e explode depois de `atraso` (sub-evento `:ce`); o dono faz o próprio golpe (recuo).
- **`prisao.visual: "ninken"`** (estende o Lote 18): no lugar do anel de agulhas, cães ninja em código saindo do chão e mordendo o alvo.
- **Status `enterrado`** em `STATUS`: `{ duracao: 4, controle: true, preso: true, reaplicar: 'ignorar', imune: 6 }` — como `amarrado`, mas o corpo afunda até a cintura
  (sprite recortado/abaixado em código); chefe → **não** usa a tabela: o golpe tem `contraChefe { status: [], lanca: 380, derruba: true }` (golpe ascendente).
- **Amplificação com dreno:** `drenoChakra` (chakra/s enquanto ligada; ao zerar o chakra, desliga) e `duracao` máxima. `I+O` de novo com o modo ligado **desliga**
  (se já existir alternância, usar a mesma).
- **Buff `janelaDefesa`** (multiplica a janela da defesa precisa/Kawarimi — hoje 6 quadros — e a do contra, se houver). A "precisão" do design **não tem efeito**
  nesta versão (o jogo não tem erro de acerto); registrar como decisão.
- **Cópia (passiva `copia`)**, ver §4. **Comando novo `I+L`** (Defesa + Jutsu juntos) em `ControleJogador` → `L.usarCopia()`.
- **Secreto `encerra: ["mangekyo"]`** (ao acabar o secreto, desliga esses modos) e o campo de golpe **`kamui`** (§5).

## 2. Golpes (os mesmos com e sem Sharingan/Mangekyō — só mudam os buffs)

| Slot | Golpe | Mecânica | cd | custo |
|---|---|---|---|---|
| U | **Raijū Tsuiga** | Lobo de raio que persegue: `projetil { forma: "lobo", velocidade ~300, alcance ~420, raio 12, persegue { giro 240 } }`, `elemento raio`, dano ~55, `derruba`, `status paralisia 1 s`. | 5 | 50 |
| L | **Katon: Gōkakyū** | Copiar o `jutsu` do Sasuke (bola de fogo, queimadura) com dano ~45. | 4 | 25 |
| FJ | **Suiton: Suiryūdan** | Dragão d'água: `projetil { forma: "dragao_agua", velocidade ~360, alcance ~320, raio 22, profundidade 30, atravessa }`, dano ~50, `derruba`, `status: [{ tipo: "molhado", duracao: 5 }]`. | 6 | 35 |
| CJ | **Raiden** | Clone das sombras surge ~110 px à frente (`ajudante { x: 110 }`) e o cabo elétrico entre os dois varre: caixa `0..110`, profundidade ~24, `acertos: 3`, `intervaloAcerto` ~8, `elemento raio`, dano ~18 por acerto, o último `derruba`, `cabo { }`. | 4 | 25 |
| BJ | **Shinjū Zanshu** | Sai do chão sob o inimigo mais próximo à frente (≤ 200 px) e o puxa: reusar `clones.embaixo` / `semClone` com o golpe do clone: dano ~35, `status: [{ tipo: "enterrado", duracao: 4 }]`, `contraChefe { status: [], derruba, lanca 380 }`. Sem alvo, sai à frente. | 6 | 30 |
| FK | **Raiton Kage Bunshin** | Kakashi recua ~110 px (`avancoDir: -1`, `avancoExato`, `invencivelAte` ~10) e deixa o clone, que explode: `cloneExplosivo { atraso: 24, explode { raio 60, dano 50, empurrao 30, status paralisia 1 s } }`, `elemento raio`. | 3 | 25 |
| CK | **Ninken** | Até 4 inimigos à frente (≤ 260 px) presos pelos cães: `prisao { alcance 260, max 4, visual "ninken" }` (sem `segundo`), dano ~15, `status: [{ tipo: "amarrado", duracao: 5 }]` (chefe → lentidão pela tabela). | 7 | 40 |
| BK | **Raikiri** | Esqueleto do Chidori do Sasuke (`carga` segurando, `corrida` com dash e estocada no 1º alvo), mais forte: dano ~60 (×1,6 carregado), `acertos 2`, `quebraDefesa`, `derruba` no último, `elemento raio`, `status paralisia 1,5 s`. Brilho azul-branco. | 7 | 45 |

- Básicos (ataque1..3, corrida, aéreo) do modelo `genin`.

## 3. Amplificações — Sharingan e Mangekyō

```
"amplificacoes": {
  "sharingan": { "nome": "Sharingan", "passos": [], "comando": "{defesa}+{chakra}", "custoChakra": 10, "drenoChakra": 1, "duracao": 45, "cooldown": 10,
                 "marcas": ["sharingan"], "fx": null, "labaredas": false,
                 "buffs": { "danoJutsu": 1.15, "danoFisico": 1.2, "movimento": 1.1, "janelaDefesa": 1.5 } },
  "mangekyo":  { "nome": "Mangekyō Sharingan", "passos": ["baixo"], "comando": "{defesa}+{chakra}, {baixo}", "custoChakra": 20, "drenoChakra": 2, "duracao": 30, "cooldown": 20,
                 "marcas": ["sharingan", "mangekyo"], "fx": null, "labaredas": false, "proibe": ["sharingan"],
                 "buffs": { "danoJutsu": 1.25, "danoFisico": 1.3, "movimento": 1.15, "janelaDefesa": 1.75 } } }
```
Ligar o Mangekyō com o Sharingan ligado troca um pelo outro (sem cobrar o Sharingan de novo). Olho visual provisório: brilho vermelho no rosto (Sharingan) / vermelho-preto (Mangekyō).

## 4. Passiva — Cópia (Ninja Copiador)

`"passiva": { "nome": "Ninja Copiador", "copia": { "acrescimoCusto": 0.2 } }`.
- Com **Sharingan ou Mangekyō ligado**, quando o Kakashi faz a **defesa precisa** (Kawarimi do jogador / mesma janela, × `janelaDefesa`) contra um golpe **ninjutsu compatível**
  de um inimigo, ele **copia** o golpe: guarda uma cópia profunda do golpe em `L.copia` (substitui a anterior), dica `"Copiado: <nome>"`, evento HUD (`lutador:forma` não serve;
  usar `EV.DICA`; registrar se a Frente 3 quiser um ícone).
- **Compatível** = golpe com `projetil`, `explode` ou `custoChakra > 0` e que **não** tem `naoCopiavel: true`, não é de `secretos`, de `transformacoes` (forma), de
  invocação (`invocacao`, `serpenteGigante`, `clones` com `modo`) nem marcado `kekkeiGenkai`/`cla`. Golpe físico puro não copia.
  Marcar `naoCopiavel: true` nos golpes de clã/kekkei genkai já existentes que sejam ninjutsu de inimigo (ex.: gelo do Haku, se existir como inimigo).
- **`I+L`** (Defesa + Jutsu ao mesmo tempo): usa a cópia **uma vez** (depois `L.copia = null`), pagando `custoChakra × 1,2` (arredondado); sem cópia ou sem chakra: dica e nada.
  A anim é a do golpe copiado se o Kakashi a tiver, senão `jutsu`. O golpe vira do Kakashi (equipe, dono, evento próprio).

## 5. Secreto — Kamui

```
"secretos": { "kamui": { "nome": "Kamui", "passos": ["tras", "frente", "jutsu"], "comando": "{defesa}+{chakra}, {tras}, {frente}, {jutsu}",
  "secreto": true, "tipo": "golpe", "requer": ["mangekyo"], "encerra": ["mangekyo"], "custoChakra": 40, "cooldown": 90, "golpe": "kamui", "golpes": { "kamui": { ... } } } }
```
Golpe `kamui` (~120 quadros): Kakashi parado, `superarmadura`. Campo **`kamui: { alcance (300), raio (90), quadros (100), puxa (140 px/s), acertos (6), dano (22) }`**:
- No tique `inicio` mira **automaticamente** o inimigo vivo mais próximo à frente (≤ `alcance`, |dy| ≤ 60); sem alvo, o centro fica `alcance × 0,6` à frente.
- Vórtice em código (espiral roxo-preta girando) no centro por `quadros`; inimigos no `raio` são **puxados** para o centro (`puxa` px/s, chefe × 0,3) e levam
  `acertos` acertos de `dano` espalhados (sub-eventos `:k<n>`, `elemento` nenhum).
- **Comum que morre por ele some** (encolhe e gira para dentro do vórtice, sem corpo no chão; ainda conta como derrotado). **Chefe**: só dano, nunca instakill.
- **Absorve** projéteis inimigos que entram no raio (somem, inclusive os com `atravessa`) e **objetos frágeis** de cenário no raio (quebram/somem — usar a API
  que os quebráveis já têm para golpe; não editar `src/stages`).
- Ao acabar, desliga o Mangekyō (`encerra`).

## 6. Aceite (teste novo `tools/testes/kakashi_moveset.js` → `testarKakashi()`)

- Os 8 slots disparam por tecla o golpe com o nome do design; custos e cooldowns conforme a tabela; os golpes antigos ("Mil Anos de Dor", "Corte Relâmpago") sumiram.
- Raijū Tsuiga: alvo deslocado em profundidade (+40) e à frente é atingido (o lobo curva); sem `persegue` um projétil igual erraria (controle negativo).
- Gōkakyū: queimadura no alvo.
- Suiryūdan: 2 alvos alinhados caem e ficam `molhado`; em seguida o Raijū/Raikiri neles causa 1,25× o dano de um alvo seco.
- Raiden: alvo entre o Kakashi e o clone leva 3 acertos e cai; alvo além de 130 px não.
- Shinjū Zanshu: alvo comum fica `enterrado` ~4 s (não age; golpe dele é cancelado) e é imune por 6 s depois; chefe não fica enterrado, sobe (z > 0) e cai.
- Raiton Kage Bunshin: Kakashi recua ≥ 90 px; não leva dano nos primeiros quadros; ~24 quadros depois a explosão no ponto de saída derruba alvo ali; o clone não é alvo.
- Ninken: 4 alvos à frente ficam `amarrado` 5 s; um 5º mais longe não; chefe fica com lentidão.
- Raikiri: com carga, dano maior que sem; alvo defendendo tem a defesa quebrada; paralisia.
- Sharingan: `I+O` com 10 liga; o chakra cai ~1/s (sem contar regeneração parado — medir com regeneração zerada); desliga sozinho em 45 s ou ao zerar o chakra; `I+O` de novo desliga;
  buffs aplicados (dano de jutsu ×1,15 medido); janela de defesa precisa maior (um golpe a 8 quadros, que falha sem Sharingan, vira defesa precisa com ele).
- Mangekyō: `I+O → baixo` com 20 liga e troca o Sharingan; dreno 2/s; buffs ×1,25/×1,3; 30 s.
- Cópia: com Sharingan, defesa precisa contra a Bola de Fogo de um inimigo (ou um projétil de jutsu de teste) → `L.copia` com o nome dele e dica; `I+L` dispara o golpe
  copiado pelo Kakashi (projétil dele, acerta inimigo), cobra custo × 1,2 e limpa a cópia; segunda vez `I+L` não faz nada. Sem Sharingan não copia. Golpe físico não copia.
  Golpe com `naoCopiavel`/de forma/de secreto não copia.
- Kamui: sem Mangekyō não liga; com Mangekyō e 40 de chakra liga; puxa o alvo (distância ao centro diminui); ≥ 5 acertos; comum com pouca vida some (sem sprite no chão, conta
  derrotado); chefe perde vida e continua vivo mesmo com vida baixa; projétil inimigo que entra some; Mangekyō desliga ao fim; `limparCombate('destruir')` no meio apaga o vórtice.
- Lições dos juízes: nada de assert que passa de qualquer jeito; interrupção/morte com `receberGolpe` real; entidades fora das listas de alvo testadas também com golpe corpo a corpo.
- Todas as baterias anteriores (21, incluindo `testarSkins` e `testarOrochimaruChefe`) continuam passando; `simular` com o Kakashi em 2 fases sem erro; console limpo.
- Não registrar em CONTRATOS/ESTADO (o coordenador faz).

## 7. Arte pedida (Frente 1)
Corpo: `raiju_tsuiga` (U), `katon` (L), `suiryudan` (FJ, selos), `raiden` (CJ), `shinju_zanshu` (BJ, saindo do chão), `raiton_bunshin` (FK, recuo), `ninken` (CK, mão no chão),
`raikiri_carga`, `raikiri_correr`, `raikiri` (BK), `kamui` (secreto, mão no olho), `copia` (I+L, pose de selo).
Efeitos: `fx:lobo_raio`, `fx:dragao_agua`, `fx:cabo_raio`, `fx:ninken`, `fx:raikiri`, `fx:kamui` (vórtice). Olhos: Sharingan e Mangekyō (só visual no rosto).

## 8. Fora do escopo
Raikiri Duplo (sugestão futura do design). IA do Kakashi como inimigo/chefe.
