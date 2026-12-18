# Régua de revisão dos cenários (Frente 2)

Meta do usuário (2026-12-03): **toda fase com nota 8 ou mais em cada requisito** (começou em 9; o usuário baixou para 8 depois da rodada 4,
como fez nos personagens — `docs/rubrica_personagens.md`). A régua das notas não muda.
Esta régua fixa o que cada nota quer dizer, para a nota não depender do humor do revisor.

## Como se julga
- Material (pacote em `assets/stages/<fase>/_juizes/`): capturas do jogo em 640×360 (escala real, com o HUD) de cada parte — começo, meio e um
  momento de evento —, a prancha dos objetos e peças do kit a 1× e a 3×, a âncora e a planta (`PLANTA.md`). O juiz não abre código nem notas anteriores.
- **Dois juízes independentes por fase; vale a nota MAIS BAIXA.** Nunca arredondar para cima. Quem montou o cenário não dá nota.
- Uma nota por requisito e por parte da fase. A nota da fase em cada requisito é a **menor entre as partes**; nenhuma parte pode ficar abaixo de 8.
- Personagens e inimigos (retângulos provisórios, arte da Frente 1) NÃO entram na nota; o HUD (Frente 3) só entra no que o cenário causa
  (ex.: objeto importante escondido atrás do HUD).
- Defeito tem gravidade: **ALTA** = visível em jogo sem procurar (emenda/corte de módulo aparente, objeto flutuando ou enterrado, chão andável que
  não bate com a arte, peça de outro estilo gritante, repetição óbvia de um marco a cada tela, buraco/fundo magenta no recorte, objeto cobrindo o
  lutador); **MÉDIA** = visível para quem olha com atenção (franja/contorno sujo num objeto, escala de um objeto errada em relação aos outros,
  sombra faltando, cor de uma peça destoando da âncora, repetição perceptível de um elemento secundário, efeito que não combina com o estilo);
  **BAIXA** = só aparece a 3× (pixel solto, 1 px de contorno, pequena diferença de tom).

## Âncoras das notas (valem para todos os requisitos)
| Nota | Quer dizer |
|---|---|
| 10 | Nada a corrigir, nem a 3×. |
| 9 | Nenhum defeito ALTA nem MÉDIA. No máximo 2 defeitos BAIXA, invisíveis na escala do jogo. |
| 8 | 1 defeito MÉDIA, ou 3 ou mais BAIXA. |
| 7 | 2 ou 3 defeitos MÉDIA. |
| 6 | 1 defeito ALTA, ou 4 ou mais MÉDIA. |
| 5 ou menos | 2 ou mais ALTA, ou a parte não lê como o lugar que devia ser. |

## Os seis requisitos
1. **Fidelidade ao lugar**: lê como o lugar do anime clássico (Naruto 2002) que a planta pede — Campo de treino, Floresta de Konoha à noite,
   Estrada para as Ondas, Lago/Margem com a ponte, Ponte do Naruto —, com os marcos certos e nada anacrônico.
2. **Composição e leitura de jogo**: chão andável limpo e legível (faixa y 232–347), separação clara fundo/chão/frente, profundidade (camadas, sombra
   dos objetos), ritmo de marcos ao longo da parte (nada vazio demais nem amontoado), zona do HUD (y 0–62) sem coisa importante, primeiro plano que
   não esconde a luta, sem repetição gritante.
3. **Acabamento técnico**: emendas de módulo invisíveis, recortes sem buraco/franja/fundo, objetos apoiados no chão (base na linha certa, com sombra),
   escala coerente entre objetos e com o boneco de ~92 px, nenhum pixel sujo ou resto de gerador.
4. **Beleza e atmosfera**: luz e paleta coerentes com a âncora, estilo único (objetos do ChatGPT e âncora do PixelLab parecem do mesmo jogo),
   clima (névoa, noite, sol) que dá vontade de jogar.
5. **Vida e eventos**: cenário vivo (bichos, vento, figurantes, água) e eventos da fase legíveis e bonitos, que somam à luta sem atrapalhar.
6. **Profissionalismo**: parece fase de um beat 'em up comercial (referências: Streets of Rage 4, TMNT Shredder's Revenge, Castle Crashers):
   nada improvisado, nenhuma peça destoando, acabamento de estúdio.

## Rodadas
Cada rodada registra em `docs/revisao_cenarios_<data>.md`: o que mudou, as notas de cada juiz por parte, a nota mantida e o que os juízes pediram.
Parar só quando a nota mais baixa de cada requisito for 8 ou mais e uma segunda leitura confirmar. Se uma parte empacar por várias rodadas,
dizer com clareza o que seria preciso (em geral, refazer a âncora ou o objeto a partir de uma referência melhor).
