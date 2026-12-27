class_name Regras
extends RefCounted
## As regras das quatro luzes, sem nada de tela.
## Cada tentativa vira uma figura: as peças entram uma dentro da outra, na ordem em que a corrente passa por elas,
## e girar a de fora gira junto as de dentro, ali mesmo na mesa. As luzes não olham a mesa: olham o que foi escrito na memória da tela.

const VAZIO := -1
const TRIANGULO := 0
const GOTA := 1
const MEIA := 2
const QUADRADO := 3
const CIRCULO := 4
const CRUZ := 5  # não existe nesta sala
const PECAS := 5  # as que existem aqui
const TIPOS := 6
const BURACO := 6  # encaixe vazio entre duas peças: na figura, um lugar por preencher

## Uma figura é uma lista de Vector2i(peça, quartos de volta), de fora para dentro.
const PRIMEIRA: Array[Vector2i] = [Vector2i(QUADRADO, 0), Vector2i(TRIANGULO, 1)]
const SEGUNDA: Array[Vector2i] = [Vector2i(GOTA, 1), Vector2i(QUADRADO, 0), Vector2i(TRIANGULO, 2)]
const TERCEIRA_ANTES: Array[Vector2i] = [Vector2i(CIRCULO, 0), Vector2i(GOTA, 2), Vector2i(QUADRADO, 0)]
const TERCEIRA_AGORA: Array[Vector2i] = [Vector2i(QUADRADO, 0), Vector2i(GOTA, 3), Vector2i(CIRCULO, 0)]
const QUARTA_DAQUI: Array[Vector2i] = [Vector2i(CIRCULO, 0), Vector2i(QUADRADO, 0), Vector2i(MEIA, 1)]
const QUARTA_DE_LA: Array[Vector2i] = [Vector2i(GOTA, 0), Vector2i(CRUZ, 0)]


static func gira(id: int) -> bool:
	return id <= MEIA


## A corrente sai da alavanca, à direita: a peça mais perto dela fica por fora. A figura é o que se vê na mesa.
static func figura(encaixes: Array[int], giros: Array[int]) -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	for k in range(encaixes.size() - 1, -1, -1):
		var id := encaixes[k]
		if id != VAZIO:
			f.append(Vector2i(id, giros[id] if gira(id) else 0))
		elif k == 1 and encaixes[0] != VAZIO and encaixes[2] != VAZIO:
			f.append(Vector2i(BURACO, 0))
	return f


## Quem gira quando se toca numa peça: ela e, se estiver na mesa, todas as que ficam dentro dela.
static func giram_juntas(id: int, encaixes: Array[int]) -> Array[int]:
	var juntas: Array[int] = [id]
	for k in range(encaixes.find(id) - 1, -1, -1):
		if encaixes[k] != VAZIO:
			juntas.append(encaixes[k])
	return juntas


## Quais metades da luz acendem quando `agora` é escrita logo depois de `antes`.
static func metades(luz: int, antes: Array[Vector2i], agora: Array[Vector2i]) -> Array[bool]:
	match luz:
		0:
			return fora_e_dentro(agora, PRIMEIRA)
		1:
			return fora_e_dentro(agora, SEGUNDA)
		2:
			return [antes == TERCEIRA_ANTES, agora == TERCEIRA_AGORA]
		_:
			return [antes == QUARTA_DAQUI, agora == QUARTA_DE_LA]


static func fora_e_dentro(f: Array[Vector2i], certa: Array[Vector2i]) -> Array[bool]:
	if f.is_empty():
		return [false, false]
	return [f[0] == certa[0], f.slice(1) == certa.slice(1)]


static func completa(luz: int, antes: Array[Vector2i], agora: Array[Vector2i]) -> bool:
	var m := metades(luz, antes, agora)
	return m[0] and m[1]


## Como montar uma figura: {encaixes, giros}. A de fora vai no encaixe mais perto da alavanca.
static func mesa_de(f: Array[Vector2i]) -> Dictionary:
	var encaixes: Array[int] = [VAZIO, VAZIO, VAZIO]
	var giros: Array[int] = [0, 0, 0, 0, 0, 0]
	for k in f.size():
		if f[k].x == BURACO:
			continue
		encaixes[2 - k] = f[k].x
		giros[f[k].x] = f[k].y
	return {"encaixes": encaixes, "giros": giros}
