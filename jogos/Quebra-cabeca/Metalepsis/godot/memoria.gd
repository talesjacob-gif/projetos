class_name Memoria
extends Node2D
## O que a tela guarda e mostra: no alto, os últimos rastros; embaixo, as marcas de cada luz ou o pedido da vez.
## É a mesma memória para todas as salas. Só há duas cores: a do que foi feito aqui e a do que veio dos outros.

const CABEM := 7
const PASSO := 56.0
const RASTROS := Vector2(438, 186)  # onde fica o mais novo
const MARCAS_Y := 336.0
const RAIO := 23.0
const CLARO := Color(0.93, 0.84, 0.66)
const ESCURO := Color(0.06, 0.08, 0.09)
const FOSFORO := Color(0.46, 0.80, 0.74)  # o que foi apagado, visto no escuro
const MEU := Color(1.0, 0.80, 0.36)
const OUTROS := Color(0.55, 0.83, 1.0)
const VIDRO := Rect2(68, 156, 404, 212)
## O que já estava apagado na tela antes do primeiro despertar.
const DE_ANTES: Array = [[Vector2i(Regras.CIRCULO, 0)], [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0)], [Vector2i(Regras.TRIANGULO, 1)]]

var rastros: Array[Dictionary] = []  # {f: figura, meu: bool}
var sala: Sala
var de_outra_sala := false  # visto de lá, tudo o que foi feito aqui é dos outros
var marcas: Array = Regras.DA_PRIMEIRA_TENTATIVA
var mostra_marcas := 1.0
var pisca_marca := Vector2i(-1, -1)  # a luz e o lado cuja marca pulsa
var pisca_quanto := 0.0
var pedido: Pedido
var mostra_pedido := 0.0
var luz_do_pedido := 3
var chegou: Dictionary[int, float] = {}  # lugar que acabou de ser ocupado -> brilho
var chama := 0.3  # o quanto os lugares vagos pulsam
var entrando := 0.0  # 1 quando o rastro novo começa a chegar
var forca := 0.0
var apagados: Array = DE_ANTES  # só aparecem no escuro
var abre := 0.0  # a tela se abrindo para fora
var cheia := 0.0  # capítulo 3: quanto da tela está tomado por conversas
var minha_vez := 0.0  # e quanto disso é dele
var corre := 0.0
var gigante := 0.0  # a figura que pede todas as salas
var gigante_cheia := 0.0
var relogio := 0.0


func escrever(f: Array[Vector2i], meu: bool) -> void:
	rastros.append({"f": f.duplicate(), "meu": meu})
	if rastros.size() > CABEM + 1:
		rastros.pop_front()
	entrando = 1.0


func ocupar(i: int, minha: bool) -> void:
	if minha:
		pedido.por_a_minha(i)
	else:
		pedido.por_a_dos_outros(i)
	chegou[i] = 1.0


func ultima() -> Array[Vector2i]:
	return Regras.figura_de(rastros[-1].f) if not rastros.is_empty() else ([] as Array[Vector2i])


func atualizar(delta: float) -> void:
	entrando = move_toward(entrando, 0.0, delta * 3.2)
	for i: int in chegou.keys():
		chegou[i] -= delta * 1.1
		if chegou[i] <= 0.0:
			chegou.erase(i)
	relogio += delta
	corre += delta * lerpf(12.0, 46.0, cheia)
	queue_redraw()


func _draw() -> void:
	if gigante < 1.0:
		if forca > 0.01:
			_no_escuro(rastros.size())
			fila(self, rastros, forca * maxf(0.0, 1.0 - cheia * 6.0) * (1.0 - gigante), entrando, 3 if abre > 0.0 or pedido and mostra_pedido > 0.0 else CABEM, not de_outra_sala)
		if sala and mostra_marcas > 0.01:
			for i in marcas.size():
				_marca(i)
		if pedido and mostra_pedido > 0.01:
			_pedido()
		if cheia > 0.0:
			_conversas()
	if gigante > 0.0:
		_a_figura_enorme()
	if abre > 0.0:
		_la_fora()
	if sala:
		_etiqueta()


## Os últimos rastros. O que foi feito aqui é amarelo e tem um traço embaixo.
static func fila(tela: CanvasItem, lista: Array[Dictionary], quanto: float, chegando: float, cabem: int, daqui: bool) -> void:
	var anda := chegando * chegando
	for k in mini(lista.size(), cabem + 1):
		var atras := float(k) - anda
		var r: Dictionary = lista[lista.size() - 1 - k]
		var a := quanto * clampf(1.0 - maxf(atras, 0.0) * 0.105, 0.0, 1.0) * clampf(cabem - atras, 0.0, 1.0)
		if k == 0:
			a *= 1.0 - chegando
		if a <= 0.01:
			continue
		var c := RASTROS - Vector2(atras * PASSO, 0)
		Traco.figura(tela, Regras.figura_de(r.f), c, RAIO, Color(MEU if r.meu and daqui else OUTROS, a), Color(ESCURO, a))
		if r.meu and daqui:
			tela.draw_rect(Rect2(c + Vector2(-9, 27), Vector2(18, 2)), Color(MEU, a * 0.8))


