// FRENTE PERSONAGENS — teclado e controle (gamepad) -> comandos do Lutador.
// Correr: tocar a mesma direção duas vezes em até 250 ms (como no LF2/NTSD).
// Sequências estilo NTSD: buffer de entradas; Defesa -> Frente|Baixo|Cima -> Ataque|Pulo chama o golpe "sequencia*" do personagem.
// Ataque e Pulo juntos (até 3 quadros) = golpe "especial". Defesa correndo = Shunshin. Pulo nos 6 primeiros quadros do dano = Kawarimi.
// Controle (mapeamento "standard", lido direto de navigator.getGamepads(), igual à interface em src/ui/controle.js):
//   A/✕ (0) = ataque | B/○ (1) = pulo | X/□ (2) = jutsu | Y/△ (3) = especial | LB/RB/LT (4–6) segurado = defesa | RT (7) = chakra
//   direcional (12–15) ou analógico esquerdo = mover; START (9) é da pausa (Hud) e não é lido aqui.
//   P1 usa o 1º controle conectado, P2 o 2º. Teclado e controle valem juntos.
// Pulo durante a queda (derrubado, ainda no ar) = recuperação no ar.
// Chakra (O / RT): liga e desliga a carga; Defesa+Chakra (acorde I+O) abre o MODO COMANDO: direções e L viram passos e
// `L.modos.ativar(id)` liga a amplificação/forma/secreto cujo `passos` bate (docs/SPEC_comandos_formas.md D2).
import { CONTROLES } from '../core/constantes.js';
import { bus, EV } from '../core/EventBus.js';

const JANELA_CORRIDA = 250;
export const JANELA_ACORDE = 3;      // quadros entre O e I (ou I e O) para valer o acorde I+O
export const JANELA_COMANDO = 20;    // quadros sem passo novo para o comando I+O estourar (def.comandos.janela troca)
const JANELA_SEQUENCIA = 25;   // quadros (60 Hz) máximos entre cada entrada da sequência
const TAMANHO_BUFFER = 12;
const ZONA_MORTA = 0.5;        // analógico
export const BOTOES_CONTROLE = { ataque: [0], pulo: [1], jutsu: [2], especial: [3], defesa: [4, 5, 6], chakra: [7] };
const DPAD = { cima: 12, baixo: 13, esquerda: 14, direita: 15 };
const ACOES = ['cima', 'baixo', 'esquerda', 'direita', 'ataque', 'pulo', 'jutsu', 'defesa', 'especial', 'chakra'];

// Mapa sequência -> nome do golpe no JSON. "frente" é relativo para onde o lutador olha. `passos` termina em 'ataque' ou 'pulo'
// (quando termina em 'pulo' e casa, o personagem NÃO pula). Só dispara se o personagem tem o golpe no JSON.
export const SEQUENCIAS = [
  { golpe: 'sequencia',             passos: ['defesa', 'frente', 'ataque'], ativa: true },
  { golpe: 'sequencia_pulo',        passos: ['defesa', 'frente', 'pulo'],   ativa: true },
  { golpe: 'sequencia_baixo',       passos: ['defesa', 'baixo', 'ataque'],  ativa: true },
  { golpe: 'sequencia_baixo_pulo',  passos: ['defesa', 'baixo', 'pulo'],    ativa: true },
  { golpe: 'sequencia_cima',        passos: ['defesa', 'cima', 'ataque'],   ativa: true },
  { golpe: 'sequencia_cima_pulo',   passos: ['defesa', 'cima', 'pulo'],     ativa: true },
];
const JANELA_JUNTOS = 3;       // quadros entre Ataque e Pulo para valer o "especial"

