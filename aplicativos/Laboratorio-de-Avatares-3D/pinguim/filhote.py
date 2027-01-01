# Pinguim • estudo de movimento do Estúdio Tales
# Blender 4.3 | frente -Y, Z para cima, medidas em decímetros artísticos
import math
import struct
import json
import bpy
import bmesh
import numpy as np
from math import sin, cos, pi, atan2, radians as rad
from mathutils import Vector as V, Matrix as M, Quaternion
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 30
sc.frame_start = 1
sc.frame_end = 900
# Reproduzir a receita nunca substitui a versão de comparação que está no site.
D = Path(__file__).resolve().parent / "gerado"
D.mkdir(exist_ok=True)


def clamp(x):
    return max(0.0, min(1.0, x))


def sm(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def mix(a, b, x):
    return a + (b - a) * x


def grad(a, b, x):
    return tuple(mix(p, q, x) for p, q in zip(a, b))


def X(a):
    return M.Rotation(rad(a), 4, "X")


def Z(a):
    return M.Rotation(rad(a), 4, "Z")


def curve(P, u):
    a = min(len(P) - 2, max(0, int(u)))
    t = u - a
    A, B, C, E = P[max(0, a - 1)], P[a], P[a + 1], P[min(a + 2, len(P) - 1)]
    return tuple(
        b
        + 0.5
        * t
        * (c - d + t * (2 * d - 5 * b + 4 * c - e + t * (3 * (b - c) + e - d)))
        for d, b, c, e in zip(A, B, C, E)
    )


def sigmoid(v, lo, hi):
    return sm((v - lo) / (hi - lo))


def rings(P, n, step, fn):
    base = len(pts)
    m = (len(P) - 1) * step
    for j in range(m + 1):
        p = curve(P, j / step)
        for i in range(n):
            angle = i * 2 * pi / n
            pos, c, w = fn(p, sin(angle), cos(angle))
            pts.append(pos)
            colors.append(c)
            weights.append(w)
            if j > 0:
                a = base + (j - 1) * n + i
                b = base + (j - 1) * n + (i + 1) % n
                faces.append((a, b, b + n, a + n))
    for j in (0, m):
        faces.append(tuple(base + j * n + i for i in range(n)))


objs = []


def make(name, tag):
    me = bpy.data.meshes.new(name)
    me.from_pydata(pts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    sc.collection.objects.link(ob)
    if tag >= 12:
        ob.hide_set(True)
        ob.hide_render = True
    att = me.color_attributes.new(name="Plumagem", type="FLOAT_COLOR", domain="POINT")
    cols = np.array(colors, "f") / 255
    cols = np.column_stack((cols**2.2, np.ones(len(cols), "f"))).astype("f")
    att.data.foreach_set("color", cols.ravel())
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), "?"))
    me.materials.append(mats[tag])
    groups = {}
    for i, w in enumerate(weights):
        for k, r in w.items():
            if r <= 1e-6:
                continue
            if k not in groups:
                groups[k] = ob.vertex_groups.new(name=k)
            groups[k].add([i], r, "REPLACE")
    mod = ob.modifiers.new("Movimento", "ARMATURE")
    mod.object = arm
    objs.append((ob, tag, np.array(colors, "f")))
    pts.clear()
    colors.clear()
    weights.clear()
    faces.clear()


pts = []
faces = []
weights = []
colors = []
mats = []
for j, (name, col) in enumerate(
    zip(
        [
            "Penugem • cinza",
            "Capuz • máscara",
            "Nadadeiras • marfim",
            "Mechinha",
            "Olhos • córnea",
            "Bico • queratina",
            "Pés",
            "Boca",
            "Garras",
            "Pálpebras",
            "Língua",
            "Penas da sobrancelha",
            "Pedrinha",
            "Estrela",
            "Coração",
            "Bolha de sono",
        ],
        [172, 63, 213, 80, 22, 34, 53, 22, 83, 23, 154, 57, 115, 220, 190, 180],
    )
):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = ((col / 255) ** 2.2,) * 3 + (1,)
    nt = m.node_tree
    node = nt.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "Plumagem"
    bs = nt.nodes.get("Principled BSDF")
    nt.links.new(node.outputs[0], bs.inputs[0])
    node.location = (-490, 300)
    bs.inputs["Roughness"].default_value = [
        0.88,
        0.79,
        0.87,
        0.77,
        0.13,
        0.53,
        0.62,
        0.45,
        0.37,
        0.46,
        0.43,
        0.79,
        0.33,
        0.32,
        0.34,
        0.2,
    ][j]
    if j < 4:
        bs.inputs["Sheen Weight"].default_value = 0.28
    mats.append(m)
