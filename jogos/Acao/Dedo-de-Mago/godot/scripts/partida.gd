class_name Partida
extends Node2D

enum Tela { JOGO, CARTAS, PAUSA, QUEBRA, VITORIA, DERROTA }
enum Acao { NENHUMA, TRACO, MIRA, BOTAO }
const CENA_ALVO := preload("res://cenas/alvo.tscn")
const TOTAL := 44
const POR_NIVEL := 4.0
const LIMITE_MAGIA := 5
const LIMITE_AMULETO := 3
const AMPULHETA := 5
const REDUCAO_POR_NIVEL := 0.10
const VIDAS := 3
const INTERVALO_INICIAL := 4.1
const INTERVALO_FINAL := 2.55
const TEMPO_INICIAL := 14.0
const TEMPO_FINAL := 8.5
const FREQUENCIA_CHEFE := 6.5
const VIDA_JOIA := 5.0
const ANTECIPACAO := 44.0
const MARGEM_MIRA := 69.0
const DURACAO_VOO := 0.17
const DURACAO_QUEBRA := 0.95
const TOPO_PAGINA := 265.0
const BOTAO_PAUSA := Rect2(596, 10, 110, 110)

@onready var sons: Sons = $Sons
var tela := Tela.JOGO
var altura := 1280.0
var centro: Vector2
var tempo := 0.0
var pontos := 0
var vidas := VIDAS
var sequencia := 0
var melhor := 0
var carga := false
var nivel := 1
var essencia := 0.0
var poderes: Array[int] = [0, 0, 0, 0, 0, 0]
var cartas: Array[int] = []
var progresso := Progresso.new()
var aguardando_toque := false
var erros: Array[int] = [0, 0, 0]
var aprendidas := 0
var criados := 0
var espera := 0.0
var alvos: Array[Alvo] = []
var chefe := false
var quebra := 0.0
var ultima_faixa := 1
var avisos: Array[Dictionary] = []
var explosoes: Array[Dictionary] = []
var voos: Array[Dictionary] = []
var piscar := 0.0
var ferido := 0.0
var gesto := Gesto.new()
var dedo := -1
var acao := Acao.NENHUMA
var toque: Vector2
var inicio: Vector2
var instante := 0.0
var movimento := 0.0
var magia := -1
var preparada := 0.0
var travado: Alvo
var pratica := false
var retorno_web: JavaScriptObject


func _ready() -> void:
	Input.use_accumulated_input = false
	get_viewport().size_changed.connect(_dimensionar)
	_dimensionar()
	progresso.carregar()
	for i in progresso.acertos.size():
		if progresso.acertos[i] > 0:
			aprendidas = i + 1
	pratica = aprendidas > 0
	aguardando_toque = pratica
	if OS.has_feature("web"):
		retorno_web = JavaScriptBridge.create_callback(_ocultar)
		JavaScriptBridge.get_interface("document").addEventListener("visibilitychange", retorno_web)
	_proximo()


func _exit_tree() -> void:
	if retorno_web:
		JavaScriptBridge.get_interface("document").removeEventListener("visibilitychange", retorno_web)


func _dimensionar() -> void:
	var tela_util := get_viewport_rect().size
	altura = clampf(tela_util.y, 1280, 1670)
	position = ((tela_util - Vector2(720, altura)) * 0.5).round()
	centro = Vector2(360, altura - 324)
	$Coroa.position.y = Alvo.altura_coroa(altura)
	$Coroa.scale.y = ($Coroa.position.y - 150.0) / 175.0
	$Fundo.altura = altura
	$Fundo.queue_redraw()
	_cancelar()


func _ocultar(_args: Array) -> void:
	if JavaScriptBridge.get_interface("document").hidden:
		_pausar()


func _notification(evento: int) -> void:
	if evento in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT] and is_node_ready():
		_pausar()


func _pausar() -> void:
	_cancelar()
	sons.silenciar()
	if tela == Tela.JOGO:
		if pontos > progresso.recorde:
			progresso.guardar(pontos)
		tela = Tela.PAUSA


func _cancelar() -> void:
	dedo = -1
	acao = Acao.NENHUMA
	gesto.pontos.clear()
	travado = null


