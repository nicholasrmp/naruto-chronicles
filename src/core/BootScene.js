// NÚCLEO — carrega todos os dados e imagens declarados nos JSON. Nenhuma frente precisa
// editar este arquivo para acrescentar conteúdo: basta declarar no JSON da sua área.
//   Personagens: data/roster.json + data/inimigos.json -> data/characters/<id>.json (campo "folhas")
//   Fases:       data/stages/index.json -> data/stages/<id>.json (campo "camadas")
//   Interface:   data/ui/assets.json      Efeitos: data/fx/assets.json   (formato de "pacote", abaixo)
import { LARGURA, ALTURA, FONTE } from './constantes.js';
import { Dados } from './Dados.js';
import { Save } from '../meta/Save.js';

// Nomes dos arquivos de uma pasta pela listagem do servidor (python http.server); null se o servidor não lista.
function listarPasta(url) {
  try {
    const x = new XMLHttpRequest(); x.open('GET', url, false); x.send();
    if (x.status !== 200 || !/<a\s+href=/i.test(x.responseText)) return null;
    return new Set([...x.responseText.matchAll(/href="([^"]+)"/gi)].map((m) => decodeURIComponent(m[1])));
  } catch (e) { return null; }
}
// Reserva (servidor sem listagem): HEAD síncrono; só roda quando a pasta não pôde ser listada.
function arquivoExiste(url) {
  try { const x = new XMLHttpRequest(); x.open('HEAD', url, false); x.send(); return x.status === 200; } catch (e) { return false; }
}

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const txt = this.add.text(LARGURA / 2, ALTURA / 2, 'Carregando...', { ...FONTE, fontSize: '12px' }).setOrigin(0.5);
    this.load.on('progress', (p) => txt.setText(`Carregando... ${Math.round(p * 100)}%`));
    this.load.on('loaderror', (f) => console.warn('[Boot] arquivo não carregou:', f.key, f.src));

    this.pedidos = new Set();
    this.modelos = new Set();

    this.load.json('roster', 'data/roster.json');
    this.load.json('inimigos', 'data/inimigos.json');
    this.load.json('fases', 'data/stages/index.json');
    this.load.json('desafios', 'data/desafios.json');
    this.load.json('pacote:ui', 'data/ui/assets.json');
    this.load.json('pacote:fx', 'data/fx/assets.json');
    this.load.json('pacote:sons', 'data/audio/sons.json');
    this.load.json('golpesIndice', 'data/golpes/index.json');   // dados de golpe da Frente 4 (mesclados em Dados.personagem)

    this.load.on('filecomplete-json-roster', (k, t, d) => d.personagens.forEach((p) => this.carregarPersonagem(p.id)));
    this.load.on('filecomplete-json-inimigos', (k, t, d) => d.inimigos.forEach((id) => this.carregarPersonagem(id)));
    this.load.on('filecomplete-json-fases', (k, t, d) => d.fases.forEach((id) => this.carregarFase(id)));
    this.load.on('filecomplete-json-pacote:ui', (k, t, d) => this.carregarPacote(d));
    this.load.on('filecomplete-json-pacote:fx', (k, t, d) => this.carregarPacote(d));
    this.load.on('filecomplete-json-pacote:sons', (k, t, d) => this.carregarPacote(d));
    this.load.on('filecomplete-json-golpesIndice', (k, t, d) => (d.golpes || []).forEach((id) => this.load.json('golpes:' + id, `data/golpes/${id}.json`)));
  }

  carregarPersonagem(id) {
    if (this.pedidos.has(id)) return;
    this.pedidos.add(id);
    const chave = 'char:' + id;
    this.load.once(`filecomplete-json-${chave}`, (k, t, d) => {
      if (d.herda && !this.modelos.has(d.herda)) {
        this.modelos.add(d.herda);
        this.load.json('modelo:' + d.herda, `data/characters/_modelos/${d.herda}.json`);
      }
      // Folhas de sprite: { "<nome>": { imagem, larguraQuadro, alturaQuadro } } -> textura "<id>:<nome>"
      for (const [nome, f] of Object.entries(d.folhas || {})) {
        this.load.spritesheet(`${id}:${nome}`, f.imagem, { frameWidth: f.larguraQuadro, frameHeight: f.alturaQuadro });
      }
      if (d.retrato) this.load.image(`${id}:retrato`, d.retrato);
      this.carregarSkins(id, d);
    });
    this.load.json(chave, `data/characters/${id}.json`);
  }

  // Skins (roupas): d.skins = { "<skin>": "<pasta>" | { nome, pasta } }; a pasta é relativa a assets/characters/<id>/ e tem os mesmos nomes de arquivo.
  // Cada folha vira a textura "<id>@<skin>:<nome>". Só pede ao loader o arquivo que existe (listagem da pasta do servidor; sem listagem, HEAD
  // síncrono por arquivo), então folha ausente na skin não gera 404 no console; a anim dela cai na clássica em tempo de jogo.
  carregarSkins(id, d) {
    for (const [skin, v] of Object.entries(d.skins || {})) {
      const pasta = String((v && typeof v === 'object' ? v.pasta : v) || '').replace(/^\/+|\/+$/g, '');
      if (!pasta) continue;
      const base = `assets/characters/${id}/`;
      const caminhos = Object.entries(d.folhas || {}).map(([nome, f]) => {
        const img = String(f.imagem || '');
        const rel = img.startsWith(base) ? img.slice(base.length) : img.slice(img.lastIndexOf('/') + 1);
        return { nome, f, url: `${base}${pasta}/${rel}` };
      });
      const lista = listarPasta(`${base}${pasta}/`);
      for (const { nome, f, url } of caminhos) {
        const existe = lista ? lista.has(url.slice(url.lastIndexOf('/') + 1)) && !url.slice(base.length + pasta.length + 1).includes('/') : arquivoExiste(url);
        if (existe) this.load.spritesheet(`${id}@${skin}:${nome}`, url, { frameWidth: f.larguraQuadro, frameHeight: f.alturaQuadro });
      }
    }
  }

  carregarFase(id) {
    const chave = 'fase:' + id;
    this.load.once(`filecomplete-json-${chave}`, (k, t, d) => {
      (d.camadas || []).forEach((c, i) => { if (c.imagem) this.load.image(`${id}:camada${i}`, c.imagem); });
      if (d.miniatura) this.load.image(`${id}:miniatura`, d.miniatura);
      if (d.musica) this.load.audio(`${id}:musica`, d.musica);
    });
    this.load.json(chave, `data/stages/${id}.json`);
  }

  // Pacote genérico: { imagens: {chave: caminho}, folhas: {chave: {imagem, larguraQuadro, alturaQuadro}}, audios: {chave: caminho} }
  carregarPacote(d) {
    for (const [k, c] of Object.entries(d.imagens || {})) this.load.image(k, c);
    for (const [k, f] of Object.entries(d.folhas || {})) this.load.spritesheet(k, f.imagem, { frameWidth: f.larguraQuadro, frameHeight: f.alturaQuadro });
    for (const [k, c] of Object.entries(d.audios || {})) this.load.audio(k, c);
    for (const [k, f] of Object.entries(d.fontes || {})) this.load.bitmapFont(k, f.imagem, f.xml);  // fontes pixel (BMFont)
  }

  create() {
    this.criarAnimacoes();
    Save.carregar();

    // Atalhos de teste: ?fase=<id>&personagem=<id>  |  ?liberar=tudo
    const q = new URLSearchParams(location.search);
    if (q.get('liberar') === 'tudo') Save.liberarTudo(Dados.roster(this).map((p) => p.id));
    if (q.get('fase')) {
      this.scene.start('Stage', { faseId: q.get('fase'), personagens: [q.get('personagem') || 'naruto'] });
      return;
    }
    this.scene.start('Title');
  }

  // Animações: em data/characters/<id>.json, "animacoes": { "<nome>": { folha, quadros:[..], fps, repetir } }
  criarAnimacoes() {
    const ids = [...this.pedidos];
    for (const id of ids) {
      const def = Dados.personagem(this, id);
      for (const [nome, a] of Object.entries(def.animacoes || {})) {
        const tex = `${id}:${a.folha}`;
        if (!this.textures.exists(tex)) continue;
        this.anims.create({
          key: `${id}:${nome}`,
          frames: this.anims.generateFrameNumbers(tex, a.quadros ? { frames: a.quadros } : {}),
          frameRate: a.fps || 10,
          repeat: a.repetir ? -1 : 0,
        });
      }
      // Skins: "<id>@<skin>:<anim>" só onde a folha da skin existe (o Lutador cai na clássica nas demais)
      for (const skin of Object.keys(def.skins || {})) {
        for (const [nome, a] of Object.entries(def.animacoes || {})) {
          const tex = `${id}@${skin}:${a.folha}`;
          if (!this.textures.exists(tex)) continue;
          this.anims.create({
            key: `${id}@${skin}:${nome}`,
            frames: this.anims.generateFrameNumbers(tex, a.quadros ? { frames: a.quadros } : {}),
            frameRate: a.fps || 10,
            repeat: a.repetir ? -1 : 0,
          });
        }
      }
    }
  }
}
