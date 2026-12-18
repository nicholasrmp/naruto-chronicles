// FRENTE PERSONAGENS (Frente 4) — técnicas do Kakashi (Lote 21, docs/SPEC_kakashi_moveset.md): projétil que persegue (Raijū Tsuiga), lobo e dragão d'água
// (formas de projétil em código), cabo elétrico do Raiden, clone explosivo, cães do Ninken, corpo enterrado, Cópia (Sharingan) e o vórtice do Kamui.
// Funções pequenas chamadas por Lutador.js / Projetil.js / Modos.js; os campos estão descritos no fim do arquivo e em docs/CONTRATOS.md §1.2 (Lote 21).
// Tudo o que cria entidade a põe em `L.projeteis` com `entidade: true` (limparCombate: morte, fim da fase, troca e destruir apagam sem efeito),
// fora de `scene.inimigos` e de qualquer lista de alvo: são só desenho + regras próprias.
import { bus, EV } from '../core/EventBus.js';
import { PROF, QPS } from '../core/constantes.js';
import { subEvento } from './Acertos.js';
import { tremer, tocarFx, temFx, animFx, soltarCorvos } from './efeitos.js';
import { ligarDistorcao, ajustarDistorcao, desligarDistorcao } from './KamuiDistorcao.js';

const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2.2);   // profundidade pesa mais (faixa estreita)
const inimigoVivo = (L, a) => a !== L && a?.status && a.vivo && !a.removido && a.equipe !== L.equipe;
const noChao = (scene, y) => { const ch = scene.chao; return ch ? Math.min(ch.yMax, Math.max(ch.yMin, y)) : y; };

// Golpe com técnica instantânea do Kakashi no tique `inicio` (Lutador.tecnicaInstantanea): clone explosivo e Kamui.
export const temTecnicaKk = (g) => !!(g.cloneExplosivo || g.kamui);

// ---------- Projétil que persegue (`projetil.persegue`) ----------
// `persegue: { giro (graus/s, 240), alcanceBusca (320), atraso (6 quadros) }`: depois do `atraso` vira (no máx. `giro`°/s) para o inimigo vivo mais próximo
// (em x/y); sem alvo segue reto. Chamado por Projetil.atualizar antes de andar; a velocidade (módulo) não muda.
const PERSEGUE = { giro: 240, alcanceBusca: 320, atraso: 6 };
// Campos extras de `persegue` (Yasaka Magatama do Itachi, 2026-12-08): `alvosDiferentes: true` = trava num alvo e prefere quem nenhum outro projétil
// do mesmo golpe está mirando; `desceAte: N` = o z (só visual) desce até N px acima dos pés do alvo ao longo do caminho que falta.
// `mira: "reta"` (Kage Shuriken, 2026-12-08): ao achar o alvo depois do `atraso`, aponta UMA vez em linha reta para onde ele está e não curva mais (sem orbitar).
const persegueValido = (P, a) => inimigoVivo(P.dono, a) && a.estado !== 'caido' && !(a.invencivel > 0);   // não persegue quem já caiu nem quem está invencível

export function perseguir(P, dt, alvos) {
  const c = { ...PERSEGUE, ...P.p.persegue };
  P.tq = (P.tq ?? 0) + dt * QPS;
  if (P.tq < c.atraso || P.mirou) return;
  let alvo = c.alvosDiferentes && P.alvoP && persegueValido(P, P.alvoP) ? P.alvoP : null;
  if (!alvo) {
    const tomados = c.alvosDiferentes ? new Set((P.dono.projeteis || []).filter((o) => o !== P && o.vivo && o.golpe?.nome === P.golpe?.nome && o.alvoP).map((o) => o.alvoP)) : null;
    let dm = c.alcanceBusca, livre = null, dl = c.alcanceBusca;
    for (const a of alvos) {
      if (!persegueValido(P, a)) continue;
      const k = dist(a, P);
      if (k <= dm) { dm = k; alvo = a; }
      if (tomados && !tomados.has(a) && k <= dl) { dl = k; livre = a; }
    }
    if (livre) alvo = livre;
    if (c.alvosDiferentes) P.alvoP = alvo;
  }
  const v = Math.hypot(P.vx, P.vy) || 1;
  if (c.desceAte != null) {   // desce rumo ao peito do alvo (sem alvo: até essa altura no que falta do alcance)
    const zA = (alvo ? (alvo.z ?? 0) : P.zBase ?? 0) + c.desceAte;
    const falta = alvo ? Math.hypot(alvo.x - P.x, alvo.y - P.y) : Math.max(1, (P.alcance ?? 240) - (P.percorrido ?? 0)), passo = v * dt;
    P.z += (zA - P.z) * Math.min(1, passo / Math.max(falta, passo));
  }
  if (!alvo) return;
  if (c.mira === 'reta') {
    const d = Math.hypot(alvo.x - P.x, alvo.y - P.y) || 1;
    P.vx = (alvo.x - P.x) / d * v; P.vy = (alvo.y - P.y) / d * v; P.mirou = true;
    P.olhar = Math.sign(P.vx) || P.olhar;
    return;
  }
  const ang = Math.atan2(P.vy, P.vx);
  let dif = Math.atan2(alvo.y - P.y, alvo.x - P.x) - ang;
  dif = Math.atan2(Math.sin(dif), Math.cos(dif));
  const max = c.giro * Math.PI / 180 * dt, novo = ang + Math.max(-max, Math.min(max, dif));
  P.vx = Math.cos(novo) * v; P.vy = Math.sin(novo) * v;
  P.olhar = Math.sign(P.vx) || P.olhar;
}

