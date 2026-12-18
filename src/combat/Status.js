// FRENTE PERSONAGENS (Frente 4) — status de combate (docs/SPEC_comandos_formas.md D4). LOTE 5.
// Todo `Lutador` tem `this.status`. Alvo SEM esse campo (caixote, perigo, objeto de cenário, clone) ignora status: é assim que a queimadura
// nunca chega ao cenário (D4.2/D4.9). Nada aqui cria entidade no chão nem passa de um alvo para outro.
// Tempos em quadros de 60 Hz; durações na tabela em segundos. Nenhum setTimeout nem scene.time.
import { bus, EV } from '../core/EventBus.js';
import { QPS } from '../core/constantes.js';
import { tocarFx, fxSegurado } from './efeitos.js';
import { resistencia, temFirmeza, STAGGER_QUADROS } from './Acertos.js';

// D4.3. `preso`: coloca o alvo no estado 'preso'. `controle`: conta para a imunidade geral (IMUNIDADE_CONTROLE).
// `reaplicar`: 'ignorar' (nada muda enquanto ativo), 'renovar' (volta a duração), 'empilhar' (+stack e renova).
export const STATUS = {
  veneno:          { duracao: 5, tick: 1,   valor: 0.01, maxStacks: 5, reaplicar: 'empilhar', imune: 0 },        // valor = fração da vida máx. por stack por tick
  paralisia:       { duracao: 2, reaplicar: 'ignorar', imune: 5, preso: true, controle: true },
  lentidao:        { duracao: 8, valor: 0.6, reaplicar: 'renovar', imune: 0 },                                  // valor = multiplicador de movimento
  congelamento:    { duracao: 3, reaplicar: 'ignorar', imune: 6, preso: true, controle: true },
  sono:            { duracao: 3, valor: 1.5, reaplicar: 'ignorar', imune: 8, preso: true, controle: true },     // valor = dano do golpe que acorda
  molhado:         { duracao: 5, valor: 1.25, reaplicar: 'renovar', imune: 0 },                                 // valor = dano de golpe com elemento "raio"
  queimadura:      { duracao: 3, tick: 0.5, valor: 4, reaplicar: 'renovar', imune: 0 },                         // valor = dano fixo por tick
  bloqueio_chakra: { duracao: 3, reaplicar: 'ignorar', imune: 6 },
  desorientacao:   { duracao: 3, reaplicar: 'ignorar', imune: 6 },
  distracao:       { duracao: 2, valor: 1.15, reaplicar: 'ignorar', imune: 6, controle: true },
  surdez:          { duracao: 2, valor: 0.75, reaplicar: 'renovar', imune: 0 },                                  // Lote 16 (Dosu, Eco Residual): valor = multiplicador da velocidade de ataque do alvo (golpe mais lento); não é controle
  amarrado:        { duracao: 2.5, reaplicar: 'ignorar', imune: 6, preso: true, controle: true },               // Fios de aço do Sasuke (Lote 12): preso como a paralisia, imune 6 s depois
  marcado:         { duracao: 10, valor: 1.15, reaplicar: 'renovar', imune: 0 },                                // Dynamic Marking do Kiba (2026-12-13): valor = multiplicador do dano recebido; marca vermelha sobre a cabeça
  sombra:          { duracao: 5, reaplicar: 'ignorar', imune: 1.5, preso: true, controle: true },               // Kagemane do Shikamaru (2026-12-13): preso pela sombra (TecnicasShikamaru.js); tinta escura
  fragilizado:     { duracao: 6, valor: 1.2, reaplicar: 'renovar', imune: 0 },                                 // Corte Cirúrgico do Kabuto (2026-12-14): tendões cortados, defesa reduzida = valor multiplica o dano recebido
  oleado:          { duracao: 6, valor: 1.6, reaplicar: 'renovar', imune: 0 },                                 // Teppōdama de óleo do Jiraiya (2026-12-14): poça de óleo nos pés; golpe de fogo (`efeito: "fogo"`) bate ×valor e explode (consome o óleo)
  enterrado:       { duracao: 4, reaplicar: 'ignorar', imune: 6, preso: true, controle: true },                 // Lote 21 (Shinjū Zanshu do Kakashi): preso como o amarrado, com o corpo afundado até a cintura (TecnicasKakashi.js); chefe usa o `contraChefe` do golpe
};
// Lote 14 (Kai da Sakura): todos os status de hoje são negativos; se um dia houver status bom, ele fica fora desta lista.
export const NEGATIVOS = Object.keys(STATUS);
// Antitrava (D4.5): ao sair de QUALQUER `preso` o alvo fica imune a todos os status de controle por este tempo (s).
export const IMUNIDADE_CONTROLE = 3;