func _input(evento: InputEvent) -> void:
	if evento is InputEventScreenTouch:
		if evento.canceled and dedo == evento.index:
			_cancelar()
		elif evento.pressed:
			_apertar(evento.index, to_local(evento.position))
		elif evento.index == dedo:
			_soltar(to_local(evento.position))
	elif evento is InputEventScreenDrag and dedo == evento.index:
		_arrastar(to_local(evento.position))
	elif evento is InputEventKey and evento.pressed and evento.keycode == KEY_ESCAPE:
		_pausar()


func _apertar(indice: int, p: Vector2) -> void:
	if dedo != -1 or tela == Tela.QUEBRA:
		return
	# Só o dedo que inicia uma ação pode ocupar o controle.
	if tela != Tela.JOGO:
		var quantidade := 3 if tela == Tela.CARTAS else (2 if tela == Tela.PAUSA else 1)
		for i in quantidade:
			if area_botao(i).has_point(p):
				acao = Acao.BOTAO
				break
	elif BOTAO_PAUSA.has_point(p):
		acao = Acao.BOTAO
	elif magia >= 0:
		if centro.distance_to(p) <= 128:
			acao = Acao.MIRA
	elif Gesto.numero_em(p - centro) > 0:
		aguardando_toque = false
		acao = Acao.TRACO
	if acao == Acao.NENHUMA:
		return
	dedo = indice
	toque = p
	inicio = p
	instante = tempo
	movimento = 0
	if acao == Acao.TRACO:
		_arrastar(p)


func _arrastar(p: Vector2) -> void:
	movimento = maxf(movimento, inicio.distance_to(p))
	if acao == Acao.TRACO:
		var anterior := gesto.pontos.size()
		gesto.ligar(toque - centro, p - centro)
		for i in range(anterior, gesto.pontos.size()):
			sons.tocar("ponto", pow(2, i / 7.0))
	toque = p
	if acao == Acao.MIRA:
		_mirar()


func _soltar(p: Vector2) -> void:
	_arrastar(p)
	match acao:
		Acao.BOTAO:
			if movimento < 52:
				_botao(p)
		Acao.TRACO:
			if gesto.pontos.size() > 1:
				magia = gesto.reconhecer(aprendidas)
				if magia >= 0:
					preparada = tempo
					sons.zumbir(magia)
				else:
					piscar = tempo + 0.32
					_errar(_tipo_tentado())
		Acao.MIRA:
			if movimento < 24 and tempo - instante < 0.32:
				magia = -1
				sons.zumbir(-1)
			elif travado or p.y < centro.y - TOPO_PAGINA:
				_lancar()
	_cancelar()


func area_botao(indice: int) -> Rect2:
	if tela == Tela.CARTAS:
		return Rect2(66, altura / 2 - 212 + indice * 186, 588, 164)
	return Rect2(110, altura / 2 + 36 + indice * 140, 500, 114)


func _botao(p: Vector2) -> void:
	match tela:
		Tela.JOGO:
			if BOTAO_PAUSA.has_point(p):
				_pausar()
		Tela.CARTAS:
			for i in 3:
				if area_botao(i).has_point(p):
					poderes[cartas[i]] += 1
					_continuar()
					break
		Tela.PAUSA:
			if area_botao(0).has_point(p):
				_continuar()
			elif area_botao(1).has_point(p):
				Sons.ligado = not Sons.ligado
				sons.tocar("mira")
		_:
			if area_botao(0).has_point(p):
				get_tree().reload_current_scene()


func _sortear_cartas() -> void:
	var disponiveis: Array[int] = []
	for i in aprendidas:
		if poderes[i] < LIMITE_MAGIA:
			disponiveis.append(i)
	for i in range(3, 6):
		# Pólvora só amplia uma explosão que já existe.
		if i == 3 and poderes[0] == 0:
			continue
		if poderes[i] < LIMITE_AMULETO:
			disponiveis.append(i)
	disponiveis.shuffle()
	cartas = disponiveis.slice(0, 3)


func _continuar() -> void:
	tela = Tela.JOGO
	sons.tocar("ponto")
	sons.zumbir(magia)


