// FRENTE INTERFACE — formulário em HTML por cima do jogo, para e-mail e senha.
// Por que HTML e não o teclado de letras do jogo: gerenciador de senhas, colar e teclado de celular só funcionam em <input> de verdade.
// Enquanto está aberto, as teclas ficam aqui dentro (stopPropagation): o Phaser não as vê, então W/A/S/D/J/K/espaço
// não mexem no menu por baixo. O jogo bloqueia o controle chamando `ctrl.empilhar({})` antes de abrir.

const ESTILO = `
.nc-fundo{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;font-family:Verdana,Arial,sans-serif}
.nc-caixa{box-sizing:border-box;width:min(92vw,400px);background:#f1e6c8;color:#1b1410;border:3px solid #1b1410;border-radius:4px;box-shadow:6px 6px 0 rgba(27,20,16,.55);padding:18px 20px 16px}
.nc-caixa h2{margin:0 0 4px;font-size:20px;letter-spacing:1px;color:#b3261e;text-transform:uppercase}
.nc-nota{margin:0 0 12px;font-size:12px;line-height:1.4;color:#4a3a2c}
.nc-caixa label{display:block;margin:8px 0 3px;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:.5px}
.nc-caixa input{box-sizing:border-box;width:100%;padding:9px 10px;font-size:16px;border:2px solid #1b1410;border-radius:3px;background:#fffaf0;color:#1b1410}
.nc-caixa input:focus{outline:3px solid #f28a1b;outline-offset:0}
.nc-erro{min-height:18px;margin:10px 0 0;font-size:13px;font-weight:bold;color:#b3261e}
.nc-botoes{display:flex;gap:10px;justify-content:flex-end;margin-top:12px}
.nc-botoes button{padding:9px 16px;font-size:14px;font-weight:bold;text-transform:uppercase;border:2px solid #1b1410;border-radius:3px;cursor:pointer;background:#e3d3a8;color:#1b1410}
.nc-botoes button.nc-ok{background:#f28a1b}
.nc-botoes button:disabled{opacity:.55;cursor:wait}
`;

function garantirEstilo() {
  if (document.getElementById('nc-estilo-campo')) return;
  const s = document.createElement('style');
  s.id = 'nc-estilo-campo';
  s.textContent = ESTILO;
  document.head.appendChild(s);
}

/**
 * Abre o formulário. Resolve com `true` quando `aoEnviar` devolve { ok: true }, ou `false` se o jogador cancelou.
 * campos: [{ id, rotulo, tipo: 'email'|'password'|'text', autocomplete, minimo? }]
 * aoEnviar(valores) -> Promise<{ ok, mensagem? }>  (mensagem aparece em vermelho e o formulário fica aberto)
 */
export function abrirFormulario({ titulo, nota = '', campos, botaoOk = 'ENVIAR', aoEnviar }) {
  garantirEstilo();
  return new Promise((resolver) => {
    const fundo = document.createElement('div');
    fundo.className = 'nc-fundo';
    fundo.setAttribute('role', 'dialog');
    fundo.setAttribute('aria-modal', 'true');
    const caixa = document.createElement('form');
    caixa.className = 'nc-caixa';
    caixa.noValidate = true;
    const h = document.createElement('h2'); h.textContent = titulo; caixa.appendChild(h);
    if (nota) { const p = document.createElement('p'); p.className = 'nc-nota'; p.textContent = nota; caixa.appendChild(p); }
    const entradas = {};
    campos.forEach((c, k) => {
      const l = document.createElement('label'); l.textContent = c.rotulo; l.htmlFor = `nc-campo-${c.id}`;
      const i = document.createElement('input');
      i.id = `nc-campo-${c.id}`; i.name = c.id; i.type = c.tipo || 'text';
      i.autocomplete = c.autocomplete || 'off'; i.spellcheck = false; i.autocapitalize = 'none'; i.maxLength = 254;
      if (k === 0) i.autofocus = true;
      entradas[c.id] = i;
      caixa.append(l, i);
    });
    const erro = document.createElement('p'); erro.className = 'nc-erro'; erro.setAttribute('role', 'alert'); caixa.appendChild(erro);
    const botoes = document.createElement('div'); botoes.className = 'nc-botoes';
    const cancelar = document.createElement('button'); cancelar.type = 'button'; cancelar.textContent = 'CANCELAR';
    const ok = document.createElement('button'); ok.type = 'submit'; ok.className = 'nc-ok'; ok.textContent = botaoOk;
    botoes.append(cancelar, ok); caixa.appendChild(botoes);
    fundo.appendChild(caixa);

    let ocupado = false;
    const fechar = (valor) => { fundo.remove(); resolver(valor); };
    cancelar.addEventListener('click', () => { if (!ocupado) fechar(false); });
    // o jogo não pode ouvir o que se digita aqui
    ['keydown', 'keyup', 'keypress'].forEach((tipo) => fundo.addEventListener(tipo, (ev) => {
      ev.stopPropagation();
      if (tipo === 'keydown' && ev.key === 'Escape' && !ocupado) { ev.preventDefault(); fechar(false); }
    }));
    caixa.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (ocupado) return;
      ocupado = true; ok.disabled = true; cancelar.disabled = true; erro.textContent = '';
      const valores = Object.fromEntries(Object.entries(entradas).map(([k, i]) => [k, i.value]));
      let r;
      try { r = await aoEnviar(valores); } catch (e) { r = { ok: false, mensagem: 'Algo deu errado. Tente de novo.' }; }
      ocupado = false; ok.disabled = false; cancelar.disabled = false;
      if (r?.ok) { fechar(true); return; }
      erro.textContent = r?.mensagem || 'Não deu certo.';
      const primeiraSenha = Object.values(entradas).find((i) => i.type === 'password');
      if (primeiraSenha) primeiraSenha.value = '';
      (primeiraSenha || Object.values(entradas)[0]).focus();
    });
    document.body.appendChild(fundo);
    setTimeout(() => Object.values(entradas)[0].focus(), 0);
  });
}
