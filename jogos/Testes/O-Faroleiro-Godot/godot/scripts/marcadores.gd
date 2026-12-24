class_name Marcadores
extends Node2D
# Sinais flutuantes sobre o que dá para tocar: balão para conversar,
# olho para olhar, seta para ir a outro lugar e mão para usar.

var pontos: Array[Dictionary] = []
var vistos: Dictionary = {}
var visivel: bool = true
var _t: float = 0.0
var toque_pos: Vector2 = Vector2.ZERO
var toque_t: float = 9.0


func _process(delta: float) -> void:
	_t += delta
	toque_t += delta
	queue_redraw()


func marcar_toque(p: Vector2) -> void:
	toque_pos = p
	toque_t = 0.0


func _draw() -> void:
	if toque_t < 0.5:
		var f := toque_t / 0.5
		draw_set_transform(toque_pos, 0.0, Vector2(1.0, 0.35))
		draw_arc(Vector2.ZERO, 14.0 + f * 26.0, 0, TAU, 20, Color(1.0, 0.85, 0.5, 0.8 * (1.0 - f)), 3.0)
		draw_set_transform_matrix(Transform2D.IDENTITY)
	if not visivel:
		return
	for p in pontos:
		if p.get("escondido", false):
			continue
		var y: float = p.get("y", float(p["topo"]) - 10.0)
		var c := Vector2(float(p["x"]), y - 34.0 + sin(_t * 2.6 + float(p["x"])) * 5.0)
		var visto: bool = vistos.has(p["id"])
		var alfa := 0.55 if visto else 1.0
		var pulso := 1.0 + (0.0 if visto else sin(_t * 4.0) * 0.08)
		draw_circle(c, 24.0 * pulso, Color(0.04, 0.06, 0.12, 0.65 * alfa))
		draw_arc(c, 24.0 * pulso, 0, TAU, 24, Color(1.0, 0.82, 0.45, 0.9 * alfa), 2.5)
		var cor := Color(1.0, 0.92, 0.75, alfa)
		match p["tipo"]:
			"falar":
				draw_circle(c + Vector2(0, -2), 11.0, cor)
				draw_colored_polygon(PackedVector2Array([c + Vector2(-6, 5), c + Vector2(2, 8), c + Vector2(-9, 14)]), cor)
				for k in 3:
					draw_circle(c + Vector2(-5 + k * 5, -2), 1.8, Color(0.1, 0.1, 0.15, alfa))
			"olhar":
				draw_set_transform(c, 0.0, Vector2(1.0, 0.6))
				draw_circle(Vector2.ZERO, 12.0, cor)
				draw_set_transform_matrix(Transform2D.IDENTITY)
				draw_circle(c, 5.0, Color(0.1, 0.1, 0.15, alfa))
			"sair":
				var d := -1.0 if p.get("esquerda", false) else 1.0
				draw_colored_polygon(PackedVector2Array([c + Vector2(-9 * d, -10), c + Vector2(11 * d, 0), c + Vector2(-9 * d, 10)]), cor)
			"usar":
				draw_rect(Rect2(c + Vector2(-7, -4), Vector2(14, 14)), cor)
				draw_arc(c + Vector2(0, -4), 6.0, PI, TAU, 8, cor, 3.0)
