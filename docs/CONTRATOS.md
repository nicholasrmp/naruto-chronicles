# Contratos entre as frentes

Mudou um formato daqui? Edite este arquivo no mesmo trabalho, com data, e avise no chat das outras frentes.

## 1. Personagem — `data/characters/<id>.json` (Frente 1; dados de golpe dos jogáveis em `data/golpes/`, ver 1.1)

```jsonc
{
  "id": "naruto",                 // = nome do arquivo
  "herda": "genin",               // opcional: data/characters/_modelos/<herda>.json é mesclado por baixo
  "nome": "Naruto Uzumaki", "nomeCurto": "Naruto",
  "cor": "#ff8c1a",               // cor do placeholder e da interface
  "descricao": "texto curto da seleção",
  "retrato": "assets/characters/naruto/retrato.png",      // opcional (HUD e seleção)
  "atributos": { "vida": 1050, "ataque": 95, "defesa": 20, "velocidade": 100, "chakra": 130, "regenChakra": 4, "pulo": 420 },
  "desenho": { "escala": 1, "origemX": 0.5, "origemY": 1, "olhaEsquerda": false },
  "folhas": {                      // cada folha vira a textura "<id>:<nome>"
    "parado": { "imagem": "assets/characters/naruto/parado.png", "larguraQuadro": 128, "alturaQuadro": 128 }
  },
  "animacoes": {                   // cada animação vira "<id>:<nome>"; os nomes são os estados do Lutador
    "parado": { "folha": "parado", "quadros": [0,1,2,3], "fps": 8, "repetir": true }
  },
  "golpes": {                      // tempos em quadros de 60 Hz; caixa relativa ao lutador olhando para a direita
    "ataque1": { "nome": "Soco", "anim": "ataque1", "inicio": 5, "ativo": 4, "recuperacao": 10, "dano": 28,
                 "empurrao": 4, "derruba": false, "quebraDefesa": false, "custoChakra": 0, "ganhoChakra": 2,
                 "tremor": 0.006, "avanco": 0, "atordoamento": 18,
                 "caixa": { "x": 8, "largura": 30, "profundidade": 14, "alturaMax": 60 },
                 "proximo": "ataque2" }
  },
  "ia": { "tipo": "agressivo", "reacao": 450, "distancia": 34, "chanceJutsu": 0.1, "chanceDefesa": 0.1 }  // usado quando é inimigo
}
```
Golpes que o código chama: `ataque1` (→ `proximo`), `corrida`, `aereo`, `jutsu`, `especial`.
Estados/animações: `parado, andar, correr, pulo, defesa, dano, caido, levantando, ko` + o `anim` de cada golpe.
Sem folha carregada o lutador vira um retângulo na `cor` (o jogo nunca quebra por falta de arte).

**Acréscimos de 2026-12-02 (Frente 1, combate; todos opcionais e compatíveis):**
- Golpe `pausa`: quadros de pausa de impacto (hit-stop) em atacante e alvo. Padrão: 4 normal, 6 se `derruba`, 7 se gasta chakra; 2 se foi defendido.
- Golpe `projetil`: `{ forma: "bola"|"shuriken"|"kunai", velocidade (px/s), alcance (px), quantidade, espalhamento (graus no plano x/y, leque), altura (z de saída), raio, profundidade, alturaMax, sprite (chave de textura, opcional), anim, cor, atravessa, acertosPorAlvo (padrão 1, por disparo), saidaX }`. Dispara no início do quadro ativo; `dano/derruba/empurrao/quebraDefesa/pausa/tremor` vêm do golpe; golpe com `projetil` ignora a `caixa`. Quem atualiza os projéteis é o Lutador dono (`this.projeteis`).
- Golpe `explode`: `{ raio, dano, empurrao?, pausa? }` — dano em área (derruba, quebra defesa) ao acertar ou ao fim do alcance do projétil.
- Golpe `brilho`: `{ cor, raio, x, y }` — esfera de luz provisória na mão durante o golpe (Rasengan).
- Golpe `sequencia` (e as demais `sequencia_*`, agora ligadas: ver 2026-12-03): chamado por Defesa -> Frente -> Ataque (até 25 quadros entre cada; "Frente" é para onde o lutador olha). Mapa em `SEQUENCIAS` (`src/combat/ControleJogador.js`).
- `ia.chanceKawarimi` (0..1, padrão 0): chance de um inimigo/chefe se substituir ao ser atingido. Jogador: Defesa apertada até 6 quadros antes do golpe, custo 15 de chakra, recarga 60 quadros; ajustável por `kawarimi: { custo, janela, recarga, invencivel }` na raiz do personagem. Emite `fase:dica` "Kawarimi!". Gancho de arte: textura de folha `fx:fumaca` (em `data/fx/assets.json`) substitui a fumaça provisória.
- `Lutador.receberGolpe` devolve `'kawarimi'` (truthy) quando o alvo se substituiu.
- Animação opcional `parado_ferido`: idle de vida baixa; substitui `parado` quando a vida ≤ `desgaste.ferido` (padrão 30%).
- Raiz do personagem, opcional: `"desgaste": { "niveis": [0.6, 0.3], "ferido": 0.3, "ativo": true }`. Com a vida ≤ 60% o sprite passa
  a uma cópia suja das folhas, e com ≤ 30% a uma cópia machucada (mais sujeira, rasgos e sangue), feitas em código por
  `src/combat/Desgaste.js` (texturas `<id>:<folha>#d1|#d2`, animações `<id>:<anim>#d1|#d2`). A cura (ramen etc.) volta o visual
  sozinha: o Lutador confere a vida a cada quadro. Prévia fora do jogo: `tools/personagens/previa_desgaste.py`.
- Golpe `clones`: `{ quantidade, velocidade, duracao (quadros), anim, afastamento, intervalo, saidaX, alcance, profundidade }` —
  clones das sombras (`src/combat/Clones.js`): nascem em fumaça ao lado do dono, em profundidades diferentes, correm à frente tocando
  `anim` do dono e acertam uma vez cada alvo com o dano/derruba/pausa do golpe. O corpo do dono não acerta nesse golpe.
  `clones.modo: "cerco"` (+ `acertoEm`, `distancia`, `alcanceBusca`, `golpe: {…}`): os clones surgem no começo do golpe dos dois
  lados do inimigo mais próximo à frente, tocam `anim` uma vez e acertam no quadro `acertoEm` com `golpe` por cima do golpe do dono
  (ex.: atordoar sem derrubar); o corpo do dono acerta normalmente no `inicio` (Combo Uzumaki).
- Golpe `brilho` ganhou `tipo: "rasengan"` (esfera com núcleo e anéis girando, cresce até o `inicio`) e `pontos: [[x, y], …]`
  (posição da mão em cada quadro da animação, olhando para a direita, y acima dos pés). Folhas podem ter `larguraQuadro` maior que 160
  (ex.: 192 no Rasengan); o corpo continua no centro, então `desenho.origemX: 0.5` serve para todas.
- Animação, opcional: `"segurar": { "<índice>": ms }` — mantém aquele desenho na tela por mais tempo (em vez de repetir quadros
  iguais na tira). Aplicado pelo combate (`aplicarSegurar` em `src/combat/Desgaste.js`) depois que o BootScene cria as animações.
  Folhas podem ter `alturaQuadro` maior que 128 (ex.: 160 no especial) com os pés na mesma proporção (y = altura × 124/128).
- **Controle na luta** (`src/combat/ControleJogador.js`, 2026-12-02): teclado e gamepad valem juntos, lido direto de
  `navigator.getGamepads()` (mapeamento "standard"). Mapa: A/✕ (0) ataque · B/○ (1) pulo · X/□ (2) jutsu · Y/△ (3) especial ·
  LB/RB/LT (4–6) segurado = defesa · RT (7) = chakra (desde o Lote 1 do P1, 2026-12-04) · direcional (12–15) ou analógico esquerdo (zona morta 0,5) = mover · toque duplo = correr ·
  sequência Defesa→Frente→Ataque igual ao teclado. START (9) não é lido (é da pausa no Hud). P1 = 1º controle conectado, P2 = 2º.
  O que já estava apertado quando a luta começa só vale depois de solto. Mapa exportado em `BOTOES_CONTROLE`.
- **[SUBSTITUÍDO em 2026-12-04 — ver §1.2: carga pela tecla O; Pulo na carga e I→K→J saíram; forma k1 é I+O, baixo, baixo]** **Carregar chakra** (histórico): Defesa → Pulo → Ataque (controle: RB → B → A)
  **liga**; continua sozinho; **Ataque ou Defesa desligam**; também para com o chakra cheio, ao levar golpe (dano ×1,25) ou no KO.
  Estado/animação `carregar` (não repete: desenho de entrada e depois o selo segurado). Efeito em código: anel azul de farpas que
  se fecha no corpo, um pulso a cada 16 quadros. **Pulo durante a carga = chakra da Kyuubi**, só para quem declara
  `"carga": { "kyuubi": { "chakra": 0.8, "vida": 0.06 } }` (ganha 80% do chakra máximo na hora, paga 6% da vida máxima; labaredas
  vermelhas). **Transformação secreta (2026-12-03):** `"transformacoes": { "k1": { "nome", "desbloqueio": "<id no Save>",
  "vidaMaxima": 0.3, "duracao": 15, "prefixo": "k1_", "atributos": { "ataque": 1.4, "velocidade": 1.2, "defesa": 0 },
  "armadura": 40, "regen": 4, "cor": "#ff3a1a", "chakraCheio": true, "invencivelEntrada": 30 } }`: com vida ≤ `vidaMaxima` e a forma
  liberada (`Save.liberados` contém `desbloqueio`, ou `?liberar=tudo`), o Pulo da carga liga a forma em vez do chakra da Kyuubi:
  atributos multiplicados (o `Lutador.def` vira uma cópia; o original fica em `defBase`), golpe que não derruba com dano ≤ `armadura`
  não interrompe, `regen` vida/s, e cada animação tenta antes `<prefixo><nome>` (ex.: `k1_parado`); sem a tira, usa a normal
  avermelhada com brilho e bolhas (provisório). Libera por desafio com `"recompensa": { "transformacao": "<id>", "texto": "..." }`
  (Desbloqueios.js chama `Save.liberar`; Resultados e Desafios mostram o texto / "FORMA SECRETA").
  **Cauda desenhada à parte (2026-12-03):** `transformacoes.<id>.cauda = { "folha": "k1_cauda", "pivo": [x, y], "tamanho": 120, "fps": 10,
  "ancoras": { "<folha da tira>": [[x, y] por quadro] } }`: as tiras da forma vêm SEM cauda e o Lutador desenha a folha da cauda
  (laço que ondula sempre com a mesma forma) atrás do corpo, com o pivô na âncora do quadro atual (espelha com o corpo).
  Âncoras medidas por `tools/personagens/aplicar_cauda_k1.py`. As folhas da forma podem ter `larguraQuadro` 160 ou 192 (origem no centro do pé).
  A forma pode trazer **`"golpes"`** por cima dos normais: `null` tira o golpe (a sequência some), `{ "base": "<golpe>", ... }` copia um golpe normal
  e troca só o que vier (campo `null` é apagado, ex.: `"ajudante": null`). Campos de golpe novos (valem em qualquer ninja): `"acertos": N` +
  `"intervaloAcerto": q` (o mesmo alvo leva N acertos; só o último derruba; `empurraoParcial`), `"puxar": px` (o alvo acertado vem para `px` à frente),
  `"bracoChakra": { "alcance", "altura", "ombro" }` (braço de chakra desenhado em código esticando na parte ativa, provisório até a tira). `"carga": { "taxa": 45, "multDano": 1.25 }` ajusta a velocidade e a vulnerabilidade. Pulo logo depois de Defesa
  (até 25 quadros) não pula: é parte de um comando. `SEQUENCIAS` aceita `acao` no lugar de `golpe`.
- **Recuperação no ar** (todos, como o "Quick Recovery" do NTSD; 2026-12-02): **Pulo durante a queda** (derrubado, ainda no ar, a
  partir do 3º quadro, com vida) → estado/animação `recuperar` (cambalhota, impulso para cima, invencível por 32 quadros) e, ao tocar
  o chão, estado/animação `pouso` (agachado, 8 quadros) → `parado`. Uma tentativa por queda; golpe mortal não recupera.
  Inimigos/chefes: `ia.chanceRecuperar` (0..1, padrão 0). Ajuste por `"recuperacao": { minQuadros, alturaMin, impulso, invencivel }`.
  Riscos de velocidade em código. Emite `fase:dica` "Recuperou!". Estados novos do Lutador: `carregar`, `recuperar`, `pouso`.
- `src/combat/efeitos.js` (respeita as Opções do jogador, §7): `tremer(scene, ms, intensidade)` (nada com `tremorTela` false; metade com
  `reduzirMovimento`), `pausaAjustada(n)` (máx. 3 quadros com `reduzirMovimento`; já usada pelo Lutador), `somEfeito(scene, chave, vol)`
  (multiplica por `volumeEfeitos`). Qualquer frente pode importar.

**Acréscimos de 2026-12-03 (mecânicas NTSD; Frente 1, todos opcionais e compatíveis):**
- **Fallback de animação** (`FALLBACK_ANIM`, exportada de `src/combat/Lutador.js`): se `<id>:<nome>` não existe, toca o substituto (encadeia até 3 saltos; sem nada, mantém a animação atual).
  `defesa_quebrada→dano, pulo_longo→pulo, frear→parado, dano_costas→dano, caido_frente→caido, levantando_frente→levantando, ko_frente→ko, tonto→dano, agarrar→parado, agarrar_golpe→ataque1, arremessar→ataque3, agarrado→dano, pegar→pouso, carregar_item→andar, arremessar_item→ataque2, ataque_arma→ataque1, gancho→ataque3, cansado→pouso, shunshin→correr, vitoria→parado, invocar→jutsu`.
  **Estados/animações novos** (a arte pode chegar aos poucos; o nome da tira é o mesmo do estado): `defesa_quebrada`, `pulo_longo`, `frear`, `dano_costas`, `caido_frente`, `levantando_frente`, `ko_frente`,
  `agarrar` (quem segura), `agarrado` (quem é segurado), `agarrar_golpe`, `arremessar`, `pegar`, `carregar_item`, `arremessar_item`, `ataque_arma`, `cansado`, `shunshin`, `vitoria`, `gancho` (clone subterrâneo). `tonto` é aceito como estado agarrável mas nada o produz ainda.
- **Defesa quebrada:** `atributos.guarda` (padrão 100), regenera 30/s fora da defesa. Cada golpe defendido desconta `golpe.dano` (bruto). Guarda ≤ 0 OU golpe com `quebraDefesa` em quem defende → dano inteiro e estado `defesa_quebrada`
  (34 quadros, vulnerável, sem ações; se o golpe derruba, cai normalmente); a guarda volta cheia.
- **Pulo longo:** Pulo em `correr` → `pulo.longo` (vz = 0,85 do pulo, mantém a velocidade da corrida no ar, mesmo sem direção, também durante o `aereo`). **Frear:** soltar a direção em `correr` → `frear` (10 quadros deslizando; ataque/pulo/defesa/mover cancelam).
  **Pouso:** depois de pulo normal/aéreo `pouso` por 4 quadros (6 no pulo longo; 8 na recuperação, como antes).
- **Golpe pelas costas** (atacante atrás de quem olha, sem defender): não vira para o atacante; dano leve usa `dano_costas`; se derruba, `deBrucos`: `caido_frente`, desliza para onde olha, `levantando_frente`, `ko_frente`. Campo novo de golpe `lanca` (velocidade vertical da derrubada, padrão 260).
- **Agarrar:** andar para a frente encostado (|dx| < 24, |dy| < 10) em inimigo em `dano`/`tonto`/`defesa_quebrada` → `agarrar` (o alvo fica `agarrado`, preso à frente). Ataque = `agarrar_golpe` (dano 22, até 3; o 3º solta derrubando); direção NOVA (apertada depois de agarrar) + Ataque, ou Pulo = `arremessar`
  (vítima voa vx≈260 em arco, derruba quem estiver no caminho com dano 40 e leva 50 ao cair). Solta sozinho em 90 quadros ou se quem segura levar golpe. Não agarra: `chefe`/`def.chefe`/`ia.imuneAgarrar`. Os golpes `agarrar_golpe` e `arremessar` podem ser redefinidos em `golpes`.
  Hoje só jogadores agarram; `ia.agarra: true` liga o gatilho automático para um inimigo (a IA ainda não decide agarrar: `Lutador.agarrar(alvo)` é genérico).
- **Itens** (`src/combat/Itens.js`). **Contrato para a Frente 2:** a cena pode ter `scene.itens` (array, opcional; sem ele nada muda) com objetos `ItemChao`: `ItemChao.criar(scene, { tipo: 'leve'|'pesado'|'arma', id, x, y, dano?, usos?, forma? })`
  (cria, desenha provisório em código ou com a textura `item:<id>` — pés no centro da borda de baixo — e já coloca em `scene.itens`). Quem tem a mão livre (parado/andando, |dx| < 20, |dy| < 10) pega com Ataque (`pegar`, 10 quadros).
  `leve` (shuriken, kunai solta, pedra; `forma` do projétil: kunai/pedra/shuriken): Ataque = `arremessar_item` (vira Projetil, dano padrão 30). `pesado` (caixote, pedra grande): anda a 55%, não corre/pula/defende, anim `carregar_item`; Ataque = arremessa em arco (dano 70, derruba, quebra ao acertar/cair).
  `arma` (kunai na mão): `ataque1` vira `ataque_arma` (dano +40%, alcance +8) por `usos` golpes (padrão 6). Levar golpe solta o item no chão; item gasto/arremessado é destruído e sai de `scene.itens` sozinho. Só jogadores pegam. Itens ainda sem arte própria aparecem como desenho de código.
- **Shunshin** (Defesa apertada em `correr`): teleporte de 80 px à frente (dentro da câmera e de `chao.xMin/xMax`), invencível 10 quadros, 2–3 silhuetas de rastro, custa 10 de chakra, recarga 30 quadros. **Cansado:** jogador tentando jutsu/especial/sequência sem chakra → dica "Sem chakra!" + estado `cansado` (16 quadros).
- **Fogo:** golpe com `"efeito": "fogo"` faz o alvo piscar vermelho/laranja por 30 quadros (tint no sprite; cor da caixa sem sprite). Posto na Bola de Fogo do Sasuke. **Vitória:** com `fase:fim` e `vitoria`, jogadores vivos e no chão tocam `vitoria` (uma vez; o estado segura a pose).
- **Kawarimi pelo Pulo:** Pulo nos 6 primeiros quadros de `dano` troca de lugar e sai do dano (mesmo custo e recarga; o dano daquele golpe já foi levado).
- **Sequências** (`SEQUENCIAS` em `ControleJogador.js`; só disparam se o personagem tem o golpe no JSON; passos direcionais valem também segurados): D→Frente→A = `sequencia`; D→Frente→Pulo = `sequencia_pulo`; D→Baixo→A = `sequencia_baixo`; D→Baixo→Pulo = `sequencia_baixo_pulo`;
  D→Cima→A = `sequencia_cima`; D→Cima→Pulo = `sequencia_cima_pulo`; D→Pulo→A = carregar chakra. Sequência terminada em Pulo que casa não pula. **Ataque+Pulo juntos** (até 3 quadros, em qualquer ordem) no chão = golpe `especial` (desfaz o pulo/1º soco se ainda dá; só se há chakra).
  Naruto: `sequencia` = Shuriken Fūma, `sequencia_pulo` = Rasengan, `sequencia_baixo` = Clone Subterrâneo, `sequencia_baixo_pulo` = cópia do `jutsu` (Clone das Sombras; se mudar um, mude o outro). Sasuke/Sakura/Iruka ficam só com `sequencia`.
- Projétil: formas novas `fuuma` (shuriken grande de 4 pontas, raio 16, gira; use `atravessa: true`) e `pedra`. Clones: `clones.embaixo: true` (com `modo: "cerco"`, `quantidade: 1`) faz o clone nascer NA posição do alvo; o golpe do clone pode ter `lanca` (lança para cima).

**Acréscimos de 2026-12-03 (noite) — folhas de efeito e vitória (Frente 1):**
- **Folhas de efeito** (`assets/fx/<chave>.png`, uma folha por efeito, vindas do ChatGPT pelo usuário; prompts em `docs/prompts_chatgpt_efeitos.md`).
  Entram com `python tools/fx/importar_efeito.py <imagem> <chave> --quadros N --tamanho LxA [--grade CxL] [--ancora centro|base] [--fps 12] [--laco]`,
  que recorta o fundo, monta a tira e registra em `data/fx/assets.json` → `folhas["fx:<chave>"] = { imagem, larguraQuadro, alturaQuadro, quadros, fps, laco, ancora }`
  (os 4 últimos campos são lidos só pelo combate; o BootScene ignora). **Enquanto a folha não existe vale o desenho provisório em código** — nada quebra.
  Ajudantes em `src/combat/efeitos.js` (qualquer frente pode importar): `temFx(scene, 'fx:impacto')`, `tocarFx(scene, chave, x, y, { depth, flipX, escala, ancora, laco, fps })`
  (devolve o sprite ou `null` se a folha não existe; some sozinho quando não é laço), `animFx`, `infoFx`.
- Chaves que o combate já procura: `fx:impacto` (golpe comum) · `fx:impacto_forte` (golpe que derruba) · `fx:bloqueio` (defendido) · `fx:guarda_quebrada` ·
  `fx:poeira` (frear e pouso) · `fx:riscos` (recuperação no ar, Shunshin) · `fx:fumaca` e `fx:tronco` (Kawarimi, clones) · `fx:clone_estouro` (clone sumindo) ·
  `fx:terra` (Clone Subterrâneo saindo do chão) · `fx:carga_anel` e `fx:chakra_pes` (carregar chakra) · `fx:carga_kyuubi` · `fx:rasengan` (esfera presa à mão pelos `brilho.pontos`) ·
  `fx:queimando` (alvo com `efeito: "fogo"`) · `fx:explosao` (golpe com `explode`).
- Campos novos de golpe: `"fxAcerto": "<chave>"` (toca `fx:<chave>` no lugar do impacto padrão; Rasengan usa `rasengan_impacto`) e `"fxChao": "<chave>"`
  (toca `fx:<chave>` nos pés do alvo; Combo Uzumaki usa `onda_choque`). Projétil: `projetil.sprite: "fx:<chave>"` usa a folha como desenho do projétil
  (`fx:fuuma`, `fx:shuriken`, `fx:kunai`, `fx:bola_fogo`); sem a folha, vale a `forma` em código.
- **Para a Frente 2:** a estrela de acerto provisória da fase pode sumir quando `temFx(this, 'fx:impacto')` for verdadeiro (o combate já toca a folha no ponto do golpe).
- **Vitória:** como a `StageScene` para de atualizar os lutadores ao encerrar, o Lutador comemora no próprio `fase:fim` (não no `atualizar`):
  jogador vivo e de pé desce ao chão, larga quem segurava e toca `vitoria`; quem está caído/levantando fica como está.
- **Animações agora ligadas** (antes só tinham arte): `arremessar_pesado` (arremesso do item pesado; fallback `arremessar_item`), `ataque_arma_ar` (Ataque no ar com `arma` na mão:
  aéreo com dano/alcance da arma, gasta 1 uso; fallback `aereo`), `arremessar_ar` (Ataque no ar com item `leve`: arremessa no pulo; fallback `arremessar_item`) e `tonto`
  (golpe com `atordoamento` ≥ 24 quadros: depois de 10 quadros o desenho de `dano` vira `tonto` até o fim do atordoamento; o estado continua `dano`, agarrável).
  `cansado` passou a durar 24 quadros. Golpe `arremessar` padrão: `inicio` 10.
- Folhas de efeito opcionais acrescentadas depois: `fx:estrelas` (laço sobre a cabeça de quem está `tonto`; sem a folha, estrelas provisórias em código, e o sprite balança ±5°), `fx:fumaca_grande` (entrada e saída da invocação) e `fx:rachadura` (chão quando o sapo cai).
  O Kuchiyose do Naruto leva `"secreto": true` (convenção da Frente 3, §7): aparece como "?????" na lista de golpes.
- **2026-12-03 — as 25 folhas de efeito de personagem estão importadas** (`data/fx/assets.json`). Chave nova `fx:corte` (acerto de golpe com arma; `golpeArma` põe `fxAcerto: 'corte'`). `fx:riscos` entrou depois (riscos de velocidade: recuperação no ar e Shunshin); sem ela valem os riscos em código.
  Importador (`tools/fx/importar_efeito.py`, também usado pela Frente 2): opções novas `--linhas 4,3` (linhas desiguais), `--usar 0,1,3` (escolher/reordenar quadros), `--semRosa`; apaga linhas de grade roxo-escuras, trata a família do magenta como fundo,
  ignora ciscos de 1 px na hora de medir cada quadro e divide as células pela imagem inteira (antes era pela faixa ocupada).
