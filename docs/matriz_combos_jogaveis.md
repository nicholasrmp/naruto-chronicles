# Matriz de estilo de combo dos 14 jogáveis (Frente 1, 2026-12-07)

Pedido do usuário (/goal): "o estilo de combo de cada um deve ser diferente e único". Esta matriz foi lida direto de
`data/golpes/<id>.json` (com a herança de `data/characters/_modelos/genin.json`), por script, e não de memória.

Legenda das sequências (NTSD): FJ = `sequencia`, CJ = `sequencia_cima`, BJ = `sequencia_baixo`, FK = `sequencia_pulo`,
CK = `sequencia_cima_pulo`, BK = `sequencia_baixo_pulo`, L = `jutsu`, U = `especial`.

## 1. Combo básico (A, A, A…) e identidade de cada um

| Ninja | Cadeia A (golpes · início do 1º · alcance) | Fecho da cadeia | Identidade do combo (o que só ele faz) |
|---|---|---|---|
| Naruto | 3 · q8 · 42 | Chute alto | Brawler de clones: Kage Bunshin, Rendan em cerco, clone subterrâneo, arremesso de clone, Sapo; Manto da Raposa |
| Sasuke | 4 · q4 · 30–40 | Chute ascendente que **lança** | Fogo à distância (Gōkakyū, Hōsenka, Ryūka), fios de aço que marcam, Chidori; Selo 2 |
| Sakura | 3 · q4 · 28 | Chute frontal de **empurrão** forte | Força bruta (SHANNARŌ quebra guarda), armadilha explosiva, genjutsu de pétalas + Kai |
| Iruka | 3 · q3 · 34–42 | Rasteira que derruba | Suporte: passiva Instinto de Professor (buff de aliado), Barreira, Contenção, Substituição com contra-ataque |
| Kakashi | 3 · q6 · 44–50 | Chute giratório de costas (empurrão 70) | Copiador (passiva copia golpes), três elementos (água, raio, fogo), Ninken prende, Raikiri |
| Rock Lee | 4 · q3 · 32–50 | Konoha Senpū | Taijutsu puro e o mais rápido (24 fps), quase sem chakra (60), muitos multi-acertos, Omote Renge |
| Dosu | **3 · do modelo genin** | Chute | Som: atordoa, surdez (passiva Eco Residual), onda rasteira que só pega quem está no chão |
| Zaku | **3 · do modelo genin** | Chute | Pressão de ar: empurrões enormes (70–80), ondas longas, dash com rajada |
| Kin | **3 · do modelo genin** | Chute | Senbons e fios: armadilha de fios, desorientação dos sinos, recuo silencioso com contra-tiro |
| Gaara | 3 · q9 · **76** (o maior alcance) | Punho de areia | Lento e blindado (vel. 78, defesa 55): prisões de areia, Defesa Absoluta, tudo à distância |
| Haku | 4 · **q3** · 40–60 | Giro na Neve | Velocidade e gelo: teleporte pelo espelho, chão congelado, golpes de 6 acertos, Makyō |
| Zabuza | 3 · **q12–18** (o mais lento) · **62–96** | Golpe do carrasco (empurrão 40) | Espada pesada + água: Suirō prende, Mizu Bunshin, Daibakufu, arremesso da Kubikiribōchō |
| Mizuki | 3 · q5 · 48–70 | Pancada de Fūma | Briga suja + Fūma: bumerangue, arco, dupla; makibishi no chão; Henge traiçoeiro |
| Itachi | 4 · q3 · 38–40 | **Projéteis** (shuriken à queima-roupa + revoada de corvos) | Genjutsu dos corvos, Amaterasu, contra-ataque dos corvos, Karasu Bunshin |

Combo FJ (5–6 acertos) é próprio em todos: Combo Chūnin, Combo da Juventude, Combo Ressonância, Combo de Pressão,
Dança das Agulhas, Combo da Determinação, Rastro de Gelo, Combo do Espadachim, Combo Impiedoso, Combo Uchiha
(Naruto, Sasuke, Kakashi e Gaara usam o FJ para jutsu próprio: Fūma, Hōsenka, Suiryūdan, Braço de Areia).

