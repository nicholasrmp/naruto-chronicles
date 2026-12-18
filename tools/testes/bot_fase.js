// Robô de teste: cole no console (ou execute pela ferramenta de JavaScript do navegador)
// com o jogo aberto em  http://localhost:8090/?fase=<id>&personagem=<id>
// Ele anda até o inimigo mais perto, alinha a profundidade e ataca (usa jutsu com chakra > 40).
// Para parar: clearInterval(window.__bot)
(() => {
  if (window.__bot) clearInterval(window.__bot);
  const codigos = { D: 68, A: 65, W: 87, S: 83, J: 74, K: 75, L: 76 };
  const apertadas = new Set();
  const tecla = (k, on) => {
    if (on === apertadas.has(k)) return;
    on ? apertadas.add(k) : apertadas.delete(k);
    window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key: k.toLowerCase(), code: 'Key' + k, keyCode: codigos[k], bubbles: true }));
  };
  const toque = (k) => { tecla(k, true); setTimeout(() => tecla(k, false), 40); };
  window.__bot = setInterval(() => {
    const s = NC.game.scene.getScene('Stage');
    if (!s || !s.sys.isActive() || !s.jogadores) { ['D', 'A', 'W', 'S'].forEach((k) => tecla(k, false)); return; }
    const p = s.jogadores[0];
    const alvos = s.inimigos.filter((e) => e.vivo);
    let dx = 0, dy = 0;
    if (alvos.length) {
      const e = alvos.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      const gx = e.x - Math.sign(e.x - p.x || 1) * 26;
      dx = Math.abs(gx - p.x) > 6 ? Math.sign(gx - p.x) : 0;
      dy = Math.abs(e.y - p.y) > 5 ? Math.sign(e.y - p.y) : 0;
      if (!dx && !dy) {
        if (Math.sign(e.x - p.x) !== p.olhar) p.olhar = Math.sign(e.x - p.x);
        toque(p.chakra > 40 ? 'L' : 'J');
      }
    } else dx = 1;
    tecla('D', dx > 0); tecla('A', dx < 0); tecla('S', dy > 0); tecla('W', dy < 0);
  }, 90);
  return 'robô ligado';
})();