// ---------- Formas de projétil em código: lobo de raio e dragão d'água ----------
// `g` já vem limpo (Graphics do projétil). A cabeça fica em (x, y - z); o corpo é uma fila de círculos para trás, ondulando de lado.
export function desenharForma(P, g) {
  const px = Math.round(P.x), py = Math.round(P.y - (P.z ?? 0));
  const v = Math.hypot(P.vx, P.vy) || 1, ux = P.vx / v, uy = P.vy / v, nx = -uy, ny = ux, t = P.percorrido ?? 0, r = P.raio;
  if (P.forma === 'lobo') {
    for (let i = 9; i >= 1; i--) {   // cauda de raio: vai afinando e tremendo
      const o = Math.sin(t * 0.5 + i * 1.1) * 2.2, x = px - ux * i * 5 + nx * o, y = py - uy * i * 5 + ny * o, rr = Math.max(1, r * (0.95 - i * 0.085));
      g.fillStyle(0x2f8dff, 0.55).fillCircle(Math.round(x), Math.round(y), Math.round(rr + 1));
      g.fillStyle(0xbfeaff, 0.9).fillCircle(Math.round(x), Math.round(y), Math.max(1, Math.round(rr * 0.6)));
    }
    g.fillStyle(0x4fb8ff, 0.95).fillCircle(px, py, r);                                  // cabeça
    g.fillStyle(0xffffff, 1).fillCircle(Math.round(px + ux * 2), Math.round(py + uy * 2), Math.round(r * 0.55));
    g.fillStyle(0xffffff, 1).fillTriangle(Math.round(px + ux * r * 1.7), Math.round(py + uy * r * 1.7),   // focinho
      Math.round(px + ux * r * 0.4 + nx * r * 0.55), Math.round(py + uy * r * 0.4 + ny * r * 0.55), Math.round(px + ux * r * 0.4 - nx * r * 0.55), Math.round(py + uy * r * 0.4 - ny * r * 0.55));
    for (const s of [-1, 1]) g.fillStyle(0x9fe6ff, 1).fillTriangle(Math.round(px - ux * 1 + nx * s * r * 0.9), Math.round(py - uy * 1 + ny * s * r * 0.9),   // orelhas
      Math.round(px - ux * 4 + nx * s * r * 0.5), Math.round(py - uy * 4 + ny * s * r * 0.5), Math.round(px - ux * 6 + nx * s * r * 1.5), Math.round(py - uy * 6 + ny * s * r * 1.5));
    const sem = Math.floor((P.tq ?? t) / 2);
    for (let k = 0; k < 5; k++) {   // faíscas que mudam a cada 2 quadros
      const a = ((sem * 41 + k * 67) % 360) * Math.PI / 180, d = r + 2 + (k % 3) * 3;
      g.lineStyle(1, k % 2 ? 0xffffff : 0x9fe6ff, 1).lineBetween(Math.round(px + Math.cos(a) * r * 0.6), Math.round(py + Math.sin(a) * r * 0.6), Math.round(px + Math.cos(a) * d), Math.round(py + Math.sin(a) * d));
    }
    return;
  }
  // dragao_agua: corpo ondulante azul com cabeça e respingos para trás
  const N = 12;
  for (let i = N; i >= 1; i--) {
    const o = Math.sin(t * 0.22 - i * 0.75) * r * 0.45, x = px - ux * i * 7 + nx * o, y = py - uy * i * 7 + ny * o, rr = Math.max(3, r * (0.45 + 0.4 * (1 - i / N)));
    g.fillStyle(0x1f5fb4, 0.9).fillCircle(Math.round(x), Math.round(y), Math.round(rr));
    g.fillStyle(0x4fa8ff, 0.95).fillCircle(Math.round(x), Math.round(y - 1), Math.max(2, Math.round(rr * 0.7)));
    if (i % 3 === 0) g.fillStyle(0xd6f0ff, 0.9).fillCircle(Math.round(x - 1), Math.round(y - 2), 1);
  }
  g.fillStyle(0x1f5fb4, 1).fillCircle(px, py, r);                                          // cabeça
  g.fillStyle(0x6fc0ff, 1).fillCircle(px, py - 1, Math.round(r * 0.78));
  g.fillStyle(0x6fc0ff, 1).fillTriangle(Math.round(px + ux * r * 1.5), Math.round(py + uy * r * 1.5), Math.round(px + nx * r * 0.7), Math.round(py + ny * r * 0.7), Math.round(px - nx * r * 0.7), Math.round(py - ny * r * 0.7));
  g.fillStyle(0xffffff, 1).fillRect(Math.round(px + ux * r * 0.3 + nx * r * 0.3), Math.round(py + uy * r * 0.3 + ny * r * 0.3 - 1), 2, 2);   // olho
  for (const s of [-1, 1]) g.fillStyle(0xd6f0ff, 1).fillTriangle(Math.round(px - ux * 2 + nx * s * r * 0.7), Math.round(py - uy * 2 + ny * s * r * 0.7),   // chifres de água
    Math.round(px - ux * 7 + nx * s * r * 0.9), Math.round(py - uy * 7 + ny * s * r * 0.9), Math.round(px - ux * 5 + nx * s * r * 1.6), Math.round(py - uy * 5 + ny * s * r * 1.6));
  for (let k = 0; k < 7; k++) {   // respingos
    const d = (k * 11 + (t % 11)), lado = k % 2 ? 1 : -1, x = px - ux * d + nx * lado * (r * 0.9 + (k % 3) * 3), y = py - uy * d + ny * lado * (r * 0.9 + (k % 3) * 3) + (k % 3);
    g.fillStyle(0xd6f0ff, 0.85 - k * 0.08).fillCircle(Math.round(x), Math.round(y), k % 3 === 0 ? 2 : 1);
  }
}

// ---------- Cabo elétrico do Raiden (`cabo: { pontos? }`) ----------
// Raio entre a mão do dono e a do clone do `cruzamento` (modelo antigo: entre o dono e o `ajudante`, antes do quadro `cabo.ate`). Com a folha `fx:cabo_raio` (laço) são sprites de origem (0, 0.5)
// na mão, girados até o ajudante e NUNCA esticados: distância menor que a largura do quadro (112) corta com `setCrop`; maior repete sprites de 112 em fila (o último cortado).
// `L.caboSpr` é o primeiro; `L.caboMais`, os demais. Sem a folha, a linha tremendo em código (`caboGr`).
function apagarCaboSpr(L) {
  L.caboSpr?.destroy(); L.caboSpr = null;
  for (const sp of L.caboMais || []) sp.destroy();
  L.caboMais = [];
}

// Ponto de uma tira por quadro (`brilho.pontos`, `cabo.pontos`): lista = { "<anim>": [[x, y] | null, ...] } em coordenadas do quadro 192x136 (centro x = 96, chão y = 132); mesma conversão
// dos olhos: x = xRef + olhar·(px − 96), y = yPe − (132 − py) (× escala). `spr` é o sprite da tira (corpo ou clone). Devolve undefined se a anim não tem lista (quem chama usa o ponto
// fixo), null se o quadro é null/ausente (não desenhar) ou [x, y].
export function pontoDeTira(spr, lista, xRef, yPe, olhar, esc = 1) {
  const nome = spr?.anims?.currentAnim?.key.split(':')[1]?.split('#')[0], arr = nome && lista?.[nome];
  if (!arr) return undefined;
  const p = arr[Number(spr.frame?.name)];
  return p ? [xRef + olhar * (p[0] - 96) * esc, yPe - (132 - p[1]) * esc] : null;
}

// Pontas do cabo: com o golpe `cruzamento` (Raiden novo) são as mãos do dono e do clone; no modelo antigo (`ajudante`), o dono e o ajudante.
function pontasCabo(L) {
  if (L.estado !== 'golpe' || !L.golpe?.cabo) return null;
  const cz = L.golpe.cruzamento ? L.projeteis.find((p) => p.cruzamento && p.vivo) : null;
  if (cz) return cz.pontasCabo();
  const aj = L.quadros < (L.golpe.cabo.ate ?? 40) ? L.projeteis.find((p) => p.ajudante && p.vivo) : null;
  if (!aj) return null;
  const o = L.olhar;
  return { x0: Math.round(L.x + o * 12), y0: Math.round(L.y - L.z - 36), x1: Math.round(aj.x - o * 8), y1: Math.round(aj.y - 36) };
}

