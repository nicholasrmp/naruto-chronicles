# Gera tools/personagens/esqueleto_k1_<anim>.json (keypoints COCO-18, coords 0-1 da tela 128 do quadro-base naruto_k1_base).
# Poses desenhadas a mão em funcoes: q() = de quatro; b() = bípede/agachado. Chão y=.785. Olha para a direita.
import json, math, os
AQUI = os.path.dirname(os.path.abspath(__file__))
Z = {'NOSE':-2,'NECK':-2,'RIGHT SHOULDER':0,'RIGHT ELBOW':0,'RIGHT ARM':0,'LEFT SHOULDER':-4,'LEFT ELBOW':-4,'LEFT ARM':-4,
     'RIGHT HIP':-1,'RIGHT KNEE':-1,'RIGHT LEG':-1,'LEFT HIP':-3,'LEFT KNEE':-3,'LEFT LEG':-3,'RIGHT EYE':-1,'LEFT EYE':-3,'RIGHT EAR':0,'LEFT EAR':-4}
G = .785
PD = (.12, -.06)  # nariz - pescoço no parado
OFF = {'RIGHT EYE':(-.04,-.03),'LEFT EYE':(.01,-.035),'RIGHT EAR':(-.09,-.05),'LEFT EAR':(-.03,-.065)}
def cl(v): return max(.05, min(.95, v))
def mid(a, b): return ((a[0]+b[0])/2, (a[1]+b[1])/2)
def dist(a, b): return math.hypot(a[0]-b[0], a[1]-b[1])
def add(a, d): return (a[0]+d[0], a[1]+d[1])
def pose(nose, neck, rs, re, rw, ls, le, lw, rh, rk, ra, lh, lk, la):
    v = (nose[0]-neck[0], nose[1]-neck[1]); ang = math.atan2(v[1], v[0]) - math.atan2(PD[1], PD[0]); sc = max(.6, math.hypot(*v)/math.hypot(*PD)); sc = min(sc, 1.3)
    c, s = math.cos(ang), math.sin(ang); P = {'NOSE':nose,'NECK':neck,'RIGHT SHOULDER':rs,'RIGHT ELBOW':re,'RIGHT ARM':rw,'LEFT SHOULDER':ls,'LEFT ELBOW':le,'LEFT ARM':lw,
        'RIGHT HIP':rh,'RIGHT KNEE':rk,'RIGHT LEG':ra,'LEFT HIP':lh,'LEFT KNEE':lk,'LEFT LEG':la}
    for k, (ox, oy) in OFF.items(): P[k] = (nose[0] + (ox*c - oy*s)*sc, nose[1] + (ox*s + oy*c)*sc)
    return [{'x': round(cl(P[k][0]), 4), 'y': round(cl(P[k][1]), 4), 'label': k, 'z_index': Z[k]} for k in Z]
def bend(r, f, d, maxl=.30, ref=.19):
    m = mid(r, f); k = max(0, min(1, (maxl - dist(r, f)) / (maxl - ref))); return (m[0]+d[0]*k, m[1]+d[1]*k)
def q(N, hd, H, fr, fl, hr, hl, er=None, el=None):
    nose = add(N, hd); rs = add(N, (-.02,.03)); ls = add(N, (.02,.01)); rh = add(H, (-.02,0)); lh = add(H, (.02,-.005))
    er = er or bend(rs, fr, (-.015,.01), .30, .17); el = el or bend(ls, fl, (-.015,.01), .30, .17)
    return pose(nose, N, rs, er, fr, ls, el, fl, rh, bend(rh, hr, (.06,-.01)), hr, lh, bend(lh, hl, (.06,-.01)), hl)
HD = (.12, -.06)
Q0 = dict(N=(.72,.58), hd=HD, H=(.52,.60), fr=(.77,.78), fl=(.84,.78), hr=(.45,.785), hl=(.52,.785))
def Q(**kw): d = dict(Q0); d.update(kw); return q(**d)

def walk():
    out = []
    for t in range(8):
        p = t/8
        def foot(c, A, ph, lift):
            u = (p+ph) % 1
            return (c + A*(1-4*u), G) if u < .5 else (c - A + 2*A*(2*u-1), G - lift*math.sin(math.pi*(2*u-1)))
        fr = foot(.77,.07,0,.07); fl = foot(.84,.07,.5,.07); hl = foot(.52,.06,0,.07); hr = foot(.45,.06,.5,.07)
        bob = -.012*abs(math.sin(2*math.pi*t/4))
        out.append(Q(N=(.72,.58+bob), H=(.52,.60+bob), fr=fr, fl=fl, hr=hr, hl=hl, hd=(.12,-.065)))
    return out
