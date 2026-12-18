# Juiz 2 (cego), rodada 2: jogáveis Iruka, Haku, Zabuza e Mizuki (2026-12-07)

> Gravado pela Frente 1 a partir da resposta do juiz (o perfil dele é só leitura). Texto do juiz, sem mudanças de nota.

Método: cada quadro recortado pelo `data/characters/<id>.json` (104 animações), folhas de contato 2–3×, ampliações 4–5×, pés e cabeças 5–8×, comparação na escala do jogo com o Naruto `parado`/`ataque1`. Medidas com Pillow: altura, linha do pé, centro x das pernas na entrada e saída de cada tira, diferença de pixels entre vizinhos e na emenda dos laços, cores fora da paleta da guarda, semitransparência e magenta.

Medidas gerais:
- Linha do pé cravada em todos os quadros de chão (Iruka e Mizuki 131/136, Haku 123/128, Zabuza 185/192 e 193/200); exceções são quadros no ar.
- Nenhum pixel semitransparente, nenhum magenta; tamanho de cada folha bate com o JSON.
- Altura: Naruto 84, Haku 88, Iruka 100–104, Mizuki 100, Zabuza ~100 de corpo (133 com a espada).
- Paleta: Haku, Zabuza e Mizuki 0% fora da paleta da guarda (exceto o `salto_espelho` q3 de propósito). Iruka 1–4% fora em `giro_baixo`, `chute_forte`, `bote`, `corrida_ataque`, `combo_chunin`.
- Laços emendam sem salto; todos olham para a direita.

## 1. Tabelas (C | F | A | B | P; quadros a partir de 0)

### Iruka
| animação | C | F | A | B | P | defeito principal |
|---|---|---|---|---|---|---|
| parado | 8 | 9 | 9 | 9 | 8 | cicatriz do nariz não se lê; guarda nova (selo e kunai) não conversa com o resto (guarda de punhos) |
| andar | 8 | 9 | 9 | 9 | 9 | guarda de punhos, diferente do `parado` |
| correr | 9 | 9 | 9 | 9 | 9 | — |
| pulo | 9 | 9 | 9 | 9 | 9 | — |
| pouso | 9 | 9 | 9 | 9 | 9 | — |
| ataque1 | 8 | 8 | 9 | 9 | 9 | q0 em guarda de punhos: tranco saindo do `parado` |
| aereo | 9 | 9 | 9 | 9 | 9 | — |
| defesa | 8 | 9 | 9 | 9 | 9 | guarda diferente do `parado` |
| dano | 9 | 9 | 9 | 9 | 9 | — |
| caido | 9 | 9 | 9 | 9 | 9 | q0≈q1 (baixa) |
| levantando | 9 | 7 | 9 | 9 | 8 | q3 = q4 idênticos; q7→q8 salta de agachado para em pé |
| carregar | 9 | 8 | 9 | 9 | 9 | só 2 desenhos de corpo |
| vitoria | 9 | 9 | 8 | 8 | 9 | q2: mancha branca ~3×3 na boca |
| ataque2 | 7 | 8 | **6** | 7 | 7 | **q2–q3 de costas** em corte de perfil; kunai muda de pega e tamanho |
| ataque3 | 7 | 7 | **6** | **6** | **6** | **q2 quase deitado, de costas**, 241 ms; entra −18 px e sai +12 px |
| determinacao | 8 | 9 | 8 | 8 | 8 | q2–q3 colete cinza manchado de vermelho; pixels vermelhos soltos (q0, q1, q6) |
| substituicao | 9 | 8 | 9 | 9 | 8 | 6 quadros quase iguais; igual ao `jutsu` |
| contra_substituicao | 9 | 9 | 8 | 9 | 9 | q1–q2 mancha marrom nas costas do colete |
| combo_chunin | 8 | 7 | 8 | 8 | 8 | q5≈q6; entra +19 px; laranja solto no punho q0 |
| chuva_shurikens | 9 | 9 | 9 | 9 | 9 | — |
| kunais_sequencia | 9 | 9 | 9 | 9 | 9 | — |
| investida_kunai | 9 | 9 | **6** | 7 | 7 | **q1 risco vermelho e branco no colete** |
| contencao | 9 | 8 | 9 | 9 | 9 | termina +20 px à frente |
| barreira | 9 | 8 | 9 | 9 | 8 | 6 quadros quase idênticos; mesmo selo do `jutsu` |
| corrida_ataque | 8 | 9 | 8 | 8 | 8 | mangas e calça com pontilhado sujo; q1 e q4 de frente |
| bote | 8 | 9 | 8 | 8 | 8 | mesma textura suja |
| giro_baixo | 7 | 9 | 8 | 7 | 7 | calça cinza, redemoinho marrom, colete desbotado |
| chute_forte | 7 | 9 | 8 | 7 | 7 | mesmo desvio de cor |
| jutsu | 9 | 8 | 9 | 9 | 8 | 6 quadros quase iguais; igual à `substituicao` |
| especial | 8 | 9 | 8 | 8 | 8 | mesma tira de `determinacao` |
| ko | 9 | 9 | 9 | 9 | 9 | — |

