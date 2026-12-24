class_name Personagem
extends Node2D
## O camaleao: a pose principal na malha com ossos. Todas as reacoes sao movimento
## desta mesma pintura, sem trocar de imagem, para nunca aparecer uma por cima da outra.
## A posicao deste no e o ponto dos pes no chao.

signal comeu_mosca

enum Estado { EM_PE, SEGURO, NO_AR, AMASSADO, ROLANDO, BRAVO }

const CHAO_Y := 1445.0
const TETO_Y := 900.0        # mais alto que os pes podem subir: a cabeca fica dentro da casinha
const GRAVIDADE := 4200.0
const BOCA := Vector2(430, 1146)        # canto da frente da boca, na pose principal
const ALCANCE_LINGUA := 560.0
const TEMPO_SEGURAR := 0.38             # segurar o dedo parado deixa ele bravo
const ARRASTE_MINIMO := 24.0
const RAIO_ROLAR := 270.0
const PIVO_ROLAR := Vector2(0, -250)
const CORES := [0.0, 0.10, 0.40, 0.60, 0.82, -0.07]
const LIMITE_OLHO := {
	"esq": Rect2(-58, -7, 61, 16),
	"dir": Rect2(-30, -6, 32, 13),
}

var estado := Estado.EM_PE
var mundo: Node2D
var sombra: Sprite2D
var sombra_material: ShaderMaterial
var corpo := Node2D.new()
var malha := Malha.new()
var lingua := Line2D.new()
var mat_malha := ShaderMaterial.new()
var dados: Dictionary
var imagem_malha: Image
var origem_tex := Vector2.ZERO
var sombra_origem := Vector2.ZERO

var tempo := 0.0
var pos := Vector2(620, CHAO_Y)
var vel := Vector2.ZERO
var limite := Vector2(380, 860)
var inclinacao := 0.0      # celular inclinado: -1 esquerda, 1 direita
var inclinado_t := 0.0
var nivelado_t := 0.0
var rolar_pela_inclinacao := false
var giro := 0.0
var pivo := Vector2.ZERO
var timer := 0.0

var amassa := Mola.new(230.0, 11.0)
var inclina := Mola.new(90.0, 10.0)
var cabeca := Mola.new(120.0, 8.0)
var cauda := Mola.new(45.0, 3.6)
var inflar := Mola.new(55.0, 5.5)
# peso de cada reacao, de 0 a 1; molas, para entrar e sair sem pulo
var riso := Mola.new(60.0, 11.0)
var susto := Mola.new(70.0, 9.0)
var achatar := Mola.new(80.0, 9.5)
var enrolar := Mola.new(40.0, 9.0)
var raiva := 0.0
var raiva_alvo := 0.0
var matiz := 0.0
var cor_i := 0

# dedo
var dedo_baixo := false
var dedo_nele := false
var dedo_pos := Vector2.ZERO
var dedo_inicio := Vector2.ZERO
var dedo_t := 0.0
var dedo_vel := Vector2.ZERO
var agarre := Vector2.ZERO
var toques: Array[float] = []
var bravo_sozinho := 0.0
var rindo_t := 0.0

# olhos
var olho := {"esq": Vector2.ZERO, "dir": Vector2.ZERO}
var olho_alvo := {"esq": Vector2.ZERO, "dir": Vector2.ZERO}
var olhar_ponto = null         # ponto do mundo para onde os dois olham
var olhar_troca := 0.0
var olhar_livre := {"esq": Vector2(-20, 0), "dir": Vector2(-10, 0)}
var girar_olhos := 0.0
var proximo_giro := 7.0
var piscar_t := 99.0
var proxima_piscada := 2.0
var piscada_dupla := false

# lingua
var lingua_t := -1.0
var lingua_alvo := Vector2.ZERO
var mosca: Node2D = null
const LINGUA_SAI := 0.11
const LINGUA_VOLTA := 0.22


