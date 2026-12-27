class_name Memoria
extends Node2D
## O que a tela guarda e mostra: a fila dos últimos rastros, no alto, e as marcas de cada luz, embaixo.
## É a mesma memória para todas as salas, e nela só entram símbolos. O papel da máquina só tem o que foi feito aqui.

const CABEM := 7
const PASSO := 56.0
const RASTROS := Vector2(438, 186)  # onde fica o mais novo
const MARCAS_Y := 336.0
const RAIO := 23.0
const CLARO := Color(0.93, 0.84, 0.66)
const ESCURO := Color(0.06, 0.08, 0.09)
const FOSFORO := Color(0.46, 0.80, 0.74)  # o que foi apagado, visto no escuro
const VIDRO := Rect2(68, 156, 404, 212)
## Cada pessoa escreve numa cor.
const CORES: Array[Color] = [Color(0.45, 0.88, 0.76), Color(0.98, 0.62, 0.60), Color(0.74, 0.69, 1.0)]
## O que já estava apagado na tela antes do primeiro despertar.
const DE_ANTES: Array = [[Vector2i(Regras.CIRCULO, 0)], [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0)], [Vector2i(Regras.TRIANGULO, 1)]]

var rastros: Array[Dictionary] = []  # {f: figura, quem: pessoa ou -1, meu: bool, posta: quem completou o buraco ou -1, junto: segue a anterior na mesma frase}
var sala: Sala
var marcas: Array = Regras.DA_PRIMEIRA_TENTATIVA
var entrando := 0.0  # 1 quando o rastro novo começa a chegar
var completando := 0.0  # 1 no instante em que alguém preenche um buraco
var forca := 0.0
var apagados: Array = DE_ANTES  # só aparecem no escuro
var abre := 0.0  # a tela se abrindo para fora
var relogio := 0.0


func escrever(f: Array[Vector2i], meu: bool, quem := -1, junto := false) -> void:
	rastros.append({"f": f.duplicate(), "meu": meu, "quem": quem, "posta": -1, "junto": junto})
	if rastros.size() > CABEM + 1:
		rastros.pop_front()
	entrando = 1.0


## Outra pessoa põe a peça que falta no último rastro, ali mesmo na tela.
func completar(quem: int) -> void:
	var f: Array = rastros[-1].f
	for k in f.size():
		if f[k].x == Regras.BURACO:
			f[k] = Vector2i(Regras.ESTRELA, 0)
	rastros[-1].posta = quem
	completando = 1.0


func ultima() -> Array[Vector2i]:
	return _figura(1)


func penultima() -> Array[Vector2i]:
	return _figura(2)


func _figura(de_tras: int) -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	if rastros.size() >= de_tras:
		f.assign(rastros[-de_tras].f)
	return f


func ultimo_e_meu() -> bool:
	return not rastros.is_empty() and rastros[-1].meu


func atualizar(delta: float) -> void:
	entrando = move_toward(entrando, 0.0, delta * 3.2)
	completando = move_toward(completando, 0.0, delta * 0.7)
	relogio += delta
	queue_redraw()


func _draw() -> void:
	if forca > 0.01:
		_no_escuro(rastros.size())
		fila(self, Vector2.ZERO, rastros, forca, entrando, completando)
	if sala:
		for i in 4:
			_marca(i)
	if abre > 0.0:
		_la_fora()


## Desenha a fila numa tela qualquer. As salas ao longe usam a mesma função: a memória é uma só.
static func fila(tela: CanvasItem, origem: Vector2, lista: Array[Dictionary], quanto: float, chegando: float, completa := 0.0) -> void:
	var anda := chegando * chegando
	for k in mini(lista.size(), CABEM + 1):
		var atras := float(k) - anda
		var r: Dictionary = lista[lista.size() - 1 - k]
		var a := quanto * clampf(1.0 - maxf(atras, 0.0) * 0.105, 0.0, 1.0) * clampf(CABEM - atras, 0.0, 1.0)
		if k == 0:
			a *= 1.0 - chegando
		if a <= 0.01:
			continue
		var c := origem + RASTROS - Vector2(atras * PASSO, 0)
		var f: Array[Vector2i] = []
		f.assign(r.f)
		var cor := CLARO if r.quem < 0 else CORES[r.quem]
		var posta := Color.TRANSPARENT
		if r.posta >= 0:
			posta = Color(CORES[r.posta].darkened(0.30), a)
			if k == 0 and completa > 0.0:  # a peça que chegou de fora brilha
				posta = posta.lerp(Color(1, 1, 1, a), completa * 0.7)
				tela.draw_arc(c, RAIO + 4.0 + 16.0 * (1.0 - completa), 0, TAU, 28, Color(CORES[r.posta], a * completa), 3.0)
		Traco.figura(tela, f, c, RAIO, Color(cor, a), Color(ESCURO, a), Color.TRANSPARENT, posta)
		if r.meu:  # o que foi feito aqui tem um traço curto embaixo
			tela.draw_rect(Rect2(c + Vector2(-9, 27), Vector2(18, 2)), Color(CLARO, a * 0.8))
		elif r.junto:  # uma frase: a linha liga os símbolos que vieram juntos
			tela.draw_rect(Rect2(c + Vector2(-PASSO, 27), Vector2(PASSO, 2)), Color(cor, a * 0.8))


