class_name Personagem
extends Node2D
# Personagem desenhado por código, com corpo, braços articulados, gestos e
# andar. A origem fica nos pés. Desenha olhando para a direita e espelha.

signal chegou

const VELOCIDADE := 250.0
const SUAVIDADE := 9.0

# Ângulos dos braços: [ombro, cotovelo]. Ombro 0 = braço caído; positivo = para a frente.
const POSES := {
	"parado": {"f": [0.12, 0.25], "t": [-0.10, 0.25], "cab": 0.0, "corpo": 0.0},
	"lanterna": {"f": [0.30, 0.55], "t": [-0.12, 0.25], "cab": 0.0, "corpo": 0.0},
	"falar": {"f": [0.55, 1.0], "t": [-0.05, 0.3], "cab": 0.0, "corpo": 0.02},
	"apontar": {"f": [1.55, 0.05], "t": [-0.15, 0.2], "cab": -0.12, "corpo": 0.04},
	"cruzar": {"f": [0.45, -2.0], "t": [0.35, -1.85], "cab": 0.08, "corpo": -0.05},
	"acenar": {"f": [2.7, 0.5], "t": [-0.1, 0.2], "cab": -0.1, "corpo": -0.02},
	"surpresa": {"f": [2.3, 0.6], "t": [2.0, 0.6], "cab": -0.2, "corpo": -0.08},
	"triste": {"f": [0.02, 0.1], "t": [-0.02, 0.1], "cab": 0.38, "corpo": 0.10},
	"rir": {"f": [0.5, 1.9], "t": [0.3, 1.6], "cab": -0.25, "corpo": -0.06},
	"pensar": {"f": [0.45, 2.55], "t": [0.35, 1.7], "cab": 0.15, "corpo": 0.0},
	"remendar": {"f": [0.95, 0.75], "t": [0.80, 0.9], "cab": 0.30, "corpo": 0.12},
	"bengala": {"f": [0.45, 0.25], "t": [-0.08, 0.3], "cab": 0.05, "corpo": 0.08},
	"erguer": {"f": [2.2, 0.25], "t": [-0.1, 0.2], "cab": -0.2, "corpo": -0.03},
	"oferecer": {"f": [1.15, 0.35], "t": [-0.1, 0.25], "cab": 0.05, "corpo": 0.05},
}

const TIPOS := {
	"faroleiro": {
		"perna": 78.0, "tronco": 70.0, "cabeca": 21.0, "ombro": 24.0, "quadril": 20.0, "barra": 30.0,
		"casaco": Color(0.95, 0.72, 0.18), "casaco2": Color(0.78, 0.55, 0.10), "calca": Color(0.20, 0.24, 0.32),
		"pele": Color(0.86, 0.66, 0.52), "bota": Color(0.14, 0.12, 0.12), "cabelo": Color(0.22, 0.15, 0.10),
		"voz": "voz_faroleiro", "nome": "Você", "pose": "lanterna",
	},
	"marta": {
		"perna": 92.0, "tronco": 84.0, "cabeca": 20.0, "ombro": 22.0, "quadril": 19.0, "barra": 34.0,
		"casaco": Color(0.20, 0.40, 0.36), "casaco2": Color(0.13, 0.28, 0.26), "calca": Color(0.28, 0.22, 0.18),
		"pele": Color(0.62, 0.42, 0.30), "bota": Color(0.10, 0.10, 0.10), "cabelo": Color(0.10, 0.07, 0.06),
		"voz": "voz_marta", "nome": "Marta", "pose": "remendar",
	},
	"tome": {
		"perna": 56.0, "tronco": 66.0, "cabeca": 22.0, "ombro": 27.0, "quadril": 30.0, "barra": 36.0,
		"casaco": Color(0.42, 0.30, 0.22), "casaco2": Color(0.30, 0.20, 0.15), "calca": Color(0.22, 0.22, 0.26),
		"pele": Color(0.90, 0.72, 0.62), "bota": Color(0.16, 0.10, 0.08), "cabelo": Color(0.85, 0.85, 0.85),
		"voz": "voz_tome", "nome": "Tomé", "pose": "bengala",
	},
}

@export var tipo: String = "faroleiro"
var virado: int = 1
var pose: String = "parado"
var pose_base: String = "parado"
var falando: bool = false
var vento: float = 0.4
var segurando_lente: bool = false

