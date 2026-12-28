extends SceneTree
## Joga por toques simulados, do despertar ao fim, com o relógio acelerado e um arquivo de progresso separado.
## Uso: godot --headless -s teste_percurso.gd -- resposta | rapido | repetir | chute | calado | reabrir | pausa | maos |
## senha | dias | dias_ate_o_fim | dias_parado | dias_reabrir | conversa | conversa_b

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
	for k in f.size():
		var id := f[k].x
		if id == Regras.BURACO:
			continue
		await por(id, 2 - k)
		if Regras.gira(id):
			while jogo.sala.giros[id] != f[k].y:
				await tocar(Sala.ENCAIXES[2 - k])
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
	await fazer([Vector2i(1, 0)] as Array[Vector2i])
	confere(jogo.memoria.ultima() == [Vector2i(1, 0)] and jogo.papel.registros.size() == 1, "a tentativa aparece na tela e no papel")
	await fazer(Regras.PRIMEIRA)
	confere(jogo.sala.acesas[0], "luz 1 acende")
	var alheio := await ouvir()
	confere(Conversa.ALHEIOS.has(alheio), "surge um rastro que ninguém fez aqui")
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
		"maos":
			await conferir_maos()
		"senha":
			await senha_na_primeira()
		"dias":
			await conferir_dias()
		"dias_ate_o_fim":
			await dias_ate_o_fim()
		"dias_parado":
			await dias_parado()
		"dias_reabrir":
			await dias_reabrir()
		"conversa", "conversa_b":
			await capitulo_3(1 if roteiro == "conversa_b" else 0)
		"pausa":
			await duas_luzes()
			await conferir_pausa()
	print("%s: %d falhas" % [roteiro, falhas])
	DirAccess.remove_absolute("user://teste_%s.cfg" % roteiro)
	quit(1 if falhas else 0)


func com_buraco(f: Array) -> Array[Vector2i]:
	return [f[0], Vector2i(Regras.BURACO, 0), f[2]]


## Deixa o meio vazio e espera alguém preencher.
func pedir(f: Array) -> void:
	await fazer(com_buraco(f))
	confere(await ate(func() -> bool: return jogo.memoria.ultima() == f, 12.0), "alguém preenche o buraco com a estrela")
	await ate(func() -> bool: return not jogo.bloqueado or jogo.sala.acesas[3], 10.0)


