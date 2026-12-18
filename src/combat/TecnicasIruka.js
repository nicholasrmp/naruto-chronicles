// FRENTE PERSONAGENS (Frente 4) — técnicas do Iruka (Lote 15, docs/SPEC_iruka_moveset.md): superarmadura, postura de contra (Substituição),
// rajada de projéteis, selo da Contenção, Barreira e a passiva Instinto de Professor. Funções pequenas chamadas por Lutador.js;
// os campos de golpe estão em docs/CONTRATOS.md §1.2 (Lote 15).
import { PROF, QPS } from '../core/constantes.js';
import { bus, EV } from '../core/EventBus.js';
import { Projetil } from './Projetil.js';
import { aliadosDe } from './Tecnicas.js';
import { tocarFx, fxSegurado } from './efeitos.js';
import { STATUS } from './Status.js';

const BARREIRA = { duracao: 5, raio: 70, reducao: 0.4, bloqueia: true };
const PASSIVA = { vidaAliado: 0.3, buffs: {}, defesa: 1, antiInterrupcao: 0 };
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2.2);   // profundidade pesa mais (faixa estreita)

// ---------- Golpe com técnica de efeito instantâneo (armadilha, Kai, pétalas, selo, barreira) ----------
export const temTecnica = (g) => !!(g.armadilha || g.kai || g.petalas || g.selo || g.barreira || g.anel || g.sopro || g.imagens || g.sinos || g.prisao);

// ---------- Superarmadura e anti-interrupção ----------
// Devolve true se o golpe recebido só tira vida (o dano já foi aplicado por quem chama): sem tranco, sem queda, sem status.
// `superarmadura: true` no golpe em andamento vale contra tudo (menos KO); a passiva (`antiInterrupcao`) sorteia por acerto
// e só vale em golpe que não derruba, em pé e fazendo algo.
const OCUPACOES = ['parado', 'andar', 'correr', 'frear', 'golpe', 'carregar'];
export function naoInterrompe(L, g, quebrou) {
  if (L.vida <= 0 || quebrou) return false;
  if (L.estado === 'golpe' && L.golpe?.superarmadura) return true;
  const a = L.passivaOn && L.defBase.passiva?.antiInterrupcao;
  return !!a && !g.derruba && L.noChao && OCUPACOES.includes(L.estado) && Math.random() < a;
}

// Golpe recebido sob superarmadura/anti-interrupção: veneno, queimadura etc. valem; status de controle (preso/tonto) não.
export function semControle(g) {
  if (!g.status) return g;
  const lista = (Array.isArray(g.status) ? g.status : [g.status]).filter((s) => !STATUS[s.tipo]?.preso && !STATUS[s.tipo]?.controle);
  return { ...g, status: lista };
}

// ---------- Substituição: postura de contra ----------
// `contraPostura: { janela, golpe }`: nos primeiros `janela` quadros do golpe, o 1º golpe/projétil que acertaria vira troca por tronco
// (sem dano): o dono reaparece atrás do atacante (do dono do projétil), virado para ele, e executa `golpes[golpe]` na hora.
export function tentarContraPostura(L, atacante) {
  const c = L.estado === 'golpe' && L.golpe?.contraPostura;
  if (!c || L.quadros >= (c.janela ?? 30)) return false;
  const gc = L.def.golpes?.[c.golpe];
  if (!gc) return false;
  const ref = atacante.dono ?? atacante;               // projétil: o dono dele; melee: o próprio atacante
  L.soltarItem();
  if (L.agarrado) L.soltarAgarrado();
  const comFx = !!(c.fx && tocarFx(L.scene, c.fx, L.x, L.y, { flipX: L.olhar < 0 }));
  if (!comFx) L.fxTronco();   // `contraPostura.fx`: folha no lugar onde o dono some (corvos do Itachi)
  if (ref.x != null && ref.vivo !== false && !ref.removido && typeof ref.mudar === 'function') {   // atacante de verdade e vivo; perigo de cenário ou dono morto: contra no lugar
    const [lo, hi] = L.limitesX(), ch = L.scene.chao, y = ref.y ?? L.y;
    L.x = Math.min(hi, Math.max(lo, ref.x - (ref.olhar || 1) * 34));
    L.y = ch ? Math.min(ch.yMax, Math.max(ch.yMin, y)) : y;
    L.olhar = Math.sign(ref.x - L.x) || L.olhar;
  }
  L.z = 0; L.vz = 0; L.vxGolpe = 0; L.congelado = 0; L.longo = false; L.vxAr = 0;
  L.golpe = null; L.mudar('parado');
  L.invencivel = Math.max(L.invencivel, c.invencivel ?? 24);
  if (!comFx) L.fumaca(L.x, L.y - 22);   // com a folha própria (corvos do Itachi) não sai a fumaça branca: ela tapava os corvos (pedido do usuário, 2026-12-08)
  L.usarGolpe(c.golpe);
  if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto: 'Substituição!', segundos: 0.6, indice: L.indice });
  return true;
}

