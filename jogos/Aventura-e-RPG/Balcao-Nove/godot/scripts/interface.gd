extends CanvasLayer
# Tudo que fica por cima do cenário: falas, escolhas, painéis, crachá,
# título, pausa e fim. As funções com await devolvem quando o jogador toca.

signal avancou
signal escolheu(indice: int)
signal painel_fechado(resultado: String)
signal cracha_tocado
signal menu_pedido

const COR_TEXTO := Color(0.96, 0.88, 0.72)
const COR_NOME := Color(0.98, 0.72, 0.36)
const COR_PAINEL := Color(0.07, 0.055, 0.045, 0.88)
const COR_BORDA := Color(0.72, 0.5, 0.24, 0.85)
const VELOCIDADE_TEXTO := 55.0  # letras por segundo
const MARGEM := 56.0

var fonte: Font = preload("res://fontes/DejaVuSerif.ttf")
var fonte_italica: Font = preload("res://fontes/DejaVuSerif-Italic.ttf")
var fonte_negrito: Font = preload("res://fontes/DejaVuSerif-Bold.ttf")
var tex_fundo: Texture2D = preload("res://arte/fundo.jpg")

var raiz: Control
var _fala_caixa: PanelContainer
var _fala_nome: Label
var _fala_texto: RichTextLabel
var _fala_seta: Label
var _capturador: Control
var _escolhas: VBoxContainer
var _pedido: Label
var _aviso: Label
var _cracha: Button
var _cracha_nome: Label
var _botao_menu: Button
var _fade: ColorRect
var _modal: Control
var _digitando: bool = false
var _tempo_texto: float = 0.0
var _total_letras: int = 0


func _ready() -> void:
	layer = 10
	raiz = Control.new()
	raiz.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.theme = _tema()
	add_child(raiz)
	_montar_topo()
	_montar_fala()
	_fade = ColorRect.new()
	_fade.color = Color(0.0, 0.0, 0.0, 1.0)
	_fade.set_anchors_preset(Control.PRESET_FULL_RECT)
	_fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.add_child(_fade)


func _tema() -> Theme:
	var t := Theme.new()
	t.default_font = fonte
	t.default_font_size = 25
	var normal := _caixa(Color(0.16, 0.1, 0.06, 0.92), COR_BORDA, 10)
	var aperta := _caixa(Color(0.36, 0.22, 0.1, 0.95), Color(1.0, 0.78, 0.4), 10)
	for estado in ["normal", "hover", "focus"]:
		t.set_stylebox(estado, "Button", normal)
	t.set_stylebox("pressed", "Button", aperta)
	t.set_stylebox("disabled", "Button", _caixa(Color(0.1, 0.08, 0.06, 0.6), Color(0.4, 0.3, 0.2, 0.5), 10))
	t.set_stylebox("focus", "Button", StyleBoxEmpty.new())
	for cor in ["font_color", "font_hover_color", "font_focus_color", "font_hover_pressed_color"]:
		t.set_color(cor, "Button", COR_TEXTO)
	t.set_color("font_pressed_color", "Button", Color(1, 0.95, 0.8))
	t.set_color("font_color", "Label", COR_TEXTO)
	t.set_color("default_color", "RichTextLabel", COR_TEXTO)
	t.set_stylebox("panel", "PanelContainer", _caixa(COR_PAINEL, COR_BORDA, 14))
	return t


func _caixa(fundo: Color, borda: Color, raio: int) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = fundo
	s.border_color = borda
	s.set_border_width_all(2)
	s.set_corner_radius_all(raio)
	s.content_margin_left = 22
	s.content_margin_right = 22
	s.content_margin_top = 12
	s.content_margin_bottom = 12
	s.shadow_color = Color(0, 0, 0, 0.45)
	s.shadow_size = 10
	return s


func _botao(texto: String, largura: float = 0.0) -> Button:
	var b := Button.new()
	b.text = texto
	b.focus_mode = Control.FOCUS_NONE
	b.custom_minimum_size = Vector2(largura, 68)
	b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	b.pressed.connect(func() -> void: Som.tocar("toque", -6.0, 1.0, 0.08))
	return b


