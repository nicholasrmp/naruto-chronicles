// FRENTE INTERFACE — seleção de ninja: retrato grande à esquerda, grade de cartões de papel inclinados à direita.
// Bloqueados aparecem em silhueta com "?" e a dica de como liberar (data/roster.json + progresso do desafio).
import { LARGURA, ALTURA } from '../core/constantes.js';
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';
import { listaSkins } from './skins.js';
import { MAX_JOGADORES, COR_JOGADOR, lerJogadores, salvarJogadores } from './jogadores.js';
import { progressoDesafio, disponivelNaLoja, faseQueFalta } from '../meta/Desbloqueios.js';
import {
  COR, fundo, texto, faixaTitulo, mostradorRyo, rodape, retrato, pincel, paralelogramo, etiqueta, barraPincel, selo, som, formatarRyo, tremer, movimentoReduzido, papel, aviso,
} from './ui.js';
import { criarControle, entrada, irPara, nomeAcao, dispositivo, ultimoPad, controlesConectados, TECLAS_P2 } from './controle.js';
import { mostrarGolpes } from './golpes.js';
import { elencoCompleto } from './elenco.js';

const COLUNAS = 5;
const POR_PAGINA = 15; // 3 linhas × 5; mais que isso vai para a página seguinte (Q/E, LB/RB ou ◀▶ além da borda)
// faixas para normalizar as barras de atributo
const FAIXA = { vida: [800, 1400], ataque: [80, 130], velocidade: [70, 130], chakra: [40, 150] };

export class CharacterSelectScene extends Phaser.Scene {
  constructor() { super('CharacterSelect'); }

  init(data) { this.foco = data?.personagem; }

  create() {
    fundo(this);
    faixaTitulo(this, 'ESCOLHA SEU NINJA');
    mostradorRyo(this);
    this.roster = elencoCompleto(Dados.roster(this));   // + vagas "EM BREVE" do elenco da v0.2 (src/ui/elenco.js)
    this.i = Math.max(0, this.roster.findIndex((p) => p.id === this.foco));

    // lado esquerdo (retrato grande + nome + atributos): redesenhado a cada troca
    this.mancha = this.add.image(122, 160, 'ui:mancha').setTint(COR.laranja);
    this.ladoEsq = this.add.container(0, 0);

    // grade em páginas: até 10 ninjas = 2 linhas de cartas grandes; acima disso, 3 linhas (15 por página)
    const naPagina = Math.min(this.roster.length, POR_PAGINA);
    const linhas = Math.max(1, Math.ceil(naPagina / COLUNAS));
    const altC = Math.min(92, Math.floor(206 / linhas) - 10), largC = 62;
    const passoY = altC + 12;
    this.totalPaginas = Math.ceil(this.roster.length / POR_PAGINA);
    this.cartoes = this.roster.map((p, k) => {
      const kk = k % POR_PAGINA;
      const col = kk % COLUNAS, lin = Math.floor(kk / COLUNAS);
      const x = 262 + col * 72 - lin * 10, y = 56 + lin * passoY;
      const livre = Save.estaLiberado(p);
      const cont = this.add.container(0, 0);
      const g = this.add.graphics();
      paralelogramo(g, x + 3, y + 4, largC, altC, 10, 0x6a5232, 0.4);
      paralelogramo(g, x, y, largC, altC, 10, livre ? COR.creme : 0xb4a078, 1, COR.tinta, 2);
      cont.add(g);
      const r = retrato(this, p.id, x + 36, y + altC - 14, altC - 18, { silhueta: !livre });
      cont.add(r);
      if (p.emBreve) {
        const fita = this.add.graphics();                                  // fita "EM BREVE" em diagonal sobre a silhueta
        paralelogramo(fita, x + 4, y + altC * 0.3, largC - 8, 13, 4, COR.verm);
        cont.add(fita);
        cont.add(texto(this, x + largC / 2 + 1, y + altC * 0.3 + 7, 'EM BREVE', { fonte: 'negrito', cor: COR.creme, origem: [0.5, 0.5] }));
      } else if (!livre) cont.add(texto(this, x + 38, y + altC * 0.32, '?', { fonte: 'negrito', cor: COR.creme, escala: altC >= 70 ? 2 : 1, origem: [0.5, 0.5] }));
      const gNome = this.add.graphics();
      paralelogramo(gNome, x - 2, y + altC - 16, largC + 4, 15, 2, COR.tinta);
      cont.add(gNome);
      let nome = p.emBreve ? p.nome.toUpperCase() : '???';
      if (livre) { try { nome = Dados.personagem(this, p.id).nomeCurto.toUpperCase(); } catch (e) { nome = p.id.toUpperCase(); } }
      cont.add(texto(this, x + 33, y + altC - 8, nome, { cor: livre ? COR.creme : 0xd8c49a, origem: [0.5, 0.5] }));
      const moldura = this.add.graphics();
      cont.add(moldura);
      return { p, livre, x, y, largC, altC, moldura, r, cont, pagina: Math.floor(k / POR_PAGINA) };
    });
    // indicador de página
    this.txtPagina = texto(this, LARGURA - 12, 42, '', { fonte: 'negrito', cor: COR.tinta, origem: [1, 0.5] }).setVisible(this.totalPaginas > 1);
    this.pagina = -1;
    this.seloP1 = selo(this, 0, 0, '1P').setDepth(3);
    if (!movimentoReduzido()) this.tweens.add({ targets: this.seloP1, angle: { from: -8, to: 8 }, duration: 700, yoyo: true, repeat: -1 });

    // painel de dica (bloqueado) / descrição (liberado)
    this.painel = this.add.container(0, 0);

    this.iniciarCoop();
    this.ctrl = criarControle(this);
    this.ctrl.empilhar({
      esquerda: (o) => this.acao(o, 'mover', -1, 0), direita: (o) => this.acao(o, 'mover', 1, 0),
      cima: (o) => this.acao(o, 'mover', 0, -1), baixo: (o) => this.acao(o, 'mover', 0, 1),
      paginaAnt: (o) => this.acao(o, 'pagina', -1), paginaProx: (o) => this.acao(o, 'pagina', 1),
      extra: (o) => this.acao(o, 'golpes'),
      skin: (o) => this.acao(o, 'skin'),
      confirmar: (o) => this.acao(o, 'confirmar'),
      pausa: (o) => this.acao(o, 'start'),
      voltar: (o) => this.acao(o, 'voltar'),
    });
    rodape(this, this.totalPaginas > 1
      ? [['mover', 'escolher'], ['pagina', 'página'], ['extra', 'golpes'], ['confirmar', 'confirmar'], ['voltar', 'voltar']]
      : [['mover', 'escolher'], ['extra', 'golpes'], ['confirmar', 'confirmar'], ['voltar', 'voltar']]);
    this.pintar(false);
    entrada(this);
  }

