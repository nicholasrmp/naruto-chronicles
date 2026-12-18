// FRENTE PERSONAGENS (Frente 4) — técnicas do Orochimaru (Lote 19, docs/SPEC_orochimaru_moveset.md): projétil "serpente" que volta (`recolhe`), serpentes do chão
// (só visual), serpente gigante (faixa com aviso), troca de pele da Regeneração (`aoLigar`) e as figuras do Edo Tensei (caixões, Hashirama, Tobirama, raízes, água).
// Funções pequenas chamadas por Lutador.js / Projetil.js / Modos.js / Invocacao.js; os campos estão em docs/CONTRATOS.md §1.2 (Lote 19).
// Nada aqui entra em `scene.inimigos` nem nas listas de alvo: serpentes, caixões e figuras são só desenho (ou, na gigante, uma faixa de dano própria).
import { PROF, QPS } from '../core/constantes.js';
import { subEvento, novoEvento } from './Acertos.js';
import { tremer, tocarFx } from './efeitos.js';
import { NEGATIVOS } from './Status.js';

export const temTecnicaOro = (g) => !!(g.serpentes || g.serpenteGigante);
// Campo `invisivel: true` (em `projetil` e em `serpentes`): o desenho em código só vale de substituto; se a tira do golpe (`golpe.anim`) existe, ela já mostra o efeito e o objeto fica só como colisão/evento.
export const semDesenhoPorArte = (L, g, campo) => !!campo?.invisivel && !!g?.anim && !!L.resolverAnim?.(g.anim);
const inimigoVivo = (L, a) => a !== L && a?.status && a.vivo && !a.removido && a.equipe !== L.equipe;
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2.2);   // profundidade pesa mais (faixa estreita)
const noChao = (scene, y) => { const ch = scene.chao; return ch ? Math.min(ch.yMax, Math.max(ch.yMin, y)) : y; };

// ---------- Projétil "serpente" ----------
// Cobra em código: corpo ondulando da mão do dono até a cabeça (maior). Com `projetil.recolhe` ela, ao chegar no alcance ou acertar o 1º alvo (sem `atravessa`),
// volta encolhendo até o dono e some (só visual: o acerto vale na ida). Projétil recolhendo vira `entidade` (limparCombate o apaga; barreira/desvio o ignoram).
export function iniciarRecolhe(P) {
  if (!P.p.recolhe || P.recolhendo) return false;
  const d = P.dono;
  P.recolhendo = { u: 0, x1: P.x, y1: P.y, z1: P.z, dx0: d.x, dy0: d.y, dz0: d.z, len: Math.max(24, Math.abs(P.x - d.x)) };
  P.entidade = true; P.vx = 0; P.vy = 0; P.vz = null;
  P.desenhar(0);
  return true;
}

export function atualizarRecolhe(P, dt) {
  const d = P.dono, r = P.recolhendo;
  if (!d.vivo || d.removido) { P.destruir(); return; }
  r.u += Math.max(300, (P.p.velocidade ?? 400) * 2) * dt / r.len;   // volta ao dobro da velocidade da ida
  if (r.u >= 1) { P.destruir(); return; }
  const f = 1 - r.u;
  P.x = d.x + (r.x1 - r.dx0) * f; P.y = d.y + (r.y1 - r.dy0) * f; P.z = d.z + (r.z1 - r.dz0) * f;
  P.desenhar(dt);
}

export function desenharSerpente(P, g) {
  const d = P.dono, r = P.recolhendo, k = r ? Math.max(0.35, 1 - r.u * 0.65) : 1;   // a cabeça encolhe na volta
  const x0 = Math.round(d.x + P.olhar * 10), y0 = Math.round(d.y - d.z - (P.p.altura ?? 30));
  const px = Math.round(P.x), py = Math.round(P.y - P.z), n = 14, t = d.relogio * 0.5;
  const comp = Math.hypot(px - x0, py - y0), amp = Math.min(5, comp * 0.12) * k;
  let nx = 0, ny = 1; if (comp > 0.5) { nx = -(py - y0) / comp; ny = (px - x0) / comp; }   // perpendicular ao corpo (ondulação)
  for (let i = 0; i <= n; i++) {
    const f = i / n, o = Math.sin(f * Math.PI * 3 - t) * amp * Math.sin(f * Math.PI);
    const x = Math.round(x0 + (px - x0) * f + nx * o), y = Math.round(y0 + (py - y0) * f + ny * o), rr = Math.max(1, Math.round((1.4 + f * 1.8) * k));
    g.fillStyle(i % 2 ? 0x5f8a3c : 0x6f9a3e, 1).fillCircle(x, y, rr);
    if (i % 3 === 0) g.fillStyle(0xd8dc8a, 1).fillRect(x, y, 1, 1);
  }
  const hx = px + P.olhar * 2, w = Math.round(9 * k), h = Math.round(6 * k);
  g.fillStyle(0x3b5a28, 1).fillEllipse(hx, py, w + 2, h + 2);
  g.fillStyle(0x6f9a3e, 1).fillEllipse(hx, py, w, h);
  g.fillStyle(0xffd24a, 1).fillRect(hx + P.olhar * 2 - 1, py - 2, 2, 2);
  g.fillStyle(0x000000, 1).fillRect(hx + P.olhar * 2, py - 2, 1, 1);
  g.lineStyle(1, 0xc4281a, 1).lineBetween(hx + P.olhar * Math.round(w / 2), py, hx + P.olhar * Math.round(w / 2 + 4 * k), py + (Math.floor(d.relogio / 4) % 2 ? 1 : -1));   // língua
}

// ---------- Serpentes do chão (golpe `serpentes`, só visual) ----------
// `serpentes: { quadros (30), quantidade (4), altura (50) }`: no tique `inicio` serpentes saem do chão sobre a área da caixa do golpe e voltam para baixo.
const SERPENTES = { quadros: 30, quantidade: 4, altura: 50 };
const FOLHA_CHAO = 'fx:orochimaru_serpentes_chao';

