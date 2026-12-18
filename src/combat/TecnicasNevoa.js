// Técnicas da Névoa (Frente 4, 2026-12-12; pedido da Frente 1, notas inimigos_fases1_para_frente4.md): Zabuza e Haku.
// - `nevoa` (campo de amplificação, Kirigakure) / `nevoaTela` (golpe, secreto): camada de névoa fixa na câmera cobrindo a tela, por cima
//   dos lutadores; o dono fica por cima dela (visível) e os outros semi-encobertos.
// - `silhuetas` (golpe, Assassinato Silencioso): cópias escuras do dono aparecem e somem em volta do alvo travado antes do corte.
// - `espelhos` (golpe, Makyō Hyōshō): cópias do dono surgem uma a uma nos espelhos em volta do alvo e golpeiam (o dono fica oculto).
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, infoFx, desvanecer } from './efeitos.js';

const cor = (h, p = '#000000') => (typeof h === 'number' ? h : Phaser.Display.Color.HexStringToColor(h || p).color);
const inimigoVivo = (L, a) => a && a !== L && a.status && a.vivo && !a.removido && a.equipe !== L.equipe;

// Inimigo vivo mais perto (distância com a profundidade pesando 2x), até `alcance` px.
export function inimigoMaisPerto(L, alcance = Infinity) {
  let melhor = null, dm = alcance;
  for (const a of L.alvosCache || []) {
    if (!inimigoVivo(L, a)) continue;
    const d = Math.hypot(a.x - L.x, (a.y - L.y) * 2);
    if (d < dm) { dm = d; melhor = a; }
  }
  return melhor;
}

// Alvo travado no começo do golpe (silhuetas/espelhos): o teleporte do mesmo golpe usa ele (TecnicasItachi.teleCorvos).
export function alvoTravado(L, g) {
  const t = L.travado;
  return t && t.evento === g.evento && inimigoVivo(L, t.a) ? t.a : null;
}
function travar(L, g, alcance) {
  if (L.travado?.evento === g.evento) return L.travado;
  L.travado = { evento: g.evento, a: inimigoMaisPerto(L, alcance), feitos: new Set() };
  return L.travado;
}

// ---------- Camada de névoa ----------
// `nevoa: { chave ('fx:nevoa_densa'), alpha (0.55), velocidade (10 px/s), acimaDono (true) }` numa amplificação, ou `nevoaTela` (mesmo formato) num golpe:
// um véu claro na tela toda (alpha × 0,45) e a folha (faixa em laço, emendável na horizontal, ex. 640×88) em duas faixas que se repetem na largura:
// 4 faixas empilhadas do chão para o alto (×2, ×1,6, ×1,3, ×1, cada uma mais devagar: paralaxe), deslizando; entra e sai num fade de ~0,4 s. A do golpe vale enquanto ele dura (secreto: alpha 0.85) e volta à da amplificação depois. Sem a folha: névoa provisória em código.
const NEVOA = { chave: 'fx:nevoa_densa', alpha: 0.55, velocidade: 10 };
export const PROF_NEVOA = PROF.EFEITOS - 20;

function texturaProvisoria(s) {
  const k = 'nevoa_provisoria';
  if (s.textures.exists(k)) return k;
  const g = s.make.graphics({ x: 0, y: 0, add: false }), W = 256, H = 128;
  g.fillStyle(0xd9e3ea, 0.35).fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {
    const x = (i * 53) % W, y = (i * 97) % H, r = 14 + (i * 7) % 24, a = 0.10 + ((i * 13) % 5) * 0.03;
    for (const dx of [-W, 0, W]) g.fillStyle(0xeef3f6, a).fillCircle(x + dx, y, r);   // repete nas bordas: emenda na horizontal
  }
  g.generateTexture(k, W, H);
  g.destroy();
  return k;
}

