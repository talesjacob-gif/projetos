extends Desenho

const TITULOS := ["Fogo", "Luz", "Raio", "Água", "Vento", "Pólvora", "Lente do Mago",
	"Ímã", "Ampulheta", "Pena", "Meteoro", "Aurora", "Tempestade", "Maré", "Tornado",
	"Ressonância", "Tesouro", "Recuo"]
const LEGENDAS := [
	"Explode em uma área maior.", "Atravessa os alvos atrás.", "Salta para outros alvos.",
	"Desacelera alvos próximos.", "Afasta os objetos ao redor.",
	"Amplia a explosão de Fogo.", "Mais mira e tempo de crítico.",
	"Mais moedas e essência.", "Alvos 10% mais lentos.", "Protege sua sequência.",
	"Incendeia o grupo todo.", "Varre a tela inteira.", "Três raios em cada alvo.",
	"Empurra todos para trás.", "Puxa todos para o centro.",
	"Próximo golpe em grupo.", "Ganhe quatro moedas.", "Todos voltam ao início."
]
const VINHO := Color("341b43")
const FUNDO := Color("1c1231f5")
const BORDA := Color("bc8650")
const APAGADO := Color("bdb1ce")
@onready var jogo: Partida = get_parent()


func _process(_delta: float) -> void:
	queue_redraw()


func _draw() -> void:
	if jogo.tela in [Partida.Tela.MAPA, Partida.Tela.LOJA, Partida.Tela.CAPAS]:
		draw_texture_rect(CAMINHO, Rect2(0,0,720,jogo.altura), false)
		draw_rect(Rect2(0,0,720,jogo.altura), Color("11072493"))
		if jogo.tela == Partida.Tela.MAPA:
			_mapa()
		else:
			_loja()
		return
	_placar()
	_efeitos()
	if jogo.ferido > jogo.tempo:
		draw_rect(Rect2(0,0,720,jogo.altura), Color(ROSA, jogo.ferido - jogo.tempo), false, 32)
	if jogo.tela not in [Partida.Tela.JOGO, Partida.Tela.QUEBRA]:
		draw_rect(Rect2(0,0,720,jogo.altura), Color("100c29c4"))
		if jogo.tela == Partida.Tela.CARTAS:
			_cartas()
		else:
			_resultado()


func _placar() -> void:
	caixa(Rect2(42, 39, 172, 32), TINTA, 16, OURO, 3)
	if jogo.essencia > 0:
		caixa(Rect2(49, 45, 159 * minf(1, jogo.essencia / Partida.POR_NIVEL), 20), Color("ca78ff"), 10)
	draw_circle(Vector2(57, 55), 38, VINHO)
	anel(Vector2(57, 55), 37, OURO, 4)
	texto(str(jogo.nivel), Vector2(57,55), 34, BRANCO)
	caixa(Rect2(228, 30, 182, 50), FUNDO, 25, BORDA)
	for i in jogo.vidas_iniciais:
		var p := Vector2(319 + (i - (jogo.vidas_iniciais - 1) * 0.5) * 41, 55)
		var cor := Color("ffad1b") if jogo.vidas > i else Color("45385b")
		forma([p + Vector2(0,-17),p + Vector2(14,0),p + Vector2(0,17),p + Vector2(-14,0)], cor, cor.lightened(0.4), 3)
		forma([p + Vector2(0,-15),p,p + Vector2(-12,0)], cor.lightened(0.75))
		forma([p + Vector2(0,15),p,p + Vector2(12,0)], cor.darkened(0.38))
	legenda(str(jogo.pontos), Vector2(505,35), 37)
	pintura(ICONES, 5, Vector2(463,79), 41)
	legenda(str(jogo.ganhos), Vector2(521,79), 27, OURO)
	var pausa := Partida.BOTAO_PAUSA.get_center()
	draw_circle(pausa, 37, TINTA)
	anel(pausa, 37, OURO)
	for x in [643,659]:
		draw_line(Vector2(x,51),Vector2(x,79),BRANCO,8)
	if jogo.chefe:
		legenda(Progresso.CHEFES[jogo.fase], Vector2(360,127), 36, OURO)
		if jogo.fumaca:
			for i in 4:
				var p := Vector2(120 + i*160 + sin(jogo.tempo + i)*43, 399 + cos(jogo.tempo + i)*72)
				pintura(ALVOS, 4, p, 320, Color("d0abb9a0"))
		if jogo.incendio:
			legenda("Água  %d s" % ceili(12 - jogo.relogio), Vector2(600,144), 28, GELO)
	if jogo.torre:
		legenda("Recorde  %d" % jogo.progresso.recordes[5], Vector2(123,109), 23, OURO)
		legenda("Andar %d" % (jogo.andar+1), Vector2(610,111), 24)
		if jogo.tempo < jogo.comemoracao:
			legenda("Novo recorde!", Vector2(360,207), 44, OURO)
			for i in 12:
				estrela(Vector2(360,207) + Vector2.from_angle(jogo.tempo+i*TAU/12)*Vector2(247,67), 13, OURO)


