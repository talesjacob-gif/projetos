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
	var opcao := 1 if jogo.cartas[0] == Partida.PENA else 0
	_tocar(jogo.area_botao(opcao).get_center())
	assert(jogo.magia == 0 and jogo.poderes[jogo.cartas[opcao]] == 1)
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
	assert(vistas.size() == 8)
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
	jogo.poderes[Partida.LENTE] = 3
	_conjurar(0)
	_toque(jogo.centro, true)
	_arrastar(alvo.position)
	assert(jogo.travado == alvo)
	_arrastar(Vector2(alvo.position.x, jogo.altura - 575))
	assert(not jogo.travado)
	_toque(jogo.toque, false)
	assert(jogo.magia == 0 and jogo.voos.is_empty())
	_toque(jogo.centro, true)
	_arrastar(Vector2(alvo.position.x, jogo.altura - 595))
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
		_avancar(3)
	assert(jogo.alvos[0].estreia and jogo.alvos[0].tipo == 1)
	_conjurar(1)
	_lancar(jogo.alvos[0])
	_avancar(1)
	_tocar(jogo.area_botao(0).get_center())
	jogo._finalizar(Partida.Tela.DERROTA)
	var recorde := jogo.pontos
	_nova()
	assert(jogo.progresso.recordes[0] == recorde and jogo.pontos == 0)
	assert(jogo.tela == Partida.Tela.MAPA)
	_tocar(jogo.area_botao(0).get_center())
	assert(jogo.progresso.acertos == [3, 1, 0, 0, 0] and jogo.aprendidas == 2)
	assert(not jogo.alvos[0].estreia and jogo.alvos[0].tipo == 1 and jogo.alvos[0].dica)
	assert(jogo.poderes.max() == 0 and jogo.vidas == 3)
	_avancar(30)
	assert(jogo.alvos[0].progresso == 0)
	_conjurar(1)
	_tocar(jogo.centro)
	_avancar(1)
	assert(jogo.alvos[0].progresso > 0)
	jogo._finalizar(Partida.Tela.DERROTA)
	_nova()
	assert(jogo.progresso.recordes[0] == recorde)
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
	_formas()
	print("OK: cinco supremas, dano parcial e Pena")
	_campanha()
	_chefes()
	_limites()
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
	assert(jogo.nivel in [12, 13] and jogo.vidas == 3)
	assert(coroas >= 4 and viu_carga and viu_cristal and jogo.multiplicador() == 5)


