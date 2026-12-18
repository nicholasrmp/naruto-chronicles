# CONFIRMADO no arquivo do jogo (2026-12-02)
Extraído do `Downloads/ntsdCE_setup/ntsdCE_setup.exe` com innoextract (sem instalar) para `Downloads/ntsd_extracted/`;
`.dat` decodificados em `Downloads/ntsd_extracted/_decodificado/` (chave do LF2 "SiuHungIsAGoodBearBecauseHeIsVeryGood", deslocamento 12, após 123 bytes de cabeçalho).
**Só referência de jogabilidade e composição — nenhuma imagem do NTSD entra no projeto.** As seções abaixo desta são da pesquisa web (mais incertas).

## Mapas da Community Edition (`bg/sys/<pasta>/bg.dat`; tela do LF2 794×550)
| pasta | nome | largura | faixa de chão (z) |
|---|---|---|---|
| sb | Naruto_Bridge (Ponte) | 2500 | 294–372 |
| Valley | Valley_of_the_End | 850 | 400–530 |
| Forest | Forest_of_Death | 2030 | 420–505 |
| Academy | Ninja_Academy | 1400 | 445–495 |
| Arena | Arena (Exame Chūnin) | 950 | 420–525 |
| River | Forest_River | 1000 | 445–525 |
| RamenPlace | Ichiraku_Ramen | 750 | 425–525 |
| Path | Mountain_Path | 1000 | 390–505 |
| Deep | Deepest_Forest | 1100 | 350–470 |
| Grassland | Grassland | 1000 | 335–485 |
| CastleRoof | Castle_Roof | 800 | 435–525 |
| District | District | 960 | 450–525 |
| Hideout | Oro's_Hideout | 1500 | 350–510 |
| Cave | Akatsuki_Cave | 1000 | 335–490 |
| Rain | City_of_Rain | 1050 | 430–520 |
| SandCountry / SnowCountry | Sand_Country / Snow_Country | 1020 / 2040 | 375–475 / 390–490 |
| Springs | Hot_Springs | 810 | 465–525 |
| kh / lrf / oz / tf / village | Konoha_Evening / Lunar_Forest / Sunrise / Dark_Forest / Leaf_Village | 3032 / 3200 / 900 / 1400 / 1336 | — |

## Como montam um mapa (formato `bg.dat`)
- `layer: <bmp> transparency width x y [loop] [cc c1 c2] layer_end`. **Preto = transparente.** `width` da camada em relação à largura do mapa define a parallax (camada mais estreita rola mais devagar).
- `loop: N` repete a imagem a cada N px. O chão é feito de **faixas finas repetidas** (ex.: Floresta da Morte: a mesma tira em 6 alturas com `x` −5…−25) → quebra a repetição com pouca arte.
- **Camadas animadas por tempo:** `cc` = ciclo em quadros, a camada aparece de `c1` a `c2`. Usos: chamas da Ponte (4 imagens alternando), cachoeira, e um **figurante animado** (Anko comendo no fundo da Floresta da Morte, 14 quadros).
- **Marcos únicos** sem repetir: castelo e colina da Ponte, estátuas do Vale do Fim, a Academia, a barraca do Ichiraku. A maioria dos mapas é **um painel só, quase frontal**, com o chão numa faixa estreita embaixo (≈15–25% da altura).
- Mapas curtos (750–1100 px) para luta e longos (2000–3200) para o Stage Mode.

## Itens (`data/data.txt` + `chars/weapon*.dat`)
| id | item | tipo LF2 | durabilidade (`weapon_hp`) |
|---|---|---|---|
| 100 | heal_scroll (pergaminho de cura) | 4 arremesso/uso | 999 |
| 101 | ex_tag (selo explosivo) | 4 arremesso | 200 |
| 120 | kunai | 1 arma leve | 200 |
| 121 | shuriken grande (Fūma) | 4 arremesso | 400 |
| 521 | shuriken menor | 4 | 400 |
| 122 | healing (cura) | 6 bebida | — |
| 123 | “beer” (garrafa → chakra) | 6 bebida | — |
| 507 | pedra | 2 pesada | 800 |
| (sprite weapon3) | caixote | 2 pesada | — |
- Pesados (pedra, caixote) **se levantam e arremessam**; armas se gastam e quebram (`broken_weapon.dat`).
- Fases do Stage Mode (`data/stage/stageN.dat`): `<phase> bound: X` = trava a câmera em X; inimigos com `hp`, `times` (quantos), `ratio`; **bebidas surgem no começo da phase** (`id: 121 x: 400 #milk`, `id: 122 #beer`); chefes marcados `<boss>`; um objeto "criminal" (`id: 300 act: N`) mostra **painéis de diálogo** entre as phases.

