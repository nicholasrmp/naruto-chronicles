// Simulação rápida e determinística (não depende da aba estar visível):
// avança o jogo quadro a quadro com Phaser.Game.step e um robô que aperta as teclas do P1.
// Uso no console: await fetch('/tools/testes/simular.js').then(r=>r.text()).then(eval); simular(90, {jutsu:true})
// Retorna as trocas de cena, a onda alcançada e as estatísticas da fase.
// Roda fn e devolve o save do usuário ao que era (localStorage + memória), mesmo com erro.
const NCsemSave = (fn) => { const CH = 'naruto-chronicles-save'; let b = null; try { b = localStorage.getItem(CH); } catch (e) {} try { return fn(); } finally { try { if (b === null) localStorage.removeItem(CH); else localStorage.setItem(CH, b); NC.Save.carregar(); } catch (e) {} } };
function simularInterno(segundos, op = {}) {
  if (!window.NC?.game || NC.game.scene.isActive('BootScene')) throw new Error('simular: o BootScene não terminou (ou o jogo não abriu). Espere o menu antes de rodar.');
  const usarJutsu = op.jutsu !== false;
  const g = NC.game; let t = performance.now(); const log = [];
  for (let i = 0; i < segundos * 60; i++) {
    const s = g.scene.getScene('Stage');
    if (s && s.sys.isActive() && s.jogadores && !s.encerrada) {
      const c = s.controles[0].k, p = s.jogadores[0];
      const alvos = s.inimigos.filter((e) => e.vivo);
      let dx = 0, dy = 0;
      if (alvos.length) {
        const e = alvos.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
        const gx = e.x - Math.sign(e.x - p.x || 1) * 26;
        dx = Math.abs(gx - p.x) > 6 ? Math.sign(gx - p.x) : 0;
        dy = Math.abs(e.y - p.y) > 5 ? Math.sign(e.y - p.y) : 0;
        if (!dx && !dy && i % 6 === 0) {
          p.olhar = Math.sign(e.x - p.x) || p.olhar;
          (usarJutsu && p.chakra > 40 ? c.jutsu : c.ataque)._justDown = true;
        }
      } else dx = 1;
      c.direita.isDown = dx > 0; c.esquerda.isDown = dx < 0; c.baixo.isDown = dy > 0; c.cima.isDown = dy < 0;
    }
    t += 1000 / 60; g.step(t, 1000 / 60);
    const ativas = g.scene.getScenes(true).map((x) => x.sys.settings.key).join(',');
    if (!log.length || log[log.length - 1].cenas !== ativas) log.push({ quadro: i, cenas: ativas });
    if (op.pararEm && i === op.pararEm * 60) break;
  }
  const s = g.scene.getScene('Stage');
  return JSON.stringify({ log, onda: s?.ondaAtual, est: s?.estatisticas, jogador: s?.jogadores?.[0] && [Math.round(s.jogadores[0].x), s.jogadores[0].vida] });
}
window.simular = function (...a) { return NCsemSave(() => simularInterno(...a)); };
'simular() pronto';
