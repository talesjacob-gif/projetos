extends AudioStreamPlayer

const VOZES := {
	"oi":"oi", "risada":"risada", "pulo":"grito", "dormir":"bocejo",
	"sono":"ronco", "limao":"resmungo", "brincar":"grito", "soluco":"soluco",
	"bravo":"resmungo", "vergonha":"soluco", "carinho":"oi", "chamar":"oi"
}
const TAXA := 22050
var amostras: Dictionary = {}
var ligado := true
var fundo := AudioStreamPlayer.new()

func _ready() -> void:
	fundo.stream = preload("res://sons/aurora.ogg")
	fundo.volume_db = -22
	add_child(fundo)
	fundo.finished.connect(fundo.play)
	for nome: String in VOZES:
		amostras[nome] = load("res://sons/%s.wav" % VOZES[nome])
	# O sopro da neve e o estalo da bolha são efeitos curtos gerados na abertura.
	for nome: String in ["bolha","neve"]:
		var dados := PackedByteArray()
		var n := int(TAXA * (0.27 if nome == "neve" else 0.115))
		dados.resize(2*n)
		var onda := 0.0
		for i in n:
			var t := float(i) / n
			if nome == "neve":
				onda = lerpf(onda,randf_range(-1,1),0.41)
			else:
				onda = sin(TAU*(260+310*t)*i/TAXA)
			dados.encode_s16(i * 2, int(onda * sin(t * PI) * 8000))
		var som := AudioStreamWAV.new()
		som.format = AudioStreamWAV.FORMAT_16_BITS
		som.mix_rate = TAXA
		som.data = dados
		amostras[nome] = som

func ambiente(musica: bool, silencioso: bool) -> void:
	if not ligado or not musica or silencioso:
		if fundo.playing:
			fundo.stream_paused = true
	elif not fundo.playing:
		fundo.play()
	elif fundo.stream_paused:
		fundo.stream_paused = false
	fundo.volume_db = -28 if playing else -19

func tocar(nome: String) -> void:
	if ligado and amostras.has(nome):
		stream = amostras[nome]
		volume_db = -5 if nome == "sono" else -2
		pitch_scale = randf_range(0.96,1.05) if nome != "oi" else 1.0
		play()
