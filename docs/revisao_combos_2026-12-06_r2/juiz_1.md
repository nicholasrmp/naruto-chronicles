# Juiz 1 — revisão cega dos combos (rodada 2, 2026-12-06)

Material: só `docs/revisao_combos_2026-12-06_r2/{sasuke,kakashi}/` e `docs/rubrica_personagens.md`. Nada de código, estado ou outra revisão.

Método: cada folha 5× foi cortada por quadro e reduzida a 1× (grade 5×5 exata, deslocamento vertical de 4 px do rótulo; 0 blocos não uniformes);
recortes de 8× e 16× por quadro; medidas com Pillow: caixa do boneco, linha do chão, posição do pé de apoio, quadros idênticos (diferença de pixels),
pixels isolados (8-vizinhança) e resto de magenta. Recortes em `C:\Users\Niczin\AppData\Local\Temp\claude\s\453496941305\scratchpad\r2j1\`.

Medidas gerais
- Altura: Sasuke 83–86 px no parado e 83 px na guarda dos golpes; Kakashi 100–102 px no parado e 100–104 nos golpes. Constante dentro de cada personagem.
- Linha do chão: o ponto mais baixo fica na mesma linha em todos os quadros de todas as animações (0 px de oscilação vertical).
- Nenhum pixel isolado e nenhum resto de magenta nos 1× de nenhum quadro. Todos olham para a direita (cabeça/rosto à direita) — exceção ambígua: Kakashi ataque3 q2.
- Quadros idênticos (diferença = só o rótulo): Sasuke ataque1 q0=q1, ataque3 q0=q3; Kakashi ataque1 q0=q1, copia q0=q4 e q1=q3, raiden q0=q4, raikiri_carga q1=q3.

---------------------------------------------------------------------------------------------------

## SASUKE

### ataque1 (jab)
- quadro 0 e 1 — punho e antebraço da frente desbotados, sem contorno escuro, em tons misturados com o fundo (#686361, #605153, #938e86 no lugar da pele #f6bea6 com contorno #1a0622 do parado); a 1× o punho parece fantasma — MÉDIA
- quadro 0 = quadro 1 (idênticos) — 4 tiques sem antecipação (o braço não recua antes do jab) — MÉDIA
- quadro 2 — o pé de trás avança 3 px (x 3→6) no contato, desliza — BAIXA
- Contato no q2 no tique 4: certo. q5 bate com o parado.

### ataque2 (rasteira)
- quadro 0 — antecipação lê como passo de caminhada: os dois braços largam a guarda e pendem; tranco do parado para o q0 — MÉDIA
- quadro 4 — pernas fundidas/estreitas; o pé de trás é um borrão azul atrás do pé da frente — MÉDIA
- quadro 4 → 5 — base passa de estreita para larga em um quadro (pé de trás salta ~20 px para trás) — BAIXA
- quadro 3 — a perna que varre sobe ~6–8 px acima do chão (não fica "rente") — BAIXA
- Rasteira de q1–q3 lê bem: joelho de trás no chão (peito do pé apoiado, correto), perna da frente esticada, rosto à direita. Contato no q2 no tique 5: certo.

### ataque3 (chute alto)
- quadro 1/2 — a ficha manda o acerto no tique 5, que ainda é o q1 (2,7–5,4); o q2 entra no tique 5,4 — descasamento < 1 tique, e o q1 já mostra a perna estendida — BAIXA
- quadro 0 e 3 — a bolsa da coxa some na perna erguida (nos q1–q2 ela aparece) — BAIXA
- quadros 0–2 — pé de apoio oscila 2 px na horizontal (35→33→36) — BAIXA
- q3 = q0 (recolhe o joelho) é legítimo. Tronco inclinado para trás no q2, pé na altura da cabeça: lê como pedido.

### ataque4 (chute vertical, lançador)
- quadro 5 — termina com a perna ainda erguida na horizontal; não há volta à guarda, então o próximo estado (parado) entra num tranco de pose — ALTA
- quadro 3 — faixa cinza-clara mal resolvida ao longo das costas da camisa (parece o braço de longe derretido) + 2 px rosados soltos atrás das costas — MÉDIA
- quadros 1–4 — só um braço visível (o de longe fica escondido atrás do tronco) — BAIXA
- quadro 2 — pé de apoio na ponta e inclinado, parece flutuar — BAIXA
- quadro 0 — guarda diferente do parado (agachado, cabeça baixa, 80 px contra 83–86): serve de antecipação, sem pontuar.
- Contato no q2 (tique 7, entra 6,6): certo. A perna vertical do q2–q3 lê bem a 1×.

### Notas — Sasuke
| Animação | Constância | Quadros e fluidez | Anatomia e acabamento | Beleza | Profissionalismo |
|---|---|---|---|---|---|
| ataque1 | 8 | 8 | 8 | 8 | 8 |
| ataque2 | 9 | 8 | 8 | 8 | 8 |
| ataque3 | 9 | 9 | 9 | 9 | 9 |
| ataque4 | 9 | **6** | **7** | 8 | **6** |
| **Mínimo** | 8 | **6** | **7** | 8 | **6** |

---------------------------------------------------------------------------------------------------

## KAKASHI

Observação de constância que vale para o pacote: o emblema vermelho do ombro é uma marca fina no parado e vira um bloco redondo grande em copia, kamui q0,
raiden e raikiri_correr; as pontas da bandana não existem no parado e aparecem (com tamanhos diferentes) em ataque1, ataque2, kamui e raikiri.

### ataque1 (corte horizontal de kunai)
- quadro 0 e 1 — a kunai atravessa o ROSTO na altura da boca (a ficha pede na frente do peito), desbotada e sem contorno; o braço que a segura é uma massa escura ilegível; o rosto fica encoberto; o emblema do ombro some — ALTA
- quadro 0 = quadro 1 (idênticos) — 6 tiques sem movimento — MÉDIA
- quadros 2–4 — faixa escura de ~12 px (pontas da bandana) sai reta atrás da cabeça como um espinho, só nesses quadros — MÉDIA
- quadro 4 — a mão que recolhe vira um borrão avermelhado, a kunai some — MÉDIA
- Contato no q2 (tique 6): certo. O q2–q3 (braço esticado na altura do ombro) lê bem.

### ataque2 (corte de baixo para cima)
- quadros 0, 2, 3 — a "kunai" vira lâmina de 20–30 px (tamanho de tantō), 2–3× a kunai do ataque1, e muda de forma entre quadros — MÉDIA
- quadros 0, 2, 3 — manchas bordô em bloco no braço (q0) e um retângulo bordô no colete (q2–q3) — MÉDIA
- quadro 4 — borrão avermelhado na mão/peito — BAIXA
- pontas da bandana presentes em todos os quadros, ausentes no parado — BAIXA
- O arco baixo-atrás → alto lê bem; contato no q2 (tique 6) certo.

### ataque3 (chute lateral, corpo deitado)
- quadro 2 (contato) — cabeça ambígua: olho e máscara do lado esquerdo do rosto, chapa da bandana à direita; a 1× a cabeça parece olhar para cima/trás — MÉDIA
- quadro 4 — textura suja (pontos verdes/cinza na calça e no colete), mão empelotada — MÉDIA
- quadro 4 — pé de apoio desliza 4 px (x 47→51) no recolher — MÉDIA
- quadros 1–3 — a perna já está estendida no q1 (antes do acerto) e fica na mesma pose ~22 tiques; chute segurado é aceitável, mas o q1 rouba a antecipação — BAIXA
- Silhueta do chute forte a 1×; contato no q2 (tique 8, entra 7,6) certo.

### kamui
- quadros 1–2 — a mão esticada está fechada em garra/punho, não lê como palma aberta — MÉDIA
- quadros 1–2 — "a outra mão perto do protetor" some (só existe no q0) — MÉDIA
- quadros 1–2 — pontas da bandana viram uma cunha escura tipo chifre atrás da cabeça — MÉDIA
- quadro 0 — emblema vermelho grande e de outro formato que o do parado — BAIXA
- quadros 0–2 — pé de trás desliza 3 px (3→5→6) — BAIXA

### copia (selo do Sharingan)
- quadros 0–4 — não há selo de mão: a mão de perto vai ao queixo/máscara e a outra fica fechada em guarda; a animação lê como guarda parada — ALTA (não lê como o movimento)
- quadros 0–4 — quase iguais (só a mão de perto sobe 2–3 px no q2; q0=q4, q1=q3) — MÉDIA
- quadro 2 — mão de perto no queixo empelotada — MÉDIA
- emblema vermelho em bloco — BAIXA

### raikiri_carga
- quadros 0–3 — "a outra segura o pulso": a segunda mão não aparece em nenhum quadro — MÉDIA
- quadros 0–3 — tronco inclinado e joelhos dobrados, mas não chega a agachado — BAIXA
- quadro 0 — mão baixa com borda avermelhada suja — BAIXA
- O tremor (0-1-2-1, ~1400 px de diferença entre quadros) emenda bem no laço.

### raiden
- quadros 1–3 — só o braço de longe estica; o de perto fica dobrado no peito (a ficha pede os DOIS braços à frente). Lê como "puxar um cabo", então não é ALTA — MÉDIA
- quadro 4 (= q0) — termina num quadro com o braço à frente e a mão aberta, não na guarda; tranco leve ao voltar ao parado — MÉDIA
- emblema vermelho em bloco — BAIXA
- Base alarga de q0 a q3 (pé de trás 12→5): certo. Acerto no q1 (tique 5) com braço já esticado: certo.

### dano
- quadros 0–1 — o braço de longe estica para a frente, na direção do golpe (parece querer agarrar) — BAIXA
- quadros 0–2 — bolsos do colete borrados — BAIXA
- Recuo legível (cabeça vai para trás, rosto continua à direita), volta à guarda no q3.

### raikiri_correr
- quadros 0–5 — a mão de perto fica na altura do quadril, colada ao corpo, não "arrastando baixa atrás" (pose icônica do Raikiri fraca) — MÉDIA
- quadros 4–5 — calça com ruído de textura — BAIXA
- Ciclo de 6 com pernas alternando, laço q5→q0 sem salto.

### Notas — Kakashi
| Animação | Constância | Quadros e fluidez | Anatomia e acabamento | Beleza | Profissionalismo |
|---|---|---|---|---|---|
| ataque1 | 7 | 8 | **5** | 6 | 6 |
| ataque2 | 7 | 9 | 7 | 8 | 7 |
| ataque3 | 8 | 7 | 7 | 8 | 8 |
| kamui | 7 | 9 | 7 | 8 | 7 |
| copia | 9 | **5** | 8 | 6 | **5** |
| raikiri_carga | 9 | 9 | 8 | 8 | 8 |
| raiden | 9 | 8 | 9 | 8 | 7 |
| dano | 9 | 9 | 9 | 8 | 8 |
| raikiri_correr | 9 | 9 | 9 | 8 | 8 |
| **Mínimo** | **7** | **5** | **5** | **6** | **5** |

(Notas rebaixadas quando os defeitos passam da âncora: 1 ALTA + 1 MÉDIA → 5; 1 MÉDIA + 2 BAIXA → 7. Nunca arredondei para cima.)

---------------------------------------------------------------------------------------------------

## Abaixo de 8 e o conserto mais barato

Sasuke
- **ataque4** (F 6, A 7, P 6): acrescentar 1–2 quadros de descida (perna baixando até a guarda; pode-se usar o q0 do próprio ataque4 ou o q0 do parado
  como último quadro, com 3 tiques) e repintar à mão a faixa cinza das costas no q3 + apagar os 2 px rosados. Sem gerar nada novo.

Kakashi
- **ataque1** (C 7, A 5, B 6, P 6): refazer só q0/q1 — partir do parado (q0) e pintar a kunai pequena cruzada na frente do PEITO na mão de perto, com contorno;
  q1 diferente do q0 (braço recuando). Limpar o borrão da mão no q4. Decidir se as pontas da bandana ficam (então pôr no parado) ou saem dos q2–q4.
- **ataque2** (C 7, A 7, P 7): encolher a lâmina para o tamanho da kunai do ataque1 em q0–q3 e apagar as manchas bordô (edição à mão, 5 quadros).
- **ataque3** (F 7, A 7): repintar a cabeça do q2 com o rosto virado para a direita; trocar o q4 pelo q0 (mesma pose de joelho, mais limpo); travar o pé de apoio no x do q0.
- **kamui** (C 7, A 7, P 7): abrir a mão (palma) nos q1–q2, apagar a cunha atrás da cabeça e pôr a outra mão perto do protetor (ou ajustar a ficha). 2 quadros únicos.
- **copia** (F 5, B 6, P 5): é a única que precisa de pose nova — gerar 2 quadros de selo (as duas mãos juntas na frente do peito) com o parado como quadro inicial
  (custom_start_frame) e montar 0-1-2(segura)-1-0. Edição à mão também serve se for um selo simples.
- **raiden** (P 7): esticar o braço de perto nos q2–q3 (ou aceitar "uma mão à frente, outra puxando" e corrigir a ficha) e fechar a animação num quadro de guarda.

Ficam em 8 ou mais: Sasuke ataque1, ataque2, ataque3; Kakashi raikiri_carga, dano, raikiri_correr.

## O que NÃO conferi
- Comparação com Naruto e outros personagens (fora do material permitido); a altura do Sasuke (83–86 px) contra o Naruto fica para quem tem acesso.
- Comportamento em jogo (código, tempos reais, espelhamento, efeitos à parte de raio e cabo).
- O parado de cada um só serviu de base; não recebeu nota.
