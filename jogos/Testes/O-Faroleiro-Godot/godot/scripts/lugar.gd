class_name Lugar
extends Node2D
# Monta e desenha um lugar da ilha: porto, vila, farol (lado de fora),
# dentro (sala dos baús) e topo (lanterna). Também guarda onde ficam as
# coisas que o jogador pode tocar.

const CHAO := 600.0

const AZUL_NOITE := Color(0.46, 0.53, 0.74)

var id: String = ""
var largura: float = 2000.0
var camera_fixa: bool = false
var piso: String = "madeira"
var pontos: Array[Dictionary] = []
var pos_npc: Dictionary = {}
var inicio_x: float = 200.0
var ambiente: Dictionary = {}
var tempestade: int = 0
var farol_aceso: float = 0.0   # 0 apagado, 1 aceso (feixe girando)
var janela_tome: float = 0.0   # vela na janela do Tomé
var luzes_vila: float = 0.0    # janelas acendendo em resposta ao clarão

var _camadas: Array[Camada] = []
var _anim: Array[Camada] = []
var _feixe: PointLight2D
var _brilho_farol: PointLight2D
var _angulo_feixe: float = 0.0
var _t: float = 0.0
var _raio: Dictionary = {}
var _luz_vela: PointLight2D
var _luzes_extra: Array[PointLight2D] = []
var pos_farol: Vector2 = Vector2.ZERO
var fator_farol: float = 0.25


func montar(qual: String) -> void:
	id = qual
	match qual:
		"porto":
			largura = 2300.0
			inicio_x = 230.0
			piso = "madeira"
			ambiente = {"mar": -3.0, "chuva": -6.0, "vento": -10.0}
			pos_npc = {"marta": 640.0}
			pontos = [
				{"id": "marta", "tipo": "falar", "x": 640.0, "w": 60.0, "topo": 330.0},
				{"id": "sino", "tipo": "olhar", "x": 250.0, "w": 50.0, "topo": 380.0, "y": 375.0},
				{"id": "placa_porto", "tipo": "olhar", "x": 1010.0, "w": 55.0, "topo": 430.0, "y": 430.0},
				{"id": "bote", "tipo": "olhar", "x": 1840.0, "w": 110.0, "topo": 500.0, "y": 505.0},
				{"id": "ir_vila", "tipo": "sair", "x": 2230.0, "w": 80.0, "topo": 380.0, "y": 450.0},
			]
			fator_farol = 0.22
			pos_farol = Vector2(1150.0, 432.0)
			_camada(_pintar_ceu, 0.0, true)
			_camada(_pintar_nuvens, 0.0, true)
			_camada(_pintar_longe_porto, fator_farol, false)
			_camada(_pintar_farol_longe, fator_farol, true)
			_camada(_pintar_mar, 0.0, true)
			_camada(_pintar_barco_marta, 1.0, true)
			_camada(_pintar_porto, 1.0, false)
			_camada(_pintar_porto_anim, 1.0, true)
			_luz(Vector2(820, 410), Color(1.0, 0.70, 0.35), 1.5, 1.6)
			_luz(Vector2(1700, 410), Color(1.0, 0.70, 0.35), 1.5, 1.6)
			_luz(Vector2(1300, 470), Color(1.0, 0.66, 0.32), 1.1, 1.2)
		"vila":
			largura = 2500.0
			inicio_x = 120.0
			piso = "pedra"
			ambiente = {"chuva": -4.0, "vento": -8.0, "mar": -18.0}
			pos_npc = {"tome": 1180.0}
			pontos = [
				{"id": "voltar_porto", "tipo": "sair", "x": 60.0, "w": 70.0, "topo": 380.0, "y": 450.0, "esquerda": true},
				{"id": "tome", "tipo": "falar", "x": 1180.0, "w": 55.0, "topo": 380.0},
				{"id": "gato", "tipo": "olhar", "x": 1585.0, "w": 60.0, "topo": 200.0, "y": 215.0, "alvo": 1585.0},
				{"id": "mural", "tipo": "olhar", "x": 1830.0, "w": 60.0, "topo": 410.0, "y": 410.0},
				{"id": "ir_farol", "tipo": "sair", "x": 2430.0, "w": 80.0, "topo": 380.0, "y": 450.0},
			]
			fator_farol = 0.3
			pos_farol = Vector2(1240.0, 300.0)
			_camada(_pintar_ceu, 0.0, true)
			_camada(_pintar_nuvens, 0.0, true)
			_camada(_pintar_longe_vila, fator_farol, false)
			_camada(_pintar_farol_longe, fator_farol, true)
			_camada(_pintar_casas_fundo, 0.6, false)
			_camada(_pintar_vila, 1.0, false)
			_camada(_pintar_vila_anim, 1.0, true)
			for x in [380.0, 860.0, 1400.0, 2080.0]:
				_luz(Vector2(x, 470), Color(1.0, 0.68, 0.34), 1.3, 1.5)
			_luz(Vector2(1120, 430), Color(1.0, 0.74, 0.40), 1.6, 1.4)
			_luz_vela = _luz(Vector2(1265, 470), Color(1.0, 0.80, 0.45), 0.0, 1.1)
		"farol":
			largura = 1750.0
			inicio_x = 100.0
			piso = "pedra"
			ambiente = {"mar": -2.0, "vento": -3.0, "chuva": -6.0}
			pontos = [
				{"id": "voltar_vila", "tipo": "sair", "x": 50.0, "w": 70.0, "topo": 380.0, "y": 450.0, "esquerda": true},
				{"id": "ancora", "tipo": "olhar", "x": 640.0, "w": 70.0, "topo": 470.0, "y": 470.0},
				{"id": "porta", "tipo": "usar", "x": 1100.0, "w": 60.0, "topo": 420.0, "y": 430.0, "alvo": 1060.0},
			]
			_camada(_pintar_ceu, 0.0, true)
			_camada(_pintar_nuvens, 0.0, true)
			_camada(_pintar_mar, 0.0, true)
			_camada(_pintar_penhasco, 1.0, false)
			_camada(_pintar_farol_perto, 1.0, true)
			_camada(_pintar_farol_anim, 1.0, true)
		"dentro":
			largura = 1600.0
			camera_fixa = true
			inicio_x = 300.0
			piso = "pedra"
			ambiente = {"dentro": -2.0, "vento": -20.0}
			pontos = [
				{"id": "escada", "tipo": "usar", "x": 1340.0, "w": 80.0, "topo": 260.0, "y": 300.0, "alvo": 1290.0},
				{"id": "placa", "tipo": "olhar", "x": 800.0, "w": 120.0, "topo": 190.0, "y": 175.0, "alvo": 800.0},
			]
			_camada(_pintar_dentro, 1.0, false)
			_camada(_pintar_dentro_anim, 1.0, true)
			_luz(Vector2(800, 330), Color(1.0, 0.74, 0.42), 0.9, 4.5)
		"topo":
			largura = 1600.0
			camera_fixa = true
			inicio_x = 520.0
			piso = "madeira"
			ambiente = {"vento": -2.0, "mar": -8.0, "chuva": -5.0}
			pontos = [
				{"id": "lanterna", "tipo": "usar", "x": 800.0, "w": 110.0, "topo": 200.0, "y": 210.0, "alvo": 680.0},
			]
			pos_farol = Vector2(800.0, 290.0)
			_camada(_pintar_ceu, 0.0, true)
			_camada(_pintar_nuvens, 0.0, true)
			_camada(_pintar_vista_topo, 0.0, true)
			_camada(_pintar_topo, 1.0, true)
	if id in ["porto", "vila", "topo"]:
		_feixe = PointLight2D.new()
		_feixe.texture = Luzes.cone()
		_feixe.color = Color(1.0, 0.86, 0.58)
		_feixe.energy = 0.0
		_feixe.texture_scale = 9.0
		_feixe.offset = Vector2(128.0, 0.0)
		add_child(_feixe)
		_brilho_farol = PointLight2D.new()
		_brilho_farol.texture = Luzes.redonda()
		_brilho_farol.color = Color(1.0, 0.85, 0.55)
		_brilho_farol.energy = 0.0
		_brilho_farol.texture_scale = 3.0
		add_child(_brilho_farol)


