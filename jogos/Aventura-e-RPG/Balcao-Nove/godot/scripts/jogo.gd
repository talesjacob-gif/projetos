extends Node
# Conduz a partida: título, abertura, quatro visitas, a caixa e os dois
# finais. Salva sozinho depois de cada passo importante.

signal sino_tocado
signal busca_terminou(resultado: String)
signal caixa_aberta

const ARQUIVO := "user://balcao_nove.json"
const VERSAO := 1
const H := preload("res://scripts/historia.gd")
const FORCA_SILHUETA := 0.85

@onready var cenario: Node2D = $Cenario
var ui: CanvasLayer

var dados: Dictionary = {}
var modo: String = "titulo"  # titulo, cena, livre, busca, caixa, fim
var ocupado: bool = false
var _visita_atual: Dictionary = {}
var _perguntas_feitas: Array = []
var _pistas: Array = []
var _contagem_coisas: Dictionary = {}

# Testes automáticos (só pela linha de comando).
var _auto: String = ""
var _auto_final: int = 0
var _capturas: Array = []


func _ready() -> void:
	ui = preload("res://scripts/interface.gd").new()
	add_child(ui)
	cenario.tocado.connect(_ao_tocar)
	ui.cracha_tocado.connect(_ao_cracha)
	ui.menu_pedido.connect(_ao_menu)
	_ler_argumentos()
	_carregar()
	_inicio()


# ---------------- salvamento ----------------

func _novo(terminou: bool = false, finais: Array = []) -> Dictionary:
	return {
		"versao": VERSAO, "etapa": "intro", "visita": 0,
		"acertos": [false, false, false, false], "entregues": ["", "", "", ""],
		"removidos": [], "estrelas": false, "registros": [],
		"som": Som.ligado, "terminou": terminou, "finais": finais, "nome": false,
	}


func _carregar() -> void:
	dados = _novo()
	if not FileAccess.file_exists(ARQUIVO):
		return
	var f := FileAccess.open(ARQUIVO, FileAccess.READ)
	if f == null:
		return
	var lido: Variant = JSON.parse_string(f.get_as_text())
	if lido is Dictionary and int(lido.get("versao", 0)) == VERSAO:
		for k in lido:
			dados[k] = lido[k]
		dados["visita"] = int(dados["visita"])
	Som.definir_ligado(bool(dados.get("som", true)))


func _salvar() -> void:
	dados["som"] = Som.ligado
	var f := FileAccess.open(ARQUIVO, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(dados))


func _tem_partida_salva() -> bool:
	return dados["etapa"] != "intro" or int(dados["visita"]) > 0


# ---------------- fluxo ----------------

func _inicio() -> void:
	modo = "titulo"
	ui.definir_nome_cracha("")
	Som.musica("musica", -3.0)
	ui.fade(0.0, 1.6)
	_marco("titulo", 2.0)
	var r: String = "novo" if _auto != "" else await ui.tela_titulo(_tem_partida_salva(), bool(dados["terminou"]))
	Som.comecar_ambiente()
	if r == "novo":
		dados = _novo(bool(dados["terminou"]), dados["finais"])
		_salvar()
	if bool(dados["nome"]):
		ui.definir_nome_cracha("BRUVO")
	await _partida()


func _partida() -> void:
	if dados["etapa"] == "intro":
		modo = "cena"
		await get_tree().create_timer(0.8).timeout
		await _rodar(H.INTRO)
		dados["etapa"] = "visitas"
		_salvar()
	while int(dados["visita"]) < 4:
		await _esperar_sino()
		await _visita(int(dados["visita"]))
	await _final()


func _esperar_sino() -> void:
	modo = "livre"
	Som.musica("musica", -4.0)
	cenario.mostrar_brilhos(["sino"])
	if int(dados["visita"]) == 0:
		ui.avisar("Explore o balcão. Quando quiser atender, toque no sino.", 5.0)
	_marco("livre", 1.5)
	if _auto != "":
		await get_tree().create_timer(0.2).timeout
	else:
		await sino_tocado
	cenario.mostrar_brilhos([])
	Som.tocar("sino", -2.0)


