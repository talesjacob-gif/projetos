extends Node3D
const G = preload("res://geometria.gd")
const P = preload("res://pecas.gd")
const Tela = preload("res://tela.gd")
const MUSICA = preload("res://s0.mp3")
const SONS := [MUSICA,preload("res://s1.mp3"),preload("res://s2.mp3"),preload("res://s6.mp3"),preload("res://s4.mp3"),preload("res://s5.mp3")]
var arquivo := "user://molho.cfg"
const DICA := 30.
const FREIO := 10.
const JANELA := .10
const VELOCIDADE_MAXIMA := 5.
const AJUDA_MAXIMA := deg_to_rad(8.)
const TEMPO_AJUDA := .10
const REPETIR_MAO := 3.
const TEMPO_BATIDA := .38
const GESTO_MINIMO := deg_to_rad(2.)
const TOLERANCIA_RECUO := deg_to_rad(.65)
const BALANCO_MAXIMO := .085
const MARGEM_OLHAL := .15
const TEMPO_ENCAIXE := .10
const TEMPO_QUEDA := .33
const QUEDA_CHAVE := .24
const PONTOS_METAL := 4000000.
var fase := 0
var vivos := ""
var angulos := {}
var aneis := {}
var formas := {}
var chave: Node3D
var camera := Camera3D.new()
var mesa := Node3D.new()
var metal := SubViewport.new()
var vitrine := TextureRect.new()
var tela := Tela.new()
var fundo := Tela.new()
var audio: Array[AudioStreamPlayer] = []
var som := true
var iniciado := false
var dedo := -1
var ativo := ""
var anterior := 0.
var velocidade := 0.
var amostras: Array[Vector2] = []
var passo_quadro := 0.
var trajeto := 0.
var recuo := 0.
var ajuste := 0.
var tempo_ajuste := 0.
var batida := 0.
var reflexos: Array[Vector2] = []
var tempo := 0.
var parado := 0.
var balanco := 0.
var etapa := "jogo"
var espera := 0.
var alvo := ""
var ensinando := true
var queda := Vector3.ZERO
var unidade := 1.
var pausa := false
var chegou := {}
var saida: Node3D
var origem: Vector3

func _ready() -> void:
	# O metal é desenhado numa imagem própria, transparente, e colado entre o fundo e os botões.
	# Assim ele não depende de misturar 3D, fundo 2D e MSAA na mesma tela do navegador.
	metal.transparent_bg = true
	metal.msaa_3d = Viewport.MSAA_DISABLED
	metal.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(metal)
	metal.add_child(camera)
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.keep_aspect = Camera3D.KEEP_WIDTH
	camera.position.z = 15
	camera.make_current()
	metal.add_child(mesa)
	var meio := CanvasLayer.new()
	meio.layer = 0
	add_child(meio)
	var mistura := CanvasItemMaterial.new()
	mistura.blend_mode = CanvasItemMaterial.BLEND_MODE_PREMULT_ALPHA
	vitrine.material = mistura
	vitrine.texture = metal.get_texture()
	vitrine.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	vitrine.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	vitrine.mouse_filter = Control.MOUSE_FILTER_IGNORE
	meio.add_child(vitrine)
	ajustar_metal()
	get_viewport().size_changed.connect(ajustar_metal)
	for camada in [fundo,tela]:
		var plano := CanvasLayer.new()
		plano.layer = -2 if camada==fundo else 2
		add_child(plano)
		camada.jogo = self
		plano.add_child(camada)
	for i in SONS.size():
		var a := AudioStreamPlayer.new()
		add_child(a)
		a.stream = SONS[i]
		a.volume_db = [-15,-4,-3,-18,4,-2][i]
		if i in [0,3]:
			a.stream.loop = true
		if i==2:
			a.max_polyphony = 4
		audio.append(a)
	var cfg := ConfigFile.new()
	if cfg.load(arquivo)==OK:
		fase = clampi(cfg.get_value("jogo","fase",0),0,12)
		som = cfg.get_value("jogo","som",true)
	get_viewport().size_changed.connect(enquadrar)
	for corte in [G.MEIA,1.15]:
		formas[corte] = P.arco(1,G.TUBO,corte)
	montar()

# Desenha com até o dobro dos pontos da tela, para a borda dos anéis ficar lisa.
func ajustar_metal() -> void:
	var pontos := Vector2(get_window().size).max(Vector2.ONE)
	var escala := clampf(sqrt(PONTOS_METAL/(pontos.x*pontos.y)),.5,2.)
	metal.size = Vector2i((pontos*escala).round()).maxi(2)
	vitrine.position = Vector2.ZERO
	vitrine.size = get_viewport().get_visible_rect().size

