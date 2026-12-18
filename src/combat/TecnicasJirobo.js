// FRENTE 4 — Jirōbō (Quarteto do Som), 2026-12-15. Técnicas de terra com desenho PROVISÓRIO em código (Graphics marrom),
// até a Frente 1 trazer as folhas do ChatGPT. Quando existirem, cada bloco aceita `fx` (chave da folha) e deixa de desenhar.
//
// `domo: { alcance 170, faixa 30, duracao 120, intervalo 20, drena 5, danoFim 26, raio 30, altura 64, fx? }` (U, Doton: Domo):
//   no tique `inicio`, o inimigo mais perto à frente (até `alcance`, |dy| ≤ `faixa`) fica `amarrado` e a cúpula de terra sobe em volta dele.
//   A cada `intervalo` quadros rouba `drena` de chakra (o Jirōbō ganha o mesmo). Depois de `duracao` quadros a cúpula desaba: `danoFim`.
//   Sem alvo, a terra sobe vazia `alcance`/2 à frente e desmancha. Não depende do golpe continuar (é jutsu solto).
//
// `muralha: { alcance 300, faixa 44, sobe 12, fecha 18, abre 78, dano 95, drena 30, cura 0.08, lanca 140, altura 96, largura 30 }`
//   (secreto Muralha que Engole): duas muralhas sobem dos dois lados do alvo (`abre` px) e o prendem; em `fecha` quadros se fecham
//   como mandíbula e esmagam todo inimigo entre elas: dano, chakra roubado (`drena`) e o Jirōbō cura `cura` da vida máx.
//
// `golem: { alcance 280, faixa 44, sobe 14, puxa 16, frente 50, socos [20,26,32,38,44], dano 16, final 56, danoFinal 85, lancaFinal 300 }`
//   (secreto 2, Prisão do Golem): o golem de terra sobe no alvo, o agarra e o traz para `frente` px do Jirōbō; cada tique de `socos`
//   (contados do nascimento) é um acerto da rajada e o `final` é o martelo, que derruba, lança e faz o golem desabar.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer, fxSegurado, temFx } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

//
// Rodada 2 (2026-12-15, pedidos do usuário):
// - Domo enorme: `raio` grande prende TODO inimigo dentro da cúpula (não só o alvo) e suga o chakra de cada um (`escalaFolha` da folha).
// - `lancaTerra: { x 30, sobe 16, segura 8, alcance 320, padrao 180, voo 22, arco 70, raio 44, faixa 28, dano 40, lanca 240, escala 1.7 }`
//   (CJ, Lança de Terra): um bloco grande sobe do chão junto da mão do Jirōbō, fica erguido `segura` quadros e é arremessado em arco
//   no inimigo mais perto à frente (até `alcance`; sem alvo cai a `padrao` px). Na queda acerta quem estiver a `raio`/`faixa` do ponto.
// - `pedraGigante: { sobe 40, ergue 20, voo 26, largura 560, altura 300, dano 150, lanca 360, depois 40 }` (secreto do Selo 2, no lugar da
//   Prisão do Golem): o Jirōbō arranca do chão uma pedra do tamanho do mapa, ergue sobre a cabeça e arremessa; ela cai cobrindo a tela
//   inteira e acerta todo inimigo da tela (quebra a defesa, derruba e lança). Desenho em código até a folha `fx:jiro_pedra_gigante`.

// Rodada 6 (2026-12-16, folhas novas da Frente 1):
// - `fioDreno: { alcance 80, faixa 26 }` (L, Absorção): enquanto o golpe está ativo, o fio fx:jiro_drenar liga o alvo agarrado ao Jirōbō.
// - `lancaTerra.dasMaos: true`: a laje já está desenhada na tira; o projétil nasce nas mãos (`x`, `alturaMao`) direto em voo, sem subir do chão.
//   Na queda: fx:jiro_laje_quebra + fx:jiro_impacto.
// - `muralha.tremores: n`, `muralha.antecipa`: n folhas fx:jiro_tremor espalhadas pelo chão da tela (no tapa e no esmagamento);
//   `antecipa` = quantos quadros antes do esmagamento a folha solta o quadro segurado (para o quadro de impacto bater com o dano).
// - `pedraGigante.dasMaos: { x, alt, larg }`: a rocha está na tira até o arremesso; a fase 'voo' começa já no tique `inicio` a partir da
//   rocha desenhada (centro x/alt relativos ao pé, largura `larg`) e cresce até o tamanho do mapa. `tremores: n` no chão ao cair.
export const temTecnicaJirobo = (g) => !!(g.domo || g.muralha || g.golem || g.lancaTerra || g.pedraGigante || g.fioDreno);

const IMPACTO = (s) => (temFx(s, 'fx:jiro_impacto') ? 'jiro_impacto' : 'impacto');

