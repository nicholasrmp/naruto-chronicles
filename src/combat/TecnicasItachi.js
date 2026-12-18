// Técnicas de corvos do Itachi (Frente 4, 2026-12-07; pedido da Frente 1, docs/itachi_corvos_ntsd.md).
// - `teleCorvos` (golpe): no 1º quadro ativo some num redemoinho de corvos e reaparece às costas do inimigo mais perto (Shunshin dos Corvos).
// - `dispersarCorvos(L)`: caído (no ar ou no chão) + Defesa+Pulo vira um redemoinho, fica invencível e reaparece de pé atrás do inimigo (`def.dispersao`).
// - `teleporte` (golpe, genérico): o mesmo salto às costas com outra folha (`fx`), ex. espelho de gelo do Haku e névoa do Zabuza.
// - `henge` (golpe, Mizuki): fumaça, disfarce por `duracao` s (a IA não o escolhe como alvo) e o próximo golpe com dano x `mult`.
// - `saidaCorvos(L, x, y)` / `chegadaCorvos(L)`: Kawarimi com `def.kawarimi.fx` troca tronco e fumaça por corvos.
import { bus, EV } from '../core/EventBus.js';
import { QPS, PROF } from '../core/constantes.js';
import { tocarFx, fxTrecho, soltarCorvos, corteDeTela, desvanecer, tremer } from './efeitos.js';
import { novoEvento } from './Acertos.js';
import { desviaProjeteis } from './TecnicasZaku.js';
import { alvoTravado } from './TecnicasNevoa.js';

const REDEMOINHO = 'fx:corvos_redemoinho';   // 8 quadros 80x112, base: q0–2 junta, q3–5 cheia, q6–7 espalha

export const temTecnicaIt = (g) => !!(g.teleCorvos || g.teleporte || g.henge || g.tsukuyomi || g.cloneAgua);

const inimigoVivo = (L, a) => a && a !== L && a.status && a.vivo && !a.removido && a.equipe !== L.equipe;

function maisPerto(L, alcance = Infinity) {
  let melhor = null, dm = alcance;
  for (const a of L.alvosCache || []) {
    if (!inimigoVivo(L, a)) continue;
    const d = Math.hypot(a.x - L.x, (a.y - L.y) * 2);
    if (d < dm) { dm = d; melhor = a; }
  }
  return melhor;
}

// Leva L para as costas de `alvo` (ou fica onde está), no chão, olhando para ele; redemoinho espalhando na saída e juntando na chegada.
function teleportar(L, alvo, distancia = 34, fx = REDEMOINHO) {
  const s = L.scene, ch = s.chao;
  if (fx === REDEMOINHO) fxTrecho(s, REDEMOINHO, L.x, L.y - L.z, 3, 7);
  else if (!tocarFx(s, fx, L.x, L.y - L.z, { flipX: L.olhar < 0 })) L.fumaca(L.x, L.y - L.z - 22);
  if (alvo) {
    const costas = alvo.olhar || (Math.sign(alvo.x - L.x) || 1);
    const [lo, hi] = L.limitesX();
    L.x = Phaser.Math.Clamp(alvo.x - costas * distancia, lo, hi);
    L.y = ch ? Phaser.Math.Clamp(alvo.y, ch.yMin, ch.yMax) : alvo.y;
    L.olhar = Math.sign(alvo.x - L.x) || L.olhar;
  }
  L.z = 0; L.vz = 0; L.vxAr = 0;
  if (fx === REDEMOINHO) fxTrecho(s, REDEMOINHO, L.x, L.y, 0, 2);
  else if (!tocarFx(s, fx, L.x, L.y, { flipX: L.olhar < 0 })) L.fumaca(L.x, L.y - 22);
}

// Golpe com `teleCorvos: { alcance (260), distancia (34) }`: chamado no 1º quadro ativo (tecnicaInstantanea), antes da caixa conferir os acertos.
export function teleCorvos(L, g) {
  const t0 = g.teleCorvos ?? g.teleporte, t = t0 === true ? {} : t0;
  teleportar(L, alvoTravado(L, g) || maisPerto(L, t.alcance ?? 260), t.distancia ?? 34, t.fx ?? (g.teleCorvos ? REDEMOINHO : 'fx:fumaca'));   // alvo travado pelas silhuetas (Assassinato Silencioso)
}

// `henge: { duracao (s, 2.5), mult (2) }` (Henge Traiçoeiro): some em fumaça e volta disfarçado (corpo acinzentado). Enquanto dura, a IA não o
// escolhe como alvo (IAInimigo); o 1º golpe com dano que ele usar sai com dano x mult e desfaz o disfarce (`consumirHenge`, em Lutador.usarGolpe).
export function usarHenge(L, g) {
  const h = g.henge === true ? {} : g.henge;
  L.fumaca(L.x, L.y - 22);
  L.hengeAte = L.relogio + (h.duracao ?? 2.5) * QPS;
  L.hengeMult = h.mult ?? 2;
  L.corpo?.setTint?.(0x9aa6b8);
  const ate = L.hengeAte;
  L.scene.time.delayedCall((h.duracao ?? 2.5) * 1000, () => { if (L.hengeAte === ate) desfazerHenge(L); });
  if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto: 'Henge!', segundos: 0.6, indice: L.indice });
}

