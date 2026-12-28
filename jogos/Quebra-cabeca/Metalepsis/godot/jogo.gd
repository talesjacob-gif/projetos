extends Node2D
## Metalepsis B: capítulos 1 e 2 e a abertura do 3. Aqui ficam os toques, a ordem dos acontecimentos e o progresso.
## As regras das luzes estão em regras.gd, as anotações em lingua.gd, os dias em capitulo2.gd, a conversa em
## capitulo3.gd e o desenho em sala.gd.

enum Fase { DORMINDO, DESPERTAR, SALA, QUARTA, ENTRE, AFASTAR, FIM, CONVERSA }

const TELA := Vector2(540, 960)
const MISSAO := "Acenda as quatro luzes."
const ARQUIVO := "user://metalepsis_b.cfg"
const VERSAO := 8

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
## Na quarta luz as pistas mudam depois que alguém completa um buraco.
const PISTAS_QUARTA: Dictionary = {
	Conversa.Etapa.SOZINHO: ["Essa peça do meio não existe aqui.", "As outras eu tenho. Só falta a do meio.", "E se eu deixar o lugar dela vazio?"],
	Conversa.Etapa.COMPLETOU: ["Alguém preencheu o lugar vazio.", "Meia luz acendeu. São duas marcas.", "Primeiro uma, depois a outra. As duas com o meio vazio."]}
const COMPLETA_EM := 2.4  # quanto o buraco espera até alguém preencher
const LEU_O_PAPEL := "São os meus registros. E as anotações deles."
const CAIXA_DA_FALA := Rect2(34, 388, 472, 98)
const TONS: Array[float] = [1.0, 1.19, 0.84]  # cada pessoa soa numa altura
const CONQUISTAS: Array[String] = ["Uma.", "Duas. Para quem?", "Três. Falta uma.", ""]

var fase := Fase.DORMINDO
var capitulo := 1
var dias := Capitulo2.new()
var lingua := Lingua.new()
var minhas: Array = []  # as três últimas figuras feitas aqui, para a senha
var arquivo := ARQUIVO
var raiz := Node2D.new()
var mundo := Node2D.new()
var sala := Sala.new()
var quadro := Sprite2D.new()
var multidao := Multidao.new()
var vizinha: Sala
var terra := Terra.new()
var lugar_da_terra := Sprite2D.new()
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
var alheio_em := 0.0
var acaba_em := 0.0  # um respiro entre a última fala e o fim da tentativa
var anotou := false  # há algo novo no papel
var entendeu := -1  # a palavra que ele acabou de ler, para comentar ao fechar o papel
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
var salto := 0.0  # o número da tentativa enquanto o tempo passa
var fala: Dictionary = {}  # {quem, texto}: o que está sendo dito no capítulo 3
var fala_letras := 0.0
var opcoes: Array = []  # o que ele pode responder agora
var escolhida := -1
var adiante := false  # o jogador tocou para seguir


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
	raiz.add_child(terra)
	lugar_da_terra.texture = terra.get_texture()
	lugar_da_terra.scale = Vector2(2, 2)
	lugar_da_terra.position = TELA * 0.5
	lugar_da_terra.visible = false
	raiz.add_child(lugar_da_terra)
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
	terra.size = Vector2i((get_viewport_rect().size * 0.5).ceil())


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
		if fase in [Fase.SALA, Fase.QUARTA, Fase.CONVERSA] and placa_forca < 0.6 and (capitulo > 1 or i <= _quantas_acesas()):  # no capítulo 1, uma marca de cada vez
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
	var tela_ligada := fase in [Fase.SALA, Fase.QUARTA, Fase.AFASTAR, Fase.CONVERSA] or (capitulo == 2 and fase == Fase.ENTRE)
	memoria.forca = move_toward(memoria.forca, (1.0 - placa_forca) if tela_ligada else 0.0, delta * 1.4)
	memoria.atualizar(delta)
	if vizinha:
		if vizinha.na_mao >= 0:
			vizinha.pecas[vizinha.na_mao] = vizinha.pessoa.mao_livre()
		vizinha.atualizar(delta)
	var altura := lerpf(77.0, 20.0, sala.pessoa.deitado)
	balao.cabeca = (sala.pessoa.position - Vector2(0, altura)) * 2.0
	fala_letras += delta / Balao.POR_LETRA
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
		Fase.CONVERSA:
			adiante = true
			for i in opcoes.size():
				if caixa_da_opcao(i).has_point(p):
					escolhida = i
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
				_abrir_o_papel()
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
		if memoria.rastros.size() < Memoria.CABEM:
			_estranhar("Já tinha coisa escrita aqui." if capitulo == 1 else "O que foi apagado continua no vidro.")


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
	var o_que := papel.tocado(p)
	match o_que.acao:
		"aba":
			papel.pagina = o_que.qual
			papel.olhando = lingua.lacuna(papel.pagina)
			sons.tocar("papel", 2.0)
		"simbolo":
			papel.olhando = o_que.qual
			sons.tocar("letra")
		"opcao":
			_escolher_palavra(o_que.qual)
		"mesa":
			_fechar_o_papel()
			_refazer_mesa(Regras.mesa_de(Lingua.SIMBOLOS[o_que.qual]))
		"linha":
			_fechar_o_papel()
			_refazer_mesa(papel.ultimos()[o_que.qual])
		"fechar":
			_fechar_o_papel()


