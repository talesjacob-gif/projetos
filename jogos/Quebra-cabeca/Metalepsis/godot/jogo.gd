extends Node2D
## Metalepsis B: do despertar à primeira resposta. Aqui ficam os toques, a ordem dos acontecimentos e o
## progresso. As regras das luzes estão em regras.gd e o desenho em sala.gd.

enum Fase { DORMINDO, DESPERTAR, SALA, QUARTA, ECO, AFASTAR, FIM }

const TELA := Vector2(540, 960)
const MISSAO := "Acenda as quatro luzes."
const ARQUIVO := "user://metalepsis_b.cfg"
const VERSAO := 2

const TOQUE_MAXIMO := 14.0  # até aqui, em unidades da tela, é toque; acima disso, arraste
const IMA := 30.0  # distância, em pixels da sala, para a peça pular para o encaixe
const PENDURA := 285.0  # acima desta altura, o lampião vai para o cano; abaixo, para a mesa
const TEMPO_LUZ := 0.30  # intervalo entre as luzes quando a corrente passa pelo painel
const ESPERA_DA_MAO := 0.35  # o máximo que uma ação espera ele chegar
const TENTATIVAS_POR_PISTA := 3
const PISTAS_MAXIMAS := 3
const ESPERA_CHAMADO := 12.0
const SEGURAR_TETO := 2.5

const PISTAS: Array = [
	["Tem marcas embaixo das luzes.", "A primeira marca parece uma peça da mesa.", "Uma ponta virada para cima..."],
	["Acendeu só um lado.", "Dois lados. Duas marcas.", "Essa ponta está virada para outro lado."],
	["Uma das marcas está riscada.", "Riscada... como se faltasse.", "Tem coisa sobrando na mesa."],
	["As duas marcas falam da mesma peça.", "Com ela, um lado. Sem ela, o outro.", "Sozinho eu não consigo. E esse cano não para."]]
## Pensamentos quando a conta do outro lado fica sem continuação.
const PISTAS_CONTA: Array[String] = ["Uma. Duas. Três.", "Para sempre no mesmo lugar.", "E depois do três?"]
const CONQUISTAS: Array[String] = ["Uma.", "Duas. Para quem?", "Três. Falta uma.", ""]

var fase := Fase.DORMINDO
var arquivo := ARQUIVO
var raiz := Node2D.new()
var mundo := Node2D.new()
var sala := Sala.new()
var quadro := Sprite2D.new()
var multidao := Multidao.new()
var vizinha: Sala
var placa := Node2D.new()
var balao := Balao.new()
var papel := Papel.new()
var letreiro := Node2D.new()
var sons := Sons.new()

var dedo := -1
var alvo := ""
var alvo_peca := -1
var inicio_toque := Vector2.ZERO
var ultimo_toque := Vector2.ZERO
var arrastou := false
var segurando_teto := 0.0
var teto_antes := 0.0
var relogio := 0.0
var parado := 0.0
var pausado := false

var executando := false
var bloqueado := false
var tentativas := 0
var sem_progresso := 0
var pista_de := 0
var pista_nivel := 0
var lados_vistos: Dictionary[int, bool] = {}
var conversa := Conversa.new()
var minhas: Array[float] = []  # as batidas do grupo que está sendo feito agora
var grupo_do_lampiao := false
var fala: Array[Dictionary] = []  # batidas que ainda vão chegar de fora
var fala_tempo := 0.0
var fala_caso := ""
var chamados := 0
var proximo_chamado := 0.0
var tentou_quarta := false
var estranhou: Dictionary[String, bool] = {}  # pensamentos que só aparecem uma vez
var mexeu_lampiao := false
var mexeu_peca := false
var quarta_viva := false
var quarta_lado := -1
var placa_forca := 0.0
var placa_letras := 0
var letreiro_forca := 0.0
var letreiro_modo := ""


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	add_child(raiz)
	raiz.process_mode = Node.PROCESS_MODE_PAUSABLE
	raiz.add_child(sala)
	raiz.add_child(sons)
	raiz.add_child(mundo)
	mundo.position = TELA * 0.5
	multidao.visible = false
	mundo.add_child(multidao)
	quadro.texture = sala.get_texture()
	quadro.scale = Vector2(2, 2)
	mundo.add_child(quadro)
	for no: Node in [placa, balao, papel, letreiro]:
		raiz.add_child(no)
	placa.draw.connect(_desenhar_placa)
	letreiro.draw.connect(_desenhar_letreiro)
	sala.pessoa.deitado = 1.0
	get_viewport().size_changed.connect(_encaixar_tela)
	_encaixar_tela()
	_carregar()


func _encaixar_tela() -> void:
	raiz.position = ((get_viewport_rect().size - TELA) * 0.5).floor()


## Espera que respeita a pausa.
func _espera(segundos: float) -> void:
	await get_tree().create_timer(segundos, false).timeout


func _suave(objeto: Object, qual: String, valor: Variant, duracao: float) -> Tween:
	var t := raiz.create_tween()
	t.tween_property(objeto, qual, valor, duracao).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	return t


# ------------------------------------------------------------------ quadro a quadro

