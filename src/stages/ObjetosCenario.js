// FRENTE CENÁRIOS — objetos quebráveis (caixote, barril, jarro, lanterna) e itens que caem deles
// (Ryō, ramen, pílula de chakra). Tipos em data/stages/objetos.json; posições no campo "objetos" da fase:
//   "objetos": [ { "tipo": "caixote", "x": 520, "y": 262, "conteudo": "ramen" | "ryo" | "pilula" | "aleatorio" | "nada", "valor": 50,
//                  "secreto": true } ]   secreto: só quebra com golpe forte (derruba/quebra defesa) ou jutsu; conta em estatisticas.segredos
// O objeto "finge" ser um alvo do Lutador (x, y, z, vivo, receberGolpe), então qualquer golpe do jogador o quebra
// sem mudar o código de combate. Não conta combo nem dá chakra (receberGolpe devolve false).
import { sombraContato } from './Sombra.js';
import { PROF, FONTE } from '../core/constantes.js';
import { bus, EV } from '../core/EventBus.js';
import { tremer, temFx, tocarFx } from '../combat/efeitos.js';

const hex = (h, p) => Phaser.Display.Color.HexStringToColor(h || p).color;

// ---------- texturas provisórias ----------
function desenharProvisorio(scene, tipo, corHex) {
  const chave = `objeto:${tipo}:prov`;
  if (scene.textures.exists(chave)) return chave;
  const c = hex(corHex, '#9a6a3a');
  const escuro = Phaser.Display.Color.IntegerToColor(c).darken(30).color;
  const claro = Phaser.Display.Color.IntegerToColor(c).lighten(18).color;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  // Tamanhos na escala do lutador de ~92 px (assets/stages/REGRAS.md): caixote ~0,55×, barril ~0,48×, jarro ~0,33×.
  let w = 52, h = 48;
  if (tipo === 'barril') {
    w = 36; h = 44;
    g.fillStyle(0x000000).fillRoundedRect(0, 0, w, h, 8);
    g.fillStyle(c).fillRoundedRect(2, 2, w - 4, h - 4, 7);
    g.fillStyle(escuro).fillRect(w - 10, 3, 6, h - 6);
    g.fillStyle(claro).fillRect(7, 3, 4, h - 6);
    g.fillStyle(0x3a3a44).fillRect(2, 8, w - 4, 4).fillRect(2, h - 13, w - 4, 4);
  } else if (tipo === 'jarro') {
    w = 26; h = 30;
    g.fillStyle(0x000000).fillEllipse(13, 18, 26, 24).fillRect(7, 0, 12, 8);
    g.fillStyle(c).fillEllipse(13, 18, 23, 21).fillRect(8, 2, 10, 6);
    g.fillStyle(claro).fillRect(6, 11, 3, 9);
    g.fillStyle(escuro).fillRect(3, 19, 20, 2).fillRect(15, 22, 6, 5);
  } else if (tipo === 'lanterna') {
    w = 22; h = 34;
    g.fillStyle(0x000000).fillRect(8, 0, 6, 4).fillRoundedRect(0, 4, 22, 26, 7).fillRect(6, 30, 10, 4);
    g.fillStyle(c).fillRoundedRect(2, 6, 18, 22, 6);
    g.fillStyle(0xffe08a).fillRect(7, 10, 8, 14);
    g.fillStyle(escuro).fillRect(2, 12, 18, 1).fillRect(2, 20, 18, 1);
  } else { // caixote
    g.fillStyle(0x000000).fillRect(0, 0, w, h);
    g.fillStyle(c).fillRect(2, 2, w - 4, h - 4);
    g.fillStyle(escuro).fillRect(2, 2, w - 4, 5).fillRect(2, h - 7, w - 4, 5).fillRect(2, 2, 5, h - 4).fillRect(w - 7, 2, 5, h - 4);
    g.lineStyle(4, escuro).lineBetween(7, 7, w - 7, h - 7);
    g.fillStyle(claro).fillRect(8, 8, w - 16, 2).fillRect(8, h - 13, w - 16, 1);
    g.fillStyle(0x000000).fillRect(2, Math.floor(h / 2), w - 4, 1);
  }
  g.generateTexture(chave, w, h);
  g.destroy();
  return chave;
}

