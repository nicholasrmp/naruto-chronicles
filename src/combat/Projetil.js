// FRENTE PERSONAGENS — projéteis de jutsu/arremesso (bola de fogo, shuriken, kunai).
// Criados pelo Lutador dono quando um golpe com o campo "projetil" entra no quadro ativo (ver docs/CONTRATOS.md §1).
// O próprio Lutador dono atualiza a lista this.projeteis com os mesmos alvos do seu golpe.
import { PROF } from '../core/constantes.js';
import { tremer, animFx, tocarFx, tocarFolha, corteDeTela } from './efeitos.js';
import { subEvento } from './Acertos.js';
import { finalizador } from './TecnicasDosu.js';
import { soproProjetil } from './TecnicasZaku.js';
import { iniciarRecolhe, atualizarRecolhe, desenharSerpente, semDesenhoPorArte } from './TecnicasOrochimaru.js';
import { perseguir, desenharForma } from './TecnicasKakashi.js';
import { desenharTeia } from './TecnicasFloresta.js';
import { devoraProjetil } from './TecnicasKisame.js';
import { fisgar, atualizarArpao, desenharArpao } from './TecnicasNevoa.js';

const LARGURA_CORPO = 24;   // igual ao Lutador (caixa de dano do alvo)
const cor = (h, p) => Phaser.Display.Color.HexStringToColor(h || p).color;

export const FORMAS_PADRAO = {
  bola: { cor: '#ff7a1a', raio: 14 },
  shuriken: { cor: '#c9cdd6', raio: 6 },
  kunai: { cor: '#9aa3b2', raio: 5 },
  pedra: { cor: '#8a8478', raio: 6 },
  fuuma: { cor: '#d7dbe6', raio: 16 },   // Shuriken Fūma: grande, 4 pontas, gira, atravessa (campo atravessa no golpe)
  fio: { cor: '#e8edf7', raio: 8 },      // Fios de aço (Sasuke): linha do dono até a ponta; desenhada em código (Graphics)
  chama: { cor: '#ff7a1a', raio: 12 },   // Katon Ryūka (Sasuke): língua de fogo rasteira com rastro; desenhada em código
  onda: { cor: '#cfd8ff', raio: 10 },    // Dosu (Kyōmeisen, Onda de Frequência): arcos de som à frente; desenhada em código
  onda_solo: { cor: '#b9a98a', raio: 12 }, // Dosu (Vibração Subterrânea): ondulação rasteira pelo chão; desenhada em código
  senbon: { cor: '#e6ebf5', raio: 3 },   // Kin (Lote 18): agulha fina, desenhada em código (retângulo 14x2 alinhado à velocidade na tela)
  serpente: { cor: '#6f9a3e', raio: 8 }, // Orochimaru (Lote 19): cobra em código do dono até a cabeça; `recolhe` faz ela voltar encolhendo
  lobo: { cor: '#4fb8ff', raio: 12 },    // Kakashi (Lote 21, Raijū Tsuiga): lobo de raio azul-branco com faíscas, em código; `persegue` faz ele curvar até o inimigo
  dragao_agua: { cor: '#2f7fd8', raio: 22 }, // Kakashi (Suiryūdan): dragão d'água ondulante com cabeça e respingos, em código
  teia: { cor: '#f4f7f8', raio: 10 },        // Aranha gigante (Lote 22): bolota branca com fios, em código; `projetil.sprite` (fx:teia) troca por folha
};
const COM_FOLHA = new Set(['serpente', 'fio', 'chama', 'teia', 'lobo', 'dragao_agua', 'onda']);   // formas gráficas que aceitam `projetil.sprite` (folha "fx:...") no lugar do desenho em código (lobo e dragão do Kakashi: fx:lobo_raio, fx:dragao_agua, só visual; onda: bala de ar do Zaku fx:zaku_bala_ar, som do Dosu fx:dosu_projetil_som)
const GRAFICAS = new Set(['arpao', 'fio', 'chama', 'onda', 'onda_solo', 'serpente', 'lobo', 'dragao_agua', 'teia']);   // formas desenhadas num Graphics (sem sprite)

/** Dados compartilhados por todos os projéteis de um mesmo disparo (contagem de acertos por alvo). */
export function novoDisparo() { return { acertos: new Map() }; }

/** `projetil.divide: { em (px, 110), quantidade (5), espalhamento (graus, 30), fx?, fxQuadro?, fxEscala?, projetil?: {...campos} }` (Shuriken das Sombras, 2026-12-12):
 *  ao percorrer `em` px o projétil some e nascem `quantidade` iguais no mesmo ponto, em leque, com o alcance que faltava. `fx` toca no ponto da divisão
 *  (`fxQuadro`: começa daquele quadro da folha). Os filhos dividem um disparo (1 acerto por alvo), ou um cada com `eventoProprio`. */
