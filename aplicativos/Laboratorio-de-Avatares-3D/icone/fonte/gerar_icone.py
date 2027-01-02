"""Gera o ícone do Laboratório: um personagem só, metade bicho de pelo e metade robô.

Uso: python gerar_icone.py pasta/do/projeto [tamanho] [amostras]
Precisa de bpy 5.3.1 (o Blender em Python) e Pillow. Grava icone/icone-1024.png; as reduções saem de publicacao/icones.py.
"""
import bpy, sys, math, random, os, tempfile
from mathutils import Vector, noise
PROJETO = sys.argv[1]; TAM = int(sys.argv[2]) if len(sys.argv) > 2 else 1024; AM = int(sys.argv[3]) if len(sys.argv) > 3 else 40; saida = os.path.join(tempfile.mkdtemp(), "figura.png"); random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); cena = bpy.context.scene
def rgb(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/3294.6 for i in (1,3,5))+(1,)
def mat(cor, aspero=.35, pele=0, brilho=0, metal=0, verniz=.3, veludo=0):
    m=bpy.data.materials.new("m");m.use_nodes=True;p=m.node_tree.nodes["Principled BSDF"];i=p.inputs
    i["Base Color"].default_value=rgb(cor);i["Roughness"].default_value=aspero;i["Metallic"].default_value=metal;i["Subsurface Weight"].default_value=pele;i["Subsurface Radius"].default_value=(.25,.1,.06);i["Subsurface Scale"].default_value=.25
    i["Coat Weight"].default_value=verniz;i["Coat Roughness"].default_value=.1;i["Sheen Weight"].default_value=veludo
    if brilho:i["Emission Color"].default_value=rgb(cor);i["Emission Strength"].default_value=brilho
    return m
def dar(o,m,liso=True):
    o.data.materials.clear();o.data.materials.append(m)
    if liso:o.data.shade_smooth()
    return o
def bola(pos,esc,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,location=pos,rotation=rot);o=bpy.context.object;o.scale=(esc,)*3 if isinstance(esc,(int,float)) else esc;return dar(o,m)
def malha(vs,fs,m,liso=True):
    me=bpy.data.meshes.new("x");me.from_pydata(vs,[],fs);o=bpy.data.objects.new("x",me);cena.collection.objects.link(o);return dar(o,m,liso)
def cilindro(pos,r,h,m,rot=(0,0,0),chanfro=.03):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=h,location=pos,rotation=rot);o=bpy.context.object;b=o.modifiers.new("b","BEVEL");b.width=chanfro;b.segments=5;b.limit_method="ANGLE";return dar(o,m)
def area(pos,alvo,tam,forca,cor):
    l=bpy.data.lights.new("l","AREA");l.size=tam;l.energy=forca;l.color=rgb(cor)[:3];o=bpy.data.objects.new("l",l);cena.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(alvo)-Vector(pos)).to_track_quat("-Z","Y").to_euler()
BR=mat("#ffffff",.1,verniz=1,brilho=.12);PT=mat("#0c0710",.06,verniz=1);LZ=mat("#ffffff",brilho=7)
def olho(c,r,cor,olhar=(0,0),iris=.62):
    """Olho de boneco: globo, íris, pupila e dois brilhos. olhar = desvio para o lado e para cima."""
    c=Vector(c);bola(c,r,BR);d=Vector((olhar[0],-1,olhar[1])).normalized();q=d.to_track_quat("-Y","Z").to_euler()
    bola(c+d*r*.62,(r*iris,r*.46,r*iris),mat(cor,.12,verniz=1),q);bola(c+d*r*.8,(r*iris*.62,r*.36,r*iris*.62),PT,q)
    bola(c+d*r*1.1+Vector((r*.22,-.02,r*.26)),(r*.15,r*.05,r*.17),LZ);bola(c+d*r*1.1+Vector((-r*.2,-.01,-r*.22)),(r*.07,r*.03,r*.07),LZ)

def pelar(h,cor,comp,qtd,limpos=()):
    """Pelo que encurta perto dos olhos e da boca. limpos = (ponto, raio)."""
    dar(h,mat(cor,.5,verniz=0,veludo=.5));bpy.context.view_layer.objects.active=h
    g=h.vertex_groups.new(name="c")
    for v in h.data.vertices:
        p=h.matrix_world@v.co;k=1
        for c,ra in limpos:k=min(k,max(0,min(1,((p-Vector(c)).length-ra)/.16)))
        g.add([v.index],.12+.88*k,"REPLACE")
    y=h.modifiers.new("p","PARTICLE_SYSTEM").particle_system;y.vertex_group_length="c";ps=y.settings;ps.type="HAIR";ps.count=qtd;ps.hair_length=comp;ps.child_type="INTERPOLATED";ps.rendered_child_count=14;ps.child_percent=4;ps.clump_factor=.5;ps.roughness_2=.05;ps.roughness_endpoint=.05;ps.root_radius=.9;ps.tip_radius=.15;ps.radius_scale=.011;ps.factor_random=.03
