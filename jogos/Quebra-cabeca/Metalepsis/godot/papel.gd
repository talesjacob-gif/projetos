class_name Papel
extends Node2D
## O papel aberto na mão. Embaixo, as tentativas feitas nesta sala: tocar numa linha refaz a mesa.
## Da segunda tentativa em diante, cada preso tem uma página com o que anotou, e tocar num símbolo deixa escolher o que
## ele quer dizer.

const FOLHA := Rect2(50, 190, 440, 540)
const FOLHA_GRANDE := Rect2(20, 104, 500, 752)
const LINHAS := 6
const LINHAS_COM_PALAVRAS := 5
const ALTURA := 82.0
const TINTA := Color(0.24, 0.19, 0.16)
const FUNDO := Color(0.80, 0.73, 0.60)
const CLARINHO := Color(0.88, 0.82, 0.70)
const DESTAQUE := Color(1.0, 0.86, 0.45)
const EU := 3  # a página dele; antes vêm as dos três presos
const FECHAR := 4
const NOTA := 122.0
const CELULA := 117.0
const FONTE: Font = preload("res://fonte/vt323.woff2")

var registros: Array = []
var lingua: Lingua  # só existe depois da primeira tentativa
var aberto := 0.0
var alvo := 0.0
var pagina := EU
var olhando := -1  # símbolo escolhido na página, ou -1
var acertou := 0.0  # brilho da palavra que acabou de ser entendida


func mostrar(sim: bool) -> void:
	alvo = 1.0 if sim else 0.0
	if sim:
		olhando = -1


func esta_aberto() -> bool:
	return alvo > 0.5


func folha() -> Rect2:
	return FOLHA_GRANDE if lingua else FOLHA


func ultimos() -> Array:
	return registros.slice(maxi(0, registros.size() - _cabem()))


func _cabem() -> int:
	return LINHAS_COM_PALAVRAS if lingua else LINHAS


func _topo() -> float:
	return folha().position.y + (226.0 if lingua else 24.0)


func aba(i: int) -> Rect2:
	return Rect2(folha().position + Vector2(i * 100, 0), Vector2(100, 88))


## Um símbolo de uma anotação, com a palavra embaixo.
func celula(linha: int, k: int) -> Rect2:
	return Rect2(folha().position + Vector2(16 + k * CELULA, 96 + linha * NOTA), Vector2(CELULA, NOTA))


## Uma palavra que ele já entendeu, na página dele.
func palavra(i: int) -> Rect2:
	return Rect2(folha().position + Vector2(16 + i * 94, 100), Vector2(92, 112))


func opcao(i: int) -> Rect2:
	return Rect2(folha().position + Vector2(16 + i * 156, 648), Vector2(156, 90))


## O que o dedo tocou: {acao: fechar, aba, simbolo, opcao, mesa, linha ou nada, qual: índice}.
func tocado(p: Vector2) -> Dictionary:
	if not folha().has_point(p):
		return {"acao": "fechar", "qual": -1}
	if lingua:
		for i in FECHAR + 1:
			if aba(i).has_point(p):
				return {"acao": "aba" if i < FECHAR else "fechar", "qual": i}
		if pagina != EU:
			var notas := lingua.pagina(pagina)
			for i in notas.size():
				for k in notas[i].frase.size():
					if celula(i, k).has_point(p):
						return {"acao": "simbolo", "qual": notas[i].frase[k]}
			if olhando >= 0 and not lingua.certas.has(olhando):
				for i in 3:
					if opcao(i).has_point(p) and not lingua.riscadas.get(olhando, []).has(i):
						return {"acao": "opcao", "qual": i}
			return {"acao": "nada", "qual": -1}
		for i in lingua.certas.size():
			if palavra(i).has_point(p):
				return {"acao": "mesa", "qual": lingua.certas[i]}
	var linha := floori((p.y - _topo()) / ALTURA)
	if linha >= 0 and linha < ultimos().size():
		return {"acao": "linha", "qual": linha}
	return {"acao": "nada", "qual": -1}


