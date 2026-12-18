# SPEC — Sasuke Selo 2 e Eclipse da Maldição (Lote 13, Frente 4) — 2026-12-05

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.2 "Selo 2", [SPEC_comandos_formas.md](SPEC_comandos_formas.md) §2.3, Lote 12 ([SPEC_sasuke_moveset.md](SPEC_sasuke_moveset.md)).
Dados em `data/golpes/sasuke.json` (`transformacoes.selo2.golpes` e `secretos.eclipse`) + o código mínimo em `src/combat/`.
Tudo `"provisorio": true` (sem arte). Reusar campos existentes sempre que der: `acertos`/`parcial` (lista)/`sobe`/`esmaga`/`noAr`, `salto`,
`projetil.vz`/`explode`/`atravessa`, `carga`/`corrida`, `contraChefe`, `investida`, `fxGolpe`, `status`.

Buffs do Selo 2 já estão no JSON (Lote 12). Tirar `"provisorio": true` e `golpes: {}` da forma, pôr os 8 golpes abaixo. Prefixo das anims: `s2_`.
Custos: os mesmos do slot correspondente do Sasuke normal (decisão de manter a escala); cooldowns iguais aos do normal.

## 1. Golpes do Selo 2 (`transformacoes.selo2.golpes`)

| Slot | Golpe | Mecânica |
|---|---|---|
| U | **Esmagamento das Asas** | Salta curto (`sobe` ~380) e cai batendo as asas no chão: um acerto em área dos dois lados (caixa ~−80..+80, profundidade 40) quando volta ao chão (campo novo `noPouso: true` = a caixa só fica ativa no quadro em que o dono toca o chão; se o golpe já estiver no chão, vale o `inicio`). `derruba`, `quebraDefesa`, dano ~150. `fxGolpe` provisório `fx:onda_choque` no pouso. |
| L | **Grande Chama Amaldiçoada** | Bola de fogo grande violeta que atravessa (`projetil.forma: "bola"`, raio ~22, `cor` "#8a3cff", `atravessa: true`, alcance ~320), `queimadura` 3 s com `valor` 6. Dano ~110. |
| FJ | **Combo da Maldição** | Soco, asa, chute, asa, esmagamento: `acertos: 5`, `intervaloAcerto` ~7, `empurraoParcial: 0`, `avanco` ~50; `parcial` em lista com caixas maiores nos golpes de asa (2º e 4º: largura +30); o último `derruba` e `esmaga` se o alvo estiver no ar. Dano ~20/22/22/22/50. |
| CJ | **Chuva de Kunais Explosivas** | Salta para trás e alto (`salto` como o Shuriken no salto, com `vz` maior) e, no ápice, solta 8 kunais em leque para baixo (`projetil.quantidade: 8`, `vz` negativo, `espalhamento` ~22) que explodem ao tocar o chão ou um alvo (`explode: { raio ~40, dano ~30 }`, um evento por kunai). Dano direto ~10. |
| BJ | **Prisão das Asas** | Agarra com as asas, esmaga e lança: `acertos: 3`; o 1º prende (`parcial[0]`: `atordoamento` 40, sem empurrão), o 2º esmaga (dano), o 3º lança (`lanca` ~360, `derruba`). Chefe: `contraChefe: { acertos: 2 }` sem lançamento ("chefe recebe dois golpes"). Dano ~30/40/60. Caixa curta (~45). |
| FK | **Investida Alada** | Voa rasante para a frente (~240 px, `avanco`) atravessando o grupo: cada inimigo no caminho leva 1 acerto (evento único por alvo, sem `investida`), `derruba`. Dano ~70. Errar não tem recuperação extra. |
| CK | **Ascensão Amaldiçoada** | Lança, sobe e mergulha: mesmo desenho do Shishi Rendan com 2 acertos — 1º lança (`parcial`), dono `sobe` mais alto; 2º é o mergulho (`esmaga` forte, `derruba`, área pequena no ponto de queda). Dano ~60/90. |
| BK | **Chidori Negro** | Chidori com propulsão: mesma base do Chidori normal (carga + corrida), corrida mais rápida (+40 %) e mais longa; no acerto, descarga em área (campo novo `descarga: { raio, dano, status }` — ao acertar o alvo principal, todo inimigo num raio ~70 em volta dele leva um acerto extra com `paralisia` 1 s, evento próprio). `elemento: "raio"`. Dano ~70 + descarga ~35. |

## 2. Eclipse da Maldição (secreto `I+O, cima, cima, L`)

