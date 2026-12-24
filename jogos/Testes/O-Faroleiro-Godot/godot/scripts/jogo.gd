extends Node2D
# Controla a partida: lugares, conversas, escolhas, baús, salvamento e pausa.

const ARQUIVO := "user://faroleiro_godot.json"
# No navegador a partida fica no localStorage, com uma chave só deste jogo.
const CHAVE_WEB := "estudio-tales:O-Faroleiro-Godot:partida:v1"
const VERSAO := 1
const CENA_PERSONAGEM := preload("res://cenas/personagem.tscn")
const ZOOM_CONVERSA := 1.12
const DISTANCIA_CONVERSA := 175.0
const COR_NOME := {"marta": Color(0.55, 0.88, 0.78), "tome": Color(1.0, 0.62, 0.52), "eu": Color(1.0, 0.80, 0.42), "narra": Color.WHITE}
const LUZ_FORA := Color(0.46, 0.53, 0.74)
const LUZ_TEMPORAL := Color(0.36, 0.42, 0.62)
const LUZ_DENTRO := Color(0.52, 0.48, 0.54)

const OBJETIVOS := {
	"marta": "Fale com a pescadora no porto.",
	"chave": "Vá até a vila e peça a chave a Tomé.",
	"subir": "Suba até o farol, depois da vila.",
	"baus": "Descubra qual baú guarda a peça.",
	"lente": "Suba a escada com a lente.",
	"instalar": "Coloque a lente na lanterna.",
}

# ---------------------------------------------------------------- falas da primeira noite
# Cada fala: [quem, texto, gesto]. "eu" é o faroleiro; "narra" é a narração.

const FALA_MARTA_1 := [
	["marta", "Mais um que o continente mandou?", "cruzar"],
	["eu", "Sou o novo faroleiro.", ""],
	["marta", "O último que disse isso durou duas noites. A chuva espantou.", "rir"],
	["marta", "Sou Marta. Pesco aqui desde menina. E desde que o farol apagou, pesco com medo.", "triste"],
	{"escolha": [
		{"t": "Vim para ficar.", "marta": 1, "seguir": [
			["marta", "Hum. Isso a gente vê com o tempo.", "pensar"],
		]},
		{"t": "Vim ver se ainda tem jeito.", "seguir": [
			["marta", "Pelo menos é sincero. Já é mais que o último.", "cruzar"],
		]},
	]},
	["marta", "Faltam três peças na lanterna. Alguém tirou e trancou em baús, lá na base da torre.", "apontar"],
	["marta", "Cada noite, um baú tem a peça. E os baús falam. Tem frase escrita neles, e nem todas são verdade.", "falar"],
	["eu", "Quem escreveu as frases?", ""],
	["marta", "Ninguém sabe. Ou ninguém conta.", "cruzar"],
	["marta", "A chave da torre está com o Tomé, na vila. Boa sorte arrancando dele.", "apontar"],
	["marta", "E escuta: quando chegar lá em cima, dá um clarão. Um só. Pra ilha inteira ver que a luz voltou.", "erguer"],
	["marta", "Os pescadores precisam lembrar que o mar não é da tempestade.", "falar"],
]

const FALA_TOME_1 := [
	["tome", "Boa noite. Ou má noite, com esse tempo.", "bengala"],
	["tome", "O faroleiro novo. A ilha inteira já sabe. Ilha pequena, fofoca grande.", "rir"],
	["eu", "Disseram que o senhor guarda a chave da torre.", ""],
	["tome", "A Marta fala demais.", "cruzar"],
	["tome", "Aquela torre está fechada há doze anos. Fechada por um motivo.", "triste"],
	["eu", "Que motivo?", ""],
	["tome", "Um que não se conta numa noite de chuva.", "triste"],
	{"escolha": [
		{"t": "Prometo cuidar dela como se fosse minha.", "tome": 1, "seguir": [
			["tome", "...Ela dizia isso também.", "pensar"],
			["eu", "Ela quem?", ""],
			["tome", "Esquece. Coisa de velho.", "bengala"],
		]},
		{"t": "A ilha precisa dessa luz, seu Tomé.", "marta": 0, "seguir": [
			["tome", "A ilha precisa de muita coisa. Luz é a menor delas.", "cruzar"],
		]},
	]},
	["tome", "Tome. Mas me faça um favor.", "oferecer"],
	{"acao": "chave"},
	["tome", "Hoje faz doze anos daquela noite. Se for acender alguma coisa, que seja escondido.", "falar"],
	["tome", "Deixa a ilha dormir no escuro. Só mais esta noite.", "triste"],
]


var estado: Dictionary = {}
var lugar: Lugar
var jogador: Personagem
var npcs: Dictionary = {}
var baus: Baus
var camera: Camera2D
var modulador: CanvasModulate
var clima: Clima
var marcadores: Marcadores
var ui: Interface
var mundo: Node2D

var ocupado: bool = true
var _em_titulo: bool = true
var _foco: Variant = null
var _zoom_alvo: float = 1.0
var _cor_base: Color = LUZ_FORA
var _tremer: float = 0.0
var _pausado: bool = false
var _js_visivel: JavaScriptObject
var _js_sair: JavaScriptObject
var _t: float = 0.0
var _ultimo_salvo: float = 0.0


