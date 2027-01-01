"""Compara os retratos da V6 e da V7 na câmera 01. Requer Pillow e NumPy."""
from comparar_v6 import ler
import numpy as np

# Coordenadas fixas na arte de 840 × 840. E e D seguem o observador.
# Os recortes incluem o entorno e podem se sobrepor.
areas = {
    'Rosto': (140, 173, 553, 475),
    'Coroa': (160, 70, 492, 247),
    'Topo da coroa': (155, 55, 380, 193),
    'Pálpebra E': (147, 345, 321, 425),
    'Pálpebra D': (457, 277, 564, 356),
    'Focinho': (326, 315, 560, 406),
    'Lábio': (379, 365, 545, 404),
}

def comparar(arte, imagem):
    # A câmera mantém a mesma escala e o mesmo centro nas duas versões.
    indice = ((np.arange(len(arte)) + .5) * (len(imagem) / len(arte))).astype(int)
    diferenca = np.abs(imagem[np.ix_(indice, indice)] - arte)
    return {nome: diferenca[y0:y1, x0:x1].mean()
            for nome, (x0, y0, x1, y1) in areas.items()}

if __name__ == '__main__':
    arte = ler('referencia.png')
    assert arte.shape == (840, 840, 3)
    anterior = comparar(arte, ler('v6/Pasqualin.png'))
    atual = comparar(arte, ler('v7/Pasqualin.png'))
    print('Erro absoluto médio por canal RGB na escala de 0 a 255')
    print('Área               V6     V7')
    for nome in areas:
        print(f'{nome:14} {anterior[nome]:6.1f} {atual[nome]:6.1f}')
        assert atual[nome] < anterior[nome], nome
