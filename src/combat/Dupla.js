// FRENTE PERSONAGENS — duplas e vida compartilhada (docs/SPEC_comandos_formas.md D6.8, D6.9, D8).
//  GrupoVida: vida, chakra e memória de eventos compartilhados por vários Lutadores (Gōzu/Meizu, Kiba/Akamaru). O Lutador criado com
//    `op.grupoVida` troca vida/vidaMax/chakra/chakraMax por acessores que leem o grupo (instalarAcessores). Para o HUD a dupla é UM lutador:
//    um fase:chefe com o id do grupo, e lutador:vida / lutador:ko saem com esse id, uma vez por mudança (ver Lutador.emitirVida / morrer).
//  Parceiro: segundo corpo do jogador (equipe 'jogador', mesmo `indice`, sem ControleJogador) que segue o líder com `offset`.
//    Fica em scene.parceiros, fora de scene.jogadores. Campo opcional no JSON do líder: `"dupla": { "id": "<personagem>", "offset": [x, y],
//    "vidaCompartilhada": true, "correr": true }`.
//  criarDuplaInimiga: monta os membros de uma dupla inimiga (um fase:chefe só). A StageScene usa o campo de onda
//    `"grupoVida": "<id>"` (+ `"nomeGrupo"`) nos grupos de inimigos que devem dividir a vida (ver StageScene.iniciarOnda).
import { bus, EV } from '../core/EventBus.js';
import { Dados } from '../core/Dados.js';

export class GrupoVida {
  // vidaMax/chakraMax já somados/escolhidos por quem cria (ver duplaInimigaGrupo). `id` é o que o HUD enxerga.
  constructor({ id, nome, vidaMax, chakraMax, vida, chakra, equipe = 'inimigo', indice = -1, chefe = false }) {
    this.id = id; this.nome = nome || id;
    this.vidaMax = Math.round(vidaMax); this.vida = vida ?? this.vidaMax;
    this.chakraMax = Math.round(chakraMax ?? 0); this.chakra = chakra ?? Math.round(this.chakraMax * 0.5);
    this.equipe = equipe; this.indice = indice; this.chefe = chefe;
    this.membros = [];
    this.vidaEmitida = this.vida;      // último valor mandado ao HUD (uma emissão por mudança)
    this.koEmitido = false;
    this.eventosRecebidos = new Map(); // D6.2: o corpo de vida é o grupo
  }
  get vivo() { return this.membros.some((m) => m.vivo); }
  get zerado() { return this.vida <= 0; }
}

// Troca vida/vidaMax/chakra/chakraMax do lutador por acessores que leem o grupo. Chamado no construtor, ANTES de qualquer atribuição.
export function instalarAcessores(L, grupo) {
  for (const k of ['vida', 'vidaMax', 'chakra', 'chakraMax']) {
    Object.defineProperty(L, k, { get: () => grupo[k], set: (v) => { grupo[k] = v; }, enumerable: true, configurable: true });
  }
  L.grupoVida = grupo;
  grupo.membros.push(L);
}

// Soma de vida dos membros de uma dupla inimiga (multVida de cada um já aplicado) e maior reserva de chakra.
export function duplaInimigaGrupo(id, nome, defs, multVida = 1, extra = {}) {
  const vidaMax = defs.reduce((s, d) => s + Math.round(d.atributos.vida * multVida), 0);
  const chakraMax = Math.max(...defs.map((d) => d.atributos.chakra || 0));
  return new GrupoVida({ id, nome, vidaMax, chakraMax, equipe: 'inimigo', ...extra });
}

// Quando o grupo zera, quem não foi o atingido também cai (D6.8: "grupo com vida 0 derruba todos os membros").
export function derrubarPeloGrupo(L) {
  const g = L.grupoVida;
  if (!g || g.vida > 0 || !L.vivo || L.removido) return false;
  if (['caido', 'ko', 'levantando'].includes(L.estado)) return false;
  L.soltarItem?.();
  if (L.agarrado) L.soltarAgarrado?.();
  L.golpe = null; L.longo = false; L.vxAr = 0;
  L.vz = 200; L.z = Math.max(L.z, 0.01); L.tentouRecuperar = true; L.deBrucos = false; L.dirQueda = -L.olhar;
  L.mudar('caido');
  return true;
}

// Mensagem do HUD: uma vez por mudança de vida do grupo. Devolve true se emitiu.
export function emitirVidaGrupo(L) {
  const g = L.grupoVida;
  if (g.vidaEmitida === g.vida) return false;
  g.vidaEmitida = g.vida;
  bus.emit(EV.VIDA, { equipe: g.equipe, indice: g.indice, id: g.id, vida: g.vida, vidaMax: g.vidaMax, chefe: g.chefe });
  return true;
}

