// FRENTE INTERFACE — sala de espera do multiplayer: cada um vê SÓ O PRÓPRIO cursor na grade; os outros aparecem nas vagas.
// Confirmar = ficar pronto. Pronto, o anfitrião troca a missão com ◀▶ e começa quando todos estiverem prontos.
// Fala só com `Sala` (src/meta/Sala.js), que hoje é simulada. O número de vagas vem da sala (4; 8 no versus, depois).
import { LARGURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { Sala } from '../meta/Sala.js';
import { salvarJogadores, COR_JOGADOR } from './jogadores.js';
import { fasesAbertas } from './salaDados.js';
import { mostrarGolpes } from './golpes.js';
import {
  COR, fundo, texto, faixaTitulo, rodape, retrato, pincel, paralelogramo, papel, som, aviso, confirmar,
} from './ui.js';
import { criarControle, entrada, irPara, nomeAcao, dispositivo, ultimoPad, controlesConectados, aoMudarDispositivo } from './controle.js';

const COLUNAS = 5, LINHAS = 3, POR_PAGINA = COLUNAS * LINHAS;
const GX = 16, GY = 58, PASSO = 60, CARTAO = 54;
const VX = 334, VY = 58, VW = 290, VH = 176;

export class SalaScene extends Phaser.Scene {
  constructor() { super('Sala'); }

  create() {
    const sala = Sala.atual;
    if (!sala) { this.scene.start('Multiplayer'); return; }
    if (sala.partida) Sala.reabrir();   // voltando de uma partida
    this.iniciando = false;
    fundo(this, { folha: false });
    faixaTitulo(this, 'SALA');
    const codigo = this.add.graphics();
    paralelogramo(codigo, 460, 8, 166, 28, 8, COR.tinta);
    texto(this, 478, 22, 'CÓDIGO', { cor: COR.creme, origem: [0, 0.5] });
    texto(this, 618, 22, sala.codigo, { fonte: 'negrito', cor: COR.laranja, escala: 2, origem: [1, 0.5] });
    const { rede } = sala;
    const onde = rede.tipo === 'abas' ? 'PRÉVIA: a sala só liga janelas deste navegador.'
      : rede.internet ? '' : rede.enderecos[0] ? `REDE LOCAL: o outro abre ${rede.enderecos[0]}` : 'PRÉVIA: sala na rede local.';
    texto(this, GX, 46, onde, { fonte: 'negrito', cor: COR.verm, origem: [0, 0.5] });

    this.roster = Dados.roster(this);
    this.fases = fasesAbertas(this);
    this.i = Math.max(0, this.roster.findIndex((p) => p.id === Sala.eu?.personagem && Save.estaLiberado(p)));
    this.grade = this.add.container(0, 0);
    this.vagasCam = this.add.container(0, 0);
    this.baixo = this.add.container(0, 0);

    this.ctrl = criarControle(this);
    this.ctrl.empilhar({
      esquerda: () => this.lado(-1), direita: () => this.lado(1),
      cima: () => this.andar(-COLUNAS), baixo: () => this.andar(COLUNAS),
      paginaAnt: () => this.andar(-POR_PAGINA), paginaProx: () => this.andar(POR_PAGINA),
      extra: () => this.golpes(),
      confirmar: () => this.confirmarMeu(),
      voltar: () => this.voltar(),
    });
    rodape(this, [['mover', 'escolher'], ['extra', 'golpes'], ['confirmar', 'pronto'], ['voltar', 'sair']]);

    const solta = Sala.aoMudar(() => this.pintar());
    const soltaDisp = aoMudarDispositivo(() => this.pintar());
    this.events.once('shutdown', () => { solta(); soltaDisp(); });
    this.pintar();
    entrada(this);
  }

  update() {
    if (this.iniciando) return;
    if (!Sala.atual) {   // o anfitrião fechou a sala
      this.iniciando = true;
      aviso(this, 'O anfitrião saiu da sala.', { y: 214 });
      this.time.delayedCall(1400, () => irPara(this, 'Multiplayer'));
      return;
    }
    if (Sala.atual.pendente) this.iniciar();
  }

  // ---------- ações ----------
  get pronto() { return !!Sala.eu?.pronto; }

  andar(d) {
    if (this.pronto || this.iniciando) return;
    const novo = Phaser.Math.Clamp(this.i + d, 0, this.roster.length - 1);
    if (novo === this.i) return;
    this.i = novo; som(this, 'ui:mover'); this.pintar();
  }

  // ◀▶: anda na grade; depois de pronto, o anfitrião troca a missão
  lado(d) {
    if (!this.pronto) return this.andar(d);
    if (!Sala.souAnfitriao || !this.fases.length) return;
    const k = Math.max(0, this.fases.findIndex((f) => f.id === Sala.atual.faseId));
    som(this, 'ui:mover');
    Sala.definirFase(this.fases[(k + d + this.fases.length) % this.fases.length].id);
  }

  golpes() {
    const p = this.roster[this.i];
    if (Save.estaLiberado(p)) mostrarGolpes(this, this.ctrl, p.id);
  }

  confirmarMeu() {
    if (this.iniciando) return;
    if (!this.pronto) {
      const p = this.roster[this.i];
      if (!Save.estaLiberado(p)) { som(this, 'ui:erro'); aviso(this, 'Este ninja ainda está bloqueado.', { y: 214 }); return; }
      som(this, 'ui:carimbo'); Sala.ficarPronto(p.id);
    } else if (Sala.souAnfitriao) {
      if (!Sala.comecar()) { som(this, 'ui:erro'); aviso(this, 'Falta gente ficar pronta.', { y: 214 }); }
    }
  }

  voltar() {
    if (this.iniciando) return;
    if (this.pronto) { som(this, 'ui:voltar'); Sala.cancelarPronto(); return; }
    confirmar(this, this.ctrl, 'SAIR DA SALA?', { aoSim: () => { Sala.sair(); irPara(this, 'Multiplayer'); } });
  }

  iniciar() {
    this.iniciando = true;
    Sala.atual.pendente = false;
    const partida = Sala.atual.partida, ficha = partida.ficha;
    const meuPad = (dispositivo() === 'controle' ? ultimoPad() : null) ?? controlesConectados()[0]?.index ?? null;
    salvarJogadores(this, ficha.jogadores.map((j, k) => ({
      personagem: j.personagem, teclado: k === partida.meuSlot ? 'p1' : null, pad: k === partida.meuSlot ? meuPad : null,
    })));
    this.registry.set('jogadorLocal', partida.meuSlot);
    this.registry.set('semente', ficha.semente);   // liga o modo sincronizado da luta (src/core/Sincronia.js)
    this.registry.set('partida', partida);         // e a troca de botões (src/core/Lockstep.js)
    som(this, 'ui:carimbo');
    this.ctrl.empilhar({});
    irPara(this, 'Stage', { faseId: ficha.faseId, personagens: ficha.jogadores.map((j) => j.personagem) });
  }

  // ---------- desenho ----------
  pintar() {
    if (!Sala.atual) return;
    this.pintarGrade();
    this.pintarVagas();
    this.pintarBaixo();
  }

  pintarGrade() {
    this.grade.removeAll(true);
    const pag = Math.floor(this.i / POR_PAGINA);
    this.roster.slice(pag * POR_PAGINA, (pag + 1) * POR_PAGINA).forEach((p, n) => {
      const k = pag * POR_PAGINA + n;
      const x = GX + (n % COLUNAS) * PASSO, y = GY + Math.floor(n / COLUNAS) * PASSO;
      const livre = Save.estaLiberado(p), sel = k === this.i;
      const g = this.add.graphics();
      paralelogramo(g, x + 2, y + 3, CARTAO - 6, CARTAO, 6, 0x6a5232, 0.4);
      paralelogramo(g, x, y, CARTAO - 6, CARTAO, 6, livre ? COR.creme : 0xb4a078, 1, COR.tinta, 2);
      this.grade.add(g);
      this.grade.add(retrato(this, p.id, x + 27, y + CARTAO - 1, 46, { silhueta: !livre }));
      if (!livre) this.grade.add(texto(this, x + 28, y + 18, '?', { fonte: 'negrito', cor: COR.creme, escala: 2, origem: [0.5, 0.5] }));
      if (sel) {
        const m = this.add.graphics();
        const cor = this.pronto ? COR.verde : COR_JOGADOR[Sala.atual.meu % COR_JOGADOR.length];
        paralelogramo(m, x - 2, y - 2, CARTAO - 2, CARTAO + 4, 6, null, 1, cor, 3);
        this.grade.add(m);
      }
    });
    const paginas = Math.ceil(this.roster.length / POR_PAGINA);
    if (paginas > 1) this.grade.add(texto(this, GX + COLUNAS * PASSO, 46, `${pag + 1}/${paginas}`, { fonte: 'negrito', origem: [1, 0.5] }));
  }

  nomeDe(id) {
    try { return Dados.personagem(this, id).nomeCurto.toUpperCase(); } catch (e) { return String(id || '').toUpperCase(); }
  }

  pintarVagas() {
    this.vagasCam.removeAll(true);
    const sala = Sala.atual, passo = Math.min(44, Math.floor(VH / sala.vagas.length)), h = passo - 4;
    sala.vagas.forEach((v, k) => {
      const y = VY + k * passo;
      const g = this.add.graphics();
      paralelogramo(g, VX, y, VW, h, 6, v ? COR.creme : 0xd8c49a, v ? 1 : 0.6, COR.tinta, v ? 2 : 1);
      paralelogramo(g, VX + 4, y + 2, 24, h - 4, 4, v ? COR_JOGADOR[k % COR_JOGADOR.length] : 0x9a8a6a);
      this.vagasCam.add(g);
      this.vagasCam.add(texto(this, VX + 18, y + h / 2, `${k + 1}P`, { fonte: 'negrito', cor: COR.creme, origem: [0.5, 0.5] }));
      if (!v) { this.vagasCam.add(texto(this, VX + 44, y + h / 2, 'vaga livre: passe o código', { cor: COR.tinta2, origem: [0, 0.5] })); return; }
      if (v.personagem) this.vagasCam.add(retrato(this, v.personagem, VX + 52, y + h - 1, h - 3));
      const quem = `${v.apelido}${k === sala.meu ? ' (você)' : ''}`;
      this.vagasCam.add(texto(this, VX + 74, y + h / 2 - 8, quem, { fonte: 'negrito', cor: COR.tinta, origem: [0, 0.5] }));
      const sub = `${v.personagem ? this.nomeDe(v.personagem) : '—'}${k === sala.anfitriao ? ' · anfitrião' : ''}`;
      this.vagasCam.add(texto(this, VX + 74, y + h / 2 + 8, sub, { cor: COR.tinta2, origem: [0, 0.5] }));
      this.vagasCam.add(texto(this, VX + VW - 8, y + h / 2, v.pronto ? 'PRONTO' : 'escolhendo', {
        fonte: v.pronto ? 'negrito' : 'pixel', cor: v.pronto ? 0x2a6a28 : COR.tinta2, origem: [1, 0.5],
      }));
    });
  }

  pintarBaixo() {
    this.baixo.removeAll(true);
    const sala = Sala.atual;
    // ninja em foco (esquerda)
    const p = this.roster[this.i];
    if (Save.estaLiberado(p)) {
      let def = {};
      try { def = Dados.personagem(this, p.id); } catch (e) { /* sem ficha */ }
      this.baixo.add(texto(this, GX, 248, this.nomeDe(p.id), { fonte: 'negrito', cor: COR.tinta, escala: 2, origem: [0, 0.5] }));
      const desc = texto(this, GX, 262, def.descricao || '', { cor: COR.tinta2, largMax: 290 });
      const palavras = (def.descricao || '').split(' ');
      while (desc.height > 32 && palavras.length > 1) { palavras.pop(); desc.setText(`${palavras.join(' ').replace(/[.,;:]$/, '')}...`); }
      this.baixo.add(desc);
    } else {
      this.baixo.add(texto(this, GX, 248, '???', { fonte: 'negrito', cor: COR.tinta, escala: 2, origem: [0, 0.5] }));
      this.baixo.add(texto(this, GX, 262, 'Ainda bloqueado neste navegador.', { cor: COR.tinta2 }));
    }
    // missão (direita)
    const g = this.add.graphics();
    papel(g, VX, 242, VW - 6, 54, 8, { semente: 'missao' });
    this.baixo.add(g);
    const fase = this.fases.find((f) => f.id === sala.faseId) || Dados.fase(this, sala.faseId);
    const escolhendo = this.pronto && Sala.souAnfitriao && this.fases.length > 1;
    this.baixo.add(texto(this, VX + 16, 254, 'MISSÃO', { fonte: 'negrito', cor: COR.verm, origem: [0, 0.5] }));
    this.baixo.add(texto(this, VX + VW / 2, 272, fase?.nome || '—', { fonte: 'negrito', cor: COR.tinta, origem: [0.5, 0.5] }));
    if (escolhendo) {
      this.baixo.add(texto(this, VX + 14, 272, '◀', { fonte: 'negrito', cor: COR.verm, origem: [0, 0.5] }));
      this.baixo.add(texto(this, VX + VW - 14, 272, '▶', { fonte: 'negrito', cor: COR.verm, origem: [1, 0.5] }));
    }
    const ajuda = !Sala.souAnfitriao ? 'quem escolhe é o anfitrião'
      : this.pronto ? '◀▶ troca a missão' : 'fique pronto para escolher a missão';
    this.baixo.add(texto(this, VX + VW / 2, 287, ajuda, { cor: COR.tinta2, origem: [0.5, 0.5] }));
    // o que fazer agora
    const faltam = Sala.ocupadas().filter((v) => !v.pronto).length;
    const tecla = nomeAcao('confirmar');
    const acao = !this.pronto ? `${tecla}  FICAR PRONTO`
      : faltam ? `ESPERANDO ${faltam} ${faltam === 1 ? 'JOGADOR' : 'JOGADORES'}...`
        : Sala.souAnfitriao ? `${tecla}  COMEÇAR` : 'ESPERANDO O ANFITRIÃO...';
    const t = texto(this, LARGURA / 2, 320, acao, { fonte: 'negrito', cor: COR.laranja, escala: 2, origem: [0.5, 0.5] });
    this.baixo.add(pincel(this, LARGURA / 2, 320, t.width + 80, 28, COR.tinta, { tam: 'g', origem: [0.5, 0.5] }));
    this.baixo.add(t.setDepth(1));
    this.baixo.bringToTop(t);
  }
}
