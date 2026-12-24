import cv2,numpy as np,json,sys,os
OUT=sys.argv[1]
meta=json.load(open(os.path.join(OUT,'arte.json')))
p=meta['personagem']
img=cv2.imread(os.path.join(OUT,'personagem.png'),-1)
al=img[...,3]
PASSO=16
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def pesos(x,y):
    yA=np.interp(x,[400,505,520,625,640,755,770,900],[1270,1270,1345,1345,1240,1240,1280,1280])
    yB=np.interp(x,[400,505,520,625,640,755,770,900],[1390,1390,1385,1385,1400,1400,1395,1395])
    g=ss(yA,yB,y)
    boca=np.interp(x,[330,440,590,760,820],[1150,1140,1105,1070,1060])
    h=ss(boca+55,boca-25,y)
    lim=805+(y-1120)*0.11
    t=ss(lim-6,lim+22,x)*ss(990,1010,y)
    t=t*(1-h)
    t2=ss(1215,1165,y)
    corpo=np.clip(1-h-t,0,1)
    q=ss(560,760,x)
    r=1-g
    w=[g, r*corpo*(1-q), r*corpo*q, r*h, r*t*(1-t2), r*t*t2]
    return np.array(w)
H,W=al.shape
nx=W//PASSO+2; ny=H//PASSO+2
idx=-np.ones((ny,nx),int)
verts=[];uvs=[];tris=[]
cheio=cv2.dilate((al>8).astype(np.uint8),np.ones((3,3),np.uint8))
def cel_tem(i,j):
    x0,y0=i*PASSO,j*PASSO
    return cheio[y0:y0+PASSO,x0:x0+PASSO].any()
def vid(i,j):
    if idx[j,i]<0:
        idx[j,i]=len(verts)
        lx,ly=min(i*PASSO,W),min(j*PASSO,H)
        verts.append((p['x']+lx,p['y']+ly)); uvs.append((lx/W,ly/H))
    return idx[j,i]
for j in range(ny-1):
    for i in range(nx-1):
        if i*PASSO>=W or j*PASSO>=H: continue
        if cel_tem(i,j):
            a=vid(i,j);b=vid(i+1,j);c=vid(i+1,j+1);d=vid(i,j+1)
            tris+= [int(a),int(b),int(c),int(a),int(c),int(d)]
V=np.array(verts,float)
w=pesos(V[:,0],V[:,1])  # 6 x n
ossos=[];pw=[]
for k in range(len(V)):
    o=np.argsort(-w[:,k])[:3]; ww=w[o,k]; ww=ww/ww.sum()
    ossos+= [int(v) for v in o]; pw+= [round(float(v),4) for v in ww]
meta['malha']=dict(vertices=[round(v,1) for v in V.flatten()],uv=[round(v,5) for v in np.array(uvs).flatten()],triangulos=tris,ossos=ossos,pesos=pw)
json.dump(meta,open(os.path.join(OUT,'arte.json'),'w'))
print(len(V),'vertices',len(tris)//3,'triangulos')
# visual dos pesos
cor=np.array([[90,90,90],[255,80,80],[80,80,255],[80,255,80],[255,255,0],[255,0,255]],float)
vis=np.zeros((H,W,3),np.uint8)
Yg,Xg=np.mgrid[0:H,0:W]
ww=pesos((Xg+p['x']).astype(float),(Yg+p['y']).astype(float))
v=np.tensordot(ww.transpose(1,2,0),cor,axes=([2],[0]))
a=al[...,None]/255.
base=img[...,:3].astype(float)
vis=(base*0.4+v*0.6)*a
cv2.imwrite('/tmp/trab/pesos.jpg',vis.astype(np.uint8))