func _ready() -> void:
	randomize()
	modulador = CanvasModulate.new()
	modulador.color = LUZ_FORA
	add_child(modulador)
	mundo = Node2D.new()
	add_child(mundo)
	camera = Camera2D.new()
	camera.position_smoothing_enabled = true
	camera.position_smoothing_speed = 4.0
	add_child(camera)
	var camada_clima := CanvasLayer.new()
	camada_clima.layer = 1
	add_child(camada_clima)
	clima = Clima.new()
	camada_clima.add_child(clima)
	clima.trovejou.connect(_trovao)
	var camada_marcas := CanvasLayer.new()
	camada_marcas.layer = 2
	camada_marcas.follow_viewport_enabled = true
	add_child(camada_marcas)
	marcadores = Marcadores.new()
	camada_marcas.add_child(marcadores)
	ui = Interface.new()
	add_child(ui)
	ui.pediu_pausa.connect(_pausar)
	ui.pediu_continuar.connect(_continuar)
	ui.pediu_recomecar.connect(_recomecar)
	ui.som_trocado.connect(func(sim: bool) -> void:
		estado["som"] = sim
		_salvar())
	ui.marcou.connect(_marcar)
	ui.escolheu_bau.connect(_selecionar_bau)
	ui.confirmou_bau.connect(_confirmar_bau)
	_ligar_navegador()
	_carregar()
	Som.definir_ligado(bool(estado.get("som", true)))
	_titulo()


# ---------------------------------------------------------------- estado e salvamento

func _padrao() -> Dictionary:
	return {
		"versao": VERSAO, "noite": 0, "etapa": "intro", "lugar": "porto", "x": 230.0,
		"conf_marta": 0, "conf_tome": 0, "oleo": 3, "tempestade": 0,
		"flags": {}, "marcas": [0, 0, 0], "escolhas": {}, "som": Som.ligado,
	}


func _carregar() -> void:
	estado = _padrao()
	var texto := ""
	if OS.has_feature("web"):
		var ls := JavaScriptBridge.get_interface("localStorage")
		if ls:
			var v: Variant = ls.getItem(CHAVE_WEB)
			if v is String:
				texto = v
	if texto == "" and FileAccess.file_exists(ARQUIVO):
		var f := FileAccess.open(ARQUIVO, FileAccess.READ)
		if f:
			texto = f.get_as_text()
	if texto == "":
		return
	var dados: Variant = JSON.parse_string(texto)
	if dados is Dictionary and int(dados.get("versao", 0)) == VERSAO:
		for k in dados:
			estado[k] = dados[k]
	print("Faroleiro: partida carregada na etapa ", estado["etapa"])


func _salvar() -> void:
	if jogador and is_instance_valid(jogador) and lugar and not _em_titulo:
		estado["x"] = jogador.position.x
		estado["lugar"] = lugar.id
	var texto := JSON.stringify(estado)
	if OS.has_feature("web"):
		var ls := JavaScriptBridge.get_interface("localStorage")
		if ls:
			ls.setItem(CHAVE_WEB, texto)
	var f := FileAccess.open(ARQUIVO, FileAccess.WRITE)
	if f:
		f.store_string(texto)
	_ultimo_salvo = _t


func _apagar_partida() -> void:
	if OS.has_feature("web"):
		var ls := JavaScriptBridge.get_interface("localStorage")
		if ls:
			ls.removeItem(CHAVE_WEB)
	if FileAccess.file_exists(ARQUIVO):
		DirAccess.remove_absolute(ARQUIVO)


func _flag(nome: String) -> bool:
	return bool(estado["flags"].get(nome, false))


func _marcar_flag(nome: String) -> void:
	estado["flags"][nome] = true


func _etapa(nova: String) -> void:
	estado["etapa"] = nova
	ui.objetivo(OBJETIVOS.get(nova, ""))
	_salvar()


# ---------------------------------------------------------------- pausa e navegador

func _ligar_navegador() -> void:
	if not OS.has_feature("web"):
		return
	_js_visivel = JavaScriptBridge.create_callback(_visibilidade)
	_js_sair = JavaScriptBridge.create_callback(func(_a: Array) -> void: _salvar())
	var doc := JavaScriptBridge.get_interface("document")
	doc.addEventListener("visibilitychange", _js_visivel)
	var janela := JavaScriptBridge.get_interface("window")
	janela.addEventListener("pagehide", _js_sair)


func _visibilidade(_args: Array) -> void:
	var doc := JavaScriptBridge.get_interface("document")
	if doc.hidden:
		_pausar()


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_WM_WINDOW_FOCUS_OUT:
		_pausar()
	elif what == NOTIFICATION_WM_CLOSE_REQUEST:
		_salvar()


func _pausar() -> void:
	if _pausado or _em_titulo:
		_salvar()
		return
	_pausado = true
	_salvar()
	get_tree().paused = true
	ui.mostrar_pausa(true)


func _continuar() -> void:
	_pausado = false
	get_tree().paused = false
	ui.mostrar_pausa(false)


func _recomecar() -> void:
	_apagar_partida()
	get_tree().paused = false
	var som := Som.ligado
	estado = _padrao()
	estado["som"] = som
	_salvar()
	get_tree().reload_current_scene()


