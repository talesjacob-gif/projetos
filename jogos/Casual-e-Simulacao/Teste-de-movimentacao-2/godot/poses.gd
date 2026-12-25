extends RefCounted

# Pares de articulações na pintura de repouso e na expressão, em pixels.
# A origem comum é o canto (180, 705) da prancha de 1152 × 2048.
const ORIGEM := Vector2(180, 195)
const RISO := [
	# Crista, sobrancelhas, pálpebras e narinas.
	Vector4(262,47,239,53), Vector4(484,116,435,74),
	Vector4(153,236,139,219), Vector4(273,180,243,151),
	Vector4(257,306,224,268), Vector4(532,236,479,180),
	Vector4(409,334,357,280), Vector4(476,322,422,259),
	# Cantos da boca, centro do sorriso e queixo.
	Vector4(188,435,179,370), Vector4(361,395,340,367),
	Vector4(563,351,538,244), Vector4(348,558,338,541),
	Vector4(139,405,142,390), Vector4(581,311,571,275),
	# Ombros, cotovelos, quadril, ponta da cauda e pés.
	Vector4(259,531,261,510), Vector4(275,606,253,598),
	Vector4(497,505,528,469), Vector4(524,599,561,571),
	Vector4(397,644,407,704), Vector4(611,569,611,602),
	Vector4(687,397,677,481), Vector4(728,484,725,542),
	Vector4(262,708,285,704), Vector4(623,718,612,722)
]
const RAIVA := [
	# Ao virar de frente, o olho distante passa a ser o da esquerda.
	Vector4(265,46,397,9), Vector4(487,118,478,83),
	Vector4(165,208,133,169), Vector4(304,194,232,253),
	Vector4(489,154,397,199), Vector4(548,178,520,175),
	Vector4(252,312,166,290), Vector4(528,242,445,288),
	Vector4(410,334,232,350), Vector4(476,322,301,351),
	Vector4(185,437,123,461), Vector4(364,396,292,404),
	Vector4(562,353,474,460), Vector4(343,541,316,653),
	Vector4(131,388,57,439), Vector4(590,358,649,398),
	Vector4(261,546,245,620), Vector4(486,525,548,606),
	Vector4(522,600,570,650), Vector4(425,634,415,687),
	Vector4(614,579,658,606), Vector4(685,403,702,410),
	Vector4(718,500,720,506), Vector4(254,720,256,720),
	Vector4(472,728,503,731), Vector4(628,714,647,713)
]

# O campo de deslocamento é calculado só no carregamento. O shader lê em UV
# o vetor até a outra postura. Cada vértice segue as articulações próximas.
static func deslocamento(p: Vector2, pontos: Array, volta: bool) -> Vector2:
	var soma := Vector2.ZERO
	var total := 0.0
	for par: Vector4 in pontos:
		var a := Vector2(par.x, par.y)
		var b := Vector2(par.z, par.w)
		var distancia := p.distance_squared_to(b if volta else a) + 2450.0
		var peso := 1.0 / (distancia * distancia)
		soma += (a - b if volta else b - a) * peso
		total += peso
	var borda := smoothstep(-55, 90, p.x) * (1.0 - smoothstep(742, 849, p.x))
	borda *= smoothstep(-145, 20, p.y) * (1.0 - smoothstep(735, 818, p.y))
	return soma * (borda / total)

static func malha(pontos: Array, volta: bool) -> ArrayMesh:
	var vertices := PackedVector2Array()
	var delta := PackedVector2Array()
	var indices := PackedInt32Array()
	const COL = 79
	const ROW = 82
	for y in ROW+1:
		for x in COL+1:
			var pt := Vector2(104+x*12, 18+y*12)
			if x==0: pt.x=-4096
			if x==COL: pt.x=5248
			if y==0: pt.y=-2010
			if y==ROW: pt.y=3038
			vertices.append(pt)
			delta.append(deslocamento(pt - ORIGEM, pontos, volta))
			if x<COL and y<ROW:
				var k:int = y*(COL+1)+x
				indices.append_array(PackedInt32Array([k,k+1,k+COL+1,k+1,k+COL+2,k+COL+1]))
	var array := []
	array.resize(Mesh.ARRAY_MAX)
	array[Mesh.ARRAY_VERTEX] = vertices
	array[Mesh.ARRAY_TEX_UV] = delta
	array[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,array)
	return mesh
