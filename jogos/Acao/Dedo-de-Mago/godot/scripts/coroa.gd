extends Desenho

@onready var jogo: Partida = get_parent()


func _process(_delta: float) -> void:
	visible = jogo.chefe


func _draw() -> void:
	forma([Vector2(-310,-116),Vector2(-145,-32),Vector2(0,-153),Vector2(145,-32),
		Vector2(310,-116),Vector2(259,97),Vector2(-259,97)], Color("427ed1"), GELO, 9)
	draw_line(Vector2(-255,95),Vector2(255,95),BRANCO,12)
	for x in [-310,0,310]:
		estrela(Vector2(x,-116 if x else -153), 23, BRANCO)