// fx:jiro_tremor espalhados pelo chão visível (n folhas, uma a cada `passo` ms)
function tremoresTela(s, n, escala = 1, passo = 50) {
  if (!n || !temFx(s, 'fx:jiro_tremor')) return;
  const cam = s.cameras.main, ch = s.chao || { yMin: 200, yMax: 320 };
  for (let i = 0; i < n; i++) {
    const x = cam.scrollX + (i + 0.5) * cam.width / n + (Math.random() - 0.5) * 40, y = ch.yMin + 10 + Math.random() * (ch.yMax - ch.yMin - 10);
    const toca = () => tocarFx(s, 'fx:jiro_tremor', x, y, { ancora: 'base', escala, depth: PROF.LUTADORES + y - 2, som: i === 0, flipX: i % 2 === 1 });
    i ? s.time.delayedCall(i * passo, toca) : toca();
  }
}

export function tecnicaJirobo(L, g) {
  if (g.domo) L.projeteis.push(new Domo(L, g));
  if (g.muralha) L.projeteis.push(new Muralha(L, g));
  if (g.golem) L.projeteis.push(new Golem(L, g));
  if (g.lancaTerra) L.projeteis.push(new LancaTerra(L, g));
  if (g.pedraGigante) L.projeteis.push(new PedraGigante(L, g));
  if (g.fioDreno) L.projeteis.push(new FioDreno(L, g));
}

// ---------- L: Absorção de Chakra (fio do alvo agarrado até o Jirōbō) ----------
class FioDreno extends Base {
  constructor(L, g) { super(L, g, { alcance: 80, faixa: 26 }, 'fioDreno'); }
  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS;
    if (!this.donoVivo() || !this.noGolpe() || this.q > (this.g.ativo ?? 40)) return this.destruir();
    const a = alvoAFrente(this.dono, this.c.alcance, this.c.faixa, 10);
    if (!a) { this.dreno?.setVisible(false); return; }
    this.dreno?.setVisible(true);
    fiosChakra(this, a, Math.min(1, this.q / 6));
  }
}

const TERRA = 0x7a5a3a, SOMBRA = 0x4e3824, LUZ = 0xa8845a, RACHA = 0x2e2016;

function alvoAFrente(L, alcance, faixa, atras = 10) {
  return (L.alvosCache || []).filter((a) => {
    const dx = (a.x - L.x) * (L.olhar || 1);
    return inimigoVivo(L, a) && dx >= -atras && dx <= alcance && Math.abs(a.y - L.y) <= faixa;
  }).sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0] || null;
}

function roubarChakra(L, a, n) {
  if (!a || a.chakra == null) return 0;
  const tirou = Math.min(a.chakra, n);
  a.chakra -= tirou; a.emitirChakra?.();
  if (L.chakra != null) { L.chakra = Math.min(L.chakraMax ?? L.chakra, L.chakra + n); L.emitirChakra?.(); }
  return tirou;
}

// faíscas verdes do chakra indo do alvo para o Jirōbō
function fiosChakra(ent, a, k) {
  const L = ent.dono, g = ent.gr;
  if (temFx(ent.scene, 'fx:jiro_drenar')) {   // folha da Frente 1: fio azul que corre da esquerda (cauda) para a direita; espicha do alvo ao Jirōbō
    if (!ent.dreno?.active) { ent.dreno = tocarFx(ent.scene, 'fx:jiro_drenar', a.x, a.y - 40, { laco: true, som: false }); if (ent.dreno) ent.sprs.push(ent.dreno); }
    const d = ent.dreno; if (!d) return;
    const x0 = a.x, y0 = a.y - (a.z ?? 0) - 42, x1 = L.x, y1 = L.y - L.z - 52, dist = Math.hypot(x1 - x0, y1 - y0);
    d.setPosition((x0 + x1) / 2, (y0 + y1) / 2).setRotation(Math.atan2(y1 - y0, x1 - x0)).setScale(Math.max(0.4, dist / 90), 0.9).setAlpha(k).setDepth(PROF.EFEITOS);
    return;
  }
  for (let i = 0; i < 4; i++) {
    const t = ((ent.q * 0.05 + i / 4) % 1);
    const x = a.x + (L.x - a.x) * t, y = (a.y - 40) + ((L.y - 50) - (a.y - 40)) * t - Math.sin(t * Math.PI) * 18;
    g.fillStyle(0x7dff9a, 0.75 * k).fillCircle(x, y, 2.5);
  }
}

// cúpula: meia elipse de terra com rachaduras; `h` 0..1 = quanto já subiu
function desenharCupula(g, x, y, raio, altura, h, alfa = 1) {
  const a = altura * h;
  if (a < 2) return;
  g.fillStyle(SOMBRA, alfa).fillEllipse(x, y, raio * 2 + 8, 12);
  g.fillStyle(TERRA, alfa);
  g.beginPath(); g.moveTo(x - raio, y);
  for (let i = 0; i <= 16; i++) { const t = Math.PI * (i / 16); g.lineTo(x - Math.cos(t) * raio, y - Math.sin(t) * a); }
  g.closePath(); g.fillPath();
  g.fillStyle(LUZ, 0.55 * alfa).fillEllipse(x - raio * 0.35, y - a * 0.62, raio * 0.6, a * 0.35);
  g.lineStyle(1.5, RACHA, 0.8 * alfa);
  g.lineBetween(x - raio * 0.6, y - a * 0.15, x - raio * 0.2, y - a * 0.55);
  g.lineBetween(x + raio * 0.1, y - a * 0.9, x + raio * 0.45, y - a * 0.4);
  g.lineBetween(x + raio * 0.45, y - a * 0.4, x + raio * 0.75, y - a * 0.2);
}

