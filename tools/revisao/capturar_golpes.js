// Captura de golpes DENTRO do jogo (com efeitos, no lugar real), quadro a quadro, para artefatos de revisão.
// Uso no console do jogo (?fase=campo_treinamento&personagem=<id>&liberar=tudo), com tools/revisao/receptor_capturas.py rodando:
//   await fetch('/tools/revisao/capturar_golpes.js').then(r=>r.text()).then(eval);
//   await ncCap.iniciar();
//   await ncCap.gravar('itachi_gokakyu', () => ncCap.L.usarGolpe('jutsu'), { passos: 90 });
// O relógio do jogo para (g.loop.sleep) e avança com g.step; ao terminar: ncCap.fim() (acorda o laço e recarrega).
window.ncCap = {
  t: 0,
  P(n = 1) { for (let i = 0; i < n; i++) { this.t += 16.7; this.g.step(this.t, 16.7); } },
  async iniciar() {
    const g = this.g = window.NC.game;
    for (let i = 0; i < 60 && !g.scene.getScenes(true).some((s) => s.scene.key === 'Stage'); i++) await new Promise((r) => setTimeout(r, 1000));
    await new Promise((r) => setTimeout(r, 1500));
    g.loop.sleep(); this.t = performance.now();
    // Os tweens do Phaser andam pelo Date.now(): sem isto, anéis e números de dano saem no ritmo do computador e não no do jogo (2026-12-10).
    for (const sc of g.scene.scenes) if (sc.tweens) sc.tweens.getDelta = () => 16.7;
    const s = this.s = g.scene.getScene('Stage'); this.L = s.jogadores[0]; const C = s.controles[0];
    let m = 0; while (!s.inimigos.some((e) => e.vivo) && m < 900) { C.k.direita.isDown = true; this.P(1); m++; }
    C.k.direita.isDown = false; s.ias.length = 0; this.P(200);
    this.esconderTextos();
    return s.inimigos.filter((e) => e.vivo).length;
  },
  esconderTextos() {   // faixa de título da missão e dica do instrutor cobrem o golpe
    const walk = (o) => { if (o.text !== undefined && /CAMPO|TREINA|IRUKA|DICA/i.test(o.text)) (o.parentContainer || o).setVisible(false); if (o.list) o.list.forEach(walk); };
    for (const sc of this.g.scene.getScenes(true)) sc.children.list.forEach(walk);
  },
  // alvos: [[dx, y], ...] posições dos bonecos em relação ao Itachi (y absoluto no chão)
  prep({ x = 200, y = 290, alvos = [[150, 290]], modos = [], chakra = true } = {}) {
    const L = this.L, s = this.s;
    L.modos?.encerrarTudo?.(true); L.modos?.recargas?.clear(); L.modos?.usados?.clear();
    L.projeteis.forEach((p) => p.destruir()); L.projeteis = []; L.golpe = null;
    L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.z = 0; L.vz = 0; L.status?.limpar();
    if (L.estado !== 'parado') L.mudar('parado');
    L.x = x; L.y = y; L.olhar = 1;
    const viv = s.inimigos.filter((e) => e.vivo && !e.removido);
    viv.forEach((e, i) => {
      e.status?.limpar(); e.golpe = null;
      e.fogo = 0; e.fxFogo?.destroy(); e.fxFogo = null; e.fogoChave = null; e.fogoY = null; e.corpo?.clearTint?.(); e.tingido = false;   // fogo que sobrou do golpe anterior
      e.z = 0; e.vz = 0; e.vidaMax = e.vida = 99999; e.olhar = -1;
      if (e.estado !== 'parado') e.mudar('parado');
      if (alvos[i]) { e.x = x + alvos[i][0]; e.y = alvos[i][1]; e.invencivel = 0; } else { e.x = x + 3000; e.invencivel = 99999; }
    });
    for (const m of modos) { L.modos.ativar(m); this.P(60); }
    if (chakra) L.chakra = L.chakraMax;
    this.P(30); this.esconderTextos();
  },
  async gravar(nome, acao, { passos = 90, cada = 2, antes = 4, fps, depois } = {}) {
    const q = [], cv = this.g.canvas;
    for (let i = 0; i < antes; i++) { this.P(cada); q.push(cv.toDataURL('image/png')); }
    const r = acao();
    for (let i = 0; i < passos; i += cada) {
      this.P(cada); if (depois) depois(i);
      this.L.chakra = Math.max(this.L.chakra, 1);
      q.push(cv.toDataURL('image/png'));
    }
    const corpo = JSON.stringify({ nome, fps: fps || Math.round(60 / cada), quadros: q });
    const res = await fetch('http://127.0.0.1:8098/quadros', { method: 'POST', body: corpo }).then((x) => x.text()).catch((e) => 'erro ' + e);
    return { nome, acao: r, quadros: q.length, res };
  },
  fim() { this.g.loop.wake(); location.reload(); },
};
