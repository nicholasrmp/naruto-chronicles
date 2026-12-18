// FRENTE INTERFACE — Conta: entrar, criar, sair, salvar agora, baixar cópia e apagar a conta; e a escolha quando o progresso
// deste aparelho e o da conta são diferentes (regra de conflito: src/meta/Conta.js). E-mail e senha são digitados num
// formulário HTML (src/ui/campoHtml.js). Sem servidor de contas a tela só oferece "baixar cópia".
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Save } from '../meta/Save.js';
import { Conta, estado, resumo, aoMudar } from '../meta/Conta.js';
import { COR, fundo, texto, faixaTitulo, rodape, menuVertical, menuHorizontal, etiqueta, papel, pincel, selo, aviso, confirmar, som, formatarRyo } from './ui.js';
import { criarControle, entrada, irPara } from './controle.js';
import { abrirFormulario } from './campoHtml.js';

const PRIVACIDADE = 'Guardamos só o seu e-mail, um resumo da senha (nunca a senha) e o progresso do jogo.';
const SEM_RECUPERACAO = 'Ainda não há recuperação de senha: se esquecer, a conta fica inacessível. O progresso deste navegador continua aqui.';

export class ContaScene extends Phaser.Scene {
  constructor() { super('Conta'); }

  init(data) { this.voltarPara = data?.voltarPara || 'MainMenu'; }

  create() {
    fundo(this);
    faixaTitulo(this, 'CONTA');
    this.ctrl = criarControle(this);
    this.camada = this.add.container(0, 0);
    this.tira = [];
    this.parar = aoMudar(() => { if (this.scene.isActive() && !this.ocupado) this.pintar(); });
    this.events.once('shutdown', () => this.parar());
    rodape(this, [['vertical', 'escolher'], ['confirmar', 'confirmar'], ['voltar', 'voltar']]);
    this.pintar();
    entrada(this);
    if (estado.disponivel === null) Conta.iniciar().then(() => { if (this.scene.isActive()) this.pintar(); });
  }

  limpar() {
    this.camada.removeAll(true);
    if (this.menu) { this.menu.destruir(); this.menu = null; }
    if (this.menuH) { this.ctrl.desempilhar(this.menuH.manipulador); this.menuH.container.destroy(); this.menuH = null; }
    this.tira.forEach((o) => o.destroy());
    this.tira = [];
  }

  pintar() {
    this.limpar();
    if (estado.conflito) this.pintarConflito();
    else this.pintarMenu();
  }

  // ---------- menu e painel ----------
  itens() {
    const baixar = { texto: 'BAIXAR CÓPIA', valor: 'copia' };
    const voltar = { texto: 'VOLTAR', valor: 'voltar' };
    if (estado.disponivel === null) return [voltar];
    if (!estado.disponivel) return [baixar, voltar];
    if (!estado.logado) return [{ texto: 'ENTRAR', valor: 'entrar' }, { texto: 'CRIAR CONTA', valor: 'criar' }, baixar, voltar];
    return [{ texto: 'SALVAR AGORA', valor: 'salvar' }, baixar, { texto: 'SAIR DA CONTA', valor: 'sair' }, { texto: 'APAGAR CONTA', valor: 'apagar' }, voltar];
  }