function dividirProjetil(pr) {
  pr.dividido = true;
  const d = pr.p.divide, n = Math.max(1, d.quantidade ?? 5), esp = d.espalhamento ?? 30, v = Math.hypot(pr.vx, pr.vy) || (pr.p.velocidade ?? 300);
  const p2 = { ...pr.p, ...(d.projetil || {}), divide: undefined, alcance: Math.max(40, pr.alcance - pr.percorrido) };
  const disp = novoDisparo();
  if (d.fx) tocarFx(pr.scene, d.fx, pr.x, pr.y - pr.z, { depth: PROF.EFEITOS, startFrame: d.fxQuadro, escala: d.fxEscala });
  for (let i = 0; i < n; i++) {
    const rad = (n > 1 ? -esp / 2 + (esp * i) / (n - 1) : 0) * Math.PI / 180;
    const g2 = { ...pr.golpe, projetil: p2, ...(p2.eventoProprio && pr.golpe.evento != null ? { evento: `${pr.golpe.evento}:d${i + 1}` } : {}) };
    pr.dono.projeteis.push(new Projetil(pr.dono, g2, {
      x: pr.x, y: pr.y, z: pr.z, vx: pr.olhar * v * Math.cos(rad), vy: v * Math.sin(rad) * 0.5, vz: pr.vz, disparo: p2.eventoProprio ? novoDisparo() : disp,
    }));
  }
  pr.destruir();
}

export class Projetil {
  /**
   * @param {Lutador} dono
   * @param {object} golpe  golpe do JSON (dano, derruba, empurrao, explode, pausa...)
   * @param {object} cfg    { x, y, z, vx, vy, disparo }
   */
  constructor(dono, golpe, cfg) {
    const p = golpe.projetil;
    this.scene = dono.scene;
    this.dono = dono;
    this.golpe = golpe;
    this.p = p;
    this.forma = p.forma || 'bola';
    const padrao = FORMAS_PADRAO[this.forma] || FORMAS_PADRAO.bola;
    this.raio = p.raio ?? padrao.raio;
    this.cor = cor(p.cor, padrao.cor);
    this.x = cfg.x; this.y = cfg.y; this.z = cfg.z;
    this.mao = cfg.mao || null;             // ponto da boca/mão do disparo ([x à frente, y acima dos pés]; 2026-12-12): o fio sai dele
    if (this.mao && this.forma === 'chama') this.z = p.altura ?? 6;   // Ryūka: fx:ryuka é fogo que sobe do chão (apoiado pela base); a linha fica no chão e só o x começa na boca
    this.zBase = dono.z;                    // altura "do chão" para colidir (como o Lutador.atinge)
    this.vx = cfg.vx; this.vy = cfg.vy;
    this.vz = cfg.vz ?? null;               // `projetil.vz` (px/s, negativo = desce): z de verdade; some ao chegar em z = 0 e colide pela altura atual
    this.x0 = cfg.x; this.z1 = cfg.z; this.nomeGolpe0 = golpe.nome;
    this.evDono = dono.golpe?.evento;      // golpe do dono que disparou (o arpão some se o dono sair dele)
    this.olhar = Math.sign(cfg.vx) || dono.olhar;
    this.percorrido = 0;
    this.alcance = p.alcance ?? 240;
    this.profundidade = p.profundidade ?? 14;
    this.alturaMax = p.alturaMax ?? 50;
    this.acertosPorAlvo = p.acertosPorAlvo ?? 1;
    this.disparo = cfg.disparo || novoDisparo();
    this.vivo = true;
    this.giro = 0;
    this.entidade = this.forma === 'clone' || this.forma === 'teia';   // D6.1: o clone arremessado some com o dono; a teia também (Lote 22)
    this.graf = GRAFICAS.has(this.forma) && !(COM_FOLHA.has(this.forma) && p.sprite && this.scene.textures.exists(p.sprite));   // serpente, fio e chama com folha (`projetil.sprite`) viram sprite; sem a folha seguem em código
    this.dirFolha = !this.graf && (this.forma === 'lobo' || this.forma === 'dragao_agua' || this.forma === 'senbon');   // senbon em folha (2026-12-12, leque do caçador da Névoa): cada agulha aponta para onde voa   // lobo/dragão em folha: vira o sprite para onde o projétil vai (orientarFolha)
    this.espFolha = !this.graf && (this.forma === 'fio' || this.forma === 'chama');   // fio/chama em folha: esticado (fio) ou revelado por recorte (chama) a cada quadro, ver desenharFolhaEsp
    this.semDesenho = semDesenhoPorArte(dono, golpe, p);   // `projetil.invisivel`: só colisão quando a tira do golpe já mostra o projétil
    this.criarDesenho();
    if (p.visual && this.obj && !this.graf) this.desenhar(0);   // já nasce no ponto visual (boca), sem um quadro no ponto da caixa
    if (this.semDesenho) { this.obj.setVisible(false); this.miolo?.setVisible(false); }
  }

