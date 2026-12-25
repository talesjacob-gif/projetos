extends Node2D

# Unidades da pintura aprovada. A origem vertical fica 510 px abaixo do topo.
const POSE = preload("res://art/casa.png")
const TONGUE = preload("res://art/lingua.png")
const MOSCA := preload("res://art/mosca.png")
const ORIGEM := Vector2(180,195)
# O relógio da língua começa no toque, independentemente do tempo de voo.
const LANCAR := 0.26
const PEGAR := LANCAR + 0.135
const RECOLHER := PEGAR + 0.241
const ENGOLIR := RECOLHER + 0.054
const SABOREAR := ENGOLIR + 0.56
const RAIO_MOSCA := 48.0
const POUSOS := [
	Vector2(736, 132), Vector2(485, 98), Vector2(283, 304),
	Vector2(253, 574), Vector2(267, 419), Vector2(415, 143),
	Vector2(651, 124), Vector2(311, 212)
]
const Poses = preload("res://poses.gd")
const BOCA_E_DEDOS = preload("res://art/alegria.png")
const RIG = preload("res://rosto.gdshader")
const ROOT = Vector2(550,605)
const SOUNDS = ["curioso","carinho","satisfeito","cocegas","risada","susto","irritado","resmungo","lingua","captura","engolir"]
const JANELA_CAUDA := 1.25
const JANELA_RISO := 0.85
const NIVEIS_RAIVA := [0.0, 0.09, 0.26, 0.50, 0.77, 1.0]
var toques_cauda := 0
var ultimo_toque_cauda := -10.0
var toques_barriga := 0
var ultimo_toque_barriga := -10.0
var volume_corpo := 0.0
var velocidade_volume := 0.0
var rubor := 0.0
var impulso_cauda := 0.0
var tranco := 0.0
var riso := 0.0
var sentar := 0.0
var pulsacao := 0.0
var levantar := Vector2.ZERO
var maos := [Vector2.ZERO, Vector2.ZERO]
var canvas := MeshInstance2D.new()
var sala: ShaderMaterial
var torso: Array[ShaderMaterial] = []
var bracos: Array[ShaderMaterial] = []
var inseto := Sprite2D.new()
var asas := ShaderMaterial.new()
var leaves := []
var strip := ArrayMesh.new()
var mat := ShaderMaterial.new()
var audio := {}
var voices := []
var voice_id := 0
var last_voice := -10.0
var sound_name := ""
var voice_tweens := {}
var unlocked := false
var screen := Vector2.ZERO
var elapsed := 0.0
var phase := 0.0
var mode := "livre"
var age := 0.0
var pointer := -1
var finger := Vector2.ZERO
var last_finger := -10.0
var taps := 0
var last_tap := -10.0
var noticed := false
var direcao_voo := 0.0
var flee := -1.0
var escape_from := Vector2.ZERO
var until_fly := 7.0
var until_idle := 3.0
var until_look := 0.6
var until_blink := 2.2
var blink := 1.0
var idle_focus := Vector2(.87,-.18)
var glance := 0.0
var fly := Vector2.ZERO
var catch_pos := Vector2.ZERO
var flight := 0.0
var lick := 0.0
var garganta := 0.0
var mouth := Vector2.ZERO
var gaze := Vector2(.87,-.18)
var second := gaze
var head := Vector2.ZERO
var speed := Vector2.ZERO
var turn := 0.0
var spin := 0.0
var chest := Vector2.ZERO
var tail := Vector2.ZERO
var jaw := 0.0
var alert := 0.0
var happy := 0.0
var frown := 0.0
var shut := 0.0
var pollen := []
var debug_web := false
var fps_time := 0.0
var frames := 0
var worst := 0.0
var last_us := 0
var last_stroke := 0.0
var rub := 0.0
var stroke_velocity := 0.0

func camada(shader: Shader, area: Rect2, passo: int = 0) -> ShaderMaterial:
	var no := MeshInstance2D.new()
	no.mesh = Poses.painel(area, passo)
	no.position = ORIGEM
	no.texture = POSE
	var material := ShaderMaterial.new()
	material.shader = shader
	no.material = material
	no.show_behind_parent = true
	add_child(no)
	return material