# ---------------------------------------------------------------- lugares

func _montar_lugar(qual: String, x: float) -> void:
	if lugar:
		lugar.queue_free()
	for n in npcs.values():
		n.queue_free()
	npcs.clear()
	if jogador:
		jogador.queue_free()
	baus = null
	lugar = Lugar.new()
	lugar.tempestade = int(estado["tempestade"])
	lugar.montar(qual)
	mundo.add_child(lugar)
	match qual:
		"porto":
			_novo_npc("marta", float(lugar.pos_npc["marta"]), -1)
		"vila":
			_novo_npc("tome", float(lugar.pos_npc["tome"]), -1)
		"dentro":
			baus = Baus.new()
			lugar.add_child(baus)
			var certo := Historia.resposta(0)
			if estado["etapa"] in ["lente", "instalar", "escolha", "fim"]:
				baus.abertos[certo] = 1.0
				baus._cadeado[certo] = 1.0
				baus.tem_peca[certo] = false
	jogador = CENA_PERSONAGEM.instantiate()
	jogador.tipo = "faroleiro"
	jogador.position = Vector2(x, Lugar.CHAO)
	lugar.add_child(jogador)
	jogador.segurando_lente = estado["etapa"] in ["lente", "instalar"]
	if qual == "topo" and estado["etapa"] in ["escolha", "fim"]:
		lugar.lente_no_lugar = 1.0
		lugar.chama_topo = _forca_chama()
	camera.limit_left = 0
	camera.limit_right = int(lugar.largura)
	camera.limit_top = 0
	camera.limit_bottom = 780
	_cor_base = LUZ_DENTRO if qual == "dentro" else LUZ_FORA.lerp(LUZ_TEMPORAL, float(estado["tempestade"]) / 2.0)
	modulador.color = _cor_base
	clima.dentro = qual == "dentro"
	clima.tempestade = int(estado["tempestade"])
	marcadores.pontos = lugar.pontos
	marcadores.vistos = {}
	for p in lugar.pontos:
		if _flag("visto_" + str(p["id"])):
			marcadores.vistos[p["id"]] = true
	_aplicar_som()
	_foco = null
	_zoom_alvo = 1.0
	camera.zoom = Vector2.ONE
	camera.position = Vector2(clampf(x, 640, lugar.largura - 640), 360) if not lugar.camera_fixa else Vector2(lugar.largura * 0.5, 360)
	camera.reset_smoothing()


func _novo_npc(tipo: String, x: float, virado: int) -> Personagem:
	var p: Personagem = CENA_PERSONAGEM.instantiate()
	p.tipo = tipo
	p.position = Vector2(x, Lugar.CHAO)
	p.virado = virado
	lugar.add_child(p)
	npcs[tipo] = p
	return p


func _aplicar_som() -> void:
	var vol := lugar.ambiente.duplicate()
	var extra := float(estado["tempestade"]) * 3.0
	for k in ["chuva", "vento"]:
		if vol.has(k):
			vol[k] = float(vol[k]) + extra
	Som.ambiente(vol)


func _ir_para(qual: String, x: float) -> void:
	ocupado = true
	ui.bloquear(true)
	await ui.escurecer(1.0, 0.45)
	_montar_lugar(qual, x)
	estado["lugar"] = qual
	estado["x"] = x
	_salvar()
	await get_tree().process_frame
	await ui.escurecer(0.0, 0.5)
	await _ao_chegar(qual)
	ui.bloquear(false)
	ocupado = false


func _forca_chama() -> float:
	return 0.55 + 0.15 * float(estado["oleo"])


# ---------------------------------------------------------------- quadro a quadro

func _process(delta: float) -> void:
	_t += delta
	if lugar == null:
		return
	if jogador and lugar.id == "porto":
		jogador.piso = "madeira" if jogador.position.x < 1540.0 else "pedra"
	# câmera segue o jogador (ou o foco de uma conversa)
	var alvo := Vector2(jogador.position.x if jogador else 640.0, 360.0)
	if lugar.camera_fixa:
		alvo = Vector2(lugar.largura * 0.5, 360.0)
	if _foco != null:
		alvo = _foco
	camera.position = alvo
	camera.zoom = camera.zoom.lerp(Vector2(_zoom_alvo, _zoom_alvo), 1.0 - exp(-3.0 * delta))
	if _tremer > 0.0:
		_tremer = maxf(0.0, _tremer - delta)
		camera.offset = Vector2(randf_range(-1, 1), randf_range(-1, 1)) * 8.0 * _tremer
	else:
		camera.offset = Vector2.ZERO
	var tela := get_viewport().get_visible_rect().size
	var vista := tela / camera.zoom
	var centro := camera.get_screen_center_position()
	lugar.atualizar_camera(centro.x - vista.x * 0.5, vista)
	clima.tela = tela
	for p in lugar.pontos:
		if npcs.has(p["id"]):
			p["x"] = npcs[p["id"]].position.x
	var v := clima.vento
	if jogador:
		jogador.vento = v
	for n in npcs.values():
		n.vento = v
	if not ocupado and _t - _ultimo_salvo > 6.0:
		_salvar()