- Campo de golpe `"fumaca": true`: o golpe começa numa nuvem de fumaça (transformações). Naruto: `sequencia_cima` = "Henge: Distração" (D → Cima → Ataque, 20 de chakra; área à frente, `atordoamento` 80 → alvo fica `tonto`).
  **2026-12-03 (Henge vestido, pedido do usuário):** o golpe passou a tocar a tira própria `henge` (a `vitoria` voltou a ser só a pose de vitória; sem a tira, `henge` cai em `vitoria`).
  Campos novos de golpe, opcionais: `"fumacaFim": <tique>` (segunda nuvem, a da volta) e `"fxNoInicio": { "chave": "fx:…", "x": <px à frente>, "y": <px acima dos pés> }`
  (efeito tocado no tique `inicio`; aqui `fx:coracao`). A transformação é a versão VESTIDA (macacão laranja fechado, maria-chiquinha, piscada): a versão nua do anime/NTSD não entra no jogo.
- **Sapo da invocação com arte** (2026-12-03): `data/characters/sapo.json` (listado em `data/inimigos.json` só para o BootScene carregar; não é lutador) com `sapo:parado`, `sapo:preparo` (agachada antes do salto), `sapo:pulo`; quadros de 192×192, pés na borda de baixo. `src/combat/Invocacao.js` usa a arte quando existe (tabela `ARTE.cabeca` = onde o dono pisa em cada quadro) e escala por `invocacao.altura` (1.32 = tamanho nativo).
- **Automação dos geradores** (todas as frentes): `tools/fx/receptor_imagens.py` + `tools/fx/enviar_ao_receptor.js` gravam no projeto, sem janela de pasta, as imagens geradas no ChatGPT pelo navegador do app (ver CLAUDE.md §5).
- **Teste da frente:** `tools/testes/naruto_completo.js` → `await testarNinja('<id>')` percorre todos os estados/golpes/comandos e confere a animação de cada um
  (75 verificações no Naruto). Serve para qualquer ninja com as mesmas sequências.

**Acréscimos de 2026-12-03 (fim) — últimas mecânicas NTSD (Frente 1, opcionais):**
- **Kunai correndo:** Ataque em `correr` com item `arma` (com usos) = golpe `corrida` com dano/alcance da arma, gasta 1 uso, anim `ataque_arma_corrida` (fallback `corrida_ataque`).
- **Pulo na parede:** Pulo no ar (estado `pulo`, não em golpe) encostado no limite horizontal do jogador (borda da câmera ±12 ou `chao.xMin/xMax`; `Lutador.limitesX()`) = impulso para longe (vz 0,9, embalo como o pulo longo), vira o `olhar`,
  anim `pulo_parede` (fallback `pulo`), no máximo 1 por pulo; poeira `fx:poeira` no ponto de apoio (ou farelos provisórios).
- **Dreno de chakra:** campo de golpe `drenaChakra: N` (só se não for defendido): o alvo perde até N (evento de chakra) e o atacante ganha metade do que foi drenado (`Lutador.ganharChakra`).
- **Invocação do sapo** (`src/combat/Invocacao.js`, classe `InvocacaoSapo`): campo de golpe `invocacao: { tipo:"sapo", distancia, salto, alturaSalto, espera, altura (× 92 px, sapo sentado), raio, profundidade, dano, golpe:{...}, cabeca:{x,y} }`.
  Naruto: `sequencia_cima_pulo` = Kuchiyose: Sapo (Defesa→Cima→Pulo, 70 de chakra). Fluxo: `invocar` → fumaça → sapo com o dono montado → salto → esmaga em área (derruba, quebra defesa, tremor, `fx:onda_choque` ou círculo provisório) → espera → some e o dono volta em `pouso`.
  O dono fica no estado `montado` (novo; ocupado, corpo escondido, invencível; anim `montado`, fallback `parado`). `fase:fim`, dono removido/morto: tudo é destruído e o dono volta visível. O sapo é desenhado em código;
  gancho de arte: se existirem as animações `sapo:parado` e `sapo:pulo` (personagem `sapo`, pés no centro da borda de baixo) elas substituem o desenho. Qualquer objeto em `projeteis` pode ter `aoFimFase()` (chamado no `fase:fim`).
- Novos nomes de animação pedidos: `ataque_arma_corrida`, `pulo_parede`, `montado` (todos com fallback em `FALLBACK_ANIM`). `tools/testes/naruto_completo.js` agora tem 60 verificações.

**Acréscimos de 2026-12-03 (fim, 2) — Sapo controlável, reforço de clones, ajudante, Rendan (Frente 1, opcionais):**
- **Sapo controlável** (dono jogador): depois de surgir o sapo fica parado (`livre`) com o dono montado; Ataque = salto com esmagada (repete, `invocacao.intervalo` quadros entre saltos, padrão 14), Pulo = vira o sapo, Defesa = desce (fumaça, dono em `pouso`).
  Some sozinho com `invocacao.tempoMax` (480 quadros montado) ou `saltosMax` (4). `ControleJogador` encaminha Ataque/Pulo/Defesa quando `L.estado === 'montado'` (`Lutador.comandoMontado(tipo)` → `InvocacaoSapo.comando`). Dono que não é jogador: um salto automático e some.
  Diferença do NTSD: lá exige chakra cheio; aqui continua custando 70 (`custoChakra`).
- **[REMOVIDO em 2026-12-04, Lote 7/9: clones conforme o design, 8 s, máx. 2, sem reforço]** **Reforço de clones:** `clones.reforco: { vida: 0.04, max: 2 }` (só no modo corrida, `jutsu` e `sequencia_baixo_pulo` do Naruto): Pulo no chão durante o golpe ou até ~30 quadros depois invoca mais uma leva (mesma quantidade), custa 4% da vida máxima (nunca deixa abaixo de 1), sem chakra, sem pular; até `max` levas extras. Dica "Mais clones!".
- **Ajudante visual:** campo de golpe `ajudante: { anim, x, ate }` (classe `AjudanteVisual` em `Clones.js`): sprite do próprio personagem surge em fumaça à frente do dono (x px), virado para ele, toca `anim` (`rasengan_ajuda`, fallback `jutsu`) e some no quadro `ate` do golpe (padrão `inicio - 4`) ou se o golpe for interrompido. Sem colisão. No `sequencia_pulo` do Naruto (`ate` 14, avanço começa no 18).
- **Rendan correndo:** Ataque+Pulo (juntos, ou um logo depois do outro, até 3 quadros) em `correr` = `especial`; `cancelarPulo` agora desfaz também o pulo longo recém-começado. `tools/testes/naruto_completo.js`: 74 verificações.
- Anim nova pedida: `rasengan_ajuda` (fallback `jutsu`). Helper novo: `Lutador.resolverAnim(nome)`.

**Acréscimos de 2026-12-03 (fim, 3) — Voadora dupla e Rasengan correndo (Frente 1, opcionais):**
- **Ataque do pulo longo** (NTSD dash_attack): Ataque no ar com `this.longo` (e sem arma) = golpe `aereo_longo` ("Voadora dupla"), anim `pulo_longo_ataque` (fallback `aereo`), mantém o embalo, pouso longo (6 quadros). Padrão em `GOLPES_PADRAO.aereo_longo` (todos) e entrada própria no Naruto
  (`inicio` 10, `ativo` 15, `recuperacao` 5, dano 60, derruba). Tira esperada: 6 quadros a **12 fps** (5 quadros do jogo cada): 0–1 encolhe, 2–4 pernas à frente (acerto = quadros 10–25), 5 recolhe. Com arma na mão vale o corte `ataque_arma_ar`.
- **Rasengan correndo:** campo de golpe `corrida: { anim:"rasengan_correr", velocidade (padrão 1,9 × velocidade do lutador), maxQuadros (75), alcanceGatilho (60), ponto:[x,y] (esfera presa à mão, padrão [30,44]), pontos:[[x,y],...] (um por quadro da anim de corrida; tem preferência sobre `ponto`), escalaMax (teto do tamanho da esfera na corrida; sem ele vale a carga), estocadaDe (índice do quadro da anim do golpe em que a estocada recomeça; padrão: o quadro em que a carga terminou) }`.
  Depois do `inicio` o lutador corre em laço com a esfera (anim `rasengan_correr`, fallback `correr`; `brilho` usa `ponto`); só a profundidade responde (cima/baixo), sem virar. Estoca (volta a tocar a anim do golpe e começa a parte ativa) quando um inimigo entra a `alcanceGatilho` px à frente,
  quando Ataque ou Pulo é apertado de novo, após `maxQuadros` ou no limite da arena (`limitesX`). Levar golpe (qualquer mudança de estado) cancela. Sem o campo `corrida` o golpe se comporta como antes. No Naruto está em `sequencia_pulo`. Qualquer lutador (IA incluída) corre até encostar ou até o tempo acabar.
  `brilho.pontos` é lido com `Math.min` (a tira pode ter mais quadros).
- Anims pedidas: `pulo_longo_ataque` (fallback `aereo`), `rasengan_correr` (fallback `correr`). `tools/testes/naruto_completo.js`: 86 verificações.

**Acréscimos de 2026-12-03 (reforma de fluidez, Frente 1) — tudo opcional, quem não tem a arte não muda nada:**
- **Saída suave `<anim>_sai`:** quando o lutador volta ao estado `parado` vindo de uma animação `X` e existe a animação `X_sai`, o combate
  toca `X_sai` (quadros de volta à guarda) e só depois o laço `parado`. É só desenho: o estado já é `parado`, qualquer comando interrompe.
  Existem hoje no Naruto: `ataque3_sai`, `corrida_ataque_sai`, `ataque_arma_corrida_sai`, `arremessar_sai`, `arremessar_pesado_sai`,
  `pegar_sai`, `frear_sai`, `cansado_sai`, `carregar_sai`, `jutsu_sai`, `jutsu_curto_sai`, `rasengan_sai`, `especial_sai`, `tonto_sai`,
  `defesa_quebrada_sai`, `ataque1_sai`, `ataque2_sai`. Animação nova `jutsu_curto` (fallback `jutsu`), usada pelo Clone Subterrâneo.
- **Entrada da guarda de ferido `ferido_entra`:** com pouca vida, quem chega de outra pose toca `ferido_entra` antes do laço `parado_ferido`.
- **`segurar` é tempo A MAIS:** `"segurar": { "<índice>": ms }` soma `ms` à duração normal do quadro (60/fps tiques). O Phaser 3.60+ trata
  `frame.duration` como duração TOTAL, então `aplicarSegurar` grava `msPerFrame + ms` (até 2026-12-03 gravava só `ms`, e as pausas curtas
  encurtavam o quadro em vez de segurar). Conferência: `python tools/personagens/tempos_golpes.py <id>` mostra em que tique cada quadro
  entra e que desenho está na tela no `inicio` de cada golpe.
- **Item pesado nas mãos:** `desenho.itemPesado = { "padrao": [x, y], "<animacao>": [x, y] | [[x, y] por quadro] }` (x à frente do centro,
  y acima dos pés, olhando para a direita) diz onde o item carregado fica em cada animação/quadro (`Lutador.pontoItemPesado`, usado por
  `ItemChao.segurar`). Sem o campo: ponto fixo antigo (0, 78). Animação nova `carregar_item_parado` (parado com o item; fallback
  `carregar_item`, que passa a ser só o andar). O item arremessado nasce em (x+20, z+58), nas mãos estendidas.
- **`Lutador.fumaca(x, y, op)`:** `op = { depth, escala }` (opcional) para pôr a fumaça atrás do lutador ou menor. O ajudante do Rasengan
  (`AjudanteVisual`) surge e some com a fumaça ATRÁS do dono (antes cobria a pose da carga).
- Atordoamento longo vira `tonto` a partir do tique **16** (era 12), para a animação de `dano` terminar antes.
- **Defesa no pulo longo** (NTSD `dash_defend`): com `this.longo` no ar, segurar Defesa mostra a tira `defesa` e vale como defesa em `receberGolpe`
  (`Lutador.guardaNoAr`); soltar volta ao desenho do pulo. Não vale carregando item pesado.
- Ferramentas: `tools/personagens/montar_folhas.py` (mapa com `_pontes`, `sair_de`, `semPoeira: "grupos"`, `clarearSombra`, `laminaEscura`,
  `semVermelho`), `medir_transicoes.py`, `tempos_golpes.py`, `enviar_quadros.py`. `tools/testes/naruto_completo.js`: 91 verificações.

**Acréscimos de 2026-12-03 — movimentos do NTSD (Frente 1; opcionais, a arte chega depois e tudo funciona já com o substituto de `FALLBACK_ANIM`):**
- Golpes novos em `GOLPES_PADRAO` (valem para qualquer lutador; o Naruto tem entrada própria em `golpes`). **Só o controle do jogador os chama**: `Lutador.atacar(dx, ctx)` ganhou `ctx = { dirH, dirV }` (direção segurada); sem `ctx` (IA, `simular.js` sem direção) o ar continua `aereo` e o combo vai sempre ao `proximo`.
  1. `aereo_soco` ("Soco no ar", anim `aereo_soco`, fallback `aereo`): pulo NORMAL (não longo, sem item) + **Cima + Ataque**. Sem Cima = `aereo` (voadora) como sempre. Padrão 5/8/6, dano 45, sem derrubar; Naruto 6/8/6, dano 34.
  2. `giro_ar` ("Giro no ar", anim `giro_ar`, fallback `aereo`): Ataque de novo durante `aereo`, `aereo_soco` ou `aereo_longo` depois do `inicio` do golpe (não vale no corte de kunai nem no arremesso de item); 1 por pulo (`giroArUsado`); derruba, mantém o embalo do pulo longo. 3/14/6, dano 35.
  3. `bote` ("Bote", anim `bote`, fallback `corrida_ataque`): depois do `ataque2`, **Cima + Ataque** (direção segurada no Ataque que entra na fila do combo) em vez do `ataque3`. **(2026-12-06, pedido do usuário)** Lado + Ataque (Frente ou Trás; Trás vira o lutador antes) dá o golpe padrão novo **`chute_forte`** ("Chute forte", anim `chute_forte`, substituto `ataque3`): 9/6/14, dano 42, derruba, `empurrao` 40, `avanco` 24, caixa x 10 / largura 50 / alturaMax 70; vertical tem prioridade na diagonal; personagem pode sobrescrever em `def.golpes.chute_forte`. 7/8/12, `avanco` 46, dano 40, derruba.
  4. `giro_baixo` ("Giro baixo", anim `giro_baixo`, fallback `ataque3`): depois do `ataque2`, **Baixo + Ataque**. 8/10/12, `avanco` 30, dano 38, derruba, caixa baixa (`alturaMax` 30) e larga. Só vale se o `ataque2` tem `proximo` (o golpe substitui o `ataque3`).
  `Lutador.proximoDoCombo(g)` e `Lutador.girarNoAr()` fazem a escolha; `ataque3` continua saindo sem direção ou com Frente/Trás. (Comandos ajustados em 2026-12-03 para não mudar o que já existia: a 1ª versão usava "sem direção" e Frente.)
- `fuuma` (fallback `arremessar_item`): animação do golpe `sequencia` do Naruto, com o saque antes do arremesso (`inicio` 16, `recuperacao` 10).
- Campo de golpe opcional `"comando": "<texto com {ataque} {pulo} {defesa} {frente} {baixo}>"` (hoje nos 4 golpes novos do Naruto): para a lista de golpes da interface (`src/ui/golpes.js`, Frente 3), que já os lista (2026-12-03) trocando cada `{...}` pela tecla/botão do jogador.
- **Defesa no ar:** `Lutador.guardaNoAr` agora pede a animação `defesa_ar` (fallback `defesa`).
- **Arremesso (NTSD):** `Lutador.lancar` põe a vítima na animação `arremessado` (fallback `caido`) enquanto voa e volta para `caido` ao tocar o chão.
  Arremesso na direção oposta à que o lutador olha: ele vira para esse lado e o golpe usa a animação `arremessar_giro` (fallback `arremessar`); existe `arremessar_giro_sai`.
- **Naruto no sapo:** `InvocacaoSapo` troca a animação do dono montado para `montado_salto` (fallback `montado`) enquanto o sapo está em `preparo` e `pulo`; `livre`/`pousou` voltam a `montado` (laço). `montado_salto` toca uma vez (use `repetir: false` na tira).
- Anims pedidas: `aereo_soco`, `giro_ar`, `bote`, `giro_baixo`, `defesa_ar`, `montado_salto`. `tools/testes/naruto_completo.js`: mais 13 verificações dos movimentos acima.

**Acréscimos de 2026-12-03 (noite) — inimigos e chefes com arte (Frente 1):**
- Id novo `irmao_demonio_meizu` (em `data/inimigos.json`): o segundo Irmão Demônio, com arte própria. `irmao_demonio` passa a ser o Gozu.
  **Para a Frente 2:** onde a onda tem `{ "id": "irmao_demonio", "qtd": 2 }`, usar um de cada id.
- `IAInimigo` conta o tempo entre decisões pelo `dt` do jogo (não mais por `scene.time.now`): quem avança o jogo com `game.step` pode saltar o relógio.
- Inimigos usam os estados `parado, andar, ataque1, ataque2, defesa, dano, caido, ko, levantando, pulo, pouso` (+ `jutsu`/`ataque3` em chefes);
  o resto cai no `FALLBACK_ANIM`. Folhas de chefe podem ser maiores (Zabuza: 240×192; `ataque2` dos Irmãos: 160×160), sempre com `desenho.origemY` 0.96875.
- Ferramentas da frente para personagem feito de quadros soltos: `tools/personagens/montar_soltos.py` (mapa `tools/personagens/mapa_<id>.json`),
  `baixar_job.py`, `zoom_soltos.py`, `extrair_vista_px.py`, `recortar_vistas.py`, `montar_boneco.py`, `enxugar_mapa.py`,
  `compor_quadro.py` (quadro de pose montado à mão a partir da guarda; receitas em `tools/personagens/receitas/*.json`) e `grade.py` (ampliação com coordenadas).

**Acréscimos de 2026-12-04 — inimigos comuns novos (Frente 1). Para a Frente 2 usar nas ondas das primeiras fases:**
- `capanga_gato` — Capanga do Gatō (espadachim de katana; vida 170, alcance maior). Estrada e Ponte das Ondas.
- `bandido_porrete` — Bandido de porrete (pesado e lento: vida 260, clavada que derruba; quadro 160×160). Estrada, Floresta, Tanzaku.
- Variações de cor (mesmas animações, atributos mais fortes; `variacaoDe` no JSON): `renegado_veterano` (túnica roxa), `capanga_veterano`
  (quimono verde), `bandido_brutamontes` (camisa azul). Feitas por `tools/personagens/variar_cor.py <base> <novo> <receita>` (receitas em
  `tools/personagens/variacoes/`); ao refazer as tiras da base, rodar de novo a variação.
- **IA coordenada (`src/combat/IAInimigo.js`, 2026-12-04):** no máximo `ia.maxAtacantes` (padrão 2) atacam o mesmo jogador ao mesmo tempo;
  os outros rodeiam numa distância e profundidade próprias, divididos entre os dois lados. Há um intervalo mínimo entre começos de ataque,
  um inimigo não repete o golpe que outro do mesmo tipo acabou de usar, e o combo tem 1 ou 2 golpes. Quem tem `jutsu` com `projetil`
  arremessa de longe, alinhado na profundidade. Estado compartilhado em `scene.__iaCoord`; usa `scene.ias`. Teste: `tools/testes/ia_grupo.js`.
- **4 novos (2026-12-04, noite):** `atirador_shuriken` (atira leques de shuriken de longe), `arqueiro_gato` (flechas de longe), `kunoichi_renegada`
  (rápida, corte duplo, investida), `lanceiro_gato` (alcance comprido). Bons para as primeiras fases: 1 atirador por onda junto com 2–3 de perto.
- **`ia.distanciaTiro` (novo campo de IA, Frente 1):** o inimigo com `golpes.jutsu.projetil` mantém essa distância do jogador, alinhado na profundidade,
  e atira; troca de lado se o lugar de tiro sair da tela; atiradores não dividem o mesmo lugar. Sem o campo, a IA é a de sempre.
- Todos já estão em `data/inimigos.json`. Sugestão de ritmo: comum simples (renegado/capanga) nas primeiras ondas, veteranos e bandido a partir da metade.

`data/roster.json`: `{ "personagens": [ { "id", "desbloqueio": { "tipo": "inicial"|"ryo"|"desafio"|"secreto", "preco"?, "desafio"?, "dica"? } } ] }`
- **Desbloqueios e minijogos (Frente 3, 2026-12-14):** tipo `ryo` pode ter `"requisito": { "fase": "<id>" }` (só vende depois
  de vencida; fase ainda inexistente = trancado); tipo `secreto` pode apontar um `desafio`; tipo `minijogo` usa `"minijogo": "<id>"`.
  Em `data/desafios.json`, `"oculto": true` não lista o desafio até ser cumprido. Os minijogos ficam em `data/ui/minijogos.json`
  (fase, parte, x e y em fração) e entram na cena Stage por `src/ui/portaisMinijogo.js` (chamado no `main.js`), sem mexer em
  `src/stages/`. Não aparecem em sala de multiplayer. **Quem mudar o `gatilhoX` das ondas dessas partes confira o portal.**
— a ordem é a ordem da grade de seleção. `data/inimigos.json`: `{ "inimigos": [ids que não são jogáveis] }`.

### 1.1 Dados de golpe — `data/golpes/<id>.json` (Frente 4, desde 2026-12-04)

Divisão combinada entre a Frente 1 (arte) e a Frente 4 (combate), para não escreverem no mesmo arquivo.
- **`data/golpes/<id>.json` (Frente 4):** `atributos`, `golpes`, `ia`, `carga` e, em `transformacoes.<forma>`, tudo menos o visual
  (`nome`, `desbloqueio`, `vidaMaxima`, `duracao`, `atributos`, `armadura`, `regen`, `golpes`, `chakraCheio`, `invencivelEntrada`...).
  Campos novos de comando (amplificações, formas, secretos, status) também entram aqui.
- **`data/characters/<id>.json` (Frente 1):** identidade (`id`, `herda`, `nome`, `nomeCurto`, `cor`, `descricao`), `folhas`, `animacoes`,
  `desenho`, `retrato`, `invocacao` (visual do sapo) e o visual das formas: `transformacoes.<forma>.{prefixo, cauda, cor}`.
- `data/golpes/index.json` = `{ "golpes": [ids] }` lista os arquivos; o `BootScene` carrega cada um como `golpes:<id>`.
- `Dados.personagem` mescla nesta ordem: `_modelos/<herda>` ← `data/characters/<id>.json` ← `data/golpes/<id>.json` (objetos mesclam, listas substituem).
  O código de jogo continua lendo `def.golpes`, `def.atributos` etc. como antes.
- **Migrados:** naruto, sasuke, sakura, iruka, rock_lee, gaara, itachi, kakashi. **Ainda no arquivo de arte (transição):** inimigos comuns, zabuza,
  haku, mizuki, irmãos demônio e os `_modelos` — vão para `data/golpes/` quando a sessão de inimigos fechar. Quem mexer nos golpes deles antes avisa a Frente 4.
- Personagem novo: a Frente 1 cria o arquivo de arte; a Frente 4 cria o de golpes e acrescenta o id no índice.

### 1.2 Comandos, modos e status (Frente 4, P1 — spec em `docs/SPEC_comandos_formas.md`; entra por lotes)
- **Lote 1 (2026-12-04):** tecla **O** = `CONTROLES.p1.chakra` (p2 `NUMPAD_FOUR`; controle `BOTOES_CONTROLE.chakra = [7]`, defesa `[4,5,6]`).
  O liga/desliga a carga; a sequência I→K→J saiu (`ativa:false`) e o "Pulo na carga" (Kyūbi antiga) saiu por decisão do usuário.
  **I+O** abre o modo comando: direções/L viram `passos`; dispara só o comando exato, esperando `JANELA_COMANDO` (20 quadros) se houver um mais longo.
  Cada modo (`amplificacoes`, `transformacoes`, `secretos` em `data/golpes/<id>.json`) tem `passos` (máquina) e `comando` (texto, marcador novo `{chakra}`).
  Amplificação com `golpes` (2026-12-15, Naruto/Kyūbi): mesmo formato de `transformacoes.<id>.golpes` (`base`, campo null apaga, golpe null tira), aplicado por cima dos golpes normais enquanto a amplificação dura e só se não houver forma ativa (a forma já tem os dela). Serve para estender o combo (`proximo`). Vale também numa amplificação **permanente** (Pesos do Lee), quando não há temporária com `golpes` (a temporária ganha). `corFx` na amplificação: `{ cinza: true, brilho, tint: "#rrggbb" }` pinta (luminância × tint) todo efeito dos golpes do dono enquanto ela dura; ou `{ matiz: graus }` só gira o tom.
  Evento novo `lutador:comando {indice, aberto, passos}`. Teste: `tools/testes/comandos.js` → `testarComandos()`.
- **Lote 4 (2026-12-04) — secretos** (`secretos.<id>` em `data/golpes/<id>.json`, `tipo`): `"golpe"` (`golpe` = chave em `golpes` locais; `encadeia` emenda o próximo sem custo/recarga; `encerraForma`),
  `"estado"` (dura `duracao`; `buffs`/`golpes` por cima da forma; `bloqueia: ["chakra","jutsu"]`; `final: { golpe, noBotao: "especial" }`, o final também toca no timeout) e
  `"invocacao"` (`invocacao.linhaTempo: [{ de(s), fx?, visual?: "corte"|"jato"|"salto", telegrafo?(quadros), golpe: {…, area: { largura, profundidade } } }]`; entidade sem colisão presa à câmera, dono livre).
  Eventos: `lutador:forma` com `tipo: 'secreto'` (golpe = sem fim; estado/invocação = contagem). Teste: `tools/testes/secretos.js` → `testarSecretos()`.
