// Corrente com lâminas da dupla de renegados (Frente 2): desenhada em código, ponto a ponto, a partir de
// `def.corrente.ancoras[folha][quadro]` (onde fica a manopla em cada desenho). Só visual: não acerta ninguém.
// Com o par vivo e perto, a corrente liga as duas manoplas; senão cada um arrasta a sua ponta pendurada.
import { PROF } from '../core/constantes.js';

const ALCANCE = 240;      // px entre as manoplas; mais longe que isso, a corrente se solta
const FUNDO = 70;         // diferença máxima de profundidade (y) para ligar
const CONTORNO = 0x0b0a1c;
const ACO = 0xc4c0ba;
const ACO_ESCURO = 0x7d7168;
const SOLTO = ['caido', 'levantando', 'ko', 'recuperar', 'agarrado'];

export class Correntes {
  constructor(scene) {
    this.scene = scene;
    this.tracos = new Map();   // lutador dono do traço → Graphics
    this.t = 0;
  }

  atualizar(dt, lutadores) {
    this.t += dt;
    // quem está escondido (corpo invisível ou mais da metade afundado no chão) não segura corrente: o par fica com a ponta pendurada
    const com = lutadores.filter((L) => L?.def?.corrente && L.corpo?.frame && L.corpo.visible && !(L.afundar > 0.5) && L.vivo && !L.removido);
    const usados = new Set();
    const vivos = new Set(com);
    for (const [L, g] of this.tracos) if (!vivos.has(L)) { g.destroy(); this.tracos.delete(L); }
    for (const L of com) this.tracos.get(L)?.clear();
    for (const A of com) {
      if (usados.has(A)) continue;
      const pa = this.ancora(A);
      if (!pa) continue;
      let melhor = null;
      for (const B of com) {
        if (B === A || usados.has(B) || B.equipe !== A.equipe || (B.def.id || B.id) !== A.def.corrente.par) continue;
        const pb = this.ancora(B);
        if (!pb || SOLTO.includes(A.estado) || SOLTO.includes(B.estado) || Math.abs(A.y - B.y) > FUNDO) continue;
        const d = Math.hypot(pb.x - pa.x, pb.y - pa.y);
        if (d <= ALCANCE && (!melhor || d < melhor.d)) melhor = { B, pb, d };
      }
      usados.add(A);
      if (melhor) {
        usados.add(melhor.B);
        this.ligar(this.traco(A, Math.max(A.corpo.depth, melhor.B.corpo.depth)), A, pa, melhor.B, melhor.pb, melhor.d);
      } else this.pendurar(this.traco(A, A.corpo.depth), A, pa);
    }
  }

  traco(L, prof) {
    let g = this.tracos.get(L);
    if (!g) { g = this.scene.add.graphics(); this.tracos.set(L, g); }
    return g.setDepth((prof || PROF.LUTADORES + L.y) + 0.2).setAlpha(L.corpo.alpha).setVisible(L.corpo.visible);
  }

  /** Posição da manopla no mundo, para o quadro que está na tela. */
  ancora(L) {
    const s = L.corpo;
    const folha = String(s.texture?.key || '').split(':')[1]?.split('#')[0];
    const lista = L.def.corrente.ancoras[folha];
    const p = lista?.[Number(s.frame.name)] ?? lista?.[0];
    if (!p) return null;
    const dx = (p[0] - s.displayOriginX) * Math.abs(s.scaleX);
    const dy = (p[1] - s.displayOriginY) * Math.abs(s.scaleY);
    return { x: s.x + (s.flipX || s.scaleX < 0 ? -dx : dx), y: s.y + dy };
  }

  ligar(g, A, pa, B, pb, d) {
    const barriga = Math.min(34, Math.max(4, (ALCANCE - d) * 0.16));
    const chao = (A.y + B.y) / 2 - 2;
    const meio = { x: (pa.x + pb.x) / 2, y: Math.min(chao, (pa.y + pb.y) / 2 + barriga * 2) };
    const pontos = [];
    const n = Math.max(4, Math.ceil((d + barriga) / 3));
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pontos.push({ x: u * u * pa.x + 2 * u * t * meio.x + t * t * pb.x, y: Math.min(chao, u * u * pa.y + 2 * u * t * meio.y + t * t * pb.y) });
    }
    this.desenhar(g, pontos);
  }

  pendurar(g, L, pa) {
    const fim = Math.max(pa.y + 4, Math.min(L.y - 3, pa.y + 30));
    const balanco = Math.sin(this.t * 4 + L.x * 0.05) * 3;
    const n = Math.max(3, Math.ceil((fim - pa.y) / 3));
    const pontos = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pontos.push({ x: pa.x + balanco * t * t - (L.olhar || 1) * 4 * t, y: pa.y + (fim - pa.y) * t });
    }
    this.desenhar(g, pontos, true);
  }

  /** Elos alternados com contorno e uma lâmina a cada 5 elos (e na ponta solta). */
  desenhar(g, pontos, ponta = false) {
    const px = (x, y, w, h, cor) => { g.fillStyle(cor, 1); g.fillRect(Math.round(x), Math.round(y), w, h); };
    const laminas = [];
    for (let i = 3; i < pontos.length - 2; i += 5) laminas.push([i, (laminas.length % 2) ? -1 : 1]);
    if (ponta) laminas.push([pontos.length - 1, 1]);
    const dentes = laminas.map(([i, lado]) => {
      const a = pontos[Math.max(0, i - 1)], b = pontos[Math.min(pontos.length - 1, i + 1)];
      const m = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const t = { x: (b.x - a.x) / m, y: (b.y - a.y) / m };
      const nx = -t.y * lado, ny = t.x * lado;
      // lâmina em gancho: sai do elo e curva na direção da corrente
      return [1, 2, 3, 4, 5].map((k) => ({ x: pontos[i].x + nx * k + t.x * Math.max(0, k - 2), y: pontos[i].y + ny * k + t.y * Math.max(0, k - 2), k }));
    });
    pontos.forEach((p) => px(p.x - 2, p.y - 2, 4, 4, CONTORNO));
    dentes.forEach((d) => d.forEach((p) => px(p.x - 1, p.y - 1, p.k < 4 ? 4 : 3, p.k < 4 ? 4 : 3, CONTORNO)));
    pontos.forEach((p, i) => (i % 2 ? px(p.x - 1, p.y - 1, 1, 1, ACO_ESCURO) : px(p.x - 1, p.y - 1, 2, 2, ACO)));
    dentes.forEach((d) => d.forEach((p) => px(p.x, p.y, p.k < 3 ? 2 : 1, p.k < 3 ? 2 : 1, ACO)));
  }
}
