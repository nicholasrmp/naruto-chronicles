# Juiz 1 — revisão cega dos combos (Sasuke e Kakashi), 2026-12-06

Régua: `docs/rubrica_personagens.md`. Material lido: só `sasuke/`, `kakashi/` e a rubrica.
Medições com Pillow nas folhas 5× (recorte por animação, unidade = px do jogo) e em `escala1x.png`.
Ordem das notas: **C** Constância · **Q** Quadros e fluidez · **A** Anatomia e acabamento · **B** Beleza · **P** Profissionalismo.

## Medidas gerais
- Sasuke parado: 83–86 px de altura (1×: 83 px no q0). Ataques em pé: 83–85 px. Linha do pé fixa em cada animação (ataque2 q2–q3 1 px acima: BAIXA).
- Kakashi parado: 100–102 px. Linha do pé fixa em todas as animações.
- Nenhum pixel magenta puro (#FF00FF) nas folhas. Kakashi parado q0 tem **1 pixel vermelho puro (255,0,0)** na espiral do ombro (1×: x13,y41) — BAIXA.
- **Kakashi, todas as animações: espiral do ombro em roxo-magenta (130,13,95); na referência ela é vermelha (~200,40,58).** Defeito MÉDIA de constância com a referência, contado em C de cada animação. Conserto: trocar uma cor da paleta.
- Quadros quase iguais (diferença < 300 px a 1×): Sasuke ataque2 q2≈q3 (22 px), ataque3 q2≈q3 (31 px); Kakashi ataque1 q2≈q3, ataque2 q2≈q3, kamui q1≈q2 (75 px), copia q0=q4 e q1=q3 (idênticos), raikiri_carga q1=q3 (idênticos) e q0≈q2, raiden q2≈q4, parado q0≈q4≈q5≈q6.
- Sasuke a 83 px fica abaixo dos ~92 px do CLAUDE.md; não dá para comparar com o Naruto com este material (não pesa na nota).

---

## SASUKE

### parado (base) — C8 Q9 A8 B8 P8 → mínimo 8
- q0–q7 — o rosto "ferve": o olho muda de forma e de lugar (q0 borrado, q6–q7 grande e com brilho), as pontas do cabelo também — MÉDIA
- q7→q0 — o topo do cabelo cai 3 px de uma vez no laço (86→83 px) — BAIXA
- Pés fixos em todos os quadros (pé de trás x3–10, da frente x29–41). O pé de trás aparece de frente, com os dedos à mostra, igual à referência: não é pé invertido.

### ataque1 (soco) — C8 Q8 A9 B9 P8 → mínimo 8
- q0 e q5 — guarda mais estreita e mais ereta que o parado (pé da frente 9 px mais para trás; largura de 31–35 px contra 45 px do parado): dá um tranco na entrada — MÉDIA
- q0, q1, q5 — fitas da bandana viram um risco horizontal atrás da cabeça, que some em q2–q4 — BAIXA
- q1→q2 — o pé da frente avança 17 px sem sair do chão (é o passo do soco, lê bem) — BAIXA
- Contato certo: o tique 4 cai no q2, com o braço todo esticado. Soco limpo, de perfil.

### ataque2 (rasteira) — C8 Q8 A7 B7 P7 → **mínimo 7**
- q1–q3 — pernas emboladas: coxa na horizontal, um joelho a mais no meio, canela de apoio curtíssima. A 5× é difícil contar duas pernas; a 1× vira uma mancha branca — MÉDIA
- q2–q3 — o pé que varre fica ~9 px acima do chão: lê como chute baixo, não como rasteira rente ao chão — MÉDIA
- q0–q4 — o rosto some sob o cabelo (só o queixo aparece); não há olho visível em nenhum quadro do golpe — MÉDIA
- q0→q1 e q3→q4 — o pé de apoio pula ~30 px (x6–13 → x33–44 → x11–16) em 2,5 tiques — MÉDIA
- q0 e q4 — o pé da frente fica 9 px acima do de trás (no parado são 4 px), parece flutuar — BAIXA
- q2≈q3 (segura do contato) — BAIXA

### ataque3 (chute alto) — C9 Q6 A9 B8 P7 → **mínimo 6**
- q3→q4 — da perna toda esticada vai direto à guarda em um quadro de 2,7 tiques, sem recolher a perna; o pé de apoio também troca de lugar (x36–47 → pés em x20–27 e x44–57). Tranco de pose que não é o estalo do golpe — ALTA
- Ficha — o acerto (tique 5) cai no q1 (2,7–5,4), e não nos q2–3 como a ficha diz. Como o q1 já mostra o chute esticado, a leitura não sofre — BAIXA
- q1–q3 — a bolsa da coxa vira uma mancha escura sobre o joelho da perna que chuta — BAIXA
- q2≈q3 (segura proposital) — BAIXA
- O chute em si está bom: câmara (q0), perna na altura da cabeça e tronco para trás (q1–q3).

### ataque4 (chute vertical) — C8 Q9 A6 B7 P6 → **mínimo 6**
- q4 — antebraço e mão da frente desbotados e translúcidos (contorno cinza, sem cor de pele, parece fantasma) e shorts e perna borrados: resto do gerador, visível a 1× — ALTA
- q4 — a paleta da mão e do short foge da do parado — MÉDIA (C)
- q1 — mesma silhueta do chute do ataque3 q1, e o combo fica repetitivo — BAIXA
- q2–q3 — a perna cobre metade do rosto (aceitável num chute vertical) — BAIXA
- q5 — base 10 px mais estreita que a do q0 (o pé de trás em x31 contra x20) — BAIXA
- Contato certo: o tique 7 cai no q2, com a perna reta para cima.

**Sasuke — médias por requisito:** C 8,2 · Q 8,0 · A 7,8 · B 7,8 · P 7,2. **Mínimo do personagem: 6** (ataque3 Q, ataque4 A e P).

---

## KAKASHI

### parado (base) — C8 Q8 A9 B9 P9 → mínimo 8
- todos — espiral roxa em vez de vermelha (global) — MÉDIA
- q4–q6 quase iguais a q0: 22 tiques sem movimento no meio do laço — BAIXA
- respiração irregular (dois picos, em q2–3 e em q8) e queda de 2 px no laço q8→q0 — BAIXA
- q0 — 1 pixel vermelho puro na espiral; pixels verdes e rosados soltos no contorno do cabelo — BAIXA

### ataque1 (kunai na altura do ombro) — C7 Q8 A9 B8 P8 → **mínimo 7**
- todos — espiral roxa — MÉDIA
- q0–q1 — a kunai não aparece; ela surge do nada em q2–q4 e some no q5 — MÉDIA
- q0 — corpo totalmente de frente, com os dois braços abertos para cima: não lê como "arma atrás da cabeça" e destoa da guarda 3/4 (tranco de entrada) — MÉDIA (Q)
- q1 — o antebraço cobre o rosto; halo de pixels verdes e vermelhos no cabelo — BAIXA
- q2–q4 — fitas da bandana em espeto horizontal, ausentes no parado — BAIXA
- Contato certo (tique 6 = q2, braço esticado com a kunai). Pés firmes (x15–23).

### ataque2 (corte de baixo para cima) — C7 Q7 A8 B7 P7 → **mínimo 7**
- q0–q4 — nenhuma kunai: o golpe lê como gancho/uppercut, não como corte — MÉDIA
- q2–q3 (contato) — o braço já está acima da cabeça, com o punho fechado sobre a testa: o quadro do acerto mostra o fim do arco, não o corte passando pelo alvo — MÉDIA
- q0–q3 — fitas da bandana longas (~15–20 px), em chicote, que somem no q4 e não existem no parado — MÉDIA
- todos — espiral roxa — MÉDIA
- q2–q3 — braço sobre o rosto; pixels verdes soltos no cabelo — BAIXA

### ataque3 (chute lateral) — C8 Q8 A8 B8 P8 → mínimo 8
- todos — espiral roxa — MÉDIA
- q0 e q4 — a canela da perna levantada some atrás da perna de apoio, que fica grossa e com um rosado (dedos) no meio: pernas fundidas — MÉDIA
- q0–q4 → q5 — o pé de apoio (x46–61) fica entre os dois pés da guarda (x33–40 e x64–79) e escorrega ~13 px na entrada e na saída — MÉDIA (Q)
- q0 e q4 — textura suja (pontos verdes e cinza no colete, na calça e no cabelo) — BAIXA
- Chute lateral claro, com o corpo deitado; q2 segura 10,9 tiques (voo do chute, aceito).

### kamui — C8 Q7 A7 B7 P7 → **mínimo 7**
- q0 — já começa na pose final; q1≈q2 (75 px). A animação é uma pose só e não mostra o "leva a mão ao protetor"; a entrada vindo da guarda é seca — MÉDIA
- q0–q2 — rosto ilegível: o antebraço atravessa a cara, a mão no protetor não se lê como mão, e a cabeça vira uma massa escura com um ponto cinza — MÉDIA
- q0–q2 — a mão da frente está fechada, em garra, e não com a palma aberta para o alvo — MÉDIA
- todos — espiral roxa — MÉDIA

### copia (selo) — C8 Q8 A8 B7 P8 → **mínimo 7**
- q1–q3 — as mãos do selo viram uma mancha (dedos rosados soltos sobre a máscara); o selo não se lê, e o olho fica coberto — MÉDIA
- q0 — já com a mão no queixo: a entrada vinda do parado é seca; só 3 poses distintas (q0=q4, q1=q3) — MÉDIA (Q)
- a 1× quase não se mexe: lê como "coçar o queixo" — conta em B
- todos — espiral roxa — MÉDIA

### raikiri_carga — C8 Q9 A8 B8 P8 → mínimo 8
- todos — espiral roxa — MÉDIA
- q0–q3 — o braço de trás não aparece: só a mão dele, encostada no antebraço da frente, e o "segura o pulso" mal se lê — MÉDIA
- q0–q3 — pouco agachado (92 px contra 100; mais inclinado que agachado); a mão fica ao lado do quadril, não atrás — BAIXA
- Laço de tremor com 2 poses (q1=q3, q0≈q2): aceitável para tremor.

### raiden — C8 Q9 A9 B8 P8 → mínimo 8
- todos — espiral roxa — MÉDIA
- q4≈q2 — a saída fica com os braços esticados e o volta-à-guarda é seco — BAIXA
- pixels soltos no contorno do cabelo — BAIXA
- Recuo legível (pé de trás x13→x6), os dois braços à frente segurando o cabo; o acerto (tique 5) cai no q1, já com os braços à frente.

### dano — C8 Q8 A9 B8 P8 → mínimo 8
- todos — espiral roxa — MÉDIA
- q1–q2 — pouca amplitude: o tronco e a cabeça quase não vão para trás (altura 98 contra 100 px); lê como um tranquinho — MÉDIA (Q)
- q1–q2 — fitas da bandana aparecem só nesses quadros — BAIXA

### raikiri_correr — C7 Q9 A8 B8 P8 → **mínimo 7**
- q0–q5 — a faixa branca da coxa pisca e troca de perna: some no q0 e no q4, fica na perna da frente no q1 e na de trás no q3, e tanto o q2 quanto o q5 apoiam na mesma perna com faixa — MÉDIA
- todos — espiral roxa — MÉDIA
- q0–q5 — a "mão de perto arrastando baixa atrás" fica no quadril, mais ao lado que atrás — BAIXA
- q4 — textura suja na perna de trás — BAIXA
- O laço emenda bem (q5→q0 repete a passagem q2→q3), e o topo da cabeça oscila 6 px, um balanço natural.

**Kakashi — médias por requisito:** C 7,7 · Q 8,1 · A 8,3 · B 7,8 · P 7,9. **Mínimo do personagem: 7.**

---

## Abaixo de 8 e o conserto mais barato
| Animação | Nota mín. | Defeito principal | Conserto mais barato |
|---|---|---|---|
| Sasuke ataque3 | 6 | perna esticada → guarda num quadro só | **trocar a ordem**: reaproveitar o q0 (câmara) como recolhida → ordem 0,1,2,0,4 (tirar o q3, quase igual ao q2, e dar ao q2 os 9 tiques). Rever o `inicio` para o acerto cair no q2. |
| Sasuke ataque4 | 6 | q4 com mão e antebraço fantasmas | **retocar só o q4** (repintar mão, antebraço e short na paleta do parado); se não der, trocar o q4 pela câmara do ataque3 q0. |
| Sasuke ataque2 | 7 | pernas emboladas e rasteira alta | **refazer os q1–q3** (a partir do q0 como quadro inicial), com a perna rente ao chão e o pé de apoio parado. |
| Kakashi ataque2 | 7 | sem kunai; contato com o braço sobre a cabeça; fitas longas | **refazer** (com a kunai visível, contato com a lâmina passando à frente do peito, sem as fitas). |
| Kakashi kamui | 7 | uma pose só, rosto ilegível, palma fechada | **refazer** com 1–2 quadros de transição saindo da guarda e a palma aberta. |
| Kakashi copia | 7 | mãos do selo viram mancha | **retocar as mãos do q1 e do q2** (q3 = q1, q4 = q0) e pôr um quadro de ida a partir do parado. |
| Kakashi ataque1 | 7 (C) | kunai surge do nada + espiral roxa | **recolorir a espiral** e **desenhar a kunai no q0–q1** (retoque pequeno). |
| Kakashi raikiri_correr | 7 (C) | faixa da coxa pisca e troca de perna + espiral roxa | **recolorir a espiral** e **retocar a faixa** nos q0 e q4 (e conferir o q5). |

Global do Kakashi: trocar a cor (130,13,95) pelo vermelho da referência (~200,40,58) em todas as tiras. Só isso já sobe C para 8 em ataque1 e raikiri_correr se o resto for corrigido, e para 9 nas animações que só têm esse defeito.

## O que não foi conferido
- Transparência/alfa e pixels semitransparentes: as folhas vêm já compostas sobre fundo cinza (RGB).
- Âncora real entre animações: cada folha é recortada pelo contorno da própria animação, então as posições de pé valem dentro de cada animação, não entre animações.
- Comparação com o Naruto e com os outros personagens prontos (não estão no material).
- Reprodução em movimento no jogo (julgado por quadros e tempos da ficha).