# ---------------- topo: crachá, pedido, som, menu ----------------

func _montar_topo() -> void:
	_cracha = Button.new()
	_cracha.focus_mode = Control.FOCUS_NONE
	_cracha.custom_minimum_size = Vector2(170, 80)
	_cracha.position = Vector2(MARGEM, 18)
	_cracha.size = Vector2(170, 80)
	var estilo := _caixa(Color(0.86, 0.8, 0.66, 0.95), Color(0.55, 0.42, 0.22), 6)
	estilo.content_margin_top = 6
	for e in ["normal", "hover", "pressed", "focus"]:
		_cracha.add_theme_stylebox_override(e, estilo)
	raiz.add_child(_cracha)
	var col := VBoxContainer.new()
	col.set_anchors_preset(Control.PRESET_FULL_RECT)
	col.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.alignment = BoxContainer.ALIGNMENT_CENTER
	col.add_theme_constant_override("separation", 0)
	_cracha.add_child(col)
	var topo := Label.new()
	topo.text = "BALCÃO NOVE"
	topo.add_theme_font_size_override("font_size", 14)
	topo.add_theme_color_override("font_color", Color(0.35, 0.2, 0.1))
	topo.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	topo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(topo)
	_cracha_nome = Label.new()
	_cracha_nome.text = " "
	_cracha_nome.add_theme_font_override("font", fonte_negrito)
	_cracha_nome.add_theme_font_size_override("font_size", 24)
	_cracha_nome.add_theme_color_override("font_color", Color(0.2, 0.12, 0.08))
	_cracha_nome.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_cracha_nome.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(_cracha_nome)
	var linha := ColorRect.new()
	linha.color = Color(0.35, 0.25, 0.15, 0.5)
	linha.custom_minimum_size = Vector2(110, 2)
	linha.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	linha.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(linha)
	var baixo := Label.new()
	baixo.text = "atendente"
	baixo.add_theme_font_override("font", fonte_italica)
	baixo.add_theme_font_size_override("font_size", 13)
	baixo.add_theme_color_override("font_color", Color(0.35, 0.2, 0.1))
	baixo.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	baixo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(baixo)
	_cracha.pressed.connect(func() -> void: cracha_tocado.emit())

	_botao_menu = _botao("")
	_botao_menu.custom_minimum_size = Vector2(76, 76)
	for k in 3:
		var barra := ColorRect.new()
		barra.color = COR_TEXTO
		barra.position = Vector2(22, 25 + k * 12)
		barra.size = Vector2(32, 4)
		barra.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_botao_menu.add_child(barra)
	_botao_menu.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	_botao_menu.position = Vector2(MARGEM - 16, -26 - 76)
	_botao_menu.pressed.connect(func() -> void: menu_pedido.emit())
	raiz.add_child(_botao_menu)

	_pedido = Label.new()
	_pedido.set_anchors_preset(Control.PRESET_CENTER_TOP)
	_pedido.position = Vector2(-240, 14)
	_pedido.size = Vector2(480, 0)
	_pedido.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_pedido.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_pedido.add_theme_font_size_override("font_size", 19)
	_pedido.add_theme_stylebox_override("normal", _caixa(Color(0.05, 0.05, 0.05, 0.7), Color(0.6, 0.45, 0.25, 0.6), 10))
	_pedido.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_pedido.visible = false
	raiz.add_child(_pedido)

	_aviso = Label.new()
	_aviso.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	_aviso.position = Vector2(-360, -120)
	_aviso.size = Vector2(720, 0)
	_aviso.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_aviso.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_aviso.add_theme_font_override("font", fonte_italica)
	_aviso.add_theme_font_size_override("font_size", 23)
	_aviso.add_theme_stylebox_override("normal", _caixa(Color(0.04, 0.04, 0.04, 0.72), Color(0, 0, 0, 0), 12))
	_aviso.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_aviso.modulate.a = 0.0
	raiz.add_child(_aviso)


