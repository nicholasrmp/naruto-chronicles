// FRENTE PERSONAGENS (Frente 4) — técnicas da Kin Tsuchi (Lote 18, docs/SPEC_kin_moveset.md): imagens (cópias translúcidas só visuais), fio da armadilha
// (acerto em vez de explosão), sinos que pulsam, prisão de agulhas (2 rajadas) e o secreto Sinfonia da Ilusão (imagens que atiram + pulso final).
// Funções pequenas chamadas por Lutador.js / Tecnicas.js / Modos.js; os campos estão em docs/CONTRATOS.md §1.2 (Lote 18).
// Nada aqui entra em `scene.inimigos` nem nas listas de alvo: imagens são só desenho.
import { PROF, QPS } from '../core/constantes.js';
import { Projetil, novoDisparo } from './Projetil.js';
import { novoEvento, subEvento, registrarEvento } from './Acertos.js';
import { desenharAnel } from './TecnicasDosu.js';
import { tremer, temFx, animFx, tocarFolha } from './efeitos.js';

const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2.2);   // profundidade pesa mais (faixa estreita)
const inimigoVivo = (L, a) => a !== L && a?.status && a.vivo && !a.removido && a.equipe !== L.equipe;

// ---------- Imagens (cópias translúcidas do sprite da dona) ----------
// `imagens: { quantidade (2), quadros (40), distancia (40), alfa (0.45), segue (false), quadro? }`. Sem colisão, sem vida, não são alvo. `segue`: acompanham a dona.
// `quadro` (Lote 23): índice (de 0) do quadro da tira em curso copiado pelas imagens, em vez do quadro do instante (Ilusão dos Sinos: o 0 não tem anel).
const IMAGENS = { quantidade: 2, quadros: 40, distancia: 40, alfa: 0.45, segue: false };
const TINTA = 0xb9a6ff;   // lilás leve

class Imagem {
  constructor(L, ox, oy, op) {
    const s = L.scene, c = L.corpo, ch = s.chao;
    this.L = L; this.scene = s; this.vivo = true;
    this.alfa = op.alfa; this.segue = !!op.segue;
    this.q = this.qMax = op.quadros ?? Infinity;
    this.ox = ox;
    this.oy = ch ? Math.min(ch.yMax, Math.max(ch.yMin, L.y + oy)) - L.y : oy;   // dentro da faixa andável
    this.x = L.x + this.ox; this.y = L.y + this.oy; this.z = L.z;
    const fr = op.quadro != null ? L.corpo?.anims?.currentAnim?.frames?.[op.quadro] : null;   // quadro fixo da tira em curso (op.quadro)
    this.obj = L.temSprite
      ? s.add.sprite(this.x, this.y - this.z, fr?.textureKey ?? c.texture.key, fr?.textureFrame ?? c.frame.name).setOrigin(c.originX, c.originY).setScale(c.scaleX, c.scaleY).setFlipX(c.flipX)
      : s.add.rectangle(this.x, this.y - this.z, c.width, c.height, c.fillColor).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    if (this.obj.setTint) this.obj.setTint(TINTA); else this.obj.setFillStyle(TINTA);
    this.desenhar();
  }

  atualizar(dt) {
    const L = this.L;
    if (this.q !== Infinity) { this.q -= dt * QPS; if (this.q <= 0 || !L.vivo || L.removido) { this.destruir(); return; } }
    if (this.segue) {
      this.x = L.x + this.ox; this.y = L.y + this.oy; this.z = L.z;
      if (L.temSprite && L.corpo?.active && this.obj.setTexture) this.obj.setTexture(L.corpo.texture.key, L.corpo.frame.name).setFlipX(L.corpo.flipX);
    }
    this.desenhar();
  }

  desenhar() {
    const fade = this.q === Infinity ? 1 : Math.min(1, this.q / Math.max(1, this.qMax * 0.35));   // some em fade nos últimos 35%
    this.obj.setPosition(Math.round(this.x), Math.round(this.y - this.z)).setDepth(PROF.LUTADORES + this.y - 0.2).setAlpha(this.alfa * fade);
  }

