// Sons de luta e de fase. O que toca em cada efeito está em data/audio/sons.json ("grupos", "regras", "semVoz"):
// para trocar um som basta substituir o arquivo em assets/audio/efeitos; para mudar quando toca, editar o JSON.
import { Save } from '../meta/Save.js';
import { foraDaLuta } from './Sincronia.js';

const estados = new WeakMap();

const dados = (scene) => scene.cache.json.get('pacote:sons') || {};

function estado(scene) {
  if (!estados.has(scene)) {
    const d = dados(scene);
    estados.set(scene, {
      ultimo: new Map(),
      regras: (d.regras || []).map(([padrao, grupo, volume]) => [new RegExp(padrao), grupo, volume]),
      golpes: (d.regrasGolpes || []).map(([padrao, perfil]) => [new RegExp(padrao), perfil]),
    });
    scene.events.once('shutdown', () => estados.delete(scene));
  }
  return estados.get(scene);
}

/** Sorteios e reprodução ficam fora do RNG da luta online. op também aceita x para limitar sons fora da tela. */
export const tocarSom = foraDaLuta(function (scene, grupo, op = {}) {
  const lista = dados(scene).grupos?.[grupo];
  const volume = (op.volume ?? 0.6) * (Save.opcoes?.volumeEfeitos ?? 0.8);
  if (!lista?.length || volume <= 0 || scene.sound.locked || scene.sound.mute) return false;
  const cam = scene.cameras?.main;
  if (cam && op.x !== undefined && (op.x < cam.scrollX - 120 || op.x > cam.scrollX + cam.width + 120)) return false;
  const { ultimo } = estado(scene), agora = scene.time.now, antes = ultimo.get(grupo);
  if (antes !== undefined && agora - antes >= 0 && agora - antes < (op.intervalo ?? 80)) return false;
  const disponiveis = lista.filter((nome) => scene.cache.audio.exists(`som:${nome}`));
  if (!disponiveis.length) return false;
  const tocando = scene.sound.getAllPlaying?.().filter((som) => som.key.startsWith('som:')) || [];
  if (tocando.length >= 16) return false;
  const chave = `som:${disponiveis[Math.floor(Math.random() * disponiveis.length)]}`;
  try {
    const tocou = scene.sound.play(chave, { volume, detune: (Math.random() * 2 - 1) * (op.tom ?? 80) });
    if (tocou) ultimo.set(grupo, agora);
    return !!tocou;
  } catch (e) { return false; }   // navegador ainda sem permissão para áudio
});

/** Som que acompanha um efeito visual ("fx:..."): a primeira regra que casar com o nome decide. */
export function somDoFx(scene, chaveFx, x) {
  const { regras } = estado(scene);
  const nome = chaveFx.replace(/^fx:/, '');
  const r = regras.find(([re]) => re.test(nome));
  if (!r || !r[1]) return;
  tocarSom(scene, r[1], { volume: r[2], intervalo: 110, x });
}

/** Resolve antes de Lutador trocar o nome de exibição pela chave do comando. `sons` pode ser perfil, objeto ou false. */
export function sonsDoGolpe(scene, golpe, personagem) {
  if (golpe.sons === false) return false;
  if (golpe.sons && typeof golpe.sons === 'object') return golpe.sons;
  const d = dados(scene);
  const normalizar = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const nome = normalizar(golpe.nome || '');
  const texto = [golpe.anim, golpe.secretoId, golpe.projetil?.forma, golpe.projetil?.sprite,
    golpe.brilho?.tipo, golpe.fxAcerto, ...(golpe.fxGolpe || []).map((f) => f.chave),
    golpe.clones ? 'clones' : '', golpe.invocacao ? 'invocacao' : '']
    .filter((v) => typeof v === 'string').join(' ');
  const especificas = (d.personagens?.[personagem]?.regrasGolpes || []).map(([padrao, perfil]) => [new RegExp(padrao), perfil]);
  const regras = [...especificas, ...estado(scene).golpes];
  const perfil = golpe.sons || regras.find(([re]) => re.test(nome))?.[1] || regras.find(([re]) => re.test(normalizar(texto)))?.[1]
    || (golpe.projetil ? 'arremesso' : golpe.custoChakra || golpe.secretoId ? 'chakra' : 'fisico');
  return d.perfisGolpes?.[perfil] || d.perfisGolpes?.fisico || {};
}

function tocarFase(lutador, golpe, fase, padrao) {
  const sons = sonsDoGolpe(lutador.scene, golpe);
  if (sons === false) return false;
  const som = sons[fase] === undefined ? padrao : sons[fase];
  if (!som) return false;
  const op = typeof som === 'string' ? { grupo: som } : som;
  return tocarSom(lutador.scene, op.grupo, { x: lutador.x, ...op });
}

/** Preparação, uma vez depois de validar custo/recarga. */
export function somJutsu(lutador, golpe) {
  tocarFase(lutador, golpe, 'preparo', { grupo: 'carga_energia', volume: 0.45, intervalo: 150 });
  if (golpe.secretoId && golpe.sons !== false) tocarSom(lutador.scene, 'estrondo', { volume: 0.7, x: lutador.x });
}

/** Início ativo do ataque, inclusive no vazio. Rajadas podem chamar novamente em cada disparo. */
export function somAtaque(lutador, golpe) {
  tocarFase(lutador, golpe, 'ataque', 'corte');
}

/** Só chamado depois de confirmar um contato válido, independente da presença da folha de impacto. */
export function somAcerto(lutador, golpe, defendeu, quebrou) {
  if (golpe.soStatus || golpe.sons === false) return;
  if (defendeu || quebrou) {
    tocarSom(lutador.scene, defendeu ? 'defesa' : 'golpe_forte', { volume: 0.65, x: lutador.x });
    return;
  }
  if (!(golpe.dano > 0)) return;
  tocarFase(lutador, golpe, 'acerto', golpe.derruba || golpe.custoChakra ? 'golpe_forte' : 'golpe_leve');
}

/** Voz do próprio ninja; quem ainda não tem arquivo identificado fica somente com os efeitos. */
export const grito = foraDaLuta(function (lutador, chance = 1, volume = 0.5, tipo = 'ataque') {
  const d = dados(lutador.scene), grupo = d.vozes?.[lutador.id]?.[tipo];
  if (Math.random() > chance) return;
  if (grupo) {
    tocarSom(lutador.scene, grupo, { volume, intervalo: 650, tom: 0, x: lutador.x });
    return;
  }
  if (d.usarVozGenerica === false || d.semVoz?.includes(lutador.id)) return;
  tocarSom(lutador.scene, 'grito', { volume, intervalo: 220, tom: 140, x: lutador.x });
});