func _process(delta: float) -> void:
	if pausado:
		return
	relogio += delta
	parado += delta
	if fase == Fase.DORMINDO:  # só um ponto de luz respirando no escuro
		sala.lampiao_forca = 0.13 + 0.10 * sin(relogio * 1.6)
	for i in 4:
		var alvo_vista := 0.0
		if sala.lampiao_forca > 0.5:
			alvo_vista = 1.0 - clampf((absf(sala.lampiao.x - Sala.LUZES[i].x) - 18.0) / 22.0, 0.0, 1.0) if sala.lampiao.y < 262.0 else 0.0
		if alvo_vista > sala.vista[i]:
			sala.vista[i] = move_toward(sala.vista[i], alvo_vista, delta * 1.8)
		sala.aviso_marca[i] = move_toward(sala.aviso_marca[i], 0.0, delta * 0.35)
		if not (i == 3 and quarta_viva):
			var repouso := Vector2.ONE * 0.86 if sala.acesas[i] else Vector2.ZERO
			sala.brilho[i] = sala.brilho[i].lerp(repouso, minf(1.0, delta * 3.2))
	sala.outro = sala.outro.lerp(Vector2.ZERO, minf(1.0, delta * 2.4))
	sala.papel_novo = move_toward(sala.papel_novo, 0.0, delta * 2.0)
	if quarta_viva:
		_manter_quarta()
	_convidar(delta)
	_ouvir_o_cano(delta)
	_vigiar_silencio()
	_segurar_teto(delta)
	sala.atualizar(delta)
	if vizinha:
		vizinha.atualizar(delta)
	var altura := lerpf(77.0, 20.0, sala.pessoa.deitado)
	balao.cabeca = (sala.pessoa.position - Vector2(0, altura)) * 2.0
	placa.queue_redraw()
	letreiro.queue_redraw()


## Sem texto de instrução: depois de um tempo parado, um reflexo passa no objeto que ainda não foi tocado.
func _convidar(delta: float) -> void:
	var onde := Vector2.ZERO
	if fase == Fase.SALA and not executando and dedo < 0 and parado > 7.0:
		if not mexeu_lampiao:
			onde = sala.lampiao + Vector2(0, -4)
		elif not mexeu_peca:
			onde = sala.pecas[0]
		elif tentativas == 0:
			onde = sala.pega_da_alavanca()
	elif fase in [Fase.QUARTA, Fase.ECO] and chamados >= 5 and fala.is_empty() and minhas.is_empty() and parado > 7.0:
		onde = Vector2(sala.pessoa.position.x, Sala.CANO_Y)
	if onde == Vector2.ZERO:
		sala.convite_forca = move_toward(sala.convite_forca, 0.0, delta * 3.0)
	else:
		sala.convite = onde
		sala.convite_forca = maxf(0.0, sin((parado - 7.0) * 2.6)) if fmod(parado - 7.0, 4.8) < 1.21 else 0.0


func _vigiar_silencio() -> void:
	if executando or bloqueado or dedo >= 0 or papel.esta_aberto() or not fala.is_empty() or not minhas.is_empty():
		return
	if fase in [Fase.QUARTA, Fase.ECO] and tentou_quarta and relogio >= proximo_chamado:
		_chamar()


# ------------------------------------------------------------------ toques

func _input(evento: InputEvent) -> void:
	if evento is InputEventScreenTouch:
		var toque := evento as InputEventScreenTouch
		if pausado:
			_pausar(false)
		var p := toque.position - raiz.position
		if toque.pressed and dedo < 0:
			dedo = toque.index
			_apertar(p)
		elif not toque.pressed and toque.index == dedo:
			dedo = -1
			if toque.canceled:
				_cancelar()
			else:
				_soltar(p)
	elif evento is InputEventScreenDrag:
		var arraste := evento as InputEventScreenDrag
		if arraste.index == dedo:
			_mover(arraste.position - raiz.position)


## Zonas de toque, em pixels da sala (cada pixel vale 2 unidades). As peças ficaram do tamanho da mão, mas
## a área que aceita o dedo continua grande: a menor tem 42 x 42.
func _zona_em(s: Vector2) -> Array:
	var zonas: Array = [["lampiao", -1, sala.lampiao + Vector2(0, -3), Vector2(22, 22)], ["alavanca", -1, Sala.ALAVANCA, Vector2(23, 32)],
		["papel", -1, Sala.MAQUINA + Vector2(0, 2), Vector2(23, 25)], ["teto", -1, Sala.TETO, Vector2(34, 21)],
		["pessoa", -1, sala.pessoa.position + Vector2(0, -36), Vector2(21, 21)], ["cano", -1, Vector2(s.x, Sala.CANO_Y), Vector2(1, 21)]]
	for i in 3:
		zonas.append(["peca", i, sala.pecas[i], Vector2(21, 21)])
	for i in 4:
		zonas.append(["luz", i, Sala.LUZES[i] + Vector2(0, 14), Vector2(27, 36)])
	var melhor: Array = ["chao", -1]
	var menor := 1.0
	for z: Array in zonas:
		var d: Vector2 = ((s - z[2]) / z[3]).abs()
		if maxf(d.x, d.y) <= menor:
			menor = maxf(d.x, d.y)
			melhor = [z[0], z[1]]
	return melhor


func _apertar(p: Vector2) -> void:
	parado = 0.0
	inicio_toque = p
	ultimo_toque = p
	arrastou = false
	alvo = ""
	match fase:
		Fase.DORMINDO:
			_despertar()
			return
		Fase.FIM:
			if letreiro_forca > 0.8:
				get_tree().reload_current_scene()
			return
		Fase.AFASTAR:
			return
	if papel.esta_aberto():
		alvo = "folha"
		return
	var z := _zona_em(p * 0.5)
	if fase == Fase.DESPERTAR and z[0] != "lampiao":
		return
	alvo = z[0]
	alvo_peca = z[1]
	match alvo:
		"peca":
			if bloqueado:
				alvo = ""
				return
			sala.segurada = alvo_peca
			sons.tocar("pegar")
			sala.pessoa.alcancar(sala.pecas[alvo_peca])
		"lampiao":
			sons.tocar("lampiao", -4.0)
			sala.pessoa.alcancar(sala.lampiao + Vector2(0, -13))
		"alavanca":
			sala.pessoa.alcancar(sala.pega_da_alavanca())
		"cano":
			sala.pessoa.alcancar(Vector2(clampf(p.x * 0.5, 40.0, 230.0), Sala.CANO_Y))
		"teto":
			teto_antes = sala.teto
	_olhar_para(p.x * 0.5, alvo)


