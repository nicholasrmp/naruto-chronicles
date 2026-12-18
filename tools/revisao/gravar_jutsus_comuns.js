// Grava os jutsus novos dos ninjas comuns da Floresta (2026-12-12). Uso na página ?fase=campo_treinamento&personagem=<id>&liberar=tudo:
// await fetch('/tools/revisao/gravar_jutsus_comuns.js').then(r=>r.text()).then(eval); window.ncRes = await ncJutsusComuns();
window.ncJutsusComuns = async () => {
  await fetch('/tools/revisao/capturar_golpes.js').then((r) => r.text()).then(eval);
  await ncCap.iniciar();
  await fetch('/tools/revisao/roteiro_inimigos.js').then((r) => r.text()).then(eval);
  const T = ncRoteiroIni.tudo, id = ncCap.L.def.id, Y = 282;
  const plano = {
    chuva_artilheiro: { jutsu: [[[200, Y], [260, Y]], 100] },
    grama_armadilheiro: { jutsu: [[[150, Y], [200, Y]], 130] },
    grama_elite: { jutsu: [[[200, Y], [260, Y]], 100] },
    kunoichi_renegada: { jutsu: [[[150, Y], [250, Y]], 100] },
    atirador_shuriken: { especial: [[[260, Y], [262, Y + 20]], 110], jutsu: [[[200, Y], [260, Y]], 100] },
  }[id] || {};
  for (const [k, [alvos, passos]] of Object.entries(plano)) { T[k][1] = { alvos }; T[k][2] = passos; }
  return ncRoteiroIni.rodar(Object.keys(plano));
};