  // ---------- co-op (até 4) ----------
  // 1P é quem navegou até aqui. Outro controle entra com START; o 2º jogador do teclado entra com NUM 1.
  iniciarCoop() {
    this.padP1 = dispositivo() === 'controle' ? ultimoPad() : null;
    this.p1Travado = false;
    const antes = lerJogadores(this);   // voltando da escolha de missão: os mesmos jogadores continuam
    this.extras = (antes || []).slice(1).map((j) => ({
      teclado: j.teclado, pad: j.pad, travado: false, i: Math.max(0, this.roster.findIndex((p) => p.id === j.personagem)),
    }));
    this.camadaCoop = this.add.container(0, 0).setDepth(4);
    this.txtCoop = texto(this, 16, 47, '', { fonte: 'negrito', cor: COR.tinta2, origem: [0, 0.5] });
  }

  // De quem é a ação: um jogador extra, 'novo' (aparelho que ainda não entrou) ou null (1P).
  donoDe(origem, tipo) {
    if (origem?.pad !== undefined) {
      const j = this.extras.find((e) => e.pad === origem.pad);
      if (j) return j;
      return tipo === 'start' && origem.pad !== this.padP1 ? { novo: { teclado: null, pad: origem.pad } } : null;
    }
    const t = origem?.teclado;
    if (t && TECLAS_P2.has(t)) {
      const j = this.extras.find((e) => e.teclado === 'p2');
      if (j) return j;
      if (t.startsWith('NUMPAD')) return { novo: { teclado: 'p2', pad: null }, ignorar: t !== 'NUMPAD_ONE' };
    }
    return null;
  }

