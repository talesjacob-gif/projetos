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
	_sortear_muitas(todas)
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


## Sorteia muitos jogos do capítulo 2 e joga cada um até a saída, só pelas regras: nenhum sorteio pode ser impossível.
func _sortear_muitas(todas: Array) -> void:
	var existe := {}
	for f: Array in todas:
		existe[f] = true
	var pior := 0
	var tentativas := {}
	var erros: Array[String] = []
	for semente in 600:
		var c := Capitulo2.new()
		c.acaso.seed = semente
		c.comecar()
		var n := 0
		while n < 9:
			n += 1
			var figuras: Array = [c.saida, c.chamado] + c.marcas
			for p: Array in c.propostas:
				if not p[1]:
					figuras.append(p[0])
			for k in figuras.size():
				if not existe.has(figuras[k]) or figuras.find(figuras[k]) != k:
					erros.append("semente %d: figura impossível ou repetida" % semente)
			if c.licao() == 3 and c.propostas.filter(func(p: Array) -> bool: return p[1]).size() != 1:
				erros.append("semente %d: propostas" % semente)
			if c.tem_cruz != c.palavras.nao:
				erros.append("semente %d: cruz" % semente)
			var puxadas := _jogar(c, semente)
			pior = maxi(pior, puxadas)
			c.falas.clear()
			var motivo := c.terminou(0)
			if motivo == "saida":
				break
			if motivo != "pedaco":
				erros.append("semente %d: parou na lição %d" % [semente, c.licao()])
				break
			if c.sabe[2] and not c.palavras.nao:
				erros.append("semente %d: passou sem ver um não" % semente)
			var copia := Capitulo2.new()
			copia.restaurar(str_to_var(var_to_str(c.guardar())))
			c = copia
			c.nova_tentativa(motivo)
		tentativas[n] = tentativas.get(n, 0) + 1
	print("capítulo 2: 600 sorteios; tentativas até a saída %s; no máximo %d puxadas numa tentativa" % [tentativas, pior])
	confere(erros.is_empty(), "todo sorteio tem solução e nenhuma figura se repete %s" % [erros.slice(0, 4)])
	confere(pior <= Capitulo2.PAPEL, "quem entende termina com o papel que tem")
	# Quem puxa sempre a mesma mesa não descobre nada
	var parado := Capitulo2.new()
	parado.acaso.seed = 3
	parado.comecar()
	for k in 12:
		parado.reagir(parado.marcas[0])
	confere(parado.licao() == 0 and not parado.palavras.sim, "repetir uma mesa não ensina nenhuma palavra")


## Joga uma tentativa como quem já entendeu. Na procura, testa as peças em ordem.
func _jogar(c: Capitulo2, semente: int) -> int:
	var puxadas := 0
	var peca := semente % Regras.PECAS
	while c.passo != Capitulo2.Passo.FEITO and puxadas < 20:
		puxadas += 1
		var cruz: Array[Vector2i] = [Vector2i(Regras.CRUZ, 0)]
		match c.passo:
			Capitulo2.Passo.CHAMA:
				c.reagir(c.chamado)
			Capitulo2.Passo.PROCURA:
				while c.testadas.has(peca) or peca == c.saida[0].x:
					peca = (peca + 1) % Regras.PECAS
				c.reagir([Vector2i(peca, 0)] as Array[Vector2i])
			Capitulo2.Passo.RESPONDE:
				c.reagir(c.respondida)
			Capitulo2.Passo.PERGUNTA:
				c.reagir(Capitulo2.com_buraco(c.saida))
			Capitulo2.Passo.CONFERE:
				c.reagir(c.saida if c.propostas[c.atual][1] else cruz)
			Capitulo2.Passo.JUNTOS:
				c.reagir(c.saida)
	return puxadas
