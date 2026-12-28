"""Confere o Blender, os controladores faciais e o GLB da V4, V4.1 ou V4.2 com bpy 5.3.1."""
import json
import math
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector

versao_modelo = sys.argv[1] if len(sys.argv)>1 else 'v4'
assert versao_modelo in ('v4','v4.1','v4.2')
pasta = Path(__file__).resolve().parents[1] / 'pasqualin' / versao_modelo
bpy.ops.wm.open_mainfile(filepath=str(pasta / 'Pasqualin.blend'))
objetos = bpy.context.scene.objects
cabeca = objetos['Cabeça  |  inclinar']
malhas = [o for o in objetos if o.type == 'MESH' and not o.hide_get()]
assert len(malhas) == 34
assert all(not o.data.validate() for o in malhas)
rosto = next(o for o in malhas if o.name.startswith('CabeçaViva'))
boca = next(o for o in malhas if o.name.startswith('Boca'))
assert len(rosto.data.vertices) > 100000

if versao_modelo in ('v4.1','v4.2'):
    # As coordenadas do globo são locais ao controle da cabeça da V3.
    assert (cabeca.location - Vector((-93/250,-180/250,425/250))).length<1e-5
    for lado, centro in [('E',(-124,-135,74)),('D',(125,-125,83))]:
        giro = objetos['Olhar.'+lado]
        assert (giro.location * 250 - Vector(centro)).length<.001
        assert giro.parent == cabeca

if versao_modelo=='v4.2':
    # Os dois reflexos usam cor graduada e giram com o olho.
    for lado in ('E','D'):
        luzes=[o for o in malhas if o.parent==objetos['Olhar.'+lado] and o.name.startswith('Brilho')]
        assert len(luzes)==2
        for luz in luzes:
            tons=[v.color[1] for v in luz.data.color_attributes['Pigmento'].data]
            assert max(tons)-min(tons)>.08
        # A malha inferior e a superior incluem uma linha interna na mesma posição.
        sup=objetos['Pálpebra superior.'+lado].data.shape_keys.key_blocks['Piscar3']
        inf=objetos['Pálpebra inferior.'+lado].data.shape_keys.key_blocks['Piscar3']
        assert all((sup.data[i].co-inf.data[i].co).length<.008 for i in range(55))

def chaves(obj):
    return obj.data.shape_keys.key_blocks

def perto(a, b):
    assert math.isclose(a, b, abs_tol=.0001), (a, b)

for sorriso, curioso in [(0, 0), (1, 0), (0, 1), (.5, .5)]:
    cabeca['Sorriso'] = float(sorriso)
    cabeca['Curioso'] = float(curioso)
    for e, d in [(0, 0), (.38, .71), (0, 1), (1, 0), (1, 1)]:
        cabeca['Piscar.E'], cabeca['Piscar.D'] = float(e), float(d)
        cabeca.update_tag()
        bpy.context.view_layer.update()
        perto(chaves(rosto)['Sorriso'].value, sorriso)
        perto(chaves(boca)['Sorriso'].value, sorriso)
        perto(chaves(rosto)['Curioso'].value, curioso)
        for lado, fecho in [('E', e), ('D', d)]:
            for parte in ['superior', 'inferior']:
                inicio = (1.02 * sorriso if parte == 'inferior' else 0) - 2 * curioso
                ks = chaves(objetos[f'Pálpebra {parte}.{lado}'])
                pesos = [k.value for k in list(ks)[1:]]
                assert len(pesos) == 5 and sum(pesos) <= 1.00001
                real = sum(i * v for i, v in zip([1, 2, 3, -1, -2], pesos))
                perto(real, 3 * fecho + (1 - fecho) * inicio)

with (pasta / 'Pasqualin.glb').open('rb') as f:
    marca, versao, tamanho, n, tipo = struct.unpack('<4sIII4s', f.read(20))
    assert (marca, versao, tipo) == (b'glTF', 2, b'JSON')
    assert tamanho == (pasta / 'Pasqualin.glb').stat().st_size
    dados = json.loads(f.read(n))
primitivas = [p for m in dados['meshes'] for p in m['primitives']]
tris = sum(dados['accessors'][p['indices']]['count'] // 3 for p in primitivas)
assert 35000 <= tris <= 50000
assert all('COLOR_0' in p['attributes'] for p in primitivas)
nos = {no['name']: no for no in dados['nodes']}
def conferir(nome, alvos):
    malha = dados['meshes'][nos[nome]['mesh']]
    assert malha['extras']['targetNames'] == alvos
    for prim in malha['primitives']:
        assert len(prim['targets']) == len(alvos)
        for alvo in prim['targets']:
            for atributo in ('POSITION', 'NORMAL'):
                assert dados['accessors'][alvo[atributo]]['count'] == dados['accessors'][prim['attributes'][atributo]]['count']
conferir('Rosto', ['Sorriso', 'Curioso'])
conferir('Boca', ['Sorriso'])
for lado in ['E', 'D']:
    assert 'Olhar_' + lado in nos
    for parte in ['inferior', 'superior']:
        conferir(f'Palpebra_{parte}_{lado}', ['Piscar1','Piscar2','Piscar3','Abrir1','Abrir2'])
print(versao_modelo.upper(), 'OK', tris, 'triângulos', tamanho, 'bytes, 23 alvos de expressão')