// muralha: bloco irregular de pedra; `lado` -1/1 = de que lado do alvo (a face lisa olha para o alvo)
function desenharMuralha(g, x, y, larg, alt, lado, alfa = 1) {
  if (alt < 2) return;
  const l = larg / 2;
  g.fillStyle(SOMBRA, alfa).fillEllipse(x, y + 1, larg + 14, 10);
  g.fillStyle(TERRA, alfa);
  g.beginPath();
  g.moveTo(x - l, y); g.lineTo(x - l + 3, y - alt * 0.7); g.lineTo(x - l * 0.4, y - alt); g.lineTo(x + l * 0.5, y - alt * 0.94);
  g.lineTo(x + l, y - alt * 0.6); g.lineTo(x + l - 2, y);
  g.closePath(); g.fillPath();
  g.fillStyle(LUZ, 0.6 * alfa).fillRect(lado > 0 ? x - l + 2 : x + l - 8, y - alt * 0.9, 6, alt * 0.8);   // face virada para o alvo, iluminada
  g.lineStyle(1.5, RACHA, 0.85 * alfa);
  g.lineBetween(x - l * 0.5, y - alt * 0.25, x + l * 0.3, y - alt * 0.45);
  g.lineBetween(x - l * 0.2, y - alt * 0.7, x + l * 0.6, y - alt * 0.62);
  // dentes da mandíbula no topo
  g.fillStyle(LUZ, alfa);
  for (let k = 0; k < 3; k++) { const tx = x - l * 0.6 + k * l * 0.6; g.fillTriangle(tx - 4, y - alt * 0.95, tx + 4, y - alt * 0.95, tx + lado * 6, y - alt - 10); }
}

function poeira(s, x, y, escala = 1) { tocarFx(s, 'fx:poeira', x, y + 2, { ancora: 'base', escala, depth: PROF.LUTADORES + y + 2 }); }

// ---------- U: Domo ----------
const DOMO = { alcance: 170, faixa: 30, duracao: 120, intervalo: 20, drena: 5, danoFim: 26, raio: 30, altura: 64, escalaFolha: 0.85 };
class Domo extends Base {
  constructor(L, g) {
    super(L, g, DOMO, 'domo');
    const c = this.c;
    this.alvo = alvoAFrente(L, c.alcance, c.faixa);
    this.x = this.alvo ? this.alvo.x : L.x + this.olhar * c.alcance * 0.5; this.y = this.alvo ? this.alvo.y : L.y;
    // `minDist` (rodada 6, cúpula de 340 px): o centro fica pelo menos a essa distância, para a cúpula não engolir o próprio Jirōbō
    if (c.minDist) this.x = L.x + this.olhar * Math.max(c.minDist, (this.x - L.x) * this.olhar);
    this.prox = c.intervalo;
    if (this.alvo) {
      const preso = this.alvo.status?.aplicar('amarrado', { duracao: c.duracao / QPS }, 'domo');
      if (!preso) { golpear(L, this.alvo, this.golpe('domo', { dano: c.danoFim, empurrao: 10 })); this.alvo = null; this.durar = 24; }
    } else this.durar = 24;
    // cúpula grande: todo inimigo dentro do raio também fica preso e tem o chakra sugado
    this.presos = this.alvo ? [this.alvo] : [];
    if (this.alvo && c.raio > 40) for (const a of L.alvosCache || []) {
      if (a === this.alvo || !inimigoVivo(L, a) || Math.abs(a.x - this.x) > c.raio || Math.abs(a.y - this.y) > c.faixa) continue;
      if (a.status?.aplicar('amarrado', { duracao: c.duracao / QPS }, 'domo')) this.presos.push(a);
    }
    poeira(this.scene, this.x, this.y, 1.2 * Math.max(1, c.raio / 40));
    tremer(this.scene, 200, 0.01);
    // folha fx:jiro_cupula: 0 rachadura, 1-3 sobe e fecha, 4 brilho, 5-6 desaba; segura 3-4 enquanto prende
    this.folha = fxSegurado(this.scene, 'fx:jiro_cupula', this.x, this.y + 3, { ancora: 'base', escala: c.escalaFolha, segura: [3, 4], fps: 10,
      soltar: () => !this.vivo || this.caindo, pos: () => [this.presos.length > 1 || c.minDist ? this.x : this.alvo ? this.alvo.x : this.x, (this.presos.length > 1 ? this.y : this.alvo ? this.alvo.y : this.y) + 3], depth: PROF.LUTADORES + this.y + 1, som: false });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, a = this.alvo;
    this.q += dt * QPS;
    const fim = this.durar ?? c.duracao;
    if (a && (!inimigoVivo(this.dono, a) || !this.donoVivo())) return this.desabar();
    if (a && this.q >= this.prox) { this.prox += c.intervalo; for (const p of this.presos) if (inimigoVivo(this.dono, p)) roubarChakra(this.dono, p, c.drena); }
    if (this.q >= fim) return this.desabar();
    this.desenhar();
  }
  desenhar() {
    const c = this.c, h = Math.min(1, this.q / 10), y = this.alvo ? this.alvo.y : this.y;
    this.gr.clear().setDepth(PROF.LUTADORES + y + 1);
    if (this.folha) { this.folha.setDepth(PROF.LUTADORES + Math.max(y, ...this.presos.map((p) => p.y)) + 2);   // rodada 7: a cúpula opaca fica NA FRENTE de todos os presos (engolfa)
      if (this.alvo) fiosChakra(this, this.alvo, h); return; }
    desenharCupula(this.gr, this.alvo ? this.alvo.x : this.x, y + 2, c.raio, c.altura, h, 0.96);
    if (this.alvo) fiosChakra(this, this.alvo, h);
  }
  desabar() {
    const a = this.alvo, s = this.scene;
    this.caindo = true;
    for (const p of this.presos || []) if (inimigoVivo(this.dono, p)) {
      p.status?.remover?.('amarrado');
      golpear(this.dono, p, this.golpe('fim', { dano: this.c.danoFim, empurrao: 14, atordoamento: 18 }));
    }
    poeira(s, a ? a.x : this.x, a ? a.y : this.y, 1.4);
    tremer(s, 140, 0.008);
    this.destruir();
  }
}

