// FRENTE 4 — Sakon e Ukon (Quarteto do Som), 2026-12-15. Desenho PROVISÓRIO em código até chegarem as folhas do ChatGPT
// (portão Rashōmon, fusão do Ukon). O Ukon separado (U2) usa `clones: { modo: "lutar", anims, animDoGolpe }` (Clones.js).
//
// `rashomon: { distancia 74, largura 66, altura 124, sobe 12, dano 90, faixa 26, lanca 260, duracao 240, desce 14 }` (secreto):
//   o portão de ferro com cara de demônio sobe do chão à frente do Sakon. Quem está em cima é esmagado e lançado; enquanto ele fica de pé
//   os projéteis inimigos que chegam nele somem e ninguém atravessa (o inimigo é empurrado para o lado de onde veio). Depois afunda.
//
// `parasita: { alcance 280, faixa 34, voo 14, cada 6, danoTick 7, soco 40, danoFinal 130, lancaFinal 260, lento 3 }` (secreto 2):
//   o Ukon salta do corpo do Sakon, entra no inimigo mais perto à frente (o alvo fica lento e leva dano contínuo) e, no quadro `soco`,
//   o soco do Sakon acerta o Ukon dentro do alvo: dano alto, derruba e lança. Sem alvo, o Ukon volta.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer, fxSegurado, temFx } from './efeitos.js';
import { Base, golpear, inimigoVivo } from './TecnicasSupremos.js';

//
// Rodada 2 (2026-12-15, pedidos do usuário):
// - `ukonAgarra: { alcance 150, faixa 30, preso 50, atras 22, danoFinal 30, lancaFinal 200 }` (FJ, Ukon agarra por trás): o Ukon sai do
//   Sakon numa fumaça, surge às costas do inimigo mais perto à frente e o segura (`amarrado`); os socos do Sakon vêm da caixa do golpe;
//   no fim o Ukon arremessa o alvo (derruba). Sem alvo, o Ukon aparece à frente e volta.
// - `ukonFunde` (CJ, Ukon funde no alvo): o mesmo `parasita`, curto e sem o soco do Sakon (`semSoco: true`): o Ukon entra no alvo, machuca
//   por dentro e sai rasgando (`danoFinal`).
// - `dupla: { dx -40, dy 16, passo -14, dano 0.6, prefixo "ukon_" }` na FORMA (Selo 2 do Sakon): ao se transformar o Ukon se separa e luta junto:
//   fica ao lado (atrás e mais perto da câmera; no golpe avança até `passo`) copiando o quadro do corpo dele (ou a tira `ukon_<anim>`, se existir) e cada golpe de caixa do Sakon sai em dupla
//   (a caixa repete na posição do Ukon com `dano` × o dano). Some na fumaça quando a forma acaba. O Parasita usa este Ukon.
// - Parasita grandioso (`rajada`): o Sakon surge na frente do alvo com o Ukon dentro e solta uma rajada de Tarenken antes do soco final,
//   que explode em área (`raioFinal`).

export const temTecnicaSakon = (g) => !!(g.rashomon || g.parasita || g.ukonAgarra || g.ukonFunde);

export function tecnicaSakon(L, g) {
  if (g.rashomon?.portoes > 1) rashomonVarios(L, g);
  else if (g.rashomon) L.projeteis.push(new Rashomon(L, g));
  if (g.parasita) L.projeteis.push(new Parasita(L, g));
  if (g.ukonFunde) L.projeteis.push(new Parasita(L, { ...g, parasita: { ...g.ukonFunde, semSoco: true } }));
  if (g.ukonAgarra) L.projeteis.push(new UkonAgarra(L, g));
}

/** Forma com `dupla` (Lutador.transformar chama): cria o Ukon que luta junto enquanto a forma durar. */
export function iniciarDupla(L, t) {
  if (!t?.dupla || L.projeteis.some((p) => p.vivo && p.ukonDupla)) return;
  L.projeteis.push(new UkonDupla(L, t));
}

// sprite do Ukon: copia a textura do corpo do Sakon (mesmo rosto: são gêmeos)
function spriteUkon(L, s, x, y) {
  if (!L.corpo?.texture) return null;
  const spr = s.add.sprite(x, y, L.corpo.texture.key, L.corpo.frame?.name).setOrigin(L.corpo.originX, L.corpo.originY).setScale(L.corpo.scaleX, L.corpo.scaleY);
  return spr;
}

const FERRO = 0x5d6470, FERRO_ESC = 0x343840, FERRO_CLARO = 0x8e96a3, OLHO = 0xff3a2a, DENTE = 0xe9e2cf, VERMELHO = 0xb0202a;

// ---------- Secreto: Kuchiyose — Rashōmon ----------
const RASHO = { distancia: 74, largura: 66, altura: 124, sobe: 12, dano: 90, faixa: 26, lanca: 260, duracao: 240, desce: 14, alturaFolha: 0,
  duplo: false, espera: 0, queda: 12, deitado: 18, raioQueda: 260 };
// Rodada 6 (2026-12-16): `alturaFolha` = altura em px do portão desenhado (a folha fx:sakon_rashomon é escalada para ela; "ficou minúsculo").
// `duplo` (secreto do Selo 2, Rashōmon Duplo): o portão espera `espera` tiques (palmas no chão), sobe em `sobe`, fica de pé `duracao`,
// TOMBA para a frente em `queda` tiques e esmaga quem estiver na faixa que ele cobre (`raioQueda` px à frente da base); some depois de `deitado`.
// O relógio anda no ritmo do golpe (velAtaque do Selo 2).

