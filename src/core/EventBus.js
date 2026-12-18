// NÚCLEO — canal de eventos entre combate, fases e interface.
// Regra: a interface (HUD) NUNCA lê objetos do combate diretamente; ela escuta estes eventos.
// Quem assina um evento numa cena deve remover a assinatura no 'shutdown' da cena.

export const bus = new Phaser.Events.EventEmitter();

export const EV = {
  JOGADOR_ENTROU: 'jogador:entrou',   // { indice, id, nome, retrato, vida, vidaMax, chakra, chakraMax }
  VIDA: 'lutador:vida',               // { equipe, indice, id, vida, vidaMax }   indice = jogador (0..3) ou -1
  CHAKRA: 'lutador:chakra',           // { indice, chakra, chakraMax }
  COMBO: 'lutador:combo',             // { indice, golpes }
  KO: 'lutador:ko',                   // { equipe, indice, id, chefe }
  CHEFE: 'fase:chefe',                // { id, nome, vida, vidaMax, grupo?, nomeGrupo? }  (início da luta de chefe; mesmo `grupo` = uma barra só)
  ONDA: 'fase:onda',                  // { numero, total }
  AVANCE: 'fase:avance',              // {}  mostrar a seta "VAI →"
  FIM: 'fase:fim',                    // { vitoria, faseId, estatisticas }
  COMANDO: 'lutador:comando',         // { indice, aberto, passos: [...] }  modo comando I+O (abrir, cada passo, fechar)
  FORMA: 'lutador:forma',             // { indice, id, nome, tempo, tempoMax, tipo: 'forma'|'amplificacao'|'secreto' }  tempo 0 apaga; tempoMax 0 (com tempo>0) = sem fim
  STATUS: 'lutador:status',           // { indice, equipe, id, status: [{ tipo, tempo, tempoMax, stacks? }] }  lista COMPLETA (vazia = limpou); só em mudança de lista/stacks/reaplicação, nunca por tick
  RECARGA: 'lutador:recarga',         // { indice, golpe, tempo, tempoMax }  recarga que começa (só jogadores)
  CONTRA: 'lutador:contra',           // { indice, equipe, lutador, atacante }  contra-ataque do Sharingan/Predição (Frente 4, Lote 12)
  DICA: 'fase:dica',                  // { texto, segundos }
  CHEFE_FUGIU: 'fase:chefeFugiu',     // { id }  o chefe foge sem morrer (Orochimaru aos 10%): a fase o conta como vencido; quem emite tira o lutador de cena
  CENARIO: 'fase:cenario',            // { nome }  dispara um evento de cenário que declara "aoEvento": nome (ex.: serpenteFundo aos 30% do Orochimaru)
};
