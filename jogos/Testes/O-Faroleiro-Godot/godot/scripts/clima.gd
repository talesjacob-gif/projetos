class_name Clima
extends Node2D
# Chuva, neblina e clarão do relâmpago desenhados por cima do cenário.
# "tempestade" vai de 0 (chuva fina) a 2 (temporal).

signal trovejou

var tempestade: int = 0
var dentro: bool = false
var chuva_ligada: bool = true
var tela: Vector2 = Vector2(1280, 720)
var vento: float = 0.4

var _gotas: Array[Vector3] = []
var _respingos: Array[Vector3] = []
var _nevoa: Array[Vector4] = []
var _clarao: float = 0.0
var _proximo_raio: float = 6.0
var _t: float = 0.0


func _ready() -> void:
	for i in 340:
		_gotas.append(Vector3(randf() * 1700.0, randf() * 760.0, randf_range(0.6, 1.0)))
	for i in 9:
		_nevoa.append(Vector4(randf() * 1800.0, randf_range(380.0, 680.0), randf_range(260.0, 520.0), randf_range(8.0, 22.0)))


func clarao(forca: float = 1.0) -> void:
	_clarao = forca


func forca_clarao() -> float:
	return _clarao


func _process(delta: float) -> void:
	_t += delta
	vento = 0.35 + tempestade * 0.3 + sin(_t * 0.4) * 0.12
	var quantas := 140 + tempestade * 100
	var vel := 900.0 + tempestade * 260.0
	var inclinacao := vento * 520.0
	for i in mini(quantas, _gotas.size()):
		var g := _gotas[i]
		g.y += vel * g.z * delta
		g.x += inclinacao * g.z * delta
		if g.y > 740.0:
			if randf() < 0.35 and not dentro:
				_respingos.append(Vector3(fmod(g.x, tela.x + 200.0) - 100.0, randf_range(605.0, 715.0), 0.0))
			g.y = randf_range(-80.0, -10.0)
			g.x = randf() * (tela.x + 400.0) - 300.0
		_gotas[i] = g
	var vivos: Array[Vector3] = []
	for r in _respingos:
		r.z += delta * 4.0
		if r.z < 1.0:
			vivos.append(r)
	_respingos = vivos
	for i in _nevoa.size():
		var n := _nevoa[i]
		n.x += n.w * (1.0 + tempestade * 0.5) * delta
		if n.x - n.z > tela.x + 200.0:
			n.x = -n.z - randf() * 200.0
		_nevoa[i] = n
	_clarao = maxf(0.0, _clarao - delta * 2.6)
	_proximo_raio -= delta
	if _proximo_raio <= 0.0 and not dentro:
		_proximo_raio = randf_range(9.0, 16.0) / (1.0 + tempestade * 0.9)
		trovejou.emit()
	queue_redraw()


func _draw() -> void:
	# neblina baixa, mais grossa na tempestade
	var tex := Luzes.nevoa()
	var alfa := 0.10 + tempestade * 0.04
	if dentro:
		alfa = 0.04
	for n in _nevoa:
		var r := Rect2(n.x - n.z, n.y - n.z * 0.35, n.z * 2.0, n.z * 0.7)
		draw_texture_rect(tex, r, false, Color(0.62, 0.70, 0.85, alfa))
	if chuva_ligada and not dentro:
		var quantas := 140 + tempestade * 100
		var inclinacao := vento * 0.55
		for i in mini(quantas, _gotas.size()):
			var g := _gotas[i]
			var comp := 22.0 + g.z * 16.0
			var p := Vector2(g.x, g.y)
			draw_line(p, p + Vector2(inclinacao * comp, comp), Color(0.70, 0.78, 0.92, 0.18 + g.z * 0.22), 1.0 + g.z)
		for r in _respingos:
			var raio := 3.0 + r.z * 9.0
			draw_arc(Vector2(r.x, r.y), raio, PI * 1.1, PI * 1.9, 6, Color(0.72, 0.80, 0.95, 0.5 * (1.0 - r.z)), 1.5)
	if _clarao > 0.0:
		draw_rect(Rect2(Vector2.ZERO, tela), Color(0.85, 0.90, 1.0, _clarao * (0.35 if not dentro else 0.15)))
