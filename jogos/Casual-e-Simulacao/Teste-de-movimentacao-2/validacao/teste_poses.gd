extends SceneTree

# Usa as mesmas coordenadas locais e o mesmo caminho dos eventos de toque no Web.
var jogo: Node2D
var falhou := false

func _initialize() -> void:
	call_deferred("testar")

func conferir(ok: bool, motivo: String) -> void:
	if not ok:
		falhou = true
		push_error(motivo)

func tocar(local: Vector2) -> void:
	var toque := InputEventScreenTouch.new()
	toque.position = jogo.to_global(local)
	toque.pressed = true
	jogo._input(toque)
	toque.pressed = false
	jogo._input(toque)

func avancar(segundos: float) -> void:
	for i in roundi(segundos * 200.0):
		jogo.advance(0.005)
	jogo.upload_pose()

func testar() -> void:
	seed(861)
	jogo = load("res://casa.tscn").instantiate()
	root.add_child(jogo)
	jogo.set_process(false)
	jogo.until_fly = 0.10
	avancar(0.35)
	conferir(jogo.mode == "mosca", "A mosca não entrou")
	# Atravesse mais de duas voltas completas, incluindo o tempo em que a
	# versão anterior disparava a língua automaticamente.
	for i in 600:
		avancar(0.05)
		if jogo.mode != "mosca" or jogo.lick != 0.0 or jogo.jaw > 0.001:
			conferir(false, "A captura começou sozinha após %.2f s" % jogo.elapsed)
			break
		if i % 53 == 0:
			tocar(Vector2(900, 70))
		if i == 12:
			tocar(jogo.fly + Vector2(jogo.RAIO_MOSCA + 3.0, 0))
	conferir(jogo.sound_name not in ["lingua","captura","engolir"], "Som de captura antes do acerto")
	tocar(Vector2(600, 740))
	avancar(0.6)
	conferir(jogo.mode == "riso" and jogo.canvas.texture == jogo.RISADA, "Faltou a pose das cócegas")
	conferir(jogo.sound_name == "risada", "Faltou o áudio da risada")
	avancar(1.32)
	conferir(jogo.canvas.texture == jogo.POSE, "Não terminou a risada")
	for i in 4:
		tocar(Vector2(869, 614))
		avancar(0.4)
	conferir(jogo.canvas.texture == jogo.IRRITADO and jogo.volume_corpo > 0.93, "Faltou a pose inflada")
	tocar(Vector2(600, 740))
	avancar(0.6)
	conferir(jogo.canvas.texture == jogo.RISADA, "Não interrompeu a raiva")
	avancar(1.32)
	# Captura no voo, fora da primeira parada e com o ponto de acerto preservado.
	jogo.until_fly = 0.05
	avancar(5.62)
	conferir(jogo.mode == "mosca", "A mosca não voltou")
	var alvo: Vector2 = jogo.fly
	tocar(alvo)
	conferir(jogo.mode == "captura", "Toque direto não reconhecido")
	avancar(0.31)
	conferir(jogo.sound_name == "lingua" and jogo.lick > 0.0, "Faltou o lançamento")
	tocar(alvo)
	avancar(0.10)
	conferir(jogo.sound_name == "captura" and jogo.catch_pos.distance_to(alvo) < 0.1, "Errou o ponto de captura")
	avancar(0.41)
	conferir(jogo.sound_name == "engolir" and jogo.garganta > 0.8 and jogo.lick == 0.0, "Engolida fora de fase")
	avancar(0.52)
	conferir(jogo.sound_name == "satisfeito", "Faltou o suspiro")
	avancar(1.10)
	conferir(jogo.mode == "livre", "A captura não terminou")
	for voz in jogo.voices: voz.stop()
	jogo.queue_free()
	await create_timer(0.35).timeout
	if not falhou: print("Poses e captura OK — 30 s de voo, erros de mira, toque na mosca e sincronização")
	quit(1 if falhou else 0)
