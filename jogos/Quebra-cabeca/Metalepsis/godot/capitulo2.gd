class_name Capitulo2
extends RefCounted
## Da segunda tentativa até a primeira anotação do jogador. Todo dia é igual: quatro luzes, as mesmas regras e outras
## formas. A quarta sempre depende de outra pessoa. O que muda são as anotações de três presos, cada um na sua cor.

enum Hora { ACORDAR, UMA, DUAS, TRES, QUATRO }

const QUANDO: Array[String] = ["ao acordar", "na 1ª luz", "na 2ª luz", "na 3ª luz", "na 4ª luz"]
## O que se escreve em cada hora do dia: [quem, frase]. Os números das frases são as palavras de lingua.gd.
## O sentido vem do momento: uma luz acende e alguém anota "luz"; três acesas, e alguém anota "luz, luz, luz, falta";
## a quarta acende com ajuda, e alguém anota "juntos".
const DIAS: Array = [
	[[[0, [0]]], [[0, [1]]], [[1, [1, 1]]], [[1, [1, 1, 1, 3]]], [[2, [2]]]],
	[[[2, [0, 2]]], [[1, [0, 1]]], [[0, [2]], [1, [2]], [2, [2]]], [[1, [0, 3]]], [[0, [4]]]],
	[[[0, [0]], [1, [0]], [2, [0, 3]]], [[0, [4, 1]]], [[1, [2, 4]]], [[2, [4, 3]]], [[0, [0, 3]]]]]
## O que respondem quando o jogador escreve uma palavra: [quem, frase].
const RESPOSTAS: Array = [[0, [0]], [1, [1]], [2, [2]], [0, [0]], [1, [4]]]

const PISTAS_QUARTA: Array[String] = ["Falta a peça que eu não tenho.", "Alguém tem essa peça.", "Se eu deixar o meio vazio, alguém completa."]
## Uma lista para cada palavra que ele ainda não entendeu.
const PISTAS: Array = [
	["Apareceu quando eu achei que não estava sozinho.", "Um só, inteiro. Como uma pessoa.", "Tem alguém aí. Foi o que eu pensei."],
	["Apareceu na hora em que a luz acendeu.", "Duas acesas, dois símbolos. Três acesas, três.", "Meia-lua é a metade de uma luz."],
	["Eu conheço as duas peças.", "Um círculo dentro de um quadrado fechado.", "Alguém dentro de uma sala. Como eu."],
	["É o mesmo lugar vazio da quarta luz.", "Três luzes e um vazio. Deviam ser quatro.", "O vazio é a luz que falta."],
	["Apareceu quando a quarta luz acendeu.", "A quarta só acende com ajuda.", "Ninguém acende a quarta sozinho."]]
const PISTAS_LUZES: Array[String] = ["Quando acendo uma luz, alguém anota.", "As formas mudaram. As regras, não.", "Uma dentro da outra. A de fora, perto da alavanca."]
const PISTAS_ESCREVER: Array[String] = ["Eles anotam. Eu nunca anotei nada para eles.", "Três pessoas e um lugar vazio. Falta eu.", "Vou escrever: alguém. E depois: juntos."]
## O que ele pensa ao entender cada palavra.
const ENTENDEU: Array[String] = ["Alguém. Desde a primeira vez.", "Cada luz que acende, eles anotam.", "Alguém dentro de uma sala. Como eu.",
	"O lugar vazio quer dizer que falta.", "Ninguém acende a quarta sozinho. Juntos."]
const LEU_TUDO := "Eu li tudo. E nunca escrevi nada para eles."

var acaso := RandomNumberGenerator.new()
var execucao := 2
var marcas: Array = []
var fila: Array = []  # o que ainda vai aparecer na tela: {s: símbolo, quem, espera, comeco, frase, quando, fim}


func comecar() -> void:
	execucao = 2
	_sortear()


func nova_tentativa() -> void:
	execucao += 1
	_sortear()


## Depois do último dia, as anotações dele se repetem, com outras formas.
func dia() -> Array:
	return DIAS[mini(execucao - 2, DIAS.size() - 1)]


## Quem preenche o buraco hoje.
func quem_ajuda() -> int:
	return execucao % 3


func _sortear() -> void:
	fila = []
	var usadas: Array = Lingua.SIMBOLOS + Lingua.SENHA  # uma marca não pode ser uma palavra
	marcas = []
	for grupo: Array in [[2], [3], [3, 3], [0, 0]]:
		var m: Array = []
		for n: int in grupo:
			m.append(_figura(n, usadas))
			usadas.append(m[-1])
		marcas.append(m)


## Uma figura com as peças da mesa; com n = 0, a do meio é a que não existe aqui. Com três, a de fora é quadrada ou
## redonda: nas outras o miolo fica pequeno demais.
func _figura(n: int, menos: Array) -> Array[Vector2i]:
	while true:
		var ordem := range(Regras.PECAS)
		for k in range(ordem.size() - 1, 0, -1):
			var outro := acaso.randi_range(0, k)
			var guarda: int = ordem[k]
			ordem[k] = ordem[outro]
			ordem[outro] = guarda
		if n != 2 and not (ordem[0] in [Regras.QUADRADO, Regras.CIRCULO]):
			continue
		var f: Array[Vector2i] = []
		for k in (3 if n == 0 else n):
			var id: int = Regras.ESTRELA if n == 0 and k == 1 else ordem[k]
			f.append(Vector2i(id, acaso.randi_range(0, 3) if Regras.gira(id) else 0))
		if not menos.has(f):
			return f
	return []


## Chegou uma hora do dia: quem está nas outras salas anota.
func chegou(hora: Hora) -> void:
	for nota: Array in dia()[hora]:
		_falar(nota[0], nota[1], QUANDO[hora])


## O jogador escreveu uma figura. Se for uma palavra, alguém responde; se só estiver virada, alguém a escreve direito.
func reagir(f: Array[Vector2i]) -> bool:
	var p := Lingua.qual(f)
	if p >= 0:
		_falar(RESPOSTAS[p][0], RESPOSTAS[p][1], "")
		return true
	p = Lingua.quase(f)
	if p >= 0 and not marcas.any(func(m: Array) -> bool: return m.has(f)):
		_falar(RESPOSTAS[p][0], [p], "")
		return true
	return false


## Sem `quando`, é só uma resposta: não vai para o papel.
func _falar(quem: int, frase: Array, quando: String) -> void:
	for k in frase.size():
		fila.append({"s": frase[k], "quem": quem, "espera": (0.75 if k > 0 else (1.3 if not fila.is_empty() else 1.8)), "comeco": k == 0, "frase": frase, "quando": quando, "fim": k == frase.size() - 1})


func guardar() -> Dictionary:
	return {"acaso": acaso.state, "execucao": execucao, "marcas": marcas, "fila": fila}


func restaurar(d: Dictionary) -> void:
	acaso.state = d.acaso
	execucao = d.execucao
	marcas = d.marcas
	fila = d.fila
