// Teste completo de um ninja jogável (Frente 1): percorre todos os estados/golpes e confere a ANIMAÇÃO que toca em cada um.
// Uso no console (com o jogo aberto em qualquer cena):
//   await fetch('/tools/testes/naruto_completo.js').then(r=>r.text()).then(eval); await testarNinja('naruto')
// Devolve JSON: { total, falhas: [...], tudo: [{ teste, ok, obtido }], erros: [...] }.
// Avança o jogo com game.step (não depende da aba visível) e aperta as teclas do P1 por dentro.
window.testarNinja = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'naruto_completo');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { ItemChao } = await import('/src/combat/Itens.js');
  const { bus, EV } = await import('/src/core/EventBus.js');
  let s, L, k;
  const an = (o = L) => (o.corpo?.anims?.currentAnim?.key || '').split(':')[1]?.split('#')[0] || null;
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const soltar = () => { for (const a of Object.values(k)) a.isDown = false; };
  const tecla = (n, q = 2) => { k[n]._justDown = true; k[n].isDown = true; passo(q); k[n].isDown = false; passo(1); };
  const iniciar = () => {
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens: [id] }); passo(5);
    s = g.scene.getScene('Stage');
    L = s.jogadores[0]; k = s.controles[0].k;
    let m = 0; while (!s.inimigos.some((e) => e.vivo) && m < 900) { k.direita.isDown = true; passo(1); m++; }
    soltar(); passo(50);
  };
  const alvos = () => s.inimigos.filter((e) => e.vivo && !e.removido).sort((a, b) => a.x - b.x);
  // deixa o jogador e o 1º boneco prontos, frente a frente, a "dist" px
  const prep = (dist = 40) => {
    soltar(); passo(80);
    L.projeteis.filter((p) => p.lutar).forEach((p) => p.destruir());   // clones que ficam lutando (10 s) não atrapalham o teste seguinte
    L.vida = L.vidaMax; L.chakra = L.chakraMax; L.invencivel = 0; L.kawarimiRecarga = 0; L.modos.recargas.clear(); L.fogo = 0; L.guarda = L.guardaMax ?? 100;
    if (L.estado !== 'parado') L.mudar('parado');
    const e = alvos()[0];
    e.vidaMax = e.vida = 99999; e.invencivel = 0; e.z = 0; e.vz = 0; if (e.estado !== 'parado') e.mudar('parado');
    const cam = s.cameras.main.scrollX;
    e.x = Math.min(Math.max(e.x, cam + 200), cam + 520); L.x = e.x - dist; L.y = e.y; L.z = 0; L.olhar = 1; e.olhar = -1;
    passo(3);
    return e;
  };
  const falso = (lado = 1, extra = {}) => ({ x: L.x + lado * 30, y: L.y, z: 0, olhar: -lado, equipe: 'inimigo', id: 'teste', def: { atributos: { ataque: 100 } }, ...extra });
  const golpear = (g2, lado = 1) => { L.invencivel = 0; L.kawarimiRecarga = 999; return L.receberGolpe(falso(lado), { dano: 20, caixa: { x: 0, largura: 10 }, ...g2 }); };
  const contarAcertos = (e, quadros) => { let n = 0, v = e.vida; for (let i = 0; i < quadros; i++) { passo(1); if (e.vida !== v) { n++; v = e.vida; } } return n; };
  const correr = () => { k.direita._justDown = true; k.direita.isDown = true; passo(3); k.direita.isDown = false; passo(3); k.direita._justDown = true; k.direita.isDown = true; passo(12); };
  // Comando I+O (Lote 1): Defesa segurada + O abre o modo comando; cada direção é um passo (frente/tras/cima/baixo) ou 'jutsu'. Solta a Defesa no fim.
  const comandoIO = (...passos) => {
    k.defesa._justDown = true; k.defesa.isDown = true; passo(1); k.chakra._justDown = true; passo(1);
    const mapa = { baixo: 'baixo', cima: 'cima', frente: 'direita', tras: 'esquerda', jutsu: 'jutsu' };
    for (const p of passos) { k[mapa[p]]._justDown = true; k[mapa[p]].isDown = true; passo(1); k[mapa[p]].isDown = false; passo(1); }
    k.defesa.isDown = false; passo(2);
  };
  const tentar = (nome, fn) => { try { fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message); } };

  // aquece: a 1ª vez a fase espera arquivos chegarem pela rede (tempo real); depois disso o iniciar() síncrono funciona
  g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
  g.scene.start('Stage', { faseId: fase, personagens: [id] });
  for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }

  // ================= rodada A =================
  iniciar();
  const def = L.def;
  const faltam = Object.keys(def.animacoes || {}).filter((a) => !s.anims.exists(`${id}:${a}`));
  reg('animações do JSON carregadas', !faltam.length, `${Object.keys(def.animacoes).length} animações; faltando: ${faltam.join(', ') || 'nenhuma'}`);

  tentar('parado', () => { prep(200); reg('parado', an() === 'parado', an()); });
  tentar('andar', () => { prep(200); k.direita.isDown = true; passo(15); reg('andar', L.estado === 'andar' && an() === 'andar', `${L.estado}/${an()}`); soltar(); });
  tentar('correr', () => {
    prep(260); correr(); reg('correr', L.estado === 'correr' && an() === 'correr', `${L.estado}/${an()}`);
    soltar(); passo(2); reg('frear', L.estado === 'frear' && an() === 'frear', `${L.estado}/${an()}`);
    passo(20); reg('frear → parado', L.estado === 'parado', L.estado);
  });
  tentar('pulo', () => {
    prep(200); tecla('pulo', 1); passo(6); reg('pulo', L.estado === 'pulo' && an() === 'pulo', `${L.estado}/${an()}`);
    let q = 0; while (L.estado === 'pulo' && q < 90) { passo(1); q++; }
    reg('pouso depois do pulo', L.estado === 'pouso' && an() === 'pouso', `${L.estado}/${an()}`); passo(12); reg('pouso → parado', L.estado === 'parado', L.estado);
  });
  tentar('pulo longo', () => { prep(280); correr(); k.pulo._justDown = true; passo(6); reg('pulo longo', L.estado === 'pulo' && an() === 'pulo_longo', `${L.estado}/${an()}`); soltar(); passo(60); });

  tentar('combo', () => {
    const e = prep(40); const seq = []; let ult = ''; let v = e.vida, hits = 0;
    for (let i = 0; i < 70; i++) { if (i % 4 === 0) k.ataque._justDown = true; passo(1); const a = an(); if (a !== ult) { seq.push(a); ult = a; } if (e.vida !== v) { hits++; v = e.vida; } if (seq.includes('ataque3') && L.estado === 'parado') break; }
    reg('combo ataque1→2→3', seq.join('>').startsWith('ataque1>ataque2>ataque3') && hits === 3, `${seq.join('>')} · ${hits} acertos · alvo ${e.estado}`);
  });
  tentar('investida', () => { const e = prep(120); correr(); k.ataque._justDown = true; passo(2); const a = an(), gp = L.golpe?.nome; soltar(); const n = contarAcertos(e, 40); reg('investida (corrida + ataque)', gp === 'corrida' && a === 'corrida_ataque' && n >= 1, `${gp}/${a} · ${n} acerto(s)`); });
  tentar('voadora', () => {   // desde o soco no ar a voadora comum exige uma direção segurada (Frente + Ataque no pulo normal)
    const e = prep(50); tecla('pulo', 1); passo(6); k.direita.isDown = true; k.ataque._justDown = true; passo(2); const a = an(), gp = L.golpe?.nome; const n = contarAcertos(e, 40);
    reg('voadora (aéreo, com direção)', gp === 'aereo' && a === 'aereo' && n >= 1, `${gp}/${a} · ${n} acerto(s)`); soltar();
  });
  tentar('jutsu', () => { const e = prep(110); tecla('jutsu', 1); const a = an(); let clones = 0, ac, n = 0, v = e.vida; for (let i = 0; i < 110; i++) { passo(1); clones = Math.max(clones, L.projeteis.length); ac = ac || L.projeteis.find((p) => p.sprite)?.sprite?.anims?.currentAnim?.key; if (e.vida !== v) { n++; v = e.vida; } } reg('jutsu Clone das Sombras', a === 'jutsu' && clones === 2 && n === 2, `${a} · ${clones} clones (${ac}) · ${n} acertos`); });
  tentar('especial', () => { const e = prep(60); tecla('especial', 1); const a = an(); const n = contarAcertos(e, 110); reg('especial Combo Uzumaki (jutsu_curto → rendan_salto → rendan_queda; 4 clones + calcanhar)', ['jutsu_curto', 'rendan_salto'].includes(a) && n === 5, `${a} · ${n} acertos`); });
  tentar('especial A+P', () => { prep(60); k.ataque._justDown = true; k.pulo._justDown = true; passo(3); reg('Ataque + Pulo = especial', L.golpe?.nome === 'especial', `${L.estado}/${L.golpe?.nome}`); });
  // Lote 10: Rasengan foi de FK (sequencia_pulo) para BK (sequencia_baixo_pulo) e ganhou 3 acertos
  tentar('rasengan', () => { const e = prep(75); tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); const gp = L.golpe?.nome, a = an(), z = L.z; const n = contarAcertos(e, 50); reg('Rasengan (D→Baixo→Pulo, 3 acertos)', gp === 'sequencia_baixo_pulo' && a === 'rasengan' && z === 0 && n === 3, `${gp}/${a} · z=${z} · ${n} acerto(s)`); });
  tentar('fuuma', () => { const e = prep(150); tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); const gp = L.golpe?.nome, a = an(); const n = contarAcertos(e, 80); reg('Shuriken Fūma (D→Frente→Ataque)', gp === 'sequencia' && ['fuuma', 'arremessar_item'].includes(a) && n >= 1, `${gp}/${a} · ${n} acerto(s)`); });
  // Lote 10: Clone Subterrâneo foi de BJ (sequencia_baixo) para CJ (sequencia_cima)
  tentar('clone subterrâneo', () => { const e = prep(90); tecla('defesa'); tecla('cima'); k.ataque._justDown = true; passo(2); const gp = L.golpe?.nome, a = an(); let ac = null; let n = 0, v = e.vida; for (let i = 0; i < 80; i++) { passo(1); ac = ac || L.projeteis.find((p) => p.sprite)?.sprite?.anims?.currentAnim?.key; if (e.vida !== v) { n++; v = e.vida; } } reg('Clone Subterrâneo (D→Cima→Ataque)', gp === 'sequencia_cima' && n >= 1 && ac === `${id}:gancho`, `${gp}/${a} · clone ${ac} · ${n} acerto(s)`); });
  // Lote 10: o slot D→Frente→Pulo (FK) agora é o Arremesso de Clone (o Clone das Sombras de BK saiu; o L continua sendo o Kage Bunshin)
  tentar('arremesso de clone', () => { prep(110); tecla('defesa'); tecla('direita'); k.pulo._justDown = true; passo(2); reg('Arremesso de Clone (D→Frente→Pulo)', L.golpe?.nome === 'sequencia_pulo' && L.z === 0, `${L.golpe?.nome} · z=${L.z}`); });

  // Lote 10: o Henge: Distração foi de CJ para BJ e virou o Oiroke no Jutsu (dano 0, status distracao)
  tentar('henge', () => { const e = prep(60); const c0 = L.chakra; tecla('defesa'); tecla('baixo'); k.ataque._justDown = true; passo(2); const gp = L.golpe?.nome, a = an(); passo(26); const est = e.estado, at = Math.round(e.atordoado || 0); passo(14); const t = e.tonto; reg('Oiroke no Jutsu (D→Baixo→Ataque)', gp === 'sequencia_baixo' && a === 'henge' && est === 'dano' && at >= 60 && t === true && L.chakra < c0, `${gp}/${a} · alvo ${est} atordoado ${at} · tonto ${t}`); });
  tentar('defesa no pulo longo', () => {   // NTSD "dash_defend"
    prep(280); correr(); k.pulo._justDown = true; passo(6); k.defesa.isDown = true; passo(3); const a = an(), est = L.estado, v = L.vida, pedidaDef = L.animAtual; golpear({ dano: 30 });
    const d1 = v - L.vida; k.defesa.isDown = false; passo(2); const a2 = an(); soltar(); passo(60);
    const esperada = s.anims.exists(`${id}:defesa_ar`) ? 'defesa_ar' : 'defesa';   // tira nova se existir, senão o substituto
    reg('defesa no pulo longo: guarda no ar reduz o dano e solta de volta ao pulo', est === 'pulo' && a === esperada && pedidaDef === 'defesa_ar' && d1 < 10 && a2 === 'pulo_longo', `${est}/${a} (pedida ${pedidaDef}, esperada ${esperada}) · dano ${d1} · depois ${a2}`);
  });
  tentar('defesa', () => { prep(200); k.defesa._justDown = true; k.defesa.isDown = true; passo(12); const a = an(); const v = L.vida; golpear({ dano: 30 }); reg('defesa', L.estado === 'defesa' && a === 'defesa' && v - L.vida < 10, `${L.estado}/${a} · dano ${v - L.vida}`); soltar(); });
  tentar('defesa quebrada', () => { prep(200); k.defesa._justDown = true; k.defesa.isDown = true; passo(12); golpear({ dano: 30, quebraDefesa: true }); passo(3); reg('defesa quebrada', L.estado === 'defesa_quebrada' && an() === 'defesa_quebrada', `${L.estado}/${an()}`); soltar(); });
  tentar('dano', () => { prep(200); golpear({}); passo(3); reg('dano pela frente', L.estado === 'dano' && an() === 'dano', `${L.estado}/${an()}`); });
  tentar('dano costas', () => { prep(200); golpear({}, -1); passo(3); reg('dano pelas costas', L.estado === 'dano' && an() === 'dano_costas' && L.olhar === 1, `${L.estado}/${an()} · olhar ${L.olhar}`); });
  tentar('queda', () => {
    prep(200); golpear({ derruba: true }); passo(6); const a1 = an(); let q = 0; while (L.estado === 'caido' && q < 120) { passo(1); q++; }
    const a2 = an(); passo(30); reg('queda → levantar', a1 === 'caido' && a2 === 'levantando' && L.estado === 'parado', `${a1} → ${a2} → ${L.estado}`);
  });
  tentar('queda de bruços', () => {
    prep(200); golpear({ derruba: true }, -1); passo(6); const a1 = an(); let q = 0; while (L.estado === 'caido' && q < 120) { passo(1); q++; }
    const a2 = an(); passo(30); reg('queda de bruços → levantar', a1 === 'caido_frente' && a2 === 'levantando_frente' && L.estado === 'parado', `${a1} → ${a2} → ${L.estado}`);
  });
  tentar('recuperação', () => { prep(200); golpear({ derruba: true }); passo(8); k.pulo._justDown = true; passo(2); const a1 = an(); let q = 0; while (L.estado === 'recuperar' && q < 90) { passo(1); q++; } const a2 = an(); reg('recuperação no ar', a1 === 'recuperar' && a2 === 'pouso', `${a1} → ${a2}`); });

  tentar('carregar', () => {
    // Lote 1 (SPEC_comandos_formas D1): a carga é a tecla O (liga/desliga); I→K→J não carrega mais; o "Pulo na carga" (Kyuubi 80% por 6% de vida) saiu (D1.4)
    prep(200); L.chakra = 10; tecla('chakra', 1); passo(20); const a = an(), c1 = L.chakra; passo(30);
    reg('carregar chakra (tecla O): entrada carregar e laço carregar_laco', L.estado === 'carregar' && ['carregar', 'carregar_laco'].includes(a) && L.chakra > c1, `${L.estado}/${a} · chakra ${Math.round(c1)}→${Math.round(L.chakra)}`);
  });
  // Transformação secreta (def.transformacoes): vida baixa + carga + Pulo. Só se o ninja declara alguma e ela está liberada.
  const [formaId, forma] = Object.entries(def.transformacoes || {})[0] || [];
  const defBaseNome = (n) => def.golpes?.[n]?.nome;
  if (forma) tentar('transformação', () => {
    const Save = NC.Save;
    const tinha = Save.dados.liberados.includes(forma.desbloqueio);
    if (forma.desbloqueio && !tinha) Save.dados.liberados.push(forma.desbloqueio);
    prep(200); L.chakra = 10; passo(2);
    L.vida = Math.floor(L.vidaMax * (forma.vidaMaxima ?? 0.3)) - 5;
    const atq = L.def.atributos.ataque, vel = L.def.atributos.velocidade;
    comandoIO(...(forma.passos || []));
    reg(`transformação "${forma.nome}" (vida baixa + I+O${(forma.passos || []).map((p) => ', ' + p).join('')})`, L.forma?.id === formaId && (L.def.buffs?.danoFisico > 1 || L.def.atributos.ataque > atq) && L.def.atributos.velocidade > vel && L.chakra === L.chakraMax,   // Lote 2: o bônus de dano vem de buffs.danoFisico (não mais de atributos.ataque)
      `forma ${L.forma?.id} · ataque ${atq}→${Math.round(L.def.atributos.ataque)} · vel ${vel}→${Math.round(L.def.atributos.velocidade)}`);
    passo(40); const v1 = L.vida; L.invencivel = 0; L.kawarimiRecarga = 999;
    L.receberGolpe(falso(1), { dano: 10, caixa: { x: 0, largura: 10 } });
    reg('armadura: golpe fraco não interrompe', L.vida < v1 && L.estado !== 'dano', `${L.estado} · vida ${v1}→${L.vida}`);
    const v2 = L.vida; passo(120); reg('regeneração na forma', L.vida > v2, `vida ${v2}→${L.vida}`);
    // golpes próprios da forma (def.transformacoes.<id>.golpes): o que some, o que muda e as mecânicas novas
    if (forma.golpes) {
      const G = L.def.golpes, semClone = (n) => !G[n] || (!G[n].clones && !G[n].ajudante);
      const tirados = Object.entries(forma.golpes).filter(([, g]) => g === null).map(([n]) => n);
      reg('forma: golpes trocados (sem clones, sem Henge, Rasengan sem ajudante)',
        tirados.every((n) => !G[n]) && ['jutsu', 'especial', 'sequencia', 'sequencia_pulo', 'sequencia_baixo', 'sequencia_baixo_pulo'].every(semClone) && G.sequencia_cima?.nome !== defBaseNome('sequencia_cima') && G.sequencia_cima?.clones?.semClone,   // Lote 10: a forma tem 8 golpes próprios; só a Garra Subterrânea usa "clones" (sem desenhar clone)
        `jutsu ${G.jutsu?.nome} · especial ${G.especial?.nome} · D↑A ${G.sequencia_cima?.nome} · D↓P ${G.sequencia_baixo_pulo?.nome} (ajudante ${!!G.sequencia_baixo_pulo?.ajudante}) · sem ${tirados.join(',')}`);
      const manter = () => { L.formaQ = 900; L.vida = Math.floor(L.vidaMax * 0.25); L.chakra = L.chakraMax; };
      const prepF = (d) => { manter(); const e = prep(d); manter(); return e; };
      if (G.jutsu?.puxar) tentar('forma: Braço da Raposa (L)', () => {
      // 2026-12-04: tira v3 do Manto alcança 113 px (era o braço em código de 170); alvo a 105.
        const e = prepF(105); const d0 = Math.round(e.x - L.x); tecla('jutsu', 1);
        const gp = L.golpe?.nome; const n = contarAcertos(e, 40); const d1 = Math.round(e.x - L.x);
        reg('forma: Braço da Raposa (L) alcança e puxa', gp === 'jutsu' && n >= 1 && d1 < d0 - 40, `${gp} · ${n} acerto · distância ${d0}→${d1}`);
      });
      if (G.sequencia?.acertos > 1) tentar('forma: fúria', () => {
        const e = prepF(50); tecla('defesa'); tecla('direita'); k.ataque._justDown = true; passo(2); const gp = L.golpe?.nome; const n = contarAcertos(e, 70);
        reg(`forma: ${G.sequencia.nome} (D→Frente→Ataque) acerta ${G.sequencia.acertos}×`, gp === 'sequencia' && n === G.sequencia.acertos, `${gp} · ${n} acertos · alvo ${e.estado}`);
      });
      // Lote 10: o Braço de Chakra (BJ) e a Explosão de Chakra (L) saíram da forma; os 8 golpes novos são cobertos por naruto_moveset.js
      if (G.especial?.nome === 'Rugido da Raposa') tentar('forma: rugido', () => {
        const e = prepF(60); e.x = L.x - 60; e.olhar = 1; L.olhar = 1; passo(1);           // alvo ATRÁS do Naruto
        tecla('especial', 1);
        const gp = L.golpe?.nome; const n = contarAcertos(e, 40);
        reg('forma: Rugido (U) acerta quem está atrás', gp === 'especial' && n === 1 && ['caido', 'levantando'].includes(e.estado), `${gp} · ${n} acerto · alvo ${e.estado}`);
      });
      tentar('forma: rasengan solo', () => {
        const e = prepF(75); tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2);
        const gp = L.golpe?.nome, aj = L.projeteis.some((p) => p.constructor?.name === 'AjudanteVisual'); const n = contarAcertos(e, 50);
        reg('forma: Rasengan Carmesim sem clone, 3 acertos', gp === 'sequencia_baixo_pulo' && !aj && n === 3, `${gp} · ajudante ${aj} · ${n} acerto`);
      });
      L.formaQ = 900;
    }
    L.formaQ = 2; passo(4);
    reg('forma acaba e volta ao normal', !L.forma && L.def.atributos.ataque === atq, `forma ${L.forma?.id ?? 'nenhuma'} · ataque ${L.def.atributos.ataque}`);
    // sem liberar: com vida baixa, o comando I+O da forma não faz nada. Roda SEMPRE: tira a liberação só na memória e devolve (o save real é restaurado no finally).
    if (forma.desbloqueio) {
      Save.dados.liberados = Save.dados.liberados.filter((x) => x !== forma.desbloqueio);
      try {
        prep(200); L.chakra = 10; passo(2);
        L.vida = Math.floor(L.vidaMax * 0.2); comandoIO(...(forma.passos || []));
        reg('forma trancada não transforma', !L.forma, `forma ${L.forma?.id ?? 'nenhuma'}`);
      } finally { if (tinha && !Save.dados.liberados.includes(forma.desbloqueio)) Save.dados.liberados.push(forma.desbloqueio); }
    } else reg('forma trancada não transforma (pulado: a forma não declara desbloqueio)', true, 'pulado');
  });
  tentar('cansado', () => { prep(200); L.chakra = 0; tecla('jutsu', 1); passo(2); reg('cansado (sem chakra)', L.estado === 'cansado' && an() === 'cansado', `${L.estado}/${an()}`); });
  tentar('kawarimi', () => { prep(200); L.chakra = L.chakraMax; k.defesa._justDown = true; k.defesa.isDown = true; passo(2); L.invencivel = 0; L.kawarimiRecarga = 0; const v = L.vida, x = L.x; const r = L.receberGolpe(falso(1), { dano: 30, caixa: { x: 0, largura: 10 } }); reg('Kawarimi (Defesa no instante)', r === 'kawarimi' && L.vida === v, `resultado ${r} · x ${Math.round(x)}→${Math.round(L.x)}`); soltar(); });
  tentar('shunshin', () => { prep(300); L.x -= 60; correr(); const x = L.x; k.defesa._justDown = true; passo(2); reg('Shunshin (correr + Defesa)', L.x - x > 60, `andou ${Math.round(L.x - x)} px · ${L.estado}/${an()}`); soltar(); });

  tentar('agarrar', () => {
    const e = prep(20); e.mudar('dano'); e.atordoado = 80; k.direita.isDown = true; passo(6);
    const est = L.estado, a = an(), ee = e.estado; reg('agarrar', est === 'agarrar' && a === 'agarrar' && ee === 'agarrado', `${est}/${a} · inimigo ${ee}`);
    k.direita.isDown = false; passo(4); k.ataque._justDown = true; passo(3); reg('joelhada no agarrão', an() === 'agarrar_golpe', `${L.estado}/${an()}`);
    passo(30); k.pulo._justDown = true; passo(3); const a3 = an(); const x0 = e.x; passo(30); reg('arremessar', a3 === 'arremessar' && Math.abs(e.x - x0) > 20, `${a3} · inimigo andou ${Math.round(e.x - x0)} px`);
  });
  tentar('itens', () => {
    s.itens = s.itens || [];
    prep(200); let it = ItemChao.criar(s, { tipo: 'leve', id: 'pedra', x: L.x + 6, y: L.y }); s.itens.push(it); passo(2);
    k.ataque._justDown = true; passo(3); const a1 = an(); passo(20); k.ataque._justDown = true; passo(3); const a2 = an();
    reg('item leve: pegar e arremessar', a1 === 'pegar' && a2 === 'arremessar_item', `${a1} → ${a2}`);
    prep(200); it = ItemChao.criar(s, { tipo: 'pesado', id: 'caixote', x: L.x + 6, y: L.y }); s.itens.push(it); passo(2);
    k.ataque._justDown = true; passo(3); passo(20); const parado = an(); k.direita.isDown = true; passo(12); const andando = an(); soltar(); passo(4); k.ataque._justDown = true; passo(3); const a3 = an();
    reg('item pesado: carregar e arremessar', andando === 'carregar_item' && a3 === 'arremessar_pesado', `parado ${parado} · andando ${andando} → ${a3}`);
    const e = prep(40); it = ItemChao.criar(s, { tipo: 'arma', id: 'kunai', x: L.x + 6, y: L.y, usos: 2 }); s.itens.push(it); passo(2);
    k.ataque._justDown = true; passo(3); passo(20); k.ataque._justDown = true; passo(3); const a4 = an(); const n = contarAcertos(e, 25);
    reg('arma na mão: golpe de kunai', a4 === 'ataque_arma' && n >= 1, `${a4} · ${n} acerto(s)`);
    if (L.item) { L.item.destruir?.(); L.item = null; }
    const e2 = prep(46); it = ItemChao.criar(s, { tipo: 'arma', id: 'kunai', x: L.x + 6, y: L.y, usos: 3 }); s.itens.push(it); passo(2);
    k.ataque._justDown = true; passo(3); passo(20); tecla('pulo', 1); passo(6); k.ataque._justDown = true; passo(2); const a5 = an(); const n2 = contarAcertos(e2, 40);
    reg('arma no ar: corte de kunai no pulo', a5 === 'ataque_arma_ar' && n2 >= 1, `${a5} · ${n2} acerto(s)`);
    if (L.item) { L.item.destruir?.(); L.item = null; }
    const e3 = prep(120); it = ItemChao.criar(s, { tipo: 'leve', id: 'pedra', x: L.x + 6, y: L.y }); s.itens.push(it); passo(2);
    k.ataque._justDown = true; passo(3); passo(20); tecla('pulo', 1); passo(6); k.ataque._justDown = true; passo(2); const a6 = an(); let q = 0; while (!L.noChao && q < 90) { passo(1); q++; } passo(2);
    reg('item leve no ar: arremessar no pulo', a6 === 'arremessar_ar' && !L.item && ['pouso', 'parado'].includes(L.estado), `${a6} · item ${L.item ? 'ainda na mão' : 'saiu'} · ${L.estado}`);
  });
  tentar('tonto', () => { prep(200); golpear({ atordoamento: 40 }); passo(18); const a = an(), est = L.estado; passo(40); reg('atordoamento longo vira "tonto"', est === 'dano' && a === 'tonto' && L.estado === 'parado', `${est}/${a} → ${L.estado}`); });
  tentar('saída suave', () => {
    // fim de golpe -> "<anim>_sai" (volta à guarda) -> laço parado; com pouca vida: -> ferido_entra -> parado_ferido
    prep(260); L.chakra = L.chakraMax; k.jutsu._justDown = true; passo(2); k.jutsu.isDown = false;   // jutsu (o especial usa rendan_final, que já volta à guarda sem _sai)
    let q = 0; while (L.estado === 'golpe' && q < 90) { passo(1); q++; }
    const a1 = an(), est1 = L.estado; passo(30); const a2 = an();
    reg('saída suave: golpe → <anim>_sai → guarda', est1 === 'parado' && a1 === 'jutsu_sai' && a2 === 'parado', `${est1}/${a1} → ${a2}`);
    prep(260); k.jutsu._justDown = true; passo(2); k.jutsu.isDown = false;
    q = 0; while (L.estado === 'golpe' && q < 120) { passo(1); q++; }
    const b1 = an(); k.direita.isDown = true; passo(3); const b2 = an(), est2 = L.estado; soltar(); passo(20);
    reg('saída suave não prende: andar interrompe', b1 === 'jutsu_sai' && est2 === 'andar' && b2 === 'andar', `${b1} → ${est2}/${b2}`);
    prep(260); L.vida = Math.round(L.vidaMax * 0.2); passo(60); L.chakra = L.chakraMax; L.modos.recargas.clear(); k.jutsu._justDown = true; passo(2); k.jutsu.isDown = false;
    q = 0; while (L.estado === 'golpe' && q < 90) { passo(1); q++; }
    const c1 = an(); let viuEntrada = false; for (let i = 0; i < 60; i++) { passo(1); if (an() === 'ferido_entra') viuEntrada = true; }
    reg('saída suave com pouca vida: saída → entrada → pose de ferido', c1 === 'jutsu_sai' && viuEntrada && an() === 'parado_ferido', `${c1} → entrada ${viuEntrada} → ${an()}`);
  });
  tentar('arremesso NTSD', () => {   // vítima voa girando; arremesso para trás vira girando
    const e = prep(20); e.mudar('dano'); e.atordoado = 80; k.direita.isDown = true; passo(6); k.direita.isDown = false; passo(4);
    const olhar0 = L.olhar; k.esquerda.isDown = true; k.ataque._justDown = true; passo(3); const ped = L.animAtual, gp = L.golpe?.nome, virou = L.olhar === -olhar0; soltar();
    passo(60);
    reg('arremesso para trás: vira e usa arremessar_giro', gp === 'arremessar' && ped === 'arremessar_giro' && virou, `${gp}/${ped} · virou ${virou}`);
    // a vítima: o boneco de treino não tem sprite, então o teste arremessa o próprio ninja (lancar é o que o agarrador chama na vítima)
    prep(200); L.lancar(L.olhar, L); let viuGiro = false, q = 0, ar = null; while (q < 120) { passo(1); q++; if (L.lancado && L.z > 2) { ar = L.animAtual; if (ar === 'arremessado') viuGiro = true; } if (!L.lancado && q > 5) break; }
    passo(2); const noChao = L.animAtual, estChao = L.estado; passo(120);
    reg('vítima arremessada gira no ar e cai na tira de queda', viuGiro && noChao === 'caido' && estChao === 'caido', `no ar ${ar} · no chão ${estChao}/${noChao}`);
  });
  tentar('saídas novas', () => {
    prep(200); golpear({ atordoamento: 40 }); let q = 0, viu = false; while (q < 80) { passo(1); q++; if (an() === 'tonto_sai') viu = true; }
    reg('tonto → tonto_sai → guarda', viu && an() === 'parado', `viu ${viu} → ${an()}`);
    prep(200); L.mudar('defesa_quebrada'); q = 0; viu = false; while (q < 120) { passo(1); q++; if (an() === 'defesa_quebrada_sai') viu = true; }
    reg('defesa quebrada → defesa_quebrada_sai → guarda', viu && an() === 'parado', `viu ${viu} → ${an()}`);
  });
  tentar('desgaste', () => {
    prep(200); L.vida = Math.round(L.vidaMax * 0.5); passo(3); const k1 = L.corpo.anims.currentAnim?.key;
    L.vida = Math.round(L.vidaMax * 0.2); passo(3); const k2 = L.corpo.anims.currentAnim?.key;
    passo(40); const k3 = L.corpo.anims.currentAnim?.key;      // a entrada (guarda afundando) termina e emenda no laço de pouca vida
    const entrou = !s.anims.exists(`${id}:ferido_entra`) || k2 === `${id}:ferido_entra#d2`;
    reg('desgaste e idle de ferido', k1 === `${id}:parado#d1` && entrou && k3 === `${id}:parado_ferido#d2`, `${k1} · ${k2} · ${k3}`);
  });
  tentar('ko', () => { prep(200); L.vida = 5; golpear({ dano: 50 }); passo(70); reg('KO', L.estado === 'ko' && an() === 'ko', `${L.estado}/${an()}`); });

  // ----- últimas mecânicas NTSD: kunai correndo, pulo na parede, dreno de chakra, invocação do sapo -----
  tentar('recomeçar', () => { iniciar(); });   // o KO acima encerrou a luta
  tentar('kunai correndo', () => {
    const e = prep(120); const it = ItemChao.criar(s, { tipo: 'arma', id: 'kunai', x: L.x + 6, y: L.y, usos: 3 }); s.itens.push(it); passo(2);
    k.ataque._justDown = true; passo(3); passo(20);
    const usos0 = L.item?.usos; correr(); k.ataque._justDown = true; passo(2);
    const gp = L.golpe?.nome, pedida = L.animAtual, a = an(), dano = L.golpe?.dano; const n = contarAcertos(e, 40);
    reg('kunai correndo: golpe com a anim da arma', gp === 'corrida' && pedida === 'ataque_arma_corrida' && ['ataque_arma_corrida', 'corrida_ataque'].includes(a) && n >= 1 && dano > def.golpes.corrida.dano && L.item?.usos === usos0 - 1,
      `${gp}/${pedida} (desenho ${a}) · dano ${dano} (normal ${def.golpes.corrida.dano}) · usos ${usos0}→${L.item?.usos} · ${n} acerto(s)`);
    soltar(); if (L.item) { L.item.destruir?.(); L.item = null; }
  });
  tentar('pulo na parede', () => {
    prep(200); const [lo, hi] = L.limitesX();
    tecla('pulo', 1); passo(6); k.pulo._justDown = true; passo(1);
    reg('pulo no ar longe da parede: nada acontece', !L.puloParedeUsado && L.vz < 280, `usado ${L.puloParedeUsado} · vz ${Math.round(L.vz)}`);
    L.x = lo; L.olhar = -1; passo(0); k.pulo._justDown = true; const vAntes = L.vz; passo(1);
    const ok1 = L.puloParedeUsado && L.vz > vAntes + 60 && L.olhar === 1 && L.animAtual === 'pulo_parede' && L.estado === 'pulo';
    reg('pulo na parede: impulso, vira para longe, anim pulo_parede', ok1, `vz ${Math.round(vAntes)}→${Math.round(L.vz)} · olhar ${L.olhar} · ${L.animAtual} (desenho ${an()}) · ${L.estado}`);
    passo(8); const xs = L.x; L.x = lo; L.olhar = -1; const v2 = L.vz; k.pulo._justDown = true; passo(1);
    reg('pulo na parede só uma vez por pulo', L.vz <= v2 && L.olhar === -1, `vz ${Math.round(v2)}→${Math.round(L.vz)} · olhar ${L.olhar}`);
    let q = 0; while (L.estado === 'pulo' && q < 120) { passo(1); q++; } passo(14);
    tecla('pulo', 1); passo(6); const [lo2, hi2] = L.limitesX(); L.x = hi2; L.olhar = 1; const v3 = L.vz; k.pulo._justDown = true; passo(1);
    reg('pulo na parede de novo no pulo seguinte (parede direita)', L.puloParedeUsado && L.vz > v3 + 60 && L.olhar === -1, `vz ${Math.round(v3)}→${Math.round(L.vz)} · olhar ${L.olhar}`);
    q = 0; while (L.estado === 'pulo' && q < 120) { passo(1); q++; } passo(14);
  });
  tentar('dreno de chakra', () => {
    const e = prep(40); e.chakra = 80; L.chakra = 10; e.invencivel = 0;
    const r = e.receberGolpe(L, { dano: 5, drenaChakra: 30, caixa: { x: 0, largura: 10 } });
    reg('dreno: alvo perde N, atacante ganha metade', r === true && Math.round(e.chakra) === 50 && Math.round(L.chakra) === 25, `alvo 80→${Math.round(e.chakra)} · atacante 10→${Math.round(L.chakra)}`);
    prep(200); L.chakra = 40; let ev = 0; const aoChakra = () => { ev++; }; bus.on(EV.CHAKRA, aoChakra);
    golpear({ dano: 5, drenaChakra: 25 }); bus.off(EV.CHAKRA, aoChakra);
    reg('dreno no jogador: perde N e emite o evento de chakra', Math.round(L.chakra) === 15 && ev >= 1, `chakra 40→${Math.round(L.chakra)} · ${ev} evento(s)`);
    prep(200); L.chakra = 10; golpear({ dano: 5, drenaChakra: 25 }); reg('dreno não passa de quem tem', L.chakra >= 0 && L.chakra < 1, `chakra ${L.chakra.toFixed(2)}`);
  });
  // Sapo controlável: Ataque salta e esmaga, Pulo vira, Defesa desce; limites de saltos e de tempo.
  const invSapo = () => L.projeteis.find((p) => p.fase);
  const ateFase = (f, max = 300) => { let n = 0; while (invSapo()?.fase !== f && (invSapo() || L.estado === 'golpe') && n < max) { passo(1); n++; } return n; };
  const chamarSapo = () => { tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2); };
  tentar('invocação do sapo', () => {
    const e = prep(200); const cam = s.cameras.main.scrollX; L.x = cam + 60; L.y = e.y; e.x = L.x + 210; e.olhar = -1; passo(2);
    const ch0 = L.chakra; chamarSapo();
    const gp = L.golpe?.nome, a = an(), gasto = ch0 - L.chakra;
    reg('Kuchiyose: Sapo (D→Cima→Pulo): toca invocar e gasta chakra', gp === 'sequencia_cima_pulo' && a === 'invocar' && L.z === 0 && gasto >= 69, `${gp}/${a} · chakra −${Math.round(gasto)}`);
    const fases = new Set(); let q = 0;
    while (invSapo()?.fase !== 'livre' && q < 300) { passo(1); q++; const i = invSapo(); if (i) fases.add(i.fase); }
    const v = invSapo(), xLivre = L.x, vida0 = L.vida; passo(60);
    reg('sapo: dono montado e escondido, parado esperando comando', !!v && v.fase === 'livre' && L.estado === 'montado' && L.corpo.visible === false && Math.abs(L.x - xLivre) < 0.5 && v.saltos === 0 && !!v.corpo,
      `fases ${[...fases].join('>')} · ${v?.fase} · escondido ${!L.corpo.visible} · saltos ${v?.saltos}`);
    const o0 = v.olhar; k.pulo._justDown = true; passo(1); const o1 = v.olhar; k.pulo._justDown = true; passo(1);
    reg('sapo: Pulo vira o sapo (sem pular)', o1 === -o0 && v.olhar === o0 && v.fase === 'livre' && L.z === 0 && L.estado === 'montado', `olhar ${o0}→${o1}→${v.olhar}`);
    let caiu = false, hits = 0, imune = true, ev = e.vida; k.ataque._justDown = true; passo(1); const fSalto = new Set(); q = 0;
    while (v.fase !== 'livre' && v.vivo && q < 300) {
      passo(1); q++; fSalto.add(v.fase);
      if (q % 15 === 0 && L.receberGolpe(falso(1), { dano: 30, caixa: { x: 0, largura: 10 } })) imune = false;
      if (e.estado === 'caido') caiu = true; if (e.vida < ev) { hits++; ev = e.vida; }
    }
    reg('sapo: Ataque salta, esmaga em área e o dono segue invencível', fSalto.has('pulo') && fSalto.has('pousou') && caiu && hits === 1 && imune && L.vida === vida0 && v.saltos === 1 && v.fase === 'livre' && Math.abs(L.x - (cam + 270)) < 6,
      `fases ${[...fSalto].join('>')} · derrubado ${caiu} · ${hits} acerto(s) · imune ${imune} · saltos ${v.saltos} · x ${Math.round(L.x)} (esperado ${Math.round(cam + 270)}) · vida do alvo −${99999 - e.vida}`);
    k.pulo._justDown = true; passo(1); const xA = L.x; k.ataque._justDown = true; passo(1); ateFase('livre');
    reg('sapo: virado, salta de novo para o outro lado (repete)', v.saltos === 2 && L.x < xA - 100, `saltos ${v.saltos} · x ${Math.round(xA)}→${Math.round(L.x)}`);
    k.defesa._justDown = true; passo(1);
    reg('sapo: Defesa desce, some e o dono volta visível em pouso', L.estado === 'pouso' && L.corpo.visible && L.sombra.visible && L.z === 0 && !v.vivo, `${L.estado} · visível ${L.corpo.visible} · sapo vivo ${v.vivo}`);
    passo(14); reg('sapo: pouso → parado', L.estado === 'parado', L.estado);
  });
  tentar('sapo: limites de saltos e de tempo', () => {
    prep(200); L.x = s.cameras.main.scrollX + 60; passo(2); chamarSapo(); ateFase('livre');
    const v = invSapo(); let q = 0;
    while (L.estado === 'montado' && q < 1500) {
      if (v.fase === 'livre') { if (v.saltos % 2 === 1) { k.pulo._justDown = true; passo(1); } k.ataque._justDown = true; }
      passo(1); q++;
    }
    reg('sapo: some sozinho depois de 4 saltos', v.saltos === 4 && L.estado === 'pouso' && L.corpo.visible && !v.vivo, `saltos ${v.saltos} · ${L.estado} · visível ${L.corpo.visible} · ${q} quadros`);
    passo(14); prep(200); L.x = s.cameras.main.scrollX + 60; passo(2); chamarSapo(); ateFase('livre');
    const w = invSapo(), t0 = w.t; q = 0; while (L.estado === 'montado' && q < 900) { passo(1); q++; }
    reg('sapo: some sozinho depois do tempo máximo (480 quadros)', w.saltos === 0 && Math.abs(w.t - t0 - 480) < 4 && L.estado === 'pouso' && L.corpo.visible, `${Math.round(w.t - t0)} quadros montado · saltos ${w.saltos} · ${L.estado}`);
    passo(14);
  });
  tentar('sapo: dono sem controle salta sozinho uma vez', () => {
    const e = prep(200); const cam = s.cameras.main.scrollX; L.x = cam + 60; L.y = e.y; passo(2);
    L.equipe = 'inimigo'; L.usarGolpe('sequencia_cima_pulo'); let q = 0; let est = L.estado;
    while (q < 300 && (L.estado === 'golpe' || L.estado === 'montado' || q < 5)) { passo(1); q++; }
    const v = null; L.equipe = 'jogador'; reg('sapo: automático e único para dono sem controle', L.estado !== 'montado' && L.corpo.visible && !L.projeteis.some((p) => p.vivo), `${L.estado} · visível ${L.corpo.visible} · ${q} quadros`);
    passo(14);
  });

  // Clone das Sombras: sem reforço (design 4.1, D6.5): Pulo de novo NÃO invoca mais clones nem custa vida; máx. 2 clones lutando
  tentar('clones: sem reforço', () => {
    const e = prep(110); const vida0 = L.vida; const vistos = new Set();
    tecla('jutsu', 1); passo(10); k.pulo._justDown = true; passo(3); k.pulo._justDown = true; passo(3);
    for (let i = 0; i < 120; i++) { passo(1); L.projeteis.forEach((p) => { if (p.acertou) vistos.add(p); }); }
    reg('sem reforço: Pulo de novo não invoca mais clones (só os 2 do golpe)', vistos.size === 2 && L.projeteis.filter((p) => p.lutar && p.vivo).length <= 2, `${vistos.size} clones no total`);
    reg('sem reforço: a vida não é gasta', L.vida === vida0, `vida ${vida0}→${L.vida}`);
    passo(80); prep(200); tecla('pulo', 1); passo(6); reg('Pulo comum continua pulando (sem golpe de clones)', L.estado === 'pulo' && L.z > 0, `${L.estado} z=${Math.round(L.z)}`); passo(60);
  });
  tentar('rasengan: clone ajudante', () => {
    const e = prep(75); tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2);
    const aj = () => L.projeteis.find((p) => p.ajudante), a0 = aj(), x0 = L.x;
    const existe = !!a0?.sprite && Math.abs(a0.sprite.x - (L.x + (L.golpe?.ajudante?.x ?? 26))) < 3 && a0.sprite.flipX === true;
    passo(6); const durante = !!aj()?.sprite;
    const ate = (L.golpe?.ajudante?.ate ?? 14) + 2; let q = 0; while (L.quadros < ate && q < 40) { passo(1); q++; }
    const sumiu = !aj() || !aj().sprite, parou = Math.abs(L.x - x0) < 1;
    reg('ajudante do Rasengan: aparece à frente, virado para o dono, e some antes do avanço', existe && durante && sumiu && parou && L.golpe?.nome === 'sequencia_baixo_pulo', `existe ${existe} · durante ${durante} · sumiu ${sumiu} (quadro ${Math.round(L.quadros)}) · x ${Math.round(x0)}→${Math.round(L.x)} · anim do ajudante ${a0?.sprite?.anims?.currentAnim?.key}`);
    passo(40);
    prep(75); tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(5); const antes = !!aj()?.sprite; golpear({ dano: 20 }); passo(3);
    reg('ajudante some se o golpe for interrompido', antes && !aj()?.sprite, `antes ${antes} · depois ${!!aj()?.sprite}`);
  });
  tentar('Rendan correndo', () => {
    prep(120); correr(); const est = L.estado; k.ataque._justDown = true; k.pulo._justDown = true; passo(3);
    reg('Combo Uzumaki correndo (Ataque + Pulo juntos)', est === 'correr' && L.golpe?.nome === 'especial' && L.z === 0, `${est} → ${L.estado}/${L.golpe?.nome} · z=${L.z}`); soltar(); passo(60);
    prep(120); correr(); k.pulo._justDown = true; passo(1); k.ataque._justDown = true; passo(3);
    reg('Combo Uzumaki correndo (Pulo e logo Ataque)', L.golpe?.nome === 'especial' && L.z === 0 && !L.longo, `${L.estado}/${L.golpe?.nome} · z=${L.z}`); soltar(); passo(60);
    prep(120); correr(); k.ataque._justDown = true; passo(1); k.pulo._justDown = true; passo(3);
    reg('Combo Uzumaki correndo (Ataque e logo Pulo)', L.golpe?.nome === 'especial' && L.z === 0, `${L.estado}/${L.golpe?.nome} · z=${L.z}`); soltar(); passo(60);
  });
  // ----- ataque do pulo longo (aereo_longo) e Rasengan correndo -----
  tentar('pulo longo + Ataque', () => {
    const e = prep(140); correr(); k.pulo._justDown = true; passo(6); const longo = L.longo; k.ataque._justDown = true; passo(2);
    const gp = L.golpe?.nome, pedida = L.animAtual, a = an(); let caiu = false, hits = 0, v = e.vida, q = 0, pouso = null;
    while (q < 90) { passo(1); q++; if (e.estado === 'caido') caiu = true; if (e.vida < v) { hits++; v = e.vida; } if (L.estado === 'pouso') { pouso = L.pousoDur; break; } }
    reg('pulo longo + Ataque = Voadora dupla (aereo_longo)', longo && gp === 'aereo_longo' && pedida === 'pulo_longo_ataque' && ['pulo_longo_ataque', 'aereo'].includes(a) && hits === 1 && caiu && pouso === 6,
      `longo ${longo} · ${gp}/${pedida} (desenho ${a}) · ${hits} acerto(s) · derrubou ${caiu} · pouso longo ${pouso} · alvo −${99999 - e.vida}`);
    soltar(); passo(20);
    prep(200); tecla('pulo', 1); passo(6); k.direita.isDown = true; k.ataque._justDown = true; passo(2);
    reg('pulo normal + direção + Ataque continua sendo a voadora comum', L.golpe?.nome === 'aereo', `${L.golpe?.nome}`); soltar(); passo(60);
    const e2 = prep(140); const it = ItemChao.criar(s, { tipo: 'arma', id: 'kunai', x: L.x + 6, y: L.y, usos: 3 }); s.itens.push(it); passo(2);
    k.ataque._justDown = true; passo(3); passo(20); correr(); k.pulo._justDown = true; passo(6); k.ataque._justDown = true; passo(2);
    reg('pulo longo com arma: continua o corte no ar', L.golpe?.nome === 'aereo' && L.animAtual === 'ataque_arma_ar', `${L.golpe?.nome}/${L.animAtual}`);
    soltar(); passo(60); if (L.item) { L.item.destruir?.(); L.item = null; }
  });
  // ----- movimentos do NTSD: soco no ar, giro no ar, bote, giro baixo, defesa no ar, sapo -----
  const desenhoOu = (nova, sub) => (s.anims.exists(`${id}:${nova}`) ? [nova] : [nova, sub]);   // aceita a tira nova ou o substituto
  tentar('soco no ar', () => {
    const e = prep(40); tecla('pulo', 1); passo(6); k.cima.isDown = true; k.ataque._justDown = true; passo(2); k.cima.isDown = false;   // Cima + Ataque no pulo normal
    const gp = L.golpe?.nome, pedida = L.animAtual, a = an(), longo = L.longo; let caiu = false, hits = 0, v = e.vida, q = 0;
    while (q < 60) { passo(1); q++; if (e.estado === 'caido') caiu = true; if (e.vida < v) { hits++; v = e.vida; } if (L.estado === 'pouso') break; }
    reg('soco no ar: Cima + Ataque no pulo normal', !longo && gp === 'aereo_soco' && pedida === 'aereo_soco' && ['aereo_soco', 'aereo'].includes(a) && hits >= 1 && !caiu && L.golpe?.derruba !== true,
      `${gp}/${pedida} (desenho ${a}) · ${hits} acerto(s) · derrubou ${caiu}`);
    soltar(); passo(60);
    prep(200); tecla('pulo', 1); passo(6); k.ataque._justDown = true; passo(2);
    reg('soco no ar: sem Cima o Ataque no pulo continua sendo a voadora', L.golpe?.nome === 'aereo', `${L.golpe?.nome}`); soltar(); passo(60);
  });
  tentar('giro no ar', () => {
    const e = prep(40); tecla('pulo', 1); passo(6); k.cima.isDown = true; k.ataque._justDown = true; passo(2); k.cima.isDown = false; const g1 = L.golpe?.nome;
    k.ataque._justDown = true; passo(1); const cedo = L.golpe?.nome;               // ainda antes da parte ativa: não gira
    let w = 0; while (L.quadros < 8 && w < 40) { passo(1); w++; }                  // já na parte ativa (inicio 6); espera passar a pausa de impacto
    const q0 = L.quadros; k.ataque._justDown = true; passo(1);
    const gp = L.golpe?.nome, pedida = L.animAtual, a = an(), usado = L.giroArUsado; passo(3); const q1 = L.quadros;
    k.ataque._justDown = true; passo(1); const denovo = L.golpe?.nome, q2 = L.quadros;     // 2º apertão no mesmo pulo: não reinicia
    let caiu = false, q = 0; while (q < 80) { passo(1); q++; if (e.estado === 'caido') caiu = true; if (L.estado === 'pouso') break; }
    reg('giro no ar: Ataque de novo depois da parte ativa (soco no ar → giro)', g1 === 'aereo_soco' && cedo === 'aereo_soco' && gp === 'giro_ar' && pedida === 'giro_ar' && ['giro_ar', 'aereo'].includes(a) && usado && q0 >= 6,
      `${g1} → cedo ${cedo} → ${gp}/${pedida} (desenho ${a}) · quadro do soco ${Math.round(q0)}`);
    reg('giro no ar: derruba e só vale 1 vez por pulo', caiu && denovo === 'giro_ar' && q1 >= 2 && q2 >= q1 && usado, `derrubou ${caiu} · 2º apertão: ${denovo} (quadro ${Math.round(q1)}→${Math.round(q2)})`);
    soltar(); passo(60);
    const e2 = prep(280); e2.x = L.x + 700; correr(); k.pulo._justDown = true; passo(6); k.ataque._justDown = true; passo(2); const g2 = L.golpe?.nome;
    w = 0; while (L.quadros < 12 && w < 40) { passo(1); w++; }                     // voadora dupla: inicio 10
    k.ataque._justDown = true; passo(1); const gp2 = L.golpe?.nome, x0 = L.x, longo = L.longo; passo(5);
    reg('giro no ar depois da voadora dupla mantém o embalo', g2 === 'aereo_longo' && gp2 === 'giro_ar' && longo && L.x > x0 + 4, `${g2} → ${gp2} · andou ${Math.round(L.x - x0)} px no giro`);
    soltar(); passo(60);
    // giro a partir da voadora comum (com direção) também vale
    prep(200); tecla('pulo', 1); passo(6); k.direita.isDown = true; k.ataque._justDown = true; passo(9); k.ataque._justDown = true; passo(1);
    reg('giro no ar também depois da voadora comum', L.golpe?.nome === 'giro_ar', `${L.golpe?.nome}`); soltar(); passo(60);
  });
  // Combo no chão: ataque1 → ataque2 → (Frente: bote | Baixo: giro baixo | nada: ataque3). A direção é lida no Ataque que entra na fila.
  const comboDir = (tecla2) => {
    const e = prep(30); const seq = []; let ult = '', hits = 0, v = e.vida, caiu = false, xIni = null, xFim = null;
    for (let i = 0; i < 100; i++) {
      if (i % 4 === 0) k.ataque._justDown = true; if (i === 1 && tecla2) k[tecla2].isDown = true;
      passo(1); const nome = L.golpe?.nome; if (L.estado === 'golpe' && nome !== ult) { seq.push(nome); ult = nome; if (nome === 'bote' || nome === 'giro_baixo') xIni = L.x; }
      if (xIni !== null && xFim === null && L.estado !== 'golpe') xFim = L.x;
      if (e.vida !== v) { hits++; v = e.vida; } if (e.estado === 'caido') caiu = true;
      if (L.estado === 'parado' && seq.length >= 3) break;
    }
    const desenho = an(); soltar(); passo(40);
    return { seq: seq.join('>'), hits, caiu, avanco: xIni !== null && xFim !== null ? xFim - xIni : null };
  };
  tentar('bote', () => {
    const r = comboDir('cima');
    reg('bote: soco, soco, Cima + Ataque (em vez do ataque3)', r.seq === 'ataque1>ataque2>bote' && r.hits === 3 && r.caiu && r.avanco !== null && r.avanco >= 20,
      `${r.seq} · ${r.hits} acertos · derrubou ${r.caiu} · avançou ${r.avanco === null ? '?' : Math.round(r.avanco)} px`);
    const r2 = comboDir('direita');
    reg('chute forte: soco, soco, Frente + Ataque = chute_forte (golpe próprio do Lado), derruba', r2.seq === 'ataque1>ataque2>chute_forte' && r2.hits === 3 && r2.caiu, `${r2.seq} · ${r2.hits} acertos · derrubou ${r2.caiu}`);
    { prep(30); const ol0 = L.olhar; let q = 0, olhou = null; while (q < 80 && L.golpe?.nome !== 'chute_forte') { if (q % 4 === 0) k.ataque._justDown = true; if (q === 1) k.esquerda.isDown = true; passo(1); q++; } olhou = L.olhar; const ped = L.animAtual; soltar(); passo(40);
      reg('chute forte: Trás + Ataque no 3º golpe vira o lutador e dá o chute_forte (anim chute_forte, ou ataque3)', ol0 === 1 && olhou === -1 && ped === 'chute_forte', `olhar ${ol0}→${olhou} · ${ped}`); }
    { const ia = new Set(); prep(30); for (let i = 0; i < 80; i++) { if (i % 4 === 0) k.ataque._justDown = true; passo(1); if (L.golpe) ia.add(L.golpe.nome); } soltar(); passo(40);
      reg('combo sem direção continua ataque1 > ataque2 > ataque3', ia.has('ataque3') && !ia.has('chute_forte'), [...ia].join('>')); }
    const e = prep(30); k.cima.isDown = true; k.ataque._justDown = true; passo(2); const g1 = L.golpe?.nome; soltar(); passo(40);
    reg('bote: Cima + Ataque no 1º soco continua sendo o ataque1', g1 === 'ataque1', g1);
    // a animação pedida (tira nova ou substituto corrida_ataque)
    prep(30); k.ataque._justDown = true; passo(1); k.cima.isDown = true; let q = 0, ped = null, des = null; while (q < 60 && L.golpe?.nome !== 'bote') { if (q % 4 === 0) k.ataque._justDown = true; passo(1); q++; }
    ped = L.animAtual; passo(2); des = an(); soltar(); passo(40);
    reg('bote: anim bote (ou corrida_ataque)', ped === 'bote' && desenhoOu('bote', 'corrida_ataque').includes(des), `${ped} (desenho ${des})`);
  });
  tentar('giro baixo', () => {
    const r = comboDir('baixo');
    reg('giro baixo: soco, soco, Baixo + Ataque (em vez do ataque3)', r.seq === 'ataque1>ataque2>giro_baixo' && r.hits === 3 && r.caiu && r.avanco !== null && r.avanco >= 12,
      `${r.seq} · ${r.hits} acertos · derrubou ${r.caiu} · avançou ${r.avanco === null ? '?' : Math.round(r.avanco)} px`);
    prep(30); k.ataque._justDown = true; passo(1); k.baixo.isDown = true; let q = 0; while (q < 60 && L.golpe?.nome !== 'giro_baixo') { if (q % 4 === 0) k.ataque._justDown = true; passo(1); q++; }
    const ped = L.animAtual; passo(2); const des = an(); soltar(); passo(40);
    reg('giro baixo: anim giro_baixo (ou ataque3)', ped === 'giro_baixo' && desenhoOu('giro_baixo', 'ataque3').includes(des), `${ped} (desenho ${des})`);
  });
  tentar('sapo: animação do dono no salto', () => {
    const e = prep(200); const cam = s.cameras.main.scrollX; L.x = cam + 60; L.y = e.y; e.x = L.x + 210; e.olhar = -1; passo(2);
    chamarSapo(); ateFase('livre'); const v = invSapo(); const m = () => v.montado?.anims?.currentAnim?.key?.split(':')[1]?.split('#')[0];
    const base = s.anims.exists(`${id}:montado`) ? 'montado' : 'parado', salto = s.anims.exists(`${id}:montado_salto`) ? 'montado_salto' : base;
    const parado = m(); k.ataque._justDown = true; passo(1); const vistos = {}; let q = 0;
    while (v.fase !== 'livre' && v.vivo && q < 300) { passo(1); q++; (vistos[v.fase] = vistos[v.fase] || new Set()).add(m()); }
    const dentro = ['preparo', 'pulo'].every((f) => vistos[f] && [...vistos[f]].every((n) => n === salto));
    reg('sapo: dono toca montado_salto (ou montado) no preparo e no salto, montado parado', parado === base && dentro && m() === base,
      `parado ${parado} · preparo ${[...(vistos.preparo || [])]} · pulo ${[...(vistos.pulo || [])]} · depois ${m()} (tira nova ${salto === 'montado_salto'})`);
    k.defesa._justDown = true; passo(20);
  });
  const congelar = (f) => s.inimigos.forEach((o) => { o.congelado = f ? 9999 : 0; });
  const rasengan = () => { tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(2); };
  const ateCorrida = () => { let n = 0; while (!L.corridaAtiva && n < 60) { passo(1); n++; } return n; };
  const esfera = () => !!((L.esfera && L.esfera.visible) || (L.esferaFx && L.esferaFx.visible));
  const isolar = (dist) => { const e = alvos()[0], cam = s.cameras.main.scrollX; const ch = s.fase?.chao || { yMin: e.y - 40, yMax: e.y + 40 }; e.y = Math.min(Math.max(e.y, ch.yMin + 30), ch.yMax - 30);   // longe da borda do chão (o teste de profundidade desce)
    L.x = cam + 50; L.y = e.y; e.x = cam + 50 + dist; s.inimigos.forEach((o) => { if (o !== e) o.x = cam + 900; }); congelar(true); passo(2); return e; };
  tentar('Rasengan correndo: corrida, profundidade, tempo', () => {
    prep(200); isolar(500); rasengan(); const nCarga = ateCorrida(); const x0 = L.x, y0 = L.y; passo(8);
    const fase = !!L.corridaAtiva && L.animAtual === 'rasengan_correr' && ['rasengan_correr', 'correr'].includes(an()) && esfera() && L.estado === 'golpe' && L.x > x0 + 15;
    k.esquerda.isDown = true; k.baixo.isDown = true; passo(10); soltar();
    const prof = L.y > y0 + 2 && L.olhar === 1 && L.x > x0 + 40;
    reg('Rasengan: depois da carga corre com a esfera (anim rasengan_correr)', fase && nCarga >= 14 && nCarga <= 20, `carga ${nCarga} quadros · ${L.animAtual} (desenho ${an()}) · esfera ${esfera()} · andou ${Math.round(L.x - x0)} px`);
    reg('Rasengan correndo: ajusta a profundidade mas não vira', prof, `y ${Math.round(y0)}→${Math.round(L.y)} · olhar ${L.olhar}`);
    let q = 0, ultimoQ = 0; while (L.corridaAtiva && q < 200) { ultimoQ = L.corridaAtiva.q; passo(1); q++; }
    reg('Rasengan correndo: estoca ao acabar o tempo (75 quadros)', ultimoQ >= 73 && ultimoQ <= 78 && !L.corridaAtiva && L.estado === 'golpe' && L.animAtual === 'rasengan', `corrida de ${Math.round(ultimoQ)} quadros · ${L.estado}/${L.animAtual}`);
    soltar(); passo(40); congelar(false);
  });
  tentar('Rasengan correndo: estoca ao encostar', () => {
    prep(200); const e = isolar(200); rasengan(); ateCorrida(); let q = 0, dist = null, ultimoQ = 0, hits = 0, v = e.vida;
    while (q < 140) { if (L.corridaAtiva) { ultimoQ = L.corridaAtiva.q; dist = (e.x - L.x) * L.olhar; } passo(1); q++; if (e.vida < v) { hits++; v = e.vida; } if (!L.corridaAtiva && L.estado !== 'golpe') break; }
    reg('Rasengan correndo: estoca quando o inimigo entra no alcance e acerta', ultimoQ < 70 && dist !== null && dist <= 66 && dist >= -10 && hits === 3, `estocou a ${Math.round(dist)} px (corrida de ${Math.round(ultimoQ)} quadros) · ${hits} acerto(s)`);
    soltar(); passo(40); congelar(false);
  });
  tentar('Rasengan correndo: apertar de novo', () => {
    for (const botao of ['ataque', 'pulo']) {
      prep(200); isolar(500); rasengan(); ateCorrida(); passo(10); const q0 = L.corridaAtiva?.q; k[botao]._justDown = true; passo(2);
      reg(`Rasengan correndo: ${botao === 'ataque' ? 'Ataque' : 'Pulo'} de novo estoca na hora`, !!q0 && !L.corridaAtiva && L.estado === 'golpe' && L.z === 0 && L.animAtual === 'rasengan', `corrida de ${Math.round(q0)} quadros · ${L.estado}/${L.animAtual} · z=${L.z}`);
      soltar(); passo(40); congelar(false);
    }
  });
  tentar('Rasengan correndo: limite da arena e golpe recebido', () => {
    prep(200); isolar(500); rasengan(); ateCorrida(); passo(4); const [lo, hi] = L.limitesX(); L.x = hi - 30; let q = 0; while (L.corridaAtiva && q < 60) { passo(1); q++; }
    reg('Rasengan correndo: estoca no limite da arena', q < 25 && L.estado === 'golpe' && !L.corridaAtiva, `${q} quadros depois de chegar perto do limite`);
    soltar(); passo(40); congelar(false);
    prep(200); isolar(500); rasengan(); ateCorrida(); passo(8); const antes = esfera(); golpear({ dano: 20 }); passo(3);
    reg('Rasengan correndo: levar golpe cancela (esfera some)', antes && L.estado === 'dano' && !L.corridaAtiva && !esfera(), `esfera antes ${antes} · agora ${esfera()} · ${L.estado}`);
    passo(30); soltar(); congelar(false);
  });

  tentar('invocação interrompida pelo fim da fase', () => {
    iniciar(); const e = prep(200); L.chakra = L.chakraMax; tecla('defesa'); tecla('cima'); k.pulo._justDown = true; passo(2);
    let q = 0; while (L.estado !== 'montado' && q < 80) { passo(1); q++; } passo(40);
    const antes = L.estado; s.encerrar(true); passo(6);
    reg('invocação: fase:fim devolve o dono e destrói o sapo', antes === 'montado' && L.corpo.visible && L.estado === 'vitoria' && !L.projeteis.some((p) => p.vivo), `antes ${antes} · agora ${L.estado} · visível ${L.corpo.visible}`);
  });

  // ----- pedidos do usuário em 2026-12-03: clones ficam 8 s lutando (design 4.1); Rasengan com carga segurada e barra -----
  tentar('clones ficam 8 s', () => {
    iniciar(); const e = prep(110); const v0 = e.vida; tecla('jutsu', 1);
    const vivos = () => L.projeteis.filter((p) => p.lutar && p.vivo).length;
    passo(60); const cedo = vivos(); passo(390); const aos9s = vivos(); const bateram = e.vida < v0; passo(100); const depois = vivos();
    reg('Clone das Sombras: os clones continuam no campo aos ~7,5 s e somem depois de 8 s', cedo === 2 && aos9s === 2 && depois === 0, `aos 1 s ${cedo} · aos ~7,5 s ${aos9s} · aos ~9,2 s ${depois}`);
    reg('Clone das Sombras: os clones lutam (o alvo leva dano depois da investida)', bateram, `vida do alvo ${v0}→${e.vida}`);
  });
  tentar('rasengan com carga', () => {
    iniciar(); const e = prep(220); tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; k.pulo.isDown = true; passo(50);
    const segurando = L.cargaAtiva && Math.round(L.quadros) === (L.golpe?.carga?.de ?? 12), barra = !!L.barraCarga?.visible, n1 = L.cargaNivel;
    passo(70); const n2 = L.cargaNivel; k.pulo.isDown = false; passo(2);
    const soltou = !L.cargaAtiva && L.cargaFeita, dano = L.golpe?.dano;
    reg('Rasengan: segurar o Pulo carrega (golpe parado, barra visível, nível subindo)', segurando && barra && n1 > 0.2 && n2 >= 1, `segurando ${segurando} · barra ${barra} · nível ${n1?.toFixed(2)}→${n2?.toFixed(2)}`);
    reg('Rasengan: soltar o Pulo continua o golpe com dano maior', soltou && dano > 30 && !L.barraCarga?.visible, `soltou ${soltou} · dano ${dano}`);
    passo(120);
    prep(220); tecla('defesa'); tecla('baixo'); k.pulo._justDown = true; passo(30);
    reg('Rasengan sem segurar: não carrega, dano normal', !L.cargaAtiva && L.golpe?.dano === 30 && L.quadros > 14, `carga ${L.cargaAtiva} · dano ${L.golpe?.dano} · quadro ${Math.round(L.quadros)}`); passo(120);
  });
  // ================= rodada B: KO de bruços =================
  tentar('ko de bruços', () => { iniciar(); prep(200); L.vida = 5; golpear({ dano: 50 }, -1); passo(70); reg('KO de bruços', L.estado === 'ko' && an() === 'ko_frente', `${L.estado}/${an()}`); });
  // ================= rodada C: vitória =================
  tentar('vitória', () => { iniciar(); prep(200); s.encerrar(true); passo(10); reg('pose de vitória', L.estado === 'vitoria' && an() === 'vitoria' && L.corpo.anims.isPlaying, `${L.estado}/${an()}`);
    L.z = 0; iniciar(); prep(200); tecla('pulo', 1); passo(8); const zAr = L.z; s.encerrar(true); passo(4); reg('vitória no meio do pulo desce ao chão', zAr > 0 && L.z === 0 && an() === 'vitoria', `z ${Math.round(zAr)}→${L.z} · ${an()}`); });

  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((r) => !r.ok);
  return JSON.stringify({ total: tudo.length, passaram: tudo.length - falhas.length, falhas, erros, tudo });
  } finally { restaurarSave(); }
};
'testarNinja() pronto';
