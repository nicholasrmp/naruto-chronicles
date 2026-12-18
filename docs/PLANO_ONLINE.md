# Plano do multiplayer online (pelo navegador)

Escrito em 2026-12-12 pela Frente 3. **As etapas 0 a 3 estão feitas e a 4 pela metade:** joga-se entre computadores da mesma rede; para a internet o código está escrito, falta publicar.

Pedido do usuário: multiplayer online no navegador, cada um na sua tela e vendo só a própria HUD. Uma área
**Multiplayer** no jogo, onde se criam salas de até 4 jogadores (missões em grupo); **mais adiante, PvP 4×4**, com 8
jogadores ao mesmo tempo, como no NTSD. As salas, a seleção nova e o PvP estão na seção 8.

## 1. Recomendação

**Cada navegador roda o jogo inteiro e só os botões apertados viajam pela rede** (lockstep).
Todos recebem os mesmos botões, no mesmo quadro, e chegam ao mesmo resultado. Os comandos vão direto de um jogador
para o outro (WebRTC), passando pelo anfitrião da sala; um servidor pequeno só cria o código da sala e apresenta um ao outro.

| Caminho | HUD própria | Imagem | Dados na rede | Trabalho no código | Veredito |
|---|---|---|---|---|---|
| Lockstep (troca de botões) | sim, de graça | nítida | quase nada | tornar a luta repetível (seção 3) | **recomendado** |
| Rollback (lockstep que adivinha e corrige) | sim | nítida | quase nada | guardar e restaurar todo o estado da luta, hoje preso a objetos do Phaser | caro demais |
| Anfitrião simula e manda posições | sim | nítida | médio | enviar e redesenhar cada lutador, projétil, efeito e evento | plano B |
| Anfitrião manda vídeo | não (mesma tela para todos) | borrada pela compressão | alto | pouco | descartado |

**O preço do lockstep:** o comando de cada um só vale quando chega aos outros. Há um pequeno atraso fixo entre apertar e
o boneco agir, igual para todos. Com jogadores próximos deve passar despercebido; longe, incomoda. **Não medi.**

## 2. O que o código tem hoje

Conferido por busca e leitura; nada foi testado em rede.

A favor:
- `ControleJogador` já transforma teclado e controle num estado de botões por quadro. É onde entram os botões vindos da rede.
- O jogo não usa a física do Phaser; o movimento é calculado pelo próprio código.
- `tools/testes/simular.js` já avança o jogo quadro a quadro chamando `game.step`. O mesmo mecanismo serve ao lockstep.
- A HUD já aceita `registry.jogadorLocal` (mostra só o painel do jogador daquela tela).

Contra (cada item faria duas telas divergirem). Tabela de antes da etapa 1; o que já foi resolvido está na seção 7:

| Problema | Onde | O que fazer |
|---|---|---|
| Passo de tempo varia com a máquina (`delta` limitado a 50 ms) | `StageScene.update` | passo fixo de 1/60 s; a luta só avança quando os botões de todos chegaram |
| Cerca de 87 sorteios sem semente (`Math.random`, `Phaser.Math.Between`) | 39 em `src/combat`, 48 em `src/stages` | duas fontes: sorteio **da luta** (semente combinada) e sorteio **de enfeite** (livre) |
| Opção "reduzir movimento" muda quais efeitos rodam, e isso muda a fila de sorteios | `Clima`, `Eventos`, `StageScene` | resolvido pela separação acima |
| Os tweens do Phaser usam o relógio do computador (`Date.now`, conferido em `vendor/phaser.min.js`) | ex.: inimigo morto só sai da lista quando o tween acaba (`Lutador.morrer`) | nada que mude a luta pode depender do fim de um tween: trocar por contagem em quadros |
| Toque duplo para correr usa `scene.time.now` | `ControleJogador.atualizar` | usar o contador de quadros |
| Timers (`delayedCall`) que mudam a luta | `IAInimigo`, `Eventos`, `Perigos`, fim da fase em `StageScene` | seguem o passo do jogo, mas precisam ser conferidos um a um |
| Fim de animação aciona código | `Lutador`, `TecnicasItachi` | conferir se algum muda o estado da luta |
| Forma secreta liberada vem do save de cada um | `Modos.formaLiberada` | o que cada jogador liberou vai na ficha da partida |
| Skin lida do save local (cada um veria os outros com a própria escolha) | `Lutador` (construtor) | skin de cada jogador vai na ficha da partida |
| Contas como seno e cosseno podem diferir entre motores de navegador | combate e fases | conferir o estado a cada poucos segundos; testar Chrome contra Firefox |
| Aba escondida para o `requestAnimationFrame` e travaria a sala inteira | motor | relógio em Web Worker durante a partida |