func _olhar_para(x: float, coisa: String) -> void:
	if sala.pessoa.deitado > 0.1 or not (coisa in ["luz", "papel", "chao"]):
		return
	sala.pessoa.olhar = Personagem.Lado.FRENTE if coisa == "chao" else Personagem.Lado.COSTAS
	sala.pessoa.destino.y = Personagem.NA_MESA
	sala.pessoa.ir(x)


func _mover(p: Vector2) -> void:
	if alvo == "":
		return
	parado = 0.0
	ultimo_toque = p
	if p.distance_to(inicio_toque) > TOQUE_MAXIMO:
		arrastou = true
	if not arrastou:
		return
	var s := p * 0.5
	match alvo:
		"peca":
			sala.pecas[alvo_peca] = (s + Vector2(0, -12)).clamp(Vector2(48, 234), Vector2(222, 326))
			sala.pessoa.alcancar(sala.pecas[alvo_peca])
			if sala.encaixes.has(alvo_peca):  # sair do encaixe vale na hora, até no meio da corrente
				sala.encaixes[sala.encaixes.find(alvo_peca)] = Regras.VAZIO
		"lampiao":
			mexeu_lampiao = true
			sala.lampiao = (s + Vector2(0, -16)).clamp(Vector2(40, Sala.CANO_Y + Sala.PENDURADO), Vector2(230, 318))
			sala.pessoa.alcancar(sala.lampiao + Vector2(0, -13))
		"alavanca":
			if not executando:
				sala.alavanca = clampf((p.y - inicio_toque.y) / 60.0, 0.0, 1.0)
				sala.pessoa.alcancar(sala.pega_da_alavanca())
				if sala.alavanca >= 1.0:
					alvo = ""
					_puxar()


func _soltar(p: Vector2) -> void:
	var qual := alvo
	alvo = ""
	segurando_teto = 0.0
	match qual:
		"peca":
			_soltar_peca()
		"lampiao":
			_soltar_lampiao()
		"cano":
			_bater_no_cano(clampf(p.x * 0.5, 40.0, 230.0))
		"alavanca":
			_puxar()
		"papel":
			if not arrastou and not bloqueado:
				sons.tocar("papel", 4.0)
				papel.mostrar(true)
		"folha":
			_tocar_folha(p)
		"luz":
			if not arrastou:
				_bater_na_luz(alvo_peca)
		"pessoa":
			if not arrastou and not balao.falando() and balao.ultimo != "" and fase != Fase.DESPERTAR:
				balao.pensar(balao.ultimo)
		"teto":
			_suave(sala, "teto", teto_antes, 0.3)


func _cancelar() -> void:
	if alvo == "peca":
		_soltar_peca()
	elif alvo == "alavanca":
		_suave(sala, "alavanca", 0.0, 0.2)
	elif alvo == "lampiao":
		_guardar_lampiao()
	elif alvo == "teto":
		sala.teto = teto_antes
	sala.pessoa.soltar()
	alvo = ""
	segurando_teto = 0.0


## O lampião nunca fica no ar: pendura no cano ou volta para a mesa.
func _soltar_lampiao() -> void:
	if not arrastou:
		sala.pessoa.soltar()
		if sala.lampiao.y < PENDURA:  # balançar o lampião no cano também bate nele
			_bater_no_cano(sala.lampiao.x, true)
		return
	if _guardar_lampiao():
		_bater_no_cano(sala.lampiao.x, true)
	else:
		sons.tocar("soltar")


func _guardar_lampiao() -> bool:
	var no_cano := sala.lampiao.y < PENDURA
	var para := Vector2(sala.lampiao.x, Sala.CANO_Y + Sala.PENDURADO) if no_cano else Sala.LAMPIAO_NA_MESA
	var t := _suave(sala, "lampiao", para, 0.12)
	t.set_ease(Tween.EASE_OUT)
	sala.pessoa.soltar()
	return no_cano


func _soltar_peca() -> void:
	var id := alvo_peca
	sala.segurada = -1
	sala.pessoa.soltar()
	if not arrastou:
		sala.giros[id] = (sala.giros[id] + 1) % 4
		if sala.giros[id] == 0:
			sala.giro_visto[id] -= TAU
		sons.tocar("girar")
		mexeu_peca = true
		return
	mexeu_peca = true
	var perto := -1
	var menor := IMA
	for i in 3:
		var d := sala.pecas[id].distance_to(Sala.ENCAIXES[i])
		if d < menor:
			menor = d
			perto = i
	if perto >= 0:
		_por(id, perto)
		sala.pessoa.alcancar(Sala.ENCAIXES[perto], 0.2)
		sons.tocar("encaixar")
	else:
		_voltar(id)
		sons.tocar("soltar")


func _voltar(id: int) -> void:
	var de := sala.pecas[id]
	var t := raiz.create_tween()
	t.tween_method(func(a: float) -> void:
		if sala.segurada != id and not sala.encaixes.has(id):
			sala.pecas[id] = de.lerp(Sala.BANDEJA[id], a), 0.0, 1.0, 0.16)


func _por(id: int, encaixe: int) -> void:
	var antiga := sala.encaixes[encaixe]
	if sala.encaixes.has(id):
		sala.encaixes[sala.encaixes.find(id)] = Regras.VAZIO
	sala.encaixes[encaixe] = id
	sala.pecas[id] = Sala.ENCAIXES[encaixe]
	if antiga >= 0 and antiga != id:
		_voltar(antiga)


