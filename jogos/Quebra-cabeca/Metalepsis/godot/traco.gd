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


const BORDA := 0.12  # o que sempre sobra da forma de fora, em volta da de dentro
const MAIOR := 0.72

static var _cabe: Dictionary[int, Vector2] = {}


## Onde fica e de que tamanho sai uma forma dentro de outra: (distância do meio, escala), com a de fora de raio 1.
## Vale para qualquer giro da de dentro, por isso ela não muda de tamanho quando gira.
static func cabe(fora: int, dentro: int) -> Vector2:
	var chave := fora * 10 + dentro
	if not _cabe.has(chave):
		var melhor := Vector2.ZERO
		for passo in 41:
			var y := passo * 0.02 - 0.2 if fora != Regras.QUADRADO and fora != Regras.CIRCULO else 0.0
			var escala := _maior_escala(fora, dentro, Vector2(0, y))
			if escala > melhor.y + 0.001:
				melhor = Vector2(y, escala)
		_cabe[chave] = melhor
	return _cabe[chave]


static func _maior_escala(fora: int, dentro: int, onde: Vector2) -> float:
	if fora == Regras.CRUZ:
		return 0.22
	if fora == Regras.BURACO:  # longe da borda, para o buraco continuar parecendo vazio
		return 0.52
	var borda := pontos(fora, Vector2.ZERO, 1.0)
	var escala := MAIOR
	for i in borda.size():
		var a := borda[i]
		var b := borda[(i + 1) % borda.size()]
		var normal := (b - a).normalized().orthogonal()
		if normal.dot(a) < 0.0:
			normal = -normal
		var folga := normal.dot(a) - BORDA - normal.dot(onde)
		for quarto in 4:
			for v in pontos(dentro, Vector2.ZERO, 1.0, quarto * PI * 0.5):
				if normal.dot(v) > 0.0001:
					escala = minf(escala, folga / normal.dot(v))
	return maxf(0.0, escala)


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
		if f[k].x == Regras.BURACO:
			_buraco(tela, c, r, escura, clara)
		else:
			cheio(tela, f[k].x, c, r, cor, giro)
		if k + 1 < f.size():
			var lugar := cabe(f[k].x, f[k + 1].x)
			c += Vector2(0, lugar.x).rotated(giro) * r
			r *= lugar.y


## Um lugar por preencher: fundo escuro e borda tracejada, para não parecer a peça redonda.
static func _buraco(tela: CanvasItem, c: Vector2, r: float, escura: Color, clara: Color) -> void:
	tela.draw_circle(c, r * 0.95, escura)
	for k in 6:
		tela.draw_arc(c, r * 0.86, TAU * k / 6.0, TAU * (k + 0.55) / 6.0, 4, clara, maxf(1.5, r * 0.12))


## O "não": uma cruz por cima da figura recusada.
static func recusa(tela: CanvasItem, c: Vector2, r: float, a: float) -> void:
	for passada: Array in [[Color(0.06, 0.08, 0.09, a), 10.0, 0.86], [Color(0.98, 0.42, 0.30, a), 5.0, 0.76]]:
		for lado: Vector2 in [Vector2.RIGHT, Vector2.DOWN]:
			tela.draw_line(c - lado * r * passada[2], c + lado * r * passada[2], passada[0], passada[1])


## Meio disco: lado 0 é a metade esquerda, lado 1 a direita.
static func meia_lua(tela: CanvasItem, centro: Vector2, raio: float, lado: int, cor: Color) -> void:
	var p := PackedVector2Array()
	var inicio := PI * 0.5 if lado == 0 else -PI * 0.5
	for i in 13:
		p.append(centro + Vector2.from_angle(inicio + PI * i / 12.0) * raio)
	tela.draw_colored_polygon(p, cor)
