extends Node2D
# O balcão pintado e tudo que dá vida a ele: luz da luminária, luz atrás do
# vidro, poeira, chuva lá fora, reflexo, sombras e a silhueta do visitante.
# Tudo é posicionado em pixels da imagem (1536 x 864) e a cena inteira é
# escalada para cobrir a tela.

signal tocado(id: String)

const TAMANHO := Vector2(1536, 864)
const ALINHAMENTO_VERTICAL := 0.3  # em telas mais largas, corta mais embaixo
const ALVO_MINIMO := 74.0  # área mínima de toque, em pixels da imagem
# Linha da imagem que sempre fica na tela, mesmo nas telas mais largas, para
# que a frente do balcão (onde abre a gaveta) nunca fique cortada.
const FUNDO_SEMPRE_VISIVEL := 690.0

const VIDRO := Rect2(625, 15, 480, 530)
const LAMPADA := Vector2(262, 478)
const CENTRO_VIDRO := Vector2(865, 330)

# Retângulos de cada coisa tocável, conferidos sobre a arte.
const AREAS := {
	"mala": Rect2(352, 50, 205, 82), "peixe": Rect2(316, 162, 184, 78), "frasco": Rect2(503, 155, 64, 88),
	"globo": Rect2(252, 308, 76, 100), "gaiola": Rect2(336, 256, 122, 156), "esfera": Rect2(470, 288, 88, 118),
	"livros": Rect2(296, 445, 100, 95), "xicara": Rect2(408, 446, 60, 42), "tsuru": Rect2(418, 486, 70, 42),
	"ampulheta": Rect2(495, 428, 62, 98), "registro": Rect2(268, 582, 138, 70), "luminaria": Rect2(160, 388, 136, 135),
	"sino": Rect2(1336, 585, 88, 72), "caixa": Rect2(1178, 58, 194, 74), "xale": Rect2(1392, 4, 140, 180),
	"guardachuvas": Rect2(1172, 138, 130, 268), "relogio": Rect2(1316, 168, 126, 154), "redoma": Rect2(1452, 195, 80, 128),
	"mascara": Rect2(1292, 348, 96, 50), "mapa": Rect2(1412, 334, 92, 68), "pote": Rect2(1198, 428, 60, 102),
	"camera": Rect2(1298, 448, 94, 74), "vaso": Rect2(1430, 420, 106, 232), "trem": Rect2(0, 300, 168, 210),
	"vidro": Rect2(625, 15, 480, 530), "gaveta": Rect2(440, 625, 700, 239),
}

const SHADER_SILHUETA := """
shader_type canvas_item;
uniform sampler2D fundo : filter_linear;
uniform vec4 regiao;
uniform vec4 cor : source_color = vec4(0.11, 0.07, 0.05, 1.0);
uniform float forca = 0.0;
uniform float desfoque = 2.0;
uniform float claro = 0.0;
void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE * desfoque;
	float a = 0.0;
	for (int i = -2; i <= 2; i++) {
		for (int j = -2; j <= 2; j++) {
			a += texture(TEXTURE, UV + vec2(float(i), float(j)) * px).a;
		}
	}
	a /= 25.0;
	float nitido = texture(TEXTURE, UV).a;
	float largo = 0.0;
	for (int i = -2; i <= 2; i++) {
		for (int j = -2; j <= 2; j++) {
			largo += texture(TEXTURE, UV + vec2(float(i), float(j)) * TEXTURE_PIXEL_SIZE * 3.0).a;
		}
	}
	largo /= 25.0;
	// com o vidro limpo, a luz de trás desenha a borda de quem está ali
	float borda = clamp(a * (1.0 - largo) * 1.8, 0.0, 1.0) * claro * 0.55;
	vec3 bg = texture(fundo, regiao.xy + UV * regiao.zw).rgb;
	float lum = dot(bg, vec3(0.3, 0.55, 0.15));
	float m = mix(smoothstep(0.26, 0.5, lum), smoothstep(0.12, 0.3, lum), claro);
	vec3 c = mix(cor.rgb, vec3(1.0, 0.72, 0.42), borda);
	COLOR = vec4(c, mix(a, max(a, nitido), claro * 0.5) * m * forca);
}
"""

