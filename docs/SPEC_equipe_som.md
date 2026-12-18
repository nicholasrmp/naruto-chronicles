# SPEC — Lote 23: Equipe do Som como inimigos e chefe em trio (Dosu, Zaku, Kin) — Frente 4, 2026-12-05

Pedido (Frente 2, após o usuário validar a arte): "o Dosu, o Zaku e a Kin soltam pouco as habilidades". Hoje eles não têm `ia` → IA genérica,
`chanceJutsu 0,1`, só o slot `jutsu` sai. Este lote dá a cada um o **moveset inteiro como inimigo** e monta a **luta de chefe em trio** (P5 da floresta_da_morte).
Base: docs/DESIGN_v0.2.md §5.1 ("Equipe Som Dosu850, Zaku700, Kin550, barras independentes, Dosu pressiona, Zaku mantém distância, Kin flanqueia e arma
armadilhas... Ataques coletivos exclusivos IA: Ressonância de Pressão, Tempestade de Agulhas, Cerco Sonoro. Sobreviventes mudam prioridades") e o Lote 22
(`ia.repertorio`, `maior`, `aviso`) — ver docs/SPEC_ia_floresta.md e CONTRATOS §1.2 "Lote 22".

**Pode editar:** `src/combat/` (menos `Itens.js`), `data/golpes/{dosu,zaku,kin}.json`, `tools/testes/`. **Não editar:** `data/characters`, `data/stages`, `src/stages`, `src/ui`, `src/meta`, `src/core`, docs.
O jogável não muda: `ia` e `comoChefe` só valem para inimigo (o jogador ignora `ia`; `comoChefe` só com `opts.chefe`). Todas as baterias dos três (dosu/zaku/kin_moveset) continuam passando.

## 1. Repertório completo (vale como inimigo comum e como chefe)
Em `data/golpes/<id>.json`, bloco `ia` (o `comoChefe.ia` só muda números). Recargas próprias do item 3–6 s; o `cooldown` e o custo do golpe continuam valendo.
Para não secar o chakra: inimigo com `ia.custoChakra: 0.5` (campo novo: multiplica o custo de chakra só para a IA) e, no chefe, `regenChakra 10`.
- **Dosu — pressiona (perto):** `reacao 380`, `distancia 40`, `chanceDefesa 0.15`, `chanceKawarimi 0.15`, `comboMax 3`.
  Repertório: Combo Ressonância (`sequencia`) 0–60 px; Ressonância Sonora (`especial`, área em volta) 0–90 px, só se o alvo estiver perto **ou** houver 2+ inimigos dele cercado pelo jogador;
  Impacto Ascendente (`sequencia_cima`) 0–45; Investida Sonora (`sequencia_pulo`) 60–170 alinhado; Ruptura Auditiva (`sequencia_baixo_pulo`) 0–110;
  Kyōmeisen (`jutsu`) 80–160; Vibração Subterrânea (`sequencia_baixo`) 80–180; Onda de Frequência (`sequencia_cima_pulo`) 90–170.
- **Zaku — mantém distância (médio/longe):** `distanciaTiro 150`, `reacao 400`, `tiroSoPronto: false`, `chanceDefesa 0.1`.
  Repertório: Zankūha (`jutsu`) 70–170; Zankūkyokuha (`sequencia_baixo_pulo`) 60–170; Rajada Rasteira (`sequencia_baixo`) 50–160; Bombardeio Aéreo (`sequencia_cima_pulo`) 90–200;
  Impulso de Ar (`sequencia_pulo`) para **fugir** quando o alvo cola (< 50 px; o impulso é para trás do alvo) e às vezes para entrar 90–170;
  Explosão de Pressão (`especial`) 0–90 quando cercado/colado; Propulsão Ascendente (`sequencia_cima`) 0–45; Combo de Pressão 0–50 (raro, 0,25).
- **Kin — flanqueia e arma armadilhas:** `reacao 360`, `distancia 36`, `chanceKawarimi 0.2`, flanco (campo novo `ia.flanco: true`: prefere o lado oposto ao de outro aliado vivo que esteja colado no alvo).
  Repertório: Armadilha de Fios (`sequencia_baixo`) 60–180 com `condicao "armadilhas<2"`, `recuaApos 30`; Senbons em Leque (`jutsu`) 80–170; Chuva de Senbons (`sequencia_cima`) 70–190;
  Deslocamento Silencioso (`sequencia_pulo`) quando colado (< 45) — recua e atira; Prisão Sonora (`sequencia_baixo_pulo`) 40–105, `condicao "alvoLivre"`;
  Senbons Sonoros (`sequencia_cima_pulo`) 60–180; Ilusão dos Sinos (`especial`) 0–95; Dança das Agulhas (`sequencia`) 0–60.
- Ataques de área/controle dos três marcados `maior: true` (Ressonância, Ruptura, Explosão de Pressão, Zankūkyokuha, Bombardeio, Prisão Sonora, Senbons Sonoros, Ilusão): nunca > 2 ao mesmo tempo na fase (contador do Lote 22).
- Golpes que precisam de chão/ar: o repertório chama o slot como o jogador faria (pulo antes se o slot for aéreo no código); verificar cada um.
- O secreto de cada um **não** é usado pela IA.
- **Meta de frequência** (aceite): sozinho contra o Naruto parado a 100 px, em 30 s de jogo cada um usa **≥ 5 slots diferentes** e **≥ 8 habilidades** (fora ataque1–3).

## 2. Chefe em trio (`comoChefe` em cada um)
- Vida: Dosu 850, Zaku 700, Kin 550 (design). `chakra 150`, `regenChakra 10`. Cada um nasce com `chefe: true` → um `fase:chefe` por lutador (barras independentes;
  conferir no relatório se o HUD da Frente 3 mostra 3 barras ou só a última — se só a última, avisar, não mexer em src/ui).
- **Cérebro de equipe** (`ia.cerebro: "equipeSom"`, arquivo novo `src/combat/EquipeSom.js`, um coordenador por cena, criado pelo 1º membro): enxerga os membros vivos.
  A cada **10–14 s**, se ≥ 2 membros vivos, livres (não ocupados/caídos) e o contador de maiores < 2 (cada coletivo conta como 1 maior), dispara um **ataque coletivo**:
  | Coletivo | Quem | Como |
  |---|---|---|
  | Ressonância de Pressão | Dosu + Zaku | Dosu usa Ressonância Sonora (desorienta); 20 quadros depois Zaku solta Zankūha alinhado com o alvo (dano ×1,3). |
  | Tempestade de Agulhas | Kin + Zaku | Kin solta Senbons em Leque; Zaku dispara Rajada no mesmo quadro: os senbons ganham velocidade ×1,5, alcance +80 e dano ×1,3. |
  | Cerco Sonoro | Kin + Dosu | Kin crava os sinos (Senbons Sonoros) em volta do alvo; ao fim, Dosu entra com Investida Sonora; quem está dentro dos sinos fica `desorientacao` 1 s. |
  Sinal: dica `EV.DICA { texto: "<nome do coletivo>!", segundos: 1.5 }` + os avisos normais dos golpes; **nenhum dano antes de 30 quadros** do anúncio.
  Os membros se posicionam (até 1,2 s) antes de disparar; se o alvo sair do alcance ou um membro for interrompido, o coletivo é cancelado sem efeito residual.
- **Sobreviventes mudam prioridades** (ao morrer um membro, os outros recebem): Dosu sozinho → `reacao` ×0,75 e `comboMax 3`; Zaku sem Dosu → fica mais perto (`distanciaTiro 110`) e usa
  Explosão de Pressão mais; Kin sem Dosu → `armadilhas<3`, mais Deslocamento. Ao morrer um, os vivos ficam 1 s "em choque" (sem atacar) e a dica `"<nome> caiu!"`.
- A fase termina quando os três caem (já é o comportamento da onda).

## 3. Correções que entram junto (mesmos personagens / mesmo arquivo da IA)
1. ~~Relógio da IA~~ — já corrigido nas correções do Lote 22 (IA nasce com o relógio da coordenação).
2. **`salto.atraso`** (quadros): o salto do golpe começa depois de N quadros (Zaku: Propulsão Ascendente e Bombardeio Aéreo sobem junto com a pose da tira, ~quadro 9 da tira).
3. **`explode.invisivel`**: não desenha a explosão em código quando a tira já desenha (Bombardeio do Zaku).
4. **`imagens.quadro`**: quadro da tira copiado pelas imagens fantasmas da Ilusão dos Sinos (Kin: usar o quadro 0, sem anel).
5. **Tiras refeitas pela Frente 2 (2026-12-05):** Zaku `impulso_ar` agora só o dash (5 quadros) e `impulso_rajada` só a rajada (4 quadros: bola → rajada grande → desfazendo); Kin `senbons_sonoros` com 3 sinos descendo em leque, cada um com anel (12q, 14 fps). Refazer tempos (duração = tira, contato) e o momento em que os sinos de código cravam (quando cada sino da tira toca o chão); ajustar os asserts Z/K de duração.

## 4. Aceite — `tools/testes/equipe_som.js` → `testarEquipeSom()`
- Frequência (§1) para cada um, como inimigo comum, Naruto parado a 100 px e a 40 px.
- Dosu usa ≥ 3 golpes de perto; Zaku foge com Impulso quando colado e prefere 110–200 px; Kin arma ≤ 2 fios e flanqueia (fica do lado oposto do Dosu colado em ≥ 60% das amostras).
- Trio chefe: vidas 850/700/550; 3 `fase:chefe`; em 60 s saem os 3 coletivos (forçar o sorteio se preciso); nenhum dano antes de 30 quadros do anúncio; contador de maiores nunca > 2;
  cancelamento limpo quando um membro é derrubado durante o coletivo.
- Sobreviventes: matar o Dosu → Zaku e Kin mudam os números (§2) e ficam 1 s sem atacar.
- `limparCombate('troca')` com coletivo em curso apaga tudo; nada sobra na cena (Graphics, sinos, fios, projéteis).
- §3: IA criada com relógio de coordenação alto ataca normalmente; salto do Zaku começa no quadro certo; Bombardeio sem explosão em código; fantasmas da Kin copiam o quadro 0.
- Regressão: dosu/zaku/kin_moveset, ia_floresta, ia_grupo, chefes, orochimaru_chefe, limpeza, comandos; `simular` com Naruto em floresta_da_morte; console limpo.
- Relatório: campos novos (`ia.custoChakra`, `ia.flanco`, `ia.cerebro "equipeSom"`, `salto.atraso`, `explode.invisivel`, `imagens.quadro`), desvios, placares, como o HUD mostrou as barras.

## 5. Trio da Chuva — minichefes do P6 (Oboro, Kagari, Mubi) — mesmo lote, mesmo coordenador
Fichas novas da Frente 2 (`data/characters/{oboro,kagari,mubi}.json`, ids em `data/inimigos.json`); a onda final do P6 é `oboro + kagari + mubi` com `chefe: true`.
Criar `data/golpes/{oboro,kagari,mubi}.json` (+ `index.json`). Arte (células 352–384, personagem no centro; efeito já desenhado na tira → `projetil.invisivel` onde couber):
- **Oboro (400, combatente/líder):** `jutsu` "Rajada de kunai" (anim `rajada_kunai`, 8q, leque de 5 kunai ~170 px); `especial` "Investida de kunai" (anim `investida_kunai`, 6q, avanço com 2 estocadas, a 2ª derruba).
  Repertório: investida 60–160 alinhado; rajada 80–170; combo de perto `comboMax 3`; `chanceKawarimi 0.2`.
- **Kagari (350, genjutsu):** `especial` "Clones de ilusão" (anim `clones_ilusao`, 12q; reusar `clonesIlusao` do Lote 22 — a tira já desenha 2 clones roxos ao lado no lançamento, os clones de código entram no fim da tira); `jutsu` "Onda de ilusão"
  (anim `onda_ilusao`, 8q, espiral ~120 px, aplica `desorientacao` 2 s, `maior`). Fica a média distância (`distanciaTiro 120`), recua com Kawarimi 0,25.
  **Clones diminuem conforme o trio cai:** quantidade = 2 com os 3 vivos, 1 com 2 vivos, 1 sozinha; com 3 vivos os clones copiam a aparência de Oboro/Mubi (textura do membro), senão a dela.
- **Mubi (350, atirador):** `jutsu` "Senbons rápidos" (anim `senbons_rapidos`, 8q, rajada ~150 px, 3 acertos); `especial` "Chuva de agulhas" (anim `chuva_agulhas`, 12q, no ar, diagonal ~130 px, `naAlvo` + `aviso` 36, `maior`).
  `distanciaTiro 170`, foge do colado com recuo; `tiroSoPronto: false`.
- Como inimigo comum (se a Frente 2 usar algum solto), o mesmo repertório vale sem `comoChefe`.
- **Coletivo do trio — "Emboscada da Névoa"** (a cada 12–16 s, ≥ 2 vivos, maiores < 2; dica `"Emboscada da Névoa!"`): Kagari lança os clones (se viva), Mubi solta a Chuva de agulhas no alvo e,
  30 quadros depois, Oboro faz a Investida de kunai pelo lado oposto ao dos clones. Sem Kagari: Mubi + Oboro só (sem clones). Mesmas regras de anúncio/cancelamento do §2.
- **Sobreviventes:** sem Oboro → Kagari e Mubi recuam mais e usam mais projéteis (`reacao` ×0,8); sem Mubi → Oboro `comboMax 4`; 1 s "em choque" ao cair um membro.
- O coordenador é genérico: `ia.cerebro: "equipe"` + `ia.equipe: "som" | "chuva"`; os coletivos ficam numa tabela por equipe em `src/combat/EquipeSom.js` (pode renomear para `Equipes.js`).
- Aceite extra em `testarEquipeSom()` (ou `testarTrioChuva()`): vidas 400/350/350; 3 barras; clones 2→1→1 conforme mortes; coletivo sai com e sem Kagari; Onda de ilusão desorienta; nada sobra no `limparCombate('troca')`.
