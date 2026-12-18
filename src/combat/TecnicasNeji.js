// FRENTE 4 — técnicas do Neji (2026-12-13; rodada 2 no mesmo dia, depois da revisão do usuário).
// Ganchos (Lutador): `atualizarNeji` em atualizarGolpe (todo quadro do golpe) e `tecnicaNeji` em tecnicaInstantanea (tique `inicio`).
// - `golpe.kaiten: { raio (70), velocidade (1.15) }`: no ativo, projétil inimigo no raio (profundidade ×2,2) é DEVOLVIDO (troca de dono,
//   direção invertida, disparo e evento novos). Formas presas ao dono (teia, arpão, fio, chama, clone, perseguidor, bumerangue, queda) só somem.
// - `golpe.ritmo: { "<quadro da tira>": ms a mais }`: o golpe toca uma cópia da tira com esses quadros mais longos (64 Palmas acelerando).
//   A cópia é `<anim>~ritmo`; os `segurar` da tira continuam valendo onde o ritmo não fala.
// - `golpe.contador: { valores: [2, 4, ...], y? (100) }`: número que sobe sobre a cabeça a cada acerto marcado (temposAcerto/intervaloAcerto).
// - `golpe.rastroImagens: { cada? (3 q), de?, ate? }`: silhuetas azuis do sprite ao longo do caminho (Investida dos Trigramas).
// - `golpe.palmasArea` (secreto 128 Palmas) e `golpe.kaitenSupremo` (secreto Kaiten Supremo): entidades em `L.projeteis`, ver as classes.
// - Byakugan: `desenharVeias` (Lutador.desenharAura) com o campo de modo `veias: { y, dx }`.
import { PROF, QPS, FONTE } from '../core/constantes.js';
import { novoEvento, subEvento } from './Acertos.js';
import { novoDisparo } from './Projetil.js';
import { tocarFx, temFx, fxSegurado, tremer, desvanecer } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

export const temTecnicaNeji = (g) => !!(g.palmasArea || g.kaitenSupremo);
export function tecnicaNeji(L, g) { L.projeteis.push(g.palmasArea ? new PalmasArea(L, g) : new KaitenSupremo(L, g)); }

export function atualizarNeji(L, g, dt, alvos) {
  if (L.nejiEv !== g.evento) { L.nejiEv = g.evento; L.nejiCont = 0; L.nejiRastroQ = -99; L.nejiRastroX = L.x; L.nejiFinal = false; if (g.ritmo) tocarComRitmo(L, g); }
  if (g.animFinal && !L.nejiFinal && L.quadros >= g.animFinal.em) { L.nejiFinal = true; const k = L.resolverAnim?.(g.animFinal.anim); if (L.temSprite && k && L.scene.anims.exists(k)) L.corpo.anims.play(k); }
  if (g.kaiten) kaiten(L, g, g.kaiten);
  if (g.manter) manter(L, g, dt);
  if (g.rajada) rajada(L, g, alvos);
  if (g.contador) contar(L, g);
  if (g.rastroImagens) rastrear(L, g);
}

// ---------- Kaiten segurado: `golpe.manter { botao: 'especial', de, ate, custoSeg, quadroTira }` ----------
// Enquanto o botão estiver apertado e houver chakra, o golpe volta do quadro `ate` para `de` (giro em laço; a tira recomeça no quadro
// `quadroTira`) e gasta `custoSeg` de chakra por segundo. Soltou ou zerou: o golpe segue e termina normalmente. Cada volta pode acertar de novo.
function manter(L, g, dt) {
  const m = g.manter, seg = m.botao === 'especial' ? L.botaoEspecial : L.botaoCarga;
  if (L.quadros < m.de || !seg || L.chakra <= 0) return;
  L.chakra = Math.max(0, L.chakra - m.custoSeg * dt);
  if (L.quadros >= m.ate && L.chakra > 0) {
    L.quadros -= m.ate - m.de; L.acertou.clear(); L.nejiVoltas = (L.nejiVoltas || 0) + 1;
    const an = L.corpo?.anims;
    if (L.temSprite && an?.currentAnim) an.play({ key: an.currentAnim.key, startFrame: m.quadroTira ?? 1 });
  }
}

