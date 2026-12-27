extends Node2D
## Metalepsis B: capítulos 1 e 2. Aqui ficam os toques, a ordem dos acontecimentos e o
## progresso. As regras das luzes estão em regras.gd e capitulo2.gd, e o desenho em sala.gd.

enum Fase { DORMINDO, DESPERTAR, SALA, QUARTA, ECO, AFASTAR, FIM }

const TELA := Vector2(540, 960)
const MISSAO := "Acenda as quatro luzes."
const ARQUIVO := "user://metalepsis_b.cfg"
const VERSAO := 5

const TOQUE_MAXIMO := 14.0  # até aqui, em unidades da tela, é toque; acima disso, arraste
const IMA := 30.0  # distância, em pixels da sala, para a peça pular para o encaixe
const TEMPO_LUZ := 0.30  # intervalo entre as luzes quando a corrente passa pelo painel
const ESPERA_DA_MAO := 0.35  # o máximo que uma ação espera ele chegar
const TENTATIVAS_POR_PISTA := 3
const PISTAS_MAXIMAS := 3
const PARADO_DEMAIS := 30.0  # parado na quarta luz, ele também acaba pensando em algo
const SEGURAR_TETO := 2.5

const PISTAS: Array = [
	["O que eu monto aparece lá em cima.", "Uma peça dentro da outra. E uma marca igual.", "A peça mais perto da alavanca fica por fora."],
	["Arrumei um lado e o outro mudou.", "Girei a de fora e as de dentro giraram junto.", "Primeiro acerto a de fora. Depois, as de dentro."],
	["São duas marcas, na mesma linha.", "Um lado só acende depois.", "Uma. E logo em seguida, a outra."]]
## Depois que alguém se mete no meio, a dúvida da terceira luz é outra.
const PISTAS_INTRUSO: Array[String] = ["No meu papel, uma veio logo depois da outra.", "Na tela tem uma no meio das duas.", "Aquela eu não fiz. E se eu tentar de novo?"]
## Na quarta luz as pistas seguem a conversa.
const PISTAS_QUARTA: Dictionary = {
	Conversa.Etapa.ECO: ["Falta um pedaço dessa marca.", "Eu faço uma, aparecem duas.", "Tem alguém repetindo o que eu faço."],
	Conversa.Etapa.PERGUNTA: ["Agora ele insiste sempre na mesma.", "Ele me imitou. E eu?", "Vou fazer uma igual à dele."],
	Conversa.Etapa.CONTATO: ["Um lado acende quando ele escreve.", "O outro lado é a marca que eu enxergo.", "Se eu escrever a minha, ele escreve a dele."]}
const LEU_O_PAPEL := "É a minha letra. Mas eu não fiz isso."
const CONQUISTAS: Array[String] = ["Uma.", "Duas. Para quem?", "Três. Falta uma.", ""]