export function desfazerHenge(L) {
  L.hengeAte = 0;
  L.corpo?.clearTint?.();
}

// Chamado em usarGolpe com o golpe novo: disfarçado + golpe com dano → dano x mult e o disfarce acaba (com fumaça).
export function consumirHenge(L, golpe) {
  if (!(L.hengeAte > L.relogio) || golpe.henge || !(golpe.dano > 0)) return;
  golpe.dano = Math.round(golpe.dano * (L.hengeMult ?? 2));
  golpe.hengeAtaque = true;
  L.fumaca(L.x, L.y - 22, { escala: 0.7 });
  desfazerHenge(L);
}

// Dispersão em Mil Corvos: `def.dispersao: { custo (25), recarga (s, 8), invencivel (quadros, 40), alcance (320) }`.
export function dispersarCorvos(L) {
  const d = L.def.dispersao;
  if (!d || L.estado !== 'caido' || L.vida <= 0 || L.lancado || L.agarrado) return false;
  if ((L.dispersaoAte ?? 0) > L.relogio || L.chakra < (d.custo ?? 25)) return false;
  L.chakra -= d.custo ?? 25;
  L.emitirChakra();
  L.dispersaoAte = L.relogio + (d.recarga ?? 8) * QPS;
  teleportar(L, maisPerto(L, d.alcance ?? 320), d.distancia ?? 34);
  L.golpe = null; L.congelado = 0; L.longo = false; L.deBrucos = false;
  L.mudar('parado');
  L.invencivel = Math.max(L.invencivel, d.invencivel ?? 40);
  if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto: 'Dispersão em Mil Corvos!', segundos: 0.8, indice: L.indice });
  return true;
}

// Kawarimi de corvos (`def.kawarimi.fx`, `def.kawarimi.corvos`): explosão de corvos + alguns corvos voando no lugar do tronco.
export function saidaCorvos(L, x, y) {
  const k = L.def.kawarimi;
  tocarFx(L.scene, k.fx, x, y, { flipX: L.olhar < 0 });
  soltarCorvos(L.scene, x, y - 44, k.corvos ?? 3, -(L.olhar || 1));
}

// Chegada do Kawarimi de corvos: no lugar da fumaça, o redemoinho juntando (q0–2) e dois corvos.
export function chegadaCorvos(L) {
  fxTrecho(L.scene, REDEMOINHO, L.x, L.y, 0, 2);
  soltarCorvos(L.scene, L.x, L.y - 44, 2, L.olhar || 1, { distancia: 50 });
}

// ---------- Corte de tela (2026-12-07, pedido da Frente 1) ----------
// Golpe com `corteTela: { chave, quadro?, comAlvo?, duracao?, alpha? }`: no tique `quadro` (padrão inicio+1) a tela tinge de vermelho com o olho
// (`chave`, ex. fx:sharingan_giro) no centro por ~0,3 s. `comAlvo`: só se o golpe pegou alguém (acerto ou prisão do genjutsu).
export function corteDoGolpe(L, g) {
  const c = g.corteTela;
  if (L.quadros < (c.quadro ?? g.inicio + 1)) return;
  L.corteFeito = true;
  if (c.comAlvo && !(L.acertosGolpe > 0 || L.prisao?.alvos?.length)) return;
  corteDeTela(L.scene, c.chave, c);
}

// ---------- Tsukuyomi (secreto; golpe com `tsukuyomi`) ----------
// No tique `inicio` prende o inimigo mais perto à frente (até `alcance`) por `duracao` s no mundo do Tsukuyomi: a imagem `imagem`
// (fx:tsukuyomi_mundo, tela cheia, fixa na câmera) entra atrás dos lutadores, o alvo fica parado no lugar e leva `dano` a cada
// `intervalo` quadros; no fim a cena volta e o `final` (dano + atordoamento) o deixa tonto. Chefe: leva o dano (a firmeza decide o resto).
// Sem alvo: o golpe pula para a recuperação. O dono fica invencível enquanto segura (os outros jogadores seguem livres).
const TSUKU = { alcance: 220, duracao: 4, intervalo: 30, dano: 14, imagem: 'fx:tsukuyomi_mundo', olho: 'fx:mangekyo_itachi',
  final: { dano: 50, atordoamento: 100, empurrao: 10 } };