// lutador:ko uma vez, quando o ÚLTIMO membro cai (todos em 'ko'). Devolve true se emitiu.
export function emitirKoGrupo(L) {
  const g = L.grupoVida;
  if (g.koEmitido || g.membros.some((m) => m.vivo && !m.removido)) return false;
  g.koEmitido = true;
  bus.emit(EV.KO, { equipe: g.equipe, indice: g.indice, id: g.id, chefe: g.chefe });
  return true;
}

// fase:chefe da dupla: UM evento com o id do grupo (barra única). Chame depois de criar todos os membros.
export function anunciarChefeGrupo(g) {
  bus.emit(EV.CHEFE, { id: g.id, nome: g.nome, vida: g.vida, vidaMax: g.vidaMax });
}

// Segundo corpo do jogador. `corpo` é um Lutador (equipe 'jogador', mesmo `indice`); segue `lider` com `offset` = [atrás, profundidade].
export class Parceiro {
  constructor(scene, lider, corpo, cfg = {}) {
    this.scene = scene; this.lider = lider; this.L = corpo;
    this.offset = cfg.offset || [28, 10];
    this.correr = cfg.correr !== false;
    this.parceiro = true;
    corpo.parceiro = this; corpo.liderDaDupla = lider;
  }
  alvoX() { return this.lider.x - this.lider.olhar * this.offset[0]; }
  alvoY() { return this.lider.y + this.offset[1]; }
  atualizar(dt, alvos) {
    const L = this.L, l = this.lider;
    if (!L.removido) {
      const tx = this.alvoX(), ty = this.alvoY();
      const dx = tx - L.x, dy = ty - L.y;
      if (Math.hypot(dx, dy * 2) > 320) { L.x = tx; L.y = ty; }                       // muito longe (câmera andou): reaparece ao lado
      else if (L.vivo && L.noChao && !L.ocupado && l.vivo) {
        const sx = Math.abs(dx) > 6 ? Math.sign(dx) : 0, sy = Math.abs(dy) > 3 ? Math.sign(dy) : 0;
        // líder correndo (ou freando da corrida): o parceiro corre junto desde o 1º quadro e, atrasado, ganha 35% de velocidade até voltar ao offset
        // (pedido do usuário, 2026-12-12: "um foi na frente e outro ficou no lugar"). Parado, só corre se ficou a mais de 90 px.
        const liderCorre = l.estado === 'correr' || l.estado === 'frear';
        L.mover(sx, sy, this.correr && (liderCorre || Math.abs(dx) > 90), dt);
        if (this.correr && liderCorre && sx && L.estado === 'correr' && Math.abs(dx) > 12) {
          const extra = L.def.atributos.velocidade * 1.9 * 0.35 * dt;
          L.x += sx * Math.min(extra, Math.abs(tx - L.x));
        }
        if (!sx && !sy && L.noChao && ['parado', 'andar', 'correr'].includes(L.estado)) { L.olhar = l.olhar; }
      }
      L.atualizar(dt, alvos);
    }
  }
  // Golpe do moveset do parceiro (só os que o JSON declara). Usa o evento novo do golpe: não duplica o do líder.
  atacar(nome) { return this.L.usarGolpe?.(nome) ?? false; }
}

// Grupo da dupla do jogador (def.dupla): o líder e o parceiro dividem a vida/chakra do LÍDER; o HUD enxerga o id do líder e o `indice` do slot.
export function grupoDoJogador(def, indice) {
  return new GrupoVida({ id: def.id, nome: def.nome, vidaMax: def.atributos.vida, chakraMax: def.atributos.chakra, equipe: 'jogador', indice });
}

// Dupla inimiga numa onda (D6.8): grupos de inimigos com o mesmo `"grupoVida": "<id>"` dividem UM GrupoVida (vida = soma dos membros).
// Devolve Map id -> GrupoVida (vazio se a onda não usa o campo). `"nomeGrupo"` (opcional, em qualquer membro) é o título da barra.
export function prepararGruposDaOnda(scene, onda) {
  const mapa = new Map();
  for (const e of onda.inimigos || []) {
    if (!e.grupoVida) continue;
    const def = Dados.personagem(scene, e.id);
    const q = e.qtd || 1, mult = e.multVida ?? 1;
    let g = mapa.get(e.grupoVida);
    if (!g) { g = new GrupoVida({ id: e.grupoVida, nome: e.nomeGrupo, vidaMax: 0, chakraMax: 0, equipe: 'inimigo', chefe: !!onda.chefe }); mapa.set(e.grupoVida, g); }
    if (e.nomeGrupo) g.nome = e.nomeGrupo;
    g.vidaMax += Math.round(def.atributos.vida * mult) * q;
    g.chakraMax = Math.max(g.chakraMax, def.atributos.chakra || 0);
  }
  mapa.forEach((g) => { g.vida = g.vidaMax; g.vidaEmitida = g.vida; g.chakra = Math.round(g.chakraMax * 0.5); });
  return mapa;
}
