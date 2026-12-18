// FRENTE INTERFACE — lista de golpes de um ninja, montada dos DADOS (JSON do personagem + SEQUENCIAS do combate).
// Só lê configuração estática; não lê estado do combate. Usada pela Pausa, pela Seleção ("ver golpes") e pelas Opções → Controles.
//
// Segredos: golpe com "secreto": true (ou "transformacao": true) no JSON aparece como "?????" no nome E no comando.
// Plano v0.2 (docs/SPEC_comandos_formas.md): além dos golpes, lê def.amplificacoes / def.transformacoes (formas) / def.secretos
// (campos nome, comando, passos, custoChakra, cooldown, duracao, secreto) para a aba MODOS. Entrada sem "comando" nem "passos" ainda
// não é alcançável pelo jogador e fica de fora. Marcador novo nos textos: {chakra} (tecla O; botão RT).
import { CONTROLES, LARGURA, ALTURA } from '../core/constantes.js';
import { COR, texto, pincel, papel, som, retrato } from './ui.js';
import { Dados } from '../core/Dados.js';
import { SEQUENCIAS, BOTOES_CONTROLE } from '../combat/ControleJogador.js';
import { nomeBotao } from './controle.js';

export const SEGREDO = '?????';
const PASSO_DIR = { frente: '→', tras: '←', cima: '↑', baixo: '↓' };

const k = () => CONTROLES.p1;
const tecla = (acao) => ({ SPACE: 'ESPAÇO' })[k()[acao]] || k()[acao] || (acao === 'chakra' ? 'O' : acao);
const botao = (acao) => {
  const lista = BOTOES_CONTROLE[acao] || (acao === 'chakra' ? [7] : []);   // reserva até o núcleo ter a tecla/botão de chakra
  return lista.slice(0, acao === 'defesa' ? 2 : 1).map(nomeBotao).join('/');
};

// Comando escrito para teclado e para controle. passos: ['defesa','frente','ataque'] etc.
export function comando(passos, extra = '') {
  return {
    teclado: passos.map((p) => PASSO_DIR[p] || tecla(p)).join(' ') + extra,
    controle: passos.map((p) => PASSO_DIR[p] || botao(p)).join(' ') + extra,
  };
}

const ehSecreto = (g) => !!(g && (g.secreto || g.transformacao));

// Campo "comando" do JSON do golpe (docs/CONTRATOS.md §1): texto com {ataque} {pulo} {defesa} {jutsu} {especial}
// {frente} {tras} {cima} {baixo}. Direções viram setas; ações viram a tecla / o botão do jogador.
const DIR_COMANDO = { ...PASSO_DIR, esquerda: '←', direita: '→' };
export function formatarComando(txt) {
  const troca = (f) => String(txt).replace(/\{(\w+)\}/g, (m, p) => DIR_COMANDO[p] || f(p));
  return { teclado: troca(tecla), controle: troca(botao) };
}

// Movimentos do NTSD que valem para qualquer ninja do jogador (GOLPES_PADRAO do combate). O JSON do ninja pode
// trocar nome/comando ou marcá-los secretos. Bote e Giro baixo substituem o ataque3: só existem se o ataque2 tem "proximo".
const MOVIMENTOS_GERAIS = {
  bote:       { nome: 'Bote',        comando: '{ataque} {ataque} {cima} + {ataque}',  requer: (G) => !!G.ataque2?.proximo },
  giro_baixo: { nome: 'Giro baixo',  comando: '{ataque} {ataque} {baixo} + {ataque}', requer: (G) => !!G.ataque2?.proximo },
  aereo_soco: { nome: 'Soco no ar',  comando: '{pulo}, {cima} + {ataque}' },
  giro_ar:    { nome: 'Giro no ar',  comando: '{ataque} de novo no ar' },
};

