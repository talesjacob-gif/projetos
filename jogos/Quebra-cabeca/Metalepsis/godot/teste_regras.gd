extends SceneTree
## Passa por todas as mesas possíveis. As três primeiras luzes têm saída com as peças daqui; a quarta só teria com a
## redonda e a cruz juntas, e a troca nunca deixa as duas na mesma sala.
## Uso: godot --headless -s teste_regras.gd

func _init() -> void:
	var falhas := 0
	var saidas := [0, 0, 0, 0]
	var mesas := 0
	for a in range(-1, 3):
		for b in range(-1, 3):
			for c in range(-1, 3):
				var e: Array[int] = [a, b, c]
				if [0, 1, 2].any(func(id: int) -> bool: return e.count(id) > 1):
					continue
				for giro in 4:
					mesas += 1
					var g: Array[int] = [giro, 0, 0, 0]
					for luz in 4:
						if Regras.completa(luz, e, g):
							saidas[luz] += 1
					# Depois da troca: a cruz no lugar da redonda
					var depois: Array[int] = []
					depois.assign(e.map(func(id: int) -> int: return Regras.CRUZ if id == Regras.CIRCULO else id))
					if Regras.completa(3, depois, g):
						falhas += 1
					if Regras.metades(3, e, g) == Regras.metades(3, depois, g) and e.has(Regras.CIRCULO):
						falhas += 1
	for luz in 3:
		if saidas[luz] == 0:
			falhas += 1
	if saidas[3] != 0:
		falhas += 1
	print("%d mesas; saídas por luz %s; falhas %d" % [mesas, saidas, falhas])
	quit(1 if falhas else 0)