## Abre na página de quem escreveu algo que ele ainda não leu, já na primeira lacuna.
func _abrir_o_papel() -> void:
	papel.mostrar(true)
	if capitulo != 2:
		return
	if lingua.lacuna(papel.pagina) < 0:
		papel.pagina = Papel.EU
		for q in [2, 1, 0]:
			if lingua.lacuna(q) >= 0:
				papel.pagina = q
	papel.olhando = lingua.lacuna(papel.pagina)


func _fechar_o_papel() -> void:
	papel.mostrar(false)
	sons.tocar("papel", 4.0)
	anotou = false
	if entendeu >= 0:
		balao.pensar(Capitulo2.LEU_TUDO if lingua.sabe_tudo() else Capitulo2.ENTENDEU[entendeu])
		entendeu = -1
	elif capitulo == 2:
		_estranhar(LEU_O_PAPEL)


## O jogador completa a lacuna. A palavra certa fica escrita em todas as páginas; a errada é riscada.
func _escolher_palavra(opcao: int) -> void:
	var simbolo := papel.olhando
	sons.tocar("risco", -2.0)
	if lingua.escolher(simbolo, opcao):
		papel.olhando = lingua.lacuna(papel.pagina)
		papel.acertou = 1.0
		entendeu = simbolo
		pista_nivel = 0
		sem_progresso = 0
		sons.tocar("acendeu")
		sons.tocar("outro_a", -4.0)
	_salvar()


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
	if _pediu("#terra"):  # atalho de teste
		_sair()
		return
	if tentativas > 0:  # voltou no meio da partida
		_suave(sala, "ambiente", 0.62, 1.5)
		_suave(sala, "teto", _teto_da_fase(), 1.5)
		sala.pessoa.deitado = 0.0
		sala.pessoa.position = Vector2(Sala.VAOS[1], Personagem.NA_MESA)
		sala.pessoa.destino = sala.pessoa.position
		fase = Fase.QUARTA if capitulo == 1 and _quantas_acesas() == 3 else Fase.SALA
		return
	fase = Fase.DESPERTAR
	if capitulo == 3:
		_abrir_capitulo_3()
		return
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
	var primeira := dias.execucao == 2
	placa_letras = MISSAO.length()
	_suave(sala, "ambiente", 0.30, 1.4)
	await _espera(1.0)
	balao.pensar("De novo?" if primeira else "Outra vez.")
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
	balao.pensar("Eu já estive aqui. Só as formas mudaram." if primeira else _rumo())
	_suave(self, "placa_forca", 0.0, 1.2)
	dias.chegou(Capitulo2.Hora.ACORDAR)
	_salvar()


func _rumo() -> String:
	if lingua.sabe_tudo():
		return "Falta alguém escrever. Falta eu."
	return "Tem coisa no papel que eu ainda não li." if lingua.por_ler() >= 0 else "As formas mudaram. As regras, não."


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
	if capitulo == 2 and figura.is_empty() and lingua.certas.has(Lingua.FALTA):  # a mesa vazia também diz alguma coisa
		figura = Conversa.figura_de(Lingua.SIMBOLOS[Lingua.FALTA])
	var mesa := {"encaixes": sala.encaixes.duplicate(), "giros": sala.giros.duplicate()}
	while capitulo == 2 and not dias.fila.is_empty() and not dias.fila[0].comeco:  # a frase que já começou termina antes
		_dizer(dias.fila.pop_front())
	var roubado := capitulo == 1 and conversa.vai_intrometer(memoria.ultima(), figura)
	if roubado:
		conversa.intrometeu = true
		_escrever_de_fora(Conversa.INTRUSO, 0)
		await _espera(1.1)
	var antes := memoria.ultima()
	_escrever(figura, true)
	minhas = (minhas + [figura]).slice(-3)
	var na_senha := _na_senha()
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
	if na_senha == 3:
		_sair()
		return
	elif na_senha == 2:
		_fresta()
	if capitulo == 2 and _escreveu_a_dele():
		if lingua.sabe_tudo():
			_responderam()
			return
		_pensar_uma_vez("Eles leram. E eu ainda não li tudo o que eles escreveram.")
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
	_salvar()


func _metades(i: int, antes: Array[Vector2i], agora: Array[Vector2i]) -> Array[bool]:
	return Regras.metades(memoria.marcas, i, antes, agora)