func _ready():
	sala = camada(preload("res://sala.gdshader"), Rect2(-2600,-3000,6000,7000))
	var recortes := [preload("res://art/apoio.svg"),preload("res://art/espiral.svg"),preload("res://art/dorso.svg")]
	var areas := [Rect2(524,510,194,240),Rect2(542,286,236,340),Rect2(180,180,510,480)]
	# A pata traseira esquerda fica atrás da barriga. A direita cobre o flanco.
	for i in [3,1,2,0]:
		var parte := camada(preload("res://corpo.gdshader"), Rect2(300,510,154,240) if i==3 else areas[i], 10)
		parte.set_shader_parameter("parte", i)
		parte.set_shader_parameter("recorte", recortes[i%3])
		parte.set_shader_parameter("tronco", preload("res://art/tronco.png"))
		torso.append(parte)
	for i in 2:
		var braco := camada(preload("res://braco.gdshader"), Rect2(120 if i==0 else 334,405,350,395))
		braco.set_shader_parameter("esquerda", i == 0)
		braco.set_shader_parameter("tinta",POSE)
		braco.set_shader_parameter("recorte", preload("res://art/antebracos.svg"))
		braco.set_shader_parameter("dedos", BOCA_E_DEDOS)
		bracos.append(braco)
	canvas.mesh = Poses.rosto()
	canvas.position = ORIGEM
	canvas.texture = POSE
	mat.shader = RIG
	mat.set_shader_parameter("contorno",preload("res://art/contornos.svg"))
	mat.set_shader_parameter("tinta",POSE)
	mat.set_shader_parameter("interior",BOCA_E_DEDOS)
	mat.set_shader_parameter("pele",preload("res://art/palpebra-fechada.png"))
	mat.set_shader_parameter("iris",preload("res://art/iris.png"))
	canvas.material = mat
	canvas.show_behind_parent = true
	add_child(canvas)
	inseto.texture = MOSCA
	inseto.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	asas.shader = preload("res://mosca.gdshader")
	inseto.material = asas
	add_child(inseto)
	for i in 2:
		var plant := Sprite2D.new()
		plant.texture = preload("res://art/folhas.svg")
		plant.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		plant.material = ShaderMaterial.new()
		plant.material.shader = preload("res://jardim.gdshader")
		plant.material.set_shader_parameter("opacity",.91 if i==0 else .62)
		plant.material.set_shader_parameter("blur",2.25 if i==0 else 3.45)
		plant.rotation = PI if i else 0.
		add_child(plant)
		leaves.append(plant)
	for id in SOUNDS:
		audio[id] = load("res://sfx/"+id+".wav")
	for i in 4:
		var a := AudioStreamPlayer.new()
		add_child(a)
		voices.append(a)
	for i in 25:
		pollen.append(Vector4(randf_range(130,1080),randf_range(-490,1400),randf_range(1.8,6.0),randf_range(0,20)))
	get_viewport().size_changed.connect(resize)
	resize()
	if OS.has_feature("web"):
		debug_web = JavaScriptBridge.eval("new URLSearchParams(location.search).has('fps')")
	last_us = Time.get_ticks_usec()
	advance(0.0)
	upload_pose()

func resize():
	screen = get_viewport_rect().size
	var s := minf(screen.x/862.,screen.y/1160.)
	scale = Vector2.ONE*s
	position = screen*.5-Vector2(612,535)*s
	var half := screen.y*.5/s
	var w := clampf(screen.x/s/890.,.96,1.27)
	leaves[0].position=Vector2(600,535.-half+103.*w)
	leaves[1].position=Vector2(585,535.+half-37.*w)
	for plant in leaves:
		plant.scale=Vector2.ONE*w

