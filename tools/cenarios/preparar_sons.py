# converte os sons escolhidos (CC0) para assets/audio; uso: python -I preparar_sons.py <pasta_extraida> <pasta_do_projeto>
import sys, os, glob, json, re, subprocess, shutil
src, proj = sys.argv[1], sys.argv[2]
dest = os.path.join(proj, 'assets/audio/efeitos'); os.makedirs(dest, exist_ok=True)
def um(prefixo):
    a = sorted(f for f in os.listdir(src) if f.startswith(prefixo))
    if not a: raise SystemExit('sem arquivo: ' + prefixo)
    return os.path.join(src, a[0])
# nome no jogo: (arquivo de origem, duração máxima em s)
M = {}
for i in range(3):
    M[f'golpe_leve{i+1}'] = (um(f'impact_punch_medium_00{i}'), .5)
    M[f'golpe_forte{i+1}'] = (um(f'impact_punch_heavy_00{i}'), .7)
M.update({'corte1': (um('knife_slice_'), .5), 'corte2': (um('knife_slice2'), .55), 'arremesso': (um('draw_knife1'), .4), 'defesa': (um('SmallImpact_01'), .4),
          'explosao1': (um('explosion_crunch_000'), .9), 'explosao2': (um('explosion_crunch_002'), 1.3), 'pedra': (um('BlastImpact_01'), 1.2),
          'estrondo': (um('low_frequency_explosion_001'), 1.0), 'aviso': (um('Retro Charge 07'), .6), 'fumaca': (um('Retro Explosion Swoshes 04'), .6),
          'energia': (um('Retro Charge Magic 11'), 1.0), 'energia_impacto': (um('EnergyZap'), .8)})
for nome, pref in (('fogo', 'Fire Spell Impact '), ('raio', 'Lightning Spell Impact '), ('agua', 'Water Spell Impact '), ('vento', 'Wind Spell Impact '),
                   ('terra', 'Earth Spell Impact '), ('gelo', 'Ice Spell Impact '), ('planta', 'Plant Spell Impact ')):
    for i in (1, 2): M[f'{nome}{i}'] = (um(f'{pref}{i}'), 1.6)
M['cura'] = (um('Healing Spell Impact 1_'), 1.4)
for i, a in enumerate(('3grunt3', '3grunt4', '3grunt5', '1yell1', '3yell3', 'yell7'), 1):
    M[f'grito{i}'] = (um(a + '.wav'), .6)
for nome, (orig, dur) in M.items():
    base = f'silenceremove=start_periods=1:start_threshold=-42dB,atrim=0:{dur},afade=t=out:st={max(dur-.12,0):.2f}:d=0.12'
    r = subprocess.run(['ffmpeg', '-i', orig, '-af', base + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    pico = float(re.search(r'max_volume: (-?[\d.]+) dB', r).group(1))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', orig, '-af', f'{base},volume={-3 - pico:.1f}dB', '-ac', '1', '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '4',
                    os.path.join(dest, nome + '.ogg')], check=True)
os.makedirs(os.path.join(proj, 'data/audio'), exist_ok=True)
arq = os.path.join(proj, 'data/audio/sons.json')
d = json.load(open(arq, encoding='utf-8')) if os.path.exists(arq) else {}      # mantém "grupos", "regras" e "semVoz" editados à mão
d['audios'] = {f'som:{n}': f'assets/audio/efeitos/{n}.ogg' for n in M}
json.dump(d, open(arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(M), 'sons')
