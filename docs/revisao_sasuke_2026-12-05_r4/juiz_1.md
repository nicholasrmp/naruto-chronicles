# Juiz 1 (cego) - Sasuke r4

Lido a 5x: A: parado_0, correr_0, ataque3_0, aereo_0, caido_0/1, levantando_0, dano_0, corrida_ataque_0.
B: shishi_rendan_0/1, shuriken_salto_0/1, contra_sharingan_0, katon_0, chidori_0, hosenka_0, ryuka_0, fios_0, investida_relampago_0, chidori_correr_0.
Só a 1x (não lidas a 5x): andar, pulo, pouso, ataque1, ataque2, defesa, vitoria, carregar, chidori_carga, katon quadro 4, hosenka 4-7, ryuka 4-5, investida/chidori últimos quadros. Medição de pixels com Pillow NÃO feita (julgamento visual).

## Notas (média por requisito: Constância / Quadros e fluidez / Anatomia / Beleza / Profissionalismo)
- Pacote A: 8 / 8 / 8 / 8 / 8 (provisório nas animações só vistas a 1x)
- Pacote B: 8 / 7 / 7 / 8 / 7

Geral: paleta fiel à referência (camisa azul gola alta, protetores brancos, short creme, faixas brancas, sandálias azuis, bolsa na coxa, bandana). Escala igual ao parado. Olha para a direita.

## Defeitos
### Pacote A
- caido q4/q5: idênticos (6 tiques cada) - MÉDIA se não for pausa intencional; parece quadro repetido onde devia haver quique/assentamento.
- caido q0-q3: braço de cima e punho rosa soltos acima do corpo, mão sem leitura (cor rosada sem protetor em q1/q2) - BAIXA.
- caido q0 -> q1: salto grande de posição/altura do corpo (queda), aceitável - BAIXA.
- aereo q2: bolsa da coxa fica na coxa de frente, e a perna de trás aparece curta/dobrada com pé sob o corpo; leitura ok - BAIXA.
- aereo q0/q1: pernas muito parecidas, pouca diferença entre os dois quadros (2 tiques cada) - BAIXA.
- corrida_ataque q0/q1: quase iguais (declarado na ficha); resquício cinza/rosado (fiapo) entre braço de trás e quadril em ambos - BAIXA.
- parado: pixels magenta-escuro/roxo nas bordas de cabelo e roupa (contorno rosado) em todos os quadros - BAIXA. Mão da frente rosada sem protetor claro - BAIXA.
- correr q0-q3: mão de trás sem dedos legíveis, cabelo em massa - BAIXA; pé da frente em q1 voa para trás muito longe (leitura de braço/perna ok).
- levantando q3: perna de trás (esquerda) com pé grande e short amassado, protetor do braço de trás pouco legível - BAIXA. q0: braço de trás vira massa branca/rosa sob o corpo - MÉDIA leve.
- dano q0-q2: tronco inclina para trás mas pés quase fixos; q2 perna da frente reta e mão da frente pouco legível - BAIXA.
- ataque3: quadro 2 (chute estendido, acerto) está certo; q1 joelho com bolsa em primeiro plano grande no quadril - BAIXA.

