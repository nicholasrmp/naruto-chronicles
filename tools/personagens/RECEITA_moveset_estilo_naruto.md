# Receita — inimigo/chefe no estilo do Naruto com o moveset inteiro (piloto aprovado: Ninja Renegado, 2026-12-04)

Responda em pt-BR. Raiz do projeto: `C:\Users\Niczin\Downloads\beat and up - Naruto` (rode os scripts dela). `<V>` = `C:\Users\Niczin\AppData\Local\Temp\claude\s\381938467011\scratchpad\vestir\<id>`.
Ferramentas: MCP `pixellab` (carregue com ToolSearch: `select:mcp__pixellab__edit_image,mcp__pixellab__get_upload_url,mcp__pixellab__estimate_skeleton,mcp__pixellab__animate_with_skeleton_v3,mcp__pixellab__wait_for_jobs,mcp__pixellab__get_image`).
Nunca grave a chave nem o endereço de upload em arquivo do projeto. Não apague arte: antigas vão para `_antigo/`. Mexa só nos arquivos do SEU personagem.
Orçamento por personagem: ~50 gerações (pare e avise se for passar de 60).

## 0. Guardar o estado antigo
`mkdir -p assets/characters/<id>/_antigo/estilo_antigo && cp assets/characters/<id>/*.png data/characters/<id>.json assets/characters/<id>/_antigo/estilo_antigo/`

## 1. Quadro-base no estilo do Naruto (10 gerações)
- `python tools/personagens/vestir_naruto.py preparar <id> "efeitos personagens/<ref>.png" --saida "<V>"` → `<V>/ref_perfil.png` (perfil olhando para a direita; se a vista errada sair, use `--vista` 0..3 e confira).
- Entrada: ADULTO `tools/personagens/vestir_base/adulto_q0.png` (q3, q5 também servem); CRIANÇA/ADOLESCENTE `<V>/naruto_q0.png`.
  Se a arma não cabe em 128×128 (lança, espada gigante, clava erguida), cole o quadro de 128 numa tela maior transparente (até 256) e anote o deslocamento `pad=x,y` dele.
- Envie (get_upload_url + `curl -sS -F "file=@<arquivo>" "<url>"`) e chame `edit_image(image_urls=[...], reference_image_url=<ref_perfil>, description=...)`:
  "Redress this character as <descrição curta com cores de cada peça e a arma na mão>. Keep EXACTLY the same pose, body proportions, big head, thick dark outline,
  saturated colors and pixel art style of the input sprite; do not copy the reference's proportions." (corpo grande: acrescente "much bigger, bulkier body,
  same head size and style"). Até 128 px cabem 3 quadros por chamada (q0,q3,q5) e você escolhe o melhor; acima de 128, 1 por chamada.
- Baixe (`python tools/personagens/baixar_job.py <job> "<V>" edit <n>`), compare com o Naruto e o Kakashi (`assets/characters/kakashi/_antigo/classico/parado_tira_estilo_naruto.png`),
  escolha e copie para `<V>/<id>_bruto.png`; `python tools/personagens/vestir_naruto.py base <id> --saida "<V>"` → `<V>/<id>_base.png`.
  Confira a roupa contra a referência (cores canônicas, arma, máscara).

## 2. Tela, quadros antigos e esqueletos (~4–5 gerações)
- `python tools/personagens/moveset_estilo_naruto.py config <id> [--tela WxH --cx X --pe Y --esqueleto adulto|naruto --pad x,y]` (padrão 192x160, cx 80, pe 150, adulto).
  Escolha a tela para caber o golpe mais longo e o corpo deitado (veja as larguras das tiras antigas) — máx. 256x256.
- `python tools/personagens/moveset_estilo_naruto.py quadros <id>` e `... tela <id>`.
- Envie cada `<V>/frames/<anim>_<k>.png` EXCETO os `parado_*` (EXCEÇÃO: personagem cuja guarda segura arma — arco, lança, clava, katana, espada gigante —
  estime também os `parado_*`; aí o `kp_parado` vira a guarda antiga dele e o laço fica com a pose da arma) e chame `estimate_skeleton(image=upload:...)` em cada um (dispare em lotes paralelos);
  leia cada resultado com `estimate_skeleton(job_id=...)` e grave numa linha compacta por quadro:
  `<anim>_<k> x0 y0 x1 y1 ... x17 y17` (ordem: NOSE NECK RSH REL RWR LSH LEL LWR RHIP RKN RANK LHIP LKN LANK REYE LEYE REAR LEAR, 4 casas)
  → `python tools/personagens/gravar_esqueletos.py "<V>" <<'EOF' ... EOF`.
- `python tools/personagens/moveset_estilo_naruto.py retargetar <id>` e confira `python tools/personagens/ver_esqueletos.py "<V>"` (abra `<V>/esqueletos_conf.png`):
  bonecos de palito com cabeça do tamanho da base, pés na linha, golpe para a direita. Se um esqueleto estiver absurdo (estimativa errada), repita o
  estimate daquele quadro uma vez; se continuar ruim, copie o esqueleto do quadro vizinho para ele.

