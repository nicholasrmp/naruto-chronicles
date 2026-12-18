# Juiz 1 - Sasuke clássico, rodada r3

Régua: `docs/rubrica_personagens.md`. Material: pacotes A e B (folhas 5x, escala 1x, ficha), referência do usuário, comparação com o Naruto e captura do jogo.
Medi a linha de base (último pixel não-fundo de cada quadro) com Pillow em todas as tiras: os quadros de chão ficam todos a 20 px do rodapé da célula (folha 5x, ou seja, 4 px reais), exceto os desvios citados nos defeitos.

Leitura geral: o personagem bate com a referência do usuário (camisa azul-escura de gola alta, protetores brancos, short creme, faixas na perna, sandálias azuis, bandana, cabelo espetado) e tem a mesma altura do Naruto (topo do cabelo ~1 px a mais, sem importar). O estilo é parecido, mas as bordas do Sasuke têm uma franja rosada/marrom picotada que o Naruto não tem (parece "suja" ao lado dele). O pacote A é sólido; o B tem golpes especiais com problemas reais.

## 1) Tabela animação x requisito (C = Constância, F = Quadros e fluidez, An = Anatomia e acabamento, Be = Beleza, Pr = Profissionalismo)

### Pacote A
| Animação | C | F | An | Be | Pr |
|---|---|---|---|---|---|
| parado | 9 | 9 | 8.5 | 8.5 | 8.5 |
| andar | 7.5 | 9 | 7.5 | 7.5 | 8 |
| correr | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| pulo | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| pouso | 8.5 | 8 | 8.5 | 8.5 | 8 |
| ataque1 | 9 | 8.5 | 8.5 | 8.5 | 8.5 |
| ataque2 | 9 | 9 | 8.5 | 8.5 | 8.5 |
| ataque3 | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| corrida_ataque | 8.5 | 8 | 8 | 7.5 | 8 |
| aereo | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| defesa | 8.5 | 8.5 | 8 | 8 | 8 |
| dano | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| caido | 8 | 8.5 | 7.5 | 8 | 8 |
| levantando | 8.5 | 8.5 | 8 | 8 | 8 |
| carregar | 8.5 | 8 | 8.5 | 8.5 | 8.5 |
| vitoria | 7.5 | 7.5 | 8 | 8 | 7.5 |

### Pacote B
| Animação | C | F | An | Be | Pr |
|---|---|---|---|---|---|
| shishi_rendan | 7.5 | 6 | 7.5 | 8 | 7.5 |
| chidori | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| chidori_correr | 7.5 | 8.5 | 7.5 | 8 | 8 |
| fios | 8.5 | 8.5 | 7.5 | 8 | 8 |
| contra_sharingan | 8 | 8 | 7.5 | 7.5 | 7.5 |
| katon | 8 | 8 | 7 | 7 | 7.5 |
| hosenka | 8.5 | 7.5 | 8 | 8 | 8 |
| ryuka | 8 | 7.5 | 7.5 | 7.5 | 7.5 |
| shuriken_salto | 6 | 8 | 7.5 | 7.5 | 7 |
| investida_relampago | 8.5 | 7.5 | 8 | 8.5 | 8 |
| chidori_carga | 8.5 | 8 | 8.5 | 8.5 | 8.5 |

## 2) Média por requisito e pacote

| Pacote | Constância | Quadros e fluidez | Anatomia | Beleza | Profissionalismo |
|---|---|---|---|---|---|
| A (16 animações) | 8.44 | 8.44 | 8.25 | 8.25 | 8.25 |
| B (11 animações) | 7.95 | 7.82 | 7.73 | 7.91 | 7.82 |

Pela régua (menor média entre pacotes): C 7.95, F 7.82, An 7.73, Be 7.91, Pr 7.82. Meta 8 NÃO atingida. Animações com algum requisito abaixo de 8: 13 (A: andar, corrida_ataque, caido, vitoria; B: shishi_rendan, chidori_correr, fios, contra_sharingan, katon, hosenka, ryuka, shuriken_salto, investida_relampago).

## 3) Defeitos

