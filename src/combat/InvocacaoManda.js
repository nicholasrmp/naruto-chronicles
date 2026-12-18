// Kuchiyose: Manda (2º secreto do Orochimaru jogável, 2026-12-12). Camada da InvocacaoAutonoma (`invocacao.serpente`), como o FigurasEdo.
// Arte da Frente 1 (data/characters/manda.json, v2 da rodada 2): manda:parado (laço), manda:chegada (sobe do chão), manda:bote ([0,1,2,3,2,0]: ergue → recua →
// meio → BOTE → meio → ergue), manda:varredura ([0,1,2,0]: ergue → cauda alta → VARRE → ergue) e manda:saida (afunda). Quadro 616×264 em 1× (não ampliar);
// a origem (desenho.origemX/Y do JSON) é o centro do rolo no chão.
// A serpente nasce atrás do dono (centro do rolo `atras` px), olhando para onde ele olhava no comando, e fica parada ali (presa ao mundo).
// Pés no fundo da faixa do chão, o bastante para a cabeça erguida (250 px) não entrar no HUD. Fica atrás de todos os lutadores (como o Gamabunta).
// `invocacao.linhaTempo`: [{ de (s), anim ('bote' | 'varredura'), aviso? (quadros de aviso no chão antes do contato), tremor?, golpe, corteTela? }].
// `de` é o instante do CONTATO: a tira começa antes (a soma das durações dos quadros antes do de contato, lida da própria tira) e o dano sai no quadro
// de contato (bote: 3 = boca a +388; varredura: 2 = cauda rente ao chão até +218). Sem a tira, o dano sai em `de` mesmo.
// Áreas (px a partir da origem, na direção do olhar; faixa do chão inteira ± profundidade): bote +250..+405 (alto: pega também quem pula até 120 px);
// varredura −40..+220 (baixa: só quem está a até 30 px do chão). `golpe.area` pode trocar frente0/frente1/profundidade/alturaMax.
// Sem a arte: desenho provisório em código (corpo roxo) com o mesmo tempo.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer, corteDeTela } from './efeitos.js';
import { Dados } from '../core/Dados.js';
import { aplicarSegurar } from './Desgaste.js';
import { novoEvento } from './Acertos.js';

const TOPO_HUD = 56;
export const MANDA = {
  altura: 250, origemX: 0.3119, origemY: 0.9848,   // padrão; vale o `desenho` de data/characters/manda.json
  atras: 40,           // centro do rolo atrás do dono
  saida: 30,           // quadros antes do fim em que ela afunda (tira de 6 quadros a 12 fps)
  fumaca: 2.2,         // escala da fumaça grande
  bote: { contato: 3, antes: 28, frente0: 250, frente1: 405, profundidade: 30, alturaMax: 120 },
  varredura: { contato: 2, antes: 26, frente0: -40, frente1: 220, profundidade: 40, alturaMax: 30 },
};

