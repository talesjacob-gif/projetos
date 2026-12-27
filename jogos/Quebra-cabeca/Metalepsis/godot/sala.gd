class_name Sala
extends SubViewport
## Uma sala inteira, desenhada em pixels grandes. O jogo só muda as variáveis abaixo;
## as salas vizinhas do final usam esta mesma cena, com outros valores.

const TAMANHO := Vector2i(270, 480)
const LUZES: Array[Vector2] = [Vector2(53, 126), Vector2(107, 126), Vector2(161, 126), Vector2(215, 126)]
const ENCAIXES: Array[Vector2] = [Vector2(97, 260), Vector2(139, 260), Vector2(181, 260)]
const BANDEJA: Array[Vector2] = [Vector2(105, 316), Vector2(147, 316), Vector2(189, 316)]
const VAOS: Array[float] = [76.0, 118.0, 160.0, 202.0]  # onde o corpo cabe sem tapar os encaixes
const ALAVANCA := Vector2(224, 258)
const CURSO := 13.0
const MAQUINA := Vector2(44, 256)
const TETO := Vector2(135, 57)
const LAMPIAO_NA_MESA := Vector2(63, 308)
const CANO_Y := 216.0
const PENDURADO := 16.0  # distância do cano ao meio do lampião
const RAIO_LUZ := 14.0
const MARCAS_Y := 163.0
## Caminho da corrente: sai da alavanca, passa pelos três encaixes e sobe até o painel.
const FIO: Array[Vector2] = [Vector2(214, 260), Vector2(181, 260), Vector2(139, 260), Vector2(97, 260), Vector2(76, 260), Vector2(76, 181)]

const AMBAR := Color(1.0, 0.78, 0.42)
const FRIO := Color(0.70, 0.96, 0.92)
const CORES_PECA: Array[Color] = [Color(0.83, 0.52, 0.17), Color(0.30, 0.47, 0.58), Color(0.47, 0.55, 0.24)]

# O que o jogo muda
var ambiente := 0.0
var teto := 0.0
var lampiao := LAMPIAO_NA_MESA
var lampiao_forca := 0.0
var encaixes: Array[int] = [-1, -1, -1]
var giros: Array[int] = [0, 0, 0]
var giro_visto: Array[float] = [0.0, 0.0, 0.0]
var pecas: Array[Vector2] = [Vector2(105, 316), Vector2(147, 316), Vector2(189, 316)]
var segurada := -1
var alavanca := 0.0
var corrente := -1.0
var acesas: Array[bool] = [false, false, false, false]
var brilho: Array[Vector2] = [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]
var outro := Vector2.ZERO
var ondas: Array[Dictionary] = []  # batidas correndo pelo cano
var vista: Array[float] = [0.0, 0.0, 0.0, 0.0]
var aviso_marca: Array[float] = [0.0, 0.0, 0.0, 0.0]
var linhas := 0
var papel_novo := 0.0
var convite := Vector2.ZERO
var convite_forca := 0.0
var relogio := 0.0
var pessoa := Personagem.new()

var fundo := Node2D.new()
var moveis := Node2D.new()
var frente := Node2D.new()
var sombra := ColorRect.new()
var luz := Node2D.new()
var halo := Node2D.new()
var mancha: GradientTexture2D
var material_sombra := ShaderMaterial.new()


func _init() -> void:
	size = TAMANHO
	disable_3d = true
	transparent_bg = false
	canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST


