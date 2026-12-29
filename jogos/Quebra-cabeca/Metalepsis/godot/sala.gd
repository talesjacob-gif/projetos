class_name Sala
extends SubViewport
## Uma sala inteira, desenhada em pixels grandes. O jogo só muda as variáveis abaixo;
## as salas vizinhas do final usam esta mesma cena, com outros valores.

const TAMANHO := Vector2i(270, 480)
const LUZES: Array[Vector2] = [Vector2(53, 130), Vector2(107, 130), Vector2(161, 130), Vector2(215, 130)]
const ENCAIXES: Array[Vector2] = [Vector2(92, 317), Vector2(134, 317), Vector2(176, 317)]
const VAOS: Array[float] = [71.0, 113.0, 155.0, 197.0]
const ALAVANCA := Vector2(218, 308)
const CURSO := 11.0
const MAQUINA := Vector2(56, 310)
## A peça nunca muda de tamanho. É a moldura do encaixe que mostra o símbolo que ele gera: uma volta, pequeno; duas, médio;
## três, perto da alavanca, grande.
const MOLDURAS: Array[float] = [11.0, 14.0, 17.0]
const VOLTA := 3.0
const TETO := Vector2(135, 57)
const LUMINARIA := Vector2(60, 219)  # presa na parede
const ESTANTE: Array[Vector2] = [Vector2(55, 250), Vector2(95, 250), Vector2(135, 250), Vector2(175, 250), Vector2(215, 250)]  # onde cada peça mora
const RAIO_LUZ := 14.0
## Caminho da corrente: sai da alavanca, passa pelos três encaixes e sobe até a tela.
const FIO: Array[Vector2] = [Vector2(210, 317), Vector2(176, 317), Vector2(134, 317), Vector2(92, 317), Vector2(35, 317), Vector2(30, 311), Vector2(30, 190)]

const AMBAR := Color(1.0, 0.78, 0.42)
const FRIO := Color(0.70, 0.96, 0.92)
const CORES_PECA: Array[Color] = [Color(0.83, 0.52, 0.17), Color(0.66, 0.33, 0.27), Color(0.66, 0.60, 0.38), Color(0.30, 0.47, 0.58),
	Color(0.47, 0.55, 0.24)]

# O que o jogo muda
var ambiente := 0.0
var teto := 0.0
var lampiao_forca := 0.0
var apagado := 0.0  # 1 com a luminária desligada
var na_mao := -1  # peça que saiu do encaixe e ficou com ele
var elo := [0.0, 0.0]  # ligação entre encaixes vizinhos, acesa quando uma peça gira a outra
var encaixes: Array[int] = [-1, -1, -1]
var giros: Array[int] = [0, 0, 0, 0, 0]
var giro_visto: Array[float] = [0.0, 0.0, 0.0, 0.0, 0.0]
var pecas: Array[Vector2] = [ESTANTE[0], ESTANTE[1], ESTANTE[2], ESTANTE[3], ESTANTE[4]]
var falha := 0.0  # a tela treme quando alguém de fora escreve
var segurada := -1
var alavanca := 0.0
var corrente := -1.0
var acesas: Array[bool] = [false, false, false, false]
var brilho: Array[Vector2] = [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]
var vista: Array[float] = [0.0, 0.0, 0.0, 0.0]
var aviso_marca: Array[float] = [0.0, 0.0, 0.0, 0.0]
var linhas := 0
var papel_novo := 0.0
var destaque := 0.0  # contorno claro em tudo o que se pode tocar
var dica: Dictionary = {}  # o gesto que falta: {encaixe, peca, giro}
var dica_peca := 0.0  # quanto a peça certa brilha na estante
var dica_lugar := 0.0  # e quanto o lugar dela aparece no encaixe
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


## Põe tudo no lugar para outra tentativa.
func arrumar() -> void:
	encaixes.fill(Regras.VAZIO)
	giros.fill(0)
	acesas.fill(false)
	brilho.fill(Vector2.ZERO)
	vista.fill(0.0)
	aviso_marca.fill(0.0)
	na_mao = -1
	segurada = -1
	alavanca = 0.0
	corrente = -1.0
	for id in Regras.PECAS:
		pecas[id] = ESTANTE[id]
	dica = {}
	dica_peca = 0.0
	dica_lugar = 0.0