// ---------- rajada de palmas: `golpe.rajada` (64 Palmas: 64 acertos de verdade) ----------
// Acerto i (1..total) no quadro de + duracao·((i−1)/(total−1))^expoente do golpe: o intervalo encurta (≈12 q → ≈1,4 q). Pega quem está na
// caixa à frente (alcance [x0, x1], prof, alturaMax), prende no lugar; o último acerto é o empurrão `final`. Contador nos `marcos`.
// A tira faz laço nos quadros `laco` até o empurrão (a troca para `animFinal` fica com `golpe.animFinal`).
function tempoRajada(r, i) { return r.de + r.duracao * Math.pow((i - 1) / (r.total - 1), r.expoente ?? 0.6); }
function rajada(L, g, alvos) {
  const r = g.rajada, o = L.olhar || 1;
  if (L.nejiEvR !== g.evento) { L.nejiEvR = g.evento; L.nejiPalma = 0; }
  if (!L.nejiFinal && r.laco && L.quadros >= r.de && (r.lacoAte == null || L.quadros < r.lacoAte) && L.temSprite) {   // `lacoAte` (Rokujūyon da Hinata): depois dele a tira segue até o fim
    const an = L.corpo.anims, i = (an.currentFrame?.index ?? 1) - 1;
    if (an.currentAnim && (!an.isPlaying || i > r.laco[1])) an.play({ key: an.currentAnim.key, startFrame: r.laco[0] });
  }
  while (L.nejiPalma < r.total && L.quadros >= tempoRajada(r, L.nejiPalma + 1)) {
    const n = ++L.nejiPalma, fim = n === r.total;
    const presos = (alvos || []).filter((a) => { const dx = (a.x - L.x) * o; return inimigoVivo(L, a) && dx >= r.alcance[0] && dx <= r.alcance[1] && Math.abs(a.y - L.y) <= r.prof && (a.z ?? 0) <= (r.alturaMax ?? 100); });
    for (const a of presos) {
      const gp = fim ? { nome: g.nome, tipoDano: 'fisico', ganhoChakra: 2, pausa: 12, ...r.final, evento: subEvento(g, 'fim').evento }
        : { nome: g.nome, tipoDano: 'fisico', ganhoChakra: 0, dano: r.danoPalma, empurrao: 0, derruba: false, atordoamento: 30, pausa: 1, fxAcerto: false, evento: subEvento(g, 'p' + n).evento };
      golpear(L, a, gp, L);
      if (!fim) {
        a.vx = 0; a.vxGolpe = 0; a.vxAr = 0;
        const sp = tocarFx(L.scene, r.fxPalma, a.x - o * 8 + (n % 3 - 1) * 4, a.y - a.z - 40 - (n % 5) * 3, { depth: PROF.EFEITOS, escala: 0.8 + (n % 4) * 0.1, flipX: o < 0 });
        sp?.setAngle?.(((n * 37) % 41) - 20);
      }
    }
    if (r.marcos?.includes(n)) { textoPalmas(L, n === r.marcos[0] ? `${n} palmas!` : `${n}!`, { grande: n >= 32, y: 100 }); if (n >= 32) tremer(L.scene, 70, 0.004); }
  }
}

// ---------- Kaiten: devolve projéteis ----------
const NAO_DEVOLVE = new Set(['teia', 'arpao', 'fio', 'chama', 'clone']);

export function kaiten(L, g, k0, forcar = false) {
  if (!forcar && (L.quadros < g.inicio || L.quadros >= g.inicio + g.ativo)) return;
  const k = k0 === true ? {} : k0, raio = k.raio ?? 70, ry = k.raioY ?? raio / 2.2, s = L.scene;
  const donos = [...(s.inimigos || []), ...(s.jogadores || [])].filter((a) => a && a !== L && a.equipe !== L.equipe && a.projeteis?.length);
  for (const a of donos) {
    for (const p of [...a.projeteis]) {
      if (!p.vivo || !p.p || !p.golpe || p.entidade || p.invocacaoSapo || p.comando || p.barreira || p.sino) continue;
      const dx = (p.x - L.x) / raio, dy = (p.y - L.y) / ry;
      if (dx * dx + dy * dy > 1) continue;
      tocarFx(s, 'fx:impacto', Math.round(p.x), Math.round(p.y - (p.z ?? 0)), { depth: PROF.EFEITOS });
      if (NAO_DEVOLVE.has(p.forma) || p.p.persegue || p.p.volta || p.voltando || p.mao || p.vz != null) { p.destruir(); continue; }
      devolver(L, a, p, k.velocidade ?? 1.15);
    }
  }
}

