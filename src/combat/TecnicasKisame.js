// FRENTE 4 — Kisame (2026-12-14, nota kisame_para_frente4.md da Frente 1).
//
// `tubaroes: { quantidade 5, raio 80, raioY 26, atrasoEntre 3, vel 280, vida 36, alcanceBusca 170, dano 26, atordoamento 24, empurrao 22,
//   drenaChakra 4, derruba false }` (Goshokuzame): no tique `inicio` nascem `quantidade` tubarões (`fx:kisame_tubarao_agua`, laço, base)
//   em volta do Kisame (elipse raio × raioY, um a cada `atrasoEntre` quadros, num respingo). Cada um nada até o inimigo mais perto
//   (≤ alcanceBusca do ponto onde nasceu; sem inimigo, nada para fora), morde uma vez e some em `fx:kisame_respingo`. Duram `vida` quadros.
//
// `suiroSame: { alcance 200, max 3, duracao 150, tubaroes 4, orbitaX 62, orbitaY 22, intervalo 14, dano 12, drenaChakra 6, danoFinal 70,
//   lancaFinal 260, alphaEsfera 0.6, prende 3 }` (secreto Suirō Same Odori): prende até `max` inimigos à frente (≤ alcance) com `amarrado`,
//   cada um numa `fx:kisame_esfera` (alpha 0,6: o miolo da folha é opaco) com `tubaroes` tubarões nadando em volta. A cada `intervalo` quadros
//   um tubarão morde quem está dentro da esfera (rouba chakra). Em `duracao` quadros a esfera estoura (respingo grande) e o golpe final
//   derruba e lança. Sem ninguém no alcance, a esfera nasce vazia 110 px à frente e morde quem entrar. Interrompido, tudo some sem o final.
//
// Passiva da Samehada (`def.samehada: { devora: true, chakra 12 }` no data/golpes/kisame.json): defendendo de frente, projétil de chakra
//   (bola, onda, dragão, lobo, chama...) é comido: some sem dano e o Kisame ganha `chakra`. Shuriken, kunai, senbon, pedra, fio etc. não.
import { PROF, QPS, LARGURA, ALTURA } from '../core/constantes.js';
import { tocarFx, tremer } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

//
// `jato: { duracao 36, alcance 230, cresce 6, intervalo 9, dano 14, empurrao 16, empurraoFinal 46, drenaChakra 3, bocaX 50, bocaY 104,
//   alturaPonta 46, largura 22, espessura 26, fx "fx:kisame_jato" }` (o jato desce da boca até `alturaPonta` do chão no alcance cheio) (L da Fusão, Suikō: Mizu no Ya): feixe d'água reto saindo da BOCA, que cresce até
//   `alcance` em `cresce` quadros e dura `duracao`. A cada `intervalo` quadros acerta todos na linha (|dy| ≤ largura); o último toque
//   empurra mais. Com a folha `fx`, ela é esticada no comprimento e revelada por recorte; sem ela, feixe provisório em código.
//
// `dominio: { jorro 48, sobeDe 30, sobe 60, nado 96, passadas 6, passadaQ 16, pausa 7, desce 48, dano 34, danoFinal 80, faixa 30,
//   lancaFinal 240, prende 3.4, alphaAgua 0.3, margem 34 }` (secreto da Fusão, "Domínio do Tubarão", 2026-12-15, pedido do usuário):
//   o Kisame solta um jorro pela boca (`fx:kisame_jorro`), a água sobe do chão até o topo da tela (camada azul translúcida, superfície
//   `fx:kisame_superficie` emendada na horizontal e `fx:kisame_bolhas`) e prende quem está na tela (`amarrado`). Depois atravessa a tela
//   nadando (`tubarao_nado`, sem ela `correr`) em `passadas` idas e voltas, cada uma numa faixa de profundidade, deixando `fx:kisame_rastro`
//   e acertando quem ele cruza na faixa (±`faixa`); a última pega a tela inteira, derruba e lança. A água baixa e o golpe acaba.
//   A câmera fica travada enquanto dura. Sem as folhas, tudo é desenhado em código (provisório).
export const temTecnicaKisame = (g) => !!(g.tubaroes || g.suiroSame || g.jato || g.dominio);

