extends Node2D
## Metalepsis B: capítulos 1 e 2. Aqui ficam os toques, a ordem dos acontecimentos e o
## progresso. As regras das luzes estão em regras.gd e capitulo2.gd, e o desenho em sala.gd.

enum Fase { DORMINDO, DESPERTAR, SALA, QUARTA, ECO, AFASTAR, FIM }

const TELA := Vector2(540, 960)
const MISSAO := "Acenda as quatro luzes."
const ARQUIVO := "user://metalepsis_b.cfg"
const VERSAO := 6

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
const LEU_O_PAPEL := "São os meus registros."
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
var acaba_em := 0.0  # um respiro entre a última fala e o fim da tentativa
var anotou := false  # há uma palavra nova no papel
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
		if fase in [Fase.SALA, Fase.QUARTA] and placa_forca < 0.6 and (capitulo == 2 or i <= _quantas_acesas()):  # no capítulo 1, uma marca de cada vez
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
		if capitulo == 2 and (anotou or not estranhou.has(LEU_O_PAPEL)):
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
	if not (fase == Fase.QUARTA or (capitulo == 2 and fase == Fase.SALA)) or executando or bloqueado or dedo >= 0 or papel.esta_aberto() or parado < PARADO_DEMAIS:
		return
	parado = 0.0
	if capitulo == 2:
		pista_nivel += 1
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
	for i in sala.estante.size():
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
		elif capitulo == 2:
			_estranhar("Tem uma quinta marca.")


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
	for id in sala.estante.size():
		if id == sala.na_mao and id != sala.segurada:
			sala.pecas[id] = sala.pecas[id].lerp(sala.pessoa.mao_livre(), minf(1.0, delta * 22.0))
		elif id != sala.segurada and not sala.encaixes.has(id):
			sala.pecas[id] = sala.pecas[id].move_toward(sala.estante[id], delta * 620.0)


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
	anotou = false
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
		fase = Fase.QUARTA if capitulo == 1 and _quantas_acesas() == 3 else Fase.SALA
		return
	fase = Fase.DESPERTAR
	if capitulo == 2:
		_despertar_de_novo()
		return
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
	await _espera(5.0)
	_suave(self, "placa_forca", 0.0, 2.5)


## Ele já sabe onde está: levanta depressa e pensa no que falta. A missão continua a mesma.
func _despertar_de_novo() -> void:
	var primeira := de_novo.execucao == 2
	placa_letras = MISSAO.length()
	_suave(sala, "ambiente", 0.30, 1.4)
	await _espera(1.0)
	balao.pensar(Capitulo2.ACORDA[de_novo.fim])
	await _espera(1.8)
	await _suave(sala.pessoa, "deitado", 0.0, 0.7).finished
	await _espera(0.8)
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.destino = Vector2(Sala.VAOS[1], Personagem.NA_MESA)
	_suave(self, "placa_forca", 1.0, 0.4)
	sons.tocar("letra")
	_suave(sala, "ambiente", 0.62, 1.6)
	_suave(sala, "teto", _teto_da_fase(), 1.6)
	await _espera(1.6)
	parado = 0.0
	calado = 0.0
	fase = Fase.SALA
	balao.pensar(Capitulo2.RUMO[de_novo.licao()][mini(1, de_novo.vazias)])
	_suave(self, "placa_forca", 0.0, 1.2)
	if primeira:
		await _espera(3.6)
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
	if capitulo == 2:
		while not de_novo.falas.is_empty():  # mas aqui cada resposta custou papel: nenhuma se perde
			_dizer(de_novo.falas.pop_front())
		de_novo.papel -= 1
	var roubado := capitulo == 1 and conversa.vai_intrometer(memoria.ultima(), figura)
	if roubado:
		conversa.intrometeu = true
		_escrever_de_fora(Conversa.INTRUSO)
		await _espera(1.1)
	var antes := memoria.ultima()
	_escrever(figura, true)
	var resultado: Array = []
	var progresso := false
	var nova := -1
	for i in 4:
		var m := _metades(i, antes, figura)
		if sala.acesas[i]:
			sala.brilho[i] = Vector2(1.25, 1.25)
			sons.tocar("luz%d" % (i + 1) if i < 3 else "luz4a", -9.0)
		elif m[0] and m[1]:
			_acender(i)
			nova = i
			progresso = true
		else:
			_meia_luz(i, m)
			for lado in 2:
				var chave := i * 2 + lado
				if m[lado] and (capitulo == 2 or i == _luz_da_vez()) and not lados_vistos.has(chave):
					lados_vistos[chave] = true
					progresso = true
			if i == 3 and fase == Fase.QUARTA and not m[0] and not m[1]:
				falhou_quarta = 0.7
				sons.tocar("trava")
		resultado.append([m[0] or sala.acesas[i], m[1] or sala.acesas[i]])
		await _espera(TEMPO_LUZ)
	sala.corrente = -1.0
	await _espera(0.9)
	_anotar(mesa, figura, resultado)
	executando = false
	parado = 0.0
	if capitulo == 2:
		_depois_de_puxar(figura, nova, progresso)
	elif nova >= 0:
		await _depois_de_acender(nova)
	elif roubado:
		pista_nivel = 0
		sem_progresso = 0
		sala.pessoa.olhar = Personagem.Lado.COSTAS
		balao.pensar("Um lado só. Mas eu fiz os dois.")
	else:
		_contar(progresso)
	if capitulo == 1 and fase in [Fase.SALA, Fase.QUARTA] and not executando:
		resposta = conversa.reagir(figura, fase == Fase.QUARTA).duplicate()
		resposta_em = 1.9
	_salvar()