- **Lote 5 (2026-12-04) — status** (`src/combat/Status.js`): campo de golpe `"status"`: lista (ou objeto) de `{ tipo, duracao?(s), stacks?, valor?, chance?(0..1), mesmoDefendido? }`; tipos `veneno, paralisia, lentidao, congelamento, sono, molhado, queimadura, bloqueio_chakra, desorientacao, distracao` (tabela `STATUS`).
  Aplica no acerto não defendido; `"efeito": "fogo"` é apelido de `queimadura` (a Bola de Fogo do Sasuke passa a ter dano contínuo, 4 por 0,5 s por 3 s). Só `Lutador` tem `status`: objeto de cenário/clone ignora. Estado novo `preso` (paralisia/gelo/sono; anim `preso` -> `tonto` -> `dano`).
  Antitrava: imunidade por tipo + `IMUNIDADE_CONTROLE` (3 s) a todos os controles ao sair de um `preso`. `lutador:status` `{ indice, equipe, id, status:[{ tipo, tempo, tempoMax, stacks? }] }` (lista completa; só em mudança, nunca por tique). Teste: `tools/testes/status.js` → `testarStatus()`.
- **Lote 6 (2026-12-04) — resistências** (`src/combat/Acertos.js`): campo `"resistencias"` na raiz do personagem (`data/golpes/<id>.json`; chefes ainda no arquivo de arte usam o mesmo campo lá),
  sobrescreve chave a chave a tabela `RESIST_CHEFE` (vale para quem tem `L.chefe`; não-chefe pode declarar). Valores: `"imune"`, `"<outro status>"`, `"stagger"`, `"dano"`, `{fator, maxStacks, semControle}`.
  Padrão do chefe: paralisia/congelamento/sono → lentidão; bloqueio_chakra/desorientação → stagger; veneno máx. 2 stacks; agarre imune; `instakill` → dano;
  atordoamento ≤ 30 quadros por golpe/cadeia e firmeza (120 quadros) no 3º em 3 s. Campos de golpe: `"executa": {vidaMaxima}` e `"contraChefe": {…}` (mesclado por alvo). Teste: `tools/testes/chefes.js` → `testarChefes()`.
  **Para comparar placares dos testes use a URL sem `?liberar=tudo`** (o teste de forma trancada só roda sem ela).
- **Lote 7 (2026-12-04) — evento único:** `usarGolpe` grava `golpe.evento`; projétil/clone/invocação herdam; um corpo de vida (`alvo.grupoVida || alvo`) leva um evento uma vez só.
  Vários acertos só por sub-evento (`:n<k>` acertos, `:c<i>` cerco, `:x` explosão, `:p<k>` projétil). Clone `lutar` com `atingivel` estoura com 1 golpe; `maxVivos` em clones e invocações.
- **Lote 9 (2026-12-04) — limpeza:** `Lutador.limparCombate(motivo)` ('morte'|'fim'|'troca'|'destruir') encerra secreto, forma, amplificações, status e entidades.
  StageScene (Frente 2, autorizado): `shutdown` chama `limparCombate('troca')` em jogadores, parceiros e inimigos; `proximaParte` passa `herdado.jogadores[i].combate = L.modos.exportar()`
  (`usados`, recargas, permanentes) e o `create` faz `L.modos.importar(h.combate)`. Teste: `tools/testes/limpeza.js` → `testarLimpeza()`.
- **Lote 10 (2026-12-04) — campos novos de golpe** (moveset do Naruto, `docs/SPEC_naruto_moveset.md`): `provisorio` (anim provisória, à espera de arte),
  `quebraFrageis` (projétil quebra objeto frágil e segue), `projetil.forma: "clone"` + `quadro` (sprite do dono voando), `contraChefe.frontal` (cerco só pela frente),
  `dano: 0` (sem dano mínimo), `investida { recuperacaoErro, desliza, deslizaQuadros, animErro, quadroAcerto }` (`quadroAcerto`: no 1º acerto antes do fim do ativo, a anim pula para essa posição da lista de quadros e o golpe segue só com a recuperação), `fxGolpe: [{ chave, x, y, quadro?, quando?: "acerto"|"pouso", acerto?, segue?, chao?, reserva? }]` (efeito colado ao golpe: x à frente, y acima dos pés ou do chão com `chao`; sem `quando` sai no tique `quadro`; `acerto` = N-ésimo acerto; `segue` acompanha o lutador), `parcial` (campos dos acertos que não são o último), `esmaga`, `sobe`, `clones.semClone`.
  **Lote 11 (2026-12-04) — Manto com tiras novas:** `caixas: [{de, ate, caixa}]` (uma caixa por fase do golpe, em quadros do golpe; fora das fases não acerta; o buff `alcance` multiplica a `largura` de cada uma; `caixa` fica como a 1ª, para as ferramentas), `gravidade` (px/s² do dono enquanto o golpe está no ar; Ascensão), `investida.animErro` (tira que toca ao errar: `investida_deslize`), `clones.fx` (folha `fx:<nome>` posta no pé do alvo em vez do retângulo da Garra Subterrânea; `semClone`) e `clones.atraso` (quadros do golpe até a garra nascer; `atraso`, `acertoEm` e `duracao` de `semClone` são divididos por `velAtaque`, para seguirem a tira).
  **Lote 12 (2026-12-05) — moveset do Sasuke** (`docs/SPEC_sasuke_moveset.md`, teste `tools/testes/sasuke_moveset.js` → `testarSasuke()`). Campos novos de golpe:
  `projetil.variantes: [{ indice, ...campos }]` (o projétil nº `indice` troca campos do PROJÉTIL — forma, raio, cor, velocidade, alcance, altura, sprite, anim, vz, profundidade, alturaMax, atravessa — e/ou do GOLPE daquele projétil, ex.: `dano`, `status`);
  `projetil.eventoProprio` (cada projétil é um sub-evento `:p<k>` com disparo próprio: o mesmo alvo pode levar mais de um — Hōsenka);
  `projetil.vz` (px/s, negativo = desce; o projétil tem z de verdade, colide pela altura ATUAL contra `alturaMax` e some em z = 0); `projetil.forma` `"fio"` (linha do dono até a ponta) e `"chama"` (língua de fogo rasteira com rastro), ambas desenhadas em código;
  `salto: { vz, vx, vxFrente }` (impulso do dono ao começar o golpe; `vx` negativo = para trás, `vxFrente` quando Frente está segurada — o `ControleJogador` grava `L.dirSegurada`; use com `gravidade`);
  `marca: { id, duracao(s) }` (etiqueta no alvo atingido: `alvo.darMarca/temMarca/tirarMarca`; NÃO é status, não vai ao HUD nem entra em imunidade; `limparCombate` apaga);
  `percorreFios: { dano, status }` (ao disparar o projétil, todo inimigo com a marca do próprio golpe — `marca.id`, padrão `fios` — leva 1 acerto de fogo extra, evento `:fio`, e perde a marca; linha de fogo provisória);
  `noAr: true` (o golpe acerta alvo lançado — `caido` no ar — só com dano e status, sem mexer nele); `parcial` pode ser LISTA, um objeto por acerto (`parcial[0]` = 1º acerto, `parcial[1]` = 2º…), e `empurraoParcial` (px dos acertos que não são o último; padrão 3).
  Status novo `amarrado` (Fios de aço: `preso`, controle, 2,5 s, imune 6 s; chefe → `lentidao`). Marca `sharingan` (do Sharingan, Selo 1/2 e Predição) liga o **contra**: `golpes.contraSharingan` + `def.sharingan { recargaContra (40), invencivel (12), atordoamento (20) }`;
  defesa precisa (mesma janela do Kawarimi) contra golpe FÍSICO de lutador (sem `projetil`/`explode`/`custoChakra`/jutsu) vira o contra no lugar do Kawarimi (invencível, atacante em `dano`, sem chakra); projétil, jutsu e perigo de cenário continuam no Kawarimi. Evento novo **`lutador:contra`** `{ indice, equipe, lutador (id), atacante (id) }` (`EV.CONTRA` no núcleo, 2026-12-05; `EV_CONTRA` de `Lutador.js` é o mesmo texto). O contra (e a esquiva automática da Predição) só vale com o Sasuke no chão e parado/andando/correndo/freando/defendendo: no meio de um golpe próprio ou no pulo leva o golpe normal (decisão do Lote 12).
  Secreto de estado: `statusInimigos: [{ tipo, valor, duracao }]` (aplica em todo inimigo vivo ao ligar e em quem entra depois, com o que resta do estado; ao acabar remove o que pôs) e `marcas` (o estado também empresta a marca); com a marca `predicao` ativa, golpe físico de FRENTE vira contra sem apertar Defesa (pelas costas leva normal). Modo (amplificação/forma): `fx: null` (sem a folha da Kyūbi/Manto; labaredas em código na `cor`), `labaredas: false`, `bolhas: false` (forma sem as bolhas do Manto), `dicaFim` (texto ao acabar a forma), `chakraCheio: false`. Visual provisório em código: aura violeta (`marcas: ["selo"]`), olhos vermelhos (`"sharingan"`), brilho `tipo: "chidori"`.
  **Lote 13 (2026-12-05) — Selo 2 e Eclipse da Maldição do Sasuke** (`docs/SPEC_sasuke_selo2.md`, teste `tools/testes/sasuke_selo2.js` → `testarSasukeSelo2()`). Campos novos de golpe:
  `noPouso: true` (a caixa só vale no quadro em que o dono toca o chão — `L.pousouQuadro`; golpe que já está no chão e não tem `sobe` vale pelo `inicio`; depois do pouso o golpe pula para a recuperação), `descarga: { raio, dano, status }` (no ÚLTIMO acerto no alvo principal, todo inimigo num raio em volta dele leva 1 acerto de jutsu com evento próprio `:d`, uma vez por golpe; raio provisório em código, folha `fx:descarga`),
  `mergulho: { alcance (300), velocidade (480), semAlvo (120) }` (no tique `inicio` mira o inimigo vivo mais próximo — sem alvo, a frente — e desce até ele em linha reta, sem gravidade; use com `noPouso`), `avancoDir` (sentido do `avanco`; padrão = para onde olha), `avancoY` (avanço na profundidade) e `avancoExato` (posição pelo relógio do golpe: o deslocamento total não perde passo com `velAtaque`; só o dash do voo usa).
  Modo de estado (secreto `tipo: "estado"`): `voo: { altura (70), velocidade (1.2), subida (420 px/s), dash: { distancia, quadros, invencivel } }` — enquanto dura, o dono fica em `z = altura` (sem gravidade; `Lutador.voando`), anda livre em x/profundidade × `velocidade`, não é agarrado, e golpe que o derrubaria (ou `!noChao`) só o deixa em `dano` de ≤ 12 quadros; ao acabar (final ou interrupção) desce em `pulo`.
  Pulo no voo = `voo_dash` (golpe local sem dano, `avancoExato`, na direção segurada: `L.dirSegurada`/`L.dirVSegurada`, padrão frente); Defesa no voo = asas fechadas (anim `voo_asas`, bloqueia de QUALQUER lado; `quebraDefesa` e guarda quebrada valem); Ataque/Jutsu usam os golpes `ataque1`/`jutsu` do próprio estado. Quem ataca o voador o acerta como se ele estivesse na metade da altura (`zAcerto = z/2`, em `Lutador.atinge` e `Projetil.atinge`). O `final` do estado sai do ar (`Modos.finalizar`) e, no fim do tempo, interrompe golpe/dano em curso.
  Selo 2: `transformacoes.selo2.golpes` com os 8 slots (anim `<nome>` → tira `s2_<nome>`; substitutos em `FALLBACK_ANIM`); Eclipse: `secretos.eclipse` (`requer: ["selo2"]`, I+O, cima, cima, L). O `chidori_eclipse` não tem paralisia (derruba; quem cai não fica preso). Morto não voa (`voando` exige vida > 0): cai, vira KO no chão e o estado acaba.
  **Lote 14 (2026-12-05) — moveset da Sakura** (`docs/SPEC_sakura_moveset.md`, teste `tools/testes/sakura_moveset.js` → `testarSakura()`; código novo em `src/combat/Tecnicas.js`). Campos novos de golpe:
  `armadilha: { raio, gatilho (22), duracao (12 s), max (3), frente (40), explode }` (golpe sem caixa nem projétil: no tique `inicio` prende uma tag explosiva parada no chão `frente` px à frente — um `Projetil` de velocidade 0 em `L.projeteis`, `armadilha: true`, `entidade: true`; explode quando um LUTADOR inimigo (com `status`, z ≤ 30) entra no raio `gatilho` (`explode { raio, dano, empurrao }`, derruba e quebra defesa como todo `explode`); a dona e aliados não a disparam; a (`max`+1)-ésima remove a mais antiga em fumaça, sem explodir; some em fumaça ao fim de `duracao`; `limparCombate` a destrói sem explodir; tag de papel com ponto vermelho em código),
  `kai: { raio (160), interrompe (true), atordoamento (20) }` (golpe sem caixa nem dano, no tique `inicio`: `status.limpar(NEGATIVOS)` — `NEGATIVOS` é novo em `Status.js` = todos os `STATUS` de hoje — da dona e dos aliados vivos no raio, isto é, `scene.jogadores` e os `parceiros[].L` da mesma equipe; e corta a concentração de inimigos no raio em `carregar`, com `cargaAtiva` ou `corridaAtiva`: comum vai a `dano` com `atordoamento` quadros, chefe só perde a carga e fica `parado`; anel branco em código, folha `fx:kai`),
  `petalas: { quadros (40), quantidade (16) }` (efeito visual no tique `inicio`, ao lado da caixa normal do golpe: pétalas rosa caindo na área, em código; folha `fx:petalas`; use com `dano: 0` e `status: [{ tipo: "desorientacao" }]` — a Ilusão de Pétalas),
  `invencivelAte: n` (o dono fica invencível até o quadro `n` do golpe, contado pelo relógio do golpe) e `deslizeInicial: { ate, distancia, parar }` (até o quadro `ate` o dono desliza `distancia` px à frente, parando a `parar` px de um inimigo à frente para a palma alcançar; sem inimigo anda tudo; Investida de Precisão), e `fxGolpe[].atras: true` (o efeito nasce por trás do corpo: Inner Sakura do SHANNARŌ!, só visual).
  Amplificação `controle` (Controle Perfeito): `passos: []`, `buffs: { custo: 0.7, regenChakra: 1.4 }` (os buffs `custo` e `regenChakra` já existiam; `regenChakra` multiplica a recuperação de chakra parado); aura rosa discreta em código quando `modos.ativo('controle')`. Sakura: sem transformação nem secreto; `I+O, baixo` não faz nada. Os golpes antigos (Kunai com Selo Explosivo, Shuriken) saíram; U e L trocaram (U = SHANNARŌ!, L = Kunais em leque).
  **Lote 15 (2026-12-05) — moveset do Iruka** (`docs/SPEC_iruka_moveset.md`, teste `tools/testes/iruka_moveset.js` → `testarIruka()`; código novo em `src/combat/TecnicasIruka.js`). Campos novos de golpe:
  `superarmadura: true` (enquanto o golpe dura o dono leva o dano mas não é interrompido, empurrado nem derrubado; dos status do golpe recebido só pegam os que não prendem (veneno, queimadura…; controle/preso não); só o golpe que o mata o interrompe; agarrão já não pega quem está em `golpe`),
  `contraPostura: { janela (30), golpe, invencivel (24) }` (golpe sem caixa: nos `janela` primeiros quadros o 1º golpe ou projétil que o acertaria não causa dano — `receberGolpe` devolve `'kawarimi'` —, o dono troca por tronco (`Lutador.fxTronco()`, o mesmo visual do Kawarimi), reaparece 34 px atrás do atacante, ou do DONO do projétil, virado para ele, e executa `golpes[golpe]` (sem custo nem recarga); não gasta chakra nem recarga do Kawarimi; passada a janela o golpe segue sem efeito e o soco acerta normal),
  `projetil.rajada: { quantidade, intervalo }` (o 1º disparo sai no tique `inicio`; os outros a cada `intervalo` quadros com a mira daquele momento; cada um é o sub-evento `:r<k>` e a explosão `:r<k>:x`; interromper o golpe cancela o que falta — `L.rajada`),
  `selo: { quadros (40) }` (efeito visual no chão sobre a caixa do golpe, em código; folha `fx:selo_contencao`; use com `dano: 0` e `status: [{ tipo: "amarrado" }]`),
  `barreira: { duracao (5 s), raio (70), reducao (0.4), bloqueia (true) }` (golpe sem caixa: no tique `inicio` um `Projetil` parado `barreira: true`, `entidade: true` em `L.projeteis` e em `scene.barreiras`; aliados — mesma `equipe`, inclusive o dono e parceiros — com `hypot(dx, dy×2,2) ≤ raio` levam `dano × (1 − reducao)`; projéteis INIMIGOS comuns que entram no raio somem, menos os com `projetil.atravessa` ou `explode`; uma por dono; some no fim, na morte do dono e em `limparCombate`; visual em código, folha `fx:barreira`).
  `Projetil.atacante` e o centro da explosão (`explodir`) ganharam `dono` (o Lutador que atirou; usado pelo contra). `avancoAte` (quadros, padrão `ativo`): o `avanco` se espalha só pelos primeiros `avancoAte` quadros da parte ativa — o resto do ativo fica parado, para o último acerto de uma `investida` caber mesmo com o alvo no fim do alcance (Investida com Kunai: ativo 44, avancoAte 32). Execução (`executa`) dentro da Barreira passa inteira. Buff novo `defesa` (multiplica o atributo `defesa` em `recalcularDef`).
  Passiva (campo do personagem, fora de `golpes`): `passiva: { nome, vidaAliado (0.3), buffs, defesa, antiInterrupcao }`. Liga quando algum aliado VIVO (outro jogador ou parceiro) está com vida ≤ `vidaAliado`; sem aliado vivo vale a própria vida. Os `buffs` e `defesa` entram como fonte própria (`Modos.buffs()` os MULTIPLICA aos da forma/amplificação); `antiInterrupcao`: golpe que não derruba tem essa chance, por acerto, de só tirar vida (sem `dano`, sem empurrão, sem status) quando o dono está em pé e fazendo algo. HUD: `lutador:forma` com `tipo: "amplificacao"`, `id: "instinto"`, `tempo: 1`, `tempoMax: 0` ao ligar e `tempo: 0` ao desligar (também em `limparCombate`); dica "<nome>!" ao ligar.
  Iruka: U Determinação do Professor (superarmadura), L Substituição, FJ Combo Chūnin, CJ Chuva de Shurikens, BJ Kunais Explosivas em Sequência, FK Investida com Kunai, CK Contenção, BK Barreira; golpe local `contraSubstituicao`; sem amplificação, forma ou secreto (`I+O` não faz nada). Os golpes antigos (Chuva de Kunai, Leque de Shuriken, Kunai) saíram.
  **Slots do Naruto mudaram:** CJ Clone Subterrâneo, BJ Oiroke, FK Arremesso de Clone, BK Rasengan; na forma U Rugido, L Braço da Raposa, FJ Fúria das Garras, CJ Garra Subterrânea,
  BJ Varredura da Cauda, FK Investida Bestial, CK Ascensão da Raposa, BK Rasengan Carmesim.
  **Lote 16 (2026-12-05) — moveset do Dosu** (`docs/SPEC_dosu_moveset.md`, teste `tools/testes/dosu_moveset.js` → `testarDosu()`; código novo em `src/combat/TecnicasDosu.js`). Campos novos:
  `danoGuarda` (golpe/projétil, padrão 1: golpe DEFENDIDO gasta `dano × danoGuarda` de guarda — `receberGolpe`),
  `empurraRadial: true` (o empurrão já sai do atacante para o alvo pelo `x`; o campo só decide o empate — alvo exatamente em cima vai para onde o atacante olha),
  onda em volta do corpo = `caixa.x` negativo (`x: -largura/2`; **não** existe `caixa.emVolta`),
  `projetil.rajada.cresce` / `.perde` (disparo *i*: raio/profundidade/alturaMax/escala × (1 + cresce·i), dano × (1 − perde·i), mínimo 0,1; o intervalo da rajada segue `velAtq()`),
  `anel: { raio (80), quadros (22), ondas (1), chao (false) }` (visual provisório de onda sonora no tique `inicio`; some se o dono morre),
  `explode` em golpe **corpo a corpo** (sem `projetil`): no último acerto, quem está no raio em volta do alvo leva um acerto extra (sub-evento `:x`); o alvo principal só o dano,
  status `surdez { duracao 2, valor 0.75, reaplicar renovar }` (velocidade de ataque × valor; `Lutador.velAtq()` = buff `velAtaque` × `status.multVelAtaque()`, vale para todo Lutador, IA e clones),
  `passiva.statusFinalizador: { tipo, duracao }` (acerto do dono que **derruba**, corpo a corpo ou projétil, aplica o status; `passivaDe` do Iruka só considera passivas com `vidaAliado/buffs/defesa/antiInterrupcao`).
  Projétil: formas `onda` e `onda_solo` (Graphics provisório).
  **Lote 17 (2026-12-05) — moveset do Zaku** (`docs/SPEC_zaku_moveset.md`, teste `tools/testes/zaku_moveset.js` → `testarZaku()`; código novo em `src/combat/TecnicasZaku.js`). Campos novos:
  `sopro: { largura (120), profundidade (30), x (0), forca (420), duracao (1 = só no tique inicio; >1 = quadros contínuos), desvia (false), arrasta (0), ajustavel (false) }` em golpe (zona à frente do dono, `x` negativo pega atrás) ou em projétil (zona = raio + 12 px enquanto voa).
  Itens no chão (`scene.itens`, sem dono), uma vez por corrente: `leve`/`arma` viram `Projetil` do dono (velocidade max(forca, 300), alcance 280, dano `item.dano ?? 30`); `pesado` com forca ≥ 400 vira `ItemArremessado` do dono (vx forca×0,6, vz 260), abaixo disso desliza forca×0,15 px. Item na mão não é afetado.
  `desvia`: projétil inimigo sem `explode`/`atravessa` que entra na zona troca de dono, inverte a direção e ganha evento e alcance novos. `arrasta` (px/s): empurra inimigos na zona sem estado de dano, segura-os 30 px antes do fim da zona; chefe × 0,4. `ajustavel`: cima/baixo move o centro da zona em y (±50 px, 120 px/s) e a caixa de dano acompanha.
  `projetil.rajada.ajustavel: true` (a cada disparo: frente → vx × 1,4 e alcance × 1,3; trás → vx × 0,5 e vz × 1,2).
  `encadeia` em golpe comum (fora de secreto): ao acabar, `usarGolpe(encadeia)` sem custo nem recarga (Impulso de Ar → `impulso_rajada`).
  Nota: o caixote/barril têm `vida: 3` em `data/stages/objetos.json`; uma onda que derruba só os racha (jarro/lanterna/arbusto quebram de uma vez).
  **Lote 18 (2026-12-05) — moveset da Kin** (`docs/SPEC_kin_moveset.md`, teste `tools/testes/kin_moveset.js` → `testarKin()`; código novo em `src/combat/TecnicasKin.js`). Campos novos:
  `imagens: { quantidade (2), quadros (40), distancia (40), alfa (0.45), segue (false) }` (golpe; no tique `inicio` cópias translúcidas do sprite da dona surgem em volta e somem em fade; sem colisão, sem vida, fora de toda lista de alvos; `L.imagens`; somem na morte e em `limparCombate`),
  `armadilha.acerto: { dano, derruba, status?, atordoamento? }` + `armadilha.forma: "fio"` (estende o Lote 14: o 1º lutador inimigo que dispara leva só esse acerto, sub-evento `:f`, e o fio some; se o acerto não pegar o fio continua; sem `acerto` explode como antes),
  `sinos: { pontos [60,120,180], duracao (5 s), intervalo (60), raio (45), dano (6), atordoamento (16) }` (sinos parados no chão, entidades em `L.projeteis`; 1º pulso `intervalo` quadros depois de cravar; pulso pega lutador inimigo com z ≤ 30 no raio: comum vai a `dano` com `atordoamento`, chefe só leva o dano; sub-evento `:s<i>:<k>`; novo uso troca o conjunto),
  `prisao: { alcance (220), max (3), raio (40), segundaEm (36), segundo: { dano, derruba, lanca? } }` (golpe sem caixa: até `max` inimigos à frente — dx ≥ −8, |dy| ≤ 40 — levam o acerto do golpe `:g<i>` e, `segundaEm` quadros depois pelo relógio do golpe com `velAtq`, o `segundo` `:g<i>b`; interromper a dona cancela o 2º; o golpe precisa durar mais que `segundaEm`; `L.prisao`).
  Secreto `tipo: "estado"` com `imagens: { quantidade, distancia, alfa, disparo: { intervalo, golpe }, final }`: imagens que seguem a dona e disparam o golpe local da posição delas no inimigo mais próximo (até 1,3× o alcance); no fim **por tempo** cada imagem e a dona soltam o golpe `final` (evento único por alvo, sem interromper a dona); morte/`limparCombate`/troca apagam sem pulso. Passo do comando: `tras`.
  `projetil.forma: "senbon"` (agulha 14×2 em código, alinhada à velocidade).
  **Lote 19 (2026-12-05) — moveset jogável do Orochimaru** (`docs/SPEC_orochimaru_moveset.md`, teste `tools/testes/orochimaru_moveset.js` → `testarOrochimaru()`; código novo em `src/combat/TecnicasOrochimaru.js`). Campos novos:
  `projetil.forma: "serpente"` (cobra em código do dono à cabeça) + `projetil.recolhe: true` (no alcance ou no 1º acerto sem `atravessa` volta ao dobro da velocidade até o dono e some; na volta vira `entidade` e não acerta; o alcance conta do `saidaX`),
  `serpentes: { quadros (30), quantidade (4), altura (50) }` (só visual: serpentes saindo do chão sobre a caixa no tique `inicio`; entidade em `L.projeteis`),
  `serpenteGigante: { telegrafo (24), largura (320), profundidade (40), quadros (40), dano, derruba, lanca?, sprite ("serpente_gigante") }` (entidade em `L.projeteis`, sem colisão e fora das listas de alvo; faixa a partir do x do dono; a cabeça varre a faixa e cada inimigo leva `:sg` quando alcançado; segue se o dono for interrompido; some com a morte do dono — já com `vida ≤ 0` — e em `limparCombate`; uma por dono; usa as anims `serpente_gigante:*` × 1,6 ou Graphics),
  amplificação `aoLigar: { cura (fração da vida máx.), limpaStatus }` (no ligar: cura e `status.limpar(NEGATIVOS)`; visual pele velha; não roda com `?forma=`), usado com `umaVezPorFase`,
  invocação autônoma (secreto `tipo: "invocacao"`, `duracao` no nível do modo): `invocacao.figuras: true` (caixões e silhuetas com nome em vez do corpo do sapo), evento da `linhaTempo` com `quem` (nome da figura), `mira: "inimigo"` (área centrada no inimigo vivo mais próximo do dono, travada no telégrafo; sem inimigo, à frente) e visuais `"raizes"` e `"agua"`; a invocação acaba se o dono morre. Desvio decidido da spec: o 1º ataque de raízes do Hashirama não derruba nem lança (só dano + `amarrado`, que não pega em quem acabou de cair); os outros 5 derrubam.
  **Lote 20 (2026-12-05) — Orochimaru CHEFE da Floresta** (`docs/SPEC_orochimaru_chefe.md`, teste `tools/testes/orochimaru_chefe.js` → `testarOrochimaruChefe()`; código novo em `src/combat/ChefeOrochimaru.js`). Campos novos:
  `comoChefe: { atributos, ia, golpes, resistencias, transformacoes }` (raiz do personagem em `data/golpes/<id>.json`): mesclado por cima da ficha **só** quando o Lutador nasce com `opts.chefe` (onda de chefe); o jogável não muda.
  `ia.cerebro: "orochimaru"` (`IAInimigo` cria o cérebro do chefe; quando ele conduz o quadro, o `decidir` genérico é pulado). `Modos.ativar(id, { silencioso: true })` liga um modo pela IA (sem requisito, custo, recarga nem tempo); forma com `silenciosa: true` não tem brilho, tremor, dica nem tinta.
  Golpe: `aviso: { quadros, cor? }` (desenho translúcido no chão da área que vai acertar, durante os primeiros `quadros` do `inicio`; nenhum dano antes) e `naAlvo: true` (a caixa nasce centrada na posição do alvo gravada no começo do aviso). `L.pisoVida` (vida mínima até a fuga; vale em `receberGolpe` e após status/perigos).
  Fluxo do chefe: forma `disfarce` (kit da Grama, prefixo `disfarce_`) até 70% → revelação invencível (anim `disfarce_revelar`, dica) → revelado com recargas próprias (U 7, BK 8, BJ 9, CK 14 s) → aos 30% `fase:cenario { nome: 'orochimaru30' }` e `SerpenteFundo` (mordida/varredura/pancada sinalizadas, sub-eventos `:sf<k>`) → aos 10% fuga (anim `fuga`, `EV.CHEFE_FUGIU { id }`, `L.fugiu`, `L.destruir()`). No máximo 2 ataques maiores ativos ao mesmo tempo. Golpes de chefe com `custoChakra: 0`.
  **Ajuste à arte do Orochimaru (2026-12-05, depois do Lote 20):** `projetil.invisivel` / `serpentes.invisivel` (só colisão/evento quando a anim do golpe tem tira própria; sem tira volta o desenho em código), `golpe.animAtraso` (quadros: a tira começa depois — aviso do chefe antes do corpo), `golpe.fxAcerto: "fx:<nome>"` (folha no corpo do alvo a cada acerto), `projetil.sprite` também na forma `serpente`, visual `serpentes` usa `fx:orochimaru_serpentes_chao` quando existe; serpente invocada e SerpenteFundo usam `fx:orochimaru_gigante_morder/varredura/pancada` (pico alinhado ao acerto; Graphics só de reserva). Sen'ei Tajashu agora é caixa em volta (x −90, largura 180), sem projétil. Durações = tira (`quadros ÷ fps × 60`); tabela no SPEC_orochimaru_moveset §8.
  **Lote 21 (2026-12-05) — moveset do Kakashi Shippuden** (`docs/SPEC_kakashi_moveset.md`, teste `tools/testes/kakashi_moveset.js` → `testarKakashi()`; código novo em `src/combat/TecnicasKakashi.js`). Campos novos:
  `projetil.persegue: { giro (240°/s), alcanceBusca (320), atraso (6) }` (vira para o inimigo vivo mais próximo; alcance medido pelo caminho percorrido), formas `"lobo"` e `"dragao_agua"` (código), `cabo: { ate }` (linha elétrica entre a mão e o `ajudante`),
  `cloneExplosivo: { atraso, explode {raio, dano, empurrao, status?} }` (cópia do sprite no ponto de saída, sem colisão e fora das listas de alvo, explode `:ce`), `prisao.visual: "ninken"`, status `enterrado` (4 s, preso, controle, imune 6, reaplicar ignorar; chefe pela tabela/`contraChefe`),
  amplificação `drenoChakra` (chakra/s; ao zerar desliga com dica; repetir o comando desliga a amplificação ligada), buff `janelaDefesa` (multiplica a janela do Kawarimi e do contra; a "precisão" do design não tem efeito — o jogo não tem erro de acerto),
  passiva `copia: { acrescimoCusto (0.2) }` (com marca `sharingan` ativa, Kawarimi bem-sucedido contra golpe ninjutsu inimigo — `projetil`, `explode` ou `custoChakra > 0`, sem `naoCopiavel`/`kekkeiGenkai`/`cla`, fora de secreto/forma/invocação — guarda `L.copia` e dá a dica "Copiado: <nome>"; **Defesa+Jutsu (I+L)** → `L.usarCopia()` usa uma vez, custo × 1,2),
  secreto `encerra: [ids]` (desliga esses modos ao acabar) e golpe `kamui: { alcance (300), raio (90), quadros (100), puxa (140), acertos (6), dano (22) }` (vórtice com mira automática; puxa, chefe × 0,3; comum que morre é engolido — `engolido`, sem corpo, conta derrotado; chefe nunca morre por ele; absorve projéteis inimigos e quebra frágeis no raio). `Modos.ativo(id, semAmp)`.
  Golpe novo marcado `naoCopiavel: true` não pode ser copiado (use em kekkei genkai/clã de inimigos). A explosão do `cloneExplosivo` sempre derruba e quebra defesa (como todo `explode`). A cópia também recusa golpes `tipo: 'arremesso'` (item arremessado). Marcados `naoCopiavel` (2026-12-05): Espelhos de Gelo do Haku, Tsukuyomi, Caixão/Funeral de Areia, Furacão da Folha e Lótus Primária.
  **Folhas do Kakashi (2026-12-06, `docs/SPEC_kakashi_fx.md`):** formas `lobo` e `dragao_agua` aceitam `projetil.sprite` (com `persegue` o sprite gira pela velocidade); `cabo` usa `fx:cabo_raio` cortado/repetido (nunca esticado); Ninken `fx:ninken` (segura o penúltimo quadro enquanto o alvo está amarrado); Kamui `fx:kamui` (abre, laço nos quadros cheios, fecha); Raikiri pelo `brilho.sprite` (`fx:raikiri`). Campo novo de personagem **`olhos: { sharingan, mangekyo, pos: { <tira>: [[x,y]|null,...] } }`** (Frente 1): centro do olho por quadro da tira (192×136); com a marca `mangekyo` (prioridade) ou `sharingan` desenha a folha em `x + olhar·(px−96)`, `yTela − (132−py)`; null = não desenha; sem `olhos`, os olhos em código de antes. Tamanhos e quadros sempre lidos da folha; sem a folha, o desenho em código continua. **Kamui refeito (2026-12-06, usuário reprovou o disco roxo):** com WebGL é uma distorção em espiral do cenário (PostFX `KamuiSwirl` em `src/combat/KamuiDistorcao.js`, na câmera principal só durante o golpe), raio ~70 px, centro no peito (y − z − 45); abre, gira enquanto puxa e fecha num ponto. Comum engolido gira e encolhe até o centro (~30 quadros; o KO conta na hora). Sem WebGL: `fx:kamui` sem achatar. **Ajustes do Kakashi por queixa do usuário (2026-12-06):** `golpe.fxTira: [{chave, de, ate, x, y, origemX?, reserva?, anim?, depth?}]` (folha tocada quando a tira do golpe chega ao quadro `de`; usado no sopro do Katon); `golpe.explode` ganhou **`x`** (centro da área à frente do centro da bola, para bola grande) e **`fx` / `fxX` / `fxY`** (folha própria da explosão em x + fxX·olhar, y − z − fxY, espelhada, no lugar de `fx:explosao`; Katon gigante do Kakashi: `fx:explosao_fogo`); `projetil.visual: {x, y, alcance?, crescer?}` (`crescer: {de, px}`: a folha nasce na escala `de` e chega a 1 em `px` percorridos, ease-out, traseira presa; só visual, caixa igual) (só o desenho do projétil nasce deslocado e volta ao trajeto real em `alcance` px; caixa igual); `fxGolpe` com `chao`/`atras` (selo `fx:selo_kuchiyose` do Ninken); `brilho.pontos: { <anim>: [[x,y]|null,...] }` e `cabo.pontos: { <anim>: [...] }` (ponto por quadro da tira 192×136, mesma conversão de `olhos`; sem lista = ponto fixo); `golpe.cruzamento: {distancia?, profundidade, margem, alturaMax}` com `avanco`/`avancoExato` (Raiden novo: Kakashi e clone correm `avanco` px (300) em sentidos opostos e se cruzam; a distância é limitada ao espaço livre à frente do dono (`limitesX`, mín. `cruzamento.distanciaMin` 60) para o clone não nascer fora da tela; o cabo entre as mãos dá 1 acerto por inimigo entre os dois, sub-evento `c<n>`).

