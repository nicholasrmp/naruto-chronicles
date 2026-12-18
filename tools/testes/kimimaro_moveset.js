// Frente 4 (2026-12-15): testes do Kimimaro (docs/quarteto_som_kimimaro_golpes.md §5).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval); await fetch('/tools/testes/kimimaro_moveset.js').then(r=>r.text()).then(eval); await testarKimimaro()
window.testarKimimaro = async () => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, r = o(at, g); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), golpe: g.nome, derruba: !!g.derruba }); return r; }; };
  await prepFotos('kimimaro');
  const A = alvo(); registrar(A);
  const outros = S.inimigos.filter((a) => a.vivo && a !== A);
  outros.forEach((a, i) => { a.vida = a.vidaMax = 99999; a.x = L.x + 900 + i * 40; a.mudar?.('parado'); });
  const cheio = () => { L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); };
  const limpaA = () => { A.status?.limpar?.(); A.status.imune.clear(); A.status.imuneControle = 0; };
  const D = (l) => l.map((x) => x.dano + (x.derruba ? 'D' : '')).join(',');
  const combo = (max = 400) => {
    const tiras = []; L.usarGolpe('ataque1');
    for (let i = 0; i < max; i++) {
      passo(1);
      if (L.estado === 'golpe' && !tiras.includes(L.nomeTira())) tiras.push(L.nomeTira());
      if (L.estado === 'golpe' && L.golpe?.proximo) L.filaAtaque = true;
      if (A.log.length && A.log.at(-1).derruba) break;
    }
    return tiras;
  };
  const usar = (nome, dx, ticks, prof = 0) => { prep(); cheio(); limpaA(); poe(A, dx, prof); A.log = []; L.usarGolpe(nome); for (let i = 0; i < ticks; i++) passo(1); return A.log; };

  prep(); limpaA(); poe(A, 42); A.log = []; const t1 = combo();
  reg('T1 combo J de 5 (palma, cotovelo, joelho, giro, palma dupla que derruba)', t1.length === 5 && A.log.at(-1)?.derruba && A.log.length >= 5, `${t1.join(',')} · ${D(A.log)}`);
  let l = usar('corrida', 50, 50); reg('T2 corrida: estocada derruba', l.some((x) => x.derruba), D(l));
  l = usar('especial', 50, 80); reg('T3 Tsubaki no Mai: 3 cortes, o último derruba', l.length === 3 && l[2].derruba && !l[0].derruba, D(l));
  prep(); cheio(); limpaA(); poe(A, 600); L.usarGolpe('jutsu'); let nb = 0, tb = []; for (let i = 0; i < 45; i++) { passo(1); const k = L.projeteis.filter((p) => p.forma === 'senbon' && p.vivo).length; if (k > nb) { nb = k; tb.push(i); } }
  reg('T4 Teshi Sendan: 2 rajadas de balas de osso', nb >= 3 && tb.length >= 2, `balas ${nb} · nos quadros ${tb.join(',')}`);
  l = usar('jutsu', 180, 50); reg('T4b Teshi Sendan acerta sem derrubar', l.length >= 1 && !l.some((x) => x.derruba), D(l));
  // Yanagi: ossos girando + acerta dos dois lados
  prep(); cheio(); limpaA(); poe(A, -40); A.log = []; L.usarGolpe('sequencia'); let ya = false; for (let i = 0; i < 70; i++) { passo(1); if (S.children.list.some((o) => o.active && (o.texture?.key === 'fx:kimi_yanagi' || L.corpo.anims?.currentAnim?.key === 'kimimaro:yanagi'))) ya = true; /* desde 15/12 as lâminas vêm na tira yanagi */ }
  reg('T5 Yanagi no Mai: ossos giram e acerta atrás, o último derruba', ya && A.log.length >= 2 && A.log.at(-1).derruba, `ossos ${ya} · ${D(A.log)}`);
  // Karamatsu: pega quem está no ar
  prep(); cheio(); limpaA(); poe(A, 20); A.z = 70; A.vz = 0; A.log = []; L.usarGolpe('sequencia_cima'); for (let i = 0; i < 4; i++) { passo(1); A.z = 70; A.vz = 0; } for (let i = 0; i < 60; i++) passo(1);
  reg('T6 Karamatsu no Mai acerta quem está no ar', A.log.length >= 1, D(A.log));
  // Karamatsu com superarmadura: golpe do inimigo não interrompe
  prep(); cheio(); limpaA(); poe(A, 30); L.usarGolpe('sequencia_cima'); passo(10); L.receberGolpe(A, { nome: 'teste', dano: 20, evento: 'tkk', ganhoChakra: 0, empurrao: 4 }); passo(2);
  reg('T6b Karamatsu não é interrompido por golpe', L.estado === 'golpe' && L.nomeTira() === 'karamatsu', `${L.estado} ${L.nomeTira()}`);
  for (let i = 0; i < 70; i++) passo(1);
  l = usar('sequencia_baixo', 120, 70); reg('T7 Lâminas do chão acertam a 120 px e derrubam', l.length === 1 && l[0].derruba, D(l));
  l = usar('sequencia_pulo', 130, 60); reg('T8 Investida da espada a 130 px', l.some((x) => x.derruba), D(l));
  // Sawarabi: acerta o alvo e um inimigo longe, atrás
  prep(); cheio(); limpaA(); poe(A, 150); A.log = []; const B = outros[0]; if (B) { B.x = L.x - 420; B.y = L.y + 30; B.status?.limpar?.(); } const vB = B?.vida; L.modos.usados?.clear?.(); const ok9 = L.modos.ativar('sawarabi'); let esc = false;
  for (let i = 0; i < 120; i++) { passo(1); if (S.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.alpha > 0.3)) esc = true; }
  reg('T9 Sawarabi no Mai: escurece e os ossos brotam sob cada inimigo (até a 420 px atrás, em outra faixa)', ok9 && esc && A.log.length === 1 && A.log[0].derruba && A.log[0].dano >= 100 && B && B.vida < vB, `ok ${ok9} · escurece ${esc} · ${D(A.log)} · atrás −${B ? Math.round(vB - B.vida) : '?'}`);
  if (B) B.x = L.x + 900;
  for (let i = 0; i < 60; i++) passo(1);
  // Selo 2
  prep(); cheio(); poe(A, 500); passo(30); L.vida = L.vidaMax * 0.25; L.modos.usados?.clear?.(); const okS = L.modos.ativar('selo2'); let tE = ''; for (let i = 0; i < 90; i++) { passo(1); if (i === 20) tE = L.nomeTira(); }
  prep(); limpaA(); poe(A, 42); A.log = []; const t10 = combo(500);
  reg('T10 Selo 2: entra pela tira transformar; combo J de 7 com selo2_c1..c7', okS && L.forma?.id === 'selo2' && tE === 'transformar' && t10.length === 7 && A.log.at(-1)?.derruba, `entrada ${tE} · ${t10.join(',')} · ${D(A.log)}`);
  l = usar('especial', 80, 140); reg('T11 Tsuru: chicote acerta a 80 px, 2 vezes, o último derruba', l.length === 2 && l[1].derruba, `${D(l)} · tira ${L.nomeTira()}`);
  const tiras = {}; for (const n of ['jutsu', 'sequencia', 'sequencia_cima', 'sequencia_baixo', 'sequencia_pulo']) { prep(); cheio(); limpaA(); poe(A, 400); L.usarGolpe(n); passo(6); tiras[n] = L.nomeTira(); for (let i = 0; i < 90; i++) passo(1); }
  reg('T12 comandos do Selo 2 usam tiras selo2_*', Object.values(tiras).every((t) => /^selo2_/.test(t)), JSON.stringify(tiras));
  // Hana: atravessa a tela, acerta dois inimigos em fila
  prep(); cheio(); limpaA(); poe(A, 120); const C = outros[1] || outros[0]; if (C) { C.x = L.x + 300; C.y = L.y; C.status?.limpar?.(); } const vC = C?.vida, x0 = L.x; L.vida = L.vidaMax; A.log = []; L.modos.usados?.clear?.(); const ok13 = L.modos.ativar('hana');
  let maxX = 0; for (let i = 0; i < 480 && L.golpe; i++) { passo(1); maxX = Math.max(maxX, Math.abs(L.x - x0)); }
  // rodada 2: a broca aparece no braço e ele investe de um lado ao outro da tela (3 idas); cada ida acerta quem cruza, a última derruba
  reg('T13 Tessenka no Mai: Hana vai e volta pela tela 3 vezes acertando todos; a última ida derruba', ok13 && maxX > 150 && A.log.length >= 2 && A.log.at(-1).derruba && C && C.vida < vC, `ok ${ok13} · andou ${Math.round(Math.abs(L.x - x0))} · ${D(A.log)} · 2º −${C ? Math.round(vC - C.vida) : '?'}`);
  if (C) C.x = L.x + 900;
  const okR = L.modos.ativar('sawarabi'); reg('T14 no Selo 2 o Sawarabi (secreto 1) não sai', okR === false, String(okR));
  L.destransformar?.(); passo(40);
  // T15: folhas da Frente 1 aparecem em cada golpe
  const viu = (k) => S.children.list.some((o) => o.active && o.texture?.key === k);
  const vistos = {};
  const olha = (nome, dx, ticks, chaves, secreto) => { prep(); cheio(); limpaA(); poe(A, dx); if (secreto) { L.modos.usados?.clear?.(); L.modos.ativar(secreto); } else L.usarGolpe(nome); for (let i = 0; i < ticks; i++) { passo(1); for (const k of chaves) if (viu(k)) vistos[k] = true; } };
  olha('jutsu', 200, 30, ['fx:kimi_bala']);
  olha('especial', 50, 70, ['fx:kimi_corte']);
  olha('sequencia_cima', 30, 50, ['fx:kimi_espinhos']);
  olha('sequencia_baixo', 120, 60, ['fx:kimi_ossos_chao']);
  olha(null, 150, 110, ['fx:kimi_floresta'], 'sawarabi'); passo(60);
  prep(); cheio(); L.vida = L.vidaMax * 0.25; L.modos.usados?.clear?.(); L.modos.ativar('selo2'); passo(90);
  olha(null, 120, 90, ['fx:kimi_broca'], 'hana');
  const chavesFx = ['fx:kimi_bala', 'fx:kimi_corte', 'fx:kimi_ossos_chao', 'fx:kimi_floresta'];   // espinhos e broca saíram em 16/12: estão nas tiras karamatsu/selo2_secreto
  reg('T15 folhas da Frente 1 (bala, corte, ossos do chão, floresta) aparecem', chavesFx.every((k) => vistos[k]), JSON.stringify(vistos));
  L.destransformar?.(); passo(40);
  return { resumo: `${res.filter((r) => r.ok).length}/${res.length}`, falhas: res.filter((r) => !r.ok), todos: res };
};