func _ready() -> void:
	var g := Gradient.new()
	g.colors = PackedColorArray([Color(1, 1, 1, 0.75), Color(1, 1, 1, 0.22), Color(1, 1, 1, 0)])
	g.offsets = PackedFloat32Array([0.0, 0.4, 1.0])
	mancha = GradientTexture2D.new()
	mancha.gradient = g
	mancha.fill = GradientTexture2D.FILL_RADIAL
	mancha.fill_from = Vector2(0.5, 0.5)
	mancha.fill_to = Vector2(1.0, 0.5)
	mancha.width = 64
	mancha.height = 64
	fundo.draw.connect(_desenhar_fundo)
	moveis.draw.connect(_desenhar_moveis)
	frente.draw.connect(_desenhar_frente)
	luz.draw.connect(_desenhar_luz)
	halo.draw.connect(_desenhar_halo)
	material_sombra.shader = preload("res://escuridao.gdshader")
	material_sombra.set_shader_parameter("luz_pos", PackedVector2Array(LUZES))
	sombra.material = material_sombra
	sombra.size = Vector2(TAMANHO)
	sombra.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var soma := CanvasItemMaterial.new()
	soma.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	halo.material = soma
	for no: Node in [fundo, moveis, pessoa, frente, sombra, luz, halo]:
		add_child(no)


func atualizar(delta: float) -> void:
	relogio += delta
	for i in 3:
		giro_visto[i] = lerpf(giro_visto[i], giros[i] * PI * 0.5, minf(1.0, delta * 18.0))
	var forca := PackedFloat32Array()
	for i in 4:
		var f := maxf(brilho[i].x, brilho[i].y) * 0.75
		if i == 3:
			f = maxf(f, maxf(outro.x, outro.y) * 0.7)
		forca.append(f)
	var tremor := 1.0 + 0.03 * sin(relogio * 7.0) + 0.02 * sin(relogio * 17.3)
	material_sombra.set_shader_parameter("ambiente", ambiente)
	material_sombra.set_shader_parameter("teto", teto)
	material_sombra.set_shader_parameter("lampiao", Vector3(lampiao.x, lampiao.y, lampiao_forca * tremor))
	material_sombra.set_shader_parameter("luz_forca", forca)
	pessoa.atualizar(delta)
	pessoa.z_index = 1 if pessoa.na_frente_da_mesa() else 0
	sombra.z_index = 2
	luz.z_index = 2
	halo.z_index = 2
	for o in ondas:
		o.idade += delta
	while not ondas.is_empty() and ondas[0].idade > 1.6:
		ondas.pop_front()
	moveis.queue_redraw()
	frente.queue_redraw()
	luz.queue_redraw()
	halo.queue_redraw()


## Uma batida no cano. `x` é onde ela nasce; as que vêm de fora nascem além da parede.
func bater(x: float, de_fora: bool, forca: float = 1.0) -> void:
	ondas.append({"x": x, "idade": 0.0, "fora": de_fora, "forca": forca})


