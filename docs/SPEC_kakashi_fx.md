# SPEC — Folhas de efeito e olhos do Kakashi (Frente 4, 2026-12-06)

Pedido da Frente 1: trocar os desenhos provisórios em código do Kakashi pelas folhas já registradas em `data/fx/assets.json`
(o BootScene carrega sozinho). **Toda folha tem fallback:** se `scene.textures.exists(chave)` for falso, o desenho em código de hoje continua.

**Pode editar:** `src/combat/` (menos `Itens.js`), `data/golpes/kakashi.json`, `tools/testes/kakashi.js`.
**Não editar:** `data/characters`, `data/fx`, `src/stages`, `src/ui`, `src/meta`, `src/core`.

## Folhas (todas olham para a DIREITA; espelhar com `flipX` quando a direção for para a esquerda)
| Chave | Quadro | Uso | Onde hoje |
|---|---|---|---|
| `fx:lobo_raio` | 80×44, 6 q, laço, 12 fps | Raijū Tsuiga (projétil `forma: "lobo"`, `persegue`) | `Projetil.js:28,33,209` + desenho em `TecnicasKakashi.js` |
| `fx:dragao_agua` | 128×80, 6 q, laço, 12 fps | Suiryūdan (`forma: "dragao_agua"`) | idem |
| `fx:cabo_raio` | 112×16, 4 q, laço | Raiden: raio da mão do dono até o ajudante | `caboGr` em `TecnicasKakashi.js:86–95` |
| `fx:ninken` | 56×48, 6 q, sem laço, 10 fps, âncora base | Ninken: um cão por alvo preso | classe Ninken `TecnicasKakashi.js:164+` |
| `fx:raikiri` | 64×64, 6 q, laço, 14 fps, âncora célula | Na mão em `raikiri_carga`, `raikiri_correr` e `raikiri` | onde hoje sai o brilho/`fx:chidori` do Kakashi |
| `fx:kamui` | 180×180, 8 q, sem laço, 12 fps | Kamui | espiral em código `TecnicasKakashi.js:378` |

**Adendo (Frente 1, arte aprovada):** `fx:lobo_raio` agora tem 5 quadros; `fx:dragao_agua` 176×110; `fx:kamui` 144×144; olhos 7×5 (centro 3,2);
`fx:raikiri` âncora "centro". Ler tamanhos e número de quadros de `data/fx/assets.json` / da textura, nunca fixar no código. Kamui: segurar os
quadros "cheios" (q3 até o penúltimo) e fechar com os dois últimos, calculado pelo total de quadros.

### Regras por folha
1. **Lobo e dragão:** pôr `lobo` e `dragao_agua` em `COM_FOLHA` e `projetil.sprite` em `data/golpes/kakashi.json` (`"fx:lobo_raio"`, `"fx:dragao_agua"`).
   O sprite segue a posição da cabeça do projétil (x, y − z). Com `persegue`, girar o sprite pelo ângulo da velocidade
   (`rotation = atan2(vy, vx)`; se vx < 0, `flipX` e ângulo espelhado, para não ficar de cabeça para baixo). Sem `persegue`: só `flipX` pela direção.
   A caixa de acerto continua a de hoje (raio 12 / 22); a folha é só visual.
2. **Cabo do Raiden:** sprite com `fx:cabo_raio` tocando em laço; origem (0, 0.5) na mão do dono e `rotation` pelo ângulo mão → ajudante.
   **Nunca esticar (sem scaleX/setDisplaySize):** se a distância for menor que 112, cortar com `setCrop(0, 0, distância, 16)`; se for maior,
   repetir sprites de 112 px em fila (o último cortado). Some/destrói nos mesmos pontos em que o `caboGr` limpa/destrói (inclusive `TecnicasKakashi.js:441` e `limparCombate`).
3. **Ninken:** um sprite por alvo preso, base no pé do alvo (mesmo y do alvo, depth de lutador pelo y), virado para o alvo. Toca q0–q4; **segura o q4**
   enquanto a prisão dura; ao soltar, toca q5 e destrói. Some com o dono, na troca de parte e em `limparCombate`.
4. **Raikiri:** durante as anims `raikiri_carga`, `raikiri_correr` e `raikiri` do Kakashi, desenhar `fx:raikiri` na mão (o ponto da mão que o código usa hoje
   para o brilho do Raikiri/Chidori do Kakashi). Âncora célula = origem 0.5/0.5, o miolo fica parado. Espelhar pela direção. Some quando sai dessas anims.
   O Chidori do **Sasuke** não muda (continua `fx:chidori`).
5. **Kamui:** sprite `fx:kamui` no centro de hoje, achatado em y como o provisório (mesma razão de escala). Toca q0–q2, **segura q3–q5 em laço** enquanto puxa,
   e no fim toca q6–q7 e destrói.

## Olhos (campo novo `olhos` em `data/characters/kakashi.json`, já gravado pela Frente 1)
`{ "sharingan": "fx:olho_sharingan", "mangekyo": "fx:olho_mangekyo", "pos": { "<anim>": [[x, y] | null, ...] } }` — posição por quadro da tira (192×136,
origem 0.5 / 0.97059). Em `Lutador.js` (~1865, onde hoje os olhos vermelhos do Sasuke são desenhados em código):
- Se `def.olhos` existe e a marca `mangekyo` está ativa → folha `mangekyo`; senão, marca `sharingan` ativa → folha `sharingan`; senão nada.
- `p = def.olhos.pos[animAtual]?.[índiceDoQuadro]`; se `p` for null/ausente, não desenhar.
- `xTela = this.x + this.olhar * (p[0] − 96)`, `yTela = yDoSprite − (132 − p[1])` (yDoSprite = y do pé na tela, já com z), `flipX` se `olhar < 0`.
- Um sprite só (reusar entre quadros), depth logo acima do sprite do lutador. Destruir com o lutador.
- Personagem sem `def.olhos` (Sasuke) continua com o desenho de hoje.
- Conferir no código quais marcas o Kakashi liga (nome real da marca do Mangekyō); se não houver marca `mangekyo`, usar o modo/golpe que hoje indica o Mangekyō (Kamui) e dizer no relatório.

## Aceite (`tools/testes/kakashi.js`, acrescentar casos; `testarKakashi()` com `?personagem=kakashi`)
- Lobo e dragão: o projétil cria sprite com a textura certa (não Graphics); lobo perseguindo para a esquerda fica com flipX/ângulo coerente; sem a textura cai no Graphics.
- Raiden: sprite do cabo existe com o ajudante vivo, largura ≈ distância mão→ajudante (±4 px), some ao fim.
- Ninken: 1 sprite por alvo preso; segura q4 durante a prisão; nada sobra 1 s depois.
- Raikiri: sprite na mão nas 3 anims; some depois.
- Kamui: sprite existe durante o golpe; nada sobra depois.
- Olhos: com Sharingan ligado em `parado`, o sprite do olho existe na posição da fórmula (±1 px); em `caido`/quadro null, invisível; sem a marca, invisível.
- `limparCombate('troca')` no meio de cada efeito: nada sobra. As 179 verificações de hoje continuam passando; baterias testarSasuke e testarComandos passam; console limpo.
- Não registrar em CONTRATOS/ESTADO (o coordenador faz). Relatório: lista do que mudou com arquivo:linha.