// ---------- Kunais em sequência: `projetil.rajada: { quantidade, intervalo }` ----------
// O 1º disparo sai no tique normal; os outros saem a cada `intervalo` quadros, com a mira do dono naquele momento (cada um é um sub-evento :r<k>).
export function iniciarRajada(L, g, p) {
  const r = p.rajada;
  L.rajada = { g, falta: (r.quantidade ?? 3) - 1, k: 1, q: 0, intervalo: r.intervalo ?? 8, evento: g.evento };
}

export function atualizarRajada(L, dt) {
  const r = L.rajada;
  if (!r) return;
  if (!L.vivo || L.estado !== 'golpe' || L.golpe?.evento !== r.evento) { L.rajada = null; return; }   // interrompido: cancela o resto
  r.q += dt * QPS * (L.velAtq?.() ?? 1);   // surdez (Lote 16) atrasa também a rajada
  if (r.q < r.intervalo) return;
  r.q -= r.intervalo;
  L.dispararProjetil(r.g, r.k++);
  if (--r.falta <= 0) L.rajada = null;
}

// ---------- Contenção: selo no chão (provisório em código; folha `fx:selo_contencao`) ----------
// `selo: { quadros (40) }`: círculo com traços de kanji na área da caixa do golpe, que apaga aos poucos.
export function desenharSelo(L, g) {
  const s = L.scene, c = g.caixa || { x: 0, largura: 90 };
  const cx = Math.round(L.x + L.olhar * (c.x + c.largura / 2)), y = Math.round(L.y), raio = Math.round(c.largura / 2);
  const durSelo = ((g.status || []).find((st) => st.tipo === 'amarrado')?.duracao ?? 0) * 1000, t0 = s.time.now;
  if (fxSegurado(s, 'fx:selo_contencao', cx, L.y, { ancora: 'base', segura: [4, 5], soltar: () => s.time.now - t0 >= durSelo })) return;   // arames presos (4–5) enquanto dura o amarrado; 6–7 soltam
  const gr = s.add.graphics().setDepth(PROF.LUTADORES + L.y - 0.5);
  const dur = Math.round((g.selo.quadros ?? 40) / QPS * 1000);
  s.tweens.addCounter({
    from: 0, to: 1, duration: dur,
    onUpdate: (t) => {
      const v = t.getValue(), a = v < 0.7 ? 1 : 1 - (v - 0.7) / 0.3, r = raio * Math.min(1, 0.4 + v * 3);
      gr.clear().lineStyle(2, 0x1a1a1a, a).strokeEllipse(cx, y, r * 2, r * 0.9);
      gr.lineStyle(1, 0xc01818, a).strokeEllipse(cx, y, r * 1.5, r * 0.68);
      gr.lineStyle(2, 0xc01818, a).lineBetween(cx - r * 0.5, y, cx + r * 0.5, y).lineBetween(cx, y - r * 0.22, cx, y + r * 0.22);
      gr.lineStyle(1, 0x1a1a1a, a).lineBetween(cx - r * 0.3, y - r * 0.2, cx + r * 0.3, y + r * 0.2).lineBetween(cx - r * 0.3, y + r * 0.2, cx + r * 0.3, y - r * 0.2);
    },
    onComplete: () => gr.destroy(),
  });
}

