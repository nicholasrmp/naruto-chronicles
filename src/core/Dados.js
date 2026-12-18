// NÚCLEO — acesso aos JSON de data/ já carregados pelo BootScene.
// Personagens podem "herdar" de um modelo em data/characters/_modelos/<nome>.json:
// o JSON do personagem é mesclado por cima do modelo (objetos mesclam, listas substituem).
// Dados de GOLPE (Frente 4, 2026-12-04) ficam à parte em data/golpes/<id>.json (listados em data/golpes/index.json)
// e são mesclados por último: modelo <- data/characters/<id>.json (arte) <- data/golpes/<id>.json (combate).

const cachePersonagens = new Map();

function mesclar(base, extra) {
  if (Array.isArray(extra) || typeof extra !== 'object' || extra === null) return extra;
  const saida = { ...(typeof base === 'object' && !Array.isArray(base) ? base : {}) };
  for (const [k, v] of Object.entries(extra)) saida[k] = k in saida ? mesclar(saida[k], v) : v;
  return saida;
}

export const Dados = {
  json(scene, chave) {
    return scene.cache.json.get(chave);
  },

  roster(scene) {
    return scene.cache.json.get('roster').personagens;
  },

  fasesIds(scene) {
    return scene.cache.json.get('fases').fases;
  },

  fase(scene, id) {
    return scene.cache.json.get('fase:' + id);
  },

  desafios(scene) {
    return scene.cache.json.get('desafios').desafios;
  },

  personagem(scene, id) {
    if (cachePersonagens.has(id)) return cachePersonagens.get(id);
    const bruto = scene.cache.json.get('char:' + id);
    if (!bruto) throw new Error(`Personagem sem JSON: data/characters/${id}.json`);
    const modelo = bruto.herda ? scene.cache.json.get('modelo:' + bruto.herda) : {};
    const golpes = scene.cache.json.get('golpes:' + id);
    // carga incompleta (modelo ou golpes ainda chegando): não guarda no cache, senão o personagem fica sem atributos para sempre
    const listado = (scene.cache.json.get('golpesIndice')?.golpes || []).includes(id);
    const incompleto = (bruto.herda && !modelo) || (listado && !golpes);
    const def = mesclar(mesclar(modelo || {}, bruto), golpes || {});
    if (incompleto) { console.warn(`[Dados] ${id}: carga ainda incompleta (modelo/golpes)`); return def; }
    cachePersonagens.set(id, def);
    return def;
  },
};
