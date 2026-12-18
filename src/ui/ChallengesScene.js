// FRENTE INTERFACE — Desafios Secretos: tiras de pergaminho com selo (cumprido = carimbo vermelho), recompensa e progresso.
// "secreto": true esconde nome e descrição até cumprir (mostra só a dica).
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { progressoDesafio } from '../meta/Desbloqueios.js';
import {
  COR, fundo, texto, faixaTitulo, mostradorRyo, rodape, retrato, paralelogramo, selo, som, formatarRyo, barraPincel, papel,
} from './ui.js';
import { criarControle, entrada, irPara } from './controle.js';

const VISIVEIS = 5, ALT = 46, Y0 = 50;

export class ChallengesScene extends Phaser.Scene {
  constructor() { super('Challenges'); }

  create() {
    fundo(this);
    faixaTitulo(this, 'DESAFIOS SECRETOS');
    mostradorRyo(this);
    // "oculto": os ninjas secretos não aparecem na lista (nem a dica) até serem conquistados
    this.desafios = Dados.desafios(this).filter((d) => !d.oculto || Save.desafioFeito(d.id));
    const feitos = this.desafios.filter((d) => Save.desafioFeito(d.id)).length;
    texto(this, LARGURA - 10, 36, `${feitos}/${this.desafios.length} cumpridos`, { fonte: 'negrito', cor: COR.verm, origem: [1, 0] });
    this.i = 0;
    this.topo = 0;
    this.lista = this.add.container(0, 0);
    this.barra = this.add.graphics();
    this.ctrl = criarControle(this);
    this.ctrl.empilhar({
      cima: () => this.mover(-1), baixo: () => this.mover(1),
      esquerda: () => this.mover(-VISIVEIS), direita: () => this.mover(VISIVEIS),
      voltar: () => { som(this, 'ui:voltar'); irPara(this, 'MainMenu'); },
      confirmar: () => {},
    });
    rodape(this, [['vertical', 'rolar'], ['voltar', 'voltar']]);
    this.pintar();
    entrada(this);
  }

  mover(d) {
    const novo = Phaser.Math.Clamp(this.i + d, 0, this.desafios.length - 1);
    if (novo === this.i) return;
    this.i = novo;
    if (this.i < this.topo) this.topo = this.i;
    if (this.i >= this.topo + VISIVEIS) this.topo = this.i - VISIVEIS + 1;
    som(this, 'ui:mover');
    this.pintar();
  }

  pintar() {
    this.lista.removeAll(true);
    const fim = Math.min(this.desafios.length, this.topo + VISIVEIS);
    for (let k = this.topo; k < fim; k++) {
      const d = this.desafios[k];
      const feito = Save.desafioFeito(d.id);
      const escondido = d.secreto && !feito;
      const sel = k === this.i;
      const n = k - this.topo;
      const x = 26 - n * 3 + (sel ? 8 : 0), y = Y0 + n * (ALT + 6);
      const g = this.add.graphics();
      papel(g, x, y, 580, ALT, 6, { cor: feito ? COR.creme : 0xe2cfa4, semente: d.id });
      if (sel) paralelogramo(g, x - 2, y - 2, 584, ALT + 4, 6, null, 1, COR.verm, 2);
      this.lista.add(g);
      // selo à esquerda
      if (feito) this.lista.add(selo(this, x + 26, y + ALT / 2, '✔', { escalaTexto: 1 }).setAngle(-10));
      else this.lista.add(this.add.image(x + 26, y + ALT / 2, 'ui:selo_p').setTint(0xb8a27a));
      if (!feito) this.lista.add(texto(this, x + 26, y + ALT / 2, escondido ? '?' : '', { fonte: 'negrito', cor: COR.creme, origem: [0.5, 0.5] }));
      // texto
      this.lista.add(texto(this, x + 48, y + 13, escondido ? '???' : d.nome, { fonte: 'negrito', cor: feito ? COR.verm : COR.tinta, origem: [0, 0.5] }));
      const linha = escondido ? `Dica: ${d.dica}` : feito ? d.descricao : `${d.descricao}  —  Dica: ${d.dica}`;
      this.lista.add(texto(this, x + 48, y + 31, linha, { cor: COR.tinta2, origem: [0, 0.5], largMax: 400 }));
      // progresso
      let pr = null;
      try { pr = progressoDesafio(this, d); } catch (e) { pr = null; }
      if (pr && !feito) {
        this.lista.add(barraPincel(this, x + 330, y + 13, 90, pr.atual / pr.alvo, COR.laranja));
        this.lista.add(texto(this, x + 426, y + 13, `${formatarRyo(Math.min(pr.atual, pr.alvo))}/${formatarRyo(pr.alvo)}`, { cor: COR.tinta2, origem: [0, 0.5] }));
      }
      // recompensa à direita
      const rx = x + 566;
      const rec = d.recompensa || {};
      if (rec.personagem) {
        const p = Dados.roster(this).find((q) => q.id === rec.personagem);
        const livre = p ? Save.estaLiberado(p) : feito;
        this.lista.add(retrato(this, rec.personagem, rx - 20, y + ALT - 3, 40, { silhueta: !livre }));
        this.lista.add(texto(this, rx - 46, y + 13, 'NINJA', { cor: COR.verm, origem: [1, 0.5] }));
      } else if (rec.transformacao) {
        this.lista.add(texto(this, rx - 6, y + ALT / 2, feito ? 'FORMA LIBERADA' : 'FORMA SECRETA', { fonte: 'negrito', cor: feito ? COR.apagado : COR.verm, origem: [1, 0.5] }));
      } else if (rec.ryo) {
        this.lista.add(this.add.image(rx - 70, y + ALT / 2, 'ui:moeda'));
        this.lista.add(texto(this, rx - 6, y + ALT / 2, `${formatarRyo(rec.ryo)} Ryō`, { fonte: 'negrito', cor: feito ? COR.apagado : COR.laranjaEsc, origem: [1, 0.5] }));
      }
    }
    // barra de rolagem
    this.barra.clear();
    if (this.desafios.length > VISIVEIS) {
      const h = VISIVEIS * (ALT + 6) - 6;
      this.barra.fillStyle(0xb8a27a); this.barra.fillRect(LARGURA - 12, Y0, 4, h);
      const hb = h * VISIVEIS / this.desafios.length;
      const yb = Y0 + (h - hb) * (this.topo / (this.desafios.length - VISIVEIS));
      this.barra.fillStyle(COR.verm); this.barra.fillRect(LARGURA - 12, yb, 4, hb);
    }
  }
}
