extends "res://desenho.gd"

const Circuito := preload("res://circuito.gd")
const ARQUIVO := "user://Metalepsis A.save"
const PASSO := 62
const PRIMEIRO := Vector2(87,347)
const FONTE := Vector2(87,533)
const TOCAR_FITA := Vector2(273,533)
const DIRECOES := {1:Vector2.UP, 2:Vector2.RIGHT, 4:Vector2.DOWN, 8:Vector2.LEFT}
const MIN_ARRASTE := 13.0
const ALCANCE := 31.0
const TEMPO_PULSO := 0.54
const BATIDA := 0.52
const ZOOM := 5.0
const FIM := 10.4
const PISTAS := [
	["O fio brilha até ali.", "Uma parte parece girar.", "De onde vem o pulso?"],
	["A marca da esquerda primeiro…", "Esses cantos são soltos.", "Posso trocar peças de lugar."],
	["Cada som deixa uma marca.", "A ordem parece importar.", "Um caminho de cada vez…"],
	["Uma marca apaga a outra.", "Duas marcas no mesmo instante?", "A fita ainda guarda os sons…"]
]
const LEMBRETES := ["Onde estou?", "O que estou fazendo aqui?", "Quem me pediu isso?", "Só eu escuto isso?"]
const PESSOA := [
	"     aa a     ",
	"   aahhhaa    ",
	"  ahbbbbhba   ",
	" aabbbbhbbaa  ",
	"  abbbbbbbaa  ",
	"  aabbbbbba   ",
	"  accabbaca   ",
	"  adcccccda   ",
	"   aadddaa    ",
	"  ahhfffhha   ",
	" afeeffeeefa  ",
	"aheeeeeeeega  ",
	"afegeeeegega  ",
	"agegeeeegega  ",
	"agegggeggega  ",
	"agegeeeegega  ",
	"acggeeeegcca  ",
	" aaeggggeaa   ",
	"  agggggga    ",
	"  aaaaaaaa    ",
	"   aggaga     ",
	"   aggaga     ",
	"   agaaga     ",
	"  aaa aaaa    "
]
const TECIDO := {"a":"100f14","b":"30262a","c":"d99867","d":"985737","e":"54443c",
	"f":"946c4b","g":"312b2b","h":"bf8759"}

var jogo := Circuito.new()
var rota := jogo.caminho()
var tempo := 0.0
var inicio := 0.0
var ocioso := 0.0
var pausado := false
var dedo := -1
var origem := Vector2.ZERO
var cursor := Vector2.ZERO
var peca := -1
var arrasta := false
var giros := 0
var foco := -1
var foco_t := 0.0
var toque := Vector2.ZERO
var toque_t := 0.0
var fala := ""
var fala_t := 0.0
var pulso := -1.0
var impacto := 0.0
var chegou := -1
var sucesso := 0.0
var rebobina := -1.0
var indice_som := -1
var exibido := -1
var eco := -1.0
var distancia := 1.0
var olhando := 0.0
var observada := -1
var observar_t := 0.0
var alvo_visual := -1
@onready var som := $Som

func _ready() -> void:
	preparar()
	_enquadrar()
	get_viewport().size_changed.connect(_enquadrar)
	if FileAccess.file_exists(ARQUIVO):
		var f := FileAccess.open(ARQUIVO, FileAccess.READ)
		if f != null:
			var d: Variant = f.get_var()
			if d is Dictionary and jogo.restaurar(d):
				inicio = 10
				rota = jogo.caminho()
				if jogo.nivel > 0:
					_pensar(PISTAS[jogo.luzes][jogo.nivel-1])

func _salvar() -> void:
	var f := FileAccess.open(ARQUIVO, FileAccess.WRITE)
	if f != null:
		f.store_var(jogo.dados())
		f.close()

func _enquadrar() -> void:
	var tela := get_viewport_rect().size
	# Preserva alvos de 44 pt inclusive com as barras do Safari abertas.
	var k := minf(tela.x/360.0, maxf(0.8, tela.y/600.0))
	scale = Vector2.ONE * k * distancia
	position = tela/2 - CENTRO*scale

func _notification(what: int) -> void:
	if not is_node_ready():
		return
	if what in [NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_APPLICATION_PAUSED]:
		pausado = true
		_cancelar()
		som.pausar(true)
	elif what in [NOTIFICATION_APPLICATION_FOCUS_IN, NOTIFICATION_APPLICATION_RESUMED]:
		pausado = false
		som.pausar(false)

