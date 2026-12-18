// FRENTE PERSONAGENS (Frente 4) — técnicas do Zaku Abumi (Lote 17, docs/SPEC_zaku_moveset.md): o `sopro` (corrente de ar que lança/desliza itens do chão,
// devolve projéteis inimigos e arrasta inimigos). Funções pequenas chamadas por Lutador.js / Projetil.js; os campos estão em docs/CONTRATOS.md §1.2 (Lote 17).
// `Itens.js` é só lido (ItemChao / ItemArremessado / scene.itens); nada aqui cria entidade no chão nem mexe em vegetação.
import { PROF, QPS } from '../core/constantes.js';
import { Projetil } from './Projetil.js';
import { ItemArremessado } from './Itens.js';
import { novoEvento } from './Acertos.js';
import { animFx, temFx, tocarFolha } from './efeitos.js';

// `sopro: { largura (120), profundidade (30), x (0), forca (420), duracao (1), desvia (false), arrasta (0), ajustavel (false), semDesenho (false) }`
const SOPRO = { largura: 120, profundidade: 30, x: 0, forca: 420, duracao: 1, desvia: false, arrasta: 0, ajustavel: false };
const FORCA_ARREMESSO = 400;     // pesado só vira arremesso com forca >= isto; abaixo só desliza
const DESLIZE = 0.15;            // px de deslize por ponto de forca (pesado fraco)
const AJUSTE = { max: 50, vel: 120 };   // corrente ajustável: ±50 px em y a 120 px/s
const FIM_ARRASTE = 30;          // a corrente arrasta até 30 px antes do fim da zona e segura o alvo ali (continua dentro da caixa)

// ---------- Zona e golpe do sopro ----------
// Golpe: retângulo à frente do dono (`x` negativo pega atrás também; o sentido do vento é o `olhar` do dono, ou radial quando a zona cobre os dois lados).
function zonaDoGolpe(L, cfg) {
  const a = L.x + L.olhar * cfg.x, b = L.x + L.olhar * (cfg.x + cfg.largura);
  return { min: Math.min(a, b), max: Math.max(a, b), y: L.y + (cfg.ajustavel ? (L.soproDy || 0) : 0), prof: cfg.profundidade, dir: cfg.x < 0 ? null : L.olhar };
}

// Projétil: a zona é o corpo do projétil e o vento vai no sentido dele.
function zonaDoProjetil(P) {
  const r = P.raio + 12;
  return { min: P.x - r, max: P.x + r, y: P.y, prof: Math.max(P.profundidade, 12), dir: P.olhar };
}

const formaDoItem = (it) => it.forma ?? (it.id === 'kunai' ? 'kunai' : it.id === 'pedra' ? 'pedra' : 'shuriken');

// leve / arma: vira projétil do dono na direção da corrente (dano do item, some ao acertar como o arremesso normal)
function lancarLeve(dono, it, dir, forca) {
  const forma = formaDoItem(it), vel = Math.max(forca, 300);
  const g = { nome: `Sopro:${it.id}`, dano: it.dano ?? 30, empurrao: 8, pausa: 3, ganhoChakra: 0, evento: novoEvento(),
    projetil: { forma, velocidade: vel, alcance: 280, altura: 30, profundidade: 14, alturaMax: 50, ...(forma === 'pedra' ? { raio: 7 } : {}) } };
  dono.projeteis.push(new Projetil(dono, g, { x: it.x, y: it.y, z: 30, vx: dir * vel, vy: 0 }));
}

// pesado com forca alta: arremesso em arco do dono (dano do item, derruba), saindo de onde o item estava
function lancarPesado(dono, it, dir, forca) {
  const g = { nome: `Sopro:${it.id}`, dano: it.dano ?? 70, derruba: true, empurrao: 16, pausa: 7, tremor: 0.012, ganhoChakra: 0, evento: novoEvento() };
  const a = new ItemArremessado(dono, g, it);
  a.x = it.x; a.y = it.y; a.z = 20; a.olhar = dir; a.vx = dir * Math.max(230, forca * 0.6); a.vz = 260;
  dono.projeteis.push(a);
}

