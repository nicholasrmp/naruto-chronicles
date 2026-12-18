# Itachi — corvos (NTSD × nosso) e golpes novos — 2026-12-07 (Frente 1)

Fonte NTSD (só referência, nada copiado): `C:\Program Files (x86)\NTSD Community` — `sprite/sys/itachi*.bmp`, `crow*.bmp`,
`chars/itachi.dat` (decodificado em `Downloads/ntsd_extracted/_decodificado/chars__itachi.dat.txt`) e `MOVELIST.txt` (seção 24).
Os outros jogáveis (Kakashi, Sasuke, Gaara, Rock Lee): `docs/comparacao_ntsd_jogaveis.md`.
Observação: `karasu.bmp` do NTSD é a marionete Karasu do Kankurō, não corvo. Os corvos estão em `crow.bmp`/`crow2.bmp` (pequenos, 4 quadros).

## Golpes do Itachi no NTSD × nosso
| NTSD (estado no .dat) | Comando NTSD | Nosso | Situação |
|---|---|---|---|
| Mass Shuriken | D→F→A (repete) | `ataque3` shuriken, `sequencia_cima` Chuva de Shurikens | tem |
| Katon: Gōkakyū / Ryūka / Hōsenka (`katon`) | D→↑→A + … | `jutsu` Gōkakyū, `sequencia_cima_pulo` Hōsenka | tem (sem Ryūka) |
| Ephemeral / **substituição por corvos** (`crow_replacement`, itr de dano 15) | D→F→P | `especial` Contra-ataque dos Corvos (contra na guarda) | tem, mas só como contra |
| **Mil Corvos ao cair / deitado** (`crows`) | D→↑→P caindo/no chão | — | **falta** |
| **Clone que vira corvos** (`clone`, `crow_death`) e Bunshin Daibakuha (+clones apertando A) | D→↓→A | `sequencia_pulo` Karasu Bunshin (clone explosivo) | tem 1 clone |
| **Corte pelas costas saindo dos corvos** (`crow_death_slash`) | trocar de lugar com o clone (D, D) | `contra_corvos_golpe` (só depois do contra) | só no contra |
| Genjutsu / ilusão (`genjutsu`, `illusion`) | A+D | `sequencia_baixo` Genjutsu dos Corvos (prende até 3) | tem |
| Mangekyō + Tsukuyomi (`msharingan`, `eye`) | A→P | anim `tsukuyomi` existe, golpe não | falta (não é corvo; opcional) |
| Amaterasu | D→↑→P | `sequencia_baixo_pulo` | tem |
| Susanoo (≤50% vida), Eye Rip | — | — | fora (Shippuden avançado / conteúdo) |

**Quadros NTSD bons como referência de pose** (descritos, não copiados): itachi.bmp linha 6 col. 9 (braço esticado com a capa abrindo
para trás — usado como ideia da Revoada); itachi_2.bmp linha 1 col. 7 (aponta com dois dedos, corpo de lado — bom para o genjutsu);
itachi_2.bmp linha 7 col. 6–7 (giro com a capa em arco — bom para um `giro_baixo` mais bonito); itachi.bmp linha 4 col. 6 (lançamento
de kunai com o braço de trás estendido). O NTSD usa a capa como "rastro" do movimento; nós já seguimos isso na Revoada.

## Arte nova (2026-12-07)
| Arquivo | O quê | Origem |
|---|---|---|
| `assets/characters/itachi/revoada.png` (5 q, 192×136, 12 fps) | corpo: mão ao peito → braço vai para a frente com a palma aberta (q2 = pose-chave) → volta; a capa fica fechada | ChatGPT folha 140 (r2: manto fechado, uma peça só — a 137 tinha a capa abrindo e parecia manto duplo; está em `_antigo/revoada_manto_duplo_2026-12-07.png`), paleta do Itachi |
| `assets/fx/corvo_voo.png` → `fx:corvo_voo` (6 q, 36×28, laço, centro) | 1 corvo preto de olho vermelho voando para a direita | ChatGPT folha 138 |
| `assets/fx/corvos_redemoinho.png` → `fx:corvos_redemoinho` (8 q, 80×112, base) | coluna de corvos girando da altura de uma pessoa: q0–2 junta, q3–5 cheia, q6–7 espalha | ChatGPT folha 139 |
Já existiam: `fx:corvos` (bando pequeno, laço) e `fx:corvos_explosao` (corpo que estoura em corvos, 8 q).

## Golpes de corvo propostos (pedido à Frente 4: ela decide números e implementação)
1. **`ataque4` — Revoada de Corvos** (fecha o combo básico: `ataque3.proximo = "ataque4"`). Anim `revoada`; pose-chave no 3º quadro
   (~10 quadros de 60 Hz). Projétil `fx:corvo_voo` ×4 com `eventoProprio` e `variantes` de altura (30/44/58/38) e velocidade (300→420),
   ~12 de dano cada, o último derruba; alcance ~200. É o "combo com corvos" do anime: ele não soca, manda os corvos.
2. **Kawarimi dos Corvos** — o Kawarimi do Itachi troca tronco+fumaça por `fx:corvos_explosao` (e alguns `fx:corvo_voo` saindo). Campo por personagem.
3. **Dispersão em Mil Corvos** (o "Scattering One Thousand Crows" do NTSD) — caído ou caindo, Defesa+Pulo: vira `fx:corvos_redemoinho`
   (q3–7), fica invencível e reaparece de pé atrás do inimigo mais perto (`fx:corvos_redemoinho` q0–2 tocado no ponto de chegada);
   custo ~25 de chakra, recarga ~8 s.
4. **Shunshin dos Corvos** (secreto no modo comando, ex.: `{defesa}+{chakra}, {frente}, {ataque}`) — some no redemoinho, reaparece
   às costas do alvo e golpeia com a anim `contra_corvos_golpe`; é a versão ofensiva do contra (o `crow_death_slash` do NTSD).
5. **Genjutsu dos Corvos mais forte visualmente** — nos presos, trocar `fx:corvos` por `fx:corvos_redemoinho` (`segura` q3–5 enquanto
   durar a paralisia, q6–7 ao soltar): o alvo fica "engolido" pela coluna de corvos, como no anime.
6. **Karasu Bunshin** — na explosão do clone, além de `fx:corvos_explosao`, soltar 3–4 `fx:corvo_voo` em leque.
Opcional (não é corvo): amplificação Mangekyō + secreto Tsukuyomi usando a anim `tsukuyomi` que já existe.