func preparar(mundo_no: Node2D, sombra_no: Sprite2D) -> void:
	mundo = mundo_no
	sombra = sombra_no
	sombra_material = sombra.material
	dados = JSON.parse_string(FileAccess.get_file_as_string("res://arte/arte.json"))
	var pe := Vector2(dados["pe"][0], dados["pe"][1])
	var p: Dictionary = dados["personagem"]
	origem_tex = Vector2(p["x"], p["y"])
	var s: Dictionary = dados["sombra"]
	sombra_origem = Vector2(s["x"], s["y"])
	add_child(corpo)

	var tex: Texture2D = load("res://arte/personagem.png")
	imagem_malha = tex.get_image()
	var shader: Shader = load("res://personagem.gdshader")
	mat_malha.shader = shader
	mat_malha.set_shader_parameter("mascara_olhos", load("res://arte/olhos_mascara.png"))
	mat_malha.set_shader_parameter("iris_esq", load("res://arte/iris_esq.png"))
	mat_malha.set_shader_parameter("iris_dir", load("res://arte/iris_dir.png"))
	mat_malha.set_shader_parameter("tam_tex", Vector2(tex.get_width(), tex.get_height()))
	for k in ["esq", "dir"]:
		var o: Dictionary = dados["olhos"][k]
		mat_malha.set_shader_parameter(k + "_centro", Vector2(o["c"][0], o["c"][1]) - origem_tex)
		mat_malha.set_shader_parameter(k + "_raio", float(o["R"]))

	malha.configurar(tex, dados["malha"], pe)
	malha.material = mat_malha
	corpo.add_child(malha)

	lingua.texture = load("res://arte/lingua.png")
	lingua.texture_mode = Line2D.LINE_TEXTURE_STRETCH
	lingua.width = 40.0
	var curva := Curve.new()
	curva.add_point(Vector2(0.0, 0.7))
	curva.add_point(Vector2(0.85, 0.95))
	curva.add_point(Vector2(1.0, 1.0))
	lingua.width_curve = curva
	lingua.joint_mode = Line2D.LINE_JOINT_ROUND
	lingua.visible = false
	corpo.add_child(lingua)
	position = pos


# ---------------------------------------------------------------- toque

func contem(ponto_mundo: Vector2) -> bool:
	var q := corpo.to_local(mundo.to_global(ponto_mundo))
	var t := q + Vector2(dados["pe"][0], dados["pe"][1]) - origem_tex
	var ti := Vector2i(t)
	if ti.x < 0 or ti.y < 0 or ti.x >= imagem_malha.get_width() or ti.y >= imagem_malha.get_height():
		return false
	# um pouco de folga em volta do desenho, para o dedo
	for dx in [-14, 0, 14]:
		for dy in [-14, 0, 14]:
			var a := Vector2i(clampi(ti.x + dx, 0, imagem_malha.get_width() - 1), clampi(ti.y + dy, 0, imagem_malha.get_height() - 1))
			if imagem_malha.get_pixelv(a).a > 0.5:
				return true
	return false


func dedo_desceu(p: Vector2) -> void:
	dedo_baixo = true
	dedo_pos = p
	dedo_inicio = p
	dedo_t = 0.0
	dedo_vel = Vector2.ZERO
	dedo_nele = contem(p) and estado in [Estado.EM_PE, Estado.ROLANDO, Estado.AMASSADO, Estado.NO_AR]
	olhar_ponto = p
	if dedo_nele:
		# resposta na hora: ele amassa um pouco ja no toque
		amassa.empurrar(1.5)
		cabeca.empurrar(0.25)
		if estado == Estado.NO_AR:
			_segurar()


func dedo_moveu(p: Vector2, dt: float) -> void:
	if dt > 0.0:
		dedo_vel = dedo_vel.lerp((p - dedo_pos) / dt, 0.5)
	dedo_pos = p
	olhar_ponto = p
	if dedo_nele and estado != Estado.SEGURO and estado != Estado.BRAVO and p.distance_to(dedo_inicio) > ARRASTE_MINIMO:
		_segurar()


func dedo_subiu(p: Vector2) -> void:
	dedo_baixo = false
	olhar_troca = 0.6
	if estado == Estado.SEGURO:
		estado = Estado.NO_AR
		vel = dedo_vel.limit_length(2200.0)
		vel.y = clampf(vel.y, -1500.0, 900.0)
	elif estado == Estado.BRAVO and bravo_sozinho <= 0.0:
		_murchar()
	elif dedo_nele and dedo_t < TEMPO_SEGURAR and estado == Estado.EM_PE:
		_cutucar()
	dedo_nele = false


