// FRENTE CENÁRIOS — perigos do cenário: ferem QUALQUER lutador (jogador ou inimigo), então dá para usá-los contra os inimigos.
// Campo opcional "perigos" da fase/parte (ver docs/CONTRATOS.md §2):
//   { "tipo": "carga",  "x": 900, "y": 290, "altura": 120, "dano": 90, "cordaY": 125 }   carga pendurada (guindaste): acerte-a para cair em quem estiver embaixo
//   { "tipo": "fogo",   "x": 1500, "y": 250, "raio": 18, "dano": 22 }     fogueira: queima quem encostar (a cada 0,5 s)
//   { "tipo": "tronco", "x": 520, "y": 300, "imagem": "png" }      tronco no chão: chute e ele rola derrubando inimigos
//   { "tipo": "vao",    "x": 1200, "largura": 90, "yMin": 300, "yMax": 347 }  buraco no chão: quem cair nele DERRUBADO despenca
// E automático: se o chão tem "xMax", depois dele é queda (beira) para quem for arremessado para lá.
// Inimigos derrubados no vão/beira caem (nocaute). Jogador derrubado no vão perde 15% da vida e volta para a beirada.
// Quem está de pé não entra no vão (é empurrado para a borda) — só cai quem é arremessado.
import { PROF, FONTE } from '../core/constantes.js';
import { bus, EV } from '../core/EventBus.js';
import { tremer, temFx, tocarFx } from '../combat/efeitos.js';

const ATAQUE_CENARIO = { x: 0, olhar: 1, equipe: 'cenario', id: 'cenario', def: { atributos: { ataque: 100 } } };

function textura(scene, chave, w, h, desenhar) {
  if (scene.textures.exists(chave)) return chave;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  desenhar(g); g.generateTexture(chave, w, h); g.destroy();
  return chave;
}

// ---------- carga pendurada ----------
class Carga {
  constructor(sist, d) {
    const s = sist.scene;
    this.sist = sist; this.d = d;
    this.x = d.x; this.y = d.y; this.alturaDesenho = d.altura ?? 120;
    this.cordaY = d.cordaY ?? 40;        // y de tela onde a corda começa (ex.: embaixo da roldana do pórtico)
    this.z = 40;                         // altura lógica para os golpes alcançarem (o desenho fica mais alto)
    this.vivo = true; this.equipe = 'cenario'; this.estado = 'pendurada';
    const tex = s.textures.exists('perigo:carga') ? 'perigo:carga' : textura(s, 'perigo:carga:prov', 48, 34, (g) => {
      g.fillStyle(0x000000).fillRect(0, 0, 48, 34);
      g.fillStyle(0x8a6a48).fillRect(2, 2, 44, 30);
      g.fillStyle(0x5e4630).fillRect(2, 10, 44, 3).fillRect(2, 22, 44, 3).fillRect(14, 2, 3, 30).fillRect(31, 2, 3, 30);
    });
    this.corda = s.add.graphics().setDepth(PROF.LUTADORES + this.y - 1);
    this.spr = s.add.image(this.x, this.y - this.alturaDesenho, tex).setOrigin(0.5, 1).setDepth(PROF.LUTADORES + this.y);
    this.sombra = s.add.ellipse(this.x, this.y, 46, 10, 0x000000, 0.25).setDepth(PROF.CHAO + 1);
    this.t = Math.random() * 6;
  }

  receberGolpe() {
    if (this.estado !== 'pendurada') return false;
    this.estado = 'soltando'; this.timer = 0.3;
    tremer(this.sist.scene, 80, 0.002);
    return false;   // não conta combo
  }

