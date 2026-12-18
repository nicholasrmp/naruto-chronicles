# Juiz 2 (cego): jogáveis Iruka, Haku, Zabuza e Mizuki (2026-12-07)

Régua: docs/rubrica_personagens.md (meta 8 em cada requisito; nenhuma animação abaixo de 8).
Método: cada quadro recortado pelo `larguraQuadro`/`alturaQuadro` do JSON e ampliado 4× com NEAREST (pés e mãos a 8×–10×),
diferença de pixels entre quadros vizinhos, contagem de paleta por quadro e comparação lado a lado com `naruto/parado.png` e `naruto/ataque1.png`.
Quadros numerados a partir de 0. C = Constância, F = Quadros e fluidez, A = Anatomia e acabamento, B = Beleza, P = Profissionalismo.

## 1. Notas por animação

### Iruka (quadro 192×136; boneco com ~104 px)
| animação | C | F | A | B | P | defeito principal (quadro) |
|---|---|---|---|---|---|---|
| parado | 9 | 8 | 8 | 8 | 8 | pé de trás meio de frente (q0–q3), aceitável |
| determinacao | 6 | 6 | 6 | 7 | 6 | q0–q2: kunai comprida como espada, apontada para trás; a partir de q3 a kunai some (ALTA); q2 é cópia exata de q1; q7 termina sem a kunai da guarda |
| substituicao | 9 | 7 | 8 | 8 | 7 | 6 quadros quase iguais (diferença ≤183 px); o selo fica parado e a pose de entrada salta direto da guarda |
| contra_substituicao | 5 | 6 | 5 | 6 | 5 | q0 de frente; q1 soca para a ESQUERDA; q2–q4 tronco de costas (espiral nas costas do colete) segurando um objeto escuro sem forma (ALTA ×2) |
| combo_chunin | 6 | 7 | 6 | 7 | 6 | q5: resto branco do gerador na ponta do pé (ALTA); a kunai aparece só em q3 e some em q4; sandália de apoio preta em q5–q7 (fora da paleta) |
| chuva_shurikens | 6 | 7 | 6 | 6 | 6 | q2–q3: corpo totalmente de frente; mãos e braços com pixels borrados (q3); q2–q5: pés pendurados na linha do chão, sem salto |
| kunais_sequencia | 5 | 6 | 5 | 6 | 5 | q0–q2 e q5–q6: tronco de costas (ALTA); nenhuma kunai desenhada num golpe de arremesso de kunai (ALTA); alterna costas/frente quadro a quadro |
| investida_kunai | 6 | 7 | 5 | 7 | 6 | q2: de costas e segurado por 160 ms (ALTA); a kunai some de q3 até q6 (ALTA) |
| contencao | 8 | 7 | 8 | 7 | 7 | q1–q5 praticamente iguais (500 ms parado) e salto brusco de q0 para q1 |
| barreira | 9 | 7 | 8 | 8 | 7 | 6 quadros iguais (selo segurado); sem quadro de entrada |
| carregar | 8 | 7 | 8 | 7 | 7 | só 2 poses, com base dos pés muito diferente entre q0 e q1 |
| vitoria | 8 | 6 | 7 | 8 | 7 | a pose muda de uma vez entre q2 e q3 (mão na cabeça → polegar) e não há quadro de transição; pixels cinza soltos no contorno |

### Haku (quadro 160×128; ~88 px; paleta fixa de 20 cores, constante)
| animação | C | F | A | B | P | defeito principal (quadro) |
|---|---|---|---|---|---|---|
| parado | 9 | 8 | 8 | 8 | 8 | nada relevante |
| giro_neve | 8 | 8 | 8 | 8 | 8 | os senbon somem em q1–q2 (giro, aceitável) |
| pontos_vitais | 8 | 8 | 8 | 8 | 8 | q1: máscara virada de frente com pixels escuros no queixo |
| rastro_gelo | 8 | 8 | 8 | 8 | 8 | q5 de costas (passagem de giro de 1 quadro) |
| andorinhas_gelo | 8 | 8 | 8 | 8 | 8 | q3: braço de trás caído e solto |
| chao_congelado | 8 | 8 | 8 | 8 | 8 | q3: máscara de frente sobre corpo de perfil |
| salto_espelho | 8 | 8 | 8 | 8 | 8 | q3 é silhueta branca (efeito de propósito); falta o arco do salto |
| sensatsu | 9 | 8 | 8 | 8 | 8 | q1–q3 parecidos |
| lancas_gelo | 8 | 8 | 7 | 7 | 7 | q4: braço e cabelo cobrem metade da máscara e o rosto fica ilegível; q0: o leque de senbon vira um borrão preto |
| makyo | 8 | 8 | 8 | 7 | 8 | q1–q4 de frente, com o braço caído mole (q2–q3) |
| correr | 8 | 8 | 8 | 8 | 8 | — |
| pulo | 8 | 8 | 8 | 8 | 8 | — |
| aereo | 8 | 7 | 8 | 8 | 7 | só 2 poses para um golpe aéreo e o contato não fica claro |
| pouso | 8 | 8 | 8 | 8 | 8 | quadro único |
| carregar | 8 | 8 | 8 | 8 | 8 | — |
| vitoria | 8 | 8 | 8 | 8 | 8 | — |

