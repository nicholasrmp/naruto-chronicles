# Juiz 1, rodada 2: jogáveis Iruka, Haku, Zabuza, Mizuki (2026-12-07)

Julgamento cego: não li juiz_1.md nem juiz_2.md. Régua: docs/rubrica_personagens.md. Vale a nota mais baixa.
Material: cada quadro recortado pelo JSON (larguraQuadro × alturaQuadro, lista `quadros`), folhas de contato a 2-3×, zooms a 4-10× com NEAREST
nos pontos suspeitos, mais medidas automáticas por quadro: linha do pé, altura, alfa parcial, magenta, franja magenta/vermelha no contorno,
pixels soltos, quadros vizinhos quase iguais e tiques (1000/fps + `segurar` em ms, que o Desgaste.js SOMA ao quadro).

## Medidas gerais
- Linha do pé: constante em todas as animações de chão dos 4 (Iruka y131, Haku y123, Zabuza y185, Mizuki y131). Só saem dela os quadros no ar (Zabuza corte_queda 2-4).
- Alfa parcial: 0 nos 4. Magenta puro: 0. Pixels soltos: 0.
- Franja vermelho-magenta escura no contorno (resto do recorte): só no Iruka. determinacao/especial têm 28 px no q6 e 18 no q2; investida_kunai tem 12 no q1. Nos outros, 1 a 5 px.
- Quadros idênticos vizinhos: Iruka levantando 3=4 (0,0 %). Quase iguais (abaixo de 6 %): poses de selo seguradas (Iruka substituicao, jutsu, barreira, contencao), Haku ataque1 1-2, Mizuki ataque1 2-3.
- Nenhum quadro com menos de 2 tiques.
- Altura na guarda: Naruto 84 px. Haku 88 (genin, ok). Iruka 100-104, Mizuki 98-100. Zabuza 133 com a espada e cerca de 103 do cabelo ao pé (adultos ok). Nos golpes a altura do corpo bate com a guarda.
- Estilo junto do Naruto: mesmo contorno escuro e o mesmo sombreado em 2-3 tons. Haku e Mizuki saem um pouco mais suaves, mas dentro do conjunto.
- Fidelidade: Iruka ok (colete, rabo de cavalo; a cicatriz são 2-3 px no nariz, quase invisível a 1×). Haku: o kimono verde-azulado está ok, mas a máscara
  tem uma BOCA SORRINDO pintada e a máscara de caçador da Névoa não tem boca. Zabuza ok (sem camisa, ataduras, calça listrada, Kubikiribōchō com furo e meia-lua). Mizuki ok (duas fūma nas costas).

