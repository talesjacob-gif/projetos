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
	assert(jogo.filhote.camadas.size() == 10)
	for id: String in jogo.reacoes:
		var anterior := -1.0
		for pose: Dictionary in jogo.reacoes[id].poses:
			assert(pose.t > anterior and pose.t <= 1)
			anterior = pose.t
			for parte: String in pose.ajustes:
				assert(jogo.filhote.partes.has(parte))
		assert(anterior == 1.0)
	var toques := {
		"carinho":Vector2(370,234), "risada":Vector2(375,545),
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
	await create_timer(1.4).timeout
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
	dados.hoje = "2001-12-24"
	dados.ultima_visita -= 365*86400
	dados.atualizar()
	assert(dados.feitos.is_empty() and dados.niveis.peixe >= 0.28)
	assert(not dados.cuidar("peixe"))
	assert(not dados.cuidar("dormir"))
	assert(dados.cuidar("brincar") and dados.pedras == 2)
	assert(not dados.cuidar("banho"))
	await create_timer(0.3).timeout
	print("Passou: pacote, cinco regiões, interrupções, alimentos, sono, pausa, som, progresso e presente diário.")
	quit()