func _efeitos() -> void:
	for voo in jogo.voos:
		var fim: Vector2 = voo.alvo.position if is_instance_valid(voo.alvo) else voo.fim
		var t: float = (jogo.tempo - voo.tempo) / Partida.DURACAO_VOO
		var p := jogo.centro.lerp(fim, t) + Vector2(68 * sin(PI * t), 0)
		var cor: Color = Gesto.CORES[voo.tipo]
		draw_line(jogo.centro, p, Color(cor,0.55), 18)
		halo(p, 78, cor)
		pintura(ALVOS if voo.tipo == 0 else ICONES, 5 if voo.tipo == 0 else voo.tipo, p, 105)
	for efeito in jogo.explosoes:
		var t: float = (jogo.tempo - efeito.tempo) / 0.6
		var p: Vector2 = efeito.p
		var cor := Color(efeito.cor, 1 - t)
		if efeito.has("suprema"):
			_suprema(efeito.suprema, p, t, cor)
			continue
		if efeito.has("fragmentos"):
			_fragmentos(efeito.fragmentos, p, efeito.raio, t)
		if efeito.get("moeda", false):
			pintura(ICONES, 5, p.lerp(Vector2(463,79), t*t), 53)
		if efeito.has("de"):
			draw_line(efeito.de, p, cor, 11 * (1 - t))
			continue
		anel(p, 34 + 118 * t, cor, 10 * (1 - t))
		for i in 12:
			var lado := Vector2.from_angle(i * TAU / 12)
			var r := 37 + t * (94 + (i % 3) * 27)
			estrela(p + lado * r + Vector2(0,75*t*t), (1-t)*21, cor)
		if efeito.coleta:
			var coleta := p.lerp(jogo.centro, t*t)
			estrela(coleta, 20, MENTA)
			draw_circle(coleta, 7, BRANCO)
		if efeito.ricochete:
			draw_circle(p + Vector2(130*t,-410*t + 620*t*t), 25, cor)
	for aviso in jogo.avisos:
		var p: Vector2 = aviso.p - Vector2(0, 32 + (jogo.tempo - aviso.tempo) * 112)
		p.x = clampf(p.x, 135, 585)
		caixa(Rect2(p - Vector2(129,28),Vector2(258,56)), TINTA, 28)
		texto(aviso.texto, p, 32, OURO)


func _fragmentos(tipo: int, p: Vector2, raio: float, t: float) -> void:
	var cor := Color(Alvo.CORES[tipo], (1-t)*0.8)
	draw_circle(p, raio * (1+t), cor)
	for i in 15:
		var a := i * 2.4
		var lado := Vector2.from_angle(a)
		var q := p + lado * raio * (0.58 + t * (1.0 + i%3))
		match tipo:
			1: draw_line(q, q + lado.rotated(t) * raio, cor, 9*(1-t))
			2: estrela(q, 22 * (1-t), Color(OURO,1-t))
			3: draw_circle(q - Vector2(0,100*t), 12 + 23*t, Color(BRANCO, (1-t)*0.6))
			4: draw_circle(p + lado.rotated(6*t) * raio * (2-t), 23*(1-t), cor)
			_: draw_circle(q + Vector2(0, 120*t*t), 12*(1-t), cor)
	partir(ALVOS, tipo, p, raio*2.6, t)


