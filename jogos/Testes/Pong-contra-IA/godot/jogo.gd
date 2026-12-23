extends Node2D
## Pong contra a IA. Dedo, mouse, setas ou W/S movem a raquete da esquerda.

const TELA := Vector2(1280, 720)
const RAQUETE := Vector2(20, 120)
const BOLA := 20.0
const PONTOS_PARA_VENCER := 5
const VEL_JOGADOR := 700.0
const VEL_INICIAL := 520.0
const VEL_MAXIMA := 1100.0

# Quanto maior a velocidade e menor o erro, mais difícil fica a IA.
const NIVEIS := {
	"Facil": {"velocidade": 260.0, "erro": 70.0},
	"Medio": {"velocidade": 380.0, "erro": 50.0},
	"Dificil": {"velocidade": 560.0, "erro": 35.0},
}

@onready var jogador: ColorRect = $Jogador
@onready var ia: ColorRect = $IA
@onready var bola: ColorRect = $Bola
@onready var placar: Label = $Placar
@onready var menu: Control = $Menu
@onready var titulo: Label = $Menu/Titulo

var jogando := false
var pausado := false
var nivel: Dictionary = NIVEIS["Medio"]
var velocidade := Vector2.ZERO
var pontos_jogador := 0
var pontos_ia := 0
var alvo_dedo := -1.0  # altura do dedo na tela; -1 = sem toque
var erro_ia := 0.0
var espera := 0.0
var som := AudioStreamPlayer.new()


func _ready() -> void:
	add_child(som)
	for nome in NIVEIS:
		get_node("Menu/" + nome).pressed.connect(comecar.bind(nome))


func comecar(nome: String) -> void:
	nivel = NIVEIS[nome]
	pontos_jogador = 0
	pontos_ia = 0
	alvo_dedo = -1.0
	jogador.position.y = (TELA.y - RAQUETE.y) / 2
	ia.position.y = jogador.position.y
	menu.hide()
	atualizar_placar()
	jogando = true
	sacar(1.0 if randf() < 0.5 else -1.0)


func _notification(aviso: int) -> void:
	# Ao sair do jogo e voltar, dá um tempo antes de a bola andar de novo.
	if aviso == NOTIFICATION_APPLICATION_FOCUS_OUT:
		pausado = true
		alvo_dedo = -1.0
	elif aviso == NOTIFICATION_APPLICATION_FOCUS_IN:
		pausado = false
		espera = maxf(espera, 1.0)


func tocar(frequencia: float, duracao: float) -> void:
	# Bipe curto criado na hora, sem arquivo de som.
	var amostras := int(22050 * duracao)
	var dados := PackedByteArray()
	dados.resize(amostras * 2)
	for i in amostras:
		var volume := 0.25 * (1.0 - float(i) / amostras)
		dados.encode_s16(i * 2, int(sin(TAU * frequencia * i / 22050.0) * volume * 32767))
	var bipe := AudioStreamWAV.new()
	bipe.format = AudioStreamWAV.FORMAT_16_BITS
	bipe.mix_rate = 22050
	bipe.data = dados
	som.stream = bipe
	som.play()


func sacar(lado: float) -> void:
	bola.position = (TELA - Vector2(BOLA, BOLA)) / 2
	velocidade = Vector2(lado, randf_range(-0.6, 0.6)).normalized() * VEL_INICIAL
	espera = 0.8
	sortear_erro()


func sortear_erro() -> void:
	erro_ia = randf_range(-nivel["erro"], nivel["erro"])


func _input(evento: InputEvent) -> void:
	if evento is InputEventScreenTouch:
		alvo_dedo = make_input_local(evento).position.y if evento.pressed else -1.0
	elif evento is InputEventScreenDrag:
		alvo_dedo = make_input_local(evento).position.y


func _physics_process(delta: float) -> void:
	if not jogando or pausado:
		return
	mover_jogador(delta)
	mover_ia(delta)
	if espera > 0.0:
		espera -= delta
		return
	mover_bola(delta)


func mover_raquete(raquete: ColorRect, centro: float, passo: float) -> void:
	var y := move_toward(raquete.position.y, centro - RAQUETE.y / 2, passo)
	raquete.position.y = clampf(y, 0.0, TELA.y - RAQUETE.y)


func mover_jogador(delta: float) -> void:
	var direcao := 0.0
	if Input.is_key_pressed(KEY_UP) or Input.is_key_pressed(KEY_W):
		direcao -= 1.0
	if Input.is_key_pressed(KEY_DOWN) or Input.is_key_pressed(KEY_S):
		direcao += 1.0
	if direcao != 0.0:
		var centro := jogador.position.y + RAQUETE.y / 2
		mover_raquete(jogador, centro + direcao * TELA.y, VEL_JOGADOR * delta)
	elif alvo_dedo >= 0.0:
		mover_raquete(jogador, alvo_dedo, VEL_JOGADOR * 2.0 * delta)


func mover_ia(delta: float) -> void:
	# A IA persegue a bola quando ela vem; quando vai embora, volta ao centro.
	var alvo := TELA.y / 2
	if velocidade.x > 0.0:
		alvo = bola.position.y + BOLA / 2 + erro_ia
	mover_raquete(ia, alvo, nivel["velocidade"] * delta)


func mover_bola(delta: float) -> void:
	bola.position += velocidade * delta
	if bola.position.y <= 0.0:
		bola.position.y = 0.0
		velocidade.y = absf(velocidade.y)
	elif bola.position.y >= TELA.y - BOLA:
		bola.position.y = TELA.y - BOLA
		velocidade.y = -absf(velocidade.y)

	if velocidade.x < 0.0 and encostou(jogador):
		rebater(jogador, 1.0)
	elif velocidade.x > 0.0 and encostou(ia):
		rebater(ia, -1.0)

	if bola.position.x < -BOLA:
		pontuar(false)
	elif bola.position.x > TELA.x:
		pontuar(true)


func encostou(raquete: ColorRect) -> bool:
	return Rect2(bola.position, Vector2(BOLA, BOLA)).intersects(Rect2(raquete.position, RAQUETE))


func rebater(raquete: ColorRect, lado: float) -> void:
	# Bater na ponta da raquete joga a bola mais inclinada.
	var distancia := bola.position.y + BOLA / 2 - raquete.position.y - RAQUETE.y / 2
	var angulo := clampf(distancia / (RAQUETE.y / 2), -1.0, 1.0) * deg_to_rad(50)
	var rapidez := minf(velocidade.length() * 1.06, VEL_MAXIMA)
	velocidade = Vector2(cos(angulo) * lado, sin(angulo)) * rapidez
	bola.position.x = raquete.position.x + (RAQUETE.x if lado > 0.0 else -BOLA)
	sortear_erro()
	tocar(520.0 if lado > 0.0 else 390.0, 0.08)


func pontuar(foi_jogador: bool) -> void:
	if foi_jogador:
		pontos_jogador += 1
	else:
		pontos_ia += 1
	atualizar_placar()
	tocar(780.0 if foi_jogador else 180.0, 0.3)
	if maxi(pontos_jogador, pontos_ia) >= PONTOS_PARA_VENCER:
		jogando = false
		titulo.text = "Você venceu!" if foi_jogador else "A IA venceu!"
		menu.show()
	sacar(-1.0 if foi_jogador else 1.0)


func atualizar_placar() -> void:
	placar.text = "%d   %d" % [pontos_jogador, pontos_ia]