export function desenharCabo(L) {
  const pt = pontasCabo(L);
  if (!pt) { L.caboGr?.clear(); apagarCaboSpr(L); return; }
  const { x0, y0, x1, y1 } = pt;
  if (temFx(L.scene, 'fx:cabo_raio')) {
    L.caboGr?.clear();
    const fw = L.scene.textures.getFrame('fx:cabo_raio', 0).width, fh = L.scene.textures.getFrame('fx:cabo_raio', 0).height;
    const d = Math.max(2, Math.hypot(x1 - x0, y1 - y0)), n = Math.ceil(d / fw), rot = Math.atan2(y1 - y0, x1 - x0), cs = Math.cos(rot), sn = Math.sin(rot);
    if (!L.caboSpr?.active) L.caboSpr = tocarFx(L.scene, 'fx:cabo_raio', x0, y0, { laco: true });
    L.caboMais = L.caboMais || [];
    while (L.caboMais.length < n - 1) L.caboMais.push(tocarFx(L.scene, 'fx:cabo_raio', x0, y0, { laco: true }));
    while (L.caboMais.length > n - 1) L.caboMais.pop().destroy();
    [L.caboSpr, ...L.caboMais].forEach((sp, i) => {
      sp.setOrigin(0, 0.5).setPosition(Math.round(x0 + cs * fw * i), Math.round(y0 + sn * fw * i)).setCrop(0, 0, Math.min(fw, d - fw * i), fh)
        .setRotation(rot).setFlipY(x1 < x0).setDepth(PROF.LUTADORES + L.y + 1);   // para a esquerda o ângulo passa de 90°: flipY mantém o raio "de pé"
    });
    return;
  }
  if (!L.caboGr) L.caboGr = L.scene.add.graphics();
  const g = L.caboGr.clear().setDepth(PROF.LUTADORES + L.y + 1);
  const sem = Math.floor(L.relogio / 2), N = 9;
  for (const [cor, esp, amp] of [[0x4fb8ff, 3, 4], [0xffffff, 1, 3]]) {
    g.lineStyle(esp, cor, 1).beginPath().moveTo(x0, y0);
    for (let k = 1; k < N; k++) {
      const f = k / N, j = (((sem * 13 + k * 29) % 7) - 3) / 3 * amp;
      g.lineTo(Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f + j));
    }
    g.lineTo(x1, y1).strokePath();
  }
  g.fillStyle(0x9fe6ff, 0.8).fillCircle(x0, y0, 3).fillCircle(x1, y1, 3);
}

// ---------- Raiden (`cruzamento`) ----------
// `cruzamento: { distancia (= golpe.avanco, 140), profundidade (24), margem (28), alturaMax (70) }` + `cabo: { pontos? }` (+ `avanco` / `avancoExato` do golpe: o dono corre `distancia` px
// para a frente durante o `ativo`). Entidade criada no começo do golpe (Lutador.usarGolpe): um CLONE (sprite do dono, mesma tira) nasce em fumaça `distancia` px à FRENTE do dono,
// virado para trás, e corre `distancia` px no sentido oposto: os dois se cruzam no meio. O cabo (fx:cabo_raio, cortado/repetido; ver desenharCabo) liga a mão do dono à do clone
// (`cabo.pontos.<anim>[quadro]` na mesma conversão dos olhos; sem a lista, ponto fixo atrás do quadril: x − 20, 50 acima do chão). Durante o `ativo`, todo inimigo (não aliado)
// entre os dois corpos, a no máx. `profundidade` em y e a `margem` px de um deles (o corpo que passa por cima dele), leva UM acerto (sub-evento `:c<n>`, dano = dano × acertos
// antigos, derruba, status do golpe). O clone some em fumaça no fim do ativo (ou sem efeito se o golpe for interrompido / limparCombate).
const CRUZ = { distancia: 140, profundidade: 24, margem: 28, alturaMax: 70 };
class Cruzamento {
  constructor(L, g) {
    const s = L.scene, d = L.def.desenho || {};
    this.dono = L; this.scene = s; this.golpe = g; this.c = { ...CRUZ, distancia: g.avanco ?? CRUZ.distancia, ...g.cruzamento }; this.vivo = true; this.entidade = true; this.cruzamento = true;
    // Não nascer fora da tela: a distância vira o espaço livre à frente (borda da câmera / chão, ver limitesX), no mín. `distanciaMin`; `g` é a cópia do golpe
    // (usarGolpe), então o dono corre a mesma distância (avancoExato lê g.avanco).
    const [lo, hi] = L.limitesX ? L.limitesX() : [-Infinity, Infinity], livre = L.olhar > 0 ? hi - L.x : L.x - lo;
    if (livre < this.c.distancia) { this.c.distancia = Math.max(this.c.distanciaMin ?? 60, Math.round(livre)); if (g.avanco !== undefined) g.avanco = this.c.distancia; }
    this.olhar = L.olhar; this.xi = L.x + L.olhar * this.c.distancia; this.x = this.xi; this.y = L.y; this.n = 0; this.acertados = new Set(); this.esq = !!d.olhaEsquerda;
    const chave = L.resolverAnim(g.anim || 'raiden');
    if (chave) { this.sprite = s.add.sprite(this.x, this.y, s.anims.get(chave).frames[0].textureKey).setOrigin(d.origemX ?? 0.5, d.origemY ?? 1).setScale(d.escala ?? 1); this.sprite.play(chave); }
    else this.sprite = s.add.rectangle(this.x, this.y, 22, 54, Phaser.Display.Color.HexStringToColor(L.def.cor || '#ff8c1a').color, 0.85).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    L.fumaca(this.x, this.y - 22, { depth: PROF.LUTADORES + L.y - 0.5, escala: 0.8 });
    this.posicionar();
  }

  fracao() { const L = this.dono, g = this.golpe; return Math.min(1, Math.max(0, (L.quadros - g.inicio) / g.ativo)); }

  posicionar() {
    this.x = this.xi - this.olhar * this.c.distancia * this.fracao();
    this.y = this.dono.y;
    const s = this.sprite;
    s.setPosition(Math.round(this.x), Math.round(this.y - this.dono.z)).setDepth(PROF.LUTADORES + this.y - 0.1);
    if (s.setFlipX) s.setFlipX(-this.olhar < 0 ? !this.esq : this.esq);   // virado para o dono (para trás)
  }