func _suprema(tipo: int, p: Vector2, t: float, cor: Color) -> void:
	match tipo:
		0: pintura(ALVOS, 5, p + Vector2(220, -480) * maxf(0, 1-3*t), 370, Color(Color.WHITE, 1-t))
		1: draw_line(Vector2(720*t, 0), Vector2(720*t, jogo.centro.y-235), cor, 96)
		2:
			for i in 3:
				if t > i*0.25:
					var x := p.x + 92*(i-1)
					draw_polyline([Vector2(x,0), Vector2(x-64,p.y/2), Vector2(x+29,p.y/2), p], cor, 14, true)
		3: draw_rect(Rect2(0, jogo.centro.y*(1-t)-230, 720, 95), cor)
		4:
			for i in 7:
				anel(Vector2(360 + sin(13*t+i)*36, p.y-i*30), 68+17*i, cor, 7)


func _moldura(area: Rect2, cor: Color, fundo: Color = FUNDO) -> void:
	caixa(area, fundo, 25, cor, 3)
	caixa(area.grow(-8), Color.TRANSPARENT, 18, Color(cor, 0.34))
	for x: float in [area.position.x, area.end.x]:
		estrela(Vector2(x, area.get_center().y), 10, cor)


func _botao(indice: int, frase: String, principal: bool = false) -> void:
	var area := jogo.area_botao(indice)
	var pressionado := jogo.acao == Partida.Acao.BOTAO and area.has_point(jogo.toque)
	_moldura(area, OURO if principal else BORDA, Color("7f412f") if pressionado else (Color("553175") if principal else FUNDO))
	texto(frase, area.get_center(), 35, OURO if principal else BRANCO)


func _cartas() -> void:
	var centro := Vector2(360, jogo.altura / 2)
	legenda("Nível %d" % jogo.nivel, centro - Vector2(0,386), 66, OURO)
	legenda("Escolha uma melhoria", centro - Vector2(0,303), 34)
	legenda("Magia no nível 5 + amuleto da mesma cor", centro + Vector2(0,511), 26)
	legenda("liberam a forma suprema.", centro + Vector2(0,551), 26, OURO)
	for i in 3:
		var area := jogo.area_botao(i)
		var carta := jogo.cartas[i]
		var tipo := carta % 5
		var cor: Color = Gesto.CORES[tipo]
		var p := area.position
		var nome: String = TITULOS[carta]
		_moldura(area, cor)
		var icone := p + Vector2(83,84)
		if carta >= 10 and carta < 15:
			halo(icone, 96, cor)
			estrela(icone, 77, OURO)
		pintura(ICONES, 5 if carta == 16 else tipo, icone, 108)
		if carta < 10:
			nome += "  %d/%d" % [jogo.poderes[carta] + 1, 5 if carta < 5 else 3]
		if carta >= 5 and carta < 10:
			legenda("Amuleto", icone + Vector2(0, 52), 22, OURO)
		texto(nome, p + Vector2(375,53), 38, cor)
		texto(LEGENDAS[carta], p + Vector2(375,111), 26, BRANCO, false)
	if jogo.trocas:
		_botao(3, "Trocar cartas  ×%d" % jogo.trocas)


func _estrelas(p: Vector2, quantidade: int, tamanho: float) -> void:
	for i in 3:
		var centro := p + Vector2((i-1)*tamanho*2.4, 0)
		var vertices := PackedVector2Array()
		for j in 10:
			vertices.append(centro + Vector2.from_angle(-PI/2 + j*PI/5)*tamanho*(1.0 if j%2==0 else 0.48))
		forma(vertices, OURO if i < quantidade else VINHO, BORDA, 2)


func _mapa() -> void:
	var meio := jogo.altura / 2
	var progresso := jogo.progresso
	legenda("Dedo-de-Mago", Vector2(360, meio-553), 61, OURO)
	legenda("Escolha seu caminho", Vector2(360, meio-473), 32)
	for i in 5:
		var area := jogo.area_botao(i)
		var p := area.position
		var aberta := progresso.liberada(i)
		_moldura(area, OURO if aberta else Color("726581"))
		pintura(CHEFES, i, p + Vector2(76,63), 111, Color.WHITE if aberta else Color("858097"))
		texto(Progresso.FASES[i], p + Vector2(295,43), 31, BRANCO if aberta else APAGADO)
		if aberta:
			texto("Recorde   %d" % progresso.recordes[i], p + Vector2(295,87), 25, OURO, false)
			_estrelas(p+Vector2(524,62), progresso.estrelas[i], 21)
		else:
			texto("Vença a fase %d" % i, p + Vector2(295,87), 25, APAGADO, false)
			legenda("%02d" % (i + 1), p + Vector2(524,62), 40, APAGADO)
	var torre := jogo.area_botao(5)
	_moldura(torre, GELO if progresso.liberada(1) else APAGADO, Color("1a2145"))
	texto("Torre sem Fim", torre.get_center() - Vector2(0,23), 34, GELO)
	var info := "Vença a Coroa de Gelo"
	if progresso.liberada(1):
		info = "Semana  %d     •     Recorde  %d" % [progresso.semanal, progresso.recordes[5]]
	texto(info, torre.get_center() + Vector2(0,24), 26, BRANCO, false)
	if progresso.loja_aberta():
		_botao(6, "Loja      %d" % progresso.saldo, true)
		pintura(ICONES, 5, jogo.area_botao(6).get_center() - Vector2(156,0), 62)