# Hierarquia • apoios independentes do balanço do corpo
data = bpy.data.armatures.new("Esqueleto do filhote")
arm = bpy.data.objects.new("Filhote • movimentos", data)
sc.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")


def bone(name, p, q, parent=None):
    b = data.edit_bones.new(name)
    b.head = p
    b.tail = q
    if parent:
        b.parent = data.edit_bones[parent]


pel = (0, 0, 1.28)
neck = (0, -0.055, 3.49)
hc = (0, -0.19, 4.18)
curl = (0.04, -0.281, 5.214)
jaw = (0, -1.096, 4.192)
bone("Raiz", (0, 0, 0), (0, 0, 0.48))
bone("Bacia", pel, (0, 0, 2.2), "Raiz")
bone("Peito", (0, 0, 2.2), neck, "Bacia")
bone("Pescoço", neck, hc, "Peito")
bone("Cabeça", hc, (0, -0.19, 5.2), "Pescoço")
bone("Bico", jaw, (0, -1.38, 4.20), "Cabeça")
bone("Espiral", curl, (0.1, -0.48, 5.49), "Cabeça")
sides = [(-1, ".D"), (1, ".E")]
for s, lado in sides:
    bone("Asa" + lado, (s * 1.135, -0.105, 3.06), (s * 1.535, -0.19, 2.15), "Peito")
    bone(
        "Ponta" + lado, (s * 1.535, -0.19, 2.15), (s * 1.77, -0.22, 1.24), "Asa" + lado
    )
    bone("Coxa" + lado, (s * 0.55, 0, 1.35), (s * 0.61, 0, 0.5), "Bacia")
    bone("Tornozelo" + lado, (s * 0.61, 0, 0.5), (s * 0.61, 0, 0.12), "Coxa" + lado)
    bone("Pé" + lado, (s * 0.61, 0, 0.12), (s * 0.7, -0.61, 0.08), "Raiz")
    bone("Dedos" + lado, (s * 0.7, -0.61, 0.08), (s * 0.73, -0.9, 0.055), "Pé" + lado)
    # Cada região influencia a pele e a penugem do mesmo lado.
    for regiao, x, y, z in [
        ("Órbita", 0.477, -0.92, 4.445),
        ("Testa", 0.404, -0.814, 4.73),
        ("Bochecha", 0.474, -0.99, 4.137),
    ]:
        bone(regiao + lado, (s * x, y, z), (s * x, y - 0.146, z), "Cabeça")
bpy.ops.object.mode_set(mode="OBJECT")
data.display_type = "OCTAHEDRAL"
# Barriga arredondada e cheia de perfil, com recuo sobre a ponta dos pés.
P = [
    (0.167, 0.01, 0.01, 0.065),
    (0.169, 0.45, 0.44, 0.065),
    (0.199, 0.842, 0.69, 0.06),
    (0.33, 1.098, 0.898, 0.045),
    (0.532, 1.377, 1.131, 0.013),
    (0.95, 1.603, 1.347, -0.034),
    (1.45, 1.728, 1.491, -0.071),
    (1.95, 1.65, 1.467, -0.074),
    (2.52, 1.47, 1.313, -0.048),
    (3.03, 1.239, 1.092, -0.009),
    (3.46, 1.075, 0.843, 0.018),
    (3.87, 0.862, 0.716, 0.06),
    (4.23, 0.812, 0.68, -0.05),
    (4.48, 0.54, 0.47, -0.11),
    (4.58, 0.01, 0.01, -0.12),
]


