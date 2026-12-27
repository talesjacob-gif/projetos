class_name Balao
extends Node2D
## Balão de pensamento curto. Escreve letra a letra e some sozinho. Não bloqueia toques.

const LETRA := 30
const LARGURA := 460.0
const POR_LETRA := 0.032
const ACIMA_DA_ESTEIRA := 468.0
const FUNDO := Color(0.05, 0.06, 0.07, 0.94)
const TINTA := Color(0.95, 0.87, 0.74)

var fonte: Font = preload("res://fonte/vt323.woff2")
var texto := ""
var linhas: PackedStringArray = []
var visiveis := 0.0
var resta := 0.0
var cabeca := Vector2(270, 480)
var ultimo := ""


func pensar(novo: String, demora: float = 0.0) -> void:
	texto = novo
	ultimo = novo
	linhas = quebrar(novo)
	visiveis = 0.0
	resta = demora if demora > 0.0 else 2.2 + novo.length() * 0.085
	modulate.a = 1.0


func calar() -> void:
	resta = 0.0


func falando() -> bool:
	return resta > 0.0


func quebrar(frase: String) -> PackedStringArray:
	var saida: PackedStringArray = []
	var linha := ""
	for palavra in frase.split(" "):
		var nova := palavra if linha == "" else linha + " " + palavra
		if fonte.get_string_size(nova, HORIZONTAL_ALIGNMENT_LEFT, -1, LETRA).x > LARGURA - 40 and linha != "":
			saida.append(linha)
			linha = palavra
		else:
			linha = nova
	saida.append(linha)
	return saida


func _process(delta: float) -> void:
	visiveis += delta / POR_LETRA
	resta = maxf(0.0, resta - delta)
	if resta <= 0.0:
		modulate.a = move_toward(modulate.a, 0.0, delta * 3.0)
	queue_redraw()


func _draw() -> void:
	if texto == "" or modulate.a <= 0.01:
		return
	var larga := 0.0
	for l in linhas:
		larga = maxf(larga, fonte.get_string_size(l, HORIZONTAL_ALIGNMENT_LEFT, -1, LETRA).x)
	var caixa := Vector2(larga + 36, linhas.size() * 28.0 + 20)
	var x := clampf(cabeca.x - caixa.x * 0.5, 34.0, 506.0 - caixa.x)
	var base := cabeca.y - 12
	if base > ACIMA_DA_ESTEIRA and cabeca.y < 640.0:  # em pé, não pode tapar o que passa na esteira
		base = ACIMA_DA_ESTEIRA
	var y := base - caixa.y
	# Cantos em degrau, como os pixels da sala
	draw_rect(Rect2(x + 4, y - 2, caixa.x - 8, caixa.y + 4), TINTA)
	draw_rect(Rect2(x - 2, y + 4, caixa.x + 4, caixa.y - 8), TINTA)
	draw_rect(Rect2(x, y + 2, caixa.x, caixa.y - 4), TINTA)
	draw_rect(Rect2(x + 4, y, caixa.x - 8, caixa.y), FUNDO)
	draw_rect(Rect2(x, y + 4, caixa.x, caixa.y - 8), FUNDO)
	draw_rect(Rect2(cabeca.x - 5, base + 4, 8, 6), TINTA)
	draw_rect(Rect2(cabeca.x - 1, (base + cabeca.y) * 0.5 + 5, 5, 4), TINTA)
	var faltam := int(visiveis)
	for i in linhas.size():
		var parte := linhas[i].left(maxi(0, faltam))
		faltam -= linhas[i].length()
		draw_string(fonte, Vector2(x + 18, y + 30 + i * 28), parte, HORIZONTAL_ALIGNMENT_LEFT, -1, LETRA, TINTA)
