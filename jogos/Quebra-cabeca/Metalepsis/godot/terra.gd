class_name Terra
extends SubViewport
## O que aparece quando a tela se abre: a Terra vista do espaço, o mar, os bichos, as pessoas e a Terra de novo, longe.
## Tudo é desenhado em código, em pixels grandes como a sala. É provisório: o vídeo definitivo vem com a arte final.

const CENAS: Array[float] = [0.0, 11.0, 17.0, 23.0, 30.0]  # quando começa cada uma
const DURACAO := 43.0
const TROCA := 1.4
const FALAS: Array = [[3.0, "O que é isso?"], [12.6, "Não tem parede."], [18.6, "Ninguém aqui está preso."], [24.6, "Tem gente. Tanta gente."], [34.0, "E eu, numa sala, acendendo luzes."]]

var tempo := 0.0
var espaco := ColorRect.new()
var material_terra := ShaderMaterial.new()
var paisagens: Array[Node2D] = []


func _init() -> void:
	disable_3d = true
	size = Vector2i(270, 480)
	render_target_update_mode = SubViewport.UPDATE_DISABLED


func _ready() -> void:
	material_terra.shader = preload("res://terra.gdshader")
	espaco.material = material_terra
	espaco.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(espaco)
	for desenho: Callable in [_mar, _campo, _cidade]:
		var no := Node2D.new()
		no.visible = false
		no.draw.connect(desenho.bind(no))
		add_child(no)
		paisagens.append(no)


## O que ele pensa neste momento, ou vazio.
func fala() -> String:
	for f: Array in FALAS:
		if tempo >= f[0] and tempo < f[0] + 4.2:
			return f[1]
	return ""


func mostrar(t: float) -> void:
	tempo = t
	var s := Vector2(size)
	espaco.size = s
	material_terra.set_shader_parameter("tela", s)
	material_terra.set_shader_parameter("tempo", t)
	material_terra.set_shader_parameter("giro", t * 0.055 + 2.2)
	if t < CENAS[4]:  # o Sol nasce atrás do planeta, que enche a tela
		var a := smoothstep(0.0, CENAS[1] + TROCA, t)
		material_terra.set_shader_parameter("centro", Vector2(s.x * 0.5, s.y * lerpf(0.72, 0.56, a)))
		material_terra.set_shader_parameter("raio", lerpf(70.0, 122.0, a))
		material_terra.set_shader_parameter("sol", lerpf(-1.75, 0.35, a))
	else:  # e no fim vira um ponto
		var a := clampf((t - CENAS[4]) / (DURACAO - CENAS[4]), 0.0, 1.0)
		material_terra.set_shader_parameter("centro", s * Vector2(0.5, 0.48))
		material_terra.set_shader_parameter("raio", 116.0 * exp(-3.9 * a * a))
		material_terra.set_shader_parameter("sol", 0.55)
	for k in 3:
		var no := paisagens[k]
		no.modulate.a = smoothstep(CENAS[k + 1], CENAS[k + 1] + TROCA, t) * (1.0 - smoothstep(CENAS[k + 2], CENAS[k + 2] + TROCA, t))
		if k < 2:  # a próxima entra por cima, sem escurecer
			no.modulate.a = 1.0 if t >= CENAS[k + 1] + TROCA and t < CENAS[k + 2] + TROCA else no.modulate.a
		no.visible = no.modulate.a > 0.0
		no.queue_redraw()


func _faixas(no: Node2D, de: float, ate: float, cima: Color, baixo: Color, quantas := 14) -> void:
	for k in quantas:
		no.draw_rect(Rect2(0, floorf(lerpf(de, ate, k / float(quantas))), size.x, ceilf((ate - de) / quantas) + 1), cima.lerp(baixo, k / float(quantas - 1)))


func _passaro(no: Node2D, p: Vector2, bate: float, cor: Color) -> void:
	p = p.floor()
	var asa := roundf(sin(bate) * 2.0)
	no.draw_line(p, p + Vector2(-4, -asa - 1), cor, 1.0)
	no.draw_line(p, p + Vector2(4, -asa - 1), cor, 1.0)