func _process(delta: float) -> void:
	aberto = move_toward(aberto, alvo, delta * 5.0)
	acertou = move_toward(acertou, 0.0, delta * 0.45)
	visible = aberto > 0.0
	if visible:
		var s := lerpf(0.25, 1.0, ease(aberto, 0.4))
		scale = Vector2(s, s)
		position = Vector2(70, 460).lerp(Vector2.ZERO, ease(aberto, 0.4))
		modulate.a = aberto
		queue_redraw()


func _draw() -> void:
	var f := folha()
	draw_rect(Rect2(-600, -600, 1800, 2400), Color(0, 0, 0, 0.55))
	draw_rect(Rect2(f.position + Vector2(8, 10), f.size), Color(0, 0, 0, 0.5))
	draw_rect(f, FUNDO)
	if lingua:
		_abas()
		if pagina != EU:
			_anotacoes()
			return
		_palavras()
	else:
		draw_rect(Rect2(f.position, Vector2(f.size.x, 10)), Color(0.70, 0.62, 0.50))
	var lista := ultimos()
	for i in _cabem():
		var y := _topo() + ALTURA * i
		draw_line(Vector2(f.position.x + 18, y + ALTURA - 4), Vector2(f.end.x - 18, y + ALTURA - 4), Color(TINTA, 0.22), 2.0)
		if i < lista.size():
			_linha(lista[i], y)


## Uma aba por pessoa, com a cor em que ela escreve. O ponto de interrogação avisa que há algo a ler ali.
func _abas() -> void:
	for i in FECHAR + 1:
		var r := aba(i)
		var minha := i == pagina
		if not minha:
			draw_rect(r, Color(0.66, 0.58, 0.46))
			draw_rect(Rect2(r.position + Vector2(0, r.size.y - 2), Vector2(r.size.x, 2)), Color(TINTA, 0.6))
		draw_rect(Rect2(r.end - Vector2(2, r.size.y), Vector2(2, r.size.y)), Color(TINTA, 0.35))
		var c := r.get_center()
		if i == FECHAR:
			for lado: float in [-1.0, 1.0]:
				draw_line(c + Vector2(-13, -13 * lado), c + Vector2(13, 13 * lado), TINTA, 4.0)
		elif i == EU:
			_texto("eu", c + Vector2(0, 11), 40, TINTA)
		else:
			var cor := Memoria.CORES[i].darkened(0.35)
			var apagada := lingua.pagina(i).is_empty()
			_gente(c + Vector2(0 if apagada else -14, 0), Color(TINTA, 0.25) if apagada else cor)
			if not apagada:
				_texto(str(i + 1), c + Vector2(22, 12), 36, TINTA)
			if lingua.lacuna(i) >= 0:
				draw_rect(Rect2(r.end.x - 30, r.position.y + 6, 24, 28), DESTAQUE)
				_texto("?", Vector2(r.end.x - 18, r.position.y + 29), 30, TINTA)


func _gente(c: Vector2, cor: Color) -> void:
	draw_rect(Rect2(c + Vector2(-9, -26), Vector2(18, 20)), cor)
	draw_rect(Rect2(c + Vector2(-15, -4), Vector2(30, 26)), cor)


