// NÚCLEO — troca de botões da partida em rede (lockstep, docs/PLANO_ONLINE.md e docs/CONTRATOS.md).
// Cada tela roda a luta inteira; só os botões viajam. O passo N só anda quando os botões de TODOS para o passo N chegaram.
// O que eu aperto agora vale ATRASO passos depois, para dar tempo de chegar nos outros.
// Uma `Partida` por missão, criada pela Sala e guardada no registry 'partida'; quem a faz andar é o Sincronia.js.
//   ficha = { faseId, semente, jogadores: [{ id, apelido, personagem, skins, liberados, tudo }] }   (índice = slot na luta)
// Os botões entram pelo contrato do ControleJogador: `k[acao] = { isDown, _justDown }` e `lerControle()`.

export const ATRASO = 3;              // passos de 1/60 s (50 ms)
const CONFERIR_A_CADA = 60;           // passos entre duas conferências de estado
const AVISAR_ESPERA_MS = 500;

const chave = (rodada, passo) => rodada * 10_000_000 + passo;   // rodada = cada parte carregada (1, 2, ...)

// FNV-1a: resumo curto do estado da luta, para saber se as telas ainda contam a mesma história
function resumo(texto) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193);
  return h >>> 0;
}
const retratoDe = (L) => [L.id, L.x.toFixed(2), L.y.toFixed(2), (L.z || 0).toFixed(2), Math.round(L.vida), Math.round(L.chakra || 0), L.estado].join(',');

export class Partida {
  constructor(canal, ficha, meuSlot) {
    this.canal = canal;
    this.ficha = ficha;
    this.meuSlot = meuSlot;
    this.total = ficha.jogadores.length;
    this.atraso = ficha.atraso || ATRASO;   // o anfitrião escolhe pela demora medida entre os jogadores
    this.rodada = 0;
    this.entradas = new Map();   // chave -> [por slot] [seguradas, apertadas]
    this.meus = new Map();       // chave -> resumo do estado desta tela
    this.deles = new Map();      // chave -> [resumos recebidos]
    this.fora = new Set();       // slots que abandonaram: ficam sem apertar nada
    this.pausados = new Set();
    this.faltam = [];
    this.diferente = null;       // { rodada, passo } da primeira conferência que não bateu
    this.acabou = null;          // texto quando a partida não pode continuar
    this.fechada = false;
    this.cena = null;
    this.ultimoAndou = performance.now();
    this.parar = canal.ouvir((m) => this.receber(m));
  }

  enviar(msg) { this.canal.enviar({ ...msg, p: this.ficha.semente, s: this.meuSlot }); }

  receber(m) {
    if (!m || m.p !== this.ficha.semente) return;   // mensagem da sala ou de uma partida anterior
    if (m.tipo === 'botoes') this.guardar(m.r, m.t, m.s, m.b);
    else if (m.tipo === 'pausa') { if (m.v) this.pausados.add(m.s); else this.pausados.delete(m.s); }
    else if (m.tipo === 'abandonou') { this.fora.add(m.s); this.pausados.delete(m.s); }
    else if (m.tipo === 'conf') {
      const k = chave(m.r, m.t);
      if (!this.deles.has(k)) this.deles.set(k, []);
      this.deles.get(k).push(m.h);
      this.comparar(k, m.r, m.t);
    }
  }

  guardar(rodada, passo, slot, botoes) {
    if (rodada < this.rodada) return;
    const k = chave(rodada, passo);
    let linha = this.entradas.get(k);
    if (!linha) this.entradas.set(k, linha = []);
    linha[slot] = botoes;
  }

  // ---------- uma parte da fase ----------
  // Depois do create da fase: passa a ser a dona dos botões de todos os jogadores.
  iniciarRodada(cena) {
    this.encerrarRodada();
    this.rodada++;
    this.cena = cena;
    this.enviado = 0;
    this.ultimoAndou = performance.now();
    this.pausados.clear();
    for (const k of this.entradas.keys()) if (k < chave(this.rodada, 0)) this.entradas.delete(k);
    this.meus.clear();
    this.virtuais = [];
    this.toques = new Set();
    this.padAntes = new Set();
    this.padTravado = null;
    this.ouvidos = [];
    cena.controles.forEach((c, slot) => {
      this.acoes ||= Object.keys(c.k);
      if (slot === this.meuSlot) {   // o teclado e o controle de verdade passam a ser só a origem do que eu mando
        this.reais = c.k;
        this.lerReal = c.lerControle.bind(c);
        for (const a of this.acoes) {
          const tecla = c.k[a];
          if (!tecla?.on) continue;
          const fn = () => this.toques.add(a);   // um toque mais curto que um passo não se perde
          tecla.on('down', fn);
          this.ouvidos.push([tecla, fn]);
        }
      }
      c.k = Object.fromEntries(this.acoes.map((a) => [a, { isDown: false, _justDown: false }]));
      c.lerControle = () => null;
      this.virtuais[slot] = c.k;
    });
    this.aoPausar = () => this.enviar({ tipo: 'pausa', v: true });
    this.aoVoltar = () => this.enviar({ tipo: 'pausa', v: false });
    cena.events.on('pause', this.aoPausar);
    cena.events.on('resume', this.aoVoltar);
  }

  encerrarRodada() {
    if (!this.cena) return;
    this.cena.events.off('pause', this.aoPausar);
    this.cena.events.off('resume', this.aoVoltar);
    for (const [tecla, fn] of this.ouvidos) tecla.off('down', fn);
    this.cena = null;
  }