function devolver(L, antigo, p, vel) {
  antigo.projeteis = antigo.projeteis.filter((x) => x !== p);
  p.dono = L; p.devolvido = true;
  p.golpe = { ...p.golpe, evento: novoEvento(), nome: `${p.golpe.nome || 'projétil'}:kaiten` };
  p.disparo = novoDisparo(); p.ultimoAcerto = null;
  p.vx = -p.vx * vel; p.vy = -p.vy;
  p.olhar = Math.sign(p.vx) || -p.olhar;
  p.percorrido = 0; p.x0 = p.x; p.alcance = Math.max(p.alcance, 260);
  p.x += p.olhar * 8;   // sai da cúpula (não acerta de novo quem estava colado)
  p.obj?.setFlipX?.(p.olhar < 0);
  L.projeteis.push(p);
}

// ---------- ritmo: cópia da tira com quadros mais longos ----------
function tocarComRitmo(L, g) {
  if (!L.temSprite) return;
  const s = L.scene, base = L.resolverAnim?.(g.anim) || `${L.def.id}:${g.anim}`, chave = `${base}~ritmo`;
  const orig = s.anims.get(base);
  if (!orig) return;
  if (!s.anims.exists(chave)) {
    const extra = g.ritmo;
    s.anims.create({ key: chave, frameRate: orig.frameRate, repeat: 0,
      frames: orig.frames.map((f, i) => ({ key: f.textureKey, frame: f.textureFrame, duration: extra[i] != null ? orig.msPerFrame + extra[i] : (f.duration || 0) })) });
  }
  L.corpo.anims.play(chave);
}

// ---------- contador de palmas ----------
const tempoAcerto = (g, i) => g.temposAcerto?.[i] ?? g.inicio + i * (g.intervaloAcerto ?? 0);
function contar(L, g) {
  const v = g.contador.valores || [];
  while (L.nejiCont < v.length && L.quadros >= tempoAcerto(g, L.nejiCont)) {
    const n = v[L.nejiCont++];
    if (n != null) textoPalmas(L, L.nejiCont === 1 ? `${n} palmas!` : `${n}!`, g.contador);
  }
}
export function textoPalmas(L, texto, op = {}) {
  const s = L.scene, grande = op.grande;
  const t = s.add.text(Math.round(L.x), Math.round(L.y - L.z - (op.y ?? 100)), texto,
    { ...FONTE, fontSize: grande ? '16px' : '12px', fontStyle: 'bold', color: op.cor ?? '#eaf4ff', stroke: '#1a3a8a', strokeThickness: 3 })
    .setOrigin(0.5, 1).setDepth(PROF.FRENTE + 10);
  let q = 0;
  const sobe = (_, dt) => { if (!t.active) return s.events.off('update', sobe); q += dt * QPS; t.y -= dt * QPS * 0.5; t.setScale(q < 4 ? 1 + (4 - q) * 0.12 : 1); };
  s.events.on('update', sobe);
  desvanecer(s, [t], { atraso: op.dura ?? 420, duracao: 200 });
  return t;
}

// ---------- rastro de imagens ----------
function rastrear(L, g) {
  const r = g.rastroImagens === true ? {} : g.rastroImagens, de = r.de ?? g.inicio - 8, ate = r.ate ?? g.inicio + g.ativo;
  if (L.quadros < de || L.quadros > ate || L.quadros - L.nejiRastroQ < (r.cada ?? 3)) return;
  if (Math.abs(L.x - L.nejiRastroX) > 2) rastroImagens(L, L.nejiRastroX, L.x);
  L.nejiRastroQ = L.quadros; L.nejiRastroX = L.x;
}

// Silhuetas do quadro atual entre x0 e x1 que somem pelo relógio da cena (anda com game.step; o `Lutador.rastro` usa tween de relógio real
// e, gravando quadro a quadro, as cópias empilhavam num bloco cinza).
export function rastroImagens(L, x0, x1, n = 3) {
  const s = L.scene, c = L.corpo, y = Math.round(L.y - L.z);
  if (!L.temSprite || !c?.frame) return;
  for (let i = 0; i < n; i++) {
    const o = s.add.sprite(Math.round(x0 + (x1 - x0) * (i / n)), y, c.texture.key, c.frame.name).setOrigin(c.originX, c.originY)
      .setScale(c.scaleX, c.scaleY).setFlipX(c.flipX).setTintFill(0x9fd0ff).setDepth(c.depth - 0.5);
    desvanecer(s, [o], { de: 0.5 - i * 0.12, duracao: 200 + i * 40 });
  }
}

