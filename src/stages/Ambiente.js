// FRENTE CENÁRIOS — cenário vivo (estilo Castle Crashers): bichos que reagem ao jogador, rajadas de vento, figurante que some
// em fumaça e coisas do cenário que respondem a golpes (árvore que sacode, alvo de treino, esconderijo de guizo).
// Campo opcional "ambiente" da fase/parte (docs/CONTRATOS.md):
//   "bichos": [ { "tipo": "passaro"|"coelho"|"sapo", "x", "y", "rolagem"?, "espelhar"?, "folha"?: png com as mesmas medidas do tipo } ]
//        passaro/coruja: pousado; voa quando alguém chega a 110 px · coelho: foge correndo (150 px) · sapo: pula na água (100 px)
//   "vento": { "intervalo": [6, 12], "folhas": 14 }        rajadas de folhas atravessando a tela
//   "cameo": { "folha": "png", "larguraQuadro", "alturaQuadro", "quadros", "x", "y" (base), "espelhar"?, "raio": 150, "fala"? }
//        figurante (ex.: Kakashi lendo no galho) que some numa nuvem de fumaça quando o jogador chega perto
//   "interativos": [
//      { "tipo": "arvore", "x", "y"?, "solta"?: "ryo"|"ramen"|"pilula", "ninja"?: "<id do inimigo escondido na copa>", "copa"?: 170 },
//      { "tipo": "alvo", "x", "ryo"?: 20, "camada"?: "tronco_kunai" }               acertar com item arremessado/projétil: "Na mosca!" (+Ryō; 3 alvos = bônus)
//      { "tipo": "esconderijo", "x", "solta": "guizo" }   bater solta o item escondido (uma vez)
//   ]
// Os interativos entram na lista de alvos do jogador (StageScene): o golpe chama receberGolpe, que devolve false (sem combo).
import { PROF, LARGURA, FONTE } from '../core/constantes.js';
import { bus, EV } from '../core/EventBus.js';
import { Dados } from '../core/Dados.js';
import { Lutador } from '../combat/Lutador.js';
import { IAInimigo } from '../combat/IAInimigo.js';
import { tocarFx, temFx, tremer } from '../combat/efeitos.js';

const FOLHAS_BICHOS = {
  passaro: { imagem: 'assets/stages/campo_treinamento/kit/passaro_pousado.png', l: 16, a: 11, q: 4 },
  coelho: { imagem: 'assets/stages/campo_treinamento/kit/coelho.png', l: 24, a: 16, q: 6 },
  sapo: { imagem: 'assets/stages/campo_treinamento/kit/sapo.png', l: 18, a: 12, q: 4 },
  coruja: { imagem: 'assets/stages/floresta_konoha_noite/kit/coruja.png', l: 16, a: 16, q: 4 },
};
const MARCO = { x: 0, olhar: 1 };

export class Ambiente {
  static preload(scene, lista) {
    const usados = new Set();
    for (const amb of lista || []) {
      for (const b of amb?.bichos || []) {
        usados.add(b.tipo);
        // "folha": outra arte para o mesmo bicho (ex.: coelho branco do Lago), mesmas medidas do tipo
        const f = FOLHAS_BICHOS[b.tipo];
        if (b.folha && f && !scene.textures.exists(`amb:${b.folha}`)) scene.load.spritesheet(`amb:${b.folha}`, b.folha, { frameWidth: f.l, frameHeight: f.a });
      }
      const c = amb?.cameo;
      if (c?.folha && !scene.textures.exists(`amb:${c.folha}`)) scene.load.spritesheet(`amb:${c.folha}`, c.folha, { frameWidth: c.larguraQuadro, frameHeight: c.alturaQuadro });
    }
    for (const t of usados) {
      const f = FOLHAS_BICHOS[t];
      if (f && !scene.textures.exists(`amb:${t}`)) scene.load.spritesheet(`amb:${t}`, f.imagem, { frameWidth: f.l, frameHeight: f.a });
    }
  }

