class_name Interface
extends CanvasLayer
# Tudo o que fica por cima do jogo: falas, escolhas, objetivo, óleo,
# botões de som e pausa, cartões de narração, título e a mesa dos baús.

signal avancou
signal escolheu(indice: int)
signal pediu_pausa
signal pediu_continuar
signal pediu_recomecar
signal som_trocado(ligado: bool)
signal titulo_escolheu(opcao: String)
signal marcou(indice: int)
signal escolheu_bau(indice: int)
signal confirmou_bau(indice: int)

const MARGEM := 72.0
const VEL_TEXTO := 42.0
const AMBAR := Color(1.0, 0.80, 0.42)
const PAPEL := Color(0.97, 0.93, 0.84)

var tema: Theme
var _raiz: Control
var _bloqueio: Control
var _caixa: PanelContainer
var _nome: Label
var _texto: Label
var _seta: Control
var _escolhas: VBoxContainer
var _objetivo: Label
var _objetivo_caixa: PanelContainer
var _oleo: Control
var _oleo_n: int = 3
var _oleo_piscar: float = 0.0
var _botao_som: Button
var _botao_pausa: Button
var _cartao: Control
var _cartao_titulo: Label
var _cartao_texto: Label
var _cartao_dica: Label
var _escuro: ColorRect
var _titulo: Control
var _pausa: Control
var _aviso: Label
var _mesa: Control
var _placa: Label
var _dica_mesa: Label
var _cartas: Array[Button] = []
var _marcas: Array[Label] = []
var _confirmar: Button
var _seletores: Array[Button] = []

var _digitando: bool = false
var _esperando: String = ""   # "", "fala", "cartao"
var _visiveis: float = 0.0
var _voz: String = ""
var _ultima_letra: int = 0
var _t: float = 0.0
var _marcas_estado: Array = [0, 0, 0]
var _bau_escolhido: int = -1


func _ready() -> void:
	layer = 10
	process_mode = Node.PROCESS_MODE_ALWAYS
	_criar_tema()
	_raiz = Control.new()
	_raiz.set_anchors_preset(Control.PRESET_FULL_RECT)
	_raiz.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_raiz.theme = tema
	add_child(_raiz)
	_criar_hud()
	_criar_bloqueio()
	_criar_caixa()
	_criar_escolhas()
	_criar_mesa()
	_criar_cartao()
	_criar_aviso()
	_criar_titulo()
	_criar_pausa()
	_escuro = ColorRect.new()
	_escuro.color = Color(0.0, 0.0, 0.02, 1.0)
	_escuro.set_anchors_preset(Control.PRESET_FULL_RECT)
	_escuro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_raiz.add_child(_escuro)


# ---------------------------------------------------------------- tema

func _caixa_estilo(fundo: Color, borda: Color, raio: int = 18, largura_borda: int = 3) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = fundo
	s.border_color = borda
	s.set_border_width_all(largura_borda)
	s.set_corner_radius_all(raio)
	s.content_margin_left = 26
	s.content_margin_right = 26
	s.content_margin_top = 16
	s.content_margin_bottom = 16
	s.shadow_color = Color(0, 0, 0, 0.35)
	s.shadow_size = 8
	return s


func _criar_tema() -> void:
	tema = Theme.new()
	tema.default_font_size = 30
	tema.set_color("font_color", "Label", PAPEL)
	tema.set_color("font_color", "Button", Color(0.12, 0.09, 0.06))
	tema.set_color("font_hover_color", "Button", Color(0.12, 0.09, 0.06))
	tema.set_color("font_pressed_color", "Button", Color(0.12, 0.09, 0.06))
	tema.set_color("font_focus_color", "Button", Color(0.12, 0.09, 0.06))
	tema.set_font_size("font_size", "Button", 30)
	var normal := _caixa_estilo(AMBAR, Color(0.55, 0.36, 0.12), 20, 3)
	var apertado := _caixa_estilo(AMBAR.darkened(0.15), Color(0.55, 0.36, 0.12), 20, 3)
	tema.set_stylebox("normal", "Button", normal)
	tema.set_stylebox("hover", "Button", normal)
	tema.set_stylebox("pressed", "Button", apertado)
	tema.set_stylebox("focus", "Button", StyleBoxEmpty.new())
	tema.set_stylebox("panel", "PanelContainer", _caixa_estilo(Color(0.05, 0.07, 0.13, 0.90), Color(0.85, 0.66, 0.35, 0.8)))


