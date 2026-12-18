# Frente 1 — envia quadros brutos de animações (pasta do ZIP do PixelLab) para o endereço de upload do PixelLab e devolve as
# referências "upload:<id>", para usar como quadro inicial/final de uma PONTE (animate_character com custom_start_frame_url / end_frame_url).
# uso: python tools/personagens/enviar_quadros.py <pasta_zip> <url_de_upload> <bruta>:<indice> [<bruta>:<indice> ...]
# O endereço vem da ferramenta get_upload_url (vale 15 min; não é a chave da conta e não deve ser gravado em arquivo).
import json, os, subprocess, sys
pasta, url = sys.argv[1], sys.argv[2]
meta = json.load(open(os.path.join(pasta, 'metadata.json'), encoding='utf-8'))
an = meta['states'][0]['frames']['animations']
out = {}
for item in sys.argv[3:]:
    nome, idx = item.rsplit(':', 1)
    arq = os.path.join(pasta, an[nome]['east'][int(idx)])
    r = subprocess.run(['curl', '-sS', '-F', f'file=@{arq}', url], capture_output=True, text=True)
    try:
        j = json.loads(r.stdout)
        out[item] = f"{j['ref']} {j['width']}x{j['height']}"
    except Exception:
        out[item] = 'ERRO ' + (r.stdout or r.stderr)[:200]
print(json.dumps(out, indent=1))
