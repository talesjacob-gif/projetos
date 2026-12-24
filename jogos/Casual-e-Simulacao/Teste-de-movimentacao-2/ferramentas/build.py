# Gera as imagens do jogo a partir do pacote de arte aprovado (pose principal e poses de reacao).
import cv2,numpy as np,json,os,sys
from seg3 import A
from recorte_gc import gc
from olhos import OLHOS, abertura
from lingua import lingua
OUT=sys.argv[1]
os.makedirs(OUT,exist_ok=True)
PE=(620,1445)   # ponto dos pes na imagem: origem do personagem
def alfa_macio(m):
    m=cv2.erode(m,np.ones((3,3),np.uint8))
    a=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),0.9)
    return np.clip(a*1.15,0,1)
def defranja(bgr,m):
    # espalha a cor de dentro para fora, para a borda nao escurecer com o filtro
    dentro=cv2.erode(m,np.ones((5,5),np.uint8))>0
    out=bgr.astype(np.float32).copy()
    acc=out*dentro[...,None]; w=dentro.astype(np.float32)
    for s in [2,4,8,16]:
        num=cv2.GaussianBlur(acc,(0,0),s); den=cv2.GaussianBlur(w,(0,0),s)
        fora=(~dentro)&(den>0.01)
        out[fora]=num[fora]/den[fora][:,None]
        dentro2=den>0.01; acc=out*dentro2[...,None]; w=dentro2.astype(np.float32)
    return np.clip(out,0,255).astype(np.uint8)
def salvar_recorte(bgr,m,nome,pad=10):
    x,y,w,h=cv2.boundingRect(m)
    x0,y0=x-pad,y-pad; x1,y1=x+w+pad,y+h+pad
    a=alfa_macio(m)
    cor=defranja(bgr,m)
    rgba=np.dstack([cor,(a*255).astype(np.uint8)])[y0:y1,x0:x1]
    cv2.imwrite(os.path.join(OUT,nome+'.png'),rgba)
    return dict(x=x0,y=y0,w=x1-x0,h=y1-y0)
