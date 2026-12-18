// FRENTE 4 — Kimimaro (Shikotsumyaku), 2026-12-15 (docs/quarteto_som_kimimaro_golpes.md §5). Ossos PROVISÓRIOS em código até chegarem as
// folhas da Frente 1 (lâminas de osso no chão, floresta Sawarabi, ossos girando). Teshi Sendan é um projétil `senbon` em rajada.
//
// `ossosChao: { distancia 40, passo 32, quantidade 5, cada 4, altura 48, faixa 22, dano 32, lanca 200, sobe 4, fica 18, desce 8 }` (BJ):
//   lâminas de osso brotam do chão em fila à frente, uma a cada `cada` quadros; cada uma acerta quem está em cima (1 acerto por alvo no golpe).
//
// `sawarabi: { largura 600, passo 22, fileiras 3, velocidade 14, altura 120, faixa 60, dano 120, lanca 330, sobe 6, fica 80, desce 18 }`
//   (secreto, Dança dos Brotos de Samambaia): a floresta de ossos gigantes brota do chão a partir dos pés do Kimimaro e se espalha para os
//   dois lados (`velocidade` px por quadro) até cobrir a tela; o inimigo no chão onde a onda passa leva o golpe (derruba, lança, quebra a defesa).
//
// `yanagi: { raio 44, ossos 8, gira 0.35 }` (FJ, Dança do Salgueiro, só visual): ossos saem do corpo e giram em volta dele enquanto dura o
//   golpe (o dano é a caixa do golpe, dos dois lados).
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer, fxSegurado, temFx } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

//
// Rodada 2 (2026-12-15, pedido do usuário): o Sawarabi também brota DEBAIXO de cada inimigo do mapa inteiro (`sobAlvos: true`, padrão), fora
//   da tela inclusive, `atrasoMax` quadros no máximo depois do golpe; e o secreto do Selo 2 (Hana) virou investida pelo mapa:
// `hanaInvestida: { idas 3, velocidade 11, rx 40, dano 70, danoFinal 120, lanca 320, margem 30 }`: o Kimimaro dispara com a broca pelo
//   mapa (entre as bordas de `limitesX`), indo e voltando `idas` vezes; cada passada acerta uma vez cada inimigo que ele cruza (qualquer
//   profundidade: a broca é enorme). A última passada derruba e lança. A broca (fx:kimi_broca) acompanha a mão o tempo todo.

export const temTecnicaKimimaro = (g) => !!(g.ossosChao || g.sawarabi || g.yanagi || g.hanaInvestida);

export function tecnicaKimimaro(L, g) {
  if (g.ossosChao) L.projeteis.push(new OssosChao(L, g));
  if (g.sawarabi) L.projeteis.push(new Sawarabi(L, g));
  if (g.yanagi) L.projeteis.push(new Yanagi(L, g));
  if (g.hanaInvestida) L.projeteis.push(new HanaInvestida(L, g));
}

const OSSO = 0xf1ead6, OSSO_SOMBRA = 0xc2b79a, OSSO_ESC = 0x7d735c, OSSO_BRILHO = 0xffffff;

/** Lâmina de osso que sai do chão (base larga, ponta curva), `h` em px, `k` 0..1 o quanto já saiu. */
function lamina(g, x, y, h, larg, k, incl = 0) {
  if (k <= 0.02) return;
  const H = h * k, top = y - H, dx = incl * H;
  g.fillStyle(OSSO_ESC, 1).fillTriangle(x - larg / 2 - 1, y + 1, x + larg / 2 + 1, y + 1, x + dx, top - 2);
  g.fillStyle(OSSO_SOMBRA, 1).fillTriangle(x - larg / 2, y, x + larg / 2, y, x + dx, top);
  g.fillStyle(OSSO, 1).fillTriangle(x - larg / 2, y, x + larg * 0.1, y, x + dx, top);
  g.fillStyle(OSSO_BRILHO, 0.9).fillTriangle(x - larg / 2 + 2, y - 2, x - larg * 0.25, y - 2, x + dx * 0.98, top + 3);
  // anéis de osso
  g.fillStyle(OSSO_ESC, 0.55);
  for (let t = 0.25; t < 0.8; t += 0.27) { const yy = y - H * t, w = larg * (1 - t) * 0.9; g.fillRect(x + dx * t - w / 2, yy, w, 1.5); }
}

