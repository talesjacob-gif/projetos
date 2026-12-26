extends Desenho

@onready var jogo: Partida = get_parent()


func _process(_delta: float) -> void:
	position = jogo.centro
	queue_redraw()


func _draw() -> void:
	_paginas()
	var tipo := jogo.magia
	if tipo < 0:
		tipo = jogo.gesto.reconhecer(jogo.aprendidas)
		if tipo < 0 and not jogo.alvos.is_empty():
			tipo = jogo._prioridade().tipo
	var cor: Color = Gesto.CORES[maxi(0, tipo)]
	var guia := not jogo.alvos.is_empty() and jogo.alvos[0].estreia and jogo.acao == Partida.Acao.NENHUMA
	var dedos := PackedVector2Array()
	if jogo.magia < 0:
		for numero in jogo.gesto.pontos:
			dedos.append(_ponto(numero))
		if not dedos.is_empty():
			var p := jogo.toque - position
			dedos.append(p if dedos[-1].distance_to(p) > 38 else dedos[-1])
		elif guia:
			dedos = _exemplo(tipo)
	elif jogo.acao == Partida.Acao.MIRA:
		dedos = [Vector2.ZERO, jogo.toque - position]
	_trilha(dedos, cor)
	for numero in range(1, 10):
		var ligado := numero in jogo.gesto.pontos or dedos.has(_ponto(numero))
		_bolinha(numero, ligado, cor)
	if jogo.magia >= 0:
		_esfera(cor)
		if jogo.acao == Partida.Acao.MIRA:
			_mira(cor)
		elif not jogo.pratica or jogo.tempo - jogo.preparada > 3:
			var alvo := jogo.alvo_magia()
			if alvo:
				var t := smoothstep(0.2, 1.6, fmod(jogo.tempo - jogo.preparada, 2.05))
				_mao((alvo.position - position) * t)
	elif guia:
		_mao(dedos[-1])
	_orientar()


func _paginas() -> void:
	if jogo.carga:
		halo(Vector2.ZERO, 413, OURO)
	var borda := OURO if not jogo.carga else BRANCO
	for lado: int in [1,-1]:
		draw_set_transform(Vector2.ZERO, 0, Vector2(lado, 1))
		var folha := PackedVector2Array([Vector2(0,-242), Vector2(65,-265), Vector2(268,-265),
			Vector2(319,-248), Vector2(342,238), Vector2(298,250), Vector2(72,250), Vector2(0,268)])
		var capa := folha.duplicate()
		for i in capa.size():
			capa[i].y += 17
			capa[i].x *= 1.022
		forma(capa, Color("492169"), borda, 5)
		forma(folha, Color("302352"), Color("c99664"), 6)
		draw_polyline([Vector2(12,-229), Vector2(70,-248), Vector2(266,-248), Vector2(302,-236),
			Vector2(324,225), Vector2(288,232), Vector2(67,232), Vector2(12,247)], Color("856281"), 3, true)
		draw_line(Vector2(7,-237), Vector2(7,248), Color("1e153b"), 12)
		for y in [-1,1]:
			var p := Vector2(268, 194 * y)
			estrela(p, 20, OURO)
			draw_line(p + Vector2(0,-40), p + Vector2(0,40), OURO, 2)
			draw_line(p + Vector2(-35,0), p + Vector2(35,0), OURO, 2)
	draw_set_transform(Vector2.ZERO)
	anel(Vector2.ZERO, 211, Color("543966"), 3)
	for lado in [-1, 1]:
		estrela(Vector2(0, lado * 238), 16, OURO)


func _ponto(numero: int) -> Vector2:
	return Gesto.deslocamento(numero) * Gesto.PASSO


func _exemplo(tipo: int) -> PackedVector2Array:
	var ordem: Array = Gesto.TRACOS[tipo]
	var t := fmod(jogo.tempo, 1.25 + ordem.size() * 0.45)
	var etapa := clampf((t - 0.4) / 0.45, 0, ordem.size() - 1)
	var linha := PackedVector2Array()
	for i in floori(etapa) + 1:
		linha.append(_ponto(ordem[i]))
	if linha.size() < ordem.size():
		linha.append(linha[-1].lerp(_ponto(ordem[linha.size()]), fmod(etapa, 1)))
	return linha


func _trilha(linha: PackedVector2Array, cor: Color) -> void:
	if linha.size() < 2:
		return
	draw_polyline(linha, Color(cor, 0.22), 31, true)
	draw_polyline(linha, cor, 15, true)
	draw_polyline(linha, BRANCO, 5, true)


