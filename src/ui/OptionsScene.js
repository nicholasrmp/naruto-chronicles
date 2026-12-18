// FRENTE INTERFACE — Opções: volumes, tremor da tela, tela cheia e apagar progresso (com confirmação dupla).
// Os valores ficam em Save.opcoes (volumeMusica, volumeEfeitos 0..1; tremorTela, reduzirMovimento bool; margemTela 0..0.1).
// Acessibilidade (skill game-ui-design): reduzir movimento e margem segura para TV/overscan.
import { LARGURA, ALTURA, CONTROLES } from '../core/constantes.js';
import { comandosGerais } from './golpes.js';
import { Save } from '../meta/Save.js';
import { COR, fundo, texto, faixaTitulo, rodape, pincel, confirmar, aviso, etiqueta, som, tremer, atualizarVolumeMusica, papel } from './ui.js';
import { criarControle, entrada, irPara, nomeBotao } from './controle.js';

const ITENS = [
  { id: 'volumeMusica', rotulo: 'MÚSICA', tipo: 'volume' },
  { id: 'volumeEfeitos', rotulo: 'EFEITOS', tipo: 'volume' },
  { id: 'tremorTela', rotulo: 'TREMOR DA TELA', tipo: 'liga', ajuda: 'Liga ou desliga o tremor da câmera nos golpes.' },
  { id: 'reduzirMovimento', rotulo: 'REDUZIR MOVIMENTO', tipo: 'liga', ajuda: 'Transições só esmaecem; sem giros, balanços nem deslizes.' },
  { id: 'margemTela', rotulo: 'MARGEM DA TELA', tipo: 'passos', passos: [0, 0.02, 0.04, 0.06, 0.08, 0.1], ajuda: 'Afasta o HUD das bordas (TV cortando a imagem).' },
  { id: 'telaCheia', rotulo: 'TELA CHEIA', tipo: 'tela' },
  { id: 'controles', rotulo: 'CONTROLES', tipo: 'controles', ajuda: 'Todos os comandos de luta e dos menus.' },
  { id: 'apagar', rotulo: 'APAGAR PROGRESSO', tipo: 'acao' },
  { id: 'voltar', rotulo: 'VOLTAR', tipo: 'voltar' },
];

export class OptionsScene extends Phaser.Scene {
  constructor() { super('Options'); }

  init(data) { this.voltarPara = data?.voltarPara || 'MainMenu'; }

  create() {
    fundo(this);
    faixaTitulo(this, 'OPÇÕES');
    etiqueta(this, 70, 54, 500, 268, { incl: 10 });
    this.ctrl = criarControle(this);
    this.i = 0;
    this.linhas = ITENS.map((it, k) => {
      const y = 72 + k * 27;
      const p = pincel(this, 74 - k * 1.5, y, 230, 24, COR.tinta, { tam: 'm' }).setVisible(false);
      const t = texto(this, 96 - k * 1.5, y, it.rotulo, { fonte: 'negrito', origem: [0, 0.5] });
      const valor = this.add.container(330, y);
      return { it, p, t, valor };
    });
    this.linhas.forEach((l) => this.pintarValor(l));
    this.pintar();
    this.ctrl.empilhar({
      cima: () => this.mover(-1), baixo: () => this.mover(1),
      esquerda: () => this.ajustar(-1), direita: () => this.ajustar(1),
      confirmar: () => this.acionar(), voltar: () => this.sair(),
    });
    this.ajuda = texto(this, 90, ALTURA - 26, '', { cor: COR.tinta, origem: [0, 0.5] });
    this.pintar();
    rodape(this, [['vertical', 'escolher'], ['mover', 'ajustar'], ['voltar', 'voltar']]);
    entrada(this);
  }

  mover(d) { this.i = (this.i + d + ITENS.length) % ITENS.length; som(this, 'ui:mover'); this.pintar(); }

  pintar() {
    this.linhas.forEach((l, k) => { l.p.setVisible(k === this.i); l.t.setTint(k === this.i ? COR.laranja : l.it.id === 'apagar' ? COR.verm : COR.tinta); });
    const ajuda = {
      volume: '◀ ▶ muda o volume.', liga: 'Liga ou desliga o tremor da câmera nos golpes.', tela: 'Alterna janela / tela cheia.',
      acao: 'Apaga Ryō, ninjas, ranks e desafios. Não dá para desfazer!', voltar: '',
    };
    this.ajuda?.setText(ITENS[this.i].ajuda || ajuda[ITENS[this.i].tipo] || '');
  }