var fase := Fase.DORMINDO
var capitulo := 1
var de_novo := Capitulo2.new()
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
var pista_etapa := -1
var lados_vistos: Dictionary[int, bool] = {}
var conversa := Conversa.new()
var memoria := Memoria.new()
var calado := 0.0  # tempo desde o último rastro, de quem quer que seja
var resposta: Array[Vector2i] = []  # o que o outro está para escrever
var resposta_em := 0.0
var alheio_em := 0.0
var pisca_em := 14.0
var segura_luz: Array[float] = [0.0, 0.0, 0.0, 0.0]
var falhou_quarta := 0.0
var estranhou: Dictionary[String, bool] = {}  # pensamentos que só aparecem uma vez
var mexeu_peca := false
var luminaria := true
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
	memoria.sala = sala
	memoria.position = -TELA * 0.5
	mundo.add_child(memoria)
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
		if fase in [Fase.SALA, Fase.QUARTA] and placa_forca < 0.6 and i <= _quantas_acesas():  # uma marca de cada vez
			alvo_vista = 1.0
		if alvo_vista > sala.vista[i]:
			sala.vista[i] = move_toward(sala.vista[i], alvo_vista, delta * 0.9)
		sala.aviso_marca[i] = move_toward(sala.aviso_marca[i], 0.0, delta * 0.35)
		segura_luz[i] = maxf(0.0, segura_luz[i] - delta)
		if segura_luz[i] <= 0.0:
			var repouso := Vector2.ONE * 0.86 if sala.acesas[i] else Vector2.ZERO
			sala.brilho[i] = sala.brilho[i].lerp(repouso, minf(1.0, delta * 3.2))
	sala.papel_novo = move_toward(sala.papel_novo, 0.0, delta * 2.0)
	if falhou_quarta > 0.0:  # nenhum lado pegou: os dois tentam e falham
		falhou_quarta -= delta
		sala.brilho[3] = Vector2.ONE * (0.24 if fmod(relogio, 0.16) < 0.07 else 0.0)
	_convidar(delta)
	_guardar_pecas(delta)
	_o_outro(delta)
	_vigiar_silencio()
	_segurar_teto(delta)
	sala.atualizar(delta)
	var tela_ligada := fase in [Fase.SALA, Fase.QUARTA, Fase.AFASTAR] or (capitulo == 2 and fase == Fase.ECO)
	memoria.forca = move_toward(memoria.forca, (1.0 - placa_forca) if tela_ligada else 0.0, delta * 1.4)
	memoria.atualizar(delta)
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
		if capitulo == 2 and tentativas == 0 and not estranhou.has(LEU_O_PAPEL):
			onde = Sala.MAQUINA + Vector2(0, 12)
		elif not mexeu_peca:
			onde = sala.pecas[Regras.TRIANGULO]
		elif tentativas == 0:
			onde = sala.pega_da_alavanca()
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
	var zonas: Array = [["lampiao", -1, Sala.LUMINARIA + Vector2(0, -4), Vector2(22, 22)], ["alavanca", -1, Sala.ALAVANCA + Vector2(4, 2), Vector2(24, 32)],
		["papel", -1, Sala.MAQUINA + Vector2(-3, 6), Vector2(24, 26)], ["teto", -1, Sala.TETO, Vector2(34, 21)]]
	for i in Regras.PECAS:
		zonas.append(["peca", i, sala.pecas[i], Vector2(21, 21)])
	if sala.na_mao >= 0:  # com uma peça na mão, tocar num encaixe vazio a coloca ali
		for k in 3:
			if sala.encaixes[k] == Regras.VAZIO:
				zonas.append(["encaixe", k, Sala.ENCAIXES[k], Vector2(21, 21)])
	for i in 4:
		zonas.append(["luz", i, Sala.LUZES[i] + Vector2(0, 14), Vector2(27, 36)])
	var melhor: Array = ["chao", -1]
	var menor := 1.0
	for z: Array in zonas:
		var d: Vector2 = ((s - z[2]) / z[3]).abs()
		if maxf(d.x, d.y) <= menor:
			menor = maxf(d.x, d.y)
			melhor = [z[0], z[1]]
	# Ele fica na frente da estante: só recebe o toque quando não há nenhum objeto ali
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
	if fase == Fase.DESPERTAR:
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
			sala.pessoa.alcancar(Sala.LUMINARIA + Vector2(0, 8))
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
			_largar_a_outra()
			sala.pecas[alvo_peca] = (s + Vector2(0, -12)).clamp(Vector2(40, 238), Vector2(230, 326))
			sala.pessoa.alcancar(sala.pecas[alvo_peca])
			if sala.encaixes.has(alvo_peca):  # sair do encaixe vale na hora, até no meio da corrente
				sala.encaixes[sala.encaixes.find(alvo_peca)] = Regras.VAZIO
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
			if arrastou:
				sala.pessoa.soltar()
			else:
				_tocar_na_luminaria()
		"encaixe":
			if not arrastou and not bloqueado:
				_pousar_a_da_mao(alvo_peca)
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
	elif alvo == "teto":
		sala.teto = teto_antes
	sala.pessoa.soltar()
	alvo = ""
	segurando_teto = 0.0


## Um toque liga e desliga. No escuro, o vidro da tela mostra o que já foi apagado dele.
func _tocar_na_luminaria() -> void:
	sala.pessoa.alcancar(Sala.LUMINARIA + Vector2(0, 8), 0.2)
	sons.tocar("lampiao", -4.0)
	_acender_a_luminaria(not luminaria)
	if not luminaria:
		if capitulo == 1 and memoria.rastros.size() < Memoria.CABEM:
			_estranhar("Já tinha coisa escrita aqui.")
		elif capitulo == 2 and _quantas_acesas() == 0:
			_estranhar("Apagaram. Mas ainda está aqui.")
		elif memoria.na_hora and memoria.tem_figura_dele():
			_estranhar("Ele está escrevendo no escuro.")


func _acender_a_luminaria(sim: bool) -> void:
	luminaria = sim
	_suave(sala, "apagado", 0.0 if sim else 1.0, 0.28)


func _soltar_peca() -> void:
	var id := alvo_peca
	sala.segurada = -1
	sala.pessoa.soltar()
	if not arrastou:
		mexeu_peca = true
		if not Regras.gira(id):  # quadrado e redonda ficam iguais de qualquer lado
			sons.tocar("soltar")
			return
		for junto in Regras.giram_juntas(id, sala.encaixes):
			sala.giros[junto] = (sala.giros[junto] + 1) % 4
			if sala.giros[junto] == 0:
				sala.giro_visto[junto] -= TAU
			if junto != id:  # o eixo entre os encaixes acende: foi a de fora que girou esta
				for k in range(sala.encaixes.find(junto), sala.encaixes.find(id)):
					sala.elo[k] = 1.0
		sons.tocar("girar")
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
		var estava := sala.encaixes[perto]
		_por(id, perto)
		if estava >= 0 and estava != id:
			sala.na_mao = estava  # a que sobrou fica com ele
		sala.pessoa.alcancar(Sala.ENCAIXES[perto], 0.2)
		sons.tocar("encaixar")
	else:
		sons.tocar("soltar")


