"""Mede a luz da V9.1 e confere o encaixe nas câmeras da V9."""
import numpy as np
from comparar_v8 import ler, medir, narinas
from comparar_v9 import perfil

if __name__ == '__main__':
    arte = ler('referencia.png')
    anterior = medir(arte, 'v9/Pasqualin.png')
    nova = medir(arte, 'v9.1/Pasqualin.png')
    print('Erro absoluto médio por canal RGB, arte original em 840 × 840')
    print('Área               V9   V9.1')
    for nome in ('Rosto', 'Coroa', 'Recorte nasal', 'Ponte', 'Narinas', 'Lábio', 'Focinho'):
        print(f'{nome:14} {anterior[nome]:6.2f} {nova[nome]:6.2f}')
        if nome in ('Recorte nasal', 'Ponte', 'Narinas', 'Lábio', 'Focinho'):
            assert nova[nome] < anterior[nome], nome
    for alvo, atual in zip(narinas(arte), narinas(ler('v9.1/Pasqualin.png'))):
        distancia = np.linalg.norm(atual-alvo)
        print('Desvio da narina na imagem em pixels', round(distancia, 2))
        assert distancia < 3
    # A nova crista continua atrás da cabeça. A cunha do focinho conserva
    # a projeção e a altura da ponta em relação aos olhos do modelo leve.
    antes, agora = perfil('v9'), perfil('v9.1')
    print('Medidas locais do perfil', antes.round(3), agora.round(3))
    assert np.allclose(antes, agora, atol=.02)
