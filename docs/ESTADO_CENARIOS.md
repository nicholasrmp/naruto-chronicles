# Estado — Frente CENARIOS

Registro do andamento desta frente (o mais recente em cima). Formato: data, o que foi feito, o que foi conferido, o que falta.

> **2026-12-14: os mapas das fases passaram para a Frente 5 (Mapas das fases).** `src/stages/`, `data/stages/` e `assets/stages/` agora são dela;
> a Frente 2 fica com o resto (sons etc.). Plano das 18 fases em `docs/PLANO_FASES.md`.

## 2026-12-17 — Frente 5: fase 10, Floresta da Perseguição (`floresta_gaara`) — juízes satisfeitos na rodada 2; publicada para o usuário avaliar

- **Esboço** `tools/cenarios/esboco_floresta_gaara.py`: aprovado pelo usuário ("Aprovo, pode gerar"). Trechos: A floresta gigante → B por dentro de um tronco caído oco (x 820–1521) → C clareira tomada pela areia do Gaara, com o Shukaku surgindo ao fundo.
- **Arte do ChatGPT** em `efeitos cenarios/`: `floresta_gaara_longe*`, `_objetos`, `_oca` → `_oca_v2` (interior com o terço de cima só casca e 2 buracos de luz diferentes abaixo da zona do HUD), faixas de terra/madeira/areia.
- **Montador** `tools/cenarios/montar_floresta_gaara.py` → `assets/stages/floresta_gaara/` (rodada 1 em `_antigo/*_r1.png`):
  - `longe.png` 1260×214, rolagem 0,3523, `"longe": true` (fica atrás do chão; sem o campo o `StageScene` avisava "vai deslizar");
  - `perto.png` 2400×206: troncos gigantes, copa sem `np.roll` (recortes com deslocamento variando), oco com a fenda do teto ondulada e cortada por veios, buraco 2 alargado com raio que abre para baixo; troncos partidos com garras de areia, toco em 2240, partido espelhado em 2360;
  - `chao.png` 2400×184, y 176: terra sem gravetos (clonagem), madeira do oco com brilho 74, bocas do oco com beirada de casca irregular, manchas de luz onde os raios tocam o chão, areia a partir de x 1500 com borda arredondada (máscara borrada), sombra de 1–2 px do lado da terra e grãos soltos; sombra de contato acompanhando a borda (sem degrau em y 200). Paleta única de 64 cores nas 3 camadas.
- **Prévia** sem o jogo: `tools/cenarios/previa_floresta_gaara.py v<n> <câmeras…>`.
- **JSON** `data/stages/floresta_gaara.json`: largura 2400, chão 232–347, ondas em 320/820/1180 (Kankurō 0,7)/1720/2080 (Gaara chefe), falas próprias, `arenaBorda` cor de areia, evento `colosso` (Shukaku, x 1880, base y 254, escala 0,9, alfa 0,85; topo ≈ y 65, abaixo do HUD), quebráveis em 470/1040/1320/1720/1960.
- **Juízes (Opus):**
  - Rodada 1: juiz 1 reprovou (mínimo 6); juiz 2 pediu ajustes (mínimo 6). Todos os consertos aplicados (emendas, gravetos, sombra, bocas, areia, madeira, paleta, posições).
  - Rodada 2: juiz 2 8/8/8/7/8/8/8, só pediu `"longe": true` (feito, console limpo); juiz 1 8/9/8/8/7/8/10, pediu 3 consertos de "cara de IA" (fenda reta em y 81 no oco, contorno claro e pontas da areia, manchas de luz fracas e buraco 2 "de vela"), todos aplicados depois: fenda em 36% das colunas (meta < 40%), manchas +12 a +16 de brilho.
- **Teste:** robô venceu com Naruto, Sakura e Sasuke, sem erros no console. Fotos em `efeitos cenarios/floresta_gaara/` (`jogo_v2_painel.png`, `jogo_v3_painel.png`).
- Página das fases atualizada (fase 10 = "Estilo novo"). O usuário apontou quebras nas fitas das fases 9 e 10: era a fita colada tela com tela (o fundo com rolagem < 1 fica em outro ponto a cada câmera), não o jogo. Fitas refeitas tela por tela com faixa escura entre elas (`img/f09_2.jpg`, `img/f10_2.jpg`, câmeras 0/587/1173/1760). O usuário pediu "corrija": as fases 9 e 10 da página passaram a ter um **visor arrastável** (canvas 640×360 que desenha céu + camadas com a rolagem do jogo e o Shukaku do `colosso`; camadas em `img/v09_*.png`, `img/v10_*.png`), sem emenda. **Regra para as próximas fases:** fase com camada de rolagem < 1 entra na página com o visor (`vivo` em FASES), nunca com fita colada. Depois o visor foi testado também nas fases 1 a 8, mas o usuário achou que ficaram ruins e mandou **voltar às fitas antigas** (página de volta à versão 1797545623-1dda). **Regra (17/12, usuário): o visor vale só para as fases novas, a partir da 11 (9 e 10 ficam com o visor); fases 1 a 8 continuam com as fitas.** A ferramenta `tools/testes/captura_planos.js` ficou guardada.

## 2026-12-14 — Frente 5: fase 9, Invasão de Konoha (`telhados_konoha`) — juízes satisfeitos na rodada 2; publicada para o usuário avaliar

- **Esboço** `tools/cenarios/esboco_telhados_konoha.py`: aprovado pelo usuário.
- **Arte do ChatGPT** em `efeitos cenarios/`: `telhados_konoha_longe0..3_v1` (vila ao pôr do sol, Monte Hokage, cobra, barreira),
  `_rostos_v1` (trecho do Monte Hokage redesenhado com os 4 Hokages diferentes), `_passagem_v1`, `_objetos_v1`, `_piso_v1`, `_tabuas_v1`.
- **Montador** `tools/cenarios/montar_telhados_konoha.py` → `assets/stages/telhados_konoha/` (rodada 0 em `_antigo/*_r0.png` e `tools/cenarios/_antigo/montar_telhados_konoha_r0.py`):
  - `longe.png` 1881×181, rolagem 0,705, y 17: névoa de 10–22%, rostos colados com borda misturada, barreira refeita como véu roxo translúcido;
  - `perto.png` 2400×204: mureta (0,40) sem espelho; passagem coberta 700–1360 cortada nos pilares, com testeira e sem a corda shimenawa; objetos em 0,40 (casinha 0,50); pedaços soltos apagados; tom roxo a partir de 1820;
  - `chao.png` 2400×170, y 190: laje e tábuas sem espelho (período > 640), objetos pintados removidos (detecção + remendos), soleiras escuras na passagem.
- **Prévia** sem o jogo: `tools/cenarios/previa_telhados_konoha.py v<n> <câmeras…>`.
- **JSON** (antigo em `data/stages/_antigo/telhados_konoha_v0_dados.json`): largura 2400, chão 228–347, ondas em 300/1000/1330/1960/2080
  (Som ×3; Areia ×2 + Som; 2 Som + 2 Areia; Dosu/Zaku/Kin 0,6; Kabuto chefe 1,15), falas da Areia, do Dosu e do Kabuto, evento `invasao` (penas) em 1600.
- **Juízes (Opus):**
  - Na rodada 1, o juiz 1 reprovou (mínimo 5) e o juiz 2 pediu ajustes (mínimo 5).
  - Na rodada 2, cada um pediu só uma correção pequena, aplicada em seguida: o caco solto do entulho e as posições da caixa d'água (560), do entulho (1575) e do barril quebrável (1550). Notas do juiz 1: 8/8,5/8/8/7,5→8/8/8/9. Notas do juiz 2: 8/9/8/7→8/8/8/8.
- **Robô:** vitória com Naruto em 116 s; com Sasuke, as 5 ondas e os 13 inimigos apareceram. Sem erros no console. Capturas em `efeitos cenarios/telhados_konoha/jogo_v2_*.png`.
- **Falta (opcional, apontado pelos juízes):**
  - a torre do Hokage, citada na fala de abertura, não aparece no fundo;
  - a porta da casinha tem ~72 px (a régua pede 105–110), porque maior ela entraria no HUD;
  - um remendo claro nas tábuas, em x≈743–773.
- Página das fases republicada (fase 9 = "Estilo novo", imagem `img/f09_1.jpg`).

## 2026-12-14 — Frente 5: fase 8, Arena do Exame Chūnin — aprovada pelos 2 juízes na rodada 2; publicada para o usuário avaliar

- **Esboço** `tools/cenarios/esboco_arena_chunin.py` (grátis): aprovado pelo usuário. Referências do anime em `referencias/fase08_arena_chunin/`.
- **Arte do ChatGPT** em `efeitos cenarios/`: `arena_chunin_tunel_v1` (túnel dos competidores), `_sacada_v1` (arquibancada + sacada vazia),
  `_camarote_v1` (camarote dos Kage), `_piso_v1` (terra com capim), `_vegetacao_v1` (3 grupos de árvore/arbusto, da rodada 2).
- **Montador** `tools/cenarios/montar_arena_chunin.py` → `assets/stages/arena_chunin/`:
  - `parede.png` 2279×206 (64 cores): túnel 0–419 com esteio e viga fechando a boca, sacada e camarote emendados em 12 px, vegetação extra remapeada para a paleta das árvores da peça (com sombra na parede);
  - `chao.png` 2279×162 (41 cores, posta em y 198): terra na arena; no túnel a mesma terra sem capim, na sombra fria; luz do portão em 3 tons com pontilhado ordenado (Bayer); borda irregular ≥3 px em toda coluna;
  - `plateia.png` 4 quadros (32 cores): Shikamaru, Shino e Neji na sacada (quadros da `vitoria`, escurecidos).
- **JSON** `data/stages/arena_chunin.json` (antigo em `_antigo/arena_chunin_v0_dados.json`): largura 2279, chão 232–347, ondas em 300/700/980/1340/1660
  (Som ×3; Areia ×2 + Som; Kankurō 0,5 de vida + Areia; 2 Som + 2 Areia; Gaara 1,15), fala do Genma, fala do Kankurō, `arenaBorda` verde-escura.
- **Evento novo `invasao`** (`src/stages/Eventos.js`, registrado em `docs/CONTRATOS.md`): explosão + colunas de fumaça em laço (tamanhos e lados variados)
  em x 1600/1745/1880 e penas brancas do genjutsu caindo. Dispara em x 1330, só na onda 4 (a trava da onda 3 não deixa passar de 1288).
- **Juízes (Opus):** rodada 1 reprovou (mínimos 6 e 7). Rodada 2 os dois **APROVARAM**: arte 8/8/8/8/8/8/9; composição 8/8/8/9/9/9.
- **Robô:** com trapaça chega ao resultado com Naruto e Sasuke, sem erros no console. Capturas em `efeitos cenarios/arena_chunin/jogo_v3_*.png`, `jogo_v4_chefe.png`.
- **Falta (opcional, apontado pelos juízes):** silhuetas do Hokage e do Kazekage no camarote; plateia com roupas coloridas (a redução de cores deixa bege).
- **Aviso à Frente 3:** a faixa "MISSÃO" + barra de fala (y≈68–125) cobre a varanda dos Kage na fala do Gaara e, em telas à esquerda, a sacada; conferir o tempo da faixa.
- Página das fases republicada (fase 8 = "Estilo novo", imagem `img/f08_1.jpg`).

## 2026-12-14 — Frente 5: fase 7, Arena da Torre — rodada 2 dos juízes corrigida; publicada para o usuário avaliar

- **Juízes:** a rodada 1 reprovou as duas com mínimo 6. Na rodada 2, a última:
  - juiz 2 (composição) **APROVOU**, com todas as notas ≥8;
  - juiz 1 reprovou com três notas 7 (Acabamento, Vida e Profissionalismo).
  - Corrigi tudo o que o juiz 1 apontou e conferi eu mesmo. Não houve 3ª rodada, porque o máximo é 2.
- **Arte nova** do ChatGPT:
  - `arena_torre_esquerda_v3`: porta grande, manga entrando num vão, sem portinhas;
  - `arena_torre_direita_v2`: placar sob a sacada, manga entrando num pilar, sem portinha.
- **Montador** (`tools/cenarios/montar_arena_torre.py`):
  - `AJUSTES` por peça: a sacada da esquerda é erguida, o que deixa a porta com ~104 px; os cortes fazem cada emenda cair num pilar.
  - `alinhar_janelas`: vidro e peitoril das peças laterais batem com o centro nas emendas.
  - A busca da manga ficou só nas linhas 121–199, e o `casar_manga` voltou a funcionar nas duas emendas.
  - `madeira_menos_laranja`: −15% de saturação e −6% de brilho.
  - Vidro com alfa 150.
  - `parede_opaca.png` agora vai para `efeitos cenarios/arena_torre/`, fora de assets.
- **Plateia:** `plateia_esq.png` e `plateia_dir.png` são tiras de 4 quadros a 2 fps.
  - Usa o elenco em escala 0,6, nos últimos 4 quadros da tira `vitoria` (pose calma), atrás do parapeito, com a grade recolada por cima.
  - Esquerda: Kakashi e Sakura no trecho visível com a câmera em 0.
  - Direita: a sacada fica na altura original, e as cabeças em y≈47, abaixo da barra do chefe.
- **JSON:**
  - largura 1357;
  - ondas 260/420/560/1040/1240: os dedos da estátua nunca ficam sob o painel, o selo da onda ou a barra do chefe;
  - placar em 1180,155;
  - quebráveis em 330, 600, 950 e 1300;
  - `arenaBorda` em madeira escura, sem raízes.
- **Código (Frente 5):**
  - `Eventos.js`: o placar troca também nas ondas com fala (`EV.ONDA`): KIN, ZAKU, DOSU.
  - `StageScene.fecharArena()`: aceita `arenaBorda` (`false`, ou `{cores, raizes}`). Registrado em CONTRATOS.
- **Testes:**
  - robô normal: morreu na onda 3/5 aos 111 s, dentro da curva da Floresta;
  - robô com trapaça: fase completa, placar ???→KIN→ZAKU→DOSU;
  - console sem erros.
  - Capturas em `efeitos cenarios/arena_torre/` (`jogo_v3_chefe.png`, `previa_v3_fita.jpg`).
- **Página das fases:** a faixa da fase 7 foi trocada e a fase marcada como "Estilo novo" (versão 1797277482-b60f).
- **Pendências baixas:**
  - porta com 104 px (a regra pede 105);
  - risco de ruído dentro da porta;
  - mancha de 1–2 px no degrau em x≈477;
  - a moldura da arena ainda tem o contorno ondulado de casca.

## 2026-12-14 — Frente 5: fase 7, Arena da Torre — arte ligada e jogável (rodada 1)
- Esboço v1 aprovado pelo usuário ("Aprovo, pode gerar"). Arte toda no ChatGPT (grátis, mesma conversa, com recorte do Campo NTSD como referência de estilo):
  `efeitos cenarios/arena_torre_esquerda_v2` (porta do corredor + sacada; a v1 ficou pequena), `_centro_v1` (estátua das mãos + mangas trançadas),
  `_direita_v1` (sacada + placar em branco + portinha), `_piso_v2` (placas em grade alinhada; a v1 parecia parede de tijolo).
- `tools/cenarios/montar_arena_torre.py` monta tudo em `assets/stages/arena_torre/`: `parede.png` (1670×206: as 3 peças a ~0,337 com o pé do degrau
  em y=206, emenda de 10 px e a manga entortada para casar topo/pé entre peças; 64 cores), `parede_opaca.png` (cópia sem vidro), `fora.png`
  (copas e céu da âncora da Floresta da Morte, veladas de lavanda, laço horizontal, rolagem 0,3 atrás do vidro fosco a 200/255),
  `chao.png` (1693×154: as 20 placas sorteadas/espelhadas em 15×4, fileiras de cima mais finas, sombra no pé do degrau e beirada escura; 32 cores).
- `data/stages/arena_torre.json` (antigo em `data/stages/_antigo/arena_torre_v0_dados.json`): largura 1670, chão 232–347, 3 camadas, ondas do exame
  (Grama/Chuva, Kin e Zaku a 50% da vida com fala, chefe Dosu), fala do Hayate na entrada, 4 quebráveis, tom quente leve.
- **Evento novo `placar`** (`src/stages/Eventos.js`, registrado em `docs/CONTRATOS.md`): `??? / VS / ???` na tela do placar; quando o chefe entra vira
  `NARUTO / VS / DOSU` (pisca ao trocar). Conferido no jogo.
- Robô (`jogo_teste.html?fase=arena_torre`): fase roda, chega ao chefe, sem erros no console. Sem trapaça ele morre na onda 4/5 (na Floresta da Morte morre na 9/20).
- Falta: 1 rodada de 2 juízes (meta 8) → correções → fita na página `avaliacao_fases` → voto do usuário.

## 2026-12-14 — Frente 5: fase 7, Arena da Torre — esboço v1 (aprovado)
- `docs/PLANO_FASES.md` reescrito com o plano do usuário (18 fases, chefe de cada uma, ids propostos, regra dos 30% nas fases 15–18,
  personagens sem sprite: Kisame, Jirōbō, Kidōmaru, Sakon, Tayuya, Kimimaro).
- Referências do anime em `referencias/fase07_arena_torre/`. Esboço em código (`tools/cenarios/esboco_arena_torre.py`, grátis):
  `efeitos cenarios/arena_torre/esboco_v1_panorama.png` (2.000 px, 1×) e `esboco_v1_tela.png` (tela do centro a 2×, com as faixas do jogo).
  Uma sala só (sem módulo repetido): janelas altas em fila, estátua das mãos no centro com as mangas verdes trançadas saindo das paredes,
  sacadas com grade de ferro nos dois lados, porta do corredor à esquerda, placar eletrônico à direita, degrau de pedra no pé da parede, piso de placas.
