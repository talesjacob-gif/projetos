# Receita da chave em trevo. Uso: blender chave.py   (ou: python chave.py, com bpy 5.3.1)
# Gera chave.glb na pasta desta receita. Outra pasta: blender chave.py /caminho/da/pasta
import bpy, math, bmesh, os, sys
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
SAIDA=sys.argv[-1] if len(sys.argv)>1 and os.path.isdir(sys.argv[-1]) else os.path.dirname(os.path.abspath(__file__))
def obj(nome,bm,suave=True):
    me=bpy.data.meshes.new(nome); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(nome,me); sc.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=suave
    return o
def ativo(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def aplica(o):
    ativo(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def tubo(pts,raios,fechado=False,m=14,achata=1.0):
    """tubo no plano XY; achata = escala em Z"""
    bm=bmesh.new(); n=len(pts); an=[]
    for i,(p,r) in enumerate(zip(pts,raios)):
        a=pts[(i-1)%n] if fechado or i>0 else p; b=pts[(i+1)%n] if fechado or i<n-1 else p
        t=(Vector(b)-Vector(a)).normalized(); lado=Vector((-t.y,t.x,0))
        an.append([bm.verts.new(Vector(p)+lado*r*math.cos(2*math.pi*j/m)+Vector((0,0,r*achata*math.sin(2*math.pi*j/m)))) for j in range(m)])
    for i in range(n if fechado else n-1):
        A,B=an[i],an[(i+1)%n]
        for j in range(m): bm.faces.new((A[j],A[(j+1)%m],B[(j+1)%m],B[j]))
    if not fechado: bm.faces.new(an[0]); bm.faces.new(an[-1])
    return bm
def aro(cx,cy,r,t,achata=1.0,n=48,var=0,fase=0):
    pts=[(cx+r*math.cos(2*math.pi*i/n),cy+r*math.sin(2*math.pi*i/n),0) for i in range(n)]
    return tubo(pts,[t*(1+var*math.cos(2*math.pi*i/n-fase)) for i in range(n)],True,14,achata)
def esfera(c,r,sz=1.0):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=18,v_segments=12,radius=r)
    bmesh.ops.scale(bm,vec=(1,1,sz),verts=bm.verts); bmesh.ops.translate(bm,vec=c,verts=bm.verts); return bm
def torno(perfil,m=28):
    bm=bmesh.new(); an=[]
    for r,y in perfil: an.append([bm.verts.new((r*math.cos(2*math.pi*j/m),y,r*math.sin(2*math.pi*j/m))) for j in range(m)])
    for A,B in zip(an,an[1:]):
        for j in range(m): bm.faces.new((A[j],A[(j+1)%m],B[(j+1)%m],B[j]))
    bm.faces.new(an[0]); bm.faces.new(an[-1]); return bm
def junta(os,nome):
    ativo(os[0])
    for o in os: o.select_set(True)
    bpy.ops.object.join(); o=bpy.context.object; o.name=nome; return o

# 1. Olhal: mesma medida e giro da chave atual, porque é ele que encaixa no aro.
olhal=obj('olhal',aro(0,0,.235,.052,n=40)); olhal.data.transform(Matrix.Translation((0,-.074,0))@Matrix.Rotation(1.30,4,'Y'))
# 2. Cabeça em trevo, fundida numa peça só
def lobo(cx,cy,a0,a1,r=.173,n=44):
    p=[];q=[]
    for k in range(n):
        u=k/(n-1); a=math.radians(a0+(a1-a0)*u); p.append((cx+r*math.cos(a),cy+r*math.sin(a),0)); q.append(.036+.018*math.sin(math.pi*u))
    return tubo(p,q,m=14)
pc=[obj('lobo',lobo(0,-.53,-28,208)),obj('lobo',lobo(.19,-.66,128,-140)),obj('lobo',lobo(-.19,-.66,52,320))]
for cx,cy,a in ((0,-.53,-28),(0,-.53,208),(.19,-.66,128),(-.19,-.66,52)):
    a=math.radians(a); pc.append(obj('ponta',esfera((cx+.173*math.cos(a),cy+.173*math.sin(a),0),.046)))
pc.append(obj('miolo',esfera((0,-.69,0),.05,.95)))
for c in ((-.363,-.66),(.363,-.66)): pc.append(obj('pingo',esfera((c[0]*1.1,c[1],0),.05)))
for s in (-1,1):   # volutas dentro dos lobos laterais
    pts=[];rs=[]
    for k in range(34):
        u=k/33; a=(-.35+u*3.6*math.pi/2)*s+(math.pi if s>0 else 0); r=.128*(1-u)+.03*u
        pts.append((s*.19+r*math.cos(a),-.66+r*math.sin(a),0)); rs.append(.024*(1-u)+.017*u)
    pc.append(obj('ponta',esfera(pts[0],.036)))
    pc.append(obj('voluta',tubo(pts,rs,m=10))); pc.append(obj('olho',esfera(pts[-1],.034)))
pc.append(obj('ligacao',torno([(.05,-.30),(.06,-.34),(.07,-.36)],20)))
pc.append(obj('raiz',torno([(.06,-.70),(.085,-.76),(.075,-.82),(.07,-.86)],24)))
cab=junta(pc,'cabeca')
m=cab.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.007; m.use_smooth_shade=True
m=cab.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=7
m=cab.modifiers.new('d','DECIMATE'); m.ratio=.5
aplica(cab)
alvo=4300; tri=sum(len(p.vertices)-2 for p in cab.data.polygons)
m=cab.modifiers.new('d','DECIMATE'); m.ratio=alvo/tri; aplica(cab)
# 3. Haste torneada
def filete(y,r,h,k=5): return [(r-h/2+math.sqrt(max(0,1-(2*i/(k-1)-1)**2))*h/2, y+h/2-h*i/(k-1)) for i in range(k)]
perf=[(.07,-.80),(.074,-.812)]+filete(-.838,.122,.05)+[(.078,-.868)]+filete(-.892,.098,.034)+[(.064,-.918),(.060,-.94),(.071,-.985),(.079,-1.03),(.074,-1.08),(.062,-1.14),(.057,-1.20),(.057,-1.255)]+filete(-1.283,.088,.036)+[(.06,-1.308)]+filete(-1.335,.104,.044)+[(.066,-1.364),(.066,-1.765)]+filete(-1.785,.088,.036)+[(.055,-1.808),(.05,-1.818),(.034,-1.846),(.012,-1.858)]
haste=obj('haste',torno(perf))
# 4. Palhetão: placa com recortes de fechadura e bordas chanfradas
def placa(pts,z):
    bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,y,-z)) for x,y in pts])
    e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,2*z),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]); return bm
