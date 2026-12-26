class_name Partida
extends Node2D

enum Tela { JOGO, CARTAS, PAUSA, QUEBRA, VITORIA, DERROTA, MAPA, LOJA, CAPAS }
enum Acao { NENHUMA, TRACO, MIRA, BOTAO }
const CENA_ALVO := preload("res://cenas/alvo.tscn")
const TOTAL := 44
const POR_NIVEL := 4.0
const LIMITE_MAGIA := 5
const LIMITE_AMULETO := 3
const POLVORA := 5
const LENTE := 6
const IMA := 7
const AMPULHETA := 8
const PENA := 9
const SUPREMA := 10
const ONDA := 20
const REDUCAO_POR_NIVEL := 0.10
const VIDAS := 3
const INTERVALO_INICIAL := 4.9
const INTERVALO_FINAL := 3.25
const TEMPO_INICIAL := 14.0
const TEMPO_FINAL := 8.5
const FREQUENCIA_CHEFE := 6.5
const VIDA_JOIA := 5.0
const ANTECIPACAO := 44.0
const MARGEM_MIRA := 69.0
const DURACAO_VOO := 0.17
const DURACAO_QUEBRA := 0.95
const TOPO_PAGINA := 244.0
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
var poderes: Array[int] = []
var fase := 0
var torre := false
var andar := 0
var vidas_iniciais := VIDAS
var ganhos := 0
var estrelas := 0
var trocas := 0
var penas := 0
var joias: Array[int] = []
var relogio := 0.0
var fechada := false
var fumaca := false
var incendio := false
var marca := 0
var comemoracao := 0.0
var aviso_loja := ""
var dica_manual := -1
var ate_dica := 0.0
var bonus_moeda := 0.0
var abafar := 0.0
var cartas: Array[int] = []
var progresso := Progresso.new()
var aguardando_toque := false
var erros: Array[int] = [0, 0, 0, 0, 0]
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
	poderes.resize(18)
	if progresso.acertos[0] > 0:
		tela = Tela.MAPA
	else:
		iniciar(0)
	if OS.has_feature("web"):
		preload("res://scripts/cache_web.gd").preparar()
		retorno_web = JavaScriptBridge.create_callback(_ocultar)
		JavaScriptBridge.get_interface("document").addEventListener("visibilitychange", retorno_web)


func bonus(indice: int) -> int:
	return 0 if torre else progresso.compras[indice]


func iniciar(destino: int) -> void:
	_cancelar()
	for alvo in alvos:
		alvo.queue_free()
	alvos.clear()
	avisos.clear()
	explosoes.clear()
	voos.clear()
	joias.clear()
	poderes.fill(0)
	erros.fill(0)
	torre = destino == 5
	fase = 0 if torre else destino
	marca = progresso.recordes[destino]
	andar = 0
	vidas_iniciais = VIDAS + bonus(5)
	vidas = vidas_iniciais
	trocas = bonus(4)
	penas = 0
	ganhos = 0
	estrelas = 0
	bonus_moeda = 0
	tempo = 0
	ferido = 0
	abafar = 0
	piscar = 0
	ate_dica = 0
	comemoracao = 0
	magia = -1
	pontos = 0
	sequencia = 0
	melhor = 0
	carga = false
	nivel = 1
	essencia = 0
	criados = 0
	espera = 0
	quebra = 0
	chefe = false
	fumaca = false
	fechada = false
	incendio = false
	aprendidas = 5 if torre else 0
	for i in progresso.acertos.size():
		if progresso.acertos[i] > 0:
			aprendidas = maxi(aprendidas, i + 1)
	pratica = progresso.acertos[0] > 0
	aguardando_toque = pratica
	tela = Tela.JOGO
	$Fundo.queue_redraw()
	_proximo()


func _guardar() -> void:
	var indice := 5 if torre else fase
	progresso.recordes[indice] = maxi(pontos, progresso.recordes[indice])
	if torre:
		progresso.atualizar_semana()
		progresso.semanal = maxi(pontos, progresso.semanal)
		if pontos > marca and comemoracao == 0:
			comemoracao = tempo + 1.8
			sons.tocar("sino")
			sons.tocar("sino", 1.5)
	progresso.guardar()


func _exit_tree() -> void:
	if retorno_web:
		JavaScriptBridge.get_interface("document").removeEventListener("visibilitychange", retorno_web)


