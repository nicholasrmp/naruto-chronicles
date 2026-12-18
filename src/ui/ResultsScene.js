// FRENTE INTERFACE — resultado da missão, animado: estatísticas linha a linha, rank CARIMBADO, Ryō somando, desafios cumpridos.
// Todo o progresso é gravado no create() (a animação é só visual; apertar confirmar pula para o fim).
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { calcularRankDetalhado, calcularRyoDetalhado, avaliarDesafios, novosNaLoja } from '../meta/Desbloqueios.js';
import {
  COR, fundo, texto, pincel, paralelogramo, som, formatarRyo, formatarTempo, menuHorizontal, retrato, tremer, movimentoReduzido, papel,
} from './ui.js';
import { criarControle, entrada, irPara } from './controle.js';
import { COR_JOGADOR } from './jogadores.js';
import { Sala } from '../meta/Sala.js';

const ORDEM = ['C', 'B', 'A', 'S'];

export class ResultsScene extends Phaser.Scene {
  constructor() { super('Results'); }

  init(data) { this.d = data; }

  create() {
    fundo(this);
    const { faseId, personagens = ['naruto'], estatisticas: est } = this.d;
    this.personagem = personagens[0];
    this.personagens = personagens;   // co-op: todos os ninjas da partida
    this.faseId = faseId;
    const fase = Dados.fase(this, faseId) || { nome: faseId, recompensa: {} };
    this.fase = fase;
    const r = this.registrar(fase, est);
    this.r = r;

    this.passos = [];
    this.ctrl = criarControle(this);
    this.ctrl.empilhar({ confirmar: () => this.pular(), voltar: () => this.pular(), pausa: () => this.pular() });

    // faixa do título
    const tit = est.vitoria ? 'MISSÃO CUMPRIDA!' : 'MISSÃO FRACASSADA';
    const corT = est.vitoria ? COR.laranja : 0xb0a0a0;
    const pt = pincel(this, -20, 30, 470, 40, COR.tinta, { tam: 'g' });
    const tt = texto(this, 18, 30, tit, { fonte: 'negrito', cor: corT, escala: 3, origem: [0, 0.5] });
    if (!movimentoReduzido()) {
      this.tweens.add({ targets: pt, scaleX: { from: 0.05, to: pt.scaleX }, duration: 300, ease: 'Cubic.easeOut' });
      this.tweens.add({ targets: tt, x: { from: -300, to: 18 }, duration: 300, ease: 'Cubic.easeOut' });
    }
    texto(this, 22, 58, fase.nome, { fonte: 'negrito', cor: COR.tinta2 });

    // ninja
    if (personagens.length > 1) {
      // co-op: grade 2×2 no alto à direita (os avisos de desafio ocupam o canto de baixo)
      personagens.slice(0, 4).forEach((id, k) => {
        const x = 540 + (k % 2) * 62, y = 120 + Math.floor(k / 2) * 66;
        retrato(this, id, x, y, 56, {}).setAlpha(est.vitoria ? 0.95 : 0.35);
        texto(this, x, y + 6, `${k + 1}P`, { fonte: 'negrito', cor: COR_JOGADOR[k], origem: [0.5, 0.5] });
      });
    } else retrato(this, this.personagem, LARGURA - 92, ALTURA - 26, 150, {}).setAlpha(est.vitoria ? 0.9 : 0.35);

    this.montarEstatisticas(est, r);
    if (est.vitoria) this.montarRecompensa(r);
    else this.passo(() => texto(this, 340, 120, 'Os inimigos derrotados\ncontam para os desafios.\nTente de novo!', { fonte: 'negrito', cor: COR.tinta2 }), 300);
    this.passo(() => this.montarMenu(est.vitoria), 400);
    this.executar();
    entrada(this);
  }

