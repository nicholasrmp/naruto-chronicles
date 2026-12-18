# Servidor de salas para a REDE LOCAL (docs/PLANO_ONLINE.md, etapa 4). Usado pelo servidor_dev.py.
# Só apresenta um jogador ao outro: guarda por pouco tempo a oferta e a resposta da ligação direta (WebRTC).
# Os botões da luta NÃO passam por aqui. Mesmo protocolo do servidor/salas-worker.js (internet).
#   GET  /salas/ping           -> { ok, enderecos }   (endereços que o outro computador pode abrir)
#   POST /salas/<CODIGO> JSON  -> { acao: abrir | fechar | mandar | buscar, de, para?, dados? }
import json
import re
import socket
import threading
import time

VALIDADE = 90          # s sem o anfitrião buscar: a sala some
MAX_SALAS = 100
MAX_CORPO = 20_000     # bytes
MAX_CAIXA = 32         # mensagens esperando por destinatário
CODIGO = re.compile(r'^/salas/([A-Z0-9]{4})$')
NOME = re.compile(r'^[A-Za-z0-9-]{1,40}$')

salas = {}             # codigo -> { dono, visto, caixas: { para: [ {de, dados} ] } }
trava = threading.Lock()


def enderecos():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(('10.255.255.255', 1))   # UDP: não manda nada, só escolhe a placa de rede
            ip = s.getsockname()[0]
        return [] if ip.startswith('127.') else [ip]
    except OSError:
        return []


def tratar(codigo, pedido):
    """Devolve (status, resposta)."""
    acao, de, para = pedido.get('acao'), pedido.get('de'), pedido.get('para')
    if not isinstance(de, str) or not NOME.match(de):
        return 400, {'ok': False}
    agora = time.monotonic()
    with trava:
        for c in [c for c, s in salas.items() if agora - s['visto'] > VALIDADE]:
            del salas[c]
        sala = salas.get(codigo)
        if acao == 'abrir':
            if sala and sala['dono'] != de:
                return 409, {'ok': False}
            if not sala and len(salas) >= MAX_SALAS:
                return 429, {'ok': False}
            salas[codigo] = {'dono': de, 'visto': agora, 'caixas': {}}
            return 200, {'ok': True}
        if not sala:
            return 404, {'ok': False}
        if acao == 'fechar':
            if sala['dono'] == de:
                del salas[codigo]
            return 200, {'ok': True}
        if acao == 'mandar':
            if not isinstance(para, str) or not NOME.match(para):
                return 400, {'ok': False}
            caixa = sala['caixas'].setdefault(para, [])
            if len(caixa) >= MAX_CAIXA or len(sala['caixas']) > MAX_CAIXA:
                return 429, {'ok': False}
            caixa.append({'de': de, 'dados': pedido.get('dados')})
            return 200, {'ok': True}
        if acao == 'buscar':
            dono = sala['dono'] == de
            if para != ('anfitriao' if dono else de):
                return 403, {'ok': False}
            if dono:
                sala['visto'] = agora
            return 200, {'ok': True, 'mensagens': sala['caixas'].pop(para, [])}
    return 400, {'ok': False}


def responder(h, status, corpo):
    dados = json.dumps(corpo).encode('utf-8')
    h.send_response(status)
    h.send_header('Content-Type', 'application/json')
    h.send_header('Content-Length', str(len(dados)))
    h.end_headers()
    h.wfile.write(dados)


def get(h):
    """True se o pedido era das salas."""
    if h.path.split('?')[0] != '/salas/ping':
        return False
    porta = h.server.server_address[1]
    responder(h, 200, {'ok': True, 'enderecos': [f'{ip}:{porta}' for ip in enderecos()]})
    return True


def post(h):
    m = CODIGO.match(h.path.split('?')[0])
    # só JSON: outra página da internet não consegue mandar isto sem o navegador pedir licença antes
    if not m or not h.headers.get('Content-Type', '').startswith('application/json'):
        responder(h, 404, {'ok': False})
        return
    tam = int(h.headers.get('Content-Length') or 0)
    if not 0 < tam <= MAX_CORPO:
        responder(h, 413, {'ok': False})
        return
    try:
        pedido = json.loads(h.rfile.read(tam))
        assert isinstance(pedido, dict)
    except (ValueError, AssertionError):
        responder(h, 400, {'ok': False})
        return
    responder(h, *tratar(m.group(1), pedido))
