// FRENTE CENÁRIOS — cena de uma fase: fundo em camadas (parallax), faixa de chão andável,
// câmera que trava em cada onda, ondas de inimigos e fim da fase.
// Tudo vem de data/stages/<id>.json (ver docs/CONTRATOS.md). Visual provisório sem imagens.
// Extras da frente: clima (Clima.js), objetos quebráveis e itens (ObjetosCenario.js).
// Fase em PARTES (opcional, "partes": [...] no JSON): cada parte é um mapa próprio (cenário, chão, ondas, objetos);
// ao vencer a última onda da parte o jogador anda até a borda direita, a tela corta e a próxima parte começa
// com a mesma vida, chakra e estatísticas (a cena reinicia com data.parte / data.herdado).
import { LARGURA, ALTURA, PROF, FONTE } from '../core/constantes.js';
import { bus, EV } from '../core/EventBus.js';
import { Dados } from '../core/Dados.js';
import { Lutador } from '../combat/Lutador.js';
import { ControleJogador } from '../combat/ControleJogador.js';
import { IAInimigo } from '../combat/IAInimigo.js';
import { Parceiro, grupoDoJogador, prepararGruposDaOnda, anunciarChefeGrupo } from '../combat/Dupla.js';
import { Clima } from './Clima.js';
import { ObjetosCenario } from './ObjetosCenario.js';
import { Perigos } from './Perigos.js';
import { Figurantes } from './Figurantes.js';
import { EfeitosCenario } from './EfeitosCenario.js';
import { Ambiente } from './Ambiente.js';
import { Eventos } from './Eventos.js';
import { sombraContato } from './Sombra.js';
import { Decalques } from './Decalques.js';
import { Correntes } from './Corrente.js';
import { tremer, temFx, tocarFx } from '../combat/efeitos.js';
import { ItemChao } from '../combat/Itens.js';
import { Save } from '../meta/Save.js';

// Co-op local (docs/CONTRATOS.md): vida dos inimigos por número de jogadores e vida de quem volta depois de cair.
const VIDA_POR_JOGADORES = [1, 1.3, 1.6, 1.9];
const VIDA_AO_REVIVER = 0.3;

// Câmera: onde o jogador fica na tela (fração da largura) e suavidade (fração por quadro de 60 Hz).
const CAM_POSICAO = 0.42;
const CAM_SUAVE = 0.1;
const CAM_SUAVE_TRAVA = 0.07;

export class StageScene extends Phaser.Scene {
  constructor() { super('Stage'); }

  init(data) {
    this.faseId = data.faseId;
    this.idsPersonagens = data.personagens?.length ? data.personagens : ['naruto'];
    // atalho de teste: ?parte=N na URL abre a missão direto na parte N (só quando nenhuma parte foi pedida)
    const parteUrl = Number(new URLSearchParams(location.search).get('parte'));
    this.parteIdx = data.parte ?? (parteUrl > 0 ? parteUrl - 1 : 0);
    this.herdado = data.herdado || null;
  }

  preload() {
    ObjetosCenario.preload(this);
    // protótipos de cenário ("proto_*") não entram no index.json (não aparecem no menu): carregam aqui, ao abrir por ?fase=
    if (this.faseId.startsWith('proto_') && !Dados.fase(this, this.faseId)) {
      const id = this.faseId;
      this.load.once(`filecomplete-json-fase:${id}`, (k, t, d) => {
        (d.camadas || []).forEach((c, i) => this.load.image(`${id}:camada${i}`, c.imagem));
        (d.partes || []).forEach((p, n) => (p.camadas || []).forEach((c, i) => this.load.image(`${id}:p${n}:camada${i}`, c.imagem)));
        Perigos.preload(this, (d.partes || []).flatMap((p) => p.perigos || []));
      });
      this.load.json(`fase:${id}`, `data/stages/${id}.json`);
    }
    const F0 = Dados.fase(this, this.faseId);
    Figurantes.preload(this, [...(F0?.figurantes || []), ...(F0?.partes || []).flatMap((p) => p.figurantes || [])]);
    Perigos.preload(this, [...(F0?.perigos || []), ...(F0?.partes || []).flatMap((p) => p.perigos || [])]);
    Ambiente.preload(this, [F0?.ambiente, ...(F0?.partes || []).map((p) => p.ambiente)]);
    Eventos.preload(this, [F0?.eventos, ...(F0?.partes || []).map((p) => p.eventos)]);
    Decalques.preload(this, [F0?.decalques, ...(F0?.partes || []).map((p) => p.decalques)]);
    // As imagens das partes não passam pelo BootScene (núcleo): na 1ª parte carregam-se as de TODAS as partes,
    // para a troca de parte ser instantânea (sem tela de carregamento no meio da missão).
    const F = Dados.fase(this, this.faseId);
    (F?.partes || []).forEach((p, n) => (p.camadas || []).forEach((c, i) => {
      const k = `${this.faseId}:p${n}:camada${i}`;
      if (c.imagem && !this.textures.exists(k)) this.load.image(k, c.imagem);
    }));
  }

  chaveCamada(i) {
    return this.faseCompleta?.partes ? `${this.faseId}:p${this.parteIdx}:camada${i}` : `${this.faseId}:camada${i}`;
  }

  // Junta os dados da fase com os da parte atual (a parte sobrescreve; chão é mesclado).
  montarParte() {
    const F = this.faseCompleta;
    if (!F.partes?.length) { this.totalPartes = 1; this.ondaBase = 0; this.totalOndas = (F.ondas || []).length; return F; }
    const p = F.partes[this.parteIdx];
    this.totalPartes = F.partes.length;
    this.ondaBase = F.partes.slice(0, this.parteIdx).reduce((s, q) => s + (q.ondas || []).length, 0);
    this.totalOndas = F.partes.reduce((s, q) => s + (q.ondas || []).length, 0);
    return {
      ...F, ...p, partes: undefined, nome: F.nome, nomeParte: p.nome,   // "nome" continua sendo o da missão
      chao: { ...(F.chao || {}), ...(p.chao || {}) },
      ceu: p.ceu ?? F.ceu, clima: p.clima ?? F.clima, ondas: p.ondas || [], objetos: p.objetos || [],
      perigos: p.perigos || [], figurantes: p.figurantes || [], itensChao: p.itensChao || [], efeitos: p.efeitos || [], ambiente: p.ambiente || null, eventos: p.eventos || [],
    };
  }

