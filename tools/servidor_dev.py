# Servidor de desenvolvimento do Naruto Chronicles (substitui "python -m http.server").
# Diferença: manda "Cache-Control: no-store" em tudo, então o navegador SEMPRE busca a versão nova dos
# módulos ES (src/**/*.js), JSON e imagens. Sem isso, depois de editar um arquivo o navegador podia servir
# o antigo e o jogo nem abria ("does not provide an export named ...").
# Também força o tipo certo para .js/.mjs (no Windows o registro às vezes diz text/plain e o módulo não carrega).
#
# Uso (na raiz do projeto):  python tools/servidor_dev.py [porta]      (padrão 8090)
import http.server
import os
import socketserver
import sys

import salas_local   # salas do multiplayer na rede local (rotas /salas/...)

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORTA = int(os.environ.get('PORT') or (sys.argv[1] if len(sys.argv) > 1 else 8090))   # o painel de prévia avisa em PORT quando a porta pedida está ocupada


class SemCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'application/javascript', '.mjs': 'application/javascript',
        '.json': 'application/json', '.wasm': 'application/wasm',
        '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
        '.xml': 'application/xml', '.png': 'image/png',
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=RAIZ, **kwargs)

    def do_GET(self):
        if self.path.startswith('/api/conta/'):
            # contas só existem no site online (servidor/contas.js): aqui o jogo recebe "indisponível" sem erro 404 no console
            corpo = b'{"ok":false,"codigo":"indisponivel"}'
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(corpo)))
            self.end_headers()
            self.wfile.write(corpo)
            return
        if not salas_local.get(self):
            super().do_GET()

    def do_POST(self):
        salas_local.post(self)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def log_message(self, formato, *args):  # silencioso, menos os erros
        if len(args) > 1 and str(args[1]).startswith(('4', '5')):
            super().log_message(formato, *args)


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 128      # fila de conexões: com 3 chats carregando o jogo ao mesmo tempo a fila padrão (5) recusava arquivos


if __name__ == '__main__':
    with Servidor(('', PORTA), SemCache) as s:
        print(f'Naruto Chronicles em http://localhost:{PORTA}  (sem cache)  raiz: {RAIZ}', flush=True)
        s.serve_forever()