func _camada(pintor: Callable, fator: float, animada: bool) -> Camada:
	var c := Camada.new()
	c.pintor = pintor
	c.fator = fator
	c.animada = animada
	add_child(c)
	_camadas.append(c)
	return c


func _luz(pos: Vector2, cor: Color, energia: float, escala: float) -> PointLight2D:
	var l := PointLight2D.new()
	l.texture = Luzes.redonda()
	l.position = pos
	l.color = cor
	l.energy = energia
	l.texture_scale = escala
	add_child(l)
	_luzes_extra.append(l)
	return l


# Chamado todo quadro com a posição da câmera, para o efeito de profundidade.
func atualizar_camera(esquerda: float, tela: Vector2) -> void:
	for c in _camadas:
		c.position.x = esquerda * (1.0 - c.fator)
		c.cam_x = esquerda
		c.tela = tela


func relampago(forca: float) -> void:
	_raio = {"t": 0.0, "x": randf_range(200.0, 1100.0), "forca": forca, "semente": randi()}


func _process(delta: float) -> void:
	_t += delta
	if not _raio.is_empty():
		_raio["t"] = float(_raio["t"]) + delta
		if float(_raio["t"]) > 0.5:
			_raio = {}
	if _luz_vela:
		_luz_vela.energy = janela_tome * (1.4 + sin(_t * 9.0) * 0.12)
	if _feixe:
		_atualizar_feixe(delta)


func _atualizar_feixe(delta: float) -> void:
	_angulo_feixe += delta * 1.25 * farol_aceso
	var origem := pos_farol
	if id != "topo" and not _camadas.is_empty():
		origem = pos_farol + Vector2(_camadas[0].cam_x * (1.0 - fator_farol), 0.0)
	_feixe.position = origem
	_brilho_farol.position = origem
	var c := cos(_angulo_feixe)
	var s := sin(_angulo_feixe)
	_feixe.rotation = 0.0 if c >= 0.0 else PI
	var alcance := 10.0 if id == "topo" else 7.0
	_feixe.texture_scale = 0.6 + absf(c) * alcance
	# quando o feixe vira para quem olha, a lanterna brilha forte
	var de_frente := clampf(s, 0.0, 1.0)
	_feixe.energy = farol_aceso * (0.35 + 0.9 * absf(c)) * (1.0 - de_frente * 0.5)
	_brilho_farol.energy = farol_aceso * (0.6 + de_frente * 2.2)
	_brilho_farol.texture_scale = (2.0 if id != "topo" else 3.0) + de_frente * 6.0


func feixe_de_frente() -> float:
	return clampf(sin(_angulo_feixe), 0.0, 1.0) * farol_aceso


func ponto(pid: String) -> Dictionary:
	for p in pontos:
		if p["id"] == pid:
			return p
	return {}


# ---------------------------------------------------------------- ajudas de desenho

func _retangulo_degrade(c: CanvasItem, r: Rect2, cima: Color, baixo: Color) -> void:
	c.draw_polygon(PackedVector2Array([r.position, r.position + Vector2(r.size.x, 0), r.end, r.position + Vector2(0, r.size.y)]),
		PackedColorArray([cima, cima, baixo, baixo]))


func _morro(c: CanvasItem, x0: float, x1: float, base: float, altura: float, cor: Color, semente: int, passos: int = 18) -> void:
	var pts := PackedVector2Array([Vector2(x0, base + 400)])
	var r := RandomNumberGenerator.new()
	r.seed = semente
	for i in passos + 1:
		var u := float(i) / passos
		var h := sin(u * PI) * altura * (0.75 + r.randf() * 0.25)
		pts.append(Vector2(lerpf(x0, x1, u), base - h))
	pts.append(Vector2(x1, base + 400))
	c.draw_colored_polygon(pts, cor)


func _casa(c: CanvasItem, x: float, base: float, w: float, h: float, telhado: float, parede: Color, cor_telhado: Color, janelas: Array, porta: bool) -> void:
	c.draw_rect(Rect2(x, base - h, w, h), parede)
	c.draw_rect(Rect2(x + w - 10, base - h, 10, h), parede.darkened(0.25))
	c.draw_colored_polygon(PackedVector2Array([
		Vector2(x - 16, base - h + 4), Vector2(x + w * 0.5, base - h - telhado), Vector2(x + w + 16, base - h + 4)
	]), cor_telhado)
	c.draw_line(Vector2(x - 16, base - h + 4), Vector2(x + w + 16, base - h + 4), cor_telhado.darkened(0.35), 5.0)
	# chaminé
	c.draw_rect(Rect2(x + w * 0.7, base - h - telhado * 0.85, 18, telhado * 0.5), parede.darkened(0.35))
	for j in janelas:
		var jr: Rect2 = j["r"]
		var acesa: bool = j.get("acesa", false)
		var vidro := Color(1.0, 0.80, 0.42) if acesa else Color(0.16, 0.20, 0.30)
		c.draw_rect(Rect2(x + jr.position.x - 4, base - h + jr.position.y - 4, jr.size.x + 8, jr.size.y + 8), parede.darkened(0.45))
		c.draw_rect(Rect2(x + jr.position.x, base - h + jr.position.y, jr.size.x, jr.size.y), vidro)
		c.draw_line(Vector2(x + jr.position.x + jr.size.x * 0.5, base - h + jr.position.y), Vector2(x + jr.position.x + jr.size.x * 0.5, base - h + jr.end.y), parede.darkened(0.45), 3.0)
		c.draw_line(Vector2(x + jr.position.x, base - h + jr.position.y + jr.size.y * 0.5), Vector2(x + jr.end.x, base - h + jr.position.y + jr.size.y * 0.5), parede.darkened(0.45), 3.0)
	if porta:
		c.draw_rect(Rect2(x + w * 0.15, base - 92, 46, 92), parede.darkened(0.55))
		c.draw_circle(Vector2(x + w * 0.15 + 38, base - 46), 3.0, Color(0.8, 0.7, 0.4))