  create() {
    this.faseCompleta = Dados.fase(this, this.faseId);
    if (!this.faseCompleta) throw new Error(`Fase inexistente: ${this.faseId}`);
    // a cena é reaproveitada entre partes: zera o estado que não é recriado abaixo
    this.camX = undefined; this.parteVencida = false; this.trocandoParte = false;
    this.fase = this.montarParte();
    const f = this.fase;
    this.chao = f.chao;
    this.cameras.main.setBounds(0, 0, f.largura, ALTURA);

    this.montarFundo();
    this.clima = new Clima(this, f);
    this.objetos = new ObjetosCenario(this, f);
    this.perigos = new Perigos(this, f);
    this.figurantes = new Figurantes(this, f);
    this.efeitos = new EfeitosCenario(this, f);
    this.ambiente = new Ambiente(this, f);
    this.eventos = new Eventos(this, f);
    this.decalques = new Decalques(this, f);
    // itens soltos no chão para pegar (contrato da Frente 1: src/combat/Itens.js) — "itensChao": [{ tipo, id, x, y, dano?, usos?, forma? }]
    this.itens = [];
    for (const d of f.itensChao || []) ItemChao.criar(this, d);

    this.jogadores = [];
    this.controles = [];
    this.correntes = null;
    this.inimigos = [];
    this.ias = [];
    this.parceiros = [];   // D6.9: segundo corpo da dupla do jogador (def.dupla); fora de `jogadores` (câmera, HUD e derrota olham só o líder)
    this.idsPersonagens.forEach((id, i) => {
      const defJ = Dados.personagem(this, id);
      const grupoVida = defJ.dupla ? grupoDoJogador(defJ, i) : undefined;
      const L = new Lutador(this, defJ, {
        x: 70 + i * 26, y: (this.chao.yMin + this.chao.yMax) / 2 + i * 12, equipe: 'jogador', indice: i, grupoVida,
      });
      if (defJ.dupla) {
        const off = defJ.dupla.offset || [28, 10];
        const P = new Lutador(this, Dados.personagem(this, defJ.dupla.id), { x: L.x - off[0], y: L.y + off[1], equipe: 'jogador', indice: i, grupoVida });
        this.parceiros.push(new Parceiro(this, L, P, defJ.dupla));
      }
      const h = this.herdado?.jogadores?.[i];
      if (h) { L.vida = h.vida > 0 ? h.vida : Math.round(L.vidaMax * VIDA_AO_REVIVER); L.chakra = h.chakra; L.modos.importar(h.combate); }   // D7.4: só usados, recargas e permanentes atravessam a parte
      this.jogadores.push(L);
      this.controles.push(new ControleJogador(this, L, i === 0 ? 'p1' : 'p2'));
    });
    this.fatorVida = VIDA_POR_JOGADORES[Math.min(this.jogadores.length, VIDA_POR_JOGADORES.length) - 1] ?? 1;   // co-op: inimigos (chefe inclusive)

    this.ondaAtual = -1;
    this.ondaAtiva = false;
    this.travaCamera = null;
    this.arenaObjs = [];
    this.encerrada = false;
    this.anunciado = false;
    this.estatisticas = this.herdado?.estatisticas || {
      tempo: 0, danoRecebido: 0, maiorCombo: 0, inimigos: 0, jutsusUsados: 0,
      vidaMax: this.jogadores.reduce((s, j) => s + j.vidaMax, 0), vitoria: false,
      ryoColetado: 0, itensColetados: 0, objetosQuebrados: 0, segredos: 0, quedas: 0,
    };

    const aoKO = (e) => this.aoKO(e);
    const aoCombo = (e) => { this.estatisticas.maiorCombo = Math.max(this.estatisticas.maiorCombo, e.golpes); };
    const aoFugir = (e) => this.aoChefeFugir(e);
    bus.on(EV.KO, aoKO);
    bus.on(EV.COMBO, aoCombo);
    bus.on(EV.CHEFE_FUGIU, aoFugir);
    this.events.once('shutdown', () => {
      bus.off(EV.KO, aoKO); bus.off(EV.COMBO, aoCombo); bus.off(EV.CHEFE_FUGIU, aoFugir);
      [...this.jogadores, ...this.parceiros.map((p) => p.L), ...this.inimigos].forEach((l) => l.limparCombate?.('troca'));   // D7.2: nada de forma/status/entidade vaza para a próxima cena
    });

    this.input.keyboard.on('keydown-ESC', () => {
      if (this.encerrada) return;
      this.scene.pause();
      this.scene.launch('Pause');
    });

    this.scene.launch('Hud', { faseId: this.faseId });
    this.tocarMusica();
    this.cameras.main.fadeIn(300);
  }