def run():
    # v2: mesma escala do andar (corpo hip-pescoço ~.22), passada curta, fase de 4 patas recolhidas no ar
    R = [dict(N=(.72,.59),H=(.50,.61),fr=(.82,.74),fl=(.86,.72),hr=(.44,.785),hl=(.48,.77)),
         dict(N=(.75,.55),H=(.51,.57),fr=(.88,.70),fl=(.91,.67),hr=(.37,.70),hl=(.42,.68)),
         dict(N=(.73,.53),H=(.54,.55),fr=(.70,.67),fl=(.75,.66),hr=(.57,.69),hl=(.62,.67)),
         dict(N=(.74,.58),H=(.50,.60),fr=(.84,.78),fl=(.88,.78),hr=(.40,.72),hl=(.45,.70)),
         dict(N=(.70,.60),H=(.52,.62),fr=(.78,.78),fl=(.82,.78),hr=(.52,.785),hl=(.58,.785)),
         dict(N=(.72,.59),H=(.50,.60),fr=(.84,.76),fl=(.88,.74),hr=(.45,.785),hl=(.50,.78))]
    return [Q(hd=(.12,-.05), **r) for r in R]

def ataque1():
    return [Q(N=(.64,.50),hd=(.10,-.07),H=(.50,.60),fr=(.55,.40),fl=(.80,.78),hr=(.45,.785),hl=(.54,.785)),
            Q(N=(.70,.50),hd=(.11,-.06),H=(.50,.60),fr=(.88,.48),fl=(.80,.78),hr=(.45,.785),hl=(.54,.785)),
            Q(N=(.74,.55),hd=(.11,-.04),H=(.52,.61),fr=(.93,.70),fl=(.82,.78),hr=(.46,.785),hl=(.56,.785)),
            Q(N=(.73,.58),H=(.52,.60),fr=(.86,.77)),
            Q(N=(.72,.58),H=(.52,.60),fr=(.79,.78))]
def ataque2():
    return [Q(N=(.70,.62),hd=(.12,-.04),H=(.51,.63),fl=(.62,.78),fr=(.74,.78)),
            Q(N=(.72,.59),H=(.52,.61),fl=(.80,.77),fr=(.74,.78)),
            Q(N=(.72,.54),hd=(.11,-.07),H=(.51,.60),fl=(.90,.56),fr=(.74,.78)),
            Q(N=(.72,.50),hd=(.10,-.08),H=(.50,.60),fl=(.88,.40),fr=(.74,.78)),
            Q(N=(.72,.57),H=(.51,.60),fl=(.86,.70))]
def ataque3():
    # v2: salto curto e baixo de quatro, corpo inclinado, cabeça à frente dos braços, garras na altura do peito
    return [Q(N=(.68,.64),hd=(.12,-.03),H=(.52,.65),fr=(.72,.78),fl=(.78,.78),hr=(.46,.785),hl=(.54,.785)),
            Q(N=(.72,.58),hd=(.12,-.04),H=(.52,.62),fr=(.64,.68),fl=(.70,.66),hr=(.42,.785),hl=(.48,.78)),
            Q(N=(.76,.52),hd=(.12,-.05),H=(.54,.57),fr=(.86,.63),fl=(.90,.59),hr=(.48,.68),hl=(.54,.65)),
            Q(N=(.78,.54),hd=(.12,-.05),H=(.56,.58),fr=(.93,.60),fl=(.95,.55),hr=(.50,.68),hl=(.56,.66)),
            Q(N=(.78,.60),hd=(.12,-.04),H=(.58,.63),fr=(.90,.78),fl=(.95,.78),hr=(.50,.785),hl=(.58,.785)),
            Q(N=(.76,.58),H=(.56,.60),fr=(.83,.78),fl=(.90,.78),hr=(.49,.785),hl=(.56,.785))]

