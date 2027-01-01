"""Compara o perfil da malha do celular e a projeção frontal do Blender."""
import json
import struct
import numpy as np
from comparar_v6 import pasta
from comparar_v8 import ler, medir, narinas, regioes


def perfil(versao):
    # Posições do rosto no espaço local da cabeça, em glTF (+Z para o focinho).
    # As duas versões têm a mesma escala e os mesmos centros dos olhos.
    with (pasta / versao / 'Pasqualin.glb').open('rb') as f:
        _, _, _, n, _ = struct.unpack('<4sIII4s', f.read(20))
        dados = json.loads(f.read(n))
        tamanho, tipo = struct.unpack('<I4s', f.read(8))
        assert tipo == b'BIN\0'
        buffer = f.read(tamanho)
    nos = {no['name']: no for no in dados['nodes']}
    malha = dados['meshes'][nos['Rosto']['mesh']]
    pontos = []
    for primitiva in malha['primitives']:
        a = dados['accessors'][primitiva['attributes']['POSITION']]
        v = dados['bufferViews'][a['bufferView']]
        assert a['componentType'] == 5126 and a['type'] == 'VEC3'
        pontos.append(np.ndarray((a['count'], 3), dtype='<f4', buffer=buffer,
                                 offset=v.get('byteOffset', 0)+a.get('byteOffset', 0),
                                 strides=(v.get('byteStride', 12), 4)))
    _, y, z = np.concatenate(pontos).T
    olhos = np.mean([nos['Olhar_'+lado]['translation'][2] for lado in ('E','D')])
    return np.array([z.max()-olhos, olhos-z[y>1.05].min(), y[z.argmax()]])


if __name__ == '__main__':
    antes, agora = perfil('v8'), perfil('v9')
    print('Focinho e borda posterior da coroa em relação aos olhos, altura da ponta')
    print('V8', antes.round(3), 'V9', agora.round(3))
    assert agora[0] > antes[0]*1.4 and agora[1] > antes[1] and abs(agora[2]) < .1
    arte = ler('referencia.png')
    v8, v9 = [medir(arte, ver+'/Pasqualin.png') for ver in ('v8', 'v9')]
    print('Erro absoluto médio por canal RGB de 0 a 255, sem alinhar as imagens')
    print('Área               V8     V9')
    for nome in regioes:
        print(f'{nome:14} {v8[nome]:6.2f} {v9[nome]:6.2f}')
    for alvo, atual in zip(narinas(arte), narinas(ler('v9/Pasqualin.png'))):
        distancia = np.linalg.norm(atual-alvo)
        print('Narina na arte', alvo.round(1), 'na V9', atual.round(1), 'desvio em px', round(distancia, 2))
        assert distancia < 3