  atualizar(dt, lutadores) {
    this.t += dt;
    if (this.estado === 'pendurada') {
      const bal = Math.sin(this.t * 1.6) * 2;
      this.spr.setPosition(this.x + bal, this.y - this.alturaDesenho);
      this.corda.clear().lineStyle(1, 0x2a2420, 1).lineBetween(this.x, this.cordaY, this.x + bal, this.y - this.alturaDesenho - this.spr.height + 1);
      this.sombra.setAlpha(0.18 + 0.06 * Math.sin(this.t * 3));
    } else if (this.estado === 'soltando') {
      this.timer -= dt;
      this.spr.x = this.x + (Math.floor(this.t * 30) % 2 ? 2 : -2);
      if (this.timer <= 0) { this.estado = 'caindo'; this.vz = 0; this.h = this.alturaDesenho; this.corda.clear(); }
    } else if (this.estado === 'caindo') {
      this.vz += 1600 * dt; this.h -= this.vz * dt;
      this.spr.setPosition(this.x, this.y - Math.max(0, this.h));
      this.sombra.setAlpha(0.45);
      if (this.h <= 0) this.impacto(lutadores);
    }
  }

  impacto(lutadores) {
    const s = this.sist.scene;
    this.estado = 'quebrada'; this.vivo = false;
    tremer(s, 200, 0.008);
    const g = { dano: this.d.dano ?? 90, derruba: true, empurrao: 14, quebraDefesa: true, nome: 'carga' };
    for (const L of lutadores) {
      if (!L.vivo || L.z > 30) continue;
      if (Math.abs(L.x - this.x) < 34 && Math.abs(L.y - this.y) < 18) L.receberGolpe({ ...ATAQUE_CENARIO, x: this.x, y: this.y }, g);
    }
    if (!tocarFx(s, 'fx:cen_lascas', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1 })) this.sist.lascas(this.x, this.y, 0x8a6a48, 14);
    tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 2 });
    s.tweens.add({ targets: [this.spr, this.sombra], alpha: 0, duration: 400, delay: 200, onComplete: () => { this.spr.destroy(); this.sombra.destroy(); this.corda.destroy(); } });
    if (this.d.conteudo) this.sist.scene.objetos?.soltarItem(this.d.conteudo, this.x, this.y + 4);
  }
}

// ---------- fogueira ----------
class Fogo {
  constructor(sist, d) {
    const s = sist.scene;
    this.sist = sist; this.d = d; this.x = d.x; this.y = d.y; this.raio = d.raio ?? 18;
    this.cool = new Map();
    textura(s, 'perigo:chama', 3, 3, (g) => g.fillStyle(0xffffff).fillRect(0, 0, 3, 3));
    textura(s, 'perigo:lenha', 34, 8, (g) => { g.fillStyle(0x3a2616).fillRect(0, 2, 34, 4); g.fillStyle(0x5a3a22).fillRect(4, 0, 26, 3).fillRect(2, 5, 30, 3); });
    this.brilho = s.add.ellipse(this.x, this.y - 2, this.raio * 3, 12, 0xff9a3a, 0.18).setDepth(PROF.CHAO + 2).setBlendMode('ADD');
    // arte (folhas fx:cen_fogueira + fx:cen_fumaca_sobe); sem ela, lenha e partículas provisórias
    this.spr = tocarFx(s, 'fx:cen_fogueira', this.x, this.y + 3, { ancora: 'base', laco: true, depth: PROF.LUTADORES + this.y - 1 });
    if (this.spr) {
      this.fumaca = tocarFx(s, 'fx:cen_fumaca_sobe', this.x + 2, this.y - 30, { ancora: 'base', laco: true, depth: PROF.LUTADORES + this.y - 2 });
      this.fumaca?.setAlpha(0.75);
      return;
    }
    this.lenha = s.add.image(this.x, this.y, 'perigo:lenha').setOrigin(0.5, 1).setDepth(PROF.LUTADORES + this.y - 1);
    this.particulas = s.add.particles(this.x, this.y - 4, 'perigo:chama', {
      x: { min: -this.raio * 0.6, max: this.raio * 0.6 }, speedY: { min: -60, max: -30 }, speedX: { min: -8, max: 8 },
      lifespan: { min: 300, max: 600 }, scale: { start: 1.6, end: 0.3 }, frequency: 35, quantity: 2,
      tint: [0xfff2a0, 0xffb040, 0xff6020], alpha: { start: 1, end: 0 }, blendMode: 'ADD',
    }).setDepth(PROF.LUTADORES + this.y);
  }

