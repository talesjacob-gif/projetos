"""Gera jogos.json, a lista que a vitrine (index.html) mostra, com a ficha de cada jogo. Ver VITRINE.md."""
import json
from pathlib import Path
import re

LISTA = "jogos.json"


def ler_ficha(pasta):
    """Ficha com erro não derruba a vitrine: o jogo entra com o nome da pasta e a logo do Estúdio."""
    try:
        ficha = json.loads((pasta / "vitrine.json").read_text(encoding="utf-8"))
        if not isinstance(ficha, dict):
            raise ValueError("a ficha precisa ser um objeto")
    except FileNotFoundError:
        return {}
    except ValueError as erro:
        print(f"::warning::Ficha com erro em {pasta}: {erro}")
        return {}
    ficha = {k: ficha[k].strip() for k in ("nome", "tag", "frase", "capa")
             if isinstance(ficha.get(k), str) and ficha[k].strip()}
    capa = ficha.get("capa")
    if capa and not re.match(r"https?:|/", capa) and not (pasta / capa).is_file():
        print(f"::warning::Capa não encontrada em {pasta}: {capa}")
        del ficha["capa"]
    return ficha


def listar(raiz):
    """Só entra pasta com index.html, ou seja, jogo que abre no navegador."""
    return [{"categoria": p.parent.parent.name, "pasta": p.parent.name, **ler_ficha(p.parent)}
            for p in sorted((raiz / "jogos").glob("*/*/index.html"))]


def main(raiz=Path(".")):
    jogos = listar(raiz)
    if not jogos:
        raise SystemExit("Nenhum jogo encontrado. A lista anterior foi mantida.")
    (raiz / LISTA).write_text(json.dumps(jogos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(jogos)} jogos na vitrine.")


if __name__ == "__main__":
    main()