// ---------- Secreto: Muralha que Engole ----------
const MURALHA = { alcance: 300, faixa: 44, sobe: 12, fecha: 18, abre: 78, dano: 95, drena: 30, cura: 0.08, lanca: 140, altura: 96, largura: 30, depois: 24, escalaFolha: null };
class Muralha extends Base {
  constructor(L, g) {
    super(L, g, MURALHA, 'muralha');
    const c = this.c;
    this.alvo = alvoAFrente(L, c.alcance, c.faixa, 40);
    this.x = this.alvo ? this.alvo.x : L.x + this.olhar * 120; this.y = this.alvo ? this.alvo.y : L.y;
    if (this.alvo) this.alvo.status?.aplicar('amarrado', { duracao: (c.sobe + c.fecha + 6) / QPS }, 'muralha');
    poeira(this.scene, this.x - c.abre, this.y, 1.3); poeira(this.scene, this.x + c.abre, this.y, 1.3);
    tremer(this.scene, c.tremores ? 600 : 300, c.tremores ? 0.022 : 0.01);   // o tapa no chão
    tremoresTela(this.scene, c.tremores, 0.9);
    // folha fx:jiro_muralha (220 px): as paredes sobem (1-2), fecham no 3 e esfarelam (5-7); segura o 2 até esmagar
    this.folha = fxSegurado(this.scene, 'fx:jiro_muralha', this.x, this.y + 3, { ancora: 'base', escala: c.escalaFolha ?? (c.abre * 2 + 40) / 200, segura: [2, 2], fps: 10,
      soltar: () => !this.vivo || this.esmagou || this.q >= c.sobe + c.fecha - (c.antecipa ?? 5), pos: () => [this.x, this.y + 3], depth: PROF.LUTADORES + this.y + 2 });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c;
    this.q += dt * QPS;
    if (this.alvo && this.alvo.vivo && this.q < c.sobe + c.fecha) { this.x = this.alvo.x; this.y = this.alvo.y; }
    if (!this.esmagou && this.q >= c.sobe + c.fecha) this.esmagar();
    if (this.q >= c.sobe + c.fecha + c.depois + (this.folha ? 16 : 0)) { if (!this.folha) poeira(this.scene, this.x, this.y, 1.8); this.destruir(); return; }
    this.desenhar();
  }
  desenhar() {
    const c = this.c, g = this.gr.clear().setDepth(PROF.LUTADORES + this.y + 2);
    if (this.folha) { if (this.alvo && !this.esmagou) fiosChakra(this, this.alvo, Math.min(1, this.q / c.sobe) * 0.6); else this.dreno?.setVisible(false); return; }
    const h = Math.min(1, this.q / c.sobe), k = Math.max(0, Math.min(1, (this.q - c.sobe) / c.fecha));
    const fe = k * k, d = c.abre - (c.abre - c.largura * 0.55) * fe;   // fecha acelerando, como mandíbula
    const alfa = this.esmagou ? Math.max(0, 1 - (this.q - c.sobe - c.fecha) / c.depois) : 1;
    desenharMuralha(g, this.x - d, this.y + 2, c.largura, c.altura * h, 1, alfa);
    desenharMuralha(g, this.x + d, this.y + 2, c.largura, c.altura * h, -1, alfa);
    if (this.alvo && !this.esmagou) fiosChakra(this, this.alvo, h * 0.6);
  }
  esmagar() {
    this.esmagou = true;
    const L = this.dono, c = this.c, s = this.scene;
    tremer(s, c.tremores ? 700 : 420, c.tremores ? 0.03 : 0.02);
    tocarFx(s, 'fx:cratera', this.x, this.y + 3, { ancora: 'base', escala: c.tremores ? 1.8 : 1.1, depth: PROF.LUTADORES + this.y - 2 });
    tremoresTela(s, c.tremores, 1.1, 40);
    poeira(s, this.x, this.y, 2);
    let roubou = 0;
    for (const a of L.alvosCache || []) {
      if (!inimigoVivo(L, a) || Math.abs(a.x - this.x) > c.abre || Math.abs(a.y - this.y) > c.faixa) continue;
      a.status?.remover?.('amarrado');
      if (golpear(L, a, this.golpe('esmaga', { dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 20, pausa: 10 }))) roubou += roubarChakra(L, a, c.drena);
    }
    if (roubou >= 0 && L.vida > 0 && L.vidaMax) { L.vida = Math.min(L.vidaMax, L.vida + Math.round(L.vidaMax * c.cura)); L.emitirVida?.(); }
  }
}