const SHADER_VIDRO := """
shader_type canvas_item;
uniform float claro = 0.0;
uniform float reflexo = 1.0;
void fragment() {
	vec3 bg = texture(TEXTURE, UV).rgb;
	float lum = dot(bg, vec3(0.3, 0.55, 0.15));
	float m = smoothstep(0.26, 0.5, lum);
	// vidro limpo: um corredor escuro, azul-esverdeado, com luz quente no fundo
	vec3 corredor = mix(vec3(0.05, 0.16, 0.19), vec3(0.12, 0.25, 0.26), smoothstep(0.2, 1.0, UV.y));
	corredor += vec3(0.85, 0.55, 0.25) * 0.38 * exp(-pow(distance(UV, vec2(0.5, 0.36)) * 2.4, 2.0));
	vec4 limpo = vec4(corredor, m * claro * 0.9);
	// faixa de reflexo que passa devagar
	float d = fract(UV.x * 0.8 + UV.y * 0.35 - TIME * 0.025);
	float faixa = smoothstep(0.0, 0.06, d) * (1.0 - smoothstep(0.06, 0.16, d));
	float brilho = faixa * 0.10 * reflexo * m;
	// reflexo da luminária, pequeno e torto, no canto do vidro (nunca o de quem está no balcão)
	float lamp = exp(-pow(distance(UV, vec2(0.08, 0.86)) * 9.0, 2.0)) * 0.22 * m * reflexo;
	vec3 cor = mix(limpo.rgb, vec3(1.0, 0.86, 0.62), clamp((brilho + lamp) * 3.0, 0.0, 1.0));
	COLOR = vec4(cor, clamp(limpo.a + brilho + lamp, 0.0, 1.0));
}
"""

const SHADER_SOMBRA := """
shader_type canvas_item;
uniform float escuro = 0.0;
void fragment() {
	vec2 c = (UV - vec2(0.5, 0.46)) * vec2(1.0, 1.25);
	float v = smoothstep(0.36, 0.9, length(c)) * 0.45;
	COLOR = vec4(0.01, 0.02, 0.03, clamp(v + escuro, 0.0, 1.0));
}
"""

const SHADER_RETANGULO := """
shader_type canvas_item;
uniform float borda = 0.3;
void fragment() {
	vec2 d = min(UV, 1.0 - UV);
	float e = smoothstep(0.0, borda, d.x) * smoothstep(0.0, borda, d.y);
	COLOR = vec4(COLOR.rgb, COLOR.a * e);
}
"""

var silhueta: Node2D
var brilhos_ativos: Array = []
var destaque_id: String = ""

var _escala: float = 1.0
var _mat_silhueta: ShaderMaterial
var _mat_vidro: ShaderMaterial
var _mat_sombra: ShaderMaterial
var _luz_lampada: Sprite2D
var _luz_balcao: Sprite2D
var _luz_vidro: Sprite2D
var _luz_destaque: Sprite2D
var _brilhos: Node2D
var _apagadores: Array[ColorRect] = []
var _tempo: float = 0.0
var _ruido := FastNoiseLite.new()
var _forca_lampada: float = 1.0
var _forca_vidro: float = 0.55
var _alvo_vidro: float = 0.55
var _tremor: float = 0.0


