// FRENTE INTERFACE — pausa: pergaminho pendurado no meio da tela + lembrete dos comandos.
// Lançada pelo StageScene (ESC) ou pelo HUD (START do controle). A cena Stage fica pausada por baixo.
import { LARGURA, ALTURA, CONTROLES } from '../core/constantes.js';
import { COR, texto, paralelogramo, menuVertical, confirmar, rodape, som, movimentoReduzido, papel } from './ui.js';
import { criarControle, irPara, dispositivo, nomeBotao } from './controle.js';
import { Sala } from '../meta/Sala.js';
import { BOTOES_CONTROLE } from '../combat/ControleJogador.js';
import { mostrarGolpes } from './golpes.js';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create(dados) {
    this.__transitando = false;
    const quemPausou = dados?.indice || 0;   // co-op: GOLPES mostra o ninja de quem pausou
    const fundoEsc = this.add.rectangle(0, 0, LARGURA, ALTURA, 0x000000, 0).setOrigin(0);
    this.tweens.add({ targets: fundoEsc, fillAlpha: 0.6, duration: 150 });
    // Dados da missão (sem "parte"/"herdado" das fases em partes): RECOMEÇAR volta ao começo da missão inteira.
    const bruto = this.scene.get('Stage')?.sys.settings.data || {};
    const dadosFase = { faseId: bruto.faseId, personagens: bruto.personagens };

    // pergaminho que desenrola de cima
    const c = this.add.container(0, 0);
    const g = this.add.graphics();
    const x = 120, w = 400, y = 60, h = 236;
    papel(g, x, y, w, h, 0, { semente: 'pausa' });
    // rolos do pergaminho com pontas vermelhas
    g.fillStyle(COR.tinta); g.fillRect(x - 10, y - 9, w + 20, 8); g.fillRect(x - 10, y + h + 1, w + 20, 8);
    g.fillStyle(COR.verm); g.fillRect(x - 16, y - 10, 8, 10); g.fillRect(x + w + 8, y - 10, 8, 10); g.fillRect(x - 16, y + h, 8, 10); g.fillRect(x + w + 8, y + h, 8, 10);
    paralelogramo(g, x + 236, y + 20, 2, h - 40, 0, COR.papel2);
    c.add(g);
    c.add(this.add.image(x + 318, y + 196, 'ui:folha').setTint(COR.papel).setScale(0.5).setAlpha(0.7));
    c.add(texto(this, x + 24, y + 26, 'PAUSA', { fonte: 'negrito', cor: COR.verm, escala: 3, origem: [0, 0.5] }));
    // comandos
    const k = CONTROLES.p1;
    const pad = dispositivo() === 'controle';
    const bt = (a) => nomeBotao(BOTOES_CONTROLE[a]?.[a === 'defesa' ? 1 : 0] ?? 0);
    const cmds = pad
      ? [['Ataque', bt('ataque')], ['Pulo', bt('pulo')], ['Jutsu', bt('jutsu')], ['Defesa', bt('defesa')], ['Especial', bt('especial')], ['Correr', '2× →'], ['Chakra', nomeBotao((BOTOES_CONTROLE.chakra ?? [7])[0])], ['Recuperar', `${bt('pulo')} caindo`]]
      : [['Ataque', k.ataque], ['Pulo', k.pulo], ['Jutsu', k.jutsu], ['Defesa', k.defesa], ['Especial', k.especial], ['Correr', '2× →'], ['Chakra', k.chakra ?? 'O'], ['Recuperar', `${k.pulo} caindo`]];
    c.add(texto(this, x + 254, y + 22, 'COMANDOS', { fonte: 'negrito', cor: COR.tinta, origem: [0, 0.5] }));
    c.add(texto(this, x + w - 14, y + 22, pad ? 'controle' : 'teclado', { cor: COR.tinta2, origem: [1, 0.5] }));
    cmds.forEach(([a, t], j) => {
      c.add(texto(this, x + 254, y + 42 + j * 15, a, { cor: COR.tinta2 }));
      c.add(texto(this, x + w - 14, y + 42 + j * 15, t, { fonte: 'negrito', cor: COR.tinta, origem: [1, 0] }));
    });
    c.add(texto(this, x + 254, y + 178, pad ? 'Mover: ✚ / analógico' : `Mover: ${k.cima}${k.esquerda}${k.baixo}${k.direita}`, { cor: COR.tinta2 }));
    c.add(texto(this, x + 254, y + 194, 'Lista completa: Opções → Controles.', { cor: COR.tinta2, largMax: w - 268 }));
    c.y = movimentoReduzido() ? 0 : -40; c.setAlpha(0);
    this.tweens.add({ targets: c, y: 0, alpha: 1, duration: 180, ease: 'Back.easeOut' });

    const ctrl = criarControle(this);
    const continuar = () => { som(this, 'ui:voltar'); this.scene.resume('Stage'); this.scene.stop(); };
    menuVertical(this, ctrl, [
      { texto: 'CONTINUAR', valor: 'c' },
      { texto: 'GOLPES', valor: 'g' },
      ...(Sala.atual ? [] : [{ texto: 'RECOMEÇAR', valor: 'r' }]),   // em sala, quem recomeça é a própria sala
      { texto: 'SAIR DA MISSÃO', valor: 's' },
    ], {
      x: x + 36, y: y + 78, passo: 34, largura: 210, escada: 4, escala: 2,
      aoEscolher: (it) => {
        if (it.valor === 'c') return continuar();
        if (it.valor === 'g') return mostrarGolpes(this, ctrl, dadosFase.personagens?.[quemPausou] || dadosFase.personagens?.[0] || 'naruto');
        const pergunta = it.valor === 'r' ? 'RECOMEÇAR A MISSÃO?' : 'SAIR DA MISSÃO?';
        confirmar(this, ctrl, pergunta, {
          detalhe: 'O progresso desta missão será perdido.',
          aoSim: () => {
            if (it.valor === 'r') irPara(this, 'Stage', dadosFase, { parar: ['Hud'] });
            else if (Sala.atual) { this.registry.get('partida')?.abandonar(); irPara(this, 'Sala', {}, { parar: ['Hud', 'Stage'] }); }   // os outros seguem sem mim
            else irPara(this, 'StageSelect', { personagem: dadosFase.personagens?.[0], faseId: dadosFase.faseId }, { parar: ['Hud', 'Stage'] });
          },
        });
      },
      aoVoltar: continuar,
      extra: { pausa: continuar },
    });
    rodape(this, [['vertical', 'escolher'], ['confirmar', 'confirmar'], ['pausa', 'continuar']]);
  }
}
