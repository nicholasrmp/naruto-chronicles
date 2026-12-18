// Grava chaves escolhidas de um inimigo (?personagem=<id>), com alvos/passos opcionais por chave.
// await fetch('/tools/revisao/gravar_inimigo.js').then(r=>r.text()).then(eval); window.ncRes = await ncGravarIni(['movimento','jutsu'], { jutsu: [[[200,282],[260,282]], 100] });
window.ncGravarIni = async (chaves, over = {}) => {
  await fetch('/tools/revisao/capturar_golpes.js').then((r) => r.text()).then(eval);
  await ncCap.iniciar();
  await fetch('/tools/revisao/roteiro_inimigos.js').then((r) => r.text()).then(eval);
  const T = ncRoteiroIni.tudo;
  for (const [k, [alvos, passos]] of Object.entries(over)) { if (!T[k]) continue; if (alvos) T[k][1] = { ...T[k][1], alvos }; if (passos) T[k][2] = passos; }
  return ncRoteiroIni.rodar(chaves.filter((k) => T[k]));
};