func _dimensionar() -> void:
	var tela_util := get_viewport_rect().size
	altura = clampf(tela_util.y, 1280, 1670)
	position = ((tela_util - Vector2(720, altura)) * 0.5).round()
	centro = Vector2(360, altura - 345)
	$Coroa.position.y = Alvo.altura_coroa(altura)
	$Coroa.scale.y = 1.0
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
		_guardar()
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
		var quantidade := _quantidade()
		for i in quantidade:
			if area_botao(i).has_point(p):
				acao = Acao.BOTAO
				break
	elif BOTAO_PAUSA.has_point(p) or (magia < 0 and _atalho(p) >= 0):
		acao = Acao.BOTAO
	elif magia >= 0:
		if centro.distance_to(p) <= 128:
			acao = Acao.MIRA
	elif Gesto.numero_em(p - centro) > 0:
		aguardando_toque = false
		ate_dica = 0
		sons.musica(chefe)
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


func _atalho(p: Vector2) -> int:
	for i in aprendidas:
		if p.distance_to(Vector2(120 + 120 * i, altura - 66)) < 57:
			return i
	return -1


func _quantidade() -> int:
	match tela:
		Tela.CARTAS: return 4 if trocas > 0 else 3
		Tela.MAPA: return 7 if progresso.loja_aberta() else 6
		Tela.LOJA: return 8
		Tela.CAPAS: return 7
		Tela.PAUSA: return 3
		Tela.VITORIA: return 3 if not torre and fase < 4 else 2
	return 2


func area_botao(indice: int) -> Rect2:
	var meio := altura / 2
	match tela:
		Tela.CARTAS:
			if indice == 3:
				return Rect2(135, meio + 360, 450, 100)
			return Rect2(48, meio - 238 + indice * 190, 624, 168)
		Tela.MAPA:
			return Rect2(46, meio - 408 + indice * 145, 628, 127)
		Tela.LOJA, Tela.CAPAS:
			return Rect2(44, meio - 420 + indice * 126, 632, 112)
	return Rect2(104, meio + 38 + indice * 132, 512, 108)


func _botao(p: Vector2) -> void:
	if tela == Tela.JOGO:
		if BOTAO_PAUSA.has_point(p):
			_pausar()
		elif _atalho(p) >= 0:
			dica_manual = _atalho(p)
			ate_dica = tempo + 4.5
		return
	for i in _quantidade():
		if area_botao(i).has_point(p) and area_botao(i).has_point(inicio):
			_escolher(i)
			return


func _escolher(i: int) -> void:
	match tela:
		Tela.CARTAS:
			if i == 3:
				trocas -= 1
				_sortear_cartas(true)
				sons.tocar("coleta")
				return
			var carta := cartas[i]
			if carta < 15:
				poderes[carta] += 1
			if carta == PENA:
				penas = poderes[PENA]
			if carta == 15:
				carga = true
			if carta == 16:
				_moedas(4)
				_guardar()
			if carta == 17:
				for alvo in alvos:
					alvo.progresso = 0
			_continuar()
		Tela.PAUSA:
			if i == 0:
				_continuar()
			elif i == 1:
				Sons.ligado = not Sons.ligado
				sons.tocar("mira")
				progresso.guardar()
			else:
				_mapa()
		Tela.MAPA:
			if i == 6:
				tela = Tela.LOJA
				aviso_loja = ""
			elif progresso.liberada(1 if i == 5 else i):
				iniciar(i)
				sons.musica(false)
		Tela.LOJA, Tela.CAPAS:
			var limite := 6 if tela == Tela.LOJA else 5
			aviso_loja = ""
			if i > limite:
				_mapa()
			elif i == limite:
				tela = Tela.CAPAS if tela == Tela.LOJA else Tela.LOJA
			else:
				var item := i if tela == Tela.LOJA else i + 6
				if progresso.comprar(item):
					sons.tocar("coleta")
					aviso_loja = "Capa atualizada" if item >= 6 else "Melhoria adquirida"
				elif progresso.compras[item] < Progresso.LIMITES[item]:
					aviso_loja = "Faltam %d moedas" % (progresso.preco(item) - progresso.saldo)
		Tela.VITORIA, Tela.DERROTA:
			if i == 1:
				_mapa()
			else:
				iniciar(5 if torre else fase + int(i == 2))
				sons.musica(false)


func _mapa() -> void:
	tela = Tela.MAPA
	progresso.atualizar_semana()
	sons.musica(false, true)


