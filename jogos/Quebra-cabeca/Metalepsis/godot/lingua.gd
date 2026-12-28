class_name Lingua
extends RefCounted
## As anotações dos presos e o que o jogador já entendeu delas.
## A tela só mostra símbolos. No papel, cada preso tem uma página, e decifrar é completar a frase que ele escreveu:
## três opções por símbolo, com resposta na hora.

const ALGUEM := 0
const LUZ := 1
const PRESO := 2
const FALTA := 3
const JUNTOS := 4
const PALAVRAS: Array[String] = ["alguém", "luz", "preso", "falta", "juntos"]
const SIMBOLOS: Array = [
	[Vector2i(Regras.CIRCULO, 0)],
	[Vector2i(Regras.MEIA, 1)],
	[Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0)],
	[Vector2i(Regras.BURACO, 0)],  # o lugar vazio que ele já conhece da quarta luz
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.QUADRADO, 0)]]
const OPCOES: Array = [["sol", "alguém", "nada"], ["lua", "porta", "luz"], ["preso", "janela", "olho"], ["silêncio", "falta", "fim"], ["caixa", "roda", "juntos"]]
## A primeira anotação dele: "alguém, juntos".
const PRIMEIRA_DELE: Array[int] = [ALGUEM, JUNTOS]
## "Ver mundo juntos": abre a tela em qualquer tentativa, até na primeira. Ninguém ensina isso no capítulo 2.
const SENHA: Array = [
	[Vector2i(Regras.GOTA, 1), Vector2i(Regras.CIRCULO, 0)],
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.GOTA, 0)],
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.QUADRADO, 0)]]
const POR_PAGINA := 4

var notas: Array = []  # {quem, frase, quando, dia}, na ordem em que apareceram
var vistos: Array[int] = []
var riscadas: Dictionary = {}  # símbolo -> opções que ele já viu que não servem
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


## Guarda a frase na página de quem escreveu. A mesma frase não entra duas vezes. Devolve se havia algo a ler nela.
func anotar(quem: int, frase: Array, quando: String, dia: int) -> bool:
	for s: int in frase:
		if not vistos.has(s):
			vistos.append(s)
	if not pagina(quem).any(func(n: Dictionary) -> bool: return n.frase == frase):
		notas.append({"quem": quem, "frase": frase.duplicate(), "quando": quando, "dia": dia})
		if pagina(quem).size() > POR_PAGINA:
			_abrir_espaco(quem)
	return frase.any(func(s: int) -> bool: return not certas.has(s))


func pagina(quem: int) -> Array:
	return notas.filter(func(n: Dictionary) -> bool: return n.quem == quem)


## Sai a mais antiga que ele já leu inteira. Se não houver, a mais antiga cujos símbolos ainda aparecem em outra frase.
func _abrir_espaco(quem: int) -> void:
	var antigas := pagina(quem).slice(0, -1)
	for n: Dictionary in antigas:
		if n.frase.all(func(s: int) -> bool: return certas.has(s)):
			notas.erase(n)
			return
	for n: Dictionary in antigas:
		if n.frase.all(func(s: int) -> bool: return certas.has(s) or notas.any(func(o: Dictionary) -> bool: return o != n and o.frase.has(s))):
			notas.erase(n)
			return
	notas.erase(antigas[0])


## O primeiro símbolo visto que ele ainda não entende, ou -1.
func por_ler() -> int:
	for s in vistos:
		if not certas.has(s):
			return s
	return -1


## O primeiro símbolo por ler na página de alguém, ou -1.
func lacuna(quem: int) -> int:
	for n: Dictionary in pagina(quem):
		for s: int in n.frase:
			if not certas.has(s):
				return s
	return -1


func sabe_tudo() -> bool:
	return certas.size() == PALAVRAS.size()


## Escolhe uma das três opções. A certa fica escrita em todas as anotações; a errada é riscada.
func escolher(simbolo: int, opcao: int) -> bool:
	if certas.has(simbolo):
		return false
	if OPCOES[simbolo][opcao] == PALAVRAS[simbolo]:
		certas.append(simbolo)
		return true
	var r: Array = riscadas.get_or_add(simbolo, [])
	if not r.has(opcao):
		r.append(opcao)
	return false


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
	return {"notas": notas, "vistos": vistos, "riscadas": riscadas, "certas": certas}


func restaurar(d: Dictionary) -> void:
	notas = d.notas
	vistos.assign(d.vistos)
	riscadas = d.riscadas
	certas.assign(d.certas)
