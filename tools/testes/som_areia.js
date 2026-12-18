// Frente 4 (2026-12-14): testes do Ninja do Som e do Ninja da Areia (comuns da invasão).
// Uso: await fetch('/tools/testes/fotos_golpes.js').then(r=>r.text()).then(eval); await fetch('/tools/testes/som_areia.js').then(r=>r.text()).then(eval); await testarSomAreia()
window.testarSomAreia = async () => {
  const res = [], reg = (nome, ok, info) => res.push({ nome, ok: !!ok, info });
  const registrar = (A) => { A.log = []; const o = A.receberGolpe.bind(A); A.receberGolpe = (at, g) => { const v0 = A.vida, r = o(at, g); if (r && r !== 'kawarimi') A.log.push({ dano: Math.round(v0 - A.vida), golpe: g.nome }); return r; }; };
  const fxVivos = (k) => S.children.list.filter((o) => o.active && o.visible !== false && o.texture?.key === k).length;

  // ---------- Ninja do Som ----------
  await prepFotos('ninja_som');
  let A = alvo(); registrar(A);
  prep(); poe(A, 50); A.log = []; L.usarGolpe('jutsu'); let fx = 0, atord = 0;
  for (let i = 0; i < 50; i++) { passo(1); fx = Math.max(fx, fxVivos('fx:som_grito')); if (A.estado === 'dano' || A.estado === 'atordoado') atord++; }
  reg('S1 Grito sonoro: sai da boca, acerta e atordoa; recarga ≥ 6 s', A.log.length >= 1 && fx >= 1 && !L.podeUsar?.('jutsu') !== false && L.modos.recargas.get('jutsu') > 300, `acertos ${A.log.map((x) => x.dano)} · fx ${fx} · recarga ${Math.round(L.modos.recargas.get('jutsu') ?? 0)} q · estado-alvo ${A.estado}`);
  prep(); poe(A, 60); A.log = []; const y0 = L.y; let yMin = y0, yMax = y0, x0 = L.x; L.usarGolpe('especial');
  for (let i = 0; i < 40; i++) { passo(1); yMin = Math.min(yMin, L.y); yMax = Math.max(yMax, L.y); }
  reg('S2 Kunai em zigue-zague: avança, troca de profundidade e corta 2 vezes', A.log.length === 2 && yMax - yMin >= 20 && L.x - x0 > 60, `acertos ${A.log.map((x) => x.dano)} · y ${Math.round(yMin - y0)}..${Math.round(yMax - y0)} · avanço ${Math.round(L.x - x0)}`);
  for (const nome of ['ataque1', 'ataque2']) { prep(); poe(A, 34); A.log = []; L.usarGolpe(nome); passo(45); reg(`S3 ${nome} acerta`, A.log.length >= 1, `${A.log.map((x) => x.dano)}`); }

  // ---------- Ninja da Areia ----------
  await prepFotos('ninja_areia');
  A = alvo(); registrar(A);
  prep(); poe(A, 60); A.log = []; let xa = A.x; L.usarGolpe('jutsu'); fx = 0; let caiu = false;
  for (let i = 0; i < 50; i++) { passo(1); fx = Math.max(fx, fxVivos('fx:areia_vento_rajada')); if (A.estado === 'caido') caiu = true; }
  reg('A1 Rajada de vento: empurra forte sem derrubar', A.log.length >= 1 && A.x - xa > 40 && !caiu && fx >= 1, `acertos ${A.log.map((x) => x.dano)} · empurrou ${Math.round(A.x - xa)} px · caiu ${caiu} · fx ${fx}`);
  // projétil comum do inimigo vindo (kunai do atirador_shuriken; shuriken que atravessa não volta, regra do sopro do Zaku): a rajada devolve
  { const idx = S.fase.ondas.length; S.fase.ondas.push({ gatilhoX: L.x, inimigos: [{ id: 'atirador_shuriken', dentro: true }] }); S.iniciarOnda(idx); S.ias.length = 0; }
  const T = S.inimigos.find((a) => a.vivo && a.id === 'atirador_shuriken');
  if (T) {
    prep(); poe(A, 400); T.vida = T.vidaMax = 99999; if (T.estado !== 'parado') T.mudar('parado'); T.x = L.x + 260; T.y = L.y; T.olhar = -1; T.chakra = 999; const vT = T.vida;
    T.usarGolpe('especial'); let usou = false, dev = false;
    for (let i = 0; i < 90; i++) { passo(1); const p = T.projeteis.find((q) => q.p && q.vivo); if (!usou && p && Math.abs(p.x - L.x) < 150) { L.usarGolpe('jutsu'); usou = true; } if (L.projeteis.some((q) => q.p && q.vivo)) dev = true; }
    reg('A2 Rajada devolve a kunai do atirador e ela acerta quem jogou', usou && dev && T.vida < vT, `devolveu ${dev} · dano no atirador ${Math.round(vT - T.vida)}`);
    T.vida = 0; T.vivo = false; T.removido = true; T.corpo?.setVisible(false);
  }
  prep(); poe(A, 70); A.log = []; L.usarGolpe('especial'); let len = 0, cego = 0, ced = 0;
  for (let i = 0; i < 240; i++) { passo(1); if (A.status?.tem?.('lentidao')) len++; if (i < 60) cego = Math.max(cego, fxVivos('fx:areia_cegueira')); }
  ced = fxVivos('fx:areia_cegueira');
  reg('A3 Areia nos olhos: lentidão ~3 s com a cegueira na cabeça, que some no fim', A.log.length >= 1 && len >= 160 && len <= 200 && cego >= 1 && ced === 0 && !A.status?.tem?.('lentidao'), `acertos ${A.log.map((x) => x.dano)} · lento ${len} q · cegueira ${cego} → ${ced} depois de 4 s`);
  for (const nome of ['ataque1', 'ataque2']) { prep(); poe(A, 36); A.log = []; L.usarGolpe(nome); passo(45); reg(`A4 ${nome} acerta`, A.log.length >= 1, `${A.log.map((x) => x.dano)}`); }

  const ok = res.filter((r) => r.ok).length;
  return { resumo: `${ok}/${res.length}`, falhas: res.filter((r) => !r.ok), todos: res };
};