func salvar() -> void:
	var cfg := ConfigFile.new()
	cfg.set_value("jogo","fase",fase)
	cfg.set_value("jogo","som",som)
	cfg.save(arquivo)

func tocar(i: int,tom:=1.) -> void:
	if iniciado and som:
		audio[i].pitch_scale = tom
		audio[i].play()

func montar() -> void:
	for n in mesa.get_children():
		mesa.remove_child(n)
		n.queue_free()
	aneis.clear()
	angulos.clear()
	chegou.clear()
	vivos = ""
	cancelar_giro()
	reflexos.clear()
	balanco = 0
	parado = 0
	espera = 0
	ensinando = fase==0
	audio[3].stop()
	if fase==12:
		etapa = "jardim"
		return
	etapa = "jogo"
	vivos = G.FASES[fase][0]
	for id in vivos:
		var p := G.casa(id)
		var c: Color = P.CORES[int(id)]
		if id==vivos[0]:
			c = P.OURO
		var obj := P.parte(mesa,formas[G.largura(fase,id)],P.material(c),G.centro(p))
		aneis[id] = obj
		orientar(id,G.inicio(fase,id,vivos))
	chave = P.chave(mesa)
	chave.position = G.ponto(G.casa(vivos[0]),G.ALVO_CHAVE)
	chave.basis = G.base(G.casa(vivos[0]))
	enquadrar()
	dica()

func enquadrar() -> void:
	if vivos.is_empty() or fase==12:
		return
	var area := Rect2(Vector2(chave.position.x,chave.position.y-1.87),Vector2.ZERO)
	for id in aneis:
		var v: Vector3 = aneis[id].position
		area = area.expand(Vector2(v.x,v.y)-Vector2.ONE*1.12)
		area = area.expand(Vector2(v.x,v.y)+Vector2.ONE*1.12)
	var tam := get_viewport().get_visible_rect().size
	unidade = minf(.9*tam.x/area.size.x,.685*tam.y/area.size.y)
	camera.size = tam.x/unidade
	camera.position = Vector3(area.get_center().x,area.get_center().y+.012*tam.y/unidade,15)

func projetar(v: Vector3) -> Vector2:
	var d := v-camera.position
	return get_viewport().get_visible_rect().size*.5+Vector2(d.x,-d.y)*unidade

func orientar(id: String,a: float) -> void:
	angulos[id] = wrapf(a,-PI,PI)
	aneis[id].basis = G.base(G.casa(id))*Basis(Vector3.BACK,a)

func par(id: String) -> String:
	var pares: String = G.FASES[fase][2]
	var i := pares.find(id)
	if i<0 or id=="":
		return ""
	var outro := pares[i^1]
	return outro if outro in vivos else ""

func dica() -> void:
	alvo = ""
	for id in vivos:
		if is_finite(G.solucao(fase,id,vivos)):
			alvo = id
			break

func local(id: String,pos: Vector2) -> Vector2:
	var v := (pos-projetar(aneis[id].position))*Vector2(1,-1)/unidade
	var b := G.base(G.casa(id))
	return Transform2D(Vector2(b.x.x,b.x.y),Vector2(b.y.x,b.y.y),Vector2.ZERO).affine_inverse()*v

func frear() -> void:
	amostras.clear()
	passo_quadro = 0.
	trajeto = 0.
	recuo = 0.
	velocidade = 0.
	ajuste = 0.
	audio[3].stop()

func cancelar_giro() -> void:
	ativo = ""
	dedo = -1
	batida = 0.
	frear()

func mostrar_mao() -> bool:
	return fase==0 and vivos==G.FASES[0][0] and ativo=="" and (ensinando or parado>REPETIR_MAO)

# Somar os movimentos do dedo entre dois passos da física. A mesma janela
# em segundos vale para eventos agrupados, dedo parado e telas rápidas.
func medir_velocidade(dt: float) -> void:
	amostras.append(Vector2(dt,passo_quadro))
	passo_quadro = 0.
	var tempo_restante := JANELA
	var giro := 0.
	for i in range(amostras.size()-1,-1,-1):
		var amostra := amostras[i]
		if tempo_restante<=.000001:
			amostras = amostras.slice(i+1)
			break
		giro += amostra.y*minf(1.,tempo_restante/amostra.x)
		tempo_restante -= amostra.x
	velocidade = clampf(giro/JANELA,-VELOCIDADE_MAXIMA,VELOCIDADE_MAXIMA)

