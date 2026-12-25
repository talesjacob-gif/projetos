extends Node2D

const Cuidados := preload("res://cuidados.gd")
const LOGO := preload("res://estudio.png")
const MENTA := Color("3ee6a8")
const FUNDO := Color("06231c")
const OURO := Color("d9b36c")
const CORES := {"peixe":"ffb492","banho":"93dffc","dormir":"d0bcff","brincar":"ffd182"}
const PRINCIPAL := ["comer", "banho", "falar", "dormir", "brincar"]
const COMIDAS := ["voltar", "peixe", "limao"]
const LEGENDAS := {"comer":"Comer", "banho":"Banho", "falar":"Falar", "dormir":"Dormir",
	"brincar":"Brincar", "voltar":"Voltar", "peixe":"Peixe", "limao":"Limão"}
const DICAS := ["Toque na barriga dele", "Faça carinho na cabeça", "Experimente tocar nos pés",
	"Toque nas nadadeiras", "Deslize para o lado", "Fale com ele pelo microfone"]
const FALAS := {"permissao":"Permita o uso do microfone", "ouvindo":"Fale agora • toque para parar",
	"preparando":"Ele está pensando…", "imitando":"Agora é a vez dele!"}
const CENTRO := Vector2(375,400)
const DESLIZE := 138.0
const BICO := Vector2(375,299)
const TEMPO_DICA := 6.0
const SIMBOLOS := ["peixe","banho","falar","dormir","brincar","pedra","som",
	"mudo","toque","parar","voltar","limao"]
const Ator := preload("res://personagem.gd")
const Efeitos := preload("res://efeitos.gd")
const Sons := preload("res://sons.gd")
@onready var filhote: Ator = $Filhote
@onready var efeitos: Efeitos = $Efeitos
@onready var sons: Sons = $Sons

var cuidados := Cuidados.new()
var reacoes: Dictionary
var atual := ""
var proximo_presente := false
var dormindo := false
var voz: JavaScriptObject
var estado_voz := "livre"
var menu := PRINCIPAL
var tela: Vector2
var centro: Vector2
var botoes: Dictionary
var icones: Dictionary
var negrito := FontVariation.new()
var luz := GradientTexture2D.new()
var dedo := -1
var origem: Vector2
var botao := ""
var deslizou := false
var dica := 0
var mensagem := ""
var relogio := TEMPO_DICA
var eventos: Array = []

func _ready() -> void:
	process_priority = 1
	cuidados.carregar()
	sons.ligado = cuidados.som
	if not filhote.carregar("res://pinguim.json"):
		push_error("Pacote do personagem inválido")
		return
	preload("res://otimizar.gd").preparar(filhote)
	reacoes = JSON.parse_string(FileAccess.get_file_as_string("res://reacoes.json"))
	reacoes.carinho = filhote.dados.ciclos[1]
	if OS.has_feature("web"):
		JavaScriptBridge.eval(FileAccess.get_file_as_string("res://navegador.js"), true)
		voz = JavaScriptBridge.get_interface("vozPinguim")
	for nome: String in SIMBOLOS:
		icones[nome] = load("res://simbolos/%s.svg" % nome)
	negrito.base_font = ThemeDB.fallback_font
	negrito.variation_embolden = 0.7
	luz.gradient = Gradient.new()
	luz.gradient.offsets = PackedFloat32Array([0,0.48,1])
	luz.gradient.colors = PackedColorArray([Color("268b78"),Color("0e554a"),FUNDO])
	luz.fill = GradientTexture2D.FILL_RADIAL
	luz.fill_from = Vector2(0.5,0.5)
	luz.fill_to = Vector2(1,0.5)
	luz.width = 512
	luz.height = 512
	get_viewport().size_changed.connect(_ajustar)
	_ajustar()

func _ajustar() -> void:
	tela = get_viewport_rect().size
	centro = Vector2(tela.x/2, (tela.y-108)/2)
	var escala := minf(1.03, (tela.y-627)/800)
	filhote.scale = Vector2.ONE * escala
	filhote.position = centro - CENTRO*escala
	efeitos.transform = filhote.transform
	var x := centro.x
	botoes = {"pedra":Rect2(x+108,42,132,110), "som":Rect2(x+248,42,112,110)}
	for i in menu.size():
		var pos := x + (i - (menu.size()-1)/2.0) * (146 if menu == PRINCIPAL else 210)
		botoes[menu[i]] = Rect2(pos-71,tela.y-268,142,218)
	queue_redraw()

func _aviso(texto: String, segundos: float = 2.4) -> void:
	relogio = segundos
	mensagem = texto
	queue_redraw()

