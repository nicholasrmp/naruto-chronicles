# Juiz 1 (cego) - r5 - 2026-12-05

Método: cada quadro recortado da folha 3x e ampliado 4x (nativo) com Pillow; régua medida em px nativos. Cada folha tem 13 bonecos: o 0 é a guarda; "quadro N" = N-ésimo depois da guarda.
Linha de base: guarda termina em y=155,7; quadros de chão do rendan terminam em 154,7 (1 px acima, BAIXA).

## rendan_final (especial) - 12 quadros
| Requisito | Nota |
|---|---|
| Constância | 8 |
| Quadros e fluidez | 8 |
| Anatomia e acabamento | 7 |
| Beleza | 8 |
| Profissionalismo | 8 |
Média 7,8. NÃO PASSA (anatomia 7).

Defeitos:
- Quadro 7 (MÉDIA/ALTA-limite): a perna estendida acima da cabeça cobre rosto e cabelo; a cabeça some atrás da sola do pé e a perna de apoio fica comprida (boneco com ~104 px de altura contra ~84 da guarda), coxa/tronco mal conectados. Ao toque de 1x lê como chute vertical, mas rosto ilegível.
- Quadro 10 (MÉDIA): pé do calcanhar com sola rodada de forma estranha e riscos brancos finos na sola (parece brilho/resto de gerador).
- Quadro 11 (BAIXA): pixel branco solto à direita da perna.
- Quadros 3 a 6 (BAIXA/MÉDIA): a ponta da bandana (rabo azul) some na cambalhota e volta no quadro 9; quadro 5 (de cabeça para baixo) é massa de laranja com mão/rosto confusos.
- Quadro 8: o "corte para baixo" lê como chute reto na horizontal, ainda sem o golpe descendente; o golpe só se confirma no 9 (perna baixa). Salto de pose 7 -> 8 grande (perna sobe e desce sem quadro intermediário).
- Quadros 9-12: base 1 px acima da guarda; quadro 12 volta à agachada sem tranco (laço sai bem).
- Cores: laranja, azul, pele e amarelo batem com a guarda em todos os quadros; mangas sempre laranjas; olhando para a direita em todos.

## giro_ar (laço em bola) - 12 quadros
| Requisito | Nota |
|---|---|
| Constância | 8 |
| Quadros e fluidez | 8 |
| Anatomia e acabamento | 8 |
| Beleza | 8 |
| Profissionalismo | 8 |
Média 8,0. PASSA (no limite).

Defeitos:
- Quadros 7 e 10 (MÉDIA): o cabelo amarelo fica alaranjado/amarronzado em parte do boneco (cor muda em relação à guarda).
- Quadros 6, 7, 8 (BAIXA): na parte de baixo do giro a bola vira massa laranja; joelhos, braços e rosto pouco legíveis, mas coerente com uma rotação de 180 graus.
- Laço: 12 (cabeça para cima, inclinado ~330 graus) emenda com 1 (reto, pernas esticadas): salto pequeno de pose, porque o quadro 1 não é bola fechada; aceitável a 60 Hz. Passos de rotação ~30 graus, sem quadro repetido.
- Altura do centro varia entre 114 e 126 px de base (cai e sobe no arco): normal para giro, sem oscilação de pé.
- Todos os quadros olham/giram para a direita (rotação horária); paleta igual à guarda.