## O que ficou no vidro. Só se vê com a luminária desligada.
func _no_escuro(ocupados: int) -> void:
	var a := forca * _escuridao() * 0.44
	if a <= 0.01:
		return
	for k in apagados.size():
		if CABEM - 1 - k >= ocupados:
			var f: Array[Vector2i] = []
			f.assign(apagados[k])
			Traco.figura(self, f, RASTROS - Vector2((CABEM - 1 - k) * PASSO, 0), RAIO, Color(FOSFORO, a), Color(ESCURO, minf(1.0, a * 1.6)))


func _escuridao() -> float:
	return sala.apagado if sala else 0.0


## A tela se parte no meio e mostra um céu.
func _la_fora() -> void:
	var meio := VIDRO.size.x * 0.5 * abre
	var vao := Rect2(270 - meio, VIDRO.position.y, meio * 2.0, VIDRO.size.y)
	for k in 12:
		var cor := Color(0.01, 0.02, 0.05).lerp(Color(0.05, 0.12, 0.22), pow(k / 11.0, 2.2))
		draw_rect(Rect2(vao.position.x, vao.position.y + k * vao.size.y / 12.0, vao.size.x, vao.size.y / 12.0 + 0.5), cor)
	for k in 90:
		var p := VIDRO.position + Vector2(fposmod(k * 137.51, VIDRO.size.x - 4.0) + 2.0, fposmod(k * 61.8 + k * k * 0.37, VIDRO.size.y - 4.0) + 2.0)
		if vao.has_point(p):
			var lado := 3.0 if k % 9 == 0 else 2.0
			draw_rect(Rect2(p, Vector2(lado, lado)), Color(0.88, 0.94, 1.0, 0.45 + 0.4 * sin(relogio * (0.8 + k % 5 * 0.3) + k)))
	if abre < 1.0:
		draw_rect(Rect2(270 - meio - 2, VIDRO.position.y, 4, VIDRO.size.y), Color(FOSFORO, 0.9))
		draw_rect(Rect2(270 + meio - 2, VIDRO.position.y, 4, VIDRO.size.y), Color(FOSFORO, 0.9))


## As marcas ficam quase invisíveis até chegar a vez delas.
func _marca(i: int) -> void:
	var c := Vector2(Sala.LUZES[i].x * 2.0, MARCAS_Y)
	var base := clampf(0.10 * sala.ambiente + sala.vista[i] * 0.80 + sala.aviso_marca[i], 0.0, 1.0) * lerpf(1.0, 0.45, _escuridao())
	var cor: Array[Color] = []
	for lado in 2:
		var b := maxf(clampf(sala.brilho[i][lado], 0, 1), sala.aviso_marca[i])
		cor.append(Color(CLARO.darkened(0.12), base).lerp(Color(1.0, 0.93, 0.70, 1.0), b * 0.9))
	var escura := Color(ESCURO, base)
	var topo := Sala.LUZES[i].y * 2.0 + Sala.RAIO_LUZ * 2.0 + 8.0
	var figuras: Array = marcas[i]
	if figuras.size() == 1:
		draw_line(Vector2(c.x, topo), Vector2(c.x, c.y - 28), cor[0], 2.0)
		Traco.figura(self, Conversa.figura_de(figuras[0]), c, 26.0, cor[0], escura, cor[1])
		return
	# Duas figuras, a mais velha à esquerda, sobre a mesma linha: um pedaço da fila lá de cima
	draw_line(c + Vector2(-46, 27), c + Vector2(46, 27), Color(cor[0], base * 0.7), 2.0)
	for lado in 2:
		var x := -25.0 if lado == 0 else 25.0
		draw_polyline(PackedVector2Array([Vector2(c.x + signf(x) * 14, topo - 4), Vector2(c.x + x, topo + 5), Vector2(c.x + x, c.y - 25)]), cor[lado], 2.0)
		Traco.figura(self, Conversa.figura_de(figuras[lado]), c + Vector2(x, 0), 22.0, cor[lado], escura)
