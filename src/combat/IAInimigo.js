// FRENTE PERSONAGENS — IA de beat 'em up com coordenação entre inimigos. Parâmetros por inimigo em "ia" no JSON:
//   { tipo: "parado"|"agressivo", reacao: ms entre decisões, distancia: px para atacar,
//     chanceJutsu: 0..1, chanceDefesa: 0..1, maxAtacantes?: n (padrão 2) }
// Para não ficar "todo mundo igual ao mesmo tempo" (pedido do usuário, 2026-12-04):
//  - cada inimigo tem um LADO (frente/trás do alvo), uma PROFUNDIDADE e uma DISTÂNCIA DE ESPERA próprias, e um ritmo de reação próprio;
//  - só "maxAtacantes" inimigos atacam o mesmo alvo ao mesmo tempo; os outros rodeiam na distância de espera, cada um no seu lugar;
//  - entre o começo de um ataque e o próximo (de qualquer inimigo no mesmo alvo) há um intervalo mínimo aleatório;
//  - um inimigo evita repetir o golpe que outro do MESMO tipo acabou de usar; o combo tem 1 ou 2 golpes, com atraso variável;
//  - quem tem especial de projétil (ex.: arremesso de kunai) pode usá-lo de longe, alinhado na profundidade.
// Lote 22 (docs/SPEC_ia_floresta.md), tudo opcional em "ia" (sem eles nada muda):
//   repertorio: [{ golpe, dist: [min, max], alinhado?: 14, chance, recarga: s, condicao?, reposiciona?: 0.5 }]  golpes por dados, tentados antes da lógica padrão;
//       item de distância (dist[0] >= 50) pronto: com chance `reposiciona` por decisão o inimigo vai para a faixa dele (recua/chega/alinha) em vez de colar no alvo
//       condicao: "semIrmao" (par da corrente caído ou a mais de 220 px) | "alvoPreso" | "alvoLivre" | "alvoNoAr" | "vidaBaixa" | "semArmadilha" | "armadilhas<N"
//   puneControle: true   alvo preso (amarrado/paralisia...): ignora maxAtacantes e vai bater
//   recuaApos: n         quadros andando para trás depois de usar um item do repertório (atrai o jogador)
//   comboMax: n          golpes do combo de perto (padrão 2)       zigue: true   zigue-zague na profundidade ao se aproximar
//   tiroSoPronto: true   atirador que só mantém a distância de tiro enquanto o jutsu está pronto e o alvo está livre
//   chanceTiro: 0.4      (Lote 23) chance por decisão do jutsu avulso de longe (padrão 0,85 atirador / 0,45); baixa deixa o repertório variar
//   tiroExtraMax: n      (Lote 23) teto do acréscimo sorteado (-15..35) à distanciaTiro; com repertório evita ficar fora das faixas dos golpes
// Lote 23 (docs/SPEC_equipe_som.md), também opcionais:
//   custoChakra: 0..1    multiplica o custo de chakra dos golpes SÓ do inimigo (a IA não seca; o jogável ignora `ia`)
//   flanco: true         prefere o lado do alvo oposto ao de um aliado colado nele (cruza pela profundidade)
//   fogeColado: { dist (50), chance (0.5), quadros (40) }   alvo mais perto que `dist` (e alinhado): anda para trás `quadros` quadros
//   repertorio[i].recuaApos (quadros, vale por item), .recuar (true: o avanço do golpe vai para trás do alvo), .avancoAlvo (true: o avanço pára ~55 px antes dele)
//       condicao nova: "cercado" (2+ aliados do dono a menos de 100 px do alvo)
//   recargaAtaque: ms  (equilíbrio dos comuns, 2026-12-06) pausa mínima (±25%) deste inimigo entre o começo de um ataque e a próxima vez em que ele pode atacar; nesse intervalo ele rodeia/recua na distância de espera em vez de colar no alvo. Sem o campo nada muda.
//   cerebro: "irmaos"   Gōzu/Meizu: golpes em dupla coordenados (src/combat/DuplaDemonio.js)
//   cerebro: "equipe" + equipe: "som" | "chuva"   chefes em grupo com ataques coletivos (src/combat/Equipes.js)
const JANELA_ATAQUE = 900;        // ms em que um inimigo conta como "atacando" depois de começar
const MARGEM_TELA = 24;           // px: quem espera a vez fica dentro da área visível da câmera, com esta folga
const INTERVALO_MIN = 260;        // ms mínimos entre dois começos de ataque no mesmo alvo (+ sorteio)
const MEMORIA_GOLPE = 900;        // ms em que o golpe de um inimigo "bloqueia" o mesmo golpe nos outros do mesmo tipo