// Ordem dos 8 slots do design (§3): U / L / Frente J / Cima J / Baixo J / Frente K / Cima K / Baixo K.
const SLOTS = [
  ['especial', 'Especial', () => ({ teclado: `${tecla('especial')} ou ${tecla('ataque')}+${tecla('pulo')}`, controle: `${botao('especial')} ou ${botao('ataque')}+${botao('pulo')}` })],
  ['jutsu', 'Jutsu', () => comando(['jutsu'])],
];
const SLOTS_SEQ = ['sequencia', 'sequencia_cima', 'sequencia_baixo', 'sequencia_pulo', 'sequencia_cima_pulo', 'sequencia_baixo_pulo'];

// Lista de golpes de um ninja: [{ nome, teclado, controle, secreto, custo, recarga }]
export function listaGolpes(scene, id) {
  let def;
  try { def = Dados.personagem(scene, id); } catch (e) { return []; }
  const G = def.golpes || {};
  const linhas = [];
  const listados = new Set();
  const montar = (g, nomePadrao, cmd, custo) => {
    const secreto = ehSecreto(g);
    if (g?.comando) cmd = formatarComando(g.comando);   // o JSON manda no texto do comando
    return {
      nome: secreto ? SEGREDO : (g?.nome || nomePadrao),
      teclado: secreto ? SEGREDO : cmd.teclado,
      controle: secreto ? SEGREDO : cmd.controle,
      custo: secreto ? null : (custo ?? g?.custoChakra ?? null),
      recarga: secreto ? null : (g?.cooldown || null),
      secreto,
    };
  };
  const add = (chave, nomePadrao, cmd, custo) => {
    const g = G[chave];
    if (chave && !g) return;
    if (chave) { if (listados.has(chave)) return; listados.add(chave); }
    linhas.push(montar(g, nomePadrao, cmd, custo));
  };
  const addGeral = (chave) => {
    const m = MOVIMENTOS_GERAIS[chave];
    if (!G[chave] && m.requer && !m.requer(G)) return;
    if (G[chave]) return add(chave, m.nome, formatarComando(m.comando));
    listados.add(chave);
    linhas.push({ nome: m.nome, ...formatarComando(m.comando), custo: null, recarga: null, secreto: false });
  };
  if (G.ataque1) linhas.push({ nome: 'Combo', ...comando(['ataque', 'ataque', 'ataque']), custo: null, recarga: null, secreto: false });
  addGeral('bote');
  addGeral('giro_baixo');
  add('corrida', 'Investida', { teclado: `correndo + ${tecla('ataque')}`, controle: `correndo + ${botao('ataque')}` });
  add('aereo', 'Voadora', { teclado: `no ar + ${tecla('ataque')}`, controle: `no ar + ${botao('ataque')}` });
  addGeral('aereo_soco');
  addGeral('giro_ar');
  // qualquer outro golpe do JSON com "comando" (e que não seja um dos slots, listados abaixo)
  const deSlot = new Set(['jutsu', 'especial', ...SLOTS_SEQ]);
  for (const [chave, g] of Object.entries(G)) {
    if (g?.comando && !deSlot.has(chave)) add(chave, chave, formatarComando(g.comando));
  }
  // os 8 slots, na ordem do design
  for (const [chave, nomePadrao, cmd] of SLOTS) add(chave, nomePadrao, cmd());
  for (const chave of SLOTS_SEQ) {
    const s = SEQUENCIAS.find((x) => x.ativa && x.golpe === chave);
    if (s) add(chave, chave, comando(s.passos));
  }
  // recuperar chakra vale para todos (tecla O; antes era a sequência Defesa→Pulo→Ataque)
  linhas.push({ nome: 'Recuperar chakra', ...comando(['chakra']), custo: null, recarga: null, secreto: false });
  return linhas;
}

// Comando de uma amplificação/forma/secreto: o texto "comando" do JSON, ou montado de "passos" (depois do acorde Defesa+Chakra).
function comandoDeModo(m) {
  if (m.comando) return formatarComando(m.comando);
  const pTec = (p) => PASSO_DIR[p] || tecla(p), pBot = (p) => PASSO_DIR[p] || botao(p);
  const passos = m.passos || [];
  return {
    teclado: [`${tecla('defesa')}+${tecla('chakra')}`, ...passos.map(pTec)].join(', '),
    controle: [`${botao('defesa')}+${botao('chakra')}`, ...passos.map(pBot)].join(', '),
  };
}