// `portoes: 3` (Rashōmon Triplo, 2026-12-16, "precisam ser 3 portões"): o mesmo portão 3 vezes, em y−faixa, y, y+faixa (dentro do chão),
// deslocados `dxPortoes` em x. O de trás sobe primeiro e cada um seguinte `escalona` tiques depois; caem em cascata no mesmo intervalo e
// somem juntos (o `deitado` de cada um é aumentado para acabarem no mesmo tique). Cada alvo leva o esmagamento uma vez só (conjunto comum).
function rashomonVarios(L, g) {
  const c = g.rashomon, n = c.portoes, ch = L.scene.chao, passo = c.escalona ?? 6, dxs = c.dxPortoes || [-8, 0, 8];
  const y0 = ch ? Phaser.Math.Clamp(L.y, ch.yMin, ch.yMax) : L.y, atingidos = new Set();
  for (let i = 0; i < n; i++) {
    const dy = (i - (n - 1) / 2) * c.faixa, y = ch ? Phaser.Math.Clamp(y0 + dy, ch.yMin, ch.yMax) : y0 + dy;
    const gi = { ...g, rashomon: { ...c, espera: (c.espera || 0) + i * passo, deitado: c.deitado + (n - 1 - i) * passo,
      ...(c.semQueda ? { duracao: c.duracao + (n - 1 - i) * passo } : {}), distancia: c.distancia + (dxs[i] ?? 0) } };
    L.projeteis.push(new Rashomon(L, gi, { y, atingidos, ultimo: i === n - 1, primeiro: i === 0 }));
  }
}