  destruir() { this.vivo = false; this.obj?.destroy(); this.obj = null; }
}

// Posições em volta da dona: n = 2 vai para os lados; n >= 3 reparte o círculo (achatado em y).
function deslocamentos(n, distancia) {
  const r = [];
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + (n === 2 ? 0 : Math.PI / 2);
    r.push([Math.round(Math.cos(ang) * distancia), Math.round(Math.sin(ang) * distancia * 0.45)]);
  }
  return r;
}

// No tique `inicio` do golpe (tecnicaInstantanea): as imagens nascem na posição atual da dona (sem `segue` ficam paradas).
export function criarImagens(L, g) {
  const c = { ...IMAGENS, ...g.imagens };
  (L.imagens ??= []).push(...deslocamentos(c.quantidade, c.distancia).map(([ox, oy]) => new Imagem(L, ox, oy, c)));
}

export function atualizarImagens(L, dt) {
  for (const i of L.imagens) i.atualizar(dt);
  L.imagens = L.imagens.filter((i) => i.vivo);
}

// ---------- Armadilha de fios ----------
// `armadilha.acerto: { dano, derruba, ... }`: em vez de explodir, só o 1º inimigo que dispara leva o acerto (sub-evento :f) e o fio some.
// Devolve false se o alvo não levou (o fio fica armado).
export function acertarFio(P, alvo) {
  const a = P.acerto, d = P.dono;
  const g = { nome: `${P.golpe.nome}:fio`, dano: a.dano ?? 40, derruba: a.derruba ?? true, lanca: a.lanca, empurrao: a.empurrao ?? 12, status: a.status, atordoamento: a.atordoamento,
    pausa: a.pausa ?? 6, tremor: a.tremor ?? 0.006, ganhoChakra: 0, evento: subEvento(P.golpe, 'f').evento };
  const r = alvo.receberGolpe(P.atacante, g);
  if (!r) return false;
  if (r !== 'kawarimi') { alvo.aplicarPausa?.(g.pausa); d.contarAcerto?.(g, alvo); }
  return true;
}

// Visual (fica depois da tira, que termina sem o fio; o golpe arma o fio no último quadro): dois pinos e uma linha fina rente ao chão (pisca nos 2 últimos segundos).
export function desenharFio(P) {
  const g = P.obj.clear().setDepth(PROF.LUTADORES + P.y - 0.5), x = Math.round(P.x), y = Math.round(P.y), w = Math.round(P.gatilho * 1.15);   // meia-largura ~30: bate com a linha no chão da tira armadilha_fios (que acaba antes de o fio ficar armado)
  const a = P.q < 2 * QPS && Math.floor(P.q / 5) % 2 ? 0.4 : 1;
  g.fillStyle(0x000000, 0.2).fillEllipse(x, y + 1, w * 2 + 6, 4);
  g.lineStyle(1, 0xe8edf7, a).lineBetween(x - w, y - 2, x + w, y - 2);
  g.lineStyle(1, 0x7d8aa6, a * 0.8).lineBetween(x - w, y - 1, x + w, y - 1);
  for (const px of [x - w, x + w]) g.fillStyle(0x3a3f4d, 1).fillRect(px - 1, y - 6, 3, 6).fillStyle(0xe8edf7, a).fillRect(px, y - 7, 1, 2);
}

// ---------- Sinos ----------
// `sinos: { pontos [60,120,180], duracao (5 s), intervalo (60 quadros), raio (45), dano (6), atordoamento (16), atrasos? [q0, q1, q2] }`.
// `atrasos` (Lote 23): quadros depois do tique `inicio` em que cada sino toca o chão (os da tira descem em tempos diferentes); até lá o sino existe mas não aparece nem pulsa.
const SINOS = { pontos: [60, 120, 180], duracao: 5, intervalo: 60, raio: 45, dano: 6, atordoamento: 16 };

