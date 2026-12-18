# SPEC — Moveset do Sasuke conforme DESIGN 4.2 (Lote 12, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.2, sistema do P1 ([SPEC_comandos_formas.md](SPEC_comandos_formas.md) §2.3), padrão do Naruto ([SPEC_naruto_moveset.md](SPEC_naruto_moveset.md)).
Dados em `data/golpes/sasuke.json` + o código mínimo que faltar em `src/combat/`. Slots: U `especial` · L `jutsu` · FJ `sequencia` · CJ `sequencia_cima` ·
BJ `sequencia_baixo` · FK `sequencia_pulo` · CK `sequencia_cima_pulo` · BK `sequencia_baixo_pulo`.

**Escopo do Lote 12:** Sasuke normal (8 slots), Sharingan (amplificação com contra-ataque), Selo 1 (amplificação, mesmo moveset), secreto Predição Absoluta.
**Fica para o Lote 13:** Selo 2 (forma com 8 golpes próprios) e o secreto Eclipse da Maldição (voo). Neste lote o Selo 2 entra só como estrutura
(entrada em `transformacoes` com buffs, sem golpes próprios: usa o moveset normal até o Lote 13), para o comando `I+O, baixo, baixo` já existir.

**Arte:** o Sasuke ainda não tem nenhuma tira no jogo. Todo golpe nasce com `"anim"` de nome final (lista no §5) e `"provisorio": true`;
sem a tira, o Lutador usa os substitutos de `FALLBACK_ANIM` ou o desenho provisório. Nada aqui depende da arte para funcionar nem para testar.

**Custos e cooldowns:** o design não dá números para o Sasuke. Valores iniciais configuráveis: mesma escala dos custos ATUAIS do Naruto por slot
(decisão do usuário de manter custos atuais) e os cooldowns por slot do Naruto (5/4/3/3/6/3/7/7 s). Os golpes que já existem mantêm o custo atual.

## 1. Sasuke normal

| Slot | Golpe | Mecânica (dados; reusar campos existentes sempre que der) | cd | custo |
|---|---|---|---|---|
| U | **Shishi Rendan** | Chute que lança o alvo, o Sasuke sobe junto e fecha com chute descendente que esmaga no chão. Reusa o desenho da Ascensão da Raposa: `acertos: 3`, `intervaloAcerto` ~10, `sobe` (dono sobe), `parcial` (1º lança, 2º só dano no ar), último `esmaga`. Dano total ≈ o especial atual (180) dividido 50/50/80. `contraChefe`: chefe não é lançado (resiste), leva os 3 acertos no chão. | 5 | 80 (atual) |
| L | **Katon Gōkakyū** | O `jutsu` atual (bola de fogo + `queimadura`). Só ganha cooldown e `anim: "katon"`. | 4 | 30 (atual) |
| FJ | **Hōsenka** | 5 bolas de fogo pequenas em leque (`projetil.quantidade: 5`, `espalhamento` ~14, raio ~9), cada uma com `queimadura` curta (1,5 s). "Algumas com shuriken": a 2ª e a 4ª são shuriken escondida — campo novo `projetil.variantes: [{indice, ...sobrescreve}]` (ex.: `{ "indice": 1, "forma": "shuriken", "dano": 18, "status": [] }`). Cada projétil é um sub-evento próprio (`:p<k>`, já existe), então o mesmo alvo pode levar mais de uma bola. Dano ~14 por bola. | 3 | 10 (atual do `sequencia`) |
| CJ | **Shuriken no salto** | Sasuke salta na diagonal para trás (padrão) e lança 3 shurikens do alto que descem em diagonal até o chão à frente. Direção ajustável: segurando Frente no comando o salto vai para a frente. Campos novos: `salto: { vz, vx, vxFrente }` (impulso do dono; `vx` negativo = para trás) e `projetil.vz` (velocidade vertical; o projétil desce até z = 0 e some no chão). Os projéteis colidem pela altura atual (z do projétil contra `alturaMax` do alvo), não pela altura do dono. | 3 | 20 |
| BJ | **Fios de aço** | Lança fios (projétil `forma: "fio"`, reto, alcance ~200, `atravessa: false`) que prendem o 1º alvo: status novo `amarrado` (`preso: true`, `controle: true`, 2,5 s, imune 6 s). Chefe: não fica preso (resistência = `lentidao` pela tabela), mas fica **marcado** do mesmo jeito. Todo alvo atingido recebe a marca `fios` por 4 s (campo novo `marca: { id: "fios", duracao: 4 }`, guardada no alvo; não é status, não entra na imunidade). Dano 10. | 6 | 20 |
| FK | **Investida Relâmpago** | Avanço rápido (~120 px) com 2 socos e chute giratório: `acertos: 3`, `intervaloAcerto` ~8, `avanco`, último `derruba`. Para no 1º alvo como a Investida Bestial (`investida`, sem `recuperacaoErro` longo: errar só termina). Dano ~25/25/40. | 3 | 20 |
| CK | **Katon Ryūka** | Sopra uma linha de fogo à frente (projétil `forma: "chama"` rasteiro, alcance ~240, `atravessa: true`, `queimadura`). **Sinergia:** campo novo `percorreFios: { dano, status }` — ao disparar, todo inimigo vivo com a marca `fios` (qualquer distância na tela) leva um acerto extra de fogo que corre pelo fio (evento único por alvo, `queimadura` 3 s, dano ~45) e perde a marca. Visual provisório: linha de fogo desenhada do Sasuke até o alvo (Graphics, 20 quadros). | 7 | 40 |
| BK | **Chidori** | Mesmo desenho do Rasengan (carga segurando + corrida com gatilho + estocada), sem ajudante: `carga`, `corrida`, `acertos: 2`, `elemento: "raio"` (o `molhado` já multiplica), `status: [{ "tipo": "paralisia", "duracao": 1.5 }]` no último acerto. Brilho provisório: faíscas azul-claras na mão (reusar `brilho` com `cores` azuis). | 7 | 25 |