  pintarValor(l) {
    l.valor.removeAll(true);
    const { it } = l;
    if (it.tipo === 'volume') {
      const v = Math.round((Save.opcoes[it.id] ?? 0) * 10);
      for (let s = 0; s < 10; s++) {
        const r = this.add.graphics();
        const x = s * 18, cor = s < v ? COR.laranja : 0xc8b48a;
        r.fillStyle(cor); r.fillPoints([{ x: x + 4, y: -6 }, { x: x + 15, y: -6 }, { x: x + 11, y: 6 }, { x, y: 6 }], true);
        l.valor.add(r);
      }
      l.valor.add(texto(this, 190, 0, `${v * 10}%`, { fonte: 'negrito', cor: COR.tinta, origem: [0, 0.5] }));
    } else if (it.tipo === 'passos') {
      const v = Save.opcoes[it.id] ?? 0;
      const k = it.passos.findIndex((p) => Math.abs(p - v) < 0.001);
      it.passos.forEach((p, s) => {
        if (s === 0) return; // 0% = nenhum segmento aceso
        const r = this.add.graphics();
        const x = (s - 1) * 34, cor = s <= k ? COR.laranja : 0xc8b48a;
        r.fillStyle(cor); r.fillPoints([{ x: x + 4, y: -6 }, { x: x + 29, y: -6 }, { x: x + 25, y: 6 }, { x, y: 6 }], true);
        l.valor.add(r);
      });
      l.valor.add(texto(this, 190, 0, `${Math.round(v * 100)}%`, { fonte: 'negrito', cor: COR.tinta, origem: [0, 0.5] }));
    } else if (it.tipo === 'liga') {
      const on = !!Save.opcoes[it.id];
      l.valor.add(texto(this, 0, 0, on ? 'LIGADO' : 'DESLIGADO', { fonte: 'negrito', cor: on ? COR.verde : COR.verm, origem: [0, 0.5] }));
    } else if (it.tipo === 'tela') {
      l.valor.add(texto(this, 0, 0, this.scale.isFullscreen ? 'LIGADA' : 'DESLIGADA', { fonte: 'negrito', cor: COR.tinta, origem: [0, 0.5] }));
    }
  }

  ajustar(d) {
    const l = this.linhas[this.i];
    if (l.it.tipo === 'volume') {
      const v = Phaser.Math.Clamp(Math.round((Save.opcoes[l.it.id] ?? 0) * 10) + d, 0, 10);
      Save.definirOpcao(l.it.id, v / 10);
      if (l.it.id === 'volumeMusica') atualizarVolumeMusica();
      som(this, 'ui:mover');
    } else if (l.it.tipo === 'liga') {
      Save.definirOpcao(l.it.id, !Save.opcoes[l.it.id]);
      som(this, 'ui:mover');
    } else if (l.it.tipo === 'passos') {
      const ps = l.it.passos;
      const k = Math.max(0, ps.findIndex((p) => Math.abs(p - (Save.opcoes[l.it.id] ?? 0)) < 0.001));
      Save.definirOpcao(l.it.id, ps[Phaser.Math.Clamp(k + d, 0, ps.length - 1)]);
      som(this, 'ui:mover');
    } else return;
    this.pintarValor(l);
  }

  acionar() {
    const { it } = this.linhas[this.i];
    if (it.tipo === 'liga' || it.tipo === 'volume' || it.tipo === 'passos') return this.ajustar(1);
    if (it.tipo === 'tela') {
      if (this.scale.isFullscreen) this.scale.stopFullscreen(); else this.scale.startFullscreen();
      this.time.delayedCall(250, () => this.pintarValor(this.linhas[this.i]));
      return;
    }
    if (it.tipo === 'voltar') return this.sair();
    if (it.tipo === 'controles') return this.abrirControles();
    if (it.tipo === 'acao') {
      confirmar(this, this.ctrl, 'APAGAR TODO O PROGRESSO?', {
        detalhe: 'Ryō, ninjas liberados, ranks e desafios voltam do zero.',
        aoSim: () => confirmar(this, this.ctrl, 'TEM CERTEZA MESMO?', {
          detalhe: 'Não dá para desfazer.', textoSim: 'APAGAR',
          aoSim: () => {
            Save.apagar();
            this.linhas.forEach((l) => this.pintarValor(l));
            tremer(this, 160, 0.006);
            aviso(this, 'Progresso apagado. Um novo caminho ninja começa!');
          },
        }),
      });
    }
  }

