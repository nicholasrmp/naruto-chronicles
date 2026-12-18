// FRENTE PERSONAGENS — invocação do sapo gigante (NTSD "frog"; Kuchiyose no Jutsu).
// Golpe com o campo "invocacao": { tipo: "sapo", distancia, salto, alturaSalto, espera, altura, raio, profundidade, dano, golpe: {...} }.
// Fluxo (quadros de 60 Hz): fumaça grande à frente (0–8) -> o sapo surge com o dono MONTADO na cabeça (8–22) -> agacha (–30)
// -> salto em arco de "salto" px para a frente (36 quadros) -> ao cair esmaga em área (derruba, quebra defesa, tremor, onda de choque)
// -> espera "espera" quadros -> some em fumaça e o dono reaparece no chão ali, em 'pouso'.
// CONTROLÁVEL (dono jogador, NTSD "Frog Summon"): depois de surgir o sapo fica parado esperando: Ataque = salto com esmagada (repete,
// com "intervalo" quadros entre saltos), Pulo = vira o sapo, Defesa = desce. Some sozinho após "tempoMax" quadros montado (480) ou
// "saltosMax" saltos (4). Dono que não é jogador: um salto automático e some. Comandos chegam por Lutador.comandoMontado().
// O dono fica no estado 'montado' (corpo escondido pelo Lutador.desenhar) e invencível enquanto dura. A invocação entra em
// "projeteis" do dono (interface: atualizar, vivo, destruir; aoFimFase é chamado pelo Lutador no fase:fim).
// Arte: sem texturas usa um sapo PROVISÓRIO desenhado em código. Gancho: se existirem as animações "sapo:parado" e "sapo:pulo"
// (personagem data/characters/sapo.json; pés no centro da borda de baixo) elas substituem o desenho. O dono montado usa a animação
// "<id>:montado" (fallback "<id>:parado").
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx, tremer, corteDeTela, fxSegurado } from './efeitos.js';
import { Dados } from '../core/Dados.js';
import { aplicarSegurar } from './Desgaste.js';
import { novoEvento } from './Acertos.js';
import { FigurasEdo, miraEdo } from './TecnicasOrochimaru.js';
import { SerpenteManda } from './InvocacaoManda.js';

const ALTURA_NINJA = 92;          // px: altura de referência do boneco (padrão do projeto)
// Arte do sapo (data/characters/sapo.json, quadros de 192 px): sentado tem 121 px de altura. "cabeca": topo da cabeça em cada quadro de
// cada animação (px: avanço a partir do centro do quadro, altura acima da base), medido nas tiras; é onde o dono pisa.
const ARTE = {
  altura: 121, afunda: 5, origemY: 188 / 192,           // 4 px de folga sob os pés nas tiras (tools/personagens/montar_sapo.py imprime a cabeça)
  cabeca: {
    'sapo:parado': [[28, 120], [30, 118], [28, 120], [30, 118], [28, 120], [28, 120], [30, 118]],   // na ordem dos quadros da ANIMAÇÃO (alta, baixa, alta, baixa, pisca na alta, alta, baixa)
    'sapo:preparo': [[31, 112], [31, 122], [32, 144], [32, 152]],
    'sapo:pulo': [[44, 180], [45, 180], [45, 180], [42, 175], [39, 158]],
    'sapo:pouso': [[31, 143], [31, 122]],
  },
};
const T = { fumaca: 8, surgir: 14, preparo: 12, pulo: 36 };   // marcos da linha do tempo (quadros)

