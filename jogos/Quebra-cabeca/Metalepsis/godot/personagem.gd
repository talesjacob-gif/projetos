class_name Personagem
extends Node2D
## O protagonista e, no final, os outros. Formas simples, com poses de costas, de frente e de lado.
## Ele pega, carrega e encaixa com a própria mão: o corpo corre e se inclina até o braço alcançar.

enum Lado { COSTAS, FRENTE, ESQUERDA, DIREITA }

const PASSO := 62.0
const CORRE := 620.0  # quando há algo na mão, ele não atrasa o dedo
const NA_PAREDE := 314.0  # onde pisa para mexer na estante
const NA_LUMINARIA := 302.0  # encostado na parede
const NA_MESA := 328.0  # um passo para trás da mesa
const DEITADO := Vector2(104, 408)  # onde acorda, à frente da mesa
const LADO_DA_MESA := 243.0
const OMBRO := 51.0
const OSSO := 16.0  # do ombro ao cotovelo, e do cotovelo à mão: nunca muda
const BRACO := OSSO * 2.0
const DOBRA := 20.0  # o quanto o corpo se abaixa para alcançar a mesa
const CASACO := Color(0.42, 0.32, 0.27)
const CASACO_CLARO := Color(0.50, 0.39, 0.32)
const CASACO_ESCURO := Color(0.29, 0.22, 0.19)
const CABELO := Color(0.17, 0.15, 0.17)
const CABELO_CLARO := Color(0.27, 0.23, 0.25)
const PELE := Color(0.86, 0.66, 0.52)
const CALCA := Color(0.20, 0.21, 0.27)

var destino := Vector2(118, NA_MESA)
var lado := Lado.FRENTE
var olhar := Lado.FRENTE  # para onde vira quando para
var deitado := 0.0  # 1 no chão, 0 em pé
var andando := false
var tempo := 0.0
var mao := Vector2.ZERO  # ponto da sala que a mão procura
var mao_forca := 0.0
var segura := false
var solta_em := 0.0
var corpo := Vector2.ZERO  # inclinação do tronco: quem se estica é ele, não o braço
var carrega := false  # tem uma peça na outra mão
var lado_carga := -1.0


func _ready() -> void:
	position = DEITADO


## Anda sem pressa até perto de x, parando sempre num dos mesmos quatro lugares.
func ir(x: float) -> void:
	var melhor: float = Sala.VAOS[0]
	for v in Sala.VAOS:
		if absf(v - x) < absf(melhor - x):
			melhor = v
	destino.x = melhor


## Leva a mão até o ponto, ficando ao lado dele. Com `tempo_na_mao` 0, segura até soltar().
func alcancar(p: Vector2, tempo_na_mao: float = 0.0) -> void:
	mao = p
	segura = tempo_na_mao <= 0.0
	solta_em = tempo_na_mao
	mao_forca = maxf(mao_forca, 0.01)
	var vem_da_esquerda := position.x < p.x
	var x := p.x + (-20.0 if vem_da_esquerda else 20.0)
	if x < Sala.VAOS[0] or x > Sala.VAOS[-1]:
		x = clampf(p.x, Sala.VAOS[0], Sala.VAOS[-1])
	destino = Vector2(x, NA_MESA if p.y > 285.0 else (NA_PAREDE if p.y > 236.0 else NA_LUMINARIA))
	olhar = Lado.FRENTE if p.y > 285.0 else Lado.COSTAS


func soltar(demora: float = 0.22) -> void:
	segura = false
	solta_em = demora


func na_frente_da_mesa() -> bool:
	return position.y > 345.0


func ombro() -> Vector2:
	return position + corpo + Vector2(8.0 if mao.x > position.x else -8.0, -OMBRO)


## Onde fica a peça que sobrou, na mão que não está trabalhando. Quando ele se abaixa, ela continua acima da mesa.
func mao_livre() -> Vector2:
	return position + Vector2(corpo.x + lado_carga * 22.0, minf(corpo.y, 0.0) - 48.0)