meta={'pe':PE,'poses':{}}
# ---------- fundo e sombra
import shutil
shutil.copy('/tmp/trab/fundo.png',os.path.join(OUT,'fundo.png'))
shutil.copy('/tmp/trab/sombra_rgb.png',os.path.join(OUT,'sombra.png'))
sx,sy,sw,sh=[int(v) for v in open('/tmp/trab/sombra_pos.txt').read().split()]
meta['sombra']=dict(x=sx,y=sy,w=sw,h=sh)
# ---------- pose principal: tira a iris dos olhos e guarda separado
im,m=gc('pose-principal.png')
H,W=m.shape
bgr=im.copy()
masc=np.zeros((H,W,4),np.float32)
olhos_meta={}
for k,o in OLHOS.items():
    ab,disco=abertura(o)
    ab=(ab>0)&(cv2.erode(m,np.ones((5,5),np.uint8))>0)
    cx,cy=o['c']; rx,ry=o['r']
    # iris completa: polar, preenchendo os angulos escondidos pela palpebra
    R=int(max(rx,ry))+3
    x0,y0=cx-R,cy-R
    sub=im[y0:y0+2*R,x0:x0+2*R].astype(np.float32)
    Yg,Xg=np.mgrid[0:H,0:W]
    if k=='esq': livre=(Yg>=981)&(Yg<=1060)
    else:
        lid=962+(Xg-662)*(914-962)/(754-662)
        livre=(Yg>=lid+3)&(Yg<=978)
    vis=(ab&disco&livre)[y0:y0+2*R,x0:x0+2*R]
    # normaliza elipse em circulo
    esc=(rx/ry) if rx!=ry else 1.0
    Rc=R
    def para_circ(img,interp):
        return cv2.resize(img,(int(round(2*R*ry/rx)) if rx!=ry else 2*R,2*R),interpolation=interp) if rx!=ry else img
    subc=para_circ(sub,cv2.INTER_LINEAR); visc=para_circ(vis.astype(np.uint8),cv2.INTER_NEAREST)
    hh,ww=subc.shape[:2]; c=(ww/2,hh/2); rad=max(ry,ry)
    NA=360; NR=int(rad)+1
    pol=cv2.warpPolar(subc,(NR,NA),c,rad+1,cv2.WARP_POLAR_LINEAR)
    pv=cv2.warpPolar(visc*255,(NR,NA),c,rad+1,cv2.WARP_POLAR_LINEAR+cv2.INTER_NEAREST)>128
    for r in range(NR):
        col=pv[:,r]
        if col.all() or not col.any(): continue
        idx=np.where(col)[0]
        for a_ in np.where(~col)[0]:
            d=np.abs(((idx-a_)+NA/2)%NA-NA/2); pol[a_,r]=pol[idx[np.argmin(d)],r]
    # raios sem nada visivel: copiar do raio vizinho
    for r in range(NR):
        if not pv[:,r].any():
            rr=[q for q in range(NR) if pv[:,q].any()]
            q=min(rr,key=lambda q:abs(q-r)); pol[:,r]=pol[:,q]
    circ=cv2.warpPolar(pol,(ww,hh),c,rad+1,cv2.WARP_POLAR_LINEAR+cv2.WARP_INVERSE_MAP)
    iris=cv2.resize(circ,(2*R,2*R)) if rx!=ry else circ
    am=np.zeros((2*R,2*R),np.uint8); cv2.ellipse(am,(R,R),(rx,ry),0,0,360,255,-1)
    aa=cv2.GaussianBlur(am.astype(np.float32)/255,(0,0),0.8)
    cv2.imwrite(os.path.join(OUT,'iris_'+k+'.png'),np.dstack([np.clip(np.nan_to_num(iris),0,255).astype(np.uint8),(aa*255).astype(np.uint8)]))
    # branco do olho no lugar da iris
    esclera=ab&~cv2.dilate(disco.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)
    alvo=ab&~esclera
    out=bgr.astype(np.float32)
    hs=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    bom=esclera&(hs[...,2]>150)&(hs[...,1]<120)
    ys_,xs_=np.where(bom)
    perto=(xs_>np.percentile(xs_,50)) if k=='esq' else (xs_>=0)
    cor=np.median(out[ys_[perto],xs_[perto]],axis=0)
    ya,xa=np.where(alvo)
    out[ya,xa]=cor
    dist=cv2.distanceTransform(ab.astype(np.uint8),cv2.DIST_L2,5)
    f=np.clip(dist/12.,0,1); f=0.72+0.28*f*f*(3-2*f)
    out[ya,xa]*=f[ya,xa][:,None]
    rng=np.random.default_rng(3)
    out[ya,xa]+=rng.normal(0,1.5,(len(ya),1))
    bgr=np.clip(out,0,255).astype(np.uint8)
    # mascara: canal do olho, fracao vertical e altura da coluna
    ch=0 if k=='esq' else 1
    masc[...,ch]=np.maximum(masc[...,ch],cv2.GaussianBlur(ab.astype(np.float32),(0,0),0.7))
    ys,xs=np.where(ab)
    for x in np.unique(xs):
        col=ys[xs==x]; t,b=col.min(),col.max()+1
        masc[t:b,x,2]=(np.arange(t,b)-t)/(b-t)
        masc[t:b,x,3]=(b-t)/128.
    olhos_meta[k]=dict(c=[cx,cy],r=[rx,ry],R=R)
cv2.imwrite('/tmp/trab/sem_iris.png',bgr)
p=salvar_recorte(bgr,m,'personagem',pad=12)
meta['personagem']=p
mm=(np.clip(masc,0,1)*255).astype(np.uint8)[p['y']:p['y']+p['h'],p['x']:p['x']+p['w']]
cv2.imwrite(os.path.join(OUT,'olhos_mascara.png'),cv2.cvtColor(mm,cv2.COLOR_RGBA2BGRA))
meta['olhos']=olhos_meta
np.save('/tmp/trab/mask_principal.npy',m)
# ---------- poses de reacao
for arq,nome in [('pose-raiva.png','raiva'),('poses-de-reacao/caindo-assustado.png','caindo'),('poses-de-reacao/amassado-no-chao.png','amassado'),('poses-de-reacao/rolando-de-lado.png','rolando'),('poses-de-reacao/rindo-olhos-fechados.png','rindo')]:
    imp,mp=gc(arq)
    meta['poses'][nome]=salvar_recorte(imp,mp,'pose_'+nome)
# ---------- lingua
s=lingua(); cv2.imwrite(os.path.join(OUT,'lingua.png'),s)
# ---------- icones: cabeca sobre o fundo
fundo=cv2.imread('/tmp/trab/fundo.png').astype(np.float32)
a=alfa_macio(m)[...,None]
comp=fundo*(1-a)+im.astype(np.float32)*a
x0,y0,L=330,745,580
ic=comp[y0:y0+L,x0:x0+L].astype(np.uint8)
for n,t in [('icone',512),('icone-180',180),('icone-144',144)]:
    cv2.imwrite(os.path.join(OUT,'..',n+'.png'),cv2.resize(ic,(t,t),interpolation=cv2.INTER_AREA))
json.dump(meta,open(os.path.join(OUT,'arte.json'),'w'),indent=1)
print(json.dumps(meta,indent=1))
