# Neji, Shino e Kankurō jogáveis — golpes únicos, marionete e fila de arte (Frente 1, 2026-12-13)

Pedido do usuário: "acho que agora precisamos ir para mais personagens novos como neji, shino e kankuro (mecanica de marionetes)".
Base: `docs/DESIGN_v0.2.md` §4.13 (Shino), §4.15 (Neji), §4.18 (Kankurō). Abaixo, só o que **muda** para nenhum golpe repetir os
15 jogáveis prontos (o Haku já tem senbons em linha, o Itachi e o Kakashi têm clones que explodem, o Gaara tem a defesa em cúpula).

## 0. O que já existe
- Referências de 4 vistas aprovadas: `efeitos personagens/46. ref_neji.png`, `47. ref_shino.png`, `52. ref_kankuro.png`.
- Uma guarda de punhos erguidos (10 quadros de 128 px), feita em 2026-12-03 no modelo do Naruto:
  `assets/characters/<id>/_referencia/parado_tira_estilo_naruto.png`. **Vai ser trocada** por uma guarda própria (regra do usuário de 2026-12-07,
  "cada um precisa ter a guarda única"): Neji na postura do Jūken; Shino em pé, de mãos nos bolsos; Kankurō com os dedos erguidos puxando os fios.
- Não existe ainda: `data/characters/<id>.json`, `data/golpes/<id>.json`, nenhuma animação além da guarda, nenhum efeito, o boneco do Karasu.

## 1. Estilo de cada um
| Ninja | Estilo | Combo do J |
|---|---|---|
| **Neji** | o técnico: alcance curto, golpes precisos que tiram chakra, contra-ataque giratório | **4 palmas** Jūken (palma, palma baixa, dupla, empurrão de duas mãos que afasta). Corpo sempre de lado, mãos abertas. |
| **Shino** | o controlador: quase não encosta, os insetos fazem o trabalho; lento de corpo, forte com o tempo | **3 golpes** curtos (soco seco, cotovelada, enxame curto que sai da manga e empurra). |
| **Kankurō** | o marionetista: ele fica atrás e o **Karasu** luta na frente | **4 golpes do Karasu** (braço-lâmina, garra, mordida, giro dos braços). O Kankurō só mexe os dedos. |

## 2. Golpes (ajustes de unicidade sobre o DESIGN)
**Neji** (sem mudança de nome; o DESIGN já é único no elenco):
- U **Kaiten**: giro em cúpula de chakra azul-branco que empurra todos e devolve projéteis (o Gaara só bloqueia). Anim `kaiten`, fx `fx:kaiten`.
- L **Palmas em Sequência**: 4 palmas rápidas à frente. Anim `palmas4`.
- FJ **Hakke 16 Palmas avançando**. Anim `palmas16`. · CJ **Palma Celestial Ascendente** (lança). Anim `palma_ascendente`.
- BJ **Ruptura de Chakra**: tira chakra do alvo e impede jutsu por 4 s. Anim `ruptura`. · FK **Investida dos Oito Trigramas** (em pé). Anim `investida_trigramas`.
- CK **Hakke Kūshō**: palma de vácuo à distância. Anim `kusho`, fx `fx:kusho`. · BK **64 Palmas** (campo dos trigramas no chão). Anim `palmas64`, fx `fx:campo_trigramas`.
- I+O **Byakugan** 30 s (veias em volta dos olhos, desenhadas por código como os olhos do Kakashi). Secreto `I+O → frente → frente → L` **128 Palmas**.

**Shino:**
- U **Explosão de Insetos** (nuvem em volta do corpo). · L **Enxame Kikaichū** que persegue o alvo e drena chakra. fx `fx:enxame`.
- FJ **Combo Aburame**. · CJ **Coluna de Insetos** sobe do chão. fx `fx:coluna_insetos`. · BJ **Armadilha** de insetos no chão 10 s (lentidão + dano contínuo).
- FK **Mushi Bunshin** (diferente do Itachi/Kakashi): o clone **aguenta um golpe** e se desfaz num enxame que ataca quem bateu.
- CK **Nuvem móvel** que anda pela tela. · BK **Mushi Dama** (esfera de insetos, vários acertos).
- Secreto `I+O → trás → baixo → L` **Infestação Total** (8 s de enxames automáticos que drenam chakra). Passiva: inimigo infestado derrotado dá +3 de chakra.
- Arte: o corpo do Shino quase não muda (mãos saindo do bolso, braço estendido); o espetáculo é dos efeitos de insetos (folhas do ChatGPT).

