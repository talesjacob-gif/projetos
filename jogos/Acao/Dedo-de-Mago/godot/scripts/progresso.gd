class_name Progresso
extends RefCounted

# O endereço Web pode ser compartilhado com outros jogos do Estúdio.
static var arquivo := "user://dedo_de_mago_fase_1.cfg"
const LIMITE_DICA := 3
var recorde := 0
var acertos: Array[int] = [0, 0, 0]


func carregar() -> void:
	var dados := ConfigFile.new()
	if arquivo.is_empty() or dados.load(arquivo) != OK:
		return
	var melhor: Variant = dados.get_value("fase", "recorde", 0)
	if melhor is int:
		recorde = maxi(0, melhor)
	for i in acertos.size():
		var valor: Variant = dados.get_value("gestos", Gesto.NOMES[i], 0)
		if valor is int:
			acertos[i] = clampi(valor, 0, LIMITE_DICA)


func guardar(pontos: int) -> void:
	recorde = maxi(pontos, recorde)
	if arquivo.is_empty():
		return
	var dados := ConfigFile.new()
	dados.set_value("fase", "recorde", recorde)
	for i in acertos.size():
		dados.set_value("gestos", Gesto.NOMES[i], mini(acertos[i], LIMITE_DICA))
	if dados.save(arquivo) != OK:
		push_warning("Não foi possível salvar o progresso da fase no aparelho.")
