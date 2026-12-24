import cv2,numpy as np,glob,sys
D='/home/runner/.local/share/godot/app_userdata/Teste de movimentacao 2/'
pre=sys.argv[1]; out=sys.argv[2]; crop=sys.argv[3] if len(sys.argv)>3 else None
fs=sorted(glob.glob(D+'cap_'+pre+'*.png'))
ims=[]
for f in fs:
    i=cv2.imread(f)
    if crop:
        x0,y0,x1,y1=map(int,crop.split(',')); i=i[y0:y1,x0:x1]
    cv2.putText(i,f.split('cap_')[1][:-4],(5,20),0,0.6,(0,0,0),2)
    ims.append(i)
n=len(ims); c=min(n,5); r=(n+c-1)//c
h,w=ims[0].shape[:2]
F=np.full((r*h,c*w,3),255,np.uint8)
for k,i in enumerate(ims): F[(k//c)*h:(k//c+1)*h,(k%c)*w:(k%c+1)*w]=i
cv2.imwrite(out,F)
