extends SceneTree

const G = preload("res://geometria.gd")
const Jogo = preload("res://jogo.gd")
const DT := 1./60.
var jogo: Jogo

func _initialize() -> void:
	call_deferred("executar")

func executar() -> void:
	root.size = Vector2i(390,844)
	await process_frame
	jogo = preload("res://jogo.tscn").instantiate()
	jogo.arquivo = "user://teste_gesto.cfg"
	root.add_child(jogo)
	jogo.set_physics_process(false)
	jogo.fase = 0
	jogo.som = false
	for pausa in [0,15]:
		var referencia := -1.
		for hz in [30,60,120]:
			var sobra := deslize(hz,pausa)
			if referencia<0.:
				referencia = sobra
			if absf(sobra-referencia)>.1 or (pausa==0 and (sobra<10. or sobra>13.)) or (pausa>0 and sobra>.1):
				push_error("Deslize inesperado de %.2f graus a %d eventos/s" % [sobra,hz])
				quit(1)
				return
			if not encaixe(hz,pausa):
				push_error("Falha perto do encaixe a %d eventos/s" % hz)
				quit(1)
				return
			print(hz," eventos/s, pausa ",pausa," quadros, deslize %.2f graus, soltou" % sobra)
	if not limites() or not tremor() or not duplo():
		push_error("A assistência interferiu no controle ou ignorou um nó.")
		quit(1)
		return
	print("OK gesto, inércia, tremor, cancelamento, limites, dois nós e par inverso")
	jogo.queue_free()
	await process_frame
	quit()

func pos(a: float,id:="4") -> Vector2:
	return jogo.projetar(G.ponto(G.casa(id),a))

func tocar(a: float,pressionado: bool,cancelado:=false,id:="4") -> void:
	var e := InputEventScreenTouch.new()
	e.position = pos(a,id)
	e.index = 0
	e.pressed = pressionado
	e.canceled = cancelado
	jogo._input(e)

func mover(a: float,id:="4") -> void:
	var e := InputEventScreenDrag.new()
	e.index = 0
	e.position = pos(a,id)
	jogo._input(e)

func passar(quadros: int) -> void:
	for i in quadros:
		jogo._physics_process(DT)

# Uma linha de tempo de 120 instantes por segundo, física fixa a 60 Hz.
func arrastar(hz: int,giro: float,quadros: int) -> void:
	tocar(0.,true)
	for i in range(1,quadros*2+1):
		if (i*hz)%120==0:
			mover(giro*i/(quadros*2))
		if i%2==0:
			passar(1)

func deslize(hz: int,pausa: int) -> float:
	jogo.montar()
	var inicial: float = jogo.angulos["4"]
	arrastar(hz,deg_to_rad(-60.),30)
	var fim: float = jogo.angulos["4"]
	if absf(rad_to_deg(angle_difference(inicial,fim))+60.)>.01:
		return INF
	passar(pausa)
	tocar(deg_to_rad(-60.),false)
	passar(90)
	return rad_to_deg(angle_difference(jogo.angulos["4"],fim))

func ate_alvo() -> float:
	return angle_difference(jogo.angulos["4"],G.solucao(0,"4","14"))

func encaixe(hz: int,pausa: int) -> bool:
	jogo.montar()
	var giro := ate_alvo()-deg_to_rad(14.)
	arrastar(hz,giro,60)
	passar(pausa)
	if jogo.vivos!="14" or absf(rad_to_deg(ate_alvo())-14.)>.01:
		return false
	tocar(giro,false)
	passar(8)
	return jogo.vivos=="1" and jogo.etapa=="voo"

func limites() -> bool:
	for caso in ["longe","cancelar","voltar","interromper","toque"]:
		jogo.montar()
		var giro := ate_alvo()-deg_to_rad(16. if caso=="longe" else 12.)
		arrastar(60,giro,60)
		if caso=="voltar":
			giro -= deg_to_rad(1.)
			for i in range(4,-1,-1):
				mover(giro+deg_to_rad(.2*i))
		passar(15)
		tocar(giro,false,caso in ["cancelar","toque"])
		if caso=="interromper":
			passar(2)
			jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_OUT)
			jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_IN)
		if caso=="toque":
			tocar(0.,true)
			tocar(0.,false)
		var antes: float = jogo.angulos["4"]
		passar(30)
		if jogo.vivos!="14" or not is_equal_approx(antes,jogo.angulos["4"]):
			return false
	return true

func tremor() -> bool:
	for hz in [30,60,120]:
		jogo.montar()
		var giro := ate_alvo()-deg_to_rad(12.)
		arrastar(hz,giro,60)
		mover(giro-deg_to_rad(.25))
		passar(15)
		tocar(giro-deg_to_rad(.25),false)
		passar(8)
		if jogo.vivos!="1":
			return false
		jogo.montar()
		arrastar(hz,deg_to_rad(-60.),30)
		mover(deg_to_rad(-59.75))
		tocar(deg_to_rad(-59.75),false)
		var fim: float = jogo.angulos["4"]
		passar(90)
		if rad_to_deg(angle_difference(jogo.angulos["4"],fim))<7.:
			return false
	return true

func duplo() -> bool:
	jogo.fase = 6
	jogo.montar()
	var id := "7"
	var centro := G.solucao(jogo.fase,id,jogo.vivos)
	if G.alvos(id,jogo.vivos).size()!=2:
		return false
	for sentido in [-1,1]:
		var a: float = centro-sentido*deg_to_rad(9.)
		var falta := G.falta(jogo.fase,id,jogo.vivos,a,sentido)
		if falta>Jogo.AJUDA_MAXIMA or G.cabe(jogo.fase,id,jogo.vivos,a):
			return false
		if not G.cabe(jogo.fase,id,jogo.vivos,a+sentido*falta):
			return false
		if is_finite(G.falta(1,"4","147",0.,sentido)) or is_finite(G.falta(0,"1","14",0.,sentido)):
			return false
	return soltar_duplo(6,"7","7") and soltar_duplo(11,"8","5")

func soltar_duplo(fase: int,alvo: String,controle: String) -> bool:
	jogo.fase = fase
	jogo.montar()
	var centro := G.solucao(fase,alvo,jogo.vivos)
	jogo.orientar(alvo,centro-deg_to_rad(12.))
	var a: float = jogo.angulos[controle]+PI
	for i in 24:
		tocar(a,true,false,controle)
		if jogo.ativo==controle:
			break
		tocar(a,false,true,controle)
		a += TAU/24.
	if jogo.ativo!=controle:
		return false
	a += deg_to_rad(3. if controle==alvo else -3.)
	mover(a,controle)
	passar(15)
	if absf(rad_to_deg(angle_difference(jogo.angulos[alvo],centro))-9.)>.01:
		return false
	tocar(a,false,false,controle)
	passar(8)
	return jogo.etapa=="voo" and alvo not in jogo.vivos and jogo.reflexos.size()==2
