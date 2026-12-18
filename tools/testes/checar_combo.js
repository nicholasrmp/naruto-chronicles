// Frente 4 (2026-12-15): confere uma cadeia J inteira de uma forma/amplificação.
// Uso (depois de fotos_golpes.js + prepFotos(id)): await checarCombo(['pesos','portao1']) → lista "golpe✓estado@tique" de cada acerto.
window.checarCombo = async function (modos = [], max = 600) {
  for (const id of modos) { L.chakra = L.chakraMax; L.modos.ativar(id, { teste: true }); for (let i = 0; i < 160 && L.estado !== 'parado'; i++) passo(1); }
  for (let i = 0; i < 5; i++) passo(1);
  const A = alvo(); A.vida = A.vidaMax = 99999; poe(A, 40);
  const out = []; let v = A.vida; const ini = {};
  for (let i = 0; i < max; i++) {
    if (i % 4 === 0) L.filaAtaque = true;
    if (i === 0) L.usarGolpe('ataque1');
    passo(1); L.chakra = L.chakraMax;
    const g = L.golpe?.nome || L.estado;
    if (L.golpe && !(g in ini)) ini[g] = i;
    if (A.vida !== v) { out.push(`${g}✓${A.estado}@${i - ini[g]}`); v = A.vida; }
    if (out.length > 3 && L.estado === 'parado') break;
  }
  return { modo: L.modos.amp?.id || L.forma?.id, acertos: out.length, out: out.join(' | ') };
};