func conversar() -> void:
	await espera(4.0)
	await fazer([Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.GOTA, 0)] as Array[Vector2i])
	await espera(5.0)
	confere(jogo.conversa.etapa == Conversa.Etapa.SOZINHO and jogo.memoria.ultimo_e_meu(), "sem buraco, ninguém responde")
	await pedir(Regras.QUARTA_ANTES)
	confere(jogo.sala.acesas.count(true) == 3 and jogo.papel.registros[-1].figura == com_buraco(Regras.QUARTA_ANTES), "a quarta luz só pisca, e no papel o buraco continua vazio")
	confere(jogo.memoria.rastros[-1].posta == 0 and jogo.conversa.etapa == Conversa.Etapa.COMPLETOU, "a peça tem a cor de quem a colocou")
	if roteiro == "resposta":  # a ordem importa: outra figura no meio desfaz
		await fazer([Vector2i(Regras.CIRCULO, 0)] as Array[Vector2i])
		await pedir(Regras.QUARTA_AGORA)
		confere(not jogo.sala.acesas[3], "a segunda sozinha não basta")
		await pedir(Regras.QUARTA_ANTES)
	await pedir(Regras.QUARTA_AGORA)
	confere(jogo.sala.acesas[3], "a quarta luz acende sem ninguém puxar aqui")
	confere(await ate(func() -> bool: return jogo.memoria.ultima() == ([Vector2i(Regras.CIRCULO, 0)] as Array[Vector2i]) and not jogo.memoria.ultimo_e_meu(), 12.0), "e alguém se apresenta")
	confere(await ate(func() -> bool: return jogo.fase == 5, 12.0), "a câmera começa a se afastar")
	confere(jogo.vizinha.na_mao == Regras.ESTRELA, "a pessoa ao lado tem na mão a peça que falta aqui")
	confere(await ate(func() -> bool: return jogo.vizinha.encaixes[1] == Regras.ESTRELA, 12.0) and not jogo.multidao.parada, "e a coloca na mesa dela, à vista do jogador")
	confere(await ate(func() -> bool: return jogo.memoria.rastros[-1].posta == 0, 6.0) and not jogo.multidao.parada, "a figura se completa em todas as telas")
	confere(await ate(func() -> bool: return jogo.fase == 6, 50.0), "chega ao preto e ao fim")
	confere(not jogo.mundo.visible and jogo.capitulo == 1, "nada fica na tela")
	jogo.queue_free()
	await process_frame
	await abrir()
	confere(jogo.capitulo == 2 and jogo.dias.execucao == 2 and jogo.papel.registros.size() > 5 and jogo.memoria.rastros.is_empty() and not jogo.sala.acesas.has(true), "a tentativa nº 2 começa do zero, só com o papel")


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
	confere(jogo.conversa.etapa == Conversa.Etapa.SOZINHO and not jogo.sala.acesas[3], "na quarta, repetir a alavanca não vira conversa")
	confere(jogo.pista_nivel == 3, "e as pistas chegam a 3 também ali")
	await montar(com_buraco(Regras.QUARTA_ANTES))
	for i in 6:
		await puxar()
		await espera(6.0)
	confere(not jogo.sala.acesas[3], "repetir o mesmo buraco não acende a quarta luz")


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
	confere(not jogo.sala.acesas[3] and jogo.conversa.etapa == Conversa.Etapa.SOZINHO, "ninguém resolve por ele")
	await pedir(Regras.QUARTA_ANTES)
	await espera(70.0)
	confere(jogo.pista_nivel >= 2 and not jogo.sala.acesas[3], "nem depois do contato")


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
	await fazer(com_buraco(Regras.QUARTA_ANTES))
	await fechar_e_abrir("com um buraco à espera")
	await tocar(Vector2(135, 300))
	confere(jogo.fase == 3, "volta na quarta luz")
	confere(await ate(func() -> bool: return jogo.memoria.ultima() == Regras.QUARTA_ANTES, 8.0), "e alguém ainda o preenche")
	await ate(func() -> bool: return not jogo.bloqueado, 10.0)
	await espera(1.0)
	await tocar(Sala.MAQUINA)
	await espera(0.5)
	var linhas: Array = jogo.papel.ultimos()
	await tocar(Vector2(135, (Papel.FOLHA.position.y + 24 + Papel.ALTURA * 1.5) * 0.5))
	await espera(0.5)
	confere(jogo.sala.encaixes == linhas[1].encaixes and not jogo.papel.esta_aberto(), "tocar numa linha do papel refaz aquela mesa")
	await fechar_e_abrir("depois da primeira peça")
	await tocar(Vector2(135, 300))
	await espera(1.0)
	await fazer(com_buraco(Regras.QUARTA_AGORA))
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


## A peça que sobra fica com ele, a de fora gira as de dentro, e o braço chega em tudo sem crescer.
func conferir_maos() -> void:
	await acordar()
	await por(3, 2)
	await por(0, 1)
	await por(4, 1)
	confere(jogo.sala.na_mao == 0 and jogo.sala.encaixes == ([-1, 4, 3] as Array[int]), "a peça que sobrou fica na mão")
	await espera(1.0)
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


## A senha vale desde a primeira tentativa, mesmo com outras figuras antes.
func senha_na_primeira() -> void:
	await acordar()
	await fazer(Regras.PRIMEIRA)
	for k: int in [1, 0, 1]:
		await fazer(Conversa.figura_de(Lingua.SENHA[k]))
	confere(jogo.fase == 2, "duas palavras certas ainda não abrem")
	confere(await ate(func() -> bool: return jogo.memoria.abre > 0.02, 3.0), "mas a tela mostra uma fresta")
	await montar(Conversa.figura_de(Lingua.SENHA[2]))
	await tocar(Sala.ALAVANCA)
	await ver_a_terra()