func atualizar(delta: float) -> void:
	relogio += delta
	for i in Regras.PECAS:
		giro_visto[i] = lerpf(giro_visto[i], giros[i] * PI * 0.5, minf(1.0, delta * 18.0))
	var forca := PackedFloat32Array()
	for i in 4:
		forca.append(maxf(brilho[i].x, brilho[i].y) * 0.75)
	var tremor := 1.0 + 0.03 * sin(relogio * 7.0) + 0.02 * sin(relogio * 17.3)
	material_sombra.set_shader_parameter("ambiente", ambiente * lerpf(1.0, 0.70, apagado))
	material_sombra.set_shader_parameter("teto", teto * lerpf(1.0, 0.15, apagado))
	material_sombra.set_shader_parameter("lampiao", Vector3(LUMINARIA.x, LUMINARIA.y, lampiao_forca * tremor * (1.0 - apagado)))
	material_sombra.set_shader_parameter("luz_forca", forca)
	for i in 2:
		elo[i] = move_toward(elo[i], 0.0, delta * 2.2)
	pessoa.carrega = na_mao >= 0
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
	t.draw_rect(Rect2(26, 70, 218, 122), Color(0.13, 0.12, 0.12))
	t.draw_rect(Rect2(28, 72, 214, 118), Color(0.42, 0.39, 0.35))
	t.draw_rect(Rect2(28, 72, 214, 1), Color(0.60, 0.55, 0.48))
	t.draw_rect(Rect2(33, 77, 204, 108), Color(0.07, 0.09, 0.10))
	t.draw_rect(Rect2(34, 78, 202, 106), Color(0.17, 0.21, 0.22))
	t.draw_colored_polygon(PackedVector2Array([Vector2(150, 78), Vector2(178, 78), Vector2(126, 184), Vector2(98, 184)]), Color(0.21, 0.25, 0.26))
	for p: Vector2 in [Vector2(30, 74), Vector2(240, 74), Vector2(30, 188), Vector2(240, 188)]:
		t.draw_rect(Rect2(p - Vector2.ONE, Vector2(2, 2)), Color(0.22, 0.2, 0.18))
	# Lâmpada do teto
	t.draw_rect(Rect2(112, 49, 46, 15), Color(0.24, 0.19, 0.15))
	# Suporte da luminária
	t.draw_rect(Rect2(LUMINARIA + Vector2(-6, -20), Vector2(12, 4)), Color(0.20, 0.18, 0.17))
	t.draw_rect(Rect2(LUMINARIA + Vector2(-6, -20), Vector2(12, 1)), Color(0.55, 0.50, 0.44))
	t.draw_rect(Rect2(LUMINARIA + Vector2(-2, -17), Vector2(4, 6)), Color(0.30, 0.26, 0.23))
	# Estante das peças, presa na parede
	t.draw_rect(Rect2(30, 266, 210, 5), Color(0.17, 0.24, 0.25))
	t.draw_rect(Rect2(30, 261, 210, 6), Color(0.36, 0.28, 0.22))
	t.draw_rect(Rect2(30, 261, 210, 1), Color(0.62, 0.50, 0.40))
	for x: float in [44.0, 135.0, 226.0]:
		t.draw_rect(Rect2(x - 2, 267, 4, 9), Color(0.22, 0.17, 0.14))
	for c in ESTANTE:  # a marca de poeira de cada peça, para saber onde ela mora
		t.draw_rect(Rect2(c + Vector2(-10, 10), Vector2(20, 1)), Color(0.24, 0.18, 0.14))


func _desenhar_moveis() -> void:
	for i in Regras.PECAS:
		if i != segurada and i != na_mao and pecas[i].y < 285.0:
			_peca(moveis, i, pecas[i], 0.0)
			if dica_peca > 0.0 and dica.get("peca", -1) == i:
				_contorno(moveis, pecas[i], Vector2(12, 12), dica_peca)