func _pensar(msg: String, duracao := 4.6) -> void:
	fala = msg
	fala_t = duracao

func _process(delta: float) -> void:
	if pausado:
		return
	var dt := minf(delta,0.09)
	tempo += dt
	ocioso += dt
	inicio += dt
	foco_t = maxf(0, foco_t-dt)
	toque_t = maxf(0, toque_t-dt)
	fala_t = maxf(0, fala_t-dt)
	impacto = maxf(0, impacto-dt)
	sucesso = maxf(0, sucesso-dt)
	observar_t = maxf(0, observar_t-dt)
	if pulso >= 0:
		pulso += dt
		if pulso >= TEMPO_PULSO:
			pulso = -1
			_confirmar(false)
	if rebobina >= 0:
		_reproduzir(dt)
	if eco >= 0:
		_responder(dt)
	if inicio > 9 and ocioso > 38.0 and jogo.luzes < 3 and not jogo.contato:
		ocioso = 0
		_pensar(PISTAS[jogo.luzes][mini(2, jogo.nivel)])
	queue_redraw()

func _centro(i: int) -> Vector2:
	return PRIMEIRO + PASSO * Vector2(i%4, floori(i/4.0))

func _no_bloco(p: Vector2, centro: Vector2, r := ALCANCE) -> bool:
	return absf(p.x-centro.x) <= r and absf(p.y-centro.y) <= r

func _bloco(p: Vector2) -> int:
	for i in 12:
		if _no_bloco(p,_centro(i)):
			return i
	return -1

func _cancelar() -> void:
	dedo = -1
	peca = -1
	arrasta = false

func _input(event: InputEvent) -> void:
	if pausado:
		return
	if event is InputEventScreenTouch:
		var p := to_local(event.position)
		if event.pressed:
			if dedo >= 0:
				return
			som.iniciar()
			if eco > FIM+1.5 and _no_bloco((p-CENTRO)*distancia,Vector2(0,126),32):
				get_tree().reload_current_scene()
				return
			if jogo.contato:
				return
			# Mostra o toque mesmo se ocorrer durante uma batida. Um novo
			# envio confirma o anterior antes de iniciar o próprio pulso.
			if pulso >= 0:
				pulso = -1
				_confirmar(false)
			if rebobina >= 0:
				toque = p
				toque_t = 0.35
				return
			dedo = event.index
			cursor = p
			origem = p
			toque = p
			toque_t = 0.35
			olhando = clampf((p.x-180)/95,-1,1)
			peca = _bloco(p)
			ocioso = 0.0
			if peca != -1:
				som.tocar("metal",1.2)
		elif dedo == event.index:
			if not event.canceled:
				_soltar(p)
			_cancelar()
	elif event is InputEventScreenDrag and event.index == dedo:
		cursor = to_local(event.position)
		if peca >= 0 and cursor.distance_to(origem) > MIN_ARRASTE:
			arrasta = true

func _soltar(p: Vector2) -> void:
	var destino := _bloco(p)
	var deslocamento := p.distance_to(origem)
	if peca < 0 and deslocamento > 29:
		return
	if inicio < 5.6:
		inicio = 5.6
	observar_t = 0
	if peca >= 0:
		if destino < 0:
			som.tocar("vazio")
			return
		if destino != peca and deslocamento > MIN_ARRASTE:
			jogo.trocar(peca,destino)
			giros = 0
			som.tocar("encaixe")
		elif not arrasta and deslocamento <= MIN_ARRASTE:
			jogo.girar(peca)
			giros += 1
			if giros == 10 and jogo.luzes in [1,2]:
				_pensar("Essas peças parecem soltas…")
			som.tocar("encaixe",1.45)
		else:
			return
		foco = destino
		foco_t = 0.28
		rota = jogo.caminho()
		impacto = 0
		_salvar()
	elif _no_bloco(p,FONTE):
		pulso = 0
		impacto = 0
		som.tocar("rele")
	elif _no_bloco(p,TOCAR_FITA) or Rect2(119,506,124,57).has_point(p):
		rebobina = 0
		indice_som = -1
		impacto = 0
		som.tocar("metal")
		if jogo.fita.is_empty():
			_pensar("A fita está vazia.",2.4)
	elif p.y >= 54 and p.y <= 169 and p.x >= 53 and p.x <= 307:
		observada = clampi(floori((p.x-56)/62),0,3) if p.y < 113 else jogo.luzes
		observar_t = 2.2
		som.tocar("metal",0.88)
		if observada > jogo.luzes:
			observada = jogo.luzes
		if observada == jogo.luzes and jogo.nivel > 0:
			_pensar(PISTAS[jogo.luzes][jogo.nivel-1])
	elif p.y >= 259 and p.y < 316 and p.x >= 56 and p.x <= 304:
		alvo_visual = clampi(floori((p.x-56)/62),0,3)
		som.sinal(alvo_visual)
	elif _no_bloco(p,Vector2(180,226),38):
		_pensar(LEMBRETES[jogo.luzes],2.8)
		som.tocar("metal",0.75)