**Kankurō** (o L do DESIGN era "5 agulhas venenosas"; como o Haku já tem senbons em linha, as agulhas saem **da boca do Karasu**, em rajada que deixa veneno):
- U **Ataque Cruzado** (Karasu corta em X). · L **Agulhas da Boca** com veneno. · FJ **Combo das Lâminas** do Karasu.
- CJ **Lâminas Ascendentes** (lança). · BJ **Nuvem Venenosa** 4 s (fumaça roxa do Karasu). · FK **Investida da Marionete** (o Karasu voa reto à frente).
- CK **Captura Kuroari**: o Kuroari (2ª marionete, só aparece nesta técnica) prende o alvo 3 s. · BK **Desmembramento do Karasu**: as partes se soltam, atacam e voltam.
- Secreto `I+O → baixo → frente → L` **Kurohigi: Kiki Ippatsu** (o Kuroari prende, o Karasu enfia as lâminas, explosão final).

## 3. Mecânica da marionete (proposta para a Frente 4; a decisão de código é dela)
- O **Karasu** é um segundo boneco que segue o Kankurō a ~60 px à frente, flutuando. Não tem vida separada (DESIGN): golpe nele não conta.
- **Fios de chakra** azuis ligando os dedos do Kankurō ao Karasu, desenhados por código (linhas finas que balançam), só enquanto ele controla.
- O J e as técnicas tocam a animação do **Karasu**; o Kankurō toca uma pose de "puxar os fios". Se o Kankurō apanhar, o Karasu cai (anim `karasu_caido`) até ele levantar.
- O Kuroari só existe nas técnicas CK e no secreto (aparece, prende, some).
- O veneno reaproveita o sistema do Gōzu/Meizu.
- **Resposta da Frente 4 (2026-12-13)**, nota `kankuro_marionete_resposta_frente4.md` nas side-session-notes:
  - **Formato:** entidade presa ao dono, em `L.projeteis`, como a SerpenteManda e o CloneExplosivo. Não é Lutador: sem vida, sem IA, sem HUD.
  - **Golpe:** o golpe é do Kankurō e a caixa vai com `deMarionete: true`, medida no x do Karasu.
  - **Posição:** o Karasu fica +60 px à frente, no mesmo y, e vira junto com o Kankurō.
  - **Âncora e flutuação:** âncora nos pés, no centro horizontal. A flutuação é feita por código. Desenho sem sombra nem chão, olhando para a direita, com o mesmo quadro e o mesmo ponto dos pés em todas as tiras. `desenho.origemX/Y` vai no `karasu.json`.
  - **O que a Frente 1 entrega:**
    - o quadro de contato de cada tira;
    - os pontos de pegada dos fios por quadro no Karasu (formato `maos`);
    - os dedos do Kankurō em `controlar` e `puxar`;
    - o `desmembrar` numa tira larga, com as partes se espalhando dentro dela.
  - **Kuroari:** outra entidade igual, só no CK e no secreto (status amarrado).

## 4. Arte (Frente 1)
Receita: **guarda nova no ChatGPT** a partir da referência → **básicos no PixelLab** (pixminimax, 1 geração por animação, sempre partindo do quadro da guarda) →
**golpes únicos** com poses do ChatGPT e PixelLab para a fluidez → **efeitos** em folhas do ChatGPT. Nenhum efeito colado no corpo. Sem mergulho deitado.

| Peça | Animações |
|---|---|
| Básicos (os 3) | `parado`, `andar`, `correr`, `pulo`, `aereo`, `ataque1–3` (4 no Neji/Kankurō), `corrida_ataque`, `defesa`, `dano`, `caido`, `levantando`, `ko`, `carregar`, `vitoria`, `jutsu` |
| Neji | `kaiten`, `palmas4`, `palmas16`, `palma_ascendente`, `ruptura`, `investida_trigramas`, `kusho`, `palmas64`, `palmas128` |
| Shino | `explosao_insetos`, `enxame`, `combo_aburame`, `coluna`, `armadilha`, `mushi_bunshin`, `nuvem`, `mushi_dama`, `infestacao` |
| Kankurō (corpo) | `controlar` (dedos), `puxar` (golpe forte), `selo` |
| **Karasu** (boneco novo, ~100 px) | `flutuar`, `andar`, `ataque1–4`, `cruzado`, `agulhas`, `laminas_sobe`, `nuvem`, `investida`, `desmembrar`, `recompor`, `caido` |
| **Kuroari** | `surgir`, `prender` (abre e fecha), `sumir` |
| Efeitos | `fx:kaiten`, `fx:kusho`, `fx:campo_trigramas`, `fx:enxame`, `fx:coluna_insetos`, `fx:nuvem_insetos`, `fx:mushi_dama`, `fx:fios_chakra` (código), `fx:agulha_veneno`, `fx:nuvem_veneno` |

**Custo estimado no PixelLab:** ~20–25 gerações por ninja + ~20 do Karasu/Kuroari = **~80–100 gerações** (saldo 4.480). ChatGPT: ~12 folhas por ninja.
**Ordem proposta:** Neji (piloto, sem boneco extra) → Shino → Kankurō (depois que a Frente 4 aceitar o formato da marionete).