def corrida_ataque():
    # v2: bote curto com massa, joelhos dobrados no ar, garras à frente
    return [Q(N=(.68,.62),hd=(.12,-.03),H=(.54,.62),fr=(.74,.78),fl=(.80,.78),hr=(.56,.785),hl=(.62,.78)),
            Q(N=(.72,.56),hd=(.12,-.04),H=(.50,.60),fr=(.84,.68),fl=(.88,.66),hr=(.42,.78),hl=(.46,.74)),
            Q(N=(.76,.50),hd=(.12,-.04),H=(.52,.54),fr=(.90,.54),fl=(.94,.50),hr=(.46,.64),hl=(.52,.62)),
            Q(N=(.78,.54),hd=(.12,-.04),H=(.54,.58),fr=(.93,.60),fl=(.95,.56),hr=(.48,.68),hl=(.54,.66)),
            Q(N=(.78,.60),hd=(.12,-.04),H=(.54,.62),fr=(.90,.78),fl=(.94,.78),hr=(.46,.76),hl=(.52,.74)),
            Q(N=(.74,.60),hd=(.12,-.04),H=(.52,.62),fr=(.84,.78),fl=(.90,.78),hr=(.45,.785),hl=(.52,.785))]

def aereo():
    return [Q(N=(.70,.46),hd=(.11,-.05),H=(.54,.54),fr=(.62,.34),fl=(.68,.32),hr=(.56,.68),hl=(.62,.64)),
            Q(N=(.72,.48),hd=(.11,-.02),H=(.54,.52),fr=(.84,.58),fl=(.88,.54),hr=(.50,.66),hl=(.58,.62)),
            Q(N=(.76,.52),hd=(.10,.01),H=(.54,.52),fr=(.90,.74),fl=(.95,.70),hr=(.50,.68),hl=(.58,.64)),
            Q(N=(.77,.54),hd=(.10,.02),H=(.55,.52),fr=(.93,.78),fl=(.95,.76),hr=(.52,.70),hl=(.60,.66)),
            Q(N=(.77,.55),hd=(.10,.01),H=(.55,.54),fr=(.92,.76),fl=(.95,.73),hr=(.50,.72),hl=(.58,.68))]
def bip(nose, N, rw, lw, H, rk, ra, lk, la, er=None, el=None):
    rs = add(N, (-.03,.03)); ls = add(N, (.03,.02)); rh = add(H, (-.02,0)); lh = add(H, (.02,0))
    er = er or bend(rs, rw, (-.03,.01), .34, .20); el = el or bend(ls, lw, (.0,.02), .34, .20)
    return pose(nose, N, rs, er, rw, ls, el, lw, rh, rk, ra, lh, lk, la)
def explosao():
    # v3: toda de quatro. Comprime, arqueia, estoura com garras erguidas e cabeça para cima, relaxa.
    return [Q(N=(.70,.60),hd=(.12,-.05),H=(.52,.62),fr=(.78,.78),fl=(.84,.78)),
            Q(N=(.67,.65),hd=(.12,-.02),H=(.52,.66),fr=(.70,.78),fl=(.76,.78),hr=(.47,.785),hl=(.55,.785)),
            Q(N=(.66,.57),hd=(.10,-.08),H=(.52,.64),fr=(.70,.78),fl=(.78,.77),hr=(.46,.785),hl=(.55,.785)),
            Q(N=(.68,.51),hd=(.10,-.10),H=(.50,.59),fr=(.76,.78),fl=(.88,.47),hr=(.43,.785),hl=(.53,.785)),
            Q(N=(.65,.48),hd=(.09,-.11),H=(.49,.62),fr=(.80,.52),fl=(.88,.47),hr=(.42,.785),hl=(.53,.785)),
            Q(N=(.70,.58),hd=(.12,-.05),H=(.51,.61),fr=(.78,.74),fl=(.84,.76))]

def furia():
    # v2: de quatro/curvado baixo, garradas alternadas curtas avançando (movimento de ataque1/ataque2)
    P = [dict(fr=(.60,.50),fl=(.82,.78)), dict(fr=(.84,.54),fl=(.82,.78)), dict(fr=(.88,.66),fl=(.76,.70)),
         dict(fr=(.80,.78),fl=(.70,.50)), dict(fr=(.80,.78),fl=(.88,.52)), dict(fr=(.62,.52),fl=(.90,.64)),
         dict(fr=(.86,.54),fl=(.80,.78)), dict(fr=(.90,.66),fl=(.72,.52))]
    out = []
    for t, p in enumerate(P):
        dx = .008*t; st = t % 2
        sh = lambda a: (min(.95, a[0]+dx), a[1])
        out.append(Q(N=(.72+dx,.54),hd=(.11,-.05),H=(.52+dx,.61),fr=sh(p['fr']),fl=sh(p['fl']),
                     hr=(.45+dx+(.04 if st else 0),.785),hl=(.52+dx-(.04 if st else 0),.785)))
    return out