// Estados em que o controle (preso/tonto) não pega: já caído, morrendo, agarrado...
const SEM_CONTROLE = ['caido', 'ko', 'levantando', 'recuperar', 'agarrado', 'agarrar', 'montado', 'vitoria'];

// Folhas de status da Frente 1 (2026-12-08): laço, âncora base, célula presa aos pés (nada quebra se a folha não existe: tocarFx devolve null).
// fx:veneno, fx:gelo, fx:zzz, fx:paralisia, fx:molhado, fx:distracao ("?"), fx:surdez (ondas dos lados da cabeça).
const FX = { veneno: 'fx:veneno', congelamento: 'fx:gelo', sono: 'fx:zzz', paralisia: 'fx:paralisia', molhado: 'fx:molhado', distracao: 'fx:distracao', surdez: 'fx:surdez', marcado: 'fx:kiba_marca' };
// zzz, "?" e surdez vêm desenhados na altura da cabeça de um corpo de ~92 px: sobem/descem pela `desenho.alturaCabeca` de cada um.
const NA_CABECA = new Set(['sono', 'distracao', 'surdez']), CABECA_FOLHA = 92;

export class StatusLutador {
  constructor(L) {
    this.L = L;
    this.ativos = new Map();   // tipo -> { q, qMax, stacks, valor, tk, tickQ, origem }
    this.imune = new Map();    // tipo -> quadros de imunidade restantes
    this.imuneControle = 0;    // quadros de imunidade geral a controle
    this.fx = new Map();       // tipo -> sprite de efeito (se a folha existe)
    this.assinatura = '';
  }

  tem(tipo) { return this.ativos.has(tipo); }
  get(tipo) { return this.ativos.get(tipo) || null; }
  get preso() { return [...this.ativos.keys()].some((t) => STATUS[t].preso); }

  // [{ tipo, tempo (s restantes), tempoMax (s), stacks? }]
  lista() {
    return [...this.ativos].map(([tipo, a]) => {
      const o = { tipo, tempo: Math.max(0, Math.round((a.q / QPS) * 10) / 10), tempoMax: Math.round((a.qMax / QPS) * 10) / 10 };
      if (STATUS[tipo].maxStacks) o.stacks = a.stacks;
      return o;
    });
  }

  // D5: resistência do alvo (chefe: RESIST_CHEFE; JSON `resistencias` sobrescreve). Devolve o { tipo, cfg } efetivo, ou null para recusar
  // ("imune", ou "stagger", que já foi aplicado aqui). Converte (paralisia -> lentidao...) e resolve a resistência do tipo novo.
  resistir(tipo, cfg) {
    const L = this.L;
    for (let n = 0; n < 3; n++) {
      const r = resistencia(L, tipo);
      if (r === undefined || r === null) return { tipo, cfg };
      if (r === 'imune') return null;
      if (r === 'stagger') { this.stagger(tipo); return null; }
      if (typeof r === 'string') {                       // converte; o tempo/valor do original não vale para o novo
        if (!STATUS[r]) return { tipo, cfg };
        tipo = r; cfg = cfg.chance != null ? { chance: cfg.chance } : {}; continue;
      }
      const o = { ...cfg };
      if (r.maxStacks != null) o.maxStacks = r.maxStacks;
      if (r.fator != null) o.duracao = (cfg.duracao ?? STATUS[tipo].duracao) * r.fator;
      if (r.semControle) o.semControle = true;
      return { tipo, cfg: o };
    }
    return { tipo, cfg };
  }

  // "stagger": interrompe o golpe em andamento com um 'dano' curto, sem efeito. Imunidade do tipo (a mesma da tabela) evita travar em loop.
  stagger(tipo) {
    const L = this.L;
    if ((this.imune.get(tipo) || 0) > 0 || temFirmeza(L) || SEM_CONTROLE.includes(L.estado) || ['dano', 'preso'].includes(L.estado) || !L.noChao) return;
    if (STATUS[tipo].imune) this.imune.set(tipo, Math.round(STATUS[tipo].imune * QPS));
    L.golpe = null; L.mudar('dano'); L.atordoado = STAGGER_QUADROS;
  }

