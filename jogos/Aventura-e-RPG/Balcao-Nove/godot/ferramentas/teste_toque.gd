extends Node
# Joga uma partida inteira só com eventos de toque, como um dedo no iPhone,
# e guarda capturas em /tmp/toque_*.png. Uso:
# godot --path . res://ferramentas/teste_toque.tscn -- --errar --final=1

var jogo: Node
var errar := false
var final_escolhido := 0
var n_captura := 0


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a == "--errar":
			errar = true
		elif a.begins_with("--final="):
			final_escolhido = int(a.substr(8))
	DirAccess.remove_absolute(ProjectSettings.globalize_path("user://balcao_nove.json"))
	jogo = load("res://cenas/jogo.tscn").instantiate()
	add_child(jogo)
	_rodar()


func _rodar() -> void:
	await _esperar(2.5)
	await _captura("titulo")
	await _tocar_botao("Começar")
	await _esperar(1.5)
	await _captura("intro")
	await _avancar_ate(func() -> bool: return jogo.modo == "livre")
	await _esperar(1.0)
	await _captura("livre")
	# o livro de registros
	await _tocar_area("registro")
	await _esperar(0.6)
	await _captura("livro")
	await _tocar_botao("Fechar o livro")
	await _tocar_cracha()
	await _esperar(0.4)
	await _captura("cracha")
	var certos := ["frasco", "relogio", "fosforos", "pote"]
	var errados := ["xicara", "camera", "mapa", "redoma"]
	for v in 4:
		await _esperar(4.6)
		await _tocar_area("sino")
		await _avancar_ate(func() -> bool: return _escolhas_visiveis())
		if v == 0:
			await _captura("escolhas")
		# faz todas as perguntas e vai procurar
		while jogo.modo != "busca":
			if _escolhas_visiveis():
				await _tocar_primeira_escolha()
			else:
				await _tocar(Vector2(640, 400))
			await _esperar(0.15)
		await _esperar(1.0)
		if v == 0:
			await _captura("busca")
		var alvo: String = errados[v] if errar else certos[v]
		if alvo == "fosforos":
			await _tocar_area("gaveta")
			await _esperar(0.6)
			await _captura("gaveta")
			await _tocar_botao_icone("fosforos")
		else:
			await _tocar_area(alvo)
		await _esperar(0.6)
		if v == 0 or alvo == "fosforos":
			await _captura("examinar_" + alvo)
		await _tocar_botao("Entregar")
		await _esperar(0.3)
		if v == 0:
			await _esperar(1.0)
			await _captura("fala")
		await _avancar_ate(func() -> bool: return jogo.modo == "livre" or jogo.modo == "caixa")
		print("TESTE: visita ", v, " acerto=", jogo.dados["acertos"][v])
	await _esperar(1.5)
	await _captura("caixa")
	await _tocar_area("registro")
	await _esperar(0.6)
	await _captura("livro_fim")
	await _tocar_botao("‹ Página")
	await _esperar(0.3)
	await _captura("livro_fim_anterior")
	await _tocar_botao("Fechar o livro")
	await _esperar(0.5)
	await _tocar_area("caixa")
	await _esperar(3.8)
	await _captura("desenho")
	await _tocar_botao("Guardar")
	await _avancar_ate(func() -> bool: return _escolhas_visiveis())
	while true:
		if _escolhas_visiveis():
			var textos := _textos_escolhas()
			if textos[0].begins_with("Entregar o desenho"):
				break
			await _tocar_primeira_escolha()
		else:
			await _tocar(Vector2(640, 400))
		await _esperar(0.15)
	await _esperar(0.6)
	await _captura("vidro_claro")
	await _tocar_botao("Entregar o desenho" if final_escolhido == 0 else "Sair com ela")
	await _avancar_ate(func() -> bool: return jogo.modo == "fim")
	await _esperar(5.0)
	await _captura("fim")
	print("TESTE: terminou com final ", final_escolhido, " salvo=", FileAccess.file_exists("user://balcao_nove.json"))
	get_tree().quit()


func _esperar(s: float) -> void:
	await get_tree().create_timer(s).timeout


func _captura(nome: String) -> void:
	await RenderingServer.frame_post_draw
	n_captura += 1
	get_viewport().get_texture().get_image().save_png("/tmp/toque_%02d_%s.png" % [n_captura, nome])


func _tocar(p: Vector2) -> void:
	if OS.get_cmdline_user_args().has("--log"):
		print("toque ", p, " modo=", jogo.modo, " esc=", _textos_escolhas() if _escolhas_visiveis() else [])
	var t := InputEventScreenTouch.new()
	t.position = p
	t.pressed = true
	Input.parse_input_event(t)
	await get_tree().process_frame
	var t2 := InputEventScreenTouch.new()
	t2.position = p
	t2.pressed = false
	Input.parse_input_event(t2)
	await get_tree().process_frame
	await get_tree().process_frame


func _tocar_area(id: String) -> void:
	# toca no meio da parte que aparece na tela, como faria um dedo
	var r: Rect2 = jogo.cenario.retangulo_na_tela(id).intersection(get_viewport().get_visible_rect())
	if r.size.y < 40.0 or r.size.x < 40.0:
		push_error("TESTE: %s está fora da tela (%s)" % [id, r])
	await _tocar(r.get_center())


func _tocar_cracha() -> void:
	await _tocar(Vector2(140, 58))


func _botoes(no: Node, lista: Array) -> void:
	for f in no.get_children():
		if f is Button and f.is_visible_in_tree():
			lista.append(f)
		_botoes(f, lista)


func _tocar_botao(parte: String) -> void:
	for tentativa in 40:
		var lista: Array = []
		_botoes(jogo.ui, lista)
		for b in lista:
			if b.text.contains(parte) and not b.disabled:
				await _tocar(b.get_global_rect().get_center())
				return
		await _esperar(0.2)
	push_error("TESTE: botão não achado: " + parte)


func _tocar_botao_icone(id: String) -> void:
	var lista: Array = []
	_botoes(jogo.ui, lista)
	for b in lista:
		for f in b.get_children():
			if "id" in f and f.id == id:
				await _tocar(b.get_global_rect().get_center())
				return
	push_error("TESTE: ícone não achado: " + id)


func _escolhas_visiveis() -> bool:
	return jogo.ui._escolhas.visible and jogo.ui._escolhas.get_child_count() > 0


func _textos_escolhas() -> Array:
	var t: Array = []
	for b in jogo.ui._escolhas.get_children():
		if not b.is_queued_for_deletion():
			t.append(b.text)
	return t


func _tocar_primeira_escolha() -> void:
	for b in jogo.ui._escolhas.get_children():
		if not b.is_queued_for_deletion():
			await _tocar(b.get_global_rect().get_center())
			return


func _avancar_ate(cond: Callable) -> void:
	for i in 900:
		if cond.call():
			return
		if not _escolhas_visiveis():
			await _tocar(Vector2(640, 400))
		else:
			await _tocar_primeira_escolha()
		await _esperar(0.12)
	push_error("TESTE: condição não alcançada")
