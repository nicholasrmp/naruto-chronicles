# Juiz 2 — Naruto clássico (revisão 2026-12-05)

Régua: `docs/rubrica_personagens.md`. Material visto: folhas 5× de A e B (todos os quadros, com recortes 3–4× de pés, mãos e cinturas),
`escala1x.png` dos dois pacotes, `naruto_x_sasuke_parado_4x.png` e as fichas. Não abri código, JSON, notas anteriores nem o juiz_1.
Checagens automáticas de apoio (feitas por mim nas folhas): componentes soltos (nenhum pixel solto fora do corpo), linha de base por folha,
altura por quadro e quanto da paleta de cada quadro bate com a paleta da guarda (`parado/andar/correr/ataque1`).

Legenda: C = Constância, Q = Quadros e fluidez, A = Anatomia e acabamento, B = Beleza, P = Profissionalismo.

## Pacote A — movimento e golpes básicos

| Animação | C | Q | A | B | P |
|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 8.5 | 9 |
| andar | 9 | 9 | 8.5 | 8.5 | 8.5 |
| correr | 9 | 9 | 9 | 9 | 9 |
| pulo | 9 | 8.5 | 9 | 8 | 8.5 |
| pouso | 9 | 8.5 | 8 | 8.5 | 8.5 |
| pulo_longo | 9 | 9 | 8.5 | 9 | 9 |
| frear | 8.5 | 8.5 | 9 | 8.5 | 8.5 |
| ataque1 | 8 | 8 | 9 | 8.5 | 8 |
| ataque2 | 8 | 8 | 9 | 8 | 8 |
| ataque3 | 9 | 9 | 8.5 | 9 | 9 |
| corrida_ataque | 9 | 9 | 9 | 9 | 9 |
| aereo | 9 | 9 | 9 | 9 | 9 |
| defesa | 9 | 9 | 8.5 | 8.5 | 8.5 |
| dano | 8.5 | 8 | 8 | 8 | 8 |
| caido | 9 | 9 | 8 | 8 | 8.5 |
| levantando | 9 | 9 | 8 | 8 | 8.5 |
| vitoria | 9 | 9 | 9 | 9 | 9 |
| cansado | 9 | 8.5 | 8 | 8.5 | 8.5 |
| tonto | 9 | 9 | 8.5 | 8 | 8.5 |
| **Média A** | **8.84** | **8.74** | **8.61** | **8.50** | **8.61** |

## Pacote B — jutsus, agarrões e golpes do NTSD

| Animação | C | Q | A | B | P |
|---|---|---|---|---|---|
| jutsu | 9 | 9 | 9 | 9 | 9 |
| especial | 8.5 | 9 | 8 | 8.5 | 8.5 |
| rasengan | 9 | 8 | 8.5 | 8.5 | 8.5 |
| rasengan_correr | 9 | 8 | 9 | 9 | 8 |
| carregar | 8 | 8.5 | 9 | 8.5 | 8 |
| invocar | 9 | 9 | 8.5 | 8.5 | 9 |
| gancho | 9 | 9 | 9 | 8.5 | 9 |
| agarrar | 8 | 9 | **7** | **7.5** | **7.5** |
| agarrar_golpe | 8 | 8 | **7** | **7.5** | **7.5** |
| arremessar | 8 | **7.5** | **7.5** | 8 | **7.5** |
| pulo_longo_ataque | 9 | 9 | 8 | 8 | 8.5 |
| aereo_soco | 8 | 8 | 9 | 8.5 | 8 |
| giro_ar | 9 | 8.5 | 8.5 | 8.5 | 8.5 |
| bote | 8.5 | 8.5 | 8 | 8 | 8 |
| giro_baixo | 9 | 9 | 9 | 8.5 | 9 |
| fuuma | 8.5 | 9 | 9 | 8.5 | 8.5 |
| defesa_ar | 9 | 9 | 9 | 8.5 | 9 |
| montado_salto | 9 | 8 | 8.5 | 8 | 8 |
| henge | 8.5 | 9 | 8 | 8 | 8 |
| arremessar_clone | **7** | 8.5 | 8 | **7.5** | **7** |
| rendan_final | **5** | **6** | **7** | **6** | **5** |
| **Média B** | **8.38** | **8.45** | **8.31** | **8.17** | **8.10** |