var _d: Dictionary
var _t: float = 0.0
var _fase_passo: float = 0.0
var _andando: bool = false
var _alvo_x: float = 0.0
var _ang: Dictionary = {"f0": 0.0, "f1": 0.0, "t0": 0.0, "t1": 0.0, "cab": 0.0, "corpo": 0.0}
var _pulo: float = 0.0
var _piscar: float = 2.0
var _tremor: float = 0.0
var _luz: PointLight2D
var _ultimo_passo: int = 0
var piso: String = "madeira"


func _ready() -> void:
	_d = TIPOS[tipo]
	pose_base = _d["pose"]
	pose = pose_base
	var p: Dictionary = POSES[pose]
	_ang = {"f0": p["f"][0], "f1": p["f"][1], "t0": p["t"][0], "t1": p["t"][1], "cab": p["cab"], "corpo": p["corpo"]}
	_t = randf() * 10.0
	if tipo == "faroleiro":
		_luz = PointLight2D.new()
		_luz.texture = Luzes.redonda()
		_luz.color = Color(1.0, 0.72, 0.38)
		_luz.energy = 1.35
		_luz.texture_scale = 2.6
		add_child(_luz)


func nome_exibido() -> String:
	return _d["nome"]


func voz() -> String:
	return _d["voz"]


func altura() -> float:
	return float(_d["perna"]) + float(_d["tronco"]) + float(_d["cabeca"]) * 2.0 + 20.0


func andando() -> bool:
	return _andando


func andar_ate(x: float) -> void:
	_alvo_x = x
	if absf(x - position.x) < 4.0:
		_andando = false
		chegou.emit()
		return
	_andando = true
	virado = 1 if x > position.x else -1


func parar() -> void:
	_andando = false


func olhar_para(x: float) -> void:
	if absf(x - position.x) > 2.0:
		virado = 1 if x > position.x else -1


# Gesto passageiro; volta para a pose de costume depois de "duracao" segundos.
func gesto(nome: String, duracao: float = 0.0) -> void:
	if not POSES.has(nome):
		nome = pose_base
	pose = nome
	if nome == "surpresa":
		_pulo = 1.0
	if nome == "rir":
		_tremor = 1.0
	if duracao > 0.0:
		var esta := nome
		get_tree().create_timer(duracao).timeout.connect(func() -> void:
			if pose == esta:
				pose = pose_base)


func voltar_pose() -> void:
	pose = pose_base


func pular() -> void:
	_pulo = 1.0


func _physics_process(delta: float) -> void:
	if _andando:
		var dx := _alvo_x - position.x
		var passo := VELOCIDADE * delta
		if absf(dx) <= passo:
			position.x = _alvo_x
			_andando = false
			chegou.emit()
		else:
			position.x += signf(dx) * passo
			_fase_passo += delta * 9.5
			var n := int(_fase_passo / PI)
			if n != _ultimo_passo:
				_ultimo_passo = n
				Som.tocar("passo_" + piso, -12.0, 1.0, 0.12)


func _process(delta: float) -> void:
	_t += delta
	var p: Dictionary = POSES[pose]
	var k := 1.0 - exp(-SUAVIDADE * delta)
	var f0: float = p["f"][0]
	var f1: float = p["f"][1]
	var cab: float = p["cab"]
	if falando and pose == pose_base and pose != "remendar":
		var pf: Dictionary = POSES["falar"]
		f0 = pf["f"][0] + sin(_t * 5.0) * 0.25
		f1 = pf["f"][1] + sin(_t * 7.0) * 0.2
	if pose == "acenar":
		f1 = 0.5 + sin(_t * 11.0) * 0.45
	if pose == "remendar":
		f1 += sin(_t * 4.0) * 0.18
	if falando:
		cab += sin(_t * 6.5) * 0.05
	_ang["f0"] = lerpf(_ang["f0"], f0, k)
	_ang["f1"] = lerpf(_ang["f1"], f1, k)
	_ang["t0"] = lerpf(_ang["t0"], p["t"][0], k)
	_ang["t1"] = lerpf(_ang["t1"], p["t"][1], k)
	_ang["cab"] = lerpf(_ang["cab"], cab, k)
	_ang["corpo"] = lerpf(_ang["corpo"], p["corpo"], k)
	_pulo = maxf(0.0, _pulo - delta * 2.4)
	_tremor = maxf(0.0, _tremor - delta * 0.8)
	_piscar -= delta
	if _piscar < -0.13:
		_piscar = randf_range(2.0, 4.5)
	if not _andando:
		_fase_passo = lerpf(_fase_passo, round(_fase_passo / PI) * PI, k)
	if _luz:
		var mao := _mao_frente()
		_luz.position = Vector2(mao.x * virado, mao.y + 18.0)
		_luz.energy = 1.25 + sin(_t * 13.0) * 0.05 + sin(_t * 7.3) * 0.05
	queue_redraw()


