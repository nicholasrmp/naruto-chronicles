// FRENTE INTERFACE — Missões: cartões de papel com miniatura e selo do melhor rank, rolando na horizontal.
// Uma fase abre quando a fase de "requisito" foi concluída. Miniatura: <id>:miniatura (Frente 2) ou desenho provisório com as cores da fase.
import { personagensDaPartida, lerJogadores } from './jogadores.js';
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import {
  COR, fundo, texto, faixaTitulo, mostradorRyo, rodape, retrato, pincel, paralelogramo, selo, som, formatarRyo, formatarTempo, hexNum, tremer, movimentoReduzido, papel,
} from './ui.js';
import { criarControle, entrada, irPara } from './controle.js';

const LARG = 112, ALT = 150, PASSO = 124, X0 = 34, Y0 = 52;

export class StageSelectScene extends Phaser.Scene {
  constructor() { super('StageSelect'); }

  init(data) { this.personagem = data?.personagem || 'naruto'; this.foco = data?.faseId; }

  create() {
    fundo(this);
    faixaTitulo(this, 'MISSÕES');
    mostradorRyo(this);
    // ninja escolhido (canto)
    const def = Dados.personagem(this, this.personagem);
    const g0 = this.add.graphics();
    paralelogramo(g0, 300, 8, 150, 26, 8, COR.creme, 1, COR.tinta, 2);
    retrato(this, this.personagem, 322, 33, 26);
    texto(this, 342, 21, def.nomeCurto.toUpperCase(), { fonte: 'negrito', cor: COR.tinta, origem: [0, 0.5] });
    const coop = lerJogadores(this);
    if (coop) texto(this, 444, 21, `+${coop.length - 1}`, { fonte: 'negrito', cor: COR.verm, origem: [1, 0.5] });

    this.fases = Dados.fasesIds(this).map((id) => Dados.fase(this, id)).filter(Boolean);
    this.trilho = this.add.container(0, 0);
    this.cartoes = this.fases.map((f, k) => this.criarCartao(f, k));
    const abertos = this.cartoes.filter((c) => c.aberta);
    const ultimoAberto = abertos.length ? this.cartoes.indexOf(abertos[abertos.length - 1]) : 0;
    const focoIdx = this.cartoes.findIndex((c) => c.f.id === this.foco);
    this.i = focoIdx >= 0 ? focoIdx : ultimoAberto;

    this.detalhe = this.add.container(0, 0);
    this.setas = [
      texto(this, 10, Y0 + ALT / 2, '◀', { fonte: 'negrito', cor: COR.verm, escala: 2, origem: [0, 0.5] }),
      texto(this, LARGURA - 10, Y0 + ALT / 2, '▶', { fonte: 'negrito', cor: COR.verm, escala: 2, origem: [1, 0.5] }),
    ];
    if (!movimentoReduzido()) this.setas.forEach((s, k) => this.tweens.add({ targets: s, x: s.x + (k ? 3 : -3), duration: 400, yoyo: true, repeat: -1 }));

    this.ctrl = criarControle(this);
    this.ctrl.empilhar({
      esquerda: () => this.mover(-1), direita: () => this.mover(1), cima: () => this.mover(-1), baixo: () => this.mover(1),
      confirmar: () => this.jogar(),
      voltar: () => { som(this, 'ui:voltar'); irPara(this, 'CharacterSelect', { personagem: this.personagem }); },
    });
    rodape(this, [['mover', 'missão'], ['confirmar', 'jogar'], ['voltar', 'trocar ninja']]);
    this.pintar(false);
    entrada(this);
  }

  // Miniatura do cartão: 1) <id>:miniatura (se a Frente 2 declarar uma); 2) montada das camadas da fase;
  // 3) desenho provisório com as cores da fase.
  miniatura(f) {
    if (this.textures.exists(`${f.id}:miniatura`)) return `${f.id}:miniatura`;
    return this.miniaturaDasCamadas(f) || this.miniaturaProvisoria(f);
  }