  criarDesenho() {
    const s = this.scene, p = this.p;
    this.folha = [p.sprite, p.reserva].find((k) => k && s.textures.exists(k)) || null;   // `reserva`: folha usada enquanto a principal não existe
    const chaveClone = this.forma === 'clone' && this.dono.resolverAnim?.(p.anim || 'aereo');
    if (chaveClone) {                                     // Arremesso de clone: o próprio dono, parado num quadro da animação (voadora)
      const fr = s.anims.get(chaveClone).frames, f = fr[Math.min(p.quadro ?? 0, fr.length - 1)], d = this.dono.def.desenho || {};
      this.obj = s.add.sprite(this.x, this.y - this.z, f.textureKey, f.textureFrame).setOrigin(d.origemX ?? 0.5, d.origemY ?? 1).setScale(d.escala ?? 1);
      this.obj.setFlipX(this.olhar < 0 ? !d.olhaEsquerda : !!d.olhaEsquerda);
    } else if (this.graf) {
      this.obj = s.add.graphics();
    } else if (this.folha) {
      this.obj = s.add.sprite(this.x, this.y - this.z, this.folha);
      const tr = this.folha === p.sprite && p.trecho;     // `trecho: { entra: [0, 2], laco: [3, 5] }`: toca a entrada uma vez e depois repete o laço (corvo que vira shuriken)
      if (tr) this.tocarTrecho(tr);
      else {
        const anim = (this.folha === p.sprite && p.anim) || this.folha;
        if (animFx(s, anim, { laco: true })) tocarFolha(this.obj, anim, { laco: true });   // folhas "fx:...": sempre em laço no projétil (não herda o laço de outro uso da folha)
        else if (s.anims.exists(anim)) this.obj.play(anim);
      }
      this.obj.setFlipX(this.olhar < 0);
      if (this.dirFolha) this.orientarFolha();
      if (p.escala) this.obj.setScale(p.escala);   // rajada que cresce
      if (p.escalaReserva && this.folha === p.reserva && this.folha !== p.sprite) this.obj.setScale(p.escalaReserva);   // `escalaReserva` (Kisame, 2026-12-14): tamanho da folha provisória enquanto a própria não chega
      if (p.ancora === 'base') this.obj.setOrigin(0.5, 1);   // `projetil.ancora: "base"` (Daibakufu, 2026-12-12): a folha apoiada na linha dos pés do dono, não pelo centro na altura do voo
      if (this.espFolha) this.obj.setOrigin(this.forma === 'fio' ? 0 : (this.olhar < 0 ? 1 : 0), this.forma === 'fio' ? 0.5 : 1);   // fio: da mão (esq.) até a ponta; chama: do dono para a frente, apoiada no chão
    } else if (this.forma === 'shuriken' || this.forma === 'fuuma') {
      const fuuma = this.forma === 'fuuma';
      this.obj = s.add.star(this.x, this.y - this.z, 4, this.raio * (fuuma ? 0.28 : 0.35), this.raio, this.cor).setStrokeStyle(fuuma ? 2 : 1, 0x222222);
      if (fuuma) this.miolo = s.add.circle(this.x, this.y - this.z, this.raio * 0.22, 0x3a3f4d).setStrokeStyle(1, 0x111111);
    } else if (this.forma === 'pedra') {
      this.obj = s.add.circle(this.x, this.y - this.z, this.raio, this.cor).setStrokeStyle(1, 0x2b2824);
    } else if (this.forma === 'senbon') {
      this.obj = s.add.rectangle(this.x, this.y - this.z, 14, 2, this.cor).setStrokeStyle(1, 0x5a6478);
      this.obj.setAngle(Math.atan2(this.vy - (this.vz ?? 0), this.vx) * 180 / Math.PI);   // vz negativo (desce) vira ângulo para baixo na tela
    } else if (this.forma === 'kunai') {
      this.obj = s.add.rectangle(this.x, this.y - this.z, this.raio * 3, 2, this.cor).setStrokeStyle(1, 0x222222);
      this.obj.setAngle(Math.atan2(this.vy, this.vx) * 180 / Math.PI);
    } else {
      this.obj = s.add.circle(this.x, this.y - this.z, this.raio, this.cor).setStrokeStyle(2, 0xffe08a);
      this.miolo = s.add.circle(this.x, this.y - this.z, this.raio * 0.55, 0xffe9a0);
    }
    this.obj.setDepth(PROF.LUTADORES + this.y + 1);
    this.miolo?.setDepth(PROF.LUTADORES + this.y + 2);
    // `projetil.rastroFx` (Fūma Gigante, 2026-12-12): folha em laço que acompanha o projétil por trás (`rastroX` px, padrão 50), só visual
    if (p.rastroFx && animFx(s, p.rastroFx, { laco: true })) this.rastroSpr = tocarFolha(s.add.sprite(this.x, this.y - this.z, p.rastroFx), p.rastroFx, { laco: true });
  }

