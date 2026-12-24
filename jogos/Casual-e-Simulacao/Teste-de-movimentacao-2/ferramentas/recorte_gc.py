import cv2,numpy as np,sys
LIMS=150;LIMC=14
from recorte import recorte
from seg3 import mascara
def gc(nome):
    im,m,sc=recorte(nome)
    _,ms=mascara(nome,lim=150)
    x,y,w,h=cv2.boundingRect(m)
    x0,y0=max(0,x-60),max(0,y-60); x1,y1=min(im.shape[1],x+w+60),min(im.shape[0],y+h+60)
    sub=im[y0:y1,x0:x1]; mm=m[y0:y1,x0:x1]; mss=ms[y0:y1,x0:x1]
    g=np.full(mm.shape,cv2.GC_BGD,np.uint8)
    g[cv2.dilate(mm,np.ones((31,31),np.uint8))>0]=cv2.GC_PR_BGD
    g[mm>0]=cv2.GC_PR_FGD
    g[cv2.erode(mss,np.ones((9,9),np.uint8))>0]=cv2.GC_FGD
    # olhos/buracos preenchidos que nao sao saturados: provavel frente
    bgd=np.zeros((1,65),np.float64); fgd=np.zeros((1,65),np.float64)
    cv2.grabCut(sub,g,None,bgd,fgd,6,cv2.GC_INIT_WITH_MASK)
    r=((g==cv2.GC_FGD)|(g==cv2.GC_PR_FGD)).astype(np.uint8)*255
    n,lab,st,_=cv2.connectedComponentsWithStats(r)
    i=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); r=(lab==i).astype(np.uint8)*255
    # tapar buracos pequenos e os que eram frente antes (olhos)
    inv=255-r; n,lab,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
    bg=lab[0,0]
    for k in range(1,n):
        if k==bg: continue
        reg=lab==k
        if st[k,cv2.CC_STAT_AREA]<80 or (mm[reg]>0).mean()>0.6: r[reg]=255
    full=np.zeros_like(m); full[y0:y1,x0:x1]=r
    H,W=m.shape
    Yg,Xg=np.mgrid[0:H,0:W]
    cost=np.polyval([1.79147280e-04,-1.87765376e-01,1.35964479e+03],Xg)
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    from recorte import Fl
    Il=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)
    dc=np.sqrt(((Il[...,1:]-Fl[...,1:])**2).sum(-1))
    dl=Il[...,0]-Fl[...,0]
    ruim=(Yg>cost+5)&(((hsv[...,1]<LIMS)&(dc<LIMC))|((dl<-6)&(dc<22)&(hsv[...,0]<33))|(('raiva' in nome)&((hsv[...,1]<150)|((hsv[...,0]>=11)&(hsv[...,0]<=30)))))
    ruim=(ruim&(full>0)).astype(np.uint8)
    fora=cv2.dilate((full==0).astype(np.uint8),np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(ruim)
    for k in range(1,n):
        reg=lab==k
        if (fora[reg]>0).any(): full[reg]=0
    full=cv2.morphologyEx(full,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(full)
    i=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); full=(lab==i).astype(np.uint8)*255
    return im,full
if __name__=='__main__':
  for nome in sys.argv[1:]:
    im,m=gc(nome)
    cv2.imwrite('gm_'+nome.split('/')[-1],m)
    x,y,w,h=cv2.boundingRect(m); print(nome,x,y,w,h)
    v=im.copy(); v[m==0]=(40,40,40)
    cv2.imwrite('g_'+nome.split('/')[-1]+'.jpg',v[y-20:y+h+20,x-20:x+w+20])
