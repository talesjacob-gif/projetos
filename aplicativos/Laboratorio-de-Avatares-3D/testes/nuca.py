"""Confere a distribuição das cores nas arestas da nuca, no Blender."""
from pathlib import Path
import bpy
import numpy as np

def transicao(arquivo):
    bpy.ops.wm.open_mainfile(filepath=str(arquivo))
    m=next(o.data for o in bpy.context.scene.objects if o.name.startswith('CabeçaViva'))
    coord=np.empty((len(m.vertices),3),np.float32)
    m.vertices.foreach_get('co',coord.ravel())
    x,y,z=(250*coord).T
    c=np.empty((len(coord),4),np.float32)
    m.color_attributes['Pigmento'].data.foreach_get('color_srgb',c.ravel())
    arestas=np.empty((len(m.edges),2),np.int32)
    m.edges.foreach_get('vertices',arestas.ravel())
    # Faixa posterior, entre o alto das bochechas e a base dos dentes.
    zona=(y>145)&(abs(x)<124)&(z>78)&(z<211)
    i,j=arestas[zona[arestas].all(axis=1)].T
    saltos=255*abs(c[i,:3]-c[j,:3]).max(axis=1)
    print(arquivo.parent.name,'arestas',len(i),'p99 e máximo',np.percentile(saltos,[99,100]).round(2))
    return np.percentile(saltos,99)

if __name__=='__main__':
    base=Path(__file__).resolve().parents[1]/'pasqualin'
    antes=transicao(base/'v9'/'Pasqualin.blend')
    depois=transicao(base/'v9.1'/'Pasqualin.blend')
    assert depois<antes
