// Frente 4 (2026-12-15): testes da Tsunade (nota tsunade_para_frente4.md).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval); await fetch('/tools/testes/tsunade_moveset.js').then(r=>r.text()).then(eval); await testarTsunade()
window.testarTsunade = async () => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, r = o(at, g); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), golpe: g.nome, derruba: !!g.derruba }); return r; }; };
  const fxVivos = (k) => S.children.list.filter((o) => o.active && o.visible !== false && o.texture?.key === k).length;
  await prepFotos('tsunade');
  const A = alvo(); registrar(A);
  const outros = S.inimigos.filter((a) => a.vivo && a !== A);
  const longe = () => outros.forEach((a, i) => { a.vida = a.vidaMax = 99999; a.x = L.x + 900 + i * 40; a.mudar?.('parado'); });
  longe();
  const cheio = () => { L.chakra = L.chakraMax; L.modos.recargas?.clear?.(); };

  // T1: básicos acertam; o soco no chão toca o Ōkashō pequeno e derruba
  for (const [nome, dx, fx] of [['ataque1', 45], ['ataque2', 50], ['ataque3', 40, 'fx:tsunade_okasho'], ['corrida', 45], ['aereo', 45]]) {
    prep(); poe(A, dx); A.log = []; L.usarGolpe(nome); let f = 0; for (let i = 0; i < 45; i++) { passo(1); if (fx) f = Math.max(f, fxVivos(fx)); }
    reg(`T1 ${nome}: acerta${fx ? ' e toca ' + fx.slice(3) : ''}`, A.log.length >= 1 && (!fx || f >= 1), `dano ${A.log.map((x) => x.dano)} · fx ${f}`);
  }
  // T2: Ōkashō: fenda corre à frente e acerta quem está longe na faixa
  prep(); cheio(); poe(A, 150); A.log = []; L.usarGolpe('especial'); let ok2 = 0, fe = 0; for (let i = 0; i < 60; i++) { passo(1); ok2 = Math.max(ok2, fxVivos('fx:tsunade_okasho')); fe = Math.max(fe, fxVivos('fx:tsunade_fenda')); }
  reg('T2 Ōkashō: explosão + fenda, acerta a 150 px e derruba', A.log.length >= 1 && A.log[0].derruba && ok2 && fe, `dano ${A.log.map((x) => x.dano)} · okasho ${ok2} · fenda ${fe}`);
  // T3: Katsuyu: nasce, cospe ácido (dano + veneno), cura a Tsunade e some
  prep(); cheio(); poe(A, 150); A.log = []; L.vida = L.vidaMax * 0.5; const v3 = L.vida; L.usarGolpe('jutsu'); let kat = 0, aci = 0;
  for (let i = 0; i < 400; i++) { passo(1); kat = Math.max(kat, fxVivos('fx:tsunade_katsuyu')); aci = Math.max(aci, fxVivos('fx:tsunade_acido')); }
  reg('T3 Katsuyu: cospe ácido ~3 vezes em 6 s, envenena, cura e some', kat && aci && A.log.length >= 2 && L.vida > v3 && !L.projeteis.some((p) => p.katsuyuPequena && p.vivo), `cuspes que acertaram ${A.log.length} · ácido ${aci} · vida +${Math.round(L.vida - v3)}`);
  // T4: Cura: recupera 15% e mostra o chakra verde nas mãos
  prep(); cheio(); poe(A, 400); L.vida = L.vidaMax * 0.4; const v4 = L.vida; L.usarGolpe('sequencia_baixo'); let cu = 0; for (let i = 0; i < 40; i++) { passo(1); cu = Math.max(cu, fxVivos('fx:tsunade_cura')); }
  reg('T4 Cura: +15% da vida e chakra verde nas mãos', L.vida - v4 >= L.vidaMax * 0.14 && cu, `vida +${Math.round(L.vida - v4)} · fx ${cu}`);
  // T5: Investida e Chute do Céu
  for (const [nome, dx] of [['sequencia', 110], ['sequencia_cima', 45]]) { prep(); cheio(); poe(A, dx); A.log = []; L.usarGolpe(nome); let zm = 0; for (let i = 0; i < 80; i++) { passo(1); zm = Math.max(zm, L.z); }
    reg(`T5 ${nome}: acerta e derruba`, A.log.length >= 1 && A.log[0].derruba && (nome !== 'sequencia_cima' || zm >= 65), `dano ${A.log.map((x) => x.dano)} · altura ${Math.round(zm)}`); }
  // T6: secreto Tsūtenkyaku: racha a tela, Katsuyu gigante e ácido; quem está no ar escapa
  prep(); cheio(); longe(); poe(A, 220); A.log = []; const B = outros[0]; if (B) { B.x = L.x - 160; B.y = L.y; B.z = 60; B.vz = 0; B.log = []; registrar(B); }
  L.modos.usados?.clear?.(); const ok6 = L.modos.ativar('tsutenkyaku'); let fend = 0, gig = 0, inv = 0, onda = 0, col = 0, esc = false;
  for (let i = 0; i < 330; i++) { passo(1); if (B && i < 270) { B.z = 60; B.vz = 0; } fend = Math.max(fend, fxVivos('fx:tsunade_fenda')); gig = Math.max(gig, fxVivos('fx:tsunade_katsuyu_gigante')); inv = Math.max(inv, fxVivos('fx:tsunade_katsuyu_invocacao')); onda = Math.max(onda, fxVivos('fx:tsunade_onda_rochas')); col = Math.max(col, fxVivos('fx:tsunade_impacto_colossal')); if (S.children.list.some((o) => o.active && o.type === 'Rectangle' && o.width >= 600 && o.alpha > 0.3)) esc = true; }
  reg('T6 Tsūtenkyaku: escurece, fendas dos 2 lados, gigante, 2 acertos no chão e o do ar escapa', ok6 && esc && fend >= 4 && gig && inv && onda >= 2 && col && A.log.length >= 1 && A.log.some((x) => x.derruba) && (!B || B.log.length === 0), `ok ${ok6} · fendas ${fend} · invocação ${inv} · ondas ${onda} · colossal ${col} · gigante ${gig} · alvo ${A.log.map((x) => x.dano)} · no ar ${B?.log.length}`);
  // T7: Byakugō: entra, regenera, golpes byakugo_*, secreto próprio
  prep(); cheio(); poe(A, 500); passo(30); L.modos.usados?.clear?.(); const okB = L.modos.ativar('byakugo'); let tiraE = ''; for (let i = 0; i < 70; i++) { passo(1); if (i === 20) tiraE = L.nomeTira(); }
  L.vida = L.vidaMax * 0.5; const v7 = L.vida; passo(120); const regen = L.vida - v7;
  const tiras = {}; for (const [nome, dx] of [['ataque2', 50], ['ataque4', 50], ['ataque5', 40], ['corrida', 45], ['especial', 80]]) { prep(); poe(A, dx); A.log = []; L.usarGolpe(nome); passo(10); tiras[nome] = L.nomeTira() + ':'; passo(55); tiras[nome] += A.log.length; }
  reg('T7 Byakugō: entra pela tira transformar, regenera e usa byakugo_*', okB && L.forma?.id === 'byakugo' && tiraE === 'transformar' && regen > 30 && Object.values(tiras).every((t) => t.startsWith('byakugo_') && !t.endsWith(':0')), `entrada ${tiraE} · regen 2 s +${Math.round(regen)} · ${JSON.stringify(tiras)}`);
  const okN = L.modos.ativar('tsutenkyaku'); reg('T8 No Byakugō o secreto normal não sai', okN === false, String(okN));
  prep(); cheio(); poe(A, 200); A.log = []; L.modos.recargas?.clear?.(); poe(A, 70); const okBS = L.modos.ativar('rajada_byakugo'); let t9 = ''; for (let i = 0; i < 300; i++) { passo(1); if (i === 10) t9 = L.nomeTira(); }
  reg('T9 Rajada do Byakugō: tira byakugo_secreto, vários socos e o final derruba', okBS && t9 === 'byakugo_secreto' && A.log.length >= 5 && A.log.some((x) => x.derruba), `tira ${t9} · alvo ${A.log.map((x) => x.dano)}`);
  L.destransformar?.(); let tS = ''; for (let i = 0; i < 30; i++) { passo(1); if (i === 10) tS = L.nomeTira(); }
  reg('T10 Saída do Byakugō pela tira byakugo_fim', tS === 'byakugo_fim', tS);
  return { resumo: `${res.filter((r) => r.ok).length}/${res.length}`, falhas: res.filter((r) => !r.ok), todos: res };
};
