extends Node

const META := 5
const DURACAO := 30.0
const ALCANCE := 36.0
const ATAQUE := 0.39
const PAUSA := Rect2(297, 23, 80, 80)
const SOM := Rect2(13, 23, 80, 80)
const ACAO := Rect2(53, 683, 284, 80)
const VERDE := Color("0a322b")
const OURO := Color("ffdb74")
const BRANCO := Color("fffdf1")
enum Estado { ENSINO, PARTIDA, PAUSADO, VITORIA, FIM }
var estado := Estado.ENSINO
var anterior := Estado.ENSINO
var pontos := 0
var tempo := 0.0
var restante := DURACAO
var lance := 0.0
var alvo := Vector2.ZERO
var acerto := false
var festa := 0.0
var som := true
var visibilidade: JavaScriptObject
var dedos: Dictionary = {}
var lingua := AudioStreamPlayer.new()
var captura := AudioStreamPlayer.new()
@onready var fundo: Node2D = $Fundo/Folhas
@onready var painel: Node2D = $Painel/Texto
@onready var traco: Node2D = $Painel/Traco
@onready var mosca := $Painel/Mosca
@onready var avatar := $Palco/Mundo/Pasqualin

func _ready() -> void:
    som = get_tree().root.get_meta("som_ativo", true)
    fundo.draw.connect(folhagem)
    painel.draw.connect(interface)
    traco.draw.connect(ataque)
    lingua.stream = preload("res://sfx/lingua.wav")
    captura.stream = preload("res://sfx/captura.wav")
    for efeito in [lingua, captura]:
        efeito.volume_db = -7.0
        add_child(efeito)
    mosca.voar(0.0, 0)
    if OS.has_feature("web"):
        visibilidade = JavaScriptBridge.create_callback(_ocultar)
        JavaScriptBridge.get_interface("document").addEventListener("visibilitychange", visibilidade)

func _ocultar(_args: Array) -> void:
    if JavaScriptBridge.get_interface("document").hidden:
        dedos.clear()
        pausar()

func _exit_tree() -> void:
    if visibilidade:
        JavaScriptBridge.get_interface("document").removeEventListener("visibilitychange", visibilidade)

func pausar() -> void:
    if estado in [Estado.ENSINO, Estado.PARTIDA]:
        anterior = estado
        estado = Estado.PAUSADO
        lingua.stop()
        captura.stop()
        painel.queue_redraw()

func _notification(aviso: int) -> void:
    if aviso == NOTIFICATION_APPLICATION_PAUSED or aviso == NOTIFICATION_APPLICATION_FOCUS_OUT:
        if is_node_ready():
            dedos.clear()
            pausar()

func _input(evento: InputEvent) -> void:
    if evento is InputEventScreenTouch:
        # O identificador vem do navegador e pode mudar entre dois toques.
        if not evento.pressed or evento.canceled:
            dedos.erase(evento.index)
        else:
            var primeiro := dedos.is_empty()
            dedos[evento.index] = true
            if primeiro:
                tocar(evento.position)
    elif evento is InputEventMouseButton and evento.pressed and evento.button_index == MOUSE_BUTTON_LEFT:
        tocar(evento.position)

func tocar(pos: Vector2) -> void:
    if SOM.has_point(pos):
        som = not som
        get_tree().root.set_meta("som_ativo", som)
        if not som:
            captura.stop()
            lingua.stop()
    elif estado == Estado.PAUSADO:
        if ACAO.has_point(pos) or PAUSA.has_point(pos):
            estado = anterior
    elif estado in [Estado.FIM, Estado.VITORIA]:
        if ACAO.has_point(pos):
            get_tree().reload_current_scene()
    elif PAUSA.has_point(pos):
        pausar()
    elif lance <= 0.0 and pos.y > 100.0 and pos.y < 687.0:
        acerto = pos.distance_to(mosca.position) <= ALCANCE
        alvo = mosca.position if acerto else pos
        lance = ATAQUE
        if som:
            lingua.play()
        if acerto:
            if estado == Estado.ENSINO:
                estado = Estado.PARTIDA
            pontos += 1
            festa = 0.76
    painel.queue_redraw()

func _physics_process(delta: float) -> void:
    if estado == Estado.PAUSADO:
        return
    tempo += delta
    festa = maxf(0.0, festa - delta)
    if lance > 0.0:
        var antes := lance
        lance = maxf(0.0, lance - delta)
        if acerto and antes > ATAQUE * 0.61 and lance <= ATAQUE * 0.61 and som:
            captura.play()
        if lance == 0.0 and pontos == META:
            estado = Estado.VITORIA
    if estado == Estado.PARTIDA and pontos < META:
        restante = maxf(0.0, restante - delta)
        if restante <= 0.0:
            estado = Estado.FIM
            lance = 0.0
    if lance == 0.0 or not acerto:
        mosca.voar(delta, pontos)
    mosca.visible = estado in [Estado.ENSINO, Estado.PARTIDA] and not (acerto and lance > 0.0 and lance < ATAQUE * 0.61)
    var mirando := estado == Estado.PARTIDA or lance > 0.0
    avatar.reagir(alvo if lance > 0 else mosca.position, tempo, festa > 0.0 or estado == Estado.VITORIA, delta, mirando)
    traco.queue_redraw()
    painel.queue_redraw()