export class InvocacaoSapo {
  constructor(dono, golpe) {
    const c = golpe.invocacao || {};
    this.dono = dono; this.scene = dono.scene; this.golpe = golpe; this.c = c;
    this.entidade = true; this.invocacaoSapo = true;   // D6.1/D6.6: some com o dono; `maxVivos` do golpe (padrão 1) limita as vivas
    this.olhar = dono.olhar || 1;
    this.y = dono.y;
    const [lo, hi] = dono.limitesX();
    this.x0 = Phaser.Math.Clamp(dono.x + this.olhar * (c.distancia ?? 70), lo, hi);
    this.x1 = Phaser.Math.Clamp(this.x0 + this.olhar * (c.salto ?? 140), lo, hi);
    this.x = this.x0; this.z = 0;
    this.altura = ALTURA_NINJA * (c.altura ?? 1.9);        // altura do sapo sentado (sem o dono)
    this.alturaSalto = c.alturaSalto ?? 90;
    this.espera = c.espera ?? 20;
    this.t = 0; this.tFase = 0; this.fase = 'fumaca'; this.esmagou = false; this.vivo = true;
    this.controlavel = dono.equipe === 'jogador' && c.controlavel !== false;   // jogador: Ataque salta, Pulo vira, Defesa desce
    this.tempoMax = c.tempoMax ?? 480; this.saltosMax = c.saltosMax ?? 4; this.intervalo = c.intervalo ?? 14;
    this.saltos = 0; this.tLivre = 0; this.xa = this.x; this.xb = this.x;
    this.corpo = null; this.montado = null; this.usaArte = false;

    dono.golpe = null; dono.congelado = 0;
    dono.vz = 0; dono.z = 0;
    dono.mudar('montado');
    dono.invencivel = Math.max(dono.invencivel, 30);
    dono.fumaca(dono.x, dono.y - 22);
    // fumaça grande à frente: folha "fx:fumaca_grande" (se existir) ou três nuvens da fumaça comum
    if (!tocarFx(this.scene, 'fx:fumaca_grande', this.x0, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 2 })) {
      for (let i = 0; i < 3; i++) dono.fumaca(this.x0 + this.olhar * (i - 1) * 14, this.y - 18 - i * 40);
    }
  }

  // ---------- desenho ----------
  criarSapo() {
    const s = this.scene;
    if (s.anims.exists('sapo:parado') && s.anims.exists('sapo:pulo')) {      // arte do sapo (personagem "sapo")
      this.usaArte = true;
      try { aplicarSegurar(s, Dados.personagem(s, 'sapo')); } catch (e) { /* sem JSON do sapo: tempos padrão */ }   // "segurar" das animações do sapo (agachado do preparo, afundado do pouso)
      const k = this.altura / ARTE.altura;
      this.kArte = Math.abs(k - 1) < 0.06 ? 1 : k;          // perto do tamanho nativo: sem escala (pixel inteiro)
      this.corpo = s.add.sprite(this.x, this.y, s.anims.get('sapo:parado').frames[0].textureKey).setOrigin(0.5, ARTE.origemY);
      this.corpo.play('sapo:parado');
    } else this.corpo = this.desenharProvisorio();
    // o dono montado na cabeça
    const d = this.dono, id = d.id;
    const chave = d.resolverAnim('montado');              // 'montado' (fallback 'parado'); null se o dono não tem desenho nenhum
    this.animMontado = 'montado';
    if (chave) {
      this.montado = s.add.sprite(this.x, this.y, s.anims.get(chave).frames[0].textureKey)
        .setOrigin(d.def.desenho?.origemX ?? 0.5, d.def.desenho?.origemY ?? 1).setScale(d.def.desenho?.escala ?? 1);
      this.montado.play({ key: chave, repeat: -1 });
    } else {
      const cor = Phaser.Display.Color.HexStringToColor(d.def.cor || '#ff8c1a').color;
      this.montado = s.add.rectangle(this.x, this.y, 22, 40, cor).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    }
  }

  // Sapo provisório: corpo vermelho-ferrugem, barriga creme, olhos amarelos, colete azul. Desenhado uma vez (pés em 0,0; olhando para a direita).
  desenharProvisorio() {
    const H = this.altura, g = this.scene.add.graphics();
    const el = (cor, x, y, rx, ry) => g.fillStyle(cor, 1).fillEllipse(x * H, -y * H, rx * 2 * H, ry * 2 * H);
    const FER = 0xb5502a, ESC = 0x8a3a1c, CRE = 0xf0d8a0, AZUL = 0x2a4f9e, AMA = 0xf2d230;
    el(ESC, -0.26, 0.11, 0.2, 0.11); el(ESC, -0.1, 0.03, 0.17, 0.04);     // perna de trás
    el(FER, -0.05, 0.34, 0.42, 0.30);                                      // corpo
    el(CRE, 0.1, 0.27, 0.25, 0.2);                                         // barriga
    g.fillStyle(AZUL, 1).fillPoints([{ x: 0.0 * H, y: -0.47 * H }, { x: 0.27 * H, y: -0.42 * H }, { x: 0.24 * H, y: -0.12 * H }, { x: 0.0 * H, y: -0.16 * H }], true);   // colete
    g.lineStyle(2, 0x1a2f66, 1).strokePoints([{ x: 0.0 * H, y: -0.47 * H }, { x: 0.27 * H, y: -0.42 * H }, { x: 0.24 * H, y: -0.12 * H }, { x: 0.0 * H, y: -0.16 * H }], true);
    el(ESC, 0.3, 0.1, 0.07, 0.11); el(FER, 0.3, 0.03, 0.1, 0.035);        // braço da frente
    el(FER, 0.22, 0.62, 0.27, 0.2);                                        // cabeça
    el(CRE, 0.3, 0.55, 0.19, 0.08);                                        // queixo
    g.lineStyle(3, 0x4a1f0e, 1).lineBetween(0.47 * H, -0.58 * H, 0.06 * H, -0.54 * H);   // boca
    g.fillStyle(0x4a1f0e, 1).fillCircle(0.43 * H, -0.68 * H, 3);          // narina
    for (const ex of [0.15, 0.32]) {                                       // olhos saltados
      g.fillStyle(FER, 1).fillCircle(ex * H, -0.8 * H, 0.085 * H);
      g.fillStyle(AMA, 1).fillCircle(ex * H, -0.8 * H, 0.062 * H);
      g.fillStyle(0x000000, 1).fillRect(ex * H - 2, -0.8 * H - 0.045 * H, 4, 0.09 * H);
    }
    return g;
  }

  // Dono montado: 'montado_salto' (fallback 'montado') na preparação do salto e no salto; parado/esperando = 'montado'.
  atualizarMontado() {
    const nome = this.fase === 'preparo' || this.fase === 'pulo' ? 'montado_salto' : 'montado';
    if (nome === this.animMontado || !this.montado?.anims) return;
    this.animMontado = nome;
    const chave = this.dono.resolverAnim(nome);
    if (!chave || this.montado.anims.currentAnim?.key === chave) return;       // sem tira nova: continua no 'montado'
    if (nome === 'montado') this.montado.play({ key: chave, repeat: -1 }); else this.montado.play(chave);
  }

  // Pouso: toca "sapo:pouso" (agachado de queda -> afundado) e emenda no parado; sem essa tira volta direto ao parado.
  tocarPouso() {
    if (this.scene.anims.exists('sapo:pouso')) { this.corpo.play('sapo:pouso'); this.corpo.chain('sapo:parado'); }
    else this.corpo.play('sapo:parado');
  }

  // Posição da cabeça (onde o dono monta), relativa aos pés do sapo e já espelhada pelo olhar.
  cabeca() {
    if (this.usaArte) {                      // topo da cabeça medido nas tiras do sapo (px no quadro: avanço a partir do centro, altura)
      const an = this.corpo?.anims, lista = ARTE.cabeca[an?.currentAnim?.key] || ARTE.cabeca['sapo:parado'];
      const p = lista[Math.min(lista.length - 1, Math.max(0, (an?.currentFrame?.index ?? 1) - 1))];
      return { x: this.olhar * p[0] * this.kArte, y: (p[1] - ARTE.afunda) * this.kArte };
    }
    const c = this.c.cabeca || {}; return { x: this.olhar * (c.x ?? 0.14) * this.altura, y: (c.y ?? 0.8) * this.altura };
  }

  // ---------- ciclo ----------
  ir(fase) { this.fase = fase; this.tFase = this.t; }

  // Começa um salto com esmagada a partir de onde o sapo está, para onde ele olha.
  iniciarSalto() {
    const [lo, hi] = this.dono.limitesX();
    this.saltos++;
    this.xa = this.x;
    this.xb = Phaser.Math.Clamp(this.x + this.olhar * (this.c.salto ?? 140), lo, hi);
    this.esmagou = false;
    this.ir('preparo');
    if (this.usaArte && this.scene.anims.exists('sapo:preparo')) this.corpo.play('sapo:preparo');
  }

  // Comando do jogador enquanto o dono está montado (NTSD "Frog Summon"): 'ataque' = salto com esmagada, 'pulo' = vira o sapo,
  // 'defesa' = desce. Devolve true se o comando foi aceito. Sem controle (dono que não é jogador) o salto é automático e único.
  comando(tipo) {
    if (!this.vivo || !this.controlavel || !this.corpo) return false;
    const parado = this.fase === 'livre' || (this.fase === 'pousou' && tipo === 'pulo');
    if (tipo === 'defesa') { this.terminar(); return true; }
    if (tipo === 'ataque' && this.fase === 'livre' && this.saltos < this.saltosMax) { this.iniciarSalto(); return true; }
    if (tipo === 'pulo' && parado) { this.olhar = -this.olhar; return true; }
    // A/D (rodada 3, 2026-12-12: "dar para mudar a direção do sapo apertando A ou D"): vira parado e, agachado para saltar, refaz o destino
    if (tipo === 'direita' || tipo === 'esquerda') {
      const o = tipo === 'direita' ? 1 : -1;
      if (o === this.olhar) return false;
      if (this.fase === 'livre' || this.fase === 'pousou') { this.olhar = o; return true; }
      if (this.fase === 'preparo') {
        const [lo, hi] = this.dono.limitesX();
        this.olhar = o; this.xb = Phaser.Math.Clamp(this.x + o * (this.c.salto ?? 140), lo, hi); return true;
      }
    }
    return false;
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const d = this.dono;
    if (d.removido || !d.vivo || d.estado !== 'montado') { this.destruir(); return; }   // dono morto, removido ou tirado do estado
    const q = dt * QPS;
    this.t += q;
    d.invencivel = Math.max(d.invencivel, 30);
    let sx = 1, sy = 1;
    const tf = this.t - this.tFase;

    if (this.fase === 'fumaca') {
      if (tf >= T.fumaca) { this.criarSapo(); this.ir('surgir'); }
    } else if (this.fase === 'surgir') {
      const u = Math.min(1, tf / T.surgir);
      sy = 0.55 + 0.45 * u + 0.1 * Math.sin(u * Math.PI); sx = 1.25 - 0.25 * u;      // "pop" saindo da fumaça
      if (tf >= T.surgir) { this.tLivre = this.t; if (this.controlavel) this.ir('livre'); else this.iniciarSalto(); }
    } else if (this.fase === 'livre') {
      sy = 1 + 0.012 * Math.sin(this.t * 0.12);                                       // respira esperando o comando
      if (this.t - this.tLivre >= this.tempoMax) { this.terminar(); return; }
    } else if (this.fase === 'preparo') {
      const u = Math.min(1, tf / T.preparo);
      sy = 1 - 0.1 * u; sx = 1 + 0.08 * u;                                           // agacha para saltar
      if (tf >= T.preparo) { this.ir('pulo'); if (this.usaArte) this.corpo.play('sapo:pulo'); }
    } else if (this.fase === 'pulo') {
      const u = Math.min(1, tf / T.pulo);
      this.x = this.xa + (this.xb - this.xa) * u;
      this.z = 4 * this.alturaSalto * u * (1 - u);
      sy = 1 + 0.12 * Math.sin(u * Math.PI); sx = 1 - 0.05 * Math.sin(u * Math.PI);
      if (u >= 1) { this.z = 0; this.ir('pousou'); this.esmagar(alvos); if (this.usaArte) this.tocarPouso(); }
    } else if (this.fase === 'pousou') {
      const u = Math.min(1, tf / 8);
      sy = 0.88 + 0.12 * u; sx = 1.1 - 0.1 * u;                                      // amortece o impacto
      if (tf >= (this.controlavel ? this.intervalo : this.espera)) {
        if (!this.controlavel || this.saltos >= this.saltosMax || this.t - this.tLivre >= this.tempoMax) { this.terminar(); return; }
        this.ir('livre');
      }
    }

    // o dono acompanha o sapo (câmera, alvo dos inimigos); fica invisível pelo estado 'montado'
    d.x = this.x; d.y = this.y; d.z = 0;
    if (this.corpo) {
      this.corpo.setPosition(Math.round(this.x), Math.round(this.y - this.z)).setScale(this.olhar * sx * (this.kArte || 1), sy * (this.kArte || 1)).setDepth(PROF.LUTADORES + this.y);
      this.atualizarMontado();
      const h = this.cabeca();
      this.montado.setPosition(Math.round(this.x + h.x), Math.round(this.y - this.z - h.y * sy))
        .setDepth(PROF.LUTADORES + this.y + 0.5);
      if (this.montado.setFlipX) this.montado.setFlipX(this.olhar < 0 ? !d.def.desenho?.olhaEsquerda : !!d.def.desenho?.olhaEsquerda);
    }
  }

  // Esmaga em área: dano, derruba, quebra defesa. Acerta cada alvo uma vez.
  esmagar(alvos = []) {
    if (this.esmagou) return;
    this.esmagou = true;
    const s = this.scene, d = this.dono, c = this.c;
    const raio = c.raio ?? 70, prof = c.profundidade ?? 36;
    const g = { evento: novoEvento(), nome: this.golpe.nome || 'Kuchiyose: Sapo', dano: c.dano ?? 120, derruba: true, quebraDefesa: true, empurrao: 18, pausa: 8, lanca: 320, ...(c.golpe || {}) };
    const atq = { x: this.x, y: this.y, z: 0, olhar: this.olhar, def: d.def, equipe: d.equipe, indice: d.indice, id: d.id };
    for (const a of alvos) {
      if (a === d || !a.vivo || typeof a.receberGolpe !== 'function' || a.equipe === d.equipe) continue;
      const dx = (a.x - this.x) / raio, dy = (a.y - this.y) / prof;
      if (dx * dx + dy * dy > 1 || (a.z ?? 0) > 70) continue;
      const r = a.receberGolpe(atq, g);
      if (r && r !== 'kawarimi') d.contarAcerto?.(g, a);
    }
    tremer(s, 320, 0.02);
    tocarFx(s, 'fx:rachadura', this.x, this.y + 3, { ancora: 'base', depth: PROF.LUTADORES + this.y - 1 });   // chão rachando (opcional)
    if (!tocarFx(s, 'fx:onda_choque', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1, escala: raio / 70 })) {
      const o = s.add.ellipse(this.x, this.y, 30, 12, 0xffffff, 0).setStrokeStyle(3, 0xe8d9b0, 1).setDepth(PROF.LUTADORES + this.y + 1);
      s.tweens.add({ targets: o, scaleX: raio * 2 / 30, scaleY: prof * 2 / 12, alpha: 0, duration: 340, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
    }
    for (let i = 0; i < 6; i++) {                                                  // poeira do impacto
      const lado = i % 2 ? 1 : -1, px = this.x + lado * (10 + i * 8);
      const p = s.add.circle(px, this.y - 2, 5 + (i % 3) * 2, 0xcbb98a, 0.85).setDepth(PROF.EFEITOS);
      s.tweens.add({ targets: p, x: px + lado * 22, y: this.y - 14 - i * 3, scale: 1.8, alpha: 0, duration: 380, onComplete: () => p.destroy() });
    }
  }

  // Fim normal: some em fumaça e o dono reaparece no chão naquela posição, em 'pouso'.
  terminar() {
    const d = this.dono;
    if (!tocarFx(this.scene, 'fx:fumaca_grande', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 2 })) {
      d.fumaca(this.x, this.y - this.altura * 0.35);
      d.fumaca(this.x, this.y - this.altura * 0.75);
    }
    this.devolverDono();
    this.destruir();
  }

  devolverDono() {
    const d = this.dono;
    if (d.removido || d.estado !== 'montado') return;
    d.x = this.x; d.y = this.y; d.z = 0; d.vz = 0;
    d.invencivel = Math.max(d.invencivel, 20);
    d.pousoDur = 8;
    d.mudar('pouso');
    d.desenhar();
  }

  // fase:fim com a invocação em andamento: devolve o dono ao chão agora (a cena para de atualizar os lutadores).
  aoFimFase() {
    if (!this.vivo) return;
    this.devolverDono();
    this.destruir();
  }

  destruir() {
    this.vivo = false;
    this.corpo?.destroy(); this.corpo = null;
    this.montado?.destroy(); this.montado = null;
    const d = this.dono;
    if (!d.removido && d.estado === 'montado') this.devolverDono();   // nunca deixa o dono invisível
  }
}

