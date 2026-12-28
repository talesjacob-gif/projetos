"""Servidor da Central. No Cloud, o portal autenticado é a fronteira de acesso."""
import argparse
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path
import re
import sqlite3
from urllib.parse import unquote, urlsplit
import dados

BASE = Path(__file__).resolve().parent
RAIZ = BASE.parent
LAB = RAIZ / "aplicativos/Laboratorio-de-Avatares-3D"


def banco():
    db = sqlite3.connect(DIRETORIO / "central.sqlite", timeout=10)
    db.row_factory = sqlite3.Row
    return db


def iniciar():
    DIRETORIO.mkdir(mode=0o700, parents=True, exist_ok=True)
    with closing(banco()) as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS registros (
          id INTEGER PRIMARY KEY, projeto INTEGER, canal TEXT, texto TEXT, autor TEXT,
          quando TEXT DEFAULT CURRENT_TIMESTAMP, valor INTEGER, pedido TEXT UNIQUE);
        CREATE TABLE IF NOT EXISTS arquivos (
          id INTEGER PRIMARY KEY, projeto INTEGER, nome TEXT, conteudo TEXT, quando TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS envios (pedido TEXT PRIMARY KEY, estado TEXT);
        """)


def personagens():
    try:
        itens = json.loads((LAB / "catalogo.json").read_text(encoding="utf-8"))
        return [{"id": i["id"], "nome": i["nome"], "tipo": i["tipo"], "imagem": i["imagem"],
                 "quadro": i.get("quadro")}
                for i in itens if re.fullmatch(r"[a-z0-9-]+", i["id"])
                and re.fullmatch(r"acervo/[a-z0-9-]+[.](svg|webp|png|jpg)", i["imagem"])]
    except (OSError, ValueError, TypeError, KeyError):
        return []


def painel():
    cache = DIRETORIO / "pedidos.json"
    if not cache.exists():
        return {"issues": [], "hora": None}
    p = json.loads(cache.read_text())
    p["hora"] = int(cache.stat().st_mtime * 1000)
    return p


def contexto(db, projeto):
    return {"registros": [dict(r) for r in db.execute(
        "select id, canal, texto, autor, quando, valor from registros where projeto=? order by id", (projeto,))],
        "arquivos": [dict(r) for r in db.execute(
            "select id, nome, quando from arquivos where projeto=? order by id desc", (projeto,))]}


def gravar(db, projeto, item):
    canal, texto = item["canal"], item["texto"].strip()
    pedido = item["pedido"]
    if (canal not in dados.CANAIS or not 0 < len(texto) <= 10000
            or not re.fullmatch("[a-f0-9-]{36}", pedido)):
        raise ValueError()
    valor = None
    if canal in ("Despesa", "Receita"):
        valor = item["valor"]
        if type(valor) is not int or not 0 < valor < 10**11:
            raise ValueError()
    resposta = None
    if item.get("enviar") is True:
        if canal not in dados.modelos() or item.get("modelo") != dados.modelos()[canal]:
            raise ValueError()
        with db:
            db.execute("insert into envios values (?, 'pendente')", (pedido,))
        anteriores = contexto(db, projeto)["registros"]
        mensagens = [{"role": "user" if r["autor"] == "Tales" else "assistant", "content": r["texto"]}
                     for r in anteriores if r["canal"] == canal and r["autor"] != "Rascunho"][-12:]
        mensagens.append({"role": "user", "content": texto})
        decisoes = [r["texto"] for r in anteriores if r["canal"] == "Decisão"][-8:]
        resposta = dados.conversar(canal, mensagens, f"Projeto #{projeto}. " + "\n".join(decisoes))
    with db:
        sql = "insert into registros(projeto,canal,texto,autor,valor,pedido) values(?,?,?,?,?,?)"
        autor = "Rascunho" if canal in dados.PAPEIS and not resposta else "Tales"
        db.execute(sql, (projeto, canal, texto, autor, valor, pedido))
        if resposta:
            db.execute(sql, (projeto, canal, resposta, item["modelo"], None, None))
            db.execute("update envios set estado='concluido' where pedido=?", (pedido,))


class Central(BaseHTTPRequestHandler):
    def resposta(self, dados, tipo="application/json", status=200):
        if not isinstance(dados, bytes):
            dados = json.dumps(dados).encode()
        faixa = None
        if tipo == "video/mp4" and self.headers.get("Range"):
            total = len(dados)
            m = re.fullmatch(r"bytes=(\d+)-(\d*)", self.headers["Range"])
            inicio = int(m[1]) if m else total
            fim = min(int(m[2]), total - 1) if m and m[2] else total - 1
            if inicio > fim:
                status, dados, faixa = 416, b"", f"bytes */{total}"
            else:
                status, faixa = 206, f"bytes {inicio}-{fim}/{total}"
                dados = dados[inicio:fim + 1]
        self.send_response(status)
        if tipo == "video/mp4":
            self.send_header("Accept-Ranges", "bytes")
        if faixa:
            self.send_header("Content-Range", faixa)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(dados)))
        self.send_header("Cache-Control", "private, no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; img-src 'self' blob: data: https://raw.githubusercontent.com; "
                         "style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; "
                         "connect-src 'self' blob: data: https://api.github.com https://raw.githubusercontent.com https://talesjacob-gif.github.io; "
                         "frame-ancestors 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(dados)

    def do_GET(self):
        self.tratar(False)

    def do_POST(self):
        self.tratar(True)

    def tratar(self, escrita):
        if self.headers.get("Host") not in HOSTS:
            return self.resposta({}, status=403)
        if escrita and (self.headers.get("Origin") not in ORIGENS or
                        self.headers.get("Content-Type") != "application/json" or
                        self.headers.get("X-Estudio") != "1"):
            return self.resposta({}, status=403)
        caminho = urlsplit(self.path).path
        try:
            with closing(banco()) as db:
                if escrita:
                    limite = 100_000_000 if caminho.startswith("/api/arquivo/") else 60000
                    n = int(self.headers.get("Content-Length", 0))
                    if not 0 < n <= limite:
                        return self.resposta({}, status=413)
                    return self.post(db, caminho, json.loads(self.rfile.read(n)))
                return self.get(db, caminho)
        except sqlite3.IntegrityError:
            self.resposta({"erro": "Solicitação já registrada. Confira o histórico antes de repetir."}, status=409)
        except (KeyError, ValueError, AttributeError, TypeError):
            self.resposta({"erro": "Não foi possível validar os dados."}, status=400)
        except Exception:
            self.resposta({"erro": "Serviço indisponível. Confira o resultado antes de repetir."}, status=502)

    def get(self, db, caminho):
        if caminho == "/api/painel":
            return self.resposta({**painel(), "modelos": dados.modelos(),
                                  "github": dados.conectado(),
                                  "personagens": personagens(),
                                  "escrita": bool(dados.conectado() and os.getenv("ESTUDIO_ARTE")),
                                  "ferramentas": json.loads((BASE / "ferramentas.json").read_text())})
        if m := re.fullmatch(r"/api/projeto/(\d{1,9})", caminho):
            return self.resposta(contexto(db, int(m[1])))
        if m := re.fullmatch(r"/api/arquivo/(\d{1,9})/(\d{1,10})", caminho):
            r = db.execute("select conteudo from arquivos where projeto=? and id=?", m.groups()).fetchone()
            if r:
                return self.resposta(r[0].encode())
        if m := re.fullmatch(r"/api/material/([0-9a-f]{40})/(.+)", caminho):
            return self.resposta(dados.arquivo(m[1], unquote(m[2])), mimetypes.guess_type(caminho)[0])
        if m := re.fullmatch(r"/api/editor/(main|\d{1,9})", caminho):
            if m[1] == "main":
                if dados.conectado():
                    sha = dados.github("commits/main")["sha"]
                else:
                    import subprocess
                    sha = subprocess.check_output(["git", "rev-parse", "HEAD"]).decode().strip()
            else:
                pr = next((i for i in painel()["issues"] if i["pr"] and i["number"] == int(m[1])), {})
                sha = pr.get("sha")
            if not sha:
                return self.resposta({}, status=404)
            if dados.conectado():
                tree = dados.github(f"git/trees/{sha}?recursive=1")
                if tree.get("truncated"):
                    raise ValueError()
                arquivos = [i["path"] for i in tree["tree"] if i["type"] == "blob" and i["mode"] != "120000"
                            and 0 < i["size"] <= 100_000_000]
            else:
                import subprocess
                arquivos = subprocess.check_output(["git", "ls-tree", "-rz", "--name-only", sha]).decode().split("\0")
            if m[1] == "main":
                return self.resposta({"sha": sha, "itens": [x for x in arquivos if dados.arquivo_editor(x)]})
            return self.resposta({"sha":sha, "itens":[x for x in arquivos if re.fullmatch(
                r"ferramentas/estudio-personagens/personagens/[\w-]+\.projeto\.json", x)]})
        if caminho == "/api/ideias":
            return self.resposta([{"nome": p.stem.replace("-", " "), "texto": p.read_text()}
                                  for p in (RAIZ / "ideias").glob("*.md") if p.name != "README.md"])
        site = BASE / "site"
        if caminho in ("/logo.svg", "/apple-touch-icon.png", "/icon.png"):
            site = RAIZ
        elif caminho.startswith("/laboratorio/"):
            site = LAB
            caminho = caminho.removeprefix("/laboratorio")
        elif caminho.startswith("/ferramentas/estudio-personagens/"):
            site = RAIZ / "ferramentas/estudio-personagens"
            caminho = caminho.removeprefix("/ferramentas/estudio-personagens")
        if caminho.endswith("/"):
            caminho += "index.html"
        arq = (site / caminho.lstrip("/")).resolve()
        if arq.is_relative_to(site) and arq.is_file():
            conteudo = arq.read_bytes()
            if arq == RAIZ / "ferramentas/estudio-personagens/index.html":
                conteudo = conteudo.replace(b"<head>", b'<head><meta name="central" content="privada">')
            return self.resposta(conteudo, mimetypes.guess_type(arq.name)[0] or "application/octet-stream")
        self.resposta({}, status=404)

    def post(self, db, caminho, item):
        if m := re.fullmatch(r"/api/arte/([1-9]\d{0,8})", caminho):
            if not (dados.conectado() and os.getenv("ESTUDIO_ARTE")):
                return self.resposta({}, status=403)
            pedido = item["pedido"]
            if not re.fullmatch("[a-f0-9-]{36}", pedido):
                raise ValueError()
            numero = int(m[1])
            dados.conferir_comando(numero, item)
            with db:
                db.execute("insert into envios values (?, 'pendente')", (pedido,))
            url = f"https://api.github.com/{dados.ORIGEM}/issues/{numero}/comments"
            dados.requisicao(url, {"Authorization": "Bearer " + os.environ["ESTUDIO_ARTE"]},
                             {"body": item["comando"]})
            with db:
                db.execute("update envios set estado='concluido' where pedido=?", (pedido,))
            return self.resposta({"ok": True})
        if caminho == "/api/sincronizar" and dados.conectado():
            novo = dados.sincronizar()
            import tempfile
            with tempfile.NamedTemporaryFile("w", dir=DIRETORIO, delete=False) as temp:
                json.dump(novo, temp)
            os.replace(temp.name, DIRETORIO / "pedidos.json")
            return self.resposta({"ok": True})
        if m := re.fullmatch(r"/api/(arquivo|projeto)/(\d{1,9})", caminho):
            projeto = int(m[2])
            if m[1] == "arquivo":
                if not isinstance(item["partes"], list) or not isinstance(item["nome"], str):
                    raise ValueError()
                with db:
                    db.execute("insert into arquivos(projeto,nome,conteudo) values(?,?,?)",
                               (projeto, item["nome"][:120], json.dumps(item, ensure_ascii=False)))
            else:
                gravar(db, projeto, item)
            return self.resposta(contexto(db, projeto))
        self.resposta({}, status=404)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dados", type=Path, required=True)
    parser.add_argument("--porta", type=int, default=3000)
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--github-cli", action="store_true", help="Ler projetos pela sessão local do gh")
    args = parser.parse_args()
    dados.USAR_CLI = args.github_cli
    DIRETORIO = args.dados.resolve()
    if DIRETORIO.is_relative_to(RAIZ):
        parser.error("Use um diretório privado fora do repositório.")
    os.umask(0o077)
    HOSTS = {f"127.0.0.1:{args.porta}", f"localhost:{args.porta}"}
    ORIGENS = {"http://" + h for h in HOSTS}
    if args.preview:
        portal = os.environ["CODEX_PREVIEW_HOST"]
        if not re.fullmatch(r"[a-f0-9]+--3000--preview\.chatgpt\.site", portal):
            parser.error("Use o portal autenticado do ambiente.")
        HOSTS.add(portal)
        ORIGENS.add("https://" + portal)
    iniciar()
    ThreadingHTTPServer(("0.0.0.0" if args.preview else "127.0.0.1", args.porta), Central).serve_forever()
