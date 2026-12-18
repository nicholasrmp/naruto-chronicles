---
name: nc-vfx-quadro-a-quadro
description: Princípios e checklist de efeitos visuais 2D quadro a quadro em pixel art para jogo de luta / beat 'em up (impacto, fumaça, chakra, fogo, explosão, projétil, aura). Use ao planejar, pedir, importar, posicionar ou revisar folhas de efeito (sprite sheets de VFX), ao decidir quantos quadros e fps um efeito precisa, ou quando um efeito "não combina", "está pequeno", "treme" ou "esconde o personagem".
---

# VFX 2D quadro a quadro (processo do Naruto Chronicles)

## 1. Anatomia de um efeito de disparo único
**nasce → pico → some.** O pico é 1 quadro (2 no máximo) e é o maior e mais claro; a dissipação leva mais quadros que o nascimento.
| Efeito | Quadros | fps | Observação |
|---|---|---|---|
| faísca de golpe | 4–5 | 18–20 | pico no 2º quadro; some em fagulhas |
| impacto forte / explosão | 6–8 | 14–18 | anel ou fumaça escura na dissipação |
| fumaça (poof) | 6–8 | 14–18 | nuvem cheia no 2º–3º quadro, depois se parte em tufos |
| poeira de pouso | 5–6 | 14 | baixa e larga, ancorada no chão |
| bloqueio / guarda quebrada | 4–5 | 14–16 | forma direcional (arco) virada para o atacante |
| onda de choque / rachadura | 5–6 | 10–14 | ancorada no chão, cresce para os lados |
Efeito de golpe rápido dura 0,2–0,35 s; invocação/explosão 0,5–0,8 s. Mais que isso atrasa a leitura da luta.

## 2. Laços (aura, projétil, fogo, esfera)
4–6 quadros; o último emenda no primeiro; **o centro não anda** entre quadros (senão treme); o giro é uniforme
(shuriken: 4 posições de 22°). Fogo que acompanha o alvo: 4 quadros a 10 fps bastam.

## 3. Folha e quadro
- Um efeito por folha; quadros do mesmo tamanho; **1 px de margem**: nada encosta na borda do quadro.
- Mesma escala em todos os quadros (reduzir a folha inteira pelo maior quadro, nunca quadro a quadro).
- Âncora: `base` para o que nasce do chão (desenho encostado embaixo, centrado na horizontal); `centro` para o resto.
- Tamanho pensado contra o boneco (aqui ~92 px): faísca 48, impacto forte 80, fumaça 80, esfera na mão 48, aura ≤ 1,5× o boneco.
  Aura do dobro da altura esconde o personagem e bate no HUD.
- Paleta curta (≤ 24 cores na folha), sem semitransparência, sem a cor do fundo dentro do desenho.
- Objeto pequeno (kunai 40×14, shuriken 20×20): poucas cores chapadas e contorno; reduzir uma pintura detalhada vira borrão.

## 4. No jogo
- O efeito toca **no instante do contato**, no ponto do contato; a pausa de impacto (hit-stop) segura os dois lutadores, não o efeito.
- Profundidade: aura e chamas de carga **atrás** do corpo; faísca, bloqueio e esfera **na frente**; chão (poeira, rachadura) logo abaixo dos pés.
- Efeito direcional espelha com quem olha (`flipX`); efeito preso à mão segue os pontos do quadro da animação.
- Enquanto a folha não existe, o código desenha um provisório: a troca não pode exigir mexer em quem chama (`tocarFx` devolve `null`).
- Nunca embutir efeito no sprite do personagem.

## 5. Revisão rápida de uma folha importada
0 pixels do fundo · 0 semitransparentes · nenhum quadro vazio · nada encostando na borda · centro estável nos laços ·
base encostada nas de chão · ordem nasce→pico→some · legível a 1× sobre o cenário escuro e o claro.
