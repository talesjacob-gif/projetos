class_name Lingua
extends RefCounted
## A língua dos presos e o que o jogador já entendeu dela.
## Cada peça tem um sentido, e uma dentro da outra vira outra palavra. A tela só mostra símbolos: o significado
## é o jogador quem escolhe, no papel, e ele só se confirma de três em três.

const PRESO := 3
const SAIDA := 5
const VER := 6
const PALAVRAS: Array[String] = ["alguém", "sala", "luz", "preso", "caminho", "saída", "ver", "mundo", "juntos"]
const SIMBOLOS: Array = [
	[Vector2i(Regras.CIRCULO, 0)],
	[Vector2i(Regras.QUADRADO, 0)],
	[Vector2i(Regras.MEIA, 1)],
	[Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0)],
	[Vector2i(Regras.TRIANGULO, 1)],
	[Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.TRIANGULO, 1)],
	[Vector2i(Regras.GOTA, 1), Vector2i(Regras.CIRCULO, 0)],
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.GOTA, 0)],
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.QUADRADO, 0)]]
## "Ver mundo juntos": abre a tela em qualquer tentativa, até na primeira.
const SENHA: Array[int] = [6, 7, 8]
const OPCOES: Array[int] = [0, 4, 8, 2, 7, 3, 5, 1, 6]  # em ordem alfabética, para a ordem não entregar nada
const GRUPO := 3
const GUARDA := 4  # quantas aparições de cada símbolo cabem no papel

var ordem: Array[int] = []  # os símbolos vistos, na ordem em que apareceram
var vistas: Dictionary = {}  # símbolo -> [{frase, quando, dia}]
var palpites: Dictionary = {}  # símbolo -> palavra escolhida
var certas: Array[int] = []


## Que palavra é esta figura, ou -1.
static func qual(f: Array) -> int:
	for k in SIMBOLOS.size():
		if f == SIMBOLOS[k]:
			return k
	return -1


## A palavra com as mesmas peças, mas viradas de outro jeito, ou -1.
static func quase(f: Array) -> int:
	for k in SIMBOLOS.size():
		if f.size() == SIMBOLOS[k].size() and range(f.size()).all(func(i: int) -> bool: return f[i].x == SIMBOLOS[k][i].x):
			return k
	return -1


## Guarda onde cada símbolo apareceu. Devolve se algum deles já tinha aparecido em outra frase.
func anotar(frase: Array, quando: String, dia: int) -> bool:
	var repetiu := false
	var ja: Array = []
	for s: int in frase:
		if ja.has(s):
			continue
		ja.append(s)
		if not ordem.has(s):
			ordem.append(s)
			vistas[s] = []
		if vistas[s].any(func(v: Dictionary) -> bool: return v.frase == frase and v.quando == quando):
			continue
		repetiu = repetiu or not vistas[s].is_empty()
		vistas[s].append({"frase": frase.duplicate(), "quando": quando, "dia": dia})
		if vistas[s].size() > GUARDA:
			vistas[s].remove_at(1)  # a primeira aparição e as mais novas ficam
	return repetiu


## As palavras que ele pode escolher. As três últimas só entram quando um dos símbolos delas aparece.
func opcoes() -> Array[int]:
	var todas := ordem.any(func(s: int) -> bool: return s >= VER)
	return OPCOES.filter(func(p: int) -> bool: return todas or p < VER)


## Escolhe o significado de um símbolo. Com três certos, os três ficam escritos para sempre: devolve verdadeiro.
func palpitar(simbolo: int, palavra: int) -> bool:
	if certas.has(simbolo) or certas.has(palavra):
		return false
	if palpites.get(simbolo, -1) == palavra:
		palpites.erase(simbolo)
		return false
	for outro: int in palpites.keys():
		if palpites[outro] == palavra:
			palpites.erase(outro)
	palpites[simbolo] = palavra
	var bons: Array[int] = []
	for s: int in palpites:
		if palpites[s] == s:
			bons.append(s)
	if bons.size() < GRUPO:
		return false
	for s in bons:
		palpites.erase(s)
		certas.append(s)
	return true


## A frase em palavras, com reticências no que ele ainda não entende, ou vazio se não entende nada.
func ler(frase: Array) -> String:
	if not frase.any(func(s: int) -> bool: return certas.has(s)):
		return ""
	var partes := PackedStringArray()
	for s: int in frase:
		partes.append(PALAVRAS[s] if certas.has(s) else "...")
	var texto := ", ".join(partes)
	return texto.left(1).to_upper() + texto.substr(1) + ("" if texto.ends_with(".") else ".")


func guardar() -> Dictionary:
	return {"ordem": ordem, "vistas": vistas, "palpites": palpites, "certas": certas}


func restaurar(d: Dictionary) -> void:
	ordem.assign(d.ordem)
	vistas = d.vistas
	palpites = d.palpites
	certas.assign(d.certas)