  pontasCabo() {
    const L = this.dono, lista = this.golpe.cabo?.pontos, yL = L.y - L.z, yC = this.y - L.z;
    const pk = L.temSprite ? pontoDeTira(L.corpo, lista, L.x, yL, L.olhar, L.def.desenho?.escala ?? 1) : undefined, pc = this.sprite.anims ? pontoDeTira(this.sprite, lista, this.x, yC, -L.olhar, L.def.desenho?.escala ?? 1) : undefined;
    const k = pk || [L.x - L.olhar * 20, yL - 50], c = pc || [this.x + L.olhar * 20, yC - 50];   // ponto fixo: atrás do quadril de cada um
    return { x0: Math.round(k[0]), y0: Math.round(k[1]), x1: Math.round(c[0]), y1: Math.round(c[1]) };
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono, g = this.golpe;
    if (!L.vivo || L.removido || L.vida <= 0 || L.estado !== 'golpe' || L.golpe !== g) { this.destruir(); return; }
    if (L.quadros >= g.inicio + g.ativo) { L.fumaca(this.x, this.y - 22, { depth: PROF.LUTADORES + L.y - 0.5, escala: 0.8 }); this.destruir(); return; }   // some em fumaça
    this.posicionar();
    if (L.quadros >= g.inicio) this.acertar(alvos || []);
  }

  acertar(alvos) {
    const L = this.dono, g = this.golpe, c = this.c, lo = Math.min(L.x, this.x), hi = Math.max(L.x, this.x);
    for (const a of alvos) {
      if (a === L || !a.vivo || a.removido || this.acertados.has(a) || (a.equipe !== undefined && a.equipe === L.equipe)) continue;
      if (Math.abs(a.y - this.y) > c.profundidade || Math.abs((a.zAcerto ?? a.z ?? 0) - L.z) > c.alturaMax || a.x < lo - 8 || a.x > hi + 8) continue;
      if (Math.abs(a.x - L.x) > c.margem && Math.abs(a.x - this.x) > c.margem) continue;   // só quando um dos corpos passa por cima dele
      const gg = { ...g, acertos: undefined, intervaloAcerto: undefined, avanco: undefined, dano: g.dano * (g.acertos || 3), derruba: true, evento: subEvento(g, 'c' + (this.n + 1)).evento };
      const r = a.receberGolpe(L, gg);
      if (!r) continue;
      this.acertados.add(a); this.n++;
      if (r === 'kawarimi') continue;
      L.contarAcerto?.(gg, a); a.aplicarPausa?.(g.pausa ?? 4);
    }
  }

  destruir() { this.vivo = false; this.sprite?.destroy(); this.sprite = null; }
}

export function criarCruzamento(L, g) { L.projeteis.push(new Cruzamento(L, g)); }

// ---------- Clone explosivo (Raiton Kage Bunshin) ----------
// `cloneExplosivo: { atraso (quadros), explode: { raio, dano, empurrao, status? } }`: no tique `inicio` deixa uma cópia do sprite do dono no ponto de partida
// (`golpeX0/golpeY0`), sem colisão e fora das listas de alvo; ela pisca e, depois de `atraso` quadros, explode (sub-evento `:ce`): quem está no raio leva o acerto.
class CloneExplosivo {
  constructor(L, g, c) {
    const s = L.scene, k = L.corpo;
    this.dono = L; this.scene = s; this.golpe = g; this.c = c; this.vivo = true; this.entidade = true; this.cloneExplosivo = true;
    this.x = L.golpeX0 ?? L.x; this.y = L.golpeY0 ?? L.y; this.z = L.z; this.q = 0;
    this.obj = L.temSprite
      ? s.add.sprite(this.x, this.y - this.z, k.texture.key, k.frame.name).setOrigin(k.originX, k.originY).setScale(k.scaleX, k.scaleY).setFlipX(k.flipX)
      : s.add.rectangle(this.x, this.y - this.z, k.width, k.height, k.fillColor).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    if (this.obj.setTint) this.obj.setTint(0xcfe8ff); else this.obj.setFillStyle(0xcfe8ff);
    // `cloneExplosivo.aura: { chave, escala? }` (Kakashi, rodada 2): folha em laço (âncora base) na frente do clone, acompanhando-o até explodir
    if (c.aura?.chave) this.fxAura = tocarFx(s, c.aura.chave, this.x, this.y - this.z, { ancora: 'base', laco: true, escala: c.aura.escala ?? 1, flipX: L.olhar < 0 });
    this.desenhar();
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono;
    if (!L.vivo || L.removido || L.vida <= 0) { this.destruir(); return; }
    this.q += dt * QPS;
    if (this.q >= this.c.atraso) { this.explodir(alvos); return; }
    this.desenhar();
  }

  desenhar() {
    const falta = this.c.atraso - this.q, ritmo = falta < 10 ? 2 : 4;   // pisca mais rápido perto de explodir
    this.obj.setPosition(Math.round(this.x), Math.round(this.y - this.z)).setDepth(PROF.LUTADORES + this.y - 0.2).setAlpha(Math.floor(this.q / ritmo) % 2 ? 0.45 : 0.9);
    this.fxAura?.setPosition(Math.round(this.x), Math.round(this.y - this.z)).setDepth(PROF.LUTADORES + this.y + 0.3);
  }

  explodir(alvos) {
    const L = this.dono, e = this.c.explode ?? {}, raio = e.raio ?? 60, s = this.scene;
    const g = { nome: `${this.golpe.nome}:clone`, dano: e.dano ?? 50, derruba: true, quebraDefesa: true, empurrao: e.empurrao ?? 30, pausa: e.pausa ?? 6, tremor: e.tremor ?? 0.012,
      elemento: this.golpe.elemento, tipoDano: 'jutsu', status: e.status, ganhoChakra: 0, evento: subEvento(this.golpe, 'ce').evento };
    const centro = { x: this.x, y: this.y, z: 0, olhar: L.olhar, def: L.def, equipe: L.equipe, indice: L.indice, id: L.id, dono: L };
    for (const a of alvos || []) {
      if (!a.vivo || a === L || (a.equipe !== undefined && a.equipe === L.equipe)) continue;
      const dx = a.x - this.x, dy = (a.y - this.y) * 2.2;
      if (dx * dx + dy * dy > raio * raio || Math.abs((a.zAcerto ?? a.z ?? 0) - this.z) > 70) continue;
      const r = a.receberGolpe(centro, g);
      if (r && r !== 'kawarimi') { L.contarAcerto?.(g, a); a.aplicarPausa?.(g.pausa); }
    }
    const x = Math.round(this.x), y = Math.round(this.y - this.z - 24);
    if (e.corvos) soltarCorvos(s, x, y - 16, e.corvos, L.olhar || 1, { abertura: 1.4, distancia: 110 });   // `explode.corvos`: N corvos em leque (Karasu Bunshin)
    const fxE = e.fx ?? 'fx:explosao';   // `cloneExplosivo.explode.fx` (Itachi: fx:corvos_explosao, âncora base no pé), `fxEscala`
    if (!tocarFx(s, fxE, x, e.fx ? Math.round(this.y - this.z) : y, { escala: e.fxEscala, flipX: L.olhar < 0 })) {
      for (const [cor, k] of [[0x4fb8ff, 0.7], [0xffffff, 0.4]]) {
        const c = s.add.circle(x, y, raio * k, cor, 0.85).setDepth(PROF.EFEITOS);
        s.tweens.add({ targets: c, scale: 2.2, alpha: 0, duration: 260, onComplete: () => c.destroy() });
      }
    }
    tremer(s, 140, g.tremor);
    this.destruir();
  }