## 2. Fase — `data/stages/<id>.json` (Frente 2)

```jsonc
{
  "id": "floresta_konoha_noite", "nome": "Floresta de Konoha", "subtitulo": "...",
  "largura": 1600,                         // px do mundo
  "chao": { "yMin": 250, "yMax": 345 },    // faixa andável (profundidade) em px da tela 640×360
  "ceu": ["#070b22", "#1d2752"],           // degradê de fundo (sempre desenhado)
  "camadas": [                              // PNGs; sem camadas aparece o cenário provisório
    { "imagem": "assets/stages/floresta_konoha_noite/fundo.png", "rolagem": 0.2, "y": 0 },
    { "imagem": "assets/stages/floresta_konoha_noite/chao.png", "rolagem": 1, "y": 200 },
    { "imagem": "assets/stages/floresta_konoha_noite/frente.png", "rolagem": 1.3, "y": 300, "frente": true }
  ],
  "corLonge": "#101a2c", "corPerto": "#0b1420", "corChao": "#26331f",   // só para o provisório
  "musica": null, "miniatura": null,       // caminhos opcionais
  "tempoPar": 150, "recompensa": { "ryo": 200, "bonusPrimeiraVez": 300 },
  "requisito": { "fase": "campo_treinamento" },
  "ondas": [
    { "gatilhoX": 340, "inimigos": [ { "id": "ninja_renegado", "qtd": 3, "lado": "direita|esquerda|ambos", "dentro": false, "multVida": 1 } ],
      "chefe": false, "fala": { "quem": "Mizuki", "texto": "..." } }
  ]
}
```
Camadas são `tileSprite` com rolagem horizontal (repetem). A fase acaba quando a última onda é limpa.
`data/stages/index.json`: `{ "fases": [ids na ordem do menu] }`.

**Acréscimos de 2026-12-02 (Frente 2, todos opcionais e compatíveis):**
- Camada: `"alfa"` (0–1), `"x"` (deslocamento inicial em px), `"velocidade"` (px/s de movimento próprio, p.ex. nuvens). A posição da textura é arredondada ao pixel.
- `"clima"`: `{ nevoa: {cor, alfa, frente, velocidade, altura}, chuva: {intensidade, angulo, relampago, cor}, vagalumes: n, folhas: {qtd, cores[]}, tom: {cor, alfa} }` — desenhado em código por `src/stages/Clima.js`.
- `"objetos"`: `[ { tipo: "caixote"|"barril"|"jarro"|"lanterna", x, y, conteudo: "ryo"|"ramen"|"pilula"|"aleatorio"|"nada", valor? } ]` — quebráveis por golpes do jogador (`src/stages/ObjetosCenario.js`). Tipos, arte opcional e valores dos itens em `data/stages/objetos.json` (carregado no `preload` da StageScene, sem passar pelo núcleo). Ramen cura 30% da vida (emite `lutador:vida`), pílula dá chakra (emite `lutador:chakra`), Ryō vai para as estatísticas.
- Camada: `"repetir": false` (marco único na posição `x` do plano da camada, parallax pela `rolagem`), `"ordemY"` (profundidade junto dos lutadores = PROF.LUTADORES + ordemY),
  `"animacao": { "quadros": n, "fps": f }` (a imagem é uma tira horizontal de n quadros iguais).
- **Fase em partes** (2026-12-02, opcional): `"partes": [ { nome, largura, camadas, chao?, ceu?, clima?, ondas, objetos }, ... ]`.
  Cada parte é um mapa próprio (o que faltar vem do topo da fase; `chao` é mesclado). Vencida a última onda da parte, o jogador anda até a
  borda direita → fade → próxima parte (mesma vida/chakra/estatísticas). `fase:onda` passa a numerar a missão inteira (ex.: 7/11).
  As imagens das partes são carregadas pela StageScene (não pelo Boot). **Para a Frente 3:** o topo da fase continua com `nome`,
  `tempoPar`, `recompensa`, `requisito`, um resumo `ondas` (todas as ondas, para contagem/chefe) e `camadas` (miniatura); `largura` = soma das partes.
- **Cenário que joga** (2026-12-02, Fase A, tudo opcional, na fase ou na parte):
  - inimigo da onda: `"entrada": "porta" | "cima" | "agua" | "nevoa" | "arbusto" | "roteiro" | "poca"` (+ `"x"` no mundo para porta/cima/água/arbusto;
    `poca`: `"x"`,`"y"` = centro da poça no mundo — salta de dentro dela com respingo grande e tremor) — `src/stages/StageScene.js` (entrarPeloCenario).
    Arena: inimigo vivo a mais de 300 px fora da tela volta pela borda (`limitar`; o chefe guardado pelo roteiro fica de fora).
  - `"perigos"`: `carga` (acertar → cai e derruba quem estiver embaixo; `cordaY` opcional = y de tela onde a corda começa, padrão 40), `fogo` (queima ao encostar), `vao` (buraco: quem é **derrubado** nele cai;
    inimigo = nocaute, jogador = −15% da vida e volta). Depois de `chao.xMax` é queda automática. `src/stages/Perigos.js`.
  - `"itensChao"` (por parte): itens soltos para pegar, criados com `ItemChao.criar` da Frente 1 → `[{ "tipo": "leve"|"pesado"|"arma", "id", "x", "y", "dano"?, "usos"?, "forma"? }]` (`scene.itens`). A faísca provisória de acerto da fase some quando existe `fx:impacto`.
  - `"eventos"` (por parte; `src/stages/Eventos.js`) — o mapa acontece sozinho; cada evento começa quando um jogador passa de `x`:
    `alarme` (`lanternas: [[x,y]...]` acendem uma a uma + `fala`), `silhuetas` (ninjas correndo nos telhados ao fundo; `y`, `intervalo`, `qtd`, `atras`),
    `chuvaKunai` (marca vermelha no chão perto do jogador e, após `aviso`, kunais caem ferindo todos no `raio`; `ate`, `soOnda`),
    `chegadaChefe` (`telhadoX/Y`, `fala`, `fuuma`: o chefe da onda com `"entrada": "roteiro"` aparece no telhado, arremessa a shuriken gigante com aviso na faixa e salta),
    `ferido` (figurante em folha que diz `falaMetade` quando o chefe perde metade da vida),
    `acompanhante` (quem é escoltado, ex. Tazuna: `{folha,larguraQuadro,alturaQuadro,andar,escondido,x,y,distancia,falasEsconde}` — anda atrás dos jogadores
    e, a cada onda, corre para a beira da tela e se agacha; decorativo, não leva golpe), `passantes` (figurantes em folha cruzando a calçada ao fundo:
    `{folha,larguraQuadro,alturaQuadro,quadros,y,intervalo,velocidade,x,ate?}`), `corrente` (enquanto há chefe vivo: faixa de aviso na linha de um jogador
    e a corrente `imagem` varre o chão — pular desvia; `{intervalo,aviso,dano,velocidade,fala?,altura?,girar?,soOnda?,x?}`: com `soOnda` vale durante
    as ondas depois de `x`, `girar` + `altura` = espada do Zabuza girando na altura do peito) e `fala` (`{x,texto,segundos}`, uma vez).
    **2026-12-14 (Frente 5):** `placar` (`{x,y,largura?,cor?,texto?}`, x/y = centro da tela do placar no mundo): texto em fonte `pixel` acima das camadas do fundo,
    `???` / `VS` / `???` até a 1ª onda com `fala` (`EV.ONDA`: `<JOGADOR>` / `VS` / `<QUEM DA FALA>`) ou o chefe entrar (`EV.CHEFE`: `<JOGADOR>` / `VS` / `<CHEFE>`, nomeCurto ou 1º nome), piscando ao trocar. Arena da Torre.
    `ferido` aceita `comChefe` (só aparece, com respingo e `fala`, quando o chefe entra na luta), `atras` e `fps`; `passantes` aceita `atras`, `alfa`, `semSombra`.
    Bichos do `ambiente` aceitam `folha` (outra arte com as medidas do tipo, ex.: coelho branco).
  - Rodada 1 dos juízes (2026-12-03, `docs/rubrica_cenarios.md`): camadas soltas (`repetir:false`, sem `loop`) ganham **sombra de contato automática**
    quando a base pousa no chão (y 190..fim do chão, rolagem 1; `semSombra: true` desliga) e **variação automática** quando a mesma imagem se repete
    na parte (espelhada / escala 0,86–0,95 / tom; `escala`, `tom`, `espelhar` mandam, `fixo: true` desliga). Plantas (`frente` e nomes capim/junco/
    samambaia/folhagem/arbusto/sebe/galho) **balançam ao vento** (`balanco`: graus, 0 desliga). Quebráveis alternam espelhados (`espelhar` no objeto manda).
    Campo novo **`decalques`** (fase ou parte; `src/stages/Decalques.js`): `{ imagens, porMil, semente, evitar: [[x0,x1]] }` — manchas, pedrinhas, tufos e
    gravetos espalhados na faixa andável (sorteio fixo). Camada **`franja`** (`tools/cenarios/gerar_franja.py`) cobre a linha y=198 do paredão.
    Bichos: coelho e sapo em escala 2 (`escala` no bicho manda). Sombra: `src/stages/Sombra.js` (`sombraContato`).
  - Rodada 4–5 dos juízes: **partes com fundo próprio** saem de uma âncora extra (`tools/cenarios/kit_parte.py <fase> <ancora> <suf> <base> <x0> <x1> [marco:...]`
    → `kit/mata<suf>.png`, `kit/chao<suf>.png`, marcos únicos); `gerar_franja.py <fase> [semente] [suf]`; `chao_largo.py` (chão ladrilho + espelho);
    `gerar_calcada.py`; marcos recortados em pixel art por `recorte_organico.py` (alfa só 0/255). Decalques podem trazer manchas grandes
    (`kit/decal_mancha_g1/g2.png`). Quebráveis novos em objetos.json: `sacos`, `cesto_peixe`, `lenha`, `balde`, `caixa_pano`. Névoa do `Clima.js`
    quantizada com pontilhado Bayer. Halo das lanternas do evento `alarme` é textura pontilhada (`cen:halo_pontilhado`).
    Textura da névoa gerada com a altura da faixa (`clima:nevoa<altura>`). Evento `ferido` com `comChefe` aparece de uma vez (sob o respingo).
  - Perigos `selo` (`{x,y,alt,raio,dano,aviso,gatilho}`: pisca quando alguém chega perto e explode em área; um golpe detona na hora) e `corda`
    (`{x,y,largura,dano}`: quem pisa, jogador ou inimigo, cai; fica solta depois). Arte em objetos.json → `perigos` (`selo`, `selo_aceso`, `corda`, `corda_solta`).
  - `"ambiente"` (por parte; `src/stages/Ambiente.js`) — cenário vivo estilo Castle Crashers: `"bichos"` (`passaro`/`coruja` pousados que voam, `coelho` que foge,
    `sapo` que pula na água; `{tipo,x,y,espelhar?}`), `"vento": {intervalo:[a,b], folhas}`, `"cameo"` (figurante em folha `{folha,larguraQuadro,alturaQuadro,quadros,x,y,espelhar?,raio,fala?}`
    que some em fumaça quando o jogador chega perto) e `"interativos"`: `arvore` (`{x, solta?, ninja?, copa?}` — sacode, solta item no 3º golpe ou um inimigo
    escondido despenca no 2º), `alvo` (`{x, ryo?, camada?}` — só item arremessado/projétil conta; 3 na missão = +100 Ryō e segredo), `esconderijo` (`{x, solta}` — bater solta o item).
    Os interativos entram na lista de alvos do jogador (StageScene) e devolvem `false` (sem combo).
  - Entrada nova `"arbusto"` (inimigo pula de trás da cerca/moita, com `fx:cen_folhas`) e, em qualquer grupo, `"fxEntrada": {chave, y, escala, ancora, tremor}`.
  - Perigo `tronco` (`{x,y,imagem,dano,alcance}`): golpe faz ele rolar derrubando inimigos. Quebrável com `"imagemRestos"` (fica no chão) e tipos `arbusto`/`boneco_palha`;
    item `guizo` (não some; 2 guizos = +300 Ryō e segredo). Estatísticas novas: `guizos`, `alvosNaMosca`.
  - `"efeitos"` (por parte; `src/stages/EfeitosCenario.js`): efeitos de ambiente com folhas `fx:<chave>` → `{ "fx", "x", "y" }` (laço parado) ou `{ "fx", "y", "de", "ate", "intervalo": [min, max] }` (toca de tempos em tempos num x sorteado na tela); opcionais `rolagem`, `escala`, `espelhar`, `alfa`, `atras` (nome da imagem de uma camada) e `ordemY`. Sem a folha, o efeito não aparece. `"sincronizar": true` faz laços lado a lado tocarem no mesmo quadro. Figurante `gaivotas` aceita `"fx": "fx:<chave>"` (usa a folha no lugar do desenho em código).
  - Vão com arte: `{ "tipo": "vao", ..., "imagem": "<png com o furo transparente>", "furo": [x, y, l, a] }` (a imagem estica para o furo cobrir o vão; água `fx:cen_agua_vao` embaixo). Fogueira usa `fx:cen_fogueira` + `fx:cen_fumaca_sobe`; respingo `fx:cen_respingo`; carga quebrando `fx:cen_lascas` + `fx:poeira`.
  - `data/stages/objetos.json`: por tipo, `imagemRachado` (textura depois do 1º golpe) e `fx` (folha tocada ao quebrar); bloco `perigos` com a arte dos perigos (`perigo:<nome>`, ex.: `carga`). Arte comum a várias fases em `assets/stages/_comum/`.
    **Para a Frente 1:** os perigos chamam `Lutador.receberGolpe(atacante, golpe)` com um atacante falso `{ x, olhar, equipe:'cenario', id:'cenario', def:{atributos:{ataque:100}} }`.
  - `"figurantes"`: `gaivotas` (código) ou `sprite` (folha animada, anda/balança, sem colisão). `src/stages/Figurantes.js`.
  - objeto `"secreto": true`: só quebra com golpe forte ou jutsu.
  - `clima.nevoa.esconde: true`: inimigos furtivos (`ia.furtivo` ou id com "nevoa") ficam quase invisíveis longe dos jogadores.
  - Onda de chefe: a câmera aproxima 1,12× por ~1 s.
  - `estatisticas` ganhou `segredos` e `quedas` (inimigos jogados no vão/mar). Atalho de teste: `?parte=N` abre a missão na parte N.
