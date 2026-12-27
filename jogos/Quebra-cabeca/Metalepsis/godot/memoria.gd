class_name Memoria
extends Node2D
## O que a tela guarda e mostra: a fila dos últimos rastros, no alto, e as marcas de cada luz, embaixo.
## É a mesma memória para todas as salas. O papel da máquina, ao contrário, só tem o que foi feito aqui.

const CABEM := 7
const PASSO := 56.0
const RASTROS := Vector2(438, 186)  # onde fica o mais novo
const MARCAS_Y := 336.0
const RAIO := 23.0
const CLARO := Color(0.93, 0.84, 0.66)
const ESCURO := Color(0.06, 0.08, 0.09)
const FOSFORO := Color(0.46, 0.80, 0.74)  # o que foi apagado, visto no escuro
const PAREDE := Vector2(404, 426)  # a quinta marca, fora da tela: só aparece no escuro
## No capítulo 2 cada vizinho escreve numa cor.
const CORES: Array[Color] = [Color(0.45, 0.88, 0.76), Color(0.98, 0.62, 0.60), Color(0.74, 0.69, 1.0)]
const NOMES: Dictionary = {"sim": "sim", "nao": "não", "pergunta": "?"}
## O que já estava apagado na tela antes do primeiro despertar.
const DE_ANTES: Array = [[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.MEIA, 3)], [Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.CRUZ, 0)], [Vector2i(Regras.GOTA, 1), Vector2i(Regras.MEIA, 2)]]
const FONTE: Font = preload("res://fonte/vt323.woff2")

var rastros: Array[Dictionary] = []  # {f: figura, meu: bool, quem: vizinho ou -1, diz: palavra ou vazio}
var sala: Sala
var entrando := 0.0  # 1 quando o rastro novo começa a chegar
var forca := 0.0
var de_la := false  # numa sala vizinha, a parte apagada da quarta marca é a outra
var limpa := 0.0  # quanto da parte apagada já apareceu
var capitulo := 1
var apagados: Array = DE_ANTES  # só aparecem no escuro
var tentativa: Capitulo2
var parede := 0.0  # brilho extra da quinta marca quando ela ganha uma peça
var abre := 0.0  # a tela se abrindo para fora
var relogio := 0.0


func escrever(f: Array[Vector2i], meu: bool, quem := -1, diz := "") -> void:
	rastros.append({"f": f.duplicate(), "meu": meu, "quem": quem, "diz": diz})
	if rastros.size() > CABEM + 1:
		rastros.pop_front()
	entrando = 1.0


func ultima() -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	if not rastros.is_empty():
		f.assign(rastros[-1].f)
	return f


func ultimo_e_meu() -> bool:
	return not rastros.is_empty() and rastros[-1].meu


func atualizar(delta: float) -> void:
	entrando = move_toward(entrando, 0.0, delta * 3.2)
	parede = move_toward(parede, 0.0, delta * 0.25)
	relogio += delta
	queue_redraw()


func _draw() -> void:
	if forca > 0.01:
		if capitulo == 1:
			_no_escuro(rastros.size())
		fila(self, Vector2(0, -5 if capitulo == 2 else 0), rastros, forca, entrando)
	if sala:
		for i in 4:
			_marca(i)
		if capitulo == 2:
			_na_parede()
	if abre > 0.0:
		_la_fora()


## Desenha a fila numa tela qualquer. As salas ao longe usam a mesma função: a memória é uma só.
static func fila(tela: CanvasItem, origem: Vector2, lista: Array[Dictionary], quanto: float, chegando: float) -> void:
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
		var quem: int = r.get("quem", -1)
		var vivo := a * (0.45 if r.get("diz", "") == "nao" else 1.0)  # a figura recusada fica apagada, atrás da cruz
		Traco.figura(tela, f, c, RAIO, Color(CLARO if quem < 0 else CORES[quem], vivo), Color(ESCURO, vivo))
		if r.get("diz", "") != "":
			_legenda(tela, c, r.diz, a)
		if r.meu:  # o que foi feito aqui tem um traço embaixo
			tela.draw_rect(Rect2(c + Vector2(-9, 27), Vector2(18, 2)), Color(CLARO, a * 0.8))


