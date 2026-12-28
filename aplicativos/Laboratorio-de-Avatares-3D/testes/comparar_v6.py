"""Mede diferenças de cor na câmera 01. Requer Pillow e NumPy."""
from pathlib import Path
import numpy as np
from PIL import Image

pasta = Path(__file__).resolve().parents[1] / 'pasqualin'
regioes = {
    'Pose': (95, 62, 743, 783),
    'Rosto': (140, 173, 553, 475),
    'Olhos': (141, 215, 564, 385),
    'Coroa': (160, 70, 492, 247),
    'Queixo': (146, 411, 514, 569),
    'Cauda': (602, 331, 733, 602),
    'Patas': (149, 534, 686, 780),
    'Pescoço': (241, 505, 610, 660),
}

def ler(arquivo):
    with Image.open(pasta / arquivo) as imagem:
        assert imagem.width == imagem.height
        return np.asarray(imagem, dtype=np.int16)[:, :, :3]

def medir(arte, render):
    # Amostra mais próxima ao centro de cada pixel da arte, sem realinhar a pose.
    indice = ((np.arange(len(arte)) + .5) * (len(render) / len(arte))).astype(int)
    erro = np.abs(render[np.ix_(indice, indice)] - arte)
    return {nome: erro[y0:y1, x0:x1].mean()
            for nome, (x0, y0, x1, y1) in regioes.items()}

if __name__ == '__main__':
    arte = ler('referencia.png')
    assert arte.shape == (840, 840, 3)
    v5 = medir(arte, ler('v5/Pasqualin.png'))
    v6 = medir(arte, ler('v6/Pasqualin.png'))
    print('Erro absoluto médio por canal RGB, escala 0 a 255')
    print('Área          V5     V6')
    for nome in regioes:
        print(f'{nome:9} {v5[nome]:6.1f} {v6[nome]:6.1f}')