export class SerpenteManda {
  constructor(inv) {
    this.inv = inv; this.scene = inv.scene; this.dono = inv.dono;
    const s = this.scene, c = { ...MANDA, ...(inv.c.manda || {}) }, d = this.dono, cam = s.cameras?.main;
    this.c = c; this.olhar = d.olhar || 1;
    const ch = inv.chao(), sy = cam?.scrollY ?? 0;
    this.pes = Math.min(ch.yMax - 4, Math.max(ch.yMin + 10, sy + TOPO_HUD + c.altura - (inv.c.folgaHud ?? 0)));
    const lo = cam ? cam.scrollX + 30 : -Infinity, hi = cam ? cam.scrollX + cam.width - 30 : Infinity;
    this.x = Math.round(Math.min(hi, Math.max(lo, d.x - this.olhar * c.atras)));
    this.linha = (inv.c.linhaTempo || []).map((e) => ({ ...e, feito: false, ini: false, av: false }));
    this.efeitos = []; this.saiu = false; this.acertoPend = null;
    this.arte = s.anims.exists('manda:parado');
    if (this.arte) {
      try { const dm = Dados.personagem(s, 'manda'); aplicarSegurar(s, dm); c.origemX = dm.desenho?.origemX ?? c.origemX; c.origemY = dm.desenho?.origemY ?? c.origemY; } catch (e) { /* sem JSON: padrão */ }
      for (const k of ['bote', 'varredura']) { const an = s.anims.get(`manda:${k}`); if (an) c[k] = { ...c[k], antes: Math.round(an.frames.slice(0, c[k].contato).reduce((t, f) => t + (f.duration || an.msPerFrame), 0) * QPS / 1000) }; }
      this.corpo = s.add.sprite(this.x, this.pes, s.anims.get('manda:parado').frames[0].textureKey).setFlipX(this.olhar < 0)
        .setOrigin(this.olhar < 0 ? 1 - c.origemX : c.origemX, c.origemY);   // espelhada: o centro do rolo continua na origem
      this.corpo.play(s.anims.exists('manda:chegada') ? 'manda:chegada' : 'manda:parado');
      if (s.anims.exists('manda:chegada')) this.corpo.chain('manda:parado');
      this.corpo.on('animationupdate', (an, fr) => {
        const e = this.acertoPend;
        if (e && an.key === `manda:${this.tipo(e)}` && fr.index - 1 === c[this.tipo(e)].contato) { this.acertoPend = null; this.acertar(e); }
      });
    } else {
      this.corpo = this.desenharProvisorio();
    }
    this.corpo.setDepth(PROF.CHAO + 50);
    this.gr = s.add.graphics().setDepth(PROF.CHAO + 45);   // avisos no chão (acima do véu do secreto)
    // 0 s: fumaça grande sobre o rolo (3 nuvens)
    for (let i = 0; i < 3; i++) {
      const fx = this.x + this.olhar * (i - 1) * 90;
      if (!tocarFx(s, 'fx:fumaca_grande', fx, this.pes + 2, { ancora: 'base', depth: PROF.CHAO + 60, escala: c.fumaca })) d.fumaca?.(fx, this.pes - 40);
    }
  }

  // Serpente provisória (sem a folha): rolo + corpo erguido + cabeça, roxo.
  desenharProvisorio() {
    const s = this.scene, g = s.add.graphics({ x: this.x, y: this.pes });
    g.fillStyle(0x7a3f86, 1); g.fillEllipse(0, -20, 300, 40); g.fillRect(-30 * this.olhar - 18, -230, 36, 220);
    g.fillEllipse(this.olhar * 10, -235, 90, 50); g.fillStyle(0xffd23a, 1); g.fillCircle(this.olhar * 30, -245, 5);
    return g;
  }

  tocar(anim, depois) {
    if (!this.arte || !this.scene.anims.exists(anim)) return false;
    this.corpo.play(anim); if (depois) this.corpo.chain(depois);
    return true;
  }

  tipo(e) { return e.anim === 'varredura' ? 'varredura' : 'bote'; }

  // Área do golpe no mundo (x0..x1, faixa do chão inteira com folga, altura máxima do alvo)
  area(e) {
    const k = this.c[this.tipo(e)], a = e.golpe?.area || {}, f0 = a.frente0 ?? k.frente0, f1 = a.frente1 ?? k.frente1;
    const xa = this.x + this.olhar * f0, xb = this.x + this.olhar * f1, ch = this.inv.chao(), p = a.profundidade ?? k.profundidade;
    return { x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: ch.yMin - p, y1: ch.yMax + p, zMax: a.alturaMax ?? k.alturaMax, f0, f1 };
  }

