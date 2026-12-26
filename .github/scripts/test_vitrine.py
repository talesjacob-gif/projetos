import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import vitrine


class Vitrine(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.raiz = Path(tmp.name)
        silencio = patch("builtins.print")
        silencio.start()
        self.addCleanup(silencio.stop)

    def jogo(self, caminho, ficha=None, arquivos=("index.html", "capa.svg")):
        pasta = self.raiz / "jogos" / caminho
        pasta.mkdir(parents=True)
        for nome in arquivos:
            (pasta / nome).write_text("x")
        if ficha is not None:
            (pasta / "vitrine.json").write_text(ficha, encoding="utf-8")

    def test_lista(self):
        self.jogo("Acao/Mago", '{"nome":"O Mágico","tag":"Ação","frase":"Oi.","capa":"capa.svg","outro":1}')
        self.jogo("Acao/So-arte", arquivos=("referencia.jpg",))
        self.jogo("Testes/Sem-ficha")
        vitrine.main(self.raiz)
        self.assertEqual(json.loads((self.raiz / "jogos.json").read_text(encoding="utf-8")), [
            {"categoria": "Acao", "pasta": "Mago", "nome": "O Mágico", "tag": "Ação", "frase": "Oi.", "capa": "capa.svg"},
            {"categoria": "Testes", "pasta": "Sem-ficha"}])

    def test_ficha_ruim_nao_derruba(self):
        self.jogo("Acao/A", "{quebrada")
        self.jogo("Acao/B", "[]")
        self.jogo("Acao/C", '{"nome":3,"capa":"nao-existe.svg"}')
        self.assertEqual([len(j) for j in vitrine.listar(self.raiz)], [2, 2, 2])

    def test_sem_jogos_mantem_a_lista(self):
        (self.raiz / "jogos.json").write_text("antiga")
        with self.assertRaises(SystemExit):
            vitrine.main(self.raiz)
        self.assertEqual((self.raiz / "jogos.json").read_text(), "antiga")


if __name__ == "__main__":
    unittest.main()