export const GRUPOS_MODO = [['amplificacao', 'amplificacoes', 'AMPLIFICAÇÕES'], ['forma', 'transformacoes', 'FORMAS'], ['secreto', 'secretos', 'SECRETOS']];

// Amplificações, formas e secretos do ninja: [{ grupo, nome, teclado, controle, secreto, custo, duracao, recarga }]
export function listaModos(scene, id) {
  let def;
  try { def = Dados.personagem(scene, id); } catch (e) { return []; }
  const linhas = [];
  for (const [grupo, chave] of GRUPOS_MODO) {
    for (const m of Object.values(def[chave] || {})) {
      if (!m || (!m.comando && !m.passos)) continue;           // ainda sem comando: o jogador não consegue ativar
      const secreto = ehSecreto(m);
      const cmd = comandoDeModo(m);
      linhas.push({
        grupo, secreto,
        nome: secreto ? SEGREDO : (m.nome || chave),
        teclado: secreto ? SEGREDO : cmd.teclado,
        controle: secreto ? SEGREDO : cmd.controle,
        custo: secreto ? null : (m.custoChakra || null),
        duracao: secreto ? null : (m.permanente ? null : (m.duracao || null)),
        recarga: secreto ? null : (m.cooldown || null),
      });
    }
  }
  return linhas;
}

// Comandos gerais (iguais para todos), por aba da tela de Controles.
export function comandosGerais() {
  const t = tecla, b = botao;
  const ambos = (te, co) => ({ teclado: te, controle: co });
  return [
    { aba: 'BÁSICO', linhas: [
      ['Mover', ambos(`${t('cima')} ${t('esquerda')} ${t('baixo')} ${t('direita')}`, '✚ / analógico')],
      ['Correr', ambos('2× → ou ←', '2× → ou ←')],
      ['Frear', ambos('soltar a direção', 'soltar a direção')],
      ['Pulo', comando(['pulo'])],
      ['Pulo longo', ambos(`correndo + ${t('pulo')}`, `correndo + ${b('pulo')}`)],
      ['Jutsu', comando(['jutsu'])],
      ['Especial', ambos(`${t('especial')} ou ${t('ataque')}+${t('pulo')}`, `${b('especial')} ou ${b('ataque')}+${b('pulo')}`)],
    ] },
    { aba: 'COMBOS E AR', linhas: [
      ['Combo', comando(['ataque', 'ataque', 'ataque'])],
      ['Bote', formatarComando(MOVIMENTOS_GERAIS.bote.comando)],
      ['Giro baixo', formatarComando(MOVIMENTOS_GERAIS.giro_baixo.comando)],
      ['Investida', ambos(`correndo + ${t('ataque')}`, `correndo + ${b('ataque')}`)],
      ['Voadora', ambos(`no ar + ${t('ataque')}`, `no ar + ${b('ataque')}`)],
      ['Soco no ar', formatarComando(MOVIMENTOS_GERAIS.aereo_soco.comando)],
      ['Giro no ar', formatarComando(MOVIMENTOS_GERAIS.giro_ar.comando)],
    ] },
    { aba: 'DEFESA', linhas: [
      ['Defesa', ambos(`${t('defesa')} segurar`, `${b('defesa')} segurar`)],
      ['Kawarimi', ambos(`${t('defesa')} no golpe ou ${t('pulo')} ao levar`, `${b('defesa')} no golpe ou ${b('pulo')} ao levar`)],
      ['Recuperar no ar', ambos(`${t('pulo')} caindo`, `${b('pulo')} caindo`)],
      ['Shunshin', ambos(`correndo + ${t('defesa')}`, `correndo + ${b('defesa')}`)],
      ['Recuperar chakra', ambos(`${t('chakra')} (liga e desliga)`, `${b('chakra')} (liga e desliga)`)],
      ['  parar', ambos(`${t('chakra')}, ${t('ataque')} ou ${t('defesa')}`, `${b('chakra')}, ${b('ataque')} ou ${b('defesa')}`)],
      ['Sequências', ambos(`${t('defesa')} + direção + ${t('ataque')}/${t('pulo')}`, `${b('defesa')} + direção + ${b('ataque')}/${b('pulo')}`)],
      ['Amplificar, forma', ambos(`${t('defesa')}+${t('chakra')}, direções`, `${b('defesa')}+${b('chakra')}, direções`)],
    ] },
    { aba: 'AGARRAR E ITENS', linhas: [
      ['Agarrar', ambos('andar contra inimigo tonto', 'andar contra inimigo tonto')],
      ['Joelhada', ambos(`${t('ataque')} segurando (até 3)`, `${b('ataque')} segurando (até 3)`)],
      ['Arremessar', ambos(`${t('pulo')} ou direção + ${t('ataque')}`, `${b('pulo')} ou direção + ${b('ataque')}`)],
      ['Pegar item', ambos(`${t('ataque')} perto do item`, `${b('ataque')} perto do item`)],
      ['Jogar item', ambos(`${t('ataque')} de novo (no ar também)`, `${b('ataque')} de novo (no ar também)`)],
      ['Kunai na mão', ambos('o soco vira corte', 'o soco vira corte')],
    ] },
  ];
}

