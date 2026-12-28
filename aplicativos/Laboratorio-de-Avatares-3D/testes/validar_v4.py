"""Confere o Blender, os controladores faciais e o GLB da V4, V4.1, V4.2, V4.3, V4.4, V5, V6, V7, V8, V9 ou V9.1 com bpy 5.3.1."""
import json
import math
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector

versao_modelo = sys.argv[1] if len(sys.argv)>1 else 'v4'
assert versao_modelo in ('v4','v4.1','v4.2','v4.3','v4.4','v5','v6','v7','v8','v9','v9.1')
pasta = Path(__file__).resolve().parents[1] / 'pasqualin' / versao_modelo
bpy.ops.wm.open_mainfile(filepath=str(pasta / 'Pasqualin.blend'))
objetos = bpy.context.scene.objects
cabeca = objetos['Cabeça  |  inclinar']
malhas = [o for o in objetos if o.type == 'MESH' and not o.hide_get()]
v9 = versao_modelo in ('v9','v9.1')
assert len(malhas) == (42 if v9 else 34),len(malhas)
assert all(not o.data.validate() for o in malhas)
rosto = next(o for o in malhas if o.name.startswith('CabeçaViva'))
boca = next(o for o in malhas if o.name.startswith('Boca'))
assert len(rosto.data.vertices) > 100000

if versao_modelo in ('v4.1','v4.2','v4.3','v4.4','v5','v6','v7','v8','v9','v9.1'):
    # As coordenadas do globo são locais ao controle da cabeça da V3.
    centro = (-93,-238,430.8725) if v9 else (-93,-180,425)
    assert (cabeca.location*250 - Vector(centro)).length<.001
    for lado, centro in [('E',(-124,-135,74)),('D',(125,-125,83))]:
        giro = objetos['Olhar.'+lado]
        assert (giro.location * 250 - Vector(centro)).length<.001
        assert giro.parent == cabeca

if versao_modelo in ('v4.2','v4.3','v4.4','v5','v6','v7','v8','v9','v9.1'):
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

if versao_modelo in ('v4.3','v4.4','v5','v6','v7','v8','v9','v9.1'):
    # Conferir se as duas cristas fazem parte da mesma superfície que o nariz.
    import bmesh
    from mathutils.bvhtree import BVHTree
    bm=bmesh.new()
    bm.from_mesh(rosto.data)
    bm.faces.ensure_lookup_table()
    superficie=BVHTree.FromBMesh(bm)
    pontos=[]
    for sinal in (-1,1):
        raiz=[(34,12),(35,40),(35,69)]
        if versao_modelo in ('v5','v6','v7','v8','v9','v9.1'):
            raiz=[(34+sinal*28,31),(35+sinal*19,48),(35+sinal*8,69)]
        for x,z in raiz+[(38,95),(48,128),(67,150),(85,165),(115,179),(140,182),(163,172)]:
            pos,_,i,_=superficie.ray_cast(Vector((sinal*x/250,-2.0,z/250)),Vector((0,1,0)))
            assert pos is not None
            pontos.append(bm.faces[i].verts[0])
    if versao_modelo in ('v4.4','v5','v6','v7','v8','v9','v9.1'):
        # A coroa, da testa até a nuca, integra a mesma malha dos arcos.
        crista=[(0,-120,220),(-20,-25,260),(-32,42,270),(-44,102,258),(-57,144,238)]
        if v9:
            crista=[(-4,-120,220),(-11,-25,260),(-13,52,270),(-23,130,275),(-43,184,267),(-63,212,235)]
            ponta=min((v.co for v in bm.verts),key=lambda v:v.y)*250
            topo=max((v.co for v in bm.verts),key=lambda v:v.z)*250
            assert ponta.y<-315 and abs(ponta.z)<20 and topo.y>100,(ponta,topo)
        for x,y,z_min in crista:
            pos,_,i,_=superficie.ray_cast(Vector((x/250,y/250,1.4)),Vector((0,0,-1)))
            assert pos is not None and pos.z*250>z_min,(x,y,pos)
            pontos.append(bm.faces[i].verts[0])
    if versao_modelo=='v9.1':
        # A faixa sob as escamas finais continua ligada à mesma malha.
        for x,z,y_min in [(-70,215,200),(-57,161,191),(-40,104,184),(-23,57,180)]:
            pos,_,i,_=superficie.ray_cast(Vector((x/250,1.5,z/250)),Vector((0,-1,0)))
            assert pos is not None and pos.y*250>y_min,(x,z,pos)
            pontos.append(bm.faces[i].verts[0])
    fila=[pontos[0]]
    fila[0].tag=True
    for v in fila:
        for aresta in v.link_edges:
            outro=aresta.other_vert(v)
            if not outro.tag:
                outro.tag=True
                fila.append(outro)
    assert all(v.tag for v in pontos)
    assert not any(o.name.startswith('Supercílio.') for o in objetos)
    print('Focinho e supercílios unidos em',len(fila),'vértices')
    bm.free()
    del superficie