- `chao.xMin` / `chao.xMax` (opcionais): limites reais do chão para os JOGADORES (ex.: ponta inacabada da ponte). Inimigos não são limitados.
- Camada `repetir:false` aceita `"espelhar": true` (vira o módulo na horizontal: varia uma repetição sem arte nova).
- Camada `repetir:false` aceita `"sombra": { "x": dx, "l": largura }`: sombra de contato no pé do item (dx e largura medidos nas últimas linhas do desenho; respeita `espelhar`).
- Onda: `"itens": [ { tipo, x (0–640, relativo à tela travada), y?, valor? } ]` caem do céu quando a onda começa (ideia do Stage Mode do LF2/NTSD).
- `"_chefePlanejado"` numa onda de chefe: id do chefe definitivo que ainda não existe (a onda usa um substituto até a Frente 1 entregar).
- `estatisticas` ganhou `ryoColetado`, `itensColetados`, `objetosQuebrados`. **Para a Frente 3:** o Resultado deve somar `ryoColetado` ao Ryō da missão (hoje só aparece nas estatísticas).

## 3. Eventos — `src/core/EventBus.js` (combate/fase → interface)

| Evento | Dados | Quem emite |
|---|---|---|
| `jogador:entrou` | indice, id, nome, nomeCurto, cor, retrato (chave de textura ou null), vida, vidaMax, chakra, chakraMax | StageScene |
| `lutador:vida` | equipe, indice, id, vida, vidaMax, chefe | Lutador |
| `lutador:chakra` | indice, chakra, chakraMax | Lutador (só jogadores) |
| `lutador:combo` | indice, golpes | Lutador |
| `lutador:ko` | equipe, indice, id, chefe | Lutador |
| `fase:chefe` | id, nome, vida, vidaMax, `grupo?`, `nomeGrupo?` | StageScene (1 evento por chefe; ver §7 sobre barras) |
| `fase:onda` | numero, total | StageScene |
| `fase:avance` | — | StageScene ("VAI ▶") |
| `fase:dica` | texto, segundos | StageScene / Lutador |
| `fase:fim` | vitoria, faseId, estatisticas | StageScene |

## 4. Cenas (chaves do Phaser)
`Boot → Title → MainMenu → CharacterSelect → StageSelect → Stage (+ Hud, Pause) → Results`, mais `Shop`, `Challenges` e `Options`.
*(2026-12-02: cena `Options` registrada em `src/main.js`; recebe `{ voltarPara }` opcional. `StageSelect` aceita `{ personagem, faseId }` (foco), `Shop` aceita `{ foco, voltarPara }`.)*
`Pause` é lançada pelo StageScene (ESC) **ou** pelo Hud (START do controle); "recomeçar" reinicia `Stage` com o mesmo `settings.data`.
`Stage` recebe `{ faseId, personagens: [id, ...] }`. `Results` recebe `{ faseId, personagens, estatisticas }`.
`estatisticas`: tempo (s), danoRecebido, vidaMax, maiorCombo, inimigos, jutsusUsados, vitoria, ryoColetado, itensColetados, objetosQuebrados.

## 5. Save — `src/meta/Save.js` (Frente 3), localStorage `naruto-chronicles-save`
`{ versao: 2, ryo, liberados[], fases{ id: { concluida, melhorRank, melhorTempo } }, desafios{ id: true }, totais{ inimigos, fasesConcluidas, ryoGanho, partidas }, opcoes{ volumeMusica 0..1, volumeEfeitos 0..1, tremorTela bool, reduzirMovimento bool, margemTela 0..0.1 } }`.
*(2026-12-02: `reduzirMovimento` (padrão = prefers-reduced-motion do sistema) e `margemTela` entram sozinhos pela mescla com o padrão; sem mudar a versão.)*
*(2026-12-02, v1 -> v2: `totais.partidas` e `opcoes.tremorTela`. `Save.carregar()` migra sozinho; save ilegível vai para `naruto-chronicles-save:corrompido`.)* API nova: `Save.opcoes`, `Save.definirOpcao(chave, valor)`; em Desbloqueios: `calcularRankDetalhado`, `calcularRyoDetalhado`, `progressoDesafio`, `proximoObjetivo`.

## 6. Pacotes de assets soltos
`data/ui/assets.json` (Frente 3) e `data/fx/assets.json` (Frente 1):
`{ "imagens": { chave: caminho }, "folhas": { chave: { imagem, larguraQuadro, alturaQuadro } }, "audios": { chave: caminho }, "fontes": { chave: { imagem, xml } } }`.
Em `data/fx/assets.json` as folhas `fx:<chave>` levam também `quadros, fps, laco, ancora` (ver §1, folhas de efeito).
*(2026-12-02: campo `fontes` (BMFont PNG + XML) carregado pelo BootScene com `load.bitmapFont`.)*

## 7. Interface comum (Frente 3) — o que as outras frentes podem usar
- **Fontes pixel** (todas com acentos do pt-BR, ō/ū inclusos): `pixel` (comum), `pixel_borda` (contorno preto, para texto sobre a luta),
  `pixel_negrito` (títulos, contorno preto, usar em escala 1/2/3), `pixel_forte` (negrito sem contorno, texto escuro sobre papel).
  Ex.: `this.add.bitmapText(x, y, 'pixel_borda', '120', 11).setTint(0xffe14d)` — a cor vem do `setTint`. Fonte de origem: `assets/ui/fontes/gerar_fontes.py`.
- **Sons de interface**: `ui:mover`, `ui:confirmar`, `ui:voltar`, `ui:erro`, `ui:carimbo`, `ui:moeda`, `ui:vai`.
- **Música da interface** (2026-12-02): `ui:musica_menu` toca no título, nos menus e no resultado (faixa global, volume = `volumeMusica`).
  Ela para sozinha quando o `Hud` é criado; a música da fase é da Frente 2 (`"musica"` no JSON da fase).
- **Opções do jogador**: ler `Save.opcoes.volumeMusica` / `volumeEfeitos` (0..1) ao tocar música/efeitos e respeitar `Save.opcoes.tremorTela` (false = não chamar `cameras.main.shake`).
  `Save.opcoes.reduzirMovimento` (true = evitar giros/balanços/deslizes e parallax exagerado; preferir esmaecer). `margemTela` só afeta o HUD.
- **Controle (gamepad)**: a interface lê `navigator.getGamepads()` direto (A confirma, B volta, Start pausa); não precisa de `input.gamepad` no `main.js`.
- **Lista de golpes** (2026-12-03, `src/ui/golpes.js`): montada do JSON do personagem + `SEQUENCIAS`/`BOTOES_CONTROLE` do combate. Aparece na Pausa
  (item GOLPES) e na seleção de ninja (L / (X) = ver golpes). Mostra `golpe.nome`, o comando (teclado e controle) e `custoChakra`.
  **Golpe secreto:** `"secreto": true` (ou `"transformacao": true`) no golpe → nome e comando aparecem como `?????`.
  (`carga.kyuubi` não existe mais desde 2026-12-04; modos I+O seguem §1.2) `carga.kyuubi` contava como transformação e era secreta, a não ser que tenha `"secreto": false`. (Frente 1 decide o que é segredo.)
  **Campo `comando`** (§1): se o golpe tem `"comando"`, a lista usa esse texto (`{ataque} {pulo} {defesa} {jutsu} {especial}` viram tecla/botão;
  `{frente} {tras} {cima} {baixo}` viram setas) no lugar do comando calculado. Golpe com `comando` que não é de sequência entra na lista mesmo
  sem estar entre as chaves conhecidas. Bote, Giro baixo, Soco no ar e Giro no ar (GOLPES_PADRAO) aparecem para todo ninja do jogador
  (Bote/Giro baixo só se o `ataque2` tem `proximo`), com o texto padrão ou o do JSON. A janela pagina acima de 17 golpes (◀▶).

**Acréscimos de 2026-12-03 (pedidos do usuário: clones de 10 s e Rasengan carregável; Frente 1, opcionais):**
- **Clones que ficam lutando:** campo `clones.modo: "lutar"` (`src/combat/Clones.js`): `{ investida (quadros da corrida inicial, 30), duracao (quadros no campo, 600 = 10 s), passo (px/s),
  alcanceBusca (280), golpeLuta: { dano, atordoamento, pausa, ganhoChakra }, maxVivos (6) }`. Depois da investida cada clone procura o inimigo vivo mais próximo,
  anda até ele (os clones em par cercam pelos dois lados) e solta `ataque1 → ataque2 → ataque3` com os tempos dos golpes do dono (o 3º derruba); sem inimigo, fica atrás
  do dono. Não é alvo dos inimigos. Estoura em fumaça ao fim da `duracao` ou se o dono cair. O reforço (Pulo de novo durante o jutsu) vale também nesse modo.
  No Naruto: `jutsu` e `sequencia_baixo_pulo` (dano 12 por golpe de clone).
- **Carga segurada:** campo de golpe `carga: { de (tique em que a preparação para), max (quadros para encher), limite (quadros até soltar sozinho), danoMax,
  empurraoMax, raioMax }` (`Lutador.atualizarCarga`). Se o jogador ainda segura o botão que fechou o comando (`Lutador.botaoCarga`, posto pelo `ControleJogador`
  com o Pulo; a IA nunca segura), o golpe para no tique `de` com a animação pausada, a esfera cresce e uma **barra de carga** aparece acima da cabeça
  (desenhada pelo próprio Lutador, profundidade `PROF.EFEITOS + 1`; azul enchendo, pisca branca/amarela quando cheia). Soltar (ou chegar a `limite`) continua o
  golpe com dano/empurrão/esfera multiplicados pelo nível 0–1. Sem segurar, nada muda. No Naruto: `sequencia_pulo` (Rasengan, D→Frente→Pulo segurando o Pulo):
  `de` 12, `max` 90 (1,5 s), `limite` 240, dano até ×1,6, empurrão até ×1,5, esfera até ×1,5. Opcionais (2026-12-03): `laco: { de, ate, q }` faz a animação
  circular pelos quadros `de..ate` (q tiques cada) enquanto segura, em vez de congelar; `retoma` é o quadro em que ela volta ao soltar (o do tique `de`, para o acerto
  não atrasar). No brilho `tipo:"rasengan"`, `oculto: [índices]` esconde a esfera nesses quadros da anim do golpe (mão ainda fechada), e `vortice: { raio, achatado }` (ou `false`) desenha o redemoinho de vento de chakra em volta da esfera na preparação e na
  carga (`Lutador.desenharVortice`; usa a folha `fx:rasengan_formacao` se existir). A Frente 3 pode trocar a barra por arte própria; o estado está em
  `Lutador.cargaAtiva` e `Lutador.cargaNivel`.
- **Arte do Rasengan:** a mão que segura a esfera na carga, na corrida e na estocada agora é a mesma; `brilho.pontos[4]` = [47,49] e `corrida.ponto` = [19,52].
- **Esfera do Rasengan do tamanho da palma:** folha nova `fx:rasengan_mao` (`assets/fx/rasengan_mao.png`, 6 quadros de 16×16, a mesma espiral da `fx:rasengan` reduzida);
  `Lutador.desenharRasengan` usa ela quando existe (a de 48 px só como reserva, reduzida a 16/45). Pedido do usuário: "o rasengan é pequeno e fica na palma da mão".
  A `fx:rasengan` grande continua disponível para outros usos (ex.: impacto).

**Barras de chefe e elenco na interface (2026-12-04, Frente 3, plano v0.2):**
- O HUD mostra **uma barra por chefe**, empilhadas no alto à direita (a fala desce abaixo delas quando há 2+). Equipe do Som = 3 eventos `fase:chefe` com `id`s
  diferentes → 3 barras. **Dupla com uma barra só** (Gōzu/Meizu): emita um `fase:chefe` por membro com o mesmo `grupo` (ex.: `"gozu_meizu"`) e `nomeGrupo`
  (ex.: `"Gōzu e Meizu"`); a barra mostra a soma das vidas e o carimbo DERROTADO! sai quando todos os membros caem. Emita os membros no mesmo instante
  (antes de qualquer um poder cair). Os eventos `lutador:vida` / `lutador:ko` com `chefe: true` e o `id` do membro alimentam a barra (nada mudou aí).
- **Elenco de 25 vagas:** `src/ui/elenco.js` lista o catálogo do DESIGN_v0.2 §4; quem ainda não está em `data/roster.json` aparece na seleção como "EM BREVE"
  (silhueta, não dá para escolher). Ao entrar no `roster.json` com o mesmo `id`, a vaga "em breve" some sozinha. Gōzu e Meizu usam o id `gozu_meizu` na vaga;
  se a Frente 1 escolher outro id, avise para ajustar a lista.
- **LIGADO em 2026-12-04 (formato adotado pela Frente 4, SPEC_comandos_formas D8):** o HUD precisa de dois eventos novos para mostrar tempo de forma/amplificação e status:
  `lutador:forma` `{ indice, nome, tempo, tempoMax, tipo: 'forma'|'amplificacao' }` (`tempo` em segundos restantes; `tempoMax` 0 = sem fim; `null`/`tempo: 0` apaga) e
  `lutador:status` `{ indice, equipe, id, status: [{ tipo: 'veneno'|'paralisia'|'lentidao'|'congelamento'|'sono'|'molhado'|'queimadura'|'bloqueio_chakra', tempo, tempoMax }] }`
  (lista completa a cada mudança; vazia = limpou). O ícone de cada status é desenhado com forma + letra (nunca só cor). Se a Frente 4 preferir outro formato, o HUD se adapta.
  O HUD escuta `lutador:forma` e `lutador:status` (pelo nome do evento, mesmo antes de `EV.FORMA`/`EV.STATUS` existirem). Detalhes de interface:
  `tempo` > 0 acende a faixa daquele `tipo` (forma = laranja, amplificação = azul, secreto = vermelho) com o nome, os segundos que restam e uma barra;
  `tempo` 0 (ou ausente) apaga; **`tempoMax` 0 com `tempo` > 0 = sem fim** (mostra só o nome). O HUD conta sozinho entre os eventos (e para quando a luta pausa);
  mande o evento de novo a cada segundo inteiro, como na spec, para corrigir desvio. Status: até 5 ícones por jogador (letra + cor + barra do tempo; `stacks` > 1 vira "V3").
  Letras: V veneno, P paralisia, L lentidão, G congelamento, Z sono, M molhado, Q queimadura, B bloqueio de chakra, D desorientação, ! distração, A amarrado (Lote 12). `lutador:contra` (EV.CONTRA) mostra "CONTRA!" abaixo da placa do jogador por ~1 s. Só jogadores
  (`equipe: 'jogador'`) têm ícones por enquanto. `lutador:recarga` e `lutador:comando` ainda não são usados.
- **Lista de golpes (golpes.js):** os 8 slots saem na ordem do design (U, L, Frente J, Cima J, Baixo J, Frente K, Cima K, Baixo K) e a última linha é "Recuperar chakra" (`{chakra}`).
  Segunda aba **MODOS** (só se o ninja tem entradas): `def.amplificacoes`, `def.transformacoes` (formas) e `def.secretos`, cada uma com `comando` (ou `passos`, que viram
  "Defesa+Chakra, passo, passo"); entrada sem `comando` nem `passos` não aparece; `secreto: true` vira "?????". Colunas: nome, teclado, controle, tempo/recarga (`duracao`/`cooldown` em s) e chakra.
  Golpes com `cooldown` mostram a recarga na mesma coluna. Marcador `{chakra}` vale em qualquer `comando`.

- **Rock Lee / Gaara / Itachi (Frente 4, 2026-12-06):** golpes em `data/golpes/<id>.json`, nomes de anim = tiras pedidas à Frente 1 (`ataque4`, `daisenpu`, `senpu`, `combo_juventude`, `shofu`, `rasteira_360`, `investida_relampago`, `kage_buyo`, `omote_renge`; `defesa_absoluta`, `rajada_areia`, `braco_areia`, `pilar_areia`, `sabaku_kyu`, `investida_areia`, `sabaku_soso`, `ryusa_bakuryu`; `contra_corvos`, `contra_corvos_golpe`, `gokakyu`, `combo_uchiha`, `chuva_shurikens`, `genjutsu_corvos`, `karasu_bunshin`, `hosenka`, `amaterasu`), com substitutos em `FALLBACK_ANIM`. Combo de 4 J (Lee) é só `ataque3.proximo = "ataque4"`; a direção no 3º Ataque (bote/giro_baixo/chute_forte) continua valendo depois do `ataque2`.

- **fx segurado (Frente 4, 2026-12-07):** `fxSegurado(scene, chave, x, y, { segura:[de,ate], soltar, pos, fecha, escala, origemX, alpha })` em `efeitos.js`. `fxGolpe` ganha `escala`, `origemX`, `alpha`, `noAlvo` (ponto do `naAlvo` ou último alvo acertado), `nosPresos` (alvos de `L.prisao`), `voa` (quadros), `segura`, `enquantoStatus`, `soltaEm`, `fecha:false`. `barreira.fx { chave, segura, x, y, alpha, escala }` troca o desenho em código; `contraPostura.fx` troca o tronco; `cloneExplosivo.explode.fx/fxEscala` troca `fx:explosao`. O selo da Contenção segura 4–5 pelo tempo do `amarrado`.

### Corvos do Itachi (Frente 4, 2026-12-07; `src/combat/TecnicasItachi.js`)

- **`ataque4` "Revoada de Corvos"** (`ataque3.proximo = "ataque4"`; o J3 deixou de derrubar): anim `revoada`, 4 projéteis `fx:corvo_voo`
  (`forma: "bola"` + `sprite`, `eventoProprio`), `variantes` com altura 44/58/30/38 e velocidade 420/380/340/300; o **mais lento (índice 3) derruba**,
  e por ser o último da lista também é o último a contar no quadro em que todos acertam juntos (à queima-roupa).
- **`golpe.teleCorvos: { alcance (260), distancia (34) } | true`**: no 1º quadro ativo o dono some num `fx:corvos_redemoinho` (q3–7), reaparece às costas
  do inimigo vivo mais perto (lado oposto ao `olhar` dele, preso em `limitesX` e na faixa do chão) com q0–2 na chegada; a caixa do golpe já confere ali.
- **`def.dispersao: { custo 25, recarga 8 (s), invencivel 40 (quadros), alcance 320, distancia 34 }`** (raiz do JSON de golpes): caído (`estado caido`, no ar ou no chão)
  + **Defesa segurada + Pulo** → Dispersão em Mil Corvos (no lugar da recuperação no ar). Fica de pé atrás do inimigo, invencível. Recarga em `L.dispersaoAte` (relógio).
- **`def.kawarimi.fx` / `.corvos`**: o Kawarimi toca `fx` (base no pé) + `corvos` × `fx:corvo_voo` em leque no lugar do tronco e da fumaça; a chegada vira q0–2 do redemoinho + 2 corvos.
- **`cloneExplosivo.explode.corvos: N`**: a explosão também solta N `fx:corvo_voo` em leque (Karasu Bunshin: 4).
- **Secreto `shunshin_corvos`**: `{defesa}+{chakra}, {frente}, {jutsu}` (passos `frente, jutsu`), custo 30, recarga 10 s, golpe com anim `contra_corvos_golpe` e `teleCorvos`.
- **Genjutsu dos Corvos** (`sequencia_baixo`): `fxGolpe` agora é `fx:corvos_redemoinho` nos presos, segura q3–5 enquanto dura a paralisia e toca q6–7 ao soltar.
- Ajudantes novos em `efeitos.js`: `fxTrecho(scene, chave, x, y, de, ate, op)` (toca só um trecho da folha) e `soltarCorvos(scene, x, y, n, dir, op)`.

### Haku, Zabuza e Mizuki jogáveis (Frente 4, 2026-12-07; `data/golpes/haku|zabuza|mizuki.json`)

- Nomes de animação = os de `docs/haku_zabuza_mizuki_jogaveis.md` §2/§3; enquanto a tira não existe, `FALLBACK_ANIM` usa ataque1/2/3 ou `jutsu`.
- Campos novos:
  - **`projetil.gravidade`** (px/s²): com `vz` inicial positivo o projétil voa em arco e some ao tocar o chão (Tsubame Fubuki, Fūma em Arco).
  - **`projetil.volta: true | { ...campos do golpe }`** (use com `atravessa`): no alcance dá meia-volta, pode acertar de novo (disparo novo,
    sub-evento `:volta`, com os campos do objeto, ex. `derruba`) e some ao passar pelo dono (Fūma Bumerangue; Arremesso da Kubikiribōchō).
  - **`golpe.teleporte: { alcance, distancia, fx }`**: o salto às costas do inimigo mais perto (o mesmo do `teleCorvos`) com outra folha
    (`fx:espelho_gelo`, `fx:nevoa`; sem a folha, fumaça).
  - **`golpe.henge: { duracao 2.5, mult 2 }`**: fumaça e corpo acinzentado; enquanto dura (`L.hengeAte`) a IA não o escolhe como alvo, e o
    1º golpe com dano sai com dano × `mult` e desfaz o disfarce.
- Armadilhas com `armadilha.acerto.status` (Chão Congelado: congelamento 3 s, até 2; Makibishi: lentidão 8 s, até 3).
- Zabuza: amplificação `kirigakure` (I+O, 20 chakra, 30 s, danoFisico 1,2 e movimento 1,15) e secreto `assassinato_silencioso` (requer `kirigakure`).
- Haku: secreto `makyo` (I+O → cima → baixo → L). Ambos são versões simples (golpe com área no alvo), não o modo controlado do DESIGN.
- Os três também são chefes/inimigos nas fases: agora usam o J novo (Haku 4 golpes, Mizuki 3 com `pancada_fuma` derrubando) e o L/U novos.

- `armadilha.sprite` (2026-12-07, Frente 4): chave de uma folha `fx:` (âncora base) desenhada no lugar da tag de papel; toca uma vez e fica no último quadro, pisca nos 2 últimos segundos. Sem a folha, volta à tag em código.

- `velAnim` (golpe, 2026-12-07, Frente 4): multiplica só a velocidade da tira do golpe (`anims.timeScale`), sem mudar `inicio/ativo/recuperacao`. Serve para golpe rápido com tira longa (cadeia da Kin).

- **2026-12-07 (Frente 4) — `encerraForma` com `final.golpe`:** a forma não cai mais no quadro em que o golpe final sai; cai quando ele acaba (ou é interrompido)
  (`ModosLutador.formaAposGolpe`). Assim a tira da forma (ex.: `s2_chidori_eclipse`) não vira o fallback da forma base. Secreto sem golpe final, troca e morte: como antes.

- **2026-12-07 (Frente 4) — `mergulho.pousoEm`** (tique do golpe): o mergulho começa em `inicio` e dura o que falta até `pousoEm` (corrigido pela velocidade de ataque),
  qualquer que seja a distância; sem ele, vale o antigo `distância / velocidade` (0,18–0,6 s). Usado no `chidori_eclipse` para o pouso cair no quadro da mão no chão.

#### Rastros de golpe e efeitos fx83–100 (Frente 4, 2026-12-07)
- **Rastro automático** (`src/combat/Rastros.js`, chamado em `Lutador.atualizarGolpe`): uma vez por golpe, no tique `inicio`, no centro da caixa, seguindo o lutador. Usa `fx:rastro_soco`, `fx:rastro_chute`, `fx:rastro_subida` e `fx:rastro_giro`; o giro fica em laço enquanto o golpe dura e some em fade.
  - **O tipo sai do nome de exibição** (`def.golpes[chave].nome`; no jogo, `golpe.nome` é a chave):
    - soco/jab/palma/punho/investida → soco;
    - chute/voadora/rasteira/joelhada → chute;
    - gancho/ascendente → subida;
    - giro/giratório/senpū → giro.
  - **Altura:** soco 50, chute 42, subida 52, giro 40. Nome com "baixo" ou "rasteira" → 14; nome com "alto" → +14.
  - **Ficam sem rastro:**
    - golpes com chakra, projétil, `fxGolpe`, clones, secreto ou arma de item;
    - nomes de kunai, senbon, agulha, espada, corte, garra, mordida, areia, amplificador, sônico, "de ar", bote, contra, cauda e pancada.
  - **Campo novo no golpe:** `"rastro": false` desliga; `"rastro": "<tipo>"` força o tipo; `"rastro": { tipo, x, y, escala, quadro }` posiciona à mão. A forma explícita vale também para jutsu e para golpe com `fxGolpe`.
- **Zaku:**
  - a corrente contínua (`sopro.duracao` > 1) usa `fx:ar_corrente`, esticada na largura da zona (`L.sopro.spr`); sem a folha, volta o desenho em código;
  - Bombardeio Aéreo: `explode.fx = fx:explosao_ar`;
  - Explosão de Pressão: `fxGolpe` com `fx:explosao_ar` (escala 1,5).
- **Kin:**
  - Senbons Sonoros: cada sino cravado é o sprite `fx:sinos` (escala 0,6, base dos sinos no chão; `Sino.spr`);
  - Prisão Sonora: `fx:anel_agulhas` em volta de cada preso, no diâmetro do `raio`; no estouro abre ×1,5 e some em 200 ms (`L.prisao.sprs`).
  - Sem as folhas, voltam os desenhos em código.
- **Lee:** Konoha Senpū (ataque4 e jutsu) e Daisenpū ganham `fx:folhas_konoha` no chão, mais o rastro giro.
- **Zabuza:** `fx:corte_espada_grande` no ataque1, no ataque3, na Guilhotina (tique 33) e nos 5 acertos do Combo do Espadachim. `fx:cratera` no ataque3, na Guilhotina e no pouso do Corte Ascendente e Queda.

