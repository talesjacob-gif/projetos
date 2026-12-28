"""Pasqualin • V5 • Escamas, supercílios e focinho sobre a V4.4 • Receita autônoma, Blender 5.3.1.
python pasqualin.py [retrato|vistas|piscar|expressoes|glb] com bpy ou blender -b -P pasqualin.py -- retrato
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
    p.inputs['Specular IOR Level'].default_value=.24 if grao else (.105 if nome.startswith('Olhos') else .32)
    if brilho:p.inputs['Coat Weight'].default_value=brilho;p.inputs['Coat Roughness'].default_value=.12
    m.diffuse_color=(*rgb(base or VERDE),1)
    if base:p.inputs['Base Color'].default_value=m.diffuse_color
    else:
        v=no('VertexColor',-410,490);v.layer_name='Pigmento'
        ligar(v.outputs[0],p.inputs['Base Color'])
    if grao:
        # Escamas arredondadas. O campo de posições em repouso evita
        # que a textura deslize quando as pálpebras mudam de expressão.
        repouso=no('Attribute',-1480,350);repouso.attribute_name='Posição da pele'
        origem=repouso.outputs['Vector']
        ruido=no('TexNoise',-1290,0);ruido.inputs['Scale'].default_value=grao*.27
        ruido.inputs['Detail'].default_value=2.5
        ligar(origem,ruido.inputs[0])
        a=no('VectorMath',-1070,-50);a.operation='SCALE';a.inputs['Scale'].default_value=1.26/grao;ligar(ruido.outputs[1],a.inputs[0])
        b=no('VectorMath',-880,0);b.operation='ADD';ligar(origem,b.inputs[0]);ligar(a.outputs[0],b.inputs[1])
        cel=no('TexVoronoi',-690,0);cel.feature='SMOOTH_F1'
        cel.inputs['Scale'].default_value=grao
        cel.inputs['Smoothness'].default_value=.26
        cel.inputs['Randomness'].default_value=.79
        ligar(b.outputs[0],cel.inputs[0])
        r=no('ValToRGB',-450,0);r.color_ramp.interpolation='B_SPLINE'
        r.color_ramp.elements[0].color=(1,1,1,1)
        r.color_ramp.elements[1].position=.88
        r.color_ramp.elements[1].color=(.07,.07,.07,1)
        r.color_ramp.elements.new(.33).color=(.94,.94,.94,1)
        r.color_ramp.elements.new(.51).color=(.43,.43,.43,1)
        r.color_ramp.elements.new(.61).color=(.10,.10,.10,1)
        ligar(cel.outputs[0],r.inputs[0])
        bump=no('Bump',245,-65);bump.inputs['Strength'].default_value=forca;bump.inputs['Distance'].default_value=.32/grao
        ligar(r.outputs[0],bump.inputs['Height']);ligar(bump.outputs[0],p.inputs['Normal'])
        if not base:
            # Pigmento com variação discreta na área de cada escama.
            mix=no('MixRGB',100,480);mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.069
            ligar(v.outputs[0],mix.inputs[1]);ligar(r.outputs[0],mix.inputs[2])
            matiz=no('MixRGB',315,460);matiz.blend_type='OVERLAY';matiz.inputs[0].default_value=.058
            ligar(mix.outputs[0],matiz.inputs[1]);ligar(cel.outputs['Color'],matiz.inputs[2])
            ligar(matiz.outputs[0],p.inputs['Base Color'])
    return m
pele=material('Escamas  •  limão',rug=.46,grao=40,forca=.46)
fina=material('Escamas  •  pequenas',rug=.57,grao=60,forca=.174)
labio=material('Sorriso  •  vinco','8e5b31',.6)
olho=material('Olhos  •  oliva e âmbar',rug=.25,brilho=.028)
unha=material('Queratina  •  mel',rug=.34)
# A cor e a intensidade decaem até a borda de cada reflexo.
ponto=material('Reflexo  •  céu',rug=.26)
janela=material('Reflexo  •  janela',rug=.15)
for mat,forca in [(ponto,.64),(janela,1.75)]:
    nos=mat.node_tree.nodes
    bsdf=nos.get('Principled BSDF')
    pigmento=next(no for no in nos if no.type=='VERTEX_COLOR')
    mat.node_tree.links.new(pigmento.outputs[0],bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value=forca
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
    fim=1.22 if a<0 else .83
    peso=suave(fim+.035,fim-.105,ang);canto=g((ang-fim+.135)/.145)
    h=z+(-23*suave(0,.95,ang)+3*canto)*g((z+40)/110)
    sulco=(3.3*g((z+40)/2.2)-1.9*g((z+48)/6)-3.8*g((z+31)/8))*peso
    sulco+=2.4*canto*g((z+40)/8)
    y+=sulco*f;x-=sulco*sin(a)
    y-=10*g(x/67)*g((z-18)/70)*max(0,f)
    h+=31*g(x/68)*suave(90,220,z)*(.74+.26*g((y-18)/110))
    if f>0:
        # Relevo da testa prolonga a base do supercílio até a ponte do nariz.
        relevo=g((sqrt(x*x+400)-118.7)/88)*g((z-146)/70)*suave(0,.36,f)
        y-=45*relevo
        # Almofada da bochecha, base da órbita e ponte do focinho.
        bochecha=g((abs(x)-156)/62)*g((z+20)/52)*suave(.05,.6,f)
        x+=copysign(6*bochecha,x)
        y-=12*bochecha+7*g(x/85)*g((z-12)/52)*f
        # A ponte une as raízes dos supercílios e amortece a sombra entre elas.
        y-=9.2*g(x/44)*g((z-86)/66)*suave(.3,.87,f)
        anel=hypot(abs(x)-125,(z-79)*.92)
        y-=(10*g((anel-95)/20)-12*g(anel/87))*suave(.12,.55,f)
        h+=14*relevo
        orbita=g((abs(x)-134)/88)*g((z-162)/70)*suave(.04,.57,f)
        y-=23*orbita
        # Recuar a órbita sob o arco para a pálpebra encostar na aresta.
        y+=13*g((x-95)/65)*g((z-145)/45)*suave(.15,.63,f)
        h+=10*orbita
    d=((abs(x)-34)/6)**2+((h-3)/8)**2
    if f>0:y+=9*exp(-1.3*d)-2.7*g((sqrt(d)-1.15)/.55)
    # Escamas labiais. A ondulação transversal termina antes dos cantos.
    fase=9.7*a+.026*sin(30*a)
    alto=g((z+31)/6.96)*suave(.88,.42,ang)
    placa=alto*(3.7-2.9*(.5+.5*cos(tau*fase))**6)
    x+=sin(a)*placa
    y-=f*placa
    h+=.31*placa
    # A ponta do focinho descreve a inclinação da pose de referência.
    # A boca e a zona das narinas usam o mesmo campo de deslocamento.
    frente=suave(.06,.85,f)
    nariz=g((x-4)/78)*g((h-2)/42)*frente
    x+=28*suave(117,40,abs(x-2))*g((h-2)/51)*frente
    y-=11*nariz
    h+=19.6*nariz
    labial=g((z+45)/43)*suave(1.41,.77,ang)
    h+=(3+11.*suave(-.34,.51,a)+6.2*suave(.37,.73,a))*labial
    h+=7*g((a-.81)/.065)*g((z+40)/16)
    # O maxilar recua sob a bochecha. O papo projeta-se à frente do pescoço.
    queixo=suave(-44,-171,z)
    x-=11*queixo+20*suave(.51,1.10,a)*g((z+87)/86)
    y-=6*queixo*max(0,f)
    h+=10*queixo+14*g((a-.91)/.64)*g((z+108)/62)
    return V((x,y,h))
def pintar_face(a,z,p):
    x,y,h=p
    c=mistura(VERDE,'41a322',suave(58,210,h))
    c=mistura(c,'bfd622',g(x/124)*g((z+3)/104)*max(0,cos(a)))
    c=mistura(c,'dedb43',suave(-15,-40,z)*suave(1.39,.61,abs(a)))
    c=mistura(c,'bec964',suave(-39,-67,z)*suave(2.15,1.0,abs(a)))
    c=mistura(c,'93c034',suave(-43,-93,z)*suave(-.54,-1.3,a))
    c=mistura(c,'dfde50',g((z+31)/10)*suave(.95,.08,abs(a)))
    c=mistura(c,'c89442',g((z+40)/2.3)*suave(1.19,.99,abs(a))*suave(.87,.73,a))
    if cos(a)>0:c=mistura(c,'925a1f',suave(1.12,.47,hypot((abs(sin(a)*234)-34)/6.1,(z-3)/8.2)))
    c=mistura(c,'609a20',.31*g((abs(x)-141)/81)*g((z+19)/21)*max(0,cos(a)))
    return c*(.974+.026*cos(3*a+z*.05)*sin(x*.069))
# Mais anéis na boca, no nariz e nas bochechas.
secoes=[]
for j in range(len(PERFIL)-1):
    for i in range(6):secoes.append(interpolar(PERFIL,j+i/6))
secoes.append(PERFIL[-1])
pts=[];cs=[];n=480
for q in secoes:
    for i in range(n):
        a=tau*(i/n-.5);a=a*.65+.35*a*abs(a)/pi
        p=face(a,*q);pts.append(p);cs.append(pintar_face(a,q[0],p))
malha('Cabeça  •  focinho, narinas e papo',pts,faces_aneis(n,len(secoes)),pele,cab,rosto,1,cs)
linha=[]
for i in range(93):
    a=-1.22+2.05*i/92;p=face(a,*PERFIL[8]);p+=V((sin(a),-cos(a),0))*1.05
    linha.append((*p,.57*suave(0,6,min(i,92-i))+.035))
linha_boca=tubo('Boca  •  linha de expressão',linha,labio,None,n=8,k=1)
for s in [-1,1]:
    for a,z,r in [(.214,11.45,2.6),(.243,11.81,2.14),(.19,12.01,2.8),(.246,12.16,1.47)]:
        p=face(s*a,*interpolar(PERFIL,z))
        oval('Sarda',p,(r,r*.65,r*1.18),fina,'a98521',n=8)
def espinho(nome,base,direcao,h,r,pai,col):
    d=V(direcao).normalized();p=V(base)
    return tubo(nome,[(*(p+d*(h*q)+V((0,h*.26*q*q,0))),r*u,r*u*1.12) for q,u in [(-.65,.96),(-.11,1.14),(.28,.96),(.76,.38),(.96,.17),(1,.04)]],pele,lambda t,a:mistura('80b92d','e1db4a',t*t),pai,col,n=10,k=1,eixo=(1,0,0))
# A coroa é um casco contínuo, com base larga na testa. Cada estação
# marca o centro, a largura da base, a altura da aba e a da escama.
# A linha dorsal se curva para o lado da nuca, como na pose de referência.
casco=[
    (  8,-178,133, 31, 48, 0),
    (  9,-173,163, 50, 59, 3),
    (  5,-160,188, 69, 75, 9),
    ( -1,-143,211, 83, 83,13),
    ( -7,-122,232, 98, 97,15),
    (-12, -94,248,113,108,16),
    (-17, -62,260,133,120,17),
    (-21, -25,269,153,130,17),
    (-26,  10,274,154,145,17),
    (-32,  42,275,150,152,17),
    (-38,  74,274,143,160,17),
    (-44, 102,268,132,165,16),
    (-51, 125,259,123,162,15),
    (-57, 144,249,111,166,15),
    (-63, 159,236,101,165,14),
    (-65, 170,219, 90,162,13),
    (-62, 177,197, 80,154,10),
    (-54, 181,168, 70,133, 6),
    (-45, 183,130, 56,111, 3),
    (-36, 178, 76, 38, 69, 0)]
# Seção do casco, da crista central até a parte embutida no crânio.
flanco=[(0,0),(.035,.008),(.083,.026),(.14,.058),(.24,.108),
        (.39,.192),(.55,.305),(.72,.45),(.86,.609),(.96,.766),(1,.91),(.93,1.04),(.61,1.13)]
perfil_coroa=[(-u,d) for u,d in reversed(flanco[1:])]+flanco
pts=[];cs=[];passos=12
linhas=amostra(casco,passos)
for i,(x,y,z,l,h,altura) in enumerate(linhas):
    t=i/passos
    fase=t+.037*sin(3.48*t)
    escama=(.5+.5*cos(tau*fase))**.67
    for u,d in perfil_coroa:
        peso=g(u/.157)
        alto=altura*peso*(.32+.415*escama)
        # A base acompanha o eixo do pescoço enquanto o topo se inclina.
        px=x*(1-.64*d)+u*l
        py=y-min(53,max(0,y-92)*.65)*d
        pz=z-h*d+alto
        pts.append((px,py,pz))
        verde=mistura('328726','72b61c',suave(.07,.93,abs(u)))
        faixa=suave(.21,.04,abs(u))*suave(0,2,t)
        cs.append(mistura(verde,'bbd02c',faixa*(.14+.42*escama)))
malha('Crista  •  coroa',pts,faces_aneis(len(perfil_coroa),len(linhas)),pele,cab,rosto,1,cs)

# Um único par de controles de expressão no Blender. Na exportação,
# os mesmos deslocamentos são calculados na malha simplificada do GLB.
for nome in ('Curioso','Sorriso'):
    cab[nome]=0.
    cab.id_properties_ui(nome).update(min=0.,max=1.)

def acionar(chave,formula,**fontes):
    driver=chave.driver_add('value').driver
    driver.type='SCRIPTED'
    for nome,prop in fontes.items():
        var=driver.variables.new();var.type='SINGLE_PROP';var.name=nome
        var.targets[0].id=cab
        var.targets[0].data_path='["'+prop+'"]'
    driver.expression=formula

def expressoes_rosto():
    # O mesmo campo de deslocamento move a pele e a linha da boca.
    # O arco sobe na curiosidade, o sorriso ergue mais o canto esquerdo.
    import numpy as np
    for o in (cabeca_viva,linha_boca):
        o.shape_key_add(name='Base')
        co=np.empty(len(o.data.vertices)*3,dtype=np.float32)
        o.data.vertices.foreach_get('co',co)
        pos=co.reshape((-1,3))/ESCALA
        x,y,z=pos.T
        def zona(p,centro,largura):
            return np.exp(-((p-centro)/largura)**2)
        frente=np.clip((-y-15)/93,0,1)
        canto=(zona(x,-195,77)+.8*zona(x,178,71))*frente
        bochecha=canto*zona(z,-51,57)
        sorriso=pos.copy()
        sorriso[:,2]+=31*bochecha-6*frente*zona(x,0,90)*zona(z,-42,62)
        sorriso[:,0]+=np.sign(x)*4*bochecha
        sorriso[:,1]-=4*canto*zona(z,-37,44)
        k=o.shape_key_add(name='Sorriso',from_mix=False)
        k.data.foreach_set('co',(sorriso*ESCALA).ravel())
        if MODO!='glb':acionar(k,'s',s='Sorriso')
        if o==linha_boca:continue
        arco=frente*zona(abs(x),128,92)*zona(z,173,65)
        curioso=pos.copy()
        curioso[:,2]+=arco*np.where(x>0,10,11)
        curioso[:,1]-=5*arco
        curioso[:,1]+=frente*8*zona(x,88,60)*zona(z,140,37)
        k=o.shape_key_add(name='Curioso',from_mix=False)
        k.data.foreach_set('co',(curioso*ESCALA).ravel())
        if MODO!='glb':acionar(k,'c',c='Curioso')

# Olhos. Globo completo e íris radial, duas pálpebras em cada órbita.
for s,lado in [(-1,'E'),(1,'D')]:
    chave_piscar='Piscar.'+lado
    cab[chave_piscar]=0.0
    cab.id_properties_ui(chave_piscar).update(min=0.,max=1.,description='0 = expressão de referência, 1 = fechado')
    # No quadro de referência de 840 px, o centro da pupila à esquerda
    # está perto de (273, 324), o da direita perto de (535, 258).
    centro=V((-124 if s<0 else 125,-135 if s<0 else -125,74 if s<0 else 83))
    giro=Matrix.Rotation(s*radians(33),3,'Z')
    def orb(p):return centro+giro@V(p)
    mira=controle('Olhar.'+lado,centro,cab,olhos,(4 if s<0 else 3,0,11.35 if s<0 else 29.85),70)
    R=87.5
    # Ângulo polar, pigmento e contraste das fibras. O anel escuro
    # separa a íris oliva da esclera marfim. A córnea tem abaulamento
    # concentrado sobre a pupila e perde altura antes da borda da íris.
    def cornea(lat):
        return 1.05*suave(.562,.0,lat)
    faixas=[(.004,'090706',0),(.068,'080605',0),(.114,'080605',0),(.165,'080605',0),
            (.211,'080705',0),(.26,'090704',0),(.316,'0a0906',0),(.35,'0b0907',0),
            (.37,'140f0b',0),(.378,'30210f',.10),(.39,'454027',.32),
            (.43,'595837',.57),(.477,'6b744c',.73),(.512,'697f56',.69),
            (.545,'50662f',.48),(.568,'43531d',.24),(.577,'383917',.14),
            (.584,'3e401d',.06),(.592,'d5c492',0),(.637,'f7e6be',0),
            (.79,'fff1cf',0),(1.,'fff0cc',0),(1.24,'efe0bd',0),(1.56,'dfcd9f',0),
            (1.90,'d8c696',0),(2.33,'d8c696',0),(2.7,'d8c696',0),(3.137,'d8c696',0)]
    n=192;pts=[];cs=[]
    fibras=[random.uniform(-.83,1.12) for _ in range(n)]
    for lat,c,luz in faixas:
        # O olho mais distante fica em escorço. A redução gradual do
        # diâmetro da íris deixa a borda de marfim visível junto à têmpora.
        if s>0:lat*=1-.153*suave(1.05,.60,lat)
        for i in range(n):
            a=tau*i/n
            # As íris são um pouco mais altas do que largas na referência.
            fator=1.065 if s<0 else .923
            angulo=lat*(1+suave(.99,.59,lat)*(.058*sin(a)**2+(fator-1)*cos(a)**2))
            pts.append((R*sin(angulo)*cos(a),-R*cos(angulo)-cornea(angulo),R*sin(angulo)*sin(a)))
            fibra=.83*fibras[i]+.27*sin(31*a+lat*28)+.26*cos(73*a-43*lat)
            cor_iris=rgb(c)*(1+luz*.58*fibra)
            # Faixa de luz âmbar na metade inferior e reflexo frio no alto.
            # As margens curvas acompanham a convexidade da córnea.
            horizontal,vertical=cos(a)*lat,sin(a)*lat
            raio_iris=1 if s<0 else .849
            u,v=horizontal/raio_iris,vertical/raio_iris
            if s>0:
                mel=suave(.355,.43,lat/raio_iris)*suave(.59,.54,lat/raio_iris)
                cor_iris=mistura(cor_iris,rgb('805827')*(1+.41*fibra),.54*mel)
            disco=suave(.38,.328,lat/raio_iris)
            horizonte=v+.025-.063*u+.39*u*u+.07*g((u+.035)/.082)
            piso_refletido=suave(.02,-.034,horizonte)*suave(.066,.137,hypot(u,v))
            cor_iris=mistura(cor_iris,'513113',disco*.31*piso_refletido)
            ceu=suave(.085,.245,v)*(.34+.66*g((u+.156)/.155))
            cor_iris=mistura(cor_iris,'2a4862',disco*.19*ceu)
            recorte=g((v-.18+.78*(u+.06)**2)/.031)*g((u+.20)/.115)
            cs.append(mistura(cor_iris,'89603a',disco*.21*recorte))
    malha('Globo e íris.'+lado,pts,faces_aneis(n,len(faixas)),olho,mira,olhos,1,cs)
    # Duas fontes, com tamanhos aparentes diferentes em cada olho.
    # A malha fica rente à córnea para desaparecer sob a pálpebra.
    reflexos=([(-30.6,22.4,6.65,6.55,1.38,ponto),(11.5,23.0,1.95,1.98,.36,janela)]
               if s<0 else [(-21.4,17.6,4.28,3.51,-.32,ponto),(5.23,22.65,4.92,3.75,-1.99,janela)])
    for dx,dz,rx,rz,inclinacao,mat in reflexos:
        reflexo=[];tons=[]
        aneis=(.09,.43,.73,.89,1.)
        for escala in aneis:
            for j in range(16):
                a=tau*j/16
                k=escala*(1+.045*sin(3*a+.5))
                x=dx+k*(rx*cos(a)+inclinacao*sin(a))
                z=dz+k*rz*sin(a)
                y=-sqrt(R*R-x*x-z*z)-cornea(asin(hypot(x,z)/R))
                reflexo.append((x,y-.52+.11*escala,z))
                if mat==ponto:
                    tom=mistura('0a2433','2d7194',suave(1.02,.56,escala)*(.92+.08*sin(a)*escala))
                else:
                    tom=mistura('6b401e','fff1c7',suave(1.,.40,escala))
                tons.append(tom)
        faces=faces_aneis(16,len(aneis),tampas=False)+[tuple(range(16))]
        malha('Brilho.'+lado,reflexo,faces,mat,mira,olhos,1,tons)
    for cima in [True,False]:
        # distância angular da borda, espessura, pigmento
        perf=[(-.005,86.25,'7b991a'),(-.012,88.4,'739718'),(.008,90.1,'abc529'),(.036,90.6,'afd12c'),(.066,90,'92b51a'),(.09,90.6,'8cb91e'),(.155,91.6,'8bb91e'),(.23,92.5,'94c526'),(.29,92.6,'a1cb23'),(.325,91.8,'799b1c'),(.36,93.5,'9bc522'),(.46,95,'92be20'),(.56,93.1,'7aaf1a'),(.60,96,'8ac025'),(.69,96,'8ac025'),(.73,94.8,'78ab19'),(.81,96,'85bc20'),(.95,97,'87b821'),(1.16,96,'81b420'),(1.4,94,'78af22'),(1.65,92,'78af22'),(1.96,89,'75a421'),(2.35,91,'71a718'),(2.73,89,'71a718'),(3.11,88,'71a718')]
        perfil_inferior=perf[:6]+[
            (.145,91.5,'94bd1d'),(.205,92.3,'a5ca23'),(.245,93.5,'adcc26'),
            (.292,93.8,'97be1c'),(.335,92.7,'7aa411'),(.38,93.8,'8fbb1b'),
            (.46,95.4,'a3cb1e'),(.504,96.1,'acd125'),(.565,95.3,'8eb819'),
            (.605,94.1,'7da315'),(.65,95.7,'89b51c'),(.75,97,'99c220'),
            (.86,96,'82ae17'),(1.04,94,'72a51b')]+perf[20:]
        n=55;pts=[];cs=[]
        # Fases negativas abrem o olho, positivas fecham até o contato.
        etapas={fase:[] for fase in (1,2,3,-1,-2)}
        for j,(dist,r,c) in enumerate(perf):
            if cima and .09<dist<1.16:
                r=90.6+6.2*suave(.04,.91,dist)
                c='94c526'
            if not cima and s>0:
                # Anéis de suporte das duas dobras. Cada fileira segue uma
                # curva completa, inclusive quando o olho se abre ou fecha.
                dist,r,c=perfil_inferior[j]
            for i in range(n):
                a=(i/(n-1)-.5)*(pi-.012)
                x=sin(a);u=cos(a)
                # Ajuste da linha de repouso em ângulo sobre o globo.
                # Na esquerda a borda fica quase plana sobre a íris.
                # Na direita o canto interno desce e a dobra externa sobe.
                if s<0:
                    superior=.431+.003*x-.009*x*x+.04*x**3-.182*min(0,x)**4
                    inferior=-.885+.065*x-.089*x*x-.026*x**3
                else:
                    superior=.252+.14*x-.035*x*x+.022*x**3+.30*min(0,x)**5
                    inferior=-.422+.069*x-.066*min(0,x)**2
                    # As duas margens se encontram no canto do focinho.
                    # A borda inferior vira de uma vez, sem um trecho plano
                    # seguido por outra descida sob a íris.
                    # Interpolar pelo ângulo do meridiano. Junto ao nariz,
                    # x varia muito pouco entre duas colunas da malha.
                    meridiano=a+pi/2
                    canto=max(0.,(.74-meridiano)/.38)**2
                    inferior=min(.32,inferior+.416*canto)
                    superior=max(inferior+.002,superior)
                b=superior if cima else inferior
                def ponto_lid(fase):
                    if fase<0:
                        aberto=(.904-.079*x*x if cima else min(inferior-.055,-.837+.03*x*x))
                        lat=b+(aberto-b)*(-fase/2)
                    else:
                        lat=b+(-.12-.16*u-b)*(fase/3)
                    d=dist
                    if not cima and s>0 and dist>0:
                        d*=1+(.55*(x+.23)-.14*(x+.23)**2)*suave(.06,.27,dist)*suave(1.43,.71,dist)
                    lat+=(1 if cima else -1)*d*(1-(lat if cima else -lat)/3.11)
                    # As dobras inferiores abraçam a maçã do rosto e
                    # ficam mais rasas perto dos dois cantos do olho.
                    if cima:
                        espessura=.85*u*g((dist-.035)/.036)
                        if s>0 and fase<0:
                            espessura+=(-fase)*2.1*u*g((dist-.36)/.28)
                    elif s<0:
                        # Ao sorrir, a bochecha recolhe a dobra para dentro
                        # da órbita e deixa livre a curva da boca.
                        recolher=(1.,.62,.76,.85)[max(0,fase)]
                        espessura=u*recolher*(25.*g((dist-.58)/.32)+9.2*g((dist-.36)/.18))
                    else:
                        # O volume se desfaz nos cantos, sem interromper a borda.
                        peso=u*suave(-.98,-.47,x)
                        espessura=peso*(6.1*g((dist-.68)/.44)+1.35*g((dist-.247)/.074)
                                        +1.8*g((dist-.48)/.084))
                    if not cima and fase==3:
                        # O lábio interno se acomoda no mesmo raio da margem
                        # superior no fechamento. Preservar as dobras externas.
                        contato=.85*u*g((dist-.035)/.036)
                        espessura=contato+(espessura-contato)*suave(.0,.13,dist)
                    return orb((x*r,-(r+espessura)*u*cos(lat), (r+espessura)*u*sin(lat)))
                pts.append(ponto_lid(0))
                for fase,alvo in etapas.items():
                    alvo.append(ponto_lid(fase))
                tom=mistura(c,'89bc14',.66 if cima and j>4 else 0)
                if cima and j<5:tom=mistura(tom,'5a700d',(.80,.70,.60,.50,.18)[j])
                cs.append(tom)
        o=malha(('Pálpebra superior.' if cima else 'Pálpebra inferior.')+lado,pts,faces_aneis(n,len(perf),False,False),fina,cab,olhos,1,cs)
        o.shape_key_add(name='Base')
        for fase,alvo in etapas.items():
            nome=('Piscar' if fase>0 else 'Abrir')+str(abs(fase))
            k=o.shape_key_add(name=nome,from_mix=False)
            for d,p in zip(k.data,alvo):d.co=p*ESCALA
            # As pálpebras percorrem o globo por etapas também durante
            # a piscada curiosa. O sorriso comprime a borda inferior.
            inicio='-2*c' if cima else '1.02*s-2*c'
            passo=f'3*f+(1-f)*({inicio})'
            acionar(k,f'max(0,1-abs({passo}-({fase})))',f=chave_piscar,c='Curioso',s='Sorriso')
    # A linha de cada crista começa acima da narina. Os pontos são
    # (distância à linha média, profundidade, altura, meia largura,
    # inclinação lateral, inclinação vertical, altura das escamas).
    # Uma seção assimétrica se abre até a testa e fecha junto à pálpebra.
    # Não há uma segunda fileira entre a pálpebra e a linha dentada.
    crista=[
        (34,-211,  4, 3, .00,.00,0),
        (34,-216, 20, 9, .00,.00,0),
        (34,-215, 42,16, .00,.00,0),
        (34,-211, 63,18, .00,.00,1),
        (35,-211, 84,18, .00,.00,4),
        (40,-213,107,19, .02,.12,6),
        (49,-215,129,20, .04,.24,8),
        (63,-215,149,21, .10,.34,9),
        (81,-217,167,22, .15,.42,10),
        (102,-211,178,22,.24,.49,12),
        (125,-203,185,22,.35,.53,13),
        (148,-187,185,22,.44,.52,12),
        (166,-169,178,21,.54,.45,10),
        (182,-148,164,19,.66,.35,8),
        (193,-121,147,17,.74,.22,6),
        (201, -98,125,13,.82,.13,4),
        (206, -74,101,10,.91,.00,1),
        (206, -66, 83, 3,.94,.00,0)]
    if s>0:
        crista=[(x+4*suave(36,94,h),y+6*suave(108,180,h),h+11*suave(25,168,h),l,u,v,d)
                for x,y,h,l,u,v,d in crista]
    # A parte funda dessa seção fica dentro do crânio. O remalhe
    # incorpora o relevo e a pele em uma única superfície contínua.
    perfil=[(-.30,-3.4),(-.78,-2.3),(-1.04,-1.5),(-1.00,-.92),
            (-.88,-.48),(-.68,-.21),(-.39,-.06),(-.15,-.008),
            (.02,0),(.18,-.018),(.4,-.090),(.71,-.337),
            (1.14,-.93),(1.63,-1.75),(1.85,-2.2),(1.5,-2.82),(.75,-3.45)]
    passos=12
    caminho=amostra(crista,passos)
    pts=[];cs=[]
    for i,q in enumerate(caminho):
        t=i/passos
        centro=V(q[:3])
        largura,ux,uz,altura=q[3:]
        # O arco é a continuação das laterais do focinho. Perto da
        # pálpebra a face interna é estreita e a base se abre na testa.
        raiz_arco=suave(5.1,0,t)
        centro.x+=s*24*raiz_arco
        centro.z+=15*raiz_arco
        topo=suave(4,8,t)*suave(16,13,t)
        centro.y+=(3.6 if s<0 else -.85)*topo
        centro.z+=topo*(2 if s<0 else 1.3)
        largura*=1-topo*(.20 if s<0 else .18)
        centro.x+=3.*topo if s>0 else 0
        tangente=(V(caminho[min(i+1,len(caminho)-1)][:3])-V(caminho[max(0,i-1)][:3])).normalized()
        frente=V((ux,-sqrt(1-ux*ux),uz)).normalized()
        testa=frente.cross(tangente).normalized()
        frente=tangente.cross(testa).normalized()
        # A ondulação se concentra na aresta superior. O lado da
        # pálpebra é liso, inclusive entre dois dentes consecutivos.
        fase=t*1.21+.051*sin(2.31*t)
        ciclo=fase-floor(fase)
        # O perfil abaulado deixa o topo largo e o intervalo curto.
        onda=.5-.5*cos(tau*ciclo)
        pico=.16+.84*onda*(1.68-.68*onda)
        for v,recuo in perfil:
            cume=g((v-.52)/.81)
            dente=altura*pico*cume*(.70+.045*sin(3.53*t))
            p=centro+testa*(v*largura+.65*dente)+frente*(recuo*largura+.53*dente)
            pts.append((s*p.x,p.y,p.z))
            cor_base=mistura('aaca1c','70b323',suave(20,170,centro.z))
            brilho=suave(30,125,centro.z)*g(v/.84)
            tom=mistura(cor_base,'bfd728',brilho*(.36+.55*pico))
            cs.append(mistura(tom,'e5df51',lim(dente/25)))
    malha('Supercílio.'+lado,pts,faces_aneis(len(perfil),len(caminho)),pele,cab,rosto,1,cs)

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

# Base da V3. Cada grupo é esculpido nas coordenadas do seu controle.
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
    ('Cabeça  •','Supercílio.','Crista  •'),2.16,4)
# Recolocar as sardas sobre a superfície definitiva do focinho.
m=cabeca_viva.data
superficie=BVHTree.FromPolygons([v.co for v in m.vertices],[p.vertices[:] for p in m.polygons])
for o in rosto.objects:
    if not o.name.startswith('Sarda'):continue
    centro=sum((v.co for v in o.data.vertices),V())/len(o.data.vertices)
    encontro=superficie.ray_cast(V((centro.x,-1.3,centro.z)),V((0,1,0)))[0]
    if encontro is not None:
        for v in o.data.vertices:v.co.y+=encontro.y-centro.y
del superficie
if MODO!='glb':
    # Atenua a textura sobre o relevo liso das escamas do arco.
    mascara=m.attributes.new('Arcos','FLOAT','POINT')
    for v,d in zip(m.vertices,mascara.data):
        x,y,z=v.co/ESCALA
        curva=hypot(abs(x)-124,(z-80)*.89)
        arco=g((curva-93)/39)*suave(25,102,z)*suave(-73,-145,y)
        topo=suave(164,254,z)*g((x+20+y*.17)/75)
        labios=g((z+19)/14)*suave(-125,-196,y)
        queixo=suave(-29,-78,z)
        d.value=max(.78*arco,.53*topo,.97*labios,.79*queixo)
    nos=pele.node_tree.nodes
    ligar=pele.node_tree.links.new
    peso=nos.new('ShaderNodeAttribute');peso.attribute_name='Arcos';peso.location=(-205,-335)
    escala=nos.new('ShaderNodeMath');escala.operation='MULTIPLY_ADD';escala.location=(45,-335)
    escala.inputs[1].default_value=-.355;escala.inputs[2].default_value=.428
    ligar(peso.outputs['Fac'],escala.inputs[0])
    ligar(escala.outputs[0],next(n for n in nos if n.type=='BUMP').inputs['Strength'])
    expressoes_rosto()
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
fundo=cena.world.node_tree.nodes.get('Background');fundo.inputs[0].default_value=(.75,.92,.90,1);fundo.inputs[1].default_value=.205
def orientar(o,destino):
    o.rotation_euler=(V(destino)-o.location).to_track_quat('-Z','Y').to_euler()
def luz(nome,loc,potencia,tamanho,c):
    l=bpy.data.lights.new(nome,'AREA');l.energy=potencia;l.shape='DISK';l.size=tamanho;l.color=rgb(c)
    o=bpy.data.objects.new(nome,l);estudio.objects.link(o);o.location=loc;orientar(o,(0,0,1.25))
luz('Sol  •  principal',(4.4,-2.1,4.24),639,1.16,'fff2bf')
luz('Recorte  •  nuca',(-3.2,2.2,3.5),204,1.55,'ffdb80')
luz('Janela  •  frente',(-3.8,-3.8,2.3),77,3.8,'f2fff6')
luz('Luz alta  •  dorso',(1,1.9,5),234,1.95,'fff4bc')
def camera(nome,alvo,giro,altura,largura,distancia=16):
    m=bpy.data.cameras.new(nome);m.type='ORTHO';m.ortho_scale=largura
    o=bpy.data.objects.new(nome,m);estudio.objects.link(o)
    o.location=V(alvo)+Matrix.Rotation(radians(giro),3,'Z')@V((0,-distancia,altura))
    orientar(o,alvo);return o
heroi=camera('01  •  Referência',(-.026,0,1.34),0,1.62,3.36)
vistas=[camera('02  •  Frente',(0,0,1.34),16,1.5,3.85),camera('03  •  Perfil',(0,-.18,1.34),82,1.45,4.00),camera('04  •  Costas',(0,0,1.34),196,2.8,3.85)]
cena.camera=heroi
piso=material('Fundo  •  baunilha','e2d59e',.8)
parede=material('Parede  •  sálvia','a5bd9e',.87)
def painel(nome,vs,mat):
    return malha(nome,vs,[(0,1,2,3)],mat,None,estudio)
chao=painel('Piso',[(-6000,-6000,0),(6000,-6000,0),(6000,6000,0),(-6000,6000,0)],piso)
parede_obj=painel('Fundo',[(-6000,590,0),(6000,590,0),(6000,590,3000),(-6000,590,3000)],parede)
parede_obj.visible_shadow=False
cena.render.engine='CYCLES';cena.cycles.device='CPU';cena.cycles.samples=18;cena.cycles.use_denoising=True
cena.cycles.max_bounces=5;cena.cycles.diffuse_bounces=2
cena.view_settings.exposure=-.45;cena.view_settings.view_transform='AgX'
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
    # Mantém os pivôs, as cinco fases de cada pálpebra e as chaves do rosto.
    # A cena editável em disco continua com as subdivisões e as chaves de forma.
    bpy.context.view_layer.update()
    visiveis=[o for o in bicho.all_objects if o.type=='MESH']
    faixas={'Globo':(192,3,1),
        'Pálpebra':(55,2,2),'Cauda':(24,2,2)}
    reducao={'Dedo':.37,'Garra':.28,'Palma':.4,'Perna':.36,'Sarda':.38,
        'Brilho':.82,'Crista':.47,'Dorso':.38,'Boca':.54}
    for o in visiveis:
        chave=o.name.split(' ')[0].split('.')[0];m=o.data
        o.modifiers.clear()
        if chave in faixas:
            n,du,dv=faixas[chave];h=len(m.vertices)//n
            aberto=chave=='Pálpebra'
            ls=list(range(0,h,dv))
            if ls[-1]!=h-1:ls.append(h-1)
            if aberto:ls=sorted(set(ls).union([1,3,5]))
            colunas=list(range(0,n,du))
            if o.name=='Pálpebra inferior.D':
                # No celular, manter os dois vincos e a curva do canto nasal.
                ls=[0,1,2,3,5,7,8,10,12,13,15,17,19,20,22,24]
                colunas=sorted(set(colunas).union(range(4,14)))
            isel=[j*n+i for j in ls for i in colunas]
            ps=[m.vertices[i].co[:] for i in isel];cs=[m.color_attributes[0].data[i].color[:] for i in isel]
            novo=bpy.data.meshes.new(o.name)
            novo.from_pydata(ps,[],faces_aneis(len(colunas),len(ls),not aberto,not aberto));novo.update()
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
            alvo=20600 if chave=='CabeçaViva' else 15100
            mod=o.modifiers.new('Modelo para celular','DECIMATE')
            mod.ratio=min(1,alvo/sum(len(p.vertices)-2 for p in m.polygons))
            mod.use_collapse_triangulate=True
            bpy.ops.object.modifier_apply(modifier=mod.name)
        elif chave in reducao:
            mod=o.modifiers.new('Redução','DECIMATE');mod.ratio=reducao[chave]
            bpy.context.view_layer.objects.active=o
            bpy.ops.object.modifier_apply(modifier=mod.name)
    # Remover faces duplicadas que o colapso das arestas pode gerar
    # antes de gravar as chaves. Os índices de cada alvo devem coincidir.
    for o in visiveis:
        o.data.validate()
        o.data.update()
    expressoes_rosto()
    cabeca_viva.name='Rosto'
    linha_boca.name='Boca'
    # As peças rígidas de cada controle compartilham uma malha.
    # As peças móveis e os alvos de expressão ficam separados.
    for o in bicho.all_objects:
        if o.type=='EMPTY' and o.name.startswith('Olhar'):
            o.name=o.name.replace('Olhar.','Olhar_')
    for o in visiveis:
        if o.name.startswith('Pálpebra'):
            o.name='Palpebra_'+o.name.split()[1].replace('.','_')

    for m in (pele,fina,olho,unha,ponto,janela):
        # A cor do reflexo segue nos vértices do GLB. A emissão do glTF
        # é uniforme, portanto só a luz ambiente entra como base.
        if m in (ponto,janela):
            bsdf=m.node_tree.nodes.get('Principled BSDF')
            for link in list(bsdf.inputs['Emission Color'].links):m.node_tree.links.remove(link)
            minimo='0b202a' if m==ponto else '966e38'
            bsdf.inputs['Emission Color'].default_value=(*rgb(minimo),1)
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
def posar(nome):
    cab['Curioso']=float(nome=='curioso')
    cab['Sorriso']=float(nome=='sorriso')
    cab.update_tag()
    bpy.context.view_layer.update()

detalhe=camera('05  •  Rosto',(-.366,-.72,1.75),0,1.62,2.32)
# Guardar o ponto local de cada vértice antes das chaves de forma.
if MODO!='glb':
    import numpy as np
    for o in bicho.all_objects:
        if o.type!='MESH' or o.data.materials[0] not in (pele,fina):continue
        malha_pele=o.data
        coords=np.empty(len(malha_pele.vertices)*3,dtype=np.float32)
        malha_pele.vertices.foreach_get('co',coords)
        repouso=malha_pele.attributes.new('Posição da pele','FLOAT_VECTOR','POINT')
        repouso.data.foreach_set('vector',coords)
if MODO=='glb':exportar()
elif MODO=='expressoes':
    tamanho,amostras=850,12
    for nome in ('desconfiado','curioso','sorriso'):
        posar(nome)
        render(nome,detalhe,tamanho,tamanho,amostras)
    posar('desconfiado')
    argila=material('Estudo em argila','bdbbb5',.62)
    for o in bicho.all_objects:
        if o.name.startswith('Brilho'):o.hide_render=True
        if o.type=='MESH':o.data.materials[0]=argila
    render('argila',detalhe,tamanho,tamanho,amostras)
elif MODO=='piscar':
    for j in (0,1,2,3):
        cab['Piscar.E']=cab['Piscar.D']=j/3
        cab.update_tag();bpy.context.view_layer.update()
        render('olhar'+str(j),heroi,460,460,4)
elif MODO=='teste':render('teste',heroi,840,840,5)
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
    guia.write('''PASQUALIN     /     V5 • ESCAMAS E FOCINHO
Blender 5.3.1  •  Todas as malhas e materiais são internos.

F12 renderiza a câmera 01 no Cycles. A vista sólida exibe a pintura
por vértice. A textura fina das escamas aparece no render.
O cenário, as luzes e as câmeras estão ocultos na vista de trabalho.
Para editar o estúdio, mostre a coleção ESTÚDIO pelo Outliner.

Gire Cabeça | inclinar e os controles Olhar.E e Olhar.D no Outliner.
Para fechar um olho, use as propriedades personalizadas da cabeça.
Curioso levanta os arcos e abre os olhos. Sorriso ergue as bochechas
e os cantos da boca. Use cada um de 0 a 1. A câmera 05 mostra o rosto.
Ajuste Piscar.E ou Piscar.D de 0 a 1. Cada controle move as duas
pálpebras de um olho. E e D seguem a vista frontal do observador.
O focinho, as escamas labiais, a coroa e os arcos fazem parte da cabeça.
O material das escamas usa o atributo Posição da pele em repouso.
A mesma curva conduz a pele e o vinco da boca durante o sorriso.
As pálpebras usam três fases de fechamento e duas de abertura. O corpo não tem esqueleto.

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
