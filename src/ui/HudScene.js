// FRENTE INTERFACE — HUD da luta (direção "Pergaminho e Tinta"). Só escuta o EventBus; nunca lê o combate direto.
// Placa de pergaminho por jogador (retrato no disco laranja, vida com "dano fantasma", chakra com marcas de 30),
// selo da onda, combo carimbado, "VAI ▶" em pincelada, barra de chefe em pergaminho, falas e cartão de abertura da missão.
import { lerJogadores, COR_JOGADOR } from './jogadores.js';
import { LARGURA, ALTURA } from '../core/constantes.js';
import { bus, EV } from '../core/EventBus.js';
import { Dados } from '../core/Dados.js';
import { COR, texto, pincel, paralelogramo, retrato, som, movimentoReduzido, pararMusica } from './ui.js';
import { Save } from '../meta/Save.js';
import { criarControle, entrada, irPara } from './controle.js';
import { foraDaLuta } from '../core/Sincronia.js';

const MARCA_CHAKRA = 30; // custo aproximado de um jutsu (GDD §2)

// Eventos da Frente 4 (docs/SPEC_comandos_formas.md D8). Texto como reserva enquanto a constante não existe no EventBus.
const EV_FORMA = EV.FORMA ?? 'lutador:forma';       // { indice, id, nome, tempo, tempoMax, tipo: 'forma'|'amplificacao'|'secreto' }  tempo 0 apaga
const EV_CONTRA = EV.CONTRA ?? 'lutador:contra';    // { indice, equipe, lutador, atacante }  contra-ataque (Sharingan / Predição)
const EV_FUGIU = EV.CHEFE_FUGIU ?? 'fase:chefeFugiu';   // { id }  chefe fugiu sem morrer: a barra esvazia e leva o carimbo FUGIU!
const EV_STATUS = EV.STATUS ?? 'lutador:status';    // { indice, equipe, id, status: [{ tipo, tempo, tempoMax, stacks? }] }  lista completa

// Cada status: letra (nunca só cor), cor do fundo e se a letra é clara. Os 10 tipos do design + desorientação e distração.
const STATUS_INFO = {
  veneno: ['V', 0x8ac43a, false], paralisia: ['P', 0xffd23a, false], lentidao: ['L', 0x3a62c4, true], congelamento: ['G', 0x8adcf0, false],
  sono: ['Z', 0xb8b0d0, false], molhado: ['M', 0x24489a, true], queimadura: ['Q', 0xff7a1a, false], bloqueio_chakra: ['B', 0x6a2fa0, true],
  desorientacao: ['D', 0xe46aa8, false], distracao: ['!', 0xffb25a, false], amarrado: ['A', 0x9aa6b4, false],
};
// Faixa de forma/amplificação/secreto ativos: cor do fundo e do texto
const FAIXA_MODO = { forma: [COR.laranja, COR.tinta], amplificacao: [COR.azul, COR.creme], secreto: [COR.verm, COR.creme] };
const Y_EXTRAS = 72;   // abaixo da placa e da linha de dicas (y+64)

const ALT_BARRA_CHEFE = 36;   // altura de cada barra de chefe empilhada (30 + 6 de folga)

// Co-op: onde ficam o selo da onda e as barras de chefe, abaixo dos painéis enxutos.
const COOP_Y_SELO = 66;
const COOP_Y_CHEFE = 66;

const c_inclina = (h) => (h >= 12 ? 5 : 3);   // inclinação das barras conforme a altura

export class HudScene extends Phaser.Scene {
  constructor() { super('Hud'); }

  init(data) { this.faseId = data?.faseId; }

