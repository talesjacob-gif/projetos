class_name Regras
extends RefCounted
## As regras das quatro luzes, sem nada de tela.
## Cada tentativa vira uma figura: as peças entram uma dentro da outra, na ordem em que a corrente passa por elas,
## e a de fora gira as de dentro. As luzes não olham a mesa: olham o que foi escrito na memória da tela.

const VAZIO := -1
const TRIANGULO := 0
const GOTA := 1
const MEIA := 2
const QUADRADO := 3
const CIRCULO := 4
const CRUZ := 5  # não existe nesta sala
const PECAS := 5  # as que existem aqui
const TIPOS := 6

## Uma figura é uma lista de Vector2i(peça, quartos de volta), de fora para dentro.
const PRIMEIRA: Array[Vector2i] = [Vector2i(QUADRADO, 0), Vector2i(TRIANGULO, 1)]
const SEGUNDA: Array[Vector2i] = [Vector2i(GOTA, 1), Vector2i(QUADRADO, 0), Vector2i(TRIANGULO, 2)]
const TERCEIRA_ANTES: Array[Vector2i] = [Vector2i(CIRCULO, 0), Vector2i(GOTA, 2), Vector2i(QUADRADO, 0)]
const TERCEIRA_AGORA: Array[Vector2i] = [Vector2i(QUADRADO, 0), Vector2i(GOTA, 3), Vector2i(CIRCULO, 0)]
const QUARTA_DAQUI: Array[Vector2i] = [Vector2i(CIRCULO, 0), Vector2i(TRIANGULO, 3), Vector2i(MEIA, 1)]
const QUARTA_DE_LA: Array[Vector2i] = [Vector2i(GOTA, 0), Vector2i(CRUZ, 0)]


static func gira(id: int) -> bool:
	return id <= MEIA


## A corrente sai da alavanca, à direita: a peça mais perto dela fica por fora.
static func figura(encaixes: Array[int], giros: Array[int]) -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	var volta := 0
	for k in range(encaixes.size() - 1, -1, -1):
		var id := encaixes[k]
		if id == VAZIO:
			continue
		if gira(id):
			volta += giros[id]
		f.append(Vector2i(id, volta % 4 if gira(id) else 0))
	return f


## Quais metades da luz acendem quando `agora` é escrita logo depois de `antes`.
static func metades(luz: int, antes: Array[Vector2i], agora: Array[Vector2i]) -> Array[bool]:
	match luz:
		0:
			return _fora_e_dentro(agora, PRIMEIRA)
		1:
			return _fora_e_dentro(agora, SEGUNDA)
		2:
			return [antes == TERCEIRA_ANTES, agora == TERCEIRA_AGORA]
		_:
			return [antes == QUARTA_DAQUI, agora == QUARTA_DE_LA]


static func _fora_e_dentro(f: Array[Vector2i], certa: Array[Vector2i]) -> Array[bool]:
	if f.is_empty():
		return [false, false]
	return [f[0] == certa[0], f.slice(1) == certa.slice(1)]


static func completa(luz: int, antes: Array[Vector2i], agora: Array[Vector2i]) -> bool:
	var m := metades(luz, antes, agora)
	return m[0] and m[1]
