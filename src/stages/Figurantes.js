// FRENTE CENÁRIOS — vida no cenário: figurantes de fundo, sem colisão e sem combate.
// Campo opcional "figurantes" da fase/parte:
//   { "tipo": "gaivotas", "qtd": 4, "yMin": 70, "yMax": 150, "fx": "fx:cen_passaros" }  bando cruzando o céu (desenhado em código;
//        com "fx" usa essa folha de efeito, quadro a quadro, se ela existir)
//   { "tipo": "sprite", "folha": { "imagem": "...png", "larguraQuadro": 48, "alturaQuadro": 64, "quadros": 4, "fps": 6 },
//     "x": 900, "y": 214, "rolagem": 1, "vx": -40, "ate": 600, "balanco": 0 }  figurante animado (pescador fugindo, operário, barco balançando)
//     vx: anda (px/s) até "ate" e some; balanco: sobe e desce (barco). Sem a imagem carregada o figurante é ignorado.
import { LARGURA, PROF } from '../core/constantes.js';

function gaivotaTex(scene) {
  if (scene.textures.exists('fig:gaivota0')) return;
  const asa = (g, cima) => {
    g.fillStyle(0xf2f4f6);
    if (cima) g.fillRect(0, 0, 2, 1).fillRect(2, 1, 1, 1).fillRect(3, 2, 1, 1).fillRect(4, 1, 1, 1).fillRect(5, 0, 2, 1);
    else g.fillRect(0, 2, 2, 1).fillRect(2, 1, 1, 1).fillRect(3, 2, 1, 1).fillRect(4, 1, 1, 1).fillRect(5, 2, 2, 1);
  };
  ['fig:gaivota0', 'fig:gaivota1'].forEach((k, i) => {
    const g = scene.make.graphics({ x: 0, y: 0 }, false); asa(g, i === 0); g.generateTexture(k, 7, 3); g.destroy();
  });
}

export class Figurantes {
  static preload(scene, lista) {
    for (const f of lista || []) {
      if (f.tipo === 'sprite' && f.folha?.imagem) {
        const k = `fig:${f.folha.imagem}`;
        if (!scene.textures.exists(k)) scene.load.spritesheet(k, f.folha.imagem, { frameWidth: f.folha.larguraQuadro, frameHeight: f.folha.alturaQuadro });
      }
    }
  }

  constructor(scene, fase) {
    this.scene = scene;
    this.itens = [];
    this.t = 0;
    for (const f of fase.figurantes || []) {
      if (f.tipo === 'gaivotas') this.criarGaivotas(f);
      else if (f.tipo === 'sprite') this.criarSprite(f);
    }
  }

  criarGaivotas(f) {
    gaivotaTex(this.scene);
    const folha = f.fx && this.scene.textures.exists(f.fx) ? f.fx : null;
    for (let i = 0; i < (f.qtd ?? 4); i++) {
      const img = (folha ? this.scene.add.sprite(0, 0, folha, 0) : this.scene.add.image(0, 0, 'fig:gaivota0'))
        .setScrollFactor(0).setDepth(PROF.FUNDO + 40).setAlpha(folha ? 1 : 0.85);
      if (f.tom) img.setTint(Phaser.Display.Color.HexStringToColor(f.tom).color);   // "tom": escurece o bando (morcegos sobre fundo escuro)
      this.itens.push({
        tipo: 'gaivota', img, folha, nq: folha ? this.scene.textures.get(folha).frameTotal - 1 : 2, x: Phaser.Math.Between(-200, LARGURA), y: Phaser.Math.Between(f.yMin ?? 70, f.yMax ?? 150),
        vx: Phaser.Math.Between(18, 34) * (Math.random() < 0.3 ? -1 : 1), fase: Math.random() * 6, yMin: f.yMin ?? 70, yMax: f.yMax ?? 150,
      });
    }
  }

  criarSprite(f) {
    const k = `fig:${f.folha?.imagem}`;
    if (!this.scene.textures.exists(k)) return;
    const img = this.scene.add.sprite(f.x, f.y, k, 0).setOrigin(0.5, 1).setScrollFactor(f.rolagem ?? 1, 0)
      .setDepth(f.ordemY !== undefined ? PROF.LUTADORES + f.ordemY : PROF.FUNDO + 60);
    if (f.vx < 0) img.setFlipX(true);
    this.itens.push({ tipo: 'sprite', img, f, x: f.x, y: f.y, q: 0 });
  }

  atualizar(dt) {
    this.t += dt;
    for (const it of this.itens) {
      if (it.tipo === 'gaivota') {
        it.x += it.vx * dt;
        if (it.x > LARGURA + 20) it.x = -20; if (it.x < -20) it.x = LARGURA + 20;
        const y = it.y + Math.sin(this.t * 1.3 + it.fase) * 6;
        it.img.setPosition(Math.round(it.x), Math.round(y));
        if (it.folha) it.img.setFrame(Math.floor(this.t * 8 + it.fase) % it.nq);
        else it.img.setTexture(Math.floor(this.t * 5 + it.fase) % 2 ? 'fig:gaivota0' : 'fig:gaivota1');
        it.img.setFlipX(it.vx < 0);
      } else if (it.tipo === 'sprite' && it.img.active) {
        const f = it.f;
        if (f.vx) {
          it.x += f.vx * dt;
          if (f.ate !== undefined && (f.vx > 0 ? it.x >= f.ate : it.x <= f.ate)) { it.img.destroy(); continue; }
        }
        const bal = f.balanco ? Math.round(Math.sin(this.t * 1.8) * f.balanco) : 0;
        it.img.setPosition(Math.round(it.x), it.y + bal);
        const nq = f.folha.quadros || 1;
        if (nq > 1) it.img.setFrame(Math.floor(this.t * (f.folha.fps || 6)) % nq);
      }
    }
  }
}