func _ready() -> void:
	_ruido.frequency = 2.2
	var tex_fundo: Texture2D = load("res://arte/fundo.jpg")
	var fundo := Sprite2D.new()
	fundo.texture = tex_fundo
	fundo.centered = false
	add_child(fundo)

	var brilho := _textura_brilho()
	_luz_vidro = _luz(brilho, CENTRO_VIDRO, Vector2(4.2, 5.2), Color(1.0, 0.72, 0.38))

	# vidro: corredor (no fim), faixa de reflexo e reflexo da luminária
	var vidro := Sprite2D.new()
	vidro.texture = tex_fundo
	vidro.region_enabled = true
	vidro.region_rect = VIDRO
	vidro.centered = false
	vidro.position = VIDRO.position
	_mat_vidro = ShaderMaterial.new()
	_mat_vidro.shader = _shader(SHADER_VIDRO)
	vidro.material = _mat_vidro
	_mat_vidro.set_shader_parameter("claro", 0.0)
	_mat_vidro.set_shader_parameter("reflexo", 1.0)
	add_child(vidro)

	# silhueta: desenhada em meia resolução e mostrada só onde o vidro é claro
	var sub := SubViewport.new()
	sub.size = Vector2i(VIDRO.size / 2.0)
	sub.transparent_bg = true
	sub.disable_3d = true
	sub.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sub)
	silhueta = preload("res://cenas/silhueta.tscn").instantiate()
	silhueta.scale = Vector2(0.5, 0.5)
	sub.add_child(silhueta)
	var mostra := Sprite2D.new()
	mostra.texture = sub.get_texture()
	mostra.centered = false
	mostra.position = VIDRO.position
	mostra.scale = Vector2(2, 2)
	_mat_silhueta = ShaderMaterial.new()
	_mat_silhueta.shader = _shader(SHADER_SILHUETA)
	_mat_silhueta.set_shader_parameter("fundo", tex_fundo)
	_mat_silhueta.set_shader_parameter("regiao", Vector4(VIDRO.position.x / TAMANHO.x, VIDRO.position.y / TAMANHO.y, VIDRO.size.x / TAMANHO.x, VIDRO.size.y / TAMANHO.y))
	mostra.material = _mat_silhueta
	for par in [["forca", 0.0], ["desfoque", 3.5], ["claro", 0.0], ["cor", Color(0.11, 0.07, 0.05)]]:
		_mat_silhueta.set_shader_parameter(par[0], par[1])
	add_child(mostra)

	_luz_lampada = _luz(brilho, LAMPADA, Vector2(2.6, 2.4), Color(1.0, 0.68, 0.3))
	_luz_balcao = _luz(brilho, Vector2(330, 650), Vector2(5.5, 1.6), Color(1.0, 0.55, 0.22))
	_luz_destaque = _luz(brilho, AREAS["caixa"].get_center(), Vector2(2.4, 1.3), Color(1.0, 0.85, 0.5))
	_luz_destaque.modulate.a = 0.0

	add_child(_poeira(Rect2(140, 300, 330, 320), 26, Color(1.0, 0.8, 0.5, 0.45)))
	add_child(_poeira(Rect2(660, 80, 420, 460), 34, Color(1.0, 0.85, 0.6, 0.3)))
	add_child(_chuva())

	_brilhos = Node2D.new()
	_brilhos.draw.connect(_desenhar_brilhos)
	add_child(_brilhos)

	for r in [Rect2(-120, -60, 420, 720), Rect2(1110, -80, 520, 700), Rect2(180, -80, 460, 700), Rect2(520, -80, 700, 760), Rect2(-120, 500, 1780, 460)]:
		var c := ColorRect.new()
		c.position = r.position
		c.size = r.size
		c.color = Color(0.0, 0.01, 0.02, 0.0)
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var m := ShaderMaterial.new()
		m.shader = _shader(SHADER_RETANGULO)
		c.material = m
		add_child(c)
		_apagadores.append(c)

	var sombra := ColorRect.new()
	sombra.size = TAMANHO
	sombra.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mat_sombra = ShaderMaterial.new()
	_mat_sombra.shader = _shader(SHADER_SOMBRA)
	sombra.material = _mat_sombra
	_mat_sombra.set_shader_parameter("escuro", 0.0)
	add_child(sombra)

	get_viewport().size_changed.connect(_ajustar)
	_ajustar()


func _shader(codigo: String) -> Shader:
	var s := Shader.new()
	s.code = codigo
	return s


func _textura_brilho() -> Texture2D:
	var g := Gradient.new()
	g.set_color(0, Color(1, 1, 1, 1))
	g.set_color(1, Color(1, 1, 1, 0))
	g.add_point(0.35, Color(1, 1, 1, 0.38))
	var t := GradientTexture2D.new()
	t.gradient = g
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(1.0, 0.5)
	t.width = 128
	t.height = 128
	return t


func _luz(tex: Texture2D, pos: Vector2, esc: Vector2, cor: Color) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = tex
	s.position = pos
	s.scale = esc
	s.self_modulate = cor
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	s.material = m
	add_child(s)
	return s


func _poeira(area: Rect2, quantidade: int, cor: Color) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.position = area.get_center()
	p.amount = quantidade
	p.lifetime = 9.0
	p.preprocess = 9.0
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = area.size / 2.0
	p.direction = Vector2(0.3, -1)
	p.spread = 180.0
	p.gravity = Vector2(0, 1.5)
	p.initial_velocity_min = 2.0
	p.initial_velocity_max = 7.0
	p.scale_amount_min = 0.5
	p.scale_amount_max = 1.6
	p.color = cor
	var rampa := Gradient.new()
	rampa.set_color(0, Color(1, 1, 1, 0))
	rampa.set_color(1, Color(1, 1, 1, 0))
	rampa.add_point(0.25, Color(1, 1, 1, 1))
	rampa.add_point(0.75, Color(1, 1, 1, 1))
	p.color_ramp = rampa
	var img := Image.create(8, 8, false, Image.FORMAT_RGBA8)
	for x in 8:
		for y in 8:
			var d := Vector2(x - 3.5, y - 3.5).length() / 4.0
			img.set_pixel(x, y, Color(1, 1, 1, clampf(1.0 - d, 0.0, 1.0)))
	p.texture = ImageTexture.create_from_image(img)
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	p.material = m
	return p