func pega_da_alavanca() -> Vector2:
	return ALAVANCA + Vector2(0, lerpf(-CURSO, CURSO, alavanca))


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
	# Um cabo só, da alavanca à tela
	t.draw_polyline(PackedVector2Array(FIO), Color(0.10, 0.09, 0.09), 4.0)
	t.draw_polyline(PackedVector2Array(FIO), Color(0.27, 0.23, 0.20), 1.0)
	for i in 2:  # eixo que liga cada encaixe ao de dentro
		if elo[i] > 0.0:
			t.draw_line(ENCAIXES[i], ENCAIXES[i + 1], Color(AMBAR, elo[i]), 5.0)
	for k in 3:
		var c := ENCAIXES[k]
		var m := Vector2(MOLDURAS[k], MOLDURAS[k])
		for volta in k + 1:
			var v := m - Vector2.ONE * VOLTA * volta
			t.draw_rect(Rect2(c - v, v * 2.0), Color(0.62, 0.52, 0.42))
			t.draw_rect(Rect2(c - v + Vector2.ONE, v * 2.0 - Vector2(2, 2)), Color(0.20, 0.17, 0.15))
		t.draw_rect(Rect2(c - Vector2(9, 9), Vector2(18, 18)), Color(0.10, 0.09, 0.08))
		if dica_lugar > 0.0 and dica.get("encaixe", -1) == k:
			_contorno(t, c, m + Vector2(2, 2), dica_lugar)
			if dica.peca >= 0 and encaixes[k] != dica.peca:
				Traco.vago(t, Vector2i(dica.peca, dica.giro), c, 6.5, Color(1, 0.95, 0.8, 0.35 + 0.65 * dica_lugar))
	# Máquina que anota: o papel sai em branco pela frente da mesa e ganha uma linha por puxada
	t.draw_rect(Rect2(MAQUINA - Vector2(22, 20), Vector2(44, 28)), Color(0.13, 0.13, 0.13))
	t.draw_rect(Rect2(MAQUINA - Vector2(20, 18), Vector2(40, 24)), Color(0.42, 0.43, 0.42))
	t.draw_rect(Rect2(MAQUINA - Vector2(20, 18), Vector2(40, 1)), Color(0.58, 0.59, 0.57))
	t.draw_rect(Rect2(MAQUINA - Vector2(16, 14), Vector2(32, 7)), Color(0.30, 0.31, 0.31))
	for x: float in [-13.0, -9.0, -5.0]:
		t.draw_rect(Rect2(MAQUINA + Vector2(x, -12), Vector2(2, 3)), Color(0.14, 0.15, 0.16))
	t.draw_rect(Rect2(MAQUINA + Vector2(10, -12), Vector2(3, 3)), Color(0.55, 0.62, 0.38))
	t.draw_rect(Rect2(MAQUINA - Vector2(12, 0), Vector2(24, 2)), Color(0.06, 0.06, 0.06))
	var alto := 8.0 + minf(linhas, 6) * 3.0 + papel_novo * 3.0
	t.draw_rect(Rect2(MAQUINA + Vector2(-11, 1), Vector2(22, alto)), Color(0.86, 0.80, 0.67))
	for i in mini(linhas, 6):
		t.draw_line(MAQUINA + Vector2(-9, alto - 3 - i * 3), MAQUINA + Vector2(8 - (i * 5) % 7, alto - 3 - i * 3), Color(0.35, 0.30, 0.26), 1.0)
	_tocavel(t, Rect2(MAQUINA - Vector2(22, 20), Vector2(44, 28)))
	_tocavel(t, Rect2(MAQUINA + Vector2(-11, 1), Vector2(22, alto)))
	# Alavanca
	t.draw_rect(Rect2(ALAVANCA - Vector2(10, 20), Vector2(20, 40)), Color(0.13, 0.13, 0.13))
	t.draw_rect(Rect2(ALAVANCA - Vector2(8, 18), Vector2(16, 36)), Color(0.40, 0.39, 0.37))
	t.draw_rect(Rect2(ALAVANCA - Vector2(2, 15), Vector2(4, 30)), Color(0.08, 0.08, 0.08))
	var pega := pega_da_alavanca()
	t.draw_line(ALAVANCA, pega, Color(0.55, 0.55, 0.55), 3.0)
	t.draw_rect(Rect2(pega - Vector2(7, 3), Vector2(14, 7)), Color(0.35, 0.12, 0.10))
	t.draw_rect(Rect2(pega - Vector2(7, 3), Vector2(14, 3)), Color(0.72, 0.30, 0.22))
	_tocavel(t, Rect2(ALAVANCA - Vector2(10, 20), Vector2(20, 40)))
	_tocavel(t, Rect2(pega - Vector2(7, 3), Vector2(14, 7)))
	for i in Regras.PECAS:
		if i != segurada and i != na_mao and pecas[i].y >= 285.0:
			_peca(t, i, pecas[i], 0.0)
	pessoa.desenhar_braco_livre(t)
	if na_mao >= 0 and na_mao != segurada:
		_peca(t, na_mao, pecas[na_mao], 0.0)
	if segurada >= 0:
		_peca(t, segurada, pecas[segurada], 2.0)
	pessoa.desenhar_braco(t)