func _tocar_folha(p: Vector2) -> void:
	if arrastou:
		return
	var i := papel.linha_em(p)
	if i < 0 and papel.FOLHA.has_point(p):
		return
	if i >= 0 and papel.ultimos()[i].has("batidas"):  # batida não monta mesa
		return
	papel.mostrar(false)
	sons.tocar("papel", 4.0)
	if i < 0 or bloqueado:
		return
	var r: Dictionary = papel.ultimos()[i]
	for k in 3:
		sala.encaixes[k] = Regras.VAZIO
	for k in 3:
		var id: int = r.encaixes[k]
		if id >= 0:
			_por(id, k)
	for id in 3:
		sala.giros[id] = r.giros[id]
		if not sala.encaixes.has(id):
			_voltar(id)
	mexeu_peca = true
	sons.tocar("encaixar")


func _bater_na_luz(i: int) -> void:
	sons.tocar("vidro")
	sala.vista[i] = maxf(sala.vista[i], 0.25)
	sala.aviso_marca[i] = maxf(sala.aviso_marca[i], 0.35)


## Segurar a lâmpada do teto apaga tudo e recomeça do escuro.
func _segurar_teto(delta: float) -> void:
	if alvo != "teto" or arrastou or bloqueado:
		return
	segurando_teto += delta
	sala.teto = teto_antes * (1.0 - segurando_teto / SEGURAR_TETO)
	if segurando_teto >= SEGURAR_TETO:
		alvo = ""
		_apagar_progresso()
		get_tree().reload_current_scene()


# ------------------------------------------------------------------ despertar

func _despertar() -> void:
	sons.tocar("lampiao")
	sons.comecar_tema()
	_suave(sala, "lampiao_forca", 1.0, 1.4)
	if sala.acesas.has(true):  # voltou no meio da partida
		_suave(sala, "ambiente", 0.62, 1.5)
		_suave(sala, "teto", _teto_da_fase(), 1.5)
		sala.pessoa.deitado = 0.0
		sala.pessoa.position = Vector2(118, Personagem.NA_MESA)
		sala.pessoa.destino = sala.pessoa.position
		fase = Fase.SALA
		if _quantas_acesas() == 3:
			fase = Fase.ECO if conversa.etapa != Conversa.Etapa.ESTALO and not conversa.ouvidos.is_empty() else Fase.QUARTA
			proximo_chamado = relogio + 6.0
			sons.tema_para(_volume_do_tema(), 4.0)
		return
	fase = Fase.DESPERTAR
	_suave(sala, "ambiente", 0.24, 2.5)
	await _espera(1.4)
	balao.pensar("Onde estou?")
	await _espera(2.6)
	var t := _suave(sala.pessoa, "deitado", 0.0, 0.9)
	await t.finished
	await _espera(0.9)
	balao.pensar("O que estou fazendo aqui?")
	await _espera(3.6)
	balao.calar()
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.destino = Vector2(118, Personagem.NA_MESA)
	placa_forca = 1.0
	for i in MISSAO.length():
		placa_letras = i + 1
		if MISSAO[i] != " ":
			sons.tocar("letra")
		await _espera(0.055)
	_suave(sala, "ambiente", 0.62, 3.0)
	_suave(sala, "teto", _teto_da_fase(), 2.0)
	parado = 0.0
	fase = Fase.SALA
	await _espera(5.0)
	_suave(self, "placa_forca", 0.0, 2.5)


func _teto_da_fase() -> float:
	return 0.16 + 0.05 * _quantas_acesas()


func _quantas_acesas() -> int:
	return sala.acesas.count(true)


# ------------------------------------------------------------------ uma tentativa

func _puxar() -> void:
	if executando or bloqueado or not (fase in [Fase.SALA, Fase.QUARTA, Fase.ECO]):
		sons.tocar("trava")
		_suave(sala, "alavanca", 0.0, 0.2)
		return
	executando = true
	parado = 0.0
	tentativas += 1
	balao.calar()
	sala.pessoa.alcancar(sala.pega_da_alavanca())
	await _mao_chegar()
	sons.tocar("alavanca")
	var desce := _suave(sala, "alavanca", 1.0, 0.12)
	sala.pessoa.alcancar(Sala.ALAVANCA + Vector2(0, Sala.CURSO))
	await desce.finished
	sala.pessoa.soltar(0.3)
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.corrente = 0.0
	sons.tocar("corrente", -2.0)
	var ida := raiz.create_tween()
	ida.tween_property(sala, "corrente", 1.0, 0.62)
	await ida.finished
	_suave(sala, "alavanca", 0.0, 0.5)
	var resultado: Array = []
	var progresso := false
	var nova := -1
	for i in 4:
		var m := Regras.metades(i, sala.encaixes, sala.giros)
		if i == 3:
			quarta_viva = true
			quarta_lado = -1
			_manter_quarta()
			resultado.append([m[0], m[1]])
			break
		if sala.acesas[i]:
			sala.brilho[i] = Vector2(1.25, 1.25)
			sons.tocar("luz%d" % (i + 1), -9.0)
		elif m[0] and m[1]:
			_acender(i)
			nova = i
			progresso = true
		else:
			sala.brilho[i] = Vector2(0.95 if m[0] else 0.0, 0.95 if m[1] else 0.0)
			if m[0] or m[1]:
				sons.tocar("luz%d" % (i + 1), -6.0)
			for lado in 2:
				var chave := i * 2 + lado
				if m[lado] and i == _luz_da_vez() and not lados_vistos.has(chave + 10):
					lados_vistos[chave + 10] = true
					progresso = true
		resultado.append([m[0] or sala.acesas[i], m[1] or sala.acesas[i]])
		await _espera(TEMPO_LUZ)
	sala.corrente = -1.0
	await _espera(1.15)
	quarta_viva = false
	_anotar(resultado, false)
	executando = false
	parado = 0.0
	if nova >= 0:
		await _depois_de_acender(nova)
	elif fase == Fase.QUARTA:
		_avaliar_quarta()
	elif fase == Fase.SALA:
		_contar(progresso)
	_salvar()


## A ação espera a mão chegar, mas só um instante: ele acompanha, não atrasa.
func _mao_chegar() -> void:
	var limite := relogio + ESPERA_DA_MAO
	while relogio < limite and not sala.pessoa.chegou():
		await get_tree().process_frame


