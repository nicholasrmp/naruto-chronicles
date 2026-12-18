# Estado — Frente PERSONAGENS

Registro do andamento desta frente (o mais recente em cima). Formato: data, o que foi feito, o que foi conferido, o que falta.

## 2026-12-03 (noite) — elenco aprovado, Rasengan refeito, referências do elenco no ChatGPT
- **Elenco aprovado pelo usuário** (GDD §5): iniciais Naruto, Sasuke, Sakura, Iruka; loja Kakashi, Rock Lee, Neji, Shino, Kiba, Hinata, Shikamaru, Chōji, Kankurō,
  Gaara; secretos Zabuza, Haku, Mizuki, Irmãos da Névoa (dupla num personagem), Orochimaru, Itachi, Jiraiya e vilões de fases; transformações secretas e skins
  planejadas. `data/roster.json`: "personagens" só com quem tem ficha (Lee e Gaara na loja; Zabuza e Mizuki secretos por desafio novo em `data/desafios.json`:
  `zabuza_demonio`, `mizuki_traidor`; `lee_sem_jutsu`/`gaara_300` passam a dar Ryō); "planejados" com o resto. Seleção, loja e desafios abrem sem erro.
- **Rasengan** refeito (ver `docs/revisao_naruto_2026-12-03.md`): descida gradual da guarda ao agachado, clone girando as mãos, redemoinho, corrida ninja com a
  esfera na mão de trás, esfera apoiada na palma em cada fase (`brilho.oculto`, `corrida.pontos`). Juiz B 8+ em tudo; juiz A dois 7 no golpe principal.
- **Referências do elenco** geradas no ChatGPT (navegador do app, 4 vistas, fundo magenta, roupa da Parte 1): `efeitos personagens/41. ref_sasuke.png` …
  `56. ref_jiraiya.png` (Sasuke, Sakura, Iruka, Kakashi, Rock Lee, Neji, Shino, Kiba, Hinata, Shikamaru, Chōji, Kankurō, Gaara, Orochimaru, Itachi, Jiraiya).
  Zabuza, Haku, Mizuki e Irmãos usam as referências dos inimigos. Gaara: a cabaça veio com um desenho "MU" que não é do anime.
- **Validação**: artefato "Elenco: validar referências" (https://claude.ai/artifact/5bZT1V3EwETvej1SyJ9xhH; página em `tools/artefato_elenco/`): o usuário marca
  bom/ruim e escreve notas; as marcações ficam no banco do artefato (coleção `avaliacoes`, um documento por personagem) e eu leio com `db_list`.
- Falta: validação do usuário → refazer as ruins → pose idle de combate de cada uma no PixelLab (a partir da referência, nunca por texto).
- **Manto da Raposa (Naruto, uma cauda)** — mecânica pronta, arte pendente. Vida ≤ 30% + carga + Pulo → 15 s com ataque ×1,4, velocidade ×1,2,
  armadura contra golpes fracos (dano ≤ 40, sem derrubar), +4 vida/s e chakra cheio. Liberado pelo desafio secreto `naruto_kyuubi` (vencer A Grande Ponte
  com o Naruto, rank A+). Contrato em CONTRATOS.md (`transformacoes`, prefixo `k1_`). Enquanto não existem as tiras `k1_*`, o corpo fica avermelhado com
  brilho e bolhas (provisório). Referência: `efeitos personagens/57. ref_naruto_kyuubi1.png` (falta o usuário validar; tem um "pirulito" estranho no ombro).
  Teste: `testarNinja('naruto')` 117/117 (5 casos novos da forma).
  **Moveset próprio da forma** (pedido do usuário: "não faz clones, não usa jutsu sexy, não precisa de clone para o Rasengan"), baseado no `kyubi.dat` do
  NTSD (Naruto Kyuubi 1 cauda: Roar D↑A, Chakra Arm D↓A, Chakra Claw Grab D→A, Rasengan D→J; combo de garras, corrida de quatro):
  garras no combo (3º derruba), Bote da raposa (corrida), Mergulho de garras (aéreo), L = Explosão de Chakra (área), U = Fúria da Raposa (4 acertos),
  D→A = Garra de Chakra (alcança ~170 px e puxa), D↓A = Braço de Chakra (longo, derruba), D↑A = Rugido da Raposa (área dos dois lados), D→P = Rasengan da
  Raposa sem clone, D↓P (Clone das Sombras) desligado; o sapo continua. Animações a gerar: `k1_` + parado, andar, correr (de quatro), ataque1-3,
  corrida_ataque, aereo, explosao_chakra, furia_raposa, garra_chakra, braco_chakra, rugido, rasengan; até lá, substitutos + braço/bolhas em código.
  `testarNinja('naruto')` 122/122.
- **As 16 poses idle estão FORA DO ESTILO do Naruto (usuário, 2026-12-03)**: proporção de anime adulta (cabeça ~1/5, pernas longas), cores lavadas
  (saturação média 0,40–0,68 contra 0,78 do Naruto), contorno claro/esfumado. Causa: `image_to_pixelart` copia a proporção da ilustração do ChatGPT.
  Não usar essas tiras no jogo. Receita nova testada no Sasuke (10 gerações, `scratchpad/estilo_teste/`): `edit_image` modo referência sobre 3 quadros
  da guarda do Naruto (128×128) com o perfil da referência → mesmo estilo e constante. Retoque por script interrompido (originais em `<id>/_antigo/`).
  Sasuke com a guarda completa nesse método (30 gerações no total, 3 chamadas): `assets/characters/sasuke/_referencia/parado_tira_estilo_naruto.png`
  (8 quadros 160×128, pés em y=124 como o Naruto) + GIF lado a lado. Ferramentas do lexingel analisadas em `docs/ferramentas_lexingel.md`.
- **Elenco refeito no estilo do Naruto (usuário: "Refazer os 11, lembre que as versões crianças devem ser menores que os adultos")**: receita final
  em `tools/personagens/vestir_naruto.py` (edit_image em 1 quadro → contorno na cor do Naruto → animate_with_skeleton_v3 com os esqueletos da guarda do
  Naruto `tools/personagens/esqueleto_guarda_naruto.json`), ~13 gerações por ninja. Adultos: Naruto esticado ×1,3 do pescoço para baixo
  (`tools/personagens/vestir_base/adulto_q*.png` + `esqueleto_guarda_adulto.json`, ~101 px). Prontos (`assets/characters/<id>/_referencia/parado_tira_estilo_naruto.png`):
  Sasuke, Sakura, Hinata, Shikamaru, Kiba, Shino, Neji, Lee, Gaara, Kankurō, Chōji e Kakashi (adulto). Retoques: símbolo da cabaça do Gaara apagado por
  script; verde do Lee escurecido; Shino reanimado com a respiração ampliada 2× (estava parado); Chōji reanimado com outro seed (cachecol tremendo).
  Versões anteriores em `<id>/_antigo/`. Faltam Iruka, Orochimaru, Itachi e Jiraiya (adultos, aguardando o usuário). ~170 gerações no total.
  Artefato "Elenco: validar poses de combate" republicado com os 12 (coleção do banco `poses2`).
  Revisão quadro a quadro com o critério de estilo (2 revisores): Sasuke, Shikamaru, Neji, Kankurō passam; Lee/Gaara/Chōji/Kakashi 7 só no laço
  ("degraus": pares de quadros quase iguais; ajustar com o tempo de cada quadro ao ligar no jogo). Refeitos depois: Sakura (sem o emblema no quadril;
  vestido ainda perto do joelho), Hinata (capuz com pelo, mechas), Kiba (Akamaru estável), Shino (ainda com quadros quase repetidos); Lee com verde
  ~(35,110,60) e reflexo do cabelo limpo por script. Total da refação do elenco: ~210 gerações.
  Validação do usuário (artefato, coleção `poses2`): 10 bons + referência do manto boa; Chōji (bandana azul, corrigido por script) e Gaara (braços
  cruzados: edit_image em modo texto + esqueleto da pose nova com a respiração do Naruto) refeitos e zerados para nova marcação. Adultos refeitos
  (Iruka 104, Orochimaru 101, Itachi 102, Jiraiya 105 px; 58 gerações). **Manto da Raposa, piloto** (usuário: "não é essa a pose do Naruto com o manto"):
  base = Naruto vestido com o manto (`scratchpad/vestir/naruto_k1/k1_edit_2.png`, escolhido pelo usuário) redesenhado numa guarda selvagem agachada por
  esqueleto feito à mão (`tools/personagens/esqueleto_k1_parado.json`); tira `assets/characters/naruto/_referencia/k1/k1_parado_piloto.png` (7 quadros;
  o 1º saiu em transição e foi descartado) + GIF. Revisor: reprovado (punho lia como guarda de boxe; manto escuro liso; olhos ilegíveis).
  Usuário: "O naruto deve ficar de 4 igual ao anime" → refeito DE QUATRO (mãos no chão, quadril alto, cabeça erguida; esqueleto em
  `tools/personagens/esqueleto_k1_parado.json`; 9 quadros pedidos, o 1º de transição descartado): `k1/k1_parado_quatro_escuro.png` (base escolhida
  pelo usuário) e `k1/k1_parado_quatro_claro.png` (base onde o Naruto aparece sob o manto) + `k1_parado_quatro_comparacao.gif`.
  Usuário: "A pose de 4 que vc fez ficou boa". Revisor recomendou a escura (constância, leitura, cauda sólida); a clara reprovou (cauda translúcida
  some e dá saltos). Decisão: escura + miolo clareado (o Naruto aparece por baixo, como nas folhas do NTSD `kyubi.bmp`) → `k1/k1_parado.png` (8 quadros,
  pés y=124). Ferramenta: `tools/personagens/manto_k1.py` (monta, clareia, mesmo deslocamento para todas as tiras k1); quadro-base e esqueleto em
  `tools/personagens/vestir_base/naruto_k1_base.png` e `esqueleto_k1_base.json`. Um agente está gerando as outras 12 tiras do manto (andar, correr,
  ataque1-3, corrida_ataque, aereo, explosao_chakra, furia_raposa, garra_chakra, rugido, rasengan) por esqueleto, com as poses do NTSD como referência.
  Itachi refeito com pose séria (usuário: "Itachi deve ter uma pose mais seria"): em pé, mão dentro do manto.
  **Validação final do usuário (artefato, coleção `poses2`, 2026-12-03 noite): APROVADOS** Sasuke, Sakura, Hinata, Shikamaru, Kiba, Shino, Neji, Lee,
  Gaara, Kankurō, Kakashi, Iruka, Orochimaru, Itachi, Jiraiya, o parado do Manto (de quatro) e a referência do Manto. Chōji (bandana azul) ainda sem marca.
  Próximo: ligar as tiras `parado_tira_estilo_naruto.png` como `parado` de cada ninja quando cada um ganhar ficha em data/characters/.
- **Manto da Raposa: 12 golpes** (`assets/characters/naruto/_referencia/k1/k1_<anim>.png` + .gif; esqueletos `tools/personagens/esqueleto_k1_<anim>.json`,
  gerador `esqueleto_k1_gerar.py`): 1ª rodada reprovada (tubos, punhos, Fúria bípede); 2ª rodada: andar, ataque3 e corrida_ataque com 8 em tudo; 3ª rodada
  em andamento (mãos em garra, Explosão toda de quatro). Contagem de quadros mudou: ataque3 7, corrida_ataque 7, explosao_chakra 7, rasengan 6.
  Pendente do usuário: Rugido e Rasengan erguidos (como no NTSD) ou de quatro.
  3ª rodada do revisor: andar, correr, ataque2, ataque3, corrida_ataque, aereo e explosao com 8 em tudo; ataque1, fúria e garra com 7 (cortes na base,
  pontinhos, saltos). **Depois disso o usuário reprovou o VISUAL** ("o chakra vermelho que deve se moldar e não o naruto que tá [vermelho]"): o Naruto
  fica nas cores normais e o chakra forma a casca, as orelhas e a cauda. Base nova `tools/personagens/vestir_base/naruto_k1_casca_base.png` (chão 115);
  piloto `k1/k1_parado_casca.png` + `k1_parado_antes_depois.gif`. Os esqueletos aprovados servem para regerar os 12 golpes (deslocar y +0.04 por causa
  do chão da base nova; `manto_k1.py montar ... --chao 115 --sem-clarear --sufixo _casca`).
  **2026-12-03 (noite), versão "chama" a partir dos GIFs do NTSD que o usuário mandou** (`k1/ntsd/`: corrida de quatro, golpes com braço de chakra,
  Rasengan gigante): no NTSD o Naruto fica nas cores normais, tem um contorno vermelho fino, as "orelhas" são duas línguas de fogo e a cauda é uma chama
  cheia, com miolo laranja-amarelo. Base nova `tools/personagens/vestir_base/naruto_k1_chama_base.png` (edit_image texto, 10 ger.) → respiração de quatro
  `k1/k1_parado_chama.png` (3 ger.; as pontas marrons das chamas foram corrigidas por script, o bruto está em `_antigo/`) + `k1_parado_casca_chama_ntsd.gif`.
  Primeiro frame keypoints da base chama: estimate_skeleton (NOSE 0.6222,0.373…). Montagem: `--chao 115 --sem-clarear --sufixo _chama`.
  Os golpes de pé do NTSD (garra com braço gigante, Rasengan gigante) confirmam que os golpes podem ser erguidos.
  **O usuário preferiu a CASCA** ("gostei desse aqui, mas dá para melhorar mais, e a orelha tá feia"), não a chama. Casca v2: edit_image sobre a base
  casca e o quadro de quatro (cauda num vermelho só com bolhas, sem ponta apagada; orelhas de raposa maiores e jogadas para trás) →
  `vestir_base/naruto_k1_casca2_base.png` (de pé) e `naruto_k1_casca2_quatro.png` (de quatro, usado como 1º quadro; esqueleto = parado y+0.11) →
  `k1/k1_parado_casca2.png` (`--chao 119 --sem-clarear --sufixo _casca2`; fiapos cinzentos da cauda corrigidos por script, bruto em `_antigo/`)
  + `k1_parado_casca_v1_v2.gif`. 13 ger. Usuário aprovou ("Yes, redo them"): 12 golpes gerados em casca2 (36,1 ger.), `k1_<anim>_casca2.png` + `k1_casca2_todos.gif`;
  revisão em `docs/revisao_manto_k1_2026-12-03.md` (reprovado na meta 8 por rasengan, andar, explosão q4, orelhas do rugido; limpeza por script feita).
  Refeituras propostas: rasengan, andar, explosão, rugido (12 ger.) + garras abertas nos ataques 1–3 (9 ger.), aguardando o usuário.
  **Ligado ao jogo (provisório até as refeituras):** tiras copiadas para `assets/characters/naruto/k1_<anim>.png`, folhas e animações `k1_*` em
  `data/characters/naruto.json` (fps calculado pela duração de cada golpe; `k1_braco_chakra` usa a tira da garra; correr sem o q5 repetido).
  `Lutador.desenharAura`: o braço gigante de chakra agora é desenhado sempre (antes sumia quando havia tira própria). Teste `testarNinja('naruto')`: 124/124,
  sem erro no console. Captura: `docs/teste_manto_no_jogo_2026-12-03.jpg`. JSON anterior em `assets/characters/naruto/_antigo/naruto_antes_k1_casca2.json`.
- **Skins e transformações** (usuário: os dois em paralelo com os inimigos; incluir Rock Lee, Kiba e Mizuki): referências 70–80 em `efeitos personagens/`
  (v2 para selo 2, Itachi e Lee) + 81 Kiba Shikyaku e 82 Mizuki tigre (em geração). Artefato "Skins e transformações: validar referências"
  (https://claude.ai/artifact/TvCmP11k9MAW412w1XRy5y, coleção `formas`, página em `tools/artefato_formas/`).
- **Inimigos** (sessão própria): piloto do Ninja Renegado no estilo novo, 11 animações, aguardando o usuário para os outros 12.
- **Revisão das 16 poses idle** (2 revisores, zoom 4–8× em todos os quadros; nenhum pé invertido, nenhuma mão trocada): só o Gaara chega a 8 em tudo.
  Baratos (recolor/limpeza por script): Sasuke sem bandana; Sakura short azul (deveria ser verde) e sem barra branca; Iruka e Kakashi colete cinza (verde
  chūnin), laço com tranco; Shino 3 grupos de pixels soltos e sem gola alta; Hinata ~50 px roxos de franja e mãos no rosto; Shikamaru calça roxa;
  Orochimaru manto claro demais; Itachi 77 px roxos de franja; Jiraiya juba curta e laço. Caros (refazer): Kiba (Akamaru ilegível, sem marcas),
  Neji (camisa da cor da pele, contorno rosado), Chōji (casaco teal, rosto empastelado), Kankurō (sem pintura roxa, bloco preto), Lee (mão na boca, 7).
  Relatórios completos e imagens: scratchpad `rev_idle_A/`, `rev_idle_B/` (temporário).
- **Poses de combate (idle) dos 16** — o usuário validou as 22 referências (Chōji e Hinata v2 incluídos). Dois agentes fizeram no PixelLab a receita do Naruto:
  `image_to_pixelart` da folha → `create_character` v3 com as 4 vistas importadas → skeleton-v3 `guard`, east. 68 gerações no total. Cada um tem
  `assets/characters/<id>/pixellab.json` e `_referencia/` (`pixel_4vistas.png`, `parado_tira.png`, `parado_preview.gif`). **Atenção:** o skeleton-v3 devolve quadros
  de 160×160 (lote A) ou 176×176 (lote B), não 128: normalizar antes de ligar no jogo. Alturas na guarda: genin 82–90 px (Naruto do jogo = 84), adultos 91–95, Gaara 76.
  Defeitos conhecidos: Kakashi com 7 quadros (1 descartado), Neji com contorno rosado fino, Orochimaru com o rosto pouco detalhado, Gaara de guarda frágil.
  Validação: artefato "Elenco: validar poses de combate" (https://claude.ai/artifact/V4XqKVrszjPzGVDu85Zp2a; página e `montar_imagens.py` em `tools/artefato_poses/`;
  banco: coleção `poses`), com régua de tamanhos e a referência do Manto da Raposa.

## 2026-12-02 (noite) — Naruto clássico: arte do Gemini, idle normal e de ferido, desgaste por dano
- Arte: imagem do Gemini do usuário (`assets/characters/naruto/_referencia/gemini_4direcoes.webp`) → `image_to_pixelart`
  (versão reinterpretada, a mais limpa) → personagem PixelLab "Naruto classico (Gemini)" `1cff2e10-…` (4 direções importadas,
  boneco ~88 px). Ids em `assets/characters/naruto/pixellab.json`. O usuário aprovou as 4 direções.
- `parado` = guarda com os punhos perto do rosto (skeleton-v3 `guard` energia 1.4); `parado_ferido` = base larga estilo NTSD
  (poses escritas à mão, escolhida pelo usuário), usado com vida ≤ 30%.
- Desgaste visual por código (`src/combat/Desgaste.js`, ligado em `Lutador.tocar`): sujo ≤ 60%, machucado ≤ 30% (sujeira, rasgos e
  sangue; a cabeça fica sem sujeira). Prévias em `assets/characters/naruto/_referencia/desgaste_*.png`. Contrato em CONTRATOS.md §1.
- `andar` (8 quadros, 10 fps): PixMiniMax `template_action: walking` (1 geração; a versão skeleton `walk` teve braço borrado).
  Testado andar/parar com e sem desgaste.
- `correr` (8 quadros, 14 fps): "corrida ninja" (braços para trás) por texto no PixMiniMax, sem o quadro 0 de referência.
  `montar_folhas.py` agora alinha o chão pelo pé mais baixo da animação inteira (antes cortava quadros da corrida).
- `pulo` (7 quadros, 12 fps, sem repetir, chão por quadro): só a parte aérea (sobe, encolhe no alto, estica as pernas para pousar),
  PixMiniMax por texto. Sincroniza com o voo do jogo (~0,6 s).
- Combo: `ataque1` soco direto e `ataque2` soco de esquerda (PixMiniMax `punch`/`left punch`, 6 quadros a 18 fps),
  `ataque3` chute alto (`high kick`, 7 quadros a 16 fps; derruba). Tempos ajustados ao desenho: 6/6/8 e 7/11/10; caixas até
  48–50 px (o alcance do punho/pé). Testado no Campo de Treinamento: 3 acertos encadeados, chute derruba o boneco.
  `montar_folhas.py` agora centraliza pelo corpo em pé do quadro 0 da animação original.
- `corrida_ataque` (investida de ombro em voadora, 6 quadros a 12 fps; golpe `corrida` 5/14/11, derruba) e `aereo` (voadora diagonal,
  3 quadros a 10 fps, segura o chute até pousar; 5/18/4). PixMiniMax por texto. Testados contra os bonecos: ambos acertam.
- Reações (PixMiniMax por texto): `defesa` (braços em X), `dano` (recuo, sem o efeito vermelho embutido; centralizado pelo último
  quadro com a opção nova `centroDe` do montar_folhas), `caido` (voa para trás e deita), `levantando` (começa na mesma pose deitada),
  `ko` (último quadro do caído). Testado: defender, dano, derrubada, levantar e KO (o KO sai já na versão machucada).
- `jutsu` Clone das Sombras: selo em cruz (PixMiniMax, 8 quadros) + 2 clones em código (`src/combat/Clones.js`, campo `clones`)
  que nascem em fumaça e correm com a animação `correr`, 50 de dano cada, derrubam; 30 de chakra. Testado: derruba o boneco.
  Reserva: `jutsu_selo_b` (mãos juntas + explosão azul) para o Rasengan da sequência.
- `especial` Combo Uzumaki: salto + calcanhar (PixMiniMax, 8 quadros a 12 fps) e 4 clones em "cerco" em volta do inimigo, cada um com o
  chute alto (`ataque3`), atordoando (21 cada); o calcanhar acerta no quadro 25 (105, derruba). Total ~189; combo 5; 80 de chakra.
  **Naruto: os 16 estados + `parado_ferido` + retrato prontos.**
- `rasengan` (sequência Defesa→Frente→Ataque): agacha concentrando e crava a palma (PixMiniMax, 7 quadros, folha de 192 px de largura);
  esfera em código (`brilho.tipo: "rasengan"` + `pontos` da mão por quadro), cresce até o impacto no quadro 15. Testado: 81 de dano,
  derruba. `montar_folhas.py` ganhou `largura` por animação e a limpeza de pixels soltos.
- Comparação com o NTSD (`docs/comparacao_ntsd_naruto.md`) e **carregar chakra** pronto: Defesa → Pulo → Ataque, segurando
  Ataque; animação `carregar` (PixMiniMax, 8 quadros), aura em código (azul / Kyuubi), 45 de chakra/s, dano ×1,25 enquanto carrega.
  Vale para todos os personagens (quem não tiver a animação mostra o idle).
  **Refeito igual ao NTSD** depois da comparação quadro a quadro: selo de mão de perfil (`carregar_selo_b` + entrada), anel azul em
  pulsos, liga/desliga (Ataque ou Defesa param) e chakra da Kyuubi no Pulo (só o Naruto: +80% de chakra por 6% da vida).
  A versão anterior está em `_antigo/carregar_punhos_no_quadril.png`. Próximos da lista NTSD: recuperação no ar, defesa
  quebrada, pulo longo/aterrissar/frear, dano por trás, agarrar, itens.
- **Recuperação no ar** (item 2 da lista NTSD): Pulo durante a queda → cambalhota (`recuperar`, 5 quadros, gerada a partir do nosso
  quadro de queda no ar até a guarda) → `pouso` (2 quadros) → guarda; 40 quadros do golpe até voltar, contra 60 ficando deitado.
  Vale para inimigos com `ia.chanceRecuperar`. Testado no teclado e no controle simulado.
  **Correção de um erro anterior:** a linha vermelha do `caido` NÃO tinha saído (52 px, o filtro apagava só < 50) e o último quadro do
  jutsu tinha dois pedaços do anel azul. `montar_folhas.py` agora mantém só o maior grupo de pixels (corpo), salvo `manterSoltos`
  (especial); conferido: nenhuma tira tem pedaço solto além do arco do especial. O mapa de montagem do Naruto passou a ficar em
  `tools/personagens/mapa_naruto.json`.
- Revisão (3 agentes Sonnet) e correções: ver `docs/revisao_naruto_2026-12-02.md`. Rasengan, jutsu, levantar e andar refeitos;
  sem quadros repetidos (campo `segurar`); dano no desenho certo em todos os golpes; combo sem salto. Tiras antigas em
  `assets/characters/naruto/_antigo/v1/`. ~10 gerações nesta rodada.
- Retrato (pedido da Frente 3): busto recortado da vista de frente do Gemini → `image_to_pixelart` 128×128 →
  `assets/characters/naruto/retrato.png` (fundo transparente, ombros na borda de baixo). Aparece na seleção e no HUD.
  Pendentes: retratos de todos os outros, que saem junto com a arte de cada um (ordem da Frente 3: 4 iniciais, kakashi, zabuza,
  rock_lee, haku, gaara, itachi; depois inimigos/chefes).
- Teste: Floresta de Konoha vencida com o Naruto (simular 100 s), sem erro novo no console. As outras animações do Naruto ainda
  não existem: andar, golpes etc. mostram o idle.

## 2026-12-02 (tarde) — tamanho decidido, combate novo, arte recomeçando pelo Gemini
**Feito**
- Teste de tamanho no jogo (capturas em `assets/characters/naruto/_teste_tamanho/`): o usuário escolheu **boneco ~92 px em quadro 128**
  (CLAUDE.md §5 atualizado).
- **Combate** (agente personagens-combate, testado só no Campo de Treinamento): pausa de impacto (`pausa`), Kawarimi (Defesa até 6
  quadros antes do golpe, 15 de chakra, recarga 60), sequência NTSD Defesa→Frente→Ataque (golpe `sequencia` em cada um dos 4),
  projéteis em `src/combat/Projetil.js` (Bola de Fogo do Sasuke, Leque e Chuva do Iruka, kunai explosiva da Sakura, shuriken/kunai
  das sequências). Contrato registrado em docs/CONTRATOS.md §1 ("Acréscimos de 2026-12-02").
- Fichas de roupa/golpes: `docs/fichas_personagens.md` (feitas de memória, com pontos [CONFERIR]; o Sasuke clássico usa a bandana na
  testa, não no pescoço).
- Ferramentas: `tools/personagens/montar_folhas.py` (ZIP do PixelLab → tiras 160×128 com pé em y=124 e JSON) e `contato.py`.

**Descartado**
- Os personagens criados por texto direto no PixelLab (Naruto, Sasuke, Sakura e Iruka "- jogo" e os testes) ficaram fora do anime;
  o usuário pediu o fluxo **Gemini → PixelLab**. Prompts prontos em `docs/prompts_gemini_personagens.md`. Os assets continuam na
  conta do PixelLab (não apagados) e nada deles entrou no jogo. Gasto nesta rodada: ~150 gerações.

**Falta**
- Imagens do Gemini dos 4 iniciais (usuário) → conversão no PixelLab → animações → tiras → JSON → revisor → teste nas 5 fases.
- Arte de `fx:fumaca` (Kawarimi) e dos projéteis (hoje desenhos provisórios em código).
- IA de inimigo atirar à distância (campo em `ia`).
- Pedido da Frente 2 (nota `frente2-pedidos-inimigos.md` na pasta de notas): orochimaru, ninja_som, kabuto, sasuke_selo2
  (prioridade 1); IA do gaara, cobra_gigante, dosu/zaku/kin (prioridade 2). Também vão pelo fluxo Gemini → PixelLab.
- Ideia da Frente 2, baixa prioridade (vem do NTSD; ver `assets/stages/NTSD_REFERENCIA.md`, parte "CONFIRMADO" → Itens):
  pegar e arremessar caixote/pedra, armas que se gastam (kunai, shuriken Fūma), selo explosivo arremessável, pergaminho de cura.
  A Frente 2 cria os objetos no cenário; pegar/arremessar seria da Frente 1 em src/combat. A Frente 2 conferiu que os objetos
  quebráveis (equipe "cenario") funcionam com os projéteis novos.

## 2026-12-02 — ponto de partida
- Base do jogo em Phaser 3 criada (ver CLAUDE.md e docs/CONTRATOS.md). Tudo roda com placeholders (retângulos e cenário procedural).
- Testado com tools/testes/simular.js: Campo de Treinamento vencido (rank B), Floresta e Ponte jogáveis até o chefe.

## 2026-12-03 — mecânicas do NTSD no código (sem arte ainda)
Defesa quebrada, pulo longo, frear, pouso, golpe pelas costas, agarrar/arremessar, itens (`src/combat/Itens.js`), Shunshin, cansado, fogo, vitória,
Kawarimi pelo Pulo e as sequências `sequencia_pulo/_baixo/_baixo_pulo` (Naruto: Shuriken Fūma, Rasengan, Clone Subterrâneo, Clone das Sombras) estão no código,
com fallback de animação (tabela `FALLBACK_ANIM`). Contratos e lista de animações novas: docs/CONTRATOS.md §1 "Acréscimos de 2026-12-03". Falta a arte das animações novas e popular `scene.itens` (Frente 2).

## 2026-12-03 (noite) — Naruto com as animações do NTSD, efeitos preparados para o ChatGPT, revisão e teste completo
**Feito**
- **Naruto: 44 animações** (27 novas, pixminimax por texto no personagem importado do Gemini; mapa em `tools/personagens/mapa_naruto.json`,
  ids em `assets/characters/naruto/pixellab.json`). Cobertura contra o NTSD: `docs/comparacao_ntsd_naruto.md` ("Situação em 2026-12-03").
- **Efeitos visuais vêm do ChatGPT** (decisão do usuário): 22 prompts, um por folha, em `docs/prompts_chatgpt_efeitos.md`; importador
  `tools/fx/importar_efeito.py`; o combate já procura cada folha `fx:<chave>` e usa o desenho em código enquanto ela não chega
  (docs/CONTRATOS.md §1, "folhas de efeito"). Testado com folhas simuladas; **falta testar o importador com uma folha real**.
- **Teste completo**: `tools/testes/naruto_completo.js` (`await testarNinja('naruto')`), 46 de 46. Robô: Campo e Floresta vencidos.
- **Revisão** por 3 agentes (constância 8,5 · acabamento 8 · fluidez 6,5 antes das correções): `docs/revisao_naruto_2026-12-03.md`.
  Corrigidos tempos de 9 animações, a ordem da cambalhota, a joelhada, a pose de vitória que nunca tocava e 4 animações que não eram chamadas.
- Skills novas em `.claude/skills/`: `combat-design`, `pixel-art-sprites`, `game-animation-principles` (lista e origem em `docs/SKILLS_EXTERNAS.md`).

**Falta**
- Usuário: gerar as 22 folhas de efeito no ChatGPT e mandar; imagens do Gemini de Sasuke, Sakura, Iruka e do sapo da invocação.
- Opcional (1 geração cada): refazer `gancho`, `tonto`, `agarrar`; quadro de saída em `defesa_quebrada` e `carregar`.
- Do NTSD ainda fora: sapo, pulo na árvore, golpe de arma correndo, dreno de chakra, choque Rasengan × Chidori (lista na comparação).
- Frente 2: popular `scene.itens` nas fases. IA de inimigo usando agarrão/itens.

## 2026-12-03 (fim da noite) — fechamento da paridade com o NTSD e segunda revisão
**Feito**
- **Naruto: 47 animações.** Novas: `ataque_arma_corrida`, `pulo_parede`, `montado`. Refeitas: `gancho`, `tonto`, `agarrar` (antigas em `_antigo/v2/`).
- **Mecânicas** (agente personagens-combate, conferidas por mim no jogo): kunai correndo, pulo na parede (borda da arena), dreno de chakra (`drenaChakra`),
  **Kuchiyose: Sapo** (Defesa → Cima → Pulo, 70 de chakra, `src/combat/Invocacao.js`; sapo PROVISÓRIO em código; golpe marcado `secreto`).
- Efeitos: mais 3 prompts para o ChatGPT (`fumaca_grande`, `estrelas`, `rachadura`), total 25; ganchos já no código.
- **Segunda revisão**: constância 9 · acabamento 8 · fluidez 7,5; correções aplicadas e o que restou em `docs/revisao_naruto_2026-12-03.md`.
- **Teste**: `testarNinja('naruto')` 60 de 60; robô vence Campo (5 de 5) e Floresta.
- Skills: mais 4 em `.claude/skills/` (`phaser-animations`, `phaser-particles`, `phaser-tweens`, `game-dev-combat-skill-polish`); ver `docs/SKILLS_EXTERNAS.md`.
  Atenção: uma trava da sessão barra escrita em `.claude/`; as pastas entraram por shell antes do aviso — o usuário decide se ficam.
- Frente 2 já cria itens nas fases (`itensChao`) e esconde a estrela provisória quando existir `fx:impacto`. Frente 3 já lista os golpes na Pausa/seleção.

**Falta**
- Usuário: 25 folhas de efeito (ChatGPT) e imagens do Gemini: **sapo da invocação**, Sasuke, Sakura, Iruka.
- Com a imagem do sapo: animações `parado` e `pulo` no PixelLab + `data/characters/sapo.json` (o jogo troca o desenho provisório sozinho).
- Verificação de sintaxe: usar `node --input-type=module --check < arquivo.js` (o `node --check arquivo.js` deixou passar um erro nesta rodada).

## 2026-12-03 (madrugada) — efeitos do ChatGPT no jogo e lista de golpes do NTSD fechada
**Feito**
- **25 folhas de efeito** do usuário (`efeitos personagens/`) importadas para `assets/fx/` e ligadas (ver "Situação" em `docs/prompts_chatgpt_efeitos.md`).
  Importador reforçado (linhas de grade, linhas desiguais, rosa → bege, ciscos). Lote reexecutável: `tools/fx/importar_lote_personagens.sh`.
- **Naruto: 48 animações** (+ `rasengan_ajuda`). Golpes do Young Naruto do NTSD todos cobertos, menos o Sexy no Jutsu (de propósito):
  sapo controlável, reforço do Clone das Sombras, Rasengan com clone ajudante, Rendan correndo (agente personagens-combate; conferido por mim).
- **Teste**: `testarNinja('naruto')` 74 de 74, também com os efeitos reais. Robô no Campo antigo (1 parte): 5 de 6 e 2 de 3; nas derrotas não fica preso
  em estado novo, só apanha mais. Às 23:55 a Frente 2 ampliou o Campo para 3 partes (31 inimigos): `simular(120)` não termina mais; com `simular(360)` vence (2 de 2, ~185 s).

**Falta**
- Usuário: imagem do Gemini do **sapo** (hoje provisório em código), de Sasuke, Sakura e Iruka. Decidir se as 4 skills novas ficam.
- Opcional: folha `riscos` de verdade (a que veio virou `corte`).
- Depois: comando do Sexy no Jutsu (D → Cima → Ataque) preenchido com **"Henge: Distração"** (fumaça + provocação, atordoa quem está à frente);
  o desenho original do golpe não será feito. Teste: 75 de 75.
- Skills próprias do processo escritas em `tools/skills_externas/` (`nc-qa-folha-sprite`, `nc-vfx-quadro-a-quadro`, `nc-prompts-folha-sprite`),
  fora de `.claude/` porque a sessão não pode escrever lá: o usuário copia para `.claude/skills/` se quiser ativar.
- **Decisão do usuário (2026-12-03):** manter as 4 skills que entraram em `.claude/skills/` (`phaser-animations`, `phaser-particles`, `phaser-tweens`, `game-dev-combat-skill-polish`).
- Pedido do usuário: automatizar a geração no ChatGPT pelo navegador. A extensão Claude in Chrome não estava conectada à conta do app; depende de o usuário entrar na extensão (ou abrir o ChatGPT no navegador do app).
- **Automação do ChatGPT funcionando** (navegador do app, o usuário fez o login em chatgpt.com ali; a extensão do Chrome não conectou):
  geradas e importadas `fx:riscos` e a `fx:terra` nova. Download dessas imagens liberado pelo usuário de forma permanente (memória).
  Teste 75 de 75 com as 27 folhas. Como fazer: campo de mensagem → prompt (bloco base na 1ª mensagem da conversa) → Enviar → esperar a
  `<img>` de 1536×1024 → baixar por link com `download` → mover de `Downloads/` para `efeitos personagens/` → `tools/fx/importar_efeito.py`.

## 2026-12-03 (01h) — sapo com arte, pelo ChatGPT automatizado
- Usuário: "personagem novo pode nascer no GPT também, agora que automatizado, então faça o sapo" e pediu download sem a janela de pasta,
  replicado para as outras frentes (memória do projeto, CLAUDE.md §5, nota `frente1-automacao-chatgpt.md`, mensagem às Frentes 2 e 3).
- **Download sem janela:** `tools/fx/receptor_imagens.py` (127.0.0.1:8097) + `tools/fx/enviar_ao_receptor.js` (formulário da página do gerador
  para o receptor). Não servem: link `download`, fetch para localhost, window.open, window.name.
- **Sapo:** referência no ChatGPT (`efeitos personagens/28. sapo_vistas.png`) → PixelLab (5 gerações na versão final + 3 na descartada de 184 px)
  → `assets/characters/sapo/` + `data/characters/sapo.json`. No jogo: sentado 121 px, salto de 60 px, Naruto em pé na cabeça. Teste 75 de 75.
- Falta do lado do usuário: copiar as 4 skills públicas para `.claude/skills/`; aprovar ou recusar o "Henge: Distração".
- **Decisão do usuário (2026-12-03):** o substituto "Henge: Distração" para o Sexy no Jutsu **fica**.
- **2026-12-03:** a pedido do usuário ("faça a cópia"), as 4 skills públicas (`vfx-research-workflow`, `pixel-vfx-craft`, `animated-sprites`, `vfx-generate`) foram copiadas de `tools/skills_externas/` para `.claude/skills/`, sem sobrescrever nada. Com as 3 `nc-*` e as 7 anteriores, são 14 skills externas/próprias ativas.

## 2026-12-03 (manhã) — reforma de fluidez do Naruto: 202 → 351 quadros, saídas suaves, 4 rodadas de revisão
- Pedido do usuário: "melhor que o Naruto Young do NTSD... tudo extremamente fluido e bem animado e com transições limpas" e, com um quadro circulado
  do `recuperar`: "está com o pé ao contrário, essas coisas que os revisores devem pegar". Revisão agora é **quadro a quadro a 5×** (memória `revisores-anatomia-quadro-a-quadro`).
- **Naruto: 68 animações, 351 quadros.** Mecânica de saída `<anim>_sai` (15 tiras) e `ferido_entra`; golpes novos da rodada anterior (Voadora dupla, Rasengan correndo).
  Tiras refeitas nesta rodada: `rasengan`, `especial`, `gancho`, `carregar`, `carregar_item` (+ `carregar_item_parado`), `arremessar_pesado`, `arremessar_item`,
  `ataque_arma`, `arremessar`, `aereo`, `pulo`, `pouso`; novas: `tonto_sai`, `defesa_quebrada_sai`, `jutsu_curto` (+ `_sai`), `frear_sai`, `rasengan_sai`, `arremessar_pesado_sai`.
- **Erro de motor achado e corrigido:** `segurar` (ms a mais num quadro) encurtava o quadro em vez de segurar (Phaser 3.60+: `frame.duration` é duração total).
  Com a correção em `src/combat/Desgaste.js` as animações duram o golpe inteiro e o desenho de contato entra no tique do acerto (`tools/personagens/tempos_golpes.py`).
- Código: `desenho.itemPesado` (caixa nas mãos em cada quadro), `fumaca(x, y, op)`, fumaça do ajudante do Rasengan atrás do dono, `tonto` no tique 16. Contratos: `docs/CONTRATOS.md` §1.
- Ferramentas: `montar_folhas.py` (`_pontes`, `sair_de`, `remendos`, `clarearSombra`, `semPoeira: "grupos"`), `medir_transicoes.py`, `tempos_golpes.py`, `enviar_quadros.py`.
  Técnica da **ponte** no PixelLab: `animate_character` (pixminimax, 4 quadros) com `custom_start_frame_url` + `end_frame_url` = quadros intermediários entre duas poses (1 geração).
- PixelLab no fim desta rodada: 7 gerações (6 pontes/tiras + 1 saída do arremesso pesado), além das 5 tiras de item da leva anterior. Tiras antigas: `assets/characters/naruto/_antigo/2026-12-03_antes_rodada3/`.
- Revisão e o que restou: `docs/revisao_naruto_2026-12-03.md` (3ª e 4ª rodadas). Teste: 91 de 91, robô vence o Campo de Treinamento, console limpo.
- **Falta:** referências (Gemini/ChatGPT) de Sasuke, Sakura e Iruka; se o usuário quiser, mais gerações para os golpes básicos (poses repetidas) e o último quadro do `jutsu`.

## 2026-12-03 (fim da manhã) — 5ª rodada: golpes básicos, selo do jutsu, gancho e voadora
- **Naruto: 70 animações, 352 quadros, 19 saídas `_sai`.** 8 gerações no PixelLab (pontes): `ataque1` (preparo de perfil + volta + `ataque1_sai`),
  `ataque2` (preparo novo + `ataque2_sai`), `ataque3` (chute segurado), `gancho` (5 poses, com a queda), `aereo` (4 poses), `jutsu` (da guarda ao selo em pé,
  sem os braços abertos) + `jutsu_sai`, `jutsu_curto` (3 quadros). Limpezas: risco do `especial`, kunai escura em todo o `ataque_arma`.
- Revisão final (3 agentes, quadro a quadro a 5×, pés a 10×): **nenhum pé invertido**; anatomia/acabamento 7,5 e 8,0; beleza/profissionalismo 7,0 e 7,5;
  fluidez 7,5; constância 8,5. O `gancho`, o `aereo`, o `ataque2_sai`, o risco do `especial` e a kunai foram corrigidos depois dessas notas e não foram reavaliados.
  Detalhe e o que restou: `docs/revisao_naruto_2026-12-03.md` (5ª rodada).
- Teste: `testarNinja` 91 de 91, console limpo. Robô (`simular(360)`, Campo de Treinamento com 3 partes): 5 vitórias em 7 partidas nas rodadas 4 e 5
  (3 em 3 antes delas); nessas rodadas só mudou desenho, não regra, e o dano recebido varia de 415 a 1068 para 1050 de vida. Não investigado além disso.
- Repositórios pedidos pelo usuário (pixel-cutscene, gizpix, gizvfx) reconferidos contra o GitHub: `docs/SKILLS_EXTERNAS.md`, última seção.
- Montagem: `_pontes` aceita 3º item (qual quadro da ponte casa com a hospedeira) e `remendos` ganhou `escurecer`.
- **Falta:** referências (Gemini/ChatGPT) de Sasuke, Sakura e Iruka. No Naruto, se o usuário quiser: `ataque2` de perfil, rosto do `carregar`, `pulo` encolhido.
- **Fechamento (mesmo dia):** revisor sobre o estado final confirmou gancho, voadora, saída do soco 2 e risco do especial resolvidos; kunai com ressalva; golpes básicos parcial
  (notas 7,5 / 7,0 / 7,5). Depois dele: `ataque_arma` refeito sem os quadros de costas (1 geração) e defesa no pulo longo (`dash_defend` do NTSD, `Lutador.guardaNoAr`).
  Naruto: **70 animações, 351 quadros**; `testarNinja` **92 de 92**. Robô: 6 de 10 com semente fixa (investigação em `docs/revisao_naruto_2026-12-03.md`, "Fechamento").
  Cobertura dos 66 estados do `narutoY.dat` e conferência dos efeitos: `docs/comparacao_ntsd_naruto.md` e `docs/prompts_chatgpt_efeitos.md`.
- **6ª rodada (mesmo dia):** voadora com chute lateral, selo do jutsu com movimento, corte de kunai com 6 quadros e lâmina cinza, defesa no pulo longo.
  Naruto: **70 animações, 355 quadros**, `testarNinja` 92 de 92. Comparação VISUAL com o NTSD: 37 equivalentes, 15 parciais, 5 diferentes, 3 sem desenho
  (`docs/comparacao_ntsd_naruto.md`, última seção) — **decisão pendente do usuário:** quais coreografias do NTSD ele quer acrescentar (soco no ar, bote do 2º soco,
  giro do 3º golpe, saque da Fūma, Naruto montado no sapo). Prompts dos efeitos dos próximos ninjas: `docs/prompts_chatgpt_efeitos.md`, seção "Próximos ninjas" (8 folhas).
- **7ª rodada (mesmo dia) — movimentos do NTSD que faltavam:** Soco no ar (Cima + Ataque no pulo), Giro no ar (Ataque de novo no ar), Bote (soco, soco, Cima + Ataque),
  Giro baixo (soco, soco, Baixo + Ataque), saque da Fūma, Naruto agachado no sapo durante o salto e bloqueio no ar. Tudo acréscimo: os comandos antigos não mudaram.
  7 gerações no PixelLab. Naruto: **77 animações, 383 quadros**; `testarNinja` **105 de 105**; console limpo. Revisor das tiras novas: 7,5 / 6,5 / 7,5, sem erro de pé; kunai cinza aprovada.
  Os 4 golpes novos têm `"comando"` no JSON para a lista da interface (Frente 3 avisada). Detalhe: `docs/comparacao_ntsd_naruto.md` (7ª rodada) e `docs/CONTRATOS.md` §1.
- **Efeitos dos próximos ninjas (2026-12-03):** as 8 folhas (Chidori, rastro e impacto do Chidori, sopro de fogo, punho de chakra, impacto do "Shannarō", kunai com selo
  explosivo, kunai cravada) foram geradas no ChatGPT pela automação, gravadas em `efeitos personagens/29–36` e importadas como `fx:<chave>`; ainda sem uso em golpe.
  A lista de golpes da interface (Frente 3) já mostra os 4 golpes novos do Naruto com o campo `comando`.
- **8ª rodada (mesmo dia):** clone subterrâneo saindo do chão, vítima de arremesso girando no ar (`arremessado`), arremesso para trás com giro (`arremessar_giro`), giro no ar
  em passos de 90°. Naruto: **80 animações, 397 quadros**; `testarNinja` **107 de 107**. Ficam 5 estados do NTSD como diferença registrada, com o motivo
  (`docs/comparacao_ntsd_naruto.md`, 8ª rodada). Skills dos três repositórios conferidas (`docs/SKILLS_EXTERNAS.md`, fim).

## 2026-12-03 (tarde) — rodada da nota 9: régua fixa, 60 gerações, Henge vestido, sapo com pouso
- Meta do usuário: nota 9 ou mais em cada requisito, para todo personagem (`docs/rubrica_personagens.md`: dois juízes por pacote, vale a mais baixa).
- Naruto: 80 tiras (saiu `frear_sai`, entrou `henge`). 57 animações refeitas/corrigidas por agentes de arte + correções de perfil; ferramentas novas em
  `tools/personagens/`: `integrar_propostas.py` (aplica `propostas/<anim>.json` no mapa), `montar_henge.py`, opções `retoque` e `pronta` e remendos
  `recolorir`/`suavizar` no `montar_folhas.py`, `varredura.py`, `folhas_revisao.py`, `fichas_naruto.json`.
- Resultado da 9ª rodada (nota mantida por pacote, C/F/A/B/P): Movimento 8,74/8,53/8,16/8,05/7,89 · Golpes 8,65/8,50/8,30/8,45/8,05 ·
  Jutsus 8,44/8,50/7,78/7,89/7,44 · Itens e dano 8,70/8,65/8,48/8,35/8,04 · Sapo 9,00/8,33/9,00/9,00/8,33. **Meta ainda não atingida**; detalhes e lista
  do que falta em `docs/revisao_naruto_2026-12-03.md` (9ª rodada). 10ª rodada (retoque quadro a quadro) em andamento.
- Henge: Distração (D → Cima → Ataque) agora mostra a transformação VESTIDA com fumaça de ida e volta e coração (`fx:coracao`); campos novos de golpe
  `fumacaFim` e `fxNoInicio` registrados em `docs/CONTRATOS.md`.
- Sapo: tiras novas `preparo` (4 quadros), `pulo` (5 poses de voo) e `pouso`; origem do sprite 188/192 (`ARTE.origemY` em `src/combat/Invocacao.js`).
- Revisão: o GhostCLI (revisor externo de código) foi tentado e suspenso pelo usuário no mesmo dia; revisões continuam com os agentes revisores.
- Pedido novo do usuário (via Frente 2): inimigos e chefes das 5 fases prontas (`ninja_renegado`, `ninja_nevoa`, `boneco_treino`, `mizuki`,
  `irmao_demonio`, `zabuza`, `haku`), todos ainda sem PNG. Proposto como sessão própria da Frente 1; nada gerado ainda.


## 2026-12-03 (tarde, sessão dos inimigos) — preparo dos inimigos e chefes das 5 fases; NADA gerado no PixelLab ainda
- Referências conferidas (`efeitos personagens/ref_inimigo_*.png`, folhas de 4 vistas da Frente 2). **Haku recusado pelo usuário** ("não ficou igual ao anime":
  casaco bege, calça bufante, faixas na canela, espirais na máscara) e refeito no ChatGPT: `ref_inimigo_haku_v2.png` (haori verde-azulado com barra branca,
  gola alta e saia-calça marrons risca de giz, faixa marrom, tamanco, máscara com a onda vermelha). Aguardando o usuário aprovar a v2.
- Irmãos Demônio: quem olha para a direita mostra o lado DIREITO do corpo. Gozu (1 chifre, juba, manopla no braço direito): a folha **v1**
  (`ref_inimigo_irmao_demonio_gozu.png`) já tem o perfil direito certo, com a manopla no braço de perto; a v2 inverteu os perfis (a Frente 2 confirmou) e
  não é usada. Meizu (2 chifres, rabo de cavalo, manopla no braço esquerdo): os perfis da folha estão espelhados; uso a vista ESQUERDA espelhada
  (`assets/characters/irmao_demonio_meizu/_referencia/vista_direita_corrigida.png`), com a manopla no braço de longe. Nenhuma imagem nova foi necessária.
- Ferramenta nova: `tools/personagens/recortar_vistas.py` (recorta as 4 vistas da folha para `assets/characters/<id>/_referencia/vista_*.png`, 256×256,
  fundo transparente). Rodada para os 8.
- O que a IA realmente usa (`src/combat/IAInimigo.js` + entradas da fase): `parado, andar, ataque1, ataque2, defesa, dano, caido, levantando, ko, pulo`
  (entradas `cima/arbusto/agua/poca`), `jutsu` só com `chanceJutsu` > 0 (Mizuki, Zabuza, Haku) e `ataque3` só em quem herda `genin` (Zabuza, Haku).
  A IA nunca corre, nunca pula por conta própria e nunca chama `especial`. O resto cai no `FALLBACK_ANIM`.
- Fluxo escolhido (o do sapo): perfil direito → `image_to_pixelart` → `animate_image_pixminimax` com quadro inicial e final → mapa próprio por personagem.
- Estimativa apresentada ao usuário: ~115 gerações (95–130) para a 1ª passada dos 8 (ordem: renegado, névoa, boneco, Mizuki, Gozu, Meizu, Zabuza, Haku);
  retoques para a nota 9 fora dessa conta. **Esperando o OK.**
- `irmao_demonio` hoje é um id só com `qtd: 2`: para ter Gozu e Meizu diferentes será criado `irmao_demonio_meizu` e pedido à Frente 2 que a onda
  passe a `[{irmao_demonio, 1}, {irmao_demonio_meizu, 1}]` (estrada_ondas e ponte_naruto).

## 2026-12-03 (noite, sessão dos inimigos) — inimigos e chefes das 5 fases COM ARTE no jogo (1ª passada, 95 gerações)
- **No jogo, sem retângulo:** `ninja_renegado`, `ninja_nevoa`, `boneco_treino`, `mizuki`, `irmao_demonio` (Gozu), `irmao_demonio_meizu` (id novo),
  `zabuza`, `haku`. Tiras em `assets/characters/<id>/`, mapa em `tools/personagens/mapa_<id>.json`, origem e jobs em `assets/characters/<id>/pixellab.json`.
  Zabuza e Haku têm `retrato.png` (estão no roster); os outros não aparecem em tela de retrato.
- **Fluxo (vale para os próximos inimigos):** folha de 4 vistas → `image_to_pixelart` da FOLHA INTEIRA em fundo magenta (dá o contorno escuro e as cores
  chapadas do Naruto; o perfil isolado em fundo transparente saiu sem contorno) → `extrair_vista_px.py` (perfil em quadro 176) → retoque à mão da base quando
  a conversão perde um detalhe (bandana do renegado, máscara do Zabuza e do Haku, capa dos Irmãos) → 1 geração para a GUARDA → `animate_image_pixminimax`
  com quadro inicial = guarda (e final = guarda quando a animação fecha), 1 geração por animação → `baixar_job.py` → `zoom_soltos.py` (escolher quadros)
  → `montar_soltos.py <id> --json`. Zabuza usa quadro bruto 240×240 e tiras 240×192 por causa da espada.
- **O gerador sempre desenha** clarão/estrela no quadro do impacto de `dano` e `caido`, bolha azul na `defesa`, arco no golpe e poeira nos pés: pedir 8
  quadros e usar os limpos; `montar_soltos.py` tira vermelho/amarelo vivos (`semVermelho`, `semAmarelo`, `semCor`) e tudo o que fica solto do corpo.
- **Animações por inimigo:** parado, andar, ataque1, ataque2, defesa, dano, caido, ko, levantando, pulo, pouso (+ `jutsu` no Mizuki; + `ataque3` e `jutsu` em
  Zabuza e Haku; boneco só parado/dano/caido/ko/levantando, por rotação rígida em `montar_boneco.py`). Tempos conferidos com `tempos_golpes.py`:
  o quadro de contato entra 1 tique antes do `inicio` em todos os golpes.
- **Dados:** Mizuki arremessa a shuriken Fūma como projétil (`fx:fuuma`); Haku lança 3 senbon (projétil `kunai`, 30 de dano cada, sem derrubar);
  Zabuza com golpes mais telegrafados (14/5/15, 12/5/15, 18/6/22), defesa 34 → 28, IA `reacao` 520 e `distancia` 50; caixas de golpe medidas no desenho.
- **Notas (dois juízes cegos por personagem; meta 9 NÃO atingida):** entre 6,4 e 8,0 conforme o requisito; tabela, defeitos e o que falta em
  `docs/revisao_inimigos_2026-12-03.md`.
- **Teste:** Campo, Floresta (Mizuki), Estrada (Irmãos), Lago (Zabuza) e Ponte (Haku) rodam com o robô sem erro no console. O robô vence Mizuki e os
  Irmãos; perde para Zabuza (chefe fica com 30–70% da vida) e para Haku (chefe com ~40%).
- **Falta:** a Frente 2 trocar as ondas de `irmao_demonio` ×2 por um de cada id (avisada); 2ª passada de arte se o usuário quiser a nota 9
  (~55 gerações estimadas); conjunto de JOGÁVEL de Zabuza e Haku (correr, aéreo, corrida, especial etc.), que não entrou aqui.

## 2026-12-03 (noite, 2ª passada dos inimigos) — meta baixada para 8, 18 gerações
- **Decisão do usuário:** "Vamos abaixar a meta pelo ao menos para 8" (régua e memória atualizadas).
- 18 animações regeradas com prompts mais restritos ("mesmo ângulo de corpo que a guarda, nunca de costas", "queda simples, sem cambalhota, pernas
  nunca acima do quadril", "arma visível em todo quadro"). Entraram: queda do renegado/Mizuki/Meizu/Haku, levantar dos dois Irmãos, garras do Gozu
  (braço ligado ao ombro, um chifre), estocada do névoa, soco e arremesso do Mizuki, estocada e agulhas do Haku, defesa do renegado e do Zabuza,
  andar e pulo do Zabuza. Recusadas (ficam as antigas): defesa do névoa (bolha cinza) e golpe forte do Zabuza (rachaduras no chão).
- Defesa do névoa: pé da frente redesenhado à mão (sandália copiada do pé de trás, `quadros/defesa_r_1.png`).
- `tools/personagens/enxugar_mapa.py`: funde quadros vizinhos quase iguais (vira pose segurada; duração total igual). Aplicado nos 7 mapas.
- Tiras anteriores em `assets/characters/<id>/_antigo/2026-12-03_antes_rodada2/`.
- Teste: as 5 fases rodam sem erro; a Frente 2 já trocou a onda dos Irmãos (Gozu + Meizu) e o `multVida` do Zabuza (1620 de vida).

## 2026-12-03 (noite, 3ª rodada) — Mizuki com a Fūma de 4 pontas, boneco rígido
- **Pedido do usuário:** "As shurikens das costas do mizuki devem ter 4 pontas igual uma estrela". Guarda retocada à mão (duas lâminas em X atrás do ombro,
  `_referencia/base_guarda_176.png`; antes: `base_guarda_176_bruto.png`) e as 10 animações regeradas dela (11 gerações). No arremesso ele segura a estrela de
  4 pontas com argola; a Fūma sai da mão no quadro da mão vazia (tique 18). Tiras antigas em `assets/characters/mizuki/_antigo/2026-12-03_shuriken_8_pontas/`.
- Boneco: `montar_boneco.py` com giro Scale2x, pivô fixo (quadro 224×128), roxo filtrado e pino reto. Gozu: ficha e nome do `ataque2` = "Garras descendentes".
- Notas (meta 8, juiz mais severo): Mizuki 7,3–7,7; boneco julgado antes da última correção; demais em `docs/revisao_inimigos_2026-12-03.md`.
  **Meta 8 ainda não atingida por nenhum personagem.** Teste: 5 fases sem erro no console.

## 2026-12-03 (madrugada, 4ª rodada) — quadro de acerto montado à mão a partir da guarda
- Pedido do usuário ("Faça"): tentativa final nos golpes que viravam o tronco de costas. Em vez de gerar de novo, o quadro de contato é montado
  da guarda (tronco certo) com o braço/arma colado de um quadro gerado: `tools/personagens/compor_quadro.py` + receitas em
  `tools/personagens/receitas/*.json`; `tools/personagens/grade.py` amplia com coordenadas para planejar.
- Refeitos: Mizuki `ataque1`/`jutsu`, Zabuza `ataque1`/`ataque2`, Haku `ataque1`/`jutsu`, névoa `ataque1` (quadros novos `acerto1_*`, `acerto2_0`,
  `lanca_*` em `_referencia/quadros/`); `pouso` do Zabuza (guarda agachada) e do Meizu (`levantando2` q6); boneco `dano` = tremor sem giro.
  Tiras antigas em `assets/characters/<id>/_antigo/2026-12-03_antes_acerto_a_mao/` (boneco: `_antigo/2026-12-03_giro_pequeno/`).
- Gasto: **1 geração** (total dos inimigos: 125). Teste: as 5 fases com o robô, inimigos e chefes usando as tiras novas, sem erro no console.
- Notas (juiz mais severo, médias): Zabuza 7,9–8,15; Meizu 8,0–8,4; boneco 8,1–8,5 (antes do conserto do `dano`); névoa 7,4–7,9; Haku 7,4–7,6;
  Mizuki 7,0–7,8. Médias ≥ 8 no Meizu, mas ainda com animações abaixo de 8. **Boneco reavaliado depois do conserto: 8,4–9,0, nenhuma animação
  abaixo de 8 → primeiro inimigo a atingir a meta 8.** Detalhes em `docs/revisao_inimigos_2026-12-03.md`.

## 2026-12-04 (madrugada) — TODOS os inimigos e chefes refeitos no estilo do Naruto (usuário: "Aprovo, seguir" depois do piloto do renegado)
- Refeitos com o moveset inteiro (cada animação antiga redesenhada nas mesmas poses): ninja_renegado (piloto), ninja_nevoa, capanga_gato, bandido_porrete,
  atirador_shuriken, arqueiro_gato, kunoichi_renegada, lanceiro_gato, mizuki, irmao_demonio (Gozu), irmao_demonio_meizu, zabuza, haku (adolescente: base e
  esqueleto da criança). Variações de cor refeitas por `variar_cor.py` (renegado_veterano roxo, capanga_veterano verde, bandido_brutamontes azul; receitas
  reforçadas). Fora: boneco_treino (objeto) e sapo.
- Receita e ferramentas: `tools/personagens/RECEITA_moveset_estilo_naruto.md`, `moveset_estilo_naruto.py` (config/quadros/tela/retargetar/instalar/mapa;
  telas maiores para armas; guarda com arma = esqueleto da guarda antiga), `gravar_esqueletos.py`, `ver_esqueletos.py`, `polir_estilo.py`. Estado antigo de cada
  um em `assets/characters/<id>/_antigo/estilo_antigo/` e `tools/personagens/mapa_<id>_antigo.json`. Pastas de trabalho: scratchpad `vestir/<id>/` (temporário).
- Montagem: todas as animações com `chao: por_quadro` (o PixelLab desenha os pés 2–10 px fora da linha pedida; sem isso o Haku e o Capanga ficavam com o pé cortado
  e o andar da Kunoichi flutuava). Células alargadas onde a arma encostava na borda (capanga, lanceiro, kunoichi, zabuza, bandido; mizuki 224×136; bandido 192×192
  com `escala` 1,0 — o novo já é maior que o antigo ×1,2). Golpes, caixas e IA dos JSON não mudaram.
- Retoques (24 ger.): golpes do bandido (corpo no tamanho certo; ainda sobra borrão cinza e a clava cortada no ataque2 q1), andar do atirador (olha para a
  direita), parado do capanga (respiração), especial do mizuki (shuriken de 4 pontas), parado do Gozu (garra visível). Meizu: garras ainda pequenas.
- Teste no jogo (Estrada das Ondas): os 16 entram, pousam, andam, atacam, caem e levantam, sem erro no console. Página de validação com todos:
  https://claude.ai/artifact/GzjHCgftmANXNecbqyyXJy . Gasto: ~705 gerações (piloto 46 + 12 personagens ~635 + retoques 24).
- Revisor de estilo (13 ids): APROVADO COM AJUSTES, estilo 5–7 (Kunoichi e Haku os mais próximos; os de roupa cinza/escura parecem mais apagados — cores canônicas).
  Correções finais (usuário: "Sim, corrija"; 9 ger.): Zabuza com a espada sólida em todos os golpes (quadros trocados no mapa), Bandido ataque1 sem a mancha
  cinza, Lanceiro sem a lança atravessando o corpo na queda/ko, Atirador sem o quadro "fantasma" na queda. Sobram: clava do Bandido encostando na borda no
  ataque2 q1, quadros repetidos no ataque2/ataque3 do Zabuza, garras pequenas do Meizu. Total da refação: ~714 gerações.

## 2026-12-04 (madrugada) — inimigos no estilo do Naruto: PILOTO do Ninja Renegado
- Pedido (sessão principal da Frente 1, aprovado pelo usuário: ~700 gerações para os 16 inimigos/chefes no estilo do Naruto, com o moveset inteiro).
- Receita nova, com moveset: `tools/personagens/moveset_estilo_naruto.py` — `quadros` (exporta cada quadro das tiras atuais) → estimate_skeleton em cada um
  (0,1 ger.; gravar com `tools/personagens/gravar_esqueletos.py`) → `tela` (base de `vestir_naruto.py` numa tela 192×160, pés em y=150) → `retargetar`
  (ângulos da pose antiga com o TAMANHO de osso do corpo novo: cabeça grande, pernas curtas) → animate_with_skeleton_v3 por animação (q0 extra descartado)
  → `instalar` → `mapa` (mapa antigo em `mapa_<id>_antigo.json`) → `tools/personagens/polir_estilo.py` (paleta fechada da base +18% de saturação, contorno
  externo na cor do Naruto 11,10,28 — o revisor reprovou o estilo sem isso: contorno azul, cores lavadas, ruído) → `montar_soltos.py <id> --json`.
  Conferência dos esqueletos: `tools/personagens/ver_esqueletos.py`.
- Renegado: base = adulto_q0 vestido (edit_image, 10 ger.), 11 animações (31 ger.), 45 esqueletos (4,5 ger.) = ~46 gerações. Ligado no jogo (sem erro);
  tiras e JSON antigos em `assets/characters/ninja_renegado/_antigo/estilo_antigo/`. Revisor (antes do polimento): anatomia aprovada com ajustes; estilo 5,5–6;
  depois do polimento o acabamento ficou igual ao do Kakashi aprovado. Pendências: kunai fica no quadril na guarda (a base veio assim), ponta da faixa
  levantando na queda. Página de validação: https://claude.ai/artifact/AwmVaZcfHGWuTsdns76P5G . `renegado_veterano` ainda usa as tiras antigas (rodar variar_cor de novo).

## 2026-12-04 (noite) — 4 inimigos novos para as primeiras fases (2 a distância)
- Pedido: "mais 4 para as fases iniciais, e desses, dois devem atacar a distância"; artes geradas no ChatGPT (pela Frente 2) e aprovadas pelo usuário
  (`docs/previa_4_inimigos_novos_2026-12-04.png`, referências `efeitos personagens/ref_inimigo_<id>.png`). Gasto aprovado ~48: usadas **50 gerações**
  (4 conversões + 2 conversões "fiéis" descartadas + 4 guardas + 4×9 animações + 4 levantando).
- **`atirador_shuriken`** (Atirador de Shuriken, distância): especial = leque de 3 shuriken (`projetil` forma `shuriken`, espalhamento 22), chakra 60 e
  regeneração 5 para atirar com frequência; corpo a corpo: golpe de garra e chute alto.
- **`arqueiro_gato`** (Arqueiro do Gatō, distância): especial = flecha (`projetil` forma `kunai`, marrom, raio 8, 540 px/s, alcance 380); de perto bate com o arco e chuta.
- **`kunoichi_renegada`** (Kunoichi Renegada, rápida): velocidade 96, corte duplo rápido (início 7), chute alto, especial "corte em disparada" (`avanco` 80, derruba).
- **`lanceiro_gato`** (Lanceiro do Gatō, alcance): `ia.distancia` 60, estocada de yari com caixa de 74 px, golpe de haste que derruba, especial "investida de lança"
  (`avanco` 90, derruba). Quadro 180 de largura (ataque1 220, jutsu 230) e 136 de altura nas animações com a lança de pé.
- Montagem: `tools/personagens/mapa_<id>.json` (rastros, faíscas, círculos e poeira do gerador tirados com `apagar`/`trocarCor` por região; filtro de
  amarelo desligado em quem tem amarelo/dourado na roupa e de vermelho na kunoichi, que tem faixa vermelha). `pixellab.json` com os jobs de cada um.
- **IA de atirador (`ia.distanciaTiro`, nova):** fica a ~distanciaTiro px do alvo (cada um com ±distância própria), alinhado na profundidade, e atira; se o lugar
  de tiro sai da tela, vai para o outro lado contornando o alvo; dois atiradores não escolhem o mesmo lugar; arremesso de longe ocupa a "vez" só 250 ms
  (não trava quem luta de perto). Teste: 4 atiradores 25 s → 0 quadros com dois sobrepostos, 34 disparos; grupo misto de 6 → máx. 2 atacando juntos, 0 mesmo
  golpe/mesma posição; robô de `simular.js` 60 s na Estrada das Ondas sem erro. Captura: `docs/teste_4_inimigos_no_jogo_2026-12-04.png`; tiras:
  `docs/previa_4_inimigos_animados_2026-12-04.png`.
- **15ª rodada de juízes (2 por pacote): nenhum dos 4 chegou a 8.** Médias entre 7,1 e 8,5; piores: `pulo` do atirador (3 quadros iguais),
  `ataque1`/`jutsu` da kunoichi (golpe não aparece à frente no acerto), `ataque1`/`ataque2`/`jutsu` do arqueiro (giro de costas, chapéu duplicado,
  pé sumido), `caido` da kunoichi e do lanceiro. Lanceiro `ataque2` e `jutsu` já trocados por quadros limpos depois da rodada. Detalhes e plano
  (~14 gerações) em `docs/revisao_inimigos_2026-12-04_novos.md`.
- **16ª rodada (12 animações refeitas, 12 gerações): ainda abaixo de 8** (médias 6,7–8,1). Melhorou o que foi pedido, mas os juízes passaram a cobrar
  rosto, cabelo e roupa instáveis e quadros repetidos — limite do gerador com quadro solto. Tiras antigas em `assets/characters/<id>/_antigo/*_r15.png`.
- **Decisão do usuário (2026-12-04): "Aceito 7,5 para eles"** — os 4 novos ficam como estão, sem mais rodadas de juízes.

## 2026-12-04 — foco nos inimigos comuns (pedido do usuário: Zabuza, Haku e Mizuki ficam para depois, pois serão jogáveis)
- Pedido: "foque nos ninjas renegados, ninjas da névoa, bandidos entre outros… deixar todos com nota 8". Escolhas do usuário: Capanga do Gatō,
  Bandido de porrete e "mais variações de inimigos para as primeiras fases".
- **Novos:** `capanga_gato` (katana) e `bandido_porrete` (clava; quadro 160×160). Referência no ChatGPT (`efeitos personagens/ref_inimigo_capanga_gato.png`,
  `ref_inimigo_bandido_porrete.png`) → PixelLab (conversão, guarda 3/4, 9 animações + reforços). Dados, mapas, fichas e `pixellab.json` de cada um.
- **Variações de cor (sem PixelLab):** `renegado_veterano`, `capanga_veterano`, `bandido_brutamontes` (`tools/personagens/variar_cor.py`, receitas em
  `tools/personagens/variacoes/`). Todos em `data/inimigos.json`; ids e sugestão de uso registrados em `docs/CONTRATOS.md` para a Frente 2.
- **Renegado e Névoa:** 6 rodadas de juízes (7ª a 10ª e reforços) com acertos: `dano` novo gerado olhando para a direita (o antigo virava para a esquerda),
  golpe montado da guarda, chute da Névoa sem a bainha comprida, faixas das canelas clareadas (`semRosa`), pulo e levantar trocados, restos limpos.
- Ferramentas novas: `inclinar_quadro.py`, `folha_brutos.py`, `ver_tiras.py`, `variar_cor.py`; `montar_soltos.py` ganhou `semRosa`, `semBrancoChao`
  (poeira rente ao chão) e `trocarCor` (troca de cor por região e quadro).
- **Notas (meta 8 ainda NÃO atingida por nenhum comum; juízes oscilam ±0,4 entre rodadas):** renegado 7,8–8,5 (pesa `ataque1`, `dano`); Névoa 7,6–8,4
  (8ª rodada: juiz A sem nada abaixo de 8, juiz B só `ataque1`); capanga 7,6–8,5 (`ataque1`/`ataque2`/`dano`); bandido 7,5–8,2 (`andar`, restos no golpe e na
  queda, `dano` fraco). Detalhes em `docs/revisao_inimigos_2026-12-03.md`.
- **Ajustes de 2026-12-04 (pedido "corrigir/melhorar"):** bandido (e Brutamontes) com `desenho.escala` 1,2 e alcance da clava +15% (pedido do usuário;
  `montar_soltos.py` agora lê `_quadro.escala` do mapa para não perder a escala ao remontar). Queda alongada com quadros já gerados (renegado 4→5,
  capanga 4→6, bandido 4→5). **Achado:** a "sombra esverdeada" no rosto do capanga era buraco na pele aberto pelo filtro de faíscas laranja (`semCor`
  que pegava tons de pele) — filtros tirados dos 4 comuns; faísca agora só por região. Captura: `docs/escala_bandido_no_jogo_2026-12-04.png`.
- **IA sem "todo mundo igual" (pedido do usuário, 2026-12-04):** `IAInimigo.js` reescrita com vez de atacar (máx. 2 por jogador), lado e profundidade
  próprios, intervalo entre ataques, golpe diferente do vizinho do mesmo tipo e arremesso de longe. `tools/testes/ia_grupo.js`: com 5 renegados e com um grupo
  misto (6), máx. 2 atacando juntos, 0 casos de mesmo golpe no mesmo instante e 0 de mesma posição; a fase de treino segue andando com o robô.
  Capturas dos especiais na luta: `docs/teste_especiais_no_jogo_2026-12-04.png`.
- **Golpes especiais dos comuns (2026-12-04, 4 gerações; pedido do usuário):** cada comum ganhou um 3º golpe no espaço `jutsu`
  (custo 20 de chakra, `ia.chanceJutsu` 0,22): renegado = arremesso de kunai (projétil), Névoa = corte com a espada curta das costas,
  capanga = investida com a katana (`avanco` 80, derruba), bandido = ombrada (`avanco` 60, derruba). As variações de cor herdam.
  Estocadas da Névoa e do renegado regeradas com braço natural (o usuário apontou braços deformados nas montagens). Prévias em
  `docs/previa_estocadas_2026-12-04.png` e `docs/previa_especiais_comuns_2026-12-04.png`. Gasto total das "20 gerações": 20.
- Gasto no PixelLab desde o "Faça": 28 gerações (total do trabalho de inimigos: 152). Teste: os 5 tipos novos lutando na Estrada das Ondas, sem erro no console.

## 2026-12-03 (fim da tarde) — meta baixada para 8; clones de 10 s; Rasengan carregável
- Meta do usuário agora é **8 ou mais em cada requisito** (era 9). 12ª rodada julgada com juízes no Opus 5.5 (mais rígidos): médias por pacote todas ≥ 8,04, mas 17
  animações com algum requisito abaixo de 8; a 13ª rodada (só essas 17) está integrada e ainda não foi rejulgada.
- Voadoras (`aereo`, `pulo_longo_ataque`) com a perna do chute encurtada (pedido do usuário: "a perna fica muito longa").
- Clones do Naruto ficam 10 s no campo lutando (`clones.modo: "lutar"`); Rasengan carrega enquanto o jogador segura o Pulo, com barra acima da cabeça;
  a esfera fica na mesma mão na carga, na corrida e na estocada (corrida nova = tronco da `rasengan_correr` sobre as pernas da `correr`). Detalhes em `docs/CONTRATOS.md`.
- `testarNinja('naruto')`: 112 de 112.

## Pendências de combate avisadas pela Frente 2 (2026-12-03)
- **IA saindo da arena — RESOLVIDO (2026-12-03):** a IA media o tempo por `scene.time.now`; o `simular.js` adianta esse relógio e, ao voltar ao tempo real,
  a IA ficava minutos sem decidir e seguia na última direção. Agora `IAInimigo` conta o próprio tempo pelo `dt` do jogo. A rede de segurança da fase pode ficar.
- **Zabuza resistente demais — PARCIAL:** a medida antiga (2025 → 505 em 2.300 s) era efeito do mesmo erro da IA. Com a IA certa e os ajustes acima o robô
  tira de 30% a 70% da vida dele antes de morrer (chega ao chefe já gasto pelas duas ondas da parte). O que resta é o `multVida` 1,5 da onda (Frente 2): sugestão 1,2.

### 18ª rodada de juízes nos 13 inimigos/chefes (2026-12-04, depois da correção de ~425 gerações)
Detalhes em `docs/revisao_inimigos_estilo_naruto_r18.md`. Média geral 7,0 → 7,5; nenhum chega a 8 em tudo. Aprovados com ajustes (sem ALTA): Meizu 7,96,
Kunoichi 7,7, Haku 7,7. Zabuza 5,9 → 7,4 (braços confirmados grossos na base). Defeitos ALTA restantes, vários corrigíveis sem gerar (pixel/quadro/tique).
Gozu: o juiz leu a manopla no braço de trás — conferir no anime antes de mexer. Próximo passo depende do usuário (não gastar mais sem aprovação).

- **Manto da Raposa (k1), 2026-12-04:** 13 tiras no jogo (casca2/3/5), cauda desenhada pelo jogo (`k1_cauda.png`, `Lutador.desenharCauda`,
  âncoras em `transformacoes.k1.cauda`), tempos por pose com `segurar`. 6 rodadas de juízes cegos (`docs/revisao_manto_k1_2026-12-03.md`):
  menor nota subiu de 5 para 7 (ataque1 e guarda com 8 em tudo; rasengan 6 antes do ajuste de saída). O retoque à mão por script da 6ª rodada
  piorou e foi desfeito. Teste `testarNinja('naruto')` 124/124. Gasto total no manto nesta etapa: ~36 + 27 + 24 + 21 ≈ 108 gerações.
- Correções grátis da 18ª feitas (Zabuza lâmina/janela, Bandido dano q0, Mizuki andar q4, Capanga lâmina dupla + tempo do ataque2, Névoa tempo do jutsu);
  0 erros no jogo. Usuário achou o Zabuza "muito bombado" (base v3) — decidir meio-termo.
- Zabuza magro (2026-12-04): proposta de base em `assets/characters/zabuza/_referencia/proposta_magro/e.png` (edit_image_pixen, 1 geração cada; 5 gastas:
  3 a partir da base v3 não emagreceram, 2 a partir da v1 — a "e" ficou magra e definida). Aguardando o usuário validar antes de animar.
- Zabuza magro, 2ª tentativa: usuário achou a proposta 1 ainda musculosa. +3 gerações (total 8); proposta 2 = `_referencia/proposta_magro/proposta2.png`
  (feita a partir da v1 com pedido leve: braços normais, pouco músculo). Aguardando validação.
- **Zabuza magro (v4) no jogo** (2026-12-04): base = proposta 2 aprovada pelo usuário ("a proposta 2 está melhor"); 12 animações refeitas com os esqueletos
  da rodada anterior (`payloads3.json`), 1 semente cada = 34 gerações (+8 das propostas, +0,1 do esqueleto da base = ~42). Retoques grátis: defesa sem a
  espada duplicada do ombro; pouso usa `npulo_0` (o gerado veio com poeira cobrindo o pé); levantando sem o q3 (borrado); ataque1 sem o q1 (espada sumia),
  `segurar` 0:167 — o acerto (tique 14) continua no quadro da espada estendida. Versão bombada (v3) guardada em `_antigo/estilo_naruto_v3_bombado/`.
  Prévia: `assets/characters/zabuza/_referencia/proposta_magro/zabuza_magro_animacoes.gif`. Teste: 0 erros. Juízes ainda não rodaram no v4.
- Zabuza v4, guarda refeita (pedido do usuário: "esse braço levantado ficou ruim", mostrou o braço solto como referência): parado com o braço de trás
  solto ao lado do quadril e só a mão da frente no cabo (+3 gerações; esqueleto em `<V>/kp_parado_braco_solto.json`). O gerador deixou o miolo da lâmina
  transparente em 5 quadros → preenchido com os pixels da lâmina da base (grátis). Último quadro do dano e do levantando agora usam `nparado_0`.
  Guarda anterior em `_antigo/antes_braco_solto/`. Teste: 0 erros.
- Usuário aprovou o Zabuza v4 magro com o braço solto na guarda ("Ficou bom", 2026-12-04).

### 2026-12-04 — Manto da Raposa: design do Gemini aprovado
- O usuário fez no Gemini a guarda do manto (cauda e orelhas em forma de chama, cores normais, contorno vermelho) e aprovou:
  `efeitos personagens/manto/00. gemini_guarda_usuario.webp` (prévia no tamanho do jogo: `00b. ...`).
- Prompts das 18 folhas do manto para o Gemini: `docs/prompts_gemini_manto.md` (substitui `prompts_chatgpt_manto.md`). Falta gerar.
- `tools/testes/naruto_completo.js`: agora espera as animações e fontes carregarem e aquece a fase antes; a 1ª rodada logo depois
  de recarregar dava falso erro (HUD sem fonte `pixel_negrito`, `jogadores` indefinido). Resultado: 124/124, console sem erros.

### 2026-12-04 — Fechamento da sessão de inimigos (regras do PLANO_v0.2, Parte A)
- **No jogo, sem erros:** os 13 inimigos/chefes no estilo do Naruto + 3 variações de cor. Notas da 18ª rodada (média das 5): Meizu 8,0 · Kunoichi 7,7 ·
  Haku 7,7 · Capanga 7,6 · Atirador 7,6 · Névoa 7,5 · Renegado 7,4 · Gozu 7,4 · Arqueiro 7,3 · Mizuki 7,3 · Bandido 7,2 · Lanceiro 7,1; nenhum com 8 em tudo.
  Correções grátis pós-18ª aplicadas (ver `docs/revisao_inimigos_estilo_naruto_r18.md`). Zabuza v4 magro aprovado pelo usuário (sem juízes).
- **Gasto desta etapa:** correção r17→r18 ~425 gerações; Zabuza magro ~45 (8 propostas + 34 animações + 3 guarda).
- **Pendências (não iniciadas, decidir com o usuário antes de gastar):** Gozu — juiz diz manopla no braço de trás (conferir no anime qual braço);
  arqueiro — flecha desenhada no sprite e também pelo jogo; Zabuza v4 — defesa com a espada de cabeça para baixo, riscos na lâmina no dano,
  andar/jutsu ainda com a mão de trás perto da lâmina; defeitos MÉDIA da r18 por personagem no documento da rodada.
- **Ferramentas novas:** `tools/personagens/retoque.py` (furo/apagar/pintar/ilhas, guarda original em `_antigo/antes_retoque/`). Retoques são pós-polimento:
  rodar `polir_estilo.py` de novo no personagem desfaz (use `--prefixo n<anim>` para polir só a animação nova, como no parado do Zabuza).
- Próximas rodadas seguem o PLANO_v0.2: medir por script/auxiliar-medicoes antes, usuário valida antes, no máximo 2 juízes por pacote e 2 rodadas de retoque.
- Inimigos da Floresta da Morte passam a ser da Frente 1 (aviso da sessão principal).

### 2026-12-04 — Plano v0.2: Frente 1 passa a cuidar só de arte
- Código de combate e dados de golpe agora são da Frente 4. Pendências que deixei para ela (cauda desenhada pelo jogo, atalho `?forma=`,
  tempos dos golpes do Manto, proposta `data/golpes/<id>.json`): nota `frente1_pendencias_para_frente4.md` na pasta de notas das sessões.
- Fila da Frente 1: fechar o Manto (parado: usuário precisa logar no ChatGPT do app ou liberar o Gemini) → Dosu, Zaku, Kin → Orochimaru
  (Shiore, normal, cobra gigante) → Trio da Chuva → comuns de Chuva/Grama/Som → fauna da Floresta → VFX (ondas sonoras, pressão de ar,
  sinos e fios, fumaça de substituição, selo explosivo, veneno). Kakashi: nada até o usuário confirmar (clássico × Shippuden).
- Regras de gasto da Parte A do PLANO_v0.2 valem daqui em diante (medir antes, usuário valida antes dos juízes, máx. 2 juízes, máx. 2 retoques).
- 2026-12-04: **Kakashi passa para a versão Shippuden** (decisão do usuário). Fila: depois da Equipe do Som e do Orochimaru; clássica para `_antigo/`,
  skin ANBU continua; prompt de referência em `docs/prompts_gemini_personagens.md`. Avisar a estimativa de gerações antes de gerar.
- Prompts de referência de Dosu, Zaku, Kin e Orochimaru normal escritos (cores não confirmadas: conferir contra captura do anime).
- **Orientação do usuário (2026-12-04, via sessão principal):** cada inimigo/chefe novo pode ter a guarda que combine com ele (bandido largado com a clava
  no ombro, arqueiro com o arco baixo, Zabuza com a espada apoiada...). O que fica igual ao Naruto é o ESTILO (traço, contorno, proporção, cores, linha do pé),
  não a pose de espera. Vale para o que ainda for gerado; os já aprovados só mudam se o usuário pedir. Ajustar a RECEITA_moveset_estilo_naruto.md na próxima refação
  (o `kp_parado` deixa de vir da guarda do Naruto: estimar o esqueleto da guarda própria do personagem).
- 2026-12-04: **guarda própria por ninja** (usuário: "nem todo personagem precisa ter a mesma posição idle de combate"). Kakashi relaxado com a
  mão no bolso, Gaara de braços cruzados, Neji/Hinata no Jūken, Itachi sério, Orochimaru curvado. Igual ao Naruto só o estilo. Aprovados ficam como estão.
- 2026-12-04: **Manto pelo ChatGPT, piloto pronto.** Conversa do ChatGPT (navegador do app, aba própria): "Create Idle Sprite Sheet",
  com a guarda do Gemini anexada (embutida em base64; o ChatGPT bloqueia busca em localhost). Folhas: `efeitos personagens/manto/01. parado.png`,
  `04. ataque1.png` → `k1_parado.png` e `k1_ataque1.png` (192 px, escala 0,18, guarda 74 px). A cauda vem na tira: tirei essas duas
  animações de `cauda.ancoras`. Tiras do PixelLab em `assets/characters/naruto/_antigo/k1_pixellab/`. Faltam 16 folhas, esperando o OK do usuário.
- 2026-12-04: usuário: "a cauda tá muito estática". Refeitas no ChatGPT com a regra nova (cauda viva, como chama): guarda com 6 quadros
  (`01b.`) e garra com 5 (`04b.`). Importador ganhou `--altura-corpo` (régua do cabelo ao pé, 56 px) e âncora pelo apoio no chão.
- 2026-12-04: teste PixelLab pedido pelo usuário ("o pixellab é exatamente para dar vida ao personagem"): `animate_image` (3 gerações, 8 quadros,
  quadro 1 da guarda do ChatGPT como início e fim) e só a CAUDA colada sobre o corpo original do ChatGPT. Resultado em
  `efeitos personagens/manto/05b. parado_hibrido_pixellab.png`; comparação `05. comparacao_cauda_chatgpt_x_pixellab.gif`. Aguardando o usuário escolher.
- 2026-12-04: **usuário escolheu a guarda híbrida** (corpo ChatGPT + cauda PixelLab, 8 quadros, fps 8) — já no jogo; a de 6 quadros só
  ChatGPT está em `_antigo/k1_chatgpt/`. Método para as próximas folhas do manto: ChatGPT faz as poses, PixelLab anima a cauda (~3 gerações cada).
- 2026-12-04: **Manto completo pelo ChatGPT no jogo** (lote aprovado pelo usuário). 17 folhas novas (`efeitos personagens/manto/02.`–`19.`,
  geradas por agente Sonnet na mesma conversa) → 21 animações k1_ (andar, correr, ataque1-3, corrida_ataque, pulo, aereo, explosao_chakra,
  furia_raposa, garra_chakra, rasengan, rasengan_correr, rugido, defesa, dano, caido, levantando, vitoria + pouso/frear/pulo_longo/ko/
  *_frente/dano_costas/parado_ferido reaproveitando quadros). Guarda híbrida (cauda PixelLab, 3 gerações no total do lote). Tempos
  (segurar) batendo com os golpes de data/golpes/naruto.json; quadros de contato e pontos da esfera do Rasengan enviados à Frente 4.
  Importador: `--altura-corpo`, `--area-cabelo`, `--assentar`, `--so-maior`, `--ancora cabelo`, corte na coluna mais vazia.
  Faltam (próximo lote): 39 estados sem tira do Manto (agarrões, itens, armas, tonto, defesa_quebrada, defesa_ar, aereo_soco, giro_ar,
  bote, giro_baixo, pulo_longo_ataque...) — esperando a Frente 4 dizer quais o Manto usa. Validação do usuário antes dos juízes.
  Teste completo do Naruto: 119/123 (4 falhas no reforço do Clone das Sombras, lógica da Frente 4, avisada).
- 2026-12-04: Frente 4 pôs os pontos da esfera do Rasengan do Manto (conferido na tela: esfera na palma na carga e na corrida).
  Prioridade das tiras que faltam no Manto (Frente 4): (1) defesa_ar, defesa_quebrada, tonto e a NOVA `preso` (paralisia/gelo/sono;
  vale também para o Naruto normal e todos os genins); (2) aereo_soco, giro_ar, pulo_longo_ataque, giro_baixo, bote. Agarrar/itens/armas:
  ESPERAR a Frente 4. Golpes novos da forma (Lote 10: Rugido em área, Fúria das Garras com 3 cortes, Garra Subterrânea, Varredura da
  Cauda, Investida Bestial, Ascensão da Raposa, Rasengan Carmesim): NÃO gerar até a Frente 4 mandar a lista com tempos.

### 2026-12-04 — Manto da Raposa: ataques com chakra da Kyuubi (pedido do usuário, ref. naruto1.gif / naruto3.gif)
- Prompts: `docs/prompts_manto_v2_chakra.md` (folhas 20-31). A v2 saiu com leques de várias caudas; o usuário reprovou ("a cauda está
  deformando"). Regra nova: **uma cauda só**, igual à guarda; o chakra do golpe pode ser grande, mas nunca caudas extras.
- **No jogo agora (v3, provisória):** k1_andar, ataque1-3, corrida_ataque, aereo, furia_raposa, explosao_chakra, garra_chakra, rugido,
  com o chakra desenhado no sprite. Quadros mais largos (256/320/384). Tempos casados com os tiques dos golpes do k1; a Fúria usa a
  ordem [0,1,2,3,2,3,4,5,6,7,8] (garra gigante nos acertos 3 e 4). Teste: todos os golpes rodam, combo 1→2→3 encadeia, console limpo.
  GIF: `efeitos personagens/manto/08b. manto_v3_no_jogo_leve.gif`. Anteriores em `assets/characters/naruto/_antigo/k1_antes_chakra_v2/`.
- **Falta (v4 em geração, conversa nova do ChatGPT com a guarda anexada):** as v3 perderam as orelhas de chama e a cauda virou chama
  de fogo em vez da cauda curva da guarda. Trocar só as imagens quando chegar.
- Efeitos do Rasengan: `fx:rasengan_kyuubi` (esfera 32 px, laço) e `fx:rasengan_kyuubi_impacto` (explosão 144 px, 8 quadros);
  a Frente 4 ligou os dois no k1.sequencia_pulo e deixou o redemoinho vermelho.
- Pedido à Frente 4: desligar no k1 os efeitos em código que duplicam a tira (coluna de fogo da explosão, braço fino da garra,
  fxNoInicio da Fúria).
- Importador (`tools/personagens/importar_folha_personagem.py`): `--escala` fixa (folhas que não começam na guarda) e `--sem-rosa`
  (tira o halo rosa que o brilho do chakra deixa no fundo magenta). Régua de tamanho das folhas com chakra: comparar a cabeça com a
  guarda no olho (a régua do cabelo confunde com o amarelo das chamas; a da placa da bandana oscila demais).

### Fila nova vinda da Frente 4 (2026-12-04, P1 fechado; arte provisória marcada `// ARTE:` no código)
1. **Gamabunta** (secreto do Naruto, I+O↓↑L; sapo gigante AO FUNDO por 10 s; hoje é o sapo pequeno ×1,9): animações chegada, corte
   (faca), jato_agua, salto, pouso; fx do corte largo da faca, jato de água e impacto do salto.
2. **Fúria da Kyūbi** (secreto dentro do Manto): silhueta de abertura e garras/braços gigantes que agarram e esmagam.
3. **fx de status** (Status.js): fx:veneno (bolhas verdes), fx:gelo (bloco de gelo), fx:zzz (sono), fx:paralisia (faíscas amarelas),
   fx:molhado (gotas), fx:distracao (interrogação); animação `preso` para todos (hoje cai em tonto→dano).
Ordem a combinar com o usuário depois do Manto v4. Próximo da Frente 4: lista de animações do moveset do Naruto (design 4.1).

### Fila nova: moveset do Naruto, design 4.1 (Frente 4, docs/SPEC_naruto_moveset.md, 2026-12-04)
Naruto normal: `arremessar_clone` (o clone voando usa `aereo` q3), `rendan_final` (salto + chute descendente com impacto no chão),
`fx:oiroke` (fumaça rosada com corações, sem figura). Manto (tiras k1_ no padrão v4): `k1_garra_chao` + `fx:garra_subterranea`,
`k1_varredura_cauda`, `k1_investida` (+ deslize se errar), `k1_ascensao` (uppercut, salto, esmagamento). Reaproveitados: k1_rugido (U),
k1_garra_chakra (L), k1_furia_raposa (FJ, 3 cortes nos tiques 6/15/24), k1_rasengan (BK). Para cada tira nova: mandar à Frente 4 os
tiques de contato e o alcance.

### 2026-12-04 (noite) — Manto v4 instalado (orelhas e cauda curva de volta) + 5 tiras de golpes novos
- Gerado numa conversa NOVA do ChatGPT com a guarda aprovada anexada (https://chatgpt.com/c/6b137698-38c4-83ea-98b8-7c2d1f9d7a3c).
  Truque para anexar sem CSP/transcrição: pegar o blob do anexo da conversa antiga, guardar em localStorage do chatgpt.com e montar o
  File num chat novo via DataTransfer.
- No jogo: as 10 tiras do Manto v4 (v3 em `_antigo/k1_chakra_v3/`) + k1_garra_chao, k1_varredura_cauda, k1_investida,
  k1_investida_deslize, k1_ascensao e o efeito `fx:garra_subterranea` (8q 112x128, ancora base). Fúria: ordem [0,1,2,3,4,6,7,8], acertos 6/15/24.
  Tempos e alcances mandados à Frente 4. Console limpo. GIFs: `efeitos personagens/manto/09` (jogo) e `10` (golpes novos).
- Régua: `--altura-corpo 54` nas folhas que começam na guarda; nas outras, `--escala` conferida no olho contra a guarda.

### 2026-12-05 — Piloto do método híbrido no k1_ataque1 (pedido do usuário: "GPT = beleza e VFX, PixelLab = fluidez")
- Poses-chave sem efeito no ChatGPT (`efeitos personagens/manto/21b. ataque1_poses_sem_efeito.png`: guarda, puxa, contato).
- Corpo no PixelLab: `animate_image` entre as poses (guarda→puxa, puxa→contato, contato→guarda; 4 quadros cada, 2 gerações por trecho).
  Lição: no texto do movimento, falar SÓ do corpo. "claw strike"/"tail whipping" fizeram o PixelLab inventar redemoinhos e arcos chapados.
  Custo do piloto: 10 gerações (com 1 trecho refeito em 2 variações).
- Efeito separado do ChatGPT: `fx:garra_kyuubi_corte` (6q 64x64, fps 20, centro). Pedido à Frente 4: desenhar no tique 8, a 62 px à frente e 48 px acima do chão.
- Instalado: k1_ataque1 com 12 quadros de 192x128 (v4 em `_antigo/k1_chakra_v4/`). Roda no jogo, console limpo.
  Comparação: `efeitos personagens/manto/11. piloto_ataque1_v4_x_pixellab.gif`.
- Régua: nesta folha a ponta da cauda fica acima do cabelo e a `--altura-corpo` errou; usar `--escala` conferida contra a guarda.

### 2026-12-05 — Manto inteiro no método híbrido (usuário: "1- sim", lote de 100–130 gerações aprovado)
- Todas as tiras de corpo do Manto refeitas: poses-chave do ChatGPT (`efeitos personagens/manto/hibrido/K20..K37`) → `animate_image`
  do PixelLab entre as poses (4 quadros por trecho, texto só de movimento) → quadros ruins descartados (cauda gigante, caudas a mais,
  riscos brancos, anéis) em vez de refazer. Ferramenta: `tools/personagens/hibrido.py` (poses, baixar, montar `--assentar --limpar`, colar, painel).
- No jogo (v4 em `_antigo/k1_chakra_v4/`): andar, ataque1/2/3, corrida_ataque, aereo, furia_raposa, garra_chakra, rugido, garra_chao,
  varredura_cauda, investida (+deslize), ascensao. Tiques de contato e totais iguais aos golpes da Frente 4 (furia 42, garra 36, rugido 42,
  garra_chao 40, varredura 32, investida 56 com a cabeçada na posição 7 da lista, deslize 50, ascensao 47; ascensão assentada: a altura vem do `sobe`).
- Efeitos do ChatGPT colados na tira (presos ao corpo): `fx:manto_garra_gigante` na estocada final da Fúria (tira 448 px),
  `fx:manto_braco_chakra` no Braço da Raposa (tira 448 px), `fx:manto_rastro_cometa` atrás do corpo na corrida_ataque e no galope da investida.
- Efeitos de contato importados para a Frente 4 desenhar (`fxNoInicio`): `fx:manto_corte_crescente` (ataque2), `fx:manto_corte_x` (ataque3),
  `fx:manto_impacto_chao` (aéreo, ao pousar, âncora base), `fx:manto_anel_choque` (rugido). Faltam F32/F34/F35/F37 (agente ainda gerando).
- Gasto: ~106 gerações no lote. GIF no jogo: `efeitos personagens/manto/13. manto_hibrido_no_jogo.gif`.
- Efeitos restantes importados: `fx:manto_soco_chao` (ponto de impacto fixo no centro), `fx:manto_estouro_cabecada`, `fx:manto_arco_subida`,
  `fx:manto_explosao_chao`; anel rasteiro (F34) colado na varredura (metade de trás atrás do corpo, metade da frente na frente).
  Lista de efeitos de contato com tique e posição mandada à Frente 4.
- Revisão rodada 1 (personagens-revisor + juiz-final, ambos REPROVADO). Corrigido: lixo de texto acima da cabeça na garra_chakra,
  quadro de rosto frontal na Fúria, queda de cabeça para baixo da Ascensão (agora sobe no uppercut e cai encolhido), fim do Braço com
  tronco virado, braços sumindo na volta da investida, ciscos soltos (ataque1, aereo, varredura).
  O juiz apontou o "tranco" ao voltar à guarda: k1_parado, k1_correr, k1_pulo, k1_defesa e k1_dano eram da v3 (outro estilo).
  Refeitos no estilo novo: folha K41b do ChatGPT com a guarda nova anexada (a K41 sem anexo saiu fora do modelo e foi recusada:
  `manto/hibrido/K41_basicos_recusada.png`), idle no PixelLab (guarda→guarda, 8 quadros), corrida 8 quadros. Antigos em `_antigo/k1_chakra_v4/`.
  Ainda no estilo antigo (menos vistos): caido, levantando, ko, vitoria, *_frente, parado_ferido, rasengan, rasengan_correr.
- Naruto normal: `arremessar_clone` (folha K40 do ChatGPT com a referência do Naruto anexada + PixelLab; 9 quadros de 256, 30 tiques,
  soltura no tique 16) e `fx:oiroke` (F42: fumaça branca e rosa com corações, sem figura; 6q 96x96 base). Pedido à Frente 4: trocar
  `fuuma` por `arremessar_clone`.
- Gasto total do lote do Manto: ~115 gerações (+8 do arremesso de clone).

### 2026-12-05 — Rendan final + juiz-final rodada 2 do Manto (Frente 1)
- Naruto normal `rendan_final` (folha 192x160, 11 quadros, 44 tiques, impacto do calcanhar no chão no tique 26): subida = quadros 0–3 do
  `especial`; ápice com a perna erguida e perna à frente = folha K43 do ChatGPT (`efeitos personagens/naruto_normal/K43_rendan_final.png`);
  descida = PixelLab animate_image da pose 2 ao pouso (4 gerações no total, 2 delas descartadas); pouso em base baixa segurado 10 tiques e
  volta pela guarda agachada do especial. Captura no jogo: `efeitos personagens/naruto_normal/captura_rendan_final.png`.
- Juiz-final rodada 2 (última pela política): REPROVADO; notas 6–9 (parado 9/8/8/8/8; ascensao a mais baixa, 6/7/6/6/6). Corrigido já: lixo
  acima da cabeça no quadro 11 de k1_garra_chakra. Os quadros 6 e 7 da tira k1_investida são iguais, mas a anim usa só o 6.
  Pendências do juiz (pedem nova geração): k1_ataque1 q3/q6, k1_ascensao (subida com 1 pose só, rosto do q3), braços da cabeçada da
  investida, salto de 30 px em garra_chakra q7→q8, rostos/cabelo lisos em rugido e garra_chao, bolsa da coxa marrom em vez de azul,
  k1_dano sem orelhas.

### Fila: Sasuke (Frente 4, Lote 12, docs/SPEC_sasuke_moveset.md, 2026-12-05) — sem prioridade ainda
Nomes que o código já usa (tudo provisório até haver tira). Ao entregar, passar os tiques de contato como no Naruto.
- Corpo: básicas + shishi_rendan, katon, hosenka, shuriken_salto, fios, investida_relampago, ryuka, chidori_carga, chidori_correr, chidori,
  contra_sharingan.
- Efeitos: fx:hosenka (bola de fogo pequena), fx:fio, fx:ryuka (linha de fogo), fx:chidori (mão), fx:chidori_impacto, fx:sharingan_contra.
- Aura violeta do Selo 1 em código por enquanto; Selo 2 (asas) fica para o Lote 13.

### 2026-12-05 — Transformação e destransformação do Manto (Frente 1, tudo pelo ChatGPT, 0 gerações do PixelLab)
- Pedido do usuário: animações de transformar/destransformar pelo ChatGPT com VFX bonitos. Conversa do Manto v4; a guarda tem de ir anexada
  como PNG RGB (canvas), porque PNG de paleta passou a dar `image_parse_error`.
- `k1_transformar` (192x128, 6 quadros, 52 tiques [4,6,10,18,8,6]): guarda normal do jogo → mãos na barriga → chakra fervendo → rugido com
  orelhas e cauda → de quatro → `k1_parado` q0 (passagem sem emenda). Folha K44 (`efeitos personagens/manto/transformacao/`).
- `k1_destransformar` (192x128, 5 quadros, 46 tiques [6,10,10,14,6]): `k1_parado` q0 → cauda se desfazendo → em pé curvado → ofegante →
  guarda normal do jogo. Folha K45.
- `fx:manto_ativar` (F44, 8q 144x150, base, 12 fps): erupção de chakra com cabeça de raposa no pico, centro aberto para o corpo.
  `fx:manto_fim` (F45, 6q 100x116, base, 10 fps): contorno com orelhas que se desfaz em fiapos e brasas. O Lutador.js já toca os dois.
- Capturas no jogo: `captura_transformar.png`, `captura_destransformar.png` (mesma pasta).
- Refeito no mesmo dia com PixelLab (pedido do usuário: "muitas inconsistências e quadros abruptos"): animate_image entre os sprites do
  jogo e as poses do ChatGPT (13 gerações). `k1_transformar` agora tem 11 quadros (52 tiques, mesmo total) e `k1_destransformar` 9 quadros
  (46 tiques). Descartados os quadros com fogo solto, cauda flutuando, braços para o alto e o de frente. As tiras antigas, só do ChatGPT,
  estão em `assets/characters/naruto/_antigo/transformacao_gpt/`.
- Destransformação: a cauda e as orelhas agora caem e afinam em 2 quadros antes de sumir (PixelLab, 2 gerações; 10 quadros, 46 tiques).

### 2026-12-05 — Carregar chakra refeito (Frente 1; ChatGPT K46 + PixelLab 9 gerações + aura F46)
- Naruto normal (folhas novas de 192x128; as de 160 antigas em `_antigo/carregar_v1/`):
  - `carregar` 5q [2,3,3,3,4] da guarda ao selo de mãos;
  - `carregar_laco` 6q em laço (9 fps): cabelo, bandana e barra da jaqueta sobem com o vento do chakra;
  - `carregar_sai` e `carregar_laco_sai` 6q [3,4,8,3,2,2]: rompe o selo, grita e volta à guarda.
  Os quadros 3 e 4 da folha K46 (de frente) não foram usados.
- Manto: `k1_carregar` [0–3], `k1_carregar_laco` [2,3,4,3] (6 fps) e `k1_carregar_sai` [5–9], todos sobre a folha `k1_rugido`. Antes não havia
  `k1_carregar` e, ao carregar transformado, o corpo voltava a ser o do Naruto normal.
- Efeitos: `fx:carga_aura` (F46, 8q 120x130, base, laço, 12 fps): chamas azuis em volta do corpo com redemoinho nos pés.
  `fx:carga_aura_kyuubi`: a mesma folha recolorida na rampa vermelha do Manto.
- Pedido à Frente 4: trocar para `carregar_laco` ao fim de `carregar`, desenhar a aura atrás do corpo e avaliar tirar o anel azul antigo,
  que cobre o rosto.
- Captura: `efeitos personagens/naruto_normal/carregar/captura_carregar.png` (e `captura_k1_carregar.png`).
- Revisão pedida pelo usuário ("4 quadros é o suficiente; VFX só no chão, nada extravagante"):
  - Corpo: `carregar` agora é uma folha de 4 quadros (192x128): entrada [0,1], laço [1,2,3,2] a 7 fps, saída [0]. Mesmos nomes de anim.
    A versão de 3 folhas está em `_antigo/carregar_v2/`.
  - Manto: `k1_carregar` [1,3], laço [3,4,2,4] e saída [1], sobre a folha k1_rugido.
  - Efeito: só o redemoinho no chão, `fx:chakra_pes` (azul) e `fx:chakra_pes_kyuubi` (vermelho, recolorido). `fx:carga_aura` e
    `fx:carga_aura_kyuubi` ficam guardadas, mas sem uso; a Frente 4 foi avisada para tirá-las.

### 2026-12-05 — Pendências do Manto (Frente 1)
- Bug corrigido: em 33 estados sem tira `k1_` (agarrado, tonto, defesa_quebrada, recuperar, itens, armas, pulo_parede, defesa_ar…) o Manto
  mostrava o corpo do Naruto normal. Agora são cópias da tira k1 mais próxima, marcadas com `_substituto`. No Manto só ficam sem tira os golpes
  que ele troca pelos dele (especial, henge, arremessar_clone, rendan_final) e as anims do clone (gancho, rasengan_ajuda).
- Queda nova do Manto, folha `k1_queda` (18q de 192): k1_caido 5q, k1_levantando 6q, k1_caido_frente 6q (de bruços de verdade),
  k1_levantando_frente 4q, k1_ko, k1_ko_frente e k1_arremessado. PixelLab, 10 gerações. A tira antiga de 3+3 quadros está em
  `_antigo/k1_queda_gpt/`. Captura: `efeitos personagens/manto/queda/captura_k1_queda.png`.

### Fila: inimigos comuns da Floresta da Morte (referências da Frente 2, 2026-12-05) — aguardando OK do usuário
- **v3 (2026-12-05, Frente 2):** 16 referências novas do Gemini em `efeitos personagens/gemini_floresta_da_morte/fm_ref_*.png` (7 comuns de Chuva/Grama/Som, 5 animais, 3 elites + serpente colossal), em validação pelo usuário. Não animar antes da aprovação; a Frente 2 avisa quais ficaram.
- **ATENÇÃO (2026-12-05, Frente 2):** as 5 `fm_ref_*` abaixo foram RECUSADAS pelo usuário (uniformes inventados) e movidas para `efeitos personagens/_antigo/fm_ref_v1_inventadas/`. Não usar. A Frente 2 gera a v2 fiel ao anime (plano em `docs/refs_inimigos_floresta_da_morte.md`); não animar nenhum comum da Floresta antes disso.
- Prontas em `efeitos personagens/`: fm_ref_chuva_combatente, fm_ref_chuva_artilheiro, fm_ref_chuva_ilusionista, fm_ref_grama_emboscador,
  fm_ref_grama_armadilheiro, cada uma com `*_perfil.png` (perfil para a direita, fundo magenta). Faltam as 2 do Som (combatente e artilheiro),
  porque o ChatGPT atingiu o limite de imagens.
- Corrigir ao converter: o protetor de testa saiu com um "W" genérico. O certo é Chuva = linhas inclinadas de gota, Grama = lâmina de
  capim, Som = nota musical. Detalhes em docs/refs_inimigos_floresta_da_morte.md.

### 2026-12-05 — Naruto/Manto: correções da rodada 1 dos juízes
- `tools/personagens/paleta_limpa.py` (novo): devolve à paleta limpa da tira os quadros reamostrados do GPT (1000+ cores). Aplicado em k1_parado, rendan_final, arremessar_clone, carregar, k1_transformar, k1_destransformar, k1_queda (backup em `_antigo/antes_paleta/`).
- k1_destransformar q3–q5 reduzidos de 92–96 px para 86 px (mesma paleta). Backup das tiras em `_antigo/antes_correcoes_r3/`.
- carregar q2 refeito (tronco +1 px, cabeça +2 px) para o laço [1,2,3,2] respirar.
- arremessar_clone: +2 quadros de recuperação (9,10; PixelLab animate_image entre q6 e q7, fumaça inventada removida); ordem [0..6,9,10,7,8], duração total igual (~350 ms).
- k1_queda: +quadro 18 (sentando, PixelLab) no lugar do q7 borrado; k1_levantando = [4,5,6,18,8,9].
- Transição da destransformação q8→q9 pelo PixelLab saiu de frente e grande: descartada.
- Gasto PixelLab: 6 gerações. Pendente: calcanhar descendo no rendan, cauda achatada em k1_caido_frente q13–15, orelhas sumindo na queda q0–q6.
- **Rodada 2 dos juízes (final, 2026-12-05), menor nota de cada entrega (A/B):** rendan 6 · clone 6 · transformar 7 · destransformar 7 · carregar laço 7 · k1_levantando 5 · k1_caido_frente 7. REPROVADO (meta 8).
  Obs.: as queixas de "quadro de 1 tique" (rendan q7–9, clone q3–5) vieram de eu ter passado aos juízes o `segurar` em ms como duração; a duração real é um tique a mais (17 → 33 ms). Não é defeito.
  Pendências reais: k1_queda q0–8 desenhados a ~75–80% da escala do Manto (e sem orelhas), tranco sentado→de quatro; rendan calcanhar pouco legível e contorno mole q5–10; rostos embolados em k1_transformar q10 e k1_destransformar q5–6, manchas em k1_destransformar q7; cauda em cunha em k1_caido_frente; carregar q3 destoa (barra e olho).

### 2026-12-05 — Rasengan do Manto: tamanho constante no golpe inteiro (pedido do usuário)
- `k1_rasengan_correr` estava ~20% menor e `k1_rasengan` ~12% menor que a guarda do Manto (medido por sobreposição de contorno com `k1_parado`).
  Ampliados 1,2× e 1,12× a partir da linha do pé (y=124), reduzidos de volta à paleta da própria tira. Antigos em `_antigo/k1_rasengan_correr_antes_escala.png`
  e `_antigo/k1_rasengan_antes_escala.png`. Pontos da esfera em `data/golpes/naruto.json` (corrida e brilho) escalados igual; Frente 4 avisada.
- Testado no jogo: preparar → correr → soltar → guarda no mesmo tamanho, esfera na mão, console limpo.
- **Medição de escala de todas as 26 tiras do Manto (2026-12-05, pedido do usuário):** contorno do corpo contra `k1_parado` q0 nos quadros de guarda
  (todas as tiras começam e terminam em 0,95–1,07) e cabeça casada com a da guarda em várias escalas (ruído ±8%; cabeça virada dá falso baixo,
  conferido a olho). Fora do tamanho e corrigidos: `k1_vitoria` (4 quadros, ×1,18) e `k1_queda` q1–q8 e q18 (×1,22) e q0 (×1,15).
  Antigos em `_antigo/k1_vitoria_antes_escala.png` e `_antigo/k1_queda_antes_escala.png`. Os demais quadros "baixos" eram cabeça inclinada (rugido, fúria, ataques).
  Ferramenta: `tools/personagens/escalar_quadros.py` (escala a partir da linha do pé, volta à paleta da tira).

### Fila: Sakura (nomes que a Frente 4 já usa no código, 2026-12-05; spec em docs/SPEC_sakura_moveset.md)
- Animações de corpo além das básicas: shannaro, kunais_leque, combo_determinacao, chute_ascendente, armadilha, investida_precisao, ilusao_petalas, kai.
- Folhas de efeito (ChatGPT): fx:inner_sakura (silhueta atrás dela no SHANNARŌ!, só visual), fx:tag_explosiva, fx:petalas, fx:kai.
- Frente 4 conferiu os pontos novos do Rasengan do Manto no JSON.

### 2026-12-05 — Gamabunta (secreto) com arte própria, PixelLab a partir da referência do usuário
- Usuário: "o sapo do secreto deve ser o Gamabunta, diferente do sapo do jutsu normal que é o Gamakichi"; mandou referência (cachimbo, colete escuro,
  faca dosu, cicatriz) → `assets/characters/gamabunta/_referencia/ref_usuario.png`. Pediu: dobro do tamanho do Gamakichi e animação de bater com a espada.
- Fluxo: referência espelhada (olhando para a direita, sem marca d'água, fundo magenta) → `image_to_pixelart` faithful 256×256 → contorno escuro por
  script (`_referencia/base256.png`) → poses-chave com `edit_image_pixen` (faca erguida, faca descendo) → `animate_image` entre elas.
- Tiras 256×256 (corpo ~168 px; no jogo escala ~1,44 = 242 px ≈ 2× o sapo de 121 px), pé em y=249 (`origemY` 0.9727):
  `parado` (respiração por script, 3 quadros), `chegada` (rugido de boca aberta, 5), `corte` (guarda → ergue → alto → golpe → segura → volta, 8; impacto no q4).
  `data/characters/gamabunta.json` + `gamabunta` em `data/inimigos.json`. Sem jato e salto próprios (jato pode usar a boca aberta da `chegada`).
- Gasto PixelLab: ~31 gerações (2 prévias, base, 1 golpe descartado que virou de frente, 4 poses-chave, 3 transições, parado que virou a chegada).
- Pendente: Frente 4 trocar `sapo:*` por `gamabunta:*` na invocação autônoma (aplicarSegurar com Dados.personagem(s,'gamabunta')).
- Gamakichi (jutsu): prévia = sapo atual recolorido de laranja (0 gerações), aguardando OK do usuário; faltam as marcas roxas em volta dos olhos.

### Floresta da Morte — 6 criaturas aprovadas pelo usuário (aviso da Frente 2, 2026-12-05)
- Referências em `efeitos personagens/aprovadas_floresta_da_morte/` (1408×768, magenta, perfil para a direita): serpente_gigante (vida 220),
  centopeia_gigante (140), sanguessuga sem patas (40), tigre_selvagem (180), aranha_gigante (120), serpente_colossal (500, elite).
  Comportamentos em `docs/refs_inimigos_floresta_da_morte.md`.
- NÃO animar ninjas de Chuva/Grama/Som nem as elites ninjas: o usuário vai fazer essas referências e mandar.
- Converter em sprites só depois do OK do usuário aqui, com a estimativa de gerações (lote grande).

### Fila: Iruka (nomes que a Frente 4 já usa, 2026-12-05; spec docs/SPEC_iruka_moveset.md §1)
- Tiras de corpo em assets/characters/iruka/: determinacao, substituicao (postura), contra_substituicao, combo_chunin, chuva_shurikens,
  kunais_sequencia, investida_kunai, contencao, barreira. Ao entregar cada tira, mandar à Frente 4 os quadros de contato.
- Efeitos (ChatGPT): fx:selo_contencao (selo/kanji no chão, âncora base), fx:barreira (cúpula translúcida, raio 70 px, pode ser laço),
  fx:kunai_explosiva (também do Selo 2 do Sasuke). fx:tronco já existe.
- Gamabunta (retorno da Frente 4): a faixa branca de 3–5 s era artefato do teste com game.step em rajada (no jogo some em 0,2 s). A altura agora é
  limitada pela fase para a cabeça ficar abaixo do HUD: no campo_treinamento ele fica com 186 px, abaixo dos 242 px (2× o Gamakichi) pedidos pelo usuário.
- **Gamabunta ligado no jogo pela Frente 4 (2026-12-05):** 242 px (2× o Gamakichi; pés descem na faixa do chão para a cabeça ficar abaixo do HUD),
  entra rugindo, corte com dano no quadro da faca descendo (~500 ms), jato saindo da boca aberta, salto com o corpo parado. Conferido por mim no
  campo_treinamento (secreto ativa, derruba os 3 bonecos). Única ressalva: a faca erguida (corte q2–q4) passa por cima do HUD por ~0,2 s.
- **Padrão de estilo dos ninjas comuns (aviso da Frente 2, 2026-12-05):** o usuário desenhou 2 ninjas comuns já em pixel art (perfil para a
  direita, fundo magenta, 848×1264): `efeitos personagens/referencias_do_usuario_floresta_da_morte/ninja_a_pixelart.png` e `ninja_b_pixelart.png`.
  **Confirmado pelo usuário: são da CHUVA**, renomeados para `chuva_ninja_a_pixelart.png` e `chuva_ninja_b_pixelart.png` (mesma pasta).
  Ainda não são finais: esperar o usuário dizer o papel de cada um (combatente, ilusionista...) e mandar os da Grama, do Som e as elites.
  Usar como padrão de traço, tamanho e paleta para os comuns de Chuva/Grama/Som **quando o usuário aprovar. Não animar ainda.**
- **Criaturas da Floresta da Morte em PIXEL ART (aviso da Frente 2, 2026-12-05):** o usuário aprovou as 6 criaturas redesenhadas na direção
  de arte do jogo (estilo do ninja ilusionista da Chuva). Elas substituem as de `aprovadas_floresta_da_morte/` como referência de sprite.
  Prévias (567×845) em `efeitos personagens/pixelart_criaturas_floresta_da_morte/previa_*.jpg`. Os originais em resolução cheia vão chegar
  como `px_<criatura>.png` na mesma pasta. Vidas: serpente_gigante 220, centopeia_gigante 140, sanguessuga 40, tigre_selvagem 180,
  aranha_gigante 120, serpente_colossal 500. Animar no PixelLab (~140 gerações) **só com o OK do usuário nesta frente**.
- **Dosu (2026-12-05):** ficha provisória `data/characters/dosu.json` (herda genin) e entrada no roster (ryo 1400, provisório). A Frente 4
  fechou o moveset (Lote 16, `docs/SPEC_dosu_moveset.md` §6), funcionando sem arte. Fila de arte, que começa só com a referência aprovada pelo usuário:
  corpo `ressonancia, kyomeisen, combo_ressonancia (5 golpes), impacto_ascendente, vibracao_subterranea, investida_sonora, onda_frequencia,
  ruptura_auditiva, rm_carga, rm_pulso, rm_final`; efeitos `fx:onda_som, fx:onda_solo, fx:kyomeisen, fx:surdez` (carga usa fx:chakra_pes).
- **6 criaturas da Floresta da Morte ANIMADAS e ligadas (2026-12-05, OK do usuário; 85 gerações):** sanguessuga (40), serpente_gigante (220),
  centopeia_gigante (140), tigre_selvagem (180), aranha_gigante (120), serpente_colossal (500). Base = prévia em pixel art aprovada reduzida
  por código (`efeitos personagens/criaturas_sprites/base.py`; o tigre ganhou pose em pé com edit_image_pixen, a referência era um salto), animada
  com `animate_image` e limpa por paleta da base (`limpar.py`: some brilho/risco solto). Tiras em `assets/characters/<id>/`: parado, andar
  (sanguessuga e colossal usam o balanço do parado), ataque1 (bote/garrada), dano (tigre só os quadros sem estouro branco; aranha = tranco
  sintético da guarda), ko (queda; caido = ko, levantando = ko ao contrário). Fichas `data/characters/<id>.json` (herdam inimigo_comum,
  `"fauna": true`, ataque1 + ataque2 que derruba, golpe ativo no quadro do bote ~0,3 s) e entradas em `data/inimigos.json`.
  Testado no campo_treinamento: carregam as 7 animações cada, IA anda e ataca e acerta o Naruto, sem erro no console. Comportamentos próprios
  (sanguessuga drenar, aranha teia, colossal varredura) ficam para a Frente 4; posições nas ondas da Floresta, para a Frente 2.
  Trabalho: `efeitos personagens/criaturas_sprites/` (gerado/, _teste/, criaturas_floresta.gif).
- **Zaku (2026-12-05):** ficha provisória `data/characters/zaku.json` (herda genin) e entrada no roster (ryo 1400, provisório), a pedido da
  Frente 4 (Lote 17). Arte só depois da lista em `docs/SPEC_zaku_moveset.md` e da referência aprovada pelo usuário.
  A Frente 4 fechou o Zaku (Lote 17, 86/86, `docs/SPEC_zaku_moveset.md` §6), funcionando sem arte. Fila de arte, que começa só com a referência aprovada:
  corpo `explosao_pressao, zankuha, combo_pressao (2 socos, joelho, 2 rajadas), propulsao_ascendente, rajada_rasteira, impulso_ar,
  impulso_rajada, bombardeio_aereo, zankukyokuha, pa_corrente, pa_final`; efeitos `fx:ar_onda, fx:ar_corrente (laço), fx:ar_impacto`.

### Ninjas da Floresta em pixel art feitos pelo usuário (aviso da Frente 2, 2026-12-05) — aguardando OK do usuário para animar
- Pasta `efeitos personagens/referencias_do_usuario_floresta_da_morte/` (848×1264, fundo magenta, perfil para a direita). Papéis definidos pela
  Frente 2 (tabela em `docs/refs_inimigos_floresta_da_morte.md`): chuva_ninja_a = Chuva ilusionista (90), chuva_artilheiro = Chuva artilheiro
  senbon (80), som_combatente (era chuva_ninja_b) = Som combatente (130), som_artilheiro = Som artilheiro (100), grama_elite = Grama elite (280),
  grama_armadilheiro = Grama armadilheiro (85).
- **Conflito a confirmar com o usuário:** som_combatente e som_artilheiro vestem o uniforme da **Chuva** (macacão bege com cadarço em X,
  respirador, protetor de 3 frestas), igual ao ilusionista; e o usuário já tinha confirmado o `chuva_ninja_b` como Chuva. A Frente 2 o
  passou para Som por conta própria.
- Sem referência ainda: Chuva combatente, Grama emboscador, elites da Chuva e do Som. Não animar.
- Custo estimado (13 tiras como os comuns atuais, quadro 128×128): ~25 gerações por ninja, **~150 no total para os 6**.
- **Kin Tsuchi (pedido da Frente 4, Lote 18, 2026-12-05):** ficha mínima `data/characters/kin.json` (herda genin, cor provisória #6a5a7a) e
  entrada no roster depois do Zaku, 1400 Ryō provisório (preço a revisar pela Frente 3). Golpes em `data/golpes/kin.json` (Frente 4).
  Arte só depois de uma referência aprovada pelo usuário; a lista de arte vem com a spec.
- **Kin — fila de arte (Frente 4, `docs/SPEC_kin_moveset.md` §6, 2026-12-05):** funciona sem arte (provisório no jogo).
  - corpo: ilusao_sinos (U), senbons_leque (L), danca_agulhas (FJ), chuva_senbons (CJ, no ar, para baixo), armadilha_fios (BJ, agachada),
    deslocamento_silencioso + ds_senbons (FK), senbons_sonoros (CK), prisao_sonora (BK), si_invocar e si_pulso (secreto Sinfonia da Ilusão)
  - fx: fx:senbon, fx:sino (cravado no chão, em laço), fx:fio (rente ao chão), fx:anel_agulhas, fx:pulso_sino (onda curta)
  - imagens ilusórias = sprite da própria Kin translúcido (sem arte própria). Aguarda referência aprovada pelo usuário.
- **Mais 4 referências do usuário em pixel art (aviso da Frente 2, 2026-12-05)**, em `efeitos personagens/referencias_do_usuario_floresta_da_morte/`:
  `orochimaru_disfarce_pixelart` (Orochimaru disfarçado de Grama/Shiore: kasa, cabelo preto longo, túnica clara com obi roxo; vida 2500),
  `dosu_pixelart` (bandagens, poncho cinza-lavanda, capa de palha, amplificador no braço direito; 850), `zaku_pixelart` (camisa bege com 死,
  cachecol, furo na palma; 700), `kin_pixelart` (colete verde, cabelo preto longo com laço, senbons com guizo na mão erguida; 550).
  Conferi as 4: batem com o anime e com o estilo dos outros. Essas destravam a arte de Dosu, Zaku e Kin (filas acima), **mas o gasto
  espera o OK do usuário**: jogáveis completos ≈ 16 base + ~11 golpes ≈ 27 tiras ≈ 55 gerações cada (~165 os três); Orochimaru disfarce
  (chefe) ~30–40.
- Ainda sem referência: Orochimaru revelado, Oboro/Kagari/Mubi, elites da Chuva e do Som, Chuva combatente, Grama emboscador.
- **6 ninjas da Floresta ANIMADOS e ligados (2026-12-05, OK do usuário "Floresta primeiro"; ~144 gerações):** chuva_ilusionista (90),
  chuva_artilheiro (80), som_combatente (130), som_artilheiro (100), grama_elite (280), grama_armadilheiro (85). Ids e papéis da Frente 2;
  **a vila dos dois "Som" com uniforme da Chuva segue sem confirmação do usuário** (trocar é só renomear id/nome).
  - Método (`efeitos personagens/floresta_ninjas_sprites/`): referência do usuário espelhada (as imagens olham para a ESQUERDA) e reduzida
    a ~100 px (`base.py`); esqueletos JÁ CORRIGIDOS do Ninja Renegado (andar, ataque1 kunai, ataque2 chute, jutsu arremesso, caído,
    levantando; `animate_with_skeleton_v3`, 3 ger.) + texto pixminimax (parado, dano, defesa, pulo, pouso; jutsu do ilusionista = selos; 1 ger.).
    Montagem: `montar.py` (escolha de quadros em `ajustes.json`; dano com limpeza de vermelho), mapas em `tools/personagens/mapa_<id>.json`.
  - Fichas `data/characters/<id>.json` (herda inimigo_comum; jutsu à distância: onda / 3 senbon / kunai / 2 kunai / fuuma / 2 shuriken) e
    entradas em `data/inimigos.json`. Teste no campo de treino: os 6 tocam parado, andar, golpes, jutsu, dano, caído e levantando, sem erro;
    captura `_teste_jogo.png` (escala igual à do Naruto).
  - Defeitos conhecidos (não passaram por juízes): pulo fraco (3 poses parecidas), jutsu do ilusionista quase parado até o último quadro,
    resto de risco no 1º quadro do dano do artilheiro/elite/armadilheiro, jutsu do som_combatente começa de frente.
  - Pendente: comportamentos próprios (clones do ilusionista, armadilhas, elite) → Frente 4; posições nas ondas da Floresta → Frente 2.
- **Vila confirmada pelo usuário (2026-12-05): os dois "Som" são da CHUVA.** Ids trocados: `som_combatente` → `chuva_combatente` (capuz escuro,
  vida 100 = Chuva combatente da PLANTA) e `som_artilheiro` → `chuva_atirador` (kunai, vida 100). Assets, fichas, mapas, `inimigos.json` e a pasta
  de trabalho renomeados (fichas antigas em `assets/characters/<novo>/_antigo/`); testado no jogo. A fase `floresta_da_morte.json` (Frente 2)
  ainda citava os ids antigos: pedido à Frente 2 para trocar. Ninjas comuns do Som continuam sem referência.
- **Orochimaru — ficha mínima (pedido da Frente 2, 2026-12-05):** `data/characters/orochimaru.json` (herda genin) + entrada em `data/inimigos.json`.
  Aparência principal = **revelado** (animações sem prefixo; `parado` = tira estilo Naruto de 10 quadros que já existia em `_referencia/`).
  **Disfarce de Shiore** = forma com prefixo `disfarce_` (`disfarce_parado`: 1 quadro da referência em pixel art do usuário, espelhada, 101 px).
  Testado: `transformar('disfarce', {prefixo:'disfarce_'})` resolve `orochimaru:disfarce_parado`; sem forma, `orochimaru:parado`.
  Nomes combinados com a Frente 4: o disfarce usa `disfarce_<anim>` (parado, andar, ataque1/2, dano, caido, levantando) + `revelar` (arranca o rosto);
  o revelado usa os nomes normais do jogo + os golpes da spec da Frente 4. Arte completa (as duas aparências) espera o OK do usuário para o gasto.
- **Orochimaru — fila de arte (Frente 4 aprovou os nomes, 2026-12-05):**
  - Revelado (`docs/SPEC_orochimaru_moveset.md` §7): base do jogo (andar, ataque1-3, pulo, aereo, defesa, dano, caido, levantando, ko, correr...)
    + corpo: erupcao_serpentes, seneijashu, combo_kusanagi, extensao_pescoco, prisao_serpentes (mão no chão), deslocamento_serpentino,
    invocacao_serpente (selo com sangue), seneitajashu, regeneracao (troca de pele), edo_tensei (selo).
    fx: fx:serpente, fx:serpentes_chao, fx:pele_velha, fx:caixao_edo, fx:raizes, fx:agua_onda; figuras de Hashirama e Tobirama (só visual).
  - Disfarce (Shiore): disfarce_parado (1 quadro provisório já existe), disfarce_andar, disfarce_ataque1, disfarce_ataque2 (chute), disfarce_jutsu
    (arremesso kunai/shuriken), disfarce_defesa, disfarce_dano, disfarce_caido, disfarce_levantando, disfarce_revelar (animSaida).
    Decisão do usuário: disfarçado só luta com kunai, shuriken, chutes e Substituição.
  - Chefe (decisão do usuário, `docs/SPEC_orochimaru_chefe.md`): revela aos 70%, serpente gigante aos 30%, foge aos 10%.
  - Estimativa: disfarce ~25 gerações (receita dos ninjas da Floresta); revelado ~60–80. **Espera o OK do usuário.**
- **Referências em pixel art do usuário: Orochimaru revelado + Sasuke (3 roupas × 3 estados), 2026-12-05.** Em
  `efeitos personagens/referencias_do_usuario_floresta_da_morte/` (1376×768, magenta, sombra roxa no chão, olhando para a DIREITA):
  `orochimaru_revelado_pixelart`, `sasuke_{classico, sem_protetor_braco, preto}_pixelart` e as mesmas com `_selo1` (marcas, olhos vermelhos,
  chama roxa) e `_selo2` (cabelo cinza, pele escura, asas de mão). Bases de jogo (sem gasto) em `efeitos personagens/sasuke_orochimaru_sprites/`
  (`base.py`; Sasuke 88 px, todas as variantes na mesma escala, selo 2 em quadro 256×160; Orochimaru 101 px). As 9 do Sasuke têm a MESMA pose:
  dá para tentar as roupas por troca de paleta das animações do clássico (grátis) antes de gerar à parte.
  Estimativa: Sasuke clássico completo ~100 ger. (base + 20 golpes da Frente 4), Selo 2 como forma ~30, Orochimaru revelado ~70 + disfarce ~25.
- **Sasuke clássico ANIMADO e ligado (2026-12-05, decisão do usuário: Frente 1 faz o Sasuke com todo o moveset no PixelLab, mesmo tamanho do Naruto; ~78 gerações).**
  - Base = referência em pixel art do usuário reduzida a 84 px (altura do Naruto), tela 224×176, chão 168 (`efeitos personagens/sasuke_orochimaru_sprites/`:
    `base.py`, `prep_sasuke.py`, `montar_sasuke.py`, `BRIEF_sasuke.md`).
  - Movimento por esqueleto dos QUADROS DO NARUTO (mesmo corpo): andar, correr, pulo, pouso, ataque1-3, corrida_ataque, aereo, defesa, dano, caido,
    levantando, carregar, shishi_rendan (molde: especial), chidori (rasengan), chidori_correr (rasengan_correr), fios (arremessar), contra_sharingan (gancho);
    mesma ordem de quadros, fps e "segurar" do Naruto. Texto (pixminimax): parado, katon, hosenka, ryuka, shuriken_salto, investida_relampago, chidori_carga,
    vitoria (fogo/raio que o gerador desenhou apagado por cor). Cópias: jutsu = katon, especial = shishi_rendan, ko = último do caído. 30 animações + retrato.
  - Teste: `testarSasuke()` 96/96 com a arte; captura `sasuke_orochimaru_sprites/sasuke/_teste_jogo.png` (mesma altura do Naruto, menor que o adulto da Chuva).
  - **Skin roupa preta** por troca de paleta aprendida das duas referências do usuário (`skin_paleta.py preto`): `assets/characters/sasuke/skins/preto/<anim>.png`
    (mesmos quadros e tamanhos das tiras do clássico). Não há sistema de skins no jogo ainda (roster só lista "roupa preta"): pedido às Frentes 3/4.
    A roupa "sem protetor de braço" NÃO sai por paleta (o branco do protetor é o mesmo do short): precisa de geração própria se o usuário quiser.
  - Selo 1: marcas na pele + olhos vermelhos não saem por paleta; fica no código (aura `selo_aura` pedida ao ChatGPT, prompt 70) até decidir.
  - **Selo 2 ANIMADO e ligado (27 gerações, pixminimax a partir da base do usuário em 84 px).** 23 tiras `s2_*` em `assets/characters/sasuke/`
    (256×192, chão 186; montadas pelo bloco SELO2 de `montar_sasuke.py`): parado, andar, correr, pulo, ataque1-3, esmagamento_asas, chama, combo_maldicao,
    chuva_kunais, prisao_asas, investida_alada, ascensao, chidori_carga, chidori_correr, chidori, voo, voo_laminas, voo_dash, voo_fogo, voo_asas,
    chidori_eclipse + cópias defesa (= voo_asas, escudo de asas), corrida_ataque (= investida_alada), aereo (= voo_laminas).
    Fogo laranja/rastro azul que o gerador desenhou: apagado por cor (o efeito de verdade é a folha violeta do GPT, prompts 71–76); quadros que o
    filtro quebrava foram tirados. Sem tira própria (usam a do clássico): dano, caido, levantando, pouso, carregar, ko.
    Teste: `transformar('selo2')` resolve `sasuke:s2_*` em todos os golpes; `testarSasuke()` 96/96; captura `efeitos personagens/_teste_selo2.png`
    (mesma altura e mesma linha do pé do Naruto). Defeitos conhecidos: ataque1 quase parado; kunais soltas no ar (chuva_kunais) somem na limpeza;
    prisao_asas e voo_asas escondem o corpo atrás das asas (de propósito).
  - **Asas de MÃO, não de pássaro (pedido do usuário, 2026-12-05):** o gerador tinha virado as asas em asas de penas em correr, investida_alada,
    chama, combo, chuva_kunais, prisão, ascensão, chidori, chidori_correr, chidori_carga, voo, voo_laminas, chidori_eclipse e ataque3. Refeitas
    (`selo2/piloto/*_v3`, 16 gerações, jobs em `selo2/piloto/jobs_v3.json`) com a descrição "each wing is a huge clawed hand with long bony fingers,
    never bird wings, never feathers"; os 2 quadros que ainda tinham pena (voo_laminas, chidori_eclipse) saíram. Captura `efeitos personagens/_teste_selo2_asas_mao.png`.
    testarSasuke 96/96, testarSasukeSelo2 96/96, testarSkins('sasuke') 21/21. Ficha com `skins.preto` (pedido da Frente 4).
  - **Reações do Selo 2 (OK do usuário "Sim, gerar", 6 gerações):** `s2_dano` (dano_v4, só os quadros sem estrela de impacto), `s2_caido`,
    `s2_levantando` (gerado do último quadro do caído até a guarda, first+last frame), `s2_pouso`, `s2_carregar` (laço) e `s2_ko` (último do caído).
    Caído/levantando com chão fixo e ajusteY -17 (as pontas das asas passam da linha do pé). Agora o Selo 2 não volta ao clássico em nenhum estado.
    Captura `efeitos personagens/_teste_selo2_reacoes_v2.png`; testarSasuke e testarSasukeSelo2 96/96; console sem erro do jogo.
  - Efeitos: prompts 66–76 em `docs/prompts_chatgpt_efeitos.md` (hosenka, fio, ryuka, sharingan_contra, selo_aura + 6 do Selo 2; violetas com fundo verde).
- **Sasuke base: 2ª rodada de juízes (2026-12-05) — REPROVADO.** Pacote em `docs/revisao_sasuke_2026-12-05/` (A = 16 básicas, B = 11 golpes; juiz_1.md Sonnet, juiz_2.md Opus).
  Nota mantida (menor): Constância 7,4 · Quadros 6,5 · Anatomia 6,8 · Beleza 6,9 · Profissionalismo 6,4 (tudo pelo pacote B). Altura, estilo e roupa aprovados.
  Passam: parado, correr, pouso, ataque3, defesa, carregar, vitoria, hosenka, chidori_carga. ALTA principais: golpe fora do tique do acerto (ataque1, ataque2, aereo,
  contra_sharingan); restos do gerador (chidori q1/q5, shuriken_salto q4, dano q4, fios q4); chidori e fios em ordem errada; shuriken_salto, investida_relampago
  e chidori_correr não leem como o golpe; investida q6 de costas; quadros embolados em andar q3, levantando q1/q4, caido q4–q7, katon q4–q6. Ficha da vitória errada.
- **Efeitos do Sasuke (66–76) gerados no Gemini e importados** (ver `docs/prompts_chatgpt_efeitos.md`). Frente 4 avisada para ligar os que ainda não têm uso.
- **Fila: Kakashi Shippuden (Lote 21, pedido da Frente 4, 2026-12-05).** Lista de arte em `docs/SPEC_kakashi_moveset.md` §7. Corpo: básicos do Shippuden + raiju_tsuiga, katon, suiryudan, raiden,
  shinju_zanshu, raiton_bunshin, ninken, raikiri_carga, raikiri_correr, raikiri, kamui, copia. Efeitos: fx:lobo_raio, dragao_agua, cabo_raio, ninken, raikiri, kamui.
  Olhos Sharingan/Mangekyō só no rosto. **Gasto depende do OK do usuário; começa depois das correções do Sasuke base.**
- **Sasuke base: correções da 2ª rodada (2026-12-05, OK do usuário "sim, corrige"; 4 gerações).** `sasuke/ajustes.json` (cópia anterior em `ajustes_antes_r2.json`):
  golpe esticado no tique do acerto em ataque1/2/3, aereo, contra_sharingan, katon e fios (o `segurar` é tempo A MAIS sobre o quadro, não a duração);
  chidori sem o quadro de raio e na ordem certa; fios começam puxando; dano sem a mão-borrão; andar, caído e levantando sem os quadros embolados;
  refeitos no pixminimax (base_tela): shuriken_salto3 (mortal para trás e arremesso), investida3 (estocada de palma), chidori_correr3 (mão baixa atrás),
  katon3 (cabeça constante; fogo filtrado). Roupa preta refeita (skin_paleta.py agora pula o s2_). Testes 96/96, 96/96, skins 21/21.
  Pacote para 3ª rodada pronto em `docs/revisao_sasuke_2026-12-05_r3/` (espera OK do usuário: regra de no máximo 2 rodadas). Não mexidos: shishi_rendan
  (MÉDIAs no q3/q7/q9), pulo (punhos), correr q5, corrida_ataque (fiapo).
- **Sasuke base: 3ª rodada de juízes (2026-12-05, OK do usuário "Sim, rodar") — REPROVADO, mas subiu ~1 ponto.** `docs/revisao_sasuke_2026-12-05_r3/juiz_1.md` (Sonnet) e `juiz_2.md` (Opus).
  Nota mantida (menor dos dois): A = Constância 8,28 · Quadros 8,41 · Anatomia 7,78 · Beleza 7,91 · Profissionalismo 7,91; B = 7,91 · 7,82 · 7,27 · 7,45 · 7,27 (r2 era 7,4/6,5/6,8/6,9/6,4).
  ALTA que restam: shishi_rendan q1 = tique do acerto numa passada sem chute (os dois juízes); shuriken_salto q7 pouso flutua ~12 px; investida_relampago q0–q3 com
  buracos transparentes nos protetores/faixas (xadrez em 1×); katon q3–q4 laranja na boca + bochecha-bola rosa nos q5–q7.
  MÉDIAs: fios desenhados no ryuka (laço nas pernas) e no fios; ryuka/hosenka/investida com quadros repetidos; short cinza-amarronzado em andar q3–q5 e chidori_correr q6–q7;
  borrões de perna/mão em andar, correr q2/q5, contra_sharingan q2–q3, caido, levantando q2–q4; vitoria de frente e parada nos q4–q7; chidori_carga perde a bolsa da coxa;
  franja rosada na borda. Abaixo de 8 em algum requisito: andar, correr, pulo, corrida_ataque, caido, levantando, vitoria, shishi_rendan, chidori_correr, fios,
  contra_sharingan, katon, hosenka, ryuka, shuriken_salto, investida_relampago, chidori_carga. Passam: parado, pouso, ataque1/2/3, aereo, defesa, dano, carregar, chidori.
- **Sasuke base: correções da 3ª rodada (2026-12-05, OK do usuário "Sim, corrigir"; 1 geração).** `sasuke/ajustes.json` (cópia anterior em `ajustes_antes_r3.json`); brutos novos limpos em `sasuke/anim/`:
  shishi_rendan sem a passada em pé (chute subindo no tique 9); shuriken_salto termina no quadro que pisa no chão (bruto 12); investida4 = arrancada sem rastro + estocada, sem o filtro
  de branco que furava os protetores; katon4 = sopro com o rosto normal (sem fogo na boca e sem a bochecha-bola) segurado; ryuka2 e fios2 sem os fios desenhados (o fio vem do fx);
  andar2 e chidori_correr4 com o short clareado e sem os quadros mais embolados; contra_sharingan [3,4,7] e levantando [1,3,6,8,9] sem os borrões; vitoria2 nova de perfil com a mão
  no quadril (pixminimax, job 0e6daa4e). Roupa preta refeita. Testes 106/106, Selo 2 98/98, skins 21/21. Tiras em `docs/revisao_sasuke_2026-12-05_r3/corrigidas_depois_r3_a|b.png`.
  Não mexidos: franja rosada da borda (contorno do gerador), bolsa da coxa no chidori_carga, correr q2/q5, caído, hosenka.
- **Sasuke: transformação do Selo 2 (2026-12-05, pedido do usuário; 2 gerações).** pixminimax 16 quadros com o 1º = clássico na tela 256×192 (deslocado +17,+12, em
  `selo2/transformar/classico_256.png`) e o último fixo = `selo2/base_tela.png` (job c22c98b3). Folhas `s2_transformar` (brutos 0,1,2,3,7,8,9,10,11,12,16; 12 fps; sem os
  quadros 4–6 com fogo laranja do gerador) e `s2_destransformar` (os mesmos ao contrário, 14 fps). Alinhadas com o `parado` clássico (±1 px). Frente 4 avisada para ligar
  `animEntrada`/`animSaida` em `transformacoes.selo2` (sugestão: quadrosEntrada 61, quadrosSaida 43).
- **Naruto: nova rodada de juízes (2026-12-05) — REPROVADO por 5 animações; médias todas ≥ 8.** `docs/revisao_naruto_2026-12-05/` (A = 19 movimento/básicos, B = 21 jutsus/agarrões/NTSD).
  Juiz 1 (Sonnet): A 8,97/8,79/8,79/8,84/8,95; B 8,83/8,76/8,17/8,64/8,67. Juiz 2 (Opus): A 8,84/8,74/8,61/8,50/8,61; B 8,38/8,45/8,31/8,17/8,10 (pacote A sozinho passaria).
  Abaixo de 8: rendan_final (q4–q9 de outro gerador: 57–74 px, paleta fora — ALTA), arremessar_clone (clone de costas, paleta fora, mancha vinho), agarrar e agarrar_golpe
  (mãos-carimbo, mão solta no q1, cinto interrompido), arremessar (não lê como arremesso, pé de trás chapado), giro_ar (poucas poses). MÉDIAs: rasengan_correr = cópia do correr;
  carregar q1 fora da paleta; ataque1/ataque2/aereo_soco viram 3/4 e voltam. Teste no jogo: testarNinja 120/120 (página limpa), testarMoveset 101/101.
- **Sasuke skins: piloto da roupa preta pelo Gemini/ChatGPT (2026-12-05).** Folha 3×2 (referência + 5 quadros) → IA → `skins/gemini/regrade.py` traz de volta à grade 1x
  (silhueta casa 0,95–1,00, deslocamento 0); só os pixels de roupa mudam, presos à paleta da `sasuke_preto_base.png`. As IAs põem faixa nos dois antebraços: o braço
  de perto (z maior no `estimate_skeleton`, o que cruza o peito) fica com a bandagem e o outro vira pele (`antebracos.py`, `BRACO_PELE=1`), como a referência do usuário.
  Gemini grátis tem limite diário de imagens; ChatGPT Plus funciona igual. PixelLab transfer_outfit testado (20 ger.): bom, mas ~10 ger./3 quadros.
- **Naruto: paleta corrigida em arremessar_clone (todos os quadros) e carregar q1 (2026-12-05, sem gasto).** Cores presas à paleta da guarda (244 cores de
  parado/andar/ataque1/ataque2/correr). Antigas em `assets/characters/naruto/_antigo/antes_juizes_2026-12-05/`. testarNinja 120/120 de novo, sem erro no console.
  Ainda faltam: clone de costas e mancha vinho no arremessar_clone q3, rendan_final q4–q9, agarrar/agarrar_golpe, arremessar, giro_ar (precisam de PixelLab).
- **Naruto: as 5 animações reprovadas refeitas (2026-12-05, 10 gerações, pixminimax a partir de quadros do jogo).** Montagem: `efeitos personagens/naruto_correcoes/compor.py`
  (brutos em `anim/`, rastro/poeira tirados com `limpar_rastro.py`, tudo preso à paleta da guarda). Antigas e `naruto.json` anterior em `assets/characters/naruto/_antigo/antes_juizes_2026-12-05/`.
  No `tools/personagens/mapa_naruto.json` as entradas antigas viraram `_antigo_agarrar|agarrar_golpe|arremessar|giro_ar` (não remontar por ele).
  - rendan_final: q0–q3 antigos + chute no ar, perna no alto, perna descendo, calcanhar no chão e agachado (jobs 1bfd3ec8, 7a2b65f4). Mesmos 11 índices e tempos.
  - agarrar: 3 poses (guarda → estica as mãos → segura). agarrar_golpe: 6 quadros, joelhada com o corpo avançando 2 px no impacto (job 762d0cc4).
  - arremessar: segura → recolhe de perfil → lança → avanço (job 1ff212fb), 4 quadros, mesma duração. giro_ar: 10 quadros a ~30° (5 gerados + os mesmos girados 180°).
  - arremessar_clone: quadros 2–6 novos (job 933caff0): o clone voa de cabeça para a frente, com rosto; duração igual (350 ms).
  - Juízes r2 (versão anterior): J1 7,2–7,6, J2 6,6–7,8, os dois REPROVARAM; as críticas foram corrigidas acima. testarNinja 120/120, console limpo. Juízes r3 em `docs/revisao_naruto_2026-12-05/r3/`.
  - Não deu para criar `.claude/skills/pixel-cutscene/SKILL.md` (sessão sem permissão na pasta `.claude`).
  - **Juízes r3 (2ª e última rodada permitida): REPROVADO.** J1 (Sonnet) 7,2/7,2/7,8/7,8/7,6/7,8; J2 (Opus) 6,4/6,6/7,8/7,8/6,6/7,0
    (rendan/clone/agarrar/joelhada/arremessar/giro). Depois disso, sem gasto: rendan sem o pouso repetido (10 quadros, mesma duração), arremessar_clone sem a cópia da
    guarda e sem o clone cortado na borda (9 quadros, 350 ms). testarNinja 120/120.
    Ainda falta (precisa de outra rota, decisão do usuário): rendan sem descida do calcanhar e cambalhota que não fecha a volta; giro_ar com metade girada 180°
    (luz de baixo, rosto borrado); arremessar com tronco virado; joelhada fraca; agarrar sem antecipação; mancha marrom no peito do clone.
    Sugestão: poses-chave pelo ChatGPT (beleza) e PixelLab só para os quadros do meio (fluidez), como na regra GPT = beleza / PixelLab = fluidez.
  - **Depois dos juízes (2 gerações):** giro_ar refeito com 12 quadros todos desenhados (sem girar 180°; job 9d7f00fc completa a volta), luz sempre de cima,
    ~30° por quadro. Nova tentativa do calcanhar do rendan (job 3141a151) pousou em pé de novo: não usada. testarNinja 120/120.
  - Skill do pixel-cutscene escrita em `tools/pixel-cutscene/SKILL_naruto_chronicles.md` (copiar para `.claude/skills/pixel-cutscene/SKILL.md`; esta sessão não grava em `.claude`).
  - **Mais 3 gerações (r4, sem juízes):** rendan_final ganhou o pisão — pousa com a perna esticada e o calcanhar bate no chão à frente (job 3ddf8858), mesmo
    instante de impacto (283 ms) e duração (550 ms). agarrar com antecipação (abaixa, recolhe as mãos, lança; job ce0e99bd). agarrar_golpe puxando o inimigo
    para baixo com o joelho mais alto (job 1035967b). testarNinja 120/120. Total do Naruto nesta leva: 15 gerações. Falta: tronco do arremessar; mancha no peito do clone.
  - Mancha marrom (bolso inventado pelo gerador) no peito do Naruto do arremessar_clone pintada de laranja (passo no fim do `compor.py`). testarNinja 120/120.
    Pendências que dependem do usuário: 3ª rodada de juízes (limite de 2 já usado), folhas de efeito do ChatGPT, copiar a skill do pixel-cutscene para `.claude`, skins do Sasuke.
  - **Juiz r4 (só o Juiz 1, Sonnet; o Juiz 2 Opus foi barrado pelo controle de permissões):** agarrar, agarrar_golpe, arremessar e arremessar_clone PASSAM
    (todas ≥ 8). Não passam: giro_ar (8/8/7/7/7: bola vira massa nos quadros 5–10) e rendan_final (7/8/6/7/7: q3–q4 antigos de frente para a câmera,
    q5–q8 deitado de costas no ar parece queda). `docs/revisao_naruto_2026-12-05/r4/juiz_1.md`.
  - **r5 (6 gerações, animate_with_skeleton_v3 com esqueletos feitos à mão):** giro_ar = esqueleto da bola girado 30° por quadro em volta do quadril
    (job 5892b69c, `efeitos personagens/naruto_correcoes/esq_giro.json`): 12 quadros desenhados, rosto visível. rendan_final = agacha, salta, bola, cambalhota
    (quadros 90/180/270 do giro novo), perna esticada acima da cabeça e corte (job 21da181f, `esq_rendan.json`), pousa chutando, calcanhar no chão, agacha
    (12 quadros, 550 ms, impacto aos 283 ms). Saíram os quadros antigos de frente para a câmera e o "deitado de costas". testarNinja 120/120.
    Lição: para giro e cambalhota, girar o ESQUELETO e deixar o v3 desenhar dá anatomia e luz certas; girar a imagem ou pedir por texto não dá.
  - **Juiz r5 (Sonnet):** giro_ar PASSA (8 em tudo). rendan_final 7,8 (perna acima da cabeça cobria o rosto; brilho branco na sola; pixel solto) ->
    corrigido sem gasto (sem o quadro da perna no alto, sola e pixel limpos; 11 quadros, 550 ms, impacto aos 283 ms). testarNinja 120/120.
    Situação do Naruto: agarrar, agarrar_golpe, arremessar, arremessar_clone e giro_ar aprovados pelo Juiz 1; rendan corrigido depois do juiz.
- **Sasuke: juiz r4 (Sonnet, 2026-12-05) e correções.** `docs/revisao_sasuke_2026-12-05_r4/juiz_1.md`: pacote A 8/8/8/8/8 (passa, provisório);
  pacote B 8/7/7/8/7. Corrigido depois (2 gerações): contorno roxo/magenta do gerador trocado pelo azul-escuro da referência em todas as tiras
  clássicas (`limpar_franja()` no fim do `montar_sasuke.py`, roda sozinho a cada montagem; `--franja` só limpa); pixels vermelhos de fogo
  (ryuka/hosenka/katon); rastro branco na investida q0; caido sem o quadro repetido; shuriken_salto com mortal para trás novo por esqueleto
  girado (job 0e9806a8, `esq_shuriken_mortal.json`, bruta `shuriken_salto5`). testarSasuke 106/106. Tiras antigas em `assets/characters/sasuke/_antigo/antes_franja_2026-12-05/`.
  Ainda abaixo de 8 pelo juiz: katon q1–q2 e contra_sharingan q0/q2 (rosto e mãos nos selos), shishi_rendan q3–q4 (manchas), levantando q0 (braço), fios q1–q2.
- **Skins do Sasuke adiadas pelo usuário (2026-12-05).** Próximo: Kakashi (Shippuden) a partir da pixel art de referência que o usuário mandou.
- **Kakashi Shippuden ANIMADO e ligado (2026-12-06, Frente 1 nova; OK do usuário "Sim, gerar tudo"; 70,2 gerações).**
  - Base = referência em pixel art do usuário (`efeitos personagens/ref_kakashi_shippuden.png`, conferida contra o anime) reduzida a 100 px (altura dos adultos),
    franja magenta trocada pelo contorno azul-escuro. Pasta de trabalho `efeitos personagens/kakashi_shippuden/` (`base_kakashi.py`, `prep_kakashi.py`,
    `montar_kakashi.py`, `ajustes.json`, `BRIEF_kakashi.md`, `gif_validacao.py`). Brutos 256×224, chão 214; tiras 192×136, chão 132 (Raiden 256).
  - Esqueleto (v3, 49 ger.): os esqueletos dos quadros do Naruto que o Sasuke já tinha (reaproveitados, 0 ger.) retargetados ao osso do adulto
    (`moveset_estilo_naruto.retargetar`): andar, correr, pulo, pouso, ataque1-3, corrida_ataque, aereo, defesa, dano (v2), caido, levantando, carregar,
    raikiri, raikiri_correr. Texto (pixminimax, 21 ger.): parado, vitoria (livro laranja), katon, suiryudan (v2), raiju_tsuiga, raiden, shinju_zanshu (v2),
    raiton_bunshin, ninken, raikiri_carga (v2), kamui, copia; quadros com efeito desenhado pelo gerador tirados em `ajustes.json`. Cópias: jutsu = katon,
    especial = raiju_tsuiga, ko = último do caído. Retrato 128 da referência. Clássico em `assets/characters/kakashi/_antigo/classico/`.
  - Teste: `testarKakashi()` 157/157, `simular(60)` sem erro, console limpo; as 31 animações resolvem no jogo. GIF `efeitos personagens/kakashi_shippuden/_validacao.gif`.
  - Defeitos conhecidos (precisam de geração, esqueleto à mão): Raiden com o braço esticado PARA TRÁS; dano q0–q2 com o rosto para a esquerda;
    raikiri_carga, kamui e copia quase iguais à guarda; raikiri_correr igual ao correr (mão não fica baixa atrás); estocada final do raikiri pouco clara.
  - Efeitos: prompts 77–82 em `docs/prompts_chatgpt_efeitos.md` (lobo_raio, dragao_agua, cabo_raio, ninken, raikiri, kamui). **Feitos em 2026-12-06** (ver abaixo).

## Combos do J próprios + retoque do Kakashi (2026-12-06, Frente 1/Kakashi; 37 gerações)
- **Pedido do usuário:** "o combo do J de todos está igual". A proposta está em [PROPOSTA_combos_J.md](PROPOSTA_combos_J.md) e foi aprovada ("Aprovo, prossiga").
  Os dados ficaram com a Frente 4, em `data/golpes/<id>.json`; ela já acertou os tempos pelos quadros de contato.
- **Arte nova** (`animate_with_skeleton_v3`): os esqueletos foram desenhados à mão por ângulos, e não pelos moldes do Naruto, que eram a causa de tudo ficar igual.
  - Ferramentas em `efeitos personagens/combos_J/`: `pose.py` (cinemática direta a partir do esqueleto da base, com `giro` do tronco), `golpes.py`, `retoque.py`, `ver_zoom.py` (bonecos de palito).
  - **Sasuke:** ataque2 rasteira, ataque3 chute alto, **ataque4** chute vertical que lança. O ataque1 (jab) fica.
  - **Kakashi:** ataque1 kunai reta, ataque2 kunai subindo, ataque3 chute lateral com o corpo deitado (empurra).
  - **Retoque do Kakashi:**
    - kamui: mão ao rosto e palma para o alvo;
    - copia: selo no queixo;
    - raikiri_carga: agachado, mão baixa atrás;
    - raiden: os dois braços À FRENTE, corrigido;
    - dano: o rosto continua para a direita, corrigido;
    - raikiri_correr: mão arrastando atrás.
- **Montagem:** `python "efeitos personagens/combos_J/montar_combos.py" [sasuke|kakashi]`.
  - O script grava `combos_J/mapa_extra_<pid>.json`, e o `montar_kakashi.py` / `montar_sasuke.py` (2 linhas novas) o mescla no mapa.
  - Brutos: `assets/characters/<pid>/_referencia/quadros/cj_*`. A escolha de quadros fica em `combos_J/ajustes_combos.json`.
  - As tiras antigas continuam reconstruíveis a partir dos brutos `ataqueN_*` / `<anim>_*`, na mesma pasta.
- **Skin "preto" do Sasuke:** ataque2, ataque3 e ataque4 foram refeitos com `skin_paleta.py`. As tiras antigas estão em `skins/preto/_antigo_combo_genin/`.
- **Testes:**
  - `testarKakashi()` 157/157, `testarSasuke()` 106/106;
  - `simular(45)` sem erro, console limpo;
  - as animações novas aparecem em `NC.game.anims` (`sasuke:ataque4` = 6 quadros, `sasuke@preto:ataque4` = 6).
- **Fraco ainda:**
  - Kakashi ataque1 parece mais estocada que corte, e a kunai é pequena: pede rastro de efeito;
  - a rasteira do Sasuke não gira;
  - o kamui tem 3 quadros quase iguais (é pose parada);
  - raikiri_carga tem pouca variação.
- **Falta:**
  - Sakura e Iruka ainda não têm tiras de ataque; os dados deles já são próprios;
  - o Naruto ficou como estava.
- Comparação: `efeitos personagens/combos_J/_combos_comparacao.png`.
- **Rodadas 2 e 3 da revisão dos combos (2026-12-06; 33 gerações):** ver [revisao_combos_2026-12-06.md](revisao_combos_2026-12-06.md). Rodada 2 dos juízes reprovou com melhora; consertos finais aplicados (reordem + Kamui/Cópia r3). Espiral do Kakashi agora vermelha (`recolorir` no `montar_soltos.py`). **Aprovado pelo usuário em 2026-12-06.** Folha: `efeitos personagens/combos_J/_final_rodada3.png`.
- **Efeitos e olhos do Kakashi (2026-12-06; pedido do usuário "Sim, fazer"; 0 gerações PixelLab, 6 imagens no ChatGPT):** `fx:lobo_raio`, `fx:dragao_agua`,
  `fx:cabo_raio`, `fx:ninken`, `fx:raikiri`, `fx:kamui` em `assets/fx/` (registrados em `data/fx/assets.json`); olhos `fx:olho_sharingan` / `fx:olho_mangekyo` (7×5) com
  posição por quadro em `kakashi.json` → `olhos.pos` (olho coberto pela bandana; `montar_kakashi.py` recalcula sozinho). Juiz: rodada 1 aprovou cabo e raikiri; rodada 2
  aprovou o resto (todas as notas ≥ 8), laudo `docs/revisao_fx_kakashi_2026-12-06.md`. Contato: `efeitos personagens/kakashi_shippuden/_fx_kakashi_contato.png`.
  **Ligado no jogo pela Frente 4 e conferido em 2026-12-06:** `testarKakashi` 219/219, `simular(60)` com 14 jutsus, console limpo.
  As 6 folhas e os 2 olhos aparecem na luta; o Sharingan fica no olho coberto. Filme quadro a quadro em `efeitos personagens/_filme_fx_kakashi.png`
  (roteiro `efeitos personagens/kakashi_shippuden/filmar_fx.js`). Obs.: a fase `missao1` não existe (usar `campo_treinamento`, `estrada_ondas`...), e um `scene.start('Stage')` à mão antes do Boot chegar a 100% quebra o Kakashi; esperar `NC.game.scene.getScene('Boot').load.progress === 1` (não é defeito do jogo, confirmado pela Frente 4).
- **Retorno do usuário (2026-12-06):** "o braço do kakashi enquanto ele corre esta muito feio"; "o efeito vfx do kamui nao tem nada a ver com o do anime";
  "o lobo de raio precisa ter animação tambem".
  - Corrida: **refeita** (3 gerações). Esqueleto `kakashi_shippuden/envio/correr_r2.py` (corrida ninja, braços para trás e para baixo), bruta `correr_r2`
    ligada por `ajustes.json`; a tira antiga em `assets/characters/kakashi/_antigo/correr_r1.png`. 219/219. Filme: `efeitos personagens/_filme_correr_kakashi.png`.
  - Corrida, 2º retorno ("o braço tem que estar assim", miniatura da pose da corrida do Raikiri): `correr` agora usa os quadros `cj_raikiri_correr_r`
    (braço de perto para trás e baixo, o de trás dobrado na frente do peito), sem gerar nada. A r2 (braços para trás) ficou em `_antigo/correr_r2.png`.
  - Corrida, 3º retorno ("o braço do kakashi tem que estar igual a essa animação" + imagem da tira **r1**). Leitura certa: a r1 é a boa; o braço feio era o
    da **corrida do Raikiri** (braço de perto na diagonal até o quadril). Feito, sem gerar nada:
    - `correr` voltou à r1 (o ajuste saiu do `ajustes.json`; a tira é idêntica a `_antigo/correr_r1.png`). A tentativa com os quadros do Raikiri ficou em `_antigo/correr_raikiri_tentativa.png`.
    - `raikiri_correr` = corpo da r1 (braço de perto reto para trás) + só a mão da frente colada dos quadros `cj_raikiri_correr_r`
      (`kakashi_shippuden/compor_raikiri_correr.py` → brutos `raikiri_correr_r3_*`). Ligado em `ajustes.json` com `"final": true`: o `montar_kakashi.py`
      agora aplica esses ajustes **depois** do `combos_J/mapa_extra_kakashi.json` (que antes sobrescrevia). A tira antiga ficou em `_antigo/raikiri_correr_r2_braco_diagonal.png`.
    - A mão ficou no mesmo lugar: o `corrida.ponto` [47,64] da Frente 4 não muda. 226/226, console limpo. Filme: `efeitos personagens/_filme_raikiri_correr_r3.png`.
  - Kamui: feito pela Frente 4 (`src/combat/KamuiDistorcao.js`, shader de torção do cenário no peito do alvo; o comum engolido gira e encolhe). 226/226, conferido em
    jogo: `efeitos personagens/_filme_kamui_2x.png`.
  - Lobo: o usuário mandou a imagem original `fx77. lobo_raio.png` dizendo "essa animação do lobo ta bem legal". O galope estava na imagem; no jogo
    ele se perdia (80×44, cada quadro recentralizado, só 5 quadros). **Reimportado sem gerar nada:** as 6 células recortadas pela mesma caixa
    (`efeitos personagens/fx77b. lobo_raio_recorte.png`) → `fx:lobo_raio` **120×56, 6 quadros**, 12 fps, laço, o lobo fixo no lugar como no original.
    Antigo em `assets/fx/_antigo/lobo_raio_v1_80x44_5q.png`. 226/226, console limpo. Filme: `efeitos personagens/_filme_lobo_raio_v2.png`.
    Frente 4 subiu o `saidaX` do Raijū para 70: a cauda agora nasce na mão, sem cobrir o peito (conferido, `_filme_lobo_saida70.png`).
    Prompt 77b (galope pose a pose) ficou em `docs/prompts_chatgpt_efeitos.md` caso precise gerar outro.
  - **Jutsus "bugados" (retorno do usuário 2026-12-06):** "sem efeitos vfx saindo, como invocação, bola de fogo. o raikiri ta com a animação zoada
    e o efeito esta deslocado. a animação de combo J + cima está muito feia ... precisa mudar o estilo do golpe".
    - **Katon / Ninken:** os efeitos saíam, mas nada na boca nem na invocação. Frente 4 ligou `fx:sopro_fogo` na boca (quadros 7–11 do katon) e a bola
      nascendo na boca; no Ninken, `fx:fumaca_grande` (escala 0,5) onde cada cão surge e o selo novo no chão.
      **`fx:selo_kuchiyose`** desenhado à mão em código (`efeitos personagens/kakashi_shippuden/desenhar_selo_kuchiyose.py`, sem gerador): 128×40, 6 q,
      12 fps, base; raios de tinta com caracteres abrindo no chão em perspectiva, halo azul, some em 2 quadros. Fonte `efeitos personagens/fx_selo_kuchiyose.png`.
    - **Raikiri r3** (`envio/poses_raikiri_r3.py`, esqueleto 11 q, 3 gerações): agachado com a mão do Raikiri à frente na cintura segura pela outra,
      depois estocada com o braço reto. `raikiri_carga` = q 0–3 (8 fps, laço); `raikiri` = q 4,5,6,8,9,10 (mesmos 6 quadros, 20 fps, segurar {4:83,5:300}).
      Ajustes com `"final": true`. Antigos: `_antigo/raikiri_r2_mao_baixa.png`, `_antigo/raikiri_carga_r2.png`. Palma por quadro (192×136):
      carga [26,47], agachado [27,47], estocada [50,63] → Frente 4 criou `brilho.pontos` (brilho segue o quadro). Conferido: brilho na mão.
    - **Raiden r2 — golpe novo** (Frente 4, `cruzamento`): Kakashi e um clone (mesma tira) correm 140 px em sentidos opostos e se cruzam; o cabo
      liga a mão de trás de cada um; quem fica no meio leva 1 acerto e cai. Anim nova (`envio/poses_raiden_r2.py`, 7 q, 3 gerações): corrida baixa com o
      braço de perto esticado para trás (o cabo) e parada; usados q 1,2,3,4,1,2,6 (q0 pernas emboladas e q5 cabelo verde ficaram de fora), 12 fps.
      Antigo `_antigo/raiden_r1_bracos_empurrando.png`. `cabo.pontos.raiden` = [[74,87],[75,80],[78,86],[79,81],[74,87],[75,80],[68,67]] (ligado pela Frente 4).
    - Filmes: `efeitos personagens/_filme_correcoes_kakashi.png` (Raiden, Ninken, Raikiri, Katon) e `_filme_raikiri_raiden_final.png`.
      Frente 4 acertou os tempos à tira (inicio 5 = q0, ativo 25 = q1–5, recuperação 5 = q6) e o caso do cabo com as mãos no mesmo pixel:
      testarKakashi **241/241**, console sem erros novos. No cruzamento o cabo some 1 quadro, escondido pelo clarão do acerto (`_filme_raiden_r2_tempos.png`).
  - **Raiden mais distante (2026-12-06, pedido do usuário "ficou muito próximo"):**
    - A Frente 4 subiu o `avanco` de 140 para 230, limitado ao espaço livre à frente do Kakashi, com mínimo de 60. O golpe ficou em 5/30/5.
    - A Frente 1 passou a tira raiden para fps 10.5 (7 quadros em 40 tiques), no `ajustes.json` e no `kakashi.json`.
    - testarKakashi deu **242/242** e o console não mostrou erros novos. Filme: `efeitos personagens/_filme_raiden_230.png`.
    - **Depois, a pedido do usuário ("Mais distante"):** a distância subiu para 300 px e o golpe ficou em 5/35/5 (45 tiques). A tira raiden passou para fps 9.33.
      testarKakashi deu **242/242**. Filme: `efeitos personagens/_filme_raiden_300.png`.
- **Suiryūdan r3 (combo J para o lado, D→Frente→A), 2026-12-06:** a v2 eram selos parados com o braço esticado no fim. O usuário escolheu refazer.
  - Poses novas desenhadas em `envio/poses_suiryudan_r3.py`, com cinemática inversa, e geradas no job 46fca9ed (3 gerações). Sequência: selos rápidos, último selo no alto, mãos no chão, enrolar, impulso para trás e chicote em avanço fundo.
  - Os 9 quadros, os 14 fps e o segurar 8 da v2 foram mantidos, para o disparo da Frente 4 continuar no quadro 8. Não foi preciso mexer em data/golpes.
  - A tira antiga está em `assets/characters/kakashi/_antigo/suiryudan_v2_selos_parado.png`.
  - testarKakashi deu **242/242**. Filme em `efeitos personagens/_filme_suiryudan_r3.png` e tira em `_tira_suiryudan_r3.png`.
- **Kamui r3 (secreto), 2026-12-06:** a v1 tinha 3 quadros com o braço esticado, parados por ~1,5 s.
  - A r2 (job 1b935d7f, braço de trás esticado ao alvo) saiu de novo como braço empurrando parado e foi descartada.
  - A r3 (job 44e7c362, `envio/poses_kamui_r3.py`, usando `envio/esqueleto_ik.py`) faz assim: a mão vai à bandana, ele agacha segurando o rosto (forçando o Mangekyō) com o punho fechado embaixo, pulsa de esforço (3-4-5-4 em laço) e fecha voltando à guarda.
  - Tira de 21 quadros a 12 fps com segurar {1: 83, 18: 150}. A mão chega ao rosto no tique 15, quando o vórtice abre, e a tira dura ~119 tiques.
  - Custo: 6 gerações (r2 + r3). testarKakashi **242/242**. Filme em `efeitos personagens/_filme_kamui_r3.png` e tira em `_tira_kamui_r3.png`. A antiga está em `_antigo/kamui_v1_3quadros_braco.png`.

### 2026-12-06 — Kakashi: Katon refeito pelo ChatGPT
- Pedido do usuário: "Refaça o Katon pelo gpt". Folha de 12 quadros gerada no ChatGPT (prompt em `docs/prompts_chatgpt_katon.md`,
  folha `efeitos personagens/81. folha_kakashi_katon_gpt.png`), cortada por `efeitos personagens/kakashi_shippuden/importar_katon_gpt.py`
  (escala da guarda do jogo, pé de trás parado, paleta do Kakashi, franja magenta limpa) -> `anim/katon_gpt_*.png`, `ajustes.katon` final.
- Movimento: guarda | 5 selos afundando | inspira inclinado para trás | avança em base larga soprando pela mão em anel | endireita.
  12 quadros a 14 fps, sopro nos índices 7–11 (tempo do golpe intacto). Tira antiga em `assets/characters/kakashi/_antigo/katon_v1_pixellab_parado.png`.
- testarKakashi 242/242. Pedido à Frente 4: fxTira sopro_fogo x 46 / y 58 e projetil.visual x 4 / y 28 (a boca ficou mais à frente e mais baixa).

### 2026-12-06 — Kakashi: bola de fogo forte + ataques em pé (Frente 1)
- Usuário: "o efeito da bola de fogo está extremamente fraco" e "remova essa animação do Kakashi deitado (investida correndo e Cima+J)".
- **Katon:** `fx:bola_fogo` nova (GPT, 6 q 144×104), `fx:sopro_fogo` nova (5 q 252×112) e `fx:explosao_fogo` nova (7 q 160×160). Antigas em `assets/fx/_antigo/`.
  Pedido à Frente 4 (golpe `jutsu`): projetil raio 40 / altura 50 / visual {x 56, y 8}; `explode` {raio 56, dano 20, fx "fx:explosao_fogo", fxY -8}
  e suporte a `explode.fx` no `Projetil.explodir` (hoje fixo em `fx:explosao`). Testado em memória: `efeitos personagens/_filme_katon_fx5.png`.
- **corrida_ataque** e **bote** refeitos em pé pelo ChatGPT (6 q, 14 fps, `ajustes.json` final). `bote` agora tem tira própria (antes caía em corrida_ataque).
  Antiga em `assets/characters/kakashi/_antigo/corrida_ataque_v1_deitado.png`. Filme: `efeitos personagens/_filme_kakashi_em_pe.png`. testarKakashi 243/243.
- Bug dos combos direcionais (Lado+J e Baixo+J sem golpe próprio) repassado à Frente 4.
- (mesmo dia, depois) Frente 4 ligou o Katon (explode.fx no Projetil, raio 64 com centro 40 px à frente) e criou o golpe padrão `chute_forte` (Frente/Trás+J
  depois do ataque2). Tiras novas do Kakashi pelo ChatGPT: `giro_baixo` (rasteira, '87. ...giro_baixo_gpt.png', 12 fps) e `chute_forte` ('88. ...chute_forte_gpt.png', 12 fps).
  Usuário viu "duas bolas de fogo uma por cima da outra": o `fx:sopro_fogo` terminava numa bola. Virou só um jato em cone até a traseira da bola
  (antigo em `assets/fx/_antigo/sopro_fogo_v2_com_bola.png`). Filmes: `_filme_katon_jato.png`, `_filme_kakashi_combos_dir.png`. testarKakashi 243/243.
- Usuário: "a bola de fogo já começa cheia desde o primeiro quadro". Pedido à Frente 4: `projetil.visual.crescer {de 0.25, px 70}` (escala da folha cresce
  com a traseira presa na boca; testado em memória, `_filme_katon_cresce.png`). Jato do `sopro_fogo` encurtado nos quadros 0-1 para acompanhar.
- **Kakashi FECHADO (2026-12-06):** o usuário aprovou os golpes novos (investida, bote, giro_baixo, chute_forte) e o Katon (bola que cresce + explosão)
  e disse "acho que fechamos o Kakashi". Ninken mantido como está (alcance ~260, ±40 de profundidade, imunidade 6 s).

## 2026-12-06 — Sakura: animação completa (Frente 1)
- Usuário: "a sakura será 100 gerações com todos os combos e jutsus já?" → "sim, faça". Gasto PixelLab: **50 gerações** (básicas por esqueleto 38 + jutsus por texto 12).
- **Básicas (PixelLab, esqueletos do Naruto/Sasuke reaproveitados, 0 gerações de esqueleto):** andar, correr, pulo, pouso, ataque1-3, aereo, defesa, dano,
  caido, levantando, carregar (+ `ko` = último quadro do caido). Trabalho em `efeitos personagens/sakura/` (`jobs_A.json`, `conf_A.png`).
- **Jutsus (PixelLab pixminimax, limpos com `limpar_efeitos.py`):** shannaro, kunais_leque, combo_determinacao, chute_ascendente, armadilha,
  investida_precisao, ilusao_petalas, kai, vitoria (`jobs_B.json`, `conf_B.png`/`conf_L.png`). `jutsu` = cópia de kunais_leque, `especial` = de shannaro.
- **Golpes em pé pelo ChatGPT** (`importar_ataques_gpt.py`): corrida_ataque (`89.`), bote (`90.`), giro_baixo (`91.`), chute_forte (`92.`).
- **Efeitos novos (ChatGPT):** `fx:inner_sakura` (`93.`, 6 q 128×96), `fx:petalas` (`94.`, 8 q 160×91, base), `fx:kai` (`95.`, 6 q 320×103, base).
  A armadilha usa o `fx:papel_bomba` que já existia.
- Montagem: `python -X utf8 "efeitos personagens/sakura/montar_sakura.py"` → `tools/personagens/mapa_sakura.json` + `data/characters/sakura.json`
  (antigo em `assets/characters/sakura/_antigo/sakura_json_antes_montagem.json`). Retrato novo `assets/characters/sakura/retrato.png` (recorte da guarda 2×).
- Filme no jogo: `efeitos personagens/_filme_sakura_v4.png` (`filmar_sakura.js`; a 1ª rodada logo depois de carregar a página sai sem animação, rode 2×).
  Console limpo.
- **Revisão 1 (personagens-revisor, zoom 4× por quadro): "aprovado com ajustes"** (constância 7, fluidez 7, anatomia 6, beleza 8, profissionalismo 7).
  Corrigido sem gastar PixelLab (`montar_sakura.py`, comentários "rev. 1"): cortados quadros repetidos ou sujos (shannaro/especial 12→10,
  combo_determinacao sem a bolha rosa, kai sem o quadro de pixels amarelos, giro_baixo sem o pé borrado, ilusao_petalas, chute_ascendente,
  investida, armadilha), fps recalculados para manter a duração; pé no chão quadro a quadro (todos na linha 124).
  `dano` (`96.`) e `vitoria` (`97.`) refeitos pelo ChatGPT (o dano tinha mão na cintura; a vitória era de frente e parada).
  Sobrou (baixo, aceito): contorno cinza da aba do vestido no andar/correr, braço de trás reto no preparo do shannaro, emblema no peito em 2 tiras.
  Filme final: `efeitos personagens/_filme_sakura_final.png`; tiras: `efeitos personagens/_tiras_sakura_final.png`. Aguarda aprovação do usuário.

## 2026-12-07 — Iruka, Rock Lee, Gaara e Itachi montados + golpes em pé + efeitos (Frente 1)
- Os quatro têm todas as animações que `data/golpes/<id>.json` pede (teste no jogo: cada golpe toca a animação certa, console limpo).
- Golpes em pé do ChatGPT (sem mergulho deitado): `corrida_ataque`, `bote`, `giro_baixo`, `chute_forte` (ver docs/prompts_chatgpt_em_pe.md).
- 11 efeitos novos em `assets/fx/` (areia ×6, amaterasu, corvos ×2, selo_contencao, barreira); ligação nos golpes pedida à Frente 4.
- Pendências: overlay do Sharingan; cores das tiras GPT do Gaara e do Iruka um pouco diferentes da base (calça mais cinza, colete mais claro);
  `aereo` do Iruka (rabo de cavalo parece orelha); resíduos pequenos no Itachi (ataque2 q2, andar 5-6, dano q2); revisar omote_renge/daisenpu do Lee.

## 2026-12-07 (cont.) — Guarda única de cada jogável + Rock Lee refeito em pé (Frente 1)
- Pedido do usuário: "cada um precisa ter a guarda única". Guardas novas pelo ChatGPT (guarda do jogo anexada, 4 quadros de respiração, 5 fps, laço):
  Rock Lee = palma à frente (`129.`), Iruka = selo de uma mão + kunai invertida (`134.`), Sakura = postura baixa com kunai à frente (`135.`),
  Sasuke = postura baixa Uchiha, mão aberta à frente (`136.`, também na skin `preto` via `skin_paleta.py preto parado`).
  Já eram únicas: Gaara, Itachi, Kakashi, Zabuza, Haku, Kin, Mizuki, Dosu, Zaku. Naruto fica com a de punhos erguidos.
- Ligação: `'parado': ('guarda_gpt', [0,1,2,3], 5, {'repetir': True})` em `montar_rock_lee.py`, `montar_iruka.py`, `montar_sakura.py`;
  no Sasuke por `sasuke_orochimaru_sprites/sasuke/ajustes.json` (`bruta: guarda_gpt`; brutos importados em `sasuke_em_pe/anim`).
  Antigos em `assets/characters/<id>/_antigo/parado_antes_2026-12-07.png`.
- Rock Lee refeito em pé (rodada 1 do juiz): investida_relampago (`130.`, 5 q 13 fps), rasteira_360 (`131.`, 6 q 12 fps), daisenpu/especial (`132.`,
  7 q 12 fps, quadro 176 de altura), omote_renge (`133.`, 7 q 11 fps, 176), combo_juventude q7 trocado. Subida dos saltos por `_subir_aereos.py`.
- Teste: os quatro jogaram `campo_treinamento` com `simular(40)`, console limpo. Frente 4 avisada dos novos tempos do Lee.
- **Revisão 2 (personagens-revisor, última rodada): aprovado com ajustes.** Guardas: Lee 8–9, Iruka 8, Sakura 8–9, Sasuke 8–9, Sasuke preto 8;
  Lee refeito (investida, rasteira, daisenpu, omote) 8 em tudo. Corrigido depois: combo_juventude q2 sem a linha cinza (bruto `combo_juventude_l_4`),
  quadro repetido tirado (8 q a 12,5 fps), guarda do Lee e golpes GPT do Iruka (corrida_ataque, bote, giro_baixo, chute_forte, parado) presos à paleta da base,
  cicatriz do nariz desenhada na guarda do Iruka, `aereo` do Iruka sem a "orelha" no rabo de cavalo, `levantando_5` borrado trocado pelo 4.
  Brutos antigos em `efeitos personagens/<id>/_antigo_brutos/`. Gaara caido/braco_areia: paleta idêntica à base (0% fora), não é deriva.
  Sobrou (baixo): polaina/pé do chute no combo_juventude q2 meio quadrado; pontinhos vermelhos nas faixas do omote_renge q3–4; giro da rasteira pouco legível;
  Itachi (ataque2 q2, andar 5–6, dano q2); jutsu/senpu do Lee q4–5; overlay do Sharingan (Frente 4).
- Pedido da Frente 4 (2026-12-07): Lee virou o mais rápido no combo (ataque2 e ataque3 a 24 fps, ataque4 a 18; contato q2, q3, q4–6).
  `chuva_shurikens` do Itachi com pé no chão por quadro (o salto vem do z do golpe, vz 540), igual à do Iruka; tira antiga em `_antigo/`.

## 2026-12-07 — Itachi: corvos (pedido do usuário) + comparação com o NTSD
- Comparação NTSD × nosso: Itachi em `docs/itachi_corvos_ntsd.md`; Kakashi, Sasuke, Gaara e Rock Lee em `docs/comparacao_ntsd_jogaveis.md`
  (folhas de poses de referência em `assets/characters/<id>/_referencia/ntsd_poses_ref.png`; só referência, nada do NTSD entra no jogo).
- Arte nova (ChatGPT, folhas 137–139): anim `revoada` do Itachi (5 q, paleta do Itachi; montar_itachi.py → GPT), `fx:corvo_voo` (6 q, olho
  vermelho recolocado depois da redução) e `fx:corvos_redemoinho` (8 q). Folha de conferência: `efeitos personagens/_itachi_corvos_2026-12-07.png`.
- Pedido à Frente 4 (6 itens): ataque4 Revoada, Kawarimi de corvos, Dispersão em Mil Corvos (escape do chão), secreto Shunshin dos Corvos,
  Genjutsu com o redemoinho, Karasu Bunshin soltando corvos. Jogo testado: console limpo, simular(40) ok.
- Revoada refeita (usuário: "tem dois mantos, um por cima do outro" nos quadros com a capa abrindo): folha 140 com o manto fechado, uma peça só;
  a versão 137 foi para `assets/characters/itachi/_antigo/revoada_manto_duplo_2026-12-07.png` e os brutos para `itachi/_antigo_brutos/revoada_manto_duplo/`.

## 2026-12-07 — Haku, Zabuza e Mizuki jogáveis: corpo dos golpes únicos (Frente 1)
Design e lista: `docs/haku_zabuza_mizuki_jogaveis.md`. Golpes ligados pela Frente 4 em `data/golpes/{haku,zabuza,mizuki}.json`.
- Corpo pelo ChatGPT a partir da guarda de cada um (folhas 141–166 em `efeitos personagens/`), importado com
  `efeitos personagens/_importar_gpt_soltos.py` (escala pela guarda, paleta do `nparado_*`, quadril em `centroBruto`, pé em `peBruto`;
  agora também tira pedaços do quadro vizinho que o corte por colunas trazia). Brutos em `_referencia/quadros/<anim>_gpt_<i>.png`;
  tiras montadas com `montar_soltos.py <id> --json` (só animações novas entraram; as antigas ficaram iguais).
- **Prontas no jogo (20):** Haku `giro_neve`, `pontos_vitais`, `rastro_gelo`, `andorinhas_gelo`, `chao_congelado`, `salto_espelho`,
  `lancas_gelo`, `sensatsu` · Zabuza `guilhotina`, `combo_espadachim`, `corte_queda`, `mizubunshin`, `suiro`, `investida_demonio`
  (quadros 0–5, corrida em pé), `arremesso_espada` (sem o quadro só-espada) · Mizuki `combo_impiedoso`, `pancada_fuma`, `corte_brutal`,
  `fuma_arco`, `makibishi`. Folhas de contato: `efeitos personagens/_contato_{haku,zabuza,mizuki}_novos.png`. Console sem erros.
- **Faltam (ChatGPT):** Haku `makyo` + refazer `lancas_gelo` (saiu com roupa de outro tom) · Zabuza `daibakufu` · Mizuki `fuma_dupla`,
  `henge`, `investida_selvagem` · locomoção dos três (`correr`, `aereo`, `carregar`, `vitoria`; Haku também `pulo`/`pouso`) ·
  os 11 efeitos (`fx:espelho_gelo`, `andorinha_gelo`, `gelo_chao`, `lanca_gelo`, `agulha_agua`, `espada_girando`, `clone_agua`,
  `prisao_agua`, `daibakufu`, `nevoa`, `makibishi`).
- **Lição (importante para as 3 frentes):** o ChatGPT guarda o RASCUNHO da caixa de texto e repassa para as outras abas. Pedidos enviados
  ao mesmo tempo em abas diferentes se misturaram (folhas 144, 157, 161, 162, 164, 165, 167, 168, 169 saíram com personagem trocado,
  cabeçudo ou com cor errada; descartadas, ficam na pasta só como registro). Agora `ncEnviar` limpa a caixa e confere o texto antes
  de enviar, e os envios vão **uma aba por vez**.
- **Concluído (mesmo dia, folhas 170–195):** todas as animações e efeitos da lista acima entraram no jogo.
  · Golpes: Haku `makyo`, `lancas_gelo` refeita (folha 174; a 159 ficou só nos brutos `lancas_gelo_gpt_*`) · Zabuza `daibakufu` ·
    Mizuki `fuma_dupla`, `henge`, `investida_selvagem` (em pé, ombrada + corte).
  · Locomoção: `correr` (6 q em laço) e `aereo` dos três; Haku também `pulo` e `pouso` (Zabuza e Mizuki já tinham); `carregar`
    (4 q em laço, só corpo, sem aura — o efeito fica no chão) e `vitoria` (4 q) dos três.
  · Efeitos (`tools/fx/importar_efeito.py`, registrados em `data/fx/assets.json`): `fx:gelo_chao` 96×48 base, `fx:lanca_gelo` 56×96 base,
    `fx:andorinha_gelo` 40×24 laço, `fx:espelho_gelo` 64×104 base (8 q: sobe, brilha, racha, estoura), `fx:agulha_agua` 96×96,
    `fx:espada_girando` 80×80 laço, `fx:daibakufu` 144×112 base laço, `fx:clone_agua` 64×104 base, `fx:prisao_agua` 88×96 base
    (miolo lilás vazado do magenta trocado por azul translúcido, alfa 120, para o preso aparecer; original em `assets/fx/_antigo/prisao_agua_lilas.png`),
    `fx:nevoa` 144×104 base, `fx:makibishi` 72×24 base.
  · Contato: `efeitos personagens/_contato_{haku,zabuza,mizuki}_novos2.png` e `_contato_efeitos_haku_zabuza_mizuki.png`.
  · Teste: os três carregam todas as anims e fx; `simular(40)` com cada um sem erro no console.
  · Ferramentas: `_importar_gpt_soltos.py --sem-filtro` (não apaga arma solta na borda do recorte); no mapa, `manterSoltos: true`
    em animação com arma solta do corpo (Zabuza `daibakufu`, `carregar`, `vitoria`, `arremesso_espada`: o montador apagava a espada
    cravada quando a mão não encostava nela). Envio de efeito sem anexo: `ncPedirFx(n, descrição)` (localStorage `ncf4`).
  · Forma Bestial do Mizuki (tigre, corpo novo inteiro): ADIADA pelo usuário em 2026-12-07.

## 2026-12-07 (noite) — 2ª rodada de juízes dos jogáveis Iruka, Haku, Zabuza e Mizuki (Frente 1)
Pedido (/goal): "Faça o Iruka e o restante dos personagens jogáveis… estilo de combo de cada um diferente e único".
- **Combos únicos: provado.** Matriz em `docs/matriz_combos_jogaveis.md`; a Frente 4 tirou as repetições (R1–R4) e o teste
  `testarCombosUnicos()` dá 9/9 (só o Gōkakyū do Kakashi = Sasuke fica, por ser a cópia da passiva).
- **Refeito antes da rodada 2** (folhas 202–210 do ChatGPT): Iruka `determinacao`, `contra_substituicao`, `chuva_shurikens`,
  `kunais_sequencia`, `investida_kunai`, `vitoria` · Zabuza `guilhotina`, `combo_espadachim`, `corte_queda`, `aereo` (+ ajustes de quadros em
  `investida_demonio`, `carregar`, `arremesso_espada`, `daibakufu`, `vitoria`) · Haku `lancas_gelo`, `aereo` (+ `rastro_gelo`, `giro_neve`,
  `carregar`) · Mizuki `corte_brutal`, `fuma_dupla`, `vitoria` (+ `fuma_arco`, `carregar`). Colete do Mizuki na `investida_selvagem` e do Iruka
  na `investida_kunai` remapeados à mão (originais em `_antigo/`). Iruka `determinacao` e `kunais_sequencia` com `segurar {'1': 30}` (Frente 4).
- **Ferramentas novas:** `tools/personagens/limpar_franja.py <id> <prefixo…>` (tira o halo claro das bordas dos brutos do ChatGPT; originais
  em `_antigo_franja/`; aplicado em todos os `*_gpt` do Zabuza, Haku e Mizuki) · `_importar_gpt_soltos.py --componentes` (cada ilha vai
  inteira para o quadro dono: arma que cruza a divisa não se parte) e `--solto` (pulo: guarda a altura de cada quadro em relação ao chão da folha).
- **Notas da rodada 2** (`docs/revisao_jogaveis_2026-12-07/juiz_1_r2.md` e `juiz_2_r2.md`; C/F/A/B/P, menor nota de cada requisito):

  | Ninja | Juiz 1 | Juiz 2 | Situação |
  |---|---|---|---|
  | Iruka | 6/6/6/6/6 | 7/6/6/6/6 | REPROVADO |
  | Haku | 7/8/8/7/8 | 9/8/8/8/8 | juiz 2 aprova; juiz 1 reprova pela boca na máscara e o `pontos_vitais` |
  | Zabuza | 6/8/6/6/6 | 6/8/6/7/7 | REPROVADO |
  | Mizuki | 6/8/6/6/6 | 6/8/7/7/7 | REPROVADO |

- **As 2 rodadas da política acabaram.** O que falta (lista completa no §3 do `juiz_2_r2.md`), aguardando a revisão do usuário:
  · Iruka: `ataque2` q2–q3 e `ataque3` q2 de costas (refazer) · `investida_kunai` q1 risco · cor suja em `giro_baixo`/`chute_forte`/`bote`/
    `corrida_ataque` · vermelho em `determinacao` · `levantando` q3=q4 · `combo_chunin` q5≈q6 · `jutsu`/`substituicao`/`barreira` quase iguais ·
    cicatriz do nariz · guarda nova (selo) × golpes em guarda de punhos.
  · Zabuza: `ataque1` q2 lâmina curta · `defesa` com dois cabos · `dano` q0–q2 lâmina rasgada · `aereo` q0 de costas · `combo_espadachim` q7/q8 ·
    espada fincada estreita (`mizubunshin`, `daibakufu`, `carregar`) · `vitoria` q0 espada pequena.
  · Mizuki: fūma da mão pequena (`corte_brutal`, `pancada_fuma`, `fuma_dupla`) · `jutsu` perde a 2ª fūma · `investida_selvagem` colete manchado ·
    `fuma_arco` sem fūma na mão · `defesa` parece soco · `ataque2` segura 250 ms · oliva nos pés do `andar`.
  · Haku: máscara com boca sorrindo (decisão do usuário) · `andar` q4 mancha · `dano` q0 deslocado · `caido`/`ko` q4 mancha.

## 2026-12-07 (noite, depois) — Retrabalho dos quadros reprovados na 2ª rodada (pedido do usuário: "Sim, refazer")
Sem 3ª rodada de juízes (política: máx. 2 rodadas). Autoconferência a 3–4× por quadro e teste no jogo; o usuário revisa.
- **Folhas novas do ChatGPT:** 211–227 em `efeitos personagens/` (prévias `_prev_*`).
- **Iruka:**
  - Tiras novas de perfil: `ataque2`, `ataque3`, `chute_forte`, `giro_baixo`, `bote`, `corrida_ataque`, todas `*_r2_gpt` em `iruka/anim/`.
  - `substituicao`/`jutsu` agora é o selo do Carneiro (folha 226), sem fumaça, 6 quadros que somam 750 ms (0/30/15).
  - Repetidos tirados em `levantando` e `combo_chunin` via `efeitos personagens/iruka/ajustes.json`, que o `montar_iruka.py` lê.
  - Franja limpa em determinação, investida_kunai, vitória, contra_sub, kunais_seq e chuva_shurikens; os originais estão em `iruka/anim/_antigo/`.
  - Colete com cinza ou vermelho recolorido com `tools/personagens/recolorir_colete_iruka.py`.
  - Escala dos agachados conferida: a cabeça tem o mesmo tamanho da guarda.
- **Zabuza:**
  - Refeitos `ataque1`, `dano` e `aereo` (r2/r3), com escala do `aereo` pela área da espada.
  - Na `defesa`, a barra extra foi apagada; o original está em `quadros/_antigo/`.
  - Quadros de costas tirados de `corte_queda`, `combo_espadachim` e `guilhotina`, com `segurar` mantendo o tempo.
  - Mapa antigo: `tools/personagens/_antigo_mapa_zabuza_2026-12-07_antes_r3.json`.
- **Mizuki:**
  - Refeitos `corte_brutal` (r3), `pancada_fuma`, `fuma_arco` (altura 148), `jutsu` (r2, solta a Fūma no tick 18), `fuma_dupla` (r3) e `investida_selvagem` (r2).
  - `defesa` agora é antebraços cruzados (folha 227, q1).
  - `ataque2` segura menos; o quadro de pé solto saiu do `andar`.
  - Mapa antigo: `_antigo_mapa_mizuki_2026-12-07_antes_r3.json`.
- **Haku (consertos grátis):**
  - `andar` perdeu q1 e q4 (repetidos, e o q4 com mancha), compensados com `segurar`.
  - `dano` q0 recentralizado (+20 px).
  - `caido` q4 / `ko`: o cinza embolado da cintura virou o verde-água da túnica.
  - Originais em `quadros/_antigo/`.
  - Falta: a máscara sem boca (decisão do usuário) e `levantando` q4 (refazer).
- **Teste:** Iruka, Mizuki, Zabuza e Haku carregam no `campo_treinamento` e passam por `simular(30)` sem erro no console.
- **Haku, máscara sem boca (2026-12-07, decisão do usuário: "Sim, tirar a boca"):**
  - A máscara de Kiri não tem boca. O sorriso foi apagado em 112 dos 128 quadros usados por `tools/personagens/tirar_boca_mascara_haku.py`.
  - Regra do script: a máscara é a maior ilha clara; a 1ª faixa escura dentro dela é o olho e fica; as faixas abaixo viram a cor da máscara.
  - A gola branca não é tratada como máscara.
  - Os 16 restantes estão de perfil, de costas ou com a mão no rosto, sem boca visível. Ficam alguns pontinhos marrons, que lêem como sombra.
  - Originais em `assets/characters/haku/_referencia/quadros/_antigo_boca/`. Antes/depois: `docs/revisao_jogaveis_2026-12-07/haku_mascara_sem_boca.png`.
- **Iruka, guarda da kunai em tudo (2026-12-07, "Prossiga"; itens do `juiz_2_r2.md` §3):**
  - Refeitas no ChatGPT, saindo da guarda nova (selo + kunai):
    - `andar` (folha 228): o colete veio cinza, então o verde foi reforçado antes de importar (`_verde.png`).
    - `ataque1` = **Palma** (229), como o nome do golpe em `data/golpes/iruka.json`. A palma entra no tique 3. O q3 da folha tinha duas kunais e ficou fora.
    - `defesa` (230): kunai atravessada na frente do rosto.
    - Fim do `levantando` (231): ajoelhado → empurra o chão → quase em pé → guarda.
    - `barreira` (232): guarda → mãos juntas → selo do Tigre → palmas à frente no tique 12 → segura → volta. Antes eram 6 quadros iguais.
  - Ajustes sem arte nova, em `efeitos personagens/iruka/ajustes.json`:
    - `combo_chunin`: sem o quadro repetido, fecha na guarda da kunai e entra a +8 px (antes +25).
    - `contencao`: começa na guarda e ajoelha no lugar (antes +21).
    - `levantando`: começa onde o `caido` termina (antes +20).
  - Manchas: borrão marrom do colete no `contra_substituicao` q1–q2 e branco da boca na `vitoria` q2. Originais em `quadros/_antigo_mancha/`.
  - Imagem para revisão: `docs/revisao_jogaveis_2026-12-07/iruka_guarda_kunai_r3.png`.
  - Fechado depois (mesmo dia):
    - `contencao` refeita no ChatGPT (folha 233, bruta `contencao_r2_gpt`, 6 quadros diferentes): guarda → selo da Serpente → agacha → mão no chão no tique 12 (ativo) → segura → começa a levantar. Fica no lugar (desvio do quadril ≤0,6 px). Saiu a entrada antiga do `ajustes.json`.
    - Cicatriz do nariz: linha de 1 px na cor (153,98,69), atravessando o nariz na linha abaixo dos olhos. Pintada em `guarda_gpt`, `andar_r2_gpt`, `ataque1_r2_gpt`, `defesa_r2_gpt`, `barreira_r2_gpt`, `levantar_fim_r2_gpt`, `substituicao_r2_gpt` e `contencao_r2_gpt`, também copiadas para `efeitos personagens/iruka/anim/`. Originais em `quadros/_antigo_cicatriz/`.
    - `investida_kunai` q1 conferido: tronco com 0 pixel branco. O vermelho é o redemoinho do ombro de trás, que fica sobre a manga azul e é do uniforme. Ficou como está.
  - Teste: `simular(30)` com o Iruka sem erro no console; `iruka:contencao` tem 6 quadros.
- **Zabuza:**
  - `levantando` começa onde o `caido` termina e agacha no lugar (deslocar, antes ~20 px à frente).
  - Ponto vermelho da lâmina no `combo_espadachim` q2 apagado; original em `quadros/_antigo_mancha/`.
  - O combo já sai centrado (medido: ±0,5 px).
- **Haku:** `levantando` sem o q4 (pernas sem leitura; o q3 segura o tempo dele) e com o agachado no lugar.
- **Teste:** Iruka, Zabuza e Haku passam por `simular(30)` sem erro no console; as animações novas existem no jogo.

## 2026-12-07 — Ajustes da revisão do usuário (consertos sem arte nova)

- **Kakashi `kamui` (tremor):** o laço q3-q4-q5 trocava de pose a cada 83 ms (cabeça sobe/desce 7 px, quadril balança 4 px). Em `mapa_kakashi.json`: `deslocar` -3 px em x nos quadros do agachado fundo (quadril de 101 para 98) e `segurar` 125 ms nos quadros do laço (8 fps em vez de 12). Remontado com `--so kamui`; original em `kakashi/_antigo/`.
- **Mizuki `corte_brutal` e `fuma_arco` (metade da Fūma das costas some):** não era filtro nem corte de quadro (medido: 0-1 px apagado); a arte bruta já vinha sem a lâmina de cima nos quadros de braço erguido/estendido (fuma_arco q3-q4 com só 26-36% da área da guarda). Novo campo `costasShuriken` em `montar_soltos.py` copia as lâminas da guarda `nparado_0` para os pixels vazios, atrás do corpo (alinhado pelo colete). Ligado em corte_brutal q1,q3,q4,q5 e fuma_arco q3,q4. Originais em `mizuki/_antigo/`.
- **Sakura `parado`:** kunai apagada dos 4 quadros brutos `guarda_gpt_*` (punho fechado com contorno intacto); originais em `_referencia/quadros/_antigo_kunai/` e `efeitos personagens/sakura/anim/_antigo_kunai/` (a cópia em `anim/` também foi limpa para o `montar_sakura.py` não trazer a kunai de volta).
- Antes/depois (zoom 3×): `docs/revisao_jogaveis_2026-12-07/{kakashi_kamui,mizuki_corte_brutal,mizuki_fuma_arco,sakura_parado}_antes_depois.png`. Console sem erros ao carregar o jogo com o Kakashi; animação não conferida em movimento.

## 2026-12-07 — ajustes da revisão do usuário (artefato "Revisão das animações")
Todos os itens marcados "ajustar" foram refeitos no ChatGPT (folhas 242–266 em `efeitos personagens/`), importados e montados; antigos em `assets/characters/<id>/_antigo/*_antes_rev_usuario_2026-12-07.png`.
- **Sasuke S2:** `s2_chidori_carga` (pose de carga, mãos juntas embaixo, 262) e `s2_chidori_eclipse` (salto com asas e queda, mãos corrigidas, 263b).
- **Sakura:** parado sem kunai. **Kakashi:** kamui sem tremor. **Iruka:** especial (determinacao) novo: grito, corte de kunai, soco com impacto (264b).
- **Rock Lee:** ataque1, kage_buyo, vitória (sem kimono), senpu, omote_renge, daisenpu (jutsu/especial seguem por cópia).
- **Zabuza:** andar (braço baixo, espada opaca), ataque2/3, jutsu, defesa, guilhotina, combo_espadachim, corte_queda, suiro, investida_demonio.
- **Mizuki:** corte_brutal, fuma_arco (shuriken das costas inteira) e pancada_fuma nova (265b, quadro 224x168).
- **Itachi:** ataque1/2 (kunai), bote, combo_uchiha, karasu_bunshin, gokakyu/jutsu, vitória, contra_corvos/especial, amaterasu, tsukuyomi, andar, carregar = parado (cabelo preso, mãos certas).
- **Gaara:** defesa com muralha de areia (266).
- Só tempos de animação mudaram; `data/golpes/` e `src/combat/` intactos. Teste: simular(40) com os 7 personagens alterados, console limpo. Artefato republicado.

### 2026-12-07 — combos únicos (Sakura e Gaara)
- Painel `docs/revisao_jogaveis_2026-12-07/combos_14_jogaveis.png` mostrou: Sakura usava os moldes do Naruto em ataque1-3; os 3 golpes do Gaara eram quase iguais.
- **Sakura** (ChatGPT 267, 268): palma aberta / cotovelada subindo / chute frontal de empurrão. LISTA em `montar_sakura.py` (`ataque12_gpt`, `ataque3_gpt`), tempos casados com `data/golpes/sakura.json` (contato ~67 ms e ~117 ms).
- **Gaara** (ChatGPT 269, 270): chicote horizontal / chicote de volta de cima para baixo / mão aberta que se fecha em punho (gesto do caixão de areia). A areia continua só no fx do jogo. Quadros deslocados 14 px para casar com o `parado`; `braco_areia` copia o novo ataque3.
- Naruto mantém o boxe (direto, cruzado, chute alto lateral).
- Antigos em `assets/characters/{sakura,gaara}/_antigo/*_antes_combo_unico_2026-12-07.png`. Comparação: `docs/revisao_jogaveis_2026-12-07/combos_naruto_sakura_gaara_novos.png`.
- simular(40): Sakura e Gaara sem erro no console. Artefato de revisão republicado (versão 1796670861-b2f7).

### 2026-12-07 — combos únicos (Kin, Zaku, Dosu, Mizuki) e rasteira nova do Sasuke
- Painel dos 14 jogáveis (`docs/revisao_jogaveis_2026-12-07/combos_14_atual_parte1.png` e `_parte2.png`): Kin, Zaku e Dosu tinham os golpes 1 e 2 iguais (o mesmo soco e o mesmo chute lateral do esqueleto); o Mizuki tinha um chute lateral parecido no 2º golpe.
- Trocados só o `ataque1` e o `ataque2` (o resto da arte de Kin/Zaku/Dosu é da Frente 2 e ficou igual). Golpes novos feitos no ChatGPT a partir da guarda de cada um:
  - Kin (folha 271): agulhada para cima com senbon / X com duas agulhas.
  - Zaku (folha 272): palma de um braço travada / duas palmas baixas.
  - Dosu (folha 273): gancho pesado com o amplificador / uppercut.
  - Mizuki (folha 274): gancho baixo no estômago / agarrar e dar joelhada.
- Sasuke `ataque2` (Rasteira giratória), revisão do usuário ("muito feia"): rasteira baixa com a mão no chão e a perna esticada rente ao chão (folha 275, brutos `rasteira_gpt_*`, `combos_J/mapa_extra_sasuke.json`).
- Tiras antigas em `assets/characters/<id>/_antigo/*_antes_combo_unico_2026-12-07.png` (Sasuke: `ataque2_antes_rasteira_nova_2026-12-07.png`). Kin/Zaku/Dosu deslocados +6/+10/+6 px para bater com a guarda (`ajusteX` registrado no mapa). Testados no simular(40), sem erros no console.

### 2026-12-07 (tarde) — gancho do Dosu, rasteira giratória do Sasuke e revisão independente
- **Dosu ataque1** refeito como gancho largo (ChatGPT `folha_276_dosu_gancho_gpt.png`, opção 1 de 2): arma o braço atrás → gancho de cotovelo dobrado na altura da cabeça (segurado 133 ms) → cruza na frente do peito → guarda. Quadros `gancho_gpt`, fps 12, ajusteX +6. Tira antiga em `assets/characters/dosu/_antigo/ataque1_antes_gancho_novo_2026-12-07.png`. Teste: combo 8, 7 inimigos, console limpo.
- **Sasuke ataque2** refeito de novo (a 275 ficou parecida com a rasteira do Iruka): rasteira GIRATÓRIA (ChatGPT 277), duas mãos no chão, de costas com o leque Uchiha, perna varre atrás e depois na frente. Quadros `rasteira_giro_gpt` 1–5, fps 24, segurar {1:33, 2:33}. Antiga em `assets/characters/sasuke/_antigo/ataque2_antes_rasteira_giro_2026-12-07.png`. Teste: combo 14, 9 inimigos, console limpo.
- **Revisão independente** (1 personagens-revisor, Sonnet, só os painéis `docs/revisao_jogaveis_2026-12-07/combos_14_atual_parte*.png`): APROVADO COM AJUSTES. Pede refazer: Iruka ataque3 (Rasteira; ainda lembra a do Sasuke por ser rasteira), Haku ataque3 (chute alto igual ao do Naruto), Sakura ataque2 (repete o soco do ataque1), Zaku (três palmas parecidas: trocar pelo menos uma pose). Leve: Itachi ataque1, Gaara ataque1/3. Notas: Zabuza 9; Mizuki/Kin/Kakashi 8; Lee 7; Naruto 6; Sasuke/Iruka/Sakura/Haku/Itachi/Gaara 5; Zaku/Dosu 4 (Dosu avaliado só pelo painel). Aguardando o usuário decidir se refaz esses itens.
- Artefato de revisão republicado (versão 1796673552-c0bd) com os GIFs novos do Dosu e do Sasuke.

### 2026-12-07 (noite) — itens da 1ª revisão refeitos, 2ª revisão e Naruto/Gaara
- Refeitos no ChatGPT, a partir da guarda de cada um (tira antiga sempre em `assets/characters/<id>/_antigo/`, testados no simular(40), console limpo):
  - **Iruka ataque3** (folha 278): rasteira EM PÉ de judô (o pé varre o tornozelo), `ataque3_reap_gpt` 1–5, fps 24.
  - **Haku ataque3** (folha 279): chute machado (perna sobe reta e desce), `ataque3_machado_gpt` 1–5; último quadro deslocado −6 px à mão (nota no mapa).
  - **Sakura ataque2** (folha 280): uppercut, `ataque2_upper_gpt` 1–4, fps 15.
  - **Zaku ataque1** (folha 281): palma subindo com a outra mão na cintura, `palma_subida_gpt`, ajusteX +10.
  - **Itachi ataque1** (folha 282): facada para baixo com a kunai invertida, `ataque1_facada_gpt` 1–4.
  - **Gaara ataque1** (folha 283): chicote baixo na altura do quadril, `ataque1_chicote_gpt` 1–4, ajusteX −11.
- **2ª revisão** (personagens-revisor, Sonnet, quadros-chave ampliados): REPROVADO, com notas Naruto 4, Sasuke 8, Sakura 6, Iruka 6, Kakashi 8, Lee 6, Gaara 5, Haku 7, Zabuza 10, Itachi 8, Mizuki 8, Kin 8, Zaku 4, Dosu 3.
  - Ressalva de método: ele comparou só o quadro mais largo de cada golpe. Isso engana no Dosu (o ataque2 é uppercut com o braço acima da cabeça) e no Zaku (o ataque2 é empurrão duplo agachado). Conferi as imagens dele: só dois pontos se confirmaram.
  - **Naruto ataque1 × ataque2** eram o mesmo soco reto. O ataque2 virou **haymaker por cima** (folha 285, `ataque2_haymaker_gpt` 1–4): o braço sobe atrás da cabeça e desce por cima. O Naruto não tinha quadros brutos de guarda, então criei `_referencia/quadros/guarda_gpt_0..7` a partir do `parado`. Montagem com `montar_soltos` e `_quadro` temporário (centroBruto 112, peBruto 168), filtros `semAmarelo`/`semVermelho` desligados (apagavam o cabelo e as costuras laranja), deslocar −5. No mapa vira `pronta` (fonte em `_fonte_montar_soltos`). O `ataque2_sai` passou a ser o último quadro da tira nova.
  - **Gaara ataque2 × ataque3** erguiam o braço. Testei um soco para baixo (folha 284), mas ele lembrava o chicote baixo do ataque1. Ficou o **empurrão de duas palmas** na altura do peito (folha 286, `ataque3_palmas_gpt` 1–4, deslocar −12): é o único golpe do Gaara com as duas mãos. A cabaça saiu cor de pele na redução de paleta e foi recolorida atrás do corpo (x<108 no bruto).
- Ficaram leves e não bloqueantes, para a revisão do usuário: Lee ataque2, e as palmas do ataque1 da Sakura e do Iruka.
- As duas rodadas de revisão do lote estão gastas. Próxima palavra: o usuário. Painéis `docs/revisao_jogaveis_2026-12-07/combos_14_atual_parte*.png` e artefato "Revisão das animações" (versão 1796675043-ed07).

### 2026-12-07 (madrugada) — Iruka shutō, Lee de volta ao chute baixo e medida de semelhança
- **Iruka ataque1** trocou a palma (parecida com a da Sakura) por um **shutō**, golpe de mão em faca na horizontal (folha 287, `ataque1_shuto_gpt` 1–4, fps 60, segurar {0:17, 2:67, 3:50}, chão fixo). Antiga em `assets/characters/iruka/_antigo/ataque1_antes_shuto_2026-12-07.png`. Teste: combo 12, 7 inimigos, console limpo.
- **Lee ataque2**: testei uma cotovelada (folha 288), mas ela media 0,38 contra o jab do próprio Lee, e o golpe se chama "Chute baixo" em `data/golpes` (Frente 4). **Voltou o chute baixo original**, que mede no máximo 0,28 contra qualquer golpe. A cotovelada ficou registrada no mapa como `_recusado_ataque2_cotovelada`; a tira dela está em `_antigo/` e os brutos foram mantidos.
- Os `LISTA` dos `efeitos personagens/<id>/montar_<id>.py` (iruka, gaara, sakura, itachi, rock_lee) foram sincronizados com os mapas: rodar esses scripts de novo não desfaz mais as trocas de hoje.
- **Ferramenta nova:** `tools/revisao/semelhanca_golpes.py`, que mede quanto os 42 golpes (ataque1/2/3 dos 14 jogáveis) se parecem.
  - Método: a pose de cada golpe é o quadro que mais difere do quadro de descanso do próprio golpe. A pose é normalizada pela altura da guarda e alinhada no pé. A nota é o IoU (sobreposição) entre as duas poses.
  - Resultado (`docs/revisao_jogaveis_2026-12-07/semelhanca_golpes.txt` e `semelhanca_top8.png`):
    - Maior semelhança dentro de um mesmo personagem: 0,39 (Kakashi, corte de kunai × corte de volta). A segunda é 0,27 (Mizuki). Todo o resto fica abaixo de 0,25.
    - Maior semelhança entre personagens: 0,37 (chute alto do Naruto × chute giratório do Sasuke).
    - Dosu e Zaku não aparecem em nenhum par alto.
  - As linhas "Tempo" da saída da ferramenta são só informativas. Elas avisam quando o quadro de pose máxima cai fora da janela ativa, e muitas vezes isso é só a preparação do golpe. A janela ativa de cada golpe fica em `data/golpes`, que é da Frente 4.
- Artefato "Revisão das animações" republicado (versão 1796675529-d990) com o GIF novo do Iruka.
- Conferência por golpe (`semelhanca_golpes.py --tabela`, dentro de `semelhanca_golpes.txt`). Para cada personagem, a maior semelhança entre os golpes dele:

  | Personagem | Maior semelhança |
  |---|---|
  | Zaku | 0,14 |
  | Dosu | 0,14 |
  | Sakura | 0,11 (a1 × a2: 0,01) |
  | Iruka | 0,19 |
  | Lee | 0,07 |
  | Gaara | 0,18 |
  | Naruto | 0,15 |
  | Sasuke | 0,09 |
  | Kakashi | 0,39 |

  - Os itens que os revisores apontaram estão resolvidos na medida: o Iruka ataque3 não aparece mais perto da rasteira do Sasuke (o vizinho mais parecido é o Haku, com 0,17), e o Sakura ataque2 não repete o ataque1.
  - Lee testado de novo no jogo com o chute baixo original: combo 18, 9 inimigos, console limpo.
- **Conferência visual minha** (os juízes já tinham sido usados nas 2 rodadas permitidas). Olhei quadro a quadro, ampliado, o Kakashi, a Sakura, o Zaku e o Dosu.
  - **Zaku ataque3: defeito real, corrigido.** Nos quadros 3–5 ele virava para a esquerda e socava para trás. Esses quadros foram espelhados e alinhados pela cabeça com o quadro 2, e agora o golpe é uma rajada de socos para a frente. A tira antiga está em `_antigo/ataque3_antes_espelhar_q3-5_2026-12-07.png`, com nota `_correcao_manual` no mapa. Teste: combo 7, 6 inimigos, console limpo.
  - **Dosu:**
    - O ataque1 é um gancho largo.
    - O ataque2 agacha e depois faz um uppercut com o braço acima da cabeça.
    - No ataque3, os quadros 0–1 são uma torção de frente para a câmera (preparação), seguida de um direto com o amplificador.
    - Os três golpes têm trajetórias diferentes.
  - **Sakura:** o ataque1 é uma palma reta, o ataque2 é um uppercut com o punho acima da cabeça e o ataque3 é um chute frontal.
  - **Kakashi (0,39):**
    - O ataque1 é uma estocada reta na horizontal, com a kunai na altura do peito.
    - O ataque2 começa baixo e para trás (kunai invertida perto do joelho) e sobe até a kunai ficar erguida acima da cabeça.
    - A medida fica mais alta só porque os dois usam a mesma kunai e o mesmo braço esticado. A trajetória é diferente (horizontal × de baixo para cima), por isso não troquei.
- Artefato republicado (versão 1796675750-4dce) com o GIF novo do Zaku.
- **Verificação independente** (1 personagens-revisor, Sonnet, painéis em `docs/revisao_jogaveis_2026-12-07/verificacao/`):
  - Na 1ª passada: Kakashi 8, Sakura 9, Zaku 7, Dosu 7, REPROVADO. Motivos: o ataque1 e o ataque3 se confundiam nos dois (braço estendido em pé), e os quadros 1–2 do Dosu ataque3 pareciam virados.
  - Corrigido refazendo o **ataque3** dos dois no ChatGPT:
    - **Zaku ataque3** (folha 289, `ataque3_tapa_gpt` 1–5, fps 15, segurar {2:33}, ajusteX +10): ajoelha e bate a palma no chão. Ninguém mais no elenco tem esse golpe.
    - **Dosu ataque3** (folha 290, `ataque3_cotovelo_gpt` 1–5, fps 15, segurar {2:33}, ajusteX +6): antebraço dobrado no peito, a outra mão no amplificador, e investida com o braço dobrado.
    - Importados com `trocar_a3.py` (centroBruto 82/77, montados com 88).
    - Entradas antigas no mapa: `_antigo_ataque3_rajada_socos` e `_antigo_ataque3_giro_soco`. Tiras antigas em `_antigo/ataque3_antes_ataque3_novo_2026-12-07.png`.
  - Testes: Zaku com combo 20 e 7 inimigos; Dosu com combo 8 e 7 inimigos. Console limpo nos dois.
  - Medida:
    - Dentro de cada um: Zaku até 0,19 e Dosu até 0,23.
    - Entre personagens, o Dosu ataque3 × Haku ataque2 deu 0,48 (perna da frente dobrada e braço na altura do peito).
    - O revisor conferiu esse par: os golpes não se confundem em jogo (silhueta, escala e cores diferentes).
  - **Recheck: Zaku 8, Dosu 8, APROVADO.** Observação leve: no Zaku ataque3, a descida até ajoelhar é brusca, mas coerente com o golpe.
- Artefato republicado (versão 1796676185-941a) com os GIFs novos do Zaku e do Dosu.
- **Linha do pé medida em Pillow** nos 42 golpes, contra o quadro 0 do `parado` de cada personagem.
  - Todos ficam na base da guarda, exceto três golpes, cujos quadros de chute flutuavam 2–5 px (o pé de apoio não tocava o chão):
    - Naruto ataque3;
    - Lee ataque2;
    - Lee ataque3.
  - Esses quadros foram descidos até y 124. Tiras antigas em `_antigo/<anim>_antes_pe_no_chao_2026-12-07.png`, com nota `_correcao_manual` nos mapas.
  - O Mizuki ataque3 usa a animação `pancada_fuma`, que tem outra altura de quadro (base 163), e está certa.
  - Testes: Naruto combo 14 e 8 inimigos; Lee combo 14 e 9 inimigos. Console limpo nos dois.
- **Lee ataque2:** o golpe em `data/golpes/rock_lee.json` se chama "Chute baixo" e usa `anim: ataque2`. Essa tira voltou a ser o chute baixo, então nome e desenho batem sem mexer nos dados da Frente 4.
- Artefato republicado (versão 1796676366-a481).

### 2026-12-07 (noite) — ajustes da revisão 2 das animações (artefato "Revisão das animações", versão 1796677416-c2f9)
- **Ficaram mais lentas** (fps × 2/3 e segurar × 1,5, com `tools/personagens/desacelerar_anims.py`; LISTAs dos montar_*.py sincronizadas):
  - Lee: kage_buyo, omote_renge, senpu/jutsu, daisenpu/especial.
  - Zabuza: combo_espadachim, corte_queda.
  - Itachi: ataque1, bote, combo_uchiha, karasu_bunshin, contra_corvos/especial, amaterasu, tsukuyomi, contra_corvos_golpe (a cópia do ataque2 agora tem fps próprio, 11,33).
  - Os tempos de golpe ×1,5 foram mandados à Frente 4, para data/golpes. **Sem eles, o golpe acaba antes e a animação fica cortada.**
- **Sasuke s2_chidori_eclipse:** saíram o bruto 12 (quadro vazio: era aí que ele "sumia") e o 7 (mão aberta deformada). Agora são 9 quadros, com segurar para manter a duração.
- **Kakashi kamui:** o meio alternava 3 poses (3-4-5-4) e isso tremia. Agora ele segura a pose 4 pelo mesmo tempo total (3858 ms).
- **Itachi:**
  - amaterasu: a mão do quadro 4 foi colada nos brutos 2, 3 e 5 (mão parada) e um fio solto no 5 foi apagado;
  - jutsu/gokakyu: o "chiclete" que saía da boca nos brutos 5 e 6 foi apagado;
  - os brutos antigos ficam em `efeitos personagens/itachi/anim/_antigo/`.
- **Refeitas no ChatGPT:**
  - Zabuza guilhotina: folha 291 (separada por ilhas na 291b). Golpe por cima, com pulinho; 7 quadros em 240×208; 1150 ms, impacto aos 550 ms. Tempo novo do golpe "especial" (32/10/27) mandado à Frente 4.
  - Itachi vitória: folha 292. Sinal de dois dedos + Sharingan; 2350 ms.
  - Itachi carregar: folha 293. Selo de mãos com os joelhos subindo e descendo, em laço, 6 quadros a 7 fps.
- **Atenção no montar_itachi.py:** os brutos `ataque1_facada_gpt_*` só existiam em `_referencia/quadros`. Ao rodar o script, ele voltava para o ataque1 antigo. Agora eles também estão em `efeitos personagens/itachi/anim/`.
- **Teste:** jogo testado com o robô (Itachi, Zabuza, Kakashi, Sasuke, Lee), sem erros no console.
- **Em aberto:** amaterasu (5,33 fps), contra_corvos (6) e combo_espadachim (6,67) podem parecer picotados. Se o usuário achar, criar quadros intermediários.

### 2026-12-07 (noite) — revisão 3 (marcas "ruim" do artefato)
- **Itachi carregar** ("precisa estar parado"): só os quadros em pé da folha 293 (`carregar_r2_gpt` 0,5,4,5, fps 4, laço), sem o agachamento que subia e descia. Antes: `_antigo/carregar_antes_parado_2026-12-07.png`.
- **Itachi jutsu/gokakyu** ("chiclete da boca"): os brutos já estavam limpos, mas a tira tinha ficado montada com a cópia velha; remontada (`montar_itachi.py gokakyu jutsu`) e 3 furinhos transparentes da boca do quadro 6 fechados (`anim/gokakyu_r2_gpt_6`).
- **Sasuke s2_chidori_eclipse** ("mão deformada / sumindo"): tirada a "mão no chão" (cabo + garra entre as pernas) dos brutos `selo2/anim/s2_chidori_eclipse_v3_6,8,9,10,11` (originais em `selo2/anim/_antigo/*_antes_sem_garra_2026-12-07.png`; tira antiga em `assets/characters/sasuke/_antigo/s2_chidori_eclipse_antes_sem_garra_2026-12-07.png`). Mesmo número de quadros e tempos (golpe da Frente 4 intacto).
- Testes no jogo (itachi, sasuke) com console limpo; GIFs e artefato atualizados (versão 1796678563-a5cd).
- **Sasuke s2_chidori_eclipse, ajuste 2** ("o braço sumiu"): o "cabo" tirado era o braço que desce até o chão; devolvido nos brutos 6,8,9,10,11 com um punho de tamanho normal (11×8 px, paleta da pele do braço) no lugar da garra gigante (`sas_braco.py` no scratchpad da sessão). Versão sem braço em `selo2/anim/_antigo/*_sem_braco_2026-12-07.png` e `assets/characters/sasuke/_antigo/s2_chidori_eclipse_sem_braco_2026-12-07.png`.
- **Sasuke s2_chidori_eclipse, ajuste 3** ("o braço tá feio"): saiu o braço esticado até o chão; o braço de trás agora é uma cópia escurecida (×0,72) do antebraço+punho da frente, 4 px atrás e 4 px abaixo, só nos pixels vazios (dois punhos à frente do peito, como nos quadros 0–3). Brutos 6,8,9,10,11; versão anterior em `selo2/anim/_antigo/*_braco_no_chao_2026-12-07.png` e `assets/characters/sasuke/_antigo/s2_chidori_eclipse_braco_no_chao_2026-12-07.png`.
- **Sasuke s2_chidori_eclipse refeito (2026-12-07, r5)** ("refaça... busque referências"): pesquisa = pose do Vale do Fim (Chidori na mão, a outra segura o pulso, mergulho contra o Naruto). Folha nova `efeitos personagens/folha_294_sasuke_s2_chidori_eclipse_gpt.png` (ChatGPT do Chrome do usuário; a cota de imagens acabou logo depois). 8 quadros `selo2/anim/s2_chidori_eclipse_r5_{1..8}` (escala 0,575 pela guarda do q8, centro pelo short, franja magenta → contorno): paira com as asas de mão abertas, asas sobem, mergulha quase em pé com a mão à frente, toca o chão, palma no chão ×2, levanta, guarda. 12 fps, segurar {2,4,5}: impacto em 416 ms (o mergulho toca o chão em ~400 ms), total 916 ms (igual à v3). Tira anterior em `assets/characters/sasuke/_antigo/s2_chidori_eclipse_dois_punhos_2026-12-07.png`. **Achado para a Frente 4:** no jogo o golpe final do Eclipse cai no `chidori` normal, porque `Modos.finalizar()` encerra a forma (`encerraForma`) no mesmo quadro em que o golpe começa; avisado.
- **Sasuke s2_chidori_eclipse: volta à r4 (2026-12-07, escolha do usuário)** ("utilize essa animação antiga aqui, acho que é suficiente"): 10 quadros `s2_chidori_eclipse_r4_{0..9}` (folha 263b), copiados de `_referencia/quadros` para `selo2/anim`. 14 fps, segurar {6:+71, 7:+71, 9:+59} ms: impacto (mão no chão) em 429 ms, total 916 ms. **chão fixo** (ajusteY -12): o salto fica desenhado no alto, como na imagem do usuário. A r5 (folha 294) ficou em `assets/characters/sasuke/_antigo/s2_chidori_eclipse_r5_folha294_2026-12-07.png`; brutos r5 continuam em `selo2/anim`.
- **Sasuke s2_chidori_eclipse, rev. 'muito rápido / deformações' (2026-12-07)**: 10 fps com pausas no q3 (+100), no impacto q6 (+200), no q7 (+100) e no q9 (+100) = **1500 ms**; impacto em 700 ms. Zoom 4–6×: o q8 da r4 tinha a mão da frente borrada em cima da asa → na subida entra o q1 (agachado); ilhas soltas de 1–5 px apagadas nos q0,2,5,6,7,8 (antes em `selo2/anim/_antigo/*_antes_pixels_soltos_2026-12-07.png`). Tira anterior: `assets/characters/sasuke/_antigo/s2_chidori_eclipse_r4_rapida_2026-12-07.png`. Frente 4 avisada da nova duração.
- **Sasuke s2_chidori_eclipse, rev. 'repete o pulo no fim' (2026-12-07)**: o q1 (agachado) que eu tinha posto na subida é a mesma pose de antes do pulo e parecia que ele ia pular de novo. Saiu: agora são **9 quadros** `[0,1,2,3,4,5,6,7,9]` a 10 fps, com pausas no q3 (+100), q6 (+200), q7 (+200) e q9 (+100) = **1500 ms**; impacto em 700 ms. No jogo (selo2 → modo eclipse → final), os 9 quadros tocam em sequência, sem repetir, e o console fica limpo. Tira anterior: `assets/characters/sasuke/_antigo/s2_chidori_eclipse_r4_agachado_repetido_2026-12-07.png`.
- **Kakashi kamui → 2000 ms (2026-12-07)**: `tools/personagens/mapa_kakashi.json` segurar `{"1":83,"4":1184,"5":150}` (era 3042 no q4) para a tira caber no golpe de 120 ticks da Frente 4. Tira anterior: `assets/characters/kakashi/_antigo/kamui_3858ms_2026-12-07.png`.

- **Pacote "efeitos profissionais" fx83–100 (2026-12-07, Frente 1)**: 18 folhas do ChatGPT (prompts em `docs/prompts_chatgpt_efeitos.md`, originais em `efeitos personagens/fx<n>. <chave>.png`), importadas com `tools/fx/importar_efeito.py` e registradas em `data/fx/assets.json`. Folha de contato: `efeitos personagens/_revisao_fx83_100.png`.
  - **Novas** (ainda sem golpe chamando, falta a Frente 4 ligar): `fx:rastro_soco` 64×48, `fx:rastro_chute` 96×64, `fx:rastro_giro` 128×48 laço, `fx:rastro_subida` 56×96, `fx:corte_espada_grande` 144×96 (Zabuza), `fx:cratera` 144×64 base, `fx:folhas_konoha` 112×64 base (Lee/Gai), `fx:explosao_ar` 112×96 (Zaku), `fx:sinos` 64×64 laço, `fx:anel_agulhas` 96×48 laço (Kin; só comentário no código), `fx:ar_corrente` 192×48 laço (Zaku; só comentário).
  - **Já chamadas, trocam sozinhas**: `fx:onda_som` (Dosu). **Refeitas no mesmo tamanho** (cópia da v1 em `assets/fx/_antigo/<chave>_v1_2026-12-07.png`): `fio`, `makibishi`, `sopro_fogo` (recorte manual pelos vãos, chama saindo da borda esquerda), `hosenka`, `rasengan_kyuubi` (agora vermelho-laranja com núcleo amarelo).
  - **Mantida a v1**: `fx:rasengan_mao` (a nova, reduzida a 16 px, perdia a espiral).
  - Ajustes: roxo tirado do `corte_espada_grande` (azul-prata) e do `anel_agulhas` (aço); `--semRosa` em cratera/folhas/explosão.
  - Download: o Chrome bloqueia downloads múltiplos; as imagens saíram num único `.tar` montado na página (`~/Downloads/nc_fx84_100.tar`).

- **Pacote do Itachi fx101–107 (2026-12-07, Frente 1)**: prompts em `docs/prompts_chatgpt_efeitos.md`, originais em `efeitos personagens/fx10x. <chave>.png`, contato em `efeitos personagens/_revisao_itachi_fx101_107.png`. Todos carregam no jogo, console limpo.
  - `fx:corvos_shuriken` 40×40, 6 q (corvo → penas → shuriken; q3–5 girando, centro fixo); roxo tirado (corvo preto, shuriken aço).
  - `fx:sharingan_giro` e `fx:mangekyo_itachi` 128×64, 4 q, laço (olho para corte de tela). Do Mangekyō havia 2 versões; ficou a A (a B está em `fx103. mangekyo_itachi_b.png`).
  - `fx:genjutsu_espiral` 64×128, 6 q, laço (espiral em volta do preso; rosa trocado por vermelho, penas cinza).
  - `fx:tsukuyomi_mundo` 640×360, 1 quadro (fundo do Tsukuyomi).
  - `fx:amaterasu` v2 (mesmo 64×80, 8 q, base; chama preta de verdade; v1 em `assets/fx/_antigo/amaterasu_v1_2026-12-07.png`) e `fx:amaterasu_queima` 48×56, 4 q, laço, base (fogo preso no corpo).
  - Pedido de código mandado à Frente 4: corvos→shuriken, corte de tela do genjutsu, Mangekyō + Tsukuyomi, mecânica do Susanoo e defesa com o escudo Yata.
  - **Susanoo no jogo (2026-12-08):** o usuário mandou 2 imagens próprias (`efeitos personagens/77. susanoo_usuario_fase1_esqueleto.webp` e `..._fase2_completo.webp`),
    que substituem a v4. Tamanho decidido pelo usuário: esqueleto ~220 px ("esse tamanho estava ótimo") e completo ~380 px (2026-12-08: "um pouco maior, não tem problema se a ponta da espada sumir"). Itachi 101.
    Tiras em `assets/characters/itachi/susanoo/*.png` (quadro 368×388, base na última linha, corpo em x 184), registradas no itachi.json como `susanoo_<nome>`.
    De verdade: surgir (28 quadros a 14 fps, ~2 s; animado no PixelLab animate_image_pixminimax, 4 gerações: 13 quadros de formação, costelas → coluna, braços, crânio → preenchimento → chamas; 12 quadros 'ganhando vida', ombros sobem, rugido com olhos brilhando, chamas explodem; 3 de passagem para o completo; brutos em assets/characters/itachi/susanoo/_pixellab/), parado (6, respiração de 2 px), sumir (10, a formação ao contrário). PROVISÓRIAS: escudo (empurrão) e
    corte/corte_sobe/soco/investida/magatama/selamento (estocada de 6 px), até existirem poses próprias. `fx:magatama` ainda falta. Scripts: tools/personagens/susanoo_base.py e susanoo_tiras.py (a pasta intermediária S aponta para o scratchpad da sessão; trocar antes de rodar de novo).
  - **Susanoo incompleto (esqueleto), 2026-12-08:** o usuário aprovou a formação do PixelLab (13 quadros: costelas → coluna → braços → crânio → chamas) como o surgir do esqueleto ("gostei de todo esse sprite"); o caminho pelo ChatGPT foi cancelado. Parado e combate do esqueleto feitos no PixelLab animate_image_pixminimax a partir do último quadro da formação (8 gerações): `susanoo_esq_surgir` (13, 12 fps), `esq_parado` (8, laço), `esq_soco` (12), `esq_garra` (12), `esq_escudo` (7, sem o quadro do clarão), `esq_agarrar` (12), 16 fps. Brutos em `_pixellab/esq_*`; montagem: tools/personagens/susanoo_esqueleto_tiras.py. Prévia: `efeitos personagens/_revisao_susanoo_esqueleto.gif`. Depois: `esq_sumir` (8, a formação ao contrário) e `esq_completar` (15, os 15 últimos quadros do surgir do completo: ganhar vida + passagem), 14 fps. A Frente 4 pôs a fase esqueleto no código (prefixo `esq_`, passagem PROVISÓRIA de 8 s). Regra decidida pelo usuário ("Pode fazer", 2026-12-08), como no anime: ativar abre o esqueleto; segurar um botão carrega chakra e completa (`esq_completar`); o completo gasta mais chakra e, abaixo de um limite, volta a esqueleto (`completo_voltar`, 4 q, 10 fps); chakra zerado → some (`esq_sumir`). Código com a Frente 4.
  - **Susanoo completo: golpes reais, 2026-12-08:** as 8 tiras provisórias (parado, corte, corte_sobe, soco, investida, magatama, selamento, escudo) foram trocadas por animações do PixelLab (`animate_image_pixminimax`, 8 gerações). O completo foi animado a 190 px e ampliado 2× para 380 px; monta com `tools/personagens/susanoo_completo_tiras.py`. Quadro **518×500**, eixo e base iguais aos do surgir. Contagens: parado 8 (8 fps, laço), corte 12, corte_sobe 10 (sem o arco de descida inicial), soco 12 (empurrão com o Yata), investida 12, magatama 12, selamento 12 (fica no último), escudo 5 (para no anel aceso), todos a 16 fps. Brutos em `susanoo/_pixellab/comp_*`, provisórias em `susanoo/_antigo/*_provisorio.png`. Revisão: `efeitos personagens/_revisao_susanoo_completo.gif` e `_revisao_susanoo_completo_no_jogo.png`. Testado 69/69. A Frente 4 recebeu os quadros de contato para ajustar `inicio/ativo`; o `fx:magatama` pode duplicar as magatamas que já estão na tira.
  - **Yasaka Magatama: efeitos, 2026-12-08 (aprovado):** `fx:magatama` (54×54, 6 quadros, laço: três magatamas ligadas por anel, girando) e `fx:magatama_impacto` (78×78, 6 quadros), desenhados em código por `tools/personagens/magatama_fx.py`. Os pares de magatama dos quadros 8-10 da tira `susanoo/magatama.png` foram apagados (`tools/personagens/susanoo_magatama_sem_pares.py`; antiga em `_antigo/magatama_com_pares.png`): dali em diante o projétil da Frente 4 mostra as magatamas, que perseguem inimigos diferentes e explodem ao acertar. Captura: `efeitos personagens/_revisao_magatama_no_jogo.png`.
  - **Susanoo (histórico):** v3 (ilustração, corpo de fogo) recusada pelo usuário em 2026-12-07; refeita como `efeitos personagens/77. ref_trans_itachi_susanoo v4.png` em pixel art do jogo (a partir do sprite real do Itachi), aguardando aprovação; as 10 tiras + `fx:magatama` só depois da aprovação (rascunho dos prompts no scratchpad da sessão).
  - **Ajustes do artefato "Jutsus do Itachi" (2026-12-08, Frente 1 = arte):** prompts 108–114 (`docs/prompts_chatgpt_efeitos.md`), folhas antigas em `assets/fx/_antigo/`.
    Corvos refeitos legíveis (poucos e grandes, contorno azul-acinzentado): `fx:corvo_voo` 56×40, `fx:corvos` 80×56, `fx:corvos_explosao` 104×112 base,
    `fx:corvos_redemoinho` 96×120 base, `fx:corvos_shuriken` 48×48. Novas: `fx:mangekyo_aura` 72×116 base laço (aura vermelha fina + 3 corvos girando, no lugar
    das bolinhas vermelhas no rosto) e `fx:hosenka_bola` 40×28 laço (bola de fogo com shuriken dentro; no projétil usar escala 1). Susanoo: Expansão nova
    `susanoo/expansao.png` (10 q, 518×500, PixelLab 2 gerações, bruto `_pixellab/comp_expansao/`, `python tools/personagens/susanoo_completo_tiras.py expansao`),
    registrada como `susanoo_expansao`; falta a Frente 4 pôr `"susanoo": "expansao"` no golpe. Mecânicas (clone de água, sem pulo, Tsukuyomi com clones,
    Gōkakyū da boca, contra sem fumaça) com a Frente 4. Depois: regravar o artefato.
- **Itachi, 2ª rodada do artefato (2026-12-08):**
  - Folhas `fx:agua_surgir` (8 quadros de 72×100) e `fx:agua_dissolver` (8 quadros de 72×96), âncora base, 14 fps, prompts 115 e 116. São o clone de água nascendo e se desfazendo, no Combo Uchiha e no Karasu Bunshin.
  - Anim `tsukuyomi_kunai`: cópia do ataque1 com a kunai clareada para prata, usada pelos clones do Tsukuyomi. Gerada por `tools/personagens/itachi_kunai_tsukuyomi.py`.
  - Os olhos vermelhos no Susanoo já tinham saído com o `olhosCodigo:false`. As gravações antigas eram de antes disso e foram refeitas.
  - Mecânica pedida à Frente 4: bola do Gōkakyū nascendo na boca, corvo que não gira, shurikens mais espaçadas, kunai e água no clone.
- **Itachi, 3ª e 4ª rodadas do artefato (2026-12-08, aprovadas pelo usuário: "os dois ficaram bons"):**
  - Tsukuyomi: tira nova `tsukuyomi_parado` (cópia do `parado` com kunai prateada na mão da frente; `tools/personagens/itachi_parado_kunai.py`) para os clones esperando; `tsukuyomi_kunai` passou a quadros `[2,1,1,2]` (a kunai fica sempre na mão que espeta; o q0 do ataque1 trocava de mão).
  - Kage Shuriken: os quadros de laço (3–5) do `fx:corvos_shuriken` tinham penas soltas e o desenho ~5 px fora do centro, e o `setAngle` girava tudo junto. Agora são só a estrela (30×29) centrada no quadro de 48 (`tools/personagens/corvos_shuriken_laco.py`; antes em `assets/fx/_antigo/corvos_shuriken_antes_laco_limpo.png`). A Frente 4 pôs `velGiro` 540 e `mira:"reta"`.
  - Lição: projétil girado por código precisa de quadro só com o objeto, centrado.
  - Artefato "Jutsus do Itachi" na versão 1796743760-edea; todos os cartões aprovados.

## 2026-12-08 — Efeitos de status (Frente 1)
- `src/combat/Status.js` (Frente 4) já chamava `fx:veneno`, `fx:gelo`, `fx:zzz` e `fx:paralisia` e citava `fx:molhado`, `fx:distracao` e `fx:surdez`, mas não havia folha (só a tinta do corpo). Saíram as 7, prompts 117–123 em `docs/prompts_chatgpt_efeitos.md`, originais em `efeitos personagens/117. veneno.png` … `123. surdez.png` (ChatGPT pelo navegador do app, 0 gerações do PixelLab).
- Importadas com o novo `tools/fx/status_celula.py`: grade fixa, a mesma caixa em todos os quadros (o movimento é mantido), e o desenho posto na altura do corpo numa célula presa aos pés (âncora base, laço), medida pelo genin (~84 px) e pelo adulto (~100 px).
  - `veneno` 36×80 (6 q, bolhas verdes subindo).
  - `gelo` 68×96 (4 q, cristais em volta do corpo, vazado no meio).
  - `zzz` 48×124 (6 q, Z acima da cabeça).
  - `paralisia` 64×94 (4 q, raios amarelos no contorno).
  - `molhado` 56×94 (6 q, gotas e poça).
  - `distracao` 36×118 (6 q, "?" acima da cabeça).
  - `surdez` 64×92 (4 q, ondas dos lados da cabeça).
- Prévia sobre o Naruto e o Itachi: `efeitos personagens/_revisao_status_fx.png`. No jogo, os 4 já ligados aparecem sozinhos (conferido com status aplicado nos bonecos e no Itachi); os outros 3 foram conferidos com `tocarFx`. O console fica limpo.
- Com a Frente 4:
  - pôr `molhado`, `distracao` e `surdez` no mapa `FX` do Status.js e aposentar as ondas desenhadas em código;
  - se quiser, subir o zzz, o "?" e a surdez pela altura da cabeça de cada um (`desenho.alturaCabeca`), porque a célula foi calibrada para ~92 px.

## 2026-12-08 — Revisão do Gaara (Frente 1)
- Artefato "Golpes do Gaara" (https://claude.ai/artifact/XdXSx853JuAmA8ak7DLKG7): 20 gravações no jogo (`docs/revisao_jutsus/gaara_*.webp`, página `gaara.html`); marcações em `revisao_jutsus/gaara__<chave>`.
- Problemas que vi: cúpula da Defesa Absoluta só até a cintura; pilar baixo; mão do Punho e braço de areia pequenos e escondidos pelas faíscas; caixão do Sōsō coberto pelas faíscas; rastros azuis padrão no giro baixo, aéreo e carga; aéreo com 1 quadro; vitória quase igual ao parado; avisos de chão escuros (círculo do pilar, retângulo do Ryūsa).
- Bug avisado à Frente 4: `fx:areia_onda` vira laço depois da Rajada (Projetil.js:94 + animFx cria a anim uma vez) e as ondas ficam presas no chão.
- Frente 4 corrigiu (tocarFolha com laço por chamada); conferi no jogo: Rajada → Investida/Ryūsa sem ondas presas, console limpo.

## 2026-12-08 — Gaara v2: tudo com areia (Frente 1)
- Pedido do usuário no artefato: todo golpe com areia, à altura do corpo; cúpula cobrindo o Gaara; pilar, braço, casulos e ondas maiores; Funeral ≠ Caixão; aviso do Ryūsa melhor; areia na vitória.
- Pesquisa: `docs/pesquisa_gaara_golpes.md`. Prompts 124–140 em `docs/prompts_chatgpt_efeitos.md`. Originais em `efeitos personagens/124.`…`140.`
- Importador: `tools/fx/areia_gaara.py`. Usa grade fixa e uma caixa única por folha; âncora `celula` = encostado à esquerda e centrado na vertical.
- Folhas novas: `areia_chicote2`, `areia_punho`, `areia_garra`, `areia_estouro`, `areia_rasteira`, `areia_lanca`, `areia_rajada`, `areia_funeral`, `areia_aviso`, `areia_surfe`, `areia_redemoinho`.
- Folhas refeitas: `areia_chicote`, `areia_onda`, `areia_cupula`, `areia_mao`, `areia_pilar`, `areia_caixao`. As versões antigas estão em `assets/fx/_antigo/<chave>_v1.png`.
- A ligação (`data/golpes/gaara.json`, vitória) ficou com a Frente 4, que já recebeu as especificações. Depois disso, regravar o artefato "Golpes do Gaara".

## 2026-12-11 — Zaku e Dosu: os 31 golpes marcados "Ajustar"
- **Animações novas** (corpo pelo ChatGPT, folhas 3xx em `efeitos personagens/`, importadas com `tools/personagens/importar_gpt_linhas.py` + `novas_anims_gpt.py`):
  `corrida_ataque`, `aereo`, `bote`, `giro_baixo`, `chute_forte`, `carregar`/`carregar_laco`, `vitoria` nos dois. O Dosu usa `tools/personagens/mapa_dosu_basicas.json`
  (o `mapa_dosu.json` é agrupado); o `montar_soltos.py` ganhou `--mapa`.
- **Efeitos novos** (ChatGPT, folhas 336–351; importador `tools/fx/vento_som_zaku_dosu.py`, que corta pelos vãos e usa as âncoras `celula`, `celula_rel`, `centro` e `base`):
  - Zaku: `fx:zaku_sopro_palma`, `zaku_zankuha`, `zaku_zankukyokuha`, `zaku_explosao_chao`, `zaku_bala_ar`, `zaku_impacto_ar`, `zaku_corrente`, `zaku_estouro`, `zaku_carga_chao`.
  - Dosu: `fx:dosu_pulso_som`, `dosu_kyomeisen`, `dosu_aneis`, `dosu_projetil_som`, `dosu_impacto_som`, `dosu_estouro`, `dosu_carga_chao`.
- **Tiras especiais limpas** (só o corpo; as originais estão em `assets/characters/<id>/_antigo/<anim>_com_efeito_azul.png`):
  - Zaku: explosao_pressao, zankuha, zankukyokuha, combo_pressao, impulso_rajada (sem o chute final), bombardeio_aereo, pa_corrente, pa_final.
  - Dosu: ressonancia, kyomeisen, combo_ressonancia, ruptura_auditiva, onda_frequencia, rm_pulso (agora o soco do kyomeisen em laço), rm_final.
  - Nos quadros em que o efeito cobria o corpo, entrou a pose limpa vizinha.
- A Frente 4 ligou os 16 efeitos em `data/golpes/{zaku,dosu}.json` (baterias verdes, console limpo). Também pôs o pulso de som no ataque1/ataque2 do Dosu.
- **Regravado e republicado (rodada 2):** 33 gravações novas (os 31 + ataque1/ataque2 do Dosu) no artefato "Golpes do Zaku e do Dosu".
  As gravações antigas estão em `docs/revisao_jutsus/_antigo_zaku_dosu_v1/`. No banco, o status dos 31 foi zerado, e a nota antiga ficou em `nota_v1`.
- **Falta:** o usuário validar a rodada 2. O pulso de som do ataque1 do Dosu ficou pequeno; se ele reclamar, a Frente 4 aumenta.

### 2026-12-11 — Zaku e Dosu, rodada 2 (14 ajustes do usuário)
- Feito na Frente 1:
  - a carga dos dois agora usa a anim de defesa (`carregar` e `carregar_laco` apontam para a folha `defesa`);
  - o ataque1 do Zaku foi refeito com o braço esticado de verdade;
  - o jato azul pintado na `propulsao_ascendente` foi retirado;
  - os pontos da mão foram medidos por quadro em 13 anims;
  - o secreto do Dosu ganhou 3 VFX exclusivos: `fx:dosu_rm_aura`, `fx:dosu_rm_domo` e `fx:dosu_rm_canhao` (folhas 352–354 do ChatGPT).
  - Os antigos estão em `_antigo/`. Console limpo.
- Pedido à Frente 4 (nota `zaku_dosu_rodada2_para_frente4.md`):
  - efeito saindo da mão (`naMao`);
  - vento branco da propulsão;
  - ligar os VFX do secreto.
- Frente 4 ligou tudo (naMao, propulsão, secreto com dano 120). Os 14 golpes foram regravados e o artefato republicado (versão 1797039338-1f11, cartões v:3; gravações antigas em docs/revisao_jutsus/_antigo_zaku_dosu_v2/). Falta: o usuário validar.

### 2026-12-11 — Zaku, secreto "Pressão Absoluta" refeito (rodada 3)
- VFX exclusivos do ChatGPT (folhas 355–357): `fx:zaku_pa_corrente` (corrente em espiral, 300x64), `fx:zaku_pa_aura` (redemoinho, 104x150), `fx:zaku_pa_canhao` (canhão de ar, 330x120; o quadro de pico teve a borda reta recortada em nuvens; original em `assets/fx/_antigo/zaku_pa_canhao_v1.png`).
- Frente 4 ligou: sopro nasce na mão [35,69] (`sopro.folhaX`), aura atrás do corpo, cena escura, canhão na mão [56,72] com clarão, dano final 120.
- Regravado e republicado no artefato (versão 1797040629-3196, cartão v:3; gravação antiga em `docs/revisao_jutsus/_antigo_zaku_dosu_v3/`). Falta: o usuário validar.

## 2026-12-11 — Zaku e Dosu aprovados; revisão dos 4 iniciais
- O usuário aprovou todos os golpes do Zaku e do Dosu (rodada 3).
- Naruto, Sasuke, Sakura e Iruka: 114 golpes gravados no jogo (`docs/revisao_jutsus/<id>_*.webp`, roteiro `tools/revisao/roteiro_iniciais.js`)
  e revisados quadro a quadro (dois revisores + conferência). Há 4 artefatos para o usuário marcar Bom/Ajustar (slugs na memória `artefatos-golpes-iniciais`).
- Achados de arte/VFX (Frente 1): golpes deitados (Voadora dupla, Arremesso de Clone e o pulo do Manto do Naruto; a Investida Alada do Selo 2),
  secretos sem cara de supremo (Gamabunta, Fúria da Kyūbi, Predição, Eclipse), Sharingan e amplificação da Sakura sem sinal visual
  (ou com sinal manchado), armadilha da Sakura invisível, anel do Kai largo demais, barreira do Iruka retangular, fio do Sasuke de 1 px.
- Pedidos de código à Frente 4 (9 itens) na nota `iniciais_revisao_para_frente4.md`.
- Próximo passo: esperar as marcações do usuário e então fazer o lote de refação (ChatGPT + PixelLab, com estimativa antes).
- A Frente 4 ligou 8 dos 9 pedidos: os 4 secretos escurecem e têm pico de tela, o Eclipse tem transição na volta, a Predição tem aura e olho, o Gamabunta fica abaixo
  do placar, a Prisão das Asas alcança 85 px, os fios atravessam, a ilusão das pétalas não conta golpe e os recuos param na borda. Regravei os 9 golpes
  (as gravações antigas estão em `docs/revisao_jutsus/_antigo_iniciais_v1/`) e republiquei os artefatos com o cartão "Ajustado no código" + "Ainda falta".
  Pendente na Frente 1: o VFX supremo dos 4 secretos e a arte dos golpes deitados.

## 2026-12-12: iniciais, rodada 2 (Iruka, Sakura, Sasuke), lado da arte
- **Sasuke**:
  - guarda (`parado`) reduzida a 0,80; era a causa do "fica menor entre os quadros". Vale nas duas skins.
  - Selo 2: asa presa no `s2_ataque3`; tira nova `s2_ataque4` (pixminimax af6c25d6).
  - Chidori: agacha na pose da carga; `chidori_correr` nova com a mão baixa (pixminimax c5e0d485).
  - Shishi Rendan completo, com 21 quadros (pixminimax cda2b7bf no trecho do ar).
  - Rasteira sem o quadro deitado.
- **FX**: `selo_aura` sem o buraco em forma de gente; `fio` refeito (dois fios de aço + kunai). Os antigos estão em `assets/fx/_antigo/`.
- **Iruka**: anim `fuma_lancamento` (usa o `fx:fuuma`).
- **Sakura**: anims provisórias `kawarimi_some`, `kawarimi_golpe` e `kunais_aereas`; `ilusao_petalas` mais lenta.
  - As manchas da amp Controle eram o Desgaste com vida a 15% no roteiro de gravação; o roteiro foi corrigido.
- **Código**: pedido à Frente 4 em `iniciais_rodada2_para_frente4.md` (pasta de notas): pontos de boca e de mão, tempos do Shishi, golpes novos, Predição sem os efeitos do Itachi.
- **Falta**: VFX próprio do secreto Predição; regravar e republicar os 3 artefatos depois do código da Frente 4.

## 2026-12-12 — Hokages do Edo Tensei (Orochimaru)
- `hashirama` e `tobirama` (invocacao: true, em data/inimigos.json): parado (8q) e jutsu (9q), 160x128, ~100 px, pés y=124. Referências: efeitos personagens/258 e 259. ~27 gerações no PixelLab.
- Efeitos do ChatGPT: `fx:edo_caixao` (260), `fx:mokuton_raizes` (261), `fx:tobirama_onda` (262), `fx:edo_desfazer` (263).
- Falta: a Frente 4 trocar as silhuetas do FigurasEdo por essa arte; depois gravar o secreto para revisão.

## 2026-12-12 — Orochimaru jogável: animações que faltavam
- 8 gerações no PixelLab (pixminimax, a partir do quadro 0 da guarda): `corrida_ataque` (6), `aereo` (5), `bote` (6, em pé),
  `giro_baixo` (6), `chute_forte` (6), `carregar` (4, selo de mão, com `carregar_laco`), `jutsu` (8, selos e palma estendida), `vitoria` (8, risada).
- Limpeza: tirei os quadros com arco de golpe pintado (corrida src3, chute src4), deixei os pés em y=124 (menos no aéreo) e removi as manchas soltas.
- `retrato.png` 128×128 recortado da referência `efeitos personagens/54. ref_orochimaru.png`, sem a franja magenta.
- Ligado em `data/characters/orochimaru.json`. Console limpo; simular(20) sem erro. A Frente 4 recebeu as chaves, os quadros de contato e os pontos da mão.

### 2026-12-12 — Orochimaru completo gravado + Manda (2º secreto)
- Usuário aprovou os 7 golpes básicos novos e pediu (1) ver o Orochimaru completo e (2) um 2º secreto: Kuchiyose: Manda.
- Página "Golpes do Orochimaru" (artefato b2ad8200-4820-4a60-996d-1391256d8ce8): 24 gravações (combo, 9 básicos, 8 técnicas,
  movimento, carga, dano, Regeneração, vitória, KO, Edo Tensei); marcas na coleção `revisao_jutsus` (`orochimaru__*`). Gerador:
  scratchpad `gerar_oro_completo.py`. Observação posta na página: a Regeneração não tem efeito visual ao ligar.
- Manda: 3 poses no ChatGPT na mesma escala (`efeitos personagens/264–266`, cópias em `assets/characters/manda/_referencia/`),
  convertidas em pixel art 1x por script (recorte do ciano, BOX, paleta comum de 64 cores, contorno escuro). Tiras 592x264:
  parado (balanço, 8), chegada (sobe do chão, 6), bote (erguida→recuo→bote, 3), saida (6). `data/characters/manda.json`,
  `manda` em `data/inimigos.json`. 0 gerações do PixelLab.
- Pendente: Frente 4 ligar o secreto em data/golpes/orochimaru.json (pedido mandado com a linha do tempo); depois gravar e publicar.

### 2026-12-12 — Orochimaru rodada 2 (notas do usuário na página de revisão)
- **Manda v2:**
  - Quadros de 616×264, origem no centro do rolo (0.3119/0.9848).
  - Bote com 4 poses (ergue, recua, meio, bote) e anim [0,1,2,3,2,0].
  - Animação nova `varredura` (cauda varre rente ao chão até +218 px).
  - Referências do ChatGPT 267–269 em `efeitos personagens/`; v1 em `assets/characters/manda/_antigo/`.
- **Serpente Gigante** (`fx:orochimaru_gigante_morder`): serpente marrom sem chão de terra.
  - Refs 270–272. Quadro 228×150, 8 quadros, bote no quadro 4.
  - A antiga está em `assets/fx/_antigo/orochimaru_gigante_morder_v1_terra.png`.
- **Prisão de Serpentes → Fūton: Daitoppa:**
  - Anim `orochimaru:daitoppa`: PixelLab, 1 geração a partir do quadro de selo, com os riscos de vento apagados do sprite.
  - Fx `fx:orochimaru_daitoppa` (ref 273): 160×96, 6 quadros, ponta do vento na borda esquerda, na boca (x+dir·30, 76 px acima dos pés).
- **Regeneração:** fx `fx:orochimaru_regeneracao` (ref 274), 128×128, 6 quadros, âncora base. Flocos de pele e faíscas verdes em volta do corpo.
- Pendente: a Frente 4 ligar tudo (nota `orochimaru_rodada2_para_frente4.md` nas side-session-notes). Depois, gravar e atualizar a página b2ad8200.
- 2026-12-12, mais tarde: a Frente 4 ligou tudo (Orochimaru 116/116, Manda 15/15).
  - Gravações novas: `orochimaru_sequencia_baixo` (Daitoppa), `sequencia_cima_pulo`, `amp_regeneracao` e `secreto_manda`.
    A Manda foi gravada com o Orochimaru em x=310: a câmera fica presa em 97 na onda 1, e com x=200 o rolo saía da tela.
  - Página b2ad8200 republicada com 25 golpes. Gerador: scratchpad `gerar_oro_completo2.py`.
  - As marcas "Ajustar" antigas dos 3 refeitos continuam na coleção, à espera de o usuário marcar de novo.
- Regeneração regravada sem o modo teste: o pulso verde, a pele e as faíscas aparecem. A página foi republicada.

### 2026-12-12 — Orochimaru aprovado; página da Kin
- O usuário aprovou a Regeneração regravada e o Orochimaru inteiro.
- **Kin:** as 20 gravações no jogo estão na página "Golpes da Kin" (82cf2720): combo, 3 ataques, investida, aéreo, os 8 jutsus, movimento, carga, dano, vitória, KO e o secreto Sinfonia da Ilusão. Aguardando as marcações do usuário.
- `roteiro_iniciais.js`: a amplificação passou a ser ligada sem `teste`, para que o efeito "ao ligar" apareça na gravação.

### 2026-12-12 — Kin aprovada; página do trio da Chuva
- Usuário aprovou a Kin. Trio da Chuva (Oboro, Kagari, Mubi) gravado no jogo: 24 gravações `docs/revisao_jutsus/{oboro,kagari,mubi}_*.webp`
  (movimento, combo, ataque1, ataque2, jutsu, especial, dano_caido, ko). Página `docs/revisao_jutsus/inimigos_chuva.html`
  (`gerar_artefato_inimigos.py inimigos_chuva oboro kagari mubi`), artefato "Golpes do trio da Chuva" (be5300c8…, db declarado).
- Efeitos conferidos nas gravações: kunai do Oboro, espiral e clones roxos da Kagari, senbons e chuva de agulhas (com aviso no chão) do Mubi.
  Os três dividem os mesmos nomes de golpes básicos (estocada de kunai / chute frontal), com tiras próprias.
- Armadilha: um recorte meu da gravação com caixa fixa (180,170,500,320) parecia "sem efeito"; o efeito estava fora do recorte. Conferir sempre a `_folha.png` inteira.

### 2026-12-13 — Trio da Chuva aprovado; página completa do Kakashi
- Usuário aprovou o trio da Chuva. Próximo jogável sem página completa: Kakashi (só tinha os secretos). 24 gravações `docs/revisao_jutsus/kakashi_*.webp`
  (roteiro_iniciais com x+100), página `docs/revisao_jutsus/kakashi.html` (scratchpad `gerar_kakashi.py`, modelo da Kin),
  artefato "Golpes do Kakashi" (92681ede…, db declarado). Gravações antigas dos secretos em `docs/revisao_jutsus/_antigo_kakashi_secretos/`.
- Regravados: Raiton Kage Bunshin (x=340, bonecos a +20/+55: o clone explode no lugar onde ele estava; com bonecos a +110 não acertava)
  e Raijū Tsuiga (x=240, bonecos a +170/+230, para o lobo de raio aparecer correndo).
- Visto e anotado na página: Sharingan e Mangekyō só mostram aviso e barra no HUD (`fx: null`; nenhum efeito no olho nem no corpo).
- Armadilha: depois do `ko` a cena fica morta (estado preso em "golpe"); para regravar, recarregar a página e refazer `ncCap.iniciar()`.

## 2026-12-13 — Kakashi, rodada 2: efeitos próprios, raio no clone, olhos na tela

O que o usuário pediu na página "Golpes do Kakashi":
- clone do Raiton Kage Bunshin sem raio e explosão comum;
- Sharingan e Mangekyō sem imagem na tela;
- efeitos azuis genéricos nos golpes.

O que foi feito:
- **8 folhas novas no ChatGPT** (prompts 275–282 em `docs/prompts_chatgpt_efeitos.md`; originais em `efeitos personagens/`), importadas com `tools/fx/kakashi_vfx.py`:
  - `fx:kakashi_rastro_soco`, `fx:kakashi_rastro_chute`, `fx:kakashi_rastro_giro`: prata e branco, com faíscas amarelo-claras;
  - `fx:kakashi_carga`: poeira cinza e faíscas no chão;
  - `fx:kakashi_clone_raio`: aura em laço no clone;
  - `fx:kakashi_raio_explosao`;
  - `fx:kakashi_sharingan_olhos`, `fx:kakashi_mangekyo_olhos`: close dos olhos, 180×72, 4 quadros, como o `predicao_olhos` do Sasuke.
  - O 281 foi refeito mais perto (o primeiro virou `281a`). Nos olhos, o importador não apaga "linhas de grade", porque a faixa da bandana era apagada.
- **Ligação por dados em `data/characters/kakashi.json`:** `rastros`, `fxCarga`, `amplificacoes.<x>.corteTela`, `golpes.sequencia_pulo.cloneExplosivo.explode.fx` e `.aura`.
- **Código da Frente 4:** fez a aura do clone em `TecnicasKakashi.js`, a pedido (nota `kakashi_rodada2_para_frente4.md`).
- **Página republicada:** regravei 8 golpes e republiquei a página (versão 1797132969-d490). Os 8 regravados foram combo, ataque3, corrida, aereo, carregar_defesa, sequencia_pulo, amp_sharingan e amp_mangekyo.
  - Apaguei do db as 3 marcas "Ajustar" para nova revisão.
- **Rodada 3 (2026-12-13):** o usuário apontou que o olho do Mangekyō era o do Itachi (cata-vento preto cheio).
  - Refiz o olho com o padrão do Kakashi: três lâminas finas e curvas saindo de um anel em volta da pupila, com o vermelho aparecendo entre elas.
  - Nova imagem: `282. kakashi_mangekyo_olhos.png`; a errada ficou como `282a`, e a folha velha em `assets/fx/_antigo/`.
  - Regravei `amp_mangekyo` e republiquei a página (versão 1797133462-56ca).
- **Rodada 4 (2026-12-13):** o usuário também recusou a segunda versão (lâminas finas).
  - Agora o padrão é desenhado por código, a partir do desenho oficial da Narutopedia (o Mangekyō do Kakashi é o mesmo do Obito): três braços pretos largos do centro até a borda, um anel preto cortando os três e o centro vermelho.
  - Script: `tools/fx/mangekyo_kakashi.py <origem> <destino>`. Ele pinta o padrão dentro da íris de cada quadro, girando 30° por quadro, e preserva as pálpebras.
  - Origem nova: `282c` (copiada para `282`). A folha anterior está em `assets/fx/_antigo/kakashi_mangekyo_olhos_v2.png`.
  - Regravei `amp_mangekyo` e republiquei a página (versão 1797135114-fe0e).
- **Aprovado (2026-12-13):** o usuário aprovou o Kakashi inteiro. Próximo: Haku jogável.

## 2026-12-13 — Haku jogável: página de revisão (Frente 1)
- Gravei os 21 golpes do Haku no jogo: combo, ataque1–4, os 8 jutsus e técnicas, movimento, carga, dano, vitória, nocaute e o secreto Makyō Hyōshō.
- Página: https://claude.ai/artifact/42YvBeoWKKDBxb2dGcKyf8 (com banco de marcas). Aguarda a revisão do usuário.
- Depois vêm Zabuza e Mizuki: hoje só têm páginas de chefe ou inimigo.

## 2026-12-13 — Neji, Shino e Kankurō: guardas únicas do anime (Frente 1)
- Plano dos três novos jogáveis: `docs/neji_shino_kankuro_jogaveis.md`. A mecânica da marionete foi combinada com a Frente 4: o Karasu é uma entidade presa ao Kankurō, como a Manda.
- Usuário: "todos eles estao com poses iguais, cada um precisa ter sua pose unica igual ao do anime". Guardas novas pelo ChatGPT, com a guarda antiga anexada 6×. São 0 gerações do PixelLab.
  - Neji: postura do Jūken, base larga e agachada, palma da frente estendida e a de trás erguida. Folha `283.`, 70 px agachado.
  - Shino: em pé, mãos nos bolsos do casaco. Folha `284.`, 87 px.
  - Kankurō: dedos em garra puxando fios, sem o embrulho nas costas, porque o Karasu luta fora dele. Folha `285b.`.
    - A `285.` saiu com a folha de Konoha na bandana e foi corrigida na mesma conversa para o símbolo da Areia.
    - Usa 86 px e a paleta da guarda antiga mais 3 roxos da pintura do rosto. O filtro de franja tirava esses roxos; a correção está em `efeitos personagens/kankuro/importar_ataques_gpt.py`.
- Brutos em `efeitos personagens/<id>/anim/guarda_gpt_*.png`, com os pés alinhados (±1 px).
  - Tira de 4 quadros 224×176, pé em 168: `assets/characters/<id>/_referencia/guarda_gpt_tira.png`, com GIF.
  - Comparação antes/agora: `docs/guardas_neji_shino_kankuro_2026-12-13.png`.
- As guardas antigas ficam onde estavam (`parado_tira_estilo_naruto.png`). Falta o usuário aprovar as novas; depois vêm os básicos no PixelLab a partir delas.

## 2026-12-13 — Neji jogável: básicos (Frente 1)
- O usuário aprovou as 3 guardas novas ("Aprovadas, seguir").
- Básicos no PixelLab: pixminimax a partir do quadro 0 da guarda, em 160×128 com o pé em y=120 e o centro em x=72. Foram **18 gerações**: 15 animações, mais o aéreo refeito no ar, o ataque4 refeito com duas palmas e o `levantando` (do caído até a guarda).
  - Jobs em `efeitos personagens/neji/pl/jobs.txt`; brutos em `assets/characters/neji/_referencia/quadros/`.
  - Mapa em `tools/personagens/mapa_neji.json`, montado com `montar_soltos.py neji --json`.
- Combo de 4 palmas: `ataque1` palma única, `ataque2` palma baixa, `ataque3` duas palmas empilhadas, `ataque4` empurrão de duas mãos.
  - A palma baixa veio da 1ª tentativa do aéreo, que saiu no chão.
- O `caido` usa `caidolimpo_*`: tirei os arcos brancos de golpe que o gerador pintou nos quadros 3 e 4.
- Arquivos novos:
  - `data/characters/neji.json` (herda `genin`).
  - `retrato.png`, recortado da referência 46.
  - Entrada em `data/roster.json → personagens` (ryo 1800, saiu de `planejados.loja`).
- Testado em `campo_treinamento`: simular(30) sem erro no console, com combo de 7.
- Prévia animada: `docs/neji_basicos_2026-12-13.gif`. A Frente 4 recebeu as chaves e os quadros de contato (nota `neji_basicos_para_frente4.md`).
- Falta: golpes únicos e efeitos do Neji, os golpes em `data/golpes/neji.json` (com a Frente 4), e depois o Shino e o Kankurō.
- **Revisão de anatomia (1 personagens-revisor, 2026-12-13): APROVADO COM AJUSTES.**
  - Ajustes feitos, com +3 gerações (21 no total do Neji):
    - `andar` e `correr` refeitos (`*_v2`): pernas sem cruzar, corrida na mesma altura.
    - `dano` refeito (`dano_v2`): o cabelo tinha virado curto e espetado.
    - Queda sem o quadro de ponta-cabeça.
    - `aereo` sem quadros repetidos.
    - `levantando` e `vitoria` com o pé na linha 124.
  - Sobrou, leve: mãos em garra no `ataque2`, mãos juntas num bloco na `defesa`.
  - Retestado: simular(30) sem erro.

## 2026-12-13 — Neji: golpes únicos e efeitos (Frente 1)
- **9 tiras no PixelLab:** pixminimax a partir da guarda, **12 gerações**. Foram 9 de primeira, e a investida, as 64 e as 128 Palmas foram refeitas porque mal se mexiam ou vinham com uma mão gigante pintada.
  - Tiras: `kaiten`, `palmas4`, `palmas16`, `palma_ascendente`, `ruptura`, `investida_trigramas`, `kusho`, `palmas64`, `palmas128`.
  - As sequências de palmas usam vai-e-volta montado no `mapa_neji.json` (quadros repetidos de propósito).
- **3 efeitos em folhas do ChatGPT** (originais em `efeitos personagens/286–288`):
  - `fx:kaiten`: cúpula de listras de chakra com vãos, 132×100, base.
  - `fx:kusho`: onda de anéis de ar, 112×80, centro.
  - `fx:campo_trigramas`: elipse no chão com os 8 trigramas e o yin-yang, 176×48, base.
- Testado: as 29 animações `neji:*` e as 3 texturas carregam, e simular(20) roda sem erro no console.
- Prévia: `docs/neji_golpes_unicos_2026-12-13.gif`.
- Tabela para a Frente 4 (contatos, ponta da mão e onde pôr cada efeito): nota `neji_golpes_unicos_para_frente4.md`.
- Atenção: o ChatGPT do Chrome é dividido com a Frente 2. O rascunho dela entrou duas vezes no meu pedido. Além disso, o receptor 8097 dela caiu no meio do trabalho, e subi um meu só para a última imagem.
- Falta: Byakugan (veias nos olhos, por código).
- Revisão de anatomia (1 revisor): **aprovado com ajustes**.
  - A palma ascendente foi refeita (+2 gerações; a 1ª saía de costas e com um arco pintado). A boa é a `ascendente_v3`.
  - Investida, ruptura e kūshō foram encurtadas no mapa (saíram o quadro sem braços e os quadros congelados).
  - Ficaram como estão: o Kaiten (giro completo, coberto pela cúpula) e o dedo apontando nas 16 Palmas (lê como os dois dedos do Jūken).
  - Total dos golpes únicos: 14 gerações.
- Página de revisão "Golpes do Neji" (22 gravações no jogo, com os golpes ligados pela Frente 4): https://claude.ai/artifact/9VncBa3duhaGS9S5ZrkpL4 — fonte `docs/revisao_jutsus/neji.html`, roteiro `tools/revisao/roteiro_neji.js`.

## 2026-12-13 — Neji v2: tamanho e golpes refeitos (Frente 1)
- O Neji estava menor que os genin (anda com 75 px): todas as tiras foram aumentadas 1,15× com os pés no lugar (`escala` em `tools/personagens/mapa_neji.json`); agora anda com 86 px (Naruto 84).
- Poses novas no PixelLab (+4 gerações): `byakugan` (selo), `palma_ascendente` (salto), `ruptura` (estocada de dois dedos), `investida_trigramas` (empurrão duplo) e `palmas_final`. As antigas ficam em `assets/characters/neji/_antigo/`.
- 8 efeitos novos feitos no ChatGPT (`efeitos personagens/289.`–`296.`): `fx:palma_ascendente`, `fx:ruptura`, `fx:investida_trigramas`, `fx:palma_impacto`, `fx:palmas_final`, `fx:campo_trigramas_grande`, `fx:kaiten_gigante`, `fx:byakugan_corte`.
- A Frente 4 ligou o contador das 64, o 128 mais longo e em área e o 2º secreto "Kaiten Supremo" (I+O, ↓, ↓, L).
- A página "Golpes do Neji" foi regravada inteira (23 gravações; os 6 golpes refeitos aparecem marcados como "refeito").

## 2026-12-13 — Shino jogável (Frente 1)
- Arte: 28 animações a partir da guarda (mãos nos bolsos) no PixelLab (22 gerações; `efeitos personagens/shino/pl/jobs.txt`), mapa `tools/personagens/mapa_shino.json`, retrato, entrada no `data/roster.json` (ryo 1100). Revisor de anatomia: APROVADO COM AJUSTES → `corrida_ataque` refeito (casaco em "tubo") e `dano` sem o quadro com impacto pintado.
- Efeitos de insetos no ChatGPT (folhas `297.`–`305.`): `fx:enxame`, `fx:explosao_insetos`, `fx:coluna_insetos`, `fx:armadilha_insetos`, `fx:nuvem_insetos`, `fx:mushi_dama`, `fx:bunshin_insetos`, `fx:infestacao` (secreto) e `fx:drena_chakra`. Golpes ligados pela Frente 4 (`data/golpes/shino.json`, `src/combat/TecnicasShino.js`).
- Página de revisão "Golpes do Shino" (20 gravações no jogo): https://claude.ai/artifact/DawhykEqrhzt685Gu5q94W — fonte `docs/revisao_jutsus/shino.html`, roteiro `tools/revisao/roteiro_shino.js`.

## 2026-12-13 — Kankurō jogável com marionete (Frente 1)
- Arte com base no PixelLab e poses do GPT, revisada quadro a quadro:
  - Kankurō em 160x128, com as tiras novas `controlar` e `puxar`;
  - Karasu em 224x160, com 13 tiras mais `desmembrar` em 320x160;
  - Kuroari em 224x160 (`parado`, `prender`, `preso`).
- Mapas em `tools/personagens/mapa_{kankuro,karasu,kuroari}.json`.
- Efeitos do ChatGPT:
  - `fx:agulha_veneno` (folha 309);
  - `fx:nuvem_veneno` (folha 310);
  - `fx:kiki_ippatsu` (folha 311, lâminas recoloridas para aço).
- Código da Frente 4 (`TecnicasKankuro.js`). A entrega com os quadros de contato, os pontos dos fios e as bocas está na nota `kankuro_arte_para_frente4.md`.
- Página de revisão "Golpes do Kankurō" com 21 gravações: https://claude.ai/artifact/Tv1BQFzAPUiXbN6m6ExP6M

### 2026-12-13 (tarde) — Kankurō: 8 ajustes do usuário (Frente 1 arte + Frente 4 código)
- Karasu: `ataque4` refeito (giro completo, PixelLab job 872fe2b5; antigo em `_antigo/ataque4_giro_fraco_v1.png`), `combo_laminas` (b9552455), `aereo` (2efacded, q5 de cabeça para baixo tirado), `vitoria` (c6a559c6), `desmembrar` v2 (folha 313 do ChatGPT, 8 q, peças avançam; v1 em `_antigo/desmembrar_v1_fraco.png`).
- Kankurō: `correr_controlando` (e1660aaf): corre segurando os fios; na corrida e no aéreo quem bate é o Karasu.
- Secreto Kiki Ippatsu refeito como no anime: `kuroari/kiki_ippatsu.png` (folha 312 do ChatGPT, 8 q 224x192, importador `efeitos personagens/karasu/importar_kiki.py`).
- Agulhas saem de `bocas.agulhas` (código da Frente 4). Regravados os 8 e a página "Golpes do Kankurō" republicada (versão 1797177190-6157).

## 2026-12-13 — Hinata jogável (Frente 1)
- Guarda do Jūken nova pelo ChatGPT (folha `314.`, importada a 77 px agachada: `efeitos personagens/hinata/importar_ataques_gpt.py`). As 28 animações saíram dela no PixelLab (~27 gerações; `efeitos personagens/hinata/pl/jobs.txt`). Mapa: `tools/personagens/mapa_hinata.json`.
- Limpeza dos efeitos que o PixelLab desenhou no corpo: `efeitos personagens/hinata/limpar_brutos.py` grava cópias `*L_*`/`*M_*` e não mexe nos originais. Os retoques finos ficam em `apagar`/`semCor` no mapa.
- Revisor de anatomia: rodada 1 REPROVADO, rodada 2 APROVADO COM AJUSTES. Ajustes feitos:
  - `defesa_circular` e `aereo` refeitos;
  - `rokujuyon` sem as mãos gigantes;
  - `dano`/`caido` sem sangue;
  - faíscas tiradas de `palma_area`/`ataque3`;
  - `pouso` com o pé no chão.
- Efeitos do ChatGPT (folhas `315.`–`322.`): `fx:hinata_rokujuyon`, `fx:hinata_palma_impacto`, `fx:hinata_onda_palmas`, `fx:hinata_palma_ascendente`, `fx:hinata_tenketsu`, `fx:hinata_investida`, `fx:hinata_defesa_circular`, `fx:hinata_byakugan`.
- `data/characters/hinata.json` com retrato próprio; entrada em `data/roster.json` (ryō 900). Sem secreto nem forma, conforme o DESIGN §4.14.
- Golpes: com a Frente 4 (nota `hinata_arte_para_frente4.md`).
- Página de revisão "Golpes da Hinata" (20 gravações no jogo): https://claude.ai/artifact/FgmxmFi4iDGptgj5tF8Qti — roteiro `tools/revisao/roteiro_hinata.js`.
- Secreto da Hinata (a pedido do usuário): Jūho Sōshiken — Punhos dos Leões Gêmeos (I+O, ↓, →, L). Tira `assets/characters/hinata/secreto.png` (16 quadros), efeitos `fx:hinata_leao`, `fx:hinata_leoes_forma`, `fx:hinata_leoes_impacto` (folhas 323–325 em `efeitos personagens/`). Código pela Frente 4 (`leoes_gemeos`). Gravado e incluído na página de revisão.
- **Aprovada (2026-12-13):** o usuário aprovou a Hinata inteira ("perfeita a hinata"). Próximo: Zabuza jogável.

## 2026-12-13 — Zabuza jogável: página de revisão (Frente 1)
- Gravei os 21 golpes do Zabuza no jogo (roteiro `tools/revisao/roteiro_zabuza.js`): combo, ataque1–3, corrida, aéreo, as 8 técnicas, Kirigakure, o secreto Assassinato Silencioso, movimento, carga, dano, vitória e nocaute. Todos os golpes acertam.
- Página "Golpes do Zabuza": https://claude.ai/artifact/DQVxJKDceiLwyGtxCpJXkV
- Achados: o `aereo` usa a caixa genérica do genin (32 px), curta para a espada (Frente 4); o secreto usa o corpo do `ataque1` e deixa a tela clara (névoa branca + clarão), sem a pose própria nem o escurecer dos outros secretos.
- O usuário deu Zabuza e Mizuki por fechados ("Zabuza e mizuki ja fechamos"). Próximo: Kiba e Akamaru (DESIGN §4.12).
## 2026-12-13 — Kiba e Akamaru: arte pronta (Frente 1)
- Guarda própria do ChatGPT (folhas 326 Kiba, 327 Akamaru); animações no PixelLab (pixminimax, 24 do Kiba + 9 do Akamaru = 33 gerações; jobs em `efeitos personagens/kiba/pl/jobs.txt` e `akamaru/pl/jobs.txt`).
- Kiba 160×128 (pé y=124, ~78 px agachado na postura de fera), 27 tiras: básicos + garra_cruzada, comando, combo_presas, garra_ascendente, tsuga_entrada, tsuga_giro, ataque_aereo, shikyaku, parado_fera. Mapa `tools/personagens/mapa_kiba.json`. Quadros com rastro branco desenhado pelo gerador ficaram de fora.
- Akamaru 96×64 (patas y=60), 10 tiras; `data/characters/akamaru.json` com `invocacao: true`, listado em `data/inimigos.json`. Mapa `tools/personagens/mapa_akamaru.json`.
- Efeitos: `fx:kiba_tsuga` (tornado em laço, folha 328), `fx:kiba_garra` (garra, 329), `fx:kiba_marca` (Dynamic Marking, 330).
- Roster: o Kiba saiu de "planejados" e entrou em "personagens" (loja, 1000 ryō). Roda com os golpes do genin; console limpo.
- Nota para a Frente 4: `kiba_arte_para_frente4.md` (pasta de notas compartilhada). Próximo: a Frente 4 faz `data/golpes/kiba.json` e o Akamaru como 2º corpo → eu gravo e publico a página "Golpes do Kiba".

### 2026-12-13 — Kiba: golpes gravados (Frente 1)
- Página "Golpes do Kiba": https://claude.ai/artifact/2VgBY5WgUwkbfcv3KGpaLX — 21 gravações no jogo (`docs/revisao_jutsus/kiba*.webp`, roteiro `tools/revisao/roteiro_kiba.js`).
- Pendências: Shikyaku sem galope de quatro ligado (tira `correr_fera` pronta, Frente 4); secreto Garōga para depois.

## 2026-12-13 (noite) — Kiba: ajustes da revisão
- Arte nova: `ataque4` (4º golpe do combo), `fx:kiba_broca` (broca deitada do Tsūga/Gatsūga), `fx:kiba_garoga` (broca gigante com 3 cabeças de lobo) e a forma `kiba_santoro` (lobo de três cabeças, 11 tiras 256×192, ref ChatGPT 332 → PixelLab, 12 gerações).
- Frente 4 ligou: combo de 4 J, Tsūga e Gatsūga novos, secreto de estado Santōrō (60 s) e secreto Garōga.
- Página "Golpes do Kiba" republicada com 25 gravações (4 novas e 3 refeitas); marcas antigas de combo/tsuga/gatsuga zeradas (nota guardada em `notaAnterior`).
- O J do Santōrō encadeava só a 1ª mordida; a Frente 4 corrigiu (proximo nos golpes do lobo) e a entrada foi regravada com J de verdade (1→2→3).

## 2026-12-13 (noite) — Shikamaru: arte completa (Frente 1)
- Guarda própria do ChatGPT (`efeitos personagens/334. folha_shikamaru_guarda_gpt.png`, preguiçosa e curvada) → base 160×128 → 22 animações no PixelLab (`animate_image_pixminimax`, ~23 gerações; jobs em `efeitos personagens/shikamaru/pl/jobs.txt`).
- Efeitos desenhados pelo gerador (poeira, rastros, estrela de impacto) apagados dos quadros brutos (originais em `assets/characters/shikamaru/_antigo/quadros_com_efeito/`); quadros estragados ficaram fora do mapa.
- `data/characters/shikamaru.json` + `tools/personagens/mapa_shikamaru.json` (26 tiras) + retrato 128×128; entrou no `data/roster.json` (loja, 1100 ryō).
- Efeitos do ChatGPT (335–338): `fx:shikamaru_sombra_linha`, `fx:shikamaru_sombra_ramos`, `fx:shikamaru_kubi_shibari`, `fx:shikamaru_xeque_mate` (secreto) e `fx:shikamaru_sombra_poca`.
- Golpes próprios com a Frente 4 (nota `shikamaru_arte_para_frente4.md`). Depois: gravar a página "Golpes do Shikamaru".
- Página "Golpes do Shikamaru" publicada (22 gravações): https://claude.ai/artifact/Mv3Rr2ADRv8syyEnYEBZuW — roteiro tools/revisao/roteiro_shikamaru.js.

### Shikamaru — 4 golpes refeitos após a revisão (2026-12-13, noite)
- Kunais Explosivas: novo `fx:kunai_explosiva_voo` (kunai reta, só a etiqueta balança).
- Armadilha de Sombra: blusa-paraquedas do Exame Chūnin (`fx:shikamaru_paraquedas`, de `339. folha_shikamaru_paraquedas_gpt.png`), arremesso + poça.
- Ramificação: uma `fx:shikamaru_sombra_linha` por alvo (código da Frente 4).
- Xeque-Mate: folha v2 de 12 quadros com papéis-bomba nas mãos de sombra (`340. ...xeque_mate_v2_gpt.png`; v1 em assets/fx/_antigo/), ~6,5 s.
- Regravados e republicados na página (marcados REFEITO, marcações zeradas).

## 2026-12-13 (noite) — Chōji: arte completa (Frente 1)
- Guarda sumô do ChatGPT (`efeitos personagens/341. folha_choji_guarda_gpt.png`) → base 160×128 (altura 82, agachado e largo) → 23 animações no PixelLab
  (`animate_image_pixminimax`); jobs em `efeitos personagens/choji/pl/jobs.txt`.
- Nikudan Sensha: bola (342) e bola de espinhos (344) do ChatGPT girada sem perda em 8 passos → `nikudan_entrada`, `nikudan_rolar`, `nikudan_hari_rolar`.
- Forma Borboleta: guarda do ChatGPT (345, 93 px) → 18 animações no PixelLab (`borboleta_*`, ~18 gerações); poeira/arcos do gerador apagados
  (cópias limpas `borboleta_correr_limpo_*`, `borboleta_investida_limpo_*`; quadros com arco ficaram fora do mapa).
- `data/characters/choji.json` (45 animações), `tools/personagens/mapa_choji.json`, retrato 128×128; roster: loja 1000 ryō
  (backup `tools/personagens/_antigo_roster_2026-12-13_antes_choji.json`).
- Efeitos: `fx:choji_asas_borboleta` (346), `fx:choji_punho_gigante` (347), `fx:choji_braco_varre` (348), `fx:choji_chodan_impacto` (349),
  `fx:choji_pilula_verde/_amarela/_vermelha` (recolor da aura de chão), `fx:choji_borboleta_punho_chakra` e `fx:choji_borboleta_braco_chakra` (recolor).
- PixelLab: ~41 gerações no Chōji. Golpes com a Frente 4 (nota `choji_arte_para_frente4.md`); depois gravar a página "Golpes do Chōji".
- Aviso: o `index.html` da raiz segue sobrescrito; teste por `tools/testes/jogo_teste.html`.
- Golpes ligados pela Frente 4 (`data/golpes/choji.json`, testarChoji 8/8). Faltavam tiras na Borboleta (o corpo gordo aparecia no pouso/carga):
  feitas `borboleta_pouso`, `borboleta_levantando`, `borboleta_carregar`, `borboleta_ko` com quadros existentes (49 animações agora).
- Página "Golpes do Chōji" publicada (37 gravações): https://claude.ai/artifact/NqAy9y5FQ35xL2fi8BsnJy — roteiro tools/revisao/roteiro_choji.js.
- Ajustes do usuário (página): braço/punho gigante soltos do corpo e transições da Borboleta. Feito no ChatGPT (folhas 350–353):
  `bubun_punho` e `bubun_varrer` (10 q, 208×128, braço desenhado junto do corpo), `borboleta_transformar` (14 q) e `borboleta_fim` (10 q).
  Asas, braço/punho de chakra e Chōdan repintados de azul (laranja em assets/fx/_antigo); novo `fx:choji_borboleta_explosao_chao` azul.
  Chōji não existe no NTSD (2.4/2.0a/CE); comparado com Jiroubou/Shikamaru/Kiba/Naruto: nossos básicos têm tantos ou mais quadros.
  Ligação no código com a Frente 4 (nota `choji_ajustes_para_frente4.md`); depois regravar e republicar a página.

- 2026-12-13 (noite): usuário apontou que a Borboleta não tem cabelo grande (conferido no anime, ep. 114: cabelo curto igual ao normal).
  Nova guarda (folha 354) e 16 folhas no ChatGPT (355–370, `NNN. folha_choji_bc_<x>_gpt.png`); quadros brutos `bc_*` em `_referencia/quadros/`.
  As 24 tiras `borboleta_*` remontadas (antigas em `assets/characters/choji/_antigo/borboleta_cabelo_longo/`). Mudou o nº de quadros:
  ataque1 5, ataque2 5, ataque3 6, corrida_ataque 8, varrer 8, chodan 7, transformar 14 (4 da pílula + 10), fim 10. Nomes iguais: nada a mudar no código.
  16 gravações da Borboleta + braço/punho gigante regravados; página "Golpes do Chōji" republicada com os itens marcados como Refeito.

### Chōji Borboleta: asas no sprite e transições novas (2026-12-13, noite)
- A pedido do usuário as asas da Borboleta agora são desenhadas junto com o corpo em todas as tiras (exceção à regra "nunca embutir efeito no sprite").
  `tools/personagens/asas_borboleta.py` cola a arte aprovada `assets/fx/choji_asas_borboleta.png` atrás do boneco (raiz segue a cabeça, gira com a inclinação, deitado = asa achatada). Quadros `bw_*` em `_referencia/quadros/`.
- `borboleta_transformar` e `borboleta_fim` refeitos no ChatGPT (folhas 371 e 372): 12 quadros cada, mesma escala do Chōji normal, bandana com placa visível; asas crescem nos 4 últimos da entrada e encolhem nos 4 primeiros da saída.
- O bloco `asas` do código já foi tirado pela Frente 4. As 16 gravações da Borboleta foram regravadas e a página foi republicada (2ª rodada).
- 3ª rodada (mesma noite): o usuário pediu a Borboleta sem roupa rasgada, sujeira e sangue. As 17 folhas (354–368, 371, 372) foram editadas no ChatGPT mantendo as poses (folhas 373–389), refatiadas na mesma escala, com as asas coladas de novo; quadros sujos em `assets/characters/choji/_antigo/borboleta_roupa_rasgada/`. 16 gravações refeitas e página republicada.
- 4ª rodada: o sangue que restava vinha do desgaste por código (vida ≤30%); a Frente 4 pôs "semDesgaste": true na forma Borboleta (inclui transformar/fim). 16 gravações refeitas, página republicada.
- 5ª rodada: tiras da Borboleta ~25% mais rápidas (fps/segurar no mapa); corrida com escala por quadro igual à guarda; asas que saíam do quadro (defdano_1, aereo_0, ataque3_4, caido_1, correr_1) deslocadas para dentro (antigas em _antigo/asa_cortada/); "desgaste": {"niveis":[0.6,-1]} no choji.json (sem sangue depois da forma). Frente 4: tempos, velocidade, força e aura de chakra. 16 gravações refeitas, página republicada.

## 2026-12-14 — Kabuto: arte completa (Frente 1)
- Base DESIGN_v0.2 §4.20 (sem forma/secreto). Guarda no ChatGPT (`efeitos personagens/390. folha_kabuto_guarda_gpt.png`: Parte 1, óculos redondos,
  rabo de cavalo cinza, camisa roxa de gola alta, pano claro na cintura), reduzida para ~98 px em 160×128 (`importar_folha_personagem.py`).
- PixelLab PixMiniMax a partir da guarda: 24 animações + 9 refeitas (33 gerações). O gerador insiste em desenhar rastros de corte/estrelas vermelhas
  mesmo pedindo sem; limpeza por script (cor de efeito + abertura morfológica para tirar contornos finos + preenchimento de furos) e escolha dos melhores
  quadros das duas rodadas (`<anim>B_*` = 2ª rodada). Mapa `tools/personagens/mapa_kabuto.json` (semCor só quase-branco: roupa/cabelo chegam a 233).
- `data/characters/kabuto.json` (herda genin, 26 animações), retrato do GPT, roster loja 1600 Ryō provisório (backup em `tools/personagens/_antigo_roster_2026-12-14_antes_kabuto.json`).
- 8 efeitos do GPT (folhas 391–398) importados: `fx:kabuto_bisturi` (laço na mão), `kabuto_corte`, `kabuto_corte_x`, `kabuto_corte_subida`, `kabuto_shosen`,
  `kabuto_cura_chao`, `kabuto_penas`, `kabuto_ruptura` (com `_nota` de uso; backup do assets.json em `tools/personagens/_antigo_fx_assets_2026-12-14_antes_kabuto.json`).
- Conferido: jogo de teste com `personagem=kabuto` carrega as 26 animações e os 8 efeitos, HUD com retrato, console sem erros.
- Falta: golpes em `data/golpes/kabuto.json` (Frente 4; nota `kabuto_arte_para_frente4.md` na pasta de notas) e depois a página "Golpes do Kabuto".
  Ponto fraco a observar: no `corte_ascendente` q4–q7 o corpo gira de costas no salto.

### 2026-12-14 — Página "Golpes do Kabuto" publicada (Frente 1)
- 22 gravações no jogo (`docs/revisao_jutsus/kabuto_*.webp`, roteiro `tools/revisao/roteiro_kabuto.js`): 6 básicos, 8 técnicas (U, L, FJ, CJ, BJ, FK, CK, BK), Bisturi (ativar, combo e movimento com a lâmina), movimento, carga/defesa, dano/queda, vitória e KO.
- Página `docs/revisao_jutsus/kabuto.html` → artefato "Golpes do Kabuto" (https://claude.ai/artifact/17v7EHh16mmUd7rpSsQd9E), marcações em `revisao_jutsus` com chaves `kabuto__*`.
- Ponto fraco já conhecido: no Corte Ascendente o corpo vira de costas durante o salto (q4–q7 da tira).

### 2026-12-14 — Kabuto: ajustes da página e secreto Ranshinshō (Frente 1)
- O usuário pediu "melhore a animação, está muito fraca": refeitas as tiras corte_cirurgico (10 quadros), cortes_bisturi (6), combo_cirurgico (13), corte_ascendente (11) e ruptura_muscular (8). Foram feitas no PixMiniMax com o primeiro e o último quadro fixados em quadros nossos, e os rastros de golpe foram limpos. As antigas estão em `assets/characters/kabuto/_antigo/` e o mapa antigo em `tools/personagens/_antigo_mapa_kabuto_2026-12-14_v1.json`.
- Bisturi ("todo bugado"): `fx:kabuto_bisturi` v2 é um brilho azul que envolve a mão, com um gume curto (30×22, 4 quadros). A versão antiga está em `assets/fx/_antigo/`. A tabela nova de pontos da mão de todas as 27 tiras está na nota `kabuto_maos_v2.json` para a Frente 4.
- Secreto novo, **Ranshinshō no Jutsu** (o usuário pediu; o design dizia "sem secreto"). Tira `ranshinsho` com 14 quadros e efeitos `fx:kabuto_ranshinsho_choque` (144×144, 8 quadros), `_nervos` (laço no alvo atordoado) e `_mao` (palma carregada), desenhados por código.
- Pedido à Frente 4 (nota `kabuto_ajustes_para_frente4.md`): tempos dos 5 golpes, maos v2, origemX 0.37 e o brilho só depois de as mãos se juntarem, penas do Nehan nos inimigos e ligação do secreto. Depois disso, regravar os 9 golpes mais o secreto e republicar a página.
- A Frente 4 ligou tudo (testarKabuto 10/10). Regravei os 9 golpes e o secreto (`kabuto_secreto.webp`, chave `secreto` no roteiro_kabuto.js) e republiquei a página "Golpes do Kabuto" (versão 1797223458-9cae), com os 9 golpes marcados "Refeito" e uma seção Secreto.

### 2026-12-14 — Kabuto: 2ª rodada de ajustes da página (Frente 1)
- O usuário marcou: bisturi e efeitos fora das mãos (Corte Ascendente, secreto, bisturi ativar/combo/movimento), Ruptura Muscular fraca e secreto curto.
- Pontos das duas mãos refeitos quadro a quadro em todas as 27 tiras: `maos` + `maos2` em `kabuto_maos_v3.json`, na pasta de notas. Os pontos v2 caíam no peito.
- Ruptura Muscular: tira nova (`ruptura_muscularE_*`, 224×128, 9 quadros), com estocada baixa e palma no joelho. A antiga está em `_antigo/ruptura_muscular_v2_2026-12-14.png`.
- Ranshinshō: 19 quadros (≈3,3 s; antes 1,67 s), com carga mais longa, 3 passadas de cortes e palma final segurada. A antiga está em `_antigo/ranshinsho_v1_2026-12-14.png`.
- Efeito novo `fx:kabuto_corte_subida_mao` (44×100, 6 quadros, âncora base): rastro que repete o caminho da mão. A folha antiga tinha âncora `celula`, que fica centrada no chão e por isso afundava.
- Código e tempos pedidos à Frente 4 (`kabuto_ajustes2_para_frente4.md`). Depois disso: regravar as 6 gravações e republicar a página.
- A Frente 4 ligou tudo (testarKabuto 10/10). Regravei as 6 gravações e republiquei a página "Golpes do Kabuto" (versão 1797225493-0bb7), com os 6 golpes marcados "2ª rodada".

## 2026-12-14 — Jiraiya normal + Modo Sábio: arte completa (Frente 1)
- Base: DESIGN_v0.2 §4.22 e o Modo Sábio. O usuário aprovou "Normal e Sábio juntos" (~55 gerações); foram usadas 43 no PixMiniMax, a partir das guardas
  `assets/characters/jiraiya/_referencia/parado_tira_estilo_naruto.png` e `jiraiya_sabio/_referencia/…`.
- Quadros brutos em `assets/characters/jiraiya/_referencia/quadros/` (`_0` = guarda). O mapa é `tools/personagens/mapa_jiraiya.json`
  (centroBruto 62; 192 de largura nos golpes largos). Limpezas feitas pelo mapa:
  - risco branco da invocação apagado;
  - anéis brancos no chão do Ōdama apagados;
  - fogo do katon e o golpe vermelho do dano removidos pelos filtros padrão.
- Resultado em `data/characters/jiraiya.json`, que herda genin:
  - 42 animações: 23 normais e 19 `sabio_*` (inclui `sabio_transformar`);
  - retrato recortado da guarda;
  - roster: loja 2400 Ryō, provisório (planejado como secreto, rank S em Tanzaku).
- 13 efeitos `fx:jiraiya_*` desenhados por código (`tools/personagens/fx_jiraiya.py`): endan, oleo, oleo_poca, pantano, rasengan, odama,
  odama_impacto, agulha, gamaken, gamayu_endan (secreto), goemon, kawazu, gamarinsho (secreto do Sábio).
- Testado no jogo_teste: carrega, o robô jogou 25 s, console limpo. Nota para a Frente 4: `jiraiya_arte_para_frente4.md` (pasta de notas).
- Efeitos refeitos no ChatGPT (mesmo dia): 12 das 13 folhas `fx:jiraiya_*` agora vêm do GPT (originais `efeitos personagens/399..409_folha_jiraiya_*.png`); as de código foram para `assets/fx/_antigo/jiraiya_*_codigo.png`; só a `agulha` segue em código. Mesmas chaves e quadros (pântano 140×30, poça 84×20, Rasengan 32×32). Testado no jogo_teste: o robô usou 10 jutsus em 30 s, console limpo.
- Página 'Golpes do Jiraiya' publicada em 2026-12-14 (35 gravações: normal, Modo Sábio, Gamayu Endan e Gamarinshō; https://claude.ai/artifact/S37VmUJQyMZN1fveYneDG9; roteiro tools/revisao/roteiro_jiraiya.js). Aguardando as marcações do usuário (jiraiya__* em revisao_jutsus).
- **Jiraiya, 2ª rodada (2026-12-14), pedidos da página:**
  - 23 animações refeitas ou novas no PixMiniMax (12 a 24 quadros); as antigas estão em `assets/characters/jiraiya/_antigo/<anim>_r1.png` e o mapa antigo em `_antigo/mapa_jiraiya_r1.json`.
    - Novas: `oleo`, `combo_sannin`, `invocar`, `sabio_kawazu`, `sabio_combo`, `sabio_kebari`, `sabio_gamakumite`, `sabio_investida`, `sabio_goemon`, `sabio_gamarinsho`.
    - Também nova: `sabio_odama_gigante`, para o 2º secreto pedido pelo usuário (Ōdama gigante).
  - 8 efeitos novos do ChatGPT (originais `efeitos personagens/410..417`):
    - `fx:jiraiya_agulhas`, `fx:jiraiya_gamaken_sapo` (o sapo aparece), `fx:jiraiya_rasengan_carga`, `fx:jiraiya_invocacao`;
    - `fx:jiraiya_gamarinsho_grande`, `fx:jiraiya_odama_gigante`, `fx:jiraiya_odama_gigante_impacto`, `fx:jiraiya_impacto_sabio`.
  - `fx:jiraiya_gamaken` (arco do corte) foi mantido.
  - Testado no jogo_teste: 54 animações, o robô jogou 25 s e usou 9 jutsus, console limpo.
  - Nota para a Frente 4: `jiraiya_ajustes_r2_para_frente4.md` (pasta de notas), com pontos de boca e mão e quadros de acerto.
  - Falta: a Frente 4 ligar os golpes e o secreto; depois regravar e republicar a página.

- 2026-12-14: 2ª rodada do Jiraiya fechada pela Frente 1: 23 clipes regravados com a ligação da Frente 4 e página "Golpes do Jiraiya" republicada (36 gravações, inclui o secreto Ōdama Rasengan Gigante). Console limpo. Falta só o usuário marcar Bom/Ajustar.

- 2026-12-14 (3ª rodada): Ranjishigami refeito (20 quadros, sem garras; a anterior em _antigo/ranjishigami_r2.png) e Gamaken lutador criado (entidade `gamaken`, assets/characters/gamaken/: parado, andar, defesa, ataque1, dano; 236x176). Entregue à Frente 4 para o sapo ficar ~10 s lutando. Falta regravar os 2 clipes e republicar.
- 2026-12-14: 3ª rodada do Jiraiya ligada pela Frente 4 (testarJiraiya 14/14), clipes do Ranjishigami e do Gamaken regravados e página republicada. Console limpo.
- 2026-12-14: skins retomadas pelo usuário (Sasuke roupa preta, Shikamaru colete de chūnin, Kakashi ANBU). Referências: `efeitos personagens/skin_shikamaru_chunin_ref.png`, `skin_kakashi_anbu_ref.png` (ChatGPT re-veste o `parado`, mesma pose) + a do Sasuke do usuário; quadro comparativo `efeitos personagens/skins_referencias_2026-12-14.png`. A skin preta atual (troca de paleta) tem 22 tiras velhas e 30 faltando (Selo 2 e bote). Quadros a vestir: Sasuke 178 (+259 do Selo 2), Shikamaru 136, Kakashi 221. Aguardando aprovação das referências.
- 2026-12-14 (tarde): **skins vestidas em todas as animações** (usuário aprovou as referências). Método sem PixelLab: `tools/personagens/skins/skin_vestir.py` (`ref`/`folhas`/`voltar`/`montar`) + `skin_materiais.py` (troca por material, só nas cores da roupa; `trabalho/<id>_<skin>/materiais.json`). O ChatGPT re-veste folhas 6×3 (1º quadro = referência) e cada quadro volta ao contorno exato do sprite. Resultado: Shikamaru `skins/chunin` 26 tiras, Kakashi `skins/anbu` 34 tiras, Sasuke `skins/preto` 31 tiras (refeito; o antigo foi para `_antigo`; Selo 2 fica com a roupa clássica). Fichas com `skins` (kakashi.json e shikamaru.json ganharam o bloco). Testado no jogo pelo `jogo_teste.html`: as três carregam (`<id>@<skin>`), `simular(20)` sem erro, console limpo. Página de revisão (91 animações, clássico × skin, Bom/Ajustar na coleção `revisao_jutsus`, chaves `<id>__skin_<skin>_<anim>`): https://claude.ai/artifact/CN769BMjiggTh1uUFdfBpi (gerador `gerar_skins.py` no scratchpad).

## Skin Kakashi ANBU refeita (2026-12-14, noite)
- Recolorida reprovada pelo usuário; refeita com ref nova do ChatGPT (`efeitos personagens/skin_kakashi_anbu2_ref.png`: braços nus com tatuagem, colete de placas, protetores de antebraço, espada nas costas, máscara de raposa) + PixelLab `transfer_outfit` (74 chamadas, ~740 gerações).
- 34 tiras / 221 quadros em `assets/characters/kakashi/skins/anbu/` (192×136, pés na mesma linha do clássico). Recoloridas antigas em `skins/anbu/_antigo_recolor/`.
- Trabalho e reprodução: `tools/personagens/skins/trabalho/kakashi_anbu2/` (plano.json, lotes.json, jobs.txt, out/). Comparação: `docs/revisao_jutsus/kakashi_anbu_completo.gif`.
- Testado no jogo (campo_treinamento, simular 20 s): textura `kakashi@anbu:*`, console limpo. Shikamaru chūnin e Sasuke preto seguem recoloridos até o usuário pedir o mesmo método.

## Skins Shikamaru chūnin e Sasuke preto refeitas (2026-12-14, noite)
- Mesmo método do Kakashi ANBU: ref nova do ChatGPT com mudança de forma (`efeitos personagens/skin_shikamaru_chunin2_ref.png`, `skin_sasuke_preto2_ref.png`) + PixelLab `transfer_outfit` em todos os quadros.
- Shikamaru `skins/chunin`: 26 tiras / 136 quadros (colete de chūnin, mangas escuras com a espiral vermelha, calça azul com faixas na canela). Sasuke `skins/preto`: 31 tiras / 178 quadros (roupa preta de gola alta, faixas nos antebraços, cinto cinza com bolsa, faixas nas coxas e canelas). Tamanhos iguais aos do clássico; recoloridas antigas em `_antigo_recolor/` de cada pasta.
- Gasto: ~460 gerações (Shikamaru) + ~650 (Sasuke). Trabalho e reprodução: `tools/personagens/skins/trabalho/shikamaru_chunin2/` e `sasuke_preto2/` (plano.json, lotes.json, jobs.txt, out/); montagem: `trabalho/montar_tiras.py <id> <skin> <pasta>`.
- Testado no jogo (campo_treinamento, robô): texturas `shikamaru@chunin:*` e `sasuke@preto:*`, console limpo; skins voltadas para `null` depois.
- Comparações: `docs/revisao_jutsus/shikamaru_chunin_completo.gif`, `sasuke_preto_completo.gif`. Página de revisão republicada com as 3 skins novas (91 animações; chaves `<id>__skin2_<skin>_<anim>`): https://claude.ai/artifact/CN769BMjiggTh1uUFdfBpi

## Skin "preto" do Sasuke igual ao anime (2026-12-14, noite)
- O usuário apontou três erros na v2: tinha cinto, os dois braços estavam enfaixados e a faixa não tinha o preto do anime. Referência estudada: a chegada com o Kakashi na final do Exame Chūnin.
- Roupa canônica: **sem cinto**; **só o braço esquerdo** (o de trás no sprite, que olha para a direita) é enfaixado: faixa bege no cotovelo, antebraço em faixa branca com tiras pretas largas e a mão enrolada de branco; o braço direito fica nu; as duas canelas são brancas com tiras pretas. A bolsa do quadril e as tiras das coxas continuam.
- Referência nova `tools/personagens/skins/trabalho/sasuke_preto2/ref128_v4b.png` (o piloto 3 foi aprovado). Depois, todos os 178 quadros foram refeitos com `transfer_outfit` (~610 gerações). Os dois lotes de um quadro só foram enviados em par com o quadro vizinho (a ferramenta exige 2 ou mais).
- O tom da camisa variava entre lotes (média de 21 a 42); foi igualado por código para a média 32. Os quadros sem esse ajuste estão em `sasuke_preto2/out_bruto/`. As tiras da v2 (com o cinto) foram para `skins/preto/_antigo_v2_cinto/`.
- Testado no jogo (campo_treinamento, `simular(30)`): 31 texturas `sasuke@preto:*` e console limpo; a skin voltou para `null` no fim. GIF `docs/revisao_jutsus/sasuke_preto_completo.gif` regravado; página das skins republicada (versão 1797263732-5863).
- Retoque possível: em `corrida_ataque` o braço esticado aparece nu nos quadros 1–2 e enfaixado no 3.

## Skin "preto" do Sasuke: braço certo em todos os quadros (2026-12-14, noite)
- O usuário apontou que vários quadros (não só a corrida e o ataque) fugiam do desenho: sobra de faixa no braço da frente e pisca-pisca entre quadros. Os 178 quadros foram refeitos em `tools/personagens/skins/trabalho/sasuke_preto3/`.
- Método: antes do `transfer_outfit`, a polaina branca do braço da FRENTE (braço direito, perto da câmera) foi pintada de pele nos quadros clássicos (`q/`, pelos pontos do esqueleto do PixelLab); assim a única polaina da entrada é a do braço esquerdo, e o modelo enfaixa só ela.
- Num primeiro lote, a instrução falava em "braço de trás" e o modelo entendeu como posição na tela: em 11 quadros com o braço da frente recuado (Ryūka 1–5, levantando 3, ataque2 2–3, ataque3 0, Shishi Rendan 0–1) enfaixou o braço errado. Refeitos com a instrução "só o braço que já usa a polaina na entrada"; os 11 antigos ficaram em `sasuke_preto3/out_v1_trocados/`. Outros 6 tentados (caído 0 e 3, jutsu 3, katon 3, ataque2 1, especial 14) não melhoraram e ficaram como estavam; os giros do especial, do Shishi Rendan e do shuriken_salto trocam de lado por natureza.
- Tom da camisa igualado para 32 (`out_bruto/` sem o ajuste). Tiras anteriores em `skins/preto/_antigo_v3/`. Gasto ~640 gerações.
- Testado no jogo (campo_treinamento, robô até a vitória): texturas `sasuke@preto:*`, console limpo; skin voltou para `null`. Página das skins republicada (versão 1797271479-6ecd).
- Usuário aprovou a v3 ("Ficou boa") em 2026-12-14.
- Usuário aprovou também as skins Shikamaru chūnin e Kakashi ANBU ("estão bons também") em 2026-12-14: as 3 skins estão fechadas.

## Ninja do Som e Ninja da Areia (comuns da invasão) — 2026-12-14
- Referências v2 aprovadas: `efeitos personagens/420_ref_ninja_som_v2.png` e `421_ref_ninja_areia_v2.png` (uniformes da invasão).
- Guardas no estilo do jogo (ChatGPT, com o Névoa a 6x de guia): `422_guarda_ninja_som_gpt.png` (agachado, 92 px) e `423b_guarda_ninja_areia_gpt.png` (em pé, 100 px).
  A 423 tinha a aba do turbante parecendo cabelo loiro; ficou guardada.
- Animações no PixMiniMax a partir de `guarda_0` (quadros em `assets/characters/<id>/_referencia/quadros`); 22 gerações.
  Mapas `tools/personagens/mapa_ninja_som.json` / `mapa_ninja_areia.json`. Limpeza: rastros de corte do Som em `ataque1L/ataque2L/zigueL`
  (manchas de cinza neutro > 300 px apagadas); nuvem/faíscas da Areia por `apagar`. A 1ª areia nos olhos (virava de frente e desenhava areia) foi trocada por `areia_olhosB`.
- Tiras: Som: grito_sonoro (jutsu), kunai_zigue (especial). Areia: rajada_vento (jutsu), areia_olhos (especial). Mais o conjunto básico de comum.
- Efeitos novos em `data/fx/assets.json`: fx:som_grito, fx:areia_vento_rajada, fx:areia_punhado, fx:areia_cegueira (folhas 424–427 do ChatGPT).
- Fichas com fxGolpe provisório e `lentidao` 3 s na areia nos olhos; em `data/inimigos.json`. Testado no campo_treinamento: os 4 golpes de cada um acertam, console limpo.
- Pedido à Frente 4: nota `comuns_som_areia_para_frente4.md` (arquivos de golpes, IA, desvio de projétil, avanço do zigue-zague).
- Página "Inimigos da invasão" publicada (16 gravações): https://claude.ai/artifact/9Ci5BdeQoi9BGoT2VcUgnh. Marcações em `revisao_jutsus`, chaves `ninja_som__*` / `ninja_areia__*`.
- 2026-12-14 (ajuste do usuário): o Grito sonoro do Som mostrava a boca aberta; ele usa máscara. Pintei a máscara por cima nos quadros gritoM_3..7, guardei as tiras antigas em _antigo/*_boca.png, regravei e republiquei a página.
- 2026-12-14: Frente 4 ligou data/golpes/ninja_som.json e ninja_areia.json (IA, atordoamento, zigue com troca de profundidade, rajada que devolve kunai, lentidão com anel na cabeça). Jutsu e especial dos dois regravados; página republicada.

## 2026-12-14 — Kisame (jogável + chefe da fase 11): arte completa (Frente 1)
- Guardas do ChatGPT: normal `efeitos personagens/430_guarda_kisame_gpt.png`; forma Fusão com a Samehada `431_guarda_kisame_tubarao_gpt.png`.
  Corpo animado no PixelLab (pixminimax a partir da guarda), 31 gerações. Quadro 192x160, pé em y=156. Mapa: `tools/personagens/mapa_kisame.json` (`semVermelho:false`, por causa das nuvens da Akatsuki).
- 42 animações em `assets/characters/kisame/`: básicos com a Samehada (varrida, pancada, estocada, corrida, aéreo), suikodan, goshokuzame, bakusui_shoha (boca),
  mizu_bunshin (pedido do usuário: clones de água, sem tirar nenhum outro), especial/samehada_devora, secreto (Suirō Same Odori), transformar/tubarao_fim e a forma `tubarao_*` (16).
- Efeitos (ChatGPT 432–436): fx:kisame_tubarao_agua, fx:kisame_onda, fx:kisame_esfera, fx:kisame_respingo, fx:kisame_chakra_roubado.
- Ficha `data/characters/kisame.json`, retrato, roster (`ryo` 2600 provisório). Testado no campo_treinamento: 42 animações tocam, robô jogou 40 s, console limpo.
- Pedido à Frente 4: nota `kisame_para_frente4.md` (quadros ativos, uso de cada efeito, passiva de roubar chakra, defesa que come projéteis).
- Falta: página "Golpes do Kisame" (gravar depois que a Frente 4 ligar `data/golpes/kisame.json`).
- 2026-12-14: Frente 4 ligou `data/golpes/kisame.json` (testarKisame 13/13). Antes de gravar, afinei o contorno de todas as tiras do Kisame (`tools/personagens/afinar_contorno.py --colorir`, originais em `assets/characters/kisame/_antigo_contorno/`), por causa da queixa do usuário sobre as bordas grossas dos personagens novos.
  Página "Golpes do Kisame" publicada (28 gravações, roteiro `tools/revisao/roteiro_kisame.js`): https://claude.ai/artifact/N6QRetP3qzr2f3C1tq2VxH. As marcações ficam em `revisao_jutsus`, chaves `kisame__*`.
- 2026-12-14 (noite): 2ª rodada do Kisame pela revisão do usuário.
  - Tiras refeitas: ataque1-3, aereo, especial/samehada_devora, jutsu/mizu_bunshin/goshokuzame (selo com a mão livre) e vitoria (nova). Brutos em `_referencia/quadros/v2*`/`v3*`; antigos em `_antigo/antes_ajustes/`.
  - Espada do secreto: `manterSoltos` no mapa.
  - 9 efeitos novos pelo ChatGPT (438-446): `kisame_corte`, `kisame_corte_subida`, `kisame_impacto_chao`, `kisame_estocada`, `kisame_faisca`, `kisame_mordida`, `kisame_jato`, `kisame_daikodan`, `kisame_cardume`.
  - Frente 4 ligou tudo, incluindo os jutsus próprios da Fusão (Jato d'água, Daikōdan, Senshokuzame).
  - Página republicada (versão 1797297679-04ed, 20 gravações novas).

- 2026-12-15 (Frente 1): Kisame, 3ª rodada. ataque1/ataque2 sem espada cortada; Senshokuzame sai da boca. Secreto novo da Fusão, o Domínio do Tubarão: tiras tubarao_secreto e tubarao_nado + fx kisame_jorro/superficie/bolhas/rastro, com o código da Frente 4. Página republicada com 29 gravações.

## 2026-12-15 — Tsunade (Shippuden, jogável): arte completa (Frente 1)

- **Guardas:** feitas no ChatGPT (`efeitos personagens/437_guarda_tsunade_gpt.png` e a Byakugō `451_...`). A partir delas, cerca de 35 gerações PixMiniMax em 192x160.
- **Mapa e tiras:** mapa em `tools/personagens/mapa_tsunade.json`. São 42 tiras, já com o contorno fino colorido (backup em `assets/characters/tsunade/_antigo/contorno_2026-12-15`).
- **Ficha, retrato e roster:** ficha `data/characters/tsunade.json` (herda genin), retrato tirado da guarda. No roster entrou `tsunade` (ryo 2800, provisório).
- **Animações próprias:** okasho, katsuyu, cura, especial/transformar (soltar o Byakugō) e secreto (Tsūtenkyaku). A forma `byakugo_*` tem básicos, especial (Ōkashō forte), secreto e fim.
- **Efeitos do ChatGPT (452–457):**
  - `tsunade_okasho`
  - `tsunade_fenda`
  - `tsunade_cura` (laço)
  - `tsunade_katsuyu` (lesma pequena: invoca e cospe)
  - `tsunade_acido`
- **Katsuyu gigante:** `tsunade_katsuyu_gigante` (457), para o secreto.
- **Teste:** no `campo_treinamento` ela joga sem erros no console.
- **Frente 4:** a nota é `tsunade_para_frente4.md`, na pasta de notas. A página de revisão sai depois que ela ligar `data/golpes/tsunade.json`.
- **Página de revisão (2026-12-15):** "Golpes da Tsunade", https://claude.ai/artifact/4fZiaB1grK39cFE1ckn7rb, com 26 gravações no jogo.
  - Roteiro: `tools/revisao/roteiro_tsunade.js`.
  - Marcações: coleção `revisao_jutsus`, chaves `tsunade__*`.
  - O secreto foi gravado com a Tsunade no meio da tela; sem isso, a Katsuyu gigante saía cortada na borda.
- 2026-12-15 (rodada 2 da Tsunade, marcações do usuário): 9 animações novas do Byakugō no PixelLab (combo de 5 com byakugo_ataque4/5, joelhada voadora, martelo aéreo, Ōkashō ascendente, rajada de socos do secreto), quadros de invocação (kuchiyose) antes do Tsūtenkyaku (secreto agora 19 quadros) e tira própria chute_ceu. Antigas em assets/characters/tsunade/_antigo/rodada1_2026-12-15/. Ligação pedida à Frente 4 (nota tsunade_rodada2_pedido_frente4.md); depois regravar e republicar a página.
- 2026-12-15 (tarde): rodada 2 da Tsunade ligada pela Frente 4 e regravada (Chute do Céu, Tsūtenkyaku com invocação fx:tsunade_katsuyu_invocacao, combo Byakugō de 5, corrida/aéreo/especial próprios, Rajada do Byakugō no lugar do Tsūtenkyaku do Byakugō); página republicada (versão 1797350613-9e30).
- 2026-12-15 (fim da tarde): rodada 3 da Tsunade — secretos refeitos (Tsūtenkyaku 37 q: carga + super salto fora da tela + machado de calcanhar; Rajada do Byakugō 42 q: poder + 10 socos + socão + martelo duplo) com fx novos tsunade_impacto_colossal, tsunade_onda_rochas, tsunade_byakugo_poder; ligados pela Frente 4; página republicada (1797352532-4ce9).

## 2026-12-15 — Naruto v2: forma normal refeita no estilo novo (Frente 1)
- Pedido do usuário: "acho que hoje ele é o personagem mais feio". Piloto aprovado ("Aprovado, refazer").
- Guarda nova do ChatGPT (`efeitos personagens/462_guarda_naruto_v2_gpt.png`) → quadro base 192×160 → 59 animações no PixelLab (`animate_image_pixminimax`;
  levantar com `last_frame_url` na guarda). Jobs em `efeitos personagens/naruto_v2/jobs.txt`; quadros em `assets/characters/naruto/_referencia/quadros/v2*`.
- 81 tiras montadas por `tools/personagens/gerar_mapa_naruto_v2.py` → `mapa_naruto_v2.json` → `montar_soltos.py --mapa`. Tiras que não repetem mantêm o
  mesmo número de quadros e os mesmos `segurar` (tempos dos golpes intactos). Laços mudaram (lista `quadros` refeita por `aplicar_naruto_v2_json.py`):
  parado_ferido 8, correr 8, tonto 8, arremessado 8, giro_ar 6 (33 ms cada), carregar_item 7, rasengan_ajuda 8, rasengan_correr 8.
- `desenho.itemPesado` medido de novo (padrão [0,101]). Contorno fino `--colorir` aplicado uma vez.
- Backups: `assets/characters/naruto/_antigo/v1_2026-12-15/` (tiras + naruto.json antigos) e `_antigo/contorno_v2_2026-12-15/`.
- Conferido: 159 animações do Naruto carregam, robô 90 s no Campo de Treinamento (13 inimigos, combo 20, 15 jutsus), console sem erro.
  Comparação: `assets/characters/naruto/_revisao/naruto_v2_antes_depois.gif`.
- Falta: Manto da Raposa (k1_*) e henge seguem no estilo antigo; páginas de revisão do Naruto ainda mostram as gravações antigas.

### 2026-12-15 — Página "Golpes do Naruto" regravada (Frente 1)
- As 28 gravações da forma normal foram refeitas no jogo com a arte v2 e republicadas: https://claude.ai/artifact/3QAoZCXHVmFeepGHSzxfaQ
- As marcações antigas desses golpes foram zeradas.
- As 10 do Manto (k1_*) continuam com a arte antiga.
- Backup das gravações v1: `docs/revisao_jutsus/_antigo/naruto_v1/`.

## 2026-12-15 — Naruto v2, rodada 2: ajustes da página de golpes (Frente 1)
Pedido do usuário na página "Golpes do Naruto" (17 cards marcados Ajustar). Feito na arte:
- **Corrida nova** (`correr`, 12q): braços para trás, tronco inclinado; largura 64–78 px (antes 93–95 por causa dos braços abertos). Cabeça do mesmo tamanho da guarda: não há diferença de escala. Vale para movimento, corrida, aereo_longo e clones do Kage Bunshin.
- Refeitas com mais quadros (pixminimax a partir dos quadros v2): `giro_ar` 12, `bote` 13 (192x160, pé fixo), `giro_baixo` 12, `agarrar_golpe` 7, `rendan_salto` 8, `rendan_queda` 11, `chute_cima` 11 (novo: clones do Rendan), `gancho` 12 (160x160), `arremessar_clone` 14 (256), `invocar` 14, `rasengan_correr` 8.
- Novas: `invocar_grande` 16q (selos + mordida + palma no chão, para o secreto Gamabunta), `kyubi_ativar` 8q (entrada da amplificação), `henge` 12q com a **Naruko nova** (edit_image da guarda + pixminimax piscando/beijo).
- `k1_transformar`: 5 primeiros quadros trocados pelo Naruto v2 (2 últimos avermelhados); quadros do Manto seguem os antigos.
- Efeitos desenhados em código (`tools/personagens/fx_naruto_rodada2.py`): `fx:naruto_aura_kyubi` (96x124, 6q laço, faixa vermelha oca em volta do corpo) e `fx:naruto_rasteira` (128x40, 7q, anel de poeira no chão), registrados em `data/fx/assets.json`.
- Quadros com risco branco embutido limpos por `tirar_risco` (componentes claros encostados no vazio). Contorno `--colorir` aplicado 1 vez só nas tiras novas.
- Backups: `assets/characters/naruto/_antigo/v2_rodada1_2026-12-15/`, `tools/personagens/_antigo/*rodada1*`, `data/fx/_antigo/`.
- Gasto: 16 + 10 (edit Naruko) + 1 = 27 gerações. Tempos dos golpes pedidos à Frente 4 (mensagem de 15/12).
- 15/12 noite: Frente 4 religou os tempos (backup data/golpes/_antigo/naruto_rodada1_2026-12-15.json); 17 cards regravados e página "Golpes do Naruto" republicada (versão 1797358069-f455).
- 15/12 noite: combo de 5 com o Chakra da Kyūbi (ataque4 = chute giratório novo, 1 geração; ataque5 = gancho) e combo de 7 no Manto (k1_aereo_soco, k1_giro_baixo, k1_garra_chao, k1_ascensao), ligados pela Frente 4 (amp com `golpes`). Cards amp_kyubi e k1_combo regravados; página republicada (1797359952-3d1b).
- 15/12 noite (2): VFX dos golpes vermelho com a Kyūbi (Frente 4, corFx na amp); card amp_kyubi regravado, página 1797361115-4e8d. 4 tiras novas do Manto para os golpes 4–7 do combo (k1_garra_subida, k1_giro_cauda, k1_empurrao, k1_esmagar; pixminimax a partir de k1_parado, 4 gerações; cauda gigante e fogo embutido cortados) — aguardando a Frente 4 ligar.
- 15/12 noite (3): Frente 4 ligou os golpes 4–7 do Manto nas tiras novas; card k1_combo regravado; página 1797361204-0895, aguardando marcação.
- 15/12 noite (4): combo novo em CADA ativação/transformação (pedido do usuário). Arte pronta e ligada pela Frente 4 nos 27 modos (Kakashi Sharingan 5/Mangekyō 6, Sasuke Sharingan 5/Selo1 7/Selo2 7, Itachi Sharingan 5/Mangekyō 9, Lee Pesos 5/Portão1 6/Portões 9, Chōji Verde 5/Amarela 6/Borboleta 9, Neji e Hinata Byakugan 5, Sakura Controle 5, Shikamaru Concentração 5, Kiba Shikyaku 5/Jūjin 6, Kabuto Bisturi 5, Zabuza Kirigakure 5, Orochimaru Regeneração 5, Jiraiya Sábio 7, Kisame Tubarão 7, Tsunade Byakugō 7, Naruto Kyūbi 5/Manto 7). Mapas em `_referencia/mapa_<id>_combos_f2.json`.
  Gravações no jogo com `tools/revisao/combos_modos.js` (calcula o tempo pela soma dos ataqueN e aperta J o combo inteiro); cartões atualizados com `tools/revisao/atualizar_cartoes.py` (aceita páginas em JSON e em objeto JS; cópias das páginas antigas em `docs/revisao_jutsus/_antigo/*_2026-12-15.html`). 16 páginas republicadas, aguardando a marcação do usuário.
  Pendente: o Mangekyō do Itachi ainda mostra o esqueleto inteiro do Susanoo em cada golpe; o pedido é só os braços (efeito novo pelo ChatGPT).
- 15/12 noite (5): Naruto Kyūbi ganhou o golpe inédito `kyubi_c4` (investida com garra dupla, 1 geração pixminimax, quadros com fogo embutido descartados) para tirar a repetição do 4º golpe. Itachi Mangekyō: 5 folhas de braço isolado do Susanoo feitas no ChatGPT (Chrome do usuário, com a referência do esqueleto aprovado) e importadas como fx:susanoo_braco_{soco,garra,agarrar,martelo,gancho} (6 q 176×176, âncora célula; originais "78. susanoo_braco_*.png" em efeitos personagens/). As duas trocas aguardam a Frente 4 ligar; depois regravar amp_kyubi e amp_mangekyo e republicar Naruto e Itachi.
- 15/12 noite (6): Frente 4 ligou o kyubi_c4 e os braços isolados do Susanoo. Regravados naruto_amp_kyubi (5 golpes sem repetir) e itachi_amp_mangekyo (9 golpes, 24 acertos, só braços saindo do ombro, sem esqueleto); páginas do Naruto (1797367203-3949) e do Itachi (1797367293-d3b6) republicadas. Os 27 modos de combo estão completos.
- 15/12 noite (7): usuário marcou "Ajustar" no sasuke__selo2_combo (asas viravam asas de pássaro). s2_combo2..6 refeitos no pixminimax (cfs31..35, prompt "each wing is a huge clawed hand ... no feathers"; quadros de costas e borrão descartados) e s2_combo7 trocado pela tira cfs27 (mãos batendo palma). Mesmos números de quadros, fps e segurar: nada muda no combate. Antigas em assets/characters/sasuke/_antigo/selo2_combo_penas_2026-12-15/. Página do Sasuke republicada (1797368381-eaa9).
- 15/12 noite (8): usuário pediu efeitos melhores no sasuke__selo2_combo e achou o Sasuke menor que os outros genin. Medição: mesma altura (~85 px no parado), mas é o mais magro (área 1633 px contra 1964 do Naruto, 2505 do Neji, 2371 da Sakura) → desenho.escala 1 → 1.05 em data/characters/sasuke.json (antes em S/sasuke_antes_escala.json). 6 folhas novas do Selo 2 geradas no ChatGPT e importadas (fx:s2_garra_corte, s2_palma_impacto, s2_giro_garras, s2_impacto_maldito, s2_garra_subida, s2_esmagamento); pedido de ligação + corFx roxo na forma enviado à Frente 4.
- 15/12 noite (9): Frente 4 ligou os 6 fx:s2_* no combo do Selo 2 (campo novo `corPropria` no fxGolpe) e pôs corFx roxo na forma (rastro deixou de ser azul); garra_subida em x 40 / y 64. Regravado e página do Sasuke republicada (1797369107-d9fb), cartão selo2_combo v6.
- 15/12 noite (10): tamanho dos genin igualado ao do Naruto (parado ~85 px) por desenho.escala: Hinata 1.07, Kiba 1.04, Kin 0.88, Zaku 0.86, Dosu 0.86 (Sasuke 1.05). Os outros já batiam (Sakura 82, Lee 83, Shino 86, Chōji 82, Gaara 87, Kankurō 84, Shikamaru 92 por causa do cabelo, Neji 78 mas largo na guarda baixa). Backups em scratchpad escala_antes/. Comparação: genins_depois.png.
- 15/12 noite (11): TAMANHO PELA ALTURA DO ANIME (aprovado pelo usuário). Regra: topo da cabeça SEM cabelo (olho + distância olho-queixo, no quadro 0 do andar) = 71 px × (altura Parte I / 146,4 cm)^1,6, e adultos ×1,08 a mais. Alturas: pesquisador (Narutopedia/Databook), tabela em side-session-notes/alturas_anime.md; escalas em escalas_anime_proposta.json. desenho.escala gravado em 29 personagens (backup data/characters/_antigo/escala_2026-12-15/). Kiba limitado a 1,06 (anda curvado). Comparação: docs/revisao_jutsus/_comparacao_alturas.png. Frente 4 avisada para conferir efeitos presos ao corpo.
- 15/12 noite (12): Frente 4 fez os pontos fixos de efeito acompanharem desenho.escala/escalaFx (data/golpes). Usuário decidiu: caixas de golpe NÃO acompanham a escala (ficam no tamanho padrão, para não mexer no equilíbrio).
- 15/12 noite (13): usuário pediu para VOLTAR o desenho ao tamanho antigo. desenho.escala dos 29 restaurado ao backup _antigo/escala_2026-12-15 (todos 1, exceto Sasuke 1.05, Hinata 1.07, Kiba 1.04, Kin 0.88, Zaku 0.86, Dosu 0.86). Escala pela altura do anime ABANDONADA.

### 15/12 noite (14) — Quarteto do Som + Kimimaro: referências
- Guardas do ChatGPT (normal e Selo nível 2) dos cinco em `efeitos personagens/463..472_*`; importadas em `assets/characters/<id>/_referencia/parado_tira.png` e `selo2_parado_tira.png` (Jirōbō 100 px, Kidōmaru 94, Sakon 94/98, Tayuya 90/92, Kimimaro 98).
- Comparação com Naruto/Neji/Kakashi: `docs/revisao_jutsus/_quarteto_guardas.png`. Golpes e lista de arte: `docs/quarteto_som_kimimaro_golpes.md` (estimativa ~210 gerações no PixelLab).
- Nada gasto no PixelLab ainda: aguardando o usuário aprovar as referências e o gasto.

### 15/12 noite (15) — Jirōbō pronto (arte) + Kimimaro nível 2 refeito
- Kimimaro nível 2: o usuário recusou a 472 (com blusa). A nova 473_guarda_kimimaro_selo2_v2_gpt.png está sem a parte de cima, como no anime. Foi importada a 98 px e os `s2guarda` foram refeitos; a versão antiga está em `assets/characters/kimimaro/_antigo/selo2_v1/`.
- Jirōbō: 38 gerações PixMiniMax (192×160) a partir das guardas 463 e 468, com 43 animações.
  - O mapa é `tools/personagens/mapa_jirobo.json`; a forma nível 2 usa o prefixo `selo2_`.
  - Os quadros em que o gerador desenhou rastros ou arcos ficaram de fora.
  - O `bloco` foi refeito sem a pedra desenhada; a versão antiga está em `_antigo/bloco_v1`.
  - Contorno fino em uma passada (backup em `_antigo/contorno_2026-12-15`). Retrato feito.
  - Entrou no roster (preço provisório). Conferido no jogo: `docs/revisao_jutsus/_jirobo_no_jogo.jpg`.
- Os golpes foram pedidos à Frente 4. Os efeitos (cúpula, rachadura, bloco, muralhas, golem) ficam para as folhas do ChatGPT.
- Próximo: Kidōmaru.

### 15/12 noite (16) — Kidōmaru pronto (arte)
- 46 animações em `assets/characters/kidomaru/` (mapa `tools/personagens/mapa_kidomaru.json`), feitas no PixMiniMax 192×160 a partir das guardas do ChatGPT (normal e Selo nível 2: pele escura, cabelo branco, terceiro olho). 40 gerações.
  - Normal: locomoção, `ataque1`–`ataque4` (combo de 4), `corrida_ataque`, `jutsu`, `teia`, `kunai_ouro`, `chuva_ouro`, `teia_aerea`, `armadura`, `agarrar`, `secreto` (invocação da aranha), `transformar`, `vitoria`.
  - Nível 2 (`selo2_*`): locomoção, `selo2_c1`–`selo2_c6` (combo de 6: garras, socos, cabeçada, giro, chute alto, pisão), `selo2_arco` e `selo2_secreto` (Kumosenkyū). O arco ficou desenhado no sprite (arma segurada); a flecha é efeito.
  - Quadros com teia, arcos ou rastro desenhados pelo gerador ficaram de fora ou foram limpos (`semCor`/`apagar`).
- Contorno fino em uma passada (backup em `_antigo/contorno_2026-12-15`). Retrato feito. Entrou no roster (preço provisório).
- Conferido no jogo: `docs/revisao_jutsus/_kidomaru_no_jogo.jpg`. Golpes pedidos à Frente 4.
- Próximo: Sakon.

### 15/12 noite (17) — Sakon pronto (arte)
- 39 animações do PixMiniMax (192×160) a partir das guardas do ChatGPT (normal e nível 2): 41 gerações.
- `tools/personagens/mapa_sakon.json` (45 animações, `semVermelho: false` no `_quadro`, porque a pele do nível 2 é vermelha) → `assets/characters/sakon/*.png`, `data/characters/sakon.json`, retrato. Contorno afinado uma vez (backup em `_antigo/contorno_2026-12-15`).
- Ukon desenhado no sprite: a cabeça e o corpo saem das costas em `cabecada` e `corrida_ataque`; braços extras vermelhos em `selo2_c2`; perna extra em `selo2_c5`. Em `ataque2` e `tarenken` os braços extras não saíram (ficou soco normal); o efeito pode completar.
- Golpes: `tarenken`, `kunai_lancar`, `chute_duplo`, `cabecada`, `rasteira`, `secreto` (selos e mãos no chão; o portão Rashōmon é efeito), `transformar`, `selo2_c1..c6`, `selo2_separacao` (grito; o Ukon separado fica com a Frente 4), `selo2_secreto` (soco carregado do Parasita).
- Roster: depois do kidomaru, 2800 ryō, requisito fase `desfiladeiro`. Conferido no jogo: 45 animações carregadas, console sem erro novo (`docs/revisao_jutsus/_sakon_no_jogo.jpg`).

### 15/12 noite (18) — Tayuya pronta (arte)
- Guardas do ChatGPT (normal com gorro e flauta; Selo nível 2 com pele morena, cabelo rosa até as coxas e chifres) → PixMiniMax 192x160: 18 animações normais (com o `aereo` refeito: o 1º saiu com a flauta virando porrete) e 17 do nível 2, total de 36 gerações.
- `tools/personagens/mapa_tayuya.json` (gerado por script) → 41 animações em `assets/characters/tayuya/`, contorno fino aplicado 1×, retrato, `data/characters/tayuya.json`, roster depois do Sakon (2800 ryō, fase desfiladeiro).
- Notas, ondas de som, poeira e arcos do gerador saíram na limpeza ou com os quadros cortados. No nível 2 a flauta aparece comprida nos golpes `selo2_c1` e `selo2_aereo` (lê como bastão).
- Conferida no jogo (`docs/revisao_jutsus/_tayuya_no_jogo.jpg`), console sem erro novo. Golpes pedidos à Frente 4. Doki, correntes, notas e vermes: efeitos/invocações a fazer.

### 15/12 noite (19) — Kimimaro pronto (arte)
- `assets/characters/kimimaro/`: 44 tiras 192×160 (normal + Selo nível 2 `selo2_*`), contorno fino aplicado (backup `_antigo/contorno_2026-12-15`), retrato.
- Mapa: `tools/personagens/mapa_kimimaro.json`. Brutos do PixMiniMax em `_referencia/quadros/` (39 gerações; a Dança da Camélia foi refeita como `tsubaki2` e montada sem os arcos de corte).
- Animações: parado, andar, correr, pulo, pouso, aereo, ataque1–5 (combo J de 5), corrida_ataque (estocada com espada de osso), defesa, dano, caido, levantando, ko, tsubaki (U: espada do ombro, 3 cortes), jutsu (L: Teshi Sendan, dedos), karamatsu (CJ/FJ: corpo eriçado de ossos), secreto (ajoelhado com as palmas no chão: Sawarabi no Mai), transformar, vitoria; nível 2: selo2_parado/andar/correr/pulo/pouso/aereo, selo2_c1–c7, selo2_corrida_ataque, selo2_defesa/dano/caido/levantando/ko, selo2_tsuru (chicote de vértebras), selo2_secreto (broca de osso no braço).
- `data/roster.json`: kimimaro depois da tayuya, 2800 ryō, fase `campo_ossos`. Golpes pedidos à Frente 4.

### 15/12 noite (20) — VFX do Quarteto + Kimimaro e página de revisão
- 23 folhas de efeito do ChatGPT (`efeitos personagens/4xx_fx_*_gpt.png`) importadas em `data/fx/assets.json`: `kimi_*` (bala, corte, ossos_chao, floresta, espinhos, broca, yanagi), `jiro_*` (cupula, muralha, golem, bloco, pisao, drenar), `kido_*` (teia, kunai_ouro, flecha, explosao_ouro), `sakon_*` (rashomon, tarenken), `tayu_*` (notas, correntes, vermes, doki). Ligadas nos golpes pela Frente 4.
- 100 gravações no jogo (20 por personagem: normal, Selo nível 2, movimento/dano/vitória/ko) com `tools/revisao/roteiro_som.js`; gerador `scratchpad/gerar_som.py` → `docs/revisao_jutsus/quarteto_som.html`.
- Página "Golpes do Quarteto do Som e do Kimimaro": https://claude.ai/artifact/L5n8BsU6XLwiLxWgaogLNQ (marcações em `revisao_jutsus`, chaves `<id>__<golpe>`). As webp publicadas são cópias com perda leve (q=88), porque as 100 sem perdas passam do limite de 256 MiB por artefato.
- Avisado à Frente 4: Cabeçada do Ukon e Karamatsu sem dano no boneco a 50 px; Lança de Terra cai a ~200 px; escurecimento dos secretos não aparece nas folhas.

### 15/12 noite (21) — Regravados após a correção da Frente 4
- 13 gravações refeitas e republicadas na página do Quarteto (versão 1797382057-278a):
  - I↑J de Kimimaro (Karamatsu, 81 de dano), Jirōbō (Lança de Terra, 43, alvo a 50 px) e Sakon (Cabeçada do Ukon, 41).
  - Os 10 secretos (normal e Selo 2) dos 5 personagens, agora com a tela escura enquanto a técnica está em cena.
- `tools/revisao/roteiro_som.js`: o alvo do `sequencia_cima` voltou a 50 px para todos, porque o bloco do Jirōbō agora mira o inimigo.
- Na página, os 13 cards aparecem como "Refeito".

### 2026-12-15 (noite) — Kimimaro, rodada 2 (PixelLab/PixMiniMax, ~39 gerações)
- Refeitos conferindo com o anime: corrida_ataque (osso cresce da palma), investida (sequencia_pulo), tsubaki (osso do ombro, 15 q), yanagi (sequencia, lâminas dos ombros/cotovelos/pulsos), karamatsu (espinhos no corpo todo), selo2_c1..c7, selo2_corrida_ataque, selo2_tsuru (arranca a coluna), selo2_secreto (broca Hana no braço), selo2_fim.
- **Selo 1 novo:** manto rasga (s1rasga) + marcas em linhas de circuito e placas de osso desenhadas por código (`tools/personagens/marca_selo1_kimimaro.py`): selo1_transformar/fim/parado/andar/c1..c6.
- Tiras antigas em `assets/characters/kimimaro/_antigo/rodada2_2026-12-15/`; contorno colorido aplicado 1× nas 26 tiras novas. Frente 4 ligou yanagi/investida/selo2_fim. Frente 4 fez em seguida: rastro branco-osso, Selo 1 sem aura, Sawarabi sob cada inimigo, Hana com 3 travessias; as 17 cenas foram regravadas.
- Página do Quarteto republicada (versão 1797389736-6f2d) com 17 gravações do Kimimaro (14 regravadas + 3 do Selo 1).

### Kimimaro — rodada 3 (2026-12-16)
10 ajustes do usuário (lista em docs/revisao_jutsus/kimimaro_ajustes_rodada3.md), comparados com o anime. 14 tiras novas no PixMiniMax (16 gerações; jobs em `efeitos personagens/kimimaro/pl_r2/jobs.txt`, prefixos r3*/s1r3*/s2r3*):
corrida_ataque, investida, yanagi, karamatsu, selo1_c1..c6, selo1_fim (veste o manto), selo2_c6 (espada de osso do ombro, sem katana), selo2_tsuru, selo2_secreto (Hana 20q, broca cresce no braço).
fx:kimi_bala redesenhada como bola de osso redonda (32x20). Frente 4 acertou tempos, tirou kimi_espinhos da Karamatsu e kimi_broca da Hana, e a Hana vira a cada travessia.
Antigos em assets/characters/kimimaro/_antigo/rodada3_2026-12-16. Página do Quarteto republicada (versão 1797391244-b9c5), 11 cenas regravadas.

### Kimimaro — rodada 4 (2026-12-16)
7 tiras refeitas no PixMiniMax (12 gerações): corrida_ataque (chifre do antebraço, 10q), investida (espinhos cotovelo/joelho, 12q), yanagi (espinhos pelo corpo, 11q), selo1_c4 (cotovelada com chifre, 8q), selo2_c6 (joelhada + cotovelada, 12q), selo2_tsuru (mão puxa a coluna + chicote, 27q), selo2_secreto (broca com ponta para a frente, 20q). Sem espadas. Tempos ajustados pela Frente 4. Página republicada na versão 1797423358-078d. Detalhes: docs/revisao_jutsus/kimimaro_ajustes_rodada4.md. Jirōbō, Kidōmaru, Sakon e Tayuya: marcas da rodada 4 pendentes até o usuário pedir.

### Kimimaro — rodada 5 (2026-12-16)
9 gerações PixMiniMax. Estocada (12q), Yanagi (15q) e Investida (11q) com animação nova sem osso e ossos desenhados por código no estilo do leque do selo1_c6 (retos, longos, creme, nó, faixa dourada, ponta preta — preferência do usuário). Marca do Selo 1 refeita (linhas finas espaçadas só em volta do selo) em c1–c6, parado, andar e transformar. Combo do Selo 2: c1–c5 e c7 regerados com 14–15 quadros a 22 fps (antes 6–8); brilho e desgaste tirados pela Frente 4. Tempos pela Frente 4. Página republicada na versão 1797425032-258f. Detalhes: docs/revisao_jutsus/kimimaro_ajustes_rodada5.md. Backup: assets/characters/kimimaro/_antigo/rodada5_2026-12-16/. Outros 4 do Quarteto continuam pendentes.

### Kimimaro — rodada 6 (2026-12-16)

- Estocada: osso grosso e longo que sai da palma, num quadro de 288 px.
- Selo 1, golpe 1: soco novo com o braço do tamanho normal.
- Selo 1, golpe 6: explosão de ossos retos.
- Gastas 2 gerações.
- Página republicada na versão 1797429823-1007.
- Detalhes em docs/revisao_jutsus/kimimaro_ajustes_rodada6.md.

## 2026-12-16 — Selo Amaldiçoado 1 do Jirōbō, Kidōmaru, Sakon e Tayuya (marcas do anime)

Marcas pretas desenhadas por código sobre as tiras normais, conferidas com a Narutopedia (`docs/revisao_jutsus/quarteto_selo1_referencia_anime.jpg`):
Jirōbō corrente de triângulos, Kidōmaru espirais/vinhas, Sakon manchas e pingos, Tayuya linhas quebradas em zigue-zague.
Ferramentas: `tools/personagens/marca_selo1_quarteto.py` (padrões, pele por centróides, exclui contorno/olhos e a rocha erguida do Jirōbō) e
`tools/personagens/gerar_selo1_quarteto.py [ids] [--refazer]` (gera `selo1_<tira>.png` de todas as tiras do corpo, declara folhas/animações
`selo1_*`, `selo1_c1..cN` a partir dos golpes de `data/golpes/<id>.json`, `selo1_transformar` e `selo1_fim` a partir do `jutsu`).
Tiras: jirobo 25, kidomaru 27, sakon 30, tayuya 23 (tiras originais intactas; JSON anterior em `assets/characters/<id>/_antigo/selo1_2026-12-16/`).
Testado no jogo (entrada, combo, fim) sem erro no console; página do Quarteto atualizada com 12 gravações novas (v 1797450079-e8c1).
- 2026-12-16: usuário aprovou o Selo 1 dos 4 ("os selo 1 estao bons") e disse que o Manto da Raposa do Naruto (k1_*) atual está bom: não refazer.

### 2026-12-16 — Selo Amaldiçoado 1 do Sasuke (chamas do anime)
- Marcas do nível 1 como no anime: línguas de chama pretas (3 px) em colunas, só sobre a pele, nascendo do pescoço. Referência: docs/revisao_jutsus/sasuke_selo1_referencia_anime.jpg.
- `tools/personagens/gerar_selo1_sasuke.py` gera `selo1_<folha>` de todas as tiras normais (também em skins/preto), marca o combo `selo1_c1..c7` a partir das cópias limpas em `_antigo/selo1_2026-12-16/limpo/`, e cria `selo1_transformar`/`selo1_fim` do jutsu. Textura `tex_chamas` em marca_selo1_quarteto.py.
- `selo1_c1`: punho gigante reduzido por código (braço da frente a 72%×62%, quadros 2–4). Original em `_antigo/selo1_2026-12-16/selo1_c1_mao_grande.png`.
- Frente 4 ligou (prefixo da amplificação + entrada/fim). Gravado (amp_selo1, amp_selo1_fim) e página do Sasuke atualizada (v 1797451780-8ca7); marcação do amp_selo1 zerada para nova revisão.
- (mesmo dia) Usuário: "as marcas não podem estar nas roupas". Pele agora exige tom quente (`TOM_PELE` em marca_selo1_quarteto.py: r−g ≥ 36 e r−b ≥ 42); shorts brancos, faixas, camisa e a faixa bege da roupa preta ficam limpos. 73 tiras regeradas.
- (mesmo dia) Frente 4 ligou o Selo 1 às tiras (prefixo da amplificação + entrada/fim). Gravado no jogo (sasuke_amp_selo1, sasuke_amp_selo1_fim) e página "Golpes do Sasuke" atualizada (v 1797451780-8ca7); marcação antiga do amp_selo1 zerada para nova revisão.

## 2026-12-16 — Skins completas: piloto pelo ChatGPT (regra: skin cobre todos os golpes do original)
- Faltam 70 tiras/483 quadros (Sasuke preto 54, Kakashi ANBU 11, Shikamaru chūnin 5); PixelLab só tem 109 gerações até 02/01/2027.
- Piloto: Shikamaru chūnin `concentracao_c1` vestido no ChatGPT. Entrada: `tools/personagens/skins/skin_gpt_entrada.py` (guarda da skin + quadros
  da tira em grade, 3×, magenta). Importação: `tools/personagens/skins/skin_gpt_importar.py` (acha os bonecos, escala única pela mediana das alturas,
  paleta da skin aprovada, alfa premultiplicado para não sujar a borda de magenta, encaixe pela maior sobreposição com o quadro original; `--orig`,
  `--usar`, `--escala`). O GPT pulou o último quadro na 1ª folha; o refeito com 7 fugiu das poses, então ficou 1ª folha (6) + último quadro da 2ª.
- Tira em `assets/characters/shikamaru/skins/chunin/concentracao_c1.png` (arquivo novo); gravação `docs/revisao_jutsus/piloto_skin_gpt_shikamaru_jogo.webp`
  e GIF `piloto_skin_gpt_shikamaru.gif`. Console limpo; skin do save voltou a null. Aguardando o usuário aprovar o método antes das outras 69 tiras.

### 2026-12-16 (noite) — skins cobrem todos os golpes do original
- Usuário aprovou o piloto ("Sim, faça todas"). As 3 skins agora têm TODAS as folhas do original: Sasuke preto 118/118, Kakashi ANBU 45/45,
  Shikamaru chūnin 31/31 (conferido no jogo: 194 texturas `<id>@<skin>:<folha>` carregam, tamanhos iguais aos originais, console limpo).
- Pelo ChatGPT (entrada + `skin_gpt_importar.py`, lote em `tools/personagens/skins/trabalho/gpt_lote/`, `imp.sh` e `imp_selo1.sh`):
  Shikamaru `concentracao_c2..c5`; Kakashi `sharingan_c2..c5`, `mangekyo_c1..c6`; Sasuke `sharingan_c1..c5`, `selo1_c1..c7`
  (Selo 1: importado da cópia limpa `_antigo/selo1_2026-12-16/limpo/` e marcado depois com `marca_selo1_quarteto.tira`, marcas só na pele).
- Por código: Sasuke `s2_*` (42 tiras) com `tools/personagens/skins/s2_vestir_preto.py` (recolore só a roupa). Lacunas: sem a faixa do braço
  esquerdo no Selo 2; em `s2_transformar`/`s2_destransformar` os quadros da forma normal ficam sem a faixa.
- Correções à mão: calça do Shikamaru c4 saiu oliva (repintada de azul-marinho); Sasuke `selo1_c6` com cinto fino (apagado);
  `selo1_c7` veio fora de ordem (`--usar 3,1,2,4,5,6`; o índice 0 é a referência); `sharingan_c3` com bolsa do quadril grande e branco nos 2 pulsos (aceito, anotado).
- Página das skins atualizada (versão 1797454810-dfb4): 194 animações, 103 novas com "NOVO ·" no nome; chaves `<id>__skin2_<skin>_<anim>`.

## 2026-12-17 — Skins: rodada de ajustes (export "Skins: animações para ajustar")
- Shikamaru chūnin (10 tiras: pulo, aéreo, chute giro, arremesso, kagemane manter, concentração e c2–c5): colete fechado, sem branco no ombro,
  manga igual em todos os quadros. Backup em `assets/characters/shikamaru/skins/chunin/_antigo/colete_2026-12-17/`.
- Sasuke preto: faixa SÓ no braço da frente (punho do lado direito da tela) em caido, defesa, selo1_caido, selo1_defesa, sharingan_c1–c5 e selo1_c1–c7
  (backup `_antigo/faixa_2026-12-16/`) e nas 42 tiras `s2_*` do Selo 2 (backup `_antigo/s2_2026-12-17/`).
- Selo 2: faixa pintada no ChatGPT (folha por tira, 1ª célula = referência), colada na v2 por código. Scripts em
  `tools/personagens/skins/trabalho/braco/` (`s2_proc.sh`, `s2_colar.py`, `s2_ret.py`, `s2_ret2.py`, `s2_clonar.py`, `s2_limpar.py`);
  casos especiais em `notas_s2.txt` (asa cobrindo o braço = sem faixa; transformar/destransformar com quadros da forma normal).
- Limpeza final: azul-marinho da roupa clássica → cinza-escuro (fora das sandálias) e franja roxa → contorno.
- Conferido no jogo (`?forma=selo2`, skin preto): 42 texturas `sasuke@preto:s2_*`, faixa visível, console limpo.
- Página das skins atualizada (versão 1797546072-cd07): 68 animações com "REFEITO 17/12 ·" no nome. Aguardando Bom/Ajustar.
