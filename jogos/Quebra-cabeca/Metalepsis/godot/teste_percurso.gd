extends SceneTree
## Joga por toques simulados, do despertar ao fim, com o relógio acelerado e um arquivo de progresso separado.
## Uso: godot --headless -s teste_percurso.gd -- resposta | recusa | calado | insistente | pausa | reabrir | atrasado

const VELOZ := 6.0
var jogo: Node2D
var falhas := 0
var roteiro := "resposta"


func _initialize() -> void:
	for a in OS.get_cmdline_user_args():
		roteiro = a
	Engine.time_scale = VELOZ
	Engine.max_physics_steps_per_frame = 60
	_jogar()


func confere(certo: bool, o_que: String) -> void:
	print(("ok     " if certo else "FALHOU ") + o_que)
	if not certo:
		falhas += 1


func espera(s: float) -> void:
	await create_timer(s, true).timeout


func ate(condicao: Callable, limite: float) -> bool:
	var fim: float = jogo.relogio + limite
	while not condicao.call():
		if jogo.relogio > fim:
			return false
		await process_frame
	return true


func toque(p: Vector2, desce: bool, cancela: bool = false) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = p * 2.0 + jogo.raiz.position
	e.pressed = desce
	e.canceled = cancela
	jogo._input(e)


func tocar(p: Vector2) -> void:
	toque(p, true)
	await process_frame
	toque(p, false)
	await process_frame


func arrastar(de: Vector2, para: Vector2, solta: bool = true) -> void:
	toque(de, true)
	for i in range(1, 7):
		var e := InputEventScreenDrag.new()
		e.index = 0
		e.position = de.lerp(para, i / 6.0) * 2.0 + jogo.raiz.position
		jogo._input(e)
		await process_frame
	if solta:
		toque(para, false)
	await espera(0.3)


## Espera a peça passar onde o dedo alcança. A esteira para enquanto ela é segurada.
func achar(id: int) -> bool:
	return await ate(func() -> bool: return jogo.sala.pecas[id].x > 40.0 and jogo.sala.pecas[id].x < 230.0, 20.0)


func por(id: int, encaixe: int) -> void:
	await achar(id)
	await arrastar(jogo.sala.pecas[id], Sala.ENCAIXES[encaixe] + Vector2(0, 12))


## Do encaixe para a esteira.
func tirar(id: int) -> void:
	await arrastar(jogo.sala.pecas[id], Vector2(jogo.sala.pecas[id].x, Sala.ESTEIRA_Y + 12))


func mandar_papel() -> void:
	await arrastar(Sala.MAQUINA + Vector2(0, 8), Vector2(200, Sala.ESTEIRA_Y + 12))


## Espera um papel de outra sala passar, lê e fecha.
func ler_papel(limite: float = 40.0) -> Dictionary:
	var achado: Array[int] = [-1]
	await ate(func() -> bool:
		for k in jogo.esteira.itens.size():
			var i: Dictionary = jogo.esteira.itens[k]
			if i.tipo == "bilhete" and not i.meu and i.espera <= 0.0 and i.x > 40.0 and i.x < 220.0:
				achado[0] = k
		return achado[0] >= 0, limite)
	if achado[0] < 0:
		return {}
	var item: Dictionary = jogo.esteira.itens[achado[0]]
	await tocar(Vector2(item.x, Sala.ESTEIRA_Y))
	await espera(0.4)
	await tocar(Vector2(135, 420))
	return item.linha


func puxar() -> void:
	await ate(func() -> bool: return not jogo.executando and not jogo.bloqueado, 12.0)
	await tocar(Sala.ALAVANCA)
	await ate(func() -> bool: return not jogo.executando and not jogo.bloqueado, 14.0)


func abrir() -> void:
	jogo = (load("res://jogo.tscn") as PackedScene).instantiate()
	jogo.arquivo = "user://teste_%s.cfg" % roteiro
	root.add_child(jogo)
	await process_frame


