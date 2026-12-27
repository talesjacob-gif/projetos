"""Python 3.13 com bpy 5.3.1, ou blender --background --python chave.py."""
from math import acos, atan2, cos, pi, sin, tau
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector, geometry

SAIDA = Path(__file__).resolve().parents[1] / "godot" / "modelos" / "chave.glb"
RAIO_OLHAL = 0.235
TUBO_OLHAL = 0.052
CENTRO_OLHAL = (0, -0.074, 0)
GIRO_OLHAL = 1.30
# Centro, raio externo e raio do furo de cada folha.
FOLHAS = (
    ((0, -0.506), 0.187, 0.103),
    ((-0.203, -0.710), 0.218, 0.131),
    ((0.203, -0.710), 0.218, 0.131),
)
# Altura e raio. As duas virolas fazem parte da haste.
PERFIL = (
    (-0.847, 0.079), (-0.873, 0.100), (-0.880, 0.133), (-0.891, 0.151),
    (-0.909, 0.157), (-0.932, 0.152), (-0.946, 0.135), (-0.952, 0.106),
    (-0.968, 0.102), (-0.978, 0.128), (-0.996, 0.139), (-1.014, 0.138),
    (-1.031, 0.124), (-1.042, 0.100), (-1.064, 0.090), (-1.093, 0.085),
    (-1.777, 0.085), (-1.797, 0.092), (-1.819, 0.092), (-1.837, 0.079),
)
# Contornos externos no sentido anti-horário para chanfrar para dentro.
DENTES = (
    (0.040, -1.740), (0.313, -1.740), (0.313, -1.625),
    (0.208, -1.625), (0.208, -1.492), (0.313, -1.492),
    (0.313, -1.392), (0.040, -1.392),
)
CORACAO = (
    (0, -0.921), (0.101, -0.748), (0.091, -0.705), (0.042, -0.690),
    (0, -0.733), (-0.042, -0.690), (-0.091, -0.705), (-0.101, -0.748),
)
# Espessura e raio do chanfro de cada chapa.
ACABAMENTO_TREVO = (0.092, 0.026)
ACABAMENTO_CORACAO = (0.152, 0.022)
ACABAMENTO_DENTES = (0.105, 0.018)
AMOSTRAS_SOMBRA = 64


def unir_secoes(malha, a, b):
    for i in range(len(a)):
        malha.faces.new((a[i - 1], a[i], b[i], b[i - 1]))


def olhal(malha):
    # Pivô na origem da peça, no mesmo espaço local do aro do Godot.
    giro = Matrix.Rotation(GIRO_OLHAL, 3, "Y")
    secoes = []
    for i in range(40):
        angulo = tau * i / 40
        radial = Vector((cos(angulo), sin(angulo), 0))
        secao = []
        for j in range(16):
            volta = tau * j / 16
            ponto = radial * (RAIO_OLHAL + TUBO_OLHAL * cos(volta))
            ponto.z = TUBO_OLHAL * sin(volta)
            secao.append(malha.verts.new(Vector(CENTRO_OLHAL) + giro @ ponto))
        secoes.append(secao)
    for i, secao in enumerate(secoes):
        unir_secoes(malha, secoes[i - 1], secao)


def haste(malha):
    anterior = None
    for altura, raio in PERFIL:
        secao = [malha.verts.new((raio * cos(tau*i/32), altura, raio * sin(tau*i/32)))
                 for i in range(32)]
        if anterior:
            unir_secoes(malha, anterior, secao)
        else:
            malha.faces.new(secao)
        anterior = secao
    malha.faces.new(anterior)


def contorno():
    # Só o arco externo de cada folha. Os três furos ficam na mesma chapa.
    borda = []
    for i, (centro, raio, _) in enumerate(FOLHAS):
        angulos = []
        for lado in (-1, 1):
            outro, vizinho, _ = FOLHAS[(i + lado) % 3]
            vetor = Vector(outro) - Vector(centro)
            d = vetor.length
            abertura = acos((d*d + raio*raio - vizinho*vizinho) / (2*d*raio))
            angulos.append(atan2(vetor.y, vetor.x) - lado * abertura)
        inicio, fim = angulos
        for j in range(40):
            a = inicio + (fim - inicio) % tau * j / 40
            borda.append((centro[0] + raio*cos(a), centro[1] + raio*sin(a)))
    return borda


