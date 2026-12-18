// Servidor de salas para a INTERNET: Cloudflare Worker + Durable Object (um objeto por código de sala).
// Só apresenta um jogador ao outro (oferta e resposta da ligação direta); os botões da luta não passam por aqui.
// Mesmo protocolo do tools/salas_local.py (rede local). Como publicar: servidor/LEIAME.md.
//   GET  /salas/ping           -> { ok }
//   POST /salas/<CODIGO> JSON  -> { acao: abrir | fechar | mandar | buscar, de, para?, dados? }
// Nada é gravado em disco: se o objeto for reciclado, o anfitrião abre a sala de novo na próxima busca.

const VALIDADE_MS = 90_000;   // sem o anfitrião buscar: a sala some
const MAX_CORPO = 20_000;
const MAX_CAIXA = 32;
const CODIGO = /^\/salas\/([A-Z0-9]{4})$/;
const NOME = /^[A-Za-z0-9-]{1,40}$/;

// ORIGEM (variável do wrangler.toml): endereço do site do jogo; "*" deixa qualquer página pedir
const cabecalhos = (env) => ({
  'Access-Control-Allow-Origin': env.ORIGEM || '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
});
const responder = (env, status, corpo) => new Response(JSON.stringify(corpo), {
  status, headers: { ...cabecalhos(env), 'Content-Type': 'application/json' },
});

export default {
  async fetch(pedido, env) {
    const caminho = new URL(pedido.url).pathname;
    if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: cabecalhos(env) });
    if (caminho === '/salas/ping') return responder(env, 200, { ok: true });
    const m = CODIGO.exec(caminho);
    if (!m || pedido.method !== 'POST') return responder(env, 404, { ok: false });
    return env.SALAS.get(env.SALAS.idFromName(m[1])).fetch(pedido);
  },
};

export class Sala {
  constructor(estado, env) {
    this.env = env;
    this.sala = null;   // { dono, visto, caixas: Map(para -> [ {de, dados} ]) }
  }

  async fetch(pedido) {
    const texto = await pedido.text();
    let corpo = null;
    if (texto.length <= MAX_CORPO) { try { corpo = JSON.parse(texto); } catch (e) { /* inválido */ } }
    const [status, resposta] = this.tratar(corpo);
    return responder(this.env, status, resposta);
  }

  tratar(p) {
    const { acao, de, para, dados } = p || {};
    if (typeof de !== 'string' || !NOME.test(de)) return [400, { ok: false }];
    const agora = Date.now();
    if (this.sala && agora - this.sala.visto > VALIDADE_MS) this.sala = null;
    const sala = this.sala;
    if (acao === 'abrir') {
      if (sala && sala.dono !== de) return [409, { ok: false }];
      this.sala = { dono: de, visto: agora, caixas: new Map() };
      return [200, { ok: true }];
    }
    if (!sala) return [404, { ok: false }];
    if (acao === 'fechar') {
      if (sala.dono === de) this.sala = null;
      return [200, { ok: true }];
    }
    if (acao === 'mandar') {
      if (typeof para !== 'string' || !NOME.test(para)) return [400, { ok: false }];
      const caixa = sala.caixas.get(para) || [];
      if (caixa.length >= MAX_CAIXA || sala.caixas.size > MAX_CAIXA) return [429, { ok: false }];
      caixa.push({ de, dados });
      sala.caixas.set(para, caixa);
      return [200, { ok: true }];
    }
    if (acao === 'buscar') {
      const dono = sala.dono === de;
      if (para !== (dono ? 'anfitriao' : de)) return [403, { ok: false }];
      if (dono) sala.visto = agora;
      const mensagens = sala.caixas.get(para) || [];
      sala.caixas.delete(para);
      return [200, { ok: true, mensagens }];
    }
    return [400, { ok: false }];
  }
}
