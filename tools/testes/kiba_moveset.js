// Frente 4 — bateria do Kiba e do Akamaru (2026-12-13): `await fetch('/tools/testes/kiba_moveset.js').then(r=>r.text()).then(eval); await testarKiba()`
// Abra antes com ?fase=campo_treinamento&personagem=kiba. Confere: o Akamaru existe e segue o Kiba; acertos nos quadros de contato das tiras
// (nota kiba_arte_para_frente4.md); duração dos golpes = tiras; o Akamaru corre até o alvo e morde/marca no quadro de contato da tira dele;
// Dynamic Marking deixa o alvo marcado 10 s (+15% de dano); Tsūga = broca deitada que atravessa; Gatsūga = duas brocas em X; combo de 4 J; Santōrō (lobo) e Garōga (persegue o marcado);
// Shikyaku troca a guarda e liga os buffs; Jūjin Bunshin pede o Shikyaku e vira a cópia; o Akamaru se encolhe quando o Kiba cai.
window.testarKiba = async function () {
  const g = NC.game, out = [], reg = (nome, ok, info = '') => out.push({ nome, ok: !!ok, info });
  for (let m = 0; m < 300 && !(g.scene.getScene('Stage')?.jogadores?.[0]?.temSprite && g.scene.getScene('Stage').sys.settings.status === 5); m++) { g.step(performance.now(), 16.7); await new Promise((r) => setTimeout(r, 30)); }
  const s = g.scene.getScene('Stage');
  const L = s.jogadores[0], passo = (n) => { for (let i = 0; i < n; i++) g.step(performance.now(), 16.7); };
  if (L.def.id !== 'kiba') return { erro: 'abra com ?fase=campo_treinamento&personagem=kiba' };
  g.loop.sleep(); passo(10);
  const { Lutador } = await import('/src/combat/Lutador.js'); const { Dados } = await import('/src/core/Dados.js');
  s.inimigos.forEach((e) => { e.vivo = false; e.corpo?.setVisible(false); }); s.inimigos.length = 0;
  const novo = (id, dx) => { const e = new Lutador(s, Dados.personagem(s, id), { x: L.x + dx, y: L.y, equipe: 'inimigo', olhar: -1 }); e.vidaMax = e.vida = 99999; e.ia = null; s.inimigos.push(e); return e; };
  const cam = s.cameras.main; L.x = cam.scrollX + 200; L.y = (s.chao.yMin + s.chao.yMax) / 2;
  const A = novo('ninja_renegado', 40);
  const K = () => L.marionete, fa = () => { const k = K()?.spr?.anims; return k ? `${(k.currentAnim?.key || '').split(':')[1]}${Math.max(0, (k.currentFrame?.index ?? 1) - 1)}` : '-'; };
  { const o = A.receberGolpe.bind(A); A.log = []; A.receberGolpe = (a, gg) => { const r = o(a, gg); if (r && r !== 'kawarimi') A.log.push({ q: Math.round(L.quadros), fr: L.posTira(), dano: Math.round(gg.dano ?? 0), ak: fa(), kx: Math.round((K()?.x ?? 0) - L.x) }); return r; }; }
  const prep = (dx = 40) => {
    L.modos.encerrarAmp?.(); L.golpe = null; L.mudar('parado'); L.z = 0; L.vz = 0; L.olhar = 1; L.chakra = L.chakraMax; L.vida = L.vidaMax; L.invencivel = 0; L.status.limpar();
    L.modos.recargas.clear(); L.x = cam.scrollX + 200;
    A.x = L.x + dx; A.y = L.y; A.z = 0; A.vz = 0; A.vx = 0; A.vxGolpe = 0; A.vxAr = 0; A.invencivel = 0; A.vida = A.vidaMax; A.status.limpar(); A.golpe = null; A.mudar('parado'); A.olhar = -1;
    passo(40); A.log.length = 0;
  };
  const rodar = (sl, n = 400) => { L.usarGolpe(sl); for (let i = 0; i < n && L.estado === 'golpe'; i++) passo(1); };
  const dur = (an) => { const a = L.def.animacoes[an]; return a.quadros.length / a.fps * 60 + Object.values(a.segurar || {}).reduce((t, v) => t + v, 0) * 0.06; };
  // K1: Akamaru existe e segue o Kiba
  prep(600); const x0 = L.x; L.x += 150; passo(80);
  reg('K1 Akamaru nasce e segue o Kiba (~36 px atrás)', K()?.companheiro && Math.abs((L.x - 36) - K().x) < 6, `dx ${Math.round(K()?.x - L.x)} · ${fa()}`);
  // K2: acertos nos quadros de contato
  const esp = [['ataque1', [1], 40], ['ataque2', [2], 40], ['ataque3', [0], 40], ['especial', [1, 2], 60], ['sequencia', [0, 2, 4, 5], 40], ['sequencia_cima', [2], 40], ['ataque4', [3], 40]];
  for (const [sl, fr, dx] of esp) {
    prep(dx); rodar(sl);
    reg(`K2 ${sl} (${L.def.golpes[sl].nome}): acertos nos quadros [${fr}] da tira ${L.def.golpes[sl].anim}`, JSON.stringify(A.log.map((x) => x.fr)) === JSON.stringify(fr), JSON.stringify(A.log.map((x) => [x.q, x.fr, x.dano])));
  }
  // K3: duração = tiras (Tsūga e Gatsūga têm laço do giro)
  const ruins = Object.entries(L.def.golpes).filter(([k]) => !['sequencia_pulo', 'sequencia_baixo_pulo', 'sequencia_baixo'].includes(k)).map(([k, gd]) => { const d = gd.inicio + gd.ativo + gd.recuperacao, t = dur(gd.anim); return Math.abs(d - t) > 2 ? `${k} ${d} vs ${t.toFixed(1)}` : null; }).filter(Boolean);
  reg('K3 inicio+ativo+recuperacao = duração da tira (± 2)', !ruins.length, ruins.join(' · ') || 'ok');
  // K4: L: o Akamaru corre até o alvo e morde no quadro 2 da tira morder
  prep(170); rodar('jutsu');
  reg('K4 L Ataque do Akamaru: ele corre até o alvo (170 px) e morde no quadro 2 da tira', A.log.length === 1 && A.log[0].ak === 'morder2' && A.log[0].kx > 110, JSON.stringify(A.log));
  passo(60); const volta = Math.abs((L.x - 36) - K().x);
  reg('K5 depois da mordida ele volta para trás do Kiba', volta < 10, `dist ${Math.round(volta)}`);
  // K6: Dynamic Marking
  prep(150); rodar('sequencia_baixo'); const mk = A.status.ativos.get('marcado');
  reg('K6 Dynamic Marking: Akamaru marca no quadro 5 da tira marcar; alvo marcado 10 s (+15%), marca sobre a cabeça', A.log.length === 1 && A.log[0].ak === 'marcar5' && mk?.qMax === 600 && A.status.multDanoRecebido({}) === 1.15 && !!A.status.fx.get('marcado'), `${JSON.stringify(A.log)} · q ${mk?.qMax} · fx ${!!A.status.fx.get('marcado')}`);
  // K7: Tsūga = broca deitada (fx:kiba_broca no tronco), Kiba oculto, atravessa o alvo
  prep(90); let xi = L.x; L.usarGolpe('sequencia_pulo'); passo(30);
  const br7 = K().br?.spr?.[0], oc7 = !L.corpo.visible, y7 = br7 ? Math.round(L.y - br7.y) : null, tex7 = br7?.texture?.key;
  for (let i = 0; i < 200 && L.estado === 'golpe'; i++) passo(1);
  reg('K7 Tsūga: Kiba some numa broca deitada no tronco, atravessa o alvo e acerta 5 vezes (o último derruba)', oc7 && tex7 === 'fx:kiba_broca' && Math.abs(y7 - 45) < 3 && A.log.length === 5 && L.x > A.x + 40 && !!A.caido !== undefined, `oculto ${oc7} · ${tex7} · y ${y7} · ${A.log.length} acertos · Kiba ${Math.round(L.x - A.x)} px além · ${A.estado}`);
  // K8: Gatsūga = duas brocas cruzando em X (o Akamaru vira a cópia)
  prep(110); xi = L.x; L.usarGolpe('sequencia_baixo_pulo'); const lados = new Set(); let duas = false;
  for (let i = 0; i < 200 && L.estado === 'golpe'; i++) { passo(1); const B = K().br; if (B?.spr?.[0]?.visible && B?.spr?.[1]?.visible) { duas = true; lados.add(Math.sign(L.x - A.x) + ':' + Math.sign(K().x - A.x)); } }
  reg('K8 Gatsūga: 2 brocas (Kiba e cópia) cruzam o alvo em X, dos dois lados, 6 acertos', duas && lados.has('1:-1') && lados.has('-1:1') && A.log.length === 6, `duas ${duas} · lados ${[...lados]} · ${A.log.length} acertos`);
  // K9: Ataque Aéreo Duplo: salta, Akamaru pula junto, acerta
  prep(110); let zk = 0, zl = 0; L.usarGolpe('sequencia_cima_pulo'); for (let i = 0; i < 120 && L.estado === 'golpe'; i++) { passo(1); zk = Math.max(zk, K().zf); zl = Math.max(zl, L.z); }
  reg('K9 Ataque Aéreo Duplo: o Kiba salta, o Akamaru pula junto, acerta', A.log.length >= 1 && zk > 30 && zl > 30, `${A.log.length} · z Kiba ${Math.round(zl)} · z Akamaru ${Math.round(zk)}`);
  passo(40);
  // K10: Shikyaku
  prep(600); const okS = L.modos.ativar('shikyaku', {}); for (let i = 0; i < 60; i++) passo(1); const b = L.def.buffs || {};
  reg('K10 Shikyaku: buffs e guarda de quatro (parado_fera)', okS && b.danoFisico === 1.2 && L.corpo.anims.currentAnim?.key.includes('parado_fera'), `${okS} · ${JSON.stringify(b)} · ${L.corpo.anims.currentAnim?.key}`);
  // K11: Jūjin Bunshin pede o Shikyaku e vira a cópia
  const okJ = L.modos.ativar('jujin', {}); passo(70);
  reg('K11 Jūjin Bunshin: liga com o Shikyaku ativo; o Akamaru vira a cópia do Kiba', okJ && L.modos.ativo('jujin') && K().copia && K().cp?.visible && !K().spr.visible, `${okJ} · cópia ${K().copia} · cp ${K().cp?.visible}`);
  L.modos.encerrarAmp(); passo(10); const semJ = L.modos.podeAtivar('jujin').ok;
  reg('K12 sem o Shikyaku o Bunshin não liga; ao acabar o Akamaru volta', !semJ && !K().copia && K().spr.visible, `pode ${semJ} · cópia ${K().copia}`);
  // K13: Kiba cai → Akamaru caído
  prep(600); L.receberGolpe(A, { dano: 10, derruba: true, empurrao: 20 }); passo(10); const caiu = fa().startsWith('caido');
  for (let i = 0; i < 200 && L.estado !== 'parado'; i++) passo(1); passo(10);
  reg('K13 Kiba derrubado: o Akamaru se encolhe e levanta junto', caiu && !fa().startsWith('caido'), `${caiu} · ${fa()}`);
  // K14: combo de 4 J (ataque3 encadeia no ataque4, que derruba)
  prep(40); L.usarGolpe('ataque3'); passo(4); const prox = L.golpe?.proximo; for (let i = 0; i < 200 && L.estado === 'golpe'; i++) passo(1); prep(40); rodar('ataque4');
  reg('K14 combo de 4: ataque3 → ataque4 (Garra Dupla Descendente derruba)', prox === 'ataque4' && A.log.length === 1 && !L.def.golpes.ataque3.derruba, `prox ${prox} · ${A.log.length} · ${A.estado}`);
  // K15: Santōrō — lobo de 3 cabeças por 60 s, golpes próprios, Akamaru fundido; acaba em fumaça e volta tudo
  prep(130); const okSt = L.modos.ativar('santoro', {}); passo(80);
  const kSt = L.corpo.anims.currentAnim?.key, est = L.modos.estado(), akEsc = !K().spr.visible;
  A.log.length = 0; A.x = L.x + 110; L.golpe = null; L.mudar('parado'); passo(5); rodar('ataque1');
  const mord = A.log.length, anA1 = L.def.golpes.ataque1.nome;
  const cadeia = [L.def.golpes.ataque1.proximo, L.def.golpes.ataque2.proximo].join('>');
  est.q = 1; passo(40);
  reg('K15 Santōrō: vira o lobo (tiras kiba_santoro, 60 s), Akamaru some, J morde; ao acabar volta o Kiba e o Akamaru', okSt && kSt?.startsWith('kiba_santoro:') && est?.modo.duracao === 60 && akEsc && mord === 1 && anA1.includes('Mordida') && cadeia === 'ataque2>ataque3' && L.arte === 'kiba' && K().spr.visible && !L.modos.ativo('santoro'), `${okSt} · ${kSt} · dur ${est?.modo.duracao} · Akamaru some ${akEsc} · mordida ${mord} (${anA1}) · J ${cadeia} · arte depois ${L.arte} · Akamaru ${K().spr.visible}`);
  // K16: Garōga persegue o alvo marcado (fica perto dele mesmo andando) e acerta várias vezes
  prep(150); A.status.aplicar('marcado', { duracao: 10 });
  const B2 = novo('ninja_renegado', 60); B2.log = []; const mk16 = A.status.tem('marcado');
  const okG = L.modos.ativar('garoga', {}); let perto = 0, n16 = 0, lobo16 = false, fx16 = false;
  for (let i = 0; i < 260 && L.estado === 'golpe'; i++) { if (i > 60 && i < 140) A.x += 1.2; passo(1); if (L.arte === 'kiba_santoro') lobo16 = true; if (K().gar?.spr?.visible) { fx16 = K().gar.spr.texture?.key === 'fx:kiba_garoga'; n16++; if (Math.abs(L.x - A.x) < 90) perto++; } }
  passo(3);
  reg('K16 Garōga: lobo vira a broca gigante e persegue o MARCADO (o perto dele ≥ 70% do giro), ≥ 8 acertos', mk16 && okG && lobo16 && fx16 && perto / Math.max(1, n16) >= 0.7 && A.log.length >= 8 && L.arte === 'kiba', `marcado ${mk16} · ${okG} · lobo ${lobo16} · fx ${fx16} · perto ${perto}/${n16} · ${A.log.length} acertos · arte ${L.arte}`);
  B2.vivo = false; B2.corpo?.setVisible(false); s.inimigos.splice(s.inimigos.indexOf(B2), 1);
  g.loop.wake();
  return { passaram: out.filter((r) => r.ok).length, total: out.length, falhas: out.filter((r) => !r.ok), todos: out };
};
