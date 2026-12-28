extends SceneTree
## Joga por toques simulados, do despertar ao fim, com o relógio acelerado e um arquivo de progresso separado.
## Uso: godot --headless -s teste_percurso.gd -- capitulo_1 | ajuda_antes | repetir | chute | dicas | reabrir | pausa |
## maos | capitulo_2 | dois_dicas | dois_reabrir | conversa | conversa_b | terra

const VELOZ := 6.0
var jogo: Node2D
var falhas := 0
var roteiro := "capitulo_1"


func _initialize() -> void:
	for a in OS.get_cmdline_user_args():
		roteiro = a
	Engine.time_scale = VELOZ * (2.0 if roteiro.ends_with("dicas") else 1.0)  # quase todo o tempo é espera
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


## Monta uma figura como um jogador faria: esvazia a mesa, põe as peças da direita para a esquerda e gira cada uma.
func montar(f: Array[Vector2i]) -> void:
	for k in 3:
		if jogo.sala.encaixes[k] >= 0:
			await arrastar(Sala.ENCAIXES[k], Vector2(Sala.ENCAIXES[k].x, 262))
	await espera(0.5)
	for k in f.size():
		var id := f[k].x
		if id == Regras.VAZIO:
			continue
		await por(id, 2 - k)
		if Regras.gira(id):
			while jogo.sala.giros[id] != f[k].y:
				await tocar(Sala.ENCAIXES[2 - k])
	confere(Regras.figura(jogo.sala.encaixes, jogo.sala.giros) == f, "a mesa vira a figura pedida")


func fazer(f: Array[Vector2i]) -> void:
	await montar(f)
	await puxar()


func puxar() -> void:
	await ate(func() -> bool: return not jogo.executando and not jogo.bloqueado, 12.0)
	await tocar(Sala.ALAVANCA)
	await ate(func() -> bool: return not jogo.executando and not jogo.bloqueado, 14.0)


func abrir() -> void:
	jogo = (load("res://jogo.tscn") as PackedScene).instantiate()
	jogo.arquivo = "user://teste_%s.cfg" % roteiro
	root.add_child(jogo)
	await process_frame


func acordar() -> void:
	await tocar(Vector2(135, 300))
	confere(await ate(func() -> bool: return jogo.fase == 2, 40.0), "desperta e chega à sala")


func duas_luzes() -> void:
	await acordar()
	confere(jogo.sala.linhas == 0 and jogo.papel.registros.is_empty(), "o papel começa em branco")
	await espera(8.0)
	confere(jogo.sala.vista[0] > 0.8 and jogo.sala.vista[1] < 0.2, "a primeira marca aparece sozinha, e a segunda ainda não")
	await tocar(Sala.LUMINARIA)
	await espera(0.6)
	confere(jogo.sala.apagado > 0.9 and jogo.memoria.apagados.size() == 3, "a luminária fica no lugar, apaga com um toque, e o vidro guarda figuras de antes")
	await tocar(Sala.LUMINARIA)
	await espera(0.6)
	confere(jogo.sala.apagado < 0.1, "outro toque acende")
	jogo.sala.pessoa.position.x = jogo.sala.pecas[1].x + 14.0
	confere(jogo._zona_em(jogo.sala.pecas[1] + Vector2(12, 0))[0] == "peca", "quem está na frente da estante não rouba o toque")
	await por(1, 0)
	await puxar()
	confere(jogo.memoria.ultima() == [Vector2i(-1, 0), Vector2i(-1, 0), Vector2i(1, 0)], "no encaixe pequeno, sai um símbolo pequeno")
	confere(jogo.papel.registros.size() == 1 and jogo.sala.linhas == 1, "o papel ganha uma linha por puxada")
	await fazer(Regras.figura_de([Vector2i(-1, 0)] + Regras.PRIMEIRA))
	confere(not jogo.sala.acesas[0], "a figura certa em tamanho menor não serve")
	await fazer(Regras.PRIMEIRA)
	confere(jogo.sala.acesas[0] and jogo.balao.ultimo == jogo.ENTENDEU[0], "luz 1 acende, e só então ele comenta")
	confere(await ate(func() -> bool: return not jogo.memoria.rastros[-1].meu, 12.0), "surge um rastro que ninguém fez aqui")
	confere(jogo.papel.registros.size() == 3, "e ele não está no papel")
	# A de fora certa, mas sem compensar o giro: um lado só
	await por(Regras.GOTA, 2)
	await montar([Vector2i(Regras.GOTA, 0), Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.TRIANGULO, 2)] as Array[Vector2i])
	await puxar()
	confere(jogo.papel.registros[-1].luzes[1] == [false, true], "por dentro certo: acende o lado direito")
	await tocar(Sala.ENCAIXES[2])
	await puxar()
	confere(jogo.papel.registros[-1].luzes[1] == [true, false], "virar a de fora acende o esquerdo e apaga o direito")
	await fazer(Regras.SEGUNDA)
	confere(jogo.sala.acesas[1], "luz 2 acende")