func _visita(i: int) -> void:
	var v: Dictionary = H.VISITAS[i]
	_visita_atual = v
	_perguntas_feitas = []
	_pistas = []
	modo = "cena"
	ui.mostrar_pedido("")
	Som.musica("musica", -13.0)
	cenario.luz_de_visita(true)
	await get_tree().create_timer(1.2).timeout
	cenario.silhueta.mostrar(v["tipo"])
	cenario.silhueta_forca(FORCA_SILHUETA, 1.8)
	await get_tree().create_timer(1.6).timeout
	_marco("visita%d" % i, 0.1)
	await _rodar(v["chegada"], v["quem"])
	var resultado := ""
	var r := await _conversar(v, false)
	if r != "nada":
		resultado = await _buscar(v)
	modo = "cena"
	ui.mostrar_pedido("")
	var acerto: bool = resultado == v["certo"]
	if acerto:
		Som.tocar("certo", -3.0)
		await _rodar(v["acerto"], v["quem"])
	elif resultado == "":
		await _rodar(v["nada"], v["quem"])
	else:
		Som.tocar("errado", -3.0)
		await _rodar(v["erros"].get(resultado, v["erro"]), v["quem"])
		await _rodar(v["erro_fim"], v["quem"])
	await _rodar(v["saida"], v["quem"])
	cenario.silhueta.sair()
	cenario.silhueta_forca(0.0, 1.6)
	cenario.luz_de_visita(false)
	Som.tocar("passos", -8.0, 0.9)
	var linha_resultado := "Nada encontrado."
	if resultado != "":
		linha_resultado = ("Entregue: " if acerto else "Levou: ") + String(H.OBJETOS[resultado]["nome"]).to_lower() + "."
	dados["registros"].append({"hora": v["hora"], "linhas": [String(v["hora"]) + ". " + String(v["registro"]), linha_resultado]})
	# Tudo da visita muda de uma vez, sem espera no meio, para que um
	# salvamento ao sair do app nunca guarde só metade dela.
	if resultado != "":
		dados["removidos"].append(resultado)
	dados["acertos"][i] = acerto
	dados["entregues"][i] = resultado
	dados["visita"] = i + 1
	_salvar()
	await get_tree().create_timer(1.6).timeout
	await _rodar(H.DEPOIS[i])


# Menu de perguntas pelo vidro. Devolve "procurar" ou "nada".
func _conversar(v: Dictionary, procurando: bool) -> String:
	while true:
		var opcoes: Array = []
		var indices: Array = []
		for k in v["perguntas"].size():
			if not _perguntas_feitas.has(k):
				opcoes.append(v["perguntas"][k]["texto"])
				indices.append(k)
		if procurando:
			opcoes.append("Vou continuar procurando.")
			opcoes.append("Não encontrei. Desculpe.")
		else:
			opcoes.append("Deixa comigo. Vou procurar." if indices.size() < v["perguntas"].size() else "Vou procurar.")
		var e := await _escolher(opcoes)
		if e < indices.size():
			var k: int = indices[e]
			_perguntas_feitas.append(k)
			await _rodar(v["perguntas"][k]["falas"], v["quem"])
			var pista: String = v["perguntas"][k]["pista"]
			if pista != "":
				_pistas.append(pista)
				ui.avisar("Pista anotada: " + pista, 2.4)
			continue
		if procurando:
			return "nada" if e == opcoes.size() - 1 else "procurar"
		await _rodar(v["procurar"], v["quem"])
		return "procurar"
	return "procurar"


func _texto_pedido() -> String:
	var t := "Procura: " + String(_visita_atual["pedido"])
	if not _pistas.is_empty():
		t += "\n" + " · ".join(_pistas)
	return t


