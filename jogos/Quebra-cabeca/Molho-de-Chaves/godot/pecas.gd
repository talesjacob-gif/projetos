extends RefCounted
const G = preload("res://geometria.gd")
const METAL = preload("res://metal.gdshader")
const OURO := Color("f1a239")
const CORES := [Color("bb5129"),OURO,Color("2763ab"),Color("b4b6bf"),Color("b62323"),Color("2c59af"),Color("bc2820"),Color("d6914a"),Color("c5c7d5")]
static func material(c: Color) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = METAL
	m.set_shader_parameter("metal",c)
	return m

# Seções circulares com duas calotas hemisféricas, incluindo as normais das pontas.
static func arco(raio: float, tubo: float, corte: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	const M := 16
	var n := 108 if raio>0.5 else 40
	var tampa := 6 if corte>0 else 0
	for i in range(-tampa,n+tampa+1):
		var t := clampi(i,0,n)
		var ang := corte+(TAU-2*corte)*t/n
		var curva := (i-t)*PI/12
		var radial := Vector3(cos(ang),sin(ang),0)
		var tangente := Vector3(-sin(ang),cos(ang),0)
		for j in M:
			var normal := (radial*cos(TAU*j/M)+Vector3.BACK*sin(TAU*j/M))*cos(curva)+tangente*sin(curva)
			st.set_normal(normal)
			st.add_vertex(radial*raio+normal*tubo)
			if i<n+tampa:
				var a := (i+tampa)*M+j
				var b := (i+tampa)*M+(j+1)%M
				for k in [a,b,a+M,b,b+M,a+M]:
					st.add_index(k)
	return st.commit()

static func parte(pai: Node3D,forma: Mesh,m: Material,pos:=Vector3.ZERO) -> MeshInstance3D:
	var obj := MeshInstance3D.new()
	obj.mesh = forma
	obj.material_override = m
	pai.add_child(obj)
	obj.position = pos
	return obj

static func chave(pai: Node3D) -> Node3D:
	var raiz := Node3D.new()
	pai.add_child(raiz)
	var ouro := material(OURO)
	var bronze := material(Color("ad5816"))
	var olho := parte(raiz,arco(.235,.052,0),ouro,Vector3(0,-.074,0))
	olho.rotation.y = 1.30
	for i in [-1,0,1]:
		parte(raiz,arco(.173,.05,0),ouro,Vector3(.19*i,-.53-.13*abs(i),0))
	for par in [[.066,1.13,-1.26],[.115,.058,-.833],[.095,.047,-.918],[.082,.06,-1.78],[.093,.034,-1.37]]:
		var c := CylinderMesh.new()
		c.top_radius = par[0]
		c.bottom_radius = par[0]
		c.height = par[1]
		parte(raiz,c,ouro if par[0]!=.095 else bronze,Vector3(0,par[2],0))
	for i in 3:
		var d := BoxMesh.new()
		d.size = Vector3(.17 if i==1 else .29,.108,.1)
		parte(raiz,d,ouro,Vector3(d.size.x/2,-1.45-.14*i,0))
	return raiz
