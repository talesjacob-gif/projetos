class_name Memoria
extends Node2D
## O que a tela guarda e mostra: a fila dos últimos rastros, no alto, e as marcas de cada luz, embaixo.
## É a mesma memória para todas as salas. O papel da máquina, ao contrário, só tem o que foi feito aqui.

const CABEM := 7
const PASSO := 56.0
const RASTROS := Vector2(438, 186)  # onde fica o mais novo
const MARCAS_Y := 336.0
const RAIO := 23.0
const CLARO := Color(0.93, 0.84, 0.66)
const ESCURO := Color(0.06, 0.08, 0.09)

var rastros: Array[Dictionary] = []  # {f: figura, meu: bool}
var sala: Sala
var entrando := 0.0  # 1 quando o rastro novo começa a chegar
var forca := 0.0
var de_la := false  # numa sala vizinha, a parte apagada da quarta marca é a outra
var limpa := 0.0  # quanto da parte apagada já apareceu


func escrever(f: Array[Vector2i], meu: bool) -> void:
	rastros.append({"f": f.duplicate(), "meu": meu})
	if rastros.size() > CABEM + 1:
		rastros.pop_front()
	entrando = 1.0


func ultima() -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	if not rastros.is_empty():
		f.assign(rastros[-1].f)
	return f


func ultimo_e_meu() -> bool:
	return not rastros.is_empty() and rastros[-1].meu


func atualizar(delta: float) -> void:
	entrando = move_toward(entrando, 0.0, delta * 3.2)
	queue_redraw()


func _draw() -> void:
	if forca > 0.01:
		fila(self, Vector2.ZERO, rastros, forca, entrando)
	if sala:
		for i in 4:
			_marca(i)


## Desenha a fila numa tela qualquer. As salas ao longe usam a mesma função: a memória é uma só.
static func fila(tela: CanvasItem, origem: Vector2, lista: Array[Dictionary], quanto: float, chegando: float) -> void:
	var anda := chegando * chegando
	for k in mini(lista.size(), CABEM + 1):
		var atras := float(k) - anda
		var r: Dictionary = lista[lista.size() - 1 - k]
		var a := quanto * clampf(1.0 - maxf(atras, 0.0) * 0.105, 0.0, 1.0) * clampf(CABEM - atras, 0.0, 1.0)
		if k == 0:
			a *= 1.0 - chegando
		if a <= 0.01:
			continue
		var c := origem + RASTROS - Vector2(atras * PASSO, 0)
		var f: Array[Vector2i] = []
		f.assign(r.f)
		Traco.figura(tela, f, c, RAIO, Color(CLARO, a), Color(ESCURO, a))
		if r.meu:  # o que foi feito aqui tem um traço embaixo
			tela.draw_rect(Rect2(c + Vector2(-9, 27), Vector2(18, 2)), Color(CLARO, a * 0.8))


## As marcas ficam quase invisíveis até o lampião passar perto.
func _marca(i: int) -> void:
	var c := Vector2(Sala.LUZES[i].x * 2.0, MARCAS_Y)
	var base := clampf(0.10 * sala.ambiente + sala.vista[i] * 0.80 + sala.aviso_marca[i], 0.0, 1.0)
	var cor: Array[Color] = []
	for lado in 2:
		var b := maxf(clampf(sala.brilho[i][lado], 0, 1), sala.aviso_marca[i])
		cor.append(Color(CLARO.darkened(0.12), base).lerp(Color(1.0, 0.93, 0.70, 1.0), b * 0.9))
	var escura := Color(ESCURO, base)
	var topo := Sala.LUZES[i].y * 2.0 + Sala.RAIO_LUZ * 2.0 + 8.0
	if i < 2:
		draw_line(Vector2(c.x, topo), Vector2(c.x, c.y - 28), cor[0], 2.0)
		Traco.figura(self, Regras.PRIMEIRA if i == 0 else Regras.SEGUNDA, c, 26.0, cor[0], escura, cor[1])
		return
	# Duas figuras, a mais velha à esquerda, sobre a mesma linha: um pedaço da fila lá de cima
	draw_line(c + Vector2(-46, 27), c + Vector2(46, 27), Color(cor[0], base * 0.7), 2.0)
	for lado in 2:
		var x := -25.0 if lado == 0 else 25.0
		draw_polyline(PackedVector2Array([Vector2(c.x + signf(x) * 14, topo - 4), Vector2(c.x + x, topo + 5), Vector2(c.x + x, c.y - 25)]), cor[lado], 2.0)
		var f: Array[Vector2i] = (Regras.TERCEIRA_ANTES if lado == 0 else Regras.TERCEIRA_AGORA) if i == 2 else (Regras.QUARTA_DAQUI if lado == 0 else Regras.QUARTA_DE_LA)
		var some := i == 3 and lado == (0 if de_la else 1)
		if not some or limpa > 0.0:
			var a := limpa if some else 1.0
			Traco.figura(self, f, c + Vector2(x, 0), 21.0, Color(cor[lado], cor[lado].a * a), Color(escura, escura.a * a))
		if some and limpa < 1.0:
			_raspado(c + Vector2(x, 0), Color(cor[lado], cor[lado].a * (1.0 - limpa) * 0.75))


## A parte que alguém raspou, ou que nunca foi mostrada nesta sala.
func _raspado(c: Vector2, cor: Color) -> void:
	for k in 13:
		var y := -18.0 + k * 3.0
		var largo := sqrt(maxf(0.0, 400.0 - y * y))
		var torto := fposmod(k * 7.3, 5.0) - 2.5
		draw_line(c + Vector2(-largo * (0.45 + fposmod(k * 0.37, 0.5)), y + torto), c + Vector2(largo * (0.5 + fposmod(k * 0.53, 0.5)), y - torto), cor, 1.5)
