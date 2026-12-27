class_name Conversa
extends RefCounted
## O que o depósito devolve, sem nada de tela. Cada sala tem a sua volta de esteira, e todas passam pelo
## mesmo depósito: o que uma deixa, outra pode pegar.

enum Etapa { NADA, RISCO, PAPEL, ECO, PEDIDO, TROCA, FIM }

const RETOS: Array[int] = [0, 0, 0, 0]

var etapa := Etapa.NADA


## Um papel da máquina de outra sala: as três primeiras luzes acesas e, na quarta, só o lado da cruz.
static func papel_de_fora(encaixes: Array[int], giros: Array[int] = RETOS) -> Dictionary:
	var m := Regras.metades(3, encaixes, giros)
	return {"encaixes": encaixes.duplicate(), "giros": giros.duplicate(), "outro": true,
		"luzes": [[true, true], [true, true], [true, true], [m[0], m[1]]]}


## A resposta copia a mesa que o jogador mandou e põe nela a peça que falta aqui. Mudou o papel, muda a resposta.
static func copiar(linha: Dictionary) -> Dictionary:
	var mesa: Array[int] = []
	mesa.assign(linha.encaixes)
	var giros: Array[int] = []
	giros.assign(linha.giros)
	var onde := mesa.find(Regras.VAZIO)
	mesa[onde if onde >= 0 else 2] = Regras.CRUZ
	# Quem respondeu não tem a redonda: ela vai desenhada vazia e não acende nada
	var de_verdade: Array[int] = []
	de_verdade.assign(mesa.map(func(id: int) -> int: return Regras.VAZIO if id == Regras.CIRCULO else id))
	var papel := papel_de_fora(de_verdade, giros)
	papel.encaixes = mesa
	papel["falta"] = Regras.CIRCULO
	return papel


## O pedido: tenho esta, quero aquela.
static func pedido() -> Dictionary:
	return {"pedido": [Regras.CRUZ, Regras.CIRCULO], "outro": true}