func _sortear_cartas(trocar: bool = false) -> void:
	var disponiveis: Array[int] = []
	var supremas: Array[int] = []
	for i in aprendidas:
		if poderes[i] < LIMITE_MAGIA:
			disponiveis.append(i)
		elif poderes[POLVORA + i] > 0 and poderes[SUPREMA + i] == 0:
			supremas.append(SUPREMA + i)
	for i in range(POLVORA, PENA + 1):
		if i == POLVORA and poderes[0] == 0:
			continue
		if poderes[i] < LIMITE_AMULETO:
			disponiveis.append(i)
	disponiveis.shuffle()
	supremas.shuffle()
	disponiveis = supremas + disponiveis
	# Na Torre é possível esgotar todas as melhorias permanentes da corrida.
	if trocar:
		for anterior in cartas:
			disponiveis.erase(anterior)
	for extra in range(15, 18):
		if disponiveis.size() < 3:
			disponiveis.append(extra)
	cartas = disponiveis.slice(0, 3)


func _continuar() -> void:
	sons.musica(chefe)
	tela = Tela.JOGO
	sons.tocar("ponto")
	sons.zumbir(magia)


func _physics_process(delta: float) -> void:
	if tela not in [Tela.JOGO, Tela.QUEBRA]:
		return
	tempo += delta
	if aguardando_toque:
		return
	_limpar(avisos, 0.85)
	_limpar(explosoes, 0.6)
	if tela == Tela.QUEBRA:
		quebra = minf(1, quebra + delta / DURACAO_QUEBRA)
		if quebra >= 1:
			if torre:
				_subir_andar()
			else:
				_finalizar(Tela.VITORIA)
		return
	if abafar > 0 and abafar <= tempo:
		abafar = 0
		sons.musica(chefe)
	_avancar_voos()
	if tela != Tela.JOGO:
		return
	if essencia >= POR_NIVEL and dedo == -1 and voos.is_empty():
		essencia -= POR_NIVEL
		nivel += 1
		_sortear_cartas()
		tela = Tela.CARTAS
		sons.zumbir(-1)
		sons.musica(chefe, true)
		sons.tocar("nivel")
		return
	if chefe:
		_truques(delta)
		if vidas <= 0:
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


func meta() -> int:
	return ONDA if torre else TOTAL


func _proximo() -> void:
	if chefe:
		var vagas := _livres()
		if not vagas.is_empty():
			var tipo := 0 if fase == 0 else randi_range(0, mini(fase + 1, 4))
			_criar(tipo, vagas.pick_random(), false, false)
			espera = maxf(3.2, FREQUENCIA_CHEFE - andar * 0.3)
		return
	if criados == meta():
		if alvos.is_empty() and dedo == -1:
			_chefe()
		return
	if not alvos.is_empty() and alvos[0].estreia:
		return
	var quantidade := 5 if torre else mini(5, fase + 2)
	var tipo := randi_range(0, quantidade - 1)
	var estreia := false
	# Cada lição ocupa a cena sozinha e nunca corre contra o relógio.
	for i in quantidade:
		if progresso.acertos[i] == 0:
			if not alvos.is_empty():
				return
			tipo = i
			estreia = true
			break
		if progresso.acertos[i] < Progresso.LIMITE_DICA and criados < (i + 1) * 3:
			tipo = i
			break
	var livres := _livres()
	if livres.is_empty():
		return
	aprendidas = maxi(aprendidas, tipo + 1)
	if livres.size() > 1:
		livres.erase(ultima_faixa)
	ultima_faixa = 1 if estreia or criados == 0 else livres.pick_random()
	_criar(tipo, ultima_faixa, estreia, false)
	criados += 1
	espera = lerpf(INTERVALO_INICIAL, INTERVALO_FINAL, float(criados) / meta())
	if torre:
		espera = maxf(1.75, espera - 0.8 - andar * 0.25)
	if criados >= 12 and criados % 5 == 0:
		espera = 1.25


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
	var fracao := float(criados) / meta()
	alvo.duracao = maxf(6.0, lerpf(TEMPO_INICIAL, TEMPO_FINAL, fracao) - andar * 0.5)
	if joia:
		alvo.vida = VIDA_JOIA + minf(2, andar * 0.35)
		alvo.position = Vector2(Alvo.FAIXAS[faixa], Alvo.altura_coroa(altura))
	elif fracao > 0.5 and not chefe and not estreia:
		alvo.vida = 1.5 if fracao < 0.82 else 2.0
	alvo.maxima = alvo.vida
	alvos.append(alvo)
	$Alvos.add_child(alvo)
	alvo.atualizar(0, altura, chefe)
	return alvo