func _rotulo(texto: String, tam: int, cor: Color = PAPEL) -> Label:
	var l := Label.new()
	l.text = texto
	l.add_theme_font_size_override("font_size", tam)
	l.add_theme_color_override("font_color", cor)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l


func _botao(texto: String, largura: float = 360.0) -> Button:
	var b := Button.new()
	b.text = texto
	b.custom_minimum_size = Vector2(largura, 88)
	b.focus_mode = Control.FOCUS_NONE
	b.pressed.connect(func() -> void: Som.tocar("toque", -6.0))
	return b


# ---------------------------------------------------------------- HUD

class Desenho extends Control:
	var pintor: Callable
	func _draw() -> void:
		if pintor.is_valid():
			pintor.call(self)


func _criar_hud() -> void:
	_objetivo_caixa = PanelContainer.new()
	_objetivo_caixa.position = Vector2(MARGEM, 22)
	_objetivo_caixa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_objetivo_caixa.add_theme_stylebox_override("panel", _caixa_estilo(Color(0.04, 0.06, 0.11, 0.72), Color(0.85, 0.66, 0.35, 0.5), 16, 2))
	_objetivo = _rotulo("", 24, Color(0.98, 0.90, 0.72))
	_objetivo_caixa.add_child(_objetivo)
	_raiz.add_child(_objetivo_caixa)
	_oleo = Desenho.new()
	_oleo.pintor = _pintar_oleo
	_oleo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_oleo.size = Vector2(200, 60)
	_raiz.add_child(_oleo)
	_botao_pausa = _botao_icone(_pintar_icone_pausa)
	_botao_pausa.pressed.connect(func() -> void: pediu_pausa.emit())
	_botao_som = _botao_icone(_pintar_icone_som)
	_botao_som.pressed.connect(func() -> void:
		Som.definir_ligado(not Som.ligado)
		_botao_som.queue_redraw()
		som_trocado.emit(Som.ligado))
	mostrar_hud(false)


func _botao_icone(pintor: Callable) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(88, 88)
	b.size = Vector2(88, 88)
	b.focus_mode = Control.FOCUS_NONE
	var estilo := _caixa_estilo(Color(0.04, 0.06, 0.11, 0.72), Color(0.85, 0.66, 0.35, 0.6), 44, 2)
	b.add_theme_stylebox_override("normal", estilo)
	b.add_theme_stylebox_override("hover", estilo)
	b.add_theme_stylebox_override("pressed", _caixa_estilo(Color(0.15, 0.12, 0.08, 0.9), AMBAR, 44, 2))
	var d := Desenho.new()
	d.pintor = pintor
	d.mouse_filter = Control.MOUSE_FILTER_IGNORE
	d.set_anchors_preset(Control.PRESET_FULL_RECT)
	b.add_child(d)
	b.set_meta("desenho", d)
	_raiz.add_child(b)
	return b


func _pintar_icone_pausa(c: Control) -> void:
	var m := c.size * 0.5
	c.draw_rect(Rect2(m + Vector2(-14, -16), Vector2(9, 32)), PAPEL)
	c.draw_rect(Rect2(m + Vector2(5, -16), Vector2(9, 32)), PAPEL)


func _pintar_icone_som(c: Control) -> void:
	var m := c.size * 0.5 + Vector2(-6, 0)
	c.draw_colored_polygon(PackedVector2Array([m + Vector2(-16, -8), m + Vector2(-6, -8), m + Vector2(6, -18), m + Vector2(6, 18), m + Vector2(-6, 8), m + Vector2(-16, 8)]), PAPEL)
	if Som.ligado:
		c.draw_arc(m + Vector2(8, 0), 10.0, -0.9, 0.9, 8, PAPEL, 3.0)
		c.draw_arc(m + Vector2(8, 0), 18.0, -0.9, 0.9, 10, PAPEL, 3.0)
	else:
		c.draw_line(m + Vector2(12, -10), m + Vector2(28, 10), Color(1.0, 0.5, 0.4), 4.0)
		c.draw_line(m + Vector2(28, -10), m + Vector2(12, 10), Color(1.0, 0.5, 0.4), 4.0)


