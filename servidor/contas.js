// Contas do jogo: e-mail + senha, e o progresso (save) guardado na conta. Cloudflare Worker + D1.
//
//   GET  /api/conta/eu          -> { ok, logado, email? }                (também diz se as contas estão no ar)
//   POST /api/conta/criar       { email, senha }       -> cria e já entra
//   POST /api/conta/entrar      { email, senha }
//   POST /api/conta/sair
//   POST /api/conta/apagar      { senha }              -> apaga a conta e o progresso
//   GET  /api/conta/progresso   -> { ok, existe, progresso?, revisao?, atualizado_em? }
//   PUT  /api/conta/progresso   { revisao, progresso } -> 409 { atual } se a conta já tem uma revisão mais nova
//
// Segredo (nunca em arquivo do projeto): PIMENTA, via `wrangler secret put PIMENTA` (no PC: tools/publicar/.dev.vars).
// Binding: CONTAS (D1). Variável opcional: ITERACOES (custo do PBKDF2; o plano gratuito dá 10 ms de CPU por pedido).
// Defesas: PBKDF2-SHA256 com sal por conta e pimenta; limite por IP (Limitador) e bloqueio por conta; cookie HttpOnly
// SameSite=Strict + cabeçalho X-NC + conferência de Origin contra CSRF; resposta igual para e-mail e senha errados.

const COOKIE = 'nc_sessao';
const SESSAO_MS = 30 * 24 * 3600 * 1000;
const ITERACOES_PADRAO = 50_000;
const SENHA_MIN = 10, SENHA_MAX = 200;
const MAX_CORPO = 20_000;
const MAX_PROGRESSO = 16_000;          // caracteres do save em JSON
const INTERVALO_GRAVAR_MS = 10_000;    // o jogo grava no máximo a cada 30 s; isto só barra abuso
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const enc = new TextEncoder();

// ---------- respostas ----------
function json(status, corpo, extra = {}) {
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } });
}
const erro = (status, codigo, mensagem, mais = {}) => json(status, { ok: false, codigo, mensagem, ...mais });

// ---------- ferramentas ----------
const b64 = (u8) => { let s = ''; u8.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s); };
const deb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (u8) => [...u8].map((b) => b.toString(16).padStart(2, '0')).join('');
const aleatorio = (n) => crypto.getRandomValues(new Uint8Array(n));
const sha256hex = async (txt) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(txt))));

function igual(a, b) {   // tempo constante
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a[i] ^ b[i];
  return r === 0;
}

const iteracoesAtuais = (env) => {
  const n = parseInt(env.ITERACOES, 10);
  return n >= 1000 && n <= 1_000_000 ? n : ITERACOES_PADRAO;
};

// senha -> HMAC com a pimenta -> PBKDF2-SHA256 com o sal da conta. Quem roubar só o banco não consegue nem testar senhas.
export async function derivar(env, senha, sal, iteracoes) {
  const kp = await crypto.subtle.importKey('raw', enc.encode(env.PIMENTA), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const pre = await crypto.subtle.sign('HMAC', kp, enc.encode(senha.normalize('NFKC')));
  const kd = await crypto.subtle.importKey('raw', pre, 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteracoes }, kd, 256));
}

const normalizarEmail = (e) => (typeof e === 'string' ? e.trim().toLowerCase() : '');
const emailValido = (e) => e.length <= 254 && EMAIL.test(e);