func ver_a_terra() -> void:
	confere(await ate(func() -> bool: return jogo.memoria.abre >= 1.0, 20.0), "a tela se abre")
	confere(await ate(func() -> bool: return jogo.lugar_da_terra.visible and jogo.terra.tempo > 1.0, 15.0), "a Terra aparece")
	var falas := {}
	await ate(func() -> bool:
		falas[jogo.terra.fala()] = true
		return jogo.fase == 6, 60.0)
	confere(jogo.fase == 6 and falas.size() == Terra.FALAS.size() + 1, "o filme passa inteiro e chega ao fim")
	confere(not FileAccess.file_exists(jogo.arquivo) and not jogo.mundo.visible, "a partida guardada some: ele volta à tentativa nº 1")


func escrever(palavra: int) -> void:
	await fazer(Conversa.figura_de(Lingua.SIMBOLOS[palavra]))


func abrir_capitulo_2() -> void:
	jogo.papel.registros = jogo._papel_do_capitulo_1()
	jogo._guardar_capitulo(2)
	jogo.queue_free()
	await process_frame
	await abrir()
	confere(jogo.capitulo == 2 and jogo.fase == 0, "abre no capítulo 2")
	jogo.dias.acaso.seed = 11
	jogo.dias.comecar()
	jogo.memoria.marcas = jogo.dias.marcas
	await acordar()


## Espera a pessoa do outro lado terminar de falar.
func calar(limite := 30.0) -> void:
	await ate(func() -> bool: return jogo.dias.fila.is_empty() and not jogo.executando, limite)


func disse(frase: Array) -> bool:
	return jogo.memoria.rastros.slice(-frase.size()).map(func(r: Dictionary) -> int: return Lingua.qual(r.f)) == frase


func acender_tudo() -> void:
	var m: Array = jogo.memoria.marcas
	await fazer(Conversa.figura_de(m[0][0]))
	await calar()
	await fazer(Conversa.figura_de(m[1][0]))
	await calar()
	await fazer(Conversa.figura_de(m[2][0]))
	await fazer(Conversa.figura_de(m[2][1]))
	await calar()
	confere(jogo.sala.acesas == ([true, true, true, false] as Array[bool]), "três luzes acesas")
	await pedir(m[3][0])
	await pedir(m[3][1])
	confere(jogo.sala.acesas[3], "a quarta precisa de outra pessoa, e acende")


func outro_dia(numero: int) -> void:
	confere(await ate(func() -> bool: return jogo.dias.execucao == numero and jogo.fase == 2, 60.0), "acorda na tentativa nº %d" % numero)
	confere(jogo.memoria.rastros.is_empty() and not jogo.sala.acesas.has(true) and jogo.memoria.apagados.size() == 3, "com a tela vazia, e o que foi apagado no vidro")


## Toca numa parte do papel, em unidades da tela.
func no_papel(r: Rect2) -> void:
	await tocar(r.get_center() * 0.5)
	await espera(0.2)


## Abre a página onde o símbolo está, toca nele e escolhe a opção.
func escolher(simbolo: int, opcao: int) -> void:
	var papel: Papel = jogo.papel
	if not papel.esta_aberto():
		await tocar(Sala.MAQUINA)
		await espera(0.5)
	for q in 3:
		var notas: Array = jogo.lingua.pagina(q)
		for i in notas.size():
			var k: int = notas[i].frase.find(simbolo)
			if k >= 0:
				await no_papel(papel.aba(q))
				await no_papel(papel.celula(i, k))
				confere(papel.pagina == q and papel.olhando == simbolo, "o símbolo abre as opções")
				await no_papel(papel.opcao(opcao))
				return
	confere(false, "o símbolo %d está no papel" % simbolo)


func decifrar() -> void:
	for s: int in jogo.lingua.vistos.duplicate():
		if not jogo.lingua.certas.has(s):
			await escolher(s, Lingua.OPCOES[s].find(Lingua.PALAVRAS[s]))
	if jogo.papel.esta_aberto():
		await no_papel(jogo.papel.aba(Papel.FECHAR))
	confere(not jogo.papel.esta_aberto() and jogo.lingua.por_ler() < 0, "tudo o que apareceu está lido")