func _pintar_oleo(c: Control) -> void:
	for i in 3:
		var centro := Vector2(22 + i * 46, 32)
		var cheia := i < _oleo_n
		var cor := Color(1.0, 0.72, 0.25) if cheia else Color(0.3, 0.3, 0.35, 0.7)
		if not cheia and _oleo_piscar > 0.0 and i == _oleo_n:
			cor = Color(1.0, 0.3, 0.2, _oleo_piscar)
		var pts := PackedVector2Array([centro + Vector2(0, -22)])
		for k in 13:
			var a := -0.35 + k / 12.0 * (PI + 0.7)
			pts.append(centro + Vector2(cos(a), sin(a)) * 13.0 + Vector2(0, 2))
		c.draw_colored_polygon(pts, cor)
		c.draw_polyline(pts + PackedVector2Array([pts[0]]), Color(0.1, 0.08, 0.05, 0.8), 2.0)
		if cheia:
			c.draw_circle(centro + Vector2(-4, 0), 3.0, Color(1, 1, 0.9, 0.8))


func mostrar_hud(sim: bool) -> void:
	_objetivo_caixa.visible = sim and _objetivo.text != ""
	_oleo.visible = sim
	_botao_pausa.visible = sim


func objetivo(texto: String) -> void:
	_objetivo.text = texto
	_objetivo_caixa.visible = _oleo.visible and texto != ""
	_objetivo_caixa.reset_size()
	if texto != "":
		_objetivo_caixa.modulate = Color(1.6, 1.4, 1.0)
		create_tween().tween_property(_objetivo_caixa, "modulate", Color.WHITE, 0.8)


func oleo(n: int, perdeu: bool = false) -> void:
	_oleo_n = n
	if perdeu:
		_oleo_piscar = 1.0
		Som.tocar("oleo", -2.0)
	_oleo.queue_redraw()


func _posicionar() -> void:
	var tela := get_viewport().get_visible_rect().size
	_botao_som.position = Vector2(tela.x - MARGEM - 88, 18)
	_botao_pausa.position = Vector2(tela.x - MARGEM - 88 - 104, 18)
	_oleo.position = Vector2(MARGEM + 4, 22 + (_objetivo_caixa.size.y + 8 if _objetivo_caixa.visible else 0.0))
	_caixa.position = Vector2(MARGEM, tela.y - 190)
	_caixa.size = Vector2(tela.x - MARGEM * 2, 172)
	_escolhas.position = Vector2(tela.x * 0.5 - 420, tela.y - 30 - _escolhas.size.y)
	_aviso.position = Vector2(tela.x * 0.5 - _aviso.size.x * 0.5, 250)


func _process(delta: float) -> void:
	_t += delta
	_posicionar()
	if _oleo_piscar > 0.0:
		_oleo_piscar = maxf(0.0, _oleo_piscar - delta * 0.5)
		_oleo.queue_redraw()
	if _digitando:
		_visiveis += delta * VEL_TEXTO
		var total := _texto.get_total_character_count()
		_texto.visible_characters = int(_visiveis)
		var letra := int(_visiveis)
		if _voz != "" and letra != _ultima_letra and letra % 3 == 0 and letra < total:
			var c := _texto.text.substr(letra, 1)
			if c != " ":
				Som.tocar(_voz, -14.0, 1.0, 0.12)
		_ultima_letra = letra
		if _visiveis >= total:
			_terminar_texto()
	_seta.queue_redraw()


# ---------------------------------------------------------------- toque que avança

func _criar_bloqueio() -> void:
	_bloqueio = Control.new()
	_bloqueio.set_anchors_preset(Control.PRESET_FULL_RECT)
	_bloqueio.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_bloqueio.gui_input.connect(_toque_bloqueio)
	_raiz.add_child(_bloqueio)


func bloquear(sim: bool) -> void:
	_bloqueio.mouse_filter = Control.MOUSE_FILTER_STOP if sim else Control.MOUSE_FILTER_IGNORE