func _texto_som() -> String:
	return "Som: ligado" if Som.ligado else "Som: desligado"


func mostrar_topo(sim: bool) -> void:
	_cracha.visible = sim
	_botao_menu.visible = sim


func definir_nome_cracha(nome: String, animar: bool = false) -> void:
	if not animar:
		_cracha_nome.text = nome if nome != "" else " "
		return
	_cracha_nome.text = ""
	for i in nome.length():
		_cracha_nome.text = nome.substr(0, i + 1)
		Som.tocar("toque", -10.0, 1.4 + i * 0.05)
		await get_tree().create_timer(0.28).timeout


func brilho_cracha() -> void:
	var t := create_tween().set_loops(4)
	t.tween_property(_cracha, "modulate", Color(1.6, 1.4, 1.0), 0.6)
	t.tween_property(_cracha, "modulate", Color.WHITE, 0.6)


func cracha_some(duracao: float) -> Tween:
	var t := create_tween()
	t.tween_property(_cracha, "modulate:a", 0.0, duracao)
	return t


func cracha_restaurar() -> void:
	_cracha.modulate = Color.WHITE


func mostrar_pedido(texto: String) -> void:
	_pedido.text = texto
	_pedido.visible = texto != ""


func avisar(texto: String, duracao: float = 3.5) -> void:
	_aviso.text = texto
	var t := create_tween()
	t.tween_property(_aviso, "modulate:a", 1.0, 0.3)
	t.tween_interval(duracao)
	t.tween_property(_aviso, "modulate:a", 0.0, 0.6)


func fade(alvo: float, duracao: float = 1.0) -> void:
	var t := create_tween()
	t.tween_property(_fade, "color:a", alvo, duracao)
	await t.finished


# ---------------- falas ----------------

func _montar_fala() -> void:
	_capturador = Control.new()
	_capturador.set_anchors_preset(Control.PRESET_FULL_RECT)
	_capturador.mouse_filter = Control.MOUSE_FILTER_STOP
	_capturador.visible = false
	_capturador.gui_input.connect(_toque_na_fala)
	raiz.add_child(_capturador)

	_fala_caixa = PanelContainer.new()
	_fala_caixa.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	_fala_caixa.offset_left = 150
	_fala_caixa.offset_right = -150
	_fala_caixa.offset_top = -180
	_fala_caixa.offset_bottom = -26
	_fala_caixa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_fala_caixa.visible = false
	raiz.add_child(_fala_caixa)
	var col := VBoxContainer.new()
	col.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_theme_constant_override("separation", 4)
	_fala_caixa.add_child(col)
	_fala_nome = Label.new()
	_fala_nome.add_theme_color_override("font_color", COR_NOME)
	_fala_nome.add_theme_font_size_override("font_size", 21)
	_fala_nome.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(_fala_nome)
	_fala_texto = RichTextLabel.new()
	_fala_texto.bbcode_enabled = true
	_fala_texto.fit_content = true
	_fala_texto.scroll_active = false
	_fala_texto.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_fala_texto.add_theme_font_size_override("normal_font_size", 28)
	_fala_texto.add_theme_font_size_override("italics_font_size", 27)
	_fala_texto.add_theme_font_override("italics_font", fonte_italica)
	_fala_texto.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(_fala_texto)
	_fala_seta = Label.new()
	_fala_seta.text = "▸"
	_fala_seta.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_fala_seta.add_theme_color_override("font_color", COR_NOME)
	_fala_seta.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(_fala_seta)

	_escolhas = VBoxContainer.new()
	_escolhas.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	_escolhas.grow_horizontal = Control.GROW_DIRECTION_BOTH
	_escolhas.grow_vertical = Control.GROW_DIRECTION_BEGIN
	_escolhas.offset_left = -360
	_escolhas.offset_right = 360
	_escolhas.offset_bottom = -26
	_escolhas.alignment = BoxContainer.ALIGNMENT_END
	_escolhas.add_theme_constant_override("separation", 10)
	_escolhas.visible = false
	raiz.add_child(_escolhas)


