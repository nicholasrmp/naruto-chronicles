# Naruto Chronicles

Beat 'em up 2.5D de Naruto clássico para navegador/PC, inspirado em *Naruto: The Setting Dawn*. Fangame gratuito e sem fins lucrativos.

## Rodar

```
python -m http.server 8090
```
Abra http://localhost:8090 . Atalhos: `?fase=floresta_konoha_noite&personagem=sasuke` (direto na fase), `?liberar=tudo`.

## Controles (P1)
WASD mover · tocar ←/→ duas vezes para correr · J ataque · K pulo · L jutsu · I defesa (segurar) · U especial · Esc pausa.

## Onde está cada coisa
- `src/` código (Phaser 3, módulos ES): `core/` núcleo, `combat/` luta, `stages/` fases, `ui/` telas e HUD, `meta/` save e desbloqueios.
- `data/` personagens, fases, roster, desafios (JSON).
- `assets/` arte e som. `docs/` design (GDD), contratos entre as partes e estado de cada frente.
- `legacy/` versão antiga do protótipo (só referência).

Detalhes para desenvolvimento: [CLAUDE.md](CLAUDE.md).

Naruto © Masashi Kishimoto / Shueisha / Pierrot / Bandai Namco.