import { CerebroOrochimaru } from './ChefeOrochimaru.js';
import { maioresDeGolpe } from './TecnicasFloresta.js';
import { CerebroEquipe } from './Equipes.js';
import { CerebroIrmaos, irmaoPerto } from './DuplaDemonio.js';

const MAX_MAIORES = 2;   // ataques maiores (golpe com `maior: true`) ao mesmo tempo na fase
const QUADRO_MS = 1000 / 60;

export class IAInimigo {
  constructor(scene, lutador) {
    this.scene = scene;
    this.L = lutador;
    this.cfg = { tipo: 'agressivo', reacao: 450, distancia: 34, chanceJutsu: 0.1, chanceDefesa: 0.1, maxAtacantes: 2, ...(lutador.def.ia || {}) };
    // Espera até a próxima decisão, em ms de JOGO (soma do dt). Não usa scene.time.now: o relógio da cena pode saltar ou voltar
    // (tools/testes/simular.js adianta o tempo; ao voltar para o tempo real a IA ficava minutos sem decidir e seguia andando
    // na última direção, para fora da arena — pendência "IA saindo da arena" do lago_nevoa, 2026-12-03).
    this.espera = Phaser.Math.Between(200, this.cfg.reacao + 300);
    this.intencao = { dx: 0, dy: 0 };
    this.ritmo = Phaser.Math.FloatBetween(0.8, 1.25);                 // uns decidem mais rápido que outros
    this.offY = Phaser.Math.Between(-16, 16);                         // profundidade preferida em relação ao alvo
    this.distEspera = this.cfg.distancia + Phaser.Math.Between(40, 90); // onde fica rodeando quando não é a sua vez
    this.lado = 0;                                                     // -1 = à esquerda do alvo, 1 = à direita (escolhido ao chegar)
    this.atacandoAte = 0;
    this.libAtaque = 0;                                                // relógio (ms da IA) a partir do qual pode atacar de novo (ia.recargaAtaque)
    this.relogio = this.coord.relogio;                                 // ms de jogo desta IA; nasce no relógio COMUM da cena (IA nova com 0 ficava atrás da coordenação e ninguém atacava a partir da 2ª onda)
    this.tiroExtra = Phaser.Math.Between(-15, 35);                     // atirador: cada um com a sua distância de tiro
    this.recargasRep = [];                                             // relógio (ms da IA) em que cada item do repertório volta a valer
    this.recuaPend = 0; this.recuoAte = 0; this.zig = 0;
    // chefe com cérebro próprio (Lote 20): `atualizar` devolve true quando conduz; "equipe" (Lote 23): trio com ataques coletivos
    // `segundaForma: { vida 0.3, forma "selo2", curaTotal true }` (Jirōbō chefe, 2026-12-15): a vida não passa de `vida` enquanto ele não
    // se transformou; quando chega lá e fica livre, liga a forma sem tempo para acabar (com a tira de entrada) e, com `curaTotal`, volta à vida cheia.
    const sf = this.cfg.segundaForma;
    if (sf && lutador.def.transformacoes?.[sf.forma]) lutador.pisoVida = Math.max(lutador.pisoVida ?? 0, Math.ceil(lutador.vidaMax * (sf.vida ?? 0.3)));
    this.cerebro = this.cfg.cerebro === 'orochimaru' ? new CerebroOrochimaru(this) : (this.cfg.cerebro === 'equipe' || this.cfg.cerebro === 'equipeSom') ? new CerebroEquipe(this) : this.cfg.cerebro === 'irmaos' ? new CerebroIrmaos(this) : null;
  }

