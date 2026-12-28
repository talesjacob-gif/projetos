extends Node2D
## Metalepsis B: capítulos 1 e 2 e a abertura do 3. Aqui ficam os toques, a ordem dos acontecimentos e o progresso.
## As regras das luzes estão em regras.gd, o que a tela pede a todas as salas em pedido.gd, os capítulos em
## capitulo2.gd e capitulo3.gd e o desenho em sala.gd e memoria.gd.
## Antes de o jogador acertar, só há dicas visuais. Os pensamentos vêm depois, para confirmar.

enum Fase { DORMINDO, DESPERTAR, SALA, QUARTA, ENTRE, AFASTAR, FIM, CONVERSA }

const TELA := Vector2(540, 960)
const MISSAO := "Acenda as quatro luzes."
const ARQUIVO := "user://metalepsis_b.cfg"
const VERSAO := 9

const TOQUE_MAXIMO := 14.0  # até aqui, em unidades da tela, é toque; acima disso, arraste
const IMA := 30.0  # distância, em pixels da sala, para a peça pular para o encaixe
const TEMPO_LUZ := 0.30  # intervalo entre as luzes quando a corrente passa pelo painel
const ESPERA_DA_MAO := 0.35  # o máximo que uma ação espera ele chegar
const ERROS_POR_DICA := 3
const DICA_MAXIMA := 3  # 1: a marca pulsa; 2: a peça certa brilha; 3: o lugar e o giro dela aparecem no encaixe
const PARADO_DEMAIS := 20.0  # parado, a dica também avança
const SEGURAR_TETO := 2.5

const CAIXA_DA_FALA := Rect2(34, 388, 472, 80)
const TONS: Array[float] = [1.0, 1.19, 0.84, 1.09, 0.93]  # as vozes dos outros
## O que ele pensa quando cada uma das três primeiras luzes acende. Só confirma o que o jogador fez.
const ENTENDEU: Array[String] = ["A mesma figura. E a luz acendeu.", "A de fora gira as de dentro.", "Uma, e logo depois a outra."]
## A fresta na tela cresce a cada ajuda: a da quarta luz e as quatro do capítulo 2.
const FRESTA: Array[float] = [0.03, 0.05, 0.075, 0.095, 0.115]

var fase := Fase.DORMINDO
var capitulo := 1
var sorteio := Capitulo2.new()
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
var erros := 0  # tentativas seguidas sem nada de novo
var dica := 0  # de 0 a DICA_MAXIMA
var lados_vistos: Dictionary[int, bool] = {}
var memoria := Memoria.new()
var calado := 0.0  # tempo desde que algo apareceu na tela
var alheio_em := 0.0
var alheios := 0
var pisca_em := 14.0
var segura_luz: Array[float] = [0.0, 0.0, 0.0, 0.0]
var estranhou: Dictionary[String, bool] = {}  # pensamentos que só aparecem uma vez
var mexeu_peca := false
var luminaria := true
var placa_forca := 0.0
var placa_letras := 0
var letreiro_forca := 0.0
var letreiro_modo := ""
var salto := 0.0  # o número da tentativa enquanto o tempo passa
var fala: Dictionary = {}  # {eu, texto}: o que está sendo dito no capítulo 3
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
		if fase in [Fase.SALA, Fase.QUARTA, Fase.CONVERSA] and placa_forca < 0.6 and i <= _quantas_acesas():  # uma marca de cada vez
			alvo_vista = 1.0
		if alvo_vista > sala.vista[i]:
			sala.vista[i] = move_toward(sala.vista[i], alvo_vista, delta * 0.9)
		sala.aviso_marca[i] = move_toward(sala.aviso_marca[i], 0.0, delta * 0.35)
		segura_luz[i] = maxf(0.0, segura_luz[i] - delta)
		if segura_luz[i] <= 0.0:
			sala.brilho[i] = sala.brilho[i].lerp(_repouso(i), minf(1.0, delta * 3.2))
	sala.papel_novo = move_toward(sala.papel_novo, 0.0, delta * 2.0)
	_convidar(delta)
	_guardar_pecas(delta)
	_os_outros(delta)
	_mostrar_dica(delta)
	_segurar_teto(delta)
	sala.atualizar(delta)
	var tela_ligada := fase in [Fase.SALA, Fase.QUARTA, Fase.AFASTAR, Fase.CONVERSA] or (capitulo > 1 and fase == Fase.ENTRE)
	memoria.forca = move_toward(memoria.forca, (1.0 - placa_forca) if tela_ligada else 0.0, delta * 1.4)
	var com_pedido := memoria.pedido != null and fase != Fase.DESPERTAR and placa_forca < 0.6
	memoria.mostra_pedido = move_toward(memoria.mostra_pedido, 1.0 if com_pedido else 0.0, delta * 1.4)
	memoria.mostra_marcas = move_toward(memoria.mostra_marcas, 0.0 if memoria.pedido else 1.0, delta * 1.4)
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
	if fase in [Fase.SALA, Fase.QUARTA] and not executando and not bloqueado and dedo < 0 and parado > 7.0:
		if not mexeu_peca and capitulo == 1:
			onde = sala.pecas[Regras.TRIANGULO]
		elif tentativas == 0 and capitulo == 1 or dica == DICA_MAXIMA and _mesa_pronta():
			onde = sala.pega_da_alavanca()
	if onde == Vector2.ZERO:
		sala.convite_forca = move_toward(sala.convite_forca, 0.0, delta * 3.0)
	else:
		sala.convite = onde
		sala.convite_forca = maxf(0.0, sin((parado - 7.0) * 2.6)) if fmod(parado - 7.0, 4.8) < 1.21 else 0.0


