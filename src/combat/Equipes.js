// FRENTE COMBATE (Frente 4) — chefes em equipe (Lote 23, docs/SPEC_equipe_som.md): Equipe do Som (Dosu, Zaku, Kin) e Trio da Chuva (Oboro, Kagari, Mubi).
// `ia.cerebro: "equipe"` + `ia.equipe: "som" | "chuva"` (em `comoChefe.ia` de cada membro). Um COORDENADOR por equipe e por cena (`scene.__equipes`), criado pelo 1º membro;
// cada membro tem um CerebroEquipe (o mesmo gancho do CerebroOrochimaru: `atualizar` devolve true quando conduz). O coordenador:
//  · a cada intervalo da equipe (som 10–14 s, chuva 12–16 s) dispara um ATAQUE COLETIVO se há ≥ 2 membros livres e a fase tem < 2 ataques maiores
//    (o coletivo todo vale 1 maior, do anúncio ao fim; os golpes dele levam `golpe.coletivo` e não contam de novo);
//  · anuncia (`EV.DICA "<nome>!"`), posiciona os membros (30 a 72 quadros: nenhum dano antes de 30 quadros do anúncio) e roda um roteiro por quadros
//    (nada de timer da cena: cancelar não deixa agendamento nenhum);
//  · cancela sem efeito residual se um membro é interrompido, morre, o alvo morre/sai do alcance ou o jogo limpa a cena (`limparCombate`);
//  · quando um membro cai: dica "<nome> caiu!", os vivos ficam 1 s em choque e mudam de prioridade (tabela `PRIORIDADES` em `aplicarPrioridades`).
// Os golpes dos coletivos são os do próprio membro (`L.usarGolpe(slot, variante)`): custo, recarga e `maior` valem como sempre.
import { bus, EV } from '../core/EventBus.js';
import { QPS } from '../core/constantes.js';
import { maioresDeGolpe } from './TecnicasFloresta.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const LIVRES = ['parado', 'andar', 'correr'];
const INTERROMPIDO = ['dano', 'caido', 'recuperar', 'defesa_quebrada', 'agarrado', 'preso', 'ko', 'levantando'];
const livre = (L) => L.vivo && !L.removido && LIVRES.includes(L.estado) && !L.golpe && L.noChao && L.congelado <= 0 && !L.status.preso;
const interrompido = (L) => !L.vivo || L.removido || L.vida <= 0 || INTERROMPIDO.includes(L.estado) || !!L.status.preso;
// Membro de uma cena que já recomeçou (a StageScene é a MESMA instância ao repetir a missão): o corpo foi destruído com a cena, então a IA antiga não conta.
const valido = (m) => !m.ia.L.removido && m.ia.L.corpo?.active !== false;
const CHOQUE = 60;      // quadros "em choque" dos sobreviventes (1 s)
const ANUNCIO_MIN = 30; // nenhum dano antes de 30 quadros do anúncio
const ANUNCIO_MAX = 72; // posicionamento: até 1,2 s
const ALCANCE = 360;    // px: o alvo que passa disso de um participante cancela o coletivo
const ARMAR = 3;        // s antes do próximo coletivo: a equipe escolhe qual vem e RESERVA os golpes dele (a IA do membro não os gasta antes)
const ESPERA_MAX = 8;   // s esperando os golpes do coletivo ficarem prontos; passou disso, escolhe outro