  atualizar(dt, lutadores) {
    this.brilho.setAlpha(0.14 + 0.06 * Math.random());
    for (const L of lutadores) {
      const c = (this.cool.get(L) || 0) - dt; this.cool.set(L, c);
      if (c > 0 || !L.vivo || L.z > 10) continue;
      const nx = (L.x - this.x) / this.raio, ny = (L.y - this.y) / (this.raio * 0.5);
      if (nx * nx + ny * ny <= 1) {
        L.receberGolpe({ ...ATAQUE_CENARIO, x: this.x - Math.sign(L.x - this.x || 1), y: this.y }, { dano: this.d.dano ?? 22, empurrao: 12, atordoamento: 16, nome: 'fogo' });
        this.cool.set(L, 0.5);
      }
    }
  }
}


// ---------- tronco que rola (chute e ele desliza rolando, derrubando quem estiver no caminho) ----------
//   { "tipo": "tronco", "x": 520, "y": 300, "imagem": "png", "dano": 45, "alcance": 420 }
class Tronco {
  constructor(sist, d) {
    const s = sist.scene;
    this.sist = sist; this.d = d; this.x = d.x; this.y = d.y; this.z = 0;
    this.vivo = true; this.equipe = 'cenario'; this.estado = 'parado'; this.vx = 0; this.andou = 0; this.atingidos = new Set();
    const k = d.imagem && s.textures.exists(`perigo:img:${d.imagem}`) ? `perigo:img:${d.imagem}` : textura(s, 'perigo:tronco:prov', 90, 22, (g) => {
      g.fillStyle(0x3a2616).fillRect(0, 0, 90, 22); g.fillStyle(0x7a5636).fillRect(2, 2, 86, 18); g.fillStyle(0xa8794a).fillEllipse(8, 11, 12, 18);
    });
    this.spr = s.add.image(this.x, this.y + 2, k).setOrigin(0.5, 1).setDepth(PROF.LUTADORES + this.y);
    this.sombra = s.add.ellipse(this.x, this.y + 1, this.spr.width * 0.9, 8, 0x000000, 0.28).setDepth(PROF.CHAO + 1);
  }

  receberGolpe(atacante) {
    if (this.estado !== 'parado') return false;
    this.estado = 'rolando';
    this.vx = (atacante?.olhar || Math.sign(this.x - (atacante?.x ?? this.x - 1)) || 1) * 300;
    this.atacante = atacante;
    tremer(this.sist.scene, 80, 0.003);
    return false;
  }

  atualizar(dt, lutadores) {
    if (this.estado !== 'rolando') return;
    const s = this.sist.scene;
    const passo = this.vx * dt;
    this.x += passo; this.andou += Math.abs(passo);
    const bal = Math.round(Math.abs(Math.sin(this.andou / 9)) * 2);
    this.spr.setPosition(Math.round(this.x), this.y + 2 - bal);
    this.sombra.setPosition(Math.round(this.x), this.y + 1);
    const meio = this.spr.width / 2;
    for (const L of lutadores) {
      if (!L.vivo || L.equipe === 'jogador' || this.atingidos.has(L) || L.z > 30) continue;
      if (Math.abs(L.x - this.x) < meio && Math.abs(L.y - this.y) < 16) {
        this.atingidos.add(L);
        L.receberGolpe({ ...ATAQUE_CENARIO, x: this.x - Math.sign(this.vx), y: this.y, olhar: Math.sign(this.vx) },
          { dano: this.d.dano ?? 45, derruba: true, empurrao: 16, nome: 'tronco' });
      }
    }
    const cam = s.cameras.main;
    if (this.andou >= (this.d.alcance ?? 420) || this.x < cam.scrollX - 80 || this.x > cam.scrollX + 720) {
      this.estado = 'parou'; this.vivo = false;
      tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1 });
    }
  }
}