## Contorno claro e leve: isto se pode tocar.
func _tocavel(t: Node2D, r: Rect2) -> void:
	if destaque > 0.01:
		t.draw_rect(r.grow(0.5), Color(1.0, 0.95, 0.82, destaque * (0.62 + 0.18 * sin(relogio * 2.2) * destaque)), false, 1.0)


## Moldura que pulsa em volta do que a dica quer mostrar.
func _contorno(t: Node2D, c: Vector2, meio: Vector2, quanto: float) -> void:
	var a := quanto * (0.35 + 0.65 * (0.5 + 0.5 * sin(relogio * 5.0)))
	t.draw_rect(Rect2(c.round() - meio, meio * 2.0), Color(1, 0.95, 0.8, a), false, 1.0)


func _peca(t: Node2D, i: int, p: Vector2, altura: float) -> void:
	var lado := 9.0
	if altura > 0.0 and p.y > 285.0:
		t.draw_rect(Rect2(p - Vector2(8, 4), Vector2(18, 16)), Color(0, 0, 0, 0.4))
	var c := (p - Vector2(0, altura)).round()
	var cor := CORES_PECA[i]
	t.draw_rect(Rect2(c - Vector2(lado, lado - 1), Vector2(lado * 2.0, lado * 2.0 + 1)), cor.darkened(0.55))
	t.draw_rect(Rect2(c - Vector2(lado, lado), Vector2(lado * 2.0, lado * 2.0 - 1)), cor.darkened(0.12))
	t.draw_rect(Rect2(c - Vector2(lado, lado), Vector2(lado * 2.0, 1)), cor.lightened(0.3))
	Traco.cheio(t, i, c, 6.5, cor.darkened(0.5), giro_visto[i])
	Traco.cheio(t, i, c + Vector2(0, -1), 6.5, cor.lightened(0.6), giro_visto[i])
	if i != segurada:
		_tocavel(t, Rect2(c - Vector2(lado, lado), Vector2(lado, lado) * 2.0))
	if dica_lugar > 0.0 and dica.get("peca", -1) == i and encaixes.has(i) and dica.encaixe == encaixes.find(i):  # no lugar certo, mas virada: uma seta gira em volta
		var raio := lado + 5.0
		var ponta := relogio * 2.6
		var cor_da_seta := Color(1, 0.95, 0.8, 0.95 * dica_lugar)
		t.draw_arc(c, raio, ponta - 2.0, ponta, 14, cor_da_seta, 2.0)
		var bico := c + Vector2.from_angle(ponta) * raio
		var frente_da_seta := Vector2.from_angle(ponta + PI * 0.5)
		t.draw_colored_polygon(PackedVector2Array([bico + frente_da_seta * 5.0, bico + Vector2.from_angle(ponta) * 4.0, bico - Vector2.from_angle(ponta) * 4.0]), cor_da_seta)