### Zabuza (quadro 240×192; ~104 px de corpo; paleta de 16 cores)
| animação | C | F | A | B | P | defeito principal (quadro) |
|---|---|---|---|---|---|---|
| parado | 9 | 8 | 8 | 8 | 8 | — |
| guilhotina | 5 | 6 | 5 | 6 | 5 | q4: de costas inteiro (ALTA); a Kubikiribōchō encolhe ~45% em q1–q5 e o corpo também fica menor (ALTA) |
| combo_espadachim | 5 | 6 | 6 | 6 | 5 | o corpo encolhe ~10 px de q0 para q1–q3 (ALTA); a espada muda de tamanho a cada quadro; q7 de frente; q8 termina longe da guarda |
| corte_queda | 6 | 7 | 6 | 6 | 6 | q3: rosto escondido e virado para baixo/esquerda; lâmina com manchas claras em q2–q5 (diferente da guarda) |
| mizubunshin | 8 | 8 | 8 | 7 | 7 | franja vermelho-escura (71,32,47) nos contornos, ~40 px por quadro contra 5 a 9 na guarda |
| suiro | 8 | 8 | 8 | 8 | 8 | franja vermelha (~50 px/quadro) |
| investida_demonio | 7 | 7 | 7 | 7 | 7 | q1–q5: corpo menor que a guarda; franja vermelha forte (~200 px/quadro); a espada muda de tamanho entre q6 e q7 |
| arremesso_espada | 7 | 7 | 7 | 7 | 7 | termina sem a espada (q4–q5) e volta à guarda com ela no ombro (tranco); mãos borradas em q3 |
| daibakufu | 8 | 7 | 8 | 8 | 7 | a espada pula do chão para o ombro de q4 para q5, sem quadro de puxar |
| correr | 8 | 8 | 8 | 8 | 8 | franja vermelha (~100 px/quadro), BAIXA |
| aereo | 6 | 7 | 6 | 7 | 6 | q0: tronco de costas e rosto escondido (ALTA); corpo encolhe em q1–q2 |
| carregar | 8 | 8 | 8 | 8 | 8 | — |
| vitoria | 7 | 7 | 8 | 8 | 7 | q0: espada pequena; salto chão→ombro de q0 para q1 |

### Mizuki (quadro 224×136; ~100 px; paleta de 13 a 14 cores)
| animação | C | F | A | B | P | defeito principal (quadro) |
|---|---|---|---|---|---|---|
| parado | 9 | 8 | 7 | 7 | 7 | já na guarda: pixels verde-oliva soltos no cabelo branco, no rosto e nos punhos (quantização); punhos viram bolas cinza-esverdeadas sem dedos; sombreado chapado ao lado do Naruto (81 cores) |
| combo_impiedoso | 8 | 8 | 7 | 7 | 7 | mãos em bola (q0, q2, q4); mesma sujeira da guarda |
| pancada_fuma | 7 | 7 | 7 | 7 | 7 | a fuma dobrada muda de forma a cada quadro (clava em q2, espada em q4) |
| corte_brutal | 7 | 8 | 7 | 7 | 7 | q3–q4 de costas (giro, aceitável); q6 de frente; sujeira na fuma aberta |
| fuma_arco | 6 | 7 | 6 | 7 | 6 | q2: a fuma vira uma shuriken preta pequena de 4 pontas, outro desenho, e as lâminas continuam nas costas |
| makibishi | 8 | 7 | 7 | 7 | 7 | mão de trás em garra mal resolvida (q4) |
| fuma_dupla | 6 | 7 | 6 | 7 | 6 | q2: duas shurikens pretas de 4 pontas (outro desenho); as lâminas das costas somem em q2–q4 e voltam em q5 |
| henge | 8 | 7 | 7 | 7 | 7 | q3 (segurado 200 ms) sem mudança de forma visível |
| investida_selvagem | 7 | 8 | 7 | 7 | 7 | lâminas e colete com manchas marrom-verdes que mudam de quadro a quadro (q1–q6) |
| correr | 8 | 8 | 7 | 7 | 7 | sujeira da guarda |
| aereo | 8 | 7 | 7 | 7 | 7 | 3 poses e contato fraco |
| carregar | 8 | 8 | 7 | 7 | 7 | sujeira da guarda |
| vitoria | 6 | 7 | 6 | 7 | 6 | q2–q3: shuriken preta gigante na mão E as lâminas nas costas ao mesmo tempo (arma duplicada) |

