class_name Sala
extends SubViewport
## Uma sala inteira, desenhada em pixels grandes. O jogo só muda as variáveis abaixo;
## as salas vizinhas do final usam esta mesma cena, com outros valores.

const TAMANHO := Vector2i(270, 480)
const LUZES: Array[Vector2] = [Vector2(53, 126), Vector2(107, 126), Vector2(161, 126), Vector2(215, 126)]
const ENCAIXES: Array[Vector2] = [Vector2(92, 317), Vector2(134, 317), Vector2(176, 317)]
const VAOS: Array[float] = [71.0, 113.0, 155.0, 197.0]
const ALAVANCA := Vector2(218, 308)
const CURSO := 11.0
const MAQUINA := Vector2(50, 308)
const TETO := Vector2(135, 57)
const LAMPIAO_NO_CHAO := Vector2(62, 398)
const TRILHO_Y := 199.0
const PENDURADO := 16.0  # distância do trilho ao meio do lampião
const ESTEIRA_Y := 247.0  # altura do que viaja na esteira
const ENTRADA := 4.0
const SAIDA := 266.0
const RAIO_LUZ := 14.0
const MARCAS_Y := 163.0
## Caminho da corrente: sai da alavanca, passa pelos três encaixes e sobe até a tela.
const FIO: Array[Vector2] = [Vector2(207, 317), Vector2(176, 317), Vector2(134, 317), Vector2(92, 317), Vector2(31, 317), Vector2(31, 182)]

const FORA := Vector2(-60, 247)  # peça que não está à vista
const AMBAR := Color(1.0, 0.78, 0.42)
const FRIO := Color(0.70, 0.96, 0.92)
const CORES_PECA: Array[Color] = [Color(0.83, 0.52, 0.17), Color(0.30, 0.47, 0.58), Color(0.47, 0.55, 0.24), Color(0.56, 0.36, 0.50)]

# O que o jogo muda
var ambiente := 0.0
var teto := 0.0
var lampiao := LAMPIAO_NO_CHAO
var lampiao_forca := 0.0
var encaixes: Array[int] = [-1, -1, -1]
var giros: Array[int] = [0, 0, 0, 0]
var giro_visto: Array[float] = [0.0, 0.0, 0.0, 0.0]
var pecas: Array[Vector2] = [FORA, FORA, FORA, FORA]
var riscada: Array[bool] = [false, false, false, true]
var bilhetes: Array[Vector2] = []  # papéis à vista: na esteira ou na mão
var bilhete_na_mao := false
var rolou := 0.0  # quanto a esteira já andou
var falha := 0.0  # a tela treme quando chega algo de outra sala
var segurada := -1
var alavanca := 0.0
var corrente := -1.0
var acesas: Array[bool] = [false, false, false, false]
var brilho: Array[Vector2] = [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]
var outro := Vector2.ZERO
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
	for i in 4:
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
	falha = move_toward(falha, 0.0, delta * 0.8)
	moveis.queue_redraw()
	frente.queue_redraw()
	luz.queue_redraw()
	halo.queue_redraw()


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
	# A tela. Por enquanto parece só um vidro escuro com quatro luzes atrás
	t.draw_rect(Rect2(26, 70, 218, 114), Color(0.13, 0.12, 0.12))
	t.draw_rect(Rect2(28, 72, 214, 110), Color(0.42, 0.39, 0.35))
	t.draw_rect(Rect2(28, 72, 214, 1), Color(0.60, 0.55, 0.48))
	t.draw_rect(Rect2(33, 77, 204, 100), Color(0.07, 0.09, 0.10))
	t.draw_rect(Rect2(34, 78, 202, 98), Color(0.17, 0.21, 0.22))
	t.draw_colored_polygon(PackedVector2Array([Vector2(150, 78), Vector2(178, 78), Vector2(130, 176), Vector2(102, 176)]), Color(0.21, 0.25, 0.26))
	for p: Vector2 in [Vector2(30, 74), Vector2(240, 74), Vector2(30, 180), Vector2(240, 180)]:
		t.draw_rect(Rect2(p - Vector2.ONE, Vector2(2, 2)), Color(0.22, 0.2, 0.18))
	# Lâmpada do teto
	t.draw_rect(Rect2(112, 49, 46, 15), Color(0.24, 0.19, 0.15))
	# Fio da parede e trilho do lampião
	t.draw_polyline(PackedVector2Array([Vector2(31, 290), Vector2(31, 184)]), Color(0.12, 0.12, 0.12), 3.0)
	t.draw_rect(Rect2(36, TRILHO_Y - 1, 198, 3), Color(0.20, 0.18, 0.17))
	t.draw_rect(Rect2(36, TRILHO_Y - 1, 198, 1), Color(0.55, 0.50, 0.44))
	for x: float in [38.0, 134.0, 230.0]:
		t.draw_rect(Rect2(x - 1, TRILHO_Y - 6, 3, 7), Color(0.20, 0.18, 0.17))
	# Pés da esteira
	for x: float in [48.0, 134.0, 220.0]:
		t.draw_rect(Rect2(x - 3, 266, 6, 22), Color(0.17, 0.17, 0.18))
		t.draw_rect(Rect2(x - 2, 266, 2, 22), Color(0.34, 0.34, 0.34))


