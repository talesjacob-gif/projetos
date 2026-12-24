class_name Baus
extends Node2D
# Os três baús da sala do farol: desenho, escolha e a abertura com
# expectativa (tremor, fechadura, tampa rangendo e luz ou poeira).

signal abriu(indice: int)

const XS := [500.0, 800.0, 1100.0]
const CHAO := 600.0
const LARGURA := 150.0
const ALTURA := 96.0
const CORES := [Color(0.20, 0.42, 0.75), Color(0.75, 0.20, 0.17), Color(0.22, 0.58, 0.32)]

var selecionado: int = -1
var abertos: Array[float] = [0.0, 0.0, 0.0]   # 0 fechado, 1 tampa toda aberta
var vazio: Array[bool] = [false, false, false]
var tem_peca: Array[bool] = [false, false, false]
var _tremor: Array[float] = [0.0, 0.0, 0.0]
var _brilho: Array[float] = [0.0, 0.0, 0.0]
var _cadeado: Array[float] = [0.0, 0.0, 0.0]  # 0 preso, 1 caído
var _t: float = 0.0
var _particulas: Array[Dictionary] = []
var peca_pos: Vector2 = Vector2.ZERO
var peca_visivel: float = 0.0
var bilhete: float = 0.0
var bilhete_x: float = 500.0
var _luz: PointLight2D


func _ready() -> void:
	_luz = PointLight2D.new()
	_luz.texture = Luzes.redonda()
	_luz.color = Color(1.0, 0.82, 0.45)
	_luz.energy = 0.0
	_luz.texture_scale = 3.5
	add_child(_luz)


func area(i: int) -> Rect2:
	return Rect2(XS[i] - LARGURA * 0.5 - 10, CHAO - ALTURA - 40, LARGURA + 20, ALTURA + 60)


func indice_em(p: Vector2) -> int:
	for i in 3:
		if area(i).has_point(p):
			return i
	return -1


func _process(delta: float) -> void:
	_t += delta
	for i in 3:
		_tremor[i] = maxf(0.0, _tremor[i] - delta * 0.2)
		_brilho[i] = move_toward(_brilho[i], 1.0 if i == selecionado else 0.0, delta * 4.0)
	var vivas: Array[Dictionary] = []
	for p in _particulas:
		p["vida"] = float(p["vida"]) - delta
		p["p"] = (p["p"] as Vector2) + (p["v"] as Vector2) * delta
		p["v"] = (p["v"] as Vector2) + Vector2(0, float(p.get("g", 0.0))) * delta
		if float(p["vida"]) > 0.0:
			vivas.append(p)
	_particulas = vivas
	queue_redraw()


