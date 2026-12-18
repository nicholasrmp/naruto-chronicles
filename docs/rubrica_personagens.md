# Régua de revisão dos personagens (Frente 1)

Meta do usuário: **todo personagem com nota 8 ou mais em cada requisito** (em 2026-12-03 ele pediu 9 e, no mesmo dia, depois de três rodadas
de retoque, baixou: "Vamos abaixar a meta pelo ao menos para 8"). Leitura usada: a média MANTIDA de cada requisito em cada pacote tem de ser 8 ou
mais E nenhuma animação pode ter requisito abaixo de 8. Chegar a 9 continua desejável, mas não segura a entrega.
**Atualização (2026-12-03, noite): o usuário baixou a meta para pelo menos 8 em cada requisito** ("Vamos abaixar a meta pelo ao menos para 8"). As âncoras abaixo não mudam. Esta régua fixa o que cada nota quer dizer, para a nota
não depender do humor do revisor. Vale para jogáveis, inimigos, chefes e invocações.

## Como se julga
- Material: folha ampliada 5× de cada animação (4 quadros por imagem, com o número do quadro), folha na escala do jogo (1×) e a ficha de tempos
  (o que a animação deve mostrar, tiques por quadro, tique do acerto). O juiz não abre código nem notas anteriores.
- **Dois juízes independentes por pacote; vale a nota MAIS BAIXA.** Nunca arredondar para cima. Quem fez a arte não dá nota.
- Uma nota por requisito e por animação. A nota do personagem em cada requisito é a **menor média entre os pacotes**, e nenhuma animação pode ficar abaixo de 8.
- Defeito tem gravidade: **ALTA** = visível em jogo sem procurar (anatomia errada, pé invertido, membro sumido, corpo de costas num movimento de perfil,
  resto de efeito do gerador, tranco de pose que não é o estalo do golpe, quadro de contato fora do tique do acerto); **MÉDIA** = visível em jogo para quem
  olha com atenção (rosto ou mão mal resolvidos, cor de um objeto mudando entre quadros, quadro repetido onde devia haver movimento, linha do pé oscilando 2 px ou mais);
  **BAIXA** = só aparece a 5× (pixel solto, 1 px de base, detalhe de contorno).

## Âncoras das notas (valem para os cinco requisitos)
| Nota | Quer dizer |
|---|---|
| 10 | Nada a corrigir, nem a 5×. |
| 9 | Nenhum defeito ALTA nem MÉDIA. No máximo 2 defeitos BAIXA, invisíveis na escala do jogo. |
| 8 | 1 defeito MÉDIA, ou 3 ou mais BAIXA. |
| 7 | 2 ou 3 defeitos MÉDIA. |
| 6 | 1 defeito ALTA, ou 4 ou mais MÉDIA. |
| 5 ou menos | 2 ou mais ALTA, ou a animação não lê como o movimento que devia. |

## Os cinco requisitos
1. **Constância**: mesmo personagem em todos os quadros e igual à guarda (`parado`): proporção cabeça/corpo, altura, paleta (laranja, azul, pele, amarelo
   do cabelo), roupa (Naruto: mangas totalmente laranjas, bandana azul com placa, faixa branca na canela, bolsa azul numa coxa só), olhando para a direita,
   pés na linha do chão nos quadros de chão.
2. **Quadros e fluidez**: número de poses realmente distintas adequado ao tempo que a animação fica na tela; antecipação → contato → recuperação legíveis;
   quadro de contato no tique do acerto; nenhum quadro com menos de 2 tiques; pose parada mais de 10 tiques só quando é pose segurada de propósito
   (voo de chute, selo, defesa); laços emendando; entrada e saída sem tranco (as tiras `_sai` contam a favor).
3. **Anatomia e acabamento (irregularidades)**: quadro a quadro: dois pés, duas pernas, dois braços, mãos com volume, rosto legível, lado do corpo coerente;
   nenhum resto do gerador (riscos, arcos, poeira, brilho, objeto desenhado junto); nenhum pixel solto; silhueta limpa.
   Critério de pé: pé de trás na ponta com o calcanhar levantado e pé no ar NÃO são erro; pé chapado com a ponta para trás numa pose de perfil é ALTA.
4. **Beleza**: silhueta forte e legível a 1×, pose com intenção (linha de ação), sombreado consistente, rosto bonito e expressivo, nada "torto" ou "sujo".
5. **Profissionalismo**: parece feito por um estúdio para um beat 'em up comercial (referências: Streets of Rage 4, TMNT Shredder's Revenge, SNK): nada
   improvisado, nenhum quadro que destoe do conjunto, tempos que servem ao jogo.

## Rodadas
Cada rodada registra em `docs/revisao_<personagem>_<data>.md`: o que mudou, as duas notas de cada juiz por pacote, a nota mantida e o que os juízes pediram.
Parar só quando a nota mais baixa de cada requisito for 8 ou mais (meta atual), sem nenhuma animação abaixo de 8, e uma segunda leitura confirmar; se uma animação empacar por várias rodadas, dizer
com clareza o que seria preciso (em geral, gerar de novo a animação inteira a partir de uma referência melhor).