- Remover o `sequencia` atual ("Shuriken", 3 shurikens): vira o Hōsenka. O `especial` "Rendan do Leão" genérico vira o Shishi Rendan.
- `comando` de texto de cada golpe, se houver, atualizado.

## 2. Sharingan (amplificação `I+O`)

`amplificacoes.sharingan` conforme §2.3 da spec do P1: `passos: []`, `duracao: 20`, `marcas: ["sharingan"]`, `custoChakra: 10` (pendência do design; inicial),
`cooldown: 45`, `cor` vermelha para a aura/olho.

**Contra-ataque por defesa precisa** (mecânica nova, em `Lutador`): com a marca `sharingan` ativa, se o Sasuke apertou Defesa até `janela` quadros antes
de um golpe **físico** (golpe sem `projetil`, sem `custoChakra` > 0, não agarrão), em vez do Kawarimi:
- não leva o golpe; fica invencível 12 quadros; o atacante entra em `dano` curto (atordoamento 20);
- o Sasuke executa na hora o golpe `contraSharingan` (definido em `def.golpes.contraSharingan`: rápido, inicio 3, ativo 4, recuperacao 10, dano ~40,
  `derruba` false, anim provisória `ataque3`), já virado para o atacante, **sem custo de chakra e sem a recarga do Kawarimi**;
- recarga própria do contra: 40 quadros (`def.sharingan.recargaContra`, padrão 40).
- Projéteis, jutsus e agarrões continuam caindo no Kawarimi normal (com custo).
- Contra chefe: funciona igual (o atordoamento do chefe já é reduzido pela tabela de resistência).
- Evento `lutador:comando` não muda; emitir `lutador:contra` `{ lutador, atacante }` para a Frente 3 (opcional no HUD).

## 3. Selo Amaldiçoado 1 (amplificação `I+O, baixo`)

Exatamente o esboço do §2.3: `passos: ["baixo"]`, `vidaMaxima: 0.6`, `custoChakra: 20`, `duracao: 45`, `marcas: ["sharingan", "selo"]`,
`buffs` `{ danoFisico 1.2, danoJutsu 1.25, movimento 1.15, velAtaque 1.15, resistencia 1.1 }`, `cooldown: 45`, `cor` violeta (aura).
Mesmo moveset. O contra do Sharingan vale no Selo 1 (marca `sharingan`).

**Selo 2 (estrutura):** `transformacoes.selo2` com `passos: ["baixo","baixo"]`, `vidaMaxima: 0.3`, `custoChakra: 40`, `duracao: 60`,
`marcas: ["sharingan","selo"]`, buffs do §2.3, `prefixo: "s2_"`, `golpes: {}` e `"provisorio": true` (golpes no Lote 13).

