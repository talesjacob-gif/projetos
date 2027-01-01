class_name Capitulo2
extends RefCounted
## A tentativa nº 2. As quatro luzes agora são quatro pedidos, cada vez para mais gente. As formas são sorteadas.
## 1. Quatro iguais: ele põe a dele, e as outras chegam.
## 2. Uma sequência em que só falta a dele. É preciso perceber o padrão.
## 3. Uma conversa: eles pedem, ele responde; ele pede, eles respondem; eles pedem de novo.
## 4. Dezenas: ele põe uma, e chegam todas.

const MUITOS := 36
## O que ele pensa depois de cada luz. Só confirma o que o jogador acabou de fazer.
const ENTENDEU: Array[String] = ["Cada sala pôs uma. Deu quatro.", "Só faltava a minha.", "Eles pedem, eu respondo. Eu peço, eles respondem.", "Todo mundo pôs a sua."]

var acaso := RandomNumberGenerator.new()


func pedido(luz: int) -> Pedido:
	var p := _pecas()
	match luz:
		0:
			return Pedido.criar([[p[0], p[0], p[0], p[0]]], [0])
		1:
			var fila := _sequencia(p)
			return Pedido.criar([fila], [5], acaso.randi_range(3, 5))
		2:
			return Pedido.criar([[p[0], p[0]], [p[1], p[1]], [p[2], p[2]]], [1, 0, 1])
	var todas: Array = []
	for k in MUITOS:
		todas.append(p[k % 3])
	return Pedido.criar([todas], [0])


## Seis lugares: duas peças se alternando, três se repetindo ou uma só que vai girando.
func _sequencia(p: Array) -> Array:
	var fila: Array = []
	var tipo := acaso.randi_range(0, 2)
	var gira := acaso.randi_range(Regras.TRIANGULO, Regras.MEIA)
	for k in 6:
		fila.append([p[k % 2], p[k % 3], Vector2i(gira, k % 4)][tipo])
	return fila


## As cinco peças em ordem sorteada, em pé.
func _pecas() -> Array:
	var ordem: Array = range(Regras.PECAS)
	for k in range(ordem.size() - 1, 0, -1):
		var outro := acaso.randi_range(0, k)
		var guarda: int = ordem[k]
		ordem[k] = ordem[outro]
		ordem[outro] = guarda
	return ordem.map(func(id: int) -> Vector2i: return Vector2i(id, 0))
