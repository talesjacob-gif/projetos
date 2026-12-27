extends SceneTree
const G = preload("res://geometria.gd")
var jogo
func _initialize() -> void:
	call_deferred("executar")
func toque(p: Vector2, pressionado: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.position = p
	e.pressed = pressionado
	e.index = 0
	jogo._input(e)
func pos(id: String,a: float) -> Vector2:
	return jogo.projetar(G.ponto(G.casa(id),a))
func executar() -> void:
	jogo = load("res://jogo.tscn").instantiate()
	jogo.arquivo = "user://teste.cfg"
	DirAccess.remove_absolute(ProjectSettings.globalize_path(jogo.arquivo))
	root.add_child(jogo)
	jogo.fase = 0
	jogo.som = false
	jogo.montar()
	toque(Vector2(53,84),true)
	assert(jogo.vivos=="14")
	# O metal tem câmera e imagem próprias, com a mesma proporção da tela e a mesma projeção do toque.
	assert(jogo.metal.get_camera_3d()==jogo.camera and jogo.vitrine.texture!=null)
	for tela in [Vector2i(540,960),Vector2i(1179,2556),Vector2i(750,1334)]:
		root.size = tela
		await process_frame
		var visivel: Vector2 = root.get_visible_rect().size
		assert(jogo.vitrine.size.is_equal_approx(visivel))
		assert(absf(float(jogo.metal.size.x)/jogo.metal.size.y-visivel.x/visivel.y)<.003)
		for id in jogo.vivos:
			var v: Vector3 = jogo.aneis[id].position
			var na_imagem: Vector2 = jogo.camera.unproject_position(v)/Vector2(jogo.metal.size)*visivel
			assert(na_imagem.distance_to(jogo.projetar(v))<1.5)
		print("Tela ",tela," metal ",jogo.metal.size)
	var passos := 0
	while jogo.fase<12 and passos<100:
		passos += 1
		var id: String = jogo.alvo
		assert(id!="")
		var a: float = jogo.angulos[id]
		var ate := angle_difference(a,G.solucao(jogo.fase,id,jogo.vivos))
		var inicio := a+PI
		for i in 20:
			inicio = a+PI+.135*i
			toque(pos(id,inicio),true)
			if jogo.ativo==id:
				break
			toque(Vector2.ZERO,false)
		assert(jogo.ativo==id)
		for i in range(1,41):
			var e := InputEventScreenDrag.new()
			e.index = 0
			e.position = pos(id,inicio+ate*i/40.)
			jogo._input(e)
			if jogo.etapa!="jogo":
				break
		toque(Vector2.ZERO,false)
		assert(jogo.etapa==("encaixe" if id==G.FASES[jogo.fase][0][0] else "voo"))
		while jogo.etapa not in ["jogo","jardim"]:
			jogo._physics_process(1./60)
		print(jogo.fase+1," ",jogo.vivos," ",jogo.etapa)
	assert(jogo.etapa=="jardim")
	var cfg := ConfigFile.new()
	assert(cfg.load(jogo.arquivo)==OK and cfg.get_value("jogo","fase")==12)
	toque(Vector2(53,84),true)
	assert(jogo.fase==0 and jogo.vivos=="14")
	assert(cfg.load(jogo.arquivo)==OK and cfg.get_value("jogo","fase")==0)
	toque(Vector2(root.get_visible_rect().size.x-53,84),true)
	assert(jogo.som)
	await create_timer(.25).timeout
	toque(Vector2(root.get_visible_rect().size.x-53,84),true)
	assert(not jogo.som)
	print("OK jardim ",passos," gestos")
	for a in jogo.audio: a.stop()
	jogo.queue_free()
	await process_frame
	await process_frame
	await create_timer(.12).timeout
	quit()