// ---------- Barreira ----------
// `barreira: { duracao (5 s), raio (70), reducao (0.4), bloqueia (true) }`: zona parada no chão (um `Projetil` de velocidade 0 em `L.projeteis`,
// `barreira: true`, `entidade: true`). Aliados no raio levam dano × (1 − reducao); projéteis INIMIGOS que entram no raio somem, menos os que têm
// `atravessa` ou `explode`. Uma por dono (a nova substitui a antiga). Some no fim, na morte do dono e em `limparCombate` (entidade).
export class Barreira extends Projetil {
  constructor(dono, golpe, cfg) {
    super(dono, golpe, cfg);
    const b = { ...BARREIRA, ...golpe.barreira };
    this.barreira = true;
    this.entidade = true;
    this.cfg = b;
    this.zona = b.raio;
    this.q = Math.round(b.duracao * QPS);
    this.t = 0;
    const bs = (this.scene.barreiras ??= new Set());
    for (const b of bs) if (!b.ativa) bs.delete(b);   // sobra de uma cena que parou sem limpar
    bs.add(this);
    // `barreira.fx: { chave, segura: [de, ate], x, y, alpha, escala }`: folha no lugar do desenho em código; segura os quadros enquanto dura e fecha no último 1/4 s
    const f = b.fx;
    if (f?.chave) this.fxSpr = fxSegurado(this.scene, f.chave, this.x + dono.olhar * (f.x ?? 0), this.y - (f.y ?? 0), { segura: f.segura, alpha: f.alpha, escala: f.escala, flipX: dono.olhar < 0, depth: PROF.LUTADORES + this.y + 0.5, soltar: () => !this.vivo || this.q < QPS / 4 });
  }

  get ativa() { return this.vivo && !!this.obj?.scene; }   // corpo gráfico destruído (cena parada) = morta

  criarDesenho() { this.obj = this.scene.add.graphics(); }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    this.q -= dt * QPS; this.t += dt * QPS;
    if (this.q <= 0 || !this.dono.vivo) { this.destruir(); return; }
    if (this.cfg.bloqueia) this.bloquear(alvos);
    this.desenhar();
  }

  dentro(o) { return dist(o, this) <= this.zona; }

  // Projétil comum e inimigo (não clone/armadilha, sem `atravessa`, sem `explode`).
  bloqueavel(p) {
    return p.vivo && p instanceof Projetil && !p.entidade && p.dono.equipe !== this.dono.equipe
      && !p.p?.atravessa && !p.golpe?.explode && this.dentro(p);
  }

  bloquear(alvos) {
    const todos = new Set([...(this.scene.inimigos || []), ...(this.scene.jogadores || []), ...(alvos || [])]);
    for (const a of todos) {
      if (!a?.projeteis || a.equipe === this.dono.equipe) continue;
      for (const p of a.projeteis) {
        if (!this.bloqueavel(p)) continue;
        this.fagulha(p.x, p.y - p.z);
        p.destruir();
      }
    }
  }

  fagulha(x, y) {
    const s = this.scene, c = s.add.circle(Math.round(x), Math.round(y), 4, 0x9fd8ff, 0.9).setDepth(PROF.EFEITOS);
    s.tweens.add({ targets: c, scale: 2.2, alpha: 0, duration: 200, onComplete: () => c.destroy() });
  }

  destruir() {
    this.scene.barreiras?.delete(this);
    super.destruir();
  }

  // Cúpula/anel azul translúcido em código (folha `fx:barreira` quando existir); pisca no último segundo.
  desenhar() {
    if (!this.obj) return;
    if (this.fxSpr?.active) { this.obj.clear(); return; }   // com folha: sem desenho em código
    const x = Math.round(this.x), y = Math.round(this.y), r = this.zona;
    const fim = this.q < QPS, a = fim && Math.floor(this.t / 4) % 2 ? 0.4 : 1;
    const g = this.obj.clear().setDepth(PROF.LUTADORES + this.y - 0.6);
    g.fillStyle(0x4aa8ff, 0.14 * a).fillEllipse(x, y, r * 2, r * 0.9);
    g.lineStyle(2, 0x8fd0ff, 0.9 * a).strokeEllipse(x, y, r * 2, r * 0.9);
    g.lineStyle(1, 0xdff4ff, 0.6 * a).strokeEllipse(x, y - 28, r * 1.7, 58);
    g.lineStyle(1, 0x8fd0ff, 0.5 * a).strokeEllipse(x, y - 14, r * 1.9, 30);
  }
}

