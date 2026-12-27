extends Node2D

const Cuidados := preload("res://cuidados.gd")
const CASA := preload("res://casa.jpg")
const LOGO := preload("res://estudio.png")
const MENTA := Color("3ee6a8")
const FUNDO := Color("06231c")
const PEDRAS := ["d9b36c","38b8d4","66dcaf","c1a3ff","ff9388","e5edfa","ff9f55","6f98fc","8cdcec"]
const CORES := {"peixe":"ffb492","banho":"93dffc","dormir":"d0bcff","brincar":"ffd182"}
const PRINCIPAL := ["comer", "banho", "falar", "dormir", "brincar"]
const COMIDAS := ["voltar", "peixe", "limao"]
const LEGENDAS := {"comer":"Comer", "banho":"Banho", "falar":"Falar", "dormir":"Dormir",
	"brincar":"Brincar", "voltar":"Voltar", "peixe":"Peixe", "limao":"Limão"}
const DICAS := ["Toque na barriga dele", "Faça carinho na cabeça", "Experimente tocar nos pés",
	"Toque nas nadadeiras", "Deslize para o lado", "Fale com ele pelo microfone", "Toque na bochecha dele",
	"Toque no bico", "Toque na neve para ele andar", "Veja as pedrinhas lá em cima"]
const FALAS := {"permissao":"Permita o uso do microfone", "ouvindo":"Fale agora • toque para parar",
	"preparando":"Ele está pensando…", "imitando":"Agora é a vez dele!"}
const CENTRO := Vector2(375,400)
const DESLIZE := 138.0
const BICO := Vector2(397,222)
const TEMPO_DICA := 6.0
const SIMBOLOS := ["peixe","banho","falar","dormir","brincar","pedra","som",
	"ajustes","mudo","toque","parar","voltar","limao"]
const Ator := preload("res://personagem.gd")
const Efeitos := preload("res://efeitos.gd")
const Sons := preload("res://sons.gd")
@onready var filhote: Ator = $Filhote
@onready var efeitos: Efeitos = $Efeitos
@onready var sons: Sons = $Sons

var cuidados := Cuidados.new()
var plumagem := preload("res://plumagem.gd").new()
var aberto := false
var iniciou := false
var ocioso := 0.0
var intervalo := 0.0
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
var sombra := GradientTexture2D.new()
var faixa := GradientTexture2D.new()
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
	if OS.has_feature("web"):
		JavaScriptBridge.eval(FileAccess.get_file_as_string("res://navegador.js"), true)
		voz = JavaScriptBridge.get_interface("vozPinguim")
	cuidados.carregar(voz)
	sons.ligado = cuidados.som
	if not filhote.carregar("res://pinguim.json"):
		push_error("Pacote do personagem inválido")
		return
	preload("res://otimizar.gd").preparar(filhote)
	plumagem.vestir(filhote,cuidados.fase)
	if voz:
		voz.iniciar(cuidados.musica,cuidados.crescer,cuidados.som,JSON.stringify(PEDRAS))
	for nome: String in SIMBOLOS:
		icones[nome] = load("res://simbolos/%s.svg" % nome)
	negrito.base_font = ThemeDB.fallback_font
	negrito.variation_embolden = 0.7
	sombra.gradient = Gradient.new()
	sombra.gradient.offsets = PackedFloat32Array([0,0.58,1])
	sombra.gradient.colors = PackedColorArray([Color("13284cc7"),Color("1f305574"),Color("20365d00")])
	sombra.fill = GradientTexture2D.FILL_RADIAL
	sombra.fill_from = Vector2(0.5,0.5)
	sombra.fill_to = Vector2(1,0.5)
	sombra.width = 512
	sombra.height = 128
	faixa.gradient = Gradient.new()
	faixa.gradient.offsets = PackedFloat32Array([0,0.57,0.8,1])
	faixa.gradient.colors = PackedColorArray([FUNDO,Color("06231cf7"),Color("06231cb0"),Color("06231c00")])
	faixa.fill_to = Vector2(0,1)
	faixa.height = 512
	get_viewport().size_changed.connect(_ajustar)
	_ajustar()

func _ajustar() -> void:
	tela = get_viewport_rect().size
	var escala := minf(1.18+cuidados.fase*0.023, (tela.y-586)/777)
	centro = Vector2(tela.x/2, minf(tela.y-406-354*escala,tela.y*0.503))
	filhote.scale = Vector2.ONE * escala
	filhote.position = centro - CENTRO*escala
	efeitos.transform = filhote.transform
	var x := centro.x
	botoes = {"pedra":Rect2(x-22,32,156,112), "som":Rect2(x+136,32,114,112),
		"ajustes":Rect2(x+252,32,114,112)}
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
	if not voz or voz.aberto or voz.estado == estado_voz:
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
			if not voz.saudacao:
				_cuidar("brincar")
	queue_redraw()