func _desenhar_moveis() -> void:
	var t := moveis
	# Esteira: entra por uma parede e sai pela outra
	t.draw_rect(Rect2(10, 253, 250, 14), Color(0.10, 0.10, 0.11))
	t.draw_rect(Rect2(10, 254, 250, 5), Color(0.30, 0.29, 0.28))
	t.draw_rect(Rect2(10, 254, 250, 1), Color(0.44, 0.43, 0.41))
	var x := fposmod(rolou, 12.0) - 2.0
	while x < 258.0:
		if x > 10.0:
			t.draw_rect(Rect2(x, 254, 1, 5), Color(0.16, 0.16, 0.16))
		x += 12.0
	for k in 11:
		var c := Vector2(20 + k * 23, 263)
		t.draw_circle(c, 3.0, Color(0.38, 0.37, 0.35))
		t.draw_line(c, c + Vector2.from_angle(rolou * 0.33) * 2.5, Color(0.14, 0.14, 0.14), 1.0)
	for i in 4:
		if i != segurada and pecas[i].y < 285.0:
			_peca(t, i, pecas[i], 0.0)
	for k in bilhetes.size():
		if not (bilhete_na_mao and k == bilhetes.size() - 1):
			_bilhete(t, bilhetes[k])
	# As duas bocas, baixas, com tiras de borracha
	for lado: float in [-1.0, 1.0]:
		var c := 135.0 + lado * 122.0
		t.draw_rect(Rect2(135.0 + lado * 135.0 - (0.0 if lado < 0 else 14.0), 232, 14, 38), Color.BLACK)
		t.draw_rect(Rect2(c - 7, 230, 14, 5), Color(0.16, 0.17, 0.18))
		for k in 3:
			var perto := 0.0
			for p: Vector2 in pecas + bilhetes:
				perto = maxf(perto, 1.0 - absf(p.x - c) / 16.0)
			var abre := perto * 5.0
			t.draw_line(Vector2(c - 4 + k * 4, 235), Vector2(c - 4 + k * 4 + abre, 254 - perto * 3.0), Color(0.09, 0.09, 0.10), 3.0)


func pega_da_alavanca() -> Vector2:
	return ALAVANCA + Vector2(0, lerpf(-CURSO, CURSO, alavanca))


func _bilhete(t: Node2D, p: Vector2) -> void:
	var c := p.round()
	t.draw_rect(Rect2(c - Vector2(10, 4), Vector2(20, 13)), Color(0.45, 0.40, 0.33))
	t.draw_rect(Rect2(c - Vector2(10, 5), Vector2(20, 12)), Color(0.86, 0.80, 0.67))
	for k in 3:
		t.draw_rect(Rect2(c + Vector2(-8 + k * 5, -2), Vector2(4, 4)), Color(0.35, 0.30, 0.26), false, 1.0)
	t.draw_line(c + Vector2(-7, 5), c + Vector2(6, 5), Color(0.35, 0.30, 0.26), 1.0)


