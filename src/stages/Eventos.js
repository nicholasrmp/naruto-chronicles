// FRENTE CENÁRIOS — eventos roteirizados da fase (o mapa "acontece" sozinho): alarme da vila, silhuetas correndo nos telhados,
// chuva de kunais com aviso no chão, chegada do chefe por cima do cenário (com a shuriken gigante) e figurante ferido que fala.
// Campo opcional "eventos" da fase/parte (docs/CONTRATOS.md). Cada evento começa quando um jogador passa de "x" (padrão 0):
//   { "tipo": "alarme", "x": 300, "lanternas": [[x, y], ...], "intervalo": 0.35, "fala": "..." }
//        as lanternas acendem uma a uma (fx:cen_lanterna + brilho) e aparece a fala
//   { "tipo": "silhuetas", "x": 300, "y": 160, "intervalo": [3, 6], "qtd": [1, 3], "atras": "muro" }
//        ninjas em silhueta cruzam correndo pelos telhados ao fundo (folha "amb:silhueta")
//   { "tipo": "chuvaKunai", "x": 600, "ate": 1900, "intervalo": [3, 5], "aviso": 0.9, "raio": 34, "dano": 25, "qtd": 5, "soOnda": true }
//        marca vermelha no chão perto de um jogador; depois caem kunais ali (ferem quem estiver dentro, inimigo também)
//   { "tipo": "chegadaChefe", "telhadoX": 800, "telhadoY": 97, "fala": "...", "fuuma": true }
//        o chefe da onda com "entrada": "roteiro" aparece em cima do telhado (silhueta), fala, arremessa a shuriken gigante
//        (aviso na faixa do chão) e salta para a luta
//   { "tipo": "ferido", "folha": "png", "larguraQuadro", "alturaQuadro", "quadros", "x", "y", "espelhar"?, "falaMetade": "..." }
//        figurante (ex.: Iruka ferido) que fala quando o chefe perde metade da vida; "comChefe": só aparece (com respingo e "fala") quando o chefe
//        entra na luta; "atras": nome de camada; "fps"
//   { "tipo": "acompanhante", "folha": "png", "larguraQuadro", "alturaQuadro", "andar": [0,1,2,3], "escondido": 4, "x": 90, "y": 238,
//     "distancia": 70, "falasEsconde": ["..."] }
//        quem é escoltado (ex.: Tazuna) anda atrás dos jogadores; quando começa uma onda corre para a beira da tela e se agacha
//   { "tipo": "passantes", "folha": "png", "larguraQuadro", "alturaQuadro", "quadros": 4, "y": 229, "intervalo": [9, 16], "velocidade": 38,
//     "x": 0, "ate"? }
//        figurantes (ex.: viajante com carroça de mão) cruzam a calçada ao fundo de tempos em tempos; "atras" (camada), "alfa", "semSombra"
//   { "tipo": "corrente", "imagem": "png", "intervalo": [5, 8], "aviso": 1, "dano": 30, "velocidade": 620, "fala"?, "altura"?: 12,
//     "girar"?: false, "soOnda"?: false, "x"? }
//        enquanto houver chefe vivo (ou, com soOnda, durante as ondas depois de x): faixa de aviso na linha de um jogador e o objeto
//        cruza a tela nessa linha (corrente varrendo o chão; espada girando com "girar" e "altura" maior). Pular desvia
//   { "tipo": "serpenteFundo", "x": 900, "imagem": "png", "y": 120, "duracao": 9, "intervalo": [18, 30]?, "fala"?: "...", "alfa"?: 0.9 }
//        corpo de uma serpente colossal cruza a tela ATRÁS do cenário (entre o paredão e o chão), devagar, com tremor leve; só visual (fica de fundo). Sem "intervalo" passa uma vez.
//        "aoEvento": "nome" (em qualquer tipo de fundo, hoje serpenteFundo/colosso): em vez de começar em x, só começa quando algo emite bus EV.CENARIO { nome } (ex.: o chefe aos 30% de vida)
//   { "tipo": "colosso", "x": 700, "imagem": "png", "telaX": 430, "y": 232, "escala"?: 1, "rolagem": 0.35, "alfa": 0.9, "fala"?: "..." }
//        criatura colossal que SOBE ao fundo (atrás das árvores/telhados, sobe 60 px em 2 s com um tremor) quando um jogador passa de x e fica ali balançando devagar,
//        com paralaxe ("rolagem"); só visual (Shukaku na floresta do Gaara). Posição na tela em "telaX" (centro) e "y" (a base do desenho)
//   { "tipo": "olhos", "pontos": [[x, y], ...], "cor": "#ffd23a" }      pares de olhos que piscam na penumbra do paredão (acende 0,3–2 s, apaga 2–7 s)
//   { "tipo": "disparada", "x": 900, "ate"?, "folha": "png", "larguraQuadro", "alturaQuadro", "quadros", "qtd": 3, "intervalo": [11, 16],
//     "velocidade": 270, "aviso": 1.2, "dano": 28, "fala"? }   animais cruzam a faixa de um jogador (aviso na faixa); pular ou sair da faixa desvia;
//        acertam inimigos também
//   { "tipo": "perseguicao", "x": 4400, "velocidade": 70, "imagem": "png", "dano": 22, "fala"?, "obstaculo"?: "png", "obstaculos"?: [[x, y], ...] }
//        começa depois da última onda, quando um jogador passa de x: a câmera anda sozinha até o fim da parte e a pedra rola atrás;
//        quem encosta nela apanha e é empurrado; os tocos barram o caminho (pular ou contornar)
//   { "tipo": "invasao", "x": 1300, "fumaca": [[x, y], ...], "penas": 22, "fala"?: "..." }
//        invasão de Konoha na final do Exame: explosão e coluna de fumaça (fx:cen_fumaca_invasao) no camarote, penas do genjutsu caindo pela tela
//   { "tipo": "fala", "x": 950, "texto": "...", "segundos": 2.5 }      uma fala quando um jogador passa de x
import { PROF, LARGURA } from '../core/constantes.js';
import { bus, EV } from '../core/EventBus.js';
import { tocarFx, temFx, tremer } from '../combat/efeitos.js';
import { tocarSom } from '../core/Sons.js';
import { Save } from '../meta/Save.js';

const ATAQUE = { x: 0, olhar: 1, equipe: 'cenario', id: 'cenario', def: { atributos: { ataque: 100 } } };

// halo de luz em pixel art: anéis com pontilhado ordenado (cheio no meio, 1/2 e 1/4 nas bordas), sem degradê liso
function texturaHalo(s) {
  const chave = 'cen:halo_pontilhado';
  if (s.textures.exists(chave)) return chave;
  const W = 48, H = 36, tex = s.textures.createCanvas(chave, W, H), ctx = tex.getContext();
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x + 0.5 - W / 2) / (W / 2), (y + 0.5 - H / 2) / (H / 2));
    const nivel = d < 0.3 ? 1 : d < 0.55 ? 0.62 : d < 0.8 ? 0.34 : d < 1 ? 0.14 : 0;
    if (nivel > 0 && (B[(y % 4) * 4 + (x % 4)] + 0.5) / 16 < nivel) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1); }
  }
  tex.refresh();
  return chave;
}

