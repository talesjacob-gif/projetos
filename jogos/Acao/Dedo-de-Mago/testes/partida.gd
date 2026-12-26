extends SceneTree

const CENA := preload("res://jogo.tscn")
const PASSO := 1.0 / 60
var jogo: Partida


func _initialize() -> void:
	Progresso.arquivo = ""
	_rodar.call_deferred()


func _nova() -> void:
	if jogo:
		jogo.free()
	jogo = CENA.instantiate()
	root.add_child(jogo)
	current_scene = jogo
	jogo.set_physics_process(false)
	Sons.ligado = false


func _avancar(segundos: float) -> void:
	for quadro in roundi(segundos / PASSO):
		jogo._physics_process(PASSO)


func _toque(p: Vector2, apertar: bool, indice: int = 0) -> void:
	var evento := InputEventScreenTouch.new()
	evento.pressed = apertar
	evento.position = jogo.to_global(p)
	evento.index = indice
	jogo._input(evento)


func _arrastar(p: Vector2) -> void:
	var evento := InputEventScreenDrag.new()
	evento.position = jogo.to_global(p)
	jogo._input(evento)


func _tocar(p: Vector2) -> void:
	_toque(p, true)
	_toque(p, false)


func _conjurar(tipo: int) -> void:
	var traco: Array = Gesto.TRACOS[tipo].duplicate()
	if jogo.sequencia % 2 == 0:
		traco.reverse()
	for i in traco.size():
		var p := jogo.centro + Gesto.deslocamento(traco[i]) * Gesto.PASSO
		if i == 0:
			_toque(p, true)
		else:
			_arrastar(p)
		if i == traco.size() - 1:
			_toque(p, false)
	assert(jogo.magia == tipo)


func _lancar(alvo: Alvo) -> void:
	_toque(jogo.centro, true)
	_avancar(0.4)
	var p := alvo.position + Vector2(56,35)
	_arrastar(p)
	assert(jogo.travado == alvo)
	_toque(p, false)
	_avancar(0.25)


func _grupo_e_cartas() -> void:
	_conjurar(0)
	_lancar(jogo.alvos[0])
	_avancar(1)
	var primeiro := jogo.alvos[0]
	var segundo := jogo._criar(0, 1, false, false)
	var sombra := jogo._criar(1, 2 if primeiro.faixa == 0 else 0, false, false)
	jogo.sequencia = 9
	_conjurar(0)
	_lancar(primeiro)
	assert(jogo.carga and jogo.sequencia == 10)
	var outro := jogo._criar(0, primeiro.faixa, false, false)
	_conjurar(0)
	_toque(jogo.centro, true)
	_arrastar(segundo.position)
	assert(jogo.travado == segundo)
	_arrastar(outro.position)
	assert(jogo.travado == outro)
	_toque(jogo.toque, false)
	var ponto := jogo.centro - Vector2(Gesto.PASSO, 0)
	_toque(ponto, true)
	_avancar(0.4)
	assert(jogo.alvos.size() == 1 and jogo.alvos[0] == sombra)
	assert(jogo.tela == Partida.Tela.JOGO and jogo.essencia == 4)
	_arrastar(jogo.centro - Vector2(0, Gesto.PASSO))
	_toque(jogo.centro + Vector2(Gesto.PASSO, 0), false)
	_avancar(0.1)
	assert(jogo.tela == Partida.Tela.CARTAS and jogo.magia == 0)
	_tocar(jogo.area_botao(jogo.cartas.find(0)).get_center())
	assert(jogo.magia == 0 and jogo.poderes[0] == 1)
	_toque(jogo.centro, true)
	_toque(Vector2(50,160), false)
	_avancar(0.3)
	assert(jogo.sequencia == 0 and jogo.magia == -1)


func _regressoes() -> void:
	jogo.aprendidas = 3
	jogo.poderes[0] = 1
	var vistas: Array[int] = []
	for i in 80:
		jogo._sortear_cartas()
		assert(jogo.cartas.size() == 3)
		for carta in jogo.cartas:
			assert(jogo.cartas.count(carta) == 1)
			if carta not in vistas:
				vistas.append(carta)
	assert(vistas.size() == 6)
	jogo.progresso.acertos.fill(3)
	var cristal := jogo.alvos[0]
	cristal.dica = false
	var sombra := jogo._criar(1, 0, false, false)
	for i in 2:
		_conjurar(1)
		_toque(jogo.centro, true)
		_toque(Vector2(680,160), false)
		_avancar(0.3)
	assert(sombra.dica and not cristal.dica)
	jogo._retirar(sombra)
	jogo._retirar(cristal)
	jogo._chefe()
	jogo._retirar(jogo.alvos[2])
	jogo._retirar(jogo.alvos[1])
	jogo.alvos[0].vida = 1
	jogo.carga = true
	_conjurar(0)
	_lancar(jogo._criar(0, 2, false, false))
	assert(jogo.tela == Partida.Tela.QUEBRA)
	var pontos := jogo.pontos
	_tocar(jogo.area_botao(0).get_center())
	_avancar(0.5)
	assert(jogo.tela == Partida.Tela.QUEBRA and jogo.quebra > 0.5)
	assert(jogo.pontos == pontos and jogo.voos.is_empty() and jogo.alvos.is_empty())
	_avancar(0.5)
	assert(jogo.tela == Partida.Tela.VITORIA and jogo.explosoes.is_empty())
	_avancar(60)
	assert(jogo.alvos.is_empty())