- Falta: aprovação do esboço → arte (ChatGPT, grátis) → montagem → robô → 2 juízes → página `avaliacao_fases`.

## 2026-12-04 — Linha reta na BORDA DE BAIXO do chão (3ª rodada do pedido "ainda aparecem as linhas")
- Medindo o salto de brilho entre linhas vizinhas nas capturas de TODAS as fases: o maior e mais constante era em y=347 (−13 a −46), em toda fase gerada por `kit_mata_base.py`:
  o gerador escurecia as 13 últimas linhas do chão de uma vez (×0,55; a 1ª ×0,75) = uma faixa escura com borda reta cruzando a tela.
- `chao_sem_duplicatas.py` agora desfaz esse escurecimento e faz uma vinheta suave (de 1,0 em y=334 a 0,62 em y=360, suavização cúbica). Saltos em y=347 nas capturas: −46 → −16 (trecho 6), −13 → 0 (trecho 4), −31 → −8 (trecho 1).
  Aplicado em Campo, Floresta de Konoha, Estrada (3), Lago e Floresta da Morte (6); conferido nas capturas dos trechos 1, 4 e 6 da Floresta da Morte; as outras fases só nos arquivos.
- Ponte NÃO tratada: o chão de lajes tem uma quina de laje na frente (queda de ~78 entre linhas, de propósito do desenho); se o usuário quiser suavizar, é outro conserto.
- Restam saltos em y 194–207 no trecho 6: é a franja de capim no pé do paredão (touceiras), não é linha reta.

## 2026-12-04 — Floresta da Morte: 16 peças novas do ChatGPT, ligadas nos 6 trechos (aguarda validação)
- 3 folhas no ChatGPT (grátis, `efeitos cenarios/floresta_morte_pecas_A/B/C.png`), importadas por `importar_objetos.py` para `assets/stages/floresta_da_morte/kit/`:
  A = `raiz_arco`, `cipos_frente`, `tronco_caido`, `samambaia_g`, `raizes_baixas`; B = `ninho_ovos`, `ossada_cobra`, `pele_cobra`, `colmeia`, `cogumelos_g`;
  C = `pergaminho_ceu`, `pergaminho_terra`, `tora_cortada`, `pedra_musgo`, `armadilha_fio`, `toco_kunai`. Todas sem pixel parcial (alfa 0/255).
- Distribuídas por trecho (sombra de contato automática; samambaias e cipós/pele de cobra no primeiro plano com vento): P1 tora, pedra, cipós, samambaia; P2 tronco caído, arco de raiz, raízes baixas, cogumelos, cipós; P3 ninho de ovos,
  ossada, pele de cobra, raízes, cogumelos; P4 raízes, arco, tronco caído, ossada; P5 tora, pedra, toco com kunais, raízes; P6 arco, pedra, tora e os **pergaminhos Céu e Terra** junto à torre.
- NÃO colocadas ainda: `colmeia` e `armadilha_fio` (dependem do mapa vivo com a Frente 4: viram objeto interativo, não enfeite). As peças são decoração (não quebram).
- Capturas dos 6 trechos sem erros no console (`efeitos cenarios/_floresta_morte_todos.png`).
- Falta: mapa vivo (protótipo com a Frente 4), 1 rodada de revisão (máx. 2 juízes; `juiz-final` Opus só na entrega), inimigos novos (Frente 1) e recompensas/desbloqueios.

## 2026-12-04 — "Faixa feia" no topo do chão (2ª rodada; o usuário viu no trecho 6)
- Depois de tirar o degrau de brilho em y=232, sobrava uma FAIXA: as 14 primeiras linhas do chão da âncora são a franja de grama/sombra do paredão (outra cor, até 50% mais escuras; no trecho 6 pálidas e esverdeadas
  contra a terra laranja), e a calçada tinha a rampa 0,5 → 1,0. Corte de cor em y=232 e faixa escura/pálida de ~35 px.
- `chao_sem_duplicatas.py` agora: troca essas 14 linhas por linhas do corpo do chão (deslocadas, escurecidas de 88% a 100%) e faz a calçada com rampa 0,82 → 1,0 (env `RAMPA`) e cor por canal igual à da 1ª linha do chão.
  Medido: calçada e chão com a mesma cor (±5%) em todas as fases tratadas, 0 linhas repetidas. Conferido nas capturas dos trechos 6, 4 e 1; as outras fases foram só medidas.
- A franja de capim (`gerar_franja.py`) por cima faz a transição com o paredão; sem ela o topo do chão fica reto (fases novas: sempre ligar a franja).

## 2026-12-04 — Floresta da Morte: os 6 trechos têm fundo (trecho 6 montado; aguarda validação)
- Usuário escolheu a **versão 2** (torre inteira acima das copas). PixelLab pro 640×360 (25 gerações; **125 de 125 gastas**; estilo de OUTRA cena: `campo_treinamento/ancora/pro_p3.png`, por isso não copiou a composição): `ancora/pro_5.png` (base na linha 266).
  Como a base ficou baixa (266), a faixa de 198 linhas corta o topo da torre (sob o HUD): a torre sai pelo alto da tela, o que lê como "muito alta".
- Trecho 6 (2.000 px): floresta longa de 1.070 px feita só de faixas do ChatGPT sem torre (3 versões do fundo 6 + a versão 2 do 1º lote), cor casada à paleta do `pro_5`, e a **abertura com a torre** (`mata_abertura_p6.png`, 640 px,
  a esquerda em degradê para a mata) no FIM do trecho, onde fica o trio da Chuva; o caminho de terra aparece no começo. Chão de terra clara do `pro_5` (sem duplicatas e sem degrau), decalques por trecho.
- Capturas sem erros no console. Prancha: `efeitos cenarios/_f6_floresta_morte_capturas.png`.
- Resumo da Floresta da Morte: P1 portão (versão 3), P2 mata densa (v3), P3 serpentes (v2), P4/P5 clareira (v1; P5 começa na outra metade), P6 torre (v2). Todos sem espelho (paredão longo por faixas) e com chão corrigido.
- Falta: objetos de primeiro plano e peças próprias de cada trecho (no ChatGPT, grátis), mapa vivo (protótipo com a Frente 4), 1 rodada de revisão (máx. 2 juízes; `juiz-final` Opus só na entrega) e inimigos novos (Frente 1).

