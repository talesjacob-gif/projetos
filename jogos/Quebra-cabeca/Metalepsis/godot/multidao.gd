class_name Multidao
extends Node2D
## As outras salas. Perto, são cópias da imagem de uma sala; longe demais, viram a poeira de poeira.gdshader.

const VAO := Vector2(596, 936)  # distância entre salas, na mesma medida da nossa
const COLUNAS := 17
const FILEIRAS := 22
const SALA := Vector2(540, 960)
const DEPOSITO := Vector2i(6, -8)  # em salas, a partir da nossa
const CENTRO := Vector2(596 * 6, 936 * -8)
const SALAS_ATE := 0.028  # com escala menor que esta, só a poeira
const POEIRA_DESDE := 0.055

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
		lampejos.append(Vector3(acaso.randi_range(-COLUNAS, COLUNAS) + DEPOSITO.x, acaso.randi_range(-FILEIRAS, FILEIRAS) + DEPOSITO.y, acaso.randf() * TAU))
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
		material_poeira.set_shader_parameter("centro", global_position + (CENTRO + Sala.LUZES[3] * 2.0 - SALA * 0.5) * escala)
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
	_desenhar_deposito()
	var acaso := RandomNumberGenerator.new()
	acaso.seed = 4
	for y in range(-FILEIRAS, FILEIRAS + 1):
		for x in range(-COLUNAS, COLUNAS + 1):
			var qual := acaso.randi() % imagens.size()
			var claro := acaso.randf_range(0.5, 0.85)
			var onde := Vector2i(x, y) + DEPOSITO
			if onde == Vector2i.ZERO or onde == Vector2i(1, 0) or (absi(x) <= 1 and absi(y) <= 1):
				continue
			salas.draw_texture_rect(imagens[qual], Rect2(Vector2(onde) * VAO - SALA * 0.5, SALA), false, Color(claro, claro, claro))
	salas.draw_texture_rect(vizinha, Rect2(VAO * Vector2(1, 0) - SALA * 0.5, SALA), false)


## Cada sala tem a sua volta. Todas descem ou sobem pelos vãos até o mesmo depósito.
func _desenhar_deposito() -> void:
	var cor := Color(0.24, 0.22, 0.20)
	var viva := Color(0.55, 0.42, 0.26)
	var largo := VAO.x * (COLUNAS + 0.5)
	for y in range(-FILEIRAS, FILEIRAS + 1):
		var h := CENTRO.y + y * VAO.y + Sala.ESTEIRA_Y * 2.0 - SALA.y * 0.5 + 24.0
		salas.draw_line(Vector2(CENTRO.x - largo, h), Vector2(CENTRO.x + largo, h), cor, 26.0)
		salas.draw_line(Vector2(CENTRO.x - largo, h - 10), Vector2(CENTRO.x + largo, h - 10), viva, 5.0)
	for x in range(-COLUNAS, COLUNAS):
		var v := CENTRO.x + (x + 0.5) * VAO.x
		var alto := VAO.y * (FILEIRAS + 0.5)
		salas.draw_line(Vector2(v, CENTRO.y - alto), Vector2(v, CENTRO.y + alto), cor, 26.0)
		salas.draw_line(Vector2(v - 8, CENTRO.y - alto), Vector2(v - 8, CENTRO.y + alto), viva, 5.0)
	# O depósito: um salão aceso, do tamanho de nove salas, com prateleiras até onde se vê
	var chao := Rect2(CENTRO - VAO * 1.5, VAO * 3.0)
	salas.draw_rect(chao, Color(0.10, 0.09, 0.08))
	for k in 24:
		var y := chao.position.y + 60.0 + k * 115.0
		salas.draw_rect(Rect2(chao.position.x + 50, y, chao.size.x - 100, 70), Color(0.62, 0.46, 0.26))
		salas.draw_rect(Rect2(chao.position.x + 50, y + 58, chao.size.x - 100, 12), Color(0.24, 0.18, 0.12))
		for n in 28:
			salas.draw_rect(Rect2(chao.position.x + 66 + n * 60, y + 12 + (n * 7 + k * 5) % 3 * 8, 38, 44 - (n * 7 + k * 5) % 3 * 8), Color(1.0, 0.82, 0.5).darkened(((n * 13 + k * 29) % 7) * 0.1))


## Em cada sala, a quarta luz vai e volta entre as metades, cada uma no seu tempo.
func _piscar() -> void:
	_correr_pelas_esteiras()
	for l in lampejos:
		if (absf(l.x) < 2 and absf(l.y) < 1) or (absf(l.x - DEPOSITO.x) < 2 and absf(l.y - DEPOSITO.y) < 2):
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


## O que cada sala manda corre pela fileira até a coluna do depósito, e pela coluna até ele.
func _correr_pelas_esteiras() -> void:
	for k in 420:
		var x := (fposmod(k * 7.37, 2.0 * COLUNAS) - COLUNAS)
		var y := float(k * 11 % (2 * FILEIRAS + 1) - FILEIRAS)
		var passo := fposmod(relogio * 0.16 + k * 0.137, 1.0)
		var coluna := (roundf(x * 0.35) + 0.5) * VAO.x  # o vão por onde ele vira
		var fileira := y * VAO.y + Sala.ESTEIRA_Y * 2.0 - SALA.y * 0.5 + 10.0
		var p := Vector2(lerpf(x * VAO.x, coluna, minf(1.0, passo * 2.0)), fileira)
		if passo > 0.5:
			p.y = lerpf(fileira, 0.0, (passo - 0.5) * 2.0)
		if absf(p.y) < VAO.y * 1.5 and absf(p.x) < VAO.x * 1.5:
			continue
		brilhos.draw_rect(Rect2(CENTRO + p - Vector2(22, 16), Vector2(44, 32)), Color(1.0, 0.82, 0.5))