// ---------- BJ: lâminas de osso do chão ----------
const OC = { distancia: 40, passo: 32, quantidade: 5, cada: 4, altura: 48, faixa: 22, dano: 32, lanca: 200, sobe: 4, fica: 18, desce: 8 };

class OssosChao extends Base {
  constructor(L, g) {
    super(L, g, OC, 'ossosChao');
    const c = this.c, ch = this.scene.chao;
    this.y = ch ? Phaser.Math.Clamp(L.y, ch.yMin, ch.yMax) : L.y;
    this.laminas = Array.from({ length: c.quantidade }, (_, i) => ({ x: L.x + this.olhar * (c.distancia + i * c.passo), q0: i * c.cada, bateu: false, inc: (Math.random() - 0.5) * 0.3 }));
    this.atingidos = new Set();
    // Folha da Frente 1 (fx:kimi_ossos_chao, 144 px = fileira de 5 lâminas): uma folha a cada ~130 px da fila, na hora da 1ª lâmina dela
    this.folha = temFx(this.scene, 'fx:kimi_ossos_chao');
    if (this.folha) {
      const ini = c.distancia - 14, vao = (c.quantidade - 1) * c.passo + 28, n = Math.max(1, Math.round(vao / 130));
      this.folhas = Array.from({ length: n }, (_, j) => { const dx = ini + (j + 0.5) * vao / n; return { x: L.x + this.olhar * dx, q0: Math.max(0, Math.floor((dx - 72 - c.distancia) / c.passo)) * c.cada, feito: false }; });
    }
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, s = this.scene;
    this.q += dt * QPS;
    for (const f of this.folhas || []) if (!f.feito && this.q >= f.q0) {
      f.feito = true;
      tocarFx(s, 'fx:kimi_ossos_chao', f.x, this.y + 2, { ancora: 'base', flipX: this.olhar < 0, escala: Math.min(1.25, c.altura / 48), depth: PROF.LUTADORES + this.y + 1 });
    }
    for (const [i, b] of this.laminas.entries()) {
      if (!b.bateu && this.q >= b.q0 + c.sobe * 0.5) {
        b.bateu = true;
        if (!this.folha) tocarFx(s, 'fx:poeira', b.x, this.y + 2, { ancora: 'base', escala: 0.8, depth: PROF.LUTADORES + this.y + 2 });
        if (i === 0) tremer(s, 160, 0.006);
        for (const a of (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && !this.atingidos.has(a) && Math.abs(a.x - b.x) <= c.passo * 0.7 && Math.abs(a.y - this.y) <= c.faixa && (a.z ?? 0) < c.altura)) {
          this.atingidos.add(a);
          golpear(L, a, this.golpe('osso_chao', { tipoDano: 'fisico', dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 14, quebraDefesa: true, pausa: 6, fxAcerto: 'impacto' }), this.origem(L.x, L.y));
        }
      }
    }
    const fim = (c.quantidade - 1) * c.cada + c.sobe + c.fica + c.desce;
    if (this.q >= fim) return this.destruir();
    this.desenhar();
  }
  desenhar() {
    const c = this.c, g = this.gr.clear().setDepth(PROF.LUTADORES + this.y + 1);
    if (this.folha) return;   // a folha desenha as lâminas
    for (const [i, b] of this.laminas.entries()) {
      const qb = this.q - b.q0, fimB = c.sobe + c.fica + (c.quantidade - 1 - i) * c.cada;
      let k = Math.min(1, Math.max(0, qb / c.sobe));
      if (qb > fimB) k = Math.max(0, 1 - (qb - fimB) / c.desce);
      const h = c.altura * (0.75 + 0.25 * (i % 2)) * (1 + i * 0.06);
      lamina(g, b.x - this.olhar * 6, this.y - 3, h * 0.7, 12, k, b.inc - 0.15 * this.olhar);
      lamina(g, b.x, this.y, h, 16, k, b.inc + 0.12 * this.olhar);
    }
  }
}

