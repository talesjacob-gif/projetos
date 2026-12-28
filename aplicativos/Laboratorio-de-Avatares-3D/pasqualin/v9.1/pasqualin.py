"""Pasqualin • V9.1 • Luz do focinho e acabamento da nuca sobre a V9 • Receita autônoma, Blender 5.3.1.
python pasqualin.py [retrato|vistas|piscar|expressoes|galeria|glb] com bpy ou blender -b -P pasqualin.py -- retrato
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
TRONCO=-21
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
cab=controle('Cabeça  |  inclinar',(-93,-238,430.8725),raiz,rosto,(0,INCLINACAO,GIRO),125)
cor=controle('Tronco',(0,0,0),raiz,tronco,(0,0,TRONCO),155)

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
    p.inputs['Specular IOR Level'].default_value=.24 if grao else (.033 if nome.startswith('Olhos') else .32)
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
        if nome=='Escamas  •  limão' and MODO!='glb':
            fluxo=no('Attribute',-1880,60);fluxo.attribute_name='Fluxo'
            soma=no('VectorMath',-1500,65);soma.operation='ADD'
            ligar(origem,soma.inputs[0]);ligar(fluxo.outputs['Vector'],soma.inputs[1])
            origem=soma.outputs[0]
            polido=no('Attribute',-95,1060);polido.attribute_name='Polimento'
            aspereza=no('Math',144,1060);aspereza.operation='MULTIPLY_ADD'
            aspereza.inputs[1].default_value=-.18;aspereza.inputs[2].default_value=rug
            ligar(polido.outputs['Fac'],aspereza.inputs[0])
            ligar(aspereza.outputs[0],p.inputs['Roughness'])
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
            # Sombra curta nos cantos das órbitas, entre os dedos e nas voltas da cauda.
            contato=no('AmbientOcclusion',315,850)
            contato.inputs['Distance'].default_value=.168
            contato.samples=6
            ligar(matiz.outputs[0],contato.inputs['Color'])
            forca_ao=no('MixRGB',547,791)
            forca_ao.inputs[0].default_value=.66
            ligar(matiz.outputs[0],forca_ao.inputs[1])
            ligar(contato.outputs['Color'],forca_ao.inputs[2])
            ligar(forca_ao.outputs[0],p.inputs['Base Color'])
    return m
pele=material('Escamas  •  limão',rug=.37,grao=41,forca=.54)
fina=material('Escamas  •  pequenas',rug=.45,grao=60,forca=.26)
labio=material('Sorriso  •  vinco','8e5b31',.6)
olho=material('Olhos  •  oliva e âmbar',rug=.23,brilho=.014)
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
PERFIL=[(-225,4,-68,-62),(-220,53,-107,-25),(-197,113,-147,37),(-164,169,-166,103),
 (-124,211,-192,148),(-90,229,-208,175),(-61,236,-216,189),(-46,237.1,-218,193),
 (-40,237.25,-218,194),(-32,237.2,-219,195),(-13,236,-215,197),(16,232,-204,197),
 (55,224,-191,191),(103,215,-179,178),(144,195,-157,157),(177,161,-128,128),
 (202,114,-99,94),(215,67,-69,65),(220,25,-32,31),(221,2,-2,2)]
def face(a,z,rx,fr,nu):
    ang=abs(a);f=cos(a);x=rx*sin(a)
    y=(nu+fr-(nu-fr)*f)*.5
    fim=1.50 if a<0 else 1.42
    peso=suave(fim+.035,fim-.105,ang);canto=g((ang-fim+.135)/.145)
    h=z+(-23*suave(0,.95,ang)+3*canto)*g((z+40)/110)
    sulco=(3.3*g((z+40)/2.2)-1.9*g((z+48)/6)-3.8*g((z+31)/8))*peso
    sulco+=2.4*canto*g((z+40)/8)+5.6*g((a-.785)/.063)*g((z+39)/7)
    y+=sulco*f;x-=sulco*sin(a)
    y-=10*g(x/67)*g((z-18)/70)*max(0,f)
    h+=18*g(x/68)*suave(90,220,z)*(.74+.26*g((y-18)/110))
    if f>0:
        # Relevo da testa prolonga a base do supercílio até a ponte do nariz.
        relevo=g((sqrt(x*x+400)-118.7)/88)*g((z-146)/70)*suave(0,.36,f)
        y-=45*relevo+3*g(x/74)*g((z-170)/43)*suave(0,.55,f)
        # Almofada da bochecha, base da órbita e ponte do focinho.
        bochecha=g((abs(x)-156)/62)*g((z+20)/52)*suave(.05,.6,f)
        x+=copysign(6*bochecha,x)
        y-=12*bochecha+7*g(x/85)*g((z-12)/52)*f
        # A ponte une as raízes dos supercílios e amortece a sombra entre elas.
        y-=24*g(x/78)*g((z-86)/85)*suave(.3,.87,f)
        y-=14*g((x-41)/61)*g((z-84)/64)*suave(.35,.7,f)
        h+=4*g((x+111)/97)*g((z-171)/58)*suave(.47,.93,f)
        anel=hypot(abs(x)-125,(z-79)*.92)
        y-=(10*g((anel-95)/20)-12*g(anel/87))*suave(.12,.55,f)
        h+=14*relevo
        orbita=g((abs(x)-134)/88)*g((z-162)/70)*suave(.04,.57,f)
        y-=23*orbita
        # Pequeno recuo para as margens das pálpebras assentarem na bochecha.
        y+=19.6*g((x+122)/86)*g((z+5)/30)*suave(.16,.6,f)
        # Recuar a órbita sob o arco para a pálpebra encostar na aresta.
        y+=26*g((x-95)/65)*g((z-145)/45)*suave(.15,.63,f)
        y+=12*g((x+84)/55)*g((z-133)/29)*suave(.15,.63,f)
        h+=10*orbita
    # Escamas labiais. A ondulação transversal termina antes dos cantos.
    fase=10.95*a+.021*sin(28*a)
    alto=g((z+31)/7.8)*suave(.97,.49,ang)
    placa=alto*(2.52-.24*(.5+.5*cos(tau*fase))**6)
    x+=sin(a)*placa
    y-=f*placa
    h+=.37*placa
    # A ponta do focinho descreve a inclinação da pose de referência.
    # A boca e a zona das narinas usam o mesmo campo de deslocamento.
    frente=suave(.06,.85,f)
    nariz=g((x-4)/78)*g((h-2)/42)*frente
    x+=26.35*suave(118,41,abs(x-2))*g((h-2)/51)*frente
    y-=11*nariz
    h+=21.25*nariz-2.5*g((z+42)/21)*frente+3.65*g((a-.49)/.18)*g((z+43)/21)+1.56*g((a-.25)/.31)*g((z+42)/10)
    labial=g((z+45)/43)*suave(1.41,.77,ang)
    h+=(3+6.1*suave(-.34,.51,a)+3.2*suave(.37,.73,a))*labial
    h+=6.5*g((a-.793)/.047)*g((z+40)/16)
    # O maxilar recua sob a bochecha. O papo projeta-se à frente do pescoço.
    queixo=suave(-44,-171,z)
    x-=31*suave(-94,-225,z)+15*suave(.51,1.10,a)*g((z+87)/86)
    y-=8*queixo*max(0,f)
    x-=6*g((z+89)/49)*suave(-.36,-1.1,a)
    # Dobra entre a mandíbula e o papo.
    vinco=g((x-4-.67*(z+149))/3.6)*g((z+158)/36)*suave(.32,.84,f)
    y+=2.75*vinco
    h+=12.2*queixo+26*g((a-.91)/.64)*g((z+108)/62)
    return V((x,y,h))
def pintar_face(a,z,p):
    x,y,h=p
    c=mistura('90c361','70c94e',suave(58,210,h))
    c=mistura(c,'539a39',.63*suave(1.05,1.92,abs(a)))
    c=mistura(c,'bedf0a',g(x/124)*g((z+3)/104)*max(0,cos(a)))
    c=mistura(c,'e7e540',suave(-10,-40,z)*suave(.9,.39,abs(a)))
    c=mistura(c,'c7c88e',suave(-38,-55,z)*suave(2.15,1.0,abs(a)))
    c=mistura(c,'89b774',suave(-32,-69,z)*suave(-.15,-1.2,a))
    c=mistura(c,'f8eb36',g((z+31)/10)*suave(.86,.42,abs(a)))
    c=mistura(c,'c89442',g((z+40)/2.3)*suave(1.54,1.27,abs(a)))
    c=mistura(c,'80a634',.31*g((abs(x)-141)/81)*g((z+19)/21)*max(0,cos(a)))
    if cos(a)>0:
        vinco=g((x-4-.67*(z+149))/3.)*g((z+158)/33)
        c=mistura(c,'737725',.18*vinco)
    # A cor vai do verde da órbita até o amarelo na margem do focinho.
    c=mistura(c,'feef94',.84*g((z+34)/19)*g((a-.34)/.50))
    c=mistura(c,'4ac451',.58*g((x+72)/68)*g((z-181)/38)*suave(.0,.59,cos(a)))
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
    a=-1.50+2.92*i/92;p=face(a,*PERFIL[8]);p+=V((sin(a),-cos(a),0))*1.37
    linha.append((*p,.57*suave(0,6,min(i,92-i))+.035))
linha_boca=tubo('Boca  •  linha de expressão',linha,labio,None,n=8,k=1)
# As manchas ficam sobre a parte alta das escamas, perto do eixo nasal.
for x,z,r in [(-16.1,96.7,3.75),(-22,75.3,3),(-8.8,62.6,3.48),(-23.2,53,3.93),
              (60,96,1.22),(59,80,1.32),(59,65,1.42),(61,48,1.45)]:
    oval('Sarda',(x,-210,z),(r,r*.54,r*1.11),fina,'ac9121',n=8)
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
    fase=t+.068*sin(3.48*t)+.066*sin(1.24*t)
    escama=(.5+.5*cos(tau*fase))**.86
    for u,d in perfil_coroa:
        peso=g(u/.064)
        alto=altura*peso*(.13+(.91+.14*sin(1.72*t))*escama)
        # A base acompanha o eixo do pescoço enquanto o topo se inclina.
        px=x*(1-.64*d)+u*l*(1+.28*suave(8,3,t))-17*suave(9,15,t)+1.4*g((t-8)/2.35)+2.1*g((t-3)/1.8)
        px+=4*suave(5,1,t)*(1-d)
        py=y-15*suave(6,1,t)*(1-d)-min(53,max(0,y-92)*.65)*d
        pz=z-h*d+alto+2.5*suave(3,8,t)-3.3*g((t-7.5)/2.5)+1.3*g((t-11)/1.95)
        pts.append((px,py,pz))
        verde=mistura('55c96a','8ccc40',suave(.09,.635,abs(u)))
        faixa=suave(.134,.016,abs(u))*suave(0,2,t)
        crista=mistura(verde,'eed932',faixa*(.14+.65*escama))
        ponta=suave(5.4,1.4,t)*suave(.19,.0,abs(u))
        crista=mistura(crista,'9acd2c',ponta)
        cs.append(mistura(crista,'76c83e',.89*suave(1.36,.22,t)))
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
        curioso[:,2]+=arco*np.where(x>0,7.5,9)
        curioso[:,1]-=5*arco
        curioso[:,1]+=frente*(13*zona(x,88,60)+6*zona(x,-106,65))*zona(z,140,37)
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
    def lateral(p):
        # A têmpora se alarga sob o canto externo. A mesma deformação
        # alcança a esclera e os dois bordos ao longo de toda a piscada.
        if s<0:
            peso=suave(-26,-77,p.x)*suave(-2,-32,p.z)
            p.x-=6.25*peso
            p.z-=2.77*peso
        return p
    def orb(p):return centro+giro@lateral(V(p))
    mira=controle('Olhar.'+lado,centro,cab,olhos,(1. if s<0 else 2.05,0,9.60 if s<0 else 28.45),70)
    relativo=giro.transposed()@mira.rotation_euler.to_matrix()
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
            (.584,'3e401d',.06),(.592,'d5c492',0),(.637,'f9e9d4',0),
            (.79,'fff0d4',0),(1.,'fff0d4',0),(1.24,'f3e4cc',0),(1.56,'dfcd9f',0),
            (1.90,'d8c696',0),(2.33,'d8c696',0),(2.7,'d8c696',0),(3.137,'d8c696',0)]
    n=192;pts=[];cs=[]
    fibras=[random.uniform(-.83,1.12) for _ in range(n)]
    for lat,c,luz in faixas:
        # O olho mais distante fica em escorço. A redução gradual do
        # diâmetro da íris deixa a borda de marfim visível junto à têmpora.
        if s>0:lat*=1-.204*suave(1.05,.60,lat)
        for i in range(n):
            a=tau*i/n
            # As íris são um pouco mais altas do que largas na referência.
            fator=1.062 if s<0 else .839
            angulo=lat*(1+suave(.99,.59,lat)*(.197*sin(a)**2+(fator-1)*cos(a)**2))
            if s>0:
                # A faixa âmbar afina no lado nasal da íris em escorço.
                angulo*=1-.087*suave(.2,.53,lat)*suave(.94,.65,lat)*suave(.08,-.91,cos(a))
            globo=V((R*sin(angulo)*cos(a),-R*cos(angulo)-cornea(angulo),R*sin(angulo)*sin(a)))
            pts.append(relativo.transposed()@lateral(relativo@globo))
            fibra=.83*fibras[i]+.27*sin(31*a+lat*28)+.26*cos(73*a-43*lat)
            cor_iris=rgb(c)*(1+luz*.66*fibra)*(1+.31*luz)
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
            cor_iris=mistura(cor_iris,'251205',disco*.092*piso_refletido)
            ceu=suave(.085,.245,v)*(.34+.66*g((u+.156)/.155))
            cor_iris=mistura(cor_iris,'172435',disco*.19*ceu)
            recorte=g((v-.18+.78*(u+.06)**2)/.031)*g((u+.20)/.115)
            cs.append(mistura(cor_iris,'89603a',disco*.27*recorte))
    malha('Globo e íris.'+lado,pts,faces_aneis(n,len(faixas)),olho,mira,olhos,1,cs)
    # Duas fontes, com tamanhos aparentes diferentes em cada olho.
    # A malha fica rente à córnea para desaparecer sob a pálpebra.
    reflexos=([(-27.85,18.3,5.99,5.98,1.38,ponto),(12.6,18.5,1.77,1.82,.36,janela)]
               if s<0 else [(-19.6,16.10,3.65,3.04,-.32,ponto),(4.23,21.15,4.55,3.25,-1.99,janela)])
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
                    tom=mistura('123047' if s<0 else '0a253b','427f9f' if s<0 else '397baf',suave(1.02,.56,escala)*(.92+.08*sin(a)*escala))
                else:
                    tom=mistura('6b401e','fff1c7',suave(1.,.40,escala))
                tons.append(tom)
        faces=faces_aneis(16,len(aneis),tampas=False)+[tuple(range(16))]
        malha('Brilho.'+lado,reflexo,faces,mat,mira,olhos,1,tons)
    for cima in [True,False]:
        # distância angular da borda, espessura, pigmento
        perf=[(-.005,86.25,'7b991a'),(-.012,88.4,'739718'),(.008,90.1,'abc529'),(.036,90.6,'afd12c'),(.066,90,'92b51a'),(.09,90.6,'8cb91e'),(.155,91.6,'8bb91e'),(.23,92.5,'86c111'),(.29,92.6,'a1cb23'),(.325,91.8,'799b1c'),(.36,93.5,'9bc522'),(.46,95,'92be20'),(.56,93.1,'7aaf1a'),(.60,96,'8ac025'),(.69,96,'8ac025'),(.73,94.8,'78ab19'),(.81,96,'85bc20'),(.95,97,'87b821'),(1.16,96,'81b420'),(1.4,94,'78af22'),(1.65,92,'78af22'),(1.96,89,'75a421'),(2.35,91,'71a718'),(2.73,89,'71a718'),(3.11,88,'71a718')]
        perfil_inferior=perf[:6]+[
            (.18,91.8,'83a719'),(.29,92.9,'87a810'),(.34,93.4,'90aa17'),
            (.376,93.96,'b5c720'),(.402,93.6,'74930a'),(.438,93.7,'678912'),
            (.478,94.5,'91ac1a'),(.523,95.43,'b6c51e'),(.544,95.1,'799b0b'),
            (.575,94.9,'6a8b0e'),(.65,95.5,'88a412'),(.75,96,'91b515'),
            (.86,95,'81a815'),(1.04,94,'72a51b')]+perf[20:]
        n=55;pts=[];cs=[]
        # Fases negativas abrem o olho, positivas fecham até o contato.
        etapas={fase:[] for fase in (1,2,3,-1,-2)}
        for j,(dist,r,c) in enumerate(perf):
            if cima and .09<dist<1.16:
                r=91.2+(10.1 if s<0 else 10.35)*suave(.04,.91,dist)
                c='86c111'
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
                    superior=.41+.019*x-.025*x*x+.033*x**3-.107*min(0,x)**4
                    inferior=-.862+.065*x-.082*x*x-.026*x**3-.32*suave(-.22,-.91,x)**1.52
                else:
                    superior=.252+.14*x-.035*x*x+.022*x**3+.30*min(0,x)**5
                    inferior=-.426+.077*x-.130*min(0,x)**2+.026*g((x+.58)/.20)-.040*g((x+.82)/.15)
                    # As duas margens se encontram no canto do focinho.
                    # A borda inferior vira de uma vez, sem um trecho plano
                    # seguido por outra descida sob a íris.
                    # Interpolar pelo ângulo do meridiano. Junto ao nariz,
                    # x varia muito pouco entre duas colunas da malha.
                    meridiano=a+pi/2
                    canto=max(0.,(.72-meridiano)/.38)**2
                    inferior=min(.32,inferior+.36*canto)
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
                        d*=1+(1.10*(x+.34)-1.11*(x+.34)**2+.135)*suave(.06,.27,dist)*suave(1.43,.71,dist)
                    lat+=(1 if cima else -1)*d*(1-(lat if cima else -lat)/3.11)
                    # As dobras inferiores abraçam a maçã do rosto e
                    # ficam mais rasas perto dos dois cantos do olho.
                    if cima:
                        espessura=.85*u*g((dist-.035)/.036)
                        if fase<0:
                            espessura+=(-fase)*(4.1 if s>0 else 2.55)*u*g((dist-.40)/.26)
                    elif s<0:
                        # Ao sorrir, a bochecha recolhe a dobra para dentro
                        # da órbita e deixa livre a curva da boca.
                        recolher=(1.,.61,.76,.85)[max(0,fase)]
                        espessura=u*recolher*((26.5*g((dist-.56)/.297)+7*g((dist-.25)/.22)-2.24*g((dist-.325)/.036))*(1-.2*suave(-.22,-.91,x)))
                    else:
                        # O volume se desfaz nos cantos, sem interromper a borda.
                        peso=u*suave(-.98,-.47,x)
                        espessura=peso*(14.7*g((dist-.70)/.351)+10.2*g((dist-.80)/.17)*g((x+.012)/.365)+.12*g((dist-.374)/.022)
                                        +.24*g((dist-.523)/.022))
                    if not cima and fase==3:
                        # O lábio interno se acomoda no mesmo raio da margem
                        # superior no fechamento. Preservar as dobras externas.
                        contato=.85*u*g((dist-.035)/.036)
                        espessura=contato+(espessura-contato)*suave(.0,.13,dist)
                    return orb((x*r,-(r+espessura)*u*cos(lat), (r+espessura)*u*sin(lat)))
                pts.append(ponto_lid(0))
                for fase,alvo in etapas.items():
                    alvo.append(ponto_lid(fase))
                tom=mistura(c,'7fca09' if s<0 else 'a7b525',.8 if cima and j>4 else 0)
                if not cima and s>0:
                    tom=mistura(tom,'506e00',.71)
                    tom=mistura(tom,'c3d531',.59*g((dist-.025)/.025))
                    tom*=1+.25*suave(.32,.59,dist)+1.32*suave(.52,.74,dist)
                    tom*=1+.68*g((dist-.523)/.016)+.53*g((dist-.376)/.017)
                if not cima and s<0:
                    tom*=.94
                    tom=mistura(tom,'577707',.86*g((dist-.325)/.026))
                    tom=mistura(tom,'95b61c',.85*g((dist-.286)/.031))
                if cima and s<0:tom*=1-.25*suave(.33,.71,dist)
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
        centro.y+=(3. if s<0 else -3.6)*topo
        centro.z+=.7*topo
        largura*=1-topo*(.24 if s<0 else .27)
        if s>0:
            centro.x+=26*g((t-4.7)/2.56)-8.4*topo-10.4*g((t-10.4)/2.3)
            centro.y+=6.1*g((t-7.7)/2.38)-7.1*g((t-4.4)/2.7)
            centro.z+=5.8*g((t-11)/1.75)-4*g((t-8)/1.82)
            largura*=1-.02*g((t-5.5)/2)+.05*g((t-9)/2)
        tangente=(V(caminho[min(i+1,len(caminho)-1)][:3])-V(caminho[max(0,i-1)][:3])).normalized()
        frente=V((ux,-sqrt(1-ux*ux),uz)).normalized()
        testa=frente.cross(tangente).normalized()
        frente=tangente.cross(testa).normalized()
        # A ondulação se concentra na aresta superior. O lado da
        # pálpebra é liso, inclusive entre dois dentes consecutivos.
        fase=t*(1.24 if s>0 else 1.194)+.073*sin(2.31*t)
        ciclo=fase-floor(fase)
        # Aresta mais estreita no alto de cada escama.
        onda=.5-.5*cos(tau*ciclo)
        pico=.06+.94*onda**1.6
        for v,recuo in perfil:
            cume=g((v-.55)/.60)
            dente=altura*pico*cume*(1.25+.13*sin(3.53*t))
            p=centro+testa*(v*largura+.65*dente)+frente*(recuo*largura+.53*dente)
            pts.append((s*p.x,p.y,p.z))
            cor_base=mistura('b2c817','69a715',suave(20,170,centro.z))
            brilho=suave(30,125,centro.z)*g(v/.84)
            tom=mistura(cor_base,'bfd728',brilho*(.04+.39*pico))
            cs.append(mistura(tom,'e5df51',lim(dente/22)))
    malha('Supercílio.'+lado,pts,faces_aneis(len(perfil),len(caminho)),pele,cab,rosto,1,cs)

# Tronco com garganta clara, dorso mais alto na frente e pintas laterais.
dorso=[(-410,13,314,342),(-359,99,212,381),(-242,132,157,426),(-145,141,131,460),
       (-55,158,104,492),(27,162,98,506),(99,155,104,491),(175,135,119,438),
       (239,103,124,354),(286,70,134,276),(318,51,134,232),(341,3,166,189)]
pts=[];cs=[];n=136
linhas=amostra(dorso,12)
for y,rx,baixo,alto in linhas:
    for i in range(n):
        a=tau*i/n;v=cos(a)
        z=(alto+baixo)/2+v*(alto-baixo)/2
        x=rx*sin(a)*(1-.11*v)
        p=(x,y,z);pts.append(p)
        c=mistura('67ad03','9ac609',.5+.25*cos(y*.07+a)+.16*sin(y*.19+5*a))
        c=mistura(c,'6fba19',suave(.54,.99,v))
        c=mistura(c,'cfc886',suave(-.43,-.85,v-.22*suave(0,-190,y)))
        for cy,cz,ry,rz in [(-45,357,11,21),(-13,327,10,17),(20,350,7,13),(48,322,13,23),(93,321,11,17),(108,293,6,13),(141,305,9,18),(158,275,5,10)]:
            d=hypot((y-cy+.32*(z-cz))/ry,(z-cz)/rz)
            c=mistura(c,'fff482',suave(1.14,.78,d))
        cs.append(c*(.69+.08*suave(-145,15,y)))
malha('Corpo  •  ventre e manchas',pts,faces_aneis(n,len(linhas)),pele,cor,tronco,1,cs)
for j in range(26):
    t=2.73+j*.28;y,rx,b,z=interpolar(dorso,t)
    espinho('Dorso  •  %02d'%(j+1),(0,y,z),(0,max(0,(t-4)*.21),1),18-8*(j/25)+2.4*sin(j*2.3),11-j*.13,cor,tronco)
# Raiz no eixo do sacro. O plano oblíquo da espiral deixa ver
# o enrolamento de frente e dos dois lados do corpo.
inicio=V((104,272,193))
cauda=controle('Cauda  |  base',inicio,raiz,tronco,tam=65)
espiral=[(82,223,225,59),(106,267,204,61),(124,308,180,55),
         (150,350,151,47),(195,389,150,40),(240,436,172,32),
         (272,483,212,28),(289,503,248,25)]
# A ponta descreve uma espiral de raio decrescente.
for i in range(32):
    u=i/31
    a=u*tau*1.92
    r=81*(1-u)**1.30+5
    espiral.append((236+.66*r*cos(a),438+.751*r*cos(a),284+r*sin(a),24*(1-u)**.83+1.5))
def tinta_cauda(t,a):
    verde=mistura('418622','8fbb21',.41+.18*sin(t*37)+.32*cos(a))
    verde=mistura(verde,'abcd38',.61*g((t-.31)/.052))
    verde=mistura(verde,'b6cf3b',.54*g((t-.149)/.078))
    return verde*(.88+.135*cos(t*20-.1)+.10*sin(7*a+37*t)+.15*suave(.45,.68,t))
tubo('Cauda  •  espiral',[(*(V(q[:3])-inicio),q[-1]) for q in espiral],pele,tinta_cauda,cauda,tronco,24,4,1)

# Dois grupos oponíveis em cada pata. As anteriores têm três
# dedos mediais e dois laterais. As posteriores invertem a pinça.
juntas=[]
apoios=[]
for lado,s in [('E',-1),('D',1)]:
    for dianteira in (True,False):
        nome=('Dianteira.' if dianteira else 'Traseira.')+lado
        passo=(27 if s<0 else -19) if dianteira else (22 if s<0 else -17)
        if dianteira:
            perfil=[(93,-146,274,32),(125,-139,254,42),(155,-115,225,36),
                    (178,-92,193,32),(187,-83,169,32),(191,-94,150,27),
                    (191,-119,126,32),(189,-150,100,31),(183,-179,65,28),
                    (180,-188,48,23),(180,-196,32,26),(180,-204,19,22)]
        else:
            perfil=[(84,174,252,31),(117,168,226,49),(142,126,195,46),
                    (165,96,163,40),(182,96,145,33),(191,114,131,30),
                    (190,151,110,33),(183,198,76,32),(173,234,54,26),
                    (170,235,44,23),(169,229,30,27),(169,222,19,22)]
        perfil=[(s*x,y+passo*suave(265,80,z),z,r) for x,y,z,r in perfil]
        if dianteira:
            perfil=[(x-(36*s+8)*suave(260,75,z),y+(51 if s<0 else -48)*suave(245,130,z),z,r) for x,y,z,r in perfil]
        else:
            perfil=[(x-(48 if s>0 else -29)*suave(240,80,z),y,z,r) for x,y,z,r in perfil]
        base=V(perfil[0][:3])
        perna=controle(nome,base,cor,patas,tam=47)
        curva=[(*(V((x,y,z))-base),r) for x,y,z,r in perfil]
        tubo('Perna  •  '+nome,curva,pele,lambda t,a:mistura('4d8e0d','80b515',.55+.12*sin(a)+.18*cos(8*t))*(.9+.11*sin(t*pi)),perna,patas,24,4)
        mao=V(curva[-1][:3])
        apoios.append((nome,base+mao))
        juntas.append((*perfil[9][:3],25))
        oval('Palma  •  '+nome,mao,(35,37,21),pele,'82b51b',perna,patas,n=20)
        for lateral,n_dedos in [(False,3 if dianteira else 2),(True,2 if dianteira else 3)]:
            for j in range(n_dedos):
                indice=(5-n_dedos if lateral else 0)+j
                delta=j-(n_dedos-1)*.5
                ang=radians((61 if lateral else -51)+delta*22+(0 if dianteira else 11))
                comprimento=(79 if lateral else 83)-6*abs(delta)
                d=V((s*sin(ang),-cos(ang),0))*comprimento
                arco=V((-s*cos(ang),-sin(ang),0))*(1 if lateral else -1)
                def dedo(t,z,r,h):
                    p=mao+d*t+arco*(7*sin(pi*t))
                    return (p.x,p.y,p.z+z-19,r,h)
                linha=[dedo(.05,19,14,12),dedo(.22,22,17,17),dedo(.47,17,16,16),
                       dedo(.66,13,14,13),dedo(.79,13,12,13),dedo(.92,10,10,10),dedo(1,8,5,5)]
                tubo('Dedo %d  •  '%(indice+1)+nome,linha,pele,lambda t,b:mistura('74a516','acc939',t),
                     perna,patas,14,3,eixo=arco)
                ponta=[dedo(.84,10,3,3),dedo(.94,10,6.8,7.4),dedo(1.02,8,6,6),
                       dedo(1.078,5,3.4,3.8),dedo(1.11,2,.7,.8)]
                tubo('Garra %d  •  '%(indice+1)+nome,ponta,unha,lambda t,b:mistura('ae6423','e6bc55',t),
                     perna,patas,12,2,eixo=arco)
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
    m=o.data
    # O encontro da pata com o corpo pode aprisionar uma pequena cavidade
    # no remalhe. Conservar apenas a superfície ligada ao alto do dorso.
    if pai==cor:
        bm=bmesh.new()
        bm.from_mesh(m)
        fila=[max(bm.verts,key=lambda v:v.co.z)]
        fila[0].tag=True
        for v in fila:
            for e in v.link_edges:
                outro=e.other_vert(v)
                if not outro.tag:
                    outro.tag=True
                    fila.append(outro)
        sobra=[v for v in bm.verts if not v.tag]
        if sobra:
            bmesh.ops.delete(bm,geom=sobra,context='VERTS')
            bm.to_mesh(m)
        bm.free()
    m.validate();m.update()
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
# Suavizar somente a transição entre a coroa e a testa, preservando a crista.
zona_coroa=cabeca_viva.vertex_groups.new(name='Transição da coroa')
for v in m.vertices:
    x,y,z=v.co/ESCALA
    if z<99:continue
    peso=suave(99,172,z)*suave(265,209,z)*(.37+.63*suave(4,32,abs(x+6)))*suave(141,94,abs(x))*(1-.9*suave(38,63,x))
    if peso>.01:zona_coroa.add([v.index],peso,'REPLACE')
alisar=cabeca_viva.modifiers.new('Unir testa e coroa','SMOOTH')
alisar.vertex_group=zona_coroa.name
alisar.factor=.85;alisar.iterations=107
bpy.ops.object.modifier_apply(modifier=alisar.name)
m=cabeca_viva.data
# Desenhar a ponte depois da união mantém a passagem contínua entre
# as duas arcadas. Medidas em coordenadas locais da cabeça em repouso.
def esculpir_ponte(m):
    import numpy as np
    # A borda de cada narina é mais fina que a malha do remesher.
    # Acrescentar geometria nas fossas nasais e nas juntas das placas labiais.
    bm=bmesh.new()
    bm.from_mesh(m)
    for v in bm.verts:
        x,y,z=v.co/ESCALA
        v.tag=y<-199 and ((abs(abs(x-28)-34)<15 and abs(z-22)<16)
                         or (abs(x)<121 and -42<z<-2))
    bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if all(v.tag for v in e.verts)],
                             cuts=2,use_grid_fill=True)
    bm.to_mesh(m)
    bm.free()
    m.update()
    coords=np.empty((len(m.vertices),3),dtype=np.float32)
    tons=np.empty((len(m.vertices),4),dtype=np.float32)
    m.vertices.foreach_get('co',coords.ravel())
    atributo=m.color_attributes['Pigmento']
    atributo.data.foreach_get('color',tons.ravel())
    mascara=(np.abs(coords[:,0])<.49)&(coords[:,1]<-.52)&(coords[:,2]>-.19)
    x,y,z=(coords[mascara]/ESCALA).T
    c=tons[mascara,:3]
    def curva(a,b,v):
        t=np.clip((v-a)/(b-a),0,1)
        return t*t*(3-2*t)
    def gauss(v):return np.exp(-v*v)
    def cor(hexadecimal,peso):
        c[:]+=(np.array(rgb(hexadecimal))-c)*np.clip(peso,0,1)[:,None]
    frente=curva(-140,-191,y)
    ativo=curva(22,71,z)*curva(191,147,z)*frente
    # Duas elevações longitudinais ladeiam uma concavidade suave.
    eixo=-16.5-.058*(z-88)
    proximo=gauss((x-eixo)/24)
    distante=gauss((x-58.5)/15)
    meio=gauss((x-25)/27)
    y-=ativo*(10.7*proximo+8.1*distante-5.4*meio)
    y-=4.6*gauss((x-13)/31)*gauss((z-137)/48)*frente
    y+=1.9*gauss((x-41)/26)*gauss((z-155)/44)*frente
    y-=3.2*gauss((x-14)/27)*gauss((z-54)/35)*frente
    cor('c5df33',.45*ativo*proximo)
    cor('689905',.54*frente*gauss((x+43)/27)*gauss((z-62)/51))
    cor('d6e411',.72*frente*gauss((x-12)/30)*gauss((z-42)/40))
    cor('b4d720',.42*frente*gauss((x-9)/23)*gauss((z-145)/28))
    cor('6aac28',.68*frente*gauss((x-43)/24)*gauss((z-150)/48))
    cor('86b622',.4*frente*gauss((x-29)/17)*gauss((z-77)/32))
    cor('bfdb1e',.54*ativo*distante)
    # Suavização em profundidade. No lado em escorço a união da base
    # do arco ao nariz fica sob luz rasante e precisa de continuidade.
    arestas=np.empty((len(m.edges),2),dtype=np.int32)
    m.edges.foreach_get('vertices',arestas.ravel())
    indices=np.cumsum(mascara)-1
    pares=indices[arestas[np.all(mascara[arestas],axis=1)]]
    i,j=np.concatenate((pares,pares[:,::-1])).T
    peso=frente*(.94*gauss((x-42)/23)*gauss((z-132)/41)
                +.48*gauss((x+14)/28)*gauss((z-98)/42))
    graus=np.maximum(1,np.bincount(i,minlength=len(y)))
    for _ in range(74):
        media=np.bincount(i,weights=y[j],minlength=len(y))/graus
        y+=peso*(media-y)
    cor('3aab42',.70*gauss((x-45)/20)*gauss((z-158)/38)*frente)
    cor('82ae13',.51*gauss((x-38)/15)*gauss((z-81)/29)*frente)
    cor('b1da21',.42*gauss((x-18)/16)*gauss((z-126)/24)*frente)
    y-=3.7*gauss((x-19)/28)*gauss((z-147)/38)*frente
    cor('b9dc39',.41*gauss((x-16)/24)*gauss((z-144)/34)*frente)
    cor('55980b',.63*gauss((x+4)/26)*gauss((z-186)/47)*frente)
    cor('c4dc1d',.49*gauss((x-53)/12)*gauss((z-146)/28)*frente)
    cor('25a444',.42*gauss((x-44)/19)*gauss((z-167)/41)*frente)
    cor('459f27',.47*gauss((x-36)/19)*gauss((z-121)/32)*frente)
    cor('7b9f0c',.50*gauss((x+39)/23)*gauss((z-68)/51)*frente)
    cor('469d1a',.48*gauss((x+1)/35)*gauss((z-165)/23)*frente)
    cor('f4df61',.33*gauss((x+16)/13)*gauss((z-111)/35)*frente)
    cor('b5e555',.57*gauss((x-20)/17)*gauss((z-175)/32)*frente)
    # Pequenas escamas diminuem até as narinas. As duas fileiras
    # têm ritmos distintos e se fundem à pele da ponte.
    for cx,cz,raio,alto in [
            (-36,143,9.6,8.5),(-31,129,8.3,9),(-25,114,7.2,9.4),
            (-21,99,6.6,8.1),(-18,86,5.7,7.6),(-18,73,5.1,6.6),
            (-16,62,4.3,4.1),(-14,50,3.5,3.4),(-12,40,2.8,1.2),
            (56,140,8.8,6.2),(57,121,7.2,6.2),(58,105,6.2,5.5),
            (58,90,5.4,5.5),(57,75,4.4,5.2),(60,62,4.25,5.1),
            (61,50,3.6,4.3),(62,39,2.9,1.9)]:
        d2=((x-cx)/raio)**2+((z-cz)/(raio*1.14))**2
        relevo=np.exp(-1.2*d2)*frente
        y-=alto*relevo
        cor('c6d424',.66*relevo)
    cor('8db413',.48*frente*gauss((x-25)/29)*gauss((z-84)/56))
    cor('cdd615',.42*frente*gauss((x-31)/34)*gauss((z-17)/25))
    cor('e6df32',.49*frente*gauss((x+17)/25)*gauss((z-95)/42))
    # Cavar dois canais de abertura oval. O rebordo e o interior têm
    # inclinações próprias para a luz deslizar pela margem externa.
    for cx,cz,rx,rz in [(-8.46,20.50,5.23,5.93),(57.24,23.8,3.90,5.71)]:
        dx=(x-cx)/rx
        r=np.hypot(dx,(z-cz)/rz)
        fossa=curva(1.09,.65,r)*frente
        borda=gauss((r-1.20)/.34)*frente
        y+=(3.72 if cx<0 else 3.08)*fossa-1.06*borda
        cor('eee63b',.50*borda)
        cor('a38425' if cx<0 else '98791c',curva(1.08,.90,r)*frente)
        cor('856316',curva(.59,.34,r)*frente)
    # Usar a curva da boca para dividir a faixa labial em placas.
    limite=np.array([face(a,*PERFIL[8]) for a in np.linspace(-.7,.79,151)])
    h=z-np.interp(x,limite[:,0],limite[:,2])
    f=(x+.26*h+.19*np.sin(.18*h))/19.1+.064*np.sin(.092*x)
    placa=frente*gauss((h-7)/6.3)*curva(124,97,np.abs(x))
    corte=(.5+.5*np.cos(2*np.pi*f))**28
    y-=placa*(1.52-.58*corte)
    cor('f1db31',.38*placa)
    cor('845519',.33*corte*placa)
    if MODO!='glb':
        # Desviar a malha de coordenadas do material para que as escamas
        # acompanhem a inclinação dos arcos e a descida do focinho.
        fluxo=np.zeros_like(coords)
        faixa=gauss((x-12)/81)*gauss((z-98)/106)*frente*curva(-12,34,z)
        fluxo[mascara,0]=(.39*(z-96)-.14*x)*faixa*ESCALA
        fluxo[mascara,2]=(.18*(x-5)+.08*(z-85))*faixa*ESCALA
        m.attributes.new('Fluxo','FLOAT_VECTOR','POINT').data.foreach_set('vector',fluxo.ravel())
        polimento=np.zeros(len(coords),dtype=np.float32)
        polimento[mascara]=np.maximum(placa,.68*proximo*ativo)
        m.attributes.new('Polimento','FLOAT','POINT').data.foreach_set('value',polimento)
        atributo=m.color_attributes['Pigmento']
    coords[mascara]=np.stack((x,y,z),axis=1)*ESCALA
    tons[mascara,:3]=c
    m.vertices.foreach_set('co',coords.ravel())
    atributo.data.foreach_set('color',tons.ravel())
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    m.update()
esculpir_ponte(m)
superficie=BVHTree.FromPolygons([v.co for v in m.vertices],[p.vertices[:] for p in m.polygons])
for o in rosto.objects:
    if not o.name.startswith('Sarda'):continue
    centro=sum((v.co for v in o.data.vertices),V())/len(o.data.vertices)
    encontro=superficie.ray_cast(V((centro.x,-1.3,centro.z)),V((0,1,0)))[0]
    if encontro is not None:
        for v in o.data.vertices:v.co.y+=encontro.y-centro.y
del superficie
# A linha do focinho avança sobre o papo. Escrever a profundidade
# ao longo do eixo da câmera 01 conserva os marcos da vista do Estúdio.
# O deslocamento é permanente na malha, inclusive no GLB e de costas.
def anatomia(o):
    import numpy as np
    m=o.data
    a=np.empty((len(m.vertices),3),np.float32)
    m.vertices.foreach_get('co',a.ravel())
    x,y,z=(a/ESCALA).T
    def trans(u,v,t):
        q=np.clip((t-u)/(v-u),0,1)
        return q*q*(3-2*q)
    def sino(t):return np.exp(-t*t)
    # A cunha afunila entre os olhos e se alarga na mandíbula.
    largura=115+67*trans(85,-68,z)
    eixo=18+13*trans(116,-28,z)
    ponte=sino((x-eixo)/largura)*sino((z+32)/114)
    # A faixa de transição não invade o contato das pálpebras.
    xx,yy,zz=np.asarray(cab.rotation_euler.to_matrix())@np.stack((x,y,z))
    u=333.5+xx
    v=420-(zz+90-.10125*(yy-180))/1.005113
    perto=np.hypot(u-234,(v-319)*.99)
    longe=np.hypot((u-511)*1.17,(v-259)*.86)
    orbitas=(1-sino(perto/104))*(1-sino(longe/104))
    frente=trans(-35,-209,y)
    maxilar=trans(55,-47,z)*trans(-180,-60,z)
    nariz=frente*(99*ponte*orbitas+20*maxilar)
    nariz-=frente*(14*sino(perto/105)+11*sino(longe/95))*trans(-83,0,z)*trans(155,96,z)
    nariz-=frente*(9*sino((u-307)/45)*sino((v-321)/46)+
                    6*sino((u-475)/39)*sino((v-299)/44))
    # A parte inferior do papo afina ao chegar à garganta.
    garganta=trans(-100,-217,z)*(36+18*trans(-72,85,y))
    # A aba do casco recua da testa para a nuca. O crânio
    # fica mais estreito nas têmporas, destacando a órbita.
    nuca=trans(28,240,z)*trans(-170,102,y)*(18+43*trans(145,268,z))
    d=nariz-garganta-nuca
    eixo_camera=cab.rotation_euler.to_matrix().transposed()@V((0,-1,.10125))
    a[:]+=np.outer(d,eixo_camera)*ESCALA
    lateral=trans(-158,-45,y)*trans(214,74,z)*trans(-174,-39,z)
    # Crista temporal de cada lado, do canto da órbita até a borda
    # do capacete. Um segundo arco prolonga o vinco do maxilar.
    mascara=trans(133,192,np.abs(x))*trans(-138,-72,y)*trans(139,52,y)*(.48+.52*trans(-66,12,x))
    curva=z-(106+.53*y+.0012*y*y)
    malar=z-(-59+.11*y+.0008*y*y)
    friso=mascara*(5*sino(curva/17)-2*sino((curva-20)/14)
                   +3*sino(malar/17)-1.5*sino((malar+16)/10))
    a[:,0]+=ESCALA*(np.sign(x)*friso-.008*x*lateral)
    if o==cabeca_viva:
        cor=m.color_attributes['Pigmento']
        cores=np.empty((len(x),4),np.float32)
        cor.data.foreach_get('color',cores.ravel())
        faixa=mascara*(.15*sino(curva/12)+.24*sino(malar/11))
        cores[:,:3]+=(np.asarray(rgb('aac628'))-cores[:,:3])*faixa[:,None]
        cores[:,:3]*=1-.23*(mascara*sino((curva-19)/17))[:,None]
        cor.data.foreach_set('color',cores.ravel())
    a[:,2]+=ESCALA*(14*trans(175,264,z)*trans(0,178,y)-6*lateral)
    m.vertices.foreach_set('co',a.ravel())
    m.update()
for parte in [cabeca_viva,linha_boca]+[o for o in rosto.objects if o.name.startswith('Sarda')]:
    anatomia(parte)

def assentar_coroa(m):
    """Suaviza a junção sem arredondar os dentes ou tocar no rosto."""
    import numpy as np
    a=np.empty((len(m.vertices),3),np.float32)
    m.vertices.foreach_get('co',a.ravel())
    a/=ESCALA
    cores=m.color_attributes['Pigmento']
    c=np.empty((len(a),4),np.float32)
    cores.data.foreach_get('color',c.ravel())
    def curva(i,j,t):
        w=np.clip((t-i)/(j-i),0,1)
        return w*w*(3-2*w)
    def sino(t):return np.exp(-t*t)
    x,y,z=a.T
    regiao=curva(-35,52,y)*curva(52,122,z)*curva(256,216,z)
    # Difusão sobre as arestas, sem transferir a cor entre faces opostas.
    # A vizinhança fixa ao redor da faixa segura a silhueta da crista.
    ar=np.empty((len(m.edges),2),np.int32)
    m.edges.foreach_get('vertices',ar.ravel())
    ar=ar[np.any(regiao[ar]>0,axis=1)]
    ids,idx=np.unique(ar.ravel(),return_inverse=True)
    pares=idx.reshape(-1,2)
    i,j=np.concatenate((pares,pares[:,::-1])).T
    grau=np.maximum(1,np.bincount(i))
    peso=regiao[ids]*.86
    for campo,voltas in ((a,136),(c[:,:3],240)):
        for k in range(3):
            v=campo[ids,k].astype(float)
            for _ in range(voltas):
                v+=peso*(np.bincount(i,weights=v[j])/grau-v)
            campo[ids,k]=v
    # O relevo sai da ponta posterior do casco e perde altura e largura
    # ao encontrar o pescoço. As últimas escamas ficam quase rasas.
    eixo=-71+61*curva(218,-12,z)
    fim=curva(242,188,z)*curva(-15,112,z)*curva(130,176,y)
    crista=sino((x-eixo)/(10+9*curva(30,210,z)))
    escama=(.5+.5*np.cos((z-209)*2*np.pi/19.5+.15*np.sin(z*.09)))**1.6
    a[:,1]+=fim*(9*sino((x-eixo)/42)+crista*(4+5*escama))
    flanco=curva(-32,68,y)*curva(48,150,z)*curva(270,218,z)
    base=np.array(rgb('70b646'))+(np.array(rgb('89c836'))-np.array(rgb('70b646')))*curva(90,259,z)[:,None]
    c[:,:3]+=(base-c[:,:3])*(.62*flanco)[:,None]
    c[:,:3]+=(np.array(rgb('c8d333'))-c[:,:3])*(fim*crista*(.21+.49*escama))[:,None]
    m.vertices.foreach_set('co',(a*ESCALA).ravel())
    cores.data.foreach_set('color',c.ravel())
    m.update()
assentar_coroa(cabeca_viva.data)

def acabamento_focinho(m):
    import numpy as np
    a=np.empty((len(m.vertices),3),np.float32)
    m.vertices.foreach_get('co',a.ravel())
    x,y,z=(a/ESCALA).T
    def sino(t):return np.exp(-t*t)
    def curva(i,j,t):
        w=np.clip((t-i)/(j-i),0,1)
        return w*w*(3-2*w)
    # A face da ponte voltada para o softbox recebe luz quase de frente.
    # Dar a ela escamas mais foscas e um verde mais profundo. Manter
    # o dourado na borda externa e o brilho das placas acima do sorriso.
    pigmento=m.color_attributes['Pigmento']
    c=np.empty((len(a),4),np.float32)
    pigmento.data.foreach_get('color',c.ravel())
    pele=curva(-155,-227,y)*curva(.135,.31,c[:,1])
    crista=pele*sino((x-10-.36*z)/20)*sino((z-61)/76)
    ponta=pele*sino((x-13-.15*z)/34)*sino((z+1)/39)
    queixo=pele*sino((x-23)/49)*sino((z+41)/28)
    malar=pele*sino((x+47)/26)*sino((z-64)/62)
    c[:,:3]*=1-crista[:,None]*np.array([.43,.315,.59])
    c[:,:3]*=1-ponta[:,None]*np.array([.16,.15,.66])
    c[:,:3]*=1-queixo[:,None]*np.array([.18,.24,.32])
    c[:,:3]*=1-malar[:,None]*np.array([.31,.018,.15])
    c[:,:3]+=(np.array(rgb('c1ed5a'))-c[:,:3])*(.68*pele*sino((x-4)/18)*sino((z-109)/41))[:,None]
    c[:,:3]+=(np.array(rgb('eddf24'))-c[:,:3])*(.75*pele*sino((x-60)/27)*sino((z-27)/34))[:,None]
    c[:,:3]+=(np.array(rgb('83bf35'))-c[:,:3])*(.62*pele*sino((x-53)/15)*sino((z-128)/34))[:,None]
    c[:,:3]+=(np.array(rgb('9ad44e'))-c[:,:3])*(.47*pele*sino((x-7)/25)*sino((z-146)/38))[:,None]
    pigmento.data.foreach_set('color',c.ravel())
    if MODO!='glb':
        polido=m.attributes['Polimento'].data
        v=np.empty(len(a),np.float32)
        polido.foreach_get('value',v)
        v*=1-.81*crista
        polido.foreach_set('value',v)
    # A luz quente reflete no alto das placas, com um reflexo mais
    # difuso na encosta da ponte e na ponta arredondada do focinho.
    difusao=pele*sino((x-14-.29*z)/26)*sino((z-62)/94)
    if MODO!='glb':
        m.attributes.new('Ponte fosca','FLOAT','POINT').data.foreach_set('value',difusao.astype(np.float32))
        mat=m.materials[0].node_tree
        nivel=mat.nodes.new('ShaderNodeAttribute')
        nivel.attribute_name='Ponte fosca';nivel.location=(34,1300)
        spec=mat.nodes.new('ShaderNodeMath')
        spec.operation='MULTIPLY_ADD';spec.location=(294,1300)
        spec.inputs[1].default_value=-.195;spec.inputs[2].default_value=.24
        mat.links.new(nivel.outputs['Fac'],spec.inputs[0])
        mat.links.new(spec.outputs[0],mat.nodes['Principled BSDF'].inputs['Specular IOR Level'])
acabamento_focinho(cabeca_viva.data)

if MODO!='glb':
    # Atenua a textura sobre o relevo liso das escamas do arco.
    mascara=m.attributes.new('Arcos','FLOAT','POINT')
    for v,d in zip(m.vertices,mascara.data):
        x,y,z=v.co/ESCALA
        curva=hypot(abs(x)-124,(z-80)*.89)
        arco=g((curva-93)/36)*suave(25,102,z)*suave(-73,-145,y)
        topo=suave(164,254,z)*g((x+20+y*.17)/75)
        labios=g((z+19)/23)*suave(-125,-196,y)
        queixo=suave(-29,-78,z)
        d.value=max(.88*arco,.19*topo,labios,.72*queixo)
    nos=pele.node_tree.nodes
    ligar=pele.node_tree.links.new
    peso=nos.new('ShaderNodeAttribute');peso.attribute_name='Arcos';peso.location=(-205,-335)
    escala=nos.new('ShaderNodeMath');escala.operation='MULTIPLY_ADD';escala.location=(45,-335)
    escala.inputs[1].default_value=-.5;escala.inputs[2].default_value=.61
    ligar(peso.outputs['Fac'],escala.inputs[0])
    ligar(escala.outputs[0],next(n for n in nos if n.type=='BUMP').inputs['Strength'])
    expressoes_rosto()
tronco_vivo=esculpir('TroncoVivo • patas, dedos e dorso',cor,tronco,
    ('Corpo  •','Dorso  •','Perna  •','Palma  •','Dedo '),2.43,6)
# Pinçar os vincos dos tornozelos e cotovelos na pele contínua.
m=tronco_vivo.data
cores=m.color_attributes['Pigmento'].data
for v in m.vertices:
    p=v.co/ESCALA
    if p.z>172:continue
    for x,y,z,r in juntas:
        if abs(p.z-z)>11:continue
        d=hypot(p.x-x,p.y-y)
        if d<12 or d>r+10:continue
        dobra=g((p.z-z+(p.x-x)*.08)/3.5)*g((d-r)/11)
        v.co-=V((p.x-x,p.y-y,0))*(ESCALA*2.3*dobra/d)
        cor_v=cores[v.index]
        cor_v.color=(*(c*(1-.35*dobra) for c in cor_v.color[:3]),1.)
m.update()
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
fundo=cena.world.node_tree.nodes.get('Background');fundo.inputs[0].default_value=(.73,.94,.96,1);fundo.inputs[1].default_value=.169
def orientar(o,destino):
    o.rotation_euler=(V(destino)-o.location).to_track_quat('-Z','Y').to_euler()
def luz(nome,loc,potencia,tamanho,c):
    l=bpy.data.lights.new(nome,'AREA');l.energy=potencia;l.shape='DISK';l.size=tamanho;l.color=rgb(c)
    o=bpy.data.objects.new(nome,l);estudio.objects.link(o);o.location=loc;orientar(o,(0,0,1.25))
sol=bpy.data.lights.new('Sol  •  lateral','SUN')
sol.energy=2.45;sol.angle=.093;sol.color=rgb('fff4bb')
fonte=bpy.data.objects.new(sol.name,sol);estudio.objects.link(fonte)
fonte.location=(4.,1.56,4.92);orientar(fonte,(0,0,1.25))
luz('Softbox  •  principal',(4.74,-2.18,4.88),535,.75,'ffefa6')
luz('Recorte  •  nuca',(-3.65,5.25,2.72),221,.34,'ffdf67')
luz('Janela  •  frente',(-3.6,-3.8,2.46),92,3.4,'fff4e1')
luz('Rebatedor  •  focinho',(1.6,-2.19,1.44),14,.70,'ffea6b')
luz('Luz alta  •  dorso',(1.75,2.3,4.28),213,.78,'fff6bd')
# Os recortes quentes trazem brilho às escamas e ao contorno do lábio.
for nome,pos,alvo,potencia,abertura in (
        ('Recorte  •  focinho',(.95,-2.53,1.84),(.17,-1.95,1.70),23,14),
        ('Recorte  •  ponte',(-.78,-2.89,2.9),(-.22,-1.9,2.19),36,17),
        ('Recorte  •  raiz',(.41,-2.1,2.49),(-.104,-1.46,2.289),6,15),
        ('Recorte  •  narinas',(.15,-2.67,2.31),(-.146,-1.643,1.84),6,16),
        ('Recorte  •  arco',(.39,-1.52,2.94),(-.54,-1.62,2.30),50,33),
        ('Recorte  •  preenchimento',(-.40,-3.31,2.14),(-.16,-2.13,1.80),18,18),
        ('Recorte  •  testa',(.18,-2.02,2.84),(-.166,-1.45,2.33),32,22),
        ('Recorte  •  maçã',(.85,-1.95,1.74),(.46,-1.32,1.8),38,26),
        ('Recorte  •  coroa',(.31,-.67,2.97),(-.38,-1.12,2.40),33,32),
        ('Recorte  •  patas',(1.75,-.61,1.51),(.52,-.48,.41),108,48)):
    # A cabeça adiantou em relação à V8. Acompanhar o plano de cada
    # detalhe com a fonte correspondente, mantendo a pose das sombras.
    profundidade={'narinas':.55,'raiz':.24,
                  'arco':.232,'testa':.232,'maçã':.232,'coroa':.2}
    distancia=profundidade.get(nome.split()[-1],0)
    deslocamento=V((0,-distancia,.10125*distancia))
    pos=V(pos)+deslocamento
    alvo=V(alvo)+deslocamento
    feixe=bpy.data.lights.new(nome,'SPOT')
    feixe.energy=potencia
    feixe.color=rgb('ffeb5b' if 'focinho' in nome or 'arco' in nome else 'ffea7a')
    if 'raiz' in nome:feixe.color=rgb('ddffca')
    feixe.spot_size=radians(abertura);feixe.spot_blend=.91
    feixe.shadow_soft_size=.064 if 'arco' in nome or 'focinho' in nome else .085
    # Alvos no plano real da V9.1. O recorte baixo segue o lábio,
    # enquanto os dois feixes maiores modelam a ponte e as narinas.
    raio={'focinho':.11,'ponte':.16,'preenchimento':.16}.get(nome.split()[-1])
    if raio:
        feixe.color=(1,.84,.23)
        feixe.shadow_soft_size=raio
    fonte=bpy.data.objects.new(nome,feixe);estudio.objects.link(fonte)
    fonte.location=pos;orientar(fonte,alvo)
def camera(nome,alvo,giro,altura,largura,distancia=16):
    m=bpy.data.cameras.new(nome);m.type='ORTHO';m.ortho_scale=largura
    o=bpy.data.objects.new(nome,m);estudio.objects.link(o)
    o.location=V(alvo)+Matrix.Rotation(radians(giro),3,'Z')@V((0,-distancia,altura))
    orientar(o,alvo);return o
heroi=camera('01  •  Referência',(-.026,0,1.34),0,1.62,3.36)
vistas=[camera('02  •  Frente',(0,0,1.34),16,1.5,3.85),camera('03  •  Perfil',(0,-.18,1.34),82,1.45,5.36),camera('04  •  Costas',(0,0,1.34),196,2.8,3.85)]
perfis=[camera('06  •  Direita',(0,-.105,1.34),90+TRONCO,1.3,5.24),
        camera('07  •  Esquerda',(0,-.105,1.34),-90+TRONCO,1.3,5.24)]
cena.camera=heroi
piso=material('Fundo  •  baunilha','cecda5',.8)
parede=material('Parede  •  sálvia','353b2f',.87)
pw=parede.node_tree
pw.links.new(pw.nodes.new('ShaderNodeVertexColor').outputs['Color'],pw.nodes['Principled BSDF'].inputs['Emission Color'])
pw.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.34
def painel(nome,vs,mat):
    return malha(nome,vs,[(0,1,2,3)],mat,None,estudio)
chao=painel('Piso',[(-6000,-6000,0),(6000,-6000,0),(6000,6000,0),(-6000,6000,0)],piso)
# Fundo curvo, pintado em gradiente, independente das luzes do rosto.
vs=[];tons=[]
for h in (0,75,460,1500):
    for x in range(-3000,3001,50):
        vs.append((x,1150-295*(min(1,abs(x)/470)**2),h))
        tons.append(mistura('e4e4bb','90a684',suave(-530,480,x))*(.72+.28*suave(0,75,h)))
parede_obj=malha('Fundo',vs,faces_aneis(121,4,False,False),parede,None,estudio,1,tons)
parede_obj.visible_shadow=False
cena.render.engine='CYCLES';cena.cycles.device='CPU';cena.cycles.samples=18;cena.cycles.use_denoising=True
cena.cycles.max_bounces=5;cena.cycles.diffuse_bounces=2
cena.view_settings.exposure=-.405;cena.view_settings.view_transform='Khronos PBR Neutral'
cena.view_settings.look='None'
cena.render.resolution_percentage=100
cena.render.resolution_x=1440;cena.render.resolution_y=1440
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
    reducao={'Dedo':.37,'Garra':.18,'Palma':.4,'Perna':.36,'Sarda':.38,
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
            if o.name=='Pálpebra inferior.E':
                # Preservar o vinco estreito acima da bochecha também no GLB.
                ls=sorted(set(ls).union([9]))
            if o.name=='Pálpebra inferior.D':
                # No celular, manter os dois vincos e a curva do canto nasal.
                ls=[0,1,2,3,5,7,9,10,12,13,15,17,19,20,22,24]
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
            alvo=19860 if chave=='CabeçaViva' else 14980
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
def alinhar(ativo):
    cab.rotation_euler.y=radians(0 if ativo else INCLINACAO)
    cab.rotation_euler.z=radians(TRONCO if ativo else GIRO)
    for lado,alvo,normal in [('E',-51,9.60),('D',51,28.45)]:
        bpy.data.objects['Olhar.'+lado].rotation_euler.z=radians(alvo if ativo else normal)
    bpy.context.view_layer.update()
def posar(nome):
    cab['Curioso']=float(nome=='curioso')
    cab['Sorriso']=float(nome=='sorriso')
    cab.update_tag()
    bpy.context.view_layer.update()

detalhe=camera('05  •  Rosto',(-.366,-.952,1.7735),0,1.62,2.32)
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
# Gerar a galeria numa sessão ou cada grupo de imagens separadamente.
def expressoes():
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
def piscada():
    for j in (0,1,2,3):
        cab['Piscar.E']=cab['Piscar.D']=j/3
        cab.update_tag();bpy.context.view_layer.update()
        render('olhar'+str(j),heroi,460,460,4)
def angulos():
    for j,cam in enumerate(vistas):
        parede_obj.rotation_euler.z=cam.rotation_euler.z
        render('vista'+str(j),cam,840,840,10)
    alinhar(True)
    for i,cam in enumerate(perfis):
        parede_obj.rotation_euler.z=cam.rotation_euler.z
        render('perfil'+str(i),cam,1200,800,10)
if MODO=='glb':exportar()
elif MODO=='expressoes':expressoes()
elif MODO=='piscar':piscada()
elif MODO=='vistas':angulos()
elif MODO=='teste':render('teste',heroi,840,840,5)
elif MODO=='galeria':
    cena.render.use_persistent_data=True
    angulos()
    alinhar(False)
    parede_obj.rotation_euler.z=heroi.rotation_euler.z
    piscada()
    cab['Piscar.E']=cab['Piscar.D']=0.
    expressoes()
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
    guia.write('''PASQUALIN     /     V9.1 • FOCINHO E NUCA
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
Na coleção ESTÚDIO, os recortes do focinho e da maçã iluminam a boca
e as dobras. Testa, arco e coroa têm luzes de recorte independentes.
A câmera 01 usa o gerenciamento de cor Khronos PBR Neutral.
O material das escamas usa o atributo Posição da pele em repouso.
Na cabeça, Fluxo orienta as escamas ao longo da ponte nasal.
Polimento concentra o brilho nas escamas acima do lábio.
Ponte fosca atenua o reflexo do softbox entre as narinas.
A crista se prolonga até a nuca com escamas baixas e uma faixa de
pigmento que se mistura gradualmente ao verde do pescoço.
A mesma curva conduz a pele e o vinco da boca durante o sorriso.
As pálpebras usam três fases de fechamento e duas de abertura. O corpo não tem esqueleto.

Referência principal do Estúdio Tales
Teste-de-movimentacao-2/arte/referencia.png
O perfil e o dorso interpretam fotos de camaleões reais.
Para comparar os lados nas câmeras de perfil, ajuste a cabeça a
Y 0° e Z -21°, Olhar.E a Z -51° e Olhar.D a Z 51°.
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
    if MODO=='retrato':render('Pasqualin',heroi,1440,1440,18)