  acao(origem, tipo, a, b) {
    const dono = this.donoDe(origem, tipo);
    if (dono?.novo) { if (!dono.ignorar) this.entrarJogador(dono.novo); return; }
    if (tipo === 'start') tipo = 'confirmar';
    if (dono) return this.acaoExtra(dono, tipo, a, b);
    // 1P
    if (tipo === 'mover' || tipo === 'pagina') {
      if (this.p1Travado) return;
      if (tipo === 'mover') this.mover(a, b); else this.trocarPagina(a);
    } else if (tipo === 'golpes') this.verGolpes();
    else if (tipo === 'skin') this.trocarSkin();
    else if (tipo === 'confirmar') this.confirmarP1();
    else if (tipo === 'voltar') {
      if (this.p1Travado) { this.p1Travado = false; som(this, 'ui:voltar'); this.pintar(false); return; }
      som(this, 'ui:voltar'); salvarJogadores(this, null); irPara(this, 'MainMenu');
    }
  }

  entrarJogador(disp) {
    if (this.extras.length + 1 >= MAX_JOGADORES) { som(this, 'ui:erro'); return; }
    const usados = new Set([this.i, ...this.extras.map((e) => e.i)]);
    const livre = this.cartoes.findIndex((c, k) => c.livre && !usados.has(k));
    this.extras.push({ ...disp, travado: false, i: Math.max(0, livre) });
    som(this, 'ui:carimbo');
    this.pintar(false, this.extras[this.extras.length - 1].i);
  }

  acaoExtra(j, tipo, a, b) {
    if (tipo === 'mover' || tipo === 'pagina') {
      if (j.travado) return;
      j.i = tipo === 'mover' ? this.vizinho(j.i, a, b) : this.outraPagina(j.i, a);
      som(this, 'ui:mover');
      this.pintar(false, j.i);
    } else if (tipo === 'golpes') {
      const c = this.cartoes[j.i];
      if (c.livre) mostrarGolpes(this, this.ctrl, c.p.id);
    } else if (tipo === 'confirmar') {
      if (j.travado) return;
      if (!this.podeTravar(j.i)) return;
      j.travado = true; som(this, 'ui:carimbo'); this.pintar(false, j.i);
      this.tentarComecar();
    } else if (tipo === 'voltar') {
      som(this, 'ui:voltar');
      if (j.travado) j.travado = false; else this.extras.splice(this.extras.indexOf(j), 1);
      this.pintar(false);
    }
  }

  // Liberado e ainda não escolhido por outro jogador que já confirmou.
  podeTravar(k) {
    const c = this.cartoes[k];
    if (!c.livre) { som(this, 'ui:erro'); aviso(this, c.p.emBreve ? 'Este ninja chega em breve.' : 'Este ninja ainda está bloqueado.', { y: 214 }); return false; }
    const ocupado = (this.p1Travado && this.i === k) || this.extras.some((e) => e.travado && e.i === k);
    if (ocupado) { som(this, 'ui:erro'); aviso(this, 'Outro jogador já escolheu este ninja.', { y: 214 }); return false; }
    return true;
  }

  confirmarP1() {
    if (!this.extras.length) { salvarJogadores(this, null); this.escolher(); return; }
    if (this.p1Travado) return;
    const c = this.cartoes[this.i];
    if (!c.livre && c.p.desbloqueio?.tipo === 'ryo') { this.escolher(); return; }   // abre a loja, como sozinho
    if (!this.podeTravar(this.i)) return;
    this.p1Travado = true; som(this, 'ui:carimbo'); this.pintar(false);
    this.tentarComecar();
  }

  tentarComecar() {
    if (!this.p1Travado || !this.extras.every((e) => e.travado)) return;
    const padsDosOutros = new Set(this.extras.map((e) => e.pad).filter((v) => v !== null));
    // o 1P fica com o teclado e, se houver, o controle dele (ou um que ninguém pegou)
    const padP1 = this.padP1 ?? controlesConectados().map((g) => g.index).find((k) => !padsDosOutros.has(k)) ?? null;
    salvarJogadores(this, [
      { personagem: this.cartoes[this.i].p.id, teclado: 'p1', pad: padP1 },
      ...this.extras.map((e) => ({ personagem: this.cartoes[e.i].p.id, teclado: e.teclado, pad: e.pad })),
    ]);
    this.ctrl.empilhar({});
    this.time.delayedCall(350, () => irPara(this, 'StageSelect', { personagem: this.cartoes[this.i].p.id }));
  }

