// Teste da API de contas contra um servidor de pé (wrangler dev ou o site publicado).
//   node tools/testes/contas_api.mjs [http://localhost:8788]            (completo, no PC com wrangler dev)
//   node tools/testes/contas_api.mjs https://<site>.workers.dev --remoto   (só o essencial, sem estourar os limites do site de verdade)
// Cria contas de teste com e-mails @teste.invalid e apaga as que consegue no fim. Usa um IP falso por rodada (o limite por IP
// só vale para o endereço que o Cloudflare informa; no PC o cabeçalho CF-Connecting-IP é aceito do cliente).
const REMOTO = process.argv.includes('--remoto');
const BASE = (process.argv.find((a) => a.startsWith('http')) || 'http://localhost:8788').replace(/\/$/, '');
const IP = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
const sufixo = Math.random().toString(36).slice(2, 8);
const SENHA = 'senha-de-teste-123';
let falhas = 0, total = 0;

function conferir(nome, ok, extra = '') {
  total++;
  if (!ok) falhas++;
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}${ok ? '' : `  ${extra}`}`);
}

class Cliente {
  constructor() { this.cookie = ''; }
  async chamar(metodo, caminho, corpo, { semNC = false, origem = null, ip = IP } = {}) {
    const cab = { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip };
    if (!semNC) cab['X-NC'] = '1';
    if (this.cookie) cab.Cookie = this.cookie;
    if (origem) cab.Origin = origem;
    const r = await fetch(BASE + '/api/conta/' + caminho, { method: metodo, headers: cab, body: corpo === undefined ? undefined : (typeof corpo === 'string' ? corpo : JSON.stringify(corpo)) });
    const sc = r.headers.get('set-cookie');
    if (sc) { const par = sc.split(';')[0]; this.cookie = par.endsWith('=') ? '' : par; }
    let j = null; try { j = await r.json(); } catch (e) { /* sem corpo */ }
    return { status: r.status, j, sc };
  }
}
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const progresso = (ryo) => ({ versao: 2, ryo, liberados: ['kakashi'], apelido: 'T', fases: { campo_treinamento: { concluida: true, melhorRank: 'A', melhorTempo: 100 } }, desafios: {}, skins: {}, totais: { inimigos: 3, fasesConcluidas: 1, ryoGanho: ryo, partidas: 1 }, opcoes: { volumeMusica: 0.1 }, conta: { email: 'x', revisao: 9 } });

const a = new Cliente();
const emailA = `a-${sufixo}@teste.invalid`;

let r = await a.chamar('GET', 'eu');
conferir('GET eu sem login', r.status === 200 && r.j.logado === false, JSON.stringify(r));

r = await a.chamar('POST', 'criar', { email: 'sem-arroba', senha: SENHA });
conferir('e-mail inválido recusado', r.status === 400 && r.j.codigo === 'email_invalido');
r = await a.chamar('POST', 'criar', { email: emailA, senha: 'curta' });
conferir('senha curta recusada', r.status === 400 && r.j.codigo === 'senha_curta');
r = await a.chamar('POST', 'criar', '{isto não é json');
conferir('corpo quebrado recusado', r.status === 400);
r = await a.chamar('POST', 'criar', { email: emailA, senha: SENHA }, { semNC: true });
conferir('sem X-NC: 403', r.status === 403);
r = await a.chamar('POST', 'criar', { email: emailA, senha: SENHA }, { origem: 'https://outro.site' });
conferir('Origin de outro site: 403', r.status === 403);

r = await a.chamar('POST', 'criar', { email: emailA.toUpperCase(), senha: SENHA });
conferir('criar conta (e-mail em maiúsculas é normalizado)', r.status === 200 && r.j.email === emailA, JSON.stringify(r));
conferir('cookie HttpOnly + SameSite=Strict', /HttpOnly/i.test(r.sc || '') && /SameSite=Strict/i.test(r.sc || ''), r.sc);
conferir('cookie guarda token e não a senha', !(r.sc || '').includes(SENHA));
r = await new Cliente().chamar('POST', 'criar', { email: emailA, senha: SENHA });
conferir('e-mail repetido: 409', r.status === 409 && r.j.codigo === 'email_em_uso');
r = await a.chamar('GET', 'eu');
conferir('GET eu logado', r.j.logado === true && r.j.email === emailA);

r = await a.chamar('GET', 'progresso');
conferir('progresso vazio no começo', r.status === 200 && r.j.existe === false && r.j.revisao === 0);
r = await a.chamar('PUT', 'progresso', { revisao: 0, progresso: { ryo: 5 } });
conferir('progresso inválido recusado', r.status === 400);
r = await a.chamar('PUT', 'progresso', { revisao: 0, progresso: progresso(500) });
conferir('1ª gravação: revisão 1', r.status === 200 && r.j.revisao === 1, JSON.stringify(r));
r = await a.chamar('GET', 'progresso');
conferir('lê de volta, sem opcoes/conta do aparelho', r.j.existe && r.j.progresso.ryo === 500 && r.j.progresso.opcoes === undefined && r.j.progresso.conta === undefined, JSON.stringify(r.j));
r = await a.chamar('PUT', 'progresso', { revisao: 1, progresso: progresso(600) });
conferir('gravar de novo em <10 s: 429', r.status === 429 && r.j.espere > 0, JSON.stringify(r));
r = await a.chamar('PUT', 'progresso', { revisao: 0, progresso: progresso(700) });
conferir('revisão velha: 409 com o progresso da conta', r.status === 409 && r.j.atual?.revisao === 1 && r.j.atual.progresso.ryo === 500, JSON.stringify(r.j));
console.log('     (esperando 10 s para a próxima gravação)');
await esperar(10_500);
r = await a.chamar('PUT', 'progresso', { revisao: 1, progresso: progresso(600) });
conferir('2ª gravação: revisão 2', r.status === 200 && r.j.revisao === 2, JSON.stringify(r));
const grande = progresso(1); grande.fases = { x: 'a'.repeat(17000) };
r = await a.chamar('PUT', 'progresso', { revisao: 2, progresso: grande });
conferir('progresso grande demais recusado', r.status === 400);

// segundo aparelho: entra com a mesma conta
const b = new Cliente();
r = await b.chamar('POST', 'entrar', { email: emailA, senha: 'senha-errada-xx' });
conferir('senha errada: 401 genérico', r.status === 401 && r.j.codigo === 'credenciais', JSON.stringify(r));
const msgErrada = r.j.mensagem;
r = await b.chamar('POST', 'entrar', { email: `nao-existe-${sufixo}@teste.invalid`, senha: SENHA });
conferir('e-mail que não existe: mesma mensagem', r.status === 401 && r.j.mensagem === msgErrada);
r = await b.chamar('POST', 'entrar', { email: emailA, senha: SENHA });
conferir('entrar com a senha certa', r.status === 200);
r = await b.chamar('GET', 'progresso');
conferir('outro aparelho lê o progresso da conta', r.j.existe && r.j.progresso.ryo === 600 && r.j.revisao === 2);

if (!REMOTO) {
// bloqueio por conta: 5 erros seguidos travam, até a senha certa
const c = new Cliente();
const emailC = `c-${sufixo}@teste.invalid`;
await c.chamar('POST', 'criar', { email: emailC, senha: SENHA });
const d = new Cliente();
let ultimo = null;
for (let i = 0; i < 5; i++) ultimo = await d.chamar('POST', 'entrar', { email: emailC, senha: 'errada-errada-1' });
conferir('5ª senha errada já avisa quanto esperar', ultimo.status === 401 && ultimo.j.espere >= 55, JSON.stringify(ultimo.j));
r = await d.chamar('POST', 'entrar', { email: emailC, senha: SENHA });
conferir('conta bloqueada recusa até a senha certa (429)', r.status === 429 && r.j.codigo === 'bloqueada', JSON.stringify(r));

}

// sair
r = await a.chamar('POST', 'sair');
conferir('sair', r.status === 200);
r = await a.chamar('GET', 'progresso');
conferir('depois de sair: 401', r.status === 401);
r = await b.chamar('GET', 'eu');
conferir('o outro aparelho continua logado', r.j.logado === true);

// apagar
r = await b.chamar('POST', 'apagar', { senha: 'senha-errada-xx' });
conferir('apagar com senha errada: 401', r.status === 401);
r = await b.chamar('POST', 'apagar', { senha: SENHA });
conferir('apagar conta', r.status === 200);
r = await new Cliente().chamar('POST', 'entrar', { email: emailA, senha: SENHA });
conferir('conta apagada não entra mais', r.status === 401);

if (!REMOTO) {
// limite por IP: depois de 10 entradas por IP, 429
const ipLimite = `10.${Math.floor(Math.random() * 250)}.9.${1 + Math.floor(Math.random() * 250)}`;
let barrou = null;
for (let i = 0; i < 12 && !barrou; i++) {
  const x = await new Cliente().chamar('POST', 'entrar', { email: `x${i}-${sufixo}@teste.invalid`, senha: SENHA }, { ip: ipLimite });
  if (x.status === 429) barrou = i + 1;
}
conferir('limite por IP barra a 11ª tentativa', barrou === 11, `barrou em ${barrou}`);

}

// (a conta de teste do bloqueio por tentativas fica no banco local; é só do PC)
console.log(`\n${total - falhas}/${total} verificações passaram.`);
process.exit(falhas ? 1 : 0);