// ---------- Invocação autônoma (secretos `tipo: "invocacao"`, docs/SPEC_comandos_formas.md D3.9/D6.6; ex.: Gamabunta do Naruto) ----------
// Entidade que age sozinha por uma linha do tempo em segundos (`invocacao.linhaTempo: [{ de, fx?, visual?, golpe? }]`). O dono fica LIVRE
// (nada de estado 'montado'). O corpo é só desenho no plano de fundo, preso à câmera, sem colisão; cada `golpe` é uma área relativa à
// câmera: `area.largura` centrada no meio da tela e, em profundidade, a faixa do chão inteira com `area.profundidade` de folga.
// `visual`: "corte" | "jato" | "salto" (começa `telegrafo` quadros antes do golpe para o jogador ler o ataque).
// Interface das entidades do dono (D6.1): { vivo, entidade, atualizar(dt, alvos), destruir(), aoFimFase() }.
// ARTE: folha própria do Gamabunta (data/characters/gamabunta.json, Frente 1): gamabunta:parado, gamabunta:chegada (rugido de boca
// aberta: entrada e jato) e gamabunta:corte (faca: impacto ~450 ms após o início). Sem ela, o sapo do jutsu ampliado; sem nenhum, desenho em código.
// Sem arte de salto/pouso própria: no "salto" o corpo parado sobe e cai. Faltam fx próprios do corte largo, do jato e do impacto.
const TEL = 18;   // quadros de aviso antes de cada golpe (padrão)
const TOPO_HUD = 56;   // px do topo da tela ocupados pelo HUD (selo da onda e painéis): a cabeça do Gamabunta fica abaixo disso
// Arte do Gamabunta: quadros 256, corpo sentado 169 px; `tel`: quadros entre o início da anim e o momento do golpe (corte: a faca desce;
// jato: a boca abre, quadro 3 da chegada); `boca`: posição da boca (fração da altura, à frente e acima dos pés).
const ARTE_GB = { altura: 169, origemY: 0.9727, tel: { corte: 31, jato: 15 }, boca: [0.45, 0.76] };

