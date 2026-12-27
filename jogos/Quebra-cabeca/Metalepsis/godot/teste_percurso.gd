extends SceneTree
## Joga por toques simulados, do despertar ao fim, com o relógio acelerado e um arquivo de progresso separado.
## Uso: godot --headless -s teste_percurso.gd -- resposta | rapido | repetir | chute | calado | reabrir | pausa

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


## Monta uma figura como um jogador faria: esvazia a mesa, põe as peças da direita para a esquerda e gira cada uma.
func montar(f: Array[Vector2i]) -> void:
	for k in 3:
		if jogo.sala.encaixes[k] >= 0:
			await arrastar(Sala.ENCAIXES[k], Vector2(Sala.ENCAIXES[k].x, 262))
	await espera(0.5)
	var volta := 0
	for k in f.size():
		var id := f[k].x
		await por(id, 2 - k)
		if Regras.gira(id):
			var quer := posmod(f[k].y - volta, 4)
			while jogo.sala.giros[id] != quer:
				await tocar(Sala.ENCAIXES[2 - k])
			volta += quer
	confere(Regras.figura(jogo.sala.encaixes, jogo.sala.giros) == f, "a mesa vira a figura pedida")


func fazer(f: Array[Vector2i]) -> void:
	await montar(f)
	await puxar()


## Espera aparecer um rastro de fora depois do último.
func ouvir(limite: float = 12.0) -> Array[Vector2i]:
	await ate(func() -> bool: return not jogo.memoria.ultimo_e_meu(), limite)
	return jogo.memoria.ultima() if not jogo.memoria.ultimo_e_meu() else ([] as Array[Vector2i])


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
	await arrastar(jogo.sala.lampiao, Vector2(60, 234))
	await espera(1.5)
	confere(is_equal_approx(jogo.sala.lampiao.y, Sala.TRILHO_Y + Sala.PENDURADO), "o lampião fica pendurado no trilho")
	confere(jogo.sala.vista[0] > 0.8, "o lampião revela a primeira marca")
	jogo.sala.pessoa.position.x = jogo.sala.pecas[1].x + 14.0
	confere(jogo._zona_em(jogo.sala.pecas[1] + Vector2(12, 0))[0] == "peca", "quem está na frente da estante não rouba o toque")
	await fazer([Vector2i(1, 0)] as Array[Vector2i])
	confere(jogo.memoria.ultima() == [Vector2i(1, 0)] and jogo.papel.registros.size() == 1, "a tentativa aparece na tela e no papel")
	await fazer(Regras.PRIMEIRA)
	confere(jogo.sala.acesas[0], "luz 1 acende")
	var alheio := await ouvir()
	confere(alheio.any(func(p: Vector2i) -> bool: return p.x == Regras.CRUZ), "surge um rastro com uma peça que não existe aqui")
	confere(jogo.papel.registros.size() == 2, "e ele não está no papel")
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
	await fazer(Regras.TERCEIRA_AGORA)
	confere(not jogo.sala.acesas[2] and jogo.conversa.intrometeu, "na primeira vez em ordem, alguém escreve no meio e ela não acende")
	var r: Array = jogo.memoria.rastros
	confere(r[-1].meu and not r[-2].meu and r[-2].f == Conversa.INTRUSO and r[-3].meu, "a tela mostra o intruso entre as duas")
	confere(jogo.papel.registros[-2].figura == Regras.TERCEIRA_ANTES and jogo.papel.registros[-1].figura == Regras.TERCEIRA_AGORA, "e no papel uma veio logo depois da outra")
	await fazer(Regras.TERCEIRA_ANTES)
	if roteiro != "rapido":
		confere(await ouvir() == Regras.TERCEIRA_ANTES, "agora o outro repete o que o jogador fez")
	await fazer(Regras.TERCEIRA_AGORA)
	confere(jogo.sala.acesas[2] and jogo.fase == 3, "luz 3 acende e começa a quarta")


func _jogar() -> void:
	DirAccess.remove_absolute("user://teste_%s.cfg" % roteiro)
	await abrir()
	match roteiro:
		"resposta", "rapido":
			await ate_a_quarta()
			await conversar()
		"repetir":
			await repetir_gesto()
		"chute":
			await chutar()
		"calado":
			await ficar_calado()
		"reabrir":
			await reabrir()
		"pausa":
			await duas_luzes()
			await conferir_pausa()
	print("%s: %d falhas" % [roteiro, falhas])
	DirAccess.remove_absolute("user://teste_%s.cfg" % roteiro)
	quit(1 if falhas else 0)


func conversar() -> void:
	await espera(4.0)
	await fazer(Regras.QUARTA_DAQUI)
	confere(await ouvir() == Regras.QUARTA_DAQUI, "antes do contato ele só imita, até a parte certa")
	confere(not jogo.sala.acesas[3], "e a quarta luz não acende")
	confere(await ate(func() -> bool: return jogo.conversa.etapa == Conversa.Etapa.PERGUNTA, 15.0), "depois de imitar ele escreve uma figura dele")
	await fazer([Vector2i(Regras.CIRCULO, 0)] as Array[Vector2i])
	confere(await ouvir() == Conversa.PERGUNTA and jogo.conversa.etapa == Conversa.Etapa.PERGUNTA, "qualquer outra coisa recebe a mesma figura")
	await fazer(Conversa.PERGUNTA)
	confere(jogo.conversa.etapa == Conversa.Etapa.CONTATO, "imitar a figura dele abre o contato")
	confere(await ate(func() -> bool: return jogo.memoria.ultima() == Regras.QUARTA_DE_LA, 20.0), "ele mostra a parte que só ele vê")
	confere(jogo.sala.brilho[3].y > 0.5 and not jogo.sala.acesas[3], "e um lado da quarta luz acende sem o jogador")
	await puxar()
	await ouvir()
	confere(not jogo.sala.acesas[3], "repetir a alavanca não completa a quarta luz")
	await fazer(Regras.QUARTA_DAQUI)
	confere(not jogo.sala.acesas[3], "a parte do jogador, sozinha, não basta")
	confere(await ate(func() -> bool: return jogo.sala.acesas[3], 6.0), "o outro completa e a quarta luz acende sem ninguém puxar aqui")
	confere(await ate(func() -> bool: return jogo.fase == 5, 12.0), "a câmera começa a se afastar")
	confere(await ate(func() -> bool: return jogo.fase == 6, 50.0), "chega ao preto e ao fim")
	confere(not jogo.mundo.visible and not FileAccess.file_exists(jogo.arquivo), "nada fica na tela e a partida guardada some")


