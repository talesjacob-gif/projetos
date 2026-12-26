extends Node2D
## Reprodutor de pacotes v1 e v2. Anexe a um Node2D e chame carregar().
const MALHA = preload("malha.gdshader")
const NEUTRA = [0.0, 0.0, 0.0, 100.0, 0.0]
const COLUNAS := 96
const LINHAS := 100

var dados: Dictionary
var partes: Dictionary
var camadas: Array[Dictionary]
var tempo := 0.0
var toque := -1.0
var indice := 1
var anterior: Dictionary = {}
var expressao: Array = []
var poses: Dictionary = {}
const PISCADAS = [2.68, 6.12, 10.54, 13.4, 13.72, 16.1]
var olhar := Vector2.ZERO
var alvo := Vector2.ZERO

func _grade() -> ArrayMesh:
	var vertices := PackedVector2Array()
	var uv := PackedVector2Array()
	var indices := PackedInt32Array()
	for y in LINHAS + 1:
		for x in COLUNAS + 1:
			var ponto := Vector2(x, y) / Vector2(COLUNAS, LINHAS)
			vertices.append(ponto * Vector2(750, 800))
			uv.append(ponto)
			if x < COLUNAS and y < LINHAS:
				var j := y * (COLUNAS + 1) + x
				var k := j + COLUNAS + 1
				indices.append_array(PackedInt32Array([j, j+1, k, k, j+1, k+1]))
	var itens := []
	itens.resize(Mesh.ARRAY_MAX)
	itens[Mesh.ARRAY_VERTEX] = vertices
	itens[Mesh.ARRAY_TEX_UV] = uv
	itens[Mesh.ARRAY_INDEX] = indices
	var malha := ArrayMesh.new()
	malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, itens)
	return malha

func _pais(b: Dictionary) -> Array:
	var cadeia := [b]
	while b.pai != "":
		if not partes.has(b.pai) or cadeia.size() >= partes.size():
			return []
		b = partes[b.pai]
		cadeia.append(b)
	return cadeia

func _juntas(b: Dictionary) -> Array:
	var lista := []
	for a in dados.partes:
		if a.area == null:
			continue
		for pai in _pais(a):
			if pai.area == null:
				if pai.id == b.id:
					lista.append(a)
				break
	lista.sort_custom(func(a: Dictionary, c: Dictionary) -> bool: return _pais(a).size() > _pais(c).size())
	lista.append_array(_pais(b))
	return lista.filter(func(a: Dictionary) -> bool: return a.ativa)

func carregar(arquivo: String) -> bool:
	var pacote: Variant = JSON.parse_string(FileAccess.get_file_as_string(arquivo))
	if not pacote is Dictionary or (pacote.get("versao") != 1 and pacote.get("versao") != 2) or pacote.get("partes", []).size() > 24 or pacote.get("ciclos", []).size() < 2:
		return false
	for camada in camadas:
		camada.no.queue_free()
	camadas.clear()
	partes.clear()
	dados = pacote
	for b in dados.partes:
		partes[b.id] = b
	for b in dados.partes:
		if _pais(b).is_empty():
			return false
	var grade := _grade()
	for b in dados.partes:
		if b.area != null or not b.ativa:
			continue
		var png: String = dados.imagens[b.id].trim_prefix("data:image/png;base64,")
		var imagem := Image.new()
		if imagem.load_png_from_buffer(Marshalls.base64_to_raw(png)) != OK:
			return false
		imagem.fix_alpha_edges()
		var no := MeshInstance2D.new()
		no.mesh = grade
		no.texture = ImageTexture.create_from_image(imagem)
		var material_pintura := ShaderMaterial.new()
		material_pintura.shader = MALHA
		material_pintura.set_shader_parameter("arte", no.texture)
		if b.has("boca"):
			var dentro := Image.new()
			if dentro.load_png_from_buffer(Marshalls.base64_to_raw(b.boca.imagem.trim_prefix("data:image/png;base64,"))) != OK:
				return false
			material_pintura.set_shader_parameter("interior", ImageTexture.create_from_image(dentro))
			material_pintura.set_shader_parameter("perfil", PackedFloat32Array(b.boca.perfil))
			var a: Array = b.boca.area
			material_pintura.set_shader_parameter("boca", Vector4(a[0],a[1],a[2],a[3]))
		no.material = material_pintura
		add_child(no)
		camadas.append({"no": no, "juntas": _juntas(b)})
	tempo = 0.0
	toque = -1.0
	indice = 1
	anterior.clear()
	olhar = Vector2.ZERO
	alvo = Vector2.ZERO
	_atualizar()
	return true

func reagir(nome: String = "") -> bool:
	if camadas.is_empty() or not dados.movimentos.toque:
		return false
	var escolhido := 1
	if nome != "":
		escolhido = dados.ciclos.find_custom(func(c: Dictionary) -> bool: return c.nome == nome)
		if escolhido < 1:
			return false
	# Capture a mistura já exibida, inclusive durante uma interrupção anterior.
	anterior = {"partes": poses, "face": expressao} if toque >= 0 else {}
	indice = escolhido
	toque = 0.0
	return true

func seguir(local: Vector2) -> void:
	alvo = ((local - Vector2(375,400)) / Vector2(300,340)).clamp(-Vector2.ONE, Vector2.ONE)