func _voz() -> void:
	if not voz:
		_aviso("Abra no navegador para falar")
		_reagir("ouvir")
		return
	if not sons.ligado:
		_aviso("Ligue o som para ouvir a resposta")
		return
	sons.stop()
	voz.tocar()

func _conferir_voz() -> void:
	if not voz or voz.estado == estado_voz:
		return
	estado_voz = voz.estado
	match estado_voz:
		"erro":
			voz.cancelar()
			_aviso("Confira o acesso ao microfone", 4)
		"ouvindo":
			_reagir("ouvir")
		"imitando":
			_reagir("falar")
			_cuidar("brincar")
	queue_redraw()

func _notification(what: int) -> void:
	if not is_node_ready():
		return
	if what in [NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_APPLICATION_PAUSED]:
		if voz:
			voz.cancelar()
		sons.stop()
		dedo = -1
		botao = ""
		get_tree().paused = true
	elif what in [NOTIFICATION_APPLICATION_FOCUS_IN, NOTIFICATION_APPLICATION_RESUMED]:
		get_tree().paused = false
		cuidados.atualizar()
		queue_redraw()

func _input(evento: InputEvent) -> void:
	if not is_node_ready() or get_tree().paused:
		return
	if evento is InputEventMouseMotion and dedo == -1:
		filhote.seguir(filhote.to_local(evento.position))
	elif evento is InputEventScreenDrag and evento.index == dedo:
		filhote.seguir(filhote.to_local(evento.position))
		if botao.is_empty() and not deslizou and not dormindo and absf(evento.position.x-origem.x) > DESLIZE:
			deslizou = true
			_acao("brincar")
	elif evento is InputEventScreenTouch:
		if evento.pressed and dedo == -1:
			dedo = evento.index
			origem = evento.position
			deslizou = false
			botao = ""
			for nome: String in botoes:
				if botoes[nome].has_point(origem):
					botao = nome
					break
			if botao.is_empty():
				var ponto := filhote.to_local(origem)
				filhote.seguir(ponto)
				efeitos.soltar("anel",ponto)
				if dormindo or menu == COMIDAS or Rect2(10,0,730,800).has_point(ponto):
					_tocar(ponto)
			queue_redraw()
		elif not evento.pressed and dedo == evento.index:
			if not evento.canceled and botoes.has(botao) and botoes[botao].has_point(evento.position):
				_acao(botao)
			dedo = -1
			botao = ""
			queue_redraw()

func _tocar(ponto: Vector2) -> void:
	if menu == COMIDAS:
		_acao("voltar")
	elif dormindo:
		_acao("acordar")
	elif ponto.y > 665 and absf(ponto.x-375) < 225:
		_acao("pulo")
	elif ponto.y > 360 and absf(ponto.x-375) > 155:
		_acao("esq" if ponto.x < 375 else "dir")
	elif ponto.y > 405:
		_acao("risada")
	else:
		_acao("carinho")

func _acao(nome: String) -> void:
	if nome == "som":
		sons.ligado = not sons.ligado
		cuidados.som = sons.ligado
		cuidados.salvar()
		sons.stop()
		if voz:
			voz.cancelar()
		sons.tocar("oi")
		queue_redraw()
		return
	if nome == "pedra":
		cuidados.atualizar()
		var faltam: int = Cuidados.META - cuidados.feitos.size()
		if faltam <= 0:
			_aviso("A próxima pedrinha vem amanhã")
		elif faltam == 1:
			_aviso("Falta um cuidado diferente hoje")
		else:
			_aviso("Faça %d cuidados diferentes hoje" % faltam)
		if estado_voz == "livre":
			sons.tocar("bolha")
		return
	if dormindo:
		nome = "acordar"
	if nome == "falar":
		_aviso("",TEMPO_DICA)
		_voz()
		return
	if voz and voz.estado != "livre":
		voz.cancelar()
	if nome in ["comer","voltar"]:
		menu = COMIDAS if nome == "comer" else PRINCIPAL
		_aviso("",TEMPO_DICA)
		sons.tocar("bolha")
		_ajustar()
		return
	if menu == COMIDAS:
		menu = PRINCIPAL
		_ajustar()
	dormindo = nome == "dormir"
	_reagir(nome)
	if nome not in ["acordar","limao"]:
		_cuidar(nome)
	dica = (dica+1)%DICAS.size()
	_aviso("",TEMPO_DICA)

func _cuidar(nome: String) -> void:
	if cuidados.cuidar(nome):
		proximo_presente = true
	cuidados.salvar()
	queue_redraw()

