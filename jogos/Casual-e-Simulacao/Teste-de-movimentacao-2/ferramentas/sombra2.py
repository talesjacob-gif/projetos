import cv2,numpy as np
from seg3 import A
o=cv2.imread(A+'pose-principal.png').astype(np.float32)
f=cv2.imread('fundo.png').astype(np.float32)
m=np.load('mask_principal.npy')
H,W=m.shape
somb=np.zeros((H,W),np.uint8); cv2.ellipse(somb,(430,1450),(400,85),0,0,360,255,-1)
r=np.clip(o/np.maximum(f,1),0,1)
fora=(somb==0)
r[fora]=1
pe=cv2.dilate(m,np.ones((23,23),np.uint8))>0
# preencher embaixo das patas com o tom medio da sombra perto
x0,y0,x1,y1=20,1340,880,1530
sub=r[y0:y1,x0:x1].copy(); hole=pe[y0:y1,x0:x1]
val=(~hole).astype(np.float32)
num=cv2.GaussianBlur(sub*val[...,None],(0,0),14); den=cv2.GaussianBlur(val,(0,0),14)
suave=num/np.maximum(den,1e-3)[...,None]
# um pouco mais claro que a media da borda: a borda e o contato mais escuro
suave=1-(1-suave)*0.8
sub=np.where(hole[...,None],suave,sub)
sub=cv2.GaussianBlur(sub,(0,0),2.0)
# sombra de contato sob o corpo
cont=np.zeros(sub.shape[:2],np.float32); cv2.ellipse(cont,(600-x0,1425-y0),(240,40),0,0,360,1,-1)
cont=cv2.GaussianBlur(cont,(0,0),16)
tom=np.array([0.62,0.76,0.72],np.float32)  # cor da sombra (BGR), medida abaixo
sub=np.minimum(sub,1-cont[...,None]*(1-tom))
sub=cv2.GaussianBlur(sub,(0,0),1.2)
sub=np.where(somb[y0:y1,x0:x1,None]>0,sub,np.minimum(sub,1))
# borda: esmaecer para 1 nos limites
e=np.ones(sub.shape[:2],np.float32); e[:4,:]=0;e[-4:,:]=0;e[:,:4]=0;e[:,-4:]=0
e=cv2.GaussianBlur(e,(0,0),3)[...,None]
sub=sub*e+(1-e)
cv2.imwrite('sombra_rgb.png',(np.clip(sub,0,1)*255).astype(np.uint8))
open('sombra_pos.txt','w').write(f'{x0} {y0} {x1-x0} {y1-y0}')
print('tom medido', r[(somb>0)&~pe&(r<0.9).all(-1)].mean(0))