export class ControleJogador {
  constructor(scene, lutador, perfil = 'p1') {
    this.scene = scene;
    this.lutador = lutador;
    // Co-op de até 4 (2026-12-11, contrato da Frente 3): `registry 'jogadores'[indice]` = { teclado: 'p1'|'p2'|null, pad: gamepad.index|null }.
    // Com a entrada, usa só o aparelho do slot (null = nenhum); sem registro, como antes (1P = teclado 1 + 1º controle, 2P = teclado 2 + 2º controle).
    const ent = scene.registry?.get?.('jogadores')?.[lutador.indice];
    this.slot = ent || null;
    const mapa = ent ? (ent.teclado ? CONTROLES[ent.teclado] : null) : CONTROLES[perfil];
    this.k = {};
    for (const acao of ACOES) this.k[acao] = mapa?.[acao] != null ? scene.input.keyboard.addKey(mapa[acao]) : { isDown: false, _justDown: false };
    this.correndo = false;
    this.ultimoToque = { dir: 0, t: 0 };
    this.quadro = 0;        // relógio em quadros de 60 Hz
    this.buffer = [];       // [{ tipo, q }] entradas recentes (defesa, frente, tras, cima, baixo, ataque, pulo)
    this.indicePad = perfil === 'p2' ? 1 : 0;
    this.padAntes = null;   // estado do controle no quadro anterior
    this.padTravado = null; // ações que já estavam apertadas quando a luta começou (só valem depois de soltas)
    this.seg = {};          // estado unificado (teclado OU controle) deste quadro: { acao: true/false }
    this.qAtaque = -999; this.qPulo = -999;   // quando Ataque e Pulo foram apertados por último (Ataque+Pulo = especial)
    this.cmd = null; this.qChakra = -999;           // modo comando I+O: { passos, q, olhar } enquanto aberto; quando o O foi apertado
    this.agarrando = false; this.dirIgnorada = 0;   // direção já segurada quando agarrou (não conta como "direção + Ataque")
  }

