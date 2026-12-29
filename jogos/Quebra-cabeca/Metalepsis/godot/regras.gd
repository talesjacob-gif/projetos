class_name Regras
extends RefCounted
## As regras das luzes do capítulo 1, sem nada de tela.
## Cada tentativa vira uma figura: cada encaixe tem um tamanho, e as peças aparecem uma dentro da outra, no tamanho do
## encaixe em que estão. Girar a de fora gira junto as de dentro, ali mesmo na mesa.

const VAZIO := -1
const TRIANGULO := 0
const GOTA := 1
const MEIA := 2
const QUADRADO := 3
const CIRCULO := 4
const PECAS := 5  # toda sala tem as mesmas, uma de cada

## Uma figura é uma lista de Vector2i(peça, quartos de volta), do tamanho grande para o pequeno. VAZIO guarda o lugar de
## um encaixe sem peça.
const PRIMEIRA: Array[Vector2i] = [Vector2i(QUADRADO, 0), Vector2i(TRIANGULO, 1)]
const SEGUNDA: Array[Vector2i] = [Vector2i(GOTA, 1), Vector2i(QUADRADO, 0), Vector2i(TRIANGULO, 2)]
const TERCEIRA_ANTES: Array[Vector2i] = [Vector2i(CIRCULO, 0), Vector2i(GOTA, 2), Vector2i(QUADRADO, 0)]
const TERCEIRA_AGORA: Array[Vector2i] = [Vector2i(QUADRADO, 0), Vector2i(GOTA, 3), Vector2i(CIRCULO, 0)]
## As marcas das três primeiras luzes. A terceira pede duas figuras em sequência. A quarta é um pedido (pedido.gd).
const DA_PRIMEIRA_TENTATIVA: Array = [[PRIMEIRA], [SEGUNDA], [TERCEIRA_ANTES, TERCEIRA_AGORA]]


static func gira(id: int) -> bool:
	return id >= 0 and id <= MEIA


static func figura_de(lista: Array) -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	f.assign(lista)
	return f


## O encaixe perto da alavanca é o grande, o do meio é o médio e o da ponta é o pequeno. A figura é o que se vê na mesa.
static func figura(encaixes: Array[int], giros: Array[int]) -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	for k in range(encaixes.size() - 1, -1, -1):
		var id := encaixes[k]
		f.append(Vector2i(id, giros[id] if gira(id) else 0))
	while not f.is_empty() and f[-1].x == VAZIO:
		f.pop_back()
	return f


## A única peça da figura, em qualquer tamanho, ou um Vector2i(VAZIO, 0) se houver mais de uma ou nenhuma.
static func peca_sozinha(f: Array[Vector2i]) -> Vector2i:
	var tem := f.filter(func(p: Vector2i) -> bool: return p.x != VAZIO)
	return tem[0] if tem.size() == 1 else Vector2i(VAZIO, 0)


## Quem gira quando se toca numa peça: ela e, se estiver na mesa, todas as que ficam dentro dela.
static func giram_juntas(id: int, encaixes: Array[int]) -> Array[int]:
	var juntas: Array[int] = [id]
	for k in range(encaixes.find(id) - 1, -1, -1):
		if encaixes[k] != VAZIO:
			juntas.append(encaixes[k])
	return juntas


## Quais metades da luz acendem com esta figura. Na terceira, a segunda figura só vale depois da primeira.
static func metades(luz: int, fez_a_primeira: bool, agora: Array[Vector2i]) -> Array[bool]:
	var m: Array = DA_PRIMEIRA_TENTATIVA[luz]
	if luz < 2:
		if agora.is_empty():
			return [false, false]
		return [agora[0] == m[0][0], agora.slice(1) == m[0].slice(1)]
	return [agora == m[0] or (fez_a_primeira and agora == m[1]), agora == m[1]]


static func completa(luz: int, fez_a_primeira: bool, agora: Array[Vector2i]) -> bool:
	var m := metades(luz, fez_a_primeira, agora)
	return m[0] and m[1]


## A figura que ajuda agora na luz da vez: na terceira, a segunda vem depois da primeira.
static func falta_escrever(luz: int, fez_a_primeira: bool) -> Array[Vector2i]:
	var m: Array = DA_PRIMEIRA_TENTATIVA[luz]
	return figura_de(m[1] if m.size() == 2 and fez_a_primeira else m[0])


## Como montar uma figura: {encaixes, giros}.
static func mesa_de(f: Array) -> Dictionary:
	var encaixes: Array[int] = [VAZIO, VAZIO, VAZIO]
	var giros: Array[int] = [0, 0, 0, 0, 0]
	for k in f.size():
		if f[k].x != VAZIO:
			encaixes[2 - k] = f[k].x
			giros[f[k].x] = f[k].y
	return {"encaixes": encaixes, "giros": giros}


## O próximo gesto para a mesa virar `f`, começando pelo encaixe grande: {encaixe, peca, giro} ou {} se já está pronta.
## `peca` VAZIO quer dizer que ali não vai nada.
static func proximo_gesto(f: Array[Vector2i], encaixes: Array[int], giros: Array[int]) -> Dictionary:
	for k in range(2, -1, -1):
		var quer := f[2 - k] if 2 - k < f.size() else Vector2i(VAZIO, 0)
		if encaixes[k] != quer.x or (gira(quer.x) and giros[quer.x] != quer.y):
			return {"encaixe": k, "peca": quer.x, "giro": quer.y}
	return {}