export function tecnicaKisame(L, g) {
  if (g.tubaroes) L.projeteis.push(new Tubaroes(L, g));
  if (g.jato) L.projeteis.push(new Jato(L, g));
  if (g.dominio) L.projeteis.push(new Dominio(L, g));
  if (g.suiroSame) {
    for (const p of L.projeteis) if (p.suiroSame && p.vivo) p.destruir();
    L.projeteis.push(new SuiroSame(L, g));
  }
}

const FX_TUB = 'fx:kisame_tubarao_agua', FX_RESP = 'fx:kisame_respingo', FX_ESF = 'fx:kisame_esfera', FX_CHAKRA = 'fx:kisame_chakra_roubado';
const prende = (L, y) => { const ch = L.scene.chao; return ch ? Math.max(ch.yMin, Math.min(ch.yMax, y)) : y; };
const golpeDe = (g, tag, extra) => ({ nome: g.nome, tipoDano: 'jutsu', ganhoChakra: 0, pausa: 4, naoCopiavel: true, fxAcerto: false, ...extra, evento: `${g.evento}:${tag}` });

// ---------- Goshokuzame ----------
const TUB = { quantidade: 5, raio: 80, raioY: 26, atrasoEntre: 3, vel: 280, vida: 36, alcanceBusca: 170, dano: 26, atordoamento: 24, empurrao: 22, drenaChakra: 4, derruba: false };

class Tubaroes extends Base {
  constructor(L, g) {
    super(L, g, TUB, 'tubaroes');
    this.tubs = [];
    const c = this.c, n = c.quantidade;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i + 0.5) * (Math.PI * 2 / n);   // espalhados em volta (nenhum bem em cima do Kisame)
      const x = L.x + Math.cos(a) * c.raio * (Math.abs(Math.cos(a)) < 0.3 ? 0.6 : 1), y = prende(L, L.y + Math.sin(a) * c.raioY);
      this.tubs.push({ i, x, y, nasce: i * c.atrasoEntre, dir: Math.abs(Math.cos(a)) < 0.2 ? this.olhar : Math.sign(Math.cos(a)), spr: null, q: 0, fim: false, vx: 0, vy: 0, alvo: null });
    }
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    if (!this.donoVivo()) { this.destruir(); return; }
    const k = dt * QPS, c = this.c, L = this.dono, s = this.scene;
    this.q += k;
    let vivos = 0;
    for (const t of this.tubs) {
      if (t.fim) continue;
      vivos++;
      if (this.q < t.nasce) continue;
      if (!t.spr) {
        tocarFx(s, FX_RESP, t.x, t.y + 2, { ancora: 'base', escala: 0.6, depth: PROF.LUTADORES + t.y + 1 });
        t.spr = tocarFx(s, FX_TUB, t.x, t.y, { ancora: 'base', laco: true, flipX: t.dir < 0, depth: PROF.LUTADORES + t.y });
        let melhor = null, dm = c.alcanceBusca;
        for (const a of alvos || []) { if (!inimigoVivo(L, a)) continue; const d = Math.hypot(a.x - t.x, (a.y - t.y) * 2); if (d <= dm) { dm = d; melhor = a; } }
        t.alvo = melhor;
      }
      t.q += k;
      if (t.alvo && inimigoVivo(L, t.alvo)) {
        const dx = t.alvo.x - t.x, dy = t.alvo.y - t.y, d = Math.hypot(dx, dy) || 1;
        t.vx = dx / d * c.vel; t.vy = dy / d * c.vel * 0.6;
      } else { t.vx = t.dir * c.vel; t.vy = 0; }
      t.x += t.vx * dt; t.y = prende(L, t.y + t.vy * dt);
      if (Math.abs(t.vx) > 4) t.dir = Math.sign(t.vx);
      t.spr?.setPosition(Math.round(t.x), Math.round(t.y)).setDepth(PROF.LUTADORES + t.y).setFlipX(t.dir < 0);
      let mordeu = false;
      for (const a of alvos || []) {
        if (!inimigoVivo(L, a) || Math.abs(a.x - t.x) > 34 || Math.abs(a.y - t.y) > 18 || (a.z ?? 0) > 60) continue;
        golpear(L, a, golpeDe(this.g, 't' + t.i, { dano: c.dano, atordoamento: c.atordoamento, empurrao: c.empurrao, drenaChakra: c.drenaChakra, derruba: c.derruba, pausa: 4 }));
        mordeu = true; break;
      }
      if (mordeu || t.q >= c.vida) this.sumir(t, mordeu);
    }
    if (!vivos) this.destruir();
  }

  sumir(t, mordeu) {
    t.fim = true;
    if (t.spr?.active) t.spr.destroy();
    t.spr = null;
    tocarFx(this.scene, FX_RESP, t.x, t.y + 2, { ancora: 'base', escala: mordeu ? 0.9 : 0.6, depth: PROF.LUTADORES + t.y + 1 });
    if (mordeu) tremer(this.scene, 120, 0.004);
  }

  destruir() { for (const t of this.tubs || []) { if (t.spr?.active) t.spr.destroy(); t.spr = null; } super.destruir(); }
}