  // Cursores dos outros jogadores (cor por jogador) e a linha de situação sob o título.
  pintarCoop() {
    this.camadaCoop.removeAll(true);
    this.extras.forEach((j, n) => {
      const c = this.cartoes[j.i];
      if (c.pagina !== this.pagina) return;
      const cor = COR_JOGADOR[n + 1];
      const g = this.add.graphics();
      paralelogramo(g, c.x - 2 + n, c.y - 2 + n, c.largC + 4 - n * 2, c.altC + 4 - n * 2, 10, null, 1, cor, 3);
      const [tx, ty] = [[c.x - 6, c.y - 6], [c.x - 8, c.y + c.altC - 30], [c.x + c.largC - 16, c.y + c.altC - 30]][n];
      paralelogramo(g, tx, ty, 24, 12, 3, cor, 1, COR.tinta, 1);
      this.camadaCoop.add(g);
      this.camadaCoop.add(texto(this, tx + 13, ty + 6, `${n + 2}P${j.travado ? '✔' : ''}`, { fonte: 'negrito', cor: COR.creme, origem: [0.5, 0.5] }));
    });
    // curto: os cartões começam logo à direita; quem já confirmou também aparece com ✔ na marca do cartão
    const prontos = (this.p1Travado ? 1 : 0) + this.extras.filter((e) => e.travado).length;
    const partes = this.extras.length ? [`PRONTOS ${prontos}/${this.extras.length + 1}`] : [];
    if (this.extras.length + 1 < MAX_JOGADORES) partes.push('START ou NUM 1: entrar');
    this.txtCoop.setText(partes.join('   '));
  }

  // posição do cursor dentro da página atual
  infoPagina(pag) {
    const base = pag * POR_PAGINA;
    const qtd = Math.min(POR_PAGINA, this.cartoes.length - base);
    return { base, qtd, linhas: Math.ceil(qtd / COLUNAS) };
  }

  // Índice do cartão ao lado de `i` (usado pelo cursor de qualquer jogador).
  vizinho(i, dx, dy) {
    const pag = Math.floor(i / POR_PAGINA);
    const { base, qtd, linhas } = this.infoPagina(pag);
    let pos = i - base, col = pos % COLUNAS, lin = Math.floor(pos / COLUNAS);
    if (dx) {
      const nc = col + dx;
      const fimLinha = Math.min(COLUNAS, qtd - lin * COLUNAS) - 1;
      if (nc < 0 || nc > fimLinha) {
        if (this.totalPaginas > 1) {                               // passa da borda → página vizinha, mesma linha
          const np = (pag + dx + this.totalPaginas) % this.totalPaginas;
          const inf = this.infoPagina(np);
          const l = Math.min(lin, inf.linhas - 1);
          const ultimaCol = Math.min(COLUNAS, inf.qtd - l * COLUNAS) - 1;
          return inf.base + l * COLUNAS + (dx > 0 ? 0 : ultimaCol);
        }
        col = nc < 0 ? fimLinha : 0;                                // uma página só: dá a volta na linha
      } else col = nc;
    }
    if (dy) lin = (lin + dy + linhas) % linhas;
    let novo = lin * COLUNAS + col;
    if (novo >= qtd) novo = dy ? Math.min(col, qtd - 1) : qtd - 1;
    return base + novo;
  }

  outraPagina(i, d) {
    if (this.totalPaginas < 2) return i;
    const pag = Math.floor(i / POR_PAGINA);
    const inf = this.infoPagina((pag + d + this.totalPaginas) % this.totalPaginas);
    return inf.base + Math.min(i - pag * POR_PAGINA, inf.qtd - 1);
  }

  mover(dx, dy) { this.selecionar(this.vizinho(this.i, dx, dy)); }

  trocarPagina(d) { this.selecionar(this.outraPagina(this.i, d)); }

  // Lista de golpes do ninja selecionado (bloqueado: não revela nada)
  verGolpes() {
    const c = this.cartoes[this.i];
    if (!c.livre) { som(this, 'ui:erro'); aviso(this, c.p.emBreve ? 'Este ninja chega em breve.' : 'Libere este ninja para ver os golpes.', { y: 214 }); return; }
    mostrarGolpes(this, this.ctrl, c.p.id);
  }

  selecionar(novo) {
    if (novo === this.i) return;
    this.i = novo;
    som(this, 'ui:mover');
    this.pintar(true);
  }

