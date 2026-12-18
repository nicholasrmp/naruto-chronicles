// FRENTE PERSONAGENS — lutador 2.5D (estilo LF2/NTSD).
// Posição: x (horizontal), y (profundidade no chão), z (altura do pulo). Desenho em (x, y - z).
// Tudo o que é do personagem vem do JSON (data/characters/<id>.json): atributos, golpes, animações.
// Sem sprite carregado, desenha um retângulo na cor do personagem (placeholder).
import { bus, EV } from '../core/EventBus.js';
import { Save } from '../meta/Save.js';
import { PROF, FONTE, QPS } from '../core/constantes.js';
import { Projetil, novoDisparo } from './Projetil.js';
import { nivelPorVida, animIdle, chaveAnim, aplicarSegurar } from './Desgaste.js';
import { pausaAjustada, tremer, tocarFx, temFx, animFx, fxSegurado, tocarFolha } from './efeitos.js';
import { grito, somJutsu, sonsDoGolpe, somAtaque, somAcerto } from '../core/Sons.js';
import { CloneSombra, AjudanteVisual } from './Clones.js';
import { ItemArremessado } from './Itens.js';
import { InvocacaoSapo } from './Invocacao.js';
import { ModosLutador } from './Modos.js';
import { rastroDoGolpe } from './Rastros.js';
import { StatusLutador } from './Status.js';
import { armarArmadilha, aplicarKai, soltarPetalas, esquivarGolpe, auraControle } from './Tecnicas.js';
import { temTecnica, naoInterrompe, semControle, tentarContraPostura, iniciarRajada, atualizarRajada, desenharSelo, erguerBarreira, reducaoBarreira, atualizarPassiva, desligarPassiva } from './TecnicasIruka.js';
import { desenharAnel, explosaoNoAlvo, finalizador, gapAcerto } from './TecnicasDosu.js';
import { iniciarSopro, atualizarSopro, fimSopro } from './TecnicasZaku.js';
import { criarImagens, atualizarImagens, armarSinos, iniciarPrisao, atualizarPrisao, limparKin } from './TecnicasKin.js';
import { temTecnicaOro, criarSerpentes, invocarSerpenteGigante, semDesenhoPorArte } from './TecnicasOrochimaru.js';
import { temTecnicaKk, criarCloneExplosivo, iniciarNinken, iniciarKamui, desenharCabo, desenharEnterrado, tentarCopiar, usarCopia, limparKakashi, criarCruzamento, pontoDeTira } from './TecnicasKakashi.js';
import { mesclarComoChefe, fixarNaAlvo, atingeNaAlvo, serpentesNaAlvo, desenharAviso, limparAviso, afundarCorpo } from './ChefeOrochimaru.js';
import { temTecnicaFl, tecnicaFloresta, atualizarClonesIl, limparFloresta, escudoFrente } from './TecnicasFloresta.js';
import { atualizarNeji, desenharVeias, temTecnicaNeji, tecnicaNeji } from './TecnicasNeji.js';
import { temTecnicaShino, tecnicaShino } from './TecnicasShino.js';
import { temTecnicaShikamaru, tecnicaShikamaru } from './TecnicasShikamaru.js';
import { temTecnicaChoji, tecnicaChoji, asasChoji, auraChakraChoji } from './TecnicasChoji.js';
import { temTecnicaKabuto, tecnicaKabuto, bisturiMao, atualizarRegenKabuto, BASICOS } from './TecnicasKabuto.js';
import { temTecnicaKankuro, tecnicaKankuro, garantirMarionete } from './TecnicasKankuro.js';
import { garantirCompanheiro } from './TecnicasKiba.js';
import { temTecnicaJiraiya, tecnicaJiraiya } from './TecnicasJiraiya.js';
import { temTecnicaKisame, tecnicaKisame } from './TecnicasKisame.js';
import { temTecnicaTsunade, tecnicaTsunade } from './TecnicasTsunade.js';
import { temTecnicaJirobo, tecnicaJirobo } from './TecnicasJirobo.js';
import { temTecnicaKidomaru, tecnicaKidomaru } from './TecnicasKidomaru.js';
import { temTecnicaSakon, tecnicaSakon, iniciarDupla } from './TecnicasSakon.js';
import { temTecnicaTayuya, tecnicaTayuya } from './TecnicasTayuya.js';
import { temTecnicaKimimaro, tecnicaKimimaro } from './TecnicasKimimaro.js';
import { temTecnicaIt, teleCorvos, dispersarCorvos, saidaCorvos, chegadaCorvos, usarHenge, consumirHenge, corteDoGolpe, iniciarTsukuyomi, criarCloneAgua, atualizarTsukuyomi, fimTsukuyomi, atualizarSusanoo, fimSusanoo, yataBloqueia } from './TecnicasItachi.js';
import { atualizarSurge, rastroCores, fxNoChao, shunshinModo, exausto, exaurir, escurecerCena } from './TecnicasLee.js';
import { atualizarPoca, fimPoca, prepararDuplaJogador, iniciarDuplaJogador, atualizarDuplaJogador, golpeDoParceiro } from './DuplaDemonio.js';
import { atualizarNevoa, fimNevoa, atualizarSilhuetas, atualizarEspelhos, PROF_NEVOA, inimigoMaisPerto, temTecnicaNv, tecnicaNevoa } from './TecnicasNevoa.js';
import { temTecnicaSp, tecnicaSupremo } from './TecnicasSupremos.js';
import { instalarAcessores, derrubarPeloGrupo, emitirVidaGrupo, emitirKoGrupo } from './Dupla.js';
import { resistencia, resistirAtordoamento, temFirmeza, comContraChefe, executaAlvo, novoEvento, subEvento, registrarEvento, eventoJaRecebido } from './Acertos.js';

// Golpes da transformação por cima dos normais: null tira o golpe (ex.: os clones); { "base": "<golpe>", ... } copia um golpe
// normal e troca só o que vier (um campo null é apagado, ex.: "ajudante": null = Rasengan sem o clone).
function golpesDaForma(normais = {}, forma = {}) {
  const r = { ...normais };
  for (const [nome, g] of Object.entries(forma || {})) {
    if (g === null) { delete r[nome]; continue; }
    const novo = g.base ? { ...(normais[g.base] || {}), ...g } : { ...g };
    delete novo.base;
    for (const k of Object.keys(novo)) if (novo[k] === null) delete novo[k];
    r[nome] = novo;
  }
  return r;
}

const GRAVIDADE = 1400;     // px/s² no eixo z
const LARGURA_CORPO = 24;   // largura da caixa de dano (hurtbox) em px
// Pausa de impacto (hit-stop), em quadros, quando o golpe não define "pausa".
const PAUSA_NORMAL = 4, PAUSA_FORTE = 6, PAUSA_JUTSU = 7, PAUSA_DEFENDIDO = 2;
// Kawarimi: padrões (sobrescreva em def.kawarimi = { custo, janela, recarga, invencivel }).
const KAWARIMI = { custo: 15, janela: 6, recarga: 60, invencivel: 40 };
// Contra do Sharingan (Lote 12): defesa precisa (mesma janela do Kawarimi) contra golpe físico com a marca "sharingan" ativa; def.sharingan sobrescreve.
const CONTRA = { recargaContra: 40, invencivel: 12, atordoamento: 20 };
export const EV_CONTRA = 'lutador:contra';   // = EV.CONTRA do núcleo; { indice, equipe, lutador (id), atacante (id) }
// Campos de `projetil.variantes[]` que mudam o PROJÉTIL (o resto muda o golpe daquele projétil: dano, status...).
const CAMPOS_PROJETIL = new Set(['forma', 'raio', 'cor', 'velocidade', 'alcance', 'altura', 'sprite', 'anim', 'vz', 'profundidade', 'alturaMax', 'atravessa', 'saidaX']);
// Carregar chakra (Defesa → Pulo → Ataque, segurando Ataque): padrões, sobrescreva em def.carga = { taxa, multDano }.
const CARGA = { taxa: 45, multDano: 1.25 };   // chakra por segundo; dano recebido enquanto carrega
// Recuperação no ar (NTSD "Quick Recovery": Pulo durante a queda): cambalhota e cai de pé, sem ficar deitado.
// Sobrescreva em def.recuperacao = { minQuadros, alturaMin, impulso, invencivel }.
const RECUPERACAO = { minQuadros: 3, alturaMin: 4, impulso: 230, invencivel: 32 };
// Animações que o código pede mas a arte ainda pode não ter: se "<id>:<nome>" não existe, toca o substituto (pode encadear).
export const FALLBACK_ANIM = {
  defesa_quebrada: 'dano', preso: 'tonto', pulo_longo: 'pulo', frear: 'parado', dano_costas: 'dano', caido_frente: 'caido',
  levantando_frente: 'levantando', ko_frente: 'ko', tonto: 'dano', agarrar: 'parado', agarrar_golpe: 'ataque1',
  arremessar: 'ataque3', agarrado: 'dano', pegar: 'pouso', carregar_item: 'andar', arremessar_item: 'ataque2',
  ataque_arma: 'ataque1', ataque4: 'ataque3', gancho: 'ataque3', cansado: 'pouso', shunshin: 'correr', vitoria: 'parado', henge: 'vitoria', invocar: 'jutsu',
  arremessar_pesado: 'arremessar_item', ataque_arma_ar: 'aereo', arremessar_ar: 'arremessar_item', carregar_item_parado: 'carregar_item', jutsu_curto: 'jutsu',
  ataque_arma_corrida: 'corrida_ataque', pulo_parede: 'pulo', montado: 'parado', rasengan_ajuda: 'jutsu',
  pulo_longo_ataque: 'aereo', rasengan_correr: 'correr',
  // Quarteto do Som + Kimimaro, rodada 2 (2026-12-15): golpes novos e o Selo nível 1; até a arte da Frente 1 chegar valem estes desenhos.
  selo1_c1: 'ataque1', selo1_c2: 'ataque2', selo1_c3: 'ataque3', selo1_c4: 'ataque2', selo1_c5: 'ataque3', selo1_c6: 'corrida_ataque',
  selo1_corrida_ataque: 'corrida_ataque', selo1_transformar: 'jutsu', selo1_fim: 'pouso',
  tarenken_longo: 'tarenken', ukon_agarra: 'chute_duplo', ukon_funde: 'cabecada', selo2_tarenken: 'tarenken',
  // Manto da Raposa (golpes da forma "k1"; a tira própria é "k1_<nome>"): até ela existir, estes desenhos.
  rugido: 'carregar', explosao_chakra: 'carregar', braco_chakra: 'ataque2', garra_chakra: 'ataque1', furia_raposa: 'corrida_ataque',
  // Movimentos do NTSD (2026-12-03): a arte chega depois; enquanto isso valem estes substitutos.
  // Sasuke (Lote 12): nomes finais das tiras; até a arte chegar valem estes substitutos.
  shishi_rendan: 'especial', katon: 'jutsu', hosenka: 'ataque2', shuriken_salto: 'aereo', fios: 'jutsu', investida_relampago: 'corrida_ataque',
  ryuka: 'jutsu', chidori_carga: 'jutsu', chidori_correr: 'rasengan_correr', chidori: 'ataque1', contra_sharingan: 'ataque3',
  // Sasuke Selo 2 e Eclipse da Maldição (Lote 13; a tira própria é "s2_<nome>"): até a arte chegar valem estes substitutos.
  esmagamento_asas: 'especial', chama: 'jutsu', combo_maldicao: 'ataque1', chuva_kunais: 'shuriken_salto', prisao_asas: 'jutsu', investida_alada: 'corrida_ataque',
  ascensao: 'shishi_rendan', voo: 'pulo', voo_laminas: 'ataque1', voo_dash: 'correr', voo_fogo: 'jutsu', voo_asas: 'defesa', chidori_eclipse: 'chidori',
  // Sakura (Lote 14): nomes finais das tiras; até a arte chegar valem estes substitutos.
  shannaro: 'especial', kunais_leque: 'jutsu', combo_determinacao: 'ataque1', chute_ascendente: 'ataque3', armadilha: 'jutsu', investida_precisao: 'corrida_ataque', ilusao_petalas: 'jutsu', kai: 'jutsu',
  aereo_soco: 'aereo', giro_ar: 'aereo', bote: 'corrida_ataque', giro_baixo: 'ataque3', chute_forte: 'ataque3', defesa_ar: 'defesa', montado_salto: 'montado', fuuma: 'arremessar_item', arremessado: 'caido', arremessar_giro: 'arremessar',
  // Kakashi (Lote 21): nomes finais das tiras; até a arte chegar valem estes substitutos.
  raiju_tsuiga: 'especial', suiryudan: 'jutsu', raiden: 'jutsu', shinju_zanshu: 'jutsu_curto', raiton_bunshin: 'jutsu', ninken: 'jutsu',
  // Rock Lee / Gaara / Itachi (moveset provisório da Frente 4, 2026-12-06): substitutos até as tiras da Frente 1 chegarem.
  daisenpu: 'ataque4', senpu: 'ataque4', combo_juventude: 'ataque3', shofu: 'ataque3', rasteira_360: 'ataque2', kage_buyo: 'aereo', omote_renge: 'especial',
  defesa_absoluta: 'defesa', rajada_areia: 'jutsu', braco_areia: 'ataque3', pilar_areia: 'jutsu', sabaku_kyu: 'jutsu', investida_areia: 'corrida_ataque', sabaku_soso: 'jutsu', ryusa_bakuryu: 'especial',
  contra_corvos: 'defesa', contra_corvos_golpe: 'ataque3', gokakyu: 'jutsu', combo_uchiha: 'ataque2', chuva_shurikens: 'jutsu', genjutsu_corvos: 'jutsu', karasu_bunshin: 'correr', amaterasu: 'jutsu',
  // Haku, Zabuza e Mizuki jogáveis (Frente 4, 2026-12-07): substitutos até as tiras do ChatGPT chegarem
  giro_neve: 'ataque3', pontos_vitais: 'ataque1', rastro_gelo: 'ataque2', andorinhas_gelo: 'jutsu', chao_congelado: 'jutsu', salto_espelho: 'jutsu', sensatsu: 'jutsu', lancas_gelo: 'jutsu', makyo: 'jutsu',
  guilhotina: 'ataque3', mizubunshin: 'jutsu', combo_espadachim: 'ataque1', corte_queda: 'ataque2', suiro: 'jutsu', investida_demonio: 'ataque1', arremesso_espada: 'jutsu', daibakufu: 'jutsu',
  pancada_fuma: 'ataque2', corte_brutal: 'ataque2', combo_impiedoso: 'ataque1', fuma_arco: 'jutsu', makibishi: 'jutsu', investida_selvagem: 'ataque2', fuma_dupla: 'jutsu', henge: 'jutsu',
  raikiri_carga: 'jutsu', raikiri_correr: 'rasengan_correr', raikiri: 'ataque1', kamui: 'jutsu', copia: 'jutsu',
  // Fauna e ninjas da Floresta da Morte (Lote 22): a arte própria vem depois; até lá valem estes substitutos (`bote` já é da Sakura: a fauna usa `bote_fera`).
  teia: 'ataque1', bote_fera: 'ataque1', enrolar: 'ataque1', constricao: 'ataque1', varredura: 'ataque1', pancada: 'ataque1',   // fauna: só tem `ataque1`
  sopro_agua: 'jutsu', sumir_nevoa: 'jutsu', chicote_agua: 'jutsu', leque_senbon: 'ataque2', bolha_agua: 'jutsu', parede_agua: 'jutsu', arpao: 'jutsu', geiser: 'jutsu',   // comuns da Névoa (tiras da Frente 2 por vir)
  clones_ilusao: 'jutsu', plantar: 'jutsu', chuva_senbon: 'jutsu', investida_kunai: 'ataque1',   // ninjas comuns
};
// Mecânicas NTSD (2026-12-03). Sobrescreva o que quiser em def.atributos.guarda e nos golpes "agarrar_golpe" / "arremessar".
const TONTO_MIN = 24;             // atordoamento (quadros) a partir do qual o 'dano' vira o desenho 'tonto'
const GUARDA_REGEN = 30;          // guarda por segundo fora da defesa
const QUEBRADA_QUADROS = 34;      // defesa quebrada: vulnerável e sem ações
const FREAR_QUADROS = 10, POUSO_QUADROS = 4, POUSO_LONGO_QUADROS = 6, CANSADO_QUADROS = 24;
const PULO_LONGO = { vz: 0.85, vel: 1.9 };   // fração do pulo; corrida = 1,9 × velocidade
const AGARRE = { alcanceX: 24, alcanceY: 10, distancia: 22, maxQuadros: 90, golpes: 3 };
const ARREMESSO = { vx: 260, vz: 300, danoContato: 40, danoQueda: 50 };
const SHUNSHIN = { distancia: 80, invencivel: 10, custo: 10, recarga: 30 };
const GOLPES_PADRAO = {
  agarrar_golpe: { nome: 'Joelhada', anim: 'agarrar_golpe', inicio: 6, ativo: 4, recuperacao: 8, dano: 22, empurrao: 0, pausa: 4,
    ganhoChakra: 2, caixa: { x: 0, largura: 40, profundidade: 14, alturaMax: 60 } },
  arremessar: { nome: 'Arremesso', anim: 'arremessar', inicio: 10, ativo: 2, recuperacao: 10, dano: 0 },
  // Ataque do pulo longo (NTSD dash_attack): voadora dupla. Tira de 6 quadros a 12 fps (5 quadros do jogo cada): 0–1 encolhe, 2–4 pernas à frente, 5 recolhe.
  aereo_longo: { nome: 'Voadora dupla', anim: 'pulo_longo_ataque', inicio: 10, ativo: 15, recuperacao: 5, dano: 60, derruba: true, empurrao: 24, pausa: 6, tremor: 0.006,
    caixa: { x: 4, largura: 54, alturaMax: 80 } },
  // Movimentos do NTSD (2026-12-03). Soco e giro no ar, bote e giro baixo (estes dois saem depois do ataque2). Só o controle do jogador os chama:
  // IA e testes sem contexto continuam usando 'aereo' e o combo ataque1→2→3. Personagens sobrescrevem em def.golpes.
  aereo_soco: { nome: 'Soco no ar', anim: 'aereo_soco', inicio: 5, ativo: 8, recuperacao: 6, dano: 45, empurrao: 8, pausa: 4, atordoamento: 18,
    caixa: { x: 8, largura: 30, profundidade: 14, alturaMax: 72 } },
  giro_ar: { nome: 'Giro no ar', anim: 'giro_ar', inicio: 3, ativo: 14, recuperacao: 6, dano: 35, derruba: true, empurrao: 14, pausa: 5, tremor: 0.004,
    caixa: { x: -12, largura: 56, profundidade: 16, alturaMax: 70 } },
  bote: { nome: 'Bote', anim: 'bote', inicio: 7, ativo: 8, recuperacao: 12, dano: 40, derruba: true, empurrao: 22, pausa: 6, tremor: 0.005, avanco: 46,
    caixa: { x: 6, largura: 48, profundidade: 16, alturaMax: 60 } },
  giro_baixo: { nome: 'Giro baixo', anim: 'giro_baixo', inicio: 8, ativo: 10, recuperacao: 12, dano: 38, derruba: true, empurrao: 18, pausa: 6, tremor: 0.005, avanco: 30,
    caixa: { x: -14, largura: 72, profundidade: 20, alturaMax: 30 } },
  // Lado + Ataque depois do ataque2 (2026-12-06, pedido do usuário: um golpe próprio por direção). Trás segurado vira o lutador antes. Chute pesado que joga longe.
  chute_forte: { nome: 'Chute forte', anim: 'chute_forte', inicio: 9, ativo: 6, recuperacao: 14, dano: 42, derruba: true, empurrao: 40, pausa: 7, tremor: 0.006, avanco: 24,
    caixa: { x: 10, largura: 50, profundidade: 16, alturaMax: 70 } },
};
// Itens (ver Itens.js): 'leve' vira Projetil, 'pesado' é arremessado em arco, 'arma' reforça o ataque1.
// Pulo na parede (NTSD "tree_jump"): impulso para longe do limite horizontal; embalo = fração da velocidade da corrida.
const PULO_PAREDE = { vz: 0.9, vel: 1.6, margem: 3 };
const ITEM = { alcanceX: 20, alcanceY: 10, quadrosPegar: 10, velPesado: 0.55, armaDano: 1.4, armaAlcance: 8 };

const ESTADOS_OCUPADO = ['golpe', 'dano', 'caido', 'recuperar', 'pouso', 'levantando', 'ko', 'defesa_quebrada', 'agarrar', 'agarrado',
  'pegar', 'cansado', 'shunshin', 'vitoria', 'montado', 'preso', 'transicao'];
// Estados em que a animação de entrada/saída de forma pode tocar (transicao: prende o lutador por quadrosEntrada/quadrosSaida).
const ESTADOS_TRANSICAO = ['parado', 'andar', 'correr', 'frear', 'defesa', 'carregar', 'pouso', 'transicao'];

export class Lutador {
  /**
   * @param {Phaser.Scene} scene  cena da fase
   * @param {object} def          definição mesclada do personagem (Dados.personagem)
   * @param {object} op           { x, y, equipe:'jogador'|'inimigo', indice, chefe, lado }
   */
  constructor(scene, def, op) {
    if (op.chefe && def.comoChefe) def = mesclarComoChefe(def);   // Lote 20: o chefe usa a versão `comoChefe` da ficha (vida, IA, golpes com aviso, forma disfarce)
    this.scene = scene;
    this.def = def;
    this.defBase = def;   // definição sem modos ativos (o `def` derivado é sempre objeto novo; nunca escrever no cache de Dados)
    this.formaRegen = 0;
    this.status = new StatusLutador(this);   // status de combate (Status.js); objetos de cenário não têm este campo e ignoram status
    this.modos = new ModosLutador(this);   // amplificações, formas e secretos (Modos.js); o parser I+O chama modos.ativar(id)
    this.id = def.id;
    // Skin (roupa): só jogador. op.skin manda; sem ele lê Save.skinDe(id). `arte` = prefixo das texturas/anims do corpo ("<id>" ou "<id>@<skin>").
    // em rede, a skin de cada jogador vem da ficha da partida (igual em todas as telas), não do save local
    const ficha = op.equipe === 'jogador' ? scene.registry.get('partida')?.ficha.jogadores[op.indice] : null;
    const skin = op.skin !== undefined ? op.skin : ficha ? (ficha.skins?.[def.id] ?? null) : (op.equipe === 'jogador' ? Save.skinDe(def.id) : null);
    this.arte = skin && scene.anims.exists(`${def.id}@${skin}:parado`) ? `${def.id}@${skin}` : def.id;
    this.equipe = op.equipe;
    this.indice = op.indice ?? -1;
    this.chefe = !!op.chefe;
    this.x = op.x; this.y = op.y; this.z = 0; this.vz = 0;
    this.olhar = op.olhar ?? 1;

    const a = def.atributos;
    if (op.grupoVida) instalarAcessores(this, op.grupoVida);   // D6.8: vida/chakra são do grupo (os valores iniciais já vêm nele)
    else {
      this.vidaMax = Math.round(a.vida * (op.multVida ?? 1));
      this.vida = this.vidaMax;
      this.chakraMax = a.chakra;
      this.chakra = Math.round(a.chakra * 0.5);
    }

    this.estado = 'parado';
    this.quadros = 0;          // quadros (60 Hz) no estado atual
    this.golpe = null;         // golpe em execução
    this.acertou = new Set();  // alvos já atingidos neste golpe
    this.filaAtaque = false;   // apertou ataque durante o golpe (encadear combo)
    this.combo = 0; this.tempoCombo = 0;
    this.invencivel = 0;
    this.removido = false;
    this.congelado = 0;        // quadros restantes de pausa de impacto (lógica parada, só desenha)
    this.relogio = 0;          // quadros reais desde que nasceu (não para na pausa)
    this.defesaApertada = -999; // quando (relogio) o botão de defesa foi apertado por último
    this.segurandoDefesa = false;
    this.kawarimiRecarga = 0;
    this.ultimaDefesa = false; // o último golpe recebido foi defendido?
    this.projeteis = [];
    this.projDisparado = true;
    this.desgaste = 0;         // 0 limpo, 1 sujo, 2 machucado (ver Desgaste.js)
    this.animAtual = null;     // nome base da animação pedida por último (sem desgaste)
    this.guardaMax = a.guarda ?? 100;
    this.guarda = this.guardaMax;   // defesa quebrada: cada golpe defendido gasta o dano bruto; <= 0 quebra
    this.longo = false;        // pulo longo (saindo da corrida): mantém vxAr no ar
    this.vxAr = 0;
    this.deBrucos = false;     // caiu por golpe pelas costas
    this.dirQueda = -this.olhar;   // sentido em que desliza ao cair
    this.ultimoAtacante = null;    // { x, y, olhar } do último golpe sofrido (Kawarimi pelo Pulo)
    this.agarrado = null;      // quem EU estou segurando (estado 'agarrar')
    this.agarrador = null;     // quem está me segurando (estado 'agarrado')
    this.tempoAgarre = 0; this.golpesAgarre = 0; this.recargaAgarre = 0;
    this.lancado = null;       // arremesso em andamento (vítima)
    this.item = null;          // ItemChao na mão
    this.shunRecarga = 0;
    this.puloParedeUsado = false;   // no máximo 1 pulo na parede por pulo
    this.giroArUsado = false;       // no máximo 1 giro no ar por pulo
    this.filaCtx = null;            // direção segurada no Ataque que entrou na fila do combo (ver proximoDoCombo)
    this.fogo = 0;             // quadros restantes de "queimando"
    this.venceu = false; this.tocouVitoria = false;
    this.alvosCache = [];
    this.copia = null;         // Kakashi (Ninja Copiador): { golpe, nome, acrescimo } guardado pela defesa precisa; I+L usa uma vez

    this.sombra = scene.add.ellipse(this.x, this.y, 34, 9, 0x000000, 0.35).setDepth(PROF.CHAO + 1);
    const folhaParado = def.animacoes?.parado?.folha;
    const texParado = [this.arte, this.id].map((p) => `${p}:${folhaParado}`).find((k) => scene.textures.exists(k));
    if (folhaParado && texParado) {
      this.corpo = scene.add.sprite(this.x, this.y, texParado);
      this.corpo.setOrigin(def.desenho?.origemX ?? 0.5, def.desenho?.origemY ?? 1).setScale(def.desenho?.escala ?? 1);
      this.temSprite = true;
      aplicarSegurar(scene, def);
      if (this.arte !== this.id) aplicarSegurar(scene, def, '', this.arte);
    } else {
      const cor = Phaser.Display.Color.HexStringToColor(def.cor || '#888888').color;
      this.corpo = scene.add.rectangle(this.x, this.y, 22, def.tipo === 'chefe' || this.chefe ? 64 : 54, cor).setOrigin(0.5, 1);
      this.corpo.setStrokeStyle(1, 0x000000);
      this.rotulo = scene.add.text(this.x, this.y, def.nomeCurto || def.nome, { ...FONTE, fontSize: '8px' }).setOrigin(0.5, 1);
      this.temSprite = false;
    }
    this.tocar('parado');
    if (this.equipe === 'jogador') {        // vitória: quem está vivo comemora quando a fase termina com vitória
      this.aoFim = (e) => {
        this.projeteis.forEach((p) => p.aoFimFase?.());   // invocação em andamento: devolve o dono ao chão
        this.limparCombate('fim');                        // fim de fase: nada (forma, status, entidades) atravessa a vitória/derrota
        if (!e?.vitoria) return;
        this.venceu = true;
        // A cena para de atualizar os lutadores quando a fase encerra: quem está de pé comemora já (no chão).
        if (this.vivo && !this.tocouVitoria && !['caido', 'levantando', 'recuperar', 'agarrado', 'ko'].includes(this.estado)) {
          this.tocouVitoria = true;
          this.soltarAgarrado?.();
          this.z = 0; this.vz = 0; this.golpe = null;
          this.mudar('vitoria');
          this.desenhar();
        }
      };
      bus.on(EV.FIM, this.aoFim);
      scene.events.once('shutdown', () => bus.off(EV.FIM, this.aoFim));
    }
  }

  get vivo() { return this.estado !== 'ko'; }
  get noChao() { return this.z <= 0; }
  get ocupado() { return ESTADOS_OCUPADO.includes(this.estado); }
  // `cancelaGolpes: true` no modo (Borboleta do Chōji): na recuperação de um golpe, no chão, aceita uma sequência/golpe novo (cancelamento livre)
  get cancelavel() {
    const g = this.golpe;
    return this.estado === 'golpe' && !!g && this.noChao && !!this.modos?.campo?.('cancelaGolpes') && this.quadros >= g.inicio + g.ativo;
  }