func _metades(i: int, antes: Array[Vector2i], agora: Array[Vector2i]) -> Array[bool]:
	if capitulo == 2:
		return Regras.fora_e_dentro(agora, Conversa.figura_de(de_novo.marcas[i]))
	return Regras.metades(i, antes, agora)


## No capítulo 2, cada puxada mexe na missão e na conversa ao mesmo tempo.
func _depois_de_puxar(figura: Array[Vector2i], nova: int, progresso: bool) -> void:
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	acaba_em = 2.6
	if nova >= 0:
		de_novo.papel += Capitulo2.PAPEL_POR_LUZ
		sala.papel_novo = 1.0
		sons.tocar("papel")
		if _quantas_acesas() < 4:
			_pensar_uma_vez("A luz soltou mais papel.")
	var avancou := de_novo.reagir(figura)
	if avancou:
		pista_nivel = 0
	_contar(progresso or avancou)
	if de_novo.papel == Capitulo2.PERTO_DO_FIM and de_novo.falas.is_empty():
		_pensar_uma_vez("O papel está acabando.")


## Todo rastro entra na mesma fila, seja de quem for.
func _escrever(f: Array[Vector2i], meu: bool, quem := -1, diz := "") -> void:
	memoria.escrever(f, meu, quem, diz)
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
	balao.pensar(CONQUISTAS[_quantas_acesas() - 1])
	alheio_em = 5.0
	if _quantas_acesas() < 3:
		return
	fase = Fase.QUARTA
	await _espera(1.6)
	_revelar(3)


func _revelar(i: int) -> void:
	sala.vista[i] = 1.0
	sala.aviso_marca[i] = 1.0
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(Sala.LUZES[i].x)


func _contar(progresso: bool) -> void:
	if capitulo == 1 and pista_de != _luz_da_vez():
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
	if capitulo == 2:
		if de_novo.passo == Capitulo2.Passo.FEITO or not de_novo.falas.is_empty():
			return
		if pista_etapa != de_novo.passo:
			pista_etapa = de_novo.passo
			pista_nivel = 0
		pista_nivel = clampi(pista_nivel, 1, PISTAS_MAXIMAS)
		balao.pensar(Capitulo2.PISTAS[pista_etapa][pista_nivel - 1])
		return
	if fase == Fase.QUARTA:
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
		_o_outro_de_novo(delta)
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


