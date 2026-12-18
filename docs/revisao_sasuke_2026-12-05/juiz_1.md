# Juiz 1 - Sasuke clássico (2026-12-05)

Régua: docs/rubrica_personagens.md. Notas sem arredondar para cima. Leitura feita só nas folhas 5x, escala1x, fichas, referência, comparação com o Naruto e captura.
Fidelidade geral: camisa azul-escura de gola alta, protetores de braço brancos, short branco/creme, faixas brancas nas pernas, sandálias azuis, bandana e cabelo espetado batem com a referência. Altura e estilo batem com o Naruto na comparação 4x e na captura. Ressalva: o contorno e as pontas do cabelo têm franja arroxeada em quase todos os quadros (lê como resto do fundo magenta; BAIXA, não medi pixel a pixel). A linha de base dos pés não foi medida com Pillow; só olhada nas folhas (parece estável nas animações de chão de A; B tem várias fora do chão de propósito).

## 1. Tabela (Con = Constância, Flu = Quadros e fluidez, Ana = Anatomia e acabamento, Bel = Beleza, Pro = Profissionalismo)

### Pacote A
| Animação | Con | Flu | Ana | Bel | Pro |
|---|---|---|---|---|---|
| parado | 9 | 8.5 | 9 | 8.5 | 8.5 |
| andar | 8 | 8.5 | 8 | 8 | 8 |
| correr | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| pulo | 8.5 | 8 | 8.5 | 8 | 8 |
| pouso | 8.5 | 8.5 | 8.5 | 8 | 8.5 |
| ataque1 | 8.5 | 8 | 8.5 | 8.5 | 8.5 |
| ataque2 | 8.5 | 8 | 8.5 | 8.5 | 8.5 |
| ataque3 | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| corrida_ataque | 8 | 8 | 8 | 8 | 8 |
| aereo | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| defesa | 8.5 | 8 | 8.5 | 8.5 | 8.5 |
| dano | 8 | 8 | 7.5 | 8 | 8 |
| caido | 8 | 8 | 7.5 | 7.5 | 7.5 |
| levantando | 8 | 8.5 | 7.5 | 8 | 8 |
| carregar | 8.5 | 7.5 | 8.5 | 8.5 | 8 |
| vitoria | 8.5 | 7 | 8.5 | 8 | 7.5 |

### Pacote B
| Animação | Con | Flu | Ana | Bel | Pro |
|---|---|---|---|---|---|
| shishi_rendan | 8 | 6 | 7.5 | 7.5 | 7 |
| chidori | 8 | 7 | 6 | 7.5 | 7 |
| chidori_correr | 8.5 | 8 | 8.5 | 8 | 7.5 |
| fios | 8.5 | 8 | 7.5 | 8 | 8 |
| contra_sharingan | 7 | 5.5 | 7 | 6.5 | 6.5 |
| katon | 8 | 7 | 8 | 8 | 7.5 |
| hosenka | 8.5 | 7.5 | 8 | 8 | 8 |
| ryuka | 8 | 7.5 | 7 | 7.5 | 7 |
| shuriken_salto | 8 | 7 | 7.5 | 7.5 | 7 |
| investida_relampago | 8 | 7 | 6 | 7.5 | 6.5 |
| chidori_carga | 8.5 | 7.5 | 8.5 | 8.5 | 8 |

## 2. Médias por requisito
| Requisito | Pacote A (16 anim.) | Pacote B (11 anim.) |
|---|---|---|
| Constância | 8.37 | 8.09 |
| Quadros e fluidez | 8.12 | 7.09 |
| Anatomia e acabamento | 8.28 | 7.41 |
| Beleza | 8.22 | 7.68 |
| Profissionalismo | 8.19 | 7.27 |

Pela régua (média mantida >= 8 e nenhuma animação < 8): A passa nas médias mas tem animações abaixo de 8; B reprova em quatro requisitos.

## 3. Defeitos

