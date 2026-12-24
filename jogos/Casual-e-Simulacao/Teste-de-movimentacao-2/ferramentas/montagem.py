import cv2,numpy as np,json,os,sys
G=sys.argv[1]; A='/home/runner/work/projetos/projetos/jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/arte/'
meta=json.load(open(G+'/arte.json'))
def ler(n): return cv2.imread(os.path.join(G,n),-1).astype(np.float32)
fundo=ler('fundo.png')
def por(dst,rgba,x,y,mult=False):
    h,w=rgba.shape[:2]; a=rgba[...,3:4]/255.
    r=dst[y:y+h,x:x+w]
    if mult: r[:]=r*(rgba[...,:3]/255.)
    else: r[:]=r*(1-a)+rgba[...,:3]*a
s=meta['sombra']; som=ler('sombra.png'); som=np.dstack([som,np.full(som.shape[:2],255,np.float32)]); por(fundo,som,s['x'],s['y'],mult=True)
p=meta['personagem']; per=ler('personagem.png')
# iris no lugar
mo=ler('olhos_mascara.png')
for k,ch in [('esq',2),('dir',1)]:
    o=meta['olhos'][k]; ir=ler('iris_'+k+'.png'); R=o['R']
    cx,cy=o['c']; x0,y0=cx-R-p['x'],cy-R-p['y']
    m=mo[y0:y0+2*R,x0:x0+2*R,ch:ch+1]/255.
    a=ir[...,3:4]/255.*m
    reg=per[y0:y0+2*R,x0:x0+2*R]
    reg[...,:3]=reg[...,:3]*(1-a)+ir[...,:3]*a
por(fundo,per,p['x'],p['y'])
orig=cv2.imread(A+'pose-principal.png').astype(np.float32)
cv2.imwrite('/tmp/trab/montagem_full.png',fundo.astype(np.uint8))
d=np.abs(fundo-orig).mean(-1)
print('diferenca media no personagem', d[740:1480,296:947].mean(), 'p95', np.percentile(d[740:1480,296:947],95))
c=lambda i: i[700:1540,220:1000]
lado=np.hstack([c(orig),np.full((840,12,3),255,np.float32),c(fundo)]).astype(np.uint8)
cv2.putText(lado,'pose aprovada',(20,40),0,1.1,(40,40,40),2)
cv2.putText(lado,'recorte montado',(812,40),0,1.1,(40,40,40),2)
cv2.imwrite(sys.argv[2],lado)
dif=np.clip(d*4,0,255).astype(np.uint8); cv2.imwrite('/tmp/trab/dif.png',c(dif[...,None].repeat(3,2)))