func _cutucar() -> void:
	amassa.empurrar(5.5)
	cabeca.empurrar(1.2)
	cauda.empurrar(1.4)
	rindo_t = 1.05
	toques.append(tempo)
	while toques.size() > 0 and tempo - toques[0] > 2.2:
		toques.pop_front()
	if toques.size() >= 5:
		# cutucou demais: fica bravo sozinho por um tempo
		toques.clear()
		rindo_t = 0.0
		bravo_sozinho = 1.8
		_ficar_bravo()


func _segurar() -> void:
	estado = Estado.SEGURO
	agarre = pos - dedo_pos
	rindo_t = 0.0
	amassa.empurrar(-5.0)
	girar_olhos = 0.0


func _ficar_bravo() -> void:
	estado = Estado.BRAVO
	raiva_alvo = 1.0
	inflar.alvo = 1.0
	amassa.empurrar(-3.0)


func _murchar() -> void:
	estado = Estado.EM_PE
	raiva_alvo = 0.0
	inflar.alvo = 0.0
	inflar.empurrar(-1.5)
	amassa.empurrar(6.0)
	cabeca.empurrar(-0.8)
	bravo_sozinho = 0.0


func trocar_cor() -> void:
	cor_i = (cor_i + 1) % CORES.size()
	amassa.empurrar(2.5)
	cauda.empurrar(1.0)


func sacudir() -> void:
	if estado in [Estado.EM_PE, Estado.ROLANDO, Estado.AMASSADO]:
		estado = Estado.NO_AR
		vel = Vector2(randf_range(-350, 350), -1500)
		rindo_t = 0.0
		amassa.empurrar(-6.0)


func tentar_pegar(m: Node2D) -> bool:
	if estado != Estado.EM_PE or lingua_t >= 0.0 or inflar.valor > 0.1:
		return false
	var boca := _boca_mundo()
	if boca.distance_to(m.position) > ALCANCE_LINGUA:
		return false
	mosca = m
	lingua_alvo = m.position
	lingua_t = 0.0
	rindo_t = 0.0
	olhar_ponto = m.position
	return true


func _boca_mundo() -> Vector2:
	return mundo.to_local(corpo.to_global(malha.ponto_no_osso(Malha.CABECA, BOCA)))


# ---------------------------------------------------------------- quadro a quadro

func _process(dt: float) -> void:
	dt = minf(dt, 0.05)
	tempo += dt
	if dedo_baixo:
		dedo_t += dt
		if dedo_nele and estado == Estado.EM_PE and dedo_t >= TEMPO_SEGURAR and dedo_pos.distance_to(dedo_inicio) <= ARRASTE_MINIMO:
			_ficar_bravo()
	_mover(dt)
	_olhos(dt)
	_lingua(dt)
	_visual(dt)


