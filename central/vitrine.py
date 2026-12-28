"""Exporta somente a vitrine e os arquivos de execução dos jogos aprovados em main."""
import argparse
import json
from pathlib import Path
import re

from publicar import git, pacote

RAIZ = ("index.html", "aplicativos.json", "capas/atlas.svg", "manifest.webmanifest", "icon.png", "apple-touch-icon.png", "logo.svg",
        "capas/destaque.svg", "capas/fagulha.svg", "capas/o-faroleiro-de-vela-alta.svg",
        "capas/farol-de-ecos.svg", "capas/o-faroleiro-godot.svg", "capas/pastor-de-nuvens.svg",
        "capas/pipa-no-vento.svg", "capas/pontes-de-sombra.svg", "capas/trilha-dos-vagalumes.svg",
        "capas/damas.svg", "capas/pasqualin.svg")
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

    for app in json.loads(ler("aplicativos.json")):
        nome = app["pasta"]
        if not re.fullmatch(r"[A-Za-z0-9_-]+", nome) or nome == "Laboratorio-de-Avatares-3D":
            raise ValueError("Aplicativo inválido")
        base = "aplicativos/" + nome + "/"
        if bool(app["prototipo"]) != (base + "PROTOTIPO.md" in entradas):
            raise ValueError("Confira a indicação de protótipo de " + nome)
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
        if (set(ficha) != {"nome", "tag", "frase", "capa"} or ficha["capa"] != "capa.svg"
                or not all(isinstance(x, str) for x in ficha.values())):
            raise ValueError("Confira os campos públicos de " + nome)
        if "/".join(m.groups()) in HTML:
            itens = {n: ler(pasta + n) for n in RECURSOS if pasta + n in entradas}
            if "index.html" not in itens:
                raise ValueError("Falta a página do jogo.")
        else:
            itens = pacote(versao, pasta[:-1])
        for n, dados in itens.items():
            gravar(pasta + n, dados)
        gravar(nome, ler(nome))
        gravar(pasta + "capa.svg", ler(pasta + "capa.svg"))
        catalogo.append(m.groups())
    if not catalogo:
        raise ValueError("Vitrine vazia.")
    for nome in RAIZ:
        gravar(nome, ler(nome))
    gravar(".nojekyll", b"")
    gravar("catalogo.json", (json.dumps(catalogo, indent=2) + "\n").encode())
    print(f"{len(catalogo)} jogos, {limite(raiz)} bytes no site.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("destino", type=Path)
    args = parser.parse_args()
    montar(git("rev-parse", "HEAD").decode().strip(), args.destino)
