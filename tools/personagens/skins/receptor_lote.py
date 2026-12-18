# Frente 1 (2026-12-16) — receptor local de LOTE: a aba do ChatGPT manda várias imagens num POST só (campo "lote" = JSON
# [{nome, dados(base64)}]) e elas vão para "efeitos personagens/skins_gpt/". Só 127.0.0.1, só PNG/JPG/WEBP, nunca sobrescreve.
# uso: python tools/personagens/skins/receptor_lote.py [--porta 8099]
import base64, html, json, os, re, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
DEST = os.path.join(RAIZ, 'efeitos personagens', 'skins_gpt')
ASS = (b'\x89PNG\r\n\x1a\n', b'\xff\xd8\xff', b'RIFF')
class R(BaseHTTPRequestHandler):
    def resp(self, t):
        c = ('<!doctype html><meta charset="utf-8"><pre id="r">' + html.escape(t) + '</pre>').encode()
        self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(c))); self.end_headers(); self.wfile.write(c)
    def do_GET(self): self.resp('receptor de lote ativo')
    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > 300 * 1024 * 1024: return self.resp('erro tamanho')
        lote = json.loads((parse_qs(self.rfile.read(n).decode('ascii', 'replace')).get('lote') or ['[]'])[0])
        ok = []
        for it in lote:
            nome = re.sub(r'[^0-9A-Za-z_.\-]', '_', os.path.basename(it.get('nome', '')))
            b = base64.b64decode(it.get('dados', '').replace(' ', '+'))
            if not nome or not b.startswith(ASS): ok.append('recusado ' + nome); continue
            base, ext = os.path.splitext(nome); cam = os.path.join(DEST, nome); i = 2
            while os.path.exists(cam): cam = os.path.join(DEST, f'{base}_{i}{ext}'); i += 1
            open(cam, 'wb').write(b); ok.append(os.path.basename(cam) + ' ' + str(len(b)))
        print('\n'.join(ok), flush=True); self.resp('ok\n' + '\n'.join(ok))
porta = int(sys.argv[sys.argv.index('--porta') + 1]) if '--porta' in sys.argv else 8099
os.makedirs(DEST, exist_ok=True); print('receptor de lote em 127.0.0.1:%d -> %s' % (porta, DEST), flush=True)
HTTPServer(('127.0.0.1', porta), R).serve_forever()
