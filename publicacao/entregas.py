"""Atualiza as listas do Painel e adiciona exportações públicas sem executar código dos PRs."""
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import unicodedata
from urllib.parse import unquote

from publicar import git, pacote, preparar
from catalogo import limite, montar

ORIGEM = 1507707017
LABORATORIO = "aplicativos/Laboratorio-de-Avatares-3D"
BOT = "github-actions[bot]"
AVISO = re.compile(r"https://raw\.githack\.com/talesjacob-gif/projetos/"
                   r"([a-f0-9]{40})/(jogos/[^/\s]+/[^/\s]+)/index\.html(?=$|[\s)])")


def chave(nome):
    # O título da issue pode ter espaço e acento. A pasta usa hífen.
    simples = unicodedata.normalize("NFD", nome).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", simples).strip("-")


def api(caminho):
    return json.loads(subprocess.check_output(["gh", "api", f"repositories/{ORIGEM}/{caminho}"]))


def paginas(caminho):
    for pagina in range(1, 21):
        dados = api(f"{caminho}?per_page=100&page={pagina}")
        yield from dados
        if len(dados) < 100:
            return
    raise ValueError("Lista incompleta.")


def entrega(pr, confirmadas):
    if (pr["draft"] or pr["state"] != "open" or pr["base"]["ref"] != "main"
            or (pr["head"]["repo"] or {}).get("id") != ORIGEM):
        return
    pedido = re.fullmatch(r"Closes\s+#([1-9]\d*)", (pr["body"] or "").partition("\n")[0].strip(), re.I)
    if not pedido:
        return
    n = pedido[1]
    sha = pr["head"]["sha"]
    anterior = confirmadas.get(n, {})
    if anterior.get("versao") == sha and anterior.get("pr") == pr["number"]:
        return
    issue = api(f"issues/{n}")
    # A issue pode estar fechada: a revisão de um jogo publicado continua no PR aberto.
    if "pull_request" in issue:
        return
    for c in reversed(list(paginas(f"issues/{n}/comments"))):
        autor = c["user"] or {}
        if (autor.get("login") != BOT or autor.get("id") != 41898282
                or c["id"] <= anterior.get("aviso", 0)):
            continue
        for versao, caminho in AVISO.findall(c["body"] or ""):
            pasta = unquote(caminho)
            if (versao != sha or ".." in pasta or not re.fullmatch(r"jogos/[\w-]+/[\w-][\w .-]*", pasta)
                    or chave(pasta.split("/")[-1]) != chave(issue["title"])):
                continue
            if not any(item["sha"] == sha for item in paginas(f"pulls/{pr['number']}/commits")):
                return
            return n, pasta, dict(aviso=c["id"], pr=pr["number"], versao=sha)


def incluir(pr, raiz, confirmadas):
    item = entrega(pr, confirmadas)
    if not item:
        return
    n, pasta, dados = item
    # Apenas os objetos Git da ponta confirmada. Nunca faça checkout da branch de um jogo.
    git("fetch", "--no-tags", "--depth=1", "origin", f"refs/pull/{int(pr['number'])}/head")
    if git("rev-parse", "FETCH_HEAD").decode().strip() != dados["versao"]:
        return
    itens = pacote(dados["versao"], pasta)
    if entrega(api(f"pulls/{pr['number']}"), confirmadas) != item:
        return
    rota = preparar(itens, raiz, isolado=False)
    confirmadas[n] = dict(dados, codigo=rota.split("/")[1])


def atualizar(raiz):
    indice = raiz / "previas.json"
    listas = [raiz / n for n in ("catalogo.json", "aplicativos.json")]
    if indice.is_symlink() or any(f.is_symlink() for f in listas):
        raise ValueError("Índice inválido.")
    with TemporaryDirectory() as d:
        montar(git("rev-parse", "HEAD").decode().strip(), Path(d))
        for f in listas:
            f.write_bytes(Path(d, f.name).read_bytes())
    confirmadas = json.loads(indice.read_text())
    for pr in paginas("pulls"):
        incluir(pr, raiz, confirmadas)
    indice.write_text(json.dumps(confirmadas, ensure_ascii=False, indent=2) + "\n")
    # Calcula o limite sobre o site completo, incluindo as prévias históricas.
    # O Pages não inclui a pasta de modelos. Se a configuração mudar, contar tudo.
    config = (raiz / "_config.yml").read_text().splitlines()
    regras = [linha.strip() for linha in config if linha.strip() and not linha.lstrip().startswith("#")]
    excluir = (LABORATORIO,) if regras == ["exclude:", "- " + LABORATORIO] else ()
    limite(raiz, excluir=excluir)


if __name__ == "__main__":
    atualizar(Path("."))