func _physics_process(delta: float) -> void:
	if aguardando_toque or tela not in [Tela.JOGO, Tela.QUEBRA]:
		return
	tempo += delta
	_limpar(avisos, 0.85)
	_limpar(explosoes, 0.6)
	if tela == Tela.QUEBRA:
		quebra = minf(1, quebra + delta / DURACAO_QUEBRA)
		if quebra >= 1:
			_finalizar(Tela.VITORIA)
		return
	_avancar_voos()
	if tela != Tela.JOGO:
		return
	if essencia >= POR_NIVEL and dedo == -1 and voos.is_empty():
		essencia -= POR_NIVEL
		nivel += 1
		_sortear_cartas()
		tela = Tela.CARTAS
		sons.zumbir(-1)
		sons.tocar("nivel")
		return
	var velocidade := 1.0 - REDUCAO_POR_NIVEL * poderes[AMPULHETA]
	for alvo: Alvo in alvos.duplicate():
		alvo.atualizar(delta, altura, chefe, velocidade)
		if not alvo.joia and alvo.progresso >= 1.0 and not _em_voo(alvo):
			_perder_vida(alvo)
			if vidas == 0:
				return
	if acao == Acao.MIRA:
		_mirar()
	espera -= delta
	if espera <= 0:
		_proximo()


func _limpar(lista: Array[Dictionary], duracao: float) -> void:
	while not lista.is_empty() and tempo - lista[0].tempo > duracao:
		lista.pop_front()


func _proximo() -> void:
	if chefe:
		var livres := _livres()
		if not livres.is_empty():
			_criar(0, livres.pick_random(), false, false)
			espera = FREQUENCIA_CHEFE
		return
	if criados == TOTAL:
		if alvos.is_empty():
			_chefe()
		return
	if not alvos.is_empty() and alvos[0].estreia:
		return
	# Repetir a ordem dos inimigos sem bloquear as magias já aprendidas.
	var tipos := 1 if criados < 3 else (2 if criados < 7 else 3)
	var introducao := criados in [0, 3, 7]
	var estreia := introducao and progresso.acertos[tipos - 1] == 0
	if estreia and not alvos.is_empty():
		return
	aprendidas = maxi(aprendidas, tipos)
	var livres := _livres()
	if livres.is_empty():
		return
	if livres.size() > 1:
		livres.erase(ultima_faixa)
	ultima_faixa = 1 if estreia or criados == 0 else livres.pick_random()
	var tipo := tipos - 1 if introducao else randi_range(0, tipos - 1)
	if criados in [4, 5, 8, 9]:
		tipo = tipos - 1
	_criar(tipo, ultima_faixa, estreia, false)
	criados += 1
	espera = lerpf(INTERVALO_INICIAL, INTERVALO_FINAL, float(criados) / TOTAL)
	if criados >= 12 and criados % 4 == 0:
		espera = 0.85


func _livres() -> Array[int]:
	var livres: Array[int] = [0, 1, 2]
	for alvo in alvos:
		if not alvo.joia:
			livres.erase(alvo.faixa)
	return livres


func _criar(tipo: int, faixa: int, estreia: bool, joia: bool) -> Alvo:
	var alvo: Alvo = CENA_ALVO.instantiate()
	alvo.tipo = tipo
	alvo.faixa = faixa
	alvo.estreia = estreia
	alvo.joia = joia
	alvo.dica = not chefe and progresso.acertos[tipo] < Progresso.LIMITE_DICA
	if not joia and erros[tipo] >= 2:
		alvo.dica = true
		erros[tipo] = 0
	alvo.duracao = lerpf(TEMPO_INICIAL, TEMPO_FINAL, float(criados) / TOTAL)
	if joia:
		alvo.vida = VIDA_JOIA
		alvo.position = Vector2(Alvo.FAIXAS[faixa], Alvo.altura_coroa(altura))
	elif criados >= 24 and not chefe:
		alvo.vida = 1.5 if criados < 36 else 2.0
	alvo.maxima = alvo.vida
	alvos.append(alvo)
	$Alvos.add_child(alvo)
	alvo.atualizar(0, altura, chefe)
	return alvo