`secretos.eclipse`: `tipo: "estado"`, `duracao: 10`, `requer: ["selo2"]`, `bloqueia: ["chakra"]` (O indisponível), `encerraForma: true`, `custoChakra: 50`,
`cooldown: 90`, `final: { golpe: "chidori_eclipse", noBotao: "especial" }` (U ou fim do tempo).

**Voo** (campo novo do modo: `voo: { altura: 70, velocidade: 1.2 }`): enquanto o estado durar, o Sasuke fica no ar na `altura` (sem gravidade, `z` fixo),
anda livre em x e profundidade (movimento × `velocidade`), não cai, não pode ser agarrado; golpes que o derrubariam o deixam em `dano` curto e ele continua voando.
Ao acabar o estado (final ou interrupção), o voo termina e ele desce normalmente.

Golpes locais do estado (`secretos.eclipse.golpes`, só valem durante o voo):
- **J (`ataque1`) Lâminas:** 2 lâminas de vento em diagonal para baixo (`projetil` com `vz` negativo, `atravessa`), dano ~25 cada, recarga curta (o golpe dura ~16 quadros).
- **K (`pulo`) Dash:** campo novo `voo.dash: { distancia: 110, quadros: 10, invencivel: 8 }` — o Pulo no voo vira um avanço rápido na direção segurada (padrão: frente), sem dano.
- **L (`jutsu`) Fogo:** Grande Chama Amaldiçoada disparada do alto em diagonal até o chão (`vz` negativo), explode em área (`explode: { raio 50, dano 60 }`), `queimadura`.
- **I (`defesa`) Asas:** a defesa no voo fecha as asas: bloqueia dano de qualquer direção (não só da frente) enquanto segura; quebra de guarda vale normal.
- **U → `chidori_eclipse`** (final): mergulha no inimigo vivo mais próximo (até 300 px; sem alvo, mergulha à frente), acerto em área grande (raio ~90) ao tocar o chão,
  dano ~220, `derruba` (a paralisia saiu na implementação: quem é derrubado não fica preso), `tremor` forte. Depois o estado e a forma acabam (`encerraForma`).

## 3. Arte pedida (nomes já usados pelo código)
Corpo (prefixo `s2_`): `s2_parado, s2_andar, s2_correr, s2_pulo, s2_ataque1-3, s2_esmagamento_asas, s2_chama, s2_combo_maldicao, s2_chuva_kunais,
s2_prisao_asas, s2_investida_alada, s2_ascensao, s2_chidori_carga, s2_chidori_correr, s2_chidori, s2_voo, s2_voo_laminas, s2_voo_dash, s2_voo_fogo,
s2_voo_asas, s2_chidori_eclipse`. Efeitos: `fx:chama_maldita` (bola violeta), `fx:kunai_explosiva`, `fx:lamina_vento`, `fx:chidori_negro`, `fx:descarga`, `fx:eclipse_impacto`.

## 4. Aceite (testes em `tools/testes/sasuke_moveset.js`, nova seção S-Selo2/S-Eclipse; ou arquivo próprio `sasuke_selo2.js`)
- No Selo 2, os 8 slots disparam o golpe com o nome acima (tecla), custo e cooldown corretos; fora do Selo 2 continuam os golpes normais.
- Esmagamento: só acerta ao pousar, dos dois lados, derruba.
- Chama: atravessa 3 inimigos em fila, cada um 1 acerto, queimadura.
- Combo da Maldição: 5 acertos no mesmo alvo, só o último derruba.
- Chuva de kunais: o Sasuke sai do chão; 8 projéteis; explosões acertam alvo no chão; nenhuma kunai fica viva depois de 3 s.
- Prisão: alvo comum leva 3 e é lançado; chefe leva 2 e não é lançado.
- Investida Alada: 3 inimigos em linha, cada um 1 acerto, avanço ~240 px.
- Ascensão: 2 acertos, o 2º com o alvo no ar, termina no chão.
- Chidori Negro: descarga acerta um 2º inimigo perto do alvo com paralisia; um 3º longe não leva.
- Eclipse: só no Selo 2; durante 10 s z fica na altura do voo; O bloqueado; J/K/L/I fazem o descrito; U dispara `chidori_eclipse`, acerta em área,
  e o estado e a forma acabam; sem U, ao fim dos 10 s o final sai sozinho; depois o Sasuke volta ao chão e ao moveset normal.
- Todas as baterias anteriores (12) passam; `simular` com o Sasuke em 2 fases forçando o Selo 2 (`?forma=selo2` se existir, ou ativação no teste) sem erro; console limpo.
- Campos novos em CONTRATOS §1.2 (`noPouso`, `descarga`, `voo`, `voo.dash`, defesa em voo).
