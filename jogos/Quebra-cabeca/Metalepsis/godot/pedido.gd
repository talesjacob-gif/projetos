class_name Pedido
extends RefCounted
## O que a tela pede a todas as salas: uma fila de lugares vazios. Lugar vazio é pedido, e peça é resposta.
## Cada sala tem uma peça de cada, por isso a mesma peça não ocupa dois lugares: puxar de novo só a muda de lugar.

enum Dono { VAGO, EU, OUTRO }

## {p: Vector2i(peça, giro), grupo, dono, oculto: não mostra que peça vai ali}
var lugares: Array = []
## Quantas peças os outros põem em cada grupo antes de alguém daqui responder. O resto só chega depois da dele.
var adiantam: Array[int] = []


static func criar(grupos: Array, quantas: Array[int], oculto := -1) -> Pedido:
	var p := Pedido.new()
	p.adiantam = quantas
	for g in grupos.size():
		for peca: Vector2i in grupos[g]:
			p.lugares.append({"p": peca, "grupo": g, "dono": Dono.VAGO, "oculto": p.lugares.size() == oculto})
	return p


## A quarta luz do capítulo 1: dois quadrados e dois triângulos. Nos quadrados, alguém já está esperando.
static func da_quarta_luz() -> Pedido:
	var q := Vector2i(Regras.QUADRADO, 0)
	var t := Vector2i(Regras.TRIANGULO, 0)
	return criar([[q, q], [t, t]], [1, 0])


## Que lugar vago esta figura ocupa, ou -1.
func serve(f: Array[Vector2i]) -> int:
	var peca := Regras.peca_sozinha(f)
	for i in lugares.size():
		if lugares[i].dono == Dono.VAGO and lugares[i].p == peca:
			return i
	return -1


## Põe a peça daqui. Se ela já estava em outro lugar, sai de lá: só existe uma. Devolve o lugar antigo, ou -1.
func por_a_minha(i: int) -> int:
	var saiu := -1
	for k in lugares.size():
		if lugares[k].dono == Dono.EU and lugares[k].p.x == lugares[i].p.x:
			lugares[k].dono = Dono.VAGO
			saiu = k
	lugares[i].dono = Dono.EU
	return saiu


func por_a_dos_outros(i: int) -> void:
	lugares[i].dono = Dono.OUTRO


func completo(grupo: int) -> bool:
	return lugares.all(func(l: Dictionary) -> bool: return l.grupo != grupo or l.dono != Dono.VAGO)


func tudo() -> bool:
	return lugares.all(func(l: Dictionary) -> bool: return l.dono != Dono.VAGO)


func quanto() -> float:
	return lugares.filter(func(l: Dictionary) -> bool: return l.dono != Dono.VAGO).size() / float(lugares.size())


## O próximo lugar que alguém de outra sala ocupa, ou -1 se todos esperam a peça daqui. Primeiro respondem a quem já pôs
## a dele; depois abrem o grupo da vez, que só começa quando o anterior termina.
func dos_outros() -> int:
	for g in adiantam.size():
		if _quantas(g, Dono.EU) > 0 and not completo(g):
			return _vago(g)
	for g in adiantam.size():
		if not completo(g):
			return _vago(g) if _quantas(g, Dono.OUTRO) < adiantam[g] else -1
	return -1


func _quantas(grupo: int, de_quem: Dono) -> int:
	return lugares.filter(func(l: Dictionary) -> bool: return l.grupo == grupo and l.dono == de_quem).size()


func _vago(grupo: int) -> int:
	return lugares.find_custom(func(l: Dictionary) -> bool: return l.grupo == grupo and l.dono == Dono.VAGO and not l.oculto)


## A peça daqui que faz o pedido andar, para as dicas. Vazia se a vez é dos outros.
func falta_a_minha() -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	if tudo() or dos_outros() >= 0:
		return f
	for l: Dictionary in lugares:
		if l.dono == Dono.VAGO:
			f.append(l.p)
			return f
	return f


func guardar() -> Dictionary:
	return {"lugares": lugares, "adiantam": adiantam}


static func de(d: Dictionary) -> Pedido:
	if d.is_empty():
		return null
	var p := Pedido.new()
	p.lugares = d.lugares
	p.adiantam.assign(d.adiantam)
	return p


# ------------------------------------------------------------------ na tela

const MEIO := Vector2(270, 336)


## Onde fica cada lugar. O meio fica livre, porque é ali que a fresta se abre.
func onde(i: int) -> Vector2:
	var n := lugares.size()
	if n <= 6:
		var metade := floori(n / 2.0)
		var k := i - metade
		return MEIO + Vector2(k * 56.0 + 58.0 if k >= 0 else (k + 1) * 56.0 - 58.0, 0)
	var colunas := floori(n / 3.0)
	var c := i % colunas - floori(colunas / 2.0)
	return MEIO + Vector2(c * 26.0 + 44.0 if c >= 0 else (c + 1) * 26.0 - 44.0, (floori(i / float(colunas)) - 1) * 21.0)


func raio() -> float:
	return 22.0 if lugares.size() <= 6 else 9.5
