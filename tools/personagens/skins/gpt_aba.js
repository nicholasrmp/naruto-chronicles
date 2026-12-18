// Frente 1 (2026-12-16) — ajudantes para a aba do ChatGPT (skins pelo GPT). Colar com javascript_tool.
window.ncSk = {
  caixa: () => document.querySelector('[contenteditable=true]'),
  // limpa o rascunho compartilhado, escreve o pedido, confere e envia
  async pedir(texto) {
    const e = this.caixa(); e.focus();
    document.execCommand('selectAll'); document.execCommand('delete');
    document.execCommand('insertText', false, texto);
    await new Promise((r) => setTimeout(r, 400));
    const t = e.innerText.trim();
    if (t !== texto.trim()) return 'RASCUNHO DIFERENTE: ' + t.slice(0, 80);
    for (let i = 0; i < 40; i++) {   // espera o anexo subir
      const b = [...document.querySelectorAll('button')].find((x) => /send|enviar/i.test(x.getAttribute('aria-label') || ''));
      if (b && !b.disabled) { b.click(); return 'enviado ' + t.length; }
      await new Promise((r) => setTimeout(r, 500));
    }
    return 'sem botão de enviar';
  },
  geradas() {
    const v = [...document.querySelectorAll('main img')].filter((x) => /^Generated|^Imagem gerada/i.test(x.alt) && x.naturalWidth >= 600);
    return v.filter((im, i) => v.findIndex((o) => o.src === im.src) === i);
  },
  ocupado: () => [...document.querySelectorAll('button')].some((x) => /stop|parar/i.test(x.getAttribute('aria-label') || '')),
  async esperar(n, s = 38) {
    for (let i = 0; i < s; i++) { if (this.geradas().length >= n && !this.ocupado()) break; await new Promise((r) => setTimeout(r, 1000)); }
    return { geradas: this.geradas().length, ocupado: this.ocupado() };
  },
  // manda as imagens geradas (índices) ao receptor de lote; a aba navega para a resposta
  async enviar(nomes, porta = 8099) {
    const g = this.geradas(), lote = [];
    for (const [i, nome] of Object.entries(nomes)) {
      const im = g.at(+i); if (!im) continue;
      const blob = await (await fetch(im.src)).blob();
      const b64 = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result.split(',')[1]); fr.readAsDataURL(blob); });
      lote.push({ nome, dados: b64 });
    }
    const f = document.createElement('form'); f.method = 'POST'; f.action = `http://127.0.0.1:${porta}/`;
    const inp = document.createElement('input'); inp.type = 'hidden'; inp.name = 'lote'; inp.value = JSON.stringify(lote); f.appendChild(inp);
    document.body.appendChild(f); setTimeout(() => f.submit(), 200);
    return lote.map((x) => x.nome + ' ' + x.dados.length);
  },
};
'ncSk pronto';
