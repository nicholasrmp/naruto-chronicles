// FRENTE CENÁRIOS — efeitos de ambiente da fase (onda batendo na mureta, fumaça de chaminé, lanterna, pano ao vento, espuma).
// Usam as folhas de efeito "fx:<chave>" (data/fx/assets.json, importadas com tools/fx/importar_efeito.py). Sem a folha, o efeito
// simplesmente não aparece. Campo opcional "efeitos" da fase/parte (ver docs/CONTRATOS.md):
//   { "fx": "cen_lanterna", "x": 373, "y": 181 }                                  laço parado no mundo
//   { "fx": "cen_onda_mureta", "y": 172, "de": 0, "ate": 2800, "intervalo": [1.2, 3.5], "atras": "mureta" }
//        de tempos em tempos toca UMA vez num x sorteado dentro da tela (entre "de" e "ate")
//   { "fx": "cen_morcego", "y": 90, "intervalo": [9, 16], "velocidade": 55, "ondula": 8, "de": 0, "ate": 2400 }   com "velocidade" (px/s) a criatura ATRAVESSA a tela
//        (laço de voo, sentido sorteado, balançando "ondula" px) e some fora da tela; sem "velocidade" toca uma vez parada
//   "sincronizar": true → laços lado a lado tocam no mesmo quadro (água que emenda)
//   opcionais: "rolagem" (padrão 1, igual à camada onde está), "escala", "espelhar", "alfa",
//              "atras": "<nome da imagem de uma camada>" (fica logo atrás dela) · "ordemY": y (ordena com os lutadores)
import { PROF, LARGURA } from '../core/constantes.js';
import { tocarFx, temFx } from '../combat/efeitos.js';

export class EfeitosCenario {
  constructor(scene, fase) {
    this.scene = scene;
    this.lista = [];
    this.voando = [];
    const camadas = fase.camadas || [];
    for (const e of fase.efeitos || []) {
      const chave = `fx:${e.fx}`;
      if (!temFx(scene, chave)) continue;
      let depth = PROF.FUNDO + 200;                                   // na frente do cenário de fundo, atrás dos lutadores
      if (e.ordemY !== undefined) depth = PROF.LUTADORES + e.ordemY;
      else if (e.atras) {
        const i = camadas.findIndex((c) => (c.imagem || '').split('/').pop().replace('.png', '') === e.atras);
        if (i >= 0) depth = PROF.FUNDO + 1 + i - 0.5;
      }
      const op = { depth, escala: e.escala ?? 1, flipX: !!e.espelhar };
      if (e.intervalo) this.lista.push({ e, chave, op, espera: this.sortear(e.intervalo) * 0.5 });
      else {
        const spr = tocarFx(scene, chave, e.x, e.y, { ...op, laco: true });
        if (spr) { spr.setScrollFactor(e.rolagem ?? 1, 0); if (e.alfa !== undefined) spr.setAlpha(e.alfa); if (!e.sincronizar) spr.anims.setProgress(Math.random()); }
      }
    }
  }

  sortear([a, b]) { return a + Math.random() * (b - a); }

  atualizar(dt) {
    const cam = this.scene.cameras.main;
    for (const v of this.voando) {
      v.t += dt; v.spr.x += v.dir * (v.e.velocidade ?? 50) * dt; v.spr.y = v.y0 + Math.sin(v.t * 2.2) * (v.e.ondula ?? 6);
      const sx = v.spr.x - cam.scrollX * v.r;
      if (sx < -80 || sx > LARGURA + 80) v.fim = true;
    }
    this.voando = this.voando.filter((v) => { if (v.fim) v.spr.destroy(); return !v.fim; });
    for (const it of this.lista) {
      it.espera -= dt;
      if (it.espera > 0) continue;
      it.espera = this.sortear(it.e.intervalo);
      const r = it.e.rolagem ?? 1;
      const vis0 = cam.scrollX * r + 20, vis1 = cam.scrollX * r + LARGURA - 20;   // dentro da tela, no plano da camada
      const x0 = Math.max(it.e.de ?? -Infinity, vis0), x1 = Math.min(it.e.ate ?? Infinity, vis1);
      if (x1 <= x0) continue;
      if (it.e.velocidade) {
        if (this.voando.length >= 4) continue;
        const dir = Math.random() < 0.5 ? 1 : -1;                      // sentido sorteado; o sprite do jogo olha para a direita
        const spr = tocarFx(this.scene, it.chave, dir > 0 ? vis0 - 40 : vis1 + 40, it.e.y, { ...it.op, laco: true, flipX: dir < 0 });
        if (spr) { spr.setScrollFactor(r, 0); if (it.e.alfa !== undefined) spr.setAlpha(it.e.alfa); this.voando.push({ spr, dir, y0: it.e.y, t: Math.random() * 6, e: it.e, r }); }
        continue;
      }
      const spr = tocarFx(this.scene, it.chave, x0 + Math.random() * (x1 - x0), it.e.y, { ...it.op, flipX: it.e.espelhar ?? Math.random() < 0.5 });
      if (spr) { spr.setScrollFactor(r, 0); if (it.e.alfa !== undefined) spr.setAlpha(it.e.alfa); }
    }
  }
}