func _desenhar_luz() -> void:
	var t := luz
	# Lâmpada do teto e luminária brilham por cima da escuridão
	var cor_teto := Color(0.12, 0.10, 0.08).lerp(Color(1.0, 0.86, 0.58), clampf(teto * 1.6 * lerpf(1.0, 0.2, apagado), 0, 1))
	t.draw_rect(Rect2(116, 55, 38, 6), Color(cor_teto, clampf(teto * 4.0 + ambiente, 0, 1)))
	for i in 4:
		_lampada(i)
	_fio_aceso()
	_falha_na_tela()
	var f := lampiao_forca * (1.0 - apagado)
	var corpo := maxf(lampiao_forca, 0.0)
	if corpo > 0.01:  # desligada, ela continua ali, sem brilho
		var c := LUMINARIA
		var metal := Color(0.30, 0.22, 0.15).lerp(Color(0.13, 0.13, 0.13), apagado)
		t.draw_rect(Rect2(c + Vector2(-8, 8), Vector2(16, 4)), Color(metal, corpo))
		t.draw_rect(Rect2(c + Vector2(-7, -9), Vector2(14, 17)), Color(Color(0.55, 0.36, 0.16).lerp(Color(0.16, 0.16, 0.15), apagado), corpo))
		t.draw_rect(Rect2(c + Vector2(-5, -7), Vector2(10, 14)), Color(Color(1.0, 0.80, 0.45).lerp(Color(0.24, 0.27, 0.27), apagado), corpo))
		t.draw_rect(Rect2(c + Vector2(-2, -3 + roundf(sin(relogio * 9.0))), Vector2(4, 8)), Color(1.0, 0.97, 0.85, f))
		t.draw_rect(Rect2(c + Vector2(-8, -12), Vector2(16, 3)), Color(metal, corpo))
		_tocavel(t, Rect2(c + Vector2(-8, -12), Vector2(16, 24)))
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
		Traco.meia_lua(t, c, RAIO_LUZ, lado, cor)
		if b > 0.3:
			Traco.meia_lua(t, c, RAIO_LUZ * 0.62, lado, Color(1, 0.94, 0.76, (b - 0.3) * 1.2))
	t.draw_line(c - Vector2(0, RAIO_LUZ), c + Vector2(0, RAIO_LUZ), Color(0.09, 0.09, 0.09, ver), 2.0)
	t.draw_arc(c, RAIO_LUZ - 5, PI * 1.1, PI * 1.4, 6, Color(1, 1, 1, 0.16 * ver), 1.0)
	if acesas[i]:  # luz completa: além do brilho, ganha raios em volta
		for k in 12:
			var d := Vector2.from_angle(TAU * k / 12.0 + PI / 12.0)
			t.draw_line(c + d * (RAIO_LUZ + 4), c + d * (RAIO_LUZ + 7), AMBAR, 1.0)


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
		var y := 80.0 + fposmod(k * 37.0 + floorf(relogio * 14.0) * 23.0, 102.0)
		var de := fposmod(k * 53.0 + floorf(relogio * 11.0) * 31.0, 120.0)
		luz.draw_rect(Rect2(36 + de, y, 40 + k * 5, 1), Color(FRIO, falha * 0.6))


func _desenhar_halo() -> void:
	if lampiao_forca * (1.0 - apagado) > 0.01:
		_mancha(LUMINARIA, 46.0, Color(1.0, 0.68, 0.32), 0.42 * lampiao_forca * (1.0 - apagado))
	if teto > 0.01:
		_mancha(TETO + Vector2(0, 6), 60.0, Color(1.0, 0.74, 0.40), 0.55 * teto * lerpf(1.0, 0.15, apagado))
	for i in 4:
		for lado in 2:
			var c := LUZES[i] + Vector2(-6 if lado == 0 else 6, 0)
			if brilho[i][lado] > 0.02:
				_mancha(c, 40.0, AMBAR, 0.42 * brilho[i][lado])


func _mancha(c: Vector2, raio: float, cor: Color, forca: float) -> void:
	halo.draw_texture_rect(mancha, Rect2(c - Vector2(raio, raio), Vector2(raio, raio) * 2.0), false, Color(cor, forca))