func falar(nome: String, texto: String) -> void:
	_fala_nome.text = nome
	_fala_nome.visible = nome != ""
	if nome == "":
		_fala_texto.text = "[i]" + texto + "[/i]"
	else:
		_fala_texto.text = "— " + texto
	_total_letras = _fala_texto.get_total_character_count()
	_fala_texto.visible_characters = 0
	_tempo_texto = 0.0
	_digitando = true
	_fala_seta.modulate.a = 0.0
	_fala_caixa.visible = true
	_capturador.visible = true
	await avancou


func esconder_fala() -> void:
	_fala_caixa.visible = false
	_capturador.visible = false


func _toque_na_fala(evento: InputEvent) -> void:
	if evento is InputEventMouseButton and evento.pressed and evento.button_index == MOUSE_BUTTON_LEFT:
		get_viewport().set_input_as_handled()
		if _digitando:
			_digitando = false
			_fala_texto.visible_characters = -1
			_fala_seta.modulate.a = 1.0
		else:
			avancou.emit()


func _process(delta: float) -> void:
	if _digitando:
		_tempo_texto += delta
		var n := int(_tempo_texto * VELOCIDADE_TEXTO)
		_fala_texto.visible_characters = n
		if n >= _total_letras:
			_digitando = false
			_fala_texto.visible_characters = -1
	if not _digitando and _fala_caixa.visible:
		_fala_seta.modulate.a = 0.5 + 0.5 * sin(Time.get_ticks_msec() / 250.0)


func escolher(opcoes: Array) -> int:
	esconder_fala()
	for filho in _escolhas.get_children():
		filho.queue_free()
	for i in opcoes.size():
		var b := _botao(str(opcoes[i]), 720)
		b.pressed.connect(func() -> void: escolheu.emit(i))
		_escolhas.add_child(b)
	_escolhas.visible = true
	_escolhas.modulate.a = 0.0
	create_tween().tween_property(_escolhas, "modulate:a", 1.0, 0.25)
	_escudo(0.4)
	var r: int = await escolheu
	_escolhas.visible = false
	return r


# ---------------- painéis ----------------

func _abrir_modal(largura: float, altura: float) -> PanelContainer:
	_fechar_modal()
	_modal = ColorRect.new()
	(_modal as ColorRect).color = Color(0, 0, 0, 0.55)
	_modal.set_anchors_preset(Control.PRESET_FULL_RECT)
	_modal.mouse_filter = Control.MOUSE_FILTER_STOP
	raiz.add_child(_modal)
	raiz.move_child(_modal, _fade.get_index())
	var p := PanelContainer.new()
	p.set_anchors_preset(Control.PRESET_CENTER)
	p.custom_minimum_size = Vector2(largura, altura)
	p.offset_left = -largura / 2.0
	p.offset_top = -altura / 2.0
	p.offset_right = largura / 2.0
	p.offset_bottom = altura / 2.0
	p.grow_horizontal = Control.GROW_DIRECTION_BOTH
	p.grow_vertical = Control.GROW_DIRECTION_BOTH
	_modal.add_child(p)
	_modal.modulate.a = 0.0
	create_tween().tween_property(_modal, "modulate:a", 1.0, 0.18)
	_escudo(0.35)
	return p


# Segura os toques por um instante quando algo novo aparece, para o mesmo
# toque que fechou uma fala não escolher uma opção sem querer.
func _escudo(tempo: float) -> void:
	var e := Control.new()
	e.set_anchors_preset(Control.PRESET_FULL_RECT)
	e.mouse_filter = Control.MOUSE_FILTER_STOP
	raiz.add_child(e)
	raiz.move_child(e, _fade.get_index())
	await get_tree().create_timer(tempo).timeout
	e.queue_free()


func _fechar_modal() -> void:
	if is_instance_valid(_modal):
		_modal.queue_free()
	_modal = null