### Haku
| animação | C | F | A | B | P | defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 8 | 8 | máscara com boca sorrindo (a de Kiri não tem boca); q0≈q1 |
| andar | 9 | 8 | 8 | 8 | 8 | q0≈q1, q3≈q4; q4 mancha no tornozelo |
| correr | 9 | 9 | 9 | 9 | 9 | joelho q3 borrado (baixa) |
| ataque1 | 9 | 9 | 9 | 9 | 9 | — |
| ataque2 | 9 | 9 | 9 | 9 | 9 | borrão do braço q3 (baixa) |
| ataque3 | 9 | 9 | 9 | 9 | 9 | — |
| jutsu | 9 | 9 | 9 | 9 | 9 | braço borrado q4 (baixa) |
| defesa | 9 | 9 | 9 | 9 | 9 | — |
| dano | 9 | 8 | 9 | 8 | 9 | q0 deslocado 19–24 px para trás |
| caido | 9 | 9 | 8 | 8 | 9 | q4 cintura e calça viram mancha |
| levantando | 9 | 9 | 8 | 8 | 9 | q4 pernas sem leitura |
| ko | 9 | 9 | 8 | 8 | 9 | mesma mancha do `caido` q4 |
| giro_neve | 9 | 9 | 9 | 9 | 9 | costas em q1 justificadas pelo giro |
| pontos_vitais | 9 | 9 | 9 | 9 | 9 | — |
| rastro_gelo | 9 | 9 | 9 | 9 | 9 | — |
| andorinhas_gelo | 9 | 9 | 9 | 9 | 9 | — |
| chao_congelado | 9 | 9 | 9 | 9 | 9 | — |
| salto_espelho | 9 | 9 | 9 | 8 | 8 | q3 silhueta azul sem contorno escuro (de propósito) |
| lancas_gelo | 9 | 9 | 9 | 9 | 9 | — |
| sensatsu | 9 | 9 | 9 | 9 | 9 | — |
| makyo | 9 | 9 | 9 | 9 | 9 | selo de frente, aceitável |
| pulo | 9 | 9 | 9 | 9 | 9 | — |
| aereo | 9 | 9 | 9 | 9 | 9 | — |
| pouso | 9 | 9 | 9 | 9 | 9 | — |
| carregar | 9 | 8 | 9 | 9 | 9 | q1 cabelo abre em "asas" e fecha de uma vez |
| vitoria | 9 | 9 | 9 | 9 | 9 | — |