## 4. Predição Absoluta (secreto `I+O, frente, cima, L`)

`secretos.predicao`: `tipo: "estado"`, `duracao: 10`, `custoChakra: 50`, `cooldown: 90`, `proibe: ["selo2"]`, `buffs: { velAtaque: 1.3, custo: 0 }`
(jutsus livres: `custo` 0 zera o custo de chakra enquanto durar; se o buff `custo` já for multiplicador, 0 serve).
- Campo novo `statusInimigos: [{ "tipo": "lentidao", "valor": 0.5, "duracao": 10 }]`: ao ativar, aplica em todos os inimigos vivos (chefes resistem
  pela tabela; Frente 2: inimigos que entram depois também recebem até o fim do estado). Ao acabar, remove o que este secreto aplicou.
- **Esquiva automática:** durante o estado, golpes físicos (mesmo critério do §2) que acertariam o Sasuke de frente disparam o contra do Sharingan
  sem precisar da defesa precisa (respeitando a recarga do contra). Pelas costas, leva normal.
- Marca `sharingan` durante o estado (o Sasuke normal ganha o olho).

## 5. Arte pedida à Frente 1 (nomes de animação; o código já usa esses nomes)

`shishi_rendan`, `katon`, `hosenka`, `shuriken_salto`, `fios`, `investida_relampago`, `ryuka`, `chidori_carga`, `chidori_correr`, `chidori`,
`contra_sharingan`. Efeitos: `fx:hosenka` (bola pequena), `fx:fio`, `fx:ryuka` (linha de fogo), `fx:chidori` (mão), `fx:chidori_impacto`,
`fx:sharingan_contra` (risco do contra). Aura violeta do selo: código (Graphics) até haver folha.

## 6. Aceite (teste novo `tools/testes/sasuke_moveset.js` → `testarSasuke()`; mesmo estilo do `naruto_moveset.js`, com `_comum.js`/NCT)
- Os 8 slots disparam por tecla o golpe com o nome do design; cooldown e custo conforme a tabela.
- Shishi Rendan: 3 acertos, alvo comum sobe e termina caído no chão; chefe leva 3 acertos sem ser lançado.
- Hōsenka: 5 projéteis, 2 do tipo shuriken; o mesmo alvo pode levar mais de 1; queimadura aplicada pelas bolas.
- Shuriken no salto: o Sasuke sai do chão para trás (e para a frente segurando Frente); os projéteis descem e acertam um alvo no chão à frente.
- Fios: alvo comum fica `amarrado` (preso) e com a marca `fios`; chefe não fica preso mas fica marcado.
- Ryūka: alvo marcado longe (fora da linha de fogo) leva o acerto pelo fio e perde a marca; sem marca, só a linha acerta.
- Investida Relâmpago: 3 acertos, último derruba; para no 1º alvo.
- Chidori: carga segurando aumenta o dano; acerto final aplica `paralisia`; alvo `molhado` leva mais dano.
- Sharingan: com defesa precisa contra soco, não leva dano, o atacante fica atordoado e o Sasuke acerta o `contraSharingan` sem gastar chakra;
  contra projétil cai no Kawarimi (gasta chakra); sem Sharingan, a defesa precisa é Kawarimi como hoje.
- Selo 1: só com vida ≤ 60 %; buffs aplicados; contra funciona.
- Selo 2: comando existe, só com vida ≤ 30 % (golpes ainda os normais).
- Predição: inimigos com `lentidao` 0,5 durante 10 s e sem ela depois; jutsus sem custo; golpe físico de frente vira contra sem apertar Defesa;
  bloqueada no Selo 2.
- Todas as baterias anteriores continuam passando (comandos, modos, recargas, secretos, status, chefes, eventos, duplas, limpeza, naruto_completo,
  naruto_moveset); `simular` com o Sasuke em 2 fases sem erro; console limpo.
- Campos novos registrados em CONTRATOS §1.2 (`projetil.variantes`, `projetil.vz`, `salto`, `marca`, `percorreFios`, status `amarrado`,
  `contraSharingan`/`def.sharingan`, `statusInimigos`, evento `lutador:contra`).