## O nome da resposta, para quem já aprendeu o que ela quer dizer.
static func _legenda(tela: CanvasItem, c: Vector2, diz: String, a: float) -> void:
	if diz == "nao":
		Traco.recusa(tela, c, RAIO, a)
	var larga := FONTE.get_string_size(NOMES[diz], HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x
	tela.draw_rect(Rect2(c + Vector2(-larga * 0.5 - 5, 17), Vector2(larga + 10, 19)), Color(ESCURO, a))
	tela.draw_string(FONTE, c + Vector2(-larga * 0.5, 33), NOMES[diz], HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color(1.0, 0.93, 0.70, a))


## O que ficou no vidro. Só se vê com a luminária desligada.
func _no_escuro(ocupados: int) -> void:
	var a := forca * _escuridao() * 0.44
	if a <= 0.01:
		return
	for k in apagados.size():
		if CABEM - 1 - k >= ocupados:
			_fosforo(apagados[k], RASTROS - Vector2((CABEM - 1 - k) * PASSO, 0), RAIO, a)


func _escuridao() -> float:
	return sala.apagado if sala else 0.0


func _fosforo(lista: Array, c: Vector2, raio: float, a: float) -> void:
	var f: Array[Vector2i] = []
	f.assign(lista)
	Traco.figura(self, f, c, raio, Color(FOSFORO, a), Color(ESCURO, minf(1.0, a * 1.6)))


## A quinta marca, riscada na parede por alguém. As peças que faltam são buracos.
func _na_parede() -> void:
	var a := forca * _escuridao()
	if a <= 0.01:
		return
	draw_circle(PAREDE, 38.0 + parede * 10.0, Color(FOSFORO, a * (0.10 + parede * 0.25)))
	_fosforo(tentativa.saida_vista(), PAREDE, 32.0, a * (0.75 + 0.25 * minf(1.0, parede * 2.0)))


## A tela se parte no meio e mostra um céu. Nada mais, por enquanto.
func _la_fora() -> void:
	var tudo := Rect2(68, 156, 404, 212)
	var meio := tudo.size.x * 0.5 * abre
	var vao := Rect2(270 - meio, tudo.position.y, meio * 2.0, tudo.size.y)
	for k in 12:
		var cor := Color(0.01, 0.02, 0.05).lerp(Color(0.07, 0.17, 0.30), pow(k / 11.0, 2.2))
		draw_rect(Rect2(vao.position.x, vao.position.y + k * vao.size.y / 12.0, vao.size.x, vao.size.y / 12.0 + 0.5), cor)
	for k in 90:
		var p := tudo.position + Vector2(fposmod(k * 137.51, tudo.size.x - 4.0) + 2.0, fposmod(k * 61.8 + k * k * 0.37, tudo.size.y - 4.0) + 2.0)
		if vao.has_point(p):
			var lado := 3.0 if k % 9 == 0 else 2.0
			draw_rect(Rect2(p, Vector2(lado, lado)), Color(0.88, 0.94, 1.0, (0.45 + 0.4 * sin(relogio * (0.8 + k % 5 * 0.3) + k)) * smoothstep(0.1, 0.8, abre)))
	if abre < 1.0:
		draw_rect(Rect2(270 - meio - 2, tudo.position.y, 4, tudo.size.y), Color(FOSFORO, 0.9))
		draw_rect(Rect2(270 + meio - 2, tudo.position.y, 4, tudo.size.y), Color(FOSFORO, 0.9))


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
	if capitulo == 2:
		var f := Conversa.figura_de(tentativa.marcas[i])
		draw_line(Vector2(c.x, topo), Vector2(c.x, c.y - 28), cor[0], 2.0)
		Traco.figura(self, f, c, 26.0, cor[0], escura, cor[1])
		return
	if i < 2:
		draw_line(Vector2(c.x, topo), Vector2(c.x, c.y - 28), cor[0], 2.0)
		Traco.figura(self, Regras.PRIMEIRA if i == 0 else Regras.SEGUNDA, c, 26.0, cor[0], escura, cor[1])
		return
	# Duas figuras, a mais velha à esquerda, sobre a mesma linha: um pedaço da fila lá de cima
	draw_line(c + Vector2(-46, 27), c + Vector2(46, 27), Color(cor[0], base * 0.7), 2.0)
	for lado in 2:
		var x := -25.0 if lado == 0 else 25.0
		draw_polyline(PackedVector2Array([Vector2(c.x + signf(x) * 14, topo - 4), Vector2(c.x + x, topo + 5), Vector2(c.x + x, c.y - 25)]), cor[lado], 2.0)
		var f: Array[Vector2i] = (Regras.TERCEIRA_ANTES if lado == 0 else Regras.TERCEIRA_AGORA) if i == 2 else (Regras.QUARTA_DAQUI if lado == 0 else Regras.QUARTA_DE_LA)
		var some := i == 3 and lado == (0 if de_la else 1)
		if not some or limpa > 0.0:
			var a := limpa if some else 1.0
			Traco.figura(self, f, c + Vector2(x, 0), 21.0, Color(cor[lado], cor[lado].a * a), Color(escura, escura.a * a))
		if some and limpa < 1.0:
			_raspado(c + Vector2(x, 0), Color(cor[lado], cor[lado].a * (1.0 - limpa) * 0.75))


## A parte que alguém raspou, ou que nunca foi mostrada nesta sala.
func _raspado(c: Vector2, cor: Color) -> void:
	for k in 13:
		var y := -18.0 + k * 3.0
		var largo := sqrt(maxf(0.0, 400.0 - y * y))
		var torto := fposmod(k * 7.3, 5.0) - 2.5
		draw_line(c + Vector2(-largo * (0.45 + fposmod(k * 0.37, 0.5)), y + torto), c + Vector2(largo * (0.5 + fposmod(k * 0.53, 0.5)), y - torto), cor, 1.5)
