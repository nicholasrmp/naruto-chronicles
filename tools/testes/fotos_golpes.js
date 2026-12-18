// Folha de contato de golpes no jogo (Frente 4): abre a fase com o ninja, usa golpes e fotografa recortes em volta dele em tiques escolhidos.
// Com o painel do navegador oculto o rAF quase para: tudo anda por game.step. O resultado vira um <img id="ovl"> por cima da página (tire o screenshot
// e depois chame tirarFotos()).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval);
//      await prepFotos('rock_lee', 'estrada_ondas');
//      await fotos([['Omote', () => { poe(alvo(), 26); L.usarGolpe('sequencia_baixo_pulo'); }, [16, 33, 46, 52]]], 220, 200)
window.prepFotos = async (id, fase = 'campo_treinamento') => {
  window.NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'fotos');
  const g = NC.game; let t = performance.now();
  window.passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
  passo(5);
  const S = window.S = g.scene.getScene('Stage'), L = window.L = S.jogadores[0], C = window.C = S.controles[0];
  let m0 = 0; while (!S.inimigos.some((e) => e.vivo) && m0 < 900) { C.k.direita.isDown = true; passo(1); m0++; }
  C.k.direita.isDown = false; S.ias.length = 0; passo(30);
  window.alvo = () => S.inimigos.find((e) => e.vivo);
  window.prep = () => {
    L.projeteis?.forEach((p) => p.destruir?.()); if (L.estado !== 'parado') L.mudar('parado'); L.golpe = null; L.z = 0; L.vz = 0; passo(10);
    L.vida = L.vidaMax = 99999; L.invencivel = 0; L.chakra = L.chakraMax; L.modos?.recargas?.clear(); S.ias.length = 0; L.olhar = 1;
  };
  window.poe = (a, dx, dy = 0) => {
    a.carregadoPor = null; if (a.estado !== 'parado') a.mudar('parado');
    a.x = L.x + dx; a.y = L.y + dy; a.z = 0; a.vz = 0; a.vida = a.vidaMax = 99999; a.invencivel = 0;
  };
  const snap = () => new Promise((res) => { g.renderer.snapshot((img) => res(img)); passo(1); });
  // casos: [rótulo, preparo(), tiques[]] → grade de recortes (larg × alt da tela 640×360, ampliados `esc` vezes)
  window.fotos = async (casos, larg = 200, alt = 150, esc = 2) => {
    const quadros = [];
    for (const [rot, setup, ticks] of casos) {
      prep(); S.inimigos.filter((e) => e.vivo).forEach((a, i) => poe(a, 400 + i * 40));
      const cam = S.cameras.main, x0 = L.x; setup(); let q = 0;
      for (const tk of ticks) {
        passo(tk - q - 1); q = tk; const img = await snap();
        quadros.push({ rot: `${rot} t${tk}`, img, sx: x0 - cam.scrollX - larg / 2, sy: L.y - cam.scrollY - alt + 30 });
      }
      passo(80);
    }
    const col = Math.min(4, quadros.length), lin = Math.ceil(quadros.length / col);
    const cv = document.createElement('canvas'); cv.width = col * larg * esc; cv.height = lin * (alt * esc + 14);
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = '#222'; c.fillRect(0, 0, cv.width, cv.height);
    const k = g.canvas.width / 640;
    quadros.forEach((f, i) => {
      const X = (i % col) * larg * esc, Y = Math.floor(i / col) * (alt * esc + 14);
      c.drawImage(f.img, f.sx * k, f.sy * k, larg * k, alt * k, X, Y + 14, larg * esc, alt * esc);
      c.fillStyle = '#fff'; c.font = '12px monospace'; c.fillText(f.rot, X + 3, Y + 11);
    });
    let o = document.getElementById('ovl');
    if (!o) { o = document.createElement('img'); o.id = 'ovl'; o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;max-width:100vw;max-height:100vh;background:#222'; document.body.appendChild(o); }
    o.src = cv.toDataURL(); return [cv.width, cv.height];
  };
  window.tirarFotos = () => document.getElementById('ovl')?.remove();
  return S.inimigos.filter((e) => e.vivo).map((e) => e.id);
};
