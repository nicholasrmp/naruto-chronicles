# SPEC — Moveset do Iruka conforme DESIGN 4.4 (Lote 15, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.4 e o padrão dos Lotes 12–14 (Sasuke, Sakura). Dados em `data/golpes/iruka.json`;
código novo de técnica em `src/combat/Tecnicas.js` (como a armadilha e o Kai da Sakura), só ganchos finos em `Lutador.js`.
Design: **sem amplificação, forma ou secreto**; tem uma **passiva**. Sem arte: tudo `"provisorio": true` com o nome final de anim (§4).
**Custos:** os que já existem mantêm o valor atual (U 80, L 30, FJ 8 — decisão do usuário); os novos usam a escala do Naruto/Sasuke.
**Cooldowns:** os do Naruto por slot (5/4/3/3/6/3/7/7 s). Reusar: `acertos`/`parcial`, `investida {desliza 0}`, `empurraoParcial`, `salto` + `projetil.vz`,
`explode`, `eventoProprio`, status `amarrado` (chefe já vira `lentidao` pela tabela), `fxGolpe`.

## 1. Golpes

| Slot | Golpe | Mecânica | cd | custo |
|---|---|---|---|---|
| U | **Determinação do Professor** | Corte de kunai e chute: `acertos: 2`, `intervaloAcerto` ~12, último `derruba`, dano ~70/90, `avanco` ~40 (para no 1º alvo). **Superarmadura** (campo novo `superarmadura: true`): enquanto o golpe dura, o Iruka leva o dano mas não é interrompido nem derrubado (agarrão também não pega); só `KO` interrompe. | 5 | 80 (atual) |
| L | **Substituição** | Postura de contra: campo novo `contraPostura: { janela: 30, golpe: "contraSubstituicao" }`. Durante `janela` quadros, o primeiro golpe que o acertaria (corpo a corpo **ou** projétil, de qualquer lado) não causa dano: tronco + fumaça no lugar (mesmo visual do Kawarimi), o Iruka reaparece **atrás do atacante** (do dono do projétil), virado para ele, e executa `golpes.contraSubstituicao` (dano ~60, `derruba`, rápido). Sem acerto na janela, a postura acaba (recuperação 12). Não gasta a recarga do Kawarimi. Chefe: funciona igual. | 4 | 30 (atual) |
| FJ | **Combo Chūnin** | Soco, joelho, 2 cortes, chute: `acertos: 5`, `intervaloAcerto` ~7, `empurraoParcial: 0`, `investida { desliza: 0 }`, último `derruba`. Dano ~16/16/18/18/34. | 3 | 8 (atual) |
| CJ | **Chuva de Shurikens** | Salta alto quase na vertical (`salto` com `vx` pequeno) e, no alto, lança 6 shurikens que descem em leque à frente (`projetil.quantidade: 6`, `vz` negativo, `espalhamento` ~20, `eventoProprio`). Dano ~16 cada. | 3 | 20 |
| BJ | **Kunais Explosivas em Sequência** | 3 kunais lançadas uma a uma (campo novo `projetil.rajada: { quantidade: 3, intervalo: 8 }` = um disparo a cada 8 quadros, mesma mira), cada uma explode ao acertar ou no fim do alcance (`explode { raio ~45, dano ~45, empurrao 12 }`, um evento por kunai). Dano direto ~15. | 6 | 25 |
| FK | **Investida com Kunai** | Avanço ~140 px com corte e chute: `acertos: 2`, `intervaloAcerto` ~10, `investida { desliza: 0 }`, `empurraoParcial: 0`, último `derruba`. Dano ~35/45. | 3 | 20 |
| CK | **Contenção** | Selo à frente (caixa ~0..+90, profundidade 30), `dano: 0`, aplica `amarrado` 2,5 s (imobiliza). Chefe: a tabela já converte para `lentidao`. Visual provisório: selo/kanji no chão (Graphics). | 7 | 30 |
| BK | **Barreira** | Ergue uma barreira estacionária por 5 s onde está (objeto em `Tecnicas.js`, campo novo `barreira: { duracao: 5, raio: 70, reducao: 0.4, bloqueia: true }`): aliados (o Iruka, outros jogadores, parceiros) dentro do raio levam `dano × (1 − reducao)`; projéteis **inimigos** que entram no raio somem (bloqueados), exceto os que têm `atravessa` ou `explode` (esses passam: "bloqueia alguns"). Máximo 1 barreira por dono (a nova substitui a antiga). Some no fim, na morte do dono e no `limparCombate`. Visual provisório: cúpula/anel azul translúcido (Graphics). | 7 | 40 |