# O pacote v1 tem um único espaço para reação. Ao interromper, a primeira
# pose do próximo ciclo recebe as posições atuais, sem recarregar a malha.
func _reagir(nome: String) -> void:
	if atual == "presente" or nome == "acordar":
		efeitos.particulas.clear()
		efeitos.queue_redraw()
	var ciclo: Dictionary = reacoes[nome]
	if filhote.toque >= 0:
		var anterior: Dictionary = filhote.dados.ciclos[1]
		var t: float = filhote.toque / anterior.duracao
		ciclo = ciclo.duplicate(true)
		for parte: Dictionary in filhote.dados.partes:
			var atraso := minf(0.9, parte.atraso / (1000 * anterior.duracao))
			var fase := maxf(0, t - atraso * 4 * t * (1-t))
			ciclo.poses[0].ajustes[parte.id] = filhote._interpolar(anterior, parte.id, fase)
	filhote.dados.ciclos[1] = ciclo
	filhote.toque = -1
	filhote.reagir()
	atual = nome
	eventos.clear()
	match nome:
		"ouvir", "falar":
			return
		"carinho":
			efeitos.soltar("coracao",Vector2(530,165),4)
		"risada":
			efeitos.soltar("coracao",Vector2(375,550),3)
			eventos = [[0.56,"riso"]]
		"pulo", "acordar":
			efeitos.soltar("estrela",Vector2(375,730),5)
		"banho", "esq", "dir":
			eventos = [[0.32,"neve"],[0.71,"neve"]]
			_neve()
		"peixe":
			efeitos.lancar(nome,BICO-Vector2(0,83),0.59)
			eventos = [[1.44,"bolha"]]
		"limao":
			efeitos.lancar(nome,BICO,0.31)
			eventos = [[0.94,"limao"]]
		"brincar":
			eventos = [[0.6,"neve"],[1.45,"tonto"]]
		"presente":
			efeitos.soltar("pedra",Vector2(375,555))
			efeitos.soltar("coracao",Vector2(535,215),5)
			_aviso("Uma pedrinha para você!",3)
		"sono":
			efeitos.soltar("z", Vector2(522,251))
			efeitos.soltar("bolha",BICO+Vector2(33,109))
	sons.tocar({"acordar":"pulo","banho":"neve","esq":"neve","dir":"neve","peixe":"bolha"}.get(nome,nome))

func _neve() -> void:
	var x := 375 if atual in ["banho","brincar"] else (140 if atual == "esq" else 610)
	efeitos.soltar("neve",Vector2(x,566),22)

# O reprodutor encerra uma reação no próprio quadro de desenho. Encadear
# aqui evita mostrar o repouso acordado entre o bocejo e cada ronco.
func _process(_delta: float) -> void:
	if dormindo and filhote.toque < 0:
		_reagir("sono")
		filhote._atualizar()

func _physics_process(delta: float) -> void:
	_conferir_voz()
	relogio -= delta
	if relogio <= 0:
		if mensagem == "":
			dica = (dica+1)%DICAS.size()
		_aviso("", TEMPO_DICA)
	if filhote.toque < 0:
		if dormindo:
			return
		if estado_voz == "imitando":
			_reagir("falar")
		elif estado_voz == "ouvindo":
			_reagir("ouvir")
		elif proximo_presente and estado_voz == "livre":
			proximo_presente = false
			_reagir("presente")
		return
	while not eventos.is_empty() and filhote.toque >= eventos[0][0]:
		match eventos.pop_front()[1]:
			"riso":
				sons.tocar("risada")
			"bolha":
				sons.tocar("bolha")
				efeitos.soltar("bolha",BICO)
			"limao":
				efeitos.soltar("limao",BICO)
				sons.tocar("limao")
			"neve":
				_neve()
			"tonto":
				efeitos.soltar("estrela",Vector2(375,193),7)
				sons.tocar("pulo")

func _texto(texto: String, p: Vector2, tamanho: int, cor: Color, forte := false) -> void:
	var fonte: Font = negrito if forte else ThemeDB.fallback_font
	var largura := fonte.get_string_size(texto,HORIZONTAL_ALIGNMENT_LEFT,-1,tamanho).x
	draw_string(fonte, (p+Vector2(-largura/2,tamanho*0.34)).round(),texto,HORIZONTAL_ALIGNMENT_LEFT,-1,tamanho,cor)

func _icone(nome: String, p: Vector2, tam: float) -> void:
	draw_texture_rect(icones[nome],Rect2(p-Vector2.ONE*tam/2,Vector2.ONE*tam),false)

func _capsula(p: Vector2, largura: float, altura: float, cor: Color) -> void:
	var d := Vector2((largura-altura)/2,0)
	draw_line(p-d,p+d,cor,altura,true)
	draw_circle(p-d,altura/2,cor,true,-1,true)
	draw_circle(p+d,altura/2,cor,true,-1,true)

