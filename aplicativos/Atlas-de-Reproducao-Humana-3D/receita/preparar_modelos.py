"""Receita dos modelos do Atlas.

Baixa só as peças usadas dos dois acervos (CC BY 4.0), põe tudo no mesmo sistema
de eixos (metros, Y para cima, frente em +Z, esquerda do corpo em +X), reduz ou
suaviza a malha e grava modelos/feminino.glb e modelos/masculino.glb.

    pip install trimesh numpy scipy fast-simplification rtree scikit-image
    python3 receita/preparar_modelos.py
"""
import io, json, subprocess, sys, zipfile, zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import fast_simplification
import numpy as np
import trimesh

RAIZ = Path(__file__).resolve().parent.parent
CACHE = RAIZ / "receita" / "cache"
CACHE.mkdir(parents=True, exist_ok=True)

HRA = "https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.10/assets/3d-vh-f-united.glb"
HRA_PELVE = "https://cdn.humanatlas.io/digital-objects/ref-organ/pelvis-female/v1.3/assets/3d-vh-f-pelvis.glb"
BP3D = "https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_BP3D_4.0_obj_99.zip"

# id da estrutura -> (peças do acervo, máximo de triângulos por peça)
FEMININO = {
    "fundo_utero": (["VH_F_fundus_of_uterus"], 2500),
    "corpo_utero": (["VH_F_body_of_uterus"], 4000),
    "istmo_utero": (["VH_F_lower_uterine_segment"], 1400),
    "colo_utero": (["VH_F_cervix"], 3000),
    "corno_uterino": (["VH_F_cornua"], 660),
    "vagina": (["VH_F_vagina", "VH_F_cervicovaginal_junction"], 2500),
    "istmo_tuba": (["VH_F_isthmus_of_fallopian_tube_L", "VH_F_isthmus_of_fallopian_tube_R"], 1200),
    "ampola_tuba": (["VH_F_ampulla_of_uterine_tube_L", "VH_F_ampulla_of_uterine_tube_R"], 3000),
    "infundibulo_tuba": (["VH_F_uterine_tube_infundibulum_L", "VH_F_uterine_tube_infundibulum_R"], 1500),
    "fimbrias": (["VH_F_fibria_of_uterine_tube_L", "VH_F_fibria_of_uterine_tube_R"], 2400),
    "ovario": (["VH_F_left_ovary", "VH_F_right_ovary"], 9999),
    "ligamento_ovario": (["VH_F_ovarian_ligament_L", "VH_F_ovarian_ligament_R"], 700),
    "ligamento_redondo": (["VH_F_right_round_ligament_of_uterus", "VH_F_left_round_ligament_of_uterus"], 900),
    "arteria_uterina": (["VH_F_left_uterine_artery", "VH_F_right_uterine_artery"], 2500),
    "bexiga_f": (["VH_F_fundus_of_urinary_bladder_base", "VH_F_fundus_of_urinary_bladder_dome",
                  "VH_F_trigone_of_urinary_bladder", "VH_F_urinary_bladder_neck_smooth_muscle"], 1700),
    "reto_f": (["VH_F_rectum"], 2500),
    "osso_quadril_f": (["VH_F_ilium_compact_bone_L", "VH_F_ilium_compact_bone_R", "VH_F_ischium_compact_bone_L",
                        "VH_F_ischium_compact_bone_R", "VH_F_pubis_compact_bone_L", "VH_F_pubis_compact_bone_R"], 4000),
    "sacro_f": (["VH_F_sacrum", "VH_F_coccyx"], 4000),
}
# id -> (arquivos do BodyParts3D, vezes que a malha é subdividida e suavizada, máximo de triângulos)
MASCULINO = {
    "testiculo": (["FJ3138", "FJ3142"], 2, 4000),
    "epididimo": (["FJ3136", "FJ3141"], 2, 4000),
    "ducto_deferente": (["FJ3135", "FJ3140"], 1, 3000),
    "vesicula_seminal": (["FJ3137", "FJ3143"], 2, 2800),
    "prostata": (["FJ3139"], 2, 3600),
    "uretra": (["FJ3148"], 1, 2000),
    "corpo_cavernoso": (["FJ3132"], 1, 3800),
    "corpo_esponjoso": (["FJ3133"], 2, 4000),
    "glande": (["FJ3134"], 1, 3500),
    "arteria_testicular": (["FJ3532", "FJ3617"], 0, 3000),
    "bexiga_m": (["FJ3149"], 2, 4000),
    "reto_m": (["FJ2571"], 1, 4000),
    "osso_quadril_m": (["FJ3288", "FJ3152"], 1, 6000),
    "sacro_m": (["FJ3393"], 0, 5000),
}