if versao_modelo in ('v4.4','v5','v6','v7','v8','v9','v9.1'):
    # A borda visível do olho à direita na imagem contorna o globo
    # sem um degrau no canto nasal, quando vista pela câmera original.
    from bpy_extras.object_utils import world_to_camera_view
    cena=bpy.context.scene
    camera=next(o for o in objetos if o.type=='CAMERA' and o.name.startswith('01'))
    palpebra=objetos['Pálpebra inferior.D']
    borda=[]
    for i in range(5,25):
        ponto=palpebra.matrix_world@palpebra.data.vertices[2*55+i].co
        borda.append(world_to_camera_view(cena,camera,ponto).to_2d())
    segmentos=[b-a for a,b in zip(borda,borda[1:])]
    assert all(s.x>0 for s in segmentos)
    maior_virada=max(math.degrees(a.angle(b)) for a,b in zip(segmentos,segmentos[1:]))
    assert maior_virada<14,maior_virada
    print('Maior mudança de direção no canto da pálpebra',round(maior_virada,1),'graus')

if versao_modelo in ('v6','v7','v8','v9','v9.1'):
    # Pés, dedos e tronco precisam permanecer conectados após a escultura.
    corpo=next(o for o in malhas if o.name.startswith('TroncoVivo'))
    bm=bmesh.new()
    bm.from_mesh(corpo.data)
    bm.verts.ensure_lookup_table()
    fila=[bm.verts[0]]
    fila[0].tag=True
    for v in fila:
        for e in v.link_edges:
            outro=e.other_vert(v)
            if not outro.tag:
                outro.tag=True
                fila.append(outro)
    assert len(fila)==len(bm.verts),(len(fila),len(bm.verts))
    bm.free()
    # A palma de cada pata toca o chão a menos de um voxel do plano z=0.
    sola=[(corpo.matrix_world@v.co)*250 for v in corpo.data.vertices if v.co.z<.025]
    assert min(p.z for p in sola)>-3
    if v9:
        # No referencial do tronco, os grupos mediais e laterais se invertem
        # entre as patas dianteiras e traseiras.
        from itertools import combinations
        local=objetos['Tronco'].matrix_world.inverted()
        bases={'Dianteira.E':(-152,-126), 'Dianteira.D':(136,-271),
               'Traseira.E':(-140,244), 'Traseira.D':(121,205)}
        for pata,(x,y) in bases.items():
            assert any(math.hypot(px-x,py-y)<35 and abs(pz)<2.43
                       for px,py,pz in (local@p for p in sola)),pata
            garras=[o for o in malhas if o.name.startswith('Garra') and o.name.endswith(pata)]
            assert len(garras)==5
            pontas=[]
            for garra in garras:
                pontos=[(local@garra.matrix_world@v.co)*250 for v in garra.data.vertices]
                assert -3<min(p.z for p in pontos)<4
                pontas.append((sum(pontos,Vector())/len(pontos)).to_2d())
            distancia=min((a-b).length for a,b in combinations(pontas,2))
            internas=sum(abs(p.x)<abs(x) for p in pontas)
            assert internas==(3 if pata.startswith('Dianteira') else 2) and distancia>15,(pata,pontas)
            print(pata,internas,'dedos internos e',5-internas,'externos')
    else:
        for x,y in ((245,-14),(470,-173),(374,343),(595,80)):
            assert any(abs(p.x+426.5-x)<26 and abs(p.y-y)<30 and abs(p.z)<2.43 for p in sola)
        # A câmera é a mesma usada nos retratos. Cada leque mostra três pontas distintas.
        for pata in ('Dianteira.E','Dianteira.D','Traseira.E','Traseira.D'):
            garras=[o for o in malhas if o.name.startswith('Garra') and o.name.endswith(pata)]
            centros=[o.matrix_world@(sum((v.co for v in o.data.vertices),Vector())/len(o.data.vertices)) for o in garras]
            xs=sorted(world_to_camera_view(cena,camera,c).x*840 for c in centros)
            assert len(xs)==3 and min(b-a for a,b in zip(xs,xs[1:]))>35,(pata,xs)
            print(pata,'abscissas das garras na pose',*[round(x) for x in xs])

