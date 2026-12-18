# Revisão dos cenários — rodada 1 (2026-12-03)

Régua: `docs/rubrica_cenarios.md` (6 requisitos; dois juízes por fase, vale a nota MAIS BAIXA entre juízes e partes; meta 9, piso 8 por parte).
Juízes: A = `cenarios-revisor` (geral), B = `cenarios-revisor-objetos`. Pacotes em `assets/stages/<fase>/_juizes/` (3 capturas por parte, eventos,
objetos 1× e 3×, âncora). Inimigos provisórios fora da nota. Ressalva dos próprios juízes: julgaram imagens paradas (sem ver movimento) e
quase nenhum fez recorte a 3×.

## Notas mantidas (menor nota entre os dois juízes e todas as partes)
| Fase | Fidelidade | Composição | Acabamento | Beleza | Vida/eventos | Profissionalismo |
|---|---|---|---|---|---|---|
| Campo de Treinamento | 7,5 | 7 | **6,5** | 8 | 8 | 7 |
| Floresta de Konoha | 8 | 7,5 | 8 | 8,5 | 7,5 | 8 |
| Estrada para as Ondas | 7 | 7 | 7,5 | 8,5 | 8 | 7,5 |
| Lago da Névoa | 7,5 | 7 | 7 | 8 | 7 | 7 |
| Ponte do Naruto | 8 | 7,5 | 7 | 8 | 7,5 | 7,5 |

Notas por parte e juiz:
- Campo — A: P1 8,5/8/8/8,5/8,5/8 · P2 8/7,5/8/8,5/8/8 · P3 7,5/7,5/7,5/8,5/8/7,5 — B: P1 8,5/8/7/8,5/8,5/7,5 · P2 8,5/8/7/8,5/8/7,5 · P3 8/7/6,5/8/8/7
- Floresta — A: P1 8,5/8/8,5/8,5/7,5/8 · P2 8/8/8,5/8,5/7,5/8 · P3 9/8,5/8,5/9/8/8,5 — B: P1 8/7,5/8/8,5/7,5/8 · P2 8,5/8/8/8,5/7,5/8 · P3 8/8/8/8,5/8/8
- Estrada — A: P1 7/7/7,5/8,5/8/7,5 · P2 7,5/7/8/8,5/8/7,5 · P3 7,5/7/8/8,5/8,5/7,5 — B: P1 8,5/8/8,5/9/8,5/8,5 · P2 8,5/8/8,5/9/8/8,5 · P3 8/8/8,5/8,5/8,5/8
- Lago — A: P1 8/7,5/8/8,5/8/8 · P2 8,5/8/8/8/8,5/8 · P3 9/8/8,5/9/8,5/8,5 — B: P1 8/7/7/8,5/7/7 · P2 8/7,5/7,5/8,5/7/7,5 · P3 7,5/7,5/7/8,5/7,5/7,5
- Ponte — A: P1 9/8,5/8,5/9/8/8,5 · P2 9/8/8,5/9/7,5/8,5 · P3 9/8,5/8,5/9/8/8,5 · P4 8,5/8/8/8,5/8/8 · P5 8/7,5/7/8/8/7,5 — B: P1 9/8/8,5/9/8/8,5 · P2 9/8/8,5/8,5/8/8,5 · P3 9/8,5/8,5/9/8,5/8,5 · P4 8,5/8/8/8,5/7,5/8 · P5 8/8/7/8,5/7,5/7,5

## O que os juízes pediram (agrupado)
**Em todas as fases (os dois juízes, quase sempre):**
1. Sombra de contato sob TODOS os objetos soltos (caixote, barril, jarro, tocos, pedras, postes, barraca, carroça, cabana, pergaminho).
2. Emenda paredão/chão em y≈198 é uma linha reta dura: faixa de transição (moitas, capim, raízes, pedras) sobre a linha + sombra suave.
3. Repetição: o mesmo marco/árvore/objeto a cada tela e o mesmo tile de chão; criar variantes (espelhar, tom, tamanho), espaçar com ritmo, um marco único por parte.
4. Chão uniforme e vazio: manchas, trilhas, sulcos, pedrinhas, poças variadas, sem padrão repetido a cada 640 px.
5. Vida visível: capim e plantas balançando ao vento, bichos maiores e mais legíveis, eventos que se leem em tela.
6. Partes com o mesmo fundo (Campo P2/P3, Estrada P1/P2/P3, Floresta P2/P3): cada parte com identidade própria.