func _luz_da_vez() -> int:
	return sala.acesas.find(false)


## Enquanto a corrente chega na quarta luz, ela reage ao que estiver nos encaixes naquele instante.
func _manter_quarta() -> void:
	var m := Regras.metades(3, sala.encaixes, sala.giros)
	var lado := 0 if m[0] else 1
	if lado != quarta_lado:
		quarta_lado = lado
		var alto := fase == Fase.QUARTA or fase == Fase.ECO
		sons.tocar("luz4a" if lado == 0 else "luz4b", 0.0 if alto else -10.0)
		if fase == Fase.QUARTA and not lados_vistos.has(lado):
			lados_vistos[lado] = true
			sem_progresso = -1  # ver um lado novo é progresso; esta tentativa não conta contra
	var forca := 1.0 if fase != Fase.SALA else 0.6
	var tremula := forca * (0.88 + 0.12 * sin(relogio * 38.0))
	sala.brilho[3] = Vector2(tremula if lado == 0 else 0.05, tremula if lado == 1 else 0.05)


func _acender(i: int) -> void:
	sala.acesas[i] = true
	sala.brilho[i] = Vector2(1.5, 1.5)
	sala.vista[i] = 1.0
	sons.tocar("acendeu")
	sons.tocar("luz%d" % (i + 1), -4.0)
	_suave(sala, "teto", _teto_da_fase(), 1.0)


func _depois_de_acender(i: int) -> void:
	sem_progresso = 0
	pista_nivel = 0
	sala.pessoa.olhar = Personagem.Lado.FRENTE
	balao.pensar(CONQUISTAS[_quantas_acesas() - 1])
	if _quantas_acesas() == 2:
		_papel_sozinho()
	if _quantas_acesas() < 3:
		return
	fase = Fase.QUARTA
	lados_vistos.clear()
	await _espera(1.6)
	_revelar(3)


func _revelar(i: int) -> void:
	sala.vista[i] = 1.0
	sala.aviso_marca[i] = 1.0
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(Sala.LUZES[i].x)


func _contar(progresso: bool) -> void:
	if pista_de != _luz_da_vez():
		pista_de = _luz_da_vez()
		pista_nivel = 0
		sem_progresso = 0
	if progresso:
		sem_progresso = 0
		return
	sem_progresso += 1
	if sem_progresso >= TENTATIVAS_POR_PISTA:
		sem_progresso = 0
		pista_nivel = mini(PISTAS_MAXIMAS, pista_nivel + 1)
		_dar_pista()


func _dar_pista() -> void:
	sala.aviso_marca[pista_de] = 1.0
	sala.vista[pista_de] = maxf(sala.vista[pista_de], 0.6)
	sala.pessoa.olhar = Personagem.Lado.FRENTE
	balao.pensar(PISTAS[pista_de][pista_nivel - 1])


# ------------------------------------------------------------------ a quarta luz e o cano

func _avaliar_quarta() -> void:
	var progresso := sem_progresso < 0
	if progresso:
		sem_progresso = 0
		if lados_vistos.size() == 2:
			balao.pensar("Sempre um lado. Nunca os dois.")
	_contar(progresso)
	if not tentou_quarta:  # a partir daqui o cano deixa de responder só com um estalo
		tentou_quarta = true
		conversa.etapa = Conversa.Etapa.IMITA
		proximo_chamado = relogio + 3.0
	else:
		proximo_chamado = minf(proximo_chamado, relogio + 5.0)


func _pensar_uma_vez(qual: String) -> void:
	if not estranhou.has(qual):
		estranhou[qual] = true
		balao.pensar(qual)


## Depois da segunda luz, o papel anota batidas que ninguém daqui deu.
func _papel_sozinho() -> void:
	await _espera(4.5)
	while executando or alvo != "" or papel.esta_aberto():
		await _espera(0.5)
	if fase != Fase.SALA:
		return
	for t in Conversa.CHAMADO:
		sala.papel_novo = 1.0
		sons.tocar("papel", 2.0)
		await _espera(0.35)
	_anotar_batidas(Conversa.CHAMADO, true)
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	_pensar_uma_vez("Eu não puxei nada.")
	_salvar()


func _bater_no_cano(x: float, do_lampiao: bool = false) -> void:
	if bloqueado or not (fase in [Fase.SALA, Fase.QUARTA, Fase.ECO]):
		return
	if not do_lampiao:
		sala.pessoa.alcancar(Vector2(x, Sala.CANO_Y), 0.12)
	sons.tocar("cano", -5.0 if do_lampiao else 0.0)
	sala.bater(x, false, 0.7 if do_lampiao else 1.0)
	parado = 0.0
	if not fala.is_empty():  # quem está batendo tem a vez
		fala.clear()
		fala_caso = ""
	if minhas.is_empty():
		grupo_do_lampiao = true
	grupo_do_lampiao = grupo_do_lampiao and do_lampiao
	if minhas.size() < Conversa.MAXIMO:
		minhas.append(relogio)
	else:
		minhas[-1] = relogio


## Fecha o grupo do jogador quando ele para de bater e toca, uma a uma, as batidas que vêm de fora.
func _ouvir_o_cano(delta: float) -> void:
	if not minhas.is_empty() and relogio - minhas[-1] > Conversa.SILENCIO and not executando and not bloqueado:
		var grupo: Array[float] = []
		for t in minhas:
			grupo.append(t - minhas[0])
		minhas.clear()
		_receber(grupo)
	if fala.is_empty():
		return
	fala_tempo += delta
	while not fala.is_empty() and fala_tempo >= fala[0].t:
		_batida_de_fora(fala.pop_front())
	if fala.is_empty():
		var caso := fala_caso
		fala_caso = ""
		_depois_da_fala(caso)