func _chefe() -> void:
	chefe = true
	sons.tocar("coroa")
	for tipo in 3:
		_criar(tipo, tipo, false, true)
	espera = 3.5


func _perder_vida(alvo: Alvo) -> void:
	vidas -= 1
	ferido = tempo + 0.38
	sequencia = 0
	carga = false
	sons.tocar("vidro")
	_retirar(alvo)
	for outro in alvos:
		outro.progresso = maxf(0, outro.progresso - 0.24)
	if vidas == 0:
		_finalizar(Tela.DERROTA)


func _retirar(alvo: Alvo) -> void:
	if alvo == travado:
		travado = null
	alvos.erase(alvo)
	alvo.queue_free()
	if alvos.is_empty():
		espera = 0.7 if alvo.estreia else minf(espera, 1.65)


func _finalizar(resultado: Tela) -> void:
	tela = resultado
	progresso.guardar(pontos)
	_cancelar()
	sons.zumbir(-1)
	sons.tocar("nivel" if resultado == Tela.VITORIA else "coroa")


func _prioridade() -> Alvo:
	var primeiro: Alvo
	for alvo in alvos:
		if not primeiro or alvo.position.y > primeiro.position.y:
			primeiro = alvo
	return primeiro


func alvo_magia() -> Alvo:
	var melhor_alvo: Alvo
	for alvo in alvos:
		if alvo.tipo == magia and (not melhor_alvo or alvo.position.y > melhor_alvo.position.y):
			melhor_alvo = alvo
	return melhor_alvo


func mira() -> Vector2:
	return toque - Vector2(0, ANTECIPACAO)


func _mirar() -> void:
	# Sobre as páginas a magia continua pronta e a instrução “Solte!” some.
	if toque.y >= centro.y - TOPO_PAGINA:
		travado = null
		return
	var novo: Alvo
	var distancia := INF
	for alvo in alvos:
		if alvo.tipo != magia:
			continue
		var d := mira().distance_to(alvo.position)
		var margem := alvo.raio + MARGEM_MIRA + 12 * poderes[4] + (18 if alvo == travado else 0)
		if minf(d, toque.distance_to(alvo.position)) <= margem and d < distancia:
			distancia = d
			novo = alvo
	if novo and novo != travado:
		sons.tocar("mira")
	travado = novo


func _em_voo(alvo: Alvo) -> bool:
	for voo in voos:
		if voo.alvo == alvo:
			return true
	return false


func janela_critico() -> float:
	return 1.0 + 0.2 * poderes[4]


func _lancar() -> void:
	var destino := travado
	if not destino:
		var perto := INF
		for alvo in alvos:
			var d := minf(mira().distance_to(alvo.position), toque.distance_to(alvo.position))
			if d <= alvo.raio + 15 and d < perto:
				destino = alvo
				perto = d
	voos.append({"tempo": tempo, "tipo": magia, "fim": mira(), "alvo": destino,
		"critico": tempo - preparada <= janela_critico(), "todos": carga})
	carga = false
	magia = -1
	sons.zumbir(-1)
	sons.tocar("lancar")


func _avancar_voos() -> void:
	while not voos.is_empty() and tempo - voos[0].tempo >= DURACAO_VOO:
		var voo: Dictionary = voos.pop_front()
		if not is_instance_valid(voo.alvo) or voo.alvo not in alvos:
			_explodir(voo.fim, Desenho.TINTA)
			_errar(voo.tipo)
		elif voo.alvo.tipo != voo.tipo:
			var alvo: Alvo = voo.alvo
			_explodir(alvo.position, Desenho.ROSA, true)
			if alvo.joia or alvo.estreia:
				alvo.impacto = 0.25
			else:
				alvo.progresso += 0.19
			_errar(alvo.tipo)
		else:
			_acertar(voo.alvo, voo.critico, voo.todos)
		if tela != Tela.JOGO:
			break


