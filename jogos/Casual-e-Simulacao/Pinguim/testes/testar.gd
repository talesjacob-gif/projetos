extends SceneTree

const Cena := preload("res://jogo.tscn")
const Cuidados := preload("res://cuidados.gd")

func _initialize() -> void:
	_testar.call_deferred()

func _testar() -> void:
	if FileAccess.file_exists(Cuidados.ARQUIVO):
		printerr("Use uma pasta de dados vazia para não afetar o progresso.")
		quit(1)
		return
	var jogo := Cena.instantiate()
	root.add_child(jogo)
	await process_frame
	assert(jogo.filhote.camadas.size() == 15)
	assert(jogo.filhote.dados.versao == 2 and jogo.filhote.dados.ciclos.size() == 20)
	for ciclo: Dictionary in jogo.filhote.dados.ciclos:
		var anterior := -1.0
		for pose: Dictionary in ciclo.poses:
			assert(pose.t > anterior and pose.t <= 1)
			anterior = pose.t
			for parte: String in pose.ajustes:
				assert(jogo.filhote.partes.has(parte))
		assert(anterior == 1.0)
	var toques := {
		"carinho":Vector2(370,124), "vergonha":Vector2(308,227), "bravo":Vector2(397,220), "risada":Vector2(375,545),
		"pulo":Vector2(290,743), "esq":Vector2(126,493), "dir":Vector2(620,525)
	}
	for nome: String in toques:
		var toque := InputEventScreenTouch.new()
		toque.position = jogo.filhote.to_global(toques[nome])
		toque.pressed = true
		jogo._input(toque)
		assert(jogo.atual == nome)
		await process_frame
		toque.pressed = false
		jogo._input(toque)
	assert(jogo.cuidados.feitos == ["brincar"])
	var inicio := InputEventScreenTouch.new()
	inicio.position = jogo.centro
	inicio.pressed = true
	jogo._input(inicio)
	var deslizar := InputEventScreenDrag.new()
	deslizar.position = jogo.centro + Vector2(180,0)
	jogo._input(deslizar)
	assert(jogo.deslizou and jogo.atual == "brincar")
	inicio.pressed = false
	jogo._input(inicio)
	await process_frame
	jogo._acao("comer")
	assert(jogo.menu == jogo.COMIDAS)
	jogo._acao("limao")
	assert(jogo.menu == jogo.PRINCIPAL and jogo.cuidados.feitos.size() == 1)
	jogo._acao("peixe")
	jogo._acao("banho")
	assert(jogo.proximo_presente)
	jogo._acao("dormir")
	await create_timer(2.1).timeout
	assert(jogo.dormindo and jogo.atual == "sono")
	jogo._tocar(Vector2(350,500))
	assert(not jogo.dormindo and jogo.atual == "acordar")
	await create_timer(1.6).timeout
	assert(jogo.atual == "presente" and not jogo.proximo_presente)
	jogo._acao("som")
	assert(not jogo.sons.ligado)
	jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_OUT)
	assert(paused)
	jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_IN)
	assert(not paused)
	var dados := Cuidados.new()
	dados.carregar()
	assert(dados.pedras == 1 and not dados.som)
	assert(not dados.cuidar("banho"))
	assert(dados.datas.size() == 1)
	dados.datas[0] = "2001-12-24"
	dados.hoje = "2001-12-24"
	dados.ultima_visita -= 365*86400
	dados.atualizar()
	assert(dados.feitos.is_empty() and dados.niveis.peixe >= 0.28)
	assert(not dados.cuidar("peixe"))
	assert(not dados.cuidar("dormir"))
	assert(dados.cuidar("brincar") and dados.pedras == 2)
	assert(not dados.cuidar("banho"))
	dados.pedras = 3
	assert(dados.fase == 1)
	dados.pedras = 7
	assert(dados.fase == 2)
	dados.pedras = 14
	assert(dados.fase == 3)
	jogo.plumagem.vestir(jogo.filhote,dados.fase)
	dados.crescer = false
	assert(dados.fase == 0)
	jogo.plumagem.vestir(jogo.filhote,dados.fase)
	for ciclo: Dictionary in jogo.filhote.dados.ciclos.slice(1):
		jogo._reagir(ciclo.nome)
		jogo.filhote._process(0.1)
		assert(jogo.filhote.dados.ciclos[jogo.filhote.indice].nome == ciclo.nome)
		assert(jogo.filhote.poses.size() == 20)
	jogo._acao("som")
	jogo.sons.ambiente(true,false)
	assert(jogo.sons.fundo.playing)
	jogo.sons.ambiente(true,true)
	assert(jogo.sons.fundo.stream_paused)
	jogo.sons.stop()
	jogo.sons.fundo.stop()
	jogo.queue_free()
	await create_timer(0.3).timeout
	print("Passou: pacote, sete regiões, interrupções, alimentos, sono, pausa, som, plumagem, progresso e presente diário.")
	quit()
