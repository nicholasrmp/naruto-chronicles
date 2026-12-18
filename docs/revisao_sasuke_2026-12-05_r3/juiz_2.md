# Juiz 2 — Sasuke clássico, rodada 3 (2026-12-05)

Régua: docs/rubrica_personagens.md. Material lido: só as folhas 5× de A e B, as escala1x, as fichas, a referência do usuário, o Naruto × Sasuke parado e a captura do jogo.
Cada quadro foi conferido ampliado (zoom extra de 2× a 5× sobre a folha 5×): pés, mãos, os dois lados, rosto e pixels soltos. Também contei por script os buracos transparentes dentro do boneco.
Altura e estilo batem com o Naruto (lado a lado e na captura); a roupa bate com a referência.

## 1) Notas por animação
C = Constância, Q = Quadros e fluidez, A = Anatomia e acabamento, B = Beleza, P = Profissionalismo.

### Pacote A
| Animação | C | Q | A | B | P |
|---|---|---|---|---|---|
| parado | 9 | 9 | 8,5 | 8,5 | 8,5 |
| andar | 7,5 | 8,5 | 7 | 7,5 | 7,5 |
| correr | 8 | 8,5 | 7 | 8 | 7,5 |
| pulo | 8,5 | 8,5 | 8 | 7,5 | 8 |
| pouso | 8,5 | 8 | 8 | 8 | 8 |
| ataque1 | 8,5 | 8,5 | 8,5 | 8 | 8 |
| ataque2 | 8,5 | 8,5 | 8 | 8 | 8 |
| ataque3 | 8 | 9 | 8 | 8,5 | 8,5 |
| corrida_ataque | 8 | 8,5 | 7,5 | 7,5 | 7,5 |
| aereo | 8 | 8,5 | 8 | 8 | 8 |
| defesa | 9 | 8,5 | 8 | 8 | 8 |
| dano | 8,5 | 8,5 | 8,5 | 8,5 | 8,5 |
| caido | 8 | 8 | 7 | 7 | 7 |
| levantando | 8 | 8 | 7 | 7,5 | 7,5 |
| carregar | 8,5 | 8 | 8,5 | 8,5 | 8,5 |
| vitoria | 8 | 8 | 7 | 7,5 | 7,5 |

### Pacote B
| Animação | C | Q | A | B | P |
|---|---|---|---|---|---|
| shishi_rendan | 8 | 6 | 7 | 7 | 6,5 |
| chidori | 8,5 | 8,5 | 8 | 8 | 8 |
| chidori_correr | 8 | 8,5 | 7,5 | 8 | 7,5 |
| fios | 8,5 | 8 | 8 | 8 | 8 |
| contra_sharingan | 7,5 | 8 | 7 | 7 | 7 |
| katon | 7 | 7,5 | 5,5 | 5,5 | 6 |
| hosenka | 8,5 | 8 | 8 | 8 | 8 |
| ryuka | 8 | 8 | 7,5 | 7,5 | 7,5 |
| shuriken_salto | 8 | 8 | 7 | 7,5 | 7,5 |
| investida_relampago | 7,5 | 7,5 | 6 | 7 | 6 |
| chidori_carga | 7,5 | 8,5 | 8,5 | 8,5 | 8 |

## 2) Médias por requisito
| Pacote | Constância | Quadros | Anatomia | Beleza | Profissionalismo |
|---|---|---|---|---|---|
| A (16 anim.) | 8,28 | 8,41 | 7,78 | 7,91 | 7,91 |
| B (11 anim.) | 7,91 | 7,86 | 7,27 | 7,45 | 7,27 |