func _loja() -> void:
	var meio := jogo.altura / 2
	var progresso := jogo.progresso
	var capas := jogo.tela == Partida.Tela.CAPAS
	legenda("Capas" if capas else "Loja", Vector2(217, meio-550), 56, OURO)
	pintura(ICONES, 5, Vector2(457, meio-550), 67)
	legenda(str(progresso.saldo), Vector2(564, meio-550), 38)
	var ajuda := "Toque para equipar ou remover" if capas else "Melhorias para a campanha"
	legenda(ajuda if jogo.aviso_loja.is_empty() else jogo.aviso_loja, Vector2(360, meio-473), 29)
	var total := 5 if capas else 6
	for i in total:
		var item := i + 6 if capas else i
		var area := jogo.area_botao(i)
		var p := area.position
		var nivel := progresso.compras[item]
		var completo: bool = nivel == Progresso.LIMITES[item]
		var cor := OURO if completo or progresso.saldo >= progresso.preco(item) else APAGADO
		_moldura(area, cor)
		if capas:
			draw_texture_rect(LIVRO, Rect2(p + Vector2(33,13), Vector2(129,86)), false, Color.WHITE.lerp(Gesto.CORES[i],0.45))
			texto(Progresso.CAPAS[i], p + Vector2(286,55), 34, Gesto.CORES[i])
		else:
			texto("%s  %d/%d" % [Progresso.ITENS[i], nivel, Progresso.LIMITES[item]], p + Vector2(221,34), 31, OURO)
			texto(Progresso.DESCRICOES[i], p + Vector2(221,76), 25, BRANCO, false)
		if completo:
			var estado := "Em uso" if progresso.capa == i else "Equipar"
			texto(estado if capas else "Máximo", p + Vector2(517,55), 28, cor)
		else:
			pintura(ICONES, 5, p + Vector2(477,55), 48)
			texto(str(progresso.preco(item)), p + Vector2(553,55), 31, cor)
	_botao(total, "Melhorias" if capas else "Capas do livro", true)
	_botao(total+1, "Voltar às fases")


func _resultado() -> void:
	var centro := Vector2(360, jogo.altura / 2)
	var pausa := jogo.tela == Partida.Tela.PAUSA
	var vitoria := jogo.tela == Partida.Tela.VITORIA
	var titulo := "Pausa" if pausa else ("Vitória!" if vitoria else "Fim da partida")
	if vitoria and jogo.fase == 4:
		titulo = "Castelo salvo!"
	_moldura(Rect2(centro - Vector2(314,421), Vector2(628,842)), OURO)
	if vitoria:
		_estrelas(centro-Vector2(0,343), jogo.estrelas, 39)
	else:
		estrela(centro-Vector2(0,343), 40, OURO)
	texto(titulo, centro - Vector2(0,254), 55, OURO)
	texto("%d pontos   •   %d moedas" % [jogo.pontos, jogo.ganhos], centro - Vector2(0,167), 32)
	texto("Melhor sequência   %d" % jogo.melhor, centro - Vector2(0,104), 30, BRANCO, false)
	var recorde := jogo.progresso.recordes[5 if jogo.torre else jogo.fase]
	texto("Recorde   %d" % recorde, centro - Vector2(0,46), 30, OURO)
	_botao(0, "Continuar" if pausa else "Jogar de novo", true)
	if pausa:
		_botao(1, "Som ligado" if Sons.ligado else "Som desligado")
		_botao(2, "Sair para as fases")
	else:
		_botao(1, "Fases e Loja" if jogo.progresso.loja_aberta() else "Fases")
		if vitoria and jogo.fase < 4:
			_botao(2, "Próxima fase", true)