func ate_a_quarta() -> void:
	await duas_luzes()
	await fazer(Regras.TERCEIRA_AGORA)
	confere(jogo.papel.registros[-1].luzes[2] == [false, true], "a segunda da terceira luz, sozinha, acende só o lado dela")
	await fazer(Regras.TERCEIRA_ANTES)
	await espera(3.0)
	confere(jogo.sala.brilho[2].x > 0.8 and jogo.sala.brilho[2].y < 0.1, "a primeira deixa meia luz acesa")
	confere(jogo.memoria.pisca_marca == Vector2i(2, 1) and jogo.memoria.pisca_quanto > 0.8, "e a marca da segunda pisca")
	await fazer(Regras.TERCEIRA_AGORA)
	confere(jogo.sala.acesas[2] and jogo.fase == 3, "luz 3 acende e começa a quarta")


func dono(i: int) -> int:
	return jogo.memoria.pedido.lugares[i].dono


## Põe uma peça só no encaixe grande e puxa.
func responder(p: Vector2i) -> void:
	await fazer([p] as Array[Vector2i])


func _jogar() -> void:
	DirAccess.remove_absolute("user://teste_%s.cfg" % roteiro)
	await abrir()
	match roteiro:
		"capitulo_1", "ajuda_antes":
			await ate_a_quarta()
			await a_quarta_luz()
		"repetir":
			await repetir_gesto()
		"chute":
			await chutar()
		"dicas":
			await acordar()
			await seguir_as_dicas(func() -> bool: return jogo.fase == 5, true)
			confere(jogo.sala.acesas.count(true) == 4, "só com as dicas, sem saber nada, o capítulo 1 termina")
		"reabrir":
			await reabrir()
		"maos":
			await conferir_maos()
		"capitulo_2":
			await capitulo_2()
		"dois_dicas":
			await abrir_capitulo(2)
			await seguir_as_dicas(func() -> bool: return jogo.fase == 4, true)
			confere(jogo.sala.acesas.count(true) == 4, "só com as dicas, o capítulo 2 termina")
		"dois_reabrir":
			await reabrir_o_2()
		"conversa", "conversa_b":
			await abrir_capitulo(3)
			await conversar_no_3(1 if roteiro == "conversa_b" else 0)
		"terra":
			jogo._sair()
			await ver_a_terra()
		"pausa":
			await duas_luzes()
			await conferir_pausa()
	print("%s: %d falhas" % [roteiro, falhas])
	DirAccess.remove_absolute("user://teste_%s.cfg" % roteiro)
	quit(1 if falhas else 0)