func _draw() -> void:
	if not is_node_ready():
		return
	var x := centro.x
	var tamanho := minf(1410,tela.y-240)
	draw_texture_rect(luz,Rect2(centro-Vector2.ONE*tamanho/2,Vector2.ONE*tamanho),false)
	for pos: Vector2 in [Vector2(-283,-227),Vector2(300,-145),Vector2(192,-362),Vector2(-232,260)]:
		var ponto := centro + pos*filhote.scale
		var raio := 17 if pos.y < -200 else 11
		var pontos := PackedVector2Array()
		for i in 8:
			pontos.append(ponto + Vector2.UP.rotated(i*PI/4) * raio * (0.24 if i%2 else 1.0))
		draw_colored_polygon(pontos, OURO if pos.x < 0 else Color("88edd8"))
	var rng := RandomNumberGenerator.new()
	rng.seed = 112
	for i in 42:
		var p := Vector2(rng.randf_range(-370,370),rng.randf_range(-431,356))
		draw_circle(centro + p*filhote.scale,rng.randf_range(1.2,4.5),Color(0.8,1,1,0.4),true,-1,true)
	var base := centro + Vector2(0,350) * filhote.scale
	draw_set_transform(base,0,filhote.scale * Vector2(1,0.15))
	draw_circle(Vector2.ZERO,273,Color("0a4039"))
	draw_circle(Vector2.ZERO,222,Color("062e2b"))
	draw_set_transform(Vector2.ZERO)
	if dormindo:
		draw_rect(Rect2(Vector2.ZERO,tela),Color(0.01,0.035,0.08,0.55))
	var contorno := PackedVector2Array()
	var uv := PackedVector2Array()
	for i in 64:
		var pos := Vector2.RIGHT.rotated(TAU*i/64)
		contorno.append(Vector2(x-312,97)+pos*50)
		uv.append((Vector2.ONE+pos)*0.5)
	draw_colored_polygon(contorno, Color.WHITE, uv, LOGO)
	_texto("Pinguim",Vector2(x-155,96),50,Color.WHITE,true)
	for nome: String in ["pedra","som"]:
		var p: Vector2 = botoes[nome].get_center()
		_capsula(p,122 if nome == "pedra" else 84,82,Color("175344" if botao == nome else "11392f"))
		if nome == "pedra":
			_icone(nome,p-Vector2(23,0),52)
			_texto(str(cuidados.pedras),p+Vector2(28,0),32,Color.WHITE,true)
		else:
			_icone("som" if sons.ligado else "mudo",p,46)
	var inicio := x-329
	for nome: String in CORES:
		var p := Vector2(inicio,209)
		_icone(nome,p,45)
		_capsula(p+Vector2(80,0),94,13,Color("245346"))
		var preenchido: float = 94 * cuidados.niveis[nome]
		_capsula(p+Vector2(33+preenchido/2,0),preenchido,13,Color(CORES[nome]))
		inicio += 184
	_rodape()

func _rodape() -> void:
	var instrucao := mensagem
	if dormindo and instrucao == "":
		instrucao = "Toque para acordar"
	elif menu == COMIDAS and instrucao == "":
		instrucao = "O que ele vai comer?"
	elif estado_voz in FALAS:
		instrucao = FALAS[estado_voz]
	var p := Vector2(centro.x,tela.y-330)
	if instrucao == "":
		instrucao = DICAS[dica]
		var largura := ThemeDB.fallback_font.get_string_size(instrucao,HORIZONTAL_ALIGNMENT_LEFT,-1,32).x
		_icone("toque", p-Vector2(largura/2+15,0),44)
		p.x += 28
	_texto(instrucao,p,32,Color("c4eee0"))
	for nome: String in menu:
		var aceso := nome == "falar"
		var ponto: Vector2 = botoes[nome].get_center() - Vector2(0,38)
		var raio := 68 if aceso else 57
		var icone := "peixe" if nome == "comer" else nome
		var legenda: String = LEGENDAS[nome]
		if aceso:
			ponto.y -= 10
			if estado_voz != "livre":
				icone = "parar"
				legenda = "Parar"
			draw_circle(ponto,raio+9,Color("105241"),true,-1,true)
		if nome == botao:
			raio -= 6
		draw_circle(ponto+Vector2(0,6),raio,Color("0a7a55" if aceso else "041f19"),true,-1,true)
		draw_circle(ponto,raio,MENTA if aceso else Color("123e34"),true,-1,true)
		draw_arc(ponto,raio,0,TAU,64,Color(1,1,1,0.10),2,true)
		_icone(icone,ponto,78 if aceso else 64)
		_texto(legenda,Vector2(ponto.x,tela.y-104),26,MENTA if aceso else Color("eafff9"),true)