export class InvocacaoAutonoma {
  constructor(dono, modo) {
    const c = modo.invocacao || {};
    this.dono = dono; this.scene = dono.scene; this.c = c; this.nome = modo.nome;
    // `invocacao.atraso` (s; Gamayu Endan, rodada 2): o relógio começa negativo — o dono faz a anim de invocação (evento com `de` negativo
    // e `donoGolpe`) e o sapo só aparece quando o relógio passa de 0 (fumaça no pico do selo)
    this.entidade = true; this.vivo = true; this.t = -(c.atraso ?? 0) * QPS;
    this.duracao = Math.round((modo.duracao ?? 10) * QPS);
    this.linha = (c.linhaTempo || []).map((e) => ({ ...e, feito: false, tel: false }));
    // altura do corpo na tela (px; Gamabunta = 2× o Gamakichi do jutsu) e pés: no fundo da faixa do chão (yMin + 10); se a cabeça entraria
    // no HUD do topo, os pés descem dentro da faixa até o topo ficar em TOPO_HUD; se nem assim couber, a altura diminui.
    const ch = this.chao(), sy = this.scene.cameras?.main?.scrollY ?? 0;
    // `invocacao.alturaPose` (2026-12-11): a pose mais alta / altura do corpo parado (Gamabunta com a faca erguida: 1,42); é ela que tem de caber abaixo do HUD
    // `invocacao.folgaHud` (px, rodada 3: "o Gamabunta maior"): quanto a pose mais alta pode entrar no HUD do topo (só a faca erguida, de passagem)
    const fp = c.alturaPose ?? 1, topo = TOPO_HUD - (c.folgaHud ?? 0);
    this.altura = Math.min(c.altura ?? 242, (ch.yMax - 10 - sy - topo) / fp);
    this.pesY = Math.min(ch.yMax - 10, Math.max(ch.yMin + 10, sy + topo + this.altura * fp));
    this.pose = 'parado'; this.salto = null; this.corpo = null; this.chegou = false;
    if (c.figuras) { this.edo = new FigurasEdo(this); return; }
    if (c.serpente) { this.manda = new SerpenteManda(this); return; }   // Kuchiyose: Manda (Orochimaru): serpente presa ao mundo atrás do dono, linha do tempo própria   // Edo Tensei (Orochimaru, Lote 19): caixões e silhuetas no lugar do corpo do sapo
    this.gb = this.scene.anims.exists('gamabunta:parado');
    this.pref = this.gb ? 'gamabunta' : 'sapo';
    this.usaArte = this.gb || this.scene.anims.exists('sapo:parado');
    if (this.usaArte) {
      if (this.gb) { try { aplicarSegurar(this.scene, Dados.personagem(this.scene, 'gamabunta')); } catch (e) { /* sem JSON: tempos padrão */ } }
      this.k = this.altura / (this.gb ? ARTE_GB.altura : ARTE.altura);
      const a0 = `${this.pref}:parado`;
      this.corpo = this.scene.add.sprite(0, 0, this.scene.anims.get(a0).frames[0].textureKey).setOrigin(0.5, this.gb ? ARTE_GB.origemY : ARTE.origemY).setVisible(false);
      this.corpo.play(a0);
    } else {
      this.k = 1;
      this.corpo = InvocacaoSapo.prototype.desenharProvisorio.call({ altura: this.altura, scene: this.scene }).setVisible(false);   // ARTE: sapo provisório em código
    }
    this.corpo.setDepth(PROF.CHAO + 50);    // atrás de todo mundo, na frente do chão pintado
    this.desenhar();
  }

