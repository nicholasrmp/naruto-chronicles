// FRENTE PERSONAGENS (Frente 4) — Kiba e o Akamaru (2026-12-13, DESIGN §4.12). Arte da Frente 1: data/characters/kiba.json e akamaru.json
// (96×64, âncora nas patas x=48 y=60). Notas: side-session-notes/kiba_akamaru_para_frente4.md e kiba_arte_para_frente4.md.
//
// O AKAMARU é um 2º corpo preso ao dono (como o Karasu do Kankurō: fica em `L.marionete`, na lista `projeteis`), criado sozinho quando o def
// tem `companheiro: "akamaru"`. Sem vida, sem IA e sem caixa de dano (golpe nele não conta; a vida é a do Kiba).
// - segue o Kiba `atras` px atrás e `prof` px mais perto da câmera; corre para alcançar (anda com `correr`, para em `parado`); fica no chão no pulo;
// - golpe do Kiba com `akamaru: { anim, contato, alvo, alcance, dx, avanco, acompanha, salto, tornado, volta }` manda nele:
//   `alvo`: corre até o inimigo mais perto à frente (até `alcance` px) e para `dx` px antes dele; sem alvo, vai `avanco` px à frente do Kiba;
//   `acompanha: dx` = fica colado ao lado do Kiba a `dx` px à frente durante o golpe (Garra Cruzada, Gatsūga);
//   `anim` começa no quadro do golpe em que o quadro `contato` da tira dele cai no `inicio` do golpe (antes disso corre);
//   `salto: { altura, de, ate }` = arco de pulo (Ataque Aéreo Duplo); `tornado: { escala, de, ate }` = some dentro do fx:kiba_tsuga (Gatsūga);
//   a caixa do golpe com `deMarionete: true` sai do x/y dele (Lutador.atinge);
// - Kiba em dano/caído/KO: o Akamaru se encolhe (`caido`) e se levanta quando o Kiba volta a agir; vitória: `latir` em laço;
// - Jūjin Bunshin (modo com a marca `jujin`): vira uma cópia do Kiba (tiras `kiba:*`, tinta mais quente) que repete a pose do Kiba com
//   `atrasoCopia` quadros de atraso; nuvem de fumaça na entrada e na saída.
// - BROCA (ajustes do usuário, 2026-12-13: "Tsūga e Gatsūga iguais ao anime"): golpe com `broca` esconde o Kiba (`ocultoEntre` no JSON)
//   e desenha `fx:kiba_broca` (deitada, no tronco, `y` px acima dos pés) andando no lugar dele:
//   `broca: { de, ate, dist, y, escala, chega, sai, alem, alcance }` (Tsūga): vai reto `dist` px; com alvo à frente, chega nele em `chega`
//   quadros, fura devagar até `ate − sai` (os acertos caem aí) e sai `alem` px do outro lado;
//   `broca.cruza: { passes, dur, meia }` (Gatsūga): o Akamaru vira a cópia do Kiba e as DUAS brocas cruzam o alvo em X, `passes` vezes
//   cada, `meia` px para cada lado, `dur` quadros por passada (o Kiba de cá para lá, a cópia de lá para cá).
// - SANTŌRŌ (secreto de estado `santoro`) e golpe com `lobo: true` (Garōga fora do estado): o corpo do Kiba passa a usar as tiras de
//   `kiba_santoro` (L.arte; tira que o lobo não tem cai na do Kiba, por isso o estado troca as poses que faltam em `trocaAnims`);
//   fumaça grande na entrada e na saída, o Akamaru some (está fundido). Queda forte (caído/lançado/KO) desfaz a forma.
// - GARŌGA: golpe com `garoga: { de, ate, velocidade, prof, alem, y, escala }` — o lobo some dentro de `fx:kiba_garoga` e persegue o alvo
//   MARCADO (Dynamic Marking; sem marca, o mais perto), passando `alem` px do outro lado e voltando; a caixa larga do golpe é o vácuo do giro.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx } from './efeitos.js';
import { Dados } from '../core/Dados.js';
import { aplicarSegurar } from './Desgaste.js';
import { inimigoVivo } from './TecnicasSupremos.js';

export function garantirCompanheiro(L) {
  if (!L.def?.companheiro || L.removido || !L.scene?.add) return;
  if (L.marionete?.vivo) return;
  L.marionete = new Akamaru(L);
  L.projeteis.push(L.marionete);
}

