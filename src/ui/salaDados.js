// FRENTE INTERFACE — o que a sala de multiplayer lê dos dados: ninjas e missões que este jogador já abriu.
import { Dados } from '../core/Dados.js';
import { Save } from '../meta/Save.js';

export const elencoLiberado = (scene) => Dados.roster(scene).filter((p) => Save.estaLiberado(p)).map((p) => p.id);

export const fasesAbertas = (scene) => Dados.fasesIds(scene)
  .map((id) => Dados.fase(scene, id))
  .filter((f) => f && (!f.requisito?.fase || Save.faseConcluida(f.requisito.fase)));
