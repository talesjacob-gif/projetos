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
	var servem := {"1": 0, "2": 0, "3 antes": 0, "3 agora": 0, "4 antes": 0, "4 agora": 0, "4 antes com buraco": 0, "4 agora com buraco": 0}
	for p in Lingua.PALAVRAS:
		servem["palavra " + p] = 0
	var marcas := Regras.DA_PRIMEIRA_TENTATIVA
	var com_buraco := [[marcas[3][0][0], Vector2i(Regras.BURACO, 0), marcas[3][0][2]], [marcas[3][1][0], Vector2i(Regras.BURACO, 0), marcas[3][1][2]]]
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
						var m := Regras.metades(marcas, luz, nada, f)
						um_lado[luz] += 1 if m[0] != m[1] else 0
					servem["1"] += int(Regras.completa(marcas, 0, nada, f))
					servem["2"] += int(Regras.completa(marcas, 1, nada, f))
					servem["3 antes"] += int(Regras.metades(marcas, 2, f, nada)[0])
					servem["3 agora"] += int(Regras.metades(marcas, 2, nada, f)[1])
					servem["4 antes"] += int(f == marcas[3][0])
					servem["4 agora"] += int(f == marcas[3][1])
					servem["4 antes com buraco"] += int(f == com_buraco[0])
					servem["4 agora com buraco"] += int(f == com_buraco[1])
					if Lingua.qual(f) >= 0:
						servem["palavra " + Lingua.PALAVRAS[Lingua.qual(f)]] += 1
	print("%d mesas; servem %s; acendem só um lado das luzes 1 e 2: %s" % [mesas, servem, um_lado])
	confere(mesas == 1513, "1513 mesas diferentes")
	for q: String in servem:
		if q in ["4 antes", "4 agora"]:
			confere(servem[q] == 0, "%s: ninguém monta sem a peça que não existe aqui" % q)
		else:
			confere(servem[q] >= 1 and servem[q] <= 3, "%s: entre 1 e 3 mesas" % q)
	for lista: Array in Conversa.ALHEIOS + [Conversa.INTRUSO]:
		var f := Conversa.figura_de(lista)
		confere(Lingua.qual(f) >= 0, "rastro alheio já é uma palavra: %s" % [f])
		for luz in [1, 2]:
			confere(Regras.metades(marcas, luz, nada, f) == ([false, false] as Array[bool]), "e não acende a luz %d daqui" % [luz + 1])
	confere(not Regras.completa(marcas, 2, Regras.TERCEIRA_ANTES, Conversa.figura_de(Conversa.INTRUSO)), "o intruso atrapalha a terceira luz")
	conferir_a_lingua()
	_sortear_muitas(todas)
	# Nenhuma forma encosta na borda da que a envolve
	var menor_folga := 1.0
	for fora in Regras.TIPOS:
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


## Toda palavra aparece em mais de uma frase, e a senha só existe em dois pedaços, cada um com uma pessoa.
func conferir_a_lingua() -> void:
	var l := Lingua.new()
	var pedacos := {}
	for d in Capitulo2.DIAS.size():
		var dia: Array = Capitulo2.DIAS[d]
		for h in dia[1].size():
			var frase: Array = dia[1][h]
			l.anotar(frase, Capitulo2.QUANDO[h], d + 2)
			_ver_pedacos(frase, dia[0], pedacos)
	for q in Capitulo2.RESPOSTAS.size():
		for frase: Array in Capitulo2.RESPOSTAS[q]:
			_ver_pedacos(frase, q, pedacos)
	confere(l.ordem.size() == 9, "as nove palavras aparecem nos seis dias: %s" % [l.ordem])
	for s in l.ordem:
		confere(l.vistas[s].size() >= 2, "%s aparece em %d frases" % [Lingua.PALAVRAS[s], l.vistas[s].size()])
	confere(pedacos.get("começo", {}).keys() == [0] and pedacos.get("fim", {}).keys() == [1], "uma pessoa sabe o começo da senha, outra sabe o fim: %s" % [pedacos])
	confere(not pedacos.has("inteira"), "ninguém diz a senha inteira")
	var ordenadas := Lingua.OPCOES.map(func(p: int) -> String: return Lingua.PALAVRAS[p])
	print("opções na folha: %s" % [ordenadas])
	confere(Lingua.OPCOES.size() == 9 and range(9).all(func(p: int) -> bool: return Lingua.OPCOES.has(p)), "todas as palavras podem ser escolhidas")
	for s in 3:  # três palpites certos de uma vez
		l.palpitar(s, s)
	confere(l.certas.size() == 3 and l.palpites.is_empty() and l.ler([0, 3]) == "Alguém, ...", "a leitura mostra só o que ele entende: %s" % l.ler([0, 3]))


func _ver_pedacos(frase: Array, quem: int, pedacos: Dictionary) -> void:
	for k in frase.size():
		if frase.slice(k, k + 3) == Lingua.SENHA:
			pedacos["inteira"] = true
	if frase == [5, 6, 7]:
		pedacos.get_or_add("começo", {})[quem] = true
	elif frase == [5, 7, 8]:
		pedacos.get_or_add("fim", {})[quem] = true


## Sorteia muitos dias: toda marca pode ser montada aqui, menos a peça que só os outros têm.
func _sortear_muitas(todas: Array) -> void:
	var existe := {}
	for f: Array in todas:
		existe[f] = true
	var erros: Array[String] = []
	var dias := 0
	for semente in 300:
		var c := Capitulo2.new()
		c.acaso.seed = semente
		c.comecar()
		for n in 8:
			dias += 1
			var figuras: Array = c.marcas[0] + c.marcas[1] + c.marcas[2] + c.marcas[3]
			for k in figuras.size():
				var f: Array = figuras[k].duplicate()
				if k >= 4:
					if f[1].x != Regras.ESTRELA:
						erros.append("semente %d: a quarta luz não pede ajuda" % semente)
					f[1] = Vector2i(Regras.BURACO, 0)
				if not existe.has(f) or figuras.find(figuras[k]) != k or Lingua.qual(f) >= 0:
					erros.append("semente %d: figura impossível, repetida ou igual a uma palavra" % semente)
			var copia := Capitulo2.new()
			copia.restaurar(str_to_var(var_to_str(c.guardar())))
			c = copia
			c.nova_tentativa()
	print("%d dias sorteados" % dias)
	confere(erros.is_empty(), "todo dia tem solução e nenhuma figura se repete %s" % [erros.slice(0, 4)])
	confere(pow(todas.size(), 3) > 1e9, "chutar a senha: 1 em %d" % int(pow(todas.size(), 3)))
