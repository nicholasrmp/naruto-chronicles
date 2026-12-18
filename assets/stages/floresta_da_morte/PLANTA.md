# Planta — Floresta da Morte, Parte I (`floresta_da_morte`) · 6 trechos · método da Ponte + mapa vivo

Fonte: `docs/DESIGN_v0.2.md` §5.1/§5.2 e `docs/PLANO_v0.2.md` (Parte C, Frente 2). Valores de vida e quantidades são **ponto de partida**,
ajustáveis no JSON. Regras de sempre: parede/fundo com base em y=198, calçada 198–232 (itens base 231, com sombra), chão andável 232–347, HUD 0–62 livre.
`data/stages/floresta_da_morte.json` já está em **6 partes** (12.200 px) com arte nas 6 (2026-12-04). Os inimigos novos ainda não existem: os trechos usam **substitutos**
(Itachi no lugar do Orochimaru, ninjas comuns no lugar de Dosu/Zaku/Kin e do trio da Chuva); os adversários e chefes NÃO entram na nota do cenário. O mapa vivo (patrulhas rivais, cobra,
colmeia, armadilhas interativas) ainda não foi implementado: só o cenário e as peças de decoração são julgados.

## Missão (Exame Chūnin, Parte I)
Objetivo: obter os pergaminhos Céu/Terra e chegar à torre. **Coleta automática**, sem inventário (o pergaminho aparece como item/evento e conta sozinho).
Progressão lateral com profundidade. **Sem ondas rígidas onde o evento dinâmico já resolve o encontro**; o trecho só libera a câmera quando a condição de
progresso é cumprida (inimigos mortos, fugidos ou mortos pela facção rival — nunca trava se alguém foge).
Tempo par provisório 600 s; chefes: Orochimaru (trecho 4, termina em **retirada**, não em morte) e Equipe do Som (trecho 5); minichefe trio da Chuva no 6.

| # | trecho | largura | encontros (provisório) | cenário / parede de fundo | marcos e objetos |
|---|---|---|---|---|---|
| 1 | Portão 44 e genins | 1800 | 3 ondas curtas | portão 44 e cerca de arame/madeira, mata alta atrás, luz de dia | placa do portão, cerca, pergaminhos Céu/Terra (início), moitas |
| 2 | Mata e animais | 2400 | 2 patrulhas rivais + fauna (**protótipo do mapa vivo**) | mata densa, raízes e cipós, copas fechadas | troncos, caixas, pedras, colmeia, arbustos, armadilhas, cobra |
| 3 | Território das serpentes | 2400 | fauna + elite + **serpente colossal** (fim) | mata úmida com musgo e névoa baixa | ninho/ovos, raízes grandes, poças, ossada, cipós |
| 4 | Orochimaru | 1800 | **chefe** (disfarce Shiore → revela aos 70%; serpente gigante ao fundo aos 30%) | clareira de raízes enormes, céu aberto na copa | raízes que formam arena, tronco caído, clareira escurecida |
| 5 | Equipe do Som | 1800 | **Dosu / Zaku / Kin** (barras independentes) | a mesma clareira de raízes, composição nova (ver "Arte") | tags/fios de Kin, pedras para o Zaku, troncos |
| 6 | Caminho da torre | 2000 | elites + **trio da Chuva** (Oboro 400 / Kagari 350 / Mubi 350) | exterior da torre: base de pedra, raízes subindo, portal | torre ao fundo, escadaria, pergaminhos entregues na porta |

Total ≈ 12.200 px. A ordem é a do design (§5.1): portão/genins → mata/animais → serpentes/colossal → Orochimaru → clareira/Som → caminho da torre/Oboro-Kagari-Mubi.

## Inimigos (a fonte dos ids é a sessão de inimigos / Frente 1; o que não existe usa substituto até a arte chegar)
- **Já existem** (`data/characters/`): `ninja_renegado`, `ninja_nevoa`, `renegado_veterano`, `kunoichi_renegada`, `atirador_shuriken`, `gaara`, `itachi`, `mizuki`.
- **Faltam** (pedido à Frente 1): Chuva (combatente 100, artilheiro 80 guarda-chuva/senbon, ilusionista 90 com 2 clones inofensivos), Grama (emboscador 110 com
  substituição, armadilheiro 85 com tags), Som (combatente 130, artilheiro 100), elites Chuva 250 / Grama 280 / Som 300; fauna: serpente 220, centopeia 140,
  sanguessuga 40, tigre 180, aranha 120, **serpente colossal 500**; chefes **Orochimaru 2500**, **Dosu 850**, **Zaku 700**, **Kin 550**; trio **Oboro 400 / Kagari 350 / Mubi 350**.
- Substitutos até lá (só para testar a progressão): `ninja_renegado` (Grama/Chuva), `ninja_nevoa` (emboscadores), `renegado_veterano` (elites), `itachi` no lugar do Orochimaru (já era assim),
  `kunoichi_renegada` para a Kin. Marcar com `_chefePlanejado`/`_substituto` no JSON.
- No máximo 2 ataques maiores ao mesmo tempo (coordenador de encontros, Frente 4).

## Mapa vivo — protótipo mínimo (P2), no trecho 2, junto com a Frente 4
Frente 2 monta objetos, eventos e a leitura visual; a **IA de facção e o dano** são da Frente 4 (acordar o contrato antes: facção, alvo, agressão, reação a dano, prioridades).
**Sem fogo no cenário** (fogo de jutsu só dá dano ao combatente, nunca propaga).