func _chefe() -> void:
	chefe = true
	relogio = 0
	fechada = false
	incendio = false
	fumaca = false
	sons.musica(true)
	sons.tocar("coroa")
	joias.assign([[0, 1, 0], [2, 0, 2], [3, 2, 0], [4, 3, 1], [3, 4, 2, 0, 1]][fase])
	for i in 3:
		_criar(joias.pop_front(), i, false, true)
	espera = 3.5


func _truques(delta: float) -> void:
	relogio += delta
	fechada = fase in [1, 4] and fmod(relogio, 8) > 5.8
	if fase in [2, 4] and relogio >= 12:
		if incendio:
			_perder_vida(null)
			if vidas <= 0:
				return
		incendio = false
		relogio -= 12
	if fase in [2, 4] and relogio >= 6 and relogio - delta < 6:
		incendio = true
	if fase in [3, 4]:
		if fase == 3 and relogio >= 10:
			relogio -= 10
		if relogio >= 2 and relogio - delta < 2:
			fumaca = true
	# Avisa e oferece o alvo de interrupção mesmo após destruir a joia.
	for tipo: int in [3, 4]:
		if (tipo == 3 and incendio) or (tipo == 4 and fumaca):
			var existe := false
			for alvo in alvos:
				if alvo.tipo == tipo and not bloqueada(alvo):
					existe = true
			var vagas := _livres()
			if existe:
				continue
			if not vagas.is_empty():
				_criar(tipo, vagas[0], false, false)
			elif tipo == 3:
				# Com todas as faixas ocupadas, a Fornalha transforma um objeto em brasa.
				for alvo in alvos:
					if not alvo.joia and alvo != travado and not _em_voo(alvo) and alvo.tipo != 4:
						alvo.tipo = tipo
						alvo.progresso = 0
						break


func bloqueada(alvo: Alvo) -> bool:
	return alvo.joia and fechada


func _subir_andar() -> void:
	andar += 1
	fase = andar % 5
	criados = 0
	chefe = false
	quebra = 0
	tela = Tela.JOGO
	espera = 1.0
	$Fundo.queue_redraw()
	sons.musica(false)


func _perder_vida(alvo: Alvo) -> void:
	vidas -= 1
	ferido = tempo + 0.38
	sequencia = 0
	carga = false
	sons.tocar("vidro")
	sons.musica(chefe, true)
	abafar = tempo + 1.25
	if alvo:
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
		if alvo.estreia:
			espera = 0.7
		elif not torre:
			espera = minf(espera, 2.75)