  // Lê o controle deste jogador; null se não houver.
  lerControle() {
    const todos = navigator.getGamepads ? [...navigator.getGamepads()] : [];
    const pad = this.slot ? (this.slot.pad != null ? todos[this.slot.pad] : null) : todos.filter((p) => p && p.connected)[this.indicePad];
    if (pad && !pad.connected) return null;
    if (!pad) return null;
    const b = (i) => !!(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.5));
    const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
    const e = {};
    for (const [acao, lista] of Object.entries(BOTOES_CONTROLE)) e[acao] = lista.some(b);
    e.cima = b(DPAD.cima) || ay < -ZONA_MORTA;
    e.baixo = b(DPAD.baixo) || ay > ZONA_MORTA;
    e.esquerda = b(DPAD.esquerda) || ax < -ZONA_MORTA;
    e.direita = b(DPAD.direita) || ax > ZONA_MORTA;
    return e;
  }

  registrar(tipo) {
    this.buffer.push({ tipo, q: this.quadro });
    if (this.buffer.length > TAMANHO_BUFFER) this.buffer.shift();
  }

  // O Ataque apertado há pouco ainda é só o 1º golpe (nada acertado): dá para trocá-lo pelo especial.
  ataqueRecente(L) {
    return (L.golpe?.nome === 'ataque1' || L.golpe?.nome === 'corrida') && L.quadros <= JANELA_JUNTOS + 1 && L.acertou.size === 0;
  }

  // ---- Modo comando I+O (D2) ----
  // Fecha o modo comando (buffer das sequências zerado) e avisa a interface.
  fecharComando() {
    if (!this.cmd) return;
    const passos = this.cmd.passos;
    this.cmd = null; this.buffer.length = 0;
    bus.emit(EV.COMANDO, { indice: this.lutador.indice, aberto: false, passos });
  }

  // Abre/atualiza o modo comando. Devolve true enquanto ele consome o quadro (o resto do `atualizar` não roda).
  atualizarComando(jd, s, dt) {
    const L = this.lutador;
    if (!this.cmd) {
      if (jd.chakra && !s.defesa) this.qChakra = this.quadro;
      // acorde: O com I segurado, ou I até JANELA_ACORDE quadros depois de O
      const acorde = (jd.chakra && s.defesa) || (jd.defesa && this.quadro - this.qChakra <= JANELA_ACORDE);
      if (!acorde) return false;
      const livre = L.noChao && ['parado', 'andar', 'correr', 'frear', 'defesa', 'carregar'].includes(L.estado);
      if (!livre || !L.modos.comandos().length) return false;
      if (L.estado === 'carregar') L.carregar(false);   // a carga recém-ligada pelo O é desfeita
      this.cmd = { passos: [], q: this.quadro, olhar: L.olhar };
      this.qChakra = -999; this.buffer.length = 0; this.correndo = false;
      bus.emit(EV.COMANDO, { indice: L.indice, aberto: true, passos: [] });
      L.defender(s.defesa); L.mover(0, 0, false, dt);
      return true;
    }
    // levar golpe (estado ocupado), pular ou sair do chão fecha o modo; Ataque/Pulo/Especial fecham e valem no mesmo quadro
    if (L.ocupado || !L.noChao || L.estado === 'montado') { this.fecharComando(); return false; }
    if (jd.ataque || jd.pulo || jd.especial) { this.fecharComando(); return false; }
    const c = this.cmd, lista = L.modos.comandos();
    const passos = [];   // frente/trás relativos a `olhar`, travado na abertura (D2.3)
    if (jd.cima) passos.push('cima');
    if (jd.baixo) passos.push('baixo');
    if (jd.direita) passos.push(c.olhar > 0 ? 'frente' : 'tras');
    if (jd.esquerda) passos.push(c.olhar > 0 ? 'tras' : 'frente');
    if (jd.jutsu) passos.push('jutsu');
    const casa = (cmd) => c.passos.every((p, i) => cmd.passos[i] === p);
    for (const p of passos) {
      c.passos.push(p); c.q = this.quadro;
      bus.emit(EV.COMANDO, { indice: L.indice, aberto: true, passos: c.passos.slice() });
      const cands = lista.filter(casa);
      const exato = cands.find((m) => m.passos.length === c.passos.length);
      if (!cands.length) { this.fecharComando(); break; }                      // ninguém começa assim: cancela, nada dispara
      if (exato && cands.length === 1) { this.fecharComando(); L.modos.ativar(exato.id); break; }   // único candidato: dispara já
    }
    if (this.cmd && this.quadro - c.q > (L.def.comandos?.janela ?? JANELA_COMANDO)) {   // janela estourada: dispara o exato, se houver
      const exato = lista.find((m) => casa(m) && m.passos.length === c.passos.length);
      this.fecharComando();
      if (exato) L.modos.ativar(exato.id);
    }
    L.botaoCarga = false; this.correndo = false;
    L.defender(s.defesa); L.mover(0, 0, false, dt);
    return true;
  }

  // Procura a sequência terminando na entrada mais recente (`final`: "ataque" ou "pulo", já registrada).
  // O passo direcional também vale se a tecla está segurada agora (apertar direção + ataque juntos).
  acharSequencia(final = 'ataque') {
    const L = this.lutador, s = this.seg;
    const b = this.buffer;
    for (const estrito of [true, false]) for (const seq of SEQUENCIAS) {   // 1ª passada: só o que foi APERTADO no buffer; 2ª: aceita a direção segurada (segurar Frente + Defesa,Cima,Ataque = CJ, não FJ)
      if (!seq.ativa || seq.passos[seq.passos.length - 1] !== final || !L.def.golpes?.[seq.golpe]) continue;
      let i = b.length - 1, limite = this.quadro, ok = true;
      for (let p = seq.passos.length - 1; p >= 0 && ok; p--) {
        const tipo = seq.passos[p];
        let achou = false;
        const i0 = i;
        for (; i >= 0; i--) {
          if (limite - b[i].q > JANELA_SEQUENCIA) break;
          if (b[i].tipo === tipo) { limite = b[i].q; i--; achou = true; break; }
        }
        if (!achou) {
          const segurada = (tipo === 'frente' && (L.olhar > 0 ? s.direita : s.esquerda))
            || (tipo === 'cima' && s.cima) || (tipo === 'baixo' && s.baixo);
          if (segurada && !estrito && p > 0 && p < seq.passos.length - 1) i = i0;   // direção segurada: não consome o buffer
          else ok = false;
        }
      }
      if (ok) return seq;
    }
    return null;
  }

  atualizar(dt) {
    const L = this.lutador;
    if (!L.vivo) return;
    const k = this.k, J = Phaser.Input.Keyboard.JustDown;
    const agora = this.scene.time.now;
    this.quadro += dt * 60;

    // estado unificado: teclado OU controle. jd = apertou neste quadro (cada JustDown do teclado só pode ser lido uma vez)
    const pad = this.lerControle();
    if (pad && !this.padTravado) this.padTravado = new Set(ACOES.filter((a) => pad[a]));
    const s = this.seg, jd = {};
    for (const a of ACOES) {
      if (pad && this.padTravado.has(a) && !pad[a]) this.padTravado.delete(a);
      const padAgora = !!pad?.[a] && !this.padTravado?.has(a);
      const padAntes = !!this.padAntes?.[a];
      s[a] = k[a].isDown || padAgora;
      jd[a] = J(k[a]) || (padAgora && !padAntes);
    }
    this.padAntes = pad ? Object.fromEntries(ACOES.map((a) => [a, !!pad[a] && !this.padTravado.has(a)])) : null;

    L.botaoEspecial = s.especial || (s.ataque && s.pulo);   // especial segurado (Kaiten do Neji: `golpe.manter`)
    L.botaoCarga = s.pulo;   // carga segurada (golpe com "carga", ex.: Rasengan): Pulo fecha o comando D→Frente→Pulo e, segurado, carrega
    const dx = ((s.direita ? 1 : 0) - (s.esquerda ? 1 : 0)) * (L.status.tem('desorientacao') ? -1 : 1);   // desorientação: esquerda/direita invertidas
    const dy = (s.baixo ? 1 : 0) - (s.cima ? 1 : 0);
    L.dirSegurada = dx;      // direção horizontal segurada (golpe com `salto`: segurando Frente o salto vai para a frente)
    L.dirVSegurada = dy;     // profundidade segurada (dash do voo do Eclipse)

    if (this.atualizarComando(jd, s, dt)) return;   // modo comando I+O aberto: consome o quadro (D2)

    for (const [tecla, dir] of [['direita', 1], ['esquerda', -1]]) {
      if (jd[tecla]) {
        this.correndo = this.ultimoToque.dir === dir && agora - this.ultimoToque.t < JANELA_CORRIDA;
        this.ultimoToque = { dir, t: agora };
        this.registrar(dir === L.olhar ? 'frente' : 'tras');
      }
    }
    if (jd.cima) this.registrar('cima');
    if (jd.baixo) this.registrar('baixo');
    if (jd.defesa) this.registrar('defesa');
    if (jd.pulo) this.registrar('pulo');
    if (!dx) this.correndo = false;

    // Montado no sapo (Kuchiyose): Ataque = salto, Pulo = vira o sapo, Defesa = desce (teclado e controle passam por aqui).
    if (L.estado === 'montado') {
      if (jd.ataque) { this.registrar('ataque'); L.comandoMontado('ataque'); }
      if (jd.pulo) L.comandoMontado('pulo');
      if (jd.defesa) L.comandoMontado('defesa');
      if (dx) L.comandoMontado(dx > 0 ? 'direita' : 'esquerda');   // A/D viram o sapo (rodada 3, 2026-12-12)
      return;
    }

    // Carregando chakra (liga/desliga, como no NTSD): continua sozinho; O, Ataque ou Defesa param.
    if (L.estado === 'carregar') {
      if (jd.chakra || jd.ataque || jd.defesa) L.carregar(false);
      if (jd.ataque) this.registrar('ataque');
      return;
    }
    // Agarrando: a direção só conta se foi apertada DEPOIS de agarrar (senão Ataque = joelhada, direção nova + Ataque = arremesso)
    if (L.estado === 'agarrar') {
      if (!this.agarrando) { this.agarrando = true; this.dirIgnorada = dx; }
      if (dx !== this.dirIgnorada) this.dirIgnorada = 0;
    } else this.agarrando = false;
    const dirAgarre = L.estado === 'agarrar' ? (dx && dx !== this.dirIgnorada ? dx : 0) : dx;

    // O (sem Defesa) liga a carga de chakra (D1.2)
    if (jd.chakra && !s.defesa) L.carregar(true);

    // Shunshin: Defesa apertada correndo
    if (jd.defesa && L.estado === 'correr' && L.shunshin()) { this.buffer.length = 0; L.mover(dx, dy, this.correndo, dt); return; }
    L.defender(s.defesa);

    if (jd.pulo) {
      this.qPulo = this.quadro;
      let feito = false;
      if (L.estado === 'caido') { if (!(s.defesa && L.dispersarCorvos())) L.recuperar(); feito = true; }   // Defesa+Pulo caído: Dispersão em Mil Corvos (Itachi)                      // recuperação no ar (Pulo durante a queda)
      else if (L.estado === 'dano') feito = L.kawarimiPulo();                         // Kawarimi pelo Pulo (nos 6 primeiros quadros)
      else if (L.estado === 'agarrar') { L.pular(dirAgarre); feito = true; }          // Pulo agarrando = arremessar
      else if (L.estado === 'pulo' && !L.noChao) feito = L.puloParede();              // Pulo no ar encostado no limite = pulo na parede
      else {
        const seq = (!L.ocupado || L.cancelavel) && L.noChao ? this.acharSequencia('pulo') : null;
        if (seq) {                                                                    // sequência terminada em Pulo: não pula
          if (L.estado === 'defesa') L.mudar('parado');
          if (L.usarGolpe(seq.golpe)) this.buffer.length = 0;
          feito = true;
        } else if (L.estado === 'golpe' && this.quadro - this.qAtaque <= JANELA_JUNTOS && this.ataqueRecente(L)
          && !L.voando && L.podeUsar('especial')) {                                                // Ataque e depois Pulo juntos = especial
          L.golpe = null; L.mudar('parado'); L.especial(); feito = true;
        }
      }
      if (!feito) L.pular();
    }
    if (jd.ataque) {
      this.qAtaque = this.quadro;
      this.registrar('ataque');
      const seq = !L.ocupado || L.cancelavel ? this.acharSequencia('ataque') : null;
      let usou = false;
      if (seq && L.noChao) {
        if (L.estado === 'defesa') L.mudar('parado');   // solta a defesa (não fica preso nela)
        usou = L.usarGolpe(seq.golpe);
        if (usou) this.buffer.length = 0;
      }
      // Ataque e Pulo juntos (até 3 quadros) no chão = especial; o pulo recém-começado é desfeito
      if (!usou && !L.ocupado) {
        if (this.quadro - this.qPulo <= JANELA_JUNTOS && !L.voando && L.podeUsar('especial') && (L.estado !== 'pulo' || L.cancelarPulo())) {   // (no voo do Eclipse Pulo é o dash, não vira especial)
          L.especial(); usou = true;
        }
      }
      if (!usou) L.atacar(dirAgarre, { dirH: dx, dirV: dy });   // dirH/dirV: direção segurada (soco no ar, bote, giro baixo)
    }
    if (jd.jutsu) { if (s.defesa && L.defBase.passiva?.copia) L.usarCopia(); else L.jutsu(); }   // Kakashi: I+L (Defesa + Jutsu) usa o golpe copiado
    if (jd.especial) L.especial();
    L.mover(dx, dy, this.correndo, dt);
  }
}
