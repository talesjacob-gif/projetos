class_name Capitulo2
extends RefCounted
## "De novo". A mesma sala, outra execução. Ele não lembra de nada, e o vizinho também não: agora é o jogador
## quem ensina. A tela só tem quatro lugares e se apaga quando enche. O que foi apagado aparece no escuro.
## Aqui estão as regras e a conversa; quando e como tudo acontece está em jogo.gd.

enum Etapa { SO, PEDE, ECO, ESCURO, FIM }

const LUGARES := 4  # ao escrever no último, a tela se apaga

const PRIMEIRA: Array[Vector2i] = [Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.MEIA, 3)]
const SEGUNDA: Array[Vector2i] = [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.TRIANGULO, 3), Vector2i(Regras.CIRCULO, 0)]
## A primeira da terceira luz precisa ser escrita pelo outro. A segunda, por quem está aqui.
const TERCEIRA_DELE: Array[Vector2i] = [Vector2i(Regras.GOTA, 2), Vector2i(Regras.CIRCULO, 0)]
const TERCEIRA_DAQUI: Array[Vector2i] = [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.MEIA, 2)]
## A quarta tem quatro peças, e a mesa só tem três lugares. O miolo é de outra sala.
const QUARTA_DAQUI: Array[Vector2i] = [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.GOTA, 1), Vector2i(Regras.CIRCULO, 0)]
const QUARTA_DELE: Array[Vector2i] = [Vector2i(Regras.CRUZ, 0)]
## O que o vizinho escreve sem parar, até alguém fazer igual.
const PEDIDO: Array[Vector2i] = [Vector2i(Regras.TRIANGULO, 2), Vector2i(Regras.CIRCULO, 0)]
## O que já estava apagado na tela antes do primeiro despertar.
const DE_ANTES: Array = [PRIMEIRA, [Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.CRUZ, 0)], [Vector2i(Regras.GOTA, 1), Vector2i(Regras.MEIA, 2)]]

const CONQUISTAS: Array[String] = ["Uma. De novo?", "Duas. Quem fica apagando?", "Três. Ele aprendeu.", ""]
const PISTAS: Array = [
	["A primeira luz não tem marca.", "Tem um borrão no vidro. Alguém apagou.", "Com essa claridade eu não enxergo direito."],
	["Quando enche, a tela se apaga.", "Antes dessa marca não tem nada.", "Ela precisa ser a primeira depois que apagar."]]
const PISTAS_CONVERSA: Dictionary = {
	Etapa.PEDE: ["Ele insiste na mesma figura.", "Tenho a impressão de que já vivi isso.", "Vou fazer uma igual à dele."],
	Etapa.ECO: ["O que eu escrevo tem um traço embaixo. O dele não.", "Uma dessas marcas não tem traço.", "A primeira, ele escreve. A segunda, eu."],
	Etapa.ESCURO: ["Quatro peças. A mesa só tem três lugares.", "Meia luz pisca, e a tela está vazia.", "No escuro aparece o que foi apagado. Dá para escrever por cima?"]}

var etapa := Etapa.SO
var insistiu := 0  # quantas vezes ele escreveu sem o jogador fazer nada


## Quais metades acendem. `antes` e `agora` são rastros {f, meu}; `antes` vem vazio quando a tela estava limpa.
## `por_baixo`: há no escuro uma figura do outro, embaixo da que foi escrita agora.
static func metades(luz: int, antes: Dictionary, agora: Dictionary, por_baixo: bool) -> Array[bool]:
	match luz:
		0:
			return Regras.fora_e_dentro(agora.f, PRIMEIRA)
		1:
			return [antes.is_empty() and not agora.f.is_empty(), agora.f == SEGUNDA]
		2:
			return [not antes.is_empty() and not antes.meu and antes.f == TERCEIRA_DELE, agora.meu and agora.f == TERCEIRA_DAQUI]
		_:
			return [agora.meu and agora.f == QUARTA_DAQUI, agora.meu and por_baixo and not agora.f.is_empty()]


## O que o vizinho escreve depois de uma tentativa do jogador, ou vazio.
func reagir(figura: Array[Vector2i]) -> Array[Vector2i]:
	insistiu = 0
	match etapa:
		Etapa.PEDE:
			if figura == PEDIDO:
				etapa = Etapa.ECO
			return PEDIDO
		Etapa.ECO:
			return figura
	return []