  pintarMenu() {
    const px = 330, py = 62, pw = 282, ph = 236;
    const painel = etiqueta(this, px, py, pw, ph, { incl: 10 });
    this.tira.push(painel);
    const linhas = [];
    const add = (t, opcoes = {}) => { const o = texto(this, px + 16, 0, t, { cor: COR.tinta, largMax: pw - 32, origem: [0, 0], ...opcoes }); linhas.push(o); return o; };
    this.tira.push(pincel(this, px + 4, py + 16, 160, 22, COR.verm, { tam: 'm' }));
    let y = py + 40;
    const poe = (t, opcoes) => { const o = add(t, opcoes); o.y = y; y += o.height + 8; this.tira.push(o); };
    if (estado.disponivel === null) {
      this.tira.push(texto(this, px + 18, py + 16, 'CONECTANDO', { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] }));
      poe('Procurando o servidor de contas...');
    } else if (!estado.disponivel) {
      this.tira.push(texto(this, px + 18, py + 16, 'SEM SERVIDOR', { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] }));
      poe('Contas funcionam no site online do jogo, com internet. Aqui o progresso fica só neste navegador.');
      poe('Você pode baixar uma cópia do progresso em arquivo, por segurança.', { cor: COR.tinta2 });
    } else if (!estado.logado) {
      this.tira.push(texto(this, px + 18, py + 16, 'SEM CONTA', { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] }));
      poe('Com uma conta, seu progresso (Ryō, ninjas, missões, desafios) fica guardado e volta em outro navegador.');
      poe('O que você já jogou aqui não se perde: ele vai para a conta.', { cor: COR.tinta2 });
      poe(PRIVACIDADE, { cor: COR.tinta2 });
    } else {
      this.tira.push(texto(this, px + 18, py + 16, 'CONTA LIGADA', { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] }));
      poe(estado.email.replace('@', ' arroba '), { fonte: 'negrito' });   // a fonte pixel não tem o caractere @
      const situ = estado.envio === 'enviando' ? 'Salvando...'
        : estado.envio === 'erro' ? 'Sem conexão: vou tentar de novo sozinho.'
          : Save.conta.sujo ? 'Mudanças serão salvas em instantes.' : 'Progresso salvo na conta.';
      poe(situ, { cor: estado.envio === 'erro' ? COR.verm : COR.verde, fonte: 'negrito' });
      poe('O jogo salva sozinho enquanto você joga. Em outro navegador, entre com o mesmo e-mail e senha.', { cor: COR.tinta2 });
    }
    if (estado.aviso) poe(estado.aviso, { cor: COR.verm, fonte: 'negrito' });

    this.menu = menuVertical(this, this.ctrl, this.itens(), {
      x: 70, y: 96, passo: 32, escala: 2, largura: 230, escada: 4,
      aoEscolher: (it) => this.escolher(it.valor),
      aoVoltar: () => irPara(this, this.voltarPara),
    });
  }

  async escolher(qual) {
    if (this.ocupado) return;
    if (qual === 'voltar') { irPara(this, this.voltarPara); return; }
    if (qual === 'copia') { Conta.baixarCopia(); aviso(this, 'Cópia baixada (naruto-chronicles-progresso.json).'); return; }
    if (qual === 'salvar') {
      const r = await Conta.enviar();
      if (this.scene.isActive()) { aviso(this, r.ok ? 'Progresso salvo na conta.' : 'Não deu para salvar agora. Tento de novo sozinho.'); this.pintar(); }
      return;
    }
    if (qual === 'sair') { await Conta.sair(); if (this.scene.isActive()) { aviso(this, 'Você saiu da conta. O progresso continua neste aparelho.'); this.pintar(); } return; }
    if (qual === 'entrar') return this.formulario('ENTRAR NA CONTA', '', [
      { id: 'email', rotulo: 'E-mail', tipo: 'email', autocomplete: 'username' },
      { id: 'senha', rotulo: 'Senha', tipo: 'password', autocomplete: 'current-password' },
    ], 'ENTRAR', (v) => Conta.entrar(v.email, v.senha));
    if (qual === 'criar') return this.formulario('CRIAR CONTA', `${PRIVACIDADE} ${SEM_RECUPERACAO}`, [
      { id: 'email', rotulo: 'E-mail', tipo: 'email', autocomplete: 'username' },
      { id: 'senha', rotulo: 'Senha (mínimo 10 caracteres)', tipo: 'password', autocomplete: 'new-password' },
      { id: 'repetir', rotulo: 'Repita a senha', tipo: 'password', autocomplete: 'new-password' },
    ], 'CRIAR', async (v) => {
      if (v.senha !== v.repetir) return { ok: false, mensagem: 'As duas senhas não são iguais.' };
      return Conta.criar(v.email, v.senha);
    });
    if (qual === 'apagar') {
      confirmar(this, this.ctrl, 'APAGAR A CONTA?', {
        detalhe: 'Apaga o e-mail e o progresso guardados no servidor. O progresso deste aparelho fica.',
        textoSim: 'CONTINUAR',
        aoSim: () => this.formulario('APAGAR A CONTA', 'Digite a senha para confirmar. Não dá para desfazer.', [
          { id: 'senha', rotulo: 'Senha', tipo: 'password', autocomplete: 'current-password' },
        ], 'APAGAR', (v) => Conta.apagarConta(v.senha), 'Conta apagada.'),
      });
    }
  }

  async formulario(titulo, nota, campos, botaoOk, enviar, depois) {
    this.ocupado = true;
    const bloqueio = this.ctrl.empilhar({});
    let resultado = null;
    const ok = await abrirFormulario({ titulo, nota, campos, botaoOk, aoEnviar: async (v) => { resultado = await enviar(v); return resultado; } });
    this.ctrl.desempilhar(bloqueio);
    this.ocupado = false;
    if (!this.scene.isActive()) return;
    if (ok) {
      som(this, 'ui:carimbo');
      const dito = { trouxe: 'Progresso da conta carregado neste aparelho.', enviado: 'Progresso deste aparelho guardado na conta.', conflito: '' }[resultado?.acao];
      const texto2 = depois || (dito === undefined ? 'Conta ligada.' : dito || 'Conta ligada. Escolha qual progresso manter.');
      aviso(this, texto2, { segundos: 2.6 });
    }
    this.pintar();
  }

  // ---------- conflito: dois progressos diferentes ----------
  pintarConflito() {
    const c = estado.conflito.servidor;
    const aqui = resumo(Save.paraConta()), la = resumo(c.progresso);
    const maisAqui = (Save.dados.totais?.partidas || 0) >= (c.progresso?.totais?.partidas || 0);
    this.tira.push(texto(this, LARGURA / 2, 52, 'Há progresso neste aparelho E na conta. Qual você quer manter?', { fonte: 'negrito', cor: COR.tinta, origem: [0.5, 0.5], largMax: 560 }));
    const quadro = (x, rotulo, r, recomendado, extra) => {
      const g = this.add.graphics(); this.tira.push(g);
      papel(g, x, 70, 270, 178, 10, { semente: rotulo });
      this.tira.push(pincel(this, x + 4, 88, 170, 22, COR.verm, { tam: 'm' }));
      this.tira.push(texto(this, x + 16, 88, rotulo, { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] }));
      [['Ryō', formatarRyo(r.ryo)], ['Ninjas liberados', `${r.ninjas}`], ['Missões vencidas', `${r.missoes}`], ['Desafios', `${r.desafios}`], ['Partidas', `${r.partidas}`]].forEach(([a, b], k) => {
        this.tira.push(texto(this, x + 18, 120 + k * 19, a, { cor: COR.tinta2, origem: [0, 0.5] }));
        this.tira.push(texto(this, x + 252, 120 + k * 19, b, { fonte: 'negrito', cor: COR.tinta, origem: [1, 0.5] }));
      });
      this.tira.push(texto(this, x + 18, 225, extra, { cor: COR.tinta2, origem: [0, 0.5] }));
      if (recomendado) this.tira.push(selo(this, x + 206, 222, 'MAIS JOGADO', { corTexto: COR.creme, escalaTexto: 1 }).setAngle(-6));
    };
    const quando = c.atualizado_em ? new Date(c.atualizado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '';
    quadro(40, 'ESTE APARELHO', aqui, maisAqui, 'Só existe neste navegador');
    quadro(330, 'A CONTA', la, !maisAqui, quando ? `Última gravação: ${quando}` : 'Guardado no servidor');
    this.tira.push(texto(this, LARGURA / 2, 266, 'Quem perde é substituído pelo outro. Dica: baixe uma cópia antes se estiver em dúvida.', { cor: COR.tinta2, origem: [0.5, 0.5], largMax: 560 }));
    this.menuH = menuHorizontal(this, this.ctrl, [
      { texto: 'MANTER ESTE APARELHO', valor: 'aparelho' }, { texto: 'MANTER A CONTA', valor: 'servidor' }, { texto: 'DECIDIR DEPOIS', valor: 'depois' },
    ], {
      aoEscolher: (it) => this.decidir(it.valor),
      aoVoltar: () => irPara(this, this.voltarPara),
    });
  }

  decidir(qual) {
    if (qual === 'depois') { irPara(this, this.voltarPara); return; }
    const nome = qual === 'servidor' ? 'A CONTA' : 'ESTE APARELHO';
    confirmar(this, this.ctrl, `MANTER ${nome}?`, {
      detalhe: qual === 'servidor' ? 'O progresso deste aparelho será substituído pelo da conta.' : 'O progresso da conta será substituído pelo deste aparelho.',
      textoSim: 'MANTER',
      aoSim: async () => {
        await Conta.resolverConflito(qual);
        if (this.scene.isActive()) { som(this, 'ui:carimbo'); this.scene.restart({ voltarPara: this.voltarPara }); }
      },
    });
  }
}
