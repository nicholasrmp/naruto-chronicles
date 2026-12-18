// Tiras de golpe da fauna da Floresta batendo com o acerto (2026-12-12, pontos levantados pela Frente 2).
// Uso: await fetch('/tools/testes/fauna_tiras.js').then(r=>r.text()).then(eval); await testarFaunaTiras()
// Confere: ataque2 toca a tira própria; no quadro `inicio` a tira está no quadro da batida; sem animAtraso; o combo da IA (2× atacar) sai ataque1 → ataque2 e acerta.
window.testarFaunaTiras = async function () {
  await fetch('/tools/testes/jutsus_comuns.js').then((r) => r.text()).then(eval);
  await testarJutsusComuns();                              // só para montar a fase e o alvo (window.JC)
  const { s, passo, x0, y, L } = window.JC;
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  // [id, golpe, índice esperado na lista de quadros da animação no quadro `inicio`] — o quadro da batida em cada tira
  const casos = [
    ['sanguessuga', 'ataque2', 4], ['serpente_gigante', 'ataque2', 4], ['serpente_colossal', 'ataque2', 5],
    ['aranha_gigante', 'ataque2', 6], ['tigre_selvagem', 'ataque2', 6],
    ['serpente_gigante', 'especial', 4], ['tigre_selvagem', 'especial', 6],
    ['serpente_colossal', 'especial', 10], ['serpente_colossal', 'jutsu', 11],
  ];
  const tudo = []; const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const criar = (id) => { const E = new Lutador(s, Dados.personagem(s, id), { x: x0, y, equipe: 'inimigo', olhar: 1 }); E.kawarimiRecarga = 99999; s.inimigos.push(E); return E; };
  const tirar = (E) => { E.destruir(); s.inimigos = s.inimigos.filter((e) => e !== E); };
  const zerar = (E) => { E.golpe = null; if (E.estado !== 'parado') E.mudar('parado'); E.modos?.recargas?.clear?.(); E.chakra = E.chakraMax; };
  try {
    for (const [id, nome, esperado] of casos) {
      const E = criar(id); L.x = x0 + 3000; zerar(E);
      const g0 = Dados.personagem(s, id).golpes[nome];
      E.usarGolpe(nome); const g = E.golpe; let idx = null; const anim = E.corpo.anims.currentAnim?.key;
      for (let q = 1; q <= g.inicio; q++) { passo(1); if (q === g.inicio) idx = E.corpo.anims.currentFrame?.index - 1; }
      passo(120);
      reg(`${id} ${nome}: tira "${g0.anim}", sem animAtraso, batida no quadro ${esperado} da lista`, anim === `${id}:${g0.anim}` && !g0.animAtraso && idx === esperado, `anim ${anim} · índice ${idx} · atraso ${g0.animAtraso}`);
      tirar(E);
    }
    for (const id of ['sanguessuga', 'serpente_gigante', 'serpente_colossal', 'aranha_gigante', 'tigre_selvagem']) {
      const E = criar(id); zerar(E);
      L.x = x0 + (Dados.personagem(s, id).ia?.distancia ?? 30); L.y = y; L.vida = L.vidaMax = 99999; L.invencivel = 0; L.golpe = null; if (L.estado !== 'parado') L.mudar('parado');
      const usados = new Set(), acertos = [];
      const rec = L.receberGolpe; L.receberGolpe = (a, gg) => { const r = rec.call(L, a, gg); if (r && r !== 'kawarimi') acertos.push(gg.nome); return r; };
      E.atacar(); for (let q = 0; q < 110; q++) { passo(1); if (q === 10) E.atacar(); if (E.golpe) usados.add(E.golpe.nome); if (L.estado !== 'parado' && L.estado !== 'dano' && L.noChao) { L.golpe = null; } }
      L.receberGolpe = rec;
      reg(`${id}: combo da IA (2× atacar) sai ataque1 → ataque2 e o ataque2 acerta`, usados.has('ataque1') && usados.has('ataque2') && acertos.includes('ataque2'), `golpes ${[...usados]} · acertos ${acertos}`);
      tirar(E);
    }
  } catch (e) { reg('EXCEÇÃO', false, e.message + ' ' + (e.stack || '').split('\n')[1]); }
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo };
};