class Sino extends Projetil {
  constructor(dono, golpe, cfg, i, c) {
    super(dono, golpe, cfg);
    this.sino = true;
    this.entidade = true;                      // limparCombate (morte, fim da fase, troca) o destrói sem pulso
    this.i = i; this.c = c;
    this.q = Math.round(c.duracao * QPS);
    this.t = 0; this.k = 0; this.brilho = 0;
    this.atraso = c.atrasos?.[i - 1] ?? 0;   // ainda no ar (da tira): sem desenho, sem pulso, sem contar a duração
  }

  // `fx:sinos` (64×64, laço; fx94 da Frente 1): dois sininhos num fio, a base dos sinos (y 46 do quadro) no chão. Sem a folha: o desenho em código.
  criarDesenho() {
    this.obj = this.scene.add.graphics();
    if (temFx(this.scene, 'fx:sinos') && animFx(this.scene, 'fx:sinos'))
      this.spr = tocarFolha(this.scene.add.sprite(0, 0, 'fx:sinos').setOrigin(0.5, 46 / 64).setScale(0.6).setVisible(false), 'fx:sinos');
  }

  destruir() { this.spr?.destroy(); this.spr = null; super.destruir(); }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const dq = dt * QPS;
    if (this.atraso > 0) {
      this.atraso -= dq;
      if (!this.dono.vivo || this.dono.removido) { this.remover(); return; }
      this.obj.clear(); this.spr?.setVisible(false);
      return;
    }
    this.q -= dq;
    if (this.q <= 0 || !this.dono.vivo || this.dono.removido) { this.remover(); return; }
    this.t += dq;
    if (this.t >= this.c.intervalo) { this.t -= this.c.intervalo; this.pulsar(alvos); }
    this.brilho = Math.max(0, this.brilho - dq);
    this.desenhar();
  }

  // Pulso: lutador inimigo no chão dentro do raio leva `dano` e vai a `dano` (atordoamento); chefe só leva o dano (não é interrompido).
  pulsar(alvos) {
    const c = this.c, k = ++this.k, d = this.dono;
    this.brilho = 8;
    desenharAnel(this, { anel: { raio: c.raio, quadros: 18, chao: true } });
    const g = { nome: 'Senbons Sonoros:pulso', dano: c.dano, derruba: false, empurrao: 0, atordoamento: c.atordoamento, pausa: 2, ganhoChakra: 0, evento: `${this.golpe.evento}:s${this.i}:${k}` };
    for (const a of alvos) {
      if (!inimigoVivo(d, a) || (a.z ?? 0) > 30 || a.invencivel > 0 || ['caido', 'levantando', 'ko'].includes(a.estado)) continue;
      if (dist(a, this) > c.raio) continue;
      let r;
      if (a.chefe && a.vida - a.calcularDano(this.atacante, g) > 0) {      // chefe: só o dano (sem tranco)
        if (!registrarEvento(a, g)) continue;
        a.danoDireto(this.atacante, g); r = true;
      } else r = a.receberGolpe(this.atacante, g);
      if (r && r !== 'kawarimi') d.contarAcerto?.(g, a);
    }
  }

  remover() {
    this.dono.fumaca(this.x, this.y - 6, { escala: 0.4 });
    this.destruir();
  }

  // Visual (não está na tira: o sino cravado fica depois do golpe): sininho dourado cravado no chão, com um brilho no pulso.
  desenhar() {
    const g = this.obj.clear().setDepth(PROF.LUTADORES + this.y - 0.5), x = Math.round(this.x), y = Math.round(this.y);
    const pisca = this.q < 1.5 * QPS && Math.floor(this.q / 5) % 2 ? 0.4 : 1;
    g.fillStyle(0x000000, 0.25).fillEllipse(x, y + 1, 12, 4);
    if (this.spr) {
      this.spr.setVisible(true).setPosition(x, y).setAlpha(pisca).setDepth(PROF.LUTADORES + this.y - 0.4);
      if (this.brilho > 0) g.lineStyle(1, 0xfff0a8, this.brilho / 8).strokeCircle(x, y - 10, 8 + (8 - this.brilho));
      return;
    }
    g.fillStyle(0x6a5a3a, pisca).fillRect(x, y - 4, 1, 4);
    g.fillStyle(0xe0b84a, pisca).fillTriangle(x - 4, y - 5, x + 4, y - 5, x, y - 12).fillRect(x - 4, y - 6, 9, 2);
    g.fillStyle(0xfff0a8, pisca).fillRect(x - 1, y - 9, 1, 2);
    if (this.brilho > 0) g.lineStyle(1, 0xfff0a8, this.brilho / 8).strokeCircle(x, y - 8, 6 + (8 - this.brilho));
  }
}