func _trovao() -> void:
	if lugar == null:
		return
	lugar.relampago(1.0)
	clima.clarao(1.0)
	var tw := create_tween()
	var claro := Color(0.92, 0.95, 1.0) if lugar.id != "dentro" else Color(0.62, 0.62, 0.72)
	tw.tween_property(modulador, "color", claro, 0.04)
	tw.tween_property(modulador, "color", _cor_base, 0.12)
	tw.tween_property(modulador, "color", claro, 0.05)
	tw.tween_property(modulador, "color", _cor_base, 0.45)
	var atraso := randf_range(0.3, 1.1)
	get_tree().create_timer(atraso).timeout.connect(func() -> void:
		Som.tocar("trovao", -3.0 if lugar.id != "dentro" else -9.0, randf_range(0.85, 1.1)))


# ---------------------------------------------------------------- toque no mundo

func _unhandled_input(e: InputEvent) -> void:
	if ocupado or _pausado or _em_titulo:
		return
	var toque := false
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		toque = true
	if not toque:
		return
	var p := get_global_mouse_position()
	var alvo := _ponto_em(p)
	if alvo.is_empty():
		var x := clampf(p.x, 50.0, lugar.largura - 50.0)
		marcadores.marcar_toque(Vector2(x, Lugar.CHAO + 4))
		jogador.andar_ate(x)
		return
	_ir_ao_ponto(alvo)


func _ponto_em(p: Vector2) -> Dictionary:
	var melhor: Dictionary = {}
	var menor := INF
	for pt in lugar.pontos:
		if pt.get("escondido", false):
			continue
		var x: float = pt["x"]
		var w: float = pt["w"]
		var topo: float = float(pt["topo"]) - 70.0
		if p.x >= x - w and p.x <= x + w and p.y >= topo and p.y <= Lugar.CHAO + 60.0:
			var d := absf(p.x - x)
			if d < menor:
				menor = d
				melhor = pt
	return melhor


func _ir_ao_ponto(pt: Dictionary) -> void:
	ocupado = true
	var destino: float = pt.get("alvo", pt["x"])
	if npcs.has(pt["id"]):
		var n: Personagem = npcs[pt["id"]]
		destino = n.position.x - DISTANCIA_CONVERSA if jogador.position.x < n.position.x else n.position.x + DISTANCIA_CONVERSA
	destino = clampf(destino, 40.0, lugar.largura - 40.0)
	marcadores.marcar_toque(Vector2(destino, Lugar.CHAO + 4))
	jogador.andar_ate(destino)
	if jogador.andando():
		await jogador.chegou
	if absf(jogador.position.x - destino) > 6.0:
		ocupado = false
		return
	jogador.olhar_para(float(pt["x"]))
	await _interagir(str(pt["id"]))
	_marcar_flag("visto_" + str(pt["id"]))
	marcadores.vistos[pt["id"]] = true
	if lugar and not ui._mesa.visible:
		ui.bloquear(false)
	_salvar()
	ocupado = false


# ---------------------------------------------------------------- conversas

func _focar(a: Node2D, b: Node2D) -> void:
	if lugar.camera_fixa:
		return
	var meio := (a.position.x + b.position.x) * 0.5
	_foco = Vector2(meio, 425.0)
	_zoom_alvo = ZOOM_CONVERSA


func _soltar_foco() -> void:
	_foco = null
	_zoom_alvo = 1.0


func _quem(nome: String) -> Personagem:
	if nome == "eu":
		return jogador
	return npcs.get(nome, null)


func _dialogo(linhas: Array) -> void:
	ui.bloquear(true)
	for item in linhas:
		if item is Dictionary:
			if item.has("escolha"):
				var opcoes: Array = item["escolha"]
				var textos: Array = []
				for o in opcoes:
					textos.append(o["t"])
				var i := await ui.escolher(textos)
				var o2: Dictionary = opcoes[i]
				estado["conf_marta"] = int(estado["conf_marta"]) + int(o2.get("marta", 0))
				estado["conf_tome"] = int(estado["conf_tome"]) + int(o2.get("tome", 0))
				_salvar()
				await _dialogo(o2.get("seguir", []))
			elif item.has("acao"):
				await _acao(str(item["acao"]))
			continue
		var nome: String = item[0]
		var texto: String = item[1]
		var gesto: String = item[2] if item.size() > 2 else ""
		var p := _quem(nome)
		var rotulo := ""
		var voz := ""
		if p:
			rotulo = p.nome_exibido()
			voz = p.voz()
			p.falando = true
			if gesto != "":
				p.gesto(gesto)
			if p != jogador:
				p.olhar_para(jogador.position.x)
				jogador.olhar_para(p.position.x)
		await ui.falar(rotulo, COR_NOME.get(nome, Color.WHITE), texto, voz)
		if p:
			p.falando = false
			if gesto != "":
				p.voltar_pose()
	ui.fechar_fala()


func _acao(nome: String) -> void:
	match nome:
		"chave":
			var t: Personagem = npcs.get("tome")
			if t:
				t.gesto("oferecer")
			Som.tocar("fechadura", -6.0, 1.3)
			_marcar_flag("tem_chave")
			ui.aviso("Você recebeu a chave do farol")
			await get_tree().create_timer(0.6).timeout