func _notification(what: int) -> void:
	if not is_node_ready():
		return
	if what in [NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_APPLICATION_PAUSED]:
		if voz:
			voz.cancelar()
		sons.ambiente(false,true)
		sons.stop()
		dedo = -1
		botao = ""
		get_tree().paused = true
	elif what in [NOTIFICATION_APPLICATION_FOCUS_IN, NOTIFICATION_APPLICATION_RESUMED]:
		get_tree().paused = false
		cuidados.atualizar()
		queue_redraw()

func _input(evento: InputEvent) -> void:
	if not is_node_ready() or get_tree().paused or (voz and voz.aberto):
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
			iniciou = true
			ocioso = 0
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
				if dormindo or menu == COMIDAS or Rect2(120,32,510,750).has_point(ponto):
					_tocar(ponto)
				elif origem.y > 250 and origem.y < tela.y-275:
					_acao("andar")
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
	elif ponto.distance_to(BICO) < 39:
		_acao("bravo")
	elif ponto.y > 202 and ponto.y < 277 and absf(ponto.x-397) > 54:
		_acao("vergonha")
	elif ponto.y > 665 and absf(ponto.x-375) < 225:
		_acao("pulo")
	elif ponto.y > 330 and ponto.y < 623 and absf(ponto.x-375) > 135:
		_acao("esq" if ponto.x < 375 else "dir")
	elif ponto.y > 316:
		_acao("risada")
	else:
		_acao("carinho")

func _acao(nome: String) -> void:
	ocioso = 0
	if nome == "som":
		sons.ligado = not sons.ligado
		cuidados.som = sons.ligado
		cuidados.salvar()
		sons.stop()
		if voz:
			voz.cancelar()
			voz.som = sons.ligado
		sons.tocar("oi")
		queue_redraw()
		return
	if nome in ["pedra","ajustes"]:
		cuidados.atualizar()
		if voz:
			voz.cancelar()
			voz.abrir(nome,JSON.stringify(cuidados.datas),JSON.stringify(cuidados.feitos))
			aberto = true
		else:
			_aviso("%d de 3 cuidados • %d pedrinhas" % [mini(3,cuidados.feitos.size()),cuidados.pedras])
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
	if voz:
		voz.dormindo = dormindo
	if nome not in ["acordar","limao"]:
		_cuidar(nome)
	dica = (dica+1)%DICAS.size()
	_aviso("",TEMPO_DICA)

func _cuidar(nome: String) -> void:
	if cuidados.cuidar(nome):
		proximo_presente = true
	cuidados.salvar()
	queue_redraw()

func _reagir(nome: String) -> void:
	if atual == "presente" or nome == "acordar" or atual in ["peixe","limao"]:
		efeitos.particulas.clear()
		efeitos.queue_redraw()
	# Dois eventos na mesma atualização ainda compartilham a última pose desenhada.
	if filhote.toque == 0 and filhote.poses.is_empty():
		filhote.toque = -1
	filhote.reagir(nome)
	atual = nome
	eventos.clear()
	match nome:
		"ouvir", "falar":
			return
		"carinho":
			efeitos.soltar("coracao",Vector2(530,165),4)
		"risada":
			efeitos.soltar("coracao",Vector2(375,550),3)
			eventos = [[0.48,"riso"],[0.94,"riso"],[1.36,"riso"]]
		"pulo", "acordar":
			efeitos.soltar("estrela",Vector2(375,730),5)
		"banho", "esq", "dir":
			eventos = [[0.32,"neve"],[0.71,"neve"]]
			_neve()
		"peixe":
			efeitos.lancar(nome,BICO-Vector2(0,83),0.59)
			eventos = [[1.39,"soluco"],[1.54,"bolha"]]
		"limao":
			efeitos.lancar(nome,BICO,0.31)
			eventos = [[1.04,"limao"]]
		"brincar":
			eventos = [[0.6,"neve"],[1.04,"neve"],[1.81,"tonto"]]
		"vergonha":
			eventos = [[0.92,"amor"]]
		"presente":
			eventos = [[0.76,"pedra"]]
			efeitos.soltar("coracao",Vector2(535,215),5)
			_aviso("Uma pedrinha para você!",3)
		"sono":
			efeitos.soltar("z", Vector2(522,251))
			efeitos.soltar("bolha",BICO+Vector2(40,85))
	sons.tocar({"andar":"neve","presente":"oi","acordar":"pulo","banho":"neve","esq":"neve","dir":"neve","peixe":"bolha"}.get(nome,nome))

func _neve() -> void:
	var x := 375 if atual in ["banho","brincar"] else (140 if atual == "esq" else 610)
	efeitos.soltar("neve",Vector2(x,519),22)
	if atual == "banho":
		efeitos.soltar("floco", Vector2(375,26),21)

# O reprodutor encerra uma reação no próprio quadro de desenho. Encadear
# aqui evita mostrar o repouso acordado entre o bocejo e cada ronco.
func _process(_delta: float) -> void:
	if dormindo and filhote.toque < 0:
		_reagir("sono")
		filhote._atualizar()