if versao_modelo in ('v5','v6','v7','v8','v9','v9.1'):
    # A câmera 01 usa o enquadramento da arte original de 840 × 840.
    # Medir o centro das regiões escuras das narinas, em pixels da arte.
    pigmento=rosto.data.color_attributes['Pigmento'].data
    for x,alvo in [(-22 if v9 else -6,(387,353)),(42 if v9 else 62,(452,338))]:
        pontos=[v.co for v in rosto.data.vertices if abs(v.co.x*250-x)<13
                and v.co.y<-.78 and .04<v.co.z<.165 and pigmento[v.index].color[1]<.2]
        assert len(pontos)>5,(x,len(pontos))
        centro=rosto.matrix_world@(sum(pontos,Vector())/len(pontos))
        projetado=world_to_camera_view(cena,camera,centro)
        pixel=Vector((840*projetado.x,840*(1-projetado.y)))
        assert (pixel-Vector(alvo)).length<4,(pixel,alvo)
        print('Narina na câmera original',tuple(round(v,1) for v in pixel))
    for o in malhas:
        if o.data.materials[0].name.startswith('Escamas'):
            pos=o.data.attributes['Posição da pele']
            assert pos.domain=='POINT' and len(pos.data)==len(o.data.vertices)
            assert (pos.data[0].vector-o.data.vertices[0].co).length<1e-6

if versao_modelo in ('v8','v9','v9.1'):
    # O material calcula a direção das escamas na malha em repouso.
    import numpy as np
    fluxo = rosto.data.attributes['Fluxo']
    brilho = rosto.data.attributes['Polimento']
    assert fluxo.domain == brilho.domain == 'POINT'
    vetores = np.empty((len(rosto.data.vertices), 3), dtype=np.float32)
    pesos = np.empty(len(vetores), dtype=np.float32)
    fluxo.data.foreach_get('vector', vetores.ravel())
    brilho.data.foreach_get('value', pesos)
    assert np.isfinite(vetores).all() and np.abs(vetores).max() > .04
    assert 0 <= pesos.min() < .9 < pesos.max() <= 1

if versao_modelo=='v9.1':
    fosco=rosto.data.attributes['Ponte fosca']
    assert fosco.domain=='POINT'
    fosco.data.foreach_get('value',pesos)
    assert 0<=pesos.min()<.01 and .9<pesos.max()<=1
    bsdf=rosto.data.materials[0].node_tree.nodes['Principled BSDF']
    assert bsdf.inputs['Specular IOR Level'].is_linked
    print('Reflexo da ponte controlado pelo material')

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