func terminar_gesto() -> void:
	dedo = -1
	if absf(trajeto)<GESTO_MINIMO:
		return
	var sentido := signf(trajeto)
	var falta := G.falta(fase,ativo,vivos,angulos[ativo],sentido)
	var outro := par(ativo)
	if outro!="":
		falta = minf(falta,G.falta(fase,outro,vivos,angulos[outro],-sentido))
	if falta<=AJUDA_MAXIMA:
		frear()
		ajuste = falta*sentido
		tempo_ajuste = 0.

func _input(e: InputEvent) -> void:
	if pausa:
		return
	if e is InputEventScreenTouch:
		if not e.pressed:
			if dedo==e.index:
				if e.canceled:
					cancelar_giro()
				else:
					terminar_gesto()
			return
		if dedo!=-1:
			return
		iniciado = true
		var tam := get_viewport().get_visible_rect().size
		if e.position.distance_to(Vector2(tam.x-53,84))<41:
			som = not som
			if not som:
				for a in audio:
					a.stop()
			else:
				tocar(1)
			salvar()
		if som and not audio[0].playing:
			tocar(0)
		if e.position.distance_to(Vector2(53,84))<41:
			if fase==12:
				fase = 0
			montar()
			salvar()
			tocar(1)
			return
		if etapa!="jogo":
			return
		cancelar_giro()
		var melhor := maxf(31/unidade,.26)
		for id in vivos:
			var v := local(id,e.position)
			var d := absf(v.length()-1)
			if absf(angle_difference(v.angle(),angulos[id]))<G.largura(fase,id)-.08:
				d += .22
			d -= .055*G.ponto(G.casa(id),v.angle()).z
			if d<melhor:
				ativo = id
				melhor = d
		if ativo!="":
			dedo = e.index
			anterior = local(ativo,e.position).angle()
			parado = 0
	elif e is InputEventScreenDrag and dedo==e.index and ativo!="" and etapa=="jogo":
		var v := local(ativo,e.position)
		if v.length()<.2:
			return
		var passo := angle_difference(anterior,v.angle())
		anterior = v.angle()
		# A peça segue até o menor recuo. Só inverter a intenção quando o
		# recuo acumulado ultrapassar a oscilação esperada ao tirar o dedo.
		recuo = maxf(0.,recuo-passo*signf(trajeto))
		if recuo>=TOLERANCIA_RECUO:
			var volta := -signf(trajeto)*recuo
			frear()
			trajeto = volta
			passo_quadro = volta
		else:
			passo_quadro += passo
			trajeto += passo
		girar(passo)

func girar(passo: float) -> void:
	ensinando = false
	parado = 0
	var outro := par(ativo)
	var suporte := vivos[0]
	var encostou := false
	if suporte==ativo or suporte==outro:
		# O ângulo começa no olhal. Limitar o gesto inteiro antes de dar a volta
		# impede que um arraste rápido ou a inércia pulem de uma ponta à outra.
		var sentido := 1 if suporte==ativo else -1
		var inicio := fposmod(angulos[suporte]-G.ALVO_CHAVE,TAU)
		var destino := inicio+sentido*passo
		var limite := G.largura(fase,suporte)
		if vivos.length()>1:
			limite += MARGEM_OLHAL
		if destino<=limite or destino>=TAU-limite:
			passo = (clampf(destino,limite,TAU-limite)-inicio)*sentido
			encostou = true
	balanco = clampf(balanco+passo*.14,-BALANCO_MAXIMO,BALANCO_MAXIMO)
	var n := maxi(1,ceili(absf(passo)/.055))
	for i in n:
		orientar(ativo,angulos[ativo]+passo/n)
		if outro!="":
			orientar(outro,angulos[outro]-passo/n)
		for id in [ativo,outro]:
			if id=="":
				continue
			for a in G.alvos(id,vivos):
				var k: String = id+str(a)
				var perto := absf(angle_difference(angulos[id],a))<G.largura(fase,id)-G.FOLGA
				if perto and not chegou.get(k,false):
					tocar(1)
				chegou[k] = perto
			if G.cabe(fase,id,vivos,angulos[id]):
				soltar(id)
				return

	if encostou:
		frear()
		if vivos.length()>1:
			if absf(passo)>.00001 and batida<=0.:
				tocar(1,.55)
				batida = TEMPO_BATIDA
		else:
			# Só o último aro pode passar pelo olhal. O movimento termina sozinho.
			etapa = "encaixe"
			espera = 0.
			queda = chave.position
			ativo = ""
			dedo = -1

