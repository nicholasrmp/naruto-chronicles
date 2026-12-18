// FRENTE 4 — Kidōmaru (Quarteto do Som), 2026-12-15. Técnicas com desenho PROVISÓRIO em código (ouro/teia) até a Frente 1
// trazer as folhas do ChatGPT. A aranha gigante usa a arte que já existe do inimigo `aranha_gigante` (Floresta).
//
// `armaduraOuro: "<id da amplificação>"` (BJ, Kumo Nenkin: Yoroi): no tique `inicio` liga a amplificação temporária (custo e recarga
//   são os do golpe; a amplificação só carrega duracao/armadura/buffs/tinta). Sem cobrar de novo e sem a tira de entrada.
//
// `aranha: { distancia 40, escala 1.5, cai 14, cospe 34, raioTeia 90, alcance 300, faixa 60, danoTeia 30, preso 150,
//            filhotes 9, de 60, cada 6, danoFilhote 9, danoFinal 40, some 140 }` (secreto, Invocação da Aranha Gigante):
//   a aranha cai do alto atrás do Kidōmaru, cospe uma teia enorme no ponto dos inimigos à frente (todos no raio ficam `amarrado`),
//   e solta a chuva de filhotes (`filhotes` quedas a cada `cada` quadros) sobre os presos; o último filhote derruba.
//
// `flecha: { velocidade 760, alcance 620, altura 75, saidaX 60, faixa 22, dano, derruba, lanca, quebraDefesa }` (U2, Kumosenkyū: Suzaku):
//   flecha de ouro em espiral que ATRAVESSA tudo na linha (cada inimigo leva um acerto).
//
// `flechaGuiada: { tiros [2, 26, 50], dano 40, danoFinal 110, raioExplosao 56, ... }` (secreto 2): três flechas; as duas primeiras retas,
//   a última guiada por um fio de chakra até o inimigo mais perto e explode em ouro.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer, fxSegurado, temFx } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

//
// Rodada 2 (2026-12-15, pedidos do usuário):
// - Aranha Gigante fica `fica` quadros (600 = 10 s) no mapa atacando sozinha: a cada `ciclo` cospe teia no inimigo mais perto da TELA
//   (prende quem estiver no raio) e solta `filhotesCiclo` filhotes nos presos; o dono fica livre.
// - `flechaCarregada: { carga 120, dano 150, faixa 90, alcance 900, raioExplosao 190, danoExplosao 90, escala 2 }` (secreto do Selo 2,
//   no lugar da salva de 3 flechas): o Kidōmaru carrega a flecha sozinho por 2 s (ouro se juntando no arco, tela tremendo) e solta uma
//   flecha enorme que atravessa a tela inteira acertando todo inimigo numa faixa larga e explode no fim.
// - `flecha.atravessa: true`: com `raioExplosao`, não para no 1º alvo; explode no fim do alcance. `flecha.escala`: tamanho da folha.

//
// Rodada 6 (2026-12-16, tiras novas da Frente 1):
// - `flecha.tiros: [0, 30]`: uma flecha por item, no tique `inicio + t` do golpe (conta os tiques do golpe, que já seguem o velAtaque).
// - `flecha.arco: true`: sai em diagonal para cima e cai em arco no inimigo à frente (até `alcance`); `flecha.leque: n` = n flechas
//   abertas 30 px em volta do ponto.
// - `flechaCarregada.solta`: tique do golpe em que a flecha sai (a carga acompanha a tira até lá); `fx:kido_carga`, `fx:kido_disparo` e
//   `fx:kido_flecha_gigante` entram sozinhos quando a Frente 1 gravar as folhas.
// - `aranha.anda: true` (+ velocidade, alcancePerto, danoGarra, teiaLonge, recargaTeia, recargaGarra): durante `fica` a aranha anda até o
//   inimigo mais perto da tela, ataca com as garras (tiras ataque1/ataque2 da aranha_gigante) e cospe teia de longe.
export const temTecnicaKidomaru = (g) => !!(g.armaduraOuro || g.aranha || g.flecha || g.flechaGuiada || g.flechaCarregada);

export function tecnicaKidomaru(L, g) {
  if (g.armaduraOuro) ligarArmadura(L, g.armaduraOuro);
  if (g.aranha) L.projeteis.push(new Aranha(L, g));
  if (g.flecha?.tiros) L.projeteis.push(new Tiros(L, g));
  else if (g.flecha) for (let i = 0, n = g.flecha.leque ?? 1; i < n; i++) L.projeteis.push(new Flecha(L, g, g.flecha, n > 1 ? { desvio: (i - (n - 1) / 2) * 30, tag: 'flecha' + i } : {}));
  if (g.flechaGuiada) L.projeteis.push(new Salva(L, g));
  if (g.flechaCarregada) L.projeteis.push(new FlechaCarregada(L, g));
}

