extends Node2D
## Uma tela so: a casinha, o camaleao e a mosquinha.
## Toque: ele ri. Segurar: fica bravo e infla. Arrastar: levanta e solta.
## Inclinar o celular: escorrega e rola. Sacudir: pula. Tocar fora dele: troca de cor.

const TAM_ARTE := Vector2(1152, 2048)
const MARGEM_PAREDE := 330.0

var mundo := Node2D.new()
var personagem := Personagem.new()
var mosca := Mosca.new()
var dica := Label.new()
var dica_t := 0.0
var web := false
var tempo_toque := 0.0
var dedo := -1
var ultimo_mov := 0.0
var incl_suave := 0.0
var acel_antes := 9.8
var sacudida_espera := 0.0

# contador de quadros por segundo: so aparece com ?fps no fim do link
var fps := Label.new()
var fps_ligado := false
var fps_t := 0.0
var fps_quadros := 0
var fps_pior := 0.0

# testes automaticos (linha de comando)
var roteiro := ""
var roteiro_t := 0.0
var capturas := []


func _ready() -> void:
	web = OS.has_feature("web")
	add_child(mundo)
	var fundo := Sprite2D.new()
	fundo.texture = load("res://arte/fundo.png")
	fundo.centered = false
	mundo.add_child(fundo)

	var sombra := Sprite2D.new()
	sombra.texture = load("res://arte/sombra.png")
	sombra.centered = false
	var ms := ShaderMaterial.new()
	ms.shader = load("res://sombra.gdshader")
	sombra.material = ms
	mundo.add_child(sombra)

	mundo.add_child(personagem)
	personagem.preparar(mundo, sombra)
	mosca.personagem = personagem
	mundo.add_child(mosca)

	var camada := CanvasLayer.new()
	add_child(camada)
	dica.text = "Toque nele  •  segure o dedo  •  arraste e solte\nincline ou sacuda o celular  •  toque fora para trocar a cor"
	dica.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	dica.add_theme_font_size_override("font_size", 34)
	dica.add_theme_color_override("font_color", Color(0.25, 0.32, 0.2, 0.85))
	dica.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	dica.offset_top = -260
	dica.offset_bottom = -150
	camada.add_child(dica)

	fps_ligado = "--fps" in OS.get_cmdline_user_args()
	if web:
		fps_ligado = str(JavaScriptBridge.eval("location.search", true)).to_lower().contains("fps")
	fps.visible = fps_ligado
	fps.position = Vector2(36, 70)
	fps.add_theme_font_size_override("font_size", 40)
	fps.add_theme_color_override("font_color", Color(0.12, 0.16, 0.1))
	fps.add_theme_color_override("font_outline_color", Color(1, 1, 1, 0.85))
	fps.add_theme_constant_override("outline_size", 8)
	camada.add_child(fps)

	get_viewport().size_changed.connect(_ajustar_tela)
	_ajustar_tela()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--roteiro="):
			roteiro = a.substr(10)


func _ajustar_tela() -> void:
	# a casinha cobre a tela toda, como uma foto em tela cheia
	var vis := get_viewport_rect().size
	var esc := maxf(vis.x / TAM_ARTE.x, vis.y / TAM_ARTE.y)
	mundo.scale = Vector2(esc, esc)
	mundo.position = (vis - TAM_ARTE * esc) * 0.5
	var esq := -mundo.position.x / esc
	var dir := esq + vis.x / esc
	personagem.limite = Vector2(esq + MARGEM_PAREDE, dir - MARGEM_PAREDE)
	if personagem.limite.x > personagem.limite.y:
		personagem.limite = Vector2(620, 620)


func _no_mundo(p: Vector2) -> Vector2:
	return mundo.get_global_transform().affine_inverse() * p


func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch:
		if ev.pressed and dedo == -1:
			dedo = ev.index
			ultimo_mov = Time.get_ticks_msec() / 1000.0
			var p := _no_mundo(ev.position)
			if mosca.toque(p) and personagem.tentar_pegar(mosca):
				pass
			elif not personagem.contem(p):
				personagem.trocar_cor()
			personagem.dedo_desceu(p)
			dica_t = maxf(dica_t, 5.0)
		elif not ev.pressed and ev.index == dedo:
			dedo = -1
			personagem.dedo_subiu(_no_mundo(ev.position))
	elif ev is InputEventScreenDrag and ev.index == dedo:
		var agora := Time.get_ticks_msec() / 1000.0
		personagem.dedo_moveu(_no_mundo(ev.position), agora - ultimo_mov)
		ultimo_mov = agora


func _process(dt: float) -> void:
	_inclinacao(dt)
	if fps_ligado:
		_contar_fps(dt)
	dica_t += dt
	dica.modulate.a = clampf(1.0 - (dica_t - 6.0) / 1.5, 0.0, 1.0)
	if roteiro != "":
		_rodar_roteiro(dt)


func _contar_fps(dt: float) -> void:
	# media de meio segundo e o quadro mais lento nesse tempo (engasgo)
	fps_quadros += 1
	fps_t += dt
	fps_pior = maxf(fps_pior, dt)
	if fps_t >= 0.5:
		fps.text = "%d FPS   pior quadro: %d ms" % [roundi(fps_quadros / fps_t), roundi(fps_pior * 1000.0)]
		fps_t = 0.0
		fps_quadros = 0
		fps_pior = 0.0


