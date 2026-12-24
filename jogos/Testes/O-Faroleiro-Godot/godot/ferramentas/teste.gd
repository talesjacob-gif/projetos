extends Node
# Teste automático: joga a primeira noite do começo ao fim e tira fotos.
# Rodar com tela (xvfb): godot --path . res://ferramentas/teste.tscn -- caminho=acerto|erro pasta=/tmp/fotos
# Não vai para a exportação (ver export_presets.cfg).

var jogo: Node
var ui: Interface
var caminho := "acerto"
var pasta := "/tmp/fotos"
var escolha_final := 0
var _espera := 0.0
var _n := 0
var erros: Array[String] = []


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=")
		if kv.size() == 2:
			match kv[0]:
				"caminho": caminho = kv[1]
				"pasta": pasta = kv[1]
	escolha_final = 0 if caminho == "acerto" else 1
	DirAccess.make_dir_recursive_absolute(pasta)
	if FileAccess.file_exists("user://faroleiro_godot.json"):
		DirAccess.remove_absolute("user://faroleiro_godot.json")
	_conferir_enigmas()
	jogo = load("res://cenas/jogo.tscn").instantiate()
	add_child(jogo)
	ui = jogo.ui
	_roteiro()


func _conferir_enigmas() -> void:
	for noite in 3:
		var s := Historia.solucoes(noite)
		print("noite ", noite + 1, " soluções: ", s, " -> ", Historia.CORES[s[0]] if s.size() == 1 else "ERRO")
		if s.size() != 1:
			erros.append("enigma %d sem resposta única" % (noite + 1))
		print("   ", Historia.explicacao(noite))


func foto(nome: String) -> void:
	await RenderingServer.frame_post_draw
	_n += 1
	var img := get_viewport().get_texture().get_image()
	img.save_png("%s/%02d_%s.png" % [pasta, _n, nome])
	print("foto ", nome)


func esperar(s: float) -> void:
	await get_tree().create_timer(s).timeout


# Avança falas e cartões sozinho, como um jogador apressado.
var auto := false
func _process(delta: float) -> void:
	if not auto:
		return
	_espera -= delta
	if _espera > 0.0:
		return
	if ui._digitando:
		ui._terminar_texto()
		_espera = 0.35
	elif ui._esperando != "":
		ui._esperando = ""
		ui.avancou.emit()
		_espera = 0.3
	elif ui._escolhas.visible:
		var n := ui._escolhas.get_child_count()
		_espera = 0.4
		ui.escolheu.emit(mini(escolha_final, n - 1))


func tocar_ponto(id: String) -> void:
	var p: Dictionary = jogo.lugar.ponto(id)
	if p.is_empty():
		erros.append("ponto %s não existe em %s" % [id, jogo.lugar.id])
		return
	while jogo.ocupado:
		await esperar(0.2)
	jogo._ir_ao_ponto(p)
	await esperar(0.3)
	while jogo.ocupado:
		await esperar(0.2)


func esperar_livre() -> void:
	while jogo.ocupado:
		await esperar(0.2)


func _roteiro() -> void:
	await esperar(2.5)
	await foto("titulo")
	ui.titulo_escolheu.emit("novo")
	await esperar(1.6)
	await foto("cartao_intro")
	auto = true
	await esperar_livre()
	await esperar(0.8)
	await foto("porto_chegada")
	# andar pelo porto com toque no chão
	jogo.jogador.andar_ate(520.0)
	await esperar(0.6)
	await foto("porto_andando")
	auto = false
	jogo._ir_ao_ponto(jogo.lugar.ponto("marta"))
	await esperar(2.2)
	ui._terminar_texto()
	await esperar(0.3)
	await foto("marta_fala")
	auto = true
	await esperar_livre()
	await tocar_ponto("bote")
	await foto("porto_bote")
	await tocar_ponto("sino")
	await tocar_ponto("ir_vila")
	await esperar(0.6)
	await foto("vila")
	await tocar_ponto("gato")
	auto = false
	jogo._ir_ao_ponto(jogo.lugar.ponto("tome"))
	await esperar(3.5)
	ui._terminar_texto()
	await esperar(0.3)
	await foto("tome_fala")
	auto = true
	await esperar_livre()
	if not jogo._flag("tem_chave"):
		erros.append("não recebeu a chave")
	await tocar_ponto("mural")
	await tocar_ponto("ir_farol")
	await esperar(0.5)
	await foto("farol_fora")
	await tocar_ponto("porta")
	await esperar(1.0)
	await foto("sala_baus")
	# marcar frases e escolher baú
	ui.marcou.emit(0)
	ui.marcou.emit(1)
	ui.marcou.emit(1)
	await esperar(0.4)
	var certo := Historia.resposta(0)
	var escolhido := certo if caminho == "acerto" else (certo + 1) % 3
	ui.escolheu_bau.emit(escolhido)
	await esperar(1.0)
	await foto("bau_escolhido")
	auto = false
	ui.confirmou_bau.emit(escolhido)
	await esperar(1.6)
	await foto("bau_abrindo")
	await esperar(1.5)
	await foto("bau_aberto")
	auto = true
	await esperar(4.0)
	await foto("depois_bau")
	await esperar_livre()
	if jogo.estado["etapa"] != "lente":
		erros.append("depois do baú a etapa é %s" % jogo.estado["etapa"])
	if caminho == "erro" and int(jogo.estado["oleo"]) != 2:
		erros.append("errar não tirou óleo")
	# salvar, recarregar e continuar do mesmo ponto
	var salvo: Dictionary = jogo.estado.duplicate(true)
	print("salvo antes de recarregar: ", salvo["etapa"], " em ", salvo["lugar"])
	await tocar_ponto("escada")
	await esperar(0.6)
	await foto("topo")
	await tocar_ponto("lanterna")
	await esperar(0.5)
	await esperar_livre_ou_fim()
	print("confiança marta=", jogo.estado["conf_marta"], " tome=", jogo.estado["conf_tome"], " escolhas=", jogo.estado["escolhas"])
	await foto("fim")
	print("ERROS: ", erros if erros.size() > 0 else "nenhum")
	get_tree().quit()


var _fotos_cena := 0
func esperar_livre_ou_fim() -> void:
	var t := 0.0
	while jogo.estado["etapa"] != "fim" and t < 60.0:
		await esperar(0.5)
		t += 0.5
		if int(t * 2) % 5 == 0 and _fotos_cena < 6:
			_fotos_cena += 1
			await foto("cena_final_%d" % _fotos_cena)
	auto = false
	await esperar(1.5)
	if ui._esperando == "cartao":
		await foto("cartao_fim")
	auto = true
	await esperar(2.0)
