class_name Papel
extends Node2D
## O papel aberto na mão. Cada linha guarda uma tentativa, e tocar nela põe as peças daquele jeito,
## ou um papel que veio pela esteira.

const FOLHA := Rect2(50, 190, 440, 540)
const LINHAS := 6
const ALTURA := 82.0
const TINTA := Color(0.24, 0.19, 0.16)

var registros: Array = []
var aberto := 0.0
var alvo := 0.0
var avulso: Dictionary = {}  # um papel só, pego na esteira


func mostrar(sim: bool, papel_solto: Dictionary = {}) -> void:
	alvo = 1.0 if sim else 0.0
	if sim:
		avulso = papel_solto


func esta_aberto() -> bool:
	return alvo > 0.5


func ultimos() -> Array:
	return registros.slice(maxi(0, registros.size() - LINHAS))


## Qual tentativa está sob o dedo, ou -1.
func linha_em(p: Vector2) -> int:
	if not avulso.is_empty() or not FOLHA.has_point(p):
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
	if not avulso.is_empty():
		var solta := Rect2(FOLHA.position.x, 330, FOLHA.size.x, 140)
		draw_rect(Rect2(solta.position + Vector2(8, 10), solta.size), Color(0, 0, 0, 0.5))
		draw_rect(solta, Color(0.80, 0.73, 0.60))
		draw_rect(Rect2(solta.position, Vector2(solta.size.x, 6)), Color(0.70, 0.62, 0.50))
		_linha(avulso, 362, TINTA)
		return
	draw_rect(Rect2(FOLHA.position + Vector2(8, 10), FOLHA.size), Color(0, 0, 0, 0.5))
	draw_rect(FOLHA, Color(0.80, 0.73, 0.60))
	draw_rect(Rect2(FOLHA.position, Vector2(FOLHA.size.x, 10)), Color(0.70, 0.62, 0.50))
	var lista := ultimos()
	for i in LINHAS:
		var y := FOLHA.position.y + 24 + ALTURA * i
		draw_line(Vector2(FOLHA.position.x + 18, y + ALTURA - 4), Vector2(FOLHA.end.x - 18, y + ALTURA - 4), Color(TINTA, 0.22), 2.0)
		if i >= lista.size():
			continue
		var r: Dictionary = lista[i]
		var cor := TINTA
		_linha(r, y, cor)


## Uma tentativa, ou o pedido de outra sala, numa faixa do papel.
func _linha(r: Dictionary, y: float, cor: Color) -> void:
	var meio := y + ALTURA * 0.5 - 2
	if r.get("outro", false):
		Traco.riscos(self, Vector2(FOLHA.end.x - 22, y + 12), 10.0, cor, 3.0)
	if r.has("pedido"):
		var a := Vector2(FOLHA.position.x + 130, meio)
		var b := Vector2(FOLHA.end.x - 130, meio)
		Traco.cheio(self, r.pedido[0], a, 24.0, cor)
		Traco.contorno(self, r.pedido[1], b, 24.0, cor, 4.0)
		for k: float in [-1.0, 1.0]:
			var h := meio + k * 9.0
			draw_line(Vector2(a.x + 42, h), Vector2(b.x - 42, h), cor, 3.0)
			var ponta := Vector2(b.x - 42 if k < 0 else a.x + 42, h)
			draw_line(ponta, ponta + Vector2(10 * k, -8), cor, 3.0)
			draw_line(ponta, ponta + Vector2(10 * k, 8), cor, 3.0)
		return
	for k in 3:
		var c := Vector2(FOLHA.position.x + 52 + k * 58, meio)
		draw_rect(Rect2(c - Vector2(24, 24), Vector2(48, 48)), Color(cor, 0.75), false, 2.0)
		var id: int = r.encaixes[k]
		if id >= 0 and id == r.get("falta", -2):
			Traco.contorno(self, id, c, 16.0, cor, 3.0)
		elif id >= 0:
			Traco.cheio(self, id, c, 16.0, cor, r.giros[id] * PI * 0.5)
	for k in 4:
		var c := Vector2(FOLHA.position.x + 254 + k * 48, meio)
		for lado in 2:
			if r.luzes[k][lado]:
				Traco.meia_lua(self, c, 17.0, lado, cor)
		draw_arc(c, 18.0, 0, TAU, 24, cor, 2.0)
		if k > 0:
			draw_line(c - Vector2(0, 18), c + Vector2(0, 18), cor, 2.0)