def torso(p, u, v):
    z, rx, ry, cy = p
    x = u * rx
    y = cy - v * ry
    a = sigmoid(z, 1.26, 3)
    b = sigmoid(z, 2.99, 3.86)
    # A cabeça é maior na pose infantil. Na lateral, o peito sustenta a
    # raiz do ombro para que o giro do pescoço não empurre a curva para fora.
    b *= 1 - 0.67 * sigmoid(abs(u), 0.61, 0.98) * sigmoid(z, 3.88, 3.41)
    c = sigmoid(z, 3.57, 4.22)
    h = sm((0.83 - z) / 0.7) * sm(abs(x) / 0.52)
    z += 0.082 * sm((0.94 - z) / 0.61) - 0.111 * h
    w = {
        "Bacia": (1 - a) * (1 - 0.45 * h),
        "Peito": a * (1 - b),
        "Pescoço": b * (1 - c),
        "Cabeça": c,
        "Coxa" + (".E" if x >= 0 else ".D"): 0.45 * h,
    }
    color = grad(
        (119, 123, 130), (185, 181, 180), sm(0.38 + 0.57 * v + 0.08 * cos(z * 3))
    )
    color = grad(color, (213, 207, 201), 0.65 * sigmoid(z, 2.35, 3.6))
    # Marfim suave no centro do ventre.
    ventre = sigmoid(v, 0.48, 0.97) * sigmoid(z, 0.21, 1.2) * sigmoid(z, 3.39, 2.29)
    return (x, y, z), grad(color, (230, 222, 212), 0.68 * ventre), w