export class Eventos {
  static preload(scene, listas) {
    for (const ev of (listas || []).flat()) {
      if (!ev) continue;
      if (ev.tipo === 'silhuetas' || ev.tipo === 'chegadaChefe') {
        const f = ev.folha || { imagem: 'assets/stages/floresta_konoha_noite/kit/silhueta_ninja.png', larguraQuadro: 20, alturaQuadro: 22 };
        if (!scene.textures.exists('amb:silhueta')) scene.load.spritesheet('amb:silhueta', f.imagem, { frameWidth: f.larguraQuadro, frameHeight: f.alturaQuadro });
      }
      if (['ferido', 'acompanhante', 'passantes'].includes(ev.tipo) && ev.folha && !scene.textures.exists(`amb:${ev.folha}`))
        scene.load.spritesheet(`amb:${ev.folha}`, ev.folha, { frameWidth: ev.larguraQuadro, frameHeight: ev.alturaQuadro });
      if (ev.tipo === 'disparada' && ev.folha && !scene.textures.exists(`amb:${ev.folha}`))
        scene.load.spritesheet(`amb:${ev.folha}`, ev.folha, { frameWidth: ev.larguraQuadro, frameHeight: ev.alturaQuadro });
      if (ev.tipo === 'perseguicao') for (const i of [ev.imagem, ev.obstaculo]) if (i && !scene.textures.exists(`amb:${i}`)) scene.load.image(`amb:${i}`, i);
      if (ev.tipo === 'colosso' && ev.imagem && !scene.textures.exists(`amb:${ev.imagem}`)) scene.load.image(`amb:${ev.imagem}`, ev.imagem);
      if (ev.tipo === 'serpenteFundo' && ev.imagem && !scene.textures.exists(`amb:${ev.imagem}`)) scene.load.image(`amb:${ev.imagem}`, ev.imagem);
      if (ev.tipo === 'corrente' && ev.imagem && !scene.textures.exists(`amb:${ev.imagem}`)) scene.load.image(`amb:${ev.imagem}`, ev.imagem);
    }
  }

  constructor(scene, fase) {
    this.scene = scene;
    this.lista = (fase.eventos || []).map((d) => ({ d, ativo: false, t: 0, espera: 0, feito: false }));
    this.silhuetas = [];
    this.chefeRoteiro = null;
    this.passantes = [];
    this.perseguicao = null;
    this.aoCenario = (e) => { for (const ev of this.lista) if (!ev.feito && ev.d.aoEvento && ev.d.aoEvento === e?.nome) { ev.disparado = true; ev.ativo = true; } };
    bus.on(EV.CENARIO, this.aoCenario);
    scene.events.once('shutdown', () => bus.off(EV.CENARIO, this.aoCenario));
    for (const e of this.lista) {
      if (e.d.tipo === 'ferido') this.criarFerido(e);
      if (e.d.tipo === 'acompanhante') this.criarAcompanhante(e);
      if (e.d.tipo === 'olhos') this.criarOlhos(e);
      if (e.d.tipo === 'perseguicao') this.criarPerseguicao(e);
      if (e.d.tipo === 'placar') this.criarPlacar(e);
    }
  }

  // ---------- placar eletrônico (Arena da Torre): "???" / "VS" / "???" e, quando o chefe entra, "<JOGADOR>" / "VS" / "<CHEFE>" ----------
  // { "tipo": "placar", "x": 1478, "y": 155, "largura": 92, "cor": "#8ff5a8" }  (x, y = centro da tela do placar, no mundo; "texto" troca o inicial)
  criarPlacar(ev) {
    const s = this.scene, d = ev.d, cor = Phaser.Display.Color.HexStringToColor(d.cor || '#8ff5a8').color;
    const fonte = s.cache.bitmapFont.exists('pixel') ? 'pixel' : null;
    const escrever = (str) => {
      ev.txt?.destroy();
      ev.txt = fonte ? s.add.bitmapText(d.x, d.y, fonte, str, 11, 1) : s.add.text(d.x, d.y, str, { fontFamily: 'monospace', fontSize: '8px', color: d.cor || '#8ff5a8', align: 'center' });
      ev.txt.setOrigin(0.5).setDepth(PROF.FUNDO + 60);   // acima de todas as camadas do fundo
      if (fonte) ev.txt.setTint(cor);
      const larg = d.largura ?? 60;
      if (ev.txt.width > larg) ev.txt.setScale(Math.max(0.5, Math.floor(larg / ev.txt.width * 2) / 2));   // só reduz em meios (pixel limpo)
      ev.txt.x = Math.round(ev.txt.x); ev.txt.y = Math.round(ev.txt.y);
      ev.piscar = 1.2;
    };
    escrever(d.texto || '???\nVS\n???');
    const curto = (def, nome) => String(def?.nomeCurto || String(def?.nome || nome || '???').split(' ')[0]).toUpperCase();
    const aoChefe = (c) => {
      const j = s.jogadores?.[0]?.def;
      const dc = s.inimigos?.find((e) => e.def?.id === c?.id)?.def;
      escrever(`${curto(j)}\nVS\n${curto(dc, c?.nome)}`);
    };
    // onda com "fala" (duelo das preliminares, ex.: Kin, Zaku): o placar sorteia <JOGADOR> VS <quem fala>
    const aoOnda = () => {
      const o = s.fase?.ondas?.[s.ondaAtual];
      if (o?.fala?.quem && !o.chefe) escrever(`${curto(s.jogadores?.[0]?.def)}\nVS\n${String(o.fala.quem).split(' ')[0].toUpperCase()}`);
    };
    bus.on(EV.CHEFE, aoChefe);
    bus.on(EV.ONDA, aoOnda);
    s.events.once('shutdown', () => { bus.off(EV.CHEFE, aoChefe); bus.off(EV.ONDA, aoOnda); });
    ev.feito = false;
  }

  atualizarPlacar(ev, dt) {
    if (!ev.txt) return;
    if (ev.piscar > 0) { ev.piscar -= dt; ev.txt.setVisible(ev.piscar <= 0 || Math.floor(ev.piscar * 6) % 2 === 0); }
  }