const FAIXAS = [{ k: 2, fundo: 360, vel: 1 }, { k: 1.6, fundo: 262, vel: 0.7, fx: 220 }, { k: 1.3, fundo: 178, vel: 0.45, fx: 410 }, { k: 1, fundo: 104, vel: 0.3, fx: 90 }];   // 4 faixas empilhadas (pedido da Frente 1)
function criarNevoa(L, c) {
  const s = L.scene, w = s.scale.width, h = s.scale.height;
  const real = s.textures.exists(c.chave), folha = real ? c.chave : texturaProvisoria(s);
  const fr = s.textures.get(folha).get(real ? 0 : undefined), fh = Math.max(1, fr.height);
  const veu = s.add.rectangle(0, 0, w, h, 0xdfe8ee, 1).setOrigin(0).setScrollFactor(0).setDepth(PROF_NEVOA - 1).setAlpha(0);
  const sprs = FAIXAS.map((f) => {
    const o = s.add.tileSprite(0, f.fundo * h / 360, w, fh * f.k, folha, real ? 0 : undefined).setOrigin(0, 1).setScrollFactor(0).setDepth(PROF_NEVOA).setAlpha(0);
    o.setTileScale(f.k, f.k); o.tilePositionX = f.fx ?? 0; o.vel = f.vel;
    return o;
  });
  const n = real ? Math.max(1, s.textures.get(folha).frameTotal - 1) : 1;
  return { spr: sprs[0], sprs, veu, a: 0, t: 0, n, fps: infoFx(s, folha).fps ?? 8, folha, cfg: c };
}

export function atualizarNevoa(L, dt) {
  const gc = L.estado === 'golpe' ? L.golpe?.nevoaTela : null;
  const mc = L.vivo && !L.removido ? L.modos?.campo?.('nevoa') : null;
  const c0 = gc || mc;
  let n = L.nevoa;
  if (!c0 && !n) return;
  const c = c0 ? { ...NEVOA, ...(c0 === true ? {} : c0) } : null;
  if (!n) n = L.nevoa = criarNevoa(L, c);
  if (!n.spr.active) { L.nevoa = null; L.acimaNevoa = false; return; }
  const alvo = c ? c.alpha : 0, passo = dt * 2.5;
  n.a = n.a < alvo ? Math.min(alvo, n.a + passo) : Math.max(alvo, n.a - passo);
  n.t += dt;
  const v = (c ?? n.cfg).velocidade ?? 10, q = Math.floor(n.t * n.fps) % n.n;
  n.veu.setAlpha(n.a * 0.45);
  for (const o of n.sprs) {
    o.setAlpha(n.a);
    o.tilePositionX += v * o.vel * dt / (o.tileScaleX || 1);
    if (n.n > 1 && o.frame.name !== q) o.setFrame(q);
  }
  L.acimaNevoa = n.a > 0.02 && ((c ?? n.cfg).acimaDono ?? true);
  if (!c && n.a <= 0) fimNevoa(L);
}

export function fimNevoa(L) {
  L.nevoa?.sprs?.forEach((o) => o.destroy()); L.nevoa?.veu?.destroy();
  L.nevoa = null; L.acimaNevoa = false;
}

// ---------- Silhuetas (Assassinato Silencioso) ----------
// `silhuetas: { quadros: [8, 20, 32], dura (9 quadros visível), raio (58), cor ('#000000'), alpha (0.85), anim ('parado'), alcance (320), fx ('fx:nevoa') }`:
// no 1º tique do golpe trava o inimigo mais perto (até `alcance`); em cada quadro da lista uma cópia escura do dono surge num lado do alvo
// (alterna esquerda/direita e frente/fundo), virada para ele, e some num fade com um sopro de névoa. Só visual.
const SILHUETAS = { quadros: [8, 20, 32], dura: 9, raio: 58, cor: '#000000', alpha: 0.85, anim: 'parado', alcance: 320, fx: 'fx:nevoa' };
const POS_SIL = [[-1, -0.15], [1, 0.2], [-0.7, 0.3], [0.8, -0.25]];

export function atualizarSilhuetas(L, g) {
  const c = { ...SILHUETAS, ...g.silhuetas }, t = travar(L, g, c.alcance), a = t.a;
  if (!a) return;
  c.quadros.forEach((q, i) => {
    if (t.feitos.has('s' + i) || L.quadros < q) return;
    t.feitos.add('s' + i);
    const [fx, fy] = POS_SIL[i % POS_SIL.length], ch = L.scene.chao;
    let x = a.x + fx * c.raio, y = a.y + fy * c.raio * 0.5;
    const [lo, hi] = L.limitesX(); x = Phaser.Math.Clamp(x, lo, hi); if (ch) y = Phaser.Math.Clamp(y, ch.yMin, ch.yMax);
    const o = copiaDoDono(L, x, y, Math.sign(a.x - x) || 1, c.anim);
    if (!o) return;
    o.setTintFill(cor(c.cor)).setDepth(o.depth + (L.acimaNevoa ? PROF_NEVOA + 1 : 0));   // silhueta do dono: por cima da névoa dele
    const s = L.scene, ms = 1000 / QPS;
    if (c.fx) tocarFx(s, c.fx, x, y, { ancora: 'base', escala: 0.6, depth: PROF.LUTADORES + y + 0.5 });
    desvanecer(s, [o], { de: 0, para: c.alpha, duracao: 3 * ms, manter: true,
      aoFim: () => desvanecer(s, [o], { atraso: c.dura * ms, duracao: 4 * ms }) });
  });
}