// ---------- Janela "GOLPES DE <NINJA>" (Pausa e Seleção) ----------
// Duas abas quando o ninja tem amplificações, formas ou secretos: GOLPES e MODOS. ◀▶ / Q E / LB RB trocam de aba; ▲▼ viram a página.

export function mostrarGolpes(scene, ctrl, id, { aoFechar } = {}) {
  let def = {};
  try { def = Dados.personagem(scene, id); } catch (e) { /* sem JSON */ }
  const golpes = listaGolpes(scene, id);
  const modos = listaModos(scene, id);
  // cada aba vira uma lista de itens desenháveis; na aba MODOS entra um título antes de cada grupo
  const itensModos = [];
  for (const [grupo, , rotulo] of GRUPOS_MODO) {
    const doGrupo = modos.filter((m) => m.grupo === grupo);
    if (!doGrupo.length) continue;
    itensModos.push({ titulo: rotulo });
    itensModos.push(...doGrupo);
  }
  const abas = [{ nome: 'GOLPES', itens: golpes }];
  if (itensModos.length) abas.push({ nome: 'MODOS', itens: itensModos });
  som(scene, 'ui:confirmar');
  const c = scene.add.container(0, 0).setDepth(6000);
  c.add(scene.add.rectangle(0, 0, LARGURA, ALTURA, 0x000000, 0.6).setOrigin(0));
  const g = scene.add.graphics();
  papel(g, 40, 26, 560, 304, 12, { semente: `golpes-${id}` });
  c.add(g);
  c.add(retrato(scene, id, 566, 68, 44));
  c.add(pincel(scene, 44, 46, 330, 30, COR.tinta, { tam: 'g' }));
  c.add(texto(scene, 60, 46, `GOLPES: ${(def.nomeCurto || id).toUpperCase()}`, { fonte: 'negrito', cor: COR.laranja, escala: 2, origem: [0, 0.5] }));
  const x1 = 58, x2 = 240, x3 = 372, x5 = 536, x4 = 580, y0 = 78;
  c.add(texto(scene, x2, y0, 'TECLADO', { cor: COR.tinta2 }));
  c.add(texto(scene, x3, y0, 'CONTROLE', { cor: COR.tinta2 }));
  c.add(texto(scene, x5, y0, 'TEMPO/REC.', { cor: COR.tinta2, origem: [1, 0] }));
  c.add(texto(scene, x4, y0, 'CK', { cor: COR.tinta2, origem: [1, 0] }));
  // linhas de y0+18 até ~291 (o rodapé fica em 308): até 17 por página; espaçamento de 17 px, apertando até 12 px
  const POR_PAG = 17, yPrim = y0 + 18, yUlt = 291;
  let aba = 0, pag = 0;
  const abasObj = scene.add.container(0, 0);
  const corpo = scene.add.container(0, 0);
  c.add(abasObj);
  c.add(corpo);
  const indicador = texto(scene, 320, 308, '', { cor: COR.tinta2, origem: [0.5, 0] });
  const tempoTxt = (l) => {
    const d = l.duracao ? `${l.duracao}s` : '', r = l.recarga ? `${l.recarga}s` : '';
    return d && r ? `${d}/${r}` : (d || (r ? `rec. ${r}` : ''));
  };
  const desenhar = () => {
    abasObj.removeAll(true);
    corpo.removeAll(true);
    if (abas.length > 1) {                                   // abas ao lado do título
      let x = 392;
      abas.forEach((a, i) => {
        const t = texto(scene, x, 46, a.nome, { fonte: i === aba ? 'negrito' : 'pixel', cor: i === aba ? COR.laranja : COR.tinta2, origem: [0, 0.5] });
        if (i === aba) abasObj.add(pincel(scene, x - 8, 46, t.width + 18, 18, COR.tinta, { tam: 'p' }));
        abasObj.add(t);
        x += t.width + 20;
      });
    }
    const itens = abas[aba].itens;
    const paginas = Math.max(1, Math.ceil(itens.length / POR_PAG));
    pag = Math.min(pag, paginas - 1);
    const doPag = itens.slice(pag * POR_PAG, (pag + 1) * POR_PAG);
    const passo = doPag.length > 1 ? Math.max(12, Math.min(17, Math.floor((yUlt - yPrim) / (doPag.length - 1)))) : 17;
    doPag.forEach((l, i) => {
      const yy = yPrim + i * passo;
      if (l.titulo) { corpo.add(texto(scene, x1, yy, l.titulo, { cor: COR.tinta2 })); return; }
      const cor = l.secreto ? COR.apagado : COR.tinta;
      corpo.add(texto(scene, x1, yy, l.nome, { fonte: l.secreto ? 'pixel' : 'negrito', cor: l.secreto ? COR.apagado : COR.verm, largMax: x2 - x1 - 6 }));
      const fonteCmd = l.secreto ? 'pixel' : 'negrito';
      corpo.add(texto(scene, x2, yy, l.teclado, { fonte: fonteCmd, cor, largMax: x3 - x2 - 6 }));
      corpo.add(texto(scene, x3, yy, l.controle, { fonte: fonteCmd, cor, largMax: x5 - x3 - 60 }));
      const tt = tempoTxt(l);
      if (tt) corpo.add(texto(scene, x5, yy, tt, { cor: COR.tinta2, origem: [1, 0] }));
      if (l.custo) corpo.add(texto(scene, x4, yy, String(l.custo), { fonte: 'negrito', cor: COR.azul, origem: [1, 0] }));
    });
    indicador.setText(paginas > 1 ? `▲▼ página ${pag + 1}/${paginas}` : '');
  };
  desenhar();
  c.add(indicador);
  c.add(texto(scene, x1, 308, '????? = golpe secreto. Descubra jogando!', { cor: COR.tinta2 }));
  c.add(texto(scene, x4, 308, `${abas.length > 1 ? '◀▶ aba   ' : ''}${nomeBotao(1)} / K / ESC fecha`, { cor: COR.tinta2, origem: [1, 0] }));
  c.setAlpha(0);
  scene.tweens.add({ targets: c, alpha: 1, duration: 140 });
  const fechar = () => { som(scene, 'ui:voltar'); ctrl.desempilhar(h); c.destroy(); aoFechar?.(); };
  const trocarAba = (d) => { if (abas.length < 2) return; aba = (aba + d + abas.length) % abas.length; pag = 0; som(scene, 'ui:mover'); desenhar(); };
  const virar = (d) => {
    const paginas = Math.ceil(abas[aba].itens.length / POR_PAG);
    if (paginas < 2) return;
    pag = (pag + d + paginas) % paginas; som(scene, 'ui:mover'); desenhar();
  };
  const h = ctrl.empilhar({ voltar: fechar, confirmar: fechar, extra: fechar, pausa: fechar, cima: () => virar(-1), baixo: () => virar(1),
    esquerda: () => trocarAba(-1), direita: () => trocarAba(1), paginaAnt: () => trocarAba(-1), paginaProx: () => trocarAba(1) });
  return { fechar };
}
