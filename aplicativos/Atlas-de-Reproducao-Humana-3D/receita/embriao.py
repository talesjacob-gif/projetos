"""Modela o embrião da 6ª semana, por fora e por dentro, e grava modelos/embriao.glb.
Forma feita por código, sem malha de terceiros. As proporções foram conferidas com figuras publicadas do estágio 17 (ver dados/fichas.json).
Uso: python3 receita/embriao.py. As medidas são as mesmas de src/formacao.js: y para a cabeça, z para a barriga, x para os lados."""
from pathlib import Path
import fast_simplification
import numpy as np
import trimesh
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes

RAIZ, PASSO = Path(__file__).resolve().parent.parent, 0.04
LIM = [(-1.9, 1.9), (-2.7, 3.9), (-1.2, 3.6)]
X, Y, Z = np.meshgrid(*[np.arange(a, b, PASSO, dtype=np.float32) for a, b in LIM], indexing="ij")


def une(a, b, k=0.2):  # união suave
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def tira(a, b, k=0.08):  # subtração suave
    return -une(-a, b, k)


def bola(c, r, x=None):
    q = [(e - m) / (r if np.isscalar(r) else r[i]) for i, (e, m) in enumerate(zip((X if x is None else x, Y, Z), c))]
    d = np.sqrt(sum(v * v for v in q))
    return (d - 1) * (r if np.isscalar(r) else min(r))


def haste(p, q, r0, r1, x):  # cápsula de p a q, com raio que muda
    p, q = np.array(p, float), np.array(q, float)
    v = q - p
    t = np.clip(((x - p[0]) * v[0] + (Y - p[1]) * v[1] + (Z - p[2]) * v[2]) / (v @ v), 0, 1)
    return np.sqrt((x - p[0] - t * v[0]) ** 2 + (Y - p[1] - t * v[1]) ** 2 + (Z - p[2] - t * v[2]) ** 2) - (r0 + (r1 - r0) * t)


def placa(c, normal, r, grosso, x):  # mão e pé: disco achatado
    n = np.array(normal, float) / np.linalg.norm(normal)
    d = [x - c[0], Y - c[1], Z - c[2]]
    h = sum(a * b for a, b in zip(d, n))
    lado = np.sqrt(np.maximum(0, sum(a * a for a in d) - h * h))
    return (np.sqrt((lado / r) ** 2 + (h / grosso) ** 2) - 1) * grosso


def varrer(eixo, k=600):
    """Corpo ao longo de um eixo no plano y-z. Cada ponto traz (y, z, meia largura, meia profundidade)."""
    eixo = np.array(eixo, float)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(eixo[:, :2], axis=0), axis=1))]
    f = CubicSpline(s, eixo)(np.linspace(0, s[-1], k))
    y, z = Y[0].ravel(), Z[0].ravel()
    d2 = (y[:, None] - f[None, :, 0]) ** 2 + (z[:, None] - f[None, :, 1]) ** 2
    i = np.argmin(d2 / np.maximum(0.02, f[None, :, 3]) ** 2, axis=1)
    d, w, p = np.sqrt(d2[np.arange(len(i)), i]), np.maximum(0.03, f[i, 2]), np.maximum(0.03, f[i, 3])
    forma = Y[0].shape
    d, w, p = d.reshape(forma)[None], w.reshape(forma)[None], p.reshape(forma)[None]
    return (np.sqrt((X / w) ** 2 + (d / p) ** 2) - 1) * np.minimum(w, p)


def malha(campo, faces, suave=0.7):
    v, f, _, _ = marching_cubes(gaussian_filter(campo, suave) if suave else campo, 0, spacing=(PASSO,) * 3)
    v += [a for a, _ in LIM]
    m = trimesh.Trimesh(v, f[:, ::-1])
    if m.volume < 0:
        m.invert()
    trimesh.smoothing.filter_taubin(m, iterations=12)
    v, f = fast_simplification.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int32), target_count=faces)
    m = trimesh.Trimesh(v, f)
    m.update_faces(m.nondegenerate_faces(height=1e-5))
    m.remove_unreferenced_vertices()
    partes = m.split(only_watertight=False)
    return max(partes, key=lambda p: len(p.faces)) if len(partes) > 1 and len(max(partes, key=lambda p: len(p.faces)).faces) > 0.9 * len(m.faces) else m


