"""Monta o que o Painel lê, o catálogo dos jogos e a lista de aplicativos, e os arquivos públicos dos projetos em main."""
import argparse
import json
from pathlib import Path
import re

from publicar import git, pacote

PAINEL = "aplicativos/Painel-do-Estudio/"
RAIZ = ("index.html", "icon.png", "apple-touch-icon.png", "logo.svg",
        *(PAINEL + n for n in ("index.html", "sw.js", "icone/icone-180.png", "icone/icone-192.png", "icone/icone.svg")))
# Somente os oito jogos HTML já publicados. Jogos novos passam pela validação Godot.
HTML = {"Acao/Fagulha", "Aventura-e-RPG/O-Faroleiro-de-Vela-Alta", "Testes/Farol-de-Ecos",
        "Testes/Pastor-de-Nuvens", "Testes/Pipa-no-vento", "Testes/Pontes-de-Sombra",
        "Testes/Trilha-dos-vagalumes", "Testes/damas"}
RECURSOS = ("index.html", "manifest.webmanifest", "sw.js", "service-worker.js", "game.js",
            "styles.css", "icon.svg", "icons/icon-192.svg", "icons/icon-512.svg")
FICHA = re.compile(r"jogos/([\w-]+)/([\w-][\w .-]*)/vitrine\.json")


def limite(raiz, *, excluir=()):
    tamanho = 0
    for p in raiz.rglob("*"):
        if ".git" in p.relative_to(raiz).parts or any(p.is_relative_to(raiz / i) for i in excluir):
            continue
        if p.is_symlink():
            raise ValueError("O site não admite links simbólicos.")
        if p.is_file():
            tamanho += p.stat().st_size
    if tamanho > 950_000_000:
        raise ValueError("Site perto do limite do Pages. Revise a retenção.")
    return tamanho


def montar(versao, raiz):
    if not re.fullmatch("[a-f0-9]{40}", versao) or raiz.is_symlink():
        raise ValueError("Versão ou destino inválido.")
    raiz.mkdir(parents=True, exist_ok=True)
    limite(raiz)
    entradas = {}
    for item in git("ls-tree", "-rz", versao).split(b"\0"):
        if item:
            info, nome = item.split(b"\t", 1)
            entradas[nome.decode()] = info.split()[0]

    def ler(nome):
        if entradas.get(nome) not in (b"100644", b"100755"):
            raise ValueError("Arquivo ausente ou especial: " + nome)
        return git("cat-file", "blob", versao + ":" + nome)

    def gravar(nome, dados):
        arquivo = raiz / nome
        arquivo.parent.mkdir(parents=True, exist_ok=True)
        arquivo.write_bytes(dados)

    aplicativos = json.loads(ler("aplicativos.json"))
    for app in aplicativos:
        nome = app["pasta"]
        if not re.fullmatch(r"[A-Za-z0-9_-]+", nome) or nome == "Laboratorio-de-Avatares-3D":
            raise ValueError("Aplicativo inválido")
        base = "aplicativos/" + nome + "/"
        # Quem diz se é protótipo é o arquivo na pasta do projeto.
        app["prototipo"] = base + "PROTOTIPO.md" in entradas
        gravar(base + "index.html", ler(base + "index.html"))
        for item in entradas:
            if item.startswith(base) and re.fullmatch(
                r"logo[.]svg|(?:src|bibliotecas|dados|modelos)/[\w./-]+(?:[.](?:js|css|json|glb)|LICENSE)",
                item[len(base):],
            ):
                gravar(item, ler(item))

    catalogo = []
    for nome in sorted(entradas):
        m = FICHA.fullmatch(nome)
        if not m:
            continue
        pasta = nome.removesuffix("vitrine.json")
        if ".." in pasta or pasta + "PROTOTIPO.md" in entradas:
            continue
        ficha = json.loads(ler(nome))
        if not all(isinstance(ficha.get(x), str) and ficha[x].strip() for x in ("nome", "frase")):
            raise ValueError("Falta o nome ou a frase em " + nome)
        if "/".join(m.groups()) in HTML:
            itens = {n: ler(pasta + n) for n in RECURSOS if pasta + n in entradas}
            if "index.html" not in itens:
                raise ValueError("Falta a página do jogo.")
        else:
            itens = pacote(versao, pasta[:-1])
        for n, dados in itens.items():
            gravar(pasta + n, dados)
        gravar(nome, ler(nome))
        catalogo.append(m.groups())
    if not catalogo:
        raise ValueError("Catálogo vazio.")
    for nome in RAIZ:
        gravar(nome, ler(nome))
    gravar(".nojekyll", b"")
    gravar("catalogo.json", (json.dumps(catalogo, indent=2) + "\n").encode())
    gravar("aplicativos.json", (json.dumps(aplicativos, ensure_ascii=False, indent=2) + "\n").encode())
    print(f"{len(catalogo)} jogos, {limite(raiz)} bytes no site.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("destino", type=Path)
    args = parser.parse_args()
    montar(git("rev-parse", "HEAD").decode().strip(), args.destino)
