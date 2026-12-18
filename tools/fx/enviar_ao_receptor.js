// Automação das frentes: manda para o receptor local (tools/fx/receptor_imagens.py) uma imagem gerada no ChatGPT ou no Gemini,
// sem passar pela janela "salvar como" do navegador do app.
// Uso (javascript_tool, na aba do gerador, com o receptor rodando):  cole este arquivo e chame
//   await ncEnviarImagem({ nome: '28. sapo.png', pasta: 'personagens', indice: -1 })
// indice: qual imagem grande da conversa (0 = primeira, -1 = última). A aba NAVEGA para a resposta do receptor
// ("ok <caminho> <bytes>" no elemento #r): depois volte para a conversa com navigate.
window.ncEnviarImagem = async function ({ nome, pasta = 'personagens', indice = -1, porta = 8097, minimo = 400 }) {
  const imgs = [...document.querySelectorAll('main img, img')].filter((im) => im.naturalWidth >= minimo && im.naturalHeight >= minimo);
  const unicas = imgs.filter((im, i) => imgs.findIndex((o) => o.src === im.src) === i);
  const im = unicas.at(indice);
  if (!im) return JSON.stringify({ erro: 'nenhuma imagem grande na página', total: unicas.length });
  const blob = await (await fetch(im.src)).blob();
  const b64 = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result.split(',')[1]); fr.readAsDataURL(blob); });
  const f = document.createElement('form');
  f.method = 'POST'; f.action = `http://127.0.0.1:${porta}/salvar`;
  for (const [k, v] of [['pasta', pasta], ['nome', nome], ['dados', b64]]) {
    const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i);
  }
  document.body.appendChild(f);
  setTimeout(() => f.submit(), 200);
  return JSON.stringify({ imagens: unicas.length, bytes: blob.size, tipo: blob.type, tamanho: `${im.naturalWidth}x${im.naturalHeight}` });
};
'ncEnviarImagem pronto';