export function erguerBarreira(L, g) {
  for (const p of L.projeteis) if (p.barreira && p.vivo) p.destruir();   // uma por dono
  const golpe = { ...g, projetil: { forma: 'tag', velocidade: 0, alcance: 0, raio: 6 } };
  L.projeteis.push(new Barreira(L, golpe, { x: L.x, y: L.y, z: 0, vx: 0, vy: 0 }));
}

// Multiplica o dano que `L` leva pela barreira de um aliado em cujo raio ele está (a mais forte vale). Sem barreira devolve `dano`.
export function reducaoBarreira(L, dano) {
  const bs = L.scene.barreiras;
  if (!bs?.size || dano <= 0) return dano;
  let m = 1;
  for (const b of bs) if (b.ativa && b.dono.equipe === L.equipe && b.dentro(L)) m = Math.min(m, 1 - b.cfg.reducao);
  return m < 1 ? Math.max(1, Math.round(dano * m)) : dano;
}

// ---------- Passiva: Instinto de Professor ----------
// `passiva: { nome, vidaAliado (0.3), buffs, defesa, antiInterrupcao }` no JSON do personagem. Liga quando algum aliado vivo (outro jogador
// ou parceiro) está com vida <= vidaAliado; sem aliado vivo, vale a própria vida. Os `buffs` e `defesa` entram como fonte própria (Modos.buffs).
// Passiva que só tem `statusFinalizador` (Eco Residual do Dosu) não liga nem desliga: o gancho está no acerto (TecnicasDosu.js).
const CAMPOS_ESTADO = ['vidaAliado', 'buffs', 'defesa', 'antiInterrupcao'];
export const passivaDe = (L) => (L.defBase.passiva && CAMPOS_ESTADO.some((k) => k in L.defBase.passiva) ? { ...PASSIVA, ...L.defBase.passiva } : null);

function condicaoPassiva(L, p) {
  const baixa = (a) => a.vidaMax > 0 && a.vida / a.vidaMax <= p.vidaAliado;
  const aliados = aliadosDe(L).filter((a) => a !== L && a.vivo && a.vida > 0);
  return aliados.length ? aliados.some(baixa) : baixa(L);
}

export function atualizarPassiva(L) {
  const p = passivaDe(L);
  if (!p) return;
  const liga = L.vivo && L.vida > 0 && condicaoPassiva(L, p);
  if (liga === !!L.passivaOn) return;
  L.passivaOn = liga;
  L.recalcularDef();
  const nome = p.nome || 'Passiva';
  if (liga) L.modos.emitirTempo('amplificacao', 'instinto', nome, 0, 0);      // sem fim: tempo 1 / tempoMax 0 (convenção do HUD)
  else L.modos.emitirForma('amplificacao', 'instinto', nome, 0, 0);
  if (liga && L.equipe === 'jogador') bus.emit(EV.DICA, { texto: `${nome}!`, segundos: 1.2, indice: L.indice });
}

// limparCombate: desliga sem dica; fora do silêncio (troca/destruir) avisa o HUD.
export function desligarPassiva(L, quieto) {
  if (!L.passivaOn) return;
  L.passivaOn = false;
  if (!quieto) L.modos.emitirForma('amplificacao', 'instinto', passivaDe(L)?.nome || 'Passiva', 0, 0);
}

// Buffs da passiva por cima dos de `base` (multiplicam); `defesa` vira o buff `defesa`.
export function buffsComPassiva(base, L) {
  if (!L.passivaOn) return base;
  const p = passivaDe(L);
  if (!p) return base;
  const r = { ...base };
  for (const [k, v] of Object.entries({ ...p.buffs, defesa: p.defesa })) r[k] = (r[k] ?? 1) * v;
  return r;
}
