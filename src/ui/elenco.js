// FRENTE INTERFACE — elenco planejado da v0.2 (25 vagas, docs/DESIGN_v0.2.md §4).
// Quem ainda não está em data/roster.json (Frente 1) aparece na seleção como "EM BREVE" (silhueta, sem poder escolher).
// Quando o id entra no roster.json, a entrada daqui some sozinha: não é preciso mexer neste arquivo.
// A ordem é a do catálogo do design; os que já estão no roster mantêm a ordem do roster.

export const ELENCO_V02 = [
  ['naruto', 'Naruto'], ['sasuke', 'Sasuke'], ['sakura', 'Sakura'], ['iruka', 'Iruka'], ['mizuki', 'Mizuki'],
  ['kakashi', 'Kakashi'], ['zabuza', 'Zabuza'], ['haku', 'Haku'], ['gozu_meizu', 'Gōzu e Meizu'],
  ['shikamaru', 'Shikamaru'], ['choji', 'Chōji'], ['kiba', 'Kiba e Akamaru'], ['shino', 'Shino'],
  ['hinata', 'Hinata'], ['neji', 'Neji'], ['rock_lee', 'Rock Lee'], ['gaara', 'Gaara'], ['kankuro', 'Kankurō'],
  ['orochimaru', 'Orochimaru'], ['kabuto', 'Kabuto'], ['itachi', 'Itachi'], ['jiraiya', 'Jiraiya'],
  ['dosu', 'Dosu'], ['zaku', 'Zaku'], ['kin', 'Kin'],
];

// roster real + vagas "em breve" (só as que faltam). Entrada em breve: { id, nome, emBreve: true, desbloqueio: { tipo: 'embreve' } }
export function elencoCompleto(rosterReal) {
  const tem = new Set(rosterReal.map((p) => p.id));
  const faltam = ELENCO_V02
    .filter(([id]) => !tem.has(id))
    .map(([id, nome]) => ({ id, nome, emBreve: true, desbloqueio: { tipo: 'embreve' } }));
  return [...rosterReal, ...faltam];
}