func _mar(no: Node2D) -> void:
	var s := Vector2(size)
	var linha := floorf(s.y * 0.46)
	_faixas(no, 0, linha, Color(0.16, 0.30, 0.52), Color(0.98, 0.70, 0.48))
	no.draw_circle(Vector2(s.x * 0.62, linha - 8), 24.0, Color(1.0, 0.90, 0.66))
	_faixas(no, linha, s.y, Color(0.60, 0.50, 0.52), Color(0.03, 0.14, 0.26))
	for k in 110:  # o brilho do Sol na água e as ondas
		var y := linha + 2 + pow(fposmod(k * 0.618, 1.0), 1.6) * (s.y - linha)
		var perto := (y - linha) / (s.y - linha)
		var no_sol := k % 3 != 0
		var x := s.x * 0.62 + (fposmod(k * 0.377, 1.0) - 0.5) * lerpf(30.0, 130.0, perto) if no_sol else fposmod(k * 71.3, s.x)
		x += sin(tempo * 1.3 + k) * (2.0 + perto * 6.0)
		no.draw_rect(Rect2(floorf(x), floorf(y), 4.0 + perto * 16.0, 1.0 + roundf(perto)), Color(1.0, 0.86, 0.62, 0.75) if no_sol else Color(0.75, 0.85, 0.95, 0.25))
	var t := tempo - CENAS[1]
	for k in 7:
		_passaro(no, Vector2(30 + t * 14 + k * 13, linha - 95 + absf(k - 3.0) * 8 + sin(t + k) * 2), tempo * 7.0 + k, Color(0.10, 0.12, 0.20))
	var salto := fposmod(t, 3.2) / 1.5  # uma baleia salta
	if salto < 1.0:
		var c := Vector2(s.x * 0.28 + salto * 34, linha + 74 - sin(salto * PI) * 34)
		var corpo := PackedVector2Array()
		for k in 14:
			var a := TAU * k / 14.0
			corpo.append(c + Vector2(cos(a) * 21.0, sin(a) * 7.0).rotated(lerpf(-0.7, 0.8, salto)))
		no.draw_colored_polygon(corpo, Color(0.07, 0.12, 0.20))
		for ponta in [-1.0, 1.0]:  # cauda e nadadeira
			no.draw_colored_polygon(PackedVector2Array([c + Vector2(-17, 0).rotated(lerpf(-0.7, 0.8, salto)), c + Vector2(-31, ponta * 9.0 - 1.0).rotated(lerpf(-0.7, 0.8, salto)), c + Vector2(-25, 0).rotated(lerpf(-0.7, 0.8, salto))]), Color(0.07, 0.12, 0.20))
		no.draw_line(c + Vector2(4, 4), c + Vector2(-2, 13), Color(0.05, 0.09, 0.16), 3.0)
		for k in 8:
			no.draw_rect(Rect2(floorf(s.x * 0.28 + 6 + k * 5), linha + 76 - fposmod(k * 7.0, 11.0), 2, 2), Color(1, 1, 1, 0.6))
	no.draw_rect(Rect2(0, linha + 78, s.x, 1), Color(1.0, 0.86, 0.62, 0.16))


func _serra(no: Node2D, base: float, alto: float, passo: float, anda: float, cor: Color) -> void:
	for x in range(0, size.x, 2):
		var u := (x + anda) / passo
		var h := (sin(u) * 0.5 + sin(u * 2.3 + 1.7) * 0.3 + sin(u * 5.1) * 0.13 + 0.55) * alto
		no.draw_rect(Rect2(x, floorf(base - h), 2, size.y), cor)


func _campo(no: Node2D) -> void:
	var s := Vector2(size)
	var t := tempo - CENAS[2]
	_faixas(no, 0, s.y * 0.6, Color(0.36, 0.62, 0.82), Color(0.93, 0.90, 0.76))
	_serra(no, s.y * 0.50, 74, 38, t * 2, Color(0.60, 0.70, 0.78))
	_serra(no, s.y * 0.56, 56, 27, t * 4 + 90, Color(0.42, 0.56, 0.58))
	_serra(no, s.y * 0.62, 30, 33, t * 7 + 40, Color(0.29, 0.46, 0.35))
	_faixas(no, s.y * 0.64, s.y, Color(0.62, 0.66, 0.32), Color(0.30, 0.38, 0.17))
	for k in 60:
		var y := s.y * 0.66 + fposmod(k * 37.7, s.y * 0.34)
		no.draw_rect(Rect2(floorf(fposmod(k * 97.31 - t * 12, s.x)), floorf(y), 1, 4), Color(0.84, 0.82, 0.48, 0.7))
	for k in 5:  # uma manada atravessa
		var filhote := k == 3
		var g := 0.6 if filhote else 1.0
		_elefante(no, Vector2(-10 + t * 17 + k * 47 - 60, s.y * 0.74 + (k % 2) * 15), g, tempo * 3.4 + k * 1.3)
	for k in 9:
		_passaro(no, Vector2(s.x - t * 19 + k * 12, s.y * 0.22 + absf(k - 4.0) * 7), tempo * 8.0 + k, Color(0.16, 0.20, 0.26))