func _poste(c: CanvasItem, x: float, base: float) -> void:
	c.draw_line(Vector2(x, base), Vector2(x, base - 190), Color(0.12, 0.12, 0.14), 7.0)
	c.draw_line(Vector2(x, base - 186), Vector2(x + 26, base - 186), Color(0.12, 0.12, 0.14), 5.0)
	c.draw_rect(Rect2(x + 14, base - 186, 24, 30), Color(0.12, 0.12, 0.14))
	c.draw_rect(Rect2(x + 17, base - 182, 18, 22), Color(1.0, 0.82, 0.48))


func _seta(c: CanvasItem, x: float, base: float, texto: String, esquerda: bool) -> void:
	c.draw_line(Vector2(x, base), Vector2(x, base - 130), Color(0.30, 0.22, 0.15), 8.0)
	var y := base - 130
	var d := -1.0 if esquerda else 1.0
	var pts := PackedVector2Array([
		Vector2(x - 60 * d, y - 22), Vector2(x + 50 * d, y - 22), Vector2(x + 72 * d, y), Vector2(x + 50 * d, y + 22), Vector2(x - 60 * d, y + 22)
	])
	c.draw_colored_polygon(pts, Color(0.55, 0.40, 0.25))
	c.draw_polyline(pts + PackedVector2Array([pts[0]]), Color(0.30, 0.22, 0.15), 3.0)
	var fonte := ThemeDB.fallback_font
	var tam := fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 24)
	c.draw_string(fonte, Vector2(x - tam.x * 0.5 + 6 * d, y + 9), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color(0.15, 0.10, 0.06))


func _ondas(c: Camada, y0: float, y1: float, deslocamento: float, forca: float, cor: Color) -> void:
	var w := c.tela.x
	var linhas := 9
	for i in linhas:
		var u := float(i) / (linhas - 1)
		var y := lerpf(y0, y1, u * u)
		var amp := (2.0 + u * 7.0) * forca
		var pts := PackedVector2Array()
		var passo := 40.0
		var x := -passo
		var vel := 0.6 + u * 0.8
		while x <= w + passo:
			var mx := x + deslocamento * (0.2 + u * 0.6)
			pts.append(Vector2(x, y + sin(mx * (0.012 - u * 0.006) + c.t * vel + i) * amp + sin(mx * 0.031 + c.t * 1.7) * amp * 0.4))
			x += passo
		c.draw_polyline(pts, Color(cor.r, cor.g, cor.b, cor.a * (0.35 + u * 0.65)), 1.5 + u * 2.5)


# ---------------------------------------------------------------- céu, nuvens, mar

func _pintar_ceu(c: Camada) -> void:
	var w := c.tela.x
	_retangulo_degrade(c, Rect2(-10, -60, w + 20, 560), Color(0.08, 0.11, 0.24), Color(0.26, 0.33, 0.50))
	if not _raio.is_empty():
		var tt: float = _raio["t"]
		var f: float = _raio["forca"] * clampf(1.0 - tt / 0.5, 0.0, 1.0)
		if fmod(tt, 0.12) < 0.08:
			var r := RandomNumberGenerator.new()
			r.seed = _raio["semente"]
			var p := Vector2(float(_raio["x"]) * w / 1280.0, -10)
			var pts := PackedVector2Array([p])
			while p.y < 360:
				p += Vector2(r.randf_range(-40, 40), r.randf_range(25, 55))
				pts.append(p)
			c.draw_polyline(pts, Color(0.95, 0.97, 1.0, f), 4.0)
			c.draw_polyline(pts, Color(0.75, 0.82, 1.0, f * 0.4), 12.0)


func _pintar_nuvens(c: Camada) -> void:
	var w := c.tela.x
	var vel := 12.0 + tempestade * 10.0
	for camada_n in 2:
		var cor := Color(0.16, 0.19, 0.30) if camada_n == 0 else Color(0.11, 0.13, 0.22)
		var y_base := 60.0 + camada_n * 70.0
		for i in 7:
			var largura_nuvem := 380.0 + (i * 53 % 160)
			var x := fmod(i * 330.0 + c.t * vel * (1.0 + camada_n * 0.6) - c.cam_x * (0.04 + camada_n * 0.04), w + 700.0) - 350.0
			var y := y_base + (i * 37 % 60)
			for k in 5:
				var kx := x + k * largura_nuvem * 0.2
				var ky := y + sin(k * 1.7 + i) * 12.0
				c.draw_circle(Vector2(kx, ky), 55.0 + (k * 13 + i * 7) % 35, cor)


func _pintar_mar(c: Camada) -> void:
	var w := c.tela.x
	var horizonte := 430.0
	_retangulo_degrade(c, Rect2(-10, horizonte, w + 20, 330), Color(0.20, 0.27, 0.42), Color(0.06, 0.10, 0.20))
	var forca := 1.0 + tempestade * 0.45
	_ondas(c, horizonte + 4, 720, c.cam_x * 0.6, forca, Color(0.55, 0.66, 0.82, 0.55))
	# brilho do farol na água
	var de_frente := feixe_de_frente()
	if de_frente > 0.05 and id != "farol":
		var x := pos_farol.x + c.cam_x * (1.0 - fator_farol) - c.cam_x
		for i in 8:
			var y := horizonte + 8 + i * 14.0
			var lw := 30.0 + i * 22.0
			c.draw_line(Vector2(x - lw * 0.5 + sin(c.t * 3.0 + i) * 8, y), Vector2(x + lw * 0.5 + sin(c.t * 3.0 + i) * 8, y), Color(1.0, 0.85, 0.5, de_frente * 0.5 * (1.0 - i / 9.0)), 3.0)


# ---------------------------------------------------------------- farol ao longe

func _pintar_farol_longe(c: Camada) -> void:
	var p := pos_farol
	var esc := 0.55 if id == "porto" else 1.0
	var h := 120.0 * esc
	var wb := 16.0 * esc
	var wt := 10.0 * esc
	c.draw_colored_polygon(PackedVector2Array([p + Vector2(-wb, h + 10 * esc), p + Vector2(wb, h + 10 * esc), p + Vector2(wt, 12 * esc), p + Vector2(-wt, 12 * esc)]), Color(0.55, 0.55, 0.60))
	for i in 3:
		var y0 := p.y + (30.0 + i * 30.0) * esc
		var u0 := (y0 - p.y - 12 * esc) / (h - 2 * esc)
		var ww := lerpf(wt, wb, u0)
		c.draw_rect(Rect2(p.x - ww, y0, ww * 2, 12 * esc), Color(0.50, 0.20, 0.18))
	var aceso := farol_aceso
	var cor_lanterna := Color(0.25, 0.28, 0.35).lerp(Color(1.0, 0.90, 0.6), aceso)
	c.draw_rect(Rect2(p.x - wt, p.y - 4 * esc, wt * 2, 16 * esc), cor_lanterna)
	c.draw_colored_polygon(PackedVector2Array([p + Vector2(-wt - 3, -4 * esc), p + Vector2(wt + 3, -4 * esc), p + Vector2(0, -16 * esc)]), Color(0.30, 0.14, 0.14))