  destruir() { this.vivo = false; this.obj?.destroy(); this.obj = null; this.fxAura?.destroy(); this.fxAura = null; }
}

export function criarCloneExplosivo(L, g) {
  L.projeteis.push(new CloneExplosivo(L, g, { atraso: 24, ...g.cloneExplosivo }));
}

// ---------- Ninken (`prisao.visual: "ninken"`) ----------
// Mesma seleção da prisão da Kin (até `max` inimigos à frente, dx ≥ −8 até `alcance`, |dy| ≤ 40), mas só um acerto (sub-evento `:g<i>`, sem 2ª rajada) e, no lugar do
// anel de agulhas, cães ninja saindo do chão e mordendo o alvo durante `quadros` (50). O status do golpe (amarrado) é do próprio acerto.
// Com a folha `fx:ninken` (56x48, 6 quadros, 10 fps, âncora base) é UM sprite por alvo, com o pé no pé do alvo, do lado do dono e virado para o alvo: toca q0–q4, SEGURA o q4
// enquanto o alvo continuar `amarrado` (chefe, que só fica lento, não prende: solta ao fim do q4) e então toca o q5 e some. Sem a folha: desenho em código por `quadros`.
const NINKEN_QPQ = 6, NINKEN_TETO = 900;   // 10 fps = 6 quadros do jogo por quadro da folha; teto de segurança. Nº de quadros da folha lido da textura (último = soltar; penúltimo = segura)
const quadrosFolha = (scene, chave) => Math.max(1, scene.textures.get(chave).frameTotal - 1);
class Caes {
  constructor(L, alvo, c, i) {
    this.dono = L; this.alvo = alvo; this.scene = L.scene; this.vivo = true; this.entidade = true; this.ninken = true;
    this.x = alvo.x; this.y = alvo.y; this.z = 0; this.q = 0; this.max = c.quadros ?? 50; this.i = i;
    this.folha = temFx(this.scene, 'fx:ninken'); this.solto = null;
    if (this.folha) { this.nq = quadrosFolha(this.scene, 'fx:ninken'); this.morde = (this.nq - 1) * NINKEN_QPQ; }
    this.obj = this.folha ? this.scene.add.sprite(0, 0, 'fx:ninken', 0).setOrigin(0.5, 1) : this.scene.add.graphics();
    if (this.folha) this.posicionar(0);
    const px = Math.round(alvo.x - L.olhar * 14);   // "puf": o cão surge numa fumaça grande (fx:fumaca_grande, âncora base; reserva: fx:fumaca)
    if (!tocarFx(this.scene, 'fx:fumaca_grande', px, Math.round(alvo.y), { depth: PROF.LUTADORES + alvo.y + 0.2, escala: 0.5 })) L.fumaca(px, Math.round(alvo.y - 20), { depth: PROF.LUTADORES + alvo.y + 0.2, escala: 0.7 });
  }

  posicionar(quadro) {
    const a = this.alvo, o = this.dono.olhar;
    this.obj.setFrame(quadro).setPosition(Math.round(a.x - o * 14), Math.round(a.y)).setFlipX(o < 0).setDepth(PROF.LUTADORES + a.y + 0.1);   // do lado do dono, olhando para o alvo
  }

  atualizarFolha(dt) {
    const a = this.alvo;
    this.q += dt * QPS;
    if (this.q >= NINKEN_TETO || !this.dono.vivo || this.dono.removido || !a.vivo || a.removido) { this.destruir(); return; }
    if (this.solto === null && this.q >= this.morde && !a.status.tem('amarrado')) this.solto = 0;   // a prisão acabou (ou nunca houve): solta
    if (this.solto !== null) {
      this.solto += dt * QPS;
      if (this.solto >= NINKEN_QPQ) { this.destruir(); return; }
      this.posicionar(this.nq - 1); return;
    }
    this.posicionar(Math.min(this.nq - 2, Math.floor(this.q / NINKEN_QPQ)));
  }

  atualizar(dt) {
    if (!this.vivo) return;
    if (this.folha) { this.atualizarFolha(dt); return; }
    const a = this.alvo;
    this.q += dt * QPS;
    if (this.q >= this.max || !this.dono.vivo || this.dono.removido || !a.vivo || a.removido) { this.destruir(); return; }
    this.x = a.x; this.y = a.y;
    const g = this.obj.clear().setDepth(PROF.LUTADORES + this.y + 1), sobe = Math.min(1, this.q / 8), sai = this.q > this.max - 8 ? (this.max - this.q) / 8 : 1;
    const cx = Math.round(this.x), cy = Math.round(this.y);
    g.fillStyle(0x6a4a2a, 0.9 * sai).fillEllipse(cx, cy + 1, 40, 8);   // terra revirada
    for (let k = 0; k < 3; k++) {
      const lado = k === 1 ? 0 : (k === 0 ? -1 : 1), ox = cx + lado * 11, oy = cy - (k === 1 ? 26 : 12 + k * 3) * sobe + (this.max - this.q < 8 ? 6 : 0), s = lado || 1;
      g.fillStyle(0x3a3f4d, sai).fillEllipse(ox, oy + 4, 11, 8);                                   // corpo
      g.fillStyle(0x4a505e, sai).fillCircle(ox + s * 3, oy - 1, 4);                                // cabeça
      g.fillStyle(0x4a505e, sai).fillTriangle(ox + s * 2, oy - 4, ox + s * 4, oy - 4, ox + s * 3, oy - 8);   // orelha
      g.fillStyle(0xe8edf7, sai).fillTriangle(ox + s * 6, oy, ox + s * 8, oy + 3, ox + s * 5, oy + 3);       // presas
      g.fillStyle(0xffd23e, sai).fillRect(ox + s * 4, oy - 2, 1, 1);
    }
  }

  destruir() { this.vivo = false; this.obj?.destroy(); this.obj = null; }
}

export function iniciarNinken(L, g) {
  const p = { alcance: 260, max: 4, quadros: 50, ...g.prisao };
  for (const c of L.projeteis) if (c.ninken && c.vivo) c.destruir();   // um conjunto por dono
  const alvos = L.alvosCache.filter((a) => {
    const dx = (a.x - L.x) * L.olhar;
    return inimigoVivo(L, a) && dx >= -8 && dx <= p.alcance && Math.abs(a.y - L.y) <= 40;
  }).sort((a, b) => dist(a, L) - dist(b, L)).slice(0, p.max);
  alvos.forEach((a, i) => {   // sem alvo: sai sem efeito (o custo já foi gasto)
    const gg = { ...g, prisao: undefined, imagens: undefined, derruba: false, lanca: undefined, evento: `${g.evento}:g${i + 1}` };
    const r = a.receberGolpe(L, gg);
    if (!r || r === 'kawarimi') return;
    L.contarAcerto?.(gg, a); a.aplicarPausa?.(gg.pausa ?? 3);
    L.projeteis.push(new Caes(L, a, p, i + 1));
  });
}