## Alguém pede, ele responde; ele pede, alguém responde.
func a_quarta_luz() -> void:
	const Q := Vector2i(Regras.QUADRADO, 0)
	const T := Vector2i(Regras.TRIANGULO, 0)
	confere(await ate(func() -> bool: return jogo.memoria.pedido != null, 6.0), "a tela pede quatro peças")
	if roteiro == "ajuda_antes":  # na outra ordem também dá
		await responder(T)
		confere(await ate(func() -> bool: return jogo.memoria.pedido.completo(1), 14.0), "ele pede primeiro, e alguém responde")
		await ate(func() -> bool: return not jogo.bloqueado, 10.0)
		await ate(func() -> bool: return dono(0) == Pedido.Dono.OUTRO, 10.0)
		await montar([Q] as Array[Vector2i])
		await tocar(Sala.ALAVANCA)
	else:
		confere(await ate(func() -> bool: return dono(0) == Pedido.Dono.OUTRO, 10.0), "a peça de alguém aparece sem ele puxar nada")
		await espera(20.0)
		confere(dono(1) == Pedido.Dono.VAGO and dono(2) == Pedido.Dono.VAGO, "e fica esperando a dele")
		await responder(Vector2i(Regras.CIRCULO, 0))
		confere(dono(1) == Pedido.Dono.VAGO, "outra peça não serve")
		await responder(Q)
		confere(dono(1) == Pedido.Dono.EU and jogo.papel.registros[-1].luzes[3] == [true, false], "a dele serve, e meia luz acende")
		await espera(2.0)
		confere(jogo.sala.brilho[3].x > 0.8 and jogo.sala.brilho[3].y < 0.1, "e continua acesa")
		await montar([T] as Array[Vector2i])
		await tocar(Sala.ALAVANCA)
		await ate(func() -> bool: return dono(2) == Pedido.Dono.EU, 8.0)
		confere(not jogo.memoria.pedido.completo(1), "a dele ocupa um lugar, e falta outro igual")
	confere(await ate(func() -> bool: return jogo.sala.acesas[3], 20.0), "alguém completa, e a quarta luz acende")
	confere(await ate(func() -> bool: return jogo.memoria.abre > 0.02, 10.0), "surge uma fresta na tela")
	confere(await ate(func() -> bool: return jogo.fase == 5, 12.0), "a câmera começa a se afastar")
	confere(await ate(func() -> bool: return jogo.vizinha.encaixes[2] == Regras.QUADRADO, 12.0) and not jogo.multidao.parada, "a pessoa ao lado põe a peça dela, à vista do jogador")
	confere(await ate(func() -> bool: return jogo.memoria.pedido.tudo(), 8.0) and not jogo.multidao.parada, "e o pedido se completa em todas as telas")
	confere(await ate(func() -> bool: return jogo.fase == 6, 50.0), "chega ao preto e ao fim")
	confere(not jogo.mundo.visible and jogo.capitulo == 1, "nada fica na tela")
	jogo.queue_free()
	await process_frame
	await abrir()
	confere(jogo.capitulo == 2 and jogo.papel.registros.is_empty() and jogo.sala.linhas == 0 and not jogo.sala.acesas.has(true), "a tentativa nº 2 começa do zero, com o papel em branco")


## Quem só repete um gesto não chega a lugar nenhum por acaso.
func repetir_gesto() -> void:
	await duas_luzes()
	for i in 10:
		await puxar()
	confere(jogo._quantas_acesas() == 2 and jogo.dica == 3, "repetir a alavanca não acende a terceira, e as dicas chegam ao máximo")
	await fazer(Regras.TERCEIRA_ANTES)
	await fazer(Regras.TERCEIRA_AGORA)
	confere(jogo.fase == 3 and jogo.dica == 0, "acertar apaga as dicas")
	await ate(func() -> bool: return jogo.memoria.pedido != null and dono(0) != Pedido.Dono.VAGO, 14.0)
	for i in 10:
		await puxar()
	confere(not jogo.sala.acesas[3] and jogo.dica == 3, "na quarta também")
	# Sozinho, ele só muda a própria peça de lugar
	await montar([Vector2i(0, 0)] as Array[Vector2i])
	var lugares := {}
	for i in 3:
		await tocar(Sala.ALAVANCA)
		await ate(func() -> bool: return jogo.executando, 2.0)
		await ate(func() -> bool: return not jogo.executando, 8.0)
		lugares[jogo.memoria.pedido.lugares.find_custom(func(l: Dictionary) -> bool: return l.dono == Pedido.Dono.EU)] = true
	confere(lugares.size() == 2 and not jogo.memoria.pedido.completo(1), "puxar de novo só muda a peça de lugar")


