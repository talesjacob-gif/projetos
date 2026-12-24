extends Node2D
# Um visitante atrás do vidro fosco. Desenha formas brancas; o cenário pinta
# de sombra e mostra só onde o vidro é claro. Coordenadas: o retângulo do
# vidro (480 x 530), com o parapeito em y = 515.

const INCLINACAO := -0.16  # todos inclinam a cabeça para o mesmo lado
const MEIO := 240.0

# altura da cabeça, raio, altura e largura dos ombros
const TIPOS := {
	"senhora": {"cabeca": Vector2(0, 300), "raio": 32.0, "ombro": 350.0, "largura": 186.0},
	"mulher": {"cabeca": Vector2(0, 252), "raio": 30.0, "ombro": 306.0, "largura": 200.0},
	"jovem": {"cabeca": Vector2(0, 268), "raio": 30.0, "ombro": 322.0, "largura": 196.0},
	"menina": {"cabeca": Vector2(0, 382), "raio": 29.0, "ombro": 428.0, "largura": 128.0},
}

const GESTOS_SOLTOS := {
	"senhora": ["ajeitar", "bater", "parado"],
	"mulher": ["relogio", "tamborilar", "relogio", "parado"],
	"jovem": ["balancar", "parado", "olhar_lado"],
	"menina": ["pular", "acenar", "pular", "parado"],
}

var tipo: String = ""
var gesto: String = "parado"
var _t: float = 0.0
var _t_gesto: float = 0.0
var _proximo_gesto: float = 3.0
var _deslize: float = 0.0  # deslocamento lateral ao entrar e sair


func _ready() -> void:
	set_process(true)


func mostrar(novo_tipo: String) -> void:
	tipo = novo_tipo
	gesto = "parado"
	_deslize = -60.0
	create_tween().tween_property(self, "_deslize", 0.0, 1.6).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	_proximo_gesto = 2.5
	queue_redraw()


func sair() -> void:
	create_tween().tween_property(self, "_deslize", 70.0, 1.6).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)


func fazer(nome: String) -> void:
	gesto = nome
	_t_gesto = 0.0


func _process(delta: float) -> void:
	_t += delta
	if tipo == "":
		return
	_t_gesto += delta
	if gesto != "parado" and _t_gesto > 2.6:
		gesto = "parado"
		_t_gesto = 0.0
	_proximo_gesto -= delta
	if _proximo_gesto <= 0.0:
		var lista: Array = GESTOS_SOLTOS.get(tipo, ["parado"])
		fazer(lista[randi() % lista.size()])
		_proximo_gesto = randf_range(4.0, 8.0)
	queue_redraw()


