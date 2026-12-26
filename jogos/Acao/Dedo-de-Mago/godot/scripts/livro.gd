extends Desenho

@onready var jogo: Partida = get_parent()


func _process(_delta: float) -> void:
	visible = jogo.tela not in [Partida.Tela.MAPA, Partida.Tela.LOJA, Partida.Tela.CAPAS]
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
	var manual := jogo.tempo < jogo.ate_dica and jogo.magia < 0
	if manual:
		tipo = jogo.dica_manual
		cor = Gesto.CORES[tipo]
	if jogo.progresso.capa >= 0:
		cor = cor.lerp(Gesto.CORES[jogo.progresso.capa], 0.34)
	var guia := manual or not jogo.alvos.is_empty() and jogo.alvos[0].estreia and jogo.acao == Partida.Acao.NENHUMA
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
		if not dedos.is_empty():
			_mao(dedos[-1])
	_orientar()


func _paginas() -> void:
	var t := jogo.tempo
	var tom := Color.WHITE
	if jogo.progresso.capa >= 0:
		tom = tom.lerp(Gesto.CORES[jogo.progresso.capa], 0.38)
	if jogo.carga:
		halo(Vector2.ZERO, 447, OURO)
		tom *= 1.16
	var balanco := 3 * sin(1.75 * t)
	draw_texture_rect(LIVRO, Rect2(-392, -224 + balanco, 784, 527), false, tom)
	caixa(Rect2(37 - 360, 237, 646, 84), Color("110c25dc"), 41, Color("a17642"), 2)
	for i in 5:
		var p := Vector2(-240 + i*120, 279)
		var tom_icone := Color.WHITE if i < jogo.aprendidas else Color("69617a")
		if i == jogo.magia or jogo.poderes[Partida.SUPREMA + i]:
			halo(p, 78, Gesto.CORES[i])
			anel(p, 55, OURO, 4)
		pintura(ICONES, i, p, 108, tom_icone)
		if jogo.poderes[i] > 0:
			var nivel := p + Vector2(37, 27)
			draw_circle(nivel, 20, TINTA)
			anel(nivel, 19, OURO, 2)
			texto(str(jogo.poderes[i]), nivel, 23)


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
	var tinta := cor if ligado else Color("f8c779")
	if jogo.tempo < jogo.piscar:
		tinta = ROSA
	if ligado:
		halo(p, 73, tinta)
	draw_circle(p, 38, TINTA, true, -1, true)
	anel(p, 35, tinta, 4)
	draw_circle(p, 29, tinta if ligado else Color("6a3830"), true, -1, true)
	texto(str(numero), p, 31, TINTA if ligado else BRANCO)


func _esfera(cor: Color) -> void:
	var r := 90 + 4 * sin(6 * jogo.tempo)
	halo(Vector2.ZERO, r * 1.85, cor)
	pintura(ICONES, jogo.magia, Vector2.ZERO, r * 2.1)
	var resto := 1.0 - (jogo.tempo - jogo.preparada) / jogo.janela_critico()
	if resto > 0:
		draw_arc(Vector2.ZERO, r + 20, -PI/2, TAU * resto - PI/2, 72, BRANCO, 6, true)
	caixa(Rect2(-88,125,176,63), TINTA, 26)
	texto(Gesto.NOMES[jogo.magia], Vector2(0, 155), 38, cor)
	if jogo.alvo_magia() and jogo.tempo - jogo.preparada > 2 and jogo.acao == Partida.Acao.NENHUMA:
		legenda("Toque para desfazer", Vector2(0, 205), 25)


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
	elif jogo.tempo < jogo.ate_dica:
		frase = Gesto.NOMES[jogo.dica_manual] + "   ·   " + " - ".join(Gesto.TRACOS[jogo.dica_manual])
		cor = Gesto.CORES[jogo.dica_manual]
	elif jogo.carga:
		frase = "Próxima magia em grupo!"
		cor = OURO
	elif not jogo.alvos.is_empty() and (jogo.aguardando_toque or jogo.alvos[0].estreia):
		frase = "Ligue os pontos"
		if jogo.gesto.reconhecer(jogo.aprendidas) >= 0 and jogo.gesto.pontos.size() >= Gesto.TRACOS[jogo.alvos[0].tipo].size():
			frase = "Solte para conjurar"
	elif jogo.chefe:
		frase = "Acerte os selos coloridos"
		if jogo.incendio:
			frase = "Use Água em %d s!" % ceili(12 - jogo.relogio)
		elif jogo.fechada:
			frase = "Espere a viseira abrir"
		elif jogo.fumaca:
			frase = "Vento dispersa a fumaça"
	elif jogo.sequencia > 0:
		frase = "%d em sequência   ×%d" % [jogo.sequencia, jogo.multiplicador()]
		cor = OURO
	else:
		frase = Progresso.FASES[jogo.fase]
	legenda(frase, Vector2(0,-270), 28 if jogo.tempo < jogo.ate_dica else 34, cor)