const IMPACTO = (s) => (temFx(s, 'fx:kido_impacto') ? 'kido_impacto' : 'impacto');
const OURO = 0xf2c23a, OURO_CLARO = 0xfff0a0, OURO_ESCURO = 0xb07a18, TEIA = 0xf4f7f8;

// ---------- BJ: Armadura de Ouro (amplificação sem cobrar de novo) ----------
function ligarArmadura(L, id) {
  const m = L.modos?.buscar(id)?.modo;
  if (!m) return;
  const M = L.modos;
  M.encerrarAmp();
  const q = Math.round((m.duracao ?? 8) * QPS);
  M.amp = { id, modo: m, q, qMax: q };
  L.recalcularDef();
  M.emitirTempo('amplificacao', id, m.nome, q, m.duracao ?? 8);
  M.segEmitido.amplificacao = -1;
  tocarFx(L.scene, 'fx:impacto', L.x, L.y - L.z - 50, { depth: PROF.EFEITOS, escala: 0.8, cor: { tint: OURO } });
}

function alvosNaArea(L, x, y, raio, faixa) {
  return (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && Math.abs(a.x - x) <= raio && Math.abs(a.y - y) <= faixa);
}

// teia redonda: raios + anéis tortos; `k` 0..1 = quanto já abriu
function desenharTeia(g, x, y, raio, k, alfa = 1) {
  const r = raio * k;
  if (r < 3) return;
  g.lineStyle(1.5, TEIA, 0.9 * alfa);
  const n = 10;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    g.lineBetween(x, y, x + Math.cos(t) * r, y + Math.sin(t) * r * 0.55);
  }
  g.lineStyle(1, TEIA, 0.75 * alfa);
  for (const f of [0.3, 0.55, 0.8, 1]) {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2, rr = r * f * (i % 2 ? 0.92 : 1);
      const px = x + Math.cos(t) * rr, py = y + Math.sin(t) * rr * 0.55;
      if (i) g.lineTo(px, py); else g.moveTo(px, py);
    }
    g.strokePath();
  }
}

// filhote de aranha: corpo escuro com 8 patinhas
function desenharFilhote(g, x, y, alfa = 1) {
  g.lineStyle(1.5, 0x2a2232, alfa);
  for (let i = 0; i < 4; i++) {
    const dy = -3 + i * 2;
    g.lineBetween(x - 2, y + dy, x - 8, y + dy - 3 + i); g.lineBetween(x + 2, y + dy, x + 8, y + dy - 3 + i);
  }
  g.fillStyle(0x3a2e44, alfa).fillEllipse(x, y, 9, 11);
  g.fillStyle(0xd04040, alfa).fillCircle(x - 1.5, y - 3, 1).fillCircle(x + 1.5, y - 3, 1);
}

// ---------- Secreto: Invocação da Aranha Gigante ----------
const ARANHA = { distancia: 40, escala: 1.5, cai: 14, cospe: 34, voo: 10, raioTeia: 90, alcance: 300, faixa: 60, danoTeia: 30, preso: 150,
  filhotes: 9, de: 64, cada: 6, danoFilhote: 9, danoFinal: 40, lancaFinal: 160, some: 150, fica: 0, ciclo: 100, filhotesCiclo: 5 };