### Pacote B
- shuriken_salto q1: boneco de FRENTE (corpo frontal, sem leitura de perfil, pernas paralelas com ambas as faixas visíveis) - ALTA (corpo de frente num movimento de perfil).
- shuriken_salto q2: mortal de cabeça para baixo; cabeça vira massa preta, braços/mãos viram bolhas rosadas, perna de cima com faixa/coxa confusa - ALTA (anatomia ilegível); q3 sem o rosto legível, pernas sobrepostas.
- shuriken_salto q4/q5: quase iguais; a shuriken não aparece (efeito do jogo), mas o braço de arremesso já está estendido em q4 e q5; o tique do acerto (q4) cai num quadro igual ao seguinte - MÉDIA. Sprite com altura muito diferente entre quadros (salto): aceitável.
- shishi_rendan q3 (acerto é q2): em q2 o chute sobe com perna de trás e braço de baixo bem; em q3 a perna alta e a perna de baixo têm cor suja (pixels rosados/cinza manchados na coxa e panturrilha) - MÉDIA. q4 punho de trás rosa sem protetor e perna de cima fina - MÉDIA.
- shishi_rendan q1: perna da frente com pé de baixo visível, mas pé de trás aponta para o lado errado (pé de baixo parece chapado com ponta para trás) - MÉDIA.
- shishi_rendan q7/q8: q7 é a pose de queda; q8 a 1x tem o corpo inclinado e boneco menor/mais baixo que o parado - BAIXA.
- contra_sharingan q1: braço levantado com mão grande e rosada, rosto de perfil três-quartos bom; mas a altura do quadro é maior que o parado (braço ergue) - ok; q0 e q2 cabelo cobre olhos (rosto ilegível) - MÉDIA.
- contra_sharingan q0/q2 quase iguais (pose agachada, mãos trocadas) - BAIXA.
- katon q0-q2: selos de mão com dedos escuros viram massa preta na frente do rosto (q1/q2) - MÉDIA (dedos/boca ilegíveis). q3: sopro ok, boca aberta ok, mas há pixel solto branco/rosa à frente do rosto (fumaça/dedo?) - BAIXA.
- katon q3 segurado 22 tiques: aceitável como pose de sopro.
- hosenka q2/q3: pixel vermelho solto à direita do cabelo em q3 - BAIXA (resto de fogo); mãos juntas viram bloco - BAIXA; q0-q3 muito parecidos entre si (selos repetidos) - BAIXA.
- ryuka q1-q3: pixels vermelhos soltos junto à boca (q1) e um fio/arame escuro (q0, q2, q3) à frente da cintura, objeto desenhado junto - MÉDIA; q2/q3 quase iguais - BAIXA.
- fios q1/q2: fios cinza-rosados à frente da mão, risco/arco solto do gerador - MÉDIA; q0 braço de trás sem mão legível.
- investida_relampago q0: riscos brancos/cinza soltos junto à perna de trás (resto do gerador) - ALTA a 5x, MÉDIA no jogo; q1/q2 quase iguais (16 tiques de pose segurada, intencional). Mão aberta ok.
- chidori q2/q3 quase iguais; q4 (acerto) lido só a 1x: estocada ok - BAIXA.
- chidori_correr: mão de trás aberta com dedos legíveis, bom. q0 e q3 parecidos, ciclo de 7 quadros: laço não conferido a 5x - BAIXA.
- chidori_carga: não conferido a 5x.

## Animações com algum requisito abaixo de 8
- shuriken_salto (Constância, Anatomia, Beleza, Profissionalismo ~5-6; quadros/fluidez 7).
- shishi_rendan (Anatomia 7, Profissionalismo 7).
- fios (Anatomia 7).
- investida_relampago (Anatomia 6-7).
- ryuka (Anatomia 7).
- katon (Anatomia 7).
- contra_sharingan (Beleza/Anatomia 7).
- caido (Quadros e fluidez 7: q4=q5).
- levantando (Anatomia 7-8, braço de trás em q0).
(Demais animações do pacote A: 8 nas lidas; as não lidas a 5x ficam sem nota firme.)

## 5 correções que mais subiriam a nota
1. Refazer shuriken_salto q1 (de frente) e q2/q3 (mortal de cabeça para baixo, cabeça e mãos viram massa) com perfil à direita e mãos/cabeça legíveis.
2. Limpar riscos/fios soltos: investida_relampago q0, fios q1/q2, ryuka (arame na cintura e pixels vermelhos na boca), hosenka q3 (pixel vermelho).
3. Dar rosto/mãos legíveis nos selos do katon q1/q2 e contra_sharingan q0/q2 (cabelo cobrindo olhos, dedos viram massa preta).
4. Limpar as manchas rosadas/cinza em shishi_rendan q3/q4 (coxas, punho de trás sem protetor) e corrigir o pé chapado do q1.
5. Dar movimento a caido q4/q5 (hoje iguais; quique ou assentamento) e corrigir o braço de trás em levantando q0; remover o contorno magenta/roxo nas bordas em todas as folhas.