function sopraItens(dono, cfg, z, tocados) {
  const lista = dono.scene.itens;
  if (!lista?.length) return;
  const [lo, hi] = dono.limitesX();
  for (const it of lista.slice()) {
    if (it.dono || it.removido || tocados.has(it)) continue;          // item na mão de alguém não é afetado; cada item só uma vez por corrente
    if (it.x < z.min || it.x > z.max || Math.abs(it.y - z.y) > z.prof) continue;
    tocados.add(it);
    const dir = z.dir ?? (Math.sign(it.x - dono.x) || dono.olhar);
    if (it.tipo === 'pesado' && cfg.forca < FORCA_ARREMESSO) {         // vento fraco: só desliza
      it.x = Math.min(hi, Math.max(lo, it.x + dir * cfg.forca * DESLIZE));
      it.posicionar();
      continue;
    }
    const k = lista.indexOf(it);
    if (k >= 0) lista.splice(k, 1);                                    // o item sai do chão (vira projétil / arremesso do dono)
    if (it.tipo === 'pesado') lancarPesado(dono, it, dir, cfg.forca); else lancarLeve(dono, it, dir, cfg.forca);
    it.destruir();
  }
}

// `desvia`: projétil inimigo "comum" (sem explode, sem atravessa, não invocação/barreira/clone) que entra na zona troca de dono e volta.
export function desviaProjeteis(dono, z) {   // também usado pelo escudo de Yata (Susanoo do Itachi)
  for (const a of dono.alvosCache || []) {
    if (a === dono || a.equipe === dono.equipe || !Array.isArray(a.projeteis) || !a.projeteis.length) continue;
    for (const p of a.projeteis.slice()) {
      if (!p.vivo || !p.p || !p.golpe || p.entidade || p.barreira || p.invocacaoSapo || p.comando || p.p.atravessa || p.golpe.explode) continue;
      if (p.x < z.min || p.x > z.max || Math.abs(p.y - z.y) > z.prof) continue;
      a.projeteis = a.projeteis.filter((o) => o !== p);
      p.dono = dono; p.zBase = dono.z;
      p.vx = -p.vx; p.vy = -p.vy; p.olhar = -p.olhar; p.percorrido = 0; p.x0 = p.x;
      p.golpe = { ...p.golpe, evento: novoEvento() };                  // evento novo: o corpo do alvo nunca viu este golpe
      p.disparo = { acertos: new Map() };
      if (p.forma === 'kunai' && p.obj?.setAngle) p.obj.setAngle(Math.atan2(p.vy, p.vx) * 180 / Math.PI);   // desenho acompanha a volta
      else if (p.obj?.setFlipX) p.obj.setFlipX(!p.obj.flipX);
      dono.projeteis.push(p);
    }
  }
}

// `arrasta` (px/s): inimigos na zona andam na direção da corrente (sem estado de dano; chefe x 0,4), até perto do fim da zona.
function arrasta(dono, cfg, z, dt) {
  if (!cfg.arrasta || !dt) return;
  const dir = z.dir ?? dono.olhar, limite = dir > 0 ? z.max - FIM_ARRASTE : z.min + FIM_ARRASTE;
  for (const a of dono.alvosCache || []) {
    if (a === dono || !a.vivo || a.removido || a.equipe === dono.equipe || !a.status || a.estado === 'agarrado' || a.estado === 'preso') continue;
    if (a.x < z.min || a.x > z.max || Math.abs(a.y - z.y) > z.prof) continue;
    if ((a.x - limite) * dir >= 0) continue;
    const [lo, hi] = a.limitesX?.() ?? [-1e9, 1e9];
    let x = a.x + dir * cfg.arrasta * (a.chefe ? 0.4 : 1) * dt;
    if ((x - limite) * dir > 0) x = limite;
    a.x = Math.min(hi, Math.max(lo, x));
  }
}

function soprar(dono, cfg, z, tocados, dt) {
  sopraItens(dono, cfg, z, tocados);
  if (cfg.desvia) desviaProjeteis(dono, z);
  arrasta(dono, cfg, z, dt);
}

// ---------- Sopro de golpe (chamado no tique `inicio` por Lutador.tecnicaInstantanea) ----------
// duracao 1 (padrão): só neste tique. duracao > 1: corrente contínua por esse tanto de quadros, enquanto o golpe seguir em andamento.
export function iniciarSopro(L, g) {
  const cfg = { ...SOPRO, ...g.sopro };
  const s = { g, cfg, evento: g.evento, q: 0, tocados: new Set(), gr: null };
  L.soproDy = 0;
  if (cfg.duracao > 1) L.sopro = s;
  soprar(L, cfg, zonaDoGolpe(L, cfg), s.tocados, 0);
}

export function fimSopro(L) {
  L.sopro?.gr?.destroy();
  L.sopro?.spr?.destroy();
  L.sopro = null; L.soproDy = 0;
}