// ---------- Corpo enterrado (status `enterrado`) ----------
// O corpo afunda até a cintura (recorte de baixo para cima + desce) com um monte de terra no pé; ao acabar volta ao normal. Chamado por Lutador.desenhar.
export function desenharEnterrado(L) {
  const c = L.corpo;
  if (!c?.active) return;
  if (L.status.tem('enterrado')) {
    L.enterradoOn = true;
    const u = 0.5;
    if (L.temSprite && c.frame) { const h = c.frame.height; c.setCrop(0, 0, c.frame.width, Math.max(1, Math.round(h * (1 - u)))).setPosition(c.x, Math.round(c.y + h * u * c.scaleY)); }
    else c.setAlpha(0.5);
    L.sombra?.setAlpha(0.15);
    if (!L.terraGr) L.terraGr = L.scene.add.graphics();
    const x = Math.round(L.x), y = Math.round(L.y);
    L.terraGr.clear().setDepth(PROF.LUTADORES + L.y + 0.5).fillStyle(0x4a3220, 1).fillEllipse(x, y, 30, 9).fillStyle(0x6a4a2a, 1).fillEllipse(x, y - 1, 24, 6);
  } else if (L.enterradoOn) {
    L.enterradoOn = false;
    if (L.temSprite) c.setCrop(); else c.setAlpha(1);
    L.sombra?.setAlpha(0.35);
    L.terraGr?.destroy(); L.terraGr = null;
  }
}

// ---------- Cópia (passiva "Ninja Copiador") ----------
// `passiva.copia: { acrescimoCusto (0.2) }`. Com Sharingan/Mangekyō ligado, a defesa precisa (o Kawarimi do jogador) contra golpe ninjutsu compatível de um inimigo
// guarda uma cópia profunda do golpe em `L.copia` (a anterior some). `I+L` (usarCopia) dispara a cópia uma vez, pagando `custoChakra × (1 + acrescimoCusto)`.
// Compatível = tem `projetil`, `explode` ou `custoChakra > 0`, e não é `naoCopiavel`/`kekkeiGenkai`/`cla`, de secreto, de forma, invocação (`invocacao`, `serpenteGigante`,
// `clones` com `modo`) nem arremesso. Golpe físico puro não copia. Explosão chega sem `projetil`/`explode` (o projétil original já foi): a cópia vem do golpe de
// mesmo nome na ficha do atacante.
const VETADO = (x) => !!x && (x.naoCopiavel || x.kekkeiGenkai || x.cla || x.invocacao || x.serpenteGigante || x.clones?.modo || x.secretoId || x.tipo === 'arremesso');
const NINJUTSU = (x) => !!x && (!!x.projetil || !!x.explode || x.custoChakra > 0);

export function golpeCopiavel(atacante, g) {
  const dono = atacante.dono ?? atacante, ref = atacante.def?.golpes?.[g.nome];
  if (String(g.nome).startsWith('secreto:') || VETADO(g) || VETADO(ref)) return null;
  if (dono.forma?.golpes && g.nome in dono.forma.golpes) return null;                              // golpe de transformação
  if (dono.modos?.estado?.()?.modo.golpes && g.nome in dono.modos.estado().modo.golpes) return null;   // golpe de secreto de estado
  const base = NINJUTSU(g) ? g : NINJUTSU(ref) ? ref : null;
  if (!base) return null;
  return { base, nome: (ref && ref.nome) || base.nome || String(g.nome) };
}

export function tentarCopiar(L, atacante, g) {
  const cfg = L.defBase.passiva?.copia;
  if (!cfg || !L.modos.ativo('sharingan') || !atacante || atacante.equipe === L.equipe || !g) return false;
  const r = golpeCopiavel(atacante, g);
  if (!r) return false;
  const golpe = JSON.parse(JSON.stringify(r.base));
  delete golpe.evento; delete golpe.aviso; delete golpe.naAlvo; delete golpe.animAtraso;
  L.copia = { golpe, nome: r.nome, acrescimo: cfg.acrescimoCusto ?? 0.2 };
  if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto: `Copiado: ${r.nome}`, segundos: 1.4, indice: L.indice });
  return true;
}

const COPIA_SELO = 10, COPIA_TIRA = 34;   // quadros do golpe: selo no quadro 2 da tira `copia` (2 × 60 / 12) e duração da tira (5 quadros a 12 fps + 150 ms no quadro 2)

// `I+L`: usa a cópia uma vez. Sem cópia ou sem chakra: dica e nada. A anim é a do golpe copiado se o Kakashi a tiver, senão `copia` (pose de selo, cai em `jutsu`).
export function usarCopia(L) {
  if (L.ocupado || L.item?.tipo === 'pesado' || !L.vivo) return false;
  const dica = (texto) => { if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto, segundos: 0.8, indice: L.indice }); };
  if (!L.copia) { dica('Sem cópia'); return false; }
  const g = { ...L.copia.golpe }, base = g.custoChakra || 0;
  g.custoChakra = Math.round(base * (1 + L.copia.acrescimo));
  g.cooldown = 0;
  g.tipoDano = g.tipoDano ?? 'jutsu';
  g.nome = L.copia.nome;
  g.anim = g.anim && L.resolverAnim?.(g.anim) ? g.anim : 'copia';
  if (g.anim === 'copia') {   // tira própria `copia` (5 quadros a 12 fps, selo fechando no quadro 2, ~34 quadros): o golpe copiado só sai quando o selo fecha e a pose não é cortada
    g.inicio = Math.max(g.inicio ?? 0, COPIA_SELO);
    g.recuperacao = Math.max(g.recuperacao ?? 0, COPIA_TIRA - g.inicio - (g.ativo ?? 0));
  }
  if (!L.usarGolpe('copia', g)) return false;     // sem chakra: dica "Sem chakra!" já saiu e a cópia fica guardada
  L.copia = null;
  return true;
}

// ---------- Kamui ----------
// `kamui: { alcance (300), raio (90), quadros (100), puxa (140 px/s), acertos (6), dano (22) }` (golpe secreto do Kakashi, parado e com `superarmadura`).
// No tique `inicio` mira o inimigo vivo mais próximo à frente (≤ `alcance`, |dy| ≤ 60); sem alvo, o centro fica `alcance × 0,6` à frente. O vórtice (entidade) puxa
// quem está no `raio` (chefe × 0,3), dá `acertos` acertos de `dano` espalhados (sub-eventos `:k<n>`), absorve projétil inimigo que entra no raio (inclusive `atravessa`)
// e quebra objeto frágil de cenário. Comum que morre por ele é engolido (some girando para dentro, sem corpo; conta como derrotado). Chefe: só dano, nunca é
// engolido nem morre por ele (um acerto que o mataria é reduzido a `vida - 1`). Ao acabar o golpe o Mangekyō desliga (`encerra`, em Modos.js).
const KAMUI = { alcance: 300, raio: 90, quadros: 100, puxa: 140, acertos: 6, dano: 22 };
const PEITO = 45, RAIO_FX = 70, FORCA_FX = 6;   // altura do centro do efeito, raio visual da distorção (px) e ângulo máximo no centro (rad)

