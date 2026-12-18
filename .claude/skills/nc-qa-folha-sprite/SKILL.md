---
name: nc-qa-folha-sprite
description: Revisão de folhas de sprite e animações de personagem geradas por IA (PixelLab, ChatGPT, Gemini) antes de entrarem num jogo 2D. Use quando o pedido for revisar, conferir, avaliar ou aprovar sprites, tiras de animação, quadros por golpe, fluidez, constância de cores ou "se a animação está boa"; também depois de montar tiras novas ou de trocar fps e tempos de golpe.
---

# QA de folha de sprite (processo do Naruto Chronicles)

Escrita a partir das revisões reais deste projeto (48 animações do Naruto, 3 rodadas). Vale para qualquer personagem.
Regra de ouro: **medir primeiro, olhar depois, e só afirmar o que foi medido ou visto.** Quem revisa não edita.

## 1. O que medir por script (PIL), tira por tira
- largura da tira ÷ largura do quadro = número de quadros do JSON (sem resto);
- pixels semitransparentes = 0; pixels da cor de fundo (magenta) = 0;
- pixels opacos encostados na borda do quadro (membro cortado);
- grupos de pixels desconectados do corpo (rastro, poeira, estrela, objeto que o gerador inventou);
- linha do chão: o pé mais baixo de cada quadro de chão em y = altura × 124/128 (±1); quem flutua ou afunda;
- altura do boneco em pé por quadro (cresce/encolhe mais de ~6% sem a pose justificar?);
- cor dominante da roupa e do cabelo contra a animação de referência (`parado`);
- quadros consecutivos quase idênticos (IoU de silhueta ≥ 0,97) e saltos grandes (IoU ≤ 0,15 com o tronco andando > 20 px).
Ferramenta do projeto: `python tools/personagens/analisar_fluidez.py <id>` (repetidos, emenda de laço, transições A→B).

## 2. O que olhar (ampliar 3× com vizinho mais próximo, sobre cinza e sobre a cor do cenário)
- É a mesma pessoa em todas? Rosto, cabelo, roupa (no Naruto: mangas TOTALMENTE laranjas), acessórios no lado certo.
- Efeito embutido no sprite (rastro de golpe, poeira, brilho): **não pode**; efeito vai em folha separada.
- O braço/perna trocou de lado no meio do golpe? (aconteceu no Rasengan.)
- A pose comunica a ação em tamanho real (1×)? "Agarrar" que parece guarda e "tonto" que parece cansado são reprovados.
- Um quadro com membro dobrado em "laço" ou mão derretida: tirar o quadro é melhor que mantê-lo.

## 3. Tempo: animação × estado × golpe (onde mais se erra)
Tudo em quadros de 60 Hz. Duração da animação = Σ (60/fps + segurar_ms × 0,06).
- **Golpe:** em que quadro da animação cai `inicio`? O membro tem de estar ESTENDIDO nesse quadro. Se o desenho estende depois,
  aumente o fps ou o `inicio`; nunca deixe o dano sair no recuo.
- **Estado curto** (pouso 4, frear 10, pegar 10 quadros): a animação cabe? Quadro que nunca aparece = fps baixo demais.
- **Estado longo:** a animação acaba antes e congela no último quadro? Ou use `segurar` no quadro de impacto, ou laço.
- **Sair para `parado`:** o último quadro deve voltar perto da guarda; tranco > ~15 px no tronco pede um quadro de volta.
- **Laços:** último → primeiro sem salto; ciclo inteiro tem de caber no tempo em que o estado costuma durar.
- Não repetir quadro para "segurar": use o campo `segurar`.

## 4. Depois de corrigir
- Rodar de novo quem mediu (uma correção de fps muda outra animação que usa a mesma tira).
- Teste no jogo: `tools/testes/naruto_completo.js` (`await testarNinja('<id>')`) confere a animação de cada estado/golpe.
- Robô `tools/testes/simular.js` em 2 fases, 3+ rodadas: mexer em atordoamento/tempos muda o equilíbrio (subir o atordoamento
  dos clones de 26 para 36 fez o robô perder 2 de 4).
- Sintaxe de módulo: `node --input-type=module --check < arquivo.js` (o `node --check arquivo.js` deixa passar erro).

## 5. Formato do relatório
Tabela `animação · quadro(s) · problema (com o número medido) · gravidade · correção concreta` + nota 0–10 por eixo
(constância, acabamento, fluidez) + "não consegui verificar". Itens aceitos de propósito ficam registrados para não voltarem.
