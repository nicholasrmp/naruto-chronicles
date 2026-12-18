// FRENTE PERSONAGENS — clones das sombras (Kage Bunshin) e invocações parecidas.
// Golpe com o campo "clones": { quantidade, velocidade, duracao (quadros 60 Hz), anim, profundidade, alcance }.
// Cada clone nasce numa nuvem de fumaça ao lado do dono, corre para a frente tocando "anim" (padrão "corrida_ataque")
// e acerta uma vez cada alvo no caminho com o dano/derruba/pausa do próprio golpe; no fim some em fumaça.
// Os clones entram na lista "projeteis" do Lutador (mesma interface: atualizar, vivo, destruir).
//
// modo "cerco" (Combo Uzumaki): { modo: "cerco", quantidade, anim: "ataque3", acertoEm (quadros após surgir), duracao,
//   distancia (px do alvo), alcanceBusca (px à frente do dono para achar o alvo), golpe: { dano, derruba, atordoamento, ... } }
//   Os clones surgem dos dois lados do inimigo mais próximo à frente, viram para ele e tocam "anim" uma vez; acertam no
//   quadro "acertoEm" com os campos de "golpe" por cima do golpe do dono (ex.: atordoar sem derrubar, para o dono finalizar).
//   "embaixo": true -> um clone só nasce NA posição do alvo (Clone Subterrâneo): sobe do chão e acerta ali (use golpe.lanca para lançar para cima).
//
// modo "lutar" (Clone das Sombras, pedido do usuário em 2026-12-03: "os clones do naruto devem permanecer no campo por 10s"):
//   { modo: "lutar", quantidade, investida (quadros da corrida inicial, como antes), duracao (quadros no campo: 600 = 10 s),
//     velocidade (da investida), passo (px/s andando), alcanceBusca (px), golpeLuta: { dano, atordoamento, ... }, maxVivos }
//   Depois da investida cada clone procura o inimigo vivo mais próximo, anda até ficar na frente dele e solta ataque1 → ataque2 → ataque3
//   (tempos dos golpes do dono; acerta no tique "inicio" de cada um, com "golpeLuta" por cima). Sem inimigo por perto, fica atrás do dono.
//   Não leva golpe (os inimigos não o enxergam). Some em fumaça ao fim de "duracao" ou se o dono cair. Ninguém fica com mais de
//   "maxVivos" (padrão 6) clones lutando: os mais velhos estouram primeiro.
import { PROF, QPS } from '../core/constantes.js';
import { tocarFx } from './efeitos.js';
import { novoEvento, subEvento } from './Acertos.js';

const LARGURA_CORPO = 24;