function desenharItem(scene, tipo) {
  const chave = `item:${tipo}:prov`;
  if (scene.textures.exists(chave)) return chave;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  let w = 10, h = 10;
  if (tipo === 'ramen') {
    w = 16; h = 12;
    g.fillStyle(0x000000).fillRect(0, 3, 16, 9);
    g.fillStyle(0xf4ead2).fillRect(1, 4, 14, 2);           // caldo
    g.fillStyle(0xffd34d).fillRect(3, 4, 4, 1).fillRect(9, 4, 3, 1); // macarrão
    g.fillStyle(0xd23a2a).fillRect(1, 6, 14, 5);            // tigela vermelha
    g.fillStyle(0xffffff).fillRect(3, 8, 10, 1);
    g.fillStyle(0x6b4a2a).fillRect(10, 0, 1, 5).fillRect(12, 0, 1, 5); // hashis
  } else if (tipo === 'pilula') {
    w = 8; h = 8;
    g.fillStyle(0x000000).fillCircle(4, 4, 4);
    g.fillStyle(0x3a8cff).fillCircle(4, 4, 3);
    g.fillStyle(0xbfe0ff).fillRect(2, 2, 2, 2);
  } else { // ryo: moeda dourada com furo
    g.fillStyle(0x000000).fillEllipse(5, 5, 10, 10);
    g.fillStyle(0xf2c230).fillEllipse(5, 5, 8, 8);
    g.fillStyle(0xfff2a0).fillRect(2, 3, 2, 2);
    g.fillStyle(0x7a5a10).fillRect(4, 4, 2, 2);
  }
  g.generateTexture(chave, w, h);
  g.destroy();
  return chave;
}

// ---------- objeto quebrável ----------
class Objeto {
  constructor(sist, def, tipo, dados) {
    this.sist = sist;
    const s = sist.scene;
    this.tipo = tipo;
    this.def = def;
    this.dados = dados;
    this.x = dados.x; this.y = dados.y; this.z = 0;
    this.equipe = 'cenario';
    this.vida = dados.vida ?? def.vida ?? 2;
    this.espera = 0;
    this.vivo = true;
    const chave = s.textures.exists(`objeto:${tipo}`) ? `objeto:${tipo}` : desenharProvisorio(s, tipo, def.cor);
    this.spr = s.add.image(this.x, this.y + 2, chave).setOrigin(0.5, 1).setDepth(PROF.LUTADORES + this.y);
    if (dados.secreto) this.spr.setTint(0xb8b0a4);   // um pouco apagado: parece parte do cenário
    // variação (juízes, rodada 1): quebráveis iguais saem espelhados de forma alternada, conforme a posição
    if (dados.espelhar ?? (Math.floor(this.x / 97) % 2 === 1)) this.spr.setFlipX(true);
    this.sombra = sombraContato(s, this.x, this.y + 1, this.spr.width, { depth: PROF.CHAO + 1, forca: s.fase?.sombraForca ?? 1 });
  }

  // Chamado pelo Lutador quando a caixa do golpe encosta. Devolve false: não é lutador (sem combo/chakra).
  receberGolpe(atacante, g) {
    if (!this.vivo || this.espera > 0) return false;
    this.espera = 14;
    if (this.dados.secreto && !(g.derruba || g.quebraDefesa || g.custoChakra)) {
      // golpe fraco não abre o segredo: só um "tec" e um tremor
      const s0 = this.sist.scene;
      s0.tweens.add({ targets: this.spr, x: this.x + atacante.olhar, duration: 40, yoyo: true, onComplete: () => this.spr.setX(this.x) });
      return false;
    }
    this.vida -= g.derruba || g.quebraDefesa ? 2 : 1;
    const s = this.sist.scene;
    if (!temFx(s, 'fx:impacto')) {
      const f = s.add.star(this.x, this.y - this.spr.height * 0.6, 5, 2, 6, 0xffffff).setDepth(PROF.EFEITOS);
      s.tweens.add({ targets: f, scale: 1.8, alpha: 0, duration: 140, onComplete: () => f.destroy() });
    }
    // 1º golpe: troca pela versão rachada ("imagemRachado" em objetos.json); sem ela, lascas provisórias
    if (s.textures.exists(`objeto:${this.tipo}:rachado`)) this.spr.setTexture(`objeto:${this.tipo}:rachado`);
    else this.lascas(4, atacante.olhar);
    if (this.vida <= 0) this.quebrar(atacante);
    else {
      s.tweens.add({ targets: this.spr, x: this.x + atacante.olhar * 2, duration: 40, yoyo: true, repeat: 1, onComplete: () => this.spr.setX(this.x) });
    }
    return false;
  }