  // Aplica um status. cfg: { duracao (s), stacks, valor, chance? } (o que faltar vem da tabela). Devolve true se algo mudou.
  aplicar(tipo, cfg = {}, origem = null) {
    const L = this.L;
    if (!L.vivo || L.vida <= 0 || L.removido || !STATUS[tipo]) return false;
    const r = this.resistir(tipo, cfg);
    if (!r) return false;
    tipo = r.tipo; cfg = r.cfg;
    const t = { ...STATUS[tipo], ...cfg };
    if (STATUS[tipo].controle && !cfg.semControle && this.imuneControle > 0) return false;   // antitrava: recusa não renova nada
    if ((this.imune.get(tipo) || 0) > 0) return false;
    if ((STATUS[tipo].preso || (tipo === 'distracao' && !cfg.semControle)) && SEM_CONTROLE.includes(L.estado)) return false;
    const qMax = Math.round(t.duracao * QPS);
    if (tipo === 'queimadura' && cfg.fx) L.trocarFogo?.(cfg.fx, cfg.fxY);   // folha própria do fogo (Amaterasu: fx:amaterasu_queima)
    const a = this.ativos.get(tipo);
    if (a) {
      if (t.reaplicar === 'ignorar') return false;
      if (t.reaplicar === 'empilhar') a.stacks = Math.min(t.maxStacks, a.stacks + (cfg.stacks ?? 1));
      a.q = a.qMax = Math.max(a.q, qMax);
      if (cfg.valor != null) a.valor = cfg.valor;
      this.emitir(true);
      return true;
    }
    this.ativos.set(tipo, {
      q: qMax, qMax, stacks: Math.min(t.maxStacks || 1, cfg.stacks ?? 1), valor: t.valor,
      tk: 0, tickQ: t.tick ? Math.round(t.tick * QPS) : 0, origem,
    });
    this.aoComecar(tipo, qMax, cfg.semControle, cfg.semFx);   // `semFx` (Hinata, J3: ataque lento sem as ondas de som do Dosu)
    this.emitir(true);
    return true;
  }

  // Lê o campo `status` do golpe (lista ou objeto) + o apelido legado `efeito: "fogo"` (D4.7). Golpe defendido não aplica (salvo mesmoDefendido).
  aplicarDoGolpe(g, atacante, defendeu = false) {
    if (!g) return;
    let lista = g.status ? (Array.isArray(g.status) ? g.status : [g.status]) : [];
    if (g.efeito === 'fogo' && this.tem('oleado') && !lista.some((s) => s.tipo === 'oleado')) {   // óleo + fogo: explode (o dano extra já veio do multDanoRecebido)
      const L = this.L; tocarFx(L.scene, 'fx:explosao_fogo', L.x, L.y - L.z - 30, { escala: 1.2 }); this.remover('oleado'); this.emitir();
    }
    if (g.efeito === 'fogo' && !lista.some((s) => s.tipo === 'queimadura')) lista = [...lista, { tipo: 'queimadura' }];
    for (const s of lista) {
      if (defendeu && !s.mesmoDefendido) continue;
      if (s.chance != null && Math.random() >= s.chance) continue;
      const m = atacante?.def?.buffs?.duracaoStatus;   // buff `duracaoStatus` (Byakugan da Hinata: +30% no bloqueio dos tenketsu)
      this.aplicar(s.tipo, m && m !== 1 ? { ...s, duracao: (s.duracao ?? STATUS[s.tipo]?.duracao ?? 0) * m } : s, atacante?.indice ?? atacante?.equipe ?? null);
    }
  }

