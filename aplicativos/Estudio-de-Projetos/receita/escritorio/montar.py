"""Junta os renders, máscaras e gestos em WebP leves e grava dados/cenas.json.
python3 montar.py PASTA_DOS_RENDERS   (depende de Pillow)"""
import json, math, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw
R = Path(sys.argv[1]); APP = Path(__file__).resolve().parents[2]; S = APP / 'salas'; S.mkdir(exist_ok=True)
SALAS = 'planejamento gamedesign narrativa arte personagens cenarios audio mesa programacao testes distribuicao interface'.split()
L, F, VX, VZ = 4.7, 4.1, .36, 2.6
def proj(x, y, z):
    e, d, fov = math.radians(57), 139, math.radians(9.75)
    ay, az = .45, .35
    dy, dz = y - ay, z - az
    prof = d - (dy * math.sin(e) + dz * math.cos(e)); alto = dy * math.cos(e) - dz * math.sin(e)
    k = 915 / math.tan(fov / 2) / prof
    return 645 + x * k, 915 - alto * k
cenas = {}
for nome in ['planta'] + SALAS:
    q = json.loads((R / f'quadros-{nome}.json').read_text())
    im = Image.open(R / f'{nome}.png').convert('RGB'); im.save(S / f'{nome}.webp', quality=84, method=6)
    fr = Image.open(R / f'{nome}-frente.png').convert('RGBA'); a = fr.getchannel('A')
    gestos = []
    arq = R / f'gestos-{nome}.json'
    for g in (json.loads(arq.read_text()) if arq.exists() else []):
        x, y, w, h = [round(v) for v in g['rec']]
        ImageDraw.Draw(a).rectangle([x, y, x + w - 1, y + h - 1], fill=0)
        pre = 'planta-' if nome == 'planta' else ''
        f = Image.open(R / f"gesto-{pre}{g['sala']}.png").convert('RGB'); m = Image.open(R / f"mascara-{pre}{g['sala']}.png").convert('L')
        assert f.size == m.size, (f.size, m.size)
        n = f.width // w; t = Image.new('RGBA', f.size)
        t.paste(f); t.putalpha(m)
        # O ruído do render mudaria o chão a cada quadro: fora do que se mexe, usa sempre o primeiro momento.
        base = f.crop((0, 0, w, h)); mov = Image.new('L', (w, h))
        for i in range(1, n): mov = ImageChops.lighter(mov, ImageChops.difference(base, f.crop((i * w, 0, i * w + w, h))).convert('L'))
        from PIL import ImageFilter
        mov = mov.point(lambda v: 255 if v > 9 else 0).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6))
        for i in range(n):
            c = Image.composite(f.crop((i * w, 0, i * w + w, h)), base, mov); al = m.crop((i * w, 0, i * w + w, h)); c.putalpha(al); t.paste(c, (i * w, 0))
        t.save(S / f"gesto-{pre}{g['sala']}.webp", quality=82, method=6)
        gestos.append({'sala': g['sala'], 'rec': [x, y, w, h], 'n': n})
    fr.putalpha(a); tem = a.getextrema()[1] > 0
    if tem: fr.save(S / f'{nome}-frente.webp', quality=84, method=6)
    cenas[nome] = {'l': q['l'], 'a': q['a'], 'quadros': q['quadros'], 'gestos': gestos, 'frente': tem}
areas = {}
for i, s in enumerate(SALAS):
    x, z = (i % 3 - 1) * (L + VX), (i // 3 - 1.5) * (F + VZ)
    p = [proj(x + a * L / 2, y, z + b * F / 2 + (1.15 if b > 0 else 0)) for a in (-1, 1) for y, b in ((2.1, -1), (0, 1))]
    x0, x1, y0, y1 = min(c[0] for c in p), max(c[0] for c in p), min(c[1] for c in p), max(c[1] for c in p)
    areas[s] = [round(v, 1) for v in (x0, y0, x1 - x0, y1 - y0)]
cenas['planta']['areas'] = areas
(APP / 'dados/cenas.json').write_text(json.dumps(cenas, separators=(',', ':')))
print(sum(f.stat().st_size for f in S.iterdir()) // 1024, 'KB em', len(list(S.iterdir())), 'imagens')
