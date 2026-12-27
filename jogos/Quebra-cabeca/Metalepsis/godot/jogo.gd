extends Node2D
## Metalepsis B: do despertar à primeira resposta. Aqui ficam os toques, a ordem dos acontecimentos e o
## progresso. As regras das luzes estão em regras.gd e o desenho em sala.gd.

enum Fase { DORMINDO, DESPERTAR, SALA, QUARTA, ECO, AFASTAR, FIM }

const TELA := Vector2(540, 960)
const MISSAO := "Acenda as quatro luzes."
const ARQUIVO := "user://metalepsis_b.cfg"
const VERSAO := 3

const TOQUE_MAXIMO := 14.0  # até aqui, em unidades da tela, é toque; acima disso, arraste
const IMA := 30.0  # distância, em pixels da sala, para a peça pular para o encaixe
const TEMPO_LUZ := 0.30  # intervalo entre as luzes quando a corrente passa pelo painel
const ESPERA_DA_MAO := 0.35  # o máximo que uma ação espera ele chegar
const TENTATIVAS_POR_PISTA := 3
const PISTAS_MAXIMAS := 3
const PARADO_DEMAIS := 30.0  # parado na quarta luz, ele também acaba pensando em algo
const SEGURAR_TETO := 2.5

const PISTAS: Array = [
	["Tem marcas embaixo das luzes.", "A primeira marca parece uma peça da esteira.", "Uma ponta virada para cima..."],
	["Acendeu só um lado.", "Dois lados. Duas marcas.", "Essa ponta está virada para outro lado."],
	["Uma das marcas está riscada.", "Riscada... como se faltasse.", "Tem coisa sobrando na mesa."]]
## Na quarta luz as pistas seguem a conversa: antes de mandar um papel, depois da resposta, com o pedido e com a troca.
const PISTAS_QUARTA: Dictionary = {
	"antes": ["Essa outra peça não está aqui.", "Já vi esse desenho num papel.", "O papel veio pela esteira. E se eu mandar um meu?"],
	"depois": ["Ele leu o meu papel.", "Copiou a minha mesa. Mais uma peça.", "Quem tem essa peça?"],
	"pedido": ["Uma peça cheia. Uma vazia. Setas.", "Ele tem uma. Falta outra para ele.", "Ele quer a redonda."],
	"troca": ["Essa marca está no vidro.", "É a peça que faltava.", "Ela cabe na mesa."]}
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
var pista_etapa := ""
var lados_vistos: Dictionary[int, bool] = {}
var conversa := Conversa.new()
var esteira := Esteira.new()
var bilhete := {}  # o papel que está na mão
var bilhete_em := Vector2.ZERO
var tentou_quarta := false
var tenho: Array[bool] = [true, true, true, false]  # a cruz é de outra sala
var mandada := -1  # peça que o jogador pôs na esteira durante a quarta luz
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
	esteira.saiu.connect(_saiu)
	esteira.entrou.connect(_entrou)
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
			alvo_vista = 1.0 - clampf((absf(sala.lampiao.x - Sala.LUZES[i].x) - 18.0) / 22.0, 0.0, 1.0) if sala.lampiao.y < 240.0 else 0.0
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
	_rodar_esteira(delta)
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
			onde = sala.pecas[0] if sala.pecas[0].x > 30.0 else Vector2.ZERO
		elif tentativas == 0:
			onde = sala.pega_da_alavanca()
	elif fase == Fase.QUARTA and _etapa_da_pista() == "antes" and pista_nivel == PISTAS_MAXIMAS and dedo < 0 and parado > 7.0:
		onde = Sala.MAQUINA + Vector2(0, 14)
	if onde == Vector2.ZERO:
		sala.convite_forca = move_toward(sala.convite_forca, 0.0, delta * 3.0)
	else:
		sala.convite = onde
		sala.convite_forca = maxf(0.0, sin((parado - 7.0) * 2.6)) if fmod(parado - 7.0, 4.8) < 1.21 else 0.0