A **câmera** já decide coisas da luta (limites, por onde o inimigo entra). No online continua **uma câmera só, igual para
todos**, como no co-op local. Só a HUD muda de tela para tela. Câmera por jogador seria outra mudança de jogo.

## 3. Ficha da partida

O anfitrião monta e envia a todos antes de começar; a luta não lê o save local enquanto é online.

```js
{ versao, faseId, semente, atrasoQuadros,
  jogadores: [{ slot, personagem, skin, formasLiberadas: [] }] }
```

`versao` é um carimbo dos arquivos do jogo: versões diferentes não entram na mesma sala.

## 4. Etapas, em ordem

Cada etapa termina com uma prova. Se a etapa 1 falhar, o plano muda para o plano B antes de gastar com o resto.

| # | Etapa | Prova de que terminou | Tamanho | Quem |
|---|---|---|---|---|
| 0 | Teste de repetição, sem rede: gravar os botões de uma luta, rodar duas vezes e comparar o estado quadro a quadro | o teste existe e mostra onde diverge | pequeno | núcleo |
| 1 | **FEITA** (2026-12-12, `src/core/Sincronia.js`). Luta repetível: passo fixo, sorteio com semente, tweens no passo | duas execuções iguais em todas as fases, com 4 jogadores, inclusive os chefes | pequeno (era "grande") | núcleo |
| 2 | **FEITA** (2026-12-13). Botões por jogador como entrada da luta e ficha da partida | a luta roda só com a ficha e a sequência de botões | médio | Frente 4 |
| 3 | **FEITA** (2026-12-13, `src/core/Lockstep.js`). Duas abas no mesmo PC trocando botões (sem servidor) | 2 abas jogam uma fase inteira sem divergir | médio | núcleo |
| 4 | **PARCIAL** (2026-12-13): rede local pronta; internet não publicada. Sala com código, ligação direta (WebRTC) e telas de sala | dois computadores entram pela internet e jogam | médio | núcleo e Frente 3 |
| 5 | Publicar: hospedar os arquivos e carregar só o necessário | o link abre e joga fora desta máquina | médio | núcleo e Frente 3 |
| 6 | Quedas e erros: jogador sai, anfitrião sai, estados divergem | cada caso mostra um aviso e não trava | médio | todas |

Regras para a etapa 6, na primeira versão: jogador que cai deixa o personagem parado e fora da conta de vida; se o
anfitrião cai, a partida acaba; reconectar no meio fica para depois.

Telas novas (Frente 3): `JOGAR ONLINE` no menu; criar sala (mostra o código); entrar com código; sala de espera com a
escolha de ninja (cada um move o próprio cursor); o anfitrião escolhe a missão. Cada navegador calcula o resultado e
grava o próprio Ryō.

O co-op local continua como está.

## 5. Servidor e hospedagem

Limites conferidos na documentação em 2026-12-12; reconfirmar antes de criar qualquer conta.

