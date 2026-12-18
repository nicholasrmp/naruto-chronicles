# Estado — Frente 4 (combate e movesets)

Atualizado em 2026-12-04. Sessão principal: Opus. Plano: [PLANO_v0.2.md](PLANO_v0.2.md) Parte C. Spec do P1: [SPEC_comandos_formas.md](SPEC_comandos_formas.md).

## Feito
- **Divisão golpes × arte:** `data/golpes/<id>.json` (CONTRATOS §1.1). Migrados: naruto, sasuke, sakura, iruka, rock_lee, gaara, itachi, kakashi.
  Inimigos, zabuza, haku, mizuki, irmãos demônio e `_modelos` continuam no arquivo de arte até a sessão de inimigos fechar.
- **P0:** [MATRIZ_v0.2.md](MATRIZ_v0.2.md) (183 itens; estado antes do P1).
- **P1 (Lotes 1–9) — APROVADO pelo juiz-final, 85/100, sem bloqueador (2026-12-04):**
  tecla O e parser I+O (sequência mais longa primeiro), amplificações/formas/buffs, cooldown por golpe, secretos (Gamabunta, Fúria da Kyūbi),
  10 status com imunidade e antitrava, resistências de chefe, evento único de dano, Clone das Sombras do design (8 s, máx. 2, some com 1 golpe),
  duplas com vida compartilhada (só infraestrutura), `limparCombate` e herança na troca de parte. Código morto da Kyūbi antiga e do reforço removido.
- Depois do juiz: `Dados.personagem` não guarda carga incompleta no cache; testes guardam e restauram o save (`tools/testes/_comum.js`, `NCT`),
  esperam a carga do Boot e não escondem verificações; troca/destruir não emitem eventos de HUD.
- IA: inimigo nunca espera fora da tela (`IAInimigo.js` `MARGEM_TELA`), destravou a estrada_ondas.
- Manto (k1): pontos da esfera, esfera vermelha (`brilho.folha`), impacto `rasengan_kyuubi_impacto`, redemoinho vermelho (`brilho.vortice.cores`).

- **Lote 10 (2026-12-04) — moveset do Naruto conforme 4.1** ([SPEC_naruto_moveset.md](SPEC_naruto_moveset.md)): 8 slots normais e 8 da forma uma cauda em `data/golpes/naruto.json`
  (cooldown por slot; custos atuais; Rendan 80 e Kage Bunshin 30 vêm do `_modelos/genin`). Campos novos de golpe (pedir registro em CONTRATOS §1.1): `provisorio`, `quebraFrageis`,
  `projetil.forma:"clone"` (+`quadro`), `contraChefe.frontal` (clones do cerco só pela frente), `dano:0` (sem dano mínimo), `investida {recuperacaoErro, desliza, deslizaQuadros}`,
  `parcial` (o que muda nos acertos que não são o último), `esmaga` (acerta alvo no ar e o joga ao chão), `sobe` (impulso do dono), `clones.semClone`. Teste: `tools/testes/naruto_moveset.js` → `testarMoveset()`.
  Provisórios (`"provisorio": true`): Arremesso de Clone (anim do dono `fuuma`), Garra Subterrânea, Varredura da Cauda (ambas `k1_explosao_chakra`), Investida Bestial (`k1_corrida_ataque`), Ascensão da Raposa (`k1_aereo`).

- **Lote 10 APROVADO pelo juiz-final, 91/100 (2026-12-04).** Depois do juiz: Investida acerta só o 1º alvo; Oiroke marcado provisório (anim `henge` até chegar `fx:oiroke`);
  T9.5 da limpeza ignora as folhas da rajada de vento (falhava por acaso).

- **Lote 12 (2026-12-05) — moveset do Sasuke conforme 4.2** ([SPEC_sasuke_moveset.md](SPEC_sasuke_moveset.md)): 8 slots, Sharingan (contra por defesa precisa), Selo 1, Selo 2 (só estrutura, golpes no Lote 13) e Predição Absoluta em `data/golpes/sasuke.json`;
  campos novos registrados em CONTRATOS §1.2 (Lote 12). Todos os golpes do Sasuke estão `"provisorio": true` (ele não tem tira nenhuma; o Lutador desenha o retângulo). Arte pedida: tiras `shishi_rendan, katon, hosenka, shuriken_salto, fios, investida_relampago, ryuka, chidori_carga, chidori_correr, chidori, contra_sharingan`;
  fx `hosenka, fio, ryuka, chidori, chidori_impacto, sharingan_contra`. Em código (até haver folha): fio, chama, brilho do Chidori, aura violeta do selo, olhos vermelhos, risco do contra, linha de fogo do `percorreFios`. Teste: `tools/testes/sasuke_moveset.js` → `testarSasuke()` (96).
- **Lote 12 APROVADO pelo juiz-final, 90/100 (2026-12-05).** Depois do juiz: shurikens da Hōsenka com cor/folha próprias; `tocar` não quebra com o corpo destruído (fim de fase com alvo preso); Ryūka só tira a marca se o fogo pegar; restrição de estado do contra registrada em CONTRATOS.
- **Lote 13 (2026-12-05) — Selo 2 e Eclipse da Maldição do Sasuke** ([SPEC_sasuke_selo2.md](SPEC_sasuke_selo2.md)): 8 golpes em `transformacoes.selo2.golpes` (Esmagamento das Asas, Grande Chama Amaldiçoada, Combo da Maldição, Chuva de Kunais Explosivas, Prisão das Asas, Investida Alada, Ascensão Amaldiçoada, Chidori Negro) e o secreto `eclipse` (voo de 10 s com Lâminas/Dash/Fogo/Asas e final `chidori_eclipse` por U ou pelo tempo). Todos `"provisorio": true`.
  Código novo: `noPouso`, `descarga`, `mergulho`, `avancoDir/avancoY/avancoExato`, `voo` (com dash) em `Lutador.js`/`Modos.js`; `dirVSegurada` e o especial-por-Ataque+Pulo desligado no voo em `ControleJogador.js`; `zAcerto` em `Projetil.js`. Campos em CONTRATOS §1.2 (Lote 13). Teste: `tools/testes/sasuke_selo2.js` → `testarSasukeSelo2()` (96).
- **Juiz-final do Lote 13: 83/100, REPROVADO por 1 bloqueador** (morrer voando deixava o corpo no ar até o fim do Eclipse). Corrigido: `voando` exige vida > 0 e `atualizarVoo` solta o morto (cai e vira KO; teste novo T11). Também: `chidori_eclipse` sem paralisia (CONTRATOS corrigido). Pendentes menores: linhas muito longas em `Lutador.js` (refatorar em funções), `simular` forçando o Selo 2 não automatizado, T9 (descarga do Chidori Negro) instável — resolvido em 2026-12-05: era o teste (2º inimigo na borda da caixa da corrida; agora a 27 px, do lado com chão), 12/12 rodadas passam. Carga do Naruto: só o redemoinho no chão (`fx:chakra_pes` / `fx:chakra_pes_kyuubi`), sem anel nem aura alta (decisão do usuário).
  Arte pedida (`s2_`): `parado, andar, correr, pulo, ataque1-3, esmagamento_asas, chama, combo_maldicao, chuva_kunais, prisao_asas, investida_alada, ascensao, chidori_carga, chidori_correr, chidori, voo, voo_laminas, voo_dash, voo_fogo, voo_asas, chidori_eclipse`; fx `chama_maldita, kunai_explosiva, lamina_vento, chidori_negro, descarga, eclipse_impacto, onda_choque`. Em código até haver folha: raio da descarga, lâmina (retângulo de kunai), bola violeta, brilho do Chidori.
- Manto: transformação e destransformação com anim do corpo (`animEntrada/quadrosEntrada` = transformar 52 tiques, invencível; `animSaida/quadrosSaida` = k1_destransformar 46), estado novo `transicao` (prende o lutador). `modos.ativar(..., {teste:true})` pula a transição.
  Mudança no `ControleJogador`: `acharSequencia` olha primeiro o que foi APERTADO e só depois aceita a direção segurada (segurar Frente + Defesa,Cima,Ataque = CJ, não FJ). 
- **Lote 14 (2026-12-05) — moveset da Sakura conforme 4.3** ([SPEC_sakura_moveset.md](SPEC_sakura_moveset.md)): 8 slots e o Controle Perfeito em `data/golpes/sakura.json` (U SHANNARŌ!, L Kunais em leque, FJ Combo da Determinação, CJ Chute Ascendente, BJ Armadilha Explosiva, FK Investida de Precisão, CK Ilusão de Pétalas, BK Kai).
  Código novo em `src/combat/Tecnicas.js` (armadilha, Kai, pétalas, esquiva, aura) com ganchos finos em `Lutador.js`; campos novos registrados em CONTRATOS §1.2 (Lote 14). Todos os golpes `"provisorio": true` (a Sakura não tem tira; o Lutador desenha o retângulo).
- **Lote 14 APROVADO pelo juiz-final, 94/100 (2026-12-05).** Depois do juiz: armadilha não dispara com alvo caído/levantando/invencível; Kai não atordoa quem tem firmeza ou armadura (só corta a carga). Pendentes menores: `caixa` herdada do genin no `jutsu` (inofensiva), teste de Kai contra corrida de golpe e de armadilha com alvo caído (conferidos à mão pelo juiz).
  Arte pedida: tiras `shannaro, kunais_leque, combo_determinacao, chute_ascendente, armadilha, investida_precisao, ilusao_petalas, kai`; fx `inner_sakura, tag_explosiva, petalas, kai`. Em código até haver folha: tag da armadilha, pétalas, anel do Kai, aura do Controle. Teste: `tools/testes/sakura_moveset.js` → `testarSakura()`.

- **Lote 15 (2026-12-05) — moveset do Iruka conforme 4.4** ([SPEC_iruka_moveset.md](SPEC_iruka_moveset.md)): 8 slots, golpe local `contraSubstituicao` e a passiva Instinto de Professor em `data/golpes/iruka.json` (U Determinação do Professor, L Substituição, FJ Combo Chūnin, CJ Chuva de Shurikens, BJ Kunais Explosivas em Sequência, FK Investida com Kunai, CK Contenção, BK Barreira).
  Código novo em `src/combat/TecnicasIruka.js` (superarmadura/anti-interrupção, postura de contra, rajada, selo, Barreira, passiva) com ganchos finos em `Lutador.js` (`fxTronco` extraído do Kawarimi), `Modos.js` (`buffs()` soma a passiva) e `Projetil.js` (`atacante.dono`); campos em CONTRATOS §1.2 (Lote 15). Todos os golpes `"provisorio": true`.
  Arte pedida: tiras `determinacao, substituicao, contra_substituicao, combo_chunin, chuva_shurikens, kunais_sequencia, investida_kunai, contencao, barreira`; fx `selo_contencao, barreira, kunai_explosiva` (`tronco` já existe). Em código até haver folha: selo, cúpula da barreira, faísca do bloqueio. Teste: `tools/testes/iruka_moveset.js` → `testarIruka()` (98).
  **Juiz-final do Lote 15: 90/100, APROVADO**, sem bloqueador. Corrigidos os 5 achados: Investida com Kunai com `ativo` 44 e campo novo `avancoAte` 32 (o avanço de 140 px acaba no quadro 32; alvo no fim do alcance leva os 2 acertos e cai); explosão contra a postura reaparece atrás do dono (`centro.dono` em `Projetil.explodir`); superarmadura/anti-interrupção aplicam veneno, queimadura etc. e só barram status de controle (`semControle`); execução dentro da Barreira não é reduzida; contra a perigo de cenário ou dono morto sai no lugar. Teste novo I11 (+5). Fica aberto (menor): `dentro()` da Barreira ignora `z` (aliado no alto do pulo segue protegido).
- **Lote 16 (2026-12-05) — moveset do Dosu conforme 4.23** ([SPEC_dosu_moveset.md](SPEC_dosu_moveset.md)): 8 slots (Ressonância Sonora, Kyōmeisen, Combo Ressonância, Impacto Ascendente, Vibração Subterrânea, Investida Sonora, Onda de Frequência, Ruptura Auditiva), passiva Eco Residual (finalizador aplica `surdez`: velocidade de ataque × 0,75 por 2 s) e o secreto Ressonância Máxima (I+O → frente → baixo → L, 45 de chakra, carga → pulso → estouro ≈ 3,8 s) em `data/golpes/dosu.json`. Código novo em `src/combat/TecnicasDosu.js`; ganchos em `Lutador.js` (`danoGuarda`, `empurraRadial`, `velAtq()`, `rajada.cresce/perde`, `anel`, `explode` corpo a corpo, `statusFinalizador`), `Projetil.js` (formas `onda`/`onda_solo`), `Status.js` (`surdez`). Ficha provisória e roster pela Frente 1 (ryo 1400, preço a revisar pela Frente 3). Tudo `provisorio` (sem arte; anel/ondas em Graphics).
  Testes: `testarDosu()` 88/88; as 15 anteriores passam (iruka 98, sakura 78, sasuke 96, selo2 96, moveset 101, ninja 120, secretos 37, modos 23, status 53, comandos 39, recargas 21, chefes 33, eventos 28, duplas 24, limpeza 33); `simular` com o Dosu em 3 fases sem erro; console limpo.
  **Juiz-final do Lote 16: 86/100, REPROVADO só por faltar o registro em CONTRATOS**; corrigidos os 5 achados: bloco Lote 16 em CONTRATOS §1.2; carga do secreto sem anel (usa `fx:chakra_pes` no chão, regra "carga simples"); rajada e clones seguem `velAtq()` (surdez alcança os kunais do Iruka e a Garra Subterrânea); `rm_pulso` 160 quadros e janela do teste 215–255; anel some se o dono morre. Pendências: HUD sem letra/cor para `surdez` (Frente 3, `STATUS_INFO`); IA do Dosu como chefe e ataques coletivos da Equipe do Som ficam para o lote de IA.
- **Lote 17 (2026-12-05) — moveset do Zaku conforme 4.24** ([SPEC_zaku_moveset.md](SPEC_zaku_moveset.md)): 8 slots (Explosão de Pressão, Zankūha, Combo de Pressão, Propulsão Ascendente, Rajada Rasteira, Impulso de Ar, Bombardeio Aéreo ajustável, Zankūkyokuha) e o secreto Pressão Absoluta (I+O → frente → frente → L, 45, corrente ajustável que arrasta, desvia projéteis comuns e lança objetos, explosão final; ≈ 3,9 s) em `data/golpes/zaku.json`. Mecânica nova `sopro` (objetos do chão pela massa: leves lançados, pesados deslizam ou são arremessados com força ≥ 400) em `src/combat/TecnicasZaku.js`; `rajada.ajustavel`; `encadeia` em golpe comum. Ficha e roster pela Frente 1 (ryo 1400, provisório). Sem arte (Graphics provisório).
  Testes: `testarZaku()` 86/86; as 16 anteriores passam; `simular` com o Zaku em 3 fases sem erro; console limpo.
  **Juiz-final do Lote 17: 89/100, APROVADO.** Corrigidos os 5 achados: `limparCombate` chama `fimSopro` (corrente não vaza na morte/queda na água/troca de parte; teste novo Z11); `prep` do teste destrói o desenho; nome do teste do ajuste cima/baixo; desenho do projétil devolvido vira junto; `escala: 2` no BK (vale quando houver folha). Limites: caixote/barril (vida 3, Frente 2) só racham com o BK; o final do secreto lança pouco (~30 px, de propósito).
- **Lote 18 (2026-12-05) — moveset da Kin conforme 4.25** ([SPEC_kin_moveset.md](SPEC_kin_moveset.md)): 8 slots (Ilusão dos Sinos, Senbons em Leque, Dança das Agulhas, Chuva de Senbons, Armadilha de Fios, Deslocamento Silencioso, Senbons Sonoros, Prisão Sonora) e o secreto Sinfonia da Ilusão (I+O, trás, cima, L; 40 chakra; estado de 8 s com 3 imagens que atiram e pulso final). Campos novos `imagens`, `armadilha.acerto/forma fio`, `sinos`, `prisao`, `imagens` no secreto de estado, `projetil.forma senbon` (CONTRATOS §1.2). Código em `src/combat/TecnicasKin.js`; tudo provisório à espera de arte (lista enviada à Frente 1).
  Testes: `testarKin()` 95/95; as 17 anteriores passam; `simular` com a Kin sem erro; console limpo.
  **Juiz-final do Lote 18: 92/100, APROVADO.** Corrigidos os 5 achados: teste do chefe nos sinos com o chefe em golpe e 3 pulsos medidos; duração do secreto medida do comando ao pulso (8,13 s); golpe corpo a corpo inimigo atravessa a imagem (K10); interrupção da prisão e morte da Kin por `receberGolpe` real (K9, K12 novo); `Sino` para com o dono removido; fio procura o próximo alvo se o acerto não pegar.
- **Lote 19 (2026-12-05) — moveset jogável do Orochimaru conforme 4.19** ([SPEC_orochimaru_moveset.md](SPEC_orochimaru_moveset.md)): 8 slots (Erupção de Serpentes, Sen'eijashu, Combo Kusanagi, Extensão do Pescoço, Prisão de Serpentes, Deslocamento Serpentino, Invocação: Serpente Gigante, Sen'ei Tajashu), amplificação Regeneração (I+O, 30, uma vez por fase: cura 15%, limpa status, defesa ×1,2 por 20 s) e o secreto Edo Tensei (I+O, trás, cima, L; 45; 10 s de Hashirama/Tobirama autônomos). Campos novos em CONTRATOS §1.2. Código em `src/combat/TecnicasOrochimaru.js`; tudo provisório.
  Testes: `testarOrochimaru()` 105/105; as 18 anteriores passam; `simular` em 2 fases sem erro; console limpo. **Juiz-final: 88/100, APROVADO**; correções visuais (pele velha, profundidade das figuras/serpente) e do teste (uma vez por fase na troca de parte) aplicadas.
- **Lote 20 (2026-12-05) — Orochimaru CHEFE da Floresta** ([SPEC_orochimaru_chefe.md](SPEC_orochimaru_chefe.md)): disfarce de Shiore com kit da Grama até 70%; revelação invencível (`disfarce_revelar`); revelado com cérebro próprio (`ia.cerebro`), áreas com `aviso` no chão e Prisão `naAlvo`; aos 30% `fase:cenario orochimaru30` + SerpenteFundo (mordida/varredura/pancada sinalizadas); no máximo 2 ataques maiores; piso de vida e fuga aos 10% (`fase:chefeFugiu`). Código em `src/combat/ChefeOrochimaru.js`; dados no bloco `comoChefe` de `data/golpes/orochimaru.json`.
  Testes: `testarOrochimaruChefe()` 51/51; demais baterias passam; console limpo. **Juiz-final: 88/100, APROVADO**; corrigidos: fuga entra nas estatísticas, teste C7/contador por fatos observáveis, fade da SerpenteFundo, fuga direta desliga o disfarce. Frente 2 (2026-12-05): P4 da floresta_da_morte já usa o `orochimaru` (multVida 1,0 → 2500), serpenteFundo por `aoEvento: orochimaru30`, `Perigos.cair` respeita `pisoVida`. Ajuste à arte feito (2026-12-05): durações = tiras, caixas no alcance visual, Tajashu em volta, VFX `fx:orochimaru_*` e serpente gigante roxa (invocada e de fundo); testes 117/117 e 53/53. Faixa da serpente invocada encurtada para 240 px (bate com o bote; teste 118/118).
- **Lote 21 (2026-12-05) — Kakashi Shippuden** ([SPEC_kakashi_moveset.md](SPEC_kakashi_moveset.md)): moveset completo com cães ninja (`projetil.persegue`, prisão `ninken`), Raikiri, dragão d'água, clone explosivo, Kamui (absorve projéteis; em chefe para em 1 de vida), amplificação Sharingan com `drenoChakra` (repetir o comando desliga), Mangekyō, e passiva **cópia** (Kawarimi com marca do Sharingan copia um ninjutsu; I+L usa, custo ×1,2, uso único; recusa `naoCopiavel` e `tipo: 'arremesso'`). Código em `src/combat/TecnicasKakashi.js`.
  Testes: `testarKakashi()` 157/157; comandos 39, limpeza 33, modos 23, status 53, secretos 37, chefes 33, orochimaru_chefe 53, sasuke 96; console limpo. **Juiz-final: 92/100, APROVADO**; corrigidos: Kamui no chefe (para em 1 de vida), `persegue` ignora caído/invencível, absorção de projétil de inimigo em KO, testes de morte real/troca com vórtice e cães, I+L sem cópia, Sharingan do Sasuke não desliga ao repetir.
- **Kakashi ajustado à arte da Frente 1 (2026-12-06):** durações = tiras (Raijū 17/4/22, Katon 30/6/15, Suiryūdan 34/4/15, Raiden 5/24/8, Shinjū 6/4/29, Bunshin 2/12/20, Ninken 6/4/32, Raikiri 20/14/7, Kamui 15/100/5); projéteis saem da boca/mão (`saidaX` 40/60/52); cópia sai no selo (≥ 10 quadros); carga do Raikiri com tira própria (`carga.anim`); `provisorio` removido. Frente 1 recentrou o Bunshin, limpou o Suiryūdan e segurou quadros do Suiryūdan e do Raikiri. Katon e Suiryūdan ficaram mais lentos pelos selos da arte (0,5 s / 0,57 s). testarKakashi 179/179, sasuke 106.
- **Folhas de efeito e olhos do Kakashi ligados (2026-12-06):** lobo, dragão d'água, cabo do Raiden (cortado, sem esticar), ninken, Raikiri na mão, Kamui e olhos Sharingan/Mangekyō por quadro (`docs/SPEC_kakashi_fx.md`), com fallback em código. testarKakashi 219/219, sasuke 106, comandos 39; console limpo. Não visto em jogo (Frente 1 confere). **Kamui refeito (2026-12-06):** espiral que torce o cenário no peito do alvo (shader na câmera), comum engolido gira e encolhe; testarKakashi 226/226, sasuke 106, comandos 39; visto em captura (espiral no lugar certo, alvo torcido dentro dela). **Kakashi, 4 ajustes (2026-12-06, queixa do usuário):** fogo saindo da boca no Katon e bola nascendo na boca; selo de invocação no chão e fumaça em cada cão do Ninken; brilho do Raikiri por quadro (aguarda os pontos da Frente 1); Raiden virou corrida cruzada com o clone (aguarda a tira `raiden` de 8 quadros; tempos 24/8 provisórios). Lobo `saidaX` 70. testarKakashi 241, sasuke 106, comandos 39, console limpo. Depois: pontos do Raikiri r3 ligados (`brilho.pontos`) e tira `raiden` de 7 quadros (5/25/5, `cabo.pontos`); testarKakashi 241. Raiden mais longe a pedido do usuário: `avanco` 300, `ativo` 35 (5/35/5; antes 230/30); o clone não nasce fora da tela (distância limitada ao espaço livre à frente, mín. 60, e o Kakashi corre a mesma); testarKakashi 241/242, falta a Frente 1 pôr a tira `raiden` a 9,33 fps (45 tiques). Katon refeito pelo ChatGPT (Frente 1): sopro `fxTira` x 46 / y 58 e `projetil.visual` x 4 / y 28 (boca mais à frente e mais baixa); KK17 lê os números do JSON; testarKakashi 242/242.
- **Combo com direção, Lado + J (2026-12-06, queixa do usuário: "lados e baixo não funcionam"):** Baixo já disparava o `giro_baixo`, mas sem tira própria parecia o `ataque3`. Lado (Frente/Trás, Trás vira) agora dá o golpe padrão novo `chute_forte` (9/6/14, 42, derruba, empurrão 40). Kakashi já com tiras próprias (bote, giro_baixo, chute_forte e corrida_ataque em pé; Frente 1), tempos batendo (±3) e conferidos no jogo; os outros ninjas ainda usam o substituto `ataque3`. naruto_completo 122, testarKakashi 242, sasuke 106, comandos 39; console limpo.
- **Katon gigante do Kakashi (2026-12-06, usuário: "extremamente fraco"):** bola raio 40 / altura 50 (`fx:bola_fogo` 144×104), `visual` x 56 / y 8, `explode` raio 64, x 40, dano 20, empurrão 18, `fx:explosao_fogo` (fxY −8). O alvo atingido em cheio já cai e não leva a área; ela pega quem está perto. Código novo: `explode.x` e `explode.fx/fxX/fxY` (Projetil.js). testarKakashi 243, naruto 122, sasuke 106, comandos 39; console limpo. Depois: tiras próprias dos combos do Kakashi conferidas; bola do Katon cresce (`visual.crescer` 0.25 → 1 em 70 px, só visual); testarKakashi 244, console limpo.
- **Equilíbrio dos comuns (2026-12-06):** depois da correção do relógio da IA o robô morria em 30/30 rodadas. Campo novo `ia.recargaAtaque` (pausa entre ataques) + `data/golpes/` novos para ninja_renegado, ninja_nevoa, renegado_veterano, kunoichi_renegada, irmao_demonio(_meizu): recuperação maior, dano −20 a −30%, menos jutsu. Resultado (`simular` 180 s, Naruto, 3 rodadas por fase): vivo em todas as fases exceto floresta_gaara (o chefe Gaara mata o robô sem defesa); arena_torre 3/3 vitórias; floresta_da_morte 3/3 vivo aos 180 s. Regressões: ia_floresta 61, equipe_som 84, limpeza 33, chefes 33, ia_grupo ok. Pendentes: atirador_shuriken e bandidos/capangas sem ajuste; Gaara chefe forte contra robô sem defesa (avaliar com jogador real).
- **Combos do J próprios (2026-12-06, proposta da Frente 1 aprovada pelo usuário):** Sasuke 4 golpes rápidos 18/20/24/38 (o último lança, `lanca` 420; `ataque4` com tira própria); Kakashi kunai 26/28/50, +12 px, final empurra 70 sem derrubar; Sakura 20/20/40; Iruka palma/kunai/rasteira 24/28/45. Tempos do Sasuke e do Kakashi pelos quadros de contato da Frente 1; Sakura/Iruka sem tira ainda.
- **Lote 23 (2026-12-05) — Equipes de chefes** ([SPEC_equipe_som.md](SPEC_equipe_som.md)): Dosu, Zaku e Kin usam o moveset inteiro como inimigo (repertório por papel: Dosu pressiona, Zaku distância/foge com Impulso, Kin flanqueia e arma fios; 5–7 slots e 12–20 usos em 30 s); trio chefe 850/700/550 com 3 barras; Trio da Chuva Oboro 400 / Kagari 350 (clones 2→1) / Mubi 350; coordenador `src/combat/Equipes.js` com coletivos anunciados (Ressonância de Pressão, Tempestade de Agulhas, Cerco Sonoro, Emboscada da Névoa) e sobreviventes mudando o comportamento. Junto: `salto.atraso`, `explode.invisivel`, `imagens.quadro`, tempos das tiras refeitas (impulso do Zaku, sinos da Kin). Testes: `testarEquipeSom()` 84/84 (3 rodadas com recarga; na mesma página sem recarregar L1/G1 ainda oscilam), dosu 94, zaku 105, kin 102, ia_floresta 61, comandos 39, limpeza 33, chefes 33, orochimaru_chefe 53; sem erro JS. **Juiz-final: 78, REPROVADO** por reserva de golpe presa quando membros morrem com coletivo armado → corrigido e coberto por teste (G5); Zaku colado com mais golpes (≥ 6 slots em ~90% das medições), testes endurecidos. Observação de balanceamento: com a correção do relógio (Lote 22) os comuns atacam em todas as ondas; o robô do `simular` morre na Floresta em 2 de 3 rodadas (75–85% do dano vem de ninja_renegado/ninja_nevoa) — ajuste de equilíbrio dos comuns se o usuário achar difícil.
- **Lote 22 (2026-12-05) — IA da Floresta** ([SPEC_ia_floresta.md](SPEC_ia_floresta.md)): `ia.repertorio` genérico + comportamentos próprios de sanguessuga (drena), aranha (teia), tigre (bote com aviso), centopeia (veneno/enrolar), serpente gigante (bote/constrição), colossal (varredura/pancada, anti-interrupção), Chuva (artilheiro com chuva de senbon, ilusionista com 2 clones inofensivos, atirador, combatente) e Grama (armadilheiro com etiquetas, elite com Substituição). Código em `src/combat/TecnicasFloresta.js` + IAInimigo. Tudo provisório. Testes: `testarIAFloresta()` 61/61 (C9 "recua depois de plantar" falhou 1 vez em 5 — intermitente), orochimaru_chefe 53, chefes 33, limpeza 33, comandos 39, ia_grupo ok; `simular` 150 s na floresta sem erro. **Juiz-final: 86/100, APROVADO**; corrigidos: **IA de onda nova não atacava** (relógio da IA nasce no relógio da coordenação — defeito antigo), contador único de ataques maiores (fauna + chefe), avisos na Constrição e no Enrolar, testes independentes da ordem.
- **Transformação do Selo 2 ligada (2026-12-05):** `s2_transformar` (61 quadros, invencível) e `s2_destransformar` (43) da Frente 1 em `transformacoes.selo2`; selo2 98/98.
- **Efeitos do Sasuke ligados (2026-12-05):** `fx:fio` (Fios de aço), `fx:ryuka` (linha de fogo no chão), `fx:selo_aura` (Selo 1, discreta: escala 0,8, alpha 0,6, atrás do corpo), `fx:chidori`/`fx:chidori_negro` na mão, `fx:descarga` no chão do alvo; chama_maldita, kunai_explosiva, lamina_vento e eclipse_impacto confirmados. Campos `projetil.sprite` (fio/chama), `fxAura`, `brilho.sprite`, `descarga.fx` em CONTRATOS. Testes: sasuke 106, selo2 98, limpeza 33, kin 95, orochimaru 118, modos 23; console limpo. Selo 2 segue sem aura (uma linha `fxAura` se quiser).
- **Dosu ajustado à arte da Frente 2 (2026-12-05):** os 8 golpes com tira têm duração = tira e janela ativa no contato; alcances pela arte (Ressonância ±110, Kyōmeisen ~154, Vibração ~176, Onda ~170, Ruptura 110 à frente/40 atrás, Combo caixa 64, Investida 80); efeitos em código duplicados escondidos (`projetil.invisivel`, `anel.invisivel`); Combo com 5 acertos nos quadros da arte (`temposAcerto`; quadros 9 e 12 por leitura da tira). Marca `provisorio` tirada dos 8; Ressonância Máxima (sem tira) segue provisória. Dano/custo/recarga iguais. Testes: dosu 94, zaku 86, kin 95, sakura 78, iruka 98, kakashi 157, limpeza 33; console limpo. Zaku e Kin: mesmo ajuste quando a Frente 2 entregar a arte.
- **Zaku e Kin ajustados à arte da Frente 2 (2026-12-05):** mesmos critérios do Dosu (duração = tira, alcance = arte, `projetil/anel.invisivel`, `temposAcerto` nos combos, `provisorio` só no secreto). Zaku: Zankūha 600 px/s e Impulso 900 (rajada curta na tira), dash do Impulso de Ar com invencibilidade até o quadro 24. Kin: Leque 640, Chuva 600, ds_senbons 900; alcances menores (Leque 178, Chuva 190, Prisão 105); Dança acerta atrás (−70..105); fio arma no quadro 34 e sinos no 28 (depois da tira). Testes: zaku 105, kin 102, dosu 94, limpeza 33. Pendentes (código): `salto.atraso` (Propulsão/Bombardeio sobem antes da pose), `explode.invisivel` (explosão do Bombardeio em dobro), `imagens.quadro` (fantasmas da Ilusão da Kin copiam um quadro com anel). Frente 2 refez `impulso_ar`/`impulso_rajada` e `senbons_sonoros` (3 sinos) — tempos refeitos no Lote 23. **Fila:** (1) equilíbrio dos comuns (em andamento, 2026-12-06); (2) ~~Kakashi à arte~~ feito 2026-12-06; (3) ajustar os secretos à arte nova da Frente 2: Dosu `rm_carga`/`rm_pulso` (laço, anéis ~190 px)/`rm_final`; Zaku `pa_corrente` (laço, ~150 px)/`pa_final` (leque ~170); Kin `si_invocar` (3 cópias na tira)/`si_pulso` (~200 px, pico q3–6).
- **Fauna da Floresta (Frente 1, 2026-12-05):** sanguessuga, serpente_gigante, centopeia_gigante, tigre_selvagem, aranha_gigante, serpente_colossal prontos como inimigos com golpes provisórios. Pendente (Frente 4, junto da IA): sanguessuga drena, aranha teia, tigre investida, colossal varredura/área — em `data/golpes/<id>.json`.
- **Ninjas comuns da Floresta (Frente 1, 2026-12-05):** chuva_ilusionista, chuva_artilheiro, chuva_combatente, chuva_atirador, grama_elite, grama_armadilheiro com arte e ficha (herda inimigo_comum; ataque1 kunai, ataque2 chute, jutsu à distância). Pendente (Frente 4, lote da IA): clones inofensivos do ilusionista, armadilhas do armadilheiro (dá para reusar `armadilha`/`armadilha.acerto` dos Lotes 14/18), comportamento de elite do grama_elite (substituição, design 5.1).
- **Gamabunta com arte própria (2026-12-05, Frente 1):** `InvocacaoAutonoma` usa `gamabunta:parado/chegada/corte` (fallback: sapo do jutsu, depois desenho em código). Altura 242 px (2× o Gamakichi, `altura` no naruto.json); os pés descem dentro da faixa do chão para a cabeça ficar abaixo do HUD (topo ≥ 56 px; no campo_treinamento pés em y 298). Entra rugindo (chegada); corte com aviso de 31 quadros (o golpe cai no quadro da faca descendo); jato com aviso de 15 (boca aberta, gotas saem da boca); salto sem arte própria (o corpo parado sobe e cai). A faca erguida passa por cima do HUD por ~0,2 s no aviso. O rastro branco de 3–5 s relatado era do teste (tweens contam o relógio real; com `game.step` em rajada parecem lentas).
  Limites conhecidos: a Investida com Kunai só dá o 2º acerto (e derruba) se o 1º cai até ~100 px (o avanço de 140 px para no 1º alvo e o 2º acerto vem 10 quadros depois); superarmadura e anti-interrupção não aplicam status do golpe.

- **Moveset provisório de Rock Lee, Gaara e Itachi (2026-12-06, pedido da Frente 1):** `data/golpes/{rock_lee,gaara,itachi}.json` com combo J próprio e os 8 slots do DESIGN 4.16/4.17/4.21 (`provisorio: true`), só com mecânicas que já existem.
  Lee: 4 J rápidos (jab, chute baixo, chute giratório, `ataque4` Konoha Senpū que derruba); Kage Buyō e Omote Renge lançam, o Lee sobe junto (`sobe`/`gravidade`) e esmaga (`esmaga`). Gaara: 3 J lentos de alcance (caixa x14–90/96, corpo parado), Defesa Absoluta = `barreira` (a explosão final fica para depois), Sabaku Kyū/Sōsō = `prisao` (+`segundo`), Pilar = `aviso`+`naAlvo`. Itachi: 3 J (kunai, costas da mão com avanço curto, shuriken à queima-roupa como projétil curto), U = `contraPostura` (reaparece atrás), Karasu Bunshin = `cloneExplosivo` (visual ainda é a explosão azul do Kakashi), Amaterasu sem exigir Mangekyō (provisório).
  Substitutos de anim no `FALLBACK_ANIM` até as tiras chegarem. Bateria nova `tools/testes/movesets_lgi.js` (`testarLGI`) 41/41; naruto_completo 122, comandos 39, testarKakashi 244, console limpo.