func _confirmar(repetir: bool) -> void:
	var antes := jogo.luzes
	var ponto := jogo.posicao
	chegou = -1 if repetir else rota.saida
	var pista := jogo.executar(chegou,repetir)
	impacto = 1.2
	alvo_visual = -1
	if jogo.contato:
		eco = 0
		fala_t = 0
		indice_som = -1
		som.afastar()
		return
	if jogo.luzes > antes:
		giros = 0
		inicio = maxf(inicio, 8.5)
		sucesso = 2.4
		som.tocar("luz",0.76 + 0.11*jogo.luzes)
		_pensar(["Ela ficou acesa…", "Por que eu sei fazer isso?", "E agora?"][antes],2.8)
	elif chegou < 0 and not repetir:
		som.tocar("vazio")
	elif chegou >= 0:
		som.sinal(chegou)
		if jogo.luzes<3 and jogo.posicao <= ponto:
			som.tocar("vazio",0.88)
	if pista:
		_pensar(PISTAS[jogo.luzes][jogo.nivel-1])
	_salvar()

func _reproduzir(dt: float) -> void:
	rebobina += dt
	var atual := floori(rebobina/BATIDA)
	if atual >= maxi(1,jogo.fita.size()):
		rebobina = -1
		exibido = -1
		_confirmar(true)
	elif atual != indice_som:
		indice_som = atual
		if jogo.fita.is_empty():
			som.tocar("vazio")
		else:
			exibido = jogo.fita[atual]
			som.sinal(exibido)

func _responder(dt: float) -> void:
	var anterior := eco
	eco += dt
	var atual := floori((eco-1.7)/BATIDA)
	if atual >= 0 and atual <= jogo.fita.size() and atual != indice_som:
		indice_som = atual
		exibido = jogo.fita[atual] if atual < jogo.fita.size() else (jogo.fita.back()+1)%4
		som.sinal(exibido,true)
	elif atual > jogo.fita.size():
		exibido = -1
	if anterior < 4.2 and eco >= 4.2:
		_pensar("…",1.3)
	if eco >= 4.7 and anterior < 4.7+ZOOM:
		var t := smoothstep(0.0,1.0,(eco-4.7)/ZOOM)
		distancia = exp(-2.1*t)
		_enquadrar()
	if anterior < FIM and eco >= FIM:
		# A próxima partida começa do despertar. Fechar antes do zoom
		# mantém a última configuração intacta.
		if FileAccess.file_exists(ARQUIVO):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(ARQUIVO))

func _draw() -> void:
	if distancia < 1:
		_vizinhas()
	var folego := 0.5+0.5*sin(tempo*3.3)
	halo(Vector2(180,58),106,54,OURO,0.12+folego*0.06)
	for i in 28:
		var p := Vector2(180+sin(i*73.2)*110+cos(tempo*0.57+i)*12,37+fmod(i*31.5+tempo*5,215))
		caixa(p.x,p.y,1.4,1.4,Color(LUZ,0.18+0.17*sin(i+tempo*1.7)))
	_painel(folego)
	_corpo()
	_mesa(folego)
	if toque_t>0:
		draw_arc(toque,12+50*(0.35-toque_t),0,TAU,30,Color(LUZ,toque_t*1.7),1.5,true)
	if inicio < 5.8:
		caixa(-10,0,380,600,Color(SOMBRA,0.65*(1.0-smoothstep(3.8,5.8,inicio))))
		halo(Vector2(180,231),66,64,OURO,0.14)
		_corpo()
	if inicio<1.5:
		caixa(-10,-10,380,620,Color("020405",1-smoothstep(0.2,1.5,inicio)))
	if inicio>1.3 and inicio<3.0:
		_balao("Onde estou?")
	elif inicio>=3.2 and inicio<5.5:
		_balao("O que estou fazendo aqui?")
	elif fala_t>0:
		_balao(fala)
	if eco>FIM+1.5:
		draw_set_transform(CENTRO,0,Vector2.ONE/distancia)
		var a := smoothstep(FIM+1.5,FIM+3.0,eco)
		draw_circle(Vector2(0,126),25,Color(SOMBRA,0.94*a))
		draw_arc(Vector2(0,126),24,0,TAU,48,Color(FERRO,a),1.5,true)
		draw_arc(Vector2(0,126),11,-PI*0.32,PI*1.37,32,Color(TINTA,a),2,true)
		draw_colored_polygon(PackedVector2Array([Vector2(-2,111),Vector2(-2,120),Vector2(-9,116)]),Color(TINTA,a))
		draw_set_transform(Vector2.ZERO)

