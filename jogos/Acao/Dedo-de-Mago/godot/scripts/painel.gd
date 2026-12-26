extends Desenho

const TITULOS := ["Fogo", "Luz", "Raio", "Pólvora", "Lente do Mago", "Ampulheta"]
const LEGENDAS := [
	"Explode em uma área maior.", "Atravessa alvos atrás.", "Salta para outros alvos.",
	"Amplia a explosão de Fogo.", "Mais mira e tempo de crítico.", "Alvos 10% mais lentos."
]
@onready var jogo: Partida = get_parent()


func _process(_delta: float) -> void:
	queue_redraw()


func _draw() -> void:
	_placar()
	_efeitos()
	if jogo.ferido > jogo.tempo:
		draw_rect(Rect2(0,0,720,jogo.altura), Color(ROSA, jogo.ferido - jogo.tempo), false, 32)
	if jogo.tela not in [Partida.Tela.JOGO, Partida.Tela.QUEBRA]:
		draw_rect(Rect2(0,0,720,jogo.altura), Color("100c29dc"))
		if jogo.tela == Partida.Tela.CARTAS:
			_cartas()
		else:
			_resultado()


func _placar() -> void:
	for i in 3:
		var p := Vector2(56 + i * 52, 62)
		var cor := ROSA if jogo.vidas > i else Color("45385b")
		forma([p + Vector2(0,-29),p + Vector2(19,-4),p + Vector2(0,29),p + Vector2(-19,-4)], cor, cor.lightened(0.4), 3)
		forma([p + Vector2(0,-26),p + Vector2(0,0),p + Vector2(-17,-4)], cor.lightened(0.6))
		forma([p + Vector2(0,26),p + Vector2(0,0),p + Vector2(17,-4)], cor.darkened(0.38))
	texto("%06d" % jogo.pontos, Vector2(360,59), 49)
	anel(Partida.BOTAO_PAUSA.get_center(), 37, Color("9f91c9"))
	for x in [643,659]:
		draw_line(Vector2(x,51),Vector2(x,79),BRANCO,8)
	if jogo.chefe:
		texto("Coroa de Gelo", Vector2(360,122), 38, GELO)
		return
	texto("Nv. %d" % jogo.nivel, Vector2(78,123), 29, MENTA)
	caixa(Rect2(143,114,540,18), Color("574886"), 9)
	if jogo.essencia:
		caixa(Rect2(143,114,540 * minf(1, float(jogo.essencia) / Partida.POR_NIVEL),18), MENTA, 9)


func _efeitos() -> void:
	for voo in jogo.voos:
		var fim: Vector2 = voo.alvo.position if is_instance_valid(voo.alvo) else voo.fim
		var t: float = (jogo.tempo - voo.tempo) / Partida.DURACAO_VOO
		var p := jogo.centro.lerp(fim, t) + Vector2(68 * sin(PI * t), 0)
		var cor: Color = Gesto.CORES[voo.tipo]
		draw_line(jogo.centro, p, Color(cor,0.55), 18)
		halo(p, 78, cor)
		estrela(p, 52, cor)
		draw_circle(p, 18, BRANCO)
	for efeito in jogo.explosoes:
		var t: float = (jogo.tempo - efeito.tempo) / 0.6
		var p: Vector2 = efeito.p
		var cor := Color(efeito.cor, 1 - t)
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


func _cartas() -> void:
	var centro := Vector2(360,jogo.altura / 2)
	texto("Nível %d" % jogo.nivel, centro - Vector2(0,341), 66, OURO)
	texto("Escolha uma melhoria", centro - Vector2(0,266), 34)
	for i in 3:
		var area := jogo.area_botao(i)
		var carta := jogo.cartas[i]
		var tipo := carta % 3
		var cor: Color = Gesto.CORES[tipo]
		var p := area.position
		caixa(area, Color("2c224b"), 30, cor, 4)
		if carta >= 3:
			anel(p + Vector2(80,82), 56, cor, 3)
		if carta == Partida.AMPULHETA:
			var centro_icone := p + Vector2(80,82)
			draw_polyline([centro_icone + Vector2(-27,-33), centro_icone + Vector2(27,-33),
				centro_icone + Vector2(-27,33), centro_icone + Vector2(27,33),
				centro_icone + Vector2(-27,-33)], cor, 7, true)
		else:
			simbolo(tipo, p + Vector2(80,82), 33, cor)
		texto(TITULOS[carta] + "  +" + str(jogo.poderes[carta] + 1), p + Vector2(354,53), 40, cor)
		texto(LEGENDAS[carta], p + Vector2(354,111), 26, BRANCO, false)


func _resultado() -> void:
	var centro := Vector2(360,jogo.altura / 2)
	var titulo := "Pausa"
	var acao := "Continuar"
	var pausa := jogo.tela == Partida.Tela.PAUSA
	if not pausa:
		titulo = "Vitória!" if jogo.tela == Partida.Tela.VITORIA else "Fim da partida"
		acao = "Jogar de novo"
	caixa(Rect2(centro - Vector2(305,340), Vector2(610,680)), TINTA, 42, OURO, 3)
	estrela(centro - Vector2(0,270), 34, OURO)
	texto(titulo, centro - Vector2(0,181), 58, OURO)
	texto("%d pontos" % jogo.pontos, centro - Vector2(0,93), 40)
	texto("Melhor sequência   %d" % jogo.melhor, centro - Vector2(0,35), 32, BRANCO, false)
	var area := jogo.area_botao(0)
	caixa(area, MENTA, 32)
	texto(acao, area.get_center(), 38, TINTA)
	if pausa:
		area = jogo.area_botao(1)
		caixa(area, TINTA, 32, MENTA)
		texto("Som ligado" if Sons.ligado else "Som desligado", area.get_center(), 34, MENTA)
	else:
		texto("Recorde da fase   %d" % jogo.progresso.recorde, centro + Vector2(0,224), 32, OURO)
