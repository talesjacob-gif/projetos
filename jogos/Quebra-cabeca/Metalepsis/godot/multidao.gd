class_name Multidao
extends Node2D
## As outras salas. Perto, são cópias da imagem de uma sala; longe demais, viram a poeira de poeira.gdshader.
## Todas mostram a mesma tela: um rastro novo aparece em todas no mesmo instante.

const VAO := Vector2(596, 936)  # distância entre salas, na mesma medida da nossa
const COLUNAS := 17
const FILEIRAS := 22
const SALA := Vector2(540, 960)
const FAIXA := Rect2(0, 150, 540, 236)  # o pedaço da sala em que a tela escreve
const SALAS_ATE := 0.028  # com escala menor que esta, só a poeira
const POEIRA_DESDE := 0.055
const APAGA_PULSO := 0.0006

var imagens: Array[Texture2D] = []
var vizinha: Texture2D
var lampejos: Array[Vector2] = []
var relogio := 0.0
var pulso := 0.0
var lado := 0
var parada := false
var salas := Node2D.new()
var telas := Node2D.new()
var brilhos := Node2D.new()
var poeira := ColorRect.new()
var material_poeira := ShaderMaterial.new()
var memoria: Memoria
var copia := SubViewport.new()  # a tela de todos é desenhada uma vez só
var na_copia := Memoria.new()
var na_vizinha := Memoria.new()


func preparar(fotos: Array[Texture2D], ao_lado: Sala, original: Memoria) -> void:
	imagens = fotos
	vizinha = ao_lado.get_texture()
	memoria = original
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var acaso := RandomNumberGenerator.new()
	acaso.seed = 127
	for i in 170:
		lampejos.append(Vector2(acaso.randi_range(-COLUNAS, COLUNAS), acaso.randi_range(-FILEIRAS, FILEIRAS)))
	copia.size = Vector2i(FAIXA.size)
	copia.transparent_bg = true
	copia.disable_3d = true
	copia.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(copia)
	na_copia.position = -FAIXA.position
	copia.add_child(na_copia)
	na_copia.sala = original.sala
	na_vizinha.sala = ao_lado
	na_vizinha.position = VAO * Vector2(1, 0) - SALA * 0.5
	for m: Memoria in [na_copia, na_vizinha]:
		m.rastros = original.rastros  # a mesma lista, não uma cópia
		m.forca = 1.0
		m.chegou = original.chegou
		m.de_outra_sala = true
	salas.draw.connect(_desenhar_salas)
	telas.draw.connect(_desenhar_telas)
	brilhos.draw.connect(_piscar)
	brilhos.z_index = 1
	material_poeira.shader = preload("res://poeira.gdshader")
	poeira.material = material_poeira
	poeira.mouse_filter = Control.MOUSE_FILTER_IGNORE
	poeira.visible = false
	poeira.z_index = 2
	poeira.top_level = true
	for no: Node in [salas, telas, na_vizinha, brilhos, poeira]:
		add_child(no)


func pulsar() -> void:
	pulso = 1.0
	lado = 1 - lado


## Troca a vizinha ao vivo por uma foto, quando ela já está pequena.
func parar_vizinha(foto: Texture2D) -> void:
	vizinha = foto
	parada = true
	salas.queue_redraw()


func afastar(escala: float, claridade: float) -> void:
	var some := smoothstep(SALAS_ATE, POEIRA_DESDE, escala)
	var bate := 0.86 + 0.34 * pulso * (1.0 - smoothstep(0.2, 0.5, escala))
	salas.visible = some > 0.0
	brilhos.visible = salas.visible and escala < 0.4
	salas.modulate = Color(some, some, some) * claridade * bate
	brilhos.modulate = Color(some, some, some) * claridade
	telas.modulate.a = smoothstep(0.07, 0.14, escala)
	telas.visible = telas.modulate.a > 0.0
	na_vizinha.modulate.a = telas.modulate.a
	na_vizinha.visible = telas.visible
	if not telas.visible:
		copia.render_target_update_mode = SubViewport.UPDATE_DISABLED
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
		material_poeira.set_shader_parameter("pulso", pulso)


func _process(delta: float) -> void:
	relogio += delta
	pulso = move_toward(pulso, 0.0, delta * 2.6)
	if not visible or memoria == null:
		return
	if telas.visible:
		for m: Memoria in [na_copia, na_vizinha]:
			m.entrando = memoria.entrando
			m.pedido = memoria.pedido
			m.mostra_pedido = memoria.mostra_pedido
			m.mostra_marcas = memoria.mostra_marcas
			m.abre = memoria.abre
			m.relogio = memoria.relogio
			m.queue_redraw()
	if brilhos.visible:
		brilhos.queue_redraw()


func _desenhar_salas() -> void:
	if imagens.is_empty():
		return
	var acaso := RandomNumberGenerator.new()
	acaso.seed = 4
	for y in range(-FILEIRAS, FILEIRAS + 1):
		for x in range(-COLUNAS, COLUNAS + 1):
			var qual := acaso.randi() % imagens.size()
			var claro := acaso.randf_range(0.5, 0.85)
			if y == 0 and (x == 0 or x == 1):
				continue
			salas.draw_texture_rect(imagens[qual], Rect2(Vector2(x, y) * VAO - SALA * 0.5, SALA), false, Color(claro, claro, claro))
	salas.draw_texture_rect(vizinha, Rect2(VAO * Vector2(1, 0) - SALA * 0.5, SALA), false)


func _desenhar_telas() -> void:
	for y in range(-9, 10):  # além daqui a tela já é pequena demais para ler
		for x in range(-7, 8):
			if not (y == 0 and (x == 0 or x == 1)):
				telas.draw_texture_rect(copia.get_texture(), Rect2(Vector2(x, y) * VAO - SALA * 0.5 + FAIXA.position, FAIXA.size), false, Color(0.85, 0.85, 0.85))


## A quarta luz de cada sala responde junto com todas as outras.
func _piscar() -> void:
	for l in lampejos:
		if absf(l.y) < 1.0 and l.x > -1.0 and l.x < 2.0:
			continue
		var c := l * VAO + Sala.LUZES[3] * 2.0 - SALA * 0.5
		brilhos.draw_circle(c, Sala.RAIO_LUZ * 2.0, Color(0.10, 0.12, 0.12))
		Traco.meia_lua(brilhos, c, Sala.RAIO_LUZ * 2.0, lado, Color(Sala.AMBAR, 0.25 + pulso * 0.75))
