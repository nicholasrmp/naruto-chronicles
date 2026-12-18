# Proposta: combo do J próprio de cada personagem (Frente 1, 2026-12-06)

Pedido do usuário: "o combo do J de todos os personagens estão todos iguais… fica muito genérico".

## Por que hoje são iguais
- **Dados:** só o Naruto tem `ataque1..3` em `data/golpes/naruto.json`. Sasuke, Kakashi, Sakura e Iruka herdam o modelo
  `genin` (5/4/10 dano 28 → 5/4/10 dano 30 → 8/5/18 dano 45). As specs deles dizem "básicos do modelo genin".
- **Arte:** as tiras `ataque1..3` do Sasuke e do Kakashi foram feitas com os esqueletos do Naruto: jab, soco, chute alto, as mesmas poses.
- Sakura e Iruka ainda não têm tiras de ataque.

## O que muda de um para outro
São 6 alavancas, e todas já existem no código:
- número de golpes (a cadeia usa `proximo`, então um 4º golpe é só dado);
- ritmo (`inicio`, `ativo` e `recuperacao`);
- alcance (`caixa`);
- avanço por golpe;
- o que o final faz (derruba, lança ou empurra longe);
- a pose.

O dano total da cadeia fica parecido (~100). Assim ninguém fica melhor, só diferente.

## Proposta por personagem

| | Estilo | Golpes do J | Ritmo / alcance | Final |
|---|---|---|---|---|
| **Naruto** | brigão, desajeitado | soco direto → soco de esquerda → chute alto (já tem, fica) | médio, alcance curto, avança um pouco a cada golpe | derruba |
| **Sasuke** | Uchiha veloz, chutes | jab → **rasteira giratória** → **chute giratório alto** → **chute ascendente** (4 golpes) | o mais rápido (inicio 4–6), dano baixo por golpe (18/20/24/38) | **lança para o ar** (dá para emendar no aéreo) |
| **Kakashi** | jōnin econômico, kunai | **corte de kunai** → **corte de volta** → **chute giratório de costas** (3 golpes) | mais lento (inicio 6/6/9), **alcance maior** (+12 px), dano 26/28/50 | **empurra longe** sem derrubar (afasta a roda de inimigos) |
| **Sakura** | kunoichi clássica, precisão | soco rápido → soco rápido → **chute frontal** (3 golpes) | rápido, alcance curto, dano 20/20/40 | derruba |
| **Iruka** | instrutor chūnin | **palma** → **corte de kunai** → **rasteira** (3 golpes; diferente do FJ "Combo Chūnin") | médio, alcance médio | derruba no chão (rasteira) |

**Por que assim:**
- O Sasuke de chutes rápidos lembra o estilo que ele copia do Lee e abre o "Shishi Rendan".
- O Kakashi de kunai e alcance é o adulto que luta com o mínimo de esforço.
- O Naruto continua o brigão.

## Quem faz o quê
- **Frente 4 (combate):** os números em `data/golpes/<id>.json`, incluindo o `ataque4` do Sasuke e o mapa de anim, e os testes. A Frente 1 não mexe nisso.
- **Frente 1 (arte):** as tiras novas no PixelLab.
  - Método: `animate_with_skeleton_v3`, com esqueletos desenhados para cada golpe, a partir da guarda de cada um.
  - Não usar os do Naruto, que é o que deixou tudo igual.
  - O texto (pixminimax) não serve: nos golpes ele saiu fraco no Kakashi.

## Custo (PixelLab)

| | Tiras | Gerações |
|---|---|---|
| Sasuke | ataque2, ataque3, ataque4 (o jab fica) | ~9 |
| Kakashi | ataque1, ataque2, ataque3 com kunai | ~9 |
| Refazer (1 por personagem, se preciso) | | ~6 |
| **Total** | | **~24** |

- Dá para somar ao retoque do Kakashi que já estava proposto (~15): **~39 gerações**.
- Sakura e Iruka: a arte do combo entra quando as tiras deles forem geradas. Os dados podem mudar já.