## Da segunda tentativa em diante, cada luz acesa e cada palavra escrita fazem alguém dizer alguma coisa.
func _depois_de_puxar(figura: Array[Vector2i], nova: int, progresso: bool) -> void:
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	if nova >= 0:
		_mais_uma_luz()
	var respondem := dias.reagir(figura)
	_contar(progresso or respondem or Regras.pede_a_peca(figura))


func _mais_uma_luz() -> void:
	acaba_em = 3.4
	pista_nivel = 0
	sem_progresso = 0
	dias.chegou(Capitulo2.Hora.ACORDAR + _quantas_acesas())


## Quantas palavras da senha ele já escreveu, em ordem, sem nenhuma outra figura no meio.
func _na_senha() -> int:
	for n in [3, 2]:
		if minhas.size() >= n and range(n).all(func(k: int) -> bool: return minhas[minhas.size() - n + k] == Lingua.SENHA[k]):
			return n
	return 0


## "Alguém, juntos", uma logo depois da outra: a primeira anotação dele.
func _escreveu_a_dele() -> bool:
	return minhas.size() >= 2 and Lingua.PRIMEIRA_DELE.map(func(p: int) -> Array: return Lingua.SIMBOLOS[p]) == minhas.slice(-2)


## Duas palavras certas: a tela quase se abre.
func _fresta() -> void:
	sala.falha = 1.0
	sons.tocar("varrer", -4.0)
	await _suave(memoria, "abre", 0.05, 0.5).finished
	_pensar_uma_vez("Tem alguma coisa atrás da tela.")
	await _espera(1.1)
	_suave(memoria, "abre", 0.0, 0.5)


## Todo rastro entra na mesma fila, seja de quem for.
func _escrever(f: Array[Vector2i], meu: bool, quem := -1, junto := false) -> void:
	memoria.escrever(f, meu, quem, junto)
	calado = 0.0
	sons.tocar("risco", -5.0)


## Acende por um instante as metades que o rastro alcançou.
func _meia_luz(i: int, m: Array[bool], quanto := 0.95) -> void:
	sala.brilho[i] = Vector2(quanto if m[0] else 0.0, quanto if m[1] else 0.0)
	if m[0] or m[1]:
		segura_luz[i] = 2.6 if i == 3 else 0.9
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
		if not dias.fila.is_empty():
			return
		var falta_a_quarta := _quantas_acesas() == 3 and not sala.acesas[3]
		var por_ler := lingua.por_ler()
		var lista := Capitulo2.PISTAS_LUZES
		var etapa := 20
		if por_ler >= 0:
			etapa = por_ler
			lista = Conversa.lista_de(Capitulo2.PISTAS[por_ler])
			anotou = true
		elif lingua.sabe_tudo():
			etapa = 30
			lista = Capitulo2.PISTAS_ESCREVER
		elif falta_a_quarta:
			etapa = 10
			lista = Capitulo2.PISTAS_QUARTA
		if pista_etapa != etapa:
			pista_etapa = etapa
			pista_nivel = 0
		pista_nivel = clampi(pista_nivel, 1, PISTAS_MAXIMAS)
		balao.pensar(lista[pista_nivel - 1])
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
	return mini(conversa.etapa, Conversa.Etapa.COMPLETOU)


# ------------------------------------------------------------------ quem mais escreve

## A tela é de todos. Aqui se decide quando um rastro que não é daqui aparece.
func _o_outro(delta: float) -> void:
	if not (fase in [Fase.SALA, Fase.QUARTA]):
		return
	calado += delta
	if executando or bloqueado or papel.esta_aberto():
		return
	if (capitulo == 2 or fase == Fase.QUARTA) and Regras.pede_a_peca(memoria.ultima()):
		if capitulo == 1 and conversa.etapa == Conversa.Etapa.SOZINHO:
			if calado > 0.9:
				_alguem_completa()
		elif calado > COMPLETA_EM:
			_completar()
		return
	if capitulo == 2:
		_conversar(delta)
		return
	if fase == Fase.QUARTA:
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
			_escrever_de_fora(Conversa.figura_de(Conversa.ALHEIOS[conversa.alheios % Conversa.ALHEIOS.size()]), 0)
			conversa.alheios += 1
			_estranhar("Eu não fiz isso.")


## Um símbolo de cada vez. Quem está do outro lado não se mete entre as duas figuras de uma luz.
func _conversar(delta: float) -> void:
	if not dias.fila.is_empty():
		if dias.fila[0].comeco and _no_meio_de_uma_dupla():
			return
		dias.fila[0].espera -= delta
		if dias.fila[0].espera <= 0.0:
			_dizer(dias.fila.pop_front())
			_salvar()
		return
	if _quantas_acesas() == 4 and dedo < 0:
		acaba_em -= delta
		if acaba_em <= 0.0:
			_acabou_o_dia()


func _no_meio_de_uma_dupla() -> bool:
	for i in [2, 3]:
		if not sala.acesas[i] and memoria.ultima() == memoria.marcas[i][0]:
			return true
	return false