## Joga sem saber nada: espera a dica ficar forte e faz só o que ela mostra.
func seguir_as_dicas(acabou: Callable, parado: bool) -> void:
	var gestos := 0
	var maior := 0.0
	while not acabou.call() and gestos < 90:
		var desde: float = jogo.relogio
		if not await ate(func() -> bool: return acabou.call() or (not jogo.executando and not jogo.bloqueado and not jogo._o_que_falta().is_empty() and (jogo.dica == 3 or not parado)), 130.0):
			confere(false, "a dica sempre chega")
			return
		if acabou.call():
			break
		maior = maxf(maior, jogo.relogio - desde)
		await espera(0.5)
		var d: Dictionary = jogo._gesto()
		if jogo._mesa_pronta():
			await puxar()
		elif d.peca == Regras.VAZIO:
			await arrastar(Sala.ENCAIXES[d.encaixe], Vector2(Sala.ENCAIXES[d.encaixe].x, 262))
		elif jogo.sala.encaixes[d.encaixe] != d.peca:
			confere(jogo.sala.dica == d, "a dica mostra a peça e o lugar dela") if gestos < 3 else null
			await por(d.peca, d.encaixe)
		else:
			await tocar(Sala.ENCAIXES[d.encaixe])
		gestos += 1
	print("%d gestos; a maior espera por uma dica completa foi de %.0f s" % [gestos, maior])


## Mesas ao acaso: quantas tentativas até a primeira luz? Só mede as regras, com o mesmo sorteio sempre.
func chutar() -> void:
	await acordar()
	var acaso := RandomNumberGenerator.new()
	acaso.seed = 7
	var maximo := 0
	for i in 60:
		var ordem: Array[int] = [0, 1, 2, 3, 4]
		for k in 5:
			var outro := acaso.randi_range(0, 4)
			var guarda := ordem[k]
			ordem[k] = ordem[outro]
			ordem[outro] = guarda
		jogo.sala.encaixes.fill(Regras.VAZIO)
		for k in 3:
			if acaso.randf() < 0.25:
				continue
			jogo._por(ordem[k], k)
			jogo.sala.giros[ordem[k]] = acaso.randi_range(0, 3) if Regras.gira(ordem[k]) else 0
		await puxar()
		maximo = maxi(maximo, jogo._quantas_acesas())
	print("60 chutes acenderam %d luzes" % maximo)
	confere(maximo <= 1, "60 mesas ao acaso não passam da primeira luz")


## Fechar e reabrir em cada etapa: a partida continua igual.
func reabrir() -> void:
	await acordar()
	await fechar_e_abrir("sem tentativa")
	await acordar()
	await fazer([Vector2i(2, 1), Vector2i(4, 0)] as Array[Vector2i])
	await fechar_e_abrir("com uma tentativa")
	confere(jogo.sala.encaixes == ([-1, 4, 2] as Array[int]) and jogo.sala.giros[2] == 1, "a mesa volta como estava")
	confere(jogo.papel.registros.size() == 1 and jogo.sala.linhas == 1 and jogo.memoria.rastros.size() == 1, "o papel e a tela também")
	await fechar_e_abrir("de novo")
	await tocar(Vector2(135, 300))
	await espera(1.0)
	await fazer(Regras.PRIMEIRA)
	await fazer(Regras.SEGUNDA)
	await fazer(Regras.TERCEIRA_ANTES)
	await fazer(Regras.TERCEIRA_AGORA)
	await ate(func() -> bool: return jogo.memoria.pedido != null and dono(0) != Pedido.Dono.VAGO, 14.0)
	await responder(Vector2i(3, 0))
	await fechar_e_abrir("com meia luz acesa")
	await tocar(Vector2(135, 300))
	confere(jogo.fase == 3 and jogo.memoria.pedido.completo(0) and not jogo.memoria.pedido.completo(1), "volta na quarta luz, com o par completo")
	await espera(1.0)
	await tocar(Sala.MAQUINA)
	await espera(0.5)
	var linhas: Array = jogo.papel.ultimos()
	confere(jogo.papel.esta_aberto() and linhas.size() > 2, "o papel abre")
	await tocar(jogo.papel.caixa_da_linha(1).get_center() * 0.5)
	await espera(0.5)
	confere(jogo.sala.encaixes == linhas[1].encaixes and not jogo.papel.esta_aberto(), "tocar numa linha do papel refaz aquela mesa")
	await responder(Vector2i(0, 0))
	confere(await ate(func() -> bool: return jogo.sala.acesas[3], 20.0), "e a partida termina normalmente")