func _balao(msg: String) -> void:
	var tam := 15
	var largura := ThemeDB.fallback_font.get_string_size(msg,HORIZONTAL_ALIGNMENT_LEFT,-1,tam).x
	while largura>286 and tam>12:
		tam -= 1
		largura = ThemeDB.fallback_font.get_string_size(msg,HORIZONTAL_ALIGNMENT_LEFT,-1,tam).x
	var x := floorf(180-largura*0.5)-12
	chapa(x,163,360-2*x,30,Color("0c181b"),Color("d6b985"))
	caixa(174,192,6,4,Color("d6b985"))
	caixa(178,198,3,3,Color("d6b985"))
	texto(msg,183,tam,LUZ)

func _corpo() -> void:
	var salto := roundf(sin(tempo*2.7)*0.8)
	if impacto>0.95:
		salto -= 2
	halo(Vector2(180,256),36,10,Color.BLACK,0.75)
	for y in PESSOA.size():
		var linha: String = PESSOA[y]
		for x in linha.length():
			var tinta := linha[x]
			if tinta == " ":
				continue
			var lado := olhando*2 if y<9 else 0.0
			var py: float = 205+y*2+(salto if y<12 else 0)
			caixa(167+x*2+roundf(lado),py,2,2,Color(TECIDO[tinta]))
	# Um pequeno brilho da lâmpada no ombro.
	caixa(174,224+salto,11,1,Color("c58c56"))

func _painel(folego: float) -> void:
	for i in 4:
		var p := Vector2(87+i*PASSO,85)
		var brilho := 0.0
		var tinta := OURO
		if exibido==i and eco>=0:
			brilho = 1.0
			tinta = GELO
		elif i==jogo.luzes and impacto>0 and sucesso<=0:
			brilho = minf(0.24,impacto*0.24)*absf(sin(impacto*14))
		elif i==jogo.luzes and pulso>=0:
			brilho = pulso*0.66
		elif i==jogo.luzes and rebobina>=0:
			brilho = 0.32 + 0.22*sin(rebobina*13)
		lampada(p,i<jogo.luzes,i==jogo.luzes,brilho,tinta)
		if i==exibido and eco>=0:
			draw_arc(p,23+fmod(eco-1.7,BATIDA)*31,0,TAU,36,Color(GELO,0.85),1.7,true)
		if i==jogo.luzes and eco<0:
			caixa(p.x-4,108,8,3,Color(OURO,0.55+0.4*folego))
		if i==jogo.luzes-1 and sucesso>0:
			halo(p,72,86,OURO,sucesso*0.17)
		if i==observada and observar_t>0:
			draw_arc(p,23,0,TAU,32,TINTA,1.5,true)
	if inicio<8.5:
		if inicio>5.0:
			texto("Acenda as quatro luzes.",137,17,LUZ)
		return
	var indice := observada if observar_t>0 else jogo.luzes
	var alvo: Array = jogo.PAINEIS[indice]
	var centro := Vector2(180,132)
	if impacto>1.0 and sucesso<=0:
		centro.x += sin(impacto*80)*3
	if indice<3:
		for i in alvo.size():
			var p := centro+Vector2((i-(alvo.size()-1)*0.5)*46,0)
			var ativo := i==jogo.posicao and indice==jogo.luzes
			var feito := i<jogo.posicao or indice<jogo.luzes
			if i<alvo.size()-1:
				fio(p+Vector2(15,0),p+Vector2(30,0),FERRO)
				fio(p+Vector2(26,-3),p+Vector2(30,0),FERRO)
				fio(p+Vector2(26,3),p+Vector2(30,0),FERRO)
			simbolo(p,alvo[i],8,GELO if feito else LUZ if ativo else Color("849797"))
			if ativo:
				caixa(p.x-9,p.y+12,18,2,OURO)
				halo(p,18,18,OURO,0.2+0.15*folego)
			if feito:
				caixa(p.x-9,p.y+11,18,3,GELO)
	else:
		# Os dois terminais compartilham um único pulso.
		for i in 2:
			var s: int = alvo[i]
			var p := centro + Vector2(32*(2*i-1),0)
			var ultima: bool = not jogo.fita.is_empty() and jogo.fita.back()==s
			var acesa := exibido==s or (ultima and exibido<0)
			var cor := OURO if acesa else TINTA
			fio(centro+Vector2(0,13),centro+Vector2(0,-1),OURO)
			fio(centro+Vector2(0,-1),p+Vector2(0,-1),cor)
			draw_circle(p,14,FUNDO)
			if acesa:
				halo(p,19,19,OURO,0.5)
				caixa(p.x-9,p.y+11,18,2,OURO)
			simbolo(p,s,9,cor)
			if impacto>0 and not acesa:
				draw_arc(p,13,-PI,PI,26,Color(OURO,impacto*0.6),1.4,true)
		draw_circle(centro+Vector2(0,-1),3,LUZ)
		for i in 3:
			caixa(267+i*7,129,3,6,GELO if jogo.nivel>i else FERRO)