  aoComecar(tipo, qMax, semControle = false, semFx = false) {
    const L = this.L;
    if (STATUS[tipo].preso) {
      if (L.agarrado) L.soltarAgarrado();
      L.soltarItem?.();
      L.golpe = null;
      L.mudar('preso');
    } else if (tipo === 'distracao' && !semControle) {                  // fica tonto: o 'dano' longo vira o desenho 'tonto' (atualizar do Lutador)
      if (L.estado === 'dano') L.atordoado = Math.max(L.atordoado || 0, qMax);
      else { L.golpe = null; L.mudar('dano'); L.atordoado = qMax; }
    } else if (tipo === 'queimadura') L.fogo = qMax;
    if (tipo === 'oleado') {   // poça de óleo: abre (q0–q2) e fica no último quadro enquanto durar, atrás do corpo
      this.fx.get(tipo)?.destroy();
      const f = fxSegurado(L.scene, 'fx:jiraiya_oleo_poca', L.x, L.y + 2, { ancora: 'base', segura: [4, 4], soltar: () => !this.tem('oleado'), fecha: false, som: false });
      if (f) this.fx.set(tipo, f);
    } else if (FX[tipo] && !semFx) {
      this.fx.get(tipo)?.destroy();   // reaplicar não empilha duas folhas
      const f = tocarFx(L.scene, FX[tipo], L.x, L.y - this.subirCabeca(tipo), { ancora: tipo === 'marcado' ? 'centro' : 'base', laco: true });
      if (f) this.fx.set(tipo, f);
    }
  }

  // Tira um status. `imune` = começa a imunidade do tipo (e a geral, se era o último `preso`). Devolve true se existia.
  remover(tipo, imune = true) {
    const a = this.ativos.get(tipo);
    if (!a) return false;
    const L = this.L, t = STATUS[tipo];
    this.ativos.delete(tipo);
    if (imune && t.imune) this.imune.set(tipo, Math.round(t.imune * QPS));
    this.fx.get(tipo)?.destroy(); this.fx.delete(tipo);
    if (tipo === 'queimadura') L.fogo = 0;
    if (t.preso && !this.preso) {
      if (imune) this.imuneControle = Math.round(IMUNIDADE_CONTROLE * QPS);
      if (L.estado === 'preso') L.mudar('parado');
    }
    return true;
  }

  // Kai / Regeneração (D4.10) e morte: tira os status que passam no filtro (função tipo => bool, lista de tipos ou nada = todos), sem imunidade.
  limpar(filtro = null, silencioso = false) {   // silencioso (troca de parte/destruir): sem lutador:status
    const f = !filtro ? () => true : Array.isArray(filtro) ? (t) => filtro.includes(t) : filtro;
    let mudou = false;
    for (const tipo of [...this.ativos.keys()]) if (f(tipo)) mudou = this.remover(tipo, false) || mudou;
    if (mudou) { if (silencioso) this.assinatura = ''; else this.emitir(); }
    return mudou;
  }

  // O primeiro golpe acorda do sono; golpe que derruba (ou mata) tira de qualquer `preso` (D4.4). Chamado por receberGolpe.
  aoLevarGolpe(g, derruba) {
    let mudou = false;
    if (this.tem('sono')) mudou = this.remover('sono') || mudou;
    if (derruba) for (const tipo of [...this.ativos.keys()]) if (STATUS[tipo].preso) mudou = this.remover(tipo) || mudou;
    if (mudou) this.emitir();
  }

  multMovimento() { return this.tem('lentidao') ? this.ativos.get('lentidao').valor : 1; }
  multVelAtaque() { return this.tem('surdez') ? this.ativos.get('surdez').valor : 1; }   // Lutador.velAtq()

  // Multiplicador do dano que ESTE lutador recebe do golpe g: distração, molhado x raio, bônus do sono.
  multDanoRecebido(g) {
    let m = 1;
    if (this.tem('distracao')) m *= this.ativos.get('distracao').valor;
    if (this.tem('molhado') && g?.elemento === 'raio') m *= this.ativos.get('molhado').valor;
    if (this.tem('sono')) m *= this.ativos.get('sono').valor;
    if (this.tem('marcado')) m *= this.ativos.get('marcado').valor;
    if (this.tem('fragilizado')) m *= this.ativos.get('fragilizado').valor;
    if (this.tem('oleado') && g?.efeito === 'fogo') m *= this.ativos.get('oleado').valor;
    return m;
  }

  // bloqueio_chakra: 'chakra' = O e I+O; 'golpe' = golpe com custo de chakra. Outras ações nunca.
  bloqueia(acao, g = null) {
    if (!this.tem('bloqueio_chakra')) return false;
    if (acao === 'chakra') return true;
    return acao === 'golpe' && this.L.custoEfetivo(g || {}) > 0;
  }