func ataque() -> void:
    if lance > 0.0:
        var origem: Vector2 = avatar.ponta()
        var u := 1.0 - lance / ATAQUE
        var k := minf(1.0, u / 0.39) * minf(1.0, (1.0 - u) / 0.52)
        var linha := PackedVector2Array()
        for i in 19:
            var t := (i / 18.0) * k
            linha.append(origem.lerp(alvo, t) + Vector2(0, 32 * sin(t * PI) * (1.0 - k)))
        traco.draw_polyline(linha, Color("882c38"), 9, true)
        traco.draw_polyline(linha, Color("ff7c73"), 6, true)
        traco.draw_circle(linha[-1], 8, Color("ff958d"))
    if estado == Estado.PARTIDA and acerto and festa > 0.0 and festa < 0.61:
        var k := 1.0 - festa / 0.61
        for i in 10:
            var p := alvo + Vector2.from_angle(i * TAU / 10.0) * (17 + 47 * k)
            traco.draw_circle(p, (1 - k) * 4, OURO)
        traco.draw_string(ThemeDB.fallback_font, alvo + Vector2(-14, -40 - k * 33), "+1", HORIZONTAL_ALIGNMENT_LEFT, -1, 24, VERDE)

func capsula(r: Rect2, cor: Color) -> void:
    var caixa := StyleBoxFlat.new()
    caixa.bg_color = cor
    caixa.set_corner_radius_all(int(r.size.y * 0.5))
    painel.draw_style_box(caixa, r)

func texto(frase: String, y: int, tamanho: int, cor: Color = BRANCO) -> void:
    painel.draw_string(ThemeDB.fallback_font, Vector2(0, y), frase, HORIZONTAL_ALIGNMENT_CENTER, 390, tamanho, cor)

func interface() -> void:
    var fim := estado in [Estado.FIM, Estado.VITORIA]
    var cobrir := fim or estado == Estado.PAUSADO
    if cobrir:
        painel.draw_rect(Rect2(0, 0, 390, 365), Color("072922dd"))
    var centro := SOM.get_center()
    painel.draw_circle(centro, 25, VERDE)
    painel.draw_colored_polygon(PackedVector2Array([centro + Vector2(-11, -4), centro + Vector2(-7,-4), centro + Vector2(1,-10), centro + Vector2(1,10), centro + Vector2(-7,4), centro + Vector2(-11,4)]), BRANCO)
    if som:
        for r in [7, 12]:
            painel.draw_arc(centro, r, -0.76, 0.76, 16, BRANCO, 2, true)
    else:
        painel.draw_line(centro + Vector2(5,-4), centro + Vector2(12,4), BRANCO, 2)
        painel.draw_line(centro + Vector2(5,4), centro + Vector2(12,-4), BRANCO, 2)
    if not fim:
        centro = PAUSA.get_center()
        painel.draw_circle(centro, 25, VERDE)
        if estado == Estado.PAUSADO:
            painel.draw_colored_polygon(PackedVector2Array([centro + Vector2(-6, -10), centro + Vector2(10, 0), centro + Vector2(-6, 10)]), BRANCO)
        else:
            for x in [-6, 3]:
                painel.draw_rect(Rect2(centro + Vector2(x, -9), Vector2(4,18)), BRANCO)
    if cobrir:
        texto("PASQUALIN", 104, 15, OURO)
        texto("Pausa" if not fim else ("Pegou todas!" if pontos == META else "Tempo esgotado"), 194, 35)
        texto("%d de %d mosquinhas" % [pontos, META], 237, 21)
        capsula(ACAO, OURO)
        texto("Jogar de novo" if fim else "Continuar", 731, 21, VERDE)
        return
    if estado == Estado.ENSINO:
        texto("Pasqualin", 72, 30)
        capsula(ACAO, VERDE)
        texto("Toque na mosquinha", 721, 20)
        texto("Pegue 5 em 30 segundos", 741, 14, OURO)
        painel.draw_arc(mosca.position, 38 + 4 * sin(tempo * 3), 0, TAU, 56, Color("ffffffad"), 2.2, true)
    else:
        capsula(Rect2(106, 38, 178, 50), VERDE)
        texto("%d / 5     ·     %02d s" % [pontos, ceili(restante)], 71, 21)
        capsula(Rect2(40, 719, 310, 10), VERDE)
        capsula(Rect2(40, 719, maxf(10, 310 * restante / DURACAO), 10), OURO)
    if not acerto and lance > 0:
        texto("Quase!", 136, 19, VERDE)

func folha(p: Vector2, angulo: float, tamanho: float, cor: Color) -> void:
    fundo.draw_set_transform(p, angulo, Vector2.ONE * tamanho)
    var curva := PackedVector2Array()
    for lado in [1, -1]:
        for i in 14:
            var u := i / 14.0 if lado == 1 else 1 - i / 14.0
            curva.append(Vector2(u * 145.0, sin(u * PI) * (lado * 27.0 - 8.0)))
    fundo.draw_colored_polygon(curva, cor)
    fundo.draw_line(Vector2.ZERO, Vector2(116, -4), Color("e5ffba49"), 1.8, true)
    fundo.draw_set_transform(Vector2.ZERO)

func folhagem() -> void:
    for lado in [0, 1]:
        for i in 9:
            var p := Vector2(-30 if lado == 0 else 416, 65 + i * 68)
            var a := 0.72 + sin(i * 3.92) * 0.58
            folha(p, a if lado == 0 else PI - a, 0.38 + 0.19 * cos(4 * i), Color("28533055"))
        for i in 6:
            var p := Vector2(-23 if lado == 0 else 413, 795 - 18 * i)
            var a := -1.53 + i * 0.28
            folha(p, a if lado == 0 else PI - a, 1.34 - 0.13 * i, Color("114835").lerp(Color("7da836"), i / 7.0))