// ---------- Secreto 2 (nível 2): Prisão do Golem ----------
const GOLEM = { alcance: 280, faixa: 44, sobe: 14, puxa: 16, frente: 50, socos: [20, 26, 32, 38, 44], dano: 16, final: 56, danoFinal: 85, lancaFinal: 300, depois: 26, altura: 118 };
class Golem extends Base {
  constructor(L, g) {
    super(L, g, GOLEM, 'golem');
    const c = this.c;
    this.alvo = alvoAFrente(L, c.alcance, c.faixa, 30);
    this.x0 = this.alvo ? this.alvo.x : L.x + this.olhar * 130; this.y = this.alvo ? this.alvo.y : L.y;
    this.x = this.x0; this.feitos = 0;
    if (this.alvo) this.alvo.status?.aplicar('amarrado', { duracao: (c.final + 4) / QPS }, 'golem');
    poeira(this.scene, this.x, this.y, 1.6);
    tremer(this.scene, 260, 0.012);
    // folha fx:jiro_golem: sobe 0-3, soco no 4, desaba 5-7. Fica atrás do alvo virado para o Jirōbō, segura o 3 na rajada e solta o soco no martelo
    this.folha = fxSegurado(this.scene, 'fx:jiro_golem', this.x, this.y + 3, { ancora: 'base', escala: 0.72, segura: [3, 3], fps: 10, flipX: this.olhar > 0,
      soltar: () => !this.vivo || this.q >= c.final - 4, pos: () => [this.x + this.olhar * 34, this.y + 3], depth: PROF.LUTADORES + this.y - 1 });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, a = this.alvo;
    this.q += dt * QPS;
    if (!this.donoVivo()) return this.desabar();
    if (!this.caiu && a && inimigoVivo(L, a)) {
      const k = Math.max(0, Math.min(1, (this.q - c.sobe) / c.puxa));
      const xAlvo = L.x + this.olhar * c.frente;
      this.x = this.x0 + (xAlvo - this.x0) * k * k * (3 - 2 * k);
      a.x = this.x; a.y = this.y = Phaser.Math.Linear(a.y, L.y, k * 0.3);
    }
    while (!this.caiu && this.feitos < c.socos.length && this.q >= c.socos[this.feitos]) this.soco(this.feitos++);
    if (!this.caiu && this.q >= c.final) this.martelo();
    if (this.caiu && this.q >= c.final + c.depois + (this.folha ? 10 : 0)) return this.desabar();
    this.desenhar();
  }
  soco(i) {
    const a = this.alvo;
    if (!a || !inimigoVivo(this.dono, a)) return;
    golpear(this.dono, a, this.golpe('soco' + i, { dano: this.c.dano, empurrao: 0, atordoamento: 20, pausa: 3, fxAcerto: IMPACTO(this.scene) }));
    tremer(this.scene, 80, 0.005);
  }
  martelo() {
    this.caiu = true; this.qCaiu = this.q;
    const L = this.dono, a = this.alvo, c = this.c, s = this.scene;
    if (a && inimigoVivo(L, a)) {
      a.status?.remover?.('amarrado');
      golpear(L, a, this.golpe('martelo', { dano: c.danoFinal, derruba: true, lanca: c.lancaFinal, empurrao: 40, pausa: 12, quebraDefesa: true }));
    }
    tremer(s, 500, 0.022);
    tocarFx(s, 'fx:cratera', this.x, this.y + 3, { ancora: 'base', escala: 1.2, depth: PROF.LUTADORES + this.y - 2 });
    poeira(s, this.x, this.y, 2.2);
  }
  desenhar() {
    const c = this.c, g = this.gr.clear().setDepth(PROF.LUTADORES + this.y - 1);   // atrás do alvo: o golem o abraça pelas costas
    if (this.folha) { this.folha.setDepth(PROF.LUTADORES + this.y - 1); if (this.alvo && !this.caiu) fiosChakra(this, this.alvo, Math.min(1, this.q / c.sobe) * 0.5); else this.dreno?.setVisible(false); return; }
    const h = Math.min(1, this.q / c.sobe), alfa = this.caiu ? Math.max(0, 1 - (this.q - this.qCaiu) / c.depois) : 1;
    const afunda = this.caiu ? (this.q - this.qCaiu) / c.depois * 50 : 0;
    const H = c.altura * h, x = this.x + this.olhar * 24, y = this.y + 2 + afunda, o = this.olhar;
    if (H < 3) return;
    g.fillStyle(SOMBRA, alfa * 0.8).fillEllipse(x, this.y + 3, 70, 14);
    g.fillStyle(TERRA, alfa);
    g.fillRoundedRect(x - 24, y - H * 0.78, 48, H * 0.78, 10);                       // tronco
    g.fillCircle(x - o * 4, y - H * 0.86, 15 * h);                                     // cabeça
    g.fillStyle(SOMBRA, alfa);
    g.fillRect(x - 20, y - H * 0.22, 14, H * 0.22); g.fillRect(x + 6, y - H * 0.22, 14, H * 0.22);   // pernas
    g.fillStyle(0xffb24a, alfa).fillCircle(x - o * 9, y - H * 0.88, 2.5);              // olho (olha para o Jirōbō)
    // braços que abraçam o alvo
    g.fillStyle(TERRA, alfa);
    g.fillRoundedRect(x + (o > 0 ? -46 : 10), y - H * 0.6, 36, 13, 6);   // braços passam pela frente do alvo, do lado do Jirōbō
    g.fillRoundedRect(x + (o > 0 ? -42 : 6), y - H * 0.4, 36, 12, 6);
    g.fillStyle(LUZ, 0.55 * alfa).fillRect(x - 18, y - H * 0.72, 8, H * 0.4);
    g.lineStyle(1.5, RACHA, 0.8 * alfa);
    g.lineBetween(x - 10, y - H * 0.7, x + 4, y - H * 0.5); g.lineBetween(x + 4, y - H * 0.5, x - 2, y - H * 0.3);
    if (this.alvo && !this.caiu) fiosChakra(this, this.alvo, h * 0.5);
  }
  desabar() {
    if (!this.caiu && this.alvo) this.alvo.status?.remover?.('amarrado');
    this.destruir();
  }
}