func _pintar_longe_porto(c: Camada) -> void:
	var w := c.tela.x + (largura - c.tela.x) * fator_farol + 200
	_morro(c, -100, 420, 432, 40, Color(0.12, 0.15, 0.24), 3)
	_morro(c, 1000, 1360, 434, 80, Color(0.10, 0.12, 0.20), 5, 10)
	_morro(c, 1500, w, 432, 30, Color(0.12, 0.15, 0.24), 9)


func _pintar_longe_vila(c: Camada) -> void:
	var w := c.tela.x + (largura - c.tela.x) * fator_farol + 300
	_morro(c, -200, 900, 470, 120, Color(0.13, 0.16, 0.27), 11)
	_morro(c, 700, w, 470, 210, Color(0.10, 0.13, 0.22), 12, 22)
	c.draw_colored_polygon(PackedVector2Array([Vector2(1170, 460), Vector2(1310, 460), Vector2(1290, 420), Vector2(1190, 425)]), Color(0.09, 0.11, 0.19))


# ---------------------------------------------------------------- porto

func _pintar_barco_marta(c: Camada) -> void:
	var x := 470.0
	var balanco := sin(c.t * 1.3) * (4.0 + tempestade * 3.0)
	var incl := sin(c.t * 1.1 + 0.5) * 0.04 * (1.0 + tempestade)
	var y := 575.0 + balanco
	var casco := PackedVector2Array([Vector2(-130, -30), Vector2(140, -38), Vector2(110, 10), Vector2(-100, 12)])
	var t := Transform2D(incl, Vector2(x, y))
	c.draw_set_transform_matrix(t)
	c.draw_colored_polygon(casco, Color(0.55, 0.22, 0.18))
	c.draw_line(Vector2(-130, -30), Vector2(140, -38), Color(0.85, 0.80, 0.70), 6.0)
	c.draw_line(Vector2(-10, -34), Vector2(-10, -220), Color(0.30, 0.22, 0.15), 6.0)
	c.draw_line(Vector2(-10, -200), Vector2(90, -40), Color(0.25, 0.20, 0.15), 2.0)
	c.draw_line(Vector2(-10, -200), Vector2(-120, -36), Color(0.25, 0.20, 0.15), 2.0)
	var fonte := ThemeDB.fallback_font
	c.draw_string(fonte, Vector2(20, -8), "MARÉ", HORIZONTAL_ALIGNMENT_LEFT, -1, 20, Color(0.95, 0.88, 0.7))
	c.draw_set_transform_matrix(Transform2D.IDENTITY)


func _pintar_porto(c: Camada) -> void:
	# galpão de pesca
	c.draw_rect(Rect2(1120, 420, 360, 180), Color(0.36, 0.30, 0.26))
	for i in 12:
		c.draw_line(Vector2(1120 + i * 30, 420), Vector2(1120 + i * 30, 600), Color(0.30, 0.24, 0.20), 2.0)
	c.draw_colored_polygon(PackedVector2Array([Vector2(1100, 425), Vector2(1300, 340), Vector2(1500, 425)]), Color(0.30, 0.20, 0.20))
	c.draw_rect(Rect2(1270, 450, 60, 44), Color(1.0, 0.78, 0.42))
	c.draw_rect(Rect2(1266, 446, 68, 52), Color(0.2, 0.15, 0.12), false, 5.0)
	c.draw_rect(Rect2(1160, 500, 70, 100), Color(0.20, 0.15, 0.12))
	# rede pendurada no galpão
	for i in 8:
		c.draw_line(Vector2(1360 + i * 12, 470), Vector2(1352 + i * 14, 560), Color(0.60, 0.55, 0.42), 1.5)
	for j in 6:
		c.draw_line(Vector2(1358, 480 + j * 14), Vector2(1460, 482 + j * 14), Color(0.60, 0.55, 0.42), 1.5)
	# trapiche
	c.draw_rect(Rect2(-40, 600, 1600, 16), Color(0.45, 0.33, 0.22))
	c.draw_rect(Rect2(-40, 616, 1600, 22), Color(0.22, 0.16, 0.11))
	for i in 54:
		c.draw_line(Vector2(-40 + i * 30, 600), Vector2(-40 + i * 30, 616), Color(0.32, 0.23, 0.15), 2.0)
	for i in 14:
		var px := -20 + i * 120.0
		c.draw_rect(Rect2(px, 590, 16, 140), Color(0.26, 0.19, 0.13))
	# água sob o trapiche
	_retangulo_degrade(c, Rect2(-40, 638, 1620, 90), Color(0.08, 0.13, 0.24), Color(0.03, 0.06, 0.12))
	# costão de pedras e caminho
	var pts := PackedVector2Array([Vector2(1540, 760), Vector2(1540, 610), Vector2(1600, 600), Vector2(largura + 60, 600), Vector2(largura + 60, 760)])
	c.draw_colored_polygon(pts, Color(0.30, 0.29, 0.30))
	c.draw_rect(Rect2(1540, 600, largura - 1480, 12), Color(0.40, 0.38, 0.38))
	var r := RandomNumberGenerator.new()
	r.seed = 21
	for i in 40:
		var sx := r.randf_range(1560, largura)
		var sy := r.randf_range(615, 720)
		c.draw_circle(Vector2(sx, sy), r.randf_range(8, 22), Color(0.24, 0.23, 0.25).lightened(r.randf() * 0.1))
	# bote virado de alguém que não voltou
	c.draw_colored_polygon(PackedVector2Array([Vector2(1730, 600), Vector2(1950, 600), Vector2(1925, 550), Vector2(1840, 535), Vector2(1755, 550)]), Color(0.35, 0.36, 0.38))
	c.draw_line(Vector2(1745, 560), Vector2(1935, 560), Color(0.50, 0.50, 0.50), 3.0)
	var fonte := ThemeDB.fallback_font
	c.draw_string(fonte, Vector2(1800, 588), "J        A", HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Color(0.75, 0.72, 0.65, 0.7))
	# sino do porto
	c.draw_line(Vector2(250, 600), Vector2(250, 380), Color(0.28, 0.20, 0.14), 9.0)
	c.draw_line(Vector2(222, 385), Vector2(282, 385), Color(0.28, 0.20, 0.14), 7.0)
	# placa do porto
	c.draw_line(Vector2(990, 600), Vector2(990, 470), Color(0.30, 0.22, 0.15), 7.0)
	c.draw_line(Vector2(1030, 600), Vector2(1030, 470), Color(0.30, 0.22, 0.15), 7.0)
	c.draw_rect(Rect2(950, 430, 120, 60), Color(0.55, 0.42, 0.28))
	c.draw_string(fonte, Vector2(962, 457), "VELA ALTA", HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color(0.18, 0.12, 0.08))
	c.draw_string(fonte, Vector2(970, 480), "porto", HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color(0.18, 0.12, 0.08))
	# caixotes e barris
	for b in [[860, 560], [900, 560], [880, 520]]:
		c.draw_rect(Rect2(b[0], b[1], 40, 40), Color(0.48, 0.36, 0.22))
		c.draw_rect(Rect2(b[0], b[1], 40, 40), Color(0.30, 0.22, 0.14), false, 3.0)
	for b in [1520, 1565]:
		c.draw_rect(Rect2(b, 545, 38, 55), Color(0.40, 0.28, 0.18))
		c.draw_line(Vector2(b, 560), Vector2(b + 38, 560), Color(0.2, 0.2, 0.22), 3.0)
		c.draw_line(Vector2(b, 585), Vector2(b + 38, 585), Color(0.2, 0.2, 0.22), 3.0)
	_poste(c, 790, 600)
	_poste(c, 1670, 600)
	_seta(c, 2180, 600, "Vila", false)