// ---------- Jato d'água da Fusão ----------
const JATO = { duracao: 36, alcance: 230, cresce: 6, intervalo: 9, dano: 14, empurrao: 16, empurraoFinal: 46, drenaChakra: 3, bocaX: 50, bocaY: 104, alturaPonta: 46, largura: 22, espessura: 26, fx: 'fx:kisame_jato' };

class Jato extends Base {
  constructor(L, g) {
    super(L, g, JATO, 'jato');
    this.toques = 0; this.proximo = 0;
    const s = this.scene, c = this.c;
    if (s.textures.exists(c.fx)) {
      this.spr = tocarFx(s, c.fx, 0, 0, { laco: true, depth: PROF.EFEITOS, flipX: this.olhar < 0 });
      if (this.spr) { this.spr.setOrigin(this.olhar < 0 ? 1 : 0, 0.5); this.sprs.push(this.spr); }
    }
    this.gr.setDepth(PROF.EFEITOS);
  }

  boca() { const L = this.dono; return [L.x + this.olhar * this.c.bocaX, L.y - (L.z ?? 0) - this.c.bocaY]; }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    if (!this.donoVivo() || !this.noGolpe()) { this.destruir(); return; }
    const c = this.c, L = this.dono, k = dt * QPS;
    this.q += k;
    if (this.q >= c.duracao) { this.destruir(); return; }
    const comp = c.alcance * Math.min(1, (this.q + 1) / c.cresce), [bx, by] = this.boca();
    this.desenhar(bx, by, comp, (c.bocaY - c.alturaPonta) * comp / c.alcance);
    if (this.q < this.proximo) return;
    this.proximo += c.intervalo;
    const ultimo = this.proximo + c.intervalo > c.duracao;
    let acertou = false;
    for (const a of alvos || []) {
      const dx = (a.x - bx) * this.olhar;
      if (!inimigoVivo(L, a) || dx < -14 || dx > comp + 10 || Math.abs(a.y - L.y) > c.largura || (a.z ?? 0) > c.bocaY + 30) continue;
      golpear(L, a, golpeDe(this.g, 'j' + this.toques, { dano: c.dano, atordoamento: 18, empurrao: ultimo ? c.empurraoFinal : c.empurrao, drenaChakra: c.drenaChakra, pausa: 3 }));
      tocarFx(this.scene, FX_RESP, a.x - this.olhar * 8, a.y + 2, { ancora: 'base', escala: 0.55, depth: PROF.LUTADORES + a.y + 1 });
      acertou = true;
    }
    this.toques++;
    if (acertou) tremer(this.scene, 90, 0.003);
  }

  desenhar(bx, by, comp, desce) {
    const c = this.c, o = this.olhar;
    if (this.spr?.active) {
      const fw = this.spr.frame.realWidth || this.spr.width;
      this.spr.setPosition(Math.round(bx), Math.round(by)).setScale(Math.hypot(comp, desce) / fw, 1).setAngle(o * Math.atan2(desce, comp) * 180 / Math.PI);
      return;
    }
    const g = this.gr, e = c.espessura, t = this.q;
    g.clear();
    let x1 = 0; const onda = (i) => Math.sin(t * 0.9 + i * 0.7) * 2;
    // desenha em coordenadas locais (feixe reto) e inclina o Graphics para a ponta descer
    g.setPosition(bx, by).setAngle(o * Math.atan2(desce, comp) * 180 / Math.PI); bx = 0; by = 0;
    x1 = o * Math.hypot(comp, desce);
    // corpo do jato (azul), miolo claro e espuma na ponta
    g.fillStyle(0x1f5fb8, 0.9); g.fillTriangle(bx, by - e * 0.25, x1, by - e / 2 + onda(1), x1, by + e / 2 + onda(2)); g.fillTriangle(bx, by - e * 0.25, bx, by + e * 0.25, x1, by + e / 2 + onda(2));
    g.fillStyle(0x4fa8f0, 0.95); g.fillTriangle(bx, by - e * 0.15, x1, by - e * 0.3 + onda(3), x1, by + e * 0.3 + onda(4)); g.fillTriangle(bx, by - e * 0.15, bx, by + e * 0.15, x1, by + e * 0.3 + onda(4));
    g.fillStyle(0xe6f6ff, 0.95); g.fillRect(Math.min(bx, x1), by - 2 + onda(5) * 0.5, Math.abs(x1 - bx) * 0.9, 3);
    g.fillStyle(0xffffff, 0.9);
    for (let i = 0; i < 6; i++) { const r = 3 + ((i * 7 + Math.floor(t)) % 4); g.fillCircle(x1 + o * (Math.sin(t + i) * 6 + 2), by + (i - 2.5) * e * 0.22, r); }
    g.fillStyle(0xbfe8ff, 0.9); g.fillCircle(bx, by, e * 0.22);
  }
}