Nota do personagem por requisito (menor média entre pacotes): C 8.38 · Q 8.45 · A 8.31 · B 8.17 · P 8.10.
As médias passam de 8, mas **5 animações têm requisito abaixo de 8** (agarrar, agarrar_golpe, arremessar, arremessar_clone, rendan_final).

## Defeitos

| Animação | Quadro | Gravidade | O que está errado |
|---|---|---|---|
| rendan_final | q4–q9 | **ALTA** | Quadros de outro gerador: paleta fora da guarda (0–22% das cores batem), laranja desbotado, contorno fino; corpo ~15% menor (altura 57–74 px contra ~84 da guarda) e cabeça ~25% menor. Visível a 1× na `escala1x`. |
| rendan_final | q3→q4 e q9→q10 | **ALTA** | Tranco de escala e de estilo na entrada e na saída do trecho novo (q0–q3 são os quadros do `especial`, q10 volta ao estilo da guarda). |
| rendan_final | q6–q9 | MÉDIA | Bandana cobrindo os olhos: rosto sem olho; mãos viram garras escuras. |
| rendan_final | q9 | MÉDIA | Linha do pé 2 px acima de q8/q10 num quadro de chão. |
| arremessar_clone | q0–q10 | MÉDIA | Paleta inteira fora da guarda (laranja (251,130,2), sombras claras, contorno marrom): o Naruto fica mais pálido quando faz o golpe. |
| arremessar_clone | q5–q7 | MÉDIA | Mancha vinho no ombro (Naruto) e nas costas (clone) que não existe em nenhuma outra animação. |
| arremessar_clone | q3 | MÉDIA | Pernas do clone fundidas num bloco. |
| agarrar | q1 | MÉDIA | Mão solta do punho da manga (vão de 1 px; a mão é um componente separado do corpo). |
| agarrar / agarrar_golpe / arremessar q0 | q1–q3 / todos / q0 | MÉDIA | Mãos "carimbadas": mesma forma de seta, chapada, sem dedos, sombreado diferente do resto do corpo. |
| agarrar_golpe | q2–q4 | MÉDIA | Costura na cintura: cinto interrompido, sobra de laranja sobre a coxa erguida; tronco e braços idênticos nos 7 quadros (não reage à joelhada). |
| arremessar | q1–q4 | MÉDIA | Não lê como arremesso com os dois braços: recolhe, abre de frente, gira para trás e solta com UM braço (parece soco). |
| arremessar | q2–q3 | MÉDIA | Pé de trás chapado com a ponta para a esquerda (para trás). O tronco está de frente, por isso não marquei ALTA, mas a 1× lê como pé virado. |
| ataque1 / ataque2 | q2–q5 / todos | MÉDIA | Tronco vira 3/4 de frente (zíper no meio) enquanto a guarda é de perfil: tranco na volta para `parado`. ataque2 repete o soco do ataque1 quase igual. |
| aereo_soco | q2 | MÉDIA | Só o quadro do soco é de frente; q1 e q3 de perfil: o corpo "gira" e volta em 3 tiques. |
| rasengan | q1→q2 | MÉDIA | A ficha pede descer aos poucos; q1 abre base larga e baixa, q2 volta a base estreita e mais alta, q5 abre de novo: a base vai e volta. |
| rasengan_correr | todos | MÉDIA | Cópia exata de `correr` (diferença zero pixel); a ficha pede o braço vindo à frente na estocada e isso não existe na tira. |
| carregar | q1 | MÉDIA | Só 18% das cores batem com a guarda: laranja mais claro e contorno mais macio que o q0. |
| dano | q3→q4 | MÉDIA | q3 em pé, rígido, olhando para o céu, com os braços baixos; q4 salta direto para a guarda. |
| dano | q0, q3 | MÉDIA | Pés fundidos num bloco azul com pixels brancos dentro. |
| pouso | q0 | MÉDIA | Pé de trás sem dedos, bloco que aponta para trás (só 2 tiques). |
| bote | q1 (acerto) | MÉDIA | Rosto ilegível (sem olho, queixo esmagado); punhos ovais chapados. |
| pulo_longo_ataque | q3 (acerto) | MÉDIA | Pé do chute vira um bloco azul vertical sem sola nem dedos. |
| especial | q2 | MÉDIA | Pernas embaralhadas: coxa erguida, bolsa e canela da perna pendurada se fundem. |
| henge | q1–q4 | MÉDIA | Mão do "V" maior que o rosto, sem forma de dedos; manchas laranja quadradas na bochecha (BAIXA). |
| caido / levantando | q5–q7 / q2–q3 | MÉDIA | Rosto deitado borrado; pernas cruzadas viram massa. |
| cansado / montado_salto | q2–q7 / todos | MÉDIA | Mãos no joelho sem forma; em montado_salto a inclinação para trás e para a frente quase não aparece. |
| gancho | q5 | BAIXA | Pixel branco solto no peito. |
| rasengan | q3 | BAIXA | Pixel oliva no joelho. |
| invocar | q4 | BAIXA | Pixel amarelo na perna ajoelhada. |
| jutsu | q1–q2 | BAIXA | Quadradinho laranja contornado de preto junto à gola. |
| geral | — | BAIXA | Halo de pixels cinza-escuros no contorno (aparece a 5×, some a 1×). |

