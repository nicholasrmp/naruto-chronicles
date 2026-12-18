// FRENTE CENÁRIOS — decalques do chão (pedido dos juízes, rodada 1: "chão uniforme e vazio, o mesmo desenho a cada 640 px").
// Campo opcional "decalques" da fase/parte (docs/CONTRATOS.md):
//   { "imagens": ["png", ...], "porMil": 22, "semente": 3, "evitar": [[x0, x1], ...] }
// Espalha os decalques pela faixa andável (chao.yMin+6 .. chao.yMax-4) com sorteio fixo por parte (sempre igual), espelhando alguns,
// por cima do chão e por baixo das sombras/objetos. "porMil" = quantos a cada 1000 px de largura; "evitar" = trechos de x sem decalque
// (ex.: em cima de uma poça ou de um vão).
import { PROF } from '../core/constantes.js';

export class Decalques {
  static preload(scene, listas) {
    for (const d of (listas || []).filter(Boolean))
      for (const img of d.imagens || []) if (!scene.textures.exists(`decal:${img}`)) scene.load.image(`decal:${img}`, img);
  }

  constructor(scene, fase) {
    const d = fase.decalques;
    if (!d?.imagens?.length) return;
    const chaves = d.imagens.map((i) => `decal:${i}`).filter((k) => scene.textures.exists(k));
    if (!chaves.length) return;
    let semente = (d.semente ?? 1) * 9301 + 49297;
    const sorte = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
    const largura = fase.largura || 2000;
    const n = Math.round((d.porMil ?? 22) * largura / 1000);
    const { yMin, yMax } = scene.chao;
    for (let i = 0; i < n; i++) {
      const x = Math.round(sorte() * largura);
      if ((d.evitar || []).some(([a, b]) => x >= a && x <= b)) continue;
      const y = Math.round(yMin + 6 + sorte() * (yMax - yMin - 10));
      const k = chaves[Math.floor(sorte() * chaves.length)];
      scene.add.image(x, y, k).setOrigin(0.5, 1).setFlipX(sorte() < 0.5).setDepth(PROF.CHAO - 5);
    }
  }
}
