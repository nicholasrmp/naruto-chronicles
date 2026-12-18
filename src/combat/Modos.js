// FRENTE PERSONAGENS (Frente 4) — modos do lutador: amplificações, formas (transformações) e secretos (docs/SPEC_comandos_formas.md).
// LOTE 2: amplificações (temporárias e permanentes) e formas (transformacoes), requisitos, custo, recarga, buffs e eventos
// `lutador:forma` / `lutador:recarga`. LOTE 4: secretos (D3.9): "golpe" (cadeia de golpes com `encadeia`), "estado" (camada de
// buffs/golpes por cima da forma, com `bloqueia` e `final`) e "invocacao" (InvocacaoAutonoma, dono livre).
import { bus, EV } from '../core/EventBus.js';
import { Save } from '../meta/Save.js';
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, corteDeTela } from './efeitos.js';
import { InvocacaoAutonoma } from './Invocacao.js';
import { buffsComPassiva } from './TecnicasIruka.js';
import { exaurir, rastroCores } from './TecnicasLee.js';
import { criarImagensEstado, atualizarSinfonia, finalSinfonia, limparImagens } from './TecnicasKin.js';
import { aoLigarModo } from './TecnicasOrochimaru.js';

export const ESCURECE_SECRETO = { alpha: 0.45, atras: true };   // véu padrão dos secretos (Modos.ativar)

// Forma secreta liberada? (desafio com recompensa { transformacao: "<id>" }; ?liberar=tudo libera para teste)
export function formaLiberada(id, L) {
  // em rede, o que cada jogador liberou vem da ficha da partida (igual em todas as telas), não do save local
  const ficha = L?.equipe === 'jogador' ? L.scene.registry.get('partida')?.ficha.jogadores[L.indice] : null;
  if (ficha) return ficha.tudo || ficha.liberados.includes(id);
  if (new URLSearchParams(location.search).get('liberar') === 'tudo') return true;
  try { return Save.estaLiberado({ id }); } catch (e) { return false; }
}

// dicionário do JSON -> classe do modo
const CLASSES = [['amplificacoes', 'amplificacao'], ['transformacoes', 'forma'], ['secretos', 'secreto']];

export class ModosLutador {
  constructor(L) {
    this.L = L;
    this.lista = null;   // cache de comandos(), montado uma vez por definição
    this.defLista = null;
    this.amp = null;          // amplificação temporária ativa: { id, modo, q, qMax }
    this.perm = [];           // amplificações permanentes ativas (mesmo formato; q = Infinity)
    this.usados = new Set();  // ids ativados nesta fase (requerUsado, umaVezPorFase)
    this.recargas = new Map();// id -> quadros de recarga restantes
    this.secs = [];           // secretos ativos: { id, modo, tipo, q, seg, ent }; no máximo um de golpe/estado e uma invocação (D3.4)
    this.segEmitido = { forma: -1, amplificacao: -1 };
  }

  // Comandos estruturais do personagem (D2.6): todos os modos que declaram `passos`, liberados ou não.
  // Devolve [{ id, classe, passos: [...] }]. Refeito só se a definição mudou (formas trocam `def`, mas mantêm os dicionários).
  comandos() {
    const def = this.L.defBase || this.L.def;
    if (this.lista && this.defLista === def) return this.lista;
    const r = [];
    for (const [chave, classe] of CLASSES) {
      for (const [id, m] of Object.entries(def?.[chave] || {})) {
        if (m && Array.isArray(m.passos)) r.push({ id, classe, passos: m.passos.slice() });
      }
    }
    this.lista = r; this.defLista = def;
    return r;
  }

  // Acha o modo pelo id no catálogo; devolve { classe, modo } ou null.
  buscar(id) {
    const def = this.L.defBase || this.L.def;
    for (const [chave, classe] of CLASSES) { const m = def?.[chave]?.[id]; if (m) return { classe, modo: m }; }
    return null;
  }

  // Está ativo? Aceita id de amplificação/forma ou uma marca (`marcas` do modo).
  // `semAmp`: ignora a amplificação temporária (ela está sendo trocada por outra: o Mangekyō troca o Sharingan).
  ativo(idOuMarca, semAmp = false) {
    const L = this.L;
    const lista = [...this.secs, L.forma && { id: L.forma.id, modo: L.forma }, semAmp ? null : this.amp, ...this.perm].filter(Boolean);
    return lista.some((x) => x.id === idOuMarca || (x.modo.marcas || []).includes(idOuMarca));
  }

  // Secreto de estado ativo (camada de buffs/golpes por cima da forma), ou null.
  estado() { return this.secs.find((e) => e.tipo === 'estado') || null; }

  // Voo do secreto de estado ativo (`voo: { altura, velocidade, dash }`, Eclipse da Maldição), ou null.
  voo() { return this.estado()?.modo.voo || null; }