// No tique `inicio`: cada sino cravado em `pontos[i]` px à frente (mesmo y da dona). Um conjunto por dona: o novo uso remove o anterior.
export function armarSinos(L, g) {
  const c = { ...SINOS, ...g.sinos };
  for (const p of L.projeteis) if (p.sino && p.vivo) p.remover();
  const [lo, hi] = L.limitesX();
  const golpe = { ...g, evento: novoEvento(), projetil: { forma: 'sino', velocidade: 0, alcance: 0, raio: 6 } };
  c.pontos.forEach((px, i) => {
    const x = Math.min(hi, Math.max(lo, L.x + L.olhar * px));
    L.projeteis.push(new Sino(L, golpe, { x, y: L.y, z: 0, vx: 0, vy: 0 }, i + 1, c));
  });
}

// ---------- Prisão Sonora ----------
// `prisao: { alcance (220), max (3), raio (40), segundaEm (36), segundo }`: até `max` inimigos à frente (±40 em y) levam o acerto do golpe (:g<i>) e,
// `segundaEm` quadros depois, `segundo` (:g<i>b). Golpe interrompido antes = sem 2ª rajada (como a `rajada`).
const PRISAO = { alcance: 220, max: 3, raio: 40, segundaEm: 36, segundo: { dano: 45, derruba: true, lanca: 260 } };

export function iniciarPrisao(L, g) {
  const p = { ...PRISAO, ...g.prisao };
  const alvos = L.alvosCache.filter((a) => {
    const dx = (a.x - L.x) * L.olhar;
    return inimigoVivo(L, a) && dx >= -8 && dx <= p.alcance && Math.abs(a.y - L.y) <= 40;
  }).sort((a, b) => dist(a, L) - dist(b, L)).slice(0, p.max);
  fimPrisao(L);
  if (!alvos.length) return;                                            // sem alvo: sai sem efeito (o custo já foi gasto)
  const s = { g, p, evento: g.evento, q: 0, alvos: [], gr: L.scene.add.graphics() };
  alvos.forEach((a, i) => {
    const gg = { ...g, prisao: undefined, imagens: undefined, derruba: false, lanca: undefined, evento: `${g.evento}:g${i + 1}` };
    const r = a.receberGolpe(L, gg);
    if (r && r !== 'kawarimi') { L.contarAcerto?.(gg, a); a.aplicarPausa?.(gg.pausa ?? 3); }
    s.alvos.push({ a, i: i + 1 });
  });
  L.prisao = s;
}

export function fimPrisao(L) {
  L.prisao?.gr?.destroy();
  for (const spr of L.prisao?.sprs?.values() || []) spr.destroy();
  L.prisao = null;
}