class Rashomon extends Base {
  constructor(L, g, op = {}) {
    super(L, g, RASHO, 'rashomon');
    const ch = this.scene.chao, c = this.c;
    this.op = op; this.atingidos = op.atingidos || new Set();
    this.x = L.x + this.olhar * c.distancia;
    this.y = op.y ?? (ch ? Phaser.Math.Clamp(L.y, ch.yMin, ch.yMax) : L.y);
    this.vel = c.duplo ? (L.velAtq?.() ?? 1) : 1;
    this.barreira = true;   // outras técnicas que apagam projéteis não o apagam
    this.esmagou = false; this.caiu = false; this.ang = 0; this.folhaFeita = false;
    tocarFx(this.scene, 'fx:rachadura', this.x, this.y + 2, { ancora: 'base', escala: c.duplo ? 2 : 1.2, depth: PROF.LUTADORES + this.y - 8 });
    if (op.primeiro !== false) tremer(this.scene, c.duplo ? 420 : 300, c.duplo ? 0.016 : 0.01);
    if (!c.espera) this.criarFolha();
  }
  // fim do tempo de pé (o portão normal afunda; o duplo tomba)
  get fimPe() { const c = this.c; return c.espera + c.sobe + c.duracao; }
  criarFolha() {
    this.folhaFeita = true;
    // folha fx:sakon_rashomon (2026-12-16, refeita no ChatGPT: 7 quadros 220×280; q0-2 sobe, q3-5 de pé, q6 racha), presa pela base no chão, escalada para `alturaFolha`
    if (!temFx(this.scene, 'fx:sakon_rashomon')) return;
    const c = this.c, alt = this.scene.textures.getFrame('fx:sakon_rashomon', 0)?.height || 150;
    const esc = c.alturaFolha ? c.alturaFolha / alt : 0.85, fps = c.duplo ? Math.max(4, Math.round(3 * QPS / Math.max(1, c.sobe))) : 15;
    // duplo (2026-12-16, "o portão caindo ficou feio"): gira pelo canto da FRENTE da base (x 168 de 220 no quadro), para deitar todo acima do chão
    const ox = c.duplo ? 168 / 220 : 0.5, px = this.x + this.olhar * (ox - 0.5) * 220 * esc;
    this.esc = esc; this.pivo = px;
    this.folha = fxSegurado(this.scene, 'fx:sakon_rashomon', px, this.y + 2, { ancora: 'base', escala: esc, segura: [3, 5], fps, origemX: ox,
      soltar: () => !this.vivo || (c.semQueda ? false : c.duplo ? this.q >= this.fimPe + c.queda + c.deitado : this.q >= c.sobe + c.duracao), fecha: false,
      depth: PROF.LUTADORES + this.y + 1, flipX: this.olhar < 0, ang: c.duplo ? () => this.ang : null });
  }
  // deitado: troca a folha que girou por um quadro fixo 5 (portão inteiro; o q6 girado parecia blocos soltos), no mesmo pivô e ângulo
  deitar() {
    const f = this.folha; if (!f?.active) return;
    const d = this.scene.add.sprite(f.x, f.y, 'fx:sakon_rashomon', 5).setOrigin(f.originX, f.originY).setScale(f.scaleX, f.scaleY)
      .setFlipX(f.flipX).setAngle(f.angle).setDepth(f.depth);
    f.destroy(); this.folha = d; this.sprs.push(d);
  }
  // fim: o portão deitado se desfaz em pó ao longo do comprimento (do pivô até pivô + o·altura)
  desfazer() {
    const c = this.c, s = this.scene, o = this.olhar, x0 = this.pivo ?? this.x, comp = c.alturaFolha || c.altura;
    for (let i = 0; i < 6; i++) tocarFx(s, 'fx:poeira', x0 + o * comp * (0.05 + i * 0.18), this.y + 2, { ancora: 'base', escala: 2.2, depth: PROF.LUTADORES + this.y + 2 });
  }
  // rodada 7: troca a folha de pé pela do tombo, com o pé do portão no mesmo lugar (x 147 de 280, base na linha 278) e a mesma altura
  trocarPorQueda() {
    const c = this.c, s = this.scene, o = this.olhar;
    const esc = (c.alturaFolha || c.altura) / 208;   // o portão em pé ocupa ~208 px dos 280 do quadro
    this.folha?.destroy?.();
    this.cai = tocarFx(s, 'fx:sakon_portao_cai', this.x - o * (147 - 140) * esc, this.y + 2 + 2 * esc, { ancora: 'base', escala: esc, flipX: o < 0, depth: PROF.LUTADORES + this.y + 1, som: false });
    if (this.cai) this.sprs.push(this.cai);
  }
  altura() {
    const c = this.c, q = this.q - c.espera;
    if (q < 0) return 0;
    if (q < c.sobe) return c.altura * (q / c.sobe);
    const fim = c.sobe + c.duracao;
    if (!c.duplo && q > fim) return c.altura * Math.max(0, 1 - (q - fim) / c.desce);
    return c.altura;
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, s = this.scene, o = this.olhar;
    const q0 = this.q; this.q += dt * QPS * this.vel;
    if (!this.donoVivo() && this.q < this.fimPe && !c.duplo) this.q = this.fimPe;
    if (!this.folhaFeita && this.q >= c.espera) this.criarFolha();
    const meia = c.largura / 2, ini = c.espera;
    if (q0 < ini && this.q >= ini && c.espera) { tremer(s, 500, 0.02); tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', escala: 2.6, depth: PROF.LUTADORES + this.y + 2 }); }
    // esmaga quem está em cima quando sobe (o normal; o duplo machuca na queda)
    // `semQueda` (Rashōmon Triplo, 2026-12-16, "não quero que os portões caiam"): cada portão esmaga e lança na SUBIDA, um alvo uma vez só
    if ((!c.duplo || c.semQueda) && !this.esmagou && this.q >= ini + c.sobe * 0.5) {
      this.esmagou = true;
      const fxA = c.semQueda ? (['sakon_acerto2', 'sakon_acerto'].find((k) => temFx(s, `fx:${k}`)) ?? 'impacto_forte') : 'impacto';
      for (const a of (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && !this.atingidos.has(a) && Math.abs(a.x - this.x) <= meia + 12 && Math.abs(a.y - this.y) <= c.faixa)) {
        this.atingidos.add(a);
        golpear(L, a, this.golpe('esmaga', { dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 50, quebraDefesa: true, pausa: c.semQueda ? 14 : 10, fxAcerto: fxA }), this.origem(L.x, L.y));
      }
      if (c.semQueda) { const forte = this.op.ultimo !== false; tremer(s, forte ? 800 : 420, forte ? 0.032 : 0.02); }
    }
    if (q0 < ini + c.sobe && this.q >= ini + c.sobe) {
      tremer(s, 260, 0.016);
      tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', escala: 2.2, depth: PROF.LUTADORES + this.y + 2 });
    }
    // de pé: barra projéteis e quem tenta atravessar
    const dePe = this.q >= ini + c.sobe && this.q <= this.fimPe;
    if (dePe) {
      for (const a of [...(s.inimigos || []), ...(s.jogadores || [])]) {
        if (!a || a.equipe === L.equipe) continue;
        for (const p of a.projeteis || []) {
          if (p.vivo && p.p && !p.entidade && !p.barreira && !p.invocacaoSapo && Math.abs(p.x - this.x) <= meia && Math.abs(p.y - this.y) <= c.faixa + 8) {
            tocarFx(s, 'fx:impacto', p.x, p.y - (p.z ?? 40), { depth: PROF.EFEITOS, escala: 0.6 });
            p.destruir();
          }
        }
      }
      for (const a of (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && Math.abs(a.y - this.y) <= c.faixa && Math.abs(a.x - this.x) < meia + 10 && (a.z ?? 0) < c.altura)) {
        const lado = Math.sign(a.x - this.x) || -o;
        a.x = this.x + lado * (meia + 10);
      }
    }
    if (c.semQueda) {
      // afunda no chão (como o normal), todos juntos: o portão desce e a parte de baixo some sob a linha do chão
      if (this.q >= this.fimPe) {
        if (!this.afundou) { this.afundou = true; tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', escala: 2.4, depth: PROF.LUTADORES + this.y + 2 }); tremer(s, 300, 0.012); }
        const k = Phaser.Math.Clamp((this.q - this.fimPe) / c.desce, 0, 1), f = this.folha;
        if (f?.active) { const H = f.frame.height, d = H * k; f.y = this.y + 2 + d * f.scaleY; f.setCrop(0, 0, f.frame.width, Math.max(0, H - d)); }
        if (k >= 1) { tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', escala: 1.8, depth: PROF.LUTADORES + this.y + 2 }); return this.destruir(); }
      }
    } else if (c.duplo) {
      // tomba para a frente (ângulo da base) e esmaga tudo na faixa que cobre
      const k = Phaser.Math.Clamp((this.q - this.fimPe) / c.queda, 0, 1);
      // rodada 7: com a folha fx:sakon_portao_cai o tombo é desenhado (q0 em pé, q1-3 tomba, q4 bate, q5-7 entulho); sem ela, gira por código
      if (this.q >= this.fimPe && !this.cai && temFx(s, 'fx:sakon_portao_cai')) this.trocarPorQueda();
      this.ang = this.cai ? 0 : o * 90 * k * k;
      const bateu = this.cai ? (this.cai.active ? Number(this.cai.frame?.name) >= 4 : true) : k >= 1;
      if (!this.caiu && bateu) {
        this.caiu = true;
        this.deitar();
        const xa = Math.min(this.x, this.x + o * c.raioQueda), xb = Math.max(this.x, this.x + o * c.raioQueda);
        for (const a of (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && !this.atingidos.has(a) && a.x >= xa - 10 && a.x <= xb + 10 && Math.abs(a.y - this.y) <= c.faixa)) {
          this.atingidos.add(a);
          golpear(L, a, this.golpe('tomba', { dano: c.dano, derruba: true, lanca: c.lanca, empurrao: 60, quebraDefesa: true, pausa: 14, tremor: 0.02,
            fxAcerto: ['sakon_acerto2', 'sakon_acerto'].find((k) => temFx(s, `fx:${k}`)) ?? 'impacto_forte' }), this.origem(L.x, L.y));
        }
        const forte = this.op.ultimo !== false; tremer(s, forte ? 800 : 380, forte ? 0.032 : 0.018);
        for (let i = 0; i < 5; i++) tocarFx(s, 'fx:poeira', this.x + o * c.raioQueda * (0.15 + i * 0.2), this.y + 2, { ancora: 'base', escala: 2.4, depth: PROF.LUTADORES + this.y + 2 });
        tocarFx(s, 'fx:onda_choque', this.x + o * c.raioQueda * 0.7, this.y, { escala: 2.2, depth: PROF.EFEITOS });
      }
      if (this.cai ? !this.cai.active && this.caiu : this.q >= this.fimPe + c.queda + c.deitado) {
        // some dentro da poeira: a fileira sobe por cima do portão inteiro e ele apaga em 10 tiques
        if (!this.desfeito) { this.desfeito = this.q; this.desfazer(); }
        const kf = (this.q - this.desfeito) / 10;
        if (this.folha?.active) this.folha.setAlpha(Math.max(0, 1 - kf));
        if (this.cai || kf >= 1) return this.destruir();
      }
    } else if (this.q >= this.fimPe + c.desce) {
      tocarFx(s, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', escala: 1.6, depth: PROF.LUTADORES + this.y + 2 });
      return this.destruir();
    }
    this.desenhar();
  }
  desenhar() {
    const c = this.c, h = this.altura(), g = this.gr.clear().setDepth(PROF.LUTADORES + this.y + 1);
    if (h < 2 || this.folha?.active || this.cai) return;
    if (this.ang) {   // tombando (Rashōmon Duplo, sem a folha): a laje de ferro girada na base
      const r = this.ang * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r), bx = this.x, by = this.y, w2 = c.largura / 2;
      const pt = (px, py) => ({ x: bx + px * cs - py * sn, y: by + px * sn + py * cs });
      g.fillStyle(FERRO_ESC, 1).fillPoints([pt(-w2, 0), pt(w2, 0), pt(w2, -h), pt(-w2, -h)], true);
      g.fillStyle(FERRO, 1).fillPoints([pt(-w2 + 4, -4), pt(w2 - 4, -4), pt(w2 - 4, -h + 4), pt(-w2 + 4, -h + 4)], true);
      const f = pt(0, -h * 0.64); g.fillStyle(OLHO, 1).fillCircle(f.x, f.y, 5);
      return;
    }
    const x = Math.round(this.x), y = Math.round(this.y), w = c.largura, x0 = x - w / 2, top = y - h, H = c.altura;
    // corpo do portão (a parte de baixo ainda dentro do chão: só aparece o que subiu)
    g.fillStyle(FERRO_ESC, 1).fillRect(x0 - 4, top, w + 8, h);
    g.fillStyle(FERRO, 1).fillRect(x0, top + 4, w, h - 4);
    g.fillStyle(FERRO_CLARO, 1).fillRect(x0, top + 4, 3, h - 4);
    // telhado curvo de templo e chifres
    g.fillStyle(FERRO_ESC, 1).fillTriangle(x0 - 10, top + 6, x + w / 2 + 10, top + 6, x, top - 10);
    g.fillStyle(VERMELHO, 1).fillTriangle(x0 - 8, top + 4, x0 + 4, top + 4, x0 - 12, top - 8).fillTriangle(x + w / 2 + 8, top + 4, x + w / 2 - 4, top + 4, x + w / 2 + 12, top - 8);
    // rebites e faixas
    g.fillStyle(FERRO_ESC, 1);
    for (let yy = top + 18; yy < y - 4; yy += 22) g.fillRect(x0, yy, w, 2);
    g.fillStyle(FERRO_CLARO, 1);
    for (let yy = top + 12; yy < y - 4; yy += 22) for (const xx of [x0 + 5, x - 1, x + w / 2 - 7]) g.fillRect(xx, yy, 2, 2);
    // cara de demônio (fica no alto do portão; some sob o chão enquanto ele sobe)
    const fy = top + H * 0.36;
    if (fy < y - 8) {
      g.fillStyle(FERRO_ESC, 1).fillEllipse(x, fy, w * 0.7, 36);
      g.fillStyle(OLHO, 1).fillTriangle(x - 16, fy - 8, x - 4, fy - 4, x - 14, fy - 1).fillTriangle(x + 16, fy - 8, x + 4, fy - 4, x + 14, fy - 1);
      g.fillStyle(0x1a0c0c, 1).fillRect(x - 13, fy + 4, 26, 9);
      g.fillStyle(DENTE, 1);
      for (let i = 0; i < 5; i++) g.fillTriangle(x - 13 + i * 5.2, fy + 4, x - 8 + i * 5.2, fy + 4, x - 10.5 + i * 5.2, fy + 9);
      g.fillStyle(FERRO_CLARO, 1).fillRect(x - 2, fy - 10, 4, 9);
    }
    // fenda das duas folhas
    g.fillStyle(0x15171b, 1).fillRect(x - 1, Math.max(top + 4, fy + 18), 2, y - Math.max(top + 4, fy + 18));
    // terra levantada na base
    g.fillStyle(0x6b4c2e, 0.9).fillEllipse(x, y, w + 26, 10);
  }
}

// ---------- Secreto 2: Parasita (Ukon dentro do alvo) ----------
const PARASITA = { alcance: 280, faixa: 34, voo: 14, cada: 6, danoTick: 7, soco: 40, danoFinal: 130, lancaFinal: 260, lento: 3, semSoco: false, derrubaFinal: true,
  rajada: 0, cadaRajada: 4, danoRajada: 12, raioFinal: 0, prende: false };

class Parasita extends Base {
  constructor(L, g) {
    super(L, g, PARASITA, 'parasita');
    const c = this.c, o = this.olhar, s = this.scene;
    this.alvo = (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && (a.x - L.x) * o > 0 && (a.x - L.x) * o <= c.alcance && Math.abs(a.y - L.y) <= c.faixa)
      .sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0] || null;
    this.x0 = L.x + o * 10; this.y0 = L.y; this.z0 = 70;
    this.dentro = false; this.feito = false; this.ticks = 0; this.rajadas = 0;
    // Selo 2 em dupla: o Ukon que já luta ao lado é quem salta (some enquanto está dentro do alvo)
    this.dupla = L.projeteis.find((p) => p.vivo && p.ukonDupla);
    if (this.dupla) { this.x0 = this.dupla.x; this.y0 = this.dupla.y; this.z0 = 30; this.dupla.escondido = true; }
    if (this.alvo && c.prende) this.alvo.status?.aplicar('amarrado', { duracao: (c.voo + c.soco + c.rajada * c.cadaRajada + 20) / QPS }, 'parasita');
    const chave = L.ak?.(L.forma ? 'selo2_aereo' : 'pulo');
    if (chave && s.anims.exists(chave)) {
      this.spr = s.add.sprite(this.x0, this.y0, s.anims.get(chave).frames[0].textureKey).setOrigin(0.5, 0.975).setTint(0xffc8c8).setFlipX(o < 0);
      this.spr.play(chave); this.sprs.push(this.spr);
    }
    tocarFx(s, 'fx:fumaca_grande', this.x0, this.y0 - 60, { depth: PROF.EFEITOS, escala: 0.5 });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, s = this.scene, a = this.alvo;
    const q0 = this.q; this.q += dt * QPS;
    const vivo = a && inimigoVivo(L, a);
    if (!this.donoVivo() || (!vivo && !this.feito && this.q > c.voo)) { this.sair(); return this.destruir(); }
    // voo do Ukon até o alvo (ou para a frente, sem alvo)
    if (this.q < c.voo) {
      const k = this.q / c.voo, tx = vivo ? a.x : this.x0 + this.olhar * 140, ty = vivo ? a.y : this.y0;
      const x = this.x0 + (tx - this.x0) * k, y = this.y0 + (ty - this.y0) * k, z = this.z0 * (1 - k) + Math.sin(k * Math.PI) * 40;
      this.spr?.setPosition(Math.round(x), Math.round(y - z)).setDepth(PROF.LUTADORES + y + 2);
    } else if (!this.dentro && vivo) {
      this.dentro = true;
      this.spr?.setVisible(false);
      tocarFx(s, 'fx:fumaca_grande', a.x, a.y - 50, { depth: PROF.EFEITOS, escala: 0.4 });
      a.status?.aplicar?.('lentidao', { duracao: c.lento }, 'parasita');
    }
    // dentro: dano contínuo
    if (this.dentro && !this.feito && vivo) {
      while (this.q >= c.voo + (this.ticks + 1) * c.cada && c.voo + (this.ticks + 1) * c.cada < c.soco - c.rajada * c.cadaRajada) {
        this.ticks++;
        golpear(L, a, this.golpe('dentro' + this.ticks, { dano: c.danoTick, empurrao: 0, pausa: 1, atordoamento: 12 }), this.origem(a.x, a.y));
      }
    }
    // rajada de Tarenken: o Sakon surge na frente do alvo e soca o Ukon dentro dele
    const iniR = c.soco - c.rajada * c.cadaRajada;
    if (c.rajada && this.dentro && vivo && !this.feito && this.q >= iniR) {
      if (!this.surgiu) {
        this.surgiu = true;
        L.fumaca?.(L.x, L.y - 40);
        const lado = Math.sign(L.x - a.x) || -this.olhar;
        L.x = a.x + lado * 40; L.y = a.y; L.olhar = -lado; this.olhar = -lado;
        L.fumaca?.(L.x, L.y - 40);
      }
      while (this.rajadas < c.rajada && this.q >= iniR + this.rajadas * c.cadaRajada) {
        this.rajadas++;
        golpear(L, a, this.golpe('rajada' + this.rajadas, { tipoDano: 'fisico', dano: c.danoRajada, empurrao: 0, pausa: 2, atordoamento: 14 }), this.origem(L.x, L.y));
        if (temFx(s, 'fx:sakon_tarenken') && this.rajadas % 2) tocarFx(s, 'fx:sakon_tarenken', a.x - this.olhar * 6, a.y - 40 - (this.rajadas % 3) * 8, { depth: PROF.EFEITOS, flipX: this.olhar < 0, escala: 0.8 });
        tremer(s, 60, 0.004);
      }
    }
    // soco do Sakon acerta o Ukon dentro do alvo (ou, sem soco, o Ukon sai rasgando)
    if (!this.feito && q0 < c.soco && this.q >= c.soco) {
      this.feito = true;
      if (vivo && this.dentro) {
        a.status?.remover?.('amarrado');
        golpear(L, a, this.golpe('soco', { dano: c.danoFinal, derruba: c.derrubaFinal, lanca: c.derrubaFinal ? c.lancaFinal : 0, empurrao: c.semSoco ? 10 : 60, atordoamento: c.derrubaFinal ? 0 : 30, quebraDefesa: true, pausa: 12, fxAcerto: 'impacto' }), this.origem(L.x, L.y));
        if (!c.semSoco && temFx(s, 'fx:sakon_tarenken')) tocarFx(s, 'fx:sakon_tarenken', a.x, a.y - 46, { depth: PROF.EFEITOS, flipX: this.olhar < 0 });
        tocarFx(s, 'fx:explosao', a.x, a.y - 46, { depth: PROF.EFEITOS, escala: c.raioFinal ? Math.max(1, c.raioFinal / 60) : 0.7, cor: { tint: 0xd04050 } });
        if (c.raioFinal) {   // explosão em área (Parasita do Selo 2)
          tocarFx(s, 'fx:onda_choque', a.x, a.y - 40, { depth: PROF.EFEITOS, escala: c.raioFinal / 60 });
          for (const b of (L.alvosCache || []).filter((b) => b !== a && inimigoVivo(L, b) && Math.abs(b.x - a.x) <= c.raioFinal && Math.abs(b.y - a.y) <= c.raioFinal * 0.4)) {
            golpear(L, b, this.golpe('onda', { dano: Math.round(c.danoFinal * 0.5), derruba: true, lanca: 220, empurrao: 40, pausa: 8 }), this.origem(a.x, a.y));
          }
        }
        tremer(s, c.raioFinal ? 600 : 260, c.raioFinal ? 0.026 : 0.014);
      }
      this.sair();
    }
    if (this.feito && this.q >= c.soco + 18) return this.destruir();
    this.desenhar();
  }
  // o Ukon salta para fora do alvo e volta às costas do Sakon
  sair() {
    if (this.saiu) return; this.saiu = true;
    const a = this.alvo, x = a?.x ?? this.x0, y = a?.y ?? this.y0;
    tocarFx(this.scene, 'fx:fumaca_grande', x, y - 50, { depth: PROF.EFEITOS, escala: 0.45 });
    this.spr?.setVisible(false);
    if (this.alvo?.status?.get?.('amarrado')?.origem === 'parasita') this.alvo.status.remover('amarrado');
    if (this.dupla?.vivo) { this.dupla.escondido = false; this.dupla.x = x; this.dupla.y = y; }   // o Ukon volta a lutar de onde saiu
  }
  destruir() { if (this.dupla?.vivo && !this.saiu) this.dupla.escondido = false; super.destruir(); }
  desenhar() {
    const g = this.gr.clear(), a = this.alvo;
    if (!this.dentro || this.feito || !a || !inimigoVivo(this.dono, a)) return;
    // veias vermelhas do Ukon sob a pele do alvo (pulsando), e o rosto dele aparecendo no ombro
    const x = Math.round(a.x), y = Math.round(a.y - (a.z ?? 0)), p = 0.55 + 0.45 * Math.sin(this.q * 0.5);
    g.setDepth(PROF.LUTADORES + a.y + 3);
    g.lineStyle(1.5, VERMELHO, 0.75 * p);
    for (let i = 0; i < 6; i++) {
      const t = i * 1.05 + this.q * 0.04, r = 14 + (i % 3) * 4;
      g.lineBetween(x, y - 48, x + Math.cos(t) * r, y - 48 + Math.sin(t) * r * 1.6);
    }
    g.fillStyle(0xd9a08a, 0.9 * p).fillCircle(x - 8, y - 66, 5);
    g.fillStyle(0xe8e8f0, 0.9 * p).fillRect(x - 13, y - 72, 10, 3);
    g.fillStyle(VERMELHO, p).fillRect(x - 10, y - 67, 2, 1).fillRect(x - 7, y - 67, 2, 1);
  }
}

// ---------- FJ (rodada 2): Ukon agarra por trás ----------
const AG = { alcance: 150, faixa: 30, preso: 50, atras: 22, danoFinal: 30, lancaFinal: 200, surge: 6 };
class UkonAgarra extends Base {
  constructor(L, g) {
    super(L, g, AG, 'ukonAgarra');
    const c = this.c, o = this.olhar, s = this.scene;
    this.alvo = (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && (a.x - L.x) * o > -10 && (a.x - L.x) * o <= c.alcance && Math.abs(a.y - L.y) <= c.faixa)
      .sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0] || null;
    this.x = this.alvo ? this.alvo.x + o * c.atras : L.x + o * 70; this.y = this.alvo ? this.alvo.y + 1 : L.y;
    tocarFx(s, 'fx:fumaca_grande', L.x, L.y - 50, { depth: PROF.EFEITOS, escala: 0.4 });
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const c = this.c, L = this.dono, s = this.scene, a = this.alvo, q0 = this.q;
    this.q += dt * QPS;
    if (!this.donoVivo()) return this.fim(false);
    if (q0 < c.surge && this.q >= c.surge) {   // o Ukon surge às costas do alvo e o segura
      tocarFx(s, 'fx:fumaca_grande', this.x, this.y - 50, { depth: PROF.EFEITOS, escala: 0.45 });
      this.spr = spriteUkon(L, s, this.x, this.y);
      if (this.spr) { this.sprs.push(this.spr); this.spr.setFlipX(this.olhar > 0); }   // de frente para o Sakon
      if (a && inimigoVivo(L, a)) a.status?.aplicar('amarrado', { duracao: c.preso / QPS }, 'ukon_agarra');
    }
    if (this.spr) {
      if (a && inimigoVivo(L, a)) { this.x = a.x + this.olhar * c.atras; this.y = a.y + 1; }
      const k = L.ak?.('agarrar'), quadro = k && s.anims.exists(k) ? s.anims.get(k).frames[1]?.frame : null;
      if (quadro) this.spr.setTexture(quadro.texture.key, quadro.name);
      this.spr.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y + 0.5);
    }
    if (this.q >= c.surge + c.preso || (!this.noGolpe() && this.q > c.surge + 6)) return this.fim(true);
  }
  fim(arremessa) {
    const L = this.dono, a = this.alvo, c = this.c;
    if (a && inimigoVivo(L, a)) {
      if (a.status?.get?.('amarrado')?.origem === 'ukon_agarra') a.status.remover('amarrado');
      if (arremessa && this.spr) golpear(L, a, this.golpe('arremesso', { tipoDano: 'fisico', dano: c.danoFinal, derruba: true, lanca: c.lancaFinal, empurrao: 30, pausa: 8, fxAcerto: 'impacto' }), this.origem(this.x, this.y));
    }
    if (this.spr) tocarFx(this.scene, 'fx:fumaca_grande', this.x, this.y - 50, { depth: PROF.EFEITOS, escala: 0.4 });
    this.destruir();
  }
}