def risco(pontos,g,cor):
    c=bpy.data.curves.new("b","CURVE");c.dimensions="3D";c.bevel_depth=g;c.bevel_resolution=6;c.use_fill_caps=True;sp=c.splines.new("POLY");sp.points.add(len(pontos)-1)
    for q,p in zip(sp.points,pontos):q.co=(*p,1)
    o=bpy.data.objects.new("b",c);cena.collection.objects.link(o);c.materials.append(cor);return o
# uma criatura só, metade pelo e metade metal: qualquer matéria vira personagem
import bmesh
def meia(l,r=1.12):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=128,v_segments=64,radius=r);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=(-l,0,0),clear_outer=True)
    me=bpy.data.meshes.new("h");bm.to_mesh(me);o=bpy.data.objects.new("h",me);cena.collection.objects.link(o);return o
h=meia(-1,1.04);bpy.context.view_layer.update();pelar(h,"#0fb9cf",.24,5200,(((-.45,-.9,.16),.42),((-.25,-.98,-.45),.2)))
aco=mat("#ffae00",.24,metal=.3,verniz=1);m=dar(meia(1),aco);s=m.modifiers.new("s","SOLIDIFY");s.thickness=.1
esc=mat("#3b2460",.35,metal=.6);cilindro((.0,0,0),1.125,.05,esc,(0,math.pi/2,0),.01)
for a in (-62,-28,62,90):
    r=math.radians(a);p=Vector((.3,-math.cos(r)*1.0,math.sin(r)*1.0)).normalized()*1.12;bola(p,.06,esc)
# chifre de um lado, antena do outro
cor=mat("#ffe9c4",.35,pele=.2);
for k in range(26):
    u=k/25;bola((-.5-.34*u-.1*math.sin(u*3),-.1,.92+.62*u-.12*u*u),.2*(1-.86*u),cor)
cilindro((.5,-.05,1.14),.06,.5,esc,(0,.3,0));bola((.59,-.05,1.42),.175,mat("#ff2038",.15,verniz=1,brilho=.35))
olho((-.47,-.9,.16),.43,"#7a35ff",(.03,.06),.66)
cilindro((.47,-1.06,.16),.42,.3,esc,(math.pi/2,0,0),.06);cilindro((.47,-1.14,.16),.34,.26,mat("#10303a",.05,verniz=1),(math.pi/2,0,0),.05);cilindro((.47,-1.25,.16),.215,.1,mat("#25d8ff",.2,brilho=1.5),(math.pi/2,0,0),.04);bola((.55,-1.31,.26),(.07,.02,.07),LZ)
pts=[]
for k in range(41):
    x=-.46+.92*k/40;z=-.4-.2*(1-(x/.46)**2);pts.append((x,-math.sqrt(max(0,1.17**2-x*x-z*z))-.03,z))
esb=mat("#2a0f45",.3);risco(pts,.07,esb);bola(pts[0],.07,esb);bola(pts[-1],.07,esb)
fundo=("#ff6fa8","#b3175f");luzes=[((-2.8,-4.6,3.4),2.2,480,"#fff4e6"),((3.4,-3,.6),2.6,190,"#ffd9f0"),((2.6,2.6,2.6),1.5,600,"#ffffff"),((-3,2.4,1.5),1.5,600,"#ffd0ea")];camera=((.0,-7.55,.25),(.0,0,.2))
for p,t,f,c in luzes:area(p,(0,0,-.1),t,f,c)
w=bpy.data.worlds.new("w");cena.world=w;w.use_nodes=True;n=w.node_tree.nodes["Background"].inputs;n[0].default_value=rgb("#ffe9dc");n[1].default_value=.45
cam=bpy.data.cameras.new("c");oc=bpy.data.objects.new("c",cam);cena.collection.objects.link(oc);cena.camera=oc;cam.lens=85;oc.location=camera[0];oc.rotation_euler=(Vector(camera[1])-Vector(camera[0])).to_track_quat("-Z","Y").to_euler()
r=cena.render;r.engine="CYCLES";r.film_transparent=True;r.resolution_x=r.resolution_y=TAM;cena.cycles.samples=AM;cena.cycles.use_denoising=True;cena.view_settings.view_transform="AgX";cena.view_settings.look="AgX - High Contrast";r.image_settings.file_format="PNG";r.image_settings.color_mode="RGBA";r.filepath=saida
bpy.ops.render.render(write_still=True);

# fundo em degradê, por trás da figura
from PIL import Image, ImageEnhance
h=lambda c:tuple(int(c[i:i+2],16) for i in (1,3,5))
a,b=map(h,fundo);g=Image.new("RGB",(64,64))
for y in range(64):
    for x in range(64):
        d=min(1,((x-32)**2+(y-26)**2)**.5/46);d=d*d*(3-2*d);g.putpixel((x,y),tuple(round(a[i]*(1-d)+b[i]*d) for i in range(3)))
f=g.resize((TAM,TAM),Image.BICUBIC).convert("RGBA");f.alpha_composite(Image.open(saida).convert("RGBA"))
ImageEnhance.Color(f.convert("RGB")).enhance(1.22).save(os.path.join(PROJETO,"icone","icone-1024.png"),optimize=True)