func _buscar(v: Dictionary) -> String:
	modo = "busca"
	ui.mostrar_pedido(_texto_pedido())
	_atualizar_brilhos()
	if int(dados["visita"]) == 0:
		ui.avisar("Toque nas prateleiras para examinar. Toque no vidro para voltar a conversar.", 5.5)
	_marco("busca%d" % int(dados["visita"]), 1.5)
	if _auto != "":
		await get_tree().create_timer(0.2).timeout
		if _auto == "certo" and not dados["removidos"].has(v["certo"]):
			return v["certo"]
		if _auto == "nada":
			return ""
		var errados: Array = v["erros"].keys()
		return errados[0]
	var r: String = await busca_terminou
	cenario.mostrar_brilhos([])
	return r


func _atualizar_brilhos() -> void:
	var ids: Array = []
	for id in H.OBJETOS:
		if cenario.AREAS.has(id) and not dados["removidos"].has(id):
			ids.append(id)
	ids.append_array(["gaveta", "vidro"])
	cenario.mostrar_brilhos(ids)


func _final() -> void:
	modo = "cena"
	if dados["etapa"] != "final":
		dados["etapa"] = "final"
		_salvar()
	Som.musica("musica", -16.0)
	cenario.tremer_luz()
	cenario.definir_escuro(0.18, 2.0)
	await _rodar(H.FINAL_ABRE)
	cenario.destacar("caixa")
	modo = "caixa"
	ui.avisar("Toque na caixa acesa, lá no alto.", 5.0)
	_marco("caixa", 1.5)
	if _auto == "":
		await caixa_aberta
	cenario.destacar("")
	modo = "cena"
	Som.tocar("abrir", -2.0)
	Som.tocar("brilho", -4.0)
	if _auto == "":
		await ui.mostrar_desenho()
	else:
		ui.mostrar_desenho()
		_marco("desenho", 3.2)
		await get_tree().create_timer(3.4).timeout
		ui.painel_fechado.emit("")
	await get_tree().create_timer(0.5).timeout
	await ui.definir_nome_cracha("BRUVO", true)
	ui.brilho_cracha()
	dados["nome"] = true
	_salvar()
	await _rodar(H.FINAL_DEPOIS_DESENHO)

	Som.musica("final", -5.0)
	cenario.luz_de_visita(true)
	cenario.silhueta.mostrar("senhora")
	cenario.silhueta_forca(0.95, 2.5)
	cenario.vidro_transparente(1.0, 4.0)
	await get_tree().create_timer(2.5).timeout
	_marco("vidro_claro", 1.8)
	await _rodar(H.FINAL_CHEGADA, "Senhora")
	await _rodar(_lembrancas(), "Senhora")
	await _rodar(H.FINAL_PERGUNTA, "Senhora")
	var e := await _escolher(["Entregar o desenho e ficar.", "Sair com ela."])
	var titulo := ""
	if e == 0:
		titulo = "Ficar"
		await _rodar(H.FIM_FICAR, "Senhora")
		cenario.silhueta.sair()
		cenario.silhueta_forca(0.0, 2.0)
		await cenario.apagar_em_ordem(1.8 if _auto == "" else 0.3)
		ui.brilho_cracha()
		_marco("fim_ficar", 0.5)
		await _rodar(H.FIM_FICAR_LUZ)
		await ui.cracha_some(3.0).finished
	else:
		titulo = "Sair"
		await _rodar(H.FIM_SAIR, "Senhora")
		ui.cracha_some(1.5)
		cenario.silhueta.sair()
		cenario.silhueta_forca(0.0, 2.5)
		cenario.vidro_transparente(0.0, 4.0)
		cenario.luz_de_visita(false)
		await get_tree().create_timer(2.5).timeout
		_marco("fim_sair", 0.5)
		await _rodar(H.FIM_SAIR_TELEFONE.slice(0, 4))
		await _rodar(H.FIM_SAIR_TELEFONE.slice(4), "Uma voz")
	modo = "fim"
	var finais: Array = dados["finais"]
	if not finais.has(titulo):
		finais.append(titulo)
	var certos := 0
	for a in dados["acertos"]:
		if a:
			certos += 1
	var linhas := ["Coisas que voltaram para as mãos certas: %d de 4." % certos]
	if finais.size() < 2:
		linhas.append("Esta noite tem outro jeito de terminar.")
	else:
		linhas.append("Você viu os dois jeitos de terminar esta noite.")
	dados = _novo(true, finais)
	_salvar()
	_marco("tela_fim", 4.0)
	if _auto != "":
		ui.tela_fim(titulo, linhas)
		await get_tree().create_timer(4.5).timeout
		print("TESTE: fim alcançado: ", titulo, " | ", linhas[0])
		get_tree().quit()
		return
	await ui.tela_fim(titulo, linhas)
	await ui.fade(1.0, 1.2)
	get_tree().reload_current_scene()