func _toque_bloqueio(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		if _digitando:
			_terminar_texto()
		elif _esperando == "fala" or _esperando == "cartao":
			_esperando = ""
			avancou.emit()


func _unhandled_input(e: InputEvent) -> void:
	# teclado para testar no computador
	if e is InputEventKey and e.pressed and not e.echo and (e.keycode == KEY_SPACE or e.keycode == KEY_ENTER):
		if _digitando:
			_terminar_texto()
		elif _esperando != "":
			_esperando = ""
			avancou.emit()


# ---------------------------------------------------------------- falas

func _criar_caixa() -> void:
	_caixa = PanelContainer.new()
	_caixa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var v := VBoxContainer.new()
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_theme_constant_override("separation", 6)
	_caixa.add_child(v)
	_nome = _rotulo("", 26, AMBAR)
	v.add_child(_nome)
	_texto = _rotulo("", 31)
	_texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_texto.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_texto.add_theme_constant_override("line_spacing", 4)
	v.add_child(_texto)
	_seta = Desenho.new()
	_seta.pintor = func(c: Control) -> void:
		if _esperando == "fala":
			var p := Vector2(c.size.x - 30, c.size.y - 26 + sin(_t * 5.0) * 4.0)
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(-10, -6), p + Vector2(10, -6), p + Vector2(0, 6)]), AMBAR)
	_seta.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_seta.set_anchors_preset(Control.PRESET_FULL_RECT)
	_caixa.add_child(_seta)
	_caixa.visible = false
	_raiz.add_child(_caixa)


func falar(nome: String, cor_nome: Color, texto: String, voz: String) -> void:
	_caixa.visible = true
	_nome.text = nome
	_nome.visible = nome != ""
	_nome.add_theme_color_override("font_color", cor_nome)
	_texto.text = texto
	var narracao := nome == ""
	_texto.add_theme_color_override("font_color", Color(0.80, 0.85, 0.95) if narracao else PAPEL)
	_texto.visible_characters = 0
	_visiveis = 0.0
	_ultima_letra = 0
	_voz = voz
	_digitando = true
	_esperando = ""
	bloquear(true)
	await avancou


func _terminar_texto() -> void:
	_digitando = false
	_texto.visible_characters = -1
	_esperando = "fala"


func fechar_fala() -> void:
	_caixa.visible = false
	_esperando = ""
	_digitando = false


# ---------------------------------------------------------------- escolhas

func _criar_escolhas() -> void:
	_escolhas = VBoxContainer.new()
	_escolhas.add_theme_constant_override("separation", 16)
	_escolhas.custom_minimum_size = Vector2(840, 0)
	_escolhas.visible = false
	_raiz.add_child(_escolhas)


func escolher(opcoes: Array) -> int:
	for f in _escolhas.get_children():
		f.queue_free()
	await get_tree().process_frame
	for i in opcoes.size():
		var b := _botao(opcoes[i], 840.0)
		b.custom_minimum_size = Vector2(840, 92)
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		var indice := i
		b.pressed.connect(func() -> void: escolheu.emit(indice))
		_escolhas.add_child(b)
		b.modulate.a = 0.0
		create_tween().tween_property(b, "modulate:a", 1.0, 0.25).set_delay(0.08 * i)
	_escolhas.reset_size()
	_escolhas.visible = true
	_caixa.visible = false
	bloquear(true)
	var r: int = await escolheu
	_escolhas.visible = false
	return r


# ---------------------------------------------------------------- cartões de narração

func _criar_cartao() -> void:
	_cartao = Control.new()
	_cartao.set_anchors_preset(Control.PRESET_FULL_RECT)
	_cartao.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var fundo := ColorRect.new()
	fundo.color = Color(0.01, 0.02, 0.05, 0.78)
	fundo.set_anchors_preset(Control.PRESET_FULL_RECT)
	fundo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_cartao.add_child(fundo)
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 22)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_cartao.add_child(v)
	_cartao_titulo = _rotulo("", 54, AMBAR)
	_cartao_titulo.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_cartao_titulo.add_theme_constant_override("outline_size", 8)
	_cartao_titulo.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.6))
	v.add_child(_cartao_titulo)
	_cartao_texto = _rotulo("", 32)
	_cartao_texto.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_cartao_texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_cartao_texto.custom_minimum_size = Vector2(900, 0)
	_cartao_texto.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	v.add_child(_cartao_texto)
	_cartao_dica = _rotulo("toque para continuar", 22, Color(0.7, 0.75, 0.85, 0.8))
	_cartao_dica.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(_cartao_dica)
	_cartao.visible = false
	_raiz.add_child(_cartao)