// ---------- Secreto: Sawarabi no Mai ----------
const SW = { sobAlvos: true, atrasoMax: 36, largura: 600, passo: 22, fileiras: 3, velocidade: 14, altura: 120, faixa: 60, dano: 120, lanca: 330, sobe: 6, fica: 80, desce: 18 };

class Sawarabi extends Base {
  constructor(L, g) {
    super(L, g, SW, 'sawarabi');
    const c = this.c, s = this.scene, ch = s.chao;
    const cam = s.cameras.main, x0 = Math.min(L.x - c.largura / 2, cam.scrollX - 10), x1 = Math.max(L.x + c.largura / 2, cam.scrollX + cam.width + 10);
    const yMin = ch ? ch.yMin : L.y - 40, yMax = ch ? ch.yMax : L.y + 40;
    this.ossos = [];
    for (let f = 0; f < c.fileiras; f++) {
      const y = yMin + (yMax - yMin) * ((f + 0.5) / c.fileiras);
      for (let x = x0 + (f % 2) * c.passo / 2; x <= x1; x += c.passo) {
        if (Math.abs(x - L.x) < 18 && Math.abs(y - L.y) < 14) continue;   // não brota debaixo do Kimimaro
        const dist = Math.abs(x - L.x);
        this.ossos.push({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 10, q0: dist / c.velocidade, h: c.altura * (0.55 + Math.random() * 0.55), inc: (Math.random() - 0.5) * 0.35, larg: 14 + Math.random() * 10 });
      }
    }
    this.ossos.sort((a, b) => a.y - b.y);
    this.atingidos = new Set();
    this.fimOnda = Math.max(...this.ossos.map((o) => o.q0));
    // Folha da Frente 1 (fx:kimi_floresta, 300×200): moitas de ossos em 2 fileiras, a cada ~120 px, brotando quando a onda chega; seguram o
    // quadro cheio (3-4) até a floresta desabar
    this.folha = temFx(s, 'fx:kimi_floresta');
    if (this.folha) {
      this.moitas = [];
      // fileira de trás (atrás dos lutadores, maior) e da frente (rala e menor, para não esconder ninguém)
      for (const [fy, vao, e0, e1, desl] of [[0.02, 150, 0.8, 0.95, 0], [0.98, 230, 0.6, 0.72, 115]]) {
        const y = yMin + (yMax - yMin) * fy;
        for (let x = x0 + desl; x <= x1 + 60; x += vao) {
          if (Math.abs(x - L.x) < 60) continue;
          this.moitas.push({ x: x + (Math.random() - 0.5) * 24, y, q0: Math.abs(x - L.x) / c.velocidade, esc: e0 + Math.random() * (e1 - e0), feito: false });
        }
      }
    }
    // mapa todo: cada inimigo vivo (na tela ou fora dela) ganha a própria moita de ossos debaixo dos pés
    this.sob = c.sobAlvos ? (L.alvosCache || []).filter((a) => inimigoVivo(L, a)).map((a) => ({ a, q0: Math.min(c.atrasoMax, Math.abs(a.x - L.x) / c.velocidade), feito: false })) : [];
    if (!this.folha) for (const o of this.sob) for (let i = 0; i < 5; i++) this.ossos.push({ x: o.a.x + (i - 2) * 9, y: o.a.y + (i % 2) * 4 - 2, q0: o.q0, h: c.altura * (0.6 + Math.random() * 0.5), inc: (i - 2) * 0.12, larg: 14 + Math.random() * 8 });
    this.ossos.sort((a, b) => a.y - b.y);
    if (this.sob.length) this.fimOnda = Math.max(this.fimOnda, ...this.sob.map((o) => o.q0));
    tremer(s, 500, 0.012);
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, s = this.scene, q0 = this.q;
    this.q += dt * QPS;
    for (const o of this.sob) if (!o.feito && this.q >= o.q0) {
      o.feito = true;
      const a = o.a;
      if (this.folha) fxSegurado(s, 'fx:kimi_floresta', a.x, a.y + 4, { ancora: 'base', escala: 0.62, flipX: Math.random() < 0.5, segura: [3, 4], soltar: () => !this.vivo || this.q > this.fimOnda + c.sobe + c.fica, depth: PROF.LUTADORES + a.y + 1 });
      if (!inimigoVivo(L, a) || this.atingidos.has(a)) continue;
      this.atingidos.add(a);
      tocarFx(s, 'fx:impacto', a.x, a.y - 40, { depth: PROF.EFEITOS, escala: 1.1 });
      golpear(L, a, this.golpe('sawarabi', { tipoDano: 'fisico', dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 20, quebraDefesa: true, pausa: 10 }), this.origem(a.x, a.y + 1));
    }
    const raio = this.q * c.velocidade;   // até onde a onda chegou
    for (const a of (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && !this.atingidos.has(a) && Math.abs(a.x - L.x) <= raio && (a.z ?? 0) < c.altura * 0.8)) {
      this.atingidos.add(a);
      tocarFx(s, 'fx:impacto', a.x, a.y - 40, { depth: PROF.EFEITOS, escala: 1.1 });
      golpear(L, a, this.golpe('sawarabi', { tipoDano: 'fisico', dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 20, quebraDefesa: true, pausa: 10 }), this.origem(L.x, L.y));
    }
    if (Math.floor(q0 / 8) !== Math.floor(this.q / 8) && this.q < this.fimOnda) tremer(s, 140, 0.01);
    const fimTodos = this.fimOnda + c.sobe + c.fica;
    for (const m of this.moitas || []) if (!m.feito && this.q >= m.q0) {
      m.feito = true;
      fxSegurado(s, 'fx:kimi_floresta', m.x, m.y + 4, { ancora: 'base', escala: m.esc, flipX: Math.random() < 0.5, segura: [3, 4], soltar: () => !this.vivo || this.q > fimTodos, depth: PROF.LUTADORES + m.y + 1 });
    }
    if (this.q >= this.fimOnda + c.sobe + c.fica + c.desce + (this.folha ? 20 : 0)) return this.destruir();
    this.desenhar();
  }
  desenhar() {
    const c = this.c, g = this.gr.clear().setDepth(PROF.LUTADORES + (this.scene.chao?.yMax ?? this.dono.y + 40) + 2);
    if (this.folha) return;   // a folha desenha a floresta
    const fimTodos = this.fimOnda + c.sobe + c.fica;
    for (const o of this.ossos) {
      const qo = this.q - o.q0;
      let k = Math.min(1, Math.max(0, qo / c.sobe));
      if (this.q > fimTodos) k = Math.max(0, 1 - (this.q - fimTodos) / c.desce);
      lamina(g, o.x, o.y, o.h, o.larg, k, o.inc);
    }
  }
}