func _lembrancas() -> Array:
	var itens: Array = []
	for k in 4:
		if dados["acertos"][k] or (k == 3 and bool(dados["estrelas"])):
			itens.append(H.LEMBRANCAS[k])
	if itens.size() >= 3:
		return [["fala", "Mas eu lembro de umas coisas."], ["fala", "Lembro de " + _juntar(itens) + "."],
			["fala", "Engraçado. Em todas elas tinha mais alguém comigo. Só não lembro o rosto."]]
	if itens.size() >= 1:
		return [["fala", "Lembro de pouca coisa. De " + _juntar(itens) + ". Pela metade."],
			["fala", "Tinha mais alguém, eu acho."]]
	return [["fala", "Eu não lembro de quase nada, moço."], ["fala", "Só que alguém me esperava."]]


func _juntar(itens: Array) -> String:
	if itens.size() == 1:
		return itens[0]
	return ", ".join(itens.slice(0, itens.size() - 1)) + " e " + String(itens[-1])


# ---------------- falas ----------------

func _rodar(linhas: Array, quem: String = "") -> void:
	for l in linhas:
		match String(l[0]):
			"fala":
				await _falar(quem, l[1])
			"narra":
				await _falar("", l[1])
			"gesto":
				cenario.silhueta.fazer(l[1])
			"som":
				Som.tocar(l[1], -4.0 if l[1] != "trem" else -6.0)
			"escolha":
				var ops: Array = l[1]
				var textos: Array = []
				for o in ops:
					textos.append(o[0])
				var e := await _escolher(textos)
				if String(ops[e][2]) != "":
					dados[ops[e][2]] = true
				await _rodar(ops[e][1], quem)
	ui.esconder_fala()


func _falar(quem: String, texto: String) -> void:
	if _auto != "":
		ui.falar(quem, texto)
		await get_tree().create_timer(0.03).timeout
		ui.esconder_fala()
		return
	await ui.falar(quem, texto)


func _escolher(opcoes: Array) -> int:
	if _auto != "":
		await get_tree().process_frame
		if String(opcoes[0]).begins_with("Entregar o desenho"):
			return _auto_final
		return 0
	return await ui.escolher(opcoes)


# ---------------- toques ----------------

func _ao_tocar(id: String) -> void:
	if id == "" or ocupado or ui.modal_aberto():
		return
	match modo:
		"livre":
			if id == "sino":
				sino_tocado.emit()
			else:
				_examinar(id, false)
		"busca":
			if id == "vidro":
				_voltar_a_conversar()
			elif id == "sino":
				ui.avisar(H.COISAS["sino_ocupado"][0])
			else:
				_examinar(id, true)
		"caixa":
			if id == "caixa":
				caixa_aberta.emit()
			else:
				_examinar(id, false)