func cartao(titulo: String, texto: String) -> void:
	_cartao_titulo.text = titulo
	_cartao_titulo.visible = titulo != ""
	_cartao_texto.text = texto
	_cartao_texto.visible = texto != ""
	_cartao.visible = true
	_cartao.modulate.a = 0.0
	_cartao_dica.modulate.a = 0.0
	var tw := create_tween()
	tw.tween_property(_cartao, "modulate:a", 1.0, 0.5)
	tw.tween_property(_cartao_dica, "modulate:a", 1.0, 0.4).set_delay(0.6)
	bloquear(true)
	await tw.finished
	_esperando = "cartao"
	await avancou
	var tw2 := create_tween()
	tw2.tween_property(_cartao, "modulate:a", 0.0, 0.4)
	await tw2.finished
	_cartao.visible = false


# ---------------------------------------------------------------- aviso rápido

func _criar_aviso() -> void:
	_aviso = _rotulo("", 30, AMBAR)
	_aviso.add_theme_constant_override("outline_size", 8)
	_aviso.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.7))
	_aviso.modulate.a = 0.0
	_raiz.add_child(_aviso)


func aviso(texto: String) -> void:
	_aviso.text = texto
	_aviso.reset_size()
	var tw := create_tween()
	_aviso.modulate.a = 0.0
	tw.tween_property(_aviso, "modulate:a", 1.0, 0.3)
	tw.tween_interval(2.4)
	tw.tween_property(_aviso, "modulate:a", 0.0, 0.6)


# ---------------------------------------------------------------- escurecer

func escurecer(para: float, tempo: float = 0.6) -> void:
	var tw := create_tween()
	tw.tween_property(_escuro, "color:a", para, tempo)
	await tw.finished


# ---------------------------------------------------------------- título

func _criar_titulo() -> void:
	_titulo = Control.new()
	_titulo.set_anchors_preset(Control.PRESET_FULL_RECT)
	_titulo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 14)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_titulo.add_child(v)
	var t1 := _rotulo("O Faroleiro", 86, AMBAR)
	t1.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t1.add_theme_constant_override("outline_size", 14)
	t1.add_theme_color_override("font_outline_color", Color(0.02, 0.03, 0.08, 0.85))
	v.add_child(t1)
	var t2 := _rotulo("de Vela Alta", 40, PAPEL)
	t2.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t2.add_theme_constant_override("outline_size", 10)
	t2.add_theme_color_override("font_outline_color", Color(0.02, 0.03, 0.08, 0.85))
	v.add_child(t2)
	var espaco := Control.new()
	espaco.custom_minimum_size = Vector2(0, 40)
	espaco.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(espaco)
	var botoes := VBoxContainer.new()
	botoes.name = "Botoes"
	botoes.add_theme_constant_override("separation", 16)
	botoes.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	v.add_child(botoes)
	_titulo.visible = false
	_raiz.add_child(_titulo)


func titulo(tem_salvo: bool, rotulo_salvo: String) -> String:
	var botoes: VBoxContainer = _titulo.find_child("Botoes", true, false)
	for f in botoes.get_children():
		f.queue_free()
	if tem_salvo:
		var b1 := _botao("Continuar", 420.0)
		b1.pressed.connect(func() -> void: titulo_escolheu.emit("continuar"))
		botoes.add_child(b1)
		var dica := _rotulo(rotulo_salvo, 22, Color(0.85, 0.88, 0.95))
		dica.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		botoes.add_child(dica)
		var b2 := _botao("Começar de novo", 420.0)
		b2.add_theme_stylebox_override("normal", _caixa_estilo(Color(0.05, 0.07, 0.13, 0.8), AMBAR, 20, 3))
		b2.add_theme_color_override("font_color", AMBAR)
		b2.pressed.connect(func() -> void: titulo_escolheu.emit("novo"))
		botoes.add_child(b2)
	else:
		var b := _botao("Começar", 420.0)
		b.pressed.connect(func() -> void: titulo_escolheu.emit("novo"))
		botoes.add_child(b)
	_titulo.visible = true
	_titulo.modulate.a = 0.0
	create_tween().tween_property(_titulo, "modulate:a", 1.0, 1.2)
	_botao_som.visible = true
	bloquear(false)
	var r: String = await titulo_escolheu
	var tw := create_tween()
	tw.tween_property(_titulo, "modulate:a", 0.0, 0.5)
	await tw.finished
	_titulo.visible = false
	return r


