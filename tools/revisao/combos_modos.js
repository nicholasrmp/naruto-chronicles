// Gravação dos combos novos de cada ativação/transformação (pedido de 2026-12-15: cada modo troca o combo J inteiro e fica mais longo).
// Depende de capturar_golpes.js e roteiro_iniciais.js. Uso no console do jogo (?fase=campo_treinamento&personagem=<id>&liberar=tudo):
//   await fetch('/tools/revisao/combos_modos.js').then(r=>r.text()).then(eval); await ncModos.preparar(); ncModos.chaves; ncModos.rodar(['amp_x','forma_combo'])
// O tempo de cada gravação sai da soma dos golpes ataqueN do modo; o J é apertado durante todo o combo.
window.ncModos = {
  async preparar() {
    for (let i = 0; i < 40 && !(window.NC?.game?.scene.getScenes(true).some((s) => s.scene.key === 'Stage')); i++) await new Promise((r) => setTimeout(r, 1000));
    await fetch('/tools/revisao/capturar_golpes.js').then((r) => r.text()).then(eval);
    await ncCap.iniciar();
    await fetch('/tools/revisao/roteiro_iniciais.js').then((r) => r.text()).then(eval);
    const L = ncCap.L, E = ncIni.tudo, T = (d) => (d?.inicio || 0) + (d?.ativo || 0) + (d?.recuperacao || 0);
    const ats = (gs) => Object.keys(gs || {}).filter((a) => /^ataque\d$/.test(a));
    const tot = (gs) => ats(gs).reduce((s, a) => s + T(gs[a]), 0);
    this.info = {};
    for (const [aid, a] of Object.entries(L.def.amplificacoes || {})) {
      const k = 'amp_' + aid, t = tot(a.golpes); if (!E[k] || !t) continue;
      const fim = 70 + t + 20; E[k][2] = fim + 70; E[k][3] = (i) => { if (i >= 70 && i < fim) L.atacar(); };
      this.info[k] = ats(a.golpes).length;
    }
    for (const [fid, f] of Object.entries(L.def.transformacoes || {})) {
      const k = fid + '_combo', t = tot(f.golpes); if (!E[k] || !t) continue;
      E[k][2] = t + 90; E[k][3] = (i) => { if (i < t + 10) L.atacar(); };
      this.info[k] = ats(f.golpes).length;
    }
    this.chaves = Object.keys(this.info);
    return this.info;
  },
  rodar(chaves = this.chaves) {
    window.__res = null;
    ncIni.rodar(chaves).then((r) => (window.__res = r)).catch((e) => (window.__res = String(e)));
    return 'gravando ' + chaves.join(', ');
  },
};
