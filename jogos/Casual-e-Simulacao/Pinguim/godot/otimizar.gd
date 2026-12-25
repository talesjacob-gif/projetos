extends RefCounted
## Descarta apenas linhas e colunas transparentes da grade original.
## Os vértices, a textura e o espaço de coordenadas do editor são preservados.
const Ator := preload("res://personagem.gd")

static func preparar(ator: Ator) -> void:
	var grade: Array = ator.camadas[0].no.mesh.surface_get_arrays(0)
	var pontos: PackedVector2Array = grade[Mesh.ARRAY_VERTEX]
	var uv: PackedVector2Array = grade[Mesh.ARRAY_TEX_UV]
	var passo := Vector2(750.0 / Ator.COLUNAS, 800.0 / Ator.LINHAS)
	for camada: Dictionary in ator.camadas:
		var no: MeshInstance2D = camada.no
		var imagem := no.texture.get_image()
		imagem.fix_alpha_edges()
		no.texture.update(imagem)
		var area := imagem.get_used_rect().grow(2)
		var inicio := Vector2i((Vector2(area.position)/passo).floor()).max(Vector2i.ZERO)
		var fim := Vector2i((Vector2(area.end)/passo).ceil()).min(Vector2i(Ator.COLUNAS,Ator.LINHAS))
		var vertices := PackedVector2Array()
		var coords := PackedVector2Array()
		var indices := PackedInt32Array()
		var largura := fim.x - inicio.x + 1
		for y in range(inicio.y,fim.y+1):
			var i := y * (Ator.COLUNAS+1) + inicio.x
			vertices.append_array(pontos.slice(i,i+largura))
			coords.append_array(uv.slice(i,i+largura))
			if y == fim.y:
				break
			for x in largura-1:
				var j := (y-inicio.y)*largura+x
				var k := j+largura
				indices.append_array(PackedInt32Array([j,j+1,k,k,j+1,k+1]))
		var itens := []
		itens.resize(Mesh.ARRAY_MAX)
		itens[Mesh.ARRAY_VERTEX] = vertices
		itens[Mesh.ARRAY_TEX_UV] = coords
		itens[Mesh.ARRAY_INDEX] = indices
		var malha := ArrayMesh.new()
		malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,itens)
		no.mesh = malha
