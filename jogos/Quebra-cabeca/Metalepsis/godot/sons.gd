class_name Sons
extends Node
## Todos os sons saem daqui. Música e efeitos têm canais separados.

const VOZES := 4
const MUDO := -60.0
const EFEITOS: Array[String] = ["pegar", "encaixar", "girar", "soltar", "alavanca", "trava", "corrente", "acendeu",
	"papel", "impressora", "vidro", "letra", "lampiao", "luz1", "luz2", "luz3", "luz4a", "luz4b", "outro_a", "outro_b", "risco", "varrer"]

var tocadores: Dictionary[String, AudioStreamPlayer] = {}
var tema := AudioStreamPlayer.new()
var zoom := AudioStreamPlayer.new()
var terra := AudioStreamPlayer.new()
var volume_tema: Tween


func _ready() -> void:
	for canal: String in ["Musica", "Efeitos"]:
		if AudioServer.get_bus_index(canal) < 0:
			AudioServer.add_bus()
			AudioServer.set_bus_name(AudioServer.bus_count - 1, canal)
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Musica"), -2.0)
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Efeitos"), -3.0)  # a soma dos sons é contida pelo limitador da página (export_presets.cfg)
	for nome in EFEITOS:
		var a := AudioStreamPlayer.new()
		a.stream = load("res://sons/%s.ogg" % nome)
		a.bus = "Efeitos"
		a.max_polyphony = VOZES
		add_child(a)
		tocadores[nome] = a
	var musica: AudioStreamOggVorbis = load("res://sons/tema.ogg")
	musica.loop = true
	tema.stream = musica
	zoom.stream = load("res://sons/zoom.ogg")
	terra.stream = load("res://sons/terra.ogg")
	for a: AudioStreamPlayer in [tema, zoom, terra]:
		a.bus = "Musica"
		add_child(a)


func tocar(nome: String, volume: float = 0.0, tom: float = 1.0) -> void:
	tocadores[nome].pitch_scale = tom
	tocadores[nome].volume_db = volume
	tocadores[nome].play()


## Entra já audível: no alto-falante do celular, um começo fraco parece mudo.
func comecar_tema() -> void:
	tema.volume_db = -9.0
	tema.play()
	tema_para(-2.0, 3.0)


func tema_para(volume: float, duracao: float) -> void:
	if volume_tema:
		volume_tema.kill()
	volume_tema = create_tween()
	volume_tema.tween_property(tema, "volume_db", volume, duracao)
	if volume <= MUDO:
		volume_tema.tween_callback(tema.stop)
