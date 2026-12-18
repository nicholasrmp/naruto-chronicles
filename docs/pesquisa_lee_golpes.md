# Rock Lee: como os golpes aparecem (NTSD e outros jogos) e o que muda aqui

Pesquisa de 2026-12-08 para a 1ª rodada de ajustes do artefato "Golpes do Rock Lee" (lista do usuário no chat).

## 1. NTSD (Community Edition, instalado em `C:\Program Files (x86)\NTSD Community`)

Lista de golpes (MOVELIST): Double Jump, Leaf Counter, Spin Combo, Dash Spin Combo, Jump Combo, Leaf Whirlwind (D→A),
Drunken Fist, Gate of Opening Front Lotus, Gate of Life Primary Lotus, Gate of Harm Reverse Lotus, Ground Slam, Shunshin Jump.

Linguagem visual das folhas de sprite do Lee no NTSD (renderizadas e vistas nesta rodada):
- **Rastro de chute em arco laranja/marrom e branco**, nunca azul (o Lee não usa chakra).
- **Meia-lua branca de vento** (corte de ar) na frente do chute forte.
- **Riscos horizontais de velocidade** (verde, laranja, branco) e imagem residual atrás do corpo na corrida e nos avanços.
- **Casulo de faixas**: espiral de faixas cinza-claras que enrola o alvo e gira (Lótus).
- **Explosão no chão com cascalho** na queda do Lótus e no Ground Slam.
- **Vapor** saindo do corpo ao abrir os portões.
- Poses giradas na horizontal / de cabeça para baixo (pics 72–81) **não servem**: regra do projeto proíbe corpo deitado.

## 2. Outros jogos (Ultimate Ninja / Ninja Storm / Clash of Ninja) e o anime

- **Konoha Senpū** (Furacão da Folha): giro de 360° com chute alto e, na mesma volta, chute baixo; nos jogos de luta 3D
  vira um **chute giratório saltado**, com o corpo em pé, folhas e vento girando em volta. É o golpe-assinatura: precisa
  ser visualmente único (não pode repetir o giro do combo).
- **Konoha Daisenpū**: versão maior, vários giros seguidos que viram um **redemoinho de vento** com folhas; o corpo continua
  visível no meio do redemoinho.
- **Konoha Shōfū**: chute de baixo para cima que lança o alvo; rastro em **arco que sobe** com folhas.
- **Konoha Reppū / rasteira**: varredura baixa, poeira no chão.
- **Kage Buyō** (Dança da Sombra da Folha): segue o alvo no ar logo atrás dele.
- **Omote Renge** (Lótus Primária): chute que lança, Kage Buyō, **faixas enrolam o alvo**, giro em queda e **impacto forte
  no chão** (cratera, poeira, pedras). Nos jogos Storm o Lee sobe bem alto antes de cair.
- **Portões (Hachimon)**: vapor/aura de calor saindo do corpo, pele avermelhada. Fica para uma forma futura.

## 3. Decisões para o nosso Lee

Paleta de efeitos do Lee: **vento branco e verde-claro + folhas verdes de Konoha**, acentos laranja/marrom permitidos (como no NTSD).
**Sem azul de chakra** em nenhum golpe do Lee.

| Golpe | Problema marcado | Solução |
|---|---|---|
| ataque2 Chute baixo | rastro azul cobre o pé | rastro próprio do Lee, fino e ATRÁS do pé (`fx:lee_rastro_chute`) |
| ataque3 Chute médio | igual ao ataque4 | animação nova: chute lateral reto, sem giro (PixelLab a partir da guarda) |
| ataque4 fim do combo | folhas quase somem, rastro azul | anel de vento com folhas (`fx:lee_rastro_giro`) + folhas maiores |
| bote / investida / Investida da Folha | sem rastro, pouco efeito | riscos de velocidade e imagem residual (`fx:lee_velocidade`), soco com vento (`fx:lee_rastro_soco`) |
| aereo | passa por cima e não acerta | caixa de golpe mais baixa e mais cedo (Frente 4) + rastro de chute |
| senpu (jutsu L) | precisa ser golpe único, com folhas | animação nova: chute giratório SALTADO, corpo em pé; redemoinho de folhas (`fx:lee_folhas_redemoinho`) |
| Daisenpū | faíscas e anéis azuis, corpo some | redemoinho de vento aberto com folhas, centro vazio (`fx:lee_tornado`); tirar faíscas e anéis |
| Shōfū | sem rastro, fraco | arco de vento subindo com folhas (`fx:lee_rastro_subida`) |
| Omote Renge | sobe pouco, faixas quase não aparecem, sem cratera | mais altura, casulo de faixas no alvo (`fx:lee_faixas`), impacto grande (`fx:lee_impacto_chao`) |
| carregar / defender | anel azul de chakra | poeira e vapor só no chão (`fx:lee_poeira_carga`) |