func modal_aberto() -> bool:
	return is_instance_valid(_modal)


# Mostra um objeto. Devolve "entregar" ou "voltar".
func examinar(id: String, dados: Dictionary, area: Rect2, pode_entregar: bool) -> String:
	var p := _abrir_modal(960, 470)
	var linha := HBoxContainer.new()
	linha.add_theme_constant_override("separation", 26)
	p.add_child(linha)
	var quadro := PanelContainer.new()
	quadro.add_theme_stylebox_override("panel", _caixa(Color(0.02, 0.02, 0.02, 1), Color(0.55, 0.4, 0.2), 6))
	quadro.custom_minimum_size = Vector2(380, 380)
	quadro.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	linha.add_child(quadro)
	if area.size.x > 0.0:
		var lado := maxf(area.size.x, area.size.y) * 1.35
		var c := area.get_center()
		var r := Rect2(c - Vector2(lado, lado) / 2.0, Vector2(lado, lado))
		r.position.x = clampf(r.position.x, 0.0, 1536.0 - lado)
		r.position.y = clampf(r.position.y, 0.0, 864.0 - lado)
		var at := AtlasTexture.new()
		at.atlas = tex_fundo
		at.region = r
		var img := TextureRect.new()
		img.texture = at
		img.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		img.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		img.custom_minimum_size = Vector2(340, 340)
		quadro.add_child(img)
	else:
		var ic := preload("res://scripts/icone_objeto.gd").new()
		ic.id = id
		ic.custom_minimum_size = Vector2(340, 340)
		quadro.add_child(ic)
	var col := VBoxContainer.new()
	col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col.add_theme_constant_override("separation", 14)
	linha.add_child(col)
	var titulo := Label.new()
	titulo.text = dados.get("nome", "")
	titulo.add_theme_font_override("font", fonte_negrito)
	titulo.add_theme_font_size_override("font_size", 32)
	titulo.add_theme_color_override("font_color", COR_NOME)
	col.add_child(titulo)
	var texto := Label.new()
	texto.text = dados.get("texto", "")
	texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	texto.add_theme_font_size_override("font_size", 25)
	texto.size_flags_vertical = Control.SIZE_EXPAND_FILL
	texto.custom_minimum_size = Vector2(480, 0)
	col.add_child(texto)
	var botoes := HBoxContainer.new()
	botoes.add_theme_constant_override("separation", 14)
	col.add_child(botoes)
	var voltar := _botao("Devolver à prateleira" if pode_entregar else "Voltar", 230)
	voltar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	voltar.pressed.connect(func() -> void: painel_fechado.emit("voltar"))
	botoes.add_child(voltar)
	if pode_entregar:
		var entregar := _botao("Entregar", 200)
		entregar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		entregar.add_theme_color_override("font_color", Color(1, 0.86, 0.55))
		entregar.pressed.connect(func() -> void: painel_fechado.emit("entregar"))
		botoes.add_child(entregar)
	var r2: String = await painel_fechado
	_fechar_modal()
	return r2


# A gaveta do balcão, com as coisas miúdas. Devolve o id tocado ou "".
func abrir_gaveta(itens: Array) -> String:
	var p := _abrir_modal(900, 420)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 16)
	p.add_child(col)
	var titulo := Label.new()
	titulo.text = "Gaveta do balcão"
	titulo.add_theme_font_override("font", fonte_negrito)
	titulo.add_theme_font_size_override("font_size", 30)
	titulo.add_theme_color_override("font_color", COR_NOME)
	col.add_child(titulo)
	var linha := HBoxContainer.new()
	linha.alignment = BoxContainer.ALIGNMENT_CENTER
	linha.add_theme_constant_override("separation", 18)
	linha.size_flags_vertical = Control.SIZE_EXPAND_FILL
	col.add_child(linha)
	if itens.is_empty():
		var vazio := Label.new()
		vazio.text = "Vazia. Só um cheiro de madeira velha."
		vazio.add_theme_font_override("font", fonte_italica)
		linha.add_child(vazio)
	for id in itens:
		var b := Button.new()
		b.focus_mode = Control.FOCUS_NONE
		b.custom_minimum_size = Vector2(180, 200)
		b.pressed.connect(func() -> void:
			Som.tocar("toque", -6.0)
			painel_fechado.emit(id))
		var ic := preload("res://scripts/icone_objeto.gd").new()
		ic.id = id
		ic.set_anchors_preset(Control.PRESET_FULL_RECT)
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(ic)
		linha.add_child(b)
	var fechar := _botao("Fechar a gaveta", 300)
	fechar.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	fechar.pressed.connect(func() -> void: painel_fechado.emit(""))
	col.add_child(fechar)
	var r: String = await painel_fechado
	_fechar_modal()
	return r


