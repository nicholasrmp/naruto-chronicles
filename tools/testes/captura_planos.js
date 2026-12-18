// FRENTE 5 — captura os PLANOS de uma fase direto do jogo, para o visor arrastável da página das fases.
// Cada plano = trecho seguido (na ordem de desenho) de objetos com a mesma rolagem; vira uma imagem panorâmica
// (largura = (largura da fase − 640) × rolagem + 640) com transparência (fundo preto e branco → alfa).
// No visor, cada plano é desenhado em x = −câmera × rolagem, na ordem: igual ao jogo, sem emenda.
// Uso (na aba do jogo, com a fase aberta e o receptor tools/fx/receptor_imagens.py ligado):
//   await fetch('/tools/testes/captura_planos.js').then(r=>r.text()).then(eval);
//   const info = await capturarPlanos('vis_f01_p1');   // → [{ img, s, w }], imagens em "efeitos cenarios/"
(() => {
  const esperarQuadro = (g) => new Promise((ok) => { g.renderer.snapshot((im) => ok(im)); g.step(performance.now(), 16.7); });

  function enviar(nome, canvas) {
    const dados = canvas.toDataURL('image/png').split(',')[1];
    const fm = document.createElement('form');
    fm.method = 'POST'; fm.action = 'http://127.0.0.1:8097/salvar';
    const fr = document.createElement('iframe'); fr.name = 'cp' + Date.now() + Math.random(); fr.style.display = 'none';
    document.body.appendChild(fr); fm.target = fr.name;
    for (const [k, v] of [['pasta', 'cenarios'], ['nome', nome], ['dados', dados]]) {
      const t = document.createElement('textarea'); t.name = k; t.value = v; fm.appendChild(t);
    }
    document.body.appendChild(fm); fm.submit();
    return new Promise((ok) => setTimeout(ok, 400));
  }

  window.capturarPlanos = async function (nomeBase) {
    const g = window.NC.game, s = g.scene.getScene('Stage'), cam = s.cameras.main;
    const L = s.fase.largura;
    g.scene.getScenes(true).forEach((c) => { if (c !== s) c.sys.setVisible(false); });   // HUD e telas por cima
    s.scene.pause();                                                                    // sem update: câmera e vento parados
    cam.removeBounds(); cam.resetFX();                                                  // sem fade de entrada/saída
    // o que não é cenário: lutadores (e o que eles carregam), textos/HUD da cena e partículas do clima
    const dono = new Set();
    for (const f of [...(s.jogadores || []), ...(s.inimigos || [])]) {
      for (const v of Object.values(f)) {
        if (v && v.type && v.scene === s) dono.add(v);
        else if (Array.isArray(v)) v.forEach((w) => { if (w && w.type && w.scene === s) dono.add(w); });
      }
    }
    // camadas do JSON (inclusive o primeiro plano "frente", profundidade 3000+) ficam sempre; o resto preso à tela (clima, folhas,
    // eventos que passam, borda da arena) sai, menos o degradê do céu (Graphics na profundidade do fundo)
    const deCamada = new Set((s.camadas || []).flatMap((c) => c.objs || []));
    const fora = (o) => !deCamada.has(o) && (dono.has(o) || o.depth >= 2000 || o.type === 'ParticleEmitter' || o.type === 'BitmapText'
      || o.type === 'Text' || (o.scrollFactorX === 0 && !(o.type === 'Graphics' && o.depth <= -1000)));
    const todos = s.children.list.slice();
    const visiveis = new Map(todos.map((o) => [o, o.visible]));
    const lista = todos.filter((o) => o.visible && !fora(o));
    // chão/fundo repetido (tileSprite com scrollFactor 0): anda por tilePositionX = câmera × rolagem + x
    const telhas = new Map((s.camadas || []).filter((c) => c.repete).map((c) => [c.ts, c]));
    const rol = (o) => (telhas.has(o) ? telhas.get(o).rolagem : o.scrollFactorX);
    const ord = lista.map((o, i) => ({ o, i: todos.indexOf(o) })).sort((a, b) => a.o.depth - b.o.depth || a.i - b.i).map((x) => x.o);
    const planos = [];
    for (const o of ord) {
      const r = Math.round(rol(o) * 10000) / 10000;
      if (planos.length && planos[planos.length - 1].s === r) planos[planos.length - 1].objs.push(o);
      else planos.push({ s: r, objs: [o] });
    }
    const corOriginal = cam.backgroundColor.color32;
    const info = [];
    for (let k = 0; k < planos.length; k++) {
      const p = planos[k];
      const W = p.s === 0 ? 640 : Math.round((L - 640) * p.s) + 640;
      todos.forEach((o) => o.setVisible(false));
      p.objs.forEach((o) => o.setVisible(true));
      const tela = document.createElement('canvas'); tela.width = W; tela.height = 360;
      const ctx = tela.getContext('2d');
      const offs = [];
      for (let off = 0; off < W - 640; off += 640) offs.push(off);
      offs.push(W - 640);
      for (const off of offs) {
        const camX = p.s === 0 ? 0 : off / p.s;
        cam.scrollX = camX;
        for (const o of p.objs) if (telhas.has(o)) { const c = telhas.get(o); o.tilePositionX = Math.round(camX * c.rolagem + c.x); }
        cam.setBackgroundColor(0x000000); const preto = await esperarQuadro(g);
        cam.setBackgroundColor(0xffffff); const branco = await esperarQuadro(g);
        const a = document.createElement('canvas'); a.width = 640; a.height = 360;
        const ca = a.getContext('2d');
        ca.drawImage(preto, 0, 0, 640, 360); const dp = ca.getImageData(0, 0, 640, 360);
        ca.drawImage(branco, 0, 0, 640, 360); const db = ca.getImageData(0, 0, 640, 360);
        const out = ca.createImageData(640, 360);
        for (let i = 0; i < out.data.length; i += 4) {
          const dif = ((db.data[i] - dp.data[i]) + (db.data[i + 1] - dp.data[i + 1]) + (db.data[i + 2] - dp.data[i + 2])) / 3;
          const al = Math.max(0, Math.min(255, Math.round(255 - dif)));
          out.data[i + 3] = al;
          if (al > 0) for (let c = 0; c < 3; c++) out.data[i + c] = Math.min(255, Math.round(dp.data[i + c] * 255 / al));
        }
        ca.putImageData(out, 0, 0);
        ctx.drawImage(a, off, 0);
      }
      const nome = `${nomeBase}_${String(k).padStart(2, '0')}`;
      await enviar(nome, tela);
      info.push({ img: nome, s: p.s, w: W, n: p.objs.length, tipos: [...new Set(p.objs.map((o) => o.type))].join(',') });
    }
    // devolve a cena como estava
    todos.forEach((o) => o.setVisible(visiveis.get(o)));
    cam.setBackgroundColor(corOriginal);
    g.scene.getScenes(false).forEach((c) => c.sys.setVisible(true));
    s.scene.resume();
    return info;
  };

  // Abre a parte n (0 = primeira) da fase já carregada, sem recarregar a página.
  window.abrirParte = async function (n) {
    const g = window.NC.game, s = g.scene.getScene('Stage');
    s.scene.restart({ faseId: s.faseId, personagens: s.idsPersonagens, parte: n });
    for (let i = 0; i < 120; i++) g.step(performance.now(), 16.7);
    return g.scene.getScene('Stage').parteIdx;
  };
})();