## No capítulo 2 ele responde uma coisa de cada vez. Quando não há mais o que dizer, a tentativa pode ter acabado.
func _o_outro_de_novo(delta: float) -> void:
	if not de_novo.falas.is_empty():
		de_novo.falas[0].espera -= delta
		if de_novo.falas[0].espera <= 0.0:
			_dizer(de_novo.falas.pop_front())
			_salvar()
		return
	var motivo := de_novo.terminou(_quantas_acesas())
	if motivo != "":
		acaba_em -= delta
		if acaba_em <= 0.0:
			_acabou(motivo)
	elif tentativas + de_novo.insistiu == 0 and not estranhou.has(LEU_O_PAPEL) and calado < 14.0:
		return  # no primeiro despertar, o papel vem antes
	elif calado > (5.0 if de_novo.insistiu == 0 else 20.0) and de_novo.insistiu < 3 and dedo < 0:
		de_novo.insistir()


## Escreve na tela uma fala de um vizinho, na cor dele, e o que ela faz o protagonista pensar.
func _dizer(fala: Dictionary) -> void:
	acaba_em = 2.6
	_escrever(Conversa.figura_de(fala.f), false, fala.quem, fala.diz)
	sala.falha = 0.6
	sons.tocar("outro_b" if fala.diz == "nao" else "outro_a", -6.0, [1.0, 1.19, 0.84][fala.quem])
	match fala.evento:
		"chama":
			_estranhar("Essa cor não é a minha." if de_novo.licao() == 0 else "Outra cor. É outra pessoa.")
		"sim_primeiro":
			_aprender("Figura igual. Isso é um sim.")
		"sim":
			if de_novo.passo == Capitulo2.Passo.PROCURA:
				_pensar_depois("Um sim. Que peça da saída é a dele?")
		"nao_primeiro":
			_aprender("Ele pôs uma cruz. Isso é um não.")
		"sim_varias":
			_pensar_depois("Sim. É uma dessas.")
		"pergunta_dele":
			_estranhar("Tem um buraco no meio. O que vai ali?")
		"respondeu":
			_aprender("Um buraco é uma pergunta. Agora pergunto eu.")
		"proposta":
			_estranhar("Ele acha que a saída é essa?")
		"nao_entendeu":
			_pensar_depois("Não era isso. Ele continua com a dele.")
		"entendeu_1":
			_pensar_depois("Um já sabe a saída.")
		"entendeu_2":
			_pensar_depois("Dois já sabem.")
		"entendeu_3":
			_pensar_depois("Os três sabem. Agora, a saída inteira.")


## Dá um tempo para a tela mostrar antes de comentar.
func _pensar_depois(frase: String) -> void:
	await _espera(0.7)
	if fase == Fase.SALA and not executando and not bloqueado:
		sala.pessoa.olhar = Personagem.Lado.COSTAS
		balao.pensar(frase)


## Uma palavra nova vai para o papel e nunca mais sai de lá.
func _aprender(frase: String) -> void:
	_pensar_depois(frase)
	anotou = true
	sala.papel_novo = 1.0
	sons.tocar("papel")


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
	var antes := memoria.ultima()
	var era_minha := memoria.ultimo_e_meu()
	_escrever(f, false)
	sala.falha = 1.0
	sons.tocar("outro_b", -4.0 if conversa.etapa >= Conversa.Etapa.PERGUNTA else -13.0)
	for i in 4:
		var m := _metades(i, antes, f)
		if not sala.acesas[i] and (m[0] or m[1]):
			_meia_luz(i, m)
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


# ------------------------------------------------------------------ fim de uma tentativa e saída

## Papel no fim, missão cumprida ou peça descoberta: de um jeito ou de outro, tudo se apaga e ele acorda de novo.
func _acabou(motivo: String) -> void:
	bloqueado = true
	fase = Fase.ECO
	papel.mostrar(false)
	if alvo != "":
		_cancelar()
	_largar_a_outra()
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	match motivo:
		"saida":
			await _sair()
			return
		"pedaco":
			await _mostrar_a_parede()
		"luzes":
			balao.pensar("Quatro. Missão cumprida.")
			await _espera(3.0)
		"papel":
			sons.tocar("trava")
			balao.pensar("Acabou o papel.")
			await _espera(2.6)
	_cortar_a_luz()
	await _espera(1.6)
	de_novo.nova_tentativa(motivo)
	_recomecar()
	_gravar(false)
	letreiro_modo = "tentativa"
	await _suave(self, "letreiro_forca", 1.0, 0.5).finished
	await _espera(1.5)
	await _suave(self, "letreiro_forca", 0.0, 0.5).finished
	_despertar()


