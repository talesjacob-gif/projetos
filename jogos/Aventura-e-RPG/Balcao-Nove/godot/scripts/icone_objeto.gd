extends Control
# Pinta as coisas miúdas da gaveta, que não aparecem na arte do balcão.

var id: String = ""


func _ready() -> void:
	resized.connect(queue_redraw)


func _draw() -> void:
	var c := size / 2.0
	var k := minf(size.x, size.y) / 200.0
	# luz âmbar vinda de cima, como a da luminária
	draw_circle(c + Vector2(0, -10) * k, 85.0 * k, Color(1.0, 0.7, 0.35, 0.08))
	draw_circle(c + Vector2(0, -10) * k, 55.0 * k, Color(1.0, 0.7, 0.35, 0.07))
	draw_set_transform(c, 0.0, Vector2(k, k))
	_sombra(Vector2(0, 52), Vector2(70, 12))
	match id:
		"fosforos":
			_fosforos()
		"chave":
			_chave()
		"bilhete":
			_bilhete()
		"botao":
			_botao()
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _sombra(p: Vector2, r: Vector2) -> void:
	var pts := PackedVector2Array()
	for i in 24:
		var a := TAU * i / 24.0
		pts.append(p + Vector2(cos(a) * r.x, sin(a) * r.y))
	draw_colored_polygon(pts, Color(0, 0, 0, 0.35))


func _fosforos() -> void:
	draw_set_transform(size / 2.0, -0.12, Vector2.ONE * minf(size.x, size.y) / 200.0)
	draw_rect(Rect2(-62, -30, 124, 80), Color(0.42, 0.13, 0.09))
	draw_rect(Rect2(-62, -30, 124, 22), Color(0.58, 0.2, 0.12))
	draw_rect(Rect2(-62, 34, 124, 16), Color(0.3, 0.12, 0.08))
	draw_rect(Rect2(-40, -2, 80, 30), Color(0.88, 0.74, 0.5))
	draw_circle(Vector2(0, 13), 10, Color(0.85, 0.35, 0.12))
	draw_rect(Rect2(-62, -30, 124, 80), Color(0.95, 0.75, 0.45, 0.6), false, 2.0)
	draw_line(Vector2(-58, -26), Vector2(50, -26), Color(1, 0.9, 0.7, 0.4), 2.0)


func _chave() -> void:
	var latao := Color(0.78, 0.58, 0.26)
	var brilho := Color(1.0, 0.88, 0.55)
	draw_arc(Vector2(-42, 0), 22, 0, TAU, 28, latao, 10.0)
	draw_line(Vector2(-20, 0), Vector2(64, 0), latao, 10.0)
	draw_rect(Rect2(40, 0, 8, 20), latao)
	draw_rect(Rect2(54, 0, 8, 14), latao)
	draw_line(Vector2(-16, -3), Vector2(60, -3), brilho, 2.0)
	draw_arc(Vector2(-42, 0), 22, PI * 1.1, PI * 1.6, 10, brilho, 2.5)


func _bilhete() -> void:
	draw_set_transform(size / 2.0, 0.08, Vector2.ONE * minf(size.x, size.y) / 200.0)
	var papel := Color(0.9, 0.84, 0.7)
	draw_rect(Rect2(-75, -38, 150, 82), papel)
	for i in 8:
		draw_circle(Vector2(38, -32 + i * 10), 2.0, Color(0.5, 0.42, 0.3))
	draw_rect(Rect2(-66, -28, 92, 10), Color(0.55, 0.25, 0.15, 0.8))
	for i in 3:
		draw_line(Vector2(-66, -6 + i * 14), Vector2(20, -6 + i * 14), Color(0.35, 0.28, 0.2, 0.7), 3.0)
	draw_string(get_theme_default_font(), Vector2(46, 14), "9", HORIZONTAL_ALIGNMENT_LEFT, -1, 34, Color(0.45, 0.2, 0.12))


func _botao() -> void:
	draw_circle(Vector2.ZERO, 40, Color(0.08, 0.07, 0.07))
	draw_arc(Vector2.ZERO, 34, 0, TAU, 32, Color(0.2, 0.18, 0.16), 3.0)
	draw_arc(Vector2.ZERO, 38, PI * 1.05, PI * 1.55, 12, Color(0.9, 0.7, 0.45, 0.5), 3.0)
	for v in [Vector2(-9, -9), Vector2(9, -9), Vector2(-9, 9), Vector2(9, 9)]:
		draw_circle(v, 5, Color(0.35, 0.3, 0.25))