  // true no quadro em que o chefe vira a segunda forma (ver `segundaForma` no construtor)
  segundaFormaPronta() {
    const L = this.L, sf = this.cfg.segundaForma;
    if (!sf || this.sfFeita || L.pisoVida == null || L.vida > L.pisoVida + 0.5) return false;
    if (L.ocupado || !L.noChao || L.status?.preso) return false;
    const t = L.def.transformacoes?.[sf.forma];
    if (!t) { this.sfFeita = true; return false; }
    this.sfFeita = true;
    L.pisoVida = null;
    L.status?.limpar?.();
    L.transformar(sf.forma, { ...t, duracao: 99999 });
    if (sf.curaTotal !== false) { L.vida = L.vidaMax; L.atualizarDesgaste?.(); L.emitirVida?.(); }
    this.intencao = { dx: 0, dy: 0 };
    return true;
  }

  // Estado compartilhado da cena (um por fase): último começo de ataque por alvo e último golpe por tipo de inimigo.
  get coord() {
    const s = this.scene;
    if (!s.__iaCoord) s.__iaCoord = { ultimoAtaque: new Map(), golpePorTipo: new Map(), relogio: 0 };
    return s.__iaCoord;
  }

  outras() { return (this.scene.ias || []).filter((ia) => ia !== this && ia.L?.vivo); }

  escolherLado(alvo) {
    // vai para o lado com menos inimigos; empate = o lado em que já está
    let esq = 0, dir = 0;
    for (const ia of this.outras()) if (ia.lado < 0) esq++; else if (ia.lado > 0) dir++;
    const meu = Math.sign(this.L.x - alvo.x) || 1;
    this.lado = esq === dir ? meu : (esq < dir ? -1 : 1);
  }

  atacantesNoAlvo(alvo) {
    const c = this.coord;
    return this.outras().filter((ia) => ia.alvoAtual === alvo && ia.atacandoAte > c.relogio).length;
  }

  podeComecarAtaque(alvo) {
    const c = this.coord;
    if (this.cfg.recargaAtaque && this.relogio < this.libAtaque) return false;   // ainda na pausa entre ataques deste inimigo
    const ult = c.ultimoAtaque.get(alvo);
    if (ult && ult.ate > c.relogio) return false;                      // outro acabou de começar: espera o intervalo
    if (this.cfg.puneControle && alvo?.status?.preso) return true;     // alvo preso: aproveita a abertura, sem o limite de atacantes
    return this.atacantesNoAlvo(alvo) < this.cfg.maxAtacantes;
  }

  // Condições nomeadas do repertório (ver cabeçalho).
  condicaoOk(cond, alvo) {
    if (!cond) return true;
    const L = this.L, s = alvo?.status, vivas = L.projeteis.filter((p) => p.armadilha && p.vivo).length;
    if (cond === 'alvoPreso') return !!s && (s.preso || s.tem('lentidao'));
    if (cond === 'alvoLivre') return !!s && !s.preso && !(s.imuneControle > 0);   // sem outro controle ativo nem imunidade de controle (SPEC §0)
    if (cond === 'alvoNoAr') return (alvo.z ?? 0) > 8;
    if (cond === 'vidaBaixa') return L.vida / L.vidaMax <= 0.4;
    if (cond === 'semArmadilha') return vivas === 0;
    if (cond === 'semIrmao') return !irmaoPerto(L);   // Gōzu/Meizu: individuais só com o irmão caído ou longe (DuplaDemonio.js)
    if (cond === 'cercado') return this.outras().filter((ia) => Math.hypot(ia.L.x - alvo.x, (ia.L.y - alvo.y) * 2.2) < 100).length >= 2;   // 2+ aliados em volta do alvo
    const m = /^armadilhas<(\d+)$/.exec(cond);
    return m ? vivas < Number(m[1]) : true;
  }