## 3) Defeitos
| Animação | Quadro | Gravidade | O que está errado |
|---|---|---|---|
| investida_relampago | 0–3 | ALTA | Protetores de antebraço e faixas da canela cheios de buracos transparentes (43 furos contados; o cenário aparece pelo braço e pela perna). Na escala 1× isso vira um xadrez cinza. Resto de limpeza de fundo. |
| katon | 3, 4 | ALTA | Resto de fogo na boca: pixels laranja nos lábios (q3) e um risco laranja/rosa saindo da boca (q4). O fogo é do jogo. |
| shishi_rendan | 1 | ALTA | Golpe com início 9 → na tela fica o q1 (6,6–9,9), uma passada em pé com os braços baixos, sem chute. O chute ascendente só começa no q2. |
| katon | 5–7 | MÉDIA | Bochecha estufada desenhada como uma bola rosa enorme na frente do rosto; a cabeça fica deformada e lê como nariz de palhaço. Perfil do rosto em bico nos q3–4. |
| investida_relampago | 0–2 | MÉDIA | Três quadros iguais, e o q0 já está todo estendido: falta antecipação. O padrão das faixas também difere do parado. |
| shishi_rendan | 3, 7 | MÉDIA | q3: perna do chute vira massa rosa/cinza, sem joelho nem canela legíveis. q7: pé de trás solto no ar, sem canela, e mancha escura grande (bolsa) na coxa. |
| shishi_rendan | 4–5 | MÉDIA | Os dois braços pendurados retos e paralelos (pose de boneco); sem linha de ação. |
| contra_sharingan | 2–3 | MÉDIA | Pernas viram massa rosa/cinza (joelhos e canelas fundidos); o punho e o protetor do braço erguido ficam rosados e sujos. Tronco de frente. |
| contra_sharingan | 0 | MÉDIA | Rosto coberto pelo cabelo, sem leitura. |
| caido | 2, 4, 5 | MÉDIA | Rosto sem olho nem boca (pele lisa). Pernas e bolsa viram blocos cinzas confusos quando deitado; mão erguida em toco no q4/5. |
| levantando | 2–4 | MÉDIA | Pernas, braços e sandálias embolados (q2 sentado, q3 de quatro com três "colunas" verticais). |
| vitoria | 4–7 | MÉDIA | Braço da direita reduzido a uma tira na borda do tronco (quase sumido). O antebraço da mão na cintura sai para baixo a partir da mão (leitura invertida). Corpo de frente, mas a ficha pede "de lado". |
| andar | 3–5 | MÉDIA | O short fica rosado e sujo no q3; a coxa de trás se funde ao short; a bolsa da coxa troca de posição e vira mancha. |
| correr | 2, 5 | MÉDIA | Perna de trás embolada; no q5 há duas rótulas lado a lado e o short fica acinzentado. |
| chidori_correr | 6–7 | MÉDIA | Faixas e canela de trás perdem o branco (cinza-rosado sujo); no q6 o pé da passada some atrás da outra perna. A mão de trás vai esticada à altura do peito, não "baixa, perto do quadril" como pede a ficha. |
| chidori_carga | 0–6 | MÉDIA | A bolsa da coxa sumiu (só sobram faixas listradas), ao contrário do parado e da referência. |
| corrida_ataque | 0–1 | MÉDIA | A placa da bandana cai em cima do olho: rosto sem leitura. Há ruído cinza entre a mão de trás e o tronco. |
| chidori | 4 | MÉDIA | A mão "aberta" do golpe é um bloco cinza-rosado, sem dedos; lê como punho/protetor. |
| shuriken_salto | 2–3 | MÉDIA | Mortal (q2) embolado; no q3 o rosto fica coberto pela bandana e as pernas embolam. |
| ryuka | 1–5 | MÉDIA | Pixel vermelho solto na frente da boca em vários quadros (resto de fogo). O laço do fio muda de forma a cada quadro e passa por cima dos pés. |
| hosenka | 3 | BAIXA | Pixel vermelho solto na frente do cabelo. |
| ataque3 / ataque2 | a3 q4, a2 q4 | BAIXA | Punho da frente vira bolha cinza-rosada. |
| aereo | 2 | BAIXA | Bolsa desenhada como mancha escura no meio do short. |
| parado | todos | BAIXA | Pé de trás em bloco, visto de frente (não é ponta para trás); contorno do punho um pouco sujo. |
| carregar | 1 | BAIXA | As mãos não fecham o selo citado na ficha (punho à frente e outro no peito). |

Pés: não achei pé chapado com a ponta para trás. Os pés de trás de investida, chidori e parado estão virados para a câmera (dedos visíveis embaixo), o que é aceitável.
Tique do acerto conferido: ataque1 q2, ataque2 q1, ataque3 q2, corrida q0, aereo q2, chidori q4, fios q2, contra q1, hosenka q2, ryuka q3, shuriken q4 e investida q1 estão certos. O shishi_rendan q1 está errado.

## 4) As 3 correções que mais subiriam a nota
1. **katon q3–q7:** refazer o rosto do sopro, a partir da guarda, com bochecha estufada discreta dentro do contorno da cabeça e lábios em "o". Apagar o risco e os pixels laranja da boca. Isso tira uma ALTA e a pior nota do pacote B.
2. **investida_relampago:** tapar os 43 furos (repintar os protetores e as faixas com o branco liso do parado) e trocar o q0 por um quadro de antecipação (braço recolhido). Isso tira uma ALTA e a MÉDIA de quadro repetido.
3. **shishi_rendan:** fazer o q1 já mostrar o joelho subindo ou o pé saindo para cima, ou mover o acerto para o q2 (passar o início para 10, ou encurtar o q0/q1). Limpar a perna no q3, o pé solto no q7 e os braços pendurados nos q4–5.
(Depois disso: a limpeza das pernas embaçadas em andar q3–5, correr q2/5, contra_sharingan q2–3, caido e levantando é o que segura Anatomia A abaixo de 8.)

## 5) Veredito
**REPROVADO.** Anatomia (A 7,78; B 7,27), Beleza (A 7,91; B 7,45), Profissionalismo (A 7,91; B 7,27) e, no pacote B, Constância (7,91) e Quadros (7,86) ficam abaixo de 8. Há 3 defeitos ALTA e várias animações com requisito abaixo de 8 (lista no resumo).