## O caminho inteiro do capítulo 2: ler o que cada um anotou, escrever a primeira anotação e receber resposta.
func conferir_dias() -> void:
	await abrir_capitulo_2()
	var antes: Array = jogo.dias.marcas.duplicate(true)
	confere(await ate(func() -> bool: return disse([0]), 12.0), "ao acordar, alguém escreve")
	await calar()
	await tocar(Sala.MAQUINA)
	await espera(0.5)
	confere(jogo.papel.pagina == 0, "o papel abre na página de quem escreveu")
	await escolher(0, 0)
	confere(jogo.lingua.certas.is_empty() and jogo.lingua.riscadas == {0: [0]}, "a opção errada é riscada na hora")
	await no_papel(jogo.papel.opcao(0))
	await no_papel(jogo.papel.opcao(1))
	confere(jogo.lingua.certas == ([0] as Array[int]), "a certa se confirma sozinha")
	await no_papel(jogo.papel.aba(Papel.EU))
	await no_papel(jogo.papel.palavra(0))
	confere(not jogo.papel.esta_aberto() and Regras.figura(jogo.sala.encaixes, jogo.sala.giros) == Conversa.figura_de(Lingua.SIMBOLOS[0]), "a palavra entendida pode ser posta na mesa")
	confere(jogo.balao.ultimo == Capitulo2.ENTENDEU[0], "e ele comenta o que entendeu")
	await escrever(0)
	await escrever(4)
	confere(jogo.fase == 2 and jogo.capitulo == 2, "escrever a frase sem ter lido tudo não encerra")
	await calar()
	await fazer([Vector2i(Regras.MEIA, 0)] as Array[Vector2i])
	await calar()
	confere(disse([1]) and not jogo.memoria.ultimo_e_meu(), "palavra virada: alguém a escreve direito")
	await acender_tudo()
	await outro_dia(3)
	confere(jogo.dias.marcas != antes and jogo.memoria.marcas == jogo.dias.marcas, "as formas mudaram")
	await calar()
	confere(jogo.lingua.vistos.size() == 4, "quatro palavras apareceram")
	await decifrar()
	# Quem está do outro lado espera o fim de uma dupla
	var m: Array = jogo.memoria.marcas
	await fazer(Conversa.figura_de(m[0][0]))
	await fazer(Conversa.figura_de(m[2][0]))
	await espera(8.0)
	confere(jogo.memoria.ultima() == m[2][0], "ninguém se mete entre as duas figuras de uma luz")
	await fazer(Conversa.figura_de(m[2][1]))
	confere(jogo.sala.acesas[2], "e a terceira acende")
	await fazer(Conversa.figura_de(m[1][0]))
	await pedir(m[3][0])
	await pedir(m[3][1])
	await outro_dia(4)
	await calar()
	confere(jogo.lingua.vistos.size() == 5, "as cinco palavras apareceram")
	await decifrar()
	confere(jogo.balao.ultimo == Capitulo2.LEU_TUDO, "ele leu tudo, e percebe que nunca escreveu")
	await puxar_vazia()
	await calar()
	await a_primeira_anotacao()


## Com a mesa vazia, quem já entendeu "falta" escreve "falta".
func puxar_vazia() -> void:
	await montar([] as Array[Vector2i])
	await puxar()
	confere(jogo.minhas[-1] == Conversa.figura_de(Lingua.SIMBOLOS[3]), "a mesa vazia escreve falta")


func a_primeira_anotacao() -> void:
	await escrever(0)
	await montar(Conversa.figura_de(Lingua.SIMBOLOS[4]))
	await tocar(Sala.ALAVANCA)
	confere(await ate(func() -> bool: return jogo.fase == 4, 12.0), "a primeira anotação dele encerra o capítulo 2")
	confere(await ate(func() -> bool: return disse([4, 4, 4]) and jogo.memoria.rastros.slice(-3).map(func(r: Dictionary) -> int: return r.quem) == [0, 1, 2], 14.0), "e os três respondem, cada um na sua cor")
	confere(await ate(func() -> bool: return jogo.letreiro_modo == "salto" and jogo.salto > 4000.0, 40.0), "o número da tentativa dispara")
	confere(await ate(func() -> bool: return jogo.capitulo == 3 and roundi(jogo.salto) == 4812, 12.0), "até a nº 4.812")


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
	confere(escolhas == 2 and ditas.size() == Capitulo3.CENA.size() + 2, "a conversa passa inteira: %d falas" % ditas.size())
	confere(await ate(func() -> bool: return jogo.fase == 6 and jogo.letreiro_modo == "fim_da_abertura", 12.0), "e chega ao fim do protótipo")
	confere(not FileAccess.file_exists(jogo.arquivo), "a partida guardada some: ele volta à tentativa nº 1")


