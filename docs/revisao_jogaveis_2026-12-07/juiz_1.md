# Juiz 1 (cego) - pacote de jogáveis (Iruka, Haku, Zabuza, Mizuki) - 2026-12-07

Método: cada quadro cortado do JSON (larguraQuadro/numero de quadros), ampliado 4x (NEAREST) e visto quadro a quadro; medida automática de linha de base (pixel opaco mais baixo), pixels semitransparentes, magenta e quadros idênticos. Notas = âncoras de docs/rubrica_personagens.md (vale a mais baixa). Colunas: Const | Flu | Anat | Bel | Prof.

Medidas técnicas (todas as 54 tiras): linha de base fixa em cada animação (Iruka y=131 [chuva_shurikens 170, quadro 176], Haku 123, Zabuza 185, Mizuki 131); 0 pixel semitransparente; 0 magenta; quadros de mesmo tamanho dentro de cada tira. Altura da guarda: Iruka 103 px (28-131), Haku 87 (36-123), Zabuza ~134 com a espada (corpo ~100+), Mizuki 99 (32-131): escala coerente com o Naruto (~92) e adultos ~100. A leitura a 1x NÃO foi feita (só 4x).
Defeito geral: o estilo (contorno escuro, sombreado) é próximo do Naruto, mas Iruka/Zabuza/Mizuki têm mais detalhe/menos "ruído" que o Naruto; não é defeito grave.

## 1. Tabelas

### Iruka
| Animação | Const | Flu | Anat | Bel | Prof | Defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 8 | 9 | 8 | 8 | sem defeito grave; cicatriz do nariz não legível a 4x |
| determinacao | 7 | 8 | 6 | 7 | 7 | q0-q2 kunai aponta para TRÁS (esquerda) com o corpo virado à direita; q1=q2 idênticos; q6 kunai na boca |
| substituicao | 9 | 7 | 9 | 8 | 7 | 6 quadros quase iguais (só respira), pose parada de selos sem movimento |
| contra_substituicao | 8 | 7 | 6 | 7 | 7 | q2-q3 torso DE COSTAS (emblema nas costas) com cabeça de perfil; mancha preta na mão |
| combo_chunin | 8 | 8 | 7 | 8 | 8 | q5 resto branco no pé do chute (resto de efeito); q3 kunai some em q4 |
| chuva_shurikens | 8 | 6 | 5 | 6 | 6 | q3 mão/punho extra flutuando acima da cabeça (membro duplicado, ALTA); q6-q8 quase iguais |
| kunais_sequencia | 7 | 7 | 6 | 7 | 7 | q2 e q6 torso de costas; q1=q5 e q2=q6 idênticos (sequência reaproveitada) |
| investida_kunai | 7 | 7 | 6 | 8 | 7 | kunai SOME de q3 a q6 (chuta sem arma); q2 de costas, pé de trás com marca estranha |
| contencao | 8 | 6 | 8 | 8 | 7 | q1-q5 mesma pose ajoelhada (5 quadros); salto de pose q0->q1 sem transição |
| barreira | 9 | 6 | 9 | 8 | 7 | 6 quadros praticamente estáticos |
| carregar | 8 | 7 | 8 | 8 | 8 | só 2 quadros |
| vitoria | 8 | 7 | 8 | 8 | 8 | q3-q6 quase iguais; cicatriz do nariz não visível |

### Haku
| Animação | Const | Flu | Anat | Bel | Prof | Defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 9 | 9 | sem defeito |
| giro_neve | 8 | 8 | 6 | 7 | 7 | q1 e q4 de costas (sem máscara), q1 braços em T; justificável como giro, mas lê torto |
| pontos_vitais | 9 | 8 | 8 | 9 | 8 | q3 mão de apoio pouco definida |
| rastro_gelo | 7 | 7 | 6 | 7 | 7 | q5 corpo inteiro de costas em 1 quadro (flicker) |
| andorinhas_gelo | 8 | 8 | 8 | 8 | 8 | q3 braço esticado atrás rígido |
| chao_congelado | 9 | 8 | 8 | 8 | 8 | q2-q3 agachada correta |
| salto_espelho | 7 | 8 | 8 | 7 | 7 | q3 silhueta cinza chapada sem contorno nem paleta (pós-imagem fora da paleta) |
| sensatsu | 8 | 8 | 8 | 8 | 8 | - |
| lancas_gelo | 8 | 8 | 8 | 8 | 8 | - |
| makyo | 8 | 8 | 7 | 8 | 8 | q1-q4 corpo/pés de frente, perde o perfil |
| correr | 8 | 8 | 7 | 8 | 8 | q1 e q4 pernas confusas (perna de trás cortada) |
| pulo | 8 | 8 | 8 | 8 | 8 | pés no mesmo y do chão (elevação fica por conta do motor) |
| aereo | 8 | 8 | 8 | 8 | 8 | - |
| pouso | 8 | 8 | 8 | 8 | 8 | 1 quadro apenas |
| carregar | 8 | 7 | 8 | 8 | 8 | q1=q3 idênticos |
| vitoria | 8 | 8 | 8 | 8 | 8 | - |

