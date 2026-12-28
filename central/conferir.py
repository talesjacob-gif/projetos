"""Confere os endereços de distribuição e os bytes servidos pelo Pages, sem credenciais."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import time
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


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("site", choices=("projetos", "estudio-play"))
    parser.add_argument("raiz", type=Path)
    args = parser.parse_args()
    conferir(args.site, inventario(args.raiz))