func ate_a_quarta() -> void:
	await tocar(Vector2(135, 300))
	confere(await ate(func() -> bool: return jogo.fase == 2, 40.0), "desperta e chega à sala")
	await arrastar(jogo.sala.lampiao, Vector2(60, 230))
	await espera(1.5)
	confere(is_equal_approx(jogo.sala.lampiao.y, Sala.TRILHO_Y + Sala.PENDURADO), "o lampião fica pendurado no trilho")
	await achar(1)
	jogo.sala.pessoa.position.x = jogo.sala.pecas[1].x + 14.0
	confere(jogo._zona_em(jogo.sala.pecas[1] + Vector2(12, 0))[0] == "peca", "quem está na frente da esteira não rouba o toque")
	confere(jogo.sala.vista[0] > 0.8, "o lampião revela a primeira marca")
	await puxar()
	confere(not jogo.sala.acesas.has(true) and jogo.papel.registros.size() == 1, "mesa vazia não acende nenhuma, mas fica anotada")
	await puxar()
	await puxar()
	confere(jogo.pista_nivel == 1, "3 tentativas sem progresso dão a pista 1")
	for i in 3:
		await puxar()
	confere(jogo.pista_nivel == 2, "6 dão a pista 2")
	for i in 6:
		await puxar()
	confere(jogo.pista_nivel == 3, "12 continuam na pista 3")
	await por(0, 1)
	await puxar()
	confere(jogo.sala.acesas[0], "luz 1 acende")
	confere(await ate(func() -> bool: return jogo.sala.riscada[1] or jogo.sala.riscada[2], 25.0), "uma peça volta riscada")
	await tocar(jogo.sala.pecas[0])
	await por(1, 0)
	await puxar()
	confere(jogo.sala.acesas[1], "luz 2 acende")
	if roteiro != "atrasado":
		var papel := await ler_papel()
		confere(not papel.is_empty() and papel.encaixes.has(3) and jogo.estranhou.has("Eu nunca montei essa mesa."), "passa um papel com uma peça que não existe aqui")
	await por(2, 2)
	await por(1, 1)
	confere(jogo.sala.encaixes == ([-1, 1, 2] as Array[int]), "peça em encaixe ocupado manda a outra para a esteira")
	await puxar()
	confere(jogo.sala.acesas[2] and jogo.fase == 3, "luz 3 acende e começa a quarta")


func _jogar() -> void:
	var caminho := "user://teste_%s.cfg" % roteiro
	DirAccess.remove_absolute(caminho)
	await abrir()
	if roteiro == "reabrir":
		await reabrir_cedo()
	else:
		await ate_a_quarta()
	match roteiro:
		"reabrir":
			pass
		"atrasado":
			await ler_atrasado()
		"pausa":
			await conferir_pausa()
		"insistente", "calado":
			await insistir()
		_:
			await conversar()
	confere(not jogo.sala.acesas[3], "a quarta luz nunca trava")
	print("%s: %d falhas" % [roteiro, falhas])
	DirAccess.remove_absolute(caminho)
	quit(1 if falhas else 0)


## Só repete a mesma mesa, ou não faz nada: as pistas vão até a terceira, e nada responde sozinho.
func insistir() -> void:
	await puxar()
	if roteiro == "calado":
		await espera(100.0)
		confere(jogo.pista_nivel == 3, "parado, as pistas também chegam à terceira")
	else:
		for nivel in 3:
			for i in 3:
				await puxar()
			confere(jogo.pista_nivel == nivel + 1, "quarta luz: pista %d após %d tentativas" % [nivel + 1, (nivel + 1) * 3])
		for i in 4:
			await puxar()
	confere(jogo.pista_nivel == 3 and jogo.fase == 3 and jogo.conversa.etapa == Conversa.Etapa.PAPEL, "sem mandar nada, ninguém responde")
	await mandar_papel()
	confere(await ate(func() -> bool: return jogo.conversa.etapa == Conversa.Etapa.ECO, 20.0), "um papel mandado abre a conversa")


func conversar() -> void:
	await puxar()
	confere(jogo.lados_vistos.keys() == [0], "a redonda acende um lado")
	await mandar_papel()
	var volta := await ler_papel()
	confere(volta.get("encaixes", []) == [3, 1, 2], "a resposta copia a mesa e põe a peça que falta")
	confere(volta.get("luzes", [[], [], [], []])[3] == [false, true], "e nela só acende o lado da cruz: a redonda ele não tem")
	if roteiro == "recusa":
		await tirar(1)
		await puxar()
		await mandar_papel()
		volta = await ler_papel()
		if volta.has("pedido"):
			volta = await ler_papel()
		confere(volta.get("encaixes", []) == [3, -1, 2], "mudou o papel, mudou a resposta")
	if jogo.conversa.etapa < Conversa.Etapa.PEDIDO:
		volta = await ler_papel()
		confere(volta.has("pedido"), "chega o pedido: tenho esta, quero aquela")
	if roteiro == "recusa":
		await por(1, 1)
		await tirar(1)
		confere(await ate(func() -> bool: return jogo.estranhou.has("Voltou. Não era essa.") or jogo.balao.ultimo == "Voltou. Não era essa.", 25.0), "a peça errada volta")
	confere(jogo.sala.encaixes.has(2) and jogo.tenho[2], "a redonda só sai daqui se o jogador mandar")
	await tirar(2)
	confere(await ate(func() -> bool: return jogo.tenho[3] and not jogo.tenho[2], 20.0), "ela fica do outro lado")
	await por(3, 0)
	confere(jogo.sala.encaixes[0] == 3, "e a peça de lá chega e serve no encaixe")
	await puxar()
	confere(await ate(func() -> bool: return jogo.fase == 5, 30.0), "a troca acende o outro lado e abre a sala")
	var antes := 9.0
	var parou := false
	while jogo.fase == 5 and jogo.mundo.visible:
		if jogo.mundo.scale.x > antes:
			parou = true
		antes = jogo.mundo.scale.x
		await process_frame
	confere(not parou and antes < 0.0005, "o afastamento só encolhe, até sumir (escala %.5f)" % antes)
	confere(await ate(func() -> bool: return jogo.fase == 6, 20.0), "o afastamento termina")
	confere(not FileAccess.file_exists(jogo.arquivo), "o progresso some no fim, para recomeçar do escuro")


