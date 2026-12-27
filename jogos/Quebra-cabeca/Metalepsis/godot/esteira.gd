class_name Esteira
extends RefCounted
## O que está na esteira desta sala e o que está no depósito, sem nada de tela. Cada item é um dicionário:
## `x` diz onde ele está; `espera` maior que zero diz que está lá fora e quanto falta para voltar.

signal saiu(item: Dictionary)
signal entrou(item: Dictionary)

const VELOCIDADE := 34.0
const VOLTA := 3.5  # segundos no depósito
const FOLGA := 30.0
const ENTRADA := 4.0
const SAIDA := 266.0

var itens: Array[Dictionary] = []


func andar(delta: float) -> void:
	for item: Dictionary in itens.duplicate():
		if item.espera > 0.0:
			item.espera = maxf(0.0001, item.espera - delta)
			if item.espera <= 0.0001 and _livre(ENTRADA, FOLGA, item):
				item.espera = 0.0
				item.x = ENTRADA
				entrou.emit(item)
			continue
		item.x += VELOCIDADE * delta
		if item.x >= SAIDA:
			item.espera = VOLTA
			saiu.emit(item)


## Pousa algo na esteira, no lugar livre mais perto de x.
func pousar(item: Dictionary, x: float) -> void:
	item.x = _lugar_livre(x, item)
	item.espera = 0.0
	tirar(item)
	itens.append(item)


## Algo que vem do depósito pela primeira vez.
func mandar(item: Dictionary, espera: float) -> void:
	item.x = ENTRADA
	item.espera = maxf(0.001, espera)
	itens.append(item)


func tirar(item: Dictionary) -> void:
	for i in itens.size():
		if is_same(itens[i], item):
			itens.remove_at(i)
			return


func da_peca(id: int) -> Dictionary:
	for item in itens:
		if item.tipo == "peca" and item.id == id:
			return item
	return {}


func a_vista(item: Dictionary) -> bool:
	return item.espera <= 0.0


func _lugar_livre(x: float, item: Dictionary) -> float:
	for k in range(0, 200, 4):
		for s: float in [1.0, -1.0]:
			var tenta := clampf(x + s * k, 36.0, 234.0)
			if _livre(tenta, 24.0, item):
				return tenta
	return clampf(x, 36.0, 234.0)


func _livre(x: float, folga: float, menos: Dictionary) -> bool:
	for item in itens:
		if not is_same(item, menos) and item.espera <= 0.0 and absf(item.x - x) < folga:
			return false
	return true
