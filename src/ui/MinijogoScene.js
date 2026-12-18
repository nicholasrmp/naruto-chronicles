// FRENTE INTERFACE — minijogos das missões. A fase fica pausada por baixo (quem abre é portaisMinijogo.js).
// Mesmos botões da luta: direções para mover, Ataque (ou confirmar) para agir, Voltar para sair.
// Cada jogo é uma função que desenha na área e devolve { atualizar(dt em segundos), acao(), ver() (estado, para testes) }.
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { COR, texto, papel, pincel, som, formatarRyo } from './ui.js';
import { criarControle, controlesConectados } from './controle.js';

const AREA = { x: 60, y: 92, w: 520, h: 196 };
const DIRECOES = { esquerda: ['A', 'LEFT'], direita: ['D', 'RIGHT'], cima: ['W', 'UP'], baixo: ['S', 'DOWN'] };
const EIXO = { esquerda: [0, -1, 14], direita: [0, 1, 15], cima: [1, -1, 12], baixo: [1, 1, 13] };   // eixo, sinal, botão
const prender = (v, a, b) => Math.max(a, Math.min(b, v));
const sorteio = (a, b) => a + Math.random() * (b - a);

export class MinijogoScene extends Phaser.Scene {
  constructor() { super('Minijogo'); }

  init(dados) { this.def = dados.def; this.arte = dados.arte; }

  create() {
    this.estado = 'pronto';
    this.jogo = null;
    this.add.rectangle(0, 0, LARGURA, ALTURA, 0x000000, 0.72).setOrigin(0);
    const g = this.add.graphics();
    papel(g, AREA.x - 20, 24, AREA.w + 40, ALTURA - 48, 10, { semente: 'minijogo' });
    texto(this, LARGURA / 2, 44, this.def.nome.toUpperCase(), { fonte: 'negrito', cor: COR.verm, escala: 2, origem: [0.5, 0.5] });
    this.dica = texto(this, LARGURA / 2, 68, JOGOS[this.def.id].como, { cor: COR.tinta, origem: [0.5, 0.5] });
    this.placar = texto(this, LARGURA / 2, 82, '', { fonte: 'negrito', cor: COR.tinta, origem: [0.5, 0.5] });
    this.area = this.add.container(0, 0);
    this.baixo = texto(this, LARGURA / 2, 318, 'ATAQUE começa  ·  VOLTAR sai', { fonte: 'negrito', cor: COR.tinta2, origem: [0.5, 0.5] });

    this.teclas = Object.fromEntries(Object.entries(DIRECOES).map(([d, l]) => [d, l.map((t) => this.input.keyboard.addKey(t))]));
    this.ctrl = criarControle(this);
    this.ctrl.empilhar({ confirmar: () => this.confirmar(), voltar: () => this.sair(), pausa: () => this.sair() });
    this.jogo = JOGOS[this.def.id].criar(this);
  }

  segurando(dir) {
    if (this.teclas[dir].some((k) => k.isDown)) return true;
    const [eixo, sinal, botao] = EIXO[dir];
    return controlesConectados().some((p) => (p.axes[eixo] || 0) * sinal > 0.5 || p.buttons[botao]?.pressed);
  }

  eixo(a, b) { return (this.segurando(b) ? 1 : 0) - (this.segurando(a) ? 1 : 0); }

  confirmar() {
    if (this.estado === 'pronto') {
      this.estado = 'jogando';
      this.baixo.setText('VOLTAR desiste');
      som(this, 'ui:confirmar');
    } else if (this.estado === 'jogando') this.jogo.acao?.();
    else this.sair();
  }

  update(_t, dt) {
    if (this.estado === 'jogando') this.jogo.atualizar(Math.min(dt, 50) / 1000);
  }