class SerpentesChao {
  constructor(L, g) {
    const c = { ...SERPENTES, ...g.serpentes }, cx = g.caixa || { x: -40, largura: 80, profundidade: 20 };
    this.L = L; this.scene = L.scene; this.vivo = true; this.entidade = true; this.c = c; this.q = 0;
    const a = L.x + L.olhar * cx.x, b = L.x + L.olhar * (cx.x + cx.largura), lo = Math.min(a, b), hi = Math.max(a, b), pr = cx.profundidade ?? 20;
    this.cobras = Array.from({ length: c.quantidade }, (_, i) => ({
      x: lo + (hi - lo) * (i + 0.5) / c.quantidade, y: noChao(this.scene, (c.centro?.y ?? L.y) + ((i % 3) - 1) * pr * 0.55), atraso: (i * 3) % 8, fase: i * 1.7, alt: c.altura * (0.75 + 0.25 * ((i * 5) % 4) / 3),
    }));
    this.gr = this.scene.add.graphics();
    // Folha `fx:orochimaru_serpentes_chao` (8 quadros, âncora base, com a faixa de terra): uma no centro da área ou, em área larga (> 120 px), uma em cada ponta; sem a folha, as cobras em código.
    this.sprs = [];
    if (this.scene.textures.exists(FOLHA_CHAO)) {
      const cy = this.cobras.reduce((t, s) => t + s.y, 0) / this.cobras.length, larg = hi - lo, xs = larg > 120 ? [lo + larg * 0.25, lo + larg * 0.75] : [(lo + hi) / 2];
      for (const x of xs) {
        const spr = tocarFx(this.scene, FOLHA_CHAO, x, cy + 2, { depth: PROF.LUTADORES + L.y + 0.4 });
        if (spr) { spr.anims.timeScale = (8 / 12 * QPS) / c.quadros; this.sprs.push(spr); }
      }
    }
    this.desenhar();
  }

  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS;
    if (this.q >= this.c.quadros || !this.L.vivo || this.L.removido) { this.destruir(); return; }
    this.desenhar();
  }

  desenhar() {
    const g = this.gr.clear().setDepth(PROF.LUTADORES + this.L.y + 0.4);
    if (this.sprs.length) return;   // a folha já desenha
    for (const s of this.cobras) {
      const u = Math.min(1, Math.max(0, (this.q - s.atraso) / Math.max(1, this.c.quadros - s.atraso)));
      if (u <= 0) continue;
      const h = Math.round(s.alt * Math.pow(Math.sin(Math.PI * u), 0.7)), x = Math.round(s.x), y = Math.round(s.y);
      g.fillStyle(0x1a1410, 0.55).fillEllipse(x, y, 16, 5);   // buraco no chão
      const n = Math.max(2, Math.round(h / 5));
      for (let i = 0; i <= n; i++) {
        const f = i / n, sx = Math.round(x + Math.sin(f * 4 + this.q * 0.25 + s.fase) * 4 * f), sy = Math.round(y - h * f);
        g.fillStyle(i % 2 ? 0x5f8a3c : 0x6f9a3e, 1).fillCircle(sx, sy, 3);
        if (i % 3 === 0) g.fillStyle(0xd8dc8a, 1).fillRect(sx, sy, 1, 1);
      }
      if (h > 6) {
        const hx = Math.round(x + Math.sin(4 + this.q * 0.25 + s.fase) * 4), hy = y - h;
        g.fillStyle(0x3b5a28, 1).fillEllipse(hx, hy - 1, 11, 8).fillStyle(0x6f9a3e, 1).fillEllipse(hx, hy - 1, 9, 6);
        g.fillStyle(0xffd24a, 1).fillRect(hx + 1, hy - 3, 2, 2);
        g.lineStyle(1, 0xc4281a, 1).lineBetween(hx + 5, hy - 1, hx + 8, hy - 1);
      }
    }
  }

  aoFimFase() { this.destruir(); }
  destruir() { this.vivo = false; this.gr?.destroy(); this.gr = null; for (const s of this.sprs) s.destroy(); this.sprs = []; }
}

// No tique `inicio` (tecnicaInstantanea).
export function criarSerpentes(L, g) { L.projeteis.push(new SerpentesChao(L, g)); }

// ---------- Serpente gigante (golpe `serpenteGigante`) ----------
// `serpenteGigante: { telegrafo (24), largura (320), profundidade (40), quadros (40), dano, derruba, lanca?, sprite ("serpente_gigante") }`: surge atrás do dono;
// `telegrafo` quadros de faixa de aviso no chão à frente; depois avança pela faixa (até `quadros` no total) e todo inimigo que ela alcança leva 1 acerto
// (sub-evento :sg). Sem colisão, não é alvo; uma por dono; some em fumaça. Entidade do dono: some com a morte e em limparCombate.
const GIGANTE = { telegrafo: 24, largura: 320, profundidade: 40, quadros: 40, dano: 70, derruba: true, lanca: 260, sprite: 'serpente_gigante' };
// Folha `fx:orochimaru_gigante_morder` (8 quadros, 228×150 desde a rodada 2 — serpente marrom sem chão de terra —, 12 fps, base à esquerda): o quadro 4 (de 0) é o bote; começa 4 × 5 = 20 quadros antes do fim do telégrafo para o bote cair no 1º acerto.
const FX_MORDER = 'fx:orochimaru_gigante_morder', PICO_MORDER = 4 * 5;
const ARTE_SG = { origemX: 0.3672, origemY: 0.97222, escala: 1.6 };