  // ---------- visual ----------
  montarFundo() {
    const f = this.fase;
    this._vezes = {};   // contagem de repetições por peça (variação automática), zerada a cada parte
    this.camadas = [];
    const [c1, c2] = (f.ceu || ['#1b2a4a', '#3b5b7a']).map((c) => Phaser.Display.Color.HexStringToColor(c).color);
    this.add.graphics().setScrollFactor(0).setDepth(PROF.FUNDO)
      .fillGradientStyle(c1, c1, c2, c2, 1).fillRect(0, 0, LARGURA, ALTURA);

    const imagens = (f.camadas || []).filter((c, i) => this.textures.exists(this.chaveCamada(i)));
    if (imagens.length) {
      (f.camadas || []).forEach((c, i) => {
        const chave = this.chaveCamada(i);
        if (!this.textures.exists(chave)) return;
        const tex = this.textures.get(chave);
        const img = tex.getSourceImage();
        // "animacao": { "quadros": n, "fps": 6 } → a imagem é uma tira horizontal de n quadros iguais (água, chamas, figurante)
        const nq = c.animacao?.quadros || 1;
        const lq = Math.floor(img.width / nq);
        if (nq > 1 && !tex.has('q0')) for (let q = 0; q < nq; q++) tex.add(`q${q}`, 0, q * lq, 0, lq, img.height);
        const quadro = nq > 1 ? 'q0' : undefined;
        let objs;
        if (c.repetir === false) {
          // Módulo posicionado no plano da camada (a parallax vem do scrollFactor). Com "loop" + "xFim" repete
          // o módulo a cada "loop" px de x até xFim, como o "loop" do LF2 (começo / meio repetido / fim da fase).
          const xs = [];
          const passo = c.loop || 0;
          for (let x = c.x ?? 0; xs.length === 0 || (passo > 0 && x < (c.xFim ?? x) && xs.length < 200); x += passo) xs.push(x);
          // juízes, rodada 2: planta de primeiro plano (frente, pousada no chão) não pode tapar o lutador — o topo dela fica no máximo
          // 28 px acima do fim da faixa andável. "livre": true deixa a posição do JSON.
          const yFrente = c.frente && !c.livre && (c.y ?? 0) >= 150 ? Math.max(c.y, this.chao.yMax - 28) : (c.y ?? 0);
          objs = xs.map((x) => this.add.image(x, yFrente, chave, quadro).setOrigin(0, 0).setScrollFactor(c.rolagem ?? 1, 0)
            .setFlipX(!!c.espelhar));                    // "espelhar": varia um módulo repetido sem arte nova
          // Variação automática (juízes, rodada 1: "o mesmo objeto a cada tela vira carimbo"): na mesma parte, a 2ª, 3ª... vez que a
          // mesma peça solta aparece sai espelhada, um pouco menor e com o tom levemente mudado, com o pé no mesmo lugar.
          // "escala" / "tom" no JSON mandam; "fixo": true desliga a variação.
          if (!c.loop) {
            const vez = (this._vezes ||= {})[c.imagem] = ((this._vezes[c.imagem] ?? -1) + 1);
            const varia = !c.fixo && !c.frente && vez > 0;
            const esc = c.escala ?? (varia ? [1, 0.9, 0.95, 0.86][vez % 4] : 1);
            const espelha = c.espelhar ?? (varia ? vez % 2 === 1 : false);
            const tom = c.tom ? Phaser.Display.Color.HexStringToColor(c.tom).color : varia ? [0xffffff, 0xe8ece8, 0xf4efe6, 0xe2e6ea][vez % 4] : null;
            objs.forEach((o) => {
              o.setFlipX(!!espelha);
              if (esc !== 1) { o.setScale(esc); o.y += img.height * (1 - esc); o.x += lq * (1 - esc) / 2; }
              if (tom !== null && tom !== 0xffffff) o.setTint(tom);
            });
          }
        } else {
          objs = [this.add.tileSprite(0, c.y ?? 0, LARGURA, img.height, chave, quadro).setOrigin(0, 0).setScrollFactor(0)];
        }
        // Vento (juízes, rodada 1: "o capim fica parado"): planta de primeiro plano e touceiras soltas balançam devagar a partir do pé.
        // Automático para "frente" e para nomes de planta; "balanco": graus (0 desliga).
        const planta = /capim|junco|samambaia|folhagem|arbusto|frente_galho|sebe/.test(c.imagem || '');
        const amp = c.balanco ?? (c.repetir === false && !c.loop && (c.frente || planta) ? (c.frente ? 1.6 : 1.1) : 0);
        if (amp && c.repetir === false) objs.forEach((o, n) => {
          const galho = /galho/.test(c.imagem || '');                     // galho pendurado balança a partir do alto
          o.setOrigin(0.5, galho ? 0 : 1); o.x += o.displayWidth / 2; if (!galho) o.y += o.displayHeight;
          this.tweens.add({ targets: o, angle: { from: -amp, to: amp }, duration: 1700 + ((n * 373 + i * 211) % 900),
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: (n * 157 + i * 97) % 800 });
        });
        // profundidade: "ordemY" ordena junto com os lutadores (algo no chão que dá para passar na frente/atrás)
        const prof = c.ordemY !== undefined ? PROF.LUTADORES + c.ordemY : c.frente ? PROF.FRENTE + i : PROF.FUNDO + 1 + i;
        objs.forEach((o) => { o.setDepth(prof); if (c.alfa !== undefined) o.setAlpha(c.alfa); });
        // "sombra": { "x": dx, "l": largura } → sombra de contato no pé do item (dx/largura medidos da base do desenho)
        // Sem "sombra" no JSON, toda peça solta que pousa no chão (base entre y 190 e o fim do chão, rolagem 1, não é frente nem
        // decalque) ganha sombra automática com 80% da largura — pedido dos juízes (rodada 1). "semSombra": true desliga.
        const baseY = (c.y ?? 0) + img.height / (nq > 1 ? 1 : 1);
        const auto = !c.sombra && !c.semSombra && c.repetir === false && !c.loop && !c.frente && (c.rolagem ?? 1) === 1
          && lq < 320 && baseY >= 190 && baseY <= this.chao.yMax + 4 && !/poca|ponte_longe|torii|torre_vigia|barco|andaime_mar|fim_ponte|portao/.test(c.imagem || '');
        const sb = c.sombra || (auto ? { x: Math.round(lq * 0.1), l: Math.round(lq * 0.8) } : null);
        if (sb && c.repetir === false && !c.semSombra) objs.forEach((o) => {
          const e = o.scaleX, dx = (o.flipX ? lq - sb.x - sb.l : sb.x) * e;
          const esq = o.x - o.originX * o.displayWidth, topo = o.y - o.originY * o.displayHeight;   // vale com origem (0,0) ou no pé (vento)
          sombraContato(this, esq + dx + sb.l * e / 2, topo + o.displayHeight - 1, sb.l * e, { depth: prof - 0.5, rolagem: c.rolagem ?? 1, forca: this.fase.sombraForca ?? 1 });
        });
        // Regra de profundidade (docs: assets/stages/REGRAS.md): o que encosta no chão anda junto com ele (rolagem 1).
        const base = (c.y ?? 0) + img.height;
        // (planos distantes, rolagem < 0.3 ou "longe": true, podem ficar escondidos atrás do chão sem problema)
        const longe = c.longe || (c.rolagem ?? 1) < 0.3;
        if (!c.frente && !longe && (c.rolagem ?? 1) !== 1 && base >= this.chao.yMin - 24 && (c.y ?? 0) < this.chao.yMin) {
          console.warn(`[cenário] camada ${i} (${c.imagem}) encosta no chão (base y=${base}) mas tem rolagem ${c.rolagem}: vai "deslizar". Use rolagem 1.`);
        }
        // rolagem: quanto acompanha a câmera; velocidade: px/s de movimento próprio (nuvens, água)
        // Opções "reduzir movimento": nada corre mais rápido que o chão (frente 1,3 → 1) e sem movimento próprio.
        const menos = !!Save.opcoes?.reduzirMovimento;
        this.camadas.push({
          objs, ts: objs[0], repete: c.repetir !== false, rolagem: menos ? Math.min(1, c.rolagem ?? 1) : c.rolagem ?? 1, x: c.x ?? 0, vel: menos ? 0 : c.velocidade ?? 0,
          nq, fps: c.animacao?.fps ?? 6, q: 0, nome: (c.imagem || '').split('/').pop(), y: c.y ?? 0,
          // folhagem de primeiro plano fica translúcida quando um lutador passa atrás dela ("transparente": false desliga)
          frente: !!c.frente && c.repetir === false && c.transparente !== false && !c.loop,
        });
      });
      this.montarGrade();
      return;
    }

    // Provisório (sem arte): silhuetas em 2 planos + chão. Substituir pelas camadas da frente de cenários.
    const rng = new Phaser.Math.RandomDataGenerator([this.faseId]);
    const planos = [
      { rolagem: 0.3, cor: f.corLonge || '#1c2b38', alt: [70, 140], base: this.chao.yMin - 30 },
      { rolagem: 0.6, cor: f.corPerto || '#14202a', alt: [40, 110], base: this.chao.yMin },
    ];
    for (const p of planos) {
      const g = this.add.graphics().setScrollFactor(p.rolagem, 0).setDepth(PROF.FUNDO + 1);
      g.fillStyle(Phaser.Display.Color.HexStringToColor(p.cor).color, 1);
      const larg = f.largura * p.rolagem + LARGURA;
      for (let x = -20; x < larg; x += rng.between(18, 46)) {
        const h = rng.between(p.alt[0], p.alt[1]);
        g.fillTriangle(x, p.base, x + 16, p.base - h, x + 32, p.base);
      }
      g.fillRect(0, p.base - 2, larg, ALTURA);
    }
    const chao = this.add.graphics().setDepth(PROF.CHAO);
    chao.fillStyle(Phaser.Display.Color.HexStringToColor(f.corChao || '#3a4a2a').color, 1)
      .fillRect(0, this.chao.yMin - 18, f.largura, ALTURA);
    chao.lineStyle(1, 0x000000, 0.25);
    for (let x = 0; x < f.largura; x += 64) chao.lineBetween(x, this.chao.yMin - 18, x - 30, ALTURA);
  }