#### Pacote do Itachi: corvo-shuriken, genjutsu, Mangekyō, Tsukuyomi e Susanoo (Frente 4, 2026-12-07)
- **Projétil com entrada e laço** (`Projetil.js`):
  - `projetil.trecho: { entra: [de, ate], laco: [de, ate] }` toca a entrada uma vez e depois repete o laço (anims `<folha>#entra` e `<folha>#laco`);
  - `projetil.reserva`: folha usada enquanto a do `sprite` não existe.
  - Itachi ataque3 ("Shuriken dos Corvos"): `fx:corvos_shuriken`, q0–2 entrada (para a frente) → q3–5 laço; reserva `fx:shuriken`.
- **Corte de tela** (`efeitos.js` `corteDeTela(scene, chave, op)`): tela vermelha (alpha 0,55) com o olho (`chave`, laço) no centro, fixos na câmera, acima de tudo da cena; some depois de `duracao` ms (padrão 300) num fade de 180 ms.
  - No golpe: `corteTela: { chave, quadro?, comAlvo?, duracao? }`; `comAlvo` só corta se o golpe pegou alguém (acerto ou prisão).
  - Na amplificação ou no secreto: `corteTela: { chave }` corta ao ligar.
  - `desvanecer(scene, objs, { de, para, atraso, duracao })` muda o alpha pelo `update` da cena; os tweens do Phaser 3.90 seguem o relógio real e não andam com `game.step`.
- **Prisão sem agulhas:** `prisao.visual: "corvos"` não desenha o anel de agulhas da Kin (Genjutsu dos Corvos).
- **`requerModo: ["mangekyo"]` no golpe:** o jogador só usa o golpe com o modo ligado e recebe a dica "Falta: …"; a IA não depende disso. A Amaterasu do Itachi usa.
- **Tsukuyomi** (golpe com `tsukuyomi: { alcance, duracao, intervalo, dano, imagem, olho, final: { dano, atordoamento, empurrao } }`, em TecnicasItachi.js):
  - no `inicio` prende o inimigo mais perto à frente e mostra `imagem` (`fx:tsukuyomi_mundo`, tela cheia, fixa na câmera, profundidade logo abaixo dos lutadores);
  - sem a imagem, aparece um céu vermelho-escuro com a lua desenhado em código;
  - o alvo fica parado no lugar (pela pausa de impacto) e leva `dano` a cada `intervalo` quadros;
  - no fim leva o `final`, que deixa tonto (para chefe, a firmeza decide);
  - o dono fica invencível enquanto segura; sem alvo, o golpe vai direto à recuperação.
- **Susanoo** (secreto de estado com `susanoo: { origemX, origemY, escala, yata: { custo, reflete } }`):
  - **Camada** atrás do corpo, que segue a posição e o lado.
    - Tiras `<id>:susanoo_<nome>`: surgir, parado, corte, corte_sobe, soco, escudo, investida, magatama, selamento, sumir.
    - O golpe escolhe a tira com `"susanoo": "<nome>"`; na defesa toca `escudo`.
    - Sem as tiras, aparece uma silhueta laranja provisória em código.
  - **Escudo de Yata** (defesa de frente com o Susanoo ligado):
    - segura tudo, inclusive jutsu e quebra-guarda, com dano 0;
    - gasta `custo` de chakra por golpe; sem chakra, vale a defesa normal;
    - nos primeiros `reflete` quadros da defesa devolve projéteis comuns (o mesmo `desviaProjeteis` do Zaku, agora exportado).
- **Fogo próprio da queimadura:** `status: [{ tipo: "queimadura", fx, fxY }]` troca a folha do fogo preso ao corpo (padrão `fx:queimando` a 8 px acima do pé). A Amaterasu usa `fx:amaterasu_queima` no pé (`fxY: 0`); sem a folha, segue o fogo comum.
- **Selamento Totsuka:** usa o `executa: { vidaMaxima: 0.35 }` que já existia. O comum é selado; o chefe tem instakill "dano" e só leva o dano.

#### Fases de secreto de estado (Frente 4, 2026-12-08; Susanoo do Itachi)
- `fases: [{ id, nome?, duracao?, buffs?, golpes?, susanoo?, ... }]` no secreto `tipo: "estado"`. Ele começa na primeira fase.
- Cada fase sobrescreve campos do modo:
  - `golpes` entram por cima dos do modo; `null` tira a chave e volta o golpe da def; `base` copia outro golpe do modo;
  - `susanoo` junta campo a campo.
- `duracao` (s) passa sozinha para a próxima fase; sem ela, a fase só passa por `L.modos.avancarFase(id?)`. A última fase vai até o fim do estado. `duracao` e `nome` do estado não mudam.
- A fase ativa fica em `L.modos.estado().modo.fase`.
- Estado sem `duracao`: não tem tempo e dura enquanto houver chakra.
- `drenoChakra` (por s, no estado ou na fase): gasta chakra; com o chakra zerado, o estado acaba.
- `passa: "carga"`: encher o chakra no estado `carregar` sobe uma fase (`Modos.aoEncherCarga`).
- `voltaAbaixo: N`: com o chakra abaixo de N, desce uma fase.
- Buff `regenChakra` (multiplica a recuperação natural; 0 = parada).
- Susanoo: `susanoo.prefixo` (ex.: `"esq_"`) escolhe as tiras `<id>:susanoo_<prefixo><nome>`; `susanoo.yata: null` desliga o escudo de Yata.
- Tiras de passagem do Susanoo: subindo, `<prefixo antigo>completar` (ou o `surgir` da fase nova); descendo, `<id da fase antiga>_voltar`.

#### Clone de água e outros campos (2026-12-08, Itachi)
- `cloneAgua` (golpe): no tique `inicio` nasce uma cópia do dono à frente, que corre até o inimigo mais perto e depois se desfaz em água.
  - Campos e padrões: `{ modo: "golpe"|"explode", saidaX 24, surgir 12, velocidade 300, alcanceBusca 260, distancia 28, corridaMax 60, semAlvo 90, fx "fx:clone_agua", anim "combo_uchiha", pisca 12 }`.
  - Modo `"golpe"`: `golpe: { inicio, ativo, recuperacao, dano, acertos, intervaloAcerto, parcial, empurraoParcial, avanco, caixa, ... }` por cima do golpe do dono. O clone toca a tira `anim`.
  - Modo `"explode"`: `explode: { raio, dano, empurrao, fx, fxEscala, corvos, status }`, igual ao `cloneExplosivo`.
  - O clone não leva golpe e some se o dono cair.
  - Surgir e dissolver: `surgirAtraso` 13 (corpo escondido no começo da folha), `surgir` 13 e `dissolver` 13 (quadros), `fxSurgir` "fx:agua_surgir" e `fxDissolver` "fx:agua_dissolver". O corpo aparece de baixo para cima e some de cima para baixo, azulado; sem essas folhas usa `fx`.
- Projétil `shuriken`/`fuuma` com `trecho`: não gira enquanto toca a entrada; só gira no laço.
- `projetil.velGiro` (°/s, padrão 1500): velocidade do giro da shuriken/fuuma, no sentido do lançamento.
- `persegue.mira: "reta"`: ao achar o alvo depois do `atraso`, aponta uma vez em linha reta e não curva mais.
- `tsukuyomi.clones.parado`: anim de espera dos clones (padrão `parado`).
- Folha de efeito em sprite: tocar com `tocarFolha(spr, chave, { laco })` (efeitos.js), nunca `spr.play(chave)`. A anim global guarda só o laço de quem a criou primeiro.
- **Ganchos do Gaara v2 (Frente 4, 2026-12-08):**
  - `fxGolpe[].laco: true`, ou `laco` no assets.json: a folha repete enquanto o golpe dura e some num fade de 120 ms quando ele acaba. Com `segue`, acompanha o lutador.
  - `aviso.fx: "fx:<nome>"`: o aviso vira uma folha em laço no chão, no lugar da cor. Campos opcionais: `escala` (padrão: largura da caixa ÷ largura do quadro), `y` e `alpha`. Com `naAlvo`, a folha fica no alvo. Sem a folha, volta a cor.
  - `aviso.escalaY`: escala só da altura da folha do aviso (padrão: a mesma do `escala`). `prisao.visual`: qualquer valor que não seja `"agulhas"` (`"corvos"`, `"areia"`) tira o anel de agulhas da Kin; a prisão fica só com o `fxGolpe`.
  - Golpe `quedaReta: true`: o alvo derrubado não desliza para os lados na queda (sobe e cai no mesmo lugar; Pilar de Areia).
  - Campo de personagem `fxVitoria: { chave, escala?, y?, atras? }`: folha em laço nos pés, ancorada na base, durante o estado `vitoria`. Some ao sair da pose.
- **Ganchos do Rock Lee (Frente 4, 2026-12-08):**
  - Campo de personagem `rastros: { soco, chute, giro, subida }`: folha própria de cada tipo de rastro. Quem tem o mapa nunca usa o `fx:rastro_*` padrão: tipo fora do mapa ou folha ausente = sem rastro.
  - `rastro.chave` no golpe: folha do rastro daquele golpe. `rastro.atras: true`: desenha atrás do corpo. `rastro.alpha`, e `rastro.laco: true` (o tipo `giro` já é laço): repete todos os quadros da folha enquanto o golpe dura.
  - Campo de personagem `fxCarga: "fx:<nome>"`: folha no chão, atrás do corpo, durante a carga de chakra, no lugar de `fx:chakra_pes`. Com `null`, ou sem a folha, nada.
  - Campo de personagem `fxBloqueio: "fx:<nome>"`: folha de quem defende, no lugar do arco azul `fx:bloqueio`. Com `false`, nenhuma.
  - Golpe `fxAcerto: false`: sem faísca no peito do alvo. Em `parcial`, `fxAcerto: null` devolve a faísca normal naquele acerto.
  - Golpe `carrega: { x, dz, solta? }`: o 1º alvo acertado (não chefe) fica colado ao dono, `x` px à frente e `dz` px acima, até o dono somar `solta` acertos (padrão: todos os `acertos`) ou o golpe acabar. Nesse tempo o eixo z do alvo é o do dono.
  - `fxGolpe[].atras` com `segue`: a profundidade acompanha o dono. `segura: "tudo"` (fxGolpe e efeitos.fxSegurado): repete todos os quadros da folha.
  - (mesmo dia) `rastros.<tipo>` pode ser objeto `{ chave, x, y, escala, origemX, alpha, atras }`, que o `rastro` do golpe sobrepõe. `fxGolpe[].angulo` gira a folha (graus). O golpe `fxChaoEscala` dá a escala da folha `fxChao`.
- Forma (`transformacoes.<id>`): `fxEntrada: "fx:..."` toca essa folha uma vez na entrada (âncora base, atrás do corpo) no lugar do `fx:manto_ativar`/labaredas. Sem a folha carregada, segue a regra antiga (`fx`). Rock Lee `portoes`: `fx:lee_portoes_ativar`.
- `fxGolpe[].fps`: velocidade da folha nesse efeito, no lugar do `fps` do assets.json (Impacto no Solo do Lee: pico com o calcanhar no chão).
- Golpe `ocultoEntre: [de, ate]`: o corpo (e a sombra) some nesses quadros do golpe, como teleporte. `deslizeInicial.de`: o deslize só começa nesse quadro; o passo nunca passa do ponto de parada (Deslocamento Instantâneo do Lee).
- Golpe `surge: { quadro, lado ("frente"|"costas"), distancia (30), alcance (220), semAlvo (0), profundidade (40), fxSaida, fxChegada, reservaSaida, reservaChegada, cores, ultimoAcerto }` (TecnicasLee.js): teleporte no quadro do golpe até o inimigo mais perto, com rastro colorido; `ultimoAcerto` faz o alvo que não levou os parciais tomar direto o acerto final.
- Modo (forma ou secreto) `shunshin: { distancia, custo, recarga, invencivel, fxSaida, fxChegada, cores }`: troca o Shunshin comum enquanto o modo está ativo (sumiço com folhas e rastro).
- Secreto tipo estado: `golpeEntrada` (golpe de `golpes` usado ao ativar) e `exaustao: { duracao (s, 5), anim, movimento (0.5) }` (ao terminar: sem golpes, sem Shunshin, sem correr, anim própria parado/andando).
- `surge.prende` (quadros; true = 40): no teleporte o alvo caído/levantando/em dano é posto de pé, atordoado (elos de cadeia); `surge.qualquerLado`: procura o alvo dos dois lados. Golpe `escurece: { alpha (0.45), cor }`: cenário escurece atrás dos lutadores enquanto durar a cadeia do mesmo secreto. Buff `corrida`: multiplica só a velocidade de corrida. Golpe final de secreto de estado pode `encadeia`r (Modos guarda `cadeiaFinal`).
- Efeitos do Zaku e do Dosu (2026-12-11): `projetil.sprite` também na forma `onda` (sem ele segue o desenho em código); `explode.fx` / `explode.invisivel` também na explosão no alvo de golpe corpo a corpo (TecnicasDosu); `sopro.folha` (folha em laço esticada na largura da zona, no lugar de `fx:ar_corrente`) e `sopro.folhaY` (altura do centro, padrão 34); `sopro.folhaX` (x à frente dos pés onde a folha própria nasce, ex. a mão; vai até o fim da zona).
- Mão por quadro (2026-12-11): `maos: { "<anim>": [[x, y], ...], "_ombro": [x, y], "_limite": 40 }` no topo de data/golpes/<id>.json (px da tira olhando para a direita, x à frente e y acima dos pés). `fxGolpe.naMao` (true = quadro atual e segue a mão com `segue`; número = aquele quadro), `fxGolpe.quadroTira` (dispara pelo quadro da tira), `fxGolpe.angulo: "braco"` (gira do ombro à mão, a cada quadro) e `espelhaAngulo` (ângulo numérico espelhado com o lado). `rastros.<tipo>.naMao` e `angulo: "braco"` também valem no rastro.
- Secretos supremos (2026-12-11): no modo do secreto, `escurece: { alpha (0.45), cor, atras }` (cena escura enquanto o secreto/cadeia durar; `atras` = atrás da invocação) e `rastroLentos: { cor, intervalo }` (imagem residual nos inimigos lentos do `statusInimigos`); `fxAura` vale também em secreto de estado. Evento de `invocacao.linhaTempo` aceita `corteTela`; `invocacao.alturaPose` (pose mais alta ÷ corpo parado) faz a invocação caber abaixo do HUD. Golpe `soStatus: true` = só aplica o status (genjutsu sem dano: sem reação, faísca, combo, chakra nem pausa). `encerraForma`: no ar/golpe a forma espera o pouso (até 3 s) para tocar a `animSaida`.
- Saídas desenhadas (2026-12-12): `bocas.<anim>` no topo de data/golpes/<id>.json (mesmo formato de `maos`); o projétil nasce na boca/mão do quadro do disparo (`projetil.saida: "boca"|"mao"` força uma); numa forma vale a chave com o prefixo (`s2_chidori`); o brilho do Chidori e o fio seguem `maos` da tira que toca. Golpe `preparo: { anim, quadros }` = tira de carga antes do golpe (com `corrida`, sai correndo depois). `petalas.laco` = folha em laço por `quadros`.
- Golpes da rodada 2 (2026-12-12): `alturaGolpe: [[quadro, z], ...]` = z do dono pelo relógio do golpe (sem gravidade até o último quadro da tabela); `projetil.rajada.ultimo: { ...campos do golpe }` só no último disparo; `maos`/`bocas` indexadas pela posição na sequência da tira (não pelo nº do quadro da folha).
- **Rodada 3 (2026-12-12):** campos novos.
  - Secreto `entrada: { fx, fxReserva, status: [{tipo, duracao}], golpe: {...} }`: ao ligar, a folha toca no dono e cada inimigo na câmera recebe os status e o golpe.
  - Secreto `rastroDono: { cor, intervalo }`: rastro do dono enquanto golpeia.
  - Modo `chaoFisico: { fx, escala, tremor }`: os golpes físicos do dono racham o chão do alvo.
  - Invocação sapo: `comando('direita'|'esquerda')` vira o sapo, vindo de A/D montado.
  - A Predição agora contra-ataca de qualquer lado e reposiciona o dono atrás do atacante.
- **Rodada 3, folhas (2026-12-12):** `fxTira[].boca: true` (+ `origemY`): nasce no ponto `bocas.<anim>` do quadro, com a folha presa em (origemX, origemY). Golpe `paraNoAcerto: true`: o `avanco` para no 1º acerto. `invocacao.folgaHud` (px): quanto a pose mais alta da invocação autônoma pode entrar no HUD do topo.
- **Amplificações (2026-12-12):** `fxEscala` (escala da folha `fx` da ativação) e `entrada` (mesmo formato do secreto: fx, status e golpe nos inimigos da câmera, só ao ligar).
- **`animTroca: [{ quadro, anim }]` (2026-12-12, Rendan):** no quadro do golpe troca a tira do corpo, sem zerar o relógio do golpe (diferente de `preparo`).
- **Rodada 4 (2026-12-12):** golpe `segura: { de, quadros, tremor? }` (para a tira e o relógio); `fxTira.escala`; `projetil.tremor` e `projetil.intervaloAcertos` (quadros entre acertos no mesmo alvo); `explode.fxEscala`, `fxAncora: 'base'`, `tremor`, `status` e `corteTela` (objeto ou lista).
- Campos novos (2026-12-12, Zabuza/Haku/Mizuki):
  - Névoa:
    - `nevoa: { chave, alpha, velocidade, acimaDono }` (amplificação) e `nevoaTela` (golpe): névoa fixa na câmera, e o dono fica por cima dela.
  - Golpe:
    - `silhuetas: { quadros, dura, raio, cor, alpha, anim, alcance, fx }`
    - `espelhos: { quantidade, raio, anim, de, intervalo, vezes, fica }`
    - `fxGolpe[].cadaAcerto`
    - `recuaPerto: { distancia, passo }`
  - Projétil:
    - `projetil.ancora: "base"`, `projetil.rastroFx`/`rastroX`
    - `projetil.mira: { max, espalha }` (arco que cai no alvo)
    - `projetil.volta.pegar: { x, raio, dano, empurrao, pausa, tremor, status, fx, fxY, fxEscala, fxMin, corteTela, fimEm }` (o fx cai no alvo mais perto da área, no mínimo `fxMin` px à frente)
  - Armadilha: `armadilha.quantidade` + `espalha: { x, y }`, `armadilha.faixa: { largura, profundidade, origemX }`.
  - Clone: `cloneAgua.noAlvo`, `tinta`, `alpha`.
- Campos novos (2026-12-12, Gōzu/Meizu; `src/combat/DuplaDemonio.js`): golpe `poca: { afunda (24), desliza (48), alcance (280) }` (afunda, invencível, poça desliza até o alvo; use com `ocultoEntre` e `encadeia` para o salto); `ia.cerebro: "irmaos"` (golpes em dupla do par `corrente.par`: Corrente Retalhadora, Varredura da Corrente, Dança dos Irmãos Demônio); condição de repertório `semIrmao`. Folhas usadas: `fx:poca` (base, laço), `fx:poca_surgir` (base), `fx:garra_veneno`, `fx:corrente_lascas`, `fx:corrente_redemoinho` (laço), `fx:garra_cruzada`, mais `fx:agua_dissolver` e `fx:poeira`.
- Campos novos (2026-12-12, Gōzu e Meizu jogáveis): `duplaDemonio` (`d1`, `d2`, `d3` ou `retalhamento`, com `alcance` e `mult`) num golpe do líder de uma dupla do jogador liga o roteiro em dupla de DuplaDemonio.js com o Parceiro. `parceiro: { …golpe }` faz o Parceiro entrar com esse golpe no mesmo tique.
- `projetil.divide` (2026-12-12, Shuriken das Sombras): `{ em: 110, quantidade: 5, espalhamento: 30, fx?, fxQuadro?, fxEscala?, projetil?: {...} }`. Ao percorrer `em` px o projétil some e nascem `quantidade` cópias em leque, com o alcance que faltava. `fx` toca no ponto da divisão (`fxQuadro`: quadro em que começa). As cópias dividem um disparo, exceto com `eventoProprio`.
- `projetil.rajada.angulos` (2026-12-12, Flores de fogo): lista de graus, um por disparo da rajada (ex. `[0, -20, 20]`). Soma ao leque de `espalhamento`.
- `armadilha.laco` (2026-12-12): a folha de `armadilha.sprite` repete em laço (padrão: toca uma vez e para no último quadro). `chuvaSenbonFx` / `chuvaSenbonFxY` / `chuvaSenbonFps` (golpe com `chuvaSenbon`): folha no lugar das agulhas em código.
- `escudo: { x, largura, profundidade, de, ate, fx }` (2026-12-12, golpe; TecnicasFloresta.escudoFrente): entre os quadros `de`..`ate`, os projéteis inimigos que chegam de frente na zona somem, com uma faísca. Invocações, barreiras, clones e armadilhas passam.
- `seguraTira: { quadro, de, ate }` (2026-12-12, golpe): entre os quadros `de`..`ate` do golpe a tira fica parada no quadro `quadro` (índice na lista `quadros` da animação); o relógio do golpe não para.
- `fxGolpe[].voaDe: [x, altura]` (2026-12-12): ponto de partida do `voa`, relativo ao lutador (x à frente). Sem ele, parte do peito.
- **Névoa (2026-12-12, Frente 4)**, mecânicas em `TecnicasNevoa.js` e `Projetil.js`:
  - `geiser: {colunas 3, primeira 50, passo 55, intervalo 12, aviso 10, raio 26, profundidade 20, alturaMax 40, fx "fx:geiser_agua"}`: colunas em linha à frente, cada uma com aviso no chão; o acerto derruba e lança (`lanca`, padrão 320); evento `<golpe>:gzN`.
  - `projetil.forma: "arpao"` com `ponta` (chave da folha da ponta), `puxa` (px na frente do dono onde o fisgado para), `velocidadeVolta` e `fimApos` (o golpe do dono termina N quadros depois que a ponta volta). Chefes e quem defendeu não são fisgados.
  - `projetil.anel` (arpão com folha, padrão 20): a corrente termina nesse ponto atrás do centro da ponta. Projétil `senbon` com `sprite` gira para a direção do voo.
  - `escudo.todos: true`: o escudo apaga projéteis vindos dos dois lados.
  - `parcial[i].puxar`: puxar por acerto (`0` desliga naquele acerto).
  - Novos nomes no `FALLBACK_ANIM`: `sopro_agua`, `sumir_nevoa`, `chicote_agua`, `bolha_agua`, `parede_agua`, `arpao` e `geiser` caem em `jutsu`; `leque_senbon` cai em `ataque2`.
- **Secretos supremos (2026-12-12, Frente 4)**, em `TecnicasSupremos.js` (entidade em `L.projeteis` criada no início do `ativo` do golpe):
  `golpe.kamuiRaikiri { alcance, golpes, intervalo, abre, pico, dano, atordoamento, danoFinal, lancaFinal, distPortal, fxPortal, fxLamina }`;
  `golpe.cachoeira { subida, velocidade, arrasto, arrastoChefe, acertos, intervalo, dano, molhado, fxSubida, fxOnda, fxEspuma }`;
  `golpe.marAreia { aviso, preso, presoChefe, danoPrender, dano, lanca, passo, picoTsunami, fxMar, fxTsunami }`;
  `golpe.shukakuSopro { atras, disparo, velocidade, raio, faixa, acertos, intervalo, dano, fim, alturaBala, boca, fxShukaku (folha única de 8 q), fxBala, fxEstouro }`.
  Sub-eventos `kr1..4`, `cb1..3`, `ta1/ta2`, `sh1..5`. Chefe nunca morre destes (fica com 1). Sem a folha, desenho em código.
