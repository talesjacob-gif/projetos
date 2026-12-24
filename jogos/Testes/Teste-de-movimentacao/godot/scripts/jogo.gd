extends Node3D
# A casinha (caixa arredondada, parede verde-clarinha, chão livre), a luz,
# a câmera parada, a gravidade pela inclinação do celular, o toque e a mosquinha.

const GRAVIDADE := 24.0
const CAIXA := Vector2(2.05, 2.9)  # meia largura e meia altura da casinha
const FOLGA := 0.24                # moldura em volta da casinha
const CAMERA_Z := 10.0
const FUNDO := 2.6                 # quão funda é a casinha atrás dele
const FRENTE := 1.4                # onde fica a borda da frente
const CANTO := 1.55
const BORDA_FUNDO := 1.0
const BORDA_FRENTE := 0.3
const COR_PAREDE := Color(0.8, 0.9, 0.72)

var camaleao: Camaleao
var mosca: Mosca
var camera: Camera3D
var sala: MeshInstance3D
var sombra: MeshInstance3D
var folhas: Node3D
var dica: Label
var limite := CAIXA
var gravidade_tela := Vector2(0, -1)   # direção da gravidade na tela (y para cima)
var _grav_teclado := -PI / 2.0
var _usa_teclado := false
var _sensor_ok := false
var _janela: JavaScriptObject = null
var _dedo_solto_t := 0.0
var _mosca_espera := 3.0
var _tamanho_ant := Vector2i.ZERO
var _tocou := false
var gravidade_forcada := Vector2.ZERO  # usada pelo teste automático


func _ready() -> void:
	randomize()
	_montar_luz()
	camera = Camera3D.new()
	camera.keep_aspect = Camera3D.KEEP_HEIGHT
	add_child(camera)
	sala = MeshInstance3D.new()
	add_child(sala)
	folhas = Node3D.new()
	add_child(folhas)
	sombra = _criar_sombra()
	add_child(sombra)
	camaleao = Camaleao.new()
	camaleao.camera = camera
	add_child(camaleao)
	mosca = Mosca.new()
	mosca.evitar = camaleao
	add_child(mosca)
	mosca.visible = false
	camaleao.comeu_mosca.connect(func() -> void: _mosca_espera = randf_range(3.0, 6.0))
	_montar_dica()
	_ajustar_tela()
	camaleao.position = Vector3(0, -limite.y + Camaleao.RAIO, 0)
	get_viewport().size_changed.connect(_ajustar_tela)
	_ligar_sensor()


# ================= cenário =================

func _montar_luz() -> void:
	var amb := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = COR_PAREDE
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.9, 0.96, 0.86)
	e.ambient_light_energy = 0.75
	e.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	amb.environment = e
	add_child(amb)
	# luz quente e macia vindo do alto, à esquerda, como de uma janela
	var sol := DirectionalLight3D.new()
	sol.light_color = Color(1.0, 0.9, 0.72)
	sol.light_energy = 0.3
	sol.shadow_enabled = true
	sol.shadow_blur = 2.5
	sol.shadow_opacity = 0.45
	sol.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sol.directional_shadow_max_distance = 30.0
	add_child(sol)
	sol.look_at_from_position(Vector3(0, 0, 0), Vector3(0.45, -0.62, -0.62), Vector3.UP)
	# luz de preenchimento fria e fraca do outro lado
	var fill := DirectionalLight3D.new()
	fill.light_color = Color(0.8, 0.92, 1.0)
	fill.light_energy = 0.1
	add_child(fill)
	fill.look_at_from_position(Vector3.ZERO, Vector3(-0.6, -0.2, -0.75), Vector3.UP)


