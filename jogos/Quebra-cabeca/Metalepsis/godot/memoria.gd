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
const FOSFORO := Color(0.46, 0.80, 0.74)  # o que foi apagado, visto no escuro
const LUGAR_1 := Vector2(186, 186)  # no capítulo 2 a fila tem quatro lugares e anda da esquerda para a direita
const CENTRO := Vector2(270, 189)

var rastros: Array[Dictionary] = []  # {f: figura, meu: bool}
var sala: Sala
var entrando := 0.0  # 1 quando o rastro novo começa a chegar
var forca := 0.0
var de_la := false  # numa sala vizinha, a parte apagada da quarta marca é a outra
var limpa := 0.0  # quanto da parte apagada já apareceu
var capitulo := 1
var apagados: Array = []  # figuras da última limpeza: só aparecem no escuro
var varridos: Array[Dictionary] = []  # as que estão saindo agora, para a animação
var varre := 0.0  # 1 quando a limpeza começa
var na_hora := false  # tudo se apaga assim que é escrito, e sempre no mesmo lugar
var sobra: Array = []  # figuras uma por cima da outra, nesse lugar
var muitos := 0  # quantas figuras de outras salas já apareceram no fim do capítulo 2


func escrever(f: Array[Vector2i], meu: bool) -> void:
	rastros.append({"f": f.duplicate(), "meu": meu})
	if rastros.size() > CABEM + 1:
		rastros.pop_front()
	entrando = 1.0


## O último rastro, ou vazio se a tela está limpa.
func topo() -> Dictionary:
	return {} if rastros.is_empty() else rastros[-1]


## No escuro da quarta luz do capítulo 2: o outro deixou a parte dele?
func tem_figura_dele() -> bool:
	return not sobra.is_empty() and sobra[-1] == Array(Capitulo2.QUARTA_DELE)


## Apaga a tela. O que estava nela continua no vidro, para quem olhar no escuro.
func limpar() -> void:
	varridos = rastros.duplicate()
	if not rastros.is_empty() and not na_hora:
		apagados = rastros.map(func(r: Dictionary) -> Array: return r.f)
	rastros.clear()
	varre = 1.0


func ultima() -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	if not rastros.is_empty():
		f.assign(rastros[-1].f)
	return f


func ultimo_e_meu() -> bool:
	return not rastros.is_empty() and rastros[-1].meu


func atualizar(delta: float) -> void:
	entrando = move_toward(entrando, 0.0, delta * 3.2)
	varre = move_toward(varre, 0.0, delta * 1.3)
	queue_redraw()


func _draw() -> void:
	if forca > 0.01:
		if capitulo == 1:
			_no_escuro(rastros.size())
			fila(self, Vector2.ZERO, rastros, forca, entrando)
		else:
			_quatro_lugares()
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


## O que ficou no vidro. Só se vê com a luminária desligada.
func _no_escuro(ocupados: int) -> void:
	var a := forca * _escuridao() * 0.55
	if a <= 0.01:
		return
	for k in apagados.size():
		if capitulo == 2:
			if k >= ocupados:
				_fosforo(apagados[k], LUGAR_1 + Vector2(k * PASSO, 0), RAIO, a)
		elif CABEM - 1 - k >= ocupados:
			_fosforo(apagados[k], RASTROS - Vector2((CABEM - 1 - k) * PASSO, 0), RAIO, a * 0.8)


func _escuridao() -> float:
	return sala.apagado if sala else 0.0


func _fosforo(lista: Array, c: Vector2, raio: float, a: float) -> void:
	var f: Array[Vector2i] = []
	f.assign(lista)
	Traco.figura(self, f, c, raio, Color(FOSFORO, a), Color(ESCURO, minf(1.0, a * 1.6)))


func _quatro_lugares() -> void:
	if na_hora:
		_um_lugar()
	else:
		_no_escuro(rastros.size())
		for k in Capitulo2.LUGARES:  # lugar vago: um traço apagado
			if k >= rastros.size():
				draw_rect(Rect2(LUGAR_1 + Vector2(k * PASSO - 9, 27), Vector2(18, 2)), Color(CLARO, forca * 0.16))
		for k in rastros.size():
			_rastro(rastros[k], LUGAR_1 + Vector2(k * PASSO, 0), RAIO, forca * (1.0 - entrando * entrando if k == rastros.size() - 1 else 1.0))
	if varre > 0.0:  # uma linha passa e leva tudo
		var x := lerpf(82.0, 458.0, 1.0 - varre)
		for k in varridos.size():
			var c := CENTRO if na_hora else LUGAR_1 + Vector2(k * PASSO, 0)
			if c.x > x:
				_rastro(varridos[k], c, 27.0 if na_hora else RAIO, forca)
		draw_rect(Rect2(x - 2, 158, 4, 62), Color(FOSFORO, forca * 0.9))
		draw_rect(Rect2(x - 14, 158, 12, 62), Color(FOSFORO, forca * 0.22))
	for k in muitos:
		var f: Array = [[k * 7 % 6, k % 4], [(k * 7 + 1 + k % 5) % 6, k / 3 % 4]].map(func(p: Array) -> Vector2i: return Vector2i(p[0], p[1] if p[0] < 3 else 0))
		var onde := Vector2(98 + (k * 25 % 66) % 11 * 34 + k * 7 % 9 - 4, 178 + (k * 25 % 66) / 11 * 33 + k * 5 % 9 - 4)
		_fosforo(f, onde, 13.0 + k % 4, 0.8)


