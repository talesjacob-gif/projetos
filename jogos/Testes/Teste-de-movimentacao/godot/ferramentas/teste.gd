extends Node
# Teste automático: toca no camaleão, gira a gravidade, deixa a mosca aparecer e tira fotos.
# Rodar com tela: xvfb-run godot --path . res://ferramentas/teste.tscn -- pasta=/tmp/fotos

var jogo: Node
var pasta := "/tmp/fotos"
var _n := 0


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=")
		if kv.size() == 2 and kv[0] == "pasta":
			pasta = kv[1]
	DirAccess.make_dir_recursive_absolute(pasta)
	jogo = load("res://jogo.tscn").instantiate()
	add_child(jogo)
	_roteiro()


func foto(nome: String) -> void:
	await RenderingServer.frame_post_draw
	_n += 1
	get_viewport().get_texture().get_image().save_png("%s/%02d_%s.png" % [pasta, _n, nome])
	var c: Camaleao = jogo.camaleao
	print("foto %s  pos=%s vel=%s chao=%s rolando=%s amassa=%.2f" % [nome, c.position, c.vel, c.no_chao, c.rolando, c.amassa])


func esperar(s: float) -> void:
	await get_tree().create_timer(s).timeout


func tocar_tela(p: Vector2) -> void:
	var e := InputEventScreenTouch.new()
	e.position = p
	e.pressed = true
	Input.parse_input_event(e)
	await esperar(0.08)
	var f := InputEventScreenTouch.new()
	f.position = p
	f.pressed = false
	Input.parse_input_event(f)


func _roteiro() -> void:
	var c: Camaleao = jogo.camaleao
	await esperar(1.5)
	await foto("parado")
	var tela: Vector2 = jogo.camera.unproject_position(c.global_position)
	await tocar_tela(tela)
	await esperar(0.1)
	await foto("tocou_amassa")
	await esperar(0.25)
	await foto("tocou_pulo")
	await esperar(1.0)
	await foto("rindo_rosa")
	# gravidade para a esquerda: escorrega, rola e bate na parede
	jogo.gravidade_forcada = Vector2(-0.8, -0.6)
	await esperar(0.6)
	await foto("escorregando")
	await esperar(1.8)
	await foto("parede_esquerda")
	# de cabeça para baixo: cai do teto até o "novo chão"
	jogo.gravidade_forcada = Vector2(0, 1)
	await esperar(0.45)
	await foto("caindo")
	await esperar(1.2)
	await foto("no_teto")
	jogo.gravidade_forcada = Vector2(0, -1)
	await esperar(0.5)
	await foto("caindo_de_volta")
	for i in 40:
		await esperar(0.05)
		if c.amassa > 0.25:
			break
	await foto("amassado_no_chao")
	await esperar(2.5)
	# mosquinha
	jogo._mosca_espera = 0.0
	await esperar(0.6)
	await foto("mosca")
	c.pegar_mosca(jogo.mosca)
	for i in 30:
		await get_tree().process_frame
		if c.lingua_fase == 3:
			break
	await foto("lingua")
	await esperar(1.5)
	await foto("depois_mosca")
	# dedo: olhinhos seguem
	var e := InputEventScreenTouch.new()
	e.position = Vector2(60, 200)
	e.pressed = true
	Input.parse_input_event(e)
	await esperar(0.5)
	await foto("olhando_dedo")
	print("FIM DO TESTE")
	get_tree().quit()


func _process(_d: float) -> void:
	pass