## Quanto de cada metade da luz fica aceso sozinho.
func _repouso(i: int) -> Vector2:
	if sala.acesas[i]:
		return Vector2.ONE * 0.86
	if memoria.pedido and i == memoria.luz_do_pedido:
		if capitulo == 1:  # cada par do pedido é uma metade
			return Vector2(0.86 if memoria.pedido.completo(0) else 0.0, 0.86 if memoria.pedido.completo(1) else 0.0)
		return Vector2.ONE * 0.5 * memoria.pedido.quanto()
	if i == 2 and _espera_a_segunda():
		return Vector2(0.86, 0.0)
	return Vector2.ZERO


## Na terceira luz, a primeira figura já foi escrita e a segunda ainda não.
func _espera_a_segunda() -> bool:
	return capitulo == 1 and _luz_da_vez() == 2 and memoria.ultima() == Regras.TERCEIRA_ANTES


# ------------------------------------------------------------------ dicas

## A figura que faz a partida andar agora. Vazia quando a vez é dos outros.
func _o_que_falta() -> Array[Vector2i]:
	if memoria.pedido:
		return memoria.pedido.falta_a_minha()
	if capitulo == 1 and fase == Fase.SALA and _luz_da_vez() in [0, 1, 2]:
		return Regras.falta_escrever(_luz_da_vez(), memoria.ultima())
	return []


## O próximo gesto na mesa, ou {} se ela já está pronta. Num pedido, a peça serve em qualquer encaixe.
func _gesto() -> Dictionary:
	var falta := _o_que_falta()
	if memoria.pedido and Regras.peca_sozinha(Regras.figura(sala.encaixes, sala.giros)) == falta[0]:
		return {}
	return Regras.proximo_gesto(falta, sala.encaixes, sala.giros)


func _mesa_pronta() -> bool:
	return not _o_que_falta().is_empty() and _gesto().is_empty()


## Nada aqui explica com palavras. Quem erra ou fica parado vê cada vez mais, até a peça e o lugar dela.
func _mostrar_dica(delta: float) -> void:
	var vale := fase in [Fase.SALA, Fase.QUARTA] and not bloqueado and placa_forca < 0.6 and not _o_que_falta().is_empty()
	if not vale or papel.esta_aberto():
		sala.dica = {}
		memoria.pisca_marca = Vector2i(-1, -1)
		return
	if not executando and dedo < 0 and parado > PARADO_DEMAIS:
		parado = 0.0
		_aumentar_dica()
	var luz := _luz_da_vez()
	var segunda := _espera_a_segunda()
	memoria.pisca_marca = Vector2i(luz, 1 if segunda else 0)
	memoria.pisca_quanto = move_toward(memoria.pisca_quanto, 0.85 if segunda or dica > 0 else 0.0, delta)
	memoria.chama = move_toward(memoria.chama, 0.55 if dica == 0 else 1.0, delta)
	sala.dica = _gesto()
	sala.dica_peca = move_toward(sala.dica_peca, 1.0 if dica >= 2 else 0.0, delta * 1.5)
	sala.dica_lugar = move_toward(sala.dica_lugar, 1.0 if dica >= 3 else 0.0, delta * 1.5)