export function iniciarTsukuyomi(L, g) {
  fimTsukuyomi(L);
  const c = { ...TSUKU, ...g.tsukuyomi, final: { ...TSUKU.final, ...(g.tsukuyomi?.final || {}) } };
  const alvo = (L.alvosCache || []).filter((a) => inimigoVivo(L, a) && (a.x - L.x) * L.olhar >= -10 && Math.abs(a.x - L.x) <= c.alcance
    && Math.abs(a.y - L.y) <= 50 && !['caido', 'ko', 'levantando'].includes(a.estado))
    .sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0];
  if (!alvo) { L.quadros = Math.max(L.quadros, g.inicio + g.ativo); return; }
  const s = L.scene, w = s.scale.width, h = s.scale.height, prof = PROF.LUTADORES - 1;
  corteDeTela(s, c.olho, { duracao: 200 });
  let img;
  if (s.textures.exists(c.imagem)) {
    img = s.add.image(w / 2, h / 2, c.imagem).setScrollFactor(0).setDepth(prof);
    img.setScale(Math.max(w / img.width, h / img.height));
  } else {   // sem a arte: céu vermelho-escuro com a lua vermelha
    img = s.add.graphics().setScrollFactor(0).setDepth(prof);
    img.fillStyle(0x16040a, 1).fillRect(0, 0, w, h).fillStyle(0xb0101a, 1).fillCircle(w * 0.78, h * 0.22, 34).fillStyle(0xf2f2f2, 0.15).fillRect(0, h * 0.62, w, 2);
  }
  desvanecer(s, [img], { de: 0, para: 1, duracao: 150 });
  L.tsuku = { alvo, g, c, q: 0, n: 0, img, evento: g.evento, x: alvo.x, y: alvo.y, total: Math.round(c.duracao * QPS), clones: criarClonesTsuku(L, alvo, c.clones) };
}

// `tsukuyomi.clones: { quantidade (5, máx. 6), anim ("ataque1"), parado ("parado") }` (pedido do usuário, 2026-12-08): no mundo do Tsukuyomi, cópias do Itachi em volta do alvo,
// viradas para ele; a cada acerto uma delas (em rodízio) toca `anim` (a kunai espetando) e volta ao `parado`. Só visual; somem com o mundo.
const POS_CLONES_TSUKU = [[-40, -4], [40, -4], [-30, 12], [30, 12], [-20, -16], [20, -16]];
function criarClonesTsuku(L, alvo, cc) {
  const kp = cc && L.temSprite ? L.resolverAnim?.(cc.parado ?? 'parado') : null;   // `clones.parado` ("tsukuyomi_parado": com a kunai na mão)
  if (!kp) return [];
  const s = L.scene, esq = !!L.def.desenho?.olhaEsquerda, k = L.corpo;
  const lista = POS_CLONES_TSUKU.slice(0, cc.quantidade ?? 5).map(([dx, dy]) => {
    const x = Math.round(alvo.x + dx), y = Math.round(alvo.y + dy), olhar = dx < 0 ? 1 : -1;
    const spr = s.add.sprite(x, y, s.anims.get(kp).frames[0].textureKey).setOrigin(k.originX, k.originY).setScale(k.scaleX, k.scaleY)
      .setFlipX(olhar < 0 ? !esq : esq).setDepth(PROF.LUTADORES + y);
    spr.play({ key: kp, repeat: -1 });
    return spr;
  });
  lista.kp = kp; lista.ka = L.resolverAnim?.(cc.anim ?? 'ataque1');
  desvanecer(s, lista, { de: 0, para: 1, duracao: 200 });
  return lista;
}

function golpeClonesTsuku(t) {
  const cl = t.clones, spr = cl?.length ? cl[(t.n - 1) % cl.length] : null;
  if (!spr?.active || !cl.ka) return;
  spr.off('animationcomplete');
  spr.play(cl.ka);
  spr.once('animationcomplete', () => spr.active && spr.play({ key: cl.kp, repeat: -1 }));
}

function segurar(a, t) {
  a.x = t.x; a.y = t.y;
  if (!(a.congelado > 1)) a.congelado = 2;   // a pausa de impacto do próprio alvo o deixa parado (só desenha)
}

function soltarAlvo(a) {
  if (!a || a.removido) return;
  a.congelado = 0;
  if (a.temSprite) a.corpo?.anims?.resume?.();
}

