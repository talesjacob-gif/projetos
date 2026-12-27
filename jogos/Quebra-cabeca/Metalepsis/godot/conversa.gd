class_name Conversa
extends RefCounted
## A língua das batidas, sem nada de tela. Uma batida é um instante; um grupo é a lista desses instantes,
## em segundos, contados a partir da primeira.

enum Etapa { ESTALO, IMITA, VARIA, PROPOE, ENTENDEU }

const CHAMADO: Array[float] = [0.0, 0.34, 1.05]  # duas e uma: a assinatura de quem está do outro lado
const SILENCIO := 1.15  # depois disso, o grupo acabou
const MAXIMO := 10
const LONGA := 0.58
const RESPOSTA := 4  # o que vem depois de uma, duas, três
const IMITACOES_MAXIMAS := 4

var etapa := Etapa.ESTALO
var ouvidos: Array[String] = []  # ritmos diferentes que o jogador já bateu


## O ritmo sem os tempos exatos: ".." é um intervalo curto, "._." um longo.
static func ritmo(grupo: Array[float]) -> String:
	var s := "."
	for i in range(1, grupo.size()):
		s += ("_." if grupo[i] - grupo[i - 1] > LONGA else ".")
	return s


## Responde a um grupo e avança a conversa. Devolve as batidas de volta e o que aconteceu.
func responder(grupo: Array[float]) -> Dictionary:
	match etapa:
		Etapa.ESTALO:  # ainda parece defeito do cano
			return {"fala": [0.0] as Array[float], "caso": "estalo"}
		Etapa.IMITA:
			var novo := not ouvidos.has(ritmo(grupo))
			var primeira := ouvidos.is_empty()
			ouvidos.append(ritmo(grupo))
			if ouvidos.size() >= IMITACOES_MAXIMAS or (novo and not primeira) or grupo_igual_ao_chamado(grupo):
				etapa = Etapa.VARIA
			return {"fala": grupo.duplicate(), "caso": "igual" if primeira else ("mudou" if novo else "de_novo")}
		Etapa.VARIA:
			etapa = Etapa.PROPOE
			var fala := grupo.duplicate()
			fala.append(fala[-1] + 0.8)
			return {"fala": fala, "caso": "a_mais"}
		Etapa.PROPOE:
			# Quem recita a conta inteira (1 + 2 + 3 + 4) também entendeu
			if grupo.size() == RESPOSTA or grupo.size() == MAXIMO:
				etapa = Etapa.ENTENDEU
				return {"fala": seguidas(RESPOSTA + 1), "caso": "entendeu"}
			return {"fala": [] as Array[float], "caso": "errou"}
	return {"fala": [] as Array[float], "caso": ""}


static func grupo_igual_ao_chamado(grupo: Array[float]) -> bool:
	return ritmo(grupo) == ritmo(CHAMADO)


static func seguidas(n: int) -> Array[float]:
	var g: Array[float] = []
	for i in n:
		g.append(i * 0.3)
	return g
