// FRENTE 4 — Jiraiya (rodada 3, 2026-12-14): Kuchiyose: Gamaken lutador.
// Pedido do usuário: "o sapo pode ficar no campo para combate por 10s e ter animações de andar, defesa e ataque".
// Golpe com `gamakenLutador: { duracao (quadros, 600 = 10 s), x (px à frente do dono), dano, danoEstocada, alcance, passo (px/s),
//   alcanceBusca, recarga (quadros entre ataques) }`: no tique `inicio` do golpe o Gamaken (data/characters/gamaken.json, quadro 236×176,
//   pés em (0.4, 0.977)) surge na fumaça do `fx:jiraiya_gamaken_sapo` (q0–q1), procura o inimigo vivo mais perto, anda até ficar a ~95 px
//   dele e ataca com `gamaken:ataque1` (jitte desce no q2 = acerto 1 + arco `fx:jiraiya_gamaken`; estocada no q8 = acerto 2, derruba).
//   Quando um inimigo perto começa um golpe, ergue o escudo (`gamaken:defesa`). Os inimigos não o enxergam (como os clones do Naruto).
//   Ao fim some na fumaça (q6–q7 da mesma folha). Um Gamaken por vez: invocar de novo estoura o anterior.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, fxTrecho } from './efeitos.js';
import { Base, golpear } from './TecnicasSupremos.js';
import { aplicarSegurar } from './Desgaste.js';
import { Dados } from '../core/Dados.js';

export const temTecnicaJiraiya = (g) => !!g.gamakenLutador;

export function tecnicaJiraiya(L, g) {
  if (!g.gamakenLutador) return;
  for (const p of L.projeteis) if (p.gamakenLutador && p.vivo) p.sair();
  L.projeteis.push(new GamakenLutador(L, g));
}

const PADRAO = { duracao: 600, x: 120, dano: 34, danoEstocada: 44, alcance: 95, passo: 80, alcanceBusca: 360, recarga: 30 };
// tempos da tira ataque1 (11 q a 16 fps, segura q2 60 ms) em quadros de 60 Hz
const T_ATQ = { desce: 8, estocada: 34, fim: 45 }, T_DEF = 49, T_SURGE = 10;
const nomeAnim = (spr) => (spr?.anims?.currentAnim?.key || '').split(':')[1] || '';

class GamakenLutador extends Base {
  constructor(L, g) {
    super(L, g, PADRAO, 'gamakenLutador');
    this.gamakenLutador = true; this.sprs = [];
    const s = this.scene, c = this.c;
    const [lo, hi] = L.limitesX?.() ?? [-Infinity, Infinity];
    this.x = Math.min(hi, Math.max(lo, L.x + this.olhar * c.x)); this.y = L.y;
    this.acao = null; this.aq = 0; this.cd = 0; this.cdDef = 0; this.saindo = false; this.n = 0;
    this.arte = s.anims.exists('gamaken:parado');
    if (this.arte) {
      if (!s.gamakenSegurar) { try { aplicarSegurar(s, Dados.personagem(s, 'gamaken')); } catch (e) { /* tempos padrão */ } s.gamakenSegurar = true; }
      const d = s.anims.get('gamaken:parado');
      this.spr = s.add.sprite(this.x, this.y, d.frames[0].textureKey).setOrigin(0.4, 0.977).setVisible(false);
      this.spr.play('gamaken:parado');
      this.sombra = s.add.ellipse(this.x, this.y, 90, 16, 0x000000, 0.28).setVisible(false);
    }
    this.fumaca(0, 1);
    this.desenhar();
  }