  lascas(n, dir) {
    const s = this.sist.scene;
    const c = hex(this.def.cor, '#9a6a3a');
    for (let i = 0; i < n; i++) {
      const p = s.add.rectangle(this.x + Phaser.Math.Between(-8, 8), this.y - Phaser.Math.Between(6, this.spr.height),
        Phaser.Math.Between(2, 5), Phaser.Math.Between(2, 4), i % 2 ? c : 0x000000).setDepth(PROF.LUTADORES + this.y + 1);
      const dx = (dir || 1) * Phaser.Math.Between(10, 50) + Phaser.Math.Between(-20, 20);
      s.tweens.add({ targets: p, x: p.x + dx, duration: 420, ease: 'Linear' });
      s.tweens.add({ targets: p, y: { from: p.y, to: this.y + Phaser.Math.Between(-2, 6) }, duration: 420, ease: 'Back.easeIn' });
      s.tweens.add({ targets: p, angle: Phaser.Math.Between(-360, 360), alpha: 0, delay: 300, duration: 300, onComplete: () => p.destroy() });
    }
  }

  quebrar(atacante) {
    this.vivo = false;
    const s = this.sist.scene;
    // efeito de quebra (folha "fx:<def.fx>", ex.: cen_lascas / cen_cacos); sem a folha, lascas provisórias
    if (!(this.def.fx && tocarFx(s, `fx:${this.def.fx}`, this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1, flipX: (atacante.olhar || 1) < 0 })))
      this.lascas(10, atacante.olhar);
    // "imagemRestos": o que sobra no chão (ex.: arbusto cortado)
    if (s.textures.exists(`objeto:${this.tipo}:restos`)) s.add.image(this.x, this.y + 2, `objeto:${this.tipo}:restos`).setOrigin(0.5, 1).setDepth(PROF.LUTADORES + this.y - 2);
    tremer(s, 80, 0.003);
    s.tweens.add({ targets: [this.spr, this.sombra], alpha: 0, scaleY: 0.3, duration: 160, onComplete: () => { this.spr.destroy(); this.sombra.destroy(); } });
    if (this.dados.secreto) {
      s.estatisticas.segredos = (s.estatisticas.segredos || 0) + 1;
      tocarFx(s, 'fx:cen_brilho', this.x, this.y - this.spr.height / 2, { ancora: 'centro', laco: false, escala: 1.5 });
      bus.emit(EV.DICA, { texto: 'Segredo encontrado!', segundos: 1.5 });
    }
    const conteudo = this.sist.sortear(this.dados.conteudo);
    if (conteudo) this.sist.soltarItem(conteudo, this.x, this.y, this.dados.valor);
    this.sist.scene.estatisticas.objetosQuebrados = (this.sist.scene.estatisticas.objetosQuebrados || 0) + 1;
  }

  atualizar(dt) { if (this.espera > 0) this.espera -= dt * 60; }
}

// ---------- item no chão ----------
class Item {
  constructor(sist, tipo, x, y, valor, altura = 0) {
    const s = sist.scene;
    this.sist = sist; this.tipo = tipo; this.x = x; this.y = y; this.valor = valor;
    // altura > 0: cai do céu (como o leite e a cerveja do LF2/NTSD); senão pula do objeto quebrado
    this.z = altura; this.vz = altura ? -60 : 150; this.vx = altura ? 0 : Phaser.Math.Between(-30, 30);
    this.vida = tipo === 'guizo' ? 9999 : 14; this.ativo = true; this.t = 0;   // guizo (segredo) não some
    const chave = s.textures.exists(`item:${tipo}`) ? `item:${tipo}` : desenharItem(s, tipo);
    this.spr = s.add.image(x, y, chave).setOrigin(0.5, 1).setDepth(PROF.LUTADORES + y);
    this.sombra = s.add.ellipse(x, y, 10, 3, 0x000000, 0.35).setDepth(PROF.CHAO + 1);
    this.brilhou = false;
  }