  terminar(venceu) {
    if (this.estado !== 'jogando') return;
    this.estado = 'fim';
    const linhas = [];
    if (venceu) {
      const marca = `mini:${this.def.id}`, primeira = !Save.desafioFeito(marca);
      const ryo = primeira ? this.def.premio.ryo : this.def.premio.repetir;
      if (primeira) Save.marcarDesafio(marca);
      Save.ganharRyo(ryo);
      linhas.push(`+${formatarRyo(ryo)} Ryō`);
      // quem este minijogo libera (data/roster.json)
      const quem = Dados.roster(this).find((p) => p.desbloqueio?.minijogo === this.def.id);
      if (quem && Save.liberar(quem.id)) linhas.push(`${Dados.personagem(this, quem.id).nomeCurto} entrou para o seu time!`);
    } else linhas.push('Tente de novo quando quiser.');
    som(this, venceu ? 'ui:carimbo' : 'ui:erro');
    this.add.container(0, 0, [
      pincel(this, LARGURA / 2, ALTURA / 2 + 4, 420, 68, COR.tinta, { tam: 'g', origem: [0.5, 0.5] }),
      texto(this, LARGURA / 2, ALTURA / 2 - 10, venceu ? 'CONSEGUIU!' : 'NÃO FOI DESTA VEZ', { fonte: 'negrito', cor: COR.laranja, escala: 2, origem: [0.5, 0.5] }),
      texto(this, LARGURA / 2, ALTURA / 2 + 18, linhas.join('  ·  '), { fonte: 'negrito', cor: COR.creme, origem: [0.5, 0.5] }),
    ]);
    this.baixo.setText('ATAQUE volta à missão');
  }

  sair() {
    this.scene.stop();
    this.scene.resume('Stage');
  }

  // o ninja de quem abriu o minijogo
  boneco(x, y, escala = 1) {
    const s = this.add.sprite(x, y, `${this.arte}:parado`).setOrigin(0.5, 0.92).setScale(escala);
    if (this.anims.exists(`${this.arte}:parado`)) s.play(`${this.arte}:parado`);
    this.area.add(s);
    return s;
  }

  desenho() {
    const g = this.add.graphics();
    this.area.add(g);
    return g;
  }
}