def garra_chakra():
    return [Q(N=(.68,.62),hd=(.12,-.03),H=(.52,.64),fr=(.72,.78),fl=(.80,.78),hr=(.45,.785),hl=(.54,.785)),
            Q(N=(.66,.60),H=(.51,.63),fr=(.70,.78),fl=(.66,.72),hr=(.44,.785),hl=(.53,.785)),
            Q(N=(.68,.57),hd=(.11,-.06),H=(.50,.62),fr=(.70,.78),fl=(.86,.58),hr=(.43,.785),hl=(.52,.785),el=(.78,.58)),
            Q(N=(.68,.56),hd=(.11,-.06),H=(.50,.61),fr=(.70,.78),fl=(.95,.54),hr=(.43,.785),hl=(.52,.785),el=(.82,.555)),
            Q(N=(.68,.56),hd=(.11,-.06),H=(.50,.61),fr=(.70,.78),fl=(.95,.55),hr=(.43,.785),hl=(.52,.785),el=(.82,.56)),
            Q(N=(.70,.58),H=(.51,.61),fr=(.74,.78),fl=(.82,.72),hr=(.45,.785),hl=(.52,.785))]
def rugido():
    return [Q(N=(.70,.60),hd=(.12,-.04),H=(.51,.62),fr=(.76,.78),fl=(.83,.78)),
            Q(N=(.68,.52),hd=(.10,-.08),H=(.50,.62),fr=(.70,.66),fl=(.78,.64),hr=(.44,.785),hl=(.52,.785)),
            Q(N=(.64,.44),hd=(.06,-.11),H=(.50,.62),fr=(.52,.58),fl=(.80,.58),hr=(.43,.785),hl=(.53,.785)),
            Q(N=(.62,.42),hd=(.05,-.12),H=(.50,.62),fr=(.46,.52),fl=(.82,.52),hr=(.43,.785),hl=(.53,.785)),
            Q(N=(.62,.43),hd=(.05,-.12),H=(.50,.62),fr=(.47,.54),fl=(.81,.54),hr=(.43,.785),hl=(.53,.785)),
            Q(N=(.68,.54),hd=(.10,-.08),H=(.51,.62),fr=(.72,.68),fl=(.80,.68))]
def rasengan():
    out = []
    # (dx, mao da frente (L), cotovelo, N.y)
    P = [(0,(.78,.54),(.68,.58),.50),(0,(.78,.53),(.68,.57),.50),(.02,(.77,.52),(.68,.57),.50),
         (.05,(.80,.52),(.70,.56),.49),(.10,(.88,.52),(.74,.54),.48),(.14,(.95,.50),(.78,.51),.47),(.14,(.95,.51),(.78,.52),.47)]
    for dx, lw, le, ny in P:
        N = (.54+dx,ny); H = (.48+dx*.7,.64)
        out.append(bip((N[0]+.10,N[1]-.05),N,(.42+dx,.62),(min(.95,lw[0]),lw[1]),H,(.52+dx*.7,.73),(.38+dx*.5,.785),(.60+dx*.8,.72),(.64+dx*.9,.785),el=le,er=(.44+dx,.56)))
    return out
ANIMS = dict(andar=walk, correr=run, ataque1=ataque1, ataque2=ataque2, ataque3=ataque3, corrida_ataque=corrida_ataque, aereo=aereo,
             explosao_chakra=explosao, furia_raposa=furia, garra_chakra=garra_chakra, rugido=rugido, rasengan=rasengan)
if __name__ == '__main__':
    for n, f in ANIMS.items():
        qs = f()
        json.dump({'_sobre': f'Naruto k1 {n}: {len(qs)} quadros (tela 128 do quadro-base). Gerado por esqueleto_k1_gerar.py', 'quadros': qs}, open(os.path.join(AQUI, f'esqueleto_k1_{n}.json'), 'w'))
        print(n, len(qs))
