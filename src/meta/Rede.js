// FRENTE INTERFACE (meta) — por onde as mensagens da sala e da luta viajam.
//   'direta': ligação direta entre navegadores (WebRTC), em estrela pelo anfitrião. O servidor de salas
//             (data/ui/rede.json) só apresenta um ao outro; os botões não passam por ele.
//   'abas':   BroadcastChannel, só janelas do mesmo navegador (quando não há servidor de salas).
// Quem usa (Sala.js e core/Lockstep.js) conta com: entrega na ordem em que cada um mandou, ninguém recebe a própria
// mensagem, e { tipo: 'caiu', de } quando uma ligação se perde (só na 'direta'; de = 'anfitriao' no convidado).

const PADRAO = { servidor: '', ice: [] };
const ATRASO_MIN = 3, ATRASO_MAX = 12;      // passos de 1/60 s entre apertar e valer
const BUSCA_MS = 1000;                      // anfitrião: de quanto em quanto tempo pergunta se chegou alguém
const PRAZO_LIGAR_MS = 10000;
const QUEDA_MS = 8000;                      // ligação "desconectada" há tanto tempo: caiu

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
let config = null;

async function lerConfig() {
  if (!config) {
    try { config = { ...PADRAO, ...(await (await fetch('data/ui/rede.json', { cache: 'no-store' })).json()) }; } catch (e) { config = PADRAO; }
  }
  return config;
}

// Que tipo de ligação dá para usar agora: { tipo: 'direta', internet, enderecos } | { tipo: 'abas' } | { tipo: 'fora' }
export async function descobrirRede() {
  const c = await lerConfig();
  try {
    const r = await fetch(`${c.servidor}/salas/ping`, { cache: 'no-store', signal: AbortSignal.timeout(2500) });
    const j = r.ok ? await r.json() : null;
    if (j?.ok) return { tipo: 'direta', internet: !!c.servidor, enderecos: j.enderecos || [] };
  } catch (e) { /* sem servidor */ }
  return { tipo: c.servidor ? 'fora' : 'abas' };
}