func _interpolar(ciclo: Dictionary, id: String, t: float) -> Array:
	var lista: Array = ciclo.poses
	var a: Dictionary = lista[0]
	var b: Dictionary = lista[-1]
	for i in range(1,lista.size()-1):
		if dados.versao >= 2 and not lista[i].ajustes.has(id):
			continue
		if lista[i].t >= t:
			b = lista[i]
			break
		a = lista[i]
	var x: Array = a.ajustes.get(id, NEUTRA)
	var y: Array = b.ajustes.get(id, NEUTRA)
	var f := clampf((t-a.t)/(b.t-a.t), 0, 1)
	var w := f*f*(3-2*f) + float(dados.elasticidade)*0.004*pow(sin(PI*f),2)
	var resultado := []
	for j in 5:
		resultado.append(lerpf(x[j], y[j], w))
	return resultado

func _rosto(ciclo: Dictionary, t: float) -> Array:
	if not ciclo.has("expressoes"):
		return [0.,0.,0.,0.,0.,0.]
	var lista: Array = ciclo.expressoes
	var i := 1
	while i < lista.size()-1 and lista[i][0] < t:
		i += 1
	var f := smoothstep(float(lista[i-1][0]),float(lista[i][0]),t)
	var resultado := []
	for j in range(1,7):
		resultado.append(lerpf(lista[i-1][j],lista[i][j],f))
	return resultado

func _amostrar() -> void:
	poses = {}
	if toque < 0:
		expressao = [0.,0.,0.,0.,0.,0.]
		return
	var reacao: Dictionary = dados.ciclos[indice]
	var t: float = toque/reacao.duracao
	var peso := smoothstep(0., minf(.14,reacao.duracao/2.),toque)
	if peso >= 1.:
		anterior = {}
	expressao = _rosto(reacao,t)
	if not anterior.is_empty():
		for i in 6:
			expressao[i] = lerpf(anterior.face[i],expressao[i],peso)
	for b in dados.partes:
		var atraso := minf(0.9,b.atraso/1000.0/reacao.duracao)
		var v := _interpolar(reacao,b.id,maxf(0,t-atraso*4*t*(1-t)))
		if not anterior.is_empty():
			for i in 5:
				v[i] = lerpf(anterior.partes[b.id][i],v[i],peso)
		poses[b.id] = v

func _piscada(segundos: float) -> float:
	var t := fposmod(segundos,17.)
	var distancia := 17.
	for instante in PISCADAS:
		distancia = minf(distancia, absf(t-instante))
	return exp(-pow(distancia/.075,2))

func _transformar(b: Dictionary) -> Array:
	var ciclo: Dictionary = dados.ciclos[0]
	var atraso: float = b.atraso/1000.0
	var fase := fposmod((tempo-atraso)/ciclo.duracao,1)
	var v := _interpolar(ciclo,b.id,fase)
	if toque >= 0:
		for j in 5:
			v[j] += poses[b.id][j] - NEUTRA[j]
	var ang: float = b.angulo+v[2]
	var sx: float = b.escala*v[3]/10000.0
	var sy := sx
	var onda := sin(fase*TAU)
	if b.papel == "corpo" and dados.movimentos.respirar:
		var ar: float = dados.intensidade*0.00032*onda
		sy *= 1+ar
		sx *= 1-ar*0.45
	if b.papel == "cauda" and dados.movimentos.get("balancar",true):
		ang += float(b.get("balanco",4 if dados.versao == 1 else 0))*onda
	var rad := deg_to_rad(ang)
	var area := Vector4.ZERO
	var olho := Vector4.ZERO
	if b.area != null:
		area = Vector4(b.area[0], b.area[1], b.area[2], b.area[3])
		if b.papel == "olho":
			if dados.movimentos.olhar:
				var foco := olhar.lerp(Vector2(expressao[0],expressao[1]),expressao[2])
				olho.x = foco.x*dados.alcance*0.22
				olho.y = foco.y*dados.alcance*0.13
			if dados.movimentos.piscar:
				olho.z = _piscada(tempo-atraso)
			olho.w = b.get("inclinacao", 0.0)
	return [Vector4(b.x,b.y,b.dx+v[0],b.dy+v[1]),Vector4(cos(rad),sin(rad),sx,sy),
		area,Vector4(b.dobra+v[4],0,0,0),olho]

func _atualizar() -> void:
	_amostrar()
	for camada in camadas:
		var mat: ShaderMaterial = camada.no.material
		var campos := [&"pivos", &"giros", &"regioes", &"efeitos", &"olhos", &"olhares"]
		var valores := []
		for i in campos.size():
			var vetor := PackedVector4Array()
			vetor.resize(24 if i < 4 else 4)
			valores.append(vetor)
		var amostras := PackedVector2Array()
		amostras.resize(4)
		var n := 0
		for i in camada.juntas.size():
			var b: Dictionary = camada.juntas[i]
			var v := _transformar(b)
			for j in 4:
				valores[j][i] = v[j]
			if b.papel == "olho" and b.area != null and n < 4:
				var pele: Array = b.get("pele",[b.area[0], b.area[1]-1.22*b.area[3]])
				amostras[n] = Vector2(pele[0],pele[1])
				valores[4][n] = v[2]
				valores[5][n] = v[4]
				n += 1
		mat.set_shader_parameter("amostras",amostras)
		mat.set_shader_parameter("expressao",Vector3(expressao[3],expressao[4],expressao[5]))
		mat.set_shader_parameter("quantidade", camada.juntas.size())
		mat.set_shader_parameter("n_olhos", n)
		for i in campos.size():
			mat.set_shader_parameter(campos[i], valores[i])

func _process(delta: float) -> void:
	if camadas.is_empty():
		return
	tempo += delta
	if toque >= 0:
		toque += delta
		if toque >= dados.ciclos[indice].duracao:
			toque = -1
	olhar = olhar.lerp(alvo,1-exp(-delta*11))
	_atualizar()
