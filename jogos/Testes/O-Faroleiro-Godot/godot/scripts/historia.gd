class_name Historia
extends RefCounted
# Enigmas dos baús e a conta que descobre a resposta. A resposta nunca é
# escrita à mão: o código testa a peça em cada baú contra a placa.

const CORES := ["azul", "vermelho", "verde"]

# Cada frase é uma regra: ["em", baú], ["nao_em", baú] ou ["verdade", baú]
# (este último quer dizer "o baú tal fala a verdade").
const ENIGMAS := [
	{
		"placa": "Um baú fala a verdade. Dois mentem.",
		"verdades": 1,
		"frases": ["A peça não está em mim.", "A peça está em mim.", "A peça não está no vermelho."],
		"regras": [["nao_em", 0], ["em", 1], ["nao_em", 1]],
		"peca": "a lente",
	},
	{
		"placa": "Dois baús falam a verdade. Um mente.",
		"verdades": 2,
		"frases": ["A peça está no vermelho.", "A peça está no verde.", "A peça não está em mim."],
		"regras": [["em", 1], ["em", 2], ["nao_em", 2]],
		"peca": "a engrenagem",
	},
	{
		"placa": "Um baú fala a verdade. Dois mentem.",
		"verdades": 1,
		"frases": ["A peça está no vermelho.", "A peça não está no azul.", "O baú azul fala a verdade."],
		"regras": [["em", 1], ["nao_em", 0], ["verdade", 0]],
		"peca": "o queimador",
	},
]


# Diz quais frases são verdade se a peça estiver no baú "onde".
static func verdades_se(noite: int, onde: int) -> Array[bool]:
	var regras: Array = ENIGMAS[noite]["regras"]
	var r: Array[bool] = [false, false, false]
	# primeiro as frases sobre a peça, depois as que falam de outro baú
	for i in 3:
		var regra: Array = regras[i]
		match regra[0]:
			"em":
				r[i] = onde == regra[1]
			"nao_em":
				r[i] = onde != regra[1]
	for i in 3:
		var regra: Array = regras[i]
		if regra[0] == "verdade":
			r[i] = r[regra[1]]
	return r


static func contar(lista: Array[bool]) -> int:
	var n := 0
	for v in lista:
		if v:
			n += 1
	return n


# Todos os baús em que a peça pode estar sem contradizer a placa.
static func solucoes(noite: int) -> Array[int]:
	var s: Array[int] = []
	var alvo: int = ENIGMAS[noite]["verdades"]
	for onde in 3:
		if contar(verdades_se(noite, onde)) == alvo:
			s.append(onde)
	return s


static func resposta(noite: int) -> int:
	var s := solucoes(noite)
	assert(s.size() == 1, "o enigma da noite %d precisa de uma única resposta" % (noite + 1))
	return s[0] if s.size() > 0 else 0


static func _numero(n: int) -> String:
	return ["nenhuma verdade", "uma verdade só", "duas verdades", "três verdades"][n]


# Uma frase explicando por que aquele era o baú certo, montada pela conta.
static func explicacao(noite: int) -> String:
	var certo := resposta(noite)
	var v := verdades_se(noite, certo)
	var falam: Array[String] = []
	for i in 3:
		if v[i]:
			falam.append(CORES[i])
	var quem := ""
	if falam.size() == 1:
		quem = "só o " + falam[0] + " diz a verdade"
	else:
		quem = "o " + " e o ".join(falam) + " dizem a verdade"
	var outros: Array[String] = []
	for i in 3:
		if i != certo:
			outros.append("no %s daria %s" % [CORES[i], _numero(contar(verdades_se(noite, i)))])
	return "Com a peça no %s, %s, como a placa manda. Em outro baú a conta não fecha: %s." % [CORES[certo], quem, "; ".join(outros)]