| Animação | Quadro | Gravidade | O que está errado |
|---|---|---|---|
| shishi_rendan | 1 (quadro do acerto, tique 9) | ALTA | O quadro que a ficha manda estar na tela no acerto é uma pose em pé, de guarda baixa, sem chute nenhum. O chute só aparece nos quadros 2 e 3 (tique 9,9 em diante). O golpe "levanta o alvo" sem mostrar o pé. |
| shuriken_salto | 7 (pouso na guarda) | ALTA | Pés a 80 px do rodapé da célula contra 20 px nos quadros de chão (quadro 0 e todo o resto): o pouso flutua ~12 px acima da linha do chão. Visível no 1x. |
| shishi_rendan | 1 | MÉDIA | Pés 2 px mais altos que no quadro 0 e no 9 (linha de base 30 contra 20, em 5x). |
| shishi_rendan | 3 a 6 | MÉDIA | Pernas e short com ruído rosa/cinza picotado (pele e tecido misturados), silhueta suja; a perna do quadro 3 vira uma mancha. |
| ryuka | 0 a 5 | MÉDIA | Laço de fio preto desenhado no sprite, cruzando as pernas e descendo abaixo dos pés (objeto desenhado junto, poluindo a base). Quadros 1 a 5 praticamente iguais (2 deles com 19 tiques cada) e o quadro do acerto (3) não se distingue dos vizinhos: sem quadro de impacto. |
| katon | 3 | MÉDIA | A cabeça se projeta para a frente desconectada do tronco (pescoço longo) e há pixels laranja na boca (resto de fogo/língua). |
| katon | 4 | BAIXA | Fio rosa horizontal saindo da boca. |
| katon | 5 a 7 | MÉDIA | Bochechas inchadas como bola cor de pele enorme, boca como mancha preta: rosto torto e feio para um personagem popular. |
| hosenka | 2 a 6 | MÉDIA | Cinco quadros praticamente idênticos (mãos na boca); o quadro do acerto (2) não difere dos outros: sem leitura de sopro/impacto. |
| hosenka | 3 | BAIXA | Pixel vermelho solto ao lado do cabelo. |
| fios | 1 e 2 | MÉDIA | Fios de aço desenhados no sprite (linhas finas saindo da mão), objeto desenhado junto que duplica o efeito do jogo. Quadros 1 e 2 quase iguais. |
| fios | 0 | BAIXA | Rosto quase todo tapado pelo braço de trás; mão de trás cortada. |
| chidori_correr | 6 e 7 | MÉDIA | Cor muda: short e coxa de trás viram cinza-amarronzado (fora da paleta branco/creme); pé de trás do quadro 6 em pose confusa (sola virada para baixo junto do joelho). |
| contra_sharingan | 2 | MÉDIA | Torso e rosto de frente/3/4 para a câmera, braço em ângulo estranho atrás da cabeça: lado do corpo incoerente com o perfil dos outros quadros. |
| contra_sharingan | 0 | BAIXA | Rosto engolido pelo cabelo (mancha escura). |
| contra_sharingan | 0 a 3 | BAIXA | Pés 1 px mais baixos que o padrão (25 contra 20). |
| shuriken_salto | 2 | MÉDIA | Mortal de cabeça para baixo: cabeça pequena e preta, sem rosto, pernas e tronco confusos. |
| shuriken_salto | 3 | BAIXA | Rosto virado/meio escuro. |
| investida_relampago | 0, 1, 2 | MÉDIA | Três quadros quase iguais (a pose já nasce estendida): sem antecipação, e o quadro do acerto (1) não tem diferença. A palma aberta tem silhueta de garfo/espetos. |
| andar | 3, 4, 5 | MÉDIA | Short e coxa da frente em cinza-roxo salpicado de rosa (paleta que foge do creme dos outros quadros) e bolsa como mancha escura grande. |
| vitoria | 2 a 7 | MÉDIA | Personagem de frente (rosto e pés para a câmera), não de lado como pede a ficha, nem olhando para a direita. |
| vitoria | 4 a 7 | MÉDIA | Quatro quadros idênticos (30 tiques parado). |
| caido | 4 e 5 | MÉDIA | Antebraço com mão solta flutuando acima do corpo, sem ligação clara; confuso na leitura das pernas. Quadros idênticos (aceitável como segurado). |
| corrida_ataque | 0 e 1 | MÉDIA | Rosto praticamente invisível: a placa da bandana ocupa o lugar do olho e o cabelo cobre o resto. |
| corrida_ataque | 0 | BAIXA | Linha de base de 25 (1 px) no quadro 0. |
| pouso | 0 | BAIXA | Aterrissa em pé, ereto, antes de agachar: pequeno tranco entre o fim do `pulo` (encolhido) e a pose de impacto. |
| defesa | 0 a 2 | BAIXA | Rosto meio coberto e mãos como blocos (intencional), sem variação entre os 3 quadros. |
| todas | vários | MÉDIA (conjunto) | Franja rosada/marrom picotada em volta do cabelo, braços e pernas (visível ao lado do Naruto na comparação 4x); o contorno escuro limpo do Naruto não se repete. |
| todas | vários | BAIXA | Marcas de cabelo/bandana soltas e pixels isolados rosa nas bordas (a 5x). |

Contagem: ALTA = 2 (shishi_rendan quadro 1; shuriken_salto quadro 7).

## 4) As 3 correções que mais subiriam a nota

1. Refazer a antecipação/contato do `shishi_rendan` e consertar o pouso do `shuriken_salto`: trazer o chute para o quadro 1 (ou recolocar a ficha no quadro 2) e baixar o quadro 7 até a linha de base 20 (e subir os pés do quadro 1 a 20). Elimina as 2 ALTA e destrava F e C do pacote B.
2. Limpar o pacote B de objetos desenhados e das animações "paradas": tirar o laço de fio do `ryuka` e as linhas de fio do `fios`; dar quadros de impacto distintos no `ryuka` (3), `hosenka` (2), `investida_relampago` (1), e refazer as bochechas e o rosto do `katon` (5 a 7), o mortal do `shuriken_salto` (2) e o quadro 2 do `contra_sharingan`.
3. Corrigir a paleta/acabamento: repor o creme do short/coxa (andar 3 a 5, chidori_correr 6 e 7), limpar a franja rosada das bordas com uma passada de contorno escuro (como no Naruto), refazer a `vitoria` de perfil à direita com movimento nos quadros 4 a 7, e mostrar o rosto na `corrida_ataque`.

## O que não conferi
Não abri código, JSON nem outras pastas. Não vi o jogo rodando além da captura estática; a leitura de ciclo (salto entre último e primeiro quadro) foi feita por inspeção visual das tiras, sem medir pixel a pixel. As cores foram avaliadas a olho nas folhas 5x, não amostradas.