func _aumentar_dica() -> void:
	erros = 0
	if dica < DICA_MAXIMA:
		dica += 1
		sons.tocar("letra", -2.0)


func _esquecer_dica() -> void:
	erros = 0
	dica = 0
	parado = 0.0
	sala.dica_peca = 0.0
	sala.dica_lugar = 0.0


func _contar(progresso: bool) -> void:
	if progresso:
		erros = 0
		return
	erros += 1
	if erros >= ERROS_POR_DICA:
		_aumentar_dica()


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
		["papel", -1, Sala.MAQUINA + Vector2(-3, 6), Vector2(26, 28)], ["teto", -1, Sala.TETO, Vector2(34, 21)]]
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
		if memoria.rastros.size() < Memoria.CABEM:
			_estranhar("Já tinha coisa escrita aqui.")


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
	if i < 0 and Papel.FOLHA.has_point(p):
		return
	papel.mostrar(false)
	sons.tocar("papel", 4.0)
	if i >= 0:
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
	if _pediu("#terra"):  # atalho de teste
		_sair()
		return
	if papel.registros.size() > 0 or memoria.pedido:  # voltou no meio da partida
		_suave(sala, "ambiente", 0.62, 1.5)
		_suave(sala, "teto", _teto_da_fase(), 1.5)
		sala.pessoa.deitado = 0.0
		sala.pessoa.position = Vector2(Sala.VAOS[1], Personagem.NA_MESA)
		sala.pessoa.destino = sala.pessoa.position
		fase = Fase.QUARTA if capitulo == 1 and _quantas_acesas() == 3 else Fase.SALA
		calado = 0.0
		if not memoria.pedido and (fase == Fase.QUARTA or capitulo == 2):
			_novo_pedido()
		elif memoria.pedido and memoria.pedido.tudo():
			_pedido_completo()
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
	placa_letras = MISSAO.length()
	_suave(sala, "ambiente", 0.30, 1.4)
	await _espera(1.0)
	balao.pensar("De novo?")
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
	_novo_pedido()
	fase = Fase.SALA
	balao.pensar("A fresta continua ali.")
	_suave(self, "placa_forca", 0.0, 1.2)
	_salvar()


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
	var antes := memoria.ultima()
	memoria.escrever(figura, true)
	calado = 0.0
	sons.tocar("risco", -5.0)
	var resultado: Array = []
	var progresso := false
	var nova := -1
	for i in memoria.marcas.size():
		var m := Regras.metades(i, antes, figura)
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
		resultado.append([m[0] or sala.acesas[i], m[1] or sala.acesas[i]])
		await _espera(TEMPO_LUZ)
	if memoria.pedido:
		progresso = _responder(figura)
		await _espera(TEMPO_LUZ)
	while resultado.size() < 4:
		resultado.append(_lados_acesos(resultado.size()))
	sala.corrente = -1.0
	await _espera(0.9)
	_anotar(mesa, figura, resultado)
	executando = false
	parado = 0.0
	if nova >= 0:
		await _depois_de_acender(nova)
	elif memoria.pedido and memoria.pedido.tudo():
		_pedido_completo()
		return
	else:
		_contar(progresso)
	_salvar()


func _lados_acesos(i: int) -> Array:
	var r := _repouso(i)
	return [sala.acesas[i] or (r.x > 0.8), sala.acesas[i] or (r.y > 0.8)]


## A peça daqui entra num lugar vago. Se ela já estava em outro, só muda de lugar: ele tem uma de cada.
func _responder(figura: Array[Vector2i]) -> bool:
	var i := memoria.pedido.serve(figura)
	if i < 0:
		sons.tocar("trava")
		var peca := Regras.peca_sozinha(figura)  # certa, mas sem lugar vago: não conta como erro
		return memoria.pedido.falta_a_minha().is_empty() or memoria.pedido.lugares.any(func(l: Dictionary) -> bool: return l.dono == Pedido.Dono.EU and l.p == peca)
	var grupo: int = memoria.pedido.lugares[i].grupo
	memoria.ocupar(i, true)
	sons.tocar("encaixar")
	sons.tocar("acendeu", -6.0)
	_esquecer_dica()
	if memoria.pedido.completo(grupo) and not memoria.pedido.tudo():
		_pensar_depois("Faltava uma. E eu tinha." if capitulo == 1 else "Faltava a minha.")
	return true


