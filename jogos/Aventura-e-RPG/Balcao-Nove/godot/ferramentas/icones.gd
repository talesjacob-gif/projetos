extends SceneTree
# Gera os ícones a partir de um recorte da arte escolhida (o guichê iluminado).

func _init() -> void:
	var img := Image.load_from_file("res://arte/fundo.jpg")
	var recorte := img.get_region(Rect2i(560, 0, 610, 610))
	for t in [[512, "icone.png"], [180, "icone-180.png"], [144, "icone-144.png"]]:
		var c := recorte.duplicate()
		c.resize(t[0], t[0], Image.INTERPOLATE_LANCZOS)
		c.save_png("res://" + t[1])
	quit()
