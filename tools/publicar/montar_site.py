"""Monta a pasta _site/ com só o que o jogo carrega, para publicar (Cloudflare).

Uso, na raiz do projeto:  python tools/publicar/montar_site.py [--local]

--local inclui também os arquivos ainda não versionados (para testar no PC com `wrangler dev`);
sem ele, só entra o que o git já registrou, que é o que vale para publicar.

Copia index.html, vendor/, src/, data/ e assets/ a partir da lista do git
(então _antigo/ e o resto do .gitignore já ficam de fora) e tira as pastas de
assets/ que o jogo não carrega (referências, juízes, testes, revisões).
O plano gratuito da Cloudflare aceita até 20.000 arquivos de até 25 MB.
"""
import shutil
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DESTINO = RAIZ / "_site"
ENTRAM = ("index.html", "vendor/", "src/", "data/", "assets/")
FORA_DE_ASSETS = {"_referencia", "_juizes", "_teste_tamanho", "_revisao"}
EXT_FORA = {".md", ".txt", ".gif", ".py", ".psd"}
LIMITE_ARQUIVOS = 20000
LIMITE_BYTES = 25 * 1024 * 1024


def entra(caminho: str) -> bool:
    if not caminho.startswith(ENTRAM):
        return False
    partes = caminho.split("/")
    if partes[0] == "assets":
        if FORA_DE_ASSETS.intersection(partes):
            return False
        if Path(caminho).suffix.lower() in EXT_FORA:
            return False
    return True


def main() -> int:
    extra = ["--others", "--exclude-standard"] if "--local" in sys.argv else []
    lista = subprocess.run(
        ["git", "-c", "core.quotepath=false", "ls-files", "-z", "--cached", *extra],
        cwd=RAIZ, capture_output=True, check=True,
    ).stdout.decode("utf-8").split("\0")
    arquivos = [c for c in lista if c and entra(c) and (RAIZ / c).is_file()]

    if DESTINO.exists():
        shutil.rmtree(DESTINO)
    total = 0
    grandes = []
    for c in arquivos:
        origem = RAIZ / c
        alvo = DESTINO / c
        alvo.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(origem, alvo)
        tam = origem.stat().st_size
        total += tam
        if tam > LIMITE_BYTES:
            grandes.append(c)

    # Multiplayer e contas: no site publicado o jogo usa o mesmo endereço (Worker único, servidor/index.js).
    # O data/ui/rede.json do projeto fica como está (servidor vazio = rede local).
    rede = Path(__file__).with_name("rede_publicado.json")
    if rede.is_file():
        shutil.copyfile(rede, DESTINO / "data" / "ui" / "rede.json")
        print("data/ui/rede.json: trocado pelo tools/publicar/rede_publicado.json")

    print(f"_site/: {len(arquivos)} arquivos, {total / 1048576:.0f} MB")
    ok = True
    if len(arquivos) > LIMITE_ARQUIVOS:
        print(f"ERRO: passa de {LIMITE_ARQUIVOS} arquivos")
        ok = False
    for c in grandes:
        print(f"ERRO: maior que 25 MB: {c}")
        ok = False
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