class Aranha extends Base {
  constructor(L, g) {
    super(L, g, ARANHA, 'aranha');
    const c = this.c, s = this.scene, o = this.olhar;
    this.x = L.x - o * c.distancia; this.y = L.y - 6;
    const alvos = (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && (a.x - L.x) * o > 0 && (a.x - L.x) * o <= c.alcance && Math.abs(a.y - L.y) <= c.faixa)
      .sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x));
    const a0 = alvos[0];
    this.tx = a0 ? a0.x : L.x + o * 150; this.ty = a0 ? a0.y : L.y;
    this.presos = [];
    this.quedas = [];   // filhotes caindo: { a, x, y, z, q }
    this.feitos = 0;
    this.total = c.filhotes;
    if (c.fica > c.some) c.some = c.fica;   // fica no mapa atacando (10 s)
    this.proxCiclo = c.de + c.filhotes * c.cada + 30;
    if (s.textures.exists('aranha_gigante:parado')) {
      this.spr = s.add.sprite(this.x, this.y - 320, 'aranha_gigante:parado').setOrigin(0.41, 0.964).setScale(c.escala).setFlipX(o < 0);
      if (s.anims.exists('aranha_gigante:parado')) this.spr.play('aranha_gigante:parado');
      this.sprs.push(this.spr);
    }
    tocarFx(s, 'fx:fumaca_grande', this.x, this.y - 200, { depth: PROF.EFEITOS, escala: 0.9 });
  }
  boca() { const c = this.c; return [this.x + this.olhar * 95 * c.escala, this.y - 40 * c.escala]; }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, s = this.scene, L = this.dono;
    const q0 = this.q; this.q += dt * QPS;
    if (!this.donoVivo() && this.q < c.some) this.q = c.some;
    // queda
    const k = Math.min(1, this.q / c.cai);
    if (this.spr && k < 1) this.spr.setPosition(Math.round(this.x), Math.round(this.y - 320 * (1 - k * k))).setDepth(PROF.LUTADORES + L.y - 4);
    else if (this.spr && !c.anda) this.spr.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + L.y - 4);
    if (q0 < c.cai && this.q >= c.cai) {
      tremer(s, 320, 0.014);
      tocarFx(s, 'fx:cratera', this.x, this.y + 3, { ancora: 'base', escala: 1.1, depth: PROF.LUTADORES + this.y - 6 });
      tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', escala: 2, depth: PROF.LUTADORES + this.y + 2 });
    }
    if (q0 < c.cospe - 12 && this.q >= c.cospe - 12 && this.spr && s.anims.exists('aranha_gigante:teia')) this.spr.play('aranha_gigante:teia');
    // teia: voa da boca até o ponto e abre
    if (q0 < c.cospe + c.voo && this.q >= c.cospe + c.voo) this.prender();
    // ataques seguintes (aranha que fica 10 s): cospe teia no inimigo mais perto da tela e solta filhotes nele
    if (c.fica && c.anda) { if (this.q >= c.de + c.filhotes * c.cada + 20 && this.q < c.some - 30) this.cacar(dt); else if (this.q >= c.some - 30) this.tocar('parado'); }
    else if (c.fica && this.q >= this.proxCiclo && this.q < c.some - 40) this.novoCiclo();
    if (this.cospeEm != null && this.q >= this.cospeEm) { this.cospeEm = null; this.prender(); }
    // chuva de filhotes sobre os presos
    while (this.feitos < this.total && this.q >= (this.deCiclo ?? c.de) + (this.feitos - (this.base0 ?? 0)) * c.cada) this.soltarFilhote(this.feitos++);
    if (this.quedas.length > 30) this.quedas = this.quedas.filter((f) => !f.limpo);
    for (const f of this.quedas) {
      if (f.caiu) continue;
      f.z -= dt * 420;
      if (f.a && inimigoVivo(L, f.a)) { f.x = f.a.x + f.dx; f.y = f.a.y; }
      if (f.z <= 40) this.morder(f);
    }
    if (this.q >= c.some) {
      if (!this.sumiu) { this.sumiu = true; tocarFx(s, 'fx:fumaca_grande', this.x + this.olhar * 40, this.y - 60, { depth: PROF.EFEITOS, escala: 1.1 }); }
      if (this.spr) this.spr.setAlpha(Math.max(0, 1 - (this.q - c.some) / 12));
      if (this.q >= c.some + 12) { this.soltar(); return this.destruir(); }
    }
    this.desenhar();
  }
  tocar(n) { const k = 'aranha_gigante:' + n; if (this.spr && this.scene.anims.exists(k) && this.spr.anims.currentAnim?.key !== k) this.spr.play(k); }
  alvoTela() {
    const L = this.dono, cam = this.scene.cameras.main;
    return (L.alvosCache || []).filter((x) => inimigoVivo(L, x) && x.x > cam.scrollX - 10 && x.x < cam.scrollX + cam.width + 10)
      .sort((p, q2) => Math.hypot(p.x - this.x, (p.y - this.y) * 2) - Math.hypot(q2.x - this.x, (q2.y - this.y) * 2))[0];
  }
  // rodada 6: anda até o inimigo mais perto, garras de perto, teia de longe
  cacar(dt) {
    const c = this.c, L = this.dono, s = this.scene;
    if (this.acao) {   // golpe de garra em andamento
      if (!this.acao.feito && this.q >= this.acao.em) {
        this.acao.feito = true;
        const a = this.acao.a, n = (this.nGarra = (this.nGarra ?? 0) + 1), forte = n % 3 === 0;
        if (a && inimigoVivo(L, a) && Math.abs(a.x - this.x) <= c.alcancePerto * c.escala / 1.5 + 40 && Math.abs(a.y - this.y) <= 30) {
          golpear(L, a, this.golpe('garra' + n, { dano: forte ? Math.round(c.danoGarra * 1.6) : c.danoGarra, empurrao: forte ? 40 : 14, derruba: forte, lanca: forte ? 160 : 0, atordoamento: forte ? 0 : 22, pausa: forte ? 8 : 5, fxAcerto: IMPACTO(s) }));
          tremer(s, 120, forte ? 0.01 : 0.005);
        }
      }
      if (this.q < this.acao.fim) return;
      this.acao = null;
    }
    if (this.qCospe != null && this.q < this.qCospe + 12 + c.voo + 8) return;   // cuspindo teia
    const a = this.alvoTela();
    if (!a) { this.tocar('parado'); return; }
    const dx = a.x - this.x, o = Math.sign(dx) || this.olhar;
    if (o !== this.olhar) { this.olhar = o; this.spr?.setFlipX(o < 0); }
    const perto = c.alcancePerto * c.escala / 1.5;
    if (Math.abs(dx) > c.teiaLonge && this.q >= (this.proxTeia ?? 0)) { this.proxTeia = this.q + c.recargaTeia; this.novoCiclo(a); return; }
    if (Math.abs(dx) <= perto + 8 && Math.abs(a.y - this.y) <= 18) {
      if (this.q >= (this.proxGarra ?? 0)) {
        const anim = (this.nAtk = (this.nAtk ?? 0) + 1) % 2 ? 'ataque1' : 'ataque2';
        this.spr?.play('aranha_gigante:' + anim);
        this.acao = { a, em: this.q + 16, fim: this.q + 34 }; this.proxGarra = this.q + c.recargaGarra;
      } else this.tocar('parado');
      return;
    }
    // anda (x até ficar a `perto` px do alvo; y até a faixa dele)
    const xAlvo = a.x - o * perto, v = c.velocidade * dt;
    this.x += Math.sign(xAlvo - this.x) * Math.min(v, Math.abs(xAlvo - this.x));
    this.y += Math.sign(a.y - this.y) * Math.min(v * 0.6, Math.abs(a.y - this.y));
    this.tocar('andar');
    if (this.spr) this.spr.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y);
  }
  novoCiclo(alvo) {
    const c = this.c, L = this.dono, s = this.scene, cam = s.cameras.main;
    this.proxCiclo = this.q + c.ciclo;
    const [bx] = this.boca();
    const a = alvo ?? (L.alvosCache || []).filter((x) => inimigoVivo(L, x) && x.x > cam.scrollX - 10 && x.x < cam.scrollX + cam.width + 10)
      .sort((p, q2) => Math.abs(p.x - bx) - Math.abs(q2.x - bx))[0];
    if (!a) return;
    const o = Math.sign(a.x - this.x) || this.olhar;
    if (o !== this.olhar) { this.olhar = o; this.spr?.setFlipX(o < 0); }
    this.tx = a.x; this.ty = a.y; this.teiaAberta = null; this.qCospe = this.q;
    if (this.spr && s.anims.exists('aranha_gigante:teia')) this.spr.play('aranha_gigante:teia');
    this.cospeEm = this.q + 12 + c.voo;
    // nova leva de filhotes depois da teia
    this.base0 = this.feitos; this.deCiclo = this.q + 12 + c.voo + 10; this.total = this.feitos + c.filhotesCiclo;
  }
  prender() {
    const c = this.c, L = this.dono, s = this.scene;
    this.teiaAberta = this.q;
    // folha fx:kido_teia (q0 bola, q1 abrindo, q2-5 rede aberta): rede grande sobre o ponto e uma pequena em cada preso, até a aranha sumir
    this.folha = temFx(s, 'fx:kido_teia');
    if (this.folha) {
      const fim = () => !this.vivo || this.q >= c.some;
      // a rede grande dura o tempo da prisão (`preso`) e sai quando a aranha cospe a próxima (não empilha redes)
      const ger = this.geracao = (this.geracao ?? 0) + 1, ate = this.q + (c.preso ?? 120);
      fxSegurado(s, 'fx:kido_teia', this.tx, this.ty - 36, { escala: c.raioTeia / 56 * 0.9, segura: [2, 5], soltar: () => fim() || this.q >= ate || this.geracao !== ger, fecha: false, depth: PROF.LUTADORES + this.ty + 4, flipX: this.olhar < 0 });
    }
    tremer(this.scene, 160, 0.008);
    for (const a of alvosNaArea(L, this.tx, this.ty, c.raioTeia, c.faixa)) {
      if (golpear(L, a, this.golpe('teia', { dano: c.danoTeia, empurrao: 0, pausa: 6 }))) {
        if (a.status?.aplicar('amarrado', { duracao: c.preso / QPS }, 'aranha')) {
          this.presos.push(a);
          if (this.folha) fxSegurado(this.scene, 'fx:kido_teia', a.x, a.y - 40, { escala: 0.5, segura: [2, 5], fecha: false, som: false, pos: () => [a.x, a.y - (a.z ?? 0) - 40],
            soltar: () => !this.vivo || !inimigoVivo(L, a) || !a.status?.get?.('amarrado'), depth: PROF.LUTADORES + a.y + 3 });
        }
      }
    }
  }
  soltarFilhote(i) {
    const todos = this.presos.filter((a) => inimigoVivo(this.dono, a)), presos = todos.filter((a) => a.status?.get?.('amarrado'));
    const vivos = presos.length ? presos : todos;
    const a = vivos.length ? vivos[i % vivos.length] : null;
    const dx = ((i * 37) % 30) - 15;
    this.quedas.push({ a, dx, x: (a ? a.x : this.tx) + dx, y: a ? a.y : this.ty, z: 260, ultimo: i === this.total - 1 });
  }
  morder(f) {
    f.caiu = true; f.qc = this.q;
    const c = this.c, L = this.dono, a = f.a;
    if (!a || !inimigoVivo(L, a)) return;
    if (f.ultimo) {   // a última leva morde TODOS os presos e derruba
      for (const p of this.presos.filter((x) => inimigoVivo(L, x))) {
        p.status?.remover?.('amarrado');
        golpear(L, p, this.golpe('filhotes_fim', { dano: c.danoFinal, derruba: true, lanca: c.lancaFinal, empurrao: 30, pausa: 10 }));
      }
      tremer(this.scene, 200, 0.01);
    } else {
      golpear(L, a, this.golpe('filhote' + this.quedas.indexOf(f), { dano: c.danoFilhote, empurrao: 0, pausa: 2, atordoamento: 16, fxAcerto: 'impacto' }));
    }
  }
  soltar() { for (const a of this.presos) if (a.status?.get?.('amarrado')) a.status.remover('amarrado'); }
  desenhar() {
    const c = this.c, g = this.gr.clear().setDepth(PROF.LUTADORES + this.ty + 4);
    const [bx, by] = this.boca();
    // bola de teia voando
    const qc = this.qCospe != null ? this.qCospe + 12 : c.cospe;
    if (this.q >= qc && this.q < qc + c.voo) {
      const t = (this.q - qc) / c.voo, x = bx + (this.tx - bx) * t, y = by + (this.ty - 40 - by) * t - Math.sin(t * Math.PI) * 30;
      g.lineStyle(1, TEIA, 0.7).lineBetween(bx, by, x, y);
      if (temFx(this.scene, 'fx:kido_teia')) {   // q0 da folha = bola de teia
        if (!this.bola?.active) { this.bola = this.scene.add.sprite(x, y, 'fx:kido_teia', 0).setDepth(PROF.EFEITOS); this.sprs.push(this.bola); }
        this.bola.setPosition(x, y).setScale(0.7 + t * 0.5).setVisible(true);
      } else g.fillStyle(TEIA, 0.95).fillCircle(x, y, 8 + t * 6);
    } else this.bola?.setVisible(false);
    // teia aberta sobre os inimigos (some no fim)
    if (this.teiaAberta != null) {
      const k = Math.min(1, (this.q - this.teiaAberta) / 6), alfa = Math.max(0, Math.min(1, (c.some + 12 - this.q) / 20));
      if (!this.folha) desenharTeia(g, this.tx, this.ty - 36, c.raioTeia, k, alfa);
      g.lineStyle(1, TEIA, 0.5 * alfa).lineBetween(bx, by, this.tx, this.ty - 36);   // fio até a boca
      if (!this.folha) for (const a of this.presos) if (inimigoVivo(this.dono, a) && a.status?.get?.('amarrado')) desenharTeia(g, a.x, a.y - 40, 26, 1, alfa);
    }
    for (const f of this.quedas) {
      if (f.caiu && this.q - f.qc > 10) { f.limpo = true; continue; }
      const alfa = f.caiu ? 1 - (this.q - f.qc) / 10 : 1;
      if (!f.caiu) g.lineStyle(1, TEIA, 0.6).lineBetween(f.x, f.y - f.z - 80, f.x, f.y - f.z);   // fio de seda
      desenharFilhote(g, f.x, f.y - Math.max(f.z, 40), alfa);
    }
  }
}