// ---------- Suirō Same Odori (secreto) ----------
const SUIRO = { alcance: 200, max: 3, duracao: 150, tubaroes: 4, orbitaX: 62, orbitaY: 22, intervalo: 14, dano: 12, drenaChakra: 6, danoFinal: 70, lancaFinal: 260, alphaEsfera: 0.6, prende: 3, altura: 56 };

class SuiroSame extends Base {
  constructor(L, g) {
    super(L, g, SUIRO, 'suiroSame');
    this.suiroSame = true; this.esferas = []; this.mordidas = 0; this.acabou = false;
    const c = this.c;
    const alvos = (L.alvosCache || this.scene.inimigos || []).filter((a) => {
      const dx = (a.x - L.x) * L.olhar;
      return inimigoVivo(L, a) && dx >= -20 && dx <= c.alcance && Math.abs(a.y - L.y) <= 50;
    }).sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x)).slice(0, c.max);
    const centros = alvos.length ? alvos.map((a) => ({ a, x: a.x, y: a.y })) : [{ a: null, x: L.x + L.olhar * 110, y: L.y }];
    centros.forEach((e, i) => {
      if (e.a) golpear(L, e.a, golpeDe(g, 'p' + i, { dano: 4, empurrao: 0, status: [{ tipo: 'amarrado', duracao: c.prende }], pausa: 6 }));
      e.esf = tocarFx(this.scene, FX_ESF, e.x, e.y - c.altura, { laco: true, depth: PROF.LUTADORES + e.y + 1 });
      e.esf?.setAlpha(0).setScale(0.3);
      e.tubs = [];
      for (let j = 0; j < c.tubaroes; j++) e.tubs.push(tocarFx(this.scene, FX_TUB, e.x, e.y, { ancora: 'base', laco: true, escala: 0.8, depth: PROF.LUTADORES + e.y }));
      this.esferas.push(e);
    });
    tocarFx(this.scene, FX_RESP, this.esferas[0].x, this.esferas[0].y + 2, { ancora: 'base', escala: 1.3, depth: PROF.LUTADORES + this.esferas[0].y + 2 });
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    if (!this.donoVivo() || (!this.noGolpe() && this.q < this.c.duracao)) { this.destruir(); return; }   // interrompido: some sem o final
    const k = dt * QPS, c = this.c, L = this.dono;
    this.q += k;
    const abre = Math.min(1, this.q / 10);
    for (const e of this.esferas) {
      if (e.a && e.a.vivo && !e.a.removido) { e.x = e.a.x; e.y = e.a.y; }
      e.esf?.setPosition(Math.round(e.x), Math.round(e.y - c.altura)).setAlpha(c.alphaEsfera * abre).setScale(0.3 + 0.7 * abre).setDepth(PROF.LUTADORES + e.y + 1);
      e.tubs.forEach((spr, j) => {
        if (!spr?.active) return;
        const th = this.q * 0.09 + j * Math.PI * 2 / c.tubaroes, vx = -Math.sin(th);
        const sx = e.x + Math.cos(th) * c.orbitaX * abre, sy = e.y + Math.sin(th) * c.orbitaY;
        spr.setPosition(Math.round(sx), Math.round(sy - c.altura + 22 + Math.sin(th * 2) * 10)).setFlipX(vx < 0)
          .setDepth(PROF.LUTADORES + e.y + (Math.sin(th) > 0 ? 2 : -1)).setAlpha(abre);
      });
    }
    // mordidas: uma a cada `intervalo` quadros em quem está dentro de cada esfera
    while (this.q >= 10 + (this.mordidas + 1) * c.intervalo && 10 + (this.mordidas + 1) * c.intervalo < c.duracao) {
      this.mordidas++;
      for (const [i, e] of this.esferas.entries()) {
        for (const a of alvos || []) {
          if (!inimigoVivo(L, a) || Math.abs(a.x - e.x) > c.orbitaX - 8 || Math.abs(a.y - e.y) > 26) continue;
          if (golpear(L, a, golpeDe(this.g, `m${this.mordidas}e${i}`, { dano: c.dano, empurrao: 0, drenaChakra: c.drenaChakra, pausa: 3 }))) {
            tocarFx(this.scene, FX_CHAKRA, a.x - L.olhar * 10, a.y - 50, { flipX: L.olhar < 0, escala: 0.6, depth: PROF.EFEITOS });
          }
        }
      }
      tremer(this.scene, 90, 0.003);
    }
    if (this.q >= c.duracao && !this.acabou) this.estourar(alvos);
  }

  estourar(alvos) {
    this.acabou = true;
    const c = this.c, L = this.dono;
    for (const [i, e] of this.esferas.entries()) {
      tocarFx(this.scene, FX_RESP, e.x, e.y + 2, { ancora: 'base', escala: 1.8, depth: PROF.LUTADORES + e.y + 2 });
      for (const a of alvos || []) {
        if (!inimigoVivo(L, a) || Math.abs(a.x - e.x) > c.orbitaX + 10 || Math.abs(a.y - e.y) > 30) continue;
        a.status?.remover?.('amarrado', false);
        golpear(L, a, golpeDe(this.g, 'f' + i, { dano: c.danoFinal, derruba: true, lanca: c.lancaFinal, empurrao: 40, empurraRadial: false, pausa: 10, tremor: 0.012 }));
      }
    }
    tremer(this.scene, 260, 0.014);
    this.destruir();
  }

  destruir() {
    for (const e of this.esferas || []) { if (e.esf?.active) e.esf.destroy(); for (const s of e.tubs || []) if (s?.active) s.destroy(); }
    this.esferas = [];
    super.destruir();
  }
}

