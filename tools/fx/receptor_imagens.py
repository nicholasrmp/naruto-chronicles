# Receptor local de imagens geradas no ChatGPT/Gemini pelo navegador do app (automação das frentes).
#
# Por quê: baixar pelo navegador do app abre a janela "salvar como" a cada arquivo. Em vez disso, a página do gerador envia a imagem
# por um formulário para este receptor, que grava direto numa pasta do projeto. Sem janela, sem área de transferência.
#
# uso (na raiz do projeto):  python tools/fx/receptor_imagens.py [--porta 8097]
#   Escuta só em 127.0.0.1. Aceita POST /salvar com os campos:
#     pasta = uma das chaves de PASTAS abaixo (padrão "personagens")   nome = nome do arquivo (.png/.jpg/.webp)   dados = base64
#   Só grava imagem de verdade (confere a assinatura do arquivo), até 25 MB, nunca fora das pastas listadas, nunca por cima de
#   arquivo existente (acrescenta _2, _3...). Cada gravação sai no terminal e em tools/fx/receptor_imagens.log.
# Pare com Ctrl+C quando terminar de gerar.
import argparse, base64, binascii, html, os, re, sys, time
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PASTAS = {                                  # chave -> pasta (relativa à raiz do projeto)
    'personagens': 'efeitos personagens',   # Frente 1: efeitos de personagem e referências de personagem
    'cenarios': 'efeitos cenarios',         # Frente 2
    'interface': 'efeitos interface',       # Frente 3
}
ASSINATURAS = {b'\x89PNG\r\n\x1a\n': '.png', b'\xff\xd8\xff': '.jpg', b'RIFF': '.webp'}
LIMITE = 25 * 1024 * 1024
LOG = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'receptor_imagens.log')


def registrar(texto):
    linha = time.strftime('%Y-%m-%d %H:%M:%S ') + texto
    print(linha, flush=True)
    with open(LOG, 'a', encoding='utf-8') as f:
        f.write(linha + '\n')


class Receptor(BaseHTTPRequestHandler):
    def responder(self, codigo, texto):
        corpo = ('<!doctype html><meta charset="utf-8"><title>receptor</title><pre id="r">' + html.escape(texto) + '</pre>').encode('utf-8')
        self.send_response(codigo)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(corpo)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        self.responder(200, 'receptor de imagens ativo; pastas: ' + ', '.join(PASTAS))

    def do_POST(self):
        if self.path.split('?')[0] != '/salvar':
            return self.responder(404, 'erro: caminho desconhecido')
        tam = int(self.headers.get('Content-Length') or 0)
        if tam <= 0 or tam > LIMITE * 2:
            return self.responder(413, 'erro: tamanho inválido')
        campos = parse_qs(self.rfile.read(tam).decode('ascii', 'replace'), keep_blank_values=True)
        pasta = PASTAS.get((campos.get('pasta') or ['personagens'])[0])
        nome = os.path.basename((campos.get('nome') or [''])[0].replace('\\', '/'))
        nome = re.sub(r'[^0-9A-Za-zÀ-ÿ _.\-]', '_', nome).strip(' .')
        if not pasta or not nome:
            return self.responder(400, 'erro: pasta ou nome inválido')
        try:
            dados = base64.b64decode((campos.get('dados') or [''])[0].replace(' ', '+'), validate=False)
        except (binascii.Error, ValueError):
            return self.responder(400, 'erro: base64 inválido')
        ext = next((e for a, e in ASSINATURAS.items() if dados.startswith(a)), None)
        if not ext or len(dados) > LIMITE:
            return self.responder(415, 'erro: não é imagem PNG/JPG/WebP ou passa de 25 MB')
        base = os.path.splitext(nome)[0]
        destino_dir = os.path.join(RAIZ, pasta)
        os.makedirs(destino_dir, exist_ok=True)
        destino, n = os.path.join(destino_dir, base + ext), 1
        while os.path.exists(destino):
            n += 1
            destino = os.path.join(destino_dir, f'{base}_{n}{ext}')
        with open(destino, 'wb') as f:
            f.write(dados)
        rel = os.path.relpath(destino, RAIZ).replace('\\', '/')
        registrar(f'gravado {rel} ({len(dados)} bytes) origem {self.headers.get("Origin") or self.headers.get("Referer") or "?"}')
        self.responder(200, f'ok {rel} {len(dados)}')

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--porta', type=int, default=8097)
    a = ap.parse_args()
    registrar(f'receptor ouvindo em http://127.0.0.1:{a.porta} (Ctrl+C para parar)')
    try:
        HTTPServer(('127.0.0.1', a.porta), Receptor).serve_forever()
    except KeyboardInterrupt:
        sys.exit(0)
