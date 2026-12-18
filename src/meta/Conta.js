// FRENTE INTERFACE (meta) — conta com e-mail e senha: guarda o progresso (o save) no servidor e o traz de volta em outro navegador.
// O servidor é o Worker único (servidor/contas.js, rotas /api/conta/...). Sem ele (jogo no PC com tools/servidor_dev.py,
// ou sem internet) `Conta.estado.disponivel` fica false e o jogo segue só com o save do navegador, como sempre.
//
// O que vai para a conta: tudo do save menos as opções deste aparelho (Save.paraConta). O registro da conta fica no próprio
// save local: Save.conta = { email, revisao, sujo }  (revisao = a da conta que este navegador já viu; sujo = há mudança não enviada).
// Regra de conflito (decidida com o usuário): lado vazio cede ao outro sem perguntar; com progresso nos dois, o jogador escolhe.
import { Save } from './Save.js';

const BASE = '/api/conta/';
const ESPERA_ENVIO_MS = 30_000;   // no máximo um envio a cada 30 s (o servidor recusa menos de 10 s)
const PRAZO_MS = 8000;

export const estado = {
  disponivel: null,   // null = ainda não perguntou; true/false depois
  logado: false,
  email: '',
  conflito: null,     // { servidor: { progresso, revisao, atualizado_em } } enquanto houver escolha pendente
  envio: 'parado',    // parado | agendado | enviando | erro
  ultimoEnvio: 0,
  aviso: '',          // última coisa que o jogador precisa saber (sessão expirou, conflito novo...)
};

const ouvintes = new Set();
const mudou = () => ouvintes.forEach((fn) => { try { fn(estado); } catch (e) { console.warn('[Conta] ouvinte', e); } });
export const aoMudar = (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); };

async function chamar(metodo, caminho, corpo, extra = {}) {
  try {
    const r = await fetch(BASE + caminho, {
      method: metodo, cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(PRAZO_MS),
      headers: { 'Content-Type': 'application/json', 'X-NC': '1' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo), ...extra,
    });
    let j = null;
    try { j = await r.json(); } catch (e) { /* sem corpo JSON: não é o nosso servidor */ }
    return { status: r.status, ...(j || { ok: false }), json: !!j };
  } catch (e) { return { status: 0, ok: false, rede: true }; }
}

// ---------- utilidades ----------
const canonico = (v) => (Array.isArray(v) ? `[${v.map(canonico).join(',')}]`
  : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonico(v[k])}`).join(',')}}`
    : JSON.stringify(v));
const mesmoProgresso = (a, b) => canonico(a) === canonico(b);

/** Resumo de um progresso para a tela de conflito. */
export function resumo(p) {
  const fases = Object.values(p?.fases || {}).filter((f) => f?.concluida).length;
  return {
    ryo: Math.round(p?.ryo || 0),
    missoes: fases,
    ninjas: (p?.liberados || []).length,
    desafios: Object.keys(p?.desafios || {}).length,
    partidas: p?.totais?.partidas || 0,
  };
}

const registro = (parcial) => Save.definirConta({ ...Save.conta, ...parcial });

// ---------- sincronização ----------
let temporizador = null;
let mudancas = 0;   // quantas gravações locais já houve (para saber se algo mudou durante um envio)

function parar() { clearTimeout(temporizador); temporizador = null; estado.envio = 'parado'; }

function agendar(ms = null) {
  if (!estado.logado || estado.conflito || !Save.conta.sujo) return;
  if (temporizador) return;
  const espera = ms ?? Math.max(1000, ESPERA_ENVIO_MS - (Date.now() - estado.ultimoEnvio));
  estado.envio = 'agendado';
  temporizador = setTimeout(() => { temporizador = null; enviar(); }, espera);
  mudou();
}

/** Manda o progresso agora (botão "salvar agora" e o temporizador). */
export async function enviar() {
  if (!estado.logado || estado.conflito) return { ok: false };
  if (temporizador) { clearTimeout(temporizador); temporizador = null; }
  estado.envio = 'enviando'; mudou();
  const marca = mudancas;
  const r = await chamar('PUT', 'progresso', { revisao: Save.conta.revisao || 0, progresso: Save.paraConta() });
  if (r.ok) {
    estado.ultimoEnvio = Date.now();
    estado.envio = 'parado';
    registro({ revisao: r.revisao, sujo: mudancas !== marca });   // se jogou durante o envio, ainda falta mandar
    mudou();
    if (mudancas !== marca) agendar();
    return { ok: true };
  }
  if (r.status === 409 && r.atual) {
    estado.conflito = { servidor: r.atual };
    estado.aviso = 'A conta tem um progresso diferente do deste aparelho. Abra CONTA para escolher.';
    estado.envio = 'parado';
  } else if (r.status === 401) {
    estado.logado = false; estado.email = ''; registro({ email: '' });
    estado.aviso = 'Sua sessão terminou. Entre na conta de novo para continuar salvando.';
    estado.envio = 'erro';
  } else if (r.status === 429) {
    estado.envio = 'agendado';
    temporizador = setTimeout(() => { temporizador = null; enviar(); }, Math.max(2, r.espere || 10) * 1000);
  } else {
    estado.envio = 'erro';
    temporizador = setTimeout(() => { temporizador = null; enviar(); }, 60_000);   // sem rede: tenta de novo em 1 min
  }
  mudou();
  return { ok: false, ...r };
}

// Chamado pelo Save a cada gravação local.
function noSaveGravou() {
  if (!estado.logado || !Save.conta.email) return;
  mudancas++;
  registro({ sujo: true });
  agendar();
}