export class CloneSombra {
  /**
   * @param {Lutador} dono
   * @param {object} golpe  golpe em execução (com o campo clones)
   * @param {object} op     { x, y, atraso (quadros até aparecer) }
   */
  constructor(dono, golpe, op) {
    const c = golpe.clones || {};
    this.dono = dono; this.golpe = golpe; this.scene = dono.scene;
    this.x = op.x; this.y = op.y; this.z = 0;
    this.olhar = dono.olhar || 1;
    this.vel = c.velocidade ?? 240;
    this.vida = c.duracao ?? 36;          // quadros correndo
    this.atraso = op.atraso ?? 0;
    this.alcanceY = c.profundidade ?? 16;
    this.alcanceX = c.alcance ?? 30;      // da frente do clone (px)
    this.acertou = new Set();
    this.vivo = true;
    this.anim = c.anim || 'corrida_ataque';
    this.sprite = null;
    // "golpe" dos clones por cima do golpe do dono (ex.: atordoar sem derrubar). D6.3: cada clone é um sub-evento (:c<i>): dois clones acertam o mesmo alvo.
    this.golpe = subEvento({ ...golpe, ...(c.golpe || {}) }, 'c' + (op.i ?? op.slot ?? 0));
    this.entidade = true;                              // D6.1: some com o dono
    this.cerco = c.modo === 'cerco';
    this.embaixo = !!c.embaixo;
    this.semClone = !!c.semClone;                      // Garra Subterrânea: sai a garra do chão, sem desenhar um clone
    this.fxChave = c.fx ? `fx:${c.fx}` : null;         // folha da garra (âncora na base, nasce no pé do alvo); sem ela, retângulo provisório
    // Clones de água (Kisame, 2026-12-14): `tinta` (cor 0xRRGGBB do sprite), `alpha`, `fxSurge` / `fxEstouro` (folha "fx:..." no lugar da fumaça ao nascer / estourar)
    this.tinta = c.tinta ?? null; this.alphaClone = c.alpha ?? 1; this.fxSurge = c.fxSurge || null; this.fxEstouro = c.fxEstouro || null;
    // Ukon separado (Sakon Selo 2, 2026-12-15): `anims: { parado, andar, correr }` troca as tiras de andar/esperar; `animDoGolpe: true` toca a
    // tira do próprio golpe (`ataqueN.anim` da forma) em vez de resolver `ataqueN`. Assim o clone usa as tiras selo2_* do dono.
    this.mapaAnims = c.anims || null; this.animDoGolpe = !!c.animDoGolpe;
    this.lutar = c.modo === 'lutar';
    if (this.lutar) {
      this.investida = c.investida ?? 30;               // corrida inicial (acerta quem estiver no caminho, como antes)
      this.vida = c.duracao ?? 600;                     // tempo total no campo
      this.passo = c.passo ?? (dono.def.atributos?.velocidade ?? 100) * 1.1;
      this.alcanceBusca = c.alcanceBusca ?? 280;
      this.golpeLuta = c.golpeLuta || {};
      this.slot = op.slot ?? 0;
      this.atingivel = !!c.atingivel;                   // D6.5: um golpe inimigo o estoura (a StageScene o passa como alvo extra dos inimigos)
      if (this.atingivel) this.equipe = dono.equipe;
      this.nGolpe = 0; this.ataque = null; this.espera = 0; this.animAtual = null; this.alvo = null;
    }
    if (this.cerco) {
      this.vel = 0;
      this.alvo = op.alvo || null;
      if (op.olhar) this.olhar = op.olhar;
      this.acertoEm = c.acertoEm ?? 10;
      this.vivido = 0;
      if (this.semClone) {                              // Garra Subterrânea: tempos em quadros do GOLPE (a forma acelera com velAtaque): acompanha a tira do dono
        const v = dono.velAtq?.() ?? dono.def.buffs?.velAtaque ?? 1;   // inclui a surdez (Lote 16)
        this.atraso /= v; this.acertoEm /= v; this.vida /= v;
      }
    }
  }

