class_name Camaleao
extends Node3D
# O camaleãozinho: peças articuladas (corpo, cabeça, crista, dois olhos em torrezinhas,
# pálpebras, boca, quatro patinhas, cauda em espiral e língua), a física de queda
# dentro da casinha e todas as reações. Tudo mexe junto, com molas, para ficar fluido.

signal comeu_mosca

# --- ajustes ---
const RAIO := 1.15                 # tamanho do corpo para bater nas paredes
const RESTITUICAO := 0.18          # quanto quica
const AGARRA := 0.36               # inclinação que as patinhas aguentam sem escorregar
const ATRITO := 0.55
const ATRITO_ROLANDO := 0.05
const ROLA_A_PARTIR := 1.6         # velocidade em que deixa de escorregar e começa a rolar
const MOLA_AMASSA := 260.0         # gelatina: rigidez
const AMORTECE_AMASSA := 8.5       # gelatina: quanto demora a parar de balançar
const IMPACTO_SOM := 2.2
const IMPACTO_RISADA := 7.5
const PULO_TOQUE := 6.0
const ALCANCE_LINGUA := 6.0

const CORES := [
	[Color(0.45, 0.86, 0.14), Color(0.88, 0.94, 0.58)],   # verde-vivo
	[Color(0.98, 0.2, 0.55), Color(1.0, 0.66, 0.62)],     # rosa choque
	[Color(1.0, 0.74, 0.12), Color(1.0, 0.95, 0.7)],      # amarelo
	[Color(0.12, 0.68, 0.95), Color(0.74, 0.95, 1.0)],    # azul
	[Color(0.62, 0.36, 0.98), Color(0.92, 0.82, 1.0)],    # roxo
]

# --- estado da física ---
var gravidade := Vector2(0, -22.0)
var vel := Vector2.ZERO
var limite := Vector2(2.3, 5.0)    # meia largura e meia altura da casinha
var canto := 1.6                   # arredondado da casinha
var no_chao := false
var normal := Vector2.UP
var _sem_chao_t := 1.0
var rolando := false
var _giro_acumulado := 0.0
var _vel_ant := Vector2.ZERO
var _no_ar_t := 0.0
var _uiii_t := 0.0

# --- animação ---
var angulo := 0.0                  # giro do corpo inteiro (rolar e ficar em pé na parede)
var omega := 0.0
var amassa := 0.0                  # >0 amassado, <0 esticado
var amassa_v := 0.0
var eixo_ang := PI / 2.0
var _contato_suave := 0.0
var inercia := Vector2.ZERO
var inercia_v := Vector2.ZERO
var t := 0.0
var rir := 0.0
var rir_t := 0.0
var susto := 0.0
var tonto_t := 0.0
var _pulo_pendente := -1.0
var _risada_atrasada := -1.0
var cor_i := 0
var _cor_base := Color(0.45, 0.86, 0.14)
var _cor_barriga := Color(0.88, 0.94, 0.58)
var _pata_t := 3.0
var _pata_i := 0
var _pata_p := 1.0
var _cauda_alvo := 1.0
var _cauda := 1.0
var _cauda_t := 2.0
var _cabeca_inc := 0.0
var _cabeca_inc_alvo := 0.0
var _cabeca_t := 2.0

# olhar
var dedo_ativo := false
var dedo_pos := Vector3.ZERO
var mosca: Node3D = null
var camera: Camera3D = null

# língua: 0 parada, 1 preparando, 2 saindo, 3 voltando, 4 engolindo
var lingua_fase := 0
var lingua_t := 0.0
var lingua_alvo := Vector3.ZERO
var _lingua_compr := 0.0

# --- peças ---
var no_amassa: Node3D
var no_giro: Node3D
var modelo: Node3D
var corpo: Node3D
var cabeca: Node3D
var boca_aberta: Node3D
var lingua_dentro: Node3D
var olhos: Array[Dictionary] = []
var pernas: Array[Node3D] = []
var cauda_mm: MultiMeshInstance3D
var lingua: Node3D
var lingua_ponta: MeshInstance3D
var mats_pele: Array[ShaderMaterial] = []
var mats_crista: Array[ShaderMaterial] = []

const N_CAUDA := 44
var _sons: Dictionary = {}
var _tocadores: Array[AudioStreamPlayer] = []
var _toc_i := 0
var _risada: AudioStreamPlayer


func _ready() -> void:
	_montar()
	_carregar_sons()


# ================= montagem =================

func _pele(base_barriga := true, b_y := -0.15, b_suave := 0.25, frente := -0.4) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = preload("res://scripts/pele.gdshader")
	m.set_shader_parameter("usa_barriga", 1.0 if base_barriga else 0.0)
	m.set_shader_parameter("barriga_y", b_y)
	m.set_shader_parameter("barriga_suave", b_suave)
	m.set_shader_parameter("barriga_frente", frente)
	mats_pele.append(m)
	return m


