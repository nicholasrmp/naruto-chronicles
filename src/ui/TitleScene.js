// FRENTE INTERFACE — tela de título: logotipo carimbado no papel, folhas caindo, "aperte J".
import { LARGURA, ALTURA } from '../core/constantes.js';
import { COR, fundo, texto, pincel, som, tremer, movimentoReduzido } from './ui.js';
import { criarControle, entrada, irPara, nomeAcao, aoMudarDispositivo } from './controle.js';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    fundo(this, { folha: false });
    if (!movimentoReduzido()) this.folhas();
    const marca = this.add.image(LARGURA / 2, ALTURA / 2 - 10, 'ui:folha').setScale(2).setTint(COR.papel2).setAlpha(0.4);
    if (!movimentoReduzido()) this.tweens.add({ targets: marca, angle: 360, duration: 60000, repeat: -1 });

    const logo = this.add.image(LARGURA / 2, 118, 'ui:logo');
    logo.setScale(movimentoReduzido() ? 1 : 2.4).setAlpha(0);
    this.tweens.add({
      targets: logo, scale: 1, alpha: 1, duration: 260, delay: 250, ease: 'Cubic.easeIn',
      onComplete: () => { tremer(this, 140, 0.008); som(this, 'ui:carimbo'); this.respingos(LARGURA / 2, 118); },
    });

    const y = ALTURA - 82;
    const faixa = pincel(this, LARGURA / 2, y, 250, 26, COR.tinta, { tam: 'g', origem: [0.5, 0.5] });
    const aperte = texto(this, LARGURA / 2, y, '', { fonte: 'negrito', cor: COR.laranja, origem: [0.5, 0.5] });
    const montar = () => aperte.setText(`APERTE ${nomeAcao('confirmar')} PARA COMEÇAR`);
    montar();
    this.events.once('shutdown', aoMudarDispositivo(montar));
    faixa.setAlpha(0); aperte.setAlpha(0);
    this.tweens.add({ targets: [faixa, aperte], alpha: 1, delay: 700, duration: 300 });
    this.time.delayedCall(1000, () => this.tweens.add({ targets: aperte, alpha: 0.25, duration: 650, yoyo: true, repeat: -1 }));

    texto(this, LARGURA / 2, ALTURA - 36, 'Fangame gratuito e sem fins lucrativos.', { cor: COR.tinta2, origem: [0.5, 0.5] });
    texto(this, LARGURA / 2, ALTURA - 22, 'Naruto © Masashi Kishimoto / Shueisha / Pierrot / Bandai Namco.', { cor: COR.apagado, origem: [0.5, 0.5] });
    texto(this, LARGURA - 6, 6, 'v0.2', { cor: COR.apagado, origem: [1, 0] });

    entrada(this);
    const ctrl = criarControle(this);
    const ir = () => { som(this, 'ui:confirmar'); irPara(this, 'MainMenu'); };
    ctrl.empilhar({ confirmar: ir, pausa: ir });
  }

  respingos(x, y) {
    for (let k = 0; k < 18; k++) {
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 120;
      const r = this.add.rectangle(x, y, 2 + (k % 3), 2 + (k % 2), COR.tinta).setDepth(-1);
      this.tweens.add({ targets: r, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.5, duration: 260, ease: 'Cubic.easeOut' });
    }
  }

  // Folhas caindo (pixel art feita em código: 4 tons de verde/laranja).
  folhas() {
    if (!this.textures.exists('ui:folhinha')) {
      const t = this.textures.createCanvas('ui:folhinha', 5, 3);
      const c = t.getContext();
      c.fillStyle = '#ffffff'; c.fillRect(1, 0, 3, 1); c.fillRect(0, 1, 5, 1); c.fillRect(1, 2, 2, 1);
      t.refresh();
    }
    const cores = [0x5c8a2e, 0x7aa83a, 0xd6600a, 0xff9a1f];
    for (let k = 0; k < 14; k++) {
      const f = this.add.image(Phaser.Math.Between(0, LARGURA), Phaser.Math.Between(-ALTURA, 0), 'ui:folhinha')
        .setTint(cores[k % 4]).setScale(2).setAlpha(0.85);
      const cair = () => {
        f.setPosition(Phaser.Math.Between(-40, LARGURA), -10);
        this.tweens.add({
          targets: f, y: ALTURA + 10, x: f.x + Phaser.Math.Between(40, 140), angle: Phaser.Math.Between(-360, 360),
          duration: Phaser.Math.Between(5000, 9000), delay: Phaser.Math.Between(0, 4000), onComplete: cair,
        });
      };
      cair();
    }
  }
}