## A luminária falha, e no escuro aparece a quinta marca com a peça nova.
func _mostrar_a_parede() -> void:
	balao.calar()
	sala.pessoa.ir(Sala.VAOS[0])  # daqui o balão não tapa a marca
	sons.tocar("lampiao", -4.0)
	_acender_a_luminaria(false)
	_suave(sala, "teto", 0.0, 0.4)
	await _espera(0.9)
	memoria.parede = 1.0
	sons.tocar("acendeu", -3.0)
	anotou = true
	await _espera(0.8)
	balao.pensar({1: "Tem uma quinta marca.", 2: "Mais uma peça dela.", 3: "Está inteira."}[de_novo.sabe.count(true)])
	await _espera(3.8)
	sala.papel_novo = 1.0
	sons.tocar("papel")
	balao.pensar("Será a saída? Anotei." if de_novo.sabe.count(true) == 1 else "Anotei.")
	await _espera(2.4)


func _cortar_a_luz() -> void:
	balao.calar()
	sons.tocar("varrer")
	sala.falha = 1.0
	sala.acesas.fill(false)
	for qual: String in ["ambiente", "teto", "lampiao_forca"]:
		_suave(sala, qual, 0.0, 0.5)


func _recomecar() -> void:
	sala.arrumar(de_novo.tem_cruz)
	sala.pessoa.deitado = 1.0
	sala.pessoa.position = Personagem.DEITADO
	sala.pessoa.destino = Personagem.DEITADO
	sala.apagado = 0.0
	luminaria = true
	memoria.rastros.clear()
	memoria.forca = 0.0
	papel.registros = []
	sala.linhas = 0
	lados_vistos.clear()
	tentativas = 0
	sem_progresso = 0
	pista_nivel = 0
	pista_etapa = -1
	bloqueado = false
	parado = 0.0


## Os três escreveram a mesma marca que ele. A tela se parte no meio.
func _sair() -> void:
	_apagar_progresso()
	balao.calar()
	sala.pessoa.ir(Sala.VAOS[0])
	_acender_a_luminaria(false)
	_suave(sala, "teto", 0.0, 0.6)
	await _espera(0.8)
	memoria.parede = 1.0
	sons.tocar("acendeu")
	await _espera(1.8)
	sons.tema_para(-16.0, 2.0)
	sons.tocar("varrer")
	sala.falha = 1.0
	_suave(memoria, "abre", 1.0, 3.6)
	_suave(sala, "ambiente", 0.85, 3.6)
	for n in 6:  # as luzes da missão se apagam: não eram a saída
		sons.tocar("risco", -6.0 - n)
		await _espera(0.35)
	sala.acesas.fill(false)
	await _espera(2.4)
	balao.pensar("Tem um lado de fora.", 4.0)
	await _espera(5.6)
	sons.tema_para(Sons.MUDO, 4.0)
	for qual: String in ["ambiente", "lampiao_forca"]:
		_suave(sala, qual, 0.0, 2.4)
	_suave(memoria, "modulate:a", 0.0, 3.4)
	_suave(quadro, "modulate:a", 0.0, 3.4)
	await _espera(4.0)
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
	memoria.tentativa = de_novo
	papel.notas = de_novo
	de_novo.acaso.randomize()
	de_novo.comecar()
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
	if fase in [Fase.SALA, Fase.QUARTA] and not bloqueado and conversa.etapa != Conversa.Etapa.FIM:
		_gravar(true)