  // Buffs de UMA fonte (D3.5): secreto de estado -> forma -> amplificação temporária -> permanente.
  buffs() {
    const e = this.estado()?.modo.buffs, f = this.L.forma?.buffs, a = this.amp?.modo.buffs, p = this.perm[this.perm.length - 1]?.modo.buffs;
    return buffsComPassiva(e || f || a || p || {}, this.L);   // passiva do personagem (Iruka) como fonte própria, multiplica
  }

  // Campo de modo (armadura, regen...) da primeira fonte ativa que o declara.
  campo(nome) {
    return this.estado()?.modo[nome] ?? this.L.forma?.[nome] ?? this.amp?.modo[nome] ?? this.perm[this.perm.length - 1]?.modo[nome];
  }

  nomeDe(id) { return this.buscar(id)?.modo.nome || id; }

  // Requisitos (D3.8) na ordem da spec; a primeira que falha dá a dica.
  podeAtivar(id) {
    const L = this.L, b = this.buscar(id);
    if (!b) return { ok: false, motivo: null };
    const m = b.modo;
    if (m.desbloqueio && !formaLiberada(m.desbloqueio, L)) return { ok: false, motivo: 'Ainda não liberado' };
    if (this.bloqueia('chakra')) return { ok: false, motivo: 'Chakra bloqueado!' };
    if ((m.proibe || []).some((x) => this.ativo(x, b.classe === 'amplificacao' && !m.permanente))) return { ok: false, motivo: 'Não dá nesta forma' };   // amplificação temporária substitui a atual: ela não se proíbe
    for (const r of m.requer || []) if (!r.split('|').some((x) => this.ativo(x))) return { ok: false, motivo: `Falta: ${this.nomeDe(r.split('|')[0])}` };
    for (const r of m.requerUsado || []) if (!this.usados.has(r)) return { ok: false, motivo: `Falta: ${this.nomeDe(r)}` };
    if (m.vidaMaxima != null && L.vida / L.vidaMax > m.vidaMaxima) return { ok: false, motivo: 'Vida alta demais' };
    if (m.umaVezPorFase && this.usados.has(id)) return { ok: false, motivo: 'Só uma vez por fase' };
    if (b.classe === 'forma' && L.forma?.id === id) return { ok: false, motivo: 'Já ativo' };
    if (m.permanente && this.perm.some((x) => x.id === id)) return { ok: false, motivo: 'Já ativo' };
    if (b.classe === 'secreto' && this.secs.some((x) => x.id === id)) return { ok: false, motivo: 'Já ativo' };
    if ((this.recargas.get(id) || 0) > 0) return { ok: false, motivo: 'Recarregando' };
    if ((m.custoChakra || 0) > L.chakra) return { ok: false, motivo: 'Sem chakra!' };
    if (m.tipo === 'golpe' && (L.ocupado || !L.noChao)) return { ok: false, motivo: null };   // o golpe do secreto precisa de um lutador livre
    return { ok: true, motivo: null };
  }