  cx() { const c = this.scene.cameras?.main; return c ? c.scrollX + c.width / 2 : this.dono.x; }
  chao() { return this.scene.chao || { yMin: 220, yMax: 330 }; }
  pes() { return this.pesY ?? this.chao().yMin + 10; }
  tel(e) { return e.telegrafo ?? (this.gb ? ARTE_GB.tel[e.visual] : null) ?? TEL; }   // quadros de aviso do evento

  tocar(anim, depois) {
    if (!this.usaArte || !this.scene.anims.exists(anim)) return;
    this.corpo.play(anim);
    if (depois) this.corpo.chain(depois);
  }

  fx(chave, escala = 2.4) {
    if (this.edo || this.manda) return;   // Edo Tensei / Manda (fumaça própria): sem a fumaça do sapo no centro da tela
    const s = this.scene, x = this.cx(), y = this.pes() + 2;
    if (!tocarFx(s, chave, x, y, { ancora: 'base', depth: PROF.CHAO + 60, escala })) {   // sem a folha: nuvens da fumaça comum
      for (let i = 0; i < 4; i++) this.dono.fumaca(x + (i - 1.5) * 36, y - 20 - i * 28);
    }
  }

  // Aviso do golpe: o corpo se prepara e o efeito visual do golpe começa (o dano só vem em `de`).
  telegrafar(e, alvos) {
    if (e.mira === 'inimigo') {   // `mira: "inimigo"`: a área nasce no inimigo vivo mais próximo do dono (fixada no aviso); sem inimigo, à frente do dono
      const m = e.alvoMira = miraEdo(this.dono, alvos), a = e.golpe?.area || {};
      this.edo?.avisar(e, m.x, m.y, a.largura ?? 120, a.profundidade ?? 40, this.tel(e));
      this.edo?.agir(e.quem, m);
    }
    if (e.visual === 'salto') { this.salto = { t0: this.t, dur: Math.max(1, e.de * QPS - this.t), alt: 340 }; this.tocar(`${this.pref}:preparo`, `${this.pref}:pulo`); }   // Gamabunta sem arte de salto: sobe parado
    else if (this.gb) this.tocar(e.visual === 'jato' || e.visual === 'torrente' ? 'gamabunta:chegada' : 'gamabunta:corte', 'gamabunta:parado');   // faca / boca aberta
    else this.tocar('sapo:preparo', 'sapo:parado');
  }

