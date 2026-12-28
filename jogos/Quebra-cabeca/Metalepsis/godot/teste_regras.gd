extends SceneTree
## Passa por todas as mesas possíveis com as peças daqui e conta quantas servem a cada luz.
## Uso: godot --headless -s teste_regras.gd

var falhas := 0


func confere(certo: bool, o_que: String) -> void:
	print(("ok     " if certo else "FALHOU ") + o_que)
	falhas += 0 if certo else 1


func _init() -> void:
	var mesas := 0
	var vistas := {}
	var nada: Array[Vector2i] = []
	var marcas := Regras.DA_PRIMEIRA_TENTATIVA
	var servem := {"1": 0, "2": 0, "3 antes": 0, "3 agora": 0}
	var um_lado := [0, 0]
	for a in range(-1, Regras.PECAS):
		for b in range(-1, Regras.PECAS):
			for c in range(-1, Regras.PECAS):
				var e: Array[int] = [a, b, c]
				if range(Regras.PECAS).any(func(id: int) -> bool: return e.count(id) > 1):
					continue
				var giram := e.filter(func(id: int) -> bool: return Regras.gira(id))
				for n in int(pow(4, giram.size())):
					var g: Array[int] = [0, 0, 0, 0, 0]
					for k in giram.size():
						g[giram[k]] = (n >> (2 * k)) & 3
					mesas += 1
					var f := Regras.figura(e, g)
					vistas[f] = true
					for luz in 2:
						var m := Regras.metades(luz, nada, f)
						um_lado[luz] += 1 if m[0] != m[1] else 0
					servem["1"] += int(Regras.completa(0, nada, f))
					servem["2"] += int(Regras.completa(1, nada, f))
					servem["3 antes"] += int(f == marcas[2][0])
					servem["3 agora"] += int(f == marcas[2][1])
					if not f.is_empty() and Regras.mesa_de(f).encaixes != e:
						confere(false, "a figura %s volta a ser a mesma mesa" % [f])
					# Seguir a dica, um gesto de cada vez, sempre chega à marca
					var gestos := 0
					while gestos < 20 and not Regras.proximo_gesto(marcas[1][0], e, g).is_empty():
						var d := Regras.proximo_gesto(marcas[1][0], e, g)
						if e[d.encaixe] != d.peca:
							if e.has(d.peca):
								e[e.find(d.peca)] = Regras.VAZIO
							e[d.encaixe] = d.peca
						else:
							for id in Regras.giram_juntas(d.peca, e):
								g[id] = (g[id] + 1) % 4
						gestos += 1
					if Regras.figura(e, g) != marcas[1][0]:
						confere(false, "a dica leva à marca")
					e = [a, b, c]
	print("%d mesas; servem %s; acendem só um lado das luzes 1 e 2: %s" % [mesas, servem, um_lado])
	confere(mesas == 1513 and vistas.size() == mesas, "1513 mesas, e cada uma escreve uma figura diferente")
	for q: String in servem:
		confere(servem[q] == 1, "luz %s: só uma mesa serve" % q)
	for rastro: Array in Memoria.DE_ANTES:
		for luz in [1, 2]:
			confere(Regras.metades(luz, nada, Regras.figura_de(rastro)) == ([false, false] as Array[bool]), "o que aparece na tela não acende a luz %d daqui" % [luz + 1])
	conferir_pedidos()
	# Nenhuma forma encosta na borda da que a envolve
	var menor_folga := 1.0
	for fora in Regras.PECAS:
		for dentro in Regras.PECAS:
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