export function atualizarPrisao(L, dt) {
  const s = L.prisao;
  if (!s) return;
  if (!L.vivo || L.removido || L.estado !== 'golpe' || L.golpe?.evento !== s.evento) { fimPrisao(L); return; }   // interrompida: cancela a 2ª rajada
  s.q += dt * QPS * (L.velAtq?.() ?? 1);
  if (s.q < s.p.segundaEm) { desenharAgulhas(L, s, false); return; }
  for (const { a, i } of s.alvos) {
    if (!a.vivo || a.removido) continue;
    const g2 = { nome: `${s.g.nome}:segunda`, pausa: 6, ganhoChakra: 0, ...s.p.segundo, evento: `${s.evento}:g${i}b` };
    const r = a.receberGolpe(L, g2);
    if (r && r !== 'kawarimi') { L.contarAcerto?.(g2, a); a.aplicarPausa?.(g2.pausa); }
  }
  tremer(L.scene, 140, s.p.segundo.tremor ?? 0.008);
  desenharAgulhas(L, s, true);
  fimPrisao(L);
}

// Anel de agulhas em volta de cada alvo: folha `fx:anel_agulhas` (96×48, laço; fx98 da Frente 1) no diâmetro do `raio`; no estouro
// abre ×1,5 e some num fade de 200 ms. Sem a folha: as agulhas desenhadas em código.
function desenharAgulhas(L, s, estouro) {
  if (s.p.visual && s.p.visual !== 'agulhas') return;   // `prisao.visual` 'corvos' (Itachi) / 'areia' (Gaara): a prisão é só o fxGolpe, sem as agulhas da Kin
  if (temFx(L.scene, 'fx:anel_agulhas') && animFx(L.scene, 'fx:anel_agulhas')) {
    const esc = (s.p.raio * 2) / 96;
    s.sprs ??= new Map();
    for (const { a } of s.alvos) {
      let spr = s.sprs.get(a);
      if (!a.vivo || a.removido) { spr?.destroy(); s.sprs.delete(a); continue; }
      if (!spr) { spr = tocarFolha(L.scene.add.sprite(0, 0, 'fx:anel_agulhas').setScale(esc), 'fx:anel_agulhas'); s.sprs.set(a, spr); }
      spr.setPosition(Math.round(a.x), Math.round(a.y - 22)).setDepth(PROF.EFEITOS);
      if (estouro) { s.sprs.delete(a); L.scene.tweens.add({ targets: spr, scale: esc * 1.5, alpha: 0, duration: 200, onComplete: () => spr.destroy() }); }
    }
    return;
  }
  const g = s.gr.clear().setDepth(PROF.EFEITOS), r = s.p.raio;
  for (const { a } of s.alvos) {
    if (!a.vivo || a.removido) continue;
    const cx = a.x, cy = a.y - 22, giro = L.relogio * 0.08, f = estouro ? 1.5 : 1;
    for (let k = 0; k < 12; k++) {
      const ang = giro + (k / 12) * Math.PI * 2, c = Math.cos(ang), n = Math.sin(ang);
      const x0 = Math.round(cx + c * r * f), y0 = Math.round(cy + n * r * 0.45 * f), x1 = Math.round(cx + c * (r * f - 7)), y1 = Math.round(cy + n * (r * f - 7) * 0.45);
      g.lineStyle(1, n > 0 ? 0xe8edf7 : 0x9aa3b2, estouro ? 0.5 : 1).lineBetween(x0, y0, x1, y1);
    }
  }
}

// ---------- Sinfonia da Ilusão (secreto de estado com imagens que atiram) ----------
// `imagens: { quantidade (3), distancia (50), alfa, disparo: { intervalo (45), golpe }, final }` no modo do secreto: as imagens (segue) ficam em volta da Kin;
// a cada `intervalo` quadros cada uma dispara o golpe local (projétil, dono = a Kin) a partir da posição dela no inimigo vivo mais próximo.
// Por tempo: `final` (pulso em volta da Kin e de cada imagem) e somem. Interrompido (morte, limparCombate, troca): somem sem pulso (Modos.encerrarSec).
export function criarImagensEstado(L, m) {
  const c = { quantidade: 3, distancia: 50, alfa: 0.5, ...m.imagens, quadros: Infinity, segue: true };
  return deslocamentos(c.quantidade, c.distancia).map(([ox, oy]) => new Imagem(L, ox, oy, c));
}