## Escreve na tela um símbolo da frase. No último, a frase inteira vai para a página de quem escreveu.
func _dizer(palavra: Dictionary) -> void:
	acaba_em = 3.4
	_escrever(Conversa.figura_de(Lingua.SIMBOLOS[palavra.s]), false, palavra.quem, not palavra.comeco)
	sala.falha = 0.5
	sons.tocar("outro_a", -7.0, TONS[palavra.quem])
	if not palavra.fim:
		return
	if palavra.quando != "":
		if lingua.anotar(palavra.quem, palavra.frase, palavra.quando, dias.execucao):
			anotou = true
		sala.papel_novo = 1.0
	var lida := lingua.ler(palavra.frase)
	if lida != "":
		_pensar_depois(lida)
	elif dias.execucao == 2 and _quantas_acesas() == 0:
		_estranhar("Alguém escreveu. De novo.")
	else:
		_estranhar("O papel guardou o que eles escreveram.")


## Dá um tempo para a tela mostrar antes de comentar.
func _pensar_depois(frase: String) -> void:
	await _espera(0.6)
	if fase == Fase.SALA and not executando and not bloqueado:
		sala.pessoa.olhar = Personagem.Lado.COSTAS
		balao.pensar(frase)


## O jogador deixou o meio vazio. Alguém, em outra sala, põe ali a peça que ele não tem.
func _completar() -> void:
	var quem := 0 if capitulo == 1 else dias.quem_ajuda()
	memoria.completar(quem)
	calado = 0.0
	parado = 0.0
	sala.falha = 1.0
	sons.tocar("encaixar", -2.0)
	sons.tocar("outro_a", -1.0, TONS[quem])
	var antes := memoria.penultima()
	var agora := memoria.ultima()
	for i in 4:
		var m := _metades(i, antes, agora)
		if not sala.acesas[i] and (m[0] or m[1]):
			_meia_luz(i, m)
	var acendeu := Regras.completa(memoria.marcas, 3, antes, agora) and not sala.acesas[3]
	if capitulo == 2:
		if acendeu:
			_acender(3)
			_mais_uma_luz()
		_salvar()
		return
	if acendeu:
		_acendeu_sozinha()
	else:
		_salvar()


## A primeira vez que isso acontece. Tudo para e a câmera chega perto, para o jogador ver a peça aparecer sozinha.
func _alguem_completa() -> void:
	bloqueado = true
	papel.mostrar(false)
	if alvo != "":
		_cancelar()
	balao.calar()
	sons.tema_para(-30.0, 1.2)
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(Sala.VAOS[3])
	_enquadrar(Memoria.RASTROS + Vector2(-60, 40), 2.1, 1.5)
	await _espera(2.3)
	_completar()
	await _espera(2.4)
	_enquadrar(TELA * 0.5, 1.0, 1.3)
	await _espera(1.2)
	balao.pensar("Eu não tenho essa peça.")
	await _espera(3.2)
	balao.pensar("Quem colocou?")
	sons.tema_para(-4.0, 4.0)
	conversa.etapa = Conversa.Etapa.COMPLETOU
	sem_progresso = 0
	bloqueado = false
	parado = 0.0
	_salvar()


## Leva a câmera até um ponto da sala, sem mostrar o que fica fora dela.
func _enquadrar(ponto: Vector2, escala: float, duracao: float) -> void:
	_suave(mundo, "scale", Vector2.ONE * escala, duracao)
	_suave(mundo, "position", TELA * 0.5 - (ponto - TELA * 0.5) * escala, duracao)


## As luzes daqui respondem à memória, e não a quem escreveu nela.
func _escrever_de_fora(f: Array[Vector2i], quem: int) -> void:
	var antes := memoria.ultima()
	_escrever(f, false, quem)
	sala.falha = 1.0
	sons.tocar("outro_b", -13.0)
	for i in 4:
		var m := _metades(i, antes, f)
		if not sala.acesas[i] and (m[0] or m[1]):
			_meia_luz(i, m)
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


## As duas marcas foram completadas por outra pessoa. A luz acende sem ninguém puxar a alavanca aqui.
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
	await _espera(2.6)
	balao.pensar("Eu não puxei a alavanca.", 3.0)
	await _espera(3.6)
	_escrever(Conversa.figura_de(Lingua.SIMBOLOS[0]), false, 0)  # a primeira palavra dirigida a ele
	sala.falha = 0.8
	sons.tocar("outro_a", -2.0)
	await _espera(1.6)
	balao.pensar("Tem alguém aí.", 2.6)
	await _espera(3.0)
	fase = Fase.AFASTAR
	_afastar()


# ------------------------------------------------------------------ afastamento

func _afastar() -> void:
	balao.calar()
	# Quem está ao lado tem na mão a peça que falta aqui
	vizinha = _nova_sala([Regras.VAZIO, Regras.VAZIO, Regras.VAZIO] as Array[int], Sala.VAOS[1], Vector2.ONE)
	vizinha.pessoa.olhar = Personagem.Lado.COSTAS
	vizinha.na_mao = Regras.ESTRELA
	vizinha.pessoa.carrega = true
	var copias: Array[Sala] = []
	var mesas: Array = [[4, 0, -1], [-1, 5, -1], [2, -1, 1]]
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
	_guardar_capitulo(2)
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