func sound(id:String,volume:float=-3.0,pitch:float=1.0):
	if not unlocked: return
	if id==sound_name and elapsed-last_voice<.6: return
	if id not in ["lingua","captura","engolir"]:
		for previous in voices:
			if previous.playing and previous.stream!=audio.captura:
				if voice_tweens.has(previous): voice_tweens[previous].kill()
				var fade := create_tween()
				voice_tweens[previous] = fade
				fade.tween_property(previous,"volume_db",-42.,.12)
	var a:AudioStreamPlayer = voices[voice_id]
	if voice_tweens.has(a): voice_tweens[a].kill()
	voice_id = (voice_id+1)%voices.size()
	a.stream = audio[id]
	a.pitch_scale = pitch*randf_range(.95,1.055)
	a.volume_db = volume
	a.play()
	last_voice = elapsed
	sound_name = id

func enter(next:String):
	mode = next
	age = 0.0
	until_idle = randf_range(4.5,9.0)
	match next:
		"carinho":
			if elapsed-last_voice>.64: sound("carinho")
		"bravo": sound("irritado" if randf()<.58 else "resmungo")
		"risinho": sound("cocegas", -4, 1.12)
		"riso": sound("susto", -8, 1.13)
		"mosca":
			noticed = false
			flight = randf_range(-.65,.65)
			fly = POUSOS[0]
			direcao_voo = 0.0
		"curioso": sound("curioso",-8)
		"livre": until_look = randf_range(.28,1.24)

func incomodar_cauda() -> void:
	var intervalo := elapsed - ultimo_toque_cauda
	if intervalo > JANELA_CAUDA:
		toques_cauda = 0
	var anterior := toques_cauda
	toques_cauda = mini(toques_cauda + 1, NIVEIS_RAIVA.size() - 1)
	ultimo_toque_cauda = elapsed
	tranco = minf(tranco + 7.2, 10.0)
	if mode != "cauda":
		enter("cauda")
	var encheu := anterior < toques_cauda and toques_cauda == NIVEIS_RAIVA.size() - 1
	if anterior == 0 or elapsed-last_voice >= 0.36 or encheu:
		var voz := "resmungo" if sound_name == "irritado" and (anterior > 0 or elapsed-last_voice < 0.6) else "irritado"
		sound(voz, -3.0, 1.06 - 0.045 * toques_cauda)

func atualizar_corpo(dt: float) -> void:
	var pausa := elapsed - ultimo_toque_cauda
	var alvo: float = NIVEIS_RAIVA[toques_cauda] if mode == "cauda" else 0.0
	alvo *= 1.0 - smoothstep(JANELA_CAUDA, 3.25, pausa)
	# Pressão contínua. Um toque altera a meta e preserva o impulso do anterior.
	velocidade_volume += (144.0*(alvo-volume_corpo) - 23.0*velocidade_volume)*dt
	volume_corpo = clampf(volume_corpo+velocidade_volume*dt,0.0,1.0)
	rubor = lerpf(rubor, volume_corpo, 1.0-exp(-dt*8.0))
	tranco -= (119.0*impulso_cauda+14.0*tranco)*dt
	impulso_cauda += tranco*dt
	if alvo == 0.0 and rubor < 0.001 and volume_corpo < 0.001:
		volume_corpo = 0.0
		velocidade_volume = 0.0
		rubor = 0.0
	var t := age
	var rir := mode == "riso"
	var forca := 0.0
	var face := 0.0
	var senta := 0.0
	var patas := Vector2.ZERO
	if rir:
		face = smoothstep(0.04,0.55,t)*(1.0-smoothstep(1.70,2.35,t))
		senta = smoothstep(0.03,0.68,t)*(1.0-smoothstep(1.68,2.33,t))
		patas.x = smoothstep(0.12,0.80,t)*(1.0-smoothstep(1.64,2.26,t))
		patas.y = smoothstep(0.18,0.86,t)*(1.0-smoothstep(1.57,2.20,t))
		forca = pulse(t,0.70,0.09)+0.83*pulse(t,0.96,0.10)
		forca += 0.69*pulse(t,1.21,0.088)+0.55*pulse(t,1.46,0.13)
	var seguir := 1.0-exp(-dt*(18.0 if rir else 8.0))
	riso = lerpf(riso,face,seguir)
	sentar = lerpf(sentar,senta,seguir)
	levantar = levantar.lerp(patas,seguir)
	pulsacao = lerpf(pulsacao,forca,seguir)

