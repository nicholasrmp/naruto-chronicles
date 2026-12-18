// Teste dos movesets jogáveis de Haku, Zabuza e Mizuki (Frente 4, 2026-12-07; pedido da Frente 1, docs/haku_zabuza_mizuki_jogaveis.md).
// Uso: await fetch('/tools/testes/movesets_hzm.js').then(r=>r.text()).then(eval); await testarHZM()
// Para cada ninja: 8 slots + combo J presentes; cada golpe é disparado (usarGolpe) contra um inimigo parado e o teste mede quantos acertos ele levou.
window.testarHZM = async function (fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga('naruto', 'movesets_hzm');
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
    haku: { ataque1: 1, ataque2: 1, ataque3: 1, ataque4: 1, especial: 6, jutsu: 3, sequencia: 6, sequencia_cima: 1, sequencia_baixo: 1, sequencia_pulo: 1, sequencia_cima_pulo: 3, sequencia_baixo_pulo: 1 },
    zabuza: { ataque1: 1, ataque2: 1, ataque3: 1, especial: 2, jutsu: 1, sequencia: 5, sequencia_cima: 2, sequencia_baixo: 1, sequencia_pulo: 1, sequencia_cima_pulo: 2, sequencia_baixo_pulo: 1 },
    mizuki: { ataque1: 1, ataque2: 1, ataque3: 1, especial: 3, jutsu: 2, sequencia: 5, sequencia_cima: 1, sequencia_baixo: 1, sequencia_pulo: 1, sequencia_cima_pulo: 1, sequencia_baixo_pulo: 1 },
  };
  const CADEIA = { haku: 4, zabuza: 3, mizuki: 3 };
  const DX = { haku: { sequencia_cima: 120, sequencia_pulo: 150 }, zabuza: { sequencia_pulo: 120 }, mizuki: { sequencia_cima: 205, sequencia_pulo: 100 } };   // distância do alvo por golpe (arcos e investidas)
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
      reg(`${id}: cadeia J`, cadeia.length === CADEIA[id], cadeia.join('→'));
      const prep = (dx = 50) => {
        passo(60); L.projeteis.forEach((p) => p.destruir()); L.projeteis = [];
        L.vida = L.vidaMax = 999999; L.chakra = L.chakraMax; L.invencivel = 0; L.golpe = null; L.z = 0; L.vz = 0; L.olhar = 1; L.status.limpar(); L.modos.recargas.clear(); L.hengeAte = 0; L.corpo?.clearTint?.();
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
          const e = prep(DX[id]?.[nome] ?? 50);
          const h = usar(nome, e);
          if (min === 0) reg(`${id}: ${nome} sem dano direto`, h === 0, `acertos ${h}`);
          else reg(`${id}: ${nome} (${G[nome].nome}) acerta ≥ ${min}`, h >= min, `acertos ${h}`);
        } catch (er) { reg(`${id}: ${nome}`, false, 'EXCEÇÃO: ' + er.message); }
      }
      const atras = (e) => Math.sign(L.x - e.x) === -(e.olhar || 1) && Math.abs(L.x - e.x) < 60;
      if (id === 'haku') {
        try {
          const e = prep(120); L.usarGolpe('sequencia_pulo'); for (let i = 0; i < 40 && L.quadros < G.sequencia_pulo.inicio + 1; i++) passo(1);
          reg('haku: Salto pelo Espelho reaparece às costas do alvo', atras(e), `dx ${Math.round(L.x - e.x)}, olhar do alvo ${e.olhar}`);
        } catch (er) { reg('haku: espelho', false, 'EXCEÇÃO: ' + er.message); }
        try {
          const e = prep(80); L.modos.recargas?.clear?.(); const ok0 = L.modos.ativar('makyo'); let hit = 0, ult = e.vida;
          for (let i = 0; i < 140; i++) { passo(1); if (e.vida < ult) { hit++; ult = e.vida; } if (e.estado === 'caido') e.invencivel = 0; }
          reg('haku: secreto Makyō Hyōshō (I+O → cima → baixo → L) acerta ≥ 5', ok0 && hit >= 5, `ativou ${ok0}, acertos ${hit}`);
        } catch (er) { reg('haku: makyo', false, 'EXCEÇÃO: ' + er.message); }
        try {
          const e = prep(50); L.usarGolpe('sequencia_baixo'); for (let i = 0; i < 40; i++) passo(1);
          reg('haku: Chão Congelado prende (congelamento)', e.status.tem('congelamento'), e.status.lista().map((x) => x.tipo).join(',') || 'nenhum');
        } catch (er) { reg('haku: chao', false, 'EXCEÇÃO: ' + er.message); }
        try {   // 2026-12-12: a faixa congelada pega também quem está a ~200 px
          const e = prep(200); L.usarGolpe('sequencia_baixo'); for (let i = 0; i < 40; i++) passo(1);
          reg('haku: Chão Congelado cobre ~250 px à frente (alvo a 200 px congela)', e.status.tem('congelamento'), e.status.lista().map((x) => x.tipo).join(',') || 'nenhum');
        } catch (er) { reg('haku: faixa', false, 'EXCEÇÃO: ' + er.message); }
      }
      if (id === 'zabuza') {
        try {
          const e = prep(50); L.usarGolpe('sequencia_baixo'); for (let i = 0; i < 30; i++) passo(1);
          reg('zabuza: Suirō prende (amarrado)', e.status.tem('amarrado'), e.status.lista().map((x) => x.tipo).join(',') || 'nenhum');
        } catch (er) { reg('zabuza: suiro', false, 'EXCEÇÃO: ' + er.message); }
        try {
          const e = prep(200); L.modos.recargas?.clear?.(); L.chakra = L.chakraMax;
          const semNevoa = L.modos.ativar('assassinato_silencioso');
          const amp = L.modos.ativar('kirigakure'); passo(2); const buff = L.def.buffs?.danoFisico;
          L.chakra = L.chakraMax; const ok0 = L.modos.ativar('assassinato_silencioso'); let hit = 0, ult = e.vida;
          for (let i = 0; i < 60; i++) { passo(1); if (e.vida < ult) { hit++; ult = e.vida; } }
          reg('zabuza: Kirigakure liga (danoFisico 1,2) e o Assassinato Silencioso só sai com ela, teleporta e acerta', !semNevoa && amp && buff === 1.2 && ok0 && hit >= 1, `sem névoa ${semNevoa}, kirigakure ${amp}, buff ${buff}, secreto ${ok0}, acertos ${hit}, dx ${Math.round(L.x - e.x)}`);
        } catch (er) { reg('zabuza: kirigakure', false, 'EXCEÇÃO: ' + er.message); }
        try {   // 2026-12-12: névoa na tela com a Kirigakure, Zabuza por cima dela
          prep(200); L.modos.recargas?.clear?.(); L.modos.ativar('kirigakure'); passo(40);
          const n = L.nevoa;
          reg('zabuza: Kirigakure cobre a tela de névoa (alpha ~0,55) e o Zabuza fica por cima', n && Math.abs(n.spr.alpha - 0.55) < 0.05 && L.acimaNevoa && L.corpo.depth > n.spr.depth, `névoa ${!!n}, alpha ${n?.spr.alpha.toFixed(2)}, dono ${Math.round(L.corpo.depth)} > névoa ${n?.spr.depth}`);
        } catch (er) { reg('zabuza: névoa', false, 'EXCEÇÃO: ' + er.message); }
        try {   // 2026-12-12: Mizu Bunshin nasce do lado do alvo
          const e = prep(160); L.usarGolpe('jutsu'); let dxc = null;
          for (let i = 0; i < 40 && dxc == null; i++) { passo(1); const c = L.projeteis.find((x) => x instanceof Object && x.constructor.name === 'CloneAgua'); if (c) dxc = Math.abs(c.x - e.x); }
          reg('zabuza: Mizu Bunshin aparece colado ao alvo (≤ 50 px)', dxc != null && dxc <= 50, `distância ${dxc}`);
        } catch (er) { reg('zabuza: clone', false, 'EXCEÇÃO: ' + er.message); }
      }
      if (id === 'mizuki') {
        try {   // Henge: a IA não o escolhe e o próximo golpe dá dano dobrado
          let e = prep(40); L.usarGolpe('ataque1'); let ult = e.vida; for (let i = 0; i < 30; i++) passo(1); const d1 = ult - e.vida;
          e = prep(40); L.usarGolpe('sequencia_baixo_pulo'); for (let i = 0; i < 20; i++) passo(1);
          const disf = L.hengeAte > L.relogio;
          const ia = { jog: [L] }; const vis = [L].filter((j) => j.vivo && !(j.hengeAte > j.relogio)).length;
          ult = e.vida; L.usarGolpe('ataque1'); for (let i = 0; i < 30; i++) passo(1); const d2 = ult - e.vida;
          reg('mizuki: Henge disfarça (fora da mira da IA) e o próximo golpe sai com dano dobrado', disf && vis === 0 && d2 >= d1 * 1.8 && !(L.hengeAte > L.relogio), `disfarçado ${disf}, visível p/ IA ${vis}, dano ${d1} → ${d2}`);
        } catch (er) { reg('mizuki: henge', false, 'EXCEÇÃO: ' + er.message); }
        try {   // Fūma Bumerangue volta para a mão
          const e = prep(400); L.usarGolpe('jutsu'); let voltou = false, sumiu = false;
          for (let i = 0; i < 160; i++) { passo(1); if (L.projeteis.some((p) => p.voltando)) voltou = true; if (voltou && !L.projeteis.length) { sumiu = true; break; } }
          reg('mizuki: Fūma Bumerangue faz meia-volta e some ao chegar na mão', voltou && sumiu, `voltou ${voltou}, sumiu ${sumiu}`);
        } catch (er) { reg('mizuki: bumerangue', false, 'EXCEÇÃO: ' + er.message); }
        try {
          const e = prep(50); L.usarGolpe('sequencia_baixo'); for (let i = 0; i < 30; i++) passo(1);
          reg('mizuki: Makibishi deixa lentidão', e.status.tem('lentidao'), e.status.lista().map((x) => x.tipo).join(',') || 'nenhum');
        } catch (er) { reg('mizuki: makibishi', false, 'EXCEÇÃO: ' + er.message); }
        try {   // 2026-12-12: 3 makibishi por uso, espalhadas
          prep(400); L.usarGolpe('sequencia_baixo'); for (let i = 0; i < 30; i++) passo(1);
          const ts = L.projeteis.filter((p) => p.armadilha && p.vivo), xs = ts.map((p) => Math.round(p.x - L.x));
          reg('mizuki: Makibishi solta 3 estrepes espalhados (≥ 80 px de faixa)', ts.length === 3 && Math.max(...xs) - Math.min(...xs) >= 80, `n ${ts.length}, dx ${xs.join(',')}`);
        } catch (er) { reg('mizuki: makibishi 3', false, 'EXCEÇÃO: ' + er.message); }
        try {   // 2026-12-12: aéreo
          reg('mizuki: tem golpe aéreo (tira aereo)', !!G.aereo && G.aereo.anim === 'aereo', JSON.stringify(G.aereo?.anim));
        } catch (er) { reg('mizuki: aereo', false, 'EXCEÇÃO: ' + er.message); }
        try {   // 2026-12-12: secreto Fūma Gigante vai, volta e fecha na pega
          const e = prep(150); L.modos.recargas?.clear?.(); L.chakra = L.chakraMax; const ok0 = L.modos.ativar('fuuma_gigante'); let hit = 0, ult = e.vida, voltou = false;
          for (let i = 0; i < 200; i++) { passo(1); if (L.projeteis.some((p) => p.voltando)) voltou = true; if (e.vida < ult) { hit++; ult = e.vida; } if (e.estado === 'caido' || e.estado === 'levantando') e.invencivel = 0; }
          reg('mizuki: secreto Fūma Shuriken Gigante (ida + volta + pega) acerta ≥ 2', ok0 && voltou && hit >= 2, `ativou ${ok0}, voltou ${voltou}, acertos ${hit}`);
        } catch (er) { reg('mizuki: fuuma gigante', false, 'EXCEÇÃO: ' + er.message); }
      }
    }
  } finally {
    window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
    restaurarSave();
  }
  const falhas = tudo.filter((r) => !r.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo, erros };
};
