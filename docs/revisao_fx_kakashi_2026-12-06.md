# Revisão cega — efeitos do Kakashi (Lote 21) e olho Sharingan — 2026-12-06

Juiz: somente leitura. Régua: `.claude/skills/nc-vfx-quadro-a-quadro/SKILL.md`, meta 8 em cada requisito.
Medido nas tiras 1× de `assets/fx/` (script: cores, semitransparência, sobra de fundo, borda, centro por quadro, diferença entre quadros) e visto a 4–10× sobre fundo escuro e claro, ao lado do `kakashi/parado.png`.
Checagem técnica em todas as 6: ≤ 24 cores, 0 px semitransparentes, 0 sobra de magenta/verde, nenhum quadro vazio, nada encosta na borda (o ninken encosta embaixo, correto para âncora `base`).

| Efeito | Leitura | Fidelidade | Pixel 1× | Movimento/laço | Escala | Veredito |
|---|---|---|---|---|---|---|
| lobo_raio | 7 | 8 | 7 | 7 | 8 | REPROVADO |
| dragao_agua | 9 | 8 | 8 | 8 | 7 | REPROVADO |
| cabo_raio | 8 | 8 | 8 | 8 | 8 | APROVADO |
| ninken | 8 | 8 | 7 | 8 | 8 | REPROVADO |
| raikiri | 9 | 8 | 8 | 9 | 8 | APROVADO |
| kamui | 9 | 8 | 8 | 8 | 7 | REPROVADO |

| Olho | Posição | Leitura 1× | Constância | Veredito |
|---|---|---|---|---|
| olho_sharingan / olho_mangekyo | 6 | 7 | 8 | REPROVADO |

## Defeitos e consertos
1. **lobo_raio, q6 → q1 (movimento 7):** q6 repete a pose esticada de q1 (diferença 732 px contra 1100–1350 nos outros pares): o galope segura 2 quadros na emenda. Conserto: tirar q6 (laço de 5 quadros) ou trocá-lo por um intermediário entre q5 e q1.
   **lobo_raio, todos (leitura/pixel 7):** o miolo é um salpicado de manchas brancas/azuis de 1–2 px vindo da redução; a 1× sobra cabeça + patas da frente, o corpo vira borrão. Conserto: posterizar o miolo em 3 tons (núcleo branco, ciano, azul), contorno azul-escuro contínuo e apagar as ilhas de 1 px.
2. **dragao_agua (escala 7):** corpo de ~52 px de altura e cabeça de ~30 px, menor que o Kakashi (~100 px); o Suiryūdan do anime é maior que quem o lança. Conserto: reimportar da imagem original em ~176×110 (não usar `escala` 1,4 no Phaser, que deixa os pixels desiguais).
3. **ninken, q5 (pixel 7):** a cabeça "segurando a mordida" vira mancha marrom/bege sem focinho; q6 a 1× quase some na poeira. Conserto: refazer q5 copiando q4 e baixando a cabeça 2–3 px; em q6 deixar a bandana azul e as orelhas acima da poeira.
4. **kamui, q4–q6 (escala 7):** pico de 178 px ≈ 1,8× o boneco (régua ≤ 1,5×), metade da tela; o alvo de 92 px some com folga num vórtice de ~140. Conserto: reimportar em 144×144. Detalhe menor: giro desigual (q4→q5 ≈ 26°, q5→q6 ≈ 12°, horário correto).
5. **Olho (posição 6, leitura 7):** está no olho certo (o coberto, do lado de longe ao olhar para a direita), mas desenhado POR CIMA da placa/pano da bandana em todos os quadros: a 1× parece uma pedra vermelha na bandana, não um olho. No anime ele ergue a bandana e aparece a cicatriz vertical. Conserto barato: overlay 7×5 com pálpebra em tom de pele em volta e 1 px de cicatriz vertical acima e abaixo, ou 1–2 px mais para baixo, sobre a pele sob a borda da placa; o certo (mais caro) é a cabeça com a bandana erguida nos estados com Sharingan. O Mangekyō 5×3 a 1× quase não se diferencia do Sharingan (vira ponto escuro).

## Observações (não bloqueiam)
- `raikiri` está com `"ancora": "celula"`, que `tocarFx` (src/combat/efeitos.js) não conhece e trata como `centro`; o núcleo fica em (31,30), 1–2 px do centro. Trocar por `centro` para ficar explícito.
- `cabo_raio` tem 112 px fixos: no jogo, recortar ou repetir para a distância real entre a mão e o clone; esticar com `scaleX` borra o zigue-zague.
- As 6 folhas ainda não são chamadas no código (TecnicasKakashi.js usa provisórios): falta o teste no jogo.

## Rodada 2 (última) — só os reprovados

Mesmo método: medição das tiras 1× + zoom 4–10× em fundo escuro e claro + comparação com o `parado.png`. Versões antigas em `assets/fx/_antigo/kakashi_r1/`.
Checagem técnica nas 4 folhas refeitas: 0 px semitransparentes, 0 sobra de fundo, nada encosta na borda, centro estável.

| Efeito | Leitura | Fidelidade | Pixel 1× | Movimento/laço | Escala | Veredito |
|---|---|---|---|---|---|---|
| lobo_raio | 8 | 8 | 8 | 8 | 8 | APROVADO |
| dragao_agua | 9 | 8 | 8 | 8 | 8 | APROVADO |
| ninken | 8 | 8 | 8 | 8 | 8 | APROVADO |
| kamui | 9 | 8 | 8 | 8 | 8 | APROVADO |

| Olho | Posição | Leitura 1× | Constância | Veredito |
|---|---|---|---|---|
| olho_sharingan / olho_mangekyo (7×5) | 8 | 8 | 8 | APROVADO |

- **lobo_raio:** 5 quadros e 12 cores, sem nenhuma ilha de 1 px. A emenda q5→q1 troca 1194 px, no mesmo nível dos outros pares (1013–1315): o galope não trava mais. O miolo virou manchas maiores e o lobo se lê a 1×.
- **dragao_agua:** 176×110, corpo com ~72 px de altura contra ~100 do Kakashi. A cabeça fica parada na borda direita (x 174) e só o corpo ondula.
- **ninken:** o 5º quadro é o desenho da mordida (q4), 2 px mais baixo e **ainda com o clarão branco**, e não "o q3 sem o clarão" como foi descrito. Fica aceitável: segura a mordida por 2 quadros. A cabeça agora se lê. O q6 continua fraco, mas a bandana aparece acima da poeira.
- **kamui:** pico de 142 px, cerca de 1,4× o boneco (dentro da régua). O giro desigual continua, mas não reprova.
- **Olho:** fica no olho coberto, abaixo da borda da placa, na mesma altura do olho visível, com pálpebra e cicatriz. A 1× se lê como olho vermelho, não como pedra na bandana. O Mangekyō a 1× fica mais escuro, mas a cruz de 4 braços não é o cata-vento de 3 pás do Kakashi (aceitável em 7×5 px). Usa as mesmas posições do `olhos.json`, então continua sem olho nos quadros marcados `null` (caido, dano q2, ataque3 q3–q4).

Pendências (não bloqueiam a arte): nenhuma das folhas é chamada pelo código ainda (TecnicasKakashi.js usa provisórios), então falta o teste no jogo. O `cabo_raio` deve ser recortado ou repetido, nunca esticado com `scaleX`.