class SerpenteGigante {
  constructor(L, g) {
    const c = { ...GIGANTE, ...g.serpenteGigante }, s = L.scene, dir = L.olhar;
    this.L = L; this.scene = s; this.vivo = true; this.entidade = true; this.serpenteGigante = true; this.c = c; this.g = g;
    this.dir = dir; this.x0 = L.x; this.y = L.y; this.q = 0; this.hx = L.x - dir * 50; this.acertados = new Set(); this.avancou = false;
    this.gr = s.add.graphics().setDepth(PROF.LUTADORES + L.y + 0.3);   // corpo sem arte
    this.grFaixa = s.add.graphics().setDepth(PROF.CHAO + 40);          // faixa de aviso no chão
    const a0 = `${c.sprite}:parado`;
    this.arteFx = s.textures.exists(FX_MORDER); this.spr = null;
    if (!this.arteFx) this.spr = c.sprite && s.anims.exists(a0)
      ? s.add.sprite(0, 0, s.anims.get(a0).frames[0].textureKey).setOrigin(ARTE_SG.origemX, ARTE_SG.origemY).setScale(ARTE_SG.escala).setFlipX(dir < 0) : null;
    this.spr?.play(a0);
    this.desenhar();
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.L, c = this.c;
    if (!L.vivo || L.removido || L.vida <= 0) { this.destruir(); return; }   // golpe letal: o KO só vem ao tocar o chão, mas a serpente já não ataca
    this.q += dt * QPS;
    if (this.arteFx && !this.sprFx && this.q >= c.telegrafo - PICO_MORDER) {   // sobe do chão à frente do dono e dá o bote no fim do telégrafo
      this.sprFx = true;
      const spr = tocarFx(this.scene, FX_MORDER, this.x0 + this.dir * 40, this.y + 2, { depth: PROF.LUTADORES + this.y + 0.3, flipX: this.dir < 0, laco: false });
      if (spr) {
        spr.setOrigin(0, 1); this.spr = spr;
        // rodada 2 (Frente 1: arte nova sem a faixa de terra): fumaça na base ao surgir (quadro 0) e ao afundar (quadro 7)
        const xb = this.x0 + this.dir * 60, yb = this.y - 14, L = this.L;
        L.fumaca(xb, yb, { escala: 1.3 });
        spr.on('animationupdate', (an, fr) => { if (fr.index - 1 === 7 && !this.fumou) { this.fumou = true; L.fumaca(xb, yb, { escala: 1.3 }); } });
      }
    }
    if (this.q >= c.quadros) { this.sumir(); return; }
    if (this.q >= c.telegrafo) {
      if (!this.avancou) { this.avancou = true; const a1 = `${c.sprite}:ataque1`; if (!this.arteFx && this.spr && this.scene.anims.exists(a1)) this.spr.play(a1); tremor(this.scene); }
      const u = Math.min(1, (this.q - c.telegrafo) / Math.max(1, c.quadros - c.telegrafo));
      this.hx = this.x0 + this.dir * (c.largura * u);
      this.golpear(alvos);
    }
    this.desenhar();
  }

  // Todo inimigo na faixa que a cabeça já alcançou leva 1 acerto (um alvo que ainda não pode ser acertado — caído, invencível — é tentado de novo no quadro seguinte).
  golpear(alvos) {
    const L = this.L, c = this.c, d = this.dir;
    for (const a of alvos || []) {
      if (!inimigoVivo(L, a) || this.acertados.has(a) || typeof a.receberGolpe !== 'function') continue;
      const dx = (a.x - this.x0) * d;
      if (dx < -12 || dx > c.largura + 12 || Math.abs(a.y - this.y) > c.profundidade || (a.x - this.hx) * d > 14) continue;
      const g = { nome: `${this.g.nome}:serpente`, dano: c.dano, derruba: c.derruba, lanca: c.lanca, empurrao: c.empurrao ?? 30, status: c.status, pausa: c.pausa ?? 6, tremor: c.tremor ?? 0.01,
        ganhoChakra: 0, evento: subEvento(this.g, 'sg').evento };
      const atq = { x: this.hx - d * 6, y: this.y, z: 0, olhar: d, def: L.def, equipe: L.equipe, indice: L.indice, id: L.id, dono: L };
      const r = a.receberGolpe(atq, g);
      if (!r) continue;
      this.acertados.add(a);
      if (r !== 'kawarimi') { L.contarAcerto?.(g, a); a.aplicarPausa?.(g.pausa); }
    }
  }

  sumir() { this.L.fumaca(this.hx, this.y - 20, { escala: 1.2 }); this.destruir(); }

  desenhar() {
    const c = this.c, d = this.dir, g = this.gr.clear(), gf = this.grFaixa.clear();
    if (this.q < c.telegrafo) {   // faixa de aviso no chão à frente (pisca mais rápido perto do fim)
      const pisca = 0.16 + 0.14 * Math.sin(this.q * (0.35 + 0.5 * this.q / c.telegrafo)), x1 = this.x0, x2 = this.x0 + d * c.largura;
      gf.fillStyle(0xc4281a, pisca).fillRect(Math.min(x1, x2), Math.round(this.y - c.profundidade * 0.5), c.largura, Math.round(c.profundidade));
      gf.lineStyle(1, 0xff6a4a, 0.7).strokeRect(Math.min(x1, x2), Math.round(this.y - c.profundidade * 0.5), c.largura, Math.round(c.profundidade));
    }
    const subida = Math.min(1, this.q / 10), x = Math.round(this.hx), y = Math.round(this.y + 2);
    if (this.arteFx) return;   // a folha cuida do corpo
    if (this.spr) { this.spr.setPosition(x, y).setDepth(PROF.LUTADORES + this.y + 0.3).setAlpha(subida).setFlipX(d < 0); return; }
    // sem arte da fauna: corpo ondulado verde com cabeça em código
    const n = 16, alt = 46 * subida;
    for (let i = n; i >= 0; i--) {
      const f = i / n, cx = Math.round(x - d * f * 70), cy = Math.round(y - 6 - alt * Math.sin(Math.min(1, f * 1.2) * Math.PI * 0.5) * (1 - f * 0.5) - Math.sin(f * 7 + this.q * 0.3) * 4), r = Math.round(11 - f * 6);
      g.fillStyle(i % 2 ? 0x4d7a30 : 0x5f8a3c, 1).fillCircle(cx, cy, r);
    }
    g.fillStyle(0x3b5a28, 1).fillEllipse(x + d * 4, y - 6 - alt, 26, 18).fillStyle(0xffd24a, 1).fillRect(x + d * 8, y - 12 - alt, 4, 3);
  }

  aoFimFase() { this.destruir(); }
  destruir() { this.vivo = false; this.gr?.destroy(); this.grFaixa?.destroy(); this.spr?.destroy(); this.gr = this.grFaixa = this.spr = null; }
}

const tremor = (scene) => tremer(scene, 120, 0.006);

// No tique `inicio`: uma por dono (o novo uso troca a anterior).
export function invocarSerpenteGigante(L, g) {
  for (const p of L.projeteis) if (p.serpenteGigante && p.vivo) p.destruir();
  L.projeteis.push(new SerpenteGigante(L, g));
}

