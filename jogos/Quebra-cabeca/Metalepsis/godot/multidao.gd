class_name Multidao
extends Node2D
## As outras salas. Perto, são cópias da imagem de uma sala; longe demais, viram a poeira de poeira.gdshader.

const VAO := Vector2(596, 936)  # distância entre salas, na mesma medida da nossa
const COLUNAS := 17
const FILEIRAS := 22
const SALA := Vector2(540, 960)
const SALAS_ATE := 0.028  # com escala menor que esta, só a poeira
const POEIRA_DESDE := 0.055
const LONGE := 1600.0

var imagens: Array[Texture2D] = []
var vizinha: Texture2D
var lampejos: Array[Vector3] = []
var relogio := 0.0
var lado_nosso := -1  # depois da foto, a conversa entre as duas salas continua por cima
var parada := false
var salas := Node2D.new()
var brilhos := Node2D.new()
var poeira := ColorRect.new()
var material_poeira := ShaderMaterial.new()


func preparar(fotos: Array[Texture2D], ao_lado: Texture2D) -> void:
	imagens = fotos
	vizinha = ao_lado
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var acaso := RandomNumberGenerator.new()
	acaso.seed = 127
	for i in 150:
		lampejos.append(Vector3(acaso.randi_range(-COLUNAS, COLUNAS), acaso.randi_range(-FILEIRAS, FILEIRAS), acaso.randf() * TAU))
	salas.draw.connect(_desenhar_salas)
	brilhos.draw.connect(_piscar)
	brilhos.z_index = 1
	material_poeira.shader = preload("res://poeira.gdshader")
	poeira.material = material_poeira
	poeira.mouse_filter = Control.MOUSE_FILTER_IGNORE
	poeira.visible = false
	poeira.z_index = 2
	poeira.top_level = true
	for no: Node in [salas, brilhos, poeira]:
		add_child(no)


## Troca a vizinha ao vivo por uma foto, quando ela já está pequena.
func parar_vizinha(foto: Texture2D, lado: int) -> void:
	vizinha = foto
	lado_nosso = lado
	parada = true
	salas.queue_redraw()


func afastar(escala: float, claridade: float) -> void:
	var some := smoothstep(SALAS_ATE, POEIRA_DESDE, escala)
	salas.visible = some > 0.0
	brilhos.visible = salas.visible
	salas.modulate = Color(some, some, some) * claridade
	brilhos.modulate = salas.modulate
	poeira.visible = escala < POEIRA_DESDE
	if poeira.visible:
		var area := get_viewport_rect().size
		poeira.position = Vector2.ZERO
		poeira.size = area
		material_poeira.set_shader_parameter("tela", area)
		# A grade passa pela quarta luz de cada sala, para o ponto nascer onde a luz estava
		material_poeira.set_shader_parameter("centro", global_position + (Sala.LUZES[3] * 2.0 - SALA * 0.5) * escala)
		material_poeira.set_shader_parameter("vao", VAO * escala)
		material_poeira.set_shader_parameter("forca", (1.0 - some) * claridade)
		material_poeira.set_shader_parameter("tempo", relogio)


func _process(delta: float) -> void:
	relogio += delta
	if visible and brilhos.visible:
		brilhos.queue_redraw()


func _desenhar_salas() -> void:
	if imagens.is_empty():
		return
	# Os canos ligam todas elas
	var cano := Color(0.40, 0.29, 0.22)
	for y in range(-FILEIRAS, FILEIRAS + 1):
		var h := y * VAO.y + Sala.CANO_Y * 2.0 - SALA.y * 0.5
		salas.draw_line(Vector2(-LONGE * 7.0, h), Vector2(LONGE * 7.0, h), cano, 9.0)
	for x in range(-COLUNAS, COLUNAS):
		var v := (x + 0.5) * VAO.x
		salas.draw_line(Vector2(v, -LONGE * 14.0), Vector2(v, LONGE * 14.0), cano.darkened(0.2), 9.0)
	var acaso := RandomNumberGenerator.new()
	acaso.seed = 4
	for y in range(-FILEIRAS, FILEIRAS + 1):
		for x in range(-COLUNAS, COLUNAS + 1):
			var qual := acaso.randi() % imagens.size()
			var claro := acaso.randf_range(0.5, 0.85)
			if (x == 0 and y == 0) or (x == 1 and y == 0):
				continue
			salas.draw_texture_rect(imagens[qual], Rect2(Vector2(x, y) * VAO - SALA * 0.5, SALA), false, Color(claro, claro, claro))
	salas.draw_texture_rect(vizinha, Rect2(VAO * Vector2(1, 0) - SALA * 0.5, SALA), false)


## Em cada sala, a quarta luz vai e volta entre as metades, cada uma no seu tempo.
func _piscar() -> void:
	for l in lampejos:
		if absf(l.x) < 2 and absf(l.y) < 1:
			continue
		var onda := sin(relogio * 2.1 + l.z)
		_meia_luz(Vector2(l.x, l.y), 0 if onda < 0.0 else 1, absf(onda))
	if lado_nosso >= 0:
		var vez := sin(relogio * 2.4)
		_meia_luz(Vector2.ZERO, lado_nosso, maxf(0.0, vez))
		_meia_luz(Vector2(1, 0), 1 - lado_nosso, maxf(0.0, -vez))


func _meia_luz(onde: Vector2, lado: int, forca: float) -> void:
	var c := onde * VAO + Sala.LUZES[3] * 2.0 - SALA * 0.5
	brilhos.draw_circle(c, Sala.RAIO_LUZ * 2.0, Color(0.10, 0.12, 0.12))
	Traco.meia_lua(brilhos, c, Sala.RAIO_LUZ * 2.0, lado, Color(Sala.AMBAR, 0.2 + forca * 0.8))