  // Grade de conferência (?grade=1 na URL): zona do HUD, limites do chão, silhuetas de 92 px, régua do mundo
  // e lista de camadas com a rolagem. Só para revisar cenário; não aparece no jogo normal.
  montarGrade() {
    if (new URLSearchParams(location.search).get('grade') !== '1') return;
    const g = this.add.graphics().setScrollFactor(0).setDepth(PROF.FRENTE + 500);
    g.lineStyle(1, 0xffff00, 0.9).strokeRect(0.5, 0.5, LARGURA - 1, 62);
    g.lineStyle(1, 0xff3030, 1).lineBetween(0, this.chao.yMin, LARGURA, this.chao.yMin).lineBetween(0, this.chao.yMax, LARGURA, this.chao.yMax);
    for (const [x, y] of [[120, this.chao.yMin], [320, (this.chao.yMin + this.chao.yMax) / 2], [520, this.chao.yMax]]) {
      g.fillStyle(0xff8c1a, 0.55).fillRect(x - 14, y - 92, 28, 92);
      g.lineStyle(1, 0x000000, 1).strokeRect(x - 14, y - 92, 28, 92);
    }
    const regua = this.add.graphics().setDepth(PROF.FRENTE + 500);
    for (let x = 0; x <= this.fase.largura; x += 50) regua.lineStyle(1, 0xffffff, x % 500 ? 0.4 : 1).lineBetween(x, ALTURA - (x % 500 ? 4 : 10), x, ALTURA);
    for (let x = 0; x <= this.fase.largura; x += 500) this.add.text(x + 2, ALTURA - 20, String(x), { ...FONTE, fontSize: '8px' }).setDepth(PROF.FRENTE + 500);
    const linhas = this.camadas.map((c, i) => `${i} ${c.nome} r${c.rolagem} y${c.y}${c.repete ? '' : ' (módulo)'}`);
    this.add.text(4, 66, linhas, { ...FONTE, fontSize: '8px', backgroundColor: '#000000aa' }).setScrollFactor(0).setDepth(PROF.FRENTE + 500);
  }

  // ---------- fluxo ----------
  // Folhagem/cipó de primeiro plano que cobre um lutador (retângulo da tela do corpo) vai a 40% de opacidade e volta, suave: o lutador nunca some atrás dela.
  atualizarFrenteTransparente(dt) {
    const fs = this.camadas.filter((c) => c.frente);
    if (!fs.length) return;
    const corpos = this.jogadores.concat(this.inimigos).filter((L) => L && L.corpo?.visible).map((L) => L.corpo.getBounds());
    for (const c of fs) for (const o of c.objs) {
      const b = o.getBounds();
      const cobre = corpos.some((r) => r.right > b.x + 4 && r.x < b.right - 4 && r.bottom > b.y + 4 && r.y < b.bottom);
      o.__alfaBase ??= o.alpha;
      const alvo = cobre ? 0.4 : o.__alfaBase;
      o.setAlpha(o.alpha + (alvo - o.alpha) * Math.min(1, dt * 8));
    }
  }