  /** Folha com entrada e laço: cria `<folha>#entra` (uma vez) e `<folha>#laco` (repete) e encadeia as duas. */
  tocarTrecho(tr) {
    const s = this.scene, k = this.folha, info = s.cache.json.get('pacote:fx')?.folhas?.[k] || {}, fps = info.fps ?? 12;
    const n = s.textures.get(k).frameTotal - 1;
    const criar = (nome, [de, ate], rep) => {
      if (!s.anims.exists(nome)) s.anims.create({ key: nome, frames: s.anims.generateFrameNumbers(k, { start: Math.min(de, n - 1), end: Math.min(ate, n - 1) }), frameRate: fps, repeat: rep });
      return nome;
    };
    const laco = criar(`${k}#laco`, tr.laco ?? [0, n - 1], -1);
    if (tr.entra) { this.obj.play(criar(`${k}#entra`, tr.entra, 0)); this.obj.chain(laco); }
    else this.obj.play(laco);
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    if (this.forma === 'teia' && (!this.dono.vivo || this.dono.vida <= 0 || this.dono.removido)) { this.destruir(); return; }   // a teia some quando a aranha morre (Lote 22)
    if (this.recolhendo) { atualizarRecolhe(this, dt); return; }
    if (this.recolhendoArpao) { atualizarArpao(this, dt); return; }   // Arpão (Névoa): volta para a mão, com o alvo fisgado se houver (TecnicasNevoa.js)   // serpente que volta ao dono (só visual)
    if (this.p.persegue) perseguir(this, dt, alvos);   // Raijū Tsuiga: vira para o inimigo mais próximo (TecnicasKakashi.js)
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const ch = this.scene.chao;
    if (ch) this.y = Phaser.Math.Clamp(this.y, ch.yMin - 4, ch.yMax + 4);
    this.percorrido += (this.p.persegue ? Math.hypot(this.vx, this.vy) : Math.abs(this.vx)) * dt;   // quem curva conta o caminho todo
    if (this.p.divide && !this.dividido && this.percorrido >= (this.p.divide.em ?? 110)) { dividirProjetil(this); return; }   // Shuriken das Sombras: no meio do caminho vira N
    if (this.vz != null) { if (this.p.gravidade) this.vz -= this.p.gravidade * dt; this.z += this.vz * dt; }   // `projetil.gravidade` (px/s²): voo em arco (Tsubame Fubuki, Fūma em Arco)
    if (this.voltando && (this.x - this.dono.x) * Math.sign(this.vx) >= 0) { this.pegar(alvos); this.destruir(); return; }   // bumerangue: passou pelo dono = voltou à mão
    if (this.p.sopro) soproProjetil(this);   // Zaku: a corrente do projétil lança/desliza itens do chão (TecnicasZaku.js)

    this.vidaQ = (this.vidaQ ?? 0) + dt * 60;
    if (this.p.tremor && Math.floor(this.vidaQ / 8) !== this.tremorI) { this.tremorI = Math.floor(this.vidaQ / 8); tremer(this.scene, 150, this.p.tremor); }   // `projetil.tremor` (rodada 4): treme enquanto voa
    for (const alvo of alvos) {
      if (!alvo.vivo || (alvo === this.dono)) continue;
      if (alvo.equipe !== undefined && alvo.equipe === this.dono.equipe) continue;
      const n = this.disparo.acertos.get(alvo) || 0;
      if (n >= this.acertosPorAlvo) continue;
      if (n > 0 && this.p.intervaloAcertos && this.vidaQ - ((this.ultimoAcerto ??= new Map()).get(alvo) ?? -1e9) < this.p.intervaloAcertos) continue;   // `intervaloAcertos` (quadros) entre os acertos no mesmo alvo
      if (!this.atinge(alvo)) continue;
      if (alvo.equipe === 'cenario' && this.golpe.quebraFrageis) {   // objeto de cenário frágil: quebra uma vez e o projétil segue
        this.disparo.acertos.set(alvo, 1);
        alvo.receberGolpe(this.atacante, { ...this.golpe, derruba: true });
        continue;
      }
      if (devoraProjetil(alvo, this)) { this.destruir(); return; }   // Kisame: a Samehada come projétil de chakra na defesa (TecnicasKisame.js)
      if (this.aplicar(alvo, n)) {
        (this.ultimoAcerto ??= new Map()).set(alvo, this.vidaQ);
        if (this.forma === 'arpao') { fisgar(this, alvo); this.recolhendoArpao = true; this.desenhar(dt); return; }   // fisga (com `puxa`) e volta
        if (!this.p.atravessa) { this.explodir(alvos, alvo); if (!iniciarRecolhe(this)) this.destruir(); return; }
      }
    }
    if (this.vz != null && this.z <= 0) { this.explodir(alvos, null); this.destruir(); return; }   // desceu até o chão: some
    if (this.percorrido >= this.alcance) {
      if (this.forma === 'arpao') { this.recolhendoArpao = true; this.desenhar(dt); return; }   // errou: a corrente recolhe a ponta vazia
      this.explodir(alvos, null);
      if (this.forma === 'clone') this.dono.fumaca(this.x, this.y - this.z - 14);   // o clone some em fumaça
      if (this.p.volta && !this.voltando) { this.voltar(); this.desenhar(dt); return; }
      if (iniciarRecolhe(this)) return;
      this.destruir(); return;
    }
    this.desenhar(dt);
  }