func _inclinacao(dt: float) -> void:
	var gx := 0.0
	var mag := 9.8
	if web:
		# o Safari so manda o movimento depois que o jogador toca a tela (ver export_presets.cfg)
		var v = JavaScriptBridge.eval("window.grav_x || 0", true)
		gx = float(v) / 9.8
		mag = float(JavaScriptBridge.eval("window.grav_m || 9.8", true))
	# teclado, para testar no computador
	if Input.is_key_pressed(KEY_LEFT):
		gx = -0.8
	elif Input.is_key_pressed(KEY_RIGHT):
		gx = 0.8
	incl_suave = lerpf(incl_suave, clampf(gx, -1.0, 1.0), 1.0 - exp(-8.0 * dt))
	personagem.inclinacao = incl_suave
	sacudida_espera -= dt
	var forte := absf(mag - acel_antes) > 11.0 or Input.is_key_pressed(KEY_SPACE)
	acel_antes = lerpf(acel_antes, mag, 0.3)
	if forte and sacudida_espera <= 0.0:
		sacudida_espera = 1.2
		personagem.sacudir()


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_APPLICATION_PAUSED:
		get_tree().paused = true
	elif what == NOTIFICATION_APPLICATION_FOCUS_IN or what == NOTIFICATION_APPLICATION_RESUMED:
		get_tree().paused = false


# ---------------------------------------------------------------- testes
# Roteiros simulam o dedo e tiram capturas: godot -- --roteiro=parado

func _toque_teste(p: Vector2, apertado: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.pressed = apertado
	e.position = mundo.get_global_transform() * p
	_unhandled_input(e)


func _arraste_teste(p: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = 0
	e.position = mundo.get_global_transform() * p
	_unhandled_input(e)


func _captura(nome: String) -> void:
	var img := get_viewport().get_texture().get_image()
	img.save_png("user://cap_%s.png" % nome)
	print("captura ", ProjectSettings.globalize_path("user://cap_%s.png" % nome))


func _rodar_roteiro(dt: float) -> void:
	var antes := roteiro_t
	roteiro_t += dt
	var passou := func(t: float) -> bool: return antes < t and roteiro_t >= t
	match roteiro:
		"parado":
			mosca.visible = false
			mosca.volta_em = 999.0
			personagem.proxima_piscada = 999.0
			personagem.proximo_giro = 999.0
			if passou.call(0.5):
				personagem.tempo = 0.0
				personagem.olhar_troca = 999.0
				for k in ["esq", "dir"]:
					personagem.olhar_livre[k] = Vector2.ZERO
					personagem.olho[k] = Vector2.ZERO
				dica.visible = false
			if passou.call(1.0):
				# pose de repouso: ossos na posicao da pose principal
				personagem.set_process(false)
				var m := personagem.malha
				m.corpo_desloc = Vector2.ZERO
				m.corpo_escala = Vector2.ONE
				for i in m.desloc.size():
					m.desloc[i] = Vector2.ZERO
					m.giro[i] = 0.0
					m.escala[i] = Vector2.ONE
				m.atualizar()
				for k in ["esq", "dir"]:
					personagem.mat_malha.set_shader_parameter(k + "_desloc", Vector2.ZERO)
					personagem.mat_malha.set_shader_parameter(k + "_piscar", 0.0)
				personagem.corpo.scale = Vector2.ONE
				personagem.corpo.rotation = 0.0
				personagem.corpo.position = Vector2.ZERO
			if passou.call(1.3):
				_captura("parado")
				get_tree().quit()
		"lingua":
			if passou.call(1.0):
				mosca.position = personagem._boca_mundo() + Vector2(-260, -230)
				mosca.alvo = mosca.position
				mosca.espera_lingua = 0.0
			for i in 12:
				if passou.call(1.0 + i * 0.035):
					_captura("lingua_%02d" % i)
			if passou.call(2.0):
				get_tree().quit()
		"tudo":
			for i in 12:
				if passou.call(0.5 + i * 0.25):
					_captura("respira_%02d" % i)
			if passou.call(3.6):
				_toque_teste(Vector2(560, 1000), true)
			if passou.call(3.7):
				_toque_teste(Vector2(560, 1000), false)
			for i in 10:
				if passou.call(3.62 + i * 0.07):
					_captura("toque_%02d" % i)
			if passou.call(5.5):
				_toque_teste(Vector2(600, 1200), true)
			for i in 8:
				if passou.call(5.8 + i * 0.25):
					_captura("bravo_%02d" % i)
			if passou.call(8.0):
				_toque_teste(Vector2(600, 1200), false)
			for i in 8:
				if passou.call(8.05 + i * 0.12):
					_captura("murcha_%02d" % i)
			if passou.call(10.0):
				_toque_teste(Vector2(600, 1150), true)
			for i in 10:
				if passou.call(10.05 + i * 0.04):
					_arraste_teste(Vector2(600 + i * 8, 1150 - i * 45))
			if passou.call(10.5):
				_captura("seguro")
				_toque_teste(Vector2(680, 700), false)
			for i in 10:
				if passou.call(10.55 + i * 0.08):
					_captura("queda_%02d" % i)
					print("queda ", personagem.estado, " ", personagem.pos, " ", personagem.vel, " dedo ", dedo)
			if passou.call(13.0):
				personagem.inclinacao = 0.0
			if passou.call(14.0):
				personagem._rolar(false)
				personagem.vel.x = 1400.0
			for i in 8:
				if passou.call(14.05 + i * 0.12):
					_captura("rola_%02d" % i)
			if passou.call(16.5):
				mosca.visible = true
				mosca.volta_em = -1.0
				mosca.position = personagem._boca_mundo() + Vector2(-250, -200)
				mosca.espera_lingua = 0.0
			for i in 8:
				if passou.call(16.52 + i * 0.05):
					_captura("lingua_%02d" % i)
			if passou.call(17.5):
				personagem.trocar_cor()
			if passou.call(18.6):
				_captura("cor")
			if passou.call(19.0):
				get_tree().quit()