  atualizar(dt, jogadores) {
    this.t += dt; this.vida -= dt;
    // brilho rápido quando o item pousa (folha fx:cen_brilho; sem ela, nada)
    if (!this.brilhou && this.vz === 0 && this.z === 0) { this.brilhou = true; tocarFx(this.sist.scene, 'fx:cen_brilho', this.x + 6, this.y - 14, { ancora: 'centro', laco: false }); }
    if (this.vz !== 0 || this.z > 0) {
      this.vz -= 600 * dt; this.z += this.vz * dt; this.x += this.vx * dt;
      if (this.z <= 0) { this.z = 0; this.vz = Math.abs(this.vz) > 60 ? -this.vz * 0.35 : 0; this.vx *= 0.5; }
    }
    const flutua = this.vz === 0 ? Math.round(Math.sin(this.t * 5) * 1.5) + 1 : 0;
    this.spr.setPosition(Math.round(this.x), Math.round(this.y - this.z - flutua));
    this.sombra.setPosition(Math.round(this.x), this.y);
    this.spr.setAlpha(this.vida < 3 && Math.floor(this.vida * 8) % 2 ? 0.3 : 1);
    if (this.vida <= 0) return this.sumir();
    if (this.t < 0.35) return;
    const quem = jogadores.find((j) => j.vivo && Math.abs(j.x - this.x) < 18 && Math.abs(j.y - this.y) < 12 && j.z < 24);
    if (quem) this.coletar(quem);
  }

  coletar(L) {
    const s = this.sist.scene, info = this.sist.itens[this.tipo] || {};
    let texto = '', corTexto = '#ffffff';
    if (this.tipo === 'ryo') {
      const v = this.valor ?? info.valor ?? 30;
      s.estatisticas.ryoColetado = (s.estatisticas.ryoColetado || 0) + v;
      texto = `+${v} Ryō`; corTexto = '#ffe14d';
    } else if (this.tipo === 'ramen') {
      const cura = Math.round(L.vidaMax * (info.cura ?? 0.3));
      L.vida = Math.min(L.vidaMax, L.vida + cura);
      L.emitirVida ? L.emitirVida() : bus.emit(EV.VIDA, { equipe: L.equipe, indice: L.indice, id: L.id, vida: L.vida, vidaMax: L.vidaMax, chefe: false });
      texto = `Ramen! +${cura}`; corTexto = '#7dff8a';
    } else if (this.tipo === 'pilula') {
      const v = info.chakra ?? 50;
      L.chakra = Math.min(L.chakraMax, L.chakra + v);
      L.emitirChakra?.();
      texto = `+${v} chakra`; corTexto = '#7fc4ff';
    } else if (this.tipo === 'guizo') {
      // teste dos guizos: achar os dois guizos escondidos
      const n = s.estatisticas.guizos = (s.estatisticas.guizos || 0) + 1;
      texto = `Guizo! (${n}/2)`; corTexto = '#e8f4ff';
      if (n === 2) {
        s.estatisticas.ryoColetado = (s.estatisticas.ryoColetado || 0) + 300;
        s.estatisticas.segredos = (s.estatisticas.segredos || 0) + 1;
        bus.emit(EV.DICA, { texto: 'Teste dos guizos: aprovado! +300 Ryō', segundos: 2.5 });
      }
    }
    s.estatisticas.itensColetados = (s.estatisticas.itensColetados || 0) + 1;
    const t = s.add.text(this.x, this.y - 22, texto, { ...FONTE, fontSize: '9px', color: corTexto, stroke: '#000', strokeThickness: 2 })
      .setOrigin(0.5).setDepth(PROF.EFEITOS);
    s.tweens.add({ targets: t, y: t.y - 18, alpha: 0, duration: 800, onComplete: () => t.destroy() });
    this.sumir();
  }