// Junta o progresso daqui com o da conta (ao entrar ou ao abrir o jogo já logado).
async function reconciliar() {
  const s = await chamar('GET', 'progresso');
  if (!s.ok) { estado.aviso = 'Não consegui falar com a conta agora.'; mudou(); return { ok: false }; }
  const local = Save.paraConta();
  const igualAoRegistro = Save.conta.email === estado.email;

  if (!s.existe) {
    registro({ email: estado.email, revisao: 0, sujo: !Save.vazio() });
    if (!Save.vazio()) await enviar();
    return { ok: true, acao: Save.vazio() ? 'nada' : 'enviado' };
  }
  if (igualAoRegistro && s.revisao === Save.conta.revisao) {
    if (Save.conta.sujo) agendar(1500);
    return { ok: true, acao: 'em dia' };
  }
  if (igualAoRegistro && s.revisao > Save.conta.revisao && !Save.conta.sujo) {   // outro aparelho jogou; aqui nada mudou
    Save.deConta(s.progresso);
    registro({ email: estado.email, revisao: s.revisao, sujo: false });
    return { ok: true, acao: 'trouxe' };
  }
  if (Save.vazio()) {
    Save.deConta(s.progresso);
    registro({ email: estado.email, revisao: s.revisao, sujo: false });
    return { ok: true, acao: 'trouxe' };
  }
  if (mesmoProgresso(local, s.progresso)) {
    registro({ email: estado.email, revisao: s.revisao, sujo: false });
    return { ok: true, acao: 'em dia' };
  }
  registro({ email: estado.email, revisao: 0, sujo: true });
  estado.conflito = { servidor: { progresso: s.progresso, revisao: s.revisao, atualizado_em: s.atualizado_em } };
  estado.aviso = 'Há progresso neste aparelho e na conta. Escolha qual manter.';
  mudou();
  return { ok: true, acao: 'conflito' };
}

// ---------- o que as telas usam ----------
const esperarSave = async () => { for (let i = 0; i < 1200 && !Save.carregado; i++) await new Promise((r) => setTimeout(r, 100)); };

export async function iniciar() {
  Save.aoGravar = noSaveGravou;
  await esperarSave();   // o BootScene lê o save depois de carregar a arte
  const r = await chamar('GET', 'eu');
  estado.disponivel = !!(r.json && r.ok);
  if (estado.disponivel && r.logado) {
    estado.logado = true; estado.email = r.email;
    await reconciliar();
  } else if (estado.disponivel && Save.conta.email) {
    registro({ email: '', sujo: false });   // a sessão acabou: o progresso local continua valendo
  }
  mudou();
  return estado;
}

async function acessar(caminho, email, senha) {
  const r = await chamar('POST', caminho, { email, senha });
  if (!r.ok) return { ok: false, mensagem: r.mensagem || (r.rede ? 'Sem conexão com o servidor.' : 'Não deu certo. Tente de novo.'), espere: r.espere, codigo: r.codigo };
  estado.logado = true; estado.email = r.email; estado.aviso = '';
  const rec = await reconciliar();
  mudou();
  return { ok: true, email: r.email, acao: rec.acao };
}
export const criar = (email, senha) => acessar('criar', email, senha);
export const entrar = (email, senha) => acessar('entrar', email, senha);

function aoDeslogar() {
  parar();
  estado.logado = false; estado.email = ''; estado.conflito = null; estado.aviso = '';
  Save.definirConta({});
  mudou();
}

export async function sair() {
  if (estado.logado && Save.conta.sujo && !estado.conflito) await enviar();   // não perde o que faltava mandar
  await chamar('POST', 'sair');
  aoDeslogar();
  return { ok: true };
}

export async function apagarConta(senha) {
  const r = await chamar('POST', 'apagar', { senha });
  if (!r.ok) return { ok: false, mensagem: r.mensagem || 'Não deu certo. Tente de novo.', espere: r.espere };
  aoDeslogar();
  return { ok: true };
}

/** Resolve o conflito: 'servidor' = vale o da conta; 'aparelho' = vale o deste aparelho. */
export async function resolverConflito(qual) {
  const c = estado.conflito;
  if (!c) return { ok: true };
  estado.conflito = null; estado.aviso = '';
  if (qual === 'servidor') {
    Save.deConta(c.servidor.progresso);
    registro({ email: estado.email, revisao: c.servidor.revisao, sujo: false });
    mudou();
    return { ok: true };
  }
  registro({ email: estado.email, revisao: c.servidor.revisao, sujo: true });
  mudou();
  return enviar();
}

/** Baixa uma cópia do progresso em arquivo (serve sem conta também). */
export function baixarCopia() {
  const texto = JSON.stringify({ jogo: 'naruto-chronicles', exportado: new Date().toISOString(), progresso: Save.paraConta() }, null, 2);
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'naruto-chronicles-progresso.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// Fechou ou escondeu a aba com mudança pendente: manda agora (keepalive sobrevive ao fechamento da página).
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || !estado.logado || estado.conflito || !Save.conta.sujo) return;
    try {
      fetch(BASE + 'progresso', {
        method: 'PUT', keepalive: true, credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-NC': '1' },
        body: JSON.stringify({ revisao: Save.conta.revisao || 0, progresso: Save.paraConta() }),
      }).then((r) => r.json()).then((j) => { if (j?.ok) { registro({ revisao: j.revisao, sujo: false }); } }).catch(() => {});
    } catch (e) { /* o próximo carregamento reenvia */ }
  });
}

export const Conta = { estado, iniciar, criar, entrar, sair, apagarConta, enviar, resolverConflito, baixarCopia, resumo, aoMudar };