func _tipo_tentado() -> int:
	# Com vários alvos, a ponta inicial distingue as três magias.
	var unico := -1
	for alvo in alvos:
		var ordem: Array = Gesto.TRACOS[alvo.tipo]
		if gesto.pontos[0] == ordem.front() or gesto.pontos[0] == ordem.back():
			return alvo.tipo
		if unico == -1:
			unico = alvo.tipo
		elif unico != alvo.tipo:
			unico = -2
	return maxi(unico, -1)


func _errar(tipo: int) -> void:
	sequencia = 0
	carga = false
	sons.tocar("erro")
	if tipo < 0:
		return
	erros[tipo] += 1
	if erros[tipo] < 2:
		return
	# Se ainda não há alvo desse tipo, a próxima aparição recebe a dica.
	var proximo: Alvo
	for alvo in alvos:
		if alvo.tipo == tipo and not alvo.joia and (not proximo or alvo.position.y > proximo.position.y):
			proximo = alvo
	if proximo:
		proximo.dica = true
		erros[tipo] = 0


func multiplicador() -> int:
	return mini(5, 1 + floori(sequencia / 5.0))


func _acertar(principal: Alvo, critico: bool, todos: bool) -> void:
	var tipo := principal.tipo
	var aprendendo := progresso.acertos[tipo] < Progresso.LIMITE_DICA
	if aprendendo:
		progresso.acertos[tipo] += 1
	if progresso.acertos[tipo] >= Progresso.LIMITE_DICA:
		for alvo in alvos:
			if alvo.tipo == tipo:
				alvo.dica = false
	erros[tipo] = 0
	pratica = true
	sequencia += 1
	melhor = maxi(melhor, sequencia)
	if sequencia % 10 == 0:
		carga = true
	sons.tocar(Gesto.NOMES[tipo].to_lower())
	var forca := poderes[tipo]
	var dano := (1.5 if critico else 1.0) + forca * 0.16
	var saltos := 0
	for alvo: Alvo in alvos.duplicate():
		var direto := alvo == principal or (todos and alvo.tipo == tipo)
		if not direto:
			if forca == 0 or alvo.joia:
				continue
			var distancia := alvo.position - principal.position
			match tipo:
				0:
					if distancia.length() > 190 + 60 * forca + 55 * poderes[3]:
						continue
				1:
					if distancia.y > 0 or absf(distancia.x) > 180 + 70 * forca:
						continue
				2:
					if saltos >= forca:
						continue
					saltos += 1
			explosoes.append({"tempo": tempo, "p": alvo.position, "cor": Gesto.CORES[tipo], "de": principal.position})
		var valor := dano if alvo.tipo == tipo else dano * 0.5
		_atingir(alvo, valor, critico, tipo)
	if aprendendo:
		progresso.guardar(pontos)
	if chefe:
		var restantes := 0
		for alvo in alvos:
			if alvo.joia:
				restantes += 1
				if principal.joia:
					alvo.faixa = (alvo.faixa + 1) % 3
		if restantes == 0:
			_quebrar_coroa()


func _quebrar_coroa() -> void:
	tela = Tela.QUEBRA
	_cancelar()
	magia = -1
	voos.clear()
	sons.zumbir(-1)
	sons.tocar("vidro", 0.65)
	for alvo: Alvo in alvos.duplicate():
		_explodir(alvo.position, Desenho.GELO)
		_retirar(alvo)


func _atingir(alvo: Alvo, dano: float, critico: bool, tipo: int) -> void:
	alvo.vida -= dano
	alvo.impacto = 0.16
	var valor := (150 if critico else 100) * multiplicador()
	var mensagem := "Crítico!" if critico else "Acerto!"
	if alvo.vida <= 0:
		pontos += valor
		mensagem = ("Crítico " if critico else "") + "+%d" % valor
		if not chefe:
			essencia += 1.0
		_retirar(alvo)
	_explodir(alvo.position, Gesto.CORES[tipo], false, alvo.vida <= 0 and not chefe)
	avisos.append({"p": alvo.position, "texto": mensagem, "tempo": tempo})


func _explodir(p: Vector2, cor: Color, ricochete: bool = false, coleta: bool = false) -> void:
	explosoes.append({"tempo": tempo, "p": p, "cor": cor, "ricochete": ricochete, "coleta": coleta})