func _interagir(id: String) -> void:
	match id:
		"marta":
			await _falar_marta()
		"tome":
			await _falar_tome()
		"sino":
			Som.tocar("sino", -2.0)
			if not _flag("sino"):
				_marcar_flag("sino")
				var m: Personagem = npcs.get("marta")
				if m:
					m.olhar_para(jogador.position.x)
					m.gesto("surpresa", 1.2)
				await get_tree().create_timer(0.8).timeout
				await _dialogo([["marta", "Esse sino só tocava quando o farol falhava. Toca de novo e a ilha inteira acorda.", "cruzar"]])
		"placa_porto":
			Som.tocar("papel", -6.0)
			await _dialogo([["eu", "“Vela Alta.” E embaixo, riscado a carvão: “Até a luz voltar.”", ""]])
		"bote":
			await _dialogo([["eu", "Um bote virado, com o nome raspado. Ainda dá para ler um J e um A.", "pensar"]])
			var m2: Personagem = npcs.get("marta")
			if m2 and not _flag("bote_marta"):
				_marcar_flag("bote_marta")
				m2.olhar_para(jogador.position.x)
				await _dialogo([["marta", "Deixa esse bote quieto!", "apontar"]])
				m2.gesto("triste", 2.0)
				await _dialogo([["narra", "Marta grita lá do trapiche e depois volta para a rede, sem olhar mais.", ""]])
		"ir_vila":
			await _ir_para("vila", 130.0)
		"voltar_porto":
			await _ir_para("porto", 2150.0)
		"ir_farol":
			await _ir_para("farol", 110.0)
		"voltar_vila":
			await _ir_para("vila", 2360.0)
		"gato":
			Som.tocar("miau", -4.0, 1.0, 0.1)
			lugar.assustar_gato()
			if not _flag("gato"):
				_marcar_flag("gato")
				await get_tree().create_timer(0.5).timeout
				await _dialogo([["eu", "O gato da vila. Parece o único que não tem medo da chuva.", "rir"]])
		"mural":
			Som.tocar("papel", -6.0)
			await _dialogo([
				["eu", "Um aviso velho, quase apagado: “Farol fechado.”", "pensar"],
				["eu", "Embaixo, com outra letra: “Não foi culpa dela.”", ""],
			])
		"ancora":
			await _dialogo([["eu", "Uma âncora enferrujada. Gravado no ferro: “Para I., que nunca deixou um barco no escuro.”", "pensar"]])
		"porta":
			if _flag("tem_chave"):
				Som.tocar("porta", -2.0)
				await get_tree().create_timer(0.4).timeout
				await _ir_para("dentro", 300.0)
			else:
				Som.tocar("fechadura", -8.0, 0.8)
				await _dialogo([["eu", "Trancada. A chave está com o Tomé, na vila.", "triste"]])
		"placa":
			Som.tocar("papel", -6.0)
			await _dialogo([["narra", "A placa diz: “%s”" % Historia.ENIGMAS[0]["placa"], ""]])
			if estado["etapa"] == "baus":
				_mostrar_mesa()
		"escada":
			if estado["etapa"] in ["lente", "instalar"]:
				Som.tocar("passo_madeira", -6.0)
				await _ir_para("topo", 520.0)
			else:
				await _dialogo([["eu", "Primeiro a peça. Sem ela, subir não adianta.", "pensar"]])
				if estado["etapa"] == "baus":
					_mostrar_mesa()
		"lanterna":
			if estado["etapa"] == "instalar":
				await _instalar_lente()
			elif estado["etapa"] == "escolha":
				await _escolha_noite()


func _falar_marta() -> void:
	var m: Personagem = npcs["marta"]
	_focar(jogador, m)
	m.olhar_para(jogador.position.x)
	match str(estado["etapa"]):
		"marta":
			m.gesto("parado")
			await get_tree().create_timer(0.3).timeout
			await _dialogo(FALA_MARTA_1)
			_marcar_flag("falou_marta")
			_soltar_foco()
			_etapa("chave")
		"chave":
			await _dialogo([["marta", "A vila é por ali, depois das pedras. O Tomé fica na venda, debaixo do toldo.", "apontar"]])
		_:
			if int(estado["conf_marta"]) > 0:
				await _dialogo([["marta", "Já tem a chave? Então sobe. E não esquece do clarão.", "acenar"]])
			else:
				await _dialogo([["marta", "Ainda aqui? O farol não sobe sozinho.", "cruzar"]])
	_soltar_foco()
	m.voltar_pose()


func _falar_tome() -> void:
	var t: Personagem = npcs["tome"]
	_focar(jogador, t)
	match str(estado["etapa"]):
		"marta":
			await _dialogo([
				["tome", "Boa noite. O faroleiro novo, né?", "bengala"],
				["tome", "Passa primeiro no porto e fala com a Marta. Ela não perdoa quem chega e não dá boa noite.", "rir"],
			])
		"chave":
			await _dialogo(FALA_TOME_1)
			_soltar_foco()
			_etapa("subir")
		_:
			if int(estado["conf_tome"]) > 0:
				await _dialogo([["tome", "O caminho do farol é subindo, depois do poço. Vai com cuidado, que o vento lá em cima não perdoa.", "apontar"]])
			else:
				await _dialogo([["tome", "Já pegou a chave. Agora vai, antes que eu me arrependa.", "cruzar"]])
	_soltar_foco()


