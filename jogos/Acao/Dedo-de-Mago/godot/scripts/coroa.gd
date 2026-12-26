extends Desenho

const AZUL := Color("427ed1")
@onready var jogo: Partida = get_parent()


func _process(_delta: float) -> void:
	visible = jogo.chefe and jogo.quebra < 1.0
	if jogo.tela == Partida.Tela.QUEBRA:
		modulate.a = 1.0 - smoothstep(0.4, 1, jogo.quebra)
		queue_redraw()


func _draw() -> void:
	var t := jogo.quebra
	var meio := Vector2(0, -153)
	if t == 0:
		forma([Vector2(-310,-116),Vector2(-145,-32),meio,Vector2(145,-32),
			Vector2(310,-116),Vector2(259,97),Vector2(-259,97)], AZUL, GELO, 9)
		draw_line(Vector2(-255,95),Vector2(255,95),BRANCO,12)
		for x in [-310,0,310]:
			estrela(Vector2(x,-116 if x else -153), 23, BRANCO)
		return
	# As duas metades se afastam e caem. A ponta central se solta primeiro.
	for lado: int in [-1, 1]:
		draw_set_transform(Vector2(lado * 98 * t, 420 * t * t - 115 * t), -lado * t * 0.58, Vector2(lado, 1))
		forma([Vector2(0, 20),Vector2(145,-32),Vector2(310,-116),
			Vector2(259,97),Vector2(26,97),Vector2(47,62)], AZUL, GELO, 8)
		draw_line(Vector2(26,95),Vector2(255,95),BRANCO,12)
		estrela(Vector2(310,-116),23,BRANCO)
	draw_set_transform(Vector2(0, 510 * t * t - 260 * t), t * 1.5)
	forma([Vector2(-145,-32),meio,Vector2(145,-32),Vector2(0,20)], AZUL, GELO, 8)
	estrela(meio, 23, BRANCO)