func _controles() -> void:
	_toque(Vector2(35, 385), true, 1)
	_toque(jogo.centro + Vector2(294, 50), true, 2)
	assert(jogo.dedo == -1)
	_conjurar(0)
	_toque(jogo.centro + Vector2(200, 0), true, 3)
	assert(jogo.dedo == -1)
	_lancar(jogo.alvos[0])
	assert(jogo.pontos == 150)
	_toque(Vector2(35, 385), false, 1)
	_tocar(Partida.BOTAO_PAUSA.get_center())
	_toque(Vector2(0, 0), true, 1)
	_tocar(jogo.area_botao(0).get_center())
	assert(jogo.tela == Partida.Tela.JOGO)
	_avancar(1)
	var alvo := jogo.alvos[0]
	alvo.progresso = 0.98
	alvo.atualizar(0, jogo.altura, false)
	jogo.poderes[4] = 3
	_conjurar(0)
	_toque(jogo.centro, true)
	_arrastar(alvo.position)
	assert(jogo.travado == alvo)
	_arrastar(Vector2(alvo.position.x, jogo.altura - 575))
	assert(not jogo.travado)
	_toque(jogo.toque, false)
	assert(jogo.magia == 0 and jogo.voos.is_empty())
	_toque(jogo.centro, true)
	_arrastar(Vector2(alvo.position.x, jogo.altura - 593))
	assert(jogo.travado == alvo)
	_toque(jogo.toque, false)
	assert(jogo.magia == -1 and jogo.voos.size() == 1)
	_avancar(0.25)
	assert(jogo.pontos == 300 and jogo.vidas == 3)


func _percursos_curtos() -> void:
	var alvo := jogo._criar(0, 0, false, false)
	for altura: float in [1280.0, 1325.0, 1558.0, 1670.0]:
		for chefe: bool in [false, true]:
			alvo.progresso = 0
			alvo.atualizar(0, altura, chefe)
			var inicio := alvo.position.y
			if chefe:
				assert(inicio > Alvo.altura_coroa(altura) + 100)
			alvo.atualizar(alvo.duracao, altura, chefe)
			assert(alvo.position.y - inicio >= (155 if chefe else 220))
			assert(alvo.position.y + alvo.raio < altura - 640)
	alvo.progresso = 0
	jogo.poderes[Partida.AMPULHETA] = 3
	_avancar(1)
	assert(is_equal_approx(alvo.progresso * alvo.duracao, 0.7))


func _persistencia() -> void:
	Progresso.arquivo = "user://teste_fase_1_%d.cfg" % Time.get_ticks_usec()
	_nova()
	assert(jogo.alvos[0].estreia)
	for i in 3:
		_conjurar(0)
		_lancar(jogo.alvos[0])
		_avancar(2)
	assert(jogo.alvos[0].estreia and jogo.alvos[0].tipo == 1)
	_conjurar(1)
	_lancar(jogo.alvos[0])
	_avancar(1)
	_tocar(jogo.area_botao(0).get_center())
	jogo._finalizar(Partida.Tela.DERROTA)
	var recorde := jogo.pontos
	_nova()
	assert(jogo.progresso.recorde == recorde and jogo.pontos == 0)
	assert(jogo.progresso.acertos == [3, 1, 0] and jogo.aprendidas == 2)
	assert(not jogo.alvos[0].estreia and not jogo.alvos[0].dica)
	assert(jogo.poderes.max() == 0 and jogo.vidas == 3)
	_avancar(30)
	assert(jogo.alvos[0].progresso == 0)
	_conjurar(1)
	_tocar(jogo.centro)
	_avancar(1)
	assert(jogo.alvos[0].progresso > 0)
	jogo._finalizar(Partida.Tela.DERROTA)
	_nova()
	assert(jogo.progresso.recorde == recorde)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Progresso.arquivo))
	Progresso.arquivo = ""