  create() {
    // Margem segura (Opções → Margem da tela): empurra cada peça para dentro a partir do seu canto,
    // em pixels inteiros (zoom fracionário estragaria a fonte pixel).
    const margem = Save.opcoes?.margemTela || 0;
    this.mx = Math.round(LARGURA * margem);
    this.my = Math.round(ALTURA * margem);
    this.calmo = movimentoReduzido();
    pararMusica(); // a luta tem a música da fase (Frente 2)
    this.paineis = {};
    // Online (cada um na sua tela): o registry 'jogadorLocal' diz qual slot é o desta tela e a HUD mostra só o dele,
    // no layout grande. Sem a chave (tela compartilhada), o co-op usa os painéis enxutos.
    const todos = lerJogadores(this);
    const local = this.registry.get('jogadorLocal');
    this.local = todos && Number.isInteger(local) ? local : null;
    this.coop = this.local === null ? todos : null;   // null = layout grande
    const meu = (e) => this.local === null || e.indice === undefined || e.indice === null || e.indice === this.local;
    this.relogio = 0;     // ms de luta (não conta com a luta pausada): base dos tempos de forma e status
    this.modos = {};      // por jogador: { forma|amplificacao|secreto: { nome, fim, max } }
    this.estados = {};    // por jogador: [{ tipo, fim, max, stacks }]
    this.chefes = [];      // uma barra por chefe (ou por grupo/dupla); ver criarBarraChefe
    this.avisoRede = null; this.saindoDaRede = false;   // partida em rede (ver avisarRede)
    this.encerrado = false;
    this.nomeFase = null;
    try { this.nomeFase = Dados.fase(this, this.faseId)?.nome; } catch (e) { /* sem fase */ }

    // selo da onda (topo, centro)
    this.seloOnda = this.add.container(Math.max(LARGURA / 2 - 20, 4 + this.mx + 216 + 40), 31 + this.my).setVisible(false);   // nunca encosta na placa
    if (this.coop) this.seloOnda.setPosition(LARGURA / 2, COOP_Y_SELO + this.my);   // o topo é dos painéis
    this.seloOnda.add(this.add.image(0, 0, 'ui:selo_g').setTint(COR.verm).setScale(0.72));
    this.txtOndaRot = texto(this, 0, -12, 'ONDA', { cor: COR.creme, origem: [0.5, 0.5] });
    this.txtOnda = texto(this, 0, 7, '', { fonte: 'negrito', cor: COR.creme, escala: 2, origem: [0.5, 0.5] });
    this.seloOnda.add([this.txtOndaRot, this.txtOnda]);

    // combo
    this.combo = this.add.container(16 + this.mx, 146 + this.my).setAlpha(0);
    this.txtCombo = texto(this, 0, 0, '', { fonte: 'negrito', cor: COR.laranja, escala: 3, origem: [0, 0.5] });
    this.txtGolpes = texto(this, 0, 6, 'GOLPES!', { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] });
    this.combo.add([this.txtCombo, this.txtGolpes]);

