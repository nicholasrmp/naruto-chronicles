// FRENTE COMBATE (Frente 4) — técnicas da fauna e dos ninjas da Floresta da Morte (Lote 22, docs/SPEC_ia_floresta.md).
// Funções pequenas chamadas por Lutador.js / Projetil.js / IAInimigo.js / ChefeOrochimaru.js; os campos estão em docs/CONTRATOS.md §1.2 (Lote 22).
//  · `clonesIlusao: { quantidade (2), max (2), quadros (480), velocidade (55) }`: cópias do dono que andam e fingem atacar. NÃO são lutadores:
//    sem colisão, sem dano, fora de `scene.inimigos`. Fingem ser alvo (como os objetos de cenário): qualquer golpe do jogador as desfaz em fumaça
//    (`receberGolpe` devolve false, então não contam combo nem chakra). Somem em `quadros`, quando o dono morre e em `limparCombate`.
//    Lote 23: `clonesIlusao.equipe: true` (Kagari): quantidade e aparência vêm da equipe (2 com os 3 vivos, copiando Oboro e Mubi; senão 1 com a aparência dela).
//  · `chuvaSenbon: true`: só o desenho (agulhas caindo no círculo `naAlvo` do golpe); o dano é o dos `acertos` do golpe.
//    `chuvaSenbonFx: "fx:..."` (2026-12-12): folha no lugar das agulhas em código, base no centro do círculo (+`chuvaSenbonFxY` px), `chuvaSenbonFps` opcional.
//  · `escudo: { x (0), largura (56), profundidade (22), de (0), ate (fim do ativo), fx ('fx:impacto') }` (2026-12-12, Investida do guarda-chuva):
//    entre os quadros `de`..`ate` do golpe, projéteis inimigos que chegam pela frente na zona somem (bloqueados), com um faísca no ponto.
//    `escudo.todos: true` (Parede d'água da Névoa): apaga os que vêm de qualquer lado; use x negativo para a zona cobrir as costas (ex.: x -60, largura 120).
//  · forma de projétil `teia` (desenho em código; `projetil.sprite` troca por folha).
//  · `maior: true` no golpe: conta como "ataque maior" (no máximo 2 ao mesmo tempo na fase; ver maioresNaFase).
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx } from './efeitos.js';

export const temTecnicaFl = (g) => !!(g.clonesIlusao || g.chuvaSenbon);

// No tique `inicio` do golpe (Lutador.tecnicaInstantanea).
export function tecnicaFloresta(L, g) {
  if (g.clonesIlusao) criarClonesIlusao(L, g);
  if (g.chuvaSenbon) soltarChuvaSenbon(L, g);
}

// ---------- ataques maiores ----------
// Contador ÚNICO de ataques maiores da fase: golpes `maior` da fauna (do aviso ao fim do golpe) + os do Orochimaru (cérebro: MAIORES e serpente de fundo,
// `contarProprios`). `excluir`: o lutador que está perguntando (os dele próprio ficam por conta de quem pergunta).
export function maioresDeGolpe(scene, excluir = null) {
  let n = 0;
  for (const ia of scene.ias || []) if (ia.cerebro?.contarProprios && ia.L !== excluir && ia.L?.vivo && !ia.L.removido) n += ia.cerebro.contarProprios();
  for (const L of scene.inimigos || []) {
    if (L && L !== excluir && L.vivo && !L.removido && L.estado === 'golpe' && L.golpe?.maior && !L.golpe.coletivo) n++;   // golpe de ataque coletivo (Equipes.js) não conta por si: o coletivo todo vale 1
  }
  for (const c of scene.__equipes?.values?.() || []) n += c.maioresAtivos();   // Lote 23: ataque coletivo da equipe (do anúncio ao fim) = 1 maior
  return n;
}

// ---------- teia ----------
// Bolota branca com fios, desenhada no Graphics do projétil (forma `teia`).
export function desenharTeia(P, g) {
  const px = Math.round(P.x), py = Math.round(P.y - P.z), r = P.raio, t = P.percorrido;
  const rastro = Math.min(36, t);
  g.lineStyle(1, 0xe8eef2, 0.55).lineBetween(px - P.olhar * rastro, py - 3, px, py).lineBetween(px - P.olhar * rastro * 0.8, py + 4, px, py);
  for (let i = 0; i < 6; i++) {
    const a = t * 0.05 + (i * Math.PI) / 3;
    g.lineStyle(1, 0xf4f7f8, 0.95).lineBetween(px, py, Math.round(px + Math.cos(a) * r), Math.round(py + Math.sin(a) * r * 0.8));
  }
  g.lineStyle(1, 0xcfd8dc, 0.9).strokeCircle(px, py, Math.round(r * 0.62));
  g.fillStyle(0xffffff, 1).fillCircle(px, py, Math.round(r * 0.4));
  g.fillStyle(0xdfe6ea, 1).fillCircle(px + 1, py + 1, Math.max(1, Math.round(r * 0.18)));
}

