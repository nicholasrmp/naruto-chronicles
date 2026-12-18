# v2 do "voltar" (2026-12-14): a IA só decide o MATERIAL de cada pixel; o tom vem do sombreado do sprite clássico.
# materiais.json (por skin, em trabalho/<id>_<skin>/):
#   "muda":      faixas de cor do clássico que podem mudar: [[hmin,hmax,smin,vmin,vmax], ...] (h em graus, s/v 0..1)
#   "materiais": {"nome": [cor escura ... cor clara], ...}   (rampas novas; "manter" é implícito)
#   "manter_t":  distância RGB abaixo da qual a cor da IA conta como "igual ao original" (padrão 46)
#   "max_d":     distância máxima da cor da IA até uma rampa para aceitar o material (padrão 70)
import colorsys, json, os
import numpy as np
from collections import Counter


def hsv(c):
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in c[:3]]); return h * 360, s, v


def pode_mudar(cor, faixas):
    h, s, v = hsv(cor)
    for f in faixas:
        a, b, smin, vmin, vmax = f[:5]; smax = f[5] if len(f) > 5 else 1.0   # 6º valor opcional: saturação máxima
        dentro = (a <= h <= b) if a <= b else (h >= a or h <= b)
        if dentro and smin <= s <= smax and vmin <= v <= vmax: return True
    return False


def grupo_antigo(cor):
    """grupo do clássico para normalizar o sombreado: setor de matiz de 40° (ou neutro)."""
    h, s, v = hsv(cor)
    return 'n' if s < 0.15 else int(h // 40)


def lum(c): return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]


class Mapa:
    def __init__(self, cfg, paleta_classica):
        self.cfg = cfg
        self.nomes = list(cfg['materiais'])
        self.rampas = [np.array(cfg['materiais'][n], float) for n in self.nomes]
        self.manter_t = cfg.get('manter_t', 46); self.max_d = cfg.get('max_d', 70)
        # faixas de luminância por grupo antigo (só cores que podem mudar)
        g = {}
        for c in paleta_classica:
            if pode_mudar(c, cfg['muda']): g.setdefault(grupo_antigo(c), []).append(lum(c))
        self.faixa = {k: (min(v), max(v)) for k, v in g.items()}

    def rotular(self, cor_ia, cor_orig):
        """0 = manter; i+1 = material i; -1 = sem decisão."""
        if pode_mudar(cor_orig, self.cfg.get('sempre', [])):      # cor da roupa velha que nunca pode sobrar
            ps = self.cfg.get('por_saturacao')
            if ps:                                                # escolhe pelo quanto a cor da IA é saturada
                return self.nomes.index(ps['acima'] if hsv(cor_ia)[1] >= ps['limite'] else ps['abaixo']) + 1
            return int(np.argmin([np.sqrt(((r - cor_ia) ** 2).sum(1)).min() for r in self.rampas])) + 1
        if np.sqrt(((cor_ia - cor_orig) ** 2).sum()) < self.manter_t: return 0
        ds = [np.sqrt(((r - cor_ia) ** 2).sum(1)).min() for r in self.rampas]
        i = int(np.argmin(ds))
        return i + 1 if ds[i] < self.max_d else 0

    def tom(self, mat, cor_orig, cor_ia):
        r = self.rampas[mat - 1]
        lo, hi = self.faixa.get(grupo_antigo(cor_orig), (0, 255))
        t = (lum(cor_orig) - lo) / max(1, hi - lo)
        li = self.cfg.get('luz_da_ia', {})
        if isinstance(li, list): li = {k: 0.75 for k in li}
        if self.nomes[mat - 1] in li:                              # tom pela luz (suavizada) da IA, misturado ao sombreado original
            ti = np.clip((lum(cor_ia) - lum(r[0])) / max(1, lum(r[-1]) - lum(r[0])), 0, 1)
            k = li[self.nomes[mat - 1]]; t = k * ti + (1 - k) * t
        return r[int(round(np.clip(t, 0, 1) * (len(r) - 1)))]


def vestir2(q, cores, ok, mapa):
    q = q.copy(); H, W = q.shape[:2]
    alfa = q[..., 3] > 0
    muda = np.zeros((H, W), bool)
    for y, x in zip(*np.nonzero(alfa)):
        muda[y, x] = pode_mudar(q[y, x, :3], mapa.cfg['muda'])
    rot = np.zeros((H, W), int)
    for y, x in zip(*np.nonzero(muda)):
        rot[y, x] = mapa.rotular(cores[y, x], q[y, x, :3].astype(float)) if ok[y, x] else -1
    # voto 3x3 (2 passes): rótulo isolado segue a maioria dos vizinhos que podem mudar
    for _ in range(2):
        novo = rot.copy()
        for y, x in zip(*np.nonzero(muda)):
            viz = [rot[yy, xx] for yy in range(y - 1, y + 2) for xx in range(x - 1, x + 2)
                   if (yy, xx) != (y, x) and 0 <= yy < H and 0 <= xx < W and muda[yy, xx] and rot[yy, xx] >= 0]
            if not viz: continue
            c = Counter(viz); top, n = c.most_common(1)[0]
            if rot[y, x] < 0 or (top != rot[y, x] and n >= 5 and c.get(rot[y, x], 0) <= 1): novo[y, x] = top
        rot = novo
    for y, x in zip(*np.nonzero(muda & (rot > 0))):
        viz = [rot[yy, xx] for yy in range(y - 1, y + 2) for xx in range(x - 1, x + 2)
               if (yy, xx) != (y, x) and 0 <= yy < H and 0 <= xx < W and alfa[yy, xx]]
        if rot[y, x] not in viz:
            c = Counter(v for v in viz if v >= 0); rot[y, x] = c.most_common(1)[0][0] if c else 0
    # "manter_min": mancha pequena que ficou com a cor antiga (rótulo 0) dentro da roupa trocada vira o material vizinho
    # (a IA desenha faixas brancas em outro lugar quando a pose escorrega; atadura grande do antebraço/canela fica)
    mm = mapa.cfg.get('manter_min', 0)
    if mm:
        visto = np.zeros((H, W), bool)
        for y0, x0 in zip(*np.nonzero(muda & (rot <= 0))):
            if visto[y0, x0]: continue
            comp, pilha = [], [(y0, x0)]; visto[y0, x0] = True
            while pilha:
                y, x = pilha.pop(); comp.append((y, x))
                for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                    if 0 <= yy < H and 0 <= xx < W and not visto[yy, xx] and muda[yy, xx] and rot[yy, xx] <= 0:
                        visto[yy, xx] = True; pilha.append((yy, xx))
            if len(comp) >= mm: continue
            borda = Counter(rot[yy, xx] for y, x in comp for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1))
                            if 0 <= yy < H and 0 <= xx < W and rot[yy, xx] > 0)
            if borda:
                lab = borda.most_common(1)[0][0]
                for y, x in comp: rot[y, x] = lab
    suave = cores.copy()
    for y, x in zip(*np.nonzero(muda & (rot > 0))):
        bl = [cores[yy, xx] for yy in range(y - 1, y + 2) for xx in range(x - 1, x + 2)
              if 0 <= yy < H and 0 <= xx < W and ok[yy, xx] and rot[yy, xx] == rot[y, x]]
        if bl: suave[y, x] = np.median(bl, 0)
    n = 0
    for y, x in zip(*np.nonzero(muda & (rot > 0))):
        q[y, x, :3] = mapa.tom(rot[y, x], q[y, x, :3].astype(float), suave[y, x]); n += 1
    return q, n, rot
