// FRENTE INTERFACE (meta) — carimbo da versão do jogo que esta tela carregou. Só entram na mesma sala telas com o
// mesmo carimbo: código ou dados diferentes fariam a luta divergir (docs/PLANO_ONLINE.md, seção 3).
// Sem passo de build: é um resumo do próprio código (os módulos que o navegador já baixou) e dos dados de luta e de fase.
let pronto = null;

async function calcular() {
  const texto = async (url) => (await fetch(url, { cache: 'no-store' })).text();
  const json = async (url) => { try { return JSON.parse(await texto(url)); } catch (e) { return {}; } };

  const codigo = performance.getEntriesByType('resource')
    .map((e) => new URL(e.name))
    .filter((u) => u.origin === location.origin && /\/src\/.+\.js$/.test(u.pathname))
    .map((u) => u.pathname.slice(u.pathname.indexOf('/src/') + 1));

  const [roster, inimigos, fases, golpes] = await Promise.all(
    ['data/roster.json', 'data/inimigos.json', 'data/stages/index.json', 'data/golpes/index.json'].map(json),
  );
  const personagens = [...(roster.personagens || []).map((p) => p.id), ...(inimigos.inimigos || [])];
  const fichas = await Promise.all(personagens.map((id) => json(`data/characters/${id}.json`)));
  const dados = [
    'data/roster.json', 'data/inimigos.json', 'data/stages/index.json', 'data/golpes/index.json', 'data/stages/objetos.json',
    ...personagens.map((id) => `data/characters/${id}.json`),
    ...fichas.filter((f) => f.herda).map((f) => `data/characters/_modelos/${f.herda}.json`),
    ...(fases.fases || []).map((id) => `data/stages/${id}.json`),
    ...(golpes.golpes || []).map((id) => `data/golpes/${id}.json`),
  ];

  const arquivos = [...new Set([...codigo, ...dados])].sort();
  const conteudos = await Promise.all(arquivos.map(texto));
  let h = 0x811c9dc5;   // FNV-1a
  arquivos.forEach((a, i) => {
    const s = `${a}\n${conteudos[i].replace(/\r\n/g, '\n')}\n`;
    for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 0x01000193);
  });
  return (h >>> 0).toString(36);
}

// calculado uma vez por tela; se falhar, tenta de novo na próxima
export function carimbo() {
  pronto ||= calcular().catch((e) => { pronto = null; throw e; });
  return pronto;
}