func soltar(id: String) -> void:
	reflexos.clear()
	for a in G.alvos(id,vivos):
		reflexos.append(projetar(G.ponto(G.casa(id),a)))
	etapa = "voo"
	espera = 0
	cancelar_giro()
	saida = aneis[id]
	origem = saida.position
	vivos = vivos.replace(id,"")
	tocar(2,pow(2.,(G.FASES[fase][0].length()-vivos.length()-1)/12.))

func _notification(what: int) -> void:
	if what in [NOTIFICATION_APPLICATION_FOCUS_OUT,NOTIFICATION_APPLICATION_FOCUS_IN] and is_node_ready():
		pausa = what==NOTIFICATION_APPLICATION_FOCUS_OUT
		cancelar_giro()
		for a in audio:
			a.stream_paused = pausa

func _physics_process(dt: float) -> void:
	if pausa:
		return
	tempo += dt
	espera += dt
	parado += dt
	if etapa=="jogo":
		batida = maxf(0.,batida-dt)
		if dedo!=-1 or passo_quadro!=0.:
			medir_velocidade(dt)
		if ajuste!=0.:
			var antes := smoothstep(0.,TEMPO_AJUDA,tempo_ajuste)
			tempo_ajuste += dt
			var depois := smoothstep(0.,TEMPO_AJUDA,tempo_ajuste)
			girar(ajuste*(depois-antes))
			if depois>=1.:
				ajuste = 0.
		elif ativo!="" and dedo==-1:
			if absf(velocidade)>.06:
				var fator := exp(-FREIO*dt)
				girar(velocidade*(1.-fator)/FREIO)
				velocidade *= fator
			else:
				ativo = ""
		if ativo!="" and absf(velocidade)>.15:
			if not audio[3].playing:
				tocar(3)
			audio[3].pitch_scale = .65+.2*absf(velocidade)
			audio[3].volume_db = -20+2*absf(velocidade)
		else:
			audio[3].stop()
		balanco *= exp(-3*dt)
		chave.basis = G.base(G.casa(vivos[0]))*Basis(Vector3.BACK,balanco)
		for id in vivos:
			var brilho := .0
			if id==ativo or (ativo!="" and par(ativo)==id):
				brilho = .34
			if (parado>DICA or batida>0.) and id==alvo:
				brilho = .34+.24*sin(tempo*4)
			aneis[id].material_override.set_shader_parameter("luz",brilho)
	elif etapa=="encaixe":
		var id := vivos[0]
		var lado := signf(angle_difference(G.ALVO_CHAVE,angulos[id]))
		var restante := 1.-minf(1.,espera/TEMPO_ENCAIXE)
		orientar(id,G.ALVO_CHAVE+lado*G.largura(fase,id)*restante)
		cair(minf(espera,TEMPO_ENCAIXE))
		if restante==0.:
			tocar(1)
			soltar(id)
	elif etapa=="voo":
		if vivos.is_empty():
			var tempo_queda := espera+TEMPO_ENCAIXE
			cair(tempo_queda)
			if tempo_queda>=TEMPO_QUEDA and tempo_queda-dt<TEMPO_QUEDA:
				tocar(4)
		# Primeiro levanta além do volume dos elos, depois desliza para fora.
		saida.position = origem+Vector3(0,pow(maxf(0.,espera-.17)*3,2)*camera.size*2,minf(1.4,espera*9))
		if espera>.56:
			saida.visible = false
			if vivos=="":
				etapa = "repouso"
				espera = 0
			else:
				etapa = "jogo"
				dica()
				for id in vivos:
					if G.cabe(fase,id,vivos,angulos[id]):
						soltar(id)
						break
	elif etapa=="repouso":
		if espera>.68-TEMPO_ENCAIXE:
			if fase%4==3:
				etapa = "porta"
				espera = 0
				queda = chave.position
			else:
				avancar()
	elif etapa=="porta":
		var t := smoothstep(.15,1.15,espera)
		chave.position = queda.lerp(Vector3(camera.position.x,camera.position.y+1.7,2),t)
		chave.basis = G.base(G.casa(G.FASES[fase][0][0])).slerp(Basis.IDENTITY,t)*Basis(Vector3.UP,smoothstep(1.15,1.7,espera)*PI)
		if espera>=1.15 and espera-dt<1.15:
			tocar(5)
		chave.visible = espera<1.82
		if espera>3.6:
			avancar()
	fundo.queue_redraw()
	tela.queue_redraw()

func cair(tempo_queda: float) -> void:
	var t := minf(1.,tempo_queda/TEMPO_QUEDA)
	chave.position = queda + Vector3.DOWN*QUEDA_CHAVE*t*t

func avancar() -> void:
	fase += 1
	salvar()
	montar()
