extends SceneTree

const G = preload("res://geometria.gd")
const Jogo = preload("res://jogo.gd")
const DT := 1./120
var jogo: Jogo
var vistos := {}
var giros := 0

func _initialize() -> void:
	call_deferred("executar")

func executar() -> void:
	jogo = preload("res://jogo.tscn").instantiate()
	jogo.arquivo = "user://teste_apoio.cfg"
	root.add_child(jogo)
	jogo.set_physics_process(false)
	jogo.som = false
	for fase in G.FASES.size():
		jogo.fase = fase
		jogo.montar()
		vistos.clear()
		if not testar_estados(jogo.vivos):
			push_error("Falha de apoio na fase %d com os aros %s" % [fase+1,jogo.vivos])
			quit(1)
			return
		for sentido in [-1,1]:
			jogo.montar()
			if not conferir_apoio(sentido) or not conferir_saida(sentido):
				push_error("Falha no apoio ou na soltura da chave na fase %d, sentido %d" % [fase+1,sentido])
				quit(1)
				return
	print("OK ",giros," giros com apoio e soltura nos dois sentidos em ",G.FASES.size()," fases")
	quit()

func testar_estados(vivos: String) -> bool:
	if vivos.length()<=1 or vivos in vistos:
		return true
	vistos[vivos] = true
	jogo.vivos = vivos
	jogo.dica()
	for sentido in [-1,1]:
		if not conferir_apoio(sentido):
			return false
		giros += 1
	for id in vivos:
		if is_finite(G.solucao(jogo.fase,id,vivos)) and not testar_estados(vivos.replace(id,"")):
			return false
	return true

func conferir_apoio(sentido: int) -> bool:
	var id := jogo.vivos[0]
	var aro: MeshInstance3D = jogo.aneis[id]
	var alvo := G.ponto(G.casa(id),G.ALVO_CHAVE)
	var limite := G.largura(jogo.fase,id)+Jogo.MARGEM_OLHAL
	jogo.ativo = id
	jogo.dedo = 0
	jogo.girar(sentido*TAU)
	# Medir o olhal no referencial da malha já girada, cujo vão aponta para +X.
	var local := aro.to_local(jogo.chave.global_position)
	if not is_equal_approx(Vector2(local.x,local.y).angle(),sentido*limite):
		return false
	# Deve ser possível inverter imediatamente. A inércia também para no olhal.
	jogo.girar(-sentido*.03)
	if absf(angle_difference(G.ALVO_CHAVE,jogo.angulos[id]))<limite+.02:
		return false
	jogo.dedo = -1
	jogo.velocidade = sentido*5.
	jogo._physics_process(DT)
	return (jogo.etapa=="jogo" and jogo.velocidade==0. and jogo.chave.position.is_equal_approx(alvo)
		and is_equal_approx(angle_difference(jogo.angulos[id],G.ALVO_CHAVE),sentido*limite))

func conferir_saida(sentido: int) -> bool:
	# Isolar a última jogada. O percurso completo testa a remoção dos outros aros.
	var id := jogo.vivos[0]
	jogo.vivos = id
	var aro: MeshInstance3D = jogo.aneis[id]
	var corpo: MeshInstance3D = jogo.chave.get_node("Chave")
	var chave := corpo.mesh.generate_triangle_mesh()
	var faces := aro.mesh.get_faces()
	var inicio := jogo.chave.position
	jogo.ativo = id
	jogo.dedo = -1
	jogo.velocidade = sentido*5.
	for quadro in 10:
		jogo._physics_process(DT)
		if jogo.etapa=="encaixe":
			break
	if jogo.etapa!="encaixe":
		return false
	# Amostrar a passagem da ponta pelo olhal e a subida do aro na cena.
	for quadro in 42:
		jogo._physics_process(DT)
		if jogo.chave.position.y>=inicio.y:
			return false
		var pontos := corpo.global_transform.affine_inverse()*aro.global_transform*faces
		for i in range(0,pontos.size(),3):
			if pontos[i].length()>.54:
				continue
			for j in 3:
				var a := pontos[i+j]
				var b := pontos[i+(j+1)%3]
				if not a.is_equal_approx(b) and not chave.intersect_segment(a,b).is_empty():
					return false
	return (jogo.etapa=="voo" and jogo.vivos.is_empty()
		and jogo.chave.position.is_equal_approx(inicio+Vector3.DOWN*Jogo.QUEDA_CHAVE))
