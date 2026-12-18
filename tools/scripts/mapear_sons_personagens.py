#!/usr/bin/env python3
import os, re, json, argparse, sys
from pathlib import Path

# Forcar UTF-8 no stdout
sys.stdout.reconfigure(encoding='utf-8')

def extract_sound_refs(dat_txt_path):
    sounds = []
    current_frame = None
    with open(dat_txt_path, 'r', encoding='utf-8', errors='ignore') as f:
        lines = f.readlines()
    for i, line in enumerate(lines):
        frame_match = re.search(r'<frame>s*(d+)', line)
        if frame_match:
            current_frame = frame_match.group(1)
        sound_match = re.search(r'sound:s*data\(d+).wav', line)
        if sound_match and current_frame:
            sounds.append({
                'frame': current_frame,
                'sound_num': sound_match.group(1),
                'line': i + 1
            })
    return sounds

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', '-o', default='mapeamento_sons.json')
    parser.add_argument('--ntsd-path', default=r'C:UsersNiczinDownloads
tsd_extracted_decodificado')
    args = parser.parse_args()

    char_mapping = {
        'naruto': 'chars__naruto.dat.txt',
        'sasuke': 'chars__sasuke.dat.txt',
        'sakura': 'chars__sakura.dat.txt',
        'kakashi': 'chars__kakashi.dat.txt',
        'gaara': 'chars__gaara.dat.txt',
        'rock_lee': 'chars__rock_lee.dat.txt',
        'neji': 'chars__neji.dat.txt',
        'shino': 'chars__shino.dat.txt',
        'kiba': 'chars__kiba.dat.txt',
        'hinata': 'chars__hinata.dat.txt',
        'shikamaru': 'chars__shikamaru.dat.txt',
        'itachi': 'chars__itachi.dat.txt',
        'orochimaru': 'chars__orochimaru.dat.txt',
        'zabuza': 'chars__zabuza.dat.txt',
        'haku': 'chars__haku.dat.txt',
        'kabuto': 'chars__kabuto.dat.txt',
        'dosu': 'chars__sound_nin.dat.txt',
        'zaku': 'chars__sound_nin2.dat.txt',
        'kin': 'chars__sound_nin3.dat.txt',
        'jiraiya': 'chars__jiraiya.dat.txt',
        'tsunade': 'chars__tsunade.dat.txt',
        'temari': 'chars__temari.dat.txt',
        'kankuro': 'chars__kankuro.dat.txt',
        'tenten': 'chars__tenten.dat.txt',
        'sasori': 'chars__sasori.dat.txt',
        'deidara': 'chars__deidara.dat.txt',
        'kisame': 'chars__kisame.dat.txt',
        'madara': 'chars__madara.dat.txt',
        'minato': 'chars__flash.dat.txt',
        'killerbee': 'chars__killerbee.dat.txt',
    }

    results = {}
    all_sound_nums = set()

    for char_name, dat_file in char_mapping.items():
        dat_path = Path(args.ntsd_path) / dat_file
        if not dat_path.exists():
            print(f"[SKIP] {char_name}: {dat_file} nao encontrado")
            continue
        sounds = extract_sound_refs(dat_path)
        if sounds:
            nums = list(set(s['sound_num'] for s in sounds))
            results[char_name] = {'sounds': sounds, 'unique_nums': sorted(nums)}
            all_sound_nums.update(nums)
            print(f"[OK] {char_name}: {len(sounds)} refs, {len(nums)} sons unicos")
        else:
            print(f"[SKIP] {char_name}: nenhuma referencia de som")

    with open(args.output, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    print(f"
Total personagens mapeados: {len(results)}")
    print(f"Total sons unicos necessarios: {len(all_sound_nums)}")
    print(f"Mapeamento salvo em: {args.output}")

if __name__ == '__main__':
    main()
#!/usr/bin/env python3
import os, re, json, argparse, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

def extract_sound_refs(dat_txt_path):
    sounds = []
    current_frame = None
    with open(dat_txt_path, "r", encoding="utf-8", errors="ignore") as f:
        lines = f.readlines()
    for i, line in enumerate(lines):
        frame_match = re.search(r"<frame>\s*(\d+)", line)
        if frame_match:
            current_frame = frame_match.group(1)
        sound_match = re.search(r"sound:\s*data\\(\d+)\.wav", line)
        if sound_match and current_frame:
            sounds.append({"frame": current_frame, "sound_num": sound_match.group(1), "line": i + 1})
    return sounds

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", "-o", default="mapeamento_sons.json")
    ntsd_default = os.path.join("C:", os.sep, "Users", "Niczin", "Downloads", "ntsd_extracted", "_decodificado")
    parser.add_argument("--ntsd-path", default=ntsd_default)
    args = parser.parse_args()

    char_mapping = {
        "naruto": "chars__naruto.dat.txt",
        "sasuke": "chars__sasuke.dat.txt",
        "sakura": "chars__sakura.dat.txt",
        "kakashi": "chars__kakashi.dat.txt",
        "gaara": "chars__gaara.dat.txt",
        "rock_lee": "chars__rock_lee.dat.txt",
        "neji": "chars__neji.dat.txt",
        "shino": "chars__shino.dat.txt",
        "kiba": "chars__kiba.dat.txt",
        "hinata": "chars__hinata.dat.txt",
        "shikamaru": "chars__shikamaru.dat.txt",
        "itachi": "chars__itachi.dat.txt",
        "orochimaru": "chars__orochimaru.dat.txt",
        "zabuza": "chars__zabuza.dat.txt",
        "haku": "chars__haku.dat.txt",
        "kabuto": "chars__kabuto.dat.txt",
        "dosu": "chars__sound_nin.dat.txt",
        "zaku": "chars__sound_nin2.dat.txt",
        "kin": "chars__sound_nin3.dat.txt",
        "jiraiya": "chars__jiraiya.dat.txt",
        "tsunade": "chars__tsunade.dat.txt",
        "temari": "chars__temari.dat.txt",
        "kankuro": "chars__kankuro.dat.txt",
        "tenten": "chars__tenten.dat.txt",
        "sasori": "chars__sasori.dat.txt",
        "deidara": "chars__deidara.dat.txt",
        "kisame": "chars__kisame.dat.txt",
        "madara": "chars__madara.dat.txt",
        "minato": "chars__flash.dat.txt",
        "killerbee": "chars__killerbee.dat.txt",
    }

    results = {}
    all_sound_nums = set()

    for char_name, dat_file in char_mapping.items():
        dat_path = Path(args.ntsd_path) / dat_file
        if not dat_path.exists():
            print(f"[SKIP] {char_name}: {dat_file} nao encontrado")
            continue
        sounds = extract_sound_refs(dat_path)
        if sounds:
            nums = sorted(set(s["sound_num"] for s in sounds))
            results[char_name] = {"sounds": sounds, "unique_nums": nums}
            all_sound_nums.update(nums)
            print(f"[OK] {char_name}: {len(sounds)} refs, {len(nums)} sons unicos")
        else:
            print(f"[SKIP] {char_name}: nenhuma referencia de som")

    with open(args.output, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    print(f"Total personagens mapeados: {len(results)}")
    print(f"Total sons unicos necessarios: {len(all_sound_nums)}")
    print(f"Mapeamento salvo em: {args.output}")

if __name__ == "__main__":
    main()