// A cada quadro (Lutador.atualizar): mantém a corrente enquanto o golpe que a gerou segue ativo.
export function atualizarSopro(L, dt) {
  const s = L.sopro;
  if (!s) return;
  if (!L.vivo || L.removido || L.estado !== 'golpe' || L.golpe?.evento !== s.evento || s.q >= s.cfg.duracao) { fimSopro(L); return; }
  s.q += dt * QPS;
  if (s.cfg.ajustavel) {                                               // segurar cima/baixo move o centro da zona em y
    const v = Math.sign(L.dirVSegurada || 0);
    L.soproDy = Math.max(-AJUSTE.max, Math.min(AJUSTE.max, (L.soproDy || 0) + v * AJUSTE.vel * dt));
  }
  const z = zonaDoGolpe(L, s.cfg);
  soprar(L, s.cfg, z, s.tocados, dt);
  if (!s.cfg.semDesenho) desenharCorrente(L, s, z);   // `semDesenho` (Ninja da Areia, 2026-12-14): o golpe já tem a folha própria no fxGolpe
}

// Corrente contínua: folha `fx:ar_corrente` (192×48, laço; fx99 da Frente 1) esticada na largura da zona, sobre o centro dela em y
// e espelhada pelo sentido do vento. Sem a folha: as faixas de vento desenhadas em código (provisório antigo).
// `sopro.folha` (Zaku, 2026-12-11: "fx:zaku_corrente", 260×56): folha própria no lugar de fx:ar_corrente, também esticada na largura da zona;
// `sopro.folhaY` (padrão 34): altura do centro da folha acima do chão.
function desenharCorrente(L, s, z) {
  const chave = s.cfg.folha && temFx(L.scene, s.cfg.folha) ? s.cfg.folha : 'fx:ar_corrente';
  if (s.spr || (temFx(L.scene, chave) && animFx(L.scene, chave))) {
    const dir = z.dir ?? L.olhar, larg = z.max - z.min;
    if (!s.spr) s.spr = tocarFolha(L.scene.add.sprite(0, 0, chave).setOrigin(0.5, 0.5), chave);
    const lf = L.scene.textures.getFrame(s.spr.texture.key, 0).width, propria = s.spr.texture.key !== 'fx:ar_corrente';
    if (propria && s.cfg.folhaX != null) {   // `sopro.folhaX` (2026-12-11, secreto do Zaku): a folha nasce na mão (x à frente dos pés) e vai até o fim da zona
      const fx = s.cfg.folhaX, ini = L.x + dir * fx;
      s.spr.setOrigin(dir < 0 ? 1 : 0, 0.5).setPosition(Math.round(ini), Math.round(z.y - (s.cfg.folhaY ?? 34))).setFlipX(dir < 0)
        .setScale(Math.max(0.2, (larg - fx) / lf), 1).setDepth(PROF.EFEITOS);
      return;
    }
    s.spr.setPosition(Math.round((z.min + z.max) / 2), Math.round(z.y - (s.cfg.folhaY ?? 34))).setFlipX(dir < 0)
      .setScale(larg / lf, propria ? 1 : Math.max(1, z.prof / 30)).setDepth(PROF.EFEITOS);
    return;
  }
  if (!s.gr) s.gr = L.scene.add.graphics();
  const gr = s.gr.clear().setDepth(PROF.EFEITOS), dir = z.dir ?? L.olhar, t = s.q;
  const y0 = Math.round(z.y - 40), larg = z.max - z.min;
  for (let i = 0; i < 6; i++) {
    const fase = ((t * 3 + i * 17) % 40) / 40, comp = 36 + (i % 3) * 14;
    const x = dir > 0 ? z.min + fase * (larg - comp) : z.max - fase * (larg - comp) - comp;
    const y = y0 + (i - 2.5) * Math.max(4, z.prof / 3), a = 0.75 - fase * 0.5;
    gr.lineStyle(2, 0xdfe9ff, a).lineBetween(Math.round(x), Math.round(y), Math.round(x + comp), Math.round(y));
    gr.lineStyle(1, 0x8a7a5a, a * 0.7).lineBetween(Math.round(x + 4), Math.round(y + 2), Math.round(x + comp - 6), Math.round(y + 2));
  }
}

// ---------- Sopro de projétil (Projetil.atualizar): vale enquanto ele voa; a zona é o corpo dele ----------
export function soproProjetil(P) {
  const sp = P.p?.sopro;
  if (!sp || !P.vivo) return;
  const cfg = { ...SOPRO, ...sp };
  sopraItens(P.dono, cfg, zonaDoProjetil(P), (P.soproTocados ??= new Set()));
}
