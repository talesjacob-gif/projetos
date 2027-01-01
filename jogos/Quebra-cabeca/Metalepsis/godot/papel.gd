class_name Papel
extends Node2D
## O papel aberto na mão: os registros do que foi feito nesta sala, nesta tentativa. Começa em branco e ganha uma linha a
## cada puxada da alavanca. Tocar numa linha refaz a mesa.

const FOLHA := Rect2(50, 160, 440, 590)
const TITULO := 74.0
const LINHAS := 6
const ALTURA := 82.0
const TINTA := Color(0.24, 0.19, 0.16)
const FUNDO := Color(0.80, 0.73, 0.60)
const FONTE: Font = preload("res://fonte/vt323.woff2")

var registros: Array = []
var aberto := 0.0
var alvo := 0.0


func mostrar(sim: bool) -> void:
	alvo = 1.0 if sim else 0.0


func esta_aberto() -> bool:
	return alvo > 0.5


func ultimos() -> Array:
	return registros.slice(maxi(0, registros.size() - LINHAS))


func caixa_da_linha(i: int) -> Rect2:
	return Rect2(FOLHA.position + Vector2(0, TITULO + i * ALTURA), Vector2(FOLHA.size.x, ALTURA))


## A linha que o dedo tocou, ou -1.
func linha_em(p: Vector2) -> int:
	for i in ultimos().size():
		if caixa_da_linha(i).has_point(p):
			return i
	return -1


func _process(delta: float) -> void:
	aberto = move_toward(aberto, alvo, delta * 5.0)
	visible = aberto > 0.0
	if visible:
		var s := lerpf(0.25, 1.0, ease(aberto, 0.4))
		scale = Vector2(s, s)
		position = Vector2(80, 460).lerp(Vector2.ZERO, ease(aberto, 0.4))
		modulate.a = aberto
		queue_redraw()


func _draw() -> void:
	draw_rect(Rect2(-600, -600, 1800, 2400), Color(0, 0, 0, 0.55))
	draw_rect(Rect2(FOLHA.position + Vector2(8, 10), FOLHA.size), Color(0, 0, 0, 0.5))
	draw_rect(FOLHA, FUNDO)
	draw_rect(Rect2(FOLHA.position, Vector2(FOLHA.size.x, 10)), Color(0.70, 0.62, 0.50))
	var larga := FONTE.get_string_size("Registros", HORIZONTAL_ALIGNMENT_LEFT, -1, 44).x
	draw_string(FONTE, Vector2(270 - larga * 0.5, FOLHA.position.y + 52), "Registros", HORIZONTAL_ALIGNMENT_LEFT, -1, 44, TINTA)
	var lista := ultimos()
	for i in lista.size():
		var r := caixa_da_linha(i)
		draw_line(Vector2(r.position.x + 18, r.end.y - 4), Vector2(r.end.x - 18, r.end.y - 4), Color(TINTA, 0.22), 2.0)
		_linha(lista[i], r.get_center().y - 2)


## A mesa, a figura que ela virou na tela e o que cada luz fez.
func _linha(r: Dictionary, meio: float) -> void:
	var x := FOLHA.position.x
	for k in 3:
		var lado: float = [15.0, 18.0, 22.0][k]
		var c := Vector2(x + [36.0, 74.0, 119.0][k], meio)
		draw_rect(Rect2(c - Vector2(lado, lado), Vector2(lado, lado) * 2.0), Color(TINTA, 0.7), false, 2.0)
		var id: int = r.encaixes[k]
		if id >= 0:
			Traco.cheio(self, id, c, lado * 0.68, TINTA, r.giros[id] * PI * 0.5)
	Traco.figura(self, Regras.figura_de(r.figura), Vector2(x + 200, meio), 27.0, TINTA, FUNDO)
	for k in 4:
		var c := Vector2(x + 268 + k * 43, meio)
		for lado in 2:
			if r.luzes[k][lado]:
				Traco.meia_lua(self, c, 15.0, lado, TINTA)
		draw_arc(c, 16.0, 0, TAU, 24, TINTA, 2.0)
		draw_line(c - Vector2(0, 16), c + Vector2(0, 16), TINTA, 2.0)