func fazer_cocegas() -> void:
	if mode == "riso": return
	if elapsed-ultimo_toque_barriga > JANELA_RISO: toques_barriga = 0
	ultimo_toque_barriga = elapsed
	toques_barriga += 1
	if toques_barriga == 3:
		toques_barriga = 0
		enter("riso")
	else:
		enter("risinho")

func zone(pt:Vector2) -> String:
	if pt.x>795 and (pt-Vector2(865,631)).length()<151: return "cauda"
	if ((pt-Vector2(534,461))/Vector2(246,246)).length()<1.02 and pt.y<673: return "carinho"
	if ((pt-Vector2(610,723))/Vector2(219,139)).length()<1.16: return "riso"
	return ""

func press(pt:Vector2):
	unlocked = true
	finger = pt
	last_finger = elapsed
	var start_zone := zone(pt)
	# A mosca tem prioridade inclusive nos trechos próximos ao rosto.
	if mode == "mosca" and pt.distance_to(fly) <= RAIO_MOSCA:
		enter("captura")
		until_fly = randf_range(8.0, 14.0)
		return
	if start_zone == "": return
	if mode == "captura" and age < ENGOLIR + 0.12: return
	if mode == "mosca":
		flee = 0.0
		escape_from = fly
		until_fly = randf_range(3.0, 6.0)
	if start_zone != "riso": toques_barriga = 0
	if start_zone=="cauda":
		incomodar_cauda()
		return
	toques_cauda = 0
	if start_zone=="riso":
		fazer_cocegas()
		return
	if start_zone=="carinho":
		taps = taps+1 if elapsed-last_tap<.57 else 1
		last_tap = elapsed
		if taps>=3:
			if mode!="bravo": enter("bravo")
			return
	if mode!=start_zone or age>.73:
		enter(start_zone)

func drag(pt:Vector2):
	if not unlocked: return
	var dx := pt.x-finger.x
	finger = pt
	last_finger = elapsed
	if pointer!=-1 and zone(pt)=="carinho" and absf(dx)>.5:
		stroke_velocity = clampf(dx*.11,-1.,1.)
		last_stroke = elapsed
		if mode=="livre" or mode=="curioso":
			enter("carinho")

func _input(e):
	if e is InputEventScreenTouch:
		if e.pressed and pointer==-1:
			pointer = e.index
			press(to_local(e.position))
		elif not e.pressed and e.index==pointer:
			pointer = -1
			last_finger = elapsed
	elif e is InputEventScreenDrag and e.index==pointer:
		drag(to_local(e.position))
	elif e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT:
		if e.pressed and pointer==-1:
			pointer = 99
			press(to_local(e.position))
		elif pointer==99 and not e.pressed:
			pointer = -1
			last_finger = elapsed
	elif e is InputEventMouseMotion and (pointer==99 or pointer==-1):
		drag(to_local(e.position))

func pulse(t:float,mid:float,width:float) -> float:
	var d := (t-mid)/width
	return exp(-d*d)

func aim(p:Vector2) -> Vector2:
	var d := p-Vector2(557,470)
	return Vector2(d.x/250.,d.y/236.).limit_length(1.12)

func blink_at(t:float) -> float:
	return smoothstep(0.,.082,t)*(1.-smoothstep(.103,.243,t))

func _process(dt):
	# Subpassos limitam a integração da mola mesmo com quadros perdidos.
	var remain:float = minf(dt,.12)
	while remain>.000001:
		var d := minf(.00833,remain)
		advance(d)
		remain -= d
	upload_pose()
	queue_redraw()
	if debug_web:
		var now := Time.get_ticks_usec()
		worst = maxf(worst,(now-last_us)/1000.)
		last_us = now
		frames+=1
		fps_time+=dt
		if fps_time>=.5:
			JavaScriptBridge.eval("window.meter('%d FPS  ·  %.0f ms')" % [roundi(frames/fps_time),worst])
			fps_time = 0.
			worst = 0.
			frames = 0