# ---------------------------------------------------------------- geometria

func _quadril() -> Vector2:
	var balanco := absf(sin(_fase_passo)) * 4.0 if _andando else sin(_t * 1.8) * 1.2
	var pulo := sin(_pulo * PI) * 30.0
	return Vector2(0.0, -float(_d["perna"]) - balanco - pulo)


func _ombro(frente: bool) -> Vector2:
	var q := _quadril()
	var inc: float = _ang["corpo"]
	var alto := float(_d["tronco"]) - 8.0
	var lado := 4.0 if frente else -4.0
	return q + Vector2(sin(inc) * alto + lado, -cos(inc) * alto)


func _braco(frente: bool) -> Array:
	var o := _ombro(frente)
	var a0: float = _ang["f0"] if frente else _ang["t0"]
	var a1: float = _ang["f1"] if frente else _ang["t1"]
	if _andando and pose == pose_base and pose != "lanterna":
		a0 += sin(_fase_passo + (0.0 if frente else PI)) * 0.45
	elif _andando and not frente:
		a0 += sin(_fase_passo + PI) * 0.45
	var tam := float(_d["tronco"]) * 0.52
	var cot := o + Vector2(sin(a0), cos(a0)) * tam
	var mao := cot + Vector2(sin(a0 + a1), cos(a0 + a1)) * tam * 0.95
	return [o, cot, mao]


func _mao_frente() -> Vector2:
	return _braco(true)[2]


func pos_mao_global() -> Vector2:
	var m := _mao_frente()
	return global_position + Vector2(m.x * virado, m.y)


func pos_cabeca_global() -> Vector2:
	return global_position + Vector2(0.0, -altura())


# ---------------------------------------------------------------- desenho

func _draw() -> void:
	var tremor := sin(_t * 40.0) * 2.0 * _tremor
	draw_set_transform(Vector2(tremor, 0.0), 0.0, Vector2(virado, 1.0))
	# sombra no chão
	draw_set_transform(Vector2(tremor, 0.0), 0.0, Vector2(virado, 0.25))
	draw_circle(Vector2.ZERO, float(_d["quadril"]) + 16.0, Color(0, 0, 0, 0.28))
	draw_set_transform(Vector2(tremor, 0.0), 0.0, Vector2(virado, 1.0))
	var tras := _braco(false)
	var frente := _braco(true)
	_desenhar_braco(tras, true)
	if tipo == "tome":
		_desenhar_cachecol_ponta()
	_desenhar_perna(false)
	_desenhar_perna(true)
	_desenhar_tronco()
	if tipo == "marta":
		_desenhar_rede()
	_desenhar_cabeca()
	if tipo == "tome":
		_desenhar_bengala(frente[2])
	_desenhar_braco(frente, false)
	if tipo == "faroleiro":
		_desenhar_lanterna(frente[2])
	if segurando_lente:
		_desenhar_lente_mao(frente[2])