func _desenhar_fundo() -> void:
	var t := fundo
	var linha := Color(0.30, 0.38, 0.38)
	t.draw_rect(Rect2(0, 0, 270, 480), Color.BLACK)
	t.draw_colored_polygon(PackedVector2Array([Vector2(12, 32), Vector2(258, 32), Vector2(268, 452), Vector2(2, 452)]), Color(0.17, 0.21, 0.24))
	t.draw_colored_polygon(PackedVector2Array([Vector2(17, 38), Vector2(26, 44), Vector2(26, 290), Vector2(8, 446)]), Color(0.36, 0.45, 0.45))
	t.draw_colored_polygon(PackedVector2Array([Vector2(253, 38), Vector2(244, 44), Vector2(244, 290), Vector2(262, 446)]), Color(0.36, 0.45, 0.45))
	t.draw_rect(Rect2(26, 44, 218, 246), Color(0.30, 0.44, 0.45))
	for i in 6:
		t.draw_line(Vector2(26, 60 + i * 42), Vector2(244, 60 + i * 42), Color(0.26, 0.39, 0.40), 1.0)
	t.draw_colored_polygon(PackedVector2Array([Vector2(26, 290), Vector2(244, 290), Vector2(262, 446), Vector2(8, 446)]), Color(0.40, 0.49, 0.48))
	for i in 9:
		var a := i / 8.0
		t.draw_line(Vector2(lerpf(26, 244, a), 290), Vector2(lerpf(8, 262, a), 446), linha, 1.0)
	for y: float in [310.0, 334.0, 364.0, 402.0]:
		var a := (y - 290.0) / 156.0
		t.draw_line(Vector2(lerpf(26, 8, a), y), Vector2(lerpf(244, 262, a), y), linha, 1.0)
	t.draw_rect(Rect2(26, 285, 218, 6), Color(0.22, 0.31, 0.32))
	t.draw_rect(Rect2(4, 444, 262, 10), Color(0.24, 0.29, 0.33))
	t.draw_rect(Rect2(4, 444, 262, 2), Color(0.42, 0.48, 0.50))
	# Placa
	t.draw_rect(Rect2(40, 71, 190, 25), Color(0.13, 0.13, 0.13))
	t.draw_rect(Rect2(42, 73, 186, 21), Color(0.25, 0.23, 0.21))
	# Painel das luzes
	t.draw_rect(Rect2(28, 102, 214, 80), Color(0.15, 0.14, 0.13))
	t.draw_rect(Rect2(30, 104, 210, 76), Color(0.46, 0.42, 0.37))
	t.draw_rect(Rect2(30, 104, 210, 1), Color(0.60, 0.55, 0.48))
	t.draw_rect(Rect2(30, 147, 210, 33), Color(0.38, 0.35, 0.31))
	for p: Vector2 in [Vector2(34, 108), Vector2(236, 108), Vector2(34, 176), Vector2(236, 176)]:
		t.draw_rect(Rect2(p - Vector2.ONE, Vector2(3, 3)), Color(0.22, 0.2, 0.18))
	# Lâmpada do teto
	t.draw_rect(Rect2(112, 49, 46, 15), Color(0.24, 0.19, 0.15))
	# Fio da parede
	t.draw_polyline(PackedVector2Array(FIO.slice(4)), Color(0.12, 0.12, 0.12), 3.0)
	# Máquina, na altura das mãos: três encaixes, alavanca e o rolo que anota
	t.draw_rect(Rect2(74, 236, 132, 49), Color(0.15, 0.15, 0.15))
	t.draw_rect(Rect2(76, 238, 128, 45), Color(0.36, 0.35, 0.33))
	t.draw_rect(Rect2(76, 238, 128, 2), Color(0.52, 0.50, 0.46))
	t.draw_polyline(PackedVector2Array(FIO.slice(0, 5)), Color(0.14, 0.12, 0.11), 3.0)
	for c in ENCAIXES:
		t.draw_rect(Rect2(c - Vector2(13, 13), Vector2(26, 26)), Color(0.20, 0.17, 0.15))
		t.draw_rect(Rect2(c - Vector2(11, 11), Vector2(22, 22)), Color(0.09, 0.08, 0.08))
		t.draw_rect(Rect2(c - Vector2(2, 2), Vector2(4, 4)), Color(0.50, 0.42, 0.30))
	t.draw_rect(Rect2(ALAVANCA - Vector2(11, 23), Vector2(22, 46)), Color(0.15, 0.15, 0.15))
	t.draw_rect(Rect2(ALAVANCA - Vector2(9, 21), Vector2(18, 42)), Color(0.40, 0.39, 0.37))
	t.draw_rect(Rect2(ALAVANCA - Vector2(2, 17), Vector2(4, 34)), Color(0.08, 0.08, 0.08))
	t.draw_rect(Rect2(MAQUINA - Vector2(15, 20), Vector2(30, 17)), Color(0.15, 0.15, 0.15))
	t.draw_rect(Rect2(MAQUINA - Vector2(13, 18), Vector2(26, 13)), Color(0.40, 0.42, 0.42))
	t.draw_rect(Rect2(MAQUINA - Vector2(10, 7), Vector2(20, 2)), Color(0.06, 0.06, 0.06))


