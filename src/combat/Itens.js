// FRENTE PERSONAGENS — itens no chão (NTSD: pegar leve/pesado/arma) e o item pesado arremessado em arco.
//
// CONTRATO com a Frente 2: a cena da fase pode ter uma lista opcional `scene.itens` (array de ItemChao).
// Sem a lista nada muda. Para criar um item: `ItemChao.criar(scene, { tipo, id, x, y, dano?, usos?, forma? })`
// (cria e já põe em scene.itens) ou `new ItemChao(scene, cfg)` e `scene.itens.push(item)`.
//   tipo 'leve'   (shuriken, kunai solta, pedra): Ataque = arremessa (vira Projetil, dano padrão 30).
//   tipo 'pesado' (caixote, pedra grande): anda a 55%, sem correr/pular; Ataque = arremessa em arco (dano 70, derruba).
//   tipo 'arma'   (kunai na mão): o ataque1 vira 'ataque_arma' (+40% dano, +8 de alcance) por `usos` golpes (padrão 6).
// Textura opcional `item:<id>` (imagem solta, pés no centro da borda de baixo); sem ela, desenho provisório em código.
// O Lutador pega com Ataque perto (|dx| < 20, |dy| < 10), solta ao levar golpe e remove o item de scene.itens ao gastá-lo.
import { PROF } from '../core/constantes.js';
import { tremer } from './efeitos.js';

const GRAVIDADE = 1400;
const USOS_PADRAO = 6;

export class ItemChao {
  constructor(scene, cfg) {
    this.scene = scene;
    this.tipo = cfg.tipo || 'leve';
    this.id = cfg.id || (this.tipo === 'pesado' ? 'caixote' : this.tipo === 'arma' ? 'kunai' : 'shuriken');
    this.x = cfg.x; this.y = cfg.y;
    this.dano = cfg.dano;
    this.forma = cfg.forma;
    this.usos = cfg.usos ?? (this.tipo === 'arma' ? USOS_PADRAO : 1);
    this.dono = null;          // Lutador que está segurando (null = no chão)
    this.removido = false;
    this.sombra = scene.add.ellipse(this.x, this.y, 22, 6, 0x000000, 0.3);
    this.obj = criarDesenho(scene, this.id, this.tipo);
    this.posicionar();
  }

  /** Cria e registra em scene.itens. */
  static criar(scene, cfg) {
    const i = new ItemChao(scene, cfg);
    (scene.itens ||= []).push(i);
    return i;
  }

  posicionar() {
    this.obj.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y - 1).setScale(1).setVisible(true);
    this.sombra.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.CHAO + 1).setVisible(true);
  }

  // Chamado pelo Lutador a cada quadro enquanto segura.
  segurar(L, yTela) {
    this.sombra.setVisible(false);
    const alto = this.tipo === 'pesado';
    // pesado: fica nas mãos erguidas. O personagem pode dizer onde elas estão em cada animação/quadro (desenho.itemPesado, ver CONTRATOS §1).
    const mao = alto ? L.pontoItemPesado?.() : null;
    this.obj.setPosition(Math.round(L.x + (mao ? L.olhar * mao[0] : alto ? 0 : L.olhar * 14)), Math.round(yTela - (mao ? mao[1] : alto ? 78 : 34)))
      .setDepth(PROF.LUTADORES + L.y + 0.6).setScale(L.olhar, 1).setVisible(true);
  }

  soltar(x, y) {
    this.x = x; this.y = y; this.dono = null;
    this.posicionar();
  }

  destruir() {
    this.removido = true;
    this.obj?.destroy(); this.sombra?.destroy();
    this.obj = this.sombra = null;
  }
}

