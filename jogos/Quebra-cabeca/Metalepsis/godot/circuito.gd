extends RefCounted

# Cada peça tem exatamente dois contatos. Os bits começam no norte e seguem
# em sentido horário. Uma trajetória nunca se bifurca.
const CIMA := 1
const DIREITA := 2
const BAIXO := 4
const ESQUERDA := 8
const PASSOS := {CIMA: -4, DIREITA: 1, BAIXO: 4, ESQUERDA: -1}
const OPOSTO := {CIMA: BAIXO, BAIXO: CIMA, DIREITA: ESQUERDA, ESQUERDA: DIREITA}
const INICIO := [5, 6, 10, 12, 10, 9, 3, 5, 5, 10, 6, 5]
const PAINEIS := [[0], [1, 0, 1], [2, 3, 0, 2], [1, 3]]
const CAPACIDADE := 4
const POR_PISTA := 3
const MAX_PISTAS := 3

var pecas: Array = INICIO.duplicate()
var luzes := 0
var posicao := 0
var fita: Array[int] = []
var vistos: Array[int] = []
var falhas := 0
var nivel := 0
var contato := false

func girar(i: int) -> void:
	var p: int = pecas[i]
	pecas[i] = (p << 1 & 15) | (p >> 3)

func trocar(i: int, j: int) -> void:
	var p: int = pecas[i]
	pecas[i] = pecas[j]
	pecas[j] = p

func caminho() -> Dictionary:
	var trilha: Array[int] = []
	var indice := 8
	var entrada := BAIXO
	var saida := -1
	var direcao := CIMA
	while indice >= 0 and indice < 12 and not trilha.has(indice):
		var p: int = pecas[indice]
		if not (p & entrada):
			break
		trilha.append(indice)
		direcao = p ^ entrada
		if (indice % 4 == 0 and direcao == ESQUERDA) or (indice % 4 == 3 and direcao == DIREITA):
			break
		indice += int(PASSOS[direcao])
		if indice < 0:
			saida = indice + 4
		entrada = OPOSTO[direcao]
	return {"trilha": trilha, "saida": saida, "fim": direcao}

func executar(saida: int, repetir: bool) -> bool:
	# Só o envio físico e a reprodução são tentativas. Ajustar uma peça
	# muda a prévia do caminho sem consumir uma tentativa.
	if contato:
		return false
	var progresso := false
	var alvo: Array = PAINEIS[luzes]
	if repetir:
		# A gravação conserva a ordem dos sons. Nunca alimenta dois fios.
		if luzes == 3 and fita.has(alvo[0]) and fita.has(alvo[1]):
			contato = true
			progresso = true
	elif saida >= 0:
		fita.append(saida)
		if fita.size() > CAPACIDADE:
			fita.pop_front()
		if luzes == 3:
			if saida in alvo and not vistos.has(saida):
				vistos.append(saida)
				progresso = true
		else:
			var anterior := posicao
			# Aproveita o maior prefixo ainda válido, inclusive com repetições.
			var trecho := alvo.slice(0, posicao)
			trecho.append(saida)
			while not trecho.is_empty() and trecho != alvo.slice(0, trecho.size()):
				trecho.pop_front()
			posicao = trecho.size()
			progresso = posicao > anterior
			if posicao == alvo.size():
				luzes += 1
				posicao = 0
				nivel = 0
				fita.clear()
	if progresso:
		falhas = 0
	else:
		falhas += 1
		if falhas == POR_PISTA:
			nivel = mini(MAX_PISTAS, nivel + 1)
			falhas = 0
			return true
	return false

func dados() -> Dictionary:
	return {"pecas": pecas, "luzes": luzes, "posicao": posicao, "fita": fita,
		"vistos": vistos, "falhas": falhas, "nivel": nivel}

func restaurar(d: Dictionary) -> bool:
	for chave: String in dados():
		if not d.has(chave) or typeof(d[chave]) != typeof(dados()[chave]):
			return false
	if d.pecas.size() != 12 or d.luzes not in range(4) or d.nivel not in range(4) or d.falhas not in range(3):
		return false
	var retas := 0
	for p: Variant in d.pecas:
		if p not in [3, 5, 6, 9, 10, 12]:
			return false
		if p == 5 or p == 10:
			retas += 1
	if retas != 7 or d.posicao not in range(PAINEIS[d.luzes].size()) or d.fita.size() > CAPACIDADE:
		return false
	for s: Variant in d.fita:
		if s not in range(4):
			return false
	if d.vistos not in [[], [1], [3], [1, 3], [3, 1]]:
		return false
	pecas = d.pecas.duplicate()
	luzes = d.luzes
	posicao = d.posicao
	fita.assign(d.fita)
	vistos.assign(d.vistos)
	falhas = d.falhas
	nivel = d.nivel
	return true