## O que ficou no vidro. Só se vê com a luminária desligada.
func _no_escuro(ocupados: int) -> void:
	var a := forca * _escuridao() * 0.44 * (1.0 - cheia)
	if a <= 0.01:
		return
	for k in apagados.size():
		if CABEM - 1 - k >= ocupados:
			Traco.figura(self, Regras.figura_de(apagados[k]), RASTROS - Vector2((CABEM - 1 - k) * PASSO, 0), RAIO, Color(FOSFORO, a), Color(ESCURO, minf(1.0, a * 1.6)))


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
	var base := clampf(0.10 * sala.ambiente + sala.vista[i] * 0.80 + sala.aviso_marca[i], 0.0, 1.0) * lerpf(1.0, 0.45, _escuridao()) * mostra_marcas
	var pulso := pisca_quanto * (0.5 + 0.5 * sin(relogio * 5.0)) * mostra_marcas
	var cor: Array[Color] = []
	for lado in 2:
		var b := maxf(clampf(sala.brilho[i][lado], 0, 1), sala.aviso_marca[i])
		cor.append(Color(CLARO.darkened(0.12), base).lerp(Color(1.0, 0.93, 0.70, mostra_marcas), b * 0.9))
	var escura := Color(ESCURO, base)
	var topo := Sala.LUZES[i].y * 2.0 + Sala.RAIO_LUZ * 2.0 + 8.0
	var figuras: Array = marcas[i]
	if figuras.size() == 1:
		draw_line(Vector2(c.x, topo), Vector2(c.x, c.y - 28), cor[0], 2.0)
		if pisca_marca.x == i:
			_moldura(c, 29.0, pulso)
		Traco.figura(self, Regras.figura_de(figuras[0]), c, 26.0, cor[0], escura, cor[1])
		return
	# Duas figuras em sequência: a seta diz qual vem primeiro
	for lado in 2:
		var x := -25.0 if lado == 0 else 25.0
		draw_polyline(PackedVector2Array([Vector2(c.x + signf(x) * 14, topo - 4), Vector2(c.x + x, topo + 5), Vector2(c.x + x, c.y - 25)]), cor[lado], 2.0)
		if pisca_marca == Vector2i(i, lado):
			_moldura(c + Vector2(x, 0), 24.0, pulso)
		Traco.figura(self, Regras.figura_de(figuras[lado]), c + Vector2(x, 0), 21.0, cor[lado], escura)
	draw_line(c + Vector2(-25, 29), c + Vector2(25, 29), Color(cor[0], base * 0.7), 2.0)
	draw_polyline(PackedVector2Array([c + Vector2(19, 25), c + Vector2(25, 29), c + Vector2(19, 33)]), Color(cor[0], base * 0.7), 2.0)


func _moldura(c: Vector2, lado: float, a: float) -> void:
	if a > 0.02:
		draw_rect(Rect2(c - Vector2(lado, lado), Vector2(lado, lado) * 2.0), Color(1, 1, 1, a), false, 2.0)


