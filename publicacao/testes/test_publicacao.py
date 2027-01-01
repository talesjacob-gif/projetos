import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import catalogo
import conferir
import entregas
import publicar

SHA = "a" * 40
PR = {"number": 113, "body": "Closes #112\r\n", "draft": False, "state": "open",
      "base": {"ref": "main"}, "head": {"repo": {"id": entregas.ORIGEM, "full_name": "talesjacob-gif/projetos"}, "sha": SHA}}
AVISO = {"id": 50, "user": {"login": entregas.BOT, "id": 41898282},
         "body": f"https://raw.githack.com/talesjacob-gif/projetos/{SHA}/jogos/Acao/Dois%20nomes/index.html"}


class Publicacao(unittest.TestCase):
    def test_selecao(self):
        comentarios = [AVISO]
        respostas = {"issues/112/comments": comentarios, "pulls/113/commits": [{"sha": SHA}]}
        with patch("entregas.api", return_value={"state": "open", "title": "Dois nomes"}), \
                patch("entregas.paginas", side_effect=respostas.get):
            item = entregas.entrega(PR, {})
            self.assertEqual(item, ("112", "jogos/Acao/Dois nomes", dict(versao=SHA, pr=113, aviso=50)))
            # Pasta com hífen e issue com espaço e acento são o mesmo projeto. Issue fechada não esconde a revisão.
            for issue in ({"state": "closed", "title": "Dois-nomes"}, {"state": "open", "title": "Dóis Nomes"}):
                with patch("entregas.api", return_value=issue):
                    self.assertEqual(entregas.entrega(PR, {}), item)
            with patch("entregas.api", return_value={"state": "open", "title": "Dois nomes", "pull_request": {}}):
                self.assertIsNone(entregas.entrega(PR, {}))
            for alteracao in ({"state": "closed"}, {"draft": True}, {"body": "Refs #112"},
                              {"base": {"ref": "outra"}}, {"head": {"repo": None}},
                              {"head": {"repo": {"id": 1}}}, {"head": {**PR["head"], "sha": "b"*40}}):
                self.assertIsNone(entregas.entrega({**PR, **alteracao}, {}))
            for mudanca in ({"user": {"login": entregas.BOT, "id": 2}},
                            {"body": AVISO["body"].replace("projetos", "outro")},
                            {"body": AVISO["body"].replace("Acao", "%2e%2e")},
                            {"body": AVISO["body"].replace("Dois", "Tres")}):
                comentarios[:] = [{**AVISO, **mudanca}]
                self.assertIsNone(entregas.entrega(PR, {}))
            comentarios[:] = [AVISO]
            self.assertIsNone(entregas.entrega(PR, {"112": item[2]}))
            self.assertIsNone(entregas.entrega(PR, {"112": {"aviso": 51}}))
            respostas["pulls/113/commits"] = []
            self.assertIsNone(entregas.entrega(PR, {}))

    def test_troca_de_versao(self):
        item = ("112", "jogos/Acao/Dois nomes", dict(versao=SHA, pr=113, aviso=50))
        for commit, atual in (("b"*40, item), (SHA, None), (SHA, item)):
            with TemporaryDirectory() as d, patch("entregas.entrega", side_effect=[item, atual]), \
                    patch("entregas.api", return_value=PR), patch("entregas.git", return_value=commit.encode()), \
                    patch("entregas.pacote", return_value={"index.html": b"teste"}) as pacote:
                r = Path(d)
                versoes = {}
                entregas.incluir(PR, r, versoes)
                self.assertFalse((r / ".nojekyll").exists())
                if commit != SHA:
                    pacote.assert_not_called()
                if commit != SHA or not atual:
                    self.assertFalse(versoes)
                    self.assertFalse((r / "testes").exists())
                else:
                    self.assertEqual((r / "testes" / versoes["112"]["codigo"] / "index.html").read_bytes(), b"teste")

    def test_tamanho_do_pages(self):
        with TemporaryDirectory() as d:
            raiz = Path(d)
            lab = raiz / entregas.LABORATORIO
            lab.mkdir(parents=True)
            (lab / "modelo.blend").write_bytes(b"fonte")
            (lab.parent / "README.md").write_bytes(b"publico")
            self.assertEqual(catalogo.limite(raiz), 12)
            self.assertEqual(catalogo.limite(raiz, excluir=(entregas.LABORATORIO,)), 7)
            self.assertIn("  - " + entregas.LABORATORIO, Path("_config.yml").read_text().splitlines())

    def test_site(self):
        versao = publicar.git("rev-parse", "HEAD").decode().strip()
        with TemporaryDirectory() as d:
            r = Path(d)
            (r / "testes").mkdir()
            (r / "testes/preservar").write_text("ok")
            catalogo.montar(versao, r)
            self.assertEqual((r / "testes/preservar").read_text(), "ok")
            self.assertIn(catalogo.PAINEL, (r / "index.html").read_text())
            # As listas que o Painel lê são as mesmas que estão em main.
            for lista in ("catalogo.json", "aplicativos.json"):
                self.assertEqual((r / lista).read_bytes(), Path(lista).read_bytes())
            esperados = {*catalogo.RAIZ, ".nojekyll", "catalogo.json", "aplicativos.json", "testes/preservar"}
            for app in json.loads((r / "aplicativos.json").read_text()):
                pasta = r / "aplicativos" / app["pasta"]
                self.assertTrue((pasta / "index.html").is_file())
                self.assertFalse((pasta / "receita").exists())
                self.assertFalse((pasta / "testes").exists())
                esperados.update(str(p.relative_to(r)) for p in pasta.rglob("*") if p.is_file())
            for cat, nome in json.loads((r / "catalogo.json").read_text()):
                pasta = f"jogos/{cat}/{nome}"
                self.assertFalse(Path(pasta, "PROTOTIPO.md").exists())
                self.assertTrue((r / pasta / "index.html").is_file())
                recursos = catalogo.RECURSOS if f"{cat}/{nome}" in catalogo.HTML else publicar.ARQUIVOS
                esperados.update(f"{pasta}/{n}" for n in (*recursos, "vitrine.json"))
            self.assertFalse({str(p.relative_to(r)) for p in r.rglob("*") if p.is_file()} - esperados)
            (r / "atalho").symlink_to("/dev/null")
            with self.assertRaises(ValueError):
                catalogo.limite(r)


if __name__ == "__main__":
    unittest.main()
