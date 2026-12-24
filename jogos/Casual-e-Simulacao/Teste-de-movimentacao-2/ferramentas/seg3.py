import cv2, numpy as np, sys
A='/home/runner/work/projetos/projetos/jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/arte/'
def mascara(nome, lim=110, verbose=False):
    im=cv2.imread(A+nome)
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    m=(hsv[...,1]>lim).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    i=1+np.argmax(st[1:,cv2.CC_STAT_AREA])
    m=(lab==i).astype(np.uint8)*255
    inv=255-m
    n,lab,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
    bg=lab[0,0]
    for k in range(1,n):
        if k==bg: continue
        r=lab==k
        ms=hsv[...,1][r].mean(); mv=hsv[...,2][r].mean()
        enche = ms>=85 or mv>=230 or mv<60 or st[k,cv2.CC_STAT_AREA]<40
        if verbose: print(k,st[k],round(ms),round(mv),enche)
        if enche: m[r]=255
    return im,m
if __name__=='__main__':
  for nome in sys.argv[1:]:
    im,m=mascara(nome,verbose=True)
    x,y,w,h=cv2.boundingRect(m); print(nome,x,y,w,h)
    vis=im.copy(); vis[m==0]=(vis[m==0]*0.3).astype(np.uint8)
    cv2.imwrite('/tmp/trab/m_'+nome.replace('/','_')+'.jpg',vis[max(0,y-40):y+h+40,max(0,x-40):x+w+40])