  // ---------- progresso (sempre gravado, mesmo se a animação for pulada) ----------
  registrar(fase, est) {
    const r = { recordeAntes: { ...(Save.dados.fases[this.faseId] || {}) }, desafios: [] };
    Save.somarInimigos(est.inimigos || 0);
    if (!est.vitoria) return r;
    r.det = calcularRankDetalhado(fase, est);
    r.primeira = Save.registrarFase(this.faseId, r.det.rank, est.tempo);
    r.ryo = calcularRyoDetalhado(fase, r.det.rank, r.primeira);
    r.coletado = Math.max(0, Math.round(est.ryoColetado || 0));
    const ryoAntes = Save.ryo;
    Save.ganharRyo(r.ryo.total + r.coletado);
    // co-op: desafio de um ninja vale se ele estava na partida (cada desafio só é concedido uma vez)
    r.desafios = [...new Set(this.personagens)].flatMap((p) => avaliarDesafios(this, { faseId: this.faseId, personagem: p, est, rank: r.det.rank }));
    r.ryoDesafios = r.desafios.reduce((s, d) => s + (d.recompensa?.ryo || 0), 0);
    r.ryoAntes = ryoAntes;
    r.ryoDepois = Save.ryo;
    r.ganho = r.ryoDepois - ryoAntes;
    const a = r.recordeAntes;
    r.novoRank = !a.melhorRank || ORDEM.indexOf(r.det.rank) > ORDEM.indexOf(a.melhorRank);
    r.novoTempo = !a.melhorTempo || est.tempo < a.melhorTempo;
    return r;
  }

  // ---------- roteiro da animação ----------
  passo(fn, espera = 250) { this.passos.push({ fn, espera }); }

  executar() {
    let t = 450;
    this.timers = this.passos.map((p) => { t += p.espera; return this.time.delayedCall(t, () => { p.feito = true; p.fn(false); }); });
  }

  pular() {
    if (this.passos.every((p) => p.feito)) return;
    this.timers.forEach((tm) => tm.remove(false));
    this.tweens.getTweens().forEach((tw) => tw.complete());
    this.passos.filter((p) => !p.feito).forEach((p) => { p.feito = true; p.fn(true); });
  }

  montarEstatisticas(est, r) {
    const x = 26, y = 82, w = 290, h = 150;
    this.passo(() => {
      const g = this.add.graphics();
      papel(g, x, y, w, h, 8);
    }, 0);
    const itens = r.det?.itens || [];
    const ok = (rot) => itens.find((i) => i.rotulo === rot)?.ok;
    const linhas = [
      ['Tempo', `${formatarTempo(est.tempo)}  (par ${formatarTempo(this.fase.tempoPar || 180)})`, ok('Tempo')],
      ['Dano recebido', `${est.danoRecebido}`, ok('Dano recebido')],
      ['Maior combo', `${est.maiorCombo} golpes`, ok('Combo 10+')],
      ['Inimigos', est.quedas ? `${est.inimigos}  (${est.quedas} na queda)` : `${est.inimigos}`, null],
      ['Jutsus usados', `${est.jutsusUsados}`, null],
    ];
    if (est.ryoColetado) linhas.push(['Ryō coletado', `${formatarRyo(est.ryoColetado)}`, null]);
    // Segredos (Frente 2): objetos "secreto" quebrados; total contado no JSON da fase (topo e partes)
    const totalSegredos = [this.fase, ...(this.fase.partes || [])]
      .reduce((n, f) => n + (f.objetos || []).filter((o) => o.secreto).length, 0);
    if (est.segredos || totalSegredos) {
      linhas.push(['Segredos', totalSegredos ? `${est.segredos || 0}/${totalSegredos}` : `${est.segredos}`, null,
        totalSegredos && est.segredos >= totalSegredos]);
    }
    const passoL = linhas.length > 6 ? 18 : 20;
    linhas.forEach(([a, b, marca, estrela], k) => this.passo((pulado) => {
      const yy = y + 14 + k * passoL;
      const ta = texto(this, x + 16, yy, a, { cor: COR.tinta2, origem: [0, 0.5] });
      const tb = texto(this, x + w - 34, yy, b, { fonte: 'negrito', cor: COR.tinta, origem: [1, 0.5] });
      if (estrela) texto(this, x + w - 16, yy, '★', { fonte: 'negrito', cor: COR.dourado, origem: [0.5, 0.5] });
      if (marca !== null && est.vitoria) {
        const s = texto(this, x + w - 16, yy, marca ? '✔' : '×', { fonte: 'negrito', cor: marca ? COR.verde : COR.verm, origem: [0.5, 0.5] });
        if (!pulado) this.tweens.add({ targets: s, scale: { from: 2.5, to: 1 }, duration: 120 });
      }
      if (!pulado) { this.tweens.add({ targets: [ta, tb], x: '+=0', alpha: { from: 0, to: 1 }, duration: 120 }); som(this, 'ui:mover'); }
    }, 170));

    if (!est.vitoria) return;
    // carimbo do rank
    this.passo((pulado) => {
      const rk = r.det.rank;
      const cx = 430, cy = 140;
      const c = this.add.container(cx, cy).setDepth(10);
      c.add(this.add.image(0, 0, 'ui:selo_anel').setTint(rk === 'S' ? COR.laranjaEsc : COR.verm).setScale(1.3));
      c.add(texto(this, 2, 2, rk, { fonte: 'negrito', cor: rk === 'S' ? COR.laranjaEsc : COR.verm, escala: 7, origem: [0.5, 0.5] }));
      c.add(texto(this, 0, -66, 'RANK', { fonte: 'negrito', cor: COR.tinta, escala: 2, origem: [0.5, 0.5] }));
      c.setAngle(-12);
      if (pulado) return;
      c.setScale(movimentoReduzido() ? 1.05 : 3).setAlpha(0);
      this.tweens.add({
        targets: c, scale: 1, alpha: 1, duration: 170, ease: 'Cubic.easeIn',
        onComplete: () => {
          tremer(this, 180, rk === 'S' ? 0.012 : 0.007);
          som(this, 'ui:carimbo');
          this.respingos(cx, cy, rk === 'S' ? 26 : 14);
        },
      });
    }, 350);
    if (r.novoRank || r.novoTempo) {
      this.passo(() => {
        const t = texto(this, 430, 212, r.novoRank ? 'NOVO MELHOR RANK!' : 'NOVO RECORDE DE TEMPO!', { fonte: 'negrito', cor: COR.verm, origem: [0.5, 0.5] });
        if (!movimentoReduzido()) this.tweens.add({ targets: t, scale: { from: 1, to: 1.15 }, duration: 400, yoyo: true, repeat: -1 });
      }, 300);
    }
  }