  // Liga o modo. `op.teste` ignora requisitos, custo e recarga e dura até o fim (?forma=). Devolve true se ligou; se falhou mostra a dica.
  ativar(id, op = {}) {
    const L = this.L, b = this.buscar(id);
    if (!b) return false;
    const m = b.modo;
    // Amplificação com dreno (Sharingan): `I+O` de novo com ela ligada desliga (sem custo nem recarga nova).
    if (b.classe === 'amplificacao' && m.drenoChakra && this.amp?.id === id && !op.teste) { this.encerrarAmp(); this.dica(`${m.nome || id} desligado`); return true; }
    // `op.silencioso` (a IA liga a forma `disfarce` do chefe Orochimaru): como `teste` (sem requisito, custo, recarga nem tempo)
    if (op.silencioso) op = { ...op, teste: true };
    if (!op.teste) {
      const r = this.podeAtivar(id);
      if (!r.ok) { if (r.motivo) this.dica(r.motivo); return false; }
    }
    if (b.classe === 'secreto' && m.tipo === 'golpe') {   // o golpe sai ANTES de cobrar: se não sair, nada é gasto
      const g = this.golpeSecreto(id, m, m.golpe);
      if (!g || !L.usarGolpe('secreto:' + m.golpe, g)) return false;
    }
    if (!op.teste) {
      if (m.custoChakra) { L.chakra -= m.custoChakra; L.emitirChakra(); }
      this.usados.add(id);
      if (m.cooldown) {
        const q = Math.round(m.cooldown * QPS);
        this.recargas.set(id, q);
        if (L.equipe === 'jogador') bus.emit(EV.RECARGA, { indice: L.indice, golpe: id, tempo: m.cooldown, tempoMax: m.cooldown });
      }
    }
    const semFim = !!op.teste || !!m.permanente || !(m.duracao > 0);
    const modo = op.teste ? { ...m, duracao: 99999, semTransicao: true } : m;   // teste: sem anim de entrada/saída (não prende)
    if (b.classe === 'secreto') return this.ativarSecreto(id, m, semFim);
    if (b.classe === 'forma') {
      this.encerrarAmp();                    // uma forma substitui a amplificação temporária
      if (L.forma) L.destransformar();
      L.transformar(id, modo);
      this.segEmitido.forma = -1;
      this.emitirTempo('forma', id, m.nome, L.formaQ, semFim ? 0 : m.duracao);
    } else {
      const q = semFim ? Infinity : Math.round(m.duracao * QPS);
      const e = { id, modo, q, qMax: q };
      if (m.permanente) this.perm.push(e);
      else { this.encerrarAmp(); this.amp = e; }
      if (m.chakraCheio) { L.chakra = L.chakraMax; L.emitirChakra(); }
      L.invencivel = Math.max(L.invencivel, m.invencivelEntrada ?? 0);
      L.recalcularDef();
      if (m.aoLigar && !op.teste) aoLigarModo(L, m);
      // `animEntrada` numa amplificação (Byakugan do Neji: selo no rosto): prende em 'transicao' por `quadrosEntrada` (30) se a tira existir e ele estiver em pé.
      if (m.animEntrada && !op.teste && L.noChao && L.resolverAnim?.(m.animEntrada) && ['parado', 'andar', 'correr', 'frear', 'defesa', 'carregar'].includes(L.estado)) {
        L.transicaoDur = m.quadrosEntrada ?? 30; L.mudar('transicao', m.animEntrada);
      }
      if (m.fxCabeca && !op.teste) {   // `fxCabeca: { chave, x, y, atraso (ms) }` (Byakugan da Hinata): clarão do olho na cabeça, no quadro do selo
        const f = m.fxCabeca, o = L.olhar || 1;
        L.scene.time.delayedCall(f.atraso ?? 0, () => { if (!L.removido) tocarFx(L.scene, f.chave, L.x + o * (f.x ?? 0), L.y - L.z - (f.y ?? 70), { depth: PROF.EFEITOS, flipX: o < 0 }); });
      }
      if (m.corteTela && !op.teste) corteDeTela(L.scene, m.corteTela.chave, m.corteTela);   // Mangekyō do Itachi: tela vermelha com o olho girando   // Regeneração (Orochimaru): cura, limpa status negativos e solta a pele velha
      // `fx: null` = sem a folha da Kyūbi (o modo desenha as labaredas em código na sua `cor`); `labaredas: false` = sem labaredas (Sharingan: só o brilho dos olhos)
      L.corFlama = m.fx === null && m.cor ? m.cor : null;
      L.kyuubiFx = m.labaredas === false ? 0 : (m.fx !== null && tocarFx(L.scene, m.fx || 'fx:carga_kyuubi', L.x, L.y + 2, { ancora: 'base', depth: PROF.LUTADORES + L.y - 0.5, escala: m.fxEscala })) ? 0 : 18;   // `fxEscala` (Controle Perfeito: pilar 1,15)
      if (m.entrada && !op.teste) this.entradaSecreto({ id }, m.entrada);   // amplificação com entrada (Controle, rodada 3): tom + inimigos lentos de passagem
      if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto: `${m.nome || id}!`, segundos: 1.2, indice: L.indice });
      this.segEmitido.amplificacao = -1;
      this.emitirTempo('amplificacao', id, m.nome, q, semFim ? 0 : m.duracao);
    }
    return true;
  }

  // ---------- secretos (lote 4) ----------
  ativarSecreto(id, m, semFim) {
    const L = this.L;
    const invoca = m.tipo === 'invocacao';
    for (const o of this.secs.filter((x) => (x.tipo === 'invocacao') === invoca)) this.encerrarSec(o, 'troca');   // um de golpe/estado e uma invocação
    const q = semFim || (m.tipo === 'estado' && m.duracao == null) ? Infinity : Math.round(m.duracao * QPS);   // estado sem `duracao`: dura enquanto houver chakra (drenoChakra)
    const e = { id, modo: m, tipo: m.tipo || 'golpe', q, seg: -1, ent: null, aplicados: new Set() };
    if (m.tipo === 'estado' && m.fases?.length) { e.base = m; e.faseI = -1; this.entrarFase(e, 0, true); }   // fases do estado (Susanoo: esqueleto -> completo)
    if (invoca) { e.ent = new InvocacaoAutonoma(L, m); L.projeteis.push(e.ent); }
    this.secs.push(e);
    if (m.tipo === 'estado') L.recalcularDef();
    if (m.corteTela) corteDeTela(L.scene, m.corteTela.chave, m.corteTela);   // secreto que abre com o olho (Susanoo)
    // secreto supremo: cena escura enquanto o secreto (ou a cadeia dele) durar. Padrão de TODO secreto (regra do usuário, 2026-12-12):
    // { alpha 0.45, atras } — escurece o cenário, não os lutadores nem os efeitos. `escurece: false` no secreto desliga; um objeto próprio sobrescreve.
    const esc = m.escurece ?? (m.secreto ? ESCURECE_SECRETO : null);
    if (esc) this.escurecerSecreto(e, esc);
    if (m.tipo === 'estado' && m.imagens) e.imgs = criarImagensEstado(L, m);   // Sinfonia da Ilusão (Kin, Lote 18): imagens que seguem e atiram
    this.aplicarStatusInimigos(e);
    if (m.entrada) this.entradaSecreto(e, m.entrada);   // Predição (rodada 3): onda que paralisa e machuca todos na tela, só ao ligar
    L.invencivel = Math.max(L.invencivel, m.invencivelEntrada ?? 0);
    // `golpeEntrada` (estado): golpe de abertura do secreto (Juventude Sem Limites do Lee: grito que empurra), sem custo, se o lutador estiver livre
    if (m.tipo === 'estado' && m.golpeEntrada && !L.ocupado) { const g = this.golpeSecreto(id, m, m.golpeEntrada); if (g) L.usarGolpe('secreto:' + m.golpeEntrada, g); }
    if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto: `${m.nome || id}!`, segundos: 1.2, indice: L.indice });
    this.emitirTempo('secreto', id, m.nome, q, semFim ? 0 : m.duracao ?? 0);
    return true;
  }

  // Fases de um secreto de estado (`fases: [{ id, nome?, duracao?, buffs?, golpes?, susanoo?, ... }]`): cada fase troca campos do modo
  // (golpes juntam por cima dos do modo; `null` tira o golpe do estado e volta o da def; `susanoo` junta campo a campo). Com `duracao` (s)
  // a fase passa sozinha para a próxima; sem ela fica até `avancarFase`. A última fase dura até o fim do estado. (Itachi, 2026-12-08)
  // Regra do Susanoo (decisão do usuário, 2026-12-08): `passa: "carga"` = encher o chakra carregando (botão de chakra segurado) passa à próxima;
  // `voltaAbaixo: N` = chakra abaixo de N volta à fase anterior; `drenoChakra` (por s, do estado ou da fase) gasta chakra e, zerado, encerra o estado.
  entrarFase(e, i, inicio = false) {
    const m = e.base, f = m.fases[i];
    if (!f || i === e.faseI) return false;
    const golpes = { ...(m.golpes || {}) };
    for (const [k, g] of Object.entries(f.golpes || {})) {
      if (g === null) { delete golpes[k]; continue; }
      golpes[k] = g.base && m.golpes?.[g.base] ? { ...m.golpes[g.base], ...g, base: undefined } : g;
    }
    e.modo = { ...m, ...f, id: m.id, nome: m.nome, duracao: m.duracao, fase: f.id, golpes, fases: m.fases,
      susanoo: f.susanoo === undefined ? m.susanoo : m.susanoo ? { ...m.susanoo, ...f.susanoo } : f.susanoo };
    e.faseI = i;
    e.faseQ = f.duracao != null && i < m.fases.length - 1 ? Math.round(f.duracao * QPS) : Infinity;
    if (!inicio) {
      this.L.recalcularDef();
      if (this.L.equipe === 'jogador' && f.nome) bus.emit(EV.DICA, { texto: `${f.nome}!`, segundos: 1.2, indice: this.L.indice });
    }
    return true;
  }

  /** Lutador encheu o chakra carregando (estado `carregar`): o estado com `passa: "carga"` sobe de fase. */
  aoEncherCarga() {
    const e = this.estado();
    if (e?.base && e.modo.passa === 'carga') this.entrarFase(e, e.faseI + 1);
  }

  /** Passa o secreto de estado `id` (ou o ativo) para a próxima fase. */
  avancarFase(id) {
    const e = id ? this.secs.find((x) => x.id === id) : this.estado();
    return !!e?.base && this.entrarFase(e, e.faseI + 1);
  }

  // `statusInimigos: [{ tipo, valor?, duracao? }]` (secreto de estado, ex.: Predição Absoluta): aplica em todo inimigo vivo ao ligar e, a cada quadro,
  // em quem entrou depois (com o que resta do estado como duração máxima). Chefe resiste pela tabela. Ao acabar, `limparStatusInimigos` tira o que este secreto pôs.
  aplicarStatusInimigos(e) {
    const L = this.L, lista = e.modo.statusInimigos;
    if (!lista?.length || !e.aplicados) return;
    const resta = e.q === Infinity ? Infinity : Math.max(0.1, e.q / QPS);
    for (const a of L.alvosCache || []) {
      if (!a?.status || !a.vivo || a.removido || a.equipe === L.equipe || e.aplicados.has(a)) continue;
      e.aplicados.add(a);
      for (const s of lista) a.status.aplicar(s.tipo, { ...s, duracao: Math.min(s.duracao ?? Infinity, resta) }, 'secreto:' + e.id);
    }
  }

  // `escurece: { alpha (0.45), cor, atras }` no modo do secreto (2026-12-11, iniciais): o cenário escurece enquanto o secreto estiver ativo
  // ou o golpe dele durar (a cadeia/golpe final). `atras: true` (invocação) põe o véu atrás da invocação, logo acima do chão.
  escurecerSecreto(e, esc = e.modo.escurece) {
    const L = this.L, sc = L.scene, cfg = esc === true ? {} : esc;
    if (!sc?.add || L.escuroCena?.active) return;
    const w = sc.scale.width, h = sc.scale.height, c = cfg.cor ?? 0x000000;
    const r = sc.add.rectangle(0, 0, w, h, typeof c === 'number' ? c : parseInt(String(c).replace('#', ''), 16), 1).setOrigin(0).setScrollFactor(0)
      .setDepth(cfg.atras ? PROF.CHAO + 40 : PROF.LUTADORES - 2).setAlpha(0);
    L.escuroCena = r;
    const alvo = cfg.alpha ?? 0.45;
    const passo = () => {
      if (!r.active) { sc.events.off('update', passo); return; }
      // `mantemEscuro: <id do secreto>` numa entidade viva de L.projeteis (2026-12-13, tornado da Infestação Total do Shino) segura o véu depois do golpe
      const vivo = L.vivo && !L.removido && (this.secs.includes(e) || L.golpe?.secretoId === e.id || L.projeteis?.some((p) => p.vivo && p.mantemEscuro === e.id));
      r.setAlpha(vivo ? Math.min(alvo, r.alpha + 0.06) : r.alpha - 0.05);
      if (!vivo && r.alpha <= 0) { sc.events.off('update', passo); r.destroy(); if (L.escuroCena === r) L.escuroCena = null; }
    };
    sc.events.on('update', passo);
  }

  // `rastroLentos: { cor, intervalo (8 quadros) }` (Predição Absoluta): imagem residual vermelha em cada inimigo que este secreto deixou lento.
  rastroLentos(e, q) {
    const r = e.modo.rastroLentos; if (!r || !e.aplicados?.size) return;
    e.rastroQ = (e.rastroQ ?? 0) - q;
    if (e.rastroQ > 0) return;
    e.rastroQ = r.intervalo ?? 8;
    for (const a of e.aplicados) if (a.vivo && !a.removido && a.corpo && a.status?.get('lentidao')?.origem === 'secreto:' + e.id) rastroCores(a, a.x - (a.olhar || 1) * 6, a.x - (a.olhar || 1) * 6, a.y, a.y, [r.cor ?? '#ff2a2a'], 1);
  }

  // `entrada: { fx, fxReserva, status: [{tipo, duracao}], golpe: {dano, ...} }` (rodada 3, 2026-12-12): ao ligar o secreto, a folha `fx`
  // centrada no dono e, em cada inimigo dentro da câmera, os status e um golpe (mesmo evento: um acerto por corpo).
  entradaSecreto(e, en) {
    const L = this.L, sc = L.scene;
    const fx = { ancora: 'centro', depth: PROF.EFEITOS };
    if (en.fx && !tocarFx(sc, en.fx, L.x, L.y - 46, fx) && en.fxReserva) tocarFx(sc, en.fxReserva, L.x, L.y - 46, fx);
    const v = sc?.cameras?.main?.worldView, evento = `entrada:${e.id}:${L.relogio ?? 0}`;
    for (const a of L.alvosCache || []) {
      if (!a?.status || !a.vivo || a.removido || a.equipe === L.equipe) continue;
      if (v && (a.x < v.x - 8 || a.x > v.right + 8)) continue;
      for (const s of en.status || []) a.status.aplicar(s.tipo, { ...s }, 'secreto:' + e.id + ':entrada');
      if (en.golpe && a.receberGolpe) {
        const r = a.receberGolpe(L, { empurrao: 0, pausa: 2, ...en.golpe, evento, tipoDano: en.golpe.tipoDano ?? 'jutsu' });
        if (r && r !== 'kawarimi') L.contarAcerto?.(en.golpe, a);
      }
    }
  }

  // `rastroDono: { cor, intervalo (4) }` (Predição, rodada 3): enquanto o dono golpeia, imagem residual na cor.
  rastroDono(e, q) {
    const r = e.modo.rastroDono, L = this.L;
    if (L.estado !== 'golpe' || !L.corpo) return;
    e.rastroDonoQ = (e.rastroDonoQ ?? 0) - q;
    if (e.rastroDonoQ > 0) return;
    e.rastroDonoQ = r.intervalo ?? 4;
    rastroCores(L, L.x - (L.olhar || 1) * 8, L.x - (L.olhar || 1) * 8, L.y, L.y, [r.cor ?? '#ff2a2a'], 1);
  }

  limparStatusInimigos(e) {
    const lista = e.modo.statusInimigos;
    if (!lista?.length || !e.aplicados) return;
    for (const a of e.aplicados) {
      let mudou = false;
      for (const s of lista) if (a.status?.get(s.tipo)?.origem === 'secreto:' + e.id) mudou = a.status.remover(s.tipo, false) || mudou;
      if (mudou && !this.mudo) a.status.emitir();
    }
    e.aplicados.clear();
  }

  // Golpe de um secreto resolvido: locais em `modo.golpes` (com `base` = copia outro golpe: local, da def atual ou da base) ou da def.
  // Custo e recarga ficam no modo: o golpe sai com custoChakra 0 e sem cooldown. `secretoId` liga o golpe ao secreto (fim da cadeia).
  golpeSecreto(id, m, chave) {
    const L = this.L, loc = m.golpes?.[chave] || L.def.golpes?.[chave];
    if (!loc) return null;
    const base = loc.base ? (m.golpes?.[loc.base] || L.def.golpes?.[loc.base] || L.defBase.golpes?.[loc.base]) : null;
    const g = { ...(base || {}), ...loc };
    delete g.base;
    for (const k of Object.keys(g)) if (g[k] === null) delete g[k];
    return { ...g, custoChakra: 0, cooldown: 0, secretoId: id };
  }

  // Fim de um golpe com `encadeia`: dispara o próximo da cadeia. Devolve true se emendou.
  encadear(g) {
    // o golpe final de um secreto de estado sai em `finalizar`, que já encerrou o secreto: a cadeia segue pelo `cadeiaFinal` (Juventude Sem Limites do Lee)
    const e = this.secs.find((x) => x.id === g.secretoId) || (this.cadeiaFinal?.id === g.secretoId ? this.cadeiaFinal : null);
    const prox = e && this.golpeSecreto(e.id, e.modo, g.encadeia);
    return !!prox && this.L.usarGolpe('secreto:' + g.encadeia, prox);
  }

  // Quadros do golpe `g` e dos que ele encadeia (no relógio do golpe; o buff de velocidade de ataque deixa a cadeia mais curta na tela).
  duracaoCadeia(e, g) {
    let q = 0;
    for (let i = 0; g && i < 12; i++) { q += (g.inicio ?? 0) + (g.ativo ?? 0) + (g.recuperacao ?? 0); g = g.encadeia ? this.golpeSecreto(e.id, e.modo, g.encadeia) : null; }
    return q;
  }

  // Secreto de estado com `final.noBotao === botao`?
  temFinal(botao) { return this.secs.find((e) => e.tipo === 'estado' && e.modo.final?.noBotao === botao) || null; }

  // O botão dispara o golpe de saída do estado e o encerra. Devolve true se havia estado esperando esse botão.
  usarFinal(botao) {
    const e = this.temFinal(botao);
    if (e) this.finalizar(e);
    return !!e;
  }

  // Saída de um secreto de estado (botão ou tempo): toca o `final.golpe` (se der) e encerra.
  finalizar(e) {
    const L = this.L, f = e.modo.final, voa = !!e.modo.voo;
    // no voo o final sai do ar e, no fim do tempo, interrompe o golpe/dano em curso (só preso/morto ficam sem final)
    if (voa && ['golpe', 'dano', 'defesa_quebrada'].includes(L.estado)) { L.golpe = null; L.mudar('parado'); }
    if (f?.golpe && L.vivo && (voa ? ['parado', 'andar', 'defesa'].includes(L.estado) : (!L.ocupado && L.noChao))) {
      const g = this.golpeSecreto(e.id, e.modo, f.golpe);
      // `encerraForma` com golpe final (Eclipse do Sasuke Selo 2): a forma só cai quando o golpe acabar, senão a tira da forma
      // vira o fallback da forma base no mesmo quadro (2026-12-07, achado da Frente 1). Ver `formaAposGolpe` em atualizar.
      if (g && L.usarGolpe('secreto:' + f.golpe, g) && e.modo.encerraForma && L.golpe?.secretoId === e.id) this.formaAposGolpe = e.id;
      if (L.golpe?.secretoId === e.id && L.golpe.encadeia) this.cadeiaFinal = e;   // golpe final em cadeia: `encadear` ainda acha o secreto
    }
    if (e.modo.exaustao && L.vivo) exaurir(L, { ...e.modo.exaustao, duracao: (e.modo.exaustao.duracao ?? 5) + (L.golpe?.secretoId === e.id ? this.duracaoCadeia(e, L.golpe) / QPS : 0) });   // exaustão (Lee): conta depois do golpe final (a cadeia inteira)
    if (e.imgs && e.modo.imagens?.final) finalSinfonia(L, e, this.golpeSecreto(e.id, e.modo, e.modo.imagens.final));   // Kin: fim por tempo = pulso em volta da dona e de cada imagem
    this.encerrarSec(e, 'fim');
  }

  // Encerra um secreto: some o aviso, a invocação é destruída e, com `encerraForma`, a forma acaba (menos na troca por outro secreto).
  encerrarSec(e, motivo) {
    const i = this.secs.indexOf(e);
    if (i < 0) return;
    this.secs.splice(i, 1);
    for (const id of e.modo.encerra || []) if (motivo !== 'troca' && this.amp?.id === id) this.encerrarAmp();   // `encerra: ["mangekyo"]` (Kamui): ao acabar o secreto desliga esses modos
    this.limparStatusInimigos(e);
    e.ent?.destruir();
    if (e.imgs) limparImagens(e);   // imagens da Kin somem sem pulso (o pulso é só no fim por tempo, em finalizar)
    this.emitirForma('secreto', e.id, e.modo.nome, 0, 0);
    if (e.modo.encerraForma && motivo !== 'troca' && this.formaAposGolpe !== e.id && this.L.forma) this.cairForma(motivo === 'morte');
    this.L.recalcularDef();
  }

  // `encerraForma` (2026-12-11, Eclipse do Sasuke): a forma só cai no chão e livre, para tocar a tira de saída (animSaida) em vez de
  // voltar de uma vez no ar; espera até 3 s (depois cai de qualquer jeito).
  podeSairForma() { const L = this.L; return L.noChao && ['parado', 'andar', 'correr', 'frear', 'defesa', 'carregar', 'pouso'].includes(L.estado); }
  cairForma(agora = false) {
    const L = this.L;
    if (!L.forma) return;
    const espera = L.estado === 'golpe' || (!L.noChao && !['caido', 'dano', 'recuperar', 'agarrado', 'preso', 'defesa_quebrada'].includes(L.estado));   // só espera no voo/pulo/golpe próprio; derrubado cai já
    if (agora || !L.vivo || !espera || this.podeSairForma()) { this.formaPendente = null; L.destransformar(); }
    else this.formaPendente = 3 * QPS;
  }

  // `natural` (acabou o tempo ou o chakra): toca `animSaida` da amplificação (Selo 1 do Sasuke: selo1_fim) se ele estiver em pé e livre
  encerrarAmp(natural = false) {
    if (!this.amp) return;
    const a = this.amp, L = this.L; this.amp = null;
    this.emitirForma('amplificacao', a.id, a.modo.nome, 0, 0);
    L.recalcularDef();
    const m = a.modo;
    if (natural && m.animSaida && L.vivo && L.noChao && !L.forma && L.resolverAnim?.(m.animSaida) && ['parado', 'andar', 'correr', 'frear', 'defesa', 'carregar'].includes(L.estado)) {
      L.transicaoDur = m.quadrosSaida ?? m.quadrosEntrada ?? 30; L.mudar('transicao', m.animSaida);
    }
  }

  // Limpeza (D7.1): fecha secretos, forma, amplificação temporária e permanentes, emitindo `lutador:forma` tempo 0 de cada um (exceto em silêncio: troca/destruir não emitem).
  // `usados` e `recargas` ficam (só a troca de parte decide o destino deles, via exportar/importar).
  encerrarTudo(silencioso = false) {
    const L = this.L;
    this.formaAposGolpe = null; this.formaPendente = null;
    this.mudo = silencioso;   // troca/destruir: nenhum lutador:forma sai (emitirForma respeita)
    try {
      for (const e of [...this.secs]) this.encerrarSec(e, 'troca');   // 'troca': não derruba a forma por aqui, ela é fechada logo abaixo
      if (L.forma) L.destransformar(silencioso);
      this.encerrarAmp();
      for (const e of this.perm.splice(0)) this.emitirForma('amplificacao', e.id, e.modo.nome, 0, 0);
      L.recalcularDef();
    } finally { this.mudo = false; }
  }

  // Tempo (quadros restantes) -> evento com segundos inteiros; sem fim manda tempo 1 e tempoMax 0 (convenção do HUD).
  emitirTempo(tipo, id, nome, q, tempoMax) {
    this.emitirForma(tipo, id, nome, tempoMax ? Math.max(1, Math.ceil(q / QPS)) : 1, tempoMax);
  }

  emitirForma(tipo, id, nome, tempo, tempoMax) {
    const L = this.L;
    if (this.mudo) return;
    if (L.equipe === 'jogador') bus.emit(EV.FORMA, { indice: L.indice, id, nome: nome || id, tempo, tempoMax, tipo });
  }

  // Por quadro: recargas, fim de forma e de amplificação, e o segundo inteiro do HUD.
  atualizar(dt) {
    const L = this.L, q = dt * QPS;
    for (const [id, r] of this.recargas) { if (r - q <= 0) this.recargas.delete(id); else this.recargas.set(id, r - q); }
    if (L.forma) {
      L.formaQ -= q;
      if (L.formaQ <= 0 || !L.vivo) L.destransformar();
      else if (L.formaQ < 99000 && !L.forma.permanente) {
        const s = Math.ceil(L.formaQ / QPS);
        if (s !== this.segEmitido.forma) { this.segEmitido.forma = s; this.emitirTempo('forma', L.forma.id, L.forma.nome, L.formaQ, L.forma.duracao); }
      }
    }
    if (this.formaAposGolpe && (L.estado !== 'golpe' || L.golpe?.secretoId !== this.formaAposGolpe)) {   // golpe final do secreto acabou (ou foi interrompido): agora a forma cai
      this.formaAposGolpe = null;
      if (L.forma) this.cairForma();
    }
    if (this.formaPendente != null) {   // forma esperando o pouso para cair com a tira de saída
      this.formaPendente -= q;
      if (!L.forma) this.formaPendente = null;
      else if (!L.vivo || this.formaPendente <= 0 || this.podeSairForma() || ['caido', 'dano', 'agarrado', 'preso'].includes(L.estado)) { this.formaPendente = null; L.destransformar(); }
    }
    for (const e of [...this.secs]) {
      if (!L.vivo) { this.encerrarSec(e, 'morte'); continue; }
      if (e.tipo === 'golpe') { if (L.golpe?.secretoId !== e.id) this.encerrarSec(e, 'fim'); continue; }   // cadeia acabou ou foi interrompida
      if (e.tipo === 'invocacao' && !e.ent.vivo) { this.encerrarSec(e, 'fim'); continue; }
      if (e.imgs) atualizarSinfonia(L, e, q);                    // Kin: imagens seguem a dona e disparam a cada `intervalo`
      if (e.base && e.faseQ !== Infinity && (e.faseQ -= q) <= 0) this.entrarFase(e, e.faseI + 1);   // fase com tempo próprio passou
      if (e.tipo === 'estado' && e.modo.drenoChakra) {   // estado que vive de chakra (Susanoo): gasta por segundo; zerou, acaba
        const antes = Math.floor(L.chakra);
        L.chakra = Math.max(0, L.chakra - e.modo.drenoChakra * dt);
        if (Math.floor(L.chakra) !== antes) L.emitirChakra();
        if (L.chakra <= 0) { this.finalizar(e); continue; }
      }
      if (e.base && e.modo.voltaAbaixo != null && e.faseI > 0 && L.chakra < e.modo.voltaAbaixo) this.entrarFase(e, e.faseI - 1);   // completo sem chakra volta a esqueleto
      if (e.modo.rastroLentos) this.rastroLentos(e, q);   // Predição: imagem residual vermelha nos inimigos lentos
      if (e.modo.rastroDono) this.rastroDono(e, q);       // Predição (rodada 3): os golpes do Sasuke deixam o rastro vermelho
      if (e.q === Infinity) continue;
      e.q -= q;
      if (e.modo.statusInimigos) this.aplicarStatusInimigos(e);   // inimigo que entrou depois também fica lento até o fim do estado
      if (e.q <= 0) { if (e.tipo === 'estado') this.finalizar(e); else this.encerrarSec(e, 'fim'); continue; }
      const s = Math.ceil(e.q / QPS);
      if (s !== e.seg) { e.seg = s; this.emitirTempo('secreto', e.id, e.modo.nome, e.q, e.modo.duracao); }
    }
    if (this.amp?.modo.drenoChakra && L.vivo) {   // amplificação com dreno (Sharingan): chakra/s enquanto ligada; zerou, desliga
      const antes = Math.floor(L.chakra);
      L.chakra = Math.max(0, L.chakra - this.amp.modo.drenoChakra * dt);
      if (Math.floor(L.chakra) !== antes) L.emitirChakra();
      if (L.chakra <= 0) { this.dica(`${this.amp.modo.nome || this.amp.id}: sem chakra`); this.encerrarAmp(true); }
    }
    const a = this.amp;
    if (a) {
      if (!L.vivo) this.encerrarAmp();
      else if (a.q !== Infinity) {
        a.q -= q;
        if (a.q <= 0) this.encerrarAmp(true);
        else {
          const s = Math.ceil(a.q / QPS);
          if (s !== this.segEmitido.amplificacao) { this.segEmitido.amplificacao = s; this.emitirTempo('amplificacao', a.id, a.modo.nome, a.q, a.modo.duracao); }
        }
      }
    }
  }

  // Troca de parte (D7.4): só o que atravessa; formas, amplificações temporárias e status não passam.
  exportar() {
    return { usados: [...this.usados], recargas: Object.fromEntries(this.recargas), permanentes: this.perm.map((x) => x.id) };
  }

  importar(o) {
    if (!o) return;
    this.usados = new Set(o.usados || []);
    this.recargas = new Map(Object.entries(o.recargas || {}));
    for (const id of o.permanentes || []) {
      const b = this.buscar(id);
      if (b && !this.perm.some((x) => x.id === id)) this.perm.push({ id, modo: b.modo, q: Infinity, qMax: Infinity });
    }
    this.L.recalcularDef();
  }

  // O que impede o uso de uma ação ('chakra', 'jutsu'): secreto de estado com `bloqueia` (status `bloqueio_chakra` entra no lote 5).
  bloqueia(acao) { return this.secs.some((e) => e.tipo === 'estado' && (e.modo.bloqueia || []).includes(acao)) || this.L.status.bloqueia(acao); }

  dica(texto) {
    const L = this.L;
    if (L.equipe === 'jogador') bus.emit(EV.DICA, { texto, segundos: 0.8, indice: L.indice });
  }
}