func _desenhar_perna(frente: bool) -> void:
	var q := _quadril()
	var perna := float(_d["perna"])
	var fase := _fase_passo + (0.0 if frente else PI)
	var ang := sin(fase) * 0.48 if _andando or absf(sin(_fase_passo)) > 0.01 else 0.0
	var dobra := maxf(0.0, -cos(fase)) * 0.7 if _andando else 0.0
	var lado := 3.0 if frente else -3.0
	var joelho := q + Vector2(lado + sin(ang) * perna * 0.5, cos(ang) * perna * 0.5)
	var pe := joelho + Vector2(sin(ang - dobra) * perna * 0.5, cos(ang - dobra) * perna * 0.5)
	var cor: Color = _d["calca"]
	if not frente:
		cor = cor.darkened(0.25)
	var grossura := 15.0 if tipo != "tome" else 17.0
	draw_line(q + Vector2(lado, 0), joelho, cor, grossura)
	draw_line(joelho, pe, cor, grossura - 2.0)
	draw_circle(joelho, (grossura) * 0.5, cor)
	var bota: Color = _d["bota"]
	if not frente:
		bota = bota.darkened(0.2)
	draw_colored_polygon(PackedVector2Array([
		pe + Vector2(-8, -12), pe + Vector2(9, -12), pe + Vector2(19, -3), pe + Vector2(19, 3), pe + Vector2(-9, 3)
	]), bota)


func _desenhar_tronco() -> void:
	var q := _quadril()
	var inc: float = _ang["corpo"]
	var alto := float(_d["tronco"])
	var ombro := float(_d["ombro"])
	var quad := float(_d["quadril"])
	var barra := float(_d["barra"])
	var topo := q + Vector2(sin(inc) * alto, -cos(inc) * alto)
	var balanco := sin(_t * 3.1) * vento * 5.0 + sin(_t * 5.3) * vento * 2.0
	var c: Color = _d["casaco"]
	var c2: Color = _d["casaco2"]
	var pts := PackedVector2Array()
	match tipo:
		"marta":
			# casaco longo que abre embaixo e balança no vento
			pts = PackedVector2Array([
				topo + Vector2(-ombro * 0.75, 2), topo + Vector2(ombro * 0.85, 2),
				q + Vector2(quad + 2, -10), q + Vector2(barra + balanco * 1.4, 52),
				q + Vector2(-barra * 0.6 + balanco * 1.6, 56), q + Vector2(-quad - 6, -8),
			])
		"tome":
			# barriga redonda e casaco curto
			pts = PackedVector2Array()
			for i in 15:
				var a := PI * 0.5 + i / 14.0 * TAU
				var r := Vector2(quad + 6.0, alto * 0.42)
				pts.append(q + Vector2(cos(a) * r.x + 6.0, -alto * 0.35 + sin(a) * r.y))
			draw_colored_polygon(pts, c)
			pts = PackedVector2Array([
				topo + Vector2(-ombro * 0.8, 6), topo + Vector2(ombro * 0.7, 6),
				q + Vector2(quad + 4, -alto * 0.4), q + Vector2(quad, 12), q + Vector2(-quad, 12),
				q + Vector2(-quad - 4, -alto * 0.4),
			])
		_:
			pts = PackedVector2Array([
				topo + Vector2(-ombro * 0.8, 0), topo + Vector2(ombro * 0.8, 0),
				q + Vector2(quad + 4, -6), q + Vector2(barra * 0.8 + balanco, 26),
				q + Vector2(-barra * 0.8 + balanco, 28), q + Vector2(-quad - 4, -6),
			])
	draw_colored_polygon(pts, c)
	# sombra lateral e detalhes
	draw_line(topo + Vector2(ombro * 0.05, 6), q + Vector2(4, 22 if tipo != "marta" else 48), c2, 3.0)
	if tipo == "faroleiro":
		for i in 3:
			draw_circle(topo + Vector2(5, 18 + i * 18), 3.0, c2)
		draw_line(q + Vector2(-quad - 2, -4), q + Vector2(quad + 3, -4), c2, 4.0)
	if tipo == "marta":
		draw_line(q + Vector2(-quad - 4, -6), q + Vector2(quad + 2, -8), Color(0.12, 0.10, 0.08), 5.0)
	if tipo == "tome":
		# cachecol no pescoço
		draw_line(topo + Vector2(-ombro * 0.6, 4), topo + Vector2(ombro * 0.6, 4), Color(0.78, 0.16, 0.16), 11.0)


func _desenhar_cachecol_ponta() -> void:
	var q := _quadril()
	var topo := q + Vector2(sin(_ang["corpo"]) * float(_d["tronco"]), -cos(_ang["corpo"]) * float(_d["tronco"]))
	var base := topo + Vector2(-12, 6)
	var pts := PackedVector2Array([base])
	for i in range(1, 6):
		var s := float(i)
		pts.append(base + Vector2(-s * 9.0 - vento * s * 4.0, s * 4.0 + sin(_t * 6.0 + s) * (2.0 + vento * 4.0)))
	draw_polyline(pts, Color(0.70, 0.13, 0.13), 9.0)