  nascer() {
    const s = this.scene, id = this.dono.id;
    if (this.embaixo && this.cerco && this.alvo?.vivo) {   // nasce depois do `atraso`: o pé do alvo de agora (ele pode ter andado)
      const ch = s.chao; this.x = this.alvo.x; this.y = ch ? Phaser.Math.Clamp(this.alvo.y, ch.yMin, ch.yMax) : this.alvo.y;
    }
    const fxGarra = this.semClone && this.fxChave ? tocarFx(s, this.fxChave, this.x, this.y + 1, { ancora: 'base', depth: PROF.LUTADORES + this.y + 0.5 }) : null;
    if (fxGarra) { this.sprite = fxGarra; return; }
    if (this.fxSurge) { if (!tocarFx(s, this.fxSurge, this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1, flipX: this.olhar < 0 })) this.dono.fumaca(this.x, this.y - 22); }
    else if (!(this.embaixo && tocarFx(s, 'fx:terra', this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1 }))) this.dono.fumaca(this.x, this.y - 22);
    const chave = `${id}:${this.anim}`;
    if (this.semClone) {                               // ARTE: garra provisória (retângulo) até haver a folha
      this.sprite = s.add.rectangle(this.x, this.y, 10, 38, 0xc4281a).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    } else if (s.anims.exists(chave)) {
      this.sprite = s.add.sprite(this.x, this.y, s.anims.get(chave).frames[0].textureKey)
        .setOrigin(this.dono.def.desenho?.origemX ?? 0.5, this.dono.def.desenho?.origemY ?? 1);
      this.sprite.play(this.cerco ? chave : { key: chave, repeat: -1 });
      this.sprite.setFlipX(this.olhar < 0 ? !this.dono.def.desenho?.olhaEsquerda : !!this.dono.def.desenho?.olhaEsquerda);
      if (this.tinta != null) this.sprite.setTint(this.tinta);
      if (this.alphaClone !== 1) this.sprite.setAlpha(this.alphaClone);
    } else {
      // sem sprite: retângulo na cor do dono
      const cor = Phaser.Display.Color.HexStringToColor(this.dono.def.cor || '#ff8c1a').color;
      this.sprite = s.add.rectangle(this.x, this.y, 22, 54, cor, 0.85).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    }
  }

  atualizar(dt, alvos) {
    if (!this.vivo) return;
    const q = dt * QPS;
    if (this.atraso > 0) { this.atraso -= q; if (this.atraso <= 0) this.nascer(); return; }
    if (!this.sprite) this.nascer();
    if (this.lutar) {
      this.vida -= q;
      if (this.vida <= 0 || !this.dono.vivo) { this.estourar(); this.destruir(); return; }
      if (this.investida > 0) { this.investida -= q; this.x += this.olhar * this.vel * dt; this.acertarFrente(alvos); }
      else this.lutarQuadro(q, dt, alvos);
      this.posicionar();
      return;
    }
    this.x += this.olhar * this.vel * dt;
    this.vida -= q;

    if (this.cerco) {
      // acerta uma vez, no quadro do golpe, o alvo do cerco (ou quem estiver ao alcance)
      const antes = this.vivido; this.vivido += q;
      if (antes < this.acertoEm && this.vivido >= this.acertoEm) {
        const lista = this.alvo ? [this.alvo] : alvos;
        for (const alvo of lista) {
          if (!alvo.vivo || Math.abs(alvo.x - this.x) > this.alcanceX + LARGURA_CORPO || Math.abs(alvo.y - this.y) > this.alcanceY + 6) continue;
          const atacante = { x: this.x, y: this.y, z: 0, olhar: this.olhar, def: this.dono.def, equipe: this.dono.equipe, id: this.dono.id };
          const r = alvo.receberGolpe(atacante, this.golpe);
          if (r && r !== 'kawarimi') this.dono.contarAcerto?.(this.golpe, alvo);
          break;
        }
      }
      if (this.vida <= 0) { if (!this.semClone) this.estourar(); this.destruir(); return; }
      if (this.sprite.active) this.sprite.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y + (this.fxChave ? 0.5 : 0));
      return;
    }

    // acerta quem estiver logo à frente
    const frente = this.x + this.olhar * this.alcanceX;
    const min = Math.min(this.x, frente), max = Math.max(this.x, frente);
    for (const alvo of alvos) {
      if (!alvo.vivo || this.acertou.has(alvo)) continue;
      const sobrepoe = alvo.x + LARGURA_CORPO / 2 > min && alvo.x - LARGURA_CORPO / 2 < max
        && Math.abs(alvo.y - this.y) <= this.alcanceY && (alvo.z ?? 0) <= 60;
      if (!sobrepoe) continue;
      const atacante = { x: this.x, y: this.y, z: 0, olhar: this.olhar, def: this.dono.def, equipe: this.dono.equipe, id: this.dono.id };
      const r = alvo.receberGolpe(atacante, this.golpe);
      if (!r) continue;
      this.acertou.add(alvo);
      if (r === 'kawarimi') continue;
      this.dono.contarAcerto?.(this.golpe, alvo);
    }

    if (this.vida <= 0) { this.estourar(); this.destruir(); return; }
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y);
  }

  // Investida: acerta uma vez cada alvo que estiver logo à frente (o mesmo que o clone corredor faz).
  acertarFrente(alvos) {
    const frente = this.x + this.olhar * this.alcanceX;
    const min = Math.min(this.x, frente), max = Math.max(this.x, frente);
    for (const alvo of alvos) {
      if (!alvo.vivo || this.acertou.has(alvo) || alvo.equipe === this.dono.equipe) continue;
      if (!(alvo.x + LARGURA_CORPO / 2 > min && alvo.x - LARGURA_CORPO / 2 < max && Math.abs(alvo.y - this.y) <= this.alcanceY && (alvo.z ?? 0) <= 60)) continue;
      const r = alvo.receberGolpe(this.atacante(), this.golpe);
      if (!r) continue;
      this.acertou.add(alvo);
      if (r !== 'kawarimi') this.dono.contarAcerto?.(this.golpe, alvo);
    }
  }

  // D6.5: clone `lutar` com `atingivel` leva 1 golpe e estoura (o golpe é consumido: devolve true, sem dano nem empurrão).
  receberGolpe() {
    if (!this.atingivel || !this.vivo || !this.sprite) return false;
    this.estourar(); this.destruir();
    return true;
  }

  atacante() { return { x: this.x, y: this.y, z: 0, olhar: this.olhar, def: this.dono.def, equipe: this.dono.equipe, id: this.dono.id }; }

  tocarAnim(nome, laco, animGolpe) {
    if (this.animAtual === nome && laco) return;
    this.animAtual = nome;
    const k = animGolpe ?? this.mapaAnims?.[nome], kk = k && this.dono.ak?.(k);
    const chave = kk && this.scene.anims.exists(kk) ? kk : this.dono.resolverAnim?.(nome);
    if (chave && this.sprite?.play) this.sprite.play(laco ? { key: chave, repeat: -1 } : chave);
  }

  // Um quadro de luta: termina o golpe em andamento, ou anda até o inimigo e golpeia, ou acompanha o dono.
  lutarQuadro(q, dt, alvos) {
    const d = this.dono;
    if (this.ataque) {
      const at = this.ataque; at.q += q;
      if (!at.acertou && at.q >= at.inicio) {
        at.acertou = true;
        const a = this.alvo;
        const dist = a ? (a.x - this.x) * this.olhar : 999;
        if (a?.vivo && dist >= -4 && dist <= at.alcance && Math.abs(a.y - this.y) <= 14 && (a.z ?? 0) < 50) {
          const r = a.receberGolpe(this.atacante(), at.golpe);
          if (r && r !== 'kawarimi') d.contarAcerto?.(at.golpe, a);
        }
      }
      if (at.q >= at.total) { this.ataque = null; this.espera = at.n === 2 ? 26 : 6; this.tocarAnim('parado', true); }
      return;
    }
    if (this.espera > 0) { this.espera -= q; return; }
    // alvo: o inimigo vivo mais próximo (mantém o atual enquanto ele viver e estiver perto)
    const valido = (a) => a?.vivo && a !== d && a.equipe !== d.equipe && typeof a.receberGolpe === 'function' && !a.removido
      && Math.abs(a.x - this.x) <= this.alcanceBusca && (a.z ?? 0) < 80;
    if (!valido(this.alvo)) {
      this.alvo = alvos.filter(valido).sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0] || null;
      // cerca: clones de número par ficam do lado em que chegaram, os ímpares dão a volta para o outro lado do inimigo
      if (this.alvo) { const lado = Math.sign(this.x - this.alvo.x) || 1; this.lado = this.slot % 2 ? -lado : lado; }
    }
    const ch = this.scene.chao, [lo, hi] = d.limitesX?.() ?? [-Infinity, Infinity];
    let px, py;
    if (this.alvo) {
      const lado = this.lado ?? (Math.sign(this.x - this.alvo.x) || 1);
      px = this.alvo.x + lado * (30 + 6 * Math.floor(this.slot / 2)); py = this.alvo.y + (this.slot % 2 ? 4 : -4);
    } else {
      px = d.x - (d.olhar || 1) * (30 + 14 * this.slot); py = d.y + (this.slot % 2 ? 10 : -10);
    }
    px = Phaser.Math.Clamp(px, lo, hi); if (ch) py = Phaser.Math.Clamp(py, ch.yMin, ch.yMax);
    const dx = px - this.x, dy = py - this.y, perto = Math.abs(dx) <= 4 && Math.abs(dy) <= 4;
    if (this.alvo && perto && (this.alvo.z ?? 0) < 50) {          // na posição: golpeia (ataque1 → ataque2 → ataque3)
      this.olhar = Math.sign(this.alvo.x - this.x) || this.olhar;
      const n = this.nGolpe++ % 3, nome = `ataque${n + 1}`, gd = d.def.golpes?.[nome] || {};
      const golpe = { ...gd, ...this.golpeLuta, nome: `clone_${nome}`, evento: novoEvento(), derruba: n === 2 ? (this.golpeLuta.derrubaNoFim ?? true) : false };
      this.ataque = { n, q: 0, acertou: false, inicio: gd.inicio ?? 8, total: (gd.inicio ?? 8) + (gd.ativo ?? 6) + (gd.recuperacao ?? 6),
        alcance: (gd.caixa?.x ?? 10) + (gd.caixa?.largura ?? 40), golpe };
      this.tocarAnim(nome, false, this.animDoGolpe ? gd.anim : undefined);
      return;
    }
    if (perto) { this.tocarAnim('parado', true); if (!this.alvo) this.olhar = d.olhar || this.olhar; return; }
    const longe = Math.abs(dx) > 110, v = this.passo * (longe ? 1.8 : 1) * dt;
    const dist = Math.hypot(dx, dy * 1.6) || 1;
    this.x += Phaser.Math.Clamp(dx, -v, v) * Math.min(1, Math.abs(dx) / dist * 1.4);
    this.y += Phaser.Math.Clamp(dy, -v * 0.6, v * 0.6);
    if (Math.abs(dx) > 2) this.olhar = Math.sign(dx);
    this.tocarAnim(longe ? 'correr' : 'andar', true);
  }

  posicionar() {
    if (!this.sprite) return;
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + this.y);
    if (this.sprite.setFlipX) this.sprite.setFlipX(this.olhar < 0 ? !this.dono.def.desenho?.olhaEsquerda : !!this.dono.def.desenho?.olhaEsquerda);
  }

  /** Fim do clone: folha "fx:clone_estouro" (se existir) ou a fumaça padrão. */
  estourar() {
    if (this.fxEstouro && tocarFx(this.scene, this.fxEstouro, this.x, this.y + 2, { ancora: 'base', depth: PROF.LUTADORES + this.y + 1 })) return;
    if (!tocarFx(this.scene, 'fx:clone_estouro', this.x, this.y - 22, { depth: PROF.LUTADORES + this.y + 1 })) this.dono.fumaca(this.x, this.y - 22);
  }

  destruir() {
    this.vivo = false;
    this.sprite?.destroy();
    this.sprite = null;
  }
}