func _desenhar_moveis() -> void:
	var t := moveis
	_cano(t)
	# Papel pendurado: cada linha é uma tentativa ou uma batida
	var alto := 10.0 + minf(linhas, 6) * 2.0 + papel_novo * 3.0
	t.draw_rect(Rect2(MAQUINA + Vector2(-9, -5), Vector2(18, alto)), Color(0.80, 0.74, 0.62))
	for i in mini(linhas, 6):
		t.draw_line(MAQUINA + Vector2(-6, alto - 8 - i * 2), MAQUINA + Vector2(5 - (i * 5) % 6, alto - 8 - i * 2), Color(0.35, 0.30, 0.26), 1.0)
	# Alavanca
	var pega := pega_da_alavanca()
	t.draw_line(ALAVANCA, pega, Color(0.55, 0.55, 0.55), 3.0)
	t.draw_rect(Rect2(pega - Vector2(7, 3), Vector2(14, 7)), Color(0.35, 0.12, 0.10))
	t.draw_rect(Rect2(pega - Vector2(7, 3), Vector2(14, 3)), Color(0.72, 0.30, 0.22))
	for i in 3:
		if i != segurada and pecas[i].y < 285.0:
			_peca(t, i, pecas[i], 0.0)


func pega_da_alavanca() -> Vector2:
	return ALAVANCA + Vector2(0, lerpf(-CURSO, CURSO, alavanca))


## O cano atravessa as duas paredes. Cada batida treme e corre por ele.
func _cano(t: Node2D) -> void:
	var x := 14.0
	while x < 256.0:
		var y := CANO_Y + tremor_do_cano(x + 3.0)
		if x < 26.0 or x >= 244.0:
			y += absf(clampf(x, 26.0, 244.0) - x) * 0.25
		t.draw_rect(Rect2(x, y - 3, 6, 7), Color(0.18, 0.15, 0.13))
		t.draw_rect(Rect2(x, y - 2, 6, 4), Color(0.52, 0.36, 0.26))
		t.draw_rect(Rect2(x, y - 2, 6, 1), Color(0.74, 0.55, 0.40))
		x += 6.0
	for c: float in [29.0, 134.0, 241.0]:
		t.draw_rect(Rect2(c - 3, CANO_Y - 5, 6, 11), Color(0.22, 0.20, 0.19))
		t.draw_rect(Rect2(c - 2, CANO_Y - 4, 4, 9), Color(0.48, 0.45, 0.42))


func tremor_do_cano(x: float) -> float:
	var y := 0.0
	for o in ondas:
		var longe := absf(absf(x - o.x) - o.idade * 420.0)
		var forca: float = o.forca * maxf(0.0, 1.0 - o.idade * 1.1)
		y += maxf(0.0, 1.0 - longe / 30.0) * 2.4 * forca * sin(relogio * 90.0 + x)
		y += sin(o.idade * 70.0 + x * 0.2) * 0.9 * forca * float(o.idade > 0.1)
	return clampf(roundf(y), -3.0, 3.0)


## O que fica na frente do personagem: a mesa, as peças nela e a peça na mão.
func _desenhar_frente() -> void:
	var t := frente
	t.draw_colored_polygon(PackedVector2Array([Vector2(34, 366), Vector2(226, 366), Vector2(236, 378), Vector2(26, 378)]), Color(0, 0, 0, 0.35))
	t.draw_rect(Rect2(46, 338, 6, 34), Color(0.25, 0.19, 0.15))
	t.draw_rect(Rect2(208, 338, 6, 34), Color(0.25, 0.19, 0.15))
	t.draw_colored_polygon(PackedVector2Array([Vector2(46, 302), Vector2(210, 302), Vector2(216, 333), Vector2(40, 333)]), Color(0.52, 0.41, 0.33))
	t.draw_line(Vector2(46, 302), Vector2(210, 302), Color(0.66, 0.54, 0.44), 1.0)
	t.draw_line(Vector2(43, 318), Vector2(213, 318), Color(0.46, 0.36, 0.29), 1.0)
	t.draw_rect(Rect2(40, 333, 176, 8), Color(0.33, 0.25, 0.20))
	t.draw_rect(Rect2(40, 333, 176, 1), Color(0.60, 0.48, 0.39))
	for i in 3:
		if i != segurada and pecas[i].y >= 285.0:
			_peca(t, i, pecas[i], 0.0)
	if segurada >= 0:
		_peca(t, segurada, pecas[segurada], 2.0)
	pessoa.desenhar_braco(t)