## Primeiro se vê, da sala ao lado, o que aconteceu aqui: alguém deixa um buraco e quem tem a peça completa.
## Depois todos escrevem, cada vez mais depressa, e todas as telas mudam no mesmo instante.
func _conversar_de_longe() -> void:
	await _espera(3.2)
	_escrever(Conversa.figura_de([Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.BURACO, 0), Vector2i(Regras.TRIANGULO, 0)]), false, 1)
	multidao.pulsar()
	await _espera(1.5)
	vizinha.na_mao = -1
	vizinha.pessoa.alcancar(Sala.ENCAIXES[1])
	vizinha.encaixes[1] = Regras.ESTRELA
	vizinha.pecas[Regras.ESTRELA] = Sala.ENCAIXES[1]
	sons.tocar("encaixar", -8.0)
	await _espera(0.7)
	vizinha.pessoa.alcancar(Sala.ALAVANCA, 0.6)
	_suave(vizinha, "alavanca", 1.0, 0.2)
	await _espera(0.5)
	_suave(vizinha, "alavanca", 0.0, 0.6)
	memoria.completar(0)
	multidao.pulsar()
	sons.tocar("outro_a", -6.0)
	await _espera(1.3)
	var falas: Array = Lingua.SIMBOLOS + Lingua.SENHA + [Regras.TERCEIRA_AGORA, Regras.SEGUNDA, Regras.QUARTA_AGORA]
	var ritmo := 1.0
	var n := 0
	while fase == Fase.AFASTAR and mundo.scale.x > Multidao.APAGA_PULSO:
		memoria.escrever(Conversa.figura_de(falas[(n * 5 + 3) % falas.size()]), false, n % 3)
		multidao.pulsar()
		if n < 9:
			sons.tocar("risco", -10.0 - n * 2.0)
		n += 1
		await _espera(ritmo)
		ritmo = maxf(0.24, ritmo * 0.93)


# ------------------------------------------------------------------ fim de uma tentativa e saída

## As quatro luzes acesas encerram o dia. Tudo se apaga, e ele acorda na próxima tentativa.
func _acabou_o_dia() -> void:
	bloqueado = true
	fase = Fase.ENTRE
	papel.mostrar(false)
	if alvo != "":
		_cancelar()
	_largar_a_outra()
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	balao.pensar("Quatro luzes. E nada muda.")
	await _espera(2.6)
	_cortar_a_luz()
	await _espera(1.4)
	dias.nova_tentativa()
	_recomecar()
	_gravar(false)
	letreiro_modo = "tentativa"
	await _suave(self, "letreiro_forca", 1.0, 0.5).finished
	await _espera(1.6)
	await _suave(self, "letreiro_forca", 0.0, 0.5).finished
	_despertar()


func _cortar_a_luz() -> void:
	balao.calar()
	sons.tocar("varrer")
	sala.falha = 1.0
	sala.acesas.fill(false)
	sala.vista.fill(0.0)
	sala.aviso_marca.fill(0.0)
	for qual: String in ["ambiente", "teto", "lampiao_forca"]:
		_suave(sala, qual, 0.0, 0.5)


func _recomecar() -> void:
	sala.arrumar()
	sala.pessoa.deitado = 1.0
	sala.pessoa.position = Personagem.DEITADO
	sala.pessoa.destino = Personagem.DEITADO
	sala.apagado = 0.0
	luminaria = true
	memoria.apagados = memoria.rastros.slice(-3).map(func(r: Dictionary) -> Array: return r.f)  # fica no vidro
	memoria.rastros.clear()
	memoria.marcas = dias.marcas
	memoria.forca = 0.0
	minhas = []
	papel.registros = []
	sala.linhas = 0
	lados_vistos.clear()
	tentativas = 0
	sem_progresso = 0
	pista_nivel = 0
	pista_etapa = -1
	bloqueado = false
	parado = 0.0


## Ele escreveu, e os três respondem ao mesmo tempo. O capítulo 2 acaba aqui.
func _responderam() -> void:
	bloqueado = true
	fase = Fase.ENTRE
	papel.mostrar(false)
	dias.fila = []
	balao.calar()
	if alvo != "":
		_cancelar()
	_largar_a_outra()
	_guardar_capitulo(3)
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(Sala.VAOS[1])
	sons.tema_para(-30.0, 1.2)
	await _espera(2.2)
	for q in 3:
		_escrever(Conversa.figura_de(Lingua.SIMBOLOS[Lingua.JUNTOS]), false, q)
		sala.falha = 0.6
		sons.tocar("outro_a", 0.0, TONS[q])
		await _espera(0.9)
	for i in 4:  # ninguém puxou nada: as luzes daqui acendem com as deles
		if not sala.acesas[i]:
			_acender(i)
			await _espera(0.35)
	sons.tema_para(-2.0, 3.0)
	await _espera(1.4)
	balao.pensar("Eles me leram.", 2.6)
	await _espera(3.4)
	balao.pensar("Agora eu também anoto.", 2.8)
	await _espera(3.6)
	_cortar_a_luz()
	await _espera(1.6)
	_passar_o_tempo()


