class_name Luzes
extends RefCounted
# Texturas de luz feitas por código, criadas uma vez e reaproveitadas.

static var _redonda: Texture2D
static var _cone: Texture2D
static var _nevoa: Texture2D


static func redonda() -> Texture2D:
	if _redonda == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.35, 1.0])
		g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.45), Color(1, 1, 1, 0)])
		var t := GradientTexture2D.new()
		t.gradient = g
		t.width = 256
		t.height = 256
		t.fill = GradientTexture2D.FILL_RADIAL
		t.fill_from = Vector2(0.5, 0.5)
		t.fill_to = Vector2(1.0, 0.5)
		_redonda = t
	return _redonda


# Nuvem macia para a neblina.
static func nevoa() -> Texture2D:
	if _nevoa == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.5, 1.0])
		g.colors = PackedColorArray([Color(1, 1, 1, 0.9), Color(1, 1, 1, 0.35), Color(1, 1, 1, 0)])
		var t := GradientTexture2D.new()
		t.gradient = g
		t.width = 128
		t.height = 128
		t.fill = GradientTexture2D.FILL_RADIAL
		t.fill_from = Vector2(0.5, 0.5)
		t.fill_to = Vector2(1.0, 0.5)
		_nevoa = t
	return _nevoa


# Feixe do farol: um cone que sai do lado esquerdo da imagem e abre para a direita.
static func cone() -> Texture2D:
	if _cone == null:
		var w := 256
		var h := 128
		var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
		for y in h:
			for x in w:
				var u := float(x) / w
				var v := (float(y) / h - 0.5) * 2.0
				var abertura := 0.04 + u * 0.96
				var borda := clampf(1.0 - absf(v) / abertura, 0.0, 1.0)
				var a := pow(borda, 1.6) * pow(1.0 - u, 0.8) * clampf(u * 30.0, 0.0, 1.0)
				img.set_pixel(x, y, Color(1, 1, 1, a))
		_cone = ImageTexture.create_from_image(img)
	return _cone
