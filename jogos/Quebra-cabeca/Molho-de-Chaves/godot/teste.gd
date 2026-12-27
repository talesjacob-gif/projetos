extends SceneTree
const G = preload("res://geometria.gd")
const N := 512
var minimo := INF
func conferir(p: Vector2i,q: Vector2i) -> void:
	var ligado := (p-q).length_squared()==1
	if ligado:
		var a := G.no(p,q)
		
		for ang in [a,2*Vector2(q-p).angle()-a]:
			var outro: float = 2*Vector2(q-p).angle()+PI-ang
			var v := G.ponto(p,ang)-G.ponto(q,outro)
			assert(Vector2(v.x,v.y).length()<0.0001)
			assert(v.z*(-1 if ang==a else 1)>2*G.TUBO)
	# Distância exata do ponto à circunferência inteira no plano do vizinho.
	# Qualquer ponto do arco está a <= pi/N de uma amostra (raio 1).
	for i in N:
		var u := G.base(q).inverse()*(G.ponto(p,TAU*i/N)-G.centro(q))
		var folga := Vector2(Vector2(u.x,u.y).length()-1,u.z).length()-PI/N-2*G.TUBO
		minimo = minf(minimo,folga)
		assert(folga>0)
var vistos := {}
func resolver(f: int,vivos: String) -> bool:
	if vivos.is_empty() or vivos in vistos:
		return true
	var ok := false
	for id in vivos:
		var a := G.solucao(f,id,vivos)
		if is_finite(a):
			assert(G.cabe(f,id,vivos,a))
			if not resolver(f,vivos.erase(vivos.find(id),1)):
				return false
			ok = true
	if not ok:
		print("Bloqueio ",f+1," ",vivos)
		for k in vivos: print(k,G.alvos(k,vivos),G.largura(f,k))
	else:
		vistos[vivos] = true
	return ok
func _initialize() -> void:
	if not conferir_chave():
		quit(1)
		return
	conferir_subida()
	for f in G.FASES.size():
		var ids: String = G.FASES[f][0]
		vistos.clear()
		for i in ids.length():
			for j in i:
				var p := G.casa(ids[i])
				var q := G.casa(ids[j])
				if (p-q).length_squared()==1:
					for id in [ids[i],ids[j]]:
						var outro: String = ids[i] if id==ids[j] else ids[j]
						for h in [-1,1]:
							var dist := absf(angle_difference(G.inicio(f,id,ids),Vector2(G.casa(outro)-G.casa(id)).angle()+h*acos(G.PASSO/2)))-G.largura(f,id)
							assert(dist>.10)
				conferir(G.casa(ids[i]),G.casa(ids[j]))
		if not resolver(f,ids):
			quit(1)
			return
		print(f+1," estados ",vistos.size()," folga ",minimo)
	quit()

# A menor distância durante uma subida vertical ocorre no início ou
# quando as alturas coincidem. Excluímos apenas o setor sempre vazio.
func conferir_subida() -> void:
	const M := 640
	var p := Vector2i.ZERO
	for q in [Vector2i.UP,Vector2i.RIGHT,Vector2i.DOWN,Vector2i.LEFT]:
		var alvo := G.no(p,q)
		var vizinho := PackedVector3Array()
		for i in M:
			vizinho.append(G.ponto(q,TAU*i/M))
		for i in M:
			var a := alvo+.32+(TAU-.64)*i/(M-1)
			var v := G.ponto(p,a)
			for u in vizinho:
				var d := v-u
				d.z = maxf(0,d.z)
				assert(d.length()>2*G.TUBO+TAU/M)

func conferir_chave() -> bool:
	const Jogo = preload("res://jogo.gd")
	const PASSOS := 32
	var chave: Node3D = preload("res://modelos/chave.glb").instantiate()
	var corpo: MeshInstance3D = chave.get_node("Chave")
	var faces := chave.transform * corpo.transform * corpo.mesh.get_faces()
	chave.free()

	# Conferir o furo no lugar original, inclusive se a peça sair do pivô.
	var centro_olhal := Vector3(0, -.074, 0)
	for i in 8:
		var radial := Vector3.RIGHT.rotated(Vector3.BACK, TAU*(i+.5)/8).rotated(Vector3.UP, 1.30)
		var encontrou := false
		for j in range(0, faces.size(), 3):
			var ponto = Geometry3D.segment_intersects_triangle(centro_olhal, centro_olhal+radial*.20,
					faces[j], faces[j+1], faces[j+2])
			if ponto != null and absf(centro_olhal.distance_to(ponto)-.183)<.002:
				encontrou = true
				break
		if not encontrou:
			push_error("Olhal fora do encaixe")
			return false

	# No referencial da chave o centro do aro descreve um arco de raio 1.
	# Entre amostras ele se afasta no máximo meio passo da mais próxima.
	var passo := Jogo.BALANCO_MAXIMO/PASSOS
	for i in range(-PASSOS, PASSOS+1):
		var centro := Vector3.UP.rotated(Vector3.BACK, i*passo)
		for j in range(0, faces.size(), 3):
			if not fora_do_aro(faces[j]-centro, faces[j+1]-centro, faces[j+2]-centro, G.TUBO+passo/2):
				push_error("Folga da chave insuficiente no triângulo %d" % (j/3))
				return false
	print("Chave: ",faces.size()/3," triângulos, encaixe e folga no balanço")
	return true

# A distância ao círculo de raio 1 é limitada pelo intervalo radial e
# pelas alturas do triângulo. Subdividir só quando a caixa chegar ao tubo.
func fora_do_aro(a: Vector3,b: Vector3,c: Vector3,raio: float, nivel:=0) -> bool:
	var fora := -maxf(a.y,maxf(b.y,c.y))-1
	if fora>raio:
		return true
	var dentro := 1-maxf(Vector2(a.x,a.y).length(),maxf(Vector2(b.x,b.y).length(),Vector2(c.x,c.y).length()))
	var z := clampf(0,minf(a.z,minf(b.z,c.z)),maxf(a.z,maxf(b.z,c.z)))
	if Vector2(maxf(0,maxf(dentro,fora)),z).length()>raio:
		return true
	if nivel==5:
		return false
	var ab := (a+b)/2
	var bc := (b+c)/2
	var ca := (c+a)/2
	return (fora_do_aro(a,ab,ca,raio,nivel+1) and fora_do_aro(b,bc,ab,raio,nivel+1)
		and fora_do_aro(c,ca,bc,raio,nivel+1) and fora_do_aro(ab,bc,ca,raio,nivel+1))