export function atualizarTsukuyomi(L, dt) {
  const t = L.tsuku;
  if (!t) return;
  const a = t.alvo, fimGolpe = t.g.inicio + t.g.ativo;
  if (!L.vivo || L.removido || L.estado !== 'golpe' || L.golpe?.evento !== t.evento) { fimTsukuyomi(L); return; }
  if (!a.vivo || a.removido || a.vida <= 0) { fimTsukuyomi(L); L.quadros = Math.max(L.quadros, fimGolpe); return; }
  t.q += dt * QPS;
  L.invencivel = Math.max(L.invencivel, 2);
  segurar(a, t);
  const bater = (g) => {
    const r = a.receberGolpe(L, g);
    if (r === 'kawarimi') return false;
    if (r) { L.contarAcerto?.(g, a); L.combo += 1; L.tempoCombo = 90; if (L.equipe === 'jogador') L.emitirCombo?.(); }
    return true;
  };
  while (t.q < t.total && (t.n + 1) * t.c.intervalo <= t.q) {
    t.n += 1;
    const g = { nome: 'tsukuyomi', dano: t.c.dano, empurrao: 0, derruba: false, pausa: 0, ganhoChakra: 0, atordoamento: t.c.intervalo + 10, evento: `${t.evento}:t${t.n}` };
    golpeClonesTsuku(t);
    if (!bater(g)) { fimTsukuyomi(L); L.quadros = Math.max(L.quadros, fimGolpe); return; }
    segurar(a, t);
  }
  if (t.q >= t.total) {
    soltarAlvo(a);
    bater({ nome: 'tsukuyomi', derruba: false, pausa: 6, ganhoChakra: 0, tremor: 0.01, ...t.c.final, evento: `${t.evento}:fim` });
    fimTsukuyomi(L);
    L.quadros = Math.max(L.quadros, fimGolpe);
  }
}

export function fimTsukuyomi(L) {
  const t = L.tsuku;
  if (!t) return;
  L.tsuku = null;
  if (t.alvo?.congelado > 0 && t.alvo.congelado <= 2) soltarAlvo(t.alvo);
  const img = t.img;
  if (img?.active) desvanecer(L.scene, [img], { duracao: 200 });
  if (t.clones?.length) desvanecer(L.scene, t.clones, { duracao: 200 });
}

// ---------- Clone de água (golpe com `cloneAgua`; Itachi: Combo Uchiha e Karasu Bunshin, pedido do usuário 2026-12-08) ----------
// No tique `inicio` do golpe do dono nasce uma cópia dele `saidaX` px à frente, saindo da água (`fx`); ela corre até o inimigo vivo mais perto à frente
// (até `alcanceBusca` px; sem alvo anda `semAlvo` px) e:
// - modo "golpe": toca a tira `anim` do dono com os acertos de `golpe` (inicio/ativo/recuperacao/acertos/intervaloAcerto/parcial/caixa... por cima do golpe do dono);
// - modo "explode": pisca `pisca` quadros e explode (`explode: { raio, dano, empurrao, fx, fxEscala, corvos, status }`, como o cloneExplosivo).
// No fim se desfaz em água. Não leva golpe; some se o dono cair. `corridaMax` (quadros) limita a corrida.
// Surgir (2026-12-08, pedido do usuário): `fxSurgir` aos pés; o corpo fica escondido `surgirAtraso` quadros e aparece de baixo para cima, azulado, em `surgir` quadros
// (folha da Frente 1 a 14 fps: revelar entre os quadros 3 e 5 dela = tiques 13..26).
// Dissolver: o corpo fica azul e some de cima para baixo em `dissolver` quadros (quadros 0..2 da folha = 13 tiques), com `fxDissolver` aos pés.
// Sem essas folhas usa `fx` (fx:clone_agua).
const CLONE_AGUA = { modo: 'golpe', saidaX: 24, surgirAtraso: 13, surgir: 13, dissolver: 13, velocidade: 300, alcanceBusca: 260, distancia: 28, corridaMax: 60, semAlvo: 90,
  fx: 'fx:clone_agua', fxSurgir: 'fx:agua_surgir', fxDissolver: 'fx:agua_dissolver', anim: 'combo_uchiha', pisca: 12 };
const AZUL_AGUA = [0x58, 0xa8, 0xff];
const tintaAgua = (k) => { const [r, g, b] = AZUL_AGUA.map((c) => Math.round(c + (255 - c) * (1 - k))); return (r << 16) | (g << 8) | b; };   // k = 1: azul cheio; 0: sem tinta

