"""Lê GLBs do acervo e grava derivados portáteis sem recodificar as malhas."""
from pathlib import Path
import json
import struct

PASTA = Path(__file__).resolve().parent
LAB = PASTA.parent
KENNEY = LAB.parents[1] / 'biblioteca/exemplos/plataforma_3d/models'


class GLB:
    def __init__(self, arquivo):
        b = arquivo.read_bytes()
        magic, version, size, n, tipo = struct.unpack_from('<4sIII4s', b)
        assert (magic, version, size, tipo) == (b'glTF', 2, len(b), b'JSON')
        self.d = json.loads(b[20:20+n])
        assert b[24+n:28+n] == b'BIN\0' and len(self.d['buffers']) == 1
        self.bin = bytearray(b[28+n:28+n+self.d['buffers'][0]['byteLength']])

    def incluir(self, dados):
        self.bin.extend(b'\0' * (-len(self.bin) % 4))
        vistas = self.d['bufferViews']
        vistas.append(dict(buffer=0, byteOffset=len(self.bin), byteLength=len(dados)))
        self.bin.extend(dados)
        return len(vistas)-1

    def salvar(self, destino):
        self.d['buffers'][0]['byteLength'] = len(self.bin)
        texto = json.dumps(self.d, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode()
        texto += b' ' * (-len(texto) % 4)
        bloco = self.bin + b'\0' * (-len(self.bin) % 4)
        destino.parent.mkdir(exist_ok=True, parents=True)
        destino.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28+len(texto)+len(bloco), len(texto), b'JSON')
                            + texto + struct.pack('<I4s', len(bloco), b'BIN\0') + bloco)


if __name__ == '__main__':
    # A textura original ficava fora do GLB. Cada download precisa abrir sozinho.
    originais = sorted(KENNEY.glob('*.glb'))
    assert len(originais) == 15
    for caminho in originais:
        glb = GLB(caminho)
        for imagem in glb.d['images']:
            assert imagem.pop('uri') == 'Textures/colormap.png'
            imagem.update(mimeType='image/png', bufferView=glb.incluir((KENNEY/'Textures/colormap.png').read_bytes()))
        glb.d['asset']['copyright'] = 'Kenney • Starter Kit 3D Platformer • CC0 1.0'
        glb.salvar(PASTA/'kenney'/caminho.name)