  mostrarPagina(pag, animar) {
    if (pag === this.pagina) return;
    this.pagina = pag;
    this.cartoes.forEach((c) => c.cont.setVisible(c.pagina === pag));
    this.txtPagina.setText(`◀ ${pag + 1}/${this.totalPaginas} ▶`);
    if (animar) {
      const visiveis = this.cartoes.filter((c) => c.pagina === pag).map((c) => c.cont);
      this.tweens.add({ targets: visiveis, alpha: { from: 0, to: 1 }, duration: 160 });
    }
  }

  pintar(animar, foco = this.i) {
    this.mostrarPagina(Math.floor(foco / POR_PAGINA), animar);
    this.cartoes.forEach((c, k) => {
      c.moldura.clear();
      if (k === this.i) paralelogramo(c.moldura, c.x - 4, c.y - 4, c.largC + 8, c.altC + 8, 11, null, 1, COR.verm, 3);
    });
    const c = this.cartoes[this.i];
    this.seloP1.setPosition(Math.min(c.x + c.largC + 4, LARGURA - 16), c.y + 2).setVisible(c.pagina === this.pagina);
    this.pintarCoop();
    if (animar) this.tweens.add({ targets: c.r, y: { from: c.r.y - 3, to: c.r.y }, duration: 120 });

    // lado esquerdo
    this.ladoEsq.removeAll(true);
    this.painel.removeAll(true);
    let def = null;
    try { def = Dados.personagem(this, c.p.id); } catch (e) { /* sem JSON */ }
    this.mancha.setTint(c.livre ? COR.laranja : 0x8a7a5a);
    const grande = retrato(this, c.p.id, 122, 254, 190, { silhueta: !c.livre });
    // a mancha acompanha o tamanho do retrato (o real tem 128 px; o busto provisório, ~190)
    const alt = grande.displayHeight;
    this.mancha.setScale(Phaser.Math.Clamp((alt + 70) / 250, 0.6, 1)).setPosition(122, 254 - alt / 2 - 6);
    this.ladoEsq.add(grande);
    if (animar) this.tweens.add({ targets: grande, x: { from: movimentoReduzido() ? 122 : 104, to: 122 }, alpha: { from: 0, to: 1 }, duration: 160, ease: 'Cubic.easeOut' });
    const nome = c.livre ? (def?.nome || c.p.id).toUpperCase() : (c.p.emBreve ? c.p.nome.toUpperCase() : '???');
    const tn = texto(this, 16, 262, nome, { fonte: 'negrito', cor: COR.creme, escala: 2, origem: [0, 0.5] });
    this.ladoEsq.add(pincel(this, -12, 262, Math.max(200, tn.width + 50), 30, COR.tinta, { tam: 'g' }));
    this.ladoEsq.bringToTop?.(tn);
    this.ladoEsq.add(tn);

    if (c.livre && def) {
      this.pintarSkin(c.p.id, def);
      const desc = texto(this, 18, 280, def.descricao || '', { cor: COR.tinta, largMax: 236 });
      // descrição longa não pode invadir as barras: corta por palavras até caber em 2 linhas
      const palavras = (def.descricao || '').split(' ');
      while (desc.height > 32 && palavras.length > 1) { palavras.pop(); desc.setText(`${palavras.join(' ').replace(/[.,;:]$/, '')}...`); }
      this.ladoEsq.add(desc);
      const a = def.atributos || {};
      [['VIDA', 'vida', COR.vida], ['ATAQUE', 'ataque', COR.laranjaEsc], ['VELOC.', 'velocidade', COR.verde], ['CHAKRA', 'chakra', COR.azul]]
        .forEach(([rot, k, cor], j) => {
          const x = 18 + (j % 2) * 124, y = 314 + Math.floor(j / 2) * 14;
          const [mn, mx] = FAIXA[k];
          this.ladoEsq.add(texto(this, x, y, rot, { cor: COR.tinta2, origem: [0, 0.5] }));
          const fr = 0.12 + 0.88 * ((a[k] ?? mn) - mn) / (mx - mn);
          const b = barraPincel(this, x + 46, y, 64, fr, cor);
          this.ladoEsq.add(b);
        });
      // painel: desafios do ninja / nada
    } else {
      this.painelBloqueado(c.p);
    }
  }