// ---------- Regeneração (`aoLigar`) ----------
// Campo de modo `aoLigar: { cura (fração da vida máx.), limpaStatus (true) }`: ao ligar cura sem passar do máximo (emite a vida), tira os status negativos e solta a pele velha.
export function aoLigarModo(L, m) {
  const a = m.aoLigar;
  if (!a || !L.vivo || L.removido) return;
  if (a.cura) {
    const v = Math.min(L.vidaMax, L.vida + a.cura * L.vidaMax);
    if (v !== L.vida) { L.vida = v; L.emitirVida(); }
  }
  if (a.limpaStatus) L.status.limpar(NEGATIVOS);
  L.projeteis.push(new PeleVelha(L));
  // rodada 2 (Frente 1, "não aparece nenhum efeito"): coluna de pele e faíscas verdes nos pés, na frente do corpo, e pulso de tinta verde-clara no corpo (~0,4 s)
  const fx = a.fx ?? 'fx:orochimaru_regeneracao';
  tocarFx(L.scene, fx, L.x, L.y - L.z + 1, { ancora: 'base', depth: PROF.LUTADORES + L.y + 0.6 });
  L.projeteis.push(new PulsoVerde(L, a.pulso));
}

// Pele velha caindo: silhueta cinza (cópia do sprite do dono) que fica no chão e some em fade (~70 quadros).
class PeleVelha {
  constructor(L) {
    const s = L.scene, c = L.corpo;
    this.L = L; this.vivo = true; this.entidade = true; this.peleVelha = true; this.q = 0; this.qMax = 70; this.sx0 = c.scaleX; this.sy0 = c.scaleY; this.x = L.x; this.y = L.y; this.z = L.z; this.recuo = -(L.olhar || 1) * 6;   // desliza 6 px para trás antes de sumir
    this.obj = L.temSprite
      ? s.add.sprite(L.x, L.y - L.z, c.texture.key, c.frame.name).setOrigin(c.originX, c.originY).setScale(c.scaleX, c.scaleY).setFlipX(c.flipX)
      : s.add.rectangle(L.x, L.y - L.z, c.width, c.height, 0x9a9a9a).setOrigin(0.5, 1);
    if (this.obj.setTint) this.obj.setTint(0xc8ccb8); else this.obj.setFillStyle(0xc0c0c0);   // mais clara (rodada 2)
    this.desenhar();
  }

  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS;
    if (this.q >= this.qMax || this.L.removido) { this.destruir(); return; }
    this.desenhar();
  }

  desenhar() {
    const u = this.q / this.qMax;   // cai um pouco e some
    this.obj.setPosition(Math.round(this.x + this.recuo * Math.min(1, u * 2.5)), Math.round(this.y - this.z + 4 * u)).setDepth(PROF.LUTADORES + this.y - 0.3).setAlpha(0.75 * (1 - Math.max(0, (u - 0.4) / 0.6))).setScale(this.sx0, this.sy0 * (1 - 0.12 * u));
  }

  aoFimFase() { this.destruir(); }
  destruir() { this.vivo = false; this.obj?.destroy(); this.obj = null; }
}

// Pulso verde-claro (#c8f0b0) no corpo ao ligar a Regeneração: silhueta do quadro atual do dono, em tinta cheia, que acompanha o corpo e some em `quadros` (24 ≈ 0,4 s).
class PulsoVerde {
  constructor(L, c = {}) {
    this.L = L; this.vivo = true; this.entidade = true; this.pulsoVerde = true; this.q = 0; this.qMax = c.quadros ?? 24; this.cor = c.cor ?? 0xc8f0b0;
    this.obj = L.temSprite ? L.scene.add.sprite(0, 0, L.corpo.texture.key, L.corpo.frame.name).setTintFill(this.cor) : null;
    this.desenhar();
  }
  atualizar(dt) {
    if (!this.vivo) return;
    this.q += dt * QPS;
    if (this.q >= this.qMax || this.L.removido || !this.obj) { this.destruir(); return; }
    this.desenhar();
  }
  desenhar() {
    const c = this.L.corpo, o = this.obj; if (!o || !c) return;
    const u = this.q / this.qMax;
    o.setTexture(c.texture.key, c.frame.name).setOrigin(c.originX, c.originY).setScale(c.scaleX, c.scaleY).setFlipX(c.flipX)
      .setPosition(c.x, c.y).setDepth(c.depth + 0.1).setVisible(c.visible).setAlpha(0.7 * Math.sin(Math.PI * Math.min(1, u * 1.6 + 0.1)) * (1 - u * 0.4));
  }
  aoFimFase() { this.destruir(); }
  destruir() { this.vivo = false; this.obj?.destroy(); this.obj = null; }
}

// ---------- Edo Tensei (secreto `tipo: "invocacao"` com `invocacao.figuras`) ----------
// Em vez do corpo do sapo, a InvocacaoAutonoma ganha esta camada (arte da Frente 1, 2026-12-12): dois caixões (fx:edo_caixao) sobem do chão atrás do dono
// e abrem; Hashirama e Tobirama (data/characters/<id>.json, só a arte) aparecem na frente deles, viram para o alvo e fazem o jutsu: o toque no chão do Hashirama
// (quadro 4) solta as raízes (fx:mokuton_raizes) no alvo; o empurrão do Tobirama (quadro 5) solta a onda (fx:tobirama_onda) que nasce da palma dele e anda só
// para a frente até cobrir a área. No fim, cada corpo vira cinza (fx:edo_desfazer) e o caixão afunda (folha de trás para frente). Sem colisão, não são alvo.
// Sem as folhas: silhuetas, raízes e água em código (o desenho antigo).
const FIGURAS = [
  { id: 'hashirama', nome: 'Hashirama', atras: 52, dy: -12, cabelo: 0x2a1a12, armadura: 0x8a2a24, pele: 0xe0b890, gesto: 4, visual: 'raizes' },
  { id: 'tobirama', nome: 'Tobirama', atras: 104, dy: 12, cabelo: 0xe8e8ee, armadura: 0x2a4a8a, pele: 0xd8b088, gesto: 5, visual: 'agua' },
];
const EDO = { caixao: 'fx:edo_caixao', raizes: 'fx:mokuton_raizes', onda: 'fx:tobirama_onda', desfazer: 'fx:edo_desfazer',
  fpsCaixao: 10, surge: 4, picoRaizes: 10, picoOnda: 10, passoOnda: 104, intervaloOnda: 4, palma: 46, alturaPalma: 0, fimDesfaz: 54, someDesfaz: 12 };