## A peça que sobrou está na mão dele até ser posta em algum lugar. Pegar outra devolve esta à estante.
func _largar_a_outra() -> void:
	if sala.na_mao >= 0:
		sala.na_mao = -1


func _pousar_a_da_mao(encaixe: int) -> void:
	var id := sala.na_mao
	if id < 0:
		return
	sala.na_mao = -1
	_por(id, encaixe)
	sala.pessoa.alcancar(Sala.ENCAIXES[encaixe], 0.2)
	sons.tocar("encaixar")


## Peça que não está num encaixe nem com ele volta sozinha para o lugar dela na estante.
func _guardar_pecas(delta: float) -> void:
	for id in Regras.PECAS:
		if id == sala.na_mao and id != sala.segurada:
			sala.pecas[id] = sala.pecas[id].lerp(sala.pessoa.mao_livre(), minf(1.0, delta * 22.0))
		elif id != sala.segurada and not sala.encaixes.has(id):
			sala.pecas[id] = sala.pecas[id].move_toward(Sala.ESTANTE[id], delta * 620.0)


func _por(id: int, encaixe: int) -> void:
	if sala.encaixes.has(id):
		sala.encaixes[sala.encaixes.find(id)] = Regras.VAZIO
	sala.encaixes[encaixe] = id
	sala.pecas[id] = Sala.ENCAIXES[encaixe]


func _tocar_folha(p: Vector2) -> void:
	if arrastou:
		return
	var i := papel.linha_em(p)
	if i < 0 and papel.FOLHA.has_point(p):
		return
	papel.mostrar(false)
	sons.tocar("papel", 4.0)
	if capitulo == 2:
		_estranhar(LEU_O_PAPEL)
	if i >= 0 and not bloqueado:
		_refazer_mesa(papel.ultimos()[i])


## Refaz a mesa de uma linha do papel.
func _refazer_mesa(r: Dictionary) -> void:
	_largar_a_outra()
	sala.encaixes.fill(Regras.VAZIO)
	for k in 3:
		var id: int = r.encaixes[k]
		if id >= 0:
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
	placa_letras = 0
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
	await _espera(5.0 if capitulo == 1 else 2.5)
	_suave(self, "placa_forca", 0.0, 2.5)
	if capitulo == 2:
		await _espera(1.5)
		_estranhar("Tem um papel na máquina.")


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
	var figura := Regras.figura(sala.encaixes, sala.giros)
	var mesa := {"encaixes": sala.encaixes.duplicate(), "giros": sala.giros.duplicate()}
	resposta = []  # quem puxa de novo não espera o outro
	var roubado := capitulo == 1 and conversa.vai_intrometer(memoria.ultima(), figura)
	if roubado:
		conversa.intrometeu = true
		_escrever_de_fora(Conversa.INTRUSO)
		await _espera(1.1)
	var antes := memoria.topo()
	var no_escuro := sala.apagado > 0.5
	var por_baixo := no_escuro and memoria.tem_figura_dele()
	_escrever(figura, true)
	if memoria.na_hora:  # escrever com a luz acesa desbota o que estava por baixo
		memoria.sobra = [Array(figura)] + (memoria.sobra.slice(-1) if por_baixo else [])
	var resultado: Array = []
	var progresso := false
	var nova := -1
	for i in 4:
		var m := _metades(i, antes, memoria.topo(), por_baixo)
		if sala.acesas[i]:
			sala.brilho[i] = Vector2(1.25, 1.25)
			sons.tocar("luz%d" % (i + 1), -9.0)
		elif m[0] and m[1]:
			_acender(i)
			nova = i
			progresso = true
		else:
			_meia_luz(i, m)
			for lado in 2:
				var chave := i * 2 + lado
				if m[lado] and i == _luz_da_vez() and not lados_vistos.has(chave):
					lados_vistos[chave] = true
					progresso = true
			if i == 3 and fase == Fase.QUARTA and not m[0] and not m[1]:
				falhou_quarta = 0.7
				sons.tocar("trava")
		resultado.append([m[0] or sala.acesas[i], m[1] or sala.acesas[i]])
		await _espera(TEMPO_LUZ)
	sala.corrente = -1.0
	await _espera(0.9)
	if capitulo == 1 or nova != 3:
		_limpar_se_encheu()
	_anotar(mesa, figura, resultado)
	executando = false
	parado = 0.0
	if nova >= 0:
		await _depois_de_acender(nova)
	elif roubado:
		pista_nivel = 0
		sem_progresso = 0
		sala.pessoa.olhar = Personagem.Lado.COSTAS
		balao.pensar("Um lado só. Mas eu fiz os dois.")
	else:
		_contar(progresso)
	if fase in [Fase.SALA, Fase.QUARTA] and not executando:
		resposta = (de_novo.reagir(figura) if capitulo == 2 else conversa.reagir(figura, fase == Fase.QUARTA)).duplicate()
		resposta_em = 1.9
	_salvar()


