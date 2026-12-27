class_name Afastamento
extends RefCounted
## A curva da câmera no final: um movimento só, que nunca para. Sala, vizinha, depósito, milhares, pontos, poeira, preto.

const DURACAO := 32.0
const VER_A_VIZINHA := 6.0
const DEVAGAR_ATE := 9.6
const ESCALA_VIZINHA := 0.46
const ESCALA_DEVAGAR := 0.38
const FIM := 0.0003
const APAGA_EM := 22.5


static func escala(t: float) -> float:
	if t < VER_A_VIZINHA:
		return exp(log(ESCALA_VIZINHA) * _macio(t / VER_A_VIZINHA))
	if t < DEVAGAR_ATE:  # quase para, para dar tempo de ver quem está ao lado
		return exp(lerpf(log(ESCALA_VIZINHA), log(ESCALA_DEVAGAR), pow((t - VER_A_VIZINHA) / (DEVAGAR_ATE - VER_A_VIZINHA), 1.5)))
	var u := (t - DEVAGAR_ATE) / (DURACAO - DEVAGAR_ATE)
	# Ganha velocidade no começo e a mantém até o fim, sem frear
	var andado := (u - 0.12 * (1.0 - exp(-u / 0.12))) / (1.0 - 0.12 * (1.0 - exp(-1.0 / 0.12)))
	return exp(lerpf(log(ESCALA_DEVAGAR), log(FIM), andado))


## 1 com a câmera no meio das duas salas; volta a 0 para a nossa ficar no centro do escuro.
static func entre_as_duas(t: float) -> float:
	return _macio(clampf(t / VER_A_VIZINHA, 0.0, 1.0)) * (1.0 - _macio(clampf((t - DEVAGAR_ATE) / 8.0, 0.0, 1.0)))


## Depois de ver a vizinha, a câmera procura o depósito, para onde tudo converge.
static func para_o_centro(t: float) -> float:
	return _macio(clampf((t - DEVAGAR_ATE) / 7.0, 0.0, 1.0))


## A luz se perde com a distância, até não sobrar nada.
static func claridade(t: float) -> float:
	return pow(1.0 - clampf((t - APAGA_EM) / (DURACAO - APAGA_EM), 0.0, 1.0), 1.15)


static func _macio(x: float) -> float:
	return x * x * (3.0 - 2.0 * x)
