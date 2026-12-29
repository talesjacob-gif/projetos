"""Corta o render das três salas e grava salas/trio.webp e salas/quadros.js.
python3 trio.py PASTA_DO_RENDER   (depende de Pillow)"""
import json, sys
from pathlib import Path
from PIL import Image
R, D = Path(sys.argv[1]), Path(__file__).resolve().parents[1] / 'salas'
TOPO, BASE = 26, 1160
q = json.loads((R / 'quadros-trio.json').read_text())
Image.open(R / 'trio.png').convert('RGB').crop((0, TOPO, q['l'], BASE)).save(D / 'trio.webp', quality=86, method=6)
pontos = {k: [[x, round(y - TOPO, 2)] for x, y in v] for k, v in q['quadros'].items()}
(D / 'quadros.js').write_text(f"// Tamanho da imagem e onde fica cada peça dentro dela. Gerado por receita/trio.py.\nexport const TAMANHO = [{q['l']}, {BASE - TOPO}]\nexport default {json.dumps(pontos, separators=(',', ':'))}\n")
