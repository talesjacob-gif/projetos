extends SceneTree

# Exercita a entrada por toque com um relógio fixo, sem depender da taxa do monitor.
const CAUDA := Vector2(868, 607)
var jogo: Node2D
var falhou := false

func _initialize() -> void:
	call_deferred("testar")

func tocar(ponto: Vector2) -> void:
	var evento := InputEventScreenTouch.new()
	evento.position = jogo.to_global(ponto)
	evento.pressed = true
	jogo._input(evento)
	evento.pressed = false
	jogo._input(evento)

func avancar(segundos: float) -> void:
	for i in roundi(segundos * 180):
		jogo.advance(1.0 / 180.0)

func conferir(ok: bool, mensagem: String) -> void:
	if not ok:
		falhou = true
		push_error(mensagem)

func testar() -> void:
	seed(86)
	jogo = load("res://casa.tscn").instantiate()
	root.add_child(jogo)
	jogo.set_process(false)
	tocar(CAUDA)
	conferir(jogo.sound_name == "irritado", "Faltou o primeiro protesto")
	avancar(0.6)
	conferir(jogo.mode == "cauda" and absf(jogo.volume_corpo - 0.09) < 0.01 and jogo.rubor < 0.1, "Primeiro toque forte demais")
	for nivel in [0.26, 0.50, 0.77, 1.0]:
		var anterior: float = jogo.volume_corpo
		tocar(CAUDA)
		conferir(jogo.volume_corpo == anterior, "O volume saltou ao tocar")
		avancar(0.7)
		conferir(absf(jogo.volume_corpo - nivel) < 0.025, "Nível de inchaço incorreto")
		conferir(jogo.rubor > anterior and jogo.rubor <= jogo.volume_corpo, "Cor fora de fase")
	conferir(jogo.toques_cauda == 5 and jogo.frown > 0.9, "Faltou a expressão de raiva")
	avancar(1.5)
	conferir(jogo.rubor > 0.2 and jogo.rubor < 0.9, "O retorno deve ser gradual")
	avancar(2.0)
	conferir(jogo.mode == "livre" and jogo.volume_corpo == 0 and jogo.rubor == 0, "Não voltou ao repouso")
	for i in 12:
		tocar(CAUDA)
		avancar(0.08)
	avancar(0.6)
	conferir(jogo.rubor > 0.95 and jogo.volume_corpo <= 1.0, "Rajada fora do limite")
	tocar(Vector2(595, 729))
	conferir(jogo.mode == "risinho", "As cócegas não interromperam a reação")
	avancar(1.5)
	conferir(jogo.rubor == 0.0, "Restou cor após a interrupção")
	tocar(CAUDA)
	avancar(0.25)
	conferir(jogo.toques_cauda == 1 and jogo.volume_corpo < 0.1, "Contagem antiga após pausa")
	avancar(1.1)
	tocar(CAUDA)
	conferir(jogo.toques_cauda == 1, "Manteve a sequência após a janela de 1,25 s")
	for voz in jogo.voices:
		voz.stop()
	jogo.queue_free()
	# Aguarda o descarte das vozes pela thread de áudio antes de encerrar.
	await create_timer(0.35).timeout
	if not falhou:
		print("Cauda OK — protesto, inchaço, cor, recuperação, rajada e interrupção")
	quit(1 if falhou else 0)