func abrir_livro(paginas: Array) -> void:
	var p := _abrir_modal(820, 600)
	p.add_theme_stylebox_override("panel", _caixa(Color(0.1, 0.07, 0.05, 0.96), COR_BORDA, 10))
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 10)
	p.add_child(col)
	var livro := preload("res://scripts/livro.gd").new()
	livro.paginas = paginas
	livro.pagina = paginas.size() - 1
	livro.custom_minimum_size = Vector2(760, 440)
	livro.size_flags_vertical = Control.SIZE_EXPAND_FILL
	col.add_child(livro)
	var botoes := HBoxContainer.new()
	botoes.add_theme_constant_override("separation", 14)
	col.add_child(botoes)
	var ant := _botao("‹ Página", 200)
	var prox := _botao("Página ›", 200)
	var fechar := _botao("Fechar o livro", 260)
	fechar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	botoes.add_child(ant)
	botoes.add_child(fechar)
	botoes.add_child(prox)
	var atualizar := func() -> void:
		ant.disabled = livro.pagina <= 0
		prox.disabled = livro.pagina >= paginas.size() - 1
		livro.queue_redraw()
	ant.pressed.connect(func() -> void:
		livro.pagina = maxi(0, livro.pagina - 1)
		Som.tocar("papel", -4.0)
		atualizar.call())
	prox.pressed.connect(func() -> void:
		livro.pagina = mini(paginas.size() - 1, livro.pagina + 1)
		Som.tocar("papel", -4.0)
		atualizar.call())
	fechar.pressed.connect(func() -> void: painel_fechado.emit(""))
	atualizar.call()
	await painel_fechado
	_fechar_modal()


func mostrar_desenho() -> void:
	var p := _abrir_modal(780, 600)
	p.add_theme_stylebox_override("panel", _caixa(Color(0.1, 0.07, 0.05, 0.0), Color(0, 0, 0, 0), 0))
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 12)
	p.add_child(col)
	var d := preload("res://scripts/desenho.gd").new()
	d.custom_minimum_size = Vector2(740, 500)
	col.add_child(d)
	var ok := _botao("Guardar o desenho", 320)
	ok.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	ok.modulate.a = 0.0
	ok.disabled = true
	ok.pressed.connect(func() -> void: painel_fechado.emit(""))
	col.add_child(ok)
	var t := ok.create_tween()
	t.tween_interval(3.0)
	t.tween_property(ok, "modulate:a", 1.0, 0.8)
	t.tween_callback(ok.set.bind("disabled", false))
	await painel_fechado
	_fechar_modal()