func _metades(i: int, antes: Dictionary, agora: Dictionary, por_baixo := false) -> Array[bool]:
	if capitulo == 2:
		return Capitulo2.metades(i, antes, agora, por_baixo)
	var f: Array[Vector2i] = []
	if not antes.is_empty():
		f = antes.f
	return Regras.metades(i, f, agora.f)


## No capítulo 2 a tela se apaga quando enche. Na quarta luz, apaga tudo assim que é escrito.
func _limpar_se_encheu() -> void:
	if capitulo != 2 or fase == Fase.ECO or (memoria.rastros.size() < Capitulo2.LUGARES and not memoria.na_hora):
		return
	memoria.limpar()
	sons.tocar("varrer", -4.0)
	_estranhar("Apagou tudo.")


## Todo rastro entra na mesma fila, seja de quem for.
func _escrever(f: Array[Vector2i], meu: bool) -> void:
	memoria.escrever(f, meu)
	calado = 0.0
	sons.tocar("risco", -5.0)


## Acende por um instante as metades que o rastro alcançou.
func _meia_luz(i: int, m: Array[bool], quanto := 0.95) -> void:
	sala.brilho[i] = Vector2(quanto if m[0] else 0.0, quanto if m[1] else 0.0)
	if m[0] or m[1]:
		segura_luz[i] = 0.9
		sons.tocar(["luz1", "luz2", "luz3", "luz4a" if m[0] else "luz4b"][i], -5.0)


## A ação espera a mão chegar, mas só um instante: ele acompanha, não atrasa.
func _mao_chegar() -> void:
	var limite := relogio + ESPERA_DA_MAO
	while relogio < limite and not sala.pessoa.chegou():
		await get_tree().process_frame


func _luz_da_vez() -> int:
	return sala.acesas.find(false)


func _acender(i: int) -> void:
	sala.acesas[i] = true
	sala.brilho[i] = Vector2(1.5, 1.5)
	sala.vista[i] = 1.0
	sons.tocar("acendeu")
	sons.tocar("luz%d" % (i + 1) if i < 3 else "luz4a", -4.0)
	_suave(sala, "teto", _teto_da_fase(), 1.0)


func _depois_de_acender(i: int) -> void:
	sem_progresso = 0
	pista_nivel = 0
	sala.pessoa.olhar = Personagem.Lado.FRENTE
	if capitulo == 2 and i == 3:
		await _fim_do_capitulo_2()
		return
	balao.pensar((CONQUISTAS if capitulo == 1 else Capitulo2.CONQUISTAS)[_quantas_acesas() - 1])
	alheio_em = 5.0
	if capitulo == 2 and _quantas_acesas() == 2:
		de_novo.etapa = Capitulo2.Etapa.PEDE
	if _quantas_acesas() < 3:
		return
	fase = Fase.QUARTA
	if capitulo == 2:
		de_novo.etapa = Capitulo2.Etapa.ESCURO
		de_novo.insistiu = 0
		if not memoria.rastros.is_empty():
			memoria.limpar()
			sons.tocar("varrer", -4.0)
		memoria.na_hora = true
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
	if capitulo == 2 and _luz_da_vez() >= 2:
		if pista_etapa != de_novo.etapa:
			pista_etapa = de_novo.etapa
			pista_nivel = 0
		pista_nivel = mini(PISTAS_MAXIMAS, maxi(1, pista_nivel + int(fase == Fase.QUARTA)))
		balao.pensar(Capitulo2.PISTAS_CONVERSA[pista_etapa][pista_nivel - 1])
	elif capitulo == 2:
		balao.pensar(Capitulo2.PISTAS[pista_de][pista_nivel - 1])
	elif fase == Fase.QUARTA:
		if pista_etapa != _etapa_da_pista():
			pista_etapa = _etapa_da_pista()
			pista_nivel = 0
		pista_nivel = mini(PISTAS_MAXIMAS, pista_nivel + 1)
		balao.pensar(PISTAS_QUARTA[pista_etapa][pista_nivel - 1])
	elif pista_de == 2 and conversa.intrometeu:
		balao.pensar(PISTAS_INTRUSO[pista_nivel - 1])
	else:
		balao.pensar(PISTAS[pista_de][pista_nivel - 1])
	sala.aviso_marca[_luz_da_vez()] = 1.0
	sala.vista[_luz_da_vez()] = maxf(sala.vista[_luz_da_vez()], 0.6)


