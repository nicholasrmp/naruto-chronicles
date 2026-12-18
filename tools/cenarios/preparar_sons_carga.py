# sons de concentração dos jutsus: um impacto CC0 tocado ao contrário (vira um "puxar" que cresce) somado a uma carga.
# uso: python -I preparar_sons_carga.py <pasta_extraida_do_pacote> <pasta_do_projeto>
import sys, os, json, re, subprocess
src, proj = sys.argv[1], sys.argv[2]
def um(p):
    a = sorted(f for f in os.listdir(src) if f.startswith(p))
    if not a: raise SystemExit('sem arquivo: ' + p)
    return os.path.join(src, a[0])
# nome: (impacto que vai ao contrário, camada de carga por cima, volume da carga)
M = {'carga_fogo': ('Fire Spell Impact 3', 'Retro Charge 13', .35), 'carga_agua': ('Water Spell Impact 3', 'Retro Charge StereoUP 01', .25),
     'carga_raio': ('Lightning Spell Impact 3', 'Retro Electric Sparks 22', .8), 'carga_vento': ('Wind Spell Impact 3', 'Retro Charge StereoUP 12', .2),
     'carga_terra': ('Earth Spell Impact 3', 'low_frequency_explosion_000', .6), 'carga_gelo': ('Ice Spell Impact 3', 'Retro Charge 07', .3),
     'carga_energia': ('EnergyZap', 'Retro Charge Magic 11', .9)}
DUR = .8
for nome, (imp, carga, vol) in M.items():
    f = (f'[0:a]atrim=0:{DUR},areverse,aresample=44100,aformat=channel_layouts=mono[a];[1:a]atrim=0:{DUR},volume={vol},aresample=44100,aformat=channel_layouts=mono[b];'
         f'[a][b]amix=inputs=2:duration=longest:normalize=0,afade=t=in:d=0.08,afade=t=out:st={DUR - .12}:d=0.12,atrim=0:{DUR}')
    ent = ['-i', um(imp), '-i', um(carga)]
    r = subprocess.run(['ffmpeg', *ent, '-filter_complex', f + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    pico = float(re.search(r'max_volume: (-?[\d.]+) dB', r).group(1))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *ent, '-filter_complex', f + f',volume={-4 - pico:.1f}dB', '-c:a', 'libvorbis', '-q:a', '4',
                    os.path.join(proj, f'assets/audio/efeitos/{nome}.ogg')], check=True)
arq = os.path.join(proj, 'data/audio/sons.json')
d = json.load(open(arq, encoding='utf-8'))
for nome in M:
    d['audios'][f'som:{nome}'] = f'assets/audio/efeitos/{nome}.ogg'
    d['grupos'][nome] = [nome]
# o elemento sai dos nomes usados nos dados do golpe (projétil, efeitos, estados); o primeiro que casar vale
d.setdefault('elementos', [['fogo|queima|chama', 'carga_fogo'], ['raio|eletr|descarga', 'carga_raio'], ['agua|bolha|geiser', 'carga_agua'],
                           ['gelo|neve', 'carga_gelo'], ['areia|terra|rocha|lancas', 'carga_terra'], ['vento|lamina_vento|tornado|redemoinho', 'carga_vento']])
json.dump(d, open(arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(M), 'sons de carga')