## Iruka
| Animação | Const | Flu | Anat | Bel | Prof | Defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 8 | 8 | guarda com kunai e meio-selo; andar e golpes usam punhos (falta transição) |
| andar | 8 | 9 | 8 | 8 | 8 | a kunai da guarda some em q0-7; q3 pernas fundidas |
| correr | 9 | 8 | 8 | 8 | 8 | só 5 quadros |
| pulo | 9 | 8 | 9 | 8 | 8 | — |
| pouso | 9 | 8 | 9 | 8 | 8 | — |
| ataque1 | 9 | 8 | 9 | 8 | 8 | o contato (q2) entra no tique 8, mas o acerto começa no 5 |
| ataque2 | 6 | 7 | 6 | 7 | 6 | q2-q3 DE COSTAS (costas lisas do colete, sem detalhe) num golpe de perfil; contato no tique 8 contra 5 |
| ataque3 | 8 | 6 | 6 | 7 | 6 | q2 corpo deitado na horizontal e de costas (mergulho); tranco do q2 (14 tiques) para o q3 em pé |
| aereo | 8 | 8 | 8 | 8 | 8 | q0 tufo de cabelo a mais |
| defesa | 9 | 9 | 9 | 8 | 9 | — |
| dano | 9 | 8 | 9 | 8 | 8 | — |
| caido | 9 | 8 | 8 | 8 | 8 | q0≈q1 e q6≈q7 |
| levantando | 9 | 8 | 9 | 8 | 8 | q3=q4 idênticos |
| carregar | 9 | 8 | 9 | 8 | 8 | — |
| ko | 9 | 9 | 9 | 8 | 9 | — |
| vitoria | 9 | 8 | 9 | 9 | 9 | — |
| determinacao | 6 | 8 | 6 | 7 | 6 | franja vermelho-magenta no contorno (q6 28 px, q2 18 px); colete cinza nos q2-q3 |
| especial | 6 | 8 | 6 | 7 | 6 | MESMO arquivo de determinacao (md5 igual), com os mesmos defeitos |
| substituicao | 9 | 7 | 9 | 8 | 7 | 6 quadros quase iguais em 48 tiques, sem a troca em si; mesmo arquivo do jutsu |
| jutsu | 9 | 7 | 9 | 8 | 7 | mesmo arquivo de substituicao: selo parado, sem antecipação nem contato |
| contra_substituicao | 9 | 8 | 8 | 8 | 8 | — |
| combo_chunin | 8 | 7 | 8 | 8 | 7 | a kunai aparece só no q3 e some no q4; q5≈q6 |
| chuva_shurikens | 9 | 8 | 8 | 8 | 8 | — |
| kunais_sequencia | 9 | 8 | 8 | 8 | 8 | pernas paradas nos 10 quadros |
| investida_kunai | 8 | 8 | 7 | 8 | 8 | q1 manchas vermelhas no colete e na franja; q3 risco branco perto da mão |
| contencao | 9 | 8 | 8 | 8 | 8 | q1-5 pose segurada |
| barreira | 9 | 8 | 9 | 8 | 8 | selo segurado |
| corrida_ataque | 9 | 8 | 8 | 8 | 8 | — |
| bote | 6 | 8 | 6 | 6 | 6 | q1, q2 e q4 com textura manchada (ruído "camuflado") no colete e na calça |
| giro_baixo | 6 | 8 | 8 | 7 | 7 | calça cinza e emblema marrom-alaranjado em q0-5; na guarda a calça é azul-marinho e o emblema vermelho |
| chute_forte | 7 | 8 | 8 | 8 | 7 | calça cinza em q0 e q5 e azul em q1-4: a cor muda dentro da animação |

## Haku
| Animação | Const | Flu | Anat | Bel | Prof | Defeito principal |
|---|---|---|---|---|---|---|
| parado | 8 | 9 | 8 | 8 | 8 | máscara com boca sorrindo (fora do anime), em todas as animações |
| andar | 8 | 9 | 8 | 8 | 8 | q4 mancha cinza-azulada no tornozelo (resto) |
| correr | 8 | 8 | 8 | 8 | 8 | — |
| pulo | 8 | 8 | 8 | 8 | 8 | — |
| aereo | 8 | 8 | 8 | 8 | 8 | — |
| pouso | 8 | 8 | 8 | 8 | 8 | 1 quadro |
| ataque1 | 8 | 8 | 8 | 8 | 8 | q1-q3 quase iguais |
| ataque2 | 8 | 8 | 8 | 8 | 8 | — |
| ataque3 | 8 | 8 | 8 | 8 | 8 | q1≈q2 |
| jutsu | 8 | 8 | 8 | 8 | 8 | — |
| defesa | 8 | 9 | 8 | 8 | 8 | — |
| dano | 8 | 8 | 8 | 8 | 8 | — |
| caido | 8 | 8 | 8 | 8 | 8 | — |
| levantando | 8 | 8 | 8 | 8 | 8 | salto grande do q1 para o q2 |
| ko | 8 | 9 | 8 | 8 | 8 | — |
| giro_neve | 8 | 8 | 8 | 8 | 8 | costas em q1/q3 fazem parte do giro (não conta) |
| pontos_vitais | 7 | 8 | 8 | 7 | 8 | q0-q6: máscara bege, com cara de caveira (cor e desenho diferentes da guarda) |
| rastro_gelo | 8 | 8 | 8 | 8 | 8 | — |
| andorinhas_gelo | 8 | 8 | 8 | 8 | 8 | — |
| chao_congelado | 8 | 8 | 8 | 8 | 8 | — |
| salto_espelho | 8 | 8 | 8 | 8 | 8 | q3 silhueta azul chapada (efeito; aceito) |
| lancas_gelo | 8 | 8 | 8 | 8 | 8 | — |
| sensatsu | 8 | 8 | 8 | 8 | 8 | — |
| makyo | 8 | 8 | 8 | 8 | 8 | — |
| carregar | 8 | 8 | 8 | 8 | 8 | — |
| vitoria | 8 | 8 | 8 | 8 | 8 | — |