  update(time, delta) {
    if (this.encerrada) return;
    const dt = Math.min(delta, 50) / 1000;
    if (!this.anunciado) this.anunciarJogadores();
    this.estatisticas.tempo += dt;

    this.controles.forEach((c) => c.atualizar(dt));
    this.ias.forEach((ia) => ia.atualizar(dt, this.jogadores));
    const alvosJogador = [...this.inimigos, ...this.objetos.alvos, ...this.perigos.alvos, ...(this.ambiente?.alvos || [])];
    this.jogadores.forEach((L) => L.atualizar(dt, alvosJogador));
    this.parceiros.forEach((p) => p.atualizar(dt, alvosJogador));   // D6.9
    // D6.5: clones `lutar` com `atingivel` (Kage Bunshin) entram como alvos extras dos inimigos (a IA continua mirando só os jogadores)
    const clonesAtingiveis = this.jogadores.flatMap((J) => J.projeteis.filter((p) => p.atingivel && p.vivo));
    const alvosInimigo = clonesAtingiveis.length || this.parceiros.length
      ? [...this.jogadores, ...this.parceiros.map((p) => p.L).filter((p) => p.vivo), ...clonesAtingiveis] : this.jogadores;
    this.inimigos.forEach((L) => L.atualizar(dt, alvosInimigo));
    this.objetos.atualizar(dt, this.jogadores);
    this.perigos.atualizar(dt, this.jogadores, this.inimigos);
    this.figurantes.atualizar(dt);
    this.efeitos?.atualizar(dt);
    this.ambiente?.atualizar(dt);
    this.eventos?.atualizar(dt);
    this.aplicarNevoaQueEsconde();
    this.inimigos = this.inimigos.filter((L) => !L.removido);
    this.ias = this.ias.filter((ia) => !ia.L.removido);
    (this.correntes ||= new Correntes(this)).atualizar(dt, this.jogadores.concat(this.parceiros.map((p) => p.L), this.inimigos));   // o parceiro da dupla também prende a corrente

    this.atualizarCamera(dt);
    this.limitar();
    this.verificarOndas();
    if (this.parteVencida && !this.trocandoParte && this.jogadores.some((j) => j.vivo && j.x >= this.fase.largura - 40)) this.proximaParte();
    const sx = this.cameras.main.scrollX;
    const t = this.estatisticas.tempo;
    this.atualizarFrenteTransparente(dt);
    for (const c of this.camadas) {
      if (c.repete) c.ts.tilePositionX = Math.round(sx * c.rolagem + c.x + t * c.vel);
      if (c.nq > 1) {
        const q = Math.floor(t * c.fps) % c.nq;
        if (q !== c.q) { c.q = q; c.objs.forEach((o) => o.setFrame(`q${q}`)); }
      }
    }
    this.clima.atualizar(dt, sx);
  }

  anunciarJogadores() {
    this.anunciado = true;
    this.jogadores.forEach((L) => bus.emit(EV.JOGADOR_ENTROU, {
      indice: L.indice, id: L.id, nome: L.def.nome, nomeCurto: L.def.nomeCurto, cor: L.def.cor,
      retrato: this.textures.exists(`${L.id}:retrato`) ? `${L.id}:retrato` : null,
      vida: L.vida, vidaMax: L.vidaMax, chakra: L.chakra, chakraMax: L.chakraMax,
    }));
    const titulo = this.totalPartes > 1 ? `${this.fase.nome} — ${this.fase.nomeParte || 'Parte'} (${this.parteIdx + 1}/${this.totalPartes})` : this.fase.nome;
    bus.emit(EV.DICA, { texto: titulo, segundos: 2.5 });
  }

  focoX() {
    const vivos = this.jogadores.filter((j) => j.vivo);
    return vivos.length ? vivos.reduce((s, j) => s + j.x, 0) / vivos.length : this.cameras.main.scrollX + LARGURA / 2;
  }

  // Segue o jogador deixando mais espaço à frente (CAM_POSICAO); nunca volta; trava em cada onda.
  // Suavização independente da taxa de quadros; arredonda para o pixel (evita tremor no pixel art).
  atualizarCamera(dt = 1 / 60) {
    const cam = this.cameras.main;
    if (this.eventos?.moverCamera(cam, dt)) return;   // perseguição (Eventos.js): a câmera anda sozinha
    const max = this.fase.largura - LARGURA;
    let alvo, suave;
    if (this.travaCamera !== null) { alvo = this.travaCamera; suave = CAM_SUAVE_TRAVA; }
    else {
      alvo = Math.max(Phaser.Math.Clamp(this.focoX() - LARGURA * CAM_POSICAO, 0, max), this.camX ?? 0);
      suave = CAM_SUAVE;
    }
    this.camX = this.camX ?? cam.scrollX;
    this.camX += (alvo - this.camX) * (1 - Math.pow(1 - suave, dt * 60));
    if (Math.abs(alvo - this.camX) < 0.3) this.camX = alvo;
    cam.scrollX = Math.round(this.camX);
  }

  limitar() {
    const cam = this.cameras.main;
    // chao.xMin/xMax (opcionais): onde o chão acaba de verdade (ex.: a ponta inacabada da ponte). Só vale para jogadores.
    const xMin = Math.max(cam.scrollX + 12, this.chao.xMin ?? -Infinity);
    const xMax = Math.min(cam.scrollX + LARGURA - 12, this.chao.xMax ?? Infinity);
    for (const L of this.jogadores) {
      L.x = Phaser.Math.Clamp(L.x, xMin, xMax);
      L.y = Phaser.Math.Clamp(L.y, this.chao.yMin, this.chao.yMax);
    }
    for (const p of this.parceiros) {
      p.L.x = Phaser.Math.Clamp(p.L.x, xMin, xMax);
      p.L.y = Phaser.Math.Clamp(p.L.y, this.chao.yMin, this.chao.yMax);
    }
    for (const L of this.inimigos) {
      L.y = Phaser.Math.Clamp(L.y, this.chao.yMin, this.chao.yMax);
      // rede de segurança da arena: inimigo vivo que se afastou mais de 300 px da tela (fuga da IA, empurrão) volta pela borda
      // (o chefe guardado pelo roteiro, congelado em x = -9000, fica de fora)
      if (!L.vivo || L.fugiu || L.congelado > 1e8) continue;
      // quem não anda (boneco de treino) e foi empurrado para fora da tela travada não volta sozinho: a onda ficaria presa
      if (L.def?.ia?.tipo === 'parado' && this.travaCamera !== null && cam.scrollX === this.travaCamera) L.x = Phaser.Math.Clamp(L.x, cam.scrollX + 28, cam.scrollX + LARGURA - 28);
      // qualquer inimigo (chefe inclusive) parado fora da tela travada por 6 s volta: o jogador não sai dela e a onda nunca acabaria
      const fora = this.travaCamera !== null && cam.scrollX === this.travaCamera && (L.x < cam.scrollX || L.x > cam.scrollX + LARGURA);
      L.quadrosFora = fora ? (L.quadrosFora || 0) + 1 : 0;
      if (L.quadrosFora > 360) L.x = Phaser.Math.Clamp(L.x, cam.scrollX + 28, cam.scrollX + LARGURA - 28);
      if (L.x < cam.scrollX - 300) L.x = cam.scrollX - 40;
      else if (L.x > cam.scrollX + LARGURA + 300) L.x = cam.scrollX + LARGURA + 40;
    }
  }