## Em que ponto da conversa a pista deve ajudar.
func _etapa_da_pista() -> int:
	return clampi(conversa.etapa, Conversa.Etapa.ECO, Conversa.Etapa.CONTATO)


# ------------------------------------------------------------------ quem mais escreve

## A tela é de todos. Aqui se decide quando um rastro que não é daqui aparece.
func _o_outro(delta: float) -> void:
	if not (fase in [Fase.SALA, Fase.QUARTA]):
		return
	calado += delta
	if executando or bloqueado or papel.esta_aberto():
		return
	if not resposta.is_empty():
		resposta_em -= delta
		if resposta_em <= 0.0:
			var f := resposta
			resposta = []
			_escrever_de_fora(f)
		return
	if capitulo == 2:
		_o_outro_de_novo()
		return
	if fase == Fase.QUARTA:
		_puxar_conversa()
		return
	if _quantas_acesas() == 0:  # no começo a tela só pisca, sem motivo
		pisca_em -= delta
		if pisca_em <= 0.0:
			pisca_em = randf_range(13.0, 21.0)
			sala.falha = 0.7
			sons.tocar("letra", -4.0)
	elif not conversa.intrometeu:
		alheio_em -= delta
		if alheio_em <= 0.0 and calado > 2.5 and memoria.ultima() != Regras.TERCEIRA_ANTES:
			alheio_em = randf_range(26.0, 38.0)
			_escrever_de_fora(Conversa.figura_de(Conversa.ALHEIOS[conversa.alheios % Conversa.ALHEIOS.size()]))
			conversa.alheios += 1
			_estranhar("Eu não fiz isso.")


## No capítulo 2 o vizinho também acordou sem lembrar. Insiste, aprende a imitar e, no fim, escreve onde não apaga.
func _o_outro_de_novo() -> void:
	match de_novo.etapa:
		Capitulo2.Etapa.PEDE:
			if calado > (5.0 if de_novo.insistiu == 0 else 20.0) and de_novo.insistiu < 3:
				de_novo.insistiu += 1
				_escrever_de_fora(Capitulo2.PEDIDO)
				_estranhar("Não fui eu que escrevi isso.")
		Capitulo2.Etapa.ESCURO:
			if calado > (18.0 if memoria.tem_figura_dele() and memoria.sobra.size() == 1 else 4.5) and de_novo.insistiu < 5:
				de_novo.insistiu += 1
				_escrever_escondido()


## A figura se apaga antes de ser vista. Fica só a meia luz, e o que o vidro guarda no escuro.
func _escrever_escondido() -> void:
	calado = 0.0
	memoria.sobra = [Array(Capitulo2.QUARTA_DELE)]
	memoria.varre = 1.0
	memoria.varridos.clear()
	sala.falha = 0.8
	sons.tocar("outro_b", -8.0)
	sons.tocar("varrer", -10.0)
	_meia_luz(3, [false, true] as Array[bool])
	_estranhar("Meia luz acendeu. E a tela está vazia." if luminaria else "Ele está escrevendo no escuro.")
	_salvar()


## Na quarta luz ele também toma a iniciativa, sem encher a fila.
func _puxar_conversa() -> void:
	if conversa.quer_perguntar() and calado > 5.0:
		conversa.etapa = Conversa.Etapa.PERGUNTA
		sem_progresso = 0
		_escrever_de_fora(Conversa.PERGUNTA)
		_estranhar("Dessa vez ele não repetiu.")
	elif conversa.etapa == Conversa.Etapa.PERGUNTA and calado > 20.0 and not _ja_insistiu(Conversa.PERGUNTA):
		_escrever_de_fora(Conversa.PERGUNTA)
	elif conversa.etapa == Conversa.Etapa.CONTATO and calado > (5.0 if memoria.ultima() != Regras.QUARTA_DE_LA else 20.0) and not _ja_insistiu(Regras.QUARTA_DE_LA):
		_escrever_de_fora(Regras.QUARTA_DE_LA)
		_estranhar("Acendeu. E não fui eu.")


func _ja_insistiu(f: Array[Vector2i]) -> bool:
	var fim := memoria.rastros.slice(-2)
	return fim.size() == 2 and fim.all(func(r: Dictionary) -> bool: return not r.meu and r.f == f)


