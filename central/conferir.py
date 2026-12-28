"""Confere os endereços de distribuição e os bytes servidos pelo Pages, sem credenciais."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import time

from publicar import ARQUIVOS, git
from vitrine import montar
from urllib.parse import quote
from urllib.request import urlopen

BASE = "https://talesjacob-gif.github.io/"


def inventario(raiz):
    links = {}
    for arquivo in sorted(raiz.rglob("*")):
        nome = arquivo.relative_to(raiz).as_posix()
        if any(p.startswith(".") for p in nome.split("/")):
            continue
        if arquivo.is_symlink():
            raise ValueError(f"Link simbólico no pacote: {nome}")
        if not arquivo.is_file():
            continue
        item = (arquivo.stat().st_size, hashlib.sha256(arquivo.read_bytes()).digest())
        links[nome] = item
        if arquivo.name == "index.html":
            links[nome.removesuffix("index.html")] = item
    for cat, jogo in json.loads((raiz / "catalogo.json").read_text()):
        pasta = f"jogos/{cat}/{jogo}/"
        for sufixo in ("", "vitrine.json", "capa.svg"):
            if pasta + sufixo not in links:
                raise ValueError("Jogo incompleto: " + pasta)
    if "" not in links or not any(k.startswith("testes/") for k in links):
        raise ValueError("Falta a vitrine ou o acervo de prévias.")
    return links


def conferir(site, links):
    def verificar(nome):
        url = BASE + site + "/" + quote(nome)
        tamanho, esperado = links[nome]
        for tentativa in range(4):
            try:
                with urlopen(url, timeout=60) as r:
                    if r.status != 200 or r.url != url:
                        raise ValueError("Resposta ou redirecionamento inesperado")
                    if nome.endswith(".wasm") and r.headers.get_content_type() != "application/wasm":
                        raise ValueError("MIME incorreto para WebAssembly")
                    if hashlib.sha256(r.read(tamanho + 1)).digest() != esperado:
                        raise ValueError("Conteúdo diferente")
                return
            except (OSError, ValueError) as erro:
                if tentativa == 3:
                    return f"{url} — {erro}"
                time.sleep(8 * (tentativa + 1))
    with ThreadPoolExecutor(max_workers=5) as pool:
        erros = list(filter(None, pool.map(verificar, links)))
    for erro in erros:
        print(erro)
    print(f"{site} — {len(links)-len(erros)}/{len(links)} endereços conferidos por HTTPS")
    if erros:
        raise ValueError("Verifique os links divergentes.")


def distribuicao(raiz, somente_novas=False):
    with TemporaryDirectory() as d:
        destino = Path(d)
        montar(git("rev-parse", "HEAD").decode().strip(), destino)
        if (raiz / "catalogo.json").read_bytes() != (destino / "catalogo.json").read_bytes():
            raise ValueError("Catálogo divergente da vitrine validada.")
        (destino / "previas.json").write_bytes((raiz / "previas.json").read_bytes())
        versoes = json.loads((destino / "previas.json").read_text())
        codigos = set()
        for pasta in (raiz / "testes").iterdir():
            if (pasta.is_symlink() or not pasta.is_dir() or
                    {p.name for p in pasta.iterdir()} != set(ARQUIVOS)):
                raise ValueError("Pasta de testes inválida.")
            resumo = hashlib.sha256()
            copia = destino / "testes" / pasta.name
            copia.mkdir(parents=True)
            for nome in sorted(ARQUIVOS):
                f = pasta / nome
                if f.is_symlink() or not f.is_file():
                    raise ValueError("Arquivo de prévia inválido.")
                dados = f.read_bytes()
                resumo.update(nome.encode() + hashlib.sha256(dados).digest())
                (copia / nome).write_bytes(dados)
            if resumo.hexdigest()[:24] != pasta.name:
                raise ValueError("Conteúdo alterado em " + pasta.name)
            codigos.add(pasta.name)
        if any(item["codigo"] not in codigos for item in versoes.values()):
            raise ValueError("Índice aponta para prévia ausente.")
        links = inventario(destino)
    if somente_novas:
        alterados = git("diff", "--name-only", "-z", "HEAD^", "HEAD", "--", "testes").decode().split("\0")
        pastas = {nome.rpartition("/")[0] for nome in alterados if nome}
        links = {k: v for k, v in links.items() if k in ("", "catalogo.json", "previas.json")
                 or k.rpartition("/")[0] in pastas}
    return links


def preservar(antigos, novos):
    # A vitrine muda a origem dos links de compartilhamento e o catálogo pode crescer.
    for caminho, item in antigos.items():
        if caminho not in novos or (caminho not in ("", "index.html", "catalogo.json")
                                     and novos[caminho] != item):
            raise ValueError("Revisar antes de arquivar: " + caminho)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--legado", type=Path)
    parser.add_argument("--atualizacao", action="store_true")
    parser.add_argument("--local", action="store_true")
    args = parser.parse_args()
    novos = distribuicao(Path("."), args.atualizacao)
    if args.legado:
        antigos = inventario(args.legado)
        preservar(antigos, novos)
        if not args.local:
            conferir("estudio-play", antigos)
    print(f"{len(novos)} endereços selecionados no destino.")
    if not args.local:
        conferir("projetos", novos)