  verificarOndas() {
    const ondas = this.fase.ondas;
    if (this.ondaAtiva) {
      if (this.inimigos.every((L) => !L.vivo || L.fugiu)) this.terminarOnda();   // chefe que fugiu (fase:chefeFugiu) conta como vencido
      return;
    }
    const prox = ondas[this.ondaAtual + 1];
    if (prox && this.focoX() >= prox.gatilhoX) this.iniciarOnda(this.ondaAtual + 1);
  }

  iniciarOnda(n) {
    const onda = this.fase.ondas[n];
    this.ondaAtual = n;
    this.ondaAtiva = true;
    // trava onde a câmera já está (ou um pouco à frente), sem voltar
    this.travaCamera = Math.round(Phaser.Math.Clamp(Math.max(this.camX ?? 0, onda.gatilhoX - LARGURA / 2), 0, this.fase.largura - LARGURA));
    bus.emit(EV.ONDA, { numero: this.ondaBase + n + 1, total: this.totalOndas });
    if (onda.chefe || onda.arena) this.fecharArena();
    if (onda.fala) bus.emit(EV.DICA, { texto: `${onda.fala.quem}: ${onda.fala.texto}`, segundos: 3 });
    if (onda.itens) this.objetos.cairDoCeu(onda.itens, this.travaCamera, this.chao);

    let k = 0;
    const escalada = { ...onda, inimigos: onda.inimigos.map((g) => ({ ...g, multVida: (g.multVida ?? 1) * this.fatorVida })) };
    const gruposVida = prepararGruposDaOnda(this, escalada);   // D6.8: inimigos com o mesmo "grupoVida" dividem vida (um fase:chefe só)
    const temLider = onda.inimigos.some((g) => g.lider);   // onda de chefe com líder: só ele é "chefe" (barra com `nome`); o resto é ajudante
    for (const grupo of escalada.inimigos) {
      for (let i = 0; i < (grupo.qtd || 1); i++, k++) {
        const def = Dados.personagem(this, grupo.id);
        const lado = grupo.lado === 'esquerda' || (grupo.lado === 'ambos' && k % 2) ? -1 : 1;
        // Quem não anda (ex.: boneco) ou "dentro": true nasce já na tela; os outros entram pelas bordas
        // ou pelo cenário ("entrada": porta | cima | agua | nevoa — ver entrarPeloCenario).
        const dentro = grupo.dentro || def.ia?.tipo === 'parado';
        let x = dentro ? this.travaCamera + LARGURA * 0.55 + i * 70
          : lado > 0 ? this.travaCamera + LARGURA + 20 + i * 24 : this.travaCamera - 20 - i * 24;
        let y = Phaser.Math.Between(this.chao.yMin, this.chao.yMax);
        const L = new Lutador(this, def, { x, y, equipe: 'inimigo', chefe: !!onda.chefe && (!temLider || !!grupo.lider), olhar: -lado, multVida: grupo.multVida, grupoVida: gruposVida.get(grupo.grupoVida) });
        if (grupo.entrada) { this.entrarPeloCenario(L, grupo, i, k); this.fxDeEntrada(L, grupo, i); }
        this.inimigos.push(L);
        this.ias.push(new IAInimigo(this, L));
        if (onda.chefe && !L.grupoVida && (!temLider || grupo.lider)) bus.emit(EV.CHEFE, { id: def.id, nome: grupo.nome || def.nome, vida: L.vida, vidaMax: L.vidaMax });
      }
    }
    if (onda.chefe) gruposVida.forEach((g) => anunciarChefeGrupo(g));
    if (onda.chefe) this.cameraDeChefe();
  }