// Edo Tensei LIVRE (`invocacao.livre`, revisão do usuário 2026-12-12: "os dois Hokages por 1 min andando e atacando livremente e soltando jutsus"):
// cada Hokage é um aliado autônomo, invulnerável e fora das listas de alvo (os inimigos não o enxergam). Vai até o inimigo vivo mais próximo na tela
// (o Tobirama prefere outro alvo que o do Hashirama), bate de perto (`golpe`, quadro `contato` do ataque1) e solta o jutsu dele a cada `intervalo` s:
// Hashirama = raízes no alvo (aviso no chão, dano no pico da folha); Tobirama = onda que nasce da palma e anda só para a frente (cada alvo é pego quando
// a onda chega nele). Sem inimigo na tela, volta para perto do dono. Os caixões afundam depois da entrada e voltam no fim: o Hokage vira cinza na frente.
const LIVRE = {
  velocidade: 120, alcance: 50, faixa: 12, encosta: 44, saida: 1.0, folga: 28,
  golpe: { nome: 'Golpe do Hokage', dano: 12, empurrao: 10, atordoamento: 18, pausa: 4, intervalo: 46, contato: 1 },
  jutsus: {
    hashirama: { primeiro: 2, intervalo: 6, area: { largura: 120, profundidade: 40 },
      golpe: { nome: 'Raízes de Hashirama', dano: 30, pausa: 6, empurrao: 8, elemento: 'madeira', status: [{ tipo: 'amarrado' }] } },
    tobirama: { primeiro: 3.5, intervalo: 6, alcance: 300, faixa: 30, area: { largura: 360, profundidade: 50 },
      golpe: { nome: 'Onda de Tobirama', dano: 32, pausa: 6, derruba: true, lanca: 200, empurrao: 24, elemento: 'agua', status: [{ tipo: 'molhado' }] } },
  },
};
const SOBE = 20, FECHA = 40;   // (sem arte) quadros para o caixão subir / para fechar no fim

export class FigurasEdo {
  constructor(inv) {
    const L = inv.dono, s = inv.scene, dir = L.olhar;
    this.inv = inv; this.scene = s; this.t = 0; this.efeitos = []; this.dir = dir; this.pend = [];
    this.livre = inv.c.livre ? { ...LIVRE, ...inv.c.livre } : null;   // Edo Tensei livre (revisão do usuário): os Hokages andam e atacam sozinhos
    this.gr = s.add.graphics();                                   // caixões e silhuetas (sem arte)
    this.grAv = s.add.graphics().setDepth(PROF.CHAO + 41);        // avisos no chão (acima do véu do secreto)
    this.grFx = s.add.graphics().setDepth(PROF.LUTADORES + 400);  // raízes e água em código (sem folha)
    this.arte = s.textures.exists(EDO.caixao) && FIGURAS.every((f) => s.anims.exists(`${f.id}:parado`));
    const v = s.cameras?.main?.worldView;
    this.fig = FIGURAS.map((f) => {
      let x = L.x - dir * f.atras;
      if (v && this.arte) x = Phaser.Math.Clamp(x, v.x + 50, v.right - 50);   // encostado na borda: os caixões nascem dentro da tela
      const y = noChao(s, L.y + f.dy), o = { ...f, x, y, ativo: 0, olhar: dir };
      if (this.arte) {
        o.caixao = s.add.sprite(Math.round(x), y, EDO.caixao, 0).setOrigin(0.5, 1).setDepth(PROF.LUTADORES + y - 1);
        o.corpo = s.add.sprite(Math.round(x), y + 2, `${f.id}:parado`).setOrigin(0.5, 0.96875).setDepth(PROF.LUTADORES + y + 2).setFlipX(dir < 0).setVisible(false);
        o.corpo.on('animationupdate', (an, fr) => { if (o.acao) this.quadroAcao(o, an.key, fr.index - 1); else if (fr.index - 1 === f.gesto) this.gesto(o); });
        o.corpo.on('animationcomplete', (an) => { if (o.acao && an.key === o.acao.anim) this.fimAcao(o); });
      }
      return o;
    });
  }

  // A figura do ataque vira para o alvo e faz o jutsu; o gesto (quadro `gesto`) solta o efeito.
  agir(quem, m) {
    const f = this.fig.find((o) => o.id === quem); if (!f) return;
    f.ativo = 36; f.mira = m;
    if (!f.corpo) return;
    if (m) { f.olhar = m.x < f.x ? -1 : 1; f.corpo.setFlipX(f.olhar < 0); }
    if (this.scene.anims.exists(`${f.id}:jutsu`)) f.corpo.play(`${f.id}:jutsu`).chain(`${f.id}:parado`);
    else this.gesto(f);
  }

  gesto(f) {
    const s = this.scene, m = f.mira; if (!m || !f.corpo?.visible) return;
    if (f.visual === 'raizes') {
      const larg = f.larg ?? 120, spr = tocarFx(s, EDO.raizes, m.x, m.y + 2, { ancora: 'base', depth: PROF.LUTADORES + m.y + 0.5, escala: Math.max(1, larg / 120) });
      if (spr) { tremer(s, 140, 0.008); f.fxFeito = true; }
      return;
    }
    // Onda: nasce na palma e anda só para a frente, folha após folha, até passar do fim da área do golpe.
    const dir = f.olhar, x0 = f.x + dir * EDO.palma, fimX = m.x + dir * ((f.larg ?? 360) / 2);
    const n = Math.max(1, Math.ceil(((fimX - x0) * dir - 40) / EDO.passoOnda) + 1);
    if (!s.textures.exists(EDO.onda)) return;
    f.fxFeito = true;
    for (let i = 0; i < n; i++) {
      const k = n > 1 ? i / (n - 1) : 1, x = x0 + dir * (72 + i * EDO.passoOnda), y = f.y + (m.y - f.y) * k;
      s.time.delayedCall(i * EDO.intervaloOnda * 1000 / QPS, () => { if (this.gr) tocarFx(s, EDO.onda, x, y + 2, { ancora: 'base', depth: PROF.LUTADORES + y + 0.5, flipX: dir < 0 }); });
    }
    tremer(s, 160, 0.008);
  }

  // Área de aviso no chão (elipse pulsando).
  avisar(e, mx, my, larg, prof, quadros) {
    const f = this.fig.find((o) => o.id === e.quem); if (f) { f.larg = larg; f.fxFeito = false; }
    this.efeitos.push({ tipo: 'aviso', visual: e.visual, x: mx, y: my, larg, prof, q: 0, qMax: quadros });
  }
  // Tique do golpe: com arte, o efeito já saiu no gesto (se o gesto não aconteceu, sai agora); sem arte, o desenho em código.
  atacar(e, mx, my, larg, prof) {
    this.efeitos = this.efeitos.filter((o) => !(o.tipo === 'aviso' && o.x === mx && o.y === my));
    const f = this.fig.find((o) => o.id === e.quem);
    if (this.arte && f) { if (!f.fxFeito) this.gesto(f); if (f.fxFeito) return; }
    this.efeitos.push({ tipo: e.visual, x: mx, y: my, larg, prof, q: 0, qMax: e.visual === 'agua' ? 30 : 26 });
    tremer(this.scene, 160, e.visual === 'agua' ? 0.008 : 0.01);
  }