func advance(dt:float):
	elapsed+=dt
	phase+=dt*(2.45+.29*sin(elapsed*.64)+.14*sin(elapsed*1.59))
	if flee>=0.:
		flee+=dt
		if flee>.64: flee=-1.
	age+=dt
	atualizar_corpo(dt)
	var t := age
	var prev := t-dt
	var breath := sin(phase)+.16*sin(phase*2.-.8)
	var holding := pointer!=-1
	var look := idle_focus
	var offset := Vector2.ZERO
	var tilt := .019*sin(phase*.49)+.009*cos(elapsed*1.21)
	var sway := Vector2(.058*sin(phase*.68)+.031*sin(elapsed*1.55),4.*sin(phase*.67))
	var body := Vector2(1.45,-2.5)*breath
	var close := 0.
	var lift := .07
	var grin := .0
	var mad := .0
	var gape := .0
	var follow := elapsed-last_finger<1.43 or holding
	lick = 0.
	garganta = move_toward(garganta, 0.0, dt * 6.0)
	rub = lerpf(rub,stroke_velocity if holding and elapsed-last_stroke<.13 else 0.,1.-exp(-dt*9.))
	if follow: look = aim(finger)
	until_look-=dt
	until_blink-=dt
	blink+=dt
	if until_blink<0. and mode!="captura":
		blink = 0.
		until_blink = randf_range(2.3,5.9) if randf()>.13 else .33
	if until_look<0. and not follow:
		idle_focus = Vector2(randf_range(-1.,1.),randf_range(-.83,.62))
		until_look = randf_range(.94,3.85)
		glance = randf_range(-.31,.32)
	match mode:
		"livre":
			if not holding:
				until_idle-=dt
				until_fly-=dt
				if until_fly<0.: enter("mosca")
				elif until_idle<0. and not follow:
					enter("curioso" if randf()<.58 else "sonho")
			lift+=.12*sin(elapsed*1.7)
			grin+=.23*maxf(0.,sin(elapsed*.89))
		"sonho":
			close = pulse(t,.55,.47)
			grin = close*.84
			offset.y = close*9.
			if t>1.55: enter("livre")
		"curioso":
			look = Vector2(-.72,-.74) if t<.56 else Vector2(.55,-.62)
			tilt-=.105*sin(2.15*t)
			lift = .86*pulse(t,.78,.62)
			gape = .18*pulse(t,.72,.23)
			if t>1.56 or follow: enter("livre")
		"carinho":
			var pet := holding and zone(finger)=="carinho"
			var ease := smoothstep(.03,.26,t)
			close = ease
			grin = ease
			tilt-=.083*ease+.046*rub
			offset = Vector2(rub*11.,7.*pulse(t,.08,.08)-13.*ease+3.*sin(t*5.))
			sway.y-=10.*ease
			if pet and elapsed-last_voice>2.4 and abs(rub)>.25: sound("carinho",-5,1.08)
			if t>.93 and not pet:
				idle_focus = Vector2(.05,-.18)
				enter("livre")
		"bravo":
			mad = 1.
			look = Vector2(-.16,.08)
			offset = Vector2(3.*sin(t*28.)*pulse(t,.38,.29),-11.*pulse(t,.18,.15)+8.)
			tilt+=.068
			sway+=Vector2(.24,13.)
			body+=Vector2(3,-3)
			if t>1.27: enter("livre")
		"risinho":
			var impulso := pulse(t,0.23,0.16) + 0.53*pulse(t,0.44,0.11)
			grin = minf(1.0,impulso*1.15)
			gape = impulso*0.38
			close = impulso*0.72
			tilt -= 0.044*impulso
			offset.y = -6.0*impulso
			if t > 0.67: enter("livre")
		"riso":
			grin = minf(1., riso*1.8)
			close = minf(1., riso*2.)
			gape = riso*(0.98-0.27*pulsacao)
			tilt = riso*(-0.036+0.043*sin(8.4*t))
			offset.y = 9.*pulse(t,0.17,0.125) - 9.*riso + 18.*pulsacao
			sway += Vector2(-0.12,7.)*riso + Vector2(.11,-10.)*pulse(t,0.86,0.25)
			if prev<0.49 and t>=0.49: sound("risada",-2,0.94)
			if t > 2.62: enter("livre")
		"cauda":
			var bravo := smoothstep(0.04,0.95,volume_corpo)
			look = Vector2(1.08,0.54).lerp(Vector2(.42,.06),bravo)
			tilt = (1.-bravo)*.076*impulso_cauda + .011*sin(4.3*t)
			offset = Vector2(-6.,-13.)*impulso_cauda
			offset.y += bravo*(3.*sin(7.*t)+2.)
			sway += Vector2(.48,-39.)*impulso_cauda
			lift = 1.62*impulso_cauda*(1.-bravo)
			mad = minf(1., volume_corpo*1.2 + .22*pulse(elapsed-ultimo_toque_cauda,.47,.32))
			if elapsed-ultimo_toque_cauda > 2.0 and volume_corpo < 0.003:
				enter("livre")
		"mosca":
			# Pequenas paradas entre arrancadas para facilitar a mira no celular.
			var etapa := t / 1.72
			var i := floori(etapa) % POUSOS.size()
			var proxima: Vector2 = POUSOS[(i + 1) % POUSOS.size()]
			var trecho := smoothstep(0.51, 1.0, fmod(etapa, 1.0))
			fly = POUSOS[i].lerp(proxima, trecho)
			fly += Vector2(12.0 * sin(t * 4.6 + flight), 10.0 * sin(t * 6.2) + 6.0 * sin(t * 2.1))
			direcao_voo = lerp_angle(direcao_voo, (fly - Vector2(550, 517)).angle() + PI / 2.0, dt * 6.0)
			look = aim(fly)
			if t >= 0.38 and not noticed:
				noticed = true
				if elapsed-last_voice > 1.0: sound("curioso", -7, 1.08)
			lift = 0.6 + 0.27 * sin(t * 3.7)
			tilt += 0.086 * look.x
			offset = look * 10.0
			grin = 0.24 * pulse(fmod(t, 3.44), 1.14, 0.32)
		"captura":
			# Mantém a mosca na posição que o dedo acertou até a língua chegar.
			look = aim(fly)
			lift = 1.0
			tilt += 0.086 * look.x
			offset = look * (10.0 - 15.0 * pulse(t, 0.12, 0.09) + 13.0 * pulse(t, PEGAR, 0.11))
			gape = smoothstep(0.0, LANCAR, t) * (1.0 - smoothstep(RECOLHER, 0.82, t))
			lick = smoothstep(LANCAR, PEGAR, t) * (1.0 - smoothstep(PEGAR + 0.039, RECOLHER, t))
			if prev < LANCAR and t >= LANCAR: sound("lingua", -3.0)
			if prev < PEGAR and t >= PEGAR: sound("captura", 1.5)
			if prev < ENGOLIR and t >= ENGOLIR: sound("engolir", -2.0)
			if t > RECOLHER:
				garganta = pulse(t, ENGOLIR + 0.15, 0.12)
				close = smoothstep(RECOLHER, 0.82, t) * (1.0 - smoothstep(1.35, 1.76, t))
				grin = maxf(close, pulse(t, 1.58, 0.39))
				offset.y -= 14.0 * garganta
				lift = 0.0
				body.x += 3.0 * pulse(t, 1.01, 0.16)
			if prev < SABOREAR and t >= SABOREAR: sound("satisfeito", -4.0)
			if t > 2.17:
				until_blink=randf_range(1.5,3.)
				enter("livre")
	gaze = gaze.lerp(look,1.-exp(-dt*21.))
	var two := look
	if mode=="cauda": two.x -= 0.18 * volume_corpo
	if mode=="livre" and not follow: two.x+=glance
	second = second.lerp(two,1.-exp(-dt*16.))
	offset+=Vector2(gaze.x*6.,gaze.y*4.-breath*3.2)
	tilt+=.031*gaze.x
	var fast := 23. if mode=="riso" else 15.
	speed+=((offset-head)*fast*fast-1.71*fast*speed)*dt
	head+=speed*dt
	spin+=((tilt-turn)*172.-22.*spin)*dt
	turn+=spin*dt
	chest = chest.lerp(body,1.-exp(-15.*dt))
	tail = tail.lerp(sway,1.-exp(-9.*dt))
	shut = lerpf(shut,minf(1.,close),1.-exp(-22.*dt))
	happy = lerpf(happy,grin,1.-exp(-11.*dt))
	frown = lerpf(frown,mad,1.-exp(-13.*dt))
	alert = lerpf(alert,lift,1.-exp(-18.*dt))
	jaw = lerpf(jaw,gape,1.-exp(-27.*dt))
	mouth = ROOT+(Vector2(493.,641.)-ROOT).rotated(turn)+head
	catch_pos = mouth.lerp(fly,lick)