class CloneAgua {
  constructor(L, g) {
    const c = this.c = { ...CLONE_AGUA, ...g.cloneAgua }, s = this.scene = L.scene, [lo, hi] = L.limitesX();
    this.dono = L; this.golpe = g; this.vivo = true; this.entidade = true; this.cloneAgua = true;
    this.olhar = L.olhar || 1;
    this.x = this.x0 = Math.min(hi, Math.max(lo, L.x + this.olhar * c.saidaX)); this.y = L.y; this.z = 0;
    // `noAlvo` (Mizu Bunshin do Zabuza, 2026-12-12): nasce já do outro lado do inimigo mais perto (até `alcanceBusca`), virado para ele
    const ap = c.noAlvo ? maisPerto(L, c.alcanceBusca) : null;
    if (ap) { const lado = Math.sign(ap.x - L.x) || this.olhar, ch = s.chao; this.x = this.x0 = Math.min(hi, Math.max(lo, ap.x + lado * c.distancia)); this.y = ch ? Math.min(ch.yMax, Math.max(ch.yMin, ap.y)) : ap.y; this.olhar = -lado; this.alvo = ap; }
    this.fase = 'surgir'; this.q = 0; this.alvo ??= null; this.nAc = 0; this.acertouAlguem = false; this.animAtual = null;
    this.evento = g.evento ?? novoEvento();
    this.gc = c.modo === 'golpe' ? { ...g, ...(c.golpe || {}) } : null;
    this.tocarAgua(c.fxSurgir);
    const kp = L.temSprite ? L.resolverAnim?.('parado') : null, k = L.corpo;
    this.obj = kp
      ? s.add.sprite(this.x, this.y, s.anims.get(kp).frames[0].textureKey).setOrigin(k.originX, k.originY).setScale(k.scaleX, k.scaleY)
      : s.add.rectangle(this.x, this.y, 22, 54, 0x3a6ea8, 0.85).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    this.revelar(0);
    this.tocar('parado', true);
    this.desenhar();
  }

  tocarAgua(chave) {
    const op = { ancora: 'base', depth: PROF.LUTADORES + this.y + 0.5, flipX: this.olhar < 0 };
    return tocarFx(this.scene, chave, this.x, this.y + 1, op) || tocarFx(this.scene, this.c.fx, this.x, this.y + 1, op);
  }

  // Parte visível do corpo: os k (0..1) de baixo da altura (surgir: cresce de baixo para cima; dissolver: some de cima para baixo); tinta azul `azul` (0..1).
  // Retângulo sem folha: só alfa.
  revelar(k, azul = 1 - k) {
    const o = this.obj;
    if (!o.setCrop) { o.setAlpha(k); return; }
    const w = o.frame.realWidth, h = o.frame.realHeight, vis = Math.round(h * Math.max(0, Math.min(1, k)));
    if (vis >= h) o.setCrop(); else o.setCrop(0, h - vis, w, vis);
    if (azul > 0.01 && !(this.c.tinta != null && azul < 0.5)) o.setTint(tintaAgua(azul)); else if (this.c.tinta != null) o.setTint(this.c.tinta); else o.clearTint();   // `tinta` (Zabuza: 0x6fb8ff): o clone fica tingido de água
    if (this.c.alpha != null) o.setAlpha(this.c.alpha);
  }

  tocar(nome, laco) {
    if (this.animAtual === nome && laco) return;
    this.animAtual = nome;
    const k = this.dono.resolverAnim?.(nome);
    if (k && this.obj?.play) this.obj.play(laco ? { key: k, repeat: -1 } : k);
  }

  mudarFase(f) {
    this.fase = f; this.q = 0;
    if (f === 'golpe') this.tocar(this.c.anim, false);
    else if (f === 'pisca') this.tocar('parado', true);
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c;
    if (!L.vivo || L.removido || L.vida <= 0) { this.desfazer(); return; }
    this.q += dt * QPS;
    if (this.fase === 'surgir') { const k = Math.max(0, Math.min(1, (this.q - c.surgirAtraso) / Math.max(1, c.surgir))); this.revelar(k); if (this.q >= c.surgirAtraso + c.surgir) this.mudarFase('correr'); }
    else if (this.fase === 'dissolver') { const k = Math.min(1, this.q / Math.max(1, c.dissolver)); this.revelar(1 - k, Math.min(1, k * 2)); if (k >= 1) { this.destruir(); return; } }
    else if (this.fase === 'correr') this.correr(dt, alvos);
    else if (this.fase === 'golpe') { if (this.golpear(dt, alvos)) return; }
    else if (this.fase === 'pisca' && this.q >= c.pisca) { this.explodir(alvos); return; }
    this.desenhar();
  }