func capitulo_3(qual: int) -> void:
	jogo.dias.execucao = 4
	jogo._guardar_capitulo(3)
	await fechar_e_abrir("depois do salto")
	confere(jogo.capitulo == 3, "quem fecha no salto volta no capítulo 3")
	await tocar(Vector2(135, 300))
	await conversar_no_3(qual)


## Sem ler nada, os dias seguem; as anotações continuam no papel e ainda dá para terminar.
func dias_ate_o_fim() -> void:
	await abrir_capitulo_2()
	for d in range(2, 6):
		await acender_tudo()
		await outro_dia(d + 1)
	await calar()
	confere(jogo.capitulo == 2 and jogo.lingua.vistos.size() == 5 and jogo.lingua.certas.is_empty(), "nada se decifra sozinho")
	await decifrar()
	await a_primeira_anotacao()


func dias_parado() -> void:
	await abrir_capitulo_2()
	await espera(120.0)
	confere(jogo.dias.execucao == 2 and jogo.pista_nivel == 3 and not jogo.sala.acesas.has(true), "parado, só chegam pistas")
	confere(jogo.balao.ultimo == Capitulo2.PISTAS[0][2], "e a pista é da palavra que falta ler")
	for k in 12:
		await puxar()
	confere(jogo._quantas_acesas() == 0 and jogo.dias.execucao == 2, "repetir a alavanca não acende nada")
	var de_tras: Array = jogo.memoria.marcas.duplicate()
	await pedir(de_tras[3][0])
	await pedir(de_tras[3][1])
	confere(jogo.sala.acesas[3], "a quarta pode ser a primeira a acender")
	await fazer(Conversa.figura_de(de_tras[2][0]))
	await fazer(Conversa.figura_de(de_tras[2][1]))
	await fazer(Conversa.figura_de(de_tras[1][0]))
	await fazer(Conversa.figura_de(de_tras[0][0]))
	await outro_dia(3)
	confere(jogo.lingua.notas.any(func(v: Dictionary) -> bool: return v.quando == Capitulo2.QUANDO[4]), "com pressa, nenhuma frase se perde")


func dias_reabrir() -> void:
	await abrir_capitulo_2()
	await calar()
	await escolher(0, 1)
	await no_papel(jogo.papel.aba(Papel.FECHAR))
	await fazer(Conversa.figura_de(jogo.memoria.marcas[0][0]))
	var antes: Dictionary = jogo.dias.guardar().duplicate(true)
	await fechar_e_abrir("no meio do dia")
	confere(jogo.dias.guardar() == antes and jogo.sala.acesas[0] and jogo.memoria.marcas == jogo.dias.marcas, "marcas, conversa e luz voltam iguais")
	confere(jogo.lingua.certas == ([0] as Array[int]) and jogo.lingua.pagina(0).size() == 1, "e as anotações também")
	await tocar(Vector2(135, 300))
	confere(await ate(func() -> bool: return disse([1]), 12.0), "a frase que faltava ainda chega")
	await acender_tudo_o_que_falta()
	confere(await ate(func() -> bool: return jogo.dias.execucao == 3, 40.0), "o dia acaba")
	await espera(0.4)
	jogo.queue_free()
	await process_frame
	await abrir()
	confere(jogo.dias.execucao == 3 and jogo.fase == 0 and jogo.lingua.vistos.size() == 4, "fechar no escuro entre os dias não perde nada")
	await acordar()
	await calar()
	confere(disse([0, 2]), "e o dia começa com a frase dele")


func acender_tudo_o_que_falta() -> void:
	var m: Array = jogo.memoria.marcas
	await fazer(Conversa.figura_de(m[1][0]))
	await fazer(Conversa.figura_de(m[2][0]))
	await fazer(Conversa.figura_de(m[2][1]))
	await pedir(m[3][0])
	await pedir(m[3][1])
