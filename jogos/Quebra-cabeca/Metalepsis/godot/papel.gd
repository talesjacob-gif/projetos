class_name Papel
extends Node2D
## O papel aberto na mão. Cada linha guarda uma tentativa feita nesta sala, e tocar nela refaz a mesa.

const FOLHA := Rect2(50, 190, 440, 540)
const LINHAS := 6
const ALTURA := 82.0
const TINTA := Color(0.24, 0.19, 0.16)
const FUNDO := Color(0.80, 0.73, 0.60)

var registros: Array = []
var aberto := 0.0
var alvo := 0.0


func mostrar(sim: bool) -> void:
	alvo = 1.0 if sim else 0.0


func esta_aberto() -> bool:
	return alvo > 0.5


func ultimos() -> Array:
	return registros.slice(maxi(0, registros.size() - LINHAS))


## Qual tentativa está sob o dedo, ou -1.
func linha_em(p: Vector2) -> int:
	if not FOLHA.has_point(p):
		return -1
	var i := int((p.y - FOLHA.position.y - 24) / ALTURA)
	return i if i >= 0 and i < ultimos().size() else -1


func _process(delta: float) -> void:
	aberto = move_toward(aberto, alvo, delta * 5.0)
	visible = aberto > 0.0
	if visible:
		var s := lerpf(0.25, 1.0, ease(aberto, 0.4))
		scale = Vector2(s, s)
		position = Vector2(70, 460).lerp(Vector2.ZERO, ease(aberto, 0.4)) * Vector2(1.0, 1.0)
		modulate.a = aberto
		queue_redraw()


func _draw() -> void:
	draw_rect(Rect2(-600, -600, 1800, 2400), Color(0, 0, 0, 0.55))
	draw_rect(Rect2(FOLHA.position + Vector2(8, 10), FOLHA.size), Color(0, 0, 0, 0.5))
	draw_rect(FOLHA, FUNDO)
	draw_rect(Rect2(FOLHA.position, Vector2(FOLHA.size.x, 10)), Color(0.70, 0.62, 0.50))
	var lista := ultimos()
	for i in LINHAS:
		var y := FOLHA.position.y + 24 + ALTURA * i
		draw_line(Vector2(FOLHA.position.x + 18, y + ALTURA - 4), Vector2(FOLHA.end.x - 18, y + ALTURA - 4), Color(TINTA, 0.22), 2.0)
		if i >= lista.size():
			continue
		_linha(lista[i], y)


## A mesa, a figura que ela virou na tela e o que cada luz fez.
func _linha(r: Dictionary, y: float) -> void:
	var meio := y + ALTURA * 0.5 - 2
	for k in 3:
		var c := Vector2(FOLHA.position.x + 42 + k * 50, meio)
		draw_rect(Rect2(c - Vector2(21, 21), Vector2(42, 42)), Color(TINTA, 0.7), false, 2.0)
		var id: int = r.encaixes[k]
		if id >= 0:
			Traco.cheio(self, id, c, 14.0, TINTA, r.giros[id] * PI * 0.5)
	var f: Array[Vector2i] = []
	f.assign(r.figura)
	Traco.figura(self, f, Vector2(FOLHA.position.x + 212, meio), 27.0, TINTA, FUNDO)
	for k in 4:
		var c := Vector2(FOLHA.position.x + 278 + k * 41, meio)
		for lado in 2:
			if r.luzes[k][lado]:
				Traco.meia_lua(self, c, 15.0, lado, TINTA)
		draw_arc(c, 16.0, 0, TAU, 24, TINTA, 2.0)
		draw_line(c - Vector2(0, 16), c + Vector2(0, 16), TINTA, 2.0)
