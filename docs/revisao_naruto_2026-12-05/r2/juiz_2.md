# Juiz 2 (cego) — Naruto, rodada r2 — 2026-12-05

Material: folhas 3× em `docs/revisao_naruto_2026-12-05/r2/`. Conferência quadro a quadro com zoom de 5× a 12× (pés, mãos, rosto),
comparação de pixels entre quadros (quadros iguais/rodados) e de paleta contra a guarda. Quadro 1 = primeiro depois da guarda.
Requisitos: C = Constância, F = Quadros e fluidez, A = Anatomia e acabamento, B = Beleza, P = Profissionalismo.

| Animação | C | F | A | B | P | Média | Veredito |
|---|---|---|---|---|---|---|---|
| rendan_final (11 q.) | 8 | 5 | 7 | 7 | 6 | 6,6 | REPROVADO |
| arremessar_clone (10 q.) | 8 | 8 | 7 | 7 | 7 | 7,4 | REPROVADO |
| agarrar (4 q.) | 9 | 7 | 8 | 8 | 7 | 7,8 | REPROVADO |
| agarrar_golpe (7 q.) | 8 | 7 | 8 | 8 | 8 | 7,8 | REPROVADO |
| arremessar (5 q.) | 8 | 8 | 6 | 7 | 7 | 7,2 | REPROVADO |
| giro_ar (8 q.) | 8 | 8 | 7 | 7 | 7 | 7,4 | REPROVADO |

## rendan_final — REPROVADO
- ALTA (F/P): falta o quadro do calcanhar descendo/contato. Q8 está invertido no alto do quadro (perna para cima, y≈11–96) e Q9 já está em pé no
  chão, braço jogado para trás. O golpe que dá nome ao especial não aparece; a animação não lê como "desce o calcanhar no chão".
  Correção: 2 quadros entre Q8 e Q9 (perna descendo em arco + calcanhar no chão com o corpo agachado) e pôr o tique do acerto nesse quadro.
- ALTA (F): Q4→Q5 sobe ~40 px e deita o corpo na horizontal de uma vez; falta um quadro de giro entre os dois.
- MÉDIA (F): Q6, Q7 e Q8 são a mesma pose (só oscila 2–3 px); três quadros parados no ápice.
- MÉDIA (C/A): Q3 e Q4 com o rosto virado para a câmera (3/4 de frente), destoa do perfil; Q3 com a perna pendurada confusa (bolsa e faixa embaralhadas).
- BAIXA: pixel branco solto na ponta do pé direito em Q9; contorno do cabelo com pixels escuros soltos em Q3/Q4; sola do pé de Q5 quase toda preta.

## arremessar_clone — REPROVADO
- MÉDIA (A/B): clone em voo (Q4, Q5) borrado: sem rosto, membros indistintos, manchas marrons nas costas; em Q4 só uma perna visível.
- MÉDIA (A/B): o clone voa de pés para a frente (cabeça junto da mão do Naruto); lê como arremessado de costas, não "arremessado à frente".
- MÉDIA (C): Q1 e Q9 são redesenhos da guarda (sombra mais escura, laranja 255,131,2 que não existe na guarda); Q9 sem a faixa branca da canela.
- Bom: sequência pega→puxa→solta→recupera com 10 poses distintas; pés de trás na ponta corretos (conferido o clone em Q3).

## agarrar — REPROVADO
- MÉDIA (F): Q1 é idêntico à guarda (0 px de diferença): quadro desperdiçado.
- MÉDIA (F/P): Q2, Q3 e Q4 são a mesma pose (≈200 px de "fervura"); na prática a animação tem 2 poses: guarda e braço esticado, sem antecipação.
- BAIXA (A): mão de trás com dedos embolados em Q2–Q4.
- Correção: trocar Q1 por um quadro de antecipação (tronco recua, mãos abrindo) e fazer Q3–Q4 fecharem as mãos (pegada).

## agarrar_golpe — REPROVADO
- MÉDIA (F): Q1 (base larga) → Q2 (joelho subindo) troca a base inteira num quadro; tranco.
- MÉDIA (F): Q3, Q4 e Q5 são a mesma pose de joelhada (≈220 px de diferença); falta estalo de impacto.
- BAIXA (C): ponta da bandana some em Q2 e muda de tamanho em Q3–Q5.
- BAIXA (A): canela da perna do joelho vai para a frente (parece chute baixo, não joelhada).

## arremessar — REPROVADO
- ALTA (A): Q2 e Q3 com o pé de apoio chapado e a ponta para a ESQUERDA (para trás), com a cabeça e a outra perna de perfil para a direita.
- MÉDIA (A): mãos de Q2–Q3 finas e emboladas; não se vê que segura alguém.
- MÉDIA (C): bolsa azul da coxa some em Q2–Q3.
- MÉDIA (F): Q5 idêntico a Q4 (0 px).
- BAIXA (A): pé de trás de Q4 vira um bloco azul (bota) sem forma de sandália.

## giro_ar — REPROVADO
- MÉDIA (B/C): Q6, Q7 e Q8 são Q2, Q3 e Q4 rodados 180° (conferido: 0 px de diferença); a luz fica vindo de baixo nesses quadros.
- MÉDIA (F): passo de rotação desigual: Q1→Q2 gira ~90°, os demais ~45°; o laço dá um tranco nesse ponto.
- MÉDIA (A): Q3–Q7 sem mãos legíveis; Q4 (cabeça para baixo) vira uma massa sem rosto.
- MÉDIA (B): bola suja, muito pixel escuro solto no contorno.
- Bom: sentido certo (horário = para a frente olhando à direita), tamanho estável (~60 px encolhido).