  // Cor de tinta do corpo (provisório até haver folhas de efeito), ou null.
  tinta() {
    const r = Math.floor(this.L.relogio / 6) % 2;
    if (this.tem('congelamento')) return 0x9fe6ff;
    if (this.tem('paralisia')) return r ? 0xffee55 : 0xffffff;
    if (this.tem('sombra')) return r ? 0x8a86a8 : 0xa8a4c4;
    if (this.tem('amarrado')) return r ? 0xaab4cc : 0xe8edf7;
    if (this.tem('sono')) return 0xb9a4ff;
    if (this.tem('veneno')) return r ? 0x9be15a : 0xc6f08a;
    if (this.tem('molhado')) return 0x7ab8ff;
    return null;
  }

  atualizar(dt) {
    const L = this.L, q = dt * QPS;
    if (this.imuneControle > 0) this.imuneControle -= q;
    for (const [tipo, n] of this.imune) { if (n - q <= 0) this.imune.delete(tipo); else this.imune.set(tipo, n - q); }
    if (!this.ativos.size) return;
    let mudou = false;
    for (const [tipo, a] of [...this.ativos]) {
      a.q -= q;
      if (a.tickQ) {                                   // dano contínuo (veneno / queimadura)
        a.tk += q;
        while (a.tk >= a.tickQ - 1e-6) {
          a.tk -= a.tickQ;
          this.danoContinuo(tipo === 'veneno' ? Math.max(1, Math.round(L.vidaMax * a.valor * a.stacks)) : Math.max(1, Math.round(a.valor)));
          if (!this.ativos.size) return;                 // morreu: limpou tudo
        }
      }
      if (tipo === 'queimadura') L.fogo = Math.max(L.fogo, a.q);   // alimenta o pisca e a folha de fogo já prontos
      if (a.q <= 1e-6) mudou = this.remover(tipo) || mudou;
      else if (tipo === 'oleado') this.fx.get(tipo)?.setPosition(Math.round(L.x), Math.round(L.y + 2)).setDepth((L.corpo?.depth ?? 0) - 0.5);   // no chão, atrás
      else this.fx.get(tipo)?.setPosition(Math.round(L.x), Math.round(L.y - L.z - 4 - this.subirCabeca(tipo))).setDepth(L.corpo?.depth + 1);
    }
    if (mudou) this.emitir();
    // sai do 'preso' se nada mais prende (rede de segurança)
    if (L.estado === 'preso' && !this.preso) L.mudar('parado');
  }

  // Quanto a folha de cabeça (zzz, "?", surdez) sobe além da calibração de 92 px (sem `alturaCabeca`: 0).
  subirCabeca(tipo) { if (tipo === 'marcado') return (this.L.def.desenho?.alturaCabeca ?? CABECA_FOLHA) + 14; return NA_CABECA.has(tipo) ? (this.L.def.desenho?.alturaCabeca ?? CABECA_FOLHA) - CABECA_FOLHA : 0; }

  // D4.6: o tick tira vida sem scene.aoAcertar (sem faísca/número a cada meio segundo); só emite lutador:vida.
  danoContinuo(d) {
    const L = this.L;
    if (!L.vivo || L.vida <= 0) return;
    L.vida = Math.max(0, L.vida - d);
    L.atualizarDesgaste();
    L.emitirVida();
    if (L.vida > 0) return;
    this.limpar();                                      // vai ao chão como um golpe que derruba: o caminho normal de morrer() emite lutador:ko
    if (L.estado === 'caido' || L.estado === 'ko') return;
    if (L.agarrador) { L.agarrador.agarrado = null; L.agarrador = null; }
    if (L.agarrado) L.soltarAgarrado();
    L.soltarItem?.();
    L.golpe = null; L.vz = 200; L.z = Math.max(L.z, 0.01); L.tentouRecuperar = false; L.deBrucos = false; L.dirQueda = -L.olhar;
    L.mudar('caido');
  }

  // lutador:status com a lista COMPLETA; só quando a lista, os stacks ou a duração (reaplicação) mudam — nunca a cada tick.
  emitir(forcar = false) {
    const L = this.L, ass = [...this.ativos].map(([t, a]) => `${t}:${a.stacks}`).join(',');
    if (!forcar && ass === this.assinatura) return;
    this.assinatura = ass;
    bus.emit(EV.STATUS, { indice: L.indice, equipe: L.equipe, id: L.id, status: this.lista() });
  }

  destruir() { for (const f of this.fx.values()) f.destroy(); this.fx.clear(); }
}