const QUEDA = ['dano', 'caido', 'ko', 'agarrado', 'arremessado', 'voando', 'lancado', 'atordoado', 'preso'];
const nomeAnim = (spr) => (spr?.anims?.currentAnim?.key || '').split(':')[1]?.split('#')[0]?.split('~')[0] || '';
const LOBO = 'kiba_santoro';
const QUEDA_LOBO = ['caido', 'lancado', 'voando', 'ko', 'arremessado', 'agarrado'];
/** Interpola x nos pontos [[quadro, x], ...] (antes do 1º, o 1º; depois do último, o último). */
const trilha = (pts, q) => {
  if (q <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (q <= pts[i][0]) { const [q0, x0] = pts[i - 1], [q1, x1] = pts[i]; return x0 + (x1 - x0) * (q - q0) / Math.max(1e-6, q1 - q0); }
  return pts[pts.length - 1][1];
};
const AK = { atras: 36, prof: 6, velocidade: 210, corrida: 340, longe: 60, atrasoCopia: 10, tintaCopia: 0xffc8b8, z: 0 };

/** Quadros (60 Hz) até o início do quadro `i` da animação, com os quadros segurados. */
const ateQuadro = (scene, chave, i) => {
  const an = scene.anims.get(chave); if (!an) return 0;
  return an.frames.slice(0, i).reduce((t, f) => t + (f.duration || an.msPerFrame), 0) * QPS / 1000;
};

class Akamaru {
  constructor(L) {
    this.dono = L; this.scene = L.scene; this.vivo = true; this.entidade = true; this.companheiro = true;
    this.c = { ...AK, ...(L.def.akamaru || {}) };
    this.olhar = L.olhar || 1; this.x = L.x - this.olhar * this.c.atras; this.y = L.y + this.c.prof; this.zf = 0;
    this.ev = null; this.acao = null; this.caido = false; this.copia = false; this.hist = [];
    const s = this.scene, id = typeof L.def.companheiro === 'string' ? L.def.companheiro : 'akamaru';
    this.id = id; this.arte = s.anims.exists(`${id}:parado`);
    this.origem = [0.5, 0.9375];
    try { const d = Dados.personagem(s, id); aplicarSegurar(s, d); this.origem = [d.desenho?.origemX ?? 0.5, d.desenho?.origemY ?? 0.9375]; } catch (e) { /* sem JSON */ }
    try { if (s.anims.exists(`${LOBO}:parado`)) aplicarSegurar(s, Dados.personagem(s, LOBO)); } catch (e) { /* sem o lobo */ }
    this.lobo = false; this.br = null; this.gar = null;
    this.spr = this.arte ? s.add.sprite(this.x, this.y, s.anims.get(`${id}:parado`).frames[0].textureKey) : null;
    this.gr = s.add.graphics();
    this.tocar('parado', true);
  }

  tocar(nome, laco = false) {
    if (!this.spr || !this.scene.anims.exists(`${this.id}:${nome}`)) return;
    const k = `${this.id}:${nome}`;
    if (this.spr.anims.currentAnim?.key === k && this.spr.anims.isPlaying && laco) return;
    this.spr.play({ key: k, repeat: laco ? -1 : 0 });
  }

  base() { const d = this.dono, o = d.olhar || 1; return { x: d.x - o * this.c.atras, y: d.y + this.c.prof }; }

  /** Inimigo vivo mais perto à frente do Kiba, até `alcance` px. */
  achaAlvo(alcance) {
    const d = this.dono, o = d.olhar || 1;
    let melhor = null, dm = Infinity;
    for (const a of d.alvosCache || []) {
      if (!inimigoVivo(d, a)) continue;
      const dx = (a.x - d.x) * o;
      if (dx < -10 || dx > alcance || Math.abs(a.y - d.y) > 50) continue;
      if (dx < dm) { dm = dx; melhor = a; }
    }
    return melhor;
  }

  atualizar(dt) {
    const d = this.dono, q = dt * QPS;
    if (!this.vivo) return;
    if (d.removido) { this.destruir(); return; }
    if (d.congelado > 0 && !this.caido) { if (this.spr?.anims.isPlaying) { this.spr.anims.pause(); this.pausado = true; } this.desenhar(); return; }
    if (this.pausado) { this.pausado = false; this.spr?.anims.resume(); }
    // Shikyaku: a guarda troca (`trocaAnims` do modo) — o Kiba parado precisa tocar a guarda de novo quando o modo liga/desliga
    const tr = JSON.stringify(d.modos?.campo?.('trocaAnims') || null);
    if (tr !== this.trocaVista) { this.trocaVista = tr; if (d.estado === 'parado') d.tocar('parado'); }
    // Jūjin Bunshin
    const copia = !!d.modos?.ativo?.('jujin');
    if (copia !== this.copia) { this.copia = copia; this.fumaca(); this.hist = []; }
    // Santōrō (estado) ou golpe com `lobo` (Garōga): o corpo vira o lobo de três cabeças
    const est = d.modos?.secs?.find((e) => e.id === 'santoro');
    if (est && QUEDA_LOBO.includes(d.estado)) d.modos.encerrarSec(est, 'queda');
    const lobo = !!(d.modos?.ativo?.('santoro') || (d.estado === 'golpe' && d.golpe?.lobo)) && d.vivo;
    if (lobo !== this.lobo) this.trocarLobo(lobo);
    this.brocas(dt);
    this.garoga(dt);
    // queda: o Kiba apanhou
    const cai = !d.vivo || QUEDA.includes(d.estado);
    if (cai && !this.caido) { this.caido = true; this.acao = null; this.tocar('caido'); }
    else if (!cai && this.caido && d.estado !== 'levantando') { this.caido = false; this.tocar('parado', true); }
    // golpe novo do Kiba com ordem para o Akamaru
    const g = d.golpe;
    if (!this.caido && !this.lobo && d.estado === 'golpe' && g && g.evento !== this.ev) {
      this.ev = g.evento;
      const k = g.akamaru;
      if (k) {
        const alvo = k.alvo ? this.achaAlvo(k.alcance ?? 220) : null;
        const animEm = k.anim ? Math.max(0, (g.inicio ?? 0) - ateQuadro(this.scene, `${this.id}:${k.anim}`, k.contato ?? 0) - 1) : 0;
        this.acao = { k, g, alvo, animEm, x0: this.x, y0: this.y, tocou: false, tornado: null };
      } else this.acao = null;
    }
    if (this.acao && (d.estado !== 'golpe' || d.golpe?.evento !== this.acao.g.evento)) this.fimAcao();

    const o = d.olhar || 1;
    if (this.lobo) {
      this.x = d.x; this.y = d.y + this.c.prof; this.zf = 0;   // fundido no lobo: anda junto, invisível
    } else if (this.br?.cruza) {
      // Gatsūga: o Akamaru é a 2ª broca (x dado por brocas())
    } else if (this.caido) {
      // fica onde caiu
    } else if (this.acao) {
      const A = this.acao, k = A.k, qq = d.quadros || 0;
      let tx, ty;
      if (k.acompanha != null) { tx = d.x + o * k.acompanha; ty = d.y + (k.prof ?? 0); }
      else if (A.alvo && A.alvo.vivo) { tx = A.alvo.x - o * (k.dx ?? 26); ty = A.alvo.y; }
      else if (A.alvo) { tx = A.ultX ?? this.x; ty = A.ultY ?? this.y; }
      else if (k.avanco != null) { tx = A.x0 + o * k.avanco; ty = A.y0; }
      else { const b = this.base(); tx = b.x; ty = b.y; }
      A.ultX = tx; A.ultY = ty;
      const ate = k.ate ?? Math.max(1, A.animEm);
      if (k.acompanha != null) { this.x = tx; this.y = ty; }
      else {
        const f = Math.min(1, qq / ate), de = 1 - f;
        this.x = A.x0 * de + tx * f; this.y = A.y0 * de + ty * f;
      }
      this.olhar = o;
      if (!A.tocou && qq >= A.animEm && k.anim) { A.tocou = true; this.tocar(k.anim); if (this.spr?.anims.isPlaying) this.spr.anims.update(0, (qq - A.animEm + 1) * 1000 / 60); }   // a tira começa depois do preUpdate dos sprites: +1 tique (como o Karasu)
      else if (!A.tocou) this.tocar(Math.abs(tx - this.x) > 2 ? 'correr' : 'parado', true);
      // pulo (Ataque Aéreo Duplo)
      if (k.salto) { const s = k.salto, f = (qq - s.de) / Math.max(1, s.ate - s.de); this.zf = f > 0 && f < 1 ? 4 * s.altura * f * (1 - f) : 0; }
      // tornado (Gatsūga)
      if (k.tornado) {
        const t = k.tornado, dentro = qq >= t.de && qq < t.ate;
        if (dentro && !A.tornado) A.tornado = tocarFx(this.scene, 'fx:kiba_tsuga', this.x, this.y, { ancora: 'base', laco: true, escala: t.escala ?? 0.85, flipX: o < 0 });
        if (!dentro && A.tornado) { A.tornado.destroy(); A.tornado = null; }
        A.escondido = dentro && !!A.tornado;
        A.tornado?.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y + 0.4);
      }
    } else {
      // segue o Kiba
      const { x: tx, y: ty } = this.base(), dx = tx - this.x, dy = ty - this.y, dist = Math.hypot(dx, dy);
      const v = (dist > this.c.longe ? this.c.corrida : this.c.velocidade) * dt;
      if (dist > 3) {
        const f = Math.min(1, v / dist); this.x += dx * f; this.y += dy * f;
        if (Math.abs(dx) > 2) this.olhar = Math.sign(dx);
        this.tocar('correr', true);
      } else {
        this.olhar = o;
        if (d.estado === 'vitoria') this.tocar('latir', true);
        else if (!['parado', 'latir'].includes(nomeAnim(this.spr)) || !this.spr?.anims.isPlaying) this.tocar('parado', true);
      }
      this.zf = 0;
    }
    const ch = this.scene.chao; if (ch) this.y = Math.max(ch.yMin, Math.min(ch.yMax, this.y));
    // histórico da pose do Kiba (cópia do Jūjin Bunshin)
    if ((this.copia || this.br?.cruza) && d.temSprite) {
      this.hist.push({ k: d.corpo.anims.currentAnim?.key, f: d.corpo.anims.currentFrame?.index ?? 1, o: d.olhar || 1, z: d.z || 0 });
      if (this.hist.length > this.c.atrasoCopia + 1) this.hist.shift();
    }
    this.desenhar();
  }

  fimAcao() {
    const A = this.acao; this.acao = null;
    if (A?.tornado) A.tornado.destroy();
    this.zf = 0;
    if (!this.caido) this.tocar('parado', true);
  }

  // ---------- Santōrō: troca o corpo do Kiba pelo do lobo ----------
  trocarLobo(on) {
    const d = this.dono, s = this.scene;
    this.lobo = on;
    if (d.arteKiba == null) d.arteKiba = d.arte;
    d.arte = on && s.anims.exists(`${LOBO}:parado`) ? LOBO : d.arteKiba;
    if (d.temSprite) {
      let oy = d.def.desenho?.origemY ?? 0.96875;
      if (d.arte === LOBO) { try { oy = Dados.personagem(s, LOBO).desenho?.origemY ?? 0.97917; } catch (e) { oy = 0.97917; } }
      d.corpo.setOrigin(0.5, oy);
      d.tocar(d.animAtual || 'parado');
    }
    tocarFx(s, 'fx:fumaca_grande', d.x, d.y + 2, { ancora: 'base', depth: PROF.LUTADORES + d.y + 2, escala: on ? 1.3 : 1 });
    if (!on) { this.x = d.x - (d.olhar || 1) * this.c.atras; this.y = d.y + this.c.prof; this.acao = null; this.tocar('parado', true); }
  }

  // ---------- Tsūga / Gatsūga: brocas deitadas ----------
  brocas() {
    const d = this.dono, g = d.golpe, s = this.scene;
    const ativo = d.vivo && d.estado === 'golpe' && g?.broca;
    if (!ativo || (this.br && this.br.ev !== g.evento)) this.fimBroca();
    if (!ativo) return;
    const b = g.broca, o = d.olhar || 1;
    if (!this.br) {
      const alvo = this.achaAlvo(b.alcance ?? 260);
      const B = this.br = { ev: g.evento, b, o, x0: d.x, alvo, spr: [], cruza: b.cruza || null };
      if (B.cruza) {
        const c = B.cruza, M = c.meia ?? 110, P = c.dur ?? 16, X = alvo ? alvo.x : d.x + o * M;
        B.k = [[b.de, d.x]]; B.c = [[b.de, X + o * M]];
        for (let i = 1; i <= (c.passes ?? 3); i++) { const lado = i % 2 ? 1 : -1; B.k.push([b.de + i * P, X + o * M * lado]); B.c.push([b.de + i * P, X - o * M * lado]); }
        B.fim = b.de + (c.passes ?? 3) * P;
        if (!this.copia) tocarFx(s, 'fx:fumaca', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 2 });   // o Akamaru vira a cópia
      } else if (alvo) {
        const ax = alvo.x;
        B.k = [[b.de, d.x], [b.de + (b.chega ?? 8), ax - o * 12], [b.ate - (b.sai ?? 9), ax + o * 24], [b.ate, ax + o * (24 + (b.alem ?? 90))]];
        B.fim = b.ate;
      } else { B.k = [[b.de, d.x], [b.ate, d.x + o * (b.dist ?? 260)]]; B.fim = b.ate; }
    }
    const B = this.br, qq = d.quadros || 0;
    if (qq < b.de) return;
    const dentro = qq < B.fim;
    const kx = trilha(B.k, qq), kvx = trilha(B.k, qq + 1) - kx;
    d.x = kx;
    const lim = s.limitesX?.(); if (lim) d.x = Math.max(lim[0], Math.min(lim[1], d.x));
    const desenha = (i, x, y, dir, base) => {
      let sp = B.spr[i];
      if (!dentro) { sp?.setVisible(false); return; }
      if (!sp) sp = B.spr[i] = tocarFx(s, 'fx:kiba_broca', x, y, { laco: true, escala: b.escala ?? 1, flipX: dir < 0 })
        || s.add.ellipse(x, y, 110, 34, 0xb8a890, 0.85).setStrokeStyle(2, 0x5a4a38);   // sem a folha: elipse
      sp.setVisible(true).setPosition(Math.round(x), Math.round(y)).setDepth(PROF.LUTADORES + base + 0.5);
      if (sp.setFlipX) sp.setFlipX(dir < 0);
    };
    desenha(0, d.x, d.y - (d.z || 0) - (b.y ?? 45), Math.abs(kvx) > 0.01 ? Math.sign(kvx) : o, d.y);
    if (dentro && B.cruza && qq % 5 === 0) tocarFx(s, 'fx:poeira', d.x, d.y + 1, { ancora: 'base', depth: PROF.LUTADORES + d.y - 1, escala: 0.6 });   // raspa o chão
    if (B.cruza) {   // cópia (Akamaru) no Gatsūga
      const cx = trilha(B.c, qq), cvx = trilha(B.c, qq + 1) - cx;
      this.x = cx; this.y = d.y + 2; this.olhar = Math.sign(cvx) || -o;
      desenha(1, cx, this.y - (b.y ?? 45), this.olhar, this.y);
      if (dentro && qq % 5 === 2) tocarFx(s, 'fx:poeira', cx, this.y + 1, { ancora: 'base', depth: PROF.LUTADORES + this.y - 1, escala: 0.6 });
    }
    this.brocaEsconde = !!B.cruza && dentro;
  }

  fimBroca() {
    const B = this.br; if (!B) return;
    this.br = null; this.brocaEsconde = false;
    for (const sp of B.spr) sp?.destroy();
    if (B.cruza && !this.copia && !this.lobo) tocarFx(this.scene, 'fx:fumaca', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 2 });
  }

  // ---------- Garōga: a broca gigante persegue o alvo marcado ----------
  garoga(dt) {
    const d = this.dono, g = d.golpe, s = this.scene;
    const ativo = d.vivo && d.estado === 'golpe' && g?.garoga;
    if (!ativo || (this.gar && this.gar.ev !== g.evento)) { this.gar?.spr?.destroy(); this.gar = null; }
    if (!ativo) return;
    const k = g.garoga, qq = d.quadros || 0;
    const vivos = () => (d.alvosCache || []).filter((a) => inimigoVivo(d, a));
    const perto = (l) => l.sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y))[0] || null;
    if (!this.gar) {
      const marcados = vivos().filter((a) => a.status?.tem?.('marcado'));
      this.gar = { ev: g.evento, alvo: perto(marcados) || perto(vivos()), dir: d.olhar || 1, spr: null, marcado: !!marcados.length };
    }
    const G = this.gar;
    if (qq < k.de || qq >= k.ate) { G.spr?.setVisible(false); return; }
    if (!G.alvo || !inimigoVivo(d, G.alvo)) G.alvo = perto(vivos());
    const v = (k.velocidade ?? 300) * dt, vy = (k.prof ?? 120) * dt;
    if (G.alvo) {
      const tx = G.alvo.x + G.dir * (k.alem ?? 70);
      if (Math.abs(tx - d.x) <= v) G.dir = -G.dir;   // passou do outro lado: volta
      d.x += Math.sign(tx - d.x) * Math.min(v, Math.abs(tx - d.x));
      d.y += Math.sign(G.alvo.y - d.y) * Math.min(vy, Math.abs(G.alvo.y - d.y));
    } else d.x += G.dir * v;
    const ch = s.chao; if (ch?.yMin != null) d.y = Math.max(ch.yMin, Math.min(ch.yMax, d.y));
    const lim = s.limitesX?.(); if (lim) d.x = Math.max(lim[0], Math.min(lim[1], d.x));
    const dir = G.alvo ? Math.sign(G.alvo.x + G.dir * (k.alem ?? 70) - d.x) || G.dir : G.dir;
    d.olhar = dir;
    const y = d.y - (k.y ?? 60);
    if (!G.spr) G.spr = tocarFx(s, 'fx:kiba_garoga', d.x, y, { laco: true, escala: k.escala ?? 1, flipX: dir < 0 }) || s.add.ellipse(d.x, y, 200, 100, 0xd8d0c0, 0.85);
    G.spr.setVisible(true).setPosition(Math.round(d.x), Math.round(y)).setDepth(PROF.LUTADORES + d.y + 0.5);
    if (G.spr.setFlipX) G.spr.setFlipX(dir < 0);
    if (qq % 4 === 0) tocarFx(s, 'fx:poeira', d.x - dir * 50, d.y + 1, { ancora: 'base', depth: PROF.LUTADORES + d.y - 1 });
  }

  fumaca() { tocarFx(this.scene, 'fx:fumaca', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 2 }); }

  desenhar() {
    const d = this.dono, dep = PROF.LUTADORES + this.y + 0.3;
    this.gr.clear().setDepth(PROF.LUTADORES + this.y - 0.5);
    const esc = this.acao?.escondido || this.lobo || this.brocaEsconde;
    if (!esc) this.gr.fillStyle(0x000000, 0.22).fillEllipse(this.x, this.y, this.copia ? 40 : 30, 7);
    if ((this.copia || this.br?.cruza) && d.temSprite && !this.lobo) {
      // cópia do Kiba: a pose de `atrasoCopia` quadros atrás
      const h = this.hist[0];
      if (!this.cp) this.cp = this.scene.add.sprite(this.x, this.y, d.corpo.texture.key);
      this.spr?.setVisible(false);
      if (h?.k && this.scene.anims.exists(h.k)) {
        const an = this.scene.anims.get(h.k), fr = an.frames[Math.max(0, Math.min(an.frames.length - 1, h.f - 1))];
        if (fr) this.cp.setTexture(fr.textureKey, fr.textureFrame);
      }
      const ox = d.corpo.originX, oy = d.corpo.originY, o = this.olhar;
      this.cp.setVisible(!esc).setPosition(Math.round(this.x), Math.round(this.y - (h?.z || 0) * 0.9)).setFlipX(o < 0)
        .setOrigin(o === (d.olhar || 1) ? ox : 1 - ox, oy).setDepth(dep).setTint(this.c.tintaCopia);
      return;
    }
    this.cp?.setVisible(false);
    if (this.spr) {
      const [ox, oy] = this.origem;
      this.spr.setVisible(!esc).setPosition(Math.round(this.x), Math.round(this.y - this.zf)).setFlipX(this.olhar < 0)
        .setOrigin(this.olhar < 0 ? 1 - ox : ox, oy).setDepth(dep);
    } else if (!esc) {
      const x = this.x, y = this.y - this.zf, o = this.olhar;
      this.gr.setDepth(dep).fillStyle(0xe8e0d0, 1).fillEllipse(x, y - 12, 30, 16).fillCircle(x + o * 14, y - 20, 8);
    }
  }

  destruir() {
    this.vivo = false; if (this.acao?.tornado) this.acao.tornado.destroy();
    this.fimBroca(); this.gar?.spr?.destroy(); this.gar = null;
    if (this.lobo && this.dono.arteKiba) this.dono.arte = this.dono.arteKiba;
    this.spr?.destroy(); this.cp?.destroy(); this.gr?.destroy(); this.spr = this.cp = this.gr = null;
    if (this.dono.marionete === this) this.dono.marionete = null;
  }
}