- **Efeitos da Frente 1 ligados e tempos pelas tiras (2026-12-07):** areia do Gaara (chicote no J1/J2, mão no J3 e no Braço, onda na Rajada (projétil), na Investida e 3× na Ryūsa, pilar no alvo, caixão nos presos — segura 3–4 enquanto amarrado no Kyū, estoura 5–7 no Sōsō —, cúpula da Defesa Absoluta); Itachi (corvos voam até os presos do Genjutsu e ficam enquanto dura a paralisia, explosão de corvos no Karasu Bunshin e no Contra, Amaterasu no alvo segurando 3–5); Iruka (selo da Contenção segura 4–5 pelo tempo do amarrado; barreira com folha, alpha 0,85).
  Durações dos golpes de Lee/Gaara/Itachi = tiras (escala proporcional); `bote` próprio dos 4 (23 quadros). Ficam MAIS LONGOS que a tira (seguram o último quadro): Omote Renge 38 (tira 27), Ryūsa 40 (25), Sabaku Sōsō 36 (=), Amaterasu 64 (48). Iruka: golpes antigos não mexidos.
  testarLGI 55/55 (agora confere os fx), testarIruka 98, naruto 122, comandos 39, Kakashi 244, console limpo.

- **Lee pelas tiras em pé novas (2026-12-07):** Daisenpū 8/18/9 (35, tira 7@12), Investida Relâmpago 4/10/9 (23, tira 5@13), Omote Renge 10/24/4 (38 = tira 7@11) SEM `sobe`/`gravidade` (a subida está no desenho): 3 acertos com `avanco` 60, caixa 56 px, intervalo 10; rasteira_360, combo_juventude e kage_buyo já batiam. testarLGI 55/55, console limpo.

- **Lee rápido e Iruka alinhado (2026-12-07):** Lee J2 5/3/7 (tira 6@24, contato q2), J3 7/3/8 (7@24, q3), J4 Senpū 13/10/7 (9@18, q4–q6). Iruka pelas tiras: J1 3/3/6, J3 4/3/10, Determinação 8/16/16 (intervalo 10), Substituição 0/30/15, contra 3/8/15, Chuva 22/4/19, Investida com Kunai 4/29/9 (`avancoAte` 21). Só Ryūsa (40 × tira 25) e Amaterasu (64 × 48) seguram o último quadro, aceito pela Frente 1. Chuva de shurikens do Itachi: salto mantido (a tira agora tem o pé no chão). testarLGI 55, testarIruka 98, naruto 122, comandos 39, console limpo.

### 2026-12-07 — Corvos do Itachi (pedido da Frente 1, `docs/itachi_corvos_ntsd.md`)

- Ligados os 6 pedidos: J4 Revoada de Corvos (4 corvos, o último derruba), Kawarimi de corvos, Dispersão em Mil Corvos (caído + Defesa+Pulo, 25 chakra, 8 s),
  secreto Shunshin dos Corvos (`I+O → frente → L`), Genjutsu com `fx:corvos_redemoinho` segurado e corvos em leque na explosão do Karasu Bunshin.
- Código novo: `src/combat/TecnicasItachi.js`; ganchos em `Lutador.js` (tecnicaInstantanea, tentarKawarimi/fxTronco, `dispersarCorvos()`), `ControleJogador.js` (ramo do Pulo caído)
  e `TecnicasKakashi.js` (`explode.corvos`). J3 do Itachi não derruba mais (senão a revoada não pega).
- `testarLGI` 62/62 (novos: J4 ≥ 3 acertos, Kawarimi sem tronco, Dispersão pelo controle + recarga, Shunshin acerta pelas costas, Karasu solta corvos).
  Iruka 98, Naruto 122, comandos 39, Kakashi 244, secretos 37; console limpo.
- Ficou de fora (opcional): Mangekyō + Tsukuyomi com a anim `tsukuyomi`.

### 2026-12-07 — Haku, Zabuza e Mizuki jogáveis (pedido da Frente 1, `docs/haku_zabuza_mizuki_jogaveis.md`)

- Os 8 slots, o J (Haku 4, Zabuza 3 lento, Mizuki 3) e o secreto de cada um (Zabuza também tem a Kirigakure) estão em `data/golpes/<id>.json`, todos `provisorio`.
- Mecânicas novas: projétil em arco (`gravidade`), bumerangue (`volta`), `teleporte` genérico e `henge` (`TecnicasItachi.js`; a IA ignora quem está disfarçado).
- Ficou simplificado ou de fora:
  - Passiva de senbons do Haku;
  - Makyō e Assassinato Silencioso em modo controlado;
  - Suirō sem "J finaliza / K cancela";
  - Zabuza sem socos enquanto a espada está fora (a espada volta sozinha);
  - Forma Bestial do Mizuki (2ª etapa).
- `tools/testes/movesets_hzm.js` → `testarHZM` 48/48. LGI 62, Iruka 98, Naruto 122, comandos 39, Kakashi 244, secretos 37 e Sakura 78 (K8 aceita a folha `fx:petalas`).
  Os três como chefe: 25 s de IA cada, sem erro. Console limpo.
- O `movesets_lgi`/`hzm` agora repete a troca de cena se a 1ª não pegar (antes o 1º ninja às vezes rodava como Naruto).

### 2026-12-07 — Haku/Zabuza/Mizuki: tempos batidos com as tiras da Frente 1
- As 20 tiras novas usam os mesmos nomes de anim dos golpes (nenhum renome preciso). Ainda sem tira: makyo, daibakufu, fuma_dupla, henge, investida_selvagem (caem no FALLBACK_ANIM: jutsu/ataque2).
- Tempos ajustados ao quadro-chave: Zabuza Corte Ascendente e Queda (2º acerto no q5: inicio 12, intervalo 18) e Investida do Demônio (inicio 12, ativo 20, termina no corte q6); Mizuki Fūma em Arco e Makibishi soltam no q3 (inicio 18); Haku Chão Congelado e Lanças de Gelo saem no quadro segurado q3 (inicio 18).
- testarHZM 48/48, console limpo.
- Arte completa da Frente 1 (todas as anims citadas + 11 fx): Daibakufu sai na cachoeira segurada (q4, inicio 30) e o Henge Traiçoeiro faz a fumaça no q3 (inicio 18). Makyō, Fūma Dupla, Investida Selvagem e Lanças de Gelo refeitas já batiam.
- Novo campo `armadilha.sprite` (Tecnicas.js, Armadilha): a armadilha usa a folha (âncora na base, toca uma vez, fica no último quadro, pisca nos 2 últimos s) em vez da tag em código. Ligado na Makibishi do Mizuki (`fx:makibishi`). HZM 48/48, Sakura 78/78, Kin 102/102.

### 2026-12-07 — Combos únicos (pedido da Frente 1, `docs/matriz_combos_jogaveis.md`)
- R1: Dosu, Zaku e Kin deixam a cadeia do modelo genin, sem arte nova (usam ataque1..3).
  - Dosu, pesado: Soco do Amplificador → Gancho Sônico → Onda do Amplificador. Começo 9/13/8, `danoGuarda` 1,5/1,5/2,5; o 3º atordoa 10 quadros, dá surdez 1,5 s e não derruba.
  - Zaku, afasta: Palma de Ar → Palma Dupla → Rajada de Palma. O 3º tem alcance 90 e empurrão 60, sem derrubar.
  - Kin, rápida e fraca: Senbon Rápido → Agulhada Dupla (2 acertos) → Senbon do Sino. Começo 4/6/5, dano 14/18/18, alcance 50; o 3º desorienta 1 s sem derrubar.
- Campo novo de golpe `velAnim` (Lutador.js): só a tira toca mais rápido (`anims.timeScale`), os tempos do golpe não mudam. A Kin usa 2/2/1,5.
- R2: Katon do Itachi com velocidade 190, raio 34, alcance 300, atravessa, dano 55. Sasuke e Kakashi ficam como estavam.
- R3: o CJ do Itachi vira Kage Shuriken no Jutsu: salto, 2 shurikens grandes (escala 1,6) no mesmo caminho; a 2ª, escondida, quebra defesa e derruba. Continua com a tira chuva_shurikens.
- R4: o FK do Lee agora se chama Investida da Folha.
- Teste novo `tools/testes/combos_unicos.js` → `testarCombosUnicos()`, 9/9. O U1 confere que os 14 jogáveis não repetem a cadeia J. Outras baterias: Dosu 94, Zaku 105, Kin 102, Equipe do Som 84, LGI 62, Sasuke 106, Kakashi 244, Iruka 98, secretos 37, comandos 39, HZM 48.

### 2026-12-07 — Tempos batidos com as tiras refeitas (Iruka, Haku, Zabuza, Mizuki)
- Iruka, Investida com Kunai: estocada no q2 e chute no q4 (inicio 12, avancoAte 12, ativo 34, intervalo 20, recuperação 15). Kunais e Determinação ficaram como estavam: diferença de 1–2 quadros e o teste I2/I6 fixa os intervalos 12/8 da spec.
- Haku, Lanças de Gelo: acertos no q2, q3 e q4 (inicio 12, ativo 22, recuperação 11).
- Zabuza:
  - Guilhotina e Assassinato Silencioso cortam no q2 (inicio 10).
  - Combo do Espadachim usa `temposAcerto` [5,10,20,30,40], batendo com os cortes nos q1, q2, q4, q6 e q8.
  - Arremesso: velocidade 520, alcance 140. A espada volta no quadro 48 do golpe, no fim do q6 (36–49), antes dos 2 quadros que a pegam no ombro.
- Mizuki, Fūma Dupla: solta no q3 (inicio 25, recuperação 14).
- Já batiam: chuva_shurikens, contra_substituicao, corte_queda, investida_demonio, daibakufu, corte_brutal, fuma_arco e os aéreos (genin: inicio 4, chute ou corte no q1).
- Testes: Iruka 98/98, HZM 48/48, secretos 37, comandos 39, combos únicos 9. Console limpo.

### 2026-12-07 Tempos ×1,5 (Lee, Zabuza, Itachi): pedido da Frente 1 após a revisão "muito rápido"

- A Frente 1 baixou o fps das tiras para 2/3; em `data/golpes` os tempos subiram ×1,5 (inicio/ativo/recuperacao nos valores propostos por ela):
  - **Lee:** Kage Buyō 12/30/21 (intervalo 18), Omote Renge 15/36/6 (intervalo 15), Konoha Senpū 8/21/22 (intervalo 12), Daisenpū 12/27/14 (intervalo 9).
  - **Zabuza:** Combo do Espadachim 8/54/18 (`temposAcerto` [8,15,30,45,60], intervalo 12), Corte Ascendente e Queda 18/33/24 (intervalo 27).
  - **Itachi:** ataque1 4/3/10, Contra-ataque dos Corvos 0/45/18 (`contraPostura.janela` 45), Combo Uchiha 8/39/18 (intervalo 11, `investida.recuperacaoErro` 18), Karasu Bunshin 3/18/27 (`invencivelAte` 15), Amaterasu 27/57/12 (intervalo 18, `aviso.quadros` e `fxGolpe.quadro` 24), Bote 9/10/15, golpe do contra 4/9/18.
- Não mudaram (não seguem a tira): `cloneExplosivo.atraso`, `contraPostura.invencivel`, física de salto/lançamento.
- Conferido: cada tira (quadros × 60/fps + segurar) termina até 3 tiques depois do golpe, mesma folga de antes. LGI 62/62, HZM 48/48, combos únicos 9/9, secretos 37/37, comandos 39/39; console limpo.

### 2026-12-07 Guilhotina do Zabuza refeita (7 quadros, 1150 ms, impacto no q4 aos 550 ms)

- `especial` 33/9/27 (69 tiques = 1150 ms). A Frente 1 propôs inicio 32; ficou 33 porque o q4 começa no tique 33 (q0–q2 150 ms cada, q3 100 ms).
- Medido no jogo: acertos nos tiques 33 e 44, os dois dentro do q4 (tiques 33–45). HZM 48/48, secretos 37/37, comandos 39/39, combos únicos 9/9; console limpo.

### 2026-12-07 Eclipse do Selo 2: tira com asas do começo ao fim (achado da Frente 1)

- Defeito: `finalizar()` tocava o `chidori_eclipse` e `encerrarSec` destransformava no mesmo quadro; a tira caía no fallback `chidori` (Chidori comum, sem asas).
- `Modos.js`: com `encerraForma` e golpe final em curso, a forma só cai quando `L.estado` sai de `golpe` (ou o golpe deixa de ser do secreto). Vale também para a saída do Manto (k1).
- `chidori_eclipse.recuperacao` 18 → 24 (o último quadro, a guarda, ficava 1–3 tiques). A Frente 1 voltou a tira para a r4 (10 quadros, 14 fps, segurar nos q6, q7 e q9); medido com ela: o pouso e o acerto caem no tique 27 com o q6 (mão no chão) na tela, o q9 fica do tique 41 ao 50, depois `s2_parado` e só então `parado` (forma cai no tique 52).
- Testes: `sasuke_selo2.js` T11 agora espera a forma até o fim do golpe e confere que a tira é só `s2_chidori_eclipse`; `secretos.js` T4.5 idem (o golpe `saida` de teste ganhou tempos, sem eles nunca acabava).
- Selo 2 99/99, secretos 39/39, modos 23/23, comandos 39/39, Sasuke 106/106, Kin 102/102, combos únicos 9/9; console limpo.
- Kakashi 243/244: KK1 (Kamui) falha porque a tira `kamui` agora dura ~231 tiques e o golpe 120; não é desta mudança (avisado à Frente 1).

### 2026-12-07 Eclipse: tira lenta (10 fps, mão no chão aos ~700 ms) e pouso casado

- A Frente 1 deixou `s2_chidori_eclipse` mais lenta (pedido do usuário). No Selo 2 o golpe e a tira correm ×1,25; medido no jogo: q3 (asas no alto) do tique 15 ao 25, q6 (mão no chão) no tique 34 (= tique 42,5 do golpe ≈ 700 ms).
- `Lutador.iniciarMergulho`: novo `mergulho.pousoEm` (ver CONTRATOS). `chidori_eclipse`: inicio 10 → 24 (desce com as asas já abertas), `mergulho.pousoEm` 42, recuperacao 24 → 60 (a tira vai até a guarda q9).
- Medido a 150 px: pouso e acerto no tique 34 com o q6 na tela; q9 do tique 66 ao 85; fim do golpe no 85, a forma cai depois. Selo 2 99/99, Sasuke 106/106, secretos 39/39, modos 23/23; console limpo.
- Tira trocada de novo pela Frente 1 (9 quadros, 1500 ms; palma no chão q6–q7 a partir de 700 ms; q8 guarda): `recuperacao` 60 → 48 (42 + 48 = 90 tiques = 1500 ms). Medido: pouso e acerto no tique 34 com o q6; tira termina no 71, golpe no 76 (a pausa do impacto segura 5 tiques). Brilho continua fixo em x22/y40 (a Frente 1 ainda não mediu a mão por quadro para `brilho.pontos`).
- Kamui (Kakashi): a Frente 1 encurtou a tira para 120 tiques (igual ao golpe). O KK1 pedia tira < golpe; agora aceita igual (±1). Kakashi 244/244, Selo 2 99/99, Sasuke 106/106, secretos 39/39; console limpo.
- Brilho do Eclipse por quadro (medido pela Frente 1, ±5 px): `brilho.pontos.s2_chidori_eclipse` = [null, null, [101,56], [65,41], [115,63], [123,99], [110,126], [111,126], null] (quadro 192x136 da conversão: x = 96 + frente, y = 132 − altura). Apagado na guarda/agacha e na guarda final; aceso do salto ao fim da palma no chão. Conferido no jogo (aceso só nos q2–q7 da folha); Selo 2 99/99, Sasuke 106/106, secretos 39/39; console limpo. Sem conferência visual (faixa da missão cobria o Sasuke no alto).

### 2026-12-07 (noite) — efeitos fx83–100 ligados aos golpes
- **Rastros automáticos (`src/combat/Rastros.js`):** valem para todo golpe físico sem chakra, pelo nome; regras em CONTRATOS.
  - Exemplos: Naruto ataque1 → soco, ataque3 → chute, giro_baixo → giro; Sasuke ataque4 → subida; Lee ataque3 → giro.
  - Golpes de arma, areia, som/ar e animais ficam sem rastro.
- **Lee:** `fx:folhas_konoha` mais o rastro giro em ataque4 e jutsu (Konoha Senpū) e no especial (Daisenpū ×1,4).
- **Zabuza:**
  - `fx:corte_espada_grande` no ataque1, no ataque3, na Guilhotina (tique 33) e no Combo do Espadachim (tiques 8/15/30/45/60);
  - `fx:cratera` no ataque3, na Guilhotina e no pouso do Corte Ascendente e Queda.
- **Zaku:**
  - `fx:explosao_ar` na Explosão de Pressão (×1,5) e na explosão do Bombardeio Aéreo;
  - a Corrente de Pressão usa `fx:ar_corrente`, esticada na zona.
- **Kin:** `fx:sinos` nos sinos cravados (Senbons Sonoros) e `fx:anel_agulhas` na Prisão Sonora.
- **Chegam sozinhas, sem código:** `fx:onda_som` e as refeitas fio, makibishi, sopro_fogo, hosenka e rasengan_kyuubi.
- **Eclipse:** não ganhou cratera, porque o `fx:eclipse_impacto` já cobre o pouso.
- **Testes:**
  - bateria nova `tools/testes/rastros.js` (`testarRastros`): 29/29;
  - `zaku_moveset.js` Z11 agora aceita o sprite da corrente (`sopro.spr`).

### 2026-12-07 (noite) — pacote do Itachi (pedido da Frente 1, design 4.21)
- **Shuriken dos Corvos** (ataque3): projétil `fx:corvos_shuriken` com entrada q0–2 e laço q3–5 (campo `trecho`); enquanto a folha não chega, usa `fx:shuriken` (campo `reserva`).
- **Genjutsu dos Corvos:**
  - se pegar alguém, corte de tela vermelha com `fx:sharingan_giro` por 0,3 s;
  - `fx:genjutsu_espiral` em cada preso enquanto dura a paralisia (chão, q0–5 em laço), junto do redemoinho de corvos;
  - não usa mais o anel de agulhas da Kin.
- **Amplificações:**
  - Sharingan (I+O): 10 chakra, 40 s, recarga 10; +20% físico, +15% jutsu, janela de defesa ×1,4.
  - Mangekyō (I+O → baixo): 20 chakra, 25 s, dreno de 1/s, recarga 20; ×1,3 / ×1,3, janela ×1,6. Ao ligar, corte de tela com `fx:mangekyo_itachi`.
  - A Amaterasu agora exige o Mangekyō (`requerModo`), e quem queima por ela leva `fx:amaterasu_queima` preso ao pé (2026-12-08).
- **Tsukuyomi** (secreto, I+O → cima → trás → L; exige Mangekyō; 60 chakra; recarga 60):
  - o corpo usa a tira `tsukuyomi`;
  - o alvo fica 4 s em `fx:tsukuyomi_mundo` e leva 8 acertos de 14, mais o final de 50 com atordoamento de 100 quadros;
  - o outro jogador fica livre (co-op).
- **Susanoo** (secreto de estado, I+O → baixo → baixo → L; exige Mangekyō; 50 chakra; 30 s; uma vez por fase):
  - **Bônus:** ×1,8 físico, ×1,5 jutsu, resistência ×1,7, alcance ×2, movimento ×0,7, velocidade de ataque ×0,85.
  - **Golpes:**
    - U Expansão;
    - L Totsuka horizontal (quebra a defesa);
    - FJ 2 cortes com superarmadura;
    - CJ Corte Ascendente (lança);
    - BJ Punho;
    - FK Investida Yata;
    - CK Yasaka Magatama (3 projéteis `fx:magatama`);
    - BK Selamento Totsuka (sela comum com até 35% de vida; chefe só leva dano).
  - **Escudo de Yata** no I: 4 de chakra por golpe segurado; reflete projéteis nos 12 primeiros quadros da defesa.
  - Camada com as 10 tiras `itachi:susanoo_*` da Frente 1 (2026-12-08; quadro 368×388 a pedido do usuário, completo com ~380 px e esqueleto com ~220 px, origem 0,5/1; surgir do completo com 28 quadros a 14 fps (~2 s) e sumir com 10 a 14 fps; surgir do esqueleto (`esq_surgir`) com 13 quadros a 12 fps). O teste espera o fim do surgir em vez de um número fixo de quadros. A tira de uma vez (escudo, corte...) fica parada no último quadro até o estado mudar. A camada fica atrás do HUD, que é outra cena.
- **Testes:**
  - bateria nova `tools/testes/itachi_pacote.js` (`testarItachiPacote`): 52/52 (com o fogo da Amaterasu; status 53, limpeza 33 e Sasuke 106 sem falha);
  - regressão sem falha: Kin 102, Zaku 105, secretos 39, comandos 39, modos 23, rastros 29, limpeza 33, Kakashi 244, Selo 2 99, Dosu 94; console limpo.

### 2026-12-08 — Susanoo em duas fases: esqueleto → completo (pedido do usuário via Frente 1)
- **Motor:** `fases` no secreto de estado (`Modos.entrarFase` e `avancarFase`). Cada fase troca campos do modo:
  - os golpes entram por cima dos do modo; `null` tira o golpe do estado e volta o da def;
  - `susanoo` junta campo a campo;
  - com `duracao` a fase passa sozinha para a seguinte.
- **Camada:** `susanoo.prefixo` escolhe as tiras (`esq_` = `itachi:susanoo_esq_*`). Na troca de fase toca `<prefixo antigo>completar` (`itachi:susanoo_esq_completar`, 15 quadros a 14 fps: o esqueleto vira o completo) ou, sem ela, o `surgir` da fase nova. A tira que falta cai no `parado` da fase. O esqueleto some com `esq_sumir` (8 quadros a 14 fps).
- **Fase esqueleto (data/golpes/itachi.json):**
  - buffs 1,4 / 1,2 / resistência 1,35 / alcance 1,5 / movimento 0,85 / velAtaque 0,9; sem Yata;
  - golpes: L Garra; sequência Garras (2 acertos); CJ Garra Ascendente; BJ Punho do Esqueleto; FK Bote do Esqueleto (`esq_agarrar`);
  - Magatama e Selamento só existem no completo (no esqueleto CK/BK voltam aos golpes normais);
  - os tempos batem com o contato das tiras: soco q5–7, garra q4–7, agarrar q3–8, a 16 fps.
- **Regra da passagem (decisão do usuário, 2026-12-08, vinda pela Frente 1; baseada no anime):**
  - o Susanoo não tem tempo fixo: vive de chakra, e a recuperação natural de chakra fica parada enquanto ele está ligado;
  - o esqueleto gasta 3 de chakra por segundo;
  - encher o chakra carregando (O) passa ao completo, tocando `esq_completar`;
  - o completo gasta 8 de chakra por segundo, e os golpes e a Yata continuam custando chakra;
  - com o chakra abaixo de 25, o completo volta a esqueleto (`completo_voltar`);
  - com o chakra zerado, o Susanoo acaba (`esq_sumir`).
- **Tempos do completo com a arte real (2026-12-08, quadro 518×500, tiras a 16 fps):**
  - Totsuka: início 15, ativo 12 (arco nos quadros 4–7);
  - Cortes: início 15, ativo 16, 2 acertos a cada 8 quadros;
  - Corte Ascendente: início 15, ativo 11;
  - Punho: início 16, ativo 10 (pico no quadro 5);
  - Magatama: início 26 (com o velAtaque 0,85 do Susanoo as magatamas saem no quadro ~30 de jogo, quadro 8 da tira), ativo 4, recuperação 15;
  - Selamento: acerta na estocada (início 8, ativo 8), e as chamas brancas vêm depois;
  - Investida: sem mudança.
- **Magatamas voam até os inimigos (2026-12-08, pedido da Frente 1):**
  - as 3 folhas `fx:magatama` aparecem (sem `invisivel`) e saem do escudo, a 175 px à frente, nas alturas 185/155/125;
  - perseguem os inimigos mais próximos, cada uma mirando um inimigo diferente quando há mais de um;
  - descem até o peito do alvo (45 px acima dos pés) ao longo do caminho;
  - ao acertar, ou no fim do alcance (380), tocam `fx:magatama_impacto` no ponto;
  - deixam um rastro de 3 fantasmas;
  - a 3ª derruba.
- **Testes:** itachi_pacote 78/78 (com as magatamas: quadro de saída, folhas visíveis, descida, alvos diferentes, rastro, acerto e impacto); kakashi 244, rastros 29, modos 23, secretos 39; console limpo.
- **Testes anteriores:** itachi_pacote 69/69 (gasto de chakra, carga que sobe de fase, volta abaixo de 25, fim com o chakra zerado); comandos 39, status 53, limpeza 33; modos 23, secretos 39; console limpo.

### 2026-12-08 — Pedidos do usuário para os jutsus do Itachi (via Frente 1, depois da revisão no artefato)
- **Gōkakyū:** o desenho da bola nasce na boca, 76 px acima do pé e 16 px à frente (`projetil.visual` x −24, y 32), e volta à linha da caixa.
- **Combo Uchiha (I→J):**
  - o Itachi faz o selo (anim `jutsu`, 32 quadros) e fica atrás;
  - um clone de água (`cloneAgua` modo "golpe") nasce à frente em `fx:clone_agua`, corre até o inimigo mais perto e faz o `combo_uchiha` com os acertos de antes: 4 acertos, o último derruba;
  - no fim, o clone se desfaz em água.
- **Kage Shuriken (I↑J):**
  - sem pulo;
  - 5 projéteis `fx:corvo_shuriken_voo` (reserva `fx:shuriken`) em leque, que perseguem inimigos diferentes;
  - o 3º quebra a defesa e derruba.
- **Karasu Bunshin (I→K):**
  - o Itachi não avança;
  - o clone de água (`cloneAgua` modo "explode") corre até o alvo, pisca e explode: `fx:explosao` e água;
  - a explosão tem raio 60 e dano 45.
- **Hōsenka (I↑K):**
  - sem pulo;
  - 4 bolas `fx:hosenka_bola` (reserva `fx:bola_fogo`) saem juntas da boca, em leque, com alturas diferentes.
- **Contra-ataque dos Corvos:** com `contraPostura.fx`, não sai mais a fumaça branca do Kawarimi.
- **Mangekyō:**
  - `olhosCodigo: false` desliga as bolas vermelhas desenhadas em código;
  - `fxAura` `fx:mangekyo_aura` (alfa 0,8) aparece quando a folha existir.
- **Amaterasu:** a folha fica com escala 1,8, e a caixa tem x −50, largura 100 e profundidade 30.
- **Tsukuyomi:**
  - `tsukuyomi.clones` {quantidade 5, anim `ataque1`}: 5 cópias do Itachi em volta do alvo, viradas para ele;
  - a cada acerto, uma delas (em rodízio) golpeia com a kunai;
  - as cópias somem junto com o mundo do Tsukuyomi.
- **Arte da Frente 1 ligada (2026-12-08):**
  - Hōsenka com `fx:hosenka_bola` em escala 1;
  - Kage Shuriken com `fx:corvos_shuriken` (trecho: entra 0–2, laço 3–5) e a anim `revoada` do Itachi em pé, com início 10, ativo 4 e recuperação 14;
  - Expansão do Susanoo com a tira `susanoo_expansao` (`"susanoo": "expansao"`) e `fx:onda_choque` 1,6× no quadro 18;
  - `fx:mangekyo_aura` aparece: o `desenharAura` saía cedo quando não havia outra marca, e foi corrigido.
  - itachi_pedidos 36/36; itachi_pacote 78, LGI 62, modos 23, secretos 39.
- **2ª rodada do usuário (2026-12-08, via Frente 1):**
  - Gōkakyū:
    - a bola nascia com a ponta de trás 56 px ATRÁS do Itachi, porque o `crescer` prende a traseira na posição do tamanho cheio;
    - agora `saidaX` é 60 e `visual` é {x 28, y 32, alcance 120, crescer 0,3→1 em 25 px, ≈ 8 quadros};
    - a ponta de trás nasce na boca, 16 px à frente e 76 px acima do pé.
  - Corvo → shuriken: com `trecho`, o projétil não gira na entrada (`#entra`), só no laço. Vale para o ataque3 e para a Kage Shuriken.
  - Kage Shuriken mais espaçada: espalhamento 90°, velocidades 380/280/200/320/240 e `persegue.atraso` 14.
  - Tsukuyomi: os clones usam a anim `tsukuyomi_kunai`.
  - Clone de água:
    - surge com `fxSurgir` (`fx:agua_surgir`) e o corpo aparece de baixo para cima (setCrop), azulado, em 20 quadros;
    - dissolve com `fxDissolver` (`fx:agua_dissolver`): o corpo fica azul e some de cima para baixo em 18 quadros;
    - sem essas folhas, usa `fx:clone_agua`.
  - itachi_pedidos 43/43; itachi_pacote 78, LGI 62, combos únicos 9, Iruka 98, Kakashi 244; console limpo.
  - Folhas de água da Frente 1 ligadas (14 fps, 8 quadros cada):
    - `fx:agua_surgir`: o clone fica escondido 13 tiques (quadros 0–2) e aparece entre os tiques 13 e 26 (quadros 3–5);
    - `fx:agua_dissolver`: o clone some em 13 tiques (quadros 0–2);
    - campos novos: `surgirAtraso` 13, `surgir` 13 e `dissolver` 13;
    - itachi_pedidos 46/46.
- **3ª rodada do usuário (2026-12-08, via Frente 1):**
  - Tsukuyomi:
    - os clones esperam com a kunai na mão (`tsukuyomi.clones.parado` "tsukuyomi_parado");
    - espetam com `tsukuyomi_kunai` e voltam a esse parado.
  - Kage Shuriken (as shurikens giravam aos trancos e orbitavam o alvo):
    - `projetil.velGiro` 540°/s (9° por tique; o padrão segue 1500), sempre no sentido do lançamento;
    - `persegue.mira` "reta": depois de `atraso` 18, cada uma aponta uma vez para o seu alvo e segue reta;
    - alcance 420.
    - Quem estiver na frente da linha leva o golpe.
  - Testes: itachi_pedidos 50/50; itachi_pacote 78, LGI 62, combos únicos 9; console limpo.

### 2026-12-08 — Folhas de efeito dos status (arte da Frente 1)
- Mapa `FX` do Status.js com as 7 folhas: veneno, gelo, zzz, paralisia, molhado, distracao e surdez.
  - Todas em laço, presas aos pés.
  - Reaplicar um status não empilha duas folhas.
- As ondas da surdez desenhadas em código (`desenharOndas`) saíram: a folha `fx:surdez` faz as ondas.
- zzz, "?" e surdez:
  - sobem `desenho.alturaCabeca − 92` (hoje nenhum personagem define `alturaCabeca`, então ficam na altura da folha);
  - com o "?" da distração, o tonto não põe as estrelas por cima.
- Testes: status 55/55 (T5.15 novo), Dosu 94/94 (testes da surdez trocados para a folha); console limpo.

### 2026-12-08 — Bug: folha de efeito presa em laço (Gaara, relatado pela Frente 1)
- **Causa:** o `animFx` cria a anim global "fx:..." uma vez só, com o laço de quem chama primeiro.
  - Depois da Rajada de Areia (projétil fx:areia_onda em laço), toda fx:areia_onda da Investida e da Ryūsa repetia para sempre no chão.
  - Na ordem inversa, o projétil ficava sem laço.
- **Correção:** novo `tocarFolha(spr, chave, { laco, fps, startFrame })` em efeitos.js, que toca com `repeat` (e `frameRate`) da própria chamada.
  - Usado no tocarFx, no Projetil (sempre em laço), nas Tecnicas, na esfera e no vórtice do Rasengan, nos sinos e no anel do Kin, na corrente do Zaku, nos corvos e no olho da tela.
  - A fumaça toca com `repeat: 0`.
- **Testes:** fx_laco 6/6 (novo, as duas ordens); itachi_pedidos 50, status 55, Kin 102, Zaku 105, LGI 62; console limpo.
- **Testes:**
  - `tools/testes/itachi_pedidos.js`: 32/32;
  - itachi_pacote 78, LGI 62, combos únicos 9, Iruka 98, Kakashi 244; console limpo;
  - LGI e combos únicos foram atualizados para o desenho novo: Karasu mostra `fx:clone_agua`, a Amaterasu liga o Mangekyō antes, e a Kage Shuriken tem 5 projéteis que perseguem.

### 2026-12-08 — Gaara v2: ganchos (pedido da Frente 1 depois de o usuário reprovar 16 golpes)
- **Ganchos novos:**
  - `fxGolpe.laco`: a folha repete e acaba junto com o golpe, com fade de 120 ms contado por quadro (e não por tween).
  - `aviso.fx`: o aviso é desenhado com uma folha, que volta à cor se faltar.
  - `fxVitoria`: folha em laço nos pés durante a pose de vitória.
- **Pré-ligados em gaara.json** com as folhas que ainda vão chegar. Sem a folha, nada aparece e não dá erro.
  - Golpes com cópia própria, copiados do GOLPES_PADRAO com caixa um pouco mais larga: `bote` (fx:areia_garra), `chute_forte` (fx:areia_estouro) e `giro_baixo` (fx:areia_rasteira).
  - `aereo` (fx:areia_lanca) mescla com o modelo.
  - Ryūsa: `aviso.fx` fx:areia_aviso.
  - Vitória: fx:areia_redemoinho.
- **Chaves velhas intactas.** x/y/escala/quadro serão afinados por lote, com os tamanhos reais. Também ficam para os lotes: rajada, cúpula [4,5], caixão [4,7], funeral do Sōsō, onda da Ryūsa e surfe da Investida.
- **Testes:** fx_laco 14/14 (+8), LGI 62, status 55, itachi_pedidos 50, itachi_pacote 78; console limpo.

### 2026-12-08 — Gaara v2: as 17 folhas novas ligadas
- **Folhas da mão** (âncora `celula`, `origemX 0`, peito ~52–60 px):
  - chicote (J1, y 56) e chicote2 (J2, y 60);
  - punho (J3);
  - garra (bote, y 84);
  - estouro (chute forte);
  - rasteira (giro baixo, y 26 com `chao`, encosta no chão);
  - lança (aéreo).
  - O `quadro` de cada uma põe o pico (quadro 2 a 16 fps ≈ 7,5 tiques) no `inicio` do golpe.