func _pintar_porto_anim(c: Camada) -> void:
	# sino balançando
	var ang := sin(c.t * 2.0) * (0.06 + tempestade * 0.05)
	c.draw_set_transform(Vector2(250, 388), ang, Vector2.ONE)
	c.draw_colored_polygon(PackedVector2Array([Vector2(-14, 0), Vector2(14, 0), Vector2(20, 34), Vector2(-20, 34)]), Color(0.70, 0.55, 0.25))
	c.draw_circle(Vector2(0, 36), 5.0, Color(0.5, 0.4, 0.2))
	c.draw_set_transform_matrix(Transform2D.IDENTITY)
	# espuma em volta dos pilares
	for i in 14:
		var px := -12 + i * 120.0
		var f := 0.5 + 0.5 * sin(c.t * 2.0 + i)
		c.draw_arc(Vector2(px, 660), 14.0 + f * 6.0, PI, TAU, 10, Color(0.75, 0.82, 0.92, 0.35 + f * 0.2), 2.0)
	# ondas sob o trapiche
	for k in 3:
		var pts := PackedVector2Array()
		var y := 655.0 + k * 22.0
		for i in 42:
			var x := -40 + i * 40.0
			pts.append(Vector2(x, y + sin(x * 0.02 + c.t * (1.2 + k * 0.3)) * (3.0 + tempestade * 2.0)))
		c.draw_polyline(pts, Color(0.45, 0.58, 0.75, 0.4), 2.0)


# ---------------------------------------------------------------- vila

func _pintar_casas_fundo(c: Camada) -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 4
	var x := -100.0
	var limite := c.tela.x + (largura - c.tela.x) * 0.6 + 200
	while x < limite:
		var w := r.randf_range(120, 200)
		var h := r.randf_range(110, 170)
		var cor := Color(0.18, 0.20, 0.30)
		c.draw_rect(Rect2(x, 600 - h - 60, w, h + 60), cor)
		c.draw_colored_polygon(PackedVector2Array([Vector2(x - 8, 600 - h - 58), Vector2(x + w * 0.5, 600 - h - 120), Vector2(x + w + 8, 600 - h - 58)]), cor.darkened(0.2))
		if r.randf() < 0.6:
			c.draw_rect(Rect2(x + w * 0.4, 600 - h - 20, 22, 26), Color(1.0, 0.78, 0.40) * Color(1, 1, 1, 0.9))
		x += w + r.randf_range(10, 60)


func _pintar_vila(c: Camada) -> void:
	# rua de pedras
	c.draw_rect(Rect2(-40, 596, largura + 80, 200), Color(0.30, 0.29, 0.31))
	var r := RandomNumberGenerator.new()
	r.seed = 8
	for i in 160:
		var sx := r.randf_range(-20, largura + 20)
		var sy := r.randf_range(605, 720)
		var tam := r.randf_range(10, 22) * (0.6 + (sy - 600) / 200.0)
		c.draw_rect(Rect2(sx, sy, tam * 1.6, tam * 0.7), Color(0.34, 0.33, 0.36).darkened(r.randf() * 0.25))
	# casas
	_casa(c, 230, 600, 240, 220, 110, Color(0.62, 0.52, 0.42), Color(0.45, 0.22, 0.18), [{"r": Rect2(40, 60, 50, 50), "acesa": true}, {"r": Rect2(140, 60, 50, 50)}], true)
	_casa(c, 680, 600, 280, 250, 120, Color(0.50, 0.58, 0.62), Color(0.28, 0.26, 0.34), [{"r": Rect2(150, 50, 56, 56), "acesa": true}, {"r": Rect2(150, 150, 56, 56), "acesa": true}], true)
	# venda do Tomé
	_casa(c, 1000, 600, 330, 270, 130, Color(0.70, 0.60, 0.45), Color(0.50, 0.25, 0.18), [{"r": Rect2(230, 120, 70, 60), "acesa": false}], false)
	c.draw_rect(Rect2(1060, 470, 120, 130), Color(0.32, 0.22, 0.16))
	c.draw_rect(Rect2(1070, 480, 100, 70), Color(1.0, 0.80, 0.45))
	c.draw_colored_polygon(PackedVector2Array([Vector2(990, 430), Vector2(1340, 430), Vector2(1360, 465), Vector2(970, 465)]), Color(0.60, 0.25, 0.20))
	for i in 7:
		c.draw_rect(Rect2(970 + i * 56, 430, 28, 35), Color(0.88, 0.82, 0.70))
	c.draw_rect(Rect2(1080, 380, 170, 40), Color(0.28, 0.20, 0.14))
	var fonte := ThemeDB.fallback_font
	c.draw_string(fonte, Vector2(1092, 408), "VENDA DO TOMÉ", HORIZONTAL_ALIGNMENT_LEFT, -1, 20, Color(0.95, 0.85, 0.6))
	for b in [1290, 1330]:
		c.draw_rect(Rect2(b, 548, 34, 52), Color(0.42, 0.30, 0.18))
		c.draw_line(Vector2(b, 562), Vector2(b + 34, 562), Color(0.2, 0.2, 0.2), 3.0)
	_casa(c, 1460, 600, 250, 230, 140, Color(0.58, 0.42, 0.40), Color(0.25, 0.20, 0.26), [{"r": Rect2(40, 70, 50, 50), "acesa": true}, {"r": Rect2(150, 70, 50, 50)}], true)
	_casa(c, 1960, 600, 260, 240, 120, Color(0.48, 0.50, 0.42), Color(0.40, 0.18, 0.15), [{"r": Rect2(60, 60, 50, 50)}, {"r": Rect2(150, 60, 50, 50), "acesa": true}], true)
	# mural de avisos
	c.draw_line(Vector2(1790, 600), Vector2(1790, 440), Color(0.30, 0.22, 0.15), 8.0)
	c.draw_line(Vector2(1870, 600), Vector2(1870, 440), Color(0.30, 0.22, 0.15), 8.0)
	c.draw_rect(Rect2(1770, 410, 120, 100), Color(0.42, 0.32, 0.22))
	c.draw_rect(Rect2(1782, 422, 50, 60), Color(0.85, 0.80, 0.66))
	c.draw_rect(Rect2(1840, 430, 40, 40), Color(0.80, 0.76, 0.62))
	for i in 4:
		c.draw_line(Vector2(1788, 434 + i * 11), Vector2(1826, 434 + i * 11), Color(0.3, 0.3, 0.3), 2.0)
	# poço
	c.draw_rect(Rect2(2270, 540, 90, 60), Color(0.42, 0.40, 0.40))
	c.draw_line(Vector2(2275, 540), Vector2(2275, 460), Color(0.3, 0.22, 0.15), 6.0)
	c.draw_line(Vector2(2355, 540), Vector2(2355, 460), Color(0.3, 0.22, 0.15), 6.0)
	c.draw_colored_polygon(PackedVector2Array([Vector2(2260, 465), Vector2(2315, 430), Vector2(2370, 465)]), Color(0.40, 0.20, 0.16))
	_poste(c, 560, 600)
	_poste(c, 1700, 600)
	_seta(c, 2420, 600, "Farol", false)
	_seta(c, 80, 600, "Porto", true)