## O que trouxemos para o nosso jogo
- Camada de marco único: `"repetir": false` (aparece uma vez em `x`) + `"ordemY"` (ordena com os lutadores).
- Camada animada: `"animacao": { "quadros": n, "fps": f }` (tira horizontal) — água, chamas, figurante ao fundo.
- Itens caindo do céu no começo da onda: `"itens": [...]` na onda.
- Para a Frente 1 (ideia): levantar e arremessar caixote/pedra; armas que se gastam; selo explosivo arremessável.

---

# Referência de cenários e itens: NTSD / NTSD Community Edition (LF2)

Pesquisa de 02/12/2026. Só ideias de jogabilidade e estrutura; nenhuma arte será copiada.
Marca (?) = não confirmado em fonte. **Aviso: a ModDB devolveu 403 (páginas do mod, da CE e dos downloads) e a wiki do LF2 (fandom) devolveu 402. Não consegui ler a lista de mapas nem o changelog.** Muita coisa abaixo é (?) por isso.
Para fechar as lacunas: abrir no navegador as galerias da ModDB (links no fim), ou instalar a CE e olhar `bg/` e `data.txt` (só para consulta).

## 1. Backgrounds do NTSD e da CE

Confirmado em fonte:
- O NTSD é um mod do LF2 com cerca de 40 personagens, equipe liderada por zxcv11791; a versão 2.4 saiu para os motores 1.9 e 2.0a. Fonte: [LF Empire, NTSD](https://www.lf-empire.de/lfe-fileplanet/versions/721-naruto-the-setting-dawn-ntsd)
- O Stage Mode (single player) segue o Naruto Shippuden até o arco "Invasão de Pain". Mesma fonte.
- Na 2.4 a primeira fase ganhou cenas com diálogo; as outras não ganharam. O modo é descrito como muito difícil. Fonte: [Craving4Gaming, NTSD 2.4](https://craving4gaming.wordpress.com/2010/07/06/naruto-the-setting-dawn-v-2-4/)
- A CE tem releases Season 6, 6.5 e 7 na ModDB. A 6.5 adiciona Susanoo para Sasuke, Itachi e Madara. Fonte: resultado de busca da [ModDB, Downloads da CE](https://www.moddb.com/mods/naruto-the-setting-dawn-community-edition/downloads), página do download não abriu.

NÃO confirmado: nome de cada mapa, lugar do anime e quais entram no Stage Mode. Como o Stage Mode vai até Pain, a lista provável abaixo é suposição minha, a validar:

| Mapa provável (?) | Lugar do anime (?) | No Stage Mode (?) |
|---|---|---|
| Vila da Folha (rua/portão) | Konoha | provável (arco Pain) |
| Floresta / campo de treino | Konoha / Terreno de Treino | ? |
| Vale do Fim | Cachoeira Shūmatsu no Tani | ? |
| Esconderijo Akatsuki / cavernas | Covil da Akatsuki | ? |
| Cratera de Konoha | Pós-Pain | provável |
| Arena de Chūnin / Floresta da Morte | Exame Chūnin | ? (não é Shippuden) |

Mapas do LF2 original citados em fórum (existem como backgrounds do jogo-base ou de pacotes): HK Coliseum (mapa de PvP), School Coliseum, Aztec Lakeside, Shuttle Hall, Gargoyle Hall, Farm. Fonte: [LF Empire, tid=11307](https://lf-empire.de/forum/printthread.php?tid=11307)

## 2. Como o LF2 monta um cenário

Fonte principal: exemplo de `bg.dat` do "Devil's Hall" em [LF Empire, tid=11444](https://lf-empire.de/forum/printthread.php?tid=11444) e a [referência do data.txt](https://lf-empire.de/lf2-empire/data-changing/reference-pages/187-datatxt).
- Cada cenário é uma pasta com `bg.dat` (texto), imagens de camada e uma imagem de sombra. Registrado no `data.txt`, seção `<background>`, como `id` + `file`.
- Campos do exemplo: `name`, `width` (2400 px no exemplo), `zboundary: 374 518`, `shadow` + `shadowsize: 37 9`, e blocos `layer ... layer_end`.
- Cada camada: imagem, `transparency`, `width`, posição `x`/`y` (y=128 no exemplo) e, opcionalmente, `loop`.
- **zboundary = faixa de chão em profundidade** (dois valores, mínimo e máximo; no exemplo 374 a 518, ~144 px de faixa). A função é inferência minha pelo nome e pelos números (?): o post não explica. Equivale ao nosso `chao.yMin..yMax`.
- `loop` (509 no exemplo) provavelmente repete a camada na horizontal para elementos que correm (nuvem, água) (?). Não explicado na fonte.
- Largura típica: 2400 px (um exemplo só). O LF2 tem janela de 794x550, então o mapa tem ~3 telas (?).
- Limites laterais: a câmera para nas bordas do `width`; personagens não saem do mapa (comportamento do jogo, sem fonte citável) (?).
- A seção `<background>` do `data.txt` usa as linhas 2 a 6 como cenários do Stage Mode (as 5 fases). Fonte: referência do data.txt.
- Camadas animadas em arquivo: só sei que o formato aceita várias camadas com `loop`; água/nuvens animadas pelo quadro não confirmado (?).

## 3. Itens e pickups

LF2 base (fontes: [Wikipedia, LF2](https://en.wikipedia.org/wiki/Little_Fighter_2) e busca na wiki do LF2 fandom):
- Caem do céu de vez em quando, ou ficam num cenário já posto. Ids 100 a 199 do `data.txt` "podem cair do céu".
- Tipos de objeto no `data.txt`: 1 arma leve, 2 arma pesada, 3 ataque especial, 4 arma de arremesso, 6 bebida. Fonte: referência do data.txt.
- Armas leves: taco de beisebol, enxada, espada de gelo, faca; de arremesso: bola de beisebol, bumerangue, faca. Pesadas: pedra (boulder), caixa, armadura do Louis. Bebidas: leite e cerveja.
- Cura: leite recupera HP e MP; cerveja recupera MP rápido. Essa descrição vem do **Little Fighter 1** (StrategyWiki); no LF2 os números exatos não confirmei (?).
- Armas desgastam e quebram ("All weapons take damage... will eventually break"). Fonte: Wikipedia.
- Pesadas se erguem com as duas mãos e se arremessam; leves ficam na mão e dão bônus de dano (?).

NTSD: não achei lista de itens em nenhuma fonte lida. Suposições a conferir: pergaminhos de chakra, kunais/shurikens de pegar, bolinhas de soldado (pílulas) e ramen como cura (?). Não usar como fato.

## 4. Stage Mode

LF2 base (Wikipedia): 5 fases; o jogador escolhe a fase e a dificuldade ao iniciar; chefes em pontos fixos (Bat na 5-2, LouisEX na 3-5, Firzen na 4-5, Julian como chefe final na 5-5, ou seja, o chefe vem no fim de uma subfase); a v2.0 criou o Survival (ondas até morrer). Cada fase tem subfases "X-Y" (?: 5 subfases por fase pelo padrão 3-5, 4-5, 5-5).
NTSD: um Stage Mode único seguindo o enredo de Shippuden até Pain; diálogos só na 1ª fase (v2.4). Número de fases, ondas e chefes: não confirmado (?). O que acontece entre ondas: no LF2 a tela trava, surgem inimigos em ondas e a câmera libera ao limpar (?; descrição de memória, sem fonte).

## 5. Lições para o Naruto Chronicles (ideias, nunca arte)

1. **Fase = largura fixa de ~3 telas** (nosso 640 px x 3 = ~1920 a 2400), camadas de parallax e uma faixa de chão curta e legível. Copiar a ideia do `zboundary` como `chao.yMin..yMax` bem estreita.
2. **Ondas com trava de câmera** (estilo Streets of Rage): travar, limpar, liberar. Mostrar seta "avance" ao liberar.
3. **Itens que caem do céu ou ficam no cenário**: um de cura de HP (ex.: ramen), um de chakra (pergaminho), armas de arremesso (kunai/shuriken) com durabilidade, e objetos pesados (caixote, pedra) que se pegam e se arremessam.
4. **Armas quebram**: dá risco/recompensa e evita que fiquem fortes demais.
5. **Chefe no fim da subfase** e um modo Survival (ondas infinitas) como Desafio Secreto, igual ao Survival do LF2 2.0.
6. **Fases curtas, variadas e dentro do arco clássico** (Ponte da Velha, Floresta da Morte, Vale do Fim): a duração do NTSD, difícil e longa, é aviso: ajustar dificuldade por escolha.
7. **Narrativa leve**: o NTSD só pôs diálogo na 1ª fase e foi criticado por faltar profundidade. Uma tela de diálogo curta antes de cada fase basta.
8. **Dados externos**: o LF2 define cenário num texto simples com camadas e `loop`. Nosso JSON de fase já faz isso; manter `loop`/rolagem automática para nuvem e água.

## Links a abrir no navegador (bloqueados para mim)
- [ModDB NTSD](https://www.moddb.com/mods/ntsd-naruto-the-setting-dawn) e [ModDB CE](https://www.moddb.com/mods/naruto-the-setting-dawn-community-edition) (aba Images e Downloads)
- [Release Season 7 da CE](https://www.moddb.com/mods/naruto-the-setting-dawn-community-edition/downloads/ntsd-community-season-7)
- [Trailer 2.5 do NTSD](https://www.moddb.com/mods/ntsd-naruto-the-setting-dawn/videos/ntsd-25-official-release-trailer1)
- Site oficial do changelog (citado na página do LF Empire): ntsd.open-board.com (não testei).
