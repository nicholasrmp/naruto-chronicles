// FRENTE CENÁRIOS — sombra de contato dos objetos do cenário (pedido dos juízes, rodada 1: "objetos parecem colados no chão").
// Núcleo escuro + halo suave, deslocados 3 px para a direita (a luz das âncoras vem do alto à esquerda). É um Graphics com origem no
// pé do objeto, então dá para mover, apagar (alpha) e achatar (scaleY) como um sprite.
export function sombraContato(scene, x, yBase, largura, { depth, rolagem = 1, forca = 1 } = {}) {
  const l = Math.max(10, largura);
  const g = scene.add.graphics({ x, y: yBase });
  g.fillStyle(0x10161a, 0.16 * forca).fillEllipse(3, 0, l * 1.32, 12);
  g.fillStyle(0x10161a, 0.30 * forca).fillEllipse(2, 0, l * 0.96, 7);
  g.fillStyle(0x0a0e10, 0.22 * forca).fillEllipse(1, 0, l * 0.62, 4);
  if (depth !== undefined) g.setDepth(depth);
  if (rolagem !== 1) g.setScrollFactor(rolagem, 0);
  return g;
}