## Acende por um instante as metades que o rastro alcançou.
func _meia_luz(i: int, m: Array[bool]) -> void:
	sala.brilho[i] = Vector2(0.95 if m[0] else 0.0, 0.95 if m[1] else 0.0)
	if m[0] or m[1]:
		segura_luz[i] = 0.9
		sons.tocar("luz%d" % (i + 1), -5.0)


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
	_esquecer_dica()
	sala.pessoa.olhar = Personagem.Lado.FRENTE
	balao.pensar(ENTENDEU[i])
	alheio_em = 5.0
	if _quantas_acesas() < 3:
		return
	fase = Fase.QUARTA
	await _espera(2.4)
	_novo_pedido()


# ------------------------------------------------------------------ a tela é de todos

## A luz da vez pede alguma coisa a todas as salas.
func _novo_pedido() -> void:
	memoria.luz_do_pedido = _luz_da_vez()
	memoria.pedido = Pedido.da_quarta_luz() if capitulo == 1 else sorteio.pedido(_luz_da_vez())
	memoria.mostra_pedido = 0.0
	calado = -1.6
	_esquecer_dica()
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(Sala.LUZES[memoria.luz_do_pedido].x)


## Quanto cada um demora para responder. Quanto mais gente, mais depressa.
func _demora() -> float:
	if memoria.pedido.lugares.size() > 6:
		return 0.09
	return 2.4 if capitulo == 1 else 0.9


func _os_outros(delta: float) -> void:
	if not (fase in [Fase.SALA, Fase.QUARTA]):
		return
	calado += delta
	if executando or bloqueado or papel.esta_aberto():
		return
	if memoria.pedido:
		var i := memoria.pedido.dos_outros()
		if i < 0 or calado < _demora():
			return
		if capitulo == 1 and memoria.pedido.lugares.any(func(l: Dictionary) -> bool: return l.dono == Pedido.Dono.EU and l.grupo == memoria.pedido.lugares[i].grupo):
			_alguem_ajuda(i)
		else:
			_chega_a_de_alguem(i)
		return
	if capitulo > 1 or fase == Fase.QUARTA:
		return
	if _quantas_acesas() == 0:  # no começo a tela só pisca, sem motivo
		pisca_em -= delta
		if pisca_em <= 0.0:
			pisca_em = randf_range(13.0, 21.0)
			sala.falha = 0.7
			sons.tocar("letra", -4.0)
	elif _quantas_acesas() == 1 and alheios < 2:  # algo aparece na tela em outra cor, sem ninguém puxar nada aqui
		alheio_em -= delta
		if alheio_em <= 0.0 and calado > 2.5:
			alheio_em = 34.0
			memoria.escrever(Regras.figura_de(Memoria.DE_ANTES[alheios]), false)
			alheios += 1
			calado = 0.0
			sala.falha = 1.0
			sons.tocar("risco", -5.0)
			sons.tocar("outro_b", -13.0)
			_estranhar("Eu não fiz isso.")


## A peça de outra sala entra num lugar vago, na cor deles.
func _chega_a_de_alguem(i: int) -> void:
	memoria.ocupar(i, false)
	calado = 0.0
	parado = 0.0
	sala.falha = maxf(sala.falha, 0.5)
	var muitos := memoria.pedido.lugares.size() > 6
	sons.tocar("encaixar", -14.0 if muitos else -3.0)
	if not muitos or i % 5 == 0:
		sons.tocar("outro_a", -9.0 if muitos else -3.0, TONS[i % TONS.size()])
	if capitulo == 1 and alheios < 9:
		alheios = 9
		_pensar_depois("Eu não coloquei isso.")
	if memoria.pedido.tudo():
		_pedido_completo()
	else:
		_salvar()