func _ajustar_tela() -> void:
	var tam := get_viewport().get_visible_rect().size
	if Vector2i(tam) == _tamanho_ant:
		return
	_tamanho_ant = Vector2i(tam)
	var aspecto := tam.x / maxf(tam.y, 1.0)
	# a câmera enquadra a caixinha inteira com uma folga em volta, em pé ou deitado
	var dist := CAMERA_Z - FRENTE
	var tan_v := maxf((CAIXA.y + FOLGA) / dist, (CAIXA.x + FOLGA) / (dist * aspecto))
	camera.position = Vector3(0, 0.3, CAMERA_Z)
	camera.fov = rad_to_deg(2.0 * atan(tan_v))
	camera.look_at(Vector3(0, -0.2, 0), Vector3.UP)
	camera.near = 0.5
	camera.far = 40.0
	limite = CAIXA
	camaleao.limite = limite
	camaleao.canto = CANTO
	mosca.limite = limite
	if sala.mesh == null:
		sala.mesh = _construir_sala(limite.x, limite.y)
		sala.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_montar_folhas()
	if dica:
		dica.add_theme_font_size_override("font_size", int(clampf(tam.x / 17.0, 20.0, 34.0)))
		dica.offset_top = maxf(tam.y * 0.06, 30.0)


## Contorno arredondado da casinha (sentido anti-horário) e a normal para fora.
func _contorno(w: float, h: float, r: float, por_canto: int) -> Array:
	var pts: Array = []
	var centros := [Vector2(w - r, h - r), Vector2(-w + r, h - r), Vector2(-w + r, -h + r), Vector2(w - r, -h + r)]
	for c in 4:
		for k in por_canto + 1:
			var a := PI / 2.0 * c + PI / 2.0 * float(k) / float(por_canto)
			var n := Vector2(cos(a), sin(a))
			pts.append([centros[c] + n * r, n])
	return pts