def trecho(url, a, b):
    """Baixa os bytes a..b de um arquivo remoto, com cópia local."""
    nome = CACHE / f"{url.rsplit('/', 1)[1]}.{a}-{b}"
    if not nome.exists():
        r = subprocess.run(["curl", "-sSf", "-m", "90", "--retry", "3", "-r", f"{a}-{b}", url], capture_output=True)
        if len(r.stdout) != b - a + 1:
            sys.exit(f"Falhou ao baixar {url} [{a}-{b}]: {r.stderr.decode()}")
        nome.write_bytes(r.stdout)
    return nome.read_bytes()


def ler_hra(url):
    n = int.from_bytes(trecho(url, 12, 15), "little")
    d = json.loads(trecho(url, 20, 19 + n))
    if d.get("extensionsRequired"):
        sys.exit(f"Acervo com compressão não prevista: {d['extensionsRequired']}")
    base, nos = 20 + n + 8, d["nodes"]
    pai = {c: i for i, x in enumerate(nos) for c in x.get("children", [])}
    indice = {x["name"]: i for i, x in enumerate(nos) if "mesh" in x}

    def matriz(x):
        if "matrix" in x:
            return np.array(x["matrix"]).reshape(4, 4).T
        t = np.eye(4)
        if "rotation" in x:
            a, b, c, w = x["rotation"]
            t = trimesh.transformations.quaternion_matrix([w, a, b, c])
        t[:3, :3] = t[:3, :3] * np.array(x.get("scale", [1, 1, 1]))
        t[:3, 3] = x.get("translation", [0, 0, 0])
        return t

    def acessor(i):
        a = d["accessors"][i]
        v = d["bufferViews"][a["bufferView"]]
        tipo = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]
        cols = {"VEC3": 3, "SCALAR": 1}[a["type"]]
        tam = np.dtype(tipo).itemsize * cols
        if v.get("byteStride", tam) != tam:
            sys.exit("Acervo com dados intercalados, não previsto")
        ini = base + v.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(trecho(url, ini, ini + a["count"] * tam - 1), tipo).reshape(-1, cols)

    def peca(nome):
        if nome not in indice:
            sys.exit(f"Peça ausente no acervo: {nome}")
        i = indice[nome]
        partes = [trimesh.Trimesh(acessor(p["attributes"]["POSITION"]), acessor(p["indices"]).reshape(-1, 3), process=False)
                  for p in d["meshes"][nos[i]["mesh"]]["primitives"]]
        m = trimesh.util.concatenate(partes)
        t = matriz(nos[i])
        while i in pai:
            i = pai[i]
            t = matriz(nos[i]) @ t
        return m.apply_transform(t)

    return peca


def ler_bp3d():
    cab = subprocess.run(["curl", "-sSfI", "-m", "40", BP3D], capture_output=True, text=True).stdout.lower()
    total = int(cab.split("content-length:")[1].split()[0])
    ini = total - 400_000
    fim = trecho(BP3D, ini, total - 1)

    class Remoto(io.RawIOBase):
        p = 0
        def seekable(s): return True
        def readable(s): return True
        def tell(s): return s.p
        def seek(s, o, w=0):
            s.p = [0, s.p, total][w] + o
            return s.p
        def read(s, n=-1):
            n = min(total - s.p if n < 0 else n, total - s.p)
            a, s.p = s.p, s.p + n
            return b"" if n <= 0 else fim[a - ini:a - ini + n] if a >= ini else trecho(BP3D, a, a + n - 1)

    itens = {Path(i.filename).stem: i for i in zipfile.ZipFile(Remoto()).infolist() if i.filename.endswith(".obj")}

    def peca(nome):
        i = itens[nome]
        b = trecho(BP3D, i.header_offset, i.header_offset + i.compress_size + 400)
        c = 30 + int.from_bytes(b[26:28], "little") + int.from_bytes(b[28:30], "little")
        obj = zlib.decompress(b[c:c + i.compress_size], -15)
        m = trimesh.load(io.BytesIO(obj), file_type="obj", force="mesh")
        # milímetros, Z para cima e frente em -Y  ->  metros, Y para cima e frente em +Z
        v = m.vertices / 1000
        return trimesh.Trimesh(np.column_stack([v[:, 0], v[:, 2], -v[:, 1]]), m.faces)

    return peca