func _batida_de_fora(b: Dictionary) -> void:
	sons.tocar("cano_outro", b.db)
	sala.bater(276.0 if b.lado > 0 else -6.0, true, db_to_linear(b.db * 0.5))
	if tentou_quarta:  # acende, fria, a metade que falta nesta sala
		sala.outro[_metade_que_falta()] = 0.9
		if b.nota:
			sons.tocar("outro_a" if _metade_que_falta() == 0 else "outro_b", -3.0)


func _metade_que_falta() -> int:
	return 1 if Regras.metades(3, sala.encaixes, sala.giros)[0] else 0


func _falar(batidas: Array[float], caso: String, demora: float = 0.8, db: float = 0.0, notas: int = 0) -> void:
	fala.clear()
	for i in batidas.size():
		fala.append({"t": demora + batidas[i], "db": db, "lado": 1, "nota": i >= batidas.size() - notas})
	fala_tempo = 0.0
	fala_caso = caso
	sala.pessoa.olhar = Personagem.Lado.COSTAS


func _receber(grupo: Array[float]) -> void:
	parado = 0.0
	if grupo_do_lampiao and conversa.etapa == Conversa.Etapa.PROPOE:
		return
	if not grupo_do_lampiao:
		_anotar_batidas(grupo, false)
	var r := conversa.responder(grupo)
	var batidas: Array[float] = r.fala
	match r.caso:
		"estalo":
			_falar(batidas, "estalo", 1.1, -11.0)
		"errou":
			_contar_conta()
			_propor(1.2)
		"entendeu":
			_falar(batidas, "entendeu", 0.9, 1.0, 5)
			bloqueado = true
			_anotar_batidas(batidas, true)
		_:
			if fase == Fase.QUARTA:
				fase = Fase.ECO
				chamados = 0
				sons.tema_para(_volume_do_tema(), 2.0)
				_suave(sala, "teto", 0.10, 1.4)
				_suave(sala, "ambiente", 0.50, 1.4)
			_falar(batidas, r.caso, 0.8, -1.0, 1 if r.caso == "a_mais" else 0)
			_anotar_batidas(batidas, true)
	_salvar()


func _volume_do_tema() -> float:
	return -16.0 if fase == Fase.ECO else -6.0


func _depois_da_fala(caso: String) -> void:
	proximo_chamado = relogio + ESPERA_CHAMADO
	parado = 0.0
	match caso:
		"estalo":
			_pensar_uma_vez("Cano velho.")
		"igual":
			balao.pensar("Voltou igual.")
		"mudou":
			balao.pensar("Eu mudei. Mudou junto.")
		"de_novo":
			balao.pensar("Igual, de novo. E se eu mudar?")
		"a_mais":
			balao.pensar("Essa última não fui eu.")
			proximo_chamado = relogio + 4.0
			chamados = 0
			sem_progresso = 0
			pista_nivel = 0
		"entendeu":
			_primeira_resposta()


## De tempos em tempos o cano chama. Ele nunca faz a história andar sozinho: só insiste.
func _chamar() -> void:
	chamados += 1
	proximo_chamado = relogio + ESPERA_CHAMADO + 3.0
	if conversa.etapa == Conversa.Etapa.PROPOE:
		_propor(0.2)
		if chamados > 1:  # ouvir a conta de novo sem responder também leva à pista
			_contar_conta(2)
		return
	_falar(Conversa.CHAMADO, "chamado", 0.2, minf(-2.0, -8.0 + chamados * 2.0))
	match chamados:
		2:
			_pensar_uma_vez("Duas. E mais uma.")
		3:
			_pensar_uma_vez("Já vi isso no papel.")
		5:
			_pensar_uma_vez("Parece que espera alguma coisa.")
	if chamados >= 5:  # a mão vai até o cano, e para
		sala.pessoa.alcancar(Vector2(sala.pessoa.position.x + 14.0, Sala.CANO_Y), 1.6)


## Uma. Duas. Três. E um espaço vazio.
func _propor(demora: float) -> void:
	var t := 0.0
	var tudo: Array[float] = []
	for n in range(1, Conversa.RESPOSTA):
		for b in Conversa.seguidas(n):
			tudo.append(t + b)
		if not estranhou.has("conta"):
			_anotar_batidas(Conversa.seguidas(n), true)
		t += (n - 1) * 0.3 + 1.15
	estranhou["conta"] = true
	_falar(tudo, "conta", demora, 0.0)


func _contar_conta(peso: int = 1) -> void:
	sem_progresso += peso
	if sem_progresso >= TENTATIVAS_POR_PISTA:
		sem_progresso = 0
		pista_nivel = mini(PISTAS_MAXIMAS, pista_nivel + 1)
		balao.pensar(PISTAS_CONTA[pista_nivel - 1])


func _primeira_resposta() -> void:
	bloqueado = true
	papel.mostrar(false)
	if alvo != "":
		_cancelar()
	balao.pensar("Continuou a conta.")
	await _espera(2.6)
	# O papel risca uma mesa que ninguém daqui montou
	var deles: Array[int] = _mesa_oposta()
	var m := Regras.metades(3, deles, [0, 1, 0] as Array[int])
	_anotar([[true, true], [true, true], [true, true], [m[0], m[1]]], true, deles)
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(76.0)
	await _espera(1.6)
	balao.pensar("Quem está aí?", 2.4)
	await _espera(2.2)
	# E então o outro lado do cano, que nunca tinha falado
	for b: Array in [[-1, -3.0, 0.55], [1, -5.0, 0.3], [-1, -6.0, 0.42], [-1, -8.0, 0.2], [1, -8.0, 0.33], [-1, -10.0, 0.18], [1, -10.0, 0.2]]:
		_batida_de_fora({"db": b[1], "lado": b[0], "nota": false})
		await _espera(b[2])
	sala.pessoa.olhar = Personagem.Lado.FRENTE
	await _espera(0.5)
	fase = Fase.AFASTAR
	_afastar()