### Zabuza
| animação | C | F | A | B | P | defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 9 | 9 | marquinhas da lâmina mudam (baixa) |
| andar | 9 | 9 | 9 | 9 | 9 | pé de trás pendurado q4 (baixa) |
| correr | 9 | 9 | 9 | 9 | 9 | pixel vermelho na lâmina q0/q4 (baixa) |
| ataque1 | **6** | 8 | 8 | 7 | 7 | **q2 lâmina ~45% mais curta que em q1** |
| ataque2 | 9 | 8 | 9 | 8 | 9 | contato q2 com a espada para cima |
| ataque3 | 9 | 9 | 9 | 9 | 9 | — |
| jutsu | 9 | 9 | 9 | 9 | 9 | — |
| defesa | 8 | 9 | **6** | 7 | 7 | **espada com dois cabos** (barra cinza do ombro até a lâmina) |
| dano | 7 | 9 | 7 | 7 | 7 | q0–q2 lâmina rasgada, serrilhada, furos novos |
| caido | 9 | 8 | 9 | 9 | 9 | 4 quadros, já começa deitado |
| levantando | 9 | 8 | 9 | 9 | 9 | começa 19 px deslocado do fim do `caido` |
| pulo | 9 | 9 | 9 | 8 | 9 | q2 passada aberta estranha |
| pouso | 9 | 9 | 9 | 9 | 9 | — |
| ko | 9 | 9 | 9 | 9 | 9 | — |
| guilhotina | 8 | 9 | 9 | 9 | 9 | furos e lascas da lâmina mudam q1–q2 |
| combo_espadachim | 7 | 8 | 7 | 8 | 8 | q7 lâmina estreita e corpo esticado; q8 fio serrilhado; q2 mancha vermelha; sai +18 px |
| corte_queda | 9 | 9 | 9 | 9 | 9 | — |
| mizubunshin | 8 | 9 | 9 | 9 | 9 | espada fincada mais estreita |
| suiro | 9 | 9 | 9 | 9 | 9 | — |
| investida_demonio | 9 | 9 | 9 | 9 | 9 | q2≈q3 (baixa) |
| arremesso_espada | 9 | 9 | 9 | 9 | 9 | — |
| daibakufu | 8 | 9 | 9 | 9 | 9 | espada fincada ~18 px de largura contra ~30 no ombro |
| aereo | 8 | 8 | **6** | 7 | 7 | **q0 de costas**; sai +26 px |
| carregar | 8 | 9 | 9 | 9 | 9 | espada fincada curta e estreita |
| vitoria | 8 | 9 | 9 | 9 | 9 | q0 espada bem menor que q1–q4 |

### Mizuki
| animação | C | F | A | B | P | defeito principal |
|---|---|---|---|---|---|---|
| parado | 9 | 9 | 9 | 9 | 9 | q0≈q1; mãos cinza-claras (baixa) |
| andar | 9 | 9 | 8 | 9 | 9 | pixels oliva nos pés q1, q6, q7 |
| correr | 9 | 9 | 9 | 9 | 9 | — |
| ataque1 | 9 | 9 | 9 | 9 | 9 | mão borrada q4 (baixa) |
| ataque2 | 9 | 8 | 9 | 9 | 9 | q2 chute segurado 250 ms |
| jutsu | 8 | 9 | 9 | 9 | 9 | a segunda fūma some das costas q2–q4 |
| defesa | 9 | 9 | 9 | 8 | 9 | pose parece soco |
| dano | 9 | 9 | 9 | 9 | 9 | — |
| caido | 9 | 8 | 9 | 9 | 9 | 3 quadros: queda seca |
| levantando | 9 | 9 | 9 | 9 | 9 | q4≈q5 (baixa) |
| pulo | 9 | 9 | 9 | 9 | 9 | mão borrada q1–q2 (baixa) |
| pouso | 9 | 9 | 9 | 9 | 9 | — |
| ko | 9 | 9 | 9 | 9 | 9 | rosto pouco legível (baixa) |
| combo_impiedoso | 9 | 9 | 9 | 9 | 9 | entra 8 px deslocado (baixa) |
| pancada_fuma | 8 | 9 | 9 | 9 | 9 | fūma dobrada ~47 px contra 60–73 nas costas |
| corte_brutal | **6** | 9 | 8 | 7 | 7 | **fūma da mão ~37 px, metade das das costas** (q2–q5) |
| fuma_arco | 9 | 8 | 9 | 8 | 9 | nenhum quadro mostra a fūma na mão |
| makibishi | 9 | 9 | 9 | 9 | 9 | — |
| fuma_dupla | 8 | 8 | 9 | 9 | 9 | fūmas ~47 px; voltam às costas de uma vez q4→q5 |
| henge | 9 | 9 | 9 | 9 | 9 | — |
| investida_selvagem | 8 | 9 | 7 | 7 | 7 | q3–q6 colete em manchas cinza e oliva, perde os bolsos |
| aereo | 9 | 9 | 9 | 9 | 9 | — |
| carregar | 9 | 9 | 9 | 9 | 9 | — |
| vitoria | 9 | 9 | 9 | 9 | 9 | — |