// ---------- secreto: 128 Palmas (área grande, ~5 s) ----------
// O campo dos trigramas abre sob o Neji; quem está dentro (elipse rx × ry) leva palmas num ritmo que acelera, preso no lugar,
// enquanto o Neji salta de alvo em alvo dentro do campo. Contador 2 → 128 e empurrão final que lança todos para fora.
const PA = {
  duracao: 300, rx: 150, ry: 46, total: 128, expoente: 0.6, danoPalma: 2, dano: 90, lanca: 320, empurrao: 70, trocaAlvo: 34,
  campo: 'fx:campo_trigramas_grande', campoReserva: 'fx:campo_trigramas', escalaReserva: 2, campoY: -20,
  fxPalma: 'fx:palma_impacto', fxFinal: 'fx:palmas_final', escalaFinal: 1, escalaFinalReserva: 2,
  marcos: [2, 4, 8, 16, 32, 64],
  status: [{ tipo: 'bloqueio_chakra', duracao: 5 }], loop: [1, 12], quadroFinal: 13, animFinal: 'palmas_final', finalX: 100, finalY: 53,
};
class PalmasArea extends Base {
  constructor(L, g) {
    super(L, g, PA, 'palmasArea');
    const c = this.c, s = this.scene;
    this.cx = L.x; this.cy = L.y; this.nPalma = 0; this.marco = 0; this.proxTroca = 0; this.ia = 0; this.final = false;
    const grande = temFx(s, c.campo), chave = grande ? c.campo : c.campoReserva;
    this.campo = fxSegurado(s, chave, this.cx, this.cy - c.campoY, { ancora: 'base', segura: grande ? [3, 5] : [3, 4], soltar: () => !this.vivo || this.final,
      depth: PROF.CHAO + 50 + this.cy * 0.001, escala: grande ? 1 : c.escalaReserva, fecha: true });
    L.invencivel = Math.max(L.invencivel, c.duracao + 40);
  }
  dentro(a) { const c = this.c, dx = (a.x - this.cx) / c.rx, dy = (a.y - this.cy) / c.ry; return dx * dx + dy * dy <= 1; }
  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, dq = dt * QPS;
    this.q += dq;
    if (!this.donoVivo() || (!this.final && !this.noGolpe())) { this.destruir(); return; }
    const presos = (alvos || []).filter((a) => inimigoVivo(L, a) && this.dentro(a));
    if (!this.final) {
      const k = Math.min(1, this.q / c.duracao);
      // Neji: palmas em laço e salto entre os alvos dentro do campo
      this.animLaco(L);
      if (presos.length && this.q >= this.proxTroca) {
        const a = presos[this.ia++ % presos.length], lado = this.ia % 2 ? -1 : 1, x0 = L.x;
        L.x = a.x + lado * 30; L.y = a.y; L.olhar = -lado;
        if (Math.abs(L.x - x0) > 6) rastroImagens(L, x0, L.x);
        this.proxTroca = this.q + c.trocaAlvo * (1 - 0.4 * k);
      } else if (presos.length) { const a = presos[(this.ia - 1 + presos.length) % presos.length]; L.olhar = Math.sign(a.x - L.x) || L.olhar; }
      // palmas (todos dentro): palma i (1..127) em duracao·(i/128)^expoente — o intervalo cai de ≈16 q para ≈1,4 q; a 128ª é o empurrão final
      while (this.nPalma < c.total - 1 && this.q >= c.duracao * Math.pow((this.nPalma + 1) / c.total, c.expoente)) {
        const n = ++this.nPalma;
        for (const a of presos) {
          golpear(L, a, this.golpe('p' + n, { dano: c.danoPalma, empurrao: 0, derruba: false, atordoamento: 30, pausa: 1, fxAcerto: false, tipoDano: 'fisico' }),
            this.origem(a.x - (L.olhar || 1), a.y));
          a.vx = 0; a.vxGolpe = 0; a.vxAr = 0;
          const sp = tocarFx(this.scene, c.fxPalma, a.x - (L.olhar || 1) * 8 + (n % 3 - 1) * 4, a.y - a.z - 42 - (n % 5) * 3, { depth: PROF.EFEITOS, escala: 0.8 + (n % 4) * 0.1, flipX: L.olhar < 0 })
            || tocarFx(this.scene, 'fx:impacto', a.x, a.y - a.z - 40, { depth: PROF.EFEITOS });
          sp?.setAngle?.(((n * 37) % 41) - 20);
        }
        if (c.marcos.includes(n)) { textoPalmas(L, n === c.marcos[0] ? `${n} palmas!` : `${n}!`, { grande: n >= 64, y: 104 }); if (n >= 32) tremer(this.scene, 80, 0.004); }
      }
      if (this.q >= c.duracao) this.golpeFinal(L, presos);
    } else if (this.q >= c.duracao + 30) this.destruir();
  }
  animLaco(L) {
    const an = L.corpo?.anims, c = this.c;
    if (!L.temSprite || !an?.currentAnim) return;
    const i = an.currentFrame?.index - 1;
    if (!an.isPlaying || i > c.loop[1]) an.play({ key: an.currentAnim.key, startFrame: c.loop[0] });
  }
  golpeFinal(L, presos) {
    const c = this.c, s = this.scene;
    this.final = true;
    const af = L.temSprite && L.resolverAnim?.(c.animFinal);
    if (af && s.anims.exists(af)) L.corpo.anims.play(af);
    else if (L.temSprite && L.corpo.anims.currentAnim) L.corpo.anims.play({ key: L.corpo.anims.currentAnim.key, startFrame: c.quadroFinal });
    const temF = temFx(s, c.fxFinal), o = L.olhar || 1;
    if (temF) tocarFx(s, c.fxFinal, L.x + o * c.finalX, L.y - L.z - c.finalY, { depth: PROF.EFEITOS, escala: c.escalaFinal, flipX: o < 0 });
    else tocarFx(s, 'fx:impacto_forte', this.cx, this.cy - 40, { depth: PROF.EFEITOS, escala: c.escalaFinalReserva });
    for (const a of presos) {
      const lado = Math.sign(a.x - L.x) || L.olhar || 1;
      golpear(L, a, this.golpe('final', { dano: c.dano, derruba: true, lanca: c.lanca, empurrao: c.empurrao, quebraDefesa: true, pausa: 12, status: c.status,
        fxAcerto: 'impacto_forte', tipoDano: 'fisico' }), { ...this.origem(a.x - lado, a.y), olhar: lado });
    }
    textoPalmas(L, '128!', { grande: true, y: 104 });
    textoPalmas(L, 'Hakke Hyakunijūhachi Shō!', { grande: true, y: 118, dura: 700, cor: '#ffffff' });
    tremer(s, 320, 0.022);
  }
  destruir() { if (this.campo?.active) this.campo.destroy(); super.destruir(); }
}

