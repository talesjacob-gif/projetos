extends Desenho

var altura: float
@onready var jogo: Partida = get_parent()


func _draw() -> void:
	var area := Rect2(0, 0, 720, altura)
	draw_rect(area, TINTA)
	var fim := altura - 252
	if jogo.fase == 0:
		draw_texture_rect(CAMINHO, Rect2(0, 0, 720, fim), false)
	else:
		var i := jogo.fase - 1
		var origem := Rect2((i % 2) * 627 + 3, int(i >= 2) * 627 + 3, 621, 621)
		draw_texture_rect_region(LUGARES, Rect2(0, 0, 720, fim), origem)
	var escuro := Color("100923e6")
	var claro := Color("10092300")
	draw_polygon([Vector2.ZERO, Vector2(720,0), Vector2(720,192), Vector2(0,192)],
		[escuro, escuro, claro, claro])
	draw_polygon([Vector2(0,fim-510), Vector2(720,fim-510), Vector2(720,fim), Vector2(0,fim)],
		[claro, claro, escuro, escuro])
