extends Control
# O livro de registros. Cada página tem a sua letra: quanto maior o
# "tremido", mais solta e torta fica a escrita.

var paginas: Array = []  # cada uma: {"titulo": String, "linhas": Array, "tremido": int}
var pagina: int = 0
var fonte: Font = preload("res://fontes/DejaVuSerif-Italic.ttf")
var fonte_reta: Font = preload("res://fontes/DejaVuSerif.ttf")

const TINTA := Color(0.16, 0.12, 0.2)
const ESPELHAR := "NSRJZEK"  # letras que às vezes saem viradas


func _draw() -> void:
	var r := Rect2(Vector2.ZERO, size)
	draw_rect(r, Color(0.86, 0.79, 0.62))
	# manchas e bordas queimadas pelo tempo
	var rng := RandomNumberGenerator.new()
	rng.seed = 99 + pagina
	for i in 30:
		var p := Vector2(rng.randf() * size.x, rng.randf() * size.y)
		draw_circle(p, rng.randf_range(10, 50), Color(0.6, 0.45, 0.25, 0.05))
	for i in 12:
		var t := float(i) / 12.0
		draw_rect(r.grow(-i * 2.0), Color(0.35, 0.22, 0.1, 0.06 * (1.0 - t)), false, 2.0)
	for i in range(1, 12):
		draw_line(Vector2(30, 70 + i * 32), Vector2(size.x - 30, 70 + i * 32), Color(0.4, 0.45, 0.6, 0.18), 1.0)
	draw_line(Vector2(80, 0), Vector2(80, size.y), Color(0.7, 0.3, 0.3, 0.25), 1.5)
	if paginas.is_empty():
		return
	var pg: Dictionary = paginas[clampi(pagina, 0, paginas.size() - 1)]
	draw_string(fonte_reta, Vector2(96, 44), pg.get("titulo", ""), HORIZONTAL_ALIGNMENT_LEFT, -1, 20, Color(0.35, 0.25, 0.15))
	draw_string(fonte_reta, Vector2(size.x - 120, 44), "pág. %d" % (pagina + 1), HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color(0.35, 0.25, 0.15, 0.7))
	var tremido: int = pg.get("tremido", 0)
	var y := 96.0
	for linha in pg.get("linhas", []):
		y = _escrever(str(linha), Vector2(96, y), tremido, rng) + 12.0


# Escreve letra por letra, com a mão ficando menos firme a cada página.
func _escrever(texto: String, inicio: Vector2, tremido: int, rng: RandomNumberGenerator) -> float:
	var tam := 22 + tremido * 3
	var f: Font = fonte if tremido < 3 else fonte_reta
	if tremido >= 4:
		texto = texto.to_upper()
	var amp := tremido * 1.2
	var gira := tremido * 0.05
	var x := inicio.x
	var y := inicio.y
	var largura_max := size.x - 40.0
	var palavras := texto.split(" ")
	for palavra in palavras:
		var w := f.get_string_size(palavra + " ", HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x * (1.0 + tremido * 0.06)
		if x + w > largura_max and x > inicio.x:
			x = inicio.x
			y += tam * 1.45
		for ch in palavra + " ":
			var off := Vector2(rng.randf_range(-amp, amp) * 0.4, rng.randf_range(-amp, amp))
			var ang := rng.randf_range(-gira, gira)
			var esc := Vector2(1.0 + rng.randf_range(-0.04, 0.12) * tremido * 0.5, 1.0 + rng.randf_range(-0.05, 0.1) * tremido * 0.5)
			if tremido >= 4 and ESPELHAR.contains(ch) and rng.randf() < 0.5:
				esc.x = -esc.x
			var cw := f.get_string_size(ch, HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x
			var centro := Vector2(x + cw / 2.0, y) + off
			draw_set_transform(centro, ang, esc)
			draw_string(f, Vector2(-cw / 2.0, 0), ch, HORIZONTAL_ALIGNMENT_LEFT, -1, tam, TINTA)
			x += cw * (1.0 + tremido * 0.06)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	return y + tam * 1.45