### Zabuza
| Animação | Const | Flu | Anat | Bel | Prof | Defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 9 | 9 | sem defeito |
| guilhotina | 8 | 7 | 6 | 7 | 7 | q4 de COSTAS (sem rosto), espada à esquerda; sequência q2->q3->q4->q5 sem lógica de arco |
| combo_espadachim | 7 | 7 | 6 | 7 | 7 | q4 cabeça torta/deformada; q5 de costas; q7 de frente com cabeça escondida |
| corte_queda | 6 | 8 | 6 | 7 | 7 | q1-q5 mudam de estilo (espada manchada/mosqueada, texto de pixel ruidoso) vs q0/q6 limpos; q3 de costas |
| mizubunshin | 8 | 8 | 8 | 8 | 8 | q2~q3 quase iguais (segurar de propósito) |
| suiro | 8 | 8 | 8 | 8 | 8 | - |
| investida_demonio | 9 | 7 | 8 | 8 | 8 | só 2 poses de corrida (q2=q4, q3=q5 idênticos) |
| arremesso_espada | 8 | 7 | 8 | 7 | 7 | q4~q5 quase iguais; q2 sem a mão de trás |
| daibakufu | 8 | 8 | 8 | 8 | 8 | - |
| correr | 8 | 8 | 7 | 8 | 8 | q1/q3/q5 pernas e calça embolando |
| aereo | 7 | 7 | 6 | 7 | 7 | q0 de costas, rosto escondido, cabelo bagunçado |
| carregar | 9 | 7 | 8 | 8 | 8 | q1=q3 idênticos |
| vitoria | 8 | 8 | 8 | 8 | 8 | q0 espada na frente vs q1-q3 nas costas (troca ok, mas q0 desproporcional) |

### Mizuki
| Animação | Const | Flu | Anat | Bel | Prof | Defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 9 | 9 | sem defeito (q0~q1 quase iguais, 18 px) |
| combo_impiedoso | 8 | 8 | 8 | 8 | 8 | q3 braço cobre o rosto |
| pancada_fuma | 8 | 8 | 8 | 8 | 8 | - |
| corte_brutal | 6 | 7 | 6 | 6 | 6 | q3 e q4 de costas (q4 sem rosto); q5-q6 cabeça maior, rosto sorrindo, proporção diferente (deriva de estilo) |
| fuma_arco | 8 | 8 | 7 | 8 | 8 | q3-q4 punhos mal resolvidos |
| makibishi | 8 | 8 | 8 | 8 | 8 | - |
| fuma_dupla | 6 | 8 | 8 | 8 | 7 | q3-q5 o fūma das costas SUMIU e a animação emenda no parado (que tem fūma) |
| henge | 8 | 8 | 8 | 8 | 8 | - |
| investida_selvagem | 7 | 8 | 8 | 8 | 8 | fūma das costas com manchas marrons (q0 limpo no parado) |
| correr | 8 | 8 | 8 | 8 | 8 | - |
| aereo | 8 | 8 | 8 | 8 | 8 | - |
| carregar | 8 | 7 | 8 | 8 | 8 | q1=q3 idênticos |
| vitoria | 8 | 8 | 8 | 8 | 8 | q3 rosto/inclinação da cabeça estranha |

## 2. Notas mínimas e veredito

| Personagem | Const | Flu | Anat | Bel | Prof | Veredito |
|---|---|---|---|---|---|---|
| Iruka | 7 | 6 | 5 | 6 | 6 | REPROVADO |
| Haku | 7 | 7 | 6 | 7 | 7 | REPROVADO |
| Zabuza | 6 | 7 | 6 | 7 | 7 | REPROVADO |
| Mizuki | 6 | 7 | 6 | 6 | 6 | REPROVADO |

Padrão que repete em todos: quadros de COSTAS no meio de golpes de perfil (ALTA pela régua), mais quadros duplicados/estáticos enchendo a tira. Fidelidade de roupa (Iruka colete verde de chūnin; Haku máscara/kimono; Zabuza ataduras/calça listrada/espada; Mizuki fūma nas costas) está coerente nos quadros de guarda; a cicatriz do nariz de Iruka não ficou legível em nenhum quadro visto.

## 3. Consertos

Grátis (reordenar/tirar/duplicar quadro, retoque):
- Iruka investida_kunai q3-q6: pintar o kunai de volta na mão (ou trocar pelo quadro com arma) - retoque.
- Iruka chuva_shurikens q3: apagar o punho extra acima da cabeça - retoque de pixel.
- Iruka combo_chunin q5: apagar o resto branco ao lado do pé - retoque.
- Mizuki fuma_dupla q3-q5: pintar o fūma de volta nas costas em q5 (no mínimo) - copiar do parado.
- Mizuki investida_selvagem: recolorir o fūma para a paleta do parado.
- Haku salto_espelho q3: recolorir a silhueta com contorno/paleta ou substituir por q2 duplicado.
- Tirar quadros idênticos (Iruka determinacao q2, kunais_sequencia q5/q6, Zabuza investida_demonio q4/q5, carregar q3 de Haku/Zabuza/Mizuki) e redistribuir o tempo; encurtar substituicao/barreira/contencao de Iruka com hold em vez de 5-6 quadros.
- Iruka cicatriz do nariz: pintar 1-2 pixels em parado e quadros de rosto.

Refazer (anatomia/pose):
- Todos os quadros de costas em golpes: Iruka contra_substituicao q2-q3, kunais_sequencia q2/q6, investida_kunai q2; Haku giro_neve q1/q4 e rastro_gelo q5; Zabuza guilhotina q4, combo_espadachim q4/q5/q7, corte_queda q3, aereo q0; Mizuki corte_brutal q3/q4.
- Iruka determinacao q0-q2 (kunai apontando para trás): refazer com a arma para a frente.
- Zabuza corte_queda q1-q5 (estilo diferente do resto): refazer a partir de uma referência fiel à guarda.
- Mizuki corte_brutal q5-q6 (proporção/rosto diferentes): refazer.
- Zabuza combo_espadachim q4 (cabeça deformada).

## 4. Não conferido
- Leitura a 1x (escala do jogo) e laços de ciclo no motor; ficha de tempos/tiques do acerto não consultada (julgamento só pela imagem e fps/segurar do JSON).
- Não vi retratos nem animações fora do pacote (andar, ataque1-3 etc).