## As luzes daqui respondem à memória, e não a quem escreveu nela.
func _escrever_de_fora(f: Array[Vector2i]) -> void:
	var topo := memoria.topo()
	var antes := memoria.ultima()
	var era_minha := memoria.ultimo_e_meu()
	_escrever(f, false)
	sala.falha = 1.0
	sons.tocar("outro_b", -4.0 if conversa.etapa >= Conversa.Etapa.PERGUNTA else -13.0)
	for i in 4:
		var m := _metades(i, topo, memoria.topo())
		if not sala.acesas[i] and (m[0] or m[1]):
			_meia_luz(i, m)
	if capitulo == 2:
		if de_novo.etapa == Capitulo2.Etapa.ECO and era_minha and f == antes:
			sem_progresso = 0
			sons.tema_para(-13.0, 3.0)
			_estranhar("Ele me copiou." if f == Capitulo2.PEDIDO else "O que eu escrevo, ele escreve.")
		await _espera(1.0)
		if not executando:
			_limpar_se_encheu()
		_salvar()
		return
	if fase == Fase.QUARTA and Regras.completa(3, antes, f):
		_acendeu_sozinha()
		return
	if conversa.etapa == Conversa.Etapa.ECO and era_minha and f == antes:
		_estranhar("Repetiu o que eu fiz.")
	elif conversa.etapa == Conversa.Etapa.CONTATO and era_minha and f == antes:
		sem_progresso = 0
		sons.tema_para(-13.0, 3.0)
		_estranhar("Ele me respondeu.")
	_salvar()


func _pensar_uma_vez(qual: String) -> bool:
	if estranhou.has(qual):
		return false
	estranhou[qual] = true
	balao.pensar(qual)
	return true


## Dá um tempo para a tela mostrar antes de comentar. Cada pensamento destes só aparece uma vez.
func _estranhar(frase: String) -> void:
	await _espera(1.2)
	if fase in [Fase.SALA, Fase.QUARTA] and not executando and not bloqueado:
		sala.pessoa.olhar = Personagem.Lado.COSTAS
		_pensar_uma_vez(frase)


## O jogador escreveu a parte que só ele enxerga, e a outra pessoa completou.
func _acendeu_sozinha() -> void:
	bloqueado = true
	conversa.etapa = Conversa.Etapa.FIM
	papel.mostrar(false)
	if alvo != "":
		_cancelar()
	balao.calar()
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(Sala.LUZES[3].x)
	_acender(3)
	sons.tocar("outro_a", 0.0)
	_suave(memoria, "limpa", 1.0, 2.2)
	await _espera(2.6)
	balao.pensar("Eu não puxei a alavanca.", 3.0)
	await _espera(3.6)
	fase = Fase.AFASTAR
	_afastar()


# ------------------------------------------------------------------ afastamento

func _afastar() -> void:
	balao.calar()
	vizinha = _nova_sala([Regras.VAZIO, Regras.CRUZ, Regras.GOTA] as Array[int], Sala.VAOS[1], Vector2.ONE)
	vizinha.pessoa.olhar = Personagem.Lado.COSTAS
	vizinha.pecas[Regras.MEIA] = Sala.FORA  # a que ele não tem
	var copias: Array[Sala] = []
	var mesas: Array = [[4, 0, -1], [-1, 3, 5], [2, -1, 1]]
	for i in 3:
		copias.append(_nova_sala(Array(mesas[i], TYPE_INT, "", null), Sala.VAOS[i], [Vector2(1, 0), Vector2(0, 1), Vector2.ZERO][i]))
	await get_tree().process_frame
	await get_tree().process_frame
	await get_tree().process_frame
	var imagens: Array[Texture2D] = []
	for c in copias:
		imagens.append(_congelar(c))
		c.queue_free()
	multidao.preparar(imagens, vizinha, memoria)
	multidao.modulate.a = 0.0
	multidao.visible = true
	sons.tema_para(Sons.MUDO, 1.2)
	sons.zoom.play()
	_guardar_capitulo_2()
	_conversar_de_longe()
	_acender_a_luminaria(true)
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
	var olhar := Vector2(Multidao.VAO.x * 0.5, 0.0) * Afastamento.entre_as_duas(t)
	mundo.position = TELA * 0.5 - olhar * escala
	if escala < 0.42 and not multidao.parada:
		_fotografar_as_duas()
	quadro.visible = escala > Multidao.SALAS_ATE
	multidao.afastar(escala, Afastamento.claridade(t))
	memoria.visible = escala > 0.08
	quadro.modulate = Color.WHITE * Afastamento.claridade(t)
	memoria.modulate.a = smoothstep(0.08, 0.16, escala)


## Daqui em diante as salas só encolhem: fotos com versões menores não chiam e poupam o celular.
func _fotografar_as_duas() -> void:
	quadro.texture = _congelar(sala)
	quadro.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	multidao.parar_vizinha(_congelar(vizinha))
	sala.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vizinha.render_target_update_mode = SubViewport.UPDATE_DISABLED