  // Recorte da tela de jogo (376×224 a partir de y=124: árvores + chão) reduzido para 94×56 com suavização,
  // na ordem das camadas; a camada "frente" fica de fora para não tapar a cena.
  miniaturaDasCamadas(f) {
    const camadas = (f.camadas || []).map((c, i) => ({ c, chave: `${f.id}:camada${i}` }))
      .filter(({ c, chave }) => !c.frente && this.textures.exists(chave));
    if (!camadas.length) return null;
    const chave = `ui:mini2:${f.id}`;
    if (this.textures.exists(chave)) return chave;
    const W = LARG - 18, H = 56, X0 = 0, Y0 = 124, ESC = W / 376;
    const t = this.textures.createCanvas(chave, W, H);
    const ctx = t.getContext();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const [c1, c2] = (f.ceu || ['#335', '#88a']);
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, c1); grad.addColorStop(1, c2);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    for (const { c, chave: k } of camadas) {
      const img = this.textures.get(k).getSourceImage();
      ctx.save();
      ctx.scale(ESC, ESC);
      ctx.translate(-X0, -Y0);
      // camadas repetem na horizontal no jogo (tileSprite): repete aqui se a imagem for estreita
      for (let x = 0; x < X0 + 376; x += img.width) ctx.drawImage(img, x, c.y || 0);
      ctx.restore();
    }
    t.refresh();
    return chave;
  }

  miniaturaProvisoria(f) {
    const chave = `ui:mini:${f.id}`;
    if (this.textures.exists(chave)) return chave;
    const W = 92, H = 56;
    const t = this.textures.createCanvas(chave, W, H);
    const c = t.getContext();
    const [c1, c2] = (f.ceu || ['#335', '#88a']).map((h) => Phaser.Display.Color.HexStringToColor(h));
    for (let y = 0; y < H; y++) {
      const k = y / H;
      c.fillStyle = `rgb(${c1.r + (c2.r - c1.r) * k | 0},${c1.g + (c2.g - c1.g) * k | 0},${c1.b + (c2.b - c1.b) * k | 0})`;
      c.fillRect(0, y, W, 1);
    }
    const rnd = new Phaser.Math.RandomDataGenerator([f.id]);
    c.fillStyle = f.corLonge || '#223';
    for (let x = 0; x < W; x += 8) { const h = rnd.between(12, 26); c.fillRect(x, 40 - h, 7, h); c.fillRect(x + 2, 40 - h - 4, 3, 4); }
    c.fillStyle = f.corPerto || '#112';
    for (let x = 0; x < W; x += 13) { const h = rnd.between(6, 14); c.fillRect(x, 42 - h, 10, h); }
    c.fillStyle = f.corChao || '#2a3a20'; c.fillRect(0, 40, W, 16);
    c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 42; y < H; y += 4) c.fillRect(0, y, W, 1);
    t.refresh();
    return chave;
  }

  criarCartao(f, k) {
    const req = f.requisito?.fase;
    const aberta = !req || Save.faseConcluida(req);
    const rec = Save.dados.fases[f.id];
    const x = X0 + k * PASSO, y = Y0 + (k % 2) * 6;
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    paralelogramo(g, 3, 4, LARG, ALT, 10, 0x6a5232, 0.4);
    paralelogramo(g, 0, 0, LARG, ALT, 10, aberta ? COR.creme : 0xb4a078, 1, COR.tinta, 2);
    c.add(g);
    const mini = this.add.image(14, 26, this.miniatura(f)).setOrigin(0, 0);
    mini.setDisplaySize(LARG - 18, 56);
    if (!aberta) mini.setTint(0x3a3030);
    const borda = this.add.graphics();
    borda.lineStyle(2, COR.tinta); borda.strokeRect(14, 26, LARG - 18, 56);
    c.add([mini, borda]);
    c.add(pincel(this, -6, 15, 86, 18, COR.tinta, { tam: 'p' }));
    c.add(texto(this, 6, 15, `MISSÃO ${k + 1}`, { cor: COR.laranja, origem: [0, 0.5] }));
    c.add(texto(this, 10, 88, aberta ? f.nome : '???', { fonte: 'negrito', cor: aberta ? COR.tinta : COR.tinta2, largMax: LARG - 8 }));
    if (aberta) {
      if (rec?.melhorRank) {
        const corR = rec.melhorRank === 'S' ? COR.laranjaEsc : COR.verm;
        c.add(this.add.image(LARG - 10, ALT - 22, 'ui:selo_g').setTint(corR).setScale(0.5).setAngle(-12));
        c.add(texto(this, LARG - 9, ALT - 21, rec.melhorRank, { fonte: 'negrito', cor: COR.creme, escala: 2, origem: [0.5, 0.5] }));
        c.add(texto(this, 10, ALT - 16, 'MELHOR', { cor: COR.tinta2, origem: [0, 0.5] }));
      } else {
        c.add(texto(this, 10, ALT - 16, 'NOVA!', { fonte: 'negrito', cor: COR.verm }));
      }
    } else {
      c.add(texto(this, LARG / 2 + 4, 54, '?', { fonte: 'negrito', cor: COR.creme, escala: 3, origem: [0.5, 0.5] }));
    }
    const moldura = this.add.graphics();
    c.add(moldura);
    this.trilho.add(c);
    return { f, aberta, rec, c, moldura, x, y };
  }

  mover(d) {
    const novo = Phaser.Math.Clamp(this.i + d, 0, this.cartoes.length - 1);
    if (novo === this.i) return;
    this.i = novo;
    som(this, 'ui:mover');
    this.pintar(true);
  }

  pintar(animar) {
    this.cartoes.forEach((c, k) => {
      c.moldura.clear();
      const sel = k === this.i;
      if (sel) paralelogramo(c.moldura, -4, -4, LARG + 8, ALT + 8, 11, null, 1, COR.verm, 3);
      const alvoY = c.y - (sel ? 8 : 0);
      if (animar) this.tweens.add({ targets: c.c, y: alvoY, duration: 120 }); else c.c.y = alvoY;
    });
    // rolagem: mantém o cartão selecionado na tela
    const xSel = X0 + this.i * PASSO;
    const alvo = Phaser.Math.Clamp(LARGURA / 2 - LARG / 2 - xSel, Math.min(0, LARGURA - 24 - (X0 + this.cartoes.length * PASSO)), 0);
    if (animar) this.tweens.add({ targets: this.trilho, x: alvo, duration: 180, ease: 'Cubic.easeOut' }); else this.trilho.x = alvo;
    this.setas[0].setVisible(alvo < 0);
    this.setas[1].setVisible(alvo > LARGURA - 24 - (X0 + this.cartoes.length * PASSO) + 1);
    this.pintarDetalhe();
  }

  pintarDetalhe() {
    this.detalhe.removeAll(true);
    const c = this.cartoes[this.i];
    const f = c.f;
    const x = 30, y = 226, w = 580, h = 98;
    const g = this.add.graphics();
    papel(g, x, y, w, h, 8);
    this.detalhe.add(g);
    if (!c.aberta) {
      const req = Dados.fase(this, f.requisito.fase);
      this.detalhe.add(texto(this, x + 20, y + 18, 'MISSÃO BLOQUEADA', { fonte: 'negrito', cor: COR.verm, escala: 2, origem: [0, 0.5] }));
      this.detalhe.add(texto(this, x + 20, y + 44, `Conclua "${req?.nome || f.requisito.fase}" para abrir.`, { cor: COR.tinta }));
      return;
    }
    this.detalhe.add(texto(this, x + 18, y + 16, f.nome.toUpperCase(), { fonte: 'negrito', cor: COR.tinta, escala: 2, origem: [0, 0.5] }));
    if (f.subtitulo) this.detalhe.add(texto(this, x + 18, y + 36, f.subtitulo, { cor: COR.tinta2, largMax: 330 }));
    // chefe
    const ondaChefe = (f.ondas || []).find((o) => o.chefe);
    if (ondaChefe) {
      let nome = ondaChefe.inimigos?.[0]?.id;
      try { nome = Dados.personagem(this, nome).nome; } catch (e) { /* id cru */ }
      this.detalhe.add(texto(this, x + 18, y + 62, 'CHEFE:', { fonte: 'negrito', cor: COR.verm }));
      this.detalhe.add(texto(this, x + 74, y + 63, nome, { cor: COR.tinta }));
    }
    this.detalhe.add(texto(this, x + 18, y + 78, `Ondas: ${(f.ondas || []).length}`, { cor: COR.tinta2 }));
    // coluna direita: recompensa e recordes
    const xr = x + 380;
    const r = f.recompensa || {};
    const linhas = [
      ['Recompensa', `${formatarRyo(r.ryo ?? 0)} Ryō`],
      ['1ª vez', c.rec?.concluida ? 'já recebido' : `+${formatarRyo(r.bonusPrimeiraVez ?? 0)} Ryō`],
      ['Tempo par', formatarTempo(f.tempoPar || 180)],
      ['Seu tempo', c.rec?.melhorTempo ? formatarTempo(c.rec.melhorTempo) : '—'],
      ['Melhor rank', c.rec?.melhorRank || '—'],
    ];
    linhas.forEach(([a, b], k) => {
      this.detalhe.add(texto(this, xr, y + 6 + k * 15, a, { cor: COR.tinta2 }));
      this.detalhe.add(texto(this, xr + 180, y + 6 + k * 15, b, { fonte: 'negrito', cor: k === 0 ? COR.laranjaEsc : COR.tinta, origem: [1, 0] }));
    });
    this.detalhe.add(texto(this, xr, y + h - 4, 'Rank S dobra a recompensa!', { cor: COR.verm, origem: [0, 1] }));
  }

  jogar() {
    const c = this.cartoes[this.i];
    if (!c.aberta) { som(this, 'ui:erro'); tremer(this, 80, 0.004); return; }
    som(this, 'ui:carimbo');
    irPara(this, 'Stage', { faseId: c.f.id, personagens: personagensDaPartida(this, this.personagem) });
  }
}