  // `projetil.volta: true | { ...campos do golpe }` (Fūma Bumerangue do Mizuki): no alcance dá meia-volta rumo ao dono e pode acertar de novo
  // (disparo novo, sub-evento `:volta`; o objeto troca campos do golpe na volta, ex. `derruba`). Some ao passar pelo dono. Use com `atravessa`.
  voltar() {
    this.voltando = true; this.percorrido = 0;
    this.alcance += Math.abs(this.x0 - this.dono.x) + 40;   // a volta vai até a mão (saiu `saidaX` à frente): sem isso sumia antes de chegar (pega da Fūma Gigante, 2026-12-12)
    this.vx = -this.vx; this.vy = -this.vy; this.olhar = -this.olhar;
    this.disparo = novoDisparo();
    this.golpe = { ...subEvento(this.golpe, 'volta'), ...(typeof this.p.volta === 'object' ? this.p.volta : {}) };
    this.obj?.setFlipX?.(this.olhar < 0);
  }

  // `projetil.volta.pegar: { x (30: centro da área à frente do dono; o fx cai no alvo mais perto da área, ou no centro, e no mínimo `fxMin` (70) px à frente), raio (70), dano (80), empurrao (30), pausa (10), tremor (0.02), status, fx, fxY (50), fxEscala, corteTela, fimEm }`
  // (Fūma Gigante do Mizuki, 2026-12-12): o dono pega o projétil de volta e fecha com um corte em área `x` px à frente dele. Só se o dono ainda
  // está no mesmo golpe; `fimEm` (quadros): o golpe do dono acaba esse tanto depois da pega (encurta a espera na recuperação).
  pegar(alvos) {
    const pg = typeof this.p.volta === 'object' && this.p.volta.pegar, d = this.dono;
    if (!pg || !d.vivo || d.removido || d.estado !== 'golpe' || d.golpe?.nome !== this.nomeGolpe0) return;
    const s = this.scene, ol = d.olhar || 1, cx = d.x + ol * (pg.x ?? 30), raio = pg.raio ?? 70;
    const g = { ...this.golpe, nome: `${this.golpe.nome}:pegar`, dano: pg.dano ?? 80, derruba: true, quebraDefesa: true, empurrao: pg.empurrao ?? 30, pausa: pg.pausa ?? 10,
      tremor: pg.tremor ?? 0.02, status: pg.status, projetil: undefined, explode: undefined, evento: subEvento(this.golpe, 'pegar').evento };
    const centro = { x: d.x, y: d.y, z: d.z, olhar: ol, def: d.def, equipe: d.equipe, indice: d.indice, id: d.id, dono: d };
    let acertou = false, fxX = cx, fxD = Infinity;
    for (const a of alvos) {
      if (!a.vivo || a === d || (a.equipe !== undefined && a.equipe === d.equipe)) continue;
      const dx = a.x - cx, dy = (a.y - d.y) * 2.2;
      if (dx * dx + dy * dy > raio * raio) continue;
      if (Math.abs(a.x - d.x) < fxD) { fxD = Math.abs(a.x - d.x); fxX = a.x; }   // o corte cai sobre o alvo mais perto da área (não no dono)
      const r = a.receberGolpe(centro, g);
      if (r && r !== 'kawarimi') { acertou = true; a.aplicarPausa?.(g.pausa); d.contarAcerto?.(g, a); }
    }
    if (acertou) d.aplicarPausa?.(g.pausa);
    for (const c of [].concat(pg.corteTela ?? [])) corteDeTela(s, c.chave ?? null, c);
    if ((fxX - d.x) * ol < (pg.fxMin ?? 70)) fxX = d.x + ol * (pg.fxMin ?? 70);   // nunca em cima do dono (`fxMin`, padrão 70 px à frente)
    if (pg.fx) tocarFx(s, pg.fx, fxX, d.y - d.z - (pg.fxY ?? 50), { flipX: ol < 0, escala: pg.fxEscala, depth: PROF.EFEITOS });
    tremer(s, 300, g.tremor);
    if (pg.fimEm != null) { const G = d.golpe; d.quadros = Math.max(d.quadros, G.inicio + G.ativo + G.recuperacao - pg.fimEm); }
  }

  atinge(alvo) {
    const folga = this.raio + LARGURA_CORPO / 2;
    return Math.abs(alvo.x - this.x) <= folga
      && Math.abs(alvo.y - this.y) <= this.profundidade
      && (this.vz != null ? (this.z - (alvo.zAcerto ?? alvo.z ?? 0) >= -10 && this.z - (alvo.zAcerto ?? alvo.z ?? 0) <= this.alturaMax)   // com vz: a altura ATUAL do projétil contra o corpo do alvo (voo: metade da altura)
        : Math.abs((alvo.zAcerto ?? alvo.z ?? 0) - this.zBase) <= this.alturaMax);
  }

  /** "Atacante" fantasma: o alvo usa só x, def.atributos.ataque (e a cena lê golpe/dano). */
  get atacante() {
    return { x: this.x - this.olhar * 6, y: this.y, z: this.zBase, olhar: this.olhar, def: this.dono.def, equipe: this.dono.equipe, indice: this.dono.indice, id: this.dono.id, dono: this.dono };
  }