// ---------- FJ: Yanagi no Mai (visual) ----------
const YA = { raio: 44, ossos: 8, gira: 0.35 };

class Yanagi extends Base {
  constructor(L, g) { super(L, g, YA, 'yanagi'); }
  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS;
    if (!this.donoVivo() || !this.noGolpe()) return this.destruir();
    const c = this.c, L = this.dono, g = this.gr.clear().setDepth(PROF.LUTADORES + L.y + 2);
    const k = Math.min(1, this.q / 6), cx = L.x, cy = L.y - L.z - 46;
    for (let i = 0; i < c.ossos; i++) {
      const ang = this.q * c.gira + (i / c.ossos) * Math.PI * 2, r = c.raio * k;
      const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r * 0.5, dx = -Math.sin(ang) * 14, dy = Math.cos(ang) * 7;
      g.lineStyle(5, OSSO_ESC, 1).lineBetween(x - dx, y - dy, x + dx, y + dy);
      g.lineStyle(3, OSSO, 1).lineBetween(x - dx, y - dy, x + dx, y + dy);
      g.fillStyle(OSSO_BRILHO, 1).fillCircle(x + dx, y + dy, 1.5);
    }
  }
}

// ---------- Secreto do Selo 2: Tessenka no Mai: Hana (investida pelo mapa) ----------
const HN = { idas: 3, velocidade: 11, rx: 40, dano: 70, danoFinal: 120, lanca: 320, margem: 30, poeira: 6 };

