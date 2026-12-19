"""Monta a pasta _site/ com só o que o jogo carrega, para publicar (Cloudflare).

Uso, na raiz do projeto:  python tools/publicar/montar_site.py [--local]

Sem --local: tira os arquivos do ÚLTIMO REGISTRO do git (HEAD), não da pasta de trabalho. É o que vale para
publicar: trabalho pela metade de outra frente (arquivo alterado e ainda não registrado) fica de fora.
--local: copia da pasta de trabalho, com os arquivos ainda não versionados (para testar no PC com `wrangler dev`).

Copia index.html, vendor/, src/, data/ e assets/ a partir da lista do git
(então _antigo/ e o resto do .gitignore já ficam de fora) e tira as pastas de
assets/ que o jogo não carrega (referências, juízes, testes, revisões).
O plano gratuito da Cloudflare aceita até 20.000 arquivos de até 25 MB.
"""
import io
import shutil
import subprocess
import sys
import tarfile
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


def copiar_da_pasta() -> tuple[int, int, list[str]]:
    """Pasta de trabalho, com os arquivos ainda não versionados (--local)."""
    lista = subprocess.run(
        ["git", "-c", "core.quotepath=false", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
        cwd=RAIZ, capture_output=True, check=True,
    ).stdout.decode("utf-8").split("\0")
    arquivos = [c for c in lista if c and entra(c) and (RAIZ / c).is_file()]
    total, grandes = 0, []
    for c in arquivos:
        origem = RAIZ / c
        alvo = DESTINO / c
        alvo.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(origem, alvo)
        tam = origem.stat().st_size
        total += tam
        if tam > LIMITE_BYTES:
            grandes.append(c)
    return len(arquivos), total, grandes


def copiar_do_registro() -> tuple[int, int, list[str]]:
    """Último registro do git (HEAD): o que foi alterado e não registrado fica de fora."""
    caminhos = [c.rstrip("/") for c in ENTRAM]
    git = subprocess.Popen(["git", "archive", "--format=tar", "HEAD", "--", *caminhos], cwd=RAIZ, stdout=subprocess.PIPE)
    quantos, total, grandes = 0, 0, []
    with tarfile.open(fileobj=git.stdout, mode="r|") as tar:
        for membro in tar:
            if not membro.isfile() or not entra(membro.name):
                continue
            alvo = DESTINO / membro.name
            alvo.parent.mkdir(parents=True, exist_ok=True)
            with tar.extractfile(membro) as origem, open(alvo, "wb") as saida:
                shutil.copyfileobj(origem, saida)
            quantos += 1
            total += membro.size
            if membro.size > LIMITE_BYTES:
                grandes.append(membro.name)
    if git.wait() != 0:
        raise SystemExit("ERRO: git archive falhou")
    return quantos, total, grandes


def main() -> int:
    local = "--local" in sys.argv
    if DESTINO.exists():
        shutil.rmtree(DESTINO)
    DESTINO.mkdir()
    quantos, total, grandes = copiar_da_pasta() if local else copiar_do_registro()
    if not local:
        pendentes = subprocess.run(
            ["git", "status", "--porcelain", "--", *[c.rstrip("/") for c in ENTRAM]],
            cwd=RAIZ, capture_output=True, text=True, check=True,
        ).stdout.splitlines()
        if pendentes:
            print(f"AVISO: {len(pendentes)} arquivo(s) do jogo alterados e não registrados ficaram de fora.")

    # Multiplayer e contas: no site publicado o jogo usa o mesmo endereço (Worker único, servidor/index.js).
    # O data/ui/rede.json do projeto fica como está (servidor vazio = rede local).
    rede = Path(__file__).with_name("rede_publicado.json")
    if rede.is_file():
        shutil.copyfile(rede, DESTINO / "data" / "ui" / "rede.json")
        print("data/ui/rede.json: trocado pelo tools/publicar/rede_publicado.json")

    print(f"_site/: {quantos} arquivos, {total / 1048576:.0f} MB")
    ok = True
    if quantos > LIMITE_ARQUIVOS:
        print(f"ERRO: passa de {LIMITE_ARQUIVOS} arquivos")
        ok = False
    for c in grandes:
        print(f"ERRO: maior que 25 MB: {c}")
        ok = False
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
