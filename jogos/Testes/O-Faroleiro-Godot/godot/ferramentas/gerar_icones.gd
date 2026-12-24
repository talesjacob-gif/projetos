extends SceneTree
# Desenha os ícones do jogo pixel a pixel. Rodar com:
# godot --headless --path . -s res://ferramentas/gerar_icones.gd

const T := 512

func _init() -> void:
	var img := Image.create(T, T, false, Image.FORMAT_RGBA8)
	for y in T:
		for x in T:
			img.set_pixel(x, y, _cor(float(x) + 0.5, float(y) + 0.5))
	img.save_png("res://icone.png")
	for lado in [180, 144]:
		var p := img.duplicate() as Image
		p.resize(lado, lado, Image.INTERPOLATE_LANCZOS)
		p.save_png("res://icone-%d.png" % lado)
	print("icones prontos")
	quit()

func _cor(x: float, y: float) -> Color:
	var u := x / T
	var v := y / T
	# céu
	var c := Color(0.03, 0.06, 0.16).lerp(Color(0.10, 0.20, 0.38), v)
	# brilho da lanterna
	var luz := Vector2(0.5, 0.30)
	var d := Vector2(u, v).distance_to(luz)
	c = c.lerp(Color(1.0, 0.78, 0.38), clampf(0.55 - d * 2.2, 0.0, 1.0))
	# feixes
	var ang := atan2(v - luz.y, u - luz.x)
	for alvo in [0.18, PI - 0.18]:
		var dif := absf(wrapf(ang - alvo, -PI, PI))
		if dif < 0.16 - d * 0.1:
			c = c.lerp(Color(1.0, 0.86, 0.55), 0.45 * (1.0 - d))
	# mar
	var onda := 0.74 + sin(u * 18.0) * 0.012
	if v > onda:
		c = Color(0.04, 0.12, 0.26).lerp(Color(0.02, 0.05, 0.12), (v - onda) * 3.0)
		if absf(v - onda) < 0.012:
			c = Color(0.55, 0.70, 0.85)
	# rochedo
	var rocha := 0.70 + absf(u - 0.5) * 0.35
	if v > rocha and absf(u - 0.5) < 0.30:
		c = Color(0.06, 0.07, 0.10)
	# torre (trapézio)
	var meia := lerpf(0.060, 0.105, clampf((v - 0.36) / 0.36, 0.0, 1.0))
	if v > 0.36 and v < 0.72 and absf(u - 0.5) < meia:
		var faixa := int((v - 0.36) / 0.09) % 2 == 0
		c = Color(0.93, 0.90, 0.84) if faixa else Color(0.72, 0.16, 0.14)
		if u > 0.5 + meia * 0.35:
			c = c.darkened(0.35)
	# lanterna e teto
	if v > 0.25 and v < 0.36 and absf(u - 0.5) < 0.072:
		c = Color(1.0, 0.86, 0.45)
		if absf(u - 0.5) > 0.06 or v > 0.345:
			c = Color(0.12, 0.12, 0.16)
	if v > 0.19 and v <= 0.25 and absf(u - 0.5) < (v - 0.19) * 1.4:
		c = Color(0.72, 0.16, 0.14)
	return c