## A página de um preso: os símbolos que ele escreveu e, embaixo, a palavra ou a lacuna.
func _anotacoes() -> void:
	var f := folha()
	var cor := Memoria.CORES[pagina].darkened(0.55)
	var notas := lingua.pagina(pagina)
	for i in notas.size():
		var n: Dictionary = notas[i]
		var y := celula(i, 0).position.y
		draw_string(FONTE, Vector2(f.position.x + 22, y + 22), "nº %d, %s" % [n.dia, n.quando], HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color(TINTA, 0.65))
		draw_line(Vector2(f.position.x + 18, y + NOTA - 1), Vector2(f.end.x - 18, y + NOTA - 1), Color(TINTA, 0.25), 2.0)
		for k in n.frase.size():
			var s: int = n.frase[k]
			var r := celula(i, k)
			var c := Vector2(r.get_center().x, r.position.y + 54)
			var meio := Vector2(c.x, r.position.y + 99)
			if s == olhando:
				draw_rect(Rect2(r.position + Vector2(5, 27), Vector2(CELULA - 10, NOTA - 33)), DESTAQUE)
			Traco.figura(self, Conversa.figura_de(Lingua.SIMBOLOS[s]), c, 23.0, cor, DESTAQUE if s == olhando else FUNDO)
			if lingua.certas.has(s):
				if acertou > 0.0 and s == lingua.certas[-1]:
					draw_rect(Rect2(meio - Vector2(52, 14), Vector2(104, 28)), Color(1, 1, 1, acertou * 0.7))
				_texto(Lingua.PALAVRAS[s], meio + Vector2(0, 9), 32, TINTA)
			else:
				draw_rect(Rect2(meio - Vector2(42, 13), Vector2(84, 26)), CLARINHO)
				draw_rect(Rect2(meio - Vector2(42, 13), Vector2(84, 26)), Color(TINTA, 0.7), false, 2.0)
				_texto("?", meio + Vector2(0, 9), 28, Color(TINTA, 0.6))
	if notas.is_empty():
		_texto("Nada, por enquanto.", f.get_center(), 32, Color(TINTA, 0.6))
	if olhando < 0 or lingua.certas.has(olhando):
		return
	Traco.figura(self, Conversa.figura_de(Lingua.SIMBOLOS[olhando]), Vector2(f.position.x + 160, f.position.y + 618), 20.0, cor, FUNDO)
	_texto("quer dizer", Vector2(f.position.x + 262, f.position.y + 627), 32, TINTA)
	for i in 3:
		var r := opcao(i).grow(-5)
		var fora: bool = lingua.riscadas.get(olhando, []).has(i)
		draw_rect(r, FUNDO if fora else CLARINHO)
		draw_rect(r, Color(TINTA, 0.25 if fora else 0.8), false, 2.0)
		_texto(Lingua.OPCOES[olhando][i], r.get_center() + Vector2(0, 10), 34, Color(TINTA, 0.4 if fora else 1.0))
		if fora:
			draw_line(r.get_center() - Vector2(56, 0), r.get_center() + Vector2(56, 0), Color(TINTA, 0.7), 3.0)


## As palavras que ele já sabe escrever. Tocar numa delas monta a mesa.
func _palavras() -> void:
	for i in Lingua.PALAVRAS.size():
		var r := palavra(i).grow(-3)
		if i >= lingua.certas.size():
			draw_rect(r, Color(TINTA, 0.16), false, 2.0)
			continue
		var s := lingua.certas[i]
		draw_rect(r, CLARINHO)
		draw_rect(r, Color(TINTA, 0.8), false, 2.0)
		Traco.figura(self, Conversa.figura_de(Lingua.SIMBOLOS[s]), r.get_center() - Vector2(0, 16), 25.0, TINTA, CLARINHO)
		_texto(Lingua.PALAVRAS[s], r.get_center() + Vector2(0, 42), 28, TINTA)


func _texto(texto: String, meio: Vector2, tamanho: int, cor: Color) -> void:
	var larga := FONTE.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x
	draw_string(FONTE, meio - Vector2(larga * 0.5, 0), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)


## A mesa, a figura que ela virou na tela e o que cada luz fez.
func _linha(r: Dictionary, y: float) -> void:
	var meio := y + ALTURA * 0.5 - 2
	var x := folha().position.x + (24.0 if lingua else 0.0)
	for k in 3:
		var c := Vector2(x + 42 + k * 50, meio)
		draw_rect(Rect2(c - Vector2(21, 21), Vector2(42, 42)), Color(TINTA, 0.7), false, 2.0)
		var id: int = r.encaixes[k]
		if id >= 0:
			Traco.cheio(self, id, c, 14.0, TINTA, r.giros[id] * PI * 0.5)
	var f: Array[Vector2i] = []
	f.assign(r.figura)
	Traco.figura(self, f, Vector2(x + 212, meio), 27.0, TINTA, FUNDO)
	for k in 4:
		var c := Vector2(x + 278 + k * 41, meio)
		for lado in 2:
			if r.luzes[k][lado]:
				Traco.meia_lua(self, c, 15.0, lado, TINTA)
		draw_arc(c, 16.0, 0, TAU, 24, TINTA, 2.0)
		draw_line(c - Vector2(0, 16), c + Vector2(0, 16), TINTA, 2.0)