## 2. Resumo (nota mais baixa de cada requisito)
| Personagem | C | F | A | B | P | Veredito |
|---|---|---|---|---|---|---|
| Iruka | 7 | 6 | 6 | 6 | 6 | **REPROVADO** (ataque2/ataque3 de costas, investida_kunai q1, cor dos golpes GPT, guarda nova destoa) |
| Haku | 9 | 8 | 8 | 8 | 8 | **APROVADO** (com 5 ajustes) |
| Zabuza | 6 | 8 | 6 | 7 | 7 | **REPROVADO** (espada muda de tamanho, defesa com dois cabos, aereo q0 de costas) |
| Mizuki | 6 | 8 | 7 | 7 | 7 | **REPROVADO** (tamanho da fūma, colete da investida_selvagem, fuma_arco sem arma) |

## 3. Consertos que faltam
**Iruka:**
- ataque2 q2–q3 de perfil (refazer).
- ataque3 q2 em pé de perfil (refazer) e recentralizar (grátis).
- investida_kunai q1 limpar (grátis).
- giro_baixo/chute_forte/bote/corrida_ataque: cores por região (grátis; senão refazer).
- determinacao/especial: limpar vermelho (grátis).
- vitoria q2 boca (grátis).
- levantando: tirar q4 duplicado (grátis) e pôr transição q7→q8 (refazer).
- combo_chunin: tirar q6 e recentralizar (grátis); contencao: recentralizar (grátis).
- jutsu/substituicao/barreira com um quadro e `segurar` (grátis).
- cicatriz do nariz (grátis).
- transição da guarda de selo para a de punhos (refazer).

**Haku:**
- andar q4: mancha e pares iguais (grátis).
- dano q0 recentralizar (grátis).
- levantando q4 (refazer).
- caido q4 / ko: mancha (grátis).
- máscara sem boca (grátis; decisão do usuário).

**Zabuza:**
- ataque1 q2: lâmina do q1 (grátis ou refazer).
- defesa: apagar a barra extra (grátis).
- dano q0–q2: lâmina limpa (grátis).
- aereo q0 de perfil (refazer).
- combo_espadachim q7/q8/q2 e saída +18 px (grátis).
- espada fincada em mizubunshin/daibakufu/carregar e vitoria q0 no tamanho do ombro (grátis, à mão).
- caido com queda (refazer, opcional).
- guilhotina: lâmina única (grátis).

**Mizuki:**
- corte_brutal: fūma da mão ~60 px (grátis ou refazer).
- pancada_fuma/fuma_dupla: mesmo tamanho (grátis).
- jutsu q2–q4: segunda fūma nas costas (grátis).
- investida_selvagem q3–q6: colete na paleta do parado (grátis).
- fuma_arco: fūma na mão q1–q2 (refazer).
- defesa que leia como bloqueio (refazer).
- ataque2: `segurar` menor (grátis).
- pés do andar sem oliva (grátis).

## 4. Não conferido
- O jogo rodando: as tiras não foram vistas no cenário nem espelhadas.
- O tique do acerto contra `data/golpes`.
- Efeitos `fx:*`, retratos, desgaste (`#d1`/`#d2`), sombras e skins.
- Fidelidade ao anime além do óbvio.
- A pega exata da kunai do Iruka.
