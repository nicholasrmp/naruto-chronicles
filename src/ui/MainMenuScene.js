// FRENTE INTERFACE — menu principal: lista em escada à esquerda, pergaminho de progresso à direita.
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { proximoObjetivo } from '../meta/Desbloqueios.js';
import { Sala } from '../meta/Sala.js';
import { estado as estadoConta, aoMudar as aoMudarConta } from '../meta/Conta.js';
import { salvarJogadores } from './jogadores.js';
import { COR, fundo, texto, faixaTitulo, mostradorRyo, rodape, menuVertical, etiqueta, retrato, pincel, aviso } from './ui.js';
import { criarControle, entrada, irPara } from './controle.js';

const DESCRICOES = {
  fases: 'Escolha um ninja e cumpra missões para ganhar Ryō.',
  loja: 'Gaste seus Ryō para chamar novos ninjas.',
  desafios: 'Condições secretas que liberam ninjas e dão Ryō.',
  conta: 'Guarde o progresso numa conta com e-mail e senha e jogue em outro navegador.',
  opcoes: 'Som, tremor, reduzir movimento, margem da tela, controles e mais.',
  multi: 'Crie uma sala ou entre com um código. Prévia: a rede ainda não existe.',
  sobrevivencia: 'Ondas sem fim. Até onde você aguenta? Em breve!',
};

export class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenu'); }

  create() {
    // saiu do multiplayer: a sala e o registro da partida em rede não valem para os outros modos
    if (this.registry.has('jogadorLocal')) { this.registry.remove('jogadorLocal'); salvarJogadores(this, null); }
    this.registry.remove('partida');
    this.registry.remove('semente');
    Sala.sair();
    fundo(this);
    // ninja de destaque atrás do pergaminho
    retrato(this, 'naruto', 470, ALTURA - 20, 230).setAlpha(0.22);
    faixaTitulo(this, 'MENU PRINCIPAL');
    mostradorRyo(this);
    const ctrl = criarControle(this);

    this.painelProgresso();
    const desc = texto(this, 40, ALTURA - 56, '', { cor: COR.tinta2, largMax: 300 });

    // CONTA só aparece quando há servidor de contas (site online); no PC local o menu é o de sempre
    const itens = () => [
      { texto: 'MISSÕES', valor: 'fases' },
      { texto: 'MULTIPLAYER', valor: 'multi', nota: 'prévia' },
      { texto: 'LOJA NINJA', valor: 'loja' },
      { texto: 'DESAFIOS SECRETOS', valor: 'desafios' },
      ...(estadoConta.disponivel ? [{ texto: 'CONTA', valor: 'conta', nota: estadoConta.conflito ? 'escolher!' : estadoConta.logado ? 'ligada' : '' }] : []),
      { texto: 'OPÇÕES', valor: 'opcoes' },
      { texto: 'SOBREVIVÊNCIA', valor: 'sobrevivencia', desabilitado: true, nota: 'em breve' },
    ];
    const menu = menuVertical(this, ctrl, itens(), {
      x: 70, y: 82, passo: 30, escala: 2, largura: 270, escada: 5,
      aoMudar: (it) => desc.setText(DESCRICOES[it.valor] || ''),
      aoEscolher: (it) => {
        const destino = { fases: 'CharacterSelect', loja: 'Shop', desafios: 'Challenges', opcoes: 'Options', multi: 'Multiplayer', conta: 'Conta' }[it.valor];
        if (destino) irPara(this, destino);
      },
      aoVoltar: () => irPara(this, 'Title'),
    });
    // a resposta do servidor de contas pode chegar depois de o menu abrir
    const parar = aoMudarConta(() => { if (this.scene.isActive()) menu.trocarItens(itens()); });
    this.events.once('shutdown', parar);
    if (estadoConta.aviso) aviso(this, estadoConta.aviso, { segundos: 3.5 });
    rodape(this, [['vertical', 'escolher'], ['confirmar', 'confirmar'], ['voltar', 'voltar']]);
    entrada(this);
  }

  painelProgresso() {
    const x = 400, y = 62, w = 212, h = 196;
    etiqueta(this, x, y, w, h, { incl: 10 });
    pincel(this, x + 4, y + 16, 150, 22, COR.verm, { tam: 'm' });
    texto(this, x + 18, y + 16, 'PROGRESSO', { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] });
    const fases = Dados.fasesIds(this);
    const roster = Dados.roster(this);
    const desafios = Dados.desafios(this);
    const linhas = [
      ['Missões', `${fases.filter((id) => Save.faseConcluida(id)).length}/${fases.length}`],
      ['Ninjas', `${roster.filter((p) => Save.estaLiberado(p)).length}/${roster.length}`],
      ['Desafios', `${desafios.filter((d) => Save.desafioFeito(d.id)).length}/${desafios.filter((d) => !d.oculto || Save.desafioFeito(d.id)).length}`],
      ['Ranks S', `${fases.filter((id) => Save.dados.fases[id]?.melhorRank === 'S').length}`],
      ['Inimigos', `${Save.dados.totais.inimigos}`],
    ];
    linhas.forEach(([r, v], k) => {
      const yy = y + 40 + k * 16;
      texto(this, x + 18 - k * 0, yy, r, { cor: COR.tinta2 });
      texto(this, x + w - 14, yy, v, { fonte: 'negrito', cor: COR.tinta, origem: [1, 0] });
    });
    let obj = null;
    try { obj = proximoObjetivo(this); } catch (e) { console.warn('[MainMenu] proximoObjetivo', e); }
    if (obj) {
      texto(this, x + 14, y + h - 44, 'PRÓXIMO OBJETIVO', { fonte: 'negrito', cor: COR.verm });
      texto(this, x + 12, y + h - 30, obj, { cor: COR.tinta, largMax: w - 24 });
    }
  }
}