export function limparImagens(e) {
  for (const i of e.imgs || []) i.destruir();
  e.imgs = null;
}

export function atualizarSinfonia(L, e, q) {
  for (const i of e.imgs) i.atualizar(q / QPS);
  if (!L.vivo || L.removido) return;
  const d = e.modo.imagens.disparo;
  if (!d) return;
  e.tiro = (e.tiro ?? 0) + q;
  if (e.tiro < (d.intervalo ?? 45)) return;
  e.tiro -= d.intervalo ?? 45;
  const g0 = L.modos.golpeSecreto(e.id, e.modo, d.golpe);
  if (!g0?.projetil) return;
  for (const img of e.imgs) {
    let alvo = null, dm = Infinity;
    for (const a of L.alvosCache || []) { if (inimigoVivo(L, a)) { const k = dist(a, img); if (k < dm) { dm = k; alvo = a; } } }
    if (!alvo || Math.abs(alvo.x - img.x) > (g0.projetil.alcance ?? 300) * 1.3) continue;
    const g = { ...g0, evento: novoEvento() }, p = g.projetil, v = p.velocidade ?? 420;
    const dir = Math.sign(alvo.x - img.x) || L.olhar, T = Math.max(Math.abs(alvo.x - img.x), 20) / v;
    const vy = Math.max(-v * 0.6, Math.min(v * 0.6, (alvo.y - img.y) / T));
    L.projeteis.push(new Projetil(L, g, { x: img.x + dir * (p.saidaX ?? 10) * L.kEsc(), y: img.y, z: img.z + (p.altura ?? 30) * L.kEsc(), vx: dir * v, vy, disparo: novoDisparo() }));
  }
}

// Fim por tempo: pulso `final` (golpe local) em volta da Kin e de cada imagem; um alvo leva uma vez só (evento único).
export function finalSinfonia(L, e, g) {
  if (!g || !L.vivo || L.removido) return;
  const ev = novoEvento(), gp = { ...g, evento: ev }, c = g.caixa || { x: -70, largura: 140, profundidade: 40, alturaMax: 90 };
  const centros = [{ x: L.x, y: L.y, z: L.z }, ...(e.imgs || []).map((i) => ({ x: i.x, y: i.y, z: i.z }))];
  for (const ct of centros) {
    if (g.anel) desenharAnel({ scene: L.scene, x: ct.x, y: ct.y, vivo: true, removido: false }, g);
    const atq = { x: ct.x, y: ct.y, z: ct.z, olhar: L.olhar, def: L.def, equipe: L.equipe, indice: L.indice, id: L.id, dono: L };
    for (const a of L.alvosCache || []) {
      if (!inimigoVivo(L, a)) continue;
      const lo = Math.min(ct.x + c.x, ct.x + c.x + c.largura), hi = Math.max(ct.x + c.x, ct.x + c.x + c.largura);
      if (a.x + 12 <= lo || a.x - 12 >= hi || Math.abs(a.y - ct.y) > (c.profundidade ?? 40) || Math.abs((a.zAcerto ?? a.z ?? 0) - ct.z) > (c.alturaMax ?? 90)) continue;
      const r = a.receberGolpe(atq, gp);
      if (r && r !== 'kawarimi') { L.contarAcerto?.(gp, a); a.aplicarPausa?.(gp.pausa ?? 6); }
    }
  }
  tremer(L.scene, 160, g.tremor ?? 0.01);
}

// ---------- Limpeza (Lutador.limparCombate) ----------
// Sinos e fios são `entidade` (limparCombate já os destrói); aqui as imagens de golpe e a prisão em curso.
export function limparKin(L) {
  for (const i of L.imagens || []) i.destruir();
  L.imagens = [];
  fimPrisao(L);
}