  fumaca(de, ate) { fxTrecho(this.scene, 'fx:jiraiya_gamaken_sapo', this.x + this.olhar * 6, this.y + 2, de, ate, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1, flipX: this.olhar < 0 }); }

  tocar(nome) { if (this.spr && this.scene.anims.exists(`gamaken:${nome}`) && nomeAnim(this.spr) !== nome) this.spr.play(`gamaken:${nome}`); }

  inimigos(alvos) { const d = this.dono; return (alvos || []).filter((a) => a && a !== d && a.vivo && !a.removido && a.equipe !== d.equipe && a.equipe !== 'cenario' && a.constructor?.name !== 'Objeto' && typeof a.receberGolpe === 'function'); }   // só lutadores (objetos do cenário ficam de fora)

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const d = this.dono;
    if (d.removido || !d.vivo) { this.sair(); return; }
    const k = dt * QPS; this.q += k; this.cd -= k; this.cdDef -= k;
    if (this.q >= this.c.duracao) { this.sair(); return; }
    if (this.q < T_SURGE) return;
    const ini = this.inimigos(alvos);
    if (this.acao === 'ataque') this.atacar(k, ini);
    else if (this.acao === 'defesa') { this.aq += k; if (this.aq >= T_DEF) this.acao = null; }
    if (!this.acao) this.decidir(k, ini);
    this.desenhar();
  }

  decidir(k, ini) {
    const c = this.c;
    // inimigo começando um golpe perto: ergue o escudo
    if (this.cdDef <= 0 && ini.some((a) => a.estado === 'golpe' && (a.quadros ?? 99) < 8 && Math.abs(a.x - this.x) < 130 && Math.abs(a.y - this.y) < 24)) {
      this.acao = 'defesa'; this.aq = 0; this.cdDef = 150; this.tocar('defesa'); return;
    }
    let alvo = null, m = c.alcanceBusca;
    for (const a of ini) { const dd = Math.hypot(a.x - this.x, (a.y - this.y) * 2); if (dd < m) { m = dd; alvo = a; } }
    let tx, ty;
    if (alvo) {
      this.olhar = alvo.x >= this.x ? 1 : -1;
      tx = alvo.x - this.olhar * c.alcance; ty = alvo.y;
      if (Math.abs(this.x - tx) <= 14 && Math.abs(this.y - ty) <= 10) {
        if (this.cd <= 0) { this.acao = 'ataque'; this.aq = 0; this.feitos = new Set(); this.n++; this.tocar('ataque1'); }
        else this.tocar('parado');
        return;
      }
    } else {
      const dn = this.dono; tx = dn.x + (dn.olhar || 1) * 70; ty = dn.y;
      if (Math.abs(this.x - tx) <= 24 && Math.abs(this.y - ty) <= 12) { this.tocar('parado'); return; }
      this.olhar = tx >= this.x ? 1 : -1;
    }
    const v = c.passo * k / QPS, dx = tx - this.x, dy = ty - this.y, dist = Math.hypot(dx, dy) || 1;
    this.x += dx / dist * Math.min(v, dist); this.y += dy / dist * Math.min(v * 0.6, Math.abs(dy));
    const ch = this.scene.chao; if (ch) this.y = Math.min(ch.yMax, Math.max(ch.yMin, this.y));
    const [lo, hi] = this.dono.limitesX?.() ?? [-Infinity, Infinity]; this.x = Math.min(hi, Math.max(lo, this.x));
    this.tocar('andar');
  }

  atacar(k, ini) {
    const c = this.c, a0 = this.aq; this.aq += k;
    if (a0 < T_ATQ.desce && this.aq >= T_ATQ.desce) {
      tocarFx(this.scene, 'fx:jiraiya_gamaken', this.x + this.olhar * 88, this.y + 2, { ancora: 'base', depth: PROF.EFEITOS, flipX: this.olhar < 0 });
      this.bater(ini, 'd', 119, 44, { dano: c.dano, empurrao: 8, atordoamento: 22, pausa: 6, tremor: 0.008 });
    }
    if (a0 < T_ATQ.estocada && this.aq >= T_ATQ.estocada) this.bater(ini, 'e', 141, 46, { dano: c.danoEstocada, derruba: true, empurrao: 34, pausa: 8, tremor: 0.012, fxAcerto: 'impacto_forte' });
    if (this.aq >= T_ATQ.fim) { this.acao = null; this.cd = c.recarga; this.tocar('parado'); }
  }

  // caixa: ponta do jitte a `px` à frente dos pés, ±meia largura; ±18 de profundidade
  bater(ini, tag, px, meia, extra) {
    const cx = this.x + this.olhar * px;
    for (const a of ini) {
      if (Math.abs(a.x - cx) > meia || Math.abs(a.y - this.y) > 18 || (a.z ?? 0) > 110) continue;
      golpear(this.dono, a, this.golpe(`gk${this.n}${tag}`, { tipoDano: 'fisico', corte: true, ...extra }), this.origem(this.x, this.y));
    }
  }

  desenhar() {
    if (!this.spr) return;
    const vis = this.q >= T_SURGE;
    this.spr.setVisible(vis).setPosition(Math.round(this.x), Math.round(this.y)).setFlipX(this.olhar < 0).setOrigin(this.olhar < 0 ? 0.6 : 0.4, 0.977).setDepth(PROF.LUTADORES + this.y);
    this.sombra.setVisible(vis).setPosition(Math.round(this.x + this.olhar * 6), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y - 2);
  }

  sair() {
    if (!this.vivo) return;
    if (this.q >= T_SURGE) this.fumaca(6, 7);
    this.destruir();
  }

  destruir() { super.destruir(); this.spr?.destroy(); this.spr = null; this.sombra?.destroy(); this.sombra = null; }
}