  atualizar(dt, alvos = []) {
    const inv = this.inv, t = inv.t, c = this.c;
    this.alvos = alvos;
    for (const e of this.linha) {
      const q = e.de * QPS;
      if (e.aviso && !e.av && t >= q - e.aviso) { e.av = true; this.efeitos.push({ tipo: 'aviso', e, t0: t, t1: q }); if (e.tremor) tremer(this.scene, e.aviso * 1000 / QPS, 0.004); }
      if (!e.ini && t >= q - c[this.tipo(e)].antes) {
        e.ini = true;
        if (this.tocar(`manda:${this.tipo(e)}`, 'manda:parado')) this.acertoPend = e; else e.semArte = true;
      }
      if (!e.feito && t >= q + (e.semArte ? 0 : 6)) {   // rede de segurança: a tira não chegou ao quadro do bote (pausa/fps baixo)
        if (this.acertoPend === e) { this.acertoPend = null; this.acertar(e); }
        else if (e.semArte) this.acertar(e);
      }
    }
    if (!this.saiu && t >= inv.duracao - c.saida) {
      this.saiu = true;
      this.tocar('manda:saida');
      for (let i = 0; i < 2; i++) tocarFx(this.scene, 'fx:fumaca_grande', this.x + this.olhar * (i ? 60 : -60), this.pes + 2, { ancora: 'base', depth: PROF.CHAO + 60, escala: c.fumaca * 0.9 });
    }
    this.desenharAvisos(t);
  }

  desenharAvisos(t) {
    const gr = this.gr; if (!gr) return;
    gr.clear();
    this.efeitos = this.efeitos.filter((o) => t < o.t1);
    for (const o of this.efeitos) {
      const a = this.area(o.e), u = (t - o.t0) / Math.max(1, o.t1 - o.t0), pulso = 0.25 + 0.2 * Math.abs(Math.sin(t / 5));
      gr.fillStyle(0xb02040, pulso * (0.5 + 0.5 * u)); gr.fillRect(a.x0, a.y0 + 20, a.x1 - a.x0, a.y1 - a.y0 - 40);
      gr.lineStyle(2, 0xff5060, 0.8); gr.strokeRect(a.x0, a.y0 + 20, a.x1 - a.x0, a.y1 - a.y0 - 40);
    }
  }

  acertar(e) {
    if (e.feito || !this.inv.vivo) return;
    e.feito = true;
    const d = this.dono, a = this.area(e), s = this.scene;
    const g = { pausa: 6, ...e.golpe }; delete g.area;
    g.evento = novoEvento();
    const atq = { x: this.x, y: this.pes, z: 0, olhar: this.olhar, def: d.def, equipe: d.equipe, indice: d.indice, id: d.id };
    for (const al of this.alvos || []) {
      if (al === d || !al.vivo || typeof al.receberGolpe !== 'function' || al.equipe === d.equipe) continue;
      if (al.x < a.x0 || al.x > a.x1 || al.y < a.y0 || al.y > a.y1 || (al.z || 0) > a.zMax) continue;
      const r = al.receberGolpe(atq, g);
      if (r && r !== 'kawarimi') d.contarAcerto?.(g, al);
    }
    // impacto: bote = rachadura e onda de choque onde a boca bate; varredura = poeira rente ao chão ao longo da cauda
    const yb = (this.inv.chao().yMin + this.inv.chao().yMax) / 2;
    if (this.tipo(e) === 'varredura') {
      for (let i = 0; i < 4; i++) d.fumaca?.(this.x + this.olhar * (a.f0 + (a.f1 - a.f0) * (i + 0.5) / 4), this.pes - 8, { escala: 0.9 });
    } else {
      const xb = this.x + this.olhar * ((a.f0 + a.f1) / 2);
      tocarFx(s, 'fx:rachadura', xb, yb + 3, { ancora: 'base', depth: PROF.CHAO + 46, escala: g.quebraDefesa ? 2.4 : 1.6 });
      tocarFx(s, 'fx:onda_choque', xb, yb + 2, { ancora: 'base', depth: PROF.EFEITOS - 10, escala: g.quebraDefesa ? 2.6 : 1.6 });
    }
    tremer(s, g.quebraDefesa ? 320 : 200, g.quebraDefesa ? 0.016 : 0.009);
    if (e.corteTela) corteDeTela(s, e.corteTela.chave ?? null, e.corteTela);
  }

  destruir() {
    this.corpo?.destroy(); this.corpo = null;
    this.gr?.destroy(); this.gr = null;
    this.efeitos = []; this.acertoPend = null;
  }
}
