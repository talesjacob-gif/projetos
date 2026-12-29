#!/usr/bin/env python3
"""Cria dados.js com uma foto dos projetos. Só para o protótipo. Rode na raiz do repositório."""
import datetime, glob, json, os, re, subprocess

REPO = "talesjacob-gif/projetos"
SITE = "https://talesjacob-gif.github.io/projetos/"


def api(caminho):
    return json.loads(subprocess.check_output(["gh", "api", f"repos/{REPO}/{caminho}"], text=True))


projetos = []
for ficha in sorted(glob.glob("jogos/*/*/vitrine.json")):
    pasta = os.path.dirname(ficha)
    projetos.append({"nome": json.load(open(ficha, encoding="utf-8"))["nome"], "tipo": "Jogo",
                     "etapa": None, "situacao": "Pronto", "link": SITE + pasta + "/",
                     "nota": "Publicado antes do processo novo."})
for pasta in sorted(glob.glob("jogos/*/*")):
    if not os.path.isdir(pasta) or os.path.exists(pasta + "/vitrine.json"):
        continue
    proto = os.path.exists(pasta + "/PROTOTIPO.md")
    tem = os.path.exists(pasta + "/index.html")
    projetos.append({"nome": os.path.basename(pasta).replace("-", " "), "tipo": "Jogo", "etapa": None,
                     "situacao": "Testando" if proto and tem else "A fazer",
                     "link": SITE + pasta + "/" if tem else None,
                     "nota": "Protótipo anterior ao processo novo." if proto else "Ainda sem versão para testar."})
for app in json.load(open("aplicativos.json", encoding="utf-8")):
    projetos.append({"nome": app["nome"], "tipo": "Aplicativo", "etapa": None,
                     "situacao": "Testando" if app.get("prototipo") else "Pronto",
                     "link": f"{SITE}aplicativos/{app['pasta']}/", "nota": "Criado antes do processo novo."})

pulls = api("pulls?state=open&per_page=100")
for issue in api("issues?state=open&per_page=100"):
    if "pull_request" in issue or issue["title"].startswith("Infraestrutura"):
        continue
    corpo = issue["body"] or ""
    categoria = re.search(r"### Categoria\s+(.+)", corpo)
    app = bool(categoria) and categoria[1].strip() == "Aplicativos"
    pr = next((p for p in pulls if re.search(rf"closes #{issue['number']}\b", p["body"] or "", re.I)), None)
    item = {"nome": issue["title"], "tipo": "Aplicativo" if app else "Jogo", "etapa": 0, "situacao": "A fazer",
            "link": None, "nota": "Pedido aberto.", "issue": issue["html_url"]}
    if pr:
        item.update(etapa=None, situacao="Testando", nota="Entrega em revisão.", issue=issue["html_url"])
    if issue["title"] == "Painel-do-Estudio":
        item.update(nome="Painel do Estúdio", etapa=1, situacao="Testando", nota="Protótipo para o seu teste.", link=None)
    projetos.append(item)

hoje = datetime.date.today().strftime("%d/%m/%Y")
open("aplicativos/Painel-do-Estudio/dados.js", "w", encoding="utf-8").write(
    "const DADOS=" + json.dumps({"data": hoje, "projetos": projetos}, ensure_ascii=False, indent=1) + ";\n")
print(len(projetos), "projetos")
