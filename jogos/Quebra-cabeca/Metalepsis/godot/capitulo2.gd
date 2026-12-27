class_name Capitulo2
extends RefCounted
## Da segunda tentativa até a Terra. Todo dia é igual: quatro luzes, as mesmas regras e outras formas. A quarta sempre
## depende de outra pessoa. O que muda é a conversa: a cada dia os presos dizem algo novo, e só o jogador evolui.

enum Hora { ACORDAR, UMA, DUAS, TRES, QUATRO, RESPOSTA }

const QUANDO: Array[String] = ["ao acordar", "depois da 1ª luz", "depois da 2ª luz", "depois da 3ª luz", "com as quatro acesas", "em resposta a mim"]
## Quem está do outro lado e o que diz em cada hora do dia. Os números são as palavras de lingua.gd.
const DIAS: Array = [
	[0, [[0], [2], [2, 2], [0, 1], [2, 2, 2, 2]]],
	[1, [[0, 1], [2, 1], [0, 3], [3], [3, 3]]],
	[0, [[0], [4], [1, 4], [5], [3, 5]]],
	[2, [[0], [6, 2], [0, 6, 0], [0, 0, 8], [5, 7]]],
	[0, [[0, 3], [5, 6, 7], [6, 7], [3, 6], [5, 6, 7]]],
	[1, [[0, 0], [5, 7, 8], [0, 0, 8], [7, 8], [5, 7, 8]]]]
const REPETE_DESDE := 3  # depois do último, a conversa volta para cá
## O que cada um responde quando o jogador escreve uma palavra. Um sabe o começo da senha, outro sabe o fim.
const RESPOSTAS: Array = [
	[[0], [0, 1], [2, 2], [0, 3], [1, 4], [5, 6, 7], [6, 7], [6, 7], [0, 8]],
	[[0], [3], [2, 1], [3, 5], [5], [5, 7, 8], [6, 2], [7, 8], [7, 8]],
	[[0, 0], [1], [6, 2], [3, 8], [4], [8, 5], [0, 6, 0], [5, 7], [0, 0, 8]]]

const PISTAS_QUARTA: Array[String] = ["Falta a peça que eu não tenho.", "Alguém tem essa peça.", "Se eu deixar o meio vazio, alguém completa."]
## As pistas da conversa seguem quantos grupos de três ele já entendeu.
const PISTAS: Array = [
	["Os símbolos se repetem.", "No papel dá para comparar quando cada um aparece.", "Meia-lua é a metade de uma luz."],
	["Um símbolo dentro do outro muda o sentido.", "Alguém dentro da sala. O que é isso?", "O de fora é o lugar. O de dentro é o que está nele."],
	["Eu também posso escrever para eles.", "E se eu perguntar pela saída?", "Cada um sabe um pedaço da saída."],
	["Cada um sabe um pedaço da saída.", "O fim de um pedaço é o começo do outro.", "São três palavras seguidas, na ordem."]]
const RUMO: Array[String] = ["Eles repetem símbolos. Vou comparar no papel.", "Um símbolo dentro do outro vira outra palavra.",
	"Eu também posso perguntar.", "Eu sei ler. Falta juntar os pedaços."]

var acaso := RandomNumberGenerator.new()
var execucao := 2
var marcas: Array = []
var fila: Array = []  # o que ainda vai aparecer na tela: {s: símbolo, espera, comeco, frase, quando}


func comecar() -> void:
	execucao = 2
	_sortear()


func nova_tentativa() -> void:
	execucao += 1
	_sortear()


func dia() -> Array:
	var d := execucao - 2
	return DIAS[d if d < DIAS.size() else REPETE_DESDE + (d - DIAS.size()) % (DIAS.size() - REPETE_DESDE)]


func quem() -> int:
	return dia()[0]


func _sortear() -> void:
	fila = []
	var usadas: Array = Lingua.SIMBOLOS.duplicate()  # uma marca não pode ser uma palavra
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


## Chegou uma hora do dia: a pessoa do outro lado tem algo a dizer.
func chegou(hora: Hora) -> void:
	_falar(dia()[1][hora], QUANDO[hora])


## O jogador escreveu uma figura. Se for uma palavra, alguém responde; se só estiver virada, alguém a escreve direito.
func reagir(f: Array[Vector2i]) -> bool:
	var p := Lingua.qual(f)
	if p >= 0:
		_falar(RESPOSTAS[quem()][p], QUANDO[Hora.RESPOSTA])
		return true
	p = Lingua.quase(f)
	if p >= 0 and not marcas.any(func(m: Array) -> bool: return m.has(f)):
		_falar([p], QUANDO[Hora.RESPOSTA])
		return true
	return false


func _falar(frase: Array, quando: String) -> void:
	for k in frase.size():
		fila.append({"s": frase[k], "espera": 2.0 if k == 0 else 0.75, "comeco": k == 0, "frase": frase, "quando": quando, "fim": k == frase.size() - 1})


func guardar() -> Dictionary:
	return {"acaso": acaso.state, "execucao": execucao, "marcas": marcas, "fila": fila}


func restaurar(d: Dictionary) -> void:
	acaso.state = d.acaso
	execucao = d.execucao
	marcas = d.marcas
	fila = d.fila