func _mover(dt: float) -> void:
	var alvo_incl := 0.0
	match estado:
		Estado.EM_PE, Estado.BRAVO:
			# celular inclinado: ele pende e escorrega para o lado mais baixo
			alvo_incl = inclinacao * 0.2
			if absf(inclinacao) > 0.2 and estado == Estado.EM_PE:
				vel.x += (inclinacao - signf(inclinacao) * 0.2) * 1700.0 * dt
			vel.x *= exp(-4.0 * dt)
			pos.x += vel.x * dt
			_paredes(0.3)
			if estado == Estado.EM_PE and absf(inclinacao) > 0.55:
				inclinado_t += dt
				if inclinado_t > 0.35:
					_rolar(true)
			else:
				inclinado_t = 0.0
			if rindo_t > 0.0:
				rindo_t -= dt
			if bravo_sozinho > 0.0:
				bravo_sozinho -= dt
				if bravo_sozinho <= 0.0 and not dedo_baixo:
					_murchar()
		Estado.SEGURO:
			var alvo := dedo_pos + agarre
			alvo.y = clampf(alvo.y, TETO_Y, CHAO_Y)
			var antes := pos
			pos = pos.lerp(alvo, 1.0 - exp(-18.0 * dt))
			vel = (pos - antes) / maxf(dt, 0.001)
			alvo_incl = clampf(dedo_vel.x * 0.00035, -0.45, 0.45)
			amassa.alvo = -clampf(dedo_vel.length() * 0.00008, 0.0, 0.18)
		Estado.NO_AR:
			vel.y += GRAVIDADE * dt
			vel.x += inclinacao * 900.0 * dt
			pos += vel * dt
			_paredes(0.5)
			if pos.y < TETO_Y:
				pos.y = TETO_Y
				if vel.y < 0.0:
					vel.y = -vel.y * 0.3
					amassa.empurrar(4.0)
			alvo_incl = clampf(vel.x * 0.00025, -0.4, 0.4)
			amassa.alvo = -clampf(absf(vel.y) * 0.00006, 0.0, 0.15)
			if pos.y >= CHAO_Y and vel.y > 0.0:
				pos.y = CHAO_Y
				_pousar()
		Estado.AMASSADO:
			vel.x *= exp(-6.0 * dt)
			pos.x += vel.x * dt
			_paredes(0.3)
			timer -= dt
			if timer <= 0.0:
				_levantar()
		Estado.ROLANDO:
			if rolar_pela_inclinacao:
				vel.x += inclinacao * 2200.0 * dt
			vel.x *= exp(-1.3 * dt)
			pos.x += vel.x * dt
			if _paredes(0.45):
				amassa.empurrar(5.0)
			giro += vel.x / RAIO_ROLAR * dt
			timer -= dt
			if absf(inclinacao) < 0.25:
				nivelado_t += dt
			else:
				nivelado_t = 0.0
			var parou := absf(vel.x) < 70.0 and timer <= 0.0
			if (rolar_pela_inclinacao and nivelado_t > 0.6) or (not rolar_pela_inclinacao and parou):
				_levantar()
	if estado != Estado.ROLANDO:
		inclina.alvo = alvo_incl
		inclina.passo(dt)
	if estado not in [Estado.SEGURO, Estado.NO_AR]:
		amassa.alvo = 0.0
	position = pos


func _paredes(quique: float) -> bool:
	if pos.x < limite.x:
		pos.x = limite.x
		if vel.x < 0.0:
			vel.x = -vel.x * quique
			return true
	elif pos.x > limite.y:
		pos.x = limite.y
		if vel.x > 0.0:
			vel.x = -vel.x * quique
			return true
	return false


func _pousar() -> void:
	var impacto := vel.y
	vel.y = 0.0
	if absf(vel.x) > 1100.0:
		_rolar(false)
		amassa.empurrar(impacto * 0.006)
	elif impacto > 650.0:
		# queda fofa: amassa no chao igual gelatina
		estado = Estado.AMASSADO
		timer = 0.9
		amassa.empurrar(minf(impacto * 0.011, 16.0))
		cabeca.empurrar(1.5)
	else:
		estado = Estado.EM_PE
		amassa.empurrar(minf(impacto * 0.01, 7.0))
		cabeca.empurrar(0.8)
	cauda.empurrar(2.0)


func _rolar(pela_inclinacao: bool) -> void:
	estado = Estado.ROLANDO
	rolar_pela_inclinacao = pela_inclinacao
	nivelado_t = 0.0
	inclinado_t = 0.0
	timer = 0.8
	rindo_t = 0.0
	giro = inclina.valor
	if pela_inclinacao:
		vel.x += signf(inclinacao) * 300.0


func _levantar() -> void:
	# volta a ficar em pe pelo caminho mais curto, a partir de onde esta
	inclina.valor = wrapf(giro if estado == Estado.ROLANDO else inclina.valor, -PI, PI)
	inclina.velocidade = 0.0
	giro = 0.0
	amassa.empurrar(-7.0)
	cabeca.empurrar(-1.0)
	cauda.empurrar(-2.0)
	girar_olhos = 1.5
	estado = Estado.EM_PE