  // O golpe do slot prende (status de controle)? Com o alvo já preso (ou imune a controle) a IA não o gasta.
  golpePrende(slot) {
    const st = this.L.def.golpes?.[slot]?.status, l = st ? (Array.isArray(st) ? st : [st]) : [];
    return l.some((x) => ['amarrado', 'paralisia', 'enterrado', 'congelamento', 'sono'].includes(x.tipo));
  }
  evitaPreso(slot, alvo) { return this.golpePrende(slot) && !this.condicaoOk('alvoLivre', alvo); }

  // O item i do repertório está liberado agora (recarga própria, golpe pronto, condição, controle e limite de ataques maiores)? Não olha distância nem sorteio.
  itemPronto(i, alvo) {
    const L = this.L, it = this.cfg.repertorio[i];
    if (this.recargasRep[i] > this.relogio || this.reservados?.has(it.golpe)) return false;   // `reservados` (Lote 23): o coordenador da equipe guarda o golpe para o ataque coletivo
    if (!L.podeUsar(it.golpe) || !this.condicaoOk(it.condicao, alvo) || this.evitaPreso(it.golpe, alvo)) return false;
    return !(L.def.golpes[it.golpe]?.maior && maioresDeGolpe(this.scene, L) >= MAX_MAIORES);
  }

  // Reposicionamento por repertório: com um golpe de DISTÂNCIA (dist[0] >= 50) pronto, o inimigo vai para a faixa dele (recua se está perto demais,
  // chega se está longe, alinha a profundidade) em vez de colar no alvo; `reposiciona` (0..1, padrão 0.5) é a chance por decisão. Devolve true se mexeu.
  reposicionar(alvo, dx, dy) {
    const L = this.L, rep = this.cfg.repertorio;
    const i = rep.findIndex((it, k) => it.dist[0] >= 50 && it.reposiciona !== 0 && this.itemPronto(k, alvo));
    if (i < 0 || Math.random() >= (rep[i].reposiciona ?? 0.5)) return false;
    const it = rep[i], adx = Math.abs(dx), mid = (it.dist[0] + it.dist[1]) / 2;
    let vx = 0;
    if (adx < it.dist[0] + 8) {   // perto demais: anda de costas (sem sair da tela)
      const cam = this.scene.cameras?.main, rec = -Math.sign(dx || 1);
      const saindo = cam && (L.x + rec * 20 < cam.scrollX + MARGEM_TELA || L.x + rec * 20 > cam.scrollX + cam.width - MARGEM_TELA);
      vx = saindo ? 0 : rec;
    } else if (adx > it.dist[1] - 8) vx = Math.sign(dx);
    this.intencao = { dx: vx, dy: Math.abs(dy) > Math.min(4, (it.alinhado ?? 14) / 3) ? Math.sign(dy) : 0 };
    return true;
  }

  // Variantes do avanço de um golpe (Lote 23): `recuar` = o avanço vai para trás do alvo (a IA olha para ele; `avancoDir` do golpe é absoluto), `avancoAlvo` = o avanço
  // pára ~55 px antes do alvo. Devolve o golpe alterado (cópia), null (sem variante) ou false (a variante não cabe: recuar para fora da tela).
  variante(it, dx) {
    const L = this.L, g = L.def.golpes[it.golpe];
    if (!g || !(it.recuar || it.avancoAlvo)) return null;
    if (it.recuar) {
      const dir = -Math.sign(dx || 1), alc = g.avanco ?? 0, cam = this.scene.cameras?.main, destino = L.x + dir * alc;
      if (cam && (destino < cam.scrollX + MARGEM_TELA || destino > cam.scrollX + cam.width - MARGEM_TELA)) return false;
      return { ...g, avancoDir: dir, avancoExato: true };
    }
    return { ...g, avancoDir: Math.sign(dx) || L.olhar, avancoExato: true, avanco: Math.max(40, Math.min(g.avanco ?? 0, Math.abs(dx) - 55)) };
  }

