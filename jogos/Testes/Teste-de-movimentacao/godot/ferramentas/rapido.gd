extends Node
func _ready():
	var j = load("res://jogo.tscn").instantiate()
	add_child(j)
	await get_tree().create_timer(1.0).timeout
	for a in OS.get_cmdline_user_args():
		if a == "sem_sombra":
			j.sombra.visible = false
			j.set_process(false)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("/tmp/p.png")
	get_tree().quit()
