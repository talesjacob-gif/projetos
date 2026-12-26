class_name Progresso
extends RefCounted

# Preserva os dados da primeira versão, inclusive em origens Web compartilhadas.
static var arquivo := "user://dedo_de_mago_fase_1.cfg"
const LIMITE_DICA := 3
const FASES := ["Caminho de Pedra", "Arsenal", "Forja", "Pântano", "Biblioteca"]
const CHEFES := ["Coroa de Gelo", "Colosso de Ferro", "Fornalha", "Caldeirão", "Grimório"]
const ITENS := ["Força", "Mira firme", "Sabedoria", "Bolso fundo", "Troca", "Cristal extra"]
const DESCRICOES := ["+10% de dano", "+9 de alcance", "+5% de essência", "+20% de moedas",
	"+1 troca de cartas", "+1 de vida"]
const CAPAS := ["Rubi", "Âmbar", "Ametista", "Safira", "Jade"]
const LIMITES := [5, 5, 5, 5, 3, 1, 1, 1, 1, 1, 1]
const PRECO := [10, 12, 16, 18, 26, 65, 25, 25, 25, 25, 25]

var acertos: Array[int] = [0, 0, 0, 0, 0]
var estrelas: Array[int] = [0, 0, 0, 0, 0]
var recordes: Array[int] = [0, 0, 0, 0, 0, 0]
var compras: Array[int] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
var capa := -1
var saldo := 0
var semana := 0
var semanal := 0


func liberada(fase: int) -> bool:
	return fase == 0 or estrelas[fase - 1] > 0


func loja_aberta() -> bool:
	return saldo >= PRECO[0] or compras.max() > 0


func preco(item: int) -> int:
	return PRECO[item] * (compras[item] + 1)


func comprar(item: int) -> bool:
	if item >= 6 and compras[item] == 1:
		capa = -1 if capa == item - 6 else item - 6
	else:
		if compras[item] >= LIMITES[item] or saldo < preco(item):
			return false
		saldo -= preco(item)
		compras[item] += 1
		if item >= 6:
			capa = item - 6
	guardar()
	return true


func atualizar_semana() -> void:
	# Segunda-feira, 00h UTC.
	var atual := floori((Time.get_unix_time_from_system() + 3 * 86400) / 604800)
	if atual != semana:
		semana = atual
		semanal = 0


func _inteiro(dados: ConfigFile, secao: String, chave: String, padrao: int = 0) -> int:
	var valor: Variant = dados.get_value(secao, chave, padrao)
	return maxi(padrao, valor) if valor is int else padrao


func carregar() -> void:
	var dados := ConfigFile.new()
	if arquivo.is_empty() or dados.load(arquivo) != OK:
		atualizar_semana()
		return
	for i in acertos.size():
		acertos[i] = mini(LIMITE_DICA, _inteiro(dados, "gestos", Gesto.NOMES[i]))
		estrelas[i] = mini(3, _inteiro(dados, "estrelas", str(i)))
	for i in recordes.size():
		recordes[i] = _inteiro(dados, "recordes", str(i))
	recordes[0] = maxi(recordes[0], _inteiro(dados, "fase", "recorde"))
	for i in compras.size():
		compras[i] = mini(LIMITES[i], _inteiro(dados, "loja", str(i)))
	saldo = _inteiro(dados, "loja", "saldo")
	capa = _inteiro(dados, "loja", "capa", -1)
	if capa > 4 or not compras[capa + 6]:
		capa = -1
	semana = _inteiro(dados, "torre", "semana")
	semanal = _inteiro(dados, "torre", "semanal")
	Sons.ligado = _inteiro(dados, "som", "mudo") == 0
	atualizar_semana()


func guardar() -> void:
	if arquivo.is_empty():
		return
	var dados := ConfigFile.new()
	for i in acertos.size():
		dados.set_value("gestos", Gesto.NOMES[i], acertos[i])
		dados.set_value("estrelas", str(i), estrelas[i])
	for i in recordes.size():
		dados.set_value("recordes", str(i), recordes[i])
	for i in compras.size():
		dados.set_value("loja", str(i), compras[i])
	dados.set_value("loja", "saldo", saldo)
	dados.set_value("loja", "capa", capa)
	dados.set_value("torre", "semana", semana)
	dados.set_value("torre", "semanal", semanal)
	dados.set_value("som", "mudo", int(not Sons.ligado))
	if dados.save(arquivo) != OK:
		push_warning("Não foi possível salvar o progresso no aparelho.")