## 2026-12-04 — Fundo 6 (exterior da torre): refeito com a torre CANÔNICA
- As 3 primeiras versões (`floresta_morte_f6_ancora_*`) saíram com torre de PEDRA cinza genérica: o usuário recusou ("nenhuma parece a torre do Exame Chūnin"). Eu tinha escrito o prompt sem conferir a referência.
  O pesquisador não conseguiu (Narutopedia dava 402 para a ferramenta de leitura), mas o navegador do app abriu a Narutopedia e achou a imagem "The tower in the centre of the forest" (Forest_tower.png,
  https://static.wikia.nocookie.net/naruto/images/c/cd/Forest_tower.png): torre **redonda, vermelho-escura (maroon), em andares que afinam para cima, cada um com um anel de telhado de tábuas amarelo-claras, anexos retangulares com janelinhas azuis,
  sacada com lanterna vermelha de papel e uma cúpula pequena no topo**, acima do mar de copas verdes, céu azul com nuvens. A porta NÃO foi confirmada em fonte: a porta dupla de madeira das versões é invenção para o jogo.
- Novas âncoras do ChatGPT (`floresta_morte_f6b_ancora_1..3.png`): 1 = base com porta dupla e dois anéis de telhado, 2 = torre inteira acima das copas, 3 = torre na borda direita com estrada de terra. Aguardando a escolha do usuário; depois, 25 gerações do PixelLab (as últimas das 125) com estilo de OUTRA cena.
- Lição: conferir a referência canônica ANTES de gerar (ver memória "conferir-referencia-contra-anime"); a Narutopedia abre no navegador do app mesmo quando a ferramenta de leitura leva 402.

## 2026-12-04 — Pedido da Frente 4 (Lote 8, duplas)
- `src/stages/Perigos.js` (:347 e :364) e `src/stages/ObjetosCenario.js` (:210): a vida do lutador deixou de ser emitida direto por `EV.VIDA` e passa por `L.emitirVida?.()` (com a emissão antiga como reserva),
  para a barra de dupla refletir quedas e ramen. Sintaxe conferida e Ponte abre sem erro; a barra de dupla não foi testada por esta frente.
- Frente 4 mexeu em `StageScene.js` (alvos com clones atingíveis; duplas/`GrupoVida`/`prepararGruposDaOnda`); o Lote 9 ainda vai pôr `limparCombate('troca')` no shutdown e `combate = L.modos.exportar()` na troca de parte.

## 2026-12-04 — Linha reta no topo do chão (y=232), em todas as fases (pedido do usuário: "essa linha deixa feio, veja se tem nos mapas anteriores")
- Havia em TODAS as fases geradas por `kit_mata_base.py`: a calçada (y 198–231) terminava num brilho e o chão andável (y 232+) começava noutro, e a 1ª linha do chão ainda era escurecida
  (×0,85). Degrau medido nos kits: −6 a −35 (de 255) já no original; a minha 1ª correção das linhas duplicadas o PIOROU (−30 a −54). Nas capturas do trecho 4: 50 → 23 em 1 linha.
- Conserto: `chao_sem_duplicatas.py` agora tira o escurecimento das 3 primeiras linhas e refaz a calçada com linhas nativas cujo TOM é normalizado por uma rampa contínua (0,5 → 1,0 do tom da 1ª linha do chão).
  Degrau agora de −8 a +1 nos kits (Campo, Floresta de Konoha, Estrada ×3, Lago, Floresta da Morte ×4). Na captura: 32 → 30 e 63 → 62.
- Ponte (chão de lajes): tinha 2 degraus (+7 e +16 em y 232 e 235); suavizados por interpolação linear das linhas 26–41 (`chao.png` e `chao_terra.png`; originais em `kit/_antigo/*_degrau.png`). Só medido, não recapturado.
- Conferido numa captura (antes/depois nos trechos 3 e 4 da Floresta da Morte). As outras fases foram medidas nos arquivos, não recapturadas.
- Regra para fases novas: depois de `kit_mata_base.py`, rodar `chao_sem_duplicatas.py` e `chao_largo.py`.

## 2026-12-04 — Floresta da Morte, trechos 4 e 5 (clareira de raízes; aguarda validação)
- Usuário escolheu a **versão 1** (raízes enormes em arco e raio de luz). PixelLab pro 640×360 (25 gerações; **100 de 125 gastas**, resta 1 fundo): `ancora/pro_4.png`.
  **Problema:** com `pro_2.png` como estilo o PixelLab copiou o CONTEÚDO (a mesma árvore da esquerda e o mesmo tronco caído do trecho 2). Por isso o paredão do trecho 4 NÃO usa o `pro_4` — usa só as 3 versões do
  ChatGPT (grátis: raízes e luz, clareira aberta com árvores mortas e ossos, escadas de raiz e lajes), com a cor casada à paleta do `pro_4` (`kit_faixa_longa.py` com `pro:pro_4.png:0:0` = âncora só como referência).
  Lição: não usar como estilo uma âncora da mesma fase cuja cena seja parecida; ou usar estilo de outra cena, ou `style_copy` sem `detail`.
- `kit_faixa_longa.py` agora acha a base das faixas do ChatGPT pela linha escura e lisa do chão (a detecção por cor falhava em florestas marrons/violeta). Chão do trecho 4 do `pro_4`, escurecido e levado para o violeta.
- Trecho 5 reusa o mesmo paredão (`kit/mata_p4.png`, 1.728 px) começando na outra metade (x = −864), com decalques de semente diferente.
- Capturas sem erros no console. Prancha: `efeitos cenarios/_floresta_morte_t4_t5.png`. Falta: fundo 6 (torre, 25 gerações), objetos de primeiro plano, mapa vivo, 1 rodada de revisão.

## 2026-12-04 — Chão sem linhas duplicadas, em todas as fases (pedido do usuário: "corrija essas duplicatas no solo das fases")
- Causa: `kit_mata_base.py` esticava as 98 linhas nativas do chão da âncora para as 115 do chão andável com "vizinho mais próximo" — 1 linha em cada ~6 saía repetida
  (listras horizontais retas, bem visíveis nas linhas de grama) — e a calçada repetia as mesmas 20 linhas a cada 20.
- Conserto: `tools/cenarios/chao_sem_duplicatas.py <fase>` refaz o chão já pronto (tira as linhas repetidas, completa espelhando o fim deslocado, calçada com linhas nativas distintas);
  originais em `kit/_antigo/*_dup.png`; depois `chao_largo.py`. Aplicado em Campo, Floresta de Konoha, Estrada (3), Lago e Floresta da Morte (3); a Ponte (chão de lajes) não tinha. Lago: clareamento do pé do paredão reaplicado.
  `kit_mata_base.py` ainda gera o chão esticado para fases NOVAS: rodar `chao_sem_duplicatas.py` depois dele (a Floresta da Morte já foi tratada).
- Conferido numa captura (antes/depois no trecho 1 da Floresta da Morte); as outras fases só foram medidas (0 linhas idênticas), não recapturadas.

## 2026-12-04 — Floresta da Morte, trecho 3 (território das serpentes, aguarda validação)
- Usuário escolheu a **versão 2** (área alagada, costelas e caveira de cobra, névoa). PixelLab pro 640×360 (25 gerações; **75 de 125 gastas** — restam 50 para os fundos 4 e 6): `ancora/pro_3.png` (base 253; estilo = `pro_2.png`).
  Paredão longo (1.728 px, 3 faixas: PixelLab + ChatGPT v1 com o ninho de ovos + v3 com a cavidade e os fungos) por `kit_faixa_longa.py`: `kit/mata_p3.png`.
- Decalques e manchas de chão agora por trecho (`CHAO=chao_p3.png SUF=_p3 python tools/cenarios/gerar_decalques.py floresta_da_morte` e `gerar_manchas_grandes.py`): cada trecho usa os da cor do próprio chão
  (antes os decalques claros do trecho 1 apareciam no chão escuro do pântano). No JSON, `decalques` na parte vale mais que o da fase.
- Capturas sem erros no console. Prancha: `efeitos cenarios/_floresta_morte_t2_t3.png`.
- Falta: fundo 4 (clareira de raízes: trecho 4 e 5) e fundo 6 (exterior da torre); depois objetos de primeiro plano (raízes, cipós, tronco caído) no ChatGPT, mapa vivo, e 1 rodada de revisão (máx. 2 juízes).

## 2026-12-04 — Floresta da Morte, trecho 2 (mata densa) e fim do espelho (pedido do usuário: "cuidado com a repetição, sem sensação de espelhado")
- Fundo 2: usuário escolheu a **versão 3** (tronco caído, raízes, luz). PixelLab `create_image_pro` 640×360 (25 gerações; total gasto no fundo 1+2 = 50 de 125 autorizadas):
  `ancora/pro_2.png` (base do paredão na linha 253; estilo = `pro_1.png` do mesmo trecho). Âncora ChatGPT em `ancora/f2_chatgpt_3.png`.
- **Método novo contra a repetição** (`tools/cenarios/kit_faixa_longa.py`, grátis): a âncora do PixelLab é emendada, com mistura de 64 px, a outras versões do ChatGPT da MESMA cena
  (reduzidas a 640 px com escala uniforme, alinhadas pela base e com cor/paleta casadas), formando um paredão único de 1.728 px (3 faixas) — mais largo que o trecho (2.400 px repete só 1×).
  Resultado: `kit/mata_p2.png` (laço de 1.728 px). Nada de espelho e nada de a mesma árvore a cada 480 px.
- **Trecho 1 refeito sem espelho** (`tools/cenarios/kit_cerca_fundo.py`): o portão fica numa abertura única (copa em degradê nos últimos 64 px), a cerca de arame e o muro de pedra
  correm numa camada própria (uma cerca espelhada não se nota; cortada no centro de um poste), e a mata de trás é a faixa longa do trecho 2. O módulo antigo ficou em `kit/_antigo/`.
- Conferido: capturas dos dois trechos (sem erros no console). Lição: com a aba do navegador em segundo plano o carregamento das imagens fica lento; frontar a aba (`tabs_select`) resolve.
- Aguarda validação do usuário (trecho 1 refeito + trecho 2). Depois: fundo 3 (mata úmida, serpentes), 4 (clareira de raízes, serve ao 5) e 6 (torre); 75 gerações restam.

## 2026-12-04 — Floresta da Morte, trecho 1 (Portão 44): fundo montado (aguarda validação do usuário)
- Usuário autorizou os 5 fundos (125 gerações) e escolheu a **versão 3** da âncora (portão à esquerda, muro de pedra com tela, raízes enormes, raios de luz).
  ChatGPT numa aba própria (a Frente 1 usa a outra). PixelLab `create_image_pro` 640×360 (25 gerações; saldo 6.642): `ancora/pro_1.png`
  (referência = versão 3, estilo = `campo_treinamento/ancora/pro_1.png`). Base do muro na âncora: linha 269.
- Kit (`tools/cenarios/kit_abertura.py`, novo; `kit_mata_base.py` agora começa o chão em `max(262, base+2)`): `kit/mata_abertura.png` (portão, 640×198, vai uma vez em x=0,
  sem esfumar) + `kit/mata.png` (módulo espelhado de 810 px que repete depois) + chão de terra, chão largo, franja, decalques e manchas grandes.
- `data/stages/floresta_da_morte.json` agora é **6 partes** (12.200 px, 16 ondas; só a parte 1 tem arte; as outras têm dados e inimigos substitutos com `_planejado`/`_chefePlanejado`).
  Versão de 1 parte em `assets/stages/floresta_da_morte/_antigo/floresta_1parte.json`.
- Conferido no jogo (3 capturas, sem erros no console). Defeito conhecido: o topo do portão (lanternas e parte da placa 44) cai na zona do HUD (y < 62).
- Falta: validação do usuário pela captura → só então 1 revisor/juízes (máx. 2); fundos 2–5 (25 gerações cada; escolher âncora no ChatGPT antes).

## 2026-12-04 — Plano v0.2: campanha reorganizada e planta da Floresta da Morte
- `data/stages/index.json`: 5 fases prontas → `floresta_da_morte` (Parte I) → Exame Parte II em **exatamente 4 trechos**: `arena_torre` (nova, só dados),
  `arena_chunin` (arena de Konoha), `telhados_konoha` (invasão do Som), `floresta_gaara` (nova, só dados). Requisitos encadeados nessa ordem.
  `tanzaku.json` e `vale_do_fim.json` foram para `data/stages/_futuro/` (nada apagado). Os 5 trechos carregam e rodam sem erro no console.
  Os trechos novos usam inimigos que já existem como substitutos (`_planejado`/`_chefePlanejado` no JSON: Dosu no 1º, Gaara no 4º).
- `assets/stages/floresta_da_morte/PLANTA.md`: 6 trechos (portão 44/genins, mata/animais, serpentes/colossal, Orochimaru, Equipe do Som, caminho da torre),
  inimigos que existem × que faltam, protótipo mínimo do mapa vivo (o que já existe × o que falta), arte (5 fundos ≈ 125 gerações do PixelLab).
- **Pendente de resposta do usuário:** OK para o gasto de PixelLab (acima de ~60 gerações exige OK no chat; sugestão: fundo 1 primeiro, 25 gerações, validar pela captura).
- **Pendente com a Frente 4:** contrato de facção/dano do mapa vivo (patrulhas rivais, cobra, colmeia); sem fogo no cenário.
- Processo novo (Parte A do plano): medir por script antes, usuário valida pela captura antes dos juízes, no máximo 2 juízes e 2 rodadas de retoque por pacote, `juiz-final` só na entrega.

## 2026-12-03 — Juízes: as 5 fases com nota 8+ em todos os requisitos (meta baixada para 8 pelo usuário)
- Rodadas 5–9 em `docs/revisao_cenarios_2026-12-03.md`. Campo, Floresta e Ponte passaram na rodada 5; Estrada na 6; Lago na 9.
- Estrada: `costa_p3`, `casa_palha_p2` e `espantalho_p2` tirados das camadas (recorte automático não ficou limpo; arquivos em `kit/`).
- `Clima.js`: textura da névoa com a altura da faixa (`clima:nevoa<alt>`) — antes repetia o topo e terminava numa linha reta em y≈240.
- `Eventos.js`: figurante `ferido` com `comChefe` aparece de uma vez sob o respingo (o fade deixava-o meio transparente).
- Lago: chão com o pé do paredão mais claro; árvore da espada (P3) x 930 e topo sumindo na névoa; árvore da P2 em x 420 (interativo 523);
  névoa da P3 mais densa (Kirigakure); rede e pedra no fim da P1. Campo P3: cachoeira em x 1090 (fora do HUD), chefe entra em x 1150.
- `recorte_organico.py` ganhou o modo `fundo:<t>` (crescimento a partir das bordas). Capturas: o receptor não sobrescreve (grava `_2`, `_3`);
  normalizar antes de `pacote_juizes.py` (versões velhas em `efeitos cenarios/_capturas_antigas/`).

## 2026-12-03 — Juízes, rodadas 3–4 e consertos da rodada 5 (meta 9 → 8)
- Rodada 4 (fundos novos no PixelLab: Campo P3, Estrada P2/P3, Floresta P3; quebráveis novos do ChatGPT): notas mantidas entre 7 e 9; Campo tirou o
  primeiro 9 (Beleza); Campo, Estrada e Ponte subiram. Tabelas em `docs/revisao_cenarios_2026-12-03.md`.
- Consertos para a rodada 5 (sem PixelLab):
  - Estrada P3: faixa verde reta em y≈233 apagada do chão; chão clareado e mais seco ("não chove há dias"); penhasco `costa_p3` recortado pelo
    escuro contra a névoa (sem retângulo).
  - Recorte de pixel art nos marcos que eram retângulos esfumados (`tools/cenarios/recorte_organico.py`, originais em `kit/_antigo/*_r4.png`):
    cachoeira do Campo P3, casa de palha e espantalho da Estrada P2, torii e torre da Floresta (só a silhueta).
  - Floresta: lua da P3 fora do HUD (rolagem 0,12, x 520 → sempre à direita do selo ONDA); halo das lanternas do alarme agora pontilhado (Bayer),
    não mais elipse lisa; P1 com pedras/tocos na calçada, barril longe do poste e a 3ª árvore trocada por pedra grande; P3 com pergaminho em
    escala 2 (marco) e peças no começo/fim.
  - Lago: anéis de ondinha soltos sobre o mato tirados (P2/P3); cais da P1 em 4 trechos com barcos nos vãos; Grande Ponte ao longe com rolagem 0,3
    (visível na parte inteira).
  - Ponte: fim do tabuleiro (P5) refeito — mar da peça com a textura do próprio fundo, espuma na quina, sem o pilar-fantasma, e faixa `kit/mar_fim.png`
    tapando o vão y 166–198 depois da mureta (`importar_fim_ponte.py`); mureta das P2–P4 numa faixa de 11 lajes variadas (`mureta_variada.py`:
    limpa/espelhada/musgo/rachadura); portal cortado no começo da P2 e repetições (ferros, pórtico, caixas) tiradas.
  - Chão de todas as fases: manchas grandes de terra (`gerar_manchas_grandes.py`) nos decalques, para quebrar o ladrilho.
- Ferramentas novas: `capturas_juizes.js` (captura partes e eventos; colar na aba do jogo) e `pacote_juizes.py` (monta `_juizes/`).

## 2026-12-03 — Juízes com nota (régua `docs/rubrica_cenarios.md`) e consertos gerais da rodada 1
- Pedido do usuário: juízes como os dos personagens, meta 9. Régua com 6 requisitos (fidelidade, composição, acabamento, beleza, vida/eventos,
  profissionalismo); 2 juízes por fase (`cenarios-revisor` e `cenarios-revisor-objetos`), vale a nota mais baixa; pacotes em `assets/stages/<fase>/_juizes/`.
- Rodada 1 (`docs/revisao_cenarios_2026-12-03.md`): notas entre 6,5 e 8,5; nenhuma fase em 9.
- Consertos gerais feitos (sem PixelLab): sombra de contato nova (`Sombra.js`) automática em todas as peças do chão e nos quebráveis; franja de capim
  cobrindo a linha do paredão (Campo P2–3, Floresta P2–3, Estrada e Lago); variação automática de peças repetidas e quebráveis espelhados; decalques
  no chão das 5 fases (manchas, pedrinhas, tufos, gravetos; `gerar_decalques.py`); vento nas plantas; coelho e sapo maiores; riacho do Campo sem as
  "varetas" (eram emendas de 2 px entre os blocos de água). Conferido no jogo, sem erros. Capturas novas: `efeitos cenarios/_r2_*.png`.
- Falta: consertos por fase (fim do tabuleiro da Ponte P5, borda da ponte_longe e cais do Lago, riacho/ponte do Campo P3, portão da Estrada,
  telhados/lua da Floresta) e as partes com o mesmo fundo; depois, rodada 2 dos juízes.

## 2026-12-03 — Retoques: repetição do fundo (Lago e Floresta) e árvore do Lago (pedido do usuário: "Retoques primeiro")
- **Lago:** o alto do módulo do paredão (lago, mata ao longe, névoa) virou um trecho SEM a ponte + o mesmo trecho espelhado (emenda perfeita);
  a Grande Ponte saiu como peça única `kit/ponte_longe.png` (bordas esfumadas), uma vez por parte (x 1150 / 760 / 1350). Pontinhos escuros do céu limpos.
  Tudo em `kit_lago_extras.py` (rodar depois de `kit_mata_base.py lago_nevoa 261 160 562`). Sem gerar arte nova.
- **Lago:** `arvore_nevoa.png` dessaturada 40% e misturada 38% à névoa (estava verde demais).
- **Floresta de Konoha:** torii e torre de vigia apareciam a cada 388 px. `tools/cenarios/retoque_floresta_marcos.py` recorta os dois como peças
  únicas (`kit/torii.png`, `kit/torre_vigia.png`) e apaga do módulo com a mata ao lado (rodar uma vez, depois do kit_mata_base). Parte 2: torre 1180,
  torii 1660; parte 3: torii 330, torre 1500.
- Conferido no jogo (capturas `_captura_retoque.png` no Lago e na Floresta), sem erros no console. Nenhuma geração do PixelLab gasta.

## 2026-12-03 — Lago da Névoa montado (âncora versão 1 → PixelLab pro, 25 gerações) — aprovado pelo usuário
- ChatGPT (automático, com o usuário logado de novo): árvore com a Kubikiribōchō cravada (marco da parte 3), a espada solta, juncos de frente,
  pedras e tora com musgo, barqueiro na névoa (4 q), Kakashi na Prisão de Água (2 q), Haku mascarado no galho (2 q). `kit_lago_extras.py`
  também faz `arvore_nevoa.png` (árvore do Campo misturada 30% ao cinza da névoa).
- Parte 1 (Cais da Névoa): cais em módulo ao longo da margem, barcos amarrados atrás, rede secando, barqueiro cruzando o lago atrás do cais,
  ondulações na água, pássaros e sapo. Parte 2 (Mata da Margem): árvores interativas (ninja da Névoa escondido, Ryō, pílula), coelhos brancos,
  **a espada do Zabuza girando pela tela** nas ondas (aviso + "Abaixem-se!"), Haku mascarado no galho que some em fumaça no fim.
  Parte 3 (O Lago): clones saindo da água com respingo, fala do Kirigakure, **Zabuza aparece em pé no cabo da espada cravada na árvore** e salta;
  **Kakashi preso na Prisão de Água** surge no lago quando o Zabuza entra e grita "Fujam!" na metade da luta. Névoa que esconde (Kirigakure).
- Motor: `corrente` ganhou `soOnda`/`x`/`altura`/`girar`; `ferido` ganhou `comChefe`/`atras`/`fps`/`fala`; `passantes` ganhou `atras`/`alfa`/`semSombra`;
  bichos aceitam `folha`. Captura de tela por `renderer.snapshot` → receptor (sem depender do painel).
- Robô: as 3 partes até a vitória (desta vez o robô venceu o Zabuza sozinho), sem erros no console. Capturas: `lago_nevoa/_captura_*.png`.
- Notas: o paredão repete a cada 361 px (a ponte ao fundo se repete; a névoa e o cais disfarçam); a árvore do Campo ainda fica um pouco
  saturada perto da névoa.

## 2026-12-03 — Lago da Névoa: âncora versão 1 (escolha do usuário) → PixelLab pro (25 gerações) e kit
- Âncora `lago_nevoa/ancora/pro_1.png` (árvore com musgo, lago enevoado, Grande Ponte inacabada, juncos e pedras; chão de terra úmida com poças).
- Kit: `kit_mata_base.py lago_nevoa 261 160 562` (novos argumentos opcionais: faixa de busca das colunas de emenda, para fugir da copa da árvore;
  paleta curta corrigida) + `tools/cenarios/kit_lago_extras.py` (pontas de folha apagadas no alto do módulo, limpeza do roxo/rosa dos objetos,
  `coelho_branco.png` = coelho do Campo clareado). Módulo do paredão: 361 px.
- ChatGPT: cais de madeira (módulo), barco a remo, rede secando — importados. Faltam: árvore com a espada do Zabuza, a espada sozinha, juncos de frente,
  pedras e tora com musgo, barqueiro na névoa (4 q), Kakashi na Prisão de Água (2 q), Haku mascarado no galho (2 q).
- Parado: o ChatGPT saiu da conta outra vez quando o app fechou; aguardando o usuário entrar.

## 2026-12-03 — Lago da Névoa: planta em 3 partes (Estrada aprovada pelo usuário)
- `lago_nevoa/PLANTA.md`: Cais da Névoa 2000 · Mata da Margem 2200 · O Lago 1800 (6.000 px, 10 ondas, Zabuza no fim; Kirigakure na parte 3).
  Eventos planejados: barco na névoa, Kubikiribōchō girando com aviso, clones de água, Kakashi na Prisão de Água, Zabuza em pé na espada cravada na árvore.
- JSON em partes (antigo em `_antigo/lago_1parte.json`), fundo provisório. Robô: as 3 partes sem erros; o robô quase não fere o Zabuza
  (vida 2025, multVida 1,5 — conferido o fim da fase baixando a vida dele; aviso à Frente 1).
- `StageScene.limitar`: rede de segurança da arena — inimigo vivo a mais de 300 px fora da tela volta pela borda (um ninja da Névoa tinha andado até x −6700 e travado a onda).
- 3 âncoras no ChatGPT (depois de o usuário entrar de novo): `efeitos cenarios/lago_ancora_1..3.png` (`_lago_ancoras_comparar.png`). Aguardando a escolha → PixelLab pro (25 gerações).

## 2026-12-03 — Estrada para as Ondas montada (âncora versão 3 → PixelLab pro, 25 gerações) — aprovada pelo usuário
- Âncora `estrada_ondas/ancora/pro_1.png` (estrada de terra, cerca com capim-dos-pampas, pinheiros, mar ao fundo). Kit: `kit_mata_base.py estrada_ondas 263`
  (paredão com cerca, módulo 544 px + chão de terra) e `tools/cenarios/kit_estrada_extras.py` (calçada sem listras, linha verde tirada, limpeza do roxo).
- ChatGPT automático: portão de Konoha, carroça, barraca de chá, tronco do Kawarimi, capim, poça, corrente com garra, ondulação (`fx:cen_ondulacao`, 6 q),
  **Tazuna** (andar 4 q + agachado) e viajante com carroça de mão (4 q).
- Parte 1: portão de Konoha no começo, barracas de chá, carroças, capim, pássaros na cerca. Parte 2: emboscadas saindo do capim (ondas 1 e 4, entrada `arbusto`),
  chuva de kunais, 2 cordas, coelho. Parte 3: troncos do Kawarimi (alvos), a poça com ondulação, fala do Kakashi, gaivotas.
- Eventos novos (`Eventos.js`): `acompanhante` (Tazuna anda atrás e se agacha nas brigas, com falas), `passantes` (viajantes ao fundo), `corrente`
  (aviso + corrente varrendo o chão enquanto os chefes vivem; pular desvia), `fala`. Entrada nova `poca` (Irmãos Demônio saltam da poça: respingo grande + tremor).
- Robô: as 3 partes até a vitória (chefes da poça → corrente → Resultado), sem erros no console. Capturas: `estrada_ondas/_captura_*.jpg`.
- Falta: a arte dos Irmãos Demônio e dos ninjas é da Frente 1 (ainda retângulos).

## 2026-12-03 — Estrada para as Ondas: planta em 3 partes e âncoras (Floresta aprovada pelo usuário)
- `estrada_ondas/PLANTA.md`: Saída de Konoha 2000 · Estrada entre os Campos 2400 · A Poça 1800 (6.200 px, 10 ondas, Irmãos Demônio no fim),
  já com os eventos planejados (Tazuna figurante, emboscada no mato, chuva de kunais, cordas, Irmãos saindo da poça + corrente varrendo o chão).
- JSON em partes (antigo em `_antigo/estrada_1parte.json`), fundo provisório. Robô: vitória (699 s — ninjas da Névoa seguram o robô), sem erros.
- 3 âncoras no ChatGPT: `efeitos cenarios/estrada_ancora_1..3.png` (`_estrada_ancoras_comparar.png`). Aguardando a escolha → PixelLab pro (25 gerações).

## 2026-12-03 — Floresta: eventos dinâmicos (pedido do usuário: "fase viva e dinâmica", sem os clones)
- Arte ChatGPT: selo explosivo (normal/aceso), armadilha de corda (armada/solta), silhueta de ninja correndo (4 q), Iruka ferido (2 q).
- `src/stages/Eventos.js` (campo `eventos`): alarme da vila (9 lanternas do muro acendem em sequência + fala), silhuetas nos telhados de Konoha,
  chuva de kunais com marca no chão (fere inimigos também), chegada do Mizuki em cima da cabana (silhueta + fala + shuriken gigante com aviso + salto;
  entrada `roteiro`), Iruka ferido encostado na cabana que fala na metade da vida do Mizuki. Perigos novos: `selo` (árvores com selo explosivo na parte 2;
  golpe detona) e `corda` (armadilhas nas 3 partes).
- Onda do chefe antecipada (gatilho 1000) para a cabana ficar dentro da arena. Samambaia de primeiro plano baixada 40 px (Campo e Floresta): cobria o lutador.
- Testado evento a evento + robô: vitória em 392 s, 32 inimigos, sem erros. Captura: `_captura_eventos.jpg` (alarme; chegada do Mizuki).

## 2026-12-03 — Floresta de Konoha montada (âncora versão 3 → PixelLab pro, 25 gerações)
- Âncora `floresta_konoha_noite/ancora/pro_1.png` (composição da versão 3 do ChatGPT + estilo do Campo: contorno/detalhe/sombreado).
- `tools/cenarios/kit_mata_base.py <fase> <linha_base>` substitui o `kit_campo_base.py` (mesmo resultado no Campo; busca as colunas de emenda):
  Floresta = mata (módulo 388 px) + chão. `tools/cenarios/kit_floresta_extras.py`: lua recortada e versões NOTURNAS (tingidas) de objetos do Campo
  (árvore, tronco, tocos, pedras, arbusto, folhagem de frente, lanterna) — sem gerar arte.
- ChatGPT automático (âncora anexada; receptor próprio em 127.0.0.1:8097): muro de Konoha (módulo), Konoha à noite com o Monumento Hokage, poste com
  lanterna, tronco com kunais, pergaminho gigante, sebe, cabana velha, coruja (4 q) e morcego (4 q, `fx:cen_morcego`).
- Parte 1: lua da faixa de Konoha + muro + postes/árvores; 3 árvores interativas (ninja escondido, Ryō, ramen), corujas no muro, morcegos, arbustos
  noturnos quebráveis (`arbusto_noite`), ninjas saltando de trás do muro. Parte 2: mata + 3 troncos com kunais (alvos, `camada: tronco_kunai`), tronco
  que rola, corujas, ninja caindo da copa, ninjas da mata. Parte 3: mata + sebe + cabana + pergaminho (marco); Mizuki entra pela névoa.
- Motor: bicho `coruja`; interativo aceita `"camada"` (e a busca da imagem usa "contém", para `noite_arvore`).
- Robô: vitória em 352 s, 32 inimigos, 2 alvos na mosca, sem erros. Prévias: `_previa_3partes.png`, `_captura_jogo.jpg`.
- Observação: o torii/torre de vigia da mata repete a cada 388 px; os itens na frente quebram a repetição.

## 2026-12-03 — Floresta de Konoha: planta em 3 partes e âncoras (Campo vivo aprovado pelo usuário)
- `floresta_konoha_noite/PLANTA.md` + greybox (`tools/cenarios/greybox_floresta.py`): Muro da Vila 2000 · Mata Fechada 2400 · Clareira do Pergaminho 1800
  (6.200 px, 10 ondas, Mizuki no fim). JSON em partes (antigo em `_antigo/floresta_1parte.json`), fundo ainda provisório.
- Robô: vitória, sem erros, mas lento (1325 s): Mizuki e o ninja da Névoa seguram o robô — rever dificuldade com a Frente 1 depois.
- 3 âncoras no ChatGPT (automático) em `efeitos cenarios/floresta_ancora_1..3.png` (comparação `_floresta_ancoras_comparar.png`). Aguardando a escolha
  para o `create_image_pro` do PixelLab (25 gerações), como no Campo.

## 2026-12-03 — Fase B: cenário vivo no Campo (estilo Castle Crashers, plano aprovado pelo usuário)
- Arte (ChatGPT automático, 9 imagens): pássaro pousado, coelho, sapo, peixe saltando, folhagem de primeiro plano (3), Kakashi lendo no galho,
  arbusto inteiro/cortado + guizo, fx de folhas e de palha. `importar_objetos.py` ganhou `--tira N` (folhas de animação na mesma escala, `--celula`,
  `--registrar fx:...`) e separação por região quando as peças se sobrepõem.
- Motor: `src/stages/Ambiente.js` (bichos que reagem, rajadas de vento, cameo que some em fumaça, árvore que sacode/solta item/ninja escondido,
  alvo de treino que só conta arremesso, esconderijo de guizo); Perigos `tronco` que rola; quebráveis `arbusto` (deixa restos) e `boneco_palha`;
  item `guizo`; entrada `arbusto` e `fxEntrada`; primeiro plano com `frente: true` (rolagem 1,25, escurecido).
- Campo: parte 1 (pássaros na cerca, coelho, 3 árvores interativas — uma com ninja escondido —, alvo, Kakashi no galho, arbustos e boneco quebráveis,
  ninjas saindo de trás da cerca); parte 2 (2 guizos escondidos no poste do meio e no toco alto, 2 alvos, tronco que rola, ninja caindo da copa
  com folhas, ninjas saindo da mata); parte 3 (sapos, peixes saltando no riacho, Líder chegando pela cachoeira com respingo e tremor). Vento nas 3.
- Testado: árvore (ramen no 3º golpe), pássaros/coelho fogem, alvo só com arremesso, Kakashi some, guizos (+300 Ryō, segredo), tronco derruba;
  robô venceu a missão (311 s, 31 inimigos), sem erros no console. Captura: `campo_treinamento/_captura_vivo.png`.

## 2026-12-03 — Buracos transparentes nos objetos do ChatGPT (reclamação do usuário) — corrigido
- Causa: o recorte do importador de efeitos (Frente 1) apaga toda a "família do magenta" (verde < 70 e vermelho ≈ azul), o que pegava o
  contorno marrom-escuro e as sombras da madeira/folhagem → linhas transparentes dentro de postes, árvore, tronco, alvo, cerca…
- `tools/cenarios/importar_objetos.py` agora tem recorte próprio: só é fundo o magenta de verdade (perto de #FF00FF) e a franja rosada colada nele;
  redução por área com alfa pré-multiplicado e paleta por peça. 16 objetos do Campo reimportados (originais em `kit/_antes_buracos/`);
  restam só vãos legítimos (entre as tábuas da cerca, sob a pontezinha, janela da lanterna). Objetos da Ponte conferidos: sem o problema.

## 2026-12-03 — Campo: objetos e efeitos gerados no ChatGPT (automático) e as 3 partes montadas
- Gerados por mim no ChatGPT (navegador do app, âncora A anexada como estilo; receptor → `efeitos cenarios/campo_C*.png`): 11 objetos + 3 efeitos.
- `tools/cenarios/importar_objetos.py` (separa as peças da folha, tira o magenta e reduz com o importador da Frente 1) → `campo_treinamento/kit/`:
  cerca, árvore, placa, lanterna de pedra, alvo com kunais, toco, boneco de palha, os 3 postes, pedra memorial, tronco, toco alto, margem, pedras,
  pedra grande, pontezinha, Konoha ao longe (Monumento Hokage). Efeitos `fx:cen_riacho`, `fx:cen_cachoeira`, `fx:cen_passaros`.
- Parte 1: céu + Konoha ao longe (0,25) + cerca em módulo + itens. Parte 2: mata + itens (3 postes x1100, pedra memorial x1560).
  Parte 3: mata + margem de pedras (x700→) + riacho animado na calçada (7 laços sincronizados) + cachoeira + pontezinha ao fundo.
  Pássaros (folha nova) nas 3 partes. Motor: `Figurantes` gaivotas aceitam `"fx"`; `EfeitosCenario` aceita `"sincronizar"`.
- Robô: missão inteira vencida (307 s, 31 inimigos), sem erros no console.

## 2026-12-03 — Campo: âncora do PixelLab escolhida e kit base no jogo
- Automação do ChatGPT pelo navegador do app (receptor da Frente 1, `tools/fx/receptor_imagens.py` → `efeitos cenarios/`): 3 âncoras geradas.
- O usuário achou o PixelLab mais bonito para a âncora: 31 gerações → `campo_treinamento/ancora/` (4 pixen, 1 conversão fiel, 1 **pro** com a
  composição da versão 3 do ChatGPT). **Escolhida: `pro_1.png`.**
- `tools/cenarios/kit_campo_base.py` (sem gerar): `kit/mata.png` (paredão = céu+morros+árvores da âncora, base 258→198, módulo de 545 px com
  colunas casadas por busca) e `kit/chao.png` (grama da âncora em módulo próprio, calçada à sombra da mata) + `paleta.json`.
- Ligado nas 3 partes (1 e 3 ainda com a mesma mata até terem fundo próprio). Sem erros no jogo. Prévia: `_previa_parte2.png`.

## 2026-12-02 — Ponte aprovada; Campo de Treinamento: planta em 3 partes (método novo)
- Usuário aprovou a Ponte. Próximo mapa: **Campo de Treinamento** → `campo_treinamento/PLANTA.md`, greybox `PLANTA_greybox.png` / `PLANTA_parte1..3.png`
  (`tools/cenarios/greybox_campo.py`). 3 partes, 6.400 px, 10 ondas + Líder dos Renegados (substituto: renegado com 3× vida, `_chefePlanejado`).
- JSON já em partes (antigo em `_antigo/campo_treinamento_1parte.json`), com kunai/shuriken/pedra/pedra grande para pegar e caixote secreto.
  Robô: vitória em 381 s, 31 inimigos, sem erros (fundo ainda provisório). Tempo par 480 s.
- Prompts do ChatGPT (âncora, 11 objetos, 3 efeitos) em `assets/stages/PROMPTS_CHATGPT_CENARIO.md` → seção Campo. Aguardando a âncora do usuário.

## 2026-12-02 — Ponte: efeitos e objetos do ChatGPT ligados no jogo
- Fontes do usuário em `vfx sprite sheets/` (18 imagens). 11 efeitos importados com `tools/fx/importar_efeito.py` → `assets/fx/cen_*.png`
  (`fx:cen_*` em data/fx/assets.json); roxo da mistura com o magenta limpo por `tools/cenarios/limpar_roxo_fx.py`.
- Objetos: quebráveis caixote/barril/jarro (inteiro + rachado), carga, Ryō/ramen/pílula em `assets/stages/_comum/` (objetos.json);
  casa B refeita, casa C nova (3ª casa da vila), ferros refeitos, 2 buracos de vão no kit da Ponte (originais em `kit/_antes_chatgpt/`).
  Casas novas −30% de saturação para casar com o resto.
- Motor: `EfeitosCenario.js` (campo `efeitos`), quebráveis rachando + `fx` ao quebrar, brilho em item e segredo, carga com arte (corda no gancho),
  fogueira animada com fumaça, vão com arte + água animada, respingo. Tudo cai no provisório se a folha não existir.
- Na Ponte: ondas estourando atrás da mureta (partes 2–5), lanternas das barracas, pano no poste (partes 2–3), fumaça na chaminé da casa C,
  espuma na base dos pilares ao longe e na borda quebrada do fim. Conferido no jogo (partes 1–5), sem erros no console.

## 2026-12-02 — Itens de pegar e faísca (aviso da Frente 1)
- `"itensChao"` por parte → `ItemChao.criar` (src/combat/Itens.js) em `scene.itens`; registrado no CONTRATOS.md. Na Ponte: shuriken (parte 1, x1180),
  pedra + kunai (parte 2, x880/x1660), pedra grande (parte 4, x1320, perto do vão — dá para arremessar). Conferido: itens criados, `itemPerto` acha, sem erros.
- A estrela provisória de acerto da fase não aparece quando existe `fx:impacto` (`temFx`).

## 2026-12-02 — Ponte: revisão completa (composição + objetos) e lista de efeitos para o ChatGPT
- Decisão do usuário: objetos e efeitos de cenário passam a ser gerados **no ChatGPT** (prompts meus) para economizar o PixelLab.
  Lista e prompts: `assets/stages/PROMPTS_CHATGPT_CENARIO.md` (11 efeitos `cen_*`, 9 objetos `obj_*`, com prioridade). Efeitos entram pelo
  importador da Frente 1 (`tools/fx/importar_efeito.py`, chaves `fx:cen_*`); `fx:poeira` e `fx:fumaca` da Frente 1 são reaproveitados.
- Revisor de composição: parte 2 sem a sequência repetida (poste x1560 saiu, barraca→1590, madeira→1760, caixas novas em 1950, ferros→2420,
  poste do fim virou madeira); parte 3 com o fim desafogado (caixas 2290→1250) e ferros no começo (x140); parte 4 sem o vazio de 550–1250
  (caixas→900, ferros em 1080, madeira em 640 escondendo a emenda mureta→mureta inacabada) e andaime no mar 1560→1700.
- Revisor de objetos (`tools/cenarios/ajustes_kit_ponte2.py`, originais em `kit/_antes_revisao3/`): barco −35% de saturação; abrigo sem preto
  neutro e 15% mais claro; rede sem pontos brilhando; cesto cortado fechado; base do andaime no mar limpa; cumeeira no armazém (+4 px) e no
  portal (+2 px); pilares ao longe redesenhados (concreto com luz à esquerda, capitel e linha d'água, sem lilás); fim da ponte −35% de saturação
  (no próprio `fim_ponte.py`). Sem erros no jogo.
- Para refazer via ChatGPT: casa B (porta pela metade), ferros (lê como tora), casa C nova (casa A repetida 3×). Fogueira/carga/vão/quebráveis/itens
  ainda são provisórios em código até as imagens chegarem.
- Não feito (anotado): remapear `banca_peixe`/`abrigo` à paleta (fora_paleta ~25%); topos dos andaimes no mar dentro da zona do HUD (só topo).

## 2026-12-02 — Ponte: itens soltos descem para a calçada (pedido do usuário)
- Problema: caixas, madeira, poste, barraca, barco, redes etc. estavam com a base em y=214 (linha da mureta) → pareciam em cima do muro.
- Agora os 35 itens soltos das 5 partes têm a **base em y=231** (na calçada 214–232, encostados na mureta/casas, fora da faixa andável 232–347:
  o lutador não pisa neles). Casas, armazém, portal e andaime no mar continuam na base 214 (são a parede/fundo). Regra nova no `REGRAS.md`.
- 1ª tentativa ficou ruim (usuário): o chão era desenhado POR CIMA dos itens e escondia os 17 px de baixo (pareciam afundados/cortados).
  Corrigido: em todas as partes o chão vem logo depois dos planos `longe` (antes de mureta, casas e itens); cada item solto ganhou `sombra` de contato
  (campo novo de camada, medido do pé do desenho; StageScene + montar_panorama + CONTRATOS.md).
- 2ª reclamação (usuário): itens ainda "dentro da mureta". Causa: calçada de 18 px é rasa demais, o pé do item fica colado na base do muro.
  Corrigido: mureta, mar, casas, portal, armazém, pilares, andaimes no mar e o fim da ponte **subiram 16 px** (base do muro em **198**); chão começa em 198
  com **calçada de 34 px** (sombra junto ao muro + juntas de laje; `kit_ponte_base.py`/`fim_ponte.py` com `TOPO = 198`, originais em `kit/_antes_calcada/`).
  Itens continuam na base 231; chão andável (232–347) não mudou. REGRAS.md atualizado (parede em 198, calçada 34 px). **Aprovado pelo usuário.**
- Pórticos da parte 3 desceram 16 px junto: a corda da carga agora sai da roldana (`cordaY` novo e opcional na `carga`, em `Perigos.js` e CONTRATOS.md).
- Panoramas `_panorama_parte1..5.png` refeitos.

## 2026-12-02 — A Grande Ponte: as 5 partes com arte nova
- Kit novo (estilo da âncora `mureta_3`): pórtico c/ roldana, abrigo, mureta inacabada, andaime no mar, casas A/B, portal, armazém do Gatō, barco, redes,
  banca de peixe, barris/cestos; farol e pilares ao longe e fim da ponte desenhados em código (`fim_ponte.py`); chão de terra da vila; chãos com 1280 px.
- Revisor de objetos: casas/armazém com porta pela metade → regerados maiores (porta ≈ altura do lutador; REGRAS.md: prédio até ~200 px, porta 105–110);
  saturação do portal/pórtico −30–35%, contorno preto neutro → marrom, resto de pilar do andaime no mar, paleta com 5 tons de telha.
- Revisor de composição: chãos repetindo a cada tela e com manchas grandes → 1280 px e manchas discretas; sequências repetidas nas partes 1, 2 e 4 reorganizadas;
  portal "lembrado" no começo da parte 2; entradas/gatilhos ajustados; fim da parte 5 refeito (mar emenda no horizonte do fundo, mureta e chão acabam quebrados).
- Missão inteira no jogo: 5 partes, vitória, 87 inimigos, sem erros nem avisos de parallax. Panoramas limpos em `ponte_naruto/_panorama_parte1..5.png`.
- Gerações na Ponte: 8 (âncoras) + 35 (kit parte 2) + 100 (kit partes 1,3,4,5) + 60 (regerações) = **203**.
- Falta: revisão final do revisor de objetos nas peças regeradas; art. da carga do guindaste/fogueira (hoje em código); `fim_tabuleiro.png` ficou sem uso.

## 2026-12-02 — 1ª revisão de objetos da Ponte (parte 2) e correções
- Revisor de objetos (rodado como agente comum): caixas APROVADO; andaime, barraca, madeira, poste, ferros AJUSTAR. Corrigido em Python (originais em `kit/_antes_revisao/`):
  contorno preto neutro do andaime → marrom da âncora (662 px), base plana; barraca sem resto de mureta/chão; madeira com 2º apoio; poste e ferros sem o pé-de-cabra solto e
  sem pixels brancos. Mapa: repetições espelhadas (`espelhar`, novo no motor e no panorama) e 3ª madeira afastada dos ferros. checar_objetos: sem alertas reais. Sem erros no jogo.

## 2026-12-02 — revisores especializados de cenário (pedido do usuário)
- `tools/cenarios/checar_objetos.py`: mede cada item (escala em lutadores, corte reto, halo, riscos de 1 px, sujeira, fundo grudado, fora da paleta,
  contorno preto neutro, saturação vs âncora, base) e gera folha de contato com o Naruto. Calibrado no kit da Ponte (contorno marrom é estilo da âncora).
- Paleta da Ponte agora inclui 6 tons da tábua de madeira da âncora.
- Agentes propostos em `tools/cenarios/agentes/` (**cenarios-revisor-objetos** e **cenarios-revisor-composicao**): esta sessão não pode gravar em `.claude/`
  — o usuário precisa copiá-los para `.claude/agents/`. Até lá, rodo as revisões com um agente comum seguindo esses arquivos.

## 2026-12-02 — Ponte: estilo escolhido e parte 2 com arte nova
- 1ª rodada de âncoras (parapeito de pedra com balaústres) descartada pelo usuário: "não parece a ponte do Naruto". Conferido em imagens do anime
  (REFERENCIAS.md §5): tabuleiro largo e claro, **mureta baixa e lisa**, mar e névoa, portal de telhado vermelho na entrada.
- 2ª rodada: usuário escolheu `ancora/mureta_3.png`. Kit em `assets/stages/ponte_naruto/kit/`: mar/névoa, mureta (módulo 177 px) e chão tirados da
  âncora por `tools/cenarios/kit_ponte_base.py` (0 gerações); madeira, caixas, poste, ferros (create_1_direction_object, 15), andaime e barraca (create_image_pro + estilo, 20).
- **Parte 2 (Canteiro de Obras)** montada com o kit e chão 232–347; no jogo sem erros nem avisos. `_panorama_parte2.png`, `_captura_parte2_nova.jpg`.
- Gerações na Ponte até aqui: 8 (âncoras) + 35 (kit) = 43.

## 2026-12-02 — Opções do jogador (pedido da Frente 3, aprovado pelo usuário)
- Tremores de `src/stages/` usam `tremer()` de `src/combat/efeitos.js` (respeita `tremorTela`/`reduzirMovimento`).
- `reduzirMovimento`: sem zoom de chefe, camada da frente não corre mais que o chão, sem movimento próprio de camadas, clima com metade das partículas e névoa mais lenta, relâmpago vira clarão fraco sem piscar.
- Música da fase (`"musica"` no JSON → `<id>:musica`) toca em loop no `volumeMusica`, segue entre as partes e para ao sair da cena.
- Testado: com tremor desligado, 0 tremores em 30 s de luta no Vale do Fim; sem erros.

## 2026-12-02 — rodada 4: Fase A do plano de melhorias (cenário que joga) — aprovada pelo usuário
Plano em `assets/stages/PLANO_MELHORIAS.md`. Feito (código + dados, sem gerar arte):
- **Entradas pelo cenário** (porta/cima/água/névoa), **perigos** (`Perigos.js`: carga do guindaste, fogueira, vão na laje, beira após `xMax`),
  **figurantes** (`Figurantes.js`: gaivotas; sprites animados quando houver arte), **objeto secreto**, **névoa que esconde** (Kirigakure), **câmera de chefe**.
- Ponte aplicada: P1 capangas saem do armazém + gaivotas + barril secreto; P2 ninjas caem dos andaimes; P3 névoa que esconde + 3 cargas + fogueira;
  P4 2 vãos na laje + ninjas saem da água; P5 ninjas da água, Haku surge da névoa, beira de queda.
- Correção: quem está de pé é empurrado para a faixa livre do vão (contorna o buraco); antes jogador e inimigo travavam de frente um para o outro.
- Testes: missão inteira e partes 4–5 até a vitória sem erros; testes unitários no navegador: inimigo derrubado no vão cai (quedas=1), jogador perde 15% e volta
  invencível, carga derruba o inimigo embaixo (200→118), fogueira queima (−18), névoa esconde (alfa 0,12–0,78 conforme a distância). Captura: `ponte_naruto/_captura_faseA_parte3.jpg`.
- Não decidido pelo usuário ainda: escolta do Tazuna (Fase C) e se a queda vale para o jogador (hoje vale só no vão, com −15%; na beira o jogador é segurado por `xMax`).

## 2026-12-02 — rodada 3: novo método (plano aprovado pelo usuário)
- Usuário apontou problemas de design/proporção/profundidade e itens que destoam. Análise do NTSD com render fiel e comparação na mesma
  escala (`assets/stages/_analise_ntsd/`). Plano aprovado → **regras em `assets/stages/REGRAS.md`**.
- Tirados das fases (em `_antigo/`): tronco do Lago, pilha da Ponte, lua e meio (troncos neon) da Floresta.
- Motor: módulos com `loop`/`xFim` (camada `repetir:false`), aviso no console de camada que encosta no chão com rolagem ≠ 1
  (`"longe": true` silencia), grade `?grade=1`, quebráveis provisórios na escala nova (caixote 52×48, barril 36×44, jarro 26×30, lanterna 22×34).
- Ferramentas: `tools/cenarios/montar_panorama.py <fase>` (fase inteira com o Naruto de verdade), `tools/cenarios/greybox_ponte.py`.
- Agentes `cenarios-*` apontam para REGRAS.md.
- **Calçada** (pedido do usuário: pés pareciam atravessar o muro): parede com base em y=214, 18 px de calçada, chão andável 232–347.
- **Missão em partes** (pedido do usuário: mapas extensos, a Ponte em 5 partes): StageScene aceita `partes` (corte com fade, vida/chakra/estatísticas herdadas,
  imagens de todas as partes carregadas no início). `ponte_naruto` virou 5 partes / 6000 px / 11 ondas (arte provisória = a antiga);
  testado de ponta a ponta com o robô (vitória, 11/11 ondas, 0 erros). Medições do NTSD: missão = 3–5 partes de 1,2–1,9 telas; a nossa Ponte agora tem ~9,4 telas.
  Obs.: o GDD fala em missões de 2–4 min; a Ponte nova deve levar ~6–7 min.
- **Partes mais longas** (pedido do usuário): Ponte com 11.900 px (2600/2800/2800/2400/1300), 20 ondas, Irmãos Demônio como meio-chefe; testada de ponta a ponta (525 s com robô imortal, 0 erros).
- **Piloto A Grande Ponte:** planta de 5 partes em `assets/stages/ponte_naruto/PLANTA.md` + `PLANTA_greybox.png` — aguardando aprovação do usuário.
- Chão 232–347 entra em cada fase quando a arte nova dela chegar (as atuais seguem 250–345 até lá).

## 2026-12-02 — rodada 2: NTSD como referência + arte das fases 2–5
**NTSD** (pedido do usuário): instalador extraído com innoextract, sem instalar, só cenários/fases/itens → `Downloads/ntsd_extracted/` (+ `_decodificado/`).
Achados em `assets/stages/NTSD_REFERENCIA.md` (parte "CONFIRMADO"): 24 mapas (largura e faixa de chão de cada um), camadas com `loop`/`cc` (animadas: chamas, figurante),
marcos únicos, chão em faixas finas repetidas, itens (pergaminho de cura, selo explosivo, kunai, shuriken Fūma, bebidas, pedra/caixote arremessáveis com durabilidade),
Stage Mode com `bound` (trava de câmera), bebidas surgindo no começo da etapa e painéis de diálogo. Nenhuma arte do NTSD entra no projeto.
**Trazido para o motor** (`StageScene`/`ObjetosCenario`): camada `repetir:false` (marco único) + `ordemY`; camada `animacao` (tira de quadros; no Phaser 3.90 o TileSprite troca `displayFrame`);
`itens` que caem do céu no começo da onda. Névoa: a faixa de trás agora some no início da faixa andável e o alfa tem 8 degraus (não marca linha no chão).

**Arte** (4 artistas em paralelo, briefing em notas da sessão; ~56 gerações no total, sem inpaint):
| fase | camadas | marcos | revisor |
|---|---|---|---|
| floresta_konoha_noite | fundo/meio/chao/frente | lua (0.05), cabana (x1100, perto do Mizuki), pergaminho (decalque) | APROVADO c/ ressalvas — corrigi: troncos do meio cortados retos (desbaste irregular), rim azul −35%, pergaminho mais escuro e mais ao fundo. Fica: tronco espelhado na emenda do chão. |
| estrada_ondas | fundo/meio/chao/frente | placa, carroça (0.5), poça (decalque x700) | APROVADO c/ ressalvas — corrigi halo branco no meio; névoa leve (alfa 0.22). Fica: mesma árvore a cada 640 px. |
| lago_nevoa | fundo/meio/água animada (3 q.)/chao/frente | pedras (0.5, x1200), tronco caído | APROVADO c/ ressalvas — corrigi: taboas de 100 px fora da frente, névoa 0.35, pedras afastadas do tronco. Fica: nuvens espelhadas no fundo (atravessam a borda; precisa repintar). |
| ponte_naruto | fundo/meio/chao (y242)/frente (y14) | guindaste, pilha (−35% saturação), fim da ponte (x1820) + `marco_fim_mar` (x2030) | APROVADO c/ ressalvas — corrigi: a ponte agora ACABA (borda quebrada + mar, feito em Python) e `chao.xMax`=2025 segura o jogador. Fica: guindaste encosta no HUD no início. |

**Regressão**: as 10 fases rodam do começo ao fim sem erro de JS (robô vence campo e estrada; perde nas outras — ele não defende nem pega ramen).
Frente 3 já mostra "Ryō coletado" no Resultado. Frente 1 avisou: inimigos/chefes novos dependem de imagem do Gemini do usuário → substitutos ficam.

## 2026-12-02 — rodada 1: teste de estilo, recursos de cenário e fases 6–10
**Feito**
- **Teste de estilo `campo_treinamento`** (PixelLab, 67 gerações; 30 delas em repintes de emenda que não serviram): `assets/stages/campo_treinamento/{fundo 640×260 y0 r0.15, meio 640×200 y40 r0.5, chao 640×128 y232 r1, frente 640×360 y0 r1.3}` ligados no JSON.
  Rota: `create_image_pixen` (1 ger.) por painel + emenda por `inpaint_image` (10 ger.) na costura rolada; camadas transparentes por recorte de cor.
  Pós-processo nosso: `fundo` emendado por espelhamento; `meio` com o topo das copas recortado à mão na emenda (x −7..63, copa ficou reta);
  `frente` remontada com galho/touceira inteiros (os originais encostavam na borda e cortavam ao repetir). Versões antigas em `_antigo/`.
  `chao`: capim claro de x 0–180 trocado por espelho do capim escuro vizinho (só linhas 0–55) → emenda resolvida. Revisor: APROVADO COM RESSALVAS (ressalva do chão já corrigida;
  opcionais: pedra memorial repete a cada 640 px, folhas da `frente` cobrem o topo da tela).
  **Lição para as próximas fases:** `inpaint_image` na costura deixou caixa visível 3 de 3 vezes; preferir espelho/recorte em Python, ou pedir o painel já sem objetos nas bordas.
- **Recursos (`src/stages/`)**: `ObjetosCenario.js` (caixote/barril/jarro/lanterna quebráveis → Ryō, ramen 30% de vida, pílula de chakra; tipos em `data/stages/objetos.json`, arte opcional);
  `Clima.js` (névoa em 3 planos, chuva + respingos + relâmpago, vagalumes, folhas, véu de cor); câmera com o jogador a 42% da tela, suavização independente de FPS,
  arredondada ao pixel, trava de onda sem voltar; camadas aceitam `alfa`, `x`, `velocidade`. Contrato registrado em CONTRATOS.md §2.
- **Level design** (agente `cenarios-level-design`): 5 fases antigas com 4 ondas, ramen antes do chefe, chefes mais justos (Zabuza ×1,5, Haku ×1,3); fases 6–10 criadas
  (`floresta_da_morte`, `arena_chunin`, `telhados_konoha`, `tanzaku`, `vale_do_fim`) com substitutos marcados `_chefePlanejado`. Todas as 10 rodam no `simular.js` sem erro no console.
- **Pedido à Frente 1** (inimigos/chefes que faltam): orochimaru, ninja_som, kabuto, sasuke_selo2, IA do gaara, cobra_gigante, dosu/zaku/kin, kimimaro… (enviado à sessão da Frente 1).
- `assets/stages/REFERENCIAS.md`: marcos visuais dos 10 lugares (escrito de memória, itens com (?) a conferir).
- Servidor desta frente: configuração `jogo-cenarios` (porta 8093) em `.claude/launch.json` (a 8090 fica com outro chat).

**Conferido**: emenda das 4 camadas no jogo em duas posições de câmera; chão pintado cobre y 232–360 (faixa 250–345); console limpo; objetos quebram e itens são coletados.

**Falta**
- Arte das fases 2–5 (aguarda aprovação do estilo) e depois 6–10.
- Frente 3: somar `estatisticas.ryoColetado` ao Ryō no Resultado.
- `tools/testes/simular.js`: chamar `simular()` duas vezes na mesma página volta o tempo virtual (usa `performance.now()`); o level design contornou com tempo acumulado.

## 2026-12-02 — ponto de partida
- Base do jogo em Phaser 3 criada (ver CLAUDE.md e docs/CONTRATOS.md). Tudo roda com placeholders (retângulos e cenário procedural).
- Testado com tools/testes/simular.js: Campo de Treinamento vencido (rank B), Floresta e Ponte jogáveis até o chefe.

## 2026-12-04 — Floresta da Morte: 1ª rodada dos juízes e retoque 1
**Juízes (cenarios-revisor + cenarios-revisor-objetos), mínimo entre os dois por requisito (fase toda):** Fidelidade 7,5 · Composição 7 · Acabamento 6 · Beleza 8 · Vida 7 · Profundidade 6,5. Meta do usuário: 8+ em cada. Principais queixas: paredão repetido (P2/P3/P4, e o P5 igual ao meio do P4), topo da cerca do P1 com corte reto (y≈87), franja de capim contínua demais, franja de magenta nas peças (cipos, ossada, raiz), ossada repetida em P3 e P4, torre do P6 sob o HUD, P6 muito saturado, pouca vida (ambiente).
**Retoque 1 feito (nada foi rejulgado ainda):**
- Seis faixas extras do ChatGPT (`efeitos cenarios/floresta_morte_f2x_1/2, f3x_1/2, f4x_1/2`, grátis). `kit_faixa_longa.py` refez `mata_p2` (2880 px, 5 peças), `mata_p3` (2880, 5 peças), `mata_p4` (2304, 4 peças; sem a âncora das escadas). P1 usa o `mata_p2` deslocado em −1440 e o P5 usa o `mata_p4` deslocado em −1152 (não repetem o P2/P4).
- `tools/cenarios/cerca_topo_folhas.py`: a cerca do P1 ganhou 16 linhas e touceiras de folhagem irregulares no trilho (original em `kit/_antigo/cerca_p1_reto.png`); camada subiu 16 px.
- `gerar_franja.py` ganhou `IRREG=1` (vãos sem capim, lâminas altas ocasionais, sombra só sob as touceiras); franjas regeneradas (P1 passa a usar `franja_p2` deslocada).
- Magenta tirado das 15 peças (originais em `kit/_antigo/*_magenta.png`); `ossada_cobra` saiu de P3/P4; `armadilha_fio` entrou no P5 (x 1130).
- P6: abertura da torre em x=1560 (torre na tela em x≈440, longe do HUD), pergaminhos Céu/Terra em 1790/1830 (na porta), `mata_p6`, `mata_abertura_p6`, `chao_p6(+largo)` com 15% menos saturação (originais em `kit/_antigo/*_sat.png`).
- `ambiente.vento` (folhas em rajadas) nas 6 partes; `clima` já existente foi mantido.
- Capturas novas: `efeitos cenarios/_r8_floresta_da_morte_pN_{1,2,3}.png`; resumos em `assets/stages/floresta_da_morte/_juizes/_r8_resumo_{1,2}.png`. Console sem erros.
**Ainda aberto:** placa "44" sob o HUD no P1 (precisa mover o portão); bichos (pássaro/coruja) não colocados (precisam de galho conhecido); colmeia/mapa vivo dependem da Frente 4; eventos do chefe sem sinal visual extra. 2ª rodada de juízes só com OK do usuário.

## 2026-12-05 — Floresta da Morte: qualidade visual e mecânica (pedido "prossiga com tudo")
Medi antes de mexer: as faixas do ChatGPT **não têm grade de pixel verdadeira** (célula ≈ 6 px irregular); testei "encaixar na grade" (paleta de 32 cores com limpeza e versão 2×2) e as duas ficaram piores que o original (cor lavada ou borrão) — **não apliquei**. Fiz o que realmente melhora:
- **Névoa de distância nos paredões** (`tools/cenarios/neblina_paredao.py`, originais em `kit/_antigo/*_semneblina.png`): topo mais claro/dessaturado, força variando na horizontal (periódica), contraste −6%. Aplicada em `mata_p2/p3/p4/p6` com cor por trecho. Separa o fundo da faixa de luta.
- **Raios de luz pontilhados** (`tools/cenarios/raios_de_luz.py`, `kit/raios_p2/p3/p4.png`, camada com rolagem 0,85 e `alfa`): P1–P5.
- **Folhagem de frente translúcida** quando um lutador passa atrás (motor, `StageScene.atualizarFrenteTransparente`).
- **4 marcos desenhados** (ChatGPT, `marco_santuario` P2, `marco_casca_ovo` P3, `marco_tronco_oco` P4, `marco_postes_tags` P5) e **6 decalques de chão com intenção** (`decal_trilha, raiz_chao, lama, folhas, garras, ossos`) sorteados por parte; `tools/cenarios/limpar_magenta.py` tira o fio rosa.
- **Arena de chefe visual** (raízes nas bordas) em `StageScene.fecharArena/abrirArena`; registrado em docs/CONTRATOS.md.
- Capturas: `_r10_*` (resumos e eventos em `assets/stages/floresta_da_morte/_juizes/`).
**Não feito (fora das minhas pastas ou depende de outro):** desnível/plataformas (mexe em física do `Lutador`, Frente 4), terrenos que lentificam (poças) e mapa vivo (Frente 4), retoque manual pixel a pixel (seria tarefa para o usuário ou para o PixelLab `edit_image`, gasta geração).

## 2026-12-05 — Linha reta no chão: causa achada e corrigida (todas as fases com chão de 162 linhas, menos a Ponte)
Pergunta do usuário: "a imagem do piso está cortada ou não chega até lá?" Medi: o chão **chega** até a borda de baixo (162 linhas, y=198..360) e não está cortado. A linha era um **degrau de brilho gravado na imagem** na linha 149 (y=347, onde começa a "beirada"): −6 a −19 de brilho de uma linha para outra, e nos chãos da Floresta de Konoha/P6 outro degrau na linha 48 (y=246, −27 a −33).
Correção: `tools/cenarios/suavizar_degraus_chao.py` (iguala a média de cor de cada linha a uma curva suave; originais em `kit/_antigo/<nome>_degrau.png`) e `chao_largo.py` refeito. Salto em y=347 caiu de −7 (mediana nas capturas) para +1,3; maiores saltos nos chãos ficaram entre 1,6 e 4,3 (Konoha noite: 10,9 na linha 48, era 33). Ponte não mexida (borda de tábua proposital).

## 2026-12-05 — Linha de cima (paredão × chão): o chão passa a SUBIR e cobrir a base (pedido do usuário)
O usuário apontou que a linha ruim era a de cima (y≈198, onde o paredão acaba reto) e que o certo seria o chão cobrir tudo. Concordei: suavizar o brilho (entrada anterior) não tirava a borda reta.
`tools/cenarios/borda_chao.py` gera `kit/borda*.png` (40 linhas, y=174..213, mesma largura e deslocamento do chão largo): montes de terra assimétricos de 3 a ~23 px (mín. 3 px em todo x, então a base reta do paredão nunca aparece), contorno escuro esverdeado, beirada com musgo, serrilhado fino e tufos de capim com as cores da base do paredão; de y=198 para baixo é cópia exata do chão. Entra no JSON logo depois da camada do chão e **substitui a `franja`** (removida). Aplicado em todas as partes da Floresta da Morte, Campo, Estrada, Floresta de Konoha e Lago (Ponte não: borda de tábua). Capturas em `assets/stages/floresta_da_morte/_juizes/_r13_borda_*.png`. Primeira versão (arcos iguais) ficou artificial; a atual usa montes assimétricos e serrilhado.

## 2026-12-05 — Floresta da Morte: 2ª rodada de juízes (cenarios-revisor + cenarios-revisor-objetos, capturas `_r14`) e retoque 2
**Notas (menor entre as partes; menor entre os dois juízes):** Fidelidade 7 · Composição 7 · Acabamento 7 · Beleza 8 · Vida 6 · Profissionalismo 7 (meta 8). Veredito do juiz de cenário: "aprovado com ajustes". Pontos fortes: fundos coesos (névoa do P3), marcos certos, contraste do lutador, topo da cerca e emenda paredão×chão limpos.
Defeitos que puxavam a nota → o que foi feito no retoque 2 (tudo sem PixelLab; peças novas pelo ChatGPT):
- **Raio de luz pontilhado parecia buraco sobre objetos opacos** → `raios_de_luz.py` agora faz 3 faixas chapadas de alfa (26/46 de 255), sem dither.
- **Sem sombra de contato em chão escuro** → `sombraForca` por parte no JSON (1,2 a 2,2) lido por `StageScene` (peças soltas) e `ObjetosCenario` (quebráveis).
- **P6: tufo de grama invertido na borda de baixo** → era a "cauda espelhada" do chão; `tools/cenarios/chao_cauda_natural.py` troca por linhas do corpo do chão (todos os chãos da Floresta da Morte). **P6 sem base/escadaria/portal** → peça `portal_torre` (ChatGPT) sob a torre, com os pergaminhos na porta.
- **Vida 6 (sem fauna nem evento visual)** → novos eventos em `Eventos.js`: `serpenteFundo` (corpo da serpente colossal cruza o fundo, com tremor leve; P3 em x≥1350 e P4 em x≥1150) e `olhos` (pares que piscam na penumbra, P2–P5); peça `cipo_cobra` (cipó com cobra, balança) em P2/P3/P4. Documentado no cabeçalho de `Eventos.js`.
- **Repetição de caixote/barril/samambaia/tronco** → tronco caído/tora removidos de P1/P4/P5/P6, `raiz_arco` fora do P6, samambaia repetida fora do P6, quebráveis variados (arbusto, lenha, barril, caixote, jarro) por parte.
- **Cipos sob o HUD e corte reto no topo** → `cipos_frente` com y=−24 (topo fora da tela). **Cogumelos neon** → 45% menos saturados (original em `kit/_antigo/cogumelos_g_neon.png`).
Plano de custo cumprido: 2 juízes e 2 rodadas de retoque usados no pacote; **não rodei a 3ª rodada**. Capturas do retoque: `_juizes/_r15_retoque2.png`. Próximo passo só com o usuário validando a captura (depois `juiz-final` Opus, só na entrega).

## 2026-12-05 — "Essa linha aqui" (P6, circulada pelo usuário): riscas horizontais escuras no chão
Era a faixa logo abaixo da base do paredão no P6: traços escuros horizontais do chão (linha 9–10 do arquivo = y 207–208, 44% das colunas mais escuras que as vizinhas) formando uma risca reta, mais o contorno escuro da borda de terra quase contínuo onde os montes eram baixos.
- `tools/cenarios/chao_sem_riscas.py`: nas linhas do chão com ≥ 20% dos pixels >14 mais escuros que as linhas 2 acima/abaixo, o pixel escuro volta 70% para a média dos vizinhos (original em `kit/_antigo/<nome>_riscas.png`). Aplicado em todos os chãos de 162 linhas das 5 fases (menos a Ponte); `chao_largo.py` e `borda_chao.py` refeitos.
- `borda_chao.py`: base dos montes irregular (3 a 8 px em trechos de 5 a 22 px) e contorno escuro em ~60% dos pixels, sem risca contínua.
- Medido no P6 (mesma posição): linha mais escura 207 (44%) → 198 (33%, é o contorno da borda), sem as riscas de 207/208.
- Tentei também esconder "emendas verticais" do chão (colunas 424/477/940/993 do `chao_p6`): eram bordas naturais de manchas, não emendas; **revertido** e a ferramenta apagada.

## 2026-12-05 — P6: portal da torre removido (pedido do usuário: "não quero isso, tire")
A camada `portal_torre` (escadaria + porta sob a torre) saiu do JSON do P6; o arquivo `kit/portal_torre.png` continua na pasta, sem uso. A torre volta a ser só a da abertura. Os pergaminhos Céu/Terra continuam em x 1790/1830.

## 2026-12-05 — Texturas de chão repetidas "nessas coordenadas" (usuário circulou manchas escuras no P6)
Causa: o `chao_largo` era `[chão | chão espelhado]` (período 2×, borboleta simétrica) e todas as partes tinham a mesma textura base com as mesmas manchas escuras nas mesmas posições.
Correção: `tools/cenarios/chao_largo.py` agora (1) transforma o chão num ladrilho periódico (64 colunas finais misturadas com as iniciais) e (2) monta o largo com 3 trechos do ladrilho com deslocamento e espelhamento DIFERENTES por arquivo (semente = nome do arquivo), emendados por misturas de 64 px que fecham em laço: período ≈ 3× o chão (2340–3156 px), sem simetria, e a mesma coordenada já não mostra a mesma mancha de uma parte para outra. `borda_chao.py` regenerado e o `loop` das camadas `borda*` atualizado no JSON das 5 fases. Capturas: `_juizes/_r19_chao_variado.png` (P2–P6 em x=1700).

## 2026-12-05 — Calçada e chão como UMA imagem (pedido do usuário)
Problema: as 34 linhas da calçada eram linhas do chão andável deslocadas e escurecidas (cópia), e a cauda do chão era completada com linhas repetidas: as mesmas manchas apareciam duas vezes.
Correção: `tools/cenarios/chao_uma_imagem.py` sintetiza as 149 linhas (y 198–347) de uma vez por remendos de 20×20 px da textura nativa da âncora (`kit/_antigo/*_dup.png`, sem duplicatas nem a faixa de sombra do topo), emendados por 5 px de sobreposição com menor erro; o tom por linha (perfil suave: mais escuro junto ao paredão, vinheta embaixo) vem do chão anterior (`kit/_antigo/*_antes_quilt.png`) e a beirada (13 linhas) fica como estava. Aplicado em todos os chãos de 162 linhas de Floresta da Morte, Campo, Estrada, Floresta de Konoha e Lago (Ponte não). `chao_largo.py` e `borda_chao.py` refeitos e `loop` das bordas atualizado. Regra gravada em `assets/stages/REGRAS.md`. Capturas: `_juizes/_r20_chao_uma_imagem.png`.
Efeito colateral: as manchas escuras/verdes grandes do chão original sumiram (não eram textura de terra, eram manchas pintadas); o chão ficou mais liso — o relevo vem dos decalques e das peças.

## 2026-12-05 — Floresta da Morte: juiz final (Opus) REPROVOU e correções baratas (pedido "Faça as correções")
**Juiz final (mín. da fase):** Fidelidade 6 · Composição 6 · Acabamento 8 · Beleza 6 · Vida 7 · Profissionalismo 6. Passaram: emenda paredão×chão, cerca/portão 44 do P1, serpente do P3. Defeitos ALTA: (1) decalque "trilha" (parece tábua com musgo) repetido 4–5× numa tela dentro do chão andável; (2) P6 de dia/céu azul destoa das partes 2–5 e falta base/escadaria/portal na torre; (3) moldura da arena (44 px) cobrindo lutadores. MÉDIA: peças repetidas entre partes e dentro da mesma tela (crânio no P4), P5 reaproveitando o fundo do P4, P2 sem bicho/colmeia visível, topo da torre cortado dentro do HUD.
**Corrigido agora (sem PixelLab):** `decal_trilha` fora de todos os `decalques`, `decal_ossos` fora do P4; moldura da arena de 44 → 14 px (`StageScene.fecharArena`); quebráveis sem repetir entre partes vizinhas (P1 caixote/lenha/arbusto, P2 barril/jarro/sacos, P3 balde/caixa_pano, P4 arbusto, P5 lenha, P6 caixote/jarro); `raiz_arco` fora do P3, samambaia de frente só em P1, P3, P5 e P6 (1); **P5 com fundo próprio** (`mata_p5.png`: 3 das 4 peças do P4 em ordem diferente, névoa verde-acinzentada em vez da roxa); **copa de folhagem sobre o topo da torre do P6** (`tools/cenarios/copa_sobre_torre.py`, `kit/copa_torre.png`).
**Não feito (decisão do usuário):** portal/escadaria da torre (o usuário mandou tirar), refazer o fundo 6 (céu azul/dia: custaria ~25 gerações do PixelLab ou névoa/véu por código), fauna/colmeia no P2 (mapa vivo, Frente 4). Capturas: `assets/stages/floresta_da_morte/_r22_resumo_partes.png` e `_r22_resumo_eventos.png`. Sem nova rodada de juízes (limite do plano já usado).

## 2026-12-05 — Fases antigas conferidas + VFX e criaturas de cenário do Exame Chūnin Parte II
**Fases antigas (Campo, Estrada, Floresta de Konoha, Lago):** capturei todas as partes (início/meio/fim + eventos) com o chão de uma imagem só, a borda de terra e o chão largo novos: emenda paredão×chão limpa, sem linha reta nem manchas duplicadas; nada a corrigir. A Ponte não foi alterada nesta rodada.
**Exame Parte II:** plano em `assets/stages/PLANO_EXAME_VFX.md`. Criados (ChatGPT, sem PixelLab): VFX `cen_penas`, `cen_areia_redemoinho`, `cen_explosao_longe`, `cen_fumaca_invasao`; peças `_comum/serpente_roxa`, `shukaku_fundo`, `estatua_maos`, `balcao_publico`; eventos `colosso`, `serpenteFundo`, `olhos` em `Eventos.js`; ligados em `telhados_konoha`, `floresta_gaara` e `arena_chunin` (testados no provisório). `arena_torre` e as estátuas/balcões esperam os fundos (autorização de PixelLab). Inimigos e chefes continuam da Frente 1.

## 2026-12-05 — Correção de rumo: VFX e criaturas eram para a FLORESTA DA MORTE (Parte I), não para a Parte II
Desfiz a ligação nos trechos `telhados_konoha`, `floresta_gaara` e `arena_chunin` (voltaram aos dados originais; os arquivos ficam guardados). Para a Floresta da Morte: VFX `cen_enxame`, `cen_morcego`, `cen_esporos` + `colmeia` com enxame no P2; `EfeitosCenario.js` ganhou `velocidade`/`ondula` (criatura atravessa a tela). Inimigos comuns novos: 5 de 7 referências prontas (Chuva combatente/artilheiro/ilusionista, Grama emboscador/armadilheiro); as 2 do Som esperam o limite de imagens do ChatGPT (21:10). Sprites/animações/JSON são da Frente 1 (avisada pela sessão `frente-personagens`). Ver `docs/refs_inimigos_floresta_da_morte.md`.

## 2026-12-05 — Criaturas da Frente 1 ligadas nas ondas da Floresta da Morte
- `data/stages/floresta_da_morte.json`: **P2** ganhou fauna (onda x1180: 4 sanguessugas + aranha gigante; onda x2000: tigre selvagem + 2 sanguessugas); **P3** ganhou onda x720 (serpente gigante + 2 centopeias) e a onda final virou a **serpente colossal** (500 HP, elite) com 3 sanguessugas (saiu o `_chefePlanejado`); **P4** ganhou onda x700 (centopeia + 3 sanguessugas) antes do Orochimaru.
- Testado com `iniciarOnda` nas partes 2–4: todas as criaturas nascem, console sem erros. Equilíbrio (vida, quantidade, posição dos gatilhos) é ponto de partida; falta jogar de ponta a ponta e a revisão visual do colossal saindo do chão (228 px de largura).

## 2026-12-05 — Ninjas da Frente 1 ligados nas ondas da Floresta da Morte
- Ids novos (Frente 1): `chuva_ilusionista`, `chuva_artilheiro`, `som_combatente`, `som_artilheiro`, `grama_elite`, `grama_armadilheiro`. Entraram em `floresta_da_morte.json`: P1 (genins Chuva/Grama), P2 (Chuva artilheiros e Grama armadilheiros, antes da fauna), P3 (`grama_elite` + ninjas), P5 (Som combatente/artilheiro antes e junto do "Dosu"), P6 (`grama_elite`+Som, depois Som artilheiros). Ficam substitutos: `ninja_nevoa`, `ninja_renegado`, `kunoichi_renegada` (Kin), `itachi` (Orochimaru), `renegado_veterano` (trio da Chuva).
- Testado com `iniciarOnda` em todas as partes: todos nascem, console sem erros. Equilíbrio e a ligação Chuva×Grama (facção rival) ficam para o mapa vivo com a Frente 4.
- 2026-12-05: usuário confirmou que os dois "Som" são da **Chuva**; ids trocados na fase: `som_combatente`→`chuva_combatente`, `som_artilheiro`→`chuva_atirador` (P5 e P6). O Som segue sem comuns com referência.
- 2026-12-05 (pedido da Frente 4 para o Orochimaru): `EV.CHEFE_FUGIU` (chefe que foge conta como vencido; `StageScene.aoChefeFugir`) e `EV.CENARIO` + campo `aoEvento` nos eventos de fundo (`Eventos.js`). Testado: onda do chefe termina ao emitir a fuga, serpenteFundo só aparece ao disparar. Contrato em CONTRATOS.md. O trecho 4 ainda usa Itachi; trocar para `orochimaru` e ligar o `serpenteFundo` com `aoEvento` quando a Frente 4 avisar.
- 2026-12-05 — **Orochimaru no P4 da Floresta da Morte:** onda do chefe trocada de Itachi para `orochimaru` (`multVida` 1,0 → 2500 de vida; o 1,25 deixava 3125 e o robô do simular não vencia), sem `_chefePlanejado`. O `serpenteFundo` do P4 passou a `aoEvento: "orochimaru30"` (só aparece aos 30%). `Perigos.cair`: chefe com `pisoVida` não morre no vão (volta para a beirada com a vida no piso). Testado: nasce disfarçado → revelado aos 70% → serpente de fundo aos 30% → `chefeFugiu` aos 10% → onda termina e conta como vencido; console limpo. Arte: ver `docs/refs_inimigos_floresta_da_morte.md`.
- 2026-12-05 — Cortados por decisão do usuário: Grama emboscador, elite da Chuva e elite do Som (ver `assets/stages/floresta_da_morte/PLANTA.md`). Arte de inimigos da Floresta concluída: ninjas comuns, fauna, Orochimaru, Equipe do Som (corpo + secretos), trio da Chuva. Pendentes: ligar Equipe do Som (P5) e trio (P6 já ligado) quando a Frente 4 entregar o Lote 23; fundo do P6 de dia; juiz final.
- 2026-12-05 — **P6 da Floresta da Morte no clima das partes 4/5 (sem PixelLab, pedido "prossiga"):** `tools/cenarios/p6_clima_umido.py` (transferência de cor em LAB do P6 para a estatística de `mata_p5` na parede e de `chao_p4_largo` no chão; céu azul → névoa verde-acinzentada; croma −18% na parede). Aplicado em `mata_p6`, `mata_abertura_p6` (torre), `copa_torre`, `chao_p6(+largo)`, `borda_p6`, `franja_p6` e os 7 decalques do P6. Originais em `kit/_antigo/<nome>_dia.png` (reverter = copiar de volta). Médias: parede (82,103,89) → (65,63,55); chão (176,139,101) → (88,61,53). O P6 deixou de ser o único trecho "de dia/azul". Ainda poderia custar ~25 gerações refazer o fundo no PixelLab, mas não foi preciso.
- 2026-12-05 — **Correções baratas pós-juiz final (1ª rodada REPROVADA: Fidelidade 7, Composição 7, Acabamento 7, Beleza 8, Vida 7, Profissionalismo 7; sem PixelLab):** (1) P6: `kit/mata_p6.png` refeito com 1706 px (1070 do P6 + 700 de `mata_p5` emendados em 64 px) e `loop:1706`, para a parede não repetir tão perto; backup `kit/_antigo/mata_p6_loop1070.png`. (2) P6: `olhos` em 4 pontos, `cen_morcego` (y90) e `cen_esporos` (x1240). (3) P2: `cen_enxame` com `escala:0.55` (vespas menores). (4) `decalques.porMil=22` em todas as partes (menos manchas repetidas). (5) P4: camada `raios_clareira_p4.png` (facho de luz, alfa 0.6, rolagem 0.85) para diferenciar do P5. Conferido no jogo (P4 em x≈900; P6 em x≈881): console sem erros. Backup do JSON: `$TEMP/fm_antes_juiz2.json`. NÃO resolvido: P6 sem base de pedra/escadaria (usuário recusou o portal), colmeia do P2 em galho solto, manchas do P3 com borda pontilhada, P4×P5 ainda parecidos. 2ª rodada do juiz só com OK do usuário.
- 2026-12-06 — **Habilidades da fauna da Floresta com arte própria** (pedido "prossiga"): 7 tiras novas (tigre bote, aranha teia + `fx:teia`, serpente gigante bote e constrição, centopeia enrolar, colossal varredura e pancada) ligadas nas fichas `data/characters/*.json`; os golpes da Frente 4 passaram a tocá-las no lugar do `ataque1`. Detalhes em `docs/refs_inimigos_floresta_da_morte.md`. Falta só ligar o sprite da teia no projétil (Frente 4).
- 2026-12-11 — **Revisão da 1ª fase (`campo_treinamento`)**, pedido do usuário. Capturas antes/depois em `efeitos cenarios/_r1f_*`, `_r2f_*`. Corrigido sem arte nova paga: (1) parte 1 com céu liso → camada `kit/nuvens_p1.png` (nuvens genéricas desenhadas em código, rolagem 0.08); (2) figurante do galho parecia solto no ar → reposicionado junto à árvore; (3) parte 3: raios de luz espelhados em "V" e árvores em espelho na emenda de `mata_p3` → trecho contínuo sobre a emenda (até y=90); (4) chefe final aparecia como inimigo comum e os 2 ajudantes também contavam como chefe → novo `lider`/`nome` por grupo de onda (`StageScene`, registrado em `CONTRATOS.md`): barra "LÍDER DOS RENEGADOS", só ele é chefe. Originais em `assets/stages/campo_treinamento/_antigo/*_antes_revisao_1211*`. Testes: robô venceu (214 s, 32 inimigos), console sem erros. **Pendentes:** fundo da parte 2 repete a cada 545 px (pede fundo mais largo); rio e pedras da parte 3 ainda espelhados na emenda; chefe sem visual próprio (arte de inimigo); indicador circular "ONDA" do HUD parece provisório (Frente 3).
- 2026-12-11 — **Co-op de até 4 na fase** (pedido da Frente 3): caído volta com 30% no fim da onda e na parte seguinte (só se há alguém de pé); vida dos inimigos × 1 / 1,3 / 1,6 / 1,9 (chefe, grupos de vida e ninja da árvore inclusive). `StageScene` (`VIDA_POR_JOGADORES`, `VIDA_AO_REVIVER`, `reviverCaidos`) e `Ambiente`. Testado no jogo com 4: comum 160→304, chefe 480→912, 1 jogador sem mudança, console sem erros. Não testado com 4 controles de verdade (entrada é da Frente 4).

## 2026-12-12 — dupla de renegados da estrada: distinguíveis, corrente e golpe próprio (pedido da Frente 1; o usuário marcou "Ajustar")

Feito **editando os quadros que já existiam** (sem gerar desenho novo). Script repetível: `tools/cenarios/distinguir_dupla.py`
(lê sempre de `assets/characters/<pasta>/_antigo/antes_1212/`, onde também está a ficha anterior).

- **Cores:** o de um chifre com casaco azul-petróleo e cabelo quase preto; o de dois chifres com casaco vinho e cabelo palha.
- **Corrente com lâminas:** desenhada em código (`src/stages/Corrente.js`), presa à manopla de cada quadro (`def.corrente.ancoras`).
  Com os dois vivos e perto (até 240 px, 70 de profundidade), liga um ao outro; sozinho, caído ou longe, fica pendurada. Só visual.
- **Golpe 2 do de dois chifres:** salto e pancada de cima (quadros de pulo, pouso e levantando), com o impacto aos 167 ms (início do golpe).
- **Conferido no jogo (estrada, onda 3):** corrente ligada e pendurada, salto completo, `simular(150)` venceu, console sem erros.
- **Não feito:** não passou por revisores de arte. O cabelo dos dois mantém o formato antigo (só mudou a cor); a referência pede o
  contrário (curto no de um chifre, longo no outro), o que exigiria redesenhar os quadros.

## 2026-12-12 — fundos contínuos com peças grandes nas divisas (ideia do usuário; em prévia, ainda fora do jogo)
Trechos diferentes lado a lado, com uma peça alta cobrindo cada divisa. Para a parte 2 da floresta à noite: 3 peças do PixelLab
(`create_image_pro`, 224×208, 30 gerações) em `efeitos cenarios/divisas_noite/` (`*_aparado.png` = sem as bordas retas).
Prévia: `efeitos cenarios/previa_divisas_noite_p2.png`. Falta: aprovação, revisor, montar a faixa de 2400 px e ligar no JSON.

## 2026-12-12 — caverna na parte 2 da floresta à noite (no jogo)
Passagem por dentro de uma caverna entre x≈530 e x≈1730 (ideia do usuário). Camadas `kit/caverna_{fundo,piso,entrada,saida}.png`,
montadas por `python tools/cenarios/montar_caverna.py` a partir de `efeitos cenarios/caverna_noite/` (7 imagens do PixelLab, 80 gerações).
Saíram do trecho: torre de vigia, torii, duas árvores, um tronco e um toco; arbustos quebráveis viraram jarro/caixote; decalques de grama evitam o trecho.
JSON anterior em `data/stages/_antigo/`. Testado: o robô passa as 3 ondas e chega à parte 3, sem erros. Revisor (2 rodadas): 8 em cinco itens e 7 na divisa grama/piso (tufo repetido), corrigido depois com 4 touceiras diferentes
(sem nova nota). Camadas extras: `caverna_frente_entrada/_saida` e `caverna_pedras` (primeiro plano). `Figurantes.js`: "tom" escurece o bando.
As peças de divisa (`efeitos cenarios/divisas_noite/`) ficaram fora do jogo.
2026-12-12: o usuário aprovou a caverna ("ficou como eu queria").

## 2026-12-12 — árvore oca na parte 3 da floresta à noite (no jogo)
Passagem pelo oco de uma árvore gigante entre x≈170 e x≈960; o chefe cai na clareira depois (onda 3 em gatilhoX 1350; cabana, pergaminho,
coruja e telhado do chefe 400 px à direita). Camadas `kit/arvore_{fundo,piso,entrada,saida,pedras}.png`, geradas por
`python tools/cenarios/montar_arvore.py` a partir de `efeitos cenarios/arvore_noite/` (6 imagens do PixelLab, 75 gerações).
JSON anterior em `data/stages/_antigo/floresta_konoha_noite_antes_arvore.json`. Testado: o robô passa a parte 3, sem erros.
Revisor, 1ª rodada: reprovado (topo espelhado, degrau nas camadas de frente, grama dentro do oco, veios na diagonal, halo dos cogumelos).

## 2026-12-12 — folhas dos inimigos da Floresta refeitas (pedido da Frente 1, em cima das marcas do usuário)
atirador_shuriken (andar, jutsu), sanguessuga, serpente_gigante, centopeia_gigante, serpente_colossal, aranha_gigante, tigre_selvagem.
Instaladas com `tools/cenarios/instalar_animacao.py`; folhas antigas em `assets/characters/<id>/_antigo/antes_1212/`.
Folhas mais largas que o parado (serpente 310, centopeia 276, sanguessuga/ataque2 128): a folga à direita compensa a origem.
Revisor, 1ª rodada: 11 de 17 abaixo de 8; refeitas. Falta para a Frente 4: em `data/golpes/`, usar a anim `ataque2` no golpe `ataque2`
e rever `animAtraso` de pancada/varredura da serpente colossal (pelo código, a tira é cortada antes do golpe; não testado).
2ª rodada (2026-12-12): árvore com 9, 8, 8, 8 e 7 (bocas) e 7 (cor); os defeitos apontados (emenda no topo da saída, filete ciano, janelas
marrons, mancha nos cogumelos) foram corrigidos depois, sem nova nota. Inimigos: 6 das 11 folhas refeitas passaram; as outras 5 (atirador andar,
serpente e centopeia andar, colossal andar, tigre ataque2) foram corrigidas depois, sem nova nota. Atirador anda em 6 quadros; serpente e
centopeia usam quadro largo (530 e 441) para a cabeça não saltar; o andar da colossal é uma onda feita em código sobre os quadros do PixelLab.

## 2026-12-12 — três pedidos da Frente 1 nos inimigos (revisão do usuário)
serpente_colossal: corpo cortado embaixo (já no desenho original) completado em código por `tools/cenarios/completar_base.py` (folhas 256×196,
origemY 1; originais em `_antigo/antes_base/`). serpente_gigante e centopeia_gigante: parado novo, baixo, com o mesmo encaixe do andar.
grama_armadilheiro: tira `jutsu` nova (8 quadros, mão no chão). 3 gerações. Testado no jogo sem erros; revisor em andamento.
Revisor: serpente e centopeia 9 e 9,5, armadilheiro 8,5; barriga da colossal 6,5 (bloco listrado), refeita depois (curva para dentro da volta).

## 2026-12-12 — tiras do guarda-chuva (pedido da Frente 1; o guarda-chuva aberto é efeito dela)
chuva_artilheiro: `lancar_cima` (8 quadros, saca, joga e faz selo) e `lancar_frente` (6). grama_elite: `guarda_chuva` (6, punho fixo em
x≈134, y≈49 no quadro 160×128). 3 gerações. Anims criadas no JSON; falta a Frente 1 apontar os golpes. Testadas no jogo, sem erros.
2ª nota: colossal 8, lancar_cima 8, guarda_chuva 9, lancar_frente 7 (tronco de costas em 2 quadros): refeito depois, sempre de lado.

## 2026-12-12 — esboço: ponte coberta na estrada, parte 2 (aguarda o usuário)
Rascunho desenhado por código em `efeitos cenarios/esboco_ponte_estrada/` (mesmo método da caverna e da árvore oca). O trecho depois da
ponte usa o fundo litorâneo da parte 3 como provisório. Nada mudou no jogo; 0 gerações.
Inimigos da Névoa (pedido da Frente 1): não serão feitos neste chat; prompts das referências salvos em `docs/prompts_gemini_personagens.md`.
Esboço 2 (usuário: as transições precisam ficar tampadas, senão a troca de imagem fica brusca): construção grande + árvore dos dois lados em cada
emenda, emenda do chão em diagonal com lajes e capim (`3_parte_v2.png`, `4_telas_nas_transicoes.png`). Peças emprestadas da Ponte e do Lago,
só para o rascunho. Aguarda o usuário.

## 2026-12-12 — ondas do lago_nevoa com os tipos novos (provisórios da Frente 4)
cacador_nevoa, kunoichi_nevoa e arpoador_nevoa (ainda com as tiras do ninja_nevoa) repartidos em 7 ondas; o total por onda não mudou.
Cópia anterior: `data/stages/_antigo/lago_nevoa_antes_tipos_nevoa.json`. Testado: todas as ondas nascem, sem erros no console.
A arte própria dos três não está sendo feita.

## 2026-12-12 — estrada parte 2: ponte coberta recusada; esboço do túnel na rocha (aguarda o usuário)
A ponte foi reprovada ("tá ruim"). Novo esboço: túnel escavado na rocha à beira-mar, com aberturas para o mar, em
`efeitos cenarios/esboco_tunel_estrada/` (bocas, parede e piso são as peças da caverna recoloridas para o dia; vistas tiradas das âncoras da
estrada). Nada no jogo; 0 gerações. Se aprovar, gerar rocha própria no PixelLab para não repetir o desenho da caverna.

## 2026-12-12 — túnel na rocha na estrada, parte 2 (no jogo; aprovado o esboço, "sim, pode gerar o túnel")
Camadas `kit/tunel_*.png`, montadas por `python tools/cenarios/montar_tunel.py` a partir de `efeitos cenarios/tunel_estrada/` (5 imagens do
PixelLab, 60 gerações). Cópia da fase anterior: `data/stages/_antigo/estrada_ondas_antes_tunel.json`. O usuário apontou bordas retas nos
paredões: recortados em blocos, com pedregulhos no pé e uma árvore na quina de cada lado. Robô atravessou a parte sem erros no console.
Revisor de composição em andamento.
Revisor de composição (1ª rodada): transições 6, coerência 7, chão 7, leitura 8. O usuário também reprovou a troca de fundo. Feito: morro que
sobe aos poucos antes de cada boca (`tunel_morro_e/_s`, +20 gerações, 80 no total; as árvores saíram), cores dos três fundos aproximadas,
pedras no pé da parede, teto sem espelho, piso com mistura mais larga. Robô atravessou a parte sem erros. Sem 2ª nota; aguarda o usuário.

## 2026-12-12 — capangas do Gatō e bandidos nas ondas (pedido da Frente 1, "1 sim" do usuário)
16 ondas em estrada_ondas, ponte_naruto, floresta_konoha_noite e campo_treinamento (total por onda igual). Cópias: `data/stages/_antigo/*_antes_capangas.json`.
Testado: todas nascem completas, sem erros; pé na linha e nada cortado. Ressalva: bandido_porrete e bandido_brutamontes têm corpo de ~125–135 px
(o padrão de adulto é ~100). Dificuldade não medida.

## 2026-12-12 — os 3 ninjas novos da Névoa saíram do lago_nevoa (cancelados, aviso da Frente 1)
Trocados por ninja_nevoa, capanga_gato e capanga_veterano; total por onda igual. 9 ondas testadas, sem erros. Cópia:
`data/stages/_antigo/lago_nevoa_antes_cancelar_tipos.json`. Os prompts deles em `docs/prompts_gemini_personagens.md` ficaram sem uso.

## 2026-12-12 — túnel aprovado e contagem das emendas de fundo
O usuário aprovou o túnel ("ficou bom"). Emendas visíveis do fundo principal: campo 7, floresta à noite 14 (10 do muro da parte 1),
estrada 6, lago 15, floresta da morte ~4, ponte 0. Passagens feitas: caverna, árvore oca, túnel.
Lago da Névoa, parte 2: esboço de gruta atrás de cachoeiras em `efeitos cenarios/esboco_gruta_lago/` (fora do jogo, 0 gerações; rocha do
túnel recolorida e as pinturas `lago_ancora_1..3`, que não estavam em uso). Aguarda o usuário.
Gruta aprovada pelo usuário ("Ficou bom") e ligada no jogo: `tools/cenarios/montar_gruta.py` (cópia do JSON em
`data/stages/_antigo/lago_nevoa_antes_gruta.json`), 0 gerações, rocha do túnel recolorida. Árvores e bichos saíram de dentro da gruta.
Robô (sem perder vida) atravessou a parte, sem erros; com a vida normal ele morreu na primeira tentativa (dificuldade não medida).
Emendas do Lago: 15 → 9 (partes 1 e 3 ainda repetem a mata).
Revisor de composição (1ª rodada, gruta): transições 7, estilo 8, chão 5,5, leitura 8. Consertado: franja contínua no pé da rocha (pedra
dentro da gruta), sem lascas sob as bocas, teto sem degrau, cachoeiras animadas (4 quadros, 10 fps), pássaro no tronco, emboscada nos juncos.
Conferido em capturas, sem erros; sem 2ª nota.
Lago, partes 1 e 3 (usuário: "nem toda junção precisa ser uma caverna"): `tools/cenarios/montar_lago_fundos.py` põe as pinturas
`lago_ancora_1..3` em sequência no lugar da faixa de 361 px; junções atrás de casa de pescador (`casa_b` da Ponte) e árvores grandes.
0 gerações. Cópia: `data/stages/_antigo/lago_nevoa_antes_fundos_p1p3.json`. Conferido em capturas, sem erros; sem revisor. Lago: 0 emendas.

## 2026-12-12 — Floresta de Konoha à noite sem fundo repetido
`tools/cenarios/montar_floresta.py`: parte 1 com muro único variado (`muro_longo`), portão da vila anoitecido, cabana e moitas; lua/horizonte
com rolagem 0,08 (não repete); alarme só nas lanternas visíveis. Partes 2 e 3 com as pinturas `floresta_ancora_1..3` (junções na caverna, na
árvore oca e atrás de árvores). 0 gerações. Cópia: `data/stages/_antigo/floresta_konoha_noite_antes_fundos.json`. Conferido em capturas, sem
erros; sem revisor.

## 2026-12-12 — Campo de Treinamento e Estrada sem fundo repetido; portão removido
`tools/cenarios/montar_campo_estrada.py`: Campo p2/p3 e Estrada p1/p3 com as pinturas `*_ancora_1..3` em sequência (costura irregular),
`rochedo.png` no Campo p2, Konoha ao longe com rolagem 0,08. O usuário reprovou o portão de Konoha ("não tem nada a ver"): saiu da Estrada p1
e da Floresta à noite p1; não usar em cenário. 0 gerações. Cópias: `data/stages/_antigo/{campo_treinamento_antes_fundos,estrada_ondas_antes_fundos_p1p3}.json`.
Conferido em capturas, sem erros; sem revisor. Só a Floresta da Morte ainda repete fundo.

## 2026-12-12 — usuário reprovou as transições com objeto só; 54 propostas em artefato
Artefato "Transições dos cenários": https://claude.ai/artifact/12dbn2Nyzdt4aopaunXhNL (18 transições × 3; coleção `escolhas` do db,
docs `t01`..`t18`). Fonte: `efeitos cenarios/propostas_transicoes/`. Imagens das propostas ainda não geradas. Ler as escolhas antes de fazer.

## 2026-12-12 (noite) — imagens das 54 propostas no artefato
Geradas no ChatGPT pelo Chrome do usuário (ele pediu; 18 imagens com 3 faixas, sem gasto no PixelLab). Originais `efeitos cenarios/tr_prop_01..18.png`,
prompts em `propostas_transicoes/prompts.js`, corte em `propostas_transicoes/cortar.py`. São conceitos: nada mudou no jogo. Aguardando as escolhas.

## 2026-12-12 — escolhas das transições recebidas (18/18) e esboço piloto da t15
Escolhas (A/B/C de t01 a t18): A B C A B C C B B A B A B B A C A A — em `efeitos cenarios/propostas_transicoes/escolhas.json`,
folha em `efeitos cenarios/_escolhas_transicoes.jpg`. Piloto fora do jogo: `efeitos cenarios/esboco_transicoes/t15_piloto.png`
(`piloto_t15.py`): recorte da própria pintura do conceito sobre o fundo real, com costura irregular, 0 gerações. Nada no jogo ainda;
aguarda o usuário aprovar o método antes de montar as 18.

## 2026-12-12 — as 18 transições escolhidas estão no jogo (usuário: "sim, aplicar as 18")
`python tools/cenarios/montar_transicoes.py` (0 gerações): usa o miolo da própria pintura da proposta (`efeitos cenarios/tr_prop_NN.png`),
iguala a cor do céu nas bordas, costura irregular; uma camada `assets/stages/<fase>/kit/transicoes_pN.png` por parte (10 partes).
Cópias de antes em `data/stages/_antigo/<fase>_antes_transicoes.json` (o script sempre parte delas: **rodar um montador antigo por cima
desfaz isto**). Saíram os enfeites cobertos (casa, árvores, rochedo, cachoeira, carroças...); interativos ficaram. Mudaram de lugar:
telhado de chegada de Mizuki (1456,52) e Zabuza (1160,92), pergaminho (x1530, escala 1.2), esconderijos do guizo (1330 e 2000),
peixes do campo p3, lanternas do alarme. Prévias: `python tools/cenarios/previa_transicoes.py`. Testado no jogo: capturas das 18,
chegada dos 2 chefes, robô 25 s em cada parte, sem erro (nenhuma parte foi jogada até o fim).
Revisão de composição (1 juiz, 1ª rodada): emendas 6, apoio 9, sobreposição 6. Os 8 pontos foram ajustados (vão t05/t06 fechado,
deck e guindaste da t03 inteiros, casa da t01 sem corte, penhasco/pedras sem transparência, borda do templo t17 em degradê,
pergaminho 0.7 ao lado da barraca, galho de frente fora do dojo, alvo em x=905) e conferidos por mim em capturas; sem 2ª rodada de juiz.

## 2026-12-12 — usuário reprovou o resultado no jogo: "não ficou igual ao proposto, não está harmônico com o fundo"
Causa: `montar_transicoes.py` só aproveitou o miolo de cada pintura, sobre o fundo e o chão antigos, e ainda puxou as cores.
Piloto do outro caminho (fora do jogo, 0 gerações): `efeitos cenarios/esboco_transicoes/piloto_estrada_p1.png` (`piloto_inteiro.py`):
pinturas t15 A e t16 C inteiras (fundo, peça e chão do próprio desenho). Aguarda o usuário. O jogo segue com a versão reprovada.
Usuário circulou a emenda do piloto (entre o cavalo e os caixotes). Refeita em `piloto_inteiro.py`: as pinturas se encontram só em
campo aberto (morro, capim, cerca), com a cerca alinhada (-8 px) e o céu em degradê. Regra para as outras partes: emenda entre
pinturas inteiras nunca passa por construção; cortar as laterais, não a peça. Aguarda o usuário.

## 2026-12-13 — junção repintada no GPT (funciona)
Método: recortar a janela 540×360 (3:2) em volta da emenda entre as duas pinturas, pôr um retângulo magenta no miolo (210 px),
ampliar para 1536×1024 e pedir ao ChatGPT para pintar SÓ o magenta ligando os dois lados; encaixar de volta com degradê
(`efeitos cenarios/esboco_transicoes/piloto_gpt.py`; desvio de posição 0,0 px). Arquivos: `gpt_ponte_entrada.png`, `gpt_ponte_saida.png`,
resultado `piloto_estrada_p1_gpt.png` (fora do jogo). Usuário liberou o Chrome para este teste. Aguarda o ok para as outras partes.

## 2026-12-13 — pinturas inteiras no jogo (9 trechos + Estrada 1)
- O usuário recusou o recorte colado sobre o cenário antigo; agora cada parte é UMA pintura (fundo + estrutura + chão): `assets/stages/<fase>/kit/pintura_pN.png`.
- Junções pintadas pelo ChatGPT (Chrome do usuário): `efeitos cenarios/juncoes/*_entrada.png` → `*_saida.png`; piso do cais (lago p1) também (`lago1_chao_*`).
- Gerar de novo: `python tools/cenarios/montar_pinturas.py montar` (parte sempre de `data/stages/_antigo/<fase>_antes_transicoes.json`; rodar montar_* antigos desfaz).
- Piso da caverna (floresta p2) e da árvore oca (p3) com pontas esmaecidas (`*_suave.png`). Árvores que respondem a golpe (floresta p1) agora são as pintadas.
- Testado: capturas das 9 partes novas regeradas, chegada de Mizuki e Zabuza, robô 40 s por parte, sem erro no console. Nenhuma parte foi jogada até o fim.
- Não mudaram: lago p2, campo p1 e estrada p2 (não tinham proposta) seguem com o desenho antigo.

## 2026-12-13 — protótipo "estilo NTSD" (para o usuário avaliar; não substitui nada)
- `?fase=proto_ntsd&personagem=naruto` — fundo repetido com parallax 0,6, chão repetido, 6 peças reaproveitadas e bandeira animada; ondas do Campo parte 1.
- Gerar: `python tools/cenarios/montar_proto_ntsd.py` (originais em `efeitos cenarios/proto_ntsd/`). Fora do index.json; `StageScene.preload` carrega fases `proto_*` pela URL.
- v2 do protótipo (o usuário achou a v1 pouco parecida com o NTSD): composição da Floresta da Morte (pilares e paredões repetidos, degrau, chão em fileiras, Iruka animado ao fundo), texturas próprias (`proto_texturas.png`). v1 em `assets/stages/proto_ntsd/_antigo/`.
- v3 (usuário viu linhas no chão e pediu desenho melhor): chão é uma superfície contínua (`proto_solo.png`), rochas desenhadas em dois planos (`proto_rochas.png`), sem degrau nem fileiras. v2 em `assets/stages/proto_ntsd/_antigo/`.
- v4 (pedido do usuário: "a parte 1 do treinamento nesse estilo"): `?fase=proto_ntsd` = prévia do Campo parte 1 — montanha dos Hokages com parallax, galpão de armas, três troncos, pedra memorial, chão contínuo, bandeiras e Iruka animados, com ondas/objetos/itens reais. Gerar: `python tools/cenarios/montar_proto_p1.py`. Estudo dos 23 mapas do NTSD: um marco forte por mapa, poucas camadas, chão de cor contrastante, animações pequenas. Aguardando o usuário; Campo real inalterado.
- v5: missão inteira no estilo NTSD (p1–p3) em `?fase=proto_ntsd` (`tools/cenarios/montar_proto_fase.py`); robô terminou em 3 min 25 s. Página de avaliação: https://claude.ai/artifact/DarcaRZqn9hHrJ9Z5zkcZs (coleção `avaliacao`). Campo real inalterado.

## 2026-12-13 — Estilo NTSD em tamanho 5x (aprovado pelo usuário: "adorei... aplicar para todos")
- FEITAS (4 de 10): campo_treinamento (32.000 px), floresta_konoha_noite (31.000), estrada_ondas (31.000), lago_nevoa (30.000). Ondas 3x (30 por missão), tempoPar 3x, caixas/itens na mesma densidade; recompensa em Ryō NÃO mudou (ver com a Frente 3).
- Montar: `python tools/cenarios/montar_ntsd.py <id>` (base em `tools/cenarios/ntsd_base.py`); arte em `efeitos cenarios/ntsd/` e `proto_ntsd/`. Sempre parte de `data/stages/_antigo/<id>_antes_ntsd.json` (para voltar: copiar esse arquivo sobre o JSON).
- Robô (invencível) terminou as 4 sem travar e sem erro: Campo ~16 min, Floresta 18, Lago 20, Estrada 20.
- StageScene: inimigo parado (boneco) empurrado para fora da tela travada volta para dentro (antes prendia a onda).
- FALTAM: ponte_naruto (já tem 11.900 px; 5x daria ~1 h), floresta_da_morte, arena_torre, arena_chunin, telhados_konoha, floresta_gaara (as 4 últimas sem arte).

## 2026-12-13 — 5x reprovado ("muito grandes e com muita repetição"); refeito em 2x
- Vale agora (Campo, Floresta, Estrada, Lago): 2x o comprimento original (12.000 a 12.800 px), 15 ondas, um marco por tela, vegetação rala e com tamanho variado, chão sem ladrilho, céu que quase não anda. Os números da seção 5x acima NÃO valem mais.
- Robô (invencível) terminou as quatro sem travar nem erro: Campo ~8 min, Floresta ~8,5, Lago ~9, Estrada ~10.
- Parte sem "decalques" próprios herda os do mapa antigo (manchas verdes no chão novo): o montador agora zera em todas.
- A versão 5x ficou guardada: `assets/stages/<id>/_antigo/ntsd_5x/`, `data/stages/_antigo/<id>_ntsd_5x.json`, `tools/cenarios/*_5x.py.txt`.

## 2026-12-13 — Página de avaliação das 10 fases
- https://claude.ai/artifact/EedZS95THfWyLCiiu6Yqym (privada). Fita de telas por parte, sem lutadores e sem HUD; botões Boa / Ajustar e anotação.
- Respostas em `avaliacao_fases`, um documento por fase (f01 a f10, ordem de data/stages/index.json). Ler antes de corrigir. Arquivos em `efeitos cenarios/artefato_fases/`.
- Situação mostrada: 1 a 4 no estilo novo; 5 e 6 no antigo; 7 a 10 rascunho sem arte.

## 2026-12-13 — Revisão "cara de IA" (fases 1 a 6), dois revisores, uma rodada
- Fundo (1-4): véu da cor do céu e filtro no distante, copas irregulares e espelhadas (rolagem .45), marco distante menor, atrás (.3) e só no começo ou no fim da parte; tufo carimbado removido; chão fundido sem confete; beira em montes com contorno e tufos.
- Colocação (1-4): marcos em grupos de 2 (`grupos` no montador), árvore atrás, peça pequena no anfitrião (ANFITRIOES), caixas/barris em duplas e trios junto aos grupos; casas maiores.
- Ponte e floresta fechada: `tools/cenarios/revisao_fases_antigas.py` (chão pintado no lugar do provisório com riscos, peças redistribuídas, menos decalques). Parte sempre de `_antigo/<id>_antes_revisao.json`.
- `StageScene.limitar()`: qualquer inimigo fora da tela travada por 6 s volta para dentro. `Perigos.js`: selo com anel no lugar da elipse chapada.
- Robô terminou as seis sem erro. Ondas de chefe na floresta fechada chegam a 5 min no robô (ondas não mudaram).
- NÃO feito: paleta única nas peças do meio, horizonte novo na ponte (precisa de arte), variantes da cerca da floresta. Sem segunda rodada de revisores. Versões anteriores em `assets/stages/<id>/_antigo/ntsd_2x_antes_revisao/`.

## 2026-12-13 — Construções suavizadas (teste só no Campo)
- `ntsd_base.suavizar()` (menos grão, 40 cores, contorno escuro) ligado por `'suave': True` no CAMPO. Anterior em `assets/stages/campo_treinamento/_antigo/ntsd_antes_suavizar/`.
- Comparação: `efeitos cenarios/ntsd/_campo_antes_depois.png`. A diferença é discreta; aguardando o usuário antes de aplicar nas outras ou reforçar.

## 2026-12-13 — Construção cortada no Campo
- A folha `campo_B.png` veio com a ala esquerda da primeira construção cortada reta. `tools/cenarios/fechar_ala.py` gera `campo_B_fechada.png` (pilar de canto e telhado inclinado); o montador usa a fechada.
- Varredura das demais peças: nenhuma outra com o mesmo corte. Página de avaliação atualizada no Campo.
- Regra: olhar as bordas de cada peça nova antes de ligar (procurar trecho reto longo encostado na borda do recorte).

## 2026-12-13 — Árvores na frente da primeira construção do Campo (pedido do usuário)
- `'frente'` na configuração do montador: {construção: [(peça, posição 0-1 na largura, escala)]} desenha árvores por cima da construção. Usado na academia (duas à esquerda, pinheirinhos à direita), porta livre.

## 2026-12-13 — Passagens de volta nos mapas novos (pedido do usuário)
- Caverna (Floresta P2), árvore oca (Floresta P3), túnel (Estrada P2) e gruta (Lago P2), reaproveitando a arte anterior: `ntsd_base.passagem()` + `'passagens'` na configuração do montador. As construções não são postas atrás delas.
- A vista distante agora fica presa às aberturas da parede (antes andava mais devagar, sobre a paisagem antiga). Piso de dentro dissolve nas pontas.
- Robô terminou Floresta, Estrada e Lago sem erro. JSON anterior em `data/stages/_antigo/<id>_antes_passagens.json`.

## 2026-12-13 — Piloto de acontecimentos no Campo (pedido do usuário)
- `Eventos.js`: tipos novos `disparada` (animais cruzam a faixa, com aviso) e `perseguicao` (câmera anda sozinha, pedra rola atrás, tocos no caminho). `StageScene.atualizarCamera` pergunta `eventos.moverCamera`.
- Campo: javalis nas partes 1 e 3; parte 2 ganhou 1700 px no fim (`'extra'`) para a perseguição depois da última onda. Arte nova (ChatGPT): `assets/stages/campo_treinamento/eventos/javali.png` e `pedra_rolante.png`.
- Montador: `'novos_eventos'` e `'ajustes'` por parte. Floresta: lanterna da torre no lugar; silhuetas em y 168 atrás das construções (não vistas em captura).
- Robô terminou o Campo (465 s), sem erro, com os dois eventos. Cópias anteriores em `_antigo/`.
- A página das fases ainda não mostra o trecho novo da parte 2 do Campo.
- Sons: só o menu tem música e cliques (`assets/ui/`); nenhuma fase tem `musica` e `somEfeito` nunca é chamado.

## 2026-12-13 — Sons (pedido do usuário)
- 39 sons CC0 em `assets/audio/efeitos` (golpes, técnicas por elemento, gritos masculinos, eventos) e música de batalha no Campo. Créditos em `assets/audio/CREDITOS.md`.
- Ligações: `efeitos.js` (todo efeito visual), `Lutador.js` (grito e arremesso ao começar o golpe, gemido ao apanhar), `Eventos.js` (javalis e pedra). Cópias anteriores em `tools/cenarios/_antigo/antes_sons/`.
- Robô terminou o Campo sem erro com os sons disparando. Ninguém ouviu ainda: volumes e escolhas a ajustar de ouvido.
- Falta: voz feminina, música das outras fases.
- O usuário pediu áudio tirado de jogos; não foi usado (gravações e vozes de terceiros). Os arquivos têm nome fixo e podem ser trocados.
- Jutsus: som de concentração no começo, por elemento (`carga_*`, feitos por `tools/cenarios/preparar_sons_carga.py`; regra em `elementos` do `sons.json`; `somJutsu` em `src/core/Sons.js`, chamado em `Lutador.usarGolpe`). Não foi procurado repositório de áudio extraído de jogos (pedido do usuário, recusado).

## 2026-12-14 — Plano das fases
- 18 fases definidas com o usuário e a regra de transformação dos chefes da saga 4: ver `docs/PLANO_FASES.md`.
