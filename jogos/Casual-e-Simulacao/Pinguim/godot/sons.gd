extends AudioStreamPlayer

# Chamados provisórios. Cada assobio tem altura inicial, final e duração.
const TAXA := 22050
const CHAMADOS := {
	"oi": [[640, 840, 0.13], [825, 1120, 0.19]],
	"risada": [[810, 560, 0.11], [920, 640, 0.12], [980, 770, 0.15]],
	"pulo": [[510, 1440, 0.22]],
	"dormir": [[310, 540, 0.36], [530, 208, 0.46]],
	"sono": [[127, 196, 0.61], [180, 106, 0.37]],
	"limao": [[429, 211, 0.18], [303, 167, 0.37]],
	"bolha": [[350, 930, 0.085]],
	"neve": [[1000, 740, 0.09], [1470, 900, 0.11]],
	"brincar": [[900, 356, 0.35], [302, 198, 0.18]],
}
var amostras: Dictionary = {}
var ligado := true

func _ready() -> void:
	for nome: String in CHAMADOS:
		var dados := PackedByteArray()
		for nota: Array in CHAMADOS[nome]:
			var fase := 0.0
			var n := int(nota[2] * TAXA)
			var inicio := dados.size()
			dados.resize(inicio + 2 * (n + 840))
			for i in n:
				var t := float(i) / n
				var hz := lerpf(nota[0], nota[1], t) + sin(t * 29) * 11
				fase += TAU * hz / TAXA
				var onda := sin(fase) + 0.22 * sin(2 * fase) + 0.12 * sin(3 * fase)
				dados.encode_s16(inicio + i * 2, int(onda * sin(t * PI) * 6700))
		var som := AudioStreamWAV.new()
		som.format = AudioStreamWAV.FORMAT_16_BITS
		som.mix_rate = TAXA
		som.data = dados
		amostras[nome] = som

func tocar(nome: String) -> void:
	if ligado:
		stream = amostras.get(nome, amostras.oi)
		pitch_scale = randf_range(0.96, 1.05)
		play()
