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

# V4.2. Medir trechos da borda sobre a esclera, sem confundir a íris
# com a pele. A cor e a sombra influem na transição, especialmente nos cantos.
def contornos(arquivo):
    with Image.open(raiz/arquivo) as imagem:
        assert imagem.width == imagem.height
        k=imagem.width/840
        pixels=imagem.load()

        def reflexo(cx,cy):
            area=0
            for x in range(round((cx-13)*k),round((cx+13)*k)):
                for y in range(round((cy-13)*k),round((cy+13)*k)):
                    r,g,b=pixels[x,y][:3]
                    if b>60 and b>g and g>r+20:
                        area+=1
            assert area
            return area/k**2

        def bordas(x0,x1,y0,y1):
            linhas=[]
            for x in range(x0,x1,3):
                branco=[]
                for y in range(round(y0*k),round(y1*k)):
                    r,g,b=pixels[round(x*k),y][:3]
                    if r>=g+1 and b>55:
                        branco.append(y)
                assert branco, (arquivo,x)
                linhas.append((min(branco)/k,(max(branco)+1)/k))
            return linhas

        return [(bordas(163,223,283,399),reflexo(250,305)),
                (bordas(470,501,241,315),reflexo(518,248))]

def comparar(nome,base,imagem):
    distancias=[]
    for lado,(ref,azul),(olho,brilho) in zip(('E','D'),base,imagem):
        erros=[sum(abs(u[i]-v[i]) for u,v in zip(ref,olho))/len(ref) for i in (0,1)]
        print(nome,lado,'• desvio vertical médio, superior e inferior (px)',
              [round(d,2) for d in erros], '• área azul (px²)',round(brilho,1),
              '• referência (px²)',round(azul,1))
        distancias.extend([*erros,abs(azul-brilho)])
    return distancias

referencia=contornos('referencia.png')
anterior=comparar('V4.1',referencia,contornos('v4.1/Pasqualin.png'))
nova=comparar('V4.2',referencia,contornos('v4.2/Pasqualin.png'))
assert all(n<a for n,a in zip(nova,anterior))
assert all(n<a for n,a in zip(medir('v4.2'),agora))

# Medir os centros e as duas margens de cada pálpebra na mesma escala.
# A área do reflexo azul depende também da luz e da cor do material.
medir('v5')
v6=medir('v6')
assert max(v6)<3, v6
comparar('V5',referencia,contornos('v5/Pasqualin.png'))
bordas_v6=comparar('V6',referencia,contornos('v6/Pasqualin.png'))
v7=medir('v7')
assert max(v7)<3, v7
bordas_v7=comparar('V7',referencia,contornos('v7/Pasqualin.png'))
for i in (1,4):
    assert bordas_v7[i]<bordas_v6[i], (i,bordas_v7[i])
v8=medir('v8')
assert max(v8)<3, v8
bordas_v8=comparar('V8',referencia,contornos('v8/Pasqualin.png'))
assert max(bordas_v8[1],bordas_v8[4])<1, bordas_v8
v9=medir('v9')
assert max(v9)<3, v9
bordas_v9=comparar('V9',referencia,contornos('v9/Pasqualin.png'))
assert max(bordas_v9[1],bordas_v9[4])<1, bordas_v9
v91=medir('v9.1')
assert max(v91)<3, v91
bordas_v91=comparar('V9.1',referencia,contornos('v9.1/Pasqualin.png'))
assert max(bordas_v91[1],bordas_v91[4])<1, bordas_v91
