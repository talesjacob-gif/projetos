extends SceneTree

# Usa as mesmas coordenadas locais e o mesmo caminho dos eventos de toque no Web.
var jogo: Node2D
var falhou := false
var malha: Mesh
const BARRIGA := Vector2(600, 740)
const CAUDA := Vector2(869, 614)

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
		var maos: Vector2 = jogo.levantar
		var rosto: float = jogo.riso
		jogo.advance(0.005)
		conferir(maos.distance_to(jogo.levantar) < 0.06, "Salto durante o movimento das patas")
		conferir(absf(rosto - jogo.riso) < 0.045, "Salto na expressão do rosto")
	jogo.upload_pose()
	conferir(jogo.canvas.mesh == malha and jogo.canvas.texture == jogo.POSE, "Trocou o desenho do rosto")

func testar() -> void:
	seed(861)
	jogo = load("res://casa.tscn").instantiate()
	root.add_child(jogo)
	jogo.set_process(false)
	malha = jogo.canvas.mesh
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
	tocar(BARRIGA)
	avancar(0.24)
	conferir(jogo.mode == "risinho" and jogo.levantar == Vector2.ZERO, "Levantou as mãos no primeiro toque")
	conferir(jogo.sound_name == "cocegas" and jogo.jaw > 0.2, "Faltou a risadinha")
	avancar(0.70)
	# Um toque longo conta uma vez.
	var toque := InputEventScreenTouch.new()
	toque.position = jogo.to_global(BARRIGA)
	toque.pressed = true
	jogo._input(toque)
	avancar(1.31)
	toque.pressed = false
	jogo._input(toque)
	conferir(jogo.toques_barriga == 1 and jogo.levantar == Vector2.ZERO, "O toque longo contou mais de uma vez")
	for i in 2:
		tocar(BARRIGA)
		avancar(0.22)
		conferir(jogo.mode == "risinho" and jogo.levantar == Vector2.ZERO, "Antecipou a gargalhada")
	tocar(BARRIGA)
	avancar(0.40)
	conferir(jogo.mode == "riso" and jogo.sound_name == "susto", "Faltou a inspiração")
	conferir(0.0 < jogo.levantar.y and jogo.levantar.y < jogo.levantar.x and jogo.levantar.x < 0.7, "As duas mãos devem subir em arcos com atraso")
	avancar(0.60)
	conferir(jogo.sound_name == "risada" and jogo.levantar.x > 0.98 and jogo.levantar.y > 0.98, "Mãos fora da barriga")
	conferir(jogo.shut > 0.98 and jogo.jaw > 0.6 and jogo.sentar > 0.98, "Expressão incompleta")
	avancar(1.74)
	conferir(jogo.mode == "livre" and jogo.levantar.length() < 0.005 and jogo.riso < 0.005, "Não voltou ao repouso")
	for i in 3:
		tocar(BARRIGA)
		avancar(0.15)
	avancar(0.60)
	var antes: Vector2 = jogo.levantar
	tocar(CAUDA)
	conferir(jogo.levantar == antes and antes.y > 0.7, "Soltou as mãos instantaneamente na interrupção")
	avancar(0.4)
	for i in 4:
		tocar(CAUDA)
		avancar(0.45)
	conferir(jogo.volume_corpo > 0.97 and jogo.levantar.length() < 0.002, "Faltou a pose inflada")
	tocar(BARRIGA)
	avancar(0.26)
	conferir(jogo.mode == "risinho" and jogo.volume_corpo < 0.23, "Não interrompeu a raiva")
	avancar(1.20)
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
	if not falhou: print("Toque longo, risadinha, braços, inchaço e captura OK — 30 s de voo, erros de mira, toque na mosca e sincronização")
	quit(1 if falhou else 0)