func _peca(t: Node2D, i: int, p: Vector2, altura: float) -> void:
	if altura > 0.0 and p.y > 285.0:
		t.draw_rect(Rect2(p - Vector2(8, 4), Vector2(18, 16)), Color(0, 0, 0, 0.4))
	var c := (p - Vector2(0, altura)).round()
	var cor := CORES_PECA[i]
	t.draw_rect(Rect2(c - Vector2(9, 8), Vector2(18, 19)), cor.darkened(0.55))
	t.draw_rect(Rect2(c - Vector2(9, 9), Vector2(18, 17)), cor.darkened(0.12))
	t.draw_rect(Rect2(c - Vector2(9, 9), Vector2(18, 1)), cor.lightened(0.3))
	Traco.cheio(t, i, c + Vector2(0, 0), 6.5, cor.darkened(0.5), giro_visto[i])
	Traco.cheio(t, i, c + Vector2(0, -1), 6.5, cor.lightened(0.6), giro_visto[i])


func _desenhar_luz() -> void:
	var t := luz
	# Lâmpada do teto e lampião brilham por cima da escuridão
	var cor_teto := Color(0.12, 0.10, 0.08).lerp(Color(1.0, 0.86, 0.58), clampf(teto * 1.6, 0, 1))
	t.draw_rect(Rect2(116, 55, 38, 6), Color(cor_teto, clampf(teto * 4.0 + ambiente, 0, 1)))
	for i in 4:
		_lampada(i)
		_marcas(i)
	_fio_aceso()
	_ondas_no_cano()
	if lampiao_forca > 0.01:
		var c := lampiao
		var f := lampiao_forca
		t.draw_rect(Rect2(c + Vector2(-8, 8), Vector2(16, 4)), Color(0.30, 0.22, 0.15, f))
		t.draw_rect(Rect2(c + Vector2(-7, -9), Vector2(14, 17)), Color(0.55, 0.36, 0.16, f))
		t.draw_rect(Rect2(c + Vector2(-5, -7), Vector2(10, 14)), Color(1.0, 0.80, 0.45, f))
		t.draw_rect(Rect2(c + Vector2(-2, -3 + roundf(sin(relogio * 9.0))), Vector2(4, 8)), Color(1.0, 0.97, 0.85, f))
		t.draw_rect(Rect2(c + Vector2(-8, -12), Vector2(16, 3)), Color(0.30, 0.22, 0.15, f))
		t.draw_arc(c + Vector2(0, -12), 6.0, PI, TAU, 8, Color(0.42, 0.32, 0.22, f), 1.0)
	if convite_forca > 0.01:
		var r := 5.0 + 5.0 * convite_forca
		var cor := Color(1, 0.95, 0.8, convite_forca)
		t.draw_line(convite - Vector2(r, 0), convite + Vector2(r, 0), cor, 1.0)
		t.draw_line(convite - Vector2(0, r), convite + Vector2(0, r), cor, 1.0)
		t.draw_rect(Rect2(convite - Vector2(1.5, 1.5), Vector2(3, 3)), cor)