func fechar_e_abrir(quando: String) -> void:
	jogo._salvar()
	var antes := [jogo.sala.encaixes.duplicate(), jogo.memoria.rastros.size(), jogo.sala.acesas.duplicate(), jogo.memoria.pedido.guardar().duplicate(true) if jogo.memoria.pedido else {}]
	jogo.queue_free()
	await process_frame
	await abrir()
	confere(antes == [jogo.sala.encaixes, jogo.memoria.rastros.size(), jogo.sala.acesas, jogo.memoria.pedido.guardar() if jogo.memoria.pedido else {}], "reabrir %s" % quando)


func conferir_pausa() -> void:
	await arrastar(jogo.sala.pecas[2], Vector2(135, 290), false)
	jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_OUT)
	confere(paused and jogo.sala.segurada == -1, "sair do jogo no meio do arraste pausa e solta a peça")
	var antes: float = jogo.relogio
	await espera(1.0)
	confere(is_equal_approx(antes, jogo.relogio), "nada anda na pausa")
	jogo._notification(Node.NOTIFICATION_APPLICATION_FOCUS_IN)
	await espera(0.8)
	confere(not paused and not jogo.sala.encaixes.has(2) and jogo.sala.pecas[2] == Sala.ESTANTE[2], "ao voltar, a peça está no lugar dela na estante")
	await fazer(Regras.TERCEIRA_ANTES)
	# Mexer na mesa depois de puxar não muda o que já foi escrito
	await tocar(Sala.ALAVANCA)
	await ate(func() -> bool: return jogo.sala.corrente >= 1.0, 5.0)
	await arrastar(Sala.ENCAIXES[2], Vector2(135, 262))
	await ate(func() -> bool: return not jogo.executando, 8.0)
	confere(jogo.papel.registros[-1].figura == jogo.memoria.ultima(), "o papel e a tela guardam a mesma figura")
	toque(Sala.TETO, true)
	await espera(1.0)
	toque(Sala.TETO, false)
	await espera(0.5)
	confere(FileAccess.file_exists(jogo.arquivo) and jogo.sala.teto > 0.15, "segurar pouco a lâmpada do teto não apaga nada")


## A peça que sobra fica com ele, a de fora gira as de dentro, e o braço chega em tudo sem crescer.
func conferir_maos() -> void:
	await acordar()
	await por(3, 2)
	await por(0, 1)
	await por(4, 1)
	confere(jogo.sala.na_mao == 0 and jogo.sala.encaixes == ([-1, 4, 3] as Array[int]), "a peça que sobrou fica na mão")
	await espera(1.0)
	confere(absf(jogo.sala.tamanho[3] - Sala.ESCALAS[2]) < 0.05 and absf(jogo.sala.tamanho[4] - Sala.ESCALAS[1]) < 0.05 and absf(jogo.sala.tamanho[0] - 1.0) < 0.05, "a peça fica do tamanho do encaixe")
	confere(jogo.sala.pecas[0].distance_to(jogo.sala.pessoa.mao_livre()) < 3.0, "e acompanha a mão dele")
	await puxar()
	confere(jogo.sala.na_mao == 0, "puxar a alavanca não derruba a peça")
	await tocar(Sala.ENCAIXES[0])
	confere(jogo.sala.na_mao == -1 and jogo.sala.encaixes[0] == 0, "tocar num encaixe vazio coloca a que está na mão")
	await por(1, 1)
	confere(jogo.sala.na_mao == 4, "de novo, a redonda sobra")
	await arrastar(jogo.sala.pecas[4], Sala.ENCAIXES[2])
	confere(jogo.sala.na_mao == 3 and jogo.sala.encaixes[2] == 4, "arrastar da mão para um encaixe ocupado troca as duas")
	await arrastar(jogo.sala.pecas[2], Vector2(135, 275))
	await espera(0.8)
	confere(jogo.sala.na_mao == -1 and jogo.sala.pecas[3] == Sala.ESTANTE[3], "pegar outra devolve a da mão à estante")
	var antes: Array = jogo.sala.giros.duplicate()
	await tocar(Sala.ENCAIXES[1])
	confere(jogo.sala.giros[1] == (antes[1] + 1) % 4 and jogo.sala.giros[0] == (antes[0] + 1) % 4, "girar a de fora gira a de dentro na mesa")
	await tocar(Sala.ENCAIXES[0])
	confere(jogo.sala.giros[1] == (antes[1] + 1) % 4, "girar a de dentro não mexe na de fora")
	confere(Regras.figura(jogo.sala.encaixes, jogo.sala.giros)[1] == Vector2i(1, jogo.sala.giros[1]), "a figura é o que se vê na mesa")
	var alcance: Array = Sala.ENCAIXES + Sala.ESTANTE + [Sala.LUMINARIA + Vector2(0, 8), Sala.ALAVANCA + Vector2(0, Sala.CURSO), Sala.ALAVANCA - Vector2(0, Sala.CURSO)]
	for p: Vector2 in alcance:
		jogo.sala.pessoa.alcancar(p)
		await espera(1.6)
		var eu: Personagem = jogo.sala.pessoa
		confere(Personagem.mao_do_braco(eu.ombro(), eu.mao).distance_to(p) < 1.0, "a mão alcança %s sem o braço crescer" % p)
	jogo.sala.pessoa.soltar()