    // VAI ▶
    this.vai = this.add.container(LARGURA - this.mx, 150).setVisible(false);
    this.vai.add(pincel(this, 12, 0, 150, 30, COR.tinta, { tam: 'g', origem: [1, 0.5], inverter: true }));
    this.vai.add(texto(this, -16, 0, 'VAI ▶', { fonte: 'negrito', cor: COR.laranja, escala: 2, origem: [1, 0.5] }));
    if (!this.calmo) this.tweens.add({ targets: this.vai, x: LARGURA - this.mx - 8, duration: 280, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // faixa de fala/dica
    this.fala = this.add.container(0, 0).setAlpha(0).setDepth(5);

    const h = {
      [EV.JOGADOR_ENTROU]: (e) => { if (meu(e)) this.criarPainel(e); },
      [EV.VIDA]: (e) => {
        if (e.equipe === 'jogador') this.mudarVida(this.paineis[e.indice], e.vida / e.vidaMax);
        else if (e.chefe) this.vidaChefe(e);
      },
      [EV.CHAKRA]: (e) => { const p = this.paineis[e.indice]; if (p) { p.chakraMax = e.chakraMax; this.tweens.add({ targets: p, chakra: e.chakra / e.chakraMax, duration: 120 }); } },
      [EV.COMBO]: (e) => { if (meu(e)) this.mostrarCombo(e.golpes); },
      [EV.KO]: (e) => { if (e.chefe) this.koChefe(e); },
      [EV.CHEFE]: (e) => this.criarBarraChefe(e),
      [EV_FUGIU]: (e) => this.koChefe(e, true),
      [EV_FORMA]: (e) => this.mudarModo(e),
      [EV_STATUS]: (e) => this.mudarStatus(e),
      [EV_CONTRA]: (e) => { if (e.equipe === 'jogador') this.mostrarDica({ indice: e.indice, texto: 'CONTRA!', segundos: 0.9 }); },
      [EV.ONDA]: (e) => this.mudarOnda(e),
      [EV.AVANCE]: () => { if (!this.encerrado) { this.vai.setVisible(true); som(this, 'ui:vai'); } },
      [EV.DICA]: (e) => { if (meu(e)) this.mostrarDica(e); },
      [EV.FIM]: (e) => this.fim(e.vitoria),
    };
    // online: o que esta tela faz ao ouvir a luta não pode gastar o sorteio dela (src/core/Sincronia.js)
    for (const ev of Object.keys(h)) h[ev] = foraDaLuta(h[ev]);
    Object.entries(h).forEach(([ev, fn]) => bus.on(ev, fn));
    this.events.once('shutdown', () => Object.entries(h).forEach(([ev, fn]) => bus.off(ev, fn)));

    // START do controle pausa a luta (o ESC do teclado é tratado pelo StageScene)
    const ctrl = criarControle(this);
    ctrl.empilhar({
      pausa: (origem) => {
        if (this.encerrado || !this.scene.isActive('Stage') || this.scene.isActive('Pause')) return;
        const dono = this.coop?.findIndex((j) => origem?.pad !== undefined && j.pad === origem.pad) ?? -1;
        this.scene.pause('Stage');
        this.scene.launch('Pause', { indice: this.local ?? Math.max(0, dono) });
      },
    });
    entrada(this);
  }

  // partida em rede: avisa quando a luta está esperando alguém (ou não pode continuar)
  avisarRede() {
    const sit = this.registry.get('partida')?.situacao() || null;
    const msg = sit?.texto || '';
    if (msg !== (this.avisoRede?.msg || '')) {
      this.avisoRede?.caixa.destroy();
      this.avisoRede = null;
      if (msg) {
        const t = texto(this, 0, 0, msg, { fonte: 'negrito', cor: COR.creme, escala: 2, origem: [0.5, 0.5] });
        const faixa = this.add.rectangle(0, 0, Math.min(LARGURA - 16, t.width + 36), 30, COR.tinta, 0.88);
        this.avisoRede = { msg, caixa: this.add.container(LARGURA / 2, 118, [faixa, t]).setDepth(50) };
      }
    }
    if (sit?.sair && !this.saindoDaRede) {
      this.saindoDaRede = true;
      this.time.delayedCall(2200, () => irPara(this, 'Multiplayer', {}, { parar: ['Pause', 'Stage', 'Hud'] }));
    }
  }

  update(_t, dt) {
    this.avisarRede();
    if (this.scene.isActive('Stage')) this.relogio += dt || 0;
    for (const [i, p] of Object.entries(this.paineis)) { this.desenharBarras(p); this.desenharExtras(+i, p); }
    for (const b of this.chefes) this.desenharChefe(b);
  }

  // ---------- painel do co-op (enxuto) ----------
  // Com 2 a 4 jogadores a tela é de todos: só rosto, vida e chakra. Sem nome e sem faixas com texto;
  // forma/secreto viram um risco de tempo sob o chakra (desenharExtras) e os status, ícones pequenos embaixo.
  criarPainelCoop(e) {
    const passo = Math.min(158, Math.floor((LARGURA - 8 - this.mx * 2) / this.coop.length));
    const x = 4 + this.mx + e.indice * passo, y = 4 + this.my;
    const J = { x: x + 3, y: y + 2, w: 22, h: 22, i: 4 };
    const bx = x + 34, W = Math.min(90, passo - 46);
    const placa = this.add.graphics();
    paralelogramo(placa, x + 18, y + 2, W + 22, 21, 5, COR.tinta, 0.7);
    const moldura = this.add.graphics();
    paralelogramo(moldura, J.x - 2, J.y - 2, J.w + 4, J.h + 4, J.i, COR.tinta);
    paralelogramo(moldura, J.x, J.y, J.w, J.h, J.i, COR_JOGADOR[e.indice]);
    paralelogramo(moldura, J.x + 2, J.y + 2, J.w - 4, J.h - 4, J.i, 0xf0902a);
    const TAM = 36;
    const r = retrato(this, e.id, J.x + J.w / 2 + J.i / 2, J.y + Math.round(J.h * 0.46 + TAM * 0.61), TAM);
    const mascara = this.make.graphics({ add: false });
    paralelogramo(mascara, J.x + 2, J.y + 2, J.w - 4, J.h - 4, J.i, 0xffffff);
    r.setMask(mascara.createGeometryMask());
    const flash = this.add.graphics().setAlpha(0);
    paralelogramo(flash, J.x + 2, J.y + 2, J.w - 4, J.h - 4, J.i, 0xffffff);
    const perigo = this.add.graphics().setAlpha(0);
    paralelogramo(perigo, J.x, J.y, J.w, J.h, J.i, COR.verm);
    const tag = this.add.graphics();
    paralelogramo(tag, J.x - 4, J.y + J.h - 5, 17, 10, 2, COR_JOGADOR[e.indice], 1, COR.tinta, 1);
    const txtJ = texto(this, J.x + 5, J.y + J.h, `${e.indice + 1}P`, { cor: COR.creme, origem: [0.5, 0.5] });
    const barras = this.add.graphics();
    const extras = { g: this.add.graphics(), txt: [] };
    const aviso = texto(this, bx, y + 40, '', { fonte: 'borda', cor: 0x8ac4ff, origem: [0, 0.5] }).setAlpha(0);
    this.guardarPainel(e, {
      x, y, bx, g: barras, extras, r, flash, perigo, aviso, max: null,
      largVida: W, largChakra: W - 12, barY: 5, barH: 7, chDy: 11, chH: 4, yExtras: 31, iconeX: bx - 2,
    }, [placa, moldura, r, flash, perigo, tag, txtJ, barras]);
  }

  // completa o painel com os valores de vida/chakra, registra e faz a entrada
  guardarPainel(e, p, pecas) {
    const chakraMax = e.chakraMax || 100;
    Object.assign(p, {
      vida: e.vida / e.vidaMax, fantasma: e.vida / e.vidaMax, chakra: (e.chakra ?? 0) / chakraMax, chakraMax,
      gomos: Phaser.Math.Clamp(Math.round(chakraMax / MARCA_CHAKRA), 3, 6),
    });
    this.paineis[e.indice] = p;
    if (!this.calmo) {
      pecas.forEach((o) => { o.y -= 60; this.tweens.add({ targets: o, y: o.y + 60, duration: 260, ease: 'Back.easeOut' }); });
    }
  }

  // ---------- painel do jogador ----------
  // Placa de pincelada de tinta (não caixa) + janela de retrato INCLINADA com linhas retas (sem carimbos escalados,
  // que deixavam a borda serrilhada): moldura preta, faixa laranja, fundo em dois tons, rosto recortado no mesmo formato.
  // Ao lado: nome, etiqueta "1P", vida grossa com marcas de 10% e "dano fantasma", chakra em gomos (≈ um jutsu cada).
  criarPainel(e) {
    if (this.paineis[e.indice]) return;
    if (this.coop) { this.criarPainelCoop(e); return; }
    const x = 4 + this.mx + (this.local === null ? e.indice : 0) * 220, y = 4 + this.my;
    const J = { x: x + 4, y: y + 4, w: 50, h: 48, i: 10 };   // janela do retrato
    const cxJ = J.x + J.w / 2 + J.i / 2;
    const placa = pincel(this, x + 20, y + 28, 214, 48, COR.tinta, { tam: 'g', origem: [0, 0.5] }).setAlpha(0.92);
    const moldura = this.add.graphics();
    paralelogramo(moldura, J.x + 3, J.y + 3, J.w, J.h, J.i, 0x000000, 0.35);                   // sombra
    paralelogramo(moldura, J.x - 2, J.y - 2, J.w + 4, J.h + 4, J.i, COR.tinta);               // contorno
    paralelogramo(moldura, J.x, J.y, J.w, J.h, J.i, COR.laranja);                              // faixa laranja
    paralelogramo(moldura, J.x + 3, J.y + 3, J.w - 6, J.h - 6, J.i, 0xd6600a);                 // fundo (baixo)
    paralelogramo(moldura, J.x + 3 + J.i * 0.5, J.y + 3, J.w - 6, (J.h - 6) / 2, J.i / 2, 0xf0902a); // fundo (cima)
    // rosto: retrato maior que a janela, recortado pelo mesmo paralelogramo
    const TAM = 72;
    const r = retrato(this, e.id, cxJ, J.y + Math.round(J.h * 0.46 + TAM * 0.61), TAM);
    const mascara = this.make.graphics({ add: false });
    paralelogramo(mascara, J.x + 3, J.y + 3, J.w - 6, J.h - 6, J.i, 0xffffff);
    r.setMask(mascara.createGeometryMask());
    // camadas de efeito por cima do rosto: brilho de dano (branco) e alerta de vida baixa (vermelho)
    const flash = this.add.graphics().setAlpha(0);
    paralelogramo(flash, J.x + 3, J.y + 3, J.w - 6, J.h - 6, J.i, 0xffffff);
    const perigo = this.add.graphics().setAlpha(0);
    paralelogramo(perigo, J.x, J.y, J.w, J.h, J.i, COR.verm);
    paralelogramo(perigo, J.x + 3, J.y + 3, J.w - 6, J.h - 6, J.i, COR.verm, 0.35);
    // etiqueta "1P" reta no canto de baixo
    const tag = this.add.graphics();
    paralelogramo(tag, J.x - 5, J.y + J.h - 7, 21, 11, 3, this.local === null ? COR.verm : COR_JOGADOR[e.indice], 1, COR.tinta, 1);
    const txtJ = texto(this, J.x + 7, J.y + J.h - 1, `${e.indice + 1}P`, { cor: COR.creme, origem: [0.5, 0.5] });
    const bx = x + 70;
    const nome = texto(this, bx + 2, y + 11, (e.nomeCurto || e.nome || e.id).toUpperCase(), { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] });
    const barras = this.add.graphics();
    const extras = { g: this.add.graphics(), txt: [] };
    const aviso = texto(this, bx, y + 64, '', { fonte: 'borda', cor: 0x8ac4ff, origem: [0, 0.5] }).setAlpha(0);
    const max = texto(this, bx + 124, y + 39, 'MAX', { fonte: 'negrito', cor: 0x9fd8ff, origem: [0, 0.5] }).setVisible(false);
    this.guardarPainel(e, {
      x, y, bx, g: barras, extras, r, flash, perigo, aviso, max,
      largVida: 140, largChakra: 118, barY: 19, barH: 12, chDy: 17, chH: 7, yExtras: Y_EXTRAS, iconeX: x + 4,
    }, [placa, moldura, r, flash, perigo, tag, txtJ, nome, barras]);
  }