## Zabuza
| Animação | Const | Flu | Anat | Bel | Prof | Defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 8 | 9 | — |
| andar | 9 | 8 | 8 | 8 | 8 | — |
| correr | 9 | 8 | 8 | 8 | 8 | — |
| pulo | 9 | 8 | 8 | 8 | 8 | — |
| aereo | 8 | 8 | 6 | 7 | 7 | q0 DE COSTAS (sem rosto, só o cabelo e as costas) |
| pouso | 9 | 8 | 8 | 8 | 8 | — |
| ataque1 | 7 | 8 | 8 | 8 | 8 | q2 lâmina com cerca de metade do comprimento; q3 volta ao ombro de uma vez |
| ataque2 | 9 | 8 | 8 | 8 | 8 | — |
| ataque3 | 9 | 8 | 8 | 9 | 8 | — |
| jutsu | 9 | 8 | 8 | 8 | 8 | — |
| defesa | 8 | 9 | 8 | 8 | 8 | — |
| dano | 6 | 8 | 6 | 6 | 6 | q0-q1 lâmina PARTIDA e solta do cabo (q0 ainda ganha um 2º furo); q2 contorno quebrado na meia-lua |
| caido | 9 | 8 | 8 | 8 | 8 | — |
| levantando | 9 | 8 | 8 | 8 | 8 | — |
| ko | 9 | 9 | 8 | 8 | 8 | — |
| guilhotina | 7 | 8 | 8 | 7 | 7 | q1-q4 lâmina encolhe para cerca de 60 % e ganha 2-3 furos |
| combo_espadachim | 7 | 8 | 6 | 7 | 7 | q5 DE COSTAS; tamanho da lâmina varia; q2 mancha vermelha na lâmina |
| corte_queda | 8 | 8 | 6 | 8 | 7 | q3 DE COSTAS |
| mizubunshin | 8 | 8 | 8 | 8 | 8 | — |
| suiro | 9 | 8 | 8 | 8 | 8 | — |
| investida_demonio | 9 | 8 | 8 | 8 | 8 | — |
| arremesso_espada | 9 | 8 | 8 | 8 | 8 | — |
| daibakufu | 8 | 8 | 8 | 8 | 8 | espada fincada (q1-4) fina e com pomo, outro desenho |
| carregar | 9 | 8 | 8 | 8 | 8 | — |
| vitoria | 9 | 8 | 8 | 8 | 8 | — |

## Mizuki
| Animação | Const | Flu | Anat | Bel | Prof | Defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 8 | 8 | — |
| andar | 9 | 8 | 6 | 7 | 7 | q4 pé de trás solto: perna sumida, o pé preso só por uma linha de 1 px |
| correr | 9 | 8 | 8 | 8 | 8 | — |
| pulo | 8 | 8 | 8 | 7 | 8 | q1-q2 colete manchado |
| aereo | 9 | 8 | 8 | 8 | 8 | — |
| pouso | 9 | 8 | 8 | 8 | 8 | — |
| ataque1 | 9 | 8 | 8 | 8 | 8 | q2≈q3 |
| ataque2 | 9 | 8 | 8 | 8 | 8 | — |
| jutsu | 7 | 8 | 8 | 8 | 8 | q2-q4 as DUAS fūma somem das costas (só uma é sacada) |
| defesa | 9 | 9 | 8 | 8 | 8 | — |
| dano | 9 | 8 | 8 | 8 | 8 | — |
| caido | 9 | 8 | 8 | 8 | 8 | só 3 quadros |
| levantando | 9 | 8 | 8 | 8 | 8 | — |
| ko | 9 | 9 | 8 | 8 | 8 | — |
| carregar | 9 | 8 | 8 | 8 | 8 | — |
| combo_impiedoso | 9 | 8 | 8 | 8 | 8 | — |
| pancada_fuma | 8 | 8 | 6 | 7 | 7 | q2 DE COSTAS (braços para cima, nuca à mostra) |
| corte_brutal | 7 | 8 | 8 | 8 | 8 | q2-q5 segura uma fūma e as duas continuam nas costas: são 3 |
| fuma_arco | 9 | 8 | 8 | 8 | 8 | — |
| makibishi | 9 | 8 | 8 | 8 | 8 | — |
| fuma_dupla | 8 | 8 | 8 | 8 | 8 | — |
| henge | 9 | 8 | 8 | 8 | 8 | — |
| investida_selvagem | 6 | 8 | 7 | 6 | 6 | q2-q6 colete com manchas cinzentas (ruído), cor diferente da guarda |
| vitoria | 9 | 8 | 8 | 8 | 8 | — |

