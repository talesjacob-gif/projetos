class_name Multidao
extends Node2D
## As outras salas. São cópias da imagem de uma sala, então mais de mil cabem em poucos desenhos.

const VAO := Vector2(596, 936)  # distância entre salas, na mesma medida da nossa
const COLUNAS := 17
const FILEIRAS := 22
const SALA := Vector2(540, 960)

var imagens: Array[Texture2D] = []
var vizinha: Texture2D
var lampejos: Array[Vector3] = []
var relogio := 0.0
var lado_nosso := -1  # depois da foto, a conversa entre as duas salas continua por cima
var nos_respondemos := false


func preparar(salas: Array[Texture2D], ao_lado: Texture2D) -> void:
	imagens = salas
	vizinha = ao_lado
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var acaso := RandomNumberGenerator.new()
	acaso.seed = 127
	for i in 150:
		lampejos.append(Vector3(acaso.randi_range(-COLUNAS, COLUNAS), acaso.randi_range(-FILEIRAS, FILEIRAS), acaso.randf() * TAU))
	var brilhos := Node2D.new()
	brilhos.draw.connect(_piscar.bind(brilhos))
	brilhos.z_index = 1
	add_child(brilhos)
	queue_redraw()


## Troca a vizinha ao vivo por uma foto, quando ela já está pequena.
func parar_vizinha(foto: Texture2D, lado: int, respondemos: bool) -> void:
	vizinha = foto
	lado_nosso = lado
	nos_respondemos = respondemos
	queue_redraw()


func _process(delta: float) -> void:
	relogio += delta
	if get_child_count() > 0 and visible:
		(get_child(0) as Node2D).queue_redraw()


func _draw() -> void:
	if imagens.is_empty():
		return
	var acaso := RandomNumberGenerator.new()
	acaso.seed = 4
	for y in range(-FILEIRAS, FILEIRAS + 1):
		for x in range(-COLUNAS, COLUNAS + 1):
			var qual := acaso.randi() % imagens.size()
			var claro := acaso.randf_range(0.5, 0.85)
			if (x == 0 and y == 0) or (x == 1 and y == 0):
				continue
			draw_texture_rect(imagens[qual], Rect2(Vector2(x, y) * VAO - SALA * 0.5, SALA), false, Color(claro, claro, claro))
	draw_texture_rect(vizinha, Rect2(VAO * Vector2(1, 0) - SALA * 0.5, SALA), false)


## Em cada sala, a quarta luz vai e volta entre as metades, cada uma no seu tempo.
func _piscar(tela: Node2D) -> void:
	for l in lampejos:
		if absf(l.x) < 2 and absf(l.y) < 1:
			continue
		var onda := sin(relogio * 2.1 + l.z)
		_meia_luz(tela, Vector2(l.x, l.y), 0 if onda < 0.0 else 1, absf(onda))
	if lado_nosso >= 0:
		var vez := sin(relogio * 2.4)
		_meia_luz(tela, Vector2.ZERO, lado_nosso, maxf(0.0, vez) if nos_respondemos else 0.0)
		_meia_luz(tela, Vector2(1, 0), 1 - lado_nosso, maxf(0.0, -vez))


func _meia_luz(tela: Node2D, onde: Vector2, lado: int, forca: float) -> void:
	var c := onde * VAO + Sala.LUZES[3] * 2.0 - SALA * 0.5
	tela.draw_circle(c, Sala.RAIO_LUZ * 2.0, Color(0.10, 0.12, 0.12))
	Traco.meia_lua(tela, c, Sala.RAIO_LUZ * 2.0, lado, Color(Sala.AMBAR, 0.2 + forca * 0.8))
