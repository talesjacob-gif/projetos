import cv2,numpy as np
from seg3 import mascara, A
im,m=mascara('pose-principal.png')
h,w=m.shape
L=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)
buraco=cv2.dilate(m,np.ones((71,71),np.uint8))>0
somb=np.zeros_like(m); cv2.ellipse(somb,(430,1450),(400,85),0,0,360,255,-1)
somb2=np.zeros_like(m); cv2.rectangle(somb2,(330,1290),(900,1500),255,-1)
buraco|= (somb>0)|(somb2>0)
p=[1.79147280e-04,-1.87765376e-01,1.35964479e+03]
X=np.arange(w); costura=np.polyval(p,X)
Yg,Xg=np.mgrid[0:h,0:w]
chao=Yg>costura[None,:]
anel=cv2.dilate(buraco.astype(np.uint8),np.ones((401,401),np.uint8))>0
out=im.astype(np.float32).copy()
def base(x,y,deg):
    x=(x-576)/576.; y=(y-1300)/700.
    cols=[]
    for i in range(deg+1):
        for j in range(deg+1-i): cols.append(x**i*y**j)
    return np.stack(cols,axis=-1)
modelo=np.zeros_like(out)
for regiao,deg in [(chao,3),(~chao,3)]:
    # longe da costura para nao misturar
    longe=np.abs(Yg-costura[None,:])>12
    sel=anel&(~buraco)&regiao&longe
    ys,xs=np.where(sel); k=np.random.default_rng(0).choice(len(ys),min(40000,len(ys)),replace=False)
    B=base(xs[k],ys[k],deg)
    yr,xr=np.where(regiao&anel)
    Br=base(xr,yr,deg)
    for c in range(3):
        coef,*_=np.linalg.lstsq(B,out[ys[k],xs[k],c],rcond=None)
        modelo[yr,xr,c]=Br@coef
# costura suave: borrar o modelo 2px na fronteira
dist=cv2.distanceTransform((~buraco).astype(np.uint8),cv2.DIST_L2,5)
t=np.clip(dist/70.,0,1)[...,None]  # 0 dentro do buraco, 1 longe
t=t*t*(3-2*t)
res=out*t+modelo*(1-t)
res[~anel]=out[~anel]
rng=np.random.default_rng(2)
ruido=cv2.GaussianBlur(rng.normal(0,2.0,(h,w)).astype(np.float32),(0,0),0.7)
res+=(ruido*(1-t[...,0]))[...,None]
res=np.clip(res,0,255).astype(np.uint8)
cv2.imwrite('fundo.png',res)
cv2.imwrite('fundo_v.jpg',cv2.resize(res,(576,1024)))
Lf=cv2.cvtColor(res,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)
r=np.clip(L/np.maximum(Lf,1),0,1.2)
a=np.clip((0.97-r)/0.4,0,1)
a[m>0]=0
a[~(somb>0)]=0
a=cv2.GaussianBlur(a,(0,0),3)
x,y,ww,hh=cv2.boundingRect((a>0.02).astype(np.uint8)); print('sombra',x,y,ww,hh)
s=np.zeros((hh,ww,4),np.uint8); s[...,3]=(a[y:y+hh,x:x+ww]*255).astype(np.uint8)
cv2.imwrite('sombra.png',s)
v=(255-a*255).astype(np.uint8); cv2.imwrite('sombra_v.jpg',cv2.resize(v[1150:1700],(576,275)))
# preencher a sombra embaixo das patas
aa=(a*255).astype(np.uint8)
mm=((m>0)&(somb>0)).astype(np.uint8)*255
mm=cv2.dilate(mm,np.ones((7,7),np.uint8))
aa=cv2.inpaint(aa,mm,15,cv2.INPAINT_TELEA)
af=aa.astype(np.float32)/255
# sombra de contato macia sob o corpo, tirada do tom medio da propria sombra
cont=np.zeros_like(af); cv2.ellipse(cont,(600,1420),(250,45),0,0,360,1.0,-1)
cont=cv2.GaussianBlur(cont,(0,0),18)*float(np.percentile(af[af>0.05],70))
af=np.maximum(af,cont)
af=cv2.GaussianBlur(af,(0,0),2)
x,y,ww,hh=cv2.boundingRect((af>0.02).astype(np.uint8)); print('sombra2',x,y,ww,hh)
s=np.zeros((hh,ww,4),np.uint8); s[...,3]=(af[y:y+hh,x:x+ww]*255).astype(np.uint8)
cv2.imwrite('sombra.png',s)
open('sombra_pos.txt','w').write(f'{x} {y} {ww} {hh}')
v=(255-af*255).astype(np.uint8); cv2.imwrite('sombra_v.jpg',cv2.resize(v[1150:1700],(576,275)))