  aplicar(alvo, n) {
    // D6.3: vários acertos no mesmo alvo = sub-eventos declarados (:p1, :p2...); com 1 acerto por alvo vale o evento do golpe
    const r = alvo.receberGolpe(this.atacante, this.acertosPorAlvo > 1 ? subEvento(this.golpe, 'p' + (n + 1)) : this.golpe);
    if (!r) return false;
    this.disparo.acertos.set(alvo, n + 1);
    if (r === 'kawarimi') return !this.p.atravessa;   // alvo sumiu: o projétil segue/some conforme "atravessa"
    const defendeu = !!alvo.ultimaDefesa;
    alvo.aplicarPausa?.(defendeu ? 2 : (this.golpe.pausa ?? 3));
    const d = this.dono;
    finalizador(d, alvo, this.golpe);   // Eco Residual (Dosu): projétil que derruba aplica o status finalizador
    d.combo += 1; d.tempoCombo = 90;
    d.chakra = Math.min(d.chakraMax, d.chakra + (this.golpe.ganhoChakra ?? 0));
    d.emitirChakra();
    if (d.equipe === 'jogador' && alvo.equipe) d.emitirCombo?.();
    return true;
  }

  /** golpe.explode = { raio, dano, x?, invisivel?, fx?, fxX?, fxY? }: dano em área ao acertar ou ao chegar no alcance (`invisivel`: sem desenho em código;
   *  `fx`: folha própria da explosão em x + fxX·olhar, y − z − fxY, espelhada pela direção, no lugar de fx:explosao). */
  explodir(alvos, atingido) {
    if (this.p.fxImpacto && !this.impactou) { this.impactou = true; tocarFx(this.scene, this.p.fxImpacto, this.x, this.y - this.z, { depth: PROF.EFEITOS, escala: this.p.fxImpactoEscala }); }   // `fxImpactoEscala` (Daikōdan)   // `projetil.fxImpacto` (Magatama): folha no ponto ao acertar ou no fim do alcance
    const e = this.golpe.explode;
    if (!e) return;
    const raio = e.raio ?? 40, cx = this.x + (e.x ?? 0) * this.olhar;   // `explode.x`: centro da área à frente do centro da bola (bola grande: na borda que encosta)
    const g = { ...this.golpe, status: e.status ?? this.golpe.status, tremor: e.tremor ?? this.golpe.tremor, dano: e.dano ?? this.golpe.dano, derruba: true, quebraDefesa: true, empurrao: e.empurrao ?? 14, pausa: e.pausa ?? 6, projetil: undefined, explode: undefined };
    g.evento = subEvento(this.golpe, 'x').evento;          // D6.3: a explosão é um sub-evento (o impacto direto e a área acertam o mesmo alvo)
    const centro = { x: cx - this.olhar * 6, y: this.y, z: this.zBase, olhar: this.olhar, def: this.dono.def, equipe: this.dono.equipe, indice: this.dono.indice, id: this.dono.id, dono: this.dono };
    for (const alvo of alvos) {
      if (!alvo.vivo || alvo === this.dono) continue;
      if (alvo.equipe !== undefined && alvo.equipe === this.dono.equipe) continue;
      const dx = alvo.x - cx, dy = (alvo.y - this.y) * 2.2;   // profundidade pesa mais (faixa estreita)
      if (dx * dx + dy * dy > raio * raio) continue;
      if (alvo.receberGolpe(centro, g)) alvo.aplicarPausa?.(g.pausa);
    }
    const s = this.scene, trem = e.tremor ?? this.golpe.tremor;
    for (const c of [].concat(e.corteTela ?? [])) corteDeTela(s, c.chave ?? null, c);   // `explode.corteTela` (um ou lista; rodada 4: clarão branco + tela laranja)
    const base = e.fxAncora === 'base';   // `fxAncora: 'base'` apoia a folha no chão; `fxEscala` aumenta
    if (e.fx && tocarFx(s, e.fx, this.x + (e.fxX ?? 0) * this.olhar, (base ? this.y : this.y - this.z) - (e.fxY ?? 0), { flipX: this.olhar < 0, escala: e.fxEscala, ancora: base ? 'base' : undefined, depth: base ? PROF.LUTADORES + this.y + 2 : undefined })) { if (trem) tremer(s, e.tremor ? 400 : 140, trem); return; }   // Katon do Kakashi (fx:explosao_fogo)
    if (e.invisivel) { if (this.golpe.tremor) tremer(s, 140, this.golpe.tremor); return; }   // `explode.invisivel` (Lote 23): a tira do golpe já desenha a explosão; fica só o dano e o tremor
    if (tocarFx(s, 'fx:explosao', this.x, this.y - this.z)) { if (this.golpe.tremor) tremer(s, 140, this.golpe.tremor); return; }
    const c = s.add.circle(this.x, this.y - this.z, raio * 0.4, 0xffd24a, 0.9).setDepth(PROF.EFEITOS);
    s.tweens.add({ targets: c, scale: 2.5, alpha: 0, duration: 260, onComplete: () => c.destroy() });
    if (this.golpe.tremor) tremer(s, 140, this.golpe.tremor);
  }