## Tudo é escrito no mesmo lugar e se apaga em seguida. No escuro, uma figura se soma à outra.
func _um_lugar() -> void:
	draw_rect(Rect2(CENTRO + Vector2(-12, 30), Vector2(24, 2)), Color(CLARO, forca * 0.16))
	var escuro := _escuridao()
	if escuro > 0.01:
		for lista: Array in sobra:
			if lista == Array(Capitulo2.QUARTA_DELE) and sobra.size() == 1:  # sozinha, dá para ver bem
				_fosforo(lista, CENTRO, 15.0, forca * escuro * 0.8)
			elif lista == Array(Capitulo2.QUARTA_DELE):  # o miolo fica onde vai ficar na marca inteira
				_miolo(CENTRO, 27.0, Color(FOSFORO, forca * escuro))
			else:
				_fosforo(lista, CENTRO, 27.0, forca * escuro * 0.6)
	if not rastros.is_empty():
		_rastro(rastros[-1], CENTRO, 27.0, forca * (1.0 - entrando * entrando))
		if escuro > 0.5 and sobra.size() > 1:
			_miolo(CENTRO, 27.0, Color(ESCURO, forca * escuro))


func _miolo(c: Vector2, raio: float, cor: Color) -> void:
	var f := Capitulo2.QUARTA_DAQUI + Capitulo2.QUARTA_DELE
	for k in f.size() - 1:
		var lugar := Traco.cabe(f[k].x, f[k + 1].x)
		c += Vector2(0, lugar.x).rotated(f[k].y * PI * 0.5) * raio
		raio *= lugar.y
	Traco.cheio(self, Regras.CRUZ, c, raio, cor)


func _rastro(r: Dictionary, c: Vector2, raio: float, a: float) -> void:
	var f: Array[Vector2i] = []
	f.assign(r.f)
	Traco.figura(self, f, c, raio, Color(CLARO, a), Color(ESCURO, a))
	if r.meu:
		draw_rect(Rect2(c + Vector2(-9, 27 if raio < 25.0 else 30), Vector2(18, 2)), Color(CLARO, a * 0.8))


## As marcas ficam quase invisíveis até chegar a vez delas.
func _marca(i: int) -> void:
	var c := Vector2(Sala.LUZES[i].x * 2.0, MARCAS_Y)
	var base := clampf(0.10 * sala.ambiente + sala.vista[i] * 0.80 + sala.aviso_marca[i], 0.0, 1.0) * lerpf(1.0, 0.45, _escuridao())
	var cor: Array[Color] = []
	for lado in 2:
		var b := maxf(clampf(sala.brilho[i][lado], 0, 1), sala.aviso_marca[i])
		cor.append(Color(CLARO.darkened(0.12), base).lerp(Color(1.0, 0.93, 0.70, 1.0), b * 0.9))
	var escura := Color(ESCURO, base)
	var topo := Sala.LUZES[i].y * 2.0 + Sala.RAIO_LUZ * 2.0 + 8.0
	if capitulo == 2:
		_marca_de_novo(i, c, topo, cor, escura, base)
		return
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


## As marcas do capítulo 2 usam o que a tela já ensinou: lugar vago, traço embaixo do que é daqui.
func _marca_de_novo(i: int, c: Vector2, topo: float, cor: Array[Color], escura: Color, base: float) -> void:
	if i == 0 or i == 3:
		draw_line(Vector2(c.x, topo), Vector2(c.x, c.y - 29), cor[0], 2.0)
	if i == 0:
		if sala.acesas[0]:
			Traco.figura(self, Capitulo2.PRIMEIRA, c, 26.0, cor[0], escura, cor[1])
			return
		_borrao(c, Color(cor[0], base * 0.30))
		_fosforo(Capitulo2.PRIMEIRA, c, 26.0, _escuridao() * 0.9)
		return
	if i == 3:
		Traco.figura(self, Capitulo2.QUARTA_DAQUI, c, 30.0, cor[0], escura)
		_miolo(c, 30.0, Color(escura.lerp(Color(0.86, 0.50, 0.12), clampf(sala.brilho[3].y, 0.0, 1.0)), base))
		return
	for lado in 2:
		var x := -25.0 if lado == 0 else 25.0
		draw_polyline(PackedVector2Array([Vector2(c.x + signf(x) * 14, topo - 4), Vector2(c.x + x, topo + 5), Vector2(c.x + x, c.y - 25)]), cor[lado], 2.0)
		var onde := c + Vector2(x, 0)
		if i == 1 and lado == 0:
			draw_rect(Rect2(onde + Vector2(-9, 25), Vector2(18, 2)), Color(cor[0], base * 0.45))
			continue
		var f: Array[Vector2i] = Capitulo2.SEGUNDA if i == 1 else (Capitulo2.TERCEIRA_DELE if lado == 0 else Capitulo2.TERCEIRA_DAQUI)
		Traco.figura(self, f, onde, 21.0, cor[lado], escura)
		if lado == 1:
			draw_rect(Rect2(onde + Vector2(-9, 25), Vector2(18, 2)), cor[lado])


## Mancha de quem passou a mão no vidro.
func _borrao(c: Vector2, cor: Color) -> void:
	for k in 9:
		var y := -20.0 + k * 5.0
		draw_line(c + Vector2(-20 + fposmod(k * 5.3, 9.0), y), c + Vector2(12 + fposmod(k * 7.1, 12.0), y - 5), cor, 3.0)


## A parte que alguém raspou, ou que nunca foi mostrada nesta sala.
func _raspado(c: Vector2, cor: Color) -> void:
	for k in 13:
		var y := -18.0 + k * 3.0
		var largo := sqrt(maxf(0.0, 400.0 - y * y))
		var torto := fposmod(k * 7.3, 5.0) - 2.5
		draw_line(c + Vector2(-largo * (0.45 + fposmod(k * 0.37, 0.5)), y + torto), c + Vector2(largo * (0.5 + fposmod(k * 0.53, 0.5)), y - torto), cor, 1.5)
