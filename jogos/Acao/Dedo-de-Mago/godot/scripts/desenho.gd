class_name Desenho
extends Node2D

const TINTA := Color("16102f")
const OURO := Color("ffda91")
const MENTA := Color("65f4d3")
const GELO := Color("5de6ff")
const ROSA := Color("ff6686")
const BRANCO := Color("fff8ef")


func texto(frase: String, centro: Vector2, tamanho: int, cor: Color = BRANCO, grosso: bool = true) -> void:
	var fonte := ThemeDB.fallback_font
	var origem := centro - Vector2(fonte.get_string_size(frase, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x / 2, -tamanho * 0.34)
	if grosso:
		draw_string_outline(fonte, origem, frase, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, 2, cor)
	draw_string(fonte, origem, frase, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)


func caixa(area: Rect2, cor: Color, raio: int, borda: Color = Color.TRANSPARENT, largura: int = 2) -> void:
	var estilo := StyleBoxFlat.new()
	estilo.bg_color = cor
	estilo.set_corner_radius_all(raio)
	estilo.set_border_width_all(largura)
	estilo.border_color = borda
	draw_style_box(estilo, area)


func anel(p: Vector2, r: float, cor: Color, largura: float = 3) -> void:
	draw_arc(p, r, 0, TAU, 60, cor, largura, true)


func halo(p: Vector2, r: float, cor: Color) -> void:
	for i in 6:
		draw_circle(p, r * (1.0 - i * 0.1), Color(cor, 0.036 + i * 0.013))


func estrela(p: Vector2, r: float, cor: Color) -> void:
	var vertices := PackedVector2Array()
	for i in 8:
		vertices.append(p + Vector2.RIGHT.rotated(i * PI / 4) * r * (1.0 if i % 2 == 0 else 0.3))
	draw_colored_polygon(vertices, cor)


func forma(vertices: PackedVector2Array, cor: Color, contorno: Color = Color.TRANSPARENT, espessura: float = 4) -> void:
	draw_colored_polygon(vertices, cor)
	if contorno.a > 0:
		vertices.append(vertices[0])
		draw_polyline(vertices, contorno, espessura, true)


func simbolo(tipo: int, centro: Vector2, passo: float, cor: Color, grade: bool = true) -> void:
	if grade:
		for numero in range(1, 10):
			draw_circle(centro + Gesto.deslocamento(numero) * passo, passo * 0.14, Color(BRANCO, 0.35))
	var caminho := PackedVector2Array()
	for numero: int in Gesto.TRACOS[tipo]:
		caminho.append(centro + Gesto.deslocamento(numero) * passo)
	draw_polyline(caminho, cor, passo * 0.25, true)
	for p in caminho:
		draw_circle(p, passo * 0.21, cor, true, -1, true)


const ALVOS := preload("res://arte/alvos.png")
const CHEFES := preload("res://arte/chefes.png")
const ICONES := preload("res://arte/medalhoes.png")
const LIVRO := preload("res://arte/livro.png")
const CAMINHO := preload("res://arte/caminho.png")
const LUGARES := preload("res://arte/cenarios.png")


func regiao(indice: int) -> Rect2:
	return Rect2(512 * (indice % 3), 512 * int(indice >= 3), 512, 512)


func pintura(atlas: Texture2D, indice: int, p: Vector2, lado: float, tom: Color = Color.WHITE) -> void:
	var origem := regiao(indice)
	if atlas == ICONES:
		origem = Rect2(origem.position + Vector2(40 - (indice % 3) * 16, 9), Vector2(460, 460))
	if atlas == CHEFES and indice == 4:
		origem = origem.grow(-9)
	draw_texture_rect_region(atlas, Rect2(p - Vector2.ONE * lado / 2, Vector2.ONE * lado), origem, tom)


func partir(atlas: Texture2D, indice: int, p: Vector2, lado: float, t: float) -> void:
	var tiras := 2 if indice == 2 and atlas == ALVOS else 6
	for i in tiras:
		var x := (i + 0.5) / tiras - 0.5
		var origem := regiao(indice)
		origem.position.x += origem.size.x * i / tiras
		origem.size.x /= tiras
		var deslocamento := lado * Vector2(x * (1 + 2.3*t), t * (1.6*t - 0.9 - absf(x)))
		draw_set_transform(p + deslocamento, x * t * 5)
		var tamanho := Vector2(lado / tiras, lado) * (1 - 0.55*t)
		draw_texture_rect_region(atlas, Rect2(-tamanho/2, tamanho), origem, Color(Color.WHITE, 1 - t))
	draw_set_transform(Vector2.ZERO)


func legenda(frase: String, p: Vector2, tamanho: int, cor: Color = BRANCO) -> void:
	var fonte := ThemeDB.fallback_font
	var origem := p - Vector2(fonte.get_string_size(frase, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x / 2, -tamanho * 0.34)
	draw_string_outline(fonte, origem, frase, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, 10, TINTA)
	texto(frase, p, tamanho, cor)
