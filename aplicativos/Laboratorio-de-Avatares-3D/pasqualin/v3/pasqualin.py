"""Pasqualin • V3 reconstruída • Receita autônoma, Blender 5.3.1.
python pasqualin.py [retrato|vistas|glb] com bpy ou blender -b -P pasqualin.py -- retrato
"""
import bpy, bmesh, sys, os, random
from math import *
from mathutils import Vector as V, Matrix
from pathlib import Path
from functools import lru_cache

PASTA=Path(__file__).resolve().parent
MODO=sys.argv[-1]
ESCALA=1/250
INCLINACAO=-9
GIRO=16
VERDE='89c11b'
LIMA='bdd52c'
SOMBRA='569824'
MEL='f4d87a'
random.seed(12)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
cena=bpy.context.scene
def grupo(nome,raiz=None):
    g=bpy.data.collections.new(nome)
    (raiz or cena.collection).children.link(g)
    return g
bicho=grupo('PASQUALIN   /   personagem')
rosto=grupo('01    Cabeça e crista',bicho)
olhos=grupo('02    Olhar e pálpebras',bicho)
tronco=grupo('03    Corpo e cauda',bicho)
patas=grupo('04    Patas e garras',bicho)
estudio=grupo('ESTÚDIO   /   luz e cenário')
def controle(nome,loc,pai,col,ang=(0,0,0),tam=35):
    o=bpy.data.objects.new(nome,None); col.objects.link(o);o.parent=pai
    o.location=V(loc)*ESCALA;o.rotation_euler=[radians(a) for a in ang]
    o.empty_display_size=tam*ESCALA;o.empty_display_type='CIRCLE'
    return o
raiz=controle('Pasqualin',(0,0,0),None,bicho,tam=260)
cab=controle('Cabeça  |  inclinar',(-93,-180,425),raiz,rosto,(0,INCLINACAO,GIRO),125)
cor=controle('Tronco',(0,0,0),raiz,tronco,(0,0,-31),155)

def lim(x):return min(1,max(0,x))
def suave(a,b,x):
    t=lim((x-a)/(b-a));return t*t*(3-2*t)
