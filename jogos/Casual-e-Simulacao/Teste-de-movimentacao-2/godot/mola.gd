class_name Mola
extends RefCounted
## Mola amortecida: vai ate o alvo, passa um pouco e volta balancando.
## Sem tranco: muda sempre a partir de onde esta, com a velocidade que tem.

var valor := 0.0
var velocidade := 0.0
var alvo := 0.0
var rigidez := 200.0
var amortecimento := 12.0


func _init(k: float = 200.0, c: float = 12.0, inicial: float = 0.0) -> void:
	rigidez = k
	amortecimento = c
	valor = inicial
	alvo = inicial


func passo(dt: float) -> float:
	# passos curtos para ficar estavel mesmo com quadro lento
	var n := maxi(1, ceili(dt / 0.008))
	var h := dt / n
	for i in n:
		velocidade += (rigidez * (alvo - valor) - amortecimento * velocidade) * h
		valor += velocidade * h
	return valor


func empurrar(v: float) -> void:
	velocidade += v