func _pintar_vila_anim(c: Camada) -> void:
	var v := 1.0 + tempestade * 0.6
	# varal com roupas balançando entre as duas primeiras casas
	var a := Vector2(470, 440)
	var b := Vector2(680, 430)
	var pts := PackedVector2Array()
	for i in 11:
		var u := i / 10.0
		pts.append(a.lerp(b, u) + Vector2(0, sin(u * PI) * 22.0 + sin(c.t * 3.0) * 3.0 * v))
	c.draw_polyline(pts, Color(0.75, 0.72, 0.65), 2.0)
	var cores := [Color(0.85, 0.30, 0.25), Color(0.90, 0.86, 0.75), Color(0.30, 0.45, 0.70)]
	for k in 3:
		var p := pts[2 + k * 3]
		var ang := sin(c.t * 4.0 + k) * 0.25 * v
		c.draw_set_transform(p, ang, Vector2.ONE)
		c.draw_colored_polygon(PackedVector2Array([Vector2(-18, 0), Vector2(18, 0), Vector2(20 + sin(c.t * 7.0 + k) * 6.0 * v, 46), Vector2(-16, 44)]), cores[k])
		c.draw_set_transform_matrix(Transform2D.IDENTITY)
	# fumaça das chaminés
	for ch in [Vector2(415, 290), Vector2(894, 255), Vector2(1241, 225), Vector2(1647, 245)]:
		for i in 6:
			var tt := fmod(c.t * 0.5 + i / 6.0, 1.0)
			var p2: Vector2 = ch + Vector2(tt * 120.0 * v + sin(tt * 6.0 + i) * 8.0, -tt * 110.0)
			c.draw_circle(p2, 10.0 + tt * 26.0, Color(0.55, 0.58, 0.66, 0.30 * (1.0 - tt)))
	# gato no telhado da casa rosada
	var gx := 1585.0
	var gy := 236.0
	var pulo := maxf(0.0, sin(minf(_gato_t, 1.0) * PI)) * 40.0
	gy -= pulo
	var cor := Color(0.10, 0.09, 0.10)
	c.draw_circle(Vector2(gx, gy), 16.0, cor)
	c.draw_circle(Vector2(gx + 16, gy - 14), 11.0, cor)
	c.draw_colored_polygon(PackedVector2Array([Vector2(gx + 9, gy - 20), Vector2(gx + 12, gy - 34), Vector2(gx + 18, gy - 23)]), cor)
	c.draw_colored_polygon(PackedVector2Array([Vector2(gx + 18, gy - 23), Vector2(gx + 25, gy - 34), Vector2(gx + 26, gy - 18)]), cor)
	var rabo := PackedVector2Array()
	for i in 8:
		var u := i / 7.0
		rabo.append(Vector2(gx - 14 - u * 26.0, gy + 4 - u * 30.0 + sin(c.t * 2.5 + u * 3.0) * 8.0 * u))
	c.draw_polyline(rabo, cor, 5.0)
	var olho := 1.0 if fmod(c.t, 4.0) > 0.15 else 0.0
	c.draw_circle(Vector2(gx + 20, gy - 16), 2.5 * olho, Color(0.9, 0.85, 0.3))
	# janela do Tomé: vela que só aparece quando ele agradece
	if janela_tome > 0.01:
		var j := Vector2(1265, 470)
		c.draw_rect(Rect2(j.x - 8, j.y - 2, 16, 26), Color(0.95, 0.92, 0.85, janela_tome))
		c.draw_circle(j + Vector2(0, -8 + sin(c.t * 9.0)), 6.0, Color(1.0, 0.75, 0.3, janela_tome))
	# janelas que acendem em resposta ao clarão
	if luzes_vila > 0.01:
		var janelas := [Vector2(395, 445), Vector2(1555, 455), Vector2(2045, 445), Vector2(855, 545)]
		for i in janelas.size():
			var f := clampf(luzes_vila * janelas.size() - i, 0.0, 1.0)
			if f > 0.0:
				c.draw_circle(janelas[i], 34.0 * f, Color(1.0, 0.8, 0.45, 0.22 * f))


var _gato_t: float = 10.0


func assustar_gato() -> void:
	_gato_t = 0.0


func _physics_process(delta: float) -> void:
	_gato_t += delta * 2.2


# ---------------------------------------------------------------- farol por fora

func _pintar_penhasco(c: Camada) -> void:
	# topo do penhasco, grama e beirada
	var pts := PackedVector2Array([Vector2(-60, 760), Vector2(-60, 596), Vector2(largura + 60, 596), Vector2(largura + 60, 760)])
	c.draw_colored_polygon(pts, Color(0.26, 0.30, 0.24))
	c.draw_rect(Rect2(-60, 596, largura + 120, 14), Color(0.30, 0.38, 0.26))
	var r := RandomNumberGenerator.new()
	r.seed = 33
	for i in 50:
		var sx := r.randf_range(0, largura)
		var sy := r.randf_range(620, 720)
		c.draw_circle(Vector2(sx, sy), r.randf_range(10, 26), Color(0.30, 0.30, 0.32).darkened(r.randf() * 0.3))
	# pedras grandes no mar à direita
	c.draw_colored_polygon(PackedVector2Array([Vector2(1500, 600), Vector2(1560, 500), Vector2(1630, 520), Vector2(1700, 600)]), Color(0.22, 0.22, 0.26))
	# cerca velha
	for i in 6:
		var fx := 250 + i * 60.0
		c.draw_line(Vector2(fx, 600), Vector2(fx, 540), Color(0.40, 0.32, 0.22), 6.0)
	c.draw_line(Vector2(250, 555), Vector2(550, 560), Color(0.40, 0.32, 0.22), 4.0)
	# âncora
	c.draw_line(Vector2(640, 600), Vector2(640, 500), Color(0.35, 0.28, 0.24), 9.0)
	c.draw_arc(Vector2(640, 560), 40.0, 0.2, PI - 0.2, 12, Color(0.35, 0.28, 0.24), 9.0)
	c.draw_line(Vector2(615, 515), Vector2(665, 515), Color(0.35, 0.28, 0.24), 8.0)
	c.draw_arc(Vector2(640, 492), 10.0, 0, TAU, 12, Color(0.35, 0.28, 0.24), 5.0)
	_seta(c, 70, 600, "Vila", true)


