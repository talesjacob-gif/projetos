class_name Alvo
extends Desenho

const FAIXAS := [128, 360, 592]
const NOMES := ["cristal", "sombra", "elmo"]
const CORES := [GELO, Color("934ddb"), Color("abb8e3")]

var tipo: int
var faixa: int
var estreia := false
var joia := false
var dica := true
var vida := 1.0
var maxima := 1.0
var progresso := 0.0
var duracao := 12.0
var idade := 0.0
var impacto := 0.0
var raio := 60.0


# Abaixo de 1.325 unidades, reservar espaço para os cristais sob a coroa.
static func altura_coroa(altura: float) -> float:
	return clampf(altura - 1000, 280, 325)


func atualizar(delta: float, altura: float, chefe: bool, velocidade: float = 1.0) -> void:
	idade += delta
	impacto = maxf(0, impacto - delta)
	if joia:
		position = position.move_toward(Vector2(FAIXAS[faixa], altura_coroa(altura)), delta * 700)
	elif estreia:
		position = Vector2(360, 390 + (altura - 1280) * 0.55 + sin(idade * 1.8) * 10)
		raio = 86
	else:
		progresso += velocidade * delta / duracao
		var passo := progresso
		if tipo == 2:
			passo -= sin(progresso * TAU * 8) / (TAU * 8)
		position.x = FAIXAS[faixa] + sin(idade * 1.8) * 16
		var fim := altura - (724 if chefe else 748)
		var inicio := altura_coroa(altura) + 121 if chefe else 304.0
		var percurso := maxf(155 if chefe else 220, fim - inicio)
		position.y = inicio + percurso * clampf(passo, 0, 1)
		raio = lerpf(42, 74, progresso) * (0.78 if chefe else 1.0)
	queue_redraw()


func _draw() -> void:
	var cor: Color = Gesto.CORES[tipo]
	var tamanho := raio * (1.0 + impacto)
	halo(Vector2.ZERO, tamanho * 1.58, cor if joia else CORES[tipo])
	if joia:
		draw_circle(Vector2.ZERO, tamanho, TINTA)
		anel(Vector2.ZERO, tamanho, cor, 8)
		simbolo(tipo, Vector2.ZERO, 30, cor)
	else:
		if progresso > 0.73:
			anel(Vector2.ZERO, raio + 13 + 5 * sin(idade * 12), ROSA, 5)
		draw_set_transform(Vector2.ZERO, 0, Vector2.ONE * tamanho / 60)
		match tipo:
			0: _cristal()
			1: _sombra()
			2: _elmo()
		draw_set_transform(Vector2.ZERO)
		if dica:
			var p := Vector2(0, -raio - 77)
			caixa(Rect2(p - Vector2(88, 42), Vector2(176, 84)), TINTA, 24, cor, 3)
			simbolo(tipo, p - Vector2(45, 0), 22, cor)
			texto(Gesto.NOMES[tipo], p + Vector2(32, 0), 30, cor)
	if maxima > 1.0:
		var y := raio + 22
		caixa(Rect2(-52, y, 104, 16), TINTA, 8)
		caixa(Rect2(-48, y + 4, 96 * vida / maxima, 8), cor, 4)


func _cristal() -> void:
	draw_set_transform(Vector2.ZERO, sin(idade * 1.4) * 0.18, Vector2.ONE * raio * (1 + impacto) / 60)
	var topo := Vector2(0, -71)
	var base := Vector2(0, 71)
	var esq := Vector2(-49, -8)
	var dir := Vector2(49, -8)
	var meio := Vector2(8 + sin(idade * 1.5) * 13, 9)
	forma([topo, dir, base, esq], GELO, TINTA, 10)
	forma([topo, meio, esq], Color("baffff"))
	forma([esq, meio, base], Color("3595f5"))
	forma([meio, dir, base], Color("4455c7"))
	draw_polyline([esq, meio, dir], Color("ebffff"), 3, true)
	draw_polyline([topo, meio, base], Color("e0ffff"), 2, true)
	estrela(Vector2(-23, -29), 14 + sin(idade * 3) * 5, Color.WHITE)
	estrela(Vector2(56, 20), 8, Color.WHITE)


func _sombra() -> void:
	var vertices := PackedVector2Array()
	for i in 48:
		var a := i * TAU / 48
		vertices.append(Vector2.from_angle(a) * (53 + 8 * sin(a * 6 + idade * 5)))
	forma(vertices, Color("241038", 0.8 + 0.2 * cos(idade * 3)), Color("bf8bff"), 5)
	for lado in [-1, 1]:
		draw_set_transform(Vector2(lado * 19, -4) * raio / 60, -lado * 0.4, Vector2(1.4, 0.72) * raio / 60)
		draw_circle(Vector2.ZERO, 10, Color("f8d5ff"))


func _elmo() -> void:
	var ponta := Vector2(44 + 10 * sin(idade * 8), -54)
	forma([Vector2(-10,-42), Vector2(0,-78), ponta - Vector2(0,20), ponta, Vector2(10,-46)], ROSA, TINTA, 6)
	forma([Vector2(-55,40),Vector2(-47,-30),Vector2(0,-54),Vector2(47,-30),Vector2(55,40),Vector2(0,61)], CORES[2], TINTA, 8)
	draw_polyline([Vector2(-44,-18),Vector2(0,-41),Vector2(44,-18)], BRANCO, 6, true)
	draw_polyline([Vector2(-48,0),Vector2(0,12),Vector2(48,0)], TINTA, 18, true)
	draw_line(Vector2(0,8),Vector2(0,60),TINTA,18)