// ---------- selo explosivo (papel colado numa árvore/tronco) ----------
//   { "tipo": "selo", "x": 900, "y": 240, "alt": 60, "raio": 64, "dano": 60, "aviso": 1.2, "gatilho": 140 }
//   alguém chega a "gatilho" px → o selo pisca (aviso no chão) e explode; um golpe nele explode na hora (dá para pegar inimigos).
class Selo {
  constructor(sist, d) {
    const s = sist.scene;
    this.sist = sist; this.d = d; this.x = d.x; this.y = d.y; this.z = d.alt ?? 60;
    this.vivo = true; this.equipe = 'cenario'; this.estado = 'armado'; this.t = 0;
    const k = s.textures.exists('perigo:selo') ? 'perigo:selo' : textura(s, 'perigo:selo:prov', 8, 18, (g) => { g.fillStyle(0xe8dcb0).fillRect(0, 0, 8, 18); g.fillStyle(0x8a2a22).fillRect(2, 3, 4, 12); });
    this.spr = s.add.image(this.x, this.y - this.z, k).setOrigin(0.5, 1).setDepth(PROF.LUTADORES + this.y - 2);
    this.marca = s.add.ellipse(this.x, this.y, (d.raio ?? 64) * 2, (d.raio ?? 64), 0xff3020, 0).setDepth(PROF.CHAO + 2);
  }

  receberGolpe() { if (this.estado === 'armado' || this.estado === 'piscando') this.explodir(); return false; }

  atualizar(dt, lutadores) {
    if (!this.vivo) return;
    this.t += dt;
    if (this.estado === 'armado') {
      const g = this.d.gatilho ?? 140;
      if (lutadores.some((L) => L.vivo && Math.abs(L.x - this.x) < g && Math.abs(L.y - this.y) < 70)) { this.estado = 'piscando'; this.timer = this.d.aviso ?? 1.2; }
    } else if (this.estado === 'piscando') {
      this.timer -= dt;
      const pisca = Math.floor(this.t * 12) % 2;
      const s = this.sist.scene;
      if (s.textures.exists('perigo:selo_aceso')) this.spr.setTexture(pisca ? 'perigo:selo_aceso' : 'perigo:selo');
      else this.spr.setTint(pisca ? 0xff6040 : 0xffffff);
      this.marca.setFillStyle(0xff3020, 0.05 + 0.08 * pisca);                 // anel aceso e miolo leve (a elipse chapada parecia depuração)
      this.marca.setStrokeStyle(2, 0xffb060, 0.45 + 0.45 * pisca);
      if (this.timer <= 0) this.explodir();
    }
  }

  explodir() {
    const s = this.sist.scene;
    this.estado = 'explodiu'; this.vivo = false;
    this.spr.destroy(); this.marca.destroy();
    if (!tocarFx(s, 'fx:explosao', this.x, this.y - 20, { ancora: 'centro', depth: PROF.EFEITOS })) {
      const b = s.add.circle(this.x, this.y - 20, 10, 0xffa040, 0.9).setDepth(PROF.EFEITOS);
      s.tweens.add({ targets: b, scale: 5, alpha: 0, duration: 300, onComplete: () => b.destroy() });
    }
    tremer(s, 260, 0.01);
    const r = this.d.raio ?? 64;
    for (const L of [...s.jogadores, ...s.inimigos]) {
      if (!L.vivo || L.z > 50) continue;
      const nx = (L.x - this.x) / r, ny = (L.y - this.y) / (r * 0.5);
      if (nx * nx + ny * ny <= 1) L.receberGolpe({ ...ATAQUE_CENARIO, x: this.x, y: this.y, olhar: Math.sign(L.x - this.x) || 1 },
        { dano: this.d.dano ?? 60, derruba: true, empurrao: 18, quebraDefesa: true, nome: 'selo' });
    }
  }
}

