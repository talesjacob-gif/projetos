class_name Mosca
extends Node3D
# Mosquinha que voa à toa pela casinha, zumbindo baixinho.

const VELOCIDADE := 1.7

var limite := Vector2(2.0, 4.5)
var evitar: Node3D = null
var voando := true
var visto_t := 0.0
var _alvo := Vector3.ZERO
var _vel := Vector3.ZERO
var _t := 0.0
var _asas: Array[Node3D] = []
var _zumbido: AudioStreamPlayer


func _ready() -> void:
	var preto := StandardMaterial3D.new()
	preto.albedo_color = Color(0.08, 0.08, 0.1)
	preto.roughness = 0.3
	_bola(Vector3.ZERO, Vector3(0.085, 0.07, 0.07), preto)
	_bola(Vector3(-0.08, 0.01, 0.0), Vector3(0.055, 0.055, 0.055), preto)
	var olho := StandardMaterial3D.new()
	olho.albedo_color = Color(0.55, 0.1, 0.1)
	_bola(Vector3(-0.11, 0.025, 0.03), Vector3.ONE * 0.025, olho)
	_bola(Vector3(-0.11, 0.025, -0.03), Vector3.ONE * 0.025, olho)
	var asa_m := StandardMaterial3D.new()
	asa_m.albedo_color = Color(0.92, 0.96, 1.0, 0.55)
	asa_m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	asa_m.cull_mode = BaseMaterial3D.CULL_DISABLED
	asa_m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	for lado in [-1.0, 1.0]:
		var piv := Node3D.new()
		piv.position = Vector3(0.0, 0.06, 0.0)
		add_child(piv)
		var asa := MeshInstance3D.new()
		var q := QuadMesh.new()
		q.size = Vector2(0.14, 0.08)
		asa.mesh = q
		asa.material_override = asa_m
		asa.position = Vector3(0.02, 0.04, lado * 0.05)
		asa.rotation = Vector3(PI / 2.0 - 0.4 * lado, 0, 0)
		piv.add_child(asa)
		piv.set_meta("lado", lado)
		_asas.append(piv)
	_zumbido = AudioStreamPlayer.new()
	var s: AudioStreamWAV = load("res://sons/zumbido.wav")
	s.loop_mode = AudioStreamWAV.LOOP_FORWARD
	s.loop_begin = 0
	s.loop_end = 22050
	_zumbido.stream = s
	_zumbido.volume_db = -26.0
	add_child(_zumbido)
	_novo_alvo()


func _bola(p: Vector3, e: Vector3, m: Material) -> void:
	var mi := MeshInstance3D.new()
	var s := SphereMesh.new()
	s.radius = 1.0
	s.height = 2.0
	s.radial_segments = 12
	s.rings = 6
	mi.mesh = s
	mi.material_override = m
	mi.position = p
	mi.scale = e
	add_child(mi)


func surgir() -> void:
	var lado := -1.0 if randf() < 0.5 else 1.0
	position = Vector3(lado * (limite.x - 0.3), randf_range(0.5, limite.y - 0.8), 0.7)
	_vel = Vector3.ZERO
	voando = true
	visible = true
	visto_t = 0.0
	_novo_alvo()
	if not _zumbido.playing:
		_zumbido.play()


func congelar() -> void:
	voando = false


func grudar() -> void:
	_zumbido.stop()


func _novo_alvo() -> void:
	for tentativa in 10:
		_alvo = Vector3(randf_range(-limite.x + 0.6, limite.x - 0.6), randf_range(-limite.y + 0.9, limite.y - 0.6), randf_range(0.4, 0.9))
		if evitar == null or Vector2(_alvo.x - evitar.position.x, _alvo.y - evitar.position.y).length() > 2.0:
			return


func _process(dt: float) -> void:
	_t += dt
	for a in _asas:
		a.rotation.x = sin(_t * 70.0) * 0.6 * float(a.get_meta("lado"))
	if not visible:
		return
	if not voando:
		return
	visto_t += dt
	var para := _alvo - position
	if para.length() < 0.3:
		_novo_alvo()
	var desejo := para.normalized() * VELOCIDADE
	desejo += Vector3(sin(_t * 7.3), cos(_t * 6.1), 0.0) * 0.9
	if evitar:
		var fuga := Vector2(position.x - evitar.position.x, position.y - evitar.position.y)
		if fuga.length() < 1.9:
			var f := fuga.normalized() * (1.9 - fuga.length()) * 4.0
			desejo += Vector3(f.x, f.y, 0)
	_vel = _vel.lerp(desejo, 1.0 - exp(-3.0 * dt))
	position += _vel * dt
	position.x = clampf(position.x, -limite.x + 0.35, limite.x - 0.35)
	position.y = clampf(position.y, -limite.y + 0.35, limite.y - 0.35)
	if absf(_vel.x) > 0.2:
		rotation.y = 0.0 if _vel.x < 0.0 else PI
