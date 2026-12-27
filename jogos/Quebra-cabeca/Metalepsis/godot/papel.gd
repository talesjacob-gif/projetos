class_name Papel
extends Node2D
## O papel aberto na mão. Embaixo, as tentativas feitas nesta sala: tocar numa linha refaz a mesa.
## Da segunda tentativa em diante, no alto ficam os símbolos que ele viu, e tocar num deles mostra onde mais apareceu
## e deixa escolher o que quer dizer.

const FOLHA := Rect2(50, 190, 440, 540)
const FOLHA_GRANDE := Rect2(20, 104, 500, 752)
const LINHAS := 6
const LINHAS_COM_SIMBOLOS := 5
const ALTURA := 82.0
const TINTA := Color(0.24, 0.19, 0.16)
const FUNDO := Color(0.80, 0.73, 0.60)
const CLARINHO := Color(0.88, 0.82, 0.70)
const CELULA := Vector2(156, 100)
const FICHA := Vector2(156, 78)  # cada palavra que pode ser escolhida
const FONTE: Font = preload("res://fonte/vt323.woff2")

var registros: Array = []
var lingua: Lingua  # só existe depois da primeira tentativa
var aberto := 0.0
var alvo := 0.0
var olhando := -1  # símbolo aberto, ou -1 para ver todos
var acertou := 0.0  # brilho das palavras que acabaram de se confirmar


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
	return LINHAS_COM_SIMBOLOS if lingua else LINHAS


func _topo() -> float:
	return folha().position.y + (326.0 if lingua else 24.0)


func celula(i: int) -> Rect2:
	return Rect2(folha().position + Vector2(16 + (i % 3) * CELULA.x, 14 + floorf(i / 3.0) * CELULA.y), CELULA)


func ficha(i: int) -> Rect2:
	return Rect2(folha().position + Vector2(16 + (i % 3) * FICHA.x, 420 + floorf(i / 3.0) * FICHA.y), FICHA)


func botao_mesa() -> Rect2:
	return Rect2(folha().position + Vector2(312, 34), Vector2(164, 82))


func botao_voltar() -> Rect2:
	return Rect2(folha().position + Vector2(16, 660), Vector2(468, 80))


## O que o dedo tocou: {acao: fechar, linha, simbolo, palavra, mesa, voltar ou nada, qual: índice}.
func tocado(p: Vector2) -> Dictionary:
	if olhando >= 0:
		if botao_mesa().has_point(p):
			return {"acao": "mesa", "qual": olhando}
		if botao_voltar().has_point(p) or not folha().has_point(p):
			return {"acao": "voltar", "qual": -1}
		var opcoes := lingua.opcoes()
		for i in opcoes.size():
			if ficha(i).has_point(p) and not lingua.certas.has(olhando) and not lingua.certas.has(opcoes[i]):
				return {"acao": "palavra", "qual": opcoes[i]}
		return {"acao": "nada", "qual": -1}
	if not folha().has_point(p):
		return {"acao": "fechar", "qual": -1}
	if lingua:
		for i in lingua.ordem.size():
			if celula(i).has_point(p):
				return {"acao": "simbolo", "qual": lingua.ordem[i]}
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
	draw_rect(Rect2(f.position, Vector2(f.size.x, 10)), Color(0.70, 0.62, 0.50))
	if olhando >= 0:
		_simbolo_aberto()
		return
	if lingua:
		_simbolos()
	var lista := ultimos()
	for i in _cabem():
		var y := _topo() + ALTURA * i
		draw_line(Vector2(f.position.x + 18, y + ALTURA - 4), Vector2(f.end.x - 18, y + ALTURA - 4), Color(TINTA, 0.22), 2.0)
		if i < lista.size():
			_linha(lista[i], y)


## Todos os símbolos que ele já viu, com a palavra embaixo: a lápis enquanto é palpite, escrita quando está certa.
func _simbolos() -> void:
	for i in Lingua.PALAVRAS.size():
		var r := celula(i).grow(-5)
		if i >= lingua.ordem.size():
			draw_rect(r, Color(TINTA, 0.14), false, 2.0)
			continue
		var s := lingua.ordem[i]
		var certa := lingua.certas.has(s)
		var nova := certa and acertou > 0.0 and lingua.certas.find(s) >= lingua.certas.size() - Lingua.GRUPO
		draw_rect(r, CLARINHO.lerp(Color(1.0, 0.86, 0.45), acertou if nova else 0.0))
		draw_rect(r, Color(TINTA, 0.8 if certa else 0.4), false, 4.0 if certa else 2.0)
		Traco.figura(self, Conversa.figura_de(Lingua.SIMBOLOS[s]), r.get_center() - Vector2(0, 13), 26.0, TINTA, CLARINHO)
		if certa:
			_texto(Lingua.PALAVRAS[s], r.get_center() + Vector2(0, 38), 30, TINTA)
		elif lingua.palpites.has(s):
			_texto(Lingua.PALAVRAS[lingua.palpites[s]] + "?", r.get_center() + Vector2(0, 38), 28, Color(TINTA, 0.6))
		else:
			_texto("?", r.get_center() + Vector2(0, 38), 30, Color(TINTA, 0.5))
	var y := _topo() - 5
	draw_line(Vector2(folha().position.x + 18, y), Vector2(folha().end.x - 18, y), Color(TINTA, 0.5), 2.0)