## A primeira vez que alguém completa um pedido dele. Tudo para, e a câmera chega perto.
func _alguem_ajuda(i: int) -> void:
	bloqueado = true
	papel.mostrar(false)
	if alvo != "":
		_cancelar()
	balao.calar()
	sons.tema_para(-30.0, 1.2)
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	sala.pessoa.ir(Sala.VAOS[3])
	_enquadrar(memoria.pedido.onde(i) + Vector2(-10, -20), 2.1, 1.5)
	await _espera(2.3)
	memoria.ocupar(i, false)
	sala.falha = 1.0
	sons.tocar("encaixar", -2.0)
	sons.tocar("outro_a", -1.0)
	await _espera(2.0)
	_enquadrar(TELA * 0.5, 1.0, 1.3)
	await _espera(1.4)
	sons.tema_para(-4.0, 4.0)
	calado = 0.0
	if memoria.pedido.tudo():
		_pedido_completo(true)
		return
	balao.pensar("Eu só tinha uma. Alguém pôs a outra.")
	bloqueado = false
	parado = 0.0
	_salvar()


## Leva a câmera até um ponto da sala, sem mostrar o que fica fora dela.
func _enquadrar(ponto: Vector2, escala: float, duracao: float) -> void:
	_suave(mundo, "scale", Vector2.ONE * escala, duracao)
	_suave(mundo, "position", TELA * 0.5 - (ponto - TELA * 0.5) * escala, duracao)


## Todos os lugares foram ocupados. A luz acende, e a fresta cresce.
func _pedido_completo(ajudaram := false) -> void:
	bloqueado = true
	papel.mostrar(false)
	if alvo != "":
		_cancelar()
	_esquecer_dica()
	var luz := memoria.luz_do_pedido
	sala.pessoa.olhar = Personagem.Lado.COSTAS
	await _espera(0.7)
	_acender(luz)
	sons.tocar("outro_a", -2.0)
	if capitulo == 1:
		_acendeu_a_quarta(ajudaram)
		return
	await _espera(1.2)
	balao.pensar(Capitulo2.ENTENDEU[luz])
	_abrir_a_fresta(luz + 1)
	if luz == 3:
		_acabou_o_capitulo_2()
		return
	await _espera(2.2)
	memoria.pedido = null
	await _espera(1.0)
	_novo_pedido()
	bloqueado = false
	_salvar()


func _abrir_a_fresta(qual: int) -> void:
	sala.falha = 1.0
	sons.tocar("varrer", -4.0)
	_suave(memoria, "abre", FRESTA[qual], 1.2)


func _acendeu_a_quarta(ajudaram: bool) -> void:
	await _espera(1.4)
	balao.pensar("Eu só tinha uma. Alguém pôs a outra." if ajudaram else "Sozinho eu não conseguia.", 3.2)
	await _espera(3.6)
	_abrir_a_fresta(0)
	await _espera(1.8)
	balao.pensar("Tem alguém aí.", 2.6)
	await _espera(3.0)
	fase = Fase.AFASTAR
	_afastar()


func _pensar_uma_vez(qual: String) -> void:
	if not estranhou.has(qual):
		estranhou[qual] = true
		balao.pensar(qual)


## Dá um tempo para a tela mostrar antes de comentar. Cada pensamento destes só aparece uma vez.
func _estranhar(frase: String) -> void:
	await _espera(1.2)
	if fase in [Fase.SALA, Fase.QUARTA] and not executando and not bloqueado:
		sala.pessoa.olhar = Personagem.Lado.COSTAS
		_pensar_uma_vez(frase)


func _pensar_depois(frase: String) -> void:
	await _espera(0.9)
	if fase in [Fase.SALA, Fase.QUARTA] and not bloqueado:
		sala.pessoa.olhar = Personagem.Lado.COSTAS
		balao.pensar(frase)


# ------------------------------------------------------------------ afastamento

func _afastar() -> void:
	balao.calar()
	# Quem está ao lado tem as mesmas peças, e uma delas está na mão
	vizinha = _nova_sala([Regras.VAZIO, Regras.VAZIO, Regras.VAZIO] as Array[int], Sala.VAOS[1])
	vizinha.pessoa.olhar = Personagem.Lado.COSTAS
	vizinha.na_mao = Regras.QUADRADO
	vizinha.pessoa.carrega = true
	var copias: Array[Sala] = []
	var mesas: Array = [[4, 0, -1], [-1, -1, 3], [2, -1, 1]]
	for i in 3:
		copias.append(_nova_sala(Array(mesas[i], TYPE_INT, "", null), Sala.VAOS[i]))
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