class Vortice {
  constructor(L, g, c, cx, cy) {
    this.dono = L; this.scene = L.scene; this.golpe = g; this.c = c; this.vivo = true; this.entidade = true; this.kamui = true;
    this.x = cx; this.y = cy; this.z = 0; this.q = 0; this.n = 0; this.fantasmas = [];
    this.fimFx = c.quadros;   // quadro em que a distorção termina de fechar (cresce se alguém é engolido tarde: o fantasma precisa do vórtice até chegar ao centro)
    // Visual, em ordem de preferência: (1) WebGL: distorção em espiral do cenário na câmera (KamuiDistorcao.js), sem sprite; (2) folha `fx:kamui` (reserva sem WebGL, sem achatar);
    // (3) espiral em código. O centro fica no PEITO do alvo (y − 45).
    this.fx = ligarDistorcao(this.scene);
    this.folha = !this.fx && temFx(this.scene, 'fx:kamui');
    if (this.folha) { this.nq = quadrosFolha(this.scene, 'fx:kamui'); this.larg = this.scene.textures.getFrame('fx:kamui', 0).width; }
    this.obj = this.fx ? null : this.folha ? this.scene.add.sprite(cx, cy - PEITO, 'fx:kamui', 0) : this.scene.add.graphics();
    this.desenhar();
  }

  proximo() { return 8 + Math.floor(this.n * this.c.quadros / this.c.acertos); }   // quadro do próximo acerto (o 1º em 8; o último em ~91 de 100)

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const L = this.dono, c = this.c;
    if (!L.vivo || L.removido || L.vida <= 0) { this.destruir(); return; }
    this.q += dt * QPS;
    if (this.q >= c.quadros && !this.fantasmas.length) { this.destruir(); return; }
    if (this.q < c.quadros) this.agir(dt, alvos || []);
    this.fantasmas = this.fantasmas.filter((f) => f.andar(dt));
    this.desenhar();
  }

  dentro(o, raio = this.c.raio) { return Math.hypot(o.x - this.x, (o.y - this.y) * 2.2) <= raio; }

  agir(dt, alvos) {
    const L = this.dono, c = this.c, ch = this.scene.chao;
    const inimigos = alvos.filter((a) => inimigoVivo(L, a));
    for (const a of inimigos) {                                  // puxa para o centro
      if (['ko', 'agarrado', 'montado'].includes(a.estado) || !this.dentro(a)) continue;
      const dx = this.x - a.x, dy = this.y - a.y, len = Math.hypot(dx, dy);
      if (len < 3) continue;
      const passo = Math.min(len, c.puxa * (a.chefe ? 0.3 : 1) * dt);
      a.x += dx / len * passo; a.y += dy / len * passo;
      if (ch) a.y = Math.min(ch.yMax, Math.max(ch.yMin, a.y));
    }
    for (const a of this.scene.inimigos || []) {                 // absorve projétil inimigo (com ou sem `atravessa`), inclusive de quem já está em KO
      if (a === L || a.removido || a.equipe === L.equipe) continue;
      for (const p of a.projeteis || []) {
        if (!p.vivo || !p.p || !p.golpe || p.entidade || p.invocacaoSapo || p.comando || p.barreira || p.sino || !this.dentro(p)) continue;
        this.fagulha(p.x, p.y - (p.z ?? 0));
        p.destruir();
      }
    }
    for (const a of alvos) {                                     // objeto frágil de cenário (ObjetosCenario) quebra
      if (a.equipe !== 'cenario' || !a.sist || !a.dados || !a.vivo || !this.dentro(a)) continue;
      a.receberGolpe({ x: this.x, y: this.y, z: 0, olhar: L.olhar, def: L.def, equipe: L.equipe, indice: L.indice, id: L.id }, { nome: 'Kamui', dano: 0, derruba: true, quebraDefesa: true, custoChakra: 1 });
    }
    while (this.n < c.acertos && this.q >= this.proximo()) {
      this.n++;
      for (const a of inimigos) if (!['ko', 'agarrado', 'montado'].includes(a.estado) && this.dentro(a)) this.acertar(a, this.n);
    }
  }

  acertar(a, n) {
    const L = this.dono, g = { nome: 'Kamui', dano: this.c.dano, derruba: false, empurrao: 0, atordoamento: 20, pausa: 3, ganhoChakra: 0, tipoDano: 'jutsu', evento: subEvento(this.golpe, 'k' + n).evento };
    const letal = a.vida - a.calcularDano(L, g) <= 0;
    if (letal && a.chefe) {                                      // chefe: o golpe letal vira dano até `vida - 1` (perde vida, nunca morre)
      if (a.vida <= 1) return;
      for (let i = 0; i < 8 && a.vida - a.calcularDano(L, g) <= 0; i++) g.dano = Math.max(0, Math.floor(g.dano * (a.vida - 1) / Math.max(1, a.calcularDano(L, g)) * 0.98));
      if (a.vida - a.calcularDano(L, g) <= 0) return;
      for (let i = 0; i < 60; i++) { const d0 = g.dano; g.dano = d0 + 1; if (a.vida - a.calcularDano(L, g) < 1) { g.dano = d0; break; } }   // sobe até deixar exatamente 1 de vida
    }
    const r = a.receberGolpe(L, g);
    if (!r || r === 'kawarimi') return;
    L.contarAcerto?.(g, a);
    if (letal && a.vida <= 0 && !a.chefe) this.engolir(a);
  }

  // O corpo some girando para dentro do vórtice; o lutador morre de verdade (KO, conta como derrotado) mas sem corpo no chão.
  engolir(a) {
    const s = this.scene, k = a.corpo;
    if (a.temSprite && k?.active) {
      // cópia com a origem no meio do corpo: gira e encolhe em torno do próprio centro (a origem no pé faria o corpo girar como um ponteiro)
      const meio = (k.originY - 0.5) * k.frame.height * k.scaleY;
      const f = s.add.sprite(k.x, k.y - meio, k.texture.key, k.frame.name).setOrigin(k.originX, 0.5).setScale(k.scaleX, k.scaleY).setFlipX(k.flipX);
      const sb = a.sombra ? s.add.ellipse(a.sombra.x, a.sombra.y, a.sombra.width, a.sombra.height, 0x000000, a.sombra.fillAlpha).setScale(a.sombra.scaleX, a.sombra.scaleY) : null;
      this.fantasmas.push(new Fantasma(this, f, a, sb));
      this.fimFx = Math.max(this.fimFx, this.q + FANTASMA_Q + 4);
    }
    a.engolido = true; a.z = 0; a.vz = 0; a.golpe = null;
    if (a.estado !== 'ko') a.morrer();
  }

  fagulha(x, y) {
    const c = this.scene.add.circle(Math.round(x), Math.round(y), 4, 0x7a3cd6, 0.9).setDepth(PROF.EFEITOS);
    this.scene.tweens.add({ targets: c, scale: 0.2, alpha: 0, x: this.x, y: this.y - PEITO, duration: 220, onComplete: () => c.destroy() });
  }

  // Abertura (q0–15) → meio (gira enquanto puxa) → fecho num ponto (últimos 12 quadros até `fimFx`): 0..1.
  intensidade() {
    const t = this.q, a = Math.min(1, t / 15), f = Math.min(1, Math.max(0, (this.fimFx - t) / 12)), u = Math.min(a, f);
    return u * u * (3 - 2 * u);
  }

  // Distorção do cenário na câmera (WebGL): centro no peito do alvo, raio e força seguem a intensidade; o giro cresce com o tempo.
  desenharDistorcao() {
    const u = this.intensidade();
    ajustarDistorcao(this.fx, { x: this.x, y: this.y - PEITO, raio: RAIO_FX * u, forca: FORCA_FX * u, giro: this.q * 0.18 });
    if (this.q >= this.fimFx) { desligarDistorcao(this.fx); }
  }

  // Reserva sem WebGL: folha `fx:kamui` (sem achatar, centro no peito): q0–q2 abrem (5 quadros do jogo cada), os quadros cheios (q3 .. N-3) giram em laço enquanto puxa e os 2 últimos fecham.
  desenharFolha() {
    const c = this.c, t = this.q, QF = 5, N = this.nq, ABRE = 3 * QF, FECHA = c.quadros - 2 * QF, CHEIOS = Math.max(1, N - 5);
    const quadro = t < ABRE ? Math.floor(t / QF) : t < FECHA ? 3 + Math.floor((t - ABRE) / QF) % CHEIOS : Math.min(N - 1, N - 2 + Math.floor((t - FECHA) / QF));
    const k = c.raio * 2 / this.larg;
    this.obj.setFrame(quadro).setPosition(Math.round(this.x), Math.round(this.y - PEITO)).setScale(k).setDepth(PROF.LUTADORES + this.y + 2).setVisible(t < c.quadros);
  }

  // Espiral roxo-preta girando (desenho em código quando falta a folha `fx:kamui`), achatada em y.
  desenhar() {
    if (this.fx) { this.desenharDistorcao(); return; }
    if (this.folha) { this.desenharFolha(); return; }
    const g = this.obj.clear().setDepth(PROF.LUTADORES + this.y + 2), R = this.c.raio, t = this.q;
    const f = Math.min(1, t / 10, Math.max(0, (this.c.quadros - t) / 10)), cx = Math.round(this.x), cy = Math.round(this.y - 18);
    if (f <= 0) return;
    g.fillStyle(0x120018, 0.55 * f).fillEllipse(cx, cy, R * 2 * f, R * 0.95 * f);
    for (let arm = 0; arm < 4; arm++) {
      g.lineStyle(arm % 2 ? 1 : 2, arm % 2 ? 0xb06cff : 0x5a1a8c, f).beginPath();
      for (let s = 0; s <= 16; s++) {
        const u = s / 16, a = arm * Math.PI / 2 + u * 3.4 - t * 0.22, r = R * u * f;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.48;
        if (s === 0) g.moveTo(Math.round(x), Math.round(y)); else g.lineTo(Math.round(x), Math.round(y));
      }
      g.strokePath();
    }
    g.fillStyle(0x000000, 1).fillEllipse(cx, cy, 14 * f, 7 * f);
    g.fillStyle(0x7a3cd6, 0.9).fillCircle(cx, cy, Math.max(1, Math.round(2 * f)));
  }

  destruir() {
    this.vivo = false;
    this.obj?.destroy(); this.obj = null;
    desligarDistorcao(this.fx); this.fx = null;   // o pipeline nunca fica preso na câmera
    for (const f of this.fantasmas) f.destruir();
    this.fantasmas = [];
  }
}