  correr(dt, alvos) {
    const L = this.dono, c = this.c, s = this.scene, ch = s.chao, [lo, hi] = L.limitesX();
    const valido = (a) => inimigoVivo(L, a) && typeof a.receberGolpe === 'function' && !['ko'].includes(a.estado);
    if (!valido(this.alvo)) {
      this.alvo = (alvos || []).filter((a) => valido(a) && (a.x - this.x) * this.olhar >= -10 && Math.abs(a.x - this.x) <= c.alcanceBusca && Math.abs(a.y - this.y) <= 70)
        .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0] || null;
    }
    const a = this.alvo, lado = a ? (Math.sign(this.x - a.x) || -this.olhar) : 0;
    let px = a ? a.x + lado * c.distancia : this.x0 + this.olhar * c.semAlvo, py = a ? a.y : this.y;
    px = Math.min(hi, Math.max(lo, px)); if (ch) py = Math.min(ch.yMax, Math.max(ch.yMin, py));
    const v = c.velocidade * dt, dx = px - this.x, dy = py - this.y;
    this.x += Math.max(-v, Math.min(v, dx)); this.y += Math.max(-v * 0.6, Math.min(v * 0.6, dy));
    if (Math.abs(dx) > 2) this.olhar = Math.sign(dx);
    this.tocar('correr', true);
    if ((Math.abs(px - this.x) <= 4 && Math.abs(py - this.y) <= 4) || this.q >= c.corridaMax) {
      if (a) this.olhar = Math.sign(a.x - this.x) || this.olhar;
      this.mudarFase(c.modo === 'explode' ? 'pisca' : 'golpe');
    }
  }

  // Modo golpe: acertos nos tiques `inicio + k * intervaloAcerto`; avança `avanco` px no ativo até o 1º acerto. Devolve true se acabou.
  golpear(dt, alvos) {
    const g = this.gc, n = g.acertos ?? 1, iv = g.intervaloAcerto ?? 0, [lo, hi] = this.dono.limitesX();
    if (g.avanco && !this.acertouAlguem && this.q >= g.inicio && this.q < g.inicio + g.ativo)
      this.x = Math.min(hi, Math.max(lo, this.x + this.olhar * g.avanco / Math.max(1, g.ativo) * dt * QPS));
    while (this.nAc < n && this.q >= g.inicio + this.nAc * iv) { this.acertar(alvos, this.nAc); this.nAc += 1; }
    if (this.q >= g.inicio + g.ativo + g.recuperacao) { this.desfazer(); return true; }
    return false;
  }

  acertar(alvos, k) {
    const g = this.gc, ultimo = k === (g.acertos ?? 1) - 1, cx = g.caixa || {};
    const gk = ultimo ? { ...g } : { ...g, ...(g.parcial?.[k] || {}), derruba: false, empurrao: g.empurraoParcial ?? 0 };
    gk.nome = `${g.nome}:clone`; gk.evento = `${this.evento}:ca${k}`;
    const x1 = this.x + this.olhar * (cx.x ?? 0), x2 = x1 + this.olhar * (cx.largura ?? 40), min = Math.min(x1, x2), max = Math.max(x1, x2);
    for (const a of alvos || []) {
      if (!inimigoVivo(this.dono, a) || typeof a.receberGolpe !== 'function') continue;
      if (a.x + 12 < min || a.x - 12 > max || Math.abs(a.y - this.y) > (cx.profundidade ?? 18) || (a.zAcerto ?? a.z ?? 0) > (cx.alturaMax ?? 60)) continue;
      const r = a.receberGolpe(this.atacante(), gk);
      if (r && r !== 'kawarimi') { this.acertouAlguem = true; this.dono.contarAcerto?.(gk, a); a.aplicarPausa?.(gk.pausa ?? 0); }
    }
  }

  explodir(alvos) {
    const L = this.dono, e = this.c.explode ?? {}, raio = e.raio ?? 60, s = this.scene;
    const g = { nome: `${this.golpe.nome}:clone`, dano: e.dano ?? 50, derruba: true, quebraDefesa: true, empurrao: e.empurrao ?? 30, pausa: e.pausa ?? 6, tremor: e.tremor ?? 0.012,
      elemento: this.golpe.elemento, tipoDano: 'jutsu', status: e.status, ganhoChakra: 0, evento: `${this.evento}:ce` };
    const centro = { ...this.atacante(), olhar: L.olhar };
    for (const a of alvos || []) {
      if (!inimigoVivo(L, a) || typeof a.receberGolpe !== 'function') continue;
      const dx = a.x - this.x, dy = (a.y - this.y) * 2.2;
      if (dx * dx + dy * dy > raio * raio || (a.zAcerto ?? a.z ?? 0) > 70) continue;
      const r = a.receberGolpe(centro, g);
      if (r && r !== 'kawarimi') { L.contarAcerto?.(g, a); a.aplicarPausa?.(g.pausa); }
    }
    const x = Math.round(this.x), y = Math.round(this.y);
    if (e.corvos) soltarCorvos(s, x, y - 40, e.corvos, this.olhar, { abertura: 1.4, distancia: 110 });
    if (!tocarFx(s, e.fx ?? 'fx:explosao', x, y - 24, { escala: e.fxEscala, depth: PROF.EFEITOS })) {
      const c = s.add.circle(x, y - 24, raio * 0.7, 0xffb040, 0.85).setDepth(PROF.EFEITOS);
      s.tweens.add({ targets: c, scale: 2.2, alpha: 0, duration: 260, onComplete: () => c.destroy() });
    }
    tremer(s, 140, g.tremor);
    this.desfazer(true);
  }

  atacante() { const L = this.dono; return { x: this.x, y: this.y, z: 0, olhar: this.olhar, def: L.def, equipe: L.equipe, indice: L.indice, id: L.id, dono: L }; }

  desenhar() {
    const o = this.obj, esq = !!this.dono.def.desenho?.olhaEsquerda;
    o.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y);
    if (o.setFlipX) o.setFlipX(this.olhar < 0 ? !esq : esq);
    if (this.fase === 'pisca') o.setAlpha(Math.floor(this.q / (this.c.pisca - this.q < 6 ? 2 : 4)) % 2 ? 0.5 : 1);
  }

  // Desfaz em água: folha `fxDissolver` no pé e o corpo some de cima para baixo (`imediato`: sem esperar, ex. depois da explosão).
  desfazer(imediato = false) {
    if (!this.obj || !this.vivo) return;
    const ja = this.fase === 'dissolver';
    if (!ja) this.tocarAgua(this.c.fxDissolver);
    if (imediato || !this.dono.vivo || this.dono.removido) { this.destruir(); return; }
    if (!ja) { this.fase = 'dissolver'; this.q = 0; this.tocar('parado', true); }
  }

  destruir() { this.vivo = false; this.obj?.destroy(); this.obj = null; }
}