func _bolinha(numero: int, ligado: bool, cor: Color) -> void:
	var p := _ponto(numero)
	if jogo.magia >= 0:
		if numero not in [2, 5, 8]:
			anel(p, 26, Color("61517e"), 3)
		return
	var tinta := cor if ligado else Color("bca2f7")
	if jogo.tempo < jogo.piscar:
		tinta = ROSA
	if ligado:
		halo(p, 73, tinta)
	draw_circle(p, 44, TINTA, true, -1, true)
	anel(p, 42, tinta, 4)
	draw_circle(p, 33, tinta if ligado else Color("514174"), true, -1, true)
	texto(str(numero), p, 36, TINTA if ligado else BRANCO)


func _esfera(cor: Color) -> void:
	var r := 90 + 4 * sin(6 * jogo.tempo)
	halo(Vector2.ZERO, r * 1.85, cor)
	draw_circle(Vector2.ZERO, r, TINTA)
	anel(Vector2.ZERO, r, cor, 9)
	simbolo(jogo.magia, Vector2.ZERO, 47, cor, false)
	var resto := 1.0 - (jogo.tempo - jogo.preparada) / jogo.janela_critico()
	if resto > 0:
		draw_arc(Vector2.ZERO, r + 20, -PI/2, TAU * resto - PI/2, 72, BRANCO, 6, true)
	caixa(Rect2(-88,125,176,63), TINTA, 26)
	texto(Gesto.NOMES[jogo.magia], Vector2(0, 155), 38, cor)
	if jogo.alvo_magia() and jogo.tempo - jogo.preparada > 2 and jogo.acao == Partida.Acao.NENHUMA:
		texto("Toque para desfazer", Vector2(0, 205), 25, BRANCO, false)


func _mira(cor: Color) -> void:
	var alvo := jogo.travado
	var p := (alvo.position if alvo else jogo.mira()) - position
	var r := alvo.raio + 21 if alvo else 39.0
	if alvo:
		_trilha([jogo.toque - position, p], cor)
	anel(p, r, TINTA, 11)
	anel(p, r, MENTA if alvo else cor, 6)
	for i in 4:
		var lado := Vector2.from_angle(i * PI / 2)
		draw_line(p + lado * (r - 7), p + lado * (r + 17), BRANCO, 6, true)


func _mao(p: Vector2) -> void:
	draw_set_transform(p, -0.28)
	anel(Vector2.ZERO, 26 + fmod(jogo.tempo * 33, 24), BRANCO, 2)
	forma([Vector2(-10,3),Vector2(-7,-5),Vector2(5,-6),Vector2(10,1),Vector2(10,34),
		Vector2(48,44),Vector2(55,55),Vector2(48,96),Vector2(5,96),Vector2(-29,56),
		Vector2(-27,46),Vector2(-17,45),Vector2(-10,52)], BRANCO, TINTA, 5)
	for i in 2:
		draw_line(Vector2(10 + 15*i,34 + 4*i),Vector2(10 + 15*i,52 + 4*i), TINTA, 4)
	draw_set_transform(Vector2.ZERO)


func _orientar() -> void:
	var frase := ""
	var cor := BRANCO
	if jogo.tela == Partida.Tela.QUEBRA:
		return
	if jogo.tempo < jogo.piscar:
		frase = "Tente o traço de novo"
		cor = ROSA
	elif jogo.magia >= 0:
		if jogo.travado:
			frase = "Solte!"
			cor = MENTA
		elif jogo.alvo_magia():
			frase = "Arraste até o alvo"
		else:
			frase = "Toque para desfazer"
	elif jogo.carga:
		frase = "Próxima magia em grupo!"
		cor = OURO
	elif jogo.aguardando_toque or (not jogo.alvos.is_empty() and jogo.alvos[0].estreia):
		frase = "Ligue os pontos"
		if jogo.gesto.reconhecer(jogo.aprendidas) >= 0 and jogo.gesto.pontos.size() >= Gesto.TRACOS[jogo.alvos[0].tipo].size():
			frase = "Solte para conjurar"
	elif jogo.chefe:
		frase = "Acerte as joias da coroa"
	elif jogo.sequencia > 0:
		frase = "%d em sequência   ×%d" % [jogo.sequencia, jogo.multiplicador()]
		cor = OURO
	else:
		frase = "Caminho de Pedra"
	texto(frase, Vector2(0,-299), 34, cor)