| Animação | Quadro | Gravidade | O que está errado |
|---|---|---|---|
| chidori | 1 e 5 | ALTA | Raio lilás/cinza desenhado dentro do quadro, na mão; a ficha diz que o raio é efeito do jogo (resto do gerador / objeto desenhado junto; vai duplicar com o efeito do jogo). |
| chidori | 1 | MÉDIA | Pose de estocada já no tique 3, depois recua (q2-q4) e estoca de novo no q5: a leitura antecipação > contato > recuperação fica invertida. |
| shishi_rendan | 1 (tique do acerto, 9) | ALTA | O quadro na tela no acerto é o do corpo em pé, sem perna levantada; o chute só aparece em q2/q3. Contato fora do golpe. |
| shishi_rendan | 4 e 5 | MÉDIA | Tronco horizontal com pernas verticais e braços pendurados: pose difícil de ler, braço de trás quase some. |
| shishi_rendan | 9 | MÉDIA | Cabeça encolhida e cabelo cobrindo o rosto, destoa dos demais quadros. |
| investida_relampago | 6 | ALTA | Corpo de costas (nuca e bandana para o jogador) num movimento de perfil; tranco de pose entre q5 e q7. |
| investida_relampago | 1 e 2 | BAIXA | Quadros quase idênticos (3,3 tiques cada). |
| contra_sharingan | 0 e 1 | ALTA | Começa ajoelhado/deitado no chão, não "saindo da defesa"; o quadro do acerto (q1, tique 2) é uma pose agachada sem golpe. |
| contra_sharingan | 3 | MÉDIA | Corpo esticado e braço levantado fora da proporção do restante; pés fora da linha de base. |
| contra_sharingan | 4 a 6 | MÉDIA | Rosto/tronco quase de frente (4) e retorno sem pose de guarda; não fecha com o parado. |
| katon | 0/1, 2/3, 4/5/6 | MÉDIA | Poses repetidas em pares e trio; só 3 poses distintas em 8 quadros. |
| katon | 4 a 6 | BAIXA | Boca vira mancha preta; rosto quase de frente. |
| hosenka | 2 a 6 | MÉDIA | Cinco quadros quase idênticos; pouco movimento de sopro. |
| hosenka | 3 | BAIXA | Pixel vermelho solto na ponta do cabelo. |
| ryuka | 0 a 5 | MÉDIA | Laços pretos dos fios atravessam pernas e pés e lêem como sujeira; q1-q3 e q4-q5 quase idênticos, seguradas por 19 tiques. |
| ryuka | 1 a 5 | BAIXA | Pontos vermelhos na boca. |
| fios | 4 | MÉDIA | Fios viram borrão rosado difuso; nos q0/q1 os fios são linhas finas quase invisíveis a 1x. |
| shuriken_salto | 4 | MÉDIA | Faixa branca de movimento desenhada atrás da mão (resto/efeito); o shuriken não aparece. |
| shuriken_salto | 5 a 7 | MÉDIA | Três quadros quase iguais, corpo de bruços lendo como mergulho para a frente, não salto para trás; q9 = q10 duplicados. |
| chidori_correr | 0 a 5 | MÉDIA | Praticamente a mesma corrida do `correr`; a mão do Chidori não se distingue (braço de trás igual). |
| chidori_carga | 0 a 6 | MÉDIA | Sete quadros quase idênticos; o tremor não se vê (laço parado). |
| dano | 4 | MÉDIA | Mancha rosada em forma de X no lugar da mão da frente. |
| dano | 3 | MÉDIA | Braço da frente vira bloco sem forma; torso de 3/4 estreito. |
| caido | 3 e 4 | MÉDIA | Braços e pernas amontoados, joelhos e botas se sobrepõem; membros difíceis de contar. |
| caido | 0 e 1 | BAIXA | Quadros quase iguais. |
| levantando | 4 | MÉDIA | Massa de mãos, joelhos e faixas sem forma; ilegível a 1x. |
| vitoria | 4 a 7 | MÉDIA | Quatro quadros idênticos (30 tiques parados) e a ficha promete polegares e esfregar o nariz, que não aparecem (só mãos na cintura). |
| carregar | 0 e 1 | MÉDIA | Só 2 quadros para um selo que a ficha descreve; mudança entre eles é só a base. |
| ataque1 | 2 (tique 8) | MÉDIA | Pela ficha o acerto cai no tique 5, quando o quadro exibido (q1) ainda é preparo; o soco aparece 3 tiques depois. Mesmo caso no ataque2 (q0 no acerto, soco só no q1). |
| andar | 3 e 7 | BAIXA | Torso estreito, quase frontal. |
| pulo | 1 | BAIXA | Pose em pé, não "encolhida" como a ficha diz. |
| corrida_ataque | 0 e 1 | BAIXA | Braço de trás quase sem volume, listra cinza perto do quadril. |
| geral | vários | BAIXA | Franja arroxeada no contorno do cabelo e do corpo. |

Total ALTA: 4 (chidori q1/q5 raio; shishi_rendan contato fora do chute; investida_relampago q6 de costas; contra_sharingan q0-q1 no chão e contato sem golpe).

Animações com algum requisito abaixo de 8:
- A: dano (Ana), caido (Ana, Bel, Pro), levantando (Ana), carregar (Flu), vitoria (Flu, Pro).
- B: todas as 11: shishi_rendan, chidori, chidori_correr (Pro), fios (Ana), contra_sharingan, katon, hosenka, ryuka, shuriken_salto, investida_relampago, chidori_carga (Flu).

## 4. As 3 correções que mais subiriam a nota
1. Refazer as animações de B com defeito ALTA: tirar o raio do `chidori` (q1/q5), corrigir o quadro do acerto do `shishi_rendan` (levar o chute para o tique 9) e refazer `investida_relampago` q6 (de perfil) e `contra_sharingan` q0-q3 (sair da guarda em pé, com uppercut no tique 2). Isso remove todas as ALTA.
2. Dar poses distintas onde há quadros repetidos (katon, hosenka, ryuka, shuriken_salto, chidori_carga, vitoria, caido): trocar cópias por poses reais ou encurtar a duração; no `vitoria` desenhar os gestos da ficha (polegares, nariz); no `shuriken_salto` fazer o salto para trás e mostrar o shuriken ou tirar a faixa.
3. Limpar os quadros amontoados e as manchas: dano q3/q4 (mão da frente), caido q3/q4 e levantando q4 (membros legíveis), fios q4 e laços de fio do ryuka; e limpar a franja arroxeada do contorno em todos os quadros.
