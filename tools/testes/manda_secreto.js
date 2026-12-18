// Bateria do 2º secreto do Orochimaru: Kuchiyose: Manda (Frente 4, 2026-12-12).
// Uso: await fetch('/tools/testes/manda_secreto.js').then(r=>r.text()).then(eval); await testarManda()
window.testarManda = async function testarManda() {
  const g = NC.game, res = [], reg = (nome, ok, info = '') => res.push({ nome, ok: !!ok, info });
  for (let i = 0; i < 40 && g.scene.getScene('Boot').sys.settings.status < 5; i++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 400)); }
  for (let i = 0; i < 60 && !g.anims.exists('manda:bote'); i++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 400)); }   // a arte da Manda carrega no fim do Boot
  g.scene.getScenes(true).forEach((x) => x.scene.key !== 'Stage' && x.scene.stop());
  g.scene.start('Stage', { faseId: 'campo_treinamento', personagens: ['orochimaru'] });
  let s; for (let m = 0; m < 300; m++) { s = g.scene.getScene('Stage'); if (s.jogadores?.[0] && s.sys.settings.status === 5) break; g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 30)); }
  const passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  passo(20);
  const L = s.jogadores[0], cam = s.cameras.main;
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  const M = await import('/src/combat/InvocacaoManda.js');
  (s.inimigos || []).forEach((e) => { e.vivo = false; e.corpo?.setVisible?.(false); }); s.inimigos.length = 0;
  L.x = cam.scrollX + 150; L.y = (s.chao.yMin + s.chao.yMax) / 2; L.olhar = 1;
  const novo = (dx, dy) => {
    const e = new Lutador(s, Dados.personagem(s, 'ninja_renegado'), { x: L.x + dx, y: L.y + dy, equipe: 'inimigo', olhar: -1 });
    e.vidaMax = e.vida = 99999; e.atualizarIA = () => {}; e.ia = null; e.log = [];
    const r0 = e.receberGolpe.bind(e); e.receberGolpe = (a, gg) => { const r = r0(a, gg); e.log.push({ t: Math.round(window.__mt?.t ?? -1), est: e.estado, dano: gg.dano, qd: !!gg.quebraDefesa, lanca: gg.lanca, ev: gg.evento }); return r; };
    s.inimigos.push(e); return e;
  };
  const POS = [[120, 0], [300, -40], [340, 40], [-110, 0]];   // origem da serpente = 40 px atrás do dono: bote +250..+405 (= +210..+365 do dono), varredura −40..+220 (= −80..+180)
  const E = POS.map(([dx, dy]) => novo(dx, dy));
  const repor = (olhar) => E.forEach((e, i) => { e.x = L.x + olhar * POS[i][0]; e.y = L.y + POS[i][1]; e.z = 0; e.vz = 0; e.vx = 0; e.vxGolpe = 0; e.vxAr = 0; e.invencivel = 0; e.mudar?.('parado', 'parado'); });   // inimigo de pé a cada bote (levantar dá 45 q de invencibilidade)

  const sd = L.def.secretos.manda;
  reg('M1 JSON: passos baixo, cima, jutsu · custo 55 · cooldown 100 · duração 9 · invocação com serpente · secreto',
    sd && sd.passos.join() === 'baixo,cima,jutsu' && sd.custoChakra === 55 && sd.cooldown === 100 && sd.duracao === 9 && sd.tipo === 'invocacao' && sd.invocacao.serpente && sd.secreto, JSON.stringify(sd?.passos));
  reg('M1 Comando diferente do Edo Tensei', L.def.secretos.edo_tensei.passos.join() !== sd.passos.join());
  L.chakra = 40; L.modos.ativar('manda'); passo(2);
  reg('M2 Sem chakra (40 < 55) não liga', L.modos.secs.length === 0);
  L.chakra = 100; const c0 = L.chakra; L.modos.ativar('manda'); const st = L.modos.secs[0], ent = st?.ent, m = ent?.manda; window.__mt = ent;
  reg('M2 Liga, gasta 55 e recarga 100 s', !!m && Math.abs(c0 - L.chakra - 55) <= 2 && Math.abs(L.modos.recargas.get('manda') - 6000) <= 12, `${(c0 - L.chakra).toFixed(1)} · ${L.modos.recargas.get('manda')}`);
  reg('M3 A serpente usa a arte (manda:chegada → parado), escala 1×, rolo 40 px atrás do dono, pés com a cabeça abaixo do HUD',
    m.arte && m.corpo.anims.currentAnim?.key === 'manda:chegada' && Math.abs(m.corpo.scaleX) === 1 && m.x === L.x - 40 && Math.abs(m.corpo.originX - 0.3119) < 0.001 && m.pes - 250 >= cam.scrollY + 56 - 1 && m.pes <= s.chao.yMax, `x ${m.x - L.x} · pés ${m.pes}`);
  reg('M3 Tela escurece (véu do secreto)', !!st.veu || !!L.modos.veu || s.children.list.some((o) => o.type === 'Rectangle' && o.depth === -460 && o.visible), '');
  reg('M3 A serpente fica fora das listas de alvo', !s.inimigos.includes(ent) && !s.jogadores.includes(ent) && !(s.lutadores || []).includes(ent));
  const hits = []; const a0 = M.SerpenteManda.prototype.acertar;
  m.acertar = function (e) { hits.push({ t: Math.round(ent.t), fr: this.corpo?.anims?.currentFrame?.index - 1, anim: this.corpo?.anims?.currentAnim?.key, dano: e.golpe.dano }); return a0.call(this, e); };
  let avisoQ = 0; const feitos = new Set();   // repõe os inimigos antes de cada bote (o relógio anda 1,002 q por passo: comparar por faixa)
  for (let i = 0; i < 700 && ent.vivo; i++) { const rp = [90, 180, 270, 355, 440].find((q) => ent.t >= q && !feitos.has(q)); if (rp) { feitos.add(rp); repor(1); } passo(1); if (m.efeitos?.length) avisoQ++; E.forEach((e) => { if (e.vida < 50000) e.vida = 99999; }); }
  const TQ = [108, 198, 288, 372, 456], TIPO = ['bote', 'varredura', 'bote', 'varredura', 'bote'], CONT = { bote: 3, varredura: 2 };
  reg('M4 Cinco golpes: bote 1,8 s · varredura 3,3 s · bote 4,8 s · varredura 6,2 s · bote final 7,6 s (± 3 quadros), cada um no quadro de contato da própria tira (bote 3, varredura 2)',
    hits.length === 5 && TQ.every((q, i) => Math.abs(hits[i].t - q) <= 3 && hits[i].anim === `manda:${TIPO[i]}` && hits[i].fr === CONT[TIPO[i]]), JSON.stringify(hits));
  reg('M5 Perto (+120): só as varreduras (35, 35)', E[0].log.map((x) => x.dano).join() === '35,35', JSON.stringify(E[0].log.map((x) => [x.dano, x.t])));
  reg('M5 Longe (+300 e +340, profundidades ±40): só os botes (55, 55, 130); o final quebra defesa e lança; cada golpe em evento próprio',
    [E[1], E[2]].every((e) => e.log.map((x) => x.dano).join() === '55,55,130' && e.log[2].qd && e.log[2].lanca > 0 && new Set(e.log.map((x) => x.ev)).size === 3), JSON.stringify([E[1], E[2]].map((e) => e.log.map((x) => [x.dano, x.t]))));
  reg('M5 O inimigo atrás do Orochimaru (−110) não leva nada', E[3].log.length === 0, `${E[3].log.length}`);
  reg('M6 Aviso no chão antes do bote final (~36 quadros)', avisoQ >= 30 && avisoQ <= 40, `${avisoQ}`);
  reg('M7 Some em 9 s com tudo limpo (corpo, avisos, secreto)', !ent.vivo && Math.round(ent.t) >= 539 && Math.round(ent.t) <= 542 && m.corpo === null && m.gr === null && L.modos.secs.length === 0 && L.projeteis.length === 0, `${Math.round(ent.t)}`);
  // espelhada: olhando para a esquerda, o rolo fica à direita do dono e o bote vai para a esquerda
  L.modos.recargas.clear(); L.chakra = L.chakraMax; L.x = cam.scrollX + 470; L.olhar = -1;
  E.forEach((e) => { e.log = []; e.vida = 99999; }); repor(-1);
  L.modos.ativar('manda', { teste: true }); const ent2 = L.modos.secs[0].ent, m2 = ent2.manda;
  for (let i = 0; i < 125; i++) { if (ent2.t >= 90 && !ent2._rp) { ent2._rp = true; repor(-1); } passo(1); }
  reg('M8 Espelhada: rolo 40 px à direita do dono, sprite virado (origem 0,6881), o 1º bote acerta só os dois longe à esquerda',
    m2.x === L.x + 40 && m2.corpo.flipX && Math.abs(m2.corpo.originX - (1 - 0.3119)) < 0.001 && E[1].log.length === 1 && E[2].log.length === 1 && E[0].log.length === 0 && E[3].log.length === 0, `x ${m2.x - L.x} · ${E.map((e) => e.log.length)}`);
  L.limparCombate?.('fim'); passo(2);
  reg('M9 limparCombate encerra a Manda no meio', !ent2.vivo && m2.corpo === null);
  const passaram = res.filter((r) => r.ok).length;
  return { passaram, total: res.length, falhas: res.filter((r) => !r.ok).map((r) => `${r.nome}: ${r.info}`), res };
};