// ---------- secreto: Kaiten Supremo (cúpula gigante) ----------
// Puxa quem está perto para dentro, gira dando acertos em todos lá dentro, devolve projéteis e explode lançando todos para fora.
const KS = {
  puxa: 40, giro: 120, raioPuxa: 300, rx: 170, ry: 56, intervalo: 12, danoGiro: 9, dano: 85, lanca: 360, empurrao: 90,
  cupula: 'fx:kaiten_gigante', cupulaReserva: 'fx:kaiten', escala: 1, escalaReserva: 2.6, loop: [3, 5], loopCupula: [2, 4],
};
class KaitenSupremo extends Base {
  constructor(L, g) {
    super(L, g, KS, 'kaitenSupremo');
    const c = this.c, s = this.scene, gig = temFx(s, c.cupula);
    this.cx = L.x; this.cy = L.y; this.prox = c.puxa; this.n = 0; this.final = false;
    this.cupula = fxSegurado(s, gig ? c.cupula : c.cupulaReserva, this.cx, this.cy, { ancora: 'base', segura: gig ? c.loopCupula : c.loop, soltar: () => !this.vivo || this.final,
      depth: PROF.LUTADORES + this.cy + 2, escala: gig ? c.escala : c.escalaReserva, fps: gig ? undefined : 16, alpha: gig ? 0.85 : undefined });
    L.invencivel = Math.max(L.invencivel, c.puxa + c.giro + 30);
  }
  dentro(a, f = 1) { const c = this.c, dx = (a.x - this.cx) / (c.rx * f), dy = (a.y - this.cy) / (c.ry * f); return dx * dx + dy * dy <= 1; }
  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, dq = dt * QPS;
    this.q += dq;
    if (!this.donoVivo() || (!this.final && !this.noGolpe())) { this.destruir(); return; }
    if (this.final) { if (this.q >= c.puxa + c.giro + 24) this.destruir(); return; }
    this.animLaco(L);
    kaiten(L, this.g, { raio: c.rx, raioY: c.ry }, true);
    const vivos = (alvos || []).filter((a) => inimigoVivo(L, a));
    for (const a of vivos) {   // puxa para dentro (e segura quem já está dentro)
      const dx = a.x - this.cx, dist = Math.abs(dx);
      if (dist > c.raioPuxa || (a.chefe && this.q < c.puxa / 2)) continue;
      const alvoX = this.cx + Math.sign(dx || 1) * Math.min(dist, c.rx * 0.55);
      a.x += (alvoX - a.x) * Math.min(1, 0.12 * dq); a.y += (this.cy - a.y) * Math.min(1, 0.08 * dq);
      a.vx = 0; a.vxGolpe = 0; a.vxAr = 0;
    }
    if (this.q >= this.prox && this.q < c.puxa + c.giro) {
      this.n++;
      for (const a of vivos) if (this.dentro(a)) {
        const lado = Math.sign(a.x - this.cx) || 1;
        golpear(L, a, this.golpe('g' + this.n, { dano: c.danoGiro, empurrao: 0, derruba: false, atordoamento: c.intervalo + 24, pausa: 2 }), { ...this.origem(a.x - lado, a.y), olhar: lado });
      }
      tremer(this.scene, 60, 0.004);
      this.prox += c.intervalo;
    }
    if (this.q >= c.puxa + c.giro) {
      this.final = true;
      if (L.temSprite && L.corpo.anims.currentAnim) L.corpo.anims.play({ key: L.corpo.anims.currentAnim.key, startFrame: c.loop[1] + 1 });
      for (const a of vivos) if (this.dentro(a, 1.15)) {
        const lado = Math.sign(a.x - this.cx) || 1;
        golpear(L, a, this.golpe('final', { dano: c.dano, derruba: true, lanca: c.lanca, empurrao: c.empurrao, quebraDefesa: true, pausa: 12 }), { ...this.origem(a.x - lado, a.y), olhar: lado });
      }
      if (!temFx(this.scene, c.cupula)) tocarFx(this.scene, 'fx:impacto_forte', this.cx, this.cy - 50, { depth: PROF.EFEITOS, escala: 2.4 });   // a cúpula gigante já estoura no q5
      tremer(this.scene, 360, 0.024);
    }
  }
  animLaco(L) {
    const an = L.corpo?.anims, c = this.c;
    if (!L.temSprite || !an?.currentAnim) return;
    const i = an.currentFrame?.index - 1;
    if (!an.isPlaying || (i >= c.loop[0] && i > c.loop[1])) an.play({ key: an.currentAnim.key, startFrame: c.loop[0] });
  }
  destruir() { if (this.cupula?.active) this.cupula.destroy(); super.destruir(); }
}