export function criarCloneAgua(L, g) { L.projeteis.push(new CloneAgua(L, g)); }

// ---------- Susanoo (secreto de estado com `susanoo`) ----------
// Camada atrás do Itachi que segue posição e lado; o corpo dele continua com as próprias animações.
// Tiras (Frente 1, chegam depois): `<id>:susanoo_surgir`, `_parado` (laço), `_corte`, `_corte_sobe`, `_soco`, `_escudo`, `_investida`,
// `_magatama`, `_selamento`, `_sumir` — na mesma âncora do corpo (`susanoo.origemX/origemY/escala` no modo, padrão 0,5 / 1 / 1).
// O golpe diz qual tira toca com `"susanoo": "corte"`; na defesa toca `escudo`; fora disso `parado`. Sem as tiras: silhueta provisória em código.
// `susanoo.yata: { custo, reflete }`: na defesa de frente segura tudo (até jutsu e quebra-guarda) gastando `custo` de chakra por golpe;
// nos primeiros `reflete` quadros da defesa devolve os projéteis comuns que chegam à frente.
// Fases (Modos.entrarFase): `susanoo.prefixo` da fase escolhe as tiras (`"esq_"` = esqueleto: `susanoo_esq_parado`, `_esq_garra`...).
// Trocou de fase: subindo toca `<prefixo antigo>completar` (`susanoo_esq_completar`) ou, sem ela, o `surgir` da fase nova; descendo toca
// `<id da fase antiga>_voltar` (`susanoo_completo_voltar`: a armadura cai e fica o esqueleto). Tira que falta na fase cai no `parado` dela.
const COR_SUSANOO = 0xff6a2a;

function animSusanoo(L, nome, prefixo = '') {
  const k = L.ak('susanoo_' + prefixo + nome);
  return L.scene.anims.exists(k) ? k : null;
}

function criarSusanoo(L, cfg) {
  const pre = cfg.prefixo ?? '';
  const s = { cfg, pre, spr: null, gr: null, quer: null, surgindo: false, defQ: 0 };
  const parado = animSusanoo(L, 'parado', pre) || animSusanoo(L, 'parado');
  if (parado) {
    const fr = L.scene.anims.get(parado).frames[0];
    s.spr = L.scene.add.sprite(L.x, L.y, fr.textureKey, fr.textureFrame).setOrigin(cfg.origemX ?? 0.5, cfg.origemY ?? 1).setScale(cfg.escala ?? 1);
    if (!surgirSusanoo(L, s)) s.spr.play(parado);
  } else {
    s.gr = L.scene.add.graphics();
    desvanecer(L.scene, [s.gr], { de: 0, para: 1, duracao: 250 });
  }
  return s;
}

function surgirSusanoo(L, s, k = animSusanoo(L, 'surgir', s.pre)) {
  const surgir = k;
  if (!surgir) return false;
  s.surgindo = true; s.quer = null;
  s.spr.off('animationcomplete');
  s.spr.play(surgir);
  s.spr.once('animationcomplete', () => { s.surgindo = false; s.quer = null; });
  return true;
}

