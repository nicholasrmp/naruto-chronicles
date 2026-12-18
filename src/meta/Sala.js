// FRENTE INTERFACE (meta) — sala de multiplayer: quem está em cada vaga, escolha, "pronto" e missão.
// Quem criou a sala é o anfitrião e é a fonte da verdade: os outros pedem, ele muda e manda o estado para todos.
// As mensagens passam por meta/Rede.js (ligação direta entre navegadores, ou só entre janelas quando não há servidor
// de salas). Sem Phaser aqui; as telas só falam com `Sala`.
//   convidado -> anfitrião: entrar, pronto, cancelar, voltei, sair
//   anfitrião -> todos:     estado, recusado, comecar (leva a ficha), fechou
//   da própria Rede:        caiu (ligação perdida)
// As mensagens da luta usam o mesmo canal e têm o campo `p` (semente da partida); as daqui não têm.
import { abrirCanal, descobrirRede } from './Rede.js';
import { carimbo } from './Versao.js';
import { Save } from './Save.js';
import { Partida } from '../core/Lockstep.js';

export const VAGAS_MISSAO = 4;           // versus (depois): 8, em dois times
export const TAM_CODIGO = 4;
export const LETRAS_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // sem O/0 e I/1, que se confundem
const ESPERA_ENTRAR_MS = 3000;

// { codigo, rede, faseId, vagas: [null | { id, apelido, personagem, pronto, dados }], meu, anfitriao, emPartida, pendente, partida }
let sala = null;
let canal = null, parar = null, meuId = null, pedido = null;   // pedido = entrada ainda sem resposta
let versao = null;
let vez = 0;   // muda a cada conectar/sair: uma ligação que termina de abrir tarde é jogada fora
const ouvintes = new Set();
const avisar = () => ouvintes.forEach((f) => f(sala));
const sorteado = () => Math.floor(Math.random() * 0x7fffffff);
const vaga = (id, apelido, extra) => ({ id, apelido, personagem: null, pronto: false, dados: null, ...extra });

// o que é meu e muda a luta: vai na ficha, para todos usarem os mesmos valores
const meusDados = () => ({
  skins: { ...(Save.dados.skins || {}) },
  liberados: [...Save.dados.liberados],
  tudo: new URLSearchParams(location.search).get('liberar') === 'tudo',
});

const enviar = (msg) => canal?.enviar({ ...msg, de: meuId });
const publicar = () => enviar({ tipo: 'estado', vagas: sala.vagas, faseId: sala.faseId });
const salaVazia = (codigo, rede, extra) => ({
  codigo, rede, faseId: null, vagas: Array(VAGAS_MISSAO).fill(null), meu: -1, anfitriao: 0,
  emPartida: false, pendente: false, partida: null, ...extra,
});

function desconectar() {
  vez++;
  clearTimeout(pedido?.prazo);
  pedido = null;
  parar?.(); parar = null;
  canal?.fechar(); canal = null;
}

// Abre a ligação da sala. Devolve { ok } ou { ok: false, motivo, ocupado }.
async function conectar(codigo, rede, anfitriao) {
  desconectar();
  const minha = vez;
  meuId = `${Date.now().toString(36)}-${sorteado().toString(36)}`;
  const r = await abrirCanal(codigo, { rede, anfitriao, id: meuId });
  if (minha !== vez) { r.canal?.fechar(); return { ok: false, motivo: 'Cancelado.' }; }
  if (!r.canal) return { ok: false, motivo: r.motivo, ocupado: r.ocupado };
  canal = r.canal;
  parar = canal.ouvir(receber);
  return { ok: true };
}

function responderPedido(ok, motivo) {
  if (!pedido) return;
  const { resolver, prazo } = pedido;
  clearTimeout(prazo);
  pedido = null;
  if (!ok) { sala = null; desconectar(); }
  resolver({ ok, motivo });
  avisar();
}

function iniciarPartida(ficha) {
  const meuSlot = ficha.jogadores.findIndex((j) => j.id === meuId);
  if (meuSlot < 0) return;
  sala.partida?.fechar();
  sala.partida = new Partida(canal, ficha, meuSlot);
  sala.pendente = true;   // a tela da sala vê isto e abre a fase
}

// só o anfitrião: pedidos dos outros
function atender(m) {
  const k = sala.vagas.findIndex((v) => v?.id === m.de);
  if (m.tipo === 'entrar') {
    if (k >= 0) { publicar(); return; }
    const livre = sala.vagas.findIndex((v) => !v);
    const motivo = m.versao !== versao ? 'As telas têm versões diferentes do jogo. Recarreguem as duas.'
      : sala.emPartida ? 'A missão já começou.' : livre < 0 ? 'A sala está cheia.' : null;
    if (motivo) { enviar({ tipo: 'recusado', para: m.de, motivo }); return; }
    sala.vagas[livre] = vaga(m.de, String(m.apelido || 'NINJA').slice(0, 10), { dados: m.dados });
  } else if (k < 0) return;
  else if (m.tipo === 'pronto') { Object.assign(sala.vagas[k], { personagem: m.personagem, dados: m.dados, pronto: true }); }
  else if (m.tipo === 'cancelar') sala.vagas[k].pronto = false;
  else if (m.tipo === 'sair') sala.vagas[k] = null;
  else if (m.tipo === 'caiu') {
    sala.vagas[k] = null;
    const s = sala.partida?.ficha.jogadores.findIndex((j) => j.id === m.de) ?? -1;
    if (s >= 0) sala.partida.saiu(s);   // avisa os outros: a luta segue sem os botões de quem caiu
  } else if (m.tipo !== 'voltei') return;
  publicar();
  avisar();
}