## Os lugares do pedido. Vazio: contorno tracejado que pulsa. Ocupado: a peça, na cor de quem a pôs.
func _pedido() -> void:
	var a := mostra_pedido * lerpf(1.0, 0.45, _escuridao())
	var r := pedido.raio()
	var pulso := chama * (0.5 + 0.5 * sin(relogio * 4.0))
	# O fio liga os lugares à luz que eles acendem
	var luz := Sala.LUZES[luz_do_pedido] * 2.0
	var alto := VIDRO.position.y + 146.0
	var pontas := Vector2(pedido.onde(0).x, pedido.onde(pedido.lugares.size() - 1).x)
	var fio := Color(CLARO, a * 0.55)
	draw_line(Vector2(luz.x, luz.y + Sala.RAIO_LUZ * 2.0 + 8.0), Vector2(luz.x, alto), fio, 2.0)
	draw_line(Vector2(minf(pontas.x, luz.x), alto), Vector2(maxf(pontas.y, luz.x), alto), fio, 2.0)
	var vez := pedido.falta_a_minha()
	for i in pedido.lugares.size():
		var l: Dictionary = pedido.lugares[i]
		var c := pedido.onde(i)
		if r > 12.0:
			draw_line(Vector2(c.x, alto), Vector2(c.x, c.y - r - 3.0), fio, 2.0)
			if i > 0 and pedido.adiantam.size() > 1 and pedido.lugares[i - 1].grupo == l.grupo:  # quem é do mesmo par
				draw_line(pedido.onde(i - 1) + Vector2(0, 28), c + Vector2(0, 28), Color(CLARO, a * 0.8), 2.0)
		if l.dono == Pedido.Dono.VAGO:
			var e_a_minha: bool = not vez.is_empty() and l.p == vez[0]
			if e_a_minha and r > 12.0:
				draw_circle(c, r + 3.0, Color(1, 1, 1, a * pulso * 0.16))
			Traco.vago(self, l.p, c, r, Color(CLARO.lerp(Color.WHITE, pulso if e_a_minha else 0.0), a * (0.62 + (0.38 * pulso if e_a_minha else 0.0))), l.oculto)
			continue
		var cor := MEU if l.dono == Pedido.Dono.EU and not de_outra_sala else OUTROS
		var novo: float = chegou.get(i, 0.0)
		if novo > 0.0 and r > 12.0:
			draw_arc(c, r + 4.0 + 16.0 * (1.0 - novo), 0, TAU, 28, Color(cor, a * novo), 3.0)
		Traco.cheio(self, l.p.x, c, r * (1.0 + 0.25 * maxf(0.0, novo - 0.7)), Color(cor.lerp(Color.WHITE, novo * 0.6), a), l.p.y * PI * 0.5)
		if l.dono == Pedido.Dono.EU and r > 12.0 and pedido.adiantam.size() == 1:
			draw_rect(Rect2(c + Vector2(-9, 27), Vector2(18, 2)), Color(MEU, a * 0.8))


## Capítulo 3: linhas e mais linhas de figuras, sempre correndo. O jogador reconhece algumas.
func _conversas() -> void:
	const LINHAS: Array[float] = [174.0, 206.0, 314.0, 346.0]
	const COLUNA := 32.0
	var volta := VIDRO.size.x + COLUNA * 1.6
	var quantas := int(volta / COLUNA)
	for j in LINHAS.size():
		var andou := corre * (1.0 + 0.27 * ((j * 2) % 3))
		for k in quantas:
			var bruto := k * volta / quantas - andou + j * 11.0
			var x := fposmod(bruto, volta) - COLUNA * 0.8
			var n := absi(hash(Vector3i(j, k, floori(bruto / volta))))
			if (n % 100) / 100.0 >= cheia:
				continue
			var beira := clampf(minf(x - 10.0, VIDRO.size.x - 10.0 - x) / 14.0, 0.0, 1.0)
			if beira <= 0.0:
				continue
			var cor := MEU if ((n / 100) % 100) / 100.0 < minha_vez else OUTROS
			Traco.figura(self, Regras.figura_de(Capitulo3.FIGURAS[(n / 10000) % Capitulo3.FIGURAS.size()]), Vector2(VIDRO.position.x + x, LINHAS[j]), 12.0, Color(cor, beira * (0.65 + 0.35 * ((n / 7) % 10) / 10.0)), Color(ESCURO, beira))


## Um disco feito de centenas de lugares vazios, um para cada sala.
func _a_figura_enorme() -> void:
	draw_rect(VIDRO.grow(4.0), Color(ESCURO, gigante))
	for y in 13:
		for x in 25:
			var p := Vector2(x - 12, y - 6) * 15.8
			var dentro := p.length() < 99.0
			var n := absi(hash(Vector2i(x, y)))
			var c := VIDRO.get_center() + p
			var a := gigante * (1.0 if dentro else 0.28)
			if p.length() < 24.0:  # no meio, o lugar dele
				if p == Vector2.ZERO:
					draw_circle(c, 17.0, Color(MEU, a * (0.35 + 0.65 * absf(sin(relogio * 3.0)))), false, 4.0)
			elif dentro and (n % 1000) / 1000.0 < gigante_cheia:
				Traco.cheio(self, n / 1000 % Regras.PECAS, c, 6.0, Color(OUTROS, a))
			else:
				draw_circle(c, 5.0 if dentro else 2.5, Color(CLARO, a * 0.6), false, 1.0)


## O nome da máquina, na resolução da tela para dar leitura no celular.
func _etiqueta() -> void:
	if sala.pessoa.na_frente_da_mesa():
		return
	var claro := clampf(sala.ambiente * 1.2 + sala.lampiao_forca * 0.35 * (1.0 - sala.apagado), 0.0, 1.0)
	if claro > 0.05:
		var c := (Sala.MAQUINA + Vector2(0, -10)) * 2.0
		var larga := Papel.FONTE.get_string_size("REGISTROS", HORIZONTAL_ALIGNMENT_LEFT, -1, 22).x
		draw_string(Papel.FONTE, c + Vector2(-larga * 0.5, 7), "REGISTROS", HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Color(0.93, 0.87, 0.74, claro))