**Por fase:**
- **Campo:** P3 riacho fino e reto, cachoeira "fio colado", varetas verticais na água (x≈160/300–355), toco na água, ponte sem ligar margens, água azul saturada;
  pedra memorial não aparece na P2; Monumento Hokage coberto pelo cartão de título no começo; samambaia de frente invadindo a faixa de luta.
- **Floresta:** P1 sem telhados de Konoha/portão (muro contínuo); P3 sem a lua cheia grande, pergaminho só no meio; objeto fino atravessando o telhado da cabana;
  halo azul nas bordas do torii/torre (recorte); sebe com franja roxa; caixas/potes de feira na mata.
- **Estrada:** portão de Konoha pequeno e genérico, vão mostrando mato (devia ver a vila), escala ruim com o Tazuna; P3 sem identidade (mata baixa, névoa, mar);
  estrada lisa sem sulcos; lápide/pinheiro repetidos.
- **Lago:** `ponte_longe` com borda retangular/vinheta visível (ALTA para B); cais contínuo e vazio (barco, caixas de peixe e rede quase não aparecem);
  árvore da espada colada à esquerda/sob o HUD e o diálogo cobrindo a espada; árvore da mata P2 pastel/fora de estilo e repetida; faixa clara na base do cais;
  eventos pequenos (Kakashi, Zabuza na espada, coelho de 8 px).
- **Ponte:** P5 fim do tabuleiro = corte vertical reto com bloco de água colado (ALTA, os dois juízes); pórtico/andaime/fôrmas/caixotes repetidos;
  pilares do fundo da P4 como blocos chapados; vãos da P4 com borda/saturação destoando; abrigo semitransparente na névoa (P3); casa sob o HUD (P1);
  carga do pórtico não aparece caindo.

## Resultado
Nenhuma fase chega a 9; todas têm ao menos um requisito abaixo do piso de 8. Próximo passo: rodada de correções (ver ESTADO_CENARIOS.md) e nova leitura dos dois juízes.


# Rodada 2 (mesmo dia, depois dos consertos gerais e de fase)
Consertos entre as rodadas: sombra de contato automática; franja de capim na base do paredão; variação automática de peças repetidas;
decalques no chão; vento nas plantas; coelho/sapo maiores; riacho do Campo sem emendas, com cachoeira maior e pedras na margem; ponte do Lago
recortada pela névoa, cais com barco/rede/caixas, árvores com musgo e árvore da espada no centro; portão grande de Konoha com a vila no vão;
telhados de Konoha acima do muro da Floresta; fim quebrado do tabuleiro da Ponte (ChatGPT).

## Notas mantidas (menor nota entre os dois juízes e todas as partes) — rodada 1 → rodada 2
| Fase | Fidelidade | Composição | Acabamento | Beleza | Vida/eventos | Profissionalismo |
|---|---|---|---|---|---|---|
| Campo | 7,5 → **8** | 7 → **8** | 6,5 → **8** | 8 → **8,5** | 8 → 8 | 7 → **8** |
| Floresta | 8 → 8 | 7,5 → 7 | 8 → 7,5 | 8,5 → 8 | 7,5 → 7,5 | 8 → 7,5 |
| Estrada | 7 → **8** | 7 → **7,5** | 7,5 → **8** | 8,5 → 8,5 | 8 → 8 | 7,5 → **8** |
| Lago | 7,5 → **8** | 7 → 7 | 7 → **8** | 8 → **8,5** | 7 → **7,5** | 7 → **7,5** |
| Ponte | 8 → 8 | 7,5 → 7,5 | 7 → **7,5** | 8 → 8 | 7,5 → 7,5 | 7,5 → 7,5 |

Melhores partes: Ponte P1 (juiz A: 9/8,5/9/9/8,5/9), Campo P1 (juiz A: 9/8,5/8,5/9/8,5/8,5), Estrada P1 (juiz A: 9/8/8/9/9/8).