  // ---------- forma / amplificação / secreto e status (Frente 4) ----------
  mudarModo(e) {
    const m = this.modos[e.indice] || (this.modos[e.indice] = {});
    if (!(e.tempo > 0)) { delete m[e.tipo]; return; }                      // tempo 0 apaga aquele tipo
    const semFim = !(e.tempoMax > 0);                                      // tempoMax 0 (com tempo > 0) = dura até o fim da fase
    m[e.tipo] = { nome: e.nome || e.id || '', fim: this.relogio + e.tempo * 1000, max: semFim ? 0 : e.tempoMax * 1000, semFim };
  }

  mudarStatus(e) {
    if (e.equipe && e.equipe !== 'jogador') return;     // só os jogadores têm ícones (inimigos: futuro)
    this.estados[e.indice] = (e.status || []).map((s) => ({ tipo: s.tipo, fim: this.relogio + (s.tempo || 0) * 1000, max: (s.tempoMax || s.tempo || 1) * 1000, stacks: s.stacks || 0 }));
  }

  // Abaixo da placa do jogador: linha de ícones de status e, embaixo dela, as faixas das formas ativas (uma por tipo, em coluna).
  desenharExtras(i, p) {
    const g = p.extras.g, pool = p.extras.txt;
    g.clear();
    let nt = 0;
    const t = (x, y, str, cor, centro = false) => {
      let o = pool[nt];
      if (!o) { o = texto(this, 0, 0, '', { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5] }); pool[nt] = o; }
      nt++;
      // texto escuro usa a fonte sem contorno (o contorno preto engoliria a letra); claro usa a negrito
      o.setFont(cor === COR.tinta ? 'pixel_forte' : 'pixel_negrito').setText(str).setTint(cor).setVisible(true);
      o.setPosition(Math.round(centro ? x - o.width / 2 : x), Math.round(y));
      return o;
    };
    const agora = this.relogio;
    let y0 = p.y + p.yExtras + 19;                                       // abaixo da linha de ícones de status
    // co-op: sem texto, só um risco da cor do modo (laranja forma, azul amplificação, vermelho secreto) sob o chakra
    if (this.coop) {
      Object.entries(this.modos[i] || {}).forEach(([tipo, m], n) => {
        const [cor] = FAIXA_MODO[tipo] || FAIXA_MODO.forma;
        const yr = p.y + 24 + n * 3, larg = p.largChakra;
        g.fillStyle(COR.tinta, 1); g.fillRect(p.bx - 3, yr - 1, larg + 2, 4);
        g.fillStyle(cor, 1); g.fillRect(p.bx - 2, yr, larg * (m.semFim ? 1 : Math.max(0, Math.min(1, (m.fim - agora) / m.max))), 2);
      });
    }
    for (const [tipo, m] of this.coop ? [] : Object.entries(this.modos[i] || {})) {
      const [fundo, corTxt] = FAIXA_MODO[tipo] || FAIXA_MODO.forma;
      const x0 = p.x + 4;
      const nome = String(m.nome).toUpperCase();
      const o1 = t(x0 + 8, y0 + 6, nome, corTxt);
      const seg = m.semFim ? 0 : 26;                                       // espaço do tempo "42s" à direita
      // nome longo: a faixa alarga
      const w = Math.min(300, Math.max(150, Math.ceil(o1.width) + 16 + seg));
      const encurtar = (o, larg) => { const s = o.text; for (let n = s.length; o.width > larg && n > 3; n--) o.setText(`${s.slice(0, n - 1).trimEnd()}.`); };
      if (o1.width > w - 16 - seg) encurtar(o1, w - 16 - seg);          // só se passar até dos 300 px
      const h = 13;
      paralelogramo(g, x0, y0, w, h, 4, fundo, 0.96, COR.tinta, 1);
      if (!m.semFim) {
        const rest = Math.max(0, m.fim - agora);
        const o = t(x0 + w, y0 + 6, `${Math.ceil(rest / 1000)}s`, corTxt);
        o.x = Math.round(x0 + w - 3 - o.width);                                                              // alinhado à direita
        g.fillStyle(COR.tinta, 0.9); g.fillRect(x0 + 6, y0 + h - 2, (w - 8) * Math.min(1, rest / m.max), 2);   // barra do tempo que resta
      }
      y0 += h + 2;
    }
    (this.estados[i] || []).slice(0, 5).forEach((s, n) => {
      const [letra, cor, clara] = STATUS_INFO[s.tipo] || ['?', 0x888888, false];
      const xi = p.iconeX + n * 17, yi = p.y + p.yExtras;
      g.fillStyle(0x000000, 0.4); g.fillRect(xi + 1, yi + 1, 15, 13);
      g.fillStyle(cor, 1); g.fillRect(xi, yi, 15, 13);
      g.lineStyle(1, COR.tinta, 1); g.strokeRect(xi + 0.5, yi + 0.5, 14, 12);
      t(xi + 7.5, yi + 6.5, s.stacks > 1 ? `${letra}${s.stacks}` : letra, clara ? COR.creme : COR.tinta, true);
      const frac = Math.max(0, Math.min(1, (s.fim - agora) / s.max));
      g.fillStyle(COR.tinta, 1); g.fillRect(xi, yi + 14, 15, 2);
      g.fillStyle(cor, 1); g.fillRect(xi, yi + 14, 15 * frac, 2);                                         // tempo que resta
    });
    for (let j = nt; j < pool.length; j++) pool[j].setVisible(false);
  }

  mudarVida(p, frac) {
    if (!p) return;
    frac = Phaser.Math.Clamp(frac, 0, 1);
    if (this.coop && p.r) p.r.setAlpha(frac > 0 ? 1 : 0.3);   // jogador caído: rosto apagado
    const caiu = frac < p.vida;
    this.tweens.killTweensOf(p);
    this.tweens.add({ targets: p, vida: frac, duration: 90 });
    if (caiu) {
      this.tweens.add({ targets: p, fantasma: frac, delay: 450, duration: 450, ease: 'Cubic.easeIn' });
      if (p.flash) {
        this.tweens.killTweensOf(p.flash);
        p.flash.setAlpha(0.75);
        this.tweens.add({ targets: p.flash, alpha: 0, duration: 160 });
        if (!this.calmo) this.tweens.add({ targets: p.r, x: '+=2', duration: 40, yoyo: true, repeat: 1 });
      }
    } else p.fantasma = Math.max(p.fantasma, frac);
    if (p.perigo && frac < 0.25 && !p.alerta) {
      p.alerta = this.tweens.add({ targets: p.perigo, alpha: { from: 0, to: 0.55 }, duration: 320, yoyo: true, repeat: -1 });
    } else if (p.alerta && frac >= 0.25) { p.alerta.stop(); p.alerta = null; p.perigo.setAlpha(0); }
  }

  desenharBarras(p) {
    const g = p.g;
    g.clear();
    const x = p.bx, y = p.y + p.barY; // a animação de entrada move o próprio Graphics
    const W = p.largVida, H = p.barH, I = c_inclina(H);
    // vida: moldura, fundo, fantasma, preenchimento com brilho e sombra, marcas de 10%
    paralelogramo(g, x - 2, y - 2, W + 4, H + 4, I, 0x5a4636);
    paralelogramo(g, x, y, W, H, I, 0x2a0c0c);
    paralelogramo(g, x, y, W * p.fantasma, H, I, 0xfff0c0);
    const baixa = p.vida < 0.25;
    const pisca = baixa && Math.floor(this.time.now / 180) % 2 === 0;
    const wv = W * p.vida;
    if (wv > 0.5) {
      paralelogramo(g, x, y, wv, H, I, pisca ? 0xff6a4a : COR.vida);
      paralelogramo(g, x + I * 0.75, y, Math.max(0, wv - I * 0.2), 3, I * 0.25, 0xff9a78);   // brilho em cima
      paralelogramo(g, x, y + H - 3, wv, 3, I * 0.25, 0x9a1a12);                               // sombra embaixo
    }
    for (let k = 1; k < 10; k++) paralelogramo(g, x + (W * k) / 10, y, 1, H, I, 0x000000, k === 5 ? 0.5 : 0.28);
    // chakra em gomos: cada gomo acende inteiro quando enche
    const yc = y + p.chDy, n = p.gomos, esp = 3, hg = p.chH;
    const wg = (p.largChakra - esp * (n - 1)) / n;
    const cheio = p.chakra >= 0.999;
    p.max?.setVisible(cheio); // chakra cheio: texto, não só a cor (no co-op só a cor, painel enxuto)
    for (let i = 0; i < n; i++) {
      const gx = x - 2 + i * (wg + esp);
      const quanto = Phaser.Math.Clamp((p.chakra - i / n) * n, 0, 1);
      paralelogramo(g, gx - 1, yc - 1, wg + 2, hg + 2, 3, 0x5a4636);
      paralelogramo(g, gx, yc, wg, hg, 3, 0x14203a);
      if (quanto >= 0.999) {
        paralelogramo(g, gx, yc, wg, hg, 3, cheio ? 0x9fd8ff : 0x4aa0ff);
        paralelogramo(g, gx + 2, yc, wg - 2, 2, 1, 0xd8f0ff);
      } else if (quanto > 0) {
        paralelogramo(g, gx, yc, wg * quanto, hg, 3, 0x2a5ea8);
      }
    }
  }

  // ---------- combo ----------
  mostrarCombo(n) {
    if (n < 2) return;
    this.txtCombo.setText(String(n));
    this.txtCombo.setTint(n >= 20 ? COR.dourado : n >= 10 ? COR.verm : COR.laranja);
    this.txtGolpes.x = this.txtCombo.width + 6;
    this.tweens.killTweensOf(this.combo);
    this.combo.setAlpha(1).setScale(1.35);
    this.tweens.add({ targets: this.combo, scale: 1, duration: 110, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: this.combo, alpha: 0, delay: 1300, duration: 300 });
  }

  // ---------- onda ----------
  mudarOnda(e) {
    this.vai.setVisible(false);
    this.seloOnda.setVisible(true);
    this.txtOnda.setText(`${e.numero}/${e.total}`);
    if (this.calmo) this.tweens.add({ targets: this.seloOnda, alpha: { from: 0.3, to: 1 }, duration: 200 });
    else this.tweens.add({ targets: this.seloOnda, scale: { from: 1.6, to: 1 }, angle: { from: -20, to: 0 }, duration: 200, ease: 'Back.easeOut' });
  }

  // ---------- falas, dicas e cartão de abertura ----------
  mostrarDica(e) {
    if (e.indice !== undefined && e.indice !== null && this.paineis[e.indice]) {
      const a = this.paineis[e.indice].aviso;
      a.setText(e.texto).setAlpha(1);
      this.tweens.killTweensOf(a);
      this.tweens.add({ targets: a, alpha: 0, delay: (e.segundos || 1) * 1000, duration: 250 });
      return;
    }
    // Título da missão: "Nome" ou, em fase com partes (Frente 2), "Nome — Parte (2/5)".
    // O nome mostrado vem sempre do JSON da fase (topo); da mensagem só aproveito a parte e o n/N.
    const m = e.texto.match(/^(.+?)\s+—\s+(.+?)\s*\((\d+)\/(\d+)\)\s*$/);
    if (m) return this.cartaoAbertura(this.nomeFase || m[1], e.segundos || 2, `${m[2]}  ·  ${m[3]}/${m[4]}`);
    if (this.nomeFase && e.texto === this.nomeFase) return this.cartaoAbertura(this.nomeFase, e.segundos || 2);
    this.fala.removeAll(true);
    // no alto, abaixo das placas: o chão (y 250..345) fica livre. Com 2+ barras de chefe empilhadas à direita, desce para baixo delas.
    const nb = this.chefes.length;
    const yBase = this.my + (this.coop
      ? Math.max(100, nb ? COOP_Y_CHEFE + nb * ALT_BARRA_CHEFE + 10 : 0)
      : (nb > 1 ? 6 + nb * ALT_BARRA_CHEFE + 10 : 76));
    const y = yBase + (this.cartaoAtivo ? 44 : 0);
    const i = e.texto.indexOf(': ');
    const quem = i > 0 && i < 24 ? e.texto.slice(0, i) : null;
    const fala = quem ? e.texto.slice(i + 2) : e.texto;
    const tf = texto(this, 0, y, fala, { fonte: 'negrito', cor: COR.creme, origem: [0, 0.5], largMax: 440 });
    const tq = quem ? texto(this, 0, y, quem.toUpperCase(), { fonte: 'negrito', cor: COR.laranja, origem: [0, 0.5] }) : null;
    const larg = tf.width + (tq ? tq.width + 10 : 0);
    let x = LARGURA / 2 - larg / 2;
    if (tq) { tq.x = x; x += tq.width + 10; }
    tf.x = x;
    const g = this.add.graphics();
    paralelogramo(g, LARGURA / 2 - larg / 2 - 18, y - 10 - (tf.height > 14 ? 6 : 0), larg + 30, 20 + (tf.height > 14 ? 12 : 0), 8, 0x000000, 0.7);
    this.fala.add([g, tf]);
    if (tq) this.fala.add(tq);
    this.tweens.killTweensOf(this.fala);
    this.fala.setAlpha(1).y = 8;
    this.tweens.add({ targets: this.fala, y: 0, duration: 140 });
    this.tweens.add({ targets: this.fala, alpha: 0, delay: (e.segundos || 2) * 1000, duration: 300 });
  }

  // Cartão de abertura: faixa fina no terço de cima (não cobre o chão nem o centro por muito tempo).
  cartaoAbertura(nome, segundos, parte = null) {
    const c = this.add.container(0, 0).setDepth(20);
    this.cartaoAtivo = true;
    c.once('destroy', () => { this.cartaoAtivo = false; });
    const y = 96 + this.my;
    const tn = texto(this, LARGURA / 2 + 30, y, nome.toUpperCase(), { fonte: 'negrito', cor: COR.creme, escala: 2, origem: [0.5, 0.5] });
    const tm = texto(this, tn.x - tn.width / 2 - 12, y, 'MISSÃO', { fonte: 'negrito', cor: COR.laranja, origem: [1, 0.5] });
    c.add(pincel(this, LARGURA / 2 + 10, y + (parte ? 6 : 0), tn.width + tm.width + 90, parte ? 48 : 34, COR.tinta, { tam: 'g', origem: [0.5, 0.5] }));
    c.add([tm, tn]);
    if (parte) c.add(texto(this, tn.x, y + 16, parte, { fonte: 'borda', cor: 0xf0dcb4, origem: [0.5, 0.5] }));
    const dur = Math.min(segundos, 1.6) * 1000;
    if (this.calmo) {
      c.setAlpha(0);
      this.tweens.add({ targets: c, alpha: 1, duration: 160 });
      this.tweens.add({ targets: c, alpha: 0, delay: dur, duration: 200, onComplete: () => c.destroy() });
      return;
    }
    c.x = -LARGURA;
    this.tweens.add({ targets: c, x: 0, duration: 240, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: c, x: LARGURA, delay: dur, duration: 240, ease: 'Cubic.easeIn', onComplete: () => c.destroy() });
  }

  // ---------- chefe ----------
  // Uma barra por chefe, empilhadas no alto à direita (Equipe do Som = 3 barras). Chefes que chegam com o mesmo `grupo` no evento
  // fase:chefe dividem UMA barra (dupla Gōzu/Meizu): a vida mostrada é a soma, e o título vem de `nomeGrupo`.
  // fase:chefe = { id, nome, vida, vidaMax, grupo?, nomeGrupo? }. Emita todos os membros do grupo antes de qualquer um poder cair.
  criarBarraChefe(e) {
    const chave = e.grupo || e.id;
    const existente = this.chefes.find((b) => b.chave === chave);
    if (existente) {                                            // outro membro do grupo (ou chefe repetido): só soma à barra
      existente.membros.set(e.id, { vida: e.vida, vidaMax: e.vidaMax });
      this.mudarVida(existente, this.fracaoChefe(existente));
      return;
    }
    const k = this.chefes.length;
    const w = 250 - this.mx, x = LARGURA - 18 - this.mx - w, y = (this.coop ? COOP_Y_CHEFE : 6) + this.my + k * ALT_BARRA_CHEFE; // alto à direita: não cobre o chão
    const c = this.add.container(0, 0);
    const g = this.add.graphics();
    paralelogramo(g, x + 3, y + 4, w, 30, 8, 0x000000, 0.3);
    paralelogramo(g, x, y, w, 30, 8, COR.creme, 0.96, COR.tinta, 2);
    g.fillStyle(COR.tinta); g.fillRect(x - 4, y - 3, 6, 36); g.fillRect(x + w + 6, y - 3, 6, 36);
    c.add(g);
    c.add(texto(this, x + 16, y + 9, (e.nomeGrupo || e.nome || e.id).toUpperCase(), { fonte: 'negrito', cor: COR.verm, origem: [0, 0.5], largMax: w - 80 }));
    c.add(texto(this, x + w - 6, y + 9, e.grupo ? 'DUPLA' : 'CHEFE', { cor: COR.tinta2, origem: [1, 0.5] }));
    const barras = this.add.graphics();
    c.add(barras);
    if (!this.calmo) { c.y = -50; this.tweens.add({ targets: c, y: 0, duration: 300, delay: k * 120, ease: 'Back.easeOut' }); }
    const b = { chave, membros: new Map([[e.id, { vida: e.vida, vidaMax: e.vidaMax }]]), c, g: barras, x: x + 14, y: y + 18, larg: w - 30, bx: x, by: y, bw: w, fantasma: 1, derrotado: false };
    b.vida = this.fracaoChefe(b);
    this.chefes.push(b);
    som(this, 'ui:carimbo');
  }

  fracaoChefe(b) {
    let v = 0, m = 0;
    b.membros.forEach((o) => { v += o.vida; m += o.vidaMax; });
    return m ? v / m : 0;
  }

  barraDoMembro(id) { return this.chefes.find((b) => b.membros.has(id)); }

  vidaChefe(e) {
    const b = this.barraDoMembro(e.id);
    if (!b) return;
    const o = b.membros.get(e.id);
    o.vida = e.vida; o.vidaMax = e.vidaMax;
    this.mudarVida(b, this.fracaoChefe(b));
  }

  koChefe(e, fugiu = false) {
    const b = this.barraDoMembro(e.id);
    if (!b || b.derrotado) return;
    b.membros.get(e.id).vida = 0;
    this.mudarVida(b, this.fracaoChefe(b));
    if ([...b.membros.values()].every((o) => o.vida <= 0)) this.chefeDerrotado(b, fugiu ? 'FUGIU!' : 'DERROTADO!');
  }

  desenharChefe(p) {
    const g = p.g;
    g.clear();
    paralelogramo(g, p.x, p.y, p.larg + 2, 8, 4, COR.tinta);
    paralelogramo(g, p.x + 1, p.y + 1, p.larg * p.fantasma, 6, 3, 0xffe8a0);
    paralelogramo(g, p.x + 1, p.y + 1, p.larg * p.vida, 6, 3, COR.verm);
  }

  chefeDerrotado(b, rotulo = 'DERROTADO!') {
    b.derrotado = true;
    const c = this.add.container(b.bx + b.bw / 2, b.by + 15).setDepth(30);   // carimbo em cima da própria barra
    c.add(pincel(this, 0, 0, 150, 26, COR.verm, { tam: 'g', origem: [0.5, 0.5] }));
    c.add(texto(this, 0, 0, rotulo, { fonte: 'negrito', cor: COR.creme, escala: 2, origem: [0.5, 0.5] }));
    c.setAngle(-4).setScale(this.calmo ? 1 : 2).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 140, ease: 'Cubic.easeIn' });
    som(this, 'ui:carimbo');
  }

  // ---------- fim ----------
  fim(vitoria) {
    if (this.encerrado) return;
    this.encerrado = true;
    this.vai.setVisible(false);
    const c = this.add.container(0, 0).setDepth(40);
    c.add(pincel(this, -20, ALTURA / 2, LARGURA + 40, 60, COR.tinta, { tam: 'g' }));
    c.add(texto(this, LARGURA / 2, ALTURA / 2, vitoria ? 'MISSÃO CUMPRIDA!' : 'MISSÃO FRACASSADA', {
      fonte: 'negrito', cor: vitoria ? COR.laranja : 0xc8b8b8, escala: 3, origem: [0.5, 0.5],
    }));
    c.setAlpha(0);
    if (!this.calmo) { c.setScale(1.6); c.x = -LARGURA * 0.3; c.y = -ALTURA * 0.3; }
    this.tweens.add({ targets: c, scale: 1, x: 0, y: 0, alpha: 1, duration: 200, ease: 'Cubic.easeIn' });
    som(this, 'ui:carimbo');
  }
}