// ---------- tabela de equipes ----------
// coletivo: { id, nome, papeis: [{ quem, dist: [min, max] px do alvo, dy: tolerância em y, lado?: { opostoDe | mesmoDe: [ids] } }], minimo (participantes livres),
//   passos: [{ em: quadros depois da posição, quem, slot, over?(golpe, ctx) -> variante, alinha? } | { em, efeito(ctx) }] }
const mult = (g, k) => Math.round(g.dano * k);
const COLETIVOS = {
  som: [
    { id: 'ressonancia', nome: 'Ressonância de Pressão', minimo: 2,
      papeis: [{ quem: 'dosu', dist: [15, 75], dy: 10 }, { quem: 'zaku', dist: [90, 150], dy: 8 }],
      passos: [
        { em: 0, quem: 'dosu', slot: 'especial', over: (g) => ({ ...g, status: [...(g.status || []), { tipo: 'desorientacao', duracao: 2 }] }) },   // Ressonância desorienta
        { em: 20, quem: 'zaku', slot: 'jutsu', alinha: true, over: (g) => ({ ...g, dano: mult(g, 1.3) }) },                                         // Zankūha alinhado, ×1,3
      ] },
    { id: 'tempestade', nome: 'Tempestade de Agulhas', minimo: 2,
      papeis: [{ quem: 'kin', dist: [100, 180], dy: 8 }, { quem: 'zaku', dist: [35, 125], dy: 9 }],
      passos: [
        { em: 0, quem: 'kin', slot: 'jutsu', over: (g) => ({ ...g, dano: mult(g, 1.3), projetil: { ...g.projetil, velocidade: g.projetil.velocidade * 1.5, alcance: g.projetil.alcance + 80 } }) },
        { em: 0, quem: 'zaku', slot: 'sequencia_baixo' },                                                                                          // a Rajada sopra no mesmo quadro
      ] },
    { id: 'cerco', nome: 'Cerco Sonoro', minimo: 2,
      papeis: [{ quem: 'kin', dist: [106, 134], dy: 6 }, { quem: 'dosu', dist: [90, 150], dy: 12 }],   // Dosu entra pelo lado em que já está,
      passos: [
        { em: 0, quem: 'kin', slot: 'sequencia_cima_pulo' },                                                                                       // os sinos caem em volta do alvo (no meio do leque)
        { em: 38, efeito: ({ col }) => desorientarNosSinos(col, 1) },                                                                                // quem está dentro dos sinos: desorientação 1 s
        { em: 40, quem: 'dosu', slot: 'sequencia_pulo', over: (g, { L, alvo }) => ({ ...g, avancoDir: Math.sign(alvo.x - L.x) || L.olhar, avancoExato: true, avanco: Math.max(40, Math.min(g.avanco, Math.abs(alvo.x - L.x) - 55)) }) },   // Dosu entra
      ] },
  ],
  chuva: [
    { id: 'emboscada', nome: 'Emboscada da Névoa', minimo: 2,
      papeis: [{ quem: 'kagari', dist: [70, 140], dy: 12 }, { quem: 'mubi', dist: [100, 170], dy: 8 },
        { quem: 'oboro', dist: [70, 140], dy: 10, lado: { opostoDe: ['kagari', 'mubi'] } }],   // Oboro entra pelo lado oposto ao dos clones (de Kagari; sem ela, ao da Mubi)
      passos: [
        { em: 0, quem: 'kagari', slot: 'especial' },
        { em: 0, quem: 'mubi', slot: 'especial', alinha: true },
        { em: 30, quem: 'oboro', slot: 'especial', over: (g, { L, alvo }) => ({ ...g, avancoDir: Math.sign(alvo.x - L.x) || L.olhar, avancoExato: true, avanco: Math.max(40, Math.min(g.avanco, Math.abs(alvo.x - L.x) - 55)) }) },
      ] },
  ],
};
const EQUIPES = {
  som: { intervalo: [10, 14], coletivos: COLETIVOS.som },
  chuva: { intervalo: [12, 16], coletivos: COLETIVOS.chuva },
};

// Cerco Sonoro: quem está no raio de algum sino da Kin fica desorientado `seg` s.
function desorientarNosSinos(col, seg) {
  const kin = col.membros.get('kin')?.ia.L; if (!kin) return;
  const sinos = kin.projeteis.filter((p) => p.sino && p.vivo);
  for (const a of kin.alvosCache || []) {
    if (!a?.status || !a.vivo || a.removido || a.equipe === kin.equipe) continue;
    if (sinos.some((s) => Math.hypot(a.x - s.x, (a.y - s.y) * 2.2) <= Math.max(s.c?.raio ?? 45, 60))) a.status.aplicar('desorientacao', { duracao: seg }, kin.indice ?? kin.equipe ?? null);   // tolerância do coletivo: o alvo "entre os sinos" também é pego (os 3 sinos ficam a 60 px um do outro)
  }
}

// ---------- coordenador ----------
class CoordEquipe {
  constructor(scene, id) {
    this.scene = scene; this.id = id; this.cfg = EQUIPES[id];
    this.membros = []; this.coletivo = null; this.quadro = 0; this.usos = {}; this.historico = []; this.forcado = null; this.ultimoCancelamento = null;
    this.reiniciar();
  }

  reiniciar() { this.coletivo = null; this.armado = null; this.espera = 0; this.espMembros = 0; this.proximoEm = rnd(...this.cfg.intervalo) * QPS; this.usos = {}; this.historico = []; this.forcado = null; }