  sumir() {
    this.ativo = false;
    this.spr.destroy(); this.sombra.destroy();
  }
}

export class ObjetosCenario {
  // Carregamento: chamado no preload() da StageScene (o núcleo não precisa saber destes arquivos).
  static preload(scene) {
    const carregarImagens = (d) => {
      for (const [tipo, t] of Object.entries(d.tipos || {})) if (t.imagem && !scene.textures.exists(`objeto:${tipo}`)) scene.load.image(`objeto:${tipo}`, t.imagem);
      for (const [tipo, t] of Object.entries(d.tipos || {})) if (t.imagemRachado && !scene.textures.exists(`objeto:${tipo}:rachado`)) scene.load.image(`objeto:${tipo}:rachado`, t.imagemRachado);
      for (const [tipo, t] of Object.entries(d.tipos || {})) if (t.imagemRestos && !scene.textures.exists(`objeto:${tipo}:restos`)) scene.load.image(`objeto:${tipo}:restos`, t.imagemRestos);
      for (const [tipo, t] of Object.entries(d.itens || {})) if (t.imagem && !scene.textures.exists(`item:${tipo}`)) scene.load.image(`item:${tipo}`, t.imagem);
      // arte dos perigos (Perigos.js procura "perigo:<nome>"; sem a imagem vale o desenho provisório)
      for (const [nome, t] of Object.entries(d.perigos || {})) if (t.imagem && !scene.textures.exists(`perigo:${nome}`)) scene.load.image(`perigo:${nome}`, t.imagem);
    };
    if (scene.cache.json.exists('objetosCenario')) carregarImagens(scene.cache.json.get('objetosCenario'));
    else {
      scene.load.once('filecomplete-json-objetosCenario', (k, t, d) => carregarImagens(d));
      scene.load.json('objetosCenario', 'data/stages/objetos.json');
    }
  }

  constructor(scene, fase) {
    this.scene = scene;
    const d = scene.cache.json.get('objetosCenario') || { tipos: {}, itens: {} };
    this.tipos = d.tipos || {};
    this.itens = d.itens || {};
    this.pesos = d.sorteio || { ryo: 1 };
    this.objetos = (fase.objetos || []).map((o) => new Objeto(this, this.tipos[o.tipo] || {}, o.tipo, {
      ...o, y: Phaser.Math.Clamp(o.y ?? fase.chao.yMin + 8, fase.chao.yMin, fase.chao.yMax),
    }));
    this.soltos = [];
  }

  // Alvos que os golpes do jogador podem acertar (somados à lista de inimigos).
  get alvos() { return this.objetos.filter((o) => o.vivo); }

  sortear(conteudo) {
    if (conteudo === 'nada') return null;
    if (conteudo && conteudo !== 'aleatorio') return conteudo;
    const total = Object.values(this.pesos).reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (const [tipo, p] of Object.entries(this.pesos)) { if ((r -= p) < 0) return tipo; }
    return 'ryo';
  }

  soltarItem(tipo, x, y, valor, altura = 0) {
    if (tipo === 'ryo' && !valor) {
      // um punhado de moedas
      for (let i = 0; i < 3; i++) this.soltos.push(new Item(this, 'ryo', x + (i - 1) * 6, y, Math.round((this.itens.ryo?.valor ?? 30) / 3), altura));
    } else this.soltos.push(new Item(this, tipo, x, y, valor, altura));
  }

  // Itens que caem do céu quando a onda começa: "itens": [ { "tipo": "ramen", "x": 320, "y"?: 300, "valor"? } ]
  // x é relativo à borda esquerda da tela travada (0..640).
  cairDoCeu(lista, telaX, chao) {
    for (const it of lista || []) {
      const y = it.y ?? Phaser.Math.Between(chao.yMin + 10, chao.yMax - 10);
      this.soltarItem(this.sortear(it.tipo), telaX + (it.x ?? 320), y, it.valor, 260 + Math.random() * 60);
    }
  }

  atualizar(dt, jogadores) {
    this.objetos.forEach((o) => o.atualizar(dt));
    this.soltos.forEach((i) => i.atualizar(dt, jogadores));
    this.soltos = this.soltos.filter((i) => i.ativo);
  }
}