  // Flanco (ia.flanco): com um aliado colado no alvo (< 70 px) do mesmo lado em que estou, vai para o lado oposto, contornando pela profundidade. true se mexeu.
  flanquear(alvo) {
    const L = this.L;
    const amigo = this.outras().find((ia) => Math.abs(ia.L.x - alvo.x) < 70 && Math.abs(ia.L.y - alvo.y) < 16);
    if (!amigo) return false;
    const ladoAmigo = Math.sign(amigo.L.x - alvo.x) || 1, meu = Math.sign(L.x - alvo.x) || this.lado || 1;
    this.lado = -ladoAmigo;
    if (meu !== ladoAmigo) return false;                            // já estou do lado oposto
    const cam = this.scene.cameras?.main, destX = alvo.x - ladoAmigo * Math.max(this.cfg.distancia + 70, 110);
    if (cam && (destX < cam.scrollX + MARGEM_TELA || destX > cam.scrollX + cam.width - MARGEM_TELA)) return false;   // o lado oposto não cabe na tela
    const cruzando = Math.abs(L.x - alvo.x) < 70, destY = alvo.y + (cruzando ? (this.offY >= 0 ? 34 : -34) : 0);
    this.intencao = { dx: Math.abs(destX - L.x) > 6 ? Math.sign(destX - L.x) : 0, dy: Math.abs(destY - L.y) > 4 ? Math.sign(destY - L.y) : 0 };
    return true;
  }

  // Repertório por dados (ia.repertorio): devolve true se usou um golpe neste quadro de decisão.
  usarRepertorio(alvo, dx, dy, minhaVez) {
    const L = this.L, rep = this.cfg.repertorio;
    if (!minhaVez || L.ocupado || L.status.preso) return false;
    for (let i = 0; i < rep.length; i++) {
      const it = rep[i], adx = Math.abs(dx);
      if (adx < it.dist[0] || adx > it.dist[1] || Math.abs(dy) > (it.alinhado ?? 14)) continue;
      if (!this.itemPronto(i, alvo)) continue;
      if (Math.random() >= (it.chance ?? 1)) continue;
      L.olhar = Math.sign(dx) || L.olhar;
      const over = this.variante(it, dx);
      if (over === false) continue;
      this.intencao = { dx: 0, dy: 0 };
      if (!L.usarGolpe(it.golpe, over)) continue;
      this.recargasRep[i] = this.relogio + (it.recarga ?? 0) * 1000;
      this.marcarAtaque(alvo, it.golpe, it.dist[0] >= 80);
      const ra = it.recuaApos ?? this.cfg.recuaApos;
      if (ra) this.recuaPend = ra;
      return true;
    }
    return false;
  }

  marcarAtaque(alvo, golpe, deLonge = false) {
    const c = this.coord;
    // arremesso de longe ocupa pouco a "vez": não deixa quem luta de perto esperando enquanto o projétil voa
    this.atacandoAte = c.relogio + (deLonge ? 250 : JANELA_ATAQUE);
    if (this.cfg.recargaAtaque) this.libAtaque = this.relogio + this.cfg.recargaAtaque * Phaser.Math.FloatBetween(0.75, 1.25);
    c.ultimoAtaque.set(alvo, { ate: c.relogio + (deLonge ? 160 : INTERVALO_MIN + Phaser.Math.Between(0, 260)) });
    c.golpePorTipo.set(this.L.def.id, { golpe, ate: c.relogio + MEMORIA_GOLPE });
  }

  golpeBloqueado(nome) {
    const g = this.coord.golpePorTipo.get(this.L.def.id);
    return !!g && g.golpe === nome && g.ate > this.coord.relogio;
  }

  temProjetil() { return !!this.L.def.golpes?.jutsu?.projetil; }