// ---------- Domínio do Tubarão (secreto da Fusão) ----------
const DOM = { jorro: 48, sobeDe: 30, sobe: 60, nado: 96, passadas: 6, passadaQ: 16, pausa: 7, desce: 48, dano: 34, danoFinal: 80, faixa: 30,
  lancaFinal: 240, prende: 3.4, alphaAgua: 0.5, margem: 34, bocaX: 4, bocaY: 141, topo: 10, corAgua: 0x013397, escalaJorro: 1.3, giroJorro: 8, rastroY: 62, cauda: 80 };
const FX_JORRO = 'fx:kisame_jorro', FX_SUP = 'fx:kisame_superficie', FX_BOLHAS = 'fx:kisame_bolhas', FX_RASTRO = 'fx:kisame_rastro';
const FAIXAS = [0.25, 0.8, 0.5, 0.1, 0.9, 0.5];

class Dominio extends Base {
  constructor(L, g) {
    super(L, g, DOM, 'dominio');
    const s = this.scene, c = this.c, cam = s.cameras.main;
    this.dominio = true; this.nivel = 0; this.presos = false; this.pass = -1; this.bolhas = []; this.bolhaQ = 0; this.rastro = null; this.feito = new Set();
    this.trava0 = s.travaCamera; if ('travaCamera' in s) s.travaCamera = cam.scrollX;
    this.cx = cam.scrollX; this.x0 = L.x; this.y0 = L.y;
    this.gr.setScrollFactor(0).setDepth(PROF.EFEITOS - 1);              // água (tela)
    this.gr2 = s.add.graphics().setDepth(PROF.EFEITOS);                 // jorro e rastro provisórios (mundo)
    this.agua = s.add.rectangle(0, ALTURA, LARGURA, ALTURA, this.sup0() ? c.corAgua : 0x2a74d6, this.sup0() ? c.alphaAgua : 0.3).setOrigin(0, 1).setScrollFactor(0).setDepth(PROF.EFEITOS - 2);
    this.agua.height = 0; this.agua.setSize(LARGURA, 0);
    this.sup = [];
    if (s.textures.exists(FX_SUP)) {
      const fw = s.textures.getFrame(FX_SUP, 0)?.width || 128;
      for (let x = 0, i = 0; x < LARGURA + fw; x += fw, i++) {   // cópias lado a lado alternando flipX (a emenda não aparece)
        const sp = tocarFx(s, FX_SUP, x, ALTURA, { laco: true, depth: PROF.EFEITOS - 1, flipX: i % 2 === 1 });
        if (sp) { sp.setOrigin(0, 0).setScrollFactor(0).setAlpha(c.alphaAgua); this.sup.push(sp); this.sprs.push(sp); }
      }
      this.supAlt = s.textures.getFrame(FX_SUP, 0)?.height || 40;
    }
    if (!L.formaTemAnim('secreto')) L.tocar('jutsu');   // a tira do golpe já é tubarao_secreto (segura o rugido pelo seguraTira)
    if (s.textures.exists(FX_JORRO)) { this.jorroSpr = this.fx(FX_JORRO, ...this.boca(), { laco: true, ancora: 'base', escala: c.escalaJorro, depth: PROF.EFEITOS }); }
    L.invencivel = Math.max(L.invencivel || 0, 400);
  }

