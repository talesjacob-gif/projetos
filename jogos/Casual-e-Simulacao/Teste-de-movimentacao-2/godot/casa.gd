extends Node2D

# Unidades da pintura aprovada. A origem vertical fica 510 px abaixo do topo.
const POSE = preload("res://art/casa.png")
const TONGUE = preload("res://art/lingua.png")
const MOSCA := preload("res://art/mosca.svg")
const ASA := preload("res://art/asa_mosca.svg")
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
const RISADA = preload("res://art/alegria.png")
const IRRITADO = preload("res://art/raiva.png")
const RIG = preload("res://rosto.gdshader")
const ROOT = Vector2(550,605)
const SOUNDS = ["curioso","carinho","satisfeito","cocegas","risada","susto","irritado","resmungo","lingua","captura","engolir"]
# No primeiro aviso, reage sem inchar. A insistência enche as bochechas em etapas.
const JANELA_CAUDA := 1.25
const NIVEIS_RAIVA := [0.0, 0.0, 0.28, 0.64, 1.0]
const TEMPO_ESVAZIAR := 1.65
var toques_cauda := 0
var ultimo_toque_cauda := -10.0
var volume_corpo := 0.0
var rubor := 0.0
var impulso_cauda := 0.0
var canvas := MeshInstance2D.new()
var malhas: Array[ArrayMesh] = []
# Um único curso de movimento permite trocar de reação passando pela postura neutra.
var gesto := 0.0
var batida := 0.0
var desenho := -1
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

func _ready():
	for pontos in [Poses.RISO, Poses.RAIVA]:
		malhas.append(Poses.malha(pontos, false))
		malhas.append(Poses.malha(pontos, true))
	mat.shader = RIG
	mat.set_shader_parameter("pintura",POSE)
	mat.set_shader_parameter("antebracos", preload("res://art/antebracos.svg"))
	mat.set_shader_parameter("limite_patas",preload("res://art/limite_patas.svg"))
	mat.set_shader_parameter("alegria",RISADA)
	mat.set_shader_parameter("pele",preload("res://art/palpebra-fechada.png"))
	mat.set_shader_parameter("iris",preload("res://art/iris.png"))
	canvas.material = mat
	canvas.show_behind_parent = true
	add_child(canvas)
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
		"riso": sound("cocegas",-5)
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
	# A mola da cauda continua de onde estava mesmo durante uma rajada.
	impulso_cauda = 1.0
	if mode != "cauda":
		enter("cauda")
	var encheu := anterior < toques_cauda and toques_cauda == NIVEIS_RAIVA.size() - 1
	if anterior == 0 or elapsed-last_voice >= 0.36 or encheu:
		var voz := "resmungo" if sound_name == "irritado" and (anterior > 0 or elapsed-last_voice < 0.6) else "irritado"
		sound(voz, -3.0, 1.06 - 0.045 * toques_cauda)

