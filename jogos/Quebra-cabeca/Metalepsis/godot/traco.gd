class_name Traco
extends RefCounted
## Desenha os símbolos do jogo. A mesma forma aparece na peça, na marca da parede e no papel.


static func pontos(tipo: int, centro: Vector2, raio: float, giro: float = 0.0) -> PackedVector2Array:
	var p := PackedVector2Array()
	match tipo:
		Regras.TRIANGULO:
			for v: Vector2 in [Vector2(0, -1), Vector2(0.95, 0.8), Vector2(-0.95, 0.8)]:
				p.append(centro + v.rotated(giro) * raio)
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


## O símbolo riscado é só o contorno, com um traço que passa por cima.
static func riscado(tela: CanvasItem, tipo: int, centro: Vector2, raio: float, cor: Color, giro: float = 0.0, grossura: float = 1.0) -> void:
	var p := pontos(tipo, centro, raio, giro)
	p.append(p[0])
	tela.draw_polyline(p, cor, grossura)
	tela.draw_line(centro + Vector2(-1.25, 1.25) * raio, centro + Vector2(1.25, -1.25) * raio, cor, grossura)


## Meio disco: lado 0 é a metade esquerda, lado 1 a direita.
static func meia_lua(tela: CanvasItem, centro: Vector2, raio: float, lado: int, cor: Color) -> void:
	var p := PackedVector2Array()
	var inicio := PI * 0.5 if lado == 0 else -PI * 0.5
	for i in 13:
		p.append(centro + Vector2.from_angle(inicio + PI * i / 12.0) * raio)
	tela.draw_colored_polygon(p, cor)


static func contorno(tela: CanvasItem, tipo: int, centro: Vector2, raio: float, cor: Color, grossura: float = 1.0) -> void:
	var p := pontos(tipo, centro, raio)
	p.append(p[0])
	tela.draw_polyline(p, cor, grossura)


## Dois riscos inclinados: a assinatura de quem mexeu no que era daqui.
static func riscos(tela: CanvasItem, centro: Vector2, tamanho: float, cor: Color, grossura: float = 1.0) -> void:
	for k: float in [-0.5, 0.5]:
		tela.draw_line(centro + Vector2(k - 0.45, 0.8) * tamanho, centro + Vector2(k + 0.45, -0.8) * tamanho, cor, grossura)