func _vigiar_silencio() -> void:
	if fase != Fase.QUARTA or executando or bloqueado or dedo >= 0 or papel.esta_aberto() or parado < PARADO_DEMAIS:
		return
	parado = 0.0
	_dar_pista()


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
	var zonas: Array = [["lampiao", -1, sala.lampiao + Vector2(0, -3), Vector2(22, 22)], ["alavanca", -1, Sala.ALAVANCA + Vector2(4, 2), Vector2(24, 32)],
		["papel", -1, Sala.MAQUINA + Vector2(-3, 6), Vector2(24, 26)], ["teto", -1, Sala.TETO, Vector2(34, 21)]]
	for i in 4:
		zonas.append(["peca", i, sala.pecas[i], Vector2(21, 21)])
	for k in esteira.itens.size():
		if esteira.itens[k].tipo == "bilhete" and esteira.a_vista(esteira.itens[k]):
			zonas.append(["bilhete", k, Vector2(esteira.itens[k].x, Sala.ESTEIRA_Y), Vector2(21, 21)])
	for i in 4:
		zonas.append(["luz", i, Sala.LUZES[i] + Vector2(0, 14), Vector2(27, 36)])
	var melhor: Array = ["chao", -1]
	var menor := 1.0
	for z: Array in zonas:
		var d: Vector2 = ((s - z[2]) / z[3]).abs()
		if maxf(d.x, d.y) <= menor:
			menor = maxf(d.x, d.y)
			melhor = [z[0], z[1]]
	# Ele fica na frente da esteira: só recebe o toque quando não há nenhum objeto ali
	var nele: Vector2 = (s - sala.pessoa.position - Vector2(0, -44)).abs()
	if melhor[0] == "chao" and maxf(nele.x, nele.y) <= 21.0:
		melhor = ["pessoa", -1]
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
			_tirar_da_esteira(alvo_peca)
			sons.tocar("pegar")
			sala.pessoa.alcancar(sala.pecas[alvo_peca])
		"lampiao":
			sons.tocar("lampiao", -4.0)
			sala.pessoa.alcancar(sala.lampiao + Vector2(0, 8))
		"bilhete":
			sala.pessoa.alcancar(Vector2(esteira.itens[alvo_peca].x, Sala.ESTEIRA_Y))
		"alavanca":
			sala.pessoa.alcancar(sala.pega_da_alavanca())
		"teto":
			teto_antes = sala.teto
	_olhar_para(p.x * 0.5, alvo)


func _olhar_para(x: float, coisa: String) -> void:
	if sala.pessoa.deitado > 0.1 or not (coisa in ["luz", "papel", "chao"]) or fase == Fase.DESPERTAR:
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
			sala.pecas[alvo_peca] = (s + Vector2(0, -12)).clamp(Vector2(40, 238), Vector2(230, 326))
			sala.pessoa.alcancar(sala.pecas[alvo_peca])
			if sala.encaixes.has(alvo_peca):  # sair do encaixe vale na hora, até no meio da corrente
				sala.encaixes[sala.encaixes.find(alvo_peca)] = Regras.VAZIO
		"papel":
			_rasgar_papel(s)
		"lampiao":
			mexeu_lampiao = true
			sala.lampiao = (s + Vector2(0, -16)).clamp(Vector2(40, Sala.TRILHO_Y + Sala.PENDURADO), Vector2(230, 400))
			sala.pessoa.alcancar(sala.lampiao + Vector2(0, 8))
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
		"bilhete":
			sala.pessoa.soltar()
			_ler_bilhete(alvo_peca)
		"alavanca":
			_puxar()
		"papel":
			if not bilhete.is_empty():
				_soltar_bilhete()
			elif not arrastou and not bloqueado:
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
		_pendurar_lampiao()
	elif alvo == "teto":
		sala.teto = teto_antes
	bilhete = {}
	sala.pessoa.soltar()
	alvo = ""
	segurando_teto = 0.0