rings(P, 120, 5, torso)
# Cada nadadeira sai de uma abertura no próprio tórax. A abertura
# desce até a barriga. A borda superior continua a curva que vem da nuca,
# enquanto a parte de baixo dobra perto do peito ao abrir a nadadeira.
centro_ombro = 44
raio_ombro = 6
for s, lado in sides:
    mid = 30 if s > 0 else 90

    def coord(d, k):
        return (centro_ombro + k) * 120 + mid + d * s

    def within(idx):
        return (
            abs(idx // 120 - centro_ombro) <= raio_ombro and abs(idx % 120 - mid) <= 10
        )

    faces[:] = [f for f in faces if not all(within(i) for i in f)]
    hole = []
    for d in range(-10, 11):
        for k in range(-raio_ombro, raio_ombro + 1):
            if abs(k) < raio_ombro and abs(d) < 10:
                continue
            th = atan2(k / raio_ombro, -d / 10) % (2 * pi)
            hole.append((th, coord(d, k)))
    hole.sort()
    prev = [j for th, j in hole]
    n = len(prev)
    for th, idx in hole:
        angle = s * (pi / 2 - 0.526 * cos(th))
        pts[idx], colors[idx], weights[idx] = torso(
            curve(P, (centro_ombro + raio_ombro * sin(th)) / 5), sin(angle), cos(angle)
        )
    # altura, centro lateral, semieixos transversal e sagital, centro sagital, desnível
    F = [
        (2.465, 1.403, 0.115, 0.317, -0.085, 0.115),
        (2.244, 1.469, 0.158, 0.317, -0.116, 0.084),
        (2.028, 1.535, 0.183, 0.301, -0.145, 0.060),
        (1.805, 1.593, 0.194, 0.268, -0.16, 0.044),
        (1.53, 1.647, 0.179, 0.201, -0.142, 0.035),
        (1.327, 1.706, 0.125, 0.122, -0.096, 0.03),
        (1.245, 1.731, 0.005, 0.008, -0.08, 0.003),
    ]

    def wingsection(p, th):
        u, v = sin(th), cos(th)
        z, x, a, b, y, offset = p
        afastar = 0.226 + 0.063 * sigmoid(z, 2.80, 2.03)
        return V(
            (
                s * (x + afastar + u * a * 1.31 + 0.034 * v),
                y - 0.14 - 1.12 * b * v,
                z + offset * u,
            )
        )

    def sew(row):
        global prev
        for j in range(n):
            faces.append((prev[j - 1], prev[j], row[j], row[j - 1]))
        prev = row

    # Os anéis acompanham a curva até a axila. A borda externa gira
    # primeiro e a interna preserva o volume do peito até a dobra.
    segmentos = 12
    for k in range(1, segmentos + 1):
        q = k / segmentos
        row = []
        for th, idx in hole:
            A = V(pts[idx])
            B = wingsection(F[0], th)
            u, v = sin(th), cos(th)
            alto = sigmoid(u, -0.7, 0.85)
            C = A + V(
                (
                    s * mix(-0.017, 0.248, alto),
                    0.105 * v,
                    mix(0.087, -0.31, alto),
                )
            )
            E = B + (B - wingsection(F[1], th)) * mix(0.32, 1.42, alto)
            row.append(len(pts))
            pts.append(
                (1 - q) ** 3 * A
                + 3 * q * (1 - q) ** 2 * C
                + 3 * q * q * (1 - q) * E
                + q**3 * B
            )
            colors.append(
                grad(colors[idx], (193 + 23 * v, 190 + 23 * v, 186 + 23 * v), sm(q))
            )
            w = sm(q * mix(1.0, 1.08, alto))
            weights.append(
                {**{a: r * (1 - w) for a, r in weights[idx].items()}, "Asa" + lado: w}
            )
        sew(row)
    for j in range(1, (len(F) - 1) * 5 + 1):
        p = curve(F, j / 5)
        row = []
        for th, _ in hole:
            z = p[0]
            row.append(len(pts))
            pts.append(wingsection(p, th))
            e = sigmoid(z, F[0][0], 1.81)
            colors.append(
                grad(
                    (193 + 23 * cos(th), 190 + 23 * cos(th), 186 + 23 * cos(th)),
                    grad(
                        (144, 146, 151),
                        (228, 222, 211),
                        0.53 + 0.31 * cos(th) + 0.12 * sin(th),
                    ),
                    sigmoid(z, F[0][0], 2.11),
                )
            )
            weights.append({"Asa" + lado: 1 - e, "Ponta" + lado: e})
        sew(row)
    faces.append(tuple(prev))
# Remover apenas os vértices soltos dos dois recortes.
used = sorted(set(i for f in faces for i in f))
idxmap = {k: i for i, k in enumerate(used)}


# O corpo afunila gradualmente até a nuca. Os ombros e o tórax são uma superfície só.
def contorno(pos):
    x, y, z = pos
    raio = 0.858 + 0.023 * sigmoid(z, 2.45, 3.51) + 0.051 * sigmoid(z, 0.97, 0.31)
    return (raio * x, 0.896 * y, z)


pts = [contorno(pts[i]) for i in used]
colors = [colors[i] for i in used]
weights = [weights[i] for i in used]
faces = [tuple(idxmap[i] for i in f) for f in faces]

rings(
    [
        (0.6, 0.01, 0.01, 0.84),
        (0.65, 0.39, 0.25, 0.89),
        (0.9, 0.41, 0.23, 0.81),
        (1.17, 0.01, 0.01, 0.69),
    ],
    48,
    4,
    lambda p, u, v: (
        (p[1] * u, p[3] - p[2] * v, p[0] - 0.55 * (p[3] - p[2] * v - 0.73)),
        (101, 105, 114),
        {"Bacia": 1},
    ),
)
make("01 • Peito, ventre e cauda", 0)
# Máscara branca com arco que acompanha o olho e recorte escuro sob o bico
H = [
    (3.565, 0.01, 0.01, -0.256),
    (3.605, 0.394, 0.387, -0.247),
    (3.725, 0.693, 0.645, -0.228),
    (3.916, 0.865, 0.791, -0.205),
    (4.19, 0.912, 0.875, -0.181),
    (4.46, 0.88, 0.855, -0.154),
    (4.72, 0.806, 0.769, -0.123),
    (4.956, 0.654, 0.627, -0.106),
    (5.14, 0.424, 0.396, -0.105),
    (5.23, 0.194, 0.186, -0.117),
    (5.252, 0.01, 0.01, -0.125),
]


def head(p, u, v):
    z, rx, ry, cy = p
    x = u * rx
    y = cy - ry * v
    d = abs(x)
    q = ((d - 0.518) / 0.302) ** 2 + ((z - 4.359) / 0.460) ** 2
    c = ((d - 0.42) / 0.391) ** 2 + ((z - 4.084) / 0.383) ** 2
    g = (d / 0.765) ** 2 + ((z - 4.0) / 0.367) ** 2
    e = (d / 0.31) ** 2 + ((z - 4.206) / 0.187) ** 2
    # Suavizar a junção entre o arco do olho e a maçã.
    arco = max(1 - q, 1 - c) + max(0, 0.65 - abs(q - c)) ** 2 / 2.60
    f = min(max(arco, 1 - g), 3.1 * (v - 0.408))
    f = min(f, e - 1) - max(0, 0.74 - abs(f - e + 1)) ** 2 / 2.96
    light = sm(0.5 + f * 3.5)
    frente = sigmoid(v, 0.02, 0.74)

    def zona(cx, cz, rx, rz):
        return math.exp(-(((d - cx) / rx) ** 2 + ((z - cz) / rz) ** 2))

    # A córnea nasce na própria máscara. A maçã arredondada sobe até a
    # pálpebra inferior e a ponte escura continua até a raiz do bico.
    orbita = zona(0.477, 4.445, 0.155, 0.153)
    maca = zona(0.46, 4.14, 0.31, 0.189)
    ponte = zona(0, 4.24, 0.22, 0.19)
    queixo = zona(0, 3.98, 0.33, 0.16)
    y -= frente * (
        0.052 * maca + 0.094 * ponte + 0.053 * queixo + 0.037 * light - 0.021 * orbita
    )
    base = grad(
        (24, 23, 27), (49, 47, 52), sm((z - 4.37) * 1.15) * 0.77 + 0.16 * (1 - v)
    )
    white = grad((249, 244, 235), (182, 151, 133), orbita * 0.68)
    lado = ".E" if x > 0 else ".D"
    lateral = sigmoid(d, 0.05, 0.285) * sigmoid(v, -0.33, 0.52)
    a = lateral * 0.88 * zona(0.477, 4.445, 0.29, 0.184)
    b = lateral * 0.94 * zona(0.399, 4.738, 0.33, 0.194)
    c = lateral * 0.98 * zona(0.529, 4.12, 0.422, 0.263)
    k = max(1.0, a + b + c)
    pesos = {
        "Cabeça": max(0, 1 - a - b - c),
        "Órbita" + lado: a / k,
        "Testa" + lado: b / k,
        "Bochecha" + lado: c / k,
    }
    return (x, y, z), grad(base, white, light), pesos


# Mais resolução na frente, com transição contínua até a nuca.
def mascara(p, u, v):
    angulo = atan2(u, v) - 0.42 * u
    return head(p, sin(angulo), cos(angulo))


rings(H, 192, 10, mascara)
make("02 • Capuz e bochechas", 1)


# Mecha esculpida em espiral, uma fita central e fiapos que se separam nas pontas
def sweep(P, n, k, col, w):
    data = []
    for i, p in enumerate(P):
        a, b = P[max(0, i - 1)], P[min(i + 1, len(P) - 1)]
        angle = atan2(b[2] - a[2], b[0] - a[0])
        if data:
            angle = data[-1][-1] + (angle - data[-1][-1] + pi) % (2 * pi) - pi
        data.append((*p, angle))

    def sec(p, u, v):
        x, y, z, r, a = p
        return (x - sin(a) * r * u, y - v * r, z + cos(a) * r * u), col, w

    rings(data, n, k, sec)


tuft = [
    (0.134, -0.148, 5.117, 0.062),
    (0.012, -0.18, 5.222, 0.067),
    (-0.055, -0.187, 5.328, 0.066),
    (-0.031, -0.172, 5.432, 0.055),
    (0.066, -0.174, 5.48, 0.047),
    (0.166, -0.184, 5.452, 0.037),
    (0.197, -0.193, 5.38, 0.029),
    (0.16, -0.206, 5.331, 0.019),
    (0.114, -0.212, 5.341, 0.014),
    (0.107, -0.216, 5.38, 0.006),
    (0.134, -0.216, 5.383, 0.001),
]
for i in range(8):
    sweep(
        [
            (
                0.94 * x - 0.079 + 0.007 * i * cos(j * 0.42 + i * 2.4),
                y - 0.116 - 0.74 * (z - 5.235) + 0.005 * i * sin(i * 2.4),
                5.23 + 1.084 * (z - 5.235) + 0.004 * i * sin(j * 0.61 + i),
                r * (1.00 if not i else 0.47 - i * 0.033),
            )
            for j, (x, y, z, r) in enumerate(tuft)
        ],
        10,
        4,
        (72 + i * 8, 70 + i * 8, 76 + i * 8),
        {"Espiral": 1},
    )
make("04 • Espiral", 3)
# Bico curto de base larga. A primeira seção fica dentro da máscara.
# O interior tem pesos compartilhados para não abrir uma fenda de perfil.
B = [
    (0.972, 0.147, 0.048, 4.248),
    (1.057, 0.302, 0.082, 4.239),
    (1.112, 0.338, 0.12, 4.237),
    (1.178, 0.231, 0.171, 4.224),
    (1.256, 0.136, 0.174, 4.235),
    (1.338, 0.086, 0.149, 4.231),
    (1.393, 0.059, 0.08, 4.203),
    (1.409, 0.003, 0.004, 4.189),
]
for top in (True, False):

    def beak(p, u, v):
        y, x, r, z = p
        f = sm((y - 1.11) / 0.295)
        if not top:
            z -= 0.009 + 0.012 * f
            y -= 0.059 * f
            x *= 0.983
        a = 1 if top else -1
        z += a * r * (
            max(0, v)
            * ((0.19 + 0.81 * math.exp(-((u * x / 0.110) ** 2))) if top else 0.67)
            - 0.068 * max(0, -v)
        ) + 0.021 * u * u * (1 - f)
        col = (
            grad((22, 21, 31), (62, 59, 68), 0.14 + 0.27 * v + 0.17 * f)
            if v > 0
            else (26, 15, 21)
        )
        return (x * u, -y, z), col, {"Cabeça" if top else "Bico": 1}

    rings(B, 48, 5, beak)
    make("07 • Bico " + ("superior" if top else "inferior"), 5)


# Repetir as seções das duas bordas mantém os cantos da boca fechados
# quando a mandíbula gira. O forro termina atrás da ponta da língua.
def boca(p, u, v):
    y, x, r, z = p
    f = sm((y - 1.11) / 0.295)
    # Alargar as laterais mantém a bochecha fora da abertura do bico.
    baixo = (1 - v) * 0.5
    bordo = math.copysign(abs(u) ** 0.31, u)
    largura = x * bordo * (1 - 0.032 * baixo)
    altura = z + 0.021 * bordo * bordo * (1 - f)
    altura += 0.013 * v - (0.009 + 0.012 * f) * baixo
    return (
        (largura, -y + 0.059 * f * baixo, altura),
        grad((105, 32, 46), (43, 11, 24), 0.5 + 0.45 * v),
        {"Cabeça": 1 - baixo, "Bico": baixo},
    )


rings(B[:5], 40, 5, boca)
make("07 • Interior do bico", 7)
rings(
    [
        (1.084, 0.068, 0.012),
        (1.163, 0.115, 0.029),
        (1.239, 0.129, 0.036),
        (1.307, 0.079, 0.029),
        (1.335, 0.012, 0.006),
    ],
    36,
    4,
    lambda p, u, v: (
        (p[1] * u, -p[0], 4.193 + v * p[2] - 0.136 * (p[0] - 1.18)),
        (240, 108, 123),
        {"Bico": 1},
    ),
)
make("08 • Língua", 10)


# A pedrinha acompanha o peito enquanto o filhote a oferece.
def pedra(p, u, v):
    (a,) = p
    q = sin(a) * (1 + 0.09 * u * v + 0.08 * cos(a))
    return (
        (0.37 * q * u, -1.81 + 0.235 * q * v, 2.60 + 0.239 * cos(a) + 0.054 * u * q),
        grad((40, 80, 100), (108, 170, 176), 0.5 + 0.47 * cos(a)),
        {"Peito": 1},
    )


rings([(i * pi / 10,) for i in range(11)], 20, 1, pedra)
make("Pedrinha de presente", 12)
# Adereços de reação. O centro de cada volume identifica a cópia no shader.
for tag, nome, quantidade in [
    (13, "Estrelas", 3),
    (14, "Corações", 3),
    (15, "Bolha", 1),
]:
    for j in range(quantidade):

        def adereco(p, u, v):
            (a,) = p
            raio = sin(a)
            if tag == 13:
                r = 0.135 * (1 + 0.36 * cos(5 * atan2(u, v)))
                x, z, cor = r * u, r * v, (255, 184, 46)
            elif tag == 14:
                x, z, cor = (
                    0.15 * u**3,
                    0.14 * (v - 0.39 * (2 * v * v - 1) - 0.15 * (4 * v**3 - 3 * v)),
                    (255, 65, 112),
                )
            else:
                x, z, cor = 0.195 * u, 0.195 * v, (153, 219, 245)
            return (
                (
                    j - 1 + raio * x,
                    (0.195 if tag == 15 else 0.073) * cos(a),
                    raio * z + 5.6,
                ),
                cor,
                {"Cabeça" if tag == 15 else "Peito": 1},
            )

        rings([(i * pi / 10,) for i in range(11)], 40, 1, adereco)
    make(nome, tag)
# Pés espalmados e dedos curvos
for s, lado in sides:

    def foot(p, u, v):
        y, x, z, a, b = p
        f = sm((y - 0.49) / 0.23)
        h = sm((z - 0.13) / 0.34)
        return (
            (0.61 * s + 1.20 * s * (x + u * a), -y * 1.13, z + v * b),
            grad((40, 36, 43), (88, 83, 83), 0.45 + 0.37 * v),
            {"Tornozelo" + lado: h, "Pé" + lado: 1 - h - f, "Dedos" + lado: f},
        )

    rings(
        [
            (-0.27, 0, 0.093, 0.012, 0.01),
            (-0.17, 0, 0.136, 0.184, 0.11),
            (-0.05, 0, 0.24, 0.204, 0.229),
            (0.12, 0, 0.245, 0.202, 0.238),
            (0.27, 0.01, 0.139, 0.173, 0.131),
            (0.44, 0.04, 0.091, 0.213, 0.083),
            (0.66, 0.085, 0.068, 0.239, 0.051),
            (0.78, 0.1, 0.049, 0.09, 0.027),
        ],
        48,
        4,
        foot,
    )
    for j in (-1, 0, 1):
        e = 0.891 - 0.092 * abs(j)
        x = 0.086 + j * 0.249
        rings(
            [
                (0.233, 0.016 + j * 0.073, 0.104, 0.051, 0.036),
                (0.459, 0.051 + 0.146 * j, 0.09, 0.089, 0.079),
                (e - 0.139, x - 0.037 * j, 0.089, 0.087, 0.083),
                (e - 0.043, x - 0.012 * j, 0.068, 0.069, 0.065),
                (e, x, 0.058, 0.044, 0.043),
            ],
            28,
            4,
            foot,
        )
    make("09 • Pata" + lado, 6)
    for j in (-1, 0, 1):
        e = 0.891 - 0.092 * abs(j)
        x = 0.086 + j * 0.249
        rings(
            [
                (e - 0.05, x - 0.009 * j, 0.083, 0.038, 0.028),
                (e - 0.009, x, 0.075, 0.049, 0.047),
                (e + 0.051, x + 0.014 * j, 0.051, 0.026, 0.032),
                (e + 0.074, x + 0.02 * j, 0.014, 0.003, 0.004),
            ],
            20,
            4,
            lambda p, u, v: (foot(p, u, v)[0], (106, 99, 99), {"Dedos" + lado: 1}),
        )
    make("10 • Unhas" + lado, 8)
# Exportação para o estudo interativo. Coordenadas locais e quatro pesos por vértice.
names = [b.name for b in data.bones]
verts = bytearray()
indices = []
nv = 0
for ob, tag, cols in objs:
    me = ob.data
    me.calc_loop_triangles()
    if tag in (0, 1):
        bm = bmesh.new()
        bm.from_mesh(me)
        assert all(e.is_manifold for e in bm.edges)
        print("Superfície fechada", ob.name, len(bm.faces))
        bm.free()
    gi = [names.index(g.name) for g in ob.vertex_groups]
    for v, c in zip(me.vertices, cols):
        ws = sorted([(g.weight, gi[g.group]) for g in v.groups], reverse=True)
        assert len(ws) <= 4
        ws = ws + [(0, 0)] * (4 - len(ws))
        ww = [round(255 * x[0]) for x in ws]
        ww[0] += 255 - sum(ww)
        verts.extend(
            struct.pack(
                "<3f4b4B4B4B",
                *v.co,
                *[round(i * 127) for i in v.normal],
                tag,
                *map(round, c),
                255,
                *[x[1] for x in ws],
                *ww,
            )
        )
    for f in me.loop_triangles:
        indices.extend([i + nv for i in f.vertices])
    nv += len(me.vertices)
assert nv <= 65536, "O visualizador lê índices de 16 bits"
assert len(names) == 25, "Atualize a declaração ossos no shader de vértices"
print(nv, len(indices) // 3)
with open(D / "malha.bin", "wb") as f:
    f.write(struct.pack("<II", nv, len(indices)))
    f.write(verts)
    np.array(indices, "<u2").tofile(f)
(D / "ossos.json").write_text(json.dumps(names, ensure_ascii=False), encoding="utf-8")
# Mostrar a proporção infantil também ao abrir o arquivo no Blender.
# A malha exportada continua em repouso. O navegador aplica sua própria pose.
cabeca = arm.pose.bones["Cabeça"]
cabeca.matrix = (
    M.Translation(V(hc) + V((-0.018, 0, 0.146)))
    @ Z(5.28)
    @ X(2.09)
    @ M.Rotation(rad(11.66), 4, "Y")
    @ M.Diagonal((1.055, 1.06, 1.018, 1))
    @ M.Translation(-V(hc))
    @ cabeca.bone.matrix_local
)
bpy.context.view_layer.update()
assert abs(cabeca.head.z - (hc[2] + 0.146)) < 1e-5


def previa_dos_olhos(ob):
    # No Blender, uma chave de forma mostra a córnea em repouso. No app,
    # a curvatura e a cor variam por quadro conforme a ação das pálpebras.
    ob.shape_key_add(name="Base")
    volume = ob.shape_key_add(name="Córnea em repouso")
    volume.value = 1
    tinta = ob.data.color_attributes["Plumagem"].data
    for i, v in enumerate(ob.data.vertices):
        x, y, z = v.co
        if y > -0.35:
            continue
        u, w = (abs(x) - 0.477) / 0.094, (z - 4.445) / 0.105
        r = math.hypot(u, w)
        if r > 1.55:
            continue
        volume.data[i].co.y -= 0.055 * (1 - sigmoid(r, 0.04, 1.06)) + 0.012 * math.exp(
            -32 * (r - 1.04) ** 2
        )
        borda = max(r - 1, -0.832 + 0.08 * u * u - 0.23 * u - w)
        iris = math.hypot(u + 0.229, w + 0.105)
        cor = grad(
            (0.008, 0.004, 0.012), (0.034, 0.015, 0.011), sigmoid(iris, 0.45, 0.72)
        )
        cor = grad(cor, (0.10, 0.067, 0.055), sigmoid(iris, 0.84, 0.94))
        reflexo = math.hypot((u if x > 0 else -u) + 0.3, w - 0.41)
        cor = grad(cor, (1, 1, 1), 1 - sigmoid(reflexo, 0.12, 0.25))
        cor = grad(cor, (0.014, 0.006, 0.009), sigmoid(borda, -0.12, 0.01))
        cor = grad(cor, tinta[i].color, sigmoid(borda, 0.04, 0.18))
        tinta[i].color = (*cor, 1)


previa_dos_olhos(next(ob for ob, tag, _ in objs if tag == 1))
bpy.ops.object.select_all(action="DESELECT")
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
for a in bpy.context.screen.areas:
    if a.type == "VIEW_3D":
        sp = a.spaces.active
        sp.region_3d.view_rotation = Quaternion((1, 0, 0), rad(84))
        sp.region_3d.view_location = (0, 0, 2.7)
        sp.region_3d.view_distance = 9
        sp.shading.color_type = "VERTEX"
        sp.overlay.show_overlays = False
bpy.ops.wm.save_as_mainfile(filepath=str(D / "Filhote-E.blend"), compress=True)