P=[(.03,-1.40),(.27,-1.385),(.31,-1.40),(.31,-1.50),(.215,-1.50),(.215,-1.545),(.275,-1.545),(.275,-1.60),(.175,-1.60),(.175,-1.645),(.31,-1.645),(.31,-1.74),(.27,-1.755),(.03,-1.74)]
pal=obj('palhetao',placa(P,.043),False)
m=pal.modifiers.new('b','BEVEL'); m.width=.013; m.segments=2; m.limit_method='ANGLE'; m.harden_normals=False
aplica(pal)
reforco=obj('reforco',placa([(.03,-1.425),(.115,-1.425),(.115,-1.72),(.03,-1.72)],.056),False)
m=reforco.modifiers.new('b','BEVEL'); m.width=.012; m.segments=2; aplica(reforco)
for o in (pal,reforco):
    for p in o.data.polygons: p.use_smooth=True
    m=o.modifiers.new('w','WEIGHTED_NORMAL'); m.keep_sharp=False; m.weight=100; aplica(o)
ch=junta([olhal,cab,haste,pal,reforco],'chave')
m=ch.modifiers.new('t','TRIANGULATE'); m.keep_custom_normals=True; aplica(ch)
# 5. Sombra de contato gravada nos vértices (custo zero no celular)
at=ch.data.color_attributes.new('Sombra','BYTE_COLOR','POINT'); ch.data.color_attributes.active_color=at
sc.render.engine='CYCLES'; sc.cycles.samples=96; sc.cycles.device='CPU'
sc.world=bpy.data.worlds.new('w'); sc.world.light_settings.distance=.35
mt=bpy.data.materials.new('metal'); ch.data.materials.clear(); ch.data.materials.append(mt)
ativo(ch); sc.render.bake.target='VERTEX_COLORS'; bpy.ops.object.bake(type='AO')
me=ch.data; v=sorted(d.color[0] for d in at.data); print('AO',[round(v[int(len(v)*q)],2) for q in (0,.05,.25,.5,.75,.99)]); print('TRIS',len(me.polygons),'VERTS',len(me.vertices),'DIM',[(round(min(v.co[i] for v in me.vertices),3),round(max(v.co[i] for v in me.vertices),3)) for i in range(3)])
# Para abrir no Blender e olhar: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SAIDA,'chave.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA,'chave.glb'),export_yup=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_normals=True)