func _mesa(folego: float) -> void:
	for i in 4:
		var p := Vector2(87+PASSO*i,291)
		var recebe: bool = rota.saida==i
		var tocando := exibido==i or (impacto>0 and chegou==i) or (alvo_visual==i and toque_t>0)
		var cor := LUZ if recebe else TINTA
		if tocando:
			cor = GELO
			halo(p,35,41,GELO,0.37)
		chapa(p.x-21,p.y-14,42,29,Color("172124"),COBRE if recebe else FERRO)
		simbolo(p,i,8,cor)
		fio(p+Vector2(0,15),p+Vector2(0,25),cor if recebe else FERRO,5)
	for i in 12:
		if arrasta and i==peca:
			continue
		_peca(_centro(i),i,rota.trilha.has(i),false)
	if arrasta:
		var dest := _bloco(cursor)
		if dest>=0:
			draw_rect(Rect2(_centro(dest)-Vector2(28,28),Vector2(56,56)),GELO,false,3)
		_peca(cursor,peca,false,true)
	fio(FONTE+Vector2.UP*34,FONTE,OURO,6)
	halo(FONTE,43,40,OURO,0.14+folego*0.18)
	draw_circle(FONTE+Vector2.DOWN*2,25,SOMBRA)
	draw_circle(FONTE,23,COBRE)
	draw_circle(FONTE,20,Color("382a22"))
	draw_circle(FONTE,17,Color("d57d35") if pulso<0 else LUZ)
	draw_arc(FONTE,17,PI,TAU,30,LUZ,1.8,true)
	var raio := PackedVector2Array([Vector2(3,-12),Vector2(-8,1),Vector2(-1,1),Vector2(-4,12),Vector2(8,-2),Vector2(1,-2)])
	for j in raio.size():
		raio[j] += FONTE
	draw_colored_polygon(raio,Color("2b1a12"))
	_fita(folego)
	if pulso>=0 or (impacto>0 and chegou<0):
		_feixe()

func _peca(p: Vector2, i: int, ligado: bool, solta: bool) -> void:
	var press := peca==i and not arrasta
	if press:
		p.y += 2
	var ativo := (foco==i and foco_t>0) or solta or press
	var cor := Color("74624a") if ligado else Color("344c50")
	chapa(p.x-28,p.y-28,56,55,cor if not ativo else Color("546e6b"),OURO if ligado else Color("698180"))
	if ativo:
		draw_rect(Rect2(p-Vector2(28,28),Vector2(56,55)),GELO,false,1.6)
	for x: int in [-20,20]:
		for y: int in [-20,19]:
			caixa(p.x+x-1,p.y+y-1,3,3,cor.darkened(0.42))
	var braco := Vector2.ZERO
	for bit: int in DIRECOES:
		if jogo.pecas[i]&bit:
			braco = DIRECOES[bit]
			fio(p,p+braco*31,FUNDO,15)
			fio(p,p+braco*31,Color("829391") if not ligado else OURO,8)
			fio(p,p+braco*31,Color("516669") if not ligado else LUZ,3)
	draw_circle(p,8,FUNDO)
	draw_circle(p,5,LUZ if ligado else Color("92a29b"))
	draw_circle(p,2,OURO if ligado else Color("3b5255"))
	if ligado:
		halo(p,39,38,OURO,0.15)
	# O contato interrompido pulsa até o próximo encaixe.
	if not arrasta and foco_t<=0 and rota.saida<0 and (i==8 if rota.trilha.is_empty() else i==rota.trilha.back()):
		var corte := _fim()
		halo(corte,26,23,OURO,0.33+0.26*sin(tempo*5))
		draw_circle(corte,3.8,LUZ)