func _elefante(no: Node2D, p: Vector2, g: float, anda: float) -> void:
	var cor := Color(0.27, 0.27, 0.31)
	p = p.floor()
	for k in 4:  # pernas
		var x: float = [-10.0, -5.0, 5.0, 10.0][k]
		no.draw_line(p + Vector2(x, 4) * g, p + Vector2(x + sin(anda + k * 1.7) * 3.0, 20) * g, cor.darkened(0.2 if k % 2 else 0.0), 4.0 * g)
	var corpo := PackedVector2Array()
	for k in 12:
		corpo.append(p + Vector2(cos(TAU * k / 12.0) * 15.0, sin(TAU * k / 12.0) * 10.0) * g)
	no.draw_colored_polygon(corpo, cor)
	no.draw_circle(p + Vector2(17, -6) * g, 7.5 * g, cor)
	no.draw_circle(p + Vector2(12, -5) * g, 5.5 * g, cor.lightened(0.12))
	no.draw_polyline(PackedVector2Array([p + Vector2(22, -4) * g, p + Vector2(26, 5) * g, p + Vector2(25 + sin(anda * 0.5) * 2, 14) * g]), cor, 3.0 * g)
	no.draw_line(p + Vector2(-15, -2) * g, p + Vector2(-18, 8 + sin(anda) * 2) * g, cor, 1.0)


func _cidade(no: Node2D) -> void:
	var s := Vector2(size)
	var t := tempo - CENAS[3]
	_faixas(no, 0, s.y * 0.75, Color(0.03, 0.05, 0.15), Color(0.42, 0.25, 0.38))
	for k in 50:
		no.draw_rect(Rect2(floorf(fposmod(k * 61.7, s.x)), floorf(fposmod(k * 29.3, s.y * 0.35)), 1, 1), Color(1, 1, 1, 0.3 + 0.3 * sin(tempo * 2 + k)))
	for fundo in 2:
		for k in 15:
			var larga := 18.0 + fposmod(k * 7.3 + fundo * 5, 13.0)
			var alta := s.y * (0.17 + 0.20 * fposmod(k * 0.618 + fundo * 0.3, 1.0)) * (1.15 if fundo == 0 else 0.8)
			var x := floorf(k * 20.0 - 14.0 + fundo * 9)
			var topo := floorf(s.y * 0.76 - alta)
			no.draw_rect(Rect2(x, topo, larga, s.y - topo), Color(0.13, 0.12, 0.23) if fundo == 0 else Color(0.07, 0.07, 0.14))
			for j in int(alta / 8.0):  # janelas: cada uma é alguém, e elas vão se acendendo
				for i in int((larga - 4) / 5.0):
					var sorte := fposmod(sin(k * 12.9 + j * 78.2 + i * 37.7 + fundo * 11.0) * 43758.5, 1.0)
					if sorte < 0.16 + t * 0.11:
						no.draw_rect(Rect2(x + 3 + i * 5, topo + 4 + j * 8, 2, 3), Color(1.0, 0.83, 0.50, 0.95 if fundo == 1 else 0.6))
	# No alto de um morro, gente parada olhando tudo aquilo
	var chao := PackedVector2Array([Vector2(0, s.y)])
	for x in range(0, size.x + 10, 10):
		chao.append(Vector2(x, _morro(x)))
	chao.append(Vector2(s.x, s.y))
	no.draw_colored_polygon(chao, Color(0.03, 0.03, 0.06))
	for k in 9:
		var x := 32.0 + k * 25.0 + fposmod(k * 5.7, 9.0)
		var g: float = [1.0, 0.94, 0.58, 1.05, 0.98, 0.62, 0.9, 1.02, 0.96][k]
		var p := Vector2(x, _morro(x) + 2).floor()
		var cor := Color(0.03, 0.03, 0.06)
		no.draw_rect(Rect2(p + Vector2(-4, -26) * g, Vector2(8, 26) * g), cor)
		no.draw_circle(p + Vector2(0, -30) * g, 4.2 * g, cor)
		no.draw_line(p + Vector2(4, -22) * g, p + Vector2(11, -12) * g, cor, 2.0)
		if k in [2, 5]:  # as crianças apontam para o céu
			no.draw_line(p + Vector2(3, -20) * g, p + Vector2(13, -34) * g, cor, 2.0)


func _morro(x: float) -> float:
	return size.y * 0.84 - sin(x / size.x * PI) * 26.0