| Item do protótipo | Já existe? | O que falta |
|---|---|---|
| 2 patrulhas rivais (ex.: Chuva × Grama) | não | facções e alvo entre inimigos — **Frente 4**; Frente 2 só posiciona o spawn e a rota |
| Cobra | não | sprite e IA de fauna (Frente 1/4); cenário só dá a toca e o gatilho |
| Colmeia | não | perigo novo em `Perigos.js`: impacto libera enxame temporário contra os próximos (orçamento de entidades, duração, limpeza) |
| Arbusto | sim (quebrável; `entrada: "arbusto"`) | arbusto que esconde inimigo/item e revela ao ser atingido — extensão de `ObjetosCenario`/`Eventos` |
| Tronco, pedra | em parte (`itensChao` com `tipo: "pesado"`, pegar e arremessar) | colisão por massa e rolar (tronco) |
| Caixa | sim (quebrável com conteúdo) | — |
| Armadilha (fio/tag) | em parte (`corda`/`selo` em `Perigos.js`: quem pisa, jogador ou inimigo) | acionável por qualquer combatente, com aviso e cooldown já existem; falta a variante "tag" do design |
| Ambientação (pássaros, insetos, folhas, vegetação balançando) | sim (`ambiente`, `clima.folhas`, vento) | só arte |

Cada evento tem gatilho, condição, cooldown, orçamento de entidades, aviso visual/sonoro, duração e limpeza; nunca bloqueia a saída por evento opcional;
sem predadores infinitos. Só expandir depois de testado.

## Arte (pipeline já aprovado: âncora ChatGPT → PixelLab pro → objetos no ChatGPT)
Composição da âncora com a linha da parede de fundo a ~58% (1536×1024) → `create_image_pro` 640×360 (25 gerações) com referência + estilo da âncora → `kit_parte.py`/`kit_mata_base.py`.
Cenários distintos pedidos pelo design: (1) portão 44/cerca, (2) mata densa com raízes e cipós, (3) mata úmida com musgo e névoa, (4) clareira de raízes, (5) exterior da torre.
- **5 fundos novos = ≈125 gerações do PixelLab** (3 versões de âncora no ChatGPT por fundo, sem custo de PixelLab). O trecho 5 reaproveita o fundo (4) com módulo, props e luz diferentes
  (risco: "mesmo fundo em várias partes" foi o pedido mais repetido dos juízes — se o usuário preferir, um 6º fundo = +25).
- **Acima de ~60 gerações é preciso o OK do usuário no chat antes de gastar.** Sugestão: começar pelo fundo 1 (25 gerações), validar pela captura, depois o 2.
- Objetos/figurantes/efeitos no ChatGPT: portão e cerca, placa 44, raízes/cipós de frente, ninho e ovos, ossada, colmeia, torre e escadaria, serpente colossal ao fundo (trecho 3 e 4), tags e fios, pergaminhos Céu/Terra.
- Aceite: nota 8 em cada requisito (`docs/rubrica_cenarios.md`). Processo da Parte A do plano: medir por script antes; o usuário valida pela captura **antes** dos juízes;
  no máximo 2 juízes por pacote e 2 rodadas de retoque; `juiz-final` (Opus) só na entrega.

## Pendências (não mexer antes de resposta)
1. OK do usuário para o gasto de PixelLab (≈125 gerações para 5 fundos; por fundo = 25).
2. Contrato de facção/dano entre Frente 2 e Frente 4.
3. Lista de inimigos novos da Floresta com a Frente 1 / sessão de inimigos.
4. Recompensas e desbloqueios (o design deixa pendente).

## 2026-12-05 — VFX e criaturas de cenário ligados (pedido do usuário) + referências dos comuns
- **VFX de ambiente novos (ChatGPT → `tools/fx/importar_efeito.py`):** `cen_enxame` (vespas em laço, ao redor da `colmeia` do P2, só visual até a Frente 4 fazer o perigo), `cen_morcego` (cruza a tela de tempos em tempos no P2–P5, `velocidade` em `EfeitosCenario.js`), `cen_esporos` (esporos de cogumelo, P2 e P3). Já existiam: `cipo_cobra` (P2–P4), `serpenteFundo` (P3/P4), `olhos` (P2–P5).
- **Inimigos comuns:** só as REFERÊNCIAS (5 de 7 prontas; as 2 do Som esperam o limite do ChatGPT) em `efeitos personagens/fm_ref_*.png`; detalhes e pendências em `docs/refs_inimigos_floresta_da_morte.md`. O sprite e o JSON são da Frente 1.
- As peças do Exame Parte II feitas por engano (Shukaku, serpente roxa, estátua das mãos, balcão, penas, areia, explosão, fumaça) ficaram guardadas para a Parte II; nada disso está ligado na Floresta da Morte.

## 2026-12-05 — Cortes de escopo (decisão do usuário)
Não serão feitos: **Grama emboscador** (substituição), **elite da Chuva** e **elite do Som**. A fase fica com os comuns já prontos (Chuva artilheiro; Grama armadilheiro e elite), a fauna, os chefes (Orochimaru, Equipe do Som) e o trio da Chuva (Oboro/Kagari/Mubi) como minichefes. Os substitutos `ninja_nevoa`/`ninja_renegado` continuam nas ondas para completar o número de inimigos.