func _desenhar_braco(b: Array, de_tras: bool) -> void:
	var cor: Color = _d["casaco"]
	if de_tras:
		cor = cor.darkened(0.3)
	var gross := 13.0 if tipo != "tome" else 14.0
	draw_line(b[0], b[1], cor, gross)
	draw_line(b[1], b[2], cor, gross - 1.0)
	draw_circle(b[0], gross * 0.5, cor)
	draw_circle(b[1], gross * 0.5, cor)
	var pele: Color = _d["pele"]
	if de_tras:
		pele = pele.darkened(0.25)
	draw_circle(b[2], 6.5, pele)


func _desenhar_cabeca() -> void:
	var o := (_ombro(true) + _ombro(false)) * 0.5
	var inc: float = _ang["cab"] + _ang["corpo"]
	var r := float(_d["cabeca"])
	var pescoco := o + Vector2(0, -4)
	var centro := pescoco + Vector2(sin(inc) * (r + 6.0), -cos(inc) * (r + 6.0))
	var pele: Color = _d["pele"]
	draw_line(o, centro, pele.darkened(0.15), 10.0)
	# cabelo de trás
	if tipo == "marta":
		var tranca := PackedVector2Array([centro + Vector2(-r * 0.7, 0)])
		for i in range(1, 6):
			tranca.append(centro + Vector2(-r * 0.8 - i * 3.0 - vento * i * 2.0, i * 9.0 + sin(_t * 4.0 + i) * vento * 2.0))
		draw_polyline(tranca, _d["cabelo"], 8.0)
	draw_circle(centro, r, pele)
	# rosto: nariz, olho, boca
	var fr := Vector2(cos(inc), sin(inc))
	var cima := Vector2(sin(inc), -cos(inc))
	var nariz := centro + fr * (r + 2.0) + cima * -2.0
	draw_colored_polygon(PackedVector2Array([centro + fr * (r - 3.0) + cima * 4.0, nariz, centro + fr * (r - 3.0) + cima * -4.0]), pele.darkened(0.1))
	var olho := centro + fr * (r * 0.45) + cima * (r * 0.18)
	if _piscar < 0.0:
		draw_line(olho + Vector2(-3, 0), olho + Vector2(3, 0), Color(0.1, 0.08, 0.08), 2.0)
	else:
		draw_circle(olho, 2.8, Color(0.08, 0.06, 0.06))
	var boca := centro + fr * (r * 0.55) + cima * (-r * 0.42)
	if falando and fmod(_t, 0.24) < 0.13:
		draw_circle(boca, 3.2, Color(0.25, 0.08, 0.08))
	else:
		draw_line(boca + fr * -3.0, boca + fr * 3.0, pele.darkened(0.4), 2.0)
	match tipo:
		"faroleiro":
			# capuz de chuva amarelo: cobre nuca e topo, deixa o rosto à mostra
			var capuz := PackedVector2Array()
			for i in 13:
				var a := PI * 0.55 + i / 12.0 * PI * 1.22
				capuz.append(centro + Vector2(cos(a + inc), sin(a + inc)) * (r + 6.0))
			var a_fim := PI * 1.77 + inc
			capuz.append(centro + Vector2(cos(a_fim), sin(a_fim)) * (r * 0.62))
			capuz.append(centro + Vector2(cos(PI * 1.25 + inc), sin(PI * 1.25 + inc)) * (r * 0.25))
			capuz.append(centro + Vector2(cos(PI * 0.62 + inc), sin(PI * 0.62 + inc)) * (r * 0.55))
			draw_colored_polygon(capuz, _d["casaco"])
			draw_arc(centro, r + 6.0, PI * 1.15 + inc, PI * 1.77 + inc, 10, _d["casaco2"], 3.0)
			# aba do capuz sobre a testa
			var aba_a := centro + Vector2(cos(PI * 1.77 + inc), sin(PI * 1.77 + inc)) * (r + 6.0)
			draw_line(aba_a, aba_a + fr * 9.0 + cima * -3.0, _d["casaco"], 6.0)
			# franja
			draw_line(centro + cima * (r * 0.55) + fr * (r * 0.1), centro + cima * (r * 0.45) + fr * (r * 0.6), _d["cabelo"], 4.0)
		"marta":
			# chapéu de aba larga
			var aba := centro + cima * (r * 0.55)
			draw_line(aba - fr * (r * 1.9), aba + fr * (r * 1.9), Color(0.16, 0.13, 0.10), 6.0)
			draw_colored_polygon(PackedVector2Array([
				aba - fr * (r * 0.95), aba + fr * (r * 0.9), aba + fr * (r * 0.7) + cima * (r * 0.85), aba - fr * (r * 0.75) + cima * (r * 0.9)
			]), Color(0.19, 0.16, 0.12))
			draw_line(aba - fr * (r * 0.9) + cima * 4.0, aba + fr * (r * 0.85) + cima * 4.0, Color(0.55, 0.20, 0.15), 3.0)
		"tome":
			# boina e óculos redondos, barba branca
			var b := centro + cima * (r * 0.62)
			draw_colored_polygon(PackedVector2Array([
				b - fr * (r * 1.15), b + fr * (r * 1.05), b + fr * (r * 0.5) + cima * (r * 0.55), b - fr * (r * 0.8) + cima * (r * 0.5)
			]), Color(0.24, 0.24, 0.30))
			draw_circle(b + cima * (r * 0.55), 3.5, Color(0.24, 0.24, 0.30))
			draw_arc(olho + fr * 1.0, 6.5, 0, TAU, 14, Color(0.85, 0.80, 0.55), 2.0)
			var barba := PackedVector2Array([
				centro + fr * (r * 0.95) + cima * (-r * 0.15), centro + fr * (r * 0.6) + cima * (-r * 1.15),
				centro + fr * (-r * 0.2) + cima * (-r * 1.0), centro + fr * (-r * 0.6) + cima * (-r * 0.1),
			])
			draw_colored_polygon(barba, Color(0.88, 0.88, 0.86))
			if falando and fmod(_t, 0.24) < 0.13:
				draw_circle(boca + cima * -2.0, 3.0, Color(0.25, 0.08, 0.08))