## O lampião só fica no trilho da parede, acima da esteira.
func _soltar_lampiao() -> void:
	if arrastou:
		_pendurar_lampiao()
		sons.tocar("encaixar", -6.0)
	sala.pessoa.soltar()


func _pendurar_lampiao() -> void:
	if mexeu_lampiao:
		_suave(sala, "lampiao", Vector2(sala.lampiao.x, Sala.TRILHO_Y + Sala.PENDURADO), 0.14).set_ease(Tween.EASE_OUT)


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
		if not sala.encaixes.has(id):
			_na_esteira(id)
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
		_na_esteira(id)
		if fase == Fase.QUARTA:
			mandada = id
		sons.tocar("soltar")


## Peça que não está num encaixe nem na mão anda na esteira.
func _na_esteira(id: int) -> void:
	var item := {"tipo": "peca", "id": id, "de": sala.pecas[id], "chega": 0.0}
	esteira.pousar(item, sala.pecas[id].x)


func _tirar_da_esteira(id: int) -> void:
	var item := esteira.da_peca(id)
	if not item.is_empty():
		esteira.tirar(item)


func _por(id: int, encaixe: int) -> void:
	var antiga := sala.encaixes[encaixe]
	if sala.encaixes.has(id):
		sala.encaixes[sala.encaixes.find(id)] = Regras.VAZIO
	_tirar_da_esteira(id)
	sala.encaixes[encaixe] = id
	sala.pecas[id] = Sala.ENCAIXES[encaixe]
	if antiga >= 0 and antiga != id:
		_na_esteira(antiga)


func _tocar_folha(p: Vector2) -> void:
	if arrastou:
		return
	var i := papel.linha_em(p)
	if i < 0 and papel.avulso.is_empty() and papel.FOLHA.has_point(p):
		return
	if i >= 0 and papel.ultimos()[i].has("pedido"):  # um pedido não monta mesa
		return
	var solto := papel.avulso
	papel.mostrar(false)
	sons.tocar("papel", 4.0)
	if not solto.is_empty():
		_depois_de_ler(solto)
	if i < 0 or bloqueado:
		return
	_refazer_mesa(papel.ultimos()[i])


## Refaz a mesa de uma linha do papel, com as peças que existem nesta sala.
func _refazer_mesa(r: Dictionary) -> void:
	for id: int in sala.encaixes.duplicate():
		if id >= 0:
			sala.encaixes[sala.encaixes.find(id)] = Regras.VAZIO
			_na_esteira(id)
	for k in 3:
		var id: int = r.encaixes[k]
		if id >= 0 and tenho[id]:
			_por(id, k)
			sala.giros[id] = r.giros[id]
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
	if tentativas > 0:  # voltou no meio da partida
		_suave(sala, "ambiente", 0.62, 1.5)
		_suave(sala, "teto", _teto_da_fase(), 1.5)
		sala.pessoa.deitado = 0.0
		sala.pessoa.position = Vector2(Sala.VAOS[1], Personagem.NA_MESA)
		sala.pessoa.destino = sala.pessoa.position
		fase = Fase.QUARTA if _quantas_acesas() == 3 else Fase.SALA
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
	sala.pessoa.destino = Vector2(Sala.VAOS[1], Personagem.NA_MESA)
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
	for id in 3:
		if esteira.da_peca(id).is_empty() and not sala.encaixes.has(id):
			esteira.mandar({"tipo": "peca", "id": id}, 0.1 + id * 1.4)
	await _espera(5.0)
	_suave(self, "placa_forca", 0.0, 2.5)


func _teto_da_fase() -> float:
	return 0.16 + 0.05 * _quantas_acesas()


func _quantas_acesas() -> int:
	return sala.acesas.count(true)


# ------------------------------------------------------------------ uma tentativa