# Menu do jogo. Devolve "continuar" ou "recomecar".
func abrir_menu() -> String:
	var p := _abrir_modal(560, 440)
	var col := VBoxContainer.new()
	col.alignment = BoxContainer.ALIGNMENT_CENTER
	col.add_theme_constant_override("separation", 16)
	p.add_child(col)
	var t := Label.new()
	t.text = "Pausa"
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.add_theme_font_override("font", fonte_negrito)
	t.add_theme_font_size_override("font_size", 32)
	t.add_theme_color_override("font_color", COR_NOME)
	col.add_child(t)
	var dica := Label.new()
	dica.text = "O jogo salva sozinho a cada visita."
	dica.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	dica.add_theme_font_size_override("font_size", 20)
	col.add_child(dica)
	var b1 := _botao("Continuar", 420)
	b1.pressed.connect(func() -> void: painel_fechado.emit("continuar"))
	col.add_child(b1)
	var bs := _botao(_texto_som(), 420)
	bs.pressed.connect(func() -> void:
		Som.definir_ligado(not Som.ligado)
		bs.text = _texto_som())
	col.add_child(bs)
	var b2 := _botao("Recomeçar o turno do zero", 420)
	b2.pressed.connect(func() -> void: painel_fechado.emit("recomecar"))
	col.add_child(b2)
	var r: String = await painel_fechado
	_fechar_modal()
	return r


func confirmar(pergunta: String, sim: String, nao: String) -> bool:
	var p := _abrir_modal(620, 300)
	var col := VBoxContainer.new()
	col.alignment = BoxContainer.ALIGNMENT_CENTER
	col.add_theme_constant_override("separation", 18)
	p.add_child(col)
	var t := Label.new()
	t.text = pergunta
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	col.add_child(t)
	var linha := HBoxContainer.new()
	linha.add_theme_constant_override("separation", 14)
	col.add_child(linha)
	var bn := _botao(nao, 260)
	bn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bn.pressed.connect(func() -> void: painel_fechado.emit("nao"))
	linha.add_child(bn)
	var bs := _botao(sim, 260)
	bs.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bs.pressed.connect(func() -> void: painel_fechado.emit("sim"))
	linha.add_child(bs)
	var r: String = await painel_fechado
	_fechar_modal()
	return r == "sim"


# ---------------- título e fim ----------------

# Devolve "novo" ou "continuar".
func tela_titulo(tem_jogo_salvo: bool, terminou_antes: bool) -> String:
	mostrar_topo(false)
	var tela := Control.new()
	tela.set_anchors_preset(Control.PRESET_FULL_RECT)
	tela.mouse_filter = Control.MOUSE_FILTER_STOP
	raiz.add_child(tela)
	raiz.move_child(tela, _fade.get_index())
	var escuro := ColorRect.new()
	escuro.set_anchors_preset(Control.PRESET_FULL_RECT)
	escuro.color = Color(0.01, 0.02, 0.03, 0.45)
	escuro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tela.add_child(escuro)
	var col := VBoxContainer.new()
	col.set_anchors_preset(Control.PRESET_CENTER)
	col.grow_horizontal = Control.GROW_DIRECTION_BOTH
	col.grow_vertical = Control.GROW_DIRECTION_BOTH
	col.offset_left = -330
	col.offset_right = 330
	col.offset_top = -230
	col.offset_bottom = 230
	col.alignment = BoxContainer.ALIGNMENT_CENTER
	col.add_theme_constant_override("separation", 14)
	tela.add_child(col)
	var titulo := Label.new()
	titulo.text = "Balcão Nove"
	titulo.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	titulo.add_theme_font_override("font", fonte_italica)
	titulo.add_theme_font_size_override("font_size", 76)
	titulo.add_theme_color_override("font_color", Color(1.0, 0.86, 0.58))
	titulo.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.7))
	titulo.add_theme_constant_override("shadow_offset_y", 4)
	titulo.add_theme_constant_override("shadow_outline_size", 10)
	col.add_child(titulo)
	var sub := Label.new()
	sub.text = "achados e perdidos · três da manhã"
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.add_theme_font_size_override("font_size", 24)
	sub.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.8))
	sub.add_theme_constant_override("shadow_outline_size", 8)
	col.add_child(sub)
	var espaco := Control.new()
	espaco.custom_minimum_size = Vector2(0, 30)
	col.add_child(espaco)
	if tem_jogo_salvo:
		var bc := _botao("Continuar o turno", 460)
		bc.pressed.connect(func() -> void: painel_fechado.emit("continuar"))
		col.add_child(bc)
	var bn := _botao("Recomeçar o turno" if tem_jogo_salvo or terminou_antes else "Começar o turno", 460)
	bn.pressed.connect(func() -> void: painel_fechado.emit("novo"))
	col.add_child(bn)
	var dica := Label.new()
	dica.text = "Melhor com som. Gire o celular de lado."
	dica.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	dica.add_theme_font_override("font", fonte_italica)
	dica.add_theme_font_size_override("font_size", 19)
	dica.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.8))
	dica.add_theme_constant_override("shadow_outline_size", 8)
	col.add_child(dica)
	var r: String = await painel_fechado
	if r == "novo" and tem_jogo_salvo:
		tela.visible = false
		var certeza := await confirmar("Apagar o turno salvo e começar do início?", "Começar de novo", "Voltar")
		if not certeza:
			tela.queue_free()
			return await tela_titulo(tem_jogo_salvo, terminou_antes)
	var t := create_tween()
	t.tween_property(tela, "modulate:a", 0.0, 0.8)
	t.tween_callback(tela.queue_free)
	mostrar_topo(true)
	return r


