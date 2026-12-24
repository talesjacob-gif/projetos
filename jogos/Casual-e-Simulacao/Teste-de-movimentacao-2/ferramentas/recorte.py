import cv2,numpy as np,sys
from seg3 import mascara, A
F=cv2.imread('/tmp/trab/fundo.png')
Fl=cv2.cvtColor(F,cv2.COLOR_BGR2LAB).astype(np.float32)
def recorte(nome, lim=14, vis=True):
    im,ms=mascara(nome)
    Il=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)
    dc=np.sqrt(((Il[...,1:]-Fl[...,1:])**2).sum(-1))
    dl=Il[...,0]-Fl[...,0]
    sc=dc+np.maximum(dl,0)*0.8+np.maximum(-dl,0)*0.25
    sc=cv2.GaussianBlur(sc,(0,0),1.0)
    m=((sc>lim)).astype(np.uint8)*255
    # so perto do recorte por saturacao
    perto=cv2.dilate(ms,np.ones((25,25),np.uint8))
    m=m&perto
    m=m|cv2.erode(ms,np.ones((5,5),np.uint8))
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    h,w=m.shape
    Yg,Xg=np.mgrid[0:h,0:w]
    cost=np.polyval([1.79147280e-04,-1.87765376e-01,1.35964479e+03],Xg)
    chao=Yg>cost+8
    ruim=chao&(hsv[...,1]<150)&(hsv[...,0]<30)
    m[ruim]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    i=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); m=(lab==i).astype(np.uint8)*255
    # buracos: mesma regra
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    inv=255-m
    n,lab,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
    bg=lab[0,0]
    for k in range(1,n):
        if k==bg: continue
        r=lab==k
        mscore=sc[r].mean()
        if mscore>lim*1.2 or st[k,cv2.CC_STAT_AREA]<60: m[r]=255
    return im,m,sc
if __name__=='__main__':
  out=[]
  for nome in sys.argv[1:]:
    im,m,sc=recorte(nome)
    x,y,w,h=cv2.boundingRect(m); print(nome,x,y,w,h)
    v=im.copy(); v[m==0]=(40,40,40)
    out.append(cv2.resize(v[y-20:y+h+20,x-20:x+w+20],None,fx=0.6,fy=0.6))
    cv2.imwrite('r_'+nome.split('/')[-1]+'.jpg',v[y-20:y+h+20,x-20:x+w+20])
