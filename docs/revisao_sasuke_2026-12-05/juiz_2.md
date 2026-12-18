# Juiz 2 — Sasuke clássico (2026-12-05)

Régua: `docs/rubrica_personagens.md`. Material visto: folhas 5× de A e B (cada quadro ampliado; pés, mãos e rosto com zoom extra), `escala1x.png` dos dois pacotes, referência do usuário, Naruto × Sasuke e captura do jogo. Não abri código, JSON, notas anteriores nem `juiz_1.md`.
Altura e estilo na guarda: batem com o Naruto (cerca de 82 a 84 px nos dois; mesmo traço e mesma paleta). A roupa segue a referência (camisa azul de gola alta, protetores brancos, short branco, faixas, sandálias azuis, bandana).

## 1. Notas (animação × requisito)

Siglas: C = Constância, Q = Quadros e fluidez, A = Anatomia e acabamento, B = Beleza, P = Profissionalismo.

### Pacote A
| Animação | C | Q | A | B | P |
|---|---|---|---|---|---|
| parado | 9 | 9 | 8.5 | 8.5 | 8.5 |
| andar | 8 | 8.5 | 7 | 7.5 | 7.5 |
| correr | 8.5 | 8.5 | 8 | 8 | 8 |
| pulo | 8 | 8 | 7 | 7.5 | 7.5 |
| pouso | 8 | 8 | 8 | 8 | 8 |
| ataque1 | 9 | 6 | 8 | 8 | 7 |
| ataque2 | 9 | 6 | 8 | 8 | 7 |
| ataque3 | 8.5 | 8 | 8 | 8.5 | 8 |
| corrida_ataque | 8 | 8.5 | 7 | 7.5 | 7.5 |
| aereo | 8.5 | 6 | 8.5 | 8.5 | 7 |
| defesa | 9 | 8.5 | 8 | 8 | 8 |
| dano | 8 | 7.5 | 6 | 7 | 6.5 |
| caido | 8 | 7.5 | 7 | 7 | 7 |
| levantando | 8 | 8 | 7 | 7 | 7 |
| carregar | 9 | 8.5 | 8.5 | 8.5 | 8.5 |
| vitoria | 8.5 | 8 | 8 | 8.5 | 8 |

### Pacote B
| Animação | C | Q | A | B | P |
|---|---|---|---|---|---|
| shishi_rendan | 7.5 | 7 | 7 | 7 | 7 |
| chidori | 7 | 5.5 | 5 | 6 | 5 |
| chidori_correr | 8 | 6 | 7.5 | 6.5 | 5 |
| fios | 7 | 5.5 | 6 | 6.5 | 6 |
| contra_sharingan | 7.5 | 5.5 | 7 | 7 | 6 |
| katon | 7 | 7.5 | 7 | 7 | 7 |
| hosenka | 8.5 | 8 | 8 | 8 | 8 |
| ryuka | 8 | 7.5 | 8 | 7.5 | 7.5 |
| shuriken_salto | 7 | 4.5 | 5 | 6 | 4.5 |
| investida_relampago | 6 | 6 | 6 | 6.5 | 6 |
| chidori_carga | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |

## 2. Médias por requisito (truncadas, sem arredondar para cima)
| Pacote | C | Q | A | B | P |
|---|---|---|---|---|---|
| A (16 animações) | 8.4 | 7.7 | 7.6 | 7.8 | 7.5 |
| B (11 animações) | 7.4 | 6.5 | 6.8 | 6.9 | 6.4 |
| **Mantida (menor)** | **7.4** | **6.5** | **6.8** | **6.9** | **6.4** |