## Todo pedido precisa dos outros e também da peça daqui, e ninguém fica preso.
func conferir_pedidos() -> void:
	var erros := {}
	var quantos := 0
	var tamanhos := {}
	for semente in 400:
		var c := Capitulo2.new()
		c.acaso.seed = semente
		for luz in range(-1, 4):
			quantos += 1
			var p := Pedido.da_quarta_luz() if luz < 0 else c.pedido(luz)
			tamanhos[p.lugares.size()] = true
			var n := p.lugares.size()
			# Sozinho, repetindo as peças que tem, ele nunca completa
			var so := Pedido.de(str_to_var(var_to_str(p.guardar())))
			for volta in 12:
				for id in Regras.PECAS:
					for giro in (4 if Regras.gira(id) else 1):
						var i := so.serve([Vector2i(id, giro)] as Array[Vector2i])
						if i >= 0:
							so.por_a_minha(i)
			if so.tudo():
				erros["sozinho dá"] = luz
			# Sem ele, os outros também não
			var sem := Pedido.de(str_to_var(var_to_str(p.guardar())))
			while sem.dos_outros() >= 0:
				sem.por_a_dos_outros(sem.dos_outros())
			if sem.tudo() or sem.falta_a_minha().is_empty():
				erros["sem ele dá"] = luz
			if luz == 1:
				_conferir_a_sequencia(sem, erros)
			# Com todos, sempre termina
			var passos := 0
			var minhas := 0
			while not p.tudo() and passos < 200:
				passos += 1
				if p.dos_outros() >= 0:
					p.por_a_dos_outros(p.dos_outros())
				else:
					p.por_a_minha(p.serve(p.falta_a_minha()))
					minhas += 1
			if not p.tudo() or minhas != [2, 1, 1, 3, 1][luz + 1]:
				erros["com todos, termina"] = [luz, minhas]
			for i in n:
				var r := p.raio()
				var o := p.onde(i)
				if not Memoria.VIDRO.grow(4.0).encloses(Rect2(o - Vector2(r, r), Vector2(r, r) * 2.0)) or absf(o.x - 270.0) - r < 202.0 * 0.14:
					erros["cabe na tela, longe da fresta"] = [n, i]
	confere(erros.is_empty(), "%d pedidos: ninguém completa sozinho, os outros esperam a dele, e todos terminam %s" % [quantos, erros])
	confere(tamanhos.keys() == [4, 6, 36], "de quatro lugares até dezenas: %s" % [tamanhos.keys()])
	var p := Pedido.da_quarta_luz()
	p.por_a_minha(2)
	confere(p.por_a_minha(3) == 2 and p.lugares[2].dono == Pedido.Dono.VAGO, "puxar de novo só muda a peça de lugar")
	for passo: Dictionary in Capitulo3.CENA:
		if passo.has("opcoes"):
			confere(passo.opcoes.size() == passo.respostas.size(), "cada opção da conversa tem resposta")
	confere(Capitulo3.numero(4812) == "4.812" and Capitulo3.numero(4) == "4", "o número da tentativa")


## O que falta na sequência tem uma só resposta para quem percebe a repetição.
func _conferir_a_sequencia(p: Pedido, erros: Dictionary) -> void:
	var buraco := -1
	for i in 6:
		if p.lugares[i].dono == Pedido.Dono.VAGO:
			buraco = i
			if not p.lugares[i].oculto:
				erros["o lugar da sequência não mostra a resposta"] = true
	var respostas := {}
	for periodo in range(2, 5):
		var serve := true
		for i in 6 - periodo:
			if i != buraco and i + periodo != buraco and p.lugares[i].p != p.lugares[i + periodo].p:
				serve = false
		for i in 6:
			if serve and i != buraco and (i - buraco) % periodo == 0:
				respostas[p.lugares[i].p] = true
	# A peça que gira volta ao começo depois de quatro: o que falta é o quarto de volta que ninguém pôs
	if respostas.is_empty():
		var girou: bool = p.lugares[(buraco + 1) % 6].p.x == p.lugares[buraco].p.x and p.lugares[buraco].p.y == buraco % 4
		if not girou:
			erros["a sequência se resolve"] = true
	elif respostas.keys() != [p.lugares[buraco].p]:
		erros["a sequência tem uma só resposta"] = respostas.keys()