  // Chip "ROUPA" (só se o ninja tem skins): R / (Y) troca; a escolha vai para o save.
  pintarSkin(id, def) {
    const lista = listaSkins(def);
    if (lista.length < 2) return;
    const atual = Save.skinDe(id);
    const s = lista.find((x) => x.id === atual) || lista[0];
    const x = 16, y = 343, w = 150;
    const g = this.add.graphics();
    papel(g, x, y - 8, w, 16, 4);
    this.ladoEsq.add(g);
    this.ladoEsq.add(texto(this, x + 6, y, `${nomeAcao('skin')}  ROUPA: ${s.nome.replace(/^roupa\s+/i, '').toUpperCase()}`, { fonte: 'negrito', cor: COR.tinta, origem: [0, 0.5], largMax: w - 12 }));
  }

  trocarSkin() {
    const c = this.cartoes[this.i];
    if (!c?.livre) return;
    let def = null;
    try { def = Dados.personagem(this, c.p.id); } catch (e) { return; }
    const lista = listaSkins(def);
    if (lista.length < 2) { som(this, 'ui:erro'); return; }
    const i = Math.max(0, lista.findIndex((x) => x.id === Save.skinDe(c.p.id)));
    Save.definirSkin(c.p.id, lista[(i + 1) % lista.length].id);
    som(this, 'ui:mover');
    this.pintar(false);
  }

  painelBloqueado(p) {
    const d = p.desbloqueio || {};
    const x = 300, y = 282, w = 318, h = 46;
    const g = this.add.graphics();
    papel(g, x, y, w, h, 8);
    this.painel.add(g);
    let titulo = 'BLOQUEADO', linha = '';
    if (p.emBreve) {
      titulo = 'EM BREVE';
      linha = 'Este ninja ainda está sendo desenhado e chega numa próxima versão.';
    } else if (d.tipo === 'ryo' && !disponivelNaLoja(p)) {
      titulo = 'AINDA NÃO DISPONÍVEL';
      linha = `Vença ${faseQueFalta(this, p)} para este ninja chegar à Loja.`;
    } else if (d.tipo === 'minijogo') {
      titulo = 'MINIJOGO';
      linha = d.dica || 'Procure um minijogo escondido nas missões.';
    } else if (d.tipo === 'ryo') {
      const falta = Math.max(0, d.preco - Save.ryo);
      titulo = `LOJA NINJA — ${formatarRyo(d.preco)} Ryō`;
      linha = falta ? `Faltam ${formatarRyo(falta)} Ryō. ${nomeAcao('confirmar')} abre a loja.` : `Você já pode comprar! ${nomeAcao('confirmar')} abre a loja.`;
    } else if (d.tipo === 'desafio') {
      titulo = 'DESAFIO';
      const des = Dados.desafios(this).find((x2) => x2.id === d.desafio);
      linha = d.dica || des?.dica || 'Cumpra um desafio secreto.';
      let pr = null;
      try { pr = des ? progressoDesafio(this, des) : null; } catch (e) { pr = null; }
      if (pr) linha += ` (${formatarRyo(Math.min(pr.atual, pr.alvo))}/${formatarRyo(pr.alvo)})`;
    } else {
      titulo = 'SEGREDO';
      linha = 'Ninguém sabe como chamar este ninja... ainda.';
    }
    this.painel.add(texto(this, x + 14, y + 10, titulo, { fonte: 'negrito', cor: COR.verm, origem: [0, 0.5] }));
    this.painel.add(texto(this, x + 12, y + 24, linha, { cor: COR.tinta, largMax: w - 20 }));
  }

  escolher() {
    const c = this.cartoes[this.i];
    if (c.livre) {
      som(this, 'ui:carimbo');
      const s = selo(this, c.x + 36, c.y + c.altC / 2, 'OK', { grande: true, escalaTexto: 2 }).setDepth(10).setScale(2).setAlpha(0);
      this.tweens.add({
        targets: s, scale: 0.8, alpha: 0.9, duration: 120, ease: 'Cubic.easeIn',
        onComplete: () => { tremer(this, 80, 0.004); this.time.delayedCall(180, () => irPara(this, 'StageSelect', { personagem: c.p.id })); },
      });
      this.ctrl.empilhar({});
      return;
    }
    if (c.p.emBreve) { som(this, 'ui:erro'); tremer(this, 80, 0.004); aviso(this, 'Este ninja chega em breve.', { y: 214 }); return; }
    if (disponivelNaLoja(c.p)) { som(this, 'ui:confirmar'); irPara(this, 'Shop', { foco: c.p.id, voltarPara: 'CharacterSelect' }); return; }
    som(this, 'ui:erro');
    tremer(this, 80, 0.004);
  }
}
