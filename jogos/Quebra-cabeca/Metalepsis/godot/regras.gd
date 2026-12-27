class_name Regras
extends RefCounted
## As regras das quatro luzes, sem nada de tela. Cada luz tem duas metades e só trava quando
## as duas acendem no mesmo instante.

const VAZIO := -1
const TRIANGULO := 0
const QUADRADO := 1
const CIRCULO := 2
const CRUZ := 3  # não existe nesta sala


## Diz quais metades da luz acendem com as peças que estão nos três encaixes.
## `giros` guarda os quartos de volta de cada peça: 0 aponta para cima, 1 para a direita.
static func metades(luz: int, encaixes: Array[int], giros: Array[int]) -> Array[bool]:
	var tem_triangulo := encaixes.has(TRIANGULO)
	match luz:
		0:
			var certo := tem_triangulo and giros[TRIANGULO] == 0
			return [certo, certo]
		1:
			return [tem_triangulo and giros[TRIANGULO] == 1, encaixes.has(QUADRADO)]
		2:
			return [vizinhos(encaixes, QUADRADO, CIRCULO), not tem_triangulo]
		_:
			return [encaixes.has(CIRCULO), encaixes.has(CRUZ)]


static func vizinhos(encaixes: Array[int], a: int, b: int) -> bool:
	var i := encaixes.find(a)
	var j := encaixes.find(b)
	return i >= 0 and j >= 0 and absi(i - j) == 1


static func completa(luz: int, encaixes: Array[int], giros: Array[int]) -> bool:
	var m := metades(luz, encaixes, giros)
	return m[0] and m[1]