func _desenhar_rede() -> void:
	# rolo de corda no ombro de trás
	var o := _ombro(false) + Vector2(-6, 14)
	for i in 3:
		draw_arc(o, 14.0 - i * 3.0, 0, TAU, 16, Color(0.72, 0.62, 0.42).darkened(i * 0.1), 3.0)


func _desenhar_bengala(mao: Vector2) -> void:
	var chao := Vector2(mao.x + 14.0, 0.0)
	draw_line(mao + Vector2(0, -4), chao, Color(0.36, 0.22, 0.12), 6.0)
	draw_arc(mao + Vector2(-6, -4), 7.0, PI, TAU, 8, Color(0.36, 0.22, 0.12), 6.0)


func _desenhar_lanterna(mao: Vector2) -> void:
	var balanco := sin(_t * 3.0 + _fase_passo) * 0.12
	var topo := mao + Vector2(0, 2)
	var corpo := topo + Vector2(sin(balanco) * 16.0, 16.0)
	draw_line(topo, corpo + Vector2(0, -8), Color(0.15, 0.13, 0.12), 2.0)
	draw_rect(Rect2(corpo + Vector2(-8, -8), Vector2(16, 20)), Color(0.18, 0.16, 0.14))
	var brilho := 0.85 + sin(_t * 13.0) * 0.08
	draw_rect(Rect2(corpo + Vector2(-6, -5), Vector2(12, 14)), Color(1.0, 0.82 * brilho, 0.45 * brilho))
	draw_circle(corpo + Vector2(0, 2), 4.0, Color(1.0, 0.98, 0.85))


func _desenhar_lente_mao(mao: Vector2) -> void:
	var c := mao + Vector2(6, -10)
	draw_circle(c, 17.0, Color(1.0, 0.86, 0.5, 0.35))
	draw_circle(c, 12.0, Color(0.75, 0.88, 0.95))
	for i in 3:
		draw_arc(c, 4.0 + i * 3.5, 0, TAU, 14, Color(1, 1, 1, 0.7), 1.5)