def limpar(m):
    m = trimesh.Trimesh(m.vertices, m.faces, process=False)
    m.merge_vertices(merge_tex=True, merge_norm=True)
    m.update_faces(m.nondegenerate_faces())
    m.update_faces(m.unique_faces())
    m.remove_unreferenced_vertices()
    return m


def reduzir(m, limite):
    if len(m.faces) <= limite:
        return m
    v, f = fast_simplification.simplify(np.asarray(m.vertices, "f4"), np.asarray(m.faces, "i4"), 1 - limite / len(m.faces))
    return limpar(trimesh.Trimesh(v, f, process=False))


def lado(m, par):
    return "" if not par else "-E" if m.centroid[0] > EIXO else "-D"


def gravar(nome, pecas):
    cena, total = trimesh.Scene(), 0
    for rotulo, m in pecas:
        _ = m.vertex_normals
        cena.add_geometry(m, node_name=rotulo, geom_name=rotulo)
        total += len(m.faces)
        print(f"  {rotulo:24}{len(m.faces):6}")
    destino = RAIZ / "modelos" / f"{nome}.glb"
    destino.write_bytes(trimesh.exchange.gltf.export_glb(cena, include_normals=True))
    print(f"{nome}: {total} triângulos, {destino.stat().st_size // 1024} KB\n")


EIXO = 0.0


def tubo(pontos, raios, voltas=16):
    """Tubo liso ao longo dos pontos, com a espessura mudando e as pontas fechadas."""
    from scipy.interpolate import CubicSpline
    t = np.linspace(0, 1, len(pontos))
    u = np.linspace(0, 1, 48)
    curva = CubicSpline(t, pontos)
    c, tg, r = curva(u), curva(u, 1), np.interp(u, t, raios)
    r = r * np.sqrt(np.clip(1 - (2 * u - 1) ** 16, 0.02, 1))
    tg /= np.linalg.norm(tg, axis=1)[:, None]
    n = np.cross(tg, [1, 0, 0])
    n /= np.linalg.norm(n, axis=1)[:, None]
    b = np.cross(tg, n)
    a = np.linspace(0, 2 * np.pi, voltas, endpoint=False)
    v = (c[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * n[:, None] + np.sin(a)[None, :, None] * b[:, None])).reshape(-1, 3)
    f = []
    for i in range(len(u) - 1):
        for j in range(voltas):
            p, q = i * voltas + j, i * voltas + (j + 1) % voltas
            f += [[p, q, p + voltas], [q, q + voltas, p + voltas]]
    v = np.vstack([v, c[0], c[-1]])
    for j in range(voltas):
        k = (len(u) - 1) * voltas
        f += [[len(v) - 2, (j + 1) % voltas, j], [len(v) - 1, k + j, k + (j + 1) % voltas]]
    m = trimesh.Trimesh(v, f, process=False)
    m.fix_normals()
    return m