# A abertura inteira, em etapas. Quem chama espera com "await".
func abrir(i: int, certo: bool, com_suspense: bool = true) -> void:
	selecionado = -1
	if com_suspense:
		_tremor[i] = 0.9
		Som.tocar("bau_tremor", -2.0)
		await get_tree().create_timer(0.95).timeout
	_cadeado[i] = 0.01
	Som.tocar("fechadura", -2.0)
	var tw := create_tween()
	tw.tween_method(func(v: float) -> void: _cadeado[i] = v, 0.01, 1.0, 0.45).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
	await get_tree().create_timer(0.5).timeout
	Som.tocar("rangido", -1.0)
	var tw2 := create_tween()
	tw2.tween_method(func(v: float) -> void: abertos[i] = v, 0.0, 0.35, 0.5).set_trans(Tween.TRANS_SINE)
	tw2.tween_interval(0.25)
	tw2.tween_method(func(v: float) -> void: abertos[i] = v, 0.35, 1.0, 0.55).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	await tw2.finished
	var boca := Vector2(XS[i], CHAO - ALTURA)
	if certo:
		tem_peca[i] = true
		Som.tocar("acerto", 0.0)
		_luz.position = boca
		var tw3 := create_tween()
		tw3.tween_property(_luz, "energy", 2.2, 0.4)
		for k in 46:
			var ang := randf_range(-PI * 0.9, -PI * 0.1)
			_particulas.append({"p": boca + Vector2(randf_range(-50, 50), 0), "v": Vector2(cos(ang), sin(ang)) * randf_range(60, 240), "vida": randf_range(0.8, 1.8), "cor": Color(1.0, 0.85, 0.45), "g": -20.0, "tam": randf_range(2, 5)})
		peca_pos = boca + Vector2(0, 10)
		peca_visivel = 0.01
		var tw4 := create_tween().set_parallel()
		tw4.tween_property(self, "peca_visivel", 1.0, 0.6)
		tw4.tween_property(self, "peca_pos", boca + Vector2(0, -110), 1.4).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
		await tw4.finished
	else:
		vazio[i] = true
		Som.tocar("poeira", 0.0)
		Som.tocar("erro", -3.0)
		for k in 36:
			var ang2 := randf_range(-PI * 0.85, -PI * 0.15)
			_particulas.append({"p": boca + Vector2(randf_range(-55, 55), 0), "v": Vector2(cos(ang2), sin(ang2)) * randf_range(20, 110), "vida": randf_range(1.0, 2.2), "cor": Color(0.62, 0.58, 0.52, 0.6), "g": 10.0, "tam": randf_range(6, 14)})
		# duas mariposas escapam
		for m in 2:
			_particulas.append({"p": boca, "v": Vector2(randf_range(-60, 60), -90), "vida": 2.5, "cor": Color(0.85, 0.80, 0.70), "g": -6.0, "tam": 4.0, "asa": true})
		await get_tree().create_timer(1.2).timeout
	abriu.emit(i)


func guardar_peca() -> void:
	var tw := create_tween().set_parallel()
	tw.tween_property(self, "peca_visivel", 0.0, 0.4)
	tw.tween_property(_luz, "energy", 0.0, 0.8)


func _draw() -> void:
	for i in 3:
		_desenhar_bau(i)
	for p in _particulas:
		var c: Color = p["cor"]
		var a := clampf(float(p["vida"]), 0.0, 1.0)
		if p.get("asa", false):
			var bate := absf(sin(_t * 30.0)) * 6.0
			var pp: Vector2 = p["p"]
			draw_line(pp + Vector2(-bate, -3), pp, Color(c, a), 3.0)
			draw_line(pp + Vector2(bate, -3), pp, Color(c, a), 3.0)
		else:
			draw_circle(p["p"], float(p["tam"]), Color(c.r, c.g, c.b, c.a * a))
	if peca_visivel > 0.0:
		var c2 := peca_pos + Vector2(0, sin(_t * 2.2) * 6.0)
		draw_circle(c2, 60.0, Color(1.0, 0.85, 0.5, 0.15 * peca_visivel))
		draw_circle(c2, 38.0, Color(1.0, 0.88, 0.55, 0.25 * peca_visivel))
		draw_circle(c2, 26.0, Color(0.70, 0.86, 0.95, peca_visivel))
		for k in 4:
			draw_arc(c2, 5.0 + k * 6.0, 0, TAU, 24, Color(1, 1, 1, 0.75 * peca_visivel), 2.0)
		var giro := _t * 1.5
		for k in 6:
			var a2 := giro + k * TAU / 6.0
			draw_line(c2 + Vector2(cos(a2), sin(a2)) * 32.0, c2 + Vector2(cos(a2), sin(a2)) * (46.0 + sin(_t * 4.0 + k) * 6.0), Color(1.0, 0.9, 0.6, 0.6 * peca_visivel), 3.0)
	if bilhete > 0.0:
		var b := Vector2(bilhete_x, CHAO - ALTURA - 30)
		draw_rect(Rect2(b.x - 30, b.y - 20, 60, 40), Color(0.92, 0.88, 0.74, bilhete))