// ---------- Selo 2 (rodada 6, 2026-12-16): Sakon e Ukon separados lutando juntos ----------
// `dupla: { dx -56, dy 2, dyGolpe 12, passo -22, dano 0.6, atraso 7, surge 54 }` na forma. O Ukon (gêmeo idêntico) usa as MESMAS tiras selo2_*
// do Sakon (ou `ukon_<anim>`, se existir). Surge quando acaba a tira de entrada `animEntrada2` (selo2_separacao, que já o desenha saindo), a `dx` px atrás, no lugar do pintado.
// Cada golpe do Sakon com tira selo2_* é repetido pelo Ukon `atraso` tiques depois (golpe com `ukonAtraso` usa esse valor; o secreto usa 0),
// com a mesma caixa e o mesmo alcance (a caixa conta da posição do Sakon, + `alcanceExtra` porque o golpe dele já empurrou o alvo), `dano` × o dano, e os fxGolpe de tique.
// Fora de golpe ele copia parado/andar/correr/pulo/defesa/dano do Sakon. Quando a forma acaba (tira selo2_fim) ele volta andando e some em `saida`.
const DUPLA = { dx: -56, dy: 2, dyGolpe: 12, passo: -22, dano: 0.6, atraso: 7, surge: 54, alcanceExtra: 24, prefixo: 'ukon_', segue: 0.25, saida: 20,
  animSurge: 'selo2_separacao', semCopia: ['selo2_separacao', 'selo2_fim', 'selo2_secreto'] };