func conferir_pausa() -> void:
	await arrastar(jogo.sala.pecas[2], Vector2(135, 290), false)
	jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_OUT)
	confere(paused and jogo.sala.segurada == -1, "sair do jogo no meio do arraste pausa e solta a peça")
	var antes: float = jogo.relogio
	await espera(1.0)
	confere(is_equal_approx(antes, jogo.relogio), "nada anda na pausa")
	jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_IN)
	await espera(0.5)
	confere(not paused and not jogo.sala.encaixes.has(2) and not jogo.esteira.da_peca(2).is_empty(), "ao voltar, a peça está na esteira")
	await puxar()
	# Tirar a peça enquanto a corrente ainda passa troca o lado na hora
	await por(2, 2)
	await tocar(Sala.ALAVANCA)
	await ate(func() -> bool: return jogo.quarta_viva, 5.0)
	var lado: int = jogo.quarta_lado
	jogo.sala.encaixes[jogo.sala.encaixes.find(2)] = -1
	jogo._na_esteira(2)
	await process_frame
	await process_frame
	confere(lado == 0 and jogo.quarta_lado == 2, "mexer durante a corrente muda a quarta luz na hora")
	await ate(func() -> bool: return not jogo.executando, 8.0)
	await tocar(Sala.MAQUINA)
	confere(jogo.papel.esta_aberto(), "o papel abre")
	await tocar(Vector2(135, 107 + 41 * jogo.papel.ultimos().find_custom(func(r: Dictionary) -> bool: return r.has("encaixes")) + 15))
	var mesa: Dictionary = jogo.papel.ultimos().filter(func(r: Dictionary) -> bool: return r.has("encaixes"))[0]
	confere(not jogo.papel.esta_aberto(), "tocar numa linha fecha o papel")
	confere(jogo.sala.encaixes == (mesa.encaixes as Array[int]) and jogo.sala.giros == (mesa.giros as Array[int]), "e refaz a mesa daquela tentativa")
	var na_mesa: Array[int] = jogo.sala.encaixes.duplicate()
	jogo._salvar()
	var linhas: int = jogo.papel.registros.size()
	jogo.queue_free()
	await process_frame
	await abrir()
	jogo._carregar()
	confere(jogo.sala.acesas == ([true, true, true, false] as Array[bool]) and jogo.papel.registros.size() == linhas, "fechar e abrir mantém luzes e papel")
	confere(jogo.sala.encaixes == na_mesa and [0, 1, 2].all(func(id: int) -> bool: return na_mesa.has(id) != not jogo.esteira.da_peca(id).is_empty()), "e nenhuma peça se perde")
	await tocar(Vector2(135, 300))
	confere(jogo.fase == 3, "volta direto para a quarta luz")
	toque(Sala.TETO, true)
	await espera(1.0)
	toque(Sala.TETO, false)
	await espera(0.5)
	confere(FileAccess.file_exists(jogo.arquivo) and jogo.sala.teto > 0.2, "segurar pouco a lâmpada do teto não apaga nada")


## Fechar antes da primeira luz: a partida continua, sem despertar de novo e sem peça em dobro.
func reabrir_cedo() -> void:
	for vez in 3:  # sem nenhuma tentativa, com uma, e com uma peça na mesa
		await tocar(Vector2(135, 300))
		confere(await ate(func() -> bool: return jogo.fase == 2, 40.0), "chega à sala (%d)" % vez)
		await achar(0)
		await espera(3.0)
		if vez > 0:
			await puxar()
		if vez > 1:
			await por(1, 1)
		confere([0, 1, 2].all(func(id: int) -> bool: return copias(id) == 1), "cada peça existe uma vez só")
		jogo._salvar()
		jogo.queue_free()
		await process_frame
		await abrir()
	confere(jogo.sala.encaixes[1] == 1 and [0, 1, 2].all(func(id: int) -> bool: return copias(id) == 1), "e continua assim ao reabrir")


func copias(id: int) -> int:
	return jogo.esteira.itens.filter(func(i: Dictionary) -> bool: return i.tipo == "peca" and i.id == id).size() + jogo.sala.encaixes.count(id)


## O papel da segunda luz pode ficar dando voltas e ser lido só depois da resposta: não vale por ela.
func ler_atrasado() -> void:
	await puxar()
	await mandar_papel()
	var tipos: Array[String] = []
	for i in 3:
		var linha := await ler_papel(60.0)
		tipos.append("nada" if linha.is_empty() else "pedido" if linha.has("pedido") else "resposta" if linha.has("falta") else "estranho")
		confere(jogo.conversa.etapa >= Conversa.Etapa.PEDIDO == tipos.has("pedido"), "li: %s" % tipos[-1])
	tipos.sort()
	confere(tipos == (["estranho", "pedido", "resposta"] as Array[String]), "cada papel foi lido uma vez")
	confere(jogo.estranhou.has("Eu nunca montei essa mesa.") and jogo.estranhou.has("É a minha mesa. Com uma peça a mais."), "cada um com o seu pensamento")
