// Teste da coordenação da IA dos inimigos (Frente 1). Solta um grupo perto do jogador (invencível, parado) e mede, quadro a quadro:
// quantos atacam ao mesmo tempo, se dois do mesmo tipo começam o MESMO golpe no mesmo instante (até 6 quadros) e se dois começam
// a atacar do MESMO lugar (até 6 px em x e 4 px em profundidade, até 10 quadros).
// Uso no console, com uma fase aberta (ex.: ?fase=estrada_ondas):
//   await fetch('/tools/testes/ia_grupo.js').then(r=>r.text()).then(eval); testeGrupo(['ninja_renegado','ninja_renegado','capanga_gato'], 20)
// Roda fn e devolve o save do usuário ao que era (localStorage + memória), mesmo com erro.
const NCsemSave = (fn) => { const CH = 'naruto-chronicles-save'; let b = null; try { b = localStorage.getItem(CH); } catch (e) {} try { return fn(); } finally { try { if (b === null) localStorage.removeItem(CH); else localStorage.setItem(CH, b); NC.Save.carregar(); } catch (e) {} } };
function testeGrupoInterno(ids, seg = 20) {
  if (!window.NC?.game || NC.game.scene.isActive('BootScene')) throw new Error('testeGrupo: o BootScene não terminou (ou o jogo não abriu).');
  const g = window.NC.game; let t = performance.now();
  for (let i = 0; i < 60; i++) g.step(t += 16.7, 16.7);
  const s = g.scene.getScene('Stage'); if (!s?.jogadores?.[0]) throw new Error('testeGrupo: abra uma fase antes (?fase=estrada_ondas).'); const p = s.jogadores[0];
  p.vida = p.vidaMax = 99999; s.inimigos.forEach((e) => { e.vida = 0; });
  ids.forEach((id, k) => s.ambiente.soltarNinja(id, p.x + (k % 2 ? -1 : 1) * (60 + k * 10), p.y + ((k % 3) - 1) * 8, 0));
  const comecos = []; const prev = new Map(); let maxSim = 0; const hist = {};
  for (let i = 0; i < 60 * seg; i++) {
    g.step(t += 16.7, 16.7); p.vida = 99999;
    const vivos = s.inimigos.filter((e) => ids.includes(e.def.id) && e.vivo); let sim = 0;
    for (const e of vivos) {
      const em = e.estado === 'golpe'; if (em) sim++;
      if (em && !prev.get(e)) comecos.push({ i, id: e.def.id, nome: e.golpe?.nome, dx: Math.round(e.x - p.x), dy: Math.round(e.y - p.y) });
      prev.set(e, em);
    }
    maxSim = Math.max(maxSim, sim); hist[sim] = (hist[sim] || 0) + 1;
  }
  let mesmos = 0;
  for (let a = 0; a < comecos.length; a++) for (let b = a + 1; b < comecos.length && comecos[b].i - comecos[a].i <= 6; b++)
    if (comecos[a].nome === comecos[b].nome && comecos[a].id === comecos[b].id) mesmos++;
  const posIguais = comecos.filter((c, k) => comecos.some((d, j) => j !== k && Math.abs(d.i - c.i) <= 10 && Math.abs(d.dx - c.dx) < 6 && Math.abs(d.dy - c.dy) < 4)).length;
  return JSON.stringify({ ataques: comecos.length, maxSimultaneos: maxSim, quadrosComNAtacando: hist, mesmoGolpeMesmoInstante: mesmos,
    mesmaPosicaoMesmoInstante: posIguais, porGolpe: comecos.reduce((o, c) => ((o[c.nome] = (o[c.nome] || 0) + 1), o), {}) });
}
window.testeGrupo = (...a) => NCsemSave(() => testeGrupoInterno(...a));
'testeGrupo() pronto';
