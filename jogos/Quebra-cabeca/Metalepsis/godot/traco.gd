class_name Traco
extends RefCounted
## Desenha os símbolos do jogo. A mesma forma aparece na peça, na tela e no papel.


static func pontos(tipo: int, centro: Vector2, raio: float, giro: float = 0.0) -> PackedVector2Array:
	var p := PackedVector2Array()
	match tipo:
		Regras.TRIANGULO:
			for v: Vector2 in [Vector2(0, -1), Vector2(0.95, 0.8), Vector2(-0.95, 0.8)]:
				p.append(centro + v.rotated(giro) * raio)
		Regras.GOTA:
			p.append(centro + Vector2(0, -1).rotated(giro) * raio)
			for i in 15:
				var a := lerpf(-0.18 * PI, 1.18 * PI, i / 14.0)
				p.append(centro + (Vector2(0, 0.28) + Vector2.from_angle(a) * 0.70).rotated(giro) * raio)
		Regras.MEIA:
			for i in 15:
				p.append(centro + (Vector2(0, 0.5) + Vector2.from_angle(PI + PI * i / 14.0)).rotated(giro) * raio)
		Regras.QUADRADO:
			for v: Vector2 in [Vector2(-0.82, -0.82), Vector2(0.82, -0.82), Vector2(0.82, 0.82), Vector2(-0.82, 0.82)]:
				p.append(centro + v.rotated(giro) * raio)
		Regras.CRUZ:
			for v: Vector2 in [Vector2(-0.34, -1), Vector2(0.34, -1), Vector2(0.34, -0.34), Vector2(1, -0.34), Vector2(1, 0.34), Vector2(0.34, 0.34),
				Vector2(0.34, 1), Vector2(-0.34, 1), Vector2(-0.34, 0.34), Vector2(-1, 0.34), Vector2(-1, -0.34), Vector2(-0.34, -0.34)]:
				p.append(centro + v.rotated(giro) * raio)
		_:
			for i in 20:
				p.append(centro + Vector2.from_angle(TAU * i / 20.0) * raio * 0.95)
	return p


static func cheio(tela: CanvasItem, tipo: int, centro: Vector2, raio: float, cor: Color, giro: float = 0.0) -> void:
	tela.draw_colored_polygon(pontos(tipo, centro, raio, giro), cor)


## Quanto cabe dentro de cada forma, e onde fica o meio dela.
const DENTRO: Array[float] = [0.55, 0.52, 0.44, 0.74, 0.70, 0.3]
const MEIO: Array[float] = [0.22, 0.27, 0.08, 0.0, 0.0, 0.0]


## A figura de uma tentativa: uma peça dentro da outra, claro e escuro se alternando.
## `clara_dentro` permite que o miolo acenda separado da forma de fora.
static func figura(tela: CanvasItem, f: Array[Vector2i], centro: Vector2, raio: float, clara: Color, escura: Color, clara_dentro := Color.TRANSPARENT) -> void:
	if f.is_empty():
		tela.draw_circle(centro, raio * 0.12, clara)
		return
	var c := centro
	var r := raio
	for k in f.size():
		var giro := f[k].y * PI * 0.5
		var cor := escura if k % 2 == 1 else (clara if k == 0 or clara_dentro.a == 0.0 else clara_dentro)
		cheio(tela, f[k].x, c, r, cor, giro)
		c += Vector2(0, MEIO[f[k].x]).rotated(giro) * r
		r *= DENTRO[f[k].x]


## Meio disco: lado 0 é a metade esquerda, lado 1 a direita.
static func meia_lua(tela: CanvasItem, centro: Vector2, raio: float, lado: int, cor: Color) -> void:
	var p := PackedVector2Array()
	var inicio := PI * 0.5 if lado == 0 else -PI * 0.5
	for i in 13:
		p.append(centro + Vector2.from_angle(inicio + PI * i / 12.0) * raio)
	tela.draw_colored_polygon(p, cor)