function lerCookie(pedido) {
  const c = pedido.headers.get('Cookie') || '';
  const m = new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]{20,80})`).exec(c);
  return m ? m[1] : null;
}

function cookieSessao(url, valor, maxAge) {
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]';
  return `${COOKIE}=${valor}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${local && url.protocol === 'http:' ? '' : '; Secure'}`;
}

function ipDe(pedido) { return pedido.headers.get('CF-Connecting-IP') || 'local'; }

async function limite(env, pedido, nome, max, janelaMs) {
  if (!env.LIMITES) return null;   // sem o limitador (teste de unidade): o bloqueio por conta continua
  try {
    const r = await env.LIMITES.get(env.LIMITES.idFromName(ipDe(pedido))).fetch('https://limite/', {
      method: 'POST', body: JSON.stringify({ chave: nome, max, janelaMs }),
    });
    const j = await r.json();
    return j.ok ? null : j.espere;
  } catch (e) { return null; }
}

const tempoDeBloqueio = (falhas) => (falhas >= 15 ? 900_000 : falhas >= 10 ? 300_000 : falhas >= 5 ? 60_000 : 0);

async function criarSessao(env, usuarioId) {
  const token = b64(aleatorio(32)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const agora = Date.now();
  await env.CONTAS.batch([
    env.CONTAS.prepare('DELETE FROM sessoes WHERE usuario_id = ? AND expira_em < ?').bind(usuarioId, agora),
    env.CONTAS.prepare('INSERT INTO sessoes (token_hash, usuario_id, expira_em) VALUES (?, ?, ?)').bind(await sha256hex(token), usuarioId, agora + SESSAO_MS),
  ]);
  return token;
}

async function sessaoDe(env, pedido) {
  const token = lerCookie(pedido);
  if (!token) return null;
  return env.CONTAS.prepare(
    'SELECT u.id AS id, u.email AS email, s.token_hash AS token_hash FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id WHERE s.token_hash = ? AND s.expira_em > ?',
  ).bind(await sha256hex(token), Date.now()).first();
}

async function lerCorpo(pedido) {
  const texto = await pedido.text();
  if (texto.length > MAX_CORPO) return null;
  try { const c = JSON.parse(texto); return c && typeof c === 'object' ? c : null; } catch (e) { return null; }
}

function validarProgresso(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return 'Progresso inválido.';
  const { conta, opcoes, ...resto } = p;   // não guardamos o que é só deste aparelho
  if (!Number.isInteger(resto.versao)) return 'Progresso sem versão.';
  if (!(typeof resto.ryo === 'number' && isFinite(resto.ryo) && resto.ryo >= 0)) return 'Ryō inválido.';
  if (!Array.isArray(resto.liberados) || resto.liberados.length > 200 || resto.liberados.some((x) => typeof x !== 'string' || x.length > 60)) return 'Ninjas inválidos.';
  for (const k of ['fases', 'desafios', 'skins', 'totais']) if (resto[k] !== undefined && (typeof resto[k] !== 'object' || resto[k] === null || Array.isArray(resto[k]))) return `Campo ${k} inválido.`;
  if (JSON.stringify(resto).length > MAX_PROGRESSO) return 'Progresso grande demais.';
  return null;
}
const semLocal = (p) => { const { conta, opcoes, ...resto } = p; return resto; };

// ---------- roteador ----------
export async function tratarConta(pedido, env) {
  const url = new URL(pedido.url);
  const rota = url.pathname.slice('/api/conta/'.length);
  const metodo = pedido.method;

  if (!env.CONTAS || !env.PIMENTA) return erro(503, 'indisponivel', 'As contas não estão disponíveis neste servidor.');

  // CSRF: pedido que muda algo precisa do cabeçalho X-NC (força a verificação de CORS) e de Origin do próprio site
  if (metodo !== 'GET') {
    if (pedido.headers.get('X-NC') !== '1') return erro(403, 'proibido', 'Pedido recusado.');
    const origem = pedido.headers.get('Origin');
    if (origem && origem !== url.origin) return erro(403, 'proibido', 'Pedido recusado.');
  }

  try {
    if (rota === 'eu' && metodo === 'GET') {
      const s = await sessaoDe(env, pedido);
      return json(200, s ? { ok: true, logado: true, email: s.email } : { ok: true, logado: false });
    }
    if (rota === 'criar' && metodo === 'POST') return await criar(pedido, env, url);
    if (rota === 'entrar' && metodo === 'POST') return await entrar(pedido, env, url);
    if (rota === 'sair' && metodo === 'POST') return await sair(pedido, env, url);
    if (rota === 'apagar' && metodo === 'POST') return await apagar(pedido, env, url);
    if (rota === 'progresso' && metodo === 'GET') return await lerProgresso(pedido, env);
    if (rota === 'progresso' && metodo === 'PUT') return await gravarProgresso(pedido, env);
  } catch (e) {
    console.error('conta:', e && e.message);
    return erro(500, 'falha', 'Algo deu errado no servidor. Tente de novo em instantes.');
  }
  return erro(404, 'nao_achado', 'Rota desconhecida.');
}

// ---------- ações ----------
async function criar(pedido, env, url) {
  const espere = await limite(env, pedido, 'criar', 5, 3_600_000);
  if (espere) return erro(429, 'muitas_tentativas', 'Muitas contas criadas daqui. Espere um pouco.', { espere });
  const c = await lerCorpo(pedido);
  const email = normalizarEmail(c?.email);
  const senha = typeof c?.senha === 'string' ? c.senha : '';
  if (!emailValido(email)) return erro(400, 'email_invalido', 'Esse e-mail não parece certo.');
  if (senha.length < SENHA_MIN) return erro(400, 'senha_curta', `A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`);
  if (senha.length > SENHA_MAX) return erro(400, 'senha_longa', `A senha pode ter no máximo ${SENHA_MAX} caracteres.`);
  if ((await env.CONTAS.prepare('SELECT id FROM usuarios WHERE email = ?').bind(email).first())) return erro(409, 'email_em_uso', 'Já existe uma conta com esse e-mail.');

  const sal = aleatorio(16), iteracoes = iteracoesAtuais(env);
  const hash = await derivar(env, senha, sal, iteracoes);
  let id;
  try {
    const r = await env.CONTAS.prepare('INSERT INTO usuarios (email, sal, hash, iteracoes, criado_em) VALUES (?, ?, ?, ?, ?)')
      .bind(email, b64(sal), b64(hash), iteracoes, Date.now()).run();
    id = r.meta.last_row_id;
  } catch (e) { return erro(409, 'email_em_uso', 'Já existe uma conta com esse e-mail.'); }
  const token = await criarSessao(env, id);
  return json(200, { ok: true, email }, { 'Set-Cookie': cookieSessao(url, token, SESSAO_MS / 1000) });
}

// confere a senha da conta `u` aplicando o bloqueio por tentativas; devolve null se certa, ou a Response de erro
async function conferirSenha(env, u, senha) {
  const agora = Date.now();
  if (u.bloqueado_ate > agora) return erro(429, 'bloqueada', 'Muitas tentativas erradas. Espere um pouco.', { espere: Math.ceil((u.bloqueado_ate - agora) / 1000) });
  const hash = await derivar(env, senha, deb64(u.sal), u.iteracoes);
  if (igual(hash, deb64(u.hash))) {
    if (u.falhas) await env.CONTAS.prepare('UPDATE usuarios SET falhas = 0, bloqueado_ate = 0 WHERE id = ?').bind(u.id).run();
    if (u.iteracoes < iteracoesAtuais(env)) {   // sobe o custo da senha antiga sem o jogador notar
      const sal = aleatorio(16), it = iteracoesAtuais(env);
      const novo = await derivar(env, senha, sal, it);
      await env.CONTAS.prepare('UPDATE usuarios SET sal = ?, hash = ?, iteracoes = ? WHERE id = ?').bind(b64(sal), b64(novo), it, u.id).run();
    }
    return null;
  }
  const falhas = u.falhas + 1, bloqueio = tempoDeBloqueio(falhas);
  await env.CONTAS.prepare('UPDATE usuarios SET falhas = ?, bloqueado_ate = ? WHERE id = ?').bind(falhas, bloqueio ? agora + bloqueio : 0, u.id).run();
  return erro(401, 'credenciais', 'E-mail ou senha incorretos.', bloqueio ? { espere: Math.ceil(bloqueio / 1000) } : {});
}

async function entrar(pedido, env, url) {
  const espere = await limite(env, pedido, 'entrar', 10, 900_000);
  if (espere) return erro(429, 'muitas_tentativas', 'Muitas tentativas daqui. Espere um pouco.', { espere });
  const c = await lerCorpo(pedido);
  const email = normalizarEmail(c?.email);
  const senha = typeof c?.senha === 'string' ? c.senha : '';
  if (!emailValido(email) || !senha || senha.length > SENHA_MAX) return erro(401, 'credenciais', 'E-mail ou senha incorretos.');
  const u = await env.CONTAS.prepare('SELECT id, sal, hash, iteracoes, falhas, bloqueado_ate FROM usuarios WHERE email = ?').bind(email).first();
  if (!u) {   // gasta o mesmo tempo, para não revelar se o e-mail existe
    await derivar(env, senha, new Uint8Array(16), iteracoesAtuais(env));
    return erro(401, 'credenciais', 'E-mail ou senha incorretos.');
  }
  const falhou = await conferirSenha(env, u, senha);
  if (falhou) return falhou;
  const token = await criarSessao(env, u.id);
  return json(200, { ok: true, email }, { 'Set-Cookie': cookieSessao(url, token, SESSAO_MS / 1000) });
}

async function sair(pedido, env, url) {
  const token = lerCookie(pedido);
  if (token) await env.CONTAS.prepare('DELETE FROM sessoes WHERE token_hash = ?').bind(await sha256hex(token)).run();
  return json(200, { ok: true }, { 'Set-Cookie': cookieSessao(url, '', 0) });
}

async function apagar(pedido, env, url) {
  const s = await sessaoDe(env, pedido);
  if (!s) return erro(401, 'sem_sessao', 'Entre na conta primeiro.');
  const c = await lerCorpo(pedido);
  const senha = typeof c?.senha === 'string' ? c.senha : '';
  const u = await env.CONTAS.prepare('SELECT id, sal, hash, iteracoes, falhas, bloqueado_ate FROM usuarios WHERE id = ?').bind(s.id).first();
  const falhou = await conferirSenha(env, u, senha);
  if (falhou) return falhou;
  await env.CONTAS.batch([
    env.CONTAS.prepare('DELETE FROM progressos WHERE usuario_id = ?').bind(s.id),
    env.CONTAS.prepare('DELETE FROM sessoes WHERE usuario_id = ?').bind(s.id),
    env.CONTAS.prepare('DELETE FROM usuarios WHERE id = ?').bind(s.id),
  ]);
  return json(200, { ok: true }, { 'Set-Cookie': cookieSessao(url, '', 0) });
}

async function lerProgresso(pedido, env) {
  const s = await sessaoDe(env, pedido);
  if (!s) return erro(401, 'sem_sessao', 'Entre na conta primeiro.');
  const r = await env.CONTAS.prepare('SELECT json, revisao, atualizado_em FROM progressos WHERE usuario_id = ?').bind(s.id).first();
  if (!r) return json(200, { ok: true, existe: false, revisao: 0 });
  return json(200, { ok: true, existe: true, progresso: JSON.parse(r.json), revisao: r.revisao, atualizado_em: r.atualizado_em });
}

async function gravarProgresso(pedido, env) {
  const s = await sessaoDe(env, pedido);
  if (!s) return erro(401, 'sem_sessao', 'Entre na conta primeiro.');
  const c = await lerCorpo(pedido);
  const problema = validarProgresso(c?.progresso);
  if (problema || !Number.isInteger(c?.revisao) || c.revisao < 0) return erro(400, 'progresso_invalido', problema || 'Revisão inválida.');
  const texto = JSON.stringify(semLocal(c.progresso));
  const agora = Date.now();
  const atual = await env.CONTAS.prepare('SELECT json, revisao, atualizado_em FROM progressos WHERE usuario_id = ?').bind(s.id).first();
  if (!atual) {
    try {
      await env.CONTAS.prepare('INSERT INTO progressos (usuario_id, json, revisao, atualizado_em) VALUES (?, ?, 1, ?)').bind(s.id, texto, agora).run();
      return json(200, { ok: true, revisao: 1, atualizado_em: agora });
    } catch (e) { /* outro aparelho gravou no mesmo instante: cai no conflito abaixo */ }
    const outro = await env.CONTAS.prepare('SELECT json, revisao, atualizado_em FROM progressos WHERE usuario_id = ?').bind(s.id).first();
    return json(409, { ok: false, codigo: 'conflito', mensagem: 'A conta já tem outro progresso.', atual: { progresso: JSON.parse(outro.json), revisao: outro.revisao, atualizado_em: outro.atualizado_em } });
  }
  if (atual.revisao !== c.revisao) {
    return json(409, { ok: false, codigo: 'conflito', mensagem: 'A conta tem um progresso mais novo.', atual: { progresso: JSON.parse(atual.json), revisao: atual.revisao, atualizado_em: atual.atualizado_em } });
  }
  if (agora - atual.atualizado_em < INTERVALO_GRAVAR_MS) return erro(429, 'devagar', 'Gravando rápido demais.', { espere: Math.ceil((INTERVALO_GRAVAR_MS - (agora - atual.atualizado_em)) / 1000) });
  const r = await env.CONTAS.prepare('UPDATE progressos SET json = ?, revisao = revisao + 1, atualizado_em = ? WHERE usuario_id = ? AND revisao = ?')
    .bind(texto, agora, s.id, c.revisao).run();
  if (!r.meta.changes) {
    const novo = await env.CONTAS.prepare('SELECT json, revisao, atualizado_em FROM progressos WHERE usuario_id = ?').bind(s.id).first();
    return json(409, { ok: false, codigo: 'conflito', mensagem: 'A conta tem um progresso mais novo.', atual: { progresso: JSON.parse(novo.json), revisao: novo.revisao, atualizado_em: novo.atualizado_em } });
  }
  return json(200, { ok: true, revisao: c.revisao + 1, atualizado_em: agora });
}