## O que ainda segura as notas (citado pelos dois juízes)
1. **Fundo repetido / partes com o mesmo fundo** (Campo P2=P3; Estrada P1=P2=P3 com a lápide a cada tela; Floresta P2=P3; mureta/fôrmas da Ponte a cada 96–190 px).
2. **Chão "carimbo"**: as mesmas manchas de terra no mesmo lugar em toda captura (o próprio ladrilho do chão se repete; os decalques não bastaram).
3. **Coisas cobrindo o lutador**: samambaia/capim de frente (Floresta, Estrada P3), pilhas de toras atrás do Naruto (Ponte P2–P4).
4. **Fim da Ponte (P5)**: a borda esquerda da peça nova ficou esfumada (degradê fora do pixel art), o mar dela é mais saturado que o do fundo e a mureta
   continua flutuando sobre o mar depois do fim do tabuleiro.
5. **Zona do HUD**: topo do portão grande da Estrada, telhado da casa da Ponte P1, árvore da espada do Lago.
6. **Floresta P1**: falta a calçada clara entre o muro e o gramado (o muro "flutua").
7. **Vida em capturas paradas**: os juízes não veem vento/água/bichos; eventos pequenos (Kakashi na bolha, ninjas nas árvores).


# Rodada 3 (consertos sem PixelLab)
Consertos: fim da Ponte com recorte duro, mar no tom da névoa e mureta parando antes; chão "largo" (ladrilho + espelhado) nas 5 fases;
plantas de frente no máximo 28 px dentro da faixa de luta; portão da Estrada a 75% e à direita do retrato; casa da Ponte P1 fora do HUD;
calçada de terra na Floresta P1 (`gerar_calcada.py`).

## Notas mantidas — rodada 1 → 2 → 3
| Fase | Fidelidade | Composição | Acabamento | Beleza | Vida/eventos | Profissionalismo |
|---|---|---|---|---|---|---|
| Campo | 7,5 → 8 → 7,5 | 7 → 8 → 7,5 | 6,5 → 8 → 7,5 | 8 → 8,5 → 8 | 8 → 8 → 7,5 | 7 → 8 → 7,5 |
| Floresta | 8 → 8 → **8,5** | 7,5 → 7 → **8** | 8 → 7,5 → **8** | 8,5 → 8 → **8,5** | 7,5 → 7,5 → **8** | 8 → 7,5 → **8** |
| Estrada | 7 → 8 → 7 | 7 → 7,5 → 6 | 7,5 → 8 → 8 | 8,5 → 8,5 → 8 | 8 → 8 → 7 | 7,5 → 8 → 7 |
| Lago | 7,5 → 8 → 8 | 7 → 7 → 7,5 | 7 → 8 → 7,5 | 8 → 8,5 → 8,5 | 7 → 7,5 → 7,5 | 7 → 7,5 → 8 |
| Ponte | 8 → 8 → 7,5 | 7,5 → 7,5 → 7 | 7 → 7,5 → 6,5 | 8 → 8 → 7,5 | 7,5 → 7,5 → 7 | 7,5 → 7,5 → 7 |

Leitura: a nota oscila ±1 entre juízes novos a cada rodada (o mesmo cenário levou 8 e 6 em Composição na Estrada). A Floresta subiu em tudo.
O que derruba agora, nos dois juízes, é quase só o que pede ARTE NOVA:
1. **Mesmo fundo em várias partes** (Estrada P1=P2=P3 com a lápide a cada tela — ALTA para um juiz; Campo P2=P3; Lago com o mesmo pinheiral).
2. **Kit de peças curto** (a mesma caixa, barril, jarro, tora e pilha em todas as telas; mureta/fôrmas/pilares da Ponte em cadência fixa).
3. **Ponte P5**: a peça do fim ainda forma um retângulo de mar mais claro na emenda com o fundo e um juiz viu uma marca "M" nela (conferir).
4. **Eventos que as capturas não mostram** (Zabuza na espada, Kubikiribōchō, emboscada no capim, barco do remador): Vida fica em 7–8 com imagens paradas.
5. Pontuais: faixa de névoa com borda reta no pé da árvore da espada (Lago P3); céu chapado do Campo P1; poça da Estrada P3 pequena e no canto.