func _chuva() -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.position = Vector2(95, -10)
	p.amount = 70
	p.lifetime = 0.9
	p.preprocess = 1.0
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(110, 4)
	p.direction = Vector2(-0.12, 1)
	p.spread = 2.0
	p.gravity = Vector2.ZERO
	p.initial_velocity_min = 520.0
	p.initial_velocity_max = 640.0
	p.color = Color(0.7, 0.9, 0.95, 0.16)
	var img := Image.create(2, 22, false, Image.FORMAT_RGBA8)
	img.fill(Color(1, 1, 1, 1))
	p.texture = ImageTexture.create_from_image(img)
	p.particle_flag_align_y = true
	return p


func _ajustar() -> void:
	var tela := get_viewport_rect().size
	_escala = maxf(tela.x / TAMANHO.x, tela.y / TAMANHO.y)
	scale = Vector2(_escala, _escala)
	var y := (tela.y - TAMANHO.y * _escala) * ALINHAMENTO_VERTICAL
	y = minf(y, tela.y - FUNDO_SEMPRE_VISIVEL * _escala)
	position = Vector2((tela.x - TAMANHO.x * _escala) / 2.0, y)
	if is_instance_valid(_brilhos):
		_brilhos.queue_redraw()


func para_imagem(p: Vector2) -> Vector2:
	return (p - position) / _escala


func para_tela(p: Vector2) -> Vector2:
	return p * _escala + position


func retangulo_na_tela(id: String) -> Rect2:
	var r: Rect2 = AREAS[id]
	return Rect2(para_tela(r.position), r.size * _escala)


# Devolve a área tocada entre as permitidas. Áreas pequenas crescem até o
# mínimo de toque; se duas servirem, vence a de centro mais perto.
func area_em(p_img: Vector2, permitidas: Array) -> String:
	var melhor := ""
	var dist := INF
	for id in permitidas:
		if not AREAS.has(id):
			continue
		var r: Rect2 = AREAS[id]
		var cresce := Vector2(maxf(0.0, ALVO_MINIMO - r.size.x), maxf(0.0, ALVO_MINIMO - r.size.y)) / 2.0
		var g := r.grow_individual(cresce.x, cresce.y, cresce.x, cresce.y)
		if g.has_point(p_img):
			var d := p_img.distance_to(r.get_center()) / maxf(8.0, minf(r.size.x, r.size.y))
			if d < dist:
				dist = d
				melhor = id
	return melhor


func mostrar_brilhos(ids: Array) -> void:
	brilhos_ativos = ids.duplicate()
	_brilhos.queue_redraw()


func destacar(id: String) -> void:
	destaque_id = id
	if id != "":
		_luz_destaque.position = AREAS[id].get_center()
	create_tween().tween_property(_luz_destaque, "modulate:a", 1.0 if id != "" else 0.0, 1.2)


func luz_de_visita(acesa: bool) -> void:
	_alvo_vidro = 0.95 if acesa else 0.55


func tremer_luz() -> void:
	_tremor = 1.2


func definir_escuro(valor: float, duracao: float = 1.0) -> Tween:
	var t := create_tween()
	t.tween_property(_mat_sombra, "shader_parameter/escuro", valor, duracao)
	return t


func vidro_transparente(valor: float, duracao: float = 3.0) -> void:
	var t := create_tween().set_parallel()
	t.tween_property(_mat_vidro, "shader_parameter/claro", valor, duracao)
	t.tween_property(_mat_silhueta, "shader_parameter/claro", valor, duracao)
	t.tween_property(_mat_silhueta, "shader_parameter/desfoque", lerpf(3.5, 0.8, valor), duracao)
	t.tween_property(_mat_silhueta, "shader_parameter/cor", Color(0.11, 0.07, 0.05).lerp(Color(0.2, 0.14, 0.12), valor), duracao)