  // Efeito visual do golpe no tique em que ele acerta (código provisório).
  mostrar(e) {
    const s = this.scene, cx = this.cx(), ch = this.chao(), larg = e.golpe?.area?.largura ?? 320;
    const depth = PROF.EFEITOS - 10;
    if (this.edo && (e.visual === 'raizes' || e.visual === 'agua')) {   // visuais do Edo Tensei (código): raízes de madeira / onda d'água na área
      const m = e.alvoMira || { x: this.cx(), y: this.pes() }, a = e.golpe?.area || {};
      this.edo.atacar(e, m.x, m.y, a.largura ?? 120, a.profundidade ?? 40);
    } else if (e.visual === 'corte') {
      tocarFx(s, 'fx:corte', cx, this.pes() - 60, { depth, escala: larg / 120 });
      const r = s.add.rectangle(cx, (ch.yMin + ch.yMax) / 2, larg, 4, 0xffffff, 0.95).setRotation(-0.18).setDepth(depth);
      s.tweens.add({ targets: r, scaleY: 8, alpha: 0, duration: 200, onComplete: () => r.destroy() });
    } else if (e.visual === 'jato') {
      for (let i = 0; i < 18; i++) {
        const lado = i % 2 ? 1 : -1, y = ch.yMin + (ch.yMax - ch.yMin) * ((i * 37 % 100) / 100);
        const [bx, by] = this.gb ? ARTE_GB.boca : [0.13, 0.5];   // sai da boca
        const p = s.add.ellipse(cx + bx * this.altura, this.pes() - this.altura * by, 14, 8, i % 3 ? 0x6ec6ff : 0xdff6ff, 0.9).setDepth(depth);
        s.tweens.add({ targets: p, x: cx + lado * (40 + ((i * 53) % 100) / 100 * (larg / 2 - 40)), y, scaleX: 3, alpha: 0, delay: i * 12, duration: 420, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
      }
    } else if (e.visual === 'torrente' && e.torrente) {
      // `torrente: { chave, escala, segundos, segura: [de, ate] }` (Gamayu Endan, 2026-12-14): folha com base no chão e a borda esquerda na boca,
      // segura os quadros `segura` por `segundos` e some
      const t = e.torrente, [bx, by] = this.gb ? ARTE_GB.boca : [0.13, 0.5], t1 = this.t + (t.segundos ?? 5) * QPS;
      // `torrente.boca: { chave, escala, angulo, segura }`: jato que sai da boca e desce até a torrente do chão (liga a boca ao fogo)
      if (t.boca) fxSegurado(s, t.boca.chave, cx + bx * this.altura, this.pes() - by * this.altura, { origemX: 0.02, escala: t.boca.escala ?? 2, angulo: t.boca.angulo ?? 0, depth: depth + 1, segura: t.boca.segura ?? [2, 4], soltar: () => !this.vivo || this.t >= t1 });
      if (this.gb && this.corpo?.anims) { this.corpo.anims.pause(); this.bocaAte = t1; }   // a boca fica aberta (quadro do jato da chegada) enquanto o fogo sai
      fxSegurado(s, t.chave, cx + bx * this.altura, this.pes() + 2, { ancora: 'base', origemX: 0, escala: t.escala ?? 2, depth, segura: t.segura ?? [4, 5], soltar: () => !this.vivo || this.t >= t1 });
    } else if (e.visual === 'salto') {
      tocarFx(s, 'fx:rachadura', cx, this.pes() + 3, { ancora: 'base', depth, escala: 2.5 });
      if (!tocarFx(s, 'fx:onda_choque', cx, this.pes() + 2, { ancora: 'base', depth, escala: larg / 140 })) {
        const o = s.add.ellipse(cx, this.pes(), 40, 14, 0xffffff, 0).setStrokeStyle(4, 0xe8d9b0, 1).setDepth(depth);
        s.tweens.add({ targets: o, scaleX: larg / 40, scaleY: (ch.yMax - ch.yMin) / 8, alpha: 0, duration: 420, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
      }
    }
  }

  // Dano em área relativa à câmera: acerta cada alvo uma vez, só quem não é do time do dono.
  golpear(e, alvos = []) {
    const d = this.dono, a = e.golpe.area || {}, ch = this.chao(), mira = e.mira === 'inimigo' ? (e.alvoMira || miraEdo(d, alvos)) : null, cx = mira ? mira.x : this.cx() + (a.dx ?? 0), folga = a.profundidade ?? 40;   // `area.dx`: área deslocada do centro da tela (torrente só à frente do sapo)
    const g = { pausa: 6, ...e.golpe }; delete g.area;
    g.evento = novoEvento();                                      // D6.3: cada golpe da linha do tempo é um evento novo
    const atq = { x: cx, y: mira ? mira.y : this.pes(), z: 0, olhar: 1, def: d.def, equipe: d.equipe, indice: d.indice, id: d.id };
    for (const al of alvos) {
      if (al === d || !al.vivo || typeof al.receberGolpe !== 'function' || al.equipe === d.equipe) continue;
      if (Math.abs(al.x - cx) > (a.largura ?? 320) / 2 || (mira ? Math.abs(al.y - mira.y) > folga : (al.y < ch.yMin - folga || al.y > ch.yMax + folga))) continue;   // `mira`: área centrada no inimigo (largura x ±profundidade)
      const r = al.receberGolpe(atq, g);
      if (r && r !== 'kawarimi') d.contarAcerto?.(g, al);
    }
    tremer(this.scene, g.derruba ? 260 : 140, g.derruba ? 0.014 : 0.006);
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    if (this.dono.removido || !this.dono.vivo || (this.edo && this.dono.vida <= 0)) { this.destruir(); return; }   // Edo Tensei: golpe letal (KO só ao tocar o chão) já corta os ataques
    this.t += dt * QPS;
    if (this.t >= this.duracao) { this.fx('fx:fumaca_grande', 2.4); this.destruir(); return; }
    if (this.manda) { this.manda.atualizar(dt, alvos); return; }
    for (const e of this.linha) {
      if (!e.tel && e.golpe && !e.semAviso && this.t >= e.de * QPS - this.tel(e)) { e.tel = true; this.telegrafar(e, alvos); }   // `semAviso`: tique seguido de um golpe longo (torrente), sem novo preparo do corpo
      if (e.feito || this.t < e.de * QPS) continue;
      e.feito = true;
      if (e.fx) this.fx(e.fx);
      if (e.donoGolpe && this.dono.vivo && this.dono.noChao && !this.dono.ocupado) { this.dono.olhar = 1; this.dono.usarGolpe(e.donoGolpe); }   // `donoGolpe` (Gamayu Endan do Jiraiya): o dono, se livre, faz esse golpe da ficha (cospe o fogo)
      if (e.golpe) {
        this.salto = null; this.mostrar(e); this.golpear(e, alvos);
        if (e.corteTela) corteDeTela(this.scene, e.corteTela.chave ?? null, e.corteTela);   // pico de tela do evento (clarão no salto final)
        if (e.visual === 'salto') this.tocar(`${this.pref}:pouso`, `${this.pref}:parado`);
      }
    }
    if (this.bocaAte != null && this.t >= this.bocaAte) { this.bocaAte = null; this.corpo?.anims?.resume(); }   // torrente acabou: a chegada termina e volta ao parado
    this.edo?.atualizar(dt, alvos);
    this.desenhar();
  }

  // Corpo preso à câmera, no fundo; aparece depois da fumaça (quadro 8) com um "pop"; no salto sobe para fora da tela e cai no tique do golpe.
  desenhar() {
    if (!this.corpo) return;
    const u = Math.min(1, Math.max(0, (this.t - 8) / 14));
    this.corpo.setVisible(this.t >= 8);
    if (this.gb && !this.chegou && this.t >= 8) { this.chegou = true; this.tocar('gamabunta:chegada', 'gamabunta:parado'); }   // entra rugindo
    let z = 0;
    if (this.salto) { const w = Math.min(1, (this.t - this.salto.t0) / this.salto.dur); z = Math.sin(Math.PI * Math.pow(w, 0.6)) * this.salto.alt; }
    const sy = 0.55 + 0.45 * u + 0.1 * Math.sin(u * Math.PI), sx = 1.25 - 0.25 * u;
    this.corpo.setPosition(Math.round(this.cx()), Math.round(this.pes() - z)).setScale(sx * this.k, sy * this.k);
  }

  aoFimFase() { this.destruir(); }

  destruir() {
    this.vivo = false;
    this.edo?.destruir(); this.edo = null;
    this.manda?.destruir(); this.manda = null;
    this.corpo?.destroy(); this.corpo = null;
  }
}