func _nova_sala(mesa: Array[int], x: float, quarta: Vector2) -> Sala:
	var s := Sala.new()
	s.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	raiz.add_child(s)
	s.ambiente = 0.6
	s.teto = 0.32
	s.lampiao_forca = 0.5
	s.encaixes = mesa
	s.giros = [1, 0, 2, 0, 0, 0]
	for id in Regras.TIPOS:
		s.giro_visto[id] = s.giros[id] * PI * 0.5
		if mesa.has(id):
			s.pecas[id] = Sala.ENCAIXES[mesa.find(id)]
	for i in 4:
		s.acesas[i] = i < 3 or quarta == Vector2.ONE
		s.brilho[i] = Vector2.ONE * 0.86 if i < 3 else quarta * 0.86
		s.vista[i] = 1.0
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


## Durante o afastamento todos escrevem, cada vez mais depressa, e todas as telas mudam no mesmo instante.
func _conversar_de_longe() -> void:
	var falas: Array = [Conversa.PERGUNTA, Regras.QUARTA_DE_LA, Regras.QUARTA_DAQUI] + Conversa.ALHEIOS + [Conversa.INTRUSO, Regras.SEGUNDA, Regras.TERCEIRA_AGORA, Regras.PRIMEIRA]
	var ritmo := 1.5
	var n := 0
	while fase == Fase.AFASTAR and mundo.scale.x > Multidao.APAGA_PULSO:
		await _espera(ritmo)
		ritmo = maxf(0.24, ritmo * 0.93)
		memoria.escrever(Conversa.figura_de(falas[n % falas.size()]), false)
		multidao.pulsar()
		if n < 9:
			sons.tocar("risco", -10.0 - n * 2.0)
		if n % 2 == 0 and not multidao.parada:
			vizinha.alavanca = 1.0
			_suave(vizinha, "alavanca", 0.0, 0.8)
		n += 1


# ------------------------------------------------------------------ fim do capítulo 2

## A quarta acende com quatro peças. A limpeza passa e, desta vez, não adianta: eram muitos escrevendo no escuro.
func _fim_do_capitulo_2() -> void:
	bloqueado = true
	fase = Fase.ECO
	de_novo.etapa = Capitulo2.Etapa.FIM
	papel.mostrar(false)
	_apagar_progresso()
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(Sala.LUZES[3].x)
	balao.pensar("Quatro peças. Uma não era minha.", 3.4)
	await _espera(4.2)
	memoria.limpar()
	sons.tocar("varrer")
	_suave(sala, "apagado", 1.0, 0.8)
	_suave(sala, "ambiente", 0.30, 2.0)
	_suave(sala, "teto", 0.0, 2.0)
	await _espera(1.8)
	balao.pensar("Dessa vez não apagou.", 2.6)
	await _espera(2.4)
	var ritmo := 0.75
	for n in 64:
		memoria.muitos = n + 1
		ritmo = maxf(0.07, ritmo * 0.88)
		if n < 12 or n % 4 == 0:
			sons.tocar("risco", -8.0 - minf(n, 12) * 0.6)
		if n == 10:
			sons.tocar("outro_a", -4.0)
		if n == 30:
			balao.pensar("Quantos?", 3.0)
		await _espera(ritmo)
	await _espera(1.8)
	sons.tema_para(Sons.MUDO, 4.0)
	_suave(sala, "ambiente", 0.0, 1.6)
	_suave(sala, "lampiao_forca", 0.0, 1.6)
	for i in 4:
		sala.acesas[i] = false
	await _espera(2.6)
	_suave(memoria, "modulate:a", 0.0, 2.2)
	_suave(quadro, "modulate:a", 0.0, 2.2)
	await _espera(3.0)
	mundo.visible = false
	letreiro_modo = "fim"
	fase = Fase.FIM
	_suave(self, "letreiro_forca", 1.0, 2.0)


# ------------------------------------------------------------------ papel, progresso e pausa

## O capítulo 1 acabou. Do que houve nele, só o papel passa para o próximo.
func _guardar_capitulo_2() -> void:
	var c := ConfigFile.new()
	c.set_value("jogo", "versao", VERSAO)
	c.set_value("jogo", "capitulo", 2)
	c.set_value("jogo", "comecou", false)
	c.set_value("jogo", "registros", papel.registros)
	c.save(arquivo)


func _comecar_capitulo_2(registros: Array) -> void:
	capitulo = 2
	memoria.capitulo = 2
	memoria.apagados = []
	papel.registros = registros
	sala.linhas = registros.size()


## Atalho de teste: o endereço terminado em #capitulo2 abre direto no segundo capítulo.
func _pediu_capitulo_2() -> bool:
	return OS.has_feature("web") and str(JavaScriptBridge.eval("location.hash", true)) == "#capitulo2"