func _rodar() -> void:
	seed(115)
	_nova()
	var gesto := Gesto.new()
	gesto.pontos = [4, 6]
	assert(gesto.reconhecer(3) == 0)
	gesto.pontos = [2, 5, 6, 8]
	assert(gesto.reconhecer(3) == 1)
	gesto.pontos = [1, 4, 9]
	assert(gesto.reconhecer(3) == -1)
	gesto.pontos.clear()
	gesto.ligar(Vector2(-155,-155),Vector2(155,-155))
	gesto.ligar(Vector2(155,-155),Vector2(-155,155))
	gesto.ligar(Vector2(-155,155),Vector2(155,155))
	assert(gesto.reconhecer(3) == 2)
	_avancar(40)
	assert(jogo.vidas == 3 and jogo.alvos.size() == 1)
	_conjurar(0)
	_toque(jogo.centro, true)
	_toque(Vector2.ZERO, true, 1)
	_toque(Vector2.ZERO, false, 1)
	assert(jogo.dedo == 0)
	_toque(jogo.centro + Vector2(0,-162), false)
	_avancar(15)
	assert(jogo.magia == 0)
	_tocar(jogo.centro)
	assert(jogo.magia == -1)
	_conjurar(0)
	_lancar(jogo.alvos[0])
	assert(jogo.pontos == 150 and jogo.sequencia == 1)
	_avancar(1)
	_conjurar(0)
	_avancar(1.1)
	_lancar(jogo.alvos[0])
	assert(jogo.pontos == 250)
	_conjurar(0)
	_tocar(jogo.centro)
	_tocar(jogo.centro)
	assert(jogo.magia == -1 and jogo.sequencia == 2)
	_toque(jogo.centro, true)
	_toque(jogo.centro + Vector2(155,0), false)
	assert(jogo.sequencia == 0 and jogo.piscar > jogo.tempo)
	_toque(jogo.centro, true)
	jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_OUT)
	var agora := jogo.tempo
	_avancar(5)
	assert(jogo.dedo == -1 and jogo.tela == Partida.Tela.PAUSA and jogo.tempo == agora)
	_tocar(jogo.area_botao(0).get_center())
	assert(jogo.tela == Partida.Tela.JOGO)
	_avancar(60)
	assert(jogo.vidas == 2 and jogo.alvos[0].tipo == 1)
	_conjurar(0)
	_toque(jogo.centro, true)
	_arrastar(jogo.alvos[0].position)
	assert(not jogo.travado)
	_toque(jogo.toque, false)
	_avancar(1)
	assert(jogo.alvos[0].vida == 1)
	_conjurar(1)
	_lancar(jogo.alvos[0])
	_avancar(60)
	assert(jogo.vidas == 0 and jogo.tela == Partida.Tela.DERROTA)
	print("OK: gestos, cancelamento, pausa, crítico, erro, derrota")
	_tocar(jogo.area_botao(0).get_center())
	await scene_changed
	jogo = current_scene
	assert(jogo.vidas == 3 and jogo.pontos == 0 and jogo.criados == 1)
	print("OK: reinício")
	_nova()
	_grupo_e_cartas()
	print("OK: mira, bônus de grupo, cartas aguardam o gesto, lançamento vazio")
	_nova()
	_regressoes()
	print("OK: cartas variadas, dica por magia, última joia por ataque em grupo")
	_nova()
	_controles()
	_nova()
	_percursos_curtos()
	_persistencia()
	print("OK: borda, dedo parado, percursos, Ampulheta, quebra da coroa e progresso local")
	_nova()
	_percurso()
	print("OK: fase vencida, %d pontos, %.1f s ativos, nível %d" % [jogo.pontos, jogo.tempo, jogo.nivel])
	quit()


func _percurso() -> void:
	var coroas := 0
	var viu_carga := false
	var viu_cristal := false
	while jogo.tempo < 360 and jogo.tela != Partida.Tela.VITORIA:
		assert(jogo.tela != Partida.Tela.DERROTA)
		if jogo.tela == Partida.Tela.CARTAS:
			assert(jogo.cartas.size() == 3)
			_tocar(jogo.area_botao((jogo.nivel - 2) % 3).get_center())
			assert(jogo.tela == Partida.Tela.JOGO)
		if jogo.alvos.is_empty():
			_avancar(0.1)
			continue
		_avancar(1.4)
		var alvo := jogo._prioridade()
		if alvo.joia:
			coroas += 1
		elif jogo.chefe:
			viu_cristal = true
		_conjurar(alvo.tipo)
		_lancar(alvo)
		if jogo.carga:
			viu_carga = true
	assert(jogo.tela == Partida.Tela.VITORIA)
	assert(jogo.nivel == 12 and jogo.vidas == 3)
	assert(coroas >= 6 and viu_carga and viu_cristal and jogo.multiplicador() == 5)