func ver_a_terra() -> void:
	confere(await ate(func() -> bool: return jogo.memoria.abre >= 1.0, 20.0), "a tela se abre")
	confere(await ate(func() -> bool: return jogo.lugar_da_terra.visible and jogo.terra.tempo > 1.0, 15.0), "a Terra aparece")
	var falas := {}
	await ate(func() -> bool:
		falas[jogo.terra.fala()] = true
		return jogo.fase == 6, 60.0)
	confere(jogo.fase == 6 and falas.size() == Terra.FALAS.size() + 1, "o filme passa inteiro e chega ao fim")
	confere(not FileAccess.file_exists(jogo.arquivo) and not jogo.mundo.visible, "a partida guardada some: ele volta à tentativa nº 1")


func abrir_capitulo(qual: int) -> void:
	jogo._guardar_capitulo(qual)
	jogo.queue_free()
	await process_frame
	await abrir()
	confere(jogo.capitulo == qual and jogo.fase == 0 and jogo.papel.registros.is_empty(), "abre no capítulo %d, com o papel em branco" % qual)
	if qual == 2:
		jogo.sorteio.acaso.seed = 11
		await acordar()
	else:
		await tocar(Vector2(135, 300))


func novo_pedido(luz: int) -> Pedido:
	confere(await ate(func() -> bool: return jogo.memoria.pedido != null and jogo.memoria.luz_do_pedido == luz and not jogo.bloqueado, 20.0), "a luz %d faz um pedido" % (luz + 1))
	return jogo.memoria.pedido


func ate_acender(luz: int, fresta: float) -> void:
	confere(await ate(func() -> bool: return jogo.sala.acesas[luz], 25.0), "a luz %d acende" % (luz + 1))
	confere(await ate(func() -> bool: return jogo.memoria.abre >= jogo.FRESTA[luz + 1] - 0.001, 6.0) and jogo.FRESTA[luz + 1] > fresta, "e a fresta cresce")