class UkonDupla extends Base {
  constructor(L, t) {
    super(L, { nome: 'Ukon', dupla: t.dupla }, DUPLA, 'dupla');
    this.ukonDupla = true; this.mantemEscuro = null; this.forma = t.id ?? L.forma?.id;
    this.x = L.x; this.y = L.y + this.c.dy; this.fila = []; this.atual = null; this.ultEv = null; this.surgiu = false; this.saindo = null;
    this.spr = spriteUkon(L, this.scene, this.x, this.y);
    if (this.spr) { this.sprs.push(this.spr); this.spr.setVisible(false); }
  }
  nomeDe(key) { return key?.split(':')[1] ?? null; }
  tocar(nome, ts = 1, reinicia = false) {
    const L = this.dono, s = this.scene; if (!nome) return;
    const ku = L.ak?.(this.c.prefixo + nome), k = ku && s.anims.exists(ku) ? ku : L.ak?.(nome);
    if (!k || !s.anims.exists(k)) return;
    if (reinicia || this.spr.anims.currentAnim?.key !== k || !this.spr.anims.isPlaying) this.spr.play(k);
    this.spr.anims.timeScale = ts;
  }
  surgir() {
    const L = this.dono, o = L.olhar || 1, ch = this.scene.chao;
    this.surgiu = true; this.x = L.x + o * this.c.dx;
    this.y = ch ? Phaser.Math.Clamp(L.y + this.c.dy, ch.yMin, ch.yMax) : L.y + this.c.dy;
    if (!this.viuEntrada) tocarFx(this.scene, 'fx:fumaca_grande', this.x, this.y - 50, { depth: PROF.EFEITOS, escala: 0.45 });
    this.tocar('selo2_parado');
    // o mesmo contorno vermelho do Selo 2 do Sakon
    const cor = L.forma?.cor; if (cor && this.spr.preFX && !this.brilho) this.brilho = this.spr.preFX.addGlow(Phaser.Display.Color.HexStringToColor(cor).color, 3, 0, false, 0.1, 10);
  }
  atualizar(dt) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c, s = this.scene;
    this.q += dt * QPS;
    if (!this.spr) return this.destruir();
    if (!this.donoVivo()) { tocarFx(s, 'fx:fumaca_grande', this.x, this.y - 50, { depth: PROF.EFEITOS, escala: 0.5 }); return this.destruir(); }
    // fim da forma: volta andando para o Sakon (tira selo2_fim) e some
    if (!L.forma || L.forma.id !== this.forma) {
      if (!this.surgiu) return this.destruir();
      if (this.saindo == null) { this.saindo = 0; this.atual = null; }
      this.saindo += dt * QPS;
      this.tocar('selo2_andar');
      this.x += (L.x - this.x) * Math.min(1, 0.12 * dt * QPS); this.y += (L.y - this.y) * Math.min(1, 0.12 * dt * QPS);
      this.spr.setPosition(Math.round(this.x), Math.round(this.y)).setFlipX(L.x < this.x).setAlpha(Math.max(0, 1 - this.saindo / c.saida)).setDepth(PROF.LUTADORES + this.y - 0.5);
      if (this.saindo >= c.saida) this.destruir();
      return;
    }
    if (!this.surgiu) {
      if (L.estado === 'transicao') { this.viuEntrada = true; this.spr.setVisible(false); return; }   // a tira selo2_separacao já desenha o Ukon saindo: ele surge no lugar dele quando ela acaba
      this.surgir();
    }
    this.spr.setVisible(!this.escondido && L.corpo?.visible !== false);
    if (this.escondido) return;
    // golpe novo do Sakon com tira do Selo 2: entra na fila do Ukon, atrasado
    const key = L.corpo?.anims?.currentAnim?.key, nome = this.nomeDe(key);
    if (L.estado === 'golpe' && L.golpe && L.golpe.evento !== this.ultEv) {
      this.ultEv = L.golpe.evento;
      if (nome?.startsWith('selo2_') && nome !== 'selo2_separacao' && nome !== 'selo2_fim') {
        const g = L.golpe, atraso = g.ukonAtraso ?? c.atraso;
        this.fila.push({ g, nome, t: this.q + atraso, ts: L.corpo.anims.timeScale ?? 1, vel: L.velAtq?.() ?? 1, ev: g.evento, hits: new Map(), fx: new Set(), lado: atraso === 0 });
      }
    }
    while (this.fila.length && this.q >= this.fila[0].t) { this.atual = this.fila.shift(); this.atual.ini = true; }
    const e = this.atual;
    const o = L.olhar || 1, ch = s.chao;
    if (e) {
      if (e.ini) { e.ini = false; this.tocar(e.nome, e.ts, true); }
      const gq = (this.q - e.t) * e.vel, g = e.g;
      this.golpear(e, gq, o);
      if (gq >= g.inicio + (g.ativo ?? 0) + (g.recuperacao ?? 0) || !this.spr.anims.isPlaying) this.atual = null;
    } else if (L.estado !== 'golpe') {
      // fora de golpe: a mesma pose de movimento do Sakon
      this.tocar(nome?.startsWith('selo2_') && !c.semCopia.includes(nome) ? nome : 'selo2_parado', L.corpo?.anims?.timeScale ?? 1);
    }
    const golpeando = !!this.atual && !this.atual.lado;
    const tx = L.x + o * (golpeando ? c.passo : c.dx), dy = golpeando ? c.dyGolpe : c.dy;
    const ty = ch ? Phaser.Math.Clamp(L.y + dy, ch.yMin, ch.yMax) : L.y + dy;
    this.x += (tx - this.x) * c.segue; this.y += (ty - this.y) * c.segue;
    this.spr.setPosition(Math.round(this.x), Math.round(this.y - (L.z ?? 0))).setFlipX(L.corpo.flipX).setScale(L.corpo.scaleX, L.corpo.scaleY).setAlpha(1)
      .setDepth(PROF.LUTADORES + this.y);
  }
  // o golpe do Ukon: a caixa do golpe do Sakon (com os acertos múltiplos) na posição dele, e os efeitos de tique (fxGolpe com `quadro`)
  golpear(e, gq, o) {
    const L = this.dono, c = this.c, g = e.g, kE = L.kEsc?.() ?? 1;
    for (const [i, f] of (g.fxGolpe || []).entries()) {
      if (f.quando || f.quadro == null || e.fx.has(i) || gq < f.quadro) continue;
      e.fx.add(i);
      const ch = f.chave && temFx(this.scene, f.chave) ? f.chave : f.reserva;
      if (ch) tocarFx(this.scene, ch, this.x + o * (f.x ?? 0) * kE, this.y - (f.chao ? 0 : (L.z ?? 0)) - (f.y ?? 0) * kE, { flipX: o < 0, escala: f.escala, fps: f.fps, depth: PROF.EFEITOS });
    }
    if (!g.caixa || !(g.dano > 0) || gq < g.inicio || gq >= g.inicio + (g.ativo ?? 1)) return;
    const n = g.acertos ?? 1, iv = g.intervaloAcerto ?? 999, k = Math.min(n - 1, Math.floor((gq - g.inicio) / iv)), ult = k === n - 1;
    const cx = g.caixa, base = e.lado ? this.x : L.x,   // mesmo alcance do Sakon: a caixa conta de onde ele golpeia
      x0 = base + o * (cx.x ?? 0), x1 = x0 + o * ((cx.largura ?? 40) + c.alcanceExtra);   // +alcanceExtra: o golpe do Sakon já empurrou o alvo
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    for (const a of L.alvosCache || []) {
      if (!inimigoVivo(L, a) || a.x < xa || a.x > xb || Math.abs(a.y - this.y) > (cx.profundidade ?? 22) + 6 || (a.z ?? 0) > (cx.alturaMax ?? 80)) continue;
      if ((e.hits.get(a) ?? 0) > k) continue;
      e.hits.set(a, k + 1);
      const parc = n > 1 && !ult;
      golpear(L, a, { nome: g.nome, tipoDano: g.tipoDano ?? 'fisico', dano: (parc ? (g.parcial?.dano ?? g.dano / n) : g.dano) * c.dano, empurrao: parc ? 3 : (g.empurrao ?? 5),
        derruba: !parc && !!g.derruba, lanca: parc ? 0 : (g.lanca ?? 0), atordoamento: parc ? (g.parcial?.atordoamento ?? 18) : g.atordoamento,
        pausa: 3, ganhoChakra: 0, naoCopiavel: true, fxAcerto: [g.fxAcerto, 'sakon_acerto'].find((k) => k && temFx(this.scene, `fx:${k}`)) ?? 'impacto', evento: `${e.ev}:ukon${k}` }, this.origem(this.x, this.y));
    }
  }
}