  constructor(scene, fase) {
    this.scene = scene;
    const amb = fase.ambiente || {};
    this.t = 0;
    this.bichos = [];
    this.folhasVento = [];
    this.interativos = [];
    for (const b of amb.bichos || []) this.criarBicho(b);
    this.vento = amb.vento || null;
    this.proxVento = this.vento ? this.sortear(this.vento.intervalo || [6, 12]) * 0.6 : Infinity;
    if (amb.cameo) this.criarCameo(amb.cameo);
    for (const d of amb.interativos || []) this.interativos.push(new Interativo(this, d));
    if (!scene.textures.exists('amb:folha')) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x5e9a44).fillRect(0, 1, 4, 2); g.fillStyle(0x7fb85a).fillRect(1, 0, 2, 1); g.fillStyle(0x3f7a3a).fillRect(1, 3, 2, 1);
      g.generateTexture('amb:folha', 4, 4); g.destroy();
    }
  }

  sortear([a, b]) { return a + Math.random() * (b - a); }

  get alvos() { return this.interativos.filter((i) => i.vivo); }

  // ---------- bichos ----------
  criarBicho(b) {
    const k = b.folha && this.scene.textures.exists(`amb:${b.folha}`) ? `amb:${b.folha}` : `amb:${b.tipo}`;
    if (!this.scene.textures.exists(k)) return;
    const spr = this.scene.add.sprite(b.x, b.y, k, 0).setOrigin(0.5, 1).setScrollFactor(b.rolagem ?? 1, 0)
      .setDepth(PROF.FUNDO + 150).setFlipX(!!b.espelhar);
    // juízes, rodada 1: coelho e sapo eram pequenos demais para ler; escala inteira para não deformar o pixel. "escala" no JSON manda.
    spr.setScale(b.escala ?? ({ coelho: 2, sapo: 2 }[b.tipo] || 1));
    this.bichos.push({ d: b, spr, estado: 'parado', t: Math.random() * 3, x: b.x, y: b.y, vx: 0, vy: 0 });
  }

  pertoDoJogador(x, raio) {
    return this.scene.jogadores.some((j) => j.vivo && Math.abs(j.x - x) < raio);
  }

  atualizarBichos(dt) {
    for (const b of this.bichos) {
      if (!b.spr.active) continue;
      b.t += dt;
      const tipo = b.d.tipo;
      if (b.estado === 'parado') {
        if (tipo === 'passaro') b.spr.setFrame([0, 0, 1, 0, 2, 0, 3][Math.floor(b.t * 2) % 7]);
        else if (tipo === 'coruja') b.spr.setFrame([0, 0, 0, 1, 0, 0, 2, 2, 0, 3][Math.floor(b.t * 1.5) % 10]);
        else if (tipo === 'coelho') b.spr.setFrame(1);
        else if (tipo === 'sapo') b.spr.setFrame(Math.floor(b.t * 1.2) % 4 === 3 ? 1 : 0);
        const raio = tipo === 'passaro' || tipo === 'coruja' ? 110 : tipo === 'coelho' ? 150 : 100;
        if (this.pertoDoJogador(b.x, raio)) this.assustar(b);
        continue;
      }
      // fugindo
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (tipo === 'passaro' || tipo === 'coruja') {
        b.vy -= 30 * dt;
        if (tipo === 'passaro' && temFx(this.scene, 'fx:cen_passaros')) b.spr.setFrame(Math.floor(b.t * 10) % 4);
        else if (tipo === 'coruja') b.spr.setFrame(Math.floor(b.t * 6) % 2 ? 2 : 0);
      } else if (tipo === 'coelho') b.spr.setFrame(Math.floor(b.t * 12) % 6);
      b.spr.setPosition(Math.round(b.x), Math.round(b.y));
      const cam = this.scene.cameras.main;
      if (b.y < -40 || b.x < cam.scrollX - 120 || b.x > cam.scrollX + LARGURA + 120) b.spr.destroy();
    }
  }

  assustar(b) {
    const tipo = b.d.tipo;
    const j = this.scene.jogadores.find((p) => p.vivo) || { x: b.x - 1 };
    const fuga = Math.sign(b.x - j.x) || 1;
    b.estado = 'fugindo'; b.t = 0;
    if (tipo === 'passaro' || tipo === 'coruja') {
      if (tipo === 'passaro' && temFx(this.scene, 'fx:cen_passaros')) b.spr.setTexture('fx:cen_passaros', 0);
      b.vx = fuga * (70 + Math.random() * 40); b.vy = -70 - Math.random() * 30;
      b.spr.setFlipX(fuga < 0);
    } else if (tipo === 'coelho') {
      b.vx = fuga * 170; b.vy = 0; b.spr.setFlipX(fuga < 0);
    } else if (tipo === 'sapo') {
      // pulo para a água: arco curto, respingo e some
      b.spr.setFrame(2);
      this.scene.tweens.add({
        targets: b.spr, x: b.x + fuga * 22, y: b.y - 10, duration: 220, ease: 'Quad.easeOut', yoyo: false,
        onComplete: () => this.scene.tweens.add({ targets: b.spr, y: b.y + 6, duration: 160, ease: 'Quad.easeIn', onComplete: () => {
          tocarFx(this.scene, 'fx:cen_respingo', b.spr.x, b.spr.y + 2, { ancora: 'base', escala: 0.45, depth: PROF.FUNDO + 151 });
          b.spr.destroy();
        } }),
      });
      b.estado = 'pulando';
    }
  }

  // ---------- vento ----------
  rajada() {
    const s = this.scene, n = this.vento.folhas ?? 14, cam = s.cameras.main;
    for (let i = 0; i < n; i++) {
      const img = s.add.image(cam.scrollX - 20 - Math.random() * 160, 40 + Math.random() * 260, 'amb:folha')
        .setDepth(PROF.FRENTE - 10).setAngle(Math.random() * 360);
      this.folhasVento.push({ img, vx: 260 + Math.random() * 160, fase: Math.random() * 6, amp: 10 + Math.random() * 18, y0: img.y, t: 0 });
    }
  }

  atualizarVento(dt) {
    if (this.vento) {
      this.proxVento -= dt;
      if (this.proxVento <= 0) { this.rajada(); this.proxVento = this.sortear(this.vento.intervalo || [6, 12]); }
    }
    const cam = this.scene.cameras.main;
    for (const f of this.folhasVento) {
      f.t += dt;
      f.img.x += f.vx * dt; f.img.y = f.y0 + Math.sin(f.t * 5 + f.fase) * f.amp + f.t * 18; f.img.angle += 400 * dt;
      if (f.img.x > cam.scrollX + LARGURA + 30) f.img.destroy();
    }
    this.folhasVento = this.folhasVento.filter((f) => f.img.active);
  }

  // ---------- figurante que some em fumaça ----------
  criarCameo(c) {
    const k = `amb:${c.folha}`;
    if (!this.scene.textures.exists(k)) return;
    const spr = this.scene.add.sprite(c.x, c.y, k, 0).setOrigin(0.5, 1).setDepth(PROF.FUNDO + 160).setFlipX(!!c.espelhar);
    this.cameo = { c, spr, t: 0 };
  }

  atualizarCameo(dt) {
    const m = this.cameo;
    if (!m || !m.spr.active) return;
    m.t += dt;
    const q = m.c.quadros || 4;
    m.spr.setFrame([0, 0, 0, 1, 0, 0, 2, 0, 3][Math.floor(m.t * 1.5) % 9] % q);
    if (this.pertoDoJogador(m.c.x, m.c.raio ?? 150)) {
      const s = this.scene;
      if (!tocarFx(s, 'fx:fumaca', m.spr.x, m.spr.y - m.spr.height / 2, { ancora: 'centro', depth: PROF.FUNDO + 161 })) {
        const nuvem = s.add.ellipse(m.spr.x, m.spr.y - 30, 50, 40, 0xeeeeee, 0.9).setDepth(PROF.FUNDO + 161);
        s.tweens.add({ targets: nuvem, scale: 1.6, alpha: 0, duration: 400, onComplete: () => nuvem.destroy() });
      }
      if (m.c.fala) bus.emit(EV.DICA, { texto: m.c.fala, segundos: 2 });
      m.spr.destroy();
    }
  }

  atualizar(dt) {
    this.t += dt;
    this.atualizarBichos(dt);
    this.atualizarVento(dt);
    this.atualizarCameo(dt);
    this.interativos.forEach((i) => i.atualizar(dt));
  }

  // ---------- recompensas ----------
  texto(x, y, txt, cor = '#ffe14d') {
    const s = this.scene;
    const t = s.add.text(x, y, txt, { ...FONTE, fontSize: '9px', color: cor, stroke: '#000', strokeThickness: 2 }).setOrigin(0.5).setDepth(PROF.EFEITOS);
    s.tweens.add({ targets: t, y: y - 18, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }

  ganharRyo(v) {
    const e = this.scene.estatisticas;
    e.ryoColetado = (e.ryoColetado || 0) + v;
  }

  // inimigo escondido que despenca da copa
  soltarNinja(id, x, y, altura) {
    const s = this.scene;
    const def = Dados.personagem(s, id);
    if (!def) return;
    const L = new Lutador(s, def, { x, y: Math.max(s.chao.yMin + 6, y), equipe: 'inimigo', olhar: -1, multVida: s.fatorVida });
    L.z = altura; L.vz = 0; L.mudar?.('pulo');
    s.inimigos.push(L);
    s.ias.push(new IAInimigo(s, L));
  }
}

class Interativo {
  constructor(amb, d) {
    this.amb = amb; this.d = d; this.scene = amb.scene;
    this.x = d.x; this.y = d.y ?? amb.scene.chao.yMin + 2; this.z = 0;
    this.vivo = true; this.equipe = 'cenario'; this.espera = 0; this.usos = 0;
    // imagem da camada que sacode: "camada" (nome do png, ex.: "tronco_kunai") ou, por padrão, árvore/alvo
    this.img = d.tipo === 'arvore' || d.tipo === 'alvo' ? this.acharImagem(d.camada || (d.tipo === 'arvore' ? 'arvore' : 'alvo')) : null;
  }

  // a imagem da camada (módulo repetir:false) mais perto de x, para sacudir
  acharImagem(nome) {
    let melhor = null, dist = 60;
    for (const c of this.scene.camadas || []) {
      if (!c.nome?.includes(nome)) continue;
      for (const o of c.objs) {
        const cx = o.x + o.displayWidth / 2;
        if (Math.abs(cx - this.x) < dist) { dist = Math.abs(cx - this.x); melhor = o; }
      }
    }
    return melhor;
  }

  sacudir(forca = 2) {
    const o = this.img;
    if (!o || this.tremendo) return;
    this.tremendo = true;
    const x0 = o.x;
    this.scene.tweens.add({ targets: o, x: x0 + forca, duration: 50, yoyo: true, repeat: 3, onComplete: () => { o.x = x0; this.tremendo = false; } });
  }

  receberGolpe(atacante, g) {
    if (!this.vivo || this.espera > 0) return false;
    this.espera = 16;
    const s = this.scene, d = this.d;
    const arremesso = !atacante || typeof atacante.mudar !== 'function';   // projétil / item arremessado (atacante "fantasma")
    if (d.tipo === 'arvore') {
      this.sacudir(g?.derruba ? 3 : 2);
      tocarFx(s, 'fx:cen_folhas', this.x + (Math.random() * 30 - 15), (this.img ? this.img.y + 40 : 60), { ancora: 'centro', depth: PROF.EFEITOS });
      this.usos++;
      if (d.ninja && this.usos === 2) {
        this.amb.soltarNinja(d.ninja, this.x + 20, s.chao.yMin + 20, d.copa ?? 170);
        bus.emit(EV.DICA, { texto: 'Tinha alguém escondido na árvore!', segundos: 1.6 });
        d.ninja = null;
      } else if (d.solta && this.usos >= 3) {
        s.objetos?.soltarItem(d.solta, this.x + 10, s.chao.yMin + 12, undefined, d.copa ?? 170);
        d.solta = null;
      }
    } else if (d.tipo === 'alvo') {
      this.sacudir(1);
      if (arremesso && !this.acertado) {
        this.acertado = true;
        const n = s.estatisticas.alvosNaMosca = (s.estatisticas.alvosNaMosca || 0) + 1;   // conta na missão inteira
        const v = d.ryo ?? 20;
        this.amb.ganharRyo(v);
        this.amb.texto(this.x, (this.img ? this.img.y + 20 : 150), `Na mosca! +${v} Ryō`);
        tocarFx(s, 'fx:cen_brilho', this.x, (this.img ? this.img.y + 24 : 160), { ancora: 'centro', laco: false });
        if (n === 3) {
          this.amb.ganharRyo(100);
          bus.emit(EV.DICA, { texto: 'Três alvos na mosca! +100 Ryō', segundos: 2 });
          s.estatisticas.segredos = (s.estatisticas.segredos || 0) + 1;
        }
      }
    } else if (d.tipo === 'esconderijo') {
      if (d.solta) {
        s.objetos?.soltarItem(d.solta, this.x, s.chao.yMin + 10, undefined, 60);
        tocarFx(s, 'fx:cen_folhas', this.x, s.chao.yMin - 10, { ancora: 'centro', depth: PROF.EFEITOS });
        d.solta = null; this.vivo = false;
      }
    }
    tremer(s, 50, 0.0015);
    return false;
  }

  atualizar(dt) { if (this.espera > 0) this.espera -= dt * 60; }
}