// ---------- chuva de senbon ----------
// Agulhas caindo sobre o círculo gravado (`alvoFixo`) durante os acertos: só desenho (provisório em código).
function soltarChuvaSenbon(L, g) {
  const s = L.scene, f = g.alvoFixo; if (!f) return;
  if (g.chuvaSenbonFx && tocarFx(s, g.chuvaSenbonFx, f.x, f.y + (g.chuvaSenbonFxY ?? 6), { depth: PROF.EFEITOS, fps: g.chuvaSenbonFps })) return;   // folha própria (fx:chuva_senbon, âncora base) centrada no círculo
  const r = (g.caixa?.largura ?? 80) / 2, gap = g.intervaloAcerto ?? 8, n = (g.acertos ?? 1) * 4;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399, d = Math.sqrt((i + 0.5) / n) * r * 0.95;   // espiral: cobre o círculo
    const x = Math.round(f.x + Math.cos(a) * d), y = Math.round(f.y + Math.sin(a) * d * 0.45);
    const ag = s.add.rectangle(x, y - 70, 2, 12, 0xe6ebf5).setStrokeStyle(1, 0x5a6478).setDepth(PROF.EFEITOS).setAlpha(0);
    s.tweens.add({ targets: ag, y: y - 4, alpha: 1, delay: Math.round(i * (gap * 2 / 4) * 1000 / QPS), duration: 110, ease: 'Quad.easeIn',
      onComplete: () => s.tweens.add({ targets: ag, alpha: 0, duration: 160, onComplete: () => ag.destroy() }) });
  }
}

// ---------- clones de ilusão ----------
const CLONES = { quantidade: 2, max: 2, quadros: 480, velocidade: 55 };

class CloneIlusao {
  constructor(L, ox, oy, c, ap = L) {
    const s = L.scene, ch = s.chao;
    if (!ap?.corpo?.active || ap.removido) ap = L;   // aparência (outro membro da equipe) já destruída: usa a do dono
    const cp = ap.corpo;
    this.ap = ap;
    this.L = L; this.scene = s; this.vivo = true; this.equipe = 'cenario';   // finge ser alvo de cenário: o jogador acerta, nada conta
    this.c = c;
    this.x = L.x + ox; this.y = ch ? Math.min(ch.yMax, Math.max(ch.yMin, L.y + oy)) : L.y + oy; this.z = 0;
    this.q = this.qMax = c.quadros;
    this.olhar = L.olhar; this.atq = 0; this.espera = 30 + Math.floor(Math.random() * 40); this.chave = null;
    this.sombra = s.add.ellipse(this.x, this.y, 30, 9, 0x000000, 0.3);
    this.obj = ap.temSprite
      ? s.add.sprite(this.x, this.y, cp.texture.key, cp.frame.name).setOrigin(cp.originX, cp.originY).setScale(cp.scaleX, cp.scaleY)
      : s.add.rectangle(this.x, this.y, cp.width, cp.height, cp.fillColor).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    this.obj.setAlpha(0.88);
    this.tocar('parado');
    this.desenhar();
    (s.clonesIl ??= new Set()).add(this);
  }

  // Alvo de mentira: qualquer golpe desfaz o clone; devolve false (o atacante não ganha combo, chakra nem pausa).
  receberGolpe() { if (this.vivo) this.desfazer(true); return false; }
  aplicarPausa() {}

  tocar(nome, forca = false) {
    const L = this.ap;   // as animações são as do corpo copiado (o dono ou outro membro da equipe)
    if (!L.temSprite || !this.obj?.play) return;
    const k = L.resolverAnim?.(nome);
    if (!k || (!forca && k === this.chave)) return;
    this.chave = k; this.obj.play(k, !forca);
  }

  alvo() {
    let m = null, dm = Infinity;
    for (const a of this.L.alvosCache || []) {
      if (!a?.status || !a.vivo || a.removido || a.equipe === this.L.equipe) continue;
      const d = Math.abs(a.x - this.x);
      if (d < dm) { dm = d; m = a; }
    }
    return m;
  }

  atualizar(dt) {
    const L = this.L;
    if (!this.vivo) return;   // desfeito neste mesmo quadro (golpe do jogador): a lista só é limpa no fim
    if (!L.vivo || L.removido || L.vida <= 0) { this.desfazer(!L.removido); return; }
    this.q -= dt * QPS;
    if (this.q <= 0) { this.desfazer(true); return; }
    const a = this.alvo(), c = this.c;
    if (this.atq > 0) {
      this.atq -= dt * QPS;
      if (this.atq <= 0) { this.atq = 0; this.espera = 50 + Math.floor(Math.random() * 50); }
    } else if (a) {
      const dx = a.x - this.x, dy = a.y - this.y;
      this.olhar = Math.sign(dx) || this.olhar;
      const perto = Math.abs(dx) < 54 && Math.abs(dy) < 14;
      if (!perto) {
        this.x += Math.sign(Math.abs(dx) > 50 ? dx : 0) * c.velocidade * dt;
        this.y += Math.sign(Math.abs(dy) > 5 ? dy : 0) * c.velocidade * 0.6 * dt;
        const ch = this.scene.chao; if (ch) this.y = Math.min(ch.yMax, Math.max(ch.yMin, this.y));
        this.tocar('andar');
      } else {
        this.tocar('parado');
        if ((this.espera -= dt * QPS) <= 0) { this.atq = 30; this.tocar('ataque1', true); }   // finge atacar: só a animação, sem caixa
      }
    } else this.tocar('parado');
    this.desenhar();
  }