func _lampada(i: int) -> void:
	var t := luz
	var c := LUZES[i]
	var ver := clampf(ambiente * 1.3 + teto + vista[i] * 0.4, 0.0, 1.0)
	t.draw_circle(c, RAIO_LUZ + 3, Color(0.09, 0.09, 0.09, ver))
	for lado in 2:
		var b := brilho[i][lado]
		var cor := Color(0.17, 0.21, 0.21, ver).lerp(AMBAR, clampf(b, 0, 1))
		if i == 3 and outro[lado] > b:
			cor = Color(0.17, 0.21, 0.21, ver).lerp(FRIO, clampf(outro[lado], 0, 1))
		Traco.meia_lua(t, c, RAIO_LUZ, lado, cor)
		if b > 0.3:
			Traco.meia_lua(t, c, RAIO_LUZ * 0.62, lado, Color(1, 0.94, 0.76, (b - 0.3) * 1.2))
	if i > 0:
		t.draw_line(c - Vector2(0, RAIO_LUZ), c + Vector2(0, RAIO_LUZ), Color(0.09, 0.09, 0.09, ver), 2.0)
	t.draw_arc(c, RAIO_LUZ - 5, PI * 1.1, PI * 1.4, 6, Color(1, 1, 1, 0.16 * ver), 1.0)
	if acesas[i]:  # luz completa: além do brilho, ganha raios em volta
		for k in 12:
			var d := Vector2.from_angle(TAU * k / 12.0 + PI / 12.0)
			t.draw_line(c + d * (RAIO_LUZ + 4), c + d * (RAIO_LUZ + 7), AMBAR, 1.0)


## As marcas gravadas sob cada luz. Ficam quase invisíveis até o lampião passar perto.
func _marcas(i: int) -> void:
	var t := luz
	var c := Vector2(LUZES[i].x, MARCAS_Y)
	var base := clampf(0.10 * ambiente + vista[i] * 0.85 + aviso_marca[i], 0.0, 1.0)
	var cor: Array[Color] = []
	for lado in 2:
		var b := maxf(clampf(brilho[i][lado], 0, 1), aviso_marca[i])
		cor.append(Color(0.80, 0.72, 0.58, base).lerp(Color(1.0, 0.93, 0.72, 1.0), b * 0.9))
	var topo := LUZES[i].y + RAIO_LUZ + 4
	match i:
		0:
			Traco.cheio(t, 0, c, 9.0, cor[0])
			t.draw_line(Vector2(c.x, topo), Vector2(c.x, c.y - 11), cor[0], 1.0)
		1:
			Traco.cheio(t, 0, c + Vector2(-13, 0), 8.5, cor[0], PI * 0.5)
			Traco.cheio(t, 1, c + Vector2(13, 0), 8.5, cor[1])
			_ligacoes(c, topo, 13, 13, cor)
		2:
			t.draw_line(c + Vector2(-20, 0), c + Vector2(-4, 0), cor[0], 2.0)
			Traco.cheio(t, 1, c + Vector2(-20, 0), 7.0, cor[0])
			Traco.cheio(t, 2, c + Vector2(-3, 0), 7.0, cor[0])
			Traco.riscado(t, 0, c + Vector2(18, 0), 7.0, cor[1])
			_ligacoes(c, topo, 11, 18, cor)
		3:
			Traco.cheio(t, 2, c + Vector2(-13, 0), 8.5, cor[0])
			Traco.riscado(t, 2, c + Vector2(13, 0), 8.0, cor[1])
			_ligacoes(c, topo, 13, 13, cor)


func _ligacoes(c: Vector2, topo: float, esquerda: float, direita: float, cor: Array[Color]) -> void:
	luz.draw_polyline(PackedVector2Array([Vector2(c.x - 7, topo - 2), Vector2(c.x - esquerda, topo + 3), Vector2(c.x - esquerda, c.y - 11)]), cor[0], 1.0)
	luz.draw_polyline(PackedVector2Array([Vector2(c.x + 7, topo - 2), Vector2(c.x + direita, topo + 3), Vector2(c.x + direita, c.y - 11)]), cor[1], 1.0)