## 2. Nota mínima por personagem e veredito
| personagem | C | F | A | B | P | veredito |
|---|---|---|---|---|---|---|
| Iruka | 5 | 6 | 5 | 6 | 5 | **REPROVADO** (tronco de costas e kunai sumindo em vários golpes) |
| Haku | 8 | 7 | 7 | 7 | 7 | **REPROVADO** (perto; 2 animações abaixo de 8: lancas_gelo e aereo) |
| Zabuza | 5 | 6 | 5 | 6 | 5 | **REPROVADO** (escala do corpo e da espada instável, quadros de costas) |
| Mizuki | 6 | 7 | 6 | 6 | 6 | **REPROVADO** (desenho da fuma inconsistente; sujeira de paleta já na guarda) |

Estilo comparado com o Naruto: Iruka e Haku batem; Zabuza passa; Mizuki está chapado demais (13 a 14 cores contra 81 do Naruto, sem luz no rosto).

## 3. Consertos
**Iruka**
- determinacao: apagar q2 (cópia de q1) — grátis. Refazer q0–q2 com a kunai do tamanho da guarda e voltada para a frente, e pintar a kunai em q3–q7 — refazer.
- contra_substituicao: q1–q4 de perfil, olhando para a direita — refazer.
- kunais_sequencia: de perfil, com a kunai visível na mão até soltar — refazer.
- investida_kunai: refazer q2 de perfil — refazer. Pintar a kunai em q3–q6 — retoque.
- combo_chunin: apagar o resto branco do pé em q5 e recolorir a sandália preta de q5–q7 para o azul da guarda — grátis.
- chuva_shurikens: refazer q2–q3 em perfil 3/4, sem borrão — refazer.
- vitoria: criar um quadro de transição entre q2 e q3 — refazer (1 quadro).
- Fechar os golpes na pose da guarda, com a kunai na mão — retoque.

**Haku**
- lancas_gelo: refazer q4 com a máscara legível — refazer (1 quadro). Recolorir o senbon de q0 — grátis.
- aereo: acrescentar 1 ou 2 poses de golpe — refazer.

**Zabuza**
- guilhotina: refazer q1–q5 na escala da guarda, com a espada no tamanho dela e sem o q4 de costas — refazer.
- combo_espadachim: refazer q1–q3 na altura da guarda (redimensionar pixel art não serve) — refazer. Igualar o tamanho da espada — refazer.
- aereo: refazer q0 de perfil — refazer.
- Limpar a franja (71,32,47) fora do contorno em todas as tiras de golpe — grátis (script).
- arremesso_espada: terminar com a espada de volta no ombro; daibakufu: quadro de puxar a espada antes de q5; vitoria: quadro de transição entre q0 e q1 — refazer (1 quadro em cada).

**Mizuki**
- Limpar os pixels verde-oliva do cabelo, do rosto e das mãos em todas as tiras — grátis (recolorir).
- Usar um só desenho de fuma (o das costas) em fuma_arco q2, fuma_dupla q2 e vitoria q2–q3, e tirar as lâminas das costas quando a fuma está na mão — refazer quadros + retoque.
- investida_selvagem: devolver às lâminas e ao colete a cor lisa da guarda — grátis.
- Desenhar os dedos nos punhos e dar mais sombra (rosto, colete) para chegar perto do Naruto — refazer (guarda primeiro, depois as tiras).
