class_name Conversa
extends RefCounted
## Quem mais escreve na memória. Todas as salas usam a mesma, e nenhuma sabe disso.
## Aqui só se decide o que o outro escreve; quando e como isso aparece está em jogo.gd.

enum Etapa { SOZINHO, ECO, PERGUNTA, CONTATO, FIM }

## Rastros de quem está ocupado com os próprios problemas. Nenhum serve às luzes daqui.
const ALHEIOS: Array = [
	[Vector2i(Regras.GOTA, 0), Vector2i(Regras.CRUZ, 0)],
	[Vector2i(Regras.TRIANGULO, 2), Vector2i(Regras.CRUZ, 0)],
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.MEIA, 0), Vector2i(Regras.CRUZ, 0)],
	[Vector2i(Regras.MEIA, 2), Vector2i(Regras.CIRCULO, 0)]]
const INTRUSO: Array[Vector2i] = [Vector2i(Regras.TRIANGULO, 0), Vector2i(Regras.CRUZ, 0)]
const PERGUNTA: Array[Vector2i] = [Vector2i(Regras.MEIA, 0), Vector2i(Regras.CIRCULO, 0)]
const COPIAS_ANTES_DE_PERGUNTAR := 2

var etapa := Etapa.SOZINHO
var intrometeu := false  # já escreveu entre duas tentativas do jogador
var copias := 0
var alheios := 0


static func figura_de(lista: Array) -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	f.assign(lista)
	return f


## Na primeira vez que o jogador faz as duas da terceira luz em ordem, outra pessoa escreve no mesmo instante.
func vai_intrometer(antes: Array[Vector2i], agora: Array[Vector2i]) -> bool:
	return not intrometeu and Regras.completa(2, antes, agora)


## O que o outro escreve depois de uma tentativa do jogador, ou vazio se ele não reage.
func reagir(figura: Array[Vector2i], na_quarta: bool) -> Array[Vector2i]:
	var nada: Array[Vector2i] = []
	if etapa == Etapa.SOZINHO and intrometeu:
		etapa = Etapa.ECO
	match etapa:
		Etapa.ECO:
			if figura.is_empty():
				return nada
			if na_quarta:
				copias += 1
			return figura
		Etapa.PERGUNTA:
			if figura == PERGUNTA:
				etapa = Etapa.CONTATO
			return PERGUNTA
		Etapa.CONTATO:
			return Regras.QUARTA_DE_LA
	return nada


## Depois de imitar algumas vezes, ele escreve uma figura dele e espera ser imitado.
func quer_perguntar() -> bool:
	return etapa == Etapa.ECO and copias >= COPIAS_ANTES_DE_PERGUNTAR
