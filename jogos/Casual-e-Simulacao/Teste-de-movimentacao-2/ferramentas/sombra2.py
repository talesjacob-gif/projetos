# Sombra do personagem tirada da pose principal: a parte longa (para a esquerda) e a real;
# embaixo do corpo, onde as patas escondem o chao, entra uma sombra macia de contato no mesmo tom.
import cv2,numpy as np
from seg3 import A
o=cv2.imread(A+'pose-principal.png').astype(np.float32)
f=cv2.imread('fundo.png').astype(np.float32)
m=np.load('mask_principal.npy')
H,W=m.shape
x0,y0,x1,y1=20,1340,880,1530
somb=np.zeros((H,W),np.uint8); cv2.ellipse(somb,(430,1450),(400,85),0,0,360,255,-1)
r=np.clip(o/np.maximum(f,1),0,1)
r[somb==0]=1
pe=cv2.dilate(m,np.ones((23,23),np.uint8))>0
sub=r[y0:y1,x0:x1].copy(); hole=pe[y0:y1,x0:x1]
val=(~hole).astype(np.float32)
num=cv2.GaussianBlur(sub*val[...,None],(0,0),14); den=cv2.GaussianBlur(val,(0,0),14)
suave=num/np.maximum(den,1e-3)[...,None]
sub=np.where(hole[...,None],suave,sub)
sub=cv2.GaussianBlur(sub,(0,0),2.0)
xs=np.arange(sub.shape[1])+x0
lado=np.clip((xs-360)/80.0,0,1)[None,:,None]
sub=sub*(1-lado)+lado
tom=np.array([0.64,0.77,0.73],np.float32)
cont=np.zeros(sub.shape[:2],np.float32); cv2.ellipse(cont,(610-x0,1430-y0),(280,44),0,0,360,1,-1)
cont=cv2.GaussianBlur(cont,(0,0),16)*0.6
sub=np.minimum(sub,1-cont[...,None]*(1-tom))
e=np.ones(sub.shape[:2],np.float32); e[:4,:]=0;e[-4:,:]=0;e[:,:4]=0;e[:,-4:]=0
e=cv2.GaussianBlur(e,(0,0),3)[...,None]
sub=sub*e+(1-e)
cv2.imwrite('sombra_rgb.png',(np.clip(sub,0,1)*255).astype(np.uint8))
open('sombra_pos.txt','w').write(f'{x0} {y0} {x1-x0} {y1-y0}')
