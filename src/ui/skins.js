// FRENTE INTERFACE — roupas (skins) de um personagem. O formato vem da ficha (Frente 1 / Frente 4):
//   "skins": { "preto": "skins/preto" }                      (id → pasta)
//   "skins": { "preto": { "nome": "Roupa preta", "pasta": "skins/preto" } }   (com nome para mostrar)
// A escolha fica em Save.skinDe(id) (null = clássica); quem monta o Lutador lê de lá.
export const NOME_CLASSICA = 'Clássica';

// [{ id: null, nome: 'Clássica' }, { id: 'preto', nome: 'Roupa preta' }, ...]; só a clássica se o ninja não tem skins.
export function listaSkins(def) {
  const out = [{ id: null, nome: NOME_CLASSICA }];
  const s = def?.skins;
  if (s && typeof s === 'object' && !Array.isArray(s)) {
    for (const [id, v] of Object.entries(s)) {
      const nome = (v && typeof v === 'object' && v.nome) || (id.charAt(0).toUpperCase() + id.slice(1).replace(/_/g, ' '));
      out.push({ id, nome });
    }
  }
  return out;
}
