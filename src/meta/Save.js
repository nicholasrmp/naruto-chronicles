// FRENTE INTERFACE (meta) — progresso do jogador no localStorage.
// Outras frentes só LEEM daqui (ex.: personagem liberado?). Quem escreve: ResultsScene, ShopScene, Desbloqueios.
// Todo save tem `versao`. Mudou o formato? Aumente VERSAO_ATUAL e acrescente o passo em MIGRACOES.

const CHAVE = 'naruto-chronicles-save';
// Padrão de "reduzir movimento" vem do sistema operacional (prefers-reduced-motion).
const prefereMenosMovimento = () => { try { return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const CHAVE_CORROMPIDO = 'naruto-chronicles-save:corrompido';
export const VERSAO_ATUAL = 2;

const NOVO = () => ({
  versao: VERSAO_ATUAL,
  ryo: 0,
  liberados: [],          // ids de personagens desbloqueados (os "inicial" não precisam estar aqui)
  apelido: '',            // nome mostrado nas salas de multiplayer
  fases: {},              // { <faseId>: { concluida, melhorRank, melhorTempo } }
  desafios: {},           // { <desafioId>: true }
  skins: {},              // { <personagemId>: <skinId> } roupa escolhida na seleção (ausente = clássica)
  conta: {},              // só deste aparelho (src/meta/Conta.js): { email, revisao } da conta que guarda o progresso
  totais: { inimigos: 0, fasesConcluidas: 0, ryoGanho: 0, partidas: 0 },
  opcoes: { volumeMusica: 0.7, volumeEfeitos: 0.8, tremorTela: true, reduzirMovimento: prefereMenosMovimento(), margemTela: 0 },
});

// Passos de migração: MIGRACOES[n] leva o formato n -> n+1.
const MIGRACOES = {
  1: (d) => {
    d.totais = { ...(d.totais || {}), partidas: d.totais?.partidas ?? d.totais?.fasesConcluidas ?? 0 };
    d.opcoes = { ...(d.opcoes || {}), tremorTela: d.opcoes?.tremorTela ?? true };
    return d;
  },
};

const ehObjeto = (v) => v && typeof v === 'object' && !Array.isArray(v);

// Mescla profunda: pega o que existe em `origem` com o MESMO tipo do padrão; o resto fica com o padrão.
function mesclar(padrao, origem) {
  if (!ehObjeto(origem)) return padrao;
  const saida = Array.isArray(padrao) ? [] : { ...padrao };
  for (const k of Object.keys(origem)) {
    const p = padrao[k]; const v = origem[k];
    if (ehObjeto(p) && Object.keys(p).length) saida[k] = mesclar(p, v);
    else if (p === undefined) saida[k] = v;                              // chave livre (ex.: ids em fases/desafios)
    else if (Array.isArray(p)) saida[k] = Array.isArray(v) ? v : p;
    else if (typeof p === typeof v) saida[k] = v;
  }
  return saida;
}

const limitar01 = (v, padrao) => (typeof v === 'number' && isFinite(v) ? Math.min(1, Math.max(0, v)) : padrao);

// Leva um save de qualquer versão antiga ao formato atual, sem perder Ryō/liberados/fases/desafios.
export function migrar(antigo) {
  let d = ehObjeto(antigo) ? JSON.parse(JSON.stringify(antigo)) : {};
  let v = Number.isInteger(d.versao) && d.versao >= 1 ? d.versao : 1;
  while (v < VERSAO_ATUAL) { if (MIGRACOES[v]) d = MIGRACOES[v](d); v++; }
  const novo = mesclar(NOVO(), d);
  novo.versao = VERSAO_ATUAL;
  if (!(novo.ryo >= 0)) novo.ryo = 0;
  novo.opcoes.volumeMusica = limitar01(novo.opcoes.volumeMusica, 0.7);
  novo.opcoes.volumeEfeitos = limitar01(novo.opcoes.volumeEfeitos, 0.8);
  novo.opcoes.tremorTela = !!novo.opcoes.tremorTela;
  novo.opcoes.reduzirMovimento = !!novo.opcoes.reduzirMovimento;
  novo.opcoes.margemTela = Math.min(0.1, limitar01(novo.opcoes.margemTela, 0));
  return novo;
}

let dados = NOVO();

export const Save = {
  carregar() {
    let txt = null;
    try { txt = localStorage.getItem(CHAVE); } catch (e) { console.warn('[Save] localStorage indisponível', e); }
    if (!txt) { dados = NOVO(); this.carregado = true; return dados; }
    try {
      const lido = JSON.parse(txt);
      if (!ehObjeto(lido)) throw new Error('save não é um objeto');
      const versaoLida = lido.versao;
      dados = migrar(lido);
      if (versaoLida !== VERSAO_ATUAL) { console.info(`[Save] migrado v${versaoLida ?? 1} -> v${VERSAO_ATUAL}`); this.gravar(); }
    } catch (e) {
      console.warn('[Save] save corrompido: guardando cópia e começando do zero', e);
      try { localStorage.setItem(CHAVE_CORROMPIDO, txt); } catch (e2) { /* sem espaço: segue sem a cópia */ }
      dados = NOVO();
    }
    this.carregado = true;
    return dados;
  },
  // `silencioso`: não avisa a conta (Conta.js grava o próprio registro sem disparar um envio).
  gravar(silencioso = false) {
    try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) { console.warn('[Save] não gravou', e); }
    if (!silencioso) { try { this.aoGravar?.(); } catch (e) { console.warn('[Save] aoGravar', e); } }
  },
  carregado: false,   // true depois de Save.carregar() (a Conta espera por isso para comparar com o servidor)
  aoGravar: null,   // gancho: Conta.js agenda o envio do progresso quando há conta
  apagar() { dados = NOVO(); this.gravar(); },
  get dados() { return dados; },

  // ---- Progresso na conta: tudo menos o que é só deste aparelho (opções e o registro da conta) ----
  paraConta() {
    const { opcoes, conta, ...resto } = dados;
    return JSON.parse(JSON.stringify(resto));
  },
  // Troca o progresso local pelo que veio da conta, mantendo as opções e o registro da conta deste aparelho.
  deConta(progresso) {
    const novo = migrar({ ...progresso, opcoes: dados.opcoes, conta: dados.conta });
    dados = novo;
    this.gravar(true);
  },
  // Sem nada jogado ainda? (nenhum Ryō, ninja, missão, desafio ou partida)
  vazio(d = dados) {
    return !d.ryo && !(d.liberados || []).length && !Object.keys(d.fases || {}).length
      && !Object.keys(d.desafios || {}).length && !(d.totais?.partidas) && !(d.totais?.inimigos);
  },
  get conta() { return dados.conta || {}; },
  definirConta(c) { dados.conta = c || {}; this.gravar(true); },

  // ---- Opções (volumeMusica 0..1, volumeEfeitos 0..1, tremorTela bool, reduzirMovimento bool, margemTela 0..0.1) ----
  get opcoes() { return dados.opcoes; },
  definirOpcao(chave, valor) {
    const padrao = NOVO().opcoes;
    if (!(chave in padrao)) { console.warn('[Save] opção desconhecida:', chave); return false; }
    dados.opcoes[chave] = typeof padrao[chave] === 'boolean' ? !!valor : limitar01(valor, padrao[chave]);
    if (chave === 'margemTela') dados.opcoes.margemTela = Math.min(0.1, dados.opcoes.margemTela);
    this.gravar();
    return true;
  },

  get ryo() { return dados.ryo; },
  ganharRyo(qtd) { dados.ryo += qtd; dados.totais.ryoGanho += qtd; this.gravar(); },
  gastarRyo(qtd) {
    if (dados.ryo < qtd) return false;
    dados.ryo -= qtd; this.gravar(); return true;
  },

  // Roupa (skin) escolhida de um personagem: id da skin (ex.: 'preto') ou null = clássica. O núcleo/combate lê por aqui.
  skinDe(id) { return dados.skins?.[id] || null; },
  definirSkin(id, skin) {
    if (!dados.skins) dados.skins = {};
    if (skin) dados.skins[id] = skin; else delete dados.skins[id];
    this.gravar();
  },

  estaLiberado(entradaRoster) {
    return entradaRoster.desbloqueio?.tipo === 'inicial' || dados.liberados.includes(entradaRoster.id);
  },
  liberar(id) {
    if (!dados.liberados.includes(id)) { dados.liberados.push(id); this.gravar(); return true; }
    return false;
  },
  liberarTudo(ids) { ids.forEach((id) => { if (!dados.liberados.includes(id)) dados.liberados.push(id); }); this.gravar(); },

  // Chamado a cada VITÓRIA. Conta também `totais.partidas` (missões concluídas, repetições incluídas).
  registrarFase(faseId, rank, tempo) {
    const ordem = ['C', 'B', 'A', 'S'];
    const atual = dados.fases[faseId] || {};
    const primeira = !atual.concluida;
    dados.fases[faseId] = {
      concluida: true,
      melhorRank: !atual.melhorRank || ordem.indexOf(rank) > ordem.indexOf(atual.melhorRank) ? rank : atual.melhorRank,
      melhorTempo: atual.melhorTempo ? Math.min(atual.melhorTempo, tempo) : tempo,
    };
    if (primeira) dados.totais.fasesConcluidas++;
    dados.totais.partidas++;
    this.gravar();
    return primeira;
  },
  faseConcluida(faseId) { return !!dados.fases[faseId]?.concluida; },
  somarInimigos(n) { dados.totais.inimigos += n; this.gravar(); },

  desafioFeito(id) { return !!dados.desafios[id]; },
  marcarDesafio(id) { dados.desafios[id] = true; this.gravar(); },
};