func capitulo_2() -> void:
	await abrir_capitulo(2)
	confere(jogo.memoria.abre == jogo.FRESTA[0], "a fresta da primeira tentativa continua ali")
	var p := await novo_pedido(0)
	await espera(20.0)
	confere(p.quanto() == 0.0, "quatro lugares: ninguém começa por ele")
	await responder(p.lugares[0].p)
	await ate_acender(0, jogo.FRESTA[0])
	confere(p.lugares.map(func(l: Dictionary) -> int: return l.dono).count(Pedido.Dono.OUTRO) == 3, "três peças de outras salas")
	p = await novo_pedido(1)
	confere(await ate(func() -> bool: return p.dos_outros() < 0, 20.0) and p.quanto() > 0.8, "cinco já puseram, e esperam a dele")
	var certa: Vector2i = p.falta_a_minha()[0]
	await responder(Vector2i((certa.x + 1) % 5, 0))
	confere(not p.tudo(), "a errada não entra")
	await espera(10.0)
	await responder(certa)
	await ate_acender(1, jogo.FRESTA[1])
	p = await novo_pedido(2)
	for g in 3:
		await ate(func() -> bool: return p.dos_outros() < 0, 20.0)
		confere(p.lugares[g * 2].dono == (Pedido.Dono.VAGO if g == 1 else Pedido.Dono.OUTRO), ["eles pedem", "ele pede", "eles pedem de novo"][g])
		await responder(p.lugares[g * 2].p)
	await ate_acender(2, jogo.FRESTA[2])
	p = await novo_pedido(3)
	confere(p.lugares.size() == 36, "dezenas de lugares")
	await responder(p.lugares[1].p)
	await ate_acender(3, jogo.FRESTA[3])
	confere(p.lugares.map(func(l: Dictionary) -> int: return l.dono).count(Pedido.Dono.EU) == 1, "uma é dele, e o resto é dos outros")
	confere(await ate(func() -> bool: return jogo.letreiro_modo == "salto" and jogo.salto > 4000.0, 40.0), "o número da tentativa dispara")
	confere(await ate(func() -> bool: return jogo.capitulo == 3 and roundi(jogo.salto) == 4812 and jogo.memoria.cheia >= 1.0, 12.0), "até a nº 4.812, com a tela cheia")


func reabrir_o_2() -> void:
	await abrir_capitulo(2)
	var p := await novo_pedido(0)
	await responder(p.lugares[0].p)
	await ate_acender(0, jogo.FRESTA[0])
	p = await novo_pedido(1)
	await ate(func() -> bool: return p.dos_outros() < 0, 20.0)
	await fechar_e_abrir("com cinco peças na fila")
	confere(jogo.capitulo == 2 and jogo.memoria.abre == jogo.FRESTA[1], "a fresta continua do mesmo tamanho")
	await tocar(Vector2(135, 300))
	await espera(1.0)
	await responder(jogo.memoria.pedido.falta_a_minha()[0])
	await ate(func() -> bool: return jogo.sala.acesas[1], 10.0)
	jogo.queue_free()  # no meio da passagem de um pedido para o outro
	await process_frame
	await abrir()
	await tocar(Vector2(135, 300))
	await espera(1.0)
	if not jogo.sala.acesas[1]:
		await responder(jogo.memoria.pedido.falta_a_minha()[0])
	await novo_pedido(2)
	confere(jogo.sala.acesas[1], "fechar no meio da passagem não perde a partida")


## A conversa do capítulo 3, com toques para adiantar, até o fim do protótipo.
func conversar_no_3(qual: int) -> void:
	confere(await ate(func() -> bool: return jogo.fase == 7 and jogo.sala.acesas.count(true) == 4, 20.0), "acorda com a conversa em andamento")
	var ditas: Array[String] = []
	var escolhas := 0
	var fim: float = jogo.relogio + 200.0
	while jogo.fase == 7 and jogo.relogio < fim:
		if not jogo.fala.is_empty() and not ditas.has(jogo.fala.texto):
			ditas.append(jogo.fala.texto)
			if qual == 1:
				await tocar(Vector2(135, 300))
				await tocar(Vector2(135, 300))
		if not jogo.opcoes.is_empty():
			await espera(5.0)
			confere(not jogo.opcoes.is_empty(), "a conversa espera a resposta dele")
			await tocar(jogo.caixa_da_opcao(qual).get_center() * 0.5)
			escolhas += 1
		await process_frame
	confere(escolhas == 1 and ditas.size() == Capitulo3.CENA.size() + 1, "a conversa passa inteira: %d falas" % ditas.size())
	confere(jogo.memoria.gigante >= 1.0 and jogo.memoria.gigante_cheia >= 1.0, "a figura enorme aparece")
	confere(await ate(func() -> bool: return jogo.fase == 6 and jogo.letreiro_modo == "fim_da_abertura", 12.0), "e chega ao fim do protótipo")
	confere(not FileAccess.file_exists(jogo.arquivo), "a partida guardada some: ele volta à tentativa nº 1")