- **Rajada:** projétil `fx:areia_rajada` com `altura 52`, para a base da onda ficar no chão. Só muda o desenho: a colisão usa `zBase`.
- **Folhas que seguram quadros:** cúpula `segura [4,5]`; Kyū `segura [4,7]`.
- **Tempos novos, para o acerto cair no pico da folha:**
  - Braço: `inicio` 18, acertos 18/23/28 com a mão fechando (q4–5).
  - Pilar: `inicio` 20, aviso 12, pilar nasce no 7 e está cheio no acerto.
  - Sōsō: funeral nos presos no 9 e `segundaEm` 21, então a 2ª pancada cai no tique 29, na explosão (q4). `ativo` 24.
  - Ryūsa: aviso `fx:areia_aviso` por 20 quadros (`escalaY 1`, só alarga). Ondas v2 em escala 1 nascem em 8/16/24 e os acertos caem em 24/32/40, com a onda alta. `ativo` 18.
  - Totais: Braço 26→38, Pilar 33→37, Sōsō 36→40, Ryūsa 40→50.
- **Investida:** `fx:areia_surfe` em laço com `segue`.
- **Vitória:** `fx:areia_redemoinho`.
- **Campo novo:** `aviso.escalaY`.
- **Bug corrigido:** a prisão do Gaara (Kyū/Sōsō) desenhava o anel de agulhas da Kin. Agora tem `prisao.visual: "areia"`, e qualquer `visual` que não seja `agulhas` pula as agulhas.
- **Testes:** fx_laco 18/18 (+4 de sincronia: o acerto cai no quadro de pico do funeral, da onda, da mão e do pilar), LGI 62, Kin 102, itachi_pacote 78, itachi_pedidos 50, status 55; console limpo. Conferido em fotos no tique do acerto.

### 2026-12-08 — Pilar de Areia refeito (usuário marcou "ajustar"; diagnóstico da Frente 1)
- **Aviso:** `fx:areia_aviso` pequeno (`escala 0.45`, `escalaY 0.6`), areia girando no chão onde o pilar sobe, no lugar do círculo de cor.
- **Pilar:** nasce no 9 e está no pico (q4) no acerto do 27. Segura `[4,5]` até o 38 (`soltaEm`) e depois desmancha.
- **O alvo sobe reto:** `lanca` 520 (~97 px), `empurrao` 0 e o campo novo **`quedaReta: true`**: na queda o alvo não desliza para os lados (antes deslizava 60 px/s). Ele sai do topo da coluna e cai no mesmo lugar.
- Total do golpe: 37 → 41.
- **Testes:** fx_laco 21/21 (+3: aviso em folha, pico segurado por 10 tiques, subida > 80 px e queda a < 12 px do ponto); itachi_pedidos 50, LGI 62, status 55; console limpo.

### 2026-12-08 — Rock Lee: pedidos do artefato ("o Lee NÃO usa chakra → nenhum efeito azul")
- **Folhas que vão chegar (até lá, nada aparece; nunca cai no azul):** `fx:lee_rastro_soco/_chute/_giro/_subida`, `fx:lee_folhas_redemoinho`, `fx:lee_tornado`, `fx:lee_velocidade`, `fx:lee_poeira_carga`, `fx:lee_faixas`, `fx:lee_impacto_chao`.
- **Rastros:** mapa `rastros` no topo de `data/golpes/rock_lee.json`. J1 soco; J2 chute **atrás do corpo** (`rastro.atras`); J3 chute; J4 e Senpū giro (laço em todos os quadros da folha); Shōfū subida; Bote e Investida soco; Chute voador chute.
- **Nomes:** J3 "Chute lateral" (a tira nova é chute reto); J4 "Furacão da Folha". O único "Konoha Senpū" é o jutsu.
- **J4:** folhas_konoha com escala 1.4.
- **Chute voador (`aereo` próprio):**
  - Antes passava por cima e errava: o golpe para o Lee no ar e a caixa só pegava à frente.
  - Agora: início 3, ativo 14, avanço 24, caixa x −12 largura 46 (pega também embaixo do corpo), `alturaMax` 110.
  - Medido: acerta 14 de 16 casos (distância 30–90 × momento do ataque); antes 9.
- **Senpū:** `fx:lee_folhas_redemoinho` em laço preso ao corpo (`segue`), mais o rastro giro. Se a tira `senpu` mudar de quadros, os tempos se revisam quando a Frente 1 avisar.
- **Daisenpū:**
  - Sem rastro e sem faísca (`fxAcerto: false`).
  - `fx:lee_tornado` em laço duas vezes: uma atrás do corpo e outra na frente com alpha 0.5, para o corpo aparecer.
  - Mais folhas_konoha 1.4.
- **Shōfū:** rastro subida e folhas; pausa 6 → 10, tremor 0.01 → 0.018.
- **Riscos de velocidade:** `fx:lee_velocidade` em laço atrás do corpo (x −26, y 46, `atras` + `segue`) no Bote, na Investida (corrida, cópia própria do modelo) e na Investida da Folha.
- **Omote Renge refeito:**
  - O Lee pula (`sobe` 740, `gravidade` 2450): pico 106 px, antes 0.
  - Campo novo **`carrega: { x: 16, dz: 6 }`**: o 1º alvo acertado (não chefe) vai colado ao Lee, 16 px à frente e 6 acima, subindo e caindo junto.
  - Acertos a cada 18 quadros: chute no 15 (início do pulo), no ar no 33 (pico) e pouso no 51. Ativo 40, recuperação 8.
  - `fx:lee_faixas` no alvo do 1º acerto até o pouso (`segura: "tudo"`, `soltaEm` 51).
  - No pouso: `fxChao: "lee_impacto_chao"`, sem faísca no peito, tremor 0.03, pausa 10. Os dois primeiros acertos mantêm a faísca normal e tremor 0.008.
- **Carga e defesa:** `fxCarga: "fx:lee_poeira_carga"` no lugar do redemoinho azul. `fxBloqueio: "fx:impacto"` no lugar do arco azul `fx:bloqueio`.
- **Testes:**
  - `tools/testes/lee_pedidos.js` 50/50. Usa cópias provisórias das folhas `fx:lee_*` e as apaga no fim.
  - Outras baterias: rastros 29/29 (casos do Lee atualizados: sem anel azul), LGI 62, fx_laco 21, combos únicos 9, status 55, itachi_pedidos 50, itachi_pacote 78, Kin 102, Naruto 101.
  - Console limpo.

### 2026-12-08 — Lee: as 10 folhas fx:lee_* chegaram e foram afinadas no jogo
- **Rastro soco:** nasce da mão (`origemX 0`, x 14). O valor do mapa `rastros` agora pode ser um objeto de padrões.
- **Rastro giro:** na cintura (y 30).
- **Senpū:** redemoinho duas vezes, atrás e na frente com alpha 0.6 (0.85 escondia o Lee).
- **Riscos de velocidade:** x −40 (a ponta grossa encosta nas costas).
- **Omote Renge:**
  - Faixas deitadas com o alvo: fxGolpe `angulo: 90`, escala 0.85, y 14.
  - Elas começam no quadro 20, quando o alvo já caiu de costas, e vão até o pouso.
  - Cratera com `fxChaoEscala: 1.3`.
- **Campos novos:** `fxGolpe[].angulo` (graus; também em `efeitos.fxSegurado`), golpe `fxChaoEscala` e `rastros.<tipo>` como objeto.
- **Fotos:** conferido em fotos no jogo (`tools/testes/fotos_golpes.js`): J1, J2, Bote, Shōfū, J4, Senpū, Daisenpū, carga, Chute voador e Omote Renge contra o ninja_renegado.
- **Testes:** lee_pedidos 50/50 com as folhas reais, rastros 29, LGI 62, fx_laco 21, combos 9, status 55, itachi_pedidos 50, Kin 102, Naruto 101; console limpo.

## Rock Lee: tiras novas de ataque3 e senpu (2026-12-08)

- **ataque3 "Chute lateral"** (5 quadros a 18 fps, ~17 tiques): inicio 6 / ativo 5 / recuperacao 6. O acerto cai no quadro 2 (pico do chute na altura da barriga); rastro "chute" junto.
- **jutsu "Konoha Senpū"** (tira `senpu`, 8 quadros a 12 fps = 5 tiques cada, 40 tiques): inicio 15 / ativo 12 / recuperacao 13, 2 acertos com intervaloAcerto 10. Os acertos caem no chute alto (quadro 3, tique 15) e no segundo chute (quadro 5, tique 25). O pulo já está no desenho, então o código **não** sobe o z.
- Senpū: rastro giro com y 58 (cintura do corpo erguido no desenho). Folhas no chão e os dois `lee_folhas_redemoinho` nascem no tique 10 (quadro 2, quando sai do chão); o redemoinho tem y 16.
- Conferido em fotos no jogo. Baterias: lee_pedidos 50 (o teste do laço do giro agora amostra a partir do tique 17), rastros 29, combos_unicos 9, LGI 62.
- **ataque2 "Chute baixo"** (o usuário marcou "muito rápido"; tira nova com 6 quadros a 15 fps, segurar {1:40, 2:60}, ~30 tiques): inicio 4 / ativo 14 / recuperacao 12. O ativo cobre os dois quadros de chute esticado (tiques 4–18), então o ataque3 só encadeia depois da extensão, mesmo quando o jogador aperta rápido.

## Rock Lee: pesos e Portões (2026-12-08, pedido da Frente 1; DESIGN_v0.2 linha 116, MATRIZ linha 290)

Tudo fica em `data/golpes/rock_lee.json`, no formato do Naruto k1 e do Sasuke selo2. Não houve código novo.

| Modo | Tipo | Comando | Requisito | Custo e tempo | Buffs |
|---|---|---|---|---|---|
| `pesos` "Sem os pesos" | amplificação permanente (vale a fase toda) | I+O | — | — | movimento 1.3, velAtaque 1.25, salto 1.2, danoFisico 1.1 |
| `portao1` "Primeiro Portão" | amplificação temporária | I+O → cima | `pesos` | 20 de chakra, 30 s, recarga 30 s | danoFisico 1.25, movimento 1.4, velAtaque 1.35, salto 1.2 |
| `portoes` "Quinto Portão" | forma | I+O → cima → cima | `portao1` ativo e vida ≤ 30% | 40 de chakra, 60 s | danoFisico 1.6, movimento 1.7, velAtaque 1.65, salto 1.5 |

- Os bônus não se somam: vale só a fonte mais forte (forma, depois amplificação temporária, depois permanente).
- O Quinto Portão tem prefixo `p5_` e entrada `transformar` → `p5_transformar`, com 48 tiques provisórios. Ajustar `quadrosEntrada` e `invencivelEntrada` quando a tira chegar.
- Ainda sem `animSaida`. Sem as tiras `p5_*`, o corpo usa as tiras normais avermelhadas. Brilho e labaredas verdes ficam em código (`fx: null`, cor `#3fdc5a`).
- Ao fechar, aparece "Os portões se fecharam" e o Lee continua sem os pesos.
- Os golpes próprios do Quinto Portão (Explosão dos Portões, Ura Renge…) e o secreto "Juventude Sem Limites" ainda não existem.
- Conferido no jogo:
  - cada requisito mostra a dica certa ("Falta: Sem os pesos", "Falta: Primeiro Portão", "Vida alta demais");
  - os buffs vêm de uma fonte só;
  - a transição dura 48 tiques e o fim da forma volta aos buffs dos pesos.
- Baterias: modos 23, comandos 39, lee_pedidos 50, LGI 62.
- **Tiras chegaram (mesmo dia):** `p5_transformar` (6 quadros, 48 tiques, batendo com `quadrosEntrada`) e `p5_parado`.
  - Campo novo na forma, `fxEntrada`: folha tocada na entrada, nos pés e atrás do corpo, no lugar do `fx:manto_ativar` e das labaredas em código. O Lee usa `fx:lee_portoes_ativar`.
  - `bolhas: false`: o usuário quer como no NTSD, com pele vermelha, cabelo em pé e só estouros no chão, sem aura verde grande.
  - Fica só o brilho verde fino de 3 px (aura rente, DESIGN linha 192).

## Rock Lee Quinto Portão: combo J próprio (2026-12-08, tiras p5_ataque1..4 da Frente 1)

Golpes em `transformacoes.portoes.golpes`, com `base` no golpe normal. A anim troca sozinha para `p5_<anim>` pelo prefixo.

| Golpe | Nome | inicio / ativo / rec | Acertos | Detalhes |
|---|---|---|---|---|
| ataque1 | Soco Duplo Veloz | 5 / 7 / 2 | 2, intervalo 5 | dano 14 + 16, estocada longa (caixa 48) |
| ataque2 | Joelhada e Chute | 5 / 6 / 3 | 2, intervalo 4 | dano 14 + 18 |
| ataque3 | Chute Alto | 5 / 5 / 4 | 1 | dano 28, alturaMax 90 |
| ataque4 | Joelhada Saltando | 5 / 7 / 12 | 1 | dano 44, `lanca` 520 com `quedaReta`, rastro de subida, sem folhas do Furacão |

- Os totais batem com as tiras: 14, 14, 14 e 24 tiques.
- **Regra para as tiras p5:** com o velAtaque 1.65 da forma, o relógio do golpe anda em passos de ~1,65 e a tira mostra o quadro novo um passo depois. Por isso cada acerto fica ~2 tiques depois do início do quadro desenhado, e o fim do ativo precisa cobrir o último acerto com folga.
- Conferido em fotos e medido: cada acerto cai no quadro de impacto (q1 / q2), o soco duplo acerta 2 vezes a 20, 34 e 50 px, e a joelhada lança o alvo a 92 px.
- Com o botão apertado, o combo inteiro dura ~48 tiques.
- Baterias: modos 23, comandos 39, lee_pedidos 50, LGI 62, combos_unicos 9.
- **CJ Chute Ascendente Extremo** (`p5_shofu`, 28 tiques): 6 / 6 / 16. Acerto no q1, dano 50. `lanca` 640 com `quedaReta`: o alvo sobe reto a ~141 px.
- **BK Ura Renge** (`p5_omote_renge`, 65 tiques): 7 / 30 / 28. Quatro acertos com `temposAcerto` [7, 12, 22, 33], que caem no soco (q1), no chute (q2), no puxão da faixa (q4) e no golpe final (q5).
  - A altura é só a do desenho: `sobe: 0`, o Lee não sobe no código.
  - O alvo vai `carrega` a 34 px à frente e 38 px de altura, junto do corpo desenhado.
  - `fx:lee_faixas` envolve o alvo do tique 17 ao 33. A cratera fica com escala 0.55, para não cobrir o Lee ajoelhado.
  - Dano 18 + 18 + 14 + 70.
- **FJ Combo Velocidade Absoluta** (`p5_combo_juventude`, 30 tiques): 5 / 17 / 8. Quatro acertos com `temposAcerto` [5, 10, 15, 20], que caem no soco (q1), na cotovelada (q2), na joelhada (q3) e no chute frontal (q4).
  - O chute final derruba e empurra (34). Avanço de 40.
  - Dano 16 + 16 + 18 + 40.
  - Medido: 4 acertos a 30 e a 60 px, no quadro certo.
- **U Explosão dos Portões** (`p5_daisenpu`, 48 tiques): 10 / 26 / 12. Dois acertos com `temposAcerto` [10, 30].
  - 1º acerto: a explosão do grito (q1), em volta do corpo (`caixas` de 0 a 20: x −50, largura 100). Empurra quem está perto para os dois lados (`empurraRadial`, 22), dano 20. A folha `fx:lee_portoes_ativar` toca no chão, atrás do corpo, no quadro 9.
  - 2º acerto: o soco (q3), à frente (`caixas` a partir de 24). Dano 70, derruba e lança (420), empurrão 40, tremor .025.
  - Medido: o alvo da frente leva os dois acertos (q1 e q3); o de trás leva só a explosão e é empurrado para trás (−81 px).
- **L Redemoinho Extremo** (`p5_senpu`, 32 tiques): 5 / 20 / 7. Três chutes com `temposAcerto` [5, 13, 21] (q1, q3, q5).
  - Dano 18 + 18 + 40. Só o 3º (calcanhar) derruba e lança (480).
  - Folhas: `folhas_konoha` no chão + 2× `lee_folhas_redemoinho` girando, no quadro 2.
  - Medido a 20, 30 e 45 px: 3 acertos nos quadros 1, 3 e 5; o alvo sobe 78 px.
- **BJ Impacto no Solo** (`p5_rasteira_360`, 36 tiques): 22 / 6 / 8. Um acerto quando o calcanhar crava no chão (q4).
  - Caixa em volta do corpo (x −56, largura 112, altura até 40), `empurraRadial`: derruba quem está perto, dos dois lados. Dano 46, lança 260, empurrão 30, tremor .022. `fxAcerto: false` (o estouro amarelo padrão cobria a cena).
  - Efeitos no tique 20: `fx:cratera` sob o calcanhar (escala .8, fps 20) e 2× `fx:lee_impacto_chao` nos lados (x −30 e +40, escala .5, fps 22). A explosão de pedras no centro cobria o Lee agachado; nos lados ela deixa o corpo à mostra.
  - Campo novo no `fxGolpe`: `fps` (acelera a folha para o pico cair enquanto o calcanhar está no chão).
  - Medido a 30, −40 e 60 px: o acerto cai no q4 e o alvo é empurrado 52 px para o lado dele.
- **FK Deslocamento Instantâneo** (`p5_investida_relampago`, 22 tiques): 3 / 11 / 8.
  - Deslize de 150 px entre os quadros 3 e 6 do golpe (`deslizeInicial: { de: 3, ate: 6, distancia: 150, parar: 34 }`). O Lee some nos quadros 4–7 (`ocultoEntre`); fica só o rastro `lee_velocidade`, uma vez.
  - Soco no q3 (`caixas` a partir do quadro 10): dano 60, derruba, lança 480. Sem `avancoExato` da Investida normal.
  - Medido: acerta de 40 a 170 px (o Lee freia a 34 px do alvo); a 250 px erra. Fica oculto 2 tiques de tela.
  - Código: `deslizeInicial.de` (começa nesse quadro) e o passo não passa mais do ponto de parada (com 50 px por tique ele pulava por cima do alvo). A Investida de Precisão da Sakura continua igual (sakura_moveset 78/78).
- **CK Kage Buyō Extremo** (`p5_kage_buyo`, 36 tiques): 6 / 19 / 11. Três acertos com `temposAcerto` [6, 10, 22] (q1 joelhada, q2 chute, q4 calcanhar).
  - O pulo está desenhado na tira (`sobe: 0`). A joelhada lança (300), o chute acerta no ar (`noAr`) e o calcanhar esmaga para o chão (`esmaga` 520), derrubando. Dano 16 + 18 + 50.
  - Medido a 20 e 35 px: os 3 acertos nos quadros 1, 2 e 4. (Com ativo 18 o 3º chute caía fora do ativo, porque o relógio a 1,65 só registra o 1º no tique 6,6.)

## Rock Lee Quinto Portão: teleporte, impacto e Juventude Sem Limites (2026-12-08, pedido do usuário via Frente 1)
Pedido do usuário: "efeitos de teleporte igual ao anime" e "golpes com muito impacto e velocidade de movimento". Código novo em `src/combat/TecnicasLee.js`.
- **Teleporte (`surge`)**: num quadro do golpe o Lee some e reaparece colado à frente ou às costas do inimigo mais perto, com imagens residuais vermelho/verde no caminho.
  - Folhas `fx:lee_teleporte_saida` e `fx:lee_teleporte_chegada`; enquanto não existem, entram `fx:poeira` e `fx:lee_poeira_carga`.
  - **FK** troca o deslize por `surge { quadro 4, costas, 30 px, alcance 230, semAlvo 120 }`. Medido: acerta de 60 a 200 px, aparecendo atrás do alvo.
  - **CK**: `surge { quadro 3, frente, 24, alcance 160 }`. Medido: 3 acertos a 30 e a 100 px (teleporte de 97 px).
  - **U**: `surge { quadro 24, frente, 28, alcance 200, ultimoAcerto }`. Quem a explosão do grito não pegou leva direto o soco final; `caixas[1].de` 24 → 29. Medido: a 40 px 21 + 73; a 120 px teleporta 105 px e acerta 73.
- **Shunshin na forma** (`portoes.shunshin`: 140 px, custo 6, recarga 18, invencível 14): vira sumiço, com as folhas de saída e chegada e o rastro colorido.
- **Impacto**: ataque4, sequencia_cima, FK, CK, sequencia, U e L usam `fxAcerto: "lee_impacto_p5"` (o estouro forte entra no lugar enquanto a folha não existe). Também levam pausa +3 e tremor ×1,4. Os acertos parciais ficam com a faísca comum.
- **Velocidade**: a forma fica em 1,7 (andar 213 px/s; o design pede +70%). No secreto, 2,55.
- **Secreto Juventude Sem Limites** (`secretos.juventude_sem_limites`, tipo estado, requer `portoes`):
  - Comando Defesa+Chakra, ↓, →, L. Custa 50 de chakra, dura 10 s, recarga de 90 s.
  - Entrada: golpe `juventude_ativar` (anim `p5_secreto_ativar`), invencível 30 quadros. Empurra todos em volta (dano 10).
  - Buffs sobre os da forma: dano 2,4 (= 1,6 × 1,5; o "+50% ataque" foi aplicado como dano, para não desalinhar os tempos dos golpes), movimento 2,55, alcance 1,3 e custo 0,5. A velocidade de ataque fica 1,65.
  - Também leva `armadura` 60 (resiste a interrupção) e Shunshin 170 px com recarga 12.
  - U, ou o fim do tempo, solta o golpe final `juventude_final` (anim `p5_secreto_final`): 6 acertos, os 5 primeiros com 14 de dano cada e o último com 90, que derruba e lança 620. Esse golpe encerra a forma.
  - Avanço reduzido de 50 para 8: com 50 o Lee atravessava o alvo e o 6º acerto não pegava. Medido: 23 × 5 + 151 (com o buff de dano).
  - Depois do golpe final vêm 5 s de **exaustão** (`exaustao`): sem golpes nem Shunshin, sem correr, movimento × 0,5 e anim `p5_exausto`. Enquanto essa anim não existe, entra `cansado`.
- Fotos no jogo (estrada_ondas): Shunshin, FK a 120 px, CK a 100 px, entrada do secreto e golpe final.
- Arte da Frente 1 ligada (p5_secreto_ativar, p5_secreto_final, p5_exausto, p5_andar, p5_correr e os 3 fx). Golpe final passou para 10/32/18 com `temposAcerto` [10,16,22,28,33,40]: medido, os acertos caem nos quadros q2, q3, q4 (chute alto), q5, q6 e q8 (soco máximo); antes vinham um quadro adiantados. Total continua 60.

## Lee: golpe final do Juventude em cadeia e corrida mais rápida (2026-12-08, revisão do usuário via Frente 1)
Pedidos do usuário: "o combo precisa ser mais longo e ter teleportes para ficar bem bonito; precisa mostrar que é um especial secreto" e "corrida e Shunshin transformados precisam ser mais rápidos".
- **Golpe final em cadeia** (`final.golpe: juventude_elo0`). São 6 golpes emendados com `encadeia`, todos invencíveis (`invencivelAte` 999) e com o cenário escurecido (`escurece`):
  0. **Grito** (base `juventude_ativar`, tira p5_secreto_ativar): faz o corte de tela laranja-escuro com `fx:lee_corte_juventude` (0x9a2a08, alpha .55, ~0,3 s). Os golpes só começam depois do corte.
  1. Surge na frente + Chute do Dragão (base sequencia_cima, p5_shofu). Não derruba; atordoa 40.
  2. Surge às costas + Kage Buyō (base sequencia_cima_pulo, p5_kage_buyo): joelhada que lança, chute no ar e machado que crava o alvo no chão.
  3. Surge na frente + Rajada (base sequencia, p5_combo_juventude): 4 acertos, sem derrubar.
  4. Surge às costas + Furacão (base jutsu, p5_senpu): 3 acertos, sem derrubar.
  5. Surge na frente + golpe final (p5_secreto_final): 6 acertos, o último lança longe. Este encerra a forma.
- Campo novo `surge.prende` (quadros de atordoamento): no teleporte, o alvo caído é posto de pé, atordoado, para levar o próximo elo. Chefe não é preso.
- Também novo: `surge.qualquerLado`, para procurar o alvo dos dois lados.
- Medido a 40 px: 22 acertos, 683 de dano (com o buff da forma), 182 tiques (~3 s). Depois vêm 5 s de exaustão, contados a partir do fim da cadeia inteira (`Modos.duracaoCadeia`).
- Código:
  - `Modos.finalizar` guarda `cadeiaFinal`: o golpe final sai com o secreto já encerrado, e sem isso `encadear` parava no 1º elo.
  - `escurecerCena` fica em TecnicasLee.js.
- **Velocidade**: buff novo `corrida` (só a corrida, o andar fica igual).
  - Forma: corrida 1,5, cerca de 606 px/s (era ~404); Shunshin 200 px.
  - Secreto: corrida 1,24 sobre o movimento 2,55, cerca de 751 px/s; Shunshin 240 px.
- Tiras p5_bote, p5_corrida_ataque, p5_aereo, p5_pulo e p5_defesa (Frente 1) entram pelo prefixo. Bote (q2) e aéreo (q2) já acertam no quadro do golpe.
  - A corrida com ataque acertava no q1. Ganhou um ajuste só na forma (`portoes.golpes.corrida`: 10/4/14, total 28): acerta no q3, o chute esticado, a 40 e a 60 px.

## Zaku e Dosu: 16 efeitos de vento e som ligados (2026-12-11, revisão do usuário via Frente 1: 31 golpes "Ajustar")
- Tiras novas da Frente 1 vêm sem o efeito azul embutido. Os efeitos agora saem das folhas `fx:zaku_*` e `fx:dosu_*` (data/fx/assets.json).
- **Zaku** (`data/golpes/zaku.json`):
  - `rastros.soco` = sopro da palma. O `ataque1` ("Palma de Ar") tem `rastro:"soco"`, porque "de ar" bloqueia o rastro automático. Chute e giro ficam sem rastro, e nunca mais o azul.
  - `fxCarga`: zaku_carga_chao.
  - Explosão de Pressão: zaku_explosao_chao no chão, q20.
  - Zankūha: zaku_zankuha na mão, q11 = quadro 3 da tira.
  - Combo: sopro em cada palma (o último ×1,4). Acertos parciais sem faísca; o último usa zaku_impacto_ar.
  - Rajada do Impulso: sopro na mão e estouro de ar no alvo.
  - Bombardeio: o projétil voa na folha zaku_bala_ar.
  - Zankūkyokuha: zaku_zankukyokuha na mão, q21 = quadro 5.
  - Corrente do secreto: um vento só (`sopro.folha` zaku_corrente, `folhaY` 46).
  - Estouro do secreto: zaku_estouro e `anel.invisivel`.
- **Dosu** (`data/golpes/dosu.json`):
  - `rastros.soco` = pulso_som. O mapa existir já tira o azul padrão.
  - `fxCarga`: dosu_carga_chao.
  - ataque1/2/3, Impacto Ascendente, Investida e Combo: pulso_som saindo do braço em cada soco.
  - Ressonância e Ruptura: dosu_aneis em volta do Dosu.
  - Kyōmeisen: dosu_kyomeisen na mão, q11 = quadro 3.
  - Combo: `explode.invisivel` e `explode.fx` dosu_impacto_som, no lugar da bola cinza.
  - Onda de Frequência: o projétil voa na folha dosu_projetil_som.
  - Secreto: a carga usa dosu_carga_chao; o pulso põe dosu_aneis em cada uma das 6 ondas (q4, 31, 57, 84, 111, 137); o final usa dosu_estouro. Os anéis desenhados em código ficam invisíveis.
  - Golpes de área usam dosu_impacto_som em vez da faísca amarela.
- **Código:**
  - Projetil: forma `onda` aceita `projetil.sprite`.
  - TecnicasDosu.explosaoNoAlvo: aceita `explode.fx` e `explode.invisivel`.
  - TecnicasZaku: corrente com `sopro.folha` e `sopro.folhaY`.
- **Testes:**
  - zaku_moveset Z12, dosu_moveset D9/D13 e rastros foram atualizados para as folhas.
  - Resultados: zaku 105, dosu 94, rastros 29, equipe_som 84, modos 23, comandos 39, combos_unicos 9, secretos 39, lee_pedidos 50, movesets_lgi 62, sakura 78. Console limpo.

## Zaku e Dosu rodada 2: efeito na mão, propulsão branca e secreto supremo do Dosu (2026-12-11, 14 golpes da revisão via Frente 1)
- **Mão por quadro:**
  - `maos.<anim>` (topo de data/golpes/<id>.json, pontos medidos pela Frente 1) dá a posição da mão em cada quadro da tira.
  - `fxGolpe.naMao` e `rastros.<tipo>.naMao` fazem o vento e o som nascerem na mão e acompanharem o braço. `angulo:"braco"` gira o efeito do ombro à mão, até ±40°.
  - `fxGolpe.quadroTira` dispara o efeito pelo quadro da tira.
- **Zaku:**
  - Vento na mão: combo (ataque1–3 pelo rastro), Zankūha (quadro 3), combo_pressao, impulso e Zankūkyokuha (quadro 5).
  - ataque1 virou 8/4/7 (era 5/4/10): o acerto e o sopro caem no quadro 2, com o braço esticado da tira nova.
  - Propulsão: sopro branco para baixo saindo das mãos (`angulo` 90 com `espelhaAngulo`) e explosão no chão na decolagem (q17).
- **Dosu:**
  - Som na mão: ataque1–3, Kyōmeisen (quadro 3) e Onda de Frequência (`projetil.visual` nasce na mão e desce até a linha do acerto).
  - Secreto Ressonância Máxima:
    - aura `dosu_rm_aura` atrás do corpo na carga e no pulso;
    - no final, domo `dosu_rm_domo` ×1,3 e canhão `dosu_rm_canhao` saindo da mão, no lugar do dosu_estouro;
    - clarão branco no pico e cena escurecida durante o secreto;
    - final mais forte: dano 120 (era 90), pausa 12, tremor 0,024 e caixa com 300 px à frente.
- **Carga:** a anim de defesa (feita no character pela Frente 1) não precisou de código.
- **Testes:** D11 atualizado para dano 120. Resultados: zaku 105, dosu 94, rastros 29, equipe_som 84, modos 23, comandos 39, combos 9, secretos 39, lee 50, lgi 62, sakura 78. Console limpo.

## Zaku: secreto Pressão Absoluta com esplendor (2026-12-11, revisão do usuário via Frente 1)
- O usuário reclamou que o sopro saía da barriga e pediu um secreto maior e bonito.
- **Corrente:**
  - Folha `fx:zaku_pa_corrente` (300×64), nascendo na mão (`sopro.folhaX` 35, `folhaY` 69) e indo até o fim da zona de 300 px.
  - Aura `fx:zaku_pa_aura` atrás do corpo enquanto a corrente dura.
  - Cena escurecida.
- **Estouro:**
  - Canhão `fx:zaku_pa_canhao` saindo da mão esticada (`maos.pa_final` no quadro 1 da tira), com o zaku_estouro no chão embaixo.
  - Clarão branco no pico (q18).
  - Dano 120 (era 90), lança 360, pausa 12, tremor 0,024, caixa de 330 px.
- **Código:** `sopro.folhaX` em TecnicasZaku.desenharCorrente.
- **Testes:** Z10 atualizado para dano 120. Resultados: zaku 105, equipe_som 84, secretos 39, combos 9, modos 23. Console limpo.

## Co-op local de até 4: aparelho de cada jogador (2026-12-11, pedido da Frente 3)
- **ControleJogador:**
  - Com `registry 'jogadores'[indice]`, o teclado é `CONTROLES[e.teclado]` (null = nenhuma tecla) e o controle é `navigator.getGamepads()[e.pad]` (null = nenhum).
  - Sem o registro, nada muda (1P = teclado 1 + 1º controle, demais = teclado 2 + 2º controle).
- **Conferido com 4 ninjas no campo de treino:**
  - Seta → move só o 2P; D move só o 1P.
  - Controle simulado de índice 2 move só o 3P, o de índice 3 só o 4P, e o de índice 0, que não é de nenhum jogador, não move ninguém.
  - Baterias: comandos 39, modos 23. Console limpo.
- **Combate e 4 jogadores:** IA, equipes de chefes, status e invocações percorrem `scene.jogadores` sem limite de 2; nada a mudar.

## Revisão dos 4 iniciais: secretos supremos e ajustes (2026-12-11, nota iniciais_revisao_para_frente4 da Frente 1)
- **Secretos com cena escura** (campo novo `escurece` no modo do secreto):
  - O véu dura enquanto o secreto ou a cadeia dele durar.
  - Com `atras: true` (invocação), fica atrás do Gamabunta.
- **Pico de tela em cada secreto:**
  - Gamabunta: clarão branco no salto final (`corteTela` num evento de `linhaTempo`).
  - Fúria da Kyūbi: clarão no Rasengan final (q22), com pausa 12 e tremor 0,024.
  - Predição: tela vermelha com o olho do Sharingan ao ligar.
  - Eclipse: tom violeta ao ligar e clarão no impacto do Chidori Eclipse (q44).
- **Predição Absoluta:** `fxAura` fx:mangekyo_aura (aura vermelha) e campo novo `rastroLentos`, que deixa uma imagem residual vermelha nos inimigos lentos.
- **Eclipse e saída de forma** (`encerraForma`):
  - No ar ou em golpe próprio, a forma espera o pouso (até 3 s) para tocar a `animSaida` (`s2_destransformar`), em vez de voltar de uma vez.
  - Derrubado, cai na hora.
- **Gamabunta acima do placar:** campo novo `invocacao.alturaPose` (1,42 = faca erguida ÷ corpo parado). Com ele a pose mais alta cabe abaixo do HUD (topo opaco a 57 px; altura 198 no campo de treino).
- **Prisão das Asas:** caixa 45 → 85, medida pela mão desenhada da tira. O boneco a 64 px leva os 3 acertos.
- **Fios de aço:** `atravessa: true`, a linha toda fica presa.
- **Ilusão de Pétalas:** campo novo de golpe `soStatus`: só aplica o status (desorientação), sem reação, faísca, combo, chakra nem pausa.
- **Recuo com `salto`:** ganha folga de 12 px além do limite da câmera, para o corpo inteiro ficar na tela.
- **Testes:** T6 do Selo 2 atualizado (caixa 85, alvo fora a 130). Resultados: sasuke 106, selo2 99, sakura 78, naruto 101, iruka 98, secretos 39, modos 23, limpeza 33, comandos 39, combos 9. Console limpo.

## Iniciais, rodada 2 (2026-12-12, nota iniciais_rodada2_para_frente4 da Frente 1)
- **`bocas`** (campo novo, mesmo formato de `maos`): o projétil nasce na boca do quadro do disparo. Sasuke: Katon (q3), Hōsenka, Ryūka, s2_chama e s2_voo_fogo.
  - Ryūka: `fx:ryuka` é fogo que sobe do chão, então a linha fica no chão e só o x começa na boca.