func _visual(dt: float) -> void:
	amassa.passo(dt)
	cabeca.passo(dt)
	cauda.alvo = -vel.x * 0.00025 - inclina.valor * 0.7
	cauda.passo(dt)
	inflar.passo(dt)
	raiva = move_toward(raiva, raiva_alvo, dt * (2.6 if raiva_alvo > raiva else 0.9))

	# peso de cada reacao: cada um vai ate o alvo com mola, a partir de onde esta,
	# entao uma reacao passa para outra sem pulo, mesmo interrompida no meio
	riso.alvo = 1.0 if estado == Estado.EM_PE and rindo_t > 0.0 and rindo_t < 1.0 and lingua_t < 0.0 else 0.0
	susto.alvo = 1.0 if estado in [Estado.SEGURO, Estado.NO_AR] else 0.0
	achatar.alvo = 1.0 if estado == Estado.AMASSADO else 0.0
	enrolar.alvo = 1.0 if estado == Estado.ROLANDO else 0.0
	for m in [riso, susto, achatar, enrolar]:
		m.passo(dt)

	# amassa e estica: a pintura achata e alarga, e volta balancando
	# amassado no chao: achata como gelatina e treme um pouco ate assentar
	var gel := clampf(achatar.valor, 0.0, 1.2)
	var a := clampf(amassa.valor + gel * 0.22 * (1.0 + 0.12 * sin(tempo * 21.0)), -0.32, 0.46)
	# no ar ele estica para cima, assustado
	a -= clampf(susto.valor, 0.0, 1.0) * 0.06
	# enrolado para rolar: fica mais redondo
	var e := clampf(enrolar.valor, 0.0, 1.0)
	corpo.scale = Vector2(1.0 + a * 0.55 - e * 0.08, 1.0 - a - e * 0.1)
	var r := giro if estado == Estado.ROLANDO else inclina.valor
	var piv := PIVO_ROLAR if estado == Estado.ROLANDO else Vector2.ZERO
	pivo = pivo.lerp(piv, 1.0 - exp(-10.0 * dt))
	corpo.rotation = r
	corpo.position = pivo - pivo.rotated(r)
	if estado == Estado.BRAVO:
		# tremendo de raiva
		corpo.position += Vector2(sin(tempo * 47.0), cos(tempo * 39.0)) * 2.5 * inflar.valor

	# cor: troca de cor e vermelho de raiva
	var mz: float = CORES[cor_i]
	matiz = lerp_angle(matiz * TAU, mz * TAU, 1.0 - exp(-3.0 * dt)) / TAU
	mat_malha.set_shader_parameter("matiz", matiz)
	mat_malha.set_shader_parameter("raiva", raiva)

	_ossos()

	# sombra no chao: fica mais fraca e mais longe quando ele sobe
	var altura := maxf(0.0, CHAO_Y - pos.y)
	sombra.position = sombra_origem + Vector2(pos.x - 620.0 - altura * 0.35, 0.0)
	sombra.scale = Vector2(1.0 + a * 0.3 + inflar.valor * 0.08, 1.0)
	sombra_material.set_shader_parameter("forca", clampf(1.0 - altura / 800.0, 0.3, 1.0))