  // Fio (linha da mão do dono até a ponta) e chama (cabeça + rastro de fogo rasteiro), provisórios em código até haver folha.
  desenharEspecial() {
    const g = this.obj.clear().setDepth(PROF.LUTADORES + this.y + 1);
    const px = Math.round(this.x), py = Math.round(this.y - this.z);
    if (this.forma === 'serpente') { desenharSerpente(this, g); return; }
    if (this.forma === 'lobo' || this.forma === 'dragao_agua') { desenharForma(this, g); return; }
    if (this.forma === 'teia') { desenharTeia(this, g); return; }
    if (this.forma === 'arpao') { desenharArpao(this, g); return; }
    if (this.forma === 'fio') {
      const d = this.dono, [x0, y0] = this.origemFio();
      g.lineStyle(2, 0xe8edf7, 1).lineBetween(x0, y0, px, py);
      g.lineStyle(1, 0x7d8aa6, 1).lineBetween(x0, y0 + 1, px, py + 1);
      g.fillStyle(0xffffff, 1).fillRect(px - 1, py - 1, 3, 3);
      return;
    }
    if (this.forma === 'onda' || this.forma === 'onda_solo') {   // arcos que se afastam do dono; a onda do chão é uma ondulação achatada (só rente ao solo)
      const solo = this.forma === 'onda_solo', r = this.raio, sx = this.olhar;
      for (let i = 0; i < 3; i++) {
        const f = i / 3, x = Math.round(this.x - sx * (this.percorrido % 12 + i * 8)), a = 0.9 - f * 0.6;
        if (solo) {
          g.lineStyle(2, 0xd8c8a0, a).strokeEllipse(x, py, r * 1.6, 5 + i);
          g.lineStyle(1, 0x6a5a3a, a).strokeEllipse(x, py + 1, r * 1.2, 3);
        } else {
          const rr = r * (0.6 + f * 0.5);
          g.lineStyle(2, 0xcfd8ff, a).beginPath().arc(x, py, rr, sx > 0 ? -1 : Math.PI - 1, sx > 0 ? 1 : Math.PI + 1).strokePath();
        }
      }
      return;
    }
    const len = Math.min(this.percorrido + 8, 96);
    for (let i = 0; i < 10; i++) {
      const f = i / 9, x = Math.round(this.x - this.olhar * len * f), r = Math.max(2, Math.round(this.raio * (1 - f * 0.55) + Math.sin(this.percorrido * 0.35 + i * 1.7) * 1.5));
      g.fillStyle(0xc4281a, 0.9).fillCircle(x, py - Math.round(r * 0.6), r);
      g.fillStyle(0xff8a22, 0.95).fillCircle(x, py - Math.round(r * 0.6), Math.max(1, Math.round(r * 0.7)));
      if (i < 6) g.fillStyle(0xffe27a, 1).fillCircle(x, py - Math.round(r * 0.6), Math.max(1, Math.round(r * 0.35)));
    }
  }

  // Origem do fio: a mão do dono no quadro atual (`maos.fios`), a última conhecida depois; sem tabela, 10 px à frente e `altura` acima.
  origemFio() {
    const d = this.dono, m = d.estado === 'golpe' && d.golpe?.anim === this.golpe.anim ? d.pontoMao?.(this.golpe.anim) : null;
    if (m) this.mao = m;
    const [mx, my] = this.mao || [10, this.p.altura ?? 34];
    return [Math.round(d.x + this.olhar * mx), Math.round(d.y - d.z - my)];
  }

  // Fio ("fx:fio", 160x12): estica da mão do dono até a ponta, rente ao trajeto. Chama ("fx:ryuka", 240x60): linha de fogo no chão que se
  // revela (recorte) até onde o projétil já foi; a folha em laço enquanto o projétil existe. Só roda com `projetil.sprite` existente.
  desenharFolhaEsp() {
    const o = this.obj, px = Math.round(this.x), py = Math.round(this.y - this.z);
    o.setDepth(PROF.LUTADORES + this.y + 1);
    if (this.forma === 'fio') {
      const d = this.dono, [x0, y0] = this.origemFio();
      const dist = Math.max(8, Math.hypot(px - x0, py - y0));
      o.setPosition(x0, y0).setRotation(Math.atan2(py - y0, px - x0)).setScale(dist / o.width, 1).setFlipX(false).setFlipY(this.olhar < 0);
      return;
    }
    const w = Math.min(o.width, Math.max(8, Math.round(this.percorrido + 24)));
    o.setPosition(Math.round(this.x0), py).setCrop(0, 0, w, o.height);
  }