func _fim() -> Vector2:
	if rota.trilha.is_empty():
		return _centro(8)+Vector2.DOWN*30
	return _centro(rota.trilha.back()) + DIRECOES[rota.fim]*30

func _feixe() -> void:
	var p := _fim()
	if pulso>=0:
		var pontos := PackedVector2Array([FONTE])
		for i: int in rota.trilha:
			pontos.append(_centro(i))
		pontos.append(_fim() if rota.saida<0 else Vector2(87+62*rota.saida,291))
		var f := (pontos.size()-1)*pulso/TEMPO_PULSO
		var j := mini(floori(f),pontos.size()-2)
		p = pontos[j].lerp(pontos[j+1],f-j)
		halo(p,32,32,GELO,0.87)
		draw_circle(p,6,Color.WHITE)
	elif rota.saida<0:
		for i in 7:
			var v := Vector2.RIGHT.rotated(TAU*i/7.0)
			fio(p+v*(1.2-impacto)*29,p+v*((1.2-impacto)*29+6),Color(OURO,impacto*0.82))

func _fita(folego: float) -> void:
	var completa := jogo.luzes==3 and jogo.fita.has(1) and jogo.fita.has(3)
	chapa(121,512,118,42,Color("101b1d"),Color("80785f"))
	for i in 4:
		var p := Vector2(138+28*i,533)
		for y: int in [-15,14]:
			caixa(p.x-9,p.y,6,2,FERRO)
			caixa(p.x+3,p.y,6,2,FERRO)
		if i<jogo.fita.size():
			simbolo(p,jogo.fita[i],6,GELO if indice_som==i and rebobina>=0 else OURO,2.0)
		else:
			draw_circle(p,2,FERRO)
	if completa:
		draw_arc(TOCAR_FITA,24+4*folego,0,TAU,30,Color(GELO,1.0-folego),1.8,true)
		halo(TOCAR_FITA,46,41,GELO,0.25+folego*0.28)
	draw_circle(TOCAR_FITA+Vector2.DOWN*2,23,SOMBRA)
	draw_circle(TOCAR_FITA,21,GELO if completa else Color("657c77"))
	draw_circle(TOCAR_FITA,19,Color("21393b"))
	draw_arc(TOCAR_FITA,14,tempo if rebobina>=0 else -1.4,tempo+5 if rebobina>=0 else 3.9,32,TINTA,1.5,true)
	draw_colored_polygon(PackedVector2Array([Vector2(269,525),Vector2(281,533),Vector2(269,541)]),GELO if completa else TINTA)

func _vizinhas() -> void:
	# Somente a sala central tem física e entrada. As outras são miniaturas.
	var limite := get_viewport_rect().size*0.5/scale
	var nx := ceili(limite.x/395)
	var ny := ceili(limite.y/642)
	for y in range(-ny,ny+1):
		for x in range(-nx,nx+1):
			if x==0 and y==0:
				continue
			var d := Vector2(x*395,y*642)
			if absf(d.x)>limite.x+170 or absf(d.y)>limite.y+285:
				continue
			var outro := x==1 and y==0
			var batida := 0.5+0.5*sin(tempo*3+x*61+y*19)
			var tom := GELO if outro else OURO
			var luz := 0.53+batida*0.20
			var tinta := Color(0.62,0.98,1.0) if outro else Color(luz,luz,luz)
			draw_texture_rect($Maquete.get_texture(),Rect2(d,Vector2(360,600)),false,tinta)
			for i in 4:
				if i < posmod(x*21+y*13,4) or (outro and i==3):
					var p := Vector2(87+62*i,85)+d
					draw_circle(p,13,Color(tom,1.0 if outro else luz))
					halo(p,51,55,tom,0.6)
			if outro:
				var r := fmod(maxf(0,eco-5.8),1.8)/1.8
				halo(d+CENTRO,260,380,tom,0.14)
				draw_arc(d+Vector2(180,85),44+225*r,0,TAU,48,Color(tom,0.85*(1-r)),6,true)
