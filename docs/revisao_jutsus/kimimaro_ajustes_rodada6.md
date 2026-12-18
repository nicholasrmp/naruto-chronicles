# Kimimaro — ajustes da rodada 6 (2026-12-16)

| Marcação do usuário | O que foi feito |
|---|---|
| Estocada de osso (`kimimaro__corrida`): "ta feio na mao ainda" | O quadro da `corrida_ataque` passou a 288 px de largura (o osso não é mais cortado). Osso redesenhado por código (`reto`, largura 10, nó no meio): sai de dentro da palma, ~66 px, faixa e ponta escura. Mesmos 12 quadros (prefixo `r5est`), fps 14. |
| Combo do Selo 1 (`kimimaro__selo1_combo`): "a mao ficou gigante no primeiro quadro" | `selo1_c1` novo: PixMiniMax a partir da guarda do Selo 1 sem marca (`s1limpo_guarda`), soco com o braço de tamanho normal (job 3bc44d3c…, prefixo `s1r6c1`). Marca `marca_v2.marcar(7,26)` e 2 ossos curtos saindo dos nós dos dedos (`s1r6c1B`). 12 quadros, fps 16, segurar {5:60}. O quadro 3 bruto (borrão de movimento) ficou de fora. |
| idem: "o ultimo quadro ficou feio, nem parece ossos isso" | `selo1_c6` novo: as duas palmas empurrando, com o corpo tenso (job bae5a657…, prefixo `s1r6c6`), mais uma explosão de 13 ossos RETOS saindo do corpo para todos os lados (`com_ossos`, raio 58–72 px), no lugar dos ossos curvos que pareciam tentáculos (`s1r6c6B`). 12 quadros, fps 14, segurar {5:150}. |

- Gasto: 2 gerações no PixelLab. Ficaram cerca de 201.
- Tempos novos ajustados pela Frente 4 (`data/golpes/kimimaro.json`):
  - Estocada 13/27/17, caixa até 130 px (a ponta do osso chega a 136 px).
  - selo1_c1 15/8/26 ("Soco dos nós de osso", caixa até 76 px).
  - selo1_c6 17/30/13 ("Explosão de ossos", 85 px para cada lado, acerta também quem está atrás).
- Gravações refeitas:
  - corrida: 49 quadros.
  - selo1_combo: 114 quadros, 6 golpes, dano 341.
  - O console ficou sem erros.
- Página republicada na versão 1797429823-1007.
- Backup: `assets/characters/kimimaro/_antigo/rodada6_2026-12-16/`.
  - Tem `selo1_c1`, `selo1_c6`, o json e o mapa.
  - A `corrida_ataque` antiga não entrou, mas pode ser refeita com os quadros `r5estC`.
