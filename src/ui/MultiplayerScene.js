// FRENTE INTERFACE — Multiplayer: criar sala, entrar com código, apelido. A sala em si é a SalaScene.
// A tela diz até onde a sala chega (internet, rede local ou só janelas deste navegador: src/meta/Rede.js).
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { Sala, TAM_CODIGO, LETRAS_CODIGO } from '../meta/Sala.js';
import { descobrirRede } from '../meta/Rede.js';
import { fasesAbertas } from './salaDados.js';
import { salvarJogadores } from './jogadores.js';
import { COR, fundo, texto, faixaTitulo, rodape, menuVertical, pincel, paralelogramo, papel, som, aviso } from './ui.js';
import { criarControle, entrada, irPara } from './controle.js';

const TAM_APELIDO = 10;
// até onde a sala chega, conforme o servidor de salas encontrado (meta/Rede.js)
const ALCANCE = {
  internet: 'Salas pela internet: passe o código para os amigos.',
  direta: 'PRÉVIA: salas na rede local (mesmo Wi-Fi ou cabo).',
  abas: 'PRÉVIA: a sala só liga janelas deste navegador.',
  fora: 'O servidor de salas está fora do ar.',
};
export const apelidoAtual = () => Save.dados.apelido || 'NINJA';

export class MultiplayerScene extends Phaser.Scene {
  constructor() { super('Multiplayer'); }

  create() {
    fundo(this);
    faixaTitulo(this, 'MULTIPLAYER');
    Sala.sair();
    // nada da partida anterior vale daqui em diante
    this.registry.remove('partida');
    this.registry.remove('semente');
    if (this.registry.has('jogadorLocal')) { this.registry.remove('jogadorLocal'); salvarJogadores(this, null); }
    this.ctrl = criarControle(this);
    const alcance = texto(this, 24, 52, '', { fonte: 'negrito', cor: COR.verm });
    descobrirRede().then((rede) => { if (this.scene.isActive()) alcance.setText(ALCANCE[rede.tipo === 'direta' && rede.internet ? 'internet' : rede.tipo]); });
    const desc = texto(this, 40, ALTURA - 56, '', { cor: COR.tinta2, largMax: 420 });
    const DESCRICOES = {
      criar: 'Abre uma sala com um código. Até 4 jogadores numa missão.',
      entrar: 'Digite o código que o anfitrião passou.',
      apelido: 'O nome que os outros veem na sala.',
      voltar: 'Voltar ao menu principal.',
    };
    const itens = () => [
      { texto: 'CRIAR SALA', valor: 'criar' },
      { texto: 'ENTRAR COM CÓDIGO', valor: 'entrar' },
      { texto: `APELIDO: ${apelidoAtual()}`, valor: 'apelido' },
      { texto: 'VOLTAR', valor: 'voltar' },
    ];
    this.menu = menuVertical(this, this.ctrl, itens(), {
      x: 70, y: 100, passo: 34, escala: 2, largura: 420, escada: 5,
      aoMudar: (it) => desc.setText(DESCRICOES[it.valor] || ''),
      aoEscolher: (it) => {
        if (it.valor === 'criar') this.abrirSala();
        else if (it.valor === 'entrar') this.pedirTexto('CÓDIGO DA SALA', TAM_CODIGO, '', LETRAS_CODIGO, (v) => {
          if (v.length < TAM_CODIGO) { som(this, 'ui:erro'); aviso(this, `O código tem ${TAM_CODIGO} letras e números.`); return false; }
          this.abrirSala(v);
          return true;
        });
        else if (it.valor === 'apelido') this.pedirTexto('SEU APELIDO', TAM_APELIDO, Save.dados.apelido || '', `${LETRAS_CODIGO} `, (v) => {
          Save.dados.apelido = v; Save.gravar();
          this.menu.trocarItens(itens());
          return true;
        });
        else irPara(this, 'MainMenu');
      },
      aoVoltar: () => irPara(this, 'MainMenu'),
    });
    rodape(this, [['vertical', 'escolher'], ['confirmar', 'confirmar'], ['voltar', 'voltar']]);
    entrada(this);
  }