func _puxar() -> void:
	if executando or bloqueado or not (fase in [Fase.SALA, Fase.QUARTA]):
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
## Sem nenhuma das duas peças, os dois lados tentam e falham: nunca fica sem reação.
func _manter_quarta() -> void:
	var m := Regras.metades(3, sala.encaixes, sala.giros)
	var lado := 0 if m[0] else (1 if m[1] else 2)
	if lado != quarta_lado:
		quarta_lado = lado
		var alto := fase == Fase.QUARTA
		sons.tocar(["luz4a", "luz4b", "trava"][lado], 0.0 if alto else -10.0)
		if alto and lado < 2 and not lados_vistos.has(lado):
			lados_vistos[lado] = true
			sem_progresso = -1  # ver um lado novo é progresso; esta tentativa não conta contra
	var forca := 1.0 if fase != Fase.SALA else 0.6
	var tremula := forca * (0.88 + 0.12 * sin(relogio * 38.0))
	if lado == 2:
		var fraca := 0.22 * forca * float(fmod(relogio, 0.16) < 0.07)
		sala.brilho[3] = Vector2(fraca, fraca)
	else:
		sala.brilho[3] = Vector2(tremula if lado == 0 else 0.03, tremula if lado == 1 else 0.03)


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
	if _quantas_acesas() == 1:
		conversa.etapa = Conversa.Etapa.RISCO
	elif _quantas_acesas() == 2:
		conversa.etapa = Conversa.Etapa.PAPEL
		esteira.mandar(_bilhete_de_fora(Conversa.papel_de_fora([-1, Regras.CRUZ, -1] as Array[int])), 4.0)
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
		if fase != Fase.QUARTA:
			pista_nivel = mini(PISTAS_MAXIMAS, pista_nivel + 1)
		parado = 0.0
		_dar_pista()


func _dar_pista() -> void:
	sala.pessoa.olhar = Personagem.Lado.FRENTE
	if fase == Fase.QUARTA:
		if pista_etapa != _etapa_da_pista():
			pista_etapa = _etapa_da_pista()
			pista_nivel = 0
		pista_nivel = mini(PISTAS_MAXIMAS, pista_nivel + 1)
		balao.pensar(PISTAS_QUARTA[pista_etapa][pista_nivel - 1])
	else:
		balao.pensar(PISTAS[pista_de][pista_nivel - 1])
	sala.aviso_marca[_luz_da_vez()] = 1.0
	sala.vista[_luz_da_vez()] = maxf(sala.vista[_luz_da_vez()], 0.6)


## Em que ponto da conversa a pista deve ajudar.
func _etapa_da_pista() -> String:
	match conversa.etapa:
		Conversa.Etapa.ECO:
			return "depois"
		Conversa.Etapa.PEDIDO:
			return "pedido"
		Conversa.Etapa.TROCA:
			return "troca"
	return "antes"


# ------------------------------------------------------------------ a esteira e o depósito

func _rodar_esteira(delta: float) -> void:
	var anda := fase in [Fase.SALA, Fase.QUARTA] and not papel.esta_aberto() \
		and not (alvo in ["peca", "bilhete"]) and bilhete.is_empty()  # nada foge do dedo
	if anda:
		esteira.andar(delta)
		sala.rolou += Esteira.VELOCIDADE * delta
	sons.esteira(anda, delta)
	for id in 4:
		if id != sala.segurada and not sala.encaixes.has(id):
			sala.pecas[id] = Sala.FORA
	sala.bilhetes.clear()
	for item in esteira.itens:
		if not esteira.a_vista(item):
			continue
		var p := Vector2(item.x, Sala.ESTEIRA_Y)
		if item.get("chega", 1.0) < 1.0:
			item.chega = minf(1.0, item.chega + delta * 6.0)
			p = (item.de as Vector2).lerp(p, item.chega)
		if item.tipo == "peca":
			sala.pecas[item.id] = p
		else:
			sala.bilhetes.append(p)
	sala.bilhete_na_mao = not bilhete.is_empty()
	if sala.bilhete_na_mao:
		sala.bilhetes.append(bilhete_em)