func tela_fim(titulo_fim: String, linhas: Array) -> void:
	mostrar_topo(false)
	var tela := ColorRect.new()
	tela.color = Color(0.01, 0.015, 0.02, 0.0)
	tela.set_anchors_preset(Control.PRESET_FULL_RECT)
	tela.mouse_filter = Control.MOUSE_FILTER_STOP
	raiz.add_child(tela)
	raiz.move_child(tela, _fade.get_index())
	var col := VBoxContainer.new()
	col.set_anchors_preset(Control.PRESET_CENTER)
	col.grow_horizontal = Control.GROW_DIRECTION_BOTH
	col.grow_vertical = Control.GROW_DIRECTION_BOTH
	col.offset_left = -380
	col.offset_right = 380
	col.offset_top = -240
	col.offset_bottom = 240
	col.alignment = BoxContainer.ALIGNMENT_CENTER
	col.add_theme_constant_override("separation", 16)
	col.modulate.a = 0.0
	tela.add_child(col)
	var t1 := Label.new()
	t1.text = titulo_fim
	t1.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t1.add_theme_font_override("font", fonte_italica)
	t1.add_theme_font_size_override("font_size", 64)
	t1.add_theme_color_override("font_color", Color(1.0, 0.86, 0.58))
	col.add_child(t1)
	for l in linhas:
		var lb := Label.new()
		lb.text = str(l)
		lb.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lb.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		lb.add_theme_font_size_override("font_size", 24)
		col.add_child(lb)
	var espaco := Control.new()
	espaco.custom_minimum_size = Vector2(0, 24)
	col.add_child(espaco)
	var b := _botao("Voltar ao início", 420)
	b.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	b.pressed.connect(func() -> void: painel_fechado.emit("fim"))
	col.add_child(b)
	var t := create_tween()
	t.tween_property(tela, "color:a", 0.82, 2.0)
	t.tween_property(col, "modulate:a", 1.0, 1.5)
	await painel_fechado
	tela.queue_free()


# ---------------- pausa ao sair do app ----------------

var _pausa: Control


func mostrar_pausa() -> void:
	if is_instance_valid(_pausa):
		return
	_pausa = ColorRect.new()
	(_pausa as ColorRect).color = Color(0, 0, 0, 0.7)
	_pausa.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pausa.mouse_filter = Control.MOUSE_FILTER_STOP
	_pausa.process_mode = Node.PROCESS_MODE_ALWAYS
	raiz.add_child(_pausa)
	var l := Label.new()
	l.text = "Pausado.\nToque para voltar ao balcão."
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.set_anchors_preset(Control.PRESET_FULL_RECT)
	l.add_theme_font_size_override("font_size", 32)
	_pausa.add_child(l)
	_pausa.gui_input.connect(func(e: InputEvent) -> void:
		if e is InputEventMouseButton and e.pressed:
			get_tree().paused = false
			_pausa.queue_free())
