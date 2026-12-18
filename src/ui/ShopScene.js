// FRENTE INTERFACE — Loja Ninja: etiquetas com os ninjas à venda (data/roster.json, tipo "ryo") e compra com confirmação.
// Cada ninja só pode ser comprado depois de vencida a missão do `requisito`; antes disso aparece trancado, com o aviso.
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { disponivelNaLoja, faseQueFalta, ordemNaHistoria } from '../meta/Desbloqueios.js';
import {
  COR, fundo, texto, faixaTitulo, mostradorRyo, rodape, retrato, pincel, paralelogramo, selo, som, formatarRyo, confirmar, aviso, tremer, papel,
} from './ui.js';
import { criarControle, entrada, irPara } from './controle.js';

const VISIVEIS = 5;   // etiquetas na tela; a lista rola

export class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  init(data) { this.foco = data?.foco; this.voltarPara = data?.voltarPara || 'MainMenu'; }

  create() {
    fundo(this);
    faixaTitulo(this, 'LOJA NINJA');
    this.ryo = mostradorRyo(this);
    // na ordem em que a história os abre; dentro da mesma missão, do mais barato ao mais caro
    this.venda = Dados.roster(this).filter((p) => p.desbloqueio?.tipo === 'ryo')
      .sort((a, b) => ordemNaHistoria(this, a) - ordemNaHistoria(this, b) || a.desbloqueio.preco - b.desbloqueio.preco);
    this.i = Math.max(0, this.venda.findIndex((p) => p.id === this.foco));
    this.topo = 0;
    this.lista = this.add.container(0, 0);
    this.vitrine = this.add.container(0, 0);
    this.ctrl = criarControle(this);
    this.ctrl.empilhar({
      cima: () => this.mover(-1), baixo: () => this.mover(1),
      confirmar: () => this.comprar(),
      voltar: () => { som(this, 'ui:voltar'); irPara(this, this.voltarPara); },
    });
    rodape(this, [['vertical', 'escolher'], ['confirmar', 'comprar'], ['voltar', 'voltar']]);
    if (!this.venda.length) {
      texto(this, LARGURA / 2, ALTURA / 2, 'Nada à venda por enquanto. Volte depois!', { fonte: 'negrito', cor: COR.tinta, origem: [0.5, 0.5] });
    } else this.pintar(false);
    entrada(this);
  }

  mover(d) {
    if (this.venda.length < 2) return;
    this.i = (this.i + d + this.venda.length) % this.venda.length;
    som(this, 'ui:mover');
    this.pintar(true);
  }

  pintar(animar) {
    this.lista.removeAll(true);
    this.vitrine.removeAll(true);
    if (this.i < this.topo) this.topo = this.i;
    if (this.i >= this.topo + VISIVEIS) this.topo = this.i - VISIVEIS + 1;
    // lista à esquerda: etiquetas penduradas
    this.venda.slice(this.topo, this.topo + VISIVEIS).forEach((p, n) => {
      const k = this.topo + n;
      const def = Dados.personagem(this, p.id);
      const tem = Save.estaLiberado(p), aberto = tem || disponivelNaLoja(p);
      const sel = k === this.i;
      const x = 34 - n * 4 + (sel ? 10 : 0), y = 58 + n * 48;
      const g = this.add.graphics();
      if (sel) { paralelogramo(g, x + 3, y + 4, 230, 42, 8, 0x6a5232, 0.4); paralelogramo(g, x, y, 230, 42, 8, COR.tinta); }
      else papel(g, x, y, 230, 42, 8, { semente: `loja${k}`, ...(aberto ? {} : { cor: 0xcbb68c }) });
      if (sel && !aberto) paralelogramo(g, x + 8, y + 3, 40, 37, 4, 0xcbb68c);   // fundo claro para a silhueta aparecer
      this.lista.add(g);
      this.lista.add(retrato(this, p.id, x + 28, y + 40, 38, { silhueta: !aberto }));
      this.lista.add(texto(this, x + 54, y + 13, aberto ? def.nome.toUpperCase() : '???', { fonte: 'negrito', cor: sel ? COR.laranja : COR.tinta, origem: [0, 0.5] }));
      if (tem) this.lista.add(texto(this, x + 54, y + 29, 'NO SEU TIME', { cor: COR.verde, origem: [0, 0.5] }));
      else if (!aberto) this.lista.add(texto(this, x + 54, y + 29, 'AINDA TRANCADO', { cor: sel ? 0xb09080 : COR.tinta2, origem: [0, 0.5] }));
      else {
        this.lista.add(this.add.image(x + 60, y + 29, 'ui:moeda'));
        const pode = Save.ryo >= p.desbloqueio.preco;
        this.lista.add(texto(this, x + 70, y + 29, `${formatarRyo(p.desbloqueio.preco)} Ryō`, { cor: sel ? (pode ? COR.dourado : 0xb09080) : (pode ? COR.laranjaEsc : COR.tinta2), origem: [0, 0.5] }));
      }
    });
    // onde estou na lista, e se há mais acima ou abaixo
    const acima = this.topo > 0 ? '▲ ' : '', abaixo = this.topo + VISIVEIS < this.venda.length ? ' ▼' : '';
    this.lista.add(texto(this, 150, 309, `${acima}${this.i + 1} de ${this.venda.length}${abaixo}`, { fonte: 'negrito', cor: COR.tinta, origem: [0.5, 0.5] }));

    // vitrine à direita
    const p = this.venda[this.i];
    const def = Dados.personagem(this, p.id);
    const tem = Save.estaLiberado(p), aberto = tem || disponivelNaLoja(p);
    const g = this.add.graphics();
    papel(g, 290, 54, 320, 258, 10, { semente: 'vitrine' });
    this.vitrine.add(g);
    this.vitrine.add(this.add.image(390, 150, 'ui:mancha').setTint(tem ? COR.laranja : 0xd8c49a).setScale(0.7));
    const r = retrato(this, p.id, 390, 236, 170, { silhueta: !aberto });
    this.vitrine.add(r);
    if (animar) this.tweens.add({ targets: r, x: { from: 372, to: 390 }, alpha: { from: 0, to: 1 }, duration: 160 });
    const nome = texto(this, 488, 82, aberto ? def.nome.toUpperCase() : '???', { fonte: 'negrito', cor: COR.tinta, origem: [0, 0], largMax: 120 });
    this.vitrine.add(nome);
    this.vitrine.add(texto(this, 488, 86 + nome.height + 4, aberto ? def.descricao || '' : 'Um ninja que você ainda vai encontrar.', { cor: COR.tinta2, largMax: 116 }));
    if (tem) {
      const s = selo(this, 540, 250, 'NO TIME', { grande: true, escalaTexto: 1 }).setAngle(-14);
      this.vitrine.add(s);
      return;
    }
    this.vitrine.add(pincel(this, 300, 262, 300, 28, COR.tinta, { tam: 'g' }));
    if (!aberto) {
      this.vitrine.add(texto(this, 450, 262, 'TRANCADO', { fonte: 'negrito', cor: COR.creme, escala: 2, origem: [0.5, 0.5] }));
      this.vitrine.add(texto(this, 300, 288, `Vença ${faseQueFalta(this, p)} para ele chegar à Loja.`, { cor: COR.verm, largMax: 300 }));
      return;
    }
    const falta = p.desbloqueio.preco - Save.ryo;
    this.vitrine.add(this.add.image(326, 262, 'ui:moeda').setScale(2));
    this.vitrine.add(texto(this, 344, 262, `${formatarRyo(p.desbloqueio.preco)} Ryō`, { fonte: 'negrito', cor: COR.dourado, escala: 2, origem: [0, 0.5] }));
    this.vitrine.add(texto(this, 300, 288, falta > 0 ? `Faltam ${formatarRyo(falta)} Ryō. Cumpra missões!` : 'Você tem Ryō suficiente!',
      { cor: falta > 0 ? COR.verm : COR.verde }));
  }

  comprar() {
    const p = this.venda[this.i];
    if (!p) return;
    const def = Dados.personagem(this, p.id);
    if (Save.estaLiberado(p)) { som(this, 'ui:erro'); aviso(this, `${def.nomeCurto} já está no seu time.`); return; }
    if (!disponivelNaLoja(p)) { som(this, 'ui:erro'); tremer(this, 100, 0.004); aviso(this, `Vença ${faseQueFalta(this, p)} primeiro.`, { cor: 0xff8a7a }); return; }
    const preco = p.desbloqueio.preco;
    if (Save.ryo < preco) {
      som(this, 'ui:erro');
      tremer(this, 100, 0.004);
      aviso(this, `Ryō insuficiente: faltam ${formatarRyo(preco - Save.ryo)}.`, { cor: 0xff8a7a });
      return;
    }
    confirmar(this, this.ctrl, `CHAMAR ${def.nomeCurto.toUpperCase()}?`, {
      detalhe: `Custa ${formatarRyo(preco)} Ryō. Você ficará com ${formatarRyo(Save.ryo - preco)}.`,
      textoSim: 'COMPRAR',
      aoSim: () => {
        if (!Save.gastarRyo(preco)) return;
        Save.liberar(p.id);
        this.ryo.definir(Save.ryo);
        this.pintar(false);
        som(this, 'ui:carimbo');
        const s = selo(this, 450, 180, 'LIBERADO!', { grande: true, escalaTexto: 1 }).setDepth(50).setScale(3).setAlpha(0);
        this.tweens.add({
          targets: s, scale: 1.4, alpha: 1, angle: -10, duration: 140, ease: 'Cubic.easeIn',
          onComplete: () => { tremer(this, 140, 0.006); this.tweens.add({ targets: s, alpha: 0, delay: 1100, duration: 300, onComplete: () => s.destroy() }); },
        });
        aviso(this, `${def.nome} entrou para o seu time!`, { cor: COR.laranja, segundos: 2.4 });
      },
    });
  }
}