A = np.abs(X)  # os dois lados são iguais
EIXO = [(-1.38, 2.2, .04, .04), (-1.68, 1.9, .1, .1), (-1.92, 1.5, .2, .19), (-1.95, 1.02, .4, .36), (-1.68, .56, .64, .58), (-1.15, .32, .86, .8), (-.45, .3, 1.0, .95),
        (.35, .32, 1.07, 1.0), (1.15, .36, 1.0, .96), (1.85, .58, .8, .84), (2.42, 1.02, .74, .78), (2.72, 1.6, .78, .84), (2.62, 2.12, .78, .84), (2.36, 2.44, .7, .66)]
pele = varrer(EIXO)
pele = une(pele, bola((0, 3.0, 1.95), (.64, .64, .74)), .4)  # mesencéfalo, o alto da cabeça
pele = une(pele, bola((.29, 2.5, 2.6), (.44, .56, .52), A), .22)  # hemisférios
pele = une(pele, bola((0, 1.02, 1.42), (.74, .66, .62)), .22)  # coração
pele = une(pele, bola((0, .12, 1.12), (.9, .82, .7)), .3)  # fígado
cordao = haste((0, -.72, 1.1), (0, -.98, 2.0), .4, .33, X)
pele = une(pele, np.maximum(cordao, (Z - 1.95) * .96 - (Y + .98) * .28), .16)  # cordão umbilical, cortado
# face
pele = une(pele, haste((.52, 1.92, 1.95), (.26, 1.74, 2.56), .23, .15, A), .12)  # maxila
pele = une(pele, haste((.5, 1.66, 1.62), (.08, 1.5, 2.16), .22, .17, A), .1)  # mandíbula
pele = une(pele, haste((.52, 1.5, 1.25), (.2, 1.4, 1.7), .22, .18, A), .1)  # segundo arco
pele = une(pele, haste((.12, 2.0, 2.88), (.2, 1.84, 2.84), .16, .13, A), .16)  # nariz
pele = tira(pele, bola((.21, 1.8, 2.97), .05, A), .06)
pele = tira(pele, haste((0, 1.64, 2.56), (.4, 1.7, 2.24), .04, .03, A), .06)  # boca
for i in range(6):  # saliências da orelha, em volta do primeiro sulco
    an = i / 6 * 2 * np.pi
    pele = une(pele, bola((.68, 1.72 + .16 * np.sin(an), 1.33 + .12 * np.cos(an)), .085, A), .07)
pele = tira(pele, haste((.82, 1.82, 1.33), (.8, 1.62, 1.35), .04, .03, A), .05)
OLHO = (.62, 2.24, 2.42)
pele = une(pele, bola(OLHO, .2, A), .1)
do_olho = np.sqrt((A - .84) ** 2 + (Y - OLHO[1]) ** 2 + (Z - 2.48) ** 2)
pele = tira(pele, np.abs(do_olho - .17) - .022, .04)
# membros: braço com a mão em placa e os raios dos dedos; perna um pouco atrasada
NM, MAO = (.93, .1, .36), (1.2, .2, 1.42)
braco = une(haste((.78, .92, .42), (1.1, .56, .78), .34, .28, A), haste((1.1, .56, .78), (1.2, .32, 1.2), .28, .24, A), .14)
braco = une(braco, placa(MAO, NM, .4, .17, A), .12)
for k in range(5):
    an = np.radians(-150 + k * 34)
    braco = tira(braco, haste((1.36, MAO[1] + .22 * np.sin(an + .3), MAO[2] - .22 * np.cos(an + .3) + .02), (1.3, MAO[1] + .42 * np.sin(an + .3), MAO[2] - .42 * np.cos(an + .3)), .02, .035, A), .05) if k else braco
pele = une(pele, braco, .12)
perna = une(haste((.55, -1.4, .72), (.82, -1.4, 1.2), .38, .28, A), placa((.86, -1.26, 1.56), (.93, -.1, .36), .35, .17, A), .14)
pele = une(pele, perna, .12)
# segmentos do dorso
f = CubicSpline(np.arange(len(EIXO)), np.array(EIXO))(np.linspace(.6, 8.2, 34))
tg = np.gradient(f[:, :2], axis=0)
tg /= np.linalg.norm(tg, axis=1)[:, None]
for (y, z, w, p), (ty, tz) in zip(f, tg):  # o dorso fica à esquerda de quem sobe da cauda à cabeça
    r = .035 + .05 * min(1, p)
    pele = une(pele, bola((min(.2, w * .5), y - tz * -1 * p * .9 * 0 + tz * p * .93, z - ty * p * .93), (r * 1.5, r, r), A), .05)