## Quem só repete um gesto não pode chegar ao contato por acaso.
func repetir_gesto() -> void:
	await duas_luzes()
	for i in 14:
		await puxar()
	confere(jogo._quantas_acesas() == 2 and not jogo.conversa.intrometeu, "repetir a alavanca não acende a terceira")
	confere(jogo.pista_nivel == 3, "e as pistas chegam ao máximo de 3")
	await fazer(Regras.TERCEIRA_ANTES)
	await fazer(Regras.TERCEIRA_AGORA)
	await fazer(Regras.TERCEIRA_ANTES)
	await fazer(Regras.TERCEIRA_AGORA)
	confere(jogo.fase == 3, "chega à quarta")
	for i in 14:
		await puxar()
		await espera(2.6)
	confere(jogo.conversa.etapa <= Conversa.Etapa.PERGUNTA and not jogo.sala.acesas[3], "na quarta, repetir a alavanca não vira conversa")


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


## Parado, ele recebe pistas, mas nada se resolve sozinho.
func ficar_calado() -> void:
	await ate_a_quarta()
	await espera(100.0)
	confere(jogo.pista_nivel >= 2, "parado, as pistas continuam")
	confere(not jogo.sala.acesas[3] and jogo.conversa.etapa <= Conversa.Etapa.PERGUNTA, "ninguém resolve por ele")
	await fazer([Vector2i(Regras.QUADRADO, 0)] as Array[Vector2i])
	confere(await ate(func() -> bool: return jogo.conversa.etapa == Conversa.Etapa.PERGUNTA, 15.0), "o outro pergunta")
	await fazer(Conversa.PERGUNTA)
	await espera(70.0)
	confere(jogo.conversa.etapa == Conversa.Etapa.CONTATO and not jogo.sala.acesas[3], "nem depois do contato")
	var fim: Array = jogo.memoria.rastros.slice(-3)
	confere(not fim.all(func(r: Dictionary) -> bool: return r.f == Regras.QUARTA_DE_LA), "o outro não enche a fila")


## Fechar e reabrir em cada etapa: a partida continua igual.
func reabrir() -> void:
	await acordar()
	await fechar_e_abrir("sem tentativa")
	await acordar()
	await fazer([Vector2i(2, 1), Vector2i(4, 0)] as Array[Vector2i])
	await fechar_e_abrir("com uma tentativa")
	confere(jogo.sala.encaixes == ([-1, 4, 2] as Array[int]) and jogo.sala.giros[2] == 1, "a mesa volta como estava")
	confere(jogo.papel.registros.size() == 1 and jogo.memoria.rastros.size() == 1, "o papel e a tela também")
	await fechar_e_abrir("de novo")
	jogo.queue_free()
	await process_frame
	DirAccess.remove_absolute("user://teste_reabrir.cfg")
	await abrir()
	await ate_a_quarta()
	await fazer([Vector2i(3, 0)] as Array[Vector2i])
	await ouvir()
	await ate(func() -> bool: return jogo.conversa.etapa == Conversa.Etapa.PERGUNTA, 15.0)
	await fechar_e_abrir("na pergunta")
	await tocar(Vector2(135, 300))
	confere(jogo.fase == 3 and jogo.conversa.etapa == Conversa.Etapa.PERGUNTA, "volta na quarta luz, no mesmo ponto da conversa")
	await espera(1.0)
	await tocar(Sala.MAQUINA)
	await espera(0.5)
	var linhas: Array = jogo.papel.ultimos()
	await tocar(Vector2(135, (Papel.FOLHA.position.y + 24 + Papel.ALTURA * 1.5) * 0.5))
	await espera(0.5)
	confere(jogo.sala.encaixes == linhas[1].encaixes and not jogo.papel.esta_aberto(), "tocar numa linha do papel refaz aquela mesa")
	await fazer(Conversa.PERGUNTA)
	await ate(func() -> bool: return jogo.memoria.ultima() == Regras.QUARTA_DE_LA, 20.0)
	await fechar_e_abrir("no contato")
	await tocar(Vector2(135, 300))
	await espera(1.0)
	await fazer(Regras.QUARTA_DAQUI)
	confere(await ate(func() -> bool: return jogo.sala.acesas[3], 6.0), "e a conversa termina normalmente")


func fechar_e_abrir(quando: String) -> void:
	jogo._salvar()
	var antes := [jogo.sala.encaixes.duplicate(), jogo.memoria.rastros.size(), jogo.conversa.etapa]
	jogo.queue_free()
	await process_frame
	await abrir()
	confere(antes == [jogo.sala.encaixes, jogo.memoria.rastros.size(), jogo.conversa.etapa], "reabrir %s" % quando)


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