func _draw() -> void:
	if tipo == "" or not TIPOS.has(tipo):
		return
	var d: Dictionary = TIPOS[tipo]
	var g := _t_gesto
	var respira := sin(_t * 1.6) * 2.0
	var x := MEIO + _deslize
	var cab: Vector2 = d["cabeca"] + Vector2(x, respira)
	var ombro: float = d["ombro"] + respira
	var larg: float = d["largura"]
	var r: float = d["raio"]
	var incl := INCLINACAO

	match gesto:
		"pular":
			var s := absf(sin(g * 5.0)) * 14.0 * (1.0 - g / 2.6)
			cab.y -= s
			ombro -= s
		"balancar":
			var s2 := sin(g * 3.0) * 8.0
			cab.x += s2
			x += s2 * 0.6
		"olhar_lado":
			incl += sin(minf(g, 1.0) * PI) * -0.12
			cab.x -= sin(minf(g / 2.6, 1.0) * PI) * 6.0
		"relogio":
			incl += 0.1 * sin(minf(g, 2.0) / 2.0 * PI)
			cab.y += 6.0 * sin(minf(g, 2.0) / 2.0 * PI)
		"ajeitar":
			incl += -0.06 * sin(minf(g, 2.0) / 2.0 * PI)

	# corpo: ombros arredondados descendo até o parapeito
	var pescoco := r * 0.42
	var queda := 14.0 if tipo == "senhora" else 4.0
	var corpo := PackedVector2Array([
		Vector2(x - pescoco, ombro - 16),
		Vector2(x - larg * 0.3, ombro - 8 + queda * 0.5),
		Vector2(x - larg * 0.44, ombro + queda),
		Vector2(x - larg * 0.5, ombro + 26 + queda),
		Vector2(x - larg * 0.53, 560),
		Vector2(x + larg * 0.53, 560),
		Vector2(x + larg * 0.5, ombro + 26 + queda),
		Vector2(x + larg * 0.44, ombro + queda),
		Vector2(x + larg * 0.3, ombro - 8 + queda * 0.5),
		Vector2(x + pescoco, ombro - 16),
	])
	draw_colored_polygon(corpo, Color.WHITE)
	draw_circle(Vector2(x - larg * 0.4, ombro + 14 + queda), 16.0, Color.WHITE)
	draw_circle(Vector2(x + larg * 0.4, ombro + 14 + queda), 16.0, Color.WHITE)
	# pescoço
	draw_rect(Rect2(cab.x - r * 0.38, cab.y + r * 0.5, r * 0.76, ombro - cab.y - r * 0.2), Color.WHITE)

	_desenhar_bracos(x, ombro, larg, cab, r, g)

	# cabeça inclinada, girando no pescoço
	var pivo := cab + Vector2(0, r * 0.9)
	draw_set_transform(pivo, incl, Vector2.ONE)
	var c := cab - pivo
	_desenhar_cabeca(c, r)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _desenhar_cabeca(c: Vector2, r: float) -> void:
	var w := Color.WHITE
	_elipse(c, Vector2(r * 0.86, r), w)
	match tipo:
		"senhora":
			draw_circle(c + Vector2(r * 0.55, -r * 0.78), r * 0.38, w)  # coque
			_elipse(c + Vector2(0, -r * 0.2), Vector2(r * 0.98, r * 0.8), w)
		"mulher":
			_elipse(c + Vector2(0, -r * 0.15), Vector2(r * 1.05, r * 0.95), w)
			draw_rect(Rect2(c.x - r * 1.02, c.y - r * 0.2, r * 0.42, r * 1.2), w)
			draw_rect(Rect2(c.x + r * 0.6, c.y - r * 0.2, r * 0.42, r * 1.2), w)
		"jovem":
			# capuz
			_elipse(c + Vector2(0, -r * 0.1), Vector2(r * 1.25, r * 1.25), w)
			draw_rect(Rect2(c.x - r * 1.2, c.y, r * 2.4, r * 1.5), w)
		"menina":
			# maria-chiquinhas caindo dos lados
			_elipse(c + Vector2(-r * 1.08, r * 0.15), Vector2(r * 0.3, r * 0.55), w)
			_elipse(c + Vector2(r * 1.08, r * 0.15), Vector2(r * 0.3, r * 0.55), w)
			draw_line(c + Vector2(-r * 0.75, -r * 0.45), c + Vector2(-r * 1.05, -r * 0.25), w, 7.0)
			draw_line(c + Vector2(r * 0.75, -r * 0.45), c + Vector2(r * 1.05, -r * 0.25), w, 7.0)


func _desenhar_bracos(x: float, ombro: float, larg: float, cab: Vector2, r: float, g: float) -> void:
	var w := Color.WHITE
	var esq := Vector2(x - larg * 0.4, ombro + 12)
	var dir := Vector2(x + larg * 0.4, ombro + 12)
	var grossura := 30.0 if tipo != "menina" else 22.0
	var sobe := sin(minf(g, 2.6) / 2.6 * PI)
	match gesto:
		"bater":
			var mao := dir.lerp(Vector2(x + 50, cab.y + 20), sobe)
			if sobe > 0.3:
				mao.x += sin(g * 9.0) * 4.0 * sobe
			_braco(dir, mao, grossura, w)
		"acenar":
			var mao2 := dir.lerp(Vector2(x + 75, cab.y - 30), sobe) + Vector2(sin(g * 10.0) * 12.0 * sobe, 0)
			_braco(dir, mao2, grossura, w)
		"ajeitar":
			_braco(dir, dir.lerp(cab + Vector2(r * 0.7, r * 0.1), sobe), grossura, w)
		"relogio":
			var pulso := esq.lerp(Vector2(x + 10, ombro + 70), sobe)
			_braco(esq, pulso, grossura, w)
			_braco(dir, dir.lerp(Vector2(x + 30, ombro + 78), sobe), grossura, w)
		"tamborilar":
			var p := Vector2(x + 60, 505 - absf(sin(g * 12.0)) * 6.0)
			_braco(dir, dir.lerp(p, sobe), grossura, w)
	if tipo == "jovem" and gesto != "bater":
		# braços cruzados, de cara fechada
		draw_rect(Rect2(x - larg * 0.42, ombro + 55, larg * 0.84, 34), w)
	if tipo == "mulher":
		# alça da bolsa
		draw_line(Vector2(x - larg * 0.28, ombro - 4), Vector2(x + larg * 0.45, ombro + 150), w, 6.0)


func _braco(de: Vector2, ate: Vector2, grossura: float, cor: Color) -> void:
	draw_line(de, ate, cor, grossura)
	draw_circle(ate, grossura * 0.55, cor)


func _elipse(c: Vector2, raios: Vector2, cor: Color) -> void:
	var pts := PackedVector2Array()
	for i in 28:
		var a := TAU * i / 28.0
		pts.append(c + Vector2(cos(a) * raios.x, sin(a) * raios.y))
	draw_colored_polygon(pts, cor)
