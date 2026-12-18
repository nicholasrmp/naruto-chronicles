// Worker ÚNICO do Naruto Chronicles na Cloudflare: o site (arquivos estáticos) + salas do multiplayer + contas.
// Só o que começa com /salas/ ou /api/ chega até aqui (run_worker_first em tools/publicar/wrangler.jsonc);
// o resto é servido direto dos arquivos, sem acordar o Worker. Mesmo endereço = sem CORS e cookie de login simples.
//   /salas/...      salas do multiplayer (servidor/salas.js)
//   /api/conta/...  conta com e-mail e senha + progresso salvo (servidor/contas.js)
import { Sala, tratarSalas } from './salas.js';
import { Limitador } from './limites.js';
import { tratarConta } from './contas.js';

export { Sala, Limitador };

export default {
  async fetch(pedido, env) {
    const caminho = new URL(pedido.url).pathname;
    if (caminho.startsWith('/salas/')) return tratarSalas(pedido, env);
    if (caminho.startsWith('/api/conta/')) return tratarConta(pedido, env);
    if (caminho.startsWith('/api/')) {
      return new Response('{"ok":false}', { status: 404, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    return env.ASSETS ? env.ASSETS.fetch(pedido) : new Response('Não encontrado', { status: 404 });
  },
};