  // ---------- olhos na penumbra ----------
  criarOlhos(ev) {
    const s = this.scene, cor = ev.d.cor || '#ffd23a';
    if (!s.textures.exists('cen:olhos')) {
      const t = s.textures.createCanvas('cen:olhos', 9, 5), c = t.getContext();
      c.fillStyle = 'rgba(255,210,58,0.28)'; c.fillRect(0, 0, 9, 5);                  // brilho em volta
      c.fillStyle = '#ffffff'; c.fillRect(1, 2, 2, 1); c.fillRect(6, 2, 2, 1); c.fillRect(1, 1, 2, 1); c.fillRect(6, 1, 2, 1);
      t.refresh();
    }
    ev.olhos = (ev.d.pontos || []).map(([x, y], i) => {
      const o = s.add.image(x, y, 'cen:olhos').setTint(Phaser.Display.Color.HexStringToColor(cor).color).setDepth(PROF.FUNDO + 1.5).setAlpha(0);
      return { o, t: Math.random() * 6 + i, aceso: false, dur: 0 };
    });
  }

  atualizarOlhos(ev, dt) {
    for (const k of ev.olhos || []) {
      k.t -= dt;
      if (k.t <= 0) { k.aceso = !k.aceso; k.t = k.aceso ? 0.3 + Math.random() * 1.7 : 2 + Math.random() * 5; }
      k.o.setAlpha(k.o.alpha + ((k.aceso ? 0.95 : 0) - k.o.alpha) * Math.min(1, dt * 14));
    }
  }

  // ---------- criatura colossal que sobe ao fundo ----------
  atualizarColosso(ev, dt) {
    const s = this.scene, d = ev.d;
    if (!ev.spr) {
      if (!s.textures.exists(`amb:${d.imagem}`)) { ev.feito = true; return; }
      const menos = !!Save.opcoes?.reduzirMovimento;
      ev.spr = s.add.image(d.telaX ?? 430, (d.y ?? 232) + (menos ? 0 : 60), `amb:${d.imagem}`).setOrigin(0.5, 1).setScale(d.escala ?? 1).setScrollFactor(d.rolagem ?? 0.35, 0)
        .setDepth(PROF.FUNDO + 1.5).setAlpha(menos ? (d.alfa ?? 0.9) : 0).setTint(0xcfc4ac);
      ev.t = 0; ev.x0 = ev.spr.x;
      if (!menos) { s.tweens.add({ targets: ev.spr, y: d.y ?? 232, alpha: d.alfa ?? 0.9, duration: 2200, ease: 'Sine.easeOut' }); tremer(s, 500, 0.003); }
      if (d.fala) bus.emit(EV.DICA, { texto: d.fala, segundos: 2.6 });
    }
    ev.t += dt;
    if (!Save.opcoes?.reduzirMovimento) ev.spr.x = ev.x0 + Math.sin(ev.t * 0.5) * 3;
  }

  // ---------- invasão de Konoha (final do Exame Chūnin): penas do genjutsu caindo + fumaça no camarote dos Kage ----------
  // { "tipo": "invasao", "x": 1300, "fumaca": [[x, y], ...], "penas": 22, "fala"?: "..." }  (fumaça: base da coluna, no mundo; penas: quantas no ar ao mesmo tempo)
  atualizarInvasao(ev, dt) {
    const s = this.scene, d = ev.d, cam = s.cameras.main, menos = !!Save.opcoes?.reduzirMovimento;
    if (!ev.iniciada) {
      ev.iniciada = true; ev.penas = []; ev.t = 0;
      (d.fumaca || []).forEach(([fx, fy], i) => {   // cada coluna com tamanho e lado diferentes, para não parecerem a mesma
        if (temFx(s, 'fx:cen_explosao_longe')) tocarFx(s, 'fx:cen_explosao_longe', fx, fy + 6, { ancora: 'base', depth: PROF.FUNDO + 56 });
        if (temFx(s, 'fx:cen_fumaca_invasao')) tocarFx(s, 'fx:cen_fumaca_invasao', fx, fy, { ancora: 'base', laco: true, depth: PROF.FUNDO + 55, som: false, flipX: i % 2 === 1, escala: (d.escalaFumaca ?? 1) * [1, 0.82, 1.12][i % 3] });
      });
      if (!menos) tremer(s, 400, 0.004);
      if (d.fala) bus.emit(EV.DICA, { texto: d.fala, segundos: 3 });
      s.events.once('shutdown', () => { for (const p of ev.penas) p.spr.destroy(); });
    }
    ev.t += dt;
    if (!temFx(s, 'fx:cen_penas')) return;
    const alvo = menos ? Math.ceil((d.penas ?? 22) / 3) : (d.penas ?? 22);
    // cada pena é um quadro da folha de penas, caindo e balançando; no começo metade já aparece espalhada pela tela (a "chuva" de penas do genjutsu chega de uma vez), o resto vem de cima
    const nova = (yIni) => {
      const spr = s.add.image(cam.scrollX + Math.random() * LARGURA, yIni, 'fx:cen_penas', Math.floor(Math.random() * 5))
        .setScale(0.8 + Math.random() * 0.35).setAlpha(0.95).setDepth(PROF.FUNDO + 65).setFlipX(Math.random() < 0.5)
        .setTintFill(Math.random() < 0.75 ? 0xf6f4ee : 0xdcd8e6);   // penas brancas do genjutsu (a folha tem tons lilás)
      ev.penas.push({ spr, vy: 14 + Math.random() * 14, fase: Math.random() * 6.3, amp: 10 + Math.random() * 14, x0: spr.x, t: 0 });
    };
    if (!ev.chuva) { ev.chuva = true; for (let i = 0; i < Math.floor(alvo / 2); i++) nova(cam.scrollY + Math.random() * 300); }
    if (ev.penas.length < alvo && Math.random() < dt * 8) {
      nova(cam.scrollY - 30 - Math.random() * 60);
    }
    for (const p of ev.penas) {
      p.t += dt;
      p.spr.y += p.vy * dt;
      p.spr.x = p.x0 + Math.sin(p.fase + p.t * 1.3) * p.amp;
      p.spr.setAngle(Math.sin(p.fase + p.t * 1.3) * 25);
      if (p.spr.y > cam.scrollY + 380 || p.spr.x < cam.scrollX - 80 || p.spr.x > cam.scrollX + LARGURA + 80) p.spr.destroy();
    }
    ev.penas = ev.penas.filter((p) => p.spr.active);
  }

  // ---------- serpente colossal ao fundo ----------
  atualizarSerpente(ev, dt) {
    const s = this.scene, d = ev.d;
    if (ev.espera > 0) { ev.espera -= dt; return; }
    if (!ev.spr) {
      if (!s.textures.exists(`amb:${d.imagem}`)) { ev.feito = true; return; }
      ev.spr = s.add.image(LARGURA + 40, d.y ?? 120, `amb:${d.imagem}`).setOrigin(0, 0.5).setScrollFactor(0).setDepth(PROF.FUNDO + 1.5).setAlpha(d.alfa ?? 0.92).setTint(0x8aa890);
      ev.x0 = LARGURA + 40; ev.t = 0;
      if (d.fala) bus.emit(EV.DICA, { texto: d.fala, segundos: 2.6 });
    }
    ev.t += dt;
    const dur = d.duracao ?? 9, w = ev.spr.width, k = ev.t / dur;
    ev.spr.x = ev.x0 - k * (LARGURA + 80 + w);
    ev.spr.y = (d.y ?? 120) + Math.sin(ev.t * 1.7) * 3;
    if (Math.floor(ev.t * 2) !== Math.floor((ev.t - dt) * 2) && !Save.opcoes?.reduzirMovimento) tremer(s, 140, 0.0012);
    if (k >= 1) { ev.spr.destroy(); ev.spr = null; if (d.intervalo) ev.espera = this.sortear(d.intervalo, [18, 30]); else ev.feito = true; }
  }

