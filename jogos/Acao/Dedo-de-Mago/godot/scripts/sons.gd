class_name Sons
extends Node

const TAXA := 22050
const VOZES := 8
var efeitos: Dictionary[String, AudioStreamWAV] = {}
var canais: Array[AudioStreamPlayer] = []
var energia := AudioStreamPlayer.new()
var proximo := 0
static var ligado := true


func _ready() -> void:
	for i in VOZES:
		var canal := AudioStreamPlayer.new()
		add_child(canal)
		canais.append(canal)
	add_child(energia)
	_criar("ponto", 520, 790, 0.12)
	_criar("mira", 900, 1550, 0.06)
	_criar("lancar", 440, 90, 0.15, 0.38)
	_criar("erro", 170, 45, 0.25, 0.6)
	_criar("vidro", 2550, 400, 0.4, 0.55)
	_criar("fogo", 145, 48, 0.34, 0.61)
	_criar("luz", 740, 1460, 0.28, 0.13)
	_criar("raio", 980, 60, 0.24, 0.43)
	_criar("nivel", 370, 1240, 0.58)
	_criar("coroa", 92, 32, 1.0, 0.22)
	_criar("pronta", 220, 220, 1, 0, true)
	energia.stream = efeitos["pronta"]
	energia.volume_db = -26


func _criar(nome: String, inicio: float, fim: float, duracao: float, ruido: float = 0, repetir: bool = false) -> void:
	var som := AudioStreamWAV.new()
	som.mix_rate = TAXA
	som.format = AudioStreamWAV.FORMAT_16_BITS
	var total := int(TAXA * duracao)
	var dados := PackedByteArray()
	dados.resize(total * 2)
	var fase := 0.0
	for i in total:
		var t := float(i) / total
		fase += TAU * lerpf(inicio, fim, t) / TAXA
		var volume := 0.7 + 0.3 * sin(t * TAU * 3) if repetir else minf(1, t * 24) * pow(1.0 - t, 2)
		var onda := sin(fase) * 0.72 + sin(fase * 2) * 0.28
		dados.encode_s16(i * 2, int(12000 * volume * lerpf(onda, randf_range(-1,1), ruido)))
	som.data = dados
	if repetir:
		som.loop_mode = AudioStreamWAV.LOOP_FORWARD
		som.loop_end = total
	efeitos[nome] = som


func tocar(nome: String, tom: float = 1.0) -> void:
	if not ligado:
		return
	var canal := canais[proximo]
	proximo = (proximo + 1) % VOZES
	canal.stream = efeitos[nome]
	canal.volume_db = -8
	canal.pitch_scale = tom
	canal.play()


func zumbir(tipo: int) -> void:
	energia.stop()
	if ligado and tipo >= 0:
		energia.pitch_scale = 1 + tipo * 0.28
		energia.play()


func silenciar() -> void:
	energia.stop()
	for canal in canais:
		canal.stop()