# Rodada 4 (fundos novos no PixelLab + peças novas do ChatGPT + capturas de evento)
Consertos: fundo próprio em Campo P3 (rio com cachoeira), Estrada P2 (arrozais) e P3 (costa na névoa), Floresta P3 (clareira com lua);
quebráveis novos (sacos, cesto de peixe, lenha, balde, caixa de pano); névoa com pontilhado Bayer; limpeza do fim da Ponte; pacote com `evento_parteN.png`.

## Notas mantidas (a menor dos dois juízes) — rodada 1 → 2 → 3 → 4
| Fase | Fidelidade | Composição | Acabamento | Beleza | Vida/eventos | Profissionalismo |
|---|---|---|---|---|---|---|
| Campo | 7,5 → 8 → 7,5 → **8** | 7 → 8 → 7,5 → **8** | 6,5 → 8 → 7,5 → **8** | 8 → 8,5 → 8 → **9** | 8 → 8 → 7,5 → **8,5** | 7 → 8 → 7,5 → **8,5** |
| Floresta | 8 → 8 → 8,5 → 7,5 | 7,5 → 7 → 8 → 7,5 | 8 → 7,5 → 8 → 7,5 | 8,5 → 8 → 8,5 → 8,5 | 7,5 → 7,5 → 8 → 7,5 | 8 → 7,5 → 8 → 8 |
| Estrada | 7 → 8 → 7 → 7 | 7 → 7,5 → 6 → **7,5** | 7,5 → 8 → 8 → 7,5 | 8,5 → 8,5 → 8 → 8 | 8 → 8 → 7 → **8** | 7,5 → 8 → 7 → **7,5** |
| Lago | 7,5 → 8 → 8 → 7 | 7 → 7 → 7,5 → 7 | 7 → 8 → 7,5 → **8** | 8 → 8,5 → 8,5 → 8,5 | 7 → 7,5 → 7,5 → 7,5 | 7 → 7,5 → 8 → 7,5 |
| Ponte | 8 → 8 → 7,5 → **8** | 7,5 → 7,5 → 7 → **7,5** | 7 → 7,5 → 6,5 → **7,5** | 8 → 8 → 7,5 → **8** | 7,5 → 7,5 → 7 → **7,5** | 7,5 → 7,5 → 7 → **7,5** |

Primeiro 9 numa nota mantida: Beleza do Campo. Campo e Ponte subiram em tudo; Estrada subiu (P1 e P2 já beiram 9, a P3 segura tudo).

## Defeitos vistos pelos DOIS juízes (prioridade da rodada 5)
1. **Estrada P3**: linha horizontal reta em y≈233 (ALTA para o juiz A); penhasco da névoa com borda esfumada retangular; chão de lama escura
   contra "estrada seca"; acácias/cúpulas de pedra com cara de savana (juiz A).
2. **Ponte P5**: o fim do tabuleiro ainda é ALTA nos dois (faixa chapada cinza entre mar e tabuleiro, topo da névoa reto, pilar-fantasma).
   **Ponte P2–P4**: mureta com a mesma mancha em "T" a cada laje; fôrmas e pilares em cadência fixa; portal da P1 cortado no começo da P2.
3. **Lago P1**: o cais é uma cerca contínua sobre lama, com o chão vazio; a Grande Ponte só aparece minúscula numa captura.
   **Lago P2/P3**: anéis de ondinha flutuando sobre o mato (longe da água).
4. **Floresta**: lua cheia da P3 atrás do HUD; torii/torre de vigia com halo azul retangular; halos das lanternas em disco duro; pergaminho
   gigante pequeno demais; calçada da P1 vazia.
5. **Campo P3**: cachoeira com borda esfumada (halo) e atrás do HUD; fileira de pedras da margem em ritmo fixo.
6. **Em todas**: manchas do chão e peças repetidas (caixa, moita, carroça, toco com kunai); sombras de contato fracas em peças pequenas.


