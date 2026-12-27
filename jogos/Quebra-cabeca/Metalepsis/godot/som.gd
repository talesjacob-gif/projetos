extends Node

const SALA := preload("res://sons/sala.ogg")
const DISTANCIA := preload("res://sons/distancia.ogg")
const TAXA := 24000
var musica := AudioStreamPlayer.new()
var efeitos: Dictionary = {}
var iniciou := false
var desfecho := false

func _ready() -> void:
	add_child(musica)
	musica.volume_db = -7
	musica.stream = SALA
	musica.finished.connect(_voltar)
	# Frequência de ressonância, cauda em segundos e atrito do mecanismo.
	_criar("metal", 460, 0.085, 0.58)
	_criar("encaixe", 290, 0.16, 0.40)
	_criar("rele", 158, 0.28, 0.24)
	_criar("vazio", 88, 0.36, 0.21)
	_criar("luz", 990, 1.55, 0.015)
	_criar("vidro", 640, 0.9, 0.02)
	_criar("resposta", 428, 1.25, 0.007)

func _criar(nome: String, hz: float, duracao: float, ruido: float) -> void:
	var gerador := RandomNumberGenerator.new()
	gerador.seed = int(hz)
	var amostra := AudioStreamWAV.new()
	amostra.format = AudioStreamWAV.FORMAT_16_BITS
	amostra.mix_rate = TAXA
	var dados := PackedByteArray()
	dados.resize(2 * int(TAXA * duracao))
	for i in range(int(TAXA * duracao)):
		var t := float(i) / TAXA
		var angulo := TAU * hz * t
		var corpo := sin(angulo) * 0.6 + sin(2.014 * angulo) * 0.23 + sin(3.71 * angulo) * 0.12
		var ataque := gerador.randf_range(-ruido, ruido) * exp(-t * 95.0)
		var env := minf(1, t * 900) * exp(-6.8 * t / duracao)
		dados.encode_s16(i * 2, int((corpo + ataque) * env * 13500))
	amostra.data = dados
	var voz := AudioStreamPlayer.new()
	add_child(voz)
	voz.stream = amostra
	voz.volume_db = -10 if nome != "metal" else -14
	efeitos[nome] = voz

func _voltar() -> void:
	if not desfecho:
		musica.play()

func iniciar() -> void:
	if not iniciou:
		iniciou = true
		musica.play()

func tocar(nome: String, tom: float = 1.0) -> void:
	var voz: AudioStreamPlayer = efeitos[nome]
	voz.pitch_scale = tom
	voz.play()

func sinal(indice: int, longe := false) -> void:
	tocar("resposta" if longe else "vidro", [0.688, 0.819, 1.031, 1.226][indice])

func afastar() -> void:
	desfecho = true
	musica.stop()
	musica.stream = DISTANCIA
	musica.play()

func pausar(valor: bool) -> void:
	for voz: AudioStreamPlayer in get_children():
		voz.stream_paused = valor
