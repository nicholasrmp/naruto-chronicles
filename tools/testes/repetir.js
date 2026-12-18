// Teste de repetição (docs/PLANO_ONLINE.md): a mesma luta em duas "máquinas" dá o mesmo resultado, com o jogo como ele é?
// Cada corrida é um jogo novo num iframe, com a mesma semente no registry (liga src/core/Sincronia.js) e os mesmos
// botões em cada PASSO da luta. O teste não troca o sorteio nem o relógio da luta; só muda o que muda de um computador
// para outro:
//   máquina A: quadros de 16,7 ms (monitor de 60 Hz sem engasgos);
//   máquina B: quadros de 4 a 40 ms, engasgadas de 220 ms e o relógio do computador (Date.now) irregular;
//   opcoesDiferentes: a máquina B com "reduzir movimento" ligado e "tremor da tela" desligado.
// Uso no console:
//   await fetch('/tools/testes/repetir.js').then(r => r.text()).then(eval);
//   await repetir({ fase: 'campo_treinamento', segundos: 45 })      // parte: 2 começa na 2ª parte; elenco: [0,1,2,3]
//   sincronia: false  roda sem a semente (modo normal), para ver que a diferença aparece.
//   parte: 3, onda: 4  começa naquela parte e pula as ondas anteriores (para chegar no chefe);
//   golpes: true      o robô também faz os comandos de forma/secreto (I+O) e as sequências, com chakra cheio.
// A HUD de cada cópia é a de um jogador diferente (registry 'jogadorLocal': 0 numa, 1 na outra), como no online.
// Os dois jogos ficam abertos para as próximas chamadas (carregar é a parte demorada); `repetirFechar()` fecha.
// Não grava nada no save.
(() => {
  const QUADRO = 1000 / 60;
  const sorteio = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ceder = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  const maquinas = {};
  window.repetirFechar = () => { for (const k of Object.keys(maquinas)) { maquinas[k].f.remove(); delete maquinas[k]; } };

  async function abrirJogo() {
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:-3000px;top:0;width:640px;height:360px;border:0';
    document.body.appendChild(f);
    await new Promise((r) => { f.onload = r; f.src = `/index.html?repetir=${Math.floor(performance.now())}`; });
    const w = f.contentWindow;
    for (let i = 0; i < 200 && !w.NC; i++) await espera(50);
    const g = w.NC.game;
    let t = 1000;
    for (let i = 0; i < 9000 && !g.scene.isActive('Title'); i++) { if (g.isBooted) g.step(t += QUADRO, QUADRO); await espera(20); }
    if (!g.scene.isActive('Title')) throw new Error('repetir: o jogo do iframe não chegou ao título');
    g.loop.stop();   // daqui em diante só o teste avança o jogo
    w.NC.Save.gravar = () => {};
    return { f, w, g };
  }

  // robô: os botões dependem só do passo e do estado da luta (igual nas duas máquinas enquanto elas concordam)
  // comando de forma/secreto: Defesa+Chakra abre e cada passo vem 4 quadros depois; devolve null fora da hora
  function comando(p, i, q) {
    const t = (q + i * 137) % 420, lista = p.modos.comandos();
    if (lista.length && t < 40) {
      const cmd = lista[Math.floor((q + i * 137) / 420) % lista.length];
      if (t < 2) return { defesa: true, chakra: true };
      const passo = t % 4 === 0 ? cmd.passos[t / 4 - 1] : null;
      if (!passo) return {};
      const frente = p.olhar > 0 ? 'direita' : 'esquerda', tras = p.olhar > 0 ? 'esquerda' : 'direita';
      return { [passo === 'frente' ? frente : passo === 'tras' ? tras : passo]: true };
    }
    if (t >= 200 && t < 213) {   // sequência: Defesa, direção, Ataque ou Pulo
      const volta = Math.floor((q + i * 137) / 420);
      const dir = [p.olhar > 0 ? 'direita' : 'esquerda', 'baixo', 'cima'][volta % 3];
      return t < 204 ? { defesa: true } : t < 208 ? {} : t === 208 ? { [dir]: true } : t === 212 ? { [volta % 2 ? 'pulo' : 'ataque']: true } : {};
    }
    return null;
  }

  function botoes(s, q, golpes) {
    return s.jogadores.map((p, i) => {
      const c = golpes && comando(p, i, q);
      if (c) return c;
      const b = {};
      const vivos = s.inimigos.filter((e) => e.vivo);
      if (!vivos.length) { b.direita = true; return b; }
      let e = vivos[0];
      for (const v of vivos) if (Math.abs(v.x - p.x) < Math.abs(e.x - p.x)) e = v;
      const lado = e.x >= p.x ? 1 : -1;
      const gx = e.x - lado * (26 + i * 6), dx = Math.abs(gx - p.x) > 8 ? Math.sign(gx - p.x) : 0, dy = Math.abs(e.y - p.y) > 6 ? Math.sign(e.y - p.y) : 0;
      if (dx > 0) b.direita = true; if (dx < 0) b.esquerda = true; if (dy > 0) b.baixo = true; if (dy < 0) b.cima = true;
      if (!dx && !dy && lado !== p.olhar) b[lado > 0 ? 'direita' : 'esquerda'] = true;
      const perto = Math.abs(e.x - p.x) < 70 && Math.abs(e.y - p.y) < 20;
      if (perto && (q + i * 3) % 11 === 0) b.ataque = true;
      if ((q + i * 61) % 240 === 0) b.jutsu = true;
      if ((q + i * 97) % 530 === 0) b.especial = true;
      if ((q + i * 41) % 370 === 0) b.pulo = true;
      if ((q + i * 29) % 450 < 30) b.defesa = true;
      return b;
    });
  }

  const ficha = (L) => [L.id, L.x.toFixed(2), L.y.toFixed(2), (L.z || 0).toFixed(2), Math.round(L.vida), Math.round(L.chakra || 0), L.estado].join(',');

  async function correr(op, maquinaB) {
    const m = (maquinas[maquinaB ? 'b' : 'a'] ||= await abrirJogo().then((j) => {
      j.erros = [];
      j.w.addEventListener('error', (e) => j.erros.push(String(e.message)));
      j.opcoes = { ...j.w.NC.Save.dados.opcoes };
      j.t = 1_000_000;
      return j;
    }));
    const { w, g, erros } = m;
    erros.length = 0;
    const stage = g.scene.getScene('Stage');
    let registrar = null, limpar = null;
    try {
      Object.assign(w.NC.Save.dados.opcoes, m.opcoes);
      const { ControleJogador } = await w.eval("import('/src/combat/ControleJogador.js')");
      const { Dados } = await w.eval("import('/src/core/Dados.js')");
      let atual = [];
      ControleJogador.prototype.lerControle = function () { return atual[this.lutador.indice] || {}; };

      const ruido = sorteio(777);
      let agora = 1_700_000_000_000;
      if (maquinaB) {
        w.Date.now = () => agora;
        if (op.opcoesDiferentes) Object.assign(w.NC.Save.dados.opcoes, { reduzirMovimento: true, tremorTela: false });
      }

      const roster = Dados.roster(g.scene.scenes[0]);
      const personagens = (op.elenco || [0, 1, 2, 3]).map((k) => roster[k].id);
      g.scene.getScenes(false).forEach((c) => { if (c.sys.settings.status > 2) g.scene.stop(c.scene.key); });
      g.step(m.t += QUADRO, QUADRO);
      stage.jogadores = null;
      g.registry.remove('semente');
      g.registry.set('jogadorLocal', maquinaB ? 1 : 0);
      g.registry.set('jogadores', personagens.map((personagem) => ({ personagem, teclado: null, pad: null })));
      if (op.sincronia !== false) g.registry.set('semente', op.semente ?? 1234);

      // um registro por passo da luta (no modo normal, um por quadro)
      const estados = [], total = Math.round((op.segundos ?? 45) * 60);
      let q = 0, ondaMax = -1, parte = 0, motivo = 'tempo', fim = false, chefe = false;
      const ativados = new Set(), aoModo = (e) => { if (e.tempo > 0) ativados.add(e.id); };
      const { bus, EV } = await w.eval("import('/src/core/EventBus.js')");
      bus.on(EV.FORMA, aoModo);
      limpar = () => bus.off(EV.FORMA, aoModo);
      registrar = () => {
        if (fim || q >= total || !stage.jogadores) return;
        if (stage.encerrada) { motivo = 'fim da fase'; fim = true; return; }
        ondaMax = Math.max(ondaMax, stage.ondaAtual ?? -1); parte = stage.parteIdx ?? 0;
        estados.push([`parte ${stage.parteIdx} onda ${stage.ondaAtual}`, `camera ${(stage.camX ?? 0).toFixed(2)}`, ...stage.jogadores.map(ficha), ...stage.inimigos.map(ficha)]);
        stage.jogadores.forEach((L) => { if (L.vivo) L.vida = L.vidaMax; });   // a luta precisa durar; igual nas duas
        chefe ||= stage.inimigos.some((e) => e.chefe);
        if (op.golpes && q % 420 === 419) stage.jogadores.forEach((L) => { L.chakra = L.chakraMax; });
        q++;
        atual = q < 60 ? [] : botoes(stage, q, op.golpes);   // botão que já vem apertado no começo da luta o jogo ignora
      };
      if (op.sincronia !== false) stage.events.on('passo', registrar);

      g.scene.start('Stage', { faseId: op.fase, personagens, parte: op.parte ? op.parte - 1 : undefined });
      // a fase carrega os arquivos dela antes de começar (precisa de tempo de verdade)
      for (let i = 0; i < 9000 && !stage.jogadores; i++) { g.step(m.t += QUADRO, QUADRO); if (!stage.jogadores) await espera(20); }
      if (!stage.jogadores) throw new Error(`repetir: a fase ${op.fase} não começou`);
      if (op.onda) stage.ondaAtual = op.onda - 2;

      let quadros = 0;
      while (!fim && q < total && quadros < total * 8) {
        const delta = !maquinaB ? QUADRO : quadros % 331 === 330 ? 220 : 4 + Math.floor(ruido() * 37);
        agora += delta;
        g.step(m.t += delta, delta);
        if (op.sincronia === false) registrar();
        if (g.scene.isActive('Results')) { motivo = 'fim da fase'; break; }
        if (++quadros % 60 === 0) await ceder();
      }
      return { estados, ondaMax, parte, motivo, personagens, erros: [...erros], quadros, chefe, ativados: [...ativados] };
    } finally { if (registrar) stage.events.off('passo', registrar); limpar?.(); }
  }

  window.repetir = async (op = {}) => {
    const a = await correr(op, false), b = await correr(op, true);
    const n = Math.min(a.estados.length, b.estados.length);
    let estadoQ = null, diferenca = null;
    for (let q = 0; q < n; q++) {
      const x = a.estados[q], y = b.estados[q];
      const k = Array.from({ length: Math.max(x.length, y.length) }, (_, i) => i).find((i) => x[i] !== y[i]);
      if (k !== undefined) { estadoQ = q; diferenca = { item: k, a: x[k] ?? '(não existe)', b: y[k] ?? '(não existe)', itensA: x.length, itensB: y.length }; break; }
    }
    return {
      fase: op.fase, iguais: estadoQ === null && n > 60, passos: n, segundos: +(n / 60).toFixed(1), quadrosA: a.quadros, quadrosB: b.quadros,
      chefe: a.chefe, ativados: a.ativados, divergeEstado: estadoQ, diferenca, onda: a.ondaMax, parte: a.parte, fim: a.motivo, ultimo: a.estados[a.estados.length - 1],
      erros: [...new Set([...a.erros, ...b.erros])].slice(0, 5),
    };
  };
  return 'repetir() pronto';
})();