// ---------- U2: Kumosenkyū: Suzaku (flecha que atravessa) ----------
const FLECHA = { velocidade: 760, alcance: 620, altura: 75, saidaX: 60, faixa: 22, dano: 70, derruba: true, lanca: 200, empurrao: 40, quebraDefesa: false, guiada: false, alcanceBusca: 520, giro: 7, raioExplosao: 0, atravessa: false, escala: 1, danoExplosao: null, pausa: 6 };
class Flecha extends Base {
  constructor(L, g, cfg, extra = {}) {
    super(L, { ...g, flecha: { ...cfg, ...extra } }, FLECHA, 'flecha');
    const c = this.c, o = this.olhar;
    this.x = L.x + o * c.saidaX; this.y = L.y; this.z = c.altura; this.x0 = this.x; this.y0 = this.y; this.z0 = c.altura;
    this.vx = o * c.velocidade; this.vy = 0; this.vz = 0; this.percorrido = 0;
    if (c.arco) {   // rodada 6: sobe em diagonal e cai no inimigo à frente
      const a = (L.alvosCache || []).filter((x) => inimigoVivo(L, x) && (x.x - this.x) * o > 10 && (x.x - this.x) * o <= c.alcance && Math.abs(x.y - L.y) <= 60)
        .sort((p, q) => Math.abs(p.x - this.x) - Math.abs(q.x - this.x))[0];
      const d = Math.max(60, (a ? (a.x - this.x) * o : 220) + (c.desvio ?? 0)), vh = c.velocidade * 0.3, T = d / vh;
      this.grav = 1200; this.vx = o * vh; this.vy = a ? (a.y - L.y) / T : 0; this.vz = (40 - this.z + 0.5 * this.grav * T * T) / T;
    }
    this.acertados = new Set(); this.rastro = [];
    this.tag = extra.tag || 'flecha';
    tocarFx(this.scene, 'fx:impacto', this.x, L.y - c.altura, { depth: PROF.EFEITOS, escala: 0.6 });
    tremer(this.scene, 90, 0.005);
    // folha fx:kido_flecha (96×24, ponta à direita): gira com o voo; o rastro em espiral continua por baixo
    const fol = c.sprite && temFx(this.scene, c.sprite) ? c.sprite : 'fx:kido_flecha';
    this.spr = temFx(this.scene, fol) ? tocarFx(this.scene, fol, this.x, this.y - this.z, { laco: true, som: false, depth: PROF.EFEITOS }) : null;
    if (this.spr) { this.sprs.push(this.spr); this.spr.setScale(c.escala); }
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono;
    this.q += dt * QPS;
    if (c.guiada) this.guiar(dt);
    if (this.grav) this.vz -= this.grav * dt;
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt;
    if (this.grav && this.z <= 0) { tocarFx(this.scene, 'fx:poeira', this.x, this.y, { ancora: 'base', escala: 0.6, depth: PROF.LUTADORES + this.y }); return this.destruir(); }
    this.percorrido += Math.hypot(this.vx, this.vy) * dt;
    this.rastro.push([this.x, this.y - this.z]); if (this.rastro.length > 14) this.rastro.shift();
    for (const a of L.alvosCache || []) {
      if (this.acertados.has(a) || !inimigoVivo(L, a)) continue;
      if (Math.abs(a.x - this.x) > 16 * c.escala || Math.abs(a.y - this.y) > c.faixa) continue;
      if (this.grav && (this.vz > 0 || this.z > 100)) continue;   // em arco: só acerta descendo, na altura do corpo
      this.acertados.add(a);
      if (c.raioExplosao && !c.atravessa) return this.explodir();
      golpear(L, a, this.golpe(this.tag + ':' + this.acertados.size, { dano: c.dano, derruba: c.derruba, lanca: c.lanca, empurrao: c.empurrao, quebraDefesa: c.quebraDefesa, pausa: c.pausa, fxAcerto: IMPACTO(this.scene), atordoamento: c.derruba ? 0 : (c.atordoamento ?? 22) }));
    }
    if (this.percorrido >= c.alcance) { if (c.raioExplosao) return this.explodir(); return this.destruir(); }
    this.desenhar();
  }
  guiar(dt) {
    const c = this.c, L = this.dono;
    if (!this.alvoG || !inimigoVivo(L, this.alvoG)) {
      this.alvoG = (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && Math.hypot(a.x - this.x, a.y - this.y) <= c.alcanceBusca)
        .sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0] || null;
    }
    const a = this.alvoG;
    if (!a) return;
    const v = c.velocidade, ang = Math.atan2(a.y - this.y, a.x - this.x), atual = Math.atan2(this.vy, this.vx);
    let d = ang - atual; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    const novo = atual + Math.max(-c.giro * dt, Math.min(c.giro * dt, d));
    this.vx = Math.cos(novo) * v; this.vy = Math.sin(novo) * v;
    this.vz = (40 - this.z) * 4;   // desce até a altura do peito do alvo
  }
  explodir() {
    const c = this.c, L = this.dono, s = this.scene;
    for (const a of alvosNaArea(L, this.x, this.y, c.raioExplosao, c.faixa + 20)) {
      golpear(L, a, this.golpe(this.tag + ':explode', { dano: c.danoExplosao ?? c.dano, derruba: true, lanca: c.lanca, empurrao: c.empurrao, quebraDefesa: true, pausa: 14 }));
    }
    tremer(s, 420, 0.02);
    if (temFx(s, 'fx:kido_explosao_ouro')) tocarFx(s, 'fx:kido_explosao_ouro', this.x, this.y - this.z, { depth: PROF.EFEITOS, escala: Math.max(1, c.raioExplosao / 50) });
    else tocarFx(s, 'fx:explosao', this.x, this.y - this.z, { depth: PROF.EFEITOS, escala: 1.3, cor: { tint: OURO } });
    tocarFx(s, 'fx:onda_choque', this.x, this.y - this.z, { depth: PROF.EFEITOS, escala: 1.3 });
    this.destruir();
  }
  desenhar() {
    const c = this.c, g = this.gr.clear().setDepth(PROF.LUTADORES + this.y + 3);
    const sx = this.x, sy = this.y - this.z, ang = Math.atan2(this.vy * 0.5 - (this.grav ? this.vz : 0), this.vx), cs = Math.cos(ang), sn = Math.sin(ang);
    // rastro em espiral (duas fitas que giram em volta do caminho)
    for (let i = 0; i < this.rastro.length; i++) {
      const [rx, ry] = this.rastro[i], t = i / this.rastro.length, w = Math.sin(this.q * 0.9 + i * 0.9) * 6 * t;
      g.fillStyle(OURO, 0.25 + 0.6 * t).fillCircle(rx - sn * w, ry + cs * w, 1.5 + t * 1.5);
      g.fillStyle(OURO_CLARO, 0.2 + 0.5 * t).fillCircle(rx + sn * w, ry - cs * w, 1 + t);
    }
    if (c.guiada && this.donoVivo()) {   // fio de chakra que guia a flecha, preso ao arco
      const L = this.dono;
      g.lineStyle(1, OURO_CLARO, 0.55).lineBetween(L.x + L.olhar * 40, L.y - L.z - 75, sx, sy);
    }
    if (this.spr) {   // a folha: centro da folha 40 px atrás da ponta
      this.spr.setPosition(sx - cs * 30 * c.escala, sy - sn * 30 * c.escala).setRotation(ang).setFlipX(false).setDepth(PROF.LUTADORES + this.y + 3);
      return;
    }
    // haste, penas e ponta
    const p = (d, e) => [sx + cs * d - sn * e, sy + sn * d + cs * e];
    g.lineStyle(2.5, OURO_ESCURO, 1).lineBetween(...p(-26, 0), ...p(6, 0));
    g.lineStyle(1.5, OURO_CLARO, 1).lineBetween(...p(-24, -0.5), ...p(4, -0.5));
    g.fillStyle(OURO, 1).fillTriangle(...p(14, 0), ...p(3, -5), ...p(3, 5));
    g.fillStyle(OURO_CLARO, 1).fillTriangle(...p(12, 0), ...p(5, -2), ...p(5, 1));
    g.fillStyle(OURO, 0.9).fillTriangle(...p(-26, 0), ...p(-32, -5), ...p(-22, 0)).fillTriangle(...p(-26, 0), ...p(-32, 5), ...p(-22, 0));
    g.fillStyle(0xffffff, 0.35).fillCircle(sx, sy, 6 + Math.sin(this.q) * 1.5);
  }
}

