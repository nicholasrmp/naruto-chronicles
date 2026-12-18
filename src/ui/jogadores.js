// FRENTE INTERFACE — co-op local de até 4 jogadores: quem está jogando, com que ninja e com que aparelho.
// Fica no registry do jogo (sobrevive a troca de cena e a recomeço). Contrato em docs/CONTRATOS.md:
//   registry 'jogadores' = [{ personagem, teclado: 'p1'|'p2'|null, pad: number|null }]   (índice = slot do jogador, 0 = 1P;
//   pad = gamepad.index do navegador). Ausente = 1 jogador (o jogo funciona como sempre).
export const MAX_JOGADORES = 4;
export const CHAVE = 'jogadores';
export const COR_JOGADOR = [0xd8362a, 0x2f7ad8, 0x3a9a3a, 0xd8a020];   // 1P vermelho, 2P azul, 3P verde, 4P dourado

export function lerJogadores(scene) {
  const l = scene.registry.get(CHAVE);
  return Array.isArray(l) && l.length > 1 ? l : null;
}

export function salvarJogadores(scene, lista) {
  if (lista && lista.length > 1) scene.registry.set(CHAVE, lista.slice(0, MAX_JOGADORES));
  else scene.registry.remove(CHAVE);
}

// Lista de personagens para iniciar a fase: os do co-op, ou só o escolhido.
export function personagensDaPartida(scene, padrao) {
  const l = lerJogadores(scene);
  return l ? l.map((j) => j.personagem) : [padrao];
}