- **`maos`** valem também para projéteis (`pontoSaida`: boca antes, mão depois; `projetil.saida: "boca"|"mao"` força uma).
  - Numa forma, a chave com o prefixo (`s2_chidori`) vale para o golpe `chidori`.
  - O Chidori desenha o brilho na mão da tira que toca agora (`pontoTiraAtual`), carga e corrida incluídas.
  - O fio de aço sai da mão e acompanha a mão.
  - Projétil com `vz` que sai de uma mão mais alta desce proporcionalmente mais rápido e cai no mesmo ponto do chão (Shuriken no salto).
- **Iruka, Kunais em Sequência:** `maos.kunais_sequencia`; `inicio` 10 → 14 (recuperação 16 → 12, mesma duração), para os 3 disparos caírem nos quadros 2/4/6 do braço esticado.
- **Predição:** sem `fxAura` (mangekyo_aura) e sem o `corteTela` sharingan_giro. O escurecer e o `rastroLentos` ficam.
- **Ilusão de Pétalas:** 30/20/40 (1,5 s); `petalas.laco`: a folha repete por `quadros` (120) e some em fade (~2,3 s na tela).
- **Chidori Negro:**
  - Campo novo de golpe `preparo: { anim, quadros }`: toca `s2_chidori_carga` (54 quadros do relógio, ~0,7 s) e já sai correndo.
  - Corrida 400 → 200 (gatilho 60).
  - `estocadaDe` 5 → 1: a estocada toca os quadros 1–3 (braço esticado), em vez de pular para o 5.
- **Testes:** K8 da Sakura espera o q32; T9 do Selo 2 confere `preparo` e corrida 200. Resultados: sasuke 106, selo2 99, sakura 78, iruka 98, zaku 105, dosu 94, secretos 39, modos 23, limpeza 33, comandos 39, combos 9, rastros 29. Console limpo.
- **Pendentes da arte da Frente 1:** Fūma Shuriken dupla (Iruka), Kawarimi pelas costas e Chuva de Kunais (Sakura), Shishi Rendan completo.

## Iniciais, rodada 2: golpes novos com a arte da Frente 1 (2026-12-12)
- **Shishi Rendan completo** (Sasuke, especial), 10/62/20 = 92 quadros, para casar com a tira de 21 quadros. São 5 acertos com `temposAcerto` [10, 24, 37, 50, 70]:
  1. chute que lança;
  2. soco;
  3. chute;
  4. soco;
  5. calcanhar (esmaga, tremor e `fxChao` poeira).
  - Campo novo **`alturaGolpe: [[quadro, z], ...]`**: o z do dono segue a tabela (sem gravidade): sobe de 10 a 16, fica no ar a ~62–68 e cai de 62 a 70.
  - `carrega` leva o alvo comum colado no ar. Kage Buyō = `surge` no q16 (`lado: "costas"`, rastro azul): ele surge às costas do alvo e se vira.
  - Chefe: não é lançado nem carregado; leva os 5 acertos no chão (a altura de 62–68 fica dentro do `alturaMax` 85).
  - Dano 30×4 + 60.
- **Chidori:** `maos.chidori`/`chidori_correr` novos (mão baixa e atrás, com o agachamento do anime); `estocadaDe` 5 → 4 (a tira tem 5 quadros).
- **Iruka, Fūma Shuriken Dupla** (especial, troca a Determinação do Professor):
  - tira `fuma_lancamento`, 27/40/19;
  - rajada de 2 `fx:fuuma` (atravessam) nas posições 3 e 8 da tira, saindo da mão [28,72];
  - campo novo **`projetil.rajada.ultimo`**: campos do golpe só no último disparo (a 2ª Fūma dá 55 e derruba; a 1ª, 45).
- **Sakura, Kawarimi: Ataque pelas Costas** (sequencia_cima, troca o Chute Ascendente):
  - `preparo` `kawarimi_some` (24 quadros) → `surge` às costas (`fx:tronco` no lugar dela, `fx:fumaca` na chegada, rastro rosa);
  - a estocada da `kawarimi_golpe` acerta no q6 (55, derruba).
- **Sakura, Chuva de Kunais Explosivas** (sequencia_baixo_pulo, troca o Kai):
  - pula com `alturaGolpe` (até ~60);
  - 2 arremessos (posições 2 e 4 da `kunais_aereas`) de 2 `fx:kunai_explosiva` cada, descendo;
  - cada kunai explode no chão (`fx:explosao`, raio 30, dano 18), cobrindo de ~80 a ~110 px à frente.
- **Tabelas `maos`/`bocas`:** o índice agora é a **posição na sequência da tira** (`posTira()`), não o nº do quadro da folha. As tiras novas repetem quadros da folha (`fuma_lancamento` usa a folha kunais_sequencia).
  - Nas tiras antigas os dois índices coincidem; `fxTira` e `olhos` continuam pelo nº do quadro.
- **Testes:** I2 da Fūma (a superarmadura é testada ligando-a no golpe), K5 do Kawarimi, K9 da Chuva e S2 do Shishi completo foram reescritos.
- **Resultados:** iruka 99, sakura 74, sasuke 107, selo2 99, naruto 101, secretos 39, modos 23, limpeza 33, comandos 39, combos 9, rastros 29, zaku 105, dosu 94. Console limpo.

## Iniciais, rodada 3 (2026-12-12, nota `iniciais_rodada3_para_frente4.md`)

- **Sakura Kunais em leque:** `maos.kunais_leque` com a tabela da Frente 1 (o tiro do quadro 10 sai da mão estendida).
- **Ilusão de Pétalas:** desorientação de 4 s mais `amarrado` de 3,5 s: o alvo fica preso nas pétalas. As pétalas fazem laço por 240 quadros (4 s).
- **Naruto Rendan (`especial`), refeito:**
  - Os clones chutam o alvo para o alto (`lanca` 430 e derruba).
  - O Naruto sobe por `alturaGolpe` até z≈126, acima do alvo (z≈58).
  - Ele crava o alvo no chão com `esmaga` 650 e dano 110; no chão sai `cratera` e, no pouso, `onda_choque`.
  - Contra chefe: sem lançar, o final acerta no chão.
  - Anim provisória `giro_ar` até a Frente 1 entregar as tiras novas.
- **Sapo (`sequencia_cima_pulo`):** A/D viram o sapo (`comando('direita'|'esquerda')`, vindo do ControleJogador quando montado).
  - Parado ou pousado: vira para o lado apertado.
  - Agachado para saltar (`preparo`): refaz o destino do salto para o novo lado.
- **Predição Absoluta:**
  - Ao ligar: `corteTela` com `fx:predicao_olhos` (vermelho) e campo novo `entrada`. A `entrada` toca `fx:predicao_onda` (reserva `onda_choque`) e, em todo inimigo dentro da câmera, aplica paralisia de 2 s e dano 45.
  - Durante os 10 s, todo golpe físico vira contra, de qualquer lado. O Sasuke some num rastro vermelho e reaparece 26 px atrás do atacante, olhando para ele, e contra-ataca.
  - Campo novo `rastroDono`: os golpes do Sasuke deixam rastro vermelho.
- **Fúria da Kyūbi:**
  - O cenário escurece em vermelho (alpha 0,55).
  - Garras 26 → 34 por acerto, com `fxAcerto: kyubi_garras` (folha da Frente 1).
  - Braços 65 → 85.
  - Rasengan final 120 → 220, tremor 0,04, `cratera` ×1,5 e `corteTela` vermelho com `fx:kyubi_estouro`.
- **Controle Perfeito:**
  - Aura rosa: labaredas desenhadas em código na `cor`.
  - Dano físico ×1,3 (`danoFisico`).
  - Campo novo `chaoFisico`: todo golpe físico que acerta racha o chão (`rachadura` ×1,15 e tremor).
- **Gamabunta:** a altura não é fixa no código. Ela vem de `secretos.gamabunta.invocacao.altura` (242) e `alturaPose` (1,42) em data/golpes/naruto.json. O código só a reduz se a pose não couber abaixo do HUD.
- **Testes:** atualizados K8 (4 s + amarrado), S12 (contra pelas costas) e S5 (lança e crava). Todas as 13 baterias passam e o console está limpo.

## Iniciais, rodada 3: folhas da Frente 1 ligadas (2026-12-12)

- **Ryūka:** `fx:ryuka_sopro` entra por `fxTira` com o campo novo `boca: true`. A folha nasce no ponto `bocas.ryuka` do quadro atual, presa em `origemX/origemY` = (2/128, 18/112), e espelha com o lado. A linha de fogo no chão (`fx:ryuka`) continua.
- **Predição:** `fx:predicao_olhos` (corteTela) e `fx:predicao_onda` (entrada) já estavam referenciadas; agora aparecem.
- **Fúria da Kyūbi:**
  - `fx:kyubi_rugido` aparece atrás do Naruto no braço (escala 1,3) e no Rasengan final (escala 1,5).
  - `fx:kyubi_explosao_suprema` sai no acerto final, no chão do alvo, com escala 1,5 e flash branco.
  - Corrigido o encadeamento: as garras derrubavam e o braço e o Rasengan erravam o alvo caído. Agora garras e braço só atordoam, e as garras param o avanço no 1º acerto (campo novo `paraNoAcerto`).
  - A cadeia conecta de 30 a 110 px: dano total ~586 (com o ataque do Manto).
- **Controle Perfeito:** `fx` = `fx:controle_ativa` na ativação e `fxAura` = `fx:controle_aura_chao` em laço enquanto durar. Continuam o ×1,3 físico e a rachadura.
- **Gamabunta:** `alturaPose` 1,37, `altura` 320 e o campo novo `folgaHud` 40: a faca erguida pode passar 40 px por cima do HUD do topo. Ele foi de ~198 para 234 px no Campo de Treinamento. As tiras preparo/pulo/pouso já tocavam no salto.
- **Ilusão de Pétalas:** 45/30/60, desorientação 6 s, amarrado 5 s, pétalas 360 quadros (6 s). O teste K8 foi atualizado.
- **Testes:** as 13 baterias passam, e também lee_pedidos, kin e kakashi. Console limpo.

## Iniciais, rodada 3: Atualização 3 (2026-12-12)

- **Katon do Sasuke (`jutsu`):**
  - `projetil.visual` = {x 56, y 0, alcance 60, crescer {de 0,25, px 70}}: a bola nasce na boca (x37 y56) com escala 0,25 e cresce enquanto avança.
  - `fxTira` `fx:sopro_fogo` no quadro 3, em x33 y63, origemX 0,2.
  - O teste KK3 do Kakashi agora ignora `visual` dos dois lados.
- **Controle Perfeito:**
  - Pilar `fx:controle_ativa` com `fxEscala` 1,15 (campo novo das amplificações).
  - `corteTela` rosa (0xff9ed0, alpha 0,4, 0,5 s).
  - `entrada` (agora também nas amplificações): lentidão 0,3 por 0,6 s nos inimigos na tela, que faz as vezes de "câmera lenta". O motor não tem câmera lenta global.
  - `chaoFisico` escala 1,6 e tremor 0,012.
  - A aura em código (`auraControle`) virou halo rosa pulsando com 12 fagulhas de 3 px (antes eram 5 pontos de 2 px).
- Todas as 14 baterias (as 13 mais kakashi) passam e o console está limpo.

## Iniciais, rodada 3: Rendan com as tiras novas (2026-12-12)

- `especial` do Naruto: `anim` = `jutsu_curto` (ordem aos clones). Campo novo `animTroca` = [{quadro 4, `rendan_salto`}, {quadro 19, `rendan_queda`}].
- `alturaGolpe` = [[7,0],[20,120],[34,128],[38,40],[42,0]].
- O acerto no alvo lançado cai no quadro 3 da queda (calcanhar), com Naruto em z≈104 e o alvo em z≈56. Contra chefe, o acerto cai no pouso (quadro 4).
- Medido: a tira roda ~3 quadros de jogo atrás do previsto pelos `segurar`, por isso a queda começa no quadro 19 e não no 22.
- naruto, secretos, comandos, combos, limpeza e modos passam. Console limpo.

## Iniciais, rodada 3: Katon, ajuste fino (2026-12-12)

- `fxTira` `fx:sopro_fogo`: origemX passou de 0,2 para 0,02, no Sasuke e também no Hōsenka/Katon do Kakashi. A ponta da chama fica na borda esquerda da célula; com 0,2 sobrava fogo atrás da cabeça.
- Projétil do Sasuke: `visual.x` 70 e `crescer.px` 150. O rastro do cometa não cobre mais o corpo.
- O teste KK17 do Kakashi agora calcula a posição do sopro a partir do `origemX`.
- sasuke, selo2, kakashi e limpeza passam. Console limpo.

## Iniciais, rodada 4: Sasuke (2026-12-12)

- **Secreto `predicao` agora é "Katon: Gōkakyū Supremo"** (a chave e o comando continuam os mesmos). Virou `tipo: golpe`; o estado Sharingan de 10 s saiu.
  - Custo 50, recarga 90 s, proibido no Selo 2.
  - Abre com o corte `fx:predicao_olhos` e escurece.
  - Tira `katon` com `segura` {de 10, quadros 30}: o quadro 2 fica parado 0,5 s, com tremor leve.
  - Sopro `fx:sopro_fogo` na escala 1,6.
  - Projétil `fx:gokakyu_supremo`: escala 1,3, cresce de 0,2 em 120 px, velocidade 200, alcance 220, atravessa. Até 4 acertos de 40 por alvo, com 10 quadros entre eles; queimadura e tremor enquanto voa.
  - No fim do alcance, explosão `fx:gokakyu_supremo_explosao`: escala 1,2, apoiada no chão, raio 120, dano 150, queimadura 10. Vem com clarão branco, tela laranja e tremor 0,03.
  - O alcance ficou 220, e não os 420 sugeridos, porque com 420 a explosão caía fora da tela (a câmera centra o jogador).
- **Corrida do Sasuke:** caixa própria {x 16, largura 56}.
- **Campos novos no motor:**
  - golpe `segura` (congela a tira e o relógio do golpe);
  - fxTira `escala`;
  - projétil `tremor` e `intervaloAcertos`;
  - explode `fxEscala`, `fxAncora`, `tremor`, `status` e `corteTela` (um ou uma lista).
- Os testes S12/S13 do Sasuke foram reescritos. Todas as baterias passam e o console está limpo.

## Inimigos das primeiras fases: ajustes do usuário (2026-12-12)

Pedido da Frente 1 (lista "Ajustar" do usuário, notas `inimigos_fases1_para_frente4.md`). Código novo: `src/combat/TecnicasNevoa.js` (névoa na tela, silhuetas, espelhos).
- **Zabuza** (`data/golpes/zabuza.json`)
  - Mizu Bunshin: clone de água de verdade, com `cloneAgua.noAlvo` + `tinta` 0x6fb8ff + `alpha` .85. Nasce do outro lado do alvo, golpeia com `ataque3` e se desfaz com `fx:agua_dissolver`.
  - Daibakufu: `projetil.ancora: "base"`. A base da onda fica na linha dos pés e sai à frente (`saidaX` 64, `raio` 52).
  - Kirigakure: `nevoa` (alpha .55) usa a folha `fx:nevoa_densa` (640×88) em duas faixas paralaxe (chão ×2, meio ×1,5) sobre um véu claro. Os inimigos ficam semi-encobertos e o Zabuza fica por cima da névoa.
  - Assassinato Silencioso: o golpe tem névoa .85 + escurece. Três silhuetas pretas aparecem em volta do alvo travado; o Zabuza fica oculto até o quadro 44, teleporta às costas do alvo e corta em área (220, pausa 14, tremor .03, flash branco, `fx:corte_assassino`).
- **Haku** (`data/golpes/haku.json`)
  - Giro na Neve e Rastro de Gelo: gelo do chão em x 40.
  - Pontos Vitais e Rastro de Gelo: `fx:senbon_cravadas` / `fx:impacto_gelo` em todo acerto (`cadaAcerto`).
  - Tsubame: voo baixo (altura 40, vz 90, gravidade 260) com `mira`: as andorinhas se dividem entre os alvos à frente.
  - Chão Congelado: `armadilha.faixa` de 260×24 à frente, com a folha `fx:chao_congelado` nascendo na Haku. Cada inimigo é congelado uma vez; dura 8 s.
  - Sensatsu: `fx:sensatsu`, com reserva `fx:agulha_agua`.
  - Makyō: `makyo_cupula` → `makyo_laco` (segura até o quadro 72) → `makyo_quebra`, com flash, pausa e tremor. Seis espelhos com cópias da Haku que golpeiam uma por acerto, e senbon em cada acerto; a Haku fica oculta.
- **Mizuki** (`data/golpes/mizuki.json`)
  - Novo `aereo`.
  - Fūma em Arco com `mira`: cai no alvo mais perto até 280 px.
  - Makibishi: 3 por uso, espalhadas a cada 48 px (máx. 6).
  - Henge: encadeia `henge_facada`, que sai da fumaça, avança 90 px e crava com o dano dobrado pelo disfarce.
  - **Novo secreto "Fūma Shuriken Gigante"** (`{defesa}+{chakra}, {frente}, {frente}, {jutsu}`): salta e abre a Fūma (`fx:fuuma_gigante` na mão) e a lança atravessando com rastro (`fx:fuuma_rastro`). Ela volta como bumerangue e acerta de novo; ao pegá-la, o Mizuki fecha com `volta.pegar` (corte em área 120, `fx:corte_cruzado_fuuma`, flash, pausa, tremor).
- **Ninja renegado** (`data/golpes/ninja_renegado.json`): o jutsu ganhou `recuaPerto` (alvo a menos de 60 px: recua 36 px antes de arremessar) e a kunai é desenhada com `fx:kunai`.
- **Folhas finais da Frente 1 ligadas (mesmo dia):**
  - Névoa: 4 faixas empilhadas.
  - Chão Congelado: `faixa.origemX` .09 (ponta fixa nos pés da Haku), largura 335.
  - Makyō: espelhos no raio 112, a largura da cúpula.
  - Fūma: rastro a 150 px, que acompanha o sentido do voo, inclusive na volta.
  - Correção no bumerangue (`Projetil.voltar`): a volta vai até a mão. Antes sumia 40 px antes, e a pega da Fūma Gigante nunca saía.
  - Todas as baterias passaram (`movesets_hzm` 54/54) e o console está limpo.
- **2ª volta da Frente 1:**
  - Tsubame com `atravessa`: as andorinhas passam pelo 1º alvo e pegam o 2º. Com bonecos a +64 e +114 px, o dano ficou 88 e 44.
  - Corte cruzado da pega da Fūma: cai sobre o alvo mais perto da área, nunca a menos de `fxMin` (70) px do Mizuki; a área de dano agora fica 80 px à frente dele.
- Testes: `movesets_hzm.js` com 54/54. Ele cobre névoa, clone no alvo, faixa congelada, 3 makibishi, aéreo e Fūma gigante (ida, volta e pega). O C5 do `orochimaru_chefe` é intermitente (IA aleatória da serpente) e passa em outra rodada.

## Gōzu e Meizu: jutsus sozinhos e em dupla (2026-12-12)

Pedido da Frente 1, na nota `gozu_meizu_jutsus_dupla_para_frente4.md`. O código novo está em `src/combat/DuplaDemonio.js`.

**Ligações no motor**
- `Lutador.js`: o campo `poca` do golpe, e a limpeza da poça quando o golpe é interrompido ou o lutador é destruído.
- `IAInimigo.js`: o cérebro `ia.cerebro: "irmaos"` e a condição de repertório `semIrmao`.

**Dados (`data/golpes/irmao_demonio*.json`, iguais nos dois)**
- Chakra subiu de 40 para 100 e a regeneração para 3/s, para caber os golpes.

**Golpes sozinho** (só quando o irmão está caído ou a mais de 220 px; condição `semIrmao`)
- **J1 Emboscada da Poça** (`jutsu`, 20 de chakra, recarga 9 s):
  - afunda em 24 quadros, com `fx:agua_dissolver` nos pés e invencível;
  - a poça `fx:poca` desliza à vista em 48 quadros até os pés do alvo, parando 22 px antes para o salto ficar legível;
  - sai com `fx:poca_surgir` e encadeia `jutsu_salto`: `ataque2` descendente com pulinho, dano 30, derruba;
  - a poça some em 10 quadros.
- **J2 Garras Envenenadas** (`especial`, 15 de chakra, recarga 6 s): `ataque1` com `fx:garra_veneno` no ponto do acerto, dano 18 e veneno (1 stack).

**Golpes em dupla** (um coordenador por par; a cada 7 a 11 s, com os dois livres)
- Só o par de verdade da corrente (Gōzu com Meizu) faz golpe em dupla. Dois Gōzu na mesma onda não fazem.
- Custo: metade do chakra em cada irmão.
- **D1 Corrente Retalhadora** (30 de chakra, 10 s):
  - Gōzu passa pelo alvo por cima (y−24) até o outro lado; Meizu fica do lado de cá, por baixo (y+24);
  - a corrente do `Corrente.js` cruza a cintura do alvo e o segura (amarrado 0,9 s e posição presa);
  - cada um puxa para o seu lado: 3 acertos de 12 com `fx:corrente_lascas`; o último derruba;
  - alvo no ar ou com Kawarimi escapa sem dano.
- **D2 Varredura da Corrente** (25 de chakra, 12 s):
  - os dois se abrem em profundidade, com `fx:poeira` nos pés, e correm 220 px juntos;
  - quem estiver entre eles leva 1 acerto de 28, derruba, com `fx:corrente_lascas`.
  - **Diferença da nota:** a abertura é de no máximo 66 px, e não até as bordas do chão. O `Corrente.js` (da Frente 2) só liga a corrente até 70 px de profundidade.
- **D3 Dança dos Irmãos Demônio** (60 de chakra, 20 s; só com a vida da dupla abaixo de 60%):
  - os dois afundam, e duas `fx:poca` aparecem a ±70 px do alvo;
  - saltam juntos (`fx:poca_surgir` ×2);
  - `fx:corrente_redemoinho` em laço no alvo, enquanto os dois dão 2 voltas: 6 acertos de 8, alvo seguro no meio;
  - fecham com os dois descendo em `ataque2`, um de cada lado: `fx:garra_cruzada`, dano 40, veneno 2 stacks, derruba longe, tremor.
- Cancelamento: se um irmão é atingido, morre ou o alvo some, o golpe acaba sem deixar nada (poças, recorte do corpo, roteiro).

**Folhas**
- As 6 folhas novas chegaram da Frente 1 no mesmo dia e foram conferidas em fotos no jogo.
- O redemoinho fica na cintura, 44 px acima do pé, como diz a tabela.
- Sem a folha, a poça vira uma elipse escura feita em código.

**Testes**
- Bateria nova `tools/testes/irmaos_demonio.js` (`testarIrmaos`): 47/47.
- Também passaram: duplas 24, limpeza 33, chefes 33, movesets_hzm 54, status 55, equipe_som 84, modos 23, comandos 39, secretos 39, combos_unicos 9.
- Na onda real do chefe da Estrada das Ondas (entrada pela poça), em 60 s saíram 4 Correntes Retalhadoras e 2 Varreduras.
- Console limpo.

## Gōzu e Meizu jogáveis, `irmaos_nevoa` (2026-12-12)
Pedido da Frente 1 na nota gozu_meizu_jogavel_para_frente4.md. O jogador é o Gōzu e o Meizu é o Parceiro (Dupla.js); vida 1100 e chakra 120 divididos.

**Arquivos**
- data/golpes/irmaos_nevoa.json (novo, listado no index).
- src/combat/DuplaDemonio.js:
  - dupla do jogador: `prepararDuplaJogador`, `iniciarDuplaJogador`, `atualizarDuplaJogador`, `golpeDoParceiro`;
  - roteiro novo `RetalhamentoIrmaos`.
- Lutador.js: três ganchos (usarGolpe antes do custo, usarGolpe no fim, atualizar).

**Campos novos de golpe**
- `duplaDemonio: 'd1'|'d2'|'d3'|'retalhamento'` (+ `alcance`, `mult`): os dois fazem o roteiro da dupla com o alvo mais perto.
  - Sem o Meizu livre ou sem alvo ao alcance, o golpe não sai e nada é cobrado.
  - O secreto chama o Meizu de onde estiver.
- `parceiro: { ...golpe }`: o Meizu entra no mesmo tique com esse golpe, avançando até a frente do líder.

**Moveset**
- J, J, J:
  - Estocada (só o Gōzu);
  - Garra do Meizu (os dois);
  - Garras Gêmeas: o Meizu abre e o Gōzu derruba.
- Corrida e Aéreo.
- Jutsu: Emboscada da Poça (dano 60).
- Especial: Garras Envenenadas (os dois, veneno).
- Golpes em dupla, dano × 2,2:
  - Defesa, Frente, Ataque = D1 Corrente Retalhadora (30);
  - Defesa, Baixo, Ataque = D2 Varredura (25);
  - Defesa, Cima, Ataque = D3 Dança (60, sem a regra dos 60% de vida do inimigo).

**Secreto Retalhamento dos Irmãos Demônio**
- Comando `{defesa}+{chakra}, {baixo}, {cima}, {jutsu}`; custo 60, recarga 90 s.
- Duração: 204 quadros (~3,4 s), os dois invencíveis.
- Sequência:
  - afundam com névoa 0,4 e escuro 0,45;
  - as poças correm para a borda de trás;
  - 3 travessias em faixas de 64 px alternadas (o Corrente.js liga até 70 px), puxando quem a corrente toca para o centro;
  - nas travessias os dois correm 44 px afastados em x (`RET.defasagem`), com a corrente na diagonal. Pedido do usuário depois da 1ª gravação: com o mesmo x, um parecia carregar o outro;
  - fx:corrente_tornado com os dois em órbita (4 acertos);
  - fecho com fx:retalho_demonio: 80 × 1,6, derruba e veneno ×2 em todos os presos e em quem estiver a até 150 px do centro.
- Névoa:
  - a 0,7 escondia tudo, por isso ficou em 0,4;
  - o Meizu, os presos, as poças e o tornado ficam por cima da névoa.
- Os golpes em dupla dos inimigos agora correm em pé com a tira `correr`.
- Corrida da dupla (Dupla.js `Parceiro.atualizar`): com o líder em `correr` ou `frear`, o parceiro corre junto desde o 1º quadro e, se ficou atrasado, ganha 35% de velocidade. Medido: distância de 47 a 53 px durante a corrida, 39 px depois do freio. Antes ele andava até passar de 90 px e terminava a 134 px. Pedido do usuário: "eles se movimentam juntos".
- Bateria: tools/testes/irmaos_nevoa.js (`testarIrmaosNevoa`), 34 verificações.

## Leque de shuriken do atirador_shuriken mais fechado (2026-12-12)
Pedido do usuário no artefato da Floresta, vindo pela Frente 1: das 3 shurikens só 1 acertava.

**Arquivo:** data/golpes/atirador_shuriken.json (novo, listado no index). Antes ele usava só os valores do JSON de arte.

**Mudanças no jutsu**
- espalhamento: 22° → 8°.
- profundidade: 12 → 16. A 250 px as laterais desviam ~9 px.
- `eventoProprio`: cada shuriken conta seu acerto.
- dano: 16 → 9 por shuriken. Com as 3 dá 27; com 2 fica perto do antigo.

**Medido:** o alvo à frente leva as 3 a 150, 200 e 250 px. As shurikens não atravessam: um 2º boneco atrás do 1º não é atingido.

**Depois, pedido do usuário ("pode atravessar e acertar os dois"):** `atravessa: true`. Com dois bonecos na mesma linha, a 200 e a 260 px, cada um leva as 3 shurikens (27 por alvo, o mesmo que contra um alvo só). Não mexi no dano: cada alvo leva no máximo 27. Verificação 5.8 em jutsus_comuns.js.

**Testes:** ia_floresta 61/61; limpeza e status passaram.

## Jutsus de verdade dos ninjas comuns da Floresta (2026-12-12)
A lista veio da Frente 1, com o "sim, aprovo" do usuário. Cada um mantém a arma como o outro golpe. Usa só efeitos que já existiam e o corpo usa a tira `jutsu` de cada um.

**Pontos de saída**
- bocas e maos foram medidos na tira `jutsu` e gravados em data/golpes/<id>.json.
- O `inicio` de cada golpe foi alinhado ao quadro em que o rosto ou a mão está para a frente.

**Os 5 jutsus**
- **chuva_artilheiro, jutsu "Bala d'água":**
  - bola de água da boca (quadro 3, x 17 / z 81), dano 22, empurrão 34;
  - no acerto toca fx:agulha_agua (escala 1, como no Haku);
  - o fx:peixe não serve, porque é o peixe do cenário.
- **grama_armadilheiro, jutsu "Lanças de terra":**
  - aviso de 26 quadros num círculo no chão sob o alvo (`naAlvo`);
  - fx:terra no ponto gravado; dano 26 e derruba aos 30 quadros;
  - quem sai do círculo escapa.
- **grama_elite, jutsu "Lâmina de vento":** fx:lamina_vento da mão (quadro 2, x 44 / z 81), descendo devagar (vz −60), atravessa, dano 24.
- **kunoichi_renegada, jutsu "Flores de fogo":**
  - 3 bolas fx:hosenka da boca (quadro 2, x 45 / z 72), espalhamento 10°, queimadura;
  - a 150 e a 250 px as 3 acertam;
  - usei fx:hosenka, porque fx:hosenka_bola tem uma shuriken dentro (é a versão do Itachi);
  - o Corte em disparada saiu.
- **atirador_shuriken, especial "Shuriken das Sombras":**
  - 1 shuriken da mão (quadro 3, x 48) que, a 110 px, vira 5 em leque de 60°;
  - na divisão toca fx:clone_estouro a partir do quadro 1, porque o quadro 0 é a silhueta branca de um clone;
  - as 5 dividem o disparo: 1 acerto por alvo, dano 18;
  - a IA usa o golpe a 150–320 px;
  - o Leque segue no jutsu, agora também saindo da mão.

**Folhas novas da Frente 1 (2026-12-12, pedido do usuário para ficarem mais visíveis):**
- **Bala d'água:** o projétil usa `sprite: fx:bala_agua` (40×28, em laço, espelha com quem olha), raio 13. O impacto continua sendo fx:agulha_agua.
- **Lanças de terra:**
  - fx:lancas_terra (âncora base) no lugar do fx:terra, preso ao chão no ponto gravado, ainda a partir do quadro 20;
  - medido: no acerto (quadro 30) a folha está no quadro 3 (lanças no alto);
  - `fxAcerto: "impacto"`: o impacto forte cobria as lanças.

**Motor novo:** `projetil.divide` (Projetil.js `dividirProjetil`).

**Testes:** tools/testes/jutsus_comuns.js (`testarJutsusComuns`), 23 verificações. ia_floresta 61/61.

## Tiras de golpe da fauna da Floresta (2026-12-12, apontado pela Frente 2)
**ataque2 com tira própria:** sanguessuga, serpente_gigante, serpente_colossal, aranha_gigante e tigre_selvagem. O `golpes.ataque2.anim` vinha da ficha como "ataque1"; agora é "ataque2".
- O `inicio` foi ajustado ao quadro da mordida ou golpe em cada tira: sanguessuga 10, serpente 15, colossal 19, aranha 23, tigre 23.
- A IA não chegava no ataque2 porque o `ataque1` não tinha `proximo`. Com `ataque1.proximo = "ataque2"`, o combo de 2 golpes da IA sai ataque1 → ataque2.

**`animAtraso` retirado** (pancada e varredura do colossal, bote do tigre e da serpente gigante). Vinha de quando os golpes usavam o ataque1 provisório. As tiras novas já têm a preparação desenhada (com quadros repetidos de espera), e o atraso empurrava a batida para depois do acerto e cortava a tira.
Medido sem o atraso, no quadro do acerto:
- pancada: tira no quadro 6 (a cabeça bate no chão);
- varredura: quadro 10 (a cauda passa rente ao chão);
- botes: tigre no início do salto, serpente na estocada.

**Testes:** tools/testes/fauna_tiras.js (`testarFaunaTiras`) 14/14; ia_floresta 61/61.

## Revisão do usuário nos jutsus comuns da Floresta (2026-12-12, via Frente 1)
- **Leque de shuriken (atirador):** "as 3 estão acertando juntas o mesmo alvo".
  - Leque aberto: 36°, 18° entre as shurikens. Profundidade 10. As shurikens continuam atravessando.
  - A partir de ~60 px, só a do meio pega um alvo na linha; um alvo a 30 px fora da linha leva a de lado.
- **Flores de fogo (kunoichi):** "as 3 estão saindo juntas".
  - Agora é uma rajada: 3 bolas, uma a cada 7 quadros (quadros 13, 20 e 27, nos quadros 2–4 da tira), nas direções 0°, −20° e +20°. Profundidade 12.
  - Na linha, a 150 px, só a do meio acerta; a 28 px fora da linha, uma de lado acerta.
  - Motor novo: `projetil.rajada.angulos` (Lutador.js `dispararProjetil`).
- **Chuva de senbon (artilheiro):**
  - A área já pegava todos dentro do círculo; o boneco que não levou estava fora dos 90 px.
  - Círculo ampliado para 130 px de largura e profundidade 55.
  - O efeito próprio da Frente 1 entra depois (a chave virá dela).
- **Etiqueta explosiva:** usa a folha fx:etiqueta_explosiva (Frente 1) em `armadilha.sprite`, com `armadilha.laco: true`, campo novo em Tecnicas.js: a folha repete enquanto a etiqueta está no chão.
- **Chuva de senbon com folha própria:**
  - `chuvaSenbonFx: "fx:chuva_senbon"` (TecnicasFloresta.js) no lugar das agulhas em código, com a base no centro do círculo.
  - Círculo de 140 × 50, como o desenho.
  - Os 3 acertos (q40, 48, 56) caem nos quadros 0, 2 e 3 da folha; o 2º cai no pico.
  - Todos dentro do círculo levam os acertos.
- **Testes:** jutsus_comuns 29/29, fauna_tiras 14/14, ia_floresta 61/61, sakura 74/74 (armadilha).

## Golpes de guarda-chuva do Ninja da Chuva e do elite da Grama (2026-12-12, pedido do usuário via Frente 1)