  // o que este aparelho está apertando agora: [máscara segurada, máscara apertada desde a última leitura]
  amostrar() {
    if (!this.reais) return [0, 0];
    const pad = this.lerReal();
    if (pad && !this.padTravado) this.padTravado = new Set(this.acoes.filter((a) => pad[a]));   // o que já vinha apertado não vale
    let seguradas = 0, apertadas = 0;
    this.acoes.forEach((a, i) => {
      if (pad && this.padTravado.has(a) && !pad[a]) this.padTravado.delete(a);
      const doPad = !!pad?.[a] && !this.padTravado.has(a);
      if (this.reais[a].isDown || doPad) seguradas |= 1 << i;
      if (this.toques.has(a) || (doPad && !this.padAntes.has(a))) apertadas |= 1 << i;
      if (doPad) this.padAntes.add(a); else this.padAntes.delete(a);
    });
    this.toques.clear();
    return [seguradas, apertadas];
  }

  // Chamado antes do passo `n`. Manda os meus botões adiantados; devolve false se ainda falta alguém.
  passo(n) {
    if (this.acabou) return false;
    while (this.enviado < n + this.atraso) {
      const t = ++this.enviado, b = this.amostrar();
      this.guardar(this.rodada, t, this.meuSlot, b);
      this.enviar({ tipo: 'botoes', r: this.rodada, t, b });
    }
    const k = chave(this.rodada, n), linha = this.entradas.get(k) || [];
    this.faltam = [];
    for (let s = 0; s < this.total; s++) if (!linha[s] && !this.fora.has(s)) this.faltam.push(s);
    if (this.faltam.length) return false;
    this.virtuais.forEach((teclas, s) => {
      const [seguradas, apertadas] = linha[s] || [0, 0];
      this.acoes.forEach((a, i) => { teclas[a].isDown = !!(seguradas & (1 << i)); teclas[a]._justDown = !!(apertadas & (1 << i)); });
    });
    this.entradas.delete(k);
    this.ultimoAndou = performance.now();
    return true;
  }

  // Depois do passo `n`: de tempos em tempos, confere o estado com os outros.
  depois(n) {
    if (n % CONFERIR_A_CADA || !this.cena) return;
    const c = this.cena;
    const h = resumo([c.ondaAtual, ...c.jogadores.map(retratoDe), ...c.inimigos.map(retratoDe)].join(';'));
    const k = chave(this.rodada, n);
    this.meus.set(k, h);
    this.enviar({ tipo: 'conf', r: this.rodada, t: n, h });
    this.comparar(k, this.rodada, n);
  }

  comparar(k, rodada, passo) {
    const meu = this.meus.get(k);
    if (meu === undefined || this.diferente) return;
    if (this.deles.get(k)?.some((h) => h !== meu)) this.diferente = { rodada, passo };
    if (this.deles.get(k)?.length >= this.total - 1) this.deles.delete(k);
  }

  // o que a HUD deve avisar por cima da luta: null, ou { texto, sair }
  situacao() {
    if (this.acabou) return { texto: this.acabou, sair: true };
    if (this.fechada) return null;
    if (this.diferente) return { texto: 'AS TELAS FICARAM DIFERENTES' };
    if (!this.cena || this.cena.scene.isPaused()) return null;
    const nomes = (slots) => slots.map((s) => `${s + 1}P`).join(' e ');
    if (this.pausados.size) return { texto: `${nomes([...this.pausados])} PAUSOU` };
    if (this.faltam.length && performance.now() - this.ultimoAndou > AVISAR_ESPERA_MS) return { texto: `ESPERANDO ${nomes(this.faltam)}...` };
    return null;
  }

  // outro jogador caiu sem avisar (só o anfitrião sabe): o aviso sai depois de tudo o que chegou dele
  saiu(slot) {
    this.fora.add(slot);
    this.pausados.delete(slot);
    this.canal.enviar({ tipo: 'abandonou', p: this.ficha.semente, s: slot });
  }

  // larguei a missão: os outros seguem sem os meus botões
  abandonar() { if (!this.fechada) this.enviar({ tipo: 'abandonou' }); this.fechar(); }

  fechar() {
    this.encerrarRodada();
    this.fechada = true;
    this.parar?.();
    this.parar = null;
  }
}

// Janela escondida para o requestAnimationFrame e travaria a sala inteira. Enquanto `precisa()` for verdade, um relógio
// num Web Worker (que o navegador não segura) continua avançando o jogo, sem desenhar.
export function instalarRelogioOculto(game, precisa) {
  let relogio = null, antes = 0;
  const desligar = () => { relogio?.terminate(); relogio = null; };
  const ligar = () => {
    const url = URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 16);'], { type: 'text/javascript' }));
    relogio = new Worker(url);
    URL.revokeObjectURL(url);
    antes = performance.now();
    relogio.onmessage = () => {
      if (!document.hidden || !precisa()) return;
      const agora = performance.now(), delta = Math.min(agora - antes, 100);
      antes = agora;
      game.headlessStep(agora, delta);
    };
  };
  // chamado quando a janela some ou volta e quando a sala muda (a devolvida serve para isto)
  const revisar = () => {
    if (!(document.hidden && precisa())) desligar();
    else if (!relogio) ligar();
  };
  document.addEventListener('visibilitychange', revisar);
  return revisar;
}