## Quem está ao lado tem justamente o que falta aqui.
func _mesa_oposta() -> Array[int]:
	if sala.encaixes.has(Regras.CIRCULO):
		return [Regras.QUADRADO, Regras.VAZIO, Regras.TRIANGULO]
	return [Regras.VAZIO, Regras.CIRCULO, Regras.QUADRADO]


# ------------------------------------------------------------------ afastamento

func _afastar() -> void:
	balao.calar()
	vizinha = _nova_sala(_mesa_oposta(), 118.0, SubViewport.UPDATE_ALWAYS)
	vizinha.pessoa.olhar = Personagem.Lado.COSTAS
	var copias: Array[Sala] = []
	var mesas: Array = [[2, 1, -1], [0, -1, 1], [-1, 2, 1]]
	for i in 3:
		copias.append(_nova_sala(Array(mesas[i], TYPE_INT, "", null), Sala.VAOS[i], SubViewport.UPDATE_ALWAYS))
	await get_tree().process_frame
	await get_tree().process_frame
	await get_tree().process_frame
	var imagens: Array[Texture2D] = []
	for c in copias:
		imagens.append(_congelar(c))
		c.queue_free()
	multidao.preparar(imagens, vizinha.get_texture())
	multidao.modulate.a = 0.0
	multidao.visible = true
	sons.tema_para(Sons.MUDO, 1.2)
	sons.zoom.play()
	_apagar_progresso()
	_conversar_de_longe()
	_suave(sala, "ambiente", 0.6, 3.0)
	_suave(sala, "teto", 0.3, 3.0)
	_suave(sala, "lampiao_forca", 0.5, 3.0)
	_suave(multidao, "modulate:a", 1.0, 3.0)
	_legenda_de_longe()
	var t := raiz.create_tween()
	t.tween_method(_quadro_do_afastamento, 0.0, Afastamento.DURACAO, Afastamento.DURACAO)
	await t.finished
	mundo.visible = false
	await _espera(2.2)  # só o escuro, e silêncio
	letreiro_modo = "fim"
	fase = Fase.FIM
	_suave(self, "letreiro_forca", 1.0, 2.0)


func _legenda_de_longe() -> void:
	await _espera(6.0)
	letreiro_modo = "pensamento"
	_suave(self, "letreiro_forca", 1.0, 0.8)
	await _espera(3.4)
	_suave(self, "letreiro_forca", 0.0, 1.0)


## Um movimento só, do começo ao preto. A escala nunca para de cair.
func _quadro_do_afastamento(t: float) -> void:
	var escala := Afastamento.escala(t)
	mundo.scale = Vector2.ONE * escala
	mundo.position.x = TELA.x * 0.5 - Multidao.VAO.x * 0.5 * escala * Afastamento.entre_as_duas(t)
	if escala < 0.42 and not multidao.parada:
		_fotografar_as_duas()
	quadro.visible = escala > Multidao.SALAS_ATE
	multidao.afastar(escala, Afastamento.claridade(t))
	quadro.modulate = Color.WHITE * Afastamento.claridade(t)


## Daqui em diante as salas só encolhem: fotos com versões menores não chiam e poupam o celular.
func _fotografar_as_duas() -> void:
	quadro.texture = _congelar(sala)
	quadro.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	multidao.parar_vizinha(_congelar(vizinha), 0 if sala.encaixes.has(Regras.CIRCULO) else 1)
	sala.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vizinha.render_target_update_mode = SubViewport.UPDATE_DISABLED


func _nova_sala(mesa: Array[int], x: float, modo: SubViewport.UpdateMode) -> Sala:
	var s := Sala.new()
	s.render_target_update_mode = modo
	raiz.add_child(s)
	s.ambiente = 0.6
	s.teto = 0.32
	s.lampiao = Vector2(215, Sala.CANO_Y + Sala.PENDURADO)
	s.lampiao_forca = 0.5
	s.encaixes = mesa
	s.giros = [0, 1, 0]
	for id in 3:
		s.giro_visto[id] = s.giros[id] * PI * 0.5
		s.pecas[id] = Sala.ENCAIXES[mesa.find(id)] if mesa.has(id) else Sala.BANDEJA[id]
	var m := Regras.metades(3, mesa, s.giros)
	for i in 3:
		s.acesas[i] = true
		s.brilho[i] = Vector2.ONE * 0.86
		s.vista[i] = 1.0
	s.brilho[3] = Vector2(0.9 if m[0] else 0.0, 0.9 if m[1] else 0.0)
	s.vista[3] = 1.0
	s.linhas = 5
	s.pessoa.position = Vector2(x, Personagem.NA_MESA)
	s.pessoa.destino = s.pessoa.position
	s.atualizar(0.016)
	return s


## Tira uma foto da sala e guarda versões menores, para as luzes não chiarem quando ficam pequenas.
func _congelar(s: Sala) -> Texture2D:
	var foto := s.get_texture().get_image()
	if foto == null or foto.is_empty():
		foto = Image.create_empty(8, 8, false, Image.FORMAT_RGBA8)
	foto.generate_mipmaps()
	return ImageTexture.create_from_image(foto)


## Durante o afastamento as duas quartas luzes conversam: cada sala só tem a sua metade.
func _conversar_de_longe() -> void:
	var minha := 0 if sala.encaixes.has(Regras.CIRCULO) else 1
	sala.pessoa.alcancar(Vector2(139, Sala.CANO_Y))
	vizinha.pessoa.alcancar(Vector2(97, Sala.CANO_Y))
	while fase == Fase.AFASTAR and not multidao.parada:
		for k in 2:
			sala.brilho[3][minha] = 1.1
			sala.bater(139.0, false)
			await _espera(0.34)
		await _espera(0.5)
		vizinha.brilho[3][1 - minha] = 1.1
		vizinha.bater(97.0, false)
		var apaga := raiz.create_tween()
		apaga.tween_method(func(v: float) -> void: vizinha.brilho[3][1 - minha] = v, 1.1, 0.12, 0.75)
		await _espera(0.9)