func atualizar_bracos() -> void:
	for i in 2:
		var v := levantar[i]
		var a := Vector2(270,517) if i==0 else Vector2(487,507)
		var b := Vector2(274,598) if i==0 else Vector2(524,603)
		var c := Vector2(263,684) if i==0 else Vector2(490,700)
		# As mãos desenham arcos em profundidade. Os cotovelos abrem antes
		# do pulso e os ombros acompanham a inclinação do tronco.
		a += (Vector2(12,-18) if i==0 else Vector2(31,-60))*sentar
		a += (Vector2(-30,65) if i==0 else Vector2(26,69))*volume_corpo
		b += (Vector2(-29,32) if i==0 else Vector2(44,44))*volume_corpo
		b += (Vector2(-15,1) if i==0 else Vector2(37,-33))*sentar
		b += (Vector2(-33,-2) if i==0 else Vector2(31,-7))*sin(PI*v)
		c = c.lerp(Vector2(297,616) if i==0 else Vector2(492,589),v)
		c += (Vector2(-38,-22) if i==0 else Vector2(39,-25))*sin(PI*v)
		c += (Vector2(5,4) if i==0 else Vector2(-7,5))*pulsacao
		b.y += 6.*pulsacao
		maos[i] = c
		var material := bracos[i]
		material.set_shader_parameter("ombro",a)
		material.set_shader_parameter("cotovelo",b)
		material.set_shader_parameter("pulso",c)
		material.set_shader_parameter("levantar",v)
		material.set_shader_parameter("rubor",rubor)