  atualizar(dt, jogadores) {
    const L = this.L;
    if (!L.vivo || this.cfg.tipo === 'parado') return;
    const c = this.coord;
    // relógio comum da coordenação = o maior relógio entre as IAs (cada uma soma o próprio dt; não depende do contador de quadros
    // do Phaser, que não anda quando o jogo é avançado com game.step)
    this.relogio += dt * 1000;
    if (this.relogio > c.relogio) c.relogio = this.relogio;
    // Mushi Bunshin do Shino (2026-12-13): o clone-isca (`isca` na lista projeteis do jogador) entra como alvo dos inimigos comuns (chefe com cérebro ignora)
    const iscas = this.cerebro ? [] : jogadores.flatMap((j) => (j.projeteis || []).filter((p) => p.isca && p.vivo));
    const alvo = [...jogadores.filter((j) => j.vivo && !(j.hengeAte > j.relogio)), ...iscas].sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0];
    this.alvoAtual = alvo;
    const conduz = this.cerebro ? this.cerebro.atualizar(dt, alvo) : false;
    if (this.segundaFormaPronta()) return;
    if (L.removido) return;
    if (!alvo) { L.mover(0, 0, false, dt); return; }
    if (!this.lado) this.escolherLado(alvo);

    this.espera -= dt * 1000;
    if (this.espera <= 0 && !conduz) {
      this.espera = this.cfg.reacao * this.ritmo * Phaser.Math.FloatBetween(0.7, 1.3);
      this.decidir(alvo);
      if (L.status.tem('desorientacao') && Math.random() < 0.5) this.intencao = { ...this.intencao, dx: -this.intencao.dx, dy: -this.intencao.dy };   // 50% das decisões invertidas
    }
    if (this.recuaPend && L.estado !== 'golpe') { this.recuoAte = this.relogio + this.recuaPend * QUADRO_MS; this.recuaPend = 0; }   // recuaApos: começa quando o golpe acaba
    const recuando = this.relogio < this.recuoAte && !L.ocupado && !L.status.preso;
    if (recuando) {
      const cam = this.scene.cameras?.main, rec = -Math.sign(alvo.x - L.x || 1);
      const saindo = cam && (L.x + rec * 20 < cam.scrollX + MARGEM_TELA || L.x + rec * 20 > cam.scrollX + cam.width - MARGEM_TELA);
      this.intencao = { dx: saindo ? 0 : rec, dy: 0 };
    }
    L.mover(this.intencao.dx, this.intencao.dy, false, dt);
    if (recuando) L.olhar = Math.sign(alvo.x - L.x) || L.olhar;   // anda de costas, olhando para o alvo
    else if (!this.intencao.dx && !(this.cerebro && L.ocupado)) L.olhar = Math.sign(alvo.x - L.x) || L.olhar;
  }

  decidir(alvo) {
    const L = this.L;
    const dx = alvo.x - L.x, dy = alvo.y - L.y;
    const minhaVez = this.podeComecarAtaque(alvo);
    const perto = Math.abs(dx) < this.cfg.distancia + 6 && Math.abs(dy) < 10;
    L.olhar = Math.sign(dx) || L.olhar;

    if (this.cfg.repertorio && this.usarRepertorio(alvo, dx, dy, minhaVez)) return;   // Lote 22: golpes por dados antes da lógica padrão
    const fc = this.cfg.fogeColado;   // Lote 23: o atirador colado anda para trás um pouco (se couber na tela)
    if (fc && !L.ocupado && !L.status.preso && Math.abs(dx) < (fc.dist ?? 50) && Math.abs(dy) < 18 && Math.random() < (fc.chance ?? 0.5)) { this.recuaPend = fc.quadros ?? 40; return; }
    if (this.cfg.flanco && !L.ocupado && this.flanquear(alvo)) return;   // Lote 23: contorna para o lado oposto ao do aliado colado
    if (this.cfg.repertorio && minhaVez && !this.cfg.distanciaTiro && !L.ocupado && !alvo.status?.preso && this.reposicionar(alvo, dx, dy)) return;

    // de longe: quem tem projétil arremessa se estiver alinhado na profundidade (atirador: quase sempre que pode)
    // `tiroSoPronto` (aranha): só mantém a distância de tiro com o jutsu pronto e o alvo livre; senão luta de perto
    const tiro = this.cfg.tiroSoPronto && (!L.podeUsar('jutsu') || this.evitaPreso('jutsu', alvo) || alvo.status?.preso) ? 0 : this.cfg.distanciaTiro;
    if (!perto && minhaVez && this.temProjetil() && !this.evitaPreso('jutsu', alvo) && Math.abs(dx) > 70 && Math.abs(dx) < (tiro ? tiro + 110 : 240) && Math.abs(dy) < 12
        && L.podeUsar('jutsu') && !this.reservados?.has('jutsu') && !this.golpeBloqueado('jutsu') && Math.random() < (this.cfg.chanceTiro ?? (tiro ? 0.85 : 0.45))) {
      this.intencao = { dx: 0, dy: 0 };
      L.jutsu(); this.marcarAtaque(alvo, 'jutsu', true);
      return;
    }

    // atirador (ia.distanciaTiro): fica longe, alinhado na profundidade do alvo; se o alvo chega perto, ora recua, ora luta
    if (tiro && !(perto && minhaVez && Math.random() < 0.5)) {
      // lugar de tiro: a "tiro" px do alvo, no lado em que está; se esse lugar cai fora da tela, vai para o outro lado
      const cam = this.scene.cameras?.main;
      const x0 = cam ? cam.scrollX + 30 : -Infinity, x1 = cam ? cam.scrollX + cam.width - 30 : Infinity;
      const dist = tiro + Math.min(this.tiroExtra, this.cfg.tiroExtraMax ?? 99);   // `ia.tiroExtraMax` (Lote 23): limita o acréscimo sorteado para o atirador ficar dentro das faixas do repertório
      const dentro = (x) => x >= x0 && x <= x1;
      // lugar já tomado por outro atirador (não ficam um em cima do outro)
      const ocupado = (x) => this.outras().some((ia) => ia.destTiro && ia.alvoAtual === alvo && Math.abs(ia.destTiro - x) < 46);
      let lado = Math.sign(L.x - alvo.x) || this.lado;
      let destX = alvo.x + lado * dist;
      if (!dentro(destX) || ocupado(destX)) {
        const outro = alvo.x - lado * dist;
        if (dentro(outro) && !ocupado(outro)) { lado = -lado; destX = outro; }
        else {
          if (ocupado(destX)) destX += lado * 56 * (dentro(destX + lado * 56) ? 1 : -1.6);
          destX = Phaser.Math.Clamp(destX, x0, x1);
        }
      }
      this.lado = lado; this.destTiro = destX;
      const ddx = destX - L.x;
      const vx = Math.abs(ddx) > 24 ? Math.sign(ddx) : 0;
      // trocando de lado: contorna o alvo pela profundidade em vez de passar por dentro dele
      const cruzando = vx && Math.sign(alvo.x - L.x) === vx && Math.abs(dx) < 70;
      const destinoY = alvo.y + (cruzando ? (this.offY >= 0 ? 34 : -34) : (this.offY >= 0 ? 5 : -5));
      this.intencao = { dx: vx, dy: Math.abs(destinoY - L.y) > 4 ? Math.sign(destinoY - L.y) : 0 };
      if (!vx) L.olhar = Math.sign(dx) || L.olhar;
      return;
    }

    if (perto && minhaVez) {
      this.intencao = { dx: 0, dy: 0 };
      const r = Math.random();
      if (r < this.cfg.chanceDefesa) { L.defender(true); this.scene.time.delayedCall(300 + Phaser.Math.Between(0, 250), () => L.defender(false)); return; }
      const querJutsu = r < this.cfg.chanceDefesa + this.cfg.chanceJutsu && L.podeUsar('jutsu');
      if (querJutsu && !this.golpeBloqueado('jutsu')) { L.jutsu(); this.marcarAtaque(alvo, 'jutsu'); return; }
      // combo: se outro do mesmo tipo acabou de abrir com o golpe 1, este abre... esperando um pouco (não espelha o outro)
      const combo = this.golpeBloqueado('combo');
      const max = this.cfg.comboMax ?? 2, golpes = Math.random() < 0.4 ? 1 : Phaser.Math.Between(2, Math.max(2, max));
      const atraso = Phaser.Math.Between(0, combo ? 260 : 80);
      this.scene.time.delayedCall(atraso, () => {
        if (!L.vivo) return;
        L.atacar();
        let t = 0;
        for (let k = 1; k < golpes; k++) this.scene.time.delayedCall(t += Phaser.Math.Between(150, 260), () => L.vivo && L.atacar());
      });
      this.marcarAtaque(alvo, 'combo');
      return;
    }

    if (perto && !minhaVez) {
      // já está colado mas não é a vez: recua para a distância de espera, no seu lado (sem sair da tela)
      const camR = this.scene.cameras?.main, recuo = -Math.sign(dx || 1);
      const saindo = camR && (L.x + recuo * 20 < camR.scrollX + MARGEM_TELA || L.x + recuo * 20 > camR.scrollX + camR.width - MARGEM_TELA);
      this.intencao = { dx: saindo ? 0 : recuo, dy: Math.abs(dy) < 6 ? (Math.random() < 0.5 ? -1 : 1) : 0 };
      return;
    }

    // aproximar: na sua vez, encosta no seu lado; fora da vez, fica rodeando na distância de espera
    const dist = minhaVez ? this.cfg.distancia : this.distEspera;
    // na vez de atacar, chega pelo lado em que já está (não atravessa o alvo); esperando, fica no seu lado (equilibra os dois lados)
    const lado = minhaVez ? (Math.sign(L.x - alvo.x) || this.lado) : this.lado;
    let destinoX = alvo.x + lado * dist;
    // quem espera (ou chega) a vez fica DENTRO da tela (margem 24 px): se o lugar cai fora da câmera (jogador encostado na borda),
    // troca de lado; se nenhum lado cabe, prende o destino à área visível (nunca fica parado fora da vista)
    const cam = this.scene.cameras?.main;
    if (cam) {
      const v0 = cam.scrollX + MARGEM_TELA, v1 = cam.scrollX + cam.width - MARGEM_TELA;
      if (destinoX < v0 || destinoX > v1) {
        const outro = alvo.x - lado * dist;
        destinoX = outro >= v0 && outro <= v1 ? outro : Phaser.Math.Clamp(destinoX, v0, v1);
        if (destinoX === outro) this.lado = -lado;
      }
    }
    // na vez de atacar: se outro atacante já está no mesmo lado e na mesma faixa, usa uma faixa vizinha (ainda dentro do alcance)
    let faixa = 0;
    if (minhaVez) {
      const ocupada = this.outras().some((ia) => ia.atacandoAte > this.coord.relogio && Math.sign(ia.L.x - alvo.x) === lado
        && Math.abs(ia.L.y - alvo.y) < 5);
      if (ocupada) faixa = this.offY >= 0 ? 7 : -7;
    }
    let destinoY = alvo.y + (minhaVez ? faixa : this.offY);
    if (this.cfg.zigue && Math.abs(dx) > this.cfg.distancia + 70) {   // zigue-zague na profundidade (centopeia) só na aproximação longa: alterna o lado a cada decisão; perto, alinha
      this.zig = this.zig > 0 ? -18 : 18; destinoY = alvo.y + this.zig;
      const ch = this.scene.chao; if (ch) destinoY = Phaser.Math.Clamp(destinoY, ch.yMin, ch.yMax);
    }
    this.intencao = {
      dx: Math.abs(destinoX - L.x) > 6 ? Math.sign(destinoX - L.x) : 0,
      dy: Math.abs(destinoY - L.y) > 4 ? Math.sign(destinoY - L.y) : 0,
    };
    // rodeando e já no lugar: às vezes dá um passo para variar (não fica estátua)
    if (!minhaVez && !this.intencao.dx && !this.intencao.dy && Math.random() < 0.3) {
      this.intencao = { dx: Math.random() < 0.5 ? -1 : 1, dy: 0 };
      this.offY = Phaser.Math.Between(-16, 16);
    }
  }
}
