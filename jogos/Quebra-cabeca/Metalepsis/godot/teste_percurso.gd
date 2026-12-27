extends SceneTree
## Joga por toques simulados, do despertar ao fim, com o relógio acelerado e um arquivo de progresso separado.
## Uso: godot --headless -s teste_percurso.gd -- resposta | calado | insistente | pausa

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


func por(id: int, encaixe: int) -> void:
	await arrastar(jogo.sala.pecas[id], Sala.ENCAIXES[encaixe] + Vector2(0, 12))


func tirar(id: int) -> void:
	await arrastar(jogo.sala.pecas[id], Sala.BANDEJA[id] + Vector2(0, 12))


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
	confere(jogo.sala.lampiao.y == Sala.CANO_Y + Sala.PENDURADO, "o lampião fica pendurado no cano")
	await ate(func() -> bool: return jogo.estranhou.has("Cano velho."), 8.0)
	confere(jogo.estranhou.has("Cano velho."), "pendurar bate no cano, e um estalo volta de fora")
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
	await tocar(jogo.sala.pecas[0])
	await por(1, 0)
	await puxar()
	confere(jogo.sala.acesas[1], "luz 2 acende")
	confere(await ate(func() -> bool: return jogo.papel.registros[-1].has("batidas"), 12.0) and jogo.papel.registros[-1].outro, "o papel anota batidas que ninguém daqui deu")
	await por(2, 2)
	await por(1, 1)
	confere(jogo.sala.encaixes == ([-1, 1, 2] as Array[int]), "peça em encaixe ocupado manda a outra de volta")
	await puxar()
	confere(jogo.sala.acesas[2] and jogo.fase == 3, "luz 3 acende e começa a quarta")


func _jogar() -> void:
	var caminho := "user://teste_%s.cfg" % roteiro
	DirAccess.remove_absolute(caminho)
	await abrir()
	await ate_a_quarta()
	match roteiro:
		"pausa":
			await conferir_pausa()
		"insistente":
			await insistir()
		_:
			await conversar()
	confere(not jogo.sala.acesas[3], "a quarta luz nunca trava")
	print("%s: %d falhas" % [roteiro, falhas])
	DirAccess.remove_absolute(caminho)
	quit(1 if falhas else 0)


## Só repete a mesma mesa: as pistas vão até a terceira, sem passar disso. O cano chama, mas nada anda sozinho.
func insistir() -> void:
	await puxar()
	for nivel in 3:
		for i in 3:
			await puxar()
		confere(jogo.pista_de == 3 and jogo.pista_nivel == nivel + 1, "quarta luz: pista %d após %d tentativas" % [nivel + 1, (nivel + 1) * 3])
	await tirar(2)
	for i in 14:
		await puxar()
	confere(jogo.pista_nivel == 3 and jogo.fase == 3 and jogo.chamados > 0, "o cano chama, mas a história não anda sozinha")
	await bater(1)
	confere(jogo.fase == 4, "uma batida qualquer já abre a conversa")


func bater(vezes: int, folga: float = 0.25, x: float = 118.0) -> void:
	await ate(func() -> bool: return jogo.fala.is_empty() and jogo.minhas.is_empty(), 20.0)
	for i in vezes:
		await tocar(Vector2(x, Sala.CANO_Y))
		await espera(folga)
	await ate(func() -> bool: return jogo.minhas.is_empty(), 4.0)
	await ate(func() -> bool: return jogo.fala.is_empty(), 20.0)


func conversar() -> void:
	await bater(3)
	confere(jogo.fase == 3 and jogo.conversa.etapa == Conversa.Etapa.ESTALO, "antes de tentar a quarta luz, o cano só estala")
	await puxar()
	await tirar(2)
	await puxar()
	confere(jogo.lados_vistos.size() == 2, "viu os dois lados")
	if roteiro == "calado":
		await espera(150.0)
		confere(jogo.fase == 3 and jogo.chamados >= 5, "calado por 150 s: o cano insiste (%d vezes) e espera" % jogo.chamados)
	await bater(2)
	confere(jogo.fase == 4 and jogo.papel.registros[-1].batidas.size() == 2, "duas batidas voltam como duas")
	await bater(3)
	confere(jogo.papel.registros[-1].batidas.size() == 3 and jogo.papel.registros[-1].outro, "três voltam como três")
	confere(jogo.conversa.etapa == Conversa.Etapa.VARIA, "mudar o ritmo leva adiante")
	await bater(2)
	confere(jogo.papel.registros[-1].batidas.size() == 3, "agora volta uma a mais")
	confere(await ate(func() -> bool: return jogo.estranhou.has("conta") and jogo.fala.is_empty(), 20.0), "o outro lado propõe uma, duas, três")
	if roteiro == "calado":
		await espera(110.0)
		confere(jogo.fase == 4 and jogo.pista_nivel == 3, "sem continuar a conta, as pistas chegam à terceira e param")
	for i in 3:
		await bater(2)
	confere(jogo.pista_nivel >= 1 and jogo.fase == 4, "três respostas erradas dão pista, sem castigo")
	await bater(4)
	confere(await ate(func() -> bool: return jogo.fase == 5, 30.0), "quatro continua a conta e abre a sala")
	confere(jogo.papel.registros[-1].outro and jogo.papel.registros[-1].has("encaixes"), "o papel ganha uma mesa de fora")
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
	confere(not paused and not jogo.sala.encaixes.has(2) and jogo.sala.pecas[2].distance_to(Sala.BANDEJA[2]) < 1.0, "ao voltar, a peça está na bandeja")
	await puxar()
	# Tirar a peça enquanto a corrente ainda passa troca o lado na hora
	await por(2, 2)
	await tocar(Sala.ALAVANCA)
	await ate(func() -> bool: return jogo.quarta_viva, 5.0)
	var lado: int = jogo.quarta_lado
	jogo.sala.encaixes[jogo.sala.encaixes.find(2)] = -1
	await process_frame
	await process_frame
	confere(lado == 0 and jogo.quarta_lado == 1, "mexer durante a corrente troca o lado, nunca soma")
	await ate(func() -> bool: return not jogo.executando, 8.0)
	await tocar(Sala.MAQUINA)
	confere(jogo.papel.esta_aberto(), "o papel abre")
	await tocar(Vector2(135, 107 + 41 * jogo.papel.ultimos().find_custom(func(r: Dictionary) -> bool: return r.has("encaixes")) + 15))
	var mesa: Dictionary = jogo.papel.ultimos().filter(func(r: Dictionary) -> bool: return r.has("encaixes"))[0]
	confere(not jogo.papel.esta_aberto(), "tocar numa linha fecha o papel")
	confere(jogo.sala.encaixes == (mesa.encaixes as Array[int]) and jogo.sala.giros == (mesa.giros as Array[int]), "e refaz a mesa daquela tentativa")
	jogo._salvar()
	var linhas: int = jogo.papel.registros.size()
	jogo.queue_free()
	await process_frame
	await abrir()
	jogo._carregar()
	confere(jogo.sala.acesas == ([true, true, true, false] as Array[bool]) and jogo.papel.registros.size() == linhas, "fechar e abrir mantém luzes e papel")
	await tocar(Vector2(135, 300))
	confere(jogo.fase == 3, "volta direto para a quarta luz")
	toque(Sala.TETO, true)
	await espera(1.0)
	toque(Sala.TETO, false)
	await espera(0.5)
	confere(FileAccess.file_exists(jogo.arquivo) and jogo.sala.teto > 0.2, "segurar pouco a lâmpada do teto não apaga nada")
