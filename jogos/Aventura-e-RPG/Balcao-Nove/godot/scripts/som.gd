extends Node
# Música, ambiente e efeitos. Os arquivos vêm de res://sons, feitos por
# ferramentas/gerar_sons.py. No Safari o som só toca depois do primeiro toque.

const VOZES := 8
const FADE_DB_POR_SEG := 30.0
const VOLUME_MUSICA := -9.0
const VOLUME_AMBIENTE := -10.0

var ligado: bool = true
var _efeitos: Array[AudioStreamPlayer] = []
var _proximo: int = 0
var _musica: AudioStreamPlayer
var _ambiente: AudioStreamPlayer
var _alvo_musica: float = -80.0
var _faixa_pedida: String = ""
var _cache: Dictionary = {}


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_PAUSABLE
	for nome in ["Musica", "Ambiente", "Efeitos"]:
		var i := AudioServer.bus_count
		AudioServer.add_bus(i)
		AudioServer.set_bus_name(i, nome)
		AudioServer.set_bus_send(i, "Master")
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Musica"), VOLUME_MUSICA)
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Ambiente"), VOLUME_AMBIENTE)
	for i in VOZES:
		var p := AudioStreamPlayer.new()
		p.bus = "Efeitos"
		add_child(p)
		_efeitos.append(p)
	_musica = AudioStreamPlayer.new()
	_musica.bus = "Musica"
	_musica.volume_db = -80.0
	add_child(_musica)
	_ambiente = AudioStreamPlayer.new()
	_ambiente.bus = "Ambiente"
	_ambiente.stream = _carregar("ambiente")
	add_child(_ambiente)


func _carregar(nome: String) -> AudioStream:
	if not _cache.has(nome):
		_cache[nome] = load("res://sons/%s.wav" % nome)
	return _cache[nome]


func definir_ligado(sim: bool) -> void:
	ligado = sim
	AudioServer.set_bus_mute(0, not sim)


func comecar_ambiente() -> void:
	if not _ambiente.playing:
		_ambiente.play()


func tocar(nome: String, volume_db: float = 0.0, tom: float = 1.0, variacao: float = 0.0) -> void:
	var p := _efeitos[_proximo]
	_proximo = (_proximo + 1) % VOZES
	p.stream = _carregar(nome)
	p.volume_db = volume_db
	p.pitch_scale = tom * (1.0 + randf_range(-variacao, variacao))
	p.play()


# Troca de faixa com descida e subida suave. volume_db -80 desliga.
func musica(faixa: String, volume_db: float = 0.0) -> void:
	_alvo_musica = volume_db
	if faixa != _faixa_pedida:
		_faixa_pedida = faixa
		if not _musica.playing or _musica.volume_db < -60.0:
			_trocar_faixa()


func _trocar_faixa() -> void:
	if _faixa_pedida == "":
		_musica.stop()
		return
	_musica.stream = _carregar(_faixa_pedida)
	_musica.volume_db = -40.0
	_musica.play()


func _process(delta: float) -> void:
	var atual: String = ""
	if _musica.stream:
		atual = _musica.stream.resource_path.get_file().get_basename()
	var passo := FADE_DB_POR_SEG * delta
	if atual != _faixa_pedida and _musica.playing:
		_musica.volume_db = move_toward(_musica.volume_db, -80.0, passo * 2.0)
		if _musica.volume_db <= -60.0:
			_trocar_faixa()
		return
	if _alvo_musica > -79.0 and not _musica.playing and _faixa_pedida != "":
		_trocar_faixa()
	_musica.volume_db = move_toward(_musica.volume_db, _alvo_musica, passo)
	if _musica.playing and _alvo_musica <= -79.0 and _musica.volume_db <= -60.0:
		_musica.stop()
