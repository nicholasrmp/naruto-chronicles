# Receptor local das capturas de golpes feitas DENTRO do jogo (canvas quadro a quadro), para artefatos de revisão.
# A página do jogo manda POST /quadros com corpo JSON (text/plain, sem CORS): {"nome": "itachi_gokakyu", "fps": 30, "quadros": ["data:image/png;base64,...", ...]}
# Grava em docs/revisao_jutsus/<nome>.webp (animada, sem perdas) e <nome>_folha.png (até 12 quadros, para conferir sem abrir a animação).
# uso (na raiz):  python tools/revisao/receptor_capturas.py [--porta 8098]     Escuta só em 127.0.0.1.
import argparse, base64, io, json, os, re
from http.server import BaseHTTPRequestHandler, HTTPServer
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEST = os.path.join(RAIZ, 'docs', 'revisao_jutsus')


class Receptor(BaseHTTPRequestHandler):
    def _ok(self, cod, txt):
        b = txt.encode('utf-8')
        self.send_response(cod); self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        self._ok(200, 'receptor de capturas ativo')

    def do_POST(self):
        if self.path.split('?')[0] != '/quadros':
            return self._ok(404, 'caminho desconhecido')
        tam = int(self.headers.get('Content-Length') or 0)
        if tam <= 0 or tam > 400 * 1024 * 1024:
            return self._ok(413, 'tamanho inválido')
        d = json.loads(self.rfile.read(tam).decode('utf-8'))
        nome = re.sub(r'[^0-9a-z_]', '_', str(d.get('nome', '')).lower())[:60]
        if not nome: return self._ok(400, 'sem nome')
        qs = []
        for u in d.get('quadros', []):
            raw = base64.b64decode(u.split(',', 1)[1])
            if not raw.startswith(b'\x89PNG'): return self._ok(400, 'quadro não é PNG')
            qs.append(Image.open(io.BytesIO(raw)).convert('RGB'))
        if not qs: return self._ok(400, 'sem quadros')
        os.makedirs(DEST, exist_ok=True)
        fps = max(1, min(60, int(d.get('fps', 30))))
        dur = [round(1000 / fps)] * len(qs); dur[-1] = 700
        qs[0].save(os.path.join(DEST, nome + '.webp'), save_all=True, append_images=qs[1:], duration=dur, loop=0, lossless=True, method=4)
        n = min(12, len(qs)); idx = [round(i * (len(qs) - 1) / max(1, n - 1)) for i in range(n)]
        w, h = qs[0].size; f = Image.new('RGB', (w * 3, h * ((n + 2) // 3)), (0, 0, 0))
        for k, i in enumerate(idx): f.paste(qs[i], ((k % 3) * w, (k // 3) * h))
        f.save(os.path.join(DEST, nome + '_folha.png'))
        print(nome, len(qs), 'quadros', flush=True)
        self._ok(200, f'{nome}: {len(qs)} quadros')

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--porta', type=int, default=8098)
    HTTPServer(('127.0.0.1', ap.parse_args().porta), Receptor).serve_forever()