func _navegador() -> void:
	_conferir_voz()
	if not voz:
		return
	if aberto and not voz.aberto:
		aberto = false
		cuidados.musica = voz.musica
		cuidados.crescer = voz.crescer
		cuidados.salvar()
		plumagem.vestir(filhote,cuidados.fase)
		_ajustar()
	if voz.inclinou:
		voz.inclinou = false
		if not aberto and not dormindo and estado_voz == "livre" and menu == PRINCIPAL:
			_acao("brincar")

func _physics_process(delta: float) -> void:
	_navegador()
	sons.ambiente(iniciou and cuidados.musica, estado_voz != "livre" or aberto or dormindo)
	if aberto:
		return
	intervalo += delta
	if intervalo >= 60:
		intervalo = 0
		cuidados.atualizar()
		queue_redraw()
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
			plumagem.vestir(filhote,cuidados.fase)
			_ajustar()
			_reagir("presente")
		elif iniciou and menu == PRINCIPAL and dedo == -1 and estado_voz == "livre":
			ocioso += delta
			if ocioso > 21:
				ocioso = 0
				_reagir("chamar" if randf() < 0.48 else "andar")
		return
	while not eventos.is_empty() and filhote.toque >= eventos[0][0]:
		match eventos.pop_front()[1]:
			"soluco":
				sons.tocar("soluco")
			"amor":
				efeitos.soltar("coracao",Vector2(507,207),3)
			"pedra":
				efeitos.cor_pedra = Color(PEDRAS[(cuidados.pedras-1)%PEDRAS.size()])
				efeitos.soltar("pedra",Vector2(375,542))
			"riso":
				sons.tocar("risada")
			"bolha":
				efeitos.soltar("bolha",BICO)
			"limao":
				efeitos.soltar("limao",BICO+Vector2(38,6))
				sons.tocar("limao")
			"neve":
				_neve()
			"tonto":
				efeitos.soltar("estrela",Vector2(375,113),6)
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
	var largura := minf(tela.x,maxf(780,tela.y*0.55))
	var inicio_casa := x-largura/2
	var altura := tela.y-296
	var area := Rect2(inicio_casa,145,largura,altura)
	var origem := CASA.get_size()
	# Em telas curtas, corte só parte do chão. Preserve o formato da janela.
	var recorte := minf(origem.y,origem.x*altura/largura)
	draw_texture_rect_region(CASA,area,Rect2(0,0,origem.x,recorte))
	var base := centro + Vector2(0,348) * filhote.scale
	var tamanho := Vector2(621,104)*filhote.scale
	draw_texture_rect(sombra,Rect2(base-tamanho/2,tamanho),false)
	if dormindo:
		draw_rect(area,Color(0.01,0.035,0.16,0.52))
	draw_texture_rect(faixa,Rect2(inicio_casa,0,largura,353),false)
	draw_texture_rect(faixa,Rect2(inicio_casa,tela.y-386,largura,-386),false)
	var contorno := PackedVector2Array()
	var uv := PackedVector2Array()
	for i in 64:
		var pos := Vector2.RIGHT.rotated(TAU*i/64)
		contorno.append(Vector2(x-312,88)+pos*52)
		uv.append((Vector2.ONE+pos)*0.5)
	draw_colored_polygon(contorno, Color.WHITE, uv, LOGO)
	_texto("Pinguim",Vector2(x-155,87),48,Color.WHITE,true)
	for nome: String in ["pedra","som","ajustes"]:
		var p: Vector2 = botoes[nome].get_center()
		_capsula(p,142 if nome == "pedra" else 91,88,Color("175344" if botao == nome else "11392f"))
		if nome == "pedra":
			_icone(nome,p-Vector2(23,0),52)
			_texto(str(cuidados.pedras),p+Vector2(28,0),32,Color.WHITE,true)
		elif nome == "ajustes":
			_icone(nome,p,48)
		else:
			_icone("som" if sons.ligado else "mudo",p,46)
	var inicio := x-329
	for nome: String in CORES:
		var p := Vector2(inicio,195)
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
	var p := Vector2(centro.x,tela.y-331)
	var ajuda := instrucao == ""
	if ajuda:
		instrucao = DICAS[dica]
	var largura := ThemeDB.fallback_font.get_string_size(instrucao,HORIZONTAL_ALIGNMENT_LEFT,-1,32).x
	_capsula(p,largura+(103 if ajuda else 64),74,Color("11392f"))
	if ajuda:
		_icone("toque", p-Vector2(largura/2+15,0),44)
		p.x += 28
	_texto(instrucao,p,32,Color("e2fff5"))
	for nome: String in menu:
		var aceso := nome == "falar"
		var ponto: Vector2 = botoes[nome].get_center() - Vector2(0,38)
		var raio := 68 if aceso else 57
		var icone := "peixe" if nome == "comer" else nome
		var legenda: String = LEGENDAS[nome]
		if dormindo and nome == "dormir":
			legenda = "Acordar"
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