# ---------------------------------------------------------------- chegar a um lugar

func _ao_chegar(qual: String) -> void:
	match qual:
		"farol":
			if not _flag("viu_farol"):
				_marcar_flag("viu_farol")
				await _dialogo([["eu", "Daqui de cima dá para ver a ilha inteira. E nenhuma luz no mar.", "pensar"]])
		"dentro":
			if estado["etapa"] == "subir":
				_etapa("baus")
				await _dialogo([
					["eu", "Três baús: azul, vermelho e verde. E uma placa na parede.", "pensar"],
					["narra", "Só um baú guarda a peça. Leia a placa e as frases. Marque o que achar verdade ou mentira e escolha um baú.", ""],
				])
			if estado["etapa"] == "baus":
				_mostrar_mesa()
		"topo":
			if estado["etapa"] == "lente":
				_etapa("instalar")
				await _dialogo([["eu", "O vento quase me derruba. A lanterna está ali, esperando a lente.", "erguer"]])
			elif estado["etapa"] == "escolha":
				await _escolha_noite()


# ---------------------------------------------------------------- baús

func _mostrar_mesa() -> void:
	var tela_de := func(p: Vector2) -> Vector2:
		return get_viewport().get_canvas_transform() * p
	ui.mostrar_mesa(Historia.ENIGMAS[0], estado["marcas"], tela_de)
	marcadores.visivel = false


func _marcar(i: int) -> void:
	var m: Array = estado["marcas"]
	m[i] = (int(m[i]) + 1) % 3
	ui.definir_marcas(m)
	_salvar()


func _selecionar_bau(i: int) -> void:
	if baus == null or ocupado:
		return
	Som.tocar("toque", -4.0, 0.8)
	baus.selecionado = i
	ui.escolher_bau_visual(i)
	jogador.andar_ate(Baus.XS[i] - 120.0)


func _confirmar_bau(i: int) -> void:
	if baus == null or ocupado:
		return
	ocupado = true
	ui.esconder_mesa()
	ui.bloquear(true)
	jogador.andar_ate(Baus.XS[i] - 120.0)
	if jogador.andando():
		await jogador.chegou
	jogador.olhar_para(Baus.XS[i])
	jogador.gesto("oferecer")
	var certo := Historia.resposta(0)
	await baus.abrir(i, i == certo)
	jogador.voltar_pose()
	if i == certo:
		await _achou_peca()
	else:
		await _errou_bau(i, certo)
	ui.bloquear(false)
	ocupado = false
	marcadores.visivel = true


func _achou_peca() -> void:
	jogador.gesto("surpresa", 0.8)
	await get_tree().create_timer(0.6).timeout
	Som.tocar("vidro", -3.0)
	baus.guardar_peca()
	jogador.segurando_lente = true
	jogador.gesto("erguer", 1.8)
	ui.aviso("Você encontrou a lente")
	await _dialogo([
		["eu", "A lente! Pesada, e ainda inteira.", "erguer"],
		["narra", Historia.explicacao(0), ""],
	])
	_etapa("lente")


func _errou_bau(i: int, certo: int) -> void:
	estado["tempestade"] = mini(2, int(estado["tempestade"]) + 1)
	estado["oleo"] = maxi(1, int(estado["oleo"]) - 1)
	_marcar_flag("errou_noite1")
	clima.tempestade = int(estado["tempestade"])
	lugar.tempestade = int(estado["tempestade"])
	_aplicar_som()
	_trovao()
	_tremer = 0.6
	ui.oleo(int(estado["oleo"]), true)
	ui.mostrar_hud(true)
	ui.aviso("A tempestade piorou. A lanterna perdeu óleo.")
	_salvar()
	jogador.gesto("triste", 2.0)
	await _dialogo([["eu", "Vazio. Só poeira.", "triste"]])
	# Tomé entra, molhado, e comenta o erro
	var t := _novo_npc("tome", -40.0, 1)
	Som.tocar("porta", -6.0)
	t.andar_ate(jogador.position.x - DISTANCIA_CONVERSA - 20.0)
	await t.chegou
	jogador.olhar_para(t.position.x)
	await _dialogo([
		["tome", "Calma. Eu vim atrás de você. Sabia que ia precisar.", "bengala"],
		["tome", "Ela sempre dizia: quem tem pressa abre o baú errado.", "triste"],
		["eu", "Ela quem?", ""],
		["tome", "...Olha o fundo desse baú. Tem uma tábua solta.", "apontar"],
	])
	Som.tocar("papel", -3.0)
	baus.bilhete = 1.0
	baus.bilhete_x = Baus.XS[i]
	await _dialogo([
		["narra", "Debaixo da tábua, um bilhete e uma chave pequena: “Errar não apaga ninguém. A chave do certo está aqui. — I.”", ""],
		["tome", "Essa letra eu conheço.", "triste"],
	])
	baus.bilhete = 0.0
	jogador.andar_ate(Baus.XS[certo] - 120.0)
	if jogador.andando():
		await jogador.chegou
	jogador.olhar_para(Baus.XS[certo])
	await baus.abrir(certo, true, false)
	await _achou_peca()
	await _dialogo([["tome", "Sobe. Eu fico aqui embaixo. Não gosto de altura... nem de lembrança.", "bengala"]])