// ---------- CJ: Lança de Terra (bloco que sobe junto da mão e é arremessado) ----------
const LT = { x: 30, sobe: 16, segura: 8, alcance: 320, padrao: 180, voo: 22, arco: 70, raio: 44, faixa: 28, dano: 40, lanca: 240, escala: 1.7, alturaMao: 58 };
class LancaTerra extends Base {
  constructor(L, g) {
    super(L, g, LT, 'lancaTerra');
    const c = this.c;
    this.x = L.x + this.olhar * c.x; this.y = L.y + 2;
    this.fase = 'sobe';
    if (c.dasMaos) {   // rodada 6: a laje já está na tira; sai das mãos girando (folha em laço de 8 quadros)
      // rodada 7: só o quadro 0 da folha (a mesma laje da tira; o laço mudava de forma), girando por código
      this.spr = temFx(this.scene, 'fx:jiro_bloco') ? this.scene.add.sprite(this.x, this.y - c.alturaMao, 'fx:jiro_bloco', 0).setScale(c.escala).setFlipX(this.olhar < 0) : null;
      if (this.spr) this.sprs.push(this.spr);
      this.fase = 'voo'; this.q0 = 0; this.xi = this.x; this.yi = this.y; this.zi = c.alturaMao;
      [this.xf, this.yf] = this.alvoMira();
      return;
    }
    this.spr = temFx(this.scene, 'fx:jiro_bloco') ? this.scene.add.sprite(this.x, this.y, 'fx:jiro_bloco', 0).setScale(c.escala) : null;
    if (this.spr) { this.spr.setFlipX(this.olhar < 0); this.sprs.push(this.spr); }
    tocarFx(this.scene, 'fx:rachadura', this.x, this.y, { ancora: 'base', escala: 0.9, depth: PROF.LUTADORES + this.y - 2 });
    poeira(this.scene, this.x, this.y, 1.2);
    tremer(this.scene, 160, 0.008);
  }
  alvoMira() {
    const L = this.dono, c = this.c;
    const a = alvoAFrente(L, c.alcance, 60, -20);
    return a ? [a.x, a.y] : [L.x + this.olhar * c.padrao, L.y];
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, s = this.scene, q = dt * QPS;
    this.q += q;
    let x = this.x, y = this.y, alt = 0, rot = 0;
    if (this.fase === 'sobe' || this.fase === 'segura') {
      if (!this.donoVivo() || !this.noGolpe()) return this.destruir();   // interrompido: o bloco desmancha
      this.x = x = L.x + L.olhar * c.x; this.y = y = L.y + 2;
      const k = Math.min(1, this.q / c.sobe);
      alt = c.alturaMao * (1 - (1 - k) * (1 - k));
      if (this.fase === 'sobe' && this.q >= c.sobe) this.fase = 'segura';
      if (this.fase === 'segura' && this.q >= c.sobe + c.segura) {
        this.fase = 'voo'; this.q0 = this.q; this.xi = x; this.yi = y; this.zi = alt;
        [this.xf, this.yf] = this.alvoMira();
      }
    }
    if (this.fase === 'voo') {
      const k = Math.min(1, (this.q - this.q0) / c.voo);
      x = this.xi + (this.xf - this.xi) * k; y = this.yi + (this.yf - this.yi) * k;
      alt = this.zi * (1 - k) + Math.sin(k * Math.PI) * c.arco;
      rot = c.dasMaos ? k * (c.giro ?? 2.5) * this.olhar : k * 3 * this.olhar;   // rodada 7: a laje das mãos gira por código (`giro` rad no voo)
      if (k >= 1) return this.cair();
    }
    this.desenhar(x, y, alt, rot);
  }
  desenhar(x, y, alt, rot) {
    const c = this.c, d = PROF.LUTADORES + y + 1;
    // a parte do bloco ainda dentro do chão não aparece (sobe "de dentro" da terra)
    const tam = 64 * c.escala * 0.62, emerge = Math.min(1, alt / (tam * 0.6) + 0.15);
    if (this.spr && c.dasMaos) { this.spr.setPosition(x, y - alt).setRotation(rot).setDepth(d); return; }
    if (this.spr) {
      this.spr.setPosition(x, y - alt + tam * 0.5 * (1 - emerge)).setRotation(rot).setDepth(d);
      this.spr.setCrop(0, 0, 64, 64 * Math.min(1, emerge * 1.05));
      return;
    }
    const g = this.gr.clear().setDepth(d), h = tam * emerge, t = tam;
    g.fillStyle(SOMBRA, 0.5).fillEllipse(x, y + 1, t * 1.1, 10);
    g.fillStyle(TERRA, 1).fillRect(x - t / 2, y - alt - h + t * 0.5 * (1 - emerge) + (t - h) * 0, t, h);
    g.fillStyle(LUZ, 0.6).fillRect(x - t / 2 + 3, y - alt - h + 3, t * 0.3, h - 6);
    g.lineStyle(1.5, RACHA, 0.8).strokeRect(x - t / 2, y - alt - h, t, h);
  }
  cair() {
    const L = this.dono, c = this.c, s = this.scene;
    tremer(s, 260, 0.014);
    if (temFx(s, 'fx:jiro_laje_quebra')) {   // rodada 6: a laje quebra no chão
      tocarFx(s, 'fx:jiro_laje_quebra', this.xf, this.yf + 3, { ancora: 'base', escala: c.escalaQuebra ?? 0.8, depth: PROF.LUTADORES + this.yf + 2, flipX: this.olhar < 0 });
      tocarFx(s, 'fx:jiro_impacto', this.xf, this.yf - 30, { depth: PROF.EFEITOS });
    } else tocarFx(s, 'fx:cratera', this.xf, this.yf + 3, { ancora: 'base', escala: 0.9, depth: PROF.LUTADORES + this.yf - 2 });
    poeira(s, this.xf, this.yf, 1.6);
    for (const a of L.alvosCache || []) {
      if (!inimigoVivo(L, a) || Math.abs(a.x - this.xf) > c.raio || Math.abs(a.y - this.yf) > c.faixa) continue;
      golpear(L, a, this.golpe('lanca_terra', { tipoDano: 'jutsu', dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 24, pausa: 6, fxAcerto: IMPACTO(s) }), this.origem(this.xi, this.yi));
    }
    this.destruir();
  }
}

