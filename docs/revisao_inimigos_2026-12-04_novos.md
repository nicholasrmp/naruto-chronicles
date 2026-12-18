# Revisão dos 4 inimigos novos — 15ª rodada (2026-12-04, noite)

Dois juízes cegos por pacote (agentes `personagens-revisor`), régua `docs/rubrica_personagens.md`, material em
`scratchpad/revisao15/<id>/` (folhas 5×, escala 1×, ficha). Meta do usuário: 8 em cada requisito. **Nenhum dos 4 atingiu.**

## Médias do pacote (Constância / Quadros / Anatomia / Beleza / Profissionalismo)

| Inimigo | Juiz A | Juiz B |
|---|---|---|
| atirador_shuriken | 7,5 / 7,6 / 7,4 / 7,6 / 7,1 | 8,5 / 8,0 / 8,1 / 7,9 / 7,9 |
| arqueiro_gato | 7,5 / 7,75 / 7,3 / 7,75 / 7,7 | 7,5 / 7,7 / 7,4 / 7,8 / 7,3 |
| kunoichi_renegada | 7,6 / 7,6 / 7,4 / 7,8 / 7,6 | 7,6 / 7,5 / 7,8 / 7,7 / 7,3 |
| lanceiro_gato | 8,3 / 8,0 / 7,9 / 8,2 / 7,7 | 7,75 / 7,7 / 7,4 / 7,7 / 7,5 |

Passaram com 8+ nos dois juízes: `parado`, `andar`, `defesa`, `ko` e `levantando` de quase todos; `ataque2` do atirador e da kunoichi;
`dano`/`pulo`/`pouso`/`defesa` do lanceiro.

## Defeitos que os DOIS juízes apontaram (prioridade)

- **atirador:** `pulo` = 3 quadros iguais, agachado de frente (ALTA); `dano` q0 com manchas vermelhas/pretas do gerador (ALTA);
  `ataque1` q0 com o braço esticado para trás + pixels laranja no q1; `defesa` com risco cinza no pé.
- **arqueiro:** `ataque1` vira de costas no meio do golpe (ALTA); `ataque2` com chapéu duplicado (ALTA); `jutsu` sem a perna/pé de trás em q3/q5 (ALTA);
  `pulo`/`pouso` de costas, quadros repetidos.
- **kunoichi:** `ataque1` — no quadro do acerto o braço vai para trás, mais arcos pretos e faíscas no chão (ALTA); `jutsu` — kunai atrás da cabeça,
  não "em X à frente" (ALTA); `caido` q0/q1 com "duas cabeças" (ALTA, juiz A); `pulo` q0/q1 repetidos e `pouso` em pé (MÉDIA).
- **lanceiro:** `ataque2` pé de trás virou bolha de poeira e `jutsu` q2 com riscos de velocidade (ALTA) — **já corrigidos** depois da rodada
  (trocados por quadros limpos da mesma geração); `caido` q0/q1 ilegível (ALTA/MÉDIA); `jutsu` q0 rosto coberto; quadros repetidos em `levantando`.

## Plano de correção (estimativa ~14 gerações)
- Regerar no PixelLab, a partir da guarda: pulo do atirador, do arqueiro e da kunoichi (3); ataque1 do arqueiro e da kunoichi (2);
  jutsu da kunoichi (1); ataque2 e jutsu do arqueiro (2); ataque1 e dano do atirador (2); caido da kunoichi e do lanceiro (2); pouso com agachamento (montado do pulo).
- Sem gerar: limpar pixels soltos (atirador `defesa`/`dano`, kunoichi `ataque2` e pixels ciano), encurtar quadros repetidos (caido, levantando, dano).
- Depois: 16ª rodada só com as animações refeitas.

## 16ª rodada (só as animações refeitas; 12 gerações novas) — **também reprovada**

| Inimigo | Juiz A | Juiz B |
|---|---|---|
| atirador_shuriken | 7,2 / 7,4 / 7,3 / 7,4 / 7,3 | 7,4 / 7,5 / 7,3 / 7,8 / 7,6 |
| arqueiro_gato | 7,0 / 7,0 / 6,9 / 6,9 / 6,7 | 7,4 / 7,0 / 7,2 / 7,2 / 7,0 |
| kunoichi_renegada | 7,6 / 7,75 / 7,3 / 7,6 / 7,4 | 7,3 / 7,5 / 7,2 / 7,3 / 7,1 |
| lanceiro_gato | 7,0 / 7,3 / 7,3 / 7,4 / 7,1 | 7,9 / 8,1 / 7,7 / 7,8 / 7,7 |

- O que melhorou de fato: pulo do atirador agora é de perfil, kunai e arco vão para a frente no quadro do acerto, queda da kunoichi sem "duas cabeças".
- O que os juízes passaram a cobrar (e já existia): rosto pouco legível em todos, cabelo/faixa mudando entre quadros, quadros quase repetidos no meio do golpe,
  mãos e roupa que o gerador muda de um quadro para o outro, falta de antecipação. São limites do `animate_image_pixminimax` com quadro solto.
- Depois da rodada: pena branca da queda do lanceiro apagada; pouso do arqueiro sem o chapéu duplicado (trocado por quadro de pouso em pé).
- Conclusão: refazer animação por animação no gerador não está convergindo para 8 (14ª–16ª rodadas oscilam 7,0–8,5, como nos comuns de antes).

**Decisão do usuário: "Aceito 7,5 para eles" — os 4 ficam como estão.**
