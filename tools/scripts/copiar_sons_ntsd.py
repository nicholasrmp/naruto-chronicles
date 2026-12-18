import os, shutil, json, sys

sys.stdout.reconfigure(encoding="utf-8")

base = os.path.join("C:", os.sep, "Users", "Niczin", "Downloads", "beat and up - Naruto")
ntsd_data = os.path.join("C:", os.sep, "Users", "Niczin", "Downloads", "ntsd_24_20a_full", "NTSD 2.4_2.0a", "data")
dest = os.path.join(base, "assets", "audio", "efeitos", "ntsd")
map_path = os.path.join(base, "tools", "_mapeamento_sons.json")

os.makedirs(dest, exist_ok=True)

with open(map_path, "r", encoding="utf-8") as f:
    mapping = json.load(f)

all_nums = set()
for v in mapping.values():
    all_nums.update(v["unique_nums"])

print(f"Total de sons unicos: {len(all_nums)}")

copied = 0
skipped = 0
skipped_list = []
for num in sorted(all_nums, key=lambda x: int(x)):
    padded = num.zfill(3)
    # Tentar varias formas de nomeacao
    candidates = [
        os.path.join(ntsd_data, padded + ".wav"),
        os.path.join(ntsd_data, num + ".wav"),
        os.path.join(ntsd_data, "SNDDATA_" + num + ".wav"),
        os.path.join(ntsd_data, "SNDDATA_" + padded + ".wav"),
    ]
    found = False
    for src in candidates:
        if os.path.exists(src):
            dst = os.path.join(dest, "ntsd_" + num + ".wav")
            shutil.copy2(src, dst)
            copied += 1
            found = True
            break
    if not found:
        skipped += 1
        skipped_list.append(num)

print(f"Copiados: {copied}")
print(f"Nao encontrados: {skipped}")
if skipped_list:
    print(f"Numeros faltantes: {','.join(skipped_list[:20])}{'...' if len(skipped_list) > 20 else ''}")