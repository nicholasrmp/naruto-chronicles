// FRENTE PERSONAGENS (Frente 4) — regras de acerto compartilhadas (docs/SPEC_comandos_formas.md D5/D6). LOTE 6: resistências de chefe.
// (O "um dano por evento" do D6.2/D6.3 entra aqui no Lote 7.) Funções puras sobre o Lutador: nada aqui mexe em cache de Dados.

// D5.3. Padrão de quem é chefe (`L.chefe`). O JSON do personagem (`resistencias`, em data/golpes/<id>.json) sobrescreve chave a chave.
// Valores: "imune" · outro status (converte) · "stagger" (interrompe com `dano` de 12 quadros) · "dano" (só o dano do golpe) · { fator, maxStacks, semControle, max, limite, janela, firmeza }.
export const RESIST_CHEFE = {
  paralisia: 'lentidao', congelamento: 'lentidao', sono: 'lentidao', amarrado: 'lentidao',
  bloqueio_chakra: 'stagger', desorientacao: 'stagger',
  distracao: { fator: 0.5, semControle: true },
  veneno: { maxStacks: 2 },
  lentidao: { fator: 0.5 },
  agarre: 'imune',
  instakill: 'dano',
  atordoamento: { max: 30, limite: 3, janela: 180, firmeza: 120 },
};
export const STAGGER_QUADROS = 12;

// Resistência do alvo para `chave` (tipo de status, 'agarre', 'instakill' ou 'atordoamento'); undefined = sem resistência.
export function resistencia(alvo, chave) {
  const j = alvo?.def?.resistencias;
  if (j && Object.prototype.hasOwnProperty.call(j, chave)) return j[chave];
  return alvo?.chefe ? RESIST_CHEFE[chave] : undefined;
}

// Atordoamento que o alvo realmente sofre (quadros). Sem a chave `atordoamento`, devolve `q` intacto.
// Com ela: cada golpe atordoa no máximo `max`, e uma CADEIA de golpes (acertar de novo antes de sair do 'dano') também não passa de `max`
// no total; o `limite`-ésimo atordoamento dentro de `janela` quadros dá `firmeza` (alvo.firmezaAte) e esse golpe já não atordoa.
export function resistirAtordoamento(alvo, q) {
  const c = resistencia(alvo, 'atordoamento');
  if (!c || typeof c !== 'object') return q;
  const agora = alvo.relogio || 0;
  const emCadeia = alvo.estado === 'dano' && agora < (alvo.cadeiaFim || 0);
  if (!emCadeia) alvo.cadeiaIni = agora;
  let r = Math.max(0, Math.min(q, c.max ?? q, (c.max ?? Infinity) - (agora - alvo.cadeiaIni)));
  alvo.cadeiaFim = agora + r;
  const hist = (alvo.stunHist = (alvo.stunHist || []).filter((t) => agora - t <= (c.janela ?? 180)));
  hist.push(agora);
  if (hist.length >= (c.limite ?? 3)) {
    alvo.stunHist = [];
    alvo.firmezaAte = agora + (c.firmeza ?? 120);
    r = 0;
  }
  return r;
}

export const temFirmeza = (alvo) => (alvo.firmezaAte || 0) > (alvo.relogio || 0);

// D5.6: `contraChefe` é mesclado por cima do golpe quando o alvo é chefe. Devolve uma cópia (nunca altera o golpe do atacante).
export function comContraChefe(g, alvo) {
  if (!g?.contraChefe || !alvo?.chefe) return g;
  const { contraChefe, ...resto } = g;
  return { ...resto, ...contraChefe };
}

// D5.5: `executa: { vidaMaxima }` derrota o alvo com vida <= fração da vida máxima, salvo `instakill: "dano"`/"imune" (padrão do chefe).
export function executaAlvo(g, alvo) {
  if (!g?.executa) return false;
  const r = resistencia(alvo, 'instakill');
  if (r === 'dano' || r === 'imune') return false;
  return alvo.vida <= alvo.vidaMax * (g.executa.vidaMaxima ?? 0.25);
}

// ---------- D6.2/D6.3: um dano por evento (LOTE 7) ----------
// Cada `usarGolpe` grava `golpe.evento`; projétil, clone, explosão e invocação herdam. `receberGolpe` recusa um evento que o corpo de vida já recebeu.
// Vários acertos de um mesmo golpe são declarados por SUB-evento (`subEvento(g, 'n2')` -> "<id>:n2"). Golpe sem `evento` passa sem filtro.
let contadorEvento = 0;
export const novoEvento = () => ++contadorEvento;
export const subEvento = (g, sufixo) => (g?.evento == null ? g : { ...g, evento: `${g.evento}:${sufixo}` });
export const MEMORIA_EVENTO = 180;   // quadros que o corpo lembra de um evento

// Corpo de vida do alvo (a dupla do Lote 8 compartilha o `grupoVida`); guarda `evento -> relogio` e poda o que passou de 180 quadros.
// Devolve true se o evento é NOVO para o corpo (e o registra); false se ele já o recebeu.
export function registrarEvento(alvo, g) {
  if (g?.evento == null) return true;
  const corpo = alvo.grupoVida || alvo, agora = alvo.relogio || 0;
  const mapa = (corpo.eventosRecebidos ??= new Map());
  const t = mapa.get(g.evento);
  if (t !== undefined && agora - t <= MEMORIA_EVENTO) return false;
  if (mapa.size > 24) for (const [k, v] of mapa) if (agora - v > MEMORIA_EVENTO) mapa.delete(k);
  mapa.set(g.evento, agora);
  return true;
}
export const eventoJaRecebido = (alvo, g) => {
  if (g?.evento == null) return false;
  const t = (alvo.grupoVida || alvo).eventosRecebidos?.get(g.evento);
  return t !== undefined && (alvo.relogio || 0) - t <= MEMORIA_EVENTO;
};