func _examinar(id: String, pode_entregar: bool) -> void:
	ocupado = true
	Som.tocar("toque", -8.0, 1.0, 0.1)
	if H.OBJETOS.has(id):
		if dados["removidos"].has(id):
			ui.avisar("Esse já foi entregue. Na prateleira ficou só o desenho da poeira.")
		else:
			Som.tocar("papel", -12.0)
			var r: String = await ui.examinar(id, H.OBJETOS[id], cenario.AREAS[id], pode_entregar)
			if r == "entregar":
				ocupado = false
				busca_terminou.emit(id)
				return
	elif id == "registro":
		Som.tocar("papel", -3.0)
		await ui.abrir_livro(_paginas_do_livro())
	elif id == "gaveta":
		Som.tocar("abrir", -4.0)
		var itens: Array = []
		for g in H.GAVETA:
			if not dados["removidos"].has(g):
				itens.append(g)
		var escolhido: String = await ui.abrir_gaveta(itens)
		if escolhido != "":
			var r2: String = await ui.examinar(escolhido, H.OBJETOS[escolhido], Rect2(), pode_entregar)
			if r2 == "entregar":
				ocupado = false
				busca_terminou.emit(escolhido)
				return
	elif id == "luminaria":
		cenario.tremer_luz()
		Som.tocar("lampada", -6.0)
		_comentar("luminaria")
	elif id == "trem":
		Som.tocar("trem", -10.0)
		_comentar("trem")
	elif id == "vidro" or id == "caixa":
		_comentar(id)
	elif id == "sino":
		ui.avisar(H.COISAS["sino_ocupado"][0])
	ocupado = false


func _comentar(chave: String) -> void:
	var lista: Array = H.COISAS[chave]
	var n: int = _contagem_coisas.get(chave, 0)
	ui.avisar(lista[mini(n, lista.size() - 1)], 4.5)
	_contagem_coisas[chave] = n + 1


func _voltar_a_conversar() -> void:
	ocupado = true
	modo = "cena"
	cenario.mostrar_brilhos([])
	ui.mostrar_pedido("")
	var r := await _conversar(_visita_atual, true)
	ocupado = false
	if r == "nada":
		busca_terminou.emit("")
	else:
		modo = "busca"
		ui.mostrar_pedido(_texto_pedido())
		_atualizar_brilhos()


func _ao_cracha() -> void:
	if modo == "titulo" or ui.modal_aberto():
		return
	if bool(dados["nome"]):
		ui.avisar("BRUVO.", 3.0)
	else:
		_comentar("cracha")


func _ao_menu() -> void:
	if modo == "titulo" or ui.modal_aberto():
		return
	var r: String = await ui.abrir_menu()
	if r == "recomecar":
		if await ui.confirmar("Apagar este turno e voltar ao início?", "Recomeçar", "Voltar"):
			var finais: Array = dados["finais"]
			dados = _novo(bool(dados["terminou"]), finais)
			_salvar()
			get_tree().reload_current_scene()


func _paginas_do_livro() -> Array:
	var paginas: Array = [{"titulo": "Registro — noites anteriores", "linhas": H.REGISTRO_ANTIGO, "tremido": 0}]
	var regs: Array = dados["registros"]
	if regs.is_empty():
		paginas.append({"titulo": "Esta noite", "linhas": ["3h02. Começo do turno. Nada ainda."], "tremido": 1})
	for k in regs.size():
		paginas.append({"titulo": "Esta noite — " + String(regs[k]["hora"]), "linhas": regs[k]["linhas"], "tremido": k + 1})
	return paginas


func _notification(o: int) -> void:
	if o == NOTIFICATION_APPLICATION_FOCUS_OUT or o == NOTIFICATION_APPLICATION_PAUSED:
		if modo != "titulo" and modo != "fim" and _auto == "" and is_instance_valid(ui):
			_salvar()
			ui.mostrar_pausa()
			get_tree().paused = true


# ---------------- testes ----------------

# godot --path . -- --auto=certo|errado|nada --final=0|1 --capturas=livre,busca0
func _ler_argumentos() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--auto="):
			_auto = a.substr(7)
		elif a.begins_with("--final="):
			_auto_final = int(a.substr(8))
		elif a.begins_with("--capturas="):
			_capturas = a.substr(11).split(",")
		elif a == "--limpar":
			DirAccess.remove_absolute(ProjectSettings.globalize_path(ARQUIVO))


func _marco(nome: String, espera: float) -> void:
	if not _capturas.has(nome):
		return
	await get_tree().create_timer(espera).timeout
	get_viewport().get_texture().get_image().save_png("/tmp/cap_%s.png" % nome)
	print("TESTE: captura ", nome)