func upload_pose():
	atualizar_bracos()
	sala.set_shader_parameter("tempo",elapsed)
	sala.set_shader_parameter("maos",levantar)
	sala.set_shader_parameter("sentar",sentar)
	sala.set_shader_parameter("inchar",volume_corpo)
	for parte in torso:
		parte.set_shader_parameter("inchar",volume_corpo)
		parte.set_shader_parameter("rubor",rubor)
		parte.set_shader_parameter("sentar",sentar)
		parte.set_shader_parameter("cauda",tail)
		parte.set_shader_parameter("peito",chest)
		parte.set_shader_parameter("pulso",pulsacao)
		parte.set_shader_parameter("mao_e",maos[0])
		parte.set_shader_parameter("mao_d",maos[1])
	mat.set_shader_parameter("riso",riso)
	mat.set_shader_parameter("pulso",pulsacao)
	mat.set_shader_parameter("inchar",volume_corpo)
	mat.set_shader_parameter("rubor",rubor)
	atualizar_mosca()
	for i in 2:
		leaves[i].material.set_shader_parameter("time",elapsed+i*11.)
	mat.set_shader_parameter("head",head)
	mat.set_shader_parameter("turn",turn)
	mat.set_shader_parameter("gaze",gaze)
	mat.set_shader_parameter("second",second)
	mat.set_shader_parameter("alert",alert)
	mat.set_shader_parameter("frown",frown)
	mat.set_shader_parameter("happy",happy)
	mat.set_shader_parameter("jaw",jaw)
	mat.set_shader_parameter("garganta",garganta)
	mat.set_shader_parameter("lids",Vector2(maxf(shut,blink_at(blink)),maxf(shut,blink_at(blink-.017))))

