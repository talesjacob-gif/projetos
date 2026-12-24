import cv2,numpy as np
from seg3 import A
def lingua():
    a=cv2.imread(A+'pecas/lingua.png',-1)
    bgr=a[...,:3]; al=a[...,3]
    hsv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV)
    rosa=((hsv[...,0]<12)|(hsv[...,0]>150))&(al>128)
    rosa=cv2.morphologyEx(rosa.astype(np.uint8)*255,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    H,W=al.shape
    xs=list(range(96,450)); cs=[]
    for x in xs:
        ys=np.where(rosa[:,x])[0]
        cs.append(ys.mean() if len(ys) else np.nan)
    cs=np.array(cs); ok=~np.isnan(cs)
    cs=np.interp(np.arange(len(cs)),np.where(ok)[0],cs[ok])
    cs=np.convolve(np.pad(cs,15,mode='edge'),np.ones(31)/31,mode='valid')
    Hs=72
    mx=np.zeros((Hs,len(xs)),np.float32); my=np.zeros_like(mx)
    for i,x in enumerate(xs):
        mx[:,i]=x; my[:,i]=cs[i]-Hs/2+np.arange(Hs)
    rgba=np.dstack([bgr,(rosa*255).astype(np.uint8)])
    s=cv2.remap(rgba,mx,my,cv2.INTER_LINEAR,borderValue=(0,0,0,0))
    # comeco fica dentro da boca: esmaecer os primeiros 10px
    s[...,3]=(s[...,3].astype(np.float32)*np.clip(np.arange(len(xs))/10.,0,1)[None,:]).astype(np.uint8)
    return s
if __name__=='__main__':
    s=lingua(); print(s.shape)
    v=s.copy(); v[s[...,3]<128]=(40,40,40,255); cv2.imwrite('lingua_s.png',v)