// ---------- armadilha de corda (laço no chão) ----------
//   { "tipo": "corda", "x": 700, "y": 290, "largura": 44, "dano": 15 }  — quem pisar (jogador ou inimigo) cai; depois fica solta.
class Corda {
  constructor(sist, d) {
    const s = sist.scene;
    this.sist = sist; this.d = d; this.x = d.x; this.y = d.y; this.estado = 'armada';
    const k = s.textures.exists('perigo:corda') ? 'perigo:corda' : textura(s, 'perigo:corda:prov', 44, 8, (g) => { g.lineStyle(2, 0x8f846d).strokeEllipse(22, 4, 40, 6); });
    this.spr = s.add.image(this.x, this.y + 2, k).setOrigin(0.5, 1).setDepth(PROF.CHAO + 1.5);
  }

  atualizar(dt, lutadores) {
    if (this.estado !== 'armada') return;
    const meio = (this.d.largura ?? 44) / 2;
    const L = lutadores.find((l) => l.vivo && l.z < 4 && Math.abs(l.x - this.x) < meio && Math.abs(l.y - this.y) < 10);
    if (!L) return;
    const s = this.sist.scene;
    this.estado = 'solta';
    if (s.textures.exists('perigo:corda_solta')) this.spr.setTexture('perigo:corda_solta');
    L.receberGolpe({ ...ATAQUE_CENARIO, x: this.x - (L.olhar || 1) * 8, y: this.y, olhar: L.olhar || 1 }, { dano: this.d.dano ?? 15, derruba: true, empurrao: 4, nome: 'corda' });
    tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1, escala: 0.7 });
    if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto: 'Armadilha!', segundos: 1 });
  }
}

export class Perigos {
  constructor(scene, fase) {
    this.scene = scene;
    this.chao = fase.chao;
    this.cargas = []; this.fogos = []; this.vaos = []; this.troncos = []; this.selos = []; this.cordas = [];
    for (const d of fase.perigos || []) {
      if (d.tipo === 'carga') this.cargas.push(new Carga(this, d));
      else if (d.tipo === 'fogo') this.fogos.push(new Fogo(this, d));
      else if (d.tipo === 'tronco') this.troncos.push(new Tronco(this, d));
      else if (d.tipo === 'selo') this.selos.push(new Selo(this, d));
      else if (d.tipo === 'corda') this.cordas.push(new Corda(this, d));
      else if (d.tipo === 'vao') this.vaos.push({ x0: d.x, x1: d.x + (d.largura ?? 80), y0: d.yMin ?? this.chao.yMin, y1: d.yMax ?? this.chao.yMax, desenhar: d.desenhar !== false, imagem: d.imagem, furo: d.furo });
    }
    // beira: depois do fim do chão é queda
    if (this.chao.xMax !== undefined) this.vaos.push({ x0: this.chao.xMax + 14, x1: fase.largura + 400, y0: this.chao.yMin - 40, y1: this.chao.yMax + 40, desenhar: false, beira: true });
    this.desenharVaos();
    this.caindo = new Set();
  }

  // Vão provisório (até a arte pintar o buraco): borda escura + água lá embaixo.
  // Arte dos vãos: "imagem" (borda quebrada com o furo transparente) + "furo": [x, y, l, a] = retângulo do furo dentro da imagem;
  // a imagem é esticada para o furo cobrir exatamente o vão, e a água (fx:cen_agua_vao) fica embaixo, dentro do vão.
  static preload(scene, perigos) {
    for (const d of perigos || []) if (d.imagem && !scene.textures.exists(`perigo:img:${d.imagem}`)) scene.load.image(`perigo:img:${d.imagem}`, d.imagem);
  }

