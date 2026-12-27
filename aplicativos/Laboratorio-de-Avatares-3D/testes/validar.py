"""Valida controles e as malhas dos arquivos Blender e GLB com bpy 5.3.1."""
from pathlib import Path
from math import isclose
import struct
import json
import bpy
raiz=Path(__file__).resolve().parents[1]/'pasqualin'
for versao in ('v1','v2','v3'):
    pasta=raiz/versao
    bpy.ops.wm.open_mainfile(filepath=str(pasta/'Pasqualin.blend'))
    obj=bpy.context.scene.objects
    cab=obj['Cabeça  |  inclinar']
    meshes=[o for o in obj if o.type=='MESH' and not o.hide_get()]
    assert len(meshes)==(34 if versao=="v3" else 94) and all(not o.data.validate() for o in meshes)
    for e,d in ((0,0),(.33,.75),(.5,.5),(1,0),(0,1),(1,1)):
        cab['Piscar.E']=e;cab['Piscar.D']=d;cab.update_tag()
        bpy.context.view_layer.update()
        for o in meshes:
            if not o.data.shape_keys: continue
            ks=list(o.data.shape_keys.key_blocks)[1:]
            valor=sum((j+1)*k.value/len(ks) for j,k in enumerate(ks))
            assert isclose(valor,e if o.name.endswith('E') else d,abs_tol=.0001)
    with (pasta/'Pasqualin.glb').open('rb') as f:
        marca,glb,tam,n,metadados=struct.unpack('<4sIII4s',f.read(20))
        assert (marca,glb,metadados)==(b'glTF',2,b'JSON')
        assert tam==(pasta/'Pasqualin.glb').stat().st_size
        dados=json.loads(f.read(n))
    prim=[p for m in dados['meshes'] for p in m['primitives']]
    tris=sum(dados['accessors'][p['indices']]['count']//3 for p in prim)
    if versao=='v3':
        assert 35000<=tris<=50000, tris
        assert all(any(o.name.startswith(nome) for o in meshes) for nome in ['CabeçaViva','TroncoVivo'])
    else:
        assert tris=={'v1':36174,'v2':39678}[versao]
    assert all('COLOR_0' in p['attributes'] for p in prim)
    if versao!='v1':
        assert sum(len(p.get('targets',[]))==3 for p in prim)==4
        assert {'Olhar_E','Olhar_D'}<={n['name'] for n in dados['nodes']}
    print(versao,'OK',tris,'triângulos',tam,'bytes')