func _pintar_farol_perto(c: Camada) -> void:
	var cx := 1100.0
	var base := 600.0
	var topo := 130.0
	var wb := 120.0
	var wt := 75.0
	c.draw_colored_polygon(PackedVector2Array([Vector2(cx - wb, base), Vector2(cx + wb, base), Vector2(cx + wt, topo), Vector2(cx - wt, topo)]), Color(0.88, 0.85, 0.80))
	for i in 4:
		var y0 := topo + 40 + i * 110.0
		var y1 := y0 + 55.0
		var u0 := (y0 - topo) / (base - topo)
		var u1 := (y1 - topo) / (base - topo)
		var w0 := lerpf(wt, wb, u0)
		var w1 := lerpf(wt, wb, u1)
		c.draw_colored_polygon(PackedVector2Array([Vector2(cx - w0, y0), Vector2(cx + w0, y0), Vector2(cx + w1, y1), Vector2(cx - w1, y1)]), Color(0.70, 0.18, 0.16))
	# lado escuro da torre
	c.draw_colored_polygon(PackedVector2Array([Vector2(cx + wb * 0.45, base), Vector2(cx + wb, base), Vector2(cx + wt, topo), Vector2(cx + wt * 0.45, topo)]), Color(0, 0, 0.05, 0.25))
	# porta e janelinhas
	c.draw_rect(Rect2(cx - 34, base - 120, 68, 120), Color(0.26, 0.18, 0.12))
	c.draw_arc(Vector2(cx, base - 120), 34.0, PI, TAU, 12, Color(0.26, 0.18, 0.12), 2.0)
	c.draw_colored_polygon(PackedVector2Array([Vector2(cx - 34, base - 120), Vector2(cx, base - 152), Vector2(cx + 34, base - 120)]), Color(0.26, 0.18, 0.12))
	c.draw_circle(Vector2(cx + 22, base - 60), 4.0, Color(0.8, 0.7, 0.3))
	for y in [300.0, 420.0]:
		c.draw_rect(Rect2(cx - 12, y, 24, 36), Color(0.12, 0.14, 0.2))
	# galeria e lanterna
	c.draw_rect(Rect2(cx - 100, topo - 14, 200, 16), Color(0.15, 0.15, 0.18))
	for i in 11:
		c.draw_line(Vector2(cx - 95 + i * 19, topo - 14), Vector2(cx - 95 + i * 19, topo - 50), Color(0.15, 0.15, 0.18), 3.0)
	c.draw_line(Vector2(cx - 100, topo - 50), Vector2(cx + 100, topo - 50), Color(0.15, 0.15, 0.18), 4.0)
	c.draw_rect(Rect2(cx - 55, topo - 105, 110, 92), Color(0.20, 0.24, 0.32))
	c.draw_colored_polygon(PackedVector2Array([Vector2(cx - 66, topo - 105), Vector2(cx + 66, topo - 105), Vector2(cx, topo - 160)]), Color(0.60, 0.16, 0.14))
	c.draw_circle(Vector2(cx, topo - 165), 7.0, Color(0.15, 0.15, 0.18))


func _pintar_farol_anim(c: Camada) -> void:
	# espuma batendo nas pedras
	var v := 1.0 + tempestade * 0.6
	for i in 10:
		var tt := fmod(c.t * 0.7 + i * 0.137, 1.0)
		var p := Vector2(1560 + i * 14.0, 600 - tt * 120.0 * v)
		c.draw_circle(p + Vector2(sin(i) * 30.0 * tt, 0), 6.0 + tt * 14.0, Color(0.85, 0.90, 0.98, 0.5 * (1.0 - tt)))
	# grama balançando
	var r := RandomNumberGenerator.new()
	r.seed = 5
	for i in 60:
		var gx := r.randf_range(0, largura)
		var h := r.randf_range(14, 30)
		var dobra := sin(c.t * 2.5 + gx * 0.01) * 6.0 * v + 5.0 * v
		c.draw_line(Vector2(gx, 602), Vector2(gx + dobra, 602 - h), Color(0.32, 0.42, 0.28), 2.5)


# ---------------------------------------------------------------- dentro do farol

func _pintar_dentro(c: Camada) -> void:
	# parede redonda de pedra
	_retangulo_degrade(c, Rect2(0, 0, largura, 620), Color(0.30, 0.28, 0.30), Color(0.40, 0.36, 0.34))
	var r := RandomNumberGenerator.new()
	r.seed = 77
	for fila in 14:
		var y := fila * 46.0
		var x := -r.randf_range(0, 60)
		while x < largura:
			var w := r.randf_range(70, 130)
			c.draw_rect(Rect2(x + 3, y + 3, w - 6, 40), Color(0.36, 0.33, 0.33).darkened(r.randf() * 0.2))
			x += w
	# sombra nas laterais (parede curva)
	_retangulo_degrade(c, Rect2(0, 0, 260, 620), Color(0, 0, 0, 0.5), Color(0, 0, 0, 0.5))
	_retangulo_degrade(c, Rect2(largura - 260, 0, 260, 620), Color(0, 0, 0, 0.5), Color(0, 0, 0, 0.5))
	# janela com chuva
	c.draw_rect(Rect2(260, 140, 90, 150), Color(0.10, 0.14, 0.24))
	c.draw_rect(Rect2(260, 140, 90, 150), Color(0.22, 0.18, 0.15), false, 8.0)
	c.draw_line(Vector2(305, 140), Vector2(305, 290), Color(0.22, 0.18, 0.15), 5.0)
	# chão de tábuas
	c.draw_rect(Rect2(0, 600, largura, 140), Color(0.34, 0.25, 0.18))
	for i in 6:
		c.draw_line(Vector2(0, 612 + i * 20), Vector2(largura, 612 + i * 20), Color(0.26, 0.19, 0.13), 2.0)
	# escada em caracol subindo à direita
	for i in 11:
		var y := 600 - i * 46.0
		var x := 1330 + sin(i * 0.9) * 50.0
		c.draw_colored_polygon(PackedVector2Array([Vector2(x - 70, y), Vector2(x + 70, y), Vector2(x + 60, y - 14), Vector2(x - 60, y - 14)]), Color(0.30, 0.22, 0.16).lightened(0.05 * (i % 2)))
	c.draw_line(Vector2(1400, 600), Vector2(1400, 80), Color(0.18, 0.14, 0.12), 12.0)
	# placa na parede
	c.draw_rect(Rect2(600, 120, 400, 96), Color(0.30, 0.22, 0.15))
	c.draw_rect(Rect2(610, 130, 380, 76), Color(0.70, 0.60, 0.42))
	c.draw_circle(Vector2(620, 140), 4.0, Color(0.3, 0.3, 0.3))
	c.draw_circle(Vector2(980, 140), 4.0, Color(0.3, 0.3, 0.3))
	var fonte := ThemeDB.fallback_font
	var texto: String = Historia.ENIGMAS[0]["placa"]
	var tam := fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 24)
	c.draw_string(fonte, Vector2(800 - tam.x * 0.5, 178), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color(0.22, 0.14, 0.07))