  registrar(ia, cerebro) {
    this.membros = this.membros.filter(valido);
    if (!this.membros.some((m) => !m.morto && m.ia.L.vivo)) { this.membros = []; this.reiniciar(); }   // equipe nova (a antiga caiu, foi destruída ou a cena recomeçou)
    this.membros.push({ ia, cerebro, id: ia.L.id, morto: false, aplicadas: new Set(), clonado: false });
    ia.L.equipeCoord = this;
  }

  vivos() { return this.membros.filter((m) => !m.morto && valido(m)); }
  lider() { return this.vivos().find((m) => m.ia.L.vivo)?.cerebro ?? null; }
  maioresAtivos() { return this.coletivo ? 1 : 0; }
  membro(id) { return this.vivos().find((m) => m.id === id) ?? null; }

  // Kagari (clonesIlusao.equipe): 2 clones com os 3 vivos (aparência de Oboro e Mubi), senão 1 com a dela.
  clonesInfo(L) {
    const v = this.vivos();
    if (v.length >= 3) return { quantidade: 2, aparencias: v.filter((m) => m.ia.L !== L).map((m) => m.ia.L) };
    return { quantidade: 1, aparencias: [] };
  }

  alvo() {
    const L = this.vivos().map((m) => m.ia.L).filter((l) => l.vivo);
    const js = (this.scene.jogadores || []).filter((j) => j.vivo && !j.removido);
    if (!L.length || !js.length) return null;
    const cx = L.reduce((t, l) => t + l.x, 0) / L.length;
    return js.sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0];
  }

  // ----- quadro a quadro (chamado só pelo líder, uma vez por quadro de IA) -----
  tick(dt) {
    const q = dt * QPS; this.quadro += q;
    for (const m of this.membros) if (!m.morto && (m.ia.L.vida <= 0 || !m.ia.L.vivo || m.ia.L.removido)) this.aoMorrer(m);
    if (this.coletivo) { this.passo(q); return; }
    if (this.armado && this.quadro - this.armadoEm > (ARMAR + ESPERA_MAX + 4) * QPS) this.desarmar();   // teto absoluto: reserva nenhuma dura mais que isso, qualquer que seja o motivo da espera
    if (this.proximoEm > 0) {
      this.proximoEm -= q;
      if (!this.armado && this.proximoEm <= ARMAR * QPS) this.armar();
      if (this.proximoEm > 0) return;
    }
    if (!this.armado && this.forcado) this.armar();   // sorteio forçado (testes): também reserva os golpes
    this.tentar();
  }

  // Escolhe (o menos usado, desempate sorteado) o próximo coletivo pelos membros VIVOS e reserva os golpes dele nas IAs (`ia.reservados`).
  armar() {
    const ids = new Set(this.vivos().map((m) => m.id));
    let cands = this.cfg.coletivos.filter((c) => c.papeis.filter((p) => ids.has(p.quem)).length >= c.minimo);
    if (this.forcado) cands = cands.filter((c) => c.id === this.forcado);
    if (!cands.length) return;
    const menos = Math.min(...cands.map((c) => this.usos[c.id] || 0));
    this.armado = cands.filter((x) => (this.usos[x.id] || 0) === menos).sort(() => Math.random() - 0.5)[0];
    this.espera = 0; this.armadoEm = this.quadro;
    for (const st of this.armado.passos) {
      const m = st.quem && this.membro(st.quem); if (!m) continue;
      (m.ia.reservados ??= new Set()).add(st.slot);
    }
  }

  desarmar() {
    this.armado = null;
    for (const m of this.membros) m.ia.reservados = null;
  }

  aoMorrer(m) {
    m.morto = true;
    const nome = m.ia.L.def.nomeCurto || m.ia.L.def.nome || m.id;
    bus.emit(EV.DICA, { texto: `${nome} caiu!`, segundos: 1.5 });
    if (this.coletivo) this.cancelar('morte');
    this.desarmar();   // a reserva do coletivo armado não sobrevive à morte de um membro (senão o sobrevivente fica com o jutsu travado)
    for (const o of this.vivos()) o.cerebro.choque = CHOQUE;   // 1 s em choque
    this.proximoEm = Math.max(this.proximoEm, 2.5 * QPS);
    this.aplicarPrioridades();
  }

  // Sobreviventes mudam de prioridade (cada regra vale uma vez por membro). Edita só a cópia da config da IA (o repertório é clonado antes).
  aplicarPrioridades() {
    const vivos = new Set(this.vivos().map((m) => m.id));
    const mexer = (id, regra, fn) => {
      const m = this.membro(id); if (!m || m.aplicadas.has(regra)) return;
      m.aplicadas.add(regra);
      const cfg = m.ia.cfg;
      if (cfg.repertorio && !m.clonado) { cfg.repertorio = cfg.repertorio.map((i) => ({ ...i })); m.clonado = true; }
      fn(cfg, (golpe) => cfg.repertorio?.find((i) => i.golpe === golpe));
    };
    if (this.id === 'som') {
      if (!vivos.has('dosu')) {
        mexer('zaku', 'semDosu', (cfg, item) => { cfg.distanciaTiro = 110; const e = item('especial'); if (e) { e.chance = 0.9; e.recarga = Math.min(e.recarga ?? 5, 3); } });
        mexer('kin', 'semDosu', (cfg, item) => {
          const a = item('sequencia_baixo'); if (a) a.condicao = 'armadilhas<3';
          const d = item('sequencia_pulo'); if (d) { d.chance = 0.85; d.recarga = Math.min(d.recarga ?? 4, 3); }
        });
      }
      if (vivos.size === 1 && vivos.has('dosu')) mexer('dosu', 'sozinho', (cfg) => { cfg.reacao = Math.round(cfg.reacao * 0.75); cfg.comboMax = 3; });
    } else if (this.id === 'chuva') {
      if (!vivos.has('oboro')) for (const id of ['kagari', 'mubi']) mexer(id, 'semOboro', (cfg) => { cfg.distanciaTiro = (cfg.distanciaTiro ?? 120) + 40; cfg.reacao = Math.round(cfg.reacao * 0.8); });
      if (!vivos.has('mubi')) mexer('oboro', 'semMubi', (cfg) => { cfg.comboMax = 4; });
    }
  }

  // ----- escolha e início do coletivo -----
  tentar() {
    const todos = this.vivos();
    if (todos.length < 2) { this.desarmar(); this.proximoEm = 1 * QPS; this.motivo = 'menos de 2 vivos'; return; }
    if (maioresDeGolpe(this.scene) >= 2) { this.proximoEm = 0.5 * QPS; this.motivo = 'maiores'; return; }
    const alvo = this.alvo(); if (!alvo) { this.proximoEm = 0.5 * QPS; this.motivo = 'sem alvo'; return; }
    const livres = new Map(todos.filter((m) => livre(m.ia.L) && Math.abs(m.ia.L.x - alvo.x) <= ALCANCE).map((m) => [m.id, m]));
    const ok = (c) => {
      const part = c.papeis.filter((p) => livres.has(p.quem));
      if (part.length < c.minimo) return false;
      return c.passos.every((st) => !st.quem || !livres.has(st.quem) || livres.get(st.quem).ia.L.podeUsar(st.slot));   // golpe pronto (recarga e chakra)
    };
    let cands = this.cfg.coletivos.filter(ok);
    if (this.forcado && !(this.armado && this.armado.id === this.forcado)) cands = cands.filter((c) => c.id === this.forcado);
    else if (this.armado) {   // o coletivo reservado: espera os golpes ficarem prontos; passou de ESPERA_MAX escolhe outro
      if (ok(this.armado)) cands = [this.armado];
      else if ((this.espera += 0.5) < ESPERA_MAX) { this.proximoEm = 0.5 * QPS; return; }
      else this.desarmar();
    }
    if (!cands.length) { this.proximoEm = 0.5 * QPS; this.motivo = `nenhum pronto (livres: ${[...livres.keys()]})`; return; }
    const menos = Math.min(...cands.map((c) => this.usos[c.id] || 0));
    const c = cands.filter((x) => (this.usos[x.id] || 0) === menos).sort(() => Math.random() - 0.5)[0];
    const falta = c.papeis.filter((p) => this.membro(p.quem) && !livres.has(p.quem));   // membro vivo do coletivo ocupado: espera até 2 s para ele entrar junto (senão sai sem ele)
    if (falta.length && (this.espMembros += 0.25) < 2) { this.proximoEm = 0.25 * QPS; this.motivo = `espera ${falta.map((p) => p.quem)}`; return; }
    this.espMembros = 0;
    this.forcado = null;
    this.desarmar();
    this.iniciar(c, livres, alvo);
  }

  iniciar(c, livres, alvo) {
    const cam = this.scene.cameras?.main;
    const dentro = (x) => !cam || (x >= cam.scrollX + 30 && x <= cam.scrollX + cam.width - 30);
    const papeis = new Map(), membros = new Map();
    for (const p of c.papeis) {
      const m = livres.get(p.quem); if (!m) continue;
      let s = Math.sign(m.ia.L.x - alvo.x) || 1;
      const ref = (p.lado?.opostoDe || p.lado?.mesmoDe || []).map((id) => papeis.get(id)).find(Boolean);
      if (ref) s = p.lado.opostoDe ? -ref.s : ref.s;
      const meta = (p.dist[0] + p.dist[1]) / 2;
      if (!dentro(alvo.x + s * meta) && dentro(alvo.x - s * meta) && !ref) s = -s;   // o lugar sai da tela: usa o outro lado do alvo
      papeis.set(p.quem, { def: p, s, m });
      membros.set(p.quem, m);
    }
    const part = new Set(papeis.keys());
    const passos = c.passos.filter((st) => !st.quem || part.has(st.quem)).map((st) => ({ ...st, feito: false }));
    this.coletivo = { def: c, alvo, q: 0, t0: 0, fase: 'anuncio', papeis, membros, passos };
    this.usos[c.id] = (this.usos[c.id] || 0) + 1; this.historico.push(c.id);
    bus.emit(EV.DICA, { texto: `${c.nome}!`, segundos: 1.5 });
  }

  noLugar(p, alvo, folga = 0) {
    const L = p.m.ia.L, adx = Math.abs(alvo.x - L.x), dy = Math.abs(alvo.y - L.y);
    const lado = (Math.sign(L.x - alvo.x) || 1) === p.s;
    return adx >= p.def.dist[0] - folga * 25 && adx <= p.def.dist[1] + folga * 25 && dy <= p.def.dy + folga * 8 && (lado || folga >= 1 || adx < 12);
  }

  passo(q) {
    const col = this.coletivo; col.q += q;
    const alvo = col.alvo;
    if (!alvo.vivo || alvo.removido) { this.cancelar('alvo'); return; }
    for (const [id, p] of col.papeis) {
      const L = p.m.ia.L;
      if (interrompido(L)) { this.cancelar(`interrompido:${id}`); return; }
      if (Math.abs(L.x - alvo.x) > ALCANCE) { this.cancelar('alcance'); return; }
    }
    if (col.fase === 'anuncio') {
      const prontos = [...col.papeis.values()].every((p) => this.noLugar(p, alvo, col.q >= ANUNCIO_MAX ? 2 : 0));   // no limite (1,2 s) dispara se já está perto da posição (janela mais larga, qualquer lado)
      if (col.q >= ANUNCIO_MIN && prontos) { col.fase = 'exec'; col.t0 = col.q; }
      else if (col.q >= ANUNCIO_MAX) { this.cancelar('posicao'); return; }
      return;
    }
    const t = col.q - col.t0;
    for (const st of col.passos) {
      if (st.feito || t < st.em) continue;
      if (!this.executar(st, col)) return;
    }
    if (col.passos.every((st) => st.feito)) {
      const ativos = [...col.papeis.values()].some((p) => p.m.ia.L.estado === 'golpe' && p.m.ia.L.golpe?.coletivo);
      if (!ativos || t > Math.max(...col.passos.map((st) => st.em)) + 240) this.terminar();
    }
  }

  // Dispara um passo do roteiro. false = o coletivo foi cancelado.
  executar(st, col) {
    const alvo = col.alvo;
    if (st.efeito) { st.feito = true; st.efeito({ col, alvo }); return true; }
    const p = col.papeis.get(st.quem), L = p.m.ia.L, ia = p.m.ia;
    if (!livre(L) || !L.podeUsar(st.slot) || !this.noLugar(p, alvo, 2)) { this.cancelar(`passo:${st.quem}`); return false; }
    if (st.alinha && Math.abs(alvo.y - L.y) <= 24) L.y = alvo.y;
    L.olhar = Math.sign(alvo.x - L.x) || L.olhar; L.alvoMira = alvo; ia.intencao = { dx: 0, dy: 0 };
    const over = st.over ? st.over(L.def.golpes[st.slot], { L, alvo, col }) : null;
    if (!L.usarGolpe(st.slot, over)) { this.cancelar(`golpe:${st.quem}`); return false; }
    if (L.golpe) L.golpe.coletivo = true;
    ia.marcarAtaque(alvo, st.slot, false);
    st.feito = true;
    return true;
  }

  terminar() {
    this.soltarTags();
    this.coletivo = null;
    this.proximoEm = rnd(...this.cfg.intervalo) * QPS;
  }

  // Cancela sem efeito residual: nenhum passo fica agendado (o roteiro é por quadros), as marcas `coletivo` caem e os membros voltam à IA normal.
  cancelar(motivo) {
    this.desarmar();
    if (!this.coletivo) return;
    this.ultimoCancelamento = motivo; this.espMembros = 0;
    this.soltarTags();
    this.coletivo = null;
    this.proximoEm = Math.max(this.proximoEm, rnd(...this.cfg.intervalo) * QPS);   // volta ao ritmo normal da equipe
  }

  soltarTags() {
    const col = this.coletivo; if (!col) return;
    for (const p of col.papeis.values()) {
      const L = p.m.ia.L;
      if (L.golpe?.coletivo) L.golpe.coletivo = false;
      p.m.ia.intencao = { dx: 0, dy: 0 };
    }
  }

  // limparCombate de qualquer membro (morte, fim da fase, troca de parte, destruir)
  aoLimpar(L) { this.cancelar(`limpeza:${L?.id ?? '?'}`); }

  // ----- condução dos membros (chamada pelo cérebro de cada um, todo quadro de IA) -----
  conduz(cer, alvoIA) {
    const col = this.coletivo; if (!col) return false;
    const p = col.papeis.get(cer.L.id); if (!p) return false;
    const L = cer.L, ia = cer.ia;
    if (col.fase === 'anuncio') {
      if (L.ocupado) { ia.intencao = { dx: 0, dy: 0 }; return true; }
      this.mover(p, col.alvo, ia, L);
      return true;
    }
    const pendente = col.passos.some((st) => st.quem === L.id && !st.feito);
    if (pendente || L.estado === 'golpe') { ia.intencao = { dx: 0, dy: 0 }; return true; }   // espera a vez / termina o golpe do coletivo
    return false;
  }

  mover(p, alvo, ia, L) {
    const [d0, d1] = p.def.dist, adx = Math.abs(alvo.x - L.x), dy = alvo.y - L.y, lado = Math.sign(L.x - alvo.x) || 1;
    const meta = alvo.x + p.s * (d0 + d1) / 2;
    let vx = 0;
    if (lado !== p.s || adx < d0 || adx > d1) vx = Math.abs(meta - L.x) > 5 ? Math.sign(meta - L.x) : 0;
    const cruzando = lado !== p.s && adx < 60;
    const destY = alvo.y + (cruzando ? (dy >= 0 ? -32 : 32) : 0);
    const vy = Math.abs(destY - L.y) > Math.max(2, p.def.dy * 0.4) ? Math.sign(destY - L.y) : 0;
    ia.intencao = { dx: vx, dy: vy };
    if (!vx) L.olhar = Math.sign(alvo.x - L.x) || L.olhar;
  }
}

