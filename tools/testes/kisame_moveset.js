// Frente 4 (2026-12-14): testes do Kisame (nota kisame_para_frente4.md).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval); await fetch('/tools/testes/kisame_moveset.js').then(r=>r.text()).then(eval); await testarKisame()
window.testarKisame = async () => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, c0 = A.chakra, r = o(at, g); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), chakra: Math.round(c0 - A.chakra), golpe: g.nome, derruba: !!g.derruba }); return r; }; };
  const fxVivos = (k) => S.children.list.filter((o) => o.active && o.visible !== false && o.texture?.key === k).length;
  await prepFotos('kisame');
  const A = alvo(); registrar(A);
  S.inimigos.filter((a) => a.vivo && a !== A).forEach((a, i) => { a.vida = a.vidaMax = 99999; a.x = L.x + 900 + i * 40; a.mudar?.('parado'); });   // o outro boneco longe (o Suikōdan persegue o mais perto)
  const meio = () => { L.chakra = Math.round(L.chakraMax / 2); A.chakra = A.chakraMax; };

  // K1: combo da Samehada rouba chakra a cada acerto
  for (const [nome, dx, chave] of [['ataque1', 50, 'fx:kisame_corte'], ['ataque2', 50, 'fx:kisame_impacto_chao'], ['ataque3', 50, 'fx:kisame_estocada'], ['corrida', 50, 'fx:kisame_corte_subida']]) {
    prep(); poe(A, dx); meio(); A.log = []; const c0 = L.chakra; L.usarGolpe(nome); let fx = 0, feio = 0; for (let i = 0; i < 45; i++) { passo(1); fx = Math.max(fx, fxVivos(chave)); feio = Math.max(feio, fxVivos('fx:kisame_chakra_roubado')); }
    reg(`K1 ${nome}: acerta, rouba chakra e mostra ${chave.slice(10)}`, A.log.length >= 1 && A.log[0].chakra > 0 && L.chakra > c0 && fx >= 1 && !feio, `dano ${A.log.map((x) => x.dano)} · alvo perdeu ${A.log.map((x) => x.chakra)} · Kisame +${Math.round(L.chakra - c0)} · fx ${fx} · chakra_roubado ${feio}`);
  }
  // K2: Samehada devora: 3 mordidas, rouba chakra e cura
  prep(); poe(A, 55); meio(); L.vida = 50000; A.log = []; { const c0 = L.chakra - (L.def.golpes.especial.custoChakra ?? 0), v0 = L.vida; L.usarGolpe('especial'); passo(60);
    reg('K2 Samehada devora: 3 mordidas, rouba chakra e cura', A.log.length === 3 && L.chakra > c0 && L.vida > v0, `dano ${A.log.map((x) => x.dano)} · chakra +${Math.round(L.chakra - c0)} · vida +${Math.round(L.vida - v0)}`); }
  // K3: Suikōdan: tubarão sai da mão e corre até o alvo (persegue)
  prep(); poe(A, 200, 24); A.log = []; L.usarGolpe('jutsu'); let tub = 0, resp = 0; for (let i = 0; i < 90; i++) { passo(1); tub = Math.max(tub, fxVivos('fx:kisame_tubarao_agua')); resp = Math.max(resp, fxVivos('fx:kisame_respingo')); }
  reg('K3 Suikōdan: o tubarão persegue (alvo 24 px fora da linha) e derruba', A.log.length >= 1 && A.log[0].derruba && tub >= 1 && resp >= 1, `dano ${A.log.map((x) => x.dano)} · tubarão ${tub} · respingo ${resp}`);
  // K4: Bakusui Shōha: onda da boca cresce e derruba longe
  prep(); poe(A, 160); A.log = []; let xa = A.x; L.usarGolpe('sequencia'); let onda = 0, esc0 = 9, esc1 = 0; for (let i = 0; i < 100; i++) { passo(1); const o = S.children.list.find((q) => q.active && q.texture?.key === 'fx:kisame_onda'); if (o) { onda = 1; esc0 = Math.min(esc0, o.scaleX); esc1 = Math.max(esc1, o.scaleX); } }
  reg('K4 Bakusui Shōha: onda nasce pequena na boca, cresce e derruba', A.log.length >= 1 && A.log[0].derruba && onda && esc0 < 0.5 && esc1 > 0.9 && A.x - xa > 40, `dano ${A.log.map((x) => x.dano)} · escala ${esc0.toFixed(2)}→${esc1.toFixed(2)} · empurrou ${Math.round(A.x - xa)}`);
  // K5: Goshokuzame: tubarões em volta mordem quem está atrás e na frente
  prep(); poe(A, -70); A.log = []; L.usarGolpe('sequencia_cima'); tub = 0; for (let i = 0; i < 90; i++) { passo(1); tub = Math.max(tub, fxVivos('fx:kisame_tubarao_agua')); }
  reg('K5 Goshokuzame: até 5 tubarões em volta; morde o alvo atrás dele', A.log.length >= 1 && tub >= 3, `mordidas ${A.log.map((x) => x.dano)} · tubarões ao mesmo tempo ${tub}`);
  // K6: Mizu Bunshin: 2 clones azulados lutam; golpe inimigo estoura o clone em água
  prep(); poe(A, 120); A.log = []; L.usarGolpe('sequencia_baixo'); passo(50);
  const cl = L.projeteis.filter((p) => p.lutar && p.vivo); const tinta = cl[0]?.sprite?.tintTopLeft;
  for (let i = 0; i < 240; i++) passo(1);
  const golpesClone = A.log.length; const vivos = L.projeteis.filter((p) => p.lutar && p.vivo).length;
  let estourou = false; if (cl[0]?.vivo) { const r0 = fxVivos('fx:kisame_respingo'); cl[0].receberGolpe(A, {}); passo(1); estourou = !cl[0].vivo && fxVivos('fx:kisame_respingo') > r0; }
  reg('K6 Mizu Bunshin: 2 clones de água lutam e estouram em água', cl.length === 2 && tinta != null && tinta !== 0xffffff && golpesClone >= 2 && vivos === 2 && estourou, `clones ${cl.length} · tinta ${tinta?.toString(16)} · golpes dos clones ${golpesClone} · estourou ${estourou}`);
  prep();
  // K7: Samehada come projétil de chakra na defesa (bola de fogo), mas não a kunai
  { const idx = S.fase.ondas.length; S.fase.ondas.push({ gatilhoX: L.x, inimigos: [{ id: 'atirador_shuriken', dentro: true }] }); S.iniciarOnda(idx); S.ias.length = 0; }
  const T = S.inimigos.find((a) => a.vivo && a.id === 'atirador_shuriken');
  if (T) {
    const lanca = (forma) => { T.x = L.x + 200; T.y = L.y; T.olhar = -1; const g = { nome: 'teste', dano: 30, inicio: 1, ativo: 2, recuperacao: 4, projetil: forma === 'bola' ? { forma: 'bola', velocidade: 300, alcance: 300, raio: 12, altura: 50, profundidade: 18 } : { forma: 'kunai', velocidade: 400, alcance: 300, altura: 50 } }; T.def.golpes._t = g; T.mudar('parado'); T.usarGolpe('_t'); };
    const def = (on) => { C.k.defesa.isDown = on; if (on) C.k.defesa._justDown = true; };
    prep(); poe(A, 500); T.vida = T.vidaMax = 99999; def(true); passo(2); L.chakra = 50; let v0 = L.vida; lanca('bola');
    for (let i = 0; i < 50; i++) passo(1);
    const comeu = L.vida === v0 && L.chakra >= 62; const ch1 = L.chakra;
    passo(10); L.chakra = 50; v0 = L.vida; lanca('kunai'); for (let i = 0; i < 40; i++) passo(1); def(false);
    reg('K7 Defesa: a Samehada come a bola de chakra (+chakra, sem dano); a kunai não', comeu && L.chakra < 62, `bola: chakra 50→${Math.round(ch1)} · kunai: chakra 50→${Math.round(L.chakra)}, dano ${Math.round(v0 - L.vida)}`);
    T.vida = 0; T.vivo = false; T.removido = true; T.corpo?.setVisible(false); L.mudar('parado');
  }
  // K8: secreto Suirō Same Odori: escurece, prende na esfera, tubarões mordem, estoura e derruba
  prep(); poe(A, 90); A.log = []; L.modos.usados?.clear?.(); const okS = L.modos.ativar('suiro_same', {}); let esf = 0, preso = 0, escuro = false, tubs = 0;
  for (let i = 0; i < 240; i++) { passo(1); esf = Math.max(esf, fxVivos('fx:kisame_esfera')); tubs = Math.max(tubs, fxVivos('fx:kisame_tubarao_agua')); if (A.status?.tem?.('amarrado')) preso++; if (S.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.fillAlpha >= 0.3 && o.alpha > 0.3)) escuro = true; }
  const ult = A.log[A.log.length - 1];
  reg('K8 Suirō Same Odori: escurece, prende, ~10 mordidas e o estouro derruba', okS?.ok !== false && esf >= 1 && tubs >= 4 && preso >= 120 && escuro && A.log.length >= 8 && ult?.derruba, `ok ${JSON.stringify(okS)} · esfera ${esf} · tubarões ${tubs} · preso ${preso} q · escuro ${escuro} · acertos ${A.log.length} (${A.log.map((x) => x.dano)})`);
  // K9: forma Fusão: entra, golpes da forma usam as tiras tubarao_*, sai com tubarao_fim
  prep(); poe(A, 500); L.modos.usados?.clear?.(); const okT = L.modos.ativar('tubarao', {}); let tiraE = ''; for (let i = 0; i < 70; i++) { passo(1); if (i === 20) tiraE = L.nomeTira(); }
  const naForma = !!L.forma && L.forma.prefixo === 'tubarao_';
  const tiras = {}; for (const [nome, dx] of [['ataque2', 50], ['especial', 60], ['jutsu', 200], ['sequencia_baixo', 150]]) { prep(); poe(A, dx); A.log = []; L.usarGolpe(nome); passo(8); tiras[nome] = L.nomeTira() + ':' ; passo(60); tiras[nome] += A.log.length; }
  reg('K9 Fusão: entra pela tira transformar e os golpes usam tubarao_*', naForma && tiraE === 'transformar' && Object.values(tiras).every((t) => t.startsWith('tubarao_') && !t.endsWith(':0')), `ok ${JSON.stringify(okT)} · entrada ${tiraE} · ${JSON.stringify(tiras)}`);
  const okSF = L.modos.ativar('suiro_same', {}); reg('K10 Na forma o secreto não sai (a tira dele é do Kisame normal)', okSF === false || okSF?.ok === false, JSON.stringify(okSF));
  // K11: jutsus próprios da Fusão
  const longe = () => S.inimigos.filter((a) => a.vivo && a !== A).forEach((a, i) => { a.x = L.x + 900 + i * 40; a.y = L.y; });
  const naFusao = () => { longe(); if (!L.forma) { L.modos.usados?.clear?.(); L.modos.ativar('tubarao', {}); passo(62); } L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); L.recargas?.clear?.(); };
  naFusao(); prep(); poe(A, 160); A.log = []; L.usarGolpe('jutsu'); let gr = 0; for (let i = 0; i < 80; i++) { passo(1); if (L.projeteis.some((p) => p.supremo === 'jato' && p.vivo)) gr++; }
  reg('K11a Fusão L: jato d\'água da boca acerta 3-4 vezes e empurra', A.log.length >= 3 && A.log.length <= 4 && gr >= 30, `toques ${A.log.map((x) => x.dano)} · jato vivo ${gr} q`);
  naFusao(); prep(); poe(A, 260); A.log = []; let xa2 = A.x, big = 0; L.usarGolpe('sequencia'); for (let i = 0; i < 160; i++) { passo(1); const p = L.projeteis.find((q) => q.p?.sprite === 'fx:kisame_daikodan' && q.vivo); if (p) big = Math.max(big, p.obj.displayHeight); }
  reg('K11b Fusão FJ: Daikōdan gigante atravessa e derruba', A.log.length === 1 && A.log[0].derruba && big >= 100, `dano ${A.log.map((x) => x.dano)} · altura do tubarão ${Math.round(big)} px · empurrou ${Math.round(A.x - xa2)}`);
  naFusao(); prep(); longe(); poe(A, 150, 20); A.log = []; L.usarGolpe('sequencia_cima'); let mx = 0; for (let i = 0; i < 120; i++) { passo(1); mx = Math.max(mx, L.projeteis.filter((q) => q.p?.sprite === 'fx:kisame_cardume' && q.vivo).length); }
  reg('K11c Fusão CJ: Senshokuzame, cardume de 14 que persegue', mx >= 4 && A.log.length >= 8, `tubarões ao mesmo tempo ${mx} · mordidas ${A.log.length}`);
  naFusao(); prep(); longe(); poe(A, 150, 0); L.usarGolpe('sequencia_cima'); let bocaY = null; for (let i = 0; i < 40 && bocaY == null; i++) { passo(1); const p = L.projeteis.find((q) => q.p?.sprite === 'fx:kisame_cardume' && q.vivo); if (p) bocaY = Math.round(L.y - p.obj.y); }
  reg('K11d Senshokuzame nasce na boca (≈80 px do chão)', bocaY >= 60 && bocaY <= 95, `altura do 1º tubarão ${bocaY} px`);
  // K12: secreto da Fusão (Domínio do Tubarão): água sobe, prende, 6 passadas, a última derruba
  naFusao(); prep(); longe(); poe(A, 120, 0); A.log = []; const v0 = A.vida, cam0 = S.cameras.main.scrollX; const okD = L.modos.ativar('dominio_tubarao');
  let presoD = false, caiu = false, agua = 0, inv = true, xs = new Set();
  for (let i = 0; i < 320; i++) { passo(1); const d = L.projeteis.find((q) => q.dominio && q.vivo); if (d) agua = Math.max(agua, d.nivel); if (A.estado === 'preso') presoD = true; if (A.estado === 'caido') caiu = true; if (i > 10 && L.estado === 'golpe' && !L.invencivel) inv = false; xs.add(Math.round((L.x - S.cameras.main.scrollX) / 100)); }
  reg('K12 Secreto da Fusão: água enche a tela, prende, passadas e a última derruba', okD && agua >= 1 && presoD && caiu && inv && v0 - A.vida >= 80 && xs.size >= 5 && L.estado !== 'golpe' && !L.projeteis.some((q) => q.dominio && q.vivo), `ok ${okD} · água ${agua.toFixed(2)} · preso ${presoD} · caiu ${caiu} · dano ${Math.round(v0 - A.vida)} · invencível ${inv} · câmera ${cam0}→${S.cameras.main.scrollX}`);
  L.destransformar?.(); passo(60); L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); const okN = L.modos.ativar('dominio_tubarao');
  reg('K13 Fora da Fusão o Domínio não sai', okN === false || okN?.ok === false, JSON.stringify(okN));
  return { resumo: `${res.filter((r) => r.ok).length}/${res.length}`, falhas: res.filter((r) => !r.ok), todos: res };
};
