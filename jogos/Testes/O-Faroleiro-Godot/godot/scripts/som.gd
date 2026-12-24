extends Node
# Toca música, ambiente e efeitos. Os sons vêm de res://sons, compostos por
# ferramentas/gerar_sons.gd.

const AMBIENTES := ["mar", "chuva", "vento", "dentro"]
const VOZES := 10
const FADE := 1.6

var ligado: bool = true
var _efeitos: Array[AudioStreamPlayer] = []
var _proximo: int = 0
var _ambiente: Dictionary = {}
var _alvo_ambiente: Dictionary = {}
var _musica: AudioStreamPlayer
var _alvo_musica: float = -80.0
var _cache: Dictionary = {}


func _ready() -> void:
	_criar_bus("Musica", -6.0)
	_criar_bus("Ambiente", -4.0)
	_criar_bus("Efeitos", 0.0)
	for i in VOZES:
		var p := AudioStreamPlayer.new()
		p.bus = "Efeitos"
		add_child(p)
		_efeitos.append(p)
	for nome in AMBIENTES:
		var a := AudioStreamPlayer.new()
		a.stream = _carregar(nome)
		a.bus = "Ambiente"
		a.volume_db = -80.0
		add_child(a)
		_ambiente[nome] = a
		_alvo_ambiente[nome] = -80.0
	_musica = AudioStreamPlayer.new()
	_musica.stream = _carregar("tema")
	_musica.bus = "Musica"
	_musica.volume_db = -80.0
	add_child(_musica)


func _criar_bus(nome: String, volume: float) -> void:
	var i := AudioServer.bus_count
	AudioServer.add_bus(i)
	AudioServer.set_bus_name(i, nome)
	AudioServer.set_bus_send(i, "Master")
	AudioServer.set_bus_volume_db(i, volume)


func _carregar(nome: String) -> AudioStream:
	if not _cache.has(nome):
		_cache[nome] = load("res://sons/%s.wav" % nome)
	return _cache[nome]


func definir_ligado(sim: bool) -> void:
	ligado = sim
	AudioServer.set_bus_mute(0, not sim)


func tocar(nome: String, volume_db: float = 0.0, tom: float = 1.0, variacao: float = 0.0) -> void:
	var p := _efeitos[_proximo]
	_proximo = (_proximo + 1) % VOZES
	p.stream = _carregar(nome)
	p.volume_db = volume_db
	p.pitch_scale = tom * (1.0 + randf_range(-variacao, variacao))
	p.play()


# Recebe um dicionário nome -> volume em dB; o que faltar some aos poucos.
func ambiente(volumes: Dictionary) -> void:
	for nome in AMBIENTES:
		_alvo_ambiente[nome] = float(volumes.get(nome, -80.0))
		var a: AudioStreamPlayer = _ambiente[nome]
		if _alvo_ambiente[nome] > -79.0 and not a.playing:
			a.play(randf() * 3.0)


func musica(volume_db: float) -> void:
	_alvo_musica = volume_db
	if volume_db > -79.0 and not _musica.playing:
		_musica.play()


func _process(delta: float) -> void:
	var passo := 80.0 * delta / FADE
	for nome in AMBIENTES:
		var a: AudioStreamPlayer = _ambiente[nome]
		a.volume_db = move_toward(a.volume_db, _alvo_ambiente[nome], passo)
		if a.playing and a.volume_db <= -79.5 and _alvo_ambiente[nome] <= -79.5:
			a.stop()
	_musica.volume_db = move_toward(_musica.volume_db, _alvo_musica, passo * 0.6)
	if _musica.playing and _musica.volume_db <= -79.5 and _alvo_musica <= -79.5:
		_musica.stop()