// Sprite com o 1º quadro da tira `anim` do dono (mesma âncora e escala), em (x, y) olhando para `olhar`. null sem a tira.
function copiaDoDono(L, x, y, olhar, anim, tocar = false) {
  const kp = L.temSprite ? L.resolverAnim?.(anim) || L.resolverAnim?.('parado') : null;
  if (!kp) return null;
  const s = L.scene, k = L.corpo, esq = !!L.def.desenho?.olhaEsquerda, fr = s.anims.get(kp).frames[0];
  const o = s.add.sprite(Math.round(x), Math.round(y), fr.textureKey, fr.textureFrame).setOrigin(k.originX, k.originY).setScale(k.scaleX, k.scaleY)
    .setFlipX(olhar < 0 ? !esq : esq).setDepth(PROF.LUTADORES + y);
  if (tocar) o.play(kp);
  return o;
}

// ---------- Espelhos (Makyō Hyōshō) ----------
// `espelhos: { quantidade (6), raio (66), anim ('ataque1'), de (inicio), intervalo (intervaloAcerto), vezes (acertos), alpha (1), fica (10 quadros) }`:
// os espelhos ficam em volta do ponto do golpe (`naAlvo`/alvo travado), numa elipse; a cada `intervalo` quadros a partir de `de` uma cópia do dono
// salta para o próximo espelho (rodízio), toca `anim` virada para o centro e some num fade (a Haku "pula de espelho em espelho"). Só visual: os
// acertos são os do golpe. Esconda o dono com `ocultoEntre`.
export function atualizarEspelhos(L, g) {
  const c = g.espelhos, t = travar(L, g, 320);
  const centro = g.alvoFixo ?? (t.a ? { x: t.a.x, y: t.a.y } : null);
  if (!centro) return;
  const n = c.quantidade ?? 6, raio = c.raio ?? 66, de = c.de ?? g.inicio, iv = c.intervalo ?? g.intervaloAcerto ?? 6, vezes = c.vezes ?? g.acertos ?? n;
  const s = L.scene, ms = 1000 / QPS, ch = s.chao;
  for (let k = 0; k < vezes; k++) {
    if (t.feitos.has('e' + k) || L.quadros < de + k * iv) continue;
    t.feitos.add('e' + k);
    const ang = -Math.PI / 2 + (2 * Math.PI * ((k * 2 + (k >= n ? 1 : 0)) % n)) / n;   // salta em zigue-zague pela cúpula (0, 2, 4, 1, 3, 5...)
    let x = centro.x + Math.cos(ang) * raio, y = centro.y + Math.sin(ang) * raio * 0.32;
    if (ch) y = Phaser.Math.Clamp(y, ch.yMin, ch.yMax);
    const o = copiaDoDono(L, x, y, Math.sign(centro.x - x) || 1, c.anim ?? 'ataque1', true);
    if (!o) continue;
    o.setAlpha(c.alpha ?? 1);
    desvanecer(s, [o], { atraso: (c.fica ?? 10) * ms, duracao: 4 * ms });
  }
}

// ======================= Inimigos comuns da Névoa (2026-12-12, pedido da Frente 1, nota inimigos_nevoa_desenho.md) =======================
// - `geiser` (golpe, Gêiser do arpoador): colunas d'água em linha à frente, uma depois da outra, cada uma com aviso no chão; joga para o alto.
// - `projetil.forma: "arpao"` + `projetil.puxa` (Arpão do arpoador): ponta em folha (`projetil.ponta`, ex. fx:arpao) e corrente em código
//   da mão até a ponta; ao fisgar, volta para a mão arrastando o alvo até `puxa` px à frente do dono.

export const temTecnicaNv = (g) => !!g.geiser;

// No tique `inicio` do golpe (Lutador.tecnicaInstantanea).
export function tecnicaNevoa(L, g) {
  if (g.geiser) L.projeteis.push(new Geiser(L, g));
}