## Um símbolo de perto: onde apareceu, com quem e em que momento, e o que pode querer dizer.
func _simbolo_aberto() -> void:
	var f := folha()
	var s := olhando
	var certa := lingua.certas.has(s)
	Traco.figura(self, Conversa.figura_de(Lingua.SIMBOLOS[s]), f.position + Vector2(70, 76), 44.0, TINTA, FUNDO)
	var nome := Lingua.PALAVRAS[s] if certa else (Lingua.PALAVRAS[lingua.palpites[s]] + "?" if lingua.palpites.has(s) else "?")
	_texto(nome, f.position + Vector2(212, 90), 44, Color(TINTA, 1.0 if certa else 0.65))
	_botao(botao_mesa(), "pôr na mesa")
	var y := f.position.y + 134.0
	for v: Dictionary in lingua.vistas[s]:
		draw_line(Vector2(f.position.x + 18, y), Vector2(f.end.x - 18, y), Color(TINTA, 0.22), 2.0)
		for k in v.frase.size():
			var c := Vector2(f.position.x + 46 + k * 54, y + 34)
			if v.frase[k] == s:
				draw_rect(Rect2(c - Vector2(26, 28), Vector2(52, 56)), Color(1.0, 0.86, 0.45, 0.8))
			Traco.figura(self, Conversa.figura_de(Lingua.SIMBOLOS[v.frase[k]]), c, 21.0, TINTA, FUNDO)
		var texto := "nº %d, %s" % [v.dia, v.quando]
		var x: float = f.position.x + 24 + v.frase.size() * 54 + 8
		_paragrafo(texto, Vector2(x, y), f.end.x - 18 - x)
		y += 68.0
	if certa:
		_texto("Isso está certo.", Vector2(f.get_center().x, f.position.y + 540), 34, TINTA)
	else:
		var opcoes := lingua.opcoes()
		for i in opcoes.size():
			if lingua.certas.has(opcoes[i]):
				continue
			var r := ficha(i).grow(-5)
			var minha: bool = lingua.palpites.get(s, -1) == opcoes[i]
			var de_outro: bool = not minha and lingua.palpites.values().has(opcoes[i])
			draw_rect(r, TINTA if minha else CLARINHO)
			draw_rect(r, Color(TINTA, 0.3 if de_outro else 0.7), false, 2.0)
			_texto(Lingua.PALAVRAS[opcoes[i]], r.get_center() + Vector2(0, 10), 32, FUNDO if minha else Color(TINTA, 0.4 if de_outro else 1.0))
	_botao(botao_voltar(), "voltar")


func _botao(r: Rect2, texto: String) -> void:
	draw_rect(r.grow(-4), Color(0.70, 0.62, 0.50))
	draw_rect(r.grow(-4), Color(TINTA, 0.7), false, 2.0)
	_texto(texto, r.get_center() + Vector2(0, 9), 30, TINTA)


func _texto(texto: String, meio: Vector2, tamanho: int, cor: Color) -> void:
	var larga := FONTE.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho).x
	draw_string(FONTE, meio - Vector2(larga * 0.5, 0), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho, cor)


## O momento em que a frase apareceu, em até duas linhas, na altura da linha dela.
func _paragrafo(texto: String, onde: Vector2, larga: float) -> void:
	var linhas: Array[String] = [""]
	for palavra in texto.split(" "):
		var nova := (linhas[-1] + " " + palavra).strip_edges()
		if linhas[-1] != "" and FONTE.get_string_size(nova, HORIZONTAL_ALIGNMENT_LEFT, -1, 26).x > larga:
			linhas.append(palavra)
		else:
			linhas[-1] = nova
	for k in linhas.size():
		draw_string(FONTE, onde + Vector2(0, 42 - (linhas.size() - 1) * 12 + k * 24), linhas[k], HORIZONTAL_ALIGNMENT_LEFT, -1, 26, TINTA)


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
