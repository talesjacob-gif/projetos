"""Processa avisos do Godot em projetos. O Play recebe apenas os arquivos jogáveis."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import time
from urllib.parse import unquote

from publicar import pacote, preparar, verificar
from vitrine import limite

REPO = "talesjacob-gif/projetos"
SITE = "https://talesjacob-gif.github.io/estudio-play/"
MARCA = re.compile(r"<!-- estudio-play pr=(\d+) versao=([a-f0-9]{40}) pasta=(jogos/[^/\s]+/[^/\s]+) -->")
BOT = "github-actions[bot]"


def api(caminho, *args):
    return json.loads(subprocess.check_output(["gh", "api", f"repos/{REPO}/{caminho}", *args]))


def paginas(caminho):
    for pagina in range(1, 21):
        dados = api(f"{caminho}?per_page=100&page={pagina}")
        yield from dados
        if len(dados) < 100:
            return
    raise ValueError("Lista incompleta.")


def entrega(pr):
    if (pr["draft"] or pr["state"] != "open" or pr["base"]["ref"] != "main"
            or (pr["head"]["repo"] or {}).get("full_name") != REPO):
        return
    pedido = re.fullmatch(r"Closes\s+#([1-9]\d*)", (pr["body"] or "").split("\n")[0].strip(), re.I)
    if not pedido:
        return
    n = pedido[1]
    issue = api(f"issues/{n}")
    if issue["state"] != "open" or "pull_request" in issue:
        return
    comentarios = [c for c in paginas(f"issues/{n}/comments") if c["user"]["login"] == BOT]
    for c in reversed(comentarios):
        for numero, sha, caminho in MARCA.findall(c["body"]):
            pasta = unquote(caminho)
            if (int(numero) != pr["number"] or pr["head"]["sha"] != sha or ".." in pasta
                    or not re.fullmatch(r"jogos/[\w-]+/[\w-][\w .-]*", pasta)
                    or pasta.split("/")[-1] != issue["title"]):
                continue
            marca = f"<!-- play-ok pr={numero} versao={sha} aviso={c['id']} -->"
            if any(marca in x["body"] for x in comentarios):
                return
            if not any(item["sha"] == sha for item in paginas(f"pulls/{numero}/commits")):
                return
            return dict(issue=n, pr=pr["number"], sha=sha, pasta=pasta, marca=marca)


def montar(raiz):
    pendentes = []
    limite(raiz)
    for pr in paginas("pulls"):
        item = entrega(pr)
        if item:
            rota = preparar(pacote(item["sha"], item["pasta"]), raiz)
            pendentes.append(dict(item, rota=rota))
    limite(raiz)
    return pendentes


def anunciar(raiz, item):
    url = SITE + item["rota"]
    for tentativa in range(18):
        try:
            verificar(raiz / item["rota"], url)
            break
        except (OSError, ValueError):
            if tentativa == 17:
                raise
            time.sleep(10)
    # Uma nova exportação, o fechamento da issue ou um merge podem ter ocorrido.
    atual = entrega(api(f"pulls/{item['pr']}"))
    if not atual or atual["marca"] != item["marca"] or atual["issue"] != item["issue"]:
        return
    texto = f"{item['marca']}\n[**Jogar prévia no Estúdio Play**]({url}/) · versão {item['sha'][:7]}"
    api(f"issues/{item['issue']}/comments", "-f", "body=" + texto)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("etapa", choices=["preparar", "anunciar"])
    parser.add_argument("raiz", type=Path)
    parser.add_argument("controle", type=Path)
    args = parser.parse_args()
    if args.controle.resolve().is_relative_to(args.raiz.resolve()):
        raise ValueError("Controle privado dentro do site.")
    if args.etapa == "preparar":
        itens = montar(args.raiz)
        args.controle.write_text(json.dumps(itens))
        print(f"{len(itens)} prévia(s) para conferir.")
    else:
        for item in json.loads(args.controle.read_text()):
            anunciar(args.raiz, item)