// `geiser: { colunas (3), primeira (50), passo (55), intervalo (12), aviso (10), raio (26), profundidade (20), alturaMax (40), fx ("fx:geiser_agua"), escala }`
// A coluna i nasce `primeira + i·passo` px à frente (presa aos limites da tela), mostra o aviso por `aviso` quadros a partir de `i·intervalo` e então sobe:
// quem estiver no chão (z ≤ alturaMax) a até `raio` px em x e `profundidade` em y leva o golpe (derruba, `lanca` do golpe, padrão 320), sub-evento `:gz<i>`.
// A folha `fx:geiser_agua` (âncora base) sobe no ponto; sem ela, uma coluna desenhada em código. Segue mesmo se o dono for interrompido depois da palma;
// some com a morte do dono (entidade). Um alvo é pego por uma coluna só uma vez (as outras ainda podem pegá-lo se ele cair nelas).
const GEISER = { colunas: 3, primeira: 50, passo: 55, intervalo: 12, aviso: 10, raio: 26, profundidade: 20, alturaMax: 40, fx: 'fx:geiser_agua' };

class Geiser {
  constructor(L, g) {
    this.dono = L; this.scene = L.scene; this.g = g; this.c = { ...GEISER, ...g.geiser };
    this.vivo = true; this.entidade = true; this.geiser = true;
    this.q = 0; this.feitas = 0; this.olhar = L.olhar || 1; this.y = L.y;
    const [lo, hi] = L.limitesX();
    this.xs = Array.from({ length: this.c.colunas }, (_, i) => Phaser.Math.Clamp(L.x + this.olhar * (this.c.primeira + i * this.c.passo), lo, hi));
    this.subidas = [];          // colunas em código (sem a folha): { x, q }
    this.gr = this.scene.add.graphics();
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const c = this.c;
    this.q += dt * QPS;
    this.gr.clear().setDepth(PROF.CHAO + 30);
    this.xs.forEach((x, i) => {
      const t0 = i * c.intervalo;
      if (this.q >= t0 && this.q < t0 + c.aviso) {   // aviso: água borbulhando no chão
        const k = (this.q - t0) / c.aviso, a = 0.35 + 0.35 * Math.sin(this.q * 0.9);
        this.gr.fillStyle(0x6fb6e8, a).fillEllipse(x, this.y, c.raio * 2 * (0.6 + 0.4 * k), c.profundidade * 0.9);
        this.gr.lineStyle(1, 0xd8f0ff, 0.8).strokeEllipse(x, this.y, c.raio * 2 * (0.6 + 0.4 * k), c.profundidade * 0.9);
      }
      if (i >= this.feitas && this.q >= t0 + c.aviso) { this.feitas = i + 1; this.subir(i, x, alvos); }
    });
    this.desenharColunas(dt);
    const fim = (c.colunas - 1) * c.intervalo + c.aviso;
    if (this.q >= fim && !this.subidas.length) this.destruir();
  }

  subir(i, x, alvos) {
    const s = this.scene, c = this.c, L = this.dono;
    if (tocarFx(s, c.fx, x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1, escala: c.escala, flipX: this.olhar < 0 }) == null) this.subidas.push({ x, q: 0 });
    const gg = { ...this.g, geiser: undefined, derruba: true, quebraDefesa: this.g.quebraDefesa ?? false, lanca: this.g.lanca ?? 320, empurrao: this.g.empurrao ?? 6, evento: `${this.g.evento}:gz${i + 1}` };
    const centro = { x, y: this.y, z: 0, olhar: this.olhar, def: L.def, equipe: L.equipe, indice: L.indice, id: L.id, dono: L };
    for (const a of alvos) {
      if (!a?.vivo || a === L || a.removido || (a.equipe !== undefined && a.equipe === L.equipe) || !a.receberGolpe) continue;
      if (Math.abs(a.x - x) > c.raio + 10 || Math.abs(a.y - this.y) > c.profundidade || (a.z ?? 0) > c.alturaMax) continue;
      const r = a.receberGolpe(centro, gg);
      if (r && r !== 'kawarimi') { L.contarAcerto?.(gg, a); a.aplicarPausa?.(gg.pausa ?? 4); }
    }
  }

  // Coluna provisória em código: sobe em 6 quadros até 90 px, fica e desce (20 quadros no total).
  desenharColunas(dt) {
    for (const sb of this.subidas) {
      sb.q += dt * QPS;
      const k = sb.q < 6 ? sb.q / 6 : sb.q < 14 ? 1 : Math.max(0, 1 - (sb.q - 14) / 6), h = 90 * k, w = this.c.raio * 1.3;
      this.gr.fillStyle(0x4a90d0, 0.85).fillRect(sb.x - w / 2, this.y - h, w, h);
      this.gr.fillStyle(0xbfe6ff, 0.9).fillRect(sb.x - w / 4, this.y - h, w / 2, h);
      this.gr.fillStyle(0xffffff, 0.9).fillEllipse(sb.x, this.y - h, w * 1.4, 10);
    }
    this.subidas = this.subidas.filter((sb) => sb.q < 20);
  }

  destruir() { this.vivo = false; this.gr?.destroy(); this.gr = null; }
}

