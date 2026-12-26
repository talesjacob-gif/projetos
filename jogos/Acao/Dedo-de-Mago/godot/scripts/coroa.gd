extends Desenho

@onready var jogo: Partida = get_parent()


func _process(_delta: float) -> void:
	visible = jogo.chefe
	if visible:
		queue_redraw()


func _draw() -> void:
	var t := jogo.tempo
	var p := Vector2(0, -19 + 6 * sin(t * 2))
	var tamanho := minf(343, position.y - 1)
	var tipo := jogo.fase
	if jogo.quebra > 0:
		partir(CHEFES, tipo, p, tamanho, jogo.quebra)
		anel(p, 310 * jogo.quebra, Color(OURO, 1 - jogo.quebra), 9)
		return
	halo(p, tamanho * 0.78, Gesto.CORES[tipo])
	pintura(CHEFES, tipo, p, tamanho, Color("82879c") if jogo.fechada else Color.WHITE)
	if jogo.fechada:
		caixa(Rect2(-114, p.y - 43, 228, 62), Color("35374a"), 17, Color("a5b4d0"), 6)
		for i in range(-3, 4):
			draw_line(Vector2(i*27,p.y-31), Vector2(i*27,p.y+6), TINTA, 12)
	if jogo.incendio:
		pintura(ALVOS, 5, p + Vector2(0, 55), 80 + 20 * (jogo.relogio - 6))