  desenhar(dt) {
    if (this.semDesenho) return;
    if (this.graf) { this.desenharEspecial(); return; }
    if (this.espFolha) { this.desenharFolhaEsp(); return; }
    // `projetil.visual: { x, y, alcance?, crescer? }`: só o DESENHO nasce deslocado (x à frente, y para cima: ex. a boca do Kakashi) e volta ao trajeto real (a caixa de acerto) ao longo de `alcance` px (60)
    const vo = this.p.visual, kv = vo ? Math.max(0, 1 - this.percorrido / (vo.alcance ?? 60)) : 0, y = (this.p.ancora === 'base' ? this.y - this.zBase - (this.z - this.z1) : this.y - this.z) - (vo ? (vo.y ?? 0) * kv : 0);
    this.obj.setPosition(Math.round(this.x + (vo ? this.olhar * (vo.x ?? 0) * kv : 0) - (this.forma === 'serpente' ? this.olhar * 50 : 0)), Math.round(this.forma === 'clone' ? y + 14 : y)).setDepth(PROF.LUTADORES + this.y + 1);   // clone: pés um pouco acima do chão
    if (this.miolo) this.miolo.setPosition(Math.round(this.x), Math.round(y)).setDepth(PROF.LUTADORES + this.y + 2).setScale(this.forma === 'fuuma' ? 1 : 0.9 + 0.2 * Math.sin(this.percorrido * 0.3));
    if ((this.forma === 'shuriken' || this.forma === 'fuuma') && this.obj.setAngle) {   // na entrada do `trecho` (o corvo antes de virar shuriken) voa reto, sem girar
      if (this.obj.anims?.currentAnim?.key?.endsWith('#entra')) this.obj.setAngle(0);
      else { this.sentidoGiro ??= this.olhar || 1; this.giro += (this.p.velGiro ?? 1500) * dt * this.sentidoGiro; this.obj.setAngle(this.giro); }   // `projetil.velGiro` (°/s; Kage Shuriken 540): mesmo sentido do lançamento até o fim
    }
    if (this.dirFolha) this.orientarFolha();
    if (this.rastroSpr?.active) { const sv = Math.sign(this.vx) || this.olhar; this.rastroSpr.setPosition(Math.round(this.x - sv * (this.p.rastroX ?? 50)), Math.round(y)).setFlipX(sv < 0).setDepth(PROF.LUTADORES + this.y + 0.5); }
    if (this.p.fantasmas && this.folha) this.desenharFantasmas();
    // `projetil.visual.crescer: { de, px }` (Katon do Kakashi): a folha nasce na escala `de` e chega a 1 em `px` percorridos (ease-out), com a traseira presa (a frente avança); só visual
    const cr = vo?.crescer;
    if (cr && this.obj.setScale && this.obj.width) {
      const k = Math.min(1, this.percorrido / (cr.px || 60)), e = 1 - (1 - k) * (1 - k), sc = (cr.de ?? 0.25) + (1 - (cr.de ?? 0.25)) * e, base = this.p.escala ?? 1;
      this.obj.setScale(base * sc); this.obj.x = Math.round(this.obj.x - this.olhar * (1 - sc) * this.obj.width * base / 2);
    }
  }

  // Lobo/dragão em folha (olham para a direita): com `persegue` gira pelo ângulo da velocidade (para a esquerda: flipX e o ângulo da imagem espelhada, nunca de cabeça
  // para baixo); sem `persegue` só espelha pela direção. A caixa de acerto não muda (a folha é só visual).
  orientarFolha() {
    const o = this.obj;
    if (!o?.setFlipX) return;   // senbon sem folha (retângulo desenhado: Kin, Haku) não tem o que virar
    if (!this.p.persegue && this.forma !== 'senbon') { o.setFlipX(this.olhar < 0).setRotation(0); return; }
    const esq = this.vx < 0;
    o.setFlipX(esq).setRotation(esq ? Math.atan2(-this.vy, -this.vx) : Math.atan2(this.vy, this.vx));
  }

  // `projetil.fantasmas: N` (Magatama): N cópias da folha atrás, nas posições de 3, 6, 9... quadros antes, com alfa caindo (rastro)
  desenharFantasmas() {
    const o = this.obj, n = this.p.fantasmas, esp = 3;
    if (!this.fant) { this.fant = Array.from({ length: n }, (_, i) => this.scene.add.sprite(o.x, o.y, o.texture.key).setAlpha(0.5 * (1 - i / n)).setVisible(false)); this.hist = []; }
    this.hist.unshift([o.x, o.y]);
    this.hist.length = Math.min(this.hist.length, n * esp + 1);
    this.fant.forEach((f, i) => {
      const h = this.hist[(i + 1) * esp];
      f.setVisible(!!h);
      if (h) f.setPosition(h[0], h[1]).setFrame(o.frame.name).setFlipX(o.flipX).setScale(o.scaleX, o.scaleY).setDepth(o.depth - 0.1 - i * 0.01);
    });
  }

  destruir() {
    this.vivo = false;
    this.fant?.forEach((f) => f.destroy()); this.fant = null;
    this.rastroSpr?.destroy(); this.rastroSpr = null;
    this.pontaSpr?.destroy(); this.pontaSpr = null;
    this.obj?.destroy();
    this.miolo?.destroy();
    this.obj = this.miolo = null;
  }
}