export function coordDe(scene, equipe) {
  // o objeto da cena é reaproveitado ao reiniciar a missão: coordenadores da partida anterior (com membros destruídos e coletivo pendurado) são largados
  if (scene.__equipes && scene.__equipesRef !== scene.jogadores) { for (const c of scene.__equipes.values()) { try { c.desarmar(); c.cancelar('cena'); } catch (e) { /* membros já destruídos */ } } scene.__equipes = null; }
  scene.__equipesRef = scene.jogadores;
  const mapa = (scene.__equipes ??= new Map());
  if (!mapa.has(equipe)) mapa.set(equipe, new CoordEquipe(scene, equipe));
  return mapa.get(equipe);
}

// ---------- cérebro de cada membro ----------
export class CerebroEquipe {
  constructor(ia) {
    this.ia = ia; this.L = ia.L; this.scene = ia.scene; this.choque = 0;
    this.coord = coordDe(ia.scene, ia.cfg.equipe ?? 'som');
    this.coord.registrar(ia, this);
  }

  contarProprios() { return 0; }   // o coletivo conta pelo coordenador (maioresDeGolpe)

  // true = conduzindo (a IA padrão não decide neste quadro)
  atualizar(dt, alvo) {
    const c = this.coord;
    if (c.lider() === this) c.tick(dt);
    if (this.L.removido) return true;
    if (this.choque > 0) { this.choque -= dt * QPS; this.ia.intencao = { dx: 0, dy: 0 }; return true; }   // em choque: parado, sem decidir
    return c.conduz(this, alvo);
  }
}
