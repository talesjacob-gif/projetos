# Faz o toque provisório da chamada: duas batidas de carimbo e um sino curto. python3 sons/fazer.py
import numpy as np,subprocess,os
R=44100;t=np.arange(int(R*1.7))/R;s=np.zeros_like(t);g=np.random.default_rng(7)
def em(a,f):
    i=int(a*R);n=len(t)-i;s[i:]+=f(t[:n])
bate=lambda x:np.sin(2*np.pi*(95*x+55*(1-np.exp(-x*30))/30))*np.exp(-x*22)*.9+g.normal(0,1,len(x))*np.exp(-x*130)*.28
sino=lambda h:lambda x:sum(a*np.sin(2*np.pi*h*m*x)*np.exp(-x*d) for m,a,d in[(1,.34,4),(2.01,.16,6),(3.9,.07,11)])*np.minimum(1,x*400)
em(0,bate);em(.2,bate);em(.42,sino(880));em(.62,sino(1318.5))
s*=np.minimum(1,(t[-1]-t)*8);s=s/abs(s).max()*.85;d=os.path.dirname(os.path.abspath(__file__))
subprocess.run(["ffmpeg","-y","-loglevel","error","-f","s16le","-ar",str(R),"-ac","1","-i","-","-b:a","96k",d+"/chamada.mp3"],input=(s*32767).astype("<i2").tobytes(),check=True)