class HanaInvestida extends Base {
  constructor(L, g) {
    super(L, g, HN, 'hanaInvestida');
    let [lo, hi] = L.limitesX?.() ?? [-Infinity, Infinity];
    const cam = this.scene.cameras?.main;   // inimigo (chefe) não tem limite: usa a tela
    if (!isFinite(lo)) lo = cam ? cam.scrollX + 12 : L.x - 320;
    if (!isFinite(hi)) hi = cam ? cam.scrollX + cam.width - 12 : L.x + 320;
    this.lo = lo + this.c.margem; this.hi = hi - this.c.margem;
    this.ida = 0; this.atingidos = new Set(); this.poeiraQ = 0;
    this.destino = L.olhar > 0 ? this.hi : this.lo;
    tremer(this.scene, 300, 0.014);
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, s = this.scene, q = dt * QPS;
    this.q += q;
    if (!this.donoVivo() || !this.noGolpe()) return this.destruir();
    const g = L.golpe;
    L.quadros = Math.min(L.quadros, g.inicio + g.ativo - 2);   // o ativo dura enquanto a broca corre (as passadas mandam no tempo)
    const dir = Math.sign(this.destino - L.x) || L.olhar;
    L.olhar = dir; this.olhar = dir;
    if (c.lacoQuadros && L.corpo?.anims) {   // `lacoQuadros: [de, ate]` (2026-12-16): a broca horizontal da tira repete esses quadros enquanto corre
      const an = L.corpo.anims.currentAnim, [de, ate] = c.lacoQuadros;
      if (an && an.frames.length > ate) { if (L.corpo.anims.isPlaying) L.corpo.anims.pause(); L.corpo.setFrame(an.frames[de + Math.floor(this.q * (an.frameRate || 14) / 60) % (ate - de + 1)].frame.name); }
    }
    const x0 = L.x;
    L.x += dir * c.velocidade * q;
    const chegou = dir > 0 ? L.x >= this.destino : L.x <= this.destino;
    if (chegou) L.x = this.destino;
    const xa = Math.min(x0, L.x) - c.rx, xb = Math.max(x0, L.x) + c.rx, ultima = this.ida === c.idas - 1;
    for (const a of L.alvosCache || []) {
      if (!inimigoVivo(L, a) || this.atingidos.has(a) || a.x < xa || a.x > xb) continue;
      this.atingidos.add(a);
      golpear(L, a, this.golpe(`hana${this.ida}`, ultima
        ? { tipoDano: 'fisico', dano: c.danoFinal, derruba: true, lanca: c.lanca, empurrao: 40, quebraDefesa: true, pausa: 10, tremor: 0.02, fxAcerto: 'impacto_forte' }
        : { tipoDano: 'fisico', dano: c.dano, empurrao: 0, atordoamento: 40, quebraDefesa: true, pausa: 5, fxAcerto: 'corte' }), this.origem(L.x, L.y));
    }
    if ((this.poeiraQ -= q) <= 0) { this.poeiraQ = c.poeira; tocarFx(s, 'fx:poeira', L.x - dir * 26, L.y + 1, { ancora: 'base', depth: PROF.LUTADORES + L.y - 1, flipX: dir < 0 }); }
    if (chegou) {
      tremer(s, 140, 0.01);
      if (++this.ida >= c.idas) {   // fim das passadas: vai para a recuperação
        L.quadros = Math.max(L.quadros, g.inicio + g.ativo);
        return this.destruir();
      }
      this.atingidos.clear();
      this.destino = this.destino === this.hi ? this.lo : this.hi;
    }
  }
}