func _mat(cor: Color, rug := 0.4, sem_luz := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = cor
	m.roughness = rug
	if sem_luz:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return m


func _esfera(pai: Node3D, pos: Vector3, escala: Vector3, mat: Material, segs := 32) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var s := SphereMesh.new()
	s.radius = 1.0
	s.height = 2.0
	s.radial_segments = segs
	s.rings = segs / 2
	mi.mesh = s
	mi.material_override = mat
	mi.position = pos
	mi.scale = escala
	pai.add_child(mi)
	return mi


func _capsula(pai: Node3D, pos: Vector3, raio: float, altura: float, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var c := CapsuleMesh.new()
	c.radius = raio
	c.height = altura
	c.radial_segments = 16
	c.rings = 6
	mi.mesh = c
	mi.material_override = mat
	mi.position = pos
	pai.add_child(mi)
	return mi


func _montar() -> void:
	no_amassa = Node3D.new()
	add_child(no_amassa)
	no_giro = Node3D.new()
	no_amassa.add_child(no_giro)
	modelo = Node3D.new()
	modelo.position = Vector3(-0.05, 0.0, 0.0)
	modelo.rotation.y = -0.12
	no_giro.add_child(modelo)

	# corpo arredondado com a barriguinha clara
	corpo = Node3D.new()
	corpo.position = Vector3(0.28, -0.24, -0.05)
	modelo.add_child(corpo)
	_esfera(corpo, Vector3.ZERO, Vector3(0.8, 0.6, 0.6), _pele(true, -0.15, 0.3, -0.6))

	# crista serrilhada das costas
	var crista_mat := _pele(false)
	crista_mat.set_shader_parameter("escurecer", 0.32)
	mats_crista.append(crista_mat)
	_crista(corpo, Vector2(0.0, 0.0), Vector2(0.8, 0.6), -0.05, 0.25, 1.35, 9, 0.11, crista_mat)

	# patinhas: duas da frente, duas de trás
	var pata_mat := _pele(true, -0.55, 0.12, -2.0)
	for p in [Vector3(-0.26, -0.48, 0.24), Vector3(-0.16, -0.48, -0.22), Vector3(0.66, -0.48, 0.22), Vector3(0.7, -0.48, -0.2)]:
		pernas.append(_perna(p, pata_mat))

	# cauda em espiral (uma bolinha atrás da outra, desenhadas de uma vez)
	cauda_mm = MultiMeshInstance3D.new()
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	var sm := SphereMesh.new()
	sm.radius = 1.0
	sm.height = 2.0
	sm.radial_segments = 16
	sm.rings = 8
	mm.mesh = sm
	mm.instance_count = N_CAUDA
	cauda_mm.multimesh = mm
	cauda_mm.material_override = _pele(false)
	cauda_mm.position = Vector3(0.98, -0.32, -0.12)
	modelo.add_child(cauda_mm)

	# cabeça grande, com casco no alto e crista
	cabeca = Node3D.new()
	cabeca.position = Vector3(-0.36, 0.28, 0.2)
	modelo.add_child(cabeca)
	var cab_mat := _pele(true, -0.18, 0.1, -0.2)
	cab_mat.set_shader_parameter("boca", 1.0)
	cab_mat.set_shader_parameter("boca_y", -0.17)
	cab_mat.set_shader_parameter("sorriso", 0.35)
	_esfera(cabeca, Vector3.ZERO, Vector3(0.8, 0.74, 0.72), cab_mat, 48)
	var casco := _esfera(cabeca, Vector3(0.2, 0.36, -0.1), Vector3(0.46, 0.42, 0.42), _pele(false))
	casco.rotation.z = -0.35
	_crista(cabeca, Vector2(0.2, 0.36), Vector2(0.46, 0.42), -0.1, 0.35, 2.75, 10, 0.09, crista_mat)

	# boca aberta (para rir e para a língua) e a língua lá dentro
	boca_aberta = Node3D.new()
	boca_aberta.position = Vector3(-0.04, -0.2, 0.6)
	cabeca.add_child(boca_aberta)
	_esfera(boca_aberta, Vector3.ZERO, Vector3(0.36, 0.2, 0.12), _mat(Color(0.36, 0.06, 0.1), 0.6))
	lingua_dentro = _esfera(boca_aberta, Vector3(0.0, -0.09, 0.03), Vector3(0.22, 0.08, 0.1), _mat(Color(0.95, 0.47, 0.55), 0.35))
	boca_aberta.scale = Vector3(1, 0.01, 1)

	# olhos enormes, cada um na sua torrezinha
	olhos.append(_olho(Vector3(-0.42, 0.2, 0.46), -0.4, -0.75))
	olhos.append(_olho(Vector3(0.3, 0.3, 0.44), 0.45, -0.1))

	# língua comprida (fica solta no mundo para esticar até a mosquinha)
	lingua = Node3D.new()
	lingua.top_level = true
	add_child(lingua)
	var lmi := MeshInstance3D.new()
	var cil := CylinderMesh.new()
	cil.top_radius = 0.75
	cil.bottom_radius = 1.0
	cil.height = 1.0
	cil.radial_segments = 12
	lmi.mesh = cil
	lmi.position = Vector3(0, 0.5, 0)
	lmi.material_override = _mat(Color(0.95, 0.45, 0.55), 0.3)
	lingua.add_child(lmi)
	lingua_ponta = MeshInstance3D.new()
	lingua_ponta.top_level = true
	var ps := SphereMesh.new()
	ps.radius = 0.1
	ps.height = 0.2
	lingua_ponta.mesh = ps
	lingua_ponta.material_override = _mat(Color(0.97, 0.5, 0.6), 0.25)
	add_child(lingua_ponta)
	lingua.visible = false
	lingua_ponta.visible = false

	_aplicar_cor(true)


func _crista(pai: Node3D, centro: Vector2, raios: Vector2, z: float, a0: float, a1: float, n: int, alto: float, mat: Material) -> void:
	for i in n:
		var a := lerpf(a0, a1, float(i) / float(n - 1))
		var p := centro + Vector2(cos(a) * raios.x, sin(a) * raios.y)
		var nrm := Vector2(cos(a) / raios.x, sin(a) / raios.y).normalized()
		var mi := MeshInstance3D.new()
		var c := CylinderMesh.new()
		c.top_radius = 0.0
		var r := alto * (0.55 + 0.25 * sin(PI * float(i) / float(n - 1)))
		c.bottom_radius = r * 0.55
		c.height = r
		c.radial_segments = 8
		c.rings = 1
		mi.mesh = c
		mi.material_override = mat
		mi.position = Vector3(p.x, p.y, z) - Vector3(nrm.x, nrm.y, 0) * 0.025 + Vector3(nrm.x, nrm.y, 0) * r * 0.45
		mi.rotation.z = nrm.angle() - PI / 2.0
		pai.add_child(mi)


func _perna(quadril: Vector3, mat: Material) -> Node3D:
	# coxa saindo para o lado, joelho e canela descendo até o pé de dedos compridos
	var q := Node3D.new()
	q.position = quadril
	modelo.add_child(q)
	var lado := signf(quadril.z)
	var coxa := _capsula(q, Vector3(0, -0.1, lado * 0.08), 0.12, 0.36, mat)
	coxa.rotation.x = lado * 0.9
	var joelho := Vector3(0, -0.2, lado * 0.17)
	var canela := _capsula(q, joelho + Vector3(0, -0.17, 0.0), 0.11, 0.48, mat)
	canela.rotation.x = -lado * 0.08
	var pe := Node3D.new()
	pe.position = joelho + Vector3(0, -0.42, 0.03)
	q.add_child(pe)
	_esfera(pe, Vector3.ZERO, Vector3(0.15, 0.06, 0.13), mat, 16)
	var unha := _mat(Color(0.93, 0.76, 0.42), 0.5)
	for k in 4:
		var a := (float(k) - 1.5) * 0.48
		var dir := Vector3(sin(a), 0, cos(a))
		var dedo := _capsula(pe, dir * 0.15 + Vector3(0, -0.015, 0), 0.042, 0.22, mat)
		dedo.rotation = Vector3(PI / 2.0, a, 0)
		_esfera(pe, dir * 0.26 + Vector3(0, -0.02, 0), Vector3(0.036, 0.03, 0.036), unha, 8)
	return q


func _olho(pos: Vector3, giro_y: float, palpebra_base: float) -> Dictionary:
	var torre := Node3D.new()
	torre.position = pos
	torre.rotation.y = giro_y
	cabeca.add_child(torre)
	var pele_torre := _pele(false)
	_esfera(torre, Vector3(0, 0, -0.04), Vector3(0.35, 0.35, 0.33), pele_torre)
	# aro de bolinhas miúdas em volta do olho, como nas referências
	var aro_mat := _pele(false)
	aro_mat.set_shader_parameter("escurecer", 0.1)
	for i in 20:
		var a := TAU * float(i) / 20.0
		if sin(a) < -0.5:
			continue
		_esfera(torre, Vector3(cos(a) * 0.295, sin(a) * 0.295, 0.16), Vector3(0.032, 0.032, 0.03), aro_mat, 8)
	var globo := Node3D.new()
	globo.position = Vector3(0, 0, 0.13)
	torre.add_child(globo)
	_esfera(globo, Vector3.ZERO, Vector3.ONE * 0.3, _mat(Color(0.98, 0.97, 0.92), 0.12), 32)
	var iris := _esfera(globo, Vector3(0, 0, 0.255), Vector3(0.175, 0.175, 0.07), _mat(Color(0.5, 0.52, 0.22), 0.25), 24)
	var pupila := _esfera(globo, Vector3(0, 0, 0.3), Vector3(0.115, 0.115, 0.03), _mat(Color(0.03, 0.03, 0.03), 0.1), 24)
	var brilho := _esfera(globo, Vector3(0.055, 0.065, 0.33), Vector3.ONE * 0.032, _mat(Color(1, 1, 1), 0.0, true), 8)
	var palpebra := Node3D.new()
	palpebra.position = globo.position
	torre.add_child(palpebra)
	var pm := MeshInstance3D.new()
	var hs := SphereMesh.new()
	hs.radius = 0.318
	hs.height = 0.318
	hs.is_hemisphere = true
	hs.radial_segments = 32
	hs.rings = 10
	pm.mesh = hs
	pm.material_override = pele_torre
	palpebra.add_child(pm)
	return {
		"torre": torre, "globo": globo, "iris": iris, "pupila": pupila, "brilho": brilho,
		"palpebra": palpebra, "base": palpebra_base, "dir": Vector3.FORWARD * -1.0,
		"alvo": Vector3(0, 0, 1), "troca": randf_range(0.3, 1.5), "olha_camera": true,
		"piscar": 0.0, "piscar_t": randf_range(1.5, 4.0), "fecha": palpebra_base,
	}


func _carregar_sons() -> void:
	for n in ["risada1", "risada2", "risada3", "gelatina", "toque", "lingua", "engolir", "uiii"]:
		_sons[n] = load("res://sons/%s.wav" % n)
	for i in 5:
		var a := AudioStreamPlayer.new()
		add_child(a)
		_tocadores.append(a)
	_risada = AudioStreamPlayer.new()
	add_child(_risada)


func tocar_som(nome: String, vol_db := 0.0, tom := 1.0) -> void:
	var a := _tocadores[_toc_i]
	_toc_i = (_toc_i + 1) % _tocadores.size()
	a.stream = _sons[nome]
	a.volume_db = vol_db
	a.pitch_scale = tom
	a.play()


# ================= reações =================

func rir_agora(duracao := 1.3) -> void:
	rir_t = maxf(rir_t, duracao)
	if not _risada.playing:
		_risada.stream = _sons["risada%d" % randi_range(1, 3)]
		_risada.pitch_scale = randf_range(0.95, 1.1)
		_risada.volume_db = -2.0
		_risada.play()


## Toque no camaleão: amassa, pula de leve, troca de cor e dá risadinha.
func tocar(ponto: Vector3) -> void:
	amassa_v += 9.0
	var lado := (ponto.x - position.x)
	inercia_v += Vector2(-lado * 1.5, -2.0)
	tocar_som("toque", -4.0, randf_range(0.9, 1.15))
	cor_i = (cor_i + 1) % CORES.size()
	if no_chao and lingua_fase == 0:
		_pulo_pendente = 0.09     # antecipação: amassa primeiro, pula depois
	rir_agora(1.2)
	for o in olhos:
		o["piscar"] = 0.0
	tonto_t = 0.0


func pode_pegar() -> bool:
	return lingua_fase == 0 and tonto_t <= 0.0 and _sem_chao_t < 0.2 and not rolando


func pegar_mosca(m: Node3D) -> void:
	if lingua_fase != 0:
		return
	mosca = m
	lingua_alvo = m.global_position
	lingua_fase = 1
	lingua_t = 0.0
	if m.has_method("congelar"):
		m.congelar()


func olhar_dedo(p: Vector3, ativo: bool) -> void:
	dedo_ativo = ativo
	dedo_pos = p


# ================= física =================

func _physics_process(dt: float) -> void:
	dt = minf(dt, 1.0 / 30.0)
	if _pulo_pendente >= 0.0:
		_pulo_pendente -= dt
		if _pulo_pendente < 0.0:
			vel += normal * PULO_TOQUE
			amassa_v -= 6.0
			_sem_chao_t = 0.3
	var p := Vector2(position.x, position.y)
	var g := gravidade
	vel += g * dt
	# atrito com a parede onde está apoiado
	if _sem_chao_t < 0.12:
		var gn := -g.dot(normal)
		if gn > 0.0:
			var tang := Vector2(normal.y, -normal.x)
			var vt := vel.dot(tang)
			var gt := g.dot(tang)
			var mu := ATRITO_ROLANDO if rolando else ATRITO
			if not rolando and absf(vt) < 0.35 and absf(gt) < AGARRA * gn:
				# patinhas agarradas: fica parado
				vel -= tang * vt
				vel -= tang * gt * dt
			else:
				var freio := mu * gn * dt
				vt = signf(vt) * maxf(absf(vt) - freio, 0.0)
				vel = tang * vt + normal * vel.dot(normal)
	vel *= exp(-0.15 * dt)
	p += vel * dt
	_sem_chao_t += dt
	# paredes arredondadas da casinha
	var nucleo := Vector2(maxf(limite.x - canto, 0.0), maxf(limite.y - canto, 0.0))
	var q := Vector2(clampf(p.x, -nucleo.x, nucleo.x), clampf(p.y, -nucleo.y, nucleo.y))
	var d := p - q
	var maxd := canto - RAIO
	var dist := d.length()
	if dist > maxd - 0.015 and dist > 0.0001:
		var n := -d / dist
		if dist > maxd:
			p = q + d / dist * maxd
		var vn := vel.dot(n)
		if vn < 0.0:
			var impacto := -vn
			if impacto > 3.0:
				vel -= (1.0 + RESTITUICAO) * vn * n
			else:
				vel -= vn * n
			_bateu(impacto, n)
		normal = n
		_sem_chao_t = 0.0
	position = Vector3(p.x, p.y, 0.0)

	no_chao = _sem_chao_t < 0.12
	var tang2 := Vector2(normal.y, -normal.x)
	var vt2 := vel.dot(tang2)
	if no_chao:
		_no_ar_t = 0.0
		if absf(vt2) > ROLA_A_PARTIR and lingua_fase == 0:
			rolando = true
		elif absf(vt2) < 0.5:
			if rolando and absf(_giro_acumulado) > TAU * 1.3:
				tonto_t = 2.2
			if rolando:
				_giro_acumulado = 0.0
			rolando = false
		if rolando:
			omega = -vt2 / RAIO
	else:
		_no_ar_t += dt
		if _no_ar_t > 0.12 and vel.length() > 7.0 and _uiii_t <= 0.0:
			tocar_som("uiii", -5.0, randf_range(0.95, 1.1))
			_uiii_t = 1.5
	_uiii_t -= dt

	var acel := (vel - _vel_ant) / dt
	_vel_ant = vel
	acel = acel.limit_length(160.0)
	var local := acel.rotated(-angulo)
	inercia_v += -local * 0.0045 * 60.0 * dt
	inercia_v += (-inercia * 95.0 - inercia_v * 11.0) * dt
	inercia += inercia_v * dt
	inercia = inercia.limit_length(0.22)


func _bateu(impacto: float, n: Vector2) -> void:
	if impacto < IMPACTO_SOM:
		return
	if _sem_chao_t < 0.05 and impacto < 4.0:
		return
	amassa_v += minf(impacto * 0.75, 13.0)
	eixo_ang = n.angle()
	var vol := clampf(-16.0 + impacto * 1.3, -16.0, 0.0)
	tocar_som("gelatina", vol, clampf(1.25 - impacto * 0.02, 0.85, 1.25))
	if impacto > IMPACTO_RISADA:
		_risada_atrasada = 0.22
	susto = 0.0


# ================= animação =================

func _process(dt: float) -> void:
	dt = minf(dt, 1.0 / 20.0)
	t += dt
	_animar_corpo(dt)
	_animar_rosto(dt)
	_animar_olhos(dt)
	_animar_pernas(dt)
	_animar_cauda(dt)
	_animar_lingua(dt)
	_aplicar_cor(false, dt)


func _animar_corpo(dt: float) -> void:
	# gelatina: mola amortecida
	var alvo := 0.0
	var vlen := vel.length()
	if not no_chao and vlen > 2.0:
		alvo = -minf((vlen - 2.0) * 0.014, 0.26)
	amassa_v += (-(amassa - alvo) * MOLA_AMASSA - amassa_v * AMORTECE_AMASSA) * dt
	amassa += amassa_v * dt
	amassa = clampf(amassa, -0.38, 0.6)
	# eixo do amassa-e-estica: a parede quando apoiado, a direção da queda no ar
	var eixo_alvo := eixo_ang
	if no_chao:
		eixo_alvo = normal.angle()
	elif vlen > 3.0:
		eixo_alvo = vel.angle()
	var dif := wrapf(eixo_alvo - eixo_ang, -PI, PI)
	if dif > PI / 2.0:
		dif -= PI
	elif dif < -PI / 2.0:
		dif += PI
	eixo_ang += dif * (1.0 - exp(-14.0 * dt))
	_contato_suave = lerpf(_contato_suave, 1.0 if no_chao else 0.0, 1.0 - exp(-10.0 * dt))
	var sa := 1.0 - amassa
	var sp := 1.0 / sqrt(maxf(sa, 0.3))
	var a := Vector3(cos(eixo_ang), sin(eixo_ang), 0)
	var pp := Vector3(-a.y, a.x, 0)
	var r := Basis(a, pp, Vector3(0, 0, 1))
	no_amassa.basis = r * Basis.from_scale(Vector3(sa, sp, sp)) * r.transposed()
	# o lado que toca a parede fica no lugar quando amassa
	var n3 := Vector3(normal.x, normal.y, 0)
	var desloc := n3 * -RAIO * (1.0 - sa) * absf(a.dot(n3)) * _contato_suave
	no_amassa.position = desloc

	# giro: rola, fica em pé na parede, se ajeita no ar
	if no_chao and not rolando:
		var em_pe := atan2(-normal.x, normal.y)
		var dd := wrapf(em_pe - angulo, -PI, PI)
		omega = lerpf(omega, dd * 9.0, 1.0 - exp(-12.0 * dt))
	elif not no_chao:
		omega *= exp(-0.6 * dt)
		if absf(omega) < 3.0 and gravidade.length() > 4.0:
			var cima := -gravidade.normalized()
			var em_pe2 := atan2(-cima.x, cima.y)
			omega += wrapf(em_pe2 - angulo, -PI, PI) * 2.5 * dt
	angulo += omega * dt
	if rolando:
		_giro_acumulado += omega * dt
	no_giro.rotation.z = angulo

	# respirar, balançar e risada
	var resp := sin(t * 2.1)
	var rir_alvo := 1.0 if rir_t > 0.0 else 0.0
	rir = lerpf(rir, rir_alvo, 1.0 - exp(-(14.0 if rir_alvo > rir else 5.0) * dt))
	rir_t -= dt
	if _risada_atrasada >= 0.0:
		_risada_atrasada -= dt
		if _risada_atrasada < 0.0:
			rir_agora(1.5)
	var tremer := rir * sin(t * 40.0) * 0.025
	corpo.scale = Vector3(1.0 + resp * 0.025, 1.0 + resp * 0.035, 1.0 + resp * 0.03)
	modelo.position = Vector3(-0.05, resp * 0.012 + tremer + rir * 0.05, 0.0)
	var arrega := not no_chao and _no_ar_t > 0.08 and vlen > 4.0
	susto = lerpf(susto, 1.0 if arrega else 0.0, 1.0 - exp(-(16.0 if arrega else 6.0) * dt))
	tonto_t -= dt


func _animar_rosto(dt: float) -> void:
	# cabeça: balanço calmo, olhadinhas de lado, atraso pela inércia
	_cabeca_t -= dt
	if _cabeca_t <= 0.0:
		_cabeca_t = randf_range(1.8, 4.5)
		_cabeca_inc_alvo = randf_range(-0.16, 0.16)
	_cabeca_inc = lerpf(_cabeca_inc, _cabeca_inc_alvo, 1.0 - exp(-3.0 * dt))
	var tonto := clampf(tonto_t, 0.0, 1.0)
	var balanco := sin(t * 1.15) * 0.05 + sin(t * 0.53) * 0.03 + tonto * sin(t * 7.0) * 0.18
	var prep := 1.0 if lingua_fase == 1 else 0.0
	cabeca.position = Vector3(-0.36 + inercia.x * 0.5 + prep * 0.06, 0.28 + inercia.y * 0.5 + sin(t * 2.1 + 0.6) * 0.012, 0.2)
	cabeca.rotation = Vector3(
		-rir * 0.12 + sin(t * 0.8) * 0.03,
		_cabeca_inc * 0.6,
		_cabeca_inc + balanco + inercia.x * 1.2 - rir * 0.12 + susto * 0.1)
	# boca: risada abre e fecha no ritmo do "hi-hi", língua abre de vez, susto faz "o"
	var abre := rir * (0.55 + 0.45 * absf(sin(t * 21.0)))
	if lingua_fase in [1, 2, 3]:
		abre = 1.0
	elif lingua_fase == 4:
		abre = 0.25 * absf(sin(lingua_t * 25.0))
	abre = maxf(abre, susto * 0.55)
	var atual := boca_aberta.scale.y
	boca_aberta.scale = Vector3(1.0 - susto * 0.35, lerpf(atual, maxf(abre, 0.01), 1.0 - exp(-22.0 * dt)), 1.0)
	boca_aberta.visible = boca_aberta.scale.y > 0.06
	lingua_dentro.visible = lingua_fase == 0 or lingua_fase == 4


func _animar_olhos(dt: float) -> void:
	var cam_pos := camera.global_position if camera else Vector3(0, 0, 12)
	var tem_mosca := mosca != null and is_instance_valid(mosca) and mosca.visible
	for i in olhos.size():
		var o: Dictionary = olhos[i]
		var torre: Node3D = o["torre"]
		var globo: Node3D = o["globo"]
		var alvo_mundo := Vector3.ZERO
		var usar_mundo := true
		if lingua_fase in [1, 2]:
			alvo_mundo = lingua_alvo
		elif dedo_ativo:
			alvo_mundo = dedo_pos + Vector3(0, 0, 1.2)
		elif tem_mosca and i == 1:
			alvo_mundo = mosca.global_position
		else:
			o["troca"] -= dt
			if o["troca"] <= 0.0:
				o["troca"] = randf_range(0.6, 2.4)
				o["olha_camera"] = randf() < (0.55 if i == 0 else 0.3)
				o["alvo"] = Vector3(randf_range(-0.8, 0.8), randf_range(-0.45, 0.5), 1.0).normalized()
			if o["olha_camera"]:
				alvo_mundo = cam_pos
			else:
				usar_mundo = false
		var dir_local: Vector3
		if usar_mundo:
			var inv := torre.global_transform.affine_inverse()
			dir_local = (inv * alvo_mundo - globo.position).normalized()
		else:
			dir_local = o["alvo"]
		if tonto_t > 0.0:
			var fase := t * 9.0 * (1.0 if i == 0 else -1.0)
			dir_local = Vector3(cos(fase) * 0.6, sin(fase) * 0.6, 1.0).normalized()
		# limita o giro para a pupila não sumir dentro da torre
		var ang := dir_local.angle_to(Vector3(0, 0, 1))
		if ang > 1.05:
			var eixo := Vector3(0, 0, 1).cross(dir_local)
			if eixo.length() < 0.001:
				eixo = Vector3.UP
			dir_local = Vector3(0, 0, 1).rotated(eixo.normalized(), 1.05)
		var dir_atual: Vector3 = o["dir"]
		if dir_atual.z < 0.0:
			dir_atual = Vector3(0, 0, 1)
		# movimento rápido de olho (sacada), mas sem pulo seco
		dir_atual = dir_atual.slerp(dir_local, 1.0 - exp(-16.0 * dt)).normalized()
		o["dir"] = dir_atual
		globo.basis = Basis.looking_at(dir_atual, Vector3.UP, true)
		# piscar: cada olho tem seu relógio, às vezes piscam juntos
		o["piscar_t"] -= dt
		if o["piscar_t"] <= 0.0:
			o["piscar"] = 0.001
			var prox := randf_range(2.0, 5.0)
			o["piscar_t"] = prox
			if i == 0 and randf() < 0.65:
				olhos[1]["piscar"] = 0.001
				olhos[1]["piscar_t"] = prox + randf_range(0.0, 0.6)
		var pisca := 0.0
		if o["piscar"] > 0.0:
			o["piscar"] += dt / 0.17
			pisca = sin(clampf(o["piscar"], 0.0, 1.0) * PI)
			if o["piscar"] >= 1.0:
				o["piscar"] = 0.0
		var base: float = o["base"]
		var feche := base
		feche = lerpf(feche, -1.1, susto)                 # olho arregalado ao cair
		feche = lerpf(feche, 1.45, rir * 0.92)            # olhinho apertado ao rir
		feche = lerpf(feche, 0.3, clampf(tonto_t, 0.0, 1.0) * 0.4)
		feche = lerpf(feche, 1.62, pisca)
		o["fecha"] = lerpf(o["fecha"], feche, 1.0 - exp(-30.0 * dt))
		(o["palpebra"] as Node3D).rotation.x = o["fecha"]
		# pupila diminui no susto
		var ps := 1.0 - susto * 0.4
		(o["pupila"] as Node3D).scale = Vector3(0.115 * ps, 0.115 * ps, 0.03)
		(o["iris"] as Node3D).scale = Vector3(0.175, 0.175, 0.07) * (1.0 - susto * 0.2)


func _animar_pernas(dt: float) -> void:
	_pata_t -= dt
	if _pata_t <= 0.0 and no_chao and not rolando:
		_pata_t = randf_range(3.0, 7.0)
		_pata_i = randi() % 4
		_pata_p = 0.0
	_pata_p = minf(_pata_p + dt / 0.45, 1.0)
	var ar := 1.0 - _contato_suave
	var encolhe := 1.0 if rolando else 0.0
	for i in pernas.size():
		var q := pernas[i]
		var frente := i < 2
		var perto := i % 2 == 0
		var sx := -1.0 if frente else 1.0
		var abre := ar * (0.95 + 0.15 * sin(t * 13.0 + i))
		var levanta := 0.0
		if i == _pata_i and _pata_p < 1.0:
			levanta = sin(_pata_p * PI)
		var alvo_rot := Vector3(
			(-0.35 if perto else 0.35) * abre * 0.6 - levanta * 0.5 + (1.0 if perto else -1.0) * encolhe * 0.4,
			0.0,
			sx * abre * 0.9 + sx * 0.06 + inercia.x * 0.8 - encolhe * sx * 0.3)
		q.rotation = q.rotation.lerp(alvo_rot, 1.0 - exp(-14.0 * dt))
		var esc_alvo := 1.0 - encolhe * 0.45
		var es := lerpf(q.scale.y, esc_alvo, 1.0 - exp(-12.0 * dt))
		q.scale = Vector3(1, es, 1)


func _animar_cauda(dt: float) -> void:
	_cauda_t -= dt
	if _cauda_t <= 0.0:
		_cauda_t = randf_range(1.5, 3.5)
		_cauda_alvo = randf_range(0.9, 1.08)
	var alvo := _cauda_alvo
	alvo = lerpf(alvo, 0.45, (1.0 - _contato_suave))   # desenrola ao cair
	alvo = lerpf(alvo, 1.15, rir * 0.6)
	if rolando:
		alvo = 1.2
	_cauda = lerpf(_cauda, alvo, 1.0 - exp(-4.0 * dt))
	var L := 1.75
	var ds := L / float(N_CAUDA - 1)
	var ang := 0.45 + inercia.y * 1.2 + sin(t * 1.3) * 0.05
	var p := Vector2.ZERO
	var k0 := _cauda * 1.62
	var mm := cauda_mm.multimesh
	for i in N_CAUDA:
		var s := float(i) / float(N_CAUDA - 1)
		var r := lerpf(0.2, 0.05, pow(s, 0.8))
		var tr := Transform3D(Basis.from_scale(Vector3.ONE * r), Vector3(p.x, p.y, -0.04 * s))
		mm.set_instance_transform(i, tr)
		var kappa := k0 * (0.55 + 6.2 * s * s) + inercia.x * 1.5 * (1.0 - s)
		ang += kappa * ds
		p += Vector2(cos(ang), sin(ang)) * ds


func _animar_lingua(dt: float) -> void:
	if lingua_fase == 0:
		lingua.visible = false
		lingua_ponta.visible = false
		return
	lingua_t += dt
	var boca := boca_aberta.global_position + Vector3(0, 0, 0.05)
	var para := lingua_alvo - boca
	var dist := minf(para.length(), ALCANCE_LINGUA)
	var dir := para.normalized()
	match lingua_fase:
		1:
			if lingua_t >= 0.14:
				lingua_fase = 2
				lingua_t = 0.0
				tocar_som("lingua", -3.0, randf_range(0.95, 1.1))
			_lingua_compr = 0.0
		2:
			var p := clampf(lingua_t / 0.1, 0.0, 1.0)
			_lingua_compr = dist * (1.0 - pow(1.0 - p, 3.0))
			if p >= 1.0:
				lingua_fase = 3
				lingua_t = 0.0
				if mosca and is_instance_valid(mosca) and mosca.has_method("grudar"):
					mosca.grudar()
		3:
			var p2 := clampf(lingua_t / 0.17, 0.0, 1.0)
			_lingua_compr = dist * (1.0 - p2 * p2)
			if p2 >= 1.0:
				lingua_fase = 4
				lingua_t = 0.0
				tocar_som("engolir", -2.0)
				amassa_v += 5.0
				if mosca and is_instance_valid(mosca):
					mosca.visible = false
				comeu_mosca.emit()
		4:
			_lingua_compr = 0.0
			if lingua_t > 0.3:
				lingua_fase = 0
				rir_agora(1.0)
	var mostrar := _lingua_compr > 0.02
	lingua.visible = mostrar
	lingua_ponta.visible = mostrar
	if mostrar:
		var y := dir * _lingua_compr
		var x := dir.cross(Vector3(0, 0, 1))
		if x.length() < 0.01:
			x = Vector3(1, 0, 0)
		x = x.normalized()
		var z := x.cross(dir).normalized()
		# fina e um pouco ondulada enquanto sai
		var r := 0.06
		lingua.global_transform = Transform3D(Basis(x * r, y, z * r), boca)
		var ponta := boca + y
		lingua_ponta.global_position = ponta
		if lingua_fase == 3 and mosca and is_instance_valid(mosca):
			mosca.global_position = ponta + dir * 0.06


func _aplicar_cor(ja: bool, dt := 0.0) -> void:
	var alvo_b: Color = CORES[cor_i][0]
	var alvo_br: Color = CORES[cor_i][1]
	var k := 1.0 if ja else 1.0 - exp(-7.0 * dt)
	var antes := _cor_base
	_cor_base = _cor_base.lerp(alvo_b, k)
	_cor_barriga = _cor_barriga.lerp(alvo_br, k)
	if not ja and antes.is_equal_approx(_cor_base):
		return
	for m in mats_pele:
		m.set_shader_parameter("cor_base", _cor_base)
		m.set_shader_parameter("cor_barriga", _cor_barriga)