// ---------- rodada 6: várias flechas no mesmo golpe (c3 do Selo 2: tiques 15 e 45) ----------
class Tiros extends Base {
  constructor(L, g) { super(L, g, {}, 'flecha'); this.ini = L.golpe?.inicio ?? 0; this.feitos = 0; }
  atualizar() {
    if (!this.vivo) return;
    const L = this.dono, t = this.g.flecha.tiros;
    if (!this.donoVivo() || !this.noGolpe()) return this.destruir();
    while (this.feitos < t.length && L.quadros >= this.ini + t[this.feitos]) {
      const i = this.feitos++;
      L.projeteis.push(new Flecha(L, this.g, this.g.flecha, { tag: 'tiro' + i }));
    }
    if (this.feitos >= t.length) this.destruir();
  }
}

// ---------- Secreto 2: Flecha Guiada (três flechas, a última guiada e explosiva) ----------
const SALVA = { tiros: [2, 26, 50], dano: 40, danoFinal: 110, lancaFinal: 300, raioExplosao: 56, velocidade: 760, alcance: 620 };
class Salva extends Base {
  constructor(L, g) { super(L, g, SALVA, 'flechaGuiada'); this.feitos = 0; }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono;
    this.q += dt * QPS;
    if (!this.donoVivo()) return this.destruir();
    while (this.feitos < c.tiros.length && this.q >= c.tiros[this.feitos]) {
      const i = this.feitos++, ultimo = i === c.tiros.length - 1;
      L.projeteis.push(new Flecha(L, this.g, { velocidade: c.velocidade, alcance: ultimo ? 900 : c.alcance }, ultimo
        ? { tag: 'guiada', guiada: true, dano: c.danoFinal, lanca: c.lancaFinal, raioExplosao: c.raioExplosao, quebraDefesa: true, empurrao: 50 }
        : { tag: 'reta' + i, dano: c.dano, derruba: false, lanca: 0, empurrao: 10 }));
    }
    if (this.feitos >= c.tiros.length) this.destruir();
  }
}

