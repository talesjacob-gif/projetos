extends Desenho

var altura: float


func _draw() -> void:
	var horizonte := altura - 815
	var cores := PackedColorArray([Color("110c2e"), Color("110c2e"), Color("52318e"), Color("52318e")])
	draw_polygon([Vector2.ZERO, Vector2(720, 0), Vector2(720, horizonte * 0.74), Vector2(0, horizonte * 0.74)], cores)
	cores[0] = cores[2]
	cores[1] = cores[2]
	cores[2] = Color("ff9269")
	cores[3] = cores[2]
	draw_polygon([Vector2(0, horizonte * 0.74), Vector2(720, horizonte * 0.74), Vector2(720, horizonte), Vector2(0, horizonte)], cores)
	draw_rect(Rect2(0, horizonte, 720, altura - horizonte), Color("211541"))
	var sorteio := RandomNumberGenerator.new()
	sorteio.seed = 115
	for i in 70:
		var p := Vector2(sorteio.randf_range(10, 710), sorteio.randf_range(130, horizonte - 40))
		estrela(p, sorteio.randf_range(1.5, 6), Color(BRANCO, sorteio.randf_range(0.2, 0.8)))
	for lado: int in [1, -1]:
		draw_set_transform(Vector2(0 if lado == 1 else 720, horizonte), 0, Vector2(lado, 1))
		forma([Vector2(0, -148), Vector2(140, -32), Vector2(186, -55), Vector2(350, 0), Vector2(0, 0)], Color("663d7b"))
		for i in 4:
			var x := i * 63.0
			var y := -155.0 + i * 46
			draw_rect(Rect2(x, y, 52, 16 - y), Color("35245e"))
			forma([Vector2(maxf(0, x-6), y), Vector2(x+26, y-67), Vector2(x+58, y)], Color("35245e"))
			draw_rect(Rect2(x+20, y+18, 9, 21), Color("ffb978"))
		forma([Vector2(0, -60), Vector2(275, 0), Vector2(0, 140)], Color("211541"))
	draw_set_transform(Vector2(360, horizonte))
	forma([Vector2(-64, 0), Vector2(64, 0), Vector2(290, 155), Vector2(-290, 155)], Color("483269"))
	for y: int in [8, 22, 47, 85, 143]:
		var x := 64 + 1.46 * y
		draw_line(Vector2(-x, y), Vector2(x, y), Color("2f2053"), 5)
	for i in range(-2, 3):
		draw_line(Vector2(32 * i, 0), Vector2(145 * i, 155), Color("35265d"), 4)
	draw_set_transform(Vector2.ZERO)
	draw_rect(Rect2(0, horizonte + 155, 720, altura - horizonte - 155), TINTA)
