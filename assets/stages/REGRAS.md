# Regras de cenário (Frente 2) — aprovadas pelo usuário em 2026-12-02

Base: análise dos 24 mapas do Naruto: The Setting Dawn (`assets/stages/NTSD_REFERENCIA.md`, `assets/stages/_analise_ntsd/`).
Nenhuma arte do NTSD entra no projeto; só o método.

## 1. Escala (lutador ≈ 92 px de altura, tela 640×360)
Prédios: parede térrea alta e telhado baixo, para caber a porta de 105–110 px sem passar de ~200 px de altura (corrigido em 2026-12-02 pelo revisor de objetos).
| coisa | altura em px | em lutadores |
|---|---|---|
| janela | 35–40 | ~0,4 |
| parapeito / cerca / mureta | 55–75 | ~0,6–0,8 |
| casa / prédio (com telhado) | **até ~200** (base em 198 → topo ≥ y 0; só o telhado entra na zona do HUD) | ~2–2,2 |
| porta de casa / portão | **105–110** (o lutador passa sem bater a cabeça) | ~1,2 |
| árvore do plano principal | passa do topo da tela | — |
| caixote quebrável | 48–56 | ~0,55 |
| barril | 40–46 | ~0,48 |
| jarro | 28–32 | ~0,33 |

## 2. Layout da tela
- **Zona do HUD:** y 0–62. Só céu, névoa ou topo de árvore/telhado. Nenhum marco importante.
- **Parede de fundo** (o cenário principal): vista de FRENTE (elevação lateral, sem perspectiva, sem 3/4), com a **base em y = 198**, ocupa ~y 50–198.
- **Calçada (recuo):** entre a base da parede (198) e o limite de trás do chão andável (232) há **34 px de chão livre**, mais escuro junto à parede
  (sombra) e com juntas de laje. Com 18 px (versão antiga, base 214) os itens soltos pareciam enfiados no muro: a faixa precisa aparecer ATRÁS deles. Assim o lutador mais ao fundo pisa no chão, na frente da parede — nunca com o pé encostado nela (parece atravessar).
- **Itens soltos (caixas, madeira, poste, barraca, barco…):** ficam NA calçada, com a **base em y = 231** — inteiros na frente da mureta/parede, nunca com a base na linha do muro (pareceriam em cima/dentro dele) e nunca dentro da faixa andável (o lutador pisaria neles). Na lista de camadas o **chão vem antes** dos itens (senão esconde o pé deles) e cada item leva `"sombra"` de contato.
- **Chão pintado:** y 198 → 360. **Chão andável:** **yMin 232 → yMax 347** (115 px ≈ 1,25 lutador); 347–360 = beirada escura. Textura horizontal, baixo contraste, **sem objetos pintados** (sem poça, raiz, pedra grande).
- **Calçada e chão andável são UMA imagem só (regra do usuário, 2026-12-05):** nada de calçada feita com cópia/deslocamento de linhas do chão (isso gera repetição feia). As 149 linhas y 198–347 saem de `tools/cenarios/chao_uma_imagem.py` (síntese por remendos da textura nativa da âncora, com perfil de tom suave); depois `chao_largo.py` e `borda_chao.py`.
- **Emenda paredão × chão (regra do usuário, 2026-12-05):** o chão SOBE e cobre a base do paredão. Toda fase nova leva `kit/borda*.png` (`tools/cenarios/borda_chao.py`) logo depois da camada do chão, no lugar da `franja`: montes de terra com ≥ 3 px em todo x, contorno escuro, tufos de capim; abaixo de y=198 é cópia exata do chão. A base do paredão nunca pode terminar numa linha reta visível. Rode também `tools/cenarios/suavizar_degraus_chao.py` no chão (sem degraus de brilho entre linhas). Ponte é exceção (borda de tábua).
- **Frente:** nada, ou um detalhe pequeno num canto de baixo. Nunca cobre lutadores.

## 3. Profundidade (parallax)
- Tudo que **encosta no chão anda junto com ele: rolagem 1**. (A StageScene avisa no console quando não.)
- Planos distantes (céu 0–0,1; mar/montanha/outra margem 0,2–0,5) **não tocam o chão** — ficam escondidos atrás da parede de fundo ou separados por água/vazio. Marcar `"longe": true` se a imagem descer atrás do chão.
- No máximo 3 velocidades por fase.

## 4. Layout da fase (panorama)
- A fase é **planejada inteira**: começo (marco de entrada) → meio em módulos que se repetem (`repetir:false` + `loop` + `xFim`) → fim (marco de saída). Nada de um painel genérico de 640 px repetido.
- Marcos (cabana, guindaste, estátua, lua) são **parte do módulo** onde estão, gerados junto ou inseridos na própria cena — **nunca recorte solto colado por cima**.
- Chão: 1 faixa de ~38–40 px empilhada em 3 alturas com deslocamento em x (truque do LF2) + beirada.
- `chao.xMin/xMax` quando o chão acaba de verdade (ponta da ponte, penhasco).

## 5. Estilo e cor
- **Uma paleta por fase** (24–32 cores), tirada do módulo-âncora; toda camada é reduzida a ela antes de entrar no jogo.
- **Contorno com função:** cenário sem contorno preto (contorno = cor da sombra local); contorno escuro forte só em lutadores e objetos interativos (caixote, jarro, itens).
- Uma vista só (lateral). Luz da fase consistente (mesma direção, mesma hora).
- Atmosfera por profundidade: véu de cor/névoa da fase, mais forte quanto mais longe.
- Parede de fundo um degrau mais calma (contraste/saturação) que os lutadores.

## 6. Proibido (o revisor reprova)
Base do paredão terminando em linha reta sem o chão cobrir (sem `borda`); degrau de brilho de uma linha para outra no chão; pé de lutador encostando na base da parede (falta de calçada); brilho de contorno neon; halo de recorte; objeto cortado reto pela borda da imagem; objeto sem apoio (flutuando); camada que encosta no chão com rolagem ≠ 1; simetria de espelho visível; cor fora da paleta; marco atrás do HUD; objeto pintado no chão andável.

## 7. Processo por fase
1. **Planta** (texto + greybox em código) → aprovação do usuário.
2. **Âncora de estilo** (3–4 variantes baratas) → escolha.
3. **Kit de módulos** com `create_image_pro` + `style_image` = âncora (`style_copy`: paleta, contorno, detalhe, sombreado); chão e plano longe com pixen + redução à paleta.
4. **Montagem** + `python tools/cenarios/montar_panorama.py <fase>` (panorama inteiro com o Naruto de verdade) → revisor (checklist acima) → jogo com `?grade=1`.