Referência: Shigure, genin da Chuva no exame Chūnin. Os quatro golpes usam a fx:guarda_chuva_giro e as tiras atuais, até chegarem as poses da Frente 2.
- **Guarda-chuva giratório** (chuva_artilheiro, jutsu; substituiu a Bala d'água):
  - sai da mão: o campo novo `maos.jutsu` dá o ponto da mão em cada quadro da tira;
  - atravessa, vai 220 px e volta para a mão (`projetil.volta`, a mesma do Mizuki);
  - acerta 2 vezes na ida e 2 na volta (`acertosPorAlvo` 2, `intervaloAcertos` 8); dano 8 por acerto, cerca de 20 no total.
- **Chuva de senbon** (chuva_artilheiro, especial): a fxGolpe joga o guarda-chuva da mão para o alto (`voa` 16 quadros). Ele fica girando 70 px acima do círculo até o fim da chuva; embaixo cai a fx:chuva_senbon.
- **Rodopio do guarda-chuva** (grama_elite, jutsu; substituiu a Lâmina de vento):
  - o guarda-chuva gira preso à mão (`naMao` + `segue`) durante a preparação;
  - `inicio` passou de 12 para 16;
  - depois sai a fx:lamina_vento, que atravessa, como antes.
- **Investida do guarda-chuva** (grama_elite, especial; substituiu a Investida de kunai):
  - o guarda-chuva vai aberto à frente do corpo;
  - o campo novo `escudo` (TecnicasFloresta.escudoFrente, chamado pelo Lutador.js enquanto o golpe dura) apaga, com uma faísca, os projéteis inimigos que chegam de frente na zona, do quadro 1 até o fim do ativo;
  - continua acertando 2 vezes, como antes.
- **Poses próprias** (Frente 2, mesmo dia), que substituíram as tiras provisórias:
  - **Guarda-chuva giratório:** tira `lancar_frente`. Solta no quadro 3 da tira, que é o quadro 20 do golpe (a tira segura os quadros 2 e 3), com a mão 67 à frente e 76 acima. Pontos em `maos.lancar_frente`.
  - **Chuva de senbon:** tira `lancar_cima`. O guarda-chuva fechado está desenhado na tira.
    - No quadro 5 da tira (quadro 29 do golpe), a fx aberta nasce no topo, 48 à frente e 114 acima, e voa 10 quadros até 70 px acima do círculo.
    - Campo novo `fxGolpe.voaDe: [x, altura]` diz de onde o `voa` parte.
  - **Elite:** tira `guarda_chuva`, em laço, no jutsu e no especial.
    - O punho fica parado em 58 à frente e 73 acima (`maos.guarda_chuva`); a fx gira 18 px à frente dele.
    - O escudo cobre até 90 px à frente.
    - A lâmina sai do punho.
- **Testes:** jutsus_comuns 32/32, com o 3.5: sem escudo a rajada da kunoichi acerta o elite; com escudo, 0 de dano. ia_floresta 61/61.

## Lanças de terra com a mão no chão (2026-12-12, pedido do usuário via Frente 1)

- Não existe tira "plantar" própria: o nome cai na tira de jutsu, que já tem a mão no chão nos quadros 2 a 5. O problema era o tempo: a tira acabava em cerca de 35 quadros e ele levantava com o braço esticado antes das lanças subirem.
- Campo novo `seguraTira: { quadro, de, ate }` (Lutador.atualizarGolpe): segura a tira num quadro enquanto o relógio do golpe segue. Diferente do `segura`, que para o relógio também.
- As Lanças de terra seguram o quadro 4 (mão no chão) dos quadros 11 a 36 do golpe. Aviso, lanças e acerto ficam no tempo de antes.
- Testes: jutsus_comuns 32/32 (2.6 confere a tira em q20, q30 e q35, e que ele levanta depois); ia_floresta 61/61.

## Inimigos comuns da Névoa (2026-12-12, pedido da Frente 1)

> **Cancelados no mesmo dia (pedido do usuário, via Frente 1):** caçador, kunoichi e arpoador da Névoa saíram do jogo. Depois que a Frente 2 os tirou
> das ondas do `lago_nevoa`, os golpes foram para `data/golpes/_antigo/` e os ids saíram de `data/golpes/index.json` e `data/inimigos.json`.
> Fica só o **ninja da Névoa** (Onda d'água, Sumir na névoa); `tools/testes/comuns_nevoa.js` agora cobre só ele (9/9). As mecânicas genéricas
> (gêiser, arpão, senbon com folha, `escudo.todos`) continuam no código e no CONTRATOS, prontas para outro inimigo.

Desenho na nota `inimigos_nevoa_desenho.md`. Dados em `data/golpes/<id>.json`; mecânicas novas no fim de `src/combat/TecnicasNevoa.js`.

| Inimigo | Jutsu | Especial | IA |
|---|---|---|---|
| `ninja_nevoa` | **Onda d'água**: jato curto em cone que sai da boca (92 px), empurra e molha (`fx:jato_agua`) | **Sumir na névoa**: some (`fx:nevoa_sumir`), reaparece às costas do alvo e corta com a espada curta | repertório: especial de 70 a 240 px |
| `cacador_nevoa` (novo) | **Chicote d'água** da mão, arco de 130 px, 2 acertos; só o 2º puxa (`fx:chicote_agua`) | **Leque de senbon**: salto curto para trás e 5 senbon em leque que atordoam (`fx:senbon_voo`) | fica a ~115 px (`distanciaTiro`), foge quando colado |
| `kunoichi_nevoa` (nova) | **Bolha d'água** da boca, em arco, estoura em área no chão a ~195 px (`fx:bolha_agua_grande` + `fx:bolha_estouro`) | **Parede d'água**: gira em volta dela, apaga projéteis dos dois lados e dá 3 acertos leves em quem está colado (`fx:parede_agua`) | fica atrás (~190 px) e usa a parede quando encostam |
| `arpoador_nevoa` (novo, pesado) | **Arpão**: atira a ponta (`fx:arpao`), a corrente é desenhada em código; fisga e PUXA até a frente dele | **Gêiser**: palma no chão, 3 colunas em linha (50/105/160 px), uma a cada 12 quadros, com aviso no chão, lançam para o alto (`fx:geiser_agua`, âncora na base) | arpão de 110 a 230 px, gêiser de 40 a 190 px |

- **Provisórios:** `data/characters/cacador_nevoa.json`, `kunoichi_nevoa.json` e `arpoador_nevoa.json` são cópias do `ninja_nevoa` (mesmas tiras), criadas pela Frente 4 só para ligar os golpes. Também estão em `data/inimigos.json` e em `data/golpes/index.json`. A Frente 2 pode sobrescrever quando a arte chegar. (2026-12-12: a Frente 2 já pôs os três nas 7 ondas do `lago_nevoa`. A arte própria e as tiras de golpe deles NÃO estão sendo feitas, porque o chat de cenários ficou só com mapas; precisa de uma sessão à parte para inimigos.)
- **Tiras que os golpes pedem** (enquanto não existem, caem em `jutsu` ou `ataque2` pelo `FALLBACK_ANIM`): `sopro_agua`, `sumir_nevoa`, `chicote_agua`, `leque_senbon`, `bolha_agua`, `parede_agua`, `arpao`, `geiser`.
- **Sem a folha de efeito:** senbon, bolha, ponta do arpão e coluna do gêiser são desenhados em código. Jato, chicote, parede e névoa só aparecem quando a Frente 1 importar as folhas (posições provisórias no `fxGolpe` de cada golpe).
- **Efeitos da Frente 1 ligados (2026-12-12, nota `nevoa_efeitos_para_frente4.md`):**
  - Jato: sai da boca (14 px à frente, 73 px de altura na tira de jutsu do ninja_nevoa), `origemX` 0,0125.
  - Chicote: sai da mão (28 px, 68 px), `origemX` 0,011.
  - Os dois tocam uma vez e acompanham o corpo. O golpe foi atrasado para bater com a folha: o jato acerta do quadro 20 ao 32 (caixa de 100 px); o chicote acerta nos quadros 20 e 29, e o 2º (que puxa) cai no quadro 4 da folha, o estalo (caixa de 150 px).
  - Parede: segura os quadros 3 e 4 em laço até o quadro 48.
  - Névoa: âncora base, no chão onde ele some.
  - Senbon com folha aponta para onde voa (mudança no `Projetil`).
  - A corrente do arpão acaba no anel da ponta (`projetil.anel`, padrão 20 px atrás do centro).
  - A bolha sai na altura da boca (72 px).
- O custo de chakra dos especiais é 0, como nos outros comuns: com custo, a IA quase nunca soltava o especial.
- Mudanças de motor: `geiser` (entidade nova), `projetil.forma "arpao"`, `escudo.todos`, `parcial[i].puxar`. Detalhes em `docs/CONTRATOS.md`.
- O teste `ia_floresta` C11 usava o `ninja_nevoa` como exemplo de inimigo sem repertório. Ele ganhou repertório, então o teste passou a usar o `ninja_renegado`.
- **Testes:** `tools/testes/comuns_nevoa.js` → `testarComunsNevoa()` dá **29/29**. `jutsus_comuns` 32/32 e `ia_floresta` 61/61. Em 40 s de IA contra o Naruto parado, os 4 usam os dois golpes (a parede sai quando a encurralam). Console limpo.

## Secretos supremos do Kakashi e do Gaara (2026-12-12, pedido da Frente 1)

Desenho na nota `secretos_kakashi_gaara_desenho.md`. Código em `src/combat/TecnicasSupremos.js` (ligado no Lutador nos mesmos 3 pontos da Névoa);
dados em `secretos` de `data/golpes/kakashi.json` e `data/golpes/gaara.json`. Todos começam com Defesa+Chakra (D+C). Sem as folhas `fx:` novas,
cada um tem desenho provisório em código (portal roxo, raio, coluna e onda d'água, mar e muralha de areia, Shukaku de areia e bala).
Chefe nunca morre de um destes golpes: fica com 1 de vida.

| Secreto | Comando | Custo / recarga | Corpo (tira) | O que faz |
|---|---|---|---|---|
| Kakashi A — **Kamui Raikiri** | D+C, frente, frente, Jutsu (requer e encerra o Mangekyō) | 45 / 90 s | `raikiri_carga` 20 q (superarmadura, brilho do Raikiri) → `raikiri` 52 q ativo | 4 cortes, um a cada 12 q, repartidos entre os inimigos a ≤ 320 px (mais perto primeiro): portal ao lado do alvo, lâmina sai 5 q depois. 35 + atordoa 0,5 s; o último 60, derruba e lança. Some projétil perto do alvo |
| Kakashi B — **Suiton: Daibakufu** | D+C, baixo, frente, Jutsu | 45 / 90 s | `suiryudan` (24 q de preparo + 40 ativo) | Coluna sobe atrás dele; 16 q depois a onda nasce na frente dele e corre a 380 px/s até a borda da tela. Arrasta quem pega até 260 px (chefe 80), 3 acertos de 20 (8 q entre eles; o último derruba), molhado 5 s, apaga fogo e projéteis. Ele não é atingido |
| Gaara A — **Sabaku Taisō** | D+C, frente, baixo, Jutsu | 50 / 90 s | `ryusa_bakuryu` (10 + 112 q, superarmadura) | Areia cobre o chão visível por 30 q; quem está no chão leva 10 e fica amarrado 1,5 s (chefe 0,6 s); aos 120 q a muralha desaba em toda a tela: 70, derruba e lança (pega também quem pulou) |
| Gaara B — **Shukaku de areia** | D+C, trás, baixo, Jutsu | 60 / 120 s | `defesa_absoluta` (20 + 60 q, superarmadura) | Shukaku surge 46 px atrás dele; aos 34 q a bala sai da frente dele a 300 px/s pela faixa (y ± 40) até a borda. 5 acertos de 16 (8 q entre eles; o último derruba e lança) e leva o alvo junto; estoura em areia (`fx:areia_estouro`) na borda |

- **Tempo do Gaara A:** o desenho dizia corpo ≈ 60 q, mas a linha do tempo (0,5 s de aviso + 1,5 s preso) dá ~2 s; o corpo fica no golpe até a onda (superarmadura).
- **Comandos sem colisão:** Kakashi já tinha Mangekyō (`baixo`), Sharingan (D+C só) e Kamui (`trás, frente, jutsu`); o Daibakufu divide o prefixo `baixo`
  com o Mangekyō e é resolvido pela janela do comando (como os outros). O Gaara não tinha nenhum comando D+C.
- **Folhas da Frente 1 ligadas (2026-12-12):** `fx:kamui_portal` (centro, ~46 px acima do pé); `fx:raikiri_lamina` (origem na ponta de trás, (0, 0.5),
  no centro do portal; o corte vale 7 q depois, no pico q2 da folha); `fx:daibakufu_subida` (atrás do Kakashi); `fx:daibakufu_onda` (laço, movida pelo código;
  fica atrás do Kakashi enquanto a cauda passa por ele, depois na frente de todos); `fx:areia_mar` (320×64, ladrilhada em x e em linhas a cada ~27 px, sobre
  um fundo de areia em código que tapa a grama entre as ondas); `fx:areia_tsunami` (uma a cada 160 px, começa 20 q antes para o q4 cair no acerto);
  `fx:shukaku_areia` (folha única de 8 q: o código comanda o quadro — q0–3 surge, q4–5 enche, q6–7 em laço enquanto sopra, q3→q0 afunda; a bala sai da boca,
  73 px à frente do Shukaku, no quadro 46). Gaara B: corpo no golpe por 78 q. Com o Gaara perto da borda da câmera, o Shukaku é empurrado para dentro da tela (nunca nasce cortado); a bala sai da boca dele. Sem folha de espuma (`fx:daibakufu_espuma`): fica sem.
- Teste: `tools/testes/secretos_supremos.js` (`testarSupremos()`; `testarSupremos(fase, 'kakashi')` para só no Kakashi, para fotos) — **21/21**.

## Ajustes da revisão do usuário nos secretos (2026-12-12)

- **Todo secreto escurece o cenário** (regra do usuário): em `Modos.ativar`, um modo com `secreto: true` e sem `escurece` usa o padrão `ESCURECE_SECRETO`
  `{ alpha: 0.45, atras: true }` — véu logo acima do chão (PROF.CHAO + 40), atrás dos lutadores e dos efeitos. Um `escurece` próprio sobrescreve
  (Fúria da Kyūbi, Predição, Eclipse, Retalhamento continuam com o deles); `escurece: false` desliga. Passaram a escurecer: os 4 novos, Kamui,
  os 3 do Itachi, Zaku, Dosu, Haku, Zabuza, Mizuki, Kin, Lee (o estado inteiro) e o Edo Tensei. O mar de areia do Sabaku Taisō subiu para PROF.CHAO + 44/45 (acima do véu).
- **Daibakufu sai da posição do Kakashi:** a coluna sobe à frente das mãos dele (centro a `coluna` 100 px); a onda nasce com a borda de trás a `costas` 10 px
  à frente dele e corre só para a frente — ele nunca fica coberto.
- **Bala do Shukaku sai da boca:** nasce na boca (73 px à frente do Shukaku já empurrado para dentro da tela, `alturaBoca` 90 px acima do chão) e desce até
  `alturaBala` 50 (peito do alvo) nos primeiros `descida` 60 px de voo.
- Correção: `Projetil.orientarFolha` ignora senbon sem folha (retângulo da Kin/Haku), que quebrava o secreto da Kin depois do leque de senbon da Névoa.
- Baterias: supremos 21/21, Naruto secretos 39/39, Dosu 94/94, Zaku 105/105, Kin 102/102, Itachi pedidos 50/50, Lee pedidos 50/50,
  Orochimaru 118/118, irmãos da Névoa 34/34, Névoa 9/9, jutsus comuns 32/32. Console limpo.

## Edo Tensei com a arte da Frente 1 (2026-12-12)

- `FigurasEdo` (src/combat/TecnicasOrochimaru.js) trocou as silhuetas pela arte (com fallback para o desenho antigo se faltar folha):
  - **caixões** (`fx:edo_caixao`) nascem 52/104 px atrás do Orochimaru, dentro da tela, e abrem quadro a quadro (10 fps); o Hokage
    (`hashirama:parado` / `tobirama:parado`) surge na frente do caixão no quadro 4;
  - no aviso de cada ataque o Hokage vira para o alvo e toca o `jutsu`. O **toque no chão do Hashirama (quadro 4)** solta `fx:mokuton_raizes`
    no alvo (pico no tique do dano); o **empurrão do Tobirama (quadro 5)** solta `fx:tobirama_onda` da palma dele, folha após folha (104 px,
    a cada 4 q), só para a frente até passar da área de 360;
  - telégrafo: Hashirama 30 q, Tobirama 36 q (para o gesto + pico baterem com o dano);
  - no fim, `fx:edo_desfazer` sobre cada corpo (o corpo some 12 q depois) e o caixão afunda (folha de trás para frente), tudo antes dos 10 s.
- O Edo Tensei escurece o cenário pelo padrão de secreto. Orochimaru 118/118, supremos 21/21, Naruto 39/39; console limpo.

## Edo Tensei livre e Daibakufu na linha dos pés (2026-12-12, 2ª revisão do usuário)

- **Daibakufu:** a base da coluna e da onda (e a espuma) ficam no `y` dos pés do Kakashi (`yb = L.y + 2`); antes ficavam no fundo da faixa do chão.
- **Edo Tensei livre** (`invocacao.livre`, padrões em `LIVRE` de TecnicasOrochimaru.js): 60 s, custo 60, recarga 120 s (antes 10 s / 45 / 90).
  - Os caixões abrem, os Hokages surgem, e depois de 1 s os caixões afundam.
  - Cada Hokage é um aliado autônomo, **invulnerável e fora das listas de alvo** (os inimigos não o enxergam). Vai até o inimigo vivo mais próximo
    **na tela** (o Tobirama prefere um alvo diferente do do Hashirama); sem inimigo na tela, volta para perto do Orochimaru.
  - **Golpe de perto:** 12 de dano, a cada 46 q, contato no quadro 1 do `ataque1` (soco do Hashirama, chute do Tobirama). Sem a tira, usa o `jutsu`.
  - **Hashirama:** raízes no alvo a cada 6 s (a 1ª aos 2 s): aviso no chão, 30 de dano + amarrado no pico da folha.
  - **Tobirama:** onda pela frente a cada 6 s (a 1ª aos 3,5 s), quando o alvo está a ≤ 300 px e na mesma faixa (±30). Nasce da palma, 32 de dano
    + molhado + derruba; cada alvo é pego quando a onda chega nele.
  - **Fim:** 1,5 s antes do fim, o caixão volta onde o Hokage está e abre; o corpo vira cinza e o caixão afunda.
  - Sem `andar`, o Hokage desliza com o `parado`.
  - Medido: um alvo sempre na tela leva ~1 700 de dano em 60 s (o dono parado).
- Baterias: Orochimaru 117/117 (O11 reescrito para o modo livre), supremos 21/21. Console limpo.

## Shino jogável: golpes e técnicas de insetos (2026-12-13, pedido da Frente 1)
Plano: docs/neji_shino_kankuro_jogaveis.md §2 e DESIGN §4.13. Arte: nota `shino_arte_para_frente4.md` (28 tiras, contatos e mãos).
- `data/golpes/shino.json` (entrou em `data/golpes/index.json`). Tempos tirados das tiras: `inicio` = início do quadro de contato; `inicio + ativo + recuperacao` = duração da tira, com o `segurar` incluído.
- Combo do J tem 3 golpes:
  - soco seco;
  - cotovelada;
  - enxame da manga, que empurra, drena 4 e usa `fx:enxame` pequeno na mão.
- Outros golpes de corpo:
  - correndo + J: investida;
  - J no ar: golpe que derruba.
- **Técnicas** (`src/combat/TecnicasShino.js`): cada uma é uma entidade na lista `projeteis` e dispara no tique `inicio`. Sem a folha `fx:*`, os insetos são desenhados em código (pontinhos escuros).
  - **L, Enxame Kikaichū** (`enxameShino`):
    - sai da mão, persegue o inimigo mais próximo (busca até 380 px) e gruda nele;
    - grudado, tira vida e chakra a cada 20 q durante 150 q, sem travar o alvo (dano contínuo, como o veneno);
    - mostra `fx:drena_chakra` no peito do alvo.
  - **U, Explosão de Insetos** (`explosaoInsetos`): 3 acertos em volta do corpo, nos dois lados; o último derruba. Invencível até o quadro 20.
  - **FJ, Combo Aburame:** 4 acertos nos quadros 1, 4, 7 e 10 da tira; o último derruba.
  - **CJ, Coluna de Insetos** (`colunaInsetos`): marca o chão sob o inimigo à frente (até 240 px) e, 10 q depois, sobe e lança.
  - **BJ, Armadilha** (`armadilhaInsetos`):
    - mancha no chão 60 px à frente, por 10 s;
    - quem pisa fica com lentidão 0,5 e perde vida e chakra a cada 30 q;
    - só uma armadilha por vez.
  - **FK, Mushi Bunshin** (`mushiBunshin`):
    - clone escuro (tiras do próprio Shino, tinta escura) que dura 8 s;
    - é **isca**: a IA dos inimigos comuns mira nele, e o golpe que o acerta é consumido;
    - ao levar o golpe vira `fx:bunshin_insetos` mais um enxame em quem bateu. No fim dos 8 s vira enxame no inimigo mais próximo.
  - **CK, Nuvem** (`nuvemInsetos`): anda 70 px/s por 5 s, segue a faixa do inimigo e acerta cada um a cada 24 q.
  - **BK, Mushi Dama** (`mushiDama`): esfera que voa até 220 px. Ao tocar, envolve o alvo: 8 acertos, e o último lança.
  - **Secreto, Infestação Total** (`I+O → trás → baixo → L`, custo 60, recarga 90):
    - escurece a tela (`escurece` 0,5, cor #0b0d08);
    - acerto inicial em volta, que derruba;
    - tornado `fx:infestacao` nos primeiros 100 q;
    - durante 8 s, um enxame automático a cada 45 q, priorizando quem ainda não está infestado;
    - o Shino fica livre no quadro ~98 e cada enxame que termina devolve 2 de chakra.
  - **Passiva:** inimigo tocado por inseto nos últimos 4 s que cai derrotado devolve +3 de chakra (entidade `Passiva`).
- **IAInimigo.js:** um inimigo sem cérebro (comum) escolhe como alvo o mais próximo entre os jogadores e as iscas (`p.isca` na lista `projeteis` do jogador). Os chefes continuam mirando só os jogadores.
- **Folhas da Frente 1 ligadas** (as 9 `fx:*`):
  - conferidas em fotos no jogo; todas tomaram o lugar do desenho em código sem mexer no código;
  - ajustes: J3 com escala 0,6; área da nuvem com rx 52, para bater com a folha de 128 px;
  - os textos "Infestação Total!" e "+3 chakra" agora somem pelo relógio do jogo (antes era tween de tempo real, que congela nas gravações com game.step).
- **Véu do secreto:** antes, a tela clareava logo depois do golpe, com o tornado ainda na tela (observação da Frente 1 na gravação). Agora o véu se mantém até o tornado sumir: ~q165 após ativar, em vez de q100.
  - Campo novo `mantemEscuro: <id do secreto>` numa entidade viva de `L.projeteis`: o `escurecerSecreto` de Modos.js o respeita.
  - Supremos 21/21 depois da mudança.
- **Bateria:** `tools/testes/shino_moveset.js` → `testarShino()` deu **15/15**.
- **Robô:** `simular(40)` na Floresta da Morte rodou com 8 jutsus e sem erro. Console limpo.

## Kankurō jogável: Karasu e Kuroari (2026-12-13)

- **Arquivos:** `src/combat/TecnicasKankuro.js` (novo), `data/golpes/kankuro.json` (novo, listado no `data/golpes/index.json`), ganchos no `Lutador.js`
  (import, `temTecnicaKankuro` nas duas linhas de técnica, `garantirMarionete` no `atualizar`, caixa `deMarionete` no `atinge`), `data/inimigos.json`
  (+`karasu`, `kuroari`: carregados como o Manda) e `data/roster.json` (o Kankurō passou de `planejados.loja` para `personagens`, 2000 Ryō; sem isso o
  BootScene não lia a ficha e a fase travava com "Personagem sem JSON").
- **Karasu = entidade `marioneteKankuro`** em `L.projeteis` (criada quando a ficha tem `marionete`): flutua 60 px à frente (z 10, oscila 3), segue com inércia,
  vira junto, sombra, **3 fios de chakra** dos dedos do Kankurō (`marionete.fios.kankuro[anim][quadro]`) à pega do Karasu. Golpe com `karasu` toca a(s) tira(s)
  do Karasu no mesmo tique (adianta 1 tique para o quadro de contato bater) e **congela com a pausa de impacto** do dono. O Kankurō apanhou → `caido`; levantou → `recompor`.
- **Caixa `deMarionete`:** medida a partir do Karasu. As do J / U / CJ começam em x −52 (cobrem o vão até o Kankurō: inimigo colado nele também apanha).
- **Golpes:** J Lâmina → Garra → Mordida → Giro (4 acertos, derruba) · U Ataque Cruzado (garra_cruzada) · L Agulhas da Boca (2 leques de `fx:agulha_veneno` da boca, veneno) ·
  FJ Combo das Lâminas (6 acertos) · CJ Lâminas Ascendentes (lança) · BJ Nuvem Venenosa (`fx:nuvem_veneno` 4 s, veneno + dano contínuo) · FK Investida (o Karasu voa +170 px) ·
  CK Captura Kuroari (o barril nasce sob o inimigo mais perto à frente, fecha no quadro 6, amarra 3 s) · BK Desmembramento (3 acertos até 150 px).
- **Secreto Kurohigi: Kiki Ippatsu** (`{defesa}+{chakra}, {baixo}, {frente}, {jutsu}`, 60 chakra): escurece, Kuroari prende, o Karasu se posiciona e desmembra,
  `fx:kiki_ippatsu` + tremor, 200 no preso (+ área 70), veneno x3; o véu fica até o fim (`mantemEscuro`). Chefe não é amarrado: leva o golpe direto se estiver a até 160 px.
- **Veneno contido (pedido da Frente 1 após a gravação):** o veneno é 1% da vida máx. por stack por segundo (Status.js) e o Kankurō reaplicava até 5 stacks
  (o boneco de 99999 perdeu 18 mil na nuvem). Agora cada golpe tem teto (`maxVeneno`): Agulhas 4 s até 2 stacks, Nuvem 1 stack por segundo até 3 (2 s),
  secreto 2 stacks de 5 s. Total de veneno por uso medido: Agulhas 8%, Nuvem 11%, secreto 10% da vida máx. (chefe: 8 / 8 / 10%, já limitado a 2 stacks pelo RESIST_CHEFE).
- **Ajustes da página (usuário, 8 golpes, 2026-12-13 tarde; arte nova da Frente 1):**
  - J4 giro novo (8 q @16): 2 acertos nos q2/q4, caixa dos dois lados do Karasu (x −92, 184 px).
  - Corrida: o Kankurō toca `correr_controlando` sem caixa; quem bate é o Karasu com `investida` (+120 px).
  - Aéreo: o Kankurō fica em `pulo`, o Karasu sobe junto (85% do z do dono) e corta para baixo (`aereo`, contato q4). A caixa `deMarionete` agora mede a altura pelo Karasu.
  - Agulhas: disparam nos quadros 3 e 5 da tira do Karasu, nascendo em `bocas.agulhas` do quadro atual, com a folha toda à frente da boca.
  - FJ: tira `combo_laminas` (6 q @14), acertos nos q1/q3/q4/q5.
  - BK: `desmembrar` refeita (8 q, a tira já avança): acertos nos q3/q4, caixa +40…+170.
  - Vitória: `karasu:vitoria` em laço junto com a do Kankurō.
  - Secreto como no anime: escurece forte (0,72), Kuroari `prender` → o Karasu para 85 px atrás dela e some (alpha 0, sem fios e sem sombra) → `kuroari:kiki_ippatsu`
    (origem nos pés da Kuroari) → lâminas pequenas nos q3/q4, o grande + veneno + `fx:kiki_ippatsu` + tremor no q5 → o Karasu real reaparece atrás dela e volta. Golpe com 219 q.
- **Testes:** `tools/testes/kankuro_moveset.js` → `testarKankuro()` **23/23** depois dos ajustes (era 17/17) (contato no quadro certo da tira do Karasu, duração = tira, alcance a partir do Karasu,
  agulhas, nuvem 270 q, investida +230, lança, desmembrar 3, Kuroari 179 q, queda/recomposição, secreto). Shino 15/15, supremos 21/21, robô 120 s: 19 inimigos, combo 14. Console limpo.

## Kiba: ajustes do anime (2026-12-13, pedido do usuário via Frente 1, nota `kiba_ajustes_anime.md`)
- Combo de 4 J: a 3ª garra (sem derrubar) encadeia na `ataque4` Garra Dupla Descendente (contato no q3 da tira, 38 de dano, derruba).
- FK Tsūga, como no anime: o Kiba some (`ocultoEntre` [15, 50]) e vira a broca deitada `fx:kiba_broca`, no tronco (45 px acima dos pés).
  - Vai em linha reta ~260 px e atravessa o alvo: termina 90 px além dele.
  - 5 acertos; o último derruba e lança.
  - Campo novo de golpe `broca { de, ate, dist, y, chega, sai, alem, alcance, escala }`.
- BK Gatsūga: o Akamaru vira a cópia (fumaça) e as duas brocas cruzam o alvo em X, uma de cada lado, 3 passadas de 16 quadros cada.
  - Poeira a cada 5 quadros; 6 acertos (2 por cruzamento).
  - `broca.cruza { passes, dur, meia }`.
- Secreto de estado I+O ↓↑ L **Santōrō** (60 s, 50 de chakra, recarga 120 s):
  - o corpo vira o lobo `kiba_santoro` (`L.arte` trocada, origem 0,97917) e o Akamaru some;
  - golpes próprios: J mordidas ×3, U patada com `fx:kiba_garra`, L uivo que atordoa em área, corrida/aéreo/sequências como botes;
  - buffs: dano ×1,5, resistência ×1,8;
  - desfaz em fumaça grande se o Kiba cair (caído, lançado, KO…) ou ao fim do tempo.
- Secreto de golpe I+O ↓→ L **Garōga**:
  - escurece a tela; o lobo entra (`garoga_entrada`, golpe com `lobo: true`) e vira a broca gigante `fx:kiba_garoga`;
  - persegue o alvo MARCADO mais perto (sem marcado: o mais perto) por 2 s, a 320 px/s, passando 70 px além e voltando;
  - o vácuo corta quem está perto: caixa de 220 px;
  - 12 acertos; o último derruba e lança.
  - Campo novo de golpe `garoga { de, ate, velocidade, prof, alem, y, escala }`.
- `Desgaste.chaveAnim`: arte diferente que não é skin (`@`) não ganha folhas sujas. O lobo fica limpo com o Kiba ferido; ao voltar, volta o `#d2`.
- `data/inimigos.json` (da Frente 1): acrescentei `"kiba_santoro"` para o BootScene carregar as tiras do lobo.
- Testes: `testarKiba()` **22/22**.
  - Novos ou refeitos: K7 broca, K8 X das duas brocas, K14 combo de 4, K15 Santōrō, K16 Garōga perseguindo o marcado (perto dele em 92% do giro, 11 acertos).
  - testarKankuro 23/23. Robô 180 s com o Kiba: 19 inimigos, 60 jutsus. Console limpo.

## Kiba e Akamaru jogáveis (2026-12-13)
- Arte da Frente 1; golpes em `data/golpes/kiba.json`. O código do Akamaru fica em `src/combat/TecnicasKiba.js`.
- O Akamaru é o 2º corpo, criado pelo `companheiro: "akamaru"` do def e guardado em `L.marionete`.
  - Segue o Kiba 36 px atrás e corre para alcançar.
  - Não tem vida nem caixa de dano.
  - Se encolhe quando o Kiba cai e late na vitória.
- O campo `akamaru` no golpe manda nele:
  - `alvo`/`alcance`/`dx`: corre até o inimigo;
  - `acompanha`: fica colado ao lado do Kiba;
  - `salto` e `tornado`;
  - a tira dele começa de modo que o quadro `contato` caia no `inicio` do golpe.
- Golpes: J garras (3) · corrida Bote · aéreo · U Ataque Selvagem Duplo (2 acertos, o Akamaru cruza junto, `fx:kiba_garra`).
  - L: o Akamaru corre e morde (quadro 1 da tira morder).
  - FJ Combo Presas (4 acertos) · CJ Garra Ascendente (lança).
  - BJ Dynamic Marking: o Akamaru marca no quadro 5; status novo `marcado` de 10 s (+15% de dano recebido), com `fx:kiba_marca` sobre a cabeça.
  - FK Tsūga: 5 acertos, avança 210 px, `fx:kiba_tsuga`; o golpe puxa o alvo para a frente.
  - CK Ataque Aéreo Duplo: o Kiba salta e o Akamaru pula junto.
  - BK Gatsūga: 7 acertos, com o 2º tornado, que é o Akamaru.
- I+O Shikyaku: buffs e guarda `parado_fera` (campo novo de modo `trocaAnims`).
- I+O, ↓ Jūjin Bunshin: pede o Shikyaku. O Akamaru vira a cópia do Kiba (tiras `kiba:*` com tinta, 10 quadros de atraso), entre nuvens de fumaça; +40% de dano.
- Testes: `tools/testes/kiba_moveset.js` → `testarKiba()` 18/18; testarKankuro continua 23/23.
- Robô: 38 inimigos com jutsus e 32 sem (combo 28).
- Página de teste `tools/testes/jogo_teste.html`: monta o jogo como o index.html. Foi criada porque o index.html da raiz foi sobrescrito às 16:17 de 13/12.

## Hinata jogável (2026-12-13)

- `data/golpes/hinata.json` (+ `data/golpes/index.json`); arte e tiras da Frente 1 (nota `hinata_arte_para_frente4.md`). DESIGN_v0.2 §4.14, sem secreto e sem forma.
- Golpes:
  - J: 3 palmas; a 3ª deixa o alvo com ataque lento (`surdez` 0,75 por 3 s, com `semFx`, sem as ondas de som do Dosu).
  - U Palma Dupla em Área: onda baixa `fx:hinata_onda_palmas`.
  - L Palma Dupla: 2 acertos nos q0/q4 que atordoam.
  - FJ: 6 palmas nos q1/5/9/10/14/15.
  - CJ Palma Ascendente: lança, com coluna no alvo.
  - BJ Tenketsu: 3 toques e `bloqueio_chakra` 3 s; os pontos selados ficam no peito enquanto dura. Contra chefe vira interrupção (stagger).
  - FK Investida: invencível até o bote, rastro de imagens.
  - CK Defesa Circular: `kaiten` devolve projéteis; acerta dos dois lados.
  - BK Rokujūyon: `rajada` de 16 palmas dos dois lados, tira em laço nos q5–10 até `lacoAte`, cúpula `fx:hinata_rokujuyon` segurada, devolve projéteis; ~3,2 s.
  - I+O Byakugan: 30 s, 15 de chakra; +20% dano físico, +15% velocidade de ataque, +30% janela de defesa, +30% na duração dos status que ela aplica. Selo com clarão na cabeça e veias.
- Campos novos:
  - `cfg.semFx` nos status;
  - buff `duracaoStatus`;
  - `fxCabeca { chave, x, y, atraso }` na amplificação;
  - `rajada.lacoAte`.
- **Secreto Jūho Sōshiken (Punhos dos Leões Gêmeos)**, pedido do usuário; arte da Frente 1. Comando I+O, ↓, →, L; 50 de chakra; escurece.
  - Formação de ~1 s: `ritmo` +160 ms nos q2–7.
  - Avança 110 px no q8; a caixa só vale a partir do q11 (campo novo `acertaDe`).
  - 3 socos curtos (q11–12), depois o soco grande no q15: 170 de dano, derruba e lança, com `fx:hinata_leoes_impacto`.
  - Duas cabeças `fx:hinata_leao` presas aos punhos pela tabela `maos.secreto` (campos novos `dx`/`dy` no `fxGolpe`).
  - ~3 s no total.
  - `nomeTira` agora ignora o sufixo `~ritmo`: as tabelas de mão e boca valem também na cópia com ritmo.
- Testes: `tools/testes/hinata_moveset.js` → `testarHinata()` 20/20 (com o secreto); antes do secreto eram 19/19. testarNeji 23/23. Robô 120 s: com jutsus 12 inimigos; só golpes 32 inimigos, combo 15. Console limpo.

## Neji, rodada 2: 64/128 com contador, Kaiten Supremo, Byakugan com entrada (2026-12-13)

Pedido do usuário via Frente 1 (boneco ×1,15; 6 golpes "sem graça"; secreto novo). Teste `tools/testes/neji_moveset.js` → **23/23**; `simular(40)` sem erro.
- **Escala 1,15:** Kaiten raio 80 e caixa maior; Kūshō sai em (110, −68). Corpos novos (7 quadros) de palma ascendente (contato idx 4), ruptura (idx 3) e investida (idx 3) já ligados.
- **Byakugan:** `animEntrada:"byakugan"` (57 q) + `corteTela fx:byakugan_corte` 0,6 s; veias medidas de novo no olho (y 56, dx 1), roxo escuro colado ao olho.
- **64 Palmas:** `ritmo` (ms extra por quadro, acelera), `contador` "2 palmas! 4! … 64!", `fxAcerto palma_impacto` por palma e `palmas_final` no último, lança 300.
- **128 Palmas** (secreto ←→J, requer Byakugan): agora UMA entidade `PalmasArea` (TecnicasNeji.js): ~5,6 s, campo 300×92 (`fx:campo_trigramas_grande`, cai para `campo_trigramas` ×2), teleporta entre todos dentro, contador até 128, final 90 de dano lançando.
- **Kaiten Supremo** (secreto novo ↓↓J): `KaitenSupremo`: puxa até 300 px, cúpula 340×112 (`fx:kaiten_gigante`, cai para `kaiten` ×2,6), acerta a cada 12 q, devolve projéteis, final 85 lança para fora. Ambos escurecem a tela.
- **Investida:** `rastroImagens` (silhuetas azuis pelo relógio da cena; o `Lutador.rastro` usa tween de tempo real e empilhava num bloco cinza quando o jogo é avançado quadro a quadro).
- **Arte v2 da Frente 1 ligada** (mesmo dia): contatos novos — palma ascendente q3 (13/12/15), ruptura q2 (9/12/17), investida q2 (9/10/19). Coluna `fx:palma_ascendente` nos pés do alvo (fxGolpe `noAlvo` no acerto), `fx:ruptura` no peito do alvo, `fx:investida_trigramas` saindo das palmas (`origemX 0`).
  64 Palmas: `animFinal {anim:"palmas_final", em:67}` troca para a tira do empurrão final (contato no q1, último acerto em 71; total 105 q). 128: palma de luz com giro ±20° e escala 0,8–1,1 por acerto; final com a tira `palmas_final` e `fx:palmas_final` à frente das palmas.
  Campo grande segura q3–q5; cúpula gigante gira q2–q4, estoura q5 (alpha 0,85 para ver quem está dentro).
- **Rodada 3 (pedido do usuário):** Kaiten **segurando U** (`golpe.manter`: volta do q26 para o q4 enquanto U — ou Ataque+Pulo — estiver apertado, gasta 20 de chakra/s, cada volta acerta de novo; soltou ou zerou, termina), raio 94 para a cúpula nova de 188×142 (laço q3–q5).
  **64 Palmas com 64 acertos de verdade** (`golpe.rajada`: acerto i em 10 + 150·((i−1)/63)^0,6 → intervalo 13 q → 1 q; 63 × 1 de dano + empurrão final de 36; contador 2…64; total 194 q). **128 Palmas com 128 acertos** em cada alvo dentro do campo (palma i em 300·(i/128)^0,6, 2 de dano; a 128ª é o final de 90). Teste neji_moveset 23/23 (N8 conta os 64, N7 os 128, N10 o Kaiten segurado).

## Neji jogável: golpes únicos, Byakugan e 128 Palmas (2026-12-13)

Tiras e efeitos da Frente 1 (nota `neji_golpes_unicos_para_frente4.md`) ligados em `data/golpes/neji.json`. Contatos medidos no jogo (`tools/testes/neji_moveset.js`, **20/20**).

| Comando | Golpe | Tira | Tempos (q) | Acertos e efeito |
|---|---|---|---|---|
| U | Hakkeshō Kaiten | kaiten | 4 / 22 / 4 | cúpula `fx:kaiten`; acerta os dois lados (caixa x −48, largura 96), derruba, invencível até q26; **devolve projéteis** (código novo) |
| L | Palmas em Sequência | palmas4 | 4 / 21 / 5 | 4 palmas, `temposAcerto` [4,10,17,24] = quadros 1,3,5,7 da tira |
| FJ | Hakke: 16 Palmas | palmas16 | 3 / 31 / 5 | 6 palmas a cada 6 q (11 de dano, a última 30 e derruba), avança 40 px |
| CJ | Palma Celestial Ascendente | palma_ascendente | 13 / 8 / 14 | lança (`lanca` 420; o alvo passa de 40 px de altura) |
| BJ | Ruptura de Chakra | ruptura | 5 / 9 / 18 | tira 30 de chakra e aplica `bloqueio_chakra` 4 s |
| FK | Investida dos Oito Trigramas | investida_trigramas | 13 / 8 / 12 | avança 64 px, para no acerto, derruba |
| CK | Hakke Kūshō | kusho | 13 / 4 / 18 | projétil `fx:kusho` (bola, atravessa, alcance 300) |
| BK | Hakke: 64 Palmas | palmas64 | 3 / 37 / 17 | 7 palmas (quadros 1…13), última derruba e bloqueia chakra; campo `fx:campo_trigramas` no chão, atrás do corpo, laço 3–4 |
| I+O | Byakugan | — | 30 s, 15 de chakra | +25% de dano físico, alcance ×1,1, janela de defesa ×1,3; veias por código |
| secreto | Hakke: 128 Palmas | palmas128 | 3 elos de 3 / 35 / 4–18 | `I+O → frente → frente → L`, exige Byakugan, escurece; cada elo teleporta ao inimigo mais perto (320 px) e dá 7 palmas no campo dos trigramas (21 no total); o último derruba, lança, quebra defesa e bloqueia chakra 5 s |

Código novo: `src/combat/TecnicasNeji.js`.
- `golpe.kaiten: { raio 70, velocidade 1.15 }` (gancho em `Lutador.atualizarGolpe`). Durante o ativo, projétil inimigo dentro do raio (a profundidade conta 2,2×) muda de dono, inverte a direção, ganha disparo e evento novos e passa para `L.projeteis`. Teia, arpão, fio, chama, clone, perseguidor, bumerangue e o que cai do alto são só desfeitos. Testado com o shuriken do `atirador_shuriken`: volta e acerta quem atirou.
- Veias do Byakugan (`desenharVeias`, em `Lutador.desenharAura`): 9 pixels roxos (#6e5a8e) da têmpora até o olho, mais o olho clareado e pulsando. Só aparecem em parado, andar, correr, defesa, carregar e vitória. Posição pelo campo do modo `veias: { y 53, dx -1 }`, medida na guarda. Foto ampliada conferida.
- `provisorio` saiu do jutsu e do especial (agora são palmas4 e Kaiten).
- Fotos: Kaiten com a cúpula e o alvo derrubado; Kūshō acertando a 170 px; campo dos 64 sob os pés; veias com zoom de 10×.
- `simular(40)` na Floresta da Morte: 8 jutsus, sem erro. Console limpo.

## Neji jogável: básicos (2026-12-13)

- Arquivo novo `data/golpes/neji.json`, que entrou no `index.json`.
- Atributos: vida 1000, ataque 112, defesa 24, velocidade 110, chakra 110, regen 4.
- Combo de 4 palmas do Jūken: ataque1 → 2 → 3 → 4. Danos 22 / 24 / 28 / 44; o 4º derruba, empurra 34 e tem pausa 5.
- Corrida: 46, avança 30, derruba. Aéreo: 38, derruba.
- Caixas medidas pelo alcance da palma no quadro de contato (+40 a +50 px).
- O `inicio` de cada golpe cai no início do quadro de contato da tira (nota da Frente 1). Conferido no jogo, cada acerto sai no quadro certo:
  - ataque1: q9, quadro 3;
  - ataque2: q8, quadro 2;
  - ataque3: q10, quadro 3;
  - ataque4: q12, quadro 3;
  - corrida: q15, quadro 4;
  - aéreo: q9, quadro 2;
  - jutsu/especial: q25, quadro 5.
- `jutsu` e `especial` são **provisórios** (dano e caixa do genin, tempo da tira do Neji) até chegarem os golpes únicos: Kaiten, Kūshō, 64/128 palmas…
- `simular(30)` sem erro, console limpo.

## Kakashi, rodada 2: aura do clone explosivo (2026-12-13)

- `CloneExplosivo` (TecnicasKakashi.js) aceita `cloneExplosivo.aura: { chave, escala? }`. A folha toca em laço (âncora base, espelhada com o lado) na frente do clone, acompanha a posição dele e some quando ele explode ou é destruído.
- Kakashi: `fx:kakashi_clone_raio`, dado da Frente 1 em data/characters/kakashi.json; a explosão `fx:kakashi_raio_explosao` já saía pelo `explode.fx`.
- Conferido no jogo: a aura segue o clone (mesma posição, profundidade +0,5), some ao explodir e não sobra nenhum sprite. Console limpo.

## Orochimaru, rodada 2 (2026-12-12, revisão do usuário via Frente 1)

- **Manda v2:**
  - Origem lida do `desenho` de manda.json (0,3119 = centro do rolo, quadro 616×264).
  - O `antes` de cada tira é calculado dos quadros da própria tira (bote 28 q, varredura 26 q).
  - Ritmo: bote 1,8 s (55) → varredura 3,3 s (35) → bote 4,8 s (55) → varredura 6,2 s (35) → bote final 7,6 s (130, aviso 36 q, quebra defesa, lança, corte de tela).
  - Bote: contato no quadro 3; acerta de +250 a +405 da origem, alvos até 120 px de altura.
  - Varredura: contato no quadro 2; acerta de −40 a +220, só alvos no chão (até 30 px de altura), com poeira rente ao chão.
- **Fūton: Daitoppa** (`sequencia_baixo`) no lugar da Prisão de Serpentes:
  - tira `daitoppa`; inicio 15 (1º quadro de sopro) / ativo 16 / recuperacao 9 (a soma é a tira de 40 q);
  - 18 de dano, derruba, empurrão 60, caixa de +20 a +175 (profundidade 34, alturaMax 100), sem status;
  - `fx:orochimaru_daitoppa` via `fxNoInicio` com o campo novo `origem: [0.02, 0.5]` (Lutador.js; espelhada com o lado), na boca (x +30, 76 px acima dos pés).
- **Serpente Gigante:** a folha nova (228×150, sem terra) funciona sem mudança. Fumaça na base ao surgir (quadro 0) e ao afundar (quadro 7).
- **Regeneração:** ao ligar, `fx:orochimaru_regeneracao` nos pés, na frente do corpo; pulso `PulsoVerde` (silhueta #c8f0b0 por 24 q).
  A pele velha ficou mais clara e desliza 6 px para trás.
- Baterias: Orochimaru 116/116 (O6 reescrito para o Daitoppa), Manda 15/15. Console limpo.

## Kuchiyose: Manda — 2º secreto do Orochimaru (2026-12-12)

- `secretos.manda` em data/golpes/orochimaru.json:
  - comando I+O, baixo, cima, L (o mesmo do Gamabunta do Naruto; diferente do Edo Tensei);
  - custo 55, recarga 100 s, duração 9 s;
  - tipo invocação com `invocacao.serpente`.
- Código: `SerpenteManda` (src/combat/InvocacaoManda.js), uma camada da InvocacaoAutonoma, como o FigurasEdo. Usa a arte da Frente 1
  (data/characters/manda.json) em 1×.
  - Posição: o rolo fica 40 px atrás do dono, olhando para onde ele olhava, preso ao mundo e atrás de todos os lutadores.
  - Pés em y 306 no campo de treino: a cabeça erguida (250 px) fica abaixo do HUD.
- Sequência:
  - 0 s: 3 nuvens de fumaça grande e `chegada`;
  - botes com contato aos 2 s e aos 4,5 s (70, derruba);
  - bote final aos 7 s: 36 q de aviso vermelho no chão com tremor; 150 de dano, quebra defesa, lança 320, com corte de tela;
  - 0,5 s antes do fim: `saida` com fumaça.
- O `de` de cada bote é o instante do contato. A tira `manda:bote` começa 26 q antes e o dano sai no quadro 2 dela (boca aberta); há uma rede
  de segurança 6 q depois. Área: de +150 a +410 px à frente da origem, na faixa do chão inteira. Sem a arte, desenho provisório em código.
- A tela escurece (padrão de secreto). Contra chefe, valem as regras de sempre (`pisoVida` e sem execução).
- Bateria nova: `tools/testes/manda_secreto.js` → `testarManda()` 14/14. Orochimaru 117/117 (O1 agora espera dois secretos). Secretos 39/39.

## Orochimaru jogável — arte própria ligada (2026-12-12)

- As 9 tiras novas da Frente 1 entraram; das substitutas fica só `especial → erupcao_serpentes`, que é fixa (a Frente 1 não fará uma tira `especial` própria, salvo pedido do usuário).
- `golpes` próprios em data/golpes/orochimaru.json (o dano sai no quadro de contato da arte; medido no jogo):
  - `corrida` (corrida_ataque) inicio 12 → q3;
  - `aereo` 9 → q2;
  - `bote` 8 → q2 (caixa mais longa, o braço vai a +69);
  - `giro_baixo` 12 → q3;
  - `chute_forte` 13 → q3.
- `jutsu`: Kunais e Leque de shurikens agora usam a tira própria `orochimaru:jutsu`.
- Baterias: Orochimaru 117/117, jutsus comuns 32/32.

## Orochimaru jogável — substitutas temporárias (2026-12-12, pedido da Frente 1)

O moveset dele como jogador passa 118/118 (`orochimaru_moveset.js`, agora esperando a cena nova). Enquanto a arte própria não chega (depende do Edo Tensei
que o usuário vai escolher), `substitutas` em `data/golpes/orochimaru.json`: aereo → pulo, corrida_ataque e bote → ataque3, carregar → defesa,
especial → erupcao_serpentes, jutsu → seneijashu. Quando a tira própria entrar, ela vence sozinha (a substituta só vale se a tira não existir).

## Shikamaru jogável: golpes próprios (2026-12-13, pedido da Frente 1; DESIGN_v0.2 §4.10)
- `data/golpes/shikamaru.json` (no `index.json`) e `src/combat/TecnicasShikamaru.js`; status novo `sombra` (preso, 5 s, tinta lilás). Bateria `tools/testes/shikamaru_moveset.js` → `testarShikamaru()` 15/15.
- J×3 soco, cotovelada, chute (derruba); corrida = corte de kunai; aéreo = voadora.
- **L Kagemane**: a sombra corre pelo chão (240 px, 9 px/q) e prende o 1º inimigo 5 s; o Shikamaru fica livre. Linha `fx:shikamaru_sombra_linha` até ele e poça nos pés.
- **U Contra-ataque Estratégico**: postura de 2 s (contraPostura do Iruka) → tronco, reaparece atrás e chuta (`chute_giro`, 58, derruba).
- **FJ Combo Tático**: 5 acertos nos quadros de contato da tira; o último derruba.
- **CJ Kunais Explosivas**: 3 kunais em leque (`fx:kunai_explosiva`) que explodem.
- **BJ Armadilha de Sombra**: blusa-paraquedas e poça 70 px à frente; quem pisa fica preso 3 s; máx. 3 ativas, 15 s cada.
- **FK Tronco Explosivo**: troca com um tronco, reaparece nas costas do inimigo mais perto (220 px) e chuta; o tronco explode 1 s depois.
- **CK Ramificação da Sombra**: sombra que se ramifica (`fx:shikamaru_sombra_ramos`) e prende até 5, 4 s.
- **BK Kage Kubi Shibari**: mãos de sombra apertam 4 vezes (o último lança); +30% se o alvo já estava preso.
- **Concentração (I+O)**: 30 s; alcance da sombra +40%, duração +30%, custo −20%, recarga −15%.
- **Secreto Xeque-Mate** (`{defesa}+{chakra}, {frente}, {tras}, {jutsu}`, requer a Concentração, 60 de chakra, recarga 90 s, escurece): teia de sombras numa área de 170×60 à frente; prende todos, arrasta até as etiquetas e explode (≈210 de dano no alvo de teste).
- Corrigido junto: `invencivel` dentro do golpe não fazia nada (o campo lido é `invencivelAte`); trocado no Xeque-Mate e nos golpes novos do Kiba (Tsūga, Gatsūga, Garōga).
- **Ajustes da revisão do usuário** (2026-12-13, noite; nota `shikamaru_ajustes_revisao.md`), `testarShikamaru()` 16/16:
  - CJ: kunais com `fx:kunai_explosiva_voo` (retas, só a etiqueta balança; não giram).
  - BJ: como no anime, tira `arremesso`; a blusa amarrada na kunai (`fx:shikamaru_paraquedas`) voa até 70 px à frente e paira ~60 px acima da poça; ao prender ou acabar, cai e some.
  - CK: sem a folha de ramos; uma `fx:shikamaru_sombra_linha` por alvo, girada até ele, saindo 4 quadros uma depois da outra.
  - Xeque-Mate: folha v2 de 12 quadros, ~6,5 s; sem etiquetas no chão; as mãos de sombra seguram os papéis (q6/q7), os presos são arrastados ao centro e explode no q10 (3 explosões no centro).
- Robô com o Shikamaru: 180 s sem erros (ele morre cedo porque abusa do Kagemane, que não dá dano; ajuste de IA só se pedirem).

## Chōji jogável: golpes próprios (2026-12-13, Frente 4)

Ficha `data/golpes/choji.json` (DESIGN_v0.2 §4.11; arte da Frente 1). Técnicas em `src/combat/TecnicasChoji.js`. Bateria: `tools/testes/choji_moveset.js` → `testarChoji()` **8/8**.
Atributos: vida 1100, ataque 106, defesa 24, velocidade 100, chakra 100. Sem secreto (como no design). Golpes com custo levam `tipoDano: 'fisico'`, então valem as pílulas.

| Slot | Normal | Borboleta (`borboleta_`) |
|---|---|---|
| J×3 / corrida / aéreo | soco, soco pesado, barrigada (derruba); investida de ombro; queda pesada | versões da Borboleta (3º = Punho Ascendente, lança) |
| U `especial` | Esmagamento Akimichi (rachadura + onda de choque) | Explosão de Chakra (`fx:choji_chodan_impacto` ×0,6) |
| L `jutsu` | **Nikudan Sensha**: rola 3 s guiado pelas setas, Pulo para (`nikudan`) | Punho da Borboleta (braço de chakra) |
| FJ `sequencia` | Combo Akimichi (5 acertos) | Cinco Socos e Explosão |
| CJ `sequencia_cima` | Punho Gigante (`bracoGigante` fx:choji_punho_gigante na mão), lança | Punho Ascendente de Chakra |
| BJ `sequencia_baixo` | Salto e Esmagamento (onda no pouso) | Esmagamento de Chakra |
| FK `sequencia_pulo` | **Nikudan Hari Sensha** (espinhos, 2,5 s, 42 por acerto) | Investida Explosiva |
| CK `sequencia_cima_pulo` | Braço que Varre (fx:choji_braco_varre) | Braços de Chakra |
| BK `sequencia_baixo_pulo` | **Baika no Jutsu**: corpo ×2, 2 socos e o pisão (`baika` + `animTroca`) | Chōdan Bakugeki (120, superarmadura) |

Modos (todos `umaVezPorFase`, em sequência; comando Defesa+Chakra):
- `pilula_verde` (I+O): 10 de chakra, 30 s, físico ×1,2, resistência ×1,1, aura `fx:choji_pilula_verde` no chão (`fxAura`).
- `pilula_amarela` (I+O, Baixo): pede a verde usada e vida ≤ 60%; 20, 45 s, ×1,4 / ×1,2 / movimento ×1,1, aura amarela.
- `borboleta` (forma, I+O, Baixo, Baixo): pede a amarela usada e vida ≤ 30%; 40, 60 s, ×1,8 / ×1,15 / ×1,35; asas `fx:choji_asas_borboleta` nas costas (`forma.asas`), aura vermelha no chão; no fim, **5 s de exaustão** (`forma.exaustao`, tira `borboleta_exausto`, sem golpes). Sem morte automática.

Mudança no Lutador (pequena): `mover()` repassa a direção ao `L.nikudan`; `pular()` para a bola; `destransformar()` aplica `forma.exaustao` com `exaurir` (TecnicasLee.js); asas desenhadas em `desenharAura` e destruídas no `destruir`.
Ajustes da revisão do usuário (2026-12-13, arte nova da Frente 1, nota `choji_ajustes_para_frente4.md`):
- CJ e CK usam as tiras `bubun_punho` / `bubun_varrer` (208×128, braço gigante desenhado junto do corpo); sem `bracoGigante`. Tempos 17/16/22 e 17/10/23.
- Borboleta azul: entrada `borboleta_transformar` (102 q, invencível; tira refeita com asas); `cor` #5ab4ff (labaredas e brilho azuis, só na entrada); `fxEntradaQuadros` toca `fx:choji_borboleta_explosao_chao` nos q39 (agachado) e q69 (asas nascem); asas escondidas até o q75 e crescem em 10 q (`asas.de`/`cresce`); sem aura no chão depois.
- Fim: `animSaida: borboleta_fim` (87 q; as asas somem na própria tira) e exaustão de 5 s com o corpo normal (sem `anim` → `cansado` → `pouso`).
- Lutador: o tom avermelhado provisório da forma (forma sem tira própria) não vale no estado `transicao` (a entrada tem tira própria inteira). Lee 50/50 depois disso.
- Prancha: `choji_ajustes_prancha.jpg`.
- Depois (pedido do usuário, "asa junto ao sprite"): a forma não tem mais `asas`; as asas vêm desenhadas nas tiras `borboleta_*` da Frente 1. As explosões da entrada (`fxEntradaQuadros`) continuam. O C1 da bateria agora também confere `quadrosEntrada`/`quadrosSaida` contra as tiras (avisa se a Frente 1 mudar o número de quadros).
- `semDesgaste: true` na Borboleta (pedido do usuário, "todo sujo de sangue"): toda tira com o prefixo da forma (`borboleta_*`, inclusive `borboleta_transformar` e `borboleta_fim`) toca sempre no nível 0 do Desgaste; o Chōji normal (e a exaustão em `pouso`) continua com o desgaste da vida. Lutador.tocar.
- Borboleta "mais rápida, ágil, forte e com chakra" (pedido do usuário; tiras ~25% mais rápidas da Frente 1): tempos dos 13 golpes × (tira nova / tira velha), contato no mesmo desenho; recuperação dos leves encurtada (C9 confere golpe ≈ tira, de −1 a +5 q). Dano ×1,2, empurrão ×1,3; golpes que derrubam com pausa +3 e tremor ×1,5 (Chōdan 144 de dano, pausa 15). Buffs: movimento 1,45, corrida 1,1, salto 1,1. `cancelaGolpes: true` (forma): na recuperação, no chão, a sequência sai na hora (`Lutador.cancelavel`, ControleJogador). Rastro azul (`rastro`: soco/subida) nos socos; faísca do acerto = impacto comum/forte girado para azul (`fxAcertoMatiz: 180`, `fxAcertoEscala` 1,2/1,6). Aura de chakra azul em código atrás do corpo enquanto a forma dura (`auraChakra`, TecnicasChoji.auraChakraChoji; some na entrada e no KO). Prancha: `choji_borboleta_agil_prancha.jpg`.
- Nota: uma vez (não reproduzido em 5 tentativas) o Phaser deu "reading 'width'" ao desenhar o corpo do Chōji com a cópia suja `parado#d1` (nível 1, que agora aparece com o `desgaste.niveis [0.6, -1]` da Frente 1) logo depois da bateria de testes. Se voltar a aparecer no jogo, investigar o Desgaste.js (`addCanvas`) com o corpo no FxPipeline.
Verificado: `testarChoji` 8/8 · robô `simular(180)` sem erros (21 inimigos, 29 jutsus) · regressões `testarLeePedidos` 50/50, `testarKiba` 22/22, `testarShikamaru` 16/16 · console limpo. Prancha: `choji_golpes_prancha.jpg` na pasta de notas.

## Kabuto jogável: golpes próprios (2026-12-14, pedido da Frente 1; DESIGN_v0.2 §4.20)

- `data/golpes/kabuto.json` (+ índice) e `src/combat/TecnicasKabuto.js`. Tempos medidos nas tiras da Frente 1 (nota `kabuto_arte_para_frente4.md`).
- Básicos: Palma, Estocada da mão, Estocada longa (derruba), Investida da mão, Corte aéreo.
- U **Corte Cirúrgico** (q19, X `fx:kabuto_corte_x`): status novo `fragilizado` (6 s, dano recebido ×1,2 = defesa reduzida).
- L **Cortes de Bisturi**: 2 acertos (q3 e q14), `fx:kabuto_corte`.
- FJ **Combo Cirúrgico**: 4 acertos (q7/13/20/30), o último derruba com o X.
- CJ **Corte Ascendente**: lança, com a folha `fx:kabuto_corte_subida` no chão à frente.
- BJ **Ruptura Muscular**: lentidão 5 s, `fx:kabuto_ruptura`.
- FK **Deslocamento Médico**: desliza 130 px no salto (q19–27), atravessa o inimigo, invencível, poeira na saída.
- CK **Shōsen**: no q38 cura 12% da vida do Kabuto e de cada aliado a ≤130 px (círculo `fx:kabuto_cura_chao` sob cada um); bola verde presa às mãos.
- BK **Nehan Shōja**: área dos dois lados (300 × 70) faz dormir 3 s sem dano (o 1º golpe acorda com +50%, regra do status `sono`); chefe recebe lentidão em vez do sono (`contraChefe`); penas em laço dos dois lados.
- I+O **Bisturi de Chakra** (amplificação, 15 chakra, 30 s): lâmina `fx:kabuto_bisturi` presa à mão em todas as tiras.
  - Buffs: básicos +25% (`danoBasico`), cortes +20% (`danoCorte`, golpes com `corte: true`), penetração 15% (`penetracao`: ignora parte da defesa), velocidade de ataque +15%.
  - Os básicos acertam com o corte do bisturi.
- Passiva **Regeneração Médica** (`regenRecente`): guarda 40% do dano levado (máx. 12% da vida) e devolve depois de 4 s sem levar dano (3% da vida por s). Valor provisório (o DESIGN diz "pendente").
- `maos` (ponto da mão por quadro) gerada por script na frente da silhueta de cada tira e conferida a olho; correr e o alto do Corte Ascendente acertados à mão.
- Teste: `tools/testes/kabuto_moveset.js` → `testarKabuto()` **9/9**. Prancha: `kabuto_golpes_prancha.jpg` na pasta de notas.
- Uma vez apareceu de novo o erro do Phaser "reading 'width'" (batchQuad) numa carga interrompida por recarga; não repetiu em 3 rodadas completas.
- **Ajustes da página (2026-12-14, tarde; nota `kabuto_ajustes_para_frente4.md`).** O usuário marcou: golpes fracos, bisturi com defeito, penas fora do lugar e falta de secreto.
  - Tempos novos nas 5 tiras refeitas e dano maior:
    - U: acerto q24, avança 40 px, 52 de dano.
    - L: acertos q3 e q14.
    - FJ: acertos q3/13/26/39, 48 de dano no último.
    - CJ: acerto q21, lança 340.
    - BJ: acerto q11, 42 de dano.
  - Bisturi: `maos` trocada pela `kabuto_maos_v2.json` da Frente 1. `bisturiMao.origemX` 0.37. Campo novo `desdeQuadro: 5`: na tira `jutsu`, o brilho só aparece do q5 em diante.
  - Nehan: `fx:kabuto_penas` em cada alvo atingido (`cadaAcerto` + `noAlvo`), em laço enquanto ele dorme.
  - Secreto **Ranshinshō** (`{defesa}+{chakra}, {frente}, {tras}, {jutsu}`, 50 de chakra, 90 s de recarga). A tela escurece (padrão de secreto).
    - Mão elétrica do q13 ao q66.
    - Arrancada de 120 px do q36 ao q49, invencível.
    - 3 cortes de 28 (X no 3º) e palmada de 150 no q66, com choque e tremor.
    - Alvo `distracao` 2,5 s + atordoamento de 150 q, com `fx:kabuto_ranshinsho_nervos` em laço enquanto dura.
  - `testarKabuto()` **10/10** (K10 = secreto). Prancha `kabuto_ajustes_prancha.jpg`.
- **2ª rodada (2026-12-14, noite; nota `kabuto_ajustes2_para_frente4.md`).**
  - `maos` = v3 da Frente 1, marcada à mão. Nova `maos2` (a outra mão).
  - `bisturiMao` desenha dois sprites (`L.bisturiSpr` em `maos` e `L.bisturiSpr2` em `maos2`).
  - CJ: `fx:kabuto_corte_subida_mao` (âncora base) no q19, x 19.
  - BJ: tira nova de 9 quadros (224 px), 9/22/22, caixa baixa (alturaMax 50).
  - Ranshinshō: tira de 19 quadros (~3,3 s), 76/45/76, 9 acertos (8 de 12 em três passadas, X no fim de cada uma, palma de 150 no q118). A mão brilha até o q118. O véu acompanha o golpe inteiro.
  - `testarKabuto()` 10/10. Prancha `kabuto_ajustes2_prancha.jpg`.

## Jiraiya jogável: golpes próprios + Modo Sábio (2026-12-14, pedido da Frente 1; DESIGN_v0.2 §4.22)

`data/golpes/jiraiya.json` (na lista do `index.json`). Arte da Frente 1 (nota `jiraiya_arte_para_frente4.md`): 42 tiras (normal + `sabio_*`) e 13 efeitos `fx:jiraiya_*`.
Bateria `tools/testes/jiraiya_moveset.js` → `testarJiraiya()` **12/12**, console limpo; regressão `testarSecretos('naruto')` 39/39 (Gamabunta do Naruto igual).
Pranchas na pasta de notas: `jiraiya_golpes_prancha_normal.jpg`, `_sabio.jpg`, `_gamayu.jpg`.

- **Normal:** U Hari Jizō (bola de cabelo invencível q6–q60, 2 acertos em volta do corpo, leque de 7 agulhas que voam do corpo) · L Katon Endan
  (bola `fx:jiraiya_endan` da boca, tabela `bocas.katon` [39,95]; queima) · FJ Combo Sannin (ataque1→2→3 por `animTroca`, 3 acertos) · CJ Ranjishigami
  (cabelo a ~95 px: 1º puxa 46 px e prende 40 q, 2º derruba) · BJ Yomi Numa (pântano à frente + sob cada alvo atingido enquanto durar a lentidão;
  lentidão 45% e veneno 4 s) · FK Teppōdama de Óleo (projétil da boca; status novo **oleado**) · CK Gamaken (fumaça → arco da espada → fumaça; área larga)
  · BK Rasengan (avança 44 px, esfera na palma `maos.rasengan` segue a mão, lança).
- **Modo Sábio** (`transformacoes.sabio`, I+O ↑ ↑ L, 50 chakra, 60 s, uma vez por fase, prefixo `sabio_`; entrada `sabio_transformar` 50 q invencível,
  fumaça no q4): buffs físico ×1,5, jutsu ×1,6, resistência ×1,35, movimento ×1,25, velocidade ×1,2, alcance ×1,25. Golpes: U Kawazu Kumite (alcance 96 px,
  `fx:jiraiya_kawazu` no alvo) · L Senpō Endan (rajada de 2 bolas maiores) · FJ Combo Sábio · CJ Kebari Senbon (9 agulhas em leque, uma por alvo cada)
  · BJ Gamakumite (chute que lança + kawazu) · FK Investida Sábio (desliza 110 px com superarmadura) · CK Senpō Goemon (4 acertos de fogo, borda na boca)
  · BK Chō Ōdama (esfera na mão erguida, domo `odama_impacto` no q3, quebra defesa).
- **Secretos:** Gamayu Endan (I+O → ↑ L, 55 chakra, 90 s; não no Sábio) = invocação autônoma: Gamabunta abre a boca e segura enquanto a torrente
  `fx:jiraiya_gamayu_endan` (base no chão, borda na boca, q4–q5 por 5 s) + jato `fx:sopro_fogo` da boca até ela; 7 tiques de 22 + final 60 que derruba,
  área de 340 px à frente do sapo; o Jiraiya, se livre, cospe junto (`gamayu_fogo`, tira `katon`). Magen: Gamarinshō (I+O ↓ ↑ L, **só no Sábio**, 50 chakra,
  90 s): `sabio_jutsu` parada no q7 (`seguraTira`), tela escura, `fx:jiraiya_gamarinsho` dos ombros para a frente, paralisia 4 s numa área de 260 px
  (chefe: lentidão).
- **Código novo:** `Status.js` status `oleado` (6 s, ×1,6 no dano de fogo; o 1º fogo explode `fx:explosao_fogo` e consome; poça `fx:jiraiya_oleo_poca`
  sob o alvo). `Invocacao.js`: visual `torrente` (`torrente { chave, escala, segundos, segura, boca { chave, escala, angulo, segura } }`, a boca do
  Gamabunta fica aberta enquanto dura), `donoGolpe` (o dono faz um golpe da ficha no tique), `semAviso` (tique sem novo preparo) e `area.dx`.
- **Provisório / para decidir:** atributos (vida 1100, ataque 112, defesa 24, velocidade 108, chakra 150); duração da Gamarinshō (4 s de paralisia,
  o DESIGN deixa pendente); BJ Gamakumite ficou um chute (o DESIGN pede validar, porque conflita com o U Kawazu Kumite).

### Jiraiya, 2ª rodada (2026-12-14, nota `jiraiya_ajustes_r2_para_frente4.md`)
`testarJiraiya()` **13/13**, console limpo; `testarSecretos('naruto')` 39/39. Pranchas: `jiraiya_golpes_r2_normal.jpg` e `jiraiya_golpes_r2_sabio.jpg` (pasta de notas).
- Todos os golpes recalculados para as tiras novas (mais quadros; acertos nos quadros da nota). Tiras próprias: `combo_sannin`, `oleo`, `invocar`,
  `sabio_kawazu/combo/kebari/gamakumite/investida/goemon/gamarinsho/odama_gigante`. Bocas novas: katon [35,81], óleo [30,77], Senpō Endan [52,80].
- Hari Jizō: explosão `fx:jiraiya_agulhas` (no lugar das 7 agulhas voando). Rasengan: carga `fx:jiraiya_rasengan_carga` na palma q0–q15, empurrão
  q16 com deslize. Gamaken: o sapo `fx:jiraiya_gamaken_sapo` (acerto no q4 da folha). Ōdama: esfera entre as mãos crescendo 0,4→1,0 (campo novo `cresce`).
- Sábio: toda faísca de acerto é `fx:jiraiya_impacto_sabio` (Ōdama fica com `rasengan_impacto`); Kebari em rajada (3×3 agulhas q5–q9); Senpō Endan 3 bolas;
  Goemon 5 acertos com o fogo segurado q6–q14.
- Gamayu Endan: o Jiraiya faz `invocar` (golpe `gamayu_invocar`, selo `fx:jiraiya_invocacao` no q11) e o sapo surge 1 s depois (`invocacao.atraso`).
- Gamarinshō: tira `sabio_gamarinsho`; `fx:jiraiya_gamarinsho_grande` em cada alvo, pulsando enquanto durar a paralisia.
- **2º secreto novo** `odama_gigante` (I+O ↓ → L, **só no Sábio**, 60 chakra, 90 s): `sabio_odama_gigante`, esfera `fx:jiraiya_odama_gigante` acima
  da mão erguida (q1–q14), desce até o chão no q15 e `fx:jiraiya_odama_gigante_impacto` 90 px à frente; 170 de dano (chefe 130), área de 340 px dos
  dois lados, quebra defesa, lança, superarmadura, tela escura.
- Código: `efeitos.js` `fxSegurado` aceita `escalaFn`; `Lutador.js` fxGolpe `cresce: [escala inicial, final, quadros]`; `Invocacao.js` `invocacao.atraso` (s).

## Kisame jogável e chefe da fase 11 (2026-12-14, pedido da Frente 1; nota kisame_para_frente4.md)

- Dados: `data/golpes/kisame.json` (na lista do `index.json`). Técnicas novas em `src/combat/TecnicasKisame.js` (`tubaroes`, `suiroSame`, `devoraProjetil`).
- Passiva: quase todo golpe tem `drenaChakra` (o alvo perde N e o Kisame ganha N/2) e o efeito `fx:kisame_chakra_roubado` no alvo. **Samehada devora** (`samehada {devora, chakra 12}`): na defesa, um projétil de chakra vindo pela frente é comido (+12 de chakra, sem dano). Os físicos (shuriken, kunai, fuuma, senbon, pedra, fio, arpão, teia) passam e são defendidos normalmente.
- Golpes, forma normal:
  - ataque1–3: combo da Samehada.
  - corrida: Samehada ascendente.
  - aéreo: Samehada em queda.
  - U, especial: **Samehada devora** (3 mordidas, rouba 14 de chakra e cura 50% do dano).
  - L, jutsu: **Suikōdan** (tubarão sai da mão no quadro 4 e persegue o alvo pelo chão; derruba).
  - FJ: **Bakusui Shōha** (onda sai da boca no quadro 4, cresce de 0,2 a 1 em 130 px; atravessa, empurra e derruba).
  - CJ: **Goshokuzame** (5 tubarões nascem em volta e mordem o inimigo mais perto, inclusive atrás).
  - BJ: **Mizu Bunshin** (2 clones azulados, `tinta`, que lutam por 10 s e estouram em respingo ao levar golpe).
- **Forma Fusão** (`tubarao`): {defesa}+{chakra}, cima, cima, jutsu. Custa 50 e dura 45 s. Buffs: dano físico ×1,4, resistência ×1,3, movimento ×1,15. Entra pela tira `transformar` (invencível) e sai com `tubarao_fim`. Todos os slots são sobrescritos com tiras `tubarao_*`: garra, mordida, giro da cauda, trombada, mergulho, mordida dupla (rouba e cura), tubarão do rugido, Bakusui pela boca, Goshokuzame e investida submersa.
- **Secreto Suirō Same Odori** (`suiro_same`): {defesa}+{chakra}, baixo, cima, jutsu. Custa 60, recarga 90 s, escurece a tela (0,55). Não sai na forma Fusão (`proibe`).
  - Prende até 3 inimigos à frente (status `amarrado`), cada um numa esfera d'água com 4 tubarões em volta.
  - A cada 14 q os tubarões mordem (12 de dano, roubam 6 de chakra). Duração: 150 q.
  - No fim a esfera estoura, com dano 70, derrubada e arremesso.
  - Durante o golpe a tira segura o quadro 10 (`seguraTira`).
- Núcleo compartilhado (mudança pequena):
  - `Clones.js` ganhou `tinta`, `alpha`, `fxSurge` e `fxEstouro`.
  - `Projetil.js` chama `devoraProjetil` antes de aplicar o acerto.
  - `Lutador.js` liga a técnica.
- **Ajustes da revisão do usuário (2026-12-14, nota kisame_ajustes_frente4.md):**
  - Básicos retemporizados pelas tiras novas: ataque1 7/8/15, ataque2 13/6/15, ataque3 15/14/13, aéreo 8/17/9, especial 20/22/23 com mordidas em 20, 30 e 40.
  - Efeitos de contato trocados:
    - `fx:kisame_corte` no ataque1 e no aéreo (no aéreo, girado 30°);
    - `fx:kisame_corte_subida` na corrida;
    - `fx:kisame_impacto_chao` no ataque2, no chão;
    - `fx:kisame_estocada` no ataque3.
  - Faísca `kisame_faisca` (`fxAcerto`; sem a folha, cai no impacto comum) e `fx:kisame_mordida` no alvo do especial. O `chakra_roubado` saiu dos básicos (o roubo de chakra continua).
  - Fusão com jutsus próprios:
    - L = jato d'água da boca (`jato`, 4 toques, inclinado para baixo; feixe provisório em código até chegar o `fx:kisame_jato`).
    - FJ = Daikōdan (`fx:kisame_daikodan`; até chegar, tubarão de água ×2,6), atravessa a tela, derruba e some num respingo ×2,2.
    - CJ = Senshokuzame, 14 tubarões em leque (`rajada`) que perseguem (`fx:kisame_cardume`; até chegar, tubarão ×0,6).
  - Campos novos no projétil: `escalaReserva` e `fxImpactoEscala` (Projetil.js).
  - Folhas próprias chegaram em 2026-12-14 (faisca, mordida, jato, daikodan, cardume): Daikōdan em escala 1,3 (143 px) com `saidaX` 175; cardume em escala 1; jato esticado da boca. Foto `kisame_folhas_novas.jpg`, `kisame_daikodan.jpg`.
- **Revisão de 2026-12-15:**
  - Senshokuzame sai da boca (`saidaX` 50, `visual {y 72, alcance 120}`: o desenho nasce a ~80 px do chão e desce até a linha da caixa).
  - Secreto novo só da Fusão, **Domínio do Tubarão** (`secretos.dominio_tubarao`, `requer: ["tubarao"]`, comando {defesa}+{chakra}, baixo, baixo, {jutsu}; o Suirō continua no normal):
    - jorro pela boca;
    - a água sobe até o topo da tela e prende todos (`amarrado`);
    - 6 passadas a nado alternando o lado, cada uma numa faixa de profundidade; a última pega todos, derruba e lança;
    - a água baixa; câmera travada enquanto dura.
    - Campo `dominio {...}` (TecnicasKisame.js). Arte da Frente 1 ligada (2026-12-15): tira `tubarao_secreto` (segura o quadro 4 enquanto a água sobe) e `tubarao_nado`; `fx:kisame_jorro` (×1,3, saindo da boca no alto da cabeça), `kisame_superficie` (cópias alternando flipX, água rgb(1,51,151) a 0,5), `kisame_bolhas`, `kisame_rastro` (ponta grossa na cauda) e `kisame_mordida` nos acertos. Foto `kisame_dominio2.jpg`.
- Teste: `tools/testes/kisame_moveset.js` → `testarKisame()` passa **19/19**, sem erros no console. Foto `kisame_dominio.jpg`.
- Fotos na pasta de notas: `kisame_golpes.jpg`, `kisame_golpes2.jpg`, `kisame_bakusui.jpg`, `kisame_ajuste_basicos.jpg`, `kisame_ajuste_fusao.jpg`, `kisame_ajuste_jato.jpg`.

## Testes (uma carga de http://localhost:8090/ SEM `?liberar=tudo`)
comandos 39 · modos 23 · recargas 21 · secretos 37 · status 53 · chefes 33 · eventos 28 · duplas 24 · limpeza 33 · naruto_completo 120 (testes do especial e da saída suave trocados para rendan_final/jutsu_sai) · naruto_moveset 101 · sasuke_moveset 96 · sasuke_selo2 96 · sakura_moveset 78 · iruka_moveset 98.
`simular` nas 10 fases sem erro; o robô vence campo_treinamento, arena_torre e estrada_ondas, mas não as fases difíceis (balanceamento/robô, não P1).

## Decisões do usuário (2026-12-04)
Pulo na carga sai · clones conforme design · custos de chakra atuais ficam (só cooldown novo) · Bola de Fogo queima ·
Kakashi = Shippuden (4.6), depois da Equipe do Som e do Orochimaru.

## Pendente / próximo
1. Naruto feito (Lote 10); Lote 11 (2026-12-04) ligou as tiras do Manto (Fúria, Garra Subterrânea + fx, Varredura, Investida + deslize, Ascensão; naruto_moveset 93, naruto_completo 120). Naruto normal com toda a arte: rendan_final ligado (2026-12-05, inicio 26 = calcanhar no chão, onda_choque por fxGolpe no tique 26). Oiroke com fx:oiroke (2026-12-05, x 16 no chão; deixou de ser provisório). Arremesso de Clone ligado à anim própria arremessar_clone (2026-12-05, fumaça no tique 2; deixou de ser provisório). Investida religada à tira de 56 tiques (2026-12-05: inicio 6, ativo 30 = avanço durante a corrida, recuperacao 20); acertando antes do fim da corrida, pula para a cabeçada (campo novo `investida.quadroAcerto`: posição na lista de quadros da anim; o relógio vai para o fim do ativo e roda só a recuperação). Manto refeito pela Frente 1 (2026-12-05): 7 fx de contato ligados por `fxGolpe` (corte crescente, corte X, anel de choque, soco no chão, estouro da cabeçada, arco de subida + explosão do esmagamento, impacto do mergulho ao pousar); naruto_moveset 101.
2. Movesets na ordem (Naruto, Sasuke, Sakura, Iruka, Dosu, Zaku, Kin, Orochimaru jogável e chefe, e Kakashi Shippuden feitos): demais.
3. Migrar golpes dos inimigos/`_modelos` para `data/golpes/` quando a sessão de inimigos fechar; ligar Gōzu/Meizu como dupla (campo de onda `grupoVida`).
4. Arte pedida à Frente 1 (provisório no código, marcado `// ARTE:`): Gamabunta (chegada, corte, jato de água, salto, pouso) + fx de corte largo,
   jato de água e impacto; silhueta/garras da Fúria da Kyūbi; fx de status (veneno, gelo, zzz, paralisia, molhado, distração); animação `preso`.
5. Juiz sugeriu (menor): `dupla.id` × `parceiro` da spec; `ia_grupo.js` solta ninja com altura 0 (Frente 2).


### Jiraiya, 3ª rodada (2026-12-14, nota `jiraiya_ajustes_r3_para_frente4.md`)
- **Ranjishigami (CJ)**: tira de 20 quadros (14 fps) → 26/26/34, 3 chicotadas nos quadros 26/39/51 (q6, q9, q12 da tira); as 2 primeiras puxam (14 de dano), a última derruba (46). `maos.ranjishigami` com 20 pontos.
- **Kuchiyose: Gamaken (CK)** virou sapo lutador: `gamakenLutador` em `TecnicasJiraiya.js` (novo; ligado em `Lutador.js` como as outras técnicas instantâneas). No tique 16 surge na fumaça (`fx:jiraiya_gamaken_sapo` q0–1) a 120 px à frente; durante 600 quadros (10 s) procura o inimigo mais perto (só lutadores, objetos de cenário ignorados), anda (`gamaken:andar`, 80 px/s) até ~95 px dele e ataca com `gamaken:ataque1`: golpe que desce no q2 (34, atordoa, + arco `fx:jiraiya_gamaken`) e estocada no q8 (44, derruba); recarga de 30 quadros entre ataques. Ergue o escudo (`gamaken:defesa`) quando um inimigo perto começa um golpe (recarga 150). Não é alvo dos inimigos (como os clones do Naruto). Some na fumaça (q6–7) ao fim ou se o dono cair; invocar de novo estoura o anterior. Golpe do Jiraiya: 16/1/41, 30 de chakra, recarga 14 s.
- Teste: `testarJiraiya` 14/14 (novo J8b: anda, ataca ≥ 4 acertos, fumaça, some no tique ~614). Fotos: `jiraiya_golpes_r3.jpg`, `jiraiya_gamaken_lutador.jpg`, `jiraiya_gamaken_entrada.jpg` na pasta de notas.

### Ninja do Som e Ninja da Areia — comuns da invasão (2026-12-14, nota `comuns_som_areia_para_frente4.md`)
- `data/golpes/ninja_som.json` e `ninja_areia.json` (+ `index.json`). Teste: `tools/testes/som_areia.js` → `testarSomAreia()` 9/9 (rode 2× logo após recarregar a página: a 1ª pode pegar o lutador antigo).
- **Som**: Grito sonoro (jutsu, `grito_sonoro`) 10/20/14, `fx:som_grito` na boca (35, 66), atordoa 40 q, 10 de dano, **recarga 7 s** (`cooldown`), sem faísca de acerto. Kunai em zigue-zague (especial) 4/14/20, 2 cortes (quadros 4 e 15), avanço 80 px com **`zigueY { amplitude 14, ciclos 1 }`** (campo novo do `Lutador`, junto do `avancoExato`: sobe e desce ±14 na profundidade). IA: colado, `flanco`, até 3 atacando, grito a ≤ 60 px, zigue-zague de 60–150 px. Distância média medida ~69 px.
- **Areia**: Rajada de vento (jutsu, `rajada_vento`) 15/18/14, empurra 75 px sem derrubar, recarga 6 s, `sopro { desvia, duracao 18, semDesenho }` devolve projéteis comuns (kunai; shuriken que atravessa não volta, regra do sopro do Zaku); `sopro.semDesenho` é novo (TecnicasZaku.js: não desenha a corrente padrão). Folha `fx:areia_vento_rajada` em x 15 (a folha tem 35 px vazios à esquerda). Areia nos olhos (especial) 13/8/16, lentidão 3 s (×0,5) com `fx:areia_cegueira` na cabeça (`enquantoStatus: lentidao`). IA: meia distância (`fogeColado` 75 px, recua depois dos golpes), areia de 70–130 px. Distância média medida ~107 px.
- Fotos: `som_golpes.jpg`, `areia_golpes.jpg`, `areia_rajada.jpg` na pasta de notas.


### Tsunade (2026-12-15, nota `tsunade_para_frente4.md` da Frente 1)
- Golpes em `data/golpes/tsunade.json` (+ `index.json`); técnicas em `src/combat/TecnicasTsunade.js` (ligada no `Lutador.tecnicaInstantanea`).
- Básicos: jab, chute giratório, soco no chão (Ōkashō pequeno ×0,6, derruba), ombrada, chute aéreo.
- U Ōkashō (tira `okasho`): explosão no punho + fenda à frente; acerta até ~190 px na faixa e derruba.
- L Kuchiyose: Katsuyu (tira `katsuyu`): lesma nasce 70 px à frente, fica 6 s; a cada 2 s vira para o inimigo, cospe ácido (dano + veneno, `fx:tsunade_acido`) e cura 3% da Tsunade/aliados perto.
- FJ Investida de Chakra (corrida_ataque com deslize); CJ Chute do Céu (aereo com pulinho, Ōkashō ×0,8 na descida); BJ Shōsen: Cura (+15%, `fx:tsunade_cura` nas mãos).
- Forma Byakugō no In (`{defesa}+{chakra}, baixo, baixo`): 60 de chakra, 15 s, recarga 45 s, regen 25 vida/s, armadura 40, entra por `transformar` e sai por `byakugo_fim`; básicos e Ōkashō forte com as tiras `byakugo_*`.
- Secretos (escurecem): Tsūtenkyaku (frente, baixo, jutsu; fora da forma) — calcanhar racha a tela (fendas ×2 para os dois lados, Ōkashō ×1,6), atordoa todo mundo no chão (quem está no ar escapa), Katsuyu gigante atrás dela cospe ácido em toda a frente (2º acerto: veneno, derruba, lança). Tsūtenkyaku do Byakugō (baixo, frente, jutsu; só na forma, tira `byakugo_secreto`, mais forte).
- Teste `tools/testes/tsunade_moveset.js` → **15/15**, console limpo. Fotos `tsunade_golpes1.jpg`, `tsunade_golpes2.jpg`, `tsunade_fendas.jpg`.
- **Rodada 2 (2026-12-15, nota `tsunade_rodada2_pedido_frente4.md`)** — antigos em `data/golpes/_antigo/tsunade_rodada1_2026-12-15.json` e `src/combat/_antigo/TecnicasTsunade_rodada1.js`:
  - Chute do Céu: tira `chute_ceu` (quadro 2 segurado no ar), pico z 70 (era 48; a tira já sobe ~100 px), impacto no tique 32 com cratera ×1,6 + Ōkashō ×1,6 + fenda ×2.
  - Tsūtenkyaku: tira `secreto` de 19 quadros. A técnica nasce quando a palma toca o chão (tique 18): selo de invocação, fumaça grande e Katsuyu gigante parada atrás; salto (pico z 90), impacto 37 quadros depois (cratera ×2, fendas ×2,4, tremor 0,03) e só então a lesma empina e cospe (`invocar`, `impacto`).
  - Byakugō: combo J×5 (jab+direto, joelhada, uppercut, cotovelada, martelo no chão com cratera, derruba); corrida = joelhada voadora, aéreo = martelo duplo, especial = Ōkashō ascendente (pico z 70) — todos pelas tiras `byakugo_*` novas.
  - Secreto do Byakugō trocado: **Rajada do Byakugō** (`rajada_byakugo`, baixo, frente, jutsu; golpe `rajada {}`): avança com 10 socos (faíscas de Ōkashō), soco final ×2,2 com cratera e fendas (derruba, lança 280) e duas Katsuyu pequenas que curam 10%. Sem lesma gigante.
  - Teste 15/15 (T5 confere a altura, T7 ataque4/5/corrida/especial, T9 Rajada), combo 1→5 conferido, console limpo. Fotos `tsunade_r2_a.jpg`, `tsunade_r2_b.jpg`.
  - Invocação da gigante trocada pela folha `fx:tsunade_katsuyu_invocacao` da Frente 1 (8 quadros, 6 tiques cada, comandados pelo código; o quadro 7 emenda direto no quadro 0 da `fx:tsunade_katsuyu_gigante`). Sai o par selo_kuchiyose + fumaca_grande. T6 confere a invocação; 15/15, console limpo. Foto `tsunade_r2_invocacao.jpg`.
- **Rodada 3 (2026-12-15, nota `tsunade_rodada3_secretos_frente4.md`): os 2 secretos refeitos** (antigos em `_antigo/*rodada2*`):
  - Técnica nova `Agendado` + `roteiro: [[quadro, tiques], ...]` em TecnicasTsunade.js: os secretos comandam a tira do corpo quadro a quadro (seguram carga e impacto, laço dos socos), e o z vem do `alturaGolpe` com o mesmo relógio (golpe `inicio 1`). Clarão branco pelo relógio da técnica (tween ficava preso na pausa de impacto).
  - Tsūtenkyaku (~5 s, 304 tiques): invocação (palma no quadro 3), carga de ~1,3 s com tremor e fendas pequenas, super salto que sai pelo topo (z 420) com a marca da queda crescendo no chão, machado de calcanhar e impacto no tique 219: impacto colossal + paredes de rocha para os 2 lados + cratera + fendas + clarão + tremor 0,045; derruba todos no chão na tela. Ajoelhada enquanto a Katsuyu gigante cospe.
  - Rajada do Byakugō (~4,6 s): poder (`fx:tsunade_byakugo_poder`), 10 socos avançando 120 px (quem leva soco é arrastado à frente dela), socão no quadro 18 (empurra 130 e deixa tonto 100), salto até z 170 e martelo duplo no quadro 32: impacto colossal, 2 anéis de paredes de rocha para cada lado, 6 fendas, clarão, tremor 0,06; acerta TODOS na tela (até no ar), derruba e lança. Katsuyu curam 10% no fim.
  - Teste 15/15 (T6 confere invocação, ondas e impacto colossal; T9 = 10 socos + socão + martelo), console limpo. Fotos `tsunade_r3_tsuten.jpg`, `tsunade_r3_rajada.jpg`, `tsunade_r3_impactos.jpg`.
- **Naruto, tira nova `rasengan_correr` (2026-12-15, Frente 1):** `golpes.sequencia_baixo_pulo.corrida` passou para a mão esticada à frente: `ponto [44,56]`, `pontos` com 8 entradas (x 44, 2 px à frente da palma medida). Backup em `data/golpes/_antigo/naruto_antes_rasengan_correr_v2_2026-12-15.json`; foto `naruto_rasengan_correr_v2.jpg`.
- **Naruto rodada 2 (2026-12-15, tiras novas da Frente 1)** — backup `data/golpes/_antigo/naruto_rodada1_2026-12-15.json`:
  - Rendan (especial): inicio 62 / ativo 6 / rec 30; animTroca rendan_salto no 4 e rendan_queda no 41; alturaGolpe `[[0,0],[17,0],[30,110],[41,130],[50,110],[57,50],[62,0]]`; clones do cerco com `chute_cima` (acertoEm 14, duracao 40).
  - giro_baixo: `rastro: false` + `fx:naruto_rasteira` no chão (quadro 8). giro_ar ativo 21 (uma volta). Uppercut do clone: acertoEm 14, duracao 42. Arremesso de clone: inicio 27. Sapo: inicio 42. Rasengan na corrida: pontos x 51 (palma direita à frente).
  - Oiroke: henge novo; fumaça no quadro 9 (troca para Naruko) e fumacaFim 79; inicio 14 / ativo 50 / rec 22.
  - Gamabunta: `invocacao.atraso 1.45` + golpe `gamabunta_invocar` (tira invocar_grande, superarmadura) pelo `donoGolpe`; o sapo sai na fumaça depois da palma no chão.
  - Kyūbi: `fxAura fx:naruto_aura_kyubi` (alpha 0.75), entrada `kyubi_ativar` (49 q), movimento 1.3 e velAtaque 1.2.
  - Testes: `testarMoveset` 101/101, `testarNinja` 122/122 (S3 e o teste do Rendan atualizados), console limpo. Fotos `naruto_r2_a.jpg` / `naruto_r2_b.jpg`.
- **Naruto: combos maiores (2026-12-15)** — backup `data/golpes/_antigo/naruto_antes_combos_2026-12-15.json` e `src/combat/_antigo/Lutador_antes_amp_golpes_2026-12-15.js`:
  - Núcleo de combate: amplificação pode ter `golpes` (mesmo formato das formas, com `base`), aplicados por cima dos normais em `recalcularDef` só quando não há forma.
  - Chakra da Kyūbi = J×5: ataque3 sem derrubar → ataque4 "Chute giratório" (tira ataque4, inicio 10) → ataque5 "Uppercut da Kyūbi" (tira gancho, inicio 20, derruba + lanca 380).
  - Manto da Raposa (k1) = J×7: Garra dupla sem derrubar → Bote da garra (k1_aereo_soco) → Rasteira da cauda (k1_giro_baixo) → Garra no chão (k1_garra_chao, cratera) → Ascensão da garra (k1_ascensao, derruba + lanca 420). Golpes 4–7 com `avanco` para o alvo empurrado continuar na caixa.
  - Testes: todos os golpes acertam o boneco, só o último derruba; sem amp o combo segue de 3. `testarMoveset` sem falhas, `testarNinja` 122/122, console limpo. Fotos `naruto_combo_kyubi.jpg` / `naruto_combo_manto.jpg`.
- **Kyūbi: efeitos vermelhos (2026-12-15)** — backups `src/combat/_antigo/efeitos_antes_corfx_2026-12-15.js` e `Lutador_antes_corfx_2026-12-15.js`. Campo novo `corFx` na amplificação (`{ "cinza": true, "brilho": 1.5, "tint": "#ff6a33" }` na Kyūbi): enquanto ela dura, todo efeito criado pelo golpe do lutador (rastro, fxGolpe, fumaça, faísca e poeira do acerto) passa por uma matriz de cor (luminância × tint) e sai vermelho-laranja. `Lutador.comCorFx` põe `scene.corFx` em `usarGolpe` e no tique do golpe; `efeitos.aplicarCorFx` usa em `tocarFx`/`fxSegurado`. Também aceita `matiz` (gira o tom). Foto `naruto_kyubi_vermelho.jpg`; `testarMoveset` sem falhas, console limpo.
- **Manto: golpes 4–7 com tiras novas (2026-12-15)** — backup `data/golpes/_antigo/naruto_antes_manto_tiras_novas_2026-12-15.json`. ataque4 "Garra ascendente" (k1_garra_subida, inicio 9, fx:manto_arco_subida no chão à frente) → ataque5 "Varredura da cauda" (k1_giro_cauda, inicio 11, ativo 11, caixa de -10 a 72) → ataque6 "Empurrão da raposa" (k1_empurrao, inicio 9, fx:manto_estouro_cabecada nas mãos) → ataque7 "Esmagamento da raposa" (k1_esmagar, inicio 29, manto_explosao_chao + manto_impacto_chao, derruba + lanca 420, tremor 0.02). Todos `rastro: false`. Os 7 acertam o boneco, só o último derruba; console limpo. Foto `naruto_manto_4a7.jpg`.
- **Kakashi: combo próprio no Sharingan (J×5) e no Mangekyō (J×6) (2026-12-15)** — backups `data/golpes/_antigo/kakashi_antes_combos_amp_2026-12-15.json` e `src/combat/_antigo/Lutador_antes_viraParaAlvo_2026-12-15.js`. `amplificacoes.sharingan.golpes` e `amplificacoes.mangekyo.golpes` trocam o combo J inteiro (tiras novas `sharingan_c1..c5` e `mangekyo_c1..c6`; nada de ataque1–3).
  - Sharingan: um-dois (2 acertos) → rasteira baixa → corte de kunai → joelhada + cotovelo (2 acertos) → **Chidori** (carga na cintura com `brilho` chidori preso à palma por quadro, estocada com avanço 30, `chidori_rastro` + `chidori_impacto` no alvo, derruba, empurrão 60, elemento raio).
  - Mangekyō: palma → chute alto → **atravessa o alvo** (invencível até o quadro 9, `deslizeInicial` com `parar` negativo: sai ~45 px atrás dele, `kamui_portal` pequeno na partida, soco giratório para trás) → kunais em X (vira para o alvo) → chute giratório no ar → **Kamui** (mão fixa, 3 acertos, `kamui_portal` no 1º e `kamui` no último, derruba).
  - Campo novo de golpe `viraParaAlvo: true`: ao começar o golpe o dono vira para o inimigo mais perto na faixa (usado depois de atravessar o alvo).
  - Testes: todos os acertos entram no boneco, só o golpe final derruba; console limpo. Fotos `kakashi_combo_sharingan.jpg` / `kakashi_combo_mangekyo.jpg` na pasta de notas.
- **Sasuke e Lee: combo próprio em cada forma (2026-12-15)** — backups `data/golpes/_antigo/sasuke_antes_combos_formas_2026-12-15.json` e `rock_lee_antes_combo_p5_2026-12-15.json`. Tempos tirados das tiras (quadros ativos da Frente 1 → `inicio/ativo/recuperacao`). Gerador: `scratchpad/combos_sasuke_lee.py` (não fica no projeto).
  - Sasuke Sharingan (amp) J×5: soco reto → rasteira → chute alto girando → kunai (`fx:corte` no alvo) → chute voador (derruba, `fx:impacto_forte`).
  - Sasuke Selo 1 (amp) J×7: soco pesado → backfist (2 acertos, q1 e q4) → joelhada → chute frontal → machado (`fx:rachadura` pequena) → cotovelada avançando 24 px → martelo (derruba, `fx:onda_choque`). `corFx` roxo (`#b46bff`) nas faíscas. As folhas `chama_maldita`/`selo_aura` foram tiradas do acerto: são de laço e ficavam presas no alvo.
  - Sasuke Selo 2 (forma `s2_`) J×7: soco duplo (2 acertos) → garra varrendo (alcance 110) → asas em garra → giro 360° (caixa dos dois lados, 2 acertos) → joelhada com asas → chute de subida (lança 340) → esmagamento (`esmaga` pega o alvo no ar, derruba, onda de choque + rachadura).
  - Lee Quinto Portão (forma `p5_`) J×9: troca os antigos ataque1–4. Os golpes 2, 4, 6 e 8 têm `surge` `lado: costas` + `qualquerLado` no quadro 0: ele some e reaparece do outro lado do alvo a cada 2 golpes (com os efeitos `lee_teleporte_saida/chegada`). Rastros soco/chute/giro/subida, faísca `lee_impacto_p5`. O 8 lança, o 9 esmaga o alvo no ar (`fx:lee_impacto_chao`).
  - Testes: todos os acertos entram no boneco; Sharingan e Selo 1 do Sasuke só derrubam no fim; Selo 2 e Lee lançam no penúltimo e esmagam no último; console limpo. Fotos `sasuke_combo_sharingan.jpg`, `sasuke_combo_selo1.jpg`, `sasuke_combo_selo2.jpg`, `lee_combo_portoes.jpg` na pasta de notas.
- **Chōji Borboleta e Itachi Mangekyō: combo J×9 (2026-12-15).**
  - **Chōji, `transformacoes.borboleta.golpes` ataque1..9** (`borboleta_combo1..9`):
    - os golpes 2, 4, 6 e 8 usam `surge` (some e reaparece nas costas do alvo, como o Lee Portões);
    - `fx:choji_borboleta_punho_chakra` / `braco_chakra` no acerto;
    - o 3º golpe acerta 2 vezes;
    - o 8º atordoa (45 q), em vez de lançar, para o finalizador alcançar;
    - o 9º (soco-bomba) derruba e lança 380, com `explosao_chao`.
  - **Itachi, `amplificacoes.mangekyo.golpes` ataque1..9** (`mangekyo_c1..9`):
    - o corpo só faz o gesto; cada golpe toca um braço do Susanoo como `fxGolpe` provisório: as tiras `itachi:susanoo_esq_soco` / `_garra` / `_agarrar` atrás do corpo, seguindo o Itachi, a partir de `inicio − 11` (o soco da tira cai no acerto);
    - caixas longas (x10, l100–130, alturaMax 140–160);
    - o 6º acerta 3 vezes e o 8º acerta 2;
    - o 5º tem rachadura;
    - o 9º derruba, com onda de choque e rachadura;
    - quando a Frente 1 mandar os braços novos, trocar só a `chave` no fxGolpe.
- **Lote 1 dos combos das ativações (2026-12-15).** Cada ativação troca a cadeia J inteira, e a cadeia nova é mais longa que a base:
  - **Naruto, Chakra da Kyūbi (amp `kyubi`), J×5:** `kyubi_c1` → `kyubi_c2` → chute giratório (anim `ataque4`) → `kyubi_c1` com atordoamento → `kyubi_c3`, que lança e derruba. Os golpes 3 e 4 trocam pelas tiras inéditas quando a Frente 1 mandar mais 2.
  - **Neji, Byakugan, J×5:** `byakugan_c1..5` com `palma_impacto`; o c3 acerta 2 vezes; o c5 derruba com empurrão 70.
  - **Itachi, Sharingan, J×5:** `sharingan_c1..5`; o c1 acerta 2 vezes; o c3 tem corte; o c5 (joelhada voadora) derruba.
  - **Lee, Pesos (amplificação permanente), J×5,** e **1º Portão, J×6:** o p1_c1 acerta 3 vezes, o c3 atordoa, o c4 acerta 2 vezes e o c6 derruba com rachadura.
  - **Chōji, pílula verde, J×5:** `verde_c1..5`; o c5 derruba com onda de choque.
  - **Código:** `Lutador.recalcularDef` passou a usar também os `golpes` de uma amplificação **permanente** quando não há temporária com golpes. Backup em `src/combat/_antigo/Lutador_antes_perm_golpes_2026-12-15.js`.
  - **Teste:** `tools/testes/checar_combo.js` (`checarCombo([modos])`).
- **Lote 2 (último) dos combos das ativações (2026-12-15).** Em todas as cadeias, só o último golpe derruba. Onde a arte pedia "lança" no meio da cadeia, o golpe atordoa: o lançamento exige derrubar.
  - **Hinata, Byakugan, J×5:** `hinata_palma_impacto`; o c2 acerta 2 vezes; o c5 derruba com empurrão 70.
  - **Chōji, pílula amarela, J×6:** c4 e c6 com alcance maior; o c6 derruba com impacto e onda de choque.
  - **Kiba, Shikyaku, J×5:** `kiba_garra`; o c5 gira e acerta dos dois lados (caixa x −56, l112).
  - **Kiba, Jūjin, J×6:** o c4 atordoa; o c6 (pouso) derruba com rachadura.
  - **Kabuto, Bisturi, J×5:** `kabuto_corte_x`; o c5 acerta 2 vezes e derruba. Os pontos de mão de `bisturi_c1..5` foram medidos na frente da silhueta e acertados à mão nos quadros 1 e 2 do c3, em `maos` de `data/golpes/kabuto.json`, para o `bisturiMao` acompanhar a mão.
  - **Sakura, Controle, J×5:** o c3 tem rachadura pequena; o c5 tem impacto e rachadura.
  - **Shikamaru, Concentração, J×5:** cortes de kunai; o c5 derruba.
  - **Zabuza, Kirigakure, J×5:** caixas de 110–140; `corte_espada_grande`; o c5 tem rachadura.
  - **Orochimaru, Regeneração, J×5:** o c5 morde (`orochimaru_mordida`) e derruba.
  - **Jiraiya Sábio, Kisame Tubarão e Tsunade Byakugō, J×7:** a cadeia antiga continua e ganha `sabio_c4..7` / `tubarao_c4..7` / `byakugo_c6..7`. O antigo último golpe deixou de derrubar (`derruba: false`, empurrão até 8).
  - **Naruto Kyūbi:** o golpe 4 usa a tira nova kyubi_c4 (garra dupla, atordoa) no lugar de repetir a kyubi_c1 (2026-12-15).
  - **Itachi Mangekyō:** os 9 golpes usam os braços isolados `fx:susanoo_braco_*` (soco, garra, agarrar, martelo, gancho); o esqueleto inteiro ficou só no Susanoo. O braço nasce 8 tiques antes do ativo; o c8 tem 2 braços e o c9 2 martelos (2026-12-15).
  - **Sasuke Selo 2:** o combo J×7 usa os efeitos `fx:s2_*` (com `corPropria`: a folha mantém a própria cor). `corFxAtiva()` também lê o `corFx` da forma; o selo2 tem corFx roxo, então rastro e poeira saem roxos (2026-12-15).
  - **Escala dos genin (Frente 1, 2026-12-15):** os efeitos fixos no corpo do Dosu foram multiplicados por 0.86 para acompanhar desenho.escala. As caixas não mudam e os pontos de mão já levam a escala.
  - **Altura do anime (2026-12-15):** `Lutador.kEsc()` multiplica os pontos fixos no corpo por `desenho.escala / escalaFx` (ver CONTRATOS). O Dosu tem `escalaFx` 0.86. Conferido no jogo com o Itachi (1.16) e o Kisame (1.23).
  - **Caixas de golpe x escala (2026-12-15):** segundo a Frente 1, o usuário decidiu manter o alcance e a altura das caixas no tamanho padrão, sem acompanhar desenho.escala, "para não interferir nas configurações já estabelecidas".
  - **Escala do anime desfeita (2026-12-15):** a Frente 1 voltou desenho.escala dos 29 ao valor anterior (todos 1, exceto Sasuke 1.05, Hinata 1.07, Kiba 1.04, Kin 0.88, Zaku 0.86, Dosu 0.86). `kEsc()` continua; com o Dosu em 0.86 e escalaFx 0.86, os efeitos dele ficam como eram.
  - **Jirōbō (2026-12-15):** golpes ligados.
    - **Forma normal:** J×3; U Domo; L Absorção (4 acertos, cura e drena); FJ Rakan Ken; CJ Lança de Terra (pedra em arco); BJ Pisão (onda no chão + rachadura); FK Investida do Ombro (superarmadura); secreto Muralha que Engole.
    - **Selo 2:** passos baixo, baixo, com 30% de vida ou menos. J×5 (c5 quebra a guarda); U Rakan Ken nível 2; secreto Prisão do Golem (passos cima, cima, J, só no Selo 2).
    - **Chefe:** vida 1400; aos 30% vira o Selo 2 com a vida cheia (`ia.segundaForma`).
    - **Teste:** `tools/testes/jirobo_moveset.js` passou 13/13.
    - **Pendente:** os efeitos de terra são provisórios em código. Quando vierem as folhas da Frente 1, ligar `fx` em cada bloco e o `sprite` da pedra.
  - **Kidōmaru (2026-12-15):** golpes ligados.
    - **Forma normal:** J×4 (2+2+2 socos e chute que derruba); U Kumo Shibari (teia que prende 2 s); L Kunai de Ouro (3 em leque); FJ Chuva de Ouro (6); CJ Salto da Aranha (pula e cospe teia para baixo); BJ Armadura de Ouro (8 s de armadura 45, resistência ×1.4, corpo piscando dourado); FK Agarrão de seis braços (3 acertos, o último derruba); secreto Invocação da Aranha Gigante (a aranha cai atrás dele, cospe a teia gigante, chuva de filhotes e a última leva derruba todos os presos).
    - **Selo 2:** passos baixo, baixo, com 30% de vida ou menos. J×6 (fecha com pisão que racha o chão); U Kumosenkyū Suzaku (flecha que atravessa todos na linha); secreto Flecha Guiada (passos cima, cima, J, só no Selo 2: 2 flechas retas e a 3ª guiada por fio que explode em ouro).
    - **Chefe:** vida 1300; aos 30% vira o Selo 2 com a vida cheia (`ia.segundaForma`). Testado: entra pela tira `transformar`, cura para 1300 e usa os golpes de nível 2.
    - **Teste:** `tools/testes/kidomaru_moveset.js` passou 14/14, console limpo. Fotos `kidomaru_normal/aranha/selo2.jpg` em `efeitos personagens/`.
    - **Pendente:** ouro, teia e flecha são provisórios em código (`TecnicasKidomaru.js`); a aranha usa a arte do inimigo `aranha_gigante`.
    - **Ajuste de tempos (pedido da Frente 1):** Chuva de Ouro solta no quadro 5 (início 25) e a flecha Suzaku no quadro 8, depois do segurar (início 61). Bateria seguiu 14/14.
  - **Sakon e Ukon (2026-12-15):** golpes ligados.
    - **Forma normal:** J×4 (soco do Sakon, soco do Ukon, chute do Sakon, chute do Ukon que derruba); U Tarenken (6 acertos, o último derruba); L Kunai invocados (2); FJ Chute duplo (2 acertos); CJ Cabeçada do Ukon (pega no ar e lança); BJ Rasteira; FK Investida dupla (desliza 90 px, 2 acertos); secreto Kuchiyose: Rashōmon (portão sobe à frente, esmaga quem está em cima, apaga projéteis inimigos e barra a passagem por 4 s).
    - **Selo 2:** passos baixo, baixo, com 30% de vida ou menos. J×6 (c4 acerta dos dois lados; c6 palmas duplas que lançam); U2 Separação (o Ukon sai e luta sozinho 8 s com as tiras `selo2_*`, por `clones` modo lutar); secreto 2 Parasita (cima, cima, J: o Ukon entra no alvo, que fica lento e leva dano contínuo; o soco do Sakon acerta o Ukon dentro dele, 130 de base). L/FJ/CJ/BJ/FK usam tiras `selo2_*` para não voltar à pele normal.
    - **Chefe:** vida 1300; aos 30% vira o Selo 2 com a vida cheia (testado, usa a Separação como inimigo).
    - **Teste:** `tools/testes/sakon_moveset.js` passou 15/15, console limpo. Fotos `sakon_normal/rashomon/selo2/parasita.jpg` em `efeitos personagens/`.
    - **Pendente:** o portão e a fusão do Ukon são provisórios em código (`TecnicasSakon.js`); trocar pelas folhas do ChatGPT quando chegarem.
  - **Tayuya (2026-12-15):** golpes ligados.
    - **Forma normal:** J×3 (flauta, chute alto, flautada de choque que derruba); U Invocação dos 3 Doki (saem do chão, andam até o inimigo e batem por 5 s enquanto ela não leva golpe; a cada 3 pancadas somadas uma derruba); L Melodia Demoníaca (onda que deixa tonto); FJ Correntes de Som (prendem o inimigo mais perto à frente, até 260 px); CJ Flautada aérea (salta e lança); BJ Doki pisão (um Doki, uma pancada que derruba); FK Deslize com chute; secreto Vermes Espirituais (os 3 Doki soltam vermes que prendem, comem vida e chakra, e o fim derruba).
    - **Selo 2:** passos baixo, baixo, com 30% de vida ou menos. J×5 (selo2_c1..c5, o sopro final derruba); U2 Ilusão Harmônica (tela escurece, notas giram, alvo tonto e se desfazendo, acorde final derruba); secreto 2 Dança dos Doki (cima, cima, J: os Doki nascem em volta do alvo, batem em sequência e soltam os vermes). L/FJ usam selo2_melodia e BJ usa selo2_c5.
    - **Chefe:** vida 1200; aos 30% vira o Selo 2 com a vida cheia (testado).
    - **Teste:** `tools/testes/tayuya_moveset.js` passou 15/15, console limpo. Fotos `tayuya_normal/doki/vermes/selo2.jpg` em `efeitos personagens/`.
    - **Pendente:** Doki, correntes, vermes e notas são provisórios em código (`TecnicasTayuya.js`); trocar pela arte dos Doki e pelas folhas fx:tayu_notas/correntes/vermes.
  - **Kimimaro (2026-12-15):** golpes ligados.
    - **Forma normal:** J×5 (palma, cotovelada de osso, joelhada, giro dos ombros, palma dupla que derruba); FK corrida = estocada de osso; U Tsubaki no Mai (3 cortes de espada, o último derruba); L Teshi Sendan (2 rajadas de balas de osso, não derrubam); FJ Yanagi no Mai (ossos giram em volta e cortam dos dois lados); CJ Karamatsu no Mai (contra-ataque com superarmadura, pega quem está no ar e lança); BJ Lâminas do chão (fila de 5 lâminas de osso brota à frente); FK Investida da espada; secreto Sawarabi no Mai (cima, baixo, L: escurece e a floresta de ossos brota dos pés dele e se espalha pela tela inteira, à frente e atrás).
    - **Selo 2:** passos baixo, baixo, com 30% de vida ou menos. J×7 (selo2_c1..c7, o golpe de cima final derruba); U2 Tessenka no Mai: Tsuru (chicote de vértebras de 170 px, 3 acertos); secreto 2 Tessenka no Mai: Hana (cima, cima, L: carrega a broca e cruza a tela acertando todos na fila, 170 de dano). L usa selo2_c6, FJ selo2_c2 com Yanagi, CJ selo2_c3, BJ selo2_c7 com 7 lâminas, FK selo2_corrida_ataque.
    - **Chefe:** vida 1500; aos 30% vira o Selo 2 com a vida cheia (testado: usou os golpes das duas formas).
    - **Correção geral (Lutador.js):** a forma deixava de avermelhar o corpo só quando o golpe usava o nome normal (`c2`, que o prefixo vira `selo2_c2`). Golpe que já pedia a tira da forma pelo nome inteiro ficava rosado. Agora não fica mais (`tiraDaForma`). Isso vale para todos os Selos 2, inclusive Kidōmaru, Sakon e Tayuya.
    - **Teste:** `tools/testes/kimimaro_moveset.js` passou 16/16, console limpo. Fotos `kimimaro_normal/sawarabi/selo2.jpg` em `efeitos personagens/`.
    - ~~Pendente: ossos provisórios em código~~ → trocados pelas folhas (ver o item abaixo).
  - **Folhas de efeito do Quarteto do Som + Kimimaro ligadas (2026-12-15)**, as 23 da Frente 1 (`data/fx/assets.json`, todas olhando para a direita, espelhadas pelo olhar). O desenho em código fica só como reserva quando a folha não existe. Backups em `src/combat/_antigo/Tecnicas<Id>_provisorio_2026-12-15.js`.
    - **Kimimaro:** `kimi_bala` (Teshi Sendan), `kimi_corte` (Tsubaki ×3 e c4 do Selo 2), `kimi_yanagi` + `kimi_espinhos` (Yanagi, Karamatsu), `kimi_ossos_chao` (fileira de lâminas, uma folha a cada ~130 px), `kimi_floresta` (Sawarabi em 2 fileiras espaçadas, sem cobrir o Kimimaro), `kimi_broca` (Hana). Teste 17/17.
    - **Jirōbō:** `jiro_cupula` (Domo, segura q3–4 até desabar), `jiro_muralha` (segura q2 até esmagar), `jiro_golem` (segura q3, soco no fim), `jiro_bloco` (projétil do CJ), `jiro_pisao` (BJ), `jiro_drenar` (fios de dreno entre o alvo e o Jirōbō). Teste 13/13.
    - **Kidōmaru:** `kido_teia` (U e CJ, com `trecho` entra 0–1 / laço 2–5; na aranha gigante a bola voa com o q0 e a rede abre sobre o ponto e sobre cada preso), `kido_kunai_ouro` (L e FJ), `kido_flecha` (Suzaku e as 3 flechas do secreto, gira com o voo), `kido_explosao_ouro` (flecha guiada). Teste 14/14.
    - **Sakon:** `sakon_rashomon` (base, escala 0.85, segura q3–4 pela duração e quebra em q5–6), `sakon_tarenken` (U Tarenken 2×, e o soco final do Parasita). Teste 15/15.
    - **Tayuya:** `tayu_doki` (os Doki do U, do BJ, dos Vermes e da Dança: q0–2 sobem, q3 parado, q4 ergue, q5–6 pancada, q7 volta), `tayu_vermes` (da cara do Doki até o alvo, esticando), `tayu_correntes` (segura q3–4 enquanto amarrado, arrebenta no fim) + `tayu_notas` girando em cima, `tayu_notas` também é a Melodia (L). Teste 15/15.
    - Fotos: `efeitos personagens/<id>_fx_*.jpg`.
  - **Ajustes pedidos pela Frente 1 após a gravação (2026-12-15):**
    - **Véu dos secretos:** a classe `Base` (`TecnicasSupremos.js`) agora marca `mantemEscuro = secretoId` em toda técnica nascida de um secreto. O cenário fica escuro enquanto a técnica estiver viva (Rashōmon de pé, flechas até a explosão, Sawarabi, aranha), não só durante a pose do golpe. Vale para todos os personagens que usam `Base`.
    - **Sakon CJ (Cabeçada do Ukon):** caixa `x -10, largura 72`, acerta de 20 a 70 px (antes parava em 40). **Kimimaro CJ (Karamatsu):** caixa `x -60, largura 124`, acerta os 3 golpes até 60 px.
    - **Jirōbō CJ (Lança de Terra):** `projetil.mira {max 320}` e `alturaMax 56`. O bloco cai em cima do inimigo à frente (testado de 50 a 260 px); sem alvo, cai a ~180 px.
    - Testes: Sakon 15/15, Jirōbō 13/13, Kimimaro 17/17, Kidōmaru 14/14, console limpo.
  - **Rodada 2 do usuário (2026-12-15, lista em `docs/revisao_jutsus/quarteto_ajustes_rodada2.md`), parte de código.** Backups em `src/combat/_antigo/Tecnicas<Id>_antes_rodada2_2026-12-15.js`, `data/golpes/_antigo/<id>_antes_rodada2_2026-12-15.json` e `src/combat/_antigo/Lutador_antes_selo1_2026-12-15.js`.
    - **Selo nível 1 nos 5** (`transformacoes.selo1`): Defesa+Chakra, ↓; 20 de chakra; só com vida ≤ 60%; 45 s; recarga 45 s; buffs leves (~1,1). Entrada `selo1_transformar` (48 quadros, invencível), saída `selo1_fim` (30 q). Combo J novo, um golpe a mais que o normal: Kimimaro 6, Jirōbō 4, Kidōmaru 5, Sakon 5, Tayuya 4 (`selo1_c1..cN`, o último derruba). O Selo 2 (↓↓) liga direto do Selo 1. Até a arte chegar valem as tiras normais (`FALLBACK_ANIM`: `selo1_c1..c6`, `selo1_transformar → jutsu`, `selo1_fim → pouso`) e o corpo pisca vermelho.
    - **Kimimaro:** Sawarabi brota ossos sob CADA inimigo do mapa (`sobAlvos`, atraso pela distância até 36 q). Hana (Selo 2): a broca aparece no braço e ele investe de uma borda à outra da tela 3 vezes acertando todos que cruza; a última ida derruba (`hanaInvestida`).
    - **Jirōbō:** Domo grande (raio 90, prende todos dentro, drena e desaba sobre todos). Lança de Terra: o bloco sobe do chão ao lado da mão, grande (escala 1,7), e voa em arco no inimigo à frente (`lancaTerra`). Muralha que Engole maior (abre 130, altura 170). Selo 2 secreto virou a Pedra do Tamanho do Mapa (`pedraGigante`: ergue, voa e esmaga toda a tela; espera a folha `fx:jiro_pedra_gigante`, sem ela é desenhada em código).
    - **Kidōmaru:** teia sai da boca (`projetil.saida: "boca"`), kunai e chuva de ouro saem das mãos (`"mao"`); marcar `bocas`/`maos` quando a arte nova chegar. Aranha Gigante fica 10 s (`fica 600`) cuspindo teia no inimigo mais perto a cada 100 q e soltando filhotes; uma rede por vez. Selo 2: c2, c3, c5 e c6 são flechas de arco (c1 e c4 seguem corpo a corpo). Flecha Guiada → Flecha Carregada (`flechaCarregada`): 2 s carregando sozinho, depois uma flecha enorme que atravessa a tela (faixa 90) e explode no fim.
    - **Sakon:** jutsu → Tarenken à distância (30–150 px); FJ → Ukon agarra por trás (`ukonAgarra`: prende, 3 socos, arremesso); CJ → Ukon funde no alvo (`ukonFunde`, Parasita curto). Selo 2: o Ukon se separa ao transformar e luta ao lado o tempo todo (`dupla` na forma); cada golpe de caixa sai em dupla (60% do dano); tiras `ukon_<anim>` opcionais. U do Selo 2 = Tarenken em Dupla. Parasita grandioso: prende, o Sakon surge na frente, 8 Tarenken e soco final com explosão em área (140 px).
    - **Tayuya:** Correntes de Som presas pela base nos pés do alvo, cobrindo o corpo, seguindo-o desde o 1º quadro.
    - Testes: Kimimaro 17/17, Jirōbō 13/13, Kidōmaru 14/14, Sakon 15/15, Tayuya 15/15 e a bateria nova `tools/testes/quarteto_rodada2.js` (`testarRodada2(id)`: 5+7+8+10+5, tudo ok). Robô 60 s com o Sakon no Selo 2: console limpo.
    - **Kimimaro, tiras novas ligadas (2026-12-15, pedido da Frente 1).** FJ = `yanagi` (inicio 30, ativo 22, 4 acertos a cada 5 q; os fx `kimi_yanagi`/`kimi_espinhos` saíram, porque a tira já desenha as lâminas; cópia em `_fxGolpe_antigo`). CJ `karamatsu` 25/25/12. FK = `investida` 25/13/10 (o deslize vai até o q 24). Corrida 18/8/12. Tsubaki 34/30/8, intervalo 12. Selo 2: `animSaida selo2_fim` (42 q); Tsuru 38/14/12, intervalo 6; corrida e FK 18 q de início. Hana com início 42 (q 7 da `selo2_secreto`). Selo 1 c6 13/10/14. Backup em `data/golpes/_antigo/kimimaro_antes_tiras_r2_2026-12-15.json`. Testes 17/17 e 5/5, console limpo.
    - **Kimimaro sem azul (2026-12-15, pedido do usuário via Frente 1: "VFX único, não azul").** Mapa `rastros` no topo de `data/golpes/kimimaro.json`: as 4 folhas padrão saem pintadas de branco-osso (`cor: "#f1ead6"`; suporte novo em `Rastros.js`, cópia em `_antigo/Rastros_antes_cor_2026-12-15.js`). Selo 1 com `aura: false`: sem labaredas na entrada e sem contorno roxo (`Lutador.transformar`; `aura: <número>` = contorno fraco). Testes 17/17 e 5/5, console limpo.
    - **Kimimaro rodada 3 (2026-12-16, 10 ajustes do usuário via Frente 1, 14 tiras novas).** Backups `data/golpes/_antigo/kimimaro_antes_rodada3_2026-12-16.json` e `src/combat/_antigo/TecnicasKimimaro_antes_rodada3_2026-12-16.js`. Teshi Sendan: a folha `fx:kimi_bala` (bola redonda) já entra pela forma senbon com sprite. Karamatsu 25/42/14, sem fx (`_fxGolpe_antigo`). Yanagi 26/26/25, 2 acertos (q 6 e 10). Corrida 13/10/21. Investida 21/10/17. Selo 1 c1..c6 com tempos das tiras novas e saída de 69 q. Selo 2 c6 e jutsu início 26; Tsuru 51/19/6. Hana: início 60, sem `fx:kimi_broca`; `hanaInvestida.lacoQuadros [14,19]` repete a broca horizontal da tira enquanto corre, virando a cada ida. Forma com `aura: false` também não avermelha as tiras emprestadas. Testes 17/17 e 5/5, console limpo.
    - **Kimimaro rodada 4 (2026-12-16, 7 tiras trocadas pela Frente 1).** Backup `data/golpes/_antigo/kimimaro_antes_rodada4_2026-12-16.json`. Estocada 9/14/26. Investida (agora de cotovelo) 26/12/19, deslize até o tique 26. Yanagi 9/26/22, 2 acertos com intervalo 22. Selo 1 c4 (cotovelada) 8/11/15. Selo 2 c6 11/20/22, 2 acertos (joelhada e cotovelada), intervalo 16; o jutsu do Selo 2 usa a mesma tira, com início 27 e recuperação 26. Tsuru 81/28/13, 2 acertos com intervalo 19, caixa de 100 px (a coluna vai até a borda do quadro). Hana sem mudança. T11 do teste agora pede 2 acertos a 80 px. Testes 17/17 e 5/5, console limpo.
    - **Kimimaro Selo 1 e Selo 2 limpos (2026-12-16).** As pintas vermelhas e escuras eram o desgaste de vida baixa (Desgaste.js, nível 2 abaixo de 30%; o Selo 2 só liga com 30% de vida). `transformacoes.selo1/selo2` agora têm `aura: false` e `semDesgaste: true`. Lutador.js (backup `_antigo/Lutador_antes_semdesgaste_entrada_2026-12-16.js`): `semDesgaste` também limpa a `animEntrada`/`animSaida` da forma, mesmo sem prefixo (a `transformar` do Kimimaro). A Hana escurece a tela (0.45) do tique 0 ao fim do golpe. Testes 17/17 e 5/5, console limpo.
    - **Kimimaro rodada 5 (2026-12-16, 9 tiras com mais quadros).** Backup `data/golpes/_antigo/kimimaro_antes_rodada5_2026-12-16.json`. Estocada 13/27/17. Yanagi 17/30/28, 2º acerto no tique 44 (intervalo 27). Investida agora com 2 acertos (joelho no tique 9, soco no 27): 9/22/30, deslize até o tique 9. Selo 2 (22 fps, ~0,7 s cada): c1 8/12/25, c2 16/11/17, c3 11/14/20, c4 16/14/15 (fx de corte no tique 16), c5 3/20/21 com 2 acertos (3 e 17), c7 19/7/17. Os comandos do Selo 2 que usam essas tiras também mudaram: FJ 16/12/16, CJ 11/14/20, BJ início 19. Testes 17/17 e 5/5, console limpo.
    - **Kimimaro rodada 6 (2026-12-16, 3 tiras).** Backup `data/golpes/_antigo/kimimaro_antes_rodada6_2026-12-16.json`. Estocada: tempos iguais (13/27/17), caixa `x 10, largura 120` (o osso chega a 136 px do centro no quadro de 288). Selo 1 c1 "Soco dos nós de osso" 15/8/26, caixa até 76 px. Selo 1 c6 "Explosão de ossos" 17/30/13, caixa dos dois lados (`x -85, largura 170`): acerta quem está atrás. Testes 17/17 e 5/5, console limpo.

## 2026-12-16 — Jirōbō rodada 6 (tiras e folhas novas da Frente 1)
Backup: `data/golpes/_antigo/jirobo_antes_rodada6_2026-12-16.json`, `src/combat/_antigo/TecnicasJirobo_antes_rodada6_2026-12-16.js`.
- **aereo** (novo no JSON, antes herdava o genin): "Punhos na terra" 17/8/26, derruba, fx:jiro_tremor no tique 17 (x+30, chão), acerto jiro_impacto.
- **Absorção (L)** 20/40/25, intervalo 12 → 4 acertos (último derruba); `fioDreno` novo: fio fx:jiro_drenar do alvo agarrado até o Jirōbō enquanto ativo.
- **Rakan (FJ)** 26/8/33; combo normal e combo do Selo 2 com fxAcerto `jiro_impacto`.
- **Laje (CJ)** 57/4/11; `lancaTerra.dasMaos`: a laje sai das mãos (x+20, altura 95) já em voo, girando (folha 124 px, escala 1.0); na queda fx:jiro_laje_quebra + jiro_impacto.
- **Domo (U)** escalaFolha 1.1 (folha 340×210), raio 170, `minDist` 170 (centro da cúpula à frente, para não engolir o próprio Jirōbō).
- **Muralha** 22/54/15, tela 65% escura, muralha 420×250 a 1.4, abre 230, `antecipa` 10, `tremores` 6 (jiro_tremor espalhados no tapa e no esmagamento), tremor forte, cratera 1.8.
- **Selo 2 c5** 13/10/43 com fx:jiro_rakan na palma (x 114, y 70); **Selo 2 Rakan** ganhou jiro_rakan na palma no quadro 30.
- **Pedra Gigante** 93/2/10, tela 70% escura; `pedraGigante.dasMaos {x -26, alt 144, larg 110}`: o voo começa da rocha da tira e cresce até a folha jiro_pedra_gigante (560×300); `tremores` 7 + 6 crateras. A rocha segue sozinha depois que a tira acaba.
- **selo2**: animSaida `selo2_fim`, quadrosSaida 80.
- Testes: `testarJirobo()` 13/13 (janelas de T4/T8 alongadas), `testarRodada2('jirobo')` 7/7 (J2/J3 com os tempos novos). Console limpo. Fotos `f4_r6_jirobo*.jpg`.

## 2026-12-16 — Kidōmaru e Tayuya rodada 6 (tiras novas da Frente 1)
Backups: `data/golpes/_antigo/{kidomaru,tayuya}_antes_rodada6_2026-12-16.json`, `src/combat/_antigo/Tecnicas{Kidomaru,Tayuya}_antes_rodada6_2026-12-16.js`.
**Kidōmaru**
- Teia (U) 15/8/43, nasce na boca (24, 55). Kunai de Ouro (L) 49/3/18 da mão estendida (43, 55). Chuva de Ouro (FJ) 46/3/22, 6 kunais em leque vertical 35–70 px (`projetil.variantes` com altura).
- Selo 2: c2 tiro reto 15/2/9 (sem o rastro de soco); c3 dois tiros (`flecha.tiros [0, 30]` → tiques 15 e 45) 15/32/17; c5 tiro em arco (`flecha.arco`) 38/2/24. L do Selo 2 = flecha rápida pela tira c2; FJ do Selo 2 = 3 flechas em arco (`flecha.leque 3`) pela tira c5. Flechas saem da corda (25, 75).
- Secreto do arco 10/125/11: carga automática até o t131 (`flechaCarregada.solta`), tela 72% escura, flecha 3,2× que atravessa 1500 px em linha e explode. Usa fx:kido_carga / kido_disparo / kido_flecha_gigante quando existirem.
- Aranha: tela 60% escura; `aranha.anda`: por 10 s anda até o inimigo mais perto, garras (ataque1/ataque2, a 3ª derruba) e teia de longe (>150 px, recarga 150).
- selo2.animSaida `selo2_fim` (80). fxAcerto passa a `kido_impacto` quando a folha existir.
**Tayuya**
- Flautada aérea (CJ) com a tira `flautada_aerea`, sem salto no golpe, 13/17/21, caixa alta (alturaMax 200), lança. O CJ do Selo 2 manteve salto e tempos antigos (tira selo2_aereo).
- Dança dos Doki 30/4/80 (114 tiques), tela 65% escura; `vermes.esperaDanca 21`, intervalo 7: pancadas em ~t80/88/96 do golpe (flauta erguida).
- Doki usa a folha `fx:tayu_doki1..3` (Doki i → folha i+1) quando existir. selo2.animSaida `selo2_fim` (80).
Testes: testarKidomaru 14/14, testarRodada2('kidomaru') 8/8, testarTayuya 15/15 (T5 agora confere que NÃO há salto), testarRodada2('tayuya') 5/5. Console limpo.

## 2026-12-16 — Sakon rodada 6 (dupla do Selo 2 e tiras novas)
Backups: `data/golpes/_antigo/sakon_antes_rodada6_2026-12-16.json`, `src/combat/_antigo/TecnicasSakon_antes_rodada6_2026-12-16.js`, `src/combat/_antigo/Lutador_antes_sakon_rodada6_2026-12-16.js`.
- Normal: L = Leque de kunais (`kunai_leque`, 3 kunais no t17 + 3 do braço do Ukon no t51, `projetil.rajada`); FJ = Giro dos quatro braços (`giro_quatro`, t13–t51, 5 acertos); CJ = Gancho duplo (`gancho_duplo`, t21–t47, lança); BJ = rasteira nova (t19–t49); FK = Chute saltado (`chute_pulo`, t21–t47, sem salto). Ukon agarra e Ukon funde saíram.
- Rashōmon normal: portão escalado para 170 px de altura (`alturaFolha`), tela 60% escura.
- Selo 2: entrada `transformar` (72) + `selo2_separacao` (78) (`animEntrada2`, novo no Lutador). O Ukon surge no fim da separação, 56 px atrás, no lugar do pintado, com o contorno vermelho. Ele repete cada golpe do Selo 2 com a MESMA tira, 7 tiques depois, com a caixa a partir do Sakon (+24 px pelo empurrão) e 60% do dano; repete os fxGolpe de tique; copia andar/correr/pulo/defesa. Saída `selo2_fim` (80): o Ukon volta andando e some em 20 tiques.
- Tempos Selo 2: c1 8/4/14, c2 11/4/15, c3 11/5/18, c4 19/5/14, c5 11/5/25 (lança), c6 26/7/21 (onda no chão), corrida 9/8/22, aéreo 17/6/16, Tarenken 4/39/4 (8 socos, 3 fx na frente dos punhos). fxAcerto `sakon_acerto` nos básicos (cai no impacto comum até a folha existir: regra nova no Lutador, fxAcerto sem folha = impacto padrão).
- Secreto do Selo 2 (id `parasita` mantido, nome "Kuchiyose: Rashōmon Duplo"): palmas t30, portão de 250 px sobe t48–t84 entre o par e o inimigo, tomba no t108 e esmaga tudo numa faixa de 270 px (t120); tela 72% escura; os dois tocam a tira juntos (`ukonAtraso: 0`).
Testes: testarSakon 15/15, testarRodada2('sakon') 10/10 (atualizados para os golpes novos). Console limpo.

## 2026-12-16 — Quarteto: Selos limpos e folhas novas da Frente 1
Backups: `data/golpes/_antigo/<id>_antes_semDesgaste_2026-12-16.json` (jirobo, kidomaru, tayuya, sakon).
- `semDesgaste: true` no selo1 e no selo2 dos quatro: as tiras dos Selos não ganham sujeira/sangue de vida baixa (o mesmo do Kimimaro). O Ukon usa as mesmas tiras limpas.
- Tayuya Selo 2: `fxAcerto: "tayu_impacto"` em c1–c5 e corrida (até a folha existir, cai no impacto comum).
- Kidōmaru Teia (especial): fxGolpe `fx:kido_cuspe_ouro` no tique 15, 24 px à frente e 55 acima dos pés (sem folha, não aparece nada).
Testes: Sakon 15/15 + 10/10, Kidōmaru 14/14 + 8/8, Tayuya 15/15 + 5/5, Jirōbō 13/13 + 7/7. Console limpo.
- 2026-12-16: folha fx:sakon_rashomon do ChatGPT (7 quadros): segura q3-5 de pé; fps da subida do duplo conta 3 quadros.

## 2026-12-16 — Quarteto rodada 7 (Jirōbō, Kidōmaru, Sakon)
Backups: `data/golpes/_antigo/<id>_antes_rodada7_2026-12-16.json`, `src/combat/_antigo/TecnicasJirobo_antes_rodada7_2026-12-16.js`, `src/combat/_antigo/TecnicasSakon_antes_rodada7_2026-12-16.js`.
- Jirōbō Domo: prende todo inimigo a |dx| ≤ 180 e |dy| ≤ 60 (sem o fator 0.9); a folha fica na frente de todos os presos (depth = maior y dos presos + 2). Teste: 3 presos.
- Jirōbō Lança de Terra: só o quadro 0 de fx:jiro_bloco, escala 0.885, nasce em (-16, 145) no tique 57 (q9 da tira) e gira por código (`giro` 2.5 rad no voo).
- Jirōbō pedra gigante: dasMaos {x -26, alt 160, larg 227} (a rocha ocupa 296 dos 560 px da folha), no tique 93.
- Kidōmaru: mapa `rastros` → fx:kido_rastro; fxAcerto kido_acerto em todo o combo (normal, Selo 1, Selo 2); Roda de seis braços com rastro giro.
- Sakon: mapa `rastros` → fx:sakon_rastro; fxAcerto sakon_acerto2 no combo (e o Ukon usa o fxAcerto do golpe); Backfist girando com rastro giro.
  FJ "Chute duplo" 13/38, 5 acertos a cada 9 (13, 22, 31, 40, 49 = q3-5 e q7-11). CJ "Gancho e cabeçada do Ukon" 17/21/31, 2 acertos (q4-8).
  Rashōmon Duplo: no fim do tempo de pé troca para fx:sakon_portao_cai (pé do portão no x 147 do quadro, escala alturaFolha/208, sem rotação); esmaga no q4 da folha; some quando a folha acaba. Sem a folha, cai no tombo por código.
Testes: Sakon 15/15 + 10/10, Kidōmaru 14/14 + 8/8, Jirōbō 13/13 + 7/7. Console limpo.
- 2026-12-16 (tarde): Rashōmon Duplo sem a folha portao_cai: fx:sakon_rashomon gira pelo canto da frente da base (origemX 168/220, posição deslocada o·58·esc para o pé ficar no lugar); ao bater fica no quadro 6 (racha) num sprite fixo; ao sumir, fileira de 6 poeiras do pivô até pivô + o·alturaFolha. Backup: src/combat/_antigo/TecnicasSakon_antes_tombo_pivo_2026-12-16.js. Testes 15/15 + 10/10.
- 2026-12-16 (noite): Rashōmon Duplo deitado no quadro 5 (inteiro), deitado 40 tiques; ao sumir, fileira de poeira e o portão apaga em 10 tiques dentro dela. Testes 15/15 + 10/10.
- 2026-12-16 (noite): secreto do Selo 2 do Sakon vira "Kuchiyose: Rashōmon Triplo" (`rashomon.portoes: 3`, `escalona: 6`, `dxPortoes: [-8,0,8]`): 3 portões em y−faixa, y, y+faixa (dentro do chão), sobem e tombam em cascata a cada 6 tiques e somem juntos; cada alvo leva o esmagamento uma vez (conjunto comum); tremor forte só no último. Backups *_antes_triplo_2026-12-16. Teste: 3 alvos em dy −40/0/+40 levaram 221 uma vez cada (t117, t117, t123); 15/15 + 10/10.
- 2026-12-16 (noite): Rashōmon Triplo em escada: dxPortoes [-44,0,44] (espelha com o olhar), distancia 58→78 para o de trás não colar no Sakon. Testes 15/15 + 10/10.
- 2026-12-16 (noite): Rashōmon Triplo SEM tombo (`semQueda: true`, `desce: 22`): cada portão esmaga e lança na subida (largura+12, faixa própria; um acerto por alvo; tremor forte, maior no último), fica de barreira durante a duracao (aumentada nos primeiros para afundarem juntos) e afunda no chão com poeira (folha descendo com recorte na linha do chão). Testes T7 e S9 reescritos para o novo comportamento. Dano: 221 em t59/t64/t69. 15/15 + 10/10. Backups *_antes_semQueda_2026-12-16.

## 2026-12-16 — Selo 1 do Sasuke com tiras próprias (marcas de chama)
- Amplificação ganha `prefixo` (como a forma): `Lutador.prefixoTira` = prefixo da forma ou, sem forma, o da amplificação temporária; `formaTemAnim`, `resolverAnim`, a escolha de tira e `pontoTabela` usam ele. Selo 1: `prefixo "selo1_"` → selo1_parado, selo1_katon, selo1_c1...
- Amplificação ganha `animSaida`/`quadrosSaida`: tocada quando ela acaba sozinha (tempo ou chakra), em pé e livre (`encerrarAmp(true)`); trocar por outra amp/forma não toca. Selo 1: entrada selo1_transformar e saída selo1_fim, 46 tiques cada.
- Aura fx:selo_aura e olhos em código seguem iguais. Testes: testarSasuke sem falhas (S11/S12 esperam a entrada de 46 tiques), testarSasukeSelo2 sem falhas. Backups: Lutador/Modos_antes_prefixo_amp_2026-12-16.js, sasuke_antes_prefixo_selo1_2026-12-16.json.