  // Toca a animação pelo nome do estado. Com vida baixa o "parado" vira "parado_ferido" (se existir)
  // e, conforme o desgaste, usa a cópia suja da folha. manterQuadro: troca de versão sem reiniciar o ciclo.
  tocar(nomeAnim, manterQuadro = false) {
    if (!this.temSprite || !this.corpo?.anims) return;   // corpo já destruído (fim de fase com alvo preso)
    if (this.voando && ['parado', 'andar', 'correr', 'frear'].includes(nomeAnim)) nomeAnim = 'voo';   // Eclipse: parado e andando no ar usam a mesma tira
    this.animAtual = nomeAnim;
    const idle = () => (this.forma ? 'parado' : animIdle(this.scene, this.def, this.vida, this.vidaMax));   // transformado não usa a guarda ferida
    let nome = nomeAnim === 'parado' ? idle() : nomeAnim;
    const exa = ['parado', 'andar', 'correr'].includes(nomeAnim) && exausto(this);   // exaustão do Juventude Sem Limites: tira própria (p5_exausto) ou 'cansado'
    if (exa) nome = exa.anim && this.scene.anims.exists(this.ak(exa.anim)) ? exa.anim : 'cansado';
    const troca = this.modos?.campo?.('trocaAnims')?.[nome];   // `trocaAnims` do modo (Shikyaku do Kiba: parado → parado_fera)
    if (troca && this.scene.anims.exists(this.ak(troca))) nome = troca;
    if (this.formaTemAnim(nome)) nome = `${this.prefixoTira}${nome}`;   // tira própria da transformação (antes dos substitutos)
    else {
      // sem a animação pedida usa o substituto de FALLBACK_ANIM (até 3 saltos); sem nada, mantém a que está tocando
      for (let i = 0; i < 3 && !this.scene.anims.exists(this.ak(nome)) && FALLBACK_ANIM[nome]; i++) nome = FALLBACK_ANIM[nome];
      if (!this.scene.anims.exists(this.ak(nome))) return;
      if (nome === 'parado' && nomeAnim !== 'parado') nome = idle();
      if (this.formaTemAnim(nome)) nome = `${this.prefixoTira}${nome}`;
    }
    // Guarda de pouca vida: quem chega de outra pose toca antes "ferido_entra" (a guarda afunda para a base baixa) e emenda no laço.
    const atual = (this.corpo.anims.currentAnim?.key || '').split(':')[1]?.split('#')[0];
    // Saída suave: quem volta para a guarda vindo de uma animação que tem "<anim>_sai" toca primeiro essa saída (quadros de volta à
    // guarda) e só depois o laço. É só desenho: o estado já é 'parado' e qualquer comando interrompe.
    if (nomeAnim === 'parado' && atual) {
      const emSaida = atual.endsWith('_sai');
      if (emSaida && this.corpo.anims.isPlaying) return;
      if (!emSaida && !manterQuadro && atual !== 'ferido_entra' && this.scene.anims.exists(this.ak(`${atual}_sai`))) {
        const sai = chaveAnim(this.scene, this.def, `${atual}_sai`, this.desgaste, this.arte);
        if (this.aoSair) this.corpo.off('animationcomplete', this.aoSair);
        this.aoSair = (anim) => { if (anim.key === sai && this.corpo.anims.currentAnim?.key === sai && this.animAtual === 'parado') this.tocar('parado'); };
        this.corpo.on('animationcomplete', this.aoSair);
        this.corpo.play(sai);
        if (this.congelado > 0) this.corpo.anims.pause();
        return;
      }
    }
    if (nome === 'parado_ferido' && atual !== 'parado_ferido' && atual !== 'ferido_entra' && this.scene.anims.exists(this.ak('ferido_entra'))) {
      const entra = chaveAnim(this.scene, this.def, 'ferido_entra', this.desgaste, this.arte);
      const laco = chaveAnim(this.scene, this.def, 'parado_ferido', this.desgaste, this.arte);
      if (this.aoEntrarFerido) this.corpo.off('animationcomplete', this.aoEntrarFerido);
      this.aoEntrarFerido = (anim) => { if (anim.key === entra && this.corpo.anims.currentAnim?.key === entra) this.corpo.play(laco); };
      this.corpo.on('animationcomplete', this.aoEntrarFerido);
      this.corpo.play(entra);
      if (this.congelado > 0) this.corpo.anims.pause();
      return;
    }
    if (nome === 'parado_ferido' && atual === 'ferido_entra') return;      // a entrada ainda está tocando: deixa terminar
    // forma com `semDesgaste` (Borboleta do Chōji): suas tiras (prefixo, inclusive entrada e fim) ficam sempre limpas
    const limpa = Object.values(this.def.transformacoes || {}).some(f => f?.semDesgaste && ((f.prefixo && nome.startsWith(f.prefixo)) || nome === f.animEntrada || nome === f.animSaida));   // entrada/fim sem prefixo (Kimimaro 'transformar') também limpos
    const chave = chaveAnim(this.scene, this.def, nome, limpa ? 0 : this.desgaste, this.arte);
    if (this.corpo.anims.currentAnim?.key !== chave) {
      const antes = this.corpo.anims.currentAnim;
      const idx = manterQuadro && antes ? this.corpo.anims.currentFrame?.index ?? 1 : 1;
      const mesmaBase = antes && antes.key.split('#')[0] === chave.split('#')[0];
      this.corpo.play(mesmaBase && manterQuadro ? { key: chave, startFrame: Math.max(0, idx - 1) } : chave);
    }
    if (this.congelado > 0) this.corpo.anims.pause();
  }

  // Confere a vida: muda o nível de desgaste e/ou o idle de ferido sem reiniciar a animação.
  atualizarDesgaste() {
    if (!this.temSprite) return;
    const n = nivelPorVida(this.def, this.vida, this.vidaMax);
    const idleMudou = this.animAtual === 'parado'
      && this.corpo.anims.currentAnim?.key.split('#')[0] !== chaveAnim(this.scene, this.def, animIdle(this.scene, this.def, this.vida, this.vidaMax), 0, this.arte);
    if (n === this.desgaste && !idleMudou) return;
    this.desgaste = n;
    if (this.animAtual) this.tocar(this.animAtual, true);
  }

  /** Pausa de impacto: congela a lógica (e a animação) por n quadros; só aumenta, nunca diminui. */
  aplicarPausa(n) {
    n = pausaAjustada(n);
    if (!(n > this.congelado)) return;
    this.congelado = n;
    if (this.temSprite && this.corpo.anims.isPlaying) this.corpo.anims.pause();
  }

  mudar(estado, anim = estado) {
    this.tonto = false;
    if (estado !== 'golpe') { this.vxGolpe = 0; this.mergulho = null; }            // embalo do `salto` do golpe e mergulho do golpe
    if (estado !== 'transicao') this.transicaoProx = null;   // segunda tira de entrada só emenda se nada interrompeu
    if (estado !== 'golpe') this.corridaAtiva = null;   // Rasengan correndo: qualquer mudança de estado cancela
    if (estado !== 'golpe' && this.cargaAtiva) { this.cargaAtiva = false; this.corpo?.anims?.resume?.(); }   // carga segurada: idem
    if (this.fxTonto) { this.fxTonto.destroy(); this.fxTonto = null; }
    if (this.item?.tipo === 'pesado' && anim === estado && (estado === 'parado' || estado === 'andar')) anim = estado === 'parado' ? 'carregar_item_parado' : 'carregar_item';
    this.estado = estado;
    this.quadros = 0;
    this.tocar(anim);
    if (estado === 'vitoria') this.tocarFxVitoria(); else if (this.fxVitoria) { this.fxVitoria.destroy(); this.fxVitoria = null; }
  }

  // `fxVitoria: { chave, y?, escala?, atras? }` (data/golpes/<id>.json; Gaara: fx:areia_redemoinho): folha em laço nos pés enquanto comemora.
  // `atras: true` = atrás do corpo. Sem a folha não faz nada.
  tocarFxVitoria() {
    const v = this.def.fxVitoria;
    if (!v?.chave || this.fxVitoria?.active) return;
    this.fxVitoria = tocarFx(this.scene, v.chave, this.x, this.y - (v.y ?? 0), { laco: true, ancora: 'base', escala: v.escala,
      depth: v.atras ? PROF.LUTADORES + this.y - 0.5 : PROF.LUTADORES + this.y + 0.5 });
  }

  // ---------- comandos (chamados pelo controle do jogador ou pela IA) ----------
  mover(dx, dy, correndo, dt) {
    if (this.estado === 'golpe' && this.corridaAtiva) { this.y += dy * this.def.atributos.velocidade * 0.6 * dt; return; }   // Rasengan correndo: só a profundidade
    if (this.estado === 'golpe' && this.nikudan?.vivo) { this.nikudan.dx = dx; this.nikudan.dy = dy; return; }   // Nikudan do Chōji: a direção guia a bola
    if (this.estado === 'frear' && !dx && !dy) return;      // deslizando: segue o freio
    if (this.ocupado || this.estado === 'defesa' || this.estado === 'carregar') return;
    const pesado = this.item?.tipo === 'pesado';
    const voo = this.voando ? this.modos.voo() : null;   // Eclipse da Maldição: anda livre no ar, sem correr
    const exa = exausto(this);   // exaustão (fim do Juventude Sem Limites): sem correr e mais devagar
    if (pesado || voo || exa) correndo = false;
    if (this.estado === 'correr' && !dx && !dy && this.noChao) { this.iniciarFreio(); return; }
    const a = this.def.atributos;
    const vel = a.velocidade * (correndo ? 1.9 * (this.def.buffs?.corrida ?? 1) : 1) * (pesado ? ITEM.velPesado : 1) * this.status.multMovimento() * (voo?.velocidade ?? 1) * (exa ? exa.movimento ?? 0.5 : 1);   // `buffs.corrida`: só a corrida (Quinto Portão do Lee)
    if (!(this.longo && !this.noChao)) this.x += dx * vel * dt;   // pulo longo: o embalo (vxAr) manda no eixo x
    this.y += dy * vel * 0.6 * dt;
    if (dx) this.olhar = Math.sign(dx);
    if (dx && dx === this.olhar && this.noChao && (this.estado === 'parado' || this.estado === 'andar') && this.tentarAgarrar()) return;
    if ((this.noChao || voo) && this.estado !== 'pulo') {
      const novo = dx || dy ? (correndo ? 'correr' : 'andar') : 'parado';
      if (novo !== this.estado) this.mudar(novo);
    }
  }

  // Limites horizontais onde a StageScene barra o jogador (borda da câmera ± 12 e chao.xMin/xMax). Inimigos: sem limite.
  limitesX() {
    let lo = -Infinity, hi = Infinity;
    if (this.equipe === 'jogador') {
      const ch = this.scene.chao, cam = this.scene.cameras?.main;
      if (cam) { lo = cam.scrollX + 12; hi = cam.scrollX + cam.width - 12; }
      lo = Math.max(lo, ch?.xMin ?? -Infinity); hi = Math.min(hi, ch?.xMax ?? Infinity);
    }
    return [lo, hi];
  }

  ganharChakra(n) {
    if (!(n > 0) || !this.vivo) return;
    this.chakra = Math.min(this.chakraMax, this.chakra + n);
    this.emitirChakra();
  }

  // Frear (NTSD "stop_running"): soltou a direção correndo -> desliza uns quadros; ataque/pulo/defesa cancelam.
  iniciarFreio() {
    this.vxFreio = this.olhar * this.def.atributos.velocidade * 1.9;
    this.mudar('frear');
    this.poeira();
  }

  // Carregar chakra: parado e vulnerável, recupera chakra rápido. Devolve true se começou.
  carregar(segurando) {
    if (segurando) {
      if (this.modos.bloqueia('chakra')) { if (this.estado !== 'carregar') this.modos.dica('Chakra bloqueado!'); return false; }
      if (this.estado === 'carregar') return true;
      if (this.ocupado || !this.noChao) return false;
      if (this.chakra >= this.chakraMax) { this.modos.aoEncherCarga(); return false; }   // já cheio: o Susanoo sobe na hora
      this.mudar('carregar');
      return true;
    }
    if (this.estado === 'carregar') this.mudar('parado');
    return false;
  }