// ---------- Secreto 2 (rodada 2): flecha carregada por 2 s que varre o mapa ----------
const FC = { carga: 120, dano: 150, faixa: 90, alcance: 900, raioExplosao: 190, danoExplosao: 90, lanca: 340, escala: 2.2, velocidade: 900, altura: 75, saidaX: 50 };
class FlechaCarregada extends Base {
  constructor(L, g) {
    super(L, g, FC, 'flechaCarregada');
    this.particulas = Array.from({ length: 22 }, () => ({ a: Math.random() * Math.PI * 2, r: 60 + Math.random() * 90, v: 0.6 + Math.random() * 0.8 }));
  }
  ponta() { const L = this.dono, c = this.c; return [L.x + L.olhar * (c.saidaX - 8), L.y - L.z - c.altura]; }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, s = this.scene, q0 = this.q;
    this.q += dt * QPS;
    if (!this.donoVivo() || !this.noGolpe()) return this.destruir();
    const ini = L.golpe?.inicio ?? 0, k = c.solta ? Math.min(1, Math.max(0, (L.quadros - ini) / (c.solta - ini))) : Math.min(1, this.q / c.carga), [px, py] = this.ponta();
    const carregando = c.solta ? L.quadros < c.solta : this.q < c.carga;
    if (carregando && !this.fxCarga && temFx(s, 'fx:kido_carga')) { this.fxCarga = tocarFx(s, 'fx:kido_carga', px, py, { laco: true, depth: PROF.EFEITOS, flipX: L.olhar < 0 }); if (this.fxCarga) this.sprs.push(this.fxCarga); }
    this.fxCarga?.setPosition(px, py).setScale(0.6 + 0.8 * k);
    if (Math.floor(q0 / 20) !== Math.floor(this.q / 20)) tremer(s, 120, 0.003 + 0.01 * k);
    if (carregando) {
      const g = this.gr.clear().setDepth(PROF.EFEITOS);
      for (const p of this.particulas) {   // ouro se juntando na ponta da flecha
        p.r -= p.v * 3 * dt * QPS; if (p.r < 6) { p.r = 70 + Math.random() * 80; p.a = Math.random() * Math.PI * 2; }
        g.fillStyle(OURO_CLARO, 0.85).fillCircle(px + Math.cos(p.a) * p.r, py + Math.sin(p.a) * p.r * 0.6, 1.5 + k);
      }
      g.fillStyle(OURO, 0.35 + 0.3 * k).fillCircle(px, py, 6 + 16 * k + Math.sin(this.q * 0.5) * 2);
      g.fillStyle(0xffffff, 0.6 + 0.3 * k).fillCircle(px, py, 3 + 7 * k);
      g.lineStyle(2, OURO_CLARO, 0.5 * k).strokeCircle(px, py, 22 + 30 * (1 - (this.q % 20) / 20));
      return;
    }
    // solta: flecha gigante que atravessa a tela inteira e explode no fim
    tremer(s, c.solta ? 800 : 500, c.solta ? 0.03 : 0.02);
    tocarFx(s, 'fx:onda_choque', px, py, { depth: PROF.EFEITOS, escala: c.solta ? 2.4 : 1.6 });
    if (temFx(s, 'fx:kido_disparo')) tocarFx(s, 'fx:kido_disparo', px, py, { depth: PROF.EFEITOS, flipX: L.olhar < 0 });
    L.projeteis.push(new Flecha(L, this.g, { velocidade: c.velocidade, alcance: c.alcance, altura: c.altura, saidaX: c.saidaX }, {
      tag: 'carregada', atravessa: true, escala: c.escala, faixa: c.faixa, dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 50,
      quebraDefesa: true, pausa: 12, raioExplosao: c.raioExplosao, danoExplosao: c.danoExplosao, sprite: 'fx:kido_flecha_gigante' }));
    // a flecha não é Base do secreto (veio por `new Flecha` com this.g), mas herda o véu
    const f = L.projeteis[L.projeteis.length - 1]; if (f) f.mantemEscuro = this.mantemEscuro;
    L.quadros = Math.max(L.quadros, L.golpe.inicio + L.golpe.ativo);   // vai para a recuperação
    this.destruir();
  }
}
