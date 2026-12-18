# Revisão dos combos do J novos e do retoque do Kakashi (rodada 1, 2026-12-06)

- **Juízes:** dois cegos, Opus. Laudos em `revisao_combos_2026-12-06/juiz_1.md` e `juiz_2.md`.
- **Material:** folhas 5× quadro a quadro, a escala 1×, a ficha e a referência do personagem.
- **Regra:** vale a MENOR nota entre os juízes. A meta é 8 em cada requisito.
- **Quadros:** numerados a partir de 0, na ordem da tira montada.

## Resultado: REPROVADO

Passam só Kakashi ataque3 e raikiri_carga. Mínimo por personagem: Sasuke 6, Kakashi 6.

| Animação | Nota mín. | Defeito principal (os 2 juízes juntos) | Conserto |
|---|---|---|---|
| Sasuke ataque1 (jab antigo) | 7 | A guarda dos q0, q1, q4 e q5 é mais estreita que o parado e dá tranco. | grátis: começar e terminar no parado |
| Sasuke ataque2 (rasteira) | 7 | Pernas emboladas nos q1–q3, rasteira ~9 px acima do chão, rosto coberto pelo cabelo. Lê como chute baixo. | **refazer** |
| Sasuke ataque3 (chute alto) | 6 (J1) | A perna esticada volta à guarda num quadro só (q3→q4). | grátis: ordem 0,1,2,0,4 |
| Sasuke ataque4 (chute ascendente) | 6 | q4: mão e antebraço viram mancha "fantasma" (ALTA, aparece a 1×). Pé de apoio em toco nos q2–q3. | grátis: q1 no lugar do q4; retoque do pé |
| Kakashi ataque1 (kunai) | 6 (J2) | q0 de frente para a câmera e sem kunai (ALTA). A kunai surge só no q2. | grátis: tirar o q0; pintar a kunai no q1 |
| Kakashi ataque2 (kunai subindo) | 7 | Sem kunai, lê como gancho. No contato o braço já está sobre a cabeça. | **refazer** (ou pintar a kunai nos q1–q3) |
| Kakashi ataque3 (chute lateral) | ≥8 | — | — |
| Kakashi kamui | 6 (J2) | Pose quase única, ordem invertida (o braço recolhe), rosto coberto, palma fechada. | grátis: ordem 2,1,0 com o parado na frente; se não bastar, **refazer** |
| Kakashi copia | 7 | As mãos do selo viram mancha; só 2 poses. | grátis: tirar os q1 e q3; retoque nas mãos |
| Kakashi raikiri_carga | ≥8 | — | — |
| Kakashi raiden | 7 (J2) | Quatro quadros iguais e nenhum de volta. | grátis: 0,1,2,3,0 |
| Kakashi dano | 7 (J2) | O recuo é de 2 a 3 px e não lê como pancada. | retoque: deslocar a cabeça e o tronco 3–4 px; se não bastar, **refazer** |
| Kakashi raikiri_correr | 7 (J1) | A faixa branca da coxa pisca e troca de perna. | retoque da faixa nos q0 e q4 |

**Defeito global do Kakashi (J1):** a espiral do ombro está roxa (130,13,95) em todas as tiras. Na referência ela é vermelha (~200,40,58). Pesa MÉDIA em Constância em todas. Conserto grátis: recolorir na montagem.

## Rodada 2 (falta o OK do usuário)
1. **Grátis**, só na montagem: recolorir a espiral; reordenar ou tirar quadros (Sasuke ataque1, ataque3 e ataque4; Kakashi ataque1, kamui, copia e raiden); retoques à mão (kunai, pé, faixa, recuo do dano).
2. **PixelLab, ~3 gerações cada:** refazer Sasuke ataque2 e Kakashi ataque2. Opcional: kamui e dano, se o conserto grátis não bastar. Total ~6 a 12 gerações.
3. Mesmos 2 juízes, rodada 2. É a última pela regra de 2 rodadas.

## Rodada 2 (2026-12-06; pedido "Faça a segunda rodada e gaste gerações")
- **26 gerações** no PixelLab (`combos_J/BRIEF_rodada2.md`, jobs em `jobs_r2.json`): refeitos Sasuke ataque1, ataque2 (rasteira ajoelhada), ataque4; Kakashi ataque1, ataque2, kamui, dano, copia.
- Espiral do ombro do Kakashi recolorida de roxo para vermelho em todas as tiras (`recolorir` no `_quadro` de `montar_kakashi.py`; suporte novo em `tools/personagens/montar_soltos.py`).
- **Juízes (mesmos 2, Opus), laudos em `revisao_combos_2026-12-06_r2/`: REPROVADO, mas melhor.** Passaram (≥8): Sasuke ataque1 e ataque3, Kakashi dano e raikiri_correr. Restavam: Sasuke ataque4 (perna atrás da cabeça, fecha de perna erguida), Kakashi ataque1 (kunai no rosto), ataque2 (kunai grande), ataque3 (quadro sujo), raiden (não fecha na guarda), kamui (palma fechada), copia (sem selo), raikiri_carga (7 no J2).

## Consertos finais (rodada 3 de geração, sem juiz: limite de 2 rodadas atingido; valida o usuário)
- **Grátis, só na montagem** (`ajustes_combos.json`): Sasuke ataque4 sem o quadro da perna atrás da cabeça e fechando na guarda; Kakashi ataque1 começa da guarda; ataque2 volta à semente r2 (kunai normal); ataque3 sem o quadro sujo; raiden fecha na guarda.
- **7 gerações** (`BRIEF_rodada3.md`, `jobs_r3.json`): Kamui r3 com a mão de trás no protetor e a palma aberta (ligado, q 1,3,4); Cópia r3 com base baixa e a mão do selo erguida no queixo (ligada, entra e sai pela guarda da r2). O selo de DUAS mãos não saiu em 3 tentativas: o gerador sempre esconde a mão de trás.
- `montar_combos.py` aceita `[bruta, i]` em `q` para misturar brutas na mesma tira.
- Raikiri_carga ficou como estava.
- Testes: Kakashi 179/179, Sasuke 106/106, `simular(60)` ok, console sem erros. Folha final: `efeitos personagens/combos_J/_final_rodada3.png`.
- **Total do pedido de revisão: 33 gerações** (26 + 7).
- **APROVADO pelo usuário em 2026-12-06** ("Aprovo"), com a Cópia de selo de uma mão.