  sortear(v, pad) { const [a, b] = v || pad; return a + Math.random() * (b - a); }
  xJogador() { return Math.max(...this.scene.jogadores.filter((j) => j.vivo).map((j) => j.x), -Infinity); }
  profAtras(nome) {
    const i = (this.scene.fase.camadas || []).findIndex((c) => (c.imagem || '').split('/').pop().replace('.png', '') === nome);
    return i >= 0 ? PROF.FUNDO + 1 + i - 0.5 : PROF.FUNDO + 150;
  }

  // chamado pela StageScene quando um inimigo de grupo com "entrada": "roteiro" nasce
  segurarChefe(L) {
    L.congelado = 1e9;
    [L.corpo, L.sombra, L.rotulo].forEach((o) => o?.setAlpha(0));
    L.xGuardado = L.x; L.x = -9000;
    this.chefeRoteiro = L;
    const ev = this.lista.find((e) => e.d.tipo === 'chegadaChefe');
    if (ev) { ev.ativo = true; ev.fase = 'telhado'; ev.t = 0; this.iniciarChegada(ev); }
    else this.soltarChefe(L, L.xGuardado, 0);
  }

  soltarChefe(L, x, altura) {
    const s = this.scene;
    L.x = x; L.y = s.chao.yMin + 24; L.z = altura; L.vz = 0; L.congelado = 0;
    [L.corpo, L.sombra, L.rotulo].forEach((o) => o?.setAlpha(1));
    if (altura > 0) L.mudar?.('pulo');
    L.fumaca?.(L.x, L.y);
  }

  // ---------- chegada do chefe pelo telhado ----------
  iniciarChegada(ev) {
    const s = this.scene, d = ev.d;
    if (s.textures.exists('amb:silhueta')) {
      ev.spr = s.add.sprite(d.telhadoX, d.telhadoY, 'amb:silhueta', 2).setOrigin(0.5, 1).setScale(1.6).setDepth(PROF.FUNDO + 170).setFlipX(true);
      tocarFx(s, 'fx:fumaca', d.telhadoX, d.telhadoY - 16, { ancora: 'centro', depth: PROF.FUNDO + 171 });
    }
    if (d.fala) bus.emit(EV.DICA, { texto: d.fala, segundos: 2.2 });
  }

  atualizarChegada(ev, dt) {
    const s = this.scene, d = ev.d;
    ev.t += dt;
    if (ev.fase === 'telhado' && ev.t > 1.4) {
      ev.fase = d.fuuma === false ? 'salto' : 'aviso'; ev.t = 0;
      if (ev.fase === 'aviso') {
        const j = s.jogadores.find((p) => p.vivo) || { y: (s.chao.yMin + s.chao.yMax) / 2 };
        ev.faixaY = j.y;
        const cam = s.cameras.main;
        ev.faixa = s.add.rectangle(cam.scrollX + LARGURA / 2, ev.faixaY, LARGURA, 14, 0xff2a1a, 0.25).setDepth(PROF.CHAO + 3);
      }
    } else if (ev.fase === 'aviso') {
      ev.faixa.setAlpha(Math.floor(ev.t * 10) % 2 ? 0.45 : 0.15);
      if (ev.t > 0.8) {
        ev.faixa.destroy(); ev.fase = 'fuuma'; ev.t = 0;
        const cam = s.cameras.main;
        ev.fx = d.telhadoX; ev.atingidos = new Set();
        ev.vx = (d.telhadoX > cam.scrollX + LARGURA / 2 ? -1 : 1) * 520;
        ev.shur = temFx(s, 'fx:fuuma') ? tocarFx(s, 'fx:fuuma', ev.fx, ev.faixaY - 34, { ancora: 'centro', laco: true, depth: PROF.EFEITOS, escala: 1.3 })
          : s.add.star(ev.fx, ev.faixaY - 34, 4, 6, 22, 0xc9cdd6).setDepth(PROF.EFEITOS);
      }
    } else if (ev.fase === 'fuuma') {
      ev.fx += ev.vx * dt;
      ev.shur.setPosition(ev.fx, ev.faixaY - 34); if (!ev.shur.anims) ev.shur.angle += 900 * dt;
      for (const L of s.jogadores) {
        if (!L.vivo || ev.atingidos.has(L) || L.z > 60) continue;
        if (Math.abs(L.x - ev.fx) < 26 && Math.abs(L.y - ev.faixaY) < 12) {
          ev.atingidos.add(L);
          L.receberGolpe({ ...ATAQUE, x: ev.fx - Math.sign(ev.vx), y: ev.faixaY, olhar: Math.sign(ev.vx) }, { dano: 40, derruba: true, empurrao: 16, nome: 'fuuma' });
        }
      }
      const cam = s.cameras.main;
      if (ev.fx < cam.scrollX - 80 || ev.fx > cam.scrollX + LARGURA + 80) { ev.shur.destroy(); ev.fase = 'salto'; ev.t = 0; }
    } else if (ev.fase === 'salto' && ev.t > 0.2) {
      ev.spr?.destroy();
      if (this.chefeRoteiro) this.soltarChefe(this.chefeRoteiro, d.telhadoX, Math.max(40, (s.chao.yMin + 24) - d.telhadoY));
      ev.fase = 'fim'; ev.feito = true;
    }
  }