func _draw():
	for mote in pollen:
		var p := Vector2(mote.x+32.*sin(elapsed*.56+mote.w),wrapf(mote.y-10.*elapsed,-505.,1510.))
		var alpha:float = (.12+.21*sin(mote.w+elapsed*1.38))*smoothstep(340.,530.,p.distance_to(Vector2(593,575)))
		if alpha>.01:
			draw_circle(p,mote.z*2.9,Color(1,.94,.62,alpha*.15),true,-1,true)
			draw_circle(p,mote.z,Color(1,1,.82,alpha),true,-1,true)
	if mode=="captura" and lick>.035: draw_tongue()

func atualizar_mosca():
	inseto.visible = false
	if flee>=0.:
		draw_fly(escape_from+Vector2(-1200. if escape_from.x<555. else 1200.,-390.)*pow(flee/.64,1.5),1.)
	if mode=="mosca":
		draw_fly(fly, 1.0)
	elif mode=="captura":
		if age<PEGAR: draw_fly(fly,1.)
		elif lick>.18: draw_fly(catch_pos,smoothstep(.18,.82,lick))

func draw_tongue():
	var axis := catch_pos-mouth
	var normal := Vector2(axis.y,-axis.x).normalized()
	var points := PackedVector2Array()
	var coords := PackedVector2Array()
	const SPINE = [62,64,69,75,82,90,98,106,114,123,132,140,147,153,159,163,166,168,169,168,163,154,147,142,137,134,130,128,125,124]
	var colors := PackedColorArray()
	var triangles := PackedInt32Array()
	const HEIGHT = [32,33,37,40,44,47,48,49,48,46,44,39,37,33,31,29,27,26,25,25,28,35,39,39,39,38,35,30,22,3]
	for i in 30:
		var u := i/29.
		var width := (11.+6.*pow(1.-u,3.)+8.*pulse(u,.85,.125))*smoothstep(0.,.34,lick)
		var arc := sin(PI*u)*(6.+20.*(1.-lick)+4.*sin(21.*age))*lick
		var shade := .46+.54*smoothstep(0.,.27,u)
		width *= sqrt(maxf(0.002,1.-pow(maxf(0.,(u-.88)/.12),2.)))
		for side in [-1,1]:
			points.append(mouth+axis*u+normal*(arc+side*width))
			coords.append(Vector2(160.+10.*i,SPINE[i]+side*HEIGHT[i]*.93)/TONGUE.get_size())
			colors.append(Color(shade,shade,shade,smoothstep(0.,.11,u)))
		if i>0:
			var k := i*2
			triangles.append_array(PackedInt32Array([k-2,k-1,k,k,k-1,k+1]))
	var surface := []
	surface.resize(Mesh.ARRAY_MAX)
	surface[Mesh.ARRAY_VERTEX]=points
	surface[Mesh.ARRAY_COLOR]=colors
	surface[Mesh.ARRAY_TEX_UV]=coords
	surface[Mesh.ARRAY_INDEX]=triangles
	strip.clear_surfaces()
	strip.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,surface)
	draw_mesh(strip,TONGUE)

func draw_fly(at: Vector2, size: float) -> void:
	inseto.visible = size > 0.01
	inseto.position = at
	var presa := mode == "captura" and age >= PEGAR
	var giro := 0.0 if presa else 0.1*sin(7.4*elapsed)
	inseto.rotation = direcao_voo + giro
	inseto.scale = Vector2.ONE * (112.0 / MOSCA.get_width()) * size
	asas.set_shader_parameter("fase", 0.0 if presa else elapsed*84.0)
	asas.set_shader_parameter("recolher", 1.0 if presa else 0.0)
