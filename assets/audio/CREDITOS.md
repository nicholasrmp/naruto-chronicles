# Créditos dos sons
- `efeitos/` golpes, armas, explosões e técnicas: "150 Combat Sound Effects", CC0 — https://opengameart.org/content/150-combat-sound-effects (fontes em `LICENSES_combate.txt`).
- `efeitos/grito*`: "Male Grunt/Yelling sounds" (HaelDB), CC0 / OGA-BY 3.0 — https://opengameart.org/content/male-gruntyelling-sounds
- `musica/batalha.mp3`: "JRPG Epic Rock Battle Theme #1", CC0 — https://opengameart.org/content/jrpg-epic-rock-battle-theme-1
Para trocar um som, substitua o arquivo mantendo o nome.

## Sons dos repositórios indicados pelo usuário

O pacote ativo em data/audio/sons.json usa os sons de combate abaixo. Os efeitos CC0 anteriores permanecem no disco, mas não são mais a seleção do combate. Estes recursos de Naruto/Bleach não são CC0. Naruto pertence aos respectivos detentores; a disponibilidade de um arquivo público não altera seus direitos.

- NTSD 2.4: https://github.com/wowlocal/ntsd-2.4/tree/main/downloads/NTSD_2.4_2.0a — efeitos e vozes identificados pelos quadros dos arquivos chars/*.dat. Sons numéricos não foram classificados apenas pelo nome: por exemplo, 003/004 são passos no original, 007 acompanha ataques, 101/102 acompanham a flauta da Tayuya e 075 acompanha a sombra do Shikamaru.
- Bleach vs Naruto / 5DPLAY: https://github.com/5DPLAY-Game-Studio/BleachVsNaruto_TagAssets — vozes de Hinata e Kimimaro extraídas dos respectivos SWFs (DefineSound, com referências aos quadros e símbolos); nove trilhas de fases já presentes foram conferidas pelo hash Git dos arquivos originais.
- Naruto Ultimate: https://github.com/kumaranpsk/naruto-ultimate — Rasengan e Sharingan.
- Naruto: https://github.com/nirajmchauhan/naruto/tree/master/soundtracks — invocação, impacto e Rasenshuriken.
- BleachVsNaruto_FlashSrc: https://github.com/5DPLAY-Game-Studio/BleachVsNaruto_FlashSrc/tree/master/SRC_XFL — consultado; não foi necessário importar seus sons de interface nesta integração.

O inventário em data/audio/fontes.json registra repositório, commit, caminho original, SHA-256, arquivo local e referências disponíveis. Efeitos/vozes foram convertidos para OGG mono 44,1 kHz (Vorbis qualidade 4), sem mudar o tom. Sons temáticos sem equivalente exato usam uma família compatível do mesmo acervo; não representam gravações exclusivas de cada jutsu. Vozes próprias só são usadas quando identificadas; nenhum ninja sem voz própria recebe o grito genérico antigo.
