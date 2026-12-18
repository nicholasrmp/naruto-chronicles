# Exame Chūnin Parte II — VFX e criaturas de CENÁRIO (Frente 2) × o que é da Frente 1

Fonte: `docs/DESIGN_v0.2.md` §5.3. Quatro trechos, só com dados por enquanto (`data/stages/arena_torre|arena_chunin|telhados_konoha|floresta_gaara.json`, sem `camadas`: o jogo desenha o provisório). Os fundos novos (PixelLab, ~25 gerações cada) esperam autorização do usuário; as peças abaixo vêm do ChatGPT (grátis).

## Divisão de trabalho
- **Cenário (aqui):** efeitos de ambiente (prefixo `cen_`, `assets/fx/cen_*.png`, registrados com `tools/fx/importar_efeito.py`), criaturas de FUNDO (não lutam: aparecem atrás do chão via evento `serpenteFundo`, camada ou efeito), marcos, clima e eventos de cenário.
- **Frente 1 (não faço):** inimigos e chefes jogáveis (Shukaku, Gamabunta, serpentes gigantes lutáveis, Yoroi, Misumi, Kiba/Akamaru, Neji, Dosu...), VFX de golpe/jutsu (`assets/fx/` sem `cen_`). O que o cenário mostra ao fundo tem de combinar com o modelo que a Frente 1 desenhar; usar só silhueta/trecho do corpo, sem rosto detalhado.

## Por trecho
| Trecho | Criaturas de cenário | VFX de cenário |
|---|---|---|
| 1 `arena_torre` (torre central, piso de pedra, estátua de mãos gigantes, balcões) | estátua de mãos gigantes (marco, não é criatura), pombos/corvos no beiral, público nas varandas (figurantes) | poeira de piso, bandeiras ao vento, folhas |
| 2 `arena_chunin` (aberta, arquibancadas, muros, árvores, dia) | público animado nas arquibancadas, pássaros | **penas do genjutsu coletivo** (`cen_penas`), poeira |
| 3 `telhados_konoha` (invasão do Som) | **serpentes gigantes de fundo** (`serpenteFundo` roxa), silhuetas de ninjas nos telhados (já existe `silhuetas`) | **explosões distantes** (`cen_explosao_longe`), **coluna de fumaça** (`cen_fumaca_invasao`), escombros sinalizados. SEM propagação de fogo |
| 4 `floresta_gaara` (mata clara, troncos/galhos, clareiras) | **Shukaku colossal** ao fundo (só tronco/cabeça de areia atrás das árvores, evento), sapo gigante opcional (Naruto) | **redemoinho de areia** (`cen_areia_redemoinho`), tempestade de areia (clima), folhas |

## Regras
Sem fogo que se espalha; efeitos de ambiente nunca bloqueiam progresso nem causam dano; orçamento de entidades por tela (efeitos em laço ≤ 6 por tela); `reduzirMovimento` desliga o que se mexe rápido.

## Feito (2026-12-05)
- **VFX de cenário (ChatGPT → `tools/fx/importar_efeito.py`, `assets/fx/` + `data/fx/assets.json`):** `cen_penas` (genjutsu, 5 quadros, única vez), `cen_areia_redemoinho` (laço), `cen_explosao_longe` (única vez, sem fogo que continua), `cen_fumaca_invasao` (coluna em laço, brasas só na base).
- **Criaturas/marcos de fundo (`assets/stages/_comum/`):** `serpente_roxa` (corpo de serpente gigante, pontas esmaecidas), `shukaku_fundo` (Shukaku colossal, torso/cabeça/braço de areia), `estatua_maos` (estátua das mãos gigantes), `balcao_publico` (balcão com 5 espectadores).
- **Motor (`src/stages/Eventos.js`):** eventos novos `serpenteFundo` (criatura cruza o fundo), `colosso` (criatura sobe ao fundo e fica, com paralaxe) e `olhos` (pares que piscam). Documentados no cabeçalho do arquivo.
- **Ligado nos trechos de dados:** `telhados_konoha` (explosões distantes sorteadas, 3 colunas de fumaça, serpente roxa cruzando), `floresta_gaara` (3 redemoinhos de areia, Shukaku sobe aos x≥600, folhas cor de areia), `arena_chunin` (penas do genjutsu de tempos em tempos). Testados no jogo (provisório, sem fundo): console limpo.
- **Esperam o fundo de cada trecho (PixelLab, ~25 gerações cada; precisa do OK do usuário):** `estatua_maos` e `balcao_publico` na `arena_torre`; `balcao_publico`/arquibancadas na `arena_chunin`. Sem camadas de arte não dá para colocá-los (o jogo troca o provisório pela arte assim que há `camadas`).
- **Da Frente 1 (não feito aqui):** Shukaku jogável/chefe, serpentes lutáveis, Gamabunta, Yoroi, Misumi, Kiba/Akamaru, Neji, Dosu e VFX de golpe.

## Correção (2026-12-05, usuário: "me enganei, era para a Floresta da Morte")
Os VFX/criaturas acima eram para a **Floresta da Morte (Exame Parte I)**, não para a Parte II. A ligação nos trechos `telhados_konoha`, `floresta_gaara` e `arena_chunin` foi DESFEITA (voltaram aos dados originais). Os arquivos (`cen_penas`, `cen_areia_redemoinho`, `cen_explosao_longe`, `cen_fumaca_invasao`, `_comum/serpente_roxa|shukaku_fundo|estatua_maos|balcao_publico`) e os eventos `colosso`/`serpenteFundo`/`olhos` ficam guardados para a Parte II. O trabalho novo da Floresta da Morte está em `assets/stages/floresta_da_morte/PLANTA.md`.
