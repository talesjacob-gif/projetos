extends Node

@onready var cenario: Node2D = $Cenario


func _ready() -> void:
	cenario.silhueta.mostrar("senhora")
	cenario.silhueta_forca(0.85, 0.1)
	_captura_de_teste()


# Só para testes: godot ... -- --captura=/tmp/a.png --espera=3
func _captura_de_teste() -> void:
	var caminho := ""
	var espera := 3.0
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--captura="):
			caminho = a.substr(10)
		elif a.begins_with("--espera="):
			espera = float(a.substr(9))
	if caminho == "":
		return
	await get_tree().create_timer(espera).timeout
	get_viewport().get_texture().get_image().save_png(caminho)
	get_tree().quit()
