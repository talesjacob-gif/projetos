class_name Conversa
extends RefCounted
## Quem mais escreve na tela durante a primeira tentativa. Todas as salas usam a mesma, e nenhuma sabe disso.
## Aqui só se decide o que o outro faz; quando e como isso aparece está em jogo.gd.

enum Etapa { SOZINHO, COMPLETOU, FIM }

## Rastros de quem está ocupado com os próprios problemas. São palavras de verdade (ver lingua.gd), ainda sem sentido.
const ALHEIOS: Array = [[Vector2i(Regras.CIRCULO, 0)], [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0)], [Vector2i(Regras.MEIA, 1)]]
const INTRUSO: Array[Vector2i] = [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0)]

var etapa := Etapa.SOZINHO
var intrometeu := false  # já escreveu entre duas tentativas do jogador
var alheios := 0


static func figura_de(lista: Array) -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	f.assign(lista)
	return f


static func lista_de(frases: Array) -> Array[String]:
	var l: Array[String] = []
	l.assign(frases)
	return l


## Na primeira vez que o jogador faz as duas da terceira luz em ordem, outra pessoa escreve no mesmo instante.
func vai_intrometer(antes: Array[Vector2i], agora: Array[Vector2i]) -> bool:
	return not intrometeu and Regras.completa(Regras.DA_PRIMEIRA_TENTATIVA, 2, antes, agora)