async function pedir(codigo, corpo, extra) {
  const c = await lerConfig();
  try {
    const r = await fetch(`${c.servidor}/salas/${codigo}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), cache: 'no-store', ...extra,
    });
    return { ...(await r.json()), status: r.status };
  } catch (e) { return { ok: false, status: 0 }; }
}

function ouvintes() {
  const lista = new Set();
  return {
    entregar: (m) => [...lista].forEach((fn) => fn(m)),
    ouvir: (fn) => { lista.add(fn); return () => lista.delete(fn); },   // devolve a função que para de ouvir
  };
}

// espera o navegador juntar os endereços, para oferta e resposta irem completas numa mensagem só
function juntarEnderecos(pc) {
  return new Promise((ok) => {
    if (pc.iceGatheringState === 'complete') { ok(); return; }
    const fim = () => { clearTimeout(t); pc.removeEventListener('icegatheringstatechange', ver); ok(); };
    const ver = () => { if (pc.iceGatheringState === 'complete') fim(); };
    const t = setTimeout(fim, 2500);
    pc.addEventListener('icegatheringstatechange', ver);
  });
}

function vigiar(pc, caiu) {
  let prazo = null;
  pc.addEventListener('connectionstatechange', () => {
    clearTimeout(prazo);
    if (pc.connectionState === 'failed') caiu();
    else if (pc.connectionState === 'disconnected') prazo = setTimeout(caiu, QUEDA_MS);
  });
}

function canalAbas(codigo) {
  const bc = new BroadcastChannel(`nc:sala:${codigo}`);
  const meus = ouvintes();
  let aberto = true;
  bc.onmessage = (e) => meus.entregar(e.data);
  return {
    enviar(msg) { if (aberto) bc.postMessage(msg); },
    ouvir: meus.ouvir,
    atraso: () => ATRASO_MIN,
    fechar() { aberto = false; bc.close(); },
  };
}

// despede um par: o fechamento do canal de dados deixa sair o que ainda está na fila
function fecharPar(pc, dc) {
  dc?.close();
  setTimeout(() => pc.close(), 300);
}

async function canalAnfitriao(codigo, id) {
  const cfg = await lerConfig();
  const abriu = await pedir(codigo, { acao: 'abrir', de: id });
  if (!abriu.ok) return { ocupado: abriu.status === 409, motivo: 'O servidor de salas não respondeu.' };

  const pares = new Map();   // id do convidado -> { id, pc, dc, volta }
  const meus = ouvintes();
  let aberto = true, busca = null;

  const soltar = (par) => {
    if (pares.get(par.id) !== par) return;
    pares.delete(par.id);
    par.pc.close();
    if (aberto) meus.entregar({ tipo: 'caiu', de: par.id });
  };

  const ligarDados = (par, dc) => {
    par.dc = dc;
    dc.onclose = () => soltar(par);
    dc.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.__pong !== undefined) { par.volta = performance.now() - m.__pong; return; }
      if (m.p === undefined) m.de = par.id;   // mensagem de sala: quem manda é o dono da ligação
      // mensagem da luta: os outros convidados também precisam dela
      else for (const o of pares.values()) if (o !== par && o.dc?.readyState === 'open') o.dc.send(e.data);
      meus.entregar(m);
    };
  };

  const atender = async (de, oferta) => {
    pares.get(de)?.pc.close();
    const par = { id: de, pc: new RTCPeerConnection({ iceServers: cfg.ice }), dc: null, volta: null };
    pares.set(de, par);
    vigiar(par.pc, () => soltar(par));
    par.pc.ondatachannel = (e) => ligarDados(par, e.channel);
    await par.pc.setRemoteDescription(oferta);
    await par.pc.setLocalDescription(await par.pc.createAnswer());
    await juntarEnderecos(par.pc);
    await pedir(codigo, { acao: 'mandar', de: id, para: de, dados: { resposta: par.pc.localDescription } });
  };

  const buscar = async () => {
    const r = await pedir(codigo, { acao: 'buscar', de: id, para: 'anfitriao' });
    if (!aberto) return;
    if (r.status === 404) await pedir(codigo, { acao: 'abrir', de: id });   // o servidor reiniciou
    for (const m of r.mensagens || []) if (m.dados?.oferta) atender(m.de, m.dados.oferta).catch(() => { /* convidado desistiu */ });
    busca = setTimeout(buscar, BUSCA_MS);
  };
  buscar();

  const enviar = (msg) => {
    const texto = JSON.stringify(msg);
    for (const par of pares.values()) if (par.dc?.readyState === 'open') par.dc.send(texto);
  };
  const medir = setInterval(() => enviar({ __ping: performance.now() }), 1000);   // ida e volta de cada convidado

  return {
    canal: {
      enviar(msg) { if (aberto) enviar(msg); },
      ouvir: meus.ouvir,
      // o caminho mais longo entre dois jogadores passa pelo anfitrião: as duas idas mais demoradas
      atraso() {
        const idas = [...pares.values()].map((p) => (p.volta ?? 60) / 2).sort((a, b) => b - a);
        const pior = (idas[0] || 0) + (idas[1] || 0);
        return Math.max(ATRASO_MIN, Math.min(ATRASO_MAX, Math.ceil(pior / (1000 / 60)) + 2));
      },
      fechar() {
        aberto = false;
        clearTimeout(busca);
        clearInterval(medir);
        pedir(codigo, { acao: 'fechar', de: id }, { keepalive: true });
        for (const par of pares.values()) fecharPar(par.pc, par.dc);
        pares.clear();
      },
    },
  };
}

async function canalConvidado(codigo, id) {
  const cfg = await lerConfig();
  const pc = new RTCPeerConnection({ iceServers: cfg.ice });
  const dc = pc.createDataChannel('nc');
  const meus = ouvintes();
  let aberto = true;
  const caiu = () => { if (!aberto) return; aberto = false; pc.close(); meus.entregar({ tipo: 'caiu', de: 'anfitriao' }); };
  const desistir = (motivo) => { aberto = false; pc.close(); return { motivo }; };
  dc.onclose = caiu;
  dc.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.__ping !== undefined) { dc.send(JSON.stringify({ __pong: m.__ping })); return; }
    meus.entregar(m);
  };

  await pc.setLocalDescription(await pc.createOffer());
  await juntarEnderecos(pc);
  const mandou = await pedir(codigo, { acao: 'mandar', de: id, para: 'anfitriao', dados: { oferta: pc.localDescription } });
  if (!mandou.ok) return desistir(mandou.status === 404 ? 'Sala não encontrada.' : 'O servidor de salas não respondeu.');

  const limite = performance.now() + PRAZO_LIGAR_MS;
  let resposta = null;
  while (!resposta && performance.now() < limite) {
    await dormir(400);
    const r = await pedir(codigo, { acao: 'buscar', de: id, para: id });
    resposta = r.mensagens?.find((m) => m.dados?.resposta)?.dados.resposta;
  }
  if (!resposta) return desistir('O anfitrião não respondeu.');
  await pc.setRemoteDescription(resposta);
  while (dc.readyState !== 'open' && performance.now() < limite) await dormir(50);
  if (dc.readyState !== 'open') return desistir('Não deu para ligar direto com o anfitrião.');
  vigiar(pc, caiu);

  return {
    canal: {
      enviar(msg) { if (aberto && dc.readyState === 'open') dc.send(JSON.stringify(msg)); },
      ouvir: meus.ouvir,
      atraso: () => ATRASO_MIN,   // quem decide o atraso é o anfitrião, na ficha
      fechar() { aberto = false; fecharPar(pc, dc); },
    },
  };
}

// Devolve { canal } ou { motivo, ocupado } (ocupado = já existe sala com esse código).
export async function abrirCanal(codigo, { rede, anfitriao, id }) {
  if (rede.tipo === 'fora') return { motivo: 'O servidor de salas está fora do ar.' };
  if (rede.tipo === 'abas') return { canal: canalAbas(codigo) };
  return anfitriao ? canalAnfitriao(codigo, id) : canalConvidado(codigo, id);
}
