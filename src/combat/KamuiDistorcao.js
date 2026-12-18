// FRENTE PERSONAGENS — distorção em espiral do Kamui (Kakashi): PostFXPipeline "swirl" aplicado na câmera principal (WebGL).
// O próprio cenário num círculo em volta do alvo é torcido (ângulo += força·(1−d/raio)² dentro do raio), escurece para o centro e termina num ponto preto.
// Uso (TecnicasKakashi.Vortice): `ligarDistorcao(scene)` devolve um controle (ou null sem WebGL); `ajustarDistorcao(ctl, {x, y, raio, forca, giro})` a cada quadro
// (x, y em coordenadas do MUNDO; aqui viram pixels de tela com scroll/zoom da câmera); `desligarDistorcao(ctl)` tira o pipeline da câmera. Só um por câmera: o último vale.
const NOME = 'KamuiSwirl';

const FRAG = `
precision mediump float;
uniform sampler2D uMainSampler;
uniform vec2 uCentro;   // uv do centro (v de baixo para cima)
uniform vec2 uRes;      // tamanho da tela em pixels
uniform float uRaio;    // raio em pixels (0 = desligado)
uniform float uForca;   // ângulo máximo no centro, em radianos
uniform float uGiro;    // rotação extra animada
varying vec2 outTexCoord;
void main() {
  vec2 p = (outTexCoord - uCentro) * uRes;
  float d = length(p);
  vec2 uv = outTexCoord;
  float t = 0.0;
  if (uRaio > 0.5 && d < uRaio) {
    t = 1.0 - d / uRaio;
    float a = uForca * t * t + uGiro * t;
    float c = cos(a), s = sin(a);
    uv = uCentro + vec2(c * p.x - s * p.y, s * p.x + c * p.y) / uRes;
  }
  vec4 col = texture2D(uMainSampler, uv);
  if (t > 0.0) {
    col.rgb *= 1.0 - 0.6 * t * t;                                       // escurece para o centro
    col.rgb += vec3(0.30, 0.06, 0.42) * t * (1.0 - t) * 1.6;            // borda roxa do espaço torcido
    float miolo = 1.0 - smoothstep(uRaio * 0.06, uRaio * 0.17, d);      // ponto preto
    col.rgb = mix(col.rgb, vec3(0.0), miolo);
  }
  gl_FragColor = col;
}
`;

let Classe = null;
function classePipeline() {
  if (Classe) return Classe;
  Classe = class KamuiSwirlPipeline extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
    constructor(game) {
      super({ game, name: NOME, fragShader: FRAG });
      this.px = 0; this.py = 0; this.raio = 0; this.forca = 0; this.giro = 0;
    }

    onPreRender() {
      const w = this.renderer.width, h = this.renderer.height;
      this.set2f('uCentro', this.px / w, 1 - this.py / h);
      this.set2f('uRes', w, h);
      this.set1f('uRaio', this.raio);
      this.set1f('uForca', this.forca);
      this.set1f('uGiro', this.giro);
    }
  };
  return Classe;
}

export function temWebGL(scene) { return scene.game.renderer?.type === Phaser.WEBGL && !!scene.game.renderer.pipelines?.addPostPipeline; }

export function ligarDistorcao(scene) {
  if (!temWebGL(scene)) return null;
  try {
    const pipes = scene.game.renderer.pipelines;
    if (!pipes.postPipelineClasses?.has(NOME)) pipes.addPostPipeline(NOME, classePipeline());
    const cam = scene.cameras.main;
    cam.removePostPipeline(NOME);
    cam.setPostPipeline(NOME);
    const pipe = [].concat(cam.getPostPipeline(NOME))[0];
    if (!pipe) return null;
    const ctl = { cam, pipe, scene, ativo: true, aoFim: null };
    cam.__kamuiCtl = ctl;
    ctl.aoFim = () => desligarDistorcao(ctl);
    scene.events.once('shutdown', ctl.aoFim);
    return ctl;
  } catch (e) { console.warn('[Kamui] distorção indisponível:', e.message); return null; }
}

/** x, y no mundo; raio em px de tela; forca em radianos; giro = rotação extra. Só o controle mais recente da câmera desenha. */
export function ajustarDistorcao(ctl, { x, y, raio, forca, giro = 0 }) {
  if (!ctl?.ativo || ctl.cam.__kamuiCtl !== ctl) return;
  const cam = ctl.cam, v = cam.worldView, p = ctl.pipe;
  p.px = (x - v.x) * cam.zoom + cam.x; p.py = (y - v.y) * cam.zoom + cam.y;
  p.raio = raio * cam.zoom; p.forca = forca; p.giro = giro;
}

export function desligarDistorcao(ctl) {
  if (!ctl?.ativo) return;
  ctl.ativo = false;
  try { ctl.scene.events.off('shutdown', ctl.aoFim); } catch (e) { /* cena já destruída */ }
  if (ctl.cam.__kamuiCtl === ctl) {
    ctl.cam.__kamuiCtl = null;
    try { ctl.cam.removePostPipeline(NOME); } catch (e) { /* câmera já destruída */ }
  }
}