def completar_epididimo(cabeca, testiculo, ducto):
    """O acervo só traz a cabeça do epidídimo. Aqui entram o corpo e a cauda, pela borda
    posterior do testículo, até o começo do ducto deferente no polo inferior."""
    v = cabeca.vertices
    base = v[:, 1].min()
    faixa = (v[:, 1] > base + 0.009) & (v[:, 1] < base + 0.013)
    inicio = v[faixa].mean(0)  # dentro da parte larga da cabeça, para a emenda não aparecer
    d = ducto.vertices
    fim = d[d[:, 1] < d[:, 1].min() + 0.002].mean(0)
    pontos, raios = [inicio], [0.0030]
    for k in (0.2, 0.4, 0.6, 0.8):
        p = inicio + (fim - inicio) * k
        toque, _, _ = testiculo.ray.intersects_location([[p[0], p[1], -1 + testiculo.centroid[2]]], [[0, 0, 1]])
        z = toque[:, 2].min() if len(toque) else p[2]
        pontos.append([p[0], p[1], z - 0.0010])
        raios.append(0.0030 - 0.0009 * k)
    return fundir([cabeca, tubo(np.array(pontos + [fim]), raios + [0.0019])], 0.00035, 3200)


def fundir(pecas, passo, limite):
    """Une peças que se atravessam numa superfície só, sem degrau na emenda."""
    from scipy.ndimage import gaussian_filter
    from skimage.measure import marching_cubes
    tudo = trimesh.util.concatenate(pecas)
    ini = tudo.bounds[0] - 5 * passo
    tam = np.ceil((tudo.bounds[1] - tudo.bounds[0]) / passo).astype(int) + 11
    cheio = np.zeros(tam, bool)
    for m in pecas:
        vox = m.voxelized(passo).fill()
        i = np.round((vox.points - ini) / passo).astype(int)
        cheio[tuple(i.T)] = True
    v, f, _, _ = marching_cubes(gaussian_filter(cheio.astype("f4"), 1.6), 0.42)
    m = trimesh.Trimesh(v * passo + ini, f)
    m.fix_normals()
    return reduzir(m, limite)


def feminino():
    global EIXO
    corpo, pelve = ler_hra(HRA), ler_hra(HRA_PELVE)  # mesmo sistema de eixos nos dois arquivos

    def peca(nome):
        return pelve(nome) if "compact_bone" in nome else corpo(nome)

    nomes = [n for ps, _ in FEMININO.values() for n in ps]
    with ThreadPoolExecutor(8) as ex:
        brutas = dict(zip(nomes, ex.map(peca, nomes)))
    # o corpo do acervo está um pouco deslocado: o plano médio vem do sacro
    EIXO = float(brutas["VH_F_sacrum"].bounds[:, 0].mean())
    saida = []
    for ident, (ps, limite) in FEMININO.items():
        grupos = {}
        for p in ps:
            m = reduzir(limpar(brutas[p]), limite)
            if ident == "ovario":
                m = m.subdivide_loop(1)
            par = len(ps) > 1 and ident not in ("vagina", "bexiga_f", "sacro_f")
            grupos.setdefault(ident + lado(m, par), []).append(m)
        saida += [(r, trimesh.util.concatenate(ms)) for r, ms in grupos.items()]
    gravar("feminino", saida)


def masculino():
    global EIXO
    EIXO = 0.0
    peca, saida = ler_bp3d(), []
    nomes = [n for ps, _, _ in MASCULINO.values() for n in ps]
    with ThreadPoolExecutor(8) as ex:
        brutas = dict(zip(nomes, ex.map(peca, nomes)))
    for ident, (ps, vezes, limite) in MASCULINO.items():
        for p in ps:
            m = limpar(brutas[p])
            if vezes:
                m = limpar(m.subdivide_loop(vezes))
            m = reduzir(m, limite)
            saida.append((ident + lado(m, len(ps) > 1), m))
    pecas = dict(saida)
    # o epidídimo direito do acervo tem só 76 triângulos: usa o esquerdo espelhado, na posição do testículo direito
    e, d = pecas["testiculo-E"].bounds.mean(0), pecas["testiculo-D"].bounds.mean(0)
    m = pecas["epididimo-E"].copy()
    m.vertices = (m.vertices - e) * [-1, 1, 1] + d
    m.invert()
    pecas["epididimo-D"] = m
    for l in "ED":
        pecas[f"epididimo-{l}"] = completar_epididimo(pecas[f"epididimo-{l}"], pecas[f"testiculo-{l}"], pecas[f"ducto_deferente-{l}"])
    gravar("masculino", list(pecas.items()))


if __name__ == "__main__":
    feminino()
    masculino()
