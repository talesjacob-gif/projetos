"""Desenha o ícone do protótipo: a quarta luz, com uma metade só acesa. Uso: python receitas/gerar_icones.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
pasta = Path(__file__).resolve().parent.parent / "godot"
g = 64
base = Image.new("RGB", (g, g), (9, 14, 16))
d = ImageDraw.Draw(base)
d.rectangle((6, 6, 57, 57), fill=(38, 44, 45), outline=(74, 78, 74))
d.ellipse((13, 13, 50, 50), fill=(12, 13, 13))
d.pieslice((16, 16, 47, 47), 90, 270, fill=(255, 199, 107))
d.pieslice((21, 21, 42, 42), 90, 270, fill=(255, 240, 200))
d.pieslice((16, 16, 47, 47), 270, 90, fill=(33, 43, 44))
d.rectangle((31, 14, 32, 49), fill=(12, 13, 13))
grande = base.resize((512, 512), Image.NEAREST)
brilho = Image.new("RGB", (512, 512))
ImageDraw.Draw(brilho).pieslice((110, 110, 400, 400), 90, 270, fill=(150, 95, 35))
brilho = brilho.filter(ImageFilter.GaussianBlur(46))
from PIL import ImageChops
grande = ImageChops.add(grande, brilho)
for nome, lado in (("icone", 512), ("icone-180", 180), ("icone-144", 144)):
    grande.resize((lado, lado), Image.LANCZOS).save(pasta / f"{nome}.png")