func _nova_sala(mesa: Array[int], x: float) -> Sala:
	var s := Sala.new()
	s.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	raiz.add_child(s)
	s.ambiente = 0.6
	s.teto = 0.32
	s.lampiao_forca = 0.5
	s.encaixes = mesa
	s.giros = [1, 0, 2, 0, 0]
	for id in Regras.PECAS:
		s.giro_visto[id] = s.giros[id] * PI * 0.5
		if mesa.has(id):
			s.pecas[id] = Sala.ENCAIXES[mesa.find(id)]
			s.tamanho[id] = Sala.ESCALAS[mesa.find(id)]
	for i in 4:  # a quarta luz é de todos: acendeu em todas as salas
		s.acesas[i] = true
		s.brilho[i] = Vector2.ONE * 0.86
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


## Primeiro se vê, da sala ao lado, o que aconteceu aqui: a tela pede, e quem está lá também põe a sua peça.
## Depois todos escrevem, cada vez mais depressa, e todas as telas mudam no mesmo instante.
func _conversar_de_longe() -> void:
	await _espera(1.6)
	var q := Vector2i(Regras.QUADRADO, 0)
	memoria.pedido = Pedido.criar([[q, q, q, q]], [4])
	memoria.mostra_pedido = 1.0
	await _espera(1.2)
	_alguem_ao_longe(0)
	await _espera(1.6)
	vizinha.na_mao = -1
	vizinha.pessoa.alcancar(Sala.ENCAIXES[2])
	vizinha.encaixes[2] = Regras.QUADRADO
	vizinha.pecas[Regras.QUADRADO] = Sala.ENCAIXES[2]
	sons.tocar("encaixar", -8.0)
	await _espera(0.7)
	vizinha.pessoa.alcancar(Sala.ALAVANCA, 0.6)
	_suave(vizinha, "alavanca", 1.0, 0.2)
	await _espera(0.5)
	_suave(vizinha, "alavanca", 0.0, 0.6)
	_alguem_ao_longe(1)
	await _espera(0.9)
	_alguem_ao_longe(3)
	await _espera(0.6)
	_alguem_ao_longe(2)
	var ritmo := 0.9
	var n := 0
	while fase == Fase.AFASTAR and mundo.scale.x > Multidao.APAGA_PULSO:
		await _espera(ritmo)
		memoria.escrever(Regras.figura_de(Capitulo3.FIGURAS[(n * 5 + 3) % Capitulo3.FIGURAS.size()]), false)
		multidao.pulsar()
		if n < 9:
			sons.tocar("risco", -10.0 - n * 2.0)
		n += 1
		ritmo = maxf(0.24, ritmo * 0.93)


func _alguem_ao_longe(i: int) -> void:
	memoria.ocupar(i, false)
	multidao.pulsar()
	sons.tocar("outro_a", -6.0, TONS[i])


# ------------------------------------------------------------------ o tempo passa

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
	memoria.rastros.clear()
	memoria.marcas = []
	memoria.pedido = null
	memoria.forca = 0.0
	papel.registros = []
	sala.linhas = 0
	lados_vistos.clear()
	tentativas = 0
	_esquecer_dica()
	bloqueado = false
	parado = 0.0


## As quatro luzes acenderam com a ajuda de todos, e a fresta está maior. O capítulo 2 acaba aqui.
func _acabou_o_capitulo_2() -> void:
	fase = Fase.ENTRE
	_largar_a_outra()
	_guardar_capitulo(3)
	sons.tema_para(-30.0, 2.5)
	await _espera(4.2)
	balao.pensar("Se a tela abrir, é com todo mundo.", 3.6)
	await _espera(4.4)
	_cortar_a_luz()
	await _espera(1.6)
	_passar_o_tempo()


