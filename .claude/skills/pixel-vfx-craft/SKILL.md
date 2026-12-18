---
name: pixel-vfx-craft
description: Princípios de ofício de VFX em pixel art quadro a quadro (fases contraste → clarão → pico → queda → resto, tempos em ms e em quadros, linguagem de formas, rampas de cor, brilho sem alfa, smear, dissipação por erosão, leitura a 1x, tabela de tamanhos e durações por tipo de efeito, antipadrões). Use ao planejar, descrever num prompt, desenhar ou revisar um efeito de jogo 2D (explosão, faísca de golpe, corte, fumaça, poeira, fogo, raio, aura, portal, onda de choque, projétil), ou quando um efeito parece "ruído", "alvo de tiro", "anel de carregamento", "mole" ou "piscando". Pixel VFX craft rules, hit spark, slash, explosion, smoke, timing, shape language.
license: MIT
---

# Pixel VFX craft (extraído de HoangLong256/spritefx)

Esta pasta traz **só o conhecimento de ofício** da skill `spritefx`: o arquivo [references/craft.md](references/craft.md), copiado
sem alteração, e o resumo de regras abaixo, copiado do `SKILL.md` original. A ferramenta em si (especificação JSON, renderizador
e auditorias em Python) **não está aqui** e não é necessária para usar as regras. Detalhes em [ORIGEM.md](ORIGEM.md).

## Como ler

- Palavras entre crases como `envelope`, `smoke_tail`, `core_warm`, `break_up`, `field`, `value_mode`, `examples/explosion.json`
  são nomes de auditorias, campos e exemplos da ferramenta original. Aqui servem só de rótulo da regra: leia a frase, ignore o nome.
- Os tempos estão em milissegundos e em "ticks" de 30 fps. Para converter: quadros de folha = duração ÷ (1000 ÷ fps da folha);
  quadros de jogo a 60 Hz = ms ÷ 16,7.
- As contagens "Frames (hand-drawn)" da tabela de efeitos (seção 11 do `craft.md`) são desenhos distintos, que é o que se pede
  numa folha de sprite; a ferramenta original desenha mais quadros no mesmo tempo.

## Quando abrir o `craft.md`

| Preciso de... | Seção |
|---|---|
| Fases e tempos de explosão, impacto, corte, efeito persistente | 1. Timing and phases |
| Forma certa para cada tipo (pontudo = perigo, redondo = benigno, fogo, corte em crescente) | 2. Shape language |
| Rampa de cor (núcleo quente e claro, borda fria e escura; 4 a 6 degraus; hex medidos) | 3. Value and colour ramps |
| Brilho sem alfa (quadro escuro de contraste, halo em degraus) | 4. Faking glow inside a palette |
| Smear | 5. Smears |
| Movimento menor que 1 px | 6. Sub-pixel motion |
| Como um efeito some (bolha → crescente → pontos), quando usar dither | 7. Erosion, not alpha or dither |
| Contorno em efeito e em projétil | 8. Outlines |
| Leitura em tamanho real, quantidade de faíscas | 9. Readable at 1× |
| Em que quadro cai o dano, hit-stop, tremor | 10. Gameplay coupling |
| Tamanho, número de desenhos, duração, rampa e camadas por tipo de efeito | 11. Effect table |
| O que deu errado na prática e por quê | 12. Anti-patterns |

## Craft rules (short form)

Texto original do `SKILL.md` do spritefx, sem alteração:

- **Fast rise, slow decay.** The peak comes in the first third; the decay is at least 1.5× the rise; smoke outlasts fire (`envelope`, `smoke_tail`).
- **Flash first.** A dark contrast frame (optional), then the brightest frame, then the biggest (`flash_order`, `contrast_frame`). A flash lasts 1–2 frames (33–100 ms, `hold`).
- **Hot core, cool rim.** White and yellow inside, orange and red outside; never a flat white blob (`core_warm`). A ring or rim starts darker than the core.
- **Fade by erosion.** Shapes break up (blob → crescent → dots) while the colour steps down the ramp. No alpha, and dither only on big soft volumes.
- **Clusters, not noise.** No orphan pixels except deliberate sparks; no speckle; edges that don't blink A-B-A (`orphans`, `speckle`, `flicker`).
- **Readable on any background.** The peak's rim contrasts with dark, mid and light ground (`readability`); add `outline: dark` or a darker rim step when it doesn't.
- **End clean, loop seamless.** A one-shot's last frame is empty (`residue`); a loop's last frame leads into its first (`seam`).
- **Real speed.** Every type has a duration budget (`duration`): a hit 100–400 ms, an explosion 0.5–1.5 s, a fire loop 0.4–3 s.

## Uso típico

1. **Antes de pedir ou desenhar um efeito:** escolha o tipo na tabela da seção 11 (tamanho, desenhos, duração, rampa, camadas) e
   escreva as fases da seção 1. Isso vira o roteiro quadro a quadro do pedido.
2. **Ao revisar uma folha:** passe as oito regras acima e os antipadrões da seção 12, olhando a folha em tamanho real sobre fundo
   escuro e claro. Diga qual regra falhou e em qual quadro.
3. **Ao ligar no jogo:** seção 10 (o evento de dano cai no quadro do clarão ou da explosão, nunca no quadro de contraste).
