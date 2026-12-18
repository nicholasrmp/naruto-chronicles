// Teste do moveset provisório de Rock Lee, Gaara e Itachi (Frente 4, 2026-12-06; pedido da Frente 1).
// Uso: await fetch('/tools/testes/movesets_lgi.js').then(r=>r.text()).then(eval); await testarLGI()
// Para cada ninja: 8 slots + combo J presentes; cada golpe é disparado (usarGolpe) contra um inimigo parado e o teste mede quantos acertos ele levou.
window.testarLGI = async function (fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'movesets_lgi');
  const restaurarSave = NCT.guardarSave();
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const SLOTS = ['especial', 'jutsu', 'sequencia', 'sequencia_cima', 'sequencia_baixo', 'sequencia_pulo', 'sequencia_cima_pulo', 'sequencia_baixo_pulo'];
  // acertos mínimos esperados por golpe (0 = golpe sem dano direto, conferido à parte)
  const ESPERA = {
    rock_lee: { ataque1: 1, ataque2: 1, ataque3: 1, ataque4: 1, especial: 3, jutsu: 2, sequencia: 5, sequencia_cima: 1, sequencia_baixo: 1, sequencia_pulo: 1, sequencia_cima_pulo: 2, sequencia_baixo_pulo: 3 },
    gaara: { ataque1: 1, ataque2: 1, ataque3: 1, especial: 0, jutsu: 1, sequencia: 3, sequencia_cima: 1, sequencia_baixo: 1, sequencia_pulo: 1, sequencia_cima_pulo: 2, sequencia_baixo_pulo: 1 },
    itachi: { ataque1: 1, ataque2: 1, ataque3: 1, ataque4: 3, especial: 0, jutsu: 1, sequencia: 4, sequencia_cima: 1, sequencia_baixo: 1, sequencia_pulo: 1, sequencia_cima_pulo: 1, sequencia_baixo_pulo: 2 },
  };
  const FX = {
    gaara: { ataque1: 'fx:areia_chicote', ataque2: 'fx:areia_chicote2', ataque3: 'fx:areia_punho', especial: 'fx:areia_cupula', jutsu: 'fx:areia_rajada', sequencia: 'fx:areia_mao', sequencia_cima: 'fx:areia_pilar',
      sequencia_baixo: 'fx:areia_caixao', sequencia_pulo: 'fx:areia_surfe', sequencia_cima_pulo: 'fx:areia_funeral', sequencia_baixo_pulo: 'fx:areia_onda' },   // Gaara v2 (2026-12-08)
    itachi: { ataque4: 'fx:corvo_voo', sequencia_baixo: 'fx:corvos_redemoinho', sequencia_pulo: 'fx:agua_surgir', sequencia_baixo_pulo: 'fx:amaterasu' },
  };
  try {
    for (const id of Object.keys(ESPERA)) {
      for (let tent = 0; tent < 3 && g.scene.getScene('Stage')?.jogadores?.[0]?.id !== id; tent++) {   // a 1ª troca de cena às vezes não pega (cena ainda parando): tenta de novo
        g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key)); passo(2);
        g.scene.start('Stage', { faseId: fase, personagens: [id] });
        for (let m = 0; m < 120; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0]?.id === id && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
      }
      passo(5);
      const s = g.scene.getScene('Stage'), L = s.jogadores[0], k = s.controles[0].k;
      let m0 = 0; while (!s.inimigos.some((e) => e.vivo) && m0 < 900) { k.direita.isDown = true; passo(1); m0++; }
      k.direita.isDown = false; s.ias.length = 0; passo(50);
      const G = L.def.golpes;
      reg(`${id}: 8 slots no JSON`, SLOTS.every((n) => G[n]), SLOTS.filter((n) => !G[n]).join(',') || 'ok');
      // combo J: cadeia de 'proximo'
      const cadeia = []; for (let n = 'ataque1'; n && cadeia.length < 6; n = G[n]?.proximo) cadeia.push(n);
      reg(`${id}: cadeia J`, cadeia.length === (id === 'gaara' ? 3 : 4), cadeia.join('→'));
      const prep = (dx = 50) => {
        passo(60); L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
        L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.golpe = null; L.z = 0; L.vz = 0; L.olhar = 1; L.status.limpar();
        if (L.estado !== 'parado') L.mudar('parado');
        const vivos = s.inimigos.filter((e) => e.vivo && !e.removido); const e = vivos[0];
        for (const o of vivos) if (o !== e) o.x = L.x + 3000;
        e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; e.golpe = null; e.status.limpar(); e.status.imune?.clear(); e.status.imuneControle = 0; e.guarda = e.guardaMax;
        if (e.estado !== 'parado') e.mudar('parado');
        L.x = Math.max(L.limitesX()[0] + 20, Math.min(L.x, L.limitesX()[1] - 260)); e.x = L.x + dx; e.y = L.y; e.olhar = -1;
        return e;
      };
      let viuBarreira = false, fxVistos = new Set();
      const usar = (nome, e, max = 260) => {
        let hits = 0, ult = e.vida; viuBarreira = false; fxVistos = new Set();
        const req = L.def.golpes[nome]?.requerModo?.[0];   // Amaterasu do Itachi exige o Mangekyō ligado
        if (req && !L.modos.ativo(req)) { L.chakra = L.chakraMax; L.modos.recargas.clear(); L.modos.ativar(req); }
        L.chakra = L.chakraMax;
        L.usarGolpe(nome);
        for (let i = 0; i < max; i++) {
          passo(1);
          if (L.projeteis.some((p) => p.barreira)) viuBarreira = true;
          for (const o of s.children.list) { const kk = o.texture?.key; if (kk && kk.startsWith('fx:')) fxVistos.add(kk); }
          if (e.vida < ult) { hits++; ult = e.vida; }
          if (e.estado === 'caido' || e.estado === 'levantando') e.invencivel = 0;
          if (!L.golpe && L.projeteis.length === 0 && i > 30) break;
        }
        return hits;
      };
      for (const [nome, min] of Object.entries(ESPERA[id])) {
        try {
          const e = prep(nome === 'sequencia_pulo' && id === 'itachi' ? 36 : 50);
          const h = usar(nome, e);
          if (min === 0 && nome === 'especial' && id === 'gaara') reg(`${id}: ${nome} (barreira)`, viuBarreira && h === 0, `barreira ${viuBarreira}, acertos ${h}`);
          else if (min === 0) reg(`${id}: ${nome} sem dano direto`, h === 0, `acertos ${h}`);
          else reg(`${id}: ${nome} (${G[nome].nome}) acerta ≥ ${min}`, h >= min, `acertos ${h}`);
          if (FX[id]?.[nome]) reg(`${id}: ${nome} mostra ${FX[id][nome]}`, fxVistos.has(FX[id][nome]), [...fxVistos].join(',') || 'nenhum');
        } catch (er) { reg(`${id}: ${nome}`, false, 'EXCEÇÃO: ' + er.message); }
      }
      if (id === 'itachi') {   // contra dos corvos: postura, inimigo soca, Itachi reaparece atrás e acerta
        try {
          const e = prep(30); e.olhar = -1; const v0 = L.vida;
          L.usarGolpe('especial'); passo(2); e.usarGolpe('ataque1');
          let hit = 0, ult = e.vida; for (let i = 0; i < 120; i++) { passo(1); if (e.vida < ult) { hit++; ult = e.vida; } }
          reg('itachi: contra dos corvos (sem dano no Itachi, acerta o atacante)', L.vida === v0 && hit >= 1, `vidaItachi ${v0 - L.vida}, acertos ${hit}`);
        } catch (er) { reg('itachi: contra', false, 'EXCEÇÃO: ' + er.message); }
        const atras = (e) => Math.sign(L.x - e.x) === -(e.olhar || 1) && Math.abs(L.x - e.x) < 60;
        try {   // Kawarimi de corvos: no lugar do tronco, fx:corvos_explosao + corvos voando
          const e = prep(30); L.kawarimiRecarga = 0; const v0 = L.vida; fxVistos = new Set();
          e.usarGolpe('ataque1');
          let tronco = false;
          for (let i = 0; i < 40; i++) { L.defesaApertada = L.relogio; passo(1); for (const o of s.children.list) { const kk = o.texture?.key; if (kk?.startsWith('fx:')) fxVistos.add(kk); if (kk === 'fx:tronco') tronco = true; } }
          reg('itachi: Kawarimi de corvos (sem dano, corvos_explosao + corvo_voo, sem tronco)', L.vida === v0 && fxVistos.has('fx:corvos_explosao') && fxVistos.has('fx:corvo_voo') && !tronco, `dano ${v0 - L.vida}, fx ${[...fxVistos].join(',')}, tronco ${tronco}`);
        } catch (er) { reg('itachi: kawarimi', false, 'EXCEÇÃO: ' + er.message); }
        try {   // Dispersão em Mil Corvos: caído + Defesa+Pulo → de pé atrás do inimigo, invencível, gasta 25 e recarrega
          const e = prep(40); L.dispersaoAte = 0; L.defesaApertada = -999;
          L.receberGolpe(e, { nome: 'teste', dano: 10, derruba: true, empurrao: 10, lanca: 300, pausa: 0 }); passo(3);
          const caiu = L.estado === 'caido', c0 = L.chakra;
          s.controles[0].k.defesa.isDown = true; passo(1);
          const jd0 = s.controles[0].k.pulo; jd0.isDown = true; jd0._justDown = true; passo(1); jd0.isDown = false; s.controles[0].k.defesa.isDown = false;
          let ok = L.estado === 'parado' && L.z === 0 && L.invencivel > 0 && Math.abs(c0 - L.chakra - 25) < 1.5 && atras(e);
          let via = 'controle';
          if (!ok && caiu) { via = 'direto'; }
          reg('itachi: Dispersão em Mil Corvos pelo controle (caído + Defesa+Pulo)', caiu && ok, `caiu ${caiu}, estado ${L.estado}, z ${L.z.toFixed(1)}, inv ${L.invencivel}, gasto ${(c0 - L.chakra).toFixed(1)}, atrás ${atras(e)}, ${via}`);
          L.invencivel = 0; L.defesaApertada = -999; L.receberGolpe(e, { nome: 'teste2', dano: 10, derruba: true, empurrao: 10, lanca: 300, pausa: 0 }); passo(3); L.invencivel = 0;
          reg('itachi: Dispersão respeita a recarga', L.estado === 'caido' && L.dispersarCorvos() === false, `estado ${L.estado}`);
        } catch (er) { reg('itachi: dispersao', false, 'EXCEÇÃO: ' + er.message); }
        try {   // Secreto Shunshin dos Corvos: some e golpeia pelas costas
          const e = prep(120); L.modos.recargas?.clear?.();
          const ok0 = L.modos.ativar('shunshin_corvos'); let hit = 0, ult = e.vida, viuAtras = false; fxVistos = new Set();
          for (let i = 0; i < 60; i++) { passo(1); if (e.vida < ult) { hit++; ult = e.vida; if (atras(e) || Math.abs(L.x - e.x) < 60) viuAtras = true; } for (const o of s.children.list) { const kk = o.texture?.key; if (kk?.startsWith('fx:')) fxVistos.add(kk); } }
          reg('itachi: Shunshin dos Corvos (secreto) teleporta e acerta', ok0 && hit >= 1 && viuAtras && fxVistos.has('fx:corvos_redemoinho'), `ativou ${ok0}, acertos ${hit}, perto ${viuAtras}, fx ${[...fxVistos].join(',')}`);
        } catch (er) { reg('itachi: shunshin', false, 'EXCEÇÃO: ' + er.message); }
        try {   // Karasu Bunshin solta corvos em leque na explosão
          const e = prep(36); fxVistos = new Set(); usar('sequencia_pulo', e);
          reg('itachi: Karasu Bunshin solta fx:corvo_voo', fxVistos.has('fx:corvo_voo'), [...fxVistos].join(','));
        } catch (er) { reg('itachi: karasu corvos', false, 'EXCEÇÃO: ' + er.message); }
      }
    }
  } finally {
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    restaurarSave();
  }
  const falhas = tudo.filter((r) => !r.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
};
