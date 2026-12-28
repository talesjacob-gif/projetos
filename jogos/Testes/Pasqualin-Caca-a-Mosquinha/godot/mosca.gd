extends Node2D

const LARGURA := 133.0
const ALTURA := 65.0
const RITMOS := [0.78, 1.02, 1.27, 1.48, 1.75]
var voo := 0.0
var tempo := 0.0

func voar(delta: float, pontos: int) -> void:
    tempo += delta
    voo += delta * RITMOS[mini(pontos, RITMOS.size() - 1)]
    var fase := voo + pontos * 2.31
    position = Vector2(195.0 + LARGURA * sin(fase), 251.0 + ALTURA * sin(1.85 * fase + 0.71) + 9.0 * sin(tempo * 4.0))
    rotation = cos(fase) * 0.25
    queue_redraw()

func _draw() -> void:
    for lado in [-1, 1]:
        draw_set_transform(Vector2(lado * 10, -10), lado * (0.9 + 0.33 * sin(tempo * 52.0)), Vector2(0.53, 1))
        draw_circle(Vector2(0, -8), 15, Color("426b63"))
        draw_circle(Vector2(0, -8), 13.5, Color("f8fff4"))
        draw_circle(Vector2(0, -6), 11, Color("baebdb"))
    draw_set_transform(Vector2.ZERO)
    draw_circle(Vector2(0, 3), 16, Color("183b33"))
    draw_circle(Vector2(0, 2), 14, Color("ed8a38"))
    draw_circle(Vector2.ZERO, 13, Color("ffd758"))
    for lado in [-1, 1]:
        draw_circle(Vector2(lado * 7, 1), 7, Color("10252b"))
        draw_circle(Vector2(lado * 7 - 2, -1), 2.3, Color.WHITE)