# ---------------------------------------------------------------- pausa

func _criar_pausa() -> void:
	_pausa = Control.new()
	_pausa.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pausa.mouse_filter = Control.MOUSE_FILTER_STOP
	var fundo := ColorRect.new()
	fundo.color = Color(0.01, 0.02, 0.05, 0.82)
	fundo.set_anchors_preset(Control.PRESET_FULL_RECT)
	fundo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_pausa.add_child(fundo)
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 18)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_pausa.add_child(v)
	var t := _rotulo("Pausado", 60, AMBAR)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	var dica := _rotulo("O jogo fica salvo sozinho.", 24, Color(0.8, 0.84, 0.92))
	dica.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(dica)
	var caixa := VBoxContainer.new()
	caixa.add_theme_constant_override("separation", 16)
	caixa.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	v.add_child(caixa)
	var b1 := _botao("Continuar", 420.0)
	b1.pressed.connect(func() -> void: pediu_continuar.emit())
	caixa.add_child(b1)
	var b2 := _botao("Recomeçar a primeira noite", 420.0)
	b2.add_theme_stylebox_override("normal", _caixa_estilo(Color(0.05, 0.07, 0.13, 0.8), AMBAR, 20, 3))
	b2.add_theme_color_override("font_color", AMBAR)
	b2.add_theme_font_size_override("font_size", 26)
	b2.pressed.connect(func() -> void: pediu_recomecar.emit())
	caixa.add_child(b2)
	_pausa.visible = false
	_raiz.add_child(_pausa)


func mostrar_pausa(sim: bool) -> void:
	_pausa.visible = sim
	# o botão de som continua por cima da pausa
	_raiz.move_child(_botao_som, -1)


# ---------------------------------------------------------------- mesa dos baús

func _criar_mesa() -> void:
	_mesa = Control.new()
	_mesa.set_anchors_preset(Control.PRESET_FULL_RECT)
	_mesa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_placa = _rotulo("", 30, Color(0.20, 0.12, 0.05))
	_placa.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_placa.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var estilo_placa := _caixa_estilo(Color(0.86, 0.74, 0.52), Color(0.36, 0.24, 0.14), 6, 6)
	estilo_placa.content_margin_left = 30
	estilo_placa.content_margin_right = 30
	_placa.add_theme_stylebox_override("normal", estilo_placa)
	_mesa.add_child(_placa)
	_dica_mesa = _rotulo("Toque nas frases para marcar V (verdade) ou M (mentira). Depois, toque em um baú.", 22, Color(0.92, 0.92, 0.98))
	_dica_mesa.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_dica_mesa.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_dica_mesa.add_theme_constant_override("outline_size", 6)
	_dica_mesa.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.8))
	_mesa.add_child(_dica_mesa)
	for i in 3:
		var b := Button.new()
		b.focus_mode = Control.FOCUS_NONE
		b.custom_minimum_size = Vector2(270, 128)
		var estilo := _caixa_estilo(Color(0.96, 0.91, 0.78, 0.96), Baus.CORES[i], 14, 5)
		estilo.content_margin_left = 14
		estilo.content_margin_right = 14
		b.add_theme_stylebox_override("normal", estilo)
		b.add_theme_stylebox_override("hover", estilo)
		b.add_theme_stylebox_override("pressed", estilo)
		var v := VBoxContainer.new()
		v.set_anchors_preset(Control.PRESET_FULL_RECT)
		v.offset_left = 12
		v.offset_right = -12
		v.offset_top = 8
		v.offset_bottom = -8
		v.alignment = BoxContainer.ALIGNMENT_CENTER
		v.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(v)
		var frase := _rotulo("", 25, Color(0.15, 0.10, 0.06))
		frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		frase.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		frase.name = "Frase"
		v.add_child(frase)
		var marca := _rotulo("?", 26, Color(0.4, 0.36, 0.30))
		marca.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		v.add_child(marca)
		var indice := i
		b.pressed.connect(func() -> void:
			Som.tocar("marca", -4.0, 1.0, 0.1)
			marcou.emit(indice))
		_mesa.add_child(b)
		_cartas.append(b)
		_marcas.append(marca)
		var s := Button.new()
		s.flat = true
		s.focus_mode = Control.FOCUS_NONE
		var vazio := StyleBoxEmpty.new()
		for nome in ["normal", "hover", "pressed", "focus"]:
			s.add_theme_stylebox_override(nome, vazio)
		s.pressed.connect(func() -> void: escolheu_bau.emit(indice))
		_mesa.add_child(s)
		_seletores.append(s)
	_confirmar = _botao("", 520.0)
	_confirmar.pressed.connect(func() -> void:
		if _bau_escolhido >= 0:
			confirmou_bau.emit(_bau_escolhido))
	_confirmar.visible = false
	_mesa.add_child(_confirmar)
	_mesa.visible = false
	_raiz.add_child(_mesa)