func _finalizar(resultado: Tela) -> void:
	tela = resultado
	if resultado == Tela.VITORIA and not torre:
		estrelas = maxi(1, 3 - (vidas_iniciais - vidas))
		progresso.estrelas[fase] = maxi(estrelas, progresso.estrelas[fase])
	_guardar()
	sons.musica(false, true)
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
		if alvo.tipo == magia and not bloqueada(alvo) and (not melhor_alvo or alvo.position.y > melhor_alvo.position.y):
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
		if alvo.tipo != magia or bloqueada(alvo):
			continue
		var d := minf(mira().distance_to(alvo.position), toque.distance_to(alvo.position))
		var margem := alvo.raio + MARGEM_MIRA + 12 * poderes[LENTE] + 9 * bonus(1) + (18 if alvo == travado else 0)
		if d <= margem and d < distancia:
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
	return 1.0 + 0.2 * poderes[LENTE]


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
		"critico": tempo - preparada <= janela_critico(), "todos": carga,
		"defesa": destino != null and bloqueada(destino)})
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
		elif voo.defesa:
			_explodir(voo.alvo.position, Desenho.OURO, true)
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
	# Usa o início do traço ou o único tipo presente.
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
	if penas > 0:
		penas -= 1
		avisos.append({"p": centro - Vector2(0, 280), "texto": "Pena salvou!", "tempo": tempo})
	else:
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
	var suprema := poderes[SUPREMA + tipo] > 0
	var som: String = Gesto.NOMES[tipo].to_lower()
	sons.tocar(som)
	if sequencia >= 5:
		sons.tocar("tambor", 1.0 + 0.1 * multiplicador())
	if sequencia >= 10:
		sons.tocar("sino", 0.5 + 0.125 * (sequencia % 3))
		penas = mini(penas + int(sequencia % 10 == 0), poderes[PENA])
	if suprema:
		sons.tocar(som, 0.55)
		sons.tocar("coroa", 1.0 + tipo * 0.18)
		explosoes.append({"tempo": tempo, "p": principal.position, "suprema": tipo, "cor": Gesto.CORES[tipo]})
	if tipo == 3 and incendio:
		incendio = false
		avisos.append({"p": Vector2(360,270), "texto": "Fogo apagado!", "tempo": tempo})
	elif tipo == 4 and fumaca:
		fumaca = false
		avisos.append({"p": Vector2(360,270), "texto": "Céu limpo!", "tempo": tempo})
	var forca := poderes[tipo]
	var dano := ((1.5 if critico else 1.0) + forca * 0.16) * (1 + 0.1 * bonus(0))
	var saltos := 0
	for alvo: Alvo in alvos.duplicate():
		var direto := alvo == principal or (todos and alvo.tipo == tipo)
		if not direto:
			if forca == 0 or alvo.joia:
				continue
			var distancia := alvo.position - principal.position
			if not suprema:
				match tipo:
					0:
						if distancia.length() > 190 + 60 * forca + 55 * poderes[POLVORA]:
							continue
					1:
						if distancia.y > 0 or absf(distancia.x) > 180 + 70 * forca:
							continue
					2:
						if saltos >= forca:
							continue
						saltos += 1
					3, 4:
						if distancia.length() > 180 + 90 * forca:
							continue
			explosoes.append({"tempo": tempo, "p": alvo.position, "cor": Gesto.CORES[tipo], "de": principal.position})
		if alvo != principal and bloqueada(alvo):
			continue
		if not alvo.joia:
			if tipo == 3:
				alvo.lentidao = 1.2 * forca
				if suprema:
					alvo.progresso = maxf(0, alvo.progresso - 0.5)
			elif tipo == 4:
				alvo.progresso = maxf(0, alvo.progresso - 0.09 * forca)
				if suprema:
					alvo.redemoinho = 0.9
		var valor := dano if alvo.tipo == tipo else dano * 0.5
		if suprema and tipo == 2:
			valor *= 3
		_atingir(alvo, valor, critico, tipo)
	if chefe:
		_verificar_joias(principal.joia)
	_guardar()


func _verificar_joias(mover: bool) -> void:
	var vagas: Array[int] = [0, 1, 2]
	for alvo in alvos:
		if alvo.joia:
			if mover and fase in [0, 4]:
				alvo.faixa = (alvo.faixa + 1) % 3
			vagas.erase(alvo.faixa)
	if not joias.is_empty() and not vagas.is_empty():
		_criar(joias.pop_front(), vagas[0], false, true)
	elif vagas.size() == 3:
		_quebrar_coroa()


func _moedas(quantidade: int) -> void:
	bonus_moeda += quantidade * (0.2 * bonus(3) + 0.15 * poderes[IMA])
	var extra := floori(bonus_moeda)
	bonus_moeda -= extra
	ganhos += quantidade + extra
	progresso.saldo += quantidade + extra
	sons.tocar("coleta")


func _quebrar_coroa() -> void:
	_moedas(10)
	fumaca = false
	incendio = false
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
	var moeda := false
	if alvo.vida <= 0:
		pontos += valor
		mensagem = ("Crítico " if critico else "") + "+%d" % valor
		if not chefe:
			essencia += 1.0 + 0.05 * bonus(2) + 0.04 * poderes[IMA]
		moeda = alvo.joia or randf() < 0.38
		if moeda:
			_moedas(1)
		elif not chefe:
			sons.tocar("coleta", 0.72)
		_retirar(alvo)
	_explodir(alvo.position, Gesto.CORES[tipo], false, alvo.vida <= 0 and not chefe)
	if alvo.vida <= 0:
		explosoes.back().moeda = moeda
		if not alvo.joia:
			explosoes.back().fragmentos = alvo.tipo
			explosoes.back().raio = alvo.raio
	avisos.append({"p": alvo.position, "texto": mensagem, "tempo": tempo})


func _explodir(p: Vector2, cor: Color, ricochete: bool = false, coleta: bool = false) -> void:
	explosoes.append({"tempo": tempo, "p": p, "cor": cor, "ricochete": ricochete, "coleta": coleta})
