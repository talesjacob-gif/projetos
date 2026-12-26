class_name Gesto
extends RefCounted

const TRACOS := [[4, 2, 6], [2, 5, 8], [1, 2, 3, 5, 7, 8, 9], [1, 4, 7, 8, 9, 6, 3], [1, 2, 3, 6, 9, 8, 7, 4, 5]]
const NOMES := ["Fogo", "Luz", "Raio", "Água", "Vento"]
const CORES := [Color("ff9047"), Color("ffdc52"), Color("c590ff"), Color("54cffd"), Color("8bf56e")]
const PASSO := 129.0
const RAIO := 51.0

var pontos: Array[int] = []


static func deslocamento(numero: int) -> Vector2:
	return Vector2((numero - 1) % 3 - 1, floori((numero - 1) / 3.0) - 1)


static func numero_em(posicao: Vector2) -> int:
	var ponto := (posicao / PASSO).round()
	if absf(ponto.x) > 1 or absf(ponto.y) > 1 or posicao.distance_squared_to(ponto * PASSO) > RAIO * RAIO:
		return 0
	return 5 + int(ponto.y) * 3 + int(ponto.x)


# Em um único evento de arraste o dedo pode ter cruzado vários pontos.
func ligar(de: Vector2, ate: Vector2) -> void:
	var passos := maxi(1, ceili(de.distance_to(ate) / 12.0))
	for i in range(1, passos + 1):
		var posicao := de.lerp(ate, float(i) / passos)
		var numero := numero_em(posicao)
		if numero > 0 and numero not in pontos:
			pontos.append(numero)


static func _falta_um(curto: Array, longo: Array) -> bool:
	var i := 0
	for numero: int in longo:
		if i < curto.size() and curto[i] == numero:
			i += 1
	return i == curto.size()


func reconhecer(aprendidas: int) -> int:
	var possiveis: Array[int] = []
	for tipo in aprendidas:
		var ordem: Array = TRACOS[tipo].duplicate()
		for sentido in 2:
			if ordem == pontos:
				return tipo
			var diferenca := pontos.size() - ordem.size()
			if (diferenca == 1 and _falta_um(ordem, pontos)) or (diferenca == -1 and _falta_um(pontos, ordem)):
				possiveis.append(tipo)
				break
			ordem.reverse()
	return possiveis[0] if possiveis.size() == 1 else -1
