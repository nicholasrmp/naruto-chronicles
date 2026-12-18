# Juiz 1 (cego) - Naruto r4 - 2026-12-05

Método: cada folha fatiada em quadros (1 = primeiro depois da guarda), ampliada 3x/4x e vista um a um. Linha de base medida com Pillow
(fundo verde 92,120,92): todos os quadros de chão terminam em y=123 (quadro 128/guarda) ou 154 (rendan, guarda em 155): sem oscilação.
Altura da guarda 83 px; quadros de chão 77-84 px (agachamentos/avanços, normal). Não há magenta nem semitransparência visível nas folhas.

Ordem dos requisitos: Constância / Quadros e fluidez / Anatomia e acabamento / Beleza / Profissionalismo

| Animação | Const. | Fluid. | Anat. | Beleza | Prof. | Média | Passa |
|---|---|---|---|---|---|---|---|
| agarrar | 9 | 8 | 8 | 8 | 8 | 8,2 | SIM |
| agarrar_golpe | 9 | 8 | 8 | 8 | 8 | 8,2 | SIM |
| arremessar | 9 | 8 | 8 | 8 | 8 | 8,2 | SIM |
| arremessar_clone | 8 | 8 | 8 | 8 | 8 | 8,0 | SIM |
| giro_ar | 8 | 8 | 7 | 7 | 7 | 7,4 | NÃO |
| rendan_final | 7 | 8 | 6 | 7 | 7 | 7,0 | NÃO |

## Defeitos por animação
**agarrar** - quadro 3 (mãos abertas à frente): dedos em leque meio grossos (BAIXA). Quadro 2 com o corpo mais de frente que de perfil (BAIXA). Sem defeito MÉDIA/ALTA.

**agarrar_golpe** - quadros 1 e 6 quase idênticos (mãos à frente), aceitável como ida e volta. Quadros 3-4 (joelhada): pé do joelho levantado fica em ângulo estranho, pequeno (BAIXA). Quadro 5: pé de trás com ponta virada um pouco para trás (BAIXA). Impacto (quadro 4) legível.

**arremessar** - quadros 2 e 3 quase iguais (corpo inclinado para trás, braços esticados para trás): 1 MÉDIA de repetição. Quadro 4 (lançamento) forte e claro, bandana em linha reta bonita. Tronco do quadro 2 levemente de costas/três quartos.

**arremessar_clone** - clone nos quadros 1-3 tem rosto quase frontal e cabeça menor que a do Naruto (BAIXA); quadro 3 pés do clone cruzados/sobrepostos (BAIXA). Quadro 4: clone horizontal no ar, boa leitura; clone some no quadro 5 (esperado). Volta à guarda (quadros 7-9) sem salto; quadro 9 igual à guarda, laço limpo. Mão que segura o clone (quadros 1-3) lê bem.

**giro_ar** - quadros 5-10 (bola): a bola vira massa laranja; membros emaranhados e contorno serrilhado de rotação (quadros 7, 8, 9: pé e mão se confundem com o tronco) = MÉDIA anatomia/beleza, perde legibilidade a 1x. Quadro 4 e 5: cabelo para fora da silhueta muito grande e saindo "de lado" (BAIXA). Roda para a frente (correto), laço 12 -> 1 emenda sem salto grande. Altura do quadro varia 44-65 px (normal para bola) e base 115-125 (flutua um pouco: oscilação de 10 px do centro, MÉDIA se o jogo ancorar pelo pé).

**rendan_final** -
- Quadros 3 e 4: corpo e rosto de frente para a câmera (peito e pescoço frontais) num movimento de perfil: ALTA (corpo de frente).
- Quadros 5 e 8: o pé que chuta está quase preto (sem o azul da sandália da guarda): cor fora da paleta, MÉDIA.
- Quadros 5, 6, 7: Naruto deitado de costas no ar, braços abertos "de Cristo", rosto virado para cima; a leitura é de queda, não de chute giratório; a pose destoa do resto (MÉDIA, beleza/profissionalismo). Quadro 6 pé direito ergue-se a 14 px do topo do quadro (perna reta para cima, anatomia ok mas esticada).
- Quadro 7: sliver branco solto perto do pé (pixel solto, BAIXA); quadro 9: brilho branco no calcanhar que bate no chão (BAIXA, pode ser intencional como impacto, mas parece resto).
- Quadro 8: tronco curto e perna muito longa e reta (proporção, BAIXA/MÉDIA). Quadros 10-11 agachando: bem. Linha de pé constante (154) nos quadros de chão.
- Saltos de pose entre quadros 2->3->4 (agachar -> frontal em pé -> sentado no ar): transição brusca.

## Resumo
Aprovadas (todos >= 8): agarrar, agarrar_golpe, arremessar, arremessar_clone.
Reprovadas: giro_ar (anat 7, beleza 7, prof 7), rendan_final (const 7, anat 6, beleza 7, prof 7).
Três defeitos mais graves: (1) rendan quadros 3-4 corpo/rosto de frente; (2) rendan quadros 5-8 deitado de costas com braços abertos e sandália preta; (3) giro_ar quadros 5-10 bola ilegível/emaranhada com contorno serrilhado.
Não conferido: jogo em tempo real (tempos/tiques), sprite do inimigo em agarrar.
