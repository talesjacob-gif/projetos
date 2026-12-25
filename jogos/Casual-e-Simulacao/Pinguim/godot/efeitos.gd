extends Node2D

const CORACAO := preload("res://simbolos/coracao.svg")
const PEDRA := preload("res://simbolos/pedra.svg")
const PEIXE := preload("res://simbolos/peixe.svg")
const LIMAO := preload("res://simbolos/limao.svg")
const MAX_PARTICULAS := 68
var cor_pedra := Color("d9b36c")
var particulas: Array[Dictionary] = []

func soltar(tipo: String, origem: Vector2, quantidade: int = 1) -> void:
	for i in quantidade:
		var v := Vector2(randf_range(-165,165), randf_range(-340,-150))
		var tamanho := randf_range(36,68)
		var gravidade := 260.0
		var vida := 1.18
		match tipo:
			"floco":
				origem.x = randf_range(96,654)
				v = Vector2(randf_range(-52,52),randf_range(25,167))
				gravidade = 685
				tamanho = randf_range(4,12)
				vida = 1.6
			"neve":
				v *= 2.1
				gravidade = 1050
				tamanho = randf_range(4,16)
			"pedra":
				v = Vector2(0,-130)
				gravidade = 120
				tamanho = 160
				vida = 1.8
			"bolha", "z":
				v = Vector2(87,-176)
				gravidade = 0
				tamanho = 58
			"limao":
				v = Vector2(405,-85)
				gravidade = 1550
				tamanho = 100
			"anel":
				vida = 0.35
				v = Vector2.ZERO
				gravidade = 0
		if particulas.size() >= MAX_PARTICULAS:
			particulas.pop_front()
		particulas.append({"tipo":tipo, "p":origem, "v":v, "g":gravidade,
			"tam":tamanho, "vida":vida, "tempo":0.0})

func lancar(comida: String, destino: Vector2, duracao: float) -> void:
	var origem := Vector2(100, 715)
	var g := 3300.0
	var v := (destino - origem) / duracao - Vector2(0, g * duracao / 2)
	particulas.append({"tipo":"comida", "p":origem, "v":v, "g":g, "tam":128,
		"vida":duracao, "tempo":0.0, "imagem":PEIXE if comida == "peixe" else LIMAO})

func _physics_process(delta: float) -> void:
	if particulas.is_empty():
		return
	for i in range(particulas.size()-1, -1, -1):
		var p := particulas[i]
		p.tempo += delta
		if p.tempo >= p.vida:
			particulas.remove_at(i)
			continue
		p.p += p.v * delta + Vector2(0, p.g * delta * delta / 2)
		p.v.y += p.g * delta
	queue_redraw()

func _draw() -> void:
	for p in particulas:
		var t: float = p.tempo / p.vida
		var r: float = p.tam
		var cor := Color(1,1,1,minf(1, (1-t)*4))
		match p.tipo:
			"anel", "bolha":
				var raio := 12 + t * (76 if p.tipo == "anel" else 32)
				draw_arc(p.p, raio, 0, TAU, 36, cor, 4, true)
				if p.tipo == "bolha":
					draw_arc(p.p, raio*0.74, 3.6, 4.7, 10, cor, 5, true)
			"z":
				draw_string(ThemeDB.fallback_font, p.p, "Z", HORIZONTAL_ALIGNMENT_LEFT, -1, int(r*t+20), cor)
			"neve", "floco":
				draw_circle(p.p,r,cor,true,-1,true)
			"estrela":
				draw_star(p.p, r, Color("ffd182") * cor)
			_:
				var textura: Texture2D = p.get("imagem", CORACAO)
				if p.tipo == "pedra":
					textura = PEDRA
					cor *= cor_pedra / Color("d9b36c")
				elif p.tipo == "limao":
					textura = LIMAO
				elif p.tipo == "comida":
					r *= 1.0 - 0.6*t
					cor = Color.WHITE
				draw_texture_rect(textura, Rect2(p.p - Vector2.ONE*r/2, Vector2.ONE*r), false, cor)

func draw_star(p: Vector2, raio: float, cor: Color) -> void:
	var pontos := PackedVector2Array()
	for i in 8:
		pontos.append(p + Vector2.UP.rotated(i*PI/4) * raio * (0.24 if i%2 else 0.64))
	draw_colored_polygon(pontos,cor)