## O papel de quem terminou o capítulo 1, para o atalho.
func _papel_do_capitulo_1() -> Array:
	var linhas: Array = []
	for f: Array[Vector2i] in [Regras.TERCEIRA_ANTES, Regras.TERCEIRA_AGORA, Conversa.PERGUNTA, Regras.QUARTA_DAQUI]:
		var r := Regras.mesa_de(f)
		r["figura"] = f
		r["luzes"] = [[true, true], [true, true], [f != Regras.TERCEIRA_ANTES, f != Regras.TERCEIRA_ANTES], [false, false]]
		linhas.append(r)
	return linhas

func _anotar(mesa: Dictionary, figura: Array[Vector2i], resultado: Array) -> void:
	mesa["figura"] = figura
	mesa["luzes"] = resultado
	papel.registros.append(mesa)
	_papel_riscou()


func _papel_riscou() -> void:
	if papel.registros.size() > 24:
		papel.registros.pop_front()
	sala.linhas = papel.registros.size()
	sala.papel_novo = 1.0
	sons.tocar("papel")


func _salvar() -> void:
	if fase in [Fase.DORMINDO, Fase.DESPERTAR, Fase.AFASTAR, Fase.FIM] or conversa.etapa == Conversa.Etapa.FIM or de_novo.etapa == Capitulo2.Etapa.FIM:
		return
	var c := ConfigFile.new()
	c.set_value("jogo", "versao", VERSAO)
	c.set_value("jogo", "acesas", sala.acesas)
	c.set_value("jogo", "vista", sala.vista)
	c.set_value("jogo", "encaixes", sala.encaixes)
	c.set_value("jogo", "giros", sala.giros)
	c.set_value("jogo", "capitulo", capitulo)
	c.set_value("jogo", "comecou", true)
	c.set_value("jogo", "luminaria", luminaria)
	c.set_value("jogo", "etapa_2", de_novo.etapa)
	c.set_value("jogo", "apagados", memoria.apagados)
	c.set_value("jogo", "registros", papel.registros)
	c.set_value("jogo", "tentativas", tentativas)
	c.set_value("jogo", "etapa", conversa.etapa)
	c.set_value("jogo", "intrometeu", conversa.intrometeu)
	c.set_value("jogo", "copias", conversa.copias)
	c.set_value("jogo", "alheios", conversa.alheios)
	c.set_value("jogo", "rastros", memoria.rastros)
	c.set_value("jogo", "estranhou", estranhou.keys())
	c.save(arquivo)


func _carregar() -> void:
	var c := ConfigFile.new()
	memoria.apagados = Capitulo2.DE_ANTES
	var tem: bool = c.load(arquivo) == OK and c.get_value("jogo", "versao", 0) == VERSAO
	if _pediu_capitulo_2() and not (tem and c.get_value("jogo", "capitulo") == 2):
		_comecar_capitulo_2(_papel_do_capitulo_1())
		return
	if not tem:
		return
	if c.get_value("jogo", "capitulo") == 2:
		_comecar_capitulo_2(c.get_value("jogo", "registros"))
	if not c.get_value("jogo", "comecou"):
		return
	sala.acesas.assign(c.get_value("jogo", "acesas"))
	sala.vista.assign(c.get_value("jogo", "vista"))
	sala.encaixes.assign(c.get_value("jogo", "encaixes"))
	sala.giros.assign(c.get_value("jogo", "giros"))
	luminaria = c.get_value("jogo", "luminaria")
	sala.apagado = 0.0 if luminaria else 1.0
	de_novo.etapa = c.get_value("jogo", "etapa_2")
	memoria.apagados = c.get_value("jogo", "apagados")
	memoria.na_hora = de_novo.etapa == Capitulo2.Etapa.ESCURO
	papel.registros = c.get_value("jogo", "registros")
	tentativas = c.get_value("jogo", "tentativas")
	conversa.etapa = c.get_value("jogo", "etapa")
	conversa.intrometeu = c.get_value("jogo", "intrometeu")
	conversa.copias = c.get_value("jogo", "copias")
	conversa.alheios = c.get_value("jogo", "alheios")
	memoria.rastros.assign(c.get_value("jogo", "rastros"))
	alheio_em = 12.0
	for q: String in c.get_value("jogo", "estranhou"):
		estranhou[q] = true
	sala.linhas = papel.registros.size()
	mexeu_peca = true
	for id in Regras.PECAS:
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
		_centralizar("Fim do protótipo" if capitulo == 2 else "Capítulo 2", 500, 28, Color(Balao.TINTA, 0.7))
		_centralizar("Toque para despertar de novo" if capitulo == 2 else "Toque para despertar", 640, 28, Color(Balao.TINTA, 0.5 + 0.3 * sin(relogio * 2.0)))


func _centralizar(texto: String, y: float, tamanho: int, cor: Color) -> void:
	var larga := balao.fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x
	cor.a *= letreiro_forca
	letreiro.draw_string(balao.fonte, Vector2(270 - larga * 0.5, y), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)