# Rodada 5 (consertos sem PixelLab) — meta baixada para 8 pelo usuário
Consertos: ver ESTADO_CENARIOS (fim da Ponte refeito, mureta variada, cais do Lago em trechos, lua/halo/pergaminho da Floresta, recortes de pixel,
faixa verde da Estrada P3, manchas grandes no chão).

## Notas mantidas (a menor dos dois juízes) — rodada 4 → 5
| Fase | Fidelidade | Composição | Acabamento | Beleza | Vida/eventos | Profissionalismo | Meta 8 |
|---|---|---|---|---|---|---|---|
| Campo | 8 → 8 | 8 → 8 | 8 → 8 | 9 → 8,5 | 8,5 → 8,5 | 8,5 → 8 | **passa** |
| Floresta | 7,5 → **8** | 7,5 → **8** | 7,5 → **8** | 8,5 → 8,5 | 7,5 → **8** | 8 → **8,5** | **passa** |
| Estrada | 7 → **8,5** | 7,5 → **8** | 7,5 → 6 | 8 → **8,5** | 8 → **8,5** | 7,5 → 7 | não (P3) |
| Lago | 7 → **8** | 7 → **7,5** | 8 → 7,5 | 8,5 → 8,5 | 7,5 → **8** | 7,5 → 7,5 | não (P3) |
| Ponte | 8 → **8,5** | 7,5 → **8** | 7,5 → **8** | 8 → 8 | 7,5 → **8** | 7,5 → **8** | **passa** |

O que segura:
- **Estrada**: o penhasco `costa_p3` recortado com alfa pontilhado virou "resto de gerador" flutuando no céu (ALTA nos dois juízes, Acabamento 6);
  casa de palha e espantalho da P2 com franja de céu/arrozal. Decisão: as três peças saem da fase (não há recorte limpo automático).
- **Lago P3**: faixa escura/borrada entre o paredão e o chão (y≈205–240) — era a névoa repetindo o topo da textura (128 px numa faixa de 150) e o
  degradê escuro do chão; lâmina da espada aparecendo sem a árvore na borda da tela.

# Rodadas 6–9 (só as fases abaixo de 8) — TODAS AS 5 FASES NA META 8
- Estrada (rodada 6): sem `costa_p3`, casa de palha e espantalho → juiz A 8/8/8,5/8,5/8,5/8,5, juiz B 8,5/8/8/8,5/8/8. **Passa.**
- Lago: névoa sem a borda reta (textura na altura da faixa), pé do paredão mais claro, árvore da espada recuada (rodada 6: um juiz 7,5);
  árvore da P2 fora do selo ONDA e topo do tronco sumindo na névoa (rodada 7: pontilhado criticado → trocado por degradê liso); rede e pedra
  no fim da P1, Kakashi na Prisão de Água visível no evento do chefe (rodada 8: Vida da P3 em 7); névoa da P3 mais densa (Kirigakure, alfa 0,5).
  Rodada 9: juiz A 8/8/8/8,5/8,5/8,5, juiz B 8,5/8/8/8,5/8/8,5. **Passa.**

## Notas mantidas finais (a menor dos dois juízes, menor parte)
| Fase | Fidelidade | Composição | Acabamento | Beleza | Vida/eventos | Profissionalismo |
|---|---|---|---|---|---|---|
| Campo (r5) | 8 | 8 | 8 | 8,5 | 8,5 | 8 |
| Floresta (r5) | 8 | 8 | 8 | 8,5 | 8 | 8,5 |
| Estrada (r6) | 8,5 | 8 | 8 | 8,5 | 8 | 8 |
| Lago (r9) | 8 | 8 | 8 | 8,5 | 8 | 8,5 |
| Ponte (r5) | 8,5 | 8 | 8 | 8 | 8 | 8 |

Pedidos que se repetem e ficam para quando houver arte nova (não seguram a meta 8): variantes das peças de kit (caixa, balde, tufos),
chão com mais tipos de piso, eventos de água visíveis em imagem parada (barco do remador, Kubikiribōchō girando), vegetação da Estrada P3
com cara de savana (acácias da âncora pro_p3).