func _campanha() -> void:
	_nova()
	for fase in 5:
		assert(jogo.progresso.liberada(fase))
		jogo.iniciar(fase)
		var total := mini(5, fase + 2)
		assert(jogo.aprendidas == total - int(fase == 0))
		assert(jogo.progresso.compras.max() == 0)
		_completar(0)
		assert(jogo.tela == Partida.Tela.VITORIA)
		assert(jogo.progresso.estrelas[fase] == jogo.estrelas)
		assert(jogo.progresso.recordes[fase] == jogo.pontos)
		assert(jogo.aprendidas == total)
		print("%s | %.1f s | %d pontos | %d estrelas | %d moedas | nível %d" % [
			Progresso.FASES[fase], jogo.tempo, jogo.pontos, jogo.estrelas, jogo.ganhos, jogo.nivel])
	_tocar(jogo.area_botao(1).get_center())
	assert(jogo.tela == Partida.Tela.MAPA)
	_tocar(jogo.area_botao(6).get_center())
	assert(jogo.tela == Partida.Tela.LOJA)
	var saldo := jogo.progresso.saldo
	for item in [0, 4, 5]:
		saldo -= jogo.progresso.preco(item)
		_tocar(jogo.area_botao(item).get_center())
	assert(jogo.progresso.saldo == saldo)
	_tocar(jogo.area_botao(6).get_center())
	assert(jogo.tela == Partida.Tela.CAPAS)
	_tocar(jogo.area_botao(2).get_center())
	assert(jogo.progresso.capa == 2)
	_tocar(jogo.area_botao(6).get_center())
	_tocar(jogo.area_botao(4).get_center())
	assert(jogo.vidas == 4 and jogo.trocas == 1)
	jogo.essencia = 4
	jogo.aguardando_toque = false
	_avancar(0.1)
	var antigas := jogo.cartas.duplicate()
	_tocar(jogo.area_botao(3).get_center())
	for carta in jogo.cartas:
		assert(carta not in antigas)
	assert(jogo.trocas == 0)
	_tocar(jogo.area_botao(0).get_center())
	_tocar(Partida.BOTAO_PAUSA.get_center())
	_tocar(jogo.area_botao(2).get_center())
	_tocar(jogo.area_botao(5).get_center())
	assert(jogo.torre and jogo.vidas == 3 and jogo.trocas == 0 and jogo.aprendidas == 5)
	for i in 6:
		assert(jogo.bonus(i) == 0)
	_completar(6)
	assert(jogo.andar == 6 and jogo.fase == 1 and jogo.comemoracao > 0)
	_avancar(90)
	assert(jogo.tela == Partida.Tela.DERROTA)
	assert(jogo.progresso.recordes[5] == jogo.pontos and jogo.progresso.semanal == jogo.pontos)
	print("Torre | %d andares completos | %d pontos | nível %d" % [jogo.andar, jogo.pontos, jogo.nivel])
	Progresso.arquivo = "user://teste_campanha_%d.cfg" % Time.get_ticks_usec()
	jogo.progresso.guardar()
	var dados := Progresso.new()
	dados.carregar()
	assert(dados.estrelas == jogo.progresso.estrelas and dados.recordes == jogo.progresso.recordes)
	assert(dados.semanal == jogo.pontos and dados.capa == 2 and dados.saldo == jogo.progresso.saldo)
	assert(dados.compras == jogo.progresso.compras)
	dados.semana -= 1
	dados.atualizar_semana()
	assert(dados.semanal == 0 and dados.recordes[5] > 0)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Progresso.arquivo))
	Progresso.arquivo = ""


func _completar(andares: int) -> void:
	# Só ataca com o traço e o lançamento. Prioriza ameaças e interrompe fogo.
	var acoes := 0
	while jogo.tela not in [Partida.Tela.VITORIA, Partida.Tela.DERROTA]:
		if andares and jogo.andar == andares:
			return
		acoes += 1
		if acoes > 8000:
			push_error("Percurso não terminou")
			quit(1)
			return
		if jogo.tela == Partida.Tela.CARTAS:
			_tocar(jogo.area_botao(0).get_center())
		if jogo.alvos.is_empty():
			_avancar(0.15)
			continue
		_avancar(1.55)
		if jogo.tela != Partida.Tela.JOGO:
			continue
		var alvo: Alvo
		for candidato in jogo.alvos:
			if jogo.bloqueada(candidato):
				continue
			if jogo.incendio and candidato.tipo == 3:
				alvo = candidato
				break
			if not alvo or candidato.position.y > alvo.position.y:
				alvo = candidato
		if not alvo:
			continue
		_conjurar(alvo.tipo)
		_toque(jogo.centro, true)
		_arrastar(alvo.position)
		assert(jogo.travado == alvo)
		_toque(alvo.position, false)
		_avancar(0.27)