## A mão já está no ponto pedido?
func chegou() -> bool:
	return mao_forca > 0.6 and ombro().distance_to(mao) <= BRACO + 1.0


func atualizar(delta: float) -> void:
	tempo += delta
	var ocupado := mao_forca > 0.0
	andando = position.distance_to(destino) > 1.0 and deitado < 0.05
	if andando:
		var para := destino
		if na_frente_da_mesa() and destino.y < 345.0:  # dá a volta, sem atravessar a mesa
			para = Vector2(LADO_DA_MESA, position.y if position.x < LADO_DA_MESA - 1.0 else NA_MESA)
		if absf(para.x - position.x) > 3.0:
			lado = Lado.DIREITA if para.x > position.x else Lado.ESQUERDA
		position = position.move_toward(para, (CORRE if ocupado else PASSO) * delta)
	else:
		lado = olhar
	if segura or solta_em > 0.0:
		mao_forca = move_toward(mao_forca, 1.0, delta * 9.0)
		if not segura and ombro().distance_to(mao) <= BRACO + 1.0:
			solta_em -= delta
	else:
		mao_forca = move_toward(mao_forca, 0.0, delta * 6.0)
	var quer := Vector2.ZERO
	if mao_forca > 0.0:
		var falta := mao - position - Vector2(8.0 if mao.x > position.x else -8.0, -OMBRO)
		quer = Vector2(clampf(falta.x * 0.2, -4.0, 4.0), clampf(falta.y - 22.0, 0.0, DOBRA) if falta.y > 0.0 else clampf(falta.y + 22.0, -4.0, 0.0))
		lado_carga = -1.0 if mao.x > position.x else 1.0
	corpo = corpo.move_toward(quer, delta * 190.0)
	queue_redraw()


func _r(x: float, y: float, w: float, h: float, cor: Color) -> void:
	draw_rect(Rect2(x, y, w, h), cor)


func _draw() -> void:
	var sombra_larga := lerpf(14.0, 28.0, deitado)
	_r(-sombra_larga, -2, sombra_larga * 2, 5, Color(0, 0, 0, 0.35))
	if deitado > 0.5:  # caído, encolhido de lado
		var ar := roundf(sin(tempo * 1.6))
		_r(-25, -13 - ar, 39, 14 + ar, CASACO)
		_r(-25, -13 - ar, 39, 2, CASACO_CLARO)
		_r(-25, -3, 39, 4, CASACO_ESCURO)
		_r(-34, -9, 13, 9, CALCA)
		_r(12, -17, 15, 16, CABELO)
		_r(16, -10, 10, 8, PELE)
		_r(20, -7, 3, 1, CABELO)
		return
	var agacha := roundf(deitado * 30.0)
	var fase := sin(tempo * (22.0 if mao_forca > 0.0 else 11.0)) if andando else 0.0
	var pe := roundf(fase * 3.0)
	var sobe := roundf(absf(fase)) if andando else roundf(sin(tempo * 1.7) * 0.6)
	var y := agacha - sobe
	var de_lado := lado == Lado.ESQUERDA or lado == Lado.DIREITA
	# Pernas
	_r(-7, -21 + agacha, 6, 19 - agacha * 0.5 - maxf(pe, 0), CALCA)
	_r(1, -21 + agacha, 6, 19 - agacha * 0.5 + minf(pe, 0), CALCA)
	_r(-8, -3 - maxf(pe, 0), 7, 3, CABELO)
	_r(1, -3 + minf(pe, 0), 7, 3, CABELO)
	draw_set_transform(corpo.round())
	# Casaco
	_r(-9, -53 + y, 18, 35, CASACO)
	_r(-10, -40 + y, 20, 22, CASACO)
	_r(-9, -53 + y, 18, 2, CASACO_CLARO)
	_r(-10, -21 + y, 20, 3, CASACO_ESCURO)
	var direita_ocupada := (mao_forca > 0.0 and mao.x > position.x) or (carrega and lado_carga > 0.0)
	var esquerda_ocupada := (mao_forca > 0.0 and mao.x <= position.x) or (carrega and lado_carga < 0.0)
	if de_lado:
		var s := 1.0 if lado == Lado.DIREITA else -1.0
		if mao_forca <= 0.0:
			_r(-3 + fase * 3.0, -50 + y, 6, 23, CASACO_ESCURO)
			_r(-2 + fase * 3.0, -27 + y, 4, 4, PELE)
		_r(-9, -75 + y, 18, 20, CABELO)
		_r(-6, -76 + y, 12, 2, CABELO_CLARO)
		_r(0 if s > 0 else -9, -68 + y, 9, 13, PELE)
		_r(5 if s > 0 else -7, -64 + y, 2, 3, CABELO)
		return
	if not esquerda_ocupada:
		_r(-14, -51 + y, 5, 24, CASACO_ESCURO)
		_r(-14, -27 + y, 4, 4, PELE)
	if not direita_ocupada:
		_r(9, -51 + y, 5, 24, CASACO_ESCURO)
		_r(10, -27 + y, 4, 4, PELE)
	_r(-9, -75 + y, 18, 21, CABELO)
	_r(-10, -71 + y, 20, 11, CABELO)
	_r(-6, -76 + y, 12, 2, CABELO_CLARO)
	if lado == Lado.FRENTE:
		_r(-7, -68 + y, 14, 14, PELE)
		_r(-7, -69 + y, 6, 4, CABELO)
		_r(2, -69 + y, 5, 3, CABELO)
		if fmod(tempo, 3.7) > 0.13:
			_r(-4, -63 + y, 2, 3, CABELO)
			_r(3, -63 + y, 2, 3, CABELO)
		_r(-3, -53 + y, 6, 5, CALCA)
		_r(-1, -48 + y, 1, 28, CASACO_ESCURO)
	else:
		_r(-8, -55 + y, 16, 4, CASACO_ESCURO)
		_r(-1, -36 + y, 1, 16, CASACO_ESCURO)