  // Pergaminho com os comandos gerais em ABAS (◀▶ ou LB/RB ou Q/E). Os golpes de cada ninja ficam na Pausa e na Seleção.
  abrirControles() {
    som(this, 'ui:confirmar');
    const abas = [...comandosGerais(), { aba: 'MENUS', linhas: [
      ['Mover', { teclado: 'setas / WASD', controle: '✚ / analógico' }],
      ['Confirmar', { teclado: 'J / ENTER', controle: nomeBotao(0) }],
      ['Voltar', { teclado: 'K / ESC', controle: nomeBotao(1) }],
      ['Pausar a luta', { teclado: 'ESC', controle: nomeBotao(9) }],
      ['Trocar página', { teclado: 'Q / E', controle: `${nomeBotao(4)} / ${nomeBotao(5)}` }],
      ['Ver golpes', { teclado: 'L (na seleção)', controle: `${nomeBotao(2)} (na seleção)` }],
    ] }];
    let atual = 0;
    const raiz = this.add.container(0, 0).setDepth(4000);
    raiz.add(this.add.rectangle(0, 0, LARGURA, ALTURA, 0x000000, 0.6).setOrigin(0));
    const g = this.add.graphics();
    papel(g, 40, 26, 560, 304, 12, { semente: 'controles' });
    raiz.add(g);
    raiz.add(pincel(this, 44, 46, 230, 30, COR.tinta, { tam: 'g' }));
    raiz.add(texto(this, 60, 46, 'CONTROLES', { fonte: 'negrito', cor: COR.laranja, escala: 2, origem: [0, 0.5] }));
    const corpo = this.add.container(0, 0);
    raiz.add(corpo);
    const desenhar = () => {
      corpo.removeAll(true);
      // abas
      let x = 70;
      abas.forEach((a, i) => {
        const t = texto(this, x, 78, a.aba, { fonte: i === atual ? 'negrito' : 'pixel', cor: i === atual ? COR.laranja : COR.tinta2, origem: [0, 0.5] });
        if (i === atual) corpo.add(pincel(this, x - 8, 78, t.width + 18, 18, COR.tinta, { tam: 'p' }));
        corpo.add(t);
        x += t.width + 18;
      });
      corpo.add(texto(this, 580, 78, `◀ ${atual + 1}/${abas.length} ▶`, { cor: COR.tinta2, origem: [1, 0.5] }));
      const x1 = 62, x2 = 196, x3 = 396, y0 = 98;
      corpo.add(texto(this, x2, y0, 'TECLADO', { cor: COR.tinta2 }));
      corpo.add(texto(this, x3, y0, 'CONTROLE', { cor: COR.tinta2 }));
      abas[atual].linhas.forEach(([rot, cmd], i) => {
        const yy = y0 + 18 + i * 17;
        corpo.add(texto(this, x1, yy, rot, { cor: COR.tinta2 }));
        corpo.add(texto(this, x2, yy, cmd.teclado, { fonte: 'negrito', cor: COR.tinta, largMax: x3 - x2 - 8 }));
        corpo.add(texto(this, x3, yy, cmd.controle, { fonte: 'negrito', cor: COR.tinta, largMax: 590 - x3 }));
      });
      corpo.add(texto(this, 62, 300, 'Golpes de cada ninja: na Pausa ou na seleção de ninja (Ver golpes).', { cor: COR.tinta2 }));
    };
    desenhar();
    raiz.add(texto(this, 320, 316, `◀▶ aba     K / ESC ou ${nomeBotao(1)} para fechar`, { cor: COR.tinta2, origem: [0.5, 0.5] }));
    raiz.setAlpha(0);
    this.tweens.add({ targets: raiz, alpha: 1, duration: 140 });
    const trocar = (d) => { atual = (atual + d + abas.length) % abas.length; som(this, 'ui:mover'); desenhar(); };
    const fechar = () => { som(this, 'ui:voltar'); this.ctrl.desempilhar(h); raiz.destroy(); };
    const h = this.ctrl.empilhar({
      voltar: fechar, confirmar: fechar, cima: () => {}, baixo: () => {},
      esquerda: () => trocar(-1), direita: () => trocar(1), paginaAnt: () => trocar(-1), paginaProx: () => trocar(1),
    });
  }

  sair() { som(this, 'ui:voltar'); irPara(this, this.voltarPara); }
}