  sup0() { return this.scene.textures.exists(FX_SUP); }
  boca() { const L = this.dono; return [L.x + this.olhar * this.c.bocaX, L.y - (L.z ?? 0) - this.c.bocaY]; }
  faixaY(i) { const ch = this.scene.chao || { yMin: this.y0 - 40, yMax: this.y0 + 40 }; return ch.yMin + (ch.yMax - ch.yMin) * FAIXAS[i % FAIXAS.length]; }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    if (!this.donoVivo() || !this.noGolpe()) { this.destruir(); return; }
    const c = this.c, L = this.dono, s = this.scene, k = dt * QPS, q0 = this.q;
    this.q += k;
    const q = this.q, fimNado = c.nado + c.passadas * (c.passadaQ + c.pausa), fim = fimNado + c.desce;
    // a) jorro pela boca
    this.gr2.clear();
    if (q < c.jorro) {
      const [bx, by] = this.boca();
      if (this.jorroSpr?.active) this.jorroSpr.setPosition(Math.round(bx), Math.round(by)).setAngle(this.olhar * Math.sin(q * 0.25) * c.giroJorro);
      else {
        const alto = Math.min(1, q / 10) * (by - s.cameras.main.scrollY + 20);
        this.gr2.fillStyle(0x3d8fe6, 0.85).fillRect(bx - 7, by - alto, 14, alto);
        this.gr2.fillStyle(0xd9f1ff, 0.9).fillRect(bx - 2, by - alto, 4, alto);
        for (let i = 0; i < 5; i++) this.gr2.fillStyle(0xffffff, 0.9).fillCircle(bx + Math.sin(q * 0.8 + i * 2) * 10, by - alto + i * 6, 4);
      }
    } else if (this.jorroSpr?.active) { this.jorroSpr.destroy(); this.jorroSpr = null; }
    // b) a água sobe / d) baixa
    const sobe = Math.min(1, Math.max(0, (q - c.sobeDe) / c.sobe)), baixa = Math.min(1, Math.max(0, (q - fimNado) / c.desce));
    this.nivel = sobe * (1 - baixa);
    this.desenharAgua(k);
    if (!this.presos && sobe >= 1) {
      this.presos = true;
      for (const a of this.naTela(alvos)) golpear(L, a, golpeDe(this.g, 'preso', { dano: 2, empurrao: 0, status: [{ tipo: 'amarrado', duracao: c.prende }], pausa: 4 }));
    }
    // c) passadas a nado
    if (q >= c.nado && q < fimNado) this.nadar(q, q0, alvos);
    else if (q >= fimNado && this.pass >= 0) { this.pass = -1; L.tocar('parado'); }
    if (q >= fim) { this.destruir(); const g = L.golpe; if (this.noGolpe() && g) L.quadros = Math.max(L.quadros, g.inicio + g.ativo); }
  }

  naTela(alvos) { const cam = this.scene.cameras.main; return (alvos || []).filter((a) => inimigoVivo(this.dono, a) && a.x >= cam.scrollX - 10 && a.x <= cam.scrollX + LARGURA + 10); }

  nadar(q, q0, alvos) {
    const c = this.c, L = this.dono, s = this.scene, per = c.passadaQ + c.pausa;
    const i = Math.min(c.passadas - 1, Math.floor((q - c.nado) / per)), t = (q - c.nado - i * per) / c.passadaQ;
    const lo = this.cx + c.margem, hi = this.cx + LARGURA - c.margem, dir = (i % 2 === 0 ? 1 : -1) * this.olhar;
    const xa = dir > 0 ? lo : hi, xb = dir > 0 ? hi : lo, y = this.faixaY(i), ultimo = i === c.passadas - 1;
    if (i !== this.pass) {   // nova passada: mergulha na faixa
      this.pass = i; this.feito.clear(); L.olhar = dir; L.y = y; L.x = xa;
      L.tocar(L.formaTemAnim('nado') ? 'nado' : 'correr');
      tocarFx(s, FX_RESP, xa, y + 2, { ancora: 'base', escala: 0.8, depth: PROF.LUTADORES + y + 1 });
      if (this.rastro?.active) this.rastro.destroy();
      this.rastro = s.textures.exists(FX_RASTRO) ? tocarFx(s, FX_RASTRO, xa, y - c.rastroY, { flipX: dir < 0, depth: PROF.LUTADORES + y - 1 }) : null;
      if (this.rastro) { this.rastro.setOrigin(dir > 0 ? 1 : 0, 0.5); this.sprs.push(this.rastro); }   // a ponta grossa (direita da folha) colada na cauda
    }
    const xAnt = L.x;
    if (t <= 1) L.x = xa + (xb - xa) * Math.min(1, t);
    if (this.rastro?.active) this.rastro.setPosition(Math.round(L.x - dir * c.cauda), Math.round(y - c.rastroY)).setAlpha(t <= 1 ? 1 : Math.max(0, 1 - (t - 1) * 3));
    else if (t <= 1.4) {   // rastro provisório: faixa d'água do começo da passada até ele
      const a = t <= 1 ? 0.8 : Math.max(0, 0.8 - (t - 1) * 2);
      this.gr2.fillStyle(0x7fc4ff, a * 0.6).fillRect(Math.min(xa, L.x), y - 52, Math.abs(L.x - xa), 22);
      this.gr2.fillStyle(0xffffff, a).fillRect(Math.min(xa, L.x), y - 42, Math.abs(L.x - xa), 3);
    }
    if (t > 1) return;
    const [m0, m1] = [Math.min(xAnt, L.x) - 30, Math.max(xAnt, L.x) + 30];
    for (const a of alvos || []) {
      if (!inimigoVivo(L, a) || this.feito.has(a) || a.x < m0 || a.x > m1 || (!ultimo && Math.abs(a.y - y) > c.faixa)) continue;
      this.feito.add(a);
      if (ultimo) a.status?.remover?.('amarrado', false);
      golpear(L, a, golpeDe(this.g, `n${i}`, ultimo ? { dano: c.danoFinal, derruba: true, lanca: c.lancaFinal, empurrao: 50, pausa: 10, tremor: 0.014 }
        : { dano: c.dano, empurrao: 0, atordoamento: 20, drenaChakra: 4, pausa: 4 }));
      if (ultimo) tocarFx(s, FX_RESP, a.x, a.y + 2, { ancora: 'base', escala: 1.4, depth: PROF.LUTADORES + a.y + 1 });
      else if (!tocarFx(s, 'fx:kisame_mordida', a.x, a.y - 50, { flipX: dir < 0, depth: PROF.EFEITOS })) tocarFx(s, FX_RESP, a.x, a.y + 2, { ancora: 'base', escala: 0.8, depth: PROF.LUTADORES + a.y + 1 });
      tremer(s, ultimo ? 240 : 100, ultimo ? 0.012 : 0.005);
    }
  }

  desenharAgua(k) {
    const c = this.c, h = this.nivel * (ALTURA - c.topo), topo = ALTURA - h, g = this.gr, t = this.q, sa = this.sup.length ? this.supAlt : 0;
    this.agua.setSize(LARGURA, Math.max(0, h - sa)).setPosition(0, ALTURA).setVisible(h - sa > 0.5);   // o retângulo começa no pé da faixa da superfície
    g.clear();
    if (h <= 0.5) { this.sup.forEach((sp) => sp.setVisible(false)); this.bolhas.forEach((b) => b.spr?.destroy()); this.bolhas = []; return; }
    if (this.sup.length) this.sup.forEach((sp) => sp.setVisible(true).setY(Math.round(topo)));
    else {   // superfície provisória: linha ondulada clara
      g.fillStyle(0xbfe6ff, 0.85);
      for (let x = 0; x < LARGURA; x += 4) g.fillRect(x, Math.round(topo + Math.sin(x * 0.05 + t * 0.15) * 3) - 2, 4, 3);
      g.fillStyle(0x1d5fb8, 0.35).fillRect(0, topo + 4, LARGURA, 6);
    }
    // bolhas subindo
    if ((this.bolhaQ -= k) <= 0 && this.nivel > 0.2) {
      this.bolhaQ = this.scene.textures.exists(FX_BOLHAS) ? 14 : 4;
      const x = Math.random() * LARGURA, y = ALTURA - 10;
      const spr = this.scene.textures.exists(FX_BOLHAS) ? tocarFx(this.scene, FX_BOLHAS, x, y, { laco: true, depth: PROF.EFEITOS - 1 }) : null;
      spr?.setScrollFactor(0);
      this.bolhas.push({ x, y, v: 40 + Math.random() * 50, r: 1.5 + Math.random() * 2.5, spr });
    }
    for (const b of this.bolhas) {
      b.y -= b.v * k / QPS; b.x += Math.sin(b.y * 0.08) * 0.3;
      if (b.spr?.active) b.spr.setPosition(Math.round(b.x), Math.round(b.y));
      else g.lineStyle(1, 0xe6f6ff, 0.8).strokeCircle(b.x, b.y, b.r);
    }
    this.bolhas = this.bolhas.filter((b) => { const vivo = b.y > topo + (b.spr ? 40 + sa : 4); if (!vivo) b.spr?.destroy(); return vivo; });
  }

  destruir() {
    const s = this.scene;
    if (this.vivo && 'travaCamera' in s) s.travaCamera = this.trava0 ?? null;
    this.bolhas?.forEach((b) => b.spr?.destroy()); this.bolhas = [];
    this.agua?.destroy(); this.agua = null; this.gr2?.destroy(); this.gr2 = null;
    super.destruir();
  }
}

// ---------- Passiva: a Samehada come projétil de chakra na defesa ----------
const FISICOS = new Set(['shuriken', 'kunai', 'fuuma', 'senbon', 'pedra', 'fio', 'arpao', 'clone', 'teia']);

export function devoraProjetil(alvo, P) {
  const c = alvo?.def?.samehada;
  if (!c?.devora || alvo.estado !== 'defesa' || P.entidade || FISICOS.has(P.forma)) return false;
  const lado = Math.sign(P.x - alvo.x) || -(P.olhar || 1);
  if (lado !== alvo.olhar) return false;                       // só de frente (a espada na frente)
  alvo.ganharChakra?.(c.chakra ?? 12);
  tocarFx(alvo.scene, FX_CHAKRA, alvo.x + alvo.olhar * 44, alvo.y - (alvo.z ?? 0) - 62, { flipX: alvo.olhar < 0, depth: PROF.EFEITOS });
  tocarFx(alvo.scene, FX_RESP, P.x, alvo.y + 2, { ancora: 'base', escala: 0.5, depth: PROF.LUTADORES + alvo.y + 1 });
  alvo.aplicarPausa?.(3);
  return true;
}