// o anfitrião sumiu (fechou a sala ou a ligação caiu)
function perderSala() {
  if (sala.partida) sala.partida.acabou = 'O ANFITRIÃO SAIU';
  sala = null;
  desconectar();
  avisar();
}

function receber(m) {
  if (!m || m.p !== undefined || !sala) return;
  if (sala.meu === sala.anfitriao && !pedido) { atender(m); return; }
  if (m.tipo === 'estado') {
    const meu = m.vagas.findIndex((v) => v?.id === meuId);
    if (meu < 0) return;
    Object.assign(sala, { vagas: m.vagas, faseId: m.faseId, meu });
    if (pedido) { responderPedido(true); return; }
    avisar();
  } else if (m.tipo === 'recusado' && m.para === meuId) responderPedido(false, m.motivo);
  else if (m.tipo === 'comecar') { iniciarPartida(m.ficha); avisar(); }
  else if (m.tipo === 'fechou' || m.tipo === 'caiu') { if (pedido) responderPedido(false, 'O anfitrião saiu.'); else perderSala(); }
}

export const Sala = {
  get atual() { return sala; },
  aoMudar(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },

  // Devolve uma promessa de { ok, motivo }.
  async criar(apelido, { faseId = null } = {}) {
    const rede = await descobrirRede();
    versao = await carimbo();
    let r = null, codigo = null;
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      codigo = Array.from({ length: TAM_CODIGO }, () => LETRAS_CODIGO[Math.floor(Math.random() * LETRAS_CODIGO.length)]).join('');
      r = await conectar(codigo, rede, true);
      if (r.ok || !r.ocupado) break;
    }
    if (!r.ok) return r;
    sala = salaVazia(codigo, rede, { faseId, meu: 0 });
    sala.vagas[0] = vaga(meuId, apelido);
    avisar();
    return { ok: true };
  },

  // Devolve uma promessa de { ok, motivo }: o anfitrião precisa responder.
  async entrar(codigo, apelido) {
    const rede = await descobrirRede();
    versao = await carimbo();
    sala = null;
    const r = await conectar(codigo, rede, false);
    if (!r.ok) return r;
    sala = salaVazia(codigo, rede);
    return new Promise((resolver) => {
      pedido = { resolver, prazo: setTimeout(() => responderPedido(false, 'Sala não encontrada.'), ESPERA_ENTRAR_MS) };
      enviar({ tipo: 'entrar', apelido, versao, dados: meusDados() });
    });
  },

  sair() {
    if (!canal) { sala = null; vez++; return; }
    if (sala) {
      sala.partida?.abandonar();
      enviar({ tipo: sala.meu === sala.anfitriao ? 'fechou' : 'sair' });
    }
    sala = null;
    desconectar();
    avisar();
  },

  get souAnfitriao() { return !!sala && sala.meu === sala.anfitriao; },
  get eu() { return sala?.vagas[sala.meu] || null; },
  ocupadas() { return sala ? sala.vagas.filter(Boolean) : []; },
  todosProntos() { const o = this.ocupadas(); return o.length > 0 && o.every((v) => v.pronto); },

  ficarPronto(personagem) {
    const v = this.eu;
    if (!v) return;
    Object.assign(v, { personagem, pronto: true, dados: meusDados() });
    if (this.souAnfitriao) publicar(); else enviar({ tipo: 'pronto', personagem, dados: v.dados });
    avisar();
  },
  cancelarPronto() {
    const v = this.eu;
    if (!v) return;
    v.pronto = false;
    if (this.souAnfitriao) publicar(); else enviar({ tipo: 'cancelar' });
    avisar();
  },
  definirFase(faseId) { if (!this.souAnfitriao) return; sala.faseId = faseId; publicar(); avisar(); },

  comecar() {
    if (!this.souAnfitriao || !this.todosProntos()) return false;
    // a ficha da partida: o índice é o slot na luta
    const jogadores = this.ocupadas().map((v) => ({ id: v.id, apelido: v.apelido, personagem: v.personagem, ...v.dados }));
    const ficha = { faseId: sala.faseId, semente: sorteado(), atraso: canal.atraso(), jogadores };
    sala.vagas.forEach((v) => { if (v) v.pronto = false; });
    sala.emPartida = true;
    enviar({ tipo: 'comecar', ficha });
    iniciarPartida(ficha);
    publicar();
    avisar();
    return true;
  },

  // De volta da partida para a mesma sala.
  reabrir() {
    if (!sala) return;
    sala.partida?.fechar();
    sala.partida = null;
    sala.pendente = false;
    sala.emPartida = false;
    if (this.souAnfitriao) publicar(); else enviar({ tipo: 'voltei' });
    avisar();
  },
};

window.addEventListener('pagehide', () => Sala.sair());   // fechar a janela também avisa os outros
