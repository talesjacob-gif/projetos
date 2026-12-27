class_name Papel
extends Node2D
## O papel aberto na mão. Cada linha guarda uma tentativa feita nesta sala, e tocar nela refaz a mesa.

const FOLHA := Rect2(50, 190, 440, 540)
const LINHAS := 6
const LINHAS_COM_NOTAS := 4
const ALTURA := 82.0
const TINTA := Color(0.24, 0.19, 0.16)
const FUNDO := Color(0.80, 0.73, 0.60)
const NOTAS := 196.0  # altura do que ele já entendeu, no alto da folha
const EXEMPLO: Array[Vector2i] = [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.TRIANGULO, 0)]

var registros: Array = []
var notas: Capitulo2  # no capítulo 2, o que passa de uma tentativa para outra
var aberto := 0.0
var alvo := 0.0


func mostrar(sim: bool) -> void:
	alvo = 1.0 if sim else 0.0


func esta_aberto() -> bool:
	return alvo > 0.5


func ultimos() -> Array:
	return registros.slice(maxi(0, registros.size() - _cabem()))


func _cabem() -> int:
	return LINHAS_COM_NOTAS if notas else LINHAS


func _topo() -> float:
	return FOLHA.position.y + (NOTAS if notas else 24.0)


## Qual tentativa está sob o dedo, ou -1.
func linha_em(p: Vector2) -> int:
	if not FOLHA.has_point(p):
		return -1
	var i := floori((p.y - _topo()) / ALTURA)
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
	if notas:
		_anotacoes()
	var lista := ultimos()
	for i in _cabem():
		var y := _topo() + ALTURA * i
		draw_line(Vector2(FOLHA.position.x + 18, y + ALTURA - 4), Vector2(FOLHA.end.x - 18, y + ALTURA - 4), Color(TINTA, 0.22), 2.0)
		if i >= lista.size():
			continue
		_linha(lista[i], y)


## As três palavras e a saída. O que ele ainda não entendeu fica em branco, com uma interrogação.
func _anotacoes() -> void:
	var y := FOLHA.position.y + 74.0
	var cruz: Array[Vector2i] = [Vector2i(Regras.CRUZ, 0)]
	for k in 4:
		var c := Vector2(FOLHA.position.x + 62 + k * 105, y)
		var sei: bool = notas.sabe.has(true) if k == 3 else notas.palavras.values()[k]
		draw_rect(Rect2(c - Vector2(47, 50), Vector2(94, 100)), Color(TINTA, 0.65 if sei else 0.25), false, 2.0)
		if not sei:
			_texto("?", c + Vector2(0, 14), 48, Color(TINTA, 0.35))
			continue
		match k:
			0:
				Traco.figura(self, EXEMPLO, c + Vector2(-22, -6), 19.0, TINTA, FUNDO)
				Traco.figura(self, EXEMPLO, c + Vector2(22, -6), 19.0, TINTA, FUNDO)
			1:
				Traco.figura(self, EXEMPLO, c + Vector2(-22, -6), 19.0, TINTA, FUNDO)
				Traco.figura(self, cruz, c + Vector2(22, -6), 17.0, TINTA, FUNDO)
			2:
				Traco.figura(self, Capitulo2.com_buraco([Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.TRIANGULO, 0)] as Array[Vector2i]), c + Vector2(0, -8), 32.0, TINTA, FUNDO)
			3:
				Traco.figura(self, notas.saida_vista(), c + Vector2(0, -8), 34.0, TINTA, FUNDO)
		_texto(["sim", "não", "pergunta", "saída"][k], c + Vector2(0, 45), 26, TINTA)
	if notas.licao() == 1:  # as peças que já receberam um não
		for id in Regras.PECAS:
			var c := Vector2(FOLHA.position.x + 120 + id * 50, y + 82)
			var nao := notas.testadas.has(id)
			Traco.cheio(self, id, c, 14.0, Color(TINTA, 0.35 if nao else 0.9))
			if nao:
				draw_line(c + Vector2(-17, 15), c + Vector2(17, -15), TINTA, 4.0)


func _texto(texto: String, meio: Vector2, tamanho: int, cor: Color) -> void:
	var larga := Memoria.FONTE.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x
	draw_string(Memoria.FONTE, meio - Vector2(larga * 0.5, 0), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)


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