func _pensar_uma_vez(qual: String) -> bool:
	if estranhou.has(qual):
		return false
	estranhou[qual] = true
	balao.pensar(qual)
	return true


func _bilhete_de_fora(linha: Dictionary) -> Dictionary:
	return {"tipo": "bilhete", "linha": linha, "meu": false}


## Algo atravessou a boca da direita e está no depósito.
func _saiu(item: Dictionary) -> void:
	sons.tocar("tiras", -8.0)
	if item.tipo == "bilhete":
		if item.meu and fase == Fase.QUARTA and tentou_quarta:
			esteira.tirar(item)
			_chegou_papel_la(item.linha)
		return
	if conversa.etapa >= Conversa.Etapa.RISCO and not sala.riscada.slice(0, 3).has(true):
		sala.riscada[item.id] = true  # alguém a segurou
		item["riscou"] = true
	if conversa.etapa == Conversa.Etapa.PEDIDO:
		if item.id == Regras.CIRCULO:
			esteira.tirar(item)
			tenho[Regras.CIRCULO] = false
			tenho[Regras.CRUZ] = true
			conversa.etapa = Conversa.Etapa.TROCA
			sem_progresso = 0
			esteira.mandar({"tipo": "peca", "id": Regras.CRUZ, "nova": true}, 4.5)
		elif item.id == mandada:
			item["recusada"] = true
	if item.id == mandada:
		mandada = -1
	_salvar()


func _entrou(item: Dictionary) -> void:
	sons.tocar("tiras", -8.0)
	if item.get("riscou", false):
		item.erase("riscou")
		sons.tocar("risco", -4.0)
		_estranhar("Esse risco não estava aí.")
	elif item.get("recusada", false):
		item.erase("recusada")
		_estranhar("Voltou. Não era essa.", true)
		_contar(false)
	elif item.get("nova", false):
		item.erase("nova")
		_chegou_de_fora()
		_estranhar("Essa peça não é minha.")
	elif item.tipo == "bilhete" and not item.meu and not item.has("visto"):
		item["visto"] = true
		if conversa.etapa >= Conversa.Etapa.ECO:
			_chegou_de_fora()
		_estranhar("Um papel. Saiu da minha máquina?")


## A tela falha e o segundo instrumento toca: é a única marca de que veio de outro lugar.
func _chegou_de_fora() -> void:
	sala.falha = 1.0
	sala.outro = Vector2(0.0, 0.9)
	sons.tocar("outro_b", -3.0)


## Espera a coisa sair de trás da parede antes de comentar.
func _estranhar(frase: String, sempre: bool = false) -> void:
	await _espera(1.3)
	if fase in [Fase.SALA, Fase.QUARTA] and not executando:
		sala.pessoa.olhar = Personagem.Lado.COSTAS
		if sempre:
			balao.pensar(frase)
		else:
			_pensar_uma_vez(frase)


## Puxar o papel da máquina rasga uma cópia da última tentativa, que pode ir para a esteira.
func _rasgar_papel(s: Vector2) -> void:
	if bilhete.is_empty():
		var minhas := papel.registros.filter(func(r: Dictionary) -> bool: return not r.get("outro", false))
		if minhas.is_empty() or bloqueado:
			return
		bilhete = {"tipo": "bilhete", "linha": (minhas[-1] as Dictionary).duplicate(true), "meu": true}
		sons.tocar("papel", 4.0)
	bilhete_em = (s + Vector2(0, -12)).clamp(Vector2(40, 238), Vector2(230, 326))
	sala.pessoa.alcancar(bilhete_em)


func _soltar_bilhete() -> void:
	sala.pessoa.soltar()
	if bilhete_em.y < 288.0:
		bilhete["de"] = bilhete_em
		bilhete["chega"] = 0.0
		esteira.pousar(bilhete, bilhete_em.x)
		sons.tocar("soltar")
	else:
		sons.tocar("papel")
	bilhete = {}