func atualizar_raiva(dt:float) -> void:
	var pausa := elapsed - ultimo_toque_cauda
	var alvo:float = NIVEIS_RAIVA[toques_cauda]
	if mode != "cauda":
		alvo = 0.0
	else:
		alvo *= 1.0 - smoothstep(JANELA_CAUDA, JANELA_CAUDA + TEMPO_ESVAZIAR, pausa)
	impulso_cauda = move_toward(impulso_cauda, 0.0, dt / 0.56)
	volume_corpo = lerpf(volume_corpo, alvo, 1.0 - exp(-dt * 5.5))
	rubor = lerpf(rubor, volume_corpo, 1.0 - exp(-dt * 8.0))
	if alvo == 0.0 and rubor < 0.002 and volume_corpo < 0.002:
		volume_corpo = 0.0
		rubor = 0.0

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
	if start_zone=="cauda":
		incomodar_cauda()
		return
	toques_cauda = 0
	if start_zone=="carinho":
		taps = taps+1 if elapsed-last_tap<.57 else 1
		last_tap = elapsed
		if taps>=3:
			if mode!="bravo": enter("bravo")
			return
	if mode == "riso" and start_zone == "riso" and age < 1.4: return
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
	atualizar_raiva(dt)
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
		"riso":
			var surprise := pulse(t, 0.09, 0.085)
			var laugh := smoothstep(0.08, 0.26, t) * (1.0 - smoothstep(1.44, 1.73, t))
			# Três impulsos diferentes de gargalhada e uma última expiração.
			batida = pulse(t, 0.46, 0.085) + 0.88 * pulse(t, 0.72, 0.09)
			batida += 0.72 * pulse(t, 0.98, 0.092) + 0.45 * pulse(t, 1.26, 0.105)
			lift = 1.16 * surprise
			close = minf(laugh * 1.55, 1.0)
			grin = laugh
			gape = 0.33 * surprise + 0.87 * laugh
			offset.y = -11.0 * surprise + (17.0 * batida - 8.0) * laugh
			tilt -= 0.056 * sin(t * 8.0) * laugh
			body += Vector2(-3.0, 7.0) * laugh * batida
			sway += Vector2(0.13, -9.0) * laugh
			if prev < 0.30 and t >= 0.30: sound("risada", -4)
			if t > 1.80:
				if holding and zone(finger) == "riso": enter("riso")
				else: enter("livre")
		"cauda":
			var pausa := elapsed - ultimo_toque_cauda
			var protesto := sin(PI * impulso_cauda)
			var bravo := smoothstep(0.05, 0.84, volume_corpo)
			look = Vector2(1.08,0.58).lerp(Vector2(0.18,0.03), bravo)
			tilt += 0.052 * pulse(t,0.61,0.49) * (1.0 - bravo)
			offset += Vector2(-6.,-9.) * protesto
			offset.y += 8.0 * bravo + 2.4 * sin(t * 17.) * bravo
			sway += Vector2(0.16,-14.) * protesto + Vector2(-0.065,6.) * pulse(pausa,0.63,0.13)
			lift = 0.58 * protesto * (1.0 - bravo)
			gape = 0.14 * pulse(t,0.14,0.1) * (1.0 - bravo)
			mad = maxf(0.58 * pulse(pausa,0.56,0.46), bravo)
			if pausa > 1.62 and volume_corpo < 0.015:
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
	# A virada é rápida, o ganho de volume e cor continua depois dela.
	var giro := 0.21 * smoothstep(0.0, 0.39, volume_corpo)
	giro += 0.57 * smoothstep(0.38, 0.61, volume_corpo) + 0.22 * smoothstep(0.60, 0.98, volume_corpo)
	var destino := -giro if mode == "cauda" else 0.0
	if mode == "riso":
		destino = smoothstep(0.08, 0.48, t) * (1.0 - smoothstep(1.31, 1.74, t))
	else:
		batida = move_toward(batida, 0.0, dt * 7.0)
	gesto = move_toward(gesto, destino, dt * (5.65 if mode != "cauda" else 6.95))
	gaze = gaze.lerp(look,1.-exp(-dt*21.))
	var two := look
	if mode=="cauda": two.x -= 0.44 * volume_corpo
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

func upload_pose():
	# Cada quadro usa uma só pintura, inclusive nos trechos de passagem.
	var curso := absf(gesto)
	var volta := curso >= 0.5
	var indice := (2 if gesto < 0.0 else 0) + int(volta)
	if desenho != indice:
		desenho = indice
		canvas.mesh = malhas[desenho]
		canvas.texture = IRRITADO if desenho == 3 else (RISADA if desenho == 1 else POSE)
		mat.set_shader_parameter("desenho", desenho)
	mat.set_shader_parameter("passo", 1.0 - curso if volta else curso)
	mat.set_shader_parameter("batida", batida)
	for i in 2:
		leaves[i].material.set_shader_parameter("time",elapsed+i*11.)
	mat.set_shader_parameter("clock_time",elapsed)
	mat.set_shader_parameter("head",head)
	mat.set_shader_parameter("turn",turn)
	mat.set_shader_parameter("tail",tail)
	mat.set_shader_parameter("volume_corpo",volume_corpo)
	var cor := lerpf(rubor, volume_corpo, 0.70)
	mat.set_shader_parameter("rubor", cor if desenho == 3 else minf(0.75, cor * 1.36))
	mat.set_shader_parameter("chest",chest)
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
	if flee>=0.:
		draw_fly(escape_from+Vector2(-1200. if escape_from.x<555. else 1200.,-390.)*pow(flee/.64,1.5),1.)
	if mode=="mosca":
		draw_fly(fly, 1.0)
	elif mode=="captura":
		if lick>.035: draw_tongue()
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
	var presa := mode == "captura" and age >= PEGAR
	var angulo := direcao_voo + (0.0 if presa else 0.18 * sin(elapsed * 7.0))
	var escala := Vector2.ONE * size * 1.13
	draw_set_transform(at, angulo, escala)
	draw_texture_rect(MOSCA, Rect2(-36, -38, 72, 76), false)
	for lado in [-1, 1]:
		var pivo := at + Vector2(7 * lado, 1).rotated(angulo) * escala
		var abertura := 0.23 if presa else 0.97 + 0.36 * sin(elapsed * 72.0)
		draw_set_transform(pivo, angulo + lado * abertura, escala)
		draw_texture_rect(ASA, Rect2(-11, -48, 22, 48), false)
	draw_set_transform(Vector2.ZERO)
