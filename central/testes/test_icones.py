import importlib.util
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from icones import preparar, TAMANHOS


@unittest.skipUnless(importlib.util.find_spec("PIL"), "Requer Pillow")
class Icones(unittest.TestCase):
    def setUp(self):
        from PIL import Image
        temporario = tempfile.TemporaryDirectory()
        self.addCleanup(temporario.cleanup)
        self.raiz = Path(temporario.name)
        self.matriz = self.raiz / "icone/icone-1024.png"
        self.matriz.parent.mkdir()
        self.criar = Image.new

    def test_variantes(self):
        self.criar("RGB", (1024, 1024), "#0a7a55").save(self.matriz)
        original = self.matriz.read_bytes()
        preparar(self.raiz)
        preparar(self.raiz, verificar=True)
        self.assertEqual(self.matriz.read_bytes(), original)
        for n in TAMANHOS:
            self.assertTrue(self.matriz.with_name(f"icone-{n}.png").exists())
        self.criar("RGB", (512, 512)).save(self.matriz.with_name("icone-512.png"))
        with self.assertRaises(ValueError):
            preparar(self.raiz, verificar=True)

    def test_matriz_incorreta(self):
        for modo, largura in [("RGB", 512), ("RGBA", 1024)]:
            self.criar(modo, (largura, 1024)).save(self.matriz)
            with self.assertRaises(ValueError):
                preparar(self.raiz)