// Ajudante visual (campo "ajudante" do golpe: { anim, x, ate }): um sprite do próprio personagem surge em fumaça à FRENTE do dono,
// virado para ele, tocando "anim" (fallback pelo FALLBACK_ANIM), e some no quadro "ate" do golpe (padrão inicio - 4) ou se o golpe
// for interrompido. Só visual (sem colisão). Ex.: o clone que ajuda a formar o Rasengan.
export class AjudanteVisual {
  constructor(dono, golpe) {
    const a = golpe.ajudante;
    this.dono = dono; this.golpe = golpe; this.scene = dono.scene; this.ajudante = true;
    this.dx = a.x ?? 26;
    this.ate = a.ate ?? Math.max(1, golpe.inicio - 4);
    this.vivo = true; this.sprite = null; this.dir = -dono.olhar;
    this.x = dono.x + dono.olhar * this.dx; this.y = dono.y;
    const chave = dono.resolverAnim(a.anim || 'rasengan_ajuda');
    const d = dono.def.desenho || {};
    if (chave) {
      this.sprite = this.scene.add.sprite(this.x, this.y, this.scene.anims.get(chave).frames[0].textureKey).setOrigin(d.origemX ?? 0.5, d.origemY ?? 1).setScale(d.escala ?? 1);
      this.sprite.play(chave);
    } else {
      const cor = Phaser.Display.Color.HexStringToColor(dono.def.cor || '#ff8c1a').color;
      this.sprite = this.scene.add.rectangle(this.x, this.y, 22, 54, cor, 0.85).setOrigin(0.5, 1).setStrokeStyle(1, 0x000000);
    }
    dono.fumaca(this.x, this.y - 22, { depth: PROF.LUTADORES + dono.y - 0.5, escala: 0.8 });   // atrás dos dois: a carga do golpe continua legível
    this.posicionar();
  }

  posicionar() {
    const d = this.dono, s = this.sprite, esq = !!d.def.desenho?.olhaEsquerda;
    this.x = d.x + d.olhar * this.dx; this.y = d.y - d.z;
    s.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(PROF.LUTADORES + d.y - 0.1);
    if (s.setFlipX) s.setFlipX(this.dir < 0 ? !esq : esq);
  }

  atualizar() {
    if (!this.vivo) return;
    const d = this.dono;
    if (d.removido || d.estado !== 'golpe' || d.golpe !== this.golpe || d.quadros >= this.ate) { this.estourar(); this.destruir(); return; }
    this.posicionar();
  }

  estourar() {
    if (!this.sprite) return;
    const depth = PROF.LUTADORES + this.dono.y - 0.5;                    // atrás do dono, que sai correndo por cima
    if (!tocarFx(this.scene, 'fx:clone_estouro', this.x, this.y - 22, { depth })) this.dono.fumaca(this.x, this.y - 22, { depth, escala: 0.8 });
  }

  destruir() { this.vivo = false; this.sprite?.destroy(); this.sprite = null; }
}
