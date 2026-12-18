# SPEC — Moveset do Naruto conforme DESIGN 4.1 (Lote 10, Frente 4) — 2026-12-04

Base: [DESIGN_v0.2.md](DESIGN_v0.2.md) 4.1, sistema do P1 ([SPEC_comandos_formas.md](SPEC_comandos_formas.md)). Só dados em `data/golpes/naruto.json`
e o código mínimo que faltar. **Custos de chakra atuais ficam** (decisão do usuário); cooldowns do design por SLOT.
Slots (chave do JSON): U `especial` · L `jutsu` · FJ `sequencia` · CJ `sequencia_cima` · BJ `sequencia_baixo` · FK `sequencia_pulo` · CK `sequencia_cima_pulo` · BK `sequencia_baixo_pulo`.

## 1. Naruto normal

| Slot | Golpe (design) | De onde vem | O que muda | cd (s) | custo |
|---|---|---|---|---|---|
| U | Uzumaki Naruto Rendan | `especial` atual (cerco ×4) | final vira **chute descendente em área** (caixa larga, `derruba`, dano do final atual); `contraChefe` = versão frontal: clones atacam pela frente (sem cerco atrás), mesmo dano total | 5 | 80 |
| L | Kage Bunshin | `jutsu` atual (Lote 7: 8 s, máx. 2, somem com 1 golpe) | nada | 4 | atual |
| FJ | Fūma Shuriken | `sequencia` atual (atravessa) | marcar `quebraFrageis: true`; o projétil quebra objeto de cenário frágil no caminho e segue (ObjetosCenario já finge ser alvo; garantir que o projétil não para nele) | 3 | 20 |
| CJ | Clone subterrâneo + uppercut | `sequencia_baixo` atual → **move para `sequencia_cima`** | só a chave muda | 3 | 25 |
| BJ | Oiroke no Jutsu | `sequencia_cima` atual (Henge: Distração, anim `henge`) → **move para `sequencia_baixo`** e vira Oiroke | `dano: 0`; status `distracao` 2 s, `valor: 1.15` em inimigos numa área à frente (~70 px); chefes já resistem pela tabela (só o dano extra, metade do tempo). Visual: **nuvem de fumaça com corações** (nada de figura explícita) | 6 | 20 |
| FK | Arremesso de clone | **novo** | Naruto arremessa um clone pelo braço: projétil `atravessa` (sprite do Naruto na pose de voadora, `forma: "clone"`), acerta cada inimigo do caminho uma vez (evento único), alcance ~260 px, termina em fumaça (`fx:fumaca`). Dano ~45 por alvo, `derruba` | 3 | 20 |
| CK | Invocação do sapo médio | `sequencia_cima_pulo` atual | nada (já salta, aterrissa em área, direção ajustável, some) | 7 | 70 |
| BK | Rasengan | `sequencia_pulo` atual → **move para `sequencia_baixo_pulo`** | **multihit**: `acertos: 3` (sub-eventos `:n<k>`), último derruba com o knockback atual; carga ~1 s com o clone ajudando (já existe) | 7 | 25 |

- O `sequencia_baixo_pulo` atual (clone das sombras duplicado) **sai**.
- Atualizar o `comando` de texto de cada golpe que trocou de slot (se tiver `comando` próprio).

## 2. Forma uma cauda (`transformacoes.k1.golpes`, mesmas chaves de slot)

| Slot | Golpe (design) | Arte hoje | Mecânica |
|---|---|---|---|
| U | Rugido da Raposa (área) | `k1_rugido` (v3 pronta) — vem do atual `sequencia_cima` | área dos dois lados (caixa −63..70, já acertada) |
| L | Braço da Raposa | `k1_garra_chakra` (v3 pronta) — vem do atual `sequencia` | mão de chakra estendida, alcance 113, puxa |
| FJ | Fúria das Garras | `k1_furia_raposa` (v3 pronta) — vem do atual `especial` | design pede 3 cortes: `acertos: 3` (hoje 4); ajustar tiques com a Frente 1 |
| CJ | Garra Subterrânea | **falta** (provisório: `k1_explosao_chakra`) | garra sai do chão sob o alvo mais próximo à frente (≤140 px) e lança: mesmo mecanismo do clone subterrâneo, sem clone |
| BJ | Varredura da Cauda | **falta** (provisório: `k1_explosao_chakra`, que já cobre frente e trás) | área frente/trás, rasteira (`derruba`) |
| FK | Investida Bestial | **falta** (provisório: `k1_corrida_ataque`) | avanço rápido (~180 px), cabeçada explosiva no 1º alvo; se errar, desliza e fica vulnerável (recuperação longa) |
| CK | Ascensão da Raposa | **falta** (provisório: `k1_aereo`) | sobe lançando o alvo e esmaga no chão (2 acertos: lança + esmaga) |
| BK | Rasengan Carmesim | `k1_rasengan` + `fx:rasengan_kyuubi` (prontos) — vem do atual `sequencia_pulo` | igual ao Rasengan normal com multihit, sem ajudante |

- A Explosão de Chakra (L atual da forma) sai do moveset, mas a arte fica como provisório de CJ/BJ.
- O secreto Fúria da Kyūbi continua usando `furia_raposa`/`braco_chakra`/`rasengan` como está.
- Golpes provisórios levam `"provisorio": true` no JSON (a Frente 3 pode ignorar; serve de lista para trocar a anim quando a arte chegar).

## 3. Aceite (teste `tools/testes/naruto_moveset.js` → `testarMoveset()`, mais o `naruto_completo.js` atualizado)
- Cada um dos 8 slots, normal e na forma, dispara o golpe com o nome do design.
- Oiroke: 0 de dano, alvo comum com `distracao` e leva ×1,15; chefe só o dano extra.
- Arremesso: atravessa 3 inimigos em fila, cada um 1 acerto; quebra objeto frágil e segue.
- Rasengan normal e Carmesim: 3 acertos no mesmo alvo, o último derruba.
- Fūma quebra frágil e segue.
- Rendan contra chefe usa a versão frontal.
- Fúria das Garras com 3 acertos; Investida Bestial que erra fica em recuperação longa; Ascensão faz 2 acertos.
- Cooldowns do design por slot; custos iguais aos atuais.
- Todas as baterias do P1 continuam passando; `simular` sem erro; console limpo.