func _formas() -> void:
	for tipo in 5:
		_nova()
		jogo.aprendidas = 5
		jogo.poderes[tipo] = 5
		jogo.poderes[Partida.POLVORA + tipo] = 1
		jogo._sortear_cartas()
		assert(jogo.cartas[0] == Partida.SUPREMA + tipo)
		jogo.tela = Partida.Tela.CARTAS
		_tocar(jogo.area_botao(0).get_center())
		assert(jogo.poderes[Partida.SUPREMA + tipo] == 1)
		jogo._retirar(jogo.alvos[0])
		var alvo := jogo._criar(tipo, 1, false, false)
		var outro := jogo._criar((tipo + 1) % 5, 0, false, false)
		alvo.vida = 12
		outro.vida = 12
		_conjurar(tipo)
		_lancar(alvo)
		assert(alvo.vida < 12 and is_equal_approx(12-alvo.vida, 2*(12-outro.vida)))
		if tipo == 3:
			assert(outro.lentidao > 0)
		if tipo == 4:
			assert(outro.redemoinho > 0)
	_nova()
	jogo.penas = 1
	jogo.sequencia = 9
	jogo._errar(0)
	assert(jogo.sequencia == 9 and jogo.penas == 0)
	jogo._errar(0)
	assert(jogo.sequencia == 0)


func _chefes() -> void:
	for fase in range(1,5):
		_nova()
		jogo.progresso.acertos.fill(3)
		jogo.iniciar(fase)
		jogo.aguardando_toque = false
		jogo._retirar(jogo.alvos[0])
		jogo._chefe()
		jogo.espera = 100
		if fase in [1,4]:
			_avancar(6.1)
			assert(jogo.fechada)
			var selo := jogo.alvos[0]
			_conjurar(selo.tipo)
			_toque(jogo.centro, true)
			_arrastar(selo.position)
			assert(not jogo.travado)
			_toque(selo.position, false)
			_avancar(0.4)
			assert(selo.vida == Partida.VIDA_JOIA)
			_avancar(1.7)
			assert(not jogo.fechada)
		if fase == 2:
			# Sem joia azul e sem faixa livre, ainda deve ser possível apagar o fogo.
			jogo._retirar(jogo.alvos[0])
			for i in 3:
				jogo._criar(i, i, false, false)
			_avancar(6.3)
			assert(jogo.incendio)
			_conjurar(3)
			assert(jogo.alvo_magia())
			_lancar(jogo.alvo_magia())
			assert(not jogo.incendio)
			_avancar(6)
			assert(jogo.vidas == 3)
		if fase == 3:
			_avancar(2.2)
			assert(jogo.fumaca)
			_conjurar(4)
			_lancar(jogo.alvo_magia())
			assert(not jogo.fumaca)
		if fase == 4:
			assert(jogo.incendio and jogo.fumaca)
			_avancar(4)
			assert(jogo.vidas == 2)
	print("OK: viseira fechada, interrupção com Água, fumaça e Grimório")


func _limites() -> void:
	_nova()
	assert(not jogo.progresso.loja_aberta())
	assert(not jogo.progresso.comprar(0))
	for i in Progresso.LIMITES.size():
		jogo.progresso.saldo = 5000
		for nivel in Progresso.LIMITES[i]:
			var preco := jogo.progresso.preco(i)
			assert(jogo.progresso.comprar(i))
			assert(jogo.progresso.preco(i) > preco)
		if i < 6:
			assert(not jogo.progresso.comprar(i))
		else:
			assert(jogo.progresso.capa == i - 6)
			var saldo := jogo.progresso.saldo
			assert(jogo.progresso.comprar(i) and jogo.progresso.capa == -1)
			assert(jogo.progresso.saldo == saldo)
	jogo.iniciar(5)
	for i in 5:
		jogo.poderes[i] = 5
		jogo.poderes[Partida.POLVORA + i] = 3
		jogo.poderes[Partida.SUPREMA + i] = 1
	jogo._sortear_cartas()
	assert(jogo.cartas == [15, 16, 17])
	for i in 4:
		jogo.iniciar(0)
		jogo.vidas -= i
		jogo._finalizar(Partida.Tela.VITORIA)
		assert(jogo.estrelas == maxi(1, 3 - i))
		assert(jogo.progresso.estrelas[0] == 3)
	print("OK: compras, limites, capas, cartas após nível máximo e estrelas")
