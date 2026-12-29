from contextlib import closing
from pathlib import Path
import sqlite3
import sys
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import dados
import publicar
import servidor


class Separacao(unittest.TestCase):
    def test_montagem_e_repeticao(self):
        versao = publicar.git("rev-parse", "HEAD").strip().decode()
        itens = publicar.pacote(versao, "jogos/Quebra-cabeca/Molho-de-Chaves")
        with tempfile.TemporaryDirectory() as tmp:
            destino = Path(tmp)
            rota = publicar.preparar(itens, destino)
            self.assertEqual(publicar.preparar(itens, destino), rota)
            self.assertEqual(set(p.name for p in (destino / rota).iterdir()), set(publicar.ARQUIVOS))
            self.assertEqual(set(p.name for p in destino.iterdir()), {"testes", ".nojekyll"})
            (destino / rota / "index.html").write_text("alterado")
            with self.assertRaises(ValueError):
                publicar.preparar(itens, destino)

    def test_rejeita_atalhos(self):
        for caminho in ("jogos/../privado", ".github/scripts", "jogos/A/B/godot"):
            with self.assertRaises(ValueError):
                publicar.pacote("a"*40, caminho)
        with patch("publicar.git", side_effect=[b"commit", b"120000 blob abc\tindex.html"]):
            with self.assertRaises(ValueError):
                publicar.pacote("a"*40, "jogos/A/B")
        for arquivo in ("README.md", "1.jpg/../../arquivo", ".git/config", "central.sqlite"):
            with self.assertRaises(ValueError):
                dados.arquivo("b"*40, arquivo)

    def test_banco(self):
        with tempfile.TemporaryDirectory() as tmp:
            servidor.DIRETORIO = Path(tmp)
            servidor.iniciar()
            with closing(servidor.banco()) as db:
                item = dict(canal="Muse", texto="Uma ideia", pedido=str(uuid4()))
                servidor.gravar(db, 112, item)
                self.assertEqual(servidor.contexto(db, 112)["registros"][0]["autor"], "Rascunho")
                self.assertFalse(servidor.contexto(db, 115)["registros"])
                with self.assertRaises(sqlite3.IntegrityError):
                    servidor.gravar(db, 112, item)
                with patch("dados.modelos", return_value={"Claude": "teste"}), patch("dados.conversar",return_value="ok") as api:
                    item.update(canal="Claude",texto="Teste",pedido=str(uuid4()),enviar=True,modelo="teste")
                    servidor.gravar(db, 112, item)
                    with self.assertRaises(sqlite3.IntegrityError):
                        servidor.gravar(db, 112, item)
                    api.assert_called_once()
                    self.assertNotIn("Uma ideia",str(api.call_args))

    def test_entregas(self):
        web, jogo = "aplicativos/Novo/", "jogos/Acao/Um jogo/"
        arquivos = [{"filename": web + "index.html", "status": "added"},
                    {"filename": web + "testes/index.html", "status": "added"},
                    {"filename": jogo + "PROTOTIPO.md", "status": "removed"},
                    {"filename": jogo + "novo.html", "previous_filename": jogo + "index.html", "status": "renamed"},
                    {"filename": "AGENTS.md", "status": "modified"}]
        pr = {"number": 7, "title": "Novo", "draft": True, "body": "Closes #6\r\nTexto", "base": {"ref": "main"},
              "head": {"sha": "b" * 40, "repo": {"id": 1507707017}}}
        respostas = {"commits/main": {"sha": "a" * 40}, "pulls/7/files?per_page=100&page=1": arquivos,
                     f"git/trees/{'a' * 40}?recursive=1": {"truncated": False, "tree": [
                         {"type": "blob", "path": jogo + "index.html"}, {"type": "blob", "path": jogo + "godot/index.html"},
                         {"type": "tree", "path": web + "index.html"}]}}
        with patch("dados.github", side_effect=respostas.get):
            r = dados.entregas([pr])
            self.assertEqual(r["main"], {"sha": "a" * 40, "marcos": [jogo + "index.html"]})
            self.assertEqual(r["prs"], [{"number": 7, "title": "Novo", "draft": True, "linha": "Closes #6",
                "base": "main", "sha": "b" * 40, "pastas": ["aplicativos/Novo", "jogos/Acao/Um jogo"],
                "entrou": [web + "index.html"], "saiu": [jogo + "PROTOTIPO.md", jogo + "index.html"]}])
            for repo in (None, {"id": 1}):
                self.assertIsNone(dados.entregas([{**pr, "head": {"sha": "b" * 40, "repo": repo}}])["prs"][0]["sha"])

    def test_arte(self):
        with patch("dados.github",return_value={"state":"open","updated_at":"a","body":"### Categoria","object":{"sha":"nova"}}):
            dados.conferir_comando(112,dict(comando="/arte 1",atualizado="a",arte="nova"))
            for c in ("/arte 2","/arte 4","/arte @claude","/arte 1\n---","texto"):
                with self.assertRaises(ValueError):
                    dados.conferir_comando(112,dict(comando=c,atualizado="a",arte="antiga"))


if __name__ == "__main__":
    unittest.main()