- **`substitutas` (2026-12-12, Frente 4):** `{ "<tira>": "<outra tira>" }` no JSON do personagem (ex.: `data/golpes/orochimaru.json`): troca própria dele quando a tira não existe; vale antes da tabela geral `FALLBACK_ANIM` do Lutador e encadeia com ela.
- **Escurecer é padrão de secreto (2026-12-12):** modo com `secreto: true` sem `escurece` usa `{ alpha: 0.45, atras: true }` (`ESCURECE_SECRETO` em Modos.js); `escurece: false` desliga. Daibakufu: `cachoeira.coluna`, `cachoeira.costas`; Shukaku: `shukakuSopro.alturaBoca`, `descida`.
- Invocação autônoma com serpente (2026-12-12, Kuchiyose: Manda): `invocacao.serpente: true` + `linhaTempo: [{ de (s, instante do contato), bote, aviso? (q), tremor?, golpe, corteTela? }]`; arte `manda:parado|chegada|bote|saida` (contato no quadro 2 do bote); ajuste opcional `invocacao.manda: { atras, frente0, frente1, profundidade, antes, saida }`.
- Edo Tensei livre (2026-12-12): `invocacao.livre: {}` (padrões `LIVRE` em TecnicasOrochimaru.js) — Hokages autônomos que andam (`<id>:andar`), batem (`<id>:ataque1`, contato `golpe.contato`) e soltam jutsus pelo cenário.
- `fxNoInicio.origem: [ox, oy]` (2026-12-12, Daitoppa): origem do sprite do efeito (espelhada quando o lutador olha para a esquerda).
- Manda: `linhaTempo[].anim: 'bote' | 'varredura'` (ver a linha da serpente acima).
- `cloneExplosivo.aura: { chave, escala? }` (2026-12-13, Kakashi): efeito em laço preso ao clone até ele explodir.
- `golpe.kaiten: { raio?, velocidade? }` (TecnicasNeji.js): durante o ativo, devolve projéteis inimigos no raio (troca o dono, inverte a direção, disparo e evento novos); formas presas ao dono são só desfeitas. Campo de modo `veias: { y, dx }` + marca `byakugan`: veias do Byakugan desenhadas por código em volta do olho, só em pé.
- Golpe (Neji, TecnicasNeji.js): `ritmo {idxQuadro: msExtra}` (tira tocada com tempos próprios), `contador {valores:[…]}` (texto por acerto), `rastroImagens {cada}`, `animFinal {anim, em}` (troca de tira no quadro `em` do golpe), `manter {botao:'especial', de, ate, custoSeg, quadroTira}` (golpe em laço enquanto o botão está apertado; `L.botaoEspecial` vem do ControleJogador), `rajada {total, de, duracao, expoente, alcance, prof, danoPalma, marcos, laco, fxPalma, final}` (N acertos reais), `palmasArea {duracao, rx, ry, …}` e `kaitenSupremo {rx, ry, raioPuxa, …}` (entidades de área do secreto). Amplificação: `animEntrada` + `quadrosEntrada` tocam uma tira ao ligar.
- Shino (2026-12-13, TecnicasShino.js): campos de golpe `enxameShino`, `explosaoInsetos`, `colunaInsetos`, `armadilhaInsetos`, `mushiBunshin`, `nuvemInsetos`, `mushiDama`, `infestacao`.
  - Cada campo vira uma entidade que dispara no tique `inicio`. Os padrões e o significado de cada campo estão no topo do arquivo.
  - Folhas usadas: `fx:enxame`, `fx:explosao_insetos`, `fx:coluna_insetos`, `fx:armadilha_insetos`, `fx:nuvem_insetos`, `fx:mushi_dama`, `fx:bunshin_insetos`, `fx:infestacao`, `fx:drena_chakra`. Sem a folha, os insetos são desenhados em código.
  - Entidade com `mantemEscuro: <id do secreto>` na lista `projeteis` segura o véu do secreto (`escurece`) enquanto estiver viva (Modos.escurecerSecreto).
  - Entidade com `isca: true` na lista `projeteis` de um jogador vira alvo da IA dos inimigos comuns (IAInimigo.js).
- **Marionete (Kankurō, 2026-12-13, `TecnicasKankuro.js`):** ficha com `marionete: { dx, z, oscila, inercia, fios: { kankuro: { <anim>: [[x,y]×quadro] }, karasu: { <anim>|padrao: [x,y] } }, bocas: { <anim>: [x,y] } }`
  cria o Karasu (`L.marionete`, anims `karasu:*`). Golpe: `karasu: "<tira>" | ["<tira>", ...] | { anim, avanco, de, ate }` toca a tira do boneco (avanco = px que ele voa entre os quadros de..ate);
  `caixa.deMarionete: true` (ou no golpe) mede a caixa a partir do Karasu. Técnicas: `agulhasKarasu`, `nuvemVeneno`, `kuroari`, `kikiIppatsu` (objetos opcionais que sobrescrevem AG/NV/KU/KI). Veneno delas: `veneno` (s), `maxVeneno` (teto de stacks), `stacks` (secreto), `cadaVeneno` (nuvem: 1 stack a cada N tiques).
  `karasu` e `kuroari` são invocações (`invocacao: true`) listadas em `data/inimigos.json`, como o Manda.
- Hinata (2026-12-13):
  - status do golpe aceita `semFx: true` (aplica sem a folha do status);
  - buff de modo `duracaoStatus` multiplica a duração dos status que o dono aplica;
  - amplificação aceita `fxCabeca: { chave, x, y, atraso (ms) }`, uma folha na cabeça ao ligar;
  - `rajada.lacoAte` (quadro do golpe): a tira para de fazer laço e segue até o fim;
  - golpe aceita `acertaDe` (quadro a partir do qual a caixa vale);
  - `fxGolpe` com `naMao` aceita `dx`/`dy` (desvio a partir da mão).
- Kiba (2026-12-13):
  - def com `companheiro: "<id>"` cria o 2º corpo (TecnicasKiba.js, em `L.marionete`);
  - golpe com `akamaru: { anim, contato, alvo, alcance, dx, avanco, acompanha, salto, tornado }`;
  - modo com `trocaAnims: { parado: "parado_fera" }`;
  - status `marcado` (10 s, ×1,15 no dano recebido, `fx:kiba_marca` sobre a cabeça).
- Kiba, ajustes do anime (2026-12-13):
  - golpe `broca { de, ate, dist, y, chega, sai, alem, alcance, escala, cruza: { passes, dur, meia } }` (broca deitada `fx:kiba_broca`; com `cruza`, o Akamaru vira a 2ª broca);
  - golpe `lobo: true` (corpo vira `kiba_santoro` durante o golpe);
  - golpe `garoga { de, ate, velocidade, prof, alem, y, escala }` (persegue o alvo com status `marcado`);
  - secreto de estado `santoro`: a arte do lutador vira `kiba_santoro` enquanto ativo;
  - `Desgaste.chaveAnim` ignora o desgaste quando a arte não é o id nem uma skin `@`.
- Shikamaru (2026-12-13), campos de golpe tratados em TecnicasShikamaru.js:
  - `kagemane { alcance, velocidade, duracao, max, ramos, dano, prof, atrasoRamo }` (prende com o status `sombra`; uma `fx:shikamaru_sombra_linha` por alvo; com `ramos`, uma após a outra);
  - `armadilhaSombra { dx, duracao, prende, max, rx, ry, dano, altura, voo }` (blusa `fx:shikamaru_paraquedas` pairando sobre a poça);
  - `kubiShibari { alcance, dano, tiques[], danoFinal, bonusPreso, lanca }`;
  - `troncoExplosivo { atraso, rx, ry, dano, alcance, atras, recua }`;
  - `xequeMate { dx, rx, ry, puxa[ini,fim], explode, fim, dano, intervalo, danoFinal, lanca, raioCentro }` (folha v2 de 12 quadros; presos arrastados ao centro);
  - buffs novos `alcanceSombra`, `duracaoSombra`; status `sombra` (preso/controle, 5 s, imunidade 1,5 s).
- Invencibilidade no começo de um golpe: o campo é `invencivelAte` (quadros); `invencivel` dentro do golpe é ignorado.
- Golpe `viraParaAlvo: true`: ao começar, o dono vira para o inimigo mais perto na faixa (Kakashi Mangekyō, golpe depois de atravessar o alvo). `deslizeInicial.parar` pode ser negativo: o dono passa através do alvo e para `|parar|` px atrás dele.
- Chōji (2026-12-13), campos tratados em TecnicasChoji.js: `nikudan { velocidade, duracao, dano, intervalo, rx, prof, lanca, espinhos }` (bola guiada; o Lutador repassa a direção a `L.nikudan` e o Pulo para), `baika { escala, cresce, encolhe, fumaca }` (escala o corpo durante o golpe), `bracoGigante { chave, de, x, y, ox, oy, escala, fps }` (folha presa à mão desde o quadro `de`). Na transformação: `asas { chave, ox, oy, x, y }` (folha em laço nas costas) e `exaustao { duracao, anim, movimento }` (aplicada no `destransformar`, igual à do Lee); `asas.de/cresce/encolhe` (asas surgem no quadro `de` da entrada e encolhem no fim) e `fxEntradaQuadros: [{ chave, quadro, escala }]` (folhas nos pés em quadros da entrada). Forma com `semDesgaste: true`: as tiras com o prefixo dela e a `animEntrada`/`animSaida` (mesmo sem prefixo, desde 2026-12-16) ignoram o Desgaste (sempre limpas). Modo com `cancelaGolpes: true`: recuperação no chão cancelável em sequência. Forma com `auraChakra: { cor, clara }`: aura de chakra em código atrás do corpo. Golpe: `fxAcertoMatiz` (graus, gira a cor da faísca do acerto) e `fxAcertoEscala`.
- Kabuto (2026-12-14), TecnicasKabuto.js: golpe `shosen { cura, raio, fx }` (cura no tique `inicio` o dono e aliados no raio). Amplificação: `bisturiMao { chave, origemX, padrao, desdeQuadro }` (`desdeQuadro`: na tira `jutsu` da ativação só aparece a partir desse quadro; um 2º sprite segue `def.maos2`, a outra mão, quando a tabela existe) (folha em laço no ponto `def.maos` da tira atual) e `fxAcertoBasicos` (faísca dos básicos). Buffs novos em `calcularDano`: `danoBasico`, `danoCorte` (golpe com `corte: true`), `penetracao` (fração da defesa ignorada). Passiva `regenRecente { fracao, teto, espera, porSeg }`. Status novo `fragilizado` (valor = multiplicador do dano recebido).
- Jiraiya (2026-12-14): status novo `oleado` (Status.js; `valor` = multiplicador do dano de fogo; um golpe com `efeito: "fogo"` explode e remove). Invocação autônoma (`Invocacao.js`): evento `visual: "torrente"` com `torrente { chave, escala, segundos, segura: [de, ate], boca? { chave, escala, angulo, segura } }`, `donoGolpe` (nome de golpe da ficha que o dono faz no tique, se livre), `semAviso` (tique sem telegrafar) e `golpe.area.dx` (área deslocada do centro da tela). Rodada 2: `invocacao.atraso` (s; relógio começa negativo, evento com `de` negativo + `donoGolpe` = anim de invocação do dono antes do sapo); fxGolpe `cresce: [escala inicial, final, quadros]` (`fxSegurado` op `escalaFn`). Rodada 3: golpe com `gamakenLutador { duracao, x, dano, danoEstocada, alcance, passo, alcanceBusca, recarga }` (src/combat/TecnicasJiraiya.js) invoca o `gamaken` (data/characters/gamaken.json) que luta sozinho ~10 s: anda até o inimigo, `ataque1` (acerto no q2 e estocada no q8), `defesa` quando um inimigo perto começa golpe; não é alvo dos inimigos; um por vez.
- Folhas de status (Status.js `FX`): veneno → `fx:veneno`, congelamento → `fx:gelo`, sono → `fx:zzz`, paralisia → `fx:paralisia`, molhado → `fx:molhado`, distracao → `fx:distracao`, surdez → `fx:surdez`.
  - Laço, âncora base, nos pés.
  - As de cabeça (sono, distração, surdez) sobem `desenho.alturaCabeca − 92`.
- `tsukuyomi.clones: { quantidade (até 6), anim }`: cópias em volta do alvo, que golpeiam em rodízio a cada acerto. São só visuais.
- Modo com `olhosCodigo: false`: não desenha os olhos vermelhos provisórios em código da marca `sharingan`.
- `contraPostura.fx` também troca a fumaça branca da chegada: só a folha aparece.

#### Projéteis que perseguem: campos novos (2026-12-08, Magatama do Itachi)
- `persegue.alvosDiferentes: true`: trava num alvo e prefere um inimigo que nenhum outro projétil do mesmo golpe esteja mirando.
- `persegue.desceAte: N`: o z visual desce até N px acima dos pés do alvo ao longo do caminho (sem alvo, desce no que falta do alcance). A colisão continua por `zBase`/`alturaMax`.
- `fxImpacto: "fx:..."`: folha tocada no ponto quando o projétil acerta ou chega ao fim do alcance.
- `fantasmas: N`: N cópias da folha atrás, com alfa caindo (rastro); somem com o projétil.

### Duplas e vida compartilhada (Lote 8, Frente 1)
- **Onda inimiga:** inimigos de uma onda com o mesmo `"grupoVida": "<id>"` (e `"nomeGrupo"` opcional) dividem UM `GrupoVida` (vida = soma dos membros, chakra comum). A `StageScene` emite **um** `fase:chefe` `{ id: <grupoVida>, nome: nomeGrupo, vida, vidaMax }`; `lutador:vida` e `lutador:ko` saem uma vez, com o id do grupo (KO quando o último membro cai). Grupo a 0 derruba todos os membros.
- **Jogador:** campo opcional no JSON do líder `"dupla": { "id": "<personagem>", "offset": [atrás, profundidade], "correr": true }`. O parceiro (`scene.parceiros`, fora de `scene.jogadores`) divide a vida/chakra do líder; eventos saem com o id e o `indice` do líder. Os inimigos o recebem como alvo extra.
- Código: `src/combat/Dupla.js`; teste `tools/testes/duplas.js`.

### Cenário: folhagem translúcida e arena de chefe (Frente 2, 2026-12-05)
- **Camada `frente` solta** (`repetir: false`, sem `loop`) fica a 40% de opacidade enquanto um lutador (jogador ou inimigo) está atrás dela e volta suave (`StageScene.atualizarFrenteTransparente`). `"transparente": false` na camada desliga.
- **Arena:** em onda com `"chefe": true` (ou `"arena": true`) a `StageScene.fecharArena()` faz subir uma moldura de raízes/mato nas duas bordas da tela (textura `cen:arena_borda`, só visual: não bloqueia ninguém; a trava da câmera continua a mesma). `terminarOnda()` baixa e apaga. Com "reduzir movimento" aparece sem animação.
  **2026-12-14 (Frente 5):** a fase escolhe a moldura com `"arenaBorda"`: `false` = sem moldura; `{ "cores": ["#escuro", …, "#claro"] (4 tons), "raizes": false }` = outra cor (textura `cen:arena_borda_<cores>`) e sem raízes. Sem o campo, fica a de raízes verdes. Arena da Torre usa madeira escura.

### Eventos de cenário novos (Frente 2, 2026-12-05) — ver cabeçalho de `src/stages/Eventos.js`
- `{ "tipo": "serpenteFundo", "x", "imagem", "y", "duracao", "intervalo"?, "alfa"?, "fala"? }`: criatura cruza o fundo (atrás do chão), só visual.
- `{ "tipo": "colosso", "x", "imagem", "telaX", "y", "escala"?, "rolagem"?, "alfa"?, "fala"? }`: criatura colossal sobe ao fundo e fica balançando (Shukaku), só visual.
- `{ "tipo": "olhos", "pontos": [[x,y],...], "cor"? }`: pares de olhos que piscam na penumbra.
- **2026-12-14 (Frente 5):** `{ "tipo": "invasao", "x", "fumaca": [[x,y],...], "penas"?: 22, "escalaFumaca"?: 1, "fala"? }`: invasão de Konoha (Arena do Exame). Explosão + coluna de fumaça em laço (`cen_explosao_longe` + `cen_fumaca_invasao`, base no ponto dado, no mundo) e penas do genjutsu (`cen_penas`) caindo pela tela; só visual. "Reduzir movimento": 1/3 das penas e sem tremor.
- Efeitos de ambiente novos em `data/fx/assets.json`: `cen_penas`, `cen_areia_redemoinho`, `cen_explosao_longe`, `cen_fumaca_invasao` (usar em `efeitos`).

## Chefe que foge e evento de cenário por gatilho (2026-12-05, Frente 2 → pedido da Frente 4, Orochimaru)
- `EV.CHEFE_FUGIU = 'fase:chefeFugiu'` `{ id }` (NÚCLEO, `EventBus.js`): o chefe foge sem morrer. A `StageScene` marca os inimigos vivos com esse `id` como `fugiu = true`, conta como inimigo derrotado nas estatísticas e a onda termina quando todos estão mortos OU fugidos (`verificarOndas`). **Quem emite** (IA/lutador) é quem tira o lutador de cena (sumir, correr para fora); a fase não o remove. A barra de chefe do HUD (Frente 3) deve escutar o evento para apagar.
- `EV.CENARIO = 'fase:cenario'` `{ nome }`: dispara evento de cenário que declara `"aoEvento": "<nome>"` (em vez de `x`). Hoje vale para `serpenteFundo`/`colosso`. Exemplo no JSON da fase: `{ "tipo": "serpenteFundo", "aoEvento": "orochimaru30", "imagem": "...", "y": 132, "duracao": 9 }` e, no combate, `bus.emit(EV.CENARIO, { nome: 'orochimaru30' })` aos 30%.

- **Skins (roupas) — lado da interface (2026-12-05):** a ficha do personagem pode ter `"skins": { "<id>": "<pasta>" }` ou `{ "<id>": { "nome": "Roupa preta", "pasta": "skins/preto" } }` (a pasta fica em `assets/characters/<id>/`; mesmos quadros e tamanhos do clássico). Na seleção de ninja, a tecla **R** (controle: Y/△/X) troca a roupa e a escolha vai para o save: `Save.skinDe(personagemId)` → id da skin ou `null` (clássica); `Save.definirSkin(id, skin)`. **Quem monta o Lutador / carrega as texturas (Frente 4 / Boot) lê `Save.skinDe(id)`** e troca a pasta das imagens. Todas as skins estão liberadas junto com o ninja (liberação por Ryō/desafio fica para depois, se o usuário quiser).
- **Skins — lado do jogo (Frente 4, 2026-12-05; toca o núcleo `BootScene`):** para cada `skins[<skin>]` da ficha, o Boot carrega as folhas que existirem na pasta da skin como `<id>@<skin>:<nome>` (lista a pasta pelo `servidor_dev.py`; sem listagem, confere cada arquivo por HEAD; arquivo ausente não gera erro) e cria `<id>@<skin>:<anim>`. O `Lutador` de **jogador** (`equipe: 'jogador'`) lê `Save.skinDe(id)` (ou `opts.skin`, que tem prioridade; `null` = clássica) e guarda `L.arte` (`<id>` ou `<id>@<skin>`; só vale se `<id>@<skin>:parado` existir). Toda anim do corpo (formas com prefixo, desgaste, `segurar`) tenta a skin e cai na clássica se faltar. `id`/`def.id` não mudam; retrato, clones e cauda do Manto ficam clássicos; inimigos sempre clássicos. Teste: `tools/testes/skins.js` → `testarSkins()`.
- **Folhas de efeito do Sasuke (Frente 4, 2026-12-05; todos opcionais, sem a textura volta o desenho em código):** `projetil.sprite` vale também para as formas `fio` (folha esticada da mão até a ponta) e `chama` (folha no chão a partir do disparo, revelada por recorte até onde o projétil foi); `fxAura: { chave, escala?, alpha?, dy? }` num modo (amplificação, forma ou secreto de estado) = folha em laço atrás do corpo, presa aos pés, some ao fim do modo/limparCombate; `brilho.sprite` (+ `brilho.escala?`, só `tipo: "chidori"`) = folha em laço na mão no lugar do desenho; `descarga.fx` (padrão `fx:descarga`) = folha tocada no chão do alvo principal. Ligados: `fx:fio`, `fx:ryuka`, `fx:selo_aura` (Selo 1, escala 0,8, alpha 0,6), `fx:chidori`, `fx:chidori_negro`, `fx:descarga`.
- **Ajuste à arte do Dosu (Frente 4, 2026-12-05):** campo de golpe `temposAcerto: [q0, q1, ...]` = quadro do golpe em que cai cada acerto de `acertos` (sem ele vale `intervaloAcerto`; `inicio` = `temposAcerto[0]` e `ativo` cobre o último); `anel.invisivel: true` = não desenha o anel em código quando a tira existe (a caixa continua), como `projetil.invisivel`. Durações = tiras, alcances = arte (Ressonância ±110, Kyōmeisen ~154, Vibração ~176, Onda ~170). Ruptura Auditiva: 110 à frente e 40 atrás. Ressonância Máxima sem tira: segue provisória em código.
- **Lote 22 — IA da Floresta (Frente 4, 2026-12-05; [SPEC_ia_floresta.md](SPEC_ia_floresta.md)).** Campos de `ia` (em `data/golpes/<id>.json`): `repertorio: [{ golpe (slot), dist:[min,max], alinhado? (14), chance? (1), recarga (s), condicao?, reposiciona? (0,5) }]` — avaliado antes da IA padrão, na vez do inimigo; `condicao`: `alvoPreso`, `alvoLivre`, `alvoNoAr`, `vidaBaixa`, `semArmadilha`, `armadilhas<N`; com item de distância (dist[0] ≥ 50) pronto o inimigo se reposiciona (recua/chega/alinha) com chance `reposiciona`. `puneControle` (alvo preso: ignora `maxAtacantes`), `recuaApos` (quadros andando de costas após um item), `comboMax` (padrão 2), `zigue` (zigue-zague na profundidade acima de distancia+70), `tiroSoPronto` (atirador só segura a distância com o jutsu pronto e o alvo livre). Sem `repertorio` nada muda.
  Golpe: `drenaVida` (fração do dano real que cura o atacante; não passa da vida máx. nem cura morto), `aviso.caixa {x,largura,profundidade}` (faixa própria do sinal), `aviso.pisca` (corpo pisca/treme no aviso), `maior` (ataque maior: no máx. 2 na fase, somado ao contador do chefe Orochimaru), `clonesIlusao {quantidade, max, quadros, velocidade}` (cópias sem dano nem colisão em `scene.clonesIl`; o jogador as acerta, somem com 1 acerto/tempo/morte do dono, não contam combo/chakra nem onda), `chuvaSenbon` (só desenho; dano por `acertos` + `naAlvo`). `projetil.forma "teia"` (entidade do dono; `sprite` opcional `fx:teia`). Regra de controle: só 1 `amarrado` da fauna por vez no jogador. Contador de ataques maiores é único na fase (fauna `maior` + `contarProprios()` de cada cérebro de chefe). A IA nasce com o relógio da coordenação (`this.relogio = coord.relogio`). Anims com fallback: teia, bote_fera, enrolar, constricao, varredura, pancada, investida_kunai → `ataque1`; clones_ilusao, plantar, chuva_senbon → `jutsu`. Passiva sempre ligada: `passiva: { vidaAliado: 1, antiInterrupcao: x }`. Inimigos: sanguessuga, aranha_gigante, tigre_selvagem, centopeia_gigante, serpente_gigante, serpente_colossal, chuva_combatente/atirador/artilheiro/ilusionista, grama_armadilheiro, grama_elite (tudo `provisorio`).
- **Lote 23 — Equipes de chefes (Frente 4, 2026-12-05; [SPEC_equipe_som.md](SPEC_equipe_som.md)).** `ia.cerebro: "equipe"` (alias `equipeSom`) + `ia.equipe: "som"|"chuva"`: coordenador por cena em `src/combat/Equipes.js` com coletivos anunciados (`EV.DICA`, sem dano antes de 30 quadros, conta 1 ataque maior, cancela sem resto) — Som: Ressonância de Pressão, Tempestade de Agulhas, Cerco Sonoro; Chuva: Emboscada da Névoa — e mudança de números dos sobreviventes (1 s em choque ao cair um membro). `ia`: `custoChakra` (multiplicador só do inimigo), `fogeColado`, `flanco`, `chanceTiro` (jutsu avulso de longe; padrão 0,85 atirador / 0,45). `tiroExtraMax` (teto do acréscimo sorteado de `distanciaTiro`; Zaku/Kagari/Mubi 10). Golpe `carga: { anim, retoma }` (2026-12-06): enquanto a carga é segurada, toca a tira `anim` (laço) em vez de congelar um quadro do golpe; ao soltar volta à tira do golpe no quadro `retoma` (Raikiri do Kakashi: `raikiri_carga`, retoma 4; sem o campo, como antes). `recargaAtaque` (ms, 2026-12-06): pausa própria do inimigo entre um ataque e o próximo (sorteio ×0,75–1,25); durante a pausa ele rodeia na distância de espera. Usado nos comuns (ninja_renegado/nevoa 5000, renegado_veterano 6000, kunoichi_renegada 4500, irmãos demônio 6000). Reserva de golpe para coletivo é desfeita em morte, cancelamento, limpeza e reinício da cena (teto absoluto ARMAR + ESPERA_MAX + 4 s). Item do repertório: `recuar`, `avancoAlvo`, `recuaApos` por item, `condicao: "cercado"`. Golpe: `salto.atraso` (quadros até o salto), `explode.invisivel`, `imagens.quadro` (quadro copiado pelos fantasmas), `sinos.atrasos`, `clonesIlusao.equipe` (clones copiam a aparência dos membros vivos; 2→1 conforme o trio cai). Chefes: `comoChefe` com vidas Dosu 850, Zaku 700, Kin 550, Oboro 400, Kagari 350, Mubi 350; cada um com `chefe: true` sem `grupoVida` = barra própria (HUD mostra 3).

- **Onda de chefe com líder (Frente 2, 2026-12-11):** num grupo de uma onda `chefe: true`, `"lider": true` marca quem é o chefe de fato (só ele recebe `chefe` e emite `fase:chefe`; os outros grupos entram como ajudantes comuns) e `"nome": "..."` troca o nome da barra do chefe. Sem `lider` na onda, nada muda.