func _ossos() -> void:
	var t := tempo
	var resp := sin(t * 1.9)
	var resp2 := sin(t * 1.9 - 0.55)
	var inf := clampf(inflar.valor, -0.3, 1.1)
	var rs := maxf(riso.valor, 0.0)
	var su := maxf(susto.valor, 0.0)
	var ga := maxf(achatar.valor, 0.0)
	var en := maxf(enrolar.valor, 0.0)
	var olhar_x: float = (olho["esq"].x + 28.0) / 30.0
	# risada: sacudidinhas rapidas, a cabeca vai primeiro e o corpo vem atras
	var rir_cab := sin(t * 15.0)
	var rir_corpo := absf(sin(t * 15.0 - 0.7))
	malha.corpo_desloc = Vector2(3.0 * sin(t * 0.45) + 1.2 * sin(t * 1.13),
		-2.5 * resp - inf * 6.0 - rs * 5.0 * rir_corpo - su * 16.0 + ga * 6.0)
	malha.corpo_escala = Vector2(1.0 + inf * 0.12, 1.0 + inf * 0.05)
	malha.escala[Malha.PEITO] = Vector2(1.0 + 0.012 * resp + inf * 0.2 + rs * 0.012 * rir_corpo, 1.0 + 0.024 * resp + inf * 0.12 + rs * 0.02 * rir_corpo)
	malha.escala[Malha.QUADRIL] = Vector2(1.0 + 0.010 * resp2 + inf * 0.07, 1.0 + 0.018 * resp2 + inf * 0.06)
	# a cauda nao incha junto: desfaz a escala do corpo para ela manter a forma
	var e_corpo: Vector2 = malha.corpo_escala * malha.escala[Malha.QUADRIL]
	malha.escala[Malha.CAUDA1] = Vector2(1.0 / e_corpo.x, 1.0 / e_corpo.y)
	var boca_aberta := 0.0
	if lingua_t >= 0.0:
		boca_aberta = 1.0
	malha.giro[Malha.CABECA] = 0.022 * sin(t * 0.7) + 0.01 * sin(t * 1.63 + 1.0) + olhar_x * 0.03 + cabeca.valor * 0.05 - boca_aberta * 0.05 \
		+ rs * (0.04 + 0.035 * rir_cab) + su * (0.07 + 0.02 * sin(t * 11.0)) - ga * 0.05 - en * 0.12
	malha.desloc[Malha.CABECA] = Vector2(olhar_x * 4.0 + en * 10.0,
		-1.8 * sin(t * 1.9 - 0.8) + cabeca.valor * 6.0 - rs * 3.0 * rir_cab + ga * 12.0 + en * 8.0)
	malha.escala[Malha.CABECA] = Vector2(1.0 + inf * 0.06, 1.0 + inf * 0.05)
	# cauda: chega por ultimo; no ar ela se debate, amassado ela abre, rolando ela enrola
	var debate := su * 0.22 * sin(t * 9.0 - 1.0)
	malha.giro[Malha.CAUDA1] = 0.045 * sin(t * 1.1 - 0.6) + cauda.valor * 0.25 + rs * 0.06 * sin(t * 15.0 - 1.6) + debate + ga * 0.12 - en * 0.22
	malha.giro[Malha.CAUDA2] = 0.06 * sin(t * 1.1 - 1.4) + cauda.valor * 0.35 + rs * 0.08 * sin(t * 15.0 - 2.4) + debate * 1.3 + ga * 0.1 - en * 0.3
	malha.escala[Malha.CAUDA2] = Vector2.ONE * (1.0 + 0.02 * sin(t * 0.9 - 2.0) - en * 0.06)
	malha.atualizar()


# ---------------------------------------------------------------- olhos