# ---------------------------------------------------------------- topo e escolha

func _instalar_lente() -> void:
	jogador.olhar_para(800.0)
	jogador.gesto("erguer")
	await get_tree().create_timer(0.5).timeout
	jogador.segurando_lente = false
	var tw := create_tween()
	tw.tween_property(lugar, "lente_no_lugar", 1.0, 0.8).set_trans(Tween.TRANS_SINE)
	Som.tocar("vidro", -2.0)
	await tw.finished
	Som.tocar("rangido", -6.0, 0.7)
	await get_tree().create_timer(0.6).timeout
	jogador.voltar_pose()
	var tw2 := create_tween()
	tw2.tween_property(lugar, "chama_topo", 0.3, 0.2)
	tw2.tween_property(lugar, "chama_topo", 0.05, 0.15)
	tw2.tween_property(lugar, "chama_topo", _forca_chama(), 0.9)
	Som.tocar("oleo", -6.0)
	await tw2.finished
	var falas: Array = [["eu", "Encaixou. E a chama pegou, mesmo fraca.", "pensar"]]
	if _flag("errou_noite1"):
		falas.append(["eu", "Pouco óleo. Vai ter que durar.", "triste"])
	await _dialogo(falas)
	_etapa("escolha")
	await _escolha_noite()


func _escolha_noite() -> void:
	ocupado = true
	ui.objetivo("")
	await _dialogo([
		["narra", "Marta pediu um clarão, para a ilha inteira ver. Tomé pediu escuro, só por esta noite.", ""],
	])
	var i := await ui.escolher(["Dar o clarão para a ilha ver", "Guardar o segredo esta noite"])
	if i == 0:
		estado["escolhas"]["noite1"] = "clarao"
		estado["conf_marta"] = int(estado["conf_marta"]) + 2
		estado["conf_tome"] = int(estado["conf_tome"]) - 1
		_salvar()
		await _cena_clarao()
	else:
		estado["escolhas"]["noite1"] = "segredo"
		estado["conf_tome"] = int(estado["conf_tome"]) + 2
		estado["conf_marta"] = int(estado["conf_marta"]) - 1
		_salvar()
		await _cena_segredo()
	estado["etapa"] = "fim"
	_salvar()
	await _fim_noite()


func _modo_cena() -> void:
	ui.mostrar_hud(false)
	marcadores.visivel = false


func _cena_clarao() -> void:
	_modo_cena()
	jogador.gesto("erguer")
	Som.tocar("luz", 0.0)
	_tremer = 0.4
	var tw := create_tween().set_parallel()
	tw.tween_property(lugar, "chama_topo", 1.3, 1.2)
	tw.tween_property(lugar, "farol_aceso", 1.0, 1.4)
	tw.tween_property(lugar, "luzes_vila", 1.0, 4.0).set_delay(1.5)
	tw.tween_property(modulador, "color", LUZ_FORA.lightened(0.15), 1.5)
	await get_tree().create_timer(5.0).timeout
	jogador.voltar_pose()
	# o porto vê a luz
	await ui.escurecer(1.0, 0.6)
	_montar_lugar("porto", 300.0)
	jogador.visible = false
	lugar.farol_aceso = 1.0
	var m: Personagem = npcs["marta"]
	m.virado = 1
	_foco = Vector2(m.position.x + 200.0, 380.0)
	_zoom_alvo = 1.05
	await ui.escurecer(0.0, 0.8)
	m.gesto("surpresa")
	Som.tocar("sino", -6.0)
	await get_tree().create_timer(1.2).timeout
	m.gesto("acenar")
	await _dialogo([
		["marta", "Olha lá! Olha a luz!", "acenar"],
		["marta", "Doze anos... Eu sabia. Eu sabia que alguém ia ter coragem.", "rir"],
	])
	# a vila também
	await ui.escurecer(1.0, 0.6)
	_montar_lugar("vila", 900.0)
	jogador.visible = false
	lugar.farol_aceso = 1.0
	var t: Personagem = npcs["tome"]
	_foco = Vector2(t.position.x, 380.0)
	_zoom_alvo = 1.08
	var tw2 := create_tween()
	tw2.tween_property(lugar, "luzes_vila", 1.0, 3.0).set_delay(0.8)
	await ui.escurecer(0.0, 0.8)
	t.virado = 1
	t.gesto("surpresa")
	await get_tree().create_timer(1.6).timeout
	await _dialogo([
		["tome", "...Doze anos. E acendem logo hoje.", "triste"],
		["narra", "Tomé entra na venda e fecha a porta devagar.", ""],
	])
	t.andar_ate(t.position.x - 80.0)
	await get_tree().create_timer(1.0).timeout