  transformar(id, t) {
    this.forma = { id, ...t, prefixo: t.prefixo ?? `${id}_` };
    this.recalcularDef();
    this.formaQ = Math.round((t.duracao ?? 15) * QPS);
    this.formaRegen = 0;
    const quieto = !!t.silenciosa;   // forma sem efeitos (disfarce do Orochimaru): sem manto, brilho, tremor nem dica
    if (t.chakraCheio !== false) { this.chakra = this.chakraMax; this.emitirChakra(); }
    this.invencivel = Math.max(this.invencivel, t.invencivelEntrada ?? 30);
    const fxAtivar = temFx(this.scene, 'fx:manto_ativar') ? 'fx:manto_ativar' : 'fx:carga_kyuubi';   // folha própria (prompt 58) ou a da Kyuubi
    this.corFlama = t.fx === null && t.cor ? t.cor : null;   // `fx: null`: sem a folha do Manto; labaredas em código na `cor` da forma (Selo 2)
    // `fxEntrada` (Quinto Portão do Lee: "fx:lee_portoes_ativar"): folha própria da entrada, nos pés e atrás do corpo, no lugar do manto_ativar e das labaredas
    const fxEntrada = t.fxEntrada && temFx(this.scene, t.fxEntrada) ? t.fxEntrada : null;
    const semAura = t.aura === false;   // `aura: false` (Selo 1, 2026-12-15: "no anime não tem"): sem labaredas na entrada e sem contorno brilhante; `aura: <n>` = força do contorno
    this.kyuubiFx = quieto || semAura || (fxEntrada || t.fx !== null) && tocarFx(this.scene, fxEntrada || fxAtivar, this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y - 0.5 }) ? 0 : 18;
    if (!quieto && !semAura && this.temSprite && this.corpo.preFX && !this.formaBrilho) {
      this.formaBrilho = this.corpo.preFX.addGlow(Phaser.Display.Color.HexStringToColor(t.cor || '#ff3a1a').color, typeof t.aura === 'number' ? t.aura : 3, 0, false, 0.1, 10);
    }
    if (t.animEntrada && !t.semTransicao && this.noChao && ESTADOS_TRANSICAO.includes(this.estado)) {   // "animEntrada" (ex. transformar -> k1_transformar): preso até o fim
      this.transicaoDur = t.quadrosEntrada ?? 30; this.mudar('transicao', t.animEntrada);
      // `animEntrada2` (2026-12-16, Selo 2 do Sakon: transformar -> selo2_separacao): segunda tira de entrada emendada no fim da primeira
      this.transicaoProx = t.animEntrada2 ? { anim: t.animEntrada2, dur: t.quadrosEntrada2 ?? 30 } : null;
    } else this.mudar('parado');
    if (t.dupla) iniciarDupla(this, { ...t, id });   // Selo 2 do Sakon: o Ukon se separa e luta junto (TecnicasSakon.js)
    if (!quieto) tremer(this.scene, 220, 0.01);
    if (this.equipe === 'jogador' && !quieto) bus.emit(EV.DICA, { texto: `${t.nome || 'Transformação'}!`, segundos: 1.2, indice: this.indice });
  }

  destransformar(silencio = false) {   // silencio (troca de parte/destruir): sem FX, sem dica, sem mexer no corpo
    if (!this.forma) return;
    const f = this.forma;
    this.forma = null; this.formaQ = 0;
    this.recalcularDef();
    this.modos.emitirForma('forma', f.id, f.nome, 0, 0);
    if (this.fxManto) { this.fxManto.destroy(); this.fxManto = null; }
    if (!silencio && f.fx !== null) tocarFx(this.scene, 'fx:manto_fim', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 0.5 });   // prompt 62 (sem a folha, nada)
    if (this.formaBrilho) { if (this.corpo?.active) this.corpo.preFX?.remove(this.formaBrilho); this.formaBrilho = null; }
    this.caudaSpr?.setVisible(false);
    if (silencio) return;
    if (this.tingido && !(this.fogo > 0)) { this.corpo.clearTint(); this.tingido = false; }
    if (f.animSaida && !f.semTransicao && this.vivo && this.noChao && ESTADOS_TRANSICAO.includes(this.estado)) {   // "animSaida": nome completo (forma já é null, sem prefixo)
      this.transicaoDur = f.quadrosSaida ?? 30; this.mudar('transicao', f.animSaida);
    } else if (this.animAtual) this.tocar(this.animAtual, true);
    if (f.exaustao && this.vivo) { exaurir(this, f.exaustao); if (this.estado === 'parado' || this.estado === 'andar') this.tocar(this.estado, true); }   // `exaustao` na forma (Borboleta do Chōji): 5 s cansado
    if (this.equipe === 'jogador' && this.vivo) bus.emit(EV.DICA, { texto: f.dicaFim ?? 'O chakra da raposa se apagou', segundos: 0.9, indice: this.indice });
  }

  // D7.1: ponto único de limpeza. motivo: 'morte' | 'fim' | 'troca' | 'destruir'. Encerra secreto, forma e amplificações (def volta a
  // defBase), limpa status, destrói entidades (clones, invocações, marionetes) e zera carga/corrida. 'troca' e 'destruir' ficam
  // em silêncio (sem FX nem dica). `usados`, recargas e permanentes só atravessam a troca de parte via modos.exportar()/importar().
  limparCombate(motivo) {
    const quieto = motivo === 'troca' || motivo === 'destruir';
    desligarPassiva(this, quieto);
    this.rajada = null;
    limparAviso(this);   // aviso no chão do golpe do chefe (Lote 20)
    fimSopro(this);   // corrente do Zaku (Lote 17): some na morte, troca de parte e destruir
    limparKin(this);  // imagens de golpe e prisão em curso da Kin (Lote 18); sinos e fios são `entidade` (destruídos abaixo)
    limparFloresta(this, quieto);   // clones de ilusão (Lote 22); a teia é `entidade`
    limparKakashi(this);   // cabo, monte de terra do enterrado (Lote 21); clone explosivo, cães e vórtice são `entidade`
    this.modos.encerrarTudo(quieto);
    fimTsukuyomi(this); fimSusanoo(this, quieto);   // Itachi: mundo do Tsukuyomi e a camada do Susanoo
    this.status.limpar(null, quieto);
    this.marcas?.clear();
    if (this.projeteis.some((p) => p.entidade)) {
      for (const p of this.projeteis) if (p.entidade) p.destruir();
      this.projeteis = this.projeteis.filter((p) => !p.entidade);
    }
    this.cargaAtiva = false; this.cargaNivel = 0; this.corridaAtiva = null;
    if (this.fxAura) { this.fxAura.destroy(); this.fxAura = null; }   // aura em folha do modo (fxAura)
    this.brilhoFx?.destroy(); this.brilhoFx = null;                   // brilho em folha da mão (brilho.sprite)
    this.olhoFx?.destroy(); this.olhoFx = null;                       // olho do Sharingan/Mangekyō em folha (def.olhos)
    if (!quieto) this.kyuubiFx = 0;
  }

  // Deriva `def` de `defBase` + forma + buffs dos modos ativos (D3.5/D3.6). Nada ativo: def = defBase. Sempre objeto novo (D7.5).
  recalcularDef() {
    const base = this.defBase, b = this.modos.buffs(), m = this.forma?.atributos, est = this.modos.estado()?.modo;
    // `golpes` numa amplificação (Chakra da Kyūbi do Naruto: combo de 5): por cima dos normais, só sem forma (a forma já tem os dela)
    const ampG = !this.forma ? this.modos.amp?.modo.golpes ?? [...this.modos.perm].reverse().find((x) => x.modo.golpes)?.modo.golpes : null;   // permanente (Pesos do Lee, 2026-12-15) vale quando não há temporária com golpes
    if (!this.forma && !est && !ampG && !Object.keys(b).length) { this.def = base; return; }
    const a = base.atributos, sl = b.salto ?? 1;
    this.def = { ...base, buffs: b,
      atributos: { ...a, ataque: a.ataque * (m?.ataque ?? 1), velocidade: a.velocidade * (m?.velocidade ?? 1) * (b.movimento ?? 1),
        defesa: ((a.defesa || 0) + (m?.defesa ?? 0)) * (b.defesa ?? 1), ...(sl !== 1 ? { pulo: (a.pulo ?? 420) * sl } : {}) },
      golpes: this.forma || est || ampG ? golpesDaForma(this.forma ? golpesDaForma(base.golpes, this.forma.golpes) : ampG ? golpesDaForma(base.golpes, ampG) : base.golpes, est?.golpes) : base.golpes };   // secreto de estado por cima da forma (D3.5)
  }

  // A forma tem a tira própria desta animação? ("k1_" + nome)
  /** O golpe já pede a tira da forma pelo nome ("selo2_c2"): não é forma sem tira, não avermelha. */
  tiraDaForma(nome) { return !!this.forma && !!nome && nome.startsWith(this.forma.prefixo) && this.scene.anims.exists(this.ak(nome)); }
  formaTemAnim(nome) { const p = this.prefixoTira; return !!p && this.scene.anims.exists(this.ak(`${p}${nome}`)); }
  // prefixo das tiras próprias: o da forma; sem forma, o `prefixo` da amplificação temporária (Selo 1 do Sasuke: "selo1_", 2026-12-16)
  get prefixoTira() { return this.forma?.prefixo ?? this.modos?.amp?.modo?.prefixo ?? null; }
  // Chave da anim do corpo: a da skin (`this.arte`) se existir nela, senão a clássica `<id>:`.
  ak(nome) { return this.arte !== this.id && this.scene.anims.exists(`${this.arte}:${nome}`) ? `${this.arte}:${nome}` : `${this.id}:${nome}`; }

  // Recuperação no ar: só durante a queda (derrubado e ainda no ar), uma vez por queda, com vida.
  dispersarCorvos() { return dispersarCorvos(this); }   // caído + Defesa+Pulo com `def.dispersao` (Itachi; TecnicasItachi.js)

  recuperar() {
    const r = { ...RECUPERACAO, ...(this.def.recuperacao || {}) };
    if (this.estado !== 'caido' || this.lancado || this.vida <= 0 || this.z <= r.alturaMin || this.quadros < r.minQuadros) return false;
    this.deBrucos = false;
    this.vz = Math.max(this.vz, r.impulso);           // um impulso para dar tempo da cambalhota
    this.invencivel = Math.max(this.invencivel, r.invencivel);
    this.riscos = tocarFx(this.scene, 'fx:riscos', this.x, this.y - this.z - 40, { flipX: this.olhar < 0 }) ? 0 : 8;   // folha ou riscos em código
    this.mudar('recuperar');
    if (this.equipe === 'jogador') bus.emit(EV.DICA, { texto: 'Recuperou!', segundos: 0.5, indice: this.indice });
    return true;
  }

  pular(dx = 0) {
    if (this.voando) return void this.dashVoo();   // Eclipse: o Pulo vira um avanço rápido no ar
    if (this.estado === 'golpe' && this.corridaAtiva) return void (this.corridaAtiva.estocar = true);   // Pulo de novo = estocada do Rasengan
    if (this.estado === 'golpe' && this.nikudan?.vivo) return void (this.nikudan.parar = true);   // Nikudan do Chōji: Pulo para a bola
    if (this.estado === 'agarrar') return void this.arremessar(dx || this.olhar);   // Pulo agarrando = arremessar
    if (this.ocupado || !this.noChao || this.estado === 'carregar' || this.item?.tipo === 'pesado') return;
    const longo = this.estado === 'correr';       // pulo longo (NTSD "dash"): mantém a velocidade da corrida no ar
    this.longo = longo;
    this.puloParedeUsado = false; this.giroArUsado = false;
    this.vxAr = longo ? this.olhar * this.def.atributos.velocidade * PULO_LONGO.vel : 0;
    this.vz = (this.def.atributos.pulo ?? 420) * (longo ? PULO_LONGO.vz : 1);
    this.z = 0.01;
    this.mudar('pulo', longo ? 'pulo_longo' : 'pulo');
  }

  // Pulo na parede (NTSD "tree_jump"): no ar, em 'pulo', encostado no limite horizontal -> impulso para longe dele. 1 por pulo.
  puloParede() {
    if (this.estado !== 'pulo' || this.noChao || this.puloParedeUsado || this.item?.tipo === 'pesado') return false;
    const [lo, hi] = this.limitesX();
    const dir = this.x <= lo + PULO_PAREDE.margem ? 1 : this.x >= hi - PULO_PAREDE.margem ? -1 : 0;
    if (!dir) return false;
    this.puloParedeUsado = true;
    const apoio = dir > 0 ? lo : hi;
    this.vz = (this.def.atributos.pulo ?? 420) * PULO_PAREDE.vz;
    this.longo = true;                                   // reaproveita o embalo do pulo longo (vxAr manda no eixo x)
    this.vxAr = dir * this.def.atributos.velocidade * PULO_PAREDE.vel;
    this.olhar = dir;
    this.quadros = 0;
    this.tocar('pulo_parede');
    // poeira no ponto de apoio: folha ou 3 farelos provisórios
    const yp = this.y - this.z - 6;
    if (!tocarFx(this.scene, 'fx:poeira', apoio, yp, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1, flipX: dir < 0 })) {
      for (let i = 0; i < 3; i++) {
        const c = this.scene.add.circle(apoio, yp - i * 4, 3 + i, 0xd9cfae, 0.9).setDepth(PROF.EFEITOS);
        this.scene.tweens.add({ targets: c, x: apoio + dir * (8 + i * 6), y: yp - i * 4 + 6, alpha: 0, scale: 1.8, duration: 260, onComplete: () => c.destroy() });
      }
    }
    return true;
  }

  // Desfaz um pulo recém-começado (Ataque+Pulo juntos viram o especial). Só nos primeiros quadros e perto do chão.
  cancelarPulo() {
    if (this.estado !== 'pulo' || this.quadros > 4 || this.z > 40) return false;   // vale também para o pulo longo (Rendan correndo)
    this.z = 0; this.vz = 0; this.longo = false; this.vxAr = 0;
    this.mudar('parado');
    return true;
  }

  // dx = direção segurada pelo jogador (só importa agarrando: direção + Ataque = arremessar).
  // ctx = { dirH, dirV } direção segurada (-1/0/1) e SÓ o ControleJogador passa. Sem ctx (IA, testes antigos) nada muda:
  // o ar sai 'aereo' e o combo vai sempre ao 'proximo'. Com ctx: Ataque parado no pulo normal = soco no ar; Ataque de novo no ar = giro;
  // depois do ataque2, Cima = bote, Baixo = giro baixo e Lado = chute forte.
  atacar(dx = 0, ctx = null) {
    if (this.estado === 'agarrar') return dx ? void this.arremessar(dx) : void this.golpeAgarre();
    if (this.estado === 'golpe') {
      if (this.corridaAtiva) this.corridaAtiva.estocar = true;
      else if (ctx && this.girarNoAr()) return;
      else { this.filaAtaque = true; this.filaCtx = ctx; }
      return;
    }
    if (this.ocupado) return;
    const soloLivre = this.noChao && (this.estado === 'parado' || this.estado === 'andar');
    if (this.item && soloLivre && this.item.tipo !== 'arma') return void this.usarItem();
    if (!this.item && soloLivre && this.equipe === 'jogador' && this.pegarItem()) return;
    if (!this.noChao && !this.voando) {                                           // (no voo do Eclipse o Ataque é o ataque1 local)
      if (this.item?.tipo === 'leve') return void this.usarItem(true);            // NTSD "sky_lgt_wp_thw": arremessa no ar
      if (this.item?.tipo === 'arma' && this.item.usos > 0) {                     // NTSD "jump_weapon_atck": corte de kunai no ar
        const base = this.def.golpes?.aereo || GOLPES_PADRAO.aereo;
        return this.usarGolpe('aereo', { ...this.golpeArma(base), anim: 'ataque_arma_ar' });
      }
      if (this.longo && (this.def.golpes?.aereo_longo || GOLPES_PADRAO.aereo_longo)) return this.usarGolpe('aereo_longo');   // NTSD dash_attack
      if (ctx && !this.longo && !this.item && ctx.dirV < 0) return this.usarGolpe('aereo_soco');   // pulo normal com CIMA segurado: soco no ar (sem direção continua a voadora)
      return this.usarGolpe('aereo');
    }
    if (this.estado === 'correr' && this.def.golpes.corrida) {
      if (this.item?.tipo === 'arma' && this.item.usos > 0) {                       // NTSD "run_weapon_atck": kunai correndo
        return this.usarGolpe('corrida', { ...this.golpeArma(this.def.golpes.corrida), anim: 'ataque_arma_corrida' });
      }
      return this.usarGolpe('corrida');
    }
    this.usarGolpe('ataque1');
  }

  // Ataque de novo durante o golpe aéreo (já na parte ativa): corpo em bola girando, uma vez por pulo. Só voadora/soco/voadora dupla de verdade
  // (não o corte de kunai nem o arremesso de item no ar).
  girarNoAr() {
    const g = this.golpe;
    if (!g || this.noChao || this.giroArUsado || this.item || g.projetil || g.anim === 'ataque_arma_ar') return false;
    if (!['aereo', 'aereo_soco', 'aereo_longo'].includes(g.nome) || this.quadros < g.inicio) return false;
    this.giroArUsado = true;
    return this.usarGolpe('giro_ar');
  }

  // Depois do ataque2, com o jogador segurando direção no Ataque que entrou na fila: Cima = bote, Baixo = giro baixo, Lado = chute forte
  // (Trás vira o lutador antes; vertical tem prioridade na diagonal), senão o 'proximo'.
  proximoDoCombo(g) {
    const c = this.filaCtx;
    if (c && this.equipe === 'jogador' && g.nome === 'ataque2') {
      if (c.dirV < 0) return 'bote';          // Cima + Ataque
      if (c.dirV > 0) return 'giro_baixo';    // Baixo + Ataque
      if (c.dirH) { this.olhar = Math.sign(c.dirH); return 'chute_forte'; }   // Frente ou Trás + Ataque
    }
    return g.proximo;
  }

  usarCopia() { return usarCopia(this); }   // Kakashi, I+L: dispara a cópia guardada (TecnicasKakashi.js)

  jutsu() {
    if (this.ocupado || this.item?.tipo === 'pesado') return;
    if (this.modos.bloqueia('jutsu')) { this.modos.dica('Jutsu bloqueado!'); return; }   // secreto de estado com bloqueia: ["jutsu"]
    this.usarGolpe('jutsu');
  }
  especial() {
    if (this.ocupado || this.item?.tipo === 'pesado') return;
    if (!this.modos.usarFinal('especial')) this.usarGolpe('especial');   // secreto de estado com final.noBotao: o botão dispara o golpe de saída
  }

  defender(segurando) {
    if (segurando && !this.segurandoDefesa) this.defesaApertada = this.relogio;   // borda: janela do Kawarimi
    this.segurandoDefesa = segurando;
    if (this.ocupado && this.estado !== 'defesa') return;
    if (segurando && this.item?.tipo === 'pesado') return;
    if (segurando && (this.noChao || this.voando) && this.estado !== 'defesa') this.mudar('defesa', this.voando ? 'voo_asas' : 'defesa');   // no voo: asas fechadas
    else if (!segurando && this.estado === 'defesa') this.mudar('parado');
    // NTSD "dash_defend": no pulo longo, segurar Defesa mostra a guarda no ar (e ela vale em receberGolpe); soltar volta ao desenho do pulo.
    if (this.guardaNoAr) this.tocar('defesa_ar');           // fallback: 'defesa'
    else if (this.estado === 'pulo' && this.animAtual === 'defesa_ar') this.tocar(this.longo ? 'pulo_longo' : 'pulo');
  }

  get guardaNoAr() { return this.estado === 'pulo' && this.longo && !this.noChao && !!this.segurandoDefesa && this.item?.tipo !== 'pesado'; }

  // Nome da animação que vai tocar de fato (com os substitutos de FALLBACK_ANIM), ou null se nada existe.
  resolverAnim(nome) {
    const exa = ['parado', 'andar', 'correr'].includes(nome) && exausto(this);   // exaustão: tira própria (p5_exausto) parado e andando; sem ela, 'cansado'
    if (exa) { if (exa.anim && this.scene.anims.exists(this.ak(exa.anim))) return this.ak(exa.anim); const c = this.resolverAnim('cansado'); if (c) return c; }
    if (this.formaTemAnim(nome)) return this.ak(`${this.prefixoTira}${nome}`);
    const sub = this.def?.substitutas;   // `substitutas { tira: outra }` no JSON do personagem: troca própria dele enquanto a tira não existe (vem antes da tabela geral)
    for (let i = 0; i < 4; i++) {
      if (this.scene.anims.exists(this.ak(nome))) return this.ak(nome);
      const prox = sub?.[nome] ?? FALLBACK_ANIM[nome];
      if (!prox) return null;
      nome = prox;
    }
    return null;
  }

  // Comando (Ataque / Pulo / Defesa) para a invocação em que o dono está montado. true se foi aceito.
  comandoMontado(tipo) {
    if (this.estado !== 'montado') return false;
    return !!this.projeteis.find((p) => p.comando)?.comando(tipo);
  }

  // Dá para pagar o golpe? (usado pelo controle antes de desfazer um pulo)
  podeUsar(nome) {
    if (nome === 'especial' && this.modos.temFinal('especial')) return true;
    const g = this.def.golpes?.[nome]; return !!g && !(this.modos.recargas.get(nome) > 0) && !this.status.bloqueia('golpe', g) && this.custoEfetivo(g) <= this.chakra;
  }
  // Custo cobrado (D3.11): custoChakra x buff "custo", arredondado.
  // Lote 23: `ia.custoChakra` (0..1) multiplica o custo SÓ do inimigo (o jogável ignora `ia`).
  custoEfetivo(g) { return Math.round((g.custoChakra || 0) * (this.def.buffs?.custo ?? 1) * (this.equipe === 'inimigo' ? (this.def.ia?.custoChakra ?? 1) : 1)); }

  // Efeitos do golpe na cor da amplificação (`corFx` { matiz, tint } no modo; Kyūbi do Naruto = vermelho): rastro, fxGolpe, fumaça,
  // faísca e poeira do acerto criados durante `fn` saem com essa cor (efeitos.aplicarCorFx lê `scene.corFx`).
  // Escala dos pontos fixos no corpo (x/y de fxGolpe, fxTira, saída de projétil, braço de chakra): afinados com o boneco em `escalaFx`
  // (padrão 1; topo de data/golpes/<id>.json), acompanham `desenho.escala` (altura do anime, 2026-12-15).
  kEsc() { return (this.def.desenho?.escala ?? 1) / (this.def.escalaFx ?? 1); }
  corFxAtiva() {
    const c = this.modos?.amp?.modo?.corFx ?? this.forma?.corFx;   // forma também tinge rastro/fumaça (Selo 2, 2026-12-15)
    if (!c) return null;
    if (this._corFxDe !== c) { this._corFxDe = c; this._corFx = { matiz: c.matiz ?? 0, cinza: !!c.cinza, brilho: c.brilho, tint: c.tint != null ? Phaser.Display.Color.HexStringToColor(c.tint).color : null }; }
    return this._corFx;
  }
  comCorFx(fn) {
    const c = this.corFxAtiva();
    if (!c || !this.scene) return fn();
    const ant = this.scene.corFx; this.scene.corFx = c;
    try { return fn(); } finally { this.scene.corFx = ant; }
  }

  usarGolpe(nome, over = null) { return this.comCorFx(() => this.usarGolpeCru(nome, over)); }
  usarGolpeCru(nome, over = null) {
    let g = over || this.def.golpes?.[nome] || GOLPES_PADRAO[nome];
    if (!g) return false;
    if (nome === 'ataque1' && this.item?.tipo === 'arma' && this.item.usos > 0) g = this.golpeArma(g);
    // Recarga por slot (D3.10): guardada na chave do golpe (a forma e o normal do mesmo slot dividem), junto das recargas dos modos
    if (this.modos.recargas.get(nome) > 0) {
      if (this.equipe === 'jogador') bus.emit(EV.DICA, { texto: 'Recarregando', segundos: 0.8, indice: this.indice });
      return false;
    }
    if (this.status.bloqueia('golpe', g)) { this.modos.dica('Chakra bloqueado!'); return false; }
    if (exausto(this) && !g.secretoId) { this.modos.dica('Exausto!'); return false; }   // exaustão do Juventude Sem Limites: sem golpes por 5 s   // status bloqueio_chakra: golpe com custo
    if (g.requerModo && this.equipe === 'jogador' && !g.requerModo.some((r) => this.modos.ativo(r))) { this.modos.dica(`Falta: ${this.modos.nomeDe(g.requerModo[0])}`); return false; }   // `requerModo` (Amaterasu: Mangekyō ligado); a IA não depende
    if (g.duplaDemonio && !prepararDuplaJogador(this, g)) return false;   // Gōzu e Meizu jogáveis: golpe em dupla sem o Meizu livre / sem alvo não sai (nada é cobrado)
    const custo = this.custoEfetivo(g);
    if (custo > this.chakra) {
      bus.emit(EV.DICA, { texto: 'Sem chakra!', segundos: 0.8, indice: this.indice });
      if (this.equipe === 'jogador' && !this.ocupado) this.mudar('cansado');   // NTSD "tired"
      return false;
    }
    this.chakra -= custo;
    if (g.cooldown) {
      const seg = g.cooldown * (this.def.buffs?.cooldown ?? 1);
      this.modos.recargas.set(nome, Math.round(seg * QPS));
      if (this.equipe === 'jogador') bus.emit(EV.RECARGA, { indice: this.indice, golpe: nome, tempo: seg, tempoMax: seg });
    }
    const alc = this.def.buffs?.alcance ?? 1;
    if (alc !== 1 && g.caixa) g = { ...g, caixa: { ...g.caixa, largura: g.caixa.largura * alc } };   // cópia: nunca escreve no JSON em cache
    if (alc !== 1 && g.caixas) g = { ...g, caixas: g.caixas.map((f) => ({ ...f, caixa: { ...f.caixa, largura: f.caixa.largura * alc } })) };   // `caixas` (uma por fase do golpe) também
    if (custo) {
      this.emitirChakra();
      this.scene.estatisticas && this.equipe === 'jogador' && this.scene.estatisticas.jutsusUsados++;
    }
    this.golpe = { ...g, nome, sons: sonsDoGolpe(this.scene, g, this.id), evento: novoEvento() };
    this.somAtaqueFeito = false;
    consumirHenge(this, this.golpe);   // Henge do Mizuki: o 1º golpe disfarçado sai com dano dobrado
    // D6.2: identidade do golpe (projétil, clone, explosão e invocação herdam)
    this.corridaAtiva = null; this.corridaFeita = false; this.preparoFeito = !g.preparo; this.preparoAtivo = false; this.animTrocaI = -1; this.seguraQ = null; this.seguraFeita = !g.segura; this.seguraTiraOn = false; this.recuaPx = null;
    this.cargaAtiva = false; this.cargaFeita = false; this.cargaQ = 0; this.cargaNivel = 0; this.cargaNivelFinal = 0;
    this.acertou.clear(); this.multiAcerto?.clear();
    this.filaAtaque = false; this.filaCtx = null;
    if (g.naAlvo) fixarNaAlvo(this, this.golpe);   // Prisão do chefe: grava a posição do alvo no início do aviso
    this.projDisparado = !(g.projetil || g.clones || g.itemArco || g.invocacao || g.tipo === 'arremesso' || temTecnica(g) || temTecnicaOro(g) || temTecnicaKk(g) || temTecnicaFl(g) || temTecnicaIt(g) || temTecnicaNv(g) || temTecnicaSp(g) || temTecnicaNeji(g) || temTecnicaShino(g) || temTecnicaKankuro(g) || temTecnicaShikamaru(g) || temTecnicaChoji(g) || temTecnicaKabuto(g) || temTecnicaJiraiya(g) || temTecnicaKisame(g) || temTecnicaTsunade(g) || temTecnicaJirobo(g) || temTecnicaKidomaru(g) || temTecnicaSakon(g) || temTecnicaTayuya(g) || temTecnicaKimimaro(g));
    this.mudar('golpe', g.anim || nome);
    grito(this, custo ? 1 : 0.22, custo ? 0.6 : 0.35);          // técnica sempre com grito; golpe comum só às vezes
    if (custo || g.secretoId) somJutsu(this, this.golpe);       // preparação; o ataque toca ao entrar no ativo
    if (g.animAtraso > 0 && this.temSprite && this.corpo.anims.currentAnim) {   // `animAtraso` (quadros): a tira só começa depois (chefe com aviso: o 1º quadro fica parado no aviso e a tira cai no acerto)
      const chave = this.corpo.anims.currentAnim.key; this.corpo.anims.stop(); this.corpo.anims.playAfterDelay(chave, g.animAtraso * 1000 / QPS / this.velAtq());
    }
    if (g.ajudante) this.projeteis.push(new AjudanteVisual(this, this.golpe));
    if (g.cruzamento) criarCruzamento(this, this.golpe);   // Raiden do Kakashi: clone que corre ao contrário e cabo entre as mãos (TecnicasKakashi.js)
    this.fxTiraFeitos = new Set();                           // "fxTira": efeitos presos a quadros da tira (ver desenharFxTira)
    if (g.fumaca) this.fumaca(this.x, this.y - this.z - 40);                 // golpe que começa numa nuvem (transformações)
    this.animErroFeita = false;
    this.investidaPulou = false;
    // `viraParaAlvo: true` (Kakashi Mangekyō, 2026-12-15: o golpe depois de atravessar o alvo pelo Kamui): vira para o inimigo mais perto na faixa
    if (g.viraParaAlvo) { let m = null, md = 120; for (const a of this.alvosCache || []) { if (!a.vivo || a.removido || a.equipe === this.equipe || Math.abs(a.y - this.y) > 24) continue; const dd = Math.abs(a.x - this.x); if (dd < md) { md = dd; m = a; } } if (m && m.x !== this.x) this.olhar = Math.sign(m.x - this.x); }
    this.fxGolpeFeitos = new Set(); this.surgeFeito = false; this.acertosGolpe = 0; this.rastroFeito = false; this.corteFeito = false; this.carregado = null;                     // "fxGolpe": efeitos por tique / acerto / pouso (ver tocarFxGolpe)
    this.golpeX0 = this.x; this.golpeY0 = this.y;                               // `avancoExato` mede o deslocamento a partir daqui
    this.descargaFeita = false; this.mergulhoFeito = false; this.mergulho = null;   // "descarga" (1 vez por golpe) e "mergulho" (Eclipse)
    this.saltoEm = null;
    if (g.salto?.atraso > 0) this.saltoEm = g.salto.atraso;                    // `salto.atraso` (quadros): o dono só sai do chão quando a pose da tira sobe (ver atualizarGolpe)
    else if (g.salto) this.iniciarSalto(g);
    this.fumacaFimFeita = false; this.fxInicioFeito = false;                   // "fumacaFim" (tique da nuvem de volta) e "fxNoInicio" ({ chave, x, y }: efeito no tique do acerto)
    if (g.duplaDemonio) iniciarDuplaJogador(this);                            // roteiro da dupla do jogador (DuplaDemonio.js): troca este golpe pela pose no mesmo quadro
    else if (g.parceiro) golpeDoParceiro(this, g.parceiro);                    // o Meizu-parceiro entra no mesmo tique (combo alternando os irmãos)
    return true;
  }

  // `salto: { vz, vx, vxFrente, atraso? }`: o dono sai do chão (para trás; segurando Frente, para a frente). Com `atraso`, chamado pelo relógio do golpe.
  iniciarSalto(g) {
    const frente = (this.dirSegurada || 0) * this.olhar > 0;
    this.z = Math.max(this.z, 0.01); this.vz = g.salto.vz ?? 360;
    this.vxGolpe = (frente ? (g.salto.vxFrente ?? 120) : (g.salto.vx ?? -110)) * this.olhar;
  }

  // ---------- Kawarimi pelo Pulo, Shunshin, agarrar, itens ----------
  // Pulo nos primeiros 6 quadros de 'dano': troca de lugar e sai do dano (o dano daquele golpe já foi levado).
  kawarimiPulo() {
    if (this.estado !== 'dano' || this.quadros > 6 || !this.ultimoAtacante) return false;
    return this.tentarKawarimi(this.ultimoAtacante, true);
  }

  // Shunshin (NTSD "Run, Defend"): Defesa correndo = teleporte curto para a frente, invencível um instante.
  shunshin() {
    const sh = this.shunCfg = shunshinModo(this, SHUNSHIN);   // campo `shunshin` do modo (Quinto Portão do Lee: sumiço com poeira e imagens residuais)
    if (this.estado !== 'correr' || !this.noChao || this.shunRecarga > 0 || this.chakra < sh.custo || exausto(this)) return false;
    this.chakra -= sh.custo;
    this.emitirChakra();
    this.shunRecarga = sh.recarga;
    const [lo, hi] = this.limitesX();
    const x0 = this.x, x1 = Phaser.Math.Clamp(x0 + this.olhar * sh.distancia, lo, hi);
    if (sh.modo) { fxNoChao(this, sh.fxSaida, sh.reservaSaida, x0, this.y); rastroCores(this, x0, x1, this.y, this.y, sh.cores); }
    else {
      this.rastro(x0, x1);
      tocarFx(this.scene, 'fx:riscos', (x0 + x1) / 2, this.y - 44, { flipX: this.olhar < 0, depth: PROF.LUTADORES + this.y - 0.5 });   // riscos de velocidade no trecho percorrido
    }
    this.x = x1;
    if (sh.modo) fxNoChao(this, sh.fxChegada, sh.reservaChegada, x1, this.y);
    this.invencivel = Math.max(this.invencivel, sh.invencivel);
    this.mudar('shunshin');
    return true;
  }

  // Rastro em código: silhuetas do sprite atual esmaecendo ao longo do caminho.
  rastro(x0, x1) {
    const s = this.scene, c = this.corpo, y = Math.round(this.y - this.z);
    for (let i = 0; i < 3; i++) {
      const x = Math.round(x0 + (x1 - x0) * (i / 3));
      let o;
      if (this.temSprite) {
        o = s.add.sprite(x, y, c.texture.key, c.frame.name).setOrigin(c.originX, c.originY).setScale(c.scaleX, c.scaleY)
          .setFlipX(c.flipX).setTint(0x9fd0ff);
      } else o = s.add.rectangle(x, y, 22, 54, 0x9fd0ff).setOrigin(0.5, 1);
      o.setAlpha(0.6 - i * 0.14).setDepth(c.depth - 0.5);
      s.tweens.add({ targets: o, alpha: 0, duration: 240 + i * 50, onComplete: () => o.destroy() });
    }
  }

  // ----- agarrar (NTSD "catching"): andar para a frente encostado num inimigo atordoado -----
  get podeAgarrar() { return this.equipe === 'jogador' || !!this.def.ia?.agarra; }

  tentarAgarrar() {
    if (!this.podeAgarrar || this.recargaAgarre > 0 || this.agarrado || this.item) return false;
    let melhor = null;
    for (const a of this.alvosCache) {
      if (a === this || !a.vivo || !a.def || a.equipe === this.equipe || a.agarrador) continue;
      if (a.chefe || a.def.chefe || a.def.ia?.imuneAgarrar || resistencia(a, 'agarre') === 'imune') continue;
      if (!['dano', 'tonto', 'defesa_quebrada'].includes(a.estado) || !a.noChao) continue;
      const d = a.x - this.x;
      if (Math.sign(d) !== this.olhar || Math.abs(d) >= AGARRE.alcanceX || Math.abs(a.y - this.y) >= AGARRE.alcanceY) continue;
      if (!melhor || Math.abs(d) < Math.abs(melhor.x - this.x)) melhor = a;
    }
    if (!melhor) return false;
    this.agarrar(melhor);
    return true;
  }

  agarrar(v) {
    this.agarrado = v; v.agarrador = this;
    this.tempoAgarre = AGARRE.maxQuadros; this.golpesAgarre = 0;
    v.golpe = null; v.congelado = 0;
    v.mudar('agarrado');
    v.prender();
    this.mudar('agarrar');
  }

  // Quem é agarrado fica preso à frente de quem agarra.
  prender() {
    const g = this.agarrador;
    this.olhar = -g.olhar;
    this.x = g.x + g.olhar * AGARRE.distancia; this.y = g.y; this.z = 0; this.vz = 0;
  }

  soltarAgarrado() {
    const v = this.agarrado;
    this.agarrado = null;
    this.recargaAgarre = 30;
    if (v) { v.agarrador = null; if (v.estado === 'agarrado') v.mudar('parado'); }
    if (this.estado === 'agarrar') this.mudar('parado');
  }

  golpeAgarre() {
    const base = this.def.golpes?.agarrar_golpe || GOLPES_PADRAO.agarrar_golpe;
    const n = ++this.golpesAgarre;
    this.usarGolpe('agarrar_golpe', { ...base, derruba: n >= AGARRE.golpes ? true : !!base.derruba, empurrao: n >= AGARRE.golpes ? 14 : (base.empurrao ?? 0) });
  }

  arremessar(dir) {
    if (this.estado !== 'agarrar' || !this.agarrado) return false;
    this.dirArremesso = Math.sign(dir) || this.olhar;
    const tras = this.dirArremesso !== this.olhar;       // arremesso para trás: vira girando (NTSD "throw_lying_man"), anim própria
    if (tras) this.olhar = this.dirArremesso;
    return this.usarGolpe('arremessar', { ...(this.def.golpes?.arremessar || GOLPES_PADRAO.arremessar), tipo: 'arremesso', ...(tras ? { anim: 'arremessar_giro' } : {}) });
  }

  lancarAgarrado() {
    this.projDisparado = true;
    const v = this.agarrado;
    if (!v) return;
    this.agarrado = null; v.agarrador = null; this.recargaAgarre = 30;
    v.lancar(this.dirArremesso || this.olhar, this);
  }

  // Vítima do arremesso: voa em arco, derruba quem está no caminho (dano 40) e leva 50 ao cair.
  lancar(dir, dono) {
    this.golpe = null;
    this.vz = ARREMESSO.vz; this.z = 0.01;
    this.vxLanc = dir * ARREMESSO.vx;
    this.lancado = { dono, dir, acertou: new Set() };
    this.tentouRecuperar = true; this.deBrucos = false; this.dirQueda = dir; this.vQueda = 60;
    this.olhar = -dir;
    this.mudar('caido', 'arremessado');   // NTSD "picked_caught": a vítima voa girando (fallback: a tira de queda)
  }

  colidirLancado() {
    const l = this.lancado;
    for (const a of l.dono.alvosCache) {
      if (a === this || !a.vivo || l.acertou.has(a) || typeof a.receberGolpe !== 'function') continue;
      if (Math.abs(a.x - this.x) > 22 || Math.abs(a.y - this.y) > 14 || Math.abs((a.z || 0) - this.z) > 50) continue;
      const g = { nome: 'arremesso', dano: ARREMESSO.danoContato, derruba: true, empurrao: 12, pausa: 6, tremor: 0.01 };
      const r = a.receberGolpe(this.atacanteArremesso(), g);
      if (!r) continue;
      l.acertou.add(a);
      if (r !== 'kawarimi') { l.dono.contarAcerto?.(g, a); this.aplicarPausa(4); }
    }
  }

  atacanteArremesso() {
    const l = this.lancado, d = l.dono;
    return { x: this.x - l.dir * 6, y: this.y, z: this.z, olhar: l.dir, def: d.def, equipe: d.equipe, indice: d.indice, id: d.id };
  }

  aoPousarLancado() {
    const l = this.lancado, atq = this.atacanteArremesso();
    this.lancado = null; this.vxLanc = 0;
    const g = { nome: 'queda', dano: ARREMESSO.danoQueda, tremor: 0.014 };
    this.danoDireto(atq, g);
  }

  // Dano que não passa por defesa/estado (queda do arremesso).
  danoDireto(atacante, g) {
    const dano = this.calcularDano(atacante, g);
    this.vida = Math.max(0, this.vida - dano);
    if (dano > 0) grito(this, this.vida <= 0 ? 1 : 0.3, 0.4, 'dano');
    this.atualizarDesgaste();
    this.scene.aoAcertar?.(atacante, this, dano, g, false);
    this.emitirVida();
  }

  calcularDano(atacante, g) {
    const ab = atacante.def?.buffs;   // Bisturi do Kabuto: `penetracao` ignora parte da defesa; `danoBasico` nos básicos; `danoCorte` em golpe com `corte: true`
    const def = (this.def.atributos.defesa || 0) * (1 - (ab?.penetracao ?? 0));
    const tipo = (g.tipoDano ?? (g.custoChakra > 0 ? 'jutsu' : 'fisico')) === 'jutsu' ? 'danoJutsu' : 'danoFisico';
    const mult = (atacante.def.buffs?.[tipo] ?? 1) / (this.def.buffs?.resistencia ?? 1) * this.status.multDanoRecebido(g)
      * (ab?.danoBasico && BASICOS.has(g.anim) ? ab.danoBasico : 1) * (ab?.danoCorte && g.corte ? ab.danoCorte : 1);
    if (g.dano === 0) return 0;                                  // golpe de status puro (Oiroke): não machuca
    return Math.max(1, Math.round(g.dano * (atacante.def.atributos.ataque / 100) * (100 / (100 + def)) * mult));
  }

  // ----- itens (scene.itens: lista de ItemChao, ver Itens.js) -----
  itemPerto() {
    const l = this.scene.itens;
    if (!l?.length) return null;
    return l.find((i) => !i.dono && !i.removido && Math.abs(i.x - this.x) < ITEM.alcanceX && Math.abs(i.y - this.y) < ITEM.alcanceY) || null;
  }

  pegarItem() {
    const i = this.itemPerto();
    if (!i) return false;
    i.dono = this; this.item = i;
    this.mudar('pegar');
    return true;
  }

  // Ataque com item 'leve' (vira Projetil) ou 'pesado' (arremessado em arco).
  usarItem(noAr = false) {
    const it = this.item;
    if (it.tipo === 'pesado') {
      return this.usarGolpe('arremessar_item', { nome: 'Arremesso pesado', anim: 'arremessar_pesado', inicio: 12, ativo: 2, recuperacao: 12,
        dano: it.dano ?? 70, empurrao: 16, derruba: true, pausa: 7, tremor: 0.012, itemArco: true });
    }
    const forma = it.forma ?? (it.id === 'kunai' ? 'kunai' : it.id === 'pedra' ? 'pedra' : 'shuriken');
    return this.usarGolpe(noAr ? 'aereo' : 'arremessar_item', { nome: 'Arremesso', anim: noAr ? 'arremessar_ar' : 'arremessar_item', inicio: noAr ? 6 : 10, ativo: 2, recuperacao: noAr ? 10 : 8,
      dano: it.dano ?? 30, empurrao: 8, pausa: 3, ganhoChakra: 0, consomeItem: true,
      projetil: { forma, velocidade: 420, alcance: 280, altura: 30, profundidade: 12, alturaMax: 50, ...(forma === 'pedra' ? { raio: 7 } : {}) } });
  }

  // 'arma' na mão: ataque1 vira ataque_arma (dano +40%, alcance +8) por "usos" golpes.
  golpeArma(g) {
    this.item.usos -= 1;
    if (this.item.usos <= 0) this.armaGasta = true;
    const c = g.caixa || { x: 8, largura: 30 };
    return { ...g, anim: 'ataque_arma', fxAcerto: g.fxAcerto || 'corte', dano: Math.round(g.dano * ITEM.armaDano) + (this.item.dano || 0), caixa: { ...c, largura: c.largura + ITEM.armaAlcance } };
  }

  // Onde ficam as mãos erguidas com o item pesado: desenho.itemPesado = { padrao: [x, y], "<animacao>": [x, y] | [[x, y] por quadro] }
  // (x à frente do centro, y acima dos pés, lutador olhando para a direita). Sem o campo, o item fica no ponto fixo antigo.
  pontoItemPesado() {
    const m = this.def.desenho?.itemPesado;
    if (!m || !this.temSprite) return null;
    const a = this.corpo.anims, nome = (a.currentAnim?.key || '').split(':')[1]?.split('#')[0];
    const v = m[nome] ?? m.padrao;
    if (!v) return null;
    if (Array.isArray(v[0])) return v[Math.min(Math.max(0, (a.currentFrame?.index ?? 1) - 1), v.length - 1)];
    return v;
  }

  lancarItemPesado(g) {
    this.projDisparado = true;
    const it = this.item;
    if (!it) return;
    this.projeteis.push(new ItemArremessado(this, g, it));
    this.consumirItem();
  }

  consumirItem() {
    const i = this.item;
    if (!i) return;
    this.item = null; this.armaGasta = false;
    i.dono = null;
    const l = this.scene.itens, k = l ? l.indexOf(i) : -1;
    if (k >= 0) l.splice(k, 1);
    i.destruir();
  }

  // Queimadura com folha própria (`status: [{ tipo: "queimadura", fx, fxY }]`, ex. Amaterasu): troca o fogo preso ao corpo (só se a folha existir).
  trocarFogo(chave, y) {
    if (chave === this.fogoChave || !temFx(this.scene, chave)) return;
    this.fogoChave = chave; this.fogoY = y ?? 0;
    this.fxFogo?.destroy(); this.fxFogo = null;   // recriado no próximo quadro com a folha nova
  }

  // Levar golpe solta o item no chão (arma gasta some).
  soltarItem() {
    const i = this.item;
    if (!i) return;
    if (this.armaGasta) return this.consumirItem();
    this.item = null; i.dono = null;
    i.soltar(this.x, this.y);
  }

  // ---------- dano ----------
  receberGolpe(atacante, g) {
    if (!this.vivo || this.invencivel > 0 || (this.estado === 'caido' && !((g.esmaga || g.noAr) && !this.noChao)) || this.estado === 'levantando') return false;
    g = comContraChefe(g, this);                           // D5.6: versão do golpe para chefe, por alvo
    const chaoF = atacante.modos?.campo?.('chaoFisico');   // Controle Perfeito (rodada 3): todo soco/chute físico racha o chão sob o alvo
    if (chaoF && !g.fxChao && !g.projetil && (g.tipoDano ?? (g.custoChakra > 0 ? 'jutsu' : 'fisico')) === 'fisico')
      g = { ...g, fxChao: chaoF.fx ?? 'rachadura', fxChaoEscala: g.fxChaoEscala ?? chaoF.escala, tremor: Math.max(g.tremor ?? 0, chaoF.tremor ?? 0) };
    if (eventoJaRecebido(this, g)) return false;           // D6.2: o mesmo evento não acerta o mesmo corpo de vida duas vezes
    if (tentarContraPostura(this, atacante)) return 'kawarimi';   // Substituição (Iruka): troca por tronco e contra-ataca
    if (this.tentarContraSharingan(atacante, g)) return 'kawarimi';   // Sharingan: o atacante sai como no Kawarimi (sem combo, chakra nem pausa)
    if (this.tentarKawarimi(atacante, false, g)) return 'kawarimi';
    registrarEvento(this, g);
    if (g.soStatus) { if (g.marca) this.darMarca(g.marca); this.status.aplicarDoGolpe(g, atacante); return true; }   // `soStatus` (genjutsu sem dano, 2026-12-11): só o status; sem reação, faísca, combo nem pausa
    if (g.fxAcerto) tocarFx(this.scene, g.fxAcerto, this.x, this.y - this.z - 40, { depth: PROF.EFEITOS, flipX: atacante.olhar < 0 });   // `fxAcerto`: folha `fx:<nome>` no corpo do alvo a cada acerto (Orochimaru: corte, mordida)
    if (g.marca) this.darMarca(g.marca);                   // `marca: { id, duracao }`: etiqueta no alvo (não é status; Katon Ryūka corre pelos fios)
    const lado = Math.sign(atacante.x - this.x);          // lado do atacante (0 = no mesmo x)
    const costas = lado !== 0 && lado !== this.olhar;      // golpe pelas costas
    const voa = this.voando && this.vida > 0;               // Eclipse: não cai, só toma um "dano" curto; a defesa (asas) vale de qualquer lado
    let defendeu = (this.estado === 'defesa' || this.guardaNoAr) && (lado === this.olhar || (voa && this.estado === 'defesa'));
    let quebrou = false;                                   // defesa quebrada: leva o dano inteiro
    const yata = defendeu && !voa && yataBloqueia(this);   // Susanoo: o escudo de Yata segura tudo de frente (jutsu e quebra-guarda), gastando chakra
    if (defendeu && !yata) {
      if (g.quebraDefesa) quebrou = true;
      else { this.guarda -= g.dano * (g.danoGuarda ?? 1); if (this.guarda <= 0) quebrou = true; }   // cada golpe defendido gasta o dano bruto (x `danoGuarda`: Dosu, quebra guarda)
      if (quebrou) defendeu = false;
    }
    this.ultimaDefesa = defendeu;
    let dano = this.calcularDano(atacante, g);
    if (defendeu) dano = yata ? 0 : dano > 0 ? Math.max(1, Math.round(dano * 0.15)) : 0;
    else if (executaAlvo(g, this)) dano = this.vida;       // D5.5: execução (chefe tem instakill "dano": só o dano do golpe)
    else dano = reducaoBarreira(this, dano);               // Barreira do Iruka: aliado dentro do raio leva menos (execução passa inteira)
    if (this.estado === 'carregar') dano = Math.round(dano * ({ ...CARGA, ...(this.def.carga || {}) }).multDano);
    const vidaAntes = this.vida;
    this.vida = Math.max(this.pisoVida ?? 0, this.vida - dano);   // `pisoVida`: o chefe que ainda não fugiu não passa de 10% (Lote 20)
    if (g.drenaVida && vidaAntes > this.vida) {            // `drenaVida` (sanguessuga): quem bate cura o que tirou, até a vida máx.; morto não cura
      const d = atacante.dono || atacante;
      if (d.vivo && d.vida > 0 && d.vidaMax && !d.removido) { d.vida = Math.min(d.vidaMax, d.vida + Math.round((vidaAntes - this.vida) * g.drenaVida)); d.emitirVida?.(); }
    }
    this.atualizarDesgaste();
    this.scene.aoAcertar?.(atacante, this, dano, g, defendeu);
    const fb = !g.fxAcerto && BASICOS.has(g.anim) && atacante?.modos?.campo?.('fxAcertoBasicos');   // Bisturi do Kabuto: básicos acertam com o corte
    this.fxAoLevarGolpe(fb ? { ...g, fxAcerto: fb } : g, defendeu, quebrou);
    this.emitirVida();

    if (defendeu) { this.status.aplicarDoGolpe(g, atacante, true); this.x -= this.olhar * 4; return true; }   // só status com mesmoDefendido
    if (g.drenaChakra) {                                   // NTSD "mpdrain": quem leva perde chakra, o atacante ganha metade
      const perdeu = Math.min(this.chakra, g.drenaChakra);
      if (perdeu > 0) { this.chakra -= perdeu; this.emitirChakra(); atacante.ganharChakra?.(perdeu / 2); }
    }
    const away = lado ? -lado : (g.empurraRadial ? (atacante.olhar || 1) : -this.olhar);   // sentido do empurrão (para longe do atacante pelo x; `empurraRadial`: colado no atacante, vai para onde ele olha)
    // (efeito legado "fogo" = apelido de status queimadura: tratado em status.aplicarDoGolpe, D4.7)
    if (naoInterrompe(this, g, quebrou)) { this.status.aplicarDoGolpe(semControle(g), atacante); return true; }   // superarmadura / anti-interrupção do Iruka: tira vida e aplica só status que não prendem
    // Armadura da transformação: golpe fraco que não derruba só tira vida (não interrompe nem empurra muito).
    if (((this.modos.campo('armadura') && dano <= this.modos.campo('armadura')) || temFirmeza(this)) && this.vida > 0 && this.noChao && !g.derruba && !quebrou
      && this.estado !== 'agarrado') {                      // armadura da forma ou firmeza de chefe (D5.4)
      this.x += away * 2;
      this.status.aplicarDoGolpe(g, atacante);
      return true;
    }
    if (g.noAr && this.estado === 'caido' && !this.noChao && this.vida > 0) {      // acerto no alvo lançado (Shishi Rendan, 2º): só dano e status, sem mexer nele
      this.status.aplicarDoGolpe(g, atacante);
      return true;
    }
    if (g.esmaga && this.estado === 'caido' && !this.noChao && this.vida > 0) {   // esmagar um alvo que está no ar (Ascensão): joga para o chão
      this.vz = -g.esmaga; this.x += away * (g.empurrao ?? 8);
      this.status.aplicarDoGolpe(g, atacante);
      return true;
    }
    if (this.estado === 'agarrado') {                      // preso: só leva o dano; solta se derruba ou morre
      if (this.vida <= 0 || g.derruba) {
        if (this.agarrador) this.agarrador.agarrado = null;
        this.agarrador = null;
        this.vz = g.lanca ?? 260; this.z = 0.01; this.tentouRecuperar = false; this.deBrucos = false; this.dirQueda = away; this.vQueda = g.quedaReta ? 0 : 60;
        this.mudar('caido');
      }
      this.status.aplicarDoGolpe(g, atacante);
      return true;
    }
    if (this.estado === 'preso') {                          // preso (paralisia/gelo/sono): só leva o dano; derrubar ou matar tira do preso (D4.4)
      const cai = this.vida <= 0 || (!voa && (g.derruba || !this.noChao));
      this.status.aoLevarGolpe(g, cai);                     // sono: o 1º golpe acorda (o bônus já entrou no calcularDano)
      if (!cai) return true;
    }
    this.soltarItem();
    if (this.agarrado) this.soltarAgarrado();
    this.ultimoAtacante = { x: atacante.x, y: atacante.y ?? this.y, olhar: atacante.olhar };
    this.longo = false; this.vxAr = 0;
    if (!costas) this.olhar = lado || this.olhar;          // pelas costas NÃO vira para o atacante
    this.x += away * (g.empurrao ?? 8);
    this.golpe = null;
    if (quebrou) this.guarda = this.guardaMax;
    if (this.vida <= 0 || (!voa && (g.derruba || !this.noChao))) {
      this.vz = g.lanca ?? 260; this.z = Math.max(this.z, 0.01);
      this.tentouRecuperar = false;
      this.deBrucos = costas; this.dirQueda = away;
      this.vQueda = g.quedaReta ? 0 : 60;                   // `quedaReta` (Pilar de Areia do Gaara): sobe e cai no mesmo lugar, sem deslizar
      this.mudar('caido', costas ? 'caido_frente' : 'caido');
    } else if (quebrou) {
      this.mudar('defesa_quebrada');
      this.atordoado = QUEBRADA_QUADROS;
    } else {
      this.mudar('dano', costas ? 'dano_costas' : 'dano');
      this.atordoado = resistirAtordoamento(this, voa ? Math.min(g.atordoamento ?? 18, 12) : (g.atordoamento ?? 18));   // D5.4: chefe não trava por stun; no voo o dano é curto
    }
    if (this.vida > 0) this.status.aplicarDoGolpe(g, atacante);   // depois do estado resolvido: preso/tonto valem por cima do 'dano'
    return true;
  }

  // ---------- marcas (Lote 12) ----------
  // Etiqueta com prazo no corpo (em quadros do `relogio`, que não para na pausa de impacto). Não é status: não entra na imunidade nem no HUD.
  darMarca(m) { (this.marcas ??= new Map()).set(m.id, this.relogio + (m.duracao ?? 4) * QPS); }
  temMarca(id) { return (this.marcas?.get(id) ?? 0) > this.relogio; }
  tirarMarca(id) { this.marcas?.delete(id); }

  // ---------- Contra do Sharingan (Lote 12) ----------
  // Com a marca "sharingan" (Sharingan, Selo 1/2 ou Predição) e um golpe FÍSICO vindo de um lutador (sem projetil, explosão, custo de chakra ou jutsu):
  // · defesa precisa (Defesa apertada até `janela` quadros antes, como o Kawarimi) OU, na Predição Absoluta, golpe vindo de frente sem apertar nada;
  // · não leva o golpe, fica invencível `invencivel` quadros, o atacante entra em `dano` e o `golpes.contraSharingan` sai na hora (sem chakra nem recarga do golpe);
  // · recarga própria `def.sharingan.recargaContra` (40 quadros). Projétil, jutsu, agarrão e perigo de cenário continuam no Kawarimi normal. Devolve true se contra-atacou.
  tentarContraSharingan(atacante, g) {
    if (this.contraRecarga > 0 || typeof atacante.mudar !== 'function' || !this.modos.ativo('sharingan')) return false;
    const gc = this.def.golpes?.contraSharingan;
    if (!gc || !this.noChao || !['parado', 'andar', 'correr', 'frear', 'defesa'].includes(this.estado)) return false;
    if (g.projetil || g.explode || g.custoChakra > 0 || g.tipo === 'arremesso' || (g.tipoDano ?? 'fisico') !== 'fisico') return false;
    const k = { ...CONTRA, ...(this.def.sharingan || {}) }, lado = Math.sign(atacante.x - this.x);
    const precisa = this.equipe === 'jogador' && this.relogio - this.defesaApertada <= { ...KAWARIMI, ...(this.def.kawarimi || {}) }.janela * (this.def.buffs?.janelaDefesa ?? 1);
    const predicao = this.modos.ativo('predicao');   // Predição (rodada 3, 2026-12-12): todo golpe vira contra, de qualquer lado, e o Sasuke reaparece nas costas do atacante
    if (!precisa && !predicao) return false;
    this.contraRecarga = k.recargaContra;
    this.invencivel = Math.max(this.invencivel, k.invencivel);
    this.soltarItem();
    if (this.agarrado) this.soltarAgarrado();
    this.olhar = lado || this.olhar;
    if (atacante.vivo && atacante.noChao && atacante.estado !== 'caido') {   // o atacante perde o golpe e fica atordoado (chefe: pela tabela de resistência)
      atacante.golpe = null;
      atacante.mudar('dano');
      atacante.atordoado = resistirAtordoamento(atacante, k.atordoamento);
    }
    if (predicao && !precisa) {   // esquiva com rastro vermelho até as costas do atacante (que olha para onde estava o Sasuke)
      const [lo, hi] = this.limitesX(), x0 = this.x, lAt = lado || -this.olhar;
      this.x = Phaser.Math.Clamp(atacante.x + lAt * 26, lo, hi);
      this.olhar = Math.sign(atacante.x - this.x) || -lAt;
      rastroCores(this, x0, this.x, this.y, this.y, ['#ff2a2a', '#7a0000'], 4);
    }
    this.golpe = null; this.mudar('parado');
    this.usarGolpe('contraSharingan');
    this.fxContra(atacante);
    if (this.equipe === 'jogador') bus.emit(EV.DICA, { texto: 'Contra!', segundos: 0.6, indice: this.indice });
    bus.emit(EV_CONTRA, { indice: this.indice, equipe: this.equipe, lutador: this.id, atacante: atacante.id });
    return true;
  }

  // Risco vermelho do contra: folha "fx:sharingan_contra" (arte futura) ou três riscos em código.
  fxContra(atacante) {
    const s = this.scene, x = Math.round((this.x + atacante.x) / 2), y = Math.round(this.y - this.z - 44);
    if (tocarFx(s, 'fx:sharingan_contra', x, y, { flipX: this.olhar < 0 })) return;
    const g = s.add.graphics().setDepth(PROF.EFEITOS);
    g.lineStyle(2, 0xd01030, 1);
    for (let i = -1; i <= 1; i++) g.lineBetween(x - 12 * this.olhar, y + i * 6 + 10, x + 14 * this.olhar, y + i * 6 - 10);
    g.lineStyle(1, 0xffe0e0, 1).lineBetween(x - 10 * this.olhar, y + 8, x + 12 * this.olhar, y - 8);
    s.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
  }

  // ---------- Kawarimi (substituição) ----------
  // Jogador: apertou Defesa até "janela" quadros antes do golpe. Inimigo: sorteio com ia.chanceKawarimi (padrão 0).
  // pulo = true: Kawarimi pelo Pulo nos primeiros quadros do 'dano' (só jogador; troca de lugar e sai do dano).
  tentarKawarimi(atacante, pulo = false, g = null) {
    const k = { ...KAWARIMI, ...(this.def.kawarimi || {}) };
    if (this.kawarimiRecarga > 0 || this.chakra < k.custo) return false;
    if (!(pulo ? ['dano'] : ['parado', 'andar', 'correr', 'frear', 'defesa', 'pulo', 'golpe']).includes(this.estado)) return false;
    if (pulo) { if (this.equipe !== 'jogador') return false; }
    else if (this.equipe === 'jogador') {
      if (this.relogio - this.defesaApertada > k.janela * (this.def.buffs?.janelaDefesa ?? 1)) return false;   // buff `janelaDefesa` (Sharingan do Kakashi) alarga a janela
    } else if (!(Math.random() < (this.def.ia?.chanceKawarimi ?? 0))) return false;
    this.soltarItem();
    if (this.agarrado) this.soltarAgarrado();

    this.chakra -= k.custo;
    this.emitirChakra();
    this.kawarimiRecarga = k.recarga;
    const s = this.scene;
    this.fxTronco();
    const ch = s.chao;
    const dirAtq = atacante.olhar ?? (Math.sign(this.x - atacante.x) || 1);
    this.x = atacante.x - dirAtq * 34;
    const yAtq = atacante.y ?? this.y;   // perigos do cenário (Frente 2) usam um atacante sem "y"
    this.y = ch ? Phaser.Math.Clamp(yAtq, ch.yMin, ch.yMax) : yAtq;
    this.z = 0; this.vz = 0;
    this.olhar = Math.sign(atacante.x - this.x) || this.olhar;
    this.golpe = null;
    this.congelado = 0;
    this.longo = false; this.vxAr = 0;
    this.mudar('parado');
    this.invencivel = Math.max(this.invencivel, k.invencivel);
    if (this.def.kawarimi?.fx) chegadaCorvos(this); else this.fumaca(this.x, this.y - 22);   // Itachi: corvos no lugar da fumaça
    if (this.equipe === 'jogador') bus.emit(EV.DICA, { texto: 'Kawarimi!', segundos: 0.6, indice: this.indice });
    if (g && !pulo) tentarCopiar(this, atacante, g);   // Ninja Copiador: defesa precisa com Sharingan guarda o golpe ninjutsu
    return true;
  }

  // Tronco que cai e fumaça no lugar onde o lutador estava (Kawarimi e Substituição).
  fxTronco() {
    const s = this.scene;
    const velho = { x: this.x, y: this.y - this.z };
    if (this.def.kawarimi?.fx) { saidaCorvos(this, velho.x, velho.y); return; }   // `kawarimi.fx` (Itachi): explosão de corvos no lugar do tronco
    this.fumaca(velho.x, velho.y - 22);
    const tronco = (temFx(s, 'fx:tronco') ? s.add.image(velho.x, velho.y, 'fx:tronco').setOrigin(0.5, 1)
      : s.add.rectangle(velho.x, velho.y, 12, 38, 0x7a4a24).setOrigin(0.5, 1).setStrokeStyle(1, 0x3b2410)).setDepth(PROF.LUTADORES + this.y);
    s.tweens.add({ targets: tronco, angle: 70 * (this.olhar || 1), y: velho.y + 4, duration: 220, ease: 'Quad.easeIn' });
    s.tweens.add({ targets: tronco, alpha: 0, duration: 260, delay: 420, onComplete: () => tronco.destroy() });
  }

  // Fumaça: se existir a folha "fx:fumaca" toca ela (gancho da frente de VFX); senão círculos provisórios.
  fumaca(x, y, op = {}) {   // op: { depth, escala } (ex.: atrás do lutador e menor, para não esconder a pose)
    const s = this.scene;
    if (s.textures.exists('fx:fumaca')) {
      if (!s.anims.exists('fx:fumaca')) s.anims.create({ key: 'fx:fumaca', frames: s.anims.generateFrameNumbers('fx:fumaca'), frameRate: 20 });
      const spr = s.add.sprite(x, y, 'fx:fumaca').setDepth(op.depth ?? PROF.EFEITOS).setScale(op.escala ?? 1);
      spr.play({ key: 'fx:fumaca', repeat: 0 });   // nunca herda laço de outro uso da folha
      spr.once('animationcomplete', () => spr.destroy());
      return;
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const c = s.add.circle(x, y, 7 + (i % 3) * 2, i % 2 ? 0xe8e8e8 : 0xbdbdbd, 0.9).setDepth(PROF.EFEITOS);
      s.tweens.add({ targets: c, x: x + Math.cos(a) * 20, y: y + Math.sin(a) * 16 - 4, scale: 1.7, alpha: 0, duration: 380, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
    }
  }

  emitirCombo() { bus.emit(EV.COMBO, { indice: this.indice, golpes: this.combo }); }

  // lutador:vida. Na dupla (grupoVida) sai com o id do grupo e só quando a vida do grupo mudou (D6.8/D8).
  emitirVida() {
    if (this.grupoVida) { emitirVidaGrupo(this); return; }
    bus.emit(EV.VIDA, { equipe: this.equipe, indice: this.indice, id: this.id, vida: this.vida, vidaMax: this.vidaMax, chefe: this.chefe });
  }

  emitirChakra() {
    if (this.equipe === 'jogador') bus.emit(EV.CHAKRA, { indice: this.indice, chakra: this.chakra, chakraMax: this.chakraMax });
  }

  // ---------- ciclo ----------
  atualizar(dt, alvos) {
    if (this.removido) return;
    if (this.equipe === 'jogador' && this.scene.clonesIl?.size) alvos = [...(alvos || []), ...this.scene.clonesIl];   // clones de ilusão fingem ser alvo (o jogador os desfaz; nada conta)
    this.alvosCache = alvos || [];
    const q = dt * QPS;
    this.relogio += q;
    if (this.forma?.dupla && this.vivo && (this.relogio | 0) % 30 === 0 && !this.projeteis.some((p) => p.vivo && p.ukonDupla)) iniciarDupla(this, this.forma);   // Ukon da dupla sumiu (limpeza de projéteis): volta
    // Atalho de TESTE: ?forma=<id> começa o jogador já transformado (sem tempo para acabar), para ver a forma sem baixar a vida.
    if (!this.formaTeste && this.equipe === 'jogador' && this.relogio > 30) {
      this.formaTeste = true;
      const id = new URLSearchParams(location.search).get('forma');
      if (id && !this.forma) this.modos.ativar(id, { teste: true });
    }
    if (this.def.companheiro) garantirCompanheiro(this);   // Kiba: o Akamaru (TecnicasKiba.js)
    if (this.def.marionete) garantirMarionete(this);   // Kankurō: o Karasu nasce (ou renasce depois de uma limpeza das entidades) sozinho
    // projéteis do dono andam sempre (não congelam com a pausa de impacto)
    if (this.projeteis.length) {
      for (const p of this.projeteis) p.atualizar(dt, alvos);
      this.projeteis = this.projeteis.filter((p) => p.vivo);
    }
    if (this.rajada) atualizarRajada(this, dt);                 // Kunais em sequência: os disparos seguintes
    if (this.estado === 'golpe' && this.golpe?.escudo) escudoFrente(this, this.golpe);   // Investida do guarda-chuva: bloqueia projéteis que chegam pela frente
    if (this.sopro) atualizarSopro(this, dt);                   // Zaku: corrente de ar contínua (Pressão Absoluta)
    if (this.prisao) atualizarPrisao(this, dt);                 // Kin: 2ª rajada da Prisão Sonora
    if (this.tsuku) atualizarTsukuyomi(this, dt);               // Itachi: alvo preso no Tsukuyomi, acertos e fim
    if (this.nevoa || this.estado === 'golpe' && this.golpe?.nevoaTela || this.modos?.campo?.('nevoa')) atualizarNevoa(this, dt);   // Zabuza: névoa na tela (Kirigakure / secreto; TecnicasNevoa.js)
    if (this.susanoo || this.modos.estado()?.modo.susanoo) atualizarSusanoo(this, dt);   // Itachi: camada do Susanoo atrás do corpo
    if (this.rotDupla) atualizarDuplaJogador(this, dt);   // Gōzu e Meizu jogáveis: golpe em dupla / secreto conduzindo os dois corpos
    if (this.pocaEst && !(this.estado === 'golpe' && this.golpe?.poca)) fimPoca(this, false);   // Irmãos Demônio: golpe da poça interrompido -> reaparece, poça some
    if (this.clonesIl?.length) atualizarClonesIl(this, dt);     // Floresta: clones de ilusão andam, fingem atacar e somem
    if (this.imagens?.length) atualizarImagens(this, dt);       // Kin: imagens (cópias visuais) envelhecem e somem em fade
    if (this.defBase.passiva) atualizarPassiva(this);
    if (this.defBase.passiva?.regenRecente) atualizarRegenKabuto(this, dt);   // Kabuto: recupera parte do dano recente (TecnicasKabuto.js)            // Instinto de Professor (Iruka)
    if (this.grupoVida && this.grupoVida.vida <= 0) derrubarPeloGrupo(this);   // D6.8: grupo zerado derruba todos os membros
    this.status.atualizar(dt);           // dano contínuo, duração e imunidades dos status (continua na pausa de impacto)
    if (this.pisoVida != null && this.vida < this.pisoVida) this.vida = this.pisoVida;   // veneno/perigo também respeitam o piso
    if (this.avisoGr && !(this.estado === 'golpe' && this.golpe?.aviso && this.quadros < this.golpe.aviso.quadros)) limparAviso(this);   // golpe interrompido: o aviso some
    if (this.congelado > 0) {            // pausa de impacto: só desenha (com tremor)
      this.congelado -= q;
      if (this.congelado <= 0) { this.congelado = 0; if (this.temSprite) this.corpo.anims.resume(); }
      this.desenhar();
      return;
    }
    if (this.kawarimiRecarga > 0) this.kawarimiRecarga -= q;
    if (this.contraRecarga > 0) this.contraRecarga -= q;
    if (this.shunRecarga > 0) this.shunRecarga -= q;
    if (this.exaustao && !exausto(this) && (this.estado === 'parado' || this.estado === 'andar')) this.tocar(this.estado);   // a exaustão acabou: volta a tira normal
    if (this.recargaAgarre > 0) this.recargaAgarre -= q;
    if (this.fogo > 0) {
      this.fogo -= q;
      if (!this.fxFogo) this.fxFogo = tocarFx(this.scene, this.fogoChave || 'fx:queimando', this.x, this.y, { ancora: 'base', laco: true });
      if (this.fogo <= 0) { this.fxFogo?.destroy(); this.fxFogo = null; this.fogoChave = null; this.fogoY = null; }
    }
    if (this.fxTonto) this.fxTonto.setPosition(Math.round(this.x), Math.round(this.y - this.z - (this.def.desenho?.alturaCabeca ?? 96))).setDepth(PROF.LUTADORES + this.y + 1);
    if (this.fxFogo) this.fxFogo.setPosition(Math.round(this.x), Math.round(this.y - this.z - (this.fogoY ?? 8))).setDepth(PROF.LUTADORES + this.y + 1);
    if (this.estado !== 'defesa' && this.guarda < this.guardaMax) this.guarda = Math.min(this.guardaMax, this.guarda + GUARDA_REGEN * dt);
    if (this.agarrado) { this.tempoAgarre -= q; if (this.tempoAgarre <= 0 || !this.agarrado.vivo) this.soltarAgarrado(); }
    if (this.venceu && !this.tocouVitoria && this.vivo && this.noChao
      && ['parado', 'andar', 'correr', 'frear', 'defesa', 'carregar'].includes(this.estado)) {
      this.tocouVitoria = true;
      this.mudar('vitoria');
    }
    if (this.kyuubiFx > 0) this.kyuubiFx -= q;
    this.modos.atualizar(dt);                              // tempo e fim de forma/amplificação, recargas dos modos
    {                                                      // regeneração lenta do modo ativo
      const rg = this.modos.campo('regen');
      if (this.vivo && rg && this.vida < this.vidaMax) {
        this.formaRegen += rg * dt;
        if (this.formaRegen >= 1) {
          const ganho = Math.floor(this.formaRegen); this.formaRegen -= ganho;
          this.vida = Math.min(this.vidaMax, this.vida + ganho);
          this.emitirVida();
        }
      }
    }
    if (this.riscos > 0) this.riscos -= q;
    if (this.vidaVista !== this.vida) { this.vidaVista = this.vida; this.atualizarDesgaste(); } // cura também volta o visual
    const velGolpe = this.estado === 'golpe' ? this.velAtq() : 1;   // D3.6: acelera o relógio do golpe e a tira
    this.quadros += q * velGolpe;
    const velTira = velGolpe * (this.estado === 'golpe' ? (this.golpe?.velAnim ?? 1) : 1);   // `velAnim` (2026-12-07, Kin): só a tira corre mais rápida (os tempos do golpe não mudam)
    if (this.temSprite && this.corpo.anims.timeScale !== velTira) this.corpo.anims.timeScale = velTira;
    if (this.invencivel > 0) this.invencivel -= q;
    if (this.tempoCombo > 0 && (this.tempoCombo -= q) <= 0) this.combo = 0;

    // regenera chakra devagar
    if (this.vivo && this.chakra < this.chakraMax) {
      const antes = Math.floor(this.chakra);
      this.chakra = Math.min(this.chakraMax, this.chakra + (this.def.atributos.regenChakra ?? 2) * (this.def.buffs?.regenChakra ?? 1) * dt);
      if (Math.floor(this.chakra) !== antes) this.emitirChakra();
    }

    this.atualizarVoo(dt);                                 // Eclipse da Maldição: z fixo na altura do voo (sem gravidade)
    // eixo z (pulo / queda); quem está sendo carregado (`golpe.carrega`, Omote Renge) vai colado no carregador
    const carregado = this.carregadoPor && this.seguirCarregador();
    const trilho = !carregado && !this.voando && this.trilhoAltura(dt);   // `alturaGolpe` (Shishi Rendan): z do dono pelo relógio do golpe
    if (this.z > 0 && !this.voando && !carregado && !trilho) {
      if (!(this.estado === 'golpe' && this.golpe?.mergulho)) this.vz -= (this.estado === 'golpe' && this.golpe?.gravidade || GRAVIDADE) * dt;   // `gravidade` do golpe: arco do pulo da Ascensão; `mergulho`: sem gravidade (vz é do golpe)
      this.z += this.vz * dt;
      if (this.estado === 'caido') this.x += (this.lancado ? this.vxLanc : this.dirQueda * (this.vQueda ?? 60)) * dt;
      else if (this.estado === 'recuperar') this.x += this.dirQueda * 45 * dt;
      else if (this.longo && (this.estado === 'pulo' || this.estado === 'golpe')) this.x += this.vxAr * dt;   // pulo longo: embalo
      else if (this.estado === 'golpe' && this.vxGolpe) { const [lo, hi] = this.limitesX(), m = this.equipe === 'jogador' ? 12 : 0; this.x = Phaser.Math.Clamp(this.x + this.vxGolpe * dt, Math.min(this.x, lo + m), Math.max(this.x, hi - m)); }   // `salto` do golpe (recuo do Sasuke: +12 px de folga para o corpo inteiro ficar na tela, 2026-12-11)
      else if (this.estado === 'golpe' && this.mergulho) { this.x += this.mergulho.vx * dt; this.y += this.mergulho.vy * dt; }   // `mergulho` do golpe (Eclipse): desce até o alvo
      if (this.lancado && this.z > 0) this.colidirLancado();
      if (this.z <= 0) {
        this.z = 0; this.vz = 0;
        const longo = this.longo;
        this.pousouQuadro = true; this.mergulho = null;      // `noPouso`: a caixa do golpe vale só neste quadro
        this.vxGolpe = 0;
        this.longo = false; this.vxAr = 0; this.puloParedeUsado = false; this.giroArUsado = false;
        if (this.lancado) {
          this.aoPousarLancado();
          if (this.estado === 'caido' && this.animAtual === 'arremessado') {    // parou de girar: cai na tira de queda, já nos quadros do chão
            this.tocar('caido');
            const fr = this.temSprite && this.corpo.anims.currentAnim?.frames;
            if (fr && fr.length > 3) this.corpo.anims.setCurrentFrame(fr[fr.length - 3]);
          }
        }
        if (this.estado === 'caido' || this.estado === 'recuperar' || this.estado === 'pulo') this.poeira();
        if (this.estado === 'golpe' && this.golpe?.fxGolpe) this.dispararFxGolpe(this.golpe, (f) => f.quando === 'pouso');
        if (this.estado === 'recuperar') { this.pousoDur = 8; this.mudar('pouso'); }   // aterrissa agachado e só então volta à guarda
        else if (this.estado === 'pulo' || (this.estado === 'golpe' && ['aereo', 'aereo_longo', 'aereo_soco', 'giro_ar'].includes(this.golpe?.nome))) {
          this.pousoDur = longo ? POUSO_LONGO_QUADROS : POUSO_QUADROS;
          this.mudar('pouso');
        }
      }
    }

    switch (this.estado) {
      case 'golpe': this.comCorFx(() => this.atualizarGolpe(alvos, dt)); break;
      case 'dano': case 'defesa_quebrada':
        // atordoamento longo (ex.: golpe dos clones): depois do tranco, fica "tonto" (NTSD: dá para agarrar)
        if (this.estado === 'dano' && !this.tonto && this.atordoado >= TONTO_MIN && this.quadros >= 16 && this.quadros < this.atordoado) { this.tonto = true; this.tocar('tonto'); if (!this.status?.fx?.has('distracao')) this.fxTonto = tocarFx(this.scene, 'fx:estrelas', this.x, this.y - 96, { laco: true }); }   // com o "?" da distração não põe estrelas por cima
        if (this.quadros >= this.atordoado) this.mudar('parado');
        break;
      case 'frear':
        this.x += this.vxFreio * dt;
        this.vxFreio *= Math.pow(0.86, q);
        if (this.quadros >= FREAR_QUADROS) this.mudar('parado');
        break;
      case 'agarrado':
        if (!this.agarrador || this.agarrador.agarrado !== this || !this.agarrador.vivo) { this.agarrador = null; this.mudar('parado'); }
        else this.prender();
        break;
      case 'preso': if (!this.status.preso) this.mudar('parado'); break;   // sai quando o status acaba (Status.remover já faz; rede de segurança)
      case 'pegar': if (this.quadros >= ITEM.quadrosPegar) this.mudar('parado'); break;
      case 'cansado': if (this.quadros >= CANSADO_QUADROS) this.mudar('parado'); break;
      case 'shunshin': if (this.quadros >= (this.shunCfg?.invencivel ?? SHUNSHIN.invencivel)) this.mudar('parado'); break;
      case 'caido':
        if (this.equipe !== 'jogador' && !this.tentouRecuperar && !this.carregadoPor && this.z > 4 && this.quadros >= 6) {
          this.tentouRecuperar = true;
          if (Math.random() < (this.def.ia?.chanceRecuperar ?? 0)) { this.recuperar(); break; }
        }
        if (this.noChao && this.quadros >= 40) {
          if (this.vida <= 0) this.morrer();
          else { this.mudar('levantando', this.deBrucos ? 'levantando_frente' : 'levantando'); this.invencivel = 45; }
        }
        break;
      case 'levantando': if (this.quadros >= 20) { this.deBrucos = false; this.mudar('parado'); } break;
      case 'pouso': if (this.quadros >= (this.pousoDur ?? 8)) this.mudar('parado'); break;
      case 'transicao': if (this.quadros >= (this.transicaoDur ?? 30)) {
        const prox = this.transicaoProx; this.transicaoProx = null;
        if (prox && this.forma && this.vivo) { this.transicaoDur = prox.dur; this.mudar('transicao', prox.anim); } else this.mudar('parado');
      } break;
      case 'carregar': {
        const taxa = ({ ...CARGA, ...(this.def.carga || {}) }).taxa;
        const antes = Math.floor(this.chakra);
        this.chakra = Math.min(this.chakraMax, this.chakra + taxa * dt);
        if (Math.floor(this.chakra) !== antes) this.emitirChakra();
        if (this.chakra >= this.chakraMax) { this.modos.aoEncherCarga(); this.mudar('parado'); break; }   // Susanoo: encher carregando sobe de fase
        // entrada "carregar" (sem repetir) terminou: emenda no laço "carregar_laco" (com a forma: k1_carregar_laco)
        if (this.temSprite && this.animAtual === 'carregar' && !this.corpo.anims.isPlaying) this.tocar('carregar_laco');
        break;
      }
    }
    this.pousouQuadro = false;
    this.desenhar();
  }

  // Carga segurada (campo "carga" do golpe: { de, max, limite, danoMax, empurraoMax, raioMax }; pedido do usuário em 2026-12-03 para o
  // Rasengan): no tique "de" da preparação, se o jogador ainda segura o botão que fechou o comando (botaoCarga, posto pelo
  // ControleJogador; a IA nunca segura), o golpe para nesse quadro com a animação pausada e a esfera cresce; uma barra acima da cabeça
  // mostra a carga (cheia em "max" quadros). Soltar o botão (ou chegar a "limite" quadros) continua o golpe. O nível 0–1 multiplica o
  // dano (até danoMax), o empurrão (até empurraoMax) e o tamanho da esfera (até raioMax). Devolve true enquanto segura.
  atualizarCarga(g, dt) {
    const c = g.carga;
    if (!this.cargaAtiva) {
      if (!this.botaoCarga || this.equipe !== 'jogador') { this.finalizarCarga(g); return false; }
      this.cargaAtiva = true; this.cargaQ = 0;
      this.cargaAnimPropria = false;
      if (this.temSprite && c.anim && this.resolverAnim(c.anim)) { this.cargaAnimPropria = true; this.tocar(c.anim); }   // `carga.anim`: tira própria em laço enquanto segura (sem ela congela um quadro do golpe)
      else if (this.temSprite) this.corpo.anims.pause();
    }
    this.cargaQ += dt * QPS;
    this.cargaNivel = Math.min(1, this.cargaQ / (c.max ?? 90));
    // carga.laco { de, ate, q }: enquanto segura, as mãos continuam moldando (os quadros de..ate em laço, q tiques cada) em vez de congelar
    const lc = c.laco, fr = lc && this.temSprite && this.corpo.anims.currentAnim?.frames;
    if (fr) this.corpo.anims.setCurrentFrame(fr[Math.min(fr.length - 1, lc.de + (Math.floor(this.cargaQ / (lc.q ?? 4)) % (lc.ate - lc.de + 1)))]);
    this.quadros = c.de ?? 12;
    if (this.botaoCarga && this.cargaQ < (c.limite ?? 240)) return true;
    this.finalizarCarga(g);
    return false;
  }

  finalizarCarga(g) {
    const c = g.carga, n = this.cargaNivel || 0;
    if (this.cargaAtiva && this.temSprite) {
      if (this.cargaAnimPropria) { this.cargaAnimPropria = false; this.tocar(g.anim); }   // volta à tira do golpe (use `retoma` para cair no quadro certo)
      const fr = c.retoma != null && this.corpo.anims.currentAnim?.frames;   // volta ao quadro do tique "de", para a estocada cair no tique certo
      if (fr) this.corpo.anims.setCurrentFrame(fr[Math.min(fr.length - 1, c.retoma)]);
      this.corpo.anims.resume();
    }
    this.cargaAtiva = false; this.cargaFeita = true;
    if (n <= 0) return;
    const G = this.golpe;
    G.dano = Math.round((g.dano ?? 0) * (1 + ((c.danoMax ?? 1.6) - 1) * n));
    G.empurrao = Math.round((g.empurrao ?? 0) * (1 + ((c.empurraoMax ?? 1.5) - 1) * n));
    if (n >= 1) { G.tremor = (g.tremor ?? 0.012) * 1.5; G.pausa = (g.pausa ?? 8) + 4; }
    this.cargaNivelFinal = n;
  }

  // Barra de carga acima da cabeça (só enquanto segura). Laranja/preto/azul de Konoha; pisca quando enche.
  desenharCarga(yTela) {
    if (!this.cargaAtiva) { this.barraCarga?.setVisible(false); return; }
    if (!this.barraCarga) this.barraCarga = this.scene.add.graphics();
    const n = this.cargaNivel || 0, L = 32, x = Math.round(this.x - L / 2 - 1), y = Math.round(yTela - (this.def.desenho?.alturaBarraCarga ?? 104));
    const g = this.barraCarga.clear().setVisible(true).setDepth(PROF.EFEITOS + 1);
    g.fillStyle(0x000000, 0.85).fillRect(x, y, L + 2, 6);                     // contorno
    g.fillStyle(0x1b2a4a, 1).fillRect(x + 1, y + 1, L, 4);                     // fundo
    const cheio = n >= 1, pisca = cheio && Math.floor(this.relogio / 4) % 2 === 0;
    const cor = pisca ? 0xffffff : cheio ? 0xffd23f : 0x2f8dff;
    g.fillStyle(cor, 1).fillRect(x + 1, y + 1, Math.round(L * n), 4);
    if (!cheio && n > 0) g.fillStyle(0x9fe6ff, 1).fillRect(x + 1, y + 1, Math.round(L * n), 1);   // brilho em cima
  }

  // Rasengan correndo (campo "corrida" do golpe: { anim, velocidade, maxQuadros, alcanceGatilho, ponto, estocadaDe }): depois da carga
  // ("inicio") o lutador corre com a esfera na mão e só então dá a estocada (a parte ativa do golpe). Estoca quando um inimigo
  // entra no alcance à frente, quando Ataque/Pulo é apertado de novo, após maxQuadros (75) ou no limite da arena.
  iniciarCorridaGolpe(g) {
    const c = g.corrida, a = this.corpo.anims;
    this.corridaAtiva = { q: 0, estocar: false, olhar: this.olhar, idx: this.temSprite ? Math.max(0, (a.currentFrame?.index ?? 1) - 1) : 0 };
    this.tocar(c.anim || 'rasengan_correr');
  }

  atualizarCorridaGolpe(g, dt) {
    const c = g.corrida, ca = this.corridaAtiva;
    ca.q += dt * QPS;
    this.olhar = ca.olhar;                                   // não vira durante a corrida
    this.x += this.olhar * (c.velocidade ?? this.def.atributos.velocidade * 1.9) * dt;
    let estocar = ca.estocar || ca.q >= (c.maxQuadros ?? 75);
    if (!estocar) {
      const [lo, hi] = this.limitesX();
      estocar = (this.olhar > 0 && this.x >= hi - 1) || (this.olhar < 0 && this.x <= lo + 1);
    }
    if (!estocar) {
      const gat = c.alcanceGatilho ?? 60, py = g.caixa?.profundidade ?? 14;
      estocar = this.alvosCache.some((a) => {
        const d = (a.x - this.x) * this.olhar;
        return a !== this && a.vivo && a.equipe !== this.equipe && typeof a.receberGolpe === 'function' && d >= -6 && d <= gat
          && Math.abs(a.y - this.y) <= py && (a.z ?? 0) < 50;
      });
    }
    if (estocar) {
      const idx = c.estocadaDe ?? ca.idx;
      this.corridaAtiva = null; this.corridaFeita = true;
      this.quadros = g.inicio;                               // a parte ativa começa já
      this.tocar(g.anim);
      const fr = this.temSprite && this.corpo.anims.currentAnim?.frames;
      if (fr && idx > 0) this.corpo.anims.setCurrentFrame(fr[Math.min(idx, fr.length - 1)]);
    }
  }

  // "fxGolpe": [{ chave, x, y, quadro?, quando?: 'acerto'|'pouso', acerto?, segue?, chao?, reserva? }] — efeito colado ao golpe. x à frente do lutador,
  // y acima dos pés (com "chao": acima do chão, ignora a altura do pulo). Sem "quando": no tique "quadro" do golpe (padrão: inicio).
  // "acerto": no N-ésimo acerto do golpe (padrão 1). "pouso": ao tocar o chão durante o golpe. "segue": o efeito acompanha o lutador.
  // Extensões (2026-12-07, fx da areia/corvos): `escala`, `origemX` (0 = âncora na esquerda; espelha com o lado), `alpha`;
  // `noAlvo` (no ponto gravado pelo `naAlvo` do golpe; sem ele, no último alvo acertado), `nosPresos` (um por alvo de `L.prisao`, seguindo-o),
  // `voa` (quadros: sai do dono e voa até o alvo), `segura: [de, ate]` (repete esses quadros até soltar e então toca o resto; `fecha: false` = some em fade),
  // e quando soltar: `enquantoStatus` (tipo de status no alvo), `soltaEm` (quadro do golpe) ou, por padrão, quando o golpe acaba.
  // Mão (2026-12-11, Zaku/Dosu: "o sopro sai da barriga"): `def.maos.<anim>` = [[x à frente dos pés, y acima dos pés], ...] um ponto por quadro da tira
  // (px da tira, olhando para a direita; `maos._ombro` = [x, y] para o ângulo do braço, padrão [24, 66]). `quadroTira(g)`: quadro atual da tira do golpe (-1 se outra).
  // Posição na sequência da tira (0 = 1º quadro tocado), não o nº do quadro da folha: as tabelas têm um ponto por quadro tocado
  // (fuma_lancamento repete quadros da folha kunais_sequencia).
  posTira() { return (this.corpo?.anims?.currentFrame?.index ?? 1) - 1; }
  quadroTira(g = this.golpe) {
    const nome = this.nomeTira();
    return g && nome === g.anim ? this.posTira() : -1;
  }
  // `bocas` (2026-12-12, Katon do Sasuke: "o fogo sai da boca") tem o mesmo formato. Numa forma, a chave com o prefixo (`s2_chidori`) vale para o golpe `chidori`.
  pontoMao(anim = this.golpe?.anim, q = null) { return this.pontoTabela('maos', anim, q); }
  pontoBoca(anim = this.golpe?.anim, q = null) { return this.pontoTabela('bocas', anim, q); }
  nomeTira() { return (this.corpo?.anims?.currentAnim?.key || '').split(':')[1]?.split('#')[0]?.split('~')[0]; }   // `~ritmo` (cópia da tira com ritmo) conta como a tira
  pontoTabela(tab, anim, q = null) {
    const T = this.def[tab];
    if (!T || !anim) return null;
    const nome = this.nomeTira(), pref = this.prefixoTira ? this.prefixoTira + anim : null;
    const chave = pref && T[pref] && (q != null || nome === pref) ? pref : anim, lista = T[chave];
    if (!lista) return null;
    const i = q ?? (nome === chave ? this.posTira() : NaN), p = lista[i];
    if (!p) return null;
    const e = this.def.desenho?.escala ?? 1;
    return [p[0] * e, p[1] * e];
  }
  // Ponto da tira que toca AGORA (carga/corrida do Chidori têm tira própria, diferente de `g.anim`).
  pontoTiraAtual(tab) {
    const nome = this.nomeTira(), p = nome && this.def[tab]?.[nome]?.[this.posTira()];
    if (!p) return null;
    const e = this.def.desenho?.escala ?? 1;
    return [p[0] * e, p[1] * e];
  }
  // Saída do projétil: boca (fogo) ou mão do quadro atual; `projetil.saida: "boca" | "mao"` força uma; sem ponto, null (usa saidaX/altura).
  pontoSaida(g) {
    const s = g.projetil?.saida;
    return (s !== 'mao' && this.pontoBoca(g.anim)) || (s !== 'boca' && this.pontoMao(g.anim)) || null;
  }
  anguloBraco(anim = this.golpe?.anim) {
    const p = this.pontoMao(anim), o = this.def.maos?._ombro ?? [24, 66];
    if (!p) return 0;
    const g = -Math.atan2(p[1] - o[1], Math.max(4, p[0] - o[0])) * 180 / Math.PI, lim = this.def.maos?._limite ?? 40;
    return Math.max(-lim, Math.min(lim, g)) * this.olhar;   // mão acima do ombro: o vento sobe; até ±40° (`maos._limite`); espelha com o lado
  }

  dispararFxGolpe(g, filtro) {
    g.fxGolpe.forEach((f, i) => {
      if ((!f.cadaAcerto && this.fxGolpeFeitos?.has(i)) || !filtro(f)) return;   // `cadaAcerto` (2026-12-12, senbon/gelo da Haku): toca em todo acerto, no alvo atingido
      (this.fxGolpeFeitos ??= new Set()).add(i);
      const chave = !f.reserva || temFx(this.scene, f.chave) ? f.chave : f.reserva;
      const olhar = this.olhar, ev = this.golpe?.evento;
      const depth = f.atras ? PROF.LUTADORES + this.y - 0.5 : PROF.EFEITOS;   // `atras`: por trás do corpo (Inner Sakura)
      const alvos = f.nosPresos ? (this.prisao?.alvos || []).map((p) => p.a) : f.cadaAcerto || (f.noAlvo && !g.alvoFixo) ? [this.ultimoAcertado].filter(Boolean) : [null];
      for (const alvo of alvos) {
        const fixo = f.noAlvo && !alvo ? g.alvoFixo : null;
        const ref = () => (alvo ? [alvo.x, alvo.y - (f.chao ? 0 : (alvo.z ?? 0))] : fixo ? [fixo.x, fixo.y] : null);
        // `naMao`: true = ponto da mão do quadro atual da tira (com `segue`, acompanha a mão quadro a quadro); número = ponto daquele quadro; sem ponto, x/y.
        let ultMao = null; const kE = this.kEsc();
        const xy = () => { if (!f.naMao) return [(f.x ?? 0) * kE, (f.y ?? 0) * kE]; const m = this.pontoMao(g.anim, typeof f.naMao === 'number' ? f.naMao : null); if (m) ultMao = m; return ultMao ? [ultMao[0] + (f.dx ?? 0), ultMao[1] - (f.dy ?? 0)] : [(f.x ?? 0) * kE, (f.y ?? 0) * kE]; };   // `dx`/`dy` (leões da Hinata): desvio a partir da mão (dy > 0 = mais baixo)
        const pos = () => { const r = ref(), [fx, fy] = xy(); return r ? [r[0] + olhar * (f.x ?? 0), r[1] - (f.y ?? 0)] : [this.x + olhar * fx, this.y - (f.chao ? 0 : this.z) - fy]; };
        const ini = f.voaDe ? [this.x + olhar * f.voaDe[0] * kE, this.y - this.z - f.voaDe[1] * kE] : [this.x, this.y - this.z - 30 * kE], t0 = this.relogio ?? 0;   // `voaDe: [x, altura]` (2026-12-12, guarda-chuva do Chuva): de onde o `voa` parte (padrão: peito)
        const posVoo = f.voa ? () => { const k = Math.min(1, ((this.relogio ?? 0) - t0) / f.voa), [x1, y1] = pos(); return [ini[0] + (x1 - ini[0]) * k, ini[1] + (y1 - ini[1]) * k]; } : pos;
        const [x, y] = posVoo();
        const soltar = () => (f.enquantoStatus && alvo ? !alvo.vivo || alvo.removido || !alvo.status?.tem?.(f.enquantoStatus)
          : f.soltaEm != null ? this.quadros >= f.soltaEm || this.estado !== 'golpe' || this.golpe?.evento !== ev
          : this.estado !== 'golpe' || this.golpe?.evento !== ev || this.removido);
        const angFixo = typeof f.angulo === 'number' ? f.angulo * (f.espelhaAngulo ? olhar : 1) : 0;   // `angulo` em graus; `espelhaAngulo`: positivo = gira para baixo à frente nos dois lados; "braco": do ombro à mão, a cada quadro
        const ang = f.angulo === 'braco' ? () => (this.estado === 'golpe' && this.golpe?.evento === ev && this.pontoMao(g.anim) ? this.anguloBraco(g.anim) : null) : null;
        const op = { depth, flipX: olhar < 0, escala: f.escala, origemX: f.origemX, alpha: f.alpha, angulo: f.angulo === 'braco' ? this.anguloBraco(g.anim) : angFixo || undefined, fps: f.fps, cor: f.corPropria ? {} : undefined };   // `corPropria` (Selo 2, 2026-12-15): folha já pintada, não leva o corFx da forma   // `angulo` em graus; `fps` (Impacto no Solo do Lee): acelera a folha
        if (f.segura || f.origemX != null || f.voa || alvo || fixo) {
          let ultAng = op.angulo ?? 0;
          // `cresce: [escala inicial, final, quadros]` (Ōdama do Jiraiya, 2026-12-14): a escala vai de uma à outra nesses quadros do golpe
          const esc = f.cresce ? () => f.cresce[0] + (f.cresce[1] - f.cresce[0]) * Math.min(1, ((this.relogio ?? 0) - t0) / f.cresce[2]) : null;
          if (esc) op.escala = f.cresce[0];
          fxSegurado(this.scene, chave, x, y, { ...op, escalaFn: esc, segura: f.segura, soltar: f.segura ? soltar : null, fecha: f.fecha, pos: (f.segue || alvo || f.voa) ? posVoo : null,
            ang: ang && f.segue ? () => { const a = ang(); if (a != null) ultAng = a; return ultAng; } : null });
          continue;
        }
        const spr = tocarFx(this.scene, chave, x, y, { ...op, laco: f.laco });
        if (spr && f.alpha != null) spr.setAlpha(f.alpha);
        // Folha em laço (`laco: true` ou `laco` no assets.json; Investida do Gaara: areia debaixo dele) dura até o golpe acabar e some num fade curto.
        const emLaco = spr && spr.anims?.repeat === -1;
        if (spr && (f.segue || emLaco)) {
          const a0 = spr.alpha;
          const seguir = (_t, dms = 16.7) => {
            if (!spr.active) return;
            if (emLaco && !spr.saindo && (soltar() || this.removido)) spr.saindo = true;
            if (spr.saindo) { spr.setAlpha(spr.alpha - a0 * dms / 120); if (spr.alpha <= 0.01) { spr.destroy(); return; } }   // fade de 120 ms
            if (!f.segue || this.removido) return;
            const [nx, ny] = pos(); spr.setPosition(Math.round(nx), Math.round(ny));
            if (f.atras) spr.setDepth(PROF.LUTADORES + this.y - 0.5);
          };
          this.scene.events.on('postupdate', seguir);
          spr.once('destroy', () => this.scene?.events?.off('postupdate', seguir));
        }
      }
    });
  }

  // Golpes de efeito instantâneo no tique `inicio` (Lote 14): armadilha, Kai e pétalas (ver Tecnicas.js).
  tecnicaInstantanea(g) {
    this.projDisparado = true;
    if (g.armadilha) armarArmadilha(this, g);
    if (g.kai) aplicarKai(this, g);
    if (g.petalas) soltarPetalas(this, g);
    if (g.selo) desenharSelo(this, g);
    if (g.barreira) erguerBarreira(this, g);
    if (g.anel) desenharAnel(this, g);
    if (g.sopro) iniciarSopro(this, g);                 // Zaku: corrente de ar que mexe em itens/projéteis/inimigos (TecnicasZaku.js)
    if (g.imagens) criarImagens(this, g);               // Kin: cópias translúcidas só visuais (TecnicasKin.js)
    if (g.sinos) armarSinos(this, g);                   // Kin: sinos cravados no chão que pulsam
    if (g.prisao) (g.prisao.visual === 'ninken' ? iniciarNinken : iniciarPrisao)(this, g);   // Kin: agulhas cercam até 3 alvos (2 rajadas); Kakashi: cães do Ninken (1 acerto)
    if (g.cloneExplosivo) criarCloneExplosivo(this, g);   // Kakashi: cópia do dono que explode depois (TecnicasKakashi.js)
    if (g.kamui) iniciarKamui(this, g);                   // Kakashi: vórtice que puxa, fere e engole (TecnicasKakashi.js)
    if (g.serpentes && !semDesenhoPorArte(this, g, g.serpentes)) criarSerpentes(this, g.naAlvo ? serpentesNaAlvo(this, g) : g);           // Orochimaru: serpentes saem do chão sobre a área do golpe (só visual; TecnicasOrochimaru.js)
    if (g.serpenteGigante) invocarSerpenteGigante(this, g);   // Orochimaru: serpente gigante com faixa de aviso e acerto em todo inimigo na faixa
    if (g.teleCorvos || g.teleporte) teleCorvos(this, g);
    if (g.cloneAgua) criarCloneAgua(this, g);                 // Itachi: clone de água que corre até o alvo e golpeia ou explode (TecnicasItachi.js)
    if (g.tsukuyomi) iniciarTsukuyomi(this, g);               // Itachi: prende o alvo no mundo do Tsukuyomi (TecnicasItachi.js)
    if (g.henge) usarHenge(this, g);                          // Mizuki: disfarce (TecnicasItachi.js)                    // Itachi: some em corvos e reaparece às costas do inimigo (TecnicasItachi.js)
    if (temTecnicaFl(g)) tecnicaFloresta(this, g);            // Floresta (Lote 22): clones de ilusão e chuva de senbon (TecnicasFloresta.js)
    if (temTecnicaNv(g)) tecnicaNevoa(this, g);               // Névoa (comuns, 2026-12-12): colunas do Gêiser (TecnicasNevoa.js)
    if (temTecnicaSp(g)) tecnicaSupremo(this, g);             // secretos supremos do Kakashi e do Gaara (TecnicasSupremos.js)
    if (temTecnicaNeji(g)) tecnicaNeji(this, g);              // secretos do Neji: 128 Palmas em área e Kaiten Supremo (TecnicasNeji.js)
    if (temTecnicaShino(g)) tecnicaShino(this, g);
    if (temTecnicaShikamaru(g)) tecnicaShikamaru(this, g);
    if (temTecnicaKabuto(g)) tecnicaKabuto(this, g);   // Kabuto: Shōsen (TecnicasKabuto.js)
    if (temTecnicaJiraiya(g)) tecnicaJiraiya(this, g);   // Jiraiya: Gamaken lutador (TecnicasJiraiya.js)
    if (temTecnicaKisame(g)) tecnicaKisame(this, g);
    if (temTecnicaJirobo(g)) tecnicaJirobo(this, g);   // Jirōbō: Domo, Muralha que Engole, Prisão do Golem (TecnicasJirobo.js)
    if (temTecnicaSakon(g)) tecnicaSakon(this, g);   // Sakon: Rashōmon e Parasita (TecnicasSakon.js)
    if (temTecnicaTayuya(g)) tecnicaTayuya(this, g);   // Tayuya: Doki, vermes, correntes, ilusão (TecnicasTayuya.js)
    if (temTecnicaKimimaro(g)) tecnicaKimimaro(this, g);   // Kimimaro: ossos do chão, Sawarabi, Yanagi (TecnicasKimimaro.js)
    if (temTecnicaKidomaru(g)) tecnicaKidomaru(this, g);   // Kidōmaru: Armadura de Ouro, Aranha Gigante, flechas do arco (TecnicasKidomaru.js)
    if (temTecnicaTsunade(g)) tecnicaTsunade(this, g);   // Tsunade: Katsuyu e Tsūtenkyaku (TecnicasTsunade.js)     // Kisame: Goshokuzame e Suirō Same Odori (TecnicasKisame.js)
    if (temTecnicaChoji(g)) tecnicaChoji(this, g);   // Chōji: Nikudan, Baika, braço gigante (TecnicasChoji.js)   // Shikamaru: sombras (Kagemane, armadilha, Kubi Shibari, tronco, Xeque-Mate; TecnicasShikamaru.js)
    if (temTecnicaKankuro(g)) tecnicaKankuro(this, g);            // Shino: insetos kikaichū (enxame, coluna, armadilha, clone, nuvem, Mushi Dama, Infestação; TecnicasShino.js)
  }

  // Folga do relógio do golpe nos acertos múltiplos: com velAtaque o tempo anda em passos > 1 quadro e o acerto cai entre dois passos (meio passo para cada lado).
  tolAcerto() { const v = this.velAtq(); return v > 1 ? v / 2 : 0.01; }

  // Velocidade de ataque: buff `velAtaque` dos modos x status `surdez` (Dosu). < 1 deixa o golpe mais longo (relógio e tira andam mais devagar).
  velAtq() { return (this.def.buffs?.velAtaque ?? 1) * this.status.multVelAtaque(); }

  atualizarGolpe(alvos, dt = 1 / 60) {
    const g = this.golpe;
    if (this.carregado?.carregadoPor === this) this.carregado.seguirCarregador();   // `carrega`: o alvo acompanha no mesmo tique (sem atraso de 1 quadro)
    if (g.aviso) desenharAviso(this, g);   // área que vai acertar, pulsando no chão (chefe Orochimaru)
    if (this.saltoEm != null && this.quadros >= this.saltoEm) { this.saltoEm = null; this.iniciarSalto(g); }   // `salto.atraso`: sobe junto com a pose da tira
    if (g.invencivelAte != null || g.deslizeInicial) esquivarGolpe(this, g, dt);   // Investida de Precisão: invencível e desliza antes da palma
    // `segura: { de, quadros, tremor? }` (Gōkakyū Supremo, rodada 4): no quadro `de` do golpe a tira e o relógio param por `quadros` (inspiração/carga)
    if (g.segura && !this.seguraFeita && this.quadros >= g.segura.de) {
      if (this.seguraQ == null) { this.seguraQ = 0; if (this.temSprite) this.corpo.anims.pause(); if (g.segura.tremor) tremer(this.scene, g.segura.quadros * 1000 / QPS, g.segura.tremor); }
      this.seguraQ += dt * QPS; this.quadros = g.segura.de;
      if (this.seguraQ < g.segura.quadros) return;
      this.seguraFeita = true; if (this.temSprite) this.corpo.anims.resume();
    }
    // `seguraTira: { quadro, de, ate }` (2026-12-12, Lanças de terra: mão no chão durante o aviso): entre os quadros `de`..`ate` do golpe a tira fica
    // parada no quadro `quadro` (índice na lista `quadros` da animação), mas o relógio do golpe segue (aviso, fx e acerto no tempo de sempre)
    if (g.seguraTira && this.temSprite && this.corpo.anims?.currentAnim) {
      const st = g.seguraTira, dentro = this.quadros >= st.de && this.quadros < st.ate;
      if (dentro && !this.corpo.anims.isPaused) { const fr = this.corpo.anims.currentAnim.frames[st.quadro]; this.corpo.anims.pause(fr); this.seguraTiraOn = true; }
      else if (!dentro && this.seguraTiraOn && this.quadros >= st.ate && this.congelado <= 0) { this.seguraTiraOn = false; this.corpo.anims.resume(); }
    }
    // `animTroca: [{ quadro, anim }]` (Rendan, rodada 3): no quadro do golpe troca a tira do corpo sem zerar o relógio (salto -> queda)
    if (g.animTroca && this.temSprite) for (let i = this.animTrocaI + 1; i < g.animTroca.length && this.quadros >= g.animTroca[i].quadro; i++) {
      this.animTrocaI = i; if (this.resolverAnim(g.animTroca[i].anim)) this.tocar(g.animTroca[i].anim);
    }
    // `preparo: { anim, quadros }` (2026-12-12, Chidori Negro "mal dá para ver a carga"): antes do golpe toca a tira de carga por `quadros`; depois o relógio do golpe recomeça do 0
    if (g.preparo && !this.preparoFeito) {
      if (!this.preparoAtivo) { this.preparoAtivo = true; if (this.temSprite && this.resolverAnim(g.preparo.anim)) this.tocar(g.preparo.anim); }
      if (this.quadros < (g.preparo.quadros ?? 30)) return;
      this.preparoFeito = true;
      if (g.corrida) this.quadros = g.inicio;   // com corrida, a carga já foi a preparação: sai correndo (sem repetir a estocada da tira do golpe antes da corrida)
      else { this.quadros = 0; this.tocar(g.anim); }
    }
    if (g.carga && !this.cargaFeita && this.quadros >= (g.carga.de ?? 12) && this.atualizarCarga(g, dt)) return;
    if (!this.somAtaqueFeito && this.quadros >= g.inicio) {
      this.somAtaqueFeito = true;
      somAtaque(this, g);
    }
    if (g.corrida && !this.corridaFeita) {
      if (!this.corridaAtiva && this.quadros >= g.inicio) this.iniciarCorridaGolpe(g);
      if (this.corridaAtiva) { this.atualizarCorridaGolpe(g, dt); return; }
    }
    if (g.fumacaFim != null && !this.fumacaFimFeita && this.quadros >= g.fumacaFim) { this.fumacaFimFeita = true; this.fumaca(this.x, this.y - this.z - 40); }
    if (g.fxNoInicio && !this.fxInicioFeito && this.quadros >= g.inicio) {
      this.fxInicioFeito = true;
      const f = g.fxNoInicio, chave = !f.reserva || temFx(this.scene, f.chave) ? f.chave : f.reserva;   // "reserva": folha usada até a própria chegar
      const sprI = tocarFx(this.scene, chave, this.x + this.olhar * (g.fxNoInicio.x ?? 0), this.y - this.z - (g.fxNoInicio.y ?? 60), { depth: PROF.EFEITOS, flipX: this.olhar < 0 });   // espelha com o lado do golpe
      if (sprI && f.origem) sprI.setOrigin(this.olhar < 0 ? 1 - f.origem[0] : f.origem[0], f.origem[1]);   // `origem: [ox, oy]` (Daitoppa: a ponta do vento na boca), espelhada com o lado
    }
    if (g.fxGolpe) this.dispararFxGolpe(g, (f) => !f.quando && (f.quadroTira != null ? this.quadroTira(g) >= f.quadroTira : this.quadros >= (f.quadro ?? g.inicio)));
    if (g.escurece) escurecerCena(this, g);   // cenário escurece enquanto dura a cadeia (Juventude Sem Limites)
    if (g.silhuetas) atualizarSilhuetas(this, g);   // Assassinato Silencioso: silhuetas escuras em volta do alvo (TecnicasNevoa.js)
    if (g.espelhos) atualizarEspelhos(this, g);     // Makyō: cópias do dono pulando de espelho em espelho (TecnicasNevoa.js)
    if (g.kaiten || g.ritmo || g.contador || g.rastroImagens || g.animFinal || g.manter || g.rajada) atualizarNeji(this, g, dt, alvos);   // Neji: Kaiten devolve projéteis, ritmo da tira, contador de palmas, rastro (TecnicasNeji.js)
    if (g.poca) atualizarPoca(this, g, dt);         // Emboscada da Poça (Gōzu/Meizu): afunda e a poça desliza até o alvo (DuplaDemonio.js)
    // `recuaPerto: { distancia (60), passo (36) }` (kunai do Renegado, 2026-12-12): inimigo colado à frente = recua `passo` px até o `inicio` antes de arremessar
    if (g.recuaPerto) {
      if (this.recuaPx == null) { const a = inimigoMaisPerto(this, g.recuaPerto.distancia ?? 60); this.recuaPx = a && (a.x - this.x) * this.olhar >= -8 && Math.abs(a.y - this.y) < 30 ? (g.recuaPerto.passo ?? 36) : 0; }
      if (this.recuaPx > 0 && this.quadros < g.inicio) { const [lo, hi] = this.limitesX(); this.x = Phaser.Math.Clamp(this.x - this.olhar * this.recuaPx / Math.max(1, g.inicio) * dt * QPS * this.velAtq(), lo, hi); }
    }
    if (g.surge) atualizarSurge(this, g);   // Quinto Portão do Lee: some e reaparece colado/às costas do alvo (TecnicasLee.js)
    rastroDoGolpe(this, g);   // rastro de soco/chute/subida/giro (Rastros.js)
    if (g.corteTela && !this.corteFeito) corteDoGolpe(this, g);   // Itachi: corte de tela com o olho (genjutsu)
    const fimAtivo = g.inicio + g.ativo;
    if (g.avancoExato) {   // posição pelo relógio do golpe (não perde passo com velAtaque): dash do voo
      const f = Phaser.Math.Clamp((this.quadros - g.inicio) / g.ativo, 0, 1), [lo, hi] = this.limitesX(), ch = this.scene.chao, y1 = this.golpeY0 + (g.avancoY || 0) * f + (g.zigueY ? g.zigueY.amplitude * Math.sin(f * Math.PI * 2 * (g.zigueY.ciclos ?? 1)) : 0);   // `zigueY { amplitude, ciclos }` (Ninja do Som): troca de profundidade durante o avanço
      this.x = Phaser.Math.Clamp(this.golpeX0 + (g.avancoDir ?? this.olhar) * (g.avanco || 0) * f, lo, hi);
      this.y = ch ? Phaser.Math.Clamp(y1, ch.yMin, ch.yMax) : y1;
    }
    if (g.mergulho && !this.mergulhoFeito && this.quadros >= g.inicio) this.iniciarMergulho(g, alvos);   // Chidori do Eclipse: desce até o inimigo mais próximo
    const cerco = g.clones?.modo === 'cerco';
    if (cerco && !this.projDisparado) this.invocarClones(g, alvos);   // cerco: clones já no começo; o dono finaliza no "inicio"
    if (this.quadros >= g.inicio && this.quadros < fimAtivo) {
      if (g.sobe && !g.sobeFeito) { g.sobeFeito = true; this.vz = g.sobe; this.z = Math.max(this.z, 0.01); }   // Ascensão: o dono sobe junto com o alvo
      if (g.avanco && !g.avancoExato && !((g.investida || g.paraNoAcerto) && (this.acertou.size || this.acertosGolpe)) && this.quadros - g.inicio < (g.avancoAte ?? g.ativo)) this.x += (g.avancoDir ?? this.olhar) * g.avanco / (g.avancoAte ?? g.ativo) * dt * QPS * this.velAtq();   // proporcional ao tempo: o avanço total não muda com velAtaque; a investida para no 1º alvo (`avancoDir`: sentido do avanço, padrão para onde olha)
      if (g.avancoY && !g.avancoExato) { const ch = this.scene.chao; this.y += g.avancoY / g.ativo * dt * QPS * this.velAtq(); if (ch) this.y = Phaser.Math.Clamp(this.y, ch.yMin, ch.yMax); }   // avanço na profundidade (dash do voo)
      if (!this.projDisparado) {
        if (g.clones) this.invocarClones(g, alvos);
        else if (g.invocacao) this.invocarSapo(g);
        else if (g.itemArco) this.lancarItemPesado(g);
        else if (g.tipo === 'arremesso') this.lancarAgarrado();
        else if (temTecnica(g) || temTecnicaOro(g) || temTecnicaKk(g) || temTecnicaFl(g) || temTecnicaIt(g) || temTecnicaNv(g) || temTecnicaSp(g) || temTecnicaNeji(g) || temTecnicaShino(g) || temTecnicaKankuro(g) || temTecnicaShikamaru(g) || temTecnicaChoji(g) || temTecnicaKabuto(g) || temTecnicaJiraiya(g) || temTecnicaKisame(g) || temTecnicaTsunade(g) || temTecnicaJirobo(g) || temTecnicaKidomaru(g) || temTecnicaSakon(g) || temTecnicaTayuya(g) || temTecnicaKimimaro(g)) this.tecnicaInstantanea(g);
        else this.dispararProjetil(g);
      }
      for (const alvo of g.projetil || (g.clones && !cerco) || !g.caixa || (g.acertaDe != null && this.quadros < g.acertaDe) ? [] : alvos) {   // `acertaDe` (Leões Gêmeos da Hinata): a caixa só vale a partir desse quadro (o avanço do ativo não acerta antes do soco)
        if (alvo === this || !alvo.vivo) continue;
        if (g.investida && this.acertou.size && !this.acertou.has(alvo)) continue;   // investida: só o 1º alvo atingido
        // "acertos": N acerta o mesmo alvo N vezes, a cada "intervaloAcerto" quadros; só o último derruba (fúria de garras)
        // `ge`: o golpe como este alvo o vê (contraChefe pode trocar `acertos`: "chefe recebe dois golpes"); cada acerto é um sub-evento (D6.3)
        const ge = comContraChefe(g, alvo), na = ge.acertos > 1 ? ge.acertos : 1;
        const ma = na > 1 ? this.multiAcerto?.get(alvo) : null;
        if (this.acertou.has(alvo) && !(ma && ma.n < na && this.quadros - ma.q >= gapAcerto(ge, ma.n) - this.tolAcerto())) continue;
        if (this.atinge(alvo, g)) {
          const ultimo = na <= 1 || (ma?.n ?? 0) + 1 >= na;
          const gg0 = ultimo ? ge : { ...ge, derruba: false, lanca: undefined, empurrao: ge.empurraoParcial ?? 3, atordoamento: gapAcerto(ge, (ma?.n ?? 0) + 1) + 14, ...(Array.isArray(ge.parcial) ? (ge.parcial[ma?.n ?? 0] || {}) : (ge.parcial || {})) };   // `parcial`: o que muda nos acertos que não são o último (ex.: Ascensão lança no 1º)
          const gg = na > 1 ? subEvento(gg0, 'n' + ((ma?.n ?? 0) + 1)) : gg0;
          const r = alvo.receberGolpe(this, gg);
          if (!r) continue;
          this.acertou.add(alvo);
          if (g.investida?.quadroAcerto != null && !this.investidaPulou && this.quadros < fimAtivo) {   // acertou antes do fim da corrida: pula para a cabeçada e começa a recuperação
            this.investidaPulou = true;
            const fr = this.temSprite && this.corpo.anims.currentAnim?.frames;
            if (fr) this.corpo.anims.setCurrentFrame(fr[Math.min(g.investida.quadroAcerto, fr.length - 1)]);
            this.quadros = fimAtivo;
          }
          if (na > 1) {   // q = quando o acerto estava marcado (não quando o passo de velAtaque o alcançou): sem isso o 4º acerto escorrega para fora do golpe
            const iv = gapAcerto(ge, ma?.n ?? 0), v = Math.max(1, this.velAtq());
            (this.multiAcerto ??= new Map()).set(alvo, { n: (ma?.n ?? 0) + 1, q: ma ? (this.quadros - (ma.q + iv) < v ? ma.q + iv : this.quadros - (v - 1)) : this.quadros });
          }
          if (gg.puxar && r !== 'kawarimi' && !alvo.ultimaDefesa && alvo.vivo && !alvo.removido) {   // garra que traz o alvo para perto
            const [lo, hi] = this.limitesX();
            alvo.x = Phaser.Math.Clamp(this.x + this.olhar * gg.puxar, lo, hi);   // `gg`: `parcial[i].puxar: 0` desliga o puxão num acerto (Chicote d'água: só o 2º puxa)
            alvo.y += (this.y - alvo.y) * 0.6;
            tocarFx(this.scene, 'fx:riscos', (alvo.x + this.x) / 2 + this.olhar * 30, alvo.y - 44, { flipX: this.olhar > 0, depth: PROF.EFEITOS });
          }
          if (alvo === this.agarrado && alvo.agarrador !== this) this.agarrado = null;   // o 3º golpe soltou derrubando
          if (r === 'kawarimi') continue;     // o alvo se substituiu: sem combo, chakra nem pausa
          if (gg.derruba) finalizador(this, alvo, gg);                       // Eco Residual (Dosu): acerto que derruba aplica o status finalizador
          if (ultimo && g.explode && !g.projetil) explosaoNoAlvo(this, gg, alvo);   // Combo Ressonância: explosão pequena no último acerto
          if (g.descarga && ultimo && !this.descargaFeita) { this.descargaFeita = true; this.descarregar(g, alvo); }   // Chidori Negro: descarga em área em volta do alvo principal
          this.acertosGolpe = (this.acertosGolpe || 0) + 1; this.ultimoAcertado = alvo;
          if (g.carrega && !this.carregado && !alvo.chefe && alvo.vivo && !alvo.removido) { this.carregado = alvo; alvo.carregadoPor = this; alvo.carregadoEv = g.evento; alvo.seguirCarregador(); }
          if (g.fxGolpe) this.dispararFxGolpe(g, (f) => f.quando === 'acerto' && (f.cadaAcerto || (f.acerto ?? 1) === this.acertosGolpe));
          if (gg.soStatus) continue;   // genjutsu sem dano: sem combo, chakra nem pausa
          this.combo += 1; this.tempoCombo = 90;
          this.chakra = Math.min(this.chakraMax, this.chakra + (g.ganhoChakra ?? 2));
          this.emitirChakra();
          if (this.equipe === 'jogador') this.emitirCombo();
          // pausa de impacto nos dois lados (alvos que não são lutadores, como caixotes, ignoram)
          const n = alvo.ultimaDefesa ? PAUSA_DEFENDIDO
            : (g.pausa ?? (g.custoChakra ? PAUSA_JUTSU : g.derruba ? PAUSA_FORTE : PAUSA_NORMAL));
          if (alvo.aplicarPausa) { this.aplicarPausa(n); alvo.aplicarPausa(n); }
        }
      }
    }
    if (g.noPouso && this.pousouQuadro && this.quadros < fimAtivo) this.quadros = fimAtivo;   // golpe de pouso: acertou (ou não) no quadro do pouso, vai direto à recuperação
    // encadear combo na janela de recuperação
    if (this.quadros >= fimAtivo && this.filaAtaque && g.proximo && this.def.golpes[g.proximo]) {
      this.usarGolpe(this.proximoDoCombo(g));
      return;
    }
    const inv = g.investida;                                   // Investida Bestial: errou = desliza e fica muito tempo vulnerável
    const errou = !!inv && !this.acertou.size;
    if (errou && inv.animErro && !this.animErroFeita && this.quadros >= fimAtivo) { this.animErroFeita = true; this.tocar(inv.animErro); }   // errou: troca para a tira de deslize/tonto
    if (errou && this.quadros >= fimAtivo && this.quadros < fimAtivo + (inv.deslizaQuadros ?? 20)) {
      const [lo, hi] = this.limitesX();
      this.x = Phaser.Math.Clamp(this.x + this.olhar * (inv.desliza ?? 30) / (inv.deslizaQuadros ?? 20) * dt * QPS, lo, hi);
    }
    if (this.quadros >= fimAtivo + (errou ? (inv.recuperacaoErro ?? g.recuperacao) : g.recuperacao)) {
      if (g.encadeia && this.modos.encadear(g)) return;   // secreto em cadeia: o próximo golpe sai sozinho (sem custo nem recarga)
      if (g.encadeia && !g.secretoId && this.usarGolpe(g.encadeia)) return;   // golpe comum que encadeia outro golpe da ficha (Impulso de Ar -> rajada): sem custo nem recarga próprios
      this.golpe = null;
      if (this.armaGasta) this.consumirItem();
      if (this.agarrado && this.agarrado.agarrador === this) this.mudar('agarrar');   // voltou a segurar
      else if (this.noChao || this.voando) this.mudar('parado'); else this.mudar('pulo', this.longo ? 'pulo_longo' : 'pulo');
    }
  }

  // ---------- Eclipse da Maldição e Selo 2 (Lote 13) ----------
  // Voo: enquanto o secreto de estado com `voo: { altura, velocidade, dash }` dura, o lutador fica em z = altura (sem gravidade), anda livre, não é agarrado
  // e golpe que o derrubaria só o deixa em "dano" curto. `zAcerto`: para quem ataca, o corpo no ar fica na metade da altura (a melee de chão ainda o alcança).
  get voando() { return this.vida > 0 && !!this.modos.voo(); }   // morto não voa: cai e vira KO ao tocar o chão (o estado acaba no ko)
  get zAcerto() { return this.voando ? this.z * 0.5 : this.z; }

  atualizarVoo(dt) {
    const v = this.voando ? this.modos.voo() : null;   // morto não voa
    if (v) {
      this.voouAntes = true;
      const alt = v.altura ?? 70;
      this.vz = 0;
      this.z = this.z < alt ? Math.min(alt, Math.max(this.z, 0.01) + (v.subida ?? 420) * dt) : alt;
      return;
    }
    if (!this.voouAntes) return;
    this.voouAntes = false;
    if (this.z > 0 && ['parado', 'andar', 'defesa'].includes(this.estado)) this.mudar('pulo');   // acabou o voo (final ou interrupção): desce normalmente
  }

  // Pulo no voo: avanço rápido (`voo.dash: { distancia, quadros, invencivel }`) na direção segurada (padrão: frente), sem dano; é um golpe local "voo_dash".
  dashVoo() {
    const d = this.modos.voo()?.dash;
    if (!d || this.ocupado || this.estado === 'carregar') return false;
    const dx = Math.sign(this.dirSegurada || 0), dy = Math.sign(this.dirVSegurada || 0), dirX = dx || (dy ? 0 : this.olhar);
    this.invencivel = Math.max(this.invencivel, d.invencivel ?? 8);
    this.rastro(this.x, this.x + dirX * d.distancia);
    return this.usarGolpe('voo_dash', { nome: 'voo_dash', anim: 'voo_dash', provisorio: true, inicio: 0, ativo: d.quadros ?? 10, recuperacao: 2, dano: 0,
      avanco: dirX ? d.distancia : 0, avancoDir: dirX || undefined, avancoY: dy * d.distancia * 0.6, avancoExato: true });
  }

  // `mergulho: { alcance, velocidade }` (Chidori do Eclipse): no tique `inicio` mira o inimigo vivo mais próximo (até `alcance` px; sem alvo, mergulha à frente)
  // e desce até ele em linha reta; o golpe usa `noPouso` (a caixa só vale ao tocar o chão).
  iniciarMergulho(g, alvos) {
    this.mergulhoFeito = true;
    const m = g.mergulho, z0 = Math.max(this.z, 1);
    let alvo = null, dmin = m.alcance ?? 300;
    for (const a of alvos || []) {
      if (a === this || !a.vivo || a.removido || a.equipe === this.equipe || !a.status) continue;
      const d = Math.hypot(a.x - this.x, (a.y - this.y) * 2.2);
      if (d <= dmin) { dmin = d; alvo = a; }
    }
    const tx = alvo ? alvo.x : this.x + this.olhar * (m.semAlvo ?? 120), ty = alvo ? alvo.y : this.y;
    if (alvo) this.olhar = Math.sign(alvo.x - this.x) || this.olhar;
    // `pousoEm` (tique do golpe, 2026-12-07): o mergulho dura o que falta até esse tique, para o pouso cair no quadro da tira em que a mão bate no chão
    const T = m.pousoEm != null ? Math.max(0.05, (m.pousoEm - this.quadros) / (QPS * this.velAtq()))
      : Phaser.Math.Clamp(Math.hypot(tx - this.x, (ty - this.y) * 2.2) / (m.velocidade ?? 480), 0.18, 0.6);
    this.mergulho = { vx: (tx - this.x) / T, vy: (ty - this.y) / T };
    this.vz = -z0 / T;
  }

  // `descarga: { raio, dano, status }` (Chidori Negro): no último acerto no alvo principal, todo inimigo num raio em volta dele leva um acerto extra (evento próprio, :d).
  descarregar(g, principal) {
    const d = g.descarga, raio = d.raio ?? 70, s = this.scene;
    const gd = { nome: `${g.nome}:descarga`, dano: d.dano ?? 30, status: d.status, tipoDano: 'jutsu', elemento: g.elemento, derruba: false, empurrao: 4, atordoamento: 20, pausa: 4,
      evento: g.evento != null ? subEvento(g, 'd').evento : undefined };
    // `descarga.fx` (padrão "fx:descarga", 160x96, âncora na base): o clarão em área tocado no chão em volta do alvo principal; sem a folha, só os raios em código
    const chaveD = d.fx ?? 'fx:descarga';
    tocarFx(s, chaveD, principal.x, principal.y + 2, { depth: PROF.LUTADORES + principal.y + 2 });
    for (const a of this.alvosCache) {
      if (a === this || a === principal || !a.vivo || a.removido || a.equipe === this.equipe || !a.status) continue;
      if (Math.hypot(a.x - principal.x, (a.y - principal.y) * 2.2) > raio) continue;
      const r = a.receberGolpe(this, gd);
      if (!r || r === 'kawarimi') continue;
      this.contarAcerto(gd, a);
      const x0 = Math.round(principal.x), y0 = Math.round(principal.y - principal.z - 36), x1 = Math.round(a.x), y1 = Math.round(a.y - a.z - 36);   // raio provisório, em código
      const ln = s.add.graphics().setDepth(PROF.EFEITOS);
      for (const [cor, esp] of [[0x4fb8ff, 3], [0xffffff, 1]]) {
        ln.lineStyle(esp, cor, 1).beginPath().moveTo(x0, y0);
        for (let k = 1; k < 5; k++) ln.lineTo(Math.round(x0 + (x1 - x0) * k / 5 + ((k * 7) % 5 - 2) * 3), Math.round(y0 + (y1 - y0) * k / 5 + ((k * 11) % 5 - 2) * 3));
        ln.lineTo(x1, y1).strokePath();
      }
      s.tweens.add({ targets: ln, alpha: 0, duration: 260, onComplete: () => ln.destroy() });
    }
  }

  // Invocação (campo "invocacao" do golpe): o sapo gigante leva o dono montado (ver Invocacao.js). O dono fica no estado 'montado'.
  invocarSapo(g) {
    this.projDisparado = true;
    this.soltarItem();
    this.golpe = null;
    const vivas = this.projeteis.filter((p) => p.invocacaoSapo && p.vivo);   // D6.6: `maxVivos` (padrão 1): invocar de novo destrói a anterior
    for (let i = 0; i <= vivas.length - (g.invocacao?.maxVivos ?? 1); i++) vivas[i].destruir();
    this.projeteis.push(new InvocacaoSapo(this, g));
  }

  // Cria os projéteis do golpe (campo "projetil"). Saem à frente do lutador, em leque no plano x/y.
  dispararProjetil(g, idxRajada = null) {
    this.projDisparado = true;
    if (idxRajada != null) somAtaque(this, g);   // um som por disparo, sem multiplicar pelo número de projéteis do leque
    if (g.consomeItem) this.consumirItem();
    const p = g.projetil, g0 = g;
    if (p.rajada && g.evento != null) g = { ...g, evento: `${g.evento}:r${(idxRajada ?? 0) + 1}` };
    if (p.rajada?.ultimo && (idxRajada ?? 0) === (p.rajada.quantidade ?? 3) - 1) g = { ...g, ...p.rajada.ultimo };   // `rajada.ultimo`: campos do golpe só no último disparo (Fūma dupla: derruba no 2º)   // `rajada`: cada disparo é um sub-evento
    const n = Math.max(1, p.quantidade ?? 1);
    const esp = p.espalhamento ?? 0;
    const v = p.velocidade ?? 300;
    const disparo = novoDisparo();
    let mirados = null;
    for (let i = 0; i < n; i++) {
      const angR = p.rajada?.angulos;   // `rajada.angulos` (2026-12-12, Flores de fogo): direção de cada disparo da rajada, em graus, somada ao leque
      const ang = (n > 1 ? (-esp / 2 + (esp * i) / (n - 1)) : 0) + (angR ? angR[(idxRajada ?? 0) % angR.length] : 0);
      const rad = ang * Math.PI / 180;
      // `projetil.variantes: [{ indice, ...campos }]`: o projétil nº indice troca campos do projétil (forma, raio, vz...) e/ou do golpe (dano, status...)
      let gi = g, pi = p;
      const vr = p.variantes?.find((x) => x.indice === i);
      if (vr) {
        const gk = {}, pk = {};
        for (const [c, val] of Object.entries(vr)) if (c !== 'indice') (CAMPOS_PROJETIL.has(c) ? pk : gk)[c] = val;
        pi = { ...p, ...pk }; gi = { ...g, ...gk, projetil: pi };
      }
      // `projetil.rajada.cresce` / `.perde` (Onda de Frequência): o disparo i sai com raio/profundidade/alturaMax x (1 + cresce*i) e dano x (1 - perde*i, mínimo 0,1)
      if (p.rajada && (p.rajada.cresce || p.rajada.perde)) {
        const k = idxRajada ?? 0, esc = 1 + (p.rajada.cresce ?? 0) * k, mul = Math.max(0.1, 1 - (p.rajada.perde ?? 0) * k);
        pi = { ...pi, raio: (pi.raio ?? 10) * esc, profundidade: (pi.profundidade ?? 14) * esc, alturaMax: (pi.alturaMax ?? 50) * esc, escala: esc };
        gi = { ...gi, dano: Math.round(gi.dano * mul), projetil: pi };
      }
      // `projetil.rajada.ajustavel` (Bombardeio Aéreo): a direção segurada no tique do disparo muda a diagonal. Frente: vx x 1,4 e alcance x 1,3; trás: vx x 0,5 e mais vertical (vz x 1,2)
      if (p.rajada?.ajustavel) {
        const d = (this.dirSegurada || 0) * this.olhar, mx = d > 0 ? 1.4 : d < 0 ? 0.5 : 1;
        if (mx !== 1) {
          pi = { ...pi, velocidade: (pi.velocidade ?? v) * mx, ...(d > 0 ? { alcance: (pi.alcance ?? 240) * 1.3 } : pi.vz != null ? { vz: pi.vz * 1.2 } : {}) };
          gi = { ...gi, projetil: pi };
        }
      }
      // `projetil.eventoProprio`: cada projétil é um sub-evento (:p<k>) com disparo próprio, então o MESMO alvo pode levar mais de um (Hōsenka)
      if (p.eventoProprio && g.evento != null) gi = { ...gi, evento: `${g.evento}:p${i + 1}` };
      const ps = this.pontoSaida(g);   // `bocas`/`maos` (2026-12-12): nasce na boca/mão desenhada do quadro do disparo
      const z0 = this.z + (pi.altura ?? 30) * this.kEsc(), z1 = ps ? this.z + ps[1] : z0;
      const vz = pi.vz != null && z0 > 0 ? pi.vz * z1 / z0 : pi.vz;   // com `vz`, desce mais rápido de uma mão mais alta: cai no mesmo ponto do chão de antes
      const x0 = this.x + this.olhar * (ps ? ps[0] : (p.saidaX ?? 18) * this.kEsc());
      let vel = pi.velocidade ?? v, vyMira = null;
      // `projetil.mira: { max (300), espalha (0) }` (Fūma em Arco / Tsubame Fubuki, 2026-12-12): voo em arco (vz + gravidade) com a velocidade escolhida
      // para cair no inimigo à frente (até `max` px); vários projéteis se dividem entre os alvos (rodízio) e se abrem `espalha` px em volta do ponto
      if (p.mira && vz != null && pi.gravidade) {
        mirados ??= (this.alvosCache || []).filter((a) => a !== this && a.vivo && !a.removido && a.status && a.equipe !== this.equipe && (a.x - x0) * this.olhar > 8
          && (a.x - x0) * this.olhar <= (p.mira.max ?? 300) && Math.abs(a.y - this.y) <= 60).sort((a, b) => Math.abs(a.x - x0) - Math.abs(b.x - x0));
        if (mirados.length) {
          const gr = pi.gravidade, t = (vz + Math.sqrt(vz * vz + 2 * gr * z1)) / gr, a = mirados[i % mirados.length];
          const d = (a.x - x0) * this.olhar + (n > 1 ? (i - (n - 1) / 2) * (p.mira.espalha ?? 0) / mirados.length : 0);
          vel = Math.max(30, d / t); vyMira = (a.y - this.y) / t;
        }
      }
      this.projeteis.push(new Projetil(this, gi, {
        x: x0, y: this.y, z: z1, mao: ps,
        vx: this.olhar * vel * Math.cos(rad), vy: vyMira ?? vel * Math.sin(rad) * 0.5, vz, disparo: p.eventoProprio ? novoDisparo() : disparo,
      }));
    }
    if (p.rajada && idxRajada == null) iniciarRajada(this, g0, p);   // os outros disparos saem depois (TecnicasIruka.js)
    if (g.percorreFios) this.percorrerFios(g);
  }

  // `percorreFios: { dano, status }` (Katon Ryūka): ao disparar, todo inimigo vivo com a marca "fios" (qualquer distância) leva um acerto de fogo
  // extra (evento único por alvo) e perde a marca. Visual provisório: linha de fogo da mão do dono até o alvo, ~20 quadros.
  percorrerFios(g) {
    const pf = g.percorreFios, id = g.marca?.id ?? 'fios';
    for (const a of this.alvosCache) {
      if (a === this || !a.vivo || a.removido || a.equipe === this.equipe || !a.temMarca?.(id)) continue;
      const gf = { nome: `${g.nome}:fio`, dano: pf.dano ?? 40, status: pf.status, tipoDano: 'jutsu', efeito: 'fogo', empurrao: 0, atordoamento: 20, pausa: 5,
        evento: g.evento != null ? subEvento(g, 'fio').evento : undefined };
      const r = a.receberGolpe(this, gf);
      if (r && r !== 'kawarimi') { a.tirarMarca(id); this.contarAcerto(gf, a); }   // só perde a marca se o fogo pegou (caído/invencível guarda a marca)
      const s = this.scene, x0 = Math.round(this.x + this.olhar * 12), y0 = Math.round(this.y - this.z - 34), x1 = Math.round(a.x), y1 = Math.round(a.y - a.z - 40);
      const ln = s.add.graphics().setDepth(PROF.EFEITOS);
      ln.lineStyle(3, 0xc4281a, 1).lineBetween(x0, y0, x1, y1);
      ln.lineStyle(1, 0xffd24a, 1).lineBetween(x0, y0, x1, y1);
      for (let k = 1; k < 6; k++) ln.fillStyle(0xff9a2a, 1).fillCircle(Math.round(x0 + (x1 - x0) * k / 6), Math.round(y0 + (y1 - y0) * k / 6 - 3), 3);
      s.tweens.add({ targets: ln, alpha: 0, duration: 330, onComplete: () => ln.destroy() });
    }
  }

  // Clones das sombras (campo "clones" do golpe): nascem em fumaça ao lado, em profundidades diferentes, e correm à frente.
  invocarClones(g, alvos = []) {
    this.projDisparado = true;
    const c = g.clones;
    const n = Math.max(1, c.quantidade ?? 2);
    const ch = this.scene.chao;
    if (c.modo === 'cerco') {
      // alvo: o inimigo vivo mais próximo à frente, dentro do alcance de busca
      const busca = c.alcanceBusca ?? 140;
      const alvo = alvos.filter((a) => a.vivo && a.aplicarPausa && Math.sign(a.x - this.x) !== -this.olhar
        && Math.abs(a.x - this.x) <= busca && Math.abs(a.y - this.y) <= 30)
        .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0];
      const cx = alvo ? alvo.x : this.x + this.olhar * 60, cy = alvo ? alvo.y : this.y;
      const d = c.distancia ?? 30;
      const frontal = !!(alvo?.chefe && g.contraChefe?.frontal);   // D5.6: contra chefe os clones atacam só pela frente (lado do dono), mesmo dano total
      if (c.embaixo) {                                   // Clone Subterrâneo: nasce sob o alvo
        let y = cy;
        if (ch) y = Phaser.Math.Clamp(y, ch.yMin, ch.yMax);
        this.projeteis.push(new CloneSombra(this, g, { x: cx, y, alvo, olhar: this.olhar, atraso: c.atraso ?? 0, i: 0 }));
        return;
      }
      for (let i = 0; i < n; i++) {
        const lado = frontal ? -this.olhar : (i % 2 ? -1 : 1);   // alterna: atrás e à frente do alvo (frontal: todos do lado do dono)
        const x = cx + lado * d * (1 + (frontal ? i * 0.15 : Math.floor(i / 2) * 0.4));
        let y = cy + (frontal ? (i % 2 ? 10 : -10) : (Math.floor(i / 2) % 2 ? 8 : -6));
        if (ch) y = Phaser.Math.Clamp(y, ch.yMin, ch.yMax);
        this.projeteis.push(new CloneSombra(this, g, { x, y, alvo, olhar: Math.sign(cx - x) || 1, atraso: i * (c.intervalo ?? 6), i }));
      }
      return;
    }
    if (c.modo === 'lutar') {                            // clones que ficam no campo lutando: limite de clones vivos (os mais velhos estouram)
      const vivos = this.projeteis.filter((p) => p.lutar && p.vivo);
      for (let i = 0; i < vivos.length + n - (c.maxVivos ?? 6); i++) { vivos[i].estourar(); vivos[i].destruir(); }
    }
    const jaTem = this.projeteis.filter((p) => p.lutar && p.vivo).length;
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? 1 : -1;                       // um acima, outro abaixo na profundidade
      let y = this.y + lado * (c.afastamento ?? 14) * (1 + Math.floor(i / 2));
      if (ch) y = Phaser.Math.Clamp(y, ch.yMin, ch.yMax);
      this.projeteis.push(new CloneSombra(this, g, { x: this.x + this.olhar * (c.saidaX ?? 6), y, atraso: i * (c.intervalo ?? 5), slot: jaTem + i, i }));
    }
  }

  // `golpe.alturaGolpe: [[quadro, z], ...]` (Shishi Rendan, 2026-12-12): entre o 1º e o último quadro da tabela o z do dono segue a tabela
  // (interpolada, sem gravidade), casando o voo com a tira; depois do último volta a gravidade comum. vz = derivada (quem é carregado acompanha).
  trilhoAltura(dt) {
    const T = this.estado === 'golpe' && this.golpe?.alturaGolpe, q = this.quadros;
    if (!T || !T.length || q < T[0][0] || q > T[T.length - 1][0]) return false;
    let i = 1; while (i < T.length - 1 && T[i][0] < q) i++;
    const [q0, z0] = T[i - 1], [q1, z1] = T[i], f = q1 > q0 ? Phaser.Math.Clamp((q - q0) / (q1 - q0), 0, 1) : 1;
    const zAntes = this.z, z = Math.max(0, z0 + (z1 - z0) * f);
    this.z = z; this.vz = dt > 0 ? (z - zAntes) / dt : 0;
    if (z <= 0 && zAntes > 0) { this.vz = 0; this.pousouQuadro = true; }
    return true;
  }

  // `golpe.carrega: { x, dz, solta }` (Omote Renge do Lee, 2026-12-08): o 1º alvo acertado (não chefe) vai colado ao dono, `x` px à frente e
  // `dz` px acima dele, subindo e caindo junto, até o dono somar `solta` acertos (padrão: todos os `acertos` do golpe) ou o golpe acabar.
  // Devolve true enquanto carrega (o eixo z do alvo fica parado nesse tique).
  seguirCarregador() {
    const c = this.carregadoPor, g = c?.golpe, k = g?.carrega;
    if (!k || !c.vivo || c.removido || c.estado !== 'golpe' || g.evento !== this.carregadoEv || (c.acertosGolpe ?? 0) >= (k.solta ?? g.acertos ?? 1)) {
      this.carregadoPor = null; return false;
    }
    const [lo, hi] = c.limitesX();
    this.x = Phaser.Math.Clamp(c.x + c.olhar * (k.x ?? 16), lo, hi); this.y = c.y;
    this.z = Math.max(1, c.z + (k.dz ?? 6)); this.vz = c.vz;
    return true;
  }

  // Efeitos de quem leva o golpe, se as folhas existirem (senão fica só a faísca provisória da StageScene):
  // bloqueio / guarda quebrada / golpe.fxAcerto ou impacto comum/forte no peito; golpe.fxChao nos pés.
  // `fxAcerto: false` no golpe = sem faísca no peito (Omote Renge/Daisenpū do Lee: o efeito é a folha do golpe). `def.fxBloqueio` (quem defende):
  // folha própria do bloqueio no lugar do arco azul `fx:bloqueio` (Lee não usa chakra); `false` = nenhuma.
  fxAoLevarGolpe(g, defendeu, quebrou) {
    const s = this.scene, x = this.x, y = this.y - this.z;
    somAcerto(this, g, defendeu, quebrou);
    const bloq = this.def.fxBloqueio !== undefined ? this.def.fxBloqueio : 'fx:bloqueio';
    const chave = defendeu ? bloq : quebrou ? 'fx:guarda_quebrada'
      : g.fxAcerto === false ? null : g.fxAcerto && this.scene.textures.exists(`fx:${g.fxAcerto}`) ? `fx:${g.fxAcerto}` :   // folha ainda não gravada: o impacto comum
        (g.derruba || g.custoChakra) ? 'fx:impacto_forte' : 'fx:impacto';
    if (!chave) { /* sem faísca */ }
    else if (defendeu) tocarFx(s, chave, x + this.olhar * 14, y - 42, { flipX: this.olhar < 0, som: false });        // o contato já tocou o som
    else {
      // `fxAcertoEscala` e `fxAcertoMatiz` (graus; Borboleta do Chōji: o impacto amarelo comum girado para azul) valem para a faísca do peito
      const op = { flipX: this.olhar > 0, som: false, escala: g.fxAcertoEscala };
      const spr = tocarFx(s, chave, x, y - 40, op) || (g.fxAcerto ? tocarFx(s, g.derruba ? 'fx:impacto_forte' : 'fx:impacto', x, y - 40, op) : null);
      if (spr && g.fxAcertoMatiz && spr.preFX) spr.preFX.addColorMatrix().hue(g.fxAcertoMatiz);
    }
    if (g.fxChao && !defendeu) tocarFx(s, `fx:${g.fxChao}`, x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1, escala: g.fxChaoEscala });   // `fxChaoEscala` (Omote Renge: 1.3)
  }

  // Poeira no chão (pouso, freada, queda), só se a folha "fx:poeira" existir.
  poeira() { tocarFx(this.scene, 'fx:poeira', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y - 1 }); }

  // Acerto feito por algo do lutador que não é o corpo dele (clones): conta combo e chakra e dá a pausa no alvo.
  contarAcerto(g, alvo) {
    if (g.soStatus) return;   // genjutsu sem dano não conta golpe
    this.combo += 1; this.tempoCombo = 90;
    this.chakra = Math.min(this.chakraMax, this.chakra + (g.ganhoChakra ?? 0));
    this.emitirChakra();
    if (this.equipe === 'jogador') this.emitirCombo();
    if (alvo.aplicarPausa) alvo.aplicarPausa(alvo.ultimaDefesa ? PAUSA_DEFENDIDO : (g.pausa ?? PAUSA_FORTE));
  }

  // Caixa do golpe relativa ao lutador olhando para a direita: { x, largura, profundidade, alturaMax }
  // `g.caixas` = [{ de, ate, caixa }]: uma caixa por fase do golpe (quadros do golpe); fora de todas as fases não acerta (Varredura: frente, depois trás).
  caixaAtiva(g) {
    if (g.noPouso && !(this.pousouQuadro || (this.noChao && !g.sobe))) return null;   // `noPouso`: a caixa só vale no quadro em que o dono toca o chão (golpe que já está no chão: vale o início)
    if (!g.caixas) return g.caixa;
    const q = this.quadros;
    return g.caixas.find((f) => q >= f.de && q < (f.ate ?? Infinity))?.caixa || null;
  }

  atinge(alvo, g) {
    if (g.naAlvo) return atingeNaAlvo(this, alvo, g);   // círculo gravado no início do golpe (Prisão do chefe)
    const c = this.caixaAtiva(g);
    if (!c) return false;
    const mar = (c.deMarionete || g.deMarionete) && this.marionete?.vivo ? this.marionete : null;   // Kankurō: a caixa sai do Karasu
    const bx = mar ? mar.x : this.x, bo = mar ? mar.olhar : this.olhar;
    const ini = bx + bo * c.x;
    const fim = bx + bo * (c.x + c.largura);
    const min = Math.min(ini, fim), max = Math.max(ini, fim);
    const sobrepoeX = alvo.x + LARGURA_CORPO / 2 > min && alvo.x - LARGURA_CORPO / 2 < max;
    const sobrepoeY = Math.abs(alvo.y - ((mar ? mar.y : this.y) + (g?.sopro?.ajustavel ? (this.soproDy || 0) : 0))) <= (c.profundidade ?? 14);   // corrente ajustável: a caixa acompanha o centro da zona em y
    const zRef = mar ? Math.max(0, mar.zf - mar.c.z) : this.z;   // caixa da marionete: altura do Karasu (ele sobe só 85% do pulo do Kankurō)
    const sobrepoeZ = Math.abs((alvo.zAcerto ?? alvo.z) - zRef) <= (c.alturaMax ?? 60);
    return sobrepoeX && sobrepoeY && sobrepoeZ;
  }

  // golpe.brilho = { cor, raio, x, y }: esfera de luz na mão durante o golpe (provisório do Rasengan/Chidori).
  //   tipo "rasengan": esfera azul com núcleo branco e anéis girando, que cresce até o "inicio" do golpe;
  //   pontos: [[x, y], ...] posição da mão em cada quadro da animação (lutador olhando para a direita, y acima dos pés).
  // Estrelas girando sobre a cabeça de quem está tonto: folha "fx:estrelas" (fxTonto) ou este desenho provisório.
  desenharEstrelas(yTela) {
    if (!this.tonto || this.fxTonto || this.status?.fx?.has('distracao')) { this.estrelas?.setVisible(false); return; }
    if (!this.estrelas) this.estrelas = this.scene.add.graphics();
    const g = this.estrelas.clear().setVisible(true).setDepth(PROF.LUTADORES + this.y + 1);
    const cy = yTela - (this.def.desenho?.alturaCabeca ?? 96);
    for (let i = 0; i < 3; i++) {
      const a = this.relogio * 0.16 + (i * Math.PI * 2) / 3, atras = Math.sin(a) < 0;
      const x = Math.round(this.x + Math.cos(a) * 13), y = Math.round(cy + Math.sin(a) * 4), r = atras ? 2 : 3;
      g.fillStyle(0xc77a12, 1).fillRect(x - r - 1, y - 1, r * 2 + 3, 3).fillRect(x - 1, y - r - 1, 3, r * 2 + 3);
      g.fillStyle(0xffe14d, 1).fillRect(x - r, y, r * 2 + 1, 1).fillRect(x, y - r, 1, r * 2 + 1);
    }
  }

  // Chidori (golpe com brilho.tipo "chidori"; provisório até a folha fx:chidori): bola azul-clara na mão com faíscas em zigue-zague que mudam a cada 2 quadros.
  // Mesma regra do Rasengan: cresce até o "inicio", engorda com a carga segurada; na corrida fica no ponto `corrida.ponto`.
  // `brilho.sprite` ("fx:chidori", "fx:chidori_negro"): folha em laço na mão no lugar do desenho em código (mesmo ponto e mesmo crescimento/carga); sem a folha, o desenho em código.
  desenharChidori(yTela, b) {
    const G = this.golpe, cr = G.corrida;
    const pt = this.corridaAtiva ? (cr?.ponto ?? [22, 36]) : [b.x ?? 24, b.y ?? 38];
    const kc = 1 + ((G.carga?.raioMax ?? 1.5) - 1) * (this.cargaAtiva ? this.cargaNivel : (this.cargaNivelFinal || 0));
    const esc = Phaser.Math.Clamp(this.quadros / Math.max(1, G.inicio), 0.4, 1) * kc;
    let cx = Math.round(this.x + this.olhar * pt[0]), cy = Math.round(yTela - pt[1]);
    // `brilho.pontos: { "<anim>": [[x, y] | null, ...] }`: a mão por quadro da tira que toca (quadro 192x136, mesma conversão dos olhos); null = sem brilho nesse quadro;
    // anim sem lista = o ponto fixo de cima.
    const pq = this.temSprite && b.pontos ? pontoDeTira(this.corpo, b.pontos, this.x, yTela, this.olhar, this.def.desenho?.escala ?? 1) : undefined;
    if (pq === null) { this.brilhoFx?.setVisible(false); this.faiscas?.setVisible(false); return; }
    if (pq) { cx = Math.round(pq[0]); cy = Math.round(pq[1]); }
    const pm = !pq && this.temSprite && this.pontoTiraAtual('maos');   // `maos.<tira que toca>` (2026-12-12, Chidori Negro: "não acompanha a mão"), carga e corrida incluídas
    if (pm) { cx = Math.round(this.x + this.olhar * pm[0]); cy = Math.round(yTela - pm[1]); }
    if (b.sprite && temFx(this.scene, b.sprite)) {
      if (this.brilhoFx && this.brilhoFxChave !== b.sprite) { this.brilhoFx.destroy(); this.brilhoFx = null; }
      if (!this.brilhoFx) { this.brilhoFx = tocarFx(this.scene, b.sprite, cx, cy, { laco: true }); this.brilhoFxChave = b.sprite; }
      this.brilhoFx?.setVisible(true).setPosition(cx, cy).setFlipX(this.olhar < 0).setScale((b.escala ?? 1) * esc).setDepth(PROF.LUTADORES + this.y + 1);
      this.faiscas?.setVisible(false);
      return;
    }
    if (!this.faiscas) this.faiscas = this.scene.add.graphics();
    const r = Math.max(3, Math.round((b.raio ?? 6) * esc));
    const g = this.faiscas.clear().setVisible(true).setDepth(PROF.LUTADORES + this.y + 1);
    g.fillStyle(0x9fe6ff, 0.3).fillCircle(cx, cy, r + 4);
    g.fillStyle(0x4fb8ff, 0.95).fillCircle(cx, cy, r);
    g.fillStyle(0xffffff, 1).fillCircle(cx, cy, Math.max(1, Math.round(r * 0.5)));
    const sem = Math.floor(this.relogio / 2);   // as faíscas trocam de forma a cada 2 quadros
    for (let k = 0; k < 7; k++) {
      let a = ((sem * 37 + k * 53) % 360) * Math.PI / 180, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      g.lineStyle(1, k % 2 ? 0xffffff : 0x9fe6ff, 1).beginPath().moveTo(Math.round(x), Math.round(y));
      for (let s = 1; s <= 3; s++) {
        a += (((sem + k * 7 + s * 13) % 5) - 2) * 0.35;
        x += Math.cos(a) * (3 + s); y += Math.sin(a) * (3 + s);
        g.lineTo(Math.round(x), Math.round(y));
      }
      g.strokePath();
    }
  }

  desenharBrilho(yTela) {
    const b = this.estado === 'golpe' && this.golpe?.brilho;
    if (this.brilhoFx && !(b?.tipo === 'chidori' && b.sprite === this.brilhoFxChave)) { this.brilhoFx.destroy(); this.brilhoFx = null; }   // a folha da mão só vive durante o golpe
    if (b?.tipo === 'chidori') return this.desenharChidori(yTela, b);
    this.faiscas?.setVisible(false);
    if (b?.tipo === 'rasengan' || this.esfera || this.esferaFx) return this.desenharRasengan(yTela, b?.tipo === 'rasengan' ? b : null);
    if (!b) { if (this.brilho) this.brilho.setVisible(false); return; }
    if (!this.brilho) this.brilho = this.scene.add.circle(0, 0, 8, 0x6fd6ff, 0.85).setStrokeStyle(2, 0xffffff);
    const pulso = 1 + 0.15 * Math.sin(this.relogio * 0.8);
    this.brilho.setVisible(true).setFillStyle(Phaser.Display.Color.HexStringToColor(b.cor || '#6FD6FF').color, 0.85)
      .setRadius((b.raio ?? 9) * pulso)
      .setPosition(Math.round(this.x + this.olhar * (b.x ?? 22)), Math.round(yTela - (b.y ?? 30))).setDepth(PROF.EFEITOS);
  }

  // Efeito do carregar chakra, como no NTSD: um anel azul-claro de farpas que se fecha no corpo em pulsos
  // (3 passos de 4 quadros e uma pausa: um pulso a cada 16 quadros). Chakra da Kyuubi: labaredas vermelhas (18 quadros).
  desenharAura(yTela) {
    if (this.forma?.asas || this.forma?.fxEntradaQuadros || this.asasSpr || this.fxEntFeitos) asasChoji(this, yTela);
    if (this.forma?.auraChakra || this.auraChk) auraChakraChoji(this, yTela);
    if (this.bisturiSpr || this.bisturiSpr2 || this.modos?.campo?.('bisturiMao')) bisturiMao(this, yTela);   // Bisturi de Chakra do Kabuto na mão (TecnicasKabuto.js)   // aura azul de chakra da Borboleta, atrás do corpo (TecnicasChoji.js)   // asas soltas e efeitos da entrada da forma (Chōji; TecnicasChoji.js)
    const ativa = this.estado === 'carregar' && this.quadros >= 8;   // depois do desenho de entrada
    const bolhas = this.forma && this.forma.bolhas !== false && !this.formaTemAnim('parado');   // manto provisório (até existir a tira "k1_"); `bolhas: false` = forma sem elas (Selo 2)
    const selo = this.modos.ativo('selo'), olhos = this.modos.ativo('sharingan') && !this.chaveOlhos() && this.modos.campo('olhosCodigo') !== false;   // `olhosCodigo: false` no modo: sem os olhos em código (Mangekyō do Itachi usa fxAura)   // marcas dos modos do Sasuke: aura violeta e olhos vermelhos (provisório, em código; quem tem `def.olhos` com a folha usa desenharOlhos)
    const controle = this.modos.ativo('controle');   // Controle Perfeito da Sakura: aura rosa discreta
    const byaku = this.modos.ativo('byakugan') && this.estado !== 'ko';   // Byakugan do Neji: veias em volta do olho (TecnicasNeji.js)
    const bc = this.estado === 'golpe' && this.golpe?.bracoChakra;
    // as tiras "k1_" mostram só o braço do Naruto: o braço gigante de chakra é sempre desenhado aqui
    const braco = bc
      && this.quadros >= this.golpe.inicio - 2 && this.quadros < this.golpe.inicio + this.golpe.ativo + 6;
    // `fxAura: { chave, escala?, alpha?, dy? }` num modo (amplificação/forma): folha em laço atrás do corpo, presa aos pés (Selo 1 do Sasuke: "fx:selo_aura").
    // Sem a folha carregada o modo segue com o desenho em código (bolhas da marca "selo").
    const fa = this.modos.campo('fxAura'), chaveAura = fa && this.estado !== 'ko' && temFx(this.scene, fa.chave) ? fa.chave : null;
    if (this.fxAura && (!chaveAura || this.fxAuraChave !== chaveAura)) { this.fxAura.destroy(); this.fxAura = null; }
    if (!ativa && !(this.kyuubiFx > 0) && !(this.riscos > 0) && !bolhas && !braco && !selo && !olhos && !controle && !byaku && !chaveAura) { this.aura?.clear(); if (this.fxPes) { this.fxPes.destroy(); this.fxPes = null; } return; }
    if (!this.aura) this.aura = this.scene.add.graphics();
    const g = this.aura.clear().setDepth(PROF.LUTADORES + this.y + 0.5);
    if (this.riscos > 0) this.desenharRiscos(g, Math.round(this.x), Math.round(yTela));
    // carga: só o redemoinho no chão (decisão do usuário 2026-12-05: nada de anel nem aura alta)
    // redemoinho da carga no chão, atrás do corpo: fx:chakra_pes (azul) ou fx:chakra_pes_kyuubi (vermelho, na forma)
    // `def.fxCarga` (topo de data/golpes/<id>.json): folha própria no chão (Lee: "fx:lee_poeira_carga", sem chakra azul); sem a folha carregada, nada.
    const chavePes = !ativa ? null : this.def.fxCarga !== undefined ? (this.def.fxCarga && temFx(this.scene, this.def.fxCarga) ? this.def.fxCarga : null)
      : this.forma && temFx(this.scene, 'fx:chakra_pes_kyuubi') ? 'fx:chakra_pes_kyuubi' : 'fx:chakra_pes';
    if (this.fxPes && this.fxPesChave !== chavePes) { this.fxPes.destroy(); this.fxPes = null; }
    if (chavePes && !this.fxPes) { this.fxPes = tocarFx(this.scene, chavePes, this.x, this.y + 2, { ancora: 'base', laco: true, depth: PROF.LUTADORES + this.y - 0.5 }); this.fxPesChave = chavePes; }
    if (this.fxPes) this.fxPes.setPosition(Math.round(this.x), Math.round(this.y + 2)).setDepth(PROF.LUTADORES + this.y - 0.5);
    if (chaveAura) {
      if (!this.fxAura) { this.fxAura = tocarFx(this.scene, chaveAura, this.x, yTela, { ancora: 'base', laco: true, escala: fa.escala ?? 1 }); this.fxAuraChave = chaveAura; }
      this.fxAura?.setPosition(Math.round(this.x), Math.round(yTela + 2 + (fa.dy ?? 0))).setDepth(PROF.LUTADORES + this.y - 0.5).setAlpha(fa.alpha ?? 0.7);
    }
    if (this.kyuubiFx > 0) this.desenharLabaredas(g, Math.round(this.x), Math.round(yTela));
    if (bolhas && temFx(this.scene, 'fx:manto_bolhas')) {                // folha própria (prompt 59) presa ao corpo
      if (!this.fxManto) this.fxManto = tocarFx(this.scene, 'fx:manto_bolhas', this.x, this.y + 2, { ancora: 'base', laco: true });
      this.fxManto?.setPosition(Math.round(this.x), Math.round(yTela + 2)).setDepth(PROF.LUTADORES + this.y + 0.5)
        .setVisible(!(this.formaQ < 120 && Math.floor(this.relogio / 6) % 2));
    } else if (bolhas) this.desenharBolhasManto(g, Math.round(this.x), Math.round(yTela));
    if (braco) this.desenharBracoChakra(g, bc, Math.round(this.x), Math.round(yTela));
    if (selo && !this.fxAura) this.desenharBolhasManto(g, Math.round(this.x), Math.round(yTela), [0x4a1a8c, 0xb06cff]);
    if (controle && this.estado !== 'ko') auraControle(g, this, Math.round(this.x), Math.round(yTela));
    if (byaku) desenharVeias(this, g, yTela);
    if (olhos && this.estado !== 'ko') {
      const alt = (this.def.desenho?.alturaCabeca ?? 92) - 8, pulso = 0.6 + 0.4 * Math.sin(this.relogio * 0.25);
      const mk = this.modos.ativo('mangekyo');   // Mangekyō (Kakashi): vermelho com contorno preto
      for (const dx of [2, 7]) {
        const ex = Math.round(this.x + this.olhar * dx) - 1, ey = Math.round(yTela - alt);
        if (mk) g.fillStyle(0x1a0008, 1).fillRect(ex - 1, ey - 1, 4, 4);
        g.fillStyle(mk ? 0xff1030 : 0xe01030, pulso).fillRect(ex, ey, 2, 2);
      }
    }
  }

  // `fxTira: [{ chave, de, ate, x, y, origemX?, reserva?, anim?, depth? }]` num golpe: toca a folha UMA vez quando a tira do golpe (ou `anim`) entra no quadro `de` (0 = 1º; vale de..ate),
  // `x` à frente (espelha com o olhar), `y` acima do chão (menos z). `origemX` (0..1, padrão 0,5): ponto da folha que fica em `x` (o sopro nasce na esquerda da célula).
  // Sem a folha usa `reserva`; sem as duas, nada. Ex.: Katon do Kakashi (sopro_fogo nos quadros 7 a 11 da tira `katon`, saindo da boca).
  desenharFxTira(yTela) {
    const nome = (this.corpo.anims?.currentAnim?.key || '').split(':')[1]?.split('#')[0], q = Number(this.corpo.frame?.name);
    this.golpe.fxTira.forEach((f, i) => {
      if (this.fxTiraFeitos?.has(i) || nome !== (f.anim ?? this.golpe.anim) || !(q >= f.de && q <= (f.ate ?? f.de))) return;
      (this.fxTiraFeitos ??= new Set()).add(i);
      const chave = temFx(this.scene, f.chave) ? f.chave : f.reserva && temFx(this.scene, f.reserva) ? f.reserva : null;
      if (!chave) return;
      const larg = this.scene.textures.getFrame(chave, 0).width, o = this.olhar;
      // `boca: true` (Ryūka, rodada 3): nasce no ponto `bocas.<anim>` do quadro atual, com a folha presa em (origemX, origemY) — o canto da boca do jorro
      const pb = f.boca ? this.pontoBoca(f.anim ?? this.golpe.anim) : null;
      if (pb) {
        const spr = tocarFx(this.scene, chave, this.x + o * pb[0], yTela - pb[1], { depth: f.depth ?? PROF.EFEITOS, flipX: o < 0 });
        if (spr) { const ox = f.origemX ?? 0.5; spr.setOrigin(o < 0 ? 1 - ox : ox, f.origemY ?? 0.5); }
        return;
      }
      tocarFx(this.scene, chave, this.x + o * ((f.x ?? 0) * this.kEsc() + (0.5 - (f.origemX ?? 0.5)) * larg * (f.escala ?? 1)), yTela - (f.y ?? 0) * this.kEsc(), { depth: f.depth ?? PROF.EFEITOS, flipX: o < 0, escala: f.escala });   // `escala` (rodada 4: sopro do Gōkakyū Supremo 1,6)
    });
  }

  // Olho do Sharingan/Mangekyō em folha (Kakashi: `def.olhos` = { sharingan, mangekyo, pos: { <anim>: [[x, y] | null, ...] } }, posição do olho coberto pela bandana por quadro da tira
  // de 192x136, origem 0.5/0.97059). Mangekyō ativo -> folha `mangekyo`; senão Sharingan ativo -> `sharingan`; senão nada. Sem `def.olhos` (Sasuke) segue o desenho em código da aura.
  chaveOlhos() {
    const O = this.def.olhos;
    if (!O) return null;
    const k = this.modos.ativo('mangekyo') ? O.mangekyo : this.modos.ativo('sharingan') ? O.sharingan : null;
    return k && temFx(this.scene, k) ? k : null;
  }

  desenharOlhos(yTela) {
    const chave = this.temSprite && this.corpo?.active ? this.chaveOlhos() : null;
    if (this.olhoFx && this.olhoFxChave !== chave) { this.olhoFx.destroy(); this.olhoFx = null; }
    if (!chave) return;
    const anim = (this.corpo.anims?.currentAnim?.key || '').split(':')[1]?.split('#')[0] || this.animAtual;
    const p = this.def.olhos.pos?.[anim]?.[Number(this.corpo.frame?.name)];
    if (!p || !this.corpo.visible) { this.olhoFx?.setVisible(false); return; }
    const esc = this.def.desenho?.escala ?? 1, x = Math.round(this.x + this.olhar * (p[0] - 96) * esc), y = Math.round(yTela - (132 - p[1]) * esc);
    if (!this.olhoFx) { this.olhoFx = tocarFx(this.scene, chave, x, y, { laco: true }); this.olhoFxChave = chave; }
    this.olhoFx?.setVisible(true).setPosition(x, y).setFlipX(this.olhar < 0).setScale(esc).setDepth(this.corpo.depth + 0.01);
  }

  // Braço de chakra vermelho (golpes com "bracoChakra": { alcance, altura, ombro }): estica até o alcance na parte ativa e volta.
  // Provisório até a tira "k1_<golpe>" existir. Garra de 3 dedos na ponta.
  desenharBracoChakra(g, bc, cx, pe) {
    const G = this.golpe, ini = G.inicio, fim = G.inicio + G.ativo;
    const ida = Phaser.Math.Clamp((this.quadros - ini + 2) / Math.max(2, G.ativo * 0.4), 0, 1);
    const volta = this.quadros >= fim ? 1 - (this.quadros - fim) / 6 : 1;
    const ext = Math.round((bc.alcance ?? 100) * Math.min(ida, volta));
    if (ext < 4) return;
    const kE = this.kEsc(), o = this.olhar, x0 = cx + o * (bc.ombro ?? 10) * kE, y = pe - (bc.altura ?? 50) * kE, x1 = x0 + o * ext;
    const xa = Math.min(x0, x1), w = Math.abs(x1 - x0);
    const ond = (k) => Math.round(Math.sin(this.relogio * 0.6 + k * 0.4));
    for (let k = 0; k < w; k += 3) {                                   // corpo do braço, ondulando de leve
      const xx = xa + k, dy = ond(k);
      g.fillStyle(0x5a0010, 1).fillRect(xx, y - 5 + dy, 3, 10);
      g.fillStyle(0xda0021, 1).fillRect(xx, y - 4 + dy, 3, 8);
      g.fillStyle(0xff6a3a, 1).fillRect(xx, y - 2 + dy, 3, 3);
    }
    for (const d of [-6, 0, 6]) {                                      // garra
      g.fillStyle(0x5a0010, 1).fillTriangle(x1, y + d - 3, x1, y + d + 3, x1 + o * 10, y + d + d / 2);
      g.fillStyle(0xff8a3a, 1).fillTriangle(x1, y + d - 1, x1, y + d + 1, x1 + o * 8, y + d + d / 2);
    }
  }

  // Bolhas de chakra vermelho subindo do corpo (manto da raposa provisório). Pisca nos 2 últimos segundos.
  desenharBolhasManto(g, cx, pe, cores = [0xda0021, 0xff6a3a]) {
    if (this.forma && this.formaQ < 120 && Math.floor(this.relogio / 6) % 2) return;   // forma perto do fim pisca
    const alt = this.def.desenho?.alturaCabeca ?? 92;
    for (let i = 0; i < 9; i++) {
      const ciclo = 40 + (i * 7) % 23, t = ((this.relogio + i * 13) % ciclo) / ciclo;   // 0..1 subindo
      const x = cx + Math.round(Math.sin(i * 2.1 + this.relogio * 0.05) * (14 + (i * 5) % 9));
      const y = pe - 10 - Math.round(t * alt);
      const r = Math.max(1, Math.round((2 + (i % 3)) * (1 - t * 0.6)));
      g.fillStyle(cores[0], 0.85 * (1 - t * 0.5)).fillCircle(x, y, r);
      if (r > 1) g.fillStyle(cores[1], 0.9 * (1 - t)).fillCircle(x - 1, y - 1, Math.max(1, r - 1));
    }
  }

  // Riscos de velocidade da recuperação no ar (no NTSD o corpo vira riscos diagonais nas cores do ninja).
  desenharRiscos(g, cx, pe) {
    const f = this.riscos / 8, cores = [0xffd23e, 0xff7102, 0xffffff, 0xff7102, 0xffd23e, 0x0d2c7b];
    for (let i = 0; i < 6; i++) {
      const x = cx + this.olhar * (-26 + i * 9), y = pe - 14 - ((i * 13) % 34), comp = 16 + ((i * 7) % 10);
      g.lineStyle(i % 3 === 2 ? 1 : 2, cores[i], 0.9 * f);
      g.lineBetween(x, y, x - this.olhar * comp * 0.7, y - comp);
    }
  }

  // Rampa [escuro, médio, claro] a partir de um "#rrggbb" (labaredas e bolhas dos modos que declaram `cor`).
  rampaDeCor(hex) {
    const c = Phaser.Display.Color.HexStringToColor(hex), mix = (k, alvo) => Phaser.Display.Color.GetColor(
      Math.round(c.red + (alvo - c.red) * k), Math.round(c.green + (alvo - c.green) * k), Math.round(c.blue + (alvo - c.blue) * k));
    return [mix(0.35, 0), c.color, mix(0.45, 255)];
  }

  desenharLabaredas(g, cx, pe) {
    const fase = Math.min(2, Math.floor((18 - this.kyuubiFx) / 6));   // 3 passos de 6 quadros (100 ms cada)
    const rampa = this.corFlama ? this.rampaDeCor(this.corFlama) : [0xda0021, 0xed3f21, 0xed822f];   // `cor` do modo (selo violeta) ou o vermelho da Kyūbi
    const linguas = [[-44, 1, 1], [-22, -1, 0.8], [0, 1, 1.1], [24, -1, 0.85], [46, 1, 1]];
    const base = pe - 6 - fase * 30, alt = [112, 86, 54][fase];       // sobem e encolhem
    linguas.forEach(([dx, sinal, esc], i) => {
      if (fase === 2 && i % 2) return;
      const h = alt * esc;
      for (let k = 0; k < h; k += 2) {
        const f = k / h;
        const x = cx + dx + sinal * Math.sin(f * Math.PI * 1.5 + i * 1.3) * 12;
        const larg = Math.max(2, Math.round(15 * Math.sin(Math.min(1, f * 2.5) * Math.PI / 2) * (1 - f) ** 0.8));
        g.fillStyle(rampa[0], 1).fillRect(Math.round(x - larg / 2), Math.round(base - k), larg, 2);
        if (larg > 5) g.fillStyle(rampa[1], 1).fillRect(Math.round(x - larg / 2) + 2, Math.round(base - k), larg - 4, 2);
        if (larg > 9 && f < 0.55) g.fillStyle(rampa[2], 1).fillRect(Math.round(x - larg / 2) + 4, Math.round(base - k), larg - 8, 2);
      }
    });
  }

  desenharRasengan(yTela, b) {
    if (!b) { this.esfera?.setVisible(false); this.esferaFx?.setVisible(false); this.vortice?.setVisible(false); this.vorticeFx?.setVisible(false); return; }
    // folha da esfera girando presa à mão. "fx:rasengan_mao" (16 px, do tamanho da palma: pedido do usuário em 2026-12-03, "o rasengan é
    // pequeno e fica na palma da mão") tem preferência; a folha grande "fx:rasengan" (48 px) só entra se a pequena faltar, reduzida.
    // b.folha (ex.: "rasengan_kyuubi", esfera vermelha do Manto) troca a folha da esfera; b.escalaFolha ajusta o tamanho (padrão 1).
    const folhaPropria = b.folha && animFx(this.scene, `fx:${b.folha}`, { laco: true }) ? `fx:${b.folha}` : null;
    const chaveEsf = folhaPropria || (animFx(this.scene, 'fx:rasengan_mao', { laco: true }) ? 'fx:rasengan_mao' : animFx(this.scene, 'fx:rasengan', { laco: true }) ? 'fx:rasengan' : null);
    if (chaveEsf) {
      const base = folhaPropria ? (b.escalaFolha ?? 1) : chaveEsf === 'fx:rasengan' ? 16 / 45 : 1;
      if (!this.esferaFx || this.esferaFx.texture.key !== chaveEsf) { this.esferaFx?.destroy(); this.esferaFx = this.scene.add.sprite(0, 0, chaveEsf); tocarFolha(this.esferaFx, chaveEsf, { laco: true }); }
      const i = (this.corpo.anims?.currentFrame?.index ?? 1) - 1;
      if (!this.corridaAtiva && b.oculto?.includes(i)) {   // b.oculto: quadros em que a mão ainda está fechada (a esfera ainda não existe)
        this.esferaFx.setVisible(false); this.vortice?.setVisible(false); this.vorticeFx?.setVisible(false); return;
      }
      const cr = this.golpe.corrida;   // corrida.pontos (um por quadro da anim de corrida) tem preferência sobre corrida.ponto
      const pt = this.corridaAtiva ? (cr.pontos?.[Math.min(i, cr.pontos.length - 1)] ?? cr.ponto ?? [30, 44]) : (b.pontos?.[Math.min(i, b.pontos.length - 1)] || [b.x ?? 24, b.y ?? 30]);
      // na corrida a esfera fica na palma: corrida.escalaMax limita o tamanho (a esfera grande cobria o rosto e deixava só um toco de mão à mostra)
      const kc = Math.min(this.corridaAtiva ? (this.golpe.corrida?.escalaMax ?? 99) : 99,
        1 + ((this.golpe.carga?.raioMax ?? 1.5) - 1) * (this.cargaAtiva ? this.cargaNivel : (this.cargaNivelFinal || 0)));
      const esc = Phaser.Math.Clamp(this.quadros / Math.max(1, this.golpe.inicio), 0.4, 1) * kc;
      this.esferaFx.setVisible(true).setScale(esc * base).setPosition(Math.round(this.x + this.olhar * pt[0]), Math.round(yTela - pt[1])).setDepth(PROF.LUTADORES + this.y + 1);
      this.desenharVortice(Math.round(this.x + this.olhar * pt[0]), Math.round(yTela - pt[1]), b);
      return;
    }
    if (!this.esfera) this.esfera = this.scene.add.graphics();
    const g = this.esfera.clear().setVisible(true).setDepth(PROF.LUTADORES + this.y + 1);
    // posição: a mão no quadro atual da animação (ou o ponto fixo x/y)
    const idx = (this.corpo.anims?.currentFrame?.index ?? 1) - 1;
    const cr = this.golpe.corrida;
    const p = this.corridaAtiva ? (cr.pontos?.[Math.min(idx, cr.pontos.length - 1)] ?? cr.ponto ?? [30, 44]) : (b.pontos?.[Math.min(idx, b.pontos.length - 1)] || [b.x ?? 24, b.y ?? 30]);
    const cx = Math.round(this.x + this.olhar * p[0]), cy = Math.round(yTela - p[1]);
    // cresce durante a preparação; pulsa
    const cresce = Phaser.Math.Clamp(this.quadros / Math.max(1, this.golpe.inicio), 0.35, 1)
      * (1 + ((this.golpe.carga?.raioMax ?? 1.5) - 1) * (this.cargaAtiva ? this.cargaNivel : (this.cargaNivelFinal || 0)));
    const r = Math.max(3, Math.round((b.raio ?? 8) * cresce * (1 + 0.08 * Math.sin(this.relogio * 0.9))));
    g.fillStyle(0x9fe6ff, 0.28).fillCircle(cx, cy, r + 4);           // brilho de fora
    g.fillStyle(0x2f8dff, 0.95).fillCircle(cx, cy, r);               // corpo azul
    g.fillStyle(0x7fd0ff, 1).fillCircle(cx, cy, Math.round(r * 0.72));
    const giro = this.relogio * 0.45 * this.olhar;
    g.lineStyle(1, 0xffffff, 0.95);
    for (let i = 0; i < 3; i++) {                                     // anéis girando
      const a = giro + (i * Math.PI * 2) / 3;
      g.beginPath().arc(cx, cy, Math.max(2, r - 1 - i), a, a + 1.9, false).strokePath();
    }
    g.fillStyle(0xffffff, 1).fillCircle(cx, cy, Math.max(1, Math.round(r * 0.38)));  // núcleo
    this.desenharVortice(cx, cy, b);
  }

  // Redemoinho de vento de chakra em volta da esfera enquanto ela se FORMA (preparação e carga segurada; some na corrida e na estocada).
  // Pedido do usuário em 2026-12-03 ("a animação do rasengan está bem fraca"); referência: NTSD (narutoY pics 101–104), o vento girando
  // entre as mãos do Naruto e do clone. Usa a folha "fx:rasengan_formacao" se existir (prompt nº 40 em docs/prompts_chatgpt_efeitos.md);
  // senão, arcos de elipse girando, desenhados em código. b.vortice: { raio (11), achatado (0.6) } ou false para desligar.
  desenharVortice(cx, cy, b) {
    const formando = b && b.vortice !== false && this.estado === 'golpe' && !this.corridaAtiva && (this.cargaAtiva || this.quadros < (this.golpe?.inicio ?? 0));
    if (!formando) { this.vortice?.setVisible(false); this.vorticeFx?.setVisible(false); return; }
    const v = b.vortice || {}, n = this.cargaAtiva ? this.cargaNivel : 0;
    const cresce = Phaser.Math.Clamp(this.quadros / Math.max(1, this.golpe.inicio), 0.5, 1) * (1 + 0.6 * n);
    const prof = PROF.LUTADORES + this.y + 0.9;
    // vortice.cores = [risco claro, meio, borda] e vortice.faiscas = [2 cores] ("#rrggbb"): pinta o vento em código (ex.: vermelho do Manto)
    const corHex = (c) => parseInt(String(c).replace('#', ''), 16);
    if (!v.cores && animFx(this.scene, 'fx:rasengan_formacao', { laco: true })) {
      if (!this.vorticeFx) { this.vorticeFx = this.scene.add.sprite(0, 0, 'fx:rasengan_formacao'); tocarFolha(this.vorticeFx, 'fx:rasengan_formacao', { laco: true }); }
      this.vorticeFx.setVisible(true).setFlipX(this.olhar < 0).setScale(cresce).setPosition(cx, cy).setDepth(prof);
      this.vortice?.setVisible(false);
      return;
    }
    if (!this.vortice) this.vortice = this.scene.add.graphics();
    const g = this.vortice.clear().setVisible(true).setDepth(prof);
    const R = (v.raio ?? 11) * cresce, ach = v.achatado ?? 0.6, giro = this.relogio * 0.55 * this.olhar;
    const cores = v.cores ? v.cores.map(corHex) : [0xffffff, 0x9fe6ff, 0x2f8dff];
    const faiscas = v.faiscas ? v.faiscas.map(corHex) : [0x9fe6ff, 0xffffff];
    for (let k = 0; k < 3; k++) {                                     // três faixas de vento, cada uma um arco de elipse girando
      const rk = R * (0.75 + 0.18 * k), a0 = giro + (k * Math.PI * 2) / 3;
      g.lineStyle(k === 2 ? 1 : 2, cores[k], k === 2 ? 0.8 : 1);
      g.beginPath();
      for (let s = 0; s <= 10; s++) {
        const a = a0 + (s / 10) * 2.2;
        const x = cx + Math.cos(a) * rk, y = cy + Math.sin(a) * rk * ach;
        if (s === 0) g.moveTo(Math.round(x), Math.round(y)); else g.lineTo(Math.round(x), Math.round(y));
      }
      g.strokePath();
    }
    for (let k = 0; k < 4 + Math.round(4 * n); k++) {                 // faíscas de chakra sugadas para o centro
      const a = -giro * 1.3 + k * 2.4, d = R * (1.25 - ((this.relogio * 0.05 + k * 0.23) % 1) * 0.7);
      g.fillStyle(k % 2 ? faiscas[0] : faiscas[1], 1).fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * ach), 1, 1);
    }
  }

  morrer() {
    this.limparCombate('morte');
    this.mudar('ko', this.deBrucos ? 'ko_frente' : 'ko');
    if (this.grupoVida) emitirKoGrupo(this);
    else bus.emit(EV.KO, { equipe: this.equipe, indice: this.indice, id: this.id, chefe: this.chefe });
    if (this.equipe === 'inimigo') {
      this.scene.tweens.add({
        targets: [this.corpo, this.sombra, this.rotulo].filter(Boolean),
        alpha: 0, duration: 600, delay: 300,
        onComplete: () => this.destruir(),
      });
    }
  }

  destruir() {
    this.limparCombate('destruir');
    this.removido = true;
    this.status.destruir();
    this.projeteis.forEach((p) => p.destruir());
    this.projeteis = [];
    if (this.aoFim) bus.off(EV.FIM, this.aoFim);
    this.soltarItem();
    this.brilho?.destroy();
    this.esfera?.destroy();
    this.esferaFx?.destroy();
    this.vortice?.destroy();
    this.vorticeFx?.destroy();
    this.barraCarga?.destroy();
    this.fxTonto?.destroy(); this.fxVitoria?.destroy();
    this.estrelas?.destroy();
    this.fxPes?.destroy();
    this.fxAura?.destroy();
    this.brilhoFx?.destroy();
    this.olhoFx?.destroy();
    this.fxFogo?.destroy();
    limparAviso(this);
    this.aura?.destroy();
    this.formaBrilho = null;
    this.fxManto?.destroy();
    this.asasSpr?.destroy(); this.asasSpr = null; this.auraChk?.destroy(); this.auraChk = null; this.bisturiSpr?.destroy(); this.bisturiSpr = null; this.bisturiSpr2?.destroy(); this.bisturiSpr2 = null;
    this.caudaSpr?.destroy();
    fimNevoa(this);
    if (this.pocaEst) fimPoca(this, false);
    [this.corpo, this.sombra, this.rotulo].forEach((o) => o?.destroy());
  }

  // Queimando (golpe com efeito "fogo"): pisca em vermelho/laranja por 30 quadros.
  desenharFogo() {
    if (!this.temSprite) return;
    if (this.fogo > 0) { this.corpo.setTint(Math.floor(this.fogo / 3) % 2 ? 0xff3a1a : 0xffa21a); this.tingido = true; }
    else if (this.status.tinta() != null) { this.corpo.setTint(this.status.tinta()); this.tingido = true; }
    else if (this.modos?.campo('tinta')) { const t = this.modos.campo('tinta'), c = t[Math.floor(this.relogio / 6) % 2]; this.corpo.setTint(typeof c === 'string' ? Phaser.Display.Color.HexStringToColor(c).color : c); this.tingido = true; }   // modo com `tinta: ["#cor", "#cor"]` piscando (Armadura de Ouro do Kidōmaru)
    else if (this.estado === 'golpe' && this.golpe?.aviso?.pisca && this.quadros < this.golpe.aviso.quadros) {   // sinal do golpe forte (Lote 22): o corpo pisca durante o aviso
      this.corpo.setTint(Math.floor(this.relogio / 4) % 2 ? 0xff7a5a : 0xffd8c8); this.tingido = true;
    } else if (this.forma && !this.forma.silenciosa && this.forma.aura !== false && this.estado !== 'transicao' && !this.formaTemAnim(this.animAtual || 'parado') && !this.tiraDaForma(this.animAtual)) {   // forma sem tira própria: avermelha (provisório; a entrada tem tira própria inteira)
      this.corpo.setTint(Math.floor(this.relogio / 8) % 2 ? 0xff8a70 : 0xff9f85); this.tingido = true;
    } else if (this.tingido) { this.corpo.clearTint(); this.tingido = false; }
  }

  // Forma com "cauda" (Manto da Raposa): a cauda é uma folha própria que ondula sempre com a mesma forma, presa no quadril.
  // As tiras "k1_" vêm sem cauda; "ancoras"[folha][quadro] = [x, y] da raiz no quadro (medidas por tools/personagens/cauda_k1.py).
  desenharCauda() {
    const c = this.forma?.cauda;
    const tex = this.corpo?.texture?.key || '';
    const a = c && this.temSprite && this.corpo.visible ? c.ancoras?.[tex.split(':')[1]]?.[Number(this.corpo.frame.name)] : null;
    const chave = c ? `${this.id}:${c.folha}` : '';
    if (!a || !this.scene.textures.exists(chave)) { this.caudaSpr?.setVisible(false); return; }
    if (!this.caudaSpr) this.caudaSpr = this.scene.add.sprite(0, 0, chave, 0);
    const W = this.corpo.frame.width, H = this.corpo.frame.height, esc = this.corpo.scaleX, inv = this.corpo.flipX;
    const n = Math.max(1, this.scene.textures.get(chave).frameTotal - 1);
    const q = Math.floor(this.relogio / (60 / (c.fps || 10))) % n;
    const ox = c.pivo[0] / c.tamanho, oy = c.pivo[1] / c.tamanho;
    this.caudaSpr.setTexture(chave, q).setOrigin(inv ? 1 - ox : ox, oy).setFlipX(inv).setScale(esc)
      .setPosition(Math.round(this.corpo.x + (a[0] - W / 2) * esc * (inv ? -1 : 1)), Math.round(this.corpo.y + (a[1] - H) * esc))
      .setDepth(this.corpo.depth - 0.01).setAlpha(this.corpo.alpha).setVisible(true);
  }

  desenhar() {
    const yTela = this.y - this.z;
    const tremor = this.congelado > 0 && this.estado !== 'golpe' ? (Math.floor(this.congelado) % 2 ? 1 : -1) * 1.5
      : (this.estado === 'golpe' && this.golpe?.aviso?.pisca && this.quadros < this.golpe.aviso.quadros ? (Math.floor(this.relogio / 2) % 2 ? 1 : -1) : 0);   // aviso do golpe forte: o corpo treme
    this.corpo.setPosition(Math.round(this.x + tremor), Math.round(yTela));
    this.corpo.setDepth(PROF.LUTADORES + this.y + (this.acimaNevoa ? PROF_NEVOA + 1 : 0));   // Kirigakure: o dono fica por cima da própria névoa
    if (this.afundar > 0) afundarCorpo(this);   // fuga do Orochimaru: afunda no chão
    const oe = this.estado === 'golpe' && this.golpe?.ocultoEntre;   // `ocultoEntre: [de, ate]` (Investida do Quinto Portão): some nesses quadros do golpe, como teleporte
    const oculto = this.estado === 'montado' || !!this.engolido || !!(oe && this.quadros >= oe[0] && this.quadros < oe[1]);   // invocação: o dono está na cabeça do sapo; engolido pelo Kamui: sem corpo
    if (this.corpo.visible === oculto) { this.corpo.setVisible(!oculto); this.sombra.setVisible(!oculto); this.rotulo?.setVisible(!oculto); }
    if (this.temSprite) {
      this.corpo.setFlipX(this.olhar < 0 ? !(this.def.desenho?.olhaEsquerda) : !!this.def.desenho?.olhaEsquerda);
      this.corpo.setAngle(this.tonto ? Math.sin(this.relogio * 0.22) * 5 : 0);   // tonto: o corpo balança para os lados
    } else {
      const inclinado = this.estado === 'caido' || this.estado === 'ko';
      this.corpo.setAngle(inclinado ? -90 * this.olhar : 0);
      this.corpo.setAlpha(this.invencivel > 0 && Math.floor(this.invencivel / 4) % 2 ? 0.4 : 1);
      this.rotulo.setPosition(Math.round(this.x), Math.round(yTela - (inclinado ? 14 : 58))).setDepth(PROF.EFEITOS);
      if (this.estado === 'golpe' && this.quadros >= this.golpe.inicio && this.quadros < this.golpe.inicio + this.golpe.ativo) {
        this.corpo.setFillStyle(0xffffff);
      } else if (this.fogo > 0) this.corpo.setFillStyle(Math.floor(this.fogo / 3) % 2 ? 0xff3a1a : 0xffa21a);
      else this.corpo.setFillStyle(Phaser.Display.Color.HexStringToColor(this.def.cor || '#888888').color);
    }
    if (this.status.tem('enterrado') || this.enterradoOn) desenharEnterrado(this);   // Shinjū Zanshu: afunda até a cintura
    if (this.golpe?.cabo || this.caboGr || this.caboSpr) desenharCabo(this);                          // Raiden: cabo elétrico até o clone
    this.desenharCauda();
    this.item?.segurar(this, yTela);
    this.desenharEstrelas(yTela);
    this.desenharFogo();
    this.desenharBrilho(yTela);
    this.desenharCarga(yTela);
    this.desenharAura(yTela);
    this.desenharOlhos(yTela);
    if (this.golpe?.fxTira && this.estado === 'golpe') this.desenharFxTira(yTela);
    this.sombra.setPosition(Math.round(this.x), Math.round(this.y)).setScale(Math.max(0.5, 1 - this.z / 200));
  }
}