## 3. Defeitos
| Animação | Quadro | Grav. | O que está errado |
|---|---|---|---|
| ataque1 | 1 | ALTA | Acerto no tique 5 cai no quadro 1 (preparo, punho no rosto); o soco esticado (q2) só entra no tique 8. |
| ataque2 | 0 | ALTA | Acerto no tique 5 cai no q0 (recuo de 8 tiques); o soco (q1) só entra no tique 8. A ficha ainda fala em "golpe 8/8/4", mas o início é 5. |
| aereo | 2 | ALTA | Acerto no tique 4 cai no q2 (passada de pernas dobradas); o chute lateral (q3) só aparece no tique 7. |
| dano | 4 | ALTA | Mão da frente virou um borrão cinza meio transparente, com "dedos" em palito: resto do gerador, visível a 1×. |
| chidori | 1 | ALTA | Raio lilás desenhado na sprite (a ficha diz que o raio é efeito do jogo). |
| chidori | 5 | ALTA | Rastro cinza-branco saindo da mão (resto do gerador), visível a 1×. |
| chidori | 0→1→2 | ALTA | Tranco: guarda, depois estocada já esticada (q1), depois volta a agachar (q2 a q4) e estoca de novo (q5). O q1 está fora de ordem. |
| chidori_correr | todos | ALTA | Não lê como corrida de Chidori: braço esticado atrás na altura do ombro, igual ao `correr`; falta a mão baixa e para trás. |
| fios | 0–1 | ALTA | Começa com os braços já lançados e os fios esticados; a puxada (q2, q3) vem depois. Tranco ao sair da guarda e antecipação invertida. |
| fios | 4 | ALTA | Antebraço e fios viram mancha cinza-rosada (rastro do gerador). |
| fios | 2 | MÉDIA | Tronco de frente para a câmera e os fios somem entre o q1 e o q2. |
| contra_sharingan | 1 | ALTA | Acerto no tique 3 cai no q1 (ajoelhado no chão); o gancho (q3) só entra no tique 6. |
| contra_sharingan | 0 | MÉDIA | Começa encolhido no chão, não "saindo da defesa" (a defesa é em pé). |
| shuriken_salto | 4 | ALTA | Riscos cinza de velocidade desenhados na mão (resto do gerador). Além disso, o arremesso vai para trás e para cima, longe do alvo. |
| shuriken_salto | 5–9 | ALTA | Não lê como salto para trás: voa de cabeça para a frente (q5 a q7), fica de pé parado no ar (q8, cerca de 32 px acima do chão) e aterrissa à frente do ponto de partida. |
| investida_relampago | 6 | ALTA | De costas (vê-se a nuca e o nó da bandana) no meio de uma investida de perfil. |
| investida_relampago | 3, 8 | MÉDIA | Volta à guarda no meio da investida (q3); o "golpe de mão no fim" não existe: os socos estão em q1, q2 e q4 e o fim é guarda. |
| katon | 4–6 | MÉDIA | Cabeça maior e de outro desenho; o olho aparece na altura da boca (q4) e o rosto vira um amontoado (q6), em pose segurada por cerca de 26 tiques. |
| katon | 0–1 | MÉDIA | Dois quadros idênticos no começo dos selos. |
| shishi_rendan | 3, 7, 9 | MÉDIA | Perna do chute embolada (q3), coxa e bolsa viram mancha (q7), cabelo e rosto borrados no pouso (q9). O "giro no ar" não aparece. |
| shishi_rendan | 1 | BAIXA | Acerto no tique 9 ainda no q1 (de pé); o chute começa no tique 9,9. |
| ataque3 | 1 | MÉDIA | Acerto no tique 8 no q1 (joelho); o chute esticado entra no tique 9. |
| corrida_ataque | 0–1 | MÉDIA | Fiapo cinza sob o braço de trás, ligando a mão ao quadril (resto do gerador). |
| corrida_ataque | 0–1 | MÉDIA | A mão da frente é pontuda, não um punho; o rosto não lê (a placa da bandana parece um olho cinza). |
| andar | 3 | MÉDIA | Pernas cruzadas fundidas, os dois pés viram um bloco só; a bolsa da coxa escorrega de perna entre q3 e q5. |
| pulo | 0–1 | MÉDIA | Punhos viram bolhas rosadas; o q1 fica quase de frente (pés empilhados). |
| caido | 0–1, 4, 6–7 | MÉDIA | q0 e q1 quase iguais; mão em bolha no q4; mão em fiapo cinza no q6 e no q7. |
| levantando | 1, 4, 7 | MÉDIA | Perna em "argola" no q1; pernas e mãos emboladas no q4; mãos em bolha no q7. |
| dano | 3 | MÉDIA | Pose reta e rígida com braço sumido; o salto para a guarda do q4 dá tranco. |
| correr | 5 | MÉDIA | Pernas e coxas fundidas num borrão branco e rosa. |
| hosenka | 3 | BAIXA | Pixel vermelho solto na ponta do cabelo. |
| ryuka | 1 | BAIXA | Pixel vermelho solto junto da boca; os q2 e q3 são praticamente iguais. |
| parado / geral | vários | BAIXA | Franja roxa (vazamento do magenta) nas bordas do cabelo e dos joelhos; punhos meio cinzentos. |
| vitoria | — | BAIXA | A ficha descreve outra vitória (polegares para si, esfrega o nariz); o desenho é mão na cintura. Corrigir a ficha. |

Total: **15 defeitos ALTA**.

## 4. As 3 correções que mais sobem a nota
1. **Acertar o quadro de contato com o tique do acerto** em ataque1, ataque2, aereo, contra_sharingan (e no limite ataque3 e shishi_rendan): adiantar o quadro do golpe esticado para o tique de `inicio` ou atrasar o `inicio`. Custa pouco e tira 4 ALTA de Quadros e Profissionalismo.
2. **Limpar os restos do gerador e reordenar**: chidori q1 e q5 (raio e rastro), shuriken_salto q4, dano q4 (mão fantasma), fios q4, fiapo da corrida_ataque, pixels vermelhos. Tirar o q1 fora de ordem do chidori e fazer os fios começarem da guarda (puxa, depois lança).
3. **Gerar de novo, a partir da guarda, as três que não leem**: shuriken_salto (salto para trás real com arremesso para a frente e pouso atrás do ponto de partida), investida_relampago (corpo baixo de perfil, sem virar de costas, golpe de mão no fim) e chidori_correr (mão direita baixa e para trás). De quebra, refazer os quadros embolados de andar q3, levantando q1 e q4, caido q4 a q7 e katon q4 a q6.

## 5. Veredito
**REPROVADO.** Notas mantidas: Constância 7.4, Quadros 6.5, Anatomia 6.8, Beleza 6.9, Profissionalismo 6.4, todas abaixo de 8.
Ficaram abaixo de 8 em algum requisito: andar, pulo, ataque1, ataque2, corrida_ataque, aereo, dano, caido, levantando (A); shishi_rendan, chidori, chidori_correr, fios, contra_sharingan, katon, ryuka, shuriken_salto, investida_relampago (B).
Chegam a 8 em tudo: parado, correr, pouso, ataque3, defesa, carregar, vitoria, hosenka, chidori_carga.
