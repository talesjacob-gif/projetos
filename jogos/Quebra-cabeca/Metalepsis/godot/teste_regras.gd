extends SceneTree
## Passa por todas as mesas possíveis com as peças daqui e conta quantas servem a cada luz.
## Uso: godot --headless -s teste_regras.gd

var falhas := 0


func confere(certo: bool, o_que: String) -> void:
	print(("ok     " if certo else "FALHOU ") + o_que)
	falhas += 0 if certo else 1


func _init() -> void:
	var mesas := 0
	var todas: Array = []
	var nada: Array[Vector2i] = []
	var servem := {"1": 0, "2": 0, "3 antes": 0, "3 agora": 0, "4 daqui": 0, "4 de lá": 0, "pergunta": 0}
	var um_lado := [0, 0]
	for a in range(-1, Regras.PECAS):
		for b in range(-1, Regras.PECAS):
			for c in range(-1, Regras.PECAS):
				var e: Array[int] = [a, b, c]
				if range(Regras.PECAS).any(func(id: int) -> bool: return e.count(id) > 1):
					continue
				var giram := e.filter(func(id: int) -> bool: return id >= 0 and Regras.gira(id))
				for n in int(pow(4, giram.size())):
					var g: Array[int] = [0, 0, 0, 0, 0, 0]
					for k in giram.size():
						g[giram[k]] = (n >> (2 * k)) & 3
					mesas += 1
					var f := Regras.figura(e, g)
					todas.append(f)
					for luz in 2:
						var m := Regras.metades(luz, nada, f)
						um_lado[luz] += 1 if m[0] != m[1] else 0
					servem["1"] += int(Regras.completa(0, nada, f))
					servem["2"] += int(Regras.completa(1, nada, f))
					servem["3 antes"] += int(Regras.metades(2, f, nada)[0])
					servem["3 agora"] += int(Regras.metades(2, nada, f)[1])
					servem["4 daqui"] += int(Regras.metades(3, f, nada)[0])
					servem["4 de lá"] += int(Regras.metades(3, nada, f)[1])
					servem["pergunta"] += int(f == Conversa.PERGUNTA)
	print("%d mesas; servem %s; acendem só um lado das luzes 1 e 2: %s" % [mesas, servem, um_lado])
	confere(mesas == 1513, "1513 mesas diferentes")
	for q: String in servem:
		if q == "4 de lá":
			confere(servem[q] == 0, "a outra metade da quarta luz não existe para quem está sozinho")
		else:
			confere(servem[q] >= 1 and servem[q] <= 3, "%s: entre 1 e 3 mesas" % q)
	for lista: Array in Conversa.ALHEIOS + [Conversa.INTRUSO, Conversa.PERGUNTA]:
		var f := Conversa.figura_de(lista)
		for luz in 3:
			confere(Regras.metades(luz, nada, f) == ([false, false] as Array[bool]), "rastro alheio não acende a luz %d daqui: %s" % [luz + 1, f])
	confere(not Regras.completa(2, Regras.TERCEIRA_ANTES, Conversa.figura_de(Conversa.INTRUSO)), "o intruso atrapalha a terceira luz")
	# Capítulo 2
	var tela_limpa := {}
	var conta := [0, 0, 0, 0]
	for f in todas:
		var daqui := {"f": f, "meu": true}
		conta[0] += int(Capitulo2.metades(0, tela_limpa, daqui, false) == ([true, true] as Array[bool]))
		conta[1] += int(Capitulo2.metades(1, tela_limpa, daqui, false) == ([true, true] as Array[bool]))
		conta[2] += int(Capitulo2.metades(2, {"f": Capitulo2.TERCEIRA_DELE, "meu": false}, daqui, false) == ([true, true] as Array[bool]))
		conta[3] += int(Capitulo2.metades(3, tela_limpa, daqui, true) == ([true, true] as Array[bool]))
		if Capitulo2.metades(3, tela_limpa, daqui, false)[1] or Capitulo2.metades(1, daqui, daqui, false)[0]:
			confere(false, "sozinho, ou com a tela suja, nada completa")
	print("capítulo 2: mesas que servem a cada luz: %s" % [conta])
	confere(conta.all(func(n: int) -> bool: return n >= 1 and n <= 3), "capítulo 2: entre 1 e 3 mesas por luz")
	confere(not Capitulo2.metades(2, {"f": Capitulo2.TERCEIRA_DELE, "meu": true}, {"f": Capitulo2.TERCEIRA_DAQUI, "meu": true}, false)[0], "a primeira da terceira luz não vale se for escrita aqui")
	# Nenhuma forma encosta na borda da que a envolve
	var menor_folga := 1.0
	for fora in Regras.CRUZ:
		for dentro in Regras.TIPOS:
			if fora == dentro:
				continue
			var lugar := Traco.cabe(fora, dentro)
			var borda := Traco.pontos(fora, Vector2.ZERO, 1.0)
			confere(lugar.y >= 0.2, "forma %d dentro da %d é legível: %.2f" % [dentro, fora, lugar.y]) if lugar.y < 0.2 else null
			for quarto in 4:
				for v in Traco.pontos(dentro, Vector2(0, lugar.x), lugar.y, quarto * PI * 0.5):
					if not Geometry2D.is_point_in_polygon(v, borda):
						menor_folga = -1.0
					for i in borda.size():
						menor_folga = minf(menor_folga, v.distance_to(Geometry2D.get_closest_point_to_segment(v, borda[i], borda[(i + 1) % borda.size()])))
	confere(menor_folga >= Traco.BORDA - 0.01, "toda forma cabe com folga dentro das outras: %.2f" % menor_folga)
	print("falhas %d" % falhas)
	quit(1 if falhas else 0)