## O que fica na frente do personagem: a mesa com a máquina, as peças nela e o que está na mão.
func _desenhar_frente() -> void:
	var t := frente
	t.draw_colored_polygon(PackedVector2Array([Vector2(28, 366), Vector2(236, 366), Vector2(242, 378), Vector2(20, 378)]), Color(0, 0, 0, 0.35))
	t.draw_rect(Rect2(36, 338, 6, 34), Color(0.25, 0.19, 0.15))
	t.draw_rect(Rect2(224, 338, 6, 34), Color(0.25, 0.19, 0.15))
	t.draw_colored_polygon(PackedVector2Array([Vector2(38, 300), Vector2(228, 300), Vector2(232, 335), Vector2(34, 335)]), Color(0.52, 0.41, 0.33))
	t.draw_line(Vector2(38, 300), Vector2(228, 300), Color(0.66, 0.54, 0.44), 1.0)
	t.draw_rect(Rect2(34, 335, 198, 8), Color(0.33, 0.25, 0.20))
	t.draw_rect(Rect2(34, 335, 198, 1), Color(0.60, 0.48, 0.39))
	t.draw_polyline(PackedVector2Array(FIO.slice(0, 5)), Color(0.16, 0.13, 0.11), 3.0)
	for c in ENCAIXES:
		t.draw_rect(Rect2(c - Vector2(13, 13), Vector2(26, 26)), Color(0.22, 0.18, 0.16))
		t.draw_rect(Rect2(c - Vector2(11, 11), Vector2(22, 22)), Color(0.10, 0.09, 0.08))
		t.draw_rect(Rect2(c - Vector2(2, 2), Vector2(4, 4)), Color(0.50, 0.42, 0.30))
	# Máquina que anota: o papel desce pela frente da mesa
	t.draw_rect(Rect2(MAQUINA - Vector2(14, 16), Vector2(28, 25)), Color(0.13, 0.13, 0.13))
	t.draw_rect(Rect2(MAQUINA - Vector2(12, 14), Vector2(24, 21)), Color(0.42, 0.43, 0.42))
	t.draw_rect(Rect2(MAQUINA - Vector2(12, 14), Vector2(24, 2)), Color(0.58, 0.59, 0.57))
	t.draw_rect(Rect2(MAQUINA - Vector2(9, 0), Vector2(18, 2)), Color(0.06, 0.06, 0.06))
	var alto := 8.0 + minf(linhas, 6) * 3.0 + papel_novo * 3.0
	t.draw_rect(Rect2(MAQUINA + Vector2(-8, 1), Vector2(16, alto)), Color(0.86, 0.80, 0.67))
	for i in mini(linhas, 6):
		t.draw_line(MAQUINA + Vector2(-6, alto - 3 - i * 3), MAQUINA + Vector2(5 - (i * 5) % 6, alto - 3 - i * 3), Color(0.35, 0.30, 0.26), 1.0)
	# Alavanca
	t.draw_rect(Rect2(ALAVANCA - Vector2(10, 20), Vector2(20, 40)), Color(0.13, 0.13, 0.13))
	t.draw_rect(Rect2(ALAVANCA - Vector2(8, 18), Vector2(16, 36)), Color(0.40, 0.39, 0.37))
	t.draw_rect(Rect2(ALAVANCA - Vector2(2, 15), Vector2(4, 30)), Color(0.08, 0.08, 0.08))
	var pega := pega_da_alavanca()
	t.draw_line(ALAVANCA, pega, Color(0.55, 0.55, 0.55), 3.0)
	t.draw_rect(Rect2(pega - Vector2(7, 3), Vector2(14, 7)), Color(0.35, 0.12, 0.10))
	t.draw_rect(Rect2(pega - Vector2(7, 3), Vector2(14, 3)), Color(0.72, 0.30, 0.22))
	for i in 4:
		if i != segurada and pecas[i].y >= 285.0:
			_peca(t, i, pecas[i], 0.0)
	if segurada >= 0:
		_peca(t, segurada, pecas[segurada], 2.0)
	if bilhete_na_mao:
		_bilhete(t, bilhetes[-1])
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
	if riscada[i]:
		Traco.riscos(t, c + Vector2(4, 3), 6.0, cor.darkened(0.8), 1.0)


func _desenhar_luz() -> void:
	var t := luz
	# Lâmpada do teto e lampião brilham por cima da escuridão
	var cor_teto := Color(0.12, 0.10, 0.08).lerp(Color(1.0, 0.86, 0.58), clampf(teto * 1.6, 0, 1))
	t.draw_rect(Rect2(116, 55, 38, 6), Color(cor_teto, clampf(teto * 4.0 + ambiente, 0, 1)))
	for i in 4:
		_lampada(i)
		_marcas(i)
	_fio_aceso()
	_falha_na_tela()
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


## As marcas riscadas no vidro, sob cada luz. Ficam quase invisíveis até o lampião passar perto.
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
			t.draw_line(c + Vector2(-18, 0), c + Vector2(-2, 0), cor[0], 2.0)
			Traco.cheio(t, 1, c + Vector2(-18, 0), 7.0, cor[0])
			Traco.cheio(t, 2, c + Vector2(-1, 0), 7.0, cor[0])
			Traco.riscado(t, 0, c + Vector2(18, 0), 7.0, cor[1])
			_ligacoes(c, topo, 11, 18, cor)
		3:
			Traco.cheio(t, 2, c + Vector2(-13, 0), 8.5, cor[0])
			Traco.cheio(t, 3, c + Vector2(13, 0), 8.5, cor[1])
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


## Interferência na tela: riscas que correm, por um instante.
func _falha_na_tela() -> void:
	if falha <= 0.0:
		return
	for k in 7:
		var y := 80.0 + fposmod(k * 37.0 + floorf(relogio * 14.0) * 23.0, 94.0)
		var de := fposmod(k * 53.0 + floorf(relogio * 11.0) * 31.0, 120.0)
		luz.draw_rect(Rect2(36 + de, y, 40 + k * 5, 1), Color(FRIO, falha * 0.6))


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