func _desenhar_bau(i: int) -> void:
	var x: float = XS[i]
	var cor: Color = CORES[i]
	var tremor := sin(_t * 55.0 + i) * 5.0 * _tremor[i] * _tremor[i]
	var sobe := _brilho[i] * 8.0 + sin(_t * 3.0) * 2.0 * _brilho[i]
	var base := Vector2(x + tremor, CHAO - sobe)
	var w := LARGURA
	var h := ALTURA
	# sombra
	draw_set_transform(Vector2(x, CHAO + 4), 0.0, Vector2(1.0, 0.18))
	draw_circle(Vector2.ZERO, w * 0.6 - _brilho[i] * 6.0, Color(0, 0, 0, 0.35))
	draw_set_transform_matrix(Transform2D.IDENTITY)
	# brilho de seleção
	if _brilho[i] > 0.0:
		draw_rect(Rect2(base.x - w * 0.5 - 10, base.y - h - 14, w + 20, h + 22), Color(1.0, 0.85, 0.45, 0.25 * _brilho[i]), false, 6.0)
	# corpo
	var corpo := Rect2(base.x - w * 0.5, base.y - h * 0.62, w, h * 0.62)
	draw_rect(corpo, cor.darkened(0.15))
	for k in 4:
		draw_line(Vector2(corpo.position.x, corpo.position.y + k * 15 + 8), Vector2(corpo.end.x, corpo.position.y + k * 15 + 8), cor.darkened(0.35), 2.0)
	draw_rect(Rect2(corpo.position.x + 14, corpo.position.y, 12, corpo.size.y), Color(0.35, 0.32, 0.30))
	draw_rect(Rect2(corpo.end.x - 26, corpo.position.y, 12, corpo.size.y), Color(0.35, 0.32, 0.30))
	# interior quando aberto
	var ab := abertos[i]
	var topo_y := corpo.position.y
	if ab > 0.0:
		draw_rect(Rect2(corpo.position.x + 6, topo_y - 8, w - 12, 14), Color(0.08, 0.06, 0.05))
		if tem_peca[i]:
			draw_rect(Rect2(corpo.position.x + 6, topo_y - 8, w - 12, 14), Color(1.0, 0.85, 0.45, 0.8))
	# tampa: gira para trás em volta da dobradiça
	var altura_tampa := h * 0.38
	var dobradica := Vector2(base.x, topo_y)
	var ang := ab * 1.9
	var esc := cos(ang)
	if esc >= 0.0:
		# tampa ainda de frente: um arco que achata conforme levanta
		var pts := PackedVector2Array()
		for k in 9:
			var u := float(k) / 8.0
			var px := lerpf(-w * 0.5, w * 0.5, u)
			var py := -sin(u * PI) * altura_tampa
			pts.append(dobradica + Vector2(px, py * esc - (1.0 - esc) * 10.0))
		pts.append(dobradica + Vector2(w * 0.5, 0))
		pts.append(dobradica + Vector2(-w * 0.5, 0))
		draw_colored_polygon(pts, cor)
		draw_polyline(pts, cor.darkened(0.4), 3.0)
	else:
		# tampa aberta para trás: aparece o lado de dentro
		var alto := altura_tampa * (-esc) + 10.0
		var r := Rect2(dobradica.x - w * 0.5, dobradica.y - alto, w, alto)
		draw_rect(r, cor.darkened(0.55))
		draw_rect(r, cor.darkened(0.7), false, 3.0)
	# fechadura e cadeado
	var cad := _cadeado[i]
	if cad < 1.0:
		var cp := Vector2(base.x, topo_y + 10 + cad * 60.0)
		var alfa := 1.0 - cad
		draw_rect(Rect2(cp.x - 13, cp.y - 4, 26, 24), Color(0.80, 0.66, 0.30, alfa))
		draw_arc(cp + Vector2(0, -4), 9.0, PI, TAU, 10, Color(0.70, 0.58, 0.28, alfa), 4.0)
		draw_circle(cp + Vector2(0, 7), 3.5, Color(0.15, 0.1, 0.05, alfa))
	draw_rect(Rect2(base.x - 18, topo_y - 2, 36, 8), Color(0.40, 0.36, 0.30))
