extends SceneTree
# Gera os ícones a partir da imagem aprovada pelo Tales (rosto do camaleão).
# Rodar: godot --headless --path . -s res://ferramentas/gerar_icones.gd

func _init() -> void:
	var img := Image.load_from_file(ProjectSettings.globalize_path("res://../arte/referencia-cena.webp"))
	# A cena tem 2048 x 1152; o camaleão fica no meio.
	var lado := 760
	var rec := Rect2i(1024 - lado / 2 - 40, 230, lado, lado)
	var rosto := img.get_region(rec)
	for t in [[512, "icone.png"], [180, "icone-180.png"], [144, "icone-144.png"]]:
		var c := rosto.duplicate() as Image
		c.resize(t[0], t[0], Image.INTERPOLATE_LANCZOS)
		c.convert(Image.FORMAT_RGB8)
		c.save_png("res://" + t[1])
	# Cópia em JPG da cena aprovada, que é a referência principal.
	img.save_jpg(ProjectSettings.globalize_path("res://../arte/referencia.jpg"), 0.9)
	print("icones ok")
	quit()
