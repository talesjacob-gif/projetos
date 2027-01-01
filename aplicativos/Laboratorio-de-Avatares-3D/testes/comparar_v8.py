"""Mede o focinho nas mesmas coordenadas da arte. Requer Pillow e NumPy."""
from comparar_v6 import ler
from comparar_v7 import areas
import numpy as np

# Inclui o enquadramento do detalhe, sem as etiquetas nem a divisória do app.
# As medidas mais locais se sobrepõem à do rosto.
regioes = {
    **areas,
    'Recorte nasal': (306, 169, 506, 420),
    'Testa': (352, 177, 431, 233),
    'Ponte': (340, 219, 458, 346),
    'Narinas': (358, 316, 469, 365),
}

def medir(arte, arquivo):
    imagem = ler(arquivo)
    indice = ((np.arange(len(arte)) + .5) * len(imagem) / len(arte)).astype(int)
    erro = np.abs(imagem[np.ix_(indice, indice)] - arte)
    return {nome: erro[y0:y1, x0:x1].mean()
            for nome, (x0, y0, x1, y1) in regioes.items()}

def narinas(imagem):
    # O centro visível é a média dos pixels escuros em torno de cada abertura.
    escala = len(imagem) / 840
    for x, y in [(387, 353), (452, 338)]:
        l, t, r, b = (round(a * escala) for a in (x-10, y-10, x+10, y+10))
        i, j = np.where(imagem[t:b, l:r, 1] < 110)
        assert len(i) >= 8
        yield np.array([l+j.mean()+.5, t+i.mean()+.5]) / escala

if __name__ == '__main__':
    arte = ler('referencia.png')
    assert arte.shape == (840, 840, 3)
    antiga = medir(arte, 'v7/Pasqualin.png')
    nova = medir(arte, 'v8/Pasqualin.png')
    print('Erro absoluto médio por canal RGB de 0 a 255, sem alinhar as imagens')
    print('Área               V7     V8')
    for nome in regioes:
        print(f'{nome:14} {antiga[nome]:6.2f} {nova[nome]:6.2f}')
    for nome in ('Rosto', 'Recorte nasal', 'Ponte', 'Narinas', 'Focinho'):
        assert nova[nome] < antiga[nome], nome
    for alvo, atual in zip(narinas(arte), narinas(ler('v8/Pasqualin.png'))):
        distancia = np.linalg.norm(atual-alvo)
        print('Narina na arte', alvo.round(1), 'na V8', atual.round(1), 'desvio em px', round(distancia, 2))
        assert distancia < 3
