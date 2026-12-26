class_name Alvo
extends Desenho

const FAIXAS := [128, 360, 592]
const NOMES := ["cristal", "sombra", "elmo", "brasa", "nuvem"]
const CORES := [GELO, Color("934ddb"), Color("abb8e3"), Color("ff5927"), Color("94e227")]

var tipo: int
var faixa: int
var estreia := false
var joia := false
var dica := true
var vida := 1.0
var maxima := 1.0
var progresso := 0.0
var duracao := 12.0
var idade := 0.0
var impacto := 0.0
var raio := 50.0
var lentidao := 0.0
var redemoinho := 0.0


# Abaixo de 1.325 unidades, reservar espaço para os cristais sob a coroa.
static func altura_coroa(altura: float) -> float:
	return clampf(altura - 1000, 280, 325)


func atualizar(delta: float, altura: float, chefe: bool, velocidade: float = 1.0) -> void:
	idade += delta
	impacto = maxf(0, impacto - delta)
	if joia:
		var ponto := Vector2(FAIXAS[faixa], altura_coroa(altura) + (30 if faixa == 1 else -22))
		position = position.move_toward(ponto, delta * 700)
	elif estreia:
		position = Vector2(360, 390 + (altura - 1280) * 0.55 + sin(idade * 1.8) * 10)
		raio = 86
	else:
		lentidao = maxf(0, lentidao - delta)
		redemoinho = maxf(0, redemoinho - delta)
		progresso += velocidade * delta / duracao * (0.45 if lentidao > 0 else 1.0)
		var passo := progresso
		if tipo == 2:
			passo -= sin(progresso * TAU * 8) / (TAU * 8)
		position.x = FAIXAS[faixa] + sin(idade * 1.8) * 16
		var fim := altura - (724 if chefe else 748)
		var inicio := altura_coroa(altura) + 121 if chefe else 304.0
		var percurso := maxf(155 if chefe else 220, fim - inicio)
		position.y = inicio + percurso * clampf(passo, 0, 1)
		raio = lerpf(42, 74, progresso) * (0.78 if chefe else 1.0)
		if redemoinho > 0:
			var onda := sin(PI * redemoinho / 0.9)
			position.x = lerpf(position.x, 360 + 92 * cos(idade * 10), onda)
			position.y += 33 * onda * sin(idade * 10)
	queue_redraw()


func _draw() -> void:
	var cor: Color = Gesto.CORES[tipo]
	var tamanho := raio * (1.0 + impacto)
	if joia:
		var jogo: Partida = get_parent().get_parent()
		var tom := Color("606275") if jogo.fechada else Color.WHITE
		if not jogo.fechada:
			halo(Vector2.ZERO, tamanho * 1.65, cor)
		pintura(ICONES, tipo, Vector2.ZERO, tamanho * 2.0, tom)
	else:
		if progresso > 0.73:
			anel(Vector2.ZERO, raio + 19 + 5 * sin(idade * 12), ROSA, 5)
		if lentidao > 0:
			anel(Vector2.ZERO, raio + 15, GELO, 4)
		_objeto(tamanho)
		if dica:
			var p := Vector2(0, -raio - 76)
			caixa(Rect2(p - Vector2(91, 43), Vector2(182, 86)), Color("160d29ed"), 28, cor, 3)
			simbolo(tipo, p - Vector2(49, 0), 24, cor)
			texto(Gesto.NOMES[tipo], p + Vector2(31, 0), 29, cor)
	if maxima > 1.0:
		var y := raio + (8 if joia else 20)
		caixa(Rect2(-52, y, 104, 16), TINTA, 8)
		caixa(Rect2(-48, y + 4, 96 * vida / maxima, 8), cor, 4)


func _objeto(tamanho: float) -> void:
	var giro := 0.0
	var escala := Vector2.ONE
	var tom := Color.WHITE
	var p := Vector2.ZERO
	match tipo:
		0:
			giro = 0.16 * sin(idade * 1.45)
		1:
			tom.a = 0.78 + 0.22 * sin(idade * 3.7)
			escala = Vector2(1 + 0.09 * sin(idade * 4), 1 - 0.07 * cos(idade * 4))
		2:
			giro = sin(progresso * TAU * 8 + 0.5) * 0.14
		3:
			p = Vector2(sin(idade * 42), cos(idade * 31)) * 2.4
			escala.y += 0.04 * sin(idade * 13)
		4:
			escala *= 1.0 + 0.11 * sin(idade * 2.9)
	halo(p, tamanho * 1.72, CORES[tipo])
	draw_set_transform(p, giro, escala * Vector2(1 + impacto, 1 - impacto))
	pintura(ALVOS, tipo, Vector2.ZERO, tamanho * 2.6, tom)
	draw_set_transform(Vector2.ZERO)
	if tipo == 0:
		estrela(Vector2(-0.26, -0.41) * tamanho, (0.18 + 0.12 * sin(idade * 4)) * tamanho, Color.WHITE)
	elif tipo == 3:
		for i in 5:
			var t := fmod(idade * 1.2 + i * 0.2, 1)
			estrela(Vector2(sin(i * 3.7) * 0.75, -t - 0.35) * tamanho, 8 * (1 - t), OURO)