## O braço que segura a peça que sobrou, por trás dela.
func desenhar_braco_livre(tela: CanvasItem) -> void:
	if carrega and deitado < 0.05:
		_braco(tela, position + corpo + Vector2(lado_carga * 8.0, -OMBRO), mao_livre() + Vector2(0, 9), lado_carga)


## O braço que trabalha. Fica em outra camada, por cima da mesa e da peça. Tem sempre o mesmo comprimento.
func desenhar_braco(tela: CanvasItem) -> void:
	if deitado > 0.05:
		return
	if mao_forca > 0.0:
		var o := ombro()
		var fora := 1.0 if mao.x > position.x else -1.0
		_braco(tela, o, (o + Vector2(fora * 4.0, 29.0)).lerp(mao, smoothstep(0.0, 1.0, mao_forca)), fora)


## Dois ossos de tamanho fixo. Se o ponto está longe, a mão para onde o braço acaba.
func _braco(tela: CanvasItem, o: Vector2, ponto: Vector2, fora: float) -> void:
	var m := mao_do_braco(o, ponto)
	var reto := m - o
	var dobra := sqrt(maxf(0.0, OSSO * OSSO - reto.length_squared() * 0.25))
	var de_lado := reto.normalized().orthogonal()
	if de_lado.x * fora < 0.0:
		de_lado = -de_lado
	var cotovelo := (o + reto * 0.5 + de_lado * dobra).round()
	m = m.round()
	for passada: Array in [[CASACO_ESCURO.darkened(0.25), 7.0], [CASACO, 5.0]]:
		tela.draw_line(o, cotovelo, passada[0], passada[1])
		tela.draw_line(cotovelo, m, passada[0], passada[1])
		tela.draw_circle(cotovelo, passada[1] * 0.5, passada[0])
	tela.draw_rect(Rect2(m - Vector2(3, 3), Vector2(6, 6)), PELE.darkened(0.25))
	tela.draw_rect(Rect2(m - Vector2(3, 3), Vector2(6, 4)), PELE)


static func mao_do_braco(o: Vector2, ponto: Vector2) -> Vector2:
	return o + (ponto - o).limit_length(BRACO)
