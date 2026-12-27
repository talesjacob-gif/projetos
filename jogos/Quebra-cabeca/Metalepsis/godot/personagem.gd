class_name Personagem
extends Node2D
## O protagonista e, no final, os outros. Formas simples, com poses de costas, de frente e de lado.

enum Lado { COSTAS, FRENTE, ESQUERDA, DIREITA }

const PASSO := 62.0
const CHAO := 310.0
const CASACO := Color(0.42, 0.32, 0.27)
const CASACO_ESCURO := Color(0.29, 0.22, 0.19)
const CABELO := Color(0.17, 0.15, 0.17)
const PELE := Color(0.86, 0.66, 0.52)
const CALCA := Color(0.20, 0.21, 0.27)

var destino := 135.0
var lado := Lado.FRENTE
var olhar := Lado.FRENTE  # para onde vira quando para
var deitado := 0.0  # 1 no chão, 0 em pé
var braco := 0.0
var andando := false
var tempo := 0.0


func _ready() -> void:
	position = Vector2(135, CHAO)


func ir(x: float) -> void:
	destino = clampf(x, 82.0, 218.0)


func atualizar(delta: float) -> void:
	tempo += delta
	andando = absf(destino - position.x) > 1.0 and deitado < 0.05
	if andando:
		lado = Lado.DIREITA if destino > position.x else Lado.ESQUERDA
		position.x = move_toward(position.x, destino, PASSO * delta)
	else:
		lado = olhar
	queue_redraw()


func _r(x: float, y: float, w: float, h: float, cor: Color) -> void:
	draw_rect(Rect2(x, y, w, h), cor)


func _draw() -> void:
	var sombra_larga := lerpf(13.0, 26.0, deitado)
	_r(-sombra_larga, -2, sombra_larga * 2, 5, Color(0, 0, 0, 0.35))
	if deitado > 0.5:  # caído, encolhido de lado
		var ar := roundf(sin(tempo * 1.6))
		_r(-22, -12 - ar, 34, 13 + ar, CASACO)
		_r(-22, -3, 34, 4, CASACO_ESCURO)
		_r(-30, -8, 12, 8, CALCA)
		_r(10, -15, 14, 14, CABELO)
		_r(14, -9, 9, 7, PELE)
		_r(18, -6, 3, 1, CABELO)
		return
	var agacha := roundf(deitado * 26.0)
	var fase := sin(tempo * 11.0) if andando else 0.0
	var pe := roundf(fase * 3.0)
	var sobe := roundf(absf(fase)) if andando else roundf(sin(tempo * 1.7) * 0.6)
	var y := agacha - sobe
	# Pernas
	_r(-6, -17 + agacha, 5, 15 - agacha * 0.4 - maxf(pe, 0), CALCA)
	_r(1, -17 + agacha, 5, 15 - agacha * 0.4 + minf(pe, 0), CALCA)
	_r(-7, -3 - maxf(pe, 0), 6, 3, CABELO)
	_r(1, -3 + minf(pe, 0), 6, 3, CABELO)
	# Casaco
	_r(-9, -45 + y, 18, 30, CASACO)
	_r(-9, -18 + y, 18, 3, CASACO_ESCURO)
	var ergue := roundf(braco * 13.0)
	if lado == Lado.ESQUERDA or lado == Lado.DIREITA:
		var s := 1.0 if lado == Lado.DIREITA else -1.0
		_r(-3 + fase * 3.0, -42 + y, 6, 20, CASACO_ESCURO)
		_r(-2 + fase * 3.0, -22 + y, 4, 4, PELE)
		_r(-8, -64 + y, 16, 17, CABELO)
		_r(0 if s > 0 else -8, -58 + y, 8, 11, PELE)
		_r(4 if s > 0 else -6, -55 + y, 2, 3, CABELO)
	else:
		_r(-13, -43 + y, 4, 20, CASACO_ESCURO)
		_r(-13, -23 + y, 4, 4, PELE)
		_r(9, -43 + y - ergue, 4, 20, CASACO_ESCURO)
		_r(9, (-23 if ergue < 7 else -47) + y - ergue, 4, 4, PELE)
		_r(-8, -65 + y, 16, 19, CABELO)
		_r(-9, -61 + y, 18, 10, CABELO)
		if lado == Lado.FRENTE:
			_r(-6, -58 + y, 12, 12, PELE)
			_r(-6, -59 + y, 5, 3, CABELO)
			_r(2, -59 + y, 4, 2, CABELO)
			if fmod(tempo, 3.7) > 0.13:
				_r(-4, -54 + y, 2, 3, CABELO)
				_r(2, -54 + y, 2, 3, CABELO)
			_r(-3, -45 + y, 6, 5, CALCA)
			_r(-1, -40 + y, 1, 24, CASACO_ESCURO)
		else:
			_r(-7, -46 + y, 14, 4, CASACO_ESCURO)