  desenhar() {
    const d = this.ap.def.desenho, flip = this.olhar < 0 ? !d?.olhaEsquerda : !!d?.olhaEsquerda;
    const fade = Math.min(1, this.q / Math.max(1, this.qMax * 0.12));   // some em fade nos últimos 12%
    this.obj.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y - 0.1).setAlpha(0.88 * fade);
    if (this.obj.setFlipX) this.obj.setFlipX(flip);
    this.sombra.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y - 0.6).setAlpha(0.3 * fade);
  }

  // `fumaca`: nuvem no lugar (acerto, 8 s, morte do dono com a cena viva); `limparCombate` desfaz sem nada.
  desfazer(fumaca) {
    if (!this.vivo) return;
    this.vivo = false;
    if (fumaca && !this.L.removido) { try { this.L.fumaca(this.x, this.y - 40); } catch (e) { /* fumaça é só enfeite */ } }
    this.obj?.destroy(); this.sombra?.destroy(); this.obj = this.sombra = null;
    this.scene.clonesIl?.delete(this);
  }
}

// Cria `quantidade` clones (no máximo `max` vivos por dono: os mais antigos somem).
export function criarClonesIlusao(L, g) {
  const c = { ...CLONES, ...g.clonesIlusao };
  L.clonesIl = (L.clonesIl || []).filter((k) => k.vivo);
  const eq = c.equipe ? L.equipeCoord?.clonesInfo?.(L) : null;   // Lote 23: quantidade e aparências conforme os membros vivos da equipe
  const n = eq?.quantidade ?? c.quantidade;
  while (L.clonesIl.length + n > c.max && L.clonesIl.length) L.clonesIl.shift().desfazer(true);
  const lados = n === 1 ? [0] : n === 2 ? [-1, 1] : Array.from({ length: n }, (_, i) => (i / (n - 1)) * 2 - 1);
  lados.forEach((lado, i) => {
    const k = new CloneIlusao(L, lado * 40 + (lado === 0 ? 30 : 0), (i % 2 ? 7 : -7), c, eq?.aparencias?.[i] ?? L);
    L.clonesIl.push(k);
    L.fumaca(k.x, k.y - 40, { escala: 0.7 });
  });
}

export function atualizarClonesIl(L, dt) {
  for (const k of L.clonesIl) k.atualizar(dt);
  L.clonesIl = L.clonesIl.filter((k) => k.vivo);
}

// limparCombate (morte, fim, troca, destruir): clones e golpe em curso do dono somem. Quieto na troca/destruir; na morte com fumaça.
export function limparFloresta(L, quieto) {
  L.equipeCoord?.aoLimpar?.(L);   // Lote 23: o ataque coletivo da equipe em curso é cancelado (Equipes.js)
  if (!L.clonesIl?.length) return;
  for (const k of L.clonesIl) k.desfazer(!quieto);
  L.clonesIl = [];
}

// ---------- escudo de frente (guarda-chuva aberto) ----------
export function escudoFrente(L, g) {
  const e = g.escudo, q = L.quadros ?? 0;
  if (q < (e.de ?? 0) || q > (e.ate ?? (g.inicio + g.ativo))) return;
  const o = L.olhar, xa = L.x + o * (e.x ?? 0), xb = L.x + o * ((e.x ?? 0) + (e.largura ?? 56));
  const min = Math.min(xa, xb), max = Math.max(xa, xb), prof = e.profundidade ?? 22;
  for (const a of L.alvosCache || []) {
    if (a === L || a.equipe === L.equipe || !Array.isArray(a.projeteis) || !a.projeteis.length) continue;
    for (const p of a.projeteis) {
      if (!p.vivo || !p.p || !p.golpe || p.entidade || p.barreira || p.invocacaoSapo || p.comando || p.armadilha) continue;
      if (!e.todos && Math.sign(p.vx || 0) !== -o) continue;          // só o que vem de frente (`todos`: de qualquer lado — Parede d'água da Névoa)
      if (p.x < min || p.x > max || Math.abs(p.y - L.y) > prof) continue;
      tocarFx(L.scene, e.fx ?? 'fx:impacto', p.x, p.y - p.z, { depth: PROF.EFEITOS });
      p.destruir();
    }
  }
}
