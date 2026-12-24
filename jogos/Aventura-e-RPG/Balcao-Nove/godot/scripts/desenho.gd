extends Control
# Um desenho de giz de cera, feito traço por traço com tremidos de mão.

var _rng := RandomNumberGenerator.new()
var _progresso: float = 0.0
var fonte: Font = preload("res://fontes/DejaVuSerif-Bold.ttf")


func _ready() -> void:
	var t := create_tween()
	t.tween_property(self, "_progresso", 1.0, 2.6)


func _process(_delta: float) -> void:
	if _progresso < 1.0:
		queue_redraw()


func _draw() -> void:
	_rng.seed = 7
	var w := size.x
	var h := size.y
	# papel, um pouco amassado e amarelado
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.95, 0.92, 0.84))
	for i in 18:
		draw_line(Vector2(_rng.randf() * w, 0), Vector2(_rng.randf() * w, h), Color(0.7, 0.62, 0.5, 0.06), 2.0)
	for i in 10:
		draw_rect(Rect2(Vector2.ZERO, size).grow(-i * 2.0), Color(0.55, 0.45, 0.3, 0.05), false, 2.0)
	var p := _progresso
	var etapas := 6.0
	# sol no canto
	if p > 0.0:
		_giz_circulo(Vector2(w * 0.86, h * 0.17), 38, Color(0.98, 0.72, 0.1), clampf(p * etapas, 0, 1))
		for i in 9:
			var a := TAU * i / 9.0
			if clampf(p * etapas, 0, 1) > float(i) / 9.0:
				_giz(Vector2(w * 0.86, h * 0.17) + Vector2(cos(a), sin(a)) * 50, Vector2(w * 0.86, h * 0.17) + Vector2(cos(a), sin(a)) * 72, Color(0.98, 0.7, 0.1))
	# chão
	var chao := h * 0.78
	if p > 1.0 / etapas:
		var q := clampf(p * etapas - 1.0, 0, 1)
		_giz(Vector2(w * 0.05, chao), Vector2(w * (0.05 + 0.9 * q), chao + 4), Color(0.25, 0.6, 0.2), 9.0)
	# menina: vestido triângulo, cabeça redonda, maria-chiquinha
	var m := Vector2(w * 0.36, chao)
	if p > 2.0 / etapas:
		var q2 := clampf(p * etapas - 2.0, 0, 1)
		var cor_vestido := Color(0.85, 0.2, 0.3)
		_giz(m + Vector2(0, -150), m + Vector2(-48, -50), cor_vestido)
		_giz(m + Vector2(-48, -50), m + Vector2(48, -50), cor_vestido)
		_giz(m + Vector2(48, -50), m + Vector2(0, -150), cor_vestido)
		for k in 6:
			_giz(m + Vector2(-38 + k * 13, -58), m + Vector2(-5 + k * 2, -140), cor_vestido, 4.0)
		_giz(m + Vector2(-18, -50), m + Vector2(-22, 0), Color(0.2, 0.15, 0.1))
		_giz(m + Vector2(18, -50), m + Vector2(22, 0), Color(0.2, 0.15, 0.1))
		if q2 > 0.4:
			_giz_circulo(m + Vector2(0, -180), 30, Color(0.95, 0.6, 0.45), 1.0)
			_giz(m + Vector2(-30, -195), m + Vector2(-55, -180), Color(0.4, 0.22, 0.1), 7.0)
			_giz(m + Vector2(30, -195), m + Vector2(55, -180), Color(0.4, 0.22, 0.1), 7.0)
			_giz(m + Vector2(-12, -170), m + Vector2(12, -170), Color(0.6, 0.2, 0.2), 3.0)
			draw_circle(m + Vector2(-10, -186), 3, Color(0.1, 0.1, 0.1))
			draw_circle(m + Vector2(10, -186), 3, Color(0.1, 0.1, 0.1))
	# o amigo: alto, comprido, de braços compridos e chapéu
	var a2 := Vector2(w * 0.6, chao)
	if p > 3.0 / etapas:
		var cor := Color(0.2, 0.35, 0.8)
		_giz(a2 + Vector2(-30, -250), a2 + Vector2(30, -250), cor)
		_giz(a2 + Vector2(30, -250), a2 + Vector2(26, -70), cor)
		_giz(a2 + Vector2(26, -70), a2 + Vector2(-26, -70), cor)
		_giz(a2 + Vector2(-26, -70), a2 + Vector2(-30, -250), cor)
		for k in 7:
			_giz(a2 + Vector2(-24, -240 + k * 25), a2 + Vector2(24, -232 + k * 25), cor, 4.0)
		_giz(a2 + Vector2(-14, -70), a2 + Vector2(-16, 0), Color(0.15, 0.15, 0.25))
		_giz(a2 + Vector2(14, -70), a2 + Vector2(16, 0), Color(0.15, 0.15, 0.25))
		_giz(a2 + Vector2(30, -230), a2 + Vector2(74, -150), cor)
		_giz_circulo(a2 + Vector2(0, -285), 32, Color(0.95, 0.85, 0.7), 1.0)
		draw_circle(a2 + Vector2(-11, -290), 3, Color(0.1, 0.1, 0.1))
		draw_circle(a2 + Vector2(11, -290), 3, Color(0.1, 0.1, 0.1))
		_giz(a2 + Vector2(-12, -273), a2 + Vector2(0, -268), Color(0.6, 0.2, 0.2), 3.0)
		_giz(a2 + Vector2(0, -268), a2 + Vector2(12, -273), Color(0.6, 0.2, 0.2), 3.0)
		_giz(a2 + Vector2(-40, -312), a2 + Vector2(40, -312), Color(0.15, 0.15, 0.15), 8.0)
		_giz(a2 + Vector2(-24, -312), a2 + Vector2(-20, -350), Color(0.15, 0.15, 0.15), 8.0)
		_giz(a2 + Vector2(-20, -350), a2 + Vector2(22, -350), Color(0.15, 0.15, 0.15), 8.0)
		_giz(a2 + Vector2(22, -350), a2 + Vector2(24, -312), Color(0.15, 0.15, 0.15), 8.0)
	# mãos dadas
	if p > 4.0 / etapas:
		_giz(m + Vector2(30, -120), a2 + Vector2(-30, -200), Color(0.95, 0.6, 0.45), 6.0)
		_giz(m + Vector2(-30, -120), m + Vector2(-60, -90), Color(0.95, 0.6, 0.45), 6.0)
		_giz_circulo(m.lerp(a2, 0.5) + Vector2(-8, -165), 7, Color(0.95, 0.6, 0.45), 1.0)
	# o nome embaixo, em letras de criança
	if p > 5.0 / etapas:
		var letras := "BRUVO"
		var q3 := clampf(p * etapas - 5.0, 0, 1)
		var n := int(ceil(q3 * letras.length()))
		for i in n:
			var pos := Vector2(w * 0.3 + i * 62, h * 0.95)
			var esc := Vector2(1.0, 1.0)
			if letras[i] == "R":
				esc.x = -1.0
			var lw := fonte.get_string_size(letras[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 58).x
			draw_set_transform(pos, _rng.randf_range(-0.2, 0.2), esc)
			for passada in 3:
				draw_string(fonte, Vector2(-lw / 2.0 + passada, -passada), letras[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 58, Color(0.55, 0.25, 0.7, 0.55))
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


# Um traço de giz: várias passadas finas e tremidas, com falhas.
func _giz(a: Vector2, b: Vector2, cor: Color, largura: float = 6.0) -> void:
	for passada in 3:
		var pts := PackedVector2Array()
		var partes := maxi(3, int(a.distance_to(b) / 12.0))
		var desvio := Vector2(_rng.randf_range(-2, 2), _rng.randf_range(-2, 2))
		for i in partes + 1:
			var t := float(i) / partes
			pts.append(a.lerp(b, t) + desvio + Vector2(_rng.randf_range(-1.6, 1.6), _rng.randf_range(-1.6, 1.6)))
		var c := Color(cor, _rng.randf_range(0.45, 0.8))
		draw_polyline(pts, c, largura * _rng.randf_range(0.5, 0.9))


func _giz_circulo(c: Vector2, r: float, cor: Color, parte: float) -> void:
	var partes := int(24 * parte)
	var ultimo := c + Vector2(r, 0)
	for i in range(1, partes + 1):
		var a := TAU * i / 24.0
		var p := c + Vector2(cos(a), sin(a)) * (r + _rng.randf_range(-2, 2))
		_giz(ultimo, p, cor, 6.0)
		ultimo = p
