// Ajudante comum dos testes (carregado sozinho por cada bateria: fetch('/tools/testes/_comum.js') + eval indireto).
//   NCT.esperarCarga(id)   espera o BootScene acabar e as animações do ninja; LANÇA ERRO claro se não acabar (nunca segue em silêncio).
//   NCT.guardarSave()      tira cópia do save (localStorage + memória) e devolve a função que restaura; use em try/finally.
//   NCT.exigirCarga()      versão síncrona (simular, ia_grupo): erro se o jogo não está pronto.
window.NCT = window.NCT || {
  prontoSync(id) {
    if (!window.NC?.game) return 'window.NC.game não existe (jogo não abriu)';
    const g = NC.game;
    if (g.scene.isActive('BootScene')) return 'BootScene ainda ativa (carga não terminou)';
    if (!g.cache.bitmapFont.exists('pixel')) return 'fonte "pixel" não carregou';
    if (id && !g.anims?.exists(`${id}:parado`)) return `animações de "${id}" não carregaram`;
    return null;
  },
  exigirCarga(id, quem = 'teste') {
    const p = this.prontoSync(id);
    if (p) throw new Error(`${quem}: ${p}. Abra http://localhost:8090/ e espere o menu antes de rodar.`);
  },
  async esperarCarga(id, quem = 'teste', tentativas = 160) {
    let p;
    for (let i = 0; i < tentativas && (p = this.prontoSync(id)); i++) await new Promise((r) => setTimeout(r, 250));
    if (p = this.prontoSync(id)) throw new Error(`${quem}: ${p} (esperou ${tentativas * 0.25}s). Teste abortado.`);
  },
  guardarSave() {
    const CH = 'naruto-chronicles-save';
    let bruto = null; try { bruto = localStorage.getItem(CH); } catch (e) { /* sem localStorage */ }
    return () => {
      try { if (bruto === null) localStorage.removeItem(CH); else localStorage.setItem(CH, bruto); } catch (e) { /* idem */ }
      try { NC.Save.carregar(); } catch (e) { console.warn('[NCT] não recarregou o save', e); }   // memória volta a ser a do localStorage
    };
  },
};
window.NCT;