# Mostra a mesa. "tela_de" converte um ponto do mundo para a tela.
func mostrar_mesa(enigma: Dictionary, marcas: Array, tela_de: Callable) -> void:
	_placa.text = enigma["placa"]
	var p0: Vector2 = tela_de.call(Vector2(610, 130))
	var p1: Vector2 = tela_de.call(Vector2(990, 206))
	_placa.reset_size()
	var tam_placa := _placa.get_minimum_size()
	_placa.size = Vector2(maxf(tam_placa.x, p1.x - p0.x), maxf(tam_placa.y, p1.y - p0.y))
	_placa.position = Vector2((p0.x + p1.x) * 0.5 - _placa.size.x * 0.5, p0.y)
	_dica_mesa.position = Vector2(p0.x - 160, p1.y + 14)
	_dica_mesa.size = Vector2(p1.x - p0.x + 320, 60)
	for i in 3:
		(_cartas[i].find_child("Frase", true, false) as Label).text = "“%s”" % enigma["frases"][i]
		var base: Vector2 = tela_de.call(Vector2(Baus.XS[i], Baus.CHAO - Baus.ALTURA - 20))
		_cartas[i].size = Vector2(270, 128)
		_cartas[i].position = base - Vector2(135, 150)
		var area: Rect2 = Rect2(Baus.XS[i] - 85, Baus.CHAO - Baus.ALTURA - 20, 170, Baus.ALTURA + 40)
		var a0: Vector2 = tela_de.call(area.position)
		var a1: Vector2 = tela_de.call(area.end)
		_seletores[i].position = a0
		_seletores[i].size = a1 - a0
	_marcas_estado = marcas.duplicate()
	_atualizar_marcas()
	escolher_bau_visual(-1)
	var tela := get_viewport().get_visible_rect().size
	_confirmar.position = Vector2(tela.x * 0.5 - 260, tela.y - 100)
	_mesa.visible = true
	_mesa.modulate.a = 0.0
	create_tween().tween_property(_mesa, "modulate:a", 1.0, 0.4)
	bloquear(false)


func esconder_mesa() -> void:
	_mesa.visible = false


func definir_marcas(marcas: Array) -> void:
	_marcas_estado = marcas.duplicate()
	_atualizar_marcas()


func _atualizar_marcas() -> void:
	for i in 3:
		match int(_marcas_estado[i]):
			1:
				_marcas[i].text = "V  verdade"
				_marcas[i].add_theme_color_override("font_color", Color(0.10, 0.50, 0.25))
			2:
				_marcas[i].text = "M  mentira"
				_marcas[i].add_theme_color_override("font_color", Color(0.70, 0.15, 0.12))
			_:
				_marcas[i].text = "?  toque para marcar"
				_marcas[i].add_theme_font_size_override("font_size", 20)
				_marcas[i].add_theme_color_override("font_color", Color(0.45, 0.40, 0.33))
				continue
		_marcas[i].add_theme_font_size_override("font_size", 26)


func escolher_bau_visual(i: int) -> void:
	_bau_escolhido = i
	if i < 0:
		_confirmar.visible = false
		return
	_confirmar.text = "Abrir o baú %s" % Historia.CORES[i]
	_confirmar.visible = true
	_confirmar.modulate.a = 0.0
	create_tween().tween_property(_confirmar, "modulate:a", 1.0, 0.25)