// Cópia do sprite do inimigo engolido (e da sombra): gira (rotation crescendo) e encolhe (scale → 0) indo para o centro do vórtice (peito) em FANTASMA_Q quadros.
const FANTASMA_Q = 30;
class Fantasma {
  constructor(v, spr, a, sombra) {
    this.v = v; this.spr = spr; this.sombra = sombra; this.q = 0; this.x0 = spr.x; this.y0 = spr.y; this.esc = [spr.scaleX, spr.scaleY]; this.a = a;
    this.sx0 = sombra?.x; this.sy0 = sombra?.y; this.sesc = sombra ? [sombra.scaleX, sombra.scaleY] : null;
    spr.setDepth(PROF.LUTADORES + v.y + 3); sombra?.setDepth(PROF.CHAO + 1);
  }

  andar(dt) {
    this.q += dt * QPS;
    const u = Math.min(1, this.q / FANTASMA_Q), e = u * u * (3 - 2 * u);
    if (!this.spr?.active) return false;
    this.spr.setPosition(Math.round(this.x0 + (this.v.x - this.x0) * e), Math.round(this.y0 + (this.v.y - PEITO - this.y0) * e)).setScale(this.esc[0] * (1 - u), this.esc[1] * (1 - u)).setRotation(u * Math.PI * 6);
    this.sombra?.setPosition(Math.round(this.sx0 + (this.v.x - this.sx0) * e), Math.round(this.sy0 + (this.v.y - this.sy0) * e)).setScale(this.sesc[0] * (1 - u), this.sesc[1] * (1 - u));
    if (u >= 1) { this.destruir(); return false; }
    return true;
  }

  destruir() { this.spr?.destroy(); this.spr = null; this.sombra?.destroy(); this.sombra = null; }
}

export function iniciarKamui(L, g) {
  const c = { ...KAMUI, ...g.kamui };
  for (const v of L.projeteis) if (v.kamui && v.vivo) v.destruir();
  let alvo = null, dm = Infinity;
  for (const a of L.alvosCache) {
    const dx = (a.x - L.x) * L.olhar;
    if (!inimigoVivo(L, a) || dx < -8 || dx > c.alcance || Math.abs(a.y - L.y) > 60) continue;
    const k = dist(a, L);
    if (k < dm) { dm = k; alvo = a; }
  }
  const cx = alvo ? alvo.x : L.x + L.olhar * c.alcance * 0.6, cy = noChao(L.scene, alvo ? alvo.y : L.y);
  L.projeteis.push(new Vortice(L, g, c, cx, cy));
}

// ---------- Limpeza (Lutador.limparCombate / destruir) ----------
// Clone explosivo, cães e vórtice são `entidade` (limparCombate já os destrói); aqui só os desenhos presos ao corpo.
export function limparKakashi(L) {
  L.caboGr?.destroy(); L.caboGr = null;
  apagarCaboSpr(L);   // cabo em folha (fx:cabo_raio)
  if (L.enterradoOn) { L.enterradoOn = false; if (L.corpo?.active) { if (L.temSprite) L.corpo.setCrop(); else L.corpo.setAlpha(1); } L.sombra?.setAlpha(0.35); }
  L.terraGr?.destroy(); L.terraGr = null;
}