# por dentro
def tubo(pts, raios, x=None):
    d, e = None, (X if x is None else x)
    for (p, q), (a, b) in zip(zip(pts, pts[1:]), zip(raios, raios[1:])):
        h = haste(p, q, a, b, e)
        d = h if d is None else np.minimum(d, h)
    return d


coracao = une(bola((.2, 1.0, 1.42), (.34, .4, .38)), bola((-.2, .94, 1.4), (.34, .38, .36)), .08)  # ventrículos
coracao = une(coracao, une(bola((.36, 1.34, 1.16), (.25, .22, .25)), bola((-.36, 1.34, 1.16), (.25, .22, .25)), .05), .06)  # átrios
coracao = une(coracao, tubo([(-.1, 1.2, 1.68), (0, 1.46, 1.6), (.04, 1.64, 1.36)], [.15, .13, .11]), .06)  # saída
figado = une(bola((.38, .1, 1.08), (.46, .36, .44)), bola((-.38, .06, 1.06), (.48, .4, .5)), .12)
alca = [(.34, .3, .42), (.36, .02, .42), (.16, -.3, .5), (0, -.5, .8), (.06, -.64, 1.2), (.09, -.8, 1.62), (0, -.92, 1.78), (-.09, -.86, 1.56), (-.08, -.66, 1.16), (-.04, -.62, .74), (0, -.8, .5), (0, -1.02, .42)]
intestino = une(tubo(alca, [.12, .12, .1, .09, .085, .085, .085, .09, .09, .09, .1, .1]), bola((.36, .2, .42), (.15, .26, .13)), .08)  # estômago e alça, que entra no cordão
# coluna e medula: seguem o eixo, perto do dorso
g = CubicSpline(np.arange(len(EIXO)), np.array(EIXO))(np.linspace(1.4, 12.2, 170))
tg = np.gradient(g[:, :2], axis=0)
tg /= np.linalg.norm(tg, axis=1)[:, None]
no_dorso = lambda fr: np.c_[g[:, 0] + tg[:, 1] * g[:, 3] * fr, g[:, 1] - tg[:, 0] * g[:, 3] * fr]
med, vert = no_dorso(.86), no_dorso(.64)
encefalo = [(0, a, b) for a, b in med[:120:6]]
coluna = tubo(encefalo, [.035 + .06 * min(1, i / 6) for i in range(len(encefalo))])
corte = np.r_[0, np.cumsum(np.linalg.norm(np.diff(vert[:118], axis=0), axis=1))]
for s in np.arange(.1, corte[-1], .155):
    y, z = np.interp(s, corte, vert[:118, 0]), np.interp(s, corte, vert[:118, 1])
    r = .055 + .065 * min(1, s / 1.2)
    coluna = np.minimum(coluna, bola((0, y, z), (r * 1.25, r * .52, r)))
    coluna = np.minimum(coluna, bola((r * 1.9, y - 0, z - r * .9), (r * .5, r * .5, r * .55), A))  # gânglios ao lado

coluna = np.maximum(coluna, pele + .07)  # nada encosta na pele

cena = trimesh.Scene()
for nome, campo, faces, suave in [("em_corpo", pele, 15000, .8), ("em_coracao", coracao, 1700, .6), ("em_figado", figado, 1300, .8), ("em_intestino", intestino, 1900, .5), ("em_coluna", coluna, 7000, .35)]:
    m = malha(campo, faces, suave)
    if nome == "em_corpo":  # o pigmento do olho já se vê
        v = m.vertices
        d = np.sqrt((np.abs(v[:, 0]) - .84) ** 2 + (v[:, 1] - OLHO[1]) ** 2 + (v[:, 2] - 2.48) ** 2)
        escuro = np.clip((d - .1) / .09, 0, 1)[:, None]
        cor = np.array([70, 58, 66]) * (1 - escuro) + 255 * escuro
        m.visual = trimesh.visual.ColorVisuals(m, vertex_colors=np.c_[cor, np.full(len(v), 255)].astype(np.uint8))
    print(nome, len(m.faces), m.bounds.round(2).tolist())
    cena.add_geometry(m, node_name=nome, geom_name=nome)
destino = RAIZ / "modelos" / "embriao.glb"
destino.write_bytes(trimesh.exchange.gltf.export_glb(cena, include_normals=True))
print(destino.name, destino.stat().st_size // 1024, "KB")