  // sem código cria a sala; com código pede para entrar e espera a resposta do anfitrião
  abrirSala(codigo) {
    const faseId = fasesAbertas(this)[0]?.id || Dados.fasesIds(this)[0];
    const bloqueio = this.ctrl.empilhar({});
    const espera = texto(this, LARGURA / 2, 250, codigo ? `PROCURANDO A SALA ${codigo}...` : 'CRIANDO A SALA...', { fonte: 'negrito', cor: COR.verm, origem: [0.5, 0.5] });
    const pedido = codigo ? Sala.entrar(codigo, apelidoAtual()) : Sala.criar(apelidoAtual(), { faseId });
    pedido.catch(() => ({ ok: false, motivo: 'Não deu para abrir a sala.' })).then(({ ok, motivo }) => {
      if (!this.scene.isActive()) return;
      espera.destroy();
      if (ok) { irPara(this, 'Sala'); return; }
      this.ctrl.desempilhar(bloqueio);
      som(this, 'ui:erro');
      aviso(this, motivo);
    });
  }

  // Caixa de digitar: no teclado escreve direto; no controle ▲▼ troca a letra e ◀▶ muda de casa.
  // `aoOk(valor)` devolve false para manter a caixa aberta.
  pedirTexto(titulo, tam, inicial, letras, aoOk) {
    const camada = this.add.container(0, 0).setDepth(5000);
    camada.add(this.add.rectangle(0, 0, LARGURA, ALTURA, 0x000000, 0.6).setOrigin(0));
    const g = this.add.graphics();
    const larg = Math.max(300, tam * 30 + 60), x = Math.round((LARGURA - larg) / 2) - 5;
    papel(g, x, 100, larg, 150, 10, { semente: 'digitar' });
    camada.add(g);
    camada.add(texto(this, LARGURA / 2, 122, titulo, { fonte: 'negrito', cor: COR.verm, origem: [0.5, 0.5] }));
    camada.add(texto(this, LARGURA / 2, 232, 'ENTER confirma · ESC cancela · apague com BACKSPACE', { cor: COR.tinta2, origem: [0.5, 0.5] }));
    const gCasas = this.add.graphics();
    camada.add(gCasas);
    const x0 = Math.round(LARGURA / 2 - (tam * 30) / 2);
    const chars = Array.from({ length: tam }, (_, k) => inicial[k] || '');
    let pos = Math.min(inicial.length, tam - 1);
    const rotulos = chars.map((_, k) => {
      const t = texto(this, x0 + k * 30 + 13, 176, '', { fonte: 'negrito', cor: COR.tinta, escala: 2, origem: [0.5, 0.5] });
      camada.add(t);
      return t;
    });
    const pintar = () => {
      gCasas.clear();
      chars.forEach((c, k) => {
        paralelogramo(gCasas, x0 + k * 30, 158, 24, 36, 4, k === pos ? COR.laranja : COR.creme, 1, COR.tinta, 2);
        rotulos[k].setText(c);
      });
    };
    const fechar = () => { this.input.keyboard.off('keydown', digitar); this.ctrl.desempilhar(h); camada.destroy(); };
    const mover = (d) => { pos = Phaser.Math.Clamp(pos + d, 0, tam - 1); som(this, 'ui:mover'); pintar(); };
    const rodar = (d) => {
      const i = letras.indexOf(chars[pos]);
      chars[pos] = letras[i < 0 ? (d > 0 ? 0 : letras.length - 1) : (i + d + letras.length) % letras.length];
      som(this, 'ui:mover'); pintar();
    };
    const apagar = () => { if (!chars[pos] && pos > 0) pos--; chars[pos] = ''; som(this, 'ui:voltar'); pintar(); };
    const ok = () => { if (aoOk(chars.join('').trim()) !== false) fechar(); };
    // letras e números que também são atalhos (J, K, W, A...) só escrevem; não disparam a ação
    const tecla = (o) => !!o?.teclado && (o.teclado.length === 1 || o.teclado === 'SPACE' || o.teclado.startsWith('NUMPAD'));
    const acao = (fn) => (o) => { if (!tecla(o)) fn(o); };
    const h = this.ctrl.empilhar({
      esquerda: acao(() => mover(-1)), direita: acao(() => mover(1)),
      cima: acao(() => rodar(1)), baixo: acao(() => rodar(-1)),
      confirmar: acao(ok),
      voltar: acao((o) => { if (o?.teclado === 'BACKSPACE') apagar(); else { som(this, 'ui:voltar'); fechar(); } }),
      pausa: acao(ok),
    });
    const digitar = (ev) => {
      if (ev.key?.length !== 1 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const c = ev.key.toUpperCase();
      if (!letras.includes(c)) return;
      chars[pos] = c; pos = Math.min(tam - 1, pos + 1); som(this, 'ui:mover'); pintar();
    };
    // liga só no quadro seguinte: a tecla que abriu a caixa não é escrita nela
    this.events.once('postupdate', () => { if (camada.active) this.input.keyboard.on('keydown', digitar); });
    this.events.once('shutdown', () => this.input.keyboard.off('keydown', digitar));
    pintar();
  }
}