  // Entradas pelo cenário (cada inimigo do grupo com um pequeno atraso/deslocamento):
  //   "porta": sai de um ponto da parede de fundo (grupo.x no mundo; ex.: portão do armazém)
  //   "cima":  cai do alto (andaime, telhado) num ponto da tela
  //   "agua":  pula da beira d'água (frente do chão)
  //   "nevoa": aparece do nada com fumaça (Ninjas da Névoa)
  entrarPeloCenario(L, grupo, i, k = i) {
    const tela = (min, max) => this.travaCamera + Phaser.Math.Between(min, max);
    const e = grupo.entrada;
    if (e === 'porta') {
      L.x = (grupo.x ?? tela(380, 560)) + i * 16; L.y = this.chao.yMin + 2 + (i % 3) * 6;
      this.surgir(L, 350);
    } else if (e === 'cima') {
      L.x = grupo.x !== undefined ? grupo.x + i * 40 : tela(140, 520); L.y = Phaser.Math.Between(this.chao.yMin, this.chao.yMax);
      L.z = 190 + i * 40; L.vz = 0; L.mudar('pulo');
    } else if (e === 'agua') {
      L.x = grupo.x !== undefined ? grupo.x + i * 50 : tela(120, 540); L.y = this.chao.yMax;
      L.z = 0.01; L.vz = 420; L.mudar('pulo');
      this.perigos.respingo(L.x, L.y);
    } else if (e === 'arbusto') {
      // pula de trás da cerca/arbusto (fundo) para o chão, com folhas voando
      L.x = grupo.x !== undefined ? grupo.x + i * 46 : tela(140, 520); L.y = this.chao.yMin + 4 + (i % 3) * 10;
      L.z = 0.01; L.vz = 330; L.mudar('pulo');
      tocarFx(this, 'fx:cen_folhas', L.x, this.chao.yMin - 6, { ancora: 'base', depth: PROF.EFEITOS });
      this.surgir(L, 160);
    } else if (e === 'poca') {
      // salta de dentro da poça (grupo.x / grupo.y = centro da poça no mundo): respingo grande e tremor (Irmãos Demônio)
      const px = grupo.x ?? tela(260, 380), py = grupo.y ?? (this.chao.yMin + this.chao.yMax) / 2;
      // k = ordem do inimigo na onda (Gozu e Meizu são grupos diferentes, um de cada): um sai para cada lado da poça
      L.x = px + (k % 2 ? 34 : -34) + Math.floor(k / 2) * 20; L.y = Phaser.Math.Clamp(py + (k % 2 ? 10 : -10), this.chao.yMin, this.chao.yMax);
      L.z = 0.01; L.vz = 470; L.mudar('pulo'); L.olhar = k % 2 ? 1 : -1;
      if (k === 0) {
        if (!tocarFx(this, 'fx:cen_respingo', px, py + 2, { ancora: 'base', escala: 1.8, depth: PROF.EFEITOS })) this.perigos.respingo(px, py);
        tremer(this, 320, 0.006);
      } else this.perigos.respingo(L.x, L.y);
    } else if (e === 'roteiro') {
      // chegada roteirizada (Eventos.js: "chegadaChefe"): o inimigo fica guardado até o evento soltá-lo
      this.eventos?.segurarChefe(L);
    } else if (e === 'nevoa') {
      L.x = tela(110, 540); L.y = Phaser.Math.Between(this.chao.yMin, this.chao.yMax);
      this.surgir(L, 700);
      L.fumaca?.(L.x, L.y);
    }
  }

  // "fxEntrada": { "chave": "cen_folhas", "y": 60, "escala": 1, "tremor": 0.004 } — efeito no ponto de entrada (copa, cachoeira…)
  fxDeEntrada(L, grupo, i) {
    const f = grupo.fxEntrada;
    if (!f || i > 0) return;
    tocarFx(this, `fx:${f.chave}`, L.x, f.y ?? L.y, { ancora: f.ancora ?? 'base', escala: f.escala ?? 1, depth: PROF.EFEITOS });
    if (f.tremor) tremer(this, 220, f.tremor);
  }

  surgir(L, ms) {
    const alvos = [L.corpo, L.sombra, L.rotulo].filter(Boolean);
    alvos.forEach((o) => o.setAlpha(0));
    this.tweens.add({ targets: alvos, alpha: 1, duration: ms });
  }

  // Névoa que joga (Kirigakure): com clima.nevoa.esconde, inimigos furtivos (ia.furtivo, ou ids com "nevoa")
  // ficam quase invisíveis longe dos jogadores e aparecem quando chegam perto.
  aplicarNevoaQueEsconde() {
    if (!this.fase.clima?.nevoa?.esconde) return;
    for (const L of this.inimigos) {
      if (!L.vivo || !(L.def.ia?.furtivo || String(L.id).includes('nevoa'))) continue;
      const d = Math.min(...this.jogadores.filter((j) => j.vivo).map((j) => Math.hypot(j.x - L.x, (j.y - L.y) * 2)), 999);
      const a = Phaser.Math.Clamp(1 - (d - 90) / 110, 0.12, 1);
      [L.corpo, L.sombra, L.rotulo].forEach((o) => o?.setAlpha(a));
    }
  }

  // Música da fase ("musica" no JSON, carregada pelo Boot como "<id>:musica"), no volume das Opções.
  // Continua tocando entre as partes; para quando a cena sai de verdade (Resultado, menu).
  tocarMusica() {
    const chave = `${this.faseId}:musica`;
    if (!this.cache.audio.exists(chave)) return;
    let m = this.sound.get(chave);
    if (!m) m = this.sound.add(chave, { loop: true });
    const volume = Save.opcoes?.volumeMusica ?? 0.7;
    if (!m.isPlaying) { try { m.play({ volume }); } catch (e) { /* áudio bloqueado até a 1ª tecla */ } }
    m.setVolume(volume);   // play() reaplica a configuração inicial no Phaser
    this.events.once('shutdown', () => { if (!this.trocandoParte) m.stop(); });
  }

  // Entrada do chefe: a câmera aproxima um pouco e volta.
  cameraDeChefe() {
    if (Save.opcoes?.reduzirMovimento) return;   // Opções: sem zoom
    const cam = this.cameras.main;
    cam.zoomTo(1.12, 450, 'Sine.easeOut');
    this.time.delayedCall(1300, () => cam.zoomTo(1, 450, 'Sine.easeInOut'));
  }