## O número da tentativa conta sozinho quanto tempo passou. Enquanto isso, uma figura vira uma frase, e a frase vira a
## tela inteira.
func _passar_o_tempo() -> void:
	memoria.pedido = null
	memoria.rastros.clear()
	_suave(memoria, "abre", 0.0, 0.6)
	salto = 2.0
	letreiro_modo = "salto"
	sons.tema_para(-2.0, 3.0)
	await _suave(self, "letreiro_forca", 1.0, 0.5).finished
	for n in 3:
		memoria.escrever(Regras.figura_de(Capitulo3.FIGURAS[n]), false)
		sons.tocar("risco", -4.0)
		await _espera(0.55)
	var t := raiz.create_tween().set_parallel()
	t.tween_property(self, "salto", float(Capitulo3.TENTATIVA), 6.5).set_trans(Tween.TRANS_EXPO).set_ease(Tween.EASE_IN_OUT)
	t.tween_property(memoria, "cheia", 1.0, 6.5).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	var n := 0
	while t.is_running():
		sons.tocar("letra", -6.0)
		if n % 3 == 0:
			sons.tocar("outro_a", -16.0, TONS[n / 3 % TONS.size()])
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
	_recomecar()
	memoria.cheia = 1.0
	memoria.abre = 0.0
	salto = Capitulo3.TENTATIVA


## Ele acorda, e a conversa já está acontecendo. Embaixo da tela vai a tradução só do que importa.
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
	await _espera(2.2)
	letreiro_modo = "conversa"
	letreiro_forca = 1.0
	for passo: Dictionary in Capitulo3.CENA:
		if not passo.has("opcoes"):
			await _falar(passo)
			continue
		var qual := await _escolher_resposta(passo.opcoes)
		await _falar({"eu": true, "texto": passo.opcoes[qual]})
		await _falar({"eu": false, "texto": passo.respostas[qual]})
	fala = {}
	# A figura enorme: um lugar para cada sala, e o dele no meio
	sala.falha = 1.0
	sons.tocar("varrer", -4.0)
	await _suave(memoria, "gigante", 1.0, 1.6).finished
	for n in 14:
		sons.tocar("encaixar", -12.0)
		sons.tocar("outro_a", -12.0, TONS[n % TONS.size()])
		memoria.gigante_cheia = (n + 1) / 14.0
		await _espera(maxf(0.12, 0.42 - n * 0.03))
	await _espera(0.8)
	balao.pensar("Só falta a minha.", 3.6)
	await _espera(4.4)
	_apagar_progresso()
	sons.tema_para(Sons.MUDO, 1.4)
	_cortar_a_luz()
	fase = Fase.ENTRE
	await _espera(1.4)
	await _suave(memoria, "modulate:a", 0.0, 0.8).finished
	letreiro_forca = 0.0
	letreiro_modo = "fim_da_abertura"
	fase = Fase.FIM
	_suave(self, "letreiro_forca", 1.0, 2.0)


## Uma fala fica o bastante para ser lida com calma. Um toque mostra o resto dela, e outro passa adiante.
func _falar(passo: Dictionary) -> void:
	fala = passo
	fala_letras = 0.0
	adiante = false
	_suave(memoria, "minha_vez", 0.5 if passo.eu else 0.0, 0.3)
	if passo.eu:
		sala.pessoa.alcancar(sala.pega_da_alavanca(), 0.5)
		sons.tocar("alavanca", -4.0)
		sala.falha = 0.3
	else:
		sons.tocar("outro_a", -7.0, TONS[passo.texto.length() % TONS.size()])
	var tamanho: int = passo.texto.length()
	var fim := relogio + 2.8 + tamanho * 0.085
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


## A tela se parte no meio, e do outro lado está a Terra. Ainda não está ligado à história: só abre pelo atalho #terra.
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

## Um capítulo acabou. Nada do papel passa para o próximo: ele sempre começa em branco.
func _guardar_capitulo(qual: int) -> void:
	var c := ConfigFile.new()
	c.set_value("jogo", "versao", VERSAO)
	c.set_value("jogo", "capitulo", qual)
	c.set_value("jogo", "comecou", false)
	c.save(arquivo)


func _comecar_capitulo_2() -> void:
	capitulo = 2
	sorteio.acaso.randomize()
	memoria.marcas = []
	memoria.abre = FRESTA[0]