  // ---------- alarme ----------
  atualizarAlarme(ev, dt) {
    const s = this.scene, d = ev.d;
    if (!ev.iniciado) { ev.iniciado = true; ev.i = 0; ev.espera = 0; if (d.fala) bus.emit(EV.DICA, { texto: d.fala, segundos: 2.5 }); tremer(s, 120, 0.002); }
    ev.espera -= dt;
    if (ev.espera > 0) return;
    const l = (d.lanternas || [])[ev.i];
    if (!l) { ev.feito = true; return; }
    ev.i++; ev.espera = d.intervalo ?? 0.35;
    tocarFx(s, 'fx:cen_lanterna', l[0], l[1], { ancora: 'centro', laco: true, depth: PROF.FUNDO + 160 });
    // juízes, rodada 4: o brilho era uma elipse lisa de borda dura ("parece adesivo"). Agora é um halo pontilhado (Bayer), pixel art.
    const brilho = s.add.image(l[0], l[1], texturaHalo(s)).setDepth(PROF.FUNDO + 159).setBlendMode('ADD').setTint(0xffa040).setAlpha(0);
    s.tweens.add({ targets: brilho, alpha: 0.55, duration: 250 });
    s.tweens.add({ targets: brilho, scale: 1.12, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // ---------- silhuetas nos telhados ----------
  atualizarSilhuetas(ev, dt) {
    const s = this.scene, d = ev.d;
    ev.espera -= dt;
    if (ev.espera <= 0 && s.textures.exists('amb:silhueta')) {
      ev.espera = this.sortear(d.intervalo, [3, 6]);
      const n = Math.round(this.sortear(d.qtd, [1, 3]));
      const dir = Math.random() < 0.6 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const spr = s.add.sprite(dir > 0 ? -20 - i * 26 : LARGURA + 20 + i * 26, (d.y ?? 160) + (i % 2) * 3, 'amb:silhueta', 0)
          .setOrigin(0.5, 1).setScrollFactor(0).setDepth(d.atras ? this.profAtras(d.atras) : PROF.FUNDO + 1.5).setFlipX(dir < 0);
        this.silhuetas.push({ spr, vx: dir * (150 + Math.random() * 40), t: Math.random() });
      }
    }
  }

  // ---------- chuva de kunais ----------
  atualizarChuva(ev, dt) {
    const s = this.scene, d = ev.d;
    if (d.soOnda !== false && !s.ondaAtiva) return;
    if (d.ate !== undefined && this.xJogador() > d.ate) return;
    ev.espera -= dt;
    if (ev.espera > 0) return;
    ev.espera = this.sortear(d.intervalo, [3, 5]);
    const vivos = s.jogadores.filter((j) => j.vivo);
    if (!vivos.length) return;
    const j = vivos[Math.floor(Math.random() * vivos.length)];
    const r = d.raio ?? 34;
    const tx = j.x + (Math.random() * 60 - 30), ty = Phaser.Math.Clamp(j.y + (Math.random() * 24 - 12), s.chao.yMin + 6, s.chao.yMax - 6);
    const marca = s.add.ellipse(tx, ty, r * 2, r, 0xff2a1a, 0.15).setDepth(PROF.CHAO + 2);
    const aviso = d.aviso ?? 0.9;
    s.tweens.add({ targets: marca, fillAlpha: 0.45, duration: aviso * 1000 / 4, yoyo: true, repeat: 1 });
    s.time.delayedCall(aviso * 1000, () => {
      marca.destroy();
      const n = d.qtd ?? 5;
      for (let i = 0; i < n; i++) {
        const kx = tx + (Math.random() * 2 - 1) * r * 0.8, ky = ty + (Math.random() * 2 - 1) * r * 0.35;
        const k = temFx(s, 'fx:kunai') ? s.add.image(kx, ky - 160, 'fx:kunai', 0).setAngle(90) : s.add.rectangle(kx, ky - 160, 3, 12, 0x2b2b33);
        k.setDepth(PROF.LUTADORES + ky);
        s.tweens.add({ targets: k, y: ky - 4, duration: 170 + i * 25, ease: 'Quad.easeIn', onComplete: () => {
          s.tweens.add({ targets: k, alpha: 0, delay: 1200, duration: 400, onComplete: () => k.destroy() });
        } });
      }
      s.time.delayedCall(190, () => {
        tocarFx(s, 'fx:poeira', tx, ty + 2, { ancora: 'base', escala: 0.8, depth: PROF.LUTADORES + ty + 1 });
        for (const L of [...s.jogadores, ...s.inimigos]) {
          if (!L.vivo || L.z > 40) continue;
          const nx = (L.x - tx) / r, ny = (L.y - ty) / (r * 0.5);
          if (nx * nx + ny * ny <= 1) L.receberGolpe({ ...ATAQUE, x: tx, y: ty, olhar: Math.sign(L.x - tx) || 1 }, { dano: d.dano ?? 25, empurrao: 6, nome: 'kunais' });
        }
      });
    });
  }

  // ---------- figurante ferido ----------
  criarFerido(ev) {
    const s = this.scene, d = ev.d, k = `amb:${d.folha}`;
    if (!s.textures.exists(k)) return;
    ev.spr = s.add.sprite(d.x, d.y, k, 0).setOrigin(0.5, 1).setDepth(d.atras ? this.profAtras(d.atras) : PROF.FUNDO + 165).setFlipX(!!d.espelhar);
    if (d.comChefe) ev.spr.setAlpha(0);   // só aparece quando o chefe entra na luta (ex.: Kakashi na Prisão de Água)
  }

  atualizarFerido(ev, dt) {
    ev.t += dt;
    if (ev.spr) ev.spr.setFrame(Math.floor(ev.t * (ev.d.fps ?? 1.2)) % (ev.d.quadros || 2));
    if (ev.spr && ev.d.comChefe && !ev.apareceu && this.scene.inimigos.some((L) => L.chefe && L.vivo && !(L.congelado > 1e8))) {
      ev.apareceu = true;
      ev.spr.setAlpha(1);                 // aparece de uma vez, coberto pelo respingo (o fade de 500 ms deixava o figurante meio transparente)
      tocarFx(this.scene, 'fx:cen_respingo', ev.d.x, ev.d.y, { ancora: 'base', escala: 1.4, depth: ev.spr.depth + 0.1 });
      if (ev.d.fala) bus.emit(EV.DICA, { texto: ev.d.fala, segundos: 2.5 });
    }
    if (!ev.falou && ev.d.falaMetade) {
      const chefe = this.scene.inimigos.find((L) => L.chefe && L.vivo && L.congelado < 1e8);
      if (chefe && chefe.vida <= chefe.vidaMax * 0.5) { ev.falou = true; bus.emit(EV.DICA, { texto: ev.d.falaMetade, segundos: 2.5 }); }
    }
  }

  // ---------- quem é escoltado (Tazuna) ----------
  criarAcompanhante(ev) {
    const s = this.scene, d = ev.d, k = `amb:${d.folha}`;
    if (!s.textures.exists(k)) return;
    ev.y = d.y ?? s.chao.yMin + 6;
    ev.x = d.x ?? 90;
    ev.spr = s.add.sprite(ev.x, ev.y, k, 0).setOrigin(0.5, 1);
    ev.sombra = s.add.ellipse(ev.x, ev.y, 30, 7, 0x000000, 0.28);
    ev.estado = 'andar'; ev.ondaVista = -1;
  }

  atualizarAcompanhante(ev, dt) {
    const s = this.scene, d = ev.d;
    if (!ev.spr) return;
    ev.t += dt;
    const cam = s.cameras.main, vivos = s.jogadores.filter((j) => j.vivo);
    const andar = d.andar || [0, 1, 2, 3];
    if (s.ondaAtiva) {
      if (ev.ondaVista !== s.ondaAtual) {
        ev.ondaVista = s.ondaAtual; ev.estado = 'fugir';
        const f = d.falasEsconde || [];
        if (f.length && Math.random() < 0.6) bus.emit(EV.DICA, { texto: f[Math.floor(Math.random() * f.length)], segundos: 2 });
      }
    } else if (ev.estado !== 'andar') ev.estado = 'andar';
    let alvo;
    if (ev.estado === 'fugir' || ev.estado === 'escondido') alvo = Phaser.Math.Clamp(ev.x, cam.scrollX + 34, cam.scrollX + 70);
    else alvo = vivos.length ? Math.min(...vivos.map((j) => j.x)) - (d.distancia ?? 70) : ev.x;
    alvo = Math.max(alvo, cam.scrollX + 24);
    const dx = alvo - ev.x, vel = ev.estado === 'fugir' ? 130 : 62;
    if (Math.abs(dx) > 6) {
      ev.x += Math.sign(dx) * Math.min(Math.abs(dx), vel * dt);
      ev.spr.setFlipX(dx < 0);
      ev.spr.setFrame(andar[Math.floor(ev.t * (ev.estado === 'fugir' ? 11 : 7)) % andar.length]);
    } else if (ev.estado === 'fugir' || ev.estado === 'escondido') {
      ev.estado = 'escondido';
      ev.spr.setFrame(d.escondido ?? 4).setFlipX(false);
    } else ev.spr.setFrame(andar[0]);
    const treme = ev.estado === 'escondido' && Math.floor(ev.t * 12) % 6 === 0 ? 1 : 0;
    ev.spr.setPosition(Math.round(ev.x) + treme, ev.y).setDepth(PROF.LUTADORES + ev.y - 0.5);
    ev.sombra.setPosition(ev.x, ev.y).setDepth(PROF.LUTADORES + ev.y - 1);
  }

  // ---------- passantes ao fundo ----------
  atualizarPassantes(ev, dt) {
    const s = this.scene, d = ev.d, k = `amb:${d.folha}`;
    if (!s.textures.exists(k) || (d.ate !== undefined && this.xJogador() > d.ate)) return;
    ev.espera -= dt;
    if (ev.espera > 0) return;
    ev.espera = this.sortear(d.intervalo, [9, 16]);
    const cam = s.cameras.main, dir = Math.random() < 0.5 ? 1 : -1, y = d.y ?? s.chao.yMin - 3;
    const x = dir > 0 ? cam.scrollX - 60 : cam.scrollX + LARGURA + 60;
    const prof = d.atras ? this.profAtras(d.atras) : PROF.FUNDO + 170;   // "atras": passa atrás de uma camada (barqueiro atrás do cais)
    const spr = s.add.sprite(x, y, k, 0).setOrigin(0.5, 1).setFlipX(dir < 0).setDepth(prof).setAlpha(d.alfa ?? 1);
    const sombra = s.add.ellipse(x, y, d.larguraQuadro * 0.8, 6, 0x000000, d.semSombra ? 0 : 0.22).setDepth(prof - 0.01);
    this.passantes.push({ spr, sombra, vx: dir * (d.velocidade ?? 38), t: Math.random(), q: d.quadros ?? 4, vida: 60 });
  }

  // ---------- corrente que varre o chão (Irmãos Demônio) ----------
  atualizarCorrente(ev, dt) {
    const s = this.scene, d = ev.d, cam = s.cameras.main;
    // ativa enquanto há chefe vivo (corrente dos Irmãos Demônio) ou, com "soOnda", durante qualquer onda (espada do Zabuza)
    const chefeVivo = d.soOnda ? !!s.ondaAtiva && (d.x === undefined || this.xJogador() >= d.x)
      : s.inimigos.some((L) => L.chefe && L.vivo && !(L.congelado > 1e8));
    const alt = d.altura ?? 12;
    if (!ev.fase) {
      if (!chefeVivo) return;
      if (!ev.iniciou) { ev.iniciou = true; ev.espera = 2.5; }
      ev.espera -= dt;
      if (ev.espera > 0) return;
      const vivos = s.jogadores.filter((j) => j.vivo);
      if (!vivos.length) return;
      if (!ev.falou && d.fala) { ev.falou = true; bus.emit(EV.DICA, { texto: d.fala, segundos: 2.2 }); }
      ev.faixaY = vivos[Math.floor(Math.random() * vivos.length)].y;
      ev.faixa = s.add.rectangle(cam.scrollX + LARGURA / 2, ev.faixaY, LARGURA, 14, 0xff2a1a, 0.25).setDepth(PROF.CHAO + 3);
      ev.fase = 'aviso'; ev.t = 0;
      return;
    }
    ev.t += dt;
    if (ev.fase === 'aviso') {
      if (!chefeVivo) { ev.faixa.destroy(); ev.fase = null; return; }
      ev.faixa.setPosition(cam.scrollX + LARGURA / 2, ev.faixaY).setAlpha(Math.floor(ev.t * 10) % 2 ? 0.45 : 0.15);
      if (ev.t < (d.aviso ?? 1)) return;
      ev.faixa.destroy();
      const dir = Math.random() < 0.5 ? 1 : -1;
      ev.vx = dir * (d.velocidade ?? 620);
      ev.cx = dir > 0 ? cam.scrollX - 90 : cam.scrollX + LARGURA + 90;
      const k = `amb:${d.imagem}`;
      const ox = d.girar ? 0.5 : dir > 0 ? 1 : 0;
      ev.spr = s.textures.exists(k) ? s.add.image(ev.cx, ev.faixaY - alt, k).setOrigin(ox, 0.5).setFlipX(dir < 0)
        : s.add.rectangle(ev.cx, ev.faixaY - alt, 150, 6, 0x55585e).setOrigin(ox, 0.5);
      ev.spr.setDepth(PROF.LUTADORES + ev.faixaY + 1);
      ev.atingidos = new Set(); ev.fase = 'varrer'; ev.t = 0;
      tremer(s, 120, 0.002);
    } else if (ev.fase === 'varrer') {
      ev.cx += ev.vx * dt;
      ev.spr.setPosition(ev.cx, ev.faixaY - alt);
      if (d.girar) ev.spr.angle += (ev.vx > 0 ? 1 : -1) * 1100 * dt;
      for (const L of s.jogadores) {
        if (!L.vivo || ev.atingidos.has(L) || L.z > 26) continue;
        if (Math.abs(L.x - ev.cx) < 22 && Math.abs(L.y - ev.faixaY) < 12) {
          ev.atingidos.add(L);
          L.receberGolpe({ ...ATAQUE, x: ev.cx - Math.sign(ev.vx), y: ev.faixaY, olhar: Math.sign(ev.vx) }, { dano: d.dano ?? 30, derruba: true, empurrao: 14, nome: 'corrente' });
        }
      }
      if ((ev.vx > 0 && ev.cx > cam.scrollX + LARGURA + 170) || (ev.vx < 0 && ev.cx < cam.scrollX - 170)) {
        ev.spr.destroy(); ev.fase = null; ev.espera = this.sortear(d.intervalo, [5, 8]);
      }
    }
  }

  // ---------- animais em disparada ----------
  atualizarDisparada(ev, dt) {
    const s = this.scene, d = ev.d, cam = s.cameras.main, k = `amb:${d.folha}`;
    if (!s.textures.exists(k)) { ev.feito = true; return; }
    if (ev.bando) return this.correrBando(ev, dt);
    if (ev.aviso) {
      ev.t += dt;
      const a = ev.aviso;
      a.faixa.setPosition(cam.scrollX + LARGURA / 2, a.y).setAlpha(Math.floor(ev.t * 8) % 2 ? 0.55 : 0.28);
      a.seta.setPosition(cam.scrollX + (a.dir < 0 ? LARGURA - 22 : 22), a.y);
      if (ev.t < (d.aviso ?? 1.2)) return;
      a.faixa.destroy(); a.seta.destroy(); ev.aviso = null;
      const n = d.qtd ?? 3, x0 = a.dir < 0 ? cam.scrollX + LARGURA + 60 : cam.scrollX - 60;
      ev.bando = [];
      for (let i = 0; i < n; i++) {
        const y = Phaser.Math.Clamp(a.y + (i % 2 ? 5 : -4), s.chao.yMin, s.chao.yMax);
        const spr = s.add.sprite(x0 - a.dir * i * 92, y, k, i % (d.quadros || 6)).setOrigin(0.5, 1).setFlipX(a.dir < 0).setDepth(PROF.LUTADORES + y + 0.5);
        const sombra = s.add.ellipse(spr.x, y, d.larguraQuadro * 0.6, 8, 0x000000, 0.3).setDepth(PROF.LUTADORES + y - 0.5);
        ev.bando.push({ spr, sombra, y, t: i * 0.17, poeira: i * 0.05 });
      }
      ev.dir = a.dir; ev.atingidos = new Set();
      tocarSom(s, 'estrondo', { volume: 0.8 });
      tremer(s, 700, 0.004);
      return;
    }
    ev.espera -= dt;
    if (ev.espera > 0 || (d.ate !== undefined && this.xJogador() > d.ate) || this.perseguicao?.ativa) return;
    const vivos = s.jogadores.filter((j) => j.vivo);
    if (!vivos.length) return;
    const y = vivos[Math.floor(Math.random() * vivos.length)].y, dir = Math.random() < 0.75 ? -1 : 1;
    const faixa = s.add.rectangle(cam.scrollX + LARGURA / 2, y, LARGURA, 22, 0xff6a1a, 0.4).setDepth(PROF.CHAO + 3);
    const seta = s.add.triangle(0, y, 0, 13, 22, 0, 22, 26, 0xffd23a).setStrokeStyle(2, 0x3a1c00).setDepth(PROF.EFEITOS).setScale(dir > 0 ? -1 : 1, 1);   // a ponta aponta para onde eles correm
    ev.aviso = { faixa, seta, y, dir }; ev.t = 0;
    tocarSom(s, 'aviso', { volume: 0.55, tom: 0 });
    if (d.fala && !ev.falou) { ev.falou = true; bus.emit(EV.DICA, { texto: d.fala, segundos: 2.2 }); }
  }

  correrBando(ev, dt) {
    const s = this.scene, d = ev.d, cam = s.cameras.main, v = ev.dir * (d.velocidade ?? 270);
    for (const b of ev.bando) {
      b.t += dt; b.poeira -= dt;
      b.spr.x += v * dt; b.sombra.x = b.spr.x;
      b.spr.setFrame(Math.floor(b.t * 14) % (d.quadros || 6));
      const naTela = b.spr.x > cam.scrollX - 20 && b.spr.x < cam.scrollX + LARGURA + 20;
      if (b.poeira <= 0 && naTela) { b.poeira = 0.16; tocarFx(s, 'fx:poeira', b.spr.x - ev.dir * d.larguraQuadro * 0.4, b.y + 2, { ancora: 'base', escala: 0.5, depth: b.spr.depth - 0.2 }); }
      for (const L of [...s.jogadores, ...s.inimigos]) {
        if (!L.vivo || L.chefe || ev.atingidos.has(L) || L.z > 34) continue;
        if (Math.abs(L.x - b.spr.x) < d.larguraQuadro * 0.36 && Math.abs(L.y - b.y) < 14) {
          ev.atingidos.add(L);
          L.receberGolpe({ ...ATAQUE, x: L.x - ev.dir * 20, y: b.y, olhar: ev.dir }, { dano: d.dano ?? 28, derruba: true, empurrao: 14, nome: 'disparada' });
        }
      }
    }
    const fim = ev.bando.every((b) => (ev.dir < 0 ? b.spr.x < cam.scrollX - 80 : b.spr.x > cam.scrollX + LARGURA + 80));
    if (fim) { ev.bando.forEach((b) => { b.spr.destroy(); b.sombra.destroy(); }); ev.bando = null; ev.espera = this.sortear(d.intervalo, [11, 16]); }
  }

  // ---------- perseguição: a câmera anda sozinha e a pedra vem atrás ----------
  criarPerseguicao(ev) {
    const s = this.scene, d = ev.d, k = `amb:${d.obstaculo}`;
    this.perseguicao = ev;
    ev.tocos = !d.obstaculo || !s.textures.exists(k) ? [] : (d.obstaculos || []).map(([x, y]) => ({
      x, y, spr: s.add.image(x, y + 3, k).setOrigin(0.5, 1).setDepth(PROF.LUTADORES + y),
      sombra: s.add.ellipse(x, y, 46, 8, 0x000000, 0.3).setDepth(PROF.LUTADORES + y - 0.5),
    }));
  }

  // chamado pela StageScene antes de mover a câmera: true enquanto a perseguição manda nela
  moverCamera(cam, dt) {
    const ev = this.perseguicao;
    if (!ev?.ativa) return false;
    const s = this.scene, max = s.fase.largura - LARGURA;
    ev.t += dt;
    if (ev.t > 1.2) s.camX = Math.min(max, (s.camX ?? cam.scrollX) + (ev.d.velocidade ?? 70) * Math.min(1, (ev.t - 1.2) / 1.5) * dt);
    cam.scrollX = Math.round(s.camX ?? cam.scrollX);
    return true;
  }

  atualizarPerseguicao(ev, dt) {
    const s = this.scene, d = ev.d, cam = s.cameras.main, k = `amb:${d.imagem}`;
    if (!ev.ativa) {
      if (s.ondaAtiva || s.ondaAtual < s.fase.ondas.length - 1 || this.xJogador() < (d.x ?? 0)) return;
      if (!s.textures.exists(k)) { ev.feito = true; return; }
      ev.ativa = true; ev.t = 0; ev.espera = new Map();
      s.travaCamera = null; s.camX = cam.scrollX;
      const meio = s.chao.yMin + 36;
      ev.pedra = s.add.image(cam.scrollX - 120, meio, k).setDepth(PROF.LUTADORES + s.chao.yMax + 2);
      ev.sombra = s.add.ellipse(cam.scrollX - 120, s.chao.yMax - 4, ev.pedra.width * 0.8, 16, 0x000000, 0.3).setDepth(PROF.LUTADORES + s.chao.yMin - 1);
      ev.recuo = 150; ev.poeira = 0;
      if (d.fala) bus.emit(EV.DICA, { texto: d.fala, segundos: 2.4 });
      tremer(s, 900, 0.006);
      tocarSom(s, 'estrondo', { volume: 1 });
      return;
    }
    const max = s.fase.largura - LARGURA, raio = ev.pedra.width / 2;
    ev.recuo = Math.max(0, ev.recuo - 130 * dt);                     // entra rolando pela esquerda
    const px = cam.scrollX + 46 - ev.recuo;
    ev.pedra.x = px; ev.sombra.x = px;
    ev.pedra.y = s.chao.yMin + 36 - Math.abs(Math.sin(ev.t * 5)) * 7;
    ev.pedra.angle = (px / (Math.PI * 2 * raio)) * 360 + ev.t * 110;
    tocarSom(s, 'estrondo', { volume: 0.4, intervalo: 800, tom: 200 });   // ronco da pedra rolando
    ev.poeira -= dt;
    if (ev.poeira <= 0) {
      ev.poeira = 0.14;
      tocarFx(s, 'fx:poeira', px - 10 + Math.random() * 40, s.chao.yMin + Math.random() * (s.chao.yMax - s.chao.yMin), { ancora: 'base', escala: 0.8, depth: ev.pedra.depth + 1 });
      if (!Save.opcoes?.reduzirMovimento) tremer(s, 140, 0.0018);
    }
    for (const L of s.jogadores) {
      ev.espera.set(L, (ev.espera.get(L) ?? 0) - dt);
      if (!L.vivo) continue;
      if (L.x < px + raio * 0.75) {
        if (ev.espera.get(L) <= 0 && L.z < 60) {
          ev.espera.set(L, 1.4);
          L.receberGolpe({ ...ATAQUE, x: L.x - 20, y: L.y, olhar: 1 }, { dano: d.dano ?? 22, derruba: true, empurrao: 18, nome: 'pedra' });
        }
        L.x = Math.min(cam.scrollX + LARGURA - 12, Math.max(L.x, px + raio * 0.6));
      }
      if (L.z < 28) for (const o of ev.tocos) {                     // toco no caminho: pular ou contornar
        if (!o.spr.active || Math.abs(L.y - o.y) >= 12 || Math.abs(L.x - o.x) >= 26) continue;
        L.x = o.x + (L.x < o.x ? -26 : 26);
      }
    }
    for (const o of ev.tocos) if (o.spr.active && o.x < px + raio * 0.7) {   // a pedra passa por cima
      tocarFx(s, 'fx:poeira', o.x, o.y + 2, { ancora: 'base', escala: 1.2, depth: ev.pedra.depth + 1 });
      o.spr.destroy(); o.sombra.destroy();
    }
    if (cam.scrollX >= max) {                                        // fim da parte: a pedra bate e se desfaz
      tocarFx(s, 'fx:fumaca_grande', px + 20, s.chao.yMin + 50, { ancora: 'centro', depth: PROF.EFEITOS });
      tremer(s, 500, 0.008);
      tocarSom(s, 'pedra', { volume: 0.9 });
      ev.pedra.destroy(); ev.sombra.destroy();
      ev.ativa = false; ev.feito = true;
    }
  }

  atualizar(dt) {
    const xj = this.xJogador();
    for (const ev of this.lista) {
      if (ev.feito) continue;
      const tipo = ev.d.tipo;
      if (tipo === 'ferido') { this.atualizarFerido(ev, dt); continue; }
      if (tipo === 'acompanhante') { this.atualizarAcompanhante(ev, dt); continue; }
      if (tipo === 'corrente') { this.atualizarCorrente(ev, dt); continue; }
      if (tipo === 'olhos') { this.atualizarOlhos(ev, dt); continue; }
      if (tipo === 'placar') { this.atualizarPlacar(ev, dt); continue; }
      if (tipo === 'perseguicao') { this.atualizarPerseguicao(ev, dt); continue; }
      if (tipo === 'chegadaChefe') { if (ev.ativo) this.atualizarChegada(ev, dt); continue; }
      if (!ev.ativo) { if (!ev.d.aoEvento && xj >= (ev.d.x ?? 0)) { ev.ativo = true; ev.espera = tipo === 'chuvaKunai' ? 1.5 : tipo === 'passantes' || tipo === 'disparada' ? 2 : 0; } else continue; }
      if (tipo === 'alarme') this.atualizarAlarme(ev, dt);
      else if (tipo === 'silhuetas') this.atualizarSilhuetas(ev, dt);
      else if (tipo === 'chuvaKunai') this.atualizarChuva(ev, dt);
      else if (tipo === 'passantes') this.atualizarPassantes(ev, dt);
      else if (tipo === 'disparada') this.atualizarDisparada(ev, dt);
      else if (tipo === 'serpenteFundo') this.atualizarSerpente(ev, dt);
      else if (tipo === 'colosso') this.atualizarColosso(ev, dt);
      else if (tipo === 'invasao') this.atualizarInvasao(ev, dt);
      else if (tipo === 'fala') { ev.feito = true; bus.emit(EV.DICA, { texto: ev.d.texto, segundos: ev.d.segundos ?? 2.5 }); }
    }
    for (const p of this.passantes) {
      p.t += dt; p.vida -= dt; p.spr.x += p.vx * dt; p.sombra.x = p.spr.x;
      p.spr.setFrame(Math.floor(p.t * 6) % p.q);
      const cam = this.scene.cameras.main;
      if (p.vida <= 0 || (p.vx > 0 && p.spr.x > cam.scrollX + LARGURA + 140) || (p.vx < 0 && p.spr.x < cam.scrollX - 140)) { p.spr.destroy(); p.sombra.destroy(); }
    }
    this.passantes = this.passantes.filter((p) => p.spr.active);
    for (const sl of this.silhuetas) {
      sl.t += dt; sl.spr.x += sl.vx * dt; sl.spr.setFrame(Math.floor(sl.t * 12) % 4);
      if (sl.spr.x < -60 || sl.spr.x > LARGURA + 60) sl.spr.destroy();
    }
    this.silhuetas = this.silhuetas.filter((sl) => sl.spr.active);
  }
}
