import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import dados
import entregas
import publicar
import vitrine

SHA = "a" * 40
PR = {"number": 113, "body": "Closes #112\r\n", "draft": False, "state": "open",
      "base": {"ref": "main"}, "head": {"repo": {"id": entregas.ORIGEM, "full_name": "talesjacob-gif/estudio-tales"}, "sha": SHA}}
AVISO = {"id": 50, "user": {"login": entregas.BOT},
         "body": f"<!-- estudio-play pr=113 versao={SHA} pasta=jogos/Acao/Dois%20nomes -->"}


class Play(unittest.TestCase):
    def test_selecao(self):
        comentarios = [AVISO]
        respostas = {"issues/112/comments": comentarios, "pulls/113/commits": [{"sha": SHA}]}
        with patch("entregas.api", return_value={"state": "open", "title": "Dois nomes"}), \
                patch("entregas.paginas", side_effect=respostas.get):
            item = entregas.entrega(PR)
            self.assertEqual(item["pasta"], "jogos/Acao/Dois nomes")
            for alteracao in ({"state": "closed"}, {"draft": True}, {"body": "Refs #112"},
                              {"base": {"ref": "outra"}}, {"head": {"repo": None}},
                              {"head": {"repo": {"id": 1, "full_name": "talesjacob-gif/projetos"}}},
                              {"head": {**PR["head"], "sha": "b" * 40}}):
                self.assertIsNone(entregas.entrega({**PR, **alteracao}))
            for mudanca in ({"user": {"login": "outro"}}, {"body": AVISO["body"].replace("113", "12")},
                            {"body": AVISO["body"].replace("Acao", "%2e%2e")},
                            {"body": AVISO["body"].replace("Dois", "Tres")}):
                comentarios[:] = [{**AVISO, **mudanca}]
                self.assertIsNone(entregas.entrega(PR))
            comentarios[:] = [AVISO, {**AVISO, "body": item["marca"]}]
            self.assertIsNone(entregas.entrega(PR))
            comentarios[:] = [AVISO]
            respostas["pulls/113/commits"] = []
            self.assertIsNone(entregas.entrega(PR))

    def test_anuncio_apos_https(self):
        item = dict(rota="testes/" + "a"*24, marca="confirmada", sha=SHA, issue="112", pr=113)
        with patch("entregas.api", return_value=PR) as api, patch("entregas.time.sleep"), \
                patch("entregas.verificar", side_effect=ValueError), self.assertRaises(ValueError):
            entregas.anunciar(Path("."), item)
        api.assert_not_called()
        with patch("entregas.api", return_value=PR) as api, patch("entregas.verificar"), \
                patch("entregas.entrega", return_value=None):
            entregas.anunciar(Path("."), item)
            api.assert_called_once_with("pulls/113")
        with patch("entregas.api", return_value=PR) as api, patch("entregas.verificar"), \
                patch("entregas.entrega", return_value=item):
            entregas.anunciar(Path("."), item)
            self.assertEqual(api.call_args.args[0], "issues/112/comments")
            self.assertIn(entregas.SITE + item["rota"] + "/", api.call_args.args[-1])

    def test_vitrine(self):
        versao = publicar.git("rev-parse", "HEAD").decode().strip()
        with TemporaryDirectory() as d:
            r = Path(d)
            (r / "testes").mkdir()
            (r / "testes/preservar").write_text("ok")
            vitrine.montar(versao, r)
            self.assertEqual((r / "testes/preservar").read_text(), "ok")
            self.assertNotIn("api.github.com", (r / "index.html").read_text())
            esperados = {*vitrine.RAIZ, ".nojekyll", "catalogo.json", "testes/preservar"}
            for cat, nome in json.loads((r / "catalogo.json").read_text()):
                pasta = f"jogos/{cat}/{nome}"
                self.assertFalse(Path(pasta, "PROTOTIPO.md").exists())
                self.assertTrue((r / pasta / "index.html").is_file())
                recursos = vitrine.RECURSOS if f"{cat}/{nome}" in vitrine.HTML else publicar.ARQUIVOS
                esperados.update(f"{pasta}/{n}" for n in (*recursos, "capa.svg", "vitrine.json"))
            self.assertFalse({str(p.relative_to(r)) for p in r.rglob("*") if p.is_file()} - esperados)
            (r / "atalho").symlink_to("/dev/null")
            with self.assertRaises(ValueError):
                vitrine.limite(r)

    def test_editor(self):
        self.assertTrue(dados.arquivo_editor("jogos/Acao/Teste/arte/cauda.png"))
        for nome in ("central/1.jpg", "jogos/A/../1.jpg", "jogos/A/teste.gd",
                     "jogos/A/a.png?ref=main", "ideias/a.svg", "jogos/.chaves/a.png"):
            self.assertFalse(dados.arquivo_editor(nome))


if __name__ == "__main__":
    unittest.main()