  desenharVaos() {
    const s = this.scene;
    const g = s.add.graphics().setDepth(PROF.CHAO + 0.5);
    for (const v of this.vaos) {
      if (!v.desenhar) continue;
      const k = v.imagem && `perigo:img:${v.imagem}`;
      if (k && s.textures.exists(k) && v.furo) {
        const [fx, fy, fl, fa] = v.furo, w = v.x1 - v.x0, h = v.y1 - v.y0, sx = w / fl, sy = h / fa;
        const agua = tocarFx(s, 'fx:cen_agua_vao', v.x0 + w / 2, v.y0 + h / 2, { ancora: 'centro', laco: true, depth: PROF.CHAO + 0.4 });
        if (agua) agua.setDisplaySize(w, h);
        else g.fillStyle(0x2b6068, 1).fillRect(v.x0, v.y0, w, h);
        s.add.image(v.x0 - fx * sx, v.y0 - fy * sy, k).setOrigin(0, 0).setScale(sx, sy).setDepth(PROF.CHAO + 0.6);
        continue;
      }
      g.fillStyle(0x1a2228, 1).fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
      g.fillStyle(0x56707a, 1).fillRect(v.x0 + 3, v.y0 + 8, v.x1 - v.x0 - 6, v.y1 - v.y0 - 8);
      g.fillStyle(0x7f98a0, 1);
      for (let y = v.y0 + 14; y < v.y1; y += 9) g.fillRect(v.x0 + 6 + (y * 7) % 13, y, 10, 1);
      g.fillStyle(0x000000, 0.5).fillRect(v.x0, v.y0, v.x1 - v.x0, 6);
    }
  }

  // Cargas podem ser acertadas pelos golpes do jogador.
  get alvos() { return [...this.cargas.filter((c) => c.estado === 'pendurada'), ...this.troncos.filter((t) => t.estado === 'parado'), ...this.selos.filter((x) => x.vivo)]; }

  lascas(x, y, cor, n) {
    const s = this.scene;
    for (let i = 0; i < n; i++) {
      const p = s.add.rectangle(x + Phaser.Math.Between(-14, 14), y - Phaser.Math.Between(4, 30), Phaser.Math.Between(2, 5), Phaser.Math.Between(2, 4), i % 2 ? cor : 0x000000).setDepth(PROF.LUTADORES + y + 1);
      s.tweens.add({ targets: p, x: p.x + Phaser.Math.Between(-50, 50), y: y + Phaser.Math.Between(-2, 8), angle: Phaser.Math.Between(-360, 360), duration: 450, ease: 'Quad.easeOut' });
      s.tweens.add({ targets: p, alpha: 0, delay: 350, duration: 300, onComplete: () => p.destroy() });
    }
  }

  dentroDeVao(L) {
    return this.vaos.find((v) => L.x >= v.x0 && L.x <= v.x1 && L.y >= v.y0 && L.y <= v.y1);
  }

  atualizar(dt, jogadores, inimigos) {
    const todos = [...jogadores, ...inimigos];
    this.cargas.forEach((c) => c.atualizar(dt, todos));
    this.troncos.forEach((t) => t.atualizar(dt, todos));
    this.selos.forEach((x) => x.atualizar(dt, todos));
    this.cordas.forEach((c) => c.atualizar(dt, todos));
    this.fogos.forEach((f) => f.atualizar(dt, todos));
    for (const L of todos) {
      if (L.removido) continue;
      if (this.caindo.has(L)) { L.z -= 320 * dt; if (L.corpo) L.corpo.setAlpha(Math.max(0, 1 + L.z / 90)); continue; }
      if (!L.vivo) continue;
      const v = this.dentroDeVao(L);
      if (!v) continue;
      const arremessado = (L.estado === 'caido' || L.estado === 'dano') && L.z <= 4;
      if (arremessado) this.cair(L, v);
      else if (L.z <= 0) this.empurrarParaFora(L, v);
    }
  }