func silhueta_forca(valor: float, duracao: float = 1.5) -> Tween:
	var t := create_tween()
	t.tween_property(_mat_silhueta, "shader_parameter/forca", valor, duracao)
	return t


# Final em que tudo se apaga, prateleira por prateleira.
func apagar_em_ordem(passo: float = 2.2) -> void:
	var ordem := [1, 2, 0, 3, 4]
	for i in ordem:
		var t := create_tween()
		t.tween_property(_apagadores[i], "color:a", 0.93, passo * 1.3)
		Som.tocar("lampada", -14.0, 0.8 + randf() * 0.3)
		await get_tree().create_timer(passo).timeout
	var t2 := create_tween().set_parallel()
	t2.tween_property(_luz_lampada, "modulate:a", 0.0, passo)
	t2.tween_property(_luz_balcao, "modulate:a", 0.0, passo)
	t2.tween_property(_luz_vidro, "modulate:a", 0.0, passo)
	await t2.finished


func reacender() -> void:
	for c in _apagadores:
		c.color.a = 0.0
	_luz_lampada.modulate.a = 1.0
	_luz_balcao.modulate.a = 1.0
	_luz_vidro.modulate.a = 1.0
	_mat_sombra.set_shader_parameter("escuro", 0.0)
	_mat_vidro.set_shader_parameter("claro", 0.0)
	_mat_silhueta.set_shader_parameter("claro", 0.0)
	_mat_silhueta.set_shader_parameter("desfoque", 3.5)
	_mat_silhueta.set_shader_parameter("cor", Color(0.11, 0.07, 0.05))
	_mat_silhueta.set_shader_parameter("forca", 0.0)
	destacar("")


func _process(delta: float) -> void:
	_tempo += delta
	_tremor = maxf(0.0, _tremor - delta)
	var n := _ruido.get_noise_1d(_tempo * 3.0)
	var tremido := 1.0
	if _tremor > 0.0:
		tremido = 0.35 + 0.65 * float(int(_tempo * 23.0) % 3 != 0)
	_forca_lampada = (0.82 + 0.12 * n + 0.05 * sin(_tempo * 1.7)) * tremido
	_luz_lampada.self_modulate.a = _forca_lampada * 0.55
	_luz_balcao.self_modulate.a = _forca_lampada * 0.22
	_forca_vidro = move_toward(_forca_vidro, _alvo_vidro, delta * 0.4)
	_luz_vidro.self_modulate.a = (_forca_vidro + 0.05 * sin(_tempo * 0.6)) * 0.30 * (0.75 + 0.25 * tremido)
	if destaque_id != "":
		_luz_destaque.self_modulate.a = 0.45 + 0.25 * sin(_tempo * 2.4)
	if not brilhos_ativos.is_empty() or destaque_id != "":
		_brilhos.queue_redraw()


func _desenhar_brilhos() -> void:
	var ids := brilhos_ativos.duplicate()
	if destaque_id != "" and not ids.has(destaque_id):
		ids.append(destaque_id)
	var k := 0
	for id in ids:
		var c: Vector2 = AREAS[id].get_center()
		if id == "gaveta":
			# o brilho fica na parte da gaveta que aparece na tela
			var fundo := para_imagem(get_viewport_rect().size).y
			c.y = minf(c.y, (AREAS[id].position.y + minf(fundo, AREAS[id].end.y)) / 2.0)
		var fase := _tempo * 2.0 + k * 1.3
		var a := 0.35 + 0.35 * sin(fase)
		var r := 7.0 + 2.0 * sin(fase)
		var cor := Color(1.0, 0.93, 0.75, a)
		_brilhos.draw_circle(c, r * 0.45, cor)
		_brilhos.draw_line(c - Vector2(r * 1.8, 0), c + Vector2(r * 1.8, 0), Color(cor, a * 0.7), 1.5)
		_brilhos.draw_line(c - Vector2(0, r * 1.8), c + Vector2(0, r * 1.8), Color(cor, a * 0.7), 1.5)
		k += 1


func _unhandled_input(evento: InputEvent) -> void:
	if evento is InputEventMouseButton and evento.pressed and evento.button_index == MOUSE_BUTTON_LEFT:
		var p := para_imagem(evento.position)
		tocado.emit(_tocar_em(p))


func _tocar_em(p: Vector2) -> String:
	var lista: Array = AREAS.keys()
	return area_em(p, lista)