func _pintar_dentro_anim(c: Camada) -> void:
	# chuva escorrendo na janela
	for i in 7:
		var tt := fmod(c.t * (0.3 + i * 0.05) + i * 0.21, 1.0)
		var x := 268.0 + i * 12.0
		c.draw_line(Vector2(x, 146 + tt * 130.0), Vector2(x, 146 + tt * 130.0 + 14.0), Color(0.6, 0.7, 0.85, 0.6), 2.0)
	if not _raio.is_empty() and fmod(float(_raio["t"]), 0.12) < 0.08:
		c.draw_rect(Rect2(264, 144, 82, 142), Color(0.9, 0.93, 1.0, 0.7))


# ---------------------------------------------------------------- topo do farol

func _pintar_vista_topo(c: Camada) -> void:
	var w := c.tela.x
	# mar visto do alto
	_retangulo_degrade(c, Rect2(-10, 470, w + 20, 300), Color(0.18, 0.25, 0.40), Color(0.05, 0.08, 0.16))
	_ondas(c, 474, 720, 0.0, 1.0 + tempestade * 0.4, Color(0.55, 0.66, 0.82, 0.45))
	# a ilha lá embaixo, com a vila e o porto pequeninos
	var meio := w * 0.5
	_morro(c, meio - 760, meio - 60, 560, 70, Color(0.14, 0.17, 0.25), 41)
	var janelas := [Vector2(-560, 540), Vector2(-510, 546), Vector2(-470, 538), Vector2(-420, 548), Vector2(-360, 544)]
	for i in janelas.size():
		var p: Vector2 = janelas[i] + Vector2(meio, 0)
		var acesa := luzes_vila * janelas.size() > i or (i == 3 and janela_tome > 0.1) or i % 2 == 0
		c.draw_rect(Rect2(p.x - 9, p.y - 10, 18, 14), Color(0.22, 0.22, 0.28))
		if acesa:
			c.draw_rect(Rect2(p.x - 3, p.y - 7, 6, 6), Color(1.0, 0.8, 0.45))
	# barquinho do porto com lanterna
	var b := Vector2(meio - 250, 590 + sin(c.t * 1.4) * 3.0)
	c.draw_colored_polygon(PackedVector2Array([b + Vector2(-16, 0), b + Vector2(16, 0), b + Vector2(10, 7), b + Vector2(-10, 7)]), Color(0.3, 0.15, 0.12))
	var aceno := 0.5 + 0.5 * sin(c.t * 8.0)
	c.draw_circle(b + Vector2(0, -8), 3.0 + aceno * 1.5 * luzes_vila, Color(1.0, 0.8, 0.45))


func _pintar_topo(c: Camada) -> void:
	var cx := 800.0
	# piso da galeria e grade
	c.draw_rect(Rect2(0, 600, largura, 30), Color(0.20, 0.20, 0.24))
	c.draw_rect(Rect2(0, 630, largura, 120), Color(0.12, 0.12, 0.15))
	for i in 33:
		var gx := i * 50.0
		c.draw_line(Vector2(gx, 600), Vector2(gx, 520), Color(0.16, 0.16, 0.20), 5.0)
	c.draw_line(Vector2(0, 520), Vector2(largura, 520), Color(0.16, 0.16, 0.20), 7.0)
	c.draw_line(Vector2(0, 560), Vector2(largura, 560), Color(0.16, 0.16, 0.20), 3.0)
	# lanterna: vidros, armação e o aparelho no meio
	c.draw_rect(Rect2(cx - 150, 160, 300, 440), Color(0.16, 0.20, 0.28, 0.85))
	for i in 5:
		c.draw_line(Vector2(cx - 150 + i * 75, 160), Vector2(cx - 150 + i * 75, 600), Color(0.12, 0.12, 0.15), 7.0)
	c.draw_line(Vector2(cx - 150, 380), Vector2(cx + 150, 380), Color(0.12, 0.12, 0.15), 6.0)
	c.draw_colored_polygon(PackedVector2Array([Vector2(cx - 175, 165), Vector2(cx + 175, 165), Vector2(cx, 40)]), Color(0.55, 0.15, 0.14))
	c.draw_rect(Rect2(cx - 40, 400, 80, 200), Color(0.30, 0.28, 0.25))
	c.draw_rect(Rect2(cx - 60, 390, 120, 20), Color(0.40, 0.35, 0.28))
	# suporte da lente (com ou sem a lente)
	var aceso := farol_aceso
	c.draw_arc(Vector2(cx, 290), 70.0, 0, TAU, 32, Color(0.45, 0.40, 0.30), 6.0)
	if lente_no_lugar > 0.0:
		var a := lente_no_lugar
		c.draw_circle(Vector2(cx, 290), 64.0, Color(0.60, 0.78, 0.88, 0.55 * a))
		for i in 5:
			c.draw_arc(Vector2(cx, 290), 12.0 + i * 11.0, 0, TAU, 32, Color(0.92, 0.97, 1.0, 0.55 * a), 2.0)
	var chama := chama_topo
	if chama > 0.0:
		var tremor := sin(c.t * 17.0) * 0.08 + sin(c.t * 7.0) * 0.05
		c.draw_circle(Vector2(cx, 300), 22.0 * chama * (1.0 + tremor), Color(1.0, 0.75, 0.35, 0.9))
		c.draw_circle(Vector2(cx, 296), 11.0 * chama * (1.0 + tremor), Color(1.0, 0.97, 0.8))
	if aceso > 0.0:
		c.draw_circle(Vector2(cx, 290), 90.0 + feixe_de_frente() * 60.0, Color(1.0, 0.85, 0.5, 0.18 * aceso))
	if coberta > 0.0:
		# casaco do faroleiro cobrindo a lente
		c.draw_colored_polygon(PackedVector2Array([
			Vector2(cx - 80, 210), Vector2(cx + 80, 205), Vector2(cx + 90, 370), Vector2(cx - 88, 375)
		]), Color(0.85, 0.62, 0.15, coberta))
		c.draw_line(Vector2(cx - 80, 230), Vector2(cx + 80, 225), Color(0.65, 0.45, 0.08, coberta), 4.0)


var lente_no_lugar: float = 0.0
var chama_topo: float = 0.0
var coberta: float = 0.0
