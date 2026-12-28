"""Monta uma prévia Godot a partir de blobs Git, sem executar ou copiar a árvore de trabalho."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import urllib.request

# Exportação Web sem threads e com PWA do Estúdio. Nunca usar index.* ou copiar a pasta inteira.
ARQUIVOS = tuple("index." + sufixo for sufixo in (
    "html", "js", "pck", "wasm", "audio.position.worklet.js", "audio.worklet.js",
    "service.worker.js", "offline.html", "manifest.json", "144x144.png", "180x180.png",
    "512x512.png", "apple-touch-icon.png", "icon.png", "png"
))


def git(*args):
    return subprocess.check_output(["git", *args])


def pacote(versao, pasta):
    if not re.fullmatch(r"[a-f0-9]{40}", versao):
        raise ValueError("Informe o SHA completo da versão exportada.")
    if not re.fullmatch(r"jogos/[\w-]+/[\w-][\w .-]*", pasta) or ".." in pasta:
        raise ValueError("Use jogos/Categoria/Nome.")
    if git("cat-file", "-t", versao).strip() != b"commit":
        raise ValueError("Versão inválida.")
    itens = {}
    for nome in ARQUIVOS:
        caminho = f"{pasta}/{nome}"
        entrada = git("ls-tree", "-z", versao, "--", caminho)
        if not entrada.startswith((b"100644 blob ", b"100755 blob ")):
            raise ValueError(f"Arquivo ausente ou não regular: {nome}")
        dados = git("cat-file", "blob", f"{versao}:{caminho}")
        if not 0 < len(dados) < 100 * 1024**2:
            raise ValueError(f"Tamanho incompatível com Pages: {nome}")
        if nome.endswith(".png") and not dados.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError(nome)
        itens[nome] = dados
    if not itens["index.wasm"].startswith(b"\x00asm") or not itens["index.pck"].startswith(b"GDPC"):
        raise ValueError("Exportação Web incompleta.")
    config = re.search(rb'"fileSizes"\s*:\s*(\{[^}]+\})', itens["index.html"])
    if not config or json.loads(config[1]) != {
            nome: len(itens[nome]) for nome in ("index.wasm", "index.pck")}:
        raise ValueError("HTML, WASM e pacote de versões diferentes.")
    if json.loads(itens["index.manifest.json"])["start_url"] not in ("index.html", "./index.html"):
        raise ValueError("Destino do manifesto inválido.")
    return itens


def preparar(itens, raiz, *, isolado=True):
    resumo = hashlib.sha256()
    for nome, dados in sorted(itens.items()):
        resumo.update(nome.encode() + hashlib.sha256(dados).digest())
    codigo = resumo.hexdigest()[:24]
    base = raiz / "testes"
    if raiz.is_symlink() or base.is_symlink() or (raiz / ".nojekyll").is_symlink():
        raise ValueError("Destino inválido.")
    destino = base / codigo
    if destino.is_symlink():
        raise ValueError("Destino inválido.")
    if destino.exists():
        if set(p.name for p in destino.iterdir()) != set(itens) or any(
                (destino / n).is_symlink() or (destino / n).read_bytes() != d for n, d in itens.items()):
            raise ValueError("Prévia já existe com conteúdo diferente.")
    else:
        destino.mkdir(parents=True)
        for nome, dados in itens.items():
            (destino / nome).write_bytes(dados)
    if isolado:
        (raiz / ".nojekyll").touch()
    return f"testes/{codigo}"


def verificar(pasta, url):
    for nome in ARQUIVOS:
        with urllib.request.urlopen(f"{url}/{nome}", timeout=45) as resposta:
            if resposta.status != 200 or resposta.read() != (pasta / nome).read_bytes():
                raise ValueError(f"Conteúdo divergente em {nome}")
            if nome.endswith(".wasm") and resposta.headers.get_content_type() != "application/wasm":
                raise ValueError("Tipo MIME incorreto para WebAssembly.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("versao")
    parser.add_argument("pasta")
    parser.add_argument("destino", type=Path)
    parser.add_argument("--conferir", action="store_true")
    args = parser.parse_args()
    rota = preparar(pacote(args.versao, args.pasta), args.destino)
    if args.conferir:
        verificar(args.destino / rota, "https://talesjacob-gif.github.io/projetos/" + rota)
    print(rota)