// Desenho provisório (pés em (0, 0)); com a textura item:<id> usa a imagem.
function criarDesenho(scene, id, tipo) {
  if (scene.textures.exists(`item:${id}`)) return scene.add.image(0, 0, `item:${id}`).setOrigin(0.5, 1);
  const g = scene.add.graphics();
  if (tipo === 'pesado') {
    if (id.includes('pedra')) {
      g.fillStyle(0x7d776c, 1).fillEllipse(0, -8, 24, 16).lineStyle(1, 0x2b2824, 1).strokeEllipse(0, -8, 24, 16);
      g.fillStyle(0x9a9488, 1).fillEllipse(-4, -11, 9, 5);
    } else {
      g.fillStyle(0x8a5a2b, 1).fillRect(-11, -20, 22, 20).lineStyle(1, 0x3a2410, 1).strokeRect(-11, -20, 22, 20);
      g.lineBetween(-11, -20, 11, 0).lineBetween(11, -20, -11, 0);
    }
  } else if (id === 'pedra') {
    g.fillStyle(0x8a8478, 1).fillCircle(0, -5, 5).lineStyle(1, 0x2b2824, 1).strokeCircle(0, -5, 5);
  } else if (id === 'kunai' || tipo === 'arma') {
    g.fillStyle(0xc9cdd6, 1).fillTriangle(-9, -5, 6, -5, 11, -4).fillTriangle(-9, -3, 6, -3, 11, -4);
    g.fillStyle(0x2b2b33, 1).fillRect(-14, -6, 6, 4);
    g.lineStyle(1, 0xc9cdd6, 1).strokeCircle(-16, -4, 2);
  } else {
    g.fillStyle(0xc9cdd6, 1).fillTriangle(-7, -7, 0, -14, 7, -7).fillTriangle(-7, -7, 0, 0, 7, -7);
    g.fillStyle(0x6b7280, 1).fillCircle(0, -7, 2);
  }
  return g;
}
export { criarDesenho };

/**
 * Item pesado arremessado em arco (vira "projétil" do Lutador dono: mesma interface atualizar/vivo/destruir).
 * Acerta o primeiro alvo no caminho (dano do golpe, derruba) e se desfaz ao acertar ou ao cair.
 */
export class ItemArremessado {
  constructor(dono, golpe, item) {
    this.dono = dono; this.golpe = golpe; this.scene = dono.scene;
    this.item = item;
    this.olhar = dono.olhar;
    this.x = dono.x + this.olhar * 20; this.y = dono.y; this.z = dono.z + 58;   // sai das mãos estendidas à frente (quadro do arremesso)
    this.zBase = dono.z;
    this.vx = this.olhar * 230; this.vz = 200;
    this.vivo = true;
    this.giro = 0;
    this.obj = criarDesenho(this.scene, item.id, item.tipo);
    this.obj.setOrigin?.(0.5, 0.5);
  }

  get atacante() {
    return { x: this.x - this.olhar * 6, y: this.y, z: this.zBase, olhar: this.olhar, def: this.dono.def, equipe: this.dono.equipe, indice: this.dono.indice, id: this.dono.id };
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    this.x += this.vx * dt;
    this.vz -= GRAVIDADE * dt;
    this.z += this.vz * dt;
    for (const a of alvos) {
      if (!a.vivo || a === this.dono || typeof a.receberGolpe !== 'function') continue;
      if (a.equipe !== undefined && a.equipe === this.dono.equipe) continue;
      if (Math.abs(a.x - this.x) > 22 || Math.abs(a.y - this.y) > 16 || Math.abs(((a.z || 0) + 30) - this.z) > 46) continue;
      const r = a.receberGolpe(this.atacante, this.golpe);
      if (!r) continue;
      if (r !== 'kawarimi') {
        a.aplicarPausa?.(this.golpe.pausa ?? 7);
        this.dono.contarAcerto?.(this.golpe, a);
      }
      this.quebrar();
      return;
    }
    if (this.z <= 0) { this.quebrar(); return; }
    this.giro += 540 * dt * this.olhar;
    this.obj.setPosition(Math.round(this.x), Math.round(this.y - this.z)).setDepth(PROF.LUTADORES + this.y + 1).setAngle(this.giro);
  }

  quebrar() {
    const s = this.scene, x = this.x, y = this.y - Math.max(0, this.z);
    for (let i = 0; i < 5; i++) {
      const c = s.add.rectangle(x, y, 4, 4, 0x8a5a2b).setDepth(PROF.EFEITOS);
      s.tweens.add({ targets: c, x: x + (i - 2) * 9, y: y + 6 + (i % 2) * 5, alpha: 0, angle: 180, duration: 320, onComplete: () => c.destroy() });
    }
    if (this.golpe.tremor) tremer(s, 120, this.golpe.tremor);
    this.destruir();
  }

  destruir() {
    this.vivo = false;
    this.obj?.destroy();
    this.obj = null;
  }
}