function desenharProvisorio(L, s) {
  const g = s.gr.clear(), x = Math.round(L.x), y = Math.round(L.y - L.z), o = L.olhar;
  g.setDepth(PROF.LUTADORES + L.y - 0.6);
  g.fillStyle(COR_SUSANOO, 0.22).fillRoundedRect(x - 40, y - 150, 80, 150, 16);       // corpo
  g.lineStyle(2, COR_SUSANOO, 0.7).strokeRoundedRect(x - 40, y - 150, 80, 150, 16);
  g.fillStyle(COR_SUSANOO, 0.35).fillCircle(x + o * 6, y - 160, 16);                   // cabeça
  for (let i = 0; i < 4; i++) g.lineStyle(2, 0xffb070, 0.5).lineBetween(x - 30, y - 120 + i * 14, x + 30, y - 120 + i * 14);   // costelas
  const gl = L.golpe;
  if (L.estado === 'golpe' && gl?.susanoo && L.quadros >= gl.inicio && L.quadros < gl.inicio + gl.ativo) {   // golpe ativo: a Totsuka / o punho
    const c = gl.caixa || { x: 0, largura: 60 }, alt = gl.susanoo === 'corte_sobe' ? 110 : gl.susanoo === 'soco' ? 70 : 80;
    g.lineStyle(4, 0xfff0c0, 0.9).lineBetween(x + o * c.x, y - alt, x + o * (c.x + c.largura * (L.def.buffs?.alcance ?? 1)), y - alt + (gl.susanoo === 'corte_sobe' ? -30 : 0));
  }
  if (L.estado === 'defesa') g.fillStyle(0xd02a2a, 0.35).fillEllipse(x + o * 34, y - 70, 26, 120).lineStyle(2, 0xffd0a0, 0.8).strokeEllipse(x + o * 34, y - 70, 26, 120);   // escudo de Yata
}

export function atualizarSusanoo(L, dt) {
  const e = L.modos.estado(), cfg = e?.modo.susanoo;
  if (!cfg || !L.vivo) { if (L.susanoo) fimSusanoo(L); return; }
  const s = L.susanoo ??= criarSusanoo(L, cfg);
  // escudo de Yata: nos primeiros quadros da defesa devolve projéteis que chegam pela frente
  s.defQ = L.estado === 'defesa' ? s.defQ + dt * QPS : 0;
  const y = cfg.yata;
  if (y && s.defQ > 0 && s.defQ <= (y.reflete ?? 0)) {
    const a = L.x, b = L.x + L.olhar * 70;
    desviaProjeteis(L, { min: Math.min(a, b), max: Math.max(a, b), y: L.y, prof: 30, dir: L.olhar });
  }
  if (s.gr) { desenharProvisorio(L, s); return; }
  const spr = s.spr, pre = cfg.prefixo ?? '';
  const fi = e.faseI ?? 0, fid = e.modo.fase;
  if (pre !== s.pre) {   // trocou de fase. Subindo: `<prefixo antigo>completar` (esq_completar) ou o surgir da nova; descendo: `<fase antiga>_voltar` (completo_voltar)
    const sobe = fi > (s.faseI ?? 0);
    const ponte = sobe ? animSusanoo(L, 'completar', s.pre) || animSusanoo(L, 'surgir', pre) : animSusanoo(L, `${s.faseId}_voltar`);
    s.pre = pre; s.cfg = cfg;
    if (!ponte || !surgirSusanoo(L, s, ponte)) s.quer = null;
  }
  s.faseI = fi; s.faseId = fid;
  spr.setPosition(Math.round(L.x), Math.round(L.y - L.z)).setDepth(PROF.LUTADORES + L.y - 0.6).setFlipX(L.olhar < 0);
  if (s.surgindo) return;
  const quer = L.estado === 'golpe' && L.golpe?.susanoo ? `${L.golpe.susanoo}#${L.golpe.evento}` : L.estado === 'defesa' ? 'escudo' : 'parado';
  if (quer === s.quer) return;   // tira de uma vez (escudo, corte...) fica no último quadro até o estado mudar
  s.quer = quer;
  const k = animSusanoo(L, quer.split('#')[0], s.pre) || animSusanoo(L, 'parado', s.pre) || animSusanoo(L, 'parado');
  if (k) spr.play(k);
}

export function fimSusanoo(L, quieto = false) {
  const s = L.susanoo;
  if (!s) return;
  L.susanoo = null;
  if (s.gr) {
    if (quieto) s.gr.destroy();
    else desvanecer(L.scene, [s.gr], { duracao: 250 });
    return;
  }
  const sumir = !quieto && (animSusanoo(L, 'sumir', s.pre) || animSusanoo(L, 'sumir'));
  if (sumir) { s.spr.play(sumir); s.spr.once('animationcomplete', () => s.spr.destroy()); }
  else if (quieto) s.spr.destroy();
  else desvanecer(L.scene, [s.spr], { duracao: 250 });
}

/** Defesa de frente com o Susanoo ligado: devolve a config do escudo de Yata e cobra o chakra do bloqueio, ou null. */
export function yataBloqueia(L) {
  const y = L.susanoo && L.modos.estado()?.modo.susanoo?.yata;
  if (!y || L.chakra < (y.custo ?? 4)) return null;
  L.chakra -= y.custo ?? 4;
  L.emitirChakra();
  return y;
}