## O número da tentativa conta sozinho quanto tempo passou.
func _passar_o_tempo() -> void:
	salto = dias.execucao
	letreiro_modo = "salto"
	await _suave(self, "letreiro_forca", 1.0, 0.5).finished
	await _espera(1.0)
	var t := raiz.create_tween()
	t.tween_property(self, "salto", float(Capitulo3.TENTATIVA), 6.5).set_trans(Tween.TRANS_EXPO).set_ease(Tween.EASE_IN_OUT)
	var n := 0
	while t.is_running():  # no escuro, a conversa continua sem parar
		_rabiscar(n % 3)
		sons.tocar("letra", -6.0)
		n += 1
		await _espera(0.13)
	sons.tocar("trava")
	await _espera(2.4)
	await _suave(self, "letreiro_forca", 0.0, 0.7).finished
	_comecar_capitulo_3()
	_despertar()


# ------------------------------------------------------------------ capítulo 3

func _comecar_capitulo_3() -> void:
	capitulo = 3
	dias.acaso.randomize()
	dias.comecar()
	_recomecar()
	salto = Capitulo3.TENTATIVA


## Ele acorda e a conversa já está acontecendo. A tela só tem símbolos; embaixo dela vai a tradução.
func _abrir_capitulo_3() -> void:
	_suave(sala, "ambiente", 0.62, 1.6)
	_suave(sala, "teto", 0.36, 1.6)
	await _espera(1.0)
	await _suave(sala.pessoa, "deitado", 0.0, 0.6).finished
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.destino = Vector2(Sala.VAOS[1], Personagem.NA_MESA)
	fase = Fase.CONVERSA
	for i in 4:  # a missão virou rotina
		_acender(i)
		await _espera(0.22)
	await _espera(0.8)
	balao.pensar("Acordei atrasado. Eles já começaram.", 3.0)
	for n in 6:
		_rabiscar(n % 3)
		await _espera(0.5)
	await _espera(0.6)
	balao.calar()
	await _espera(0.5)
	letreiro_modo = "conversa"
	letreiro_forca = 1.0
	for passo: Dictionary in Capitulo3.CENA:
		if not passo.has("opcoes"):
			await _falar(passo)
			continue
		var qual := await _escolher_resposta(passo.opcoes)
		await _falar({"quem": Capitulo3.EU, "texto": passo.opcoes[qual]})
		for resposta: Dictionary in passo.respostas[qual]:
			await _falar(resposta)
	fala = {}
	for n in 8:  # todas as salas escrevem juntas
		_rabiscar(n % 3)
		await _espera(0.16)
	sala.falha = 1.0
	sons.tocar("varrer", -4.0)
	await _suave(memoria, "abre", 0.14, 1.6).finished
	balao.pensar("Tem alguma coisa atrás da tela.", 3.4)
	await _espera(4.2)
	_apagar_progresso()
	sons.tema_para(Sons.MUDO, 1.4)
	_cortar_a_luz()
	await _suave(memoria, "abre", 0.0, 0.5).finished
	fase = Fase.ENTRE
	await _espera(1.8)
	letreiro_forca = 0.0
	letreiro_modo = "fim_da_abertura"
	fase = Fase.FIM
	_suave(self, "letreiro_forca", 1.0, 2.0)


func _rabiscar(quem: int) -> void:
	memoria.escrever(Conversa.figura_de(Capitulo3.FIGURAS[dias.acaso.randi_range(0, Capitulo3.FIGURAS.size() - 1)]), quem < 0, quem)
	sons.tocar("risco", -14.0)


## Uma fala fica o bastante para ser lida com calma. Um toque mostra o resto dela, e outro passa adiante.
func _falar(passo: Dictionary) -> void:
	fala = passo
	fala_letras = 0.0
	adiante = false
	if passo.quem == Capitulo3.EU:
		sala.pessoa.alcancar(sala.pega_da_alavanca(), 0.5)
		sons.tocar("alavanca", -4.0)
		sala.falha = 0.3
	else:
		sons.tocar("outro_a", -9.0, TONS[passo.quem])
	var tamanho: int = passo.texto.length()
	for n in clampi(floori(tamanho / 12.0), 2, 4):
		_rabiscar(passo.quem)
		await _espera(0.2)
	var fim := relogio + 2.4 + tamanho * 0.085
	while relogio < fim:
		if adiante:
			adiante = false
			if fala_letras >= tamanho:
				break
			fala_letras = tamanho
		await get_tree().process_frame
	await _espera(0.15)