  atualizar(dt, alvos = []) {
    this.t += dt * QPS;
    if (this.livre && this.arte) this.atualizarLivre(dt, alvos);
    for (const o of this.efeitos) o.q += dt * QPS;
    this.efeitos = this.efeitos.filter((o) => o.q < o.qMax);
    for (const f of this.fig) if (f.ativo > 0) f.ativo -= dt * QPS;
    if (this.livre && this.arte) { /* caixões e corpos em atualizarLivre */ } else if (this.arte) this.atualizarArte(); else this.desenhar(Math.min(1, Math.max(0, (this.t - (this.inv.duracao - FECHA)) / FECHA)));
    const gAv = this.grAv.clear(), gFx = this.grFx.clear();
    for (const o of this.efeitos) this.desenharEfeito(o.tipo === 'aviso' ? gAv : gFx, o);
  }

  // Caixão: abre (q0–q5) e fica aberto; o Hokage surge no quadro `surge`. No fim: cinza sobre o corpo e o caixão afunda (q5→q0).
  atualizarArte() {
    const s = this.scene, qc = QPS / EDO.fpsCaixao, fim = this.inv.duracao - EDO.fimDesfaz;
    for (const f of this.fig) {
      let qf = Math.min(5, Math.floor(this.t / qc));
      if (this.t >= fim) {
        if (!f.desfez) { f.desfez = true; tocarFx(s, EDO.desfazer, f.corpo.x, f.y + 2, { ancora: 'base', depth: PROF.LUTADORES + f.y + 3, flipX: f.olhar < 0 }); }
        if (this.t >= fim + EDO.someDesfaz) f.corpo.setVisible(false);
        qf = Math.max(0, 5 - Math.floor((this.t - fim - EDO.someDesfaz) / qc * 0.8));
        if (this.t - fim - EDO.someDesfaz > 5 * qc / 0.8 + 4) f.caixao.setVisible(false);
      } else if (qf >= EDO.surge && !f.corpo.visible) { f.corpo.setVisible(true).play(`${f.id}:parado`); }
      f.caixao.setFrame(Math.max(0, qf));
    }
  }

  // ---------- modo livre ----------
  atualizarLivre(dt, alvos) {
    const dq = dt * QPS, s = this.scene, lv = this.livre, qc = QPS / EDO.fpsCaixao, total = this.inv.duracao;
    const fimAcao = total - 90, fim = total - EDO.fimDesfaz, sai = lv.saida * QPS + EDO.surge * qc;
    for (let i = this.pend.length - 1; i >= 0; i--) { const p = this.pend[i]; p.q -= dq; if (p.q <= 0) { this.pend.splice(i, 1); p.fn(); } }
    const v = s.cameras?.main?.worldView;
    for (const f of this.fig) {
      f.cdGolpe = Math.max(0, (f.cdGolpe ?? 0) - dq);
      f.cdJutsu = (f.cdJutsu ?? (lv.jutsus[f.id]?.primeiro ?? 3) * QPS) - dq;
      // caixão: abre (q0–q5), o Hokage surge no q`surge`; depois de `saida` s afunda (q5→q0); no fim volta onde o Hokage está, abre, e afunda depois da cinza
      let qf;
      if (this.t < fimAcao) {
        const tf = this.t - sai;
        qf = tf < 0 ? Math.min(5, Math.floor(this.t / qc)) : 5 - Math.floor(tf / qc);
        if (qf >= EDO.surge && !f.corpo.visible && this.t < sai) f.corpo.setVisible(true).play(`${f.id}:parado`);
      } else {
        if (!f.voltou) { f.voltou = true; f.acao = null; f.corpo.play(`${f.id}:parado`); f.caixao.setPosition(Math.round(f.x), f.y - 1).setDepth(PROF.LUTADORES + f.y - 1); }
        qf = Math.min(5, Math.floor((this.t - fimAcao) / qc));
        if (this.t >= fim) {
          if (!f.desfez) { f.desfez = true; tocarFx(s, EDO.desfazer, f.x, f.y + 2, { ancora: 'base', depth: PROF.LUTADORES + f.y + 3, flipX: f.olhar < 0 }); }
          if (this.t >= fim + EDO.someDesfaz) f.corpo.setVisible(false);
          qf = 5 - Math.floor((this.t - fim - EDO.someDesfaz) / qc * 0.8);
        }
      }
      f.caixao.setVisible(qf >= 0).setFrame(Phaser.Math.Clamp(qf, 0, 5));
      if (!f.corpo.visible || this.t >= fimAcao) continue;
      if (f.acao) { f.acao.q += dq; if (f.acao.q > 120) this.fimAcao(f); continue; }
      this.decidir(f, alvos, dt, v);
    }
  }