// ---------- Arpão ----------
// Chamado pelo Projetil quando um projétil com `puxa` acerta (não defendido, sem Kawarimi). Chefe e quem defendeu só levam o golpe.
// Devolve true se fisgou (o projétil vira o arrasto e não some).
export function fisgar(pr, alvo) {
  if (!pr.p.puxa || alvo.chefe || alvo.def?.chefe || alvo.ultimaDefesa || !alvo.vivo || alvo.removido || alvo.vida <= 0) return false;
  pr.fisgado = alvo; pr.recolhendoArpao = true;
  return true;
}

// Ponta que volta para a mão: `p.velocidadeVolta` (padrão = velocidade). Com alvo fisgado, ele vem junto até `puxa` px à frente do dono
// (profundidade puxada para a do dono). Solta se o dono sair do golpe, o alvo morrer/sumir ou se substituir.
export function atualizarArpao(pr, dt) {
  const d = pr.dono, a = pr.fisgado, v = pr.p.velocidadeVolta ?? pr.p.velocidade ?? 300;
  if (!d.vivo || d.removido || d.vida <= 0 || d.estado !== 'golpe' || d.golpe?.evento !== pr.evDono) { pr.destruir(); return; }   // dono interrompido: a corrente some e solta o alvo
  const ol = Math.sign(pr.x - d.x) || d.olhar, [lo, hi] = d.limitesX();
  const para = d.x + ol * (a ? pr.p.puxa : 12);
  const passo = v * dt;
  pr.x = Math.abs(pr.x - para) <= passo ? para : pr.x - ol * passo;
  pr.y += (d.y - pr.y) * Math.min(1, 6 * dt);
  if (a) {
    if (!a.vivo || a.removido || a.vida <= 0 || a.estado !== 'dano') pr.fisgado = null;   // morreu, sumiu (Kawarimi) ou saiu do atordoamento: solta
    else { a.x = Phaser.Math.Clamp(pr.x, lo, hi); a.y = pr.y; }
  }
  pr.desenhar(dt);
  if (pr.x === para) {   // voltou à mão: o golpe do dono acaba `fimApos` quadros depois (a recuperação longa é só o teto para o pior caso)
    pr.destruir();
    const G = d.golpe;
    if (pr.p.fimApos != null) d.quadros = Math.max(d.quadros, G.inicio + G.ativo + G.recuperacao - pr.p.fimApos);
  }
}

// Corrente da mão até a ponta (elos cinza em código) + a ponta: folha `projetil.ponta` (ex. "fx:arpao", olhando para a direita) ou um triângulo em código.
export function desenharArpao(pr, gr) {
  const s = pr.scene, [x0, y0] = pr.origemFio(), px = Math.round(pr.x), py = Math.round(pr.y - pr.z);
  const chave = pr.p.ponta && s.textures.exists(pr.p.ponta) ? pr.p.ponta : null;
  const ex = chave ? px - pr.olhar * (pr.p.anel ?? 20) : px;   // com a folha (48×18, centro), a corrente acaba no anel: `projetil.anel` px atrás do centro (padrão 20)
  const dx = ex - x0, dy = py - y0, dist = Math.max(1, Math.hypot(dx, dy)), n = Math.floor(dist / 5);
  gr.lineStyle(1, 0x2c3038, 0.9).lineBetween(x0, y0 + 1, ex, py + 1);
  for (let i = 0; i <= n; i++) {
    const k = i / Math.max(1, n), x = x0 + dx * k, y = y0 + dy * k;
    gr.fillStyle(i % 2 ? 0x8a93a3 : 0xc3cad6, 1).fillEllipse(x, y, i % 2 ? 4 : 5, i % 2 ? 2 : 3);
  }
  if (chave) {
    if (!pr.pontaSpr) { pr.pontaSpr = s.add.sprite(px, py, chave); if (s.anims.exists(chave)) pr.pontaSpr.play({ key: chave, repeat: -1 }); }
    pr.pontaSpr.setPosition(px, py).setFlipX(pr.olhar < 0).setDepth(PROF.LUTADORES + pr.y + 1.1);
  } else {
    const o = pr.olhar;
    gr.fillStyle(0xdfe6ee, 1).fillTriangle(px + o * 8, py, px - o * 2, py - 4, px - o * 2, py + 4);
    gr.fillStyle(0x6b7380, 1).fillRect(o > 0 ? px - 8 : px + 2, py - 1, 6, 2);
  }
}