func _ler_bilhete(qual: int) -> void:
	if qual >= esteira.itens.size() or bloqueado:
		return
	var item := esteira.itens[qual]
	esteira.tirar(item)
	sons.tocar("papel", 4.0)
	if not item.meu:  # o próprio papel só volta para a mão
		papel.mostrar(true, item.linha)


## Papel de outra sala fica guardado junto com as tentativas daqui.
func _depois_de_ler(linha: Dictionary) -> void:
	papel.registros.append(linha)
	_papel_riscou()
	if linha.has("pedido"):
		conversa.etapa = maxi(conversa.etapa, Conversa.Etapa.PEDIDO) as Conversa.Etapa
		sem_progresso = 0
		balao.pensar("Isso é um pedido.")
	elif linha.has("falta"):  # só a resposta traz isso; o primeiro papel pode ser lido bem depois
		if _pensar_uma_vez("É a minha mesa. Com uma peça a mais."):
			esteira.mandar(_bilhete_de_fora(Conversa.pedido()), 9.0)
		else:
			balao.pensar("Mudei o papel. Mudou a resposta.")
	else:
		_pensar_uma_vez("Eu nunca montei essa mesa.")
	_salvar()


## O papel do jogador foi lido lá. Quem está do outro lado responde com a mesma mesa, mais a peça que falta aqui.
func _chegou_papel_la(linha: Dictionary) -> void:
	if conversa.etapa < Conversa.Etapa.ECO:
		conversa.etapa = Conversa.Etapa.ECO
		sem_progresso = 0
		sons.tema_para(-13.0, 3.0)
	esteira.mandar(_bilhete_de_fora(Conversa.copiar(linha)), 3.5)
	_salvar()


func _avaliar_quarta() -> void:
	tentou_quarta = true
	var progresso := sem_progresso < 0
	if progresso:
		sem_progresso = 0
	if quarta_lado == 1:
		_primeira_resposta()
		return
	if quarta_lado == 0 and progresso:
		_pensar_uma_vez("Só um lado. Falta a outra peça.")
	_contar(progresso)


## A cruz acendeu o lado dela, e o lado da redonda apagou: a redonda está com o outro.
func _primeira_resposta() -> void:
	bloqueado = true
	conversa.etapa = Conversa.Etapa.FIM
	papel.mostrar(false)
	if alvo != "":
		_cancelar()
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.brilho[3] = Vector2(0.0, 0.9)
	balao.pensar("Agora falta a que eu mandei.")
	await _espera(3.0)
	sala.falha = 1.0
	sala.outro = Vector2(1.1, 0.0)  # por um instante, a luz do outro aparece no vidro daqui
	sons.tocar("outro_a", 0.0)
	await _espera(1.6)
	sala.pessoa.olhar = Personagem.Lado.FRENTE
	balao.pensar("Ele tem a mesma luz que eu.", 2.8)
	await _espera(3.0)
	fase = Fase.AFASTAR
	_afastar()


## Quem está ao lado tem justamente o que falta aqui.
func _mesa_oposta() -> Array[int]:
	return [Regras.VAZIO, Regras.CIRCULO, Regras.QUADRADO]


# ------------------------------------------------------------------ afastamento

func _afastar() -> void:
	balao.calar()
	vizinha = _nova_sala(_mesa_oposta(), Sala.VAOS[1], SubViewport.UPDATE_ALWAYS)
	vizinha.pessoa.olhar = Personagem.Lado.COSTAS
	var copias: Array[Sala] = []
	var mesas: Array = [[2, 1, -1], [0, -1, 3], [-1, 3, 1]]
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
	var olhar := Vector2(Multidao.VAO.x * 0.5, 0.0) * Afastamento.entre_as_duas(t) + Multidao.CENTRO * Afastamento.para_o_centro(t)
	mundo.position = TELA * 0.5 - olhar * escala
	if escala < 0.42 and not multidao.parada:
		_fotografar_as_duas()
	quadro.visible = escala > Multidao.SALAS_ATE
	multidao.afastar(escala, Afastamento.claridade(t))
	quadro.modulate = Color.WHITE * Afastamento.claridade(t)