func _fio_aceso() -> void:
	if corrente < 0.0:
		return
	var total := 0.0
	for i in FIO.size() - 1:
		total += FIO[i].distance_to(FIO[i + 1])
	var cabeca := corrente * total
	var andado := 0.0
	for i in FIO.size() - 1:
		var trecho := FIO[i].distance_to(FIO[i + 1])
		var de := clampf(cabeca - 70.0 - andado, 0.0, trecho)
		var ate := clampf(cabeca - andado, 0.0, trecho)
		if ate > de:
			luz.draw_line(FIO[i].lerp(FIO[i + 1], de / trecho), FIO[i].lerp(FIO[i + 1], ate / trecho), AMBAR, 3.0)
		andado += trecho
	for i in 3:  # a peça brilha quando a corrente passa por ela
		var perto := 1.0 - clampf(absf(cabeca - (FIO[0].x - ENCAIXES[i].x)) / 36.0, 0.0, 1.0)
		if encaixes[i] >= 0 and perto > 0.0:
			var id := encaixes[i]
			Traco.cheio(luz, id, ENCAIXES[i] + Vector2(0, -1), 6.5, Color(1, 0.95, 0.78, perto), giro_visto[id])


## A batida corre pelo cano: âmbar quando nasce da mão, fria e com pontas quando vem de fora.
func _ondas_no_cano() -> void:
	for o in ondas:
		var some: float = maxf(0.0, 1.0 - o.idade / 0.75) * o.forca
		if some <= 0.0:
			continue
		var cor := Color(FRIO if o.fora else AMBAR, some)
		for s: float in [-1.0, 1.0]:
			var x: float = o.x + s * o.idade * 420.0
			if x < 16.0 or x > 254.0:
				continue
			luz.draw_line(Vector2(maxf(16.0, x - 8), CANO_Y), Vector2(minf(254.0, x + 8), CANO_Y), cor, 3.0)
			if o.fora:  # a de fora chega com uma seta de pó; não depende da cor
				luz.draw_line(Vector2(x, CANO_Y - 7), Vector2(x, CANO_Y + 7), cor, 1.0)
		if not o.fora:
			luz.draw_arc(Vector2(o.x, CANO_Y), 5.0 + o.idade * 30.0, 0, TAU, 16, Color(AMBAR, some * 0.8), 1.0)
	for o in ondas:  # pó que cai das braçadeiras
		for k in 3:
			var c: float = [29.0, 134.0, 241.0][k]
			var t0: float = o.idade - absf(c - o.x) / 420.0
			if t0 > 0.0 and t0 < 0.9:
				luz.draw_rect(Rect2(c - 1 + k, CANO_Y + 6 + t0 * t0 * 60.0, 1, 1), Color(0.8, 0.75, 0.65, (0.9 - t0) * 0.7 * o.forca))


func _desenhar_halo() -> void:
	if lampiao_forca > 0.01:
		_mancha(lampiao, 46.0, Color(1.0, 0.68, 0.32), 0.42 * lampiao_forca)
	if teto > 0.01:
		_mancha(TETO + Vector2(0, 6), 60.0, Color(1.0, 0.74, 0.40), 0.55 * teto)
	for i in 4:
		for lado in 2:
			var c := LUZES[i] + Vector2(-6 if lado == 0 else 6, 0)
			if brilho[i][lado] > 0.02:
				_mancha(c, 40.0, AMBAR, 0.42 * brilho[i][lado])
			if i == 3 and outro[lado] > 0.02:
				_mancha(c, 44.0, FRIO, 0.45 * outro[lado])


func _mancha(c: Vector2, raio: float, cor: Color, forca: float) -> void:
	halo.draw_texture_rect(mancha, Rect2(c - Vector2(raio, raio), Vector2(raio, raio) * 2.0), false, Color(cor, forca))