  // Quem está de pé não entra no vão. Se o vão não ocupa toda a profundidade, empurra em y (para a faixa livre):
  // assim quem tenta atravessar desliza pela borda e CONTORNA o buraco, em vez de travar de frente para ele.
  empurrarParaFora(L, v) {
    const emY = [[L.y - v.y0 + 1, 'y', v.y0 - 1], [v.y1 - L.y + 1, 'y', v.y1 + 1]]
      .filter((o) => o[2] >= this.chao.yMin && o[2] <= this.chao.yMax);
    const emX = [[L.x - v.x0 + 1, 'x', v.x0 - 1], [v.x1 - L.x + 1, 'x', v.x1 + 1]];
    const op = (emY.length ? emY : emX).sort((a, b) => a[0] - b[0])[0];
    if (op) L[op[1]] = op[2];
  }

  cair(L, v) {
    const s = this.scene;
    this.respingo(L.x, L.y);
    if (L.equipe === 'inimigo' && L.pisoVida != null) {   // chefe com piso de vida (Orochimaru, Lote 20): não morre no vão; volta para a beirada com a vida no piso
      L.vida = Math.max(L.vida, L.pisoVida); L.z = 0; L.vz = 0; L.corpo?.setAlpha(1);
      L.x = v.beira ? v.x0 - 40 : (L.x - v.x0 < v.x1 - L.x ? v.x0 - 24 : v.x1 + 24);
      L.emitirVida?.(); L.mudar?.('parado');
      return;
    }
    this.caindo.add(L);
    if (L.equipe === 'inimigo') {
      L.vida = 0;
      L.emitirVida ? L.emitirVida() : bus.emit(EV.VIDA, { equipe: L.equipe, indice: L.indice, id: L.id, vida: 0, vidaMax: L.vidaMax, chefe: L.chefe });
      s.time.delayedCall(450, () => {
        this.caindo.delete(L);
        if (L.removido) return;
        if (L.vivo) L.morrer();      // o Lutador pode já ter se declarado nocauteado (vida 0 no chão)
        L.destruir();
      });
      s.estatisticas.quedas = (s.estatisticas.quedas || 0) + 1;
      const t = s.add.text(L.x, L.y - 40, 'Ao mar!', { ...FONTE, fontSize: '9px', color: '#9fd8ff', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5).setDepth(PROF.EFEITOS);
      s.tweens.add({ targets: t, y: t.y - 16, alpha: 0, duration: 900, onComplete: () => t.destroy() });
    } else {
      // jogador: perde 15% da vida e volta para a beirada mais próxima, piscando
      s.time.delayedCall(500, () => {
        this.caindo.delete(L);
        const perda = Math.round(L.vidaMax * 0.15);
        L.vida = Math.max(0, L.vida - perda);
        s.estatisticas.danoRecebido += perda;
        L.emitirVida ? L.emitirVida() : bus.emit(EV.VIDA, { equipe: L.equipe, indice: L.indice, id: L.id, vida: L.vida, vidaMax: L.vidaMax, chefe: false });
        L.z = 0; L.vz = 0; L.corpo?.setAlpha(1);
        L.x = v.beira ? v.x0 - 40 : (L.x - v.x0 < v.x1 - L.x ? v.x0 - 24 : v.x1 + 24);
        if (L.vida <= 0) L.morrer();
        else { L.mudar('parado'); L.invencivel = 90; }
      });
    }
  }

  respingo(x, y) {
    const s = this.scene;
    if (tocarFx(s, 'fx:cen_respingo', x, y + 2, { ancora: 'base', depth: PROF.EFEITOS })) return;
    for (let i = 0; i < 10; i++) {
      const p = s.add.rectangle(x + Phaser.Math.Between(-10, 10), y, 2, 3, i % 2 ? 0xcfe8ff : 0x7fb0d0).setDepth(PROF.EFEITOS);
      s.tweens.add({ targets: p, y: y - Phaser.Math.Between(12, 34), x: p.x + Phaser.Math.Between(-14, 14), duration: 260, yoyo: true, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
    }
  }
}