## Daqui em diante as salas só encolhem: fotos com versões menores não chiam e poupam o celular.
func _fotografar_as_duas() -> void:
	quadro.texture = _congelar(sala)
	quadro.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	multidao.parar_vizinha(_congelar(vizinha), 1)
	sala.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vizinha.render_target_update_mode = SubViewport.UPDATE_DISABLED


func _nova_sala(mesa: Array[int], x: float, modo: SubViewport.UpdateMode) -> Sala:
	var s := Sala.new()
	s.render_target_update_mode = modo
	raiz.add_child(s)
	s.ambiente = 0.6
	s.teto = 0.32
	s.lampiao = Vector2(215, Sala.TRILHO_Y + Sala.PENDURADO)
	s.lampiao_forca = 0.5
	s.encaixes = mesa
	s.giros = [0, 1, 0, 0]
	for id in 4:
		s.giro_visto[id] = s.giros[id] * PI * 0.5
		s.pecas[id] = Sala.ENCAIXES[mesa.find(id)] if mesa.has(id) else (Vector2(60 + id * 52, Sala.ESTEIRA_Y) if id < 3 and not (id == 2 and mesa.has(3)) else Sala.FORA)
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
	while fase == Fase.AFASTAR and not multidao.parada:
		sala.brilho[3] = Vector2(0.0, 1.1)
		await _espera(0.9)
		vizinha.brilho[3] = Vector2(1.1, 0.0)
		var apaga := raiz.create_tween()
		apaga.tween_method(func(v: float) -> void: vizinha.brilho[3] = Vector2(v, 0.0), 1.1, 0.12, 0.8)
		await _espera(0.9)


# ------------------------------------------------------------------ papel, progresso e pausa

func _anotar(resultado: Array, de_fora: bool, mesa: Array[int] = []) -> void:
	var linha := {"encaixes": (mesa if de_fora else sala.encaixes).duplicate(), "giros": ([0, 1, 0] if de_fora else sala.giros.duplicate()),
		"luzes": resultado, "outro": de_fora}
	papel.registros.append(linha)
	_papel_riscou()


func _papel_riscou() -> void:
	if papel.registros.size() > 24:
		papel.registros.pop_front()
	sala.linhas = papel.registros.size()
	sala.papel_novo = 1.0
	sons.tocar("papel")


func _salvar() -> void:
	if fase in [Fase.DORMINDO, Fase.DESPERTAR, Fase.AFASTAR, Fase.FIM] or conversa.etapa == Conversa.Etapa.FIM:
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
	c.set_value("jogo", "tenho", tenho)
	c.set_value("jogo", "riscada", sala.riscada)
	c.set_value("jogo", "esteira", esteira.itens.map(func(i: Dictionary) -> Dictionary: return i.duplicate(true)))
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
	tenho.assign(c.get_value("jogo", "tenho"))
	sala.riscada.assign(c.get_value("jogo", "riscada"))
	esteira.itens.assign(c.get_value("jogo", "esteira"))
	tentou_quarta = c.get_value("jogo", "tentou_quarta")
	for q: String in c.get_value("jogo", "estranhou"):
		estranhou[q] = true
	sala.lampiao = Vector2(clampf(sala.lampiao.x, 40.0, 230.0), Sala.TRILHO_Y + Sala.PENDURADO)
	sala.linhas = papel.registros.size()
	mexeu_lampiao = true
	mexeu_peca = true
	for id in 4:
		if sala.encaixes.has(id):
			sala.pecas[id] = Sala.ENCAIXES[sala.encaixes.find(id)]
		elif tenho[id] and esteira.da_peca(id).is_empty():  # estava na mão quando o jogo fechou
			esteira.pousar({"tipo": "peca", "id": id}, 60.0 + id * 40.0)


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