## Co-op local de até 4 jogadores (2026-12-11, pedido do usuário)
- **Registro:** `game.registry` chave `'jogadores'` = `[{ personagem, teclado: 'p1'|'p2'|null, pad: number|null }]`, índice = slot (0 = 1P), `pad` = `gamepad.index` do navegador. **Ausente = 1 jogador** (nada muda). Escrito pela interface (`src/ui/jogadores.js`); quem precisar só lê.
- **Interface (PRONTO):** entrar na seleção de ninja com START (outro controle) ou NUM 1 (2º jogador do teclado: setas, NUM 1 confirma, NUM 2 volta); ninjas não se repetem; `data.personagens` leva todos para a `Stage`; HUD compacto quando há 2+ (e `criarControle` ouve todos os controles); pausa, resultado e desafios consideram todos.
- **Combate (Frente 4, PRONTO 2026-12-11):** `ControleJogador` usa o aparelho do slot. Se `scene.registry.get('jogadores')?.[lutador.indice]` existir: teclado = `CONTROLES[e.teclado]` (null = nenhuma tecla) e controle = `navigator.getGamepads()[e.pad]` (null = nenhum). Sem registro: como hoje.
- **Fase (Frente 2, PRONTO 2026-12-11):** (a) jogador caído volta com 30% de vida quando a onda termina (se há alguém de pé) e na parte seguinte; (b) vida dos inimigos × 1 / 1,3 / 1,6 / 1,9 para 1–4 jogadores (`StageScene`: `VIDA_POR_JOGADORES`, chefe, grupos de vida e o ninja escondido na árvore inclusive); (c) câmera, entradas e objetos conferidos com 4 jogadores (nada mudou: a câmera segue a média dos vivos e prende todos na tela).

## Corrente entre dois lutadores (Frente 2, 2026-12-12)
Ficha do personagem: `"corrente": { "par": "<id do outro>", "ancoras": { "<folha>": [[x, y], …por quadro] } }` (coordenadas do quadro).
`src/stages/Corrente.js`, chamado pela `StageScene`, desenha a corrente; é só visual (sem acerto). Quem trocar uma folha dessas
fichas precisa atualizar as âncoras da folha.

## Multiplayer online pelo navegador (2026-12-12, decisão do usuário)
- O multiplayer do jogo **será online, no navegador**: cada jogador na própria tela. A rede ainda não existe (hoje só há co-op local).
- **Registro novo:** `game.registry` chave `'jogadorLocal'` = slot (0 a 3) do jogador desta tela, na lista `'jogadores'`. A camada de rede escreve; ausente = tela compartilhada.
- **Interface (PRONTO):** com `'jogadorLocal'`, a HUD mostra só o painel desse jogador, no layout grande, e ignora combo e dicas dos outros.
- Plano da rede (etapas e o que cabe a cada frente): `docs/PLANO_ONLINE.md`.

## Telas do multiplayer (2026-12-12, Frente 3)
- **Núcleo mudou:** `src/main.js` registra as cenas `Multiplayer` e `Sala`.
- **Sala** (`src/meta/Sala.js`): hoje **simulada** (sem rede; os outros jogadores são de teste). As telas só falam com `Sala` (`criar`, `entrar`, `sair`, `atualizar`, `ficarPronto`, `cancelarPronto`, `definirFase`, `comecar`, `partida`, `reabrir`, `aoMudar`). A camada de rede troca o miolo mantendo essa interface; o número de vagas é parâmetro (4; 8 no versus).
- Começar uma partida de sala escreve `registry.jogadores` (só o jogador desta tela tem teclado/pad) e `registry.jogadorLocal`; o menu principal apaga os dois.
- Save: campo novo `apelido` (texto).

## Modo sincronizado da luta (2026-12-12, Frente 3; NÚCLEO mudou)
- `src/core/Sincronia.js`, instalado por `src/main.js`. Liga só quando `game.registry` tem `'semente'` (número). Quem escreve é a sala (`SalaScene`, depois a rede); o menu principal apaga. Sem ela, o jogo não muda.
- Ligado: a cena `Stage` anda em passos fixos de 60 Hz (contados depois do `create`), `Math.random` dentro do passo vem de (semente, parte, passo) e os tweens da fase andam no passo. `scene.events` emite `'passo'` ao fim de cada um.
- **Regra para Frentes 2 e 4:** o que muda a luta não pode usar `Date.now`, `performance.now`, `setTimeout`, o relógio da cena de outra origem, nem ler Opções/save do aparelho. Enfeite que depende de Opções (como `clima`, `figurantes`, `efeitos`) deve ficar fora do sorteio da luta: se criar um sistema novo desses, avisar para incluir na lista de `Sincronia.js`.
- **Interface:** quem escuta o `EventBus` de fora da luta embrulha o ouvinte com `foraDaLuta(fn)` (a HUD já faz).
- Conferir depois de mexer na luta: `tools/testes/repetir.js` (uso no topo do arquivo).

## Partida em rede: botões e ficha (2026-12-13, Frente 3; NÚCLEO e combate mudaram)
- `registry 'partida'` = `Partida` (`src/core/Lockstep.js`), criada pela `Sala` quando a missão começa e apagada ao voltar ao menu. Sem ela nada muda.
- `partida.ficha` = `{ faseId, semente, jogadores: [{ id, apelido, personagem, skins, liberados, tudo }] }`; o índice é o slot na luta.
- **Botões (contrato do `ControleJogador`):** em rede o `Lockstep` troca `controle.k` por `{ acao: { isDown, _justDown } }` e `lerControle()` por `null`, e escreve neles a cada passo. Quem mexer no controle mantém `k` com todas as ações e toda leitura de botão passando por `k` ou `lerControle()`.
- **Dados de cada jogador que mudam a luta vêm da ficha, nunca do `Save`:** skin (`Lutador`) e formas liberadas (`formaLiberada(id, lutador)` em `Modos`). Qualquer outra coisa nova lida do save dentro da luta entra na ficha (`meusDados()` em `src/meta/Sala.js`).
- Transporte: `src/meta/Rede.js` (`abrirCanal`): WebRTC quando há servidor de salas (`data/ui/rede.json`), senão `BroadcastChannel`.
- A sala só aceita telas com o mesmo carimbo (`src/meta/Versao.js`): lê os módulos de `src/` carregados e os dados listados nos índices. **Arquivo de dado novo que mude a luta e não seja alcançado por `roster`, `inimigos`, `stages/index` ou `golpes/index` precisa entrar na lista de lá.**

## Sons (2026-12-13, Frente 2 — núcleo)
- Pacote `data/audio/sons.json` (`pacote:sons`, carregado pelo BootScene): `audios` (chave `som:<nome>`), `grupos`, `regras` (nome do efeito `fx:` → grupo; vale a primeira) e `semVoz` (quem não grita).
- API em `src/core/Sons.js`: `tocarSom(scene, grupo, op)`, `somDoFx` (já chamado por `tocarFx`/`fxSegurado`), `grito(lutador, chance)`.
- Música de fase: campo `musica` no JSON da fase.
- `somJutsu(lutador, golpe)` usa `perfisGolpes` no `sons.json`: concentração por elemento ao começar golpe com custo ou secreto.
- **2026-12-13 — áudio por golpe:** `perfisGolpes` e `regrasGolpes` em `sons.json` resolvem `preparo`, `ataque` e `acerto`. O nome de exibição tem prioridade sobre animação/efeitos. O golpe pode declarar `sons: "raio"` (perfil), `sons: { preparo, ataque, acerto }` ou `sons: false`. Cada fase aceita nome de grupo, `{ grupo, volume, intervalo, tom }` ou `null` para silêncio. Sem `acerto`, usa impacto leve/forte conforme o golpe.
- `Lutador.usarGolpe` resolve o perfil na cópia em execução. Preparação toca após validar chakra/recarga; ataque toca uma vez no início ativo, depois da carga/preparo, inclusive se errar. Disparos posteriores de rajada repetem o ataque uma vez por leque. Contato e defesa tocam em `fxAoLevarGolpe`, mesmo sem textura. `tocarFx`/`fxSegurado` aceitam `som: false` para efeitos cujo som já foi tratado pelo contato.
- Áudio respeita `volumeEfeitos`, bloqueio do navegador, distância da câmera e limite de 16 efeitos simultâneos. Intervalos são por cena e reiniciam em `shutdown`. Sorteios e reprodução usam `foraDaLuta`, preservando o RNG do multiplayer. Mantidos os 46 arquivos CC0 já creditados em `assets/audio/CREDITOS.md`.
- Regressão de áudio: `node --test tools/testes/sons.mjs` verifica perfis, arquivos, fases de áudio, defesa, silêncio, volume, reinício, variantes ausentes, polifonia e isolamento do RNG.
- Validação no navegador: 46 sons carregados; reprodução confirmada no ataque comum do Naruto, Rasengan, Chidori, Raikiri, jutsus de Dosu/Zaku e Senbons Sonoros da Kin. O teste `repetir({ fase: 'campo_treinamento', segundos: 10, golpes: true, opcoesDiferentes: true })` ainda diverge no passo 294 (posição/altura do boneco de treino); o mesmo resultado ocorre substituindo todo o módulo de áudio por funções vazias no navegador. Essa divergência de sincronização permanece pendente, fora da integração de áudio.
- Comuns da invasão (2026-12-14): golpe `zigueY { amplitude, ciclos }` (com `avancoExato`: oscila em y durante o avanço; Ninja do Som); `sopro.semDesenho` (não desenha a corrente padrão; Ninja da Areia).
- Kisame (2026-12-14):
  - golpe `tubaroes {quantidade, raio, raioY, vel, vida, alcanceBusca, dano, drenaChakra...}`: tubarões em volta que mordem uma vez (Goshokuzame).
  - golpe `suiroSame {alcance, max, duracao, tubaroes, intervalo, dano, drenaChakra, danoFinal, lancaFinal, alphaEsfera}`: prende numa esfera; o golpe precisa de `seguraTira`.
  - personagem `samehada {devora, chakra}`: na defesa, come projéteis de chakra que vêm pela frente (não os físicos).
  - clone `tinta`, `alpha`, `fxSurge`, `fxEstouro`: tinge o clone e troca a fumaça pelo efeito dado.
  - golpe `jato {duracao, alcance, cresce, intervalo, dano, empurrao, empurraoFinal, bocaX, bocaY, alturaPonta, largura, espessura, fx}`: feixe contínuo da boca que acerta a cada `intervalo` (L da Fusão).
  - projétil `escalaReserva` (escala da folha `reserva` enquanto a própria não existe) e `fxImpactoEscala` (escala do `fxImpacto`).
  - golpe `dominio {jorro, sobeDe, sobe, nado, passadas, passadaQ, pausa, desce, dano, danoFinal, faixa, lancaFinal, prende, alphaAgua, margem, bocaX, bocaY, topo}` (secreto da Fusão do Kisame): a água enche a tela e ele dá passadas a nado (TecnicasKisame.js).
  - golpe `katsuyu {x, duracao, intervalo, alcance, faixa, dano, veneno, cura, raioCura, fx}` (Tsunade, L): lesma pequena que cospe ácido e cura; `tsutenkyaku {pe, dano, atordoamento, alturaMax, fendas, escalaFenda, escalaOkasho, gigante, acidos, danoAcido, veneno, lancaAcido, invocar, impacto, qInvocacao}` (secreto; `invocar` = nasce na palma no chão, toca `fx:tsunade_katsuyu_invocacao` e emenda na gigante parada e o impacto `impacto` quadros depois): racha a tela e Katsuyu gigante; `rajada {roteiro, socos, alcance, danoSoco, avancoTotal, distPreso, danoSocao, empurraoSocao, tontoSocao, danoMartelo, lancaMartelo, aneis, cura}` (secreto do Byakugō): 10 socos, socão e martelo duplo na tela toda; ambos aceitam `roteiro: [[quadro, tiques]]` (a técnica comanda a tira do corpo) (TecnicasTsunade.js).

**Escala dos pontos fixos no corpo (2026-12-15).** Estes pontos acompanham `desenho.escala` do personagem: o x/y de `fxGolpe` sem `noAlvo`, o x/y de `fxTira`, o `voaDe`, a saída de projétil (`saidaX`/`altura`) e o braço de chakra (`ombro`/`altura`). O código multiplica cada ponto por `desenho.escala / escalaFx`. `escalaFx` fica no topo de `data/golpes/<id>.json` (padrão 1) e diz em que escala os números foram afinados; o Dosu usa 0.86. Os pontos de mão e de boca já eram multiplicados pela escala. As caixas de golpe e de corpo não mudam.

**Jirōbō (2026-12-15).**
- **Golpes:** `data/golpes/jirobo.json` está listado em `data/golpes/index.json`. Os golpes de terra são campos novos tratados por `src/combat/TecnicasJirobo.js`; por enquanto o desenho é provisório, feito em código:
  - `domo`: cúpula que prende o alvo como `amarrado` e rouba chakra;
  - `muralha`: secreto; duas muralhas se fecham sobre o alvo, esmagam, roubam chakra e curam o Jirōbō;
  - `golem`: secreto 2; o golem prende o alvo e o traz para a frente do Jirōbō, que dá 5 socos e um martelo final.
- **Segunda forma do chefe:** `ia.segundaForma: { vida, forma, curaTotal }` (`IAInimigo.js`). A vida não cai abaixo de `vida` × vida máxima enquanto ele não se transforma. Quando fica livre, ele liga a `forma` sem fim, pela `animEntrada`, e com `curaTotal` volta à vida cheia. No chefe Jirōbō isso fica em `comoChefe.ia`, com 30% e `selo2`.

**Kidōmaru (2026-12-15).**
- **Golpes:** `data/golpes/kidomaru.json` está listado em `data/golpes/index.json`. Campos novos de golpe, tratados por `src/combat/TecnicasKidomaru.js` (desenho provisório em código):
  - `armaduraOuro: "<id da amplificação>"`: liga essa amplificação temporária (sem passos próprios) no ativo do golpe; o Kidōmaru usa `amplificacoes.armadura_ouro`;
  - `aranha: { distancia, escala, raioTeia, alcance, faixa, danoTeia, preso, filhotes, de, cada, danoFilhote, danoFinal, lancaFinal, some }`: secreto; usa as texturas `aranha_gigante:parado`/`aranha_gigante:teia`;
  - `flecha: { velocidade, alcance, altura, saidaX, faixa, dano, derruba, lanca, empurrao, guiada, raioExplosao }`: flecha que atravessa (cada alvo leva 1 acerto);
  - `flechaGuiada: { tiros: [quadros], dano, danoFinal, lancaFinal, raioExplosao }`: salva de flechas; a última é guiada e explode.
- **Campo de modo `tinta: ["#hex", "#hex"]`** (amplificação, forma ou modo permanente): o corpo pisca entre essas cores enquanto o modo vale (`Lutador.desenharFogo`). Status com cor própria têm prioridade.
- **Chefe:** `comoChefe.ia.segundaForma` com 30% e `selo2`, igual ao Jirōbō.

**Sakon (2026-12-15).**
- **Golpes:** `data/golpes/sakon.json` está listado em `data/golpes/index.json`. Campos novos, tratados por `src/combat/TecnicasSakon.js` (desenho provisório em código):
  - `rashomon: { distancia, largura, altura, sobe, dano, faixa, lanca, duracao, desce }`: portão que sobe à frente, esmaga quem está em cima, apaga projéteis inimigos que chegam nele e não deixa inimigo atravessar enquanto está de pé;
  - `parasita: { alcance, faixa, voo, cada, danoTick, soco, danoFinal, lancaFinal, lento }`: o Ukon voa até o inimigo mais perto à frente, entra nele (status `lentidao` + dano a cada `cada` quadros) e no quadro `soco` o golpe final acerta o alvo.
- **Clones modo `lutar`, campos novos (Clones.js):** `anims: { parado, andar, correr }` troca as tiras de esperar/andar/correr; `animDoGolpe: true` toca a tira do próprio golpe (`ataqueN.anim`, inclusive da forma) em vez de `ataqueN`. O Ukon separado usa as tiras `selo2_*` assim.

**Tayuya (2026-12-15).**
- **Golpes:** `data/golpes/tayuya.json` está listado no índice. Campos novos, tratados por `src/combat/TecnicasTayuya.js` (desenho provisório em código):
  - `doki: { quantidade, distancia, espaco, sobe, duracao, cada, prepara, alcance, faixa, anda, dano, danoUltimo, derrubaCada, lanca, golpes, desce, escala }`: Doki que saem do chão e batem no inimigo mais perto; `golpes > 0` = só essa quantidade de pancadas e somem;
  - `vermes: { quantidade, abre, alcance, faixa, prende, cada, danoTick, chakraTick, danoFinal, lancaFinal, danca, golpesDanca, intervaloDanca, danoDanca }`: vermes espirituais que prendem (`amarrado`), comem vida e chakra e derrubam no fim; `danca: true` põe os Doki em volta do alvo, batendo antes;
  - `correntes: { alcance, faixa, sobe, prende, dano }`: correntes que prendem o inimigo mais perto à frente;
  - `ilusao: { alcance, faixa, cada, danoTick, duracao, danoFinal, lancaFinal }`: notas em volta de cada inimigo no alcance, com `distracao` e dano contínuo; o fim derruba.


**Kimimaro (2026-12-15).**
- **Golpes:** `data/golpes/kimimaro.json` está listado no índice. Campos novos, tratados por `src/combat/TecnicasKimimaro.js` (ossos provisórios em código):
  - `ossosChao: { distancia, passo, quantidade, cada, altura, faixa, dano, lanca, sobe, fica, desce }`: fila de lâminas de osso que brotam à frente, uma a cada `cada` quadros. Cada alvo leva no máximo 1 acerto por golpe, que derruba.
  - `sawarabi: { largura, passo, fileiras, velocidade, altura, faixa, dano, lanca, sobe, fica, desce }`: floresta de ossos que nasce nos pés do dono e se espalha para os dois lados a `velocidade` px por quadro até cobrir a câmera. Acerta 1 vez quem está no chão (derruba, lança, quebra a defesa).
  - `yanagi: { raio, ossos, gira }`: só visual, com ossos girando em volta do corpo enquanto dura o golpe. O dano vem da caixa do golpe.
- **Lutador.js:** `tiraDaForma(nome)`. Um golpe cuja `anim` já tem o prefixo da forma (`selo2_c2`) conta como tira própria e não avermelha o corpo.

### Folhas de efeito nas técnicas do Quarteto do Som e do Kimimaro (2026-12-15)
- As classes de `TecnicasKimimaro/Jirobo/Kidomaru/Sakon/Tayuya.js` usam a folha `fx:*` quando ela existe (`temFx`) e caem no desenho em código quando não existe. Nada muda no JSON para quem já usava essas técnicas.
- Quadros que as técnicas esperam (contrato com a Frente 1; não renumerar sem avisar): `jiro_cupula` 0 racha / 1–3 sobe / 4 brilho / 5–6 desaba; `jiro_muralha` sobe 1–2, fecha 3, desmorona 5–7; `jiro_golem` sobe 0–3, soco 4, desaba 5–7; `kido_teia` 0 bola / 1 abrindo / 2–5 aberta; `sakon_rashomon` sobe 0–3, de pé 3–4, quebra 5–6; `tayu_doki` sobe 0–2, parado 3, ergue 4, pancada 5–6, volta 7; `tayu_correntes` sobem 0–2, presas 3–4, arrebentam 5.
- Projéteis novos por JSON: `projetil.sprite` = `fx:kido_teia` (com `trecho`), `fx:kido_kunai_ouro`, `fx:jiro_bloco`, `fx:kimi_bala`, `fx:tayu_notas`.


## Quarteto do Som + Kimimaro, rodada 2 (2026-12-15, Frente 4)
- **`transformacoes.selo1`** (os 5): forma comum (`prefixo "selo1_"`, `passos ["baixo"]`). Tiras esperadas da Frente 1: `selo1_transformar` (48 q), `selo1_fim` (30 q), `selo1_c1..cN` e, opcionais, `selo1_parado/andar/correr/...` com as marcas na pele.
- **Campos novos de golpe:** `hanaInvestida {idas, velocidade, rx, dano, danoFinal, lanca}` · `sawarabi.sobAlvos/atrasoMax` · `lancaTerra {...}` · `pedraGigante {sobe, ergue, voo, largura, altura, dano, lanca, depois}` (folha `fx:jiro_pedra_gigante`, opcional) · `domo.escalaFolha`, `muralha.escalaFolha` · `aranha.fica/ciclo/filhotesCiclo` · `flechaCarregada {carga, dano, faixa, alcance, raioExplosao, danoExplosao, lanca, escala}` · `flecha.atravessa/escala/danoExplosao/pausa` · `ukonAgarra {...}` · `ukonFunde {...}` (mesmos campos do `parasita` + `derrubaFinal`) · `parasita.rajada/cadaRajada/danoRajada/raioFinal/prende/semSoco`.
- **`dupla` na forma** (`{dx, dy, passo, dano, prefixo}`): o Lutador cria o parceiro ao transformar (`iniciarDupla`, TecnicasSakon.js) e o recria se sumir; ele some quando a forma acaba.
- **`rastros.<tipo>.cor` / `rastro.cor`** (2026-12-15): a folha padrão do rastro perde o azul e sai na cor `#rrggbb` (luminância × cor; `brilho` opcional, padrão 1,15).
- **`aura` na forma** (2026-12-15): `false` = sem contorno brilhante e sem labaredas de entrada; número = força do contorno (padrão 3).

- **Jirōbō rodada 6 (2026-12-16, Frente 4):** golpe `fioDreno {alcance, faixa}` (fio fx:jiro_drenar do alvo agarrado); `lancaTerra.dasMaos` + `alturaMao`, `escalaQuebra`; `domo.minDist`; `muralha.antecipa`, `muralha.tremores`; `pedraGigante.dasMaos {x, alt, larg}`, `pedraGigante.tremores`, `pedraGigante.subida`. Detalhes em src/combat/TecnicasJirobo.js.
- **Kidōmaru/Tayuya rodada 6 (2026-12-16, Frente 4):** `flecha.tiros [t...]`, `flecha.arco`, `flecha.leque n`, `flecha.sprite`, `flecha.atordoamento`; `flechaCarregada.solta` (tique do golpe); `aranha.anda` + velocidade/alcancePerto/danoGarra/teiaLonge/recargaTeia/recargaGarra; `vermes.esperaDanca`. Folhas opcionais: fx:kido_impacto, kido_carga, kido_disparo, kido_flecha_gigante, tayu_doki1..3, tayu_impacto.
- **Sakon rodada 6 (2026-12-16, Frente 4):** forma `animEntrada2`/`quadrosEntrada2` (segunda tira de entrada emendada); `dupla { dx, dy, dyGolpe, passo, dano, atraso, alcanceExtra }`; golpe `ukonAtraso`; `rashomon.alturaFolha`, `rashomon.duplo` + espera/queda/deitado/raioQueda. `fxAcerto` cuja folha não existe cai no impacto padrão. Folhas opcionais: fx:sakon_acerto; fx:sakon_rashomon é escalada pela altura.
- Amplificação (2026-12-16, Selo 1 do Sasuke): `prefixo` (como a forma: enquanto ligada, sem forma, cada anim usa `<prefixo><nome>` se a tira existir) e `animSaida` + `quadrosSaida` (tocada quando ela acaba sozinha, por tempo ou chakra, em pé e livre).
- **Contas (Frente 3, 2026-12-18):** o servidor é um Worker único (`servidor/`, config em `tools/publicar/wrangler.jsonc`): site + `/salas/` + `/api/conta/`.
  O save local ganhou `conta: { email, revisao, sujo }` (só deste aparelho; as opções e esse registro não vão para a conta) e
  `Save.gravar(silencioso)`, `Save.aoGravar`, `Save.paraConta()`, `Save.deConta()`, `Save.vazio()`, `Save.carregado`. `src/meta/Conta.js` cuida
  do login e do envio; sem servidor de contas o menu não mostra CONTA. `data/ui/rede.json` não mudou; no site publicado o
  `rede_publicado.json` aponta para o próprio endereço. Detalhes e como publicar: `servidor/LEIAME.md`.

## Áudio dos repositórios — elenco ampliado
- data/audio/sons.json seleciona 85 chaves de efeitos/vozes provenientes dos repositórios do usuário; arquivos e hashes em data/audio/fontes.json. Audios CC0 antigos são preservados no disco.
- sonsDoGolpe(scene, golpe, personagem) considera as regras de personagens[id].regrasGolpes antes das regras gerais. O campo explícito golpe.sons continua tendo prioridade. Lutador resolve o perfil antes de trocar o nome de exibição pelo slot. Projéteis e cópias herdam o perfil resolvido.
- vozes[id] = { ataque, dano }: grupos da voz do próprio personagem. grito aceita o quarto argumento tipo (ataque por padrão); receberGolpe passa dano. Sem grupo próprio e com usarVozGenerica:false, não há voz substituta. Volume e RNG continuam isolados em foraDaLuta; vozes não recebem variação de tom.
- Cobertura configurada: 31 personagens do roster e Orochimaru inimigo; famílias específicas de Hyūga, insetos, marionetes, presas, sombra, Akimichi, medicina, terra, teias, flauta e ossos. Os demais inimigos usam as regras gerais.
- Fases encontradas: dez no índice atual, todas com música de Bleach vs Naruto. Arena Chūnin usa narutoboss. Tanzaku e Vale do Fim recebem trilhas nos JSON de _futuro, sem alteração do índice de fases.
- As vozes identificadas cobrem 17 ninjas; os demais têm efeitos, sem emprestar a voz de outro personagem. Famílias temáticas reaproveitam efeitos quando não existe amostra exclusiva identificada.