- Saem: `especial` "Chuva de Kunai", `jutsu` "Leque de Shuriken", `sequencia` "Kunai".

## 2. Passiva — Instinto de Professor

Campo novo `passiva: { nome: "Instinto de Professor", vidaAliado: 0.3, buffs: { resistencia: 1.25, movimento: 1.15 }, defesa: 1.3, antiInterrupcao: 0.2 }`.
- Liga quando **algum aliado** (outro jogador ou parceiro vivo) está com vida ≤ 30 %; **jogando sozinho, vale a própria vida** ≤ 30 %. Desliga quando a condição some.
- `buffs` entram como fonte própria (o Iruka não tem amplificação, então não há disputa com `Modos.buffs()`; se um dia houver, multiplicam).
- `defesa: 1.3` multiplica o atributo `defesa` enquanto ligada. `antiInterrupcao: 0.2`: golpe que **não derruba** tem 20 % de chance de não tirar o Iruka do que está fazendo (leva o dano, sem `dano`/stagger) — sorteio por acerto.
- HUD: emitir `lutador:forma` com `tipo: "amplificacao"`, `id: "instinto"`, `tempo: 1, tempoMax: 0` (sem fim) ao ligar e `tempo: 0` ao desligar (convenção atual). Dica "Instinto de Professor!" ao ligar.

## 3. Aceite (teste novo `tools/testes/iruka_moveset.js` → `testarIruka()`, estilo dos anteriores, com NCT)
- Os 8 slots disparam por tecla o golpe com o nome do design; custos e cooldowns conforme a tabela; `I+O` não liga nada.
- Determinação: 2 acertos, derruba; durante o golpe, um soco inimigo tira vida mas não interrompe (golpe continua) e um golpe que derruba também não o derruba.
- Substituição: soco na janela → sem dano, Iruka atrás do atacante, atacante leva o contra e cai; projétil na janela → Iruka atrás do dono do projétil; sem acerto → postura acaba sem efeito.
- Combo Chūnin: 5 acertos no mesmo alvo, só o último derruba.
- Chuva: sai do chão; 6 projéteis; alvo no chão à frente leva ≥ 1.
- Kunais em sequência: 3 disparos em quadros diferentes (~8 de intervalo); 3 explosões; alvo leva dano das explosões.
- Investida: 2 acertos, para no alvo, derruba.
- Contenção: alvo comum `amarrado`, sem dano; chefe `lentidao`.
- Barreira: aliado dentro do raio leva ~60 % do dano; fora leva 100 %; shuriken inimiga some ao entrar; projétil com `atravessa` passa; some aos 5 s; 2ª barreira substitui a 1ª; nada sobra após `limparCombate`.
- Passiva: solo com vida ≤ 30 % liga (buffs aplicados, evento com tempo 1), acima desliga (evento tempo 0); em dupla/coop liga pela vida do aliado; `antiInterrupcao` — com sorteio forçado (stub de `Math.random`) o soco não interrompe.
- Todas as baterias anteriores (14) continuam passando; `simular` com o Iruka em 2 fases sem erro; console limpo.
- Campos novos em CONTRATOS §1.2 (`superarmadura`, `contraPostura`, `projetil.rajada`, `barreira`, `passiva`).

## 4. Arte pedida à Frente 1
Corpo: `determinacao`, `substituicao` (postura), `contra_substituicao`, `combo_chunin`, `chuva_shurikens`, `kunais_sequencia`, `investida_kunai`, `contencao`, `barreira`.
Efeitos: `fx:selo_contencao`, `fx:barreira`, `fx:kunai_explosiva` (se ainda não existir; o Selo 2 do Sasuke também usa), `fx:tronco` (já existe).
