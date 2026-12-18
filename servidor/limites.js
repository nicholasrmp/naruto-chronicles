// Limitador de tentativas: um Durable Object por IP (idFromName). Conta em memória, janela deslizante.
// Não grava em disco de propósito: cada gravação gastaria a cota diária gratuita de escritas.
// Se o objeto for reciclado a contagem recomeça; o bloqueio por conta (tabela usuarios) continua valendo.
//   POST { chave, max, janelaMs } -> { ok: true } | { ok: false, espere: segundos }

export class Limitador {
  constructor() {
    this.janelas = new Map();   // chave -> [instantes]
  }

  async fetch(pedido) {
    let p = null;
    try { p = await pedido.json(); } catch (e) { /* inválido */ }
    if (!p || typeof p.chave !== 'string' || !(p.max > 0) || !(p.janelaMs > 0)) return resposta({ ok: false, espere: 60 });
    const agora = Date.now();
    const lista = (this.janelas.get(p.chave) || []).filter((t) => agora - t < p.janelaMs);
    if (lista.length >= p.max) {
      this.janelas.set(p.chave, lista);
      return resposta({ ok: false, espere: Math.max(1, Math.ceil((lista[0] + p.janelaMs - agora) / 1000)) });
    }
    lista.push(agora);
    this.janelas.set(p.chave, lista);
    if (this.janelas.size > 50) for (const [k, v] of this.janelas) if (!v.some((t) => agora - t < p.janelaMs)) this.janelas.delete(k);
    return resposta({ ok: true });
  }
}

const resposta = (corpo) => new Response(JSON.stringify(corpo), { headers: { 'Content-Type': 'application/json' } });
