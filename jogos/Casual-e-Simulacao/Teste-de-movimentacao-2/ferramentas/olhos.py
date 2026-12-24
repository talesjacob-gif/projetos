import cv2,numpy as np
from seg3 import A
im=cv2.imread(A+'pose-principal.png')
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
H,W=im.shape[:2]
OLHOS={
 'esq':dict(c=(474,1017),r=(45,45),ang=0,box=(350,965,530,1085)),
 'dir':dict(c=(735,949),r=(24,31),ang=-8,box=(655,905,765,990)),
}
def abertura(o):
    x0,y0,x1,y1=o['box']
    branco=(((hsv[...,0]<27)|(hsv[...,1]<100))&(hsv[...,2]>60)).astype(np.uint8)*255
    disco=np.zeros((H,W),np.uint8)
    cv2.ellipse(disco,o['c'],(o['r'][0]-1,o['r'][1]-1),o['ang'],0,360,255,-1)
    # iris visivel: dentro do disco e nao for pele verde clara
    pele=((hsv[...,0]>=27)&(hsv[...,0]<=45)&(hsv[...,1]>150)&(hsv[...,2]>150))
    iris=(disco>0)&~pele
    m=np.zeros((H,W),np.uint8)
    reg=np.zeros((H,W),bool); reg[y0:y1,x0:x1]=True
    m[((branco>0)|iris)&reg]=255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    i=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); m=(lab==i).astype(np.uint8)*255
    ff=m.copy(); mk=np.zeros((H+2,W+2),np.uint8); cv2.floodFill(ff,mk,(0,0),255); m|=255-ff
    return m, (disco>0)
if __name__=='__main__':
  for k,o in OLHOS.items():
    m,d=abertura(o)
    x0,y0,x1,y1=o['box']
    v=im.copy(); v[m==0]=(v[m==0]*0.35).astype(np.uint8)
    cnt,_=cv2.findContours(d.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(v,cnt,-1,(255,0,255),1)
    cv2.imwrite('ab_'+k+'.png',cv2.resize(v[y0:y1,x0:x1],None,fx=4,fy=4,interpolation=cv2.INTER_NEAREST))
