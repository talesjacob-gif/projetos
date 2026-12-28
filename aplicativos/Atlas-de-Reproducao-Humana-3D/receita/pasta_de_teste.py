"""Monta a pasta do link privado de teste, com os modelos em texto.
Uso: python3 receita/pasta_de_teste.py <pasta nova>"""
import base64, json, shutil, sys
from pathlib import Path

raiz, destino = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
destino.mkdir(parents=True)  # falha se a pasta já existe, para não apagar nada
for nome in ("index.html", "logo.svg"):
    shutil.copy(raiz / nome, destino)
for nome in ("src", "dados", "bibliotecas"):
    shutil.copytree(raiz / nome, destino / nome)
(destino / "modelos").mkdir()
for glb in (raiz / "modelos").glob("*.glb"):
    (destino / "modelos" / f"{glb.stem}.json").write_text(json.dumps(base64.b64encode(glb.read_bytes()).decode()))
pagina = destino / "index.html"
html = pagina.read_text()
assert html.count("<html ") == 1
pagina.write_text(html.replace("<html ", '<html data-modelos="texto" '))