def recuo(anel, i):
    # Bissetriz no canto. Os furos percorrem o sentido oposto à borda.
    ponto = Vector(anel[i])
    antes = (ponto - Vector(anel[i - 1])).normalized()
    depois = (Vector(anel[(i + 1) % len(anel)]) - ponto).normalized()
    soma = antes + depois
    return Vector((-soma.y, soma.x)) / (1 + antes.dot(depois))


def chapa(malha, borda, espessura, chanfro, furos=()):
    assert sum(x * borda[(i + 1) % len(borda)][1] - y * borda[(i + 1) % len(borda)][0]
               for i, (x, y) in enumerate(borda)) > 0
    aneis = [borda]
    for (x, y), _, raio in furos:
        aneis.append([(x + raio*cos(tau*i/32), y - raio*sin(tau*i/32)) for i in range(32)])

    # Recortar as faces planas só depois do chanfro evita dobrar os triângulos
    # estreitos entre os furos. Frente e verso têm o mesmo perfil arredondado.
    frente, verso = [], []
    for anel in aneis:
        deslocamentos = [recuo(anel, i) * chanfro for i in range(len(anel))]
        anterior = []
        for lado in (-1, 1):
            for passo in range(4):
                angulo = (3 - passo if lado < 0 else passo) * pi / 6
                z = lado * (espessura / 2 - chanfro * (1 - sin(angulo)))
                volta = []
                for ponto, deslocamento in zip(anel, deslocamentos):
                    x, y = Vector(ponto) + deslocamento * (1 - cos(angulo))
                    volta.append(malha.verts.new((x, y, z)))
                if anterior:
                    unir_secoes(malha, anterior, volta)
                else:
                    verso.append(volta)
                anterior = volta
        frente.append(volta)

    curvas = [[v.co.xy for v in anel] for anel in frente]
    triangulos = geometry.tessellate_polygon(curvas)
    for lado in (frente, verso):
        plano = [v for anel in lado for v in anel]
        for face in triangulos:
            malha.faces.new([plano[k] for k in face])


def gerar():
    if bpy.app.version != (5, 3, 1):
        raise RuntimeError("Esta receita usa o Blender 5.3.1")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cena = bpy.context.scene
    malha = bmesh.new()
    olhal(malha)
    haste(malha)
    chapa(malha, contorno(), *ACABAMENTO_TREVO, furos=FOLHAS)
    chapa(malha, CORACAO, *ACABAMENTO_CORACAO)
    chapa(malha, DENTES, *ACABAMENTO_DENTES)
    bmesh.ops.recalc_face_normals(malha, faces=list(malha.faces))
    assert all(e.is_contiguous for e in malha.edges)
    for face in malha.faces:
        face.smooth = True
    for e in malha.edges:
        e.smooth = e.calc_face_angle() < 1.0
    bmesh.ops.triangulate(malha, faces=list(malha.faces))
    assert len(malha.faces) <= 10000
    dados = bpy.data.meshes.new("Chave")
    malha.to_mesh(dados)
    malha.free()
    chave = bpy.data.objects.new("Chave", dados)
    cena.collection.objects.link(chave)
    chave.select_set(True)
    bpy.context.view_layer.objects.active = chave

    # O shader do jogo dá a cor ao ouro. Só a sombra de contato fica no modelo.
    dados.materials.append(bpy.data.materials.new("Ouro"))
    cores = dados.color_attributes
    cores.active_color = cores.new("Sombra", 'BYTE_COLOR', 'POINT')
    cena.render.engine = 'CYCLES'
    cena.cycles.samples = AMOSTRAS_SOMBRA
    cena.cycles.device = 'CPU'
    cena.world = bpy.data.worlds.new("Oficina")
    cena.render.bake.target = 'VERTEX_COLORS'
    bpy.ops.object.bake(type='AO')
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(SAIDA), export_yup=False, export_vertex_color='ACTIVE',
                              export_normals=True, export_draco_mesh_compression_enable=False)
    print(len(dados.polygons), "triângulos,", SAIDA.stat().st_size, "bytes")


if __name__ == "__main__":
    gerar()