func _cena_segredo() -> void:
	_modo_cena()
	jogador.gesto("oferecer")
	Som.tocar("papel", -2.0, 0.6)
	var tw := create_tween()
	tw.tween_property(lugar, "coberta", 1.0, 1.0)
	await tw.finished
	jogador.voltar_pose()
	await _dialogo([["eu", "Só uma chama pequena, escondida. A ilha dorme no escuro mais uma noite.", "triste"]])
	await ui.escurecer(1.0, 0.6)
	_montar_lugar("vila", 900.0)
	jogador.visible = false
	var t: Personagem = npcs["tome"]
	_foco = Vector2(t.position.x + 40.0, 380.0)
	_zoom_alvo = 1.1
	await ui.escurecer(0.0, 0.8)
	t.virado = 1
	await get_tree().create_timer(0.8).timeout
	Som.tocar("fechadura", -10.0, 1.6)
	var tw2 := create_tween()
	tw2.tween_property(lugar, "janela_tome", 1.0, 1.5)
	await tw2.finished
	await _dialogo([
		["tome", "Obrigado. Ela também ia gostar.", "pensar"],
	])
	await ui.escurecer(1.0, 0.6)
	_montar_lugar("porto", 300.0)
	jogador.visible = false
	var m: Personagem = npcs["marta"]
	m.virado = 1
	_foco = Vector2(m.position.x + 160.0, 380.0)
	_zoom_alvo = 1.08
	await ui.escurecer(0.0, 0.8)
	m.gesto("cruzar")
	await _dialogo([
		["marta", "Nada. Igual a todas as noites.", "cruzar"],
		["marta", "Achei que esse era diferente.", "triste"],
	])


func _frase_confianca() -> String:
	var cm := int(estado["conf_marta"])
	var ct := int(estado["conf_tome"])
	var a := "Marta começou a confiar em você." if cm >= 2 else ("Marta ficou desconfiada." if cm <= 0 else "Marta ainda está de olho em você.")
	var b := "Tomé sente que pode contar com você." if ct >= 2 else ("Tomé ficou magoado." if ct <= 0 else "Tomé continua calado, mas atento.")
	return a + "\n" + b


func _fim_noite() -> void:
	ui.mostrar_hud(false)
	ui.fechar_fala()
	await _dialogo([])
	await ui.cartao("Fim da primeira noite", _frase_confianca() + "\n\nA segunda e a terceira noite, com os dois finais, chegam depois que esta primeira for aprovada.")
	await ui.escurecer(1.0, 0.8)
	_titulo()


# ---------------------------------------------------------------- título e começo

func _titulo() -> void:
	_em_titulo = true
	ocupado = true
	var etapa: String = estado["etapa"]
	var lugar_fundo := "porto"
	_montar_lugar(lugar_fundo, 900.0)
	jogador.visible = false
	marcadores.visivel = false
	_foco = Vector2(900.0, 360.0)
	var tw := create_tween().set_loops()
	tw.tween_property(self, "_foco", Vector2(1500.0, 360.0), 18.0).set_trans(Tween.TRANS_SINE)
	tw.tween_property(self, "_foco", Vector2(800.0, 360.0), 18.0).set_trans(Tween.TRANS_SINE)
	ui.mostrar_hud(false)
	Som.musica(-4.0)
	await ui.escurecer(0.0, 1.2)
	var tem_salvo := etapa != "intro"
	var rotulo := "Primeira noite concluída" if etapa == "fim" else "Primeira noite, em andamento"
	var r := await ui.titulo(tem_salvo, rotulo)
	tw.kill()
	marcadores.visivel = true
	_em_titulo = false
	if r == "novo":
		var som := Som.ligado
		estado = _padrao()
		estado["som"] = som
		_salvar()
		await _intro()
	elif etapa == "fim":
		await ui.escurecer(1.0, 0.5)
		await _fim_noite()
	else:
		await _retomar()


func _intro() -> void:
	marcadores.visivel = false
	await ui.escurecer(1.0, 0.6)
	Som.musica(-10.0)
	_montar_lugar("porto", -60.0)
	await ui.cartao("Vela Alta", "Uma ilha pequena, longe de tudo. O farol está apagado há doze anos.")
	await ui.cartao("", "Você é o novo faroleiro. Tem três noites para fazer a luz voltar.")
	await ui.escurecer(0.0, 0.1)
	await ui.cartao("Primeira noite", "")
	ui.bloquear(true)
	jogador.andar_ate(260.0)
	await jogador.chegou
	var m: Personagem = npcs["marta"]
	m.olhar_para(jogador.position.x)
	m.gesto("cruzar", 2.5)
	_etapa("marta")
	ui.oleo(int(estado["oleo"]))
	ui.mostrar_hud(true)
	ui.objetivo(OBJETIVOS["marta"])
	marcadores.visivel = true
	ui.aviso("Toque no chão para andar. Toque nas pessoas e nas coisas.")
	Som.musica(-16.0)
	ui.bloquear(false)
	ocupado = false


func _retomar() -> void:
	await ui.escurecer(1.0, 0.5)
	var qual: String = estado["lugar"]
	var etapa: String = estado["etapa"]
	if etapa in ["instalar", "escolha"]:
		qual = "topo"
	_montar_lugar(qual, float(estado["x"]))
	ui.oleo(int(estado["oleo"]))
	ui.mostrar_hud(true)
	ui.objetivo(OBJETIVOS.get(etapa, ""))
	Som.musica(-16.0)
	await ui.escurecer(0.0, 0.6)
	ocupado = true
	if qual == "dentro" and etapa == "baus":
		_mostrar_mesa()
	elif qual == "topo" and etapa == "escolha":
		await _escolha_noite()
		return
	ui.bloquear(false)
	ocupado = false
