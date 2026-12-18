# Frente 1 — reimporta as 25 folhas de efeito de personagem (originais em "efeitos personagens/").
# uso (na raiz do projeto): bash tools/fx/importar_lote_personagens.sh [--saida pasta]
E="efeitos personagens"; X="$@"
imp(){ f="$1"; shift; python tools/fx/importar_efeito.py "$E/$f" "$@" $X 2>&1 | tail -2; }
imp "1. carga_anel.png" carga_anel --quadros 4 --tamanho 96x96 --fps 15
imp "2. carga_kyuubi.png" carga_kyuubi --quadros 12 --grade 6x2 --tamanho 144x150 --ancora base --fps 14
imp "3. rasengan.png" rasengan --quadros 6 --tamanho 48x48 --laco --fps 18
imp "4. rasengan_impacto.png" rasengan_impacto --quadros 6 --grade 3x2 --tamanho 112x112 --fps 16
imp "5. fumaca.png" fumaca --quadros 7 --linhas 4,3 --tamanho 80x80 --fps 18
imp "6. tronco.png" tronco --quadros 1 --tamanho 32x48 --ancora base
imp "7. impacto.png" impacto --quadros 5 --tamanho 48x48 --fps 20
imp "8. impacto_forte.png" impacto_forte --quadros 6 --grade 3x2 --tamanho 80x80 --fps 18
imp "9. bloqueio.png" bloqueio --quadros 4 --tamanho 56x56 --fps 16
imp "10. guarda_quebrada.png" guarda_quebrada --quadros 5 --tamanho 72x72 --fps 14
imp "11. poeira.png" poeira --quadros 6 --grade 3x2 --tamanho 96x32 --ancora base --fps 14
imp "12. riscos.png" corte --quadros 4 --tamanho 72x72 --fps 18
imp "13. fuuma.png" fuuma --quadros 4 --tamanho 64x64 --laco --fps 16
imp "14. terra.png" terra --quadros 6 --grade 3x2 --tamanho 96x72 --ancora base --fps 14 --semRosa
imp "15. onda_choque.png" onda_choque --quadros 6 --grade 2x3 --tamanho 128x48 --ancora base --fps 14 --semRosa
imp "16. shuriken.png" shuriken --quadros 4 --tamanho 20x20 --laco --fps 20 --cores 10
imp "17. kunai.png" kunai --quadros 1 --tamanho 40x14 --cores 6
imp "18. bola_fogo.png" bola_fogo --quadros 6 --grade 3x2 --tamanho 64x48 --laco --fps 14
imp "19. explosao.png" explosao --quadros 8 --grade 4x2 --tamanho 112x112 --fps 14
imp "20. queimando.png" queimando --quadros 4 --tamanho 48x64 --ancora base --laco --fps 10
imp "21. chakra_pes.png" chakra_pes --quadros 6 --grade 2x3 --tamanho 88x24 --ancora base --laco --fps 12
imp "22. clone_estouro.png" clone_estouro --quadros 5 --tamanho 64x64 --fps 14
imp "23. fumaca_grande.png" fumaca_grande --quadros 8 --grade 4x2 --tamanho 192x160 --ancora base --fps 10
imp "24. estrelas.png" estrelas --quadros 6 --tamanho 48x32 --laco --fps 10
imp "25. rachadura.png" rachadura --quadros 5 --tamanho 128x56 --ancora base --fps 10 --semRosa
# 2026-12-03: geradas pela automação do ChatGPT (navegador do app). A "terra" nova substitui a 14 (um monte só, com margem).
imp "26. riscos.png" riscos --quadros 4 --tamanho 96x48 --fps 16
imp "27. terra_v2.png" terra --quadros 6 --grade 3x2 --tamanho 96x72 --ancora base --fps 14 --semRosa
