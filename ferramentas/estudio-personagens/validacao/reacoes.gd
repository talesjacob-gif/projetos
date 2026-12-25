extends SceneTree

# Rode na pasta de um projeto gerado, com --script apontando para este teste.
func _initialize() -> void:
	var ator = load("res://personagem.gd").new()
	root.add_child(ator)
	if not ator.carregar("res://ator.json"):
		quit(1)
		return
	var outra: Dictionary = ator.dados.ciclos[1].duplicate(true)
	outra.nome = "Aceno"
	outra.erase("expressoes")
	ator.dados.ciclos.append(outra)
	var passou: bool = not ator.reagir("Ausente") and ator.reagir()
	ator._process(0.18)
	var anterior: Dictionary = ator.poses.duplicate(true)
	var rosto: Array = ator.expressao.duplicate()
	passou = passou and ator.reagir("Aceno")
	ator._process(0.0)
	passou = passou and ator.indice == 2 and ator.poses == anterior and ator.expressao == rosto
	ator._process(0.07)
	anterior = ator.poses.duplicate(true)
	passou = passou and ator.reagir()
	ator._process(0.0)
	passou = passou and ator.poses == anterior
	ator._process(3.0)
	passou = passou and ator.toque < 0 and ator.poses.is_empty()
	print("Interrupções, nome e retorno ", "OK" if passou else "FALHARAM")
	quit(0 if passou else 1)
