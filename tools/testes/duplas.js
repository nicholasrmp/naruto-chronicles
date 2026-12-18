// Teste do Lote 8 (duplas e vida compartilhada) — docs/SPEC_comandos_formas.md D6.8/D6.9/D8 e §4 Lote 8 (T8.1 a T8.6).
// Uso: await fetch('/tools/testes/duplas.js').then(r=>r.text()).then(eval); await testarDuplas('naruto')
// Devolve { total, passaram, falhas, tudo, erros }. Avança com game.step. Os membros da dupla são irmao_demonio e irmao_demonio_meizu
// criados aqui; o parceiro do jogador usa um `dupla` injetado SÓ trocando Dados.personagem durante o teste (o cache de Dados nunca é escrito).
window.testarDuplas = async function (id = 'naruto', fase = 'campo_treinamento') {
  const NCT = window.NCT || (0, eval)(await fetch('/tools/testes/_comum.js').then((r) => r.text()));
  await NCT.esperarCarga(id, 'duplas');
  const restaurarSave = NCT.guardarSave();   // o teste mexe em liberados/Ryō/partidas: o save do usuário volta ao fim, até com erro
  try {
  const g = NC.game; let t = performance.now();
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; g.step(t, 16.7); } };
  const tudo = [], erros = [];
  const aoErro = (e) => erros.push(String(e.message || e.reason || e));
  window.addEventListener('error', aoErro); window.addEventListener('unhandledrejection', aoErro);
  const { bus, EV } = await import('/src/core/EventBus.js');
  const { Dados } = await import('/src/core/Dados.js');
  const { Lutador } = await import('/src/combat/Lutador.js');
  const { GrupoVida, duplaInimigaGrupo } = await import('/src/combat/Dupla.js');
  const { novoEvento } = await import('/src/combat/Acertos.js');
  const reg = (teste, ok, obtido) => tudo.push({ teste, ok: !!ok, obtido });
  const tentar = async (nome, fn) => { try { await fn(); } catch (e) { reg(nome, false, 'EXCEÇÃO: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } };
  const iniciar = async (personagens) => {
    g.scene.getScenes(true).forEach((c) => g.scene.stop(c.sys.settings.key));
    g.scene.start('Stage', { faseId: fase, personagens });
    for (let m = 0; m < 200; m++) { const s0 = g.scene.getScene('Stage'); if (s0.jogadores?.[0] && s0.controles?.[0]) break; passo(1); await new Promise((r) => setTimeout(r, 50)); }
    passo(5); return g.scene.getScene('Stage');
  };
  let s = await iniciar([id]);
  const cam = () => s.cameras.main.scrollX;
  const vidas = [], kos = [], chefes = [];
  const aoV = (d) => vidas.push(d), aoK = (d) => kos.push(d), aoC = (d) => chefes.push(d);
  bus.on(EV.VIDA, aoV); bus.on(EV.KO, aoK); bus.on(EV.CHEFE, aoC);
  const limpa = () => { vidas.length = 0; kos.length = 0; chefes.length = 0; };
  const mk = (idDef, grupoVida, x, y) => new Lutador(s, Dados.personagem(s, idDef), { x, y, equipe: 'inimigo', chefe: true, olhar: -1, grupoVida });
  const par = () => { const def1 = Dados.personagem(s, 'irmao_demonio'), def2 = Dados.personagem(s, 'irmao_demonio_meizu');
    const gv = duplaInimigaGrupo('gozu_meizu', 'Gōzu e Meizu', [def1, def2], 1, { chefe: true });
    const cx = cam() + 360, cy = (s.chao.yMin + s.chao.yMax) / 2;
    const A = mk('irmao_demonio', gv, cx, cy), B = mk('irmao_demonio_meizu', gv, cx + 14, cy + 2);
    s.inimigos.push(A, B);   // sem IA: ficam parados, mas atualizam
    A.invencivel = B.invencivel = 0; passo(2); return { gv, A, B, def1, def2 }; };
  const atacante = { x: 0, y: 0, olhar: 1, equipe: 'jogador', def: { atributos: { ataque: 100 } }, ganharChakra() {}, ganharMp() {} };
  const atacInim = { x: 0, y: 0, olhar: 1, equipe: 'inimigo', def: { atributos: { ataque: 100 } }, ganharChakra() {}, ganharMp() {} };
  const golpe = (ev, extra = {}) => ({ dano: 40, empurrao: 0, evento: ev, ...extra });
  const dupla = [];   // para limpar no fim
  const faxina = () => { dupla.forEach((e) => e.destruir()); dupla.length = 0; s.inimigos = s.inimigos.filter((e) => !e.removido); };

  await tentar('T8.1', () => {
    const { gv, A, B, def1, def2 } = par(); dupla.push(A, B);
    reg('T8.1 vida do grupo = soma dos membros', gv.vidaMax === Math.round(def1.atributos.vida) + Math.round(def2.atributos.vida) && A.vida === B.vida && A.vidaMax === gv.vidaMax, `${gv.vida}/${gv.vidaMax}`);
    limpa(); const v0 = gv.vida, ev = novoEvento();
    const rA = A.receberGolpe(atacante, golpe(ev)); const rB = B.receberGolpe(atacante, golpe(ev));
    const perdeu = v0 - gv.vida;
    reg('T8.1 área que pega os dois membros desconta UMA vez', perdeu > 0 && perdeu <= 40 && rA !== false && rB === false, `perdeu ${perdeu} · retornos ${rA}/${rB}`);
    reg('T8.1 lutador:vida sai UMA vez com o id do grupo', vidas.length === 1 && vidas[0].id === 'gozu_meizu' && vidas[0].vida === gv.vida, JSON.stringify(vidas.map((v) => [v.id, v.vida])));
    A.invencivel = B.invencivel = 0; A.mudar('parado'); B.mudar('parado'); A.atordoado = B.atordoado = 0;
    // T8.2
    limpa(); const v1 = gv.vida;
    A.invencivel = B.invencivel = 0;
    A.receberGolpe(atacante, golpe(novoEvento())); const v2 = gv.vida; B.invencivel = 0; B.receberGolpe(atacante, golpe(novoEvento()));
    reg('T8.2 dois golpes de eventos diferentes, um em cada membro: caem os dois', v1 - v2 > 0 && v2 - gv.vida > 0 && vidas.length === 2, `${v1} -> ${v2} -> ${gv.vida} · emissões ${vidas.length}`);
    reg('T8.2 os dois membros leem o mesmo valor', A.vida === B.vida && A.vida === gv.vida, `${A.vida}/${B.vida}`);
  });

  faxina();
  await tentar('T8.3', async () => {
    const { gv, A, B } = par(); dupla.push(A, B);
    A.mudar('parado'); B.mudar('parado'); A.invencivel = B.invencivel = 0; limpa();
    A.receberGolpe(atacante, golpe(novoEvento(), { dano: 99999, derruba: true }));
    reg('T8.3 vida do grupo zerou', gv.vida === 0, gv.vida);
    passo(2);
    reg('T8.3 o membro NÃO atingido também caiu', ['caido', 'ko'].includes(B.estado), B.estado);
    for (let i = 0; i < 200 && (A.vivo || B.vivo); i++) passo(1);
    reg('T8.3 os dois membros vão a ko', A.estado === 'ko' && B.estado === 'ko', `${A.estado}/${B.estado}`);
    reg('T8.3 lutador:ko uma vez, com o id do grupo', kos.length === 1 && kos[0].id === 'gozu_meizu', JSON.stringify(kos.map((k) => k.id)));
    reg('T8.3 um só lutador:vida a 0 com o id do grupo', vidas.filter((v) => v.vida === 0).length === 1 && vidas.every((v) => v.id === 'gozu_meizu'), JSON.stringify(vidas.map((v) => [v.id, v.vida])));
  });

  faxina();
  await tentar('T8.4', () => {
    const { gv, A, B } = par(); dupla.push(A, B);
    const c0 = gv.chakra; A.chakra -= 20;
    reg('T8.4 chakra gasto por um aparece no outro', B.chakra === c0 - 20 && gv.chakra === c0 - 20 && A.chakraMax === B.chakraMax, `${c0} -> ${B.chakra}`);
    B.chakra = gv.chakraMax;
    reg('T8.4 e no sentido contrário', A.chakra === A.chakraMax, A.chakra);
  });

  await tentar('T8.1b dupla vinda da onda (campo grupoVida)', async () => {
    // onda de teste: dois grupos de inimigos com o mesmo "grupoVida" -> UM fase:chefe, vida somada, ko único
    const outra = { chefe: true, gatilhoX: 0, inimigos: [{ id: 'irmao_demonio', grupoVida: 'gm', nomeGrupo: 'Gōzu e Meizu' }, { id: 'irmao_demonio_meizu', grupoVida: 'gm' }] };
    s.fase.ondas = [outra]; s.ondaAtiva = false;
    s.inimigos.forEach((e) => e.destruir()); s.inimigos = []; s.ias = []; limpa();
    s.iniciarOnda(0);
    const [A, B] = s.inimigos.slice(-2);
    reg('T8.1b onda cria os dois membros no mesmo grupo', A?.grupoVida && A.grupoVida === B?.grupoVida && A.grupoVida.membros.length === 2, A?.grupoVida?.membros?.length);
    reg('T8.1b UM fase:chefe com o id do grupo e a vida somada', chefes.length === 1 && chefes[0].id === 'gm' && chefes[0].nome === 'Gōzu e Meizu' && chefes[0].vidaMax === A.grupoVida.vidaMax, JSON.stringify(chefes));
    s.inimigos.forEach((e) => e.destruir()); s.inimigos = []; s.ias = [];
  });

  await tentar('T8.5/T8.6', async () => {
    const orig = Dados.personagem;
    Dados.personagem = function (sc, i) { const d = orig.call(Dados, sc, i); return i === id ? { ...d, dupla: { id: 'irmao_demonio', offset: [30, 12] } } : d; };
    try { s = await iniciar([id]); } finally { Dados.personagem = orig; }
    const J = s.jogadores[0], P = s.parceiros[0]?.L;
    reg('T8.5 há um parceiro em s.parceiros e ele NÃO está em s.jogadores', !!P && s.jogadores.length === 1 && !s.jogadores.includes(P), `${s.parceiros.length} parceiros · ${s.jogadores.length} jogadores`);
    reg('T8.5 mesmo indice, equipe jogador, sem ControleJogador extra', P && P.indice === J.indice && P.equipe === 'jogador' && s.controles.length === 1, `${P?.indice}/${P?.equipe}/${s.controles.length}`);
    // segue com o offset
    for (let i = 0; i < 20; i++) passo(1);
    const k = s.controles[0].k; k.direita.isDown = true; passo(140); k.direita.isDown = false; passo(120);
    const ex = J.x - J.olhar * 30, ey = J.y + 12;
    reg('T8.5 segue o líder com o offset', Math.abs(P.x - ex) <= 10 && Math.abs(P.y - ey) <= 6, `líder (${J.x | 0},${J.y | 0}) parceiro (${P.x | 0},${P.y | 0}) alvo (${ex | 0},${ey | 0})`);
    // câmera: o foco só olha o líder
    const x0 = cam(); P.x += 400; passo(30);
    reg('T8.5 câmera/foco olham só o líder (parceiro longe não a puxa)', Math.abs(s.focoX() - J.x) < 200, `foco ${s.focoX() | 0} líder ${J.x | 0}`);
    P.x = J.x - 30; P.y = J.y + 12; passo(2);
    // derrota: líder ko -> derrota mesmo com o parceiro "vivo" (compartilham vida: os dois caem); conta só s.jogadores
    reg('T8.5 vida e chakra compartilhados com o líder', J.vida === P.vida && J.chakraMax === P.chakraMax && P.grupoVida === J.grupoVida, `${J.vida}/${P.vida}`);
    // atingível: um inimigo golpeia o parceiro
    s.inimigos.forEach((e) => e.destruir()); s.inimigos = []; s.ias = [];
    limpa(); const v0 = J.vida; P.invencivel = 0; P.estado !== 'parado' && P.mudar('parado');
    const rr = P.receberGolpe({ ...atacInim, x: P.x - 20, y: P.y }, { dano: 30, empurrao: 0, evento: novoEvento() });
    reg('T8.5 o parceiro é atingível (e tira da vida compartilhada)', rr !== false && J.vida < v0, `${v0} -> ${J.vida}`);
    reg('T8.5 HUD: lutador:vida com o id e o indice do LÍDER, uma vez', vidas.length === 1 && vidas[0].id === J.id && vidas[0].indice === J.indice, JSON.stringify(vidas.map((v) => [v.id, v.indice])));
    // inimigo real mirando: parceiro está em alvosInimigo
    let alvosVistos = null;
    const e = new Lutador(s, Dados.personagem(s, 'irmao_demonio'), { x: P.x + 20, y: P.y, equipe: 'inimigo', olhar: -1 });
    const f0 = e.atualizar; e.atualizar = function (dt, al) { alvosVistos = al; return f0.call(this, dt, al); };
    s.inimigos.push(e); passo(2);
    reg('T8.5 o parceiro entra nos alvos extras dos inimigos', !!alvosVistos && alvosVistos.includes(P), alvosVistos?.length);
    e.destruir(); s.inimigos = [];
    // derrota: zera a vida -> líder e parceiro caem; só então a fase termina por derrota (aoKO olha s.jogadores)
    const antes = kos.length; limpa();
    J.receberGolpe({ ...atacInim, x: J.x - 20, y: J.y }, { dano: 999999, derruba: true, empurrao: 0, evento: novoEvento() });
    for (let i = 0; i < 200 && (J.vivo || P.vivo); i++) passo(1);
    reg('T8.5 grupo zerado derruba líder e parceiro; lutador:ko uma vez com o id do líder', !J.vivo && !P.vivo && kos.length === 1 && kos[0].id === J.id && kos[0].equipe === 'jogador', JSON.stringify(kos));
    // T8.6: personagem sem dupla não tem acessor
    s = await iniciar([id]);
    const L2 = s.jogadores[0];
    const d = Object.getOwnPropertyDescriptor(L2, 'vida');
    reg('T8.6 personagem sem `dupla`: nenhum acessor (vida é propriedade comum)', d && d.get === undefined && !L2.grupoVida && s.parceiros.length === 0, d && String(d.get));
  });

  bus.off(EV.VIDA, aoV); bus.off(EV.KO, aoK); bus.off(EV.CHEFE, aoC);
  window.removeEventListener('error', aoErro); window.removeEventListener('unhandledrejection', aoErro);
  const falhas = tudo.filter((x) => !x.ok);
  return { total: tudo.length, passaram: tudo.length - falhas.length, falhas, tudo: falhas.length ? tudo : undefined, erros };
  } finally { restaurarSave(); }
};