## 2. Repetições encontradas (o que NÃO é único hoje)

| # | Repetição | Onde | Gravidade |
|---|---|---|---|
| R1 | **Cadeia A idêntica**: Soco 28 → Soco cruzado 30 → Chute 45, mesmos tempos | Dosu, Zaku e Kin (herdam do modelo `genin`, por decisão das SPEC deles) | ALTA: só a arte muda |
| R2 | **Katon: Gōkakyū** com o mesmo projétil (bola, vel. 300, alcance 260, queimadura 4/3 s) | L do Sasuke, do Kakashi e do Itachi | MÉDIA (canônico, mas igual na mão) |
| R3 | **Chuva de Shurikens** no mesmo slot CJ, mesmo salto (vz 540) | Iruka e Itachi (Itachi só tem 8 em vez de 6 shurikens) | MÉDIA |
| R4 | **Investida Relâmpago**: mesmo nome no mesmo slot FK | Sasuke (3 acertos) e Rock Lee (1 acerto forte) | BAIXA (mecânica já difere; o nome não) |
| R5 | **Hōsenka** | FJ do Sasuke (no chão) e CK do Itachi (no ar) | BAIXA (slot e uso diferentes; canônico) |

## 3. Pedido à Frente 4 (dona de `data/golpes/`)
Enviado em 2026-12-07. Proposta só de dados, sem arte nova: Dosu, Zaku e Kin já têm `ataque1..3` desenhados com a arma ou o efeito de cada um.
- **R1 Dosu**: cadeia pesada e lenta. O 3º golpe vira soco do amplificador com onda curta que atordoa rápido (~10 q) e tira guarda.
- **R1 Zaku**: cadeia de afastar. O 3º golpe vira rajada de palma (alcance ~90, empurrão ~60, sem derrubar), para jogar de longe.
- **R1 Kin**: cadeia rápida e fraca (início q3, dano baixo). Alcance de senbon. O último golpe desorienta ~1 s sem derrubar.
- **R2**: Itachi com Gōkakyū maior, que atravessa e é mais lento; Kakashi fica como cópia (combina com a passiva dele).
- **R3**: trocar o CJ do Itachi por um golpe próprio (ex.: shurikens que fazem curva / Kage Shuriken).
- **R4**: renomear a do Lee (ex.: "Investida da Folha").

O resultado do pedido fica registrado em `docs/ESTADO_COMBATE.md`.

## 4. Resolvido pela Frente 4 (2026-12-07, conferido nos JSON)
- **R1:**
  - Dosu, pesado: Soco do Amplificador (q9) → Gancho Sônico (q13) → Onda do Amplificador. Tira guarda; o último atordoa e deixa surdo sem derrubar.
  - Zaku, de afastar: Palma de Ar → Palma Dupla → Rajada de Palma. O último tem alcance 90 e empurra 60 sem derrubar.
  - Kin, rápida e fraca: Senbon Rápido (q4, dano 14) → Agulhada Dupla (2 acertos) → Senbon do Sino, que desorienta 1 s. Usa o campo novo `velAnim`, que toca a tira mais rápido.
- **R2:** Gōkakyū do Itachi mais lento, maior e atravessando (vel. 190, raio 34, alcance 300). Sasuke e Kakashi continuam iguais entre si: o do Kakashi é a cópia da passiva.
- **R3:** o CJ do Itachi virou **Kage Shuriken no Jutsu**: 2 shurikens no mesmo caminho; a escondida quebra defesa e derruba.
- **R4:** o FK do Lee virou **Investida da Folha**.
- Teste novo `tools/testes/combos_unicos.js` → `testarCombosUnicos()`: 9/9. A checagem U1 garante que nenhum dos 14 repete a cadeia A/J. As outras baterias continuam verdes.
- Resta só o Gōkakyū igual no Sasuke e no Kakashi, aceito porque o Kakashi copia jutsus (passiva Ninja Copiador).
