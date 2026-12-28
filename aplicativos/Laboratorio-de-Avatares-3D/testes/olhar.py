"""Compara a posição das regiões escuras das pupilas nos renders. Requer Pillow."""
from math import dist
from pathlib import Path
from PIL import Image

raiz = Path(__file__).resolve().parents[1] / 'pasqualin'
# Janelas em coordenadas da arte de 840 × 840, iguais para as três imagens.
janelas = [(207,267,327,387), (476,201,596,321)]

def centros(arquivo):
    with Image.open(raiz / arquivo) as imagem:
        assert imagem.width == imagem.height
        escala = imagem.width / 840
        pixels = imagem.load()
        resultado = []
        for janela in janelas:
            x0,y0,x1,y1 = (round(v * escala) for v in janela)
            escuros = {(x,y) for x in range(x0,x1) for y in range(y0,y1)
                       if max(pixels[x,y][:3]) < 52}
            # Usar só a maior região contígua evita contar as sombras isoladas.
            maior = []
            while escuros:
                regiao = [escuros.pop()]
                for x,y in regiao:
                    for vizinho in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                        if vizinho in escuros:
                            regiao.append(vizinho)
                            escuros.remove(vizinho)
                if len(regiao)>len(maior):
                    maior = regiao
            assert maior, arquivo
            resultado.append(tuple(sum(eixo) / len(maior) / escala for eixo in zip(*maior)))
        return resultado

arte = centros('referencia.png')
def medir(versao):
    olhos = centros(versao + '/Pasqualin.png')
    diferencas = [dist(a,b) for a,b in zip(arte,olhos)]
    print(versao, '• distância até a referência em pixels', [round(d,1) for d in diferencas])
    return diferencas

antes = medir('v3')
agora = medir('v4.1')
assert all(b < a for a,b in zip(antes,agora))