func _olhos(dt: float) -> void:
	# piscar: de 2 a 5 segundos, as vezes duas vezes seguidas
	piscar_t += dt
	if piscar_t > proxima_piscada:
		piscar_t = 0.0
		piscada_dupla = randf() < 0.2
		proxima_piscada = randf_range(2.2, 5.2) if not piscada_dupla else 0.32
	var p_esq := _curva_piscar(piscar_t)
	var p_dir := _curva_piscar(piscar_t - 0.03)
	if estado == Estado.BRAVO:
		p_esq = maxf(p_esq, 0.12 * inflar.valor)
		p_dir = maxf(p_dir, 0.12 * inflar.valor)
	# olhos fechadinhos rindo, apertados no amassado e tontos rolando
	var fechar := clampf(maxf(maxf(riso.valor * 0.9, achatar.valor * 0.55), enrolar.valor * 0.7), 0.0, 0.95)
	p_esq = maxf(p_esq, fechar)
	p_dir = maxf(p_dir, fechar)
	mat_malha.set_shader_parameter("esq_piscar", p_esq)
	mat_malha.set_shader_parameter("dir_piscar", p_dir)

	# para onde olhar: dedo, mosca, ou cada olho para um lado (camaleao)
	olhar_troca -= dt
	if not dedo_baixo and olhar_troca <= 0.0:
		olhar_troca = randf_range(1.0, 3.2)
		olhar_ponto = null
		if mosca_perto() != null and randf() < 0.7:
			olhar_ponto = mosca_perto().position
		else:
			for k in ["esq", "dir"]:
				var lim: Rect2 = LIMITE_OLHO[k]
				olhar_livre[k] = Vector2(randf_range(lim.position.x, lim.end.x), randf_range(lim.position.y, lim.end.y) * 0.6)
			if randf() < 0.5:
				olhar_livre["dir"] = olhar_livre["esq"] * Vector2(0.5, 1.0)
	var m := mosca_perto()
	if not dedo_baixo and m != null and olhar_ponto != null:
		olhar_ponto = m.position
	for k in ["esq", "dir"]:
		var lim: Rect2 = LIMITE_OLHO[k]
		var alvo: Vector2 = olhar_livre[k]
		if olhar_ponto != null:
			var o: Dictionary = dados["olhos"][k]
			var c := Vector2(o["c"][0], o["c"][1])
			var centro := mundo.to_local(corpo.to_global(malha.ponto_no_osso(Malha.CABECA, c)))
			var d: Vector2 = (olhar_ponto - centro) / 380.0
			d = d.limit_length(1.0)
			alvo = Vector2(
				lerpf(0.0, lim.position.x, -d.x) if d.x < 0.0 else lim.end.x * d.x,
				lerpf(0.0, lim.position.y, -d.y) if d.y < 0.0 else lim.end.y * d.y)
		if girar_olhos > 0.0:
			# olhinhos girando, cada um num sentido
			var cc := lim.get_center()
			var sentido := 1.0 if k == "esq" else -1.3
			alvo = cc + Vector2(cos(tempo * 7.0 * sentido), sin(tempo * 7.0 * sentido)) * lim.size * 0.5
		olho_alvo[k] = Vector2(clampf(alvo.x, lim.position.x, lim.end.x), clampf(alvo.y, lim.position.y, lim.end.y))
		olho[k] = olho[k].lerp(olho_alvo[k], 1.0 - exp(-(30.0 if girar_olhos > 0.0 else 22.0) * dt))
		mat_malha.set_shader_parameter(k + "_desloc", olho[k])
	if girar_olhos > 0.0:
		girar_olhos -= dt
	proximo_giro -= dt
	if proximo_giro <= 0.0:
		proximo_giro = randf_range(9.0, 16.0)
		if estado == Estado.EM_PE and not dedo_baixo:
			girar_olhos = 1.1


func _curva_piscar(t: float) -> float:
	if t < 0.0:
		return 0.0
	if t < 0.07:
		var u := t / 0.07
		return u * u
	if t < 0.18:
		var u := 1.0 - (t - 0.07) / 0.11
		return u * u * (3.0 - 2.0 * u)
	return 0.0


func mosca_perto() -> Node2D:
	var ms := get_tree().get_nodes_in_group("mosca")
	for m in ms:
		if m.visible and not m.capturada:
			return m
	return null


# ---------------------------------------------------------------- lingua

func _lingua(dt: float) -> void:
	if lingua_t < 0.0:
		lingua.visible = false
		return
	lingua_t += dt
	var boca := malha.ponto_no_osso(Malha.CABECA, BOCA)
	var alvo_local := corpo.to_local(mundo.to_global(lingua_alvo))
	var u := 0.0
	if lingua_t < LINGUA_SAI:
		var x := lingua_t / LINGUA_SAI
		u = 1.0 - (1.0 - x) * (1.0 - x)
	elif lingua_t < LINGUA_SAI + LINGUA_VOLTA:
		if mosca != null and not mosca.capturada:
			mosca.capturada = true
		var x := (lingua_t - LINGUA_SAI) / LINGUA_VOLTA
		u = 1.0 - x * x * (3.0 - 2.0 * x)
	else:
		lingua_t = -1.0
		lingua.visible = false
		if mosca != null:
			mosca.engolida()
			mosca = null
			amassa.empurrar(5.0)
			cabeca.empurrar(0.8)
			rindo_t = 0.9
			comeu_mosca.emit()
		return
	var ponta := boca.lerp(alvo_local, u)
	var pts := PackedVector2Array()
	var n := 10
	var lado := (ponta - boca).orthogonal().normalized()
	for i in n + 1:
		var f := float(i) / n
		# leve curva, como lingua de verdade
		pts.append(boca.lerp(ponta, f) + lado * sin(f * PI) * 18.0 * u)
	lingua.points = pts
	lingua.visible = u > 0.02
	if mosca != null and mosca.capturada:
		mosca.position = mundo.to_local(corpo.to_global(ponta))