func _escolher_resposta(textos: Array) -> int:
	fala = {}
	escolhida = -1
	await _espera(0.3)
	opcoes = textos
	sons.tocar("papel", 2.0)
	while escolhida < 0:
		await get_tree().process_frame
	opcoes = []
	sons.tocar("encaixar")
	return escolhida


func caixa_da_opcao(i: int) -> Rect2:
	return Rect2(34, 700 + i * 96, 472, 84)


## "Ver mundo juntos". A tela se parte no meio, e do outro lado está a Terra.
func _sair() -> void:
	bloqueado = true
	fase = Fase.ENTRE
	papel.mostrar(false)
	_apagar_progresso()
	balao.calar()
	if alvo != "":
		_cancelar()
	sala.pessoa.deitado = 0.0
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.destino = Vector2(Sala.VAOS[1], Personagem.NA_MESA)
	memoria.forca = 1.0
	sons.tema_para(Sons.MUDO, 1.6)
	sala.falha = 1.0
	await _espera(1.0)
	sons.tocar("varrer")
	_acender_a_luminaria(false)
	_suave(sala, "teto", 0.0, 0.8)
	_suave(sala, "ambiente", 0.85, 3.0)
	_suave(memoria, "abre", 1.0, 3.0)
	for n in 5:  # as luzes da missão se apagam: não eram a saída
		sons.tocar("risco", -6.0 - n)
		await _espera(0.35)
	sala.acesas.fill(false)
	await _espera(2.6)
	# A câmera atravessa a tela
	sons.terra.play()
	var meio := Memoria.VIDRO.get_center() - TELA * 0.5
	var perto := 5.2
	var t := raiz.create_tween().set_parallel()
	t.tween_property(mundo, "scale", Vector2.ONE * perto, 3.2).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	t.tween_property(mundo, "position", TELA * 0.5 - meio * perto, 3.2).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	await _espera(1.6)
	terra.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	terra.mostrar(0.0)
	lugar_da_terra.modulate.a = 0.0
	lugar_da_terra.visible = true
	_suave(lugar_da_terra, "modulate:a", 1.0, 1.8)
	letreiro_modo = "terra"
	letreiro_forca = 1.0
	var filme := raiz.create_tween()
	filme.tween_method(terra.mostrar, 0.0, Terra.DURACAO, Terra.DURACAO)
	await t.finished
	mundo.visible = false
	await filme.finished
	await _suave(lugar_da_terra, "modulate:a", 0.0, 2.6).finished
	lugar_da_terra.visible = false
	terra.render_target_update_mode = SubViewport.UPDATE_DISABLED
	letreiro_forca = 0.0
	letreiro_modo = "fim_da_terra"
	fase = Fase.FIM
	_suave(self, "letreiro_forca", 1.0, 2.0)


# ------------------------------------------------------------------ papel, progresso e pausa

## Um capítulo acabou. Do que houve nele, só o papel passa para o próximo.
func _guardar_capitulo(qual: int) -> void:
	var c := ConfigFile.new()
	c.set_value("jogo", "versao", VERSAO)
	c.set_value("jogo", "capitulo", qual)
	c.set_value("jogo", "comecou", false)
	c.set_value("jogo", "registros", papel.registros)
	c.save(arquivo)


func _comecar_capitulo_2(registros: Array) -> void:
	capitulo = 2
	papel.lingua = lingua
	dias.acaso.randomize()
	dias.comecar()
	memoria.marcas = dias.marcas
	papel.registros = registros
	sala.linhas = registros.size()
	# O que apareceu sozinho na tela da primeira vez agora está nos registros
	lingua.anotar(0, [Lingua.ALGUEM], "depois da 4ª luz", 1)


## Atalhos de teste: o endereço terminado em #capitulo2 abre na tentativa nº 2, em #capitulo3 abre
## depois do salto no tempo, e em #terra vai direto ao que há lá fora.
func _pediu(qual: String) -> bool:
	return OS.has_feature("web") and str(JavaScriptBridge.eval("location.hash", true)) == qual


## O papel de quem terminou a primeira tentativa, para o atalho.
func _papel_do_capitulo_1() -> Array:
	var linhas: Array = []
	for f: Array[Vector2i] in [Regras.TERCEIRA_ANTES, Regras.TERCEIRA_AGORA, Regras.QUARTA_ANTES, Regras.QUARTA_AGORA]:
		var r := Regras.mesa_de(f)
		var quarta := f[1].x == Regras.ESTRELA
		if quarta:
			f = [f[0], Vector2i(Regras.BURACO, 0), f[2]]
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
	c.set_value("jogo", "dias", dias.guardar())
	c.set_value("jogo", "lingua", lingua.guardar())
	c.set_value("jogo", "minhas", minhas)
	c.set_value("jogo", "apagados", memoria.apagados)
	c.set_value("jogo", "registros", papel.registros)
	c.set_value("jogo", "tentativas", tentativas)
	c.set_value("jogo", "etapa", conversa.etapa)
	c.set_value("jogo", "intrometeu", conversa.intrometeu)
	c.set_value("jogo", "alheios", conversa.alheios)
	c.set_value("jogo", "rastros", memoria.rastros)
	c.set_value("jogo", "estranhou", estranhou.keys())
	c.save(arquivo)