## 3. Animações (3 gerações cada; 2 para defesa/pouso)
Para cada animação do frames.json (inclui parado, que usa `kp_parado.json`), chame `animate_with_skeleton_v3`:
- first_frame_url = upload de `<V>/base_tela.png`; first_frame_keypoints = `<V>/base_tela_kp.json`;
- keypoints: parado → os quadros de kp_parado (8 da guarda do Naruto, ou os da guarda antiga se você estimou os parado_*; neste caso repita a sequência ida e volta, ex. 0,1,2,3,2,1, para o laço); 1 quadro (defesa, pouso) → [q0,q0,q0]; demais → [q0] + todos (o 1º devolvido é transição);
  arredonde x/y a 3 casas; direction "east", view "side"; description = aparência (cores, roupa, arma); action = rótulo curto do golpe.
- Baixe: `python tools/personagens/baixar_job.py <job> "<V>/anim" <anim> <nº de keypoints>`.

## 4. Montar, polir, conferir
- `python tools/personagens/moveset_estilo_naruto.py instalar <id>` → `mapa <id>` →
  `python tools/personagens/polir_estilo.py <id> "<V>/<id>_base.png"` → `python tools/personagens/montar_soltos.py <id> --json` (veja avisos de "cortado").
- `python tools/personagens/ver_tiras.py <id> "<V>/tiras.png" --escala 1` e olhe TODAS as tiras: pés na linha, golpe estendido, nada cortado, nenhuma
  animação virada de costas. Se uma animação saiu ruim, refaça só ela uma vez (mesmo pedido, outro `seed`).
- Os golpes (`golpes`) e a IA no JSON ficam como estão; `montar_soltos --json` só troca folhas/animações.

## 5. Relatório (curto)
Gerações gastas, tela/config usada, animações refeitas, defeitos que sobraram (quadro e o quê), e o caminho de `<V>/tiras.png`.

## 6. CORREÇÃO depois dos juízes (17ª rodada, 2026-12-04) — o que mais deu errado e como evitar
Achados dos juízes (ver `docs/revisao_inimigos_estilo_naruto_r17.md`): corpo vira de frente/costas no meio do golpe; rosto vira mancha lisa; arma some ou
muda de forma; braço estendido longo e fino; quadros repetidos; manchas/fantasmas do gerador; base com membros finos (Zabuza) ou sem a arma-assinatura (Irmãos).
- **Base**: confira a 4× ANTES de animar — braços com grossura de adulto (antebraço ≥ 1/3 da largura do peito), mãos com volume, arma-assinatura visível e na mão
  certa, rosto legível. Se não passar, gere de novo (outra seed/descrição) — base ruim contamina tudo.
- **Descrição de toda animação**: comece com "side view, the character faces RIGHT in every frame, three-quarter chest, face clearly visible with eyes," e
  termine com "same outfit, same colors and the SAME <arma> in every frame, no smoke, no dust, no motion blur, no extra objects". Diga a arma pelo nome e forma.
- **Esqueletos**: antes de gerar, abra `ver_esqueletos.py` e corrija quadros em que (a) o NARIZ está atrás (à esquerda) do PESCOÇO — reposicione a cabeça como
  na base (é isso que vira o corpo de costas/frente); (b) ombros ou quadris trocam de lado; (c) um braço estendido fica mais comprido que na base (encurte o
  punho ao longo do antebraço para o comprimento da base +20% no máximo). Grave a correção no `kp_<anim>.json` (guarde o anterior como `kp_<anim>_antigo.json`).
- **Animações difíceis** (golpes, dano, queda, pulo): gere 2 seeds e escolha a melhor; pode montar quadros bons das duas (mesma base).
- **Pulo**: precisa de 3–4 poses distintas (impulso agachado → encolhido no ar → pernas esticadas para pousar), não agachamentos repetidos.
- **Defesa**: arma/antebraços À FRENTE do corpo e do rosto, rosto ainda visível.
- **Quadros repetidos**: se dois quadros seguidos saírem quase iguais, troque um por outro da mesma geração ou corte-o da lista `quadros` no mapa.
- **NÃO rode o subcomando `mapa`** em quem já está montado: o mapa atual tem ajustes à mão (todas as animações com `"chao": "por_quadro"`, células alargadas,
  trocas de quadro). Edite só a lista `quadros`/`segurar` da animação refeita. Se refizer a BASE e todo o moveset, rode `mapa` e depois recoloque
  `"chao": "por_quadro"` em todas as animações e as larguras/alturas do mapa anterior (cópia em `<V>/mapa_antes_correcao.json`).
- Ao terminar: `instalar` → `polir_estilo.py` → `montar_soltos.py --json` → confira com `ver_tiras.py` e um checador de bordas (nenhum pixel na 1ª/última coluna
  ou linha da célula). Não rode o jogo; a sessão principal testa.