## `comecou` falso: quem reabrir acorda no começo da tentativa.
func _gravar(comecou: bool) -> void:
	var c := ConfigFile.new()
	c.set_value("jogo", "versao", VERSAO)
	c.set_value("jogo", "acesas", sala.acesas)
	c.set_value("jogo", "vista", sala.vista)
	c.set_value("jogo", "encaixes", sala.encaixes)
	c.set_value("jogo", "giros", sala.giros)
	c.set_value("jogo", "capitulo", capitulo)
	c.set_value("jogo", "comecou", comecou)
	c.set_value("jogo", "luminaria", luminaria)
	c.set_value("jogo", "de_novo", de_novo.guardar())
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
	var tem: bool = c.load(arquivo) == OK and c.get_value("jogo", "versao", 0) == VERSAO
	if _pediu_capitulo_2() and not (tem and c.get_value("jogo", "capitulo") == 2):
		_comecar_capitulo_2(_papel_do_capitulo_1())
		return
	if not tem:
		return
	if c.get_value("jogo", "capitulo") == 2:
		_comecar_capitulo_2(c.get_value("jogo", "registros"))
		if c.has_section_key("jogo", "de_novo"):
			de_novo.restaurar(c.get_value("jogo", "de_novo"))
			for q: String in c.get_value("jogo", "estranhou"):
				estranhou[q] = true
		sala.arrumar(de_novo.tem_cruz)
	if not c.get_value("jogo", "comecou"):
		return
	sala.acesas.assign(c.get_value("jogo", "acesas"))
	sala.vista.assign(c.get_value("jogo", "vista"))
	sala.encaixes.assign(c.get_value("jogo", "encaixes"))
	sala.giros.assign(c.get_value("jogo", "giros"))
	luminaria = c.get_value("jogo", "luminaria")
	sala.apagado = 0.0 if luminaria else 1.0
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
	for id in Regras.TIPOS:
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
	if capitulo == 2:
		_contador()
	if placa_forca <= 0.0:
		return
	var fonte := balao.fonte
	var larga := fonte.get_string_size(MISSAO, HORIZONTAL_ALIGNMENT_LEFT, -1, 34).x
	placa.draw_string(fonte, Vector2(270 - larga * 0.5, 178), MISSAO.left(placa_letras), HORIZONTAL_ALIGNMENT_LEFT, -1, 34, Color(1.0, 0.82, 0.55, placa_forca))


## Quanto papel resta na máquina. Vermelho quando está acabando.
func _contador() -> void:
	var a := clampf(sala.ambiente * 2.0, 0.0, 1.0) * mundo.modulate.a
	if a <= 0.01 or fase in [Fase.DORMINDO, Fase.FIM] or de_novo.atual >= 3 and memoria.abre > 0.0:
		return
	var onde := Sala.MAQUINA * 2.0 + Vector2(-20, -27)
	placa.draw_rect(Rect2(onde, Vector2(40, 26)), Color(0.07, 0.07, 0.07, a))
	var texto := "%02d" % maxi(0, de_novo.papel)
	var larga := balao.fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 32).x
	placa.draw_string(balao.fonte, onde + Vector2(20 - larga * 0.5, 23), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 32,
		Color(Color(1.0, 0.42, 0.30) if de_novo.papel <= Capitulo2.PERTO_DO_FIM else Sala.AMBAR, a))


func _desenhar_letreiro() -> void:
	if letreiro_forca <= 0.0:
		return
	if letreiro_modo == "pensamento":
		letreiro.draw_rect(Rect2(90, 762, 360, 56), Color(Balao.FUNDO, 0.88 * letreiro_forca))
		_centralizar("Tem alguém aí.", 800, 36, Balao.TINTA)
	elif letreiro_modo == "tentativa":
		_centralizar("Tentativa %d" % de_novo.execucao, 490, 40, Balao.TINTA)
	else:
		_centralizar("M E T A L E P S I S", 440, 48, Sala.AMBAR)
		_centralizar("Fim do protótipo" if capitulo == 2 else "Tentativa 2", 500, 28, Color(Balao.TINTA, 0.7))
		_centralizar("Toque para despertar de novo" if capitulo == 2 else "Toque para despertar", 640, 28, Color(Balao.TINTA, 0.5 + 0.3 * sin(relogio * 2.0)))


func _centralizar(texto: String, y: float, tamanho: int, cor: Color) -> void:
	var larga := balao.fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x
	cor.a *= letreiro_forca
	letreiro.draw_string(balao.fonte, Vector2(270 - larga * 0.5, y), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)