func _carregar() -> void:
	var c := ConfigFile.new()
	var tem: bool = c.load(arquivo) == OK and c.get_value("jogo", "versao", 0) == VERSAO
	if _pediu("#capitulo2") and not (tem and c.get_value("jogo", "capitulo") == 2):
		_comecar_capitulo_2(_papel_do_capitulo_1())
		return
	if _pediu("#capitulo3"):
		_comecar_capitulo_3()
		return
	if not tem:
		return
	if c.get_value("jogo", "capitulo") == 3:
		_comecar_capitulo_3()
		return
	if c.get_value("jogo", "capitulo") == 2:
		_comecar_capitulo_2(c.get_value("jogo", "registros"))
		if c.has_section_key("jogo", "dias"):
			dias.restaurar(c.get_value("jogo", "dias"))
			lingua.restaurar(c.get_value("jogo", "lingua"))
			memoria.marcas = dias.marcas
			memoria.apagados = c.get_value("jogo", "apagados")
			for q: String in c.get_value("jogo", "estranhou"):
				estranhou[q] = true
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
	conversa.alheios = c.get_value("jogo", "alheios")
	memoria.rastros.assign(c.get_value("jogo", "rastros"))
	alheio_em = 12.0
	acaba_em = 3.4
	minhas = c.get_value("jogo", "minhas")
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
		_centralizar("Não é só alguém.", 800, 36, Balao.TINTA)
	elif letreiro_modo == "tentativa":
		_centralizar("Tentativa nº %d" % dias.execucao, 490, 48, Balao.TINTA)
	elif letreiro_modo == "terra":
		if terra.fala() != "":
			var larga := balao.fonte.get_string_size(terra.fala(), HORIZONTAL_ALIGNMENT_LEFT, -1, 32).x + 40.0
			var y := TELA.y + raiz.position.y - 104.0  # perto do fim da tela, em qualquer altura
			letreiro.draw_rect(Rect2(270 - larga * 0.5, y, larga, 52), Color(Balao.FUNDO, 0.82 * lugar_da_terra.modulate.a))
			_centralizar(terra.fala(), y + 36, 32, Color(Balao.TINTA, lugar_da_terra.modulate.a))
	elif letreiro_modo == "salto":
		_centralizar("Tentativa nº %s" % Capitulo3.numero(roundi(salto)), 490, 48, Balao.TINTA)
	elif letreiro_modo == "conversa":
		_desenhar_conversa()
	else:
		var acabou := letreiro_modo in ["fim_da_terra", "fim_da_abertura"]
		_centralizar("M E T A L E P S I S", 440, 48, Sala.AMBAR)
		_centralizar("Fim do protótipo" if acabou else "Tentativa nº 2", 500, 32, Color(Balao.TINTA, 0.7))
		_centralizar("Toque para voltar à tentativa nº 1" if acabou else "Toque para despertar", 640, 28, Color(Balao.TINTA, 0.5 + 0.3 * sin(relogio * 2.0)))


func _desenhar_conversa() -> void:
	if not fala.is_empty():
		var cor: Color = Memoria.CLARO if fala.quem < 0 else Memoria.CORES[fala.quem]
		var r := CAIXA_DA_FALA
		letreiro.draw_rect(r.grow(3), cor)
		letreiro.draw_rect(r, Balao.FUNDO.lightened(0.02))
		letreiro.draw_string(balao.fonte, r.position + Vector2(16, 28), "Eu" if fala.quem < 0 else Capitulo3.NOMES[fala.quem], HORIZONTAL_ALIGNMENT_LEFT, -1, 28, cor)
		var faltam := int(fala_letras)
		var linhas := balao.quebrar(fala.texto)
		for i in linhas.size():
			letreiro.draw_string(balao.fonte, r.position + Vector2(16, 57 + i * 28), linhas[i].left(maxi(0, faltam)), HORIZONTAL_ALIGNMENT_LEFT, -1, 30, Balao.TINTA)
			faltam -= linhas[i].length()
	for i in opcoes.size():
		var r := caixa_da_opcao(i)
		letreiro.draw_rect(r, Memoria.CLARO)
		letreiro.draw_rect(r.grow(-3), Balao.FUNDO.lightened(0.02))
		var larga := balao.fonte.get_string_size(opcoes[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 32).x
		letreiro.draw_string(balao.fonte, Vector2(270 - larga * 0.5, r.get_center().y + 10), opcoes[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 32, Balao.TINTA)


func _centralizar(texto: String, y: float, tamanho: int, cor: Color) -> void:
	var larga := balao.fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x
	cor.a *= letreiro_forca
	letreiro.draw_string(balao.fonte, Vector2(270 - larga * 0.5, y), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)