// ---------- Byakugan: veias em volta do olho ----------
// Veias roxas escuras saindo do canto do olho para a têmpora (atrás do olho na vista lateral) e para baixo, pulsando; o olho clareia.
const EM_PE = new Set(['parado', 'andar', 'correr', 'defesa', 'carregar', 'vitoria']);
export function desenharVeias(L, g, yTela) {
  if (!EM_PE.has(L.estado)) return;
  const v = L.modos.campo('veias') || {}, o = L.olhar || 1;
  const ex = Math.round(L.x + o * (v.dx ?? 1)), ey = Math.round(yTela - (v.y ?? 56));
  const a = 0.85 + 0.15 * Math.sin((L.relogio || 0) * 0.2);
  const px = (dx, dy, cor = 0x4a3470, al = a) => g.fillStyle(cor, al).fillRect(ex + (o > 0 ? dx : -dx - 1), ey + dy, 1, 1);
  // têmpora: três ramos colados ao olho
  px(-1, -1); px(-2, -2); px(-3, -2); px(-4, -3); px(-5, -4);
  px(-1, 0); px(-2, 0); px(-3, 1); px(-4, 1);
  px(-1, 1); px(-2, 2); px(-3, 3);
  // abaixo do olho
  px(0, 1); px(0, 2); px(1, 2);
  // olho branco brilhando
  px(0, 0, 0xffffff, 1); px(1, 0, 0xeeeaff, 0.9);
}