  montarRecompensa(r) {
    const x = 26, y = 240;
    const ry = r.ryo;
    const multTxt = ry.mult.toLocaleString('pt-BR');
    const linhas = [[`Recompensa ${formatarRyo(ry.base)} × ${multTxt} (rank ${r.det.rank})`, ry.porRank]];
    if (ry.bonus) linhas.push(['Bônus de primeira vez', ry.bonus]);
    if (r.coletado) linhas.push(['Coletado na fase', r.coletado]);
    if (r.ryoDesafios) linhas.push(['Desafios cumpridos', r.ryoDesafios]);
    linhas.forEach(([a, v], k) => this.passo(() => {
      texto(this, x + 8, y + k * 14, a, { cor: COR.tinta2 });
      texto(this, x + 290, y + k * 14, `+${formatarRyo(v)}`, { fonte: 'negrito', cor: COR.laranjaEsc, origem: [1, 0] });
    }, 180));
    // total somando
    this.passo((pulado) => {
      const yy = y + linhas.length * 14 + 14;
      pincel(this, x - 10, yy, 330, 26, COR.tinta, { tam: 'g' });
      this.add.image(x + 12, yy, 'ui:moeda').setScale(2);
      const t = texto(this, x + 300, yy, '', { fonte: 'negrito', cor: COR.dourado, escala: 2, origem: [1, 0.5] });
      texto(this, x + 26, yy, 'TOTAL', { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] });
      const carteira = texto(this, x + 8, yy + 22, `Carteira: ${formatarRyo(r.ryoAntes)} Ryō`, { cor: COR.tinta2 });
      if (pulado) { t.setText(`+${formatarRyo(r.ganho)}`); carteira.setText(`Carteira: ${formatarRyo(r.ryoDepois)} Ryō`); return; }
      const o = { v: 0 };
      let ultimo = -1;
      this.tweens.add({
        targets: o, v: r.ganho, duration: Math.min(1400, 300 + r.ganho), ease: 'Cubic.easeOut',
        onUpdate: () => {
          const v = Math.round(o.v);
          t.setText(`+${formatarRyo(v)}`);
          carteira.setText(`Carteira: ${formatarRyo(r.ryoAntes + v)} Ryō`);
          if (Math.floor(v / 50) !== ultimo) { ultimo = Math.floor(v / 50); som(this, 'ui:moeda', { volume: 0.5 }); }
        },
      });
    }, 300);
    // desafios cumpridos e novidades da Loja (etiquetas entrando pela direita)
    const nomeDe = (id) => { try { return Dados.personagem(this, id).nomeCurto; } catch (e) { return id; } };
    const etiquetas = r.desafios.map((d) => {
      let extra = d.nome;
      if (d.recompensa?.personagem) extra = `${nomeDe(d.recompensa.personagem)} liberado!`;
      else if (d.recompensa?.transformacao) extra = d.recompensa.texto || 'Transformação liberada!';
      else if (d.recompensa?.ryo) extra = `${d.nome}  +${formatarRyo(d.recompensa.ryo)} Ryō`;
      return { titulo: 'DESAFIO CUMPRIDO!', extra };
    });
    const novos = r.primeira ? novosNaLoja(this, this.faseId) : [];
    if (novos.length) {
      etiquetas.unshift({ titulo: 'NOVO NA LOJA!', extra: novos.length > 2 ? `${novos.length} ninjas novos à venda` : novos.map((p) => nomeDe(p.id)).join(' e ') });
    }
    etiquetas.forEach(({ titulo, extra }, k) => this.passo((pulado) => {
      const yy = 228 + k * 30;
      const c = this.add.container(0, 0).setDepth(20);
      c.add(pincel(this, 342, yy + 13, 236, 30, COR.tinta, { tam: 'g', origem: [0, 0.5] }));
      c.add(pincel(this, 346, yy + 26, 120, 4, COR.verm, { tam: 'barra', origem: [0, 0.5] }));
      c.add(texto(this, 362, yy + 7, titulo, { fonte: 'negrito', cor: COR.laranja, origem: [0, 0.5] }));
      c.add(texto(this, 362, yy + 19, extra, { cor: COR.creme, origem: [0, 0.5] }));
      if (!pulado) {
        if (movimentoReduzido()) { c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 160 }); }
        else { c.x = 320; this.tweens.add({ targets: c, x: 0, duration: 220, ease: 'Back.easeOut' }); }
        som(this, 'ui:carimbo');
      }
    }, 450));
  }

  montarMenu(vitoria) {
    const ids = Dados.fasesIds(this);
    const prox = ids[ids.indexOf(this.faseId) + 1];
    const itens = [];
    if (Sala.atual) {   // multiplayer: todos voltam à sala, onde o anfitrião escolhe a próxima
      this.ctrl.empilhar({});
      const paraSala = () => irPara(this, 'Sala');
      menuHorizontal(this, this.ctrl, [{ texto: 'VOLTAR À SALA', valor: 'sala' }], { aoEscolher: paraSala, aoVoltar: paraSala });
      return;
    }
    if (vitoria && prox && Save.faseConcluida(this.faseId)) itens.push({ texto: 'PRÓXIMA MISSÃO', valor: 'prox' });
    itens.push({ texto: vitoria ? 'REPETIR' : 'TENTAR DE NOVO', valor: 'rep' });
    itens.push({ texto: 'MISSÕES', valor: 'menu' });
    this.ctrl.empilhar({});
    menuHorizontal(this, this.ctrl, itens, {
      aoEscolher: (it) => {
        if (it.valor === 'prox') irPara(this, 'StageSelect', { personagem: this.personagem, faseId: prox });
        if (it.valor === 'rep') irPara(this, 'Stage', { faseId: this.faseId, personagens: this.personagens });
        if (it.valor === 'menu') irPara(this, 'StageSelect', { personagem: this.personagem, faseId: this.faseId });
      },
      aoVoltar: () => irPara(this, 'StageSelect', { personagem: this.personagem, faseId: this.faseId }),
    });
  }

  respingos(x, y, n) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 70;
      const r = this.add.rectangle(x, y, 2 + (k % 3), 2 + (k % 2), COR.verm).setDepth(9);
      this.tweens.add({ targets: r, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, duration: 220, ease: 'Cubic.easeOut' });
    }
  }
}