  // Arena de chefe: raízes/mato sobem nas duas bordas da tela enquanto a câmera está travada (em vez de parede invisível). "arena": true força em onda comum.
  fecharArena() {
    if (this.arenaObjs?.length) return;
    // "arenaBorda" na fase/parte (Frente 5, 2026-12-14): false = sem borda; { "cores": [4 tons, escuro → claro], "raizes": false } = outra borda
    // (salão fechado não fica com mato). Sem o campo: a borda de mato e raízes de sempre.
    const ab = this.fase?.arenaBorda;
    if (ab === false) return;
    const chaveBorda = ab?.cores ? `cen:arena_borda_${ab.cores.join('').replace(/#/g, '')}` : 'cen:arena_borda';
    if (!this.textures.exists(chaveBorda)) {
      const w = 14, h = 360, cv = this.textures.createCanvas(chaveBorda, w, h), ctx = cv.getContext();
      let sm = 7; const rnd = () => (sm = (sm * 9301 + 49297) % 233280) / 233280;
      const cores = ab?.cores || ['#0b1a10', '#16301a', '#244a22', '#3a6a2c'];
      for (let y = 0; y < h; y++) {
        const lim = w * (0.55 + 0.25 * Math.sin(y / 23) + 0.15 * Math.sin(y / 7 + 1)) + (rnd() < 0.2 ? 3 : 0);   // borda interna irregular
        for (let x = 0; x < w; x++) {
          if (x > lim) continue;
          const k = x > lim - 3 ? 3 : x > lim - 8 ? 2 : x > lim - 18 ? 1 : 0;
          ctx.fillStyle = cores[Math.min(3, k + (rnd() < 0.12 ? 1 : 0))]; ctx.fillRect(x, y, 1, 1);
        }
      }
      for (let r = 0; r < (ab?.raizes === false ? 0 : 7); r++) {   // raízes que cruzam a faixa, pixel a pixel
        let x = 0, y = 40 + rnd() * 280; ctx.fillStyle = r % 2 ? '#4a3a22' : '#352a18';
        for (let t = 0; t < 14; t++) { ctx.fillRect(Math.round(x), Math.round(y), 2, 2); x += 0.85; y += Math.sin(t / 6 + r) * 1.1; }
      }
      cv.refresh();
    }
    const menos = !!Save.opcoes?.reduzirMovimento;
    this.arenaObjs = [0, 1].map((lado) => {
      const o = this.add.image(lado ? LARGURA : 0, menos ? 0 : 60, chaveBorda).setOrigin(lado ? 1 : 0, 0).setFlipX(!!lado).setScrollFactor(0).setDepth(PROF.FRENTE + 60).setAlpha(menos ? 1 : 0);
      if (!menos) this.tweens.add({ targets: o, y: 0, alpha: 1, duration: 650, ease: 'Sine.easeOut' });
      return o;
    });
  }

  abrirArena() {
    const lista = this.arenaObjs || []; this.arenaObjs = [];
    lista.forEach((o) => this.tweens.add({ targets: o, y: 70, alpha: 0, duration: 500, ease: 'Sine.easeIn', onComplete: () => o.destroy() }));
  }

  // Co-op: quem caiu volta com 30% quando a onda termina (se ainda há alguém de pé; com 1 jogador a queda encerra a missão).
  reviverCaidos() {
    if (!this.jogadores.some((j) => j.vivo)) return;
    for (const L of this.jogadores) {
      if (L.vivo) continue;
      L.vida = Math.round(L.vidaMax * VIDA_AO_REVIVER);
      for (const corpo of [L, ...this.parceiros.filter((p) => p.L.indice === L.indice).map((p) => p.L)]) {
        corpo.z = 0; corpo.vz = 0; corpo.invencivel = 90; corpo.mudar('levantando');
      }
      L.emitirVida();
    }
  }

  terminarOnda() {
    this.ondaAtiva = false;
    this.travaCamera = null;
    this.abrirArena();
    this.reviverCaidos();
    if (this.ondaAtual < this.fase.ondas.length - 1) { bus.emit(EV.AVANCE, {}); return; }
    if (this.parteIdx >= this.totalPartes - 1) { this.encerrar(true); return; }
    // parte vencida: o jogador segue até a borda direita para ir à próxima parte
    this.parteVencida = true;
    bus.emit(EV.AVANCE, {});
  }

  proximaParte() {
    this.trocandoParte = true;
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.restart({
        faseId: this.faseId, personagens: this.idsPersonagens, parte: this.parteIdx + 1,
        herdado: { jogadores: this.jogadores.map((j) => ({ vida: j.vida, chakra: j.chakra, combate: j.modos.exportar() })), estatisticas: this.estatisticas },
      });
    });
  }

  // Chefe que foge sem morrer: marca o(s) inimigo(s) com esse id como "fugiu" (a onda acaba quando só restam mortos/fugidos) e conta como derrotado.
  // Quem emite o evento é o próprio lutador/IA, que também o tira de cena (sumir, correr para fora da tela).
  aoChefeFugir(e) {
    for (const L of this.inimigos) if (L.vivo && !L.fugiu && (L.id === e.id || L.def?.id === e.id)) { L.fugiu = true; this.estatisticas.inimigos++; }
  }

  aoKO(e) {
    if (e.equipe === 'inimigo') this.estatisticas.inimigos++;
    else if (this.jogadores.every((j) => !j.vivo)) this.time.delayedCall(1200, () => this.encerrar(false));
  }

  // Chamado pelo Lutador quando um golpe acerta: retorno visual provisório (faísca + número).
  aoAcertar(atacante, alvo, dano, golpe, defendeu) {
    if (alvo.equipe === 'jogador') this.estatisticas.danoRecebido += dano;
    const x = alvo.x, y = alvo.y - alvo.z - 34;
    if (!temFx(this, 'fx:impacto')) {        // com a folha de impacto da Frente 1, o combate já toca a faísca no golpe
      const faisca = this.add.star(x, y, 5, 3, 9, defendeu ? 0x88ccff : 0xffffff).setDepth(PROF.EFEITOS);
      this.tweens.add({ targets: faisca, scale: 1.8, alpha: 0, duration: 160, onComplete: () => faisca.destroy() });
    }
    const num = this.add.text(x, y - 6, String(dano), { ...FONTE, fontSize: '10px', color: defendeu ? '#88ccff' : '#ffe14d', stroke: '#000', strokeThickness: 2 })
      .setOrigin(0.5).setDepth(PROF.EFEITOS);
    this.tweens.add({ targets: num, y: y - 26, alpha: 0, duration: 600, onComplete: () => num.destroy() });
    if (golpe.tremor) tremer(this, 120, golpe.tremor);
  }

  encerrar(vitoria) {
    if (this.encerrada) return;
    this.encerrada = true;
    this.estatisticas.vitoria = vitoria;
    this.estatisticas.tempo = Math.round(this.estatisticas.tempo);
    bus.emit(EV.FIM, { vitoria, faseId: this.faseId, estatisticas: this.estatisticas });
    this.time.delayedCall(vitoria ? 1200 : 600, () => {
      this.cameras.main.fadeOut(400);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.stop('Hud');
        this.scene.start('Results', { faseId: this.faseId, personagens: this.idsPersonagens, estatisticas: this.estatisticas });
      });
    });
  }
}