func _construir_sala(w: float, h: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cont := _contorno(w, h, CANTO, 12)
	var n_c := cont.size()
	# anéis: [deslocamento para fora, z, ângulo da normal, claridade]
	# do fundo arredondado, pelas paredes, até a borda da frente e a moldura
	var aneis: Array = []
	var passos := 9
	for j in passos + 1:
		var th := PI / 2.0 * (1.0 - float(j) / float(passos))
		aneis.append([-BORDA_FUNDO * (1.0 - cos(th)), -FUNDO + BORDA_FUNDO - BORDA_FUNDO * sin(th), th, 1.0 - 0.13 * sin(th * 2.0) - 0.04 * sin(th)])
	aneis.append([0.0, (FRENTE - BORDA_FRENTE - FUNDO) * 0.5, 0.0, 1.0])
	for j in passos + 1:
		var fi := PI / 2.0 * float(j) / float(passos)
		aneis.append([BORDA_FRENTE * (1.0 - cos(fi)), FRENTE - BORDA_FRENTE + BORDA_FRENTE * sin(fi), fi, 1.0 + 0.03 * sin(fi)])
	aneis.append([1.2, FRENTE, PI / 2.0, 0.95])
	aneis.append([40.0, FRENTE, PI / 2.0, 0.9])
	var verts: Array = []
	for an in aneis:
		var linha: Array = []
		for c in cont:
			var p: Vector2 = c[0]
			var n: Vector2 = c[1]
			var o: float = an[0]
			var th: float = an[2]
			var pos := Vector3(p.x + n.x * o, p.y + n.y * o, an[1])
			var nrm := (Vector3(-n.x, -n.y, 0) * cos(th) + Vector3(0, 0, 1) * sin(th)).normalized()
			linha.append([pos, nrm, an[3]])
		verts.append(linha)
	for j in verts.size() - 1:
		for i in n_c:
			var i2 := (i + 1) % n_c
			_quad(st, verts[j][i], verts[j][i2], verts[j + 1][i2], verts[j + 1][i])
	# parede do fundo
	var fundo_c := [Vector3(0, 0, -FUNDO), Vector3(0, 0, 1), 1.0]
	for i in n_c:
		var i2 := (i + 1) % n_c
		_tri(st, fundo_c, verts[0][i], verts[0][i2])
	var m := ShaderMaterial.new()
	m.shader = preload("res://scripts/parede.gdshader")
	m.set_shader_parameter("cor", COR_PAREDE)
	st.set_material(m)
	return st.commit()


func _tri(st: SurfaceTool, a: Array, b: Array, c: Array) -> void:
	var pa: Vector3 = a[0]
	var pb: Vector3 = b[0]
	var pc: Vector3 = c[0]
	var nn: Vector3 = (a[1] + b[1] + c[1])
	var geo := (pb - pa).cross(pc - pa)
	var lista := [a, b, c]
	# o Godot desenha a face da frente no sentido horário
	if geo.dot(nn) > 0.0:
		lista = [a, c, b]
	for v in lista:
		st.set_normal(v[1])
		var k: float = v[2]
		st.set_color(Color(k, k, k))
		st.add_vertex(v[0])


func _quad(st: SurfaceTool, a: Array, b: Array, c: Array, d: Array) -> void:
	_tri(st, a, b, c)
	_tri(st, a, c, d)


func _montar_folhas() -> void:
	for f in folhas.get_children():
		f.queue_free()
	var verde := StandardMaterial3D.new()
	verde.albedo_color = Color(0.42, 0.74, 0.2)
	verde.roughness = 0.6
	var claro := StandardMaterial3D.new()
	claro.albedo_color = Color(0.58, 0.84, 0.3)
	claro.roughness = 0.6
	var raminhos := [
		[Vector3(-limite.x - 0.05, limite.y + 0.2, FRENTE + 0.06), -1.0, 5],
		[Vector3(limite.x + 0.1, limite.y - 0.2, FRENTE + 0.06), 1.0, 4],
		[Vector3(limite.x + 0.25, -limite.y + 0.9, FRENTE + 0.06), 1.0, 3],
	]
	for r in raminhos:
		var no := Node3D.new()
		no.position = r[0]
		no.set_meta("fase", randf() * TAU)
		folhas.add_child(no)
		var lado: float = r[1]
		var cabo := MeshInstance3D.new()
		var cm := CapsuleMesh.new()
		cm.radius = 0.025
		cm.height = 0.3 * float(r[2])
		cabo.mesh = cm
		cabo.material_override = verde
		cabo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		cabo.rotation.z = -lado * 0.75
		cabo.position = Vector3(-lado * 0.1 * float(r[2]), -0.1 * float(r[2]), -0.02)
		no.add_child(cabo)
		for k in int(r[2]):
			var folha := MeshInstance3D.new()
			var s := SphereMesh.new()
			s.radius = 1.0
			s.height = 2.0
			s.radial_segments = 12
			s.rings = 6
			folha.mesh = s
			folha.material_override = verde if k % 2 == 0 else claro
			var a := -0.4 - float(k) * 0.55
			folha.position = Vector3(-lado * (0.1 + float(k) * 0.22), -float(k) * 0.24, 0.05 * k)
			folha.rotation = Vector3(0.0, 0.0, a * -lado)
			folha.scale = Vector3(0.26, 0.1, 0.03)
			folha.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			no.add_child(folha)


func _criar_sombra() -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var q := QuadMesh.new()
	q.size = Vector2(2.8, 1.5)
	mi.mesh = q
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
uniform float forca = 1.0;
varying vec2 local;
void vertex() {
	local = VERTEX.xy / vec2(1.4, 0.75);
}
void fragment() {
	float d = length(local);
	ALBEDO = vec3(0.2, 0.32, 0.12);
	ALPHA = (1.0 - smoothstep(0.15, 1.0, d)) * 0.45 * forca;
}
"""
	var m := ShaderMaterial.new()
	m.shader = sh
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mi


func _montar_dica() -> void:
	var camada := CanvasLayer.new()
	add_child(camada)
	dica = Label.new()
	dica.text = "Toque no camaleão\ne incline o celular"
	dica.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	dica.set_anchors_preset(Control.PRESET_CENTER_TOP)
	dica.anchor_left = 0.0
	dica.anchor_right = 1.0
	dica.offset_top = 90
	dica.add_theme_color_override("font_color", Color(0.22, 0.4, 0.16))
	dica.add_theme_constant_override("outline_size", 6)
	dica.add_theme_color_override("font_outline_color", Color(1, 1, 0.94, 0.8))
	dica.mouse_filter = Control.MOUSE_FILTER_IGNORE
	camada.add_child(dica)


# ================= sensor de inclinação =================

func _ligar_sensor() -> void:
	if not OS.has_feature("web"):
		return
	# No iPhone, o Safari só libera o sensor depois de um toque e de um "Permitir".
	JavaScriptBridge.eval("""
	(function(){
	  window.camgx = 0; window.camgy = -1; window.camok = 0;
	  function ler(e){
	    if (e.beta === null || e.gamma === null) return;
	    var b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
	    var x = Math.sin(g) * Math.cos(b), y = -Math.sin(b);
	    var ang = 0;
	    if (screen.orientation && typeof screen.orientation.angle === 'number') ang = screen.orientation.angle;
	    else if (typeof window.orientation === 'number') ang = window.orientation;
	    var a = ang * Math.PI / 180;
	    window.camgx = x * Math.cos(a) - y * Math.sin(a);
	    window.camgy = x * Math.sin(a) + y * Math.cos(a);
	    window.camok = 1;
	  }
	  function ligar(){ window.addEventListener('deviceorientation', ler, true); }
	  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
	    var pedir = function(){
	      DeviceOrientationEvent.requestPermission().then(function(r){ if (r === 'granted') ligar(); }).catch(function(){});
	      document.removeEventListener('touchend', pedir, true);
	      document.removeEventListener('click', pedir, true);
	    };
	    document.addEventListener('touchend', pedir, true);
	    document.addEventListener('click', pedir, true);
	  } else { ligar(); }
	})();
	""", true)
	_janela = JavaScriptBridge.get_interface("window")


func _ler_gravidade(dt: float) -> void:
	var alvo := gravidade_tela
	if gravidade_forcada != Vector2.ZERO:
		alvo = gravidade_forcada
	elif _janela and int(_janela.camok) == 1:
		_sensor_ok = true
		alvo = Vector2(float(_janela.camgx), float(_janela.camgy))
		# com o celular em pé ou inclinado, gravidade cheia; deitado na mesa quase
		# não há "para baixo" na tela e ele flutua devagarinho
		var forca := smoothstep(0.08, 0.4, alvo.length())
		alvo = alvo.normalized() * forca if alvo.length() > 0.001 else Vector2.ZERO
	elif _usa_teclado:
		alvo = Vector2(cos(_grav_teclado), sin(_grav_teclado))
	else:
		alvo = Vector2(0, -1)
	gravidade_tela = gravidade_tela.lerp(alvo, 1.0 - exp(-9.0 * dt))
	camaleao.gravidade = gravidade_tela * GRAVIDADE


# ================= toque =================

func _ponto_no_plano(tela: Vector2, z := 0.0) -> Vector3:
	var o := camera.project_ray_origin(tela)
	var d := camera.project_ray_normal(tela)
	if absf(d.z) < 0.0001:
		return Vector3.ZERO
	var k := (z - o.z) / d.z
	return o + d * k


func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch:
		var toque := ev as InputEventScreenTouch
		var p := _ponto_no_plano(toque.position)
		if toque.pressed:
			_primeiro_toque()
			if _no_camaleao(p):
				camaleao.tocar(p)
			elif mosca.visible and mosca.voando and camera.unproject_position(mosca.global_position).distance_to(toque.position) < _px(0.9):
				camaleao.pegar_mosca(mosca)
			camaleao.olhar_dedo(p, true)
			_dedo_solto_t = -1.0
		else:
			_dedo_solto_t = 0.7
	elif ev is InputEventScreenDrag:
		var arr := ev as InputEventScreenDrag
		camaleao.olhar_dedo(_ponto_no_plano(arr.position), true)
	elif ev is InputEventKey and ev.pressed and not ev.echo:
		# só para testar no computador: setas giram a gravidade
		var k := ev as InputEventKey
		if k.keycode == KEY_LEFT:
			_usa_teclado = true
			_grav_teclado -= PI / 4.0
		elif k.keycode == KEY_RIGHT:
			_usa_teclado = true
			_grav_teclado += PI / 4.0
		elif k.keycode == KEY_UP or k.keycode == KEY_DOWN:
			_usa_teclado = true
			_grav_teclado = -PI / 2.0 if k.keycode == KEY_DOWN else PI / 2.0


func _px(unidades: float) -> float:
	# quantos pixels vale uma distância no plano do bicho
	var a := camera.unproject_position(Vector3(0, 0, 0))
	var b := camera.unproject_position(Vector3(unidades, 0, 0))
	return maxf(a.distance_to(b), 44.0)


func _no_camaleao(p: Vector3) -> bool:
	return Vector2(p.x - camaleao.position.x, p.y - camaleao.position.y).length() < Camaleao.RAIO * 1.1


func _primeiro_toque() -> void:
	if _tocou:
		return
	_tocou = true
	var tw := create_tween()
	tw.tween_interval(3.5)
	tw.tween_property(dica, "modulate:a", 0.0, 1.2)


# ================= a cada quadro =================

func _process(dt: float) -> void:
	_ajustar_tela()
	_ler_gravidade(dt)
	if _dedo_solto_t > 0.0:
		_dedo_solto_t -= dt
		if _dedo_solto_t <= 0.0:
			camaleao.olhar_dedo(Vector3.ZERO, false)
	# mosquinha: aparece, voa e, de vez em quando, ele tenta pegar
	if not mosca.visible:
		_mosca_espera -= dt
		if _mosca_espera <= 0.0 and camaleao.lingua_fase == 0:
			mosca.surgir()
			camaleao.mosca = mosca
	elif mosca.voando and camaleao.pode_pegar() and mosca.visto_t > 4.5:
		var boca := camaleao.boca_aberta.global_position
		if boca.distance_to(mosca.global_position) < 4.2 and randf() < dt * 0.6:
			camaleao.pegar_mosca(mosca)
	_atualizar_sombra()
	for f in folhas.get_children():
		var fase: float = f.get_meta("fase")
		f.rotation.z = sin(Time.get_ticks_msec() / 1000.0 * 0.9 + fase) * 0.04


func _atualizar_sombra() -> void:
	# sombra macia na parede mais perto do lado para onde a gravidade puxa
	var p := Vector2(camaleao.position.x, camaleao.position.y)
	var nucleo := Vector2(limite.x - CANTO, limite.y - CANTO)
	var q := Vector2(clampf(p.x, -nucleo.x, nucleo.x), clampf(p.y, -nucleo.y, nucleo.y))
	var d := p - q
	var ponto: Vector2
	var n: Vector2
	if d.length() > 0.001:
		n = -d.normalized()
		ponto = q - n * CANTO
	else:
		var g := gravidade_tela.normalized() if gravidade_tela.length() > 0.1 else Vector2.DOWN
		if absf(g.x) > absf(g.y):
			n = Vector2(-signf(g.x), 0)
			ponto = Vector2(signf(g.x) * limite.x, p.y)
		else:
			n = Vector2(0, -signf(g.y))
			ponto = Vector2(p.x, signf(g.y) * limite.y)
	var dist := (p - ponto).length() - Camaleao.RAIO
	var forca := clampf(1.0 - dist / 3.5, 0.0, 1.0)
	sombra.visible = forca > 0.02
	var nz := Vector3(n.x, n.y, 0)
	var x := Vector3(0, 0, 1).cross(nz).normalized()
	var y := nz.cross(x).normalized()
	sombra.global_transform = Transform3D(Basis(x, y, nz) * Basis.from_scale(Vector3.ONE * (0.75 + 0.35 * forca)), Vector3(ponto.x, ponto.y, -0.05) + nz * 0.02)
	(sombra.material_override as ShaderMaterial).set_shader_parameter("forca", forca)


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		get_tree().paused = true
	elif what == NOTIFICATION_APPLICATION_FOCUS_IN:
		get_tree().paused = false