  // Escolhe o alvo, solta o jutsu (se pronto), bate (se perto) ou anda até ele; sem alvo, volta para perto do dono.
  decidir(f, alvos, dt, v) {
    const lv = this.livre, L = this.inv.dono, j = lv.jutsus[f.id];
    const vivos = (alvos || []).filter((a) => inimigoVivo(L, a) && (!v || (a.x > v.x - 10 && a.x < v.right + 10)))
      .sort((a, b) => dist(a, f) - dist(b, f));
    const outro = this.fig.find((o) => o !== f)?.alvo;
    const alvo = f.id === 'tobirama' && vivos.length > 1 && vivos[0] === outro ? vivos[1] : vivos[0];
    f.alvo = alvo || null;
    let tx, ty;
    if (alvo) {
      const lado = Math.sign(f.x - alvo.x) || -f.olhar;
      this.virar(f, alvo.x);
      const dx = Math.abs(alvo.x - f.x), dy = Math.abs(alvo.y - f.y);
      if (j && f.cdJutsu <= 0 && (f.id === 'hashirama' || (dx <= j.alcance && dy <= j.faixa))) { this.lancarJutsu(f, alvo); return; }
      if (dx <= lv.alcance && dy <= lv.faixa) { if (f.cdGolpe <= 0) this.bater(f); else this.parar(f); return; }
      tx = alvo.x + lado * lv.encosta; ty = alvo.y;
    } else {
      const k = FIGURAS.indexOf(FIGURAS.find((o) => o.id === f.id));
      tx = L.x - L.olhar * (52 + k * 52); ty = noChao(this.scene, L.y + (k ? 12 : -12));
      if (Math.abs(tx - f.x) < 10 && Math.abs(ty - f.y) < 4) { f.olhar = L.olhar; f.corpo.setFlipX(f.olhar < 0); this.parar(f); return; }
    }
    if (v) tx = Phaser.Math.Clamp(tx, v.x + lv.folga, v.right - lv.folga);
    const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy * 2) || 1, passo = lv.velocidade * dt;
    if (d < 3) { this.parar(f); return; }
    f.x += dx / d * Math.min(passo, Math.abs(dx)); f.y = noChao(this.scene, f.y + Math.sign(dy) * Math.min(passo * 0.5, Math.abs(dy)));
    if (Math.abs(dx) > 2) this.virar(f, tx);
    this.posicionar(f);
    const anda = this.scene.anims.exists(`${f.id}:andar`) ? `${f.id}:andar` : `${f.id}:parado`;
    if (f.corpo.anims.currentAnim?.key !== anda) f.corpo.play(anda);
  }

  virar(f, x) { f.olhar = x < f.x ? -1 : 1; f.corpo.setFlipX(f.olhar < 0); }
  parar(f) { if (f.corpo.anims.currentAnim?.key !== `${f.id}:parado`) f.corpo.play(`${f.id}:parado`); }
  posicionar(f) { f.corpo.setPosition(Math.round(f.x), Math.round(f.y) + 2).setDepth(PROF.LUTADORES + f.y + 0.2); }

  // Golpe de perto: ataque1 (sem a tira: o jutsu, com o contato no gesto); o dano sai no quadro `contato`.
  bater(f) {
    const lv = this.livre, tem = this.scene.anims.exists(`${f.id}:ataque1`);
    const anim = tem ? `${f.id}:ataque1` : `${f.id}:jutsu`;
    f.cdGolpe = lv.golpe.intervalo;
    f.acao = { tipo: 'golpe', anim, quadro: tem ? lv.golpe.contato : f.gesto, q: 0 };
    f.corpo.play(anim);
  }

  lancarJutsu(f, alvo) {
    const j = this.livre.jutsus[f.id];
    f.cdJutsu = j.intervalo * QPS; f.mira = { x: alvo.x, y: alvo.y }; f.larg = j.area.largura;
    f.acao = { tipo: 'jutsu', anim: `${f.id}:jutsu`, quadro: f.gesto, q: 0 };
    const tel = f.gesto * QPS / 12 + EDO.picoRaizes;
    if (f.id === 'hashirama') this.efeitos.push({ tipo: 'aviso', visual: 'raizes', x: alvo.x, y: alvo.y, larg: j.area.largura, prof: j.area.profundidade, q: 0, qMax: tel });
    else { const cx = f.x + f.olhar * (EDO.palma + j.area.largura / 2); this.efeitos.push({ tipo: 'aviso', visual: 'agua', x: cx, y: f.y, larg: j.area.largura, prof: j.area.profundidade, q: 0, qMax: tel }); }
    if (this.scene.anims.exists(f.acao.anim)) f.corpo.play(f.acao.anim); else this.quadroAcao(f, f.acao.anim, f.acao.quadro);
  }

  quadroAcao(f, chave, quadro) {
    const a = f.acao; if (!a || a.feito || chave !== a.anim || quadro !== a.quadro) return;
    a.feito = true;
    if (a.tipo === 'golpe') this.golpeDePerto(f);
    else if (f.id === 'hashirama') this.raizesLivre(f);
    else this.ondaLivre(f);
  }
  fimAcao(f) { if (f.acao && !f.acao.feito) this.quadroAcao(f, f.acao.anim, f.acao.quadro); f.acao = null; this.parar(f); }

  atacante(f, x, y) { const d = this.inv.dono; return { x, y, z: 0, olhar: f.olhar, def: d.def, equipe: d.equipe, indice: d.indice, id: d.id }; }
  acertar(f, a, g, x, y) {
    if (!inimigoVivo(this.inv.dono, a) || typeof a.receberGolpe !== 'function') return;
    const r = a.receberGolpe(this.atacante(f, x, y), g);
    if (r && r !== 'kawarimi') this.inv.dono.contarAcerto?.(g, a);
  }
  alvosVivos() { const d = this.inv.dono; return (d.alvosCache || []).filter((a) => inimigoVivo(d, a)); }

  golpeDePerto(f) {
    const lv = this.livre, g = { ...lv.golpe, evento: novoEvento() }; delete g.intervalo; delete g.contato;
    for (const a of this.alvosVivos()) {
      const dx = (a.x - f.x) * f.olhar;
      if (dx >= -6 && dx <= lv.alcance + 14 && Math.abs(a.y - f.y) <= lv.faixa + 4 && (a.z ?? 0) < 60) this.acertar(f, a, g, f.x, f.y);
    }
    tremer(this.scene, 80, 0.004);
  }

  raizesLivre(f) {
    const j = this.livre.jutsus.hashirama, m = f.mira;
    this.gesto(f);
    this.pend.push({ q: EDO.picoRaizes, fn: () => {
      const g = { ...j.golpe, evento: novoEvento() };
      for (const a of this.alvosVivos()) if (Math.abs(a.x - m.x) <= j.area.largura / 2 && Math.abs(a.y - m.y) <= j.area.profundidade) this.acertar(f, a, g, m.x, m.y);
      tremer(this.scene, 140, 0.008);
    } });
  }

  ondaLivre(f) {
    const j = this.livre.jutsus.tobirama, dir = f.olhar, x0 = f.x + dir * EDO.palma, y0 = f.y, larg = j.area.largura;
    f.mira = { x: x0 + dir * larg / 2, y: y0 }; f.larg = larg;
    this.gesto(f);
    const g = { ...j.golpe, evento: novoEvento() };
    for (const a of this.alvosVivos()) {
      const d = (a.x - x0) * dir;
      if (d < -10 || d > larg + 10 || Math.abs(a.y - y0) > j.area.profundidade) continue;
      this.pend.push({ q: EDO.picoOnda + Math.max(0, d - 72) / EDO.passoOnda * EDO.intervaloOnda, fn: () => this.acertar(f, a, g, a.x - dir * 20, a.y) });
    }
  }

  desenhar(fecha) {
    const g = this.gr.clear();
    g.setDepth(PROF.LUTADORES + (this.fig[0].y + this.fig[1].y) / 2);
    const subida = Math.min(1, this.t / SOBE) * (1 - fecha), vis = Math.min(1, Math.max(0, (this.t - SOBE) / 14)) * (1 - fecha);
    for (const f of this.fig) {
      const x = Math.round(f.x), y = Math.round(f.y), h = Math.round(40 * subida);
      if (h > 1) {   // caixão: sobe do chão e, no fim, afunda e fecha
        g.fillStyle(0x000000, 0.25).fillEllipse(x + 12, y, 26, 6);
        g.fillStyle(0x6b4a2e, 1).fillRect(x - 8, y - h, 16, h).lineStyle(1, 0x2e1c10, 1).strokeRect(x - 8, y - h, 16, h);
        g.fillStyle(0x8a6240, 1).fillRect(x - 6, y - h + 1, 12, 3);
        if (h > 20) g.fillStyle(0xd8c890, 1).fillRect(x - 1, y - h + 8, 2, 8).fillRect(x - 4, y - h + 11, 8, 2);
      }
      if (vis > 0) this.silhueta(g, f, x + 20, y, vis);
    }
  }

  // Silhueta em tinta (sem arte): cabelo, cabeça, armadura e braços (levantados quando a figura age).
  silhueta(g, f, x, y, a) {
    const ativo = f.ativo > 0, br = ativo ? -52 : -34;
    g.fillStyle(0x000000, 0.25 * a).fillEllipse(x, y, 22, 6);
    g.fillStyle(f.armadura, a).fillRect(x - 7, y - 40, 14, 22).fillStyle(0x222222, a).fillRect(x - 7, y - 20, 14, 3);
    g.fillStyle(0x333a4a, a).fillRect(x - 6, y - 17, 5, 17).fillRect(x + 1, y - 17, 5, 17);
    g.fillStyle(f.pele, a).fillCircle(x, y - 48, 6);
    g.fillStyle(f.cabelo, a).fillRect(x - 7, y - 56, 14, 5).fillRect(x - 8, y - 54, 3, f.id === 'hashirama' ? 20 : 8).fillRect(x + 5, y - 54, 3, f.id === 'hashirama' ? 20 : 8);
    g.fillStyle(f.pele, a).fillRect(x - 12, y + br - 2, 4, 14).fillRect(x + 8, y + br - 2, 4, 14);
    if (ativo) g.lineStyle(1, f.id === 'hashirama' ? 0x7ad05a : 0x6ec6ff, 0.8 * a).strokeCircle(x, y - 34, 18 + (36 - f.ativo) * 0.4);
  }

  desenharEfeito(g, o) {
    const x = Math.round(o.x), y = Math.round(o.y), u = o.q / o.qMax;
    if (o.tipo === 'aviso') {   // elipse no chão, pulsando
      const a = 0.12 + 0.16 * Math.abs(Math.sin(o.q * 0.3)), cor = o.visual === 'agua' ? 0x3a8fe0 : 0x7a5230;
      g.fillStyle(cor, a).fillEllipse(x, y, o.larg, Math.max(10, o.prof * 0.8)).lineStyle(1, cor, 0.8).strokeEllipse(x, y, o.larg, Math.max(10, o.prof * 0.8));
      return;
    }
    if (o.tipo === 'raizes') {   // raízes de madeira sobem do chão na área e murcham
      const n = Math.max(4, Math.round(o.larg / 14)), cresce = Math.min(1, u * 4), a = 1 - Math.max(0, (u - 0.7) / 0.3);
      for (let i = 0; i < n; i++) {
        const rx = Math.round(x - o.larg / 2 + o.larg * (i + 0.5) / n), ry = Math.round(y + (((i * 7) % 5) - 2) * o.prof * 0.2), h = Math.round((30 + ((i * 13) % 5) * 7) * cresce), sw = Math.round(Math.sin(i * 1.9 + o.q * 0.2) * 5);
        g.fillStyle(0x4d321c, a).fillTriangle(rx - 4, ry, rx + 4, ry, rx + sw, ry - h);
        g.fillStyle(0x7a5230, a).fillTriangle(rx - 2, ry, rx + 3, ry, rx + sw, ry - h);
        if (h > 20) g.fillStyle(0x5aa04a, a).fillCircle(rx + sw, ry - h, 2).fillCircle(rx + sw + 3, ry - h + 6, 2);
      }
      return;
    }
    if (o.tipo === 'agua') {   // onda varrendo a área de um lado ao outro, com cristas claras
      const frente = Math.min(1, u * 2.2), a = 1 - Math.max(0, (u - 0.6) / 0.4), esq = x - o.larg / 2;
      for (const fy of [-0.6, 0, 0.6]) {
        for (let k = 0; k < 14; k++) {
          const px = Math.round(esq + o.larg * frente - k * 11), py = Math.round(y + fy * o.prof * 0.5);
          if (px < esq) break;
          const h = Math.round((26 - k * 1.2) * (0.7 + 0.3 * Math.sin(o.q * 0.5 + k)));
          g.fillStyle(k % 2 ? 0x3a8fe0 : 0x6ec6ff, a * 0.85).fillEllipse(px, py - h / 2, 14, Math.max(4, h));
          if (k < 2) g.fillStyle(0xe8f8ff, a).fillCircle(px + 3, py - h, 3);
        }
      }
    }
  }

  destruir() {
    this.gr?.destroy(); this.grAv?.destroy(); this.grFx?.destroy(); this.gr = this.grAv = this.grFx = null;
    for (const f of this.fig) { f.caixao?.destroy(); f.corpo?.destroy(); f.caixao = f.corpo = null; f.acao = null; }
    this.efeitos = []; this.pend = [];
  }
}

// Alvo da `mira: "inimigo"`: o inimigo vivo mais próximo do dono; sem inimigo, à frente dele.
export function miraEdo(L, alvos) {
  let a0 = null, dm = Infinity;
  for (const a of alvos || []) { if (inimigoVivo(L, a)) { const k = dist(a, L); if (k < dm) { dm = k; a0 = a; } } }
  return a0 ? { x: a0.x, y: a0.y } : { x: L.x + L.olhar * 100, y: L.y };
}