## Resumo (nota mais baixa de cada requisito)
| Personagem | Const | Flu | Anat | Bel | Prof | Veredito |
|---|---|---|---|---|---|---|
| Iruka | 6 | 6 | 6 | 6 | 6 | REPROVADO |
| Haku | 7 | 8 | 8 | 7 | 8 | REPROVADO (por pouco: só pontos_vitais) |
| Zabuza | 6 | 8 | 6 | 6 | 6 | REPROVADO |
| Mizuki | 6 | 8 | 6 | 6 | 6 | REPROVADO |

## Consertos que faltam
Grátis (tirar ou trocar quadro, retoque):
- Iruka levantando: tirar o q4 (idêntico ao q3) ou trocar por um intermediário.
- Iruka determinacao/especial: limpar a franja vermelho-magenta do contorno (todos os quadros, principalmente q2 e q6) e repintar o colete cinza dos q2-q3 com a paleta da guarda.
- Iruka investida_kunai: limpar as manchas vermelhas do q1 e o risco branco do q3.
- Iruka giro_baixo e chute_forte: trocar a paleta (calça cinza para o azul-marinho da guarda, emblema marrom-alaranjado para o vermelho).
- Iruka ataque1 e ataque2: adiantar o contato (encurtar q1 e q0-1) para ele entrar no tique 5.
- Iruka combo_chunin: tirar a kunai do q3 ou mantê-la nos q2-4; tirar o q6 (≈q5).
- Haku: tirar a boca da máscara em todas as animações; pintar de branco a máscara bege de pontos_vitais (q0-6); apagar a mancha do tornozelo no andar q4.
- Zabuza dano q0-q2: reconstruir a lâmina inteira (copiar a espada do parado na mesma posição).
- Zabuza guilhotina q1-4, combo_espadachim e ataque1 q2: devolver à lâmina o tamanho e o furo único do parado (redimensionar ou colar); limpar a mancha vermelha do combo q2.
- Mizuki jutsu q2-4: devolver uma fūma às costas. Mizuki corte_brutal q2-5: apagar uma fūma das costas.
- Mizuki andar q4: redesenhar a canela de trás ligando o pé (ou duplicar o q3 espelhando a passada).
- Iruka bote, Mizuki investida_selvagem q2-6 e pulo q1-2: trocar a textura manchada pela paleta limpa (repaleta com redução de cores). Se não limpar, vira refazer.
Refazer:
- Iruka ataque2 (q2-q3 de costas) e ataque3 (q2 deitado e de costas, tranco para o q3): gerar de novo a partir da guarda, de perfil e em pé.
- Iruka jutsu/substituicao/especial: hoje são cópias de outras folhas. Cada golpe precisa de animação própria (antecipação, contato, recuperação).
- Zabuza aereo q0, combo_espadachim q5, corte_queda q3: refazer de 3/4 de frente (espada atrás da cabeça, rosto visível).
- Mizuki pancada_fuma q2: refazer de frente ou de perfil.

## O que eu não conferi
- O jogo rodando (escala 1× com fundo de fase, espelhamento para a esquerda, efeitos e projéteis do código). Julguei só pelas tiras.
- O tique do acerto dos golpes especiais e dos jutsus extras: o JSON só traz `inicio`/`ativo` dos ataques 1-3, jutsu e especial. Conferi o contato apenas nos ataques básicos.
- Mãos e pés a 8× só nos quadros suspeitos (Iruka andar, Haku andar/máscara, Mizuki andar, Zabuza dano); nos outros, olhei a 2-3×.
- Os retratos, as pastas _antigo e _referencia, e a cicatriz do Iruka em cada quadro.
- Haku dano q2 (possível borrão cinza perto do cinto: não ampliei).
