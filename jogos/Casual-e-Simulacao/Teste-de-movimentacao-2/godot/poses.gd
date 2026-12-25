extends RefCounted

# O rosto permanece na mesma malha. Cada linha indica uma marca da pintura
# em repouso e onde ela chega com o pescoço inflado e na gargalhada.
# As coordenadas são relativas ao ponto (180,705) de casa.png.
const MARCAS := [
	# Crista e testa
	[192,111, 190,144, 173,109], [264,46, 344,15, 230,53],
	[334,81, 419,74, 306,80], [447,126, 500,110, 411,107],
	[499,106, 534,110, 451,83], [529,157, 548,149, 480,124],
	# Arco supraorbital esquerdo e limite do globo
	[153,222, 106,201, 144,211], [231,178, 166,166, 208,159],
	[323,190, 233,208, 296,177], [365,239, 267,272, 336,209],
	[175,302, 103,282, 164,272], [254,315, 175,294, 233,271],
	[337,308, 252,298, 307,254], [255,396, 185,374, 237,345],
	# Sobrancelha direita e limite do globo
	[469,163, 405,181, 424,118], [472,228, 350,265, 423,176],
	[484,250, 361,303, 433,207], [532,241, 435,277, 480,182],
	[577,228, 535,248, 531,161], [545,326, 453,362, 494,263],
	# Narinas
	[409,334, 274,348, 373,292], [475,318, 338,349, 435,265],
	# Linha dos lábios
	[187,437, 123,461, 181,368], [249,433, 165,418, 242,366],
	[315,417, 217,402, 306,350], [374,397, 276,397, 367,330],
	[440,378, 341,404, 429,309], [499,364, 399,435, 485,284],
	[563,352, 454,453, 541,252],
	# Bochechas, focinho e papo
	[129,371, 61,369, 134,339], [146,450, 59,473, 153,409],
	[215,520, 141,570, 223,481], [318,552, 277,650, 315,528],
	[384,557, 374,658, 380,525], [463,512, 501,606, 462,475],
	[532,453, 579,543, 532,395], [585,369, 635,418, 572,312],
	[578,288, 560,326, 536,221]
]

# Superfície de placa fina. A regularização desarma dobras perto das
# narinas e das pálpebras. Os coeficientes são resolvidos só ao carregar.
static func radial(d2: float) -> float:
	return d2 * log(maxf(d2, 0.000001))

static func ajustar(pontos: PackedVector2Array) -> Array:
	var n := pontos.size()
	var sistema := []
	var alvos := []
	for i in n + 3:
		var linha := PackedFloat64Array()
		linha.resize(n + 3)
		var v := Vector4.ZERO
		if i < n:
			for j in n:
				linha[j] = radial(pontos[i].distance_squared_to(pontos[j]))
			linha[i] += 0.065
			linha[n] = 1
			linha[n+1] = pontos[i].x
			linha[n+2] = pontos[i].y
			var m: Array = MARCAS[i]
			v = Vector4(m[2]-m[0], m[3]-m[1], m[4]-m[0], m[5]-m[1])
		else:
			for j in n: linha[j] = sistema[j][i]
		sistema.append(linha)
		alvos.append(v)
	for i in n + 3:
		var maior := i
		for j in range(i+1, n+3):
			if absf(sistema[j][i]) > absf(sistema[maior][i]): maior = j
		var aux: PackedFloat64Array = sistema[i]
		sistema[i] = sistema[maior]
		sistema[maior] = aux
		var alvo: Vector4 = alvos[i]
		alvos[i] = alvos[maior]
		alvos[maior] = alvo
		var divisor: float = sistema[i][i]
		for k in range(i, n+3): sistema[i][k] /= divisor
		alvos[i] /= divisor
		for j in n + 3:
			if j == i: continue
			var mult: float = sistema[j][i]
			for k in range(i, n+3): sistema[j][k] -= sistema[i][k] * mult
			alvos[j] -= alvos[i] * mult
	return alvos

static func rosto() -> ArrayMesh:
	var pontos := PackedVector2Array()
	for m in MARCAS: pontos.append(Vector2(m[0],m[1])/300.)
	var fatores := ajustar(pontos)
	var n := pontos.size()
	var vertices := PackedVector2Array()
	var raiva := PackedVector2Array()
	var riso := PackedColorArray()
	var indices := PackedInt32Array()
	const COL := 65
	const LIN := 68
	for y in LIN+1:
		for x in COL+1:
			var p := Vector2(100+x*8,32+y*8)
			var q := p/300.
			var delta: Vector4 = fatores[n] + fatores[n+1]*q.x + fatores[n+2]*q.y
			for i in n:
				delta += fatores[i]*radial(q.distance_squared_to(pontos[i]))
			vertices.append(p)
			raiva.append(Vector2(delta.x,delta.y))
			riso.append(Color((delta.z+128.)/255.,(delta.w+128.)/255.,0.,1.))
			if x<COL and y<LIN:
				var k:int = y*(COL+1)+x
				indices.append_array(PackedInt32Array([k,k+1,k+COL+1,k+1,k+COL+2,k+COL+1]))
	var dados := []
	dados.resize(Mesh.ARRAY_MAX)
	dados[Mesh.ARRAY_VERTEX] = vertices
	dados[Mesh.ARRAY_TEX_UV] = raiva
	dados[Mesh.ARRAY_COLOR] = riso
	dados[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,dados)
	return mesh

static func painel(area: Rect2, passo: int = 0) -> ArrayMesh:
	var plano := PlaneMesh.new()
	plano.orientation = PlaneMesh.FACE_Z
	plano.size = area.size
	if passo > 0:
		plano.subdivide_width = ceili(area.size.x/passo)
		plano.subdivide_depth = ceili(area.size.y/passo)
	var dados := plano.get_mesh_arrays()
	var v := PackedVector2Array()
	for p in dados[Mesh.ARRAY_VERTEX]:
		v.append(Vector2(p.x,p.y)+area.get_center())
	dados[Mesh.ARRAY_VERTEX]=v
	dados[Mesh.ARRAY_NORMAL]=null
	dados[Mesh.ARRAY_TANGENT]=null
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,dados)
	return mesh