// ---------- Secreto do Selo 2: pedra do tamanho do mapa ----------
const PG = { sobe: 40, ergue: 20, voo: 26, largura: 560, altura: 300, dano: 150, lanca: 360, depois: 40, fx: 'fx:jiro_pedra_gigante' };
class PedraGigante extends Base {
  constructor(L, g) {
    super(L, g, PG, 'pedraGigante');
    const s = this.scene;
    this.cam = s.cameras.main;
    this.fase = 'sobe';
    // contorno irregular fixo da rocha (pontos em volta do centro, raio 0..1)
    this.pontos = Array.from({ length: 18 }, (_, i) => { const t = i / 18 * Math.PI * 2; return [Math.cos(t), Math.sin(t), 0.86 + Math.random() * 0.14]; });
    this.spr = temFx(s, this.c.fx) ? s.add.sprite(L.x, L.y, this.c.fx, 0) : null;
    if (this.spr) this.sprs.push(this.spr);
    const m = this.c.dasMaos;
    if (m) {   // rodada 6: a rocha está na tira até aqui; o voo começa da rocha desenhada sobre a cabeça
      this.fase = 'voo'; this.qf = 0; this.x0 = L.x + this.olhar * (m.x ?? -26); this.y0 = L.y - (L.z || 0) - (m.alt ?? 144) + this.c.altura * this.escIni() / 2;
      tremer(s, 200, 0.01);
      return;
    }
    tremer(s, 700, 0.012);
    tocarFx(s, 'fx:rachadura', L.x, L.y + 2, { ancora: 'base', escala: 1.6, depth: PROF.LUTADORES + L.y - 2 });
  }
  escIni() { const m = this.c.dasMaos; return m ? (m.larg ?? 110) / this.c.largura : 0.55; }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, s = this.scene;
    const q0 = this.q; this.q += dt * QPS;
    const cam = this.cam, cx = cam.scrollX + cam.width / 2, chaoY = (s.chao ? (s.chao.yMin + s.chao.yMax) / 2 : L.y);
    let x, y, esc;   // centro da rocha (y = base) e escala 0..1 do tamanho final
    if ((this.fase === 'sobe' || this.fase === 'ergue') && (!this.donoVivo() || !this.noGolpe())) return this.destruir();   // depois do arremesso a rocha segue sozinha
    if (this.fase === 'sobe') {   // a rocha sai do chão atrás do Jirōbō, crescendo
      const k = Math.min(1, this.q / c.sobe);
      x = L.x - this.olhar * 20; y = L.y; esc = 0.25 + 0.2 * k;
      if (Math.floor(q0 / 6) !== Math.floor(this.q / 6)) poeira(s, L.x + (Math.random() - 0.5) * 80, L.y, 1.3);
      if (k >= 1) { this.fase = 'ergue'; this.qf = this.q; }
    }
    if (this.fase === 'ergue') {   // erguida sobre a cabeça
      const k = Math.min(1, (this.q - this.qf) / c.ergue);
      x = L.x; y = L.y - 90 - 40 * k; esc = 0.45 + 0.1 * k;
      if (k >= 1) { this.fase = 'voo'; this.qf = this.q; this.x0 = x; this.y0 = y; tremer(s, 200, 0.01); }
    }
    if (this.fase === 'voo') {   // arremesso: sobe para fora da tela e cresce até o tamanho do mapa
      const k = Math.min(1, (this.q - this.qf) / c.voo);
      x = this.x0 + (cx - this.x0) * k; const sob = this.c.subida ?? (this.c.dasMaos ? 90 : 220); y = this.y0 - sob * Math.sin(k * Math.PI * 0.5) + (chaoY + 40 - this.y0 + sob) * k * k; const e0 = this.escIni(); esc = e0 + (1 - e0) * k;   // `subida`: altura do arco do arremesso
      if (k >= 1) { this.fase = 'queda'; this.qf = this.q; this.esmagar(); }
    }
    if (this.fase === 'queda') {   // caída cobrindo a tela; afunda e esfarela
      const k = Math.min(1, (this.q - this.qf) / c.depois);
      x = cx; y = chaoY + 40 + 60 * k; esc = 1;
      this.alfa = 1 - k * k;
      if (Math.floor(q0 / 5) !== Math.floor(this.q / 5)) poeira(s, cam.scrollX + Math.random() * cam.width, chaoY + (Math.random() - 0.5) * 40, 2);
      if (k >= 1) return this.destruir();
    }
    this.desenhar(x, y, esc);
  }
  esmagar() {
    const L = this.dono, c = this.c, s = this.scene, cam = this.cam;
    tremer(s, 900, 0.03);
    tremoresTela(s, c.tremores, 1.2, 35);
    for (let i = 0; i < 6; i++) tocarFx(s, 'fx:cratera', cam.scrollX + (i + 0.5) * cam.width / 6, (s.chao ? s.chao.yMax : L.y) - 4, { ancora: 'base', escala: 1.4, depth: PROF.LUTADORES - 1 });
    for (const a of L.alvosCache || []) {
      if (!inimigoVivo(L, a) || a.x < cam.scrollX - 20 || a.x > cam.scrollX + cam.width + 20) continue;
      golpear(L, a, this.golpe('pedra_gigante', { tipoDano: 'jutsu', dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 30, quebraDefesa: true, pausa: 14, tremor: 0.03, fxAcerto: temFx(s, 'fx:jiro_impacto') ? 'jiro_impacto' : 'impacto_forte' }), this.origem(a.x, a.y - 1));
    }
  }
  desenhar(x, y, esc) {
    const c = this.c, w = c.largura * esc, h = c.altura * esc, alfa = this.alfa ?? 1;
    const d = this.fase === 'queda' ? PROF.EFEITOS - 1 : PROF.LUTADORES + this.dono.y + (this.fase === 'sobe' ? -1 : 2);
    if (this.spr) { this.spr.setPosition(x, y - h / 2).setDisplaySize(w, h).setAlpha(alfa).setDepth(d); return; }
    const g = this.gr.clear().setDepth(d), cy = y - h / 2;
    const poly = (k, cor, a) => { g.fillStyle(cor, a * alfa).beginPath(); this.pontos.forEach(([px, py, r], i) => { const X = x + px * w / 2 * r * k, Y = cy + py * h / 2 * r * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fillPath(); };
    poly(1.04, RACHA, 1); poly(1, TERRA, 1);
    g.fillStyle(LUZ, 0.5 * alfa).fillEllipse(x - w * 0.18, cy - h * 0.22, w * 0.42, h * 0.3);
    g.fillStyle(SOMBRA, 0.6 * alfa).fillEllipse(x + w * 0.12, cy + h * 0.25, w * 0.6, h * 0.28);
    g.lineStyle(Math.max(1.5, 3 * esc), RACHA, 0.8 * alfa);
    g.lineBetween(x - w * 0.3, cy - h * 0.1, x - w * 0.05, cy + h * 0.15); g.lineBetween(x - w * 0.05, cy + h * 0.15, x + w * 0.2, cy + h * 0.05);
    g.lineBetween(x + w * 0.1, cy - h * 0.35, x + w * 0.28, cy - h * 0.12);
  }
}