// ---------- os jogos ----------
const JOGOS = {
  // ficar de pé sobre a água: as ondas empurram, o jogador compensa
  equilibrio: {
    como: 'Segure ◀ ▶ para não cair na água. Aguente 20 segundos.',
    criar(cena) {
      const agua = cena.desenho();
      const boneco = cena.boneco(LARGURA / 2, AREA.y + 140, 1.25);
      const barra = cena.desenho();
      let pos = 0, vel = 0, onda = 0, troca = 0, t = 0;
      const pintar = () => {
        agua.clear();
        agua.fillStyle(0x2f6d9a, 1).fillRect(AREA.x, AREA.y + 132, AREA.w, 40);
        agua.lineStyle(2, 0x9fd4f0, 0.9);
        for (let l = 0; l < 3; l++) {
          agua.beginPath();
          for (let x = 0; x <= AREA.w; x += 8) {
            const y = AREA.y + 138 + l * 11 + Math.sin(x / 22 + t * (3 + l) + l) * 2.5;
            if (x) agua.lineTo(AREA.x + x, y); else agua.moveTo(AREA.x + x, y);
          }
          agua.strokePath();
        }
        barra.clear();
        barra.fillStyle(COR.tinta, 1).fillRect(LARGURA / 2 - 152, AREA.y + 180, 304, 12);
        barra.fillStyle(COR.verde, 1).fillRect(LARGURA / 2 - 75, AREA.y + 182, 150, 8);
        barra.fillStyle(COR.laranja, 1).fillRect(LARGURA / 2 + pos * 148 - 3, AREA.y + 176, 6, 20);
        boneco.setX(LARGURA / 2 + pos * 140).setAngle(pos * 24);
        cena.placar.setText(`${Math.max(0, 20 - t).toFixed(1)} s`);
      };
      pintar();
      return {
        ver: () => ({ pos, vel, t }),
        atualizar(dt) {
          t += dt; troca -= dt;
          if (troca <= 0) { onda = (Math.random() < 0.5 ? -1 : 1) * (0.6 + t * 0.065 + Math.random() * 0.6); troca = sorteio(0.5, 1.3); }
          vel += (onda + pos * 0.9 + cena.eixo('esquerda', 'direita') * 2.8) * dt;
          vel *= 1 - 0.9 * dt;
          pos += vel * dt;
          pintar();
          if (Math.abs(pos) >= 1) cena.terminar(false); else if (t >= 20) cena.terminar(true);
        },
      };
    },
  },

  // mira solta: leve até o alvo e arremesse
  alvos: {
    como: 'Mova a mira com as direções e aperte ATAQUE. 12 alvos em 30 segundos.',
    criar(cena) {
      const chao = cena.desenho();
      chao.fillStyle(0x6d8f55, 1).fillRect(AREA.x, AREA.y, AREA.w, AREA.h);
      cena.boneco(AREA.x + 36, AREA.y + AREA.h - 6);
      const g = cena.desenho();
      const alvos = [];
      let x = LARGURA / 2, y = AREA.y + AREA.h / 2, acertos = 0, t = 0, proximo = 0;
      const pintar = () => {
        g.clear();
        for (const a of alvos) {
          g.fillStyle(0x6b4a2a, 1).fillRect(a.x - 2, a.y + 12, 4, 10);
          [[14, 0xf4ecd8], [10, 0xc23b2a], [6, 0xf4ecd8], [2, 0xc23b2a]].forEach(([r, c]) => g.fillStyle(c, 1).fillCircle(a.x, a.y, r));
        }
        g.lineStyle(2, 0x141018, 1).strokeCircle(x, y, 10);
        g.lineBetween(x - 15, y, x - 5, y).lineBetween(x + 5, y, x + 15, y).lineBetween(x, y - 15, x, y - 5).lineBetween(x, y + 5, x, y + 15);
        cena.placar.setText(`${acertos}/12   ·   ${Math.max(0, 30 - t).toFixed(1)} s`);
      };
      pintar();
      return {
        ver: () => ({ x, y, alvos, acertos, t }),
        atualizar(dt) {
          t += dt; proximo -= dt;
          if (proximo <= 0 && alvos.length < 2) { alvos.push({ x: sorteio(AREA.x + 90, AREA.x + AREA.w - 20), y: sorteio(AREA.y + 20, AREA.y + AREA.h - 26), vida: 2.3 }); proximo = 0.8; }
          for (let i = alvos.length - 1; i >= 0; i--) if ((alvos[i].vida -= dt) <= 0) alvos.splice(i, 1);
          x = prender(x + cena.eixo('esquerda', 'direita') * 250 * dt, AREA.x + 8, AREA.x + AREA.w - 8);
          y = prender(y + cena.eixo('cima', 'baixo') * 250 * dt, AREA.y + 8, AREA.y + AREA.h - 8);
          pintar();
          if (t >= 30) cena.terminar(false);
        },
        acao() {
          const i = alvos.findIndex((a) => Math.hypot(a.x - x, a.y - y) < 18);
          if (i < 0) { som(cena, 'ui:mover'); return; }
          alvos.splice(i, 1); acertos++; proximo = Math.min(proximo, 0.25);
          som(cena, 'ui:confirmar');
          pintar();
          if (acertos >= 12) cena.terminar(true);
        },
      };
    },
  },

  // o guizo foge da mão: cerque e pegue
  guizos: {
    como: 'O guizo foge! Cerque com as direções e aperte ATAQUE. Pegue 5 em 30 segundos.',
    criar(cena) {
      const chao = cena.desenho();
      chao.fillStyle(0xb99a68, 1).fillRect(AREA.x, AREA.y, AREA.w, AREA.h);
      const g = cena.desenho();
      const mao = { x: AREA.x + 60, y: AREA.y + AREA.h / 2 };
      const guizo = { x: AREA.x + AREA.w - 80, y: AREA.y + AREA.h / 2, vx: 0, vy: 0 };
      let pegos = 0, t = 0, pausa = 0;   // errar o bote custa um instante
      const pintar = () => {
        g.clear();
        g.lineStyle(2, 0xc23b2a, 1).lineBetween(guizo.x, guizo.y - 16, guizo.x, guizo.y - 8);
        g.fillStyle(0xe8b93a, 1).fillCircle(guizo.x, guizo.y, 9);
        g.fillStyle(0x7a5a12, 1).fillRect(guizo.x - 6, guizo.y + 1, 12, 2).fillCircle(guizo.x, guizo.y + 5, 2);
        g.lineStyle(3, 0x141018, 1).strokeCircle(mao.x, mao.y, 15);
        g.fillStyle(0xf0c49a, 1).fillCircle(mao.x, mao.y, 7);
        cena.placar.setText(`${pegos}/5   ·   ${Math.max(0, 30 - t).toFixed(1)} s`);
      };
      pintar();
      return {
        ver: () => ({ mao, guizo, pegos, t }),
        atualizar(dt) {
          t += dt; pausa -= dt;
          mao.x = prender(mao.x + cena.eixo('esquerda', 'direita') * 220 * dt, AREA.x + 12, AREA.x + AREA.w - 12);
          mao.y = prender(mao.y + cena.eixo('cima', 'baixo') * 220 * dt, AREA.y + 12, AREA.y + AREA.h - 12);
          const dx = guizo.x - mao.x, dy = guizo.y - mao.y, d = Math.hypot(dx, dy) || 1;
          const foge = d < 80 ? 520 : 0;
          guizo.vx += ((dx / d) * foge + sorteio(-300, 300)) * dt;
          guizo.vy += ((dy / d) * foge + sorteio(-300, 300)) * dt;
          const v = Math.hypot(guizo.vx, guizo.vy), max = 170 + pegos * 15;
          if (v > max) { guizo.vx *= max / v; guizo.vy *= max / v; }
          guizo.x += guizo.vx * dt; guizo.y += guizo.vy * dt;
          if (guizo.x < AREA.x + 12 || guizo.x > AREA.x + AREA.w - 12) { guizo.vx *= -1; guizo.x = prender(guizo.x, AREA.x + 12, AREA.x + AREA.w - 12); }
          if (guizo.y < AREA.y + 18 || guizo.y > AREA.y + AREA.h - 12) { guizo.vy *= -1; guizo.y = prender(guizo.y, AREA.y + 18, AREA.y + AREA.h - 12); }
          pintar();
          if (t >= 30) cena.terminar(false);
        },
        acao() {
          if (pausa > 0) return;
          if (Math.hypot(guizo.x - mao.x, guizo.y - mao.y) >= 22) { pausa = 0.5; som(cena, 'ui:mover'); return; }
          pegos++;
          som(cena, 'ui:confirmar');
          guizo.x = mao.x < LARGURA / 2 ? AREA.x + AREA.w - 40 : AREA.x + 40;
          guizo.y = sorteio(AREA.y + 30, AREA.y + AREA.h - 30);
          pintar();
          if (pegos >= 5) cena.terminar(true);
        },
      };
    },
  },

  // subida no ritmo: apertar quando o ponteiro está no verde
  arvore: {
    como: 'Aperte ATAQUE com o ponteiro no verde. Suba 10 galhos; o terceiro erro derruba.',
    criar(cena) {
      const tronco = cena.desenho();
      tronco.fillStyle(0x9cc4e0, 1).fillRect(AREA.x, AREA.y, AREA.w, AREA.h);
      tronco.fillStyle(0x6b4a2a, 1).fillRect(AREA.x + 80, AREA.y, 46, AREA.h);
      tronco.fillStyle(0x4f361d, 1);
      for (let y = 14; y < AREA.h; y += 24) tronco.fillRect(AREA.x + 84 + (y % 48 ? 0 : 20), AREA.y + y, 16, 3);
      tronco.fillStyle(0x4d7a3a, 1).fillCircle(AREA.x + 70, AREA.y + 14, 22).fillCircle(AREA.x + 103, AREA.y + 8, 28).fillCircle(AREA.x + 138, AREA.y + 18, 20);
      const boneco = cena.boneco(AREA.x + 152, AREA.y + AREA.h - 4);
      const g = cena.desenho();
      const bx = AREA.x + 220, bw = 270, by = AREA.y + 100;
      let altura = 0, erros = 0, fase = 0, zona = 0.5;
      const largura = () => 0.28 - altura * 0.012;
      const ponteiro = () => 1 - Math.abs(1 - (fase % 2));   // vai e volta de 0 a 1
      const pintar = () => {
        g.clear();
        g.fillStyle(COR.tinta, 1).fillRect(bx - 4, by - 12, bw + 8, 24);
        g.fillStyle(COR.verde, 1).fillRect(bx + (zona - largura() / 2) * bw, by - 8, largura() * bw, 16);
        g.fillStyle(COR.laranja, 1).fillRect(bx + ponteiro() * bw - 3, by - 18, 6, 36);
        boneco.setY(AREA.y + AREA.h - 4 - altura * 12);
        cena.placar.setText(`Galho ${altura}/10   ·   Erros ${erros}/3`);
      };
      pintar();
      return {
        ver: () => ({ ponteiro: ponteiro(), zona, largura: largura(), altura, erros }),
        atualizar(dt) { fase += dt * (0.9 + altura * 0.09); pintar(); },
        acao() {
          if (Math.abs(ponteiro() - zona) <= largura() / 2) {
            altura++; zona = sorteio(0.18, 0.82); som(cena, 'ui:confirmar');
          } else { erros++; som(cena, 'ui:erro'); }
          pintar();
          if (altura >= 10) cena.terminar(true); else if (erros >= 3) cena.terminar(false);
        },
      };
    },
  },
};
