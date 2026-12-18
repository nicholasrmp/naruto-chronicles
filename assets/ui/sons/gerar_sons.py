# FRENTE INTERFACE — sons de interface sintetizados (sem dependências). Uso: python assets/ui/sons/gerar_sons.py
# Saída: WAV mono 22050 Hz nesta pasta, declarados em data/ui/assets.json como ui:<nome>.
import math, os, random, struct, wave

AQUI = os.path.dirname(os.path.abspath(__file__))
TAXA = 22050


def salvar(nome, amostras):
    pico = max(1e-6, max(abs(a) for a in amostras))
    with wave.open(os.path.join(AQUI, nome + '.wav'), 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(TAXA)
        w.writeframes(b''.join(struct.pack('<h', int(a / pico * 0.85 * 32767)) for a in amostras))
    print(nome, round(len(amostras) / TAXA, 3), 's')


def env(i, n, ataque=0.005, queda=4.0):
    t = i / TAXA
    a = min(1, t / ataque) if ataque else 1
    return a * math.exp(-queda * i / n)


def quadrada(f, t):
    return 1 if math.sin(2 * math.pi * f * t) >= 0 else -1


def tom(freqs, dur, forma='quadrada', queda=5, vol=1):
    n = int(dur * TAXA)
    out = []
    for i in range(n):
        t = i / TAXA
        k = min(len(freqs) - 1, int(i / n * len(freqs)))
        f = freqs[k]
        s = quadrada(f, t) if forma == 'quadrada' else math.sin(2 * math.pi * f * t)
        out.append(s * env(i, n, queda=queda) * vol)
    return out


def ruido(dur, queda=8, passa_baixa=0.15, seed=1):
    rnd = random.Random(seed)
    n = int(dur * TAXA)
    out, y = [], 0
    for i in range(n):
        y += passa_baixa * (rnd.uniform(-1, 1) - y)
        out.append(y * env(i, n, queda=queda))
    return out


def mistura(*faixas):
    n = max(len(f) for f in faixas)
    return [sum(f[i] if i < len(f) else 0 for f in faixas) for i in range(n)]


if __name__ == '__main__':
    salvar('mover', tom([880], 0.045, queda=6, vol=0.5))                      # tique do cursor
    salvar('confirmar', tom([660, 990], 0.12, queda=3))                       # dois tons subindo
    salvar('voltar', tom([660, 440], 0.11, queda=3))                          # dois tons descendo
    salvar('erro', tom([180, 150], 0.16, queda=2))                            # buzina grave
    baque = [math.sin(2 * math.pi * (90 - 50 * i / 6000) * i / TAXA) * env(i, 6000, queda=6) for i in range(6000)]
    salvar('carimbo', mistura(baque, ruido(0.18, 10, 0.35, 3)))               # carimbo: baque + papel
    salvar('moeda', tom([1320, 1760], 0.09, queda=4, vol=0.6))                # moeda somando
    salvar('vai', tom([523, 659, 784], 0.24, queda=2))                        # VAI ▶ (arpejo)