# ------------------------------------------------------------------ papel, progresso e pausa

func _anotar(resultado: Array, de_fora: bool, mesa: Array[int] = []) -> void:
	var linha := {"encaixes": (mesa if de_fora else sala.encaixes).duplicate(), "giros": ([0, 1, 0] if de_fora else sala.giros.duplicate()),
		"luzes": resultado, "outro": de_fora}
	papel.registros.append(linha)
	_papel_riscou()


func _anotar_batidas(grupo: Array[float], de_fora: bool) -> void:
	papel.registros.append({"batidas": grupo.duplicate(), "outro": de_fora})
	_papel_riscou()


func _papel_riscou() -> void:
	if papel.registros.size() > 24:
		papel.registros.pop_front()
	sala.linhas = papel.registros.size()
	sala.papel_novo = 1.0
	sons.tocar("papel")


func _salvar() -> void:
	if fase in [Fase.DORMINDO, Fase.DESPERTAR, Fase.AFASTAR, Fase.FIM] or conversa.etapa == Conversa.Etapa.ENTENDEU:
		return
	var c := ConfigFile.new()
	c.set_value("jogo", "versao", VERSAO)
	c.set_value("jogo", "acesas", sala.acesas)
	c.set_value("jogo", "vista", sala.vista)
	c.set_value("jogo", "encaixes", sala.encaixes)
	c.set_value("jogo", "giros", sala.giros)
	c.set_value("jogo", "lampiao", sala.lampiao)
	c.set_value("jogo", "registros", papel.registros)
	c.set_value("jogo", "tentativas", tentativas)
	c.set_value("jogo", "etapa", conversa.etapa)
	c.set_value("jogo", "ouvidos", conversa.ouvidos)
	c.set_value("jogo", "tentou_quarta", tentou_quarta)
	c.set_value("jogo", "estranhou", estranhou.keys())
	c.save(arquivo)


func _carregar() -> void:
	var c := ConfigFile.new()
	if c.load(arquivo) != OK or c.get_value("jogo", "versao", 0) != VERSAO:
		return
	sala.acesas.assign(c.get_value("jogo", "acesas"))
	sala.vista.assign(c.get_value("jogo", "vista"))
	sala.encaixes.assign(c.get_value("jogo", "encaixes"))
	sala.giros.assign(c.get_value("jogo", "giros"))
	sala.lampiao = c.get_value("jogo", "lampiao")
	papel.registros = c.get_value("jogo", "registros")
	tentativas = c.get_value("jogo", "tentativas")
	conversa.etapa = c.get_value("jogo", "etapa")
	conversa.ouvidos.assign(c.get_value("jogo", "ouvidos"))
	tentou_quarta = c.get_value("jogo", "tentou_quarta")
	for q: String in c.get_value("jogo", "estranhou"):
		estranhou[q] = true
	if sala.lampiao != Sala.LAMPIAO_NA_MESA:  # se o jogo fechou com ele na mão
		sala.lampiao = Vector2(clampf(sala.lampiao.x, 40.0, 230.0), Sala.CANO_Y + Sala.PENDURADO) if sala.lampiao.y < PENDURA else Sala.LAMPIAO_NA_MESA
	sala.linhas = papel.registros.size()
	mexeu_lampiao = true
	mexeu_peca = true
	for id in 3:
		if sala.encaixes.has(id):
			sala.pecas[id] = Sala.ENCAIXES[sala.encaixes.find(id)]


func _apagar_progresso() -> void:
	DirAccess.remove_absolute(arquivo)


func _pausar(sim: bool) -> void:
	if pausado == sim:
		return
	pausado = sim
	if sim and dedo >= 0:
		dedo = -1
		_cancelar()
	get_tree().paused = sim


func _notification(o_que: int) -> void:
	if not is_node_ready() or not is_inside_tree():
		return
	match o_que:
		NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_APPLICATION_PAUSED:
			_salvar()
			_pausar(true)
		NOTIFICATION_APPLICATION_FOCUS_IN, NOTIFICATION_APPLICATION_RESUMED:
			_pausar(false)


# ------------------------------------------------------------------ textos fora do balão

func _desenhar_placa() -> void:
	if placa_forca <= 0.0:
		return
	var fonte := balao.fonte
	var larga := fonte.get_string_size(MISSAO, HORIZONTAL_ALIGNMENT_LEFT, -1, 34).x
	placa.draw_string(fonte, Vector2(270 - larga * 0.5, 178), MISSAO.left(placa_letras), HORIZONTAL_ALIGNMENT_LEFT, -1, 34, Color(1.0, 0.82, 0.55, placa_forca))


func _desenhar_letreiro() -> void:
	if letreiro_forca <= 0.0:
		return
	if letreiro_modo == "pensamento":
		letreiro.draw_rect(Rect2(90, 762, 360, 56), Color(Balao.FUNDO, 0.88 * letreiro_forca))
		_centralizar("Tem alguém aí.", 800, 36, Balao.TINTA)
	else:
		_centralizar("M E T A L E P S I S", 440, 48, Sala.AMBAR)
		_centralizar("Fim do protótipo", 500, 28, Color(Balao.TINTA, 0.7))
		_centralizar("Toque para despertar de novo", 640, 28, Color(Balao.TINTA, 0.5 + 0.3 * sin(relogio * 2.0)))


func _centralizar(texto: String, y: float, tamanho: int, cor: Color) -> void:
	var larga := balao.fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x
	cor.a *= letreiro_forca
	letreiro.draw_string(balao.fonte, Vector2(270 - larga * 0.5, y), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)