- **Arquivos do jogo:** um serviço de site estático. O Cloudflare Pages gratuito aceita 20.000 arquivos de até 25 MiB cada
  ([limites](https://developers.cloudflare.com/pages/platform/limits)). O GitHub Pages tem limite indicativo de 100 GB de
  tráfego por mês ([limites](https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits)).
- **Tamanho:** a pasta `assets` tem 341 MB, quase todo arquivo morto, referência e captura; o que o jogo usa fica perto de
  80 MB. A publicação precisa deixar o resto de fora (atenção: `assets/stages/_comum/` é usada pelo jogo). Hoje o jogo
  carrega tudo ao abrir; pela internet convém carregar por fase e personagem.
- **Salas:** Cloudflare Workers com Durable Objects tem plano gratuito, com 100.000 pedidos por dia
  ([preços](https://developers.cloudflare.com/durable-objects/platform/pricing)). Serve para o código de sala e a
  apresentação entre os jogadores.
- **Por que os comandos não passam por esse servidor:** na América do Sul o objeto é criado no leste da América do Norte
  ([localização](https://developers.cloudflare.com/durable-objects/reference/data-location/)), o que somaria atraso a
  cada comando entre jogadores do Brasil. Por isso a ligação direta.
- **Quando a ligação direta falha** (algumas redes bloqueiam): é preciso um servidor de repasse (TURN). Escolher e orçar
  na etapa 4; não pesquisei preços.

## 6. O que o usuário precisa decidir

1. **Publicar o jogo na internet.** É um jogo de fã com personagens de outros donos; num link público eles podem pedir a
   retirada. O projeto já se compromete a não monetizar e a tirar do ar se pedirem (`CLAUDE.md`, seção 9).
2. **Só link para amigos ou aberto a qualquer um.** Recomendo só sala com código, sem lista pública de salas.
3. **Contas.** A hospedagem e o servidor de salas pedem uma conta, que o usuário cria.
4. **Pausa no online.** Recomendo: qualquer um pausa, para todos, e a tela diz quem pausou.
5. **Navegadores.** Recomendo garantir Chrome e Edge primeiro; Firefox depois do teste.

## 7. Próximo passo

Para terminar a etapa 4 falta publicar o servidor de salas (`servidor/LEIAME.md`), o que pede a conta da seção 6, item 3.
Cada jogador pela internet também precisa dos arquivos do jogo: ou a mesma cópia no próprio PC, ou o jogo publicado (etapa 5).

### Resultado da etapa 4, parte local (2026-12-13)

**Como ficou:** `src/meta/Rede.js` procura um servidor de salas (`data/ui/rede.json`; vazio = o mesmo endereço do jogo). Achando,
liga os navegadores direto (WebRTC), em estrela pelo anfitrião; não achando, volta às janelas do mesmo navegador. Na rede local
o servidor é o próprio `tools/servidor_dev.py` (rotas em `tools/salas_local.py`); para a internet, `servidor/salas-worker.js`.
O atraso entre apertar e valer sai da ida e volta medida (3 a 12 passos) e vai na ficha. Só entram na sala telas com o mesmo
carimbo de versão (`src/meta/Versao.js`, tirado ao abrir o jogo).

**Teste** (2 abas do navegador do app, neste PC, robô apertando os botões, "janela escondida" forçada):

- ligação direta entre abas, sala inexistente, fechar a janela do convidado no meio (o anfitrião segue);
- com 60 a 90 ms de demora inventada em cada mensagem: atraso 7, 45 conferências iguais;
- uma aba pelo endereço da rede local (`http://192.168.x.x`) e outra por `localhost`: missão rodando sem diferença, anfitrião
  fecha a janela e o outro é avisado e volta ao Multiplayer;
- o servidor da internet: só a lógica, no Node. **Não foi publicado nem rodado na Cloudflare.**

**Ainda não coberto:** dois computadores de verdade (inclusive o aviso do firewall do Windows); duas redes diferentes; redes que
bloqueiam ligação direta (pediriam um servidor de repasse); o servidor de desenvolvimento entrega a pasta inteira do projeto a
quem abrir o endereço, então só em rede de confiança.

### Resultado das etapas 2 e 3 (2026-12-13)

**Como ficou:** quem cria a sala é o anfitrião e manda o estado da sala e a ficha da partida. Na luta, cada janela manda só os próprios botões, com 3 passos (50 ms) de adiantamento, e o passo só anda quando chegaram os de todos. De 60 em 60 passos as janelas conferem o estado. Janela escondida continua andando por um relógio em Web Worker.

**Teste** (2 abas do navegador do app, botões apertados por um robô em cada uma, com a condição de "janela escondida" forçada):

- uma missão com troca de parte, 10.842 passos: 180 conferências iguais, fim no mesmo passo nas duas (o robô não vence a fase inteira; o fim foi forçado no mesmo passo nas duas);
- pausa de um (o outro vê "2P PAUSOU" e espera), largar a missão (o outro segue), anfitrião fechar a sala (o outro é avisado e volta ao Multiplayer), código errado, entrar com a missão em andamento, segunda partida na mesma sala;
- skin e desbloqueios que só uma aba tinha chegaram à outra pela ficha;
- jogo de 1 jogador depois disso: teclas e tempo como antes, sem erros no console.

**Regras decididas no código:** quem pausa, pausa todos (a tela diz quem); quem larga deixa o ninja parado; anfitrião que sai encerra a partida; ninja repetido é permitido.

**Ainda não coberto:** duas janelas lado a lado num Chrome ou Edge de verdade com pessoas jogando; controle físico; janela que trava sem avisar (os outros ficam em "ESPERANDO" até saírem pela pausa); outro navegador ou computador; a rede.

### Resultado das etapas 0 e 1 (2026-12-12)

**Como ficou** (`src/core/Sincronia.js`, núcleo): quando o `registry` tem `semente`, a fase anda em passos fixos de 60 Hz,
contados a partir do momento em que fica pronta; o sorteio dentro de cada passo vem da semente, da parte e do número do
passo; os tweens andam no mesmo passo. Os enfeites (clima, figurantes, efeitos de cenário, partículas, tremor) e a HUD
usam o sorteio do aparelho. Sem `semente` (1P e co-op local) o jogo se comporta como antes. Fases e combate não foram editados.

**Teste** (`tools/testes/repetir.js`): duas cópias do jogo com a mesma semente e os mesmos botões de um robô; uma roda lisa,
a outra com quadros irregulares, engasgos, relógio irregular e a HUD de outro jogador. Saíram **idênticas** em:

- as 10 fases desde o começo (45 s cada, 4 jogadores, os 15 ninjas);
- 13 lutas de chefe (os chefes das 10 fases), com o robô fazendo comandos de forma, secretos e sequências;
- uma troca de parte no meio da missão.

Sem o modo ligado, a diferença aparece já no 8º passo, então o teste enxerga o problema.

**O que a etapa 1 mostrou e a seção 2 não previa:** os passos contados durante o carregamento (um computador mais lento
começava com outro sorteio) e a HUD gastando o sorteio da luta ao reagir aos eventos. Os dois estão corrigidos.

**Regras para quem mexer na luta** (também em `docs/CONTRATOS.md`): nada que mude a luta pode usar `Date.now`,
`performance.now` ou `setTimeout`, nem ler Opções do aparelho; enfeite que depende de Opções fica fora do sorteio da luta.

**Ainda não coberto:** outro navegador ou outro computador (contas de seno e cosseno podem diferir); skin e formas liberadas,
que ainda vêm do save de cada um; pausa; aba escondida; a rede em si.

## 8. Salas, seleção nova e PvP 4×4

### Onde fica

O menu ganha **MULTIPLAYER** (o `VERSUS — em breve` de hoje passa para dentro dele):

```
MULTIPLAYER
  CRIAR SALA        -> escolhe o modo: MISSÃO (até 4)  |  VERSUS (até 8, depois)
  ENTRAR COM CÓDIGO
```

### Sala de espera (substitui, no online, a seleção atual)

Hoje vários cursores dividem uma grade, e quem entra aperta START ou NUM 1. No online cada um tem a própria tela:
a grade mostra **só o seu cursor**, e os outros aparecem numa lista de vagas.

```
SALA  K7Q2                                MISSÃO: (o anfitrião escolhe)
+--------------------------+  +----------------------------+
| grade de ninjas          |  | 1P  nome   ninja   PRONTO  |
| (só o meu cursor)        |  | 2P  nome   ninja   ...     |
|                          |  | 3P  livre                  |
+--------------------------+  | 4P  livre                  |
  ficha do ninja em foco      +----------------------------+
```

No versus, a lista vira duas colunas de 4 (time A e time B), e cada um escolhe o lado.

- **Ninja repetido:** permitido no online (como no NTSD); a cor do time e o número distinguem. No co-op local continua
  sem repetir.
- **Nome do jogador:** um apelido digitado uma vez e guardado no navegador. Sem conta.
- **Ninjas bloqueados:** cada um escolhe entre os que liberou. No versus, convém decidir depois se o elenco fica todo aberto.
- **Jogo sozinho e co-op local:** a tela atual continua como está.

### O que o PvP 4×4 muda além das telas

| Assunto | Hoje | Precisa virar | Quem |
|---|---|---|---|
| Quem acerta quem | `equipe` = `jogador` ou `inimigo`, testada em 53 pontos de 10 arquivos | um campo **time** separado de "controlado por pessoa" | Frente 4 e Frente 2 |
| Limite de jogadores | `MAX_JOGADORES = 4`, 4 cores, registro sem time | 8 vagas, `time` no registro `jogadores`, limite por modo | núcleo e Frente 3 |
| Câmera | uma só, segue o grupo e trava nas ondas | 8 lutadores não cabem bem em 640×360: arenas de 2 telas, cada um seguindo o próprio ninja (no versus não há ondas presas à câmera) | Frente 2 |
| Fases | missões com ondas | arenas de versus | Frente 2 |
| HUD | o próprio painel | próprio painel, placar dos times e marca de aliado ou inimigo sobre a cabeça | Frente 3 |
| Equilíbrio | golpes e secretos calibrados contra inimigos | rever dano, travamento em sequência e invencibilidade para jogador contra jogador | Frente 4 |
| Rede | até 4 | o lockstep espera o mais lento: com 8, uma conexão ruim atrasa todos | núcleo |

**Fazer já, para não mexer duas vezes:** quando a Frente 4 abrir o combate para a etapa 1, criar o campo `time` junto; e
as telas novas já nascem com o número de vagas como parâmetro, não fixo em 4.

**Ordem:** salas com missão em grupo (etapas 0 a 6) primeiro; versus depois, por cima da mesma rede.
