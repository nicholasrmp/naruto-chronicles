// FRENTE 4 (combate) — rastros de golpe físico (folhas fx83–86 da Frente 1, 2026-12-07): `fx:rastro_soco`, `fx:rastro_chute`,
// `fx:rastro_subida` e `fx:rastro_giro` (laço). Tocam uma vez no tique `inicio` do golpe, no centro da caixa, acompanhando o lutador.
// Automático para golpe corpo a corpo sem chakra, pelo nome do golpe (soco/palma/jab → soco; chute/voadora/joelhada → chute;
// gancho/ascendente → subida; giro/giratório/senpū → giro). Golpe de arma, de areia, de som/ar, mordida e garra não ganham rastro.
// No JSON do golpe: `"rastro": false` desliga; `"rastro": "chute"` força o tipo (vale também para jutsu/especial e golpe com fxGolpe);
// `"rastro": { "tipo", "x", "y", "escala", "quadro" }` posiciona à mão (x à frente, y acima dos pés; padrão: centro da caixa e altura do tipo).
// Folha própria (Rock Lee, 2026-12-08, "o Lee não usa chakra: nada azul"): `rastro.chave` no golpe, ou o mapa do personagem
// `"rastros": { "soco": "fx:lee_rastro_soco", ... }` (topo de data/golpes/<id>.json). Quem tem o mapa NUNCA cai na folha azul padrão:
// tipo fora do mapa ou folha ainda não carregada = sem rastro. `rastro.atras: true` desenha atrás do corpo (o chute baixo não cobre o pé).
// O valor do mapa pode ser objeto `{ chave, x, y, escala, origemX, alpha, atras }` (padrão do tipo; o `rastro` do golpe manda por cima).
// `origemX` (0..1): ponto da folha que fica em x (0 = a folha nasce em x e vai para a frente; espelha com o lado).
// `cor: "#rrggbb"` no mapa ou no golpe: usa a folha padrão sem o azul, pintada nessa cor (rastro branco-osso do Kimimaro).
// Tipo "giro" (e `rastro.laco: true`) gira em laço todos os quadros da folha enquanto o golpe dura.
import { PROF } from '../core/constantes.js';
import { tocarFx, temFx, fxSegurado } from './efeitos.js';

const ALTURA = { soco: 50, chute: 42, subida: 52, giro: 40 };
const SEM = /kunai|senbon|agulh|espada|corte|garra|mordida|areia|amplificador|sonic|\bde ar\b|fuma|\bbote\b|contra|cauda|sugar|enrolar|constric|pancada/;

const normal = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Tipo de rastro do golpe (ou null). Ver o cabeçalho. `nome`: o nome de exibição (no jogo `golpe.nome` é a chave, ex.: "ataque1"). */
export function tipoRastro(g, nome = g?.nome) {
  if (!g || g.rastro === false) return null;
  if (typeof g.rastro === 'string') return g.rastro;
  if (g.rastro?.tipo) return g.rastro.tipo;
  if (g.projetil || g.fxGolpe || g.clones || g.secretoId || (g.custoChakra ?? 0) > 0 || g.anim === 'ataque_arma') return null;
  if (!g.caixa && !g.caixas) return null;
  const n = normal(nome);
  if (!n || SEM.test(n)) return null;
  if (/giro|girat|senpu|redemoinho/.test(n)) return 'giro';
  if (/ascendente|gancho|uppercut/.test(n)) return 'subida';
  if (/chute|voadora|rasteira|joelhada|pisao/.test(n)) return 'chute';
  if (/soco|jab|palma|punho|costas da mao|investida/.test(n)) return 'soco';
  return null;
}

/** Chamado por Lutador.atualizarGolpe a cada tique; toca o rastro uma vez quando chega ao `quadro` (padrão: inicio). */
export function rastroDoGolpe(L, g) {
  if (L.rastroFeito) return;
  let r = typeof g.rastro === 'object' && g.rastro ? g.rastro : {};
  if (L.quadros < (r.quadro ?? g.inicio)) return;
  L.rastroFeito = true;
  const nomeExib = L.def?.golpes?.[g.nome]?.nome ?? g.nome;
  const tipo = tipoRastro(g, nomeExib), mapa = L.def?.rastros, m = tipo && mapa?.[tipo];
  if (m && typeof m === 'object') r = { ...m, ...r };
  const chave = tipo && (r.chave ?? (mapa ? (typeof m === 'string' ? m : null) : `fx:rastro_${tipo}`));
  if (!chave || !temFx(L.scene, chave)) return;
  const n = normal(nomeExib), c = (L.caixaAtiva?.(g) ?? g.caixa) || g.caixas?.[0]?.caixa || { x: 8, largura: 30 };
  const x = r.x ?? Math.min(64, Math.max(10, c.x + c.largura / 2));
  let y = r.y ?? ALTURA[tipo] ?? 46;
  if (r.y == null && /baixo|rasteira/.test(n)) y = 14;
  else if (r.y == null && /alto/.test(n)) y += 14;
  const olhar = L.olhar, ev = g.evento;
  // `naMao: true` (Zaku/Dosu, 2026-12-11): o rastro nasce no ponto da mão do quadro atual da tira (`def.maos`) e segue a mão; `angulo: "braco"` gira com o braço.
  let ultMao = null;
  const pos = () => { const m = r.naMao ? L.pontoMao?.(g.anim) : null; if (m) ultMao = m; const [xx, yy] = ultMao || [x, y]; return [L.x + olhar * xx, L.y - L.z - yy]; };
  const girar = (spr) => { if (r.angulo === 'braco' && L.pontoMao?.(g.anim) && L.golpe?.evento === ev) spr.setAngle(L.anguloBraco(g.anim)); };
  const prof = () => r.atras ? PROF.LUTADORES + L.y - 0.5 : PROF.EFEITOS;
  const [px, py] = pos(), op = { depth: prof(), flipX: olhar < 0, escala: r.escala, alpha: r.alpha, origemX: r.origemX, cor: r.cor ? { cinza: true, brilho: r.brilho ?? 1.15, tint: Phaser.Display.Color.HexStringToColor(r.cor).color } : undefined };   // `cor` (Kimimaro, 2026-12-15): tira o azul da folha e pinta na cor dada
  if (tipo === 'giro' || r.laco) {   // laço: gira enquanto o golpe durar e some num fade
    const n = Math.max(1, L.scene.textures.get(chave).frameTotal - 1);
    fxSegurado(L.scene, chave, px, py, { ...op, segura: [0, n - 1], fecha: false, pos,
      soltar: () => L.estado !== 'golpe' || L.golpe?.evento !== ev || L.removido });
    return;
  }
  const spr = tocarFx(L.scene, chave, px, py, op);
  if (!spr) return;
  if (r.alpha != null) spr.setAlpha(r.alpha);
  if (r.origemX != null) spr.setOrigin(olhar < 0 ? 1 - r.origemX : r.origemX, spr.originY);
  girar(spr);
  const seguir = () => { if (!spr.active || L.removido) return; const [nx, ny] = pos(); spr.setPosition(Math.round(nx), Math.round(ny)).setDepth(prof()); girar(spr); };
  L.scene.events.on('postupdate', seguir);
  spr.once('destroy', () => L.scene?.events?.off('postupdate', seguir));
}