## Atalhos de teste: o endereço terminado em #capitulo2 abre na tentativa nº 2, em #capitulo3 abre
## depois do salto no tempo, e em #terra vai direto ao que há lá fora.
func _pediu(qual: String) -> bool:
	return OS.has_feature("web") and str(JavaScriptBridge.eval("location.hash", true)) == qual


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
	if not (fase in [Fase.SALA, Fase.QUARTA]) or bloqueado:
		return
	var c := ConfigFile.new()
	c.set_value("jogo", "versao", VERSAO)
	c.set_value("jogo", "capitulo", capitulo)
	c.set_value("jogo", "comecou", true)
	c.set_value("jogo", "acesas", sala.acesas)
	c.set_value("jogo", "vista", sala.vista)
	c.set_value("jogo", "encaixes", sala.encaixes)
	c.set_value("jogo", "giros", sala.giros)
	c.set_value("jogo", "luminaria", luminaria)
	c.set_value("jogo", "registros", papel.registros)
	c.set_value("jogo", "tentativas", tentativas)
	c.set_value("jogo", "alheios", alheios)
	c.set_value("jogo", "rastros", memoria.rastros)
	c.set_value("jogo", "pedido", memoria.pedido.guardar() if memoria.pedido else {})
	c.set_value("jogo", "estranhou", estranhou.keys())
	c.save(arquivo)


func _carregar() -> void:
	var c := ConfigFile.new()
	var tem: bool = c.load(arquivo) == OK and c.get_value("jogo", "versao", 0) == VERSAO
	if _pediu("#capitulo2") and not (tem and c.get_value("jogo", "capitulo") == 2):
		_comecar_capitulo_2()
		return
	if _pediu("#capitulo3") or (tem and c.get_value("jogo", "capitulo") == 3):
		_comecar_capitulo_3()
		return
	if not tem:
		return
	if c.get_value("jogo", "capitulo") == 2:
		_comecar_capitulo_2()
	if not c.get_value("jogo", "comecou"):
		return
	sala.acesas.assign(c.get_value("jogo", "acesas"))
	sala.vista.assign(c.get_value("jogo", "vista"))
	sala.encaixes.assign(c.get_value("jogo", "encaixes"))
	sala.giros.assign(c.get_value("jogo", "giros"))
	luminaria = c.get_value("jogo", "luminaria")
	sala.apagado = 0.0 if luminaria else 1.0
	papel.registros = c.get_value("jogo", "registros")
	sala.linhas = papel.registros.size()
	tentativas = c.get_value("jogo", "tentativas")
	alheios = c.get_value("jogo", "alheios")
	memoria.rastros.assign(c.get_value("jogo", "rastros"))
	memoria.pedido = Pedido.de(c.get_value("jogo", "pedido"))
	memoria.luz_do_pedido = _luz_da_vez()
	if capitulo == 2:
		memoria.abre = FRESTA[_quantas_acesas()]
	alheio_em = 12.0
	for q: String in c.get_value("jogo", "estranhou"):
		estranhou[q] = true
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
		_centralizar("Não é só alguém.", 800, 36, Balao.TINTA)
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
		var cor := Memoria.MEU if fala.eu else Memoria.OUTROS
		var r := CAIXA_DA_FALA
		letreiro.draw_rect(r.grow(3), cor)
		letreiro.draw_rect(r, Balao.FUNDO.lightened(0.02))
		var faltam := int(fala_letras)
		var linhas := balao.quebrar(fala.texto)
		for i in linhas.size():
			letreiro.draw_string(balao.fonte, r.position + Vector2(16, (48 if linhas.size() == 1 else 34) + i * 28), linhas[i].left(maxi(0, faltam)), HORIZONTAL_ALIGNMENT_LEFT, -1, 30, Balao.TINTA)
			faltam -= linhas[i].length()
	for i in opcoes.size():
		var r := caixa_da_opcao(i)
		letreiro.draw_rect(r, Memoria.MEU)
		letreiro.draw_rect(r.grow(-3), Balao.FUNDO.lightened(0.02))
		var larga := balao.fonte.get_string_size(opcoes[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 32).x
		letreiro.draw_string(balao.fonte, Vector2(270 - larga * 0.5, r.get_center().y + 10), opcoes[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 32, Balao.TINTA)


func _centralizar(texto: String, y: float, tamanho: int, cor: Color) -> void:
	var larga := balao.fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x
	cor.a *= letreiro_forca
	letreiro.draw_string(balao.fonte, Vector2(270 - larga * 0.5, y), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)