Total: **2 ALTA** (ambos em rendan_final), cerca de 25 MÉDIA, 5 BAIXA.
O que está bom: guarda, andar, correr, corrida_ataque, aereo, vitoria, jutsu, giro_baixo e gancho. Mangas totalmente laranjas em todos os quadros,
azul só na bandana, na faixa, na bolsa (que acompanha a mesma coxa) e nas sandálias; altura igual à do Sasuke (~84 px); nenhum pé chapado de perfil com a ponta para trás.

## As 3 correções que mais subiriam a nota
1. **rendan_final q4–q9**: refazer a partir do quadro da guarda (custom_start_frame) na escala de 84 px, e quantizar para a paleta da guarda.
   Junto: quantizar `arremessar_clone` inteiro e `carregar` q1 para a mesma paleta e apagar a mancha vinho do ombro. Só isso tira as duas ALTA
   e leva C e P do pacote B para perto de 8.7.
2. **Mãos dos agarrões**: redesenhar as mãos de `agarrar`, `agarrar_golpe` e `arremessar` q0 no traço do corpo (polegar, volume, sombra igual)
   e religar a mão de `agarrar` q1 ao punho. Em `agarrar_golpe`, fechar o cinto em q2–q4 e dar 1 px de recuo ou inclinação do tronco no q3 (acerto).
3. **arremessar**: refazer q2–q4 para ler como arremesso com os dois braços (os dois para trás e depois os dois à frente) e o pé de trás com a ponta
   para a frente. Na mesma rodada, deixar o tronco de perfil em `ataque1` q2–q5, `ataque2` e `aereo_soco` q2 (ou pôr um quadro de ponte) para tirar o tranco 3/4→perfil.

## Veredito
**REPROVADO.** As médias de todos os requisitos passam de 8 nos dois pacotes, mas há 2 defeitos ALTA e 5 animações com requisito abaixo de 8:
rendan_final (todos os requisitos), arremessar_clone (C, B, P), agarrar (A, B, P), agarrar_golpe (A, B, P) e arremessar (Q, A, P).
O pacote A sozinho seria aprovado (nenhuma animação abaixo de 8).