def g(x):return exp(-x*x)
@lru_cache(None)
def rgb(s):
    return V([((int(s[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)])
def tinta(c):return rgb(c) if isinstance(c,str) else c
def mistura(a,b,t):return tinta(a).lerp(tinta(b),lim(t))
def material(nome,base=None,rug=.46,grao=0,forca=.25,brilho=0):
    m=bpy.data.materials.new(nome);m.use_nodes=True
    nos=m.node_tree.nodes;ligar=m.node_tree.links.new
    def no(tipo,x,y):
        n=nos.new('ShaderNode'+tipo);n.location=x,y;return n
    p=nos.get('Principled BSDF');p.location=(580,300);nos.get('Material Output').location=(910,300)
    p.inputs['Roughness'].default_value=rug
    p.inputs['Specular IOR Level'].default_value=.24 if grao else .32
    if brilho:p.inputs['Coat Weight'].default_value=brilho;p.inputs['Coat Roughness'].default_value=.12
    m.diffuse_color=(*rgb(base or VERDE),1)
    if base:p.inputs['Base Color'].default_value=m.diffuse_color
    else:
        v=no('VertexColor',-410,490);v.layer_name='Pigmento'
        ligar(v.outputs[0],p.inputs['Base Color'])
    if grao:
        pos=no('TexCoord',-1380,50)
        ruido=no('TexNoise',-1150,0);ruido.inputs['Scale'].default_value=grao*.72
        ruido.inputs['Detail'].default_value=2.5
        ligar(pos.outputs['Object'],ruido.inputs[0])
        a=no('VectorMath',-930,-50);a.operation='SCALE';a.inputs['Scale'].default_value=.95/grao;ligar(ruido.outputs[1],a.inputs[0])
        b=no('VectorMath',-720,0);b.operation='ADD';ligar(pos.outputs['Object'],b.inputs[0]);ligar(a.outputs[0],b.inputs[1])
        cel=no('TexVoronoi',-500,0);cel.feature='DISTANCE_TO_EDGE';cel.inputs['Scale'].default_value=grao
        ligar(b.outputs[0],cel.inputs[0])
        r=no('ValToRGB',-255,0);r.color_ramp.interpolation='B_SPLINE'
        r.color_ramp.elements[1].position=.32
        r.color_ramp.elements.new(.058).color=(.54,.54,.54,1)
        ligar(cel.outputs[0],r.inputs[0])
        bump=no('Bump',245,-65);bump.inputs['Strength'].default_value=forca;bump.inputs['Distance'].default_value=.225/grao
        ligar(r.outputs[0],bump.inputs['Height']);ligar(bump.outputs[0],p.inputs['Normal'])
        if not base:
            mix=no('MixRGB',160,480);mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.155
            ligar(v.outputs[0],mix.inputs[1]);ligar(r.outputs[0],mix.inputs[2]);ligar(mix.outputs[0],p.inputs['Base Color'])
    return m
pele=material('Escamas  •  limão',grao=37,forca=.52)
fina=material('Escamas  •  pequenas',grao=52,forca=.32)
labio=material('Sorriso  •  vinco','8e5b31',.6)
olho=material('Olhos  •  âmbar e marfim',rug=.19,brilho=.38)
unha=material('Queratina  •  mel',rug=.34)
ponto=material('Reflexo  •  céu','479ec6',.18)
p=ponto.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(*rgb('389acb'),1);p.inputs['Emission Strength'].default_value=.4
def malha(nome,pts,faces,mat,pai,col,sub=0,cores=None):
    m=bpy.data.meshes.new(nome);m.from_pydata([V(p)*ESCALA for p in pts],[],faces);m.update()
    bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free()
    m.polygons.foreach_set("use_smooth",[True]*len(m.polygons))
    if cores:
        at=m.color_attributes.new(name='Pigmento',type='BYTE_COLOR',domain='POINT')
        for d,c in zip(at.data,cores):d.color=(*tinta(c),1)
        m.color_attributes.active_color=at
    o=bpy.data.objects.new(nome,m);col.objects.link(o);o.parent=pai;m.materials.append(mat)
    if sub and max(map(len,faces))<80:
        mod=o.modifiers.new('Suavizar','SUBSURF');mod.levels=min(sub,1);mod.render_levels=sub
    return o
def faces_aneis(n,h,fechar=True,tampas=True):
    fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(h-1) for i in range(n if fechar else n-1)]
    if tampas:fs.extend([tuple(range(n-1,-1,-1)),tuple(range(n*(h-1),n*h))])
    return fs
def interpolar(l,t):
    i=max(0,min(len(l)-2,int(t)));u=t-i
    a,b,c,d=l[max(0,i-1)],l[i],l[i+1],l[min(len(l)-1,i+2)]
    return tuple(v+u*.5*(w-o+u*(2*o-5*v+4*w-r+u*(3*(v-w)+r-o))) for o,v,w,r in zip(a,b,c,d))
def amostra(l,k):
    return [interpolar(l,j/k) for j in range((len(l)-1)*k+1)]
def tubo(nome,linha,mat,cores,pai=cab,col=rosto,n=12,k=3,sub=1,eixo=(0,1,0),forma=None):
    l=amostra(linha,k);pts=[];cs=[];u=V(eixo)
    for j,q in enumerate(l):
        t=j/(len(l)-1);centro=V(q[:3]);r=q[3]
        w=(V(l[min(j+1,len(l)-1)][:3])-V(l[max(j-1,0)][:3])).normalized()
        if abs(w.dot(u))>.999:u=w.orthogonal().normalized()
        v=w.cross(u).normalized();u=v.cross(w).normalized()
        for i in range(n):
            a=tau*i/n
            d=u*(r*cos(a))+v*((r if len(q)<5 else q[4])*sin(a))
            pts.append(centro+d*(forma(t,a) if forma else 1))
            if cores:cs.append(cores(t,a) if callable(cores) else cores)
    return malha(nome,pts,faces_aneis(n,len(l)),mat,pai,col,sub,cs)
def oval(nome,cen,raios,mat,c,pai=cab,col=rosto,n=12,sub=1,rot=None):
    pts=[];h=n//2+1
    for j in range(h):
        a=(j/(h-1)-.5)*(pi-.06)
        for i in range(n):
            b=tau*i/n;d=V((cos(a)*cos(b)*raios[0],cos(a)*sin(b)*raios[1],sin(a)*raios[2]))
            pts.append(V(cen)+(rot@d if rot else d))
    return malha(nome,pts,faces_aneis(n,h),mat,pai,col,sub,[c]*len(pts) if c else None)

# Cabeça: seção na altura da boca com sulco contínuo, lábios e narinas.
# Altura, meia largura, frente e nuca, em unidades do desenho.
PERFIL=[(-225,4,-68,-62),(-220,53,-107,-25),(-197,113,-147,37),(-164,184,-175,103),
 (-124,215,-197,148),(-90,231,-209,175),(-61,236,-216,189),(-46,237.1,-218,193),
 (-40,237.25,-218,194),(-32,237.2,-219,195),(-13,236,-215,197),(16,232,-204,197),
 (55,224,-191,191),(103,215,-179,178),(144,195,-157,157),(177,161,-128,128),
 (202,114,-99,94),(215,67,-69,65),(220,25,-32,31),(221,2,-2,2)]
def face(a,z,rx,fr,nu):
    ang=abs(a);f=cos(a);x=rx*sin(a)
    y=(nu+fr-(nu-fr)*f)*.5
    peso=suave(1.27,.98,ang);canto=g((ang-1.02)/.145)
    h=z+(-24*suave(0,.9,ang)+5*canto)*g((z+40)/110)
    sulco=(3.7*g((z+40)/2.6)-2.4*g((z+48)/6)-4.3*g((z+31)/8))*peso
    sulco+=5*canto*g((z+40)/8)
    y+=sulco*f;x-=sulco*sin(a)
    y-=10*g(x/67)*g((z-18)/70)*max(0,f)
    h+=36*g(x/68)*suave(90,220,z)*(.74+.26*g((y-18)/110))
    if f>0:
        # Relevo da testa prolonga a base do supercílio até a ponte do nariz.
        relevo=g((sqrt(x*x+400)-118.7)/88)*g((z-146)/70)*suave(0,.36,f)
        y-=44*relevo
        # Almofada da bochecha, base da órbita e ponte do focinho.
        bochecha=g((abs(x)-156)/62)*g((z+20)/52)*suave(.05,.6,f)
        x+=copysign(6*bochecha,x)
        y-=12*bochecha+7*g(x/85)*g((z-12)/52)*f
        y-=12*g((hypot(abs(x)-139,(z-62)*.92)-94)/20)*suave(.12,.55,f)
        h+=19*relevo
    d=((abs(x)-34)/6)**2+((h-3)/8)**2
    if f>0:y+=9*exp(-1.3*d)-2.7*g((sqrt(d)-1.15)/.55)
    return V((x,y,h))
def pintar_face(a,z,p):
    x,y,h=p
    c=mistura(VERDE,'50a52a',suave(57,204,h))
    c=mistura(c,'afc91e',g(x/105)*g((z+3)/104)*max(0,cos(a)))
    c=mistura(c,'d7ce62',suave(-16,-42,z)*suave(1.54,.77,abs(a)))
    c=mistura(c,'e0d67e',suave(-36,-80,z)*suave(2.18,1.05,abs(a)))
    c=mistura(c,'c89442',g((z+40)/2.8)*suave(1.21,1.02,abs(a)))
    if cos(a)>0:c=mistura(c,'633414',suave(1.12,.47,hypot((abs(x)-34)/5.9,(h-3)/7.7)))
    c=mistura(c,'609a20',.39*g((abs(x)-141)/81)*g((z+19)/21)*max(0,cos(a)))
    return c*(.974+.026*cos(3*a+z*.05)*sin(x*.069))
# Mais anéis na boca, no nariz e nas bochechas.
secoes=[]
for j in range(len(PERFIL)-1):
    for i in range(6):secoes.append(interpolar(PERFIL,j+i/6))
secoes.append(PERFIL[-1])
pts=[];cs=[];n=320
for q in secoes:
    for i in range(n):
        a=tau*(i/n-.5);a=a*.65+.35*a*abs(a)/pi
        p=face(a,*q);pts.append(p);cs.append(pintar_face(a,q[0],p))
malha('Cabeça  •  focinho, narinas e papo',pts,faces_aneis(n,len(secoes)),pele,cab,rosto,1,cs)
linha=[]
for i in range(93):
    a=(i/46-1)*1.16;p=face(a,*PERFIL[8]);p+=V((sin(a),-cos(a),0))*1.05
    linha.append((*p,.72*suave(1.165,1.0,abs(a))+.08))
tubo('Boca  •  linha de expressão',linha,labio,None,n=8,k=1)
for s in [-1,1]:
    for a,z,r in [(.256,10.12,3.45),(.28,11.15,1.9),(.20,11.55,3.11),(.34,11.82,1.55)]:
        p=face(s*a,*interpolar(PERFIL,z))
        oval('Sarda',p,(r,r*.65,r*1.18),fina,'ac741f',n=8)
def espinho(nome,base,direcao,h,r,pai,col):
    d=V(direcao).normalized();p=V(base)
    return tubo(nome,[(*(p+d*(h*q)+V((0,h*.26*q*q,0))),r*u,r*u*1.12) for q,u in [(-.65,.96),(-.11,1.14),(.28,.96),(.76,.38),(.96,.17),(1,.04)]],pele,lambda t,a:mistura('80b92d','e1db4a',t*t),pai,col,n=10,k=1,eixo=(1,0,0))
for j in range(1,20):
    t=14.05+j*.455 if j<11 else 18.94-(j-11)*.64
    frente=j<11
    p=face(0 if frente else pi,*interpolar(PERFIL,t))
    d=V((0,-1 if frente else 1,.67+(1.85 if t>16 else 0)))
    espinho('Crista  •  %02d'%j,p,d,9+14*sin(pi*j/20),14+4*sin(pi*j/20),cab,rosto)

# Olhos. Globo completo e íris radial, duas pálpebras em cada órbita.
for s,lado in [(-1,'E'),(1,'D')]:
    chave_piscar='Piscar.'+lado
    cab[chave_piscar]=0.0
    cab.id_properties_ui(chave_piscar).update(min=0.,max=1.,description='0 = expressão de referência, 1 = fechado')
    centro=V((s*141,-119,64))
    giro=Matrix.Rotation(s*radians(34),3,'Z')
    def orb(p):return centro+giro@V(p)
    mira=controle('Olhar.'+lado,centro,cab,olhos,(6,0,6 if s<0 else 28),70)
    R=87.5
    # Ângulo polar, cor e efeito das fibras.
    faixas=[(.005,'100906',0),(.19,'100806',0),(.292,'120806',0),(.337,'170b06',0),(.344,'341b0a',.2),(.402,'77471c',.55),(.479,'875a1f',.75),
            (.524,'635d27',.62),(.55,'44311a',.25),(.566,'382911',0),
            (.576,'e2d3aa',0),(.69,'fff2d2',0),(.94,'ffefd3',0),(1.19,'f3e7c9',0),
            (1.46,'d8c696',0),(1.82,'d8c696',0),(2.2,'d8c696',0),(2.6,'d8c696',0),(3.13,'d8c696',0)]
    n=160;pts=[];cs=[];fibras=[random.uniform(-.75,1.15) for _ in range(n)]
    for lat,c,luz in faixas:
        for i in range(n):
            a=tau*i/n;pts.append((R*sin(lat)*cos(a),-R*cos(lat),R*sin(lat)*sin(a)))
            cs.append(rgb(c)*(1+luz*fibras[i]+luz*.16*sin(a*33)))
    malha('Globo e íris.'+lado,pts,faces_aneis(n,len(faixas)),olho,mira,olhos,1,cs)
    for dx,dz,r in [(-19,17,5.3),(-10,25,1.65)]:
        oval('Brilho.'+lado,(dx,-sqrt(R**2-dx*dx-dz*dz)+.4,dz),(r,1.8,r),ponto,None,mira,olhos,n=12)
    for cima in [True,False]:
        # distância angular da borda, espessura, pigmento
        perf=[(-.005,86.3,'7b991a'),(-.012,88.4,'739718'),(.008,90.1,'bad337'),(.036,90.6,'afd12c'),(.066,90,'92b51a'),(.09,90.6,'8cb91e'),(.155,91.6,'8bb91e'),(.23,92.5,'94c526'),(.29,92.6,'a1cb23'),(.322,91.9,'7ca41a'),(.36,93,'9bc522'),(.46,94,'92be20'),(.6,95,'91c725'),(.76,96,'8ac025'),(.95,97,'87b821'),(1.16,96,'81b420'),(1.4,94,'78af22'),(1.65,92,'78af22'),(1.96,89,'75a421'),(2.35,91,'71a718'),(2.73,89,'71a718'),(3.11,88,'71a718')]
        n=55;pts=[];cs=[];etapas=[[],[],[]]
        for j,(dist,r,c) in enumerate(perf):
            for i in range(n):
                a=(i/(n-1)-.5)*(pi-.012)
                x=sin(a);u=cos(a)
                b=(.434-.14*x-.102*x*x if s<0 else .228+.135*x-.062*x*x) if cima else (-.73-.024*x if s<0 else -.39+.018*x)
                def ponto_lid(f):
                    lat=b*(1-f)+(-.18-.14*u)*f
                    lat+=(1 if cima else -1)*dist*(1-(lat if cima else -lat)/3.11)
                    return orb((x*r,-r*u*cos(lat),r*u*sin(lat)))
                pts.append(ponto_lid(0))
                for fase,alvo in enumerate(etapas,1):
                    alvo.append(ponto_lid(fase/3))
                cs.append(mistura(c,'92bd18',.65 if cima and j>4 else 0))
        o=malha(('Pálpebra superior.' if cima else 'Pálpebra inferior.')+lado,pts,faces_aneis(n,len(perf),False,False),fina,cab,olhos,1,cs)
        o.shape_key_add(name='Base')
        for fase,alvo in enumerate(etapas,1):
            k=o.shape_key_add(name='Piscar%d'%fase,from_mix=False)
            k.value=0
            for d,p in zip(k.data,alvo):d.co=p*ESCALA
            driver=k.driver_add('value').driver
            driver.type='SCRIPTED'
            variavel=driver.variables.new();variavel.type='SINGLE_PROP';variavel.name='fecho'
            variavel.targets[0].id=cab
            variavel.targets[0].data_path='["'+chave_piscar+'"]'
            driver.expression=f'max(0, 1-abs(fecho*3-{fase}))'
    # Borda externa, arco de escamas e dobras
    arco=[]
    for i in range(69):
        t=i/68;a=-.23+t*(pi+.52)
        u=sin(a);x=s*94*cos(a);z=105*u
        p=orb((x,-15-22*u,z))
        raio=(16+10*max(0,u)**.65)*(.946+.072*cos(2*pi*t*16))*(.21+.79*suave(0,.16,t)*suave(1,.82,t))
        arco.append((*p,raio*1.69,raio*.93))
    tubo('Supercílio.'+lado,arco,pele,lambda t,a:mistura('68a719','acce1e',.42+.22*sin(100*t)*.4+.2*cos(a)),cab,olhos,16,1,1,eixo=giro@V((0,-1,0)))

# Tronco com garganta clara, dorso mais alto na frente e pintas laterais.
dorso=[(-253,18,288,321),(-216,110,220,398),(-161,147,154,453),(-88,166,112,489),
       (-14,174,95,497),(53,172,96,474),(112,159,105,430),(164,132,119,365),
       (206,98,133,294),(239,64,144,230),(254,24,175,201),(257,3,190,193)]
pts=[];cs=[];n=136
linhas=amostra(dorso,12)
for y,rx,baixo,alto in linhas:
    for i in range(n):
        a=tau*i/n;v=cos(a)
        z=(alto+baixo)/2+v*(alto-baixo)/2
        x=rx*sin(a)*(1-.11*v)
        p=(x,y,z);pts.append(p)
        c=mistura('78b813','a1cd1a',.5+.25*cos(y*.07+a)+.16*sin(y*.19+5*a))
        c=mistura(c,'69ae22',suave(.54,.99,v))
        c=mistura(c,'dec972',suave(-.43,-.85,v-.22*suave(0,-190,y)))
        for cy,cz,ry,rz in [(-56,361,13,22),(-30,332,9,16),(-14,369,13,26),(20,346,15,24),(54,323,12,19),(74,290,7,13),(99,305,10,16),(130,275,6,10)]:
            d=hypot((y-cy+.32*(z-cz))/ry,(z-cz)/rz)
            c=mistura(c,'fff2a4',suave(1.14,.78,d))
        cs.append(c*(.77+.23*suave(-145,15,y)))
malha('Corpo  •  ventre e manchas',pts,faces_aneis(n,len(linhas)),pele,cor,tronco,1,cs)
for j in range(19):
    t=2.8+j*.335;y,rx,b,z=interpolar(dorso,t)
    espinho('Dorso  •  %02d'%(j+1),(0,y,z),(0,max(0,(t-4)*.21),1),20-9*(j/18),12-j*.26,cor,tronco)
# Espiral de diâmetro decrescente no plano oblíquo.
inicio=V((100,165,205))
cauda=controle('Cauda  |  base',inicio,raiz,tronco,tam=65)
espiral=[(70,123,220,46),(95,161,205,65),(139,214,174,57),(197,255,158,47),(245,279,180,39),
 (279,292,220,34),(292,298,274,30),(287,296,325,27),(265,288,361,26),
 (232,275,369,24),(206,262,349,21),(194,257,314,19),(198,258,277,17),
 (214,266,254,15),(235,274,251,13),(252,281,268,12),(258,284,297,11),
 (250,281,320,9.5),(235,275,327,8),(223,270,317,6.9),(220,269,302,5.6),
 (225,271,291,4.8),(233,274,292,3.9),(237,275,299,2.8),(236,275,302,.8)]
tubo('Cauda  •  espiral',[(*(V(q[:3])-inicio),q[-1]) for q in espiral],pele,lambda t,a:mistura('7fbd12','aece22',.45+.25*sin(t*36)+.23*cos(a)),cauda,tronco,24,4,1)
# Patas, dedos abertos em leque e garras.
for s in [-1,1]:
    for frente in (True,False):
        nome=('Dianteira' if frente else 'Traseira')+('.E' if s<0 else '.D')
        base=V((s*124,-120 if frente else 112,215 if frente else 176))
        perna=controle(nome,base,cor,patas,tam=47)
        perfil=[(-31,16,33,23),(-12,0,5,38),(7,-9,-14,42),(25,3,-45,35),(32,14,-70,31),
                (33,14,-83,32),(32,12,-89,31),(29,7,-96,28),(24,-4,-113,26),(16,-18,-146,26),(12,-24,-171,29),(11,-26,-184,32),(11,-26,-195,21)] if frente else [
                (-32,-16,45,21),(-3,-22,22,45),(22,-31,-3,49),(35,-24,-25,42),(39,-7,-48,36),
                (38,4,-58,34),(36,12,-65,33),(33,20,-76,30),(28,23,-94,28),(23,16,-126,27),(21,8,-145,32),(21,7,-156,22)]
        tubo('Perna  •  '+nome,[(s*x,y,z,r) for x,y,z,r in perfil],pele,lambda t,a:mistura('72af1c','96c322',.5+.17*sin(a)+.2*cos(8*t))*(.84+.16*sin(t*pi)),perna,patas,20,2)
        mao=V((s*(11 if frente else 21),-26 if frente else 7,20-base.z))
        oval('Palma  •  '+nome,mao,(41,45,21),pele,'98c824',perna,patas,n=20)
        for j in range(3):
            a=radians((j-1)*58+s*(34 if frente else 46))
            d=V((sin(a),-cos(a),0));comp=87 if j==1 else 78
            def pata(u,z):return mao+d*(comp*u)+V((0,0,z-20))
            def dedo(u,z,r,h):return (*pata(u,z),r,h)
            tubo('Dedo %d  •  '%(j+1)+nome,[dedo(.04,19,13,11),dedo(.21,21,23,18),dedo(.47,18,19,16),dedo(.67,14,16,13),dedo(.84,12,16,12),dedo(.97,10,11,9.5),dedo(1,9,6,6)],fina,lambda t,b:mistura('8fbf1e','b3cc2d',t),perna,patas,14,2,eixo=(cos(a),sin(a),0))
            tubo('Garra %d  •  '%(j+1)+nome,[dedo(.86,11,3,3),dedo(.945,11,8,8),dedo(1.025,8,7,6),dedo(1.085,5,4,3.5),dedo(1.12,3,.6,.6)],unha,lambda t,b:mistura('bb772b','f8d882',t),perna,patas,12,2,eixo=(cos(a),sin(a),0))

# V3 reconstruída. Cada grupo é esculpido nas coordenadas do seu controle.
# Os olhos, o vinco, as pintas, as garras e a espiral permanecem editáveis.
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform
def selecionar(o):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=o
    o.select_set(True)

def esculpir(nome, pai, colecao, prefixos, passo, voltas):
    bpy.context.view_layer.update()
    pecas=[o for o in bicho.all_objects if o.type=='MESH' and o.name.startswith(prefixos)]
    pts=[];cores=[];tris=[]
    for parte in pecas:
        m=parte.data;m.calc_loop_triangles()
        local=pai.matrix_world.inverted() @ parte.matrix_world
        inicio=len(pts)
        pts.extend(local @ v.co for v in m.vertices)
        cores.extend(V(d.color[:3]) for d in m.color_attributes['Pigmento'].data)
        tris.extend(tuple(inicio+i for i in t.vertices) for t in m.loop_triangles)
    arvore=BVHTree.FromPolygons(pts,tris,all_triangles=True)
    m=bpy.data.meshes.new(nome)
    m.from_pydata(pts,[],tris);m.update()
    o=bpy.data.objects.new(nome,m);colecao.objects.link(o);o.parent=pai
    for parte in pecas:
        antigo=parte.data
        bpy.data.objects.remove(parte,do_unlink=True)
        if not antigo.users:bpy.data.meshes.remove(antigo)
    selecionar(o)
    m.remesh_voxel_size=passo*ESCALA
    m.remesh_voxel_adaptivity=0.
    bpy.ops.object.voxel_remesh()
    forma=o.modifiers.new('Transições','SMOOTH')
    forma.factor=.69;forma.iterations=voltas
    bpy.ops.object.modifier_apply(modifier=forma.name)
    m=o.data;m.validate();m.update()
    m.materials.clear();m.materials.append(pele)
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    at=m.color_attributes.new(name='Pigmento',type='BYTE_COLOR',domain='POINT')
    # Interpolação na superfície mais próxima conserva as manchas entre os anéis.
    for v,d in zip(m.vertices,at.data):
        local,_,indice,_=arvore.find_nearest(v.co)
        a,b,c=tris[indice]
        cor_local=barycentric_transform(local,pts[a],pts[b],pts[c],cores[a],cores[b],cores[c])
        if not all(isfinite(x) for x in cor_local):cor_local=cores[a]
        d.color=(*cor_local,1.)
    m.color_attributes.active_color=at
    print(nome,len(m.vertices),'vértices',flush=True)
    return o

cabeca_viva=esculpir('CabeçaViva • focinho, arcos e crista',cab,rosto,
    ('Cabeça  •','Supercílio.','Crista  •'),2.32,5)
tronco_vivo=esculpir('TroncoVivo • patas, dedos e dorso',cor,tronco,
    ('Corpo  •','Dorso  •','Perna  •','Palma  •','Dedo '),2.85,9)
bpy.context.view_layer.update()
for o in list(patas.objects):
    if o.name.startswith('Garra'):
        local=cor.matrix_world.inverted() @ o.matrix_world
        o.parent=cor;o.matrix_basis=local
for o in list(patas.objects):
    if o.type=='EMPTY':bpy.data.objects.remove(o,do_unlink=True)
bpy.context.view_layer.update()

def oclusao(pecas):
    # A sombra de contato vai nas cores do GLB, sem alterar os materiais do .blend.
    pts=[];tris=[]
    for o in pecas:
        inicio=len(pts);m=o.data;m.calc_loop_triangles()
        pts.extend(o.matrix_world @ v.co for v in m.vertices)
        tris.extend(tuple(inicio+i for i in t.vertices) for t in m.loop_triangles)
    arvore=BVHTree.FromPolygons(pts,tris,all_triangles=True)
    for o in pecas:
        if o.name.startswith(('Globo','Brilho','Boca')):continue
        norm=o.matrix_world.to_3x3().inverted().transposed()
        m=o.data
        for v,d in zip(m.vertices,m.color_attributes['Pigmento'].data):
            n=(norm @ v.normal).normalized()
            if n.length<.8:continue
            p=o.matrix_world @ v.co+n*.004
            u=n.orthogonal().normalized();w=n.cross(u)
            sombra=0.
            for i in range(12):
                z=sqrt((i+.5)/12);a=i*2.399963
                raio=n*z+(u*cos(a)+w*sin(a))*sqrt(1-z*z)
                dist=arvore.ray_cast(p,raio,.24)[3]
                if dist is not None:sombra+=1-dist/.24
            d.color=(*(c*(1-.55*sombra/12) for c in d.color[:3]),1.)

# Estúdio
cena.world=bpy.data.worlds.new('Luz ambiente')
cena.world.use_nodes=True
fundo=cena.world.node_tree.nodes.get('Background');fundo.inputs[0].default_value=(.7,.88,1,1);fundo.inputs[1].default_value=.20
def orientar(o,destino):
    o.rotation_euler=(V(destino)-o.location).to_track_quat('-Z','Y').to_euler()
def luz(nome,loc,potencia,tamanho,c):
    l=bpy.data.lights.new(nome,'AREA');l.energy=potencia;l.shape='DISK';l.size=tamanho;l.color=rgb(c)
    o=bpy.data.objects.new(nome,l);estudio.objects.link(o);o.location=loc;orientar(o,(0,0,1.25))
luz('Sol  •  principal',(4,-1.65,4.3),565,.99,'fff1c4')
luz('Recorte  •  nuca',(-3.5,1.8,3.9),345,1.12,'ffe9ae')
luz('Janela  •  frente',(-3.6,-4,2.9),74,3.2,'edfff8')
luz('Luz alta  •  dorso',(2,2.5,5),215,2.5,'fff7d1')
def camera(nome,alvo,giro,altura,largura,distancia=16):
    m=bpy.data.cameras.new(nome);m.type='ORTHO';m.ortho_scale=largura
    o=bpy.data.objects.new(nome,m);estudio.objects.link(o)
    o.location=V(alvo)+Matrix.Rotation(radians(giro),3,'Z')@V((0,-distancia,altura))
    orientar(o,alvo);return o
heroi=camera('01  •  Referência',(-.026,0,1.34),0,1.62,3.36)
vistas=[camera('02  •  Frente',(0,0,1.34),16,1.5,3.85),camera('03  •  Perfil',(0,-.18,1.34),82,1.45,4.00),camera('04  •  Costas',(0,0,1.34),196,2.8,3.85)]
cena.camera=heroi
piso=material('Fundo  •  baunilha','e2d59e',.8)
parede=material('Parede  •  sálvia','9abea1',.87)
def painel(nome,vs,mat):
    return malha(nome,vs,[(0,1,2,3)],mat,None,estudio)
chao=painel('Piso',[(-6000,-6000,0),(6000,-6000,0),(6000,6000,0),(-6000,6000,0)],piso)
parede_obj=painel('Fundo',[(-6000,590,0),(6000,590,0),(6000,590,3000),(-6000,590,3000)],parede)
parede_obj.visible_shadow=False
cena.render.engine='CYCLES';cena.cycles.device='CPU';cena.cycles.samples=18;cena.cycles.use_denoising=True
cena.cycles.max_bounces=5;cena.cycles.diffuse_bounces=2
cena.view_settings.exposure=-.5;cena.view_settings.view_transform='AgX'
cena.view_settings.look='AgX - Very High Contrast'
cena.render.resolution_percentage=100
cena.render.resolution_x=1600;cena.render.resolution_y=1600
cena.render.image_settings.file_format='PNG'
cena.render.filepath='//Pasqualin.png'
def render(nome,cam,l,h,amostras):
    if not bpy.app.handlers.render_stats:bpy.app.handlers.render_stats.append(lambda *args:print(args[0]))
    cena.camera=cam;cena.render.filepath=str(PASTA/(nome+'.png'))
    cena.render.resolution_x=l;cena.render.resolution_y=h;cena.cycles.samples=amostras
    bpy.ops.render.render(write_still=True)
def exportar():
    # Mantém os pivôs das íris e as três fases do piscar em cada pálpebra.
    # A cena editável em disco continua com as subdivisões e as chaves de forma.
    bpy.context.view_layer.update()
    visiveis=[o for o in bicho.all_objects if o.type=='MESH']
    faixas={'Cabeça':(320,3,2),'Corpo':(136,2,2),'Globo':(160,4,1),
        'Pálpebra':(55,2,2),'Cauda':(24,2,2),'Supercílio':(16,2,1)}
    reducao={'Dedo':.37,'Garra':.28,'Palma':.4,'Perna':.36,'Sarda':.38,
        'Brilho':.34,'Crista':.47,'Dorso':.38,'Boca':.54}
    for o in visiveis:
        chave=o.name.split(' ')[0].split('.')[0];m=o.data
        o.modifiers.clear()
        if chave in faixas:
            n,du,dv=faixas[chave];h=len(m.vertices)//n
            aberto=chave=='Pálpebra'
            ls=list(range(0,h,dv))
            if ls[-1]!=h-1:ls.append(h-1)
            if chave=='Cabeça':
                ls=sorted(set(ls).union(range(42,55)))
            if aberto:ls=sorted(set(ls).union([1,3,5]))
            isel=[j*n+i for j in ls for i in range(0,n,du)]
            ps=[m.vertices[i].co[:] for i in isel];cs=[m.color_attributes[0].data[i].color[:] for i in isel]
            novo=bpy.data.meshes.new(o.name)
            novo.from_pydata(ps,[],faces_aneis(len(range(0,n,du)),len(ls),not aberto,not aberto));novo.update()
            bm=bmesh.new();bm.from_mesh(novo);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(novo);bm.free()
            at=novo.color_attributes.new(name='Pigmento',type='BYTE_COLOR',domain='POINT')
            for d,c in zip(at.data,cs):d.color=c
            novo.color_attributes.active_color=at;novo.materials.append(m.materials[0])
            novo.polygons.foreach_set('use_smooth',[True]*len(novo.polygons))
            alvos={k.name:[k.data[i].co[:] for i in isel] for k in list(m.shape_keys.key_blocks)[1:]} if aberto else {}
            o.data=novo
            if alvos:
                o.shape_key_add(name='Base')
                for nome,coords in alvos.items():
                    k=o.shape_key_add(name=nome,from_mix=False);k.value=0
                    for v,co in zip(k.data,coords):v.co=co
        elif chave in ('CabeçaViva','TroncoVivo'):
            selecionar(o)
            alvo=18200 if chave=='CabeçaViva' else 15100
            mod=o.modifiers.new('Modelo para celular','DECIMATE')
            mod.ratio=min(1,alvo/sum(len(p.vertices)-2 for p in m.polygons))
            mod.use_collapse_triangulate=True
            bpy.ops.object.modifier_apply(modifier=mod.name)
        elif chave in reducao:
            mod=o.modifiers.new('Redução','DECIMATE');mod.ratio=reducao[chave]
            bpy.context.view_layer.objects.active=o
            bpy.ops.object.modifier_apply(modifier=mod.name)
    # As peças rígidas de cada controle compartilham uma malha.
    # As peças móveis e os alvos de expressão ficam separados.
    for o in bicho.all_objects:
        if o.type=='EMPTY' and o.name.startswith('Olhar'):
            o.name=o.name.replace('Olhar.','Olhar_')
    for o in visiveis:
        if o.name.startswith('Pálpebra'):
            o.name='Palpebra_'+o.name.split()[1].replace('.','_')

    for m in (pele,fina,olho,unha):
        p=m.node_tree.nodes.get('Principled BSDF')
        for socket in ('Base Color','Normal'):
            for link in list(p.inputs[socket].links):m.node_tree.links.remove(link)
        p.inputs['Base Color'].default_value=(1,1,1,1)
    for o in visiveis:
        if not o.data.color_attributes:
            at=o.data.color_attributes.new(name='Pigmento',type='BYTE_COLOR',domain='POINT')
            for d in at.data:d.color=(1,1,1,1)
            o.data.color_attributes.active_color=at
    bpy.context.view_layer.update()
    oclusao(visiveis)
    grupos={}
    for o in visiveis:
        if not o.data.shape_keys:grupos.setdefault(o.parent,[]).append(o)
    for pai,partes in grupos.items():
        if len(partes)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in partes:o.select_set(True)
        bpy.context.view_layer.objects.active=partes[0]
        bpy.ops.object.join()
        bpy.context.object.name='Malha '+pai.name
    bpy.ops.object.select_all(action='DESELECT')
    for o in bicho.all_objects:o.select_set(True)
    print('Triângulos:',sum(len(p.vertices)-2 for o in bicho.all_objects if o.type=='MESH' for p in o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=str(PASTA/'Pasqualin.glb'),use_selection=True,export_format='GLB',export_vertex_color='ACTIVE',export_normals=True,export_morph=True,export_morph_normal=True,export_animations=False,export_yup=True)
if MODO=='glb':exportar()
elif MODO=='piscar':
    for j in (0,1,2,3):
        cab['Piscar.E']=cab['Piscar.D']=j/3
        cab.update_tag();bpy.context.view_layer.update()
        render('olhar'+str(j),heroi,460,460,4)
elif MODO.startswith('teste'):render('teste',heroi,740,740,4)
elif MODO=='vistas':
    for j,cam in enumerate(vistas):
        parede_obj.rotation_euler.z=cam.rotation_euler.z
        render('vista'+str(j),cam,840,840,10)
else:
    for o in bicho.all_objects:
        if o.type=='MESH' and not o.data.color_attributes:
            at=o.data.color_attributes.new(name='Pigmento',type='BYTE_COLOR',domain='POINT')
            for d in at.data:d.color=o.data.materials[0].diffuse_color
            o.data.color_attributes.active_color=at
    for o in estudio.objects:o.hide_set(True)
    bpy.context.view_layer.objects.active=cab
    cab.select_set(True)
    guia=bpy.data.texts.new('LEIA-ME • Pasqualin')
    guia.write('''PASQUALIN     /     V3 RECONSTRUÍDA
Blender 5.3.1  •  Todas as malhas e materiais são internos.

F12 renderiza a câmera 01 no Cycles. A vista sólida exibe a pintura
por vértice. A textura fina das escamas aparece no render.
O cenário, as luzes e as câmeras estão ocultos na vista de trabalho.
Para editar o estúdio, mostre a coleção ESTÚDIO pelo Outliner.

Gire Cabeça | inclinar e os controles Olhar.E e Olhar.D no Outliner.
Para fechar um olho, use as propriedades personalizadas da cabeça.
Ajuste Piscar.E ou Piscar.D de 0 a 1. Cada controle move as duas
pálpebras de um olho. E e D seguem a vista frontal do observador.
As pálpebras usam três fases de fechamento. O corpo não tem esqueleto.

Referência principal do Estúdio Tales
Teste-de-movimentacao-2/arte/referencia.png
O perfil e o dorso são interpretações da pose e das peças do pacote.
''')
    for tela in bpy.data.screens:
        for area in tela.areas:
            if area.type=='VIEW_3D':
                e=area.spaces.active;e.overlay.show_overlays=False
                e.region_3d.view_location=(0,0,1.34);e.region_3d.view_distance=5.6
                e.region_3d.view_rotation=heroi.rotation_euler.to_quaternion();e.region_3d.view_perspective='ORTHO'
                e.shading.color_type='VERTEX';e.shading.light='STUDIO'
                e.shading.show_cavity=True;e.shading.cavity_type='WORLD'
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(PASTA/'Pasqualin.blend'),compress=True)
    if MODO=='retrato':render('Pasqualin',heroi,1440,1440,16)
